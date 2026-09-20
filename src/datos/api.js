// Operaciones de escritura (una función por acción de negocio).
// Sandbox: escriben en `almacen`. En la Etapa 5 el mismo contrato se implementa contra Supabase.
// Cada función devuelve { ok, mensaje } o { ok:false, error }.
import { almacen } from "./almacen.js";
import * as q from "./consultas.js";
import { uuid, hoyStr, sumarDias, fmtFecha, claseDT } from "../utiles.js";
const ff = fmtFecha;

const t = () => almacen.get();
const ahora = () => new Date().toISOString();
const ok = (mensaje, extra) => ({ ok: true, mensaje, ...extra });
const err = error => ({ ok: false, error });

/* ---- Paquetes: consumo de clase (activa el paquete pendiente al primer uso) ---- */
function consumirClase(clienteId) {
  const ca = q.compraActiva(t(), clienteId);
  if (!ca) return null;
  const cambios = {};
  let aviso = "";
  if (q.esPendiente(ca)) {
    cambios.fecha_inicio = hoyStr();
    cambios.fecha_vence = sumarDias(hoyStr(), ca.vigencia_dias || 30);
    aviso = " · 🎟️ " + ca.nombre_paquete + " activado al primer uso, vence " + fmtFecha(cambios.fecha_vence);
  }
  if (ca.clases_total < 999) cambios.clases_usadas = ca.clases_usadas + 1;
  const nueva = almacen.actualizar("compras", ca.id, cambios);
  return { compra: nueva, aviso };
}
function devolverClase(compraId) {
  if (!compraId) return;
  const c = almacen.buscar("compras", compraId);
  if (c && c.clases_usadas > 0 && c.clases_total < 999) almacen.actualizar("compras", c.id, { clases_usadas: c.clases_usadas - 1 });
}

/* ---- Clases ---- */
export function crearClases({ fecha, hora, tipo_id, categoria_id, profesor_id, sala_id, capacidad, repetir = 1 }) {
  const tb = t();
  if (!fecha || !hora || !tipo_id) return err("Completa fecha, hora y tipo");
  const cupo = q.cupoDe(tb, categoria_id);
  let cap = Math.min(parseInt(capacidad) || cupo, cupo);
  const s = sala_id ? q.sala(tb, sala_id) : null;
  if (s) cap = Math.min(cap, q.lugaresDeSala(s));
  const problemas = [];
  for (let i = 0; i < repetir; i++) {
    const f = sumarDias(fecha, i * 7);
    q.conflictosDe(tb, f, hora, profesor_id, sala_id).forEach(c => {
      const motivo = profesor_id && c.profesor_id === profesor_id ? q.nombreInstructor(tb, c) + " ya tiene " + q.nombreTipo(tb, c) : "la sala ya está ocupada por " + q.nombreTipo(tb, c);
      problemas.push("• " + ff(f) + " " + hora + " — " + motivo + " a las " + c.hora);
    });
  }
  if (problemas.length) return err("⛔ Empalme detectado — no se creó ninguna clase:\n\n" + problemas.slice(0, 8).join("\n") + (problemas.length > 8 ? "\n…y " + (problemas.length - 8) + " más" : "") + "\n\nCambia la hora, el instructor o la sala.");
  const filas = [];
  for (let i = 0; i < repetir; i++) filas.push({ id: uuid(), fecha: sumarDias(fecha, i * 7), hora, tipo_id, categoria_id, profesor_id: profesor_id || null, sala_id: sala_id || null, capacidad: cap, instructor_checkin: null, cancelada: false, creado_en: ahora() });
  almacen.insertarVarias("clases", filas);
  return ok(repetir > 1 ? repetir + " clases creadas" : "Clase creada", { ajustada: cap !== (parseInt(capacidad) || cupo) ? cap : null });
}
export function editarClase(id, { fecha, hora, tipo_id, categoria_id, profesor_id, sala_id, capacidad }) {
  const tb = t();
  const cl = almacen.buscar("clases", id); if (!cl) return err("La clase no existe");
  if (!fecha || !hora || !tipo_id) return err("Completa fecha, hora y tipo");
  const ocupados = q.activos(tb, id).length;
  let cap = parseInt(capacidad) || cl.capacidad;
  if (cap < ocupados) return err("No puedes reducir la capacidad a " + cap + ": ya hay " + ocupados + " persona(s) agendadas.");
  const s = sala_id ? q.sala(tb, sala_id) : null;
  if (s) { const lug = q.lugaresDeSala(s); if (cap > lug) cap = lug; if (cap < ocupados) return err("Esa sala tiene " + lug + " lugares y ya hay " + ocupados + " agendados. Elige otra sala."); }
  cap = Math.min(cap, q.cupoDe(tb, categoria_id));
  const conf = q.conflictosDe(tb, fecha, hora, profesor_id, sala_id, id);
  if (conf.length) return err("⛔ Empalme: " + (profesor_id && conf[0].profesor_id === profesor_id ? q.nombreInstructor(tb, conf[0]) + " ya tiene " + q.nombreTipo(tb, conf[0]) : "la sala está ocupada por " + q.nombreTipo(tb, conf[0])) + " a las " + conf[0].hora + " ese día.");
  const cambioSala = (cl.sala_id || null) !== (sala_id || null);
  almacen.actualizar("clases", id, { fecha, hora, tipo_id, categoria_id, profesor_id: profesor_id || null, sala_id: sala_id || null, capacidad: cap });
  if (cambioSala) q.activos(tb, id).forEach(r => almacen.actualizar("reservas", r.id, { lugar: null }));
  return ok(cambioSala ? "Clase actualizada — al cambiar de sala, los lugares se liberaron para reasignar" : "Clase actualizada ✓");
}
export function borrarClase(id) {
  q.reservasDe(t(), id).forEach(r => { if (r.estado === "reservada" || r.estado === "prereg") devolverClase(r.compra_id); });
  almacen.eliminarDonde("reservas", r => r.clase_id === id);
  almacen.eliminarDonde("lista_espera", e => e.clase_id === id);
  almacen.eliminar("clases", id);
  return ok("Clase eliminada");
}
export function checkInInstructor(claseId) {
  const c = almacen.buscar("clases", claseId); if (!c) return err("La clase no existe");
  const ts = Date.now();
  almacen.actualizar("clases", claseId, { instructor_checkin: new Date(ts).toISOString() });
  const minI = q.config(t()).min_instructor;
  return ok(ts <= claseDT(c).getTime() - minI * 60000 ? "Instructor registrado — clase validada ✓" : "Instructor registrado (fuera del límite de " + minI + " min)");
}

/* ---- Reservas ---- */
export function preRegistrar(claseId, clienteId, lugar = null) {
  const tb = t();
  const cl = almacen.buscar("clases", claseId); if (!cl) return err("La clase no existe");
  if (lugar && q.lugaresOcupados(tb, claseId)[lugar]) return err("Ese lugar ya fue tomado, elige otro");
  if (q.activos(tb, claseId).length >= cl.capacidad) return anotarEspera(claseId, clienteId);
  const ex = q.reservasDe(tb, claseId).find(r => r.cliente_id === clienteId);
  if (ex && ex.estado !== "cancelada") return err("Ya está en la clase");
  const cons = consumirClase(clienteId);
  const compraId = cons ? cons.compra.id : null;
  if (ex) almacen.actualizar("reservas", ex.id, { estado: "prereg", compra_id: compraId, lugar, cancelada_ts: null, cancelada_por: null });
  else almacen.insertar("reservas", { id: uuid(), clase_id: claseId, cliente_id: clienteId, invitado_id: null, compra_id: compraId, estado: "prereg", lugar, confirmada_ts: null, cancelada_ts: null, cancelada_por: null, creado_en: ahora() });
  return ok((lugar ? "Lugar " + lugar + " reservado" : "Pre-registro listo") + " — confirmar hasta " + q.config(tb).min_confirma + " min antes" + (cons ? cons.aviso : " · ⚠️ sin paquete activo"));
}
export function agendarInvitado(claseId, invitadoId, lugar = null) {
  const tb = t(); const inv = q.invitado(tb, invitadoId); if (!inv) return err("Invitado no encontrado");
  const max = q.config(tb).max_clases_invitado;
  if (q.clasesDeInvitado(tb, invitadoId) >= max) return err("Máximo " + max + " clases por invitado");
  if (lugar && q.lugaresOcupados(tb, claseId)[lugar]) return err("Ese lugar ya fue tomado, elige otro");
  almacen.insertar("reservas", { id: uuid(), clase_id: claseId, cliente_id: null, invitado_id: invitadoId, compra_id: null, estado: "reservada", lugar, confirmada_ts: ahora(), cancelada_ts: null, cancelada_por: null, creado_en: ahora() });
  return ok("🤝 " + inv.nombre + " agendad@" + (lugar ? " · lugar " + lugar : "") + " — clase " + q.clasesDeInvitado(t(), invitadoId) + "/" + max);
}
export function anotarEspera(claseId, clienteId) {
  if (q.esperaDe(t(), claseId).some(e => e.cliente_id === clienteId)) return err("Ya está en la lista de espera");
  almacen.insertar("lista_espera", { id: uuid(), clase_id: claseId, cliente_id: clienteId, creado_en: ahora() });
  return ok("Anotado en lista de espera (" + q.esperaDe(t(), claseId).length + "º)");
}
export function quitarEspera(claseId, clienteId) {
  almacen.eliminarDonde("lista_espera", e => e.clase_id === claseId && e.cliente_id === clienteId);
  return ok("Quitado de la lista de espera");
}
export function subirDeEspera(claseId, clienteId) {
  const tb = t(); const cl = almacen.buscar("clases", claseId);
  if (q.activos(tb, claseId).length >= cl.capacidad) return err("La clase sigue llena");
  almacen.eliminarDonde("lista_espera", e => e.clase_id === claseId && e.cliente_id === clienteId);
  const cons = consumirClase(clienteId);
  const lug = q.primerLugarLibre(t(), cl);
  const ex = q.reservasDe(tb, claseId).find(r => r.cliente_id === clienteId);
  const datos = { estado: "reservada", compra_id: cons ? cons.compra.id : null, confirmada_ts: ahora(), lugar: lug };
  if (ex) almacen.actualizar("reservas", ex.id, datos);
  else almacen.insertar("reservas", { id: uuid(), clase_id: claseId, cliente_id: clienteId, invitado_id: null, cancelada_ts: null, cancelada_por: null, creado_en: ahora(), ...datos });
  return ok("Alumno subido a la clase ✓" + (lug ? " Lugar " + lug : ""));
}
export function confirmarReserva(reservaId) {
  almacen.actualizar("reservas", reservaId, { estado: "reservada", confirmada_ts: ahora() });
  return ok("Asistencia confirmada ✓");
}
export function liberarLugar(reservaId) {
  const r = almacen.buscar("reservas", reservaId); if (!r) return err("Reserva no encontrada");
  almacen.actualizar("reservas", reservaId, { estado: "falta", lugar: null }); // no confirmó: pierde la clase y el lugar
  const sig = q.esperaDe(t(), r.clase_id)[0];
  if (sig) { const res = subirDeEspera(r.clase_id, sig.cliente_id); const cl = q.cliente(t(), sig.cliente_id); return ok("Lugar liberado → sube " + (cl ? cl.nombre : "alumno") + " de la espera" + (res.ok ? "" : " (" + res.error + ")")); }
  return ok("Lugar liberado");
}
export function cancelarReserva(reservaId, por = "recepción") {
  almacen.actualizar("reservas", reservaId, { estado: "cancelada", cancelada_ts: ahora(), cancelada_por: por });
  return ok("Reserva cancelada — la clase se descontó del paquete");
}
export function marcar(reservaId, estado) {
  almacen.actualizar("reservas", reservaId, { estado });
  return ok(estado === "asistio" ? "Asistencia registrada ✓" : estado === "falta" ? "Falta registrada" : "Estado actualizado");
}
export function elegirLugar(reservaId, lugar) {
  const r = almacen.buscar("reservas", reservaId); if (!r) return err("Reserva no encontrada");
  if (lugar && q.lugaresOcupados(t(), r.clase_id)[lugar]) return err("Ese lugar ya fue tomado, elige otro");
  almacen.actualizar("reservas", reservaId, { lugar });
  return ok("Lugar " + lugar + " asignado");
}

/* ---- Respaldo (sandbox) ---- */
export const exportarRespaldo = () => almacen.exportar();
export const importarRespaldo = json => { almacen.importar(json); return ok("Respaldo restaurado"); };
export const reiniciarDemo = () => { almacen.reiniciar(); return ok("Datos de demostración restablecidos"); };
