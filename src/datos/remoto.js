/* El adaptador de Supabase: la Etapa 5.
 *
 * Esto es lo que vuelve la aplicación colaborativa. Hasta aquí cada navegador
 * era un estudio aparte; desde aquí, lo que uno captura lo ven los demás,
 * porque los datos viven en Postgres y no en el teléfono de nadie.
 *
 * La forma de hacerlo respeta el contrato que el proyecto cuidó desde el
 * principio: las vistas leen con `useAlmacen()` y escriben solo por `api.js`.
 * Ninguna de las dos cosas cambia. Lo que cambia es de dónde salen las tablas
 * y a dónde van las escrituras.
 *
 * **Réplica completa en memoria.** Al entrar se trae todo lo que el rol puede
 * ver y se guarda igual que antes; las consultas de `consultas.js` siguen
 * recibiendo el mismo objeto `t` con las 31 tablas. Es lo que permite no tocar
 * veinte pantallas. Cabe de sobra: un estudio de pilates son cientos de
 * alumnas y miles de reservas al año, no millones. El día que no quepa, lo que
 * habrá que acotar es la ventana de fechas de `clases` y `reservas`, y eso se
 * hace aquí sin que las vistas se enteren.
 *
 * **Escritura optimista.** `api.js` es síncrono y devuelve `{ok, mensaje}` en
 * el acto; convertirlo en asíncrono habría tocado sus sesenta funciones y
 * todas las pantallas. En vez de eso, el cambio entra en memoria de inmediato
 * —la pantalla responde al instante, como siempre— y sale a la base por una
 * cola en orden. Los ids los genera el cliente con `uuid()`, así que una
 * compra y su pago se insertan en el orden correcto y las llaves foráneas
 * cuadran.
 *
 * **Si algo falla, manda la base.** No se intenta deshacer a medias: se
 * recarga todo del servidor y se avisa. Una reversión parcial inventada es
 * peor que decir la verdad, que es que ese cambio no se guardó.
 */
import { LLAVES, TABLAS } from "./llaves.js";
import { VISTAS, esVista } from "./vistas.js";

const cliente = async () => (await import("../services/supabase.js")).supabase;

/* PostgREST devuelve 1000 filas por petición. Con dos años de reservas eso se
   alcanza, y lo peor es que no avisa: devuelve mil y se queda tan tranquilo.
   Por eso se pagina siempre, aunque hoy ninguna tabla llegue. */
const PAGINA = 1000;

async function traerTabla(sb, tabla) {
  const filas = [];
  for (let desde = 0; ; desde += PAGINA) {
    const { data, error } = await sb.from(tabla).select("*").range(desde, desde + PAGINA - 1);
    if (error) return { tabla, filas: [], error };
    filas.push(...(data || []));
    if (!data || data.length < PAGINA) break;
  }
  return { tabla, filas, error: null };
}

/**
 * Trae el estudio entero.
 *
 * Una tabla que este rol no puede leer **no es un fallo**: es la RLS haciendo
 * su trabajo. Una alumna no ve egresos y eso está bien, así que se devuelve
 * vacía y se sigue. Lo que sí es un fallo es no poder hablar con el servidor,
 * y eso se distingue por el código: `42501` es «no te toca», cualquier otro es
 * un problema de verdad.
 */
export async function cargarTodo() {
  const sb = await cliente();
  /* Las vistas van en el mismo viaje que las tablas.
     No son un extra: `ranking_publico` es lo ÚNICO que le deja a una alumna
     ver a las demás, porque la RLS solo le abre su propia fila de `clientes`.
     Sin ellas el portal se ve bien y miente, que es el peor modo de fallar. */
  const res = await Promise.all([...TABLAS, ...VISTAS].map(t => traerTabla(sb, t)));

  const tablas = {};
  const negadas = [];
  const rotas = [];
  for (const { tabla, filas, error } of res) {
    tablas[tabla] = filas;
    if (!error) continue;
    if (error.code === "42501" || error.code === "PGRST301") negadas.push(tabla);
    else rotas.push(`${tabla}: ${error.message}`);
  }
  return { tablas, negadas, rotas };
}

/* ---------- la cola de escritura ---------- */

const cola = [];
let mandando = false;
let alFallar = null;      // lo pone el almacén: recarga y avisa
let alCambiarCola = null; // para que la pantalla pueda decir «guardando…»

export function alFallarEscritura(fn) { alFallar = fn; }
export function alCambiarPendientes(fn) { alCambiarCola = fn; }
export const pendientes = () => cola.length;

export function encolar(op) {
  /* Una vista no se escribe.
     Postgres rechazaría el insert, pero el aviso llegaría tarde y envuelto en
     un error del servidor. Aquí se ve en el momento y se dice qué hacer: si
     algo quiso guardar en `ranking_publico`, el error no es la cola, es que
     esa pantalla está escribiendo donde no debe. Se avisa y no se manda, en
     vez de callar: una escritura que desaparece en silencio es exactamente lo
     que este archivo existe para evitar. */
  if (esVista(op.tabla)) {
    console.error("Nexo: se intentó escribir en la vista «" + op.tabla + "», que es de solo lectura. La escritura se descartó; hay que escribir en la tabla de origen.");
    return;
  }
  cola.push(op);
  if (alCambiarCola) alCambiarCola(cola.length);
  bombear();
}

export function vaciarCola() { cola.length = 0; if (alCambiarCola) alCambiarCola(0); }

async function bombear() {
  if (mandando) return;
  mandando = true;
  try {
    while (cola.length) {
      const op = cola[0];
      const error = await mandar(op);
      if (error) {
        /* La cola se detiene aquí a propósito. Lo que viene detrás puede
           depender de lo que acaba de fallar —el pago de una compra que no
           entró—, y mandarlo igual escribiría datos sueltos en la base. */
        vaciarCola();
        if (alFallar) alFallar(op, error);
        break;
      }
      cola.shift();
      if (alCambiarCola) alCambiarCola(cola.length);
    }
  } finally {
    mandando = false;
  }
}

/** Pone el `where` de la llave, que a veces es una columna y a veces dos. */
function porLlave(consulta, tabla, llave) {
  const k = LLAVES[tabla];
  if (Array.isArray(k)) {
    for (const col of k) consulta = consulta.eq(col, llave[col]);
    return consulta;
  }
  return consulta.eq(k, llave);
}

async function mandar(op) {
  const sb = await cliente();
  const tabla = sb.from(op.tabla);
  let error = null;

  if (op.tipo === "insertar") {
    ({ error } = await tabla.insert(op.filas));
  } else if (op.tipo === "actualizar") {
    const k = LLAVES[op.tabla];
    if (Array.isArray(k)) return new Error(`actualizar(${op.tabla}) necesita llave compuesta: usa borrar e insertar`);
    ({ error } = await porLlave(tabla.update(op.cambios), op.tabla, op.llave));
  } else if (op.tipo === "eliminar") {
    ({ error } = await porLlave(tabla.delete(), op.tabla, op.llave));
  } else if (op.tipo === "eliminarVarias") {
    const k = LLAVES[op.tabla];
    if (Array.isArray(k)) {
      for (const llave of op.llaves) {
        ({ error } = await porLlave(sb.from(op.tabla).delete(), op.tabla, llave));
        if (error) break;
      }
    } else if (op.llaves.length) {
      ({ error } = await tabla.delete().in(k, op.llaves));
    }
  } else if (op.tipo === "upsert") {
    const k = LLAVES[op.tabla];
    ({ error } = await tabla.upsert(op.fila, { onConflict: Array.isArray(k) ? k.join(",") : k }));
  } else {
    return new Error("Operación desconocida: " + op.tipo);
  }

  return error || null;
}

/** Para los mensajes: «pagos» se entiende mejor que «PGRST204». */
export function explicar(op, error) {
  const donde = { insertar: "guardar", actualizar: "modificar", eliminar: "borrar", eliminarVarias: "borrar", upsert: "guardar" }[op.tipo] || "guardar";
  const codigo = error.code || "";
  if (codigo === "42501" || /row-level security/i.test(error.message || "")) {
    return `No tienes permiso para ${donde} en ${op.tabla}. No se guardó nada.`;
  }
  if (codigo === "23505") return `Eso ya existe en ${op.tabla}. No se guardó.`;
  if (codigo === "23503") return `Falta algo de lo que ${op.tabla} depende. No se guardó.`;
  if (/fetch|network/i.test(error.message || "")) return "Se perdió la conexión. Lo último no se guardó.";
  return `No se pudo ${donde} en ${op.tabla}: ${error.message || codigo}`;
}
