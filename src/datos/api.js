// Operaciones de escritura (una función por acción de negocio).
// Sandbox: escriben en `almacen`. En la Etapa 5 el mismo contrato se implementa contra Supabase.
// Cada función devuelve { ok, mensaje } o { ok:false, error }.
import { almacen } from "./almacen.js";
import * as q from "./consultas.js";
import * as inv from "./invitaciones.js";
import { uuid, hoyStr, sumarDias, fmtFecha, fmtDinero, claseDT, minsPara, horaDe, primerNombre } from "../utiles.js";
import { LIENZOS, TONOS, esAuto } from "./tema.js";
import { NEGOCIO } from "./estudio.js";

/* Con backend o sin él. Hoy el sandbox es el único camino; la Etapa 5 cambia
   este archivo entero por el adaptador de Supabase. */
const MODO_SUPABASE = (import.meta.env.VITE_MODO || "local") === "supabase";

/* Lo que se captura hoy es del estudio. Es el mismo valor que Postgres pone por
   omisión en `negocio_id`, escrito aquí para que el sandbox y la base no se
   separen: sin esto, una venta hecha en el sandbox no aparecería al cortar el
   P&L por negocio. Cuando la cafetería tenga pantalla, el negocio vendrá de
   quién está capturando, no de esta constante. */
const DEL_ESTUDIO = { negocio_id: NEGOCIO.estudio };
const ff = fmtFecha;

const t = () => almacen.get();
const ahora = () => new Date().toISOString();

/* Un lugar fuera de servicio no se aparta, ni siquiera desde recepción: la
 * cama no está. Devuelve el motivo si está caído, o null si se puede usar. */
function fueraDeServicio(tb, claseId, lugar) {
  if (!lugar) return null;
  const c = tb.clases.find(x => x.id === claseId); if (!c) return null;
  const b = q.bloqueoDe(tb, c.sala_id, lugar);
  return b ? "El lugar " + lugar + " está fuera de servicio (" + b.motivo + "). Elige otro." : null;
}
const ok = (mensaje, extra) => ({ ok: true, mensaje, ...extra });
const err = (error, extra) => ({ ok: false, error, ...extra });

/* ---- Paquetes: consumo de clase (activa el paquete pendiente al primer uso) ----
   `costo` son los créditos que cuesta esa clase según su tipo: con todos los
   tipos en 1 esto descuenta uno, como siempre. */
function consumirClase(clienteId, costo = 1, clase = null) {
  // `clase` deja que las reglas del plan decidan si ESTE paquete puede pagarla
  // (ver `q.planPermite`). Sin ella, el comportamiento es el de siempre.
  const ca = q.compraActiva(t(), clienteId, costo, clase);
  if (!ca) return null;
  const cambios = {};
  let aviso = "";
  if (q.esPendiente(ca)) {
    cambios.fecha_inicio = hoyStr();
    cambios.fecha_vence = sumarDias(hoyStr(), ca.vigencia_dias || 30);
    aviso = " · " + ca.nombre_paquete + " activado al primer uso, vence " + fmtFecha(cambios.fecha_vence);
  }
  if (ca.clases_total < 999) cambios.clases_usadas = ca.clases_usadas + costo;
  const nueva = almacen.actualizar("compras", ca.id, cambios);
  return { compra: nueva, aviso };
}
function devolverClase(compraId, costo = 1) {
  if (!compraId) return;
  const c = almacen.buscar("compras", compraId);
  if (c && c.clases_usadas > 0 && c.clases_total < 999) almacen.actualizar("compras", c.id, { clases_usadas: Math.max(0, c.clases_usadas - costo) });
}

/* ---- Clases ---- */
export function crearClases({ fecha, hora, tipo_id, categoria_id, profesor_id, sala_id, acomodo_id, capacidad, repetir = 1 }) {
  const tb = t();
  if (!fecha || !hora || !tipo_id) return err("Completa fecha, hora y tipo");
  // Un acomodo elegido a mano manda sobre el cupo de la categoría: ese cupo es
  // el valor por omisión del área, y el acomodo es una decisión explícita para
  // esta clase. Sin esto, un acomodo de baile para 18 quedaría topado en 10.
  const lugares = acomodo_id ? q.lugaresDeClase(tb, { sala_id, acomodo_id }) : 0;
  const cupo = acomodo_id ? lugares : q.cupoDe(tb, categoria_id);
  let cap = Math.min(parseInt(capacidad) || cupo, cupo);
  const s = sala_id ? q.sala(tb, sala_id) : null;
  if (s && !acomodo_id) cap = Math.min(cap, q.lugaresDeSala(s));
  const problemas = [];
  for (let i = 0; i < repetir; i++) {
    const f = sumarDias(fecha, i * 7);
    q.conflictosDe(tb, f, hora, profesor_id, sala_id).forEach(c => {
      const motivo = profesor_id && c.profesor_id === profesor_id ? q.nombreInstructor(tb, c) + " ya tiene " + q.nombreTipo(tb, c) : "la sala ya está ocupada por " + q.nombreTipo(tb, c);
      problemas.push("• " + ff(f) + " " + hora + " — " + motivo + " a las " + c.hora);
    });
  }
  if (problemas.length) return err("Empalme detectado — no se creó ninguna clase:\n\n" + problemas.slice(0, 8).join("\n") + (problemas.length > 8 ? "\n…y " + (problemas.length - 8) + " más" : "") + "\n\nCambia la hora, el instructor o la sala.");
  const filas = [];
  for (let i = 0; i < repetir; i++) filas.push({ id: uuid(), fecha: sumarDias(fecha, i * 7), hora, tipo_id, categoria_id, profesor_id: profesor_id || null, sala_id: sala_id || null, acomodo_id: acomodo_id || null, capacidad: cap, instructor_checkin: null, cancelada: false, creado_en: ahora() });
  almacen.insertarVarias("clases", filas);
  return ok(repetir > 1 ? repetir + " clases creadas" : "Clase creada", { ajustada: cap !== (parseInt(capacidad) || cupo) ? cap : null });
}
export function editarClase(id, { fecha, hora, tipo_id, categoria_id, profesor_id, sala_id, acomodo_id, capacidad }) {
  const tb = t();
  const cl = almacen.buscar("clases", id); if (!cl) return err("La clase no existe");
  if (!fecha || !hora || !tipo_id) return err("Completa fecha, hora y tipo");
  const ocupados = q.activos(tb, id).length;
  let cap = parseInt(capacidad) || cl.capacidad;
  if (cap < ocupados) return err("No puedes reducir la capacidad a " + cap + ": ya hay " + ocupados + " persona(s) agendadas.");
  const s = sala_id ? q.sala(tb, sala_id) : null;
  if (s) {
    const lug = acomodo_id ? q.lugaresDeClase(tb, { sala_id, acomodo_id }) : q.lugaresDeSala(s);
    if (cap > lug) cap = lug;
    // Cambiar a un acomodo más chico que la gente ya agendada dejaría a alguien
    // sin lugar y sin avisarle: se niega el cambio en vez de reacomodar a ciegas.
    if (cap < ocupados) return err((acomodo_id ? "Ese acomodo tiene " : "Esa sala tiene ") + lug + " lugares y ya hay " + ocupados + " agendados. " + (acomodo_id ? "Elige otro acomodo o cancela reservas." : "Elige otra sala."));
  }
  if (!acomodo_id) cap = Math.min(cap, q.cupoDe(tb, categoria_id));
  const conf = q.conflictosDe(tb, fecha, hora, profesor_id, sala_id, id);
  if (conf.length) return err("Empalme: " + (profesor_id && conf[0].profesor_id === profesor_id ? q.nombreInstructor(tb, conf[0]) + " ya tiene " + q.nombreTipo(tb, conf[0]) : "la sala está ocupada por " + q.nombreTipo(tb, conf[0])) + " a las " + conf[0].hora + " ese día.");
  const cambioSala = (cl.sala_id || null) !== (sala_id || null);
  // Cambiar el tipo cambia lo que cuesta la clase: a quien ya reservó se le
  // cobra o se le devuelve la diferencia, o su paquete queda mal contado.
  const dif = q.costoDeTipo(tb, tipo_id) - q.costoDeTipo(tb, cl.tipo_id);
  almacen.actualizar("clases", id, { fecha, hora, tipo_id, categoria_id, profesor_id: profesor_id || null, sala_id: sala_id || null, acomodo_id: acomodo_id || null, capacidad: cap });
  let ajustadas = 0;
  if (dif !== 0) q.activos(tb, id).forEach(r => {
    const co = r.compra_id ? almacen.buscar("compras", r.compra_id) : null;
    if (!co || co.clases_total >= 999) return;
    almacen.actualizar("compras", co.id, { clases_usadas: Math.max(0, co.clases_usadas + dif) });
    ajustadas++;
  });
  if (cambioSala) q.activos(tb, id).forEach(r => almacen.actualizar("reservas", r.id, { lugar: null }));
  const nota = ajustadas ? " · se ajustaron los créditos de " + ajustadas + " reserva(s) por el cambio de tipo" : "";
  return ok((cambioSala ? "Clase actualizada — al cambiar de sala, los lugares se liberaron para reasignar" : "Clase actualizada") + nota);
}
export function borrarClase(id) {
  const tb = t();
  const costo = q.costoDeClase(tb, almacen.buscar("clases", id));
  q.reservasDe(tb, id).forEach(r => { if (r.estado === "reservada" || r.estado === "prereg") devolverClase(r.compra_id, costo); });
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
  return ok(ts <= claseDT(c).getTime() - minI * 60000 ? "Instructor registrado — clase validada" : "Instructor registrado (fuera del límite de " + minI + " min)");
}

/* ---- Reservas ---- */
export function preRegistrar(claseId, clienteId, lugar = null) {
  const tb = t();
  const cl = almacen.buscar("clases", claseId); if (!cl) return err("La clase no existe");
  if (lugar && q.lugaresOcupados(tb, claseId)[lugar]) return err("Ese lugar ya fue tomado, elige otro");
  { const m = fueraDeServicio(tb, claseId, lugar); if (m) return err(m); }
  if (q.activos(tb, claseId).length >= cl.capacidad) return anotarEspera(claseId, clienteId);
  const ex = q.reservasDe(tb, claseId).find(r => r.cliente_id === clienteId);
  if (ex && ex.estado !== "cancelada") return err("Ya está en la clase");
  const costo = q.costoDeClase(tb, cl);
  const cons = consumirClase(clienteId, costo, cl);
  const compraId = cons ? cons.compra.id : null;
  if (ex) almacen.actualizar("reservas", ex.id, { estado: "prereg", compra_id: compraId, lugar, cancelada_ts: null, cancelada_por: null });
  else almacen.insertar("reservas", { id: uuid(), clase_id: claseId, cliente_id: clienteId, invitado_id: null, compra_id: compraId, estado: "prereg", lugar, confirmada_ts: null, cancelada_ts: null, cancelada_por: null, creado_en: ahora() });
  /* Recepción puede agendar sin paquete (lo hace hoy); el aviso dice por qué.
     Una regla del plan **tampoco la detiene**: es el mismo reparto que en
     cancelar, donde el mostrador puede devolver aunque el plazo haya pasado.
     Quien está frente a la alumna decide, y la pantalla le dice qué está
     decidiendo; el portal, donde no hay nadie que decida, sí bloquea. */
  const porElPlan = cons ? null : q.porQueNoAlcanza(tb, clienteId, costo, cl);
  const aviso = cons ? cons.aviso
    : porElPlan ? " · " + porElPlan + " — la clase queda sin pagar"
      : q.comprasDe(tb, clienteId).some(q.esVigenteCompra) ? " · su paquete no alcanza para esta clase (" + costo + " " + q.unidad(tb, costo) + ")"
        : " · sin paquete activo";
  return ok((lugar ? "Lugar " + lugar + " reservado" : "Pre-registro listo") + " — confirmar hasta " + q.config(tb).min_confirma + " min antes" + aviso);
}
export function agendarInvitado(claseId, invitadoId, lugar = null) {
  const tb = t(); const inv = q.invitado(tb, invitadoId); if (!inv) return err("Invitado no encontrado");
  const max = q.config(tb).max_clases_invitado;
  if (q.clasesDeInvitado(tb, invitadoId) >= max) return err("Máximo " + max + " clases por invitado");
  if (lugar && q.lugaresOcupados(tb, claseId)[lugar]) return err("Ese lugar ya fue tomado, elige otro");
  { const m = fueraDeServicio(tb, claseId, lugar); if (m) return err(m); }
  almacen.insertar("reservas", { id: uuid(), clase_id: claseId, cliente_id: null, invitado_id: invitadoId, compra_id: null, estado: "reservada", lugar, confirmada_ts: ahora(), cancelada_ts: null, cancelada_por: null, creado_en: ahora() });
  return ok(inv.nombre + " agendad@" + (lugar ? " · lugar " + lugar : "") + " — clase " + q.clasesDeInvitado(t(), invitadoId) + "/" + max);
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
  const cons = consumirClase(clienteId, q.costoDeClase(tb, cl), cl);
  const lug = q.primerLugarLibre(t(), cl);
  const ex = q.reservasDe(tb, claseId).find(r => r.cliente_id === clienteId);
  const datos = { estado: "reservada", compra_id: cons ? cons.compra.id : null, confirmada_ts: ahora(), lugar: lug };
  if (ex) almacen.actualizar("reservas", ex.id, datos);
  else almacen.insertar("reservas", { id: uuid(), clase_id: claseId, cliente_id: clienteId, invitado_id: null, cancelada_ts: null, cancelada_por: null, creado_en: ahora(), ...datos });
  return ok("Alumno subido a la clase" + (lug ? " · lugar " + lug : ""));
}
export function confirmarReserva(reservaId) {
  almacen.actualizar("reservas", reservaId, { estado: "reservada", confirmada_ts: ahora() });
  return ok("Asistencia confirmada");
}
export function liberarLugar(reservaId) {
  const r = almacen.buscar("reservas", reservaId); if (!r) return err("Reserva no encontrada");
  almacen.actualizar("reservas", reservaId, { estado: "falta", lugar: null }); // no confirmó: pierde la clase y el lugar
  const sig = q.esperaDe(t(), r.clase_id)[0];
  if (sig) { const res = subirDeEspera(r.clase_id, sig.cliente_id); const cl = q.cliente(t(), sig.cliente_id); return ok("Lugar liberado → sube " + (cl ? cl.nombre : "alumno") + " de la espera" + (res.ok ? "" : " (" + res.error + ")")); }
  return ok("Lugar liberado");
}
/**
 * Cancela una reserva desde recepción.
 *
 * `devolver` es una decisión explícita de quien está en el mostrador, no el
 * resultado del plazo: el admin tiene que poder devolver aunque el plazo ya
 * haya pasado —la alumna se enfermó, el estudio movió la clase, hubo un
 * acuerdo— y también poder no devolver. La pantalla propone lo que dice la
 * política (`q.devuelveAlCancelar`) y manda lo que el mostrador elija.
 */
export function cancelarReserva(reservaId, por = "recepción", devolver = false) {
  const r = almacen.buscar("reservas", reservaId); if (!r) return err("Reserva no encontrada");
  if (r.estado === "cancelada") return err("Esa reserva ya estaba cancelada");
  const tb = t();
  const c = almacen.buscar("clases", r.clase_id);
  // El ilimitado no gastó crédito al reservar, así que no hay nada que
  // devolverle por mucho que el mostrador lo pida: se registra tal cual.
  const hubo = !!devolver && q.creditoDevolvible(tb, r);
  almacen.actualizar("reservas", reservaId, { estado: "cancelada", cancelada_ts: ahora(), cancelada_por: por, lugar: null, credito_devuelto: hubo });
  if (hubo) { devolverClase(r.compra_id, q.costoDeClase(tb, c)); return ok("Reserva cancelada — " + seDevolvio(tb, c)); }
  if (!q.creditoDevolvible(tb, r)) return ok("Reserva cancelada — no había crédito que devolver");
  return ok("Reserva cancelada — la clase se descontó del paquete");
}

/** «se devolvió 1 clase» / «se devolvieron 22 créditos»: el verbo concuerda. */
function textoCredito(tb, clase) {
  const costo = q.costoDeClase(tb, clase);
  return costo + " " + q.unidad(tb, costo);
}
function seDevolvio(tb, clase) {
  const costo = q.costoDeClase(tb, clase);
  return (costo === 1 ? "se devolvió " : "se devolvieron ") + textoCredito(tb, clase);
}
export function marcar(reservaId, estado) {
  almacen.actualizar("reservas", reservaId, { estado });
  return ok(estado === "asistio" ? "Asistencia registrada" : estado === "falta" ? "Falta registrada" : "Estado actualizado");
}
export function elegirLugar(reservaId, lugar) {
  const r = almacen.buscar("reservas", reservaId); if (!r) return err("Reserva no encontrada");
  if (lugar && q.lugaresOcupados(t(), r.clase_id)[lugar]) return err("Ese lugar ya fue tomado, elige otro");
  { const m = fueraDeServicio(t(), r.clase_id, lugar); if (m) return err(m); }
  almacen.actualizar("reservas", reservaId, { lugar });
  return ok("Lugar " + lugar + " asignado");
}

/* ---- Llegada al estudio (recepción) ---- */
/** Registra la llegada desde la credencial: `valor` es lo escaneado o tecleado. */
export function checkInCredencial(valor, via = "qr") {
  const tb = t();
  const cl = q.porCredencial(tb, valor);
  if (!cl) return err("Credencial no reconocida");
  if (!cl.activo) return err(cl.nombre + " está dada de baja");
  const par = q.reservaDeHoy(tb, cl.id);
  if (!par) return err(cl.nombre + " no tiene clase reservada hoy", { cliente: cl });
  if (par.r.llegada_ts) return err(primerNombre(cl.nombre) + " ya había registrado su llegada a las " + horaDe(par.r.llegada_ts), { cliente: cl });
  return registrarLlegada(par.r.id, via);
}

/** Registra la llegada de una reserva concreta (recepción la marca en la lista). */
export function checkInReserva(reservaId, via = "manual") {
  const r = almacen.buscar("reservas", reservaId);
  if (!r) return err("Reserva no encontrada");
  if (r.llegada_ts) return err("Esa llegada ya estaba registrada a las " + horaDe(r.llegada_ts));
  return registrarLlegada(reservaId, via);
}

function registrarLlegada(reservaId, via) {
  const r = almacen.buscar("reservas", reservaId);
  const cl = r.cliente_id ? q.cliente(t(), r.cliente_id) : q.invitado(t(), r.invitado_id);
  const clase = almacen.buscar("clases", r.clase_id);
  const ts = ahora();
  // La clase ya se descontó del paquete al reservar; aquí solo se marca que llegó.
  almacen.actualizar("reservas", reservaId, { estado: "asistio", llegada_ts: ts, llegada_via: via });
  const tarde = clase && minsPara(clase) < -5 ? " · llegó tarde" : "";
  return ok("¡Hola, " + primerNombre(cl ? cl.nombre : "") + "! Llegada registrada a las " + horaDe(ts) + tarde,
    { cliente: cl, clase, hora: horaDe(ts) });
}

/** Deshace una llegada mal registrada. */
export function deshacerLlegada(reservaId) {
  const r = almacen.buscar("reservas", reservaId);
  if (!r || !r.llegada_ts) return err("Esa reserva no tiene llegada registrada");
  almacen.actualizar("reservas", reservaId, { estado: "reservada", llegada_ts: null, llegada_via: null });
  return ok("Llegada deshecha");
}

/** Cambia el token de la credencial: la anterior deja de servir. */
export function rotarCredencial(clienteId) {
  const cl = q.cliente(t(), clienteId);
  if (!cl) return err("Alumno no encontrado");
  almacen.actualizar("clientes", clienteId, { qr_token: nuevoToken(), actualizado_en: ahora() });
  return ok("Credencial nueva — la anterior ya no sirve");
}

/* ---- Respaldo (sandbox) ---- */
export const exportarRespaldo = () => almacen.exportar();
export const importarRespaldo = json => { almacen.importar(json); return ok("Respaldo restaurado"); };
export const reiniciarDemo = () => { almacen.reiniciar(); return ok("Datos de demostración restablecidos"); };

/* ---- Alumnos ---- */
function nuevoCodigo() {
  const tb = t(); let cod;
  do { cod = String(Math.floor(1000 + Math.random() * 9000)); }
  while (tb.clientes.some(c => c.codigo === cod) || tb.profesores.some(p => p.codigo === cod));
  return cod;
}
/* Token de la credencial: 20 caracteres al azar, no adivinable y rotable. */
function nuevoToken() {
  const tb = t(); let tok;
  do {
    const b = new Uint8Array(10);
    if (globalThis.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
    tok = Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  } while (tb.clientes.some(c => c.qr_token === tok));
  return tok;
}
const limpio = v => { const s = (v ?? "").toString().trim(); return s === "" ? null : s; };

/** Alta o edición. `datos` = columnas de clientes; `clinico` = columnas de clientes_clinico; `alerta` = {tiene_restriccion, nota_breve}; `zonas` = mapa del cuerpo. */
export function guardarCliente(id, datos, clinico, alerta, zonas) {
  if (!limpio(datos.nombre)) return err("El nombre es obligatorio");
  const fila = {
    nombre: datos.nombre.trim(), telefono: limpio(datos.telefono), email: limpio(datos.email), fecha_nac: limpio(datos.fecha_nac), lugar_nac: limpio(datos.lugar_nac),
    curp: limpio(datos.curp) && datos.curp.trim().toUpperCase(), rfc: limpio(datos.rfc) && datos.rfc.trim().toUpperCase(), cp: limpio(datos.cp),
    requiere_factura: !!datos.requiere_factura, emer_nombre: limpio(datos.emer_nombre), emer_tel: limpio(datos.emer_tel), notas: limpio(datos.notas),
    foto_path: datos.foto_path || null, actualizado_en: ahora(),
    // Por dónde llegó. El detalle solo se guarda si su origen lo pide: un
    // «¿quién la recomendó?» pegado a «pasó por el local» no quiere decir nada.
    origen: limpio(datos.origen) || null,
    origen_detalle: limpio(datos.origen) && limpio(datos.origen_detalle) ? datos.origen_detalle.trim() : null,
  };
  let cid = id, mensaje;
  if (id) { almacen.actualizar("clientes", id, fila); mensaje = "Alumno guardado"; }
  else { cid = uuid(); const codigo = nuevoCodigo(); almacen.insertar("clientes", { id: cid, codigo, qr_token: nuevoToken(), activo: true, creado_en: ahora(), ...fila }); mensaje = "Alumno dado de alta — código " + codigo; }
  if (clinico) {
    const cl = { tipo_sangre: limpio(clinico.tipo_sangre), alergias: limpio(clinico.alergias), lesiones: limpio(clinico.lesiones), operaciones: limpio(clinico.operaciones),
      permiso_path: clinico.permiso_path || null, permiso_nombre: clinico.permiso_nombre || null, permiso_fecha: clinico.permiso_fecha || null, actualizado_en: ahora() };
    const hayDatos = Object.values(cl).some(v => v && v !== cl.actualizado_en);
    if (hayDatos || q.clinicoDe(t(), cid)) almacen.upsertPor("clientes_clinico", "cliente_id", cid, cl);
  }
  if (alerta) {
    if (alerta.tiene_restriccion || q.alertaSaludDe(t(), cid)) almacen.upsertPor("clientes_alerta_salud", "cliente_id", cid, { tiene_restriccion: !!alerta.tiene_restriccion, nota_breve: alerta.tiene_restriccion ? limpio(alerta.nota_breve) : null });
  }
  if (zonas) {
    // La pantalla manda la lista completa y aquí se reemplaza, igual que el
    // resto del formulario, que tampoco guarda nada hasta que se oprime Guardar.
    // A la zona que ya existía se le conservan `id` y `creado_en`: la marca no
    // es nueva solo porque se haya vuelto a guardar la ficha.
    const previas = q.zonasDe(t(), cid);
    almacen.eliminarDonde("clientes_zonas", x => x.cliente_id === cid);
    const filas = zonas.filter(z => z && z.zona && z.tipo).map(z => {
      const antes = previas.find(p => p.zona === z.zona && p.lado === (z.lado || "centro"));
      return {
        id: (antes && antes.id) || uuid(), cliente_id: cid,
        zona: z.zona, lado: z.lado || "centro", tipo: z.tipo,
        nota: limpio(z.nota), desde: limpio(z.desde),
        creado_en: (antes && antes.creado_en) || ahora(),
      };
    });
    if (filas.length) almacen.insertarVarias("clientes_zonas", filas);
  }
  return ok(mensaje, { id: cid });
}
export function crearInvitado({ nombre, telefono, email, fecha_nac, alumno_id, notas }) {
  if (!limpio(nombre)) return err("El nombre es obligatorio");
  const fila = { id: uuid(), nombre: nombre.trim(), telefono: limpio(telefono), email: limpio(email), fecha_nac: limpio(fecha_nac), alumno_id: alumno_id || null, notas: limpio(notas), creado_en: ahora() };
  almacen.insertar("invitados", fila);
  return ok("Registrado como INVITADO (no alumno)", { id: fila.id });
}
export function borrarCliente(id) {
  const c = almacen.buscar("clientes", id); if (!c) return err("Alumno no encontrado");
  const compras = q.comprasDe(t(), id).map(x => x.id);
  almacen.eliminarDonde("pagos", p => compras.includes(p.compra_id));
  almacen.eliminarDonde("compras", x => x.cliente_id === id);
  almacen.eliminarDonde("reservas", r => r.cliente_id === id);
  almacen.eliminarDonde("lista_espera", e => e.cliente_id === id);
  almacen.eliminarDonde("clientes_clinico", x => x.cliente_id === id);
  almacen.eliminarDonde("clientes_zonas", x => x.cliente_id === id);
  almacen.eliminarDonde("clientes_alerta_salud", x => x.cliente_id === id);
  t().invitados.filter(i => i.alumno_id === id).forEach(i => almacen.actualizar("invitados", i.id, { alumno_id: null }));
  almacen.eliminar("clientes", id);
  return ok("Alumno eliminado");
}

/* ---- Venta de paquetes, pagos, compras ---- */
function registrarUsoCupon(cu, clienteId, descuento, origen) {
  almacen.actualizar("cupones", cu.id, { usados: (cu.usados || 0) + 1 });
  almacen.insertar("cupon_usos", { ...DEL_ESTUDIO, id: uuid(), cupon_id: cu.id, codigo: cu.codigo, cliente_id: clienteId || null, descuento, origen, fecha: hoyStr(), creado_en: ahora() });
}
export function venderPaquete({ cliente_id, paquete_id, tipoInicio = "hoy", fechaInicio, cupon, pagoInicial = 0, metodo = "Efectivo" }) {
  const tb = t(); const p = tb.paquetes.find(x => x.id === paquete_id); if (!p) return err("Elige un paquete");
  let cu = null, desc = 0;
  if (limpio(cupon)) { const r = q.cuponPorCodigo(tb, cupon, cliente_id); if (r.err) return err("Cupón no aplicado: " + r.err); cu = r.cu; desc = q.descuentoDe(cu, Number(p.precio)); }
  const precio = Math.round((Number(p.precio) - desc) * 100) / 100;
  /* La fecha fija del plan manda sobre lo que se eligió en la pantalla: es la
     única de las tres reglas de inicio que trata de todos juntos —el reto de
     enero empieza el día 4, y quien empiece el 9 no está en el mismo reto—.
     Se resuelve aquí y no solo en el selector porque la pantalla no es lo
     único que vende: un importe de respaldo o el POS entran por el mismo lado. */
  const regla = q.inicioDelPlan(tb, p.id);
  const modo = regla.manda ? regla.modo : tipoInicio;
  const pendiente = modo === "alUso";
  const inicio = modo === "fecha" ? (regla.manda ? regla.fecha : (fechaInicio || hoyStr())) : hoyStr();
  // Que una compra sea de prueba se deriva del tipo del paquete, no se teclea:
  // así nadie tiene que acordarse de marcarla y el número de conversión no
  // depende de que a alguien se le olvide.
  const compra = { id: uuid(), cliente_id, paquete_id: p.id, nombre_paquete: p.nombre, es_prueba: p.tipo === "prueba", clases_total: p.clases, clases_usadas: 0, fecha_compra: hoyStr(),
    fecha_inicio: pendiente ? null : inicio, fecha_vence: pendiente ? null : sumarDias(inicio, p.vigencia_dias), vigencia_dias: p.vigencia_dias,
    congelamiento_dias: p.congelamiento_dias || 0, congelados: [], precio, cupon_codigo: cu ? cu.codigo : null, creado_en: ahora() };
  almacen.insertar("compras", compra);
  const pago = parseFloat(pagoInicial) || 0;
  if (pago > 0) almacen.insertar("pagos", { id: uuid(), compra_id: compra.id, fecha: hoyStr(), monto: Math.min(pago, precio), metodo, creado_en: ahora() });
  if (cu) registrarUsoCupon(cu, cliente_id, desc, "Venta paquete");
  const comoEmpieza = pendiente ? " · se activará al primer uso"
    : regla.manda ? " · empieza el " + fmtFecha(inicio) + ", como todo el plan"
      : modo === "fecha" ? " · empieza el " + fmtFecha(inicio) : "";
  return ok("Paquete vendido " + p.nombre + comoEmpieza + (desc > 0 ? " · cupón −$" + desc.toLocaleString("es-MX") : ""), { id: compra.id });
}
export function registrarPago(compraId, monto, metodo) {
  const m = parseFloat(monto); if (!m || m <= 0) return err("Monto inválido");
  if (!almacen.buscar("compras", compraId)) return err("Paquete no encontrado");
  almacen.insertar("pagos", { id: uuid(), compra_id: compraId, fecha: hoyStr(), monto: m, metodo: metodo || "Efectivo", creado_en: ahora() });
  return ok("Pago registrado");
}
export function editarPago(pagoId, { fecha, monto, metodo }) {
  const m = parseFloat(monto); if (!m || m <= 0) return err("Monto inválido");
  const p = almacen.buscar("pagos", pagoId); if (!p) return err("Pago no encontrado");
  almacen.actualizar("pagos", pagoId, { fecha: fecha || p.fecha, monto: m, metodo: metodo || p.metodo });
  return ok("Pago corregido");
}
export function borrarPago(pagoId) { almacen.eliminar("pagos", pagoId); return ok("Pago eliminado — saldo actualizado"); }
export function editarCompra(compraId, { fecha_inicio, fecha_vence, clases_total, clases_usadas, precio }) {
  const co = almacen.buscar("compras", compraId); if (!co) return err("Paquete no encontrado");
  const tot = parseInt(clases_total) || co.clases_total, usadas = parseInt(clases_usadas) || 0;
  if (usadas > tot && tot < 999) return err("Las clases usadas no pueden exceder el total");
  const nIni = fecha_inicio || co.fecha_inicio, nVen = fecha_vence || co.fecha_vence;
  almacen.actualizar("compras", compraId, { fecha_inicio: nIni, fecha_vence: nVen, clases_total: tot, clases_usadas: usadas, precio: parseFloat(precio) || 0 });
  return ok("Paquete actualizado");
}
export function borrarCompra(compraId) {
  t().reservas.filter(r => r.compra_id === compraId).forEach(r => almacen.actualizar("reservas", r.id, { compra_id: null }));
  almacen.eliminarDonde("pagos", p => p.compra_id === compraId);
  almacen.eliminar("compras", compraId);
  return ok("Paquete eliminado");
}
export function congelarCompra(compraId, dias) {
  const co = almacen.buscar("compras", compraId); if (!co) return err("Paquete no encontrado");
  const d = parseInt(dias); if (!d || d < 1) return err("Indica los días a congelar");
  const disp = (co.congelamiento_dias || 0) - q.diasCongelados(co);
  if (d > disp) return err("Solo tiene " + disp + " día(s) de congelamiento disponibles");
  if (!co.fecha_vence) return err("El paquete aún no está activo");
  const nueva = sumarDias(co.fecha_vence, d);
  almacen.actualizar("compras", compraId, { congelados: [...(co.congelados || []), { fecha: hoyStr(), dias: d }], fecha_vence: nueva });
  return ok("Paquete congelado " + d + " día(s) — nueva vigencia " + fmtFecha(nueva));
}

/* ---- Punto de venta ---- */
/** carrito: [{ tipo: 'producto'|'paquete', id, cantidad }]. Cobra todo en una operación: stock, ventas, compras+pagos, uso de cupón. */
export function cobrarPOS({ carrito, cliente_id, metodo, cupon }) {
  const tb = t();
  if (!carrito || !carrito.length) return err("El ticket está vacío");
  const hayPaquete = carrito.some(i => i.tipo === "paquete");
  if (hayPaquete && !cliente_id) return err("Selecciona el alumno para la venta de paquetes");
  const info = i => (i.tipo === "producto" ? tb.productos.find(x => x.id === i.id) : tb.paquetes.find(x => x.id === i.id));
  for (const i of carrito) {
    const p = info(i); if (!p) return err("Artículo no encontrado");
    if (i.tipo === "producto" && i.cantidad > p.stock) return err("Stock insuficiente de " + p.nombre);
  }
  const subtotal = carrito.reduce((s, i) => s + Number(info(i).precio) * i.cantidad, 0);
  let cu = null, desc = 0;
  if (limpio(cupon)) { const r = q.cuponPorCodigo(tb, cupon, cliente_id || null); if (r.err) return err("Cupón " + cupon.toUpperCase() + ": " + r.err); cu = r.cu; desc = q.descuentoDe(cu, subtotal); }
  const factor = subtotal > 0 ? (subtotal - desc) / subtotal : 1;
  // El redondeo por línea puede dejar centavos de diferencia: se ajustan en la última línea
  const netos = carrito.map(i => Math.round(Number(info(i).precio) * i.cantidad * factor * 100) / 100);
  const ajuste = Math.round((subtotal - desc - netos.reduce((s, n) => s + n, 0)) * 100) / 100;
  if (ajuste && netos.length) netos[netos.length - 1] = Math.round((netos[netos.length - 1] + ajuste) * 100) / 100;
  let total = 0;
  carrito.forEach((i, idx) => {
    const p = info(i);
    if (i.tipo === "producto") {
      const neto = netos[idx]; total += neto;
      almacen.actualizar("productos", p.id, { stock: p.stock - i.cantidad });
      almacen.insertar("ventas", { ...DEL_ESTUDIO, id: uuid(), fecha: hoyStr(), producto_id: p.id, nombre_producto: p.nombre, cantidad: i.cantidad, monto: neto, costo_total: i.cantidad * Number(p.costo || 0), metodo, cliente_id: cliente_id || null, cupon_codigo: cu ? cu.codigo : null, creado_en: ahora() });
    } else {
      const netoU = Math.round(netos[idx] / i.cantidad * 100) / 100;
      for (let n = 0; n < i.cantidad; n++) {
        const precioU = n === i.cantidad - 1 ? Math.round((netos[idx] - netoU * (i.cantidad - 1)) * 100) / 100 : netoU;
        total += precioU;
        const id = uuid();
        almacen.insertar("compras", { id, cliente_id, paquete_id: p.id, nombre_paquete: p.nombre, es_prueba: p.tipo === "prueba", clases_total: p.clases, clases_usadas: 0, fecha_compra: hoyStr(), fecha_inicio: hoyStr(), fecha_vence: sumarDias(hoyStr(), p.vigencia_dias), vigencia_dias: p.vigencia_dias, congelamiento_dias: p.congelamiento_dias || 0, congelados: [], precio: precioU, cupon_codigo: cu ? cu.codigo : null, creado_en: ahora() });
        almacen.insertar("pagos", { id: uuid(), compra_id: id, fecha: hoyStr(), monto: precioU, metodo, creado_en: ahora() });
      }
    }
  });
  if (cu && desc > 0) registrarUsoCupon(cu, cliente_id || null, desc, "POS");
  return ok("Venta cobrada: $" + total.toLocaleString("es-MX") + (desc > 0 ? " (cupón −$" + desc.toLocaleString("es-MX") + ")" : "") + " · " + metodo, { total });
}
export function borrarVenta(ventaId) {
  const v = almacen.buscar("ventas", ventaId); if (!v) return err("Venta no encontrada");
  const p = v.producto_id ? almacen.buscar("productos", v.producto_id) : null;
  if (p) almacen.actualizar("productos", p.id, { stock: p.stock + v.cantidad });
  almacen.eliminar("ventas", ventaId);
  return ok("Venta eliminada — stock restaurado" + (p ? " (" + p.nombre + ": " + (p.stock + v.cantidad) + ")" : ""));
}

/* ---- Portal del alumno ---- */
export function reservarComoAlumno(claseId, clienteId, lugar = null) {
  const tb = t(); const c = almacen.buscar("clases", claseId); if (!c) return err("La clase no existe");
  const costo = q.costoDeClase(tb, c);
  const cr = q.creditosDe(tb, clienteId);
  if (cr.restantes <= 0) return err("Sin créditos: realiza tu pago en recepción");
  // Una clase se paga de un solo paquete: no se juntan los créditos de dos.
  if (cr.porPaquete < costo) return err("Esta clase cuesta " + costo + " créditos y tu paquete con más saldo tiene " + cr.porPaquete + ". Pasa a recepción para completarlo.");
  /* Las reglas del plan, con su motivo. Aquí **sí** se bloquea: del otro lado
     de esta pantalla no hay nadie del estudio que pueda decidir una excepción,
     y apartar un lugar que el plan no paga deja a la alumna creyendo que tiene
     clase. El motivo se enseña tal cual: un «no se puede» a secas termina en
     una llamada a recepción, que es el trabajo que esto venía a quitar. */
  { const m = q.porQueNoAlcanza(tb, clienteId, costo, c); if (m) return err(m); }
  if (minsPara(c) <= 0) return err("Esta clase ya comenzó");
  if (q.activos(tb, claseId).some(r => r.cliente_id === clienteId)) return err("Ya estás en esta clase");
  if (q.esperaDe(tb, claseId).some(e => e.cliente_id === clienteId)) return err("Ya estás en la lista de espera");
  if (q.activos(tb, claseId).length >= c.capacidad) { const r = anotarEspera(claseId, clienteId); return r.ok ? ok("Estás en lista de espera (" + q.esperaDe(t(), claseId).length + "º). Te avisaremos si se libera un lugar.") : r; }
  return preRegistrar(claseId, clienteId, lugar);
}
export function confirmarComoAlumno(reservaId) {
  const r = almacen.buscar("reservas", reservaId); if (!r || r.estado !== "prereg") return err("La reserva ya no está en pre-registro");
  const c = almacen.buscar("clases", r.clase_id);
  if (q.preregVencida(t(), c, r)) return err("El límite de confirmación (" + q.config(t()).min_confirma + " min antes) ya pasó");
  almacen.actualizar("reservas", reservaId, { estado: "reservada", confirmada_ts: ahora() });
  return ok("¡Asistencia confirmada! Te esperamos 🧘");
}
/** Cancela y, si hay lista de espera, pasa al siguiente a pre-registro. */
export function cancelarComoAlumno(reservaId) {
  const r = almacen.buscar("reservas", reservaId); if (!r || r.estado === "cancelada") return err("Reserva no encontrada");
  const tb = t();
  const c = almacen.buscar("clases", r.clase_id);
  if (minsPara(c) <= 0) return err("La clase ya comenzó, ya no es posible cancelar");
  /* El plazo del estudio decide si el crédito vuelve. Se resuelve ANTES de
     tocar la lista de espera: esa promoción consume el crédito de OTRA compra,
     la de quien entra, y las dos no se deben cruzar. */
  const aTiempo = q.devuelveAlCancelar(tb, c, r);
  const devuelve = aTiempo && q.creditoDevolvible(tb, r);
  almacen.actualizar("reservas", reservaId, { estado: "cancelada", cancelada_ts: ahora(), cancelada_por: "alumno", lugar: null, credito_devuelto: devuelve });
  if (devuelve) devolverClase(r.compra_id, q.costoDeClase(tb, c));
  const sig = q.esperaDe(t(), c.id)[0];
  if (sig) {
    almacen.eliminarDonde("lista_espera", e => e.id === sig.id);
    const cons = consumirClase(sig.cliente_id, q.costoDeClase(t(), c), c);
    almacen.insertar("reservas", { id: uuid(), clase_id: c.id, cliente_id: sig.cliente_id, invitado_id: null, compra_id: cons ? cons.compra.id : null, estado: "prereg", lugar: q.primerLugarLibre(t(), c), confirmada_ts: null, cancelada_ts: null, cancelada_por: null, creado_en: ahora() });
  }
  if (devuelve) return ok("Clase cancelada a tiempo — " + textoCredito(tb, c) + " de vuelta en tu paquete");
  if (aTiempo) return ok("Clase cancelada a tiempo");
  return ok("Clase cancelada — se descontó de tu paquete");
}

/* ---- Los eventos del estudio (supabase/18-eventos.sql) ---- */
export function guardarEvento(id, d) {
  if (!limpio(d.nombre)) return err("Ponle nombre al evento");
  if (!limpio(d.fecha)) return err("Falta la fecha del evento");
  const cupo = parseInt(d.cupo, 10);
  const fila = { nombre: d.nombre.trim(), descripcion: limpio(d.descripcion), fecha: d.fecha,
    hora: limpio(d.hora), lugar: limpio(d.lugar),
    // Nulo = sin límite, que es el caso del café en la terraza.
    cupo: Number.isFinite(cupo) && cupo > 0 ? cupo : null,
    precio: parseFloat(d.precio) || 0, activo: d.activo !== false };
  if (id) {
    // Bajar el cupo por debajo de quien ya se apuntó dejaría a alguien fuera
    // sin que nadie decida a quién, así que no se hace solo.
    const ya = q.inscritosDe(t(), id).length;
    if (fila.cupo && fila.cupo < ya) return err("Ya hay " + ya + " inscritos: primero saca a alguien de la lista");
    almacen.actualizar("eventos", id, fila);
  } else almacen.insertar("eventos", { id: uuid(), creado_en: ahora(), ...fila });
  return ok("Evento guardado");
}

export function borrarEvento(id) {
  const ins = q.inscritosDe(t(), id);
  // Con gente apuntada se desactiva, no se borra: borrarlo se llevaría quién
  // pagó, y el día que alguien reclame no habría con qué contestarle.
  if (ins.length) { almacen.actualizar("eventos", id, { activo: false }); return ok("Evento desactivado — tiene " + ins.length + " inscrito(s), así que no se borró"); }
  almacen.eliminar("eventos", id); return ok("Evento eliminado");
}

/**
 * Apuntar a alguien a un evento.
 *
 * `quien` es `{ cliente_id }`, `{ invitado_id }` o `{ nombre }` — los tres
 * caminos del esquema. El tercero es para la amiga que vino al café una vez:
 * darla de alta como alumna por un evento ensucia la base y le mueve los
 * números de captación.
 */
export function inscribirAEvento(eventoId, quien, precio) {
  const d = q.datosEvento(t(), eventoId);
  if (!d.evento) return err("Ese evento no existe");
  if (d.lleno) return err("El evento está lleno");
  if (quien.cliente_id && d.inscritos.some(i => i.cliente_id === quien.cliente_id)) return err("Ya está en la lista");
  if (quien.invitado_id && d.inscritos.some(i => i.invitado_id === quien.invitado_id)) return err("Ya está en la lista");
  if (!quien.cliente_id && !quien.invitado_id && !limpio(quien.nombre)) return err("Dinos quién viene");
  const p = precio === undefined || precio === null || precio === "" ? Number(d.evento.precio) || 0 : parseFloat(precio) || 0;
  almacen.insertar("evento_inscripciones", { id: uuid(), evento_id: eventoId,
    cliente_id: quien.cliente_id || null, invitado_id: quien.invitado_id || null,
    nombre: quien.cliente_id || quien.invitado_id ? null : quien.nombre.trim(),
    precio: p, pagado_en: null, asistio: null, creado_en: ahora() });
  return ok("Inscrito" + (p ? " · falta cobrar " + fmtDinero(p) : ""));
}

export function quitarDeEvento(id) { almacen.eliminar("evento_inscripciones", id); return ok("Quitado de la lista"); }

/** Fecha y no booleano, por lo mismo que `egresos.pagado_en`: «ya pagó» lleva pegado un «¿cuándo?». */
export function cobrarEvento(id, cobrado) {
  almacen.actualizar("evento_inscripciones", id, { pagado_en: cobrado ? hoyStr() : null });
  return ok(cobrado ? "Cobrado" : "Marcado como no pagado");
}

/** Nulo = todavía no se pasa lista; false = no vino, que sí importa si ya pagó. */
export function asistioAEvento(id, vino) {
  almacen.actualizar("evento_inscripciones", id, { asistio: vino });
  return ok(vino ? "Asistió" : "No vino");
}

/* ---- Cómo estuvo la clase (supabase/17-calificaciones.sql) ---- */
/**
 * Califica una clase a la que se asistió.
 *
 * Solo quien fue, y una sola vez por reserva —la segunda **corrige** la
 * primera, no se agrega—. Cambiar de opinión sobre una clase es legítimo;
 * acumular tres calificaciones de la misma persona para la misma clase no, y
 * la llave única del esquema lo impide del lado de la base.
 *
 * No se borra: borrar la propia calificación serviría sobre todo para que no
 * quede constancia de lo que se dijo, y el estudio ya la leyó.
 */
export function calificarClase(reservaId, estrellas, comentario) {
  const r = t().reservas.find(x => x.id === reservaId);
  if (!r) return err("Esa reserva no existe");
  if (r.estado !== "asistio") return err("Solo se califica una clase a la que entraste");
  const e = Number(estrellas);
  if (!Number.isInteger(e) || e < 1 || e > 5) return err("Elige de 1 a 5 estrellas");
  const ya = q.calificacionDe(t(), reservaId);
  const fila = { estrellas: e, comentario: limpio(comentario) };
  if (ya) { almacen.actualizar("calificaciones", ya.id, fila); return ok("Gracias, quedó actualizada"); }
  almacen.insertar("calificaciones", { id: uuid(), reserva_id: reservaId, creado_en: ahora(), ...fila });
  return ok("Gracias por decirnos cómo estuvo");
}

/* ---- Profesores ---- */
export function guardarProfesor(id, d) {
  if (!limpio(d.nombre)) return err("Nombre obligatorio");
  const correo = String(d.email || "").trim().toLowerCase();
  if (correo && !inv.correoValido(correo)) return err("Ese correo no tiene forma de correo");
  // Los cuatro modelos de pago se SUMAN, no se eligen (supabase/16-nomina.sql).
  // Vacío se guarda como null y no como 0: null es «no lleva este modelo» y 0
  // sería «lleva este modelo, y vale cero», que en el desglose se vería como
  // un renglón de $0 que nadie puso.
  const pago = x => { const v = parseFloat(x); return Number.isFinite(v) && v > 0 ? v : null; };
  const pct = pago(d.pago_pct);
  if (pct !== null && pct > 100) return err("El porcentaje del ingreso no puede pasar de 100");
  const fila = { nombre: d.nombre.trim(), especialidades: d.especialidades || [], telefono: limpio(d.telefono), email: correo || null, fecha_nac: limpio(d.fecha_nac), color: d.color || "#6b7d5e", bio: limpio(d.bio),
    pago_fijo: pago(d.pago_fijo), pago_clase: pago(d.pago_clase), pago_asistente: pago(d.pago_asistente), pago_pct: pct,
    foto_path: d.foto_path || null };
  if (id) almacen.actualizar("profesores", id, fila);
  else almacen.insertar("profesores", { id: uuid(), codigo: nuevoCodigo(), activo: true, creado_en: ahora(), ...fila });
  return ok("Profesor guardado");
}
/**
 * Un bono es de UN mes y lleva su porqué.
 *
 * No es una propiedad del instructor —no se le paga todos los meses— y por eso
 * no es una columna suya. El concepto es obligatorio: un monto sin razón, tres
 * meses después, no se puede ni defender ni repetir.
 */
export function agregarBono(profesorId, mes, concepto, monto) {
  if (!profesorId) return err("Falta el instructor");
  if (!/^\d{4}-\d{2}$/.test(String(mes || ""))) return err("Falta el mes del bono");
  if (!limpio(concepto)) return err("Dile por qué es el bono");
  const m = parseFloat(monto);
  if (!Number.isFinite(m) || m === 0) return err("Falta el monto del bono");
  almacen.insertar("profesor_bonos", { id: uuid(), profesor_id: profesorId, mes, concepto: concepto.trim(), monto: m, creado_en: ahora() });
  return ok("Bono agregado");
}
export function borrarBono(id) { almacen.eliminar("profesor_bonos", id); return ok("Bono eliminado"); }

export function borrarProfesor(id) {
  t().clases.filter(c => c.profesor_id === id).forEach(c => almacen.actualizar("clases", c.id, { profesor_id: null }));
  almacen.eliminar("profesores", id); return ok("Profesor eliminado");
}

/* ---- Invitados ---- */
export function guardarInvitado(id, d) {
  if (!limpio(d.nombre)) return err("El nombre es obligatorio");
  const fila = { nombre: d.nombre.trim(), telefono: limpio(d.telefono), email: limpio(d.email), fecha_nac: limpio(d.fecha_nac), alumno_id: d.alumno_id || null, notas: limpio(d.notas) };
  if (id) almacen.actualizar("invitados", id, fila); else almacen.insertar("invitados", { id: uuid(), creado_en: ahora(), ...fila });
  return ok("Invitado guardado");
}
export function borrarInvitado(id) { almacen.eliminarDonde("reservas", r => r.invitado_id === id); almacen.eliminar("invitados", id); return ok("Invitado eliminado"); }
export function convertirInvitado(id) {
  const tb = t(); const i = q.invitado(tb, id); if (!i) return err("Invitado no encontrado");
  const anf = q.cliente(tb, i.alumno_id);
  const r = guardarCliente(null, { nombre: i.nombre, telefono: i.telefono, email: i.email, fecha_nac: i.fecha_nac, notas: "Ex-invitado de " + (anf ? anf.nombre : "—") + " · " + q.clasesDeInvitado(tb, id) + " clase(s) previas" });
  if (!r.ok) return r;
  almacen.eliminar("invitados", id);
  const c = q.cliente(t(), r.id);
  return ok("¡" + c.nombre + " ya es alumno! Código " + c.codigo, { id: r.id });
}

/* ---- Catálogo de clases ---- */
export function agregarCategoria(nombre, cupo) {
  if (!limpio(nombre)) return err("Escribe el nombre de la categoría");
  if (t().categorias.some(c => c.nombre.toLowerCase() === nombre.trim().toLowerCase())) return err("Ya existe esa categoría");
  almacen.insertar("categorias", { id: uuid(), nombre: nombre.trim(), cupo: parseInt(cupo) || 10 });
  return ok("Categoría creada: " + nombre.trim() + " (cupo " + (parseInt(cupo) || 10) + ")");
}
export function editarCategoria(id, nombre, cupo) {
  const cambios = {}; if (limpio(nombre)) cambios.nombre = nombre.trim(); if (parseInt(cupo) > 0) cambios.cupo = parseInt(cupo);
  almacen.actualizar("categorias", id, cambios); return ok("Categoría actualizada");
}
export function borrarCategoria(id) {
  const tb = t(); if (tb.categorias.length <= 1) return err("Debe existir al menos una categoría");
  const ids = tb.tipos_clase.filter(x => x.categoria_id === id).map(x => x.id);
  tb.profesores.forEach(p => { if ((p.especialidades || []).some(e => ids.includes(e))) almacen.actualizar("profesores", p.id, { especialidades: p.especialidades.filter(e => !ids.includes(e)) }); });
  almacen.eliminarDonde("tipos_clase", x => x.categoria_id === id);
  almacen.eliminar("categorias", id); return ok("Categoría eliminada");
}
export function agregarTipoClase(categoriaId, nombre) {
  if (!limpio(nombre)) return err("Escribe el nombre");
  if (t().tipos_clase.some(x => x.categoria_id === categoriaId && x.nombre.toLowerCase() === nombre.trim().toLowerCase())) return err("Ya existe esa subcategoría");
  almacen.insertar("tipos_clase", { id: uuid(), categoria_id: categoriaId, nombre: nombre.trim(), costo_creditos: 1 }); return ok("Agregada: " + nombre.trim());
}
/** Créditos que cuesta una clase de este tipo. 1 = una clase, como siempre. */
export function fijarCostoTipo(id, costo) {
  const x = almacen.buscar("tipos_clase", id); if (!x) return err("Subcategoría no encontrada");
  const n = parseInt(costo);
  if (!n || n < 1) return err("El costo debe ser un número de 1 o más");
  almacen.actualizar("tipos_clase", id, { costo_creditos: n });
  return ok(x.nombre + ": " + n + " crédito" + (n === 1 ? "" : "s") + " por clase");
}
export function renombrarTipoClase(id, nombre) {
  const x = almacen.buscar("tipos_clase", id); if (!x || !limpio(nombre)) return err("Nombre inválido");
  if (t().tipos_clase.some(y => y.categoria_id === x.categoria_id && y.id !== id && y.nombre.toLowerCase() === nombre.trim().toLowerCase())) return err("Ya existe esa subcategoría");
  almacen.actualizar("tipos_clase", id, { nombre: nombre.trim() }); return ok("Renombrada: " + x.nombre + " → " + nombre.trim());
}
export function borrarTipoClase(id) {
  t().profesores.forEach(p => { if ((p.especialidades || []).includes(id)) almacen.actualizar("profesores", p.id, { especialidades: p.especialidades.filter(e => e !== id) }); });
  almacen.eliminar("tipos_clase", id); return ok("Subcategoría eliminada");
}

/* ---- Paquetes (catálogo) ---- */
/* Un número de regla, o nulo. **Vacío es nulo y nulo es «sin regla»**, que es
   la pieza que hace que todo esto se pueda encender en un estudio que ya
   opera: borrar el campo apaga la regla, no la pone en cero —y en estas
   columnas un cero significaría «ninguna reserva», o sea un plan inservible. */
const reglaNum = v => { const n = parseInt(v); return Number.isFinite(n) && n > 0 ? n : null; };
const reglaHora = v => (v && /^\d{2}:\d{2}/.test(v) ? v.slice(0, 5) : null);

export function guardarPaquete(id, d) {
  if (!limpio(d.nombre)) return err("Nombre obligatorio");
  // El centinela 999 manda sobre el tipo: marcar mal un paquete de 10 clases
  // como «ilimitado» no lo vuelve ilimitado, y eso protege a quien vende.
  const clases = parseInt(d.clases) || 1;
  const tipo = clases >= 999 ? "ilimitado" : (d.tipo && d.tipo !== "ilimitado" ? d.tipo : "paquete");

  /* Las reglas del plan. Se validan aquí y no solo en la pantalla, porque la
     pantalla no es lo único que escribe —un importe de respaldo entra por el
     mismo lado—, y porque los mismos `check` están en 15-planes.sql: lo que
     Postgres rechazaría con un error en inglés, aquí se dice en español. */
  const hora_desde = reglaHora(d.hora_desde), hora_hasta = reglaHora(d.hora_hasta);
  if (hora_desde && hora_hasta && hora_hasta <= hora_desde)
    return err("La ventana de horario está al revés: «de " + hora_desde + " a " + hora_hasta + "» no se cumple nunca, y el plan no serviría para ninguna clase.");
  const cancela_modo = ["heredar", "libre", "propio"].includes(d.cancela_modo) ? d.cancela_modo : "heredar";
  if (cancela_modo === "propio" && reglaNum(d.min_cancela) === null && parseInt(d.min_cancela) !== 0)
    return err("Elegiste un plazo de cancelación propio: teclea de cuántos minutos, o cambia a «el del estudio».");
  const inicio_modo = ["compra", "uso", "fija"].includes(d.inicio_modo) ? d.inicio_modo : "compra";
  if (inicio_modo === "fija" && !d.fecha_inicio_fija)
    return err("Elegiste una fecha de inicio fija para todos: teclea cuál.");
  const dias = Array.isArray(d.dias_semana) ? d.dias_semana.map(Number).filter(x => x >= 1 && x <= 7).sort() : [];

  const fila = {
    nombre: d.nombre.trim(), clases, tipo, precio: parseFloat(d.precio) || 0,
    vigencia_dias: parseInt(d.vigencia_dias) || 30, congelamiento_dias: parseInt(d.congelamiento_dias) || 0,
    dias_anticipacion: reglaNum(d.dias_anticipacion),
    max_dia: reglaNum(d.max_dia), max_semana: reglaNum(d.max_semana), max_activas: reglaNum(d.max_activas),
    hora_desde, hora_hasta,
    // Los siete días es lo mismo que ninguna regla, y se guarda como ninguna:
    // así la pantalla no acaba enseñando una restricción que no restringe.
    dias_semana: dias.length && dias.length < 7 ? dias : null,
    cancela_modo, min_cancela: cancela_modo === "propio" ? (parseInt(d.min_cancela) || 0) : null,
    inicio_modo, fecha_inicio_fija: inicio_modo === "fija" ? d.fecha_inicio_fija : null,
  };
  const pid = id || uuid();
  if (id) almacen.actualizar("paquetes", id, fila); else almacen.insertar("paquetes", { id: pid, activo: true, ...fila });

  /* Qué tipos de clase cubre. **Sin filas = los cubre todos**, así que elegir
     todos se guarda como ninguno: una lista completa y una lista vacía dicen
     lo mismo, y guardar la completa dejaría el plan roto el día que nazca un
     tipo de clase nuevo, que no estaría en ella. */
  if (Array.isArray(d.tipos)) {
    const todos = (t().tipos_clase || []).length;
    const quiere = d.tipos.length === todos ? [] : d.tipos;
    almacen.eliminarDonde("paquete_tipos", x => x.paquete_id === pid && !quiere.includes(x.tipo_id));
    const ya = new Set((t().paquete_tipos || []).filter(x => x.paquete_id === pid).map(x => x.tipo_id));
    quiere.filter(x => !ya.has(x)).forEach(tipo_id => almacen.insertar("paquete_tipos", { paquete_id: pid, tipo_id }));
  }
  return ok("Paquete guardado");
}
export function borrarPaquete(id) { almacen.eliminar("paquetes", id); return ok("Paquete eliminado"); }

/* ---- Salas ----
   Las dos áreas del estudio son instalaciones fijas: viven en datos/estudio.js y la app
   solo las dibuja. Por eso aquí no hay alta, edición ni baja de salas. */

/* ---- Avisos y configuración ---- */
export function guardarAviso(id, d) {
  if (!limpio(d.titulo)) return err("Título obligatorio");
  const fila = { titulo: d.titulo.trim(), texto: limpio(d.texto) };
  if (id) almacen.actualizar("avisos", id, fila); else almacen.insertar("avisos", { id: uuid(), fecha: hoyStr(), activo: true, creado_en: ahora(), ...fila });
  return ok("Aviso publicado");
}
export function alternarAviso(id) { const a = almacen.buscar("avisos", id); almacen.actualizar("avisos", id, { activo: !a.activo }); return ok(a.activo ? "Aviso oculto" : "Aviso publicado"); }
export function borrarAviso(id) { almacen.eliminar("avisos", id); return ok("Aviso eliminado"); }

/* ---- Políticas del estudio ---- */
/*
   El reglamento se arma con las reglas que la app ya obedece (RENGLONES en
   consultas.js). Lo que se guarda aquí son decisiones sobre él, nunca el texto
   armado: si se guardara el texto, volvería a poder contradecir a la app, que
   es justo lo que esto viene a quitar.
*/

/**
 * Muestra u oculta uno de los renglones derivados.
 *
 * Mostrar **borra la fila** en vez de escribir `visible = true`: la ausencia ya
 * significa «se muestra», y tener dos maneras de decir lo mismo haría que un
 * renglón se comportara distinto según si alguien lo tocó alguna vez.
 */
export function mostrarRenglonPolitica(clave, mostrar) {
  if (!q.RENGLONES.some(x => x.clave === clave)) return err("Ese renglón no existe");
  const fila = (t().politicas || []).find(f => f.clave === clave);
  if (mostrar) {
    if (fila) almacen.eliminar("politicas", fila.id);
    return ok("Renglón visible en el reglamento");
  }
  if (fila) almacen.actualizar("politicas", fila.id, { visible: false, actualizado_en: ahora() });
  else almacen.insertar("politicas", { id: uuid(), clave, texto: null, visible: false, orden: 0, actualizado_en: ahora() });
  return ok("Renglón oculto — deja de aparecer en el reglamento");
}

/** Alta o edición de un renglón propio: lo que ningún dato del estudio sabe. */
export function guardarRenglonPolitica(id, texto) {
  const tx = limpio(texto);
  if (!tx) return err("Escribe el texto del renglón");
  if (id) {
    const f = almacen.buscar("politicas", id);
    if (!f) return err("Ese renglón ya no existe");
    if (f.clave) return err("Ese renglón lo arma la app con las reglas del estudio; su texto no se escribe a mano");
    almacen.actualizar("politicas", id, { texto: tx, actualizado_en: ahora() });
    return ok("Renglón actualizado");
  }
  const orden = (t().politicas || []).filter(f => !f.clave).reduce((m, f) => Math.max(m, f.orden || 0), 0) + 1;
  almacen.insertar("politicas", { id: uuid(), clave: null, texto: tx, visible: true, orden, actualizado_en: ahora() });
  return ok("Renglón agregado al reglamento");
}

export function borrarRenglonPolitica(id) {
  const f = almacen.buscar("politicas", id);
  if (!f) return err("Ese renglón ya no existe");
  if (f.clave) return err("Ese renglón no se borra: se oculta, y vuelve si cambias de opinión");
  almacen.eliminar("politicas", id);
  return ok("Renglón eliminado");
}

/** Muestra u oculta un renglón propio, sin perder su texto. */
export function alternarRenglonPolitica(id) {
  const f = almacen.buscar("politicas", id);
  if (!f || f.clave) return err("Ese renglón no se puede ocultar así");
  almacen.actualizar("politicas", id, { visible: !f.visible, actualizado_en: ahora() });
  return ok(f.visible ? "Renglón oculto" : "Renglón visible en el reglamento");
}

/** Sube o baja un renglón propio intercambiando el orden con su vecino. */
export function moverRenglonPolitica(id, dir) {
  const propios = (t().politicas || []).filter(f => !f.clave)
    .sort((a, b) => ((a.orden || 0) - (b.orden || 0)) || String(a.id).localeCompare(String(b.id)));
  const i = propios.findIndex(f => f.id === id);
  if (i < 0) return err("Ese renglón ya no existe");
  const j = i + (dir < 0 ? -1 : 1);
  if (j < 0 || j >= propios.length) return err("Ya está en el extremo");
  // Se reescriben los dos órdenes con la posición final, no se intercambian los
  // valores: dos renglones pueden traer el mismo `orden` de una importación.
  almacen.actualizar("politicas", propios[i].id, { orden: j + 1, actualizado_en: ahora() });
  almacen.actualizar("politicas", propios[j].id, { orden: i + 1, actualizado_en: ahora() });
  return ok("Renglón movido");
}

/**
 * Cambia entre el reglamento armado y el párrafo escrito a mano.
 *
 * El texto libre de `config.politicas` no se toca al apagar el modo manual: el
 * estudio que lo escribió lo recupera entero si vuelve.
 */
export function usarPoliticasManuales(manual) {
  almacen.upsertPor("config", "id", 1, { politicas_manual: !!manual, actualizado_en: ahora() });
  return ok(manual ? "El reglamento se escribe a mano" : "El reglamento se arma con las reglas del estudio");
}
export function guardarConfig(cambios) { almacen.upsertPor("config", "id", 1, { ...cambios, actualizado_en: ahora() }); return ok("Configuración guardada"); }
/** Tema del escritorio. Solo se acepta un id de `tema.js`: la columna alimenta
 *  el color de toda la app y no debe poder quedar en un valor inventado. */
/**
 * Los colores del escritorio: el lienzo y, opcionalmente, el tono de la barra
 * lateral y el del acento. Los dos últimos en null significan «automático»,
 * que es la derivación de siempre; por eso se guardan como null y no como la
 * cadena "auto", para que la combinación de siempre no dependa de un valor
 * escrito en la base.
 */
export function guardarColores({ tema, acento, barra }) {
  if (!LIENZOS.some(l => l.id === tema)) return err("Ese lienzo no existe");
  const tono = v => (esAuto(v) ? null : (TONOS.some(x => x.id === v) ? v : undefined));
  const a = tono(acento), b = tono(barra);
  if (a === undefined || b === undefined) return err("Ese tono no está en el manual de marca");
  almacen.upsertPor("config", "id", 1, { tema, tema_acento: a, tema_barra: b, actualizado_en: ahora() });
  return ok("Colores guardados");
}

/* ---- Productos ---- */
export function guardarProducto(id, d) {
  if (!limpio(d.nombre)) return err("Nombre obligatorio");
  const fila = { nombre: d.nombre.trim(), categoria: limpio(d.categoria), costo: parseFloat(d.costo) || 0, precio: parseFloat(d.precio) || 0, stock: parseInt(d.stock) || 0, descripcion: limpio(d.descripcion), foto_path: d.foto_path || null };
  // Si el producto ya tiene entradas, el costo lo manda el promedio de lo
  // comprado: dejar que el formulario lo pise sería volver al número suelto que
  // justamente se quitó.
  if (id && q.costoPromedio(t(), id) !== null) delete fila.costo;
  if (id) almacen.actualizar("productos", id, fila); else almacen.insertar("productos", { ...DEL_ESTUDIO, id: uuid(), activo: true, ...fila });
  return ok("Producto guardado");
}
/* Entrada de mercancía: sube las existencias y recalcula el costo del producto.

   No crea un egreso, y es deliberado: comprar inventario cambia dinero por
   mercancía, no empobrece al estudio. El gasto nace al vender, y ese ya lo
   lleva el P&L como costo de lo vendido. Meterlo también en egresos contaría el
   mismo dinero dos veces. */
export function registrarCompraProducto(productoId, d) {
  const p = almacen.buscar("productos", productoId); if (!p) return err("Producto no encontrado");
  const cant = parseInt(d.cantidad) || 0;
  const cu = parseFloat(d.costo_unitario);
  if (cant <= 0) return err("La cantidad debe ser mayor a cero");
  if (!(cu >= 0)) return err("Captura el costo unitario");
  almacen.insertar("compras_producto", { ...DEL_ESTUDIO, id: uuid(), producto_id: productoId, fecha: d.fecha || hoyStr(),
    cantidad: cant, costo_unitario: cu, proveedor: limpio(d.proveedor), nota: limpio(d.nota),
    pagado_en: d.pagado ? (d.fecha || hoyStr()) : null, creado_en: ahora() });
  recalcularCosto(productoId, (Number(p.stock) || 0) + cant);
  return ok(cant + " × " + p.nombre + " · " + fmtDinero(cant * cu));
}

export function borrarCompraProducto(id) {
  const c = almacen.buscar("compras_producto", id); if (!c) return err("Entrada no encontrada");
  const p = almacen.buscar("productos", c.producto_id);
  almacen.eliminar("compras_producto", id);
  if (p) recalcularCosto(c.producto_id, Math.max(0, (Number(p.stock) || 0) - c.cantidad));
  return ok("Entrada eliminada — existencias y costo recalculados");
}

export function marcarCompraPagada(id, pagado) {
  const c = almacen.buscar("compras_producto", id); if (!c) return err("Entrada no encontrada");
  almacen.actualizar("compras_producto", id, { pagado_en: pagado ? hoyStr() : null });
  return ok(pagado ? "Pago al proveedor confirmado" : "Marcada como pendiente de pago");
}

/* El costo sale de las entradas, no de lo que alguien teclee. Sin entradas se
   respeta el costo capturado a mano, para no borrarle el número a un catálogo
   que ya existía. */
function recalcularCosto(productoId, stock) {
  const prom = q.costoPromedio(t(), productoId);
  almacen.actualizar("productos", productoId, prom === null ? { stock } : { stock, costo: Math.round(prom * 100) / 100 });
}

export function borrarProducto(id) { almacen.eliminar("productos", id); return ok("Producto eliminado"); }

/* ---- Cupones ---- */
export function guardarCupon(id, d) {
  const codigo = (d.codigo || "").trim().toUpperCase();
  if (!limpio(d.nombre) || !codigo) return err("Nombre y código obligatorios");
  if (t().cupones.some(c => c.codigo === codigo && c.id !== id)) return err("Ese código ya existe");
  const fila = { nombre: d.nombre.trim(), codigo, tipo: d.tipo === "monto" ? "monto" : "pct", valor: parseFloat(d.valor) || 0, desde: limpio(d.desde), hasta: limpio(d.hasta), limite: parseInt(d.limite) || null, una_vez_por_alumno: !!d.una_vez_por_alumno, solo_cumple: !!d.solo_cumple };
  if (id) almacen.actualizar("cupones", id, fila); else almacen.insertar("cupones", { ...DEL_ESTUDIO, id: uuid(), usados: 0, activo: true, ...fila });
  return ok("Cupón guardado");
}
export function alternarCupon(id) { const c = almacen.buscar("cupones", id); almacen.actualizar("cupones", id, { activo: !c.activo }); return ok(c.activo ? "Cupón desactivado" : "Cupón activado"); }
export function borrarCupon(id) { almacen.eliminar("cupones", id); return ok("Cupón eliminado"); }

/* ---- Egresos ---- */
export function guardarEgreso(id, d) {
  const monto = parseFloat(String(d.monto).replace(/[^0-9.-]/g, ""));
  if (!monto || monto <= 0) return err("Monto inválido — escribe solo números, ej. 350");
  const fila = { fecha: d.fecha || hoyStr(), categoria: d.categoria || "Otro", monto, metodo: d.metodo || null, concepto: limpio(d.concepto) };
  if (id) almacen.actualizar("egresos", id, fila); else almacen.insertar("egresos", { ...DEL_ESTUDIO, id: uuid(), creado_en: ahora(), ...fila });
  return ok("Gasto registrado $" + monto.toLocaleString("es-MX") + " · " + fila.categoria + " · " + fmtFecha(fila.fecha), { mes: fila.fecha.slice(0, 7) });
}
export function borrarEgreso(id) { almacen.eliminar("egresos", id); return ok("Gasto eliminado"); }
/* Marca un gasto como pagado de verdad, o le quita la marca. La fecha la pone
   el día en que se palomea, que es el dato que de otro modo se pierde: un
   boolean diría «sí» y nunca «cuándo». Se puede desmarcar, porque palomear por
   error es más fácil que corregirlo en la base. */
export function marcarEgresoPagado(id, pagado) {
  const e = almacen.buscar("egresos", id); if (!e) return err("Gasto no encontrado");
  almacen.actualizar("egresos", id, { pagado_en: pagado ? hoyStr() : null });
  return ok(pagado ? "Pago confirmado" : "Marcado como pendiente de pago");
}
export function registrarNomina(profesorId, mes, monto) {
  const p = almacen.buscar("profesores", profesorId); if (!p) return err("Profesor no encontrado");
  const concepto = "Pago " + p.nombre + " " + mes;
  if (t().egresos.some(e => e.categoria === "Nómina" && e.concepto === concepto)) return err("Ya está registrado en egresos");
  almacen.insertar("egresos", { ...DEL_ESTUDIO, id: uuid(), fecha: hoyStr(), categoria: "Nómina", monto, metodo: "Transferencia", concepto, creado_en: ahora() });
  return ok("Registrado en egresos");
}

/* ---- Acceso por módulos (Eneas, 13-dic-2026) ----
 *
 * El super admin decide quién ve qué. Dos avisos antes de tocar esto:
 *
 * 1. **Esconder un renglón del menú no es seguridad.** Lo que protege de
 *    verdad es la RLS. Quitarle *Reportes* a alguien le quita el botón, no la
 *    capacidad de pedir el dato: eso se le quita en las políticas, y se prueba
 *    con `supabase/04-pruebas-rls.sql`.
 * 2. El **super admin no se toca a sí mismo**: si pudiera quitarse módulos o
 *    quitarse el super, el estudio podría quedarse sin nadie que reparta los
 *    accesos y habría que entrar a la base a arreglarlo.
 */

const perfilDe = id => (t().perfiles || []).find(p => p.id === id) || null;
const filaAcceso = (perfilId, modulo) =>
  (t().perfiles_modulos || []).find(x => x.perfil_id === perfilId && x.modulo === modulo) || null;

/* `perfiles_modulos` tiene llave compuesta y `modulos` se indexa por `clave`:
   ninguna de las dos entra por `almacen.actualizar`, que busca `id`. */
const ponerAcceso = (perfilId, modulo, campos) => {
  almacen.eliminarDonde("perfiles_modulos", x => x.perfil_id === perfilId && x.modulo === modulo);
  almacen.insertar("perfiles_modulos", { perfil_id: perfilId, modulo, puede_ver: true, puede_editar: true, ...campos });
};
const quitarAcceso = (perfilId, modulo) =>
  almacen.eliminarDonde("perfiles_modulos", x => x.perfil_id === perfilId && x.modulo === modulo);

/**
 * Enciende o apaga un módulo para una persona.
 *
 * Cuando el estado pedido coincide con el que da la ausencia de fila, **se
 * borra la fila** en vez de escribirla. Así no hay dos maneras de decir lo
 * mismo, y un módulo que deja de ser beta no se queda con permisos fósiles
 * repartidos uno por uno.
 */
export function verModulo(perfilId, modulo, ve) {
  const p = perfilDe(perfilId);
  if (!p) return err("Ese perfil no existe");
  if (p.es_super) return err("El super admin ve todos los módulos: es quien los reparte");
  if (!(t().modulos || []).some(m => m.clave === modulo)) return err("Ese módulo no existe");

  const porOmision = !q.moduloEnBeta(t(), modulo);   // lo que pasaría sin fila
  const fila = filaAcceso(perfilId, modulo);
  if (ve === porOmision) {
    quitarAcceso(perfilId, modulo);
    return ok(ve ? "Módulo visible" : "Módulo oculto");
  }
  ponerAcceso(perfilId, modulo, { puede_ver: ve, puede_editar: ve && (fila ? !!fila.puede_editar : true) });
  return ok(ve ? "Módulo visible" : "Módulo oculto");
}

/** Dejar un módulo en solo lectura para alguien. Sin ver no hay editar. */
export function editarModulo(perfilId, modulo, edita) {
  const p = perfilDe(perfilId);
  if (!p) return err("Ese perfil no existe");
  if (p.es_super) return err("El super admin edita todos los módulos");
  if (!q.puedeVer(t(), { perfil_id: perfilId, es_super: false }, modulo)) return err("Primero hay que dejarle ver el módulo");

  const fila = filaAcceso(perfilId, modulo);
  const verPorOmision = !q.moduloEnBeta(t(), modulo);
  if (edita && verPorOmision && (!fila || fila.puede_ver)) {
    quitarAcceso(perfilId, modulo);   // ver y editar es justo lo que da la ausencia
    return ok("Puede editar");
  }
  ponerAcceso(perfilId, modulo, { puede_ver: fila ? !!fila.puede_ver : verPorOmision, puede_editar: edita });
  return ok(edita ? "Puede editar" : "Solo lectura");
}

/**
 * Marca un módulo como beta, o le quita la marca.
 *
 * Esto **invierte quién lo ve**: un módulo normal lo ve todo el mundo salvo a
 * quien se le quite; uno en beta no lo ve nadie salvo a quien se le dé. Por eso
 * no es una etiqueta decorativa y por eso lo enciende solo el super admin.
 */
export function moduloBeta(modulo, enBeta) {
  const m = (t().modulos || []).find(x => x.clave === modulo);
  if (!m) return err("Ese módulo no existe");
  almacen.upsertPor("modulos", "clave", modulo, { en_beta: !!enBeta, nota: m.nota, desde: m.desde, actualizado_en: ahora() });
  return ok(enBeta
    ? "En beta: ahora solo lo ve quien tú elijas"
    : "Fuera de beta: vuelve a verlo todo el mundo, salvo a quien se lo hayas quitado");
}

/* ---- Invitaciones (Eneas, 13-dic-2026) ----
 *
 * Invitar es crear la cuenta y mandarle a la persona un enlace de un solo uso
 * para que ponga su contraseña. Sirve igual para un administrador, un
 * instructor o una alumna: lo único que cambia es el rol que lleva dentro.
 *
 * **El enlace es la llave de la cuenta.** Quien lo abra entra. Por eso el
 * destinatario nunca se teclea suelto: sale de la ficha de la persona, quien
 * invita lo ve antes de mandar, y el enlace caduca.
 *
 * Quién lo genera: en producción, una Edge Function, porque crear una cuenta
 * necesita la llave secreta de Supabase y esa **jamás** llega al navegador. En
 * el sandbox no hay backend, así que el enlace se simula y se muestra en
 * pantalla —el equivalente local que pide la regla de paridad del proyecto:
 * aquí se puede ensayar el flujo completo sin mandar un solo mensaje—.
 */

const ROLES_INVITABLES = ["admin", "instructor", "alumno", "kiosko"];

/**
 * Deja lista una invitación: registra a quién va y devuelve el enlace.
 *
 * No manda nada. Mandarlo es el paso siguiente y lo hace una persona, desde el
 * WhatsApp del estudio: ver `enlaceWhatsapp()` en `invitaciones.js`.
 */
export async function invitar({ rol, nombre, email, telefono, cliente_id = null, profesor_id = null, invitado_por = null }) {
  if (!ROLES_INVITABLES.includes(rol)) return err("Ese rol no existe");
  const correo = String(email || "").trim().toLowerCase();
  if (!inv.correoValido(correo)) return err("Hace falta un correo válido: la cuenta se identifica con él");

  const yaHay = (t().invitaciones || []).find(i => i.email === correo && !i.aceptada_en);
  const quien = nombre || correo.split("@")[0];

  if (MODO_SUPABASE) {
    /* La cuenta la crea la Edge Function, no el navegador: para darla de alta
       hace falta la llave secreta, y esa no puede viajar hasta aquí. La
       función también comprueba que quien invita tenga derecho a hacerlo, así
       que esta llamada no es la que decide nada. */
    try {
      const { supabase } = await import("../services/supabase.js");
      const { data, error } = await supabase.functions.invoke("invitar", {
        body: { rol, nombre: quien, email: correo, telefono, cliente_id, profesor_id, redirectTo: location.origin },
      });
      if (error) return err(error.message || "No se pudo preparar la invitación");
      if (!data || !data.enlace) return err(data?.error || "La invitación no trajo enlace");
      return {
        ok: true, enlace: data.enlace, simulado: false, reenvio: !!data.reenvio,
        mensaje: data.reenvio ? "Ya tenía cuenta: el enlace es para recuperar su contraseña" : "Invitación lista",
      };
    } catch (e) {
      return err("No se pudo hablar con el servidor: " + (e.message || e));
    }
  }

  /* Sandbox: un enlace que lleva a la misma pantalla de poner contraseña, con
     una marca que dice que es de mentiras. Así se puede ver el flujo entero
     —el mensaje, el número, el texto que le llega a la persona— sin backend y
     sin mandarle nada a nadie. */
  const token = uuid().replace(/-/g, "").slice(0, 24);
  const enlace = `${location.origin}/#invitacion-de-prueba=${token}`;

  almacen.insertar("invitaciones", {
    id: uuid(), email: correo, rol, nombre: quien, telefono: telefono || null,
    cliente_id, profesor_id, invitado_por,
    creada_en: ahora(), enviada_via: null, aceptada_en: null,
  });

  return {
    ok: true,
    enlace,
    simulado: true,
    reenvio: !!yaHay,
    mensaje: yaHay ? "Invitación nueva: la anterior sigue sin usarse" : "Invitación lista",
  };
}

/** Deja escrito por dónde se mandó, que es lo que convierte la bitácora en útil. */
export function marcarEnvioInvitacion(id, via) {
  const i = (t().invitaciones || []).find(x => x.id === id);
  if (!i) return err("Esa invitación ya no existe");
  almacen.actualizar("invitaciones", id, { enviada_via: via, enviada_en: ahora() });
  return ok(via === "whatsapp" ? "Anotado: se mandó por WhatsApp" : via === "correo" ? "Anotado: se mandó por correo" : "Enlace copiado");
}

/* ---- Acomodos del área funcional ----
 * El reformer no tiene esto: sus camas están atornilladas al piso. El área
 * funcional no tiene nada fijo, así que el acomodo es un dato del estudio. */
export function guardarAcomodo(id, { sala_id, nombre, posiciones }) {
  if (!limpio(nombre)) return err("Ponle nombre al acomodo");
  const pos = Array.isArray(posiciones) ? posiciones : [];
  if (!pos.filter(p => !p.inst).length) return err("Un acomodo necesita al menos un lugar");
  // Los lugares se renumeran al guardar: lo que la alumna ve es «lugar 7», y
  // si los números saltan porque se borró el 3, nadie encuentra el suyo.
  let n = 0;
  const filas = pos.map(p => (p.inst ? { ...p, n: 0 } : { ...p, n: ++n }));
  const fila = { sala_id, nombre: nombre.trim(), posiciones: filas };
  if (id) almacen.actualizar("acomodos", id, fila);
  else almacen.insertar("acomodos", { id: uuid(), activo: true, creado_en: ahora(), ...fila });
  return ok("Acomodo guardado: " + nombre.trim() + " · " + n + " lugares");
}
/* ---------------------------------------------------------------
 * Camas fuera de servicio
 *
 * Antes esto se hacía bajando a mano la capacidad de la clase. Es un número
 * sin memoria: no dice qué cama, ni por qué, ni desde cuándo, y al día
 * siguiente nadie se acuerda de volver a subirlo.
 *
 * Bloquear NO cancela las reservas que ya estaban en esa cama: eso es una
 * decisión del estudio —a quién mover y a dónde—, no algo que deba pasar solo
 * mientras alguien teclea «se rompió el reformer 3». Lo que sí hace es decir
 * cuántas son, para que quien bloquea sepa a qué se enfrenta.
 * --------------------------------------------------------------- */
export function bloquearLugar({ sala_id, lugar, motivo, nota }) {
  const tb = t();
  const s = q.sala(tb, sala_id); if (!s) return err("Área no encontrada");
  const n = Number(lugar);
  if (!n || n < 1) return err("Di qué lugar se bloquea");
  if (!limpio(motivo)) return err("Di por qué se bloquea: mantenimiento, falla…");
  const lugares = ((s.plano || {}).posiciones || []).filter(p => !p.inst);
  if (lugares.length && !lugares.some(p => Number(p.n) === n)) return err("El lugar " + n + " no existe en " + s.nombre);
  if (q.bloqueoDe(tb, sala_id, n)) return err("El lugar " + n + " ya está fuera de servicio");

  almacen.insertar("lugares_bloqueados", {
    id: uuid(), sala_id, lugar: n, motivo: motivo.trim(),
    nota: limpio(nota) ? nota.trim() : null,
    desde: hoyStr(), liberado_en: null, creado_en: ahora(),
  });

  // Lo que quien bloquea necesita saber ahora, no mañana.
  const futuras = tb.clases.filter(c => !c.cancelada && c.sala_id === sala_id && String(c.fecha) >= hoyStr()).map(c => c.id);
  const afectadas = tb.reservas.filter(r => futuras.includes(r.clase_id) && Number(r.lugar) === n
    && (r.estado === "reservada" || r.estado === "prereg")).length;
  return ok("Lugar " + n + " de " + s.nombre + " fuera de servicio"
    + (afectadas ? " · ojo: " + afectadas + " reserva(s) próxima(s) lo tienen apartado, hay que reubicarlas" : ""));
}

/** Vuelve a servicio. Queda el registro, con la fecha, para saber cuánto estuvo caído.
 *  (No confundir con `liberarLugar`, que suelta el lugar de una reserva.) */
export function liberarBloqueo(id) {
  const b = almacen.buscar("lugares_bloqueados", id); if (!b) return err("Bloqueo no encontrado");
  if (b.liberado_en) return err("Ese lugar ya había vuelto a servicio");
  almacen.actualizar("lugares_bloqueados", id, { liberado_en: ahora() });
  return ok("Lugar " + b.lugar + " de vuelta en servicio");
}

/* En qué área del estudio se dan las clases de esta categoría. */
export function fijarAreaCategoria(categoriaId, salaId) {
  const c = almacen.buscar("categorias", categoriaId); if (!c) return err("Categoría no encontrada");
  const s = salaId ? q.sala(t(), salaId) : null;
  almacen.actualizar("categorias", categoriaId, { sala_id: s ? s.id : null });
  return ok(s ? c.nombre + " se da en " + s.nombre : c.nombre + " sin área fija");
}

/* El acomodo que trae puesto un tipo de clase. Es aquí, y no en cada clase,
 * donde se decide cuánta gente cabe: Mat son 10 acostadas y baile 9 parejas,
 * y eso no cambia según el día. La agenda lo hereda. */
export function fijarAcomodoTipo(tipoId, acomodoId) {
  const x = almacen.buscar("tipos_clase", tipoId); if (!x) return err("Subcategoría no encontrada");
  const a = acomodoId ? q.acomodo(t(), acomodoId) : null;
  almacen.actualizar("tipos_clase", tipoId, { acomodo_id: a ? a.id : null });
  return ok(a ? x.nombre + ": " + a.nombre + " · " + (a.posiciones || []).filter(p => !p.inst).length + " lugares"
              : x.nombre + " vuelve al cupo de su categoría");
}
export function eliminarAcomodo(id) {
  const tb = t();
  const usos = tb.clases.filter(c => c.acomodo_id === id && !c.cancelada).length;
  if (usos) return err("No se puede borrar: " + usos + " clase(s) lo están usando. Quítaselo primero o cancélalas.");
  const tipos = tb.tipos_clase.filter(x => x.acomodo_id === id);
  if (tipos.length) return err("No se puede borrar: lo usa " + tipos.map(x => x.nombre).join(", ") + " en el catálogo. Quítaselo primero.");
  almacen.eliminar("acomodos", id);
  return ok("Acomodo eliminado");
}

/* ---- Equipos que concursan (beta, 14-dic-2026) ----
 *
 * Un equipo tiene fechas porque es un concurso, no una categoría de la
 * persona: cerrarlo no borra nada, deja el marcador como quedó. Y nadie está
 * en dos equipos abiertos a la vez —competir contra uno mismo no es competir, y
 * el marcador contaría dos veces la misma clase—, regla que también vive en el
 * disparador de `12-comunidad.sql`, para que valga aunque alguien escriba por
 * fuera de la aplicación.
 */
export function guardarEquipo({ id, nombre, color, desde }) {
  if (!limpio(nombre)) return err("Ponle nombre al equipo");
  if (id) {
    const e = almacen.buscar("equipos", id); if (!e) return err("Equipo no encontrado");
    almacen.actualizar("equipos", id, { nombre: nombre.trim(), color: color || null });
    return ok("Equipo actualizado");
  }
  almacen.insertar("equipos", {
    id: uuid(), nombre: nombre.trim(), color: color || null,
    desde: desde || hoyStr(), hasta: null, creado_en: ahora(),
  });
  return ok("Equipo «" + nombre.trim() + "» creado");
}

/** Cierra el concurso. El marcador se congela como quedó; no se borra nada. */
export function cerrarEquipo(id) {
  const e = almacen.buscar("equipos", id); if (!e) return err("Equipo no encontrado");
  if (e.hasta) return err("Ese equipo ya estaba cerrado");
  almacen.actualizar("equipos", id, { hasta: hoyStr() });
  return ok("«" + e.nombre + "» cerrado. El marcador queda como está.");
}

export function reabrirEquipo(id) {
  const e = almacen.buscar("equipos", id); if (!e) return err("Equipo no encontrado");
  if (!e.hasta) return err("Ese equipo ya está abierto");
  almacen.actualizar("equipos", id, { hasta: null });
  return ok("«" + e.nombre + "» vuelve a estar abierto");
}

export function borrarEquipo(id) {
  const e = almacen.buscar("equipos", id); if (!e) return err("Equipo no encontrado");
  (t().equipo_miembros || []).filter(m => m.equipo_id === id).forEach(m => almacen.borrar("equipo_miembros", m.id));
  almacen.borrar("equipos", id);
  return ok("Equipo eliminado");
}

export function sumarAEquipo(equipoId, clienteId) {
  const tb = t();
  const e = q.equipo(tb, equipoId); if (!e) return err("Equipo no encontrado");
  const c = q.cliente(tb, clienteId); if (!c) return err("Alumno no encontrado");
  if ((tb.equipo_miembros || []).some(m => m.equipo_id === equipoId && m.cliente_id === clienteId))
    return err(c.nombre + " ya está en este equipo");
  const otro = q.equipoDe(tb, clienteId);
  if (otro && otro.id !== equipoId && !e.hasta)
    return err(c.nombre + " ya está en «" + otro.nombre + "». Sácalo de ese primero.");
  almacen.insertar("equipo_miembros", { id: uuid(), equipo_id: equipoId, cliente_id: clienteId, creado_en: ahora() });
  return ok(c.nombre + " entra a «" + e.nombre + "»");
}

export function sacarDeEquipo(miembroId) {
  const m = almacen.buscar("equipo_miembros", miembroId); if (!m) return err("No está en el equipo");
  const c = q.cliente(t(), m.cliente_id);
  almacen.borrar("equipo_miembros", miembroId);
  return ok((c ? c.nombre : "Alumno") + " sale del equipo");
}

/* ---- El consentimiento del ranking (beta, 14-dic-2026) ----
 *
 * Lo teclea la propia alumna desde su portal, no recepción: un consentimiento
 * que otro da por ti no es consentimiento. La fecha es la constancia, y por
 * eso se sobrescribe al cambiar de opinión en vez de borrarse — demostrar que
 * se pidió es obligación del estudio, no de la persona.
 */
export function decidirRanking(cliente_id, modo) {
  if (!["nombre", "inicial", "no"].includes(modo)) return err("Elige una de las tres opciones");
  const c = t().clientes.find(x => x.id === cliente_id);
  if (!c) return err("No encontré a esa persona");
  almacen.actualizar("clientes", cliente_id, { ranking_consentimiento: modo, ranking_consentimiento_ts: ahora() });
  return ok(modo === "no" ? "Listo, no vas a aparecer en el ranking" : "Listo, así te van a ver las demás");
}
