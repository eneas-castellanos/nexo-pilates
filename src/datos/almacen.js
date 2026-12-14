// Almacén local del sandbox: las 31 tablas de Fase 3 en memoria, persistidas en localStorage.
// Las filas usan los mismos nombres de columna (snake_case) que supabase/01-schema.sql,
// para que el adaptador de Supabase (Etapa 5) devuelva exactamente las mismas formas.
import { useSyncExternalStore } from "react";
import { semilla } from "./semilla.js";
import { MODULOS } from "./modulos.js";
import acceso from "./acceso-local.json";
import { salasFijas } from "./estudio.js";
import { hoyStr } from "../utiles.js";

export const TABLAS = [
  "clientes", "clientes_clinico", "clientes_zonas", "clientes_alerta_salud", "profesores", "perfiles",
  "salas", "categorias", "tipos_clase", "clases", "reservas", "lista_espera",
  "paquetes", "compras", "pagos", "productos", "ventas", "egresos",
  "cupones", "cupon_usos", "invitados", "avisos", "config", "notificaciones_log",
  "modulos", "perfiles_modulos", "negocios", "cupon_negocios", "compras_producto", "politicas",
  "invitaciones",
];
const CLAVE = "nexoPilatesSandboxV2";

function vacio() { const t = {}; TABLAS.forEach(n => { t[n] = []; }); return t; }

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

let tablas = cargar();
const oyentes = new Set();

function persistir() {
  try { localStorage.setItem(CLAVE, JSON.stringify({ tablas, guardado: Date.now() })); } catch { /* sin espacio o modo privado */ }
}
function notificar() { persistir(); oyentes.forEach(fn => fn()); }

export const almacen = {
  get() { return tablas; },
  tabla(n) { return tablas[n] || []; },
  buscar(n, id) { return (tablas[n] || []).find(f => f.id === id) || null; },
  insertar(n, fila) { tablas = { ...tablas, [n]: [...(tablas[n] || []), fila] }; notificar(); return fila; },
  insertarVarias(n, filas) { tablas = { ...tablas, [n]: [...(tablas[n] || []), ...filas] }; notificar(); return filas; },
  actualizar(n, id, cambios) {
    let res = null;
    tablas = { ...tablas, [n]: (tablas[n] || []).map(f => (f.id === id ? (res = { ...f, ...cambios }) : f)) };
    notificar(); return res;
  },
  // Para tablas cuya llave no es `id` (clientes_clinico, clientes_alerta_salud, config)
  upsertPor(n, llave, valor, cambios) {
    const lista = tablas[n] || [];
    const existe = lista.some(f => f[llave] === valor);
    const nueva = existe ? lista.map(f => (f[llave] === valor ? { ...f, ...cambios } : f)) : [...lista, { [llave]: valor, ...cambios }];
    tablas = { ...tablas, [n]: nueva }; notificar();
  },
  eliminar(n, id) { tablas = { ...tablas, [n]: (tablas[n] || []).filter(f => f.id !== id) }; notificar(); },
  eliminarDonde(n, pred) { tablas = { ...tablas, [n]: (tablas[n] || []).filter(f => !pred(f)) }; notificar(); },
  reiniciar() { localStorage.removeItem(CLAVE); tablas = { ...vacio(), ...semilla() }; notificar(); },
  exportar() { return JSON.stringify({ tablas, exportado: new Date().toISOString() }, null, 1); },
  importar(json) { const d = JSON.parse(json); if (!d.tablas || !d.tablas.clientes) throw new Error("Archivo no válido"); tablas = alDia({ ...vacio(), ...d.tablas, salas: salasFijas() }); notificar(); },
  suscribir(fn) { oyentes.add(fn); return () => oyentes.delete(fn); },
};

/** Hook: devuelve el conjunto de tablas y re-renderiza en cada cambio. */
export function useAlmacen() {
  return useSyncExternalStore(almacen.suscribir, almacen.get, almacen.get);
}
