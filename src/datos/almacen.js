// Almacén local del sandbox: las 31 tablas de Fase 3 en memoria, persistidas en localStorage.
// Las filas usan los mismos nombres de columna (snake_case) que supabase/01-schema.sql,
// para que el adaptador de Supabase (Etapa 5) devuelva exactamente las mismas formas.
import { useSyncExternalStore } from "react";
import { TABLAS, LLAVES, llaveDe } from "./llaves.js";
import { VISTAS, derivar } from "./vistas.js";
import * as remoto from "./remoto.js";
import { semilla } from "./semilla.js";
import { MODULOS } from "./modulos.js";
import acceso from "./acceso-local.json";
import { salasFijas } from "./estudio.js";
import { hoyStr } from "../utiles.js";

export { TABLAS } from "./llaves.js";
const CLAVE = "nexoPilatesSandboxV2";

/* Las vistas entran aquí también: así `t.ranking_publico` es una lista vacía
   y nunca `undefined`, y una pantalla que la lea antes de que cargue no se
   rompe —se ve vacía, que es la verdad en ese momento—. */
function vacio() { const t = {}; [...TABLAS, ...VISTAS].forEach(n => { t[n] = []; }); return t; }

/* Los datos guardados antes de que existiera la credencial no traen `qr_token`.
   Se les pone uno al cargar, para que el QR de recepción sirva sin reiniciar
   la demostración ni perder lo que el usuario ya tenga capturado. */
function alDia(t) {
  /* Lo capturado antes de que existieran los módulos y los perfiles no los
     trae, y sin ellos el reparto de accesos no tiene de dónde partir. Se
     siembran al cargar, sin tocar nada de lo que la persona ya tenga: es la
     misma idea que el `qr_token` de abajo, que apareció igual de tarde. */
  if (!(t.modulos || []).length) {
    t = { ...t, modulos: MODULOS.map(m => ({ clave: m.clave, en_beta: false, nota: m.nota, desde: hoyStr(), actualizado_en: hoyStr() })) };
  }
  if (!(t.perfiles || []).length) {
    t = { ...t, perfiles: acceso.usuarios.map(u => ({
      id: u.perfil_id, rol: u.rol, es_super: !!u.es_super, nombre: u.nombre,
      cliente_id: u.cliente_id || null, profesor_id: u.profesor_id || null,
      preferencias: {}, creado_en: hoyStr(),
    })) };
  }

  const sinToken = (t.clientes || []).some(c => !c.qr_token);
  if (!sinToken) return t;
  const token = () => {
    const b = new Uint8Array(10);
    if (globalThis.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  };
  return { ...t, clientes: t.clientes.map(c => (c.qr_token ? c : { ...c, qr_token: token() })) };
}

function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && d.tablas && d.tablas.clientes) return alDia({ ...vacio(), ...d.tablas, salas: salasFijas() });
  } catch { /* sin datos previos */ }
  const t = { ...vacio(), ...semilla() };
  return t;
}

/* Dos motores detrás de la misma puerta.
 *
 *   · local     — el sandbox: semilla y `localStorage`. Andamio para
 *                 desarrollar sin backend, no un modo de operación.
 *   · supabase  — el estudio de verdad: todo vive en Postgres y nada se
 *                 guarda en el navegador, que es la Prioridad 1 del proyecto.
 *
 * `api.js` y las vistas llaman exactamente a lo mismo en los dos casos. Lo
 * único que cambia es lo que pasa después de cambiar la memoria: en local, se
 * persiste; en supabase, se encola para la base. */
export const ES_LOCAL = (import.meta.env.VITE_MODO || "local") !== "supabase";

let tablas = ES_LOCAL ? cargar() : vacio();

/* La instantánea que leen las pantallas.
 *
 * Contra Supabase es `tablas` tal cual: las vistas vienen calculadas por
 * Postgres, que es el único que sabe qué renglones le tocan a quien entró.
 * En el sandbox no hay quien las calcule, así que se derivan de las tablas.
 *
 * **Se guarda, no se calcula al leer.** `useAlmacen` usa
 * `useSyncExternalStore`, que compara la instantánea por identidad: derivar en
 * cada lectura devolvería un objeto nuevo cada vez y React re-renderizaría sin
 * parar. Se recalcula solo cuando algo cambió. */
let instantanea = tablas;
function recalcular() { instantanea = ES_LOCAL ? { ...tablas, ...derivar(tablas) } : tablas; }
recalcular();
let estado = ES_LOCAL
  ? { cargando: false, listo: true, error: null, negadas: [], pendientes: 0, aviso: null }
  : { cargando: false, listo: false, error: null, negadas: [], pendientes: 0, aviso: null };

const oyentes = new Set();

function persistir() {
  if (!ES_LOCAL) return;   // en producción el navegador no guarda datos del negocio
  try { localStorage.setItem(CLAVE, JSON.stringify({ tablas, guardado: Date.now() })); } catch { /* sin espacio o modo privado */ }
}
function notificar() { recalcular(); persistir(); oyentes.forEach(fn => fn()); }
function cambiarEstado(cambios) { estado = { ...estado, ...cambios }; oyentes.forEach(fn => fn()); }

/* Cuando una escritura no entra, la verdad está en el servidor y no aquí: se
   vuelve a traer todo y se dice qué fue lo que no se guardó. Deshacer a medias
   dejaría la pantalla mintiendo, que es peor que un error claro. */
remoto.alFallarEscritura(async (op, error) => {
  const aviso = remoto.explicar(op, error);
  cambiarEstado({ pendientes: 0, aviso });
  await recargar();
});
remoto.alCambiarPendientes(n => cambiarEstado({ pendientes: n }));

async function recargar() {
  const { tablas: t, negadas, rotas } = await remoto.cargarTodo();
  tablas = { ...vacio(), ...t };
  recalcular();
  cambiarEstado({ cargando: false, listo: true, negadas, error: rotas.length ? rotas.join(" · ") : null });
}

export const almacen = {
  get() { return instantanea; },
  estado() { return estado; },
  // Leen de la instantánea, no de `tablas`: así `tabla("ranking_publico")`
  // devuelve lo mismo que ve una pantalla, en los dos motores.
  tabla(n) { return instantanea[n] || []; },
  buscar(n, id) { const k = LLAVES[n] || "id"; return (instantanea[n] || []).find(f => f[k] === id) || null; },

  /** Trae el estudio. Se llama al entrar, cuando ya hay sesión: sin ella la
   *  RLS no devuelve absolutamente nada, y con razón. */
  async conectar() {
    if (ES_LOCAL) return;
    cambiarEstado({ cargando: true, error: null, aviso: null });
    await recargar();
  },
  /** Al salir no queda nada en memoria: el siguiente que entre en esta
   *  computadora no hereda lo que vio el anterior. */
  desconectar() {
    if (ES_LOCAL) return;
    remoto.vaciarCola();
    tablas = vacio();
    recalcular();
    cambiarEstado({ cargando: false, listo: false, negadas: [], error: null, pendientes: 0, aviso: null });
  },
  /** Vuelve a traerlo todo: cada tanto, y al volver a la pestaña. Así se ve lo
   *  que capturaron los demás. */
  async refrescar() { if (!ES_LOCAL && estado.listo) await recargar(); },
  descartarAviso() { cambiarEstado({ aviso: null }); },

  insertar(n, fila) {
    tablas = { ...tablas, [n]: [...(tablas[n] || []), fila] };
    if (!ES_LOCAL) remoto.encolar({ tipo: "insertar", tabla: n, filas: [fila] });
    notificar(); return fila;
  },
  insertarVarias(n, filas) {
    tablas = { ...tablas, [n]: [...(tablas[n] || []), ...filas] };
    if (!ES_LOCAL && filas.length) remoto.encolar({ tipo: "insertar", tabla: n, filas });
    notificar(); return filas;
  },
  actualizar(n, id, cambios) {
    const k = LLAVES[n] || "id";
    let res = null;
    tablas = { ...tablas, [n]: (tablas[n] || []).map(f => (f[k] === id ? (res = { ...f, ...cambios }) : f)) };
    if (!ES_LOCAL && res) remoto.encolar({ tipo: "actualizar", tabla: n, llave: id, cambios });
    notificar(); return res;
  },
  // Para tablas cuya llave no es `id` (clientes_clinico, clientes_alerta_salud, config, modulos)
  upsertPor(n, llave, valor, cambios) {
    const lista = tablas[n] || [];
    const existe = lista.some(f => f[llave] === valor);
    let fila = null;
    const nueva = existe
      ? lista.map(f => (f[llave] === valor ? (fila = { ...f, ...cambios }) : f))
      : [...lista, (fila = { [llave]: valor, ...cambios })];
    tablas = { ...tablas, [n]: nueva };
    if (!ES_LOCAL) remoto.encolar({ tipo: "upsert", tabla: n, fila });
    notificar();
  },
  eliminar(n, id) {
    tablas = { ...tablas, [n]: (tablas[n] || []).filter(f => f[LLAVES[n] || "id"] !== id) };
    if (!ES_LOCAL) remoto.encolar({ tipo: "eliminar", tabla: n, llave: id });
    notificar();
  },
  /* Un predicado de JavaScript no se puede mandar a Postgres, así que se
     resuelve aquí y se mandan las llaves de lo que salió. */
  eliminarDonde(n, pred) {
    const lista = tablas[n] || [];
    const fuera = lista.filter(pred);
    tablas = { ...tablas, [n]: lista.filter(f => !pred(f)) };
    if (!ES_LOCAL && fuera.length) {
      remoto.encolar({ tipo: "eliminarVarias", tabla: n, llaves: fuera.map(f => llaveDe(n, f)) });
    }
    notificar();
  },

  /* Reiniciar e importar son del sandbox y solo del sandbox: contra la base
     real borrarían el estudio de todos. La pantalla de Respaldo lo dice. */
  reiniciar() {
    if (!ES_LOCAL) throw new Error("Reiniciar la demostración es cosa del sandbox: contra la base real borraría el estudio entero.");
    localStorage.removeItem(CLAVE); tablas = { ...vacio(), ...semilla() }; notificar();
  },
  exportar() { return JSON.stringify({ tablas, exportado: new Date().toISOString() }, null, 1); },
  importar(json) {
    if (!ES_LOCAL) throw new Error("Importar un respaldo es cosa del sandbox: contra la base real pisaría lo de todos.");
    const d = JSON.parse(json); if (!d.tablas || !d.tablas.clientes) throw new Error("Archivo no válido");
    tablas = alDia({ ...vacio(), ...d.tablas, salas: salasFijas() }); notificar();
  },
  suscribir(fn) { oyentes.add(fn); return () => oyentes.delete(fn); },
};

/** Hook: devuelve el conjunto de tablas y re-renderiza en cada cambio. */
export function useAlmacen() {
  return useSyncExternalStore(almacen.suscribir, almacen.get, almacen.get);
}

/** Hook: cómo va la conexión con la base —cargando, qué no se pudo leer, qué
 *  queda por guardar—. En el sandbox siempre dice que todo está listo. */
export function useEstadoAlmacen() {
  return useSyncExternalStore(almacen.suscribir, almacen.estado, almacen.estado);
}
