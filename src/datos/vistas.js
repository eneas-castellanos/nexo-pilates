/* Las vistas públicas del estudio, y cómo se derivan en el sandbox.
 *
 * **Por qué existen.** La RLS deja que una alumna lea solo su propia fila de
 * `clientes`. Si el ranking se armara leyendo esa tabla, contra Postgres le
 * saldría con un renglón: ella. Una vista entrega lo justo —nombre, foto y la
 * cuenta— a todo el que haya entrado, sin abrir la tabla entera. Es la misma
 * salida de `profesores_publico`: quién imparte qué, sin la nómina.
 *
 * **Por qué este archivo.** Las cinco vistas existían en la base desde el
 * 13 y el 14 de diciembre, con sus `grant`, y la aplicación no leía ninguna:
 * el adaptador carga `TABLAS = Object.keys(LLAVES)` y ahí no estaban. Se
 * crearon y no se conectaron, y no se notaba porque los únicos con cuenta eran
 * los cuatro administradores, a quienes la RLS sí les abre `clientes`.
 *
 * **No van en `LLAVES`.** Esa lista dice por qué columna se actualiza y se
 * borra una fila, y **una vista no se escribe**. Meterlas ahí las habría hecho
 * aparecer como destino válido de la cola de escritura, que es justo lo que no
 * son; `remoto.js` lo rechaza antes de mandar nada.
 *
 * **Qué reproduce el sandbox y qué no.** Las derivaciones de abajo dan las
 * mismas **columnas** que el SQL, y eso es lo que atrapa a una pantalla que
 * lee un campo que no va a existir contra Postgres. Los **renglones** que cada
 * quien ve los decide la RLS en el servidor, y eso no se puede imitar aquí
 * —`alumnos_de_mis_clases` filtra por `auth.uid()`, y el sandbox no tiene
 * sesión de Postgres—. Esa parte la prueban `supabase/04-pruebas-rls.sql`.
 * Decirlo importa: creer que el sandbox cubre las dos cosas es exactamente el
 * error que dejó estas vistas sin conectar.
 */
import { comoSaleEnRanking } from "./consultas.js";
import { hoyStr } from "../utiles.js";

/** Las vistas que el adaptador trae de la base, además de las tablas. */
export const VISTAS = [
  "ranking_publico",
  "equipos_marcador",
  "profesores_publico",
  "alumnos_de_mis_clases",
  "conversion_pruebas",
  "mis_calificaciones",
];

export const esVista = n => VISTAS.includes(n);

/* ---- Las derivaciones del sandbox ----
   Cada una es la traducción de su `create view`. Si alguna cambia en el SQL,
   cambia aquí: `npm run prueba:vistas` compara las columnas de las dos y
   falla si se separan. */

/** `ranking_publico` de `supabase/12-comunidad.sql`. */
function rankingPublico(t) {
  const hoy = hoyStr();
  const mes = hoy.slice(0, 7) + "-01";
  const anio = hoy.slice(0, 4) + "-01-01";
  const porClase = new Map((t.clases || []).map(c => [c.id, c]));
  const cuenta = new Map();
  (t.reservas || []).forEach(r => {
    if (r.estado !== "asistio" || !r.cliente_id) return;
    const cl = porClase.get(r.clase_id);
    if (!cl) return;
    const a = cuenta.get(r.cliente_id) || { mes: 0, anio: 0, total: 0 };
    if (cl.fecha >= mes) a.mes++;
    if (cl.fecha >= anio) a.anio++;
    a.total++;
    cuenta.set(r.cliente_id, a);
  });
  // `join` y no `left join` en el SQL: quien no ha asistido nunca no sale.
  return (t.clientes || []).filter(c => c.activo !== false).map(c => {
    const a = cuenta.get(c.id);
    if (!a) return null;
    const como = comoSaleEnRanking(c);
    if (!como.sale) return null;    // nulo y 'no' quedan fuera, como el where
    return {
      id: c.id,
      nombre: como.nombre,
      foto_path: como.foto,
      con_nombre: c.ranking_consentimiento === "nombre",
      asistencias_mes: a.mes,
      asistencias_anio: a.anio,
      asistencias_total: a.total,
    };
  }).filter(Boolean);
}

/** `equipos_marcador` de `supabase/12-comunidad.sql`. */
function equiposMarcador(t) {
  const porClase = new Map((t.clases || []).map(c => [c.id, c]));
  return (t.equipos || []).map(e => {
    const miembros = (t.equipo_miembros || []).filter(m => m.equipo_id === e.id);
    const ids = new Set(miembros.map(m => m.cliente_id));
    // Solo lo que pasó DENTRO de las fechas del concurso: lo anterior a entrar
    // no es del equipo, y esa es la diferencia entre un marcador y una suma.
    const asistencias = (t.reservas || []).filter(r => {
      if (r.estado !== "asistio" || !ids.has(r.cliente_id)) return false;
      const cl = porClase.get(r.clase_id);
      return !!cl && cl.fecha >= e.desde && (!e.hasta || cl.fecha <= e.hasta);
    }).length;
    const integrantes = ids.size;
    return {
      id: e.id, nombre: e.nombre, color: e.color, desde: e.desde, hasta: e.hasta,
      abierto: !e.hasta,
      integrantes,
      asistencias,
      // Por persona y no en bruto: sumando a secas, un equipo de ocho siempre
      // le gana a uno de cinco y el concurso lo decidiría el tamaño.
      por_persona: integrantes ? Math.round((asistencias / integrantes) * 10) / 10 : 0,
    };
  });
}

/** `profesores_publico` de `supabase/01-schema.sql`: sin nómina. */
const profesoresPublico = t => (t.profesores || []).filter(p => p.activo)
  .map(p => ({ id: p.id, nombre: p.nombre, especialidades: p.especialidades, color: p.color, bio: p.bio, foto_path: p.foto_path, activo: p.activo }));

/** `alumnos_de_mis_clases` de `supabase/02-rls.sql`.
 *  Aquí van todas: el recorte por fila lo hace `es_mi_alumno()` en el servidor
 *  y el sandbox no tiene con qué. Lo que sí reproduce son las columnas —sin
 *  expediente clínico, sin correo—, que es lo que una pantalla podría leer de
 *  más sin darse cuenta. */
const alumnosDeMisClases = t => (t.clientes || [])
  .map(c => ({ id: c.id, codigo: c.codigo, nombre: c.nombre, telefono: c.telefono, foto_path: c.foto_path, activo: c.activo }));

/** `conversion_pruebas` de `supabase/13-captacion.sql`. */
function conversionPruebas(t) {
  const porCliente = new Map();
  (t.compras || []).forEach(c => {
    if (!c.es_prueba) return;
    const p = porCliente.get(c.cliente_id);
    if (!p || c.fecha_compra < p) porCliente.set(c.cliente_id, c.fecha_compra);
  });
  const out = [];
  porCliente.forEach((primera, cid) => {
    const c = (t.clientes || []).find(x => x.id === cid);
    if (!c) return;
    out.push({
      cliente_id: cid, nombre: c.nombre, origen: c.origen || null, primera_prueba: primera,
      // Convertir no se guarda, se deriva: hay una compra posterior que no es
      // prueba. Guardarlo obligaría a acordarse de ponerlo.
      convirtio: (t.compras || []).some(o => o.cliente_id === cid && !o.es_prueba && o.fecha_compra >= primera),
    });
  });
  return out;
}

/**
 * `mis_calificaciones` de `supabase/17-calificaciones.sql`.
 *
 * Existe porque sin ella el instructor **no ve nada**: la RLS solo deja que
 * una alumna lea sus propias calificaciones, así que contra Postgres
 * `calificaciones` le llega vacía y su portal diría «nadie ha calificado»
 * para siempre, con veinte calificaciones en la base. En el sandbox se vería
 * perfecto, porque aquí no hay RLS: por eso esto hay que conectarlo y no solo
 * crearlo, y por eso la prueba compara las dos derivaciones.
 *
 * Le da el promedio del mes y cuántas lo forman, **sin nombres y sin
 * comentarios**, y solo a partir de tres.
 */
function misCalificaciones(t) {
  const porClase = new Map((t.clases || []).map(c => [c.id, c]));
  const porReserva = new Map((t.reservas || []).map(r => [r.id, r]));
  const g = new Map();
  (t.calificaciones || []).forEach(ca => {
    const r = porReserva.get(ca.reserva_id);
    const cl = r && porClase.get(r.clase_id);
    if (!cl || !cl.profesor_id) return;
    const k = cl.profesor_id + "|" + (cl.fecha || "").slice(0, 7);
    const a = g.get(k) || { profesor_id: cl.profesor_id, mes: (cl.fecha || "").slice(0, 7), suma: 0, cuantas: 0 };
    a.suma += Number(ca.estrellas) || 0;
    a.cuantas++;
    g.set(k, a);
  });
  // El `having count(*) >= 3` del SQL: con una o dos, quién la escribió se
  // adivina, así que ese renglón no existe para el instructor.
  return [...g.values()].filter(a => a.cuantas >= 3).map(a => ({
    profesor_id: a.profesor_id,
    mes: a.mes,
    promedio: Math.round((a.suma / a.cuantas) * 100) / 100,
    cuantas: a.cuantas,
  }));
}

const COMO = {
  ranking_publico: rankingPublico,
  equipos_marcador: equiposMarcador,
  profesores_publico: profesoresPublico,
  alumnos_de_mis_clases: alumnosDeMisClases,
  conversion_pruebas: conversionPruebas,
  mis_calificaciones: misCalificaciones,
};

/** Las seis vistas derivadas de las tablas que ya hay. Solo para el sandbox:
 *  contra Supabase vienen de la base, calculadas por Postgres. */
export function derivar(t) {
  const out = {};
  for (const n of VISTAS) out[n] = COMO[n](t);
  return out;
}
