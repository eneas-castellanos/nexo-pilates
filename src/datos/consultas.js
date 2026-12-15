// Lecturas derivadas sobre el conjunto de tablas `t` (puras, sin efectos).
import { hoyStr, fechaStr, deStr, claseYaPaso, minsPara, claseDT, sumarDias, enPalabras, esCumple, hm } from "../utiles.js";

export const config = t => (t.config && t.config[0]) || { min_confirma: 5, min_instructor: 30, max_clases_invitado: 2, min_cancela: 0, politicas: "", tema: "alabastro", tema_acento: null, tema_barra: null };

/**
 * ¿Cancelar esta clase ahora devuelve el crédito?
 *
 * El plazo (`config.min_cancela`, en minutos) es política del estudio y se
 * teclea en *Respaldo → Reglas del estudio*. En 0 —como nació el estudio— no
 * se devuelve nunca, y por eso el 0 se comprueba aparte: sin esa guarda,
 * `minsPara >= 0` sería cierto para cualquier clase futura y el estudio
 * empezaría a devolver sin haberlo pedido.
 */
/** ¿Hay un crédito que devolver si se cancela esta reserva? */
export function creditoDevolvible(t, reserva) {
  if (!reserva || !reserva.compra_id) return false;
  const c = (t.compras || []).find(x => x.id === reserva.compra_id);
  // El ilimitado no gasta créditos al reservar, así que no hay nada que
  // devolverle: decir que «se le devolvió una clase» sería mentirle.
  return !!c && c.clases_total < 999;
}

export function devuelveAlCancelar(t, clase, reserva = null) {
  const p = plazoCancelacion(t, reserva);
  if (p === "libre") return true;          // el plan devuelve siempre
  return p > 0 && minsPara(clase) >= p;
}

/* ============================================================
   LAS REGLAS DE UN PLAN  ·  supabase/15-planes.sql
   ------------------------------------------------------------
   Siete pendientes del bloque B que no son siete cosas: son propiedades de un
   plan. Cuándo abre a reservar, qué clases cubre, a qué horas sirve, cuántas
   reservas deja tener vivas, con cuánta anticipación se cancela y cuándo
   arranca su vigencia.

   **TODO NULO = EL COMPORTAMIENTO DE SIEMPRE.** Un plan que nadie toque
   reserva a cualquier hora, cualquier día, con la anticipación que sea y sin
   topes, igual que antes de que esto existiera. Esa es la regla que permite
   encender esto en un estudio que ya opera sin cambiarle nada, y por eso cada
   comprobación de abajo empieza preguntando si la regla está puesta.
   ============================================================ */

/** El plan de una compra. Nulo si el plan se borró (`on delete set null`):
 *  sin plan no hay reglas, que es el comportamiento de siempre. */
export const planDe = (t, compra) => (compra && compra.paquete_id
  ? (t.paquetes || []).find(p => p.id === compra.paquete_id) || null
  : null);

/** Los tipos de clase que cubre un plan. **Lista vacía = los cubre todos**,
 *  igual que la ausencia de fila en `perfiles_modulos` para un módulo normal:
 *  lo contrario obligaría a teclear los diez tipos en cada plan nuevo para que
 *  siguiera sirviendo, y el primero que se olvidara dejaría un plan inútil. */
export const tiposDelPlan = (t, paqueteId) =>
  (t.paquete_tipos || []).filter(x => x.paquete_id === paqueteId).map(x => x.tipo_id);

export const DIAS_SEMANA = [null, "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

/** 1 = lunes … 7 = domingo, igual que `date_part('isodow')` en Postgres.
 *  El mediodía evita que el cambio de horario mueva la fecha un día. */
export function isodow(fecha) {
  const d = new Date(fecha + "T12:00:00").getDay();
  return d === 0 ? 7 : d;
}

/**
 * El plazo de cancelación que aplica a una reserva, en minutos.
 *
 * Tres estados y no un número, porque `min_cancela = 0` **ya significa** «no
 * se devuelve nunca» en la configuración del estudio: un nulo no podría
 * distinguir «hereda» de «nunca». Devuelve la cadena `"libre"` para el plan
 * que devuelve siempre, que no es un plazo sino la ausencia de uno.
 */
export function plazoCancelacion(t, reserva) {
  const base = parseInt(config(t).min_cancela) || 0;
  if (!reserva || !reserva.compra_id) return base;
  const compra = (t.compras || []).find(x => x.id === reserva.compra_id);
  const p = planDe(t, compra);
  if (!p || !p.cancela_modo || p.cancela_modo === "heredar") return base;
  if (p.cancela_modo === "libre") return "libre";
  return parseInt(p.min_cancela) || 0;
}

/** Las reservas vivas de alguien pagadas con un plan concreto.
 *  Se cuenta **por plan y no por persona** a propósito: el tope es una
 *  propiedad del plan, y contar todas las reservas haría que la regla de un
 *  paquete restringiera en silencio al otro que la alumna también tiene. */
function reservasDelPlan(t, clienteId, paqueteId) {
  const suyas = new Set((t.compras || [])
    .filter(c => c.cliente_id === clienteId && c.paquete_id === paqueteId).map(c => c.id));
  return (t.reservas || []).filter(r =>
    r.cliente_id === clienteId && suyas.has(r.compra_id)
    && r.estado !== "cancelada" && r.estado !== "falta");
}

/**
 * ¿Este plan puede pagar esta clase? Devuelve **null si sí**, o el motivo en
 * español si no — pensado para enseñárselo a la alumna tal cual, porque un
 * «no se puede» sin razón es lo que acaba en una llamada a recepción.
 *
 * `excluir` es la reserva que se está cambiando, para que al mover una reserva
 * no cuente contra su propio tope.
 */
export function planPermite(t, compra, clase, clienteId, excluir = null) {
  const p = planDe(t, compra);
  if (!p || !clase) return null;   // sin plan, sin reglas

  const tipos = tiposDelPlan(t, p.id);
  if (tipos.length && !tipos.includes(clase.tipo_id))
    return p.nombre + " no cubre " + nombreTipo(t, clase);

  if (Array.isArray(p.dias_semana) && p.dias_semana.length && !p.dias_semana.includes(isodow(clase.fecha)))
    return p.nombre + " solo sirve " + p.dias_semana.slice().sort().map(d => DIAS_SEMANA[d]).join(", ");

  const h = hm(clase.hora);
  if (p.hora_desde && h < hm(p.hora_desde))
    return p.nombre + " abre a partir de las " + hm(p.hora_desde);
  if (p.hora_hasta && h >= hm(p.hora_hasta))
    return p.nombre + " solo sirve hasta las " + hm(p.hora_hasta);

  if (p.dias_anticipacion != null) {
    const dias = Math.round((deStr(clase.fecha) - deStr(hoyStr())) / 864e5);
    if (dias > p.dias_anticipacion)
      return "Con " + p.nombre + " se reserva con " + p.dias_anticipacion
        + (p.dias_anticipacion === 1 ? " día" : " días") + " de anticipación: esta clase abre el "
        + fmtDia(sumarDias(clase.fecha, -p.dias_anticipacion));
  }

  // Los topes. Se calculan sobre las reservas de ESTE plan (ver arriba).
  const vivas = reservasDelPlan(t, clienteId, p.id).filter(r => r.id !== excluir);
  const porClase = new Map((t.clases || []).map(c => [c.id, c]));
  const fechaDe = r => { const c = porClase.get(r.clase_id); return c ? c.fecha : null; };

  if (p.max_dia != null && vivas.filter(r => fechaDe(r) === clase.fecha).length >= p.max_dia)
    return p.nombre + " deja " + p.max_dia + (p.max_dia === 1 ? " clase" : " clases") + " por día";

  if (p.max_semana != null) {
    const lunes = lunesDe(clase.fecha);
    const enLaSemana = vivas.filter(r => { const f = fechaDe(r); return f && lunesDe(f) === lunes; }).length;
    if (enLaSemana >= p.max_semana)
      return p.nombre + " deja " + p.max_semana + (p.max_semana === 1 ? " clase" : " clases") + " por semana";
  }

  if (p.max_activas != null) {
    const hoy = hoyStr();
    const futuras = vivas.filter(r => { const f = fechaDe(r); return f && f >= hoy; }).length;
    if (futuras >= p.max_activas)
      return p.nombre + " deja " + p.max_activas + (p.max_activas === 1 ? " reserva" : " reservas")
        + " apartadas a la vez: cancela una para apartar otra";
  }
  return null;
}

/**
 * Las reglas que un plan tiene puestas, en frases cortas.
 *
 * Sirve para que la lista de paquetes enseñe de un vistazo cuáles están
 * restringidos. Sin esto, un plan con cinco reglas y uno sin ninguna se ven
 * idénticos en la tabla, y la única forma de saberlo es abrir cada uno.
 */
export function reglasDelPlan(t, p) {
  if (!p) return [];
  const r = [];
  const tipos = tiposDelPlan(t, p.id);
  if (tipos.length) r.push("solo " + tipos.map(id => { const x = tipoClase(t, id); return x ? x.nombre : "?"; }).join(", "));
  if (p.hora_desde || p.hora_hasta)
    r.push((p.hora_desde ? "de " + hm(p.hora_desde) : "hasta") + (p.hora_hasta ? " a " + hm(p.hora_hasta) : " en adelante"));
  if (Array.isArray(p.dias_semana) && p.dias_semana.length)
    r.push(p.dias_semana.slice().sort().map(d => DIAS_SEMANA[d].slice(0, 3)).join(" "));
  if (p.dias_anticipacion != null) r.push("reserva con " + p.dias_anticipacion + (p.dias_anticipacion === 1 ? " día" : " días"));
  if (p.max_dia != null) r.push(p.max_dia + "/día");
  if (p.max_semana != null) r.push(p.max_semana + "/semana");
  if (p.max_activas != null) r.push(p.max_activas + " apartadas");
  if (p.cancela_modo === "libre") r.push("cancela sin plazo");
  if (p.cancela_modo === "propio") r.push("cancela con " + enPalabras(parseInt(p.min_cancela) || 0));
  if (p.inicio_modo === "uso") r.push("empieza al primer uso");
  if (p.inicio_modo === "fija" && p.fecha_inicio_fija) r.push("empieza el " + fmtDia(p.fecha_inicio_fija) + " para todos");
  return r;
}

/**
 * Cuándo arranca la vigencia de un plan, en el vocabulario de la pantalla de
 * venta: `{ modo: "hoy" | "alUso" | "fecha", fecha, manda }`.
 *
 * `manda` distingue proponer de imponer, y la diferencia tiene un porqué: la
 * **fecha fija** es la única de las tres que trata de *todos juntos* —el reto
 * de enero empieza el día 4, y uno que empiece el 9 no está en el mismo reto—,
 * así que esa se impone y la pantalla no deja contradecirla. Las otras dos son
 * sobre **una venta**, y quien cobra sigue decidiendo, como hasta hoy.
 *
 * `compra` es el default del esquema, o sea «no hay regla»: tiene que
 * comportarse exactamente como antes de que esta columna existiera, o el día
 * que se corra el SQL cambiaría el modo de vender de todos los planes.
 */
export function inicioDelPlan(t, paqueteId) {
  const p = (t.paquetes || []).find(x => x.id === paqueteId);
  if (!p) return { modo: null, fecha: null, manda: false };
  if (p.inicio_modo === "fija" && p.fecha_inicio_fija)
    return { modo: "fecha", fecha: p.fecha_inicio_fija, manda: true, nombre: p.nombre };
  if (p.inicio_modo === "uso") return { modo: "alUso", fecha: null, manda: false, nombre: p.nombre };
  return { modo: null, fecha: null, manda: false, nombre: p.nombre };
}

/** La fecha en palabras cortas, sin depender de `fmtFecha` para no arrastrar
 *  el día de la semana dentro de una frase que ya lo dice. */
function fmtDia(f) { const d = deStr(f); return d.getDate() + "/" + (d.getMonth() + 1); }
/** Lo que el estudio eligió en *Sistema → Colores*: lienzo, acento y barra. */
export const colores = t => { const c = config(t); return { lienzo: c.tema, acento: c.tema_acento, barra: c.tema_barra }; };
export const cliente = (t, id) => t.clientes.find(c => c.id === id) || null;
export const profesor = (t, id) => t.profesores.find(p => p.id === id) || null;
export const clase = (t, id) => (t.clases || []).find(c => c.id === id) || null;
export const invitado = (t, id) => t.invitados.find(i => i.id === id) || null;
export const sala = (t, id) => t.salas.find(s => s.id === id) || null;
export const tipoClase = (t, id) => t.tipos_clase.find(x => x.id === id) || null;
export const categoria = (t, id) => t.categorias.find(x => x.id === id) || null;
export const tiposDe = (t, categoriaId) => t.tipos_clase.filter(x => x.categoria_id === categoriaId);
export const cupoDe = (t, categoriaId) => { const c = categoria(t, categoriaId); return c ? c.cupo : 10; };

export const nombreTipo = (t, c) => { const x = tipoClase(t, c.tipo_id); return x ? x.nombre : "Clase"; };

/* ---- Créditos por tipo de clase ----
   El paquete se compra en créditos (`compras.clases_total`) y cada tipo de clase
   cuesta los suyos. Con todos los tipos en 1 un crédito es una clase y todo se
   comporta como siempre; el estudio los enciende poniendo costos distintos. */
const costoBruto = x => Math.max(1, parseInt(x && x.costo_creditos) || 1);
/** Lo que cuesta una clase de ese tipo. Un tipo sin costo fijado vale 1. */
export const costoDeTipo = (t, tipoId) => costoBruto(tipoClase(t, tipoId));
export const costoDeClase = (t, cl) => (cl ? costoDeTipo(t, cl.tipo_id) : 1);
/** Si todos los tipos valen 1, en pantalla se sigue hablando de clases. */
export const usaCreditos = t => t.tipos_clase.some(x => costoBruto(x) !== 1);
/** La clase más barata del catálogo: con menos que eso, el saldo ya no alcanza para nada. */
export function costoMinimo(t) {
  const m = t.tipos_clase.reduce((min, x) => Math.min(min, costoBruto(x)), Infinity);
  return Number.isFinite(m) ? m : 1;
}
/** «crédito(s)» o «clase(s)» según el modo, para no escribir el texto en cada vista. */
export const unidad = (t, n = 2) => (usaCreditos(t)
  ? (Math.abs(n) === 1 ? "crédito" : "créditos")
  : (Math.abs(n) === 1 ? "clase" : "clases"));
/** La misma palabra con mayúscula inicial, para etiquetas y encabezados. */
export const Unidad = (t, n = 2) => { const u = unidad(t, n); return u[0].toUpperCase() + u.slice(1); };
export const nombreCategoria = (t, c) => { const x = categoria(t, c.categoria_id); return x ? x.nombre : "Pilates"; };
export const instructorDe = (t, c) => profesor(t, c.profesor_id);
export const nombreInstructor = (t, c) => { const p = instructorDe(t, c); return p ? p.nombre : ""; };
export const colorInst = (t, c) => { const p = c ? instructorDe(t, c) : null; return p && p.color ? p.color : "#8b8880"; };
export const especialidadesDe = (t, p) => (p.especialidades || []).map(id => tipoClase(t, id)).filter(Boolean).map(x => x.nombre);

export const reservasDe = (t, claseId) => t.reservas.filter(r => r.clase_id === claseId);
export const activos = (t, claseId) => reservasDe(t, claseId).filter(r => r.estado !== "cancelada");
export const esperaDe = (t, claseId) => t.lista_espera.filter(e => e.clase_id === claseId).sort((a, b) => (a.creado_en || "").localeCompare(b.creado_en || ""));
export const personaDeReserva = (t, r) => (r.cliente_id ? cliente(t, r.cliente_id) : invitado(t, r.invitado_id));
export function lugaresOcupados(t, claseId) { const m = {}; activos(t, claseId).forEach(r => { if (r.lugar) m[r.lugar] = r.cliente_id || r.invitado_id; }); return m; }
export function primerLugarLibre(t, c) {
  const s = salaDeClase(t, c) || sala(t, c.sala_id); if (!s) return null;
  const occ = lugaresOcupados(t, c.id);
  // Un lugar fuera de servicio no se reparte solo: a quien sale de la lista de
  // espera no se le puede dar la cama descompuesta.
  const caidos = bloqueosDe(t, c.sala_id).map(b => Number(b.lugar));
  const libre = (s.posiciones || []).find(p => !p.inst && !occ[String(p.n)] && !caidos.includes(Number(p.n)));
  return libre ? String(libre.n) : null;
}
export const lugaresDeSala = s => (s ? (s.posiciones || []).filter(p => !p.inst).length : 0);

/* ---- Acomodos del área funcional --------------------------------------
 * El reformer tiene sus camas ancladas al piso, pero el área funcional no
 * tiene nada fijo: en una clase de baile nadie se acuesta y caben muchas más
 * personas de las que caben tapetes. Por eso el acomodo de esa área es un
 * dato editable y cada clase puede traer el suyo.
 *
 * Una clase sin `acomodo_id` usa las posiciones de la sala, que es
 * exactamente lo que hacía antes de que los acomodos existieran. */
export const acomodosDe = (t, salaId) => (t.acomodos || []).filter(a => a.sala_id === salaId && a.activo !== false);
export const acomodo = (t, id) => (t.acomodos || []).find(a => a.id === id) || null;

/** Las posiciones que de verdad usa una clase: las de su acomodo, o las del área. */
export function posicionesDeClase(t, clase) {
  const s = sala(t, clase && clase.sala_id); if (!s) return [];
  const a = clase && clase.acomodo_id ? acomodo(t, clase.acomodo_id) : null;
  return (a && a.posiciones && a.posiciones.length) ? a.posiciones : (s.posiciones || []);
}

/** El área tal como la ve esta clase: mismo plano, con las posiciones de su acomodo.
 *  El alto se recalcula, porque un acomodo con más hileras no cabe en el de la sala. */
export function salaDeClase(t, clase) {
  const s = sala(t, clase && clase.sala_id); if (!s) return null;
  const pos = posicionesDeClase(t, clase);
  if (pos === s.posiciones) return s;
  const alto = Math.max((s.plano || {}).alto || 0, ...pos.map(p => p.y + p.h + 0.3));
  const ancho = Math.max((s.plano || {}).ancho || 0, ...pos.map(p => p.x + p.w + 0.3));
  return { ...s, plano: { ...(s.plano || {}), alto, ancho }, posiciones: pos };
}

/** Cuántos alumnos caben en esta clase según su acomodo (sin contar al instructor). */
export const lugaresDeClase = (t, clase) => posicionesDeClase(t, clase).filter(p => !p.inst).length;

/* Camas fuera de servicio.
 *
 * Un lugar apartado y un lugar descompuesto son cosas distintas y la app las
 * trataba igual: bajando la capacidad a mano. Aquí el estudio dice qué cama,
 * por qué y desde cuándo, y la app se encarga del resto. `liberado_en` nulo =
 * sigue fuera de servicio, igual que `egresos.pagado_en`. */
export const bloqueosDe = (t, salaId) =>
  (t.lugares_bloqueados || []).filter(b => b.sala_id === salaId && !b.liberado_en);

/** El bloqueo vivo de un lugar, o null. El número es el del plano del área. */
export const bloqueoDe = (t, salaId, lugar) =>
  (t.lugares_bloqueados || []).find(b => b.sala_id === salaId && Number(b.lugar) === Number(lugar) && !b.liberado_en) || null;

/** El historial de un área, lo vivo primero y después lo ya resuelto. */
export const historialBloqueos = (t, salaId) =>
  (t.lugares_bloqueados || []).filter(b => b.sala_id === salaId)
    .sort((a, b) => (a.liberado_en ? 1 : 0) - (b.liberado_en ? 1 : 0) || String(b.desde).localeCompare(String(a.desde)));

/** Lugares de una clase que de verdad se pueden usar hoy: los suyos menos los caídos. */
export function lugaresUtilesDeClase(t, clase) {
  const todos = posicionesDeClase(t, clase).filter(p => !p.inst);
  if (!clase || !clase.sala_id) return todos.length;
  const caidos = bloqueosDe(t, clase.sala_id);
  if (!caidos.length) return todos.length;
  return todos.filter(p => !caidos.some(b => Number(b.lugar) === Number(p.n))).length;
}

/* El área donde se dan las clases de una categoría.
 *
 * Faltaba, y por eso el catálogo ofrecía un acomodo de baile a una clase de
 * reformer, donde las camas están atornilladas al piso. Una categoría se da
 * siempre en la misma área —eso es lo que la hace una categoría—, así que el
 * dato vive aquí y la agenda lo hereda. */
export const areaDeCategoria = (t, categoriaId) => {
  const c = categoria(t, categoriaId);
  return c && c.sala_id ? sala(t, c.sala_id) : null;
};

/* El acomodo que trae puesto un tipo de clase.
 *
 * Aquí es donde vive la decisión, y no en cada clase de la agenda (Eneas,
 * 14-dic-2026): *«ya cuando hago la agenda ya pongo el catálogo de clases y ya
 * viene con la gente que cabe»*. Mat son 10 acostadas, Tabata 12, baile 9
 * parejas: eso es una propiedad de la clase, no del día en que se da. La agenda
 * hereda esto y solo se toca para una excepción. */
export const acomodoDeTipo = (t, tipoId) => {
  const x = tipoClase(t, tipoId);
  return x && x.acomodo_id ? acomodo(t, x.acomodo_id) : null;
};

/** Cuántos caben en una clase de este tipo: su acomodo, o el cupo de la categoría. */
export function cupoDeTipo(t, tipoId, categoriaId) {
  const a = acomodoDeTipo(t, tipoId);
  return a ? (a.posiciones || []).filter(p => !p.inst).length : cupoDe(t, categoriaId);
}

/** Un área cuyo acomodo se puede editar: hoy, la funcional. */
export const esEditable = s => !!s && !!(s.plano || {}).editable;
export const esReformer = s => !!s && s.tipo === "reformer";

export function preregVencida(t, c, r) { return r.estado === "prereg" && minsPara(c) <= config(t).min_confirma; }
export function estadoInstructor(t, c) {
  const minI = config(t).min_instructor;
  if (c.instructor_checkin) return new Date(c.instructor_checkin).getTime() <= claseDT(c).getTime() - minI * 60000 ? "ok" : "tarde";
  const m = minsPara(c);
  if (m <= minI && m > -60) return "alerta";
  return m > minI ? "pendiente" : "nunca";
}
export function conflictosDe(t, fecha, hora, profesorId, salaId, excluirId) {
  const ini = minutos(hora);
  return t.clases.filter(c => {
    if (c.id === excluirId || c.fecha !== fecha) return false;
    if (Math.abs(minutos(c.hora) - ini) >= 60) return false; // clases de 60 min
    return (profesorId && c.profesor_id === profesorId) || (salaId && c.sala_id === salaId);
  });
}
const minutos = h => { const [a, b] = (h || "0:0").split(":").map(Number); return a * 60 + b; };

/* ---- Paquetes y pagos ---- */
export const pagosDe = (t, compraId) => t.pagos.filter(p => p.compra_id === compraId);
export const pagadoDe = (t, compraId) => pagosDe(t, compraId).reduce((s, p) => s + Number(p.monto), 0);
export const saldoDe = (t, compra) => Number(compra.precio) - pagadoDe(t, compra.id);
export const comprasDe = (t, clienteId) => t.compras.filter(c => c.cliente_id === clienteId);
export const esPendiente = c => !c.fecha_inicio; // se activa al primer uso
/** Un paquete alcanza si le quedan al menos `costo` créditos (el ilimitado siempre). */
export const alcanzaPara = (c, costo = 1) => (c.clases_total >= 999
  ? c.clases_usadas < c.clases_total
  : c.clases_total - c.clases_usadas >= costo);
/**
 * El paquete con el que se paga la clase. Una clase se paga de UN paquete: los
 * créditos no se parten entre dos, así que aquí se pide uno que alcance solo.
 */
export function compraActiva(t, clienteId, costo = 1, clase = null, excluir = null) {
  const hoy = hoyStr();
  /* Las reglas del plan se preguntan **aquí** y no en la pantalla, porque
     aquí es donde se decide con qué paquete se paga: un plan que no cubre
     esta clase sencillamente no puede pagarla, y si se dejara elegir y luego
     se bloqueara arriba, el crédito ya estaría descontado del equivocado.
     Sin `clase` la pregunta no se hace, y todo se comporta como siempre. */
  const sirve = c => !clase || !planPermite(t, c, clase, clienteId, excluir);
  const activas = comprasDe(t, clienteId).filter(c => !esPendiente(c) && c.fecha_vence >= hoy && alcanzaPara(c, costo) && sirve(c))
    .sort((a, b) => a.fecha_vence.localeCompare(b.fecha_vence));
  if (activas.length) return activas[0];
  return comprasDe(t, clienteId).filter(c => esPendiente(c) && alcanzaPara(c, costo) && sirve(c))
    .sort((a, b) => (a.fecha_compra || "").localeCompare(b.fecha_compra || ""))[0] || null;
}

/**
 * Por qué ningún paquete pudo pagar esta clase.
 *
 * Existe para que el portal no diga «no se puede» a secas. Un «no» sin razón
 * manda a la alumna a llamar a recepción, que es justo el trabajo que esto
 * venía a quitar. Devuelve null cuando sí alcanza.
 */
export function porQueNoAlcanza(t, clienteId, costo, clase) {
  if (compraActiva(t, clienteId, costo, clase)) return null;
  const hoy = hoyStr();
  const conSaldo = comprasDe(t, clienteId)
    .filter(c => alcanzaPara(c, costo) && (esPendiente(c) || c.fecha_vence >= hoy));
  if (!conSaldo.length) return null;        // no es el plan: es que no hay créditos
  for (const c of conSaldo) {
    const motivo = planPermite(t, c, clase, clienteId);
    if (motivo) return motivo;
  }
  return null;
}
export function clasesDeInvitado(t, invId) { return t.reservas.filter(r => r.invitado_id === invId && r.estado !== "cancelada").length; }

/* ---- Alertas (portado de calcAlertas) ---- */
export function calcAlertas(t) {
  const hoy = hoyStr();
  const noShows = [], porMarcar = [], reincidentes = {}, porVencer = [], pagosPend = [], sinInstructor = [], porConfirmar = [];
  t.clases.forEach(cl => {
    const rs = reservasDe(t, cl.id);
    if (!claseYaPaso(cl)) {
      if (estadoInstructor(t, cl) === "alerta") sinInstructor.push(cl);
      rs.forEach(r => { if (preregVencida(t, cl, r)) porConfirmar.push({ cl, r }); });
      return;
    }
    rs.forEach(r => {
      if (r.estado === "reservada" || r.estado === "prereg") porMarcar.push({ cl, r });
      if (r.estado === "falta") { noShows.push({ cl, r }); if (r.cliente_id) reincidentes[r.cliente_id] = (reincidentes[r.cliente_id] || 0) + 1; }
    });
  });
  const lim = sumarDias(hoy, 7);
  const minimo = costoMinimo(t); // con créditos, «le queda una» es «ya no alcanza para la más barata»
  t.compras.forEach(c => {
    const restantes = c.clases_total - c.clases_usadas;
    if (restantes > 0 && c.fecha_vence && c.fecha_vence >= hoy && (c.fecha_vence <= lim || restantes <= minimo)) porVencer.push({ c, restantes });
    const saldo = saldoDe(t, c);
    if (saldo > 0) pagosPend.push({ c, saldo });
  });
  const faltasRecientes = noShows.filter(n => (new Date(new Date().toDateString()) - deStr(n.cl.fecha)) / 864e5 <= 7);
  return { porMarcar, faltasRecientes, reincidentes, porVencer, pagosPend, sinInstructor, porConfirmar,
    total: porMarcar.length + faltasRecientes.length + pagosPend.length + sinInstructor.length + porConfirmar.length };
}

/* ---- Finanzas ---- */
/* ---- Costos de productos ---- */

/* `entradasDe`, no `comprasDe`: en este dominio «compra» ya es la de un alumno
   que adquiere un paquete. Lo que entra al almacén son entradas de mercancía. */
export const entradasDe = (t, productoId) =>
  t.compras_producto.filter(c => c.producto_id === productoId).sort((a, b) => (b.fecha + b.creado_en).localeCompare(a.fecha + a.creado_en));

/* Costo promedio ponderado de lo comprado. Se calcula sobre TODAS las entradas
   del producto, no sobre lo que queda en existencia: así borrar una compra
   devuelve el costo exacto que había antes, sin tener que reconstruir el orden
   en que se vendió. Para lo que el estudio revende —calcetas, agua, playeras—
   la diferencia con un costo móvil es despreciable, y a cambio el número nunca
   se descuadra. Sin entradas registradas vale null: el producto conserva el
   costo que se capturó a mano. */
export function costoPromedio(t, productoId) {
  const cs = t.compras_producto.filter(c => c.producto_id === productoId);
  if (!cs.length) return null;
  const u = cs.reduce((s, c) => s + Number(c.cantidad), 0);
  if (!u) return null;
  return cs.reduce((s, c) => s + Number(c.cantidad) * Number(c.costo_unitario), 0) / u;
}

/** Lo que vale la mercancía parada en el estudio: existencias por su costo. */
export const valorInventario = t =>
  t.productos.reduce((s, p) => s + Math.max(0, Number(p.stock) || 0) * Number(p.costo || 0), 0);

/** Compras de mercancía de un mes: lo comprado, lo pagado y lo que se debe. */
export function comprasMercanciaMes(t, mes) {
  const cs = t.compras_producto.filter(c => (c.fecha || "").slice(0, 7) === mes);
  const total = cs.reduce((s, c) => s + Number(c.cantidad) * Number(c.costo_unitario), 0);
  const pagado = cs.reduce((s, c) => s + (c.pagado_en ? Number(c.cantidad) * Number(c.costo_unitario) : 0), 0);
  return { lista: cs, total, pagado, porPagar: total - pagado };
}

export function datosPyL(t, mes) {
  let ingC = 0, ingP = 0, cogs = 0;
  // Los eventos van en su propio renglón y no revueltos con los paquetes: la
  // pregunta que el estudio se hace de un evento es «¿salió?», y sumarlo a los
  // ingresos de clases la vuelve incontestable. Solo lo COBRADO: lo que falta
  // por cobrar se enseña aparte, porque todavía no es dinero.
  const ev = ingresoEventos(t, mes);
  const ingE = ev.cobrado;
  t.pagos.forEach(p => { if ((p.fecha || "").slice(0, 7) === mes) ingC += Number(p.monto); });
  t.ventas.forEach(v => { if ((v.fecha || "").slice(0, 7) === mes) { ingP += Number(v.monto); cogs += Number(v.costo_total || 0); } });
  const egresos = t.egresos.filter(e => (e.fecha || "").slice(0, 7) === mes);
  // Dos columnas, no una: `porCat` es lo que se causó en el mes y `porCatPag`
  // lo que de eso ya se pagó. Los ingresos no llevan el par porque ya son
  // dinero cobrado —salen de `pagos` y de `ventas`—, así que `utilidadPag` es
  // flujo de verdad y no una mezcla de criterios.
  const porCat = {}, porCatPag = {};
  egresos.forEach(e => {
    porCat[e.categoria] = (porCat[e.categoria] || 0) + Number(e.monto);
    if (e.pagado_en) porCatPag[e.categoria] = (porCatPag[e.categoria] || 0) + Number(e.monto);
  });
  const totE = egresos.reduce((s, e) => s + Number(e.monto), 0);
  const totPag = egresos.reduce((s, e) => s + (e.pagado_en ? Number(e.monto) : 0), 0);
  const ingresos = ingC + ingP + ingE, utilBruta = ingresos - cogs, utilidad = utilBruta - totE;
  return { ingC, ingP, ingE, eventos: ev, cogs, porCat, porCatPag, totE, totPag, porPagar: totE - totPag,
           ingresos, utilBruta, utilidad, utilidadPag: utilBruta - totPag };
}

/* ---- Notificaciones del mes (cumpleaños, aniversarios) ---- */
export function ultimaAsistencia(t, cid) {
  let ult = null;
  t.reservas.forEach(r => { if (r.cliente_id === cid && r.estado === "asistio") { const c = t.clases.find(x => x.id === r.clase_id); if (c && (!ult || c.fecha > ult)) ult = c.fecha; } });
  return ult;
}
export function esVigente(t, cid) {
  const lim = fechaStr(new Date(Date.now() - 60 * 864e5));
  const ua = ultimaAsistencia(t, cid);
  if (ua && ua >= lim) return true;
  return comprasDe(t, cid).some(c => (c.fecha_compra || c.fecha_inicio || "") >= lim);
}
export function notificacionesMes(t) {
  const hoy = hoyStr(), mes = hoy.slice(5, 7), anio = Number(hoy.slice(0, 4));
  const cumpleVig = [], cumpleNoVig = [], aniversarios = [];
  t.clientes.forEach(c => {
    const vig = esVigente(t, c.id);
    if (c.fecha_nac && c.fecha_nac.slice(5, 7) === mes) {
      const item = { c, dia: Number(c.fecha_nac.slice(8, 10)), edad: anio - Number(c.fecha_nac.slice(0, 4)), ultima: ultimaAsistencia(t, c.id) };
      (vig ? cumpleVig : cumpleNoVig).push(item);
    }
    if (vig) {
      const compras = comprasDe(t, c.id).sort((a, b) => (a.fecha_compra || "").localeCompare(b.fecha_compra || ""));
      if (compras.length) {
        const primera = compras[0].fecha_compra || compras[0].fecha_inicio || "";
        const anios = anio - Number(primera.slice(0, 4));
        if (primera.slice(5, 7) === mes && anios >= 1) aniversarios.push({ c, anios, dia: Number(primera.slice(8, 10)) });
      }
    }
  });
  const porDia = (a, b) => a.dia - b.dia;
  return { cumpleVig: cumpleVig.sort(porDia), cumpleNoVig: cumpleNoVig.sort(porDia), aniversarios: aniversarios.sort(porDia) };
}

/* ---- Alumnos: ficha, clínico, historial ---- */
export const clinicoDe = (t, clienteId) => t.clientes_clinico.find(x => x.cliente_id === clienteId) || null;
export const alertaSaludDe = (t, clienteId) => t.clientes_alerta_salud.find(x => x.cliente_id === clienteId) || null;
/** Zonas marcadas en el mapa del cuerpo, las cirugías al final porque son historia, no estado. */
export const zonasDe = (t, clienteId) => t.clientes_zonas
  .filter(x => x.cliente_id === clienteId)
  .sort((a, b) => (a.tipo === "cirugia") - (b.tipo === "cirugia") || a.zona.localeCompare(b.zona));
export const invitadosDe = (t, clienteId) => t.invitados.filter(i => i.alumno_id === clienteId);
export function historialDe(t, clienteId) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  return t.reservas.filter(r => r.cliente_id === clienteId).map(r => ({ cl: porClase.get(r.clase_id), r })).filter(x => x.cl)
    .sort((x, y) => (y.cl.fecha + y.cl.hora).localeCompare(x.cl.fecha + x.cl.hora));
}
export const diasCongelados = co => (co.congelados || []).reduce((s, x) => s + Number(x.dias || 0), 0);
export const esVigenteCompra = co => esPendiente(co) || (co.fecha_vence >= hoyStr() && co.clases_usadas < co.clases_total);

/* ---- Cupones ---- */
export function cuponPorCodigo(t, codigo, clienteId) {
  const cu = t.cupones.find(c => c.codigo === String(codigo || "").trim().toUpperCase());
  if (!cu) return { err: "Cupón no encontrado" };
  if (!cu.activo) return { err: "Cupón inactivo" };
  const hoy = hoyStr();
  if (cu.desde && hoy < cu.desde) return { err: "Aún no inicia su vigencia" };
  if (cu.hasta && hoy > cu.hasta) return { err: "Cupón vencido" };
  if (cu.limite > 0 && (cu.usados || 0) >= cu.limite) return { err: "Cupón agotado" };
  if (cu.una_vez_por_alumno) {
    if (!clienteId) return { err: "Este cupón es una vez por alumno: selecciona primero al alumno" };
    if (t.cupon_usos.some(u => u.cupon_id === cu.id && u.cliente_id === clienteId)) { const c = cliente(t, clienteId); return { err: (c ? c.nombre.split(" ")[0] : "Este alumno") + " ya usó el cupón " + cu.codigo + " (una vez por alumno)" }; }
  }
  if (cu.solo_cumple) {
    if (!clienteId) return { err: "Cupón de cumpleaños: selecciona primero al alumno" };
    const c = cliente(t, clienteId);
    if (!c || !c.fecha_nac) return { err: "El alumno no tiene fecha de nacimiento registrada" };
    if (c.fecha_nac.slice(5, 7) !== hoy.slice(5, 7)) return { err: "Solo válido en el mes de cumpleaños del alumno" };
  }
  return { cu };
}
/**
 * El regalo de cumpleaños de alguien, si lo hay · Bloque B 12
 *
 * Las dos piezas ya existían y **no estaban unidas**: el estudio sabe quién
 * cumple (`clientes.fecha_nac`, que ya se enseña en Inicio) y sabe hacer
 * cupones de cumpleaños (`cupones.solo_cumple`, que ya valida el POS). Lo que
 * faltaba era que la alumna se enterara sin que alguien se acordara de
 * mandarle un WhatsApp: un regalo que depende de que recepción tenga un buen
 * día no es un programa de lealtad, es una cortesía.
 *
 * **No crea nada ni manda nada**: se deriva de lo que ya está, así que el día
 * que el estudio desactive el cupón, el regalo desaparece de todos los portales
 * sin tener que ir a recogerlo. Nada que caducar, nada que limpiar.
 *
 * Devuelve null si no hay cupón de cumpleaños activo, si la alumna no tiene
 * fecha de nacimiento, o si no es su mes.
 */
export function regaloDeCumple(t, clienteId, hoy = hoyStr()) {
  const c = cliente(t, clienteId);
  if (!c || !c.fecha_nac) return null;
  if (c.fecha_nac.slice(5, 7) !== hoy.slice(5, 7)) return null;
  const cu = (t.cupones || []).find(x => x.solo_cumple && x.activo
    && (!x.desde || hoy >= x.desde) && (!x.hasta || hoy <= x.hasta)
    && !(x.limite > 0 && (x.usados || 0) >= x.limite));
  if (!cu) return null;
  // Si es de una vez por alumno y ya lo usó, el regalo ya se lo dieron:
  // seguirlo anunciando es prometer algo que el POS va a rechazar.
  if (cu.una_vez_por_alumno && (t.cupon_usos || []).some(u => u.cupon_id === cu.id && u.cliente_id === clienteId)) return null;
  const dia = Number(c.fecha_nac.slice(8, 10));
  return { cupon: cu, dia, esHoy: esCumple(c.fecha_nac),
           dice: cu.tipo === "pct" ? Number(cu.valor) + "% de descuento" : "$" + Number(cu.valor).toLocaleString("es-MX") + " de descuento" };
}

export const descuentoDe = (cu, subtotal) => (cu.tipo === "pct" ? Math.round(subtotal * Number(cu.valor)) / 100 : Math.min(Number(cu.valor), subtotal));

/* ============================================================
   CÓMO ESTUVO LA CLASE  ·  supabase/17-calificaciones.sql
   ------------------------------------------------------------
   Con instructoras nuevas, la única señal de calidad que no depende de que
   alguien se queje. Hoy el estudio se entera de que una clase salió mal
   cuando alguien se molesta lo suficiente como para decirlo, y las que se van
   calladas no aparecen en ningún lado.

   Se califica la **reserva**, no la clase: la reserva ya es el par
   (clase, persona), y quien no fue no tiene una en estado `asistio`, así que
   no puede calificar algo a lo que no entró.
   ============================================================ */

export const calificacionDe = (t, reservaId) =>
  (t.calificaciones || []).find(x => x.reserva_id === reservaId) || null;

/**
 * Las clases que alguien ya tomó y todavía no califica.
 *
 * Solo mira hacia atrás un rato: preguntar en enero por una clase de octubre
 * no da una respuesta útil, da una respuesta inventada. Treinta días es el
 * plazo en el que alguien todavía se acuerda de cómo estuvo.
 */
export function porCalificar(t, clienteId, dias = 30) {
  const desde = fechaStr(new Date(Date.now() - dias * 864e5));
  return (t.reservas || []).filter(r => {
    if (r.cliente_id !== clienteId || r.estado !== "asistio") return false;
    if (calificacionDe(t, r.id)) return false;
    const c = clase(t, r.clase_id);
    return c && c.fecha >= desde;
  }).map(r => ({ reserva: r, clase: clase(t, r.clase_id) }))
    .sort((a, b) => (b.clase.fecha + b.clase.hora).localeCompare(a.clase.fecha + a.clase.hora));
}

/**
 * Cómo le está yendo a un instructor.
 *
 * `cuantas` importa tanto como el promedio: cinco estrellas de una persona no
 * es un promedio, es una anécdota, y tratarlo como dato lleva a premiar o
 * corregir a alguien por el humor de un día. Por eso la pantalla enseña las
 * dos cifras juntas y nunca el promedio solo.
 */
export function calificacionDeProfesor(t, profesorId, mes = null) {
  const notas = [];
  (t.calificaciones || []).forEach(ca => {
    const r = (t.reservas || []).find(x => x.id === ca.reserva_id);
    const c = r && clase(t, r.clase_id);
    if (!c || c.profesor_id !== profesorId) return;
    if (mes && (c.fecha || "").slice(0, 7) !== mes) return;
    notas.push({ ...ca, clase: c, cliente_id: r.cliente_id });
  });
  const cuantas = notas.length;
  return { cuantas, notas: notas.sort((a, b) => (b.creado_en || "").localeCompare(a.creado_en || "")),
           promedio: cuantas ? Math.round((notas.reduce((s, n) => s + n.estrellas, 0) / cuantas) * 10) / 10 : null,
           // Debajo de tres, quién la escribió se adivina y el promedio no dice
           // nada. Es el mismo umbral que la vista `mis_calificaciones`.
           suficientes: cuantas >= 3 };
}

/**
 * Lo que el INSTRUCTOR ve de lo suyo. Sale de la vista, no de la tabla.
 *
 * Esto no es un detalle de pantalla, es la diferencia entre que la función
 * sirva o no: la RLS solo deja que una alumna lea sus propias calificaciones,
 * así que contra Postgres `t.calificaciones` le llega **vacía** al instructor
 * y `calificacionDeProfesor()` —que es la del admin— le diría «nadie ha
 * calificado» para siempre, con veinte calificaciones en la base.
 *
 * En el sandbox las dos funcionan igual, porque aquí no hay RLS. Por eso la
 * vista hay que **conectarla** y no solo crearla, y por eso `vistas.js` la
 * deriva y `npm run prueba:vistas` compara las dos.
 *
 * Trae promedio y cuántas, y nada más: ni nombres ni comentarios. El umbral de
 * tres lo impone la vista en la base, no esta función.
 */
export function misCalificaciones(t, profesorId, mes) {
  const f = (t.mis_calificaciones || []).find(x => x.profesor_id === profesorId && x.mes === mes);
  if (!f) return { cuantas: 0, promedio: null, suficientes: false };
  return { cuantas: Number(f.cuantas) || 0, promedio: Number(f.promedio), suficientes: true };
}

/** Lo mismo por tipo de clase: si el reformer gusta más que el funcional. */
export function calificacionDeTipo(t, tipoId, mes = null) {
  const notas = [];
  (t.calificaciones || []).forEach(ca => {
    const r = (t.reservas || []).find(x => x.id === ca.reserva_id);
    const c = r && clase(t, r.clase_id);
    if (!c || c.tipo_id !== tipoId) return;
    if (mes && (c.fecha || "").slice(0, 7) !== mes) return;
    notas.push(ca);
  });
  return { cuantas: notas.length,
           promedio: notas.length ? Math.round((notas.reduce((s, n) => s + n.estrellas, 0) / notas.length) * 10) / 10 : null };
}

/* ============================================================
   LOS EVENTOS DEL ESTUDIO  ·  supabase/18-eventos.sql
   ------------------------------------------------------------
   «La experiencia del café» no tenía dónde registrarse ni cobrarse, así que
   vivía en un grupo de WhatsApp y una libreta.

   Un evento **no es una clase**: no se paga con créditos, puede no tener
   instructor, puede traer gente que no es del estudio, y no cuenta para la
   racha ni para el ranking, porque no es entrenar. Meterlo en `clases` con una
   bandera habría puesto un `if` en cada una de esas reglas, y el primero que
   se olvidara habría dejado a alguien pagando el café con un crédito de
   reformer.
   ============================================================ */

export const evento = (t, id) => (t.eventos || []).find(e => e.id === id) || null;
export const inscritosDe = (t, eventoId) => (t.evento_inscripciones || []).filter(i => i.evento_id === eventoId);

/** Cómo va un evento: quién va, cuánto se cobró y cuánto falta por cobrar. */
export function datosEvento(t, eventoId) {
  const e = evento(t, eventoId);
  const ins = inscritosDe(t, eventoId);
  const cobrado = ins.reduce((s, i) => s + (i.pagado_en ? Number(i.precio) || 0 : 0), 0);
  const porCobrar = ins.reduce((s, i) => s + (i.pagado_en ? 0 : Number(i.precio) || 0), 0);
  return { evento: e, inscritos: ins, cuantos: ins.length,
           // Nulo es «sin límite»: la terraza aguanta lo que aguante.
           lugares: e && e.cupo ? Math.max(0, e.cupo - ins.length) : null,
           lleno: !!(e && e.cupo && ins.length >= e.cupo),
           cobrado, porCobrar,
           // Nulo = todavía no se pasa lista; `false` = no vino, que sí importa
           // cuando ya pagó.
           asistieron: ins.filter(i => i.asistio === true).length,
           pasaronLista: ins.some(i => i.asistio !== null && i.asistio !== undefined) };
}

/** El nombre de quien viene, venga de donde venga. */
export function nombreInscrito(t, i) {
  if (!i) return "—";
  if (i.cliente_id) { const c = cliente(t, i.cliente_id); return c ? c.nombre : "—"; }
  if (i.invitado_id) { const g = (t.invitados || []).find(x => x.id === i.invitado_id); return g ? g.nombre : "—"; }
  return i.nombre || "—";
}

/** Los eventos que todavía no pasan, para el portal y el kiosko. */
export const eventosProximos = (t, desde = hoyStr()) =>
  (t.eventos || []).filter(e => e.activo !== false && e.fecha >= desde)
    .sort((a, b) => (a.fecha + (a.hora || "")).localeCompare(b.fecha + (b.hora || "")));

/** Lo que los eventos dejaron en un mes. Va aparte en el P&L, no revuelto. */
export function ingresoEventos(t, mes) {
  let cobrado = 0, porCobrar = 0, cuantos = 0;
  (t.eventos || []).forEach(e => {
    if ((e.fecha || "").slice(0, 7) !== mes) return;
    cuantos++;
    inscritosDe(t, e.id).forEach(i => {
      if (i.pagado_en) cobrado += Number(i.precio) || 0; else porCobrar += Number(i.precio) || 0;
    });
  });
  return { cobrado, porCobrar, cuantos };
}

/* ---- Portal del alumno ---- */
export function creditosDe(t, cid) {
  const hoy = hoyStr();
  const todas = comprasDe(t, cid);
  const vigentes = todas.filter(x => x.clases_usadas < x.clases_total && (esPendiente(x) || x.fecha_vence >= hoy));
  const ilimitado = vigentes.some(x => x.clases_total >= 999);
  const restantes = ilimitado ? Infinity : vigentes.reduce((s, x) => s + (x.clases_total - x.clases_usadas), 0);
  const pendientes = vigentes.filter(esPendiente).length;
  const pagadas = todas.reduce((s, x) => s + (x.clases_total >= 999 ? 0 : x.clases_total), 0);
  const usadas = todas.reduce((s, x) => s + Math.min(x.clases_usadas, x.clases_total >= 999 ? x.clases_usadas : x.clases_total), 0);
  const saldo = todas.reduce((s, x) => s + Math.max(0, saldoDe(t, x)), 0);
  const conVence = vigentes.filter(x => !esPendiente(x) && x.fecha_vence);
  const vence = conVence.length ? conVence.map(x => x.fecha_vence).sort()[0] : null;
  // Lo más caro que puede pagar: una clase se paga de un solo paquete, así que
  // no es la suma de todos, es el mejor de ellos.
  const porPaquete = ilimitado ? Infinity : vigentes.reduce((m, x) => Math.max(m, x.clases_total - x.clases_usadas), 0);
  return { vigentes, ilimitado, restantes, porPaquete, pagadas, usadas, saldo, vence, pendientes };
}
export const avisosActivos = t => t.avisos.filter(a => a.activo !== false).sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
export const clasesDeProfesor = (t, profesorId) => t.clases.filter(c => c.profesor_id === profesorId);

/* ---- Reportes ---- */
export function mesesConActividad(t) {
  const s = new Set();
  t.pagos.forEach(p => p.fecha && s.add(p.fecha.slice(0, 7)));
  t.ventas.forEach(v => v.fecha && s.add(v.fecha.slice(0, 7)));
  t.egresos.forEach(e => e.fecha && s.add(e.fecha.slice(0, 7)));
  s.add(hoyStr().slice(0, 7));
  return [...s].sort();
}
export function movimientosMes(t, mes) {
  const movs = [];
  t.pagos.forEach(p => { if ((p.fecha || "").slice(0, 7) === mes) { const co = t.compras.find(c => c.id === p.compra_id); const cl = co && cliente(t, co.cliente_id); movs.push({ fecha: p.fecha, tipo: "Clases/Paquetes", concepto: co ? co.nombre_paquete : "Paquete", cliente: cl ? cl.nombre : "?", metodo: p.metodo, cantidad: 1, monto: Number(p.monto) }); } });
  t.ventas.forEach(v => { if ((v.fecha || "").slice(0, 7) === mes) { const cl = v.cliente_id ? cliente(t, v.cliente_id) : null; movs.push({ fecha: v.fecha, tipo: "Productos", concepto: v.nombre_producto, cliente: cl ? cl.nombre : "Público", metodo: v.metodo, cantidad: v.cantidad, monto: Number(v.monto) }); } });
  return movs;
}
export function cancelacionesMes(t, mes) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  return t.reservas.filter(r => r.estado === "cancelada" && r.cliente_id).map(r => ({ cl: porClase.get(r.clase_id), r })).filter(x => x.cl)
    .filter(({ cl, r }) => (r.cancelada_ts ? fechaStr(new Date(r.cancelada_ts)).slice(0, 7) : cl.fecha.slice(0, 7)) === mes)
    .sort((a, b) => (b.r.cancelada_ts || "").localeCompare(a.r.cancelada_ts || ""));
}
/* ============================================================
   LA NÓMINA SE SUMA, NO SE ELIGE  ·  supabase/16-nomina.sql
   ------------------------------------------------------------
   Hasta hoy el pago de un instructor era «por clase **o** fijo»: un selector
   de dos opciones, y el cálculo vivía dentro del JSX de Reportes, que es
   justo por lo que no podía crecer.

   Son cuatro modelos y **se suman**. «Fijo de $3,000 más $80 por asistente»
   no es una tercera opción del selector, es la suma de dos; en cuanto se ve
   así, el porcentaje del ingreso y el monto por asistente entran sin inventar
   nada. Todo nulo = no se le paga nada, igual que `pago_tipo` sin definir.
   ============================================================ */

/**
 * El dinero que entró por una clase.
 *
 * Se **deriva**, no se guarda: el precio de cada paquete entre sus créditos,
 * por los créditos que costó la clase. Guardarlo obligaría a recalcularlo cada
 * vez que se corrige una compra, y el día que a alguien se le pase, la nómina
 * se paga con un número viejo.
 *
 * Cuenta las reservas que **gastaron el crédito**, que incluye a quien faltó:
 * faltar cuesta igual que venir, lo dice el reglamento, y ese dinero entró.
 *
 * El ilimitado no tiene precio por crédito —ese es el punto de ser ilimitado—,
 * así que se reparte su precio entre los créditos que esa compra lleva usados.
 * Su cifra **se mueve** mientras el paquete está vivo; por eso la nómina se
 * cierra con el mes, que es cuando ya no se mueve.
 */
export function ingresoDeClase(t, clase) {
  if (!clase) return 0;
  const costo = costoDeClase(t, clase);
  return reservasDe(t, clase.id).reduce((suma, r) => {
    if (!r.compra_id || (r.estado !== "asistio" && r.estado !== "falta")) return suma;
    const co = (t.compras || []).find(x => x.id === r.compra_id);
    if (!co) return suma;
    const precio = Number(co.precio) || 0;
    const entre = co.clases_total >= 999 ? Math.max(1, co.clases_usadas) : Math.max(1, co.clases_total);
    return suma + (precio / entre) * costo;
  }, 0);
}

/** Las clases que un instructor dio en el mes, ya pasadas. */
export const clasesDelMes = (t, profesorId, mes) =>
  (t.clases || []).filter(c => c.profesor_id === profesorId && (c.fecha || "").slice(0, 7) === mes && claseYaPaso(c));

/** Los bonos que se le pusieron a alguien ese mes. */
export const bonosDe = (t, profesorId, mes) =>
  (t.profesor_bonos || []).filter(b => b.profesor_id === profesorId && b.mes === mes);

/**
 * Lo que se le debe a un instructor por un mes, renglón por renglón.
 *
 * Devuelve las partes y no solo el total a propósito: un pago que no se puede
 * desglosar no se puede explicar, y el primero que pregunte «¿por qué este
 * mes menos?» se queda sin respuesta.
 */
export function nominaDe(t, profesorId, mes) {
  const p = profesor(t, profesorId);
  const clases = clasesDelMes(t, profesorId, mes);
  const asistentes = clases.reduce((n, c) => n + reservasDe(t, c.id).filter(r => r.estado === "asistio").length, 0);
  const ingreso = clases.reduce((s, c) => s + ingresoDeClase(t, c), 0);
  const n = x => Number(x) || 0;

  const fijo = p ? n(p.pago_fijo) : 0;
  const porClase = p ? n(p.pago_clase) * clases.length : 0;
  const porAsistente = p ? n(p.pago_asistente) * asistentes : 0;
  const porPct = p ? (n(p.pago_pct) / 100) * ingreso : 0;
  const bonos = bonosDe(t, profesorId, mes);
  const totalBonos = bonos.reduce((s, b) => s + n(b.monto), 0);

  const partes = [];
  if (fijo) partes.push({ k: "fijo", txt: "Fijo del mes", monto: fijo });
  if (porClase) partes.push({ k: "clase", txt: clases.length + (clases.length === 1 ? " clase" : " clases") + " × " + n(p.pago_clase), monto: porClase });
  if (porAsistente) partes.push({ k: "asistente", txt: asistentes + (asistentes === 1 ? " asistente" : " asistentes") + " × " + n(p.pago_asistente), monto: porAsistente });
  if (porPct) partes.push({ k: "pct", txt: n(p.pago_pct) + "% de " + Math.round(ingreso), monto: porPct });
  bonos.forEach(b => partes.push({ k: "bono", txt: "Bono: " + b.concepto, monto: n(b.monto), bonoId: b.id }));

  return { fijo, porClase, porAsistente, porPct, totalBonos, bonos, partes,
           clases: clases.length, asistentes, ingreso,
           total: fijo + porClase + porAsistente + porPct + totalBonos,
           // Sin ningún modelo puesto. No es lo mismo que cero: cero es que no
           // dio clases, y esto es que nadie ha dicho cómo se le paga.
           sinDefinir: !p || (!p.pago_fijo && !p.pago_clase && !p.pago_asistente && !p.pago_pct) };
}

/** Cómo se le paga, en una frase, para la lista de instructores. */
export function esquemaDePago(t, p) {
  if (!p) return "";
  const r = [];
  if (p.pago_fijo) r.push("$" + Number(p.pago_fijo).toLocaleString("es-MX") + " fijo");
  if (p.pago_clase) r.push("$" + Number(p.pago_clase).toLocaleString("es-MX") + "/clase");
  if (p.pago_asistente) r.push("$" + Number(p.pago_asistente).toLocaleString("es-MX") + "/asistente");
  if (p.pago_pct) r.push(Number(p.pago_pct) + "% del ingreso");
  return r.join(" + ");
}

export function clasesImpartidasMes(t, profesorId, mes) { return t.clases.filter(c => c.profesor_id === profesorId && c.fecha.slice(0, 7) === mes && claseYaPaso(c)).length; }

/* ---- Credencial y llegada al estudio ---- */
// Lo que lleva impreso el QR: el prefijo distingue una credencial de Nexo de
// cualquier otro código que alguien ponga delante de la cámara.
export const PREFIJO_QR = "NEXO:";
export const textoCredencial = cl => PREFIJO_QR + (cl.qr_token || "");

/** Resuelve lo escaneado o tecleado a una alumna: primero por token, luego por código. */
export function porCredencial(t, valor) {
  const v = String(valor || "").trim();
  if (!v) return null;
  const token = v.toUpperCase().startsWith(PREFIJO_QR) ? v.slice(PREFIJO_QR.length) : v;
  if (!token) return null;
  return t.clientes.find(c => c.qr_token && c.qr_token === token)
      || t.clientes.find(c => c.codigo === token)
      || null;
}

/** La clase de hoy a la que corresponde la llegada: la más cercana a esta hora. */
export function reservaDeHoy(t, clienteId) {
  const hoy = hoyStr();
  const cand = t.reservas
    .filter(r => r.cliente_id === clienteId && r.estado !== "cancelada")
    .map(r => ({ r, c: t.clases.find(x => x.id === r.clase_id) }))
    .filter(x => x.c && !x.c.cancelada && x.c.fecha === hoy);
  if (!cand.length) return null;
  return cand.sort((a, b) => Math.abs(minsPara(a.c)) - Math.abs(minsPara(b.c)))[0];
}

/** Las reservas de hoy, en orden de clase, con quién es y si ya llegó. */
export function llegadasDeHoy(t) {
  const hoy = hoyStr();
  return t.clases
    .filter(c => c.fecha === hoy && !c.cancelada)
    .flatMap(c => t.reservas.filter(r => r.clase_id === c.id && r.estado !== "cancelada").map(r => ({ r, c, persona: personaDeReserva(t, r) })))
    .filter(x => x.persona)
    .sort((a, b) => (a.c.hora || "").localeCompare(b.c.hora || "") || a.persona.nombre.localeCompare(b.persona.nombre));
}

/* ---- Políticas del estudio ---- */

/**
 * El reglamento que lee la alumna se **arma** con las reglas que la app ya
 * obedece, en vez de escribirse aparte. Antes era un párrafo a mano y se
 * desfasaba al primer cambio de plazo: la pantalla de cancelar le decía a la
 * alumna que recuperaba su clase y el reglamento le decía que no.
 *
 * Cada renglón devuelve su texto, o `null` cuando **hoy no es verdad**: el de
 * créditos solo aparece si algún tipo de clase cuesta distinto de 1, y el del
 * ilimitado solo si el catálogo tiene uno. Un reglamento no debería prometer
 * nada que el estudio no venda.
 *
 * El orden es el del camino de la alumna —reservar, confirmar, cancelar,
 * faltar— y es fijo: lo que el estudio ordena son sus propios renglones, que
 * van después. La `clave` es la que guarda la tabla `politicas`.
 */
/** ¿Algún paquete a la venta trae su propio plazo de cancelación? Si ninguno,
 *  el renglón del reglamento puede seguir hablando de un solo plazo. */
const hayPlazoPropio = t => (t.paquetes || []).some(p =>
  p.activo !== false && (p.cancela_modo === "libre" || p.cancela_modo === "propio"));

export const RENGLONES = [
  {
    clave: "reserva",
    titulo: "Reserva y descuento",
    texto: t => (usaCreditos(t)
      ? "Al reservar se descuentan de tu paquete los créditos que cuesta esa clase, en ese mismo momento y no el día de la clase."
      : "Al reservar se descuenta una clase de tu paquete en ese mismo momento, no el día de la clase."),
  },
  {
    clave: "creditos",
    titulo: "Créditos por tipo de clase",
    porque: "mientras todos los tipos de clase cuesten lo mismo, el estudio habla de clases y este renglón sobra",
    texto: t => {
      if (!usaCreditos(t)) return null;
      const costos = t.tipos_clase.map(x => costoDeTipo(t, x.id));
      const min = Math.min(...costos), max = Math.max(...costos);
      return "No todas las clases cuestan lo mismo: cada tipo descuenta los créditos que indica el catálogo, de " + min + " a " + max + ".";
    },
  },
  {
    clave: "ilimitado",
    titulo: "Paquete ilimitado",
    porque: "el catálogo no tiene ningún paquete ilimitado a la venta",
    texto: t => (t.paquetes || []).some(p => p.activo && p.clases >= 999)
      ? "Con el paquete ilimitado no se descuenta nada al reservar, así que tampoco hay nada que devolverte si cancelas."
      : null,
  },
  {
    clave: "confirmacion",
    titulo: "Confirmación de asistencia",
    texto: t => {
      const m = parseInt(config(t).min_confirma) || 0;
      return "Confirma tu asistencia " + (m > 0 ? "hasta " + enPalabras(m) + " antes de la clase" : "antes de que empiece la clase")
        + "; si no la confirmas, tu lugar puede pasar a quien esté en lista de espera.";
    },
  },
  {
    clave: "espera",
    titulo: "Lista de espera",
    texto: () => "Si la clase está llena puedes anotarte en la lista de espera: cuando alguien cancela, entra quien lleve más tiempo esperando.",
  },
  {
    clave: "cancelacion",
    titulo: "Cancelación",
    texto: t => {
      const m = parseInt(config(t).min_cancela) || 0;
      if (m === 0) return usaCreditos(t)
        ? "Puedes cancelar cuando quieras, pero los créditos de esa clase no vuelven a tu paquete."
        : "Puedes cancelar cuando quieras, pero la clase se descuenta de tu paquete y no se repone.";
      return "Cancela con " + enPalabras(m) + " o más de anticipación y " + (usaCreditos(t) ? "los créditos vuelven" : "la clase vuelve")
        + " a tu paquete; si cancelas después, no." + (hayPlazoPropio(t) ? " Algunos paquetes tienen su propio plazo, y es el que manda." : "");
    },
  },
  /* Los dos renglones de abajo nacieron con las reglas del plan (15-planes.sql).
     No son decorativos: el renglón de cancelación de arriba **afirmaba un plazo
     único**, y en cuanto un plan puede traer el suyo esa frase podía ser falsa.
     Un reglamento que contradice a la app es justo lo que el configurador vino
     a evitar, así que la contradicción se arregla donde nace. */
  {
    clave: "plan-reglas",
    titulo: "Lo que cubre tu paquete",
    porque: "ningún paquete a la venta tiene restricciones de clases, horas o días",
    texto: t => {
      const con = (t.paquetes || []).filter(p => p.activo !== false && (
        tiposDelPlan(t, p.id).length || p.hora_desde || p.hora_hasta
        || (Array.isArray(p.dias_semana) && p.dias_semana.length)));
      if (!con.length) return null;
      return "No todos los paquetes sirven para todas las clases: " + con.map(p =>
        p.nombre + " (" + reglasDelPlan(t, p).filter(r =>
          r.startsWith("solo ") || r.startsWith("de ") || r.startsWith("hasta") || /^(lun|mar|mié|jue|vie|sáb|dom)/.test(r)
        ).join(", ") + ")").join("; ")
        + ". Al reservar, la app te dice si tu paquete cubre esa clase.";
    },
  },
  {
    clave: "plan-topes",
    titulo: "Cuántas clases puedes apartar",
    porque: "ningún paquete a la venta tiene topes de reserva ni anticipación",
    texto: t => {
      const con = (t.paquetes || []).filter(p => p.activo !== false
        && (p.max_dia != null || p.max_semana != null || p.max_activas != null || p.dias_anticipacion != null));
      if (!con.length) return null;
      return "Algunos paquetes tienen un tope de reservas o abren con cierta anticipación: " + con.map(p =>
        p.nombre + " (" + reglasDelPlan(t, p).filter(r =>
          r.includes("/día") || r.includes("/semana") || r.includes("apartadas") || r.startsWith("reserva con")
        ).join(", ") + ")").join("; ") + ".";
    },
  },
  {
    clave: "faltas",
    titulo: "Si no te presentas",
    texto: t => "Faltar sin cancelar cuesta igual que tomar la clase: " + (usaCreditos(t) ? "los créditos ya se descontaron y no se devuelven" : "la clase ya se descontó y no se devuelve") + ".",
  },
  {
    clave: "vigencia",
    titulo: "Vigencia de los paquetes",
    porque: "todavía no hay paquetes activos en el catálogo",
    texto: t => {
      const ps = (t.paquetes || []).filter(p => p.activo);
      if (!ps.length) return null;
      const vs = ps.map(p => parseInt(p.vigencia_dias) || 0).filter(v => v > 0);
      if (!vs.length) return null;
      const min = Math.min(...vs), max = Math.max(...vs);
      const cong = Math.max(0, ...ps.map(p => parseInt(p.congelamiento_dias) || 0));
      return "Los paquetes tienen vigencia: " + (min === max ? min + " días desde la compra" : "de " + min + " a " + max + " días desde la compra, según el plan")
        + (cong > 0 ? ", y algunos se pueden congelar hasta " + cong + " días." : ".");
    },
  },
  {
    clave: "invitados",
    titulo: "Invitados",
    texto: t => {
      const n = parseInt(config(t).max_clases_invitado) || 1;
      return "Puedes traer invitados: cada uno toma hasta " + n + (n === 1 ? " clase" : " clases") + " como visitante y después necesita su propio paquete.";
    },
  },
];

/**
 * Los renglones del reglamento tal como quedan hoy, derivados y propios, para
 * la pantalla del configurador.
 *
 * `aplica` es si hoy es verdad; `visible`, si el estudio lo muestra. Un
 * derivado **sin fila en la tabla se muestra**: el reglamento nace completo y
 * correcto, y solo se escribe una fila para ocultarlo.
 */
export function renglonesPolitica(t) {
  const filas = t.politicas || [];
  const derivados = RENGLONES.map(r => {
    const fila = filas.find(f => f.clave === r.clave) || null;
    const texto = r.texto(t);
    return { clave: r.clave, titulo: r.titulo, porque: r.porque || null, texto, derivada: true, aplica: !!texto, visible: !fila || !!fila.visible, filaId: fila ? fila.id : null, orden: 0 };
  });
  const propios = filas.filter(f => !f.clave)
    .sort((a, b) => ((a.orden || 0) - (b.orden || 0)) || String(a.id).localeCompare(String(b.id)))
    .map(f => ({ clave: null, titulo: null, texto: (f.texto || "").trim(), derivada: false, aplica: true, visible: !!f.visible, filaId: f.id, orden: f.orden || 0 }));
  return [...derivados, ...propios];
}

/** Lo que se publica en el portal y en el kiosko: el texto a mano o los renglones. */
export function politicasPublicadas(t) {
  const cfg = config(t);
  if (cfg.politicas_manual) return { manual: true, texto: (cfg.politicas || "").trim(), lineas: [] };
  return { manual: false, texto: "", lineas: renglonesPolitica(t).filter(r => r.aplica && r.visible).map(r => r.texto) };
}

/* ---- Acceso por módulos (Eneas, 13-dic-2026) ----
 *
 * Quién ve qué en la aplicación de administración. Dos reglas opuestas a
 * propósito, y conviene tenerlas presentes porque la intuición falla con la
 * segunda:
 *
 *   · un módulo **normal** lo ve todo el mundo salvo a quien se le quite
 *     — ausencia de fila en `perfiles_modulos` = visible;
 *   · un módulo **en beta** no lo ve nadie salvo a quien se le dé
 *     — ausencia de fila = oculto.
 *
 * La asimetría es la que hace falta: un módulo que ya existe no debería
 * desaparecerle a nadie porque el super admin no haya pasado por la pantalla,
 * y uno que se está estrenando no debería aparecerle a todos por lo mismo.
 *
 * Y la advertencia que no se puede perder de vista: **esconder un renglón del
 * menú no es seguridad**. Lo que de verdad protege es la RLS. Esto decide qué
 * se pinta, no qué se puede pedir.
 */

/** La fila de `perfiles_modulos` de este perfil para este módulo, si existe. */
const filaModulo = (t, perfilId, clave) =>
  (t.perfiles_modulos || []).find(x => x.perfil_id === perfilId && x.modulo === clave) || null;

export const moduloEnBeta = (t, clave) =>
  !!((t.modulos || []).find(m => m.clave === clave) || {}).en_beta;

/** ¿Este perfil ve este módulo? El super admin lo ve todo, siempre. */
export function puedeVer(t, sesion, clave) {
  if (!sesion) return false;
  /* El reparto de accesos es del super admin y de nadie más: no se puede
     regalar, porque quien lo tuviera podría quitárselo a todos los demás. Por
     eso no se decide con una fila de `perfiles_modulos` como los otros. */
  if (clave === "usuarios") return !!sesion.es_super;
  if (sesion.es_super) return true;
  const fila = filaModulo(t, sesion.perfil_id, clave);
  if (fila) return !!fila.puede_ver;
  return !moduloEnBeta(t, clave);
}

/** ¿Puede además escribir? Solo tiene sentido donde ya puede ver. */
export function puedeEditar(t, sesion, clave) {
  if (!puedeVer(t, sesion, clave)) return false;
  if (sesion.es_super) return true;
  const fila = filaModulo(t, sesion.perfil_id, clave);
  return fila ? !!fila.puede_editar : true;
}

/** Los módulos de un perfil, con su estado, para pintar la pantalla de accesos. */
export function accesosDe(t, perfilId) {
  const esSuper = !!((t.perfiles || []).find(p => p.id === perfilId) || {}).es_super;
  // `usuarios` no se reparte: es del super admin y punto (ver `puedeVer`).
  return (t.modulos || []).filter(m => m.clave !== "usuarios").map(m => {
    const fila = filaModulo(t, perfilId, m.clave);
    const ver = esSuper ? true : fila ? !!fila.puede_ver : !m.en_beta;
    return {
      clave: m.clave, en_beta: !!m.en_beta, nota: m.nota,
      ve: ver,
      edita: esSuper ? true : ver && (fila ? !!fila.puede_editar : true),
      explicito: !!fila,
      bloqueado: esSuper,
    };
  });
}

/** Las personas que entran a la aplicación, para la pantalla de accesos. */
export function perfilesDeAcceso(t) {
  /* El nombre de una alumna o de un instructor vive en su tabla, y ahí manda:
     si se corrige en su ficha, aquí se ve corregido. El de un admin y el del
     kiosko no está en ninguna otra parte, y por eso `perfiles` tiene su propia
     columna `nombre`. */
  const nom = p => {
    if (p.rol === "alumno") return ((t.clientes || []).find(c => c.id === p.cliente_id) || {}).nombre || p.nombre || "Alumna";
    if (p.rol === "instructor") return ((t.profesores || []).find(f => f.id === p.profesor_id) || {}).nombre || p.nombre || "Instructor";
    return p.nombre || (p.rol === "kiosko" ? "Kiosko del estudio" : "Administración");
  };
  const orden = { admin: 0, instructor: 1, kiosko: 2, alumno: 3 };
  return (t.perfiles || [])
    .map(p => ({ ...p, nombre: nom(p), quitados: (t.perfiles_modulos || []).filter(x => x.perfil_id === p.id && !x.puede_ver).length }))
    .sort((a, b) => (orden[a.rol] - orden[b.rol]) || (b.es_super - a.es_super) || a.nombre.localeCompare(b.nombre));
}

/* Invitaciones que todavía no usa nadie.
 *
 * Es la lista de «le dimos acceso y no ha entrado»: sirve para volver a
 * mandar el enlace antes de que caduque, y para notar a tiempo que un correo
 * quedó mal escrito. Las aceptadas se van solas, porque la base marca
 * `aceptada_en` cuando la persona confirma. */
export function invitacionesPendientes(t) {
  const perfil = id => (t.perfiles || []).find(p => p.id === id) || null;
  return (t.invitaciones || [])
    .filter(i => !i.aceptada_en)
    .map(i => ({ ...i, quienInvito: (perfil(i.invitado_por) || {}).nombre || "—" }))
    .sort((a, b) => String(b.creada_en).localeCompare(String(a.creada_en)));
}

/* ---- Comunidad: rachas, ranking e insignias (beta, 14-dic-2026) ----
 *
 * Lo pidió Eneas por su cuenta, antes de que se lo enseñaran en ninguna demo:
 * «generar ahí como comunidades, que puedan estar concursando entre ellos».
 *
 * Todo esto se **deriva**, no se guarda: cada asistencia ya está escrita en
 * `reservas`, así que la racha y el ranking son una lectura sobre lo que hay.
 * Por eso esta parte no necesitó tocar la base ni esperar al SQL. Lo que sí la
 * va a tocar son los equipos que concursen entre sí, y guardar una insignia
 * ganada para que no se pierda si el historial se recorta.
 *
 * **Los nombres se ven**, decisión de Eneas del 14-dic-2026: las alumnas y los
 * alumnos se ven entre sí en el ranking. Eso tiene consecuencia en el backend
 * y no es un detalle de pantalla: hoy la RLS no deja que una alumna lea otra
 * fila de `clientes`, así que el ranking necesita su propia vista —nombre,
 * foto y cuenta, nada más— del mismo modo que `profesores_publico`. Mientras
 * el sandbox no tenga RLS, funciona; contra Supabase hay que crearla.
 */

/** El lunes de la semana a la que pertenece una fecha. La semana del estudio
 *  corre de lunes a domingo, que es como se piensa un horario en México. */
export function lunesDe(fecha) {
  const d = deStr(fecha);
  const dow = (d.getDay() + 6) % 7;        // lunes = 0 … domingo = 6
  return fechaStr(new Date(d.getTime() - dow * 864e5));
}

/** Las fechas en que alguien sí vino, en orden. */
export function asistenciasDe(t, cid) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  return t.reservas
    .filter(r => r.cliente_id === cid && r.estado === "asistio")
    .map(r => porClase.get(r.clase_id))
    .filter(Boolean)
    .map(c => c.fecha)
    .sort();
}

/**
 * La racha: semanas seguidas viniendo al menos una vez.
 *
 * Una clase por semana y no dos (Eneas, 14-dic-2026): quien viene cada martes
 * religiosamente nunca tendría racha con el otro criterio, y esa es justo la
 * constancia que se quiere premiar.
 *
 * La racha **no se rompe a media semana**. Si todavía no ha venido pero la
 * semana no termina, se cuenta desde la semana pasada: no ha faltado, le falta
 * venir, que no es lo mismo. Romperla el lunes castigaría por no haber hecho
 * algo que todavía puede hacer, y eso vuelve inútil el contador.
 */
export function rachaDe(t, cid) {
  const semanas = new Set(asistenciasDe(t, cid).map(lunesDe));
  if (!semanas.size) return { actual: 0, mejor: 0, semanas: 0, viva: false };

  const estaSemana = lunesDe(hoyStr());
  const viva = semanas.has(estaSemana);
  let cursor = viva ? estaSemana : sumarDias(estaSemana, -7);
  let actual = 0;
  while (semanas.has(cursor)) { actual++; cursor = sumarDias(cursor, -7); }

  // La mejor de su historia: el tramo más largo de semanas consecutivas.
  let mejor = 0, run = 0, prev = null;
  [...semanas].sort().forEach(s => {
    run = (prev && sumarDias(prev, 7) === s) ? run + 1 : 1;
    prev = s;
    if (run > mejor) mejor = run;
  });
  return { actual, mejor, semanas: semanas.size, viva };
}

/**
 * El ranking del estudio: quién vino más en el periodo.
 *
 * `desde` acota (null = toda la historia). Los empates comparten posición —dos
 * personas con 12 clases son las dos primeras y la siguiente es la tercera—,
 * porque lo contrario inventa una diferencia que no existe y la segunda se
 * sentiría pasada por alto sin razón.
 */
/* ---- Quién sale en el ranking, y cómo (beta, 14-dic-2026) ----
 *
 * Que una alumna aparezca ante OTRAS alumnas con su nombre es tratamiento de
 * un dato personal. La LFPDPPP pide que el consentimiento sea previo,
 * informado y revocable, así que **quien no ha decidido no aparece**: el
 * silencio de alguien no es un permiso.
 *
 * Esto no limita al estudio, que ve su ranking completo con nombres porque lo
 * necesita para operar. Lo que se consiente es que *las demás* te vean.
 */
export const MODOS_RANKING = [
  { clave: "nombre",  etiqueta: "Con mi nombre",        dice: "Las demás te ven como «{completo}», con tu foto." },
  { clave: "inicial", etiqueta: "Solo mi nombre de pila", dice: "Las demás te ven como «{corto}», sin foto. Sigues concursando igual." },
  { clave: "no",      etiqueta: "Prefiero no aparecer",  dice: "No sales en el ranking de nadie. Tu racha, tus insignias y tu posición las sigues viendo tú." },
];

/** El nombre recortado, el mismo que arma la vista `ranking_publico`. */
export function nombreCorto(nombre = "") {
  const [pila, ap] = String(nombre).trim().split(/\s+/);
  return ap ? pila + " " + ap[0] + "." : pila || "";
}

/** Cómo se le ve a alguien en el ranking que miran las demás. */
export function comoSaleEnRanking(c) {
  const m = c && c.ranking_consentimiento;
  if (m === "nombre") return { sale: true, nombre: c.nombre, foto: c.foto_path || null };
  if (m === "inicial") return { sale: true, nombre: nombreCorto(c.nombre), foto: null };
  return { sale: false, nombre: null, foto: null };   // 'no', y también quien no ha decidido
}

/** ¿Todavía no se le ha preguntado? Entonces le toca la tarjeta del portal. */
export const faltaDecidirRanking = c => !c || !c.ranking_consentimiento;

/** Cuántas ya decidieron, para que el estudio sepa si vale la pena publicarlo. */
export function consentimientoRanking(t) {
  const act = t.clientes.filter(c => c.activo !== false);
  const cuenta = m => act.filter(c => (c.ranking_consentimiento || null) === m).length;
  return { total: act.length, nombre: cuenta("nombre"), inicial: cuenta("inicial"), no: cuenta("no"), pendientes: cuenta(null) };
}

/* `publico` cambia quién lo mira: el estudio ve a todas, una alumna solo a
   quien consintió, y con el nombre que esa persona eligió. */
/** Las posiciones, con empates compartidos: dos de 12 clases son las dos
 *  primeras y la siguiente es la tercera. Lo contrario inventa una diferencia
 *  que no existe. */
function posiciones(filas) {
  let pos = 0, prev = null;
  filas.forEach((f, i) => {
    if (prev === null || f.asistencias !== prev) { pos = i + 1; prev = f.asistencias; }
    f.pos = pos;
  });
  return filas;
}

/** La columna de la vista que corresponde a cada periodo. */
const COL_PERIODO = { mes: "asistencias_mes", anio: "asistencias_anio", todo: "asistencias_total" };

/** Mis asistencias en el periodo, contadas de mis propias reservas.
 *  Contra Postgres funciona porque la RLS sí me deja leer lo mío. */
function misAsistencias(t, cid, periodo) {
  const hoy = hoyStr();
  const desde = periodo === "todo" ? null : periodo === "anio" ? hoy.slice(0, 4) + "-01-01" : hoy.slice(0, 7) + "-01";
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  return t.reservas.filter(r => {
    if (r.cliente_id !== cid || r.estado !== "asistio") return false;
    const cl = porClase.get(r.clase_id);
    return !!cl && (!desde || cl.fecha >= desde);
  }).length;
}

/**
 * El ranking que ve una alumna. **Sale de la vista `ranking_publico`**, no de
 * `clientes`.
 *
 * No es un detalle de implementación. La RLS deja que una alumna lea solo su
 * propia fila de `clientes` y solo sus propias reservas: armar esto con las
 * tablas le daría un ranking de una persona, ella. El sandbox no lo delata,
 * porque ahí no hay RLS —y eso fue justo lo que pasó: la vista se creó el
 * 14-dic-2026 y la aplicación no la leyó hasta el día siguiente—.
 *
 * El nombre viene ya recortado y la foto ya quitada **desde la vista**. Si el
 * recorte se hiciera aquí, el apellido habría viajado al navegador de otra
 * persona, que es exactamente lo que el consentimiento promete que no pasa.
 *
 * `yo` siempre se ve a sí misma, decida lo que decida: lo que se consiente es
 * que te vean las demás, no que te veas tú. Su posición se calcula contra la
 * vista y no contra una lista de un renglón, o saldría siempre primera.
 */
export function rankingPublico(t, periodo = "mes", yo = null) {
  const col = COL_PERIODO[periodo] || COL_PERIODO.mes;
  const filas = (t.ranking_publico || [])
    .filter(v => v[col] > 0)
    .map(v => ({ c: { id: v.id, nombre: v.nombre, foto_path: v.foto_path }, asistencias: v[col], racha: null }))
    .sort((a, b) => b.asistencias - a.asistencias || a.c.nombre.localeCompare(b.c.nombre));
  posiciones(filas);
  if (!yo || filas.some(f => f.c.id === yo)) return filas;

  const mias = misAsistencias(t, yo, periodo);
  if (!mias) return filas;
  const c = cliente(t, yo);
  const mio = { c: c || { id: yo, nombre: "Tú", foto_path: null }, asistencias: mias, racha: null,
    pos: filas.filter(f => f.asistencias > mias).length + 1 };
  return filas.concat(mio).sort((a, b) => a.pos - b.pos || b.asistencias - a.asistencias);
}

export function rankingComunidad(t, desde = null, publico = false) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  const cuenta = new Map();
  t.reservas.forEach(r => {
    if (r.estado !== "asistio" || !r.cliente_id) return;
    const cl = porClase.get(r.clase_id);
    if (!cl || (desde && cl.fecha < desde)) return;
    cuenta.set(r.cliente_id, (cuenta.get(r.cliente_id) || 0) + 1);
  });

  const filas = [...cuenta.entries()]
    .map(([id, n]) => {
      const c = cliente(t, id);
      if (!c) return null;
      if (!publico) return { c, asistencias: n, racha: rachaDe(t, id).actual, como: null };
      // Para una alumna, el nombre y la foto salen ya recortados: lo que no
      // debe ver, no se le entrega. La racha se omite —dice a qué ritmo viene
      // alguien, y eso es más de lo que otra alumna necesita saber—.
      const como = comoSaleEnRanking(c);
      return como.sale ? { c: { ...c, nombre: como.nombre, foto_path: como.foto }, asistencias: n, racha: null, como } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.asistencias - a.asistencias || b.racha - a.racha || a.c.nombre.localeCompare(b.c.nombre));

  return posiciones(filas);
}

/**
 * Las insignias. Se **derivan** del historial, no se guardan.
 *
 * Así nadie tiene que acordarse de otorgarlas y no hay forma de que la pantalla
 * diga una cosa y la base otra. El precio es que una insignia se podría perder
 * si algún día se recorta el historial viejo; cuando eso importe, se guardan, y
 * ahí sí toca la base.
 *
 * `gana` recibe lo ya calculado para no recorrer las reservas una vez por
 * insignia.
 */
export const INSIGNIAS = [
  { clave: "primera",  ico: "destello", nombre: "Primera clase",   dice: "Viniste por primera vez",             gana: x => x.total >= 1,   meta: x => Math.min(x.total, 1) + "/1" },
  { clave: "diez",     ico: "clase",    nombre: "10 clases",       dice: "Diez clases en el estudio",           gana: x => x.total >= 10,  meta: x => x.total + "/10" },
  { clave: "veinti",   ico: "clase",    nombre: "25 clases",       dice: "Veinticinco clases",                  gana: x => x.total >= 25,  meta: x => x.total + "/25" },
  { clave: "cincuenta",ico: "clase",    nombre: "50 clases",       dice: "Cincuenta clases",                    gana: x => x.total >= 50,  meta: x => x.total + "/50" },
  { clave: "cien",     ico: "fiesta",   nombre: "100 clases",      dice: "Cien clases. Ya eres de la casa",     gana: x => x.total >= 100, meta: x => x.total + "/100" },
  { clave: "racha4",   ico: "sube",     nombre: "Un mes seguido",  dice: "Cuatro semanas sin faltar una",       gana: x => x.mejor >= 4,   meta: x => x.mejor + "/4 semanas" },
  { clave: "racha12",  ico: "corazon",  nombre: "Tres meses",      dice: "Doce semanas seguidas",               gana: x => x.mejor >= 12,  meta: x => x.mejor + "/12 semanas" },
  { clave: "temprano", ico: "reloj",    nombre: "Madrugadora",     dice: "Diez clases antes de las 8 de la mañana", gana: x => x.temprano >= 10, meta: x => x.temprano + "/10" },
  { clave: "limpio",   ico: "palomita", nombre: "Mes sin faltas",  dice: "Un mes entero sin faltar a lo que reservaste", gana: x => x.mesLimpio, meta: () => "" },
];

export function insigniasDe(t, cid) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  const mias = t.reservas.filter(r => r.cliente_id === cid).map(r => ({ r, cl: porClase.get(r.clase_id) })).filter(x => x.cl);
  const asis = mias.filter(x => x.r.estado === "asistio");
  const mes = hoyStr().slice(0, 7);
  const delMes = mias.filter(x => x.cl.fecha.slice(0, 7) === mes);

  const x = {
    total: asis.length,
    mejor: rachaDe(t, cid).mejor,
    temprano: asis.filter(a => a.cl.hora < "08:00").length,
    // Un mes limpio pide haber venido: sin clases no hay mérito que reconocer.
    mesLimpio: delMes.some(d => d.r.estado === "asistio") && !delMes.some(d => d.r.estado === "falta"),
  };
  return INSIGNIAS.map(i => ({ ...i, ganada: !!i.gana(x), avance: i.meta(x) }));
}

/**
 * La tasa de asistencia del estudio, y lo que cuestan las faltas.
 *
 * La cifra que convence a un socio no es el porcentaje, es el dinero: «60
 * faltas por $420 son $25,000 que no se cobraron». El precio de referencia sale
 * del paquete más caro dividido entre sus créditos, que es lo que de verdad
 * vale una clase en este estudio; si no hay paquetes, no se inventa un número
 * y la cifra en pesos simplemente no se muestra.
 */
export function asistenciaEstudio(t, desde = null) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  let asistio = 0, falta = 0, cancelada = 0;
  t.reservas.forEach(r => {
    const cl = porClase.get(r.clase_id);
    if (!cl || (desde && cl.fecha < desde)) return;
    if (r.estado === "asistio") asistio++;
    else if (r.estado === "falta") falta++;
    else if (r.estado === "cancelada") cancelada++;
  });
  const marcadas = asistio + falta;
  const precios = t.paquetes
    .filter(p => Number(p.clases) > 0 && Number(p.clases) < 999 && Number(p.precio) > 0)
    .map(p => Number(p.precio) / Number(p.clases));
  const precioClase = precios.length ? Math.round(Math.max(...precios)) : null;
  return {
    asistio, falta, cancelada, marcadas,
    tasa: marcadas ? Math.round(asistio / marcadas * 100) : null,
    precioClase,
    perdido: precioClase == null ? null : falta * precioClase,
  };
}

/**
 * Demanda por día de la semana y hora: el mapa de calor.
 *
 * Contesta la pregunta que un estudio recién abierto se hace cada mes —a qué
 * hora abrir una clase nueva— con las reservas que ya existen. Cuenta lugares
 * apartados contra lugares ofrecidos, no clases: una clase llena de 4 y una
 * vacía de 20 no dicen lo mismo y promediarlas las haría parecer iguales.
 */
export function demandaPorHora(t, desde = null) {
  const celdas = new Map();   // "dow|hora" → { res, cap, clases }
  t.clases.forEach(cl => {
    if (cl.cancelada || !claseYaPaso(cl)) return;
    if (desde && cl.fecha < desde) return;
    const dow = deStr(cl.fecha).getDay();
    const h = String(cl.hora || "").slice(0, 2);
    const k = dow + "|" + h;
    const c = celdas.get(k) || { dow, h, res: 0, cap: 0, clases: 0 };
    c.res += activos(t, cl.id).length;
    c.cap += Number(cl.capacidad) || 0;
    c.clases++;
    celdas.set(k, c);
  });
  const filas = [...celdas.values()].map(c => ({ ...c, pct: c.cap ? Math.round(c.res / c.cap * 100) : 0 }));
  return {
    filas,
    horas: [...new Set(filas.map(f => f.h))].sort(),
    max: filas.reduce((m, f) => Math.max(m, f.pct), 0),
  };
}

/** Ocupación media por tipo de clase: cuál llena y cuál se queda vacía. */
export function ocupacionPorTipo(t, desde = null) {
  const acc = new Map();
  t.clases.forEach(cl => {
    if (cl.cancelada || !claseYaPaso(cl)) return;
    if (desde && cl.fecha < desde) return;
    const a = acc.get(cl.tipo_id) || { tipo_id: cl.tipo_id, res: 0, cap: 0, clases: 0 };
    a.res += activos(t, cl.id).length;
    a.cap += Number(cl.capacidad) || 0;
    a.clases++;
    acc.set(cl.tipo_id, a);
  });
  return [...acc.values()]
    .map(a => ({ ...a, nombre: (tipoClase(t, a.tipo_id) || {}).nombre || "Clase", pct: a.cap ? Math.round(a.res / a.cap * 100) : 0 }))
    .sort((x, y) => y.pct - x.pct);
}

/**
 * Frecuencia de visita: cuántas veces vino cada quien en el periodo.
 *
 * Dice si las alumnas vienen o nada más pagan, que no es la misma pregunta que
 * contesta la cartera. Solo cuenta a quien tiene paquete vigente: alguien que
 * dejó de venir hace un año no es baja frecuencia, es baja, y mezclarlos
 * hundiría el promedio sin decir nada útil.
 */
export function frecuenciaVisita(t, desde) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  const cuenta = new Map();
  t.reservas.forEach(r => {
    if (r.estado !== "asistio" || !r.cliente_id) return;
    const cl = porClase.get(r.clase_id);
    if (!cl || cl.fecha < desde) return;
    cuenta.set(r.cliente_id, (cuenta.get(r.cliente_id) || 0) + 1);
  });
  const activas = t.clientes.filter(c => c.activo !== false && comprasDe(t, c.id).some(esVigenteCompra));
  const filas = activas
    .map(c => ({ c, visitas: cuenta.get(c.id) || 0 }))
    .sort((a, b) => b.visitas - a.visitas || a.c.nombre.localeCompare(b.c.nombre));
  const total = filas.reduce((s, f) => s + f.visitas, 0);
  return {
    filas,
    promedio: filas.length ? Math.round(total / filas.length * 10) / 10 : 0,
    sinVenir: filas.filter(f => !f.visitas).length,
  };
}

/* ---- Banderas del pase de lista (beta, 14-dic-2026) ----
 *
 * Lo que recepción necesita saber de un vistazo cuando alguien llega, sin
 * abrir su ficha. Hasta hoy solo estaba la de salud; las demás se calculan con
 * lo que ya está en la base, así que esto no tocó el esquema.
 *
 * Dos de ellas evitan un problema que hoy se descubre tarde: **sin créditos**
 * —alguien reservó con paquete y el paquete ya venció, así que la clase no
 * está pagada— y **doble reserva** —la misma persona apartada en dos clases a
 * la misma hora, que casi siempre es un error de captura y deja un lugar
 * muerto—.
 *
 * El orden importa: primero lo que detiene a alguien en el mostrador (salud,
 * deuda, créditos), luego lo que es bueno saber (nueva, cumpleaños).
 */
export function banderasDe(t, r, clase) {
  const b = [];
  if (!r.cliente_id) return b;
  const c = cliente(t, r.cliente_id);
  if (!c) return b;

  const salud = alertaSaludDe(t, r.cliente_id);
  // La nota va en `detalle` y se pinta en el renglón, no solo en el título:
  // en la tableta del mostrador nadie puede pasar el ratón por encima.
  if (salud && salud.tiene_restriccion) b.push({ k: "salud", tono: "rojo", ico: "clinico", txt: "Cuidado de salud", detalle: salud.nota_breve || null, dice: salud.nota_breve || "Tiene una restricción registrada" });

  // Doble reserva: apartada dos veces a la misma hora del mismo día.
  if (clase) {
    const choque = t.reservas.filter(x => x.cliente_id === r.cliente_id && x.id !== r.id && x.estado !== "cancelada")
      .map(x => t.clases.find(cl => cl.id === x.clase_id))
      .filter(cl => cl && cl.id !== clase.id && cl.fecha === clase.fecha && cl.hora === clase.hora && !cl.cancelada);
    if (choque.length) b.push({ k: "doble", tono: "rojo", ico: "alerta", txt: "Doble reserva", dice: "Está apartada también en " + nombreTipo(t, choque[0]) + " a la misma hora" });
  }

  // Sin créditos: reservó, y hoy no tiene paquete que cubra la clase.
  const costo = clase ? costoDeClase(t, clase) : 1;
  if (r.estado !== "asistio" && r.estado !== "falta" && !compraActiva(t, r.cliente_id, costo))
    // «Sin clases» se leería como «no tiene clases agendadas», que es lo
    // contrario de lo que pasa: tiene una y no está pagada.
    b.push({ k: "sincreditos", tono: "rojo", ico: "paquetes", txt: usaCreditos(t) ? "Sin créditos" : "Sin paquete", dice: "No tiene paquete vigente que cubra esta clase — cóbrale antes de que entre" });

  // Deuda: algún paquete comprado con saldo sin liquidar.
  const deuda = comprasDe(t, r.cliente_id).reduce((s, co) => s + Math.max(0, saldoDe(t, co)), 0);
  if (deuda > 0) b.push({ k: "deuda", tono: "ambar", ico: "dinero", txt: "Debe $" + deuda.toLocaleString("es-MX"), dice: "Tiene un saldo pendiente de pago" });

  // Alumna nueva: es de las primeras tres veces que viene.
  const idas = asistenciasDe(t, r.cliente_id).length;
  if (idas <= 2) b.push({ k: "nueva", tono: "azul", ico: "destello", txt: idas === 0 ? "Primera clase" : "Apenas empieza", dice: idas === 0 ? "Nunca ha venido: preséntale el estudio" : "Lleva " + idas + " clase(s)" });

  if (esCumple(c.fecha_nac)) b.push({ k: "cumple", tono: "ok", ico: "cumple", txt: "Hoy cumple años", dice: "Felicítala" });

  return b;
}

/* ---- Reporte a la medida (beta, 14-dic-2026) ----
 *
 * Nexo ya exportaba a CSV, pero el reporte venía armado: el mes entero, todo
 * junto. Lo que faltaba era poder acotarlo —estas fechas, este método de pago,
 * esta persona— que es como se contesta una pregunta concreta sin abrir Excel.
 *
 * Se arma sobre `pagos` y `ventas`, que es donde está el dinero que de verdad
 * entró. No incluye lo facturado-y-no-cobrado a propósito: mezclarlos daría una
 * cifra que no es ni lo uno ni lo otro.
 */
export function movimientosRango(t, { desde, hasta, tipo = "", metodo = "", texto = "" } = {}) {
  const dentro = f => !!f && (!desde || f >= desde) && (!hasta || f <= hasta);
  const busca = texto.trim().toLowerCase();
  const movs = [];

  t.pagos.forEach(p => {
    if (!dentro(p.fecha)) return;
    const co = t.compras.find(c => c.id === p.compra_id);
    const cl = co && cliente(t, co.cliente_id);
    movs.push({ id: p.id, fecha: p.fecha, tipo: "Clases/Paquetes", concepto: co ? co.nombre_paquete : "Paquete", cliente: cl ? cl.nombre : "—", metodo: p.metodo || "—", cantidad: 1, monto: Number(p.monto) });
  });

  t.ventas.forEach(v => {
    if (!dentro(v.fecha)) return;
    const cl = v.cliente_id ? cliente(t, v.cliente_id) : null;
    movs.push({ id: v.id, fecha: v.fecha, tipo: "Productos", concepto: v.nombre_producto, cliente: cl ? cl.nombre : "Público", metodo: v.metodo || "—", cantidad: Number(v.cantidad) || 1, monto: Number(v.monto) });
  });

  const filas = movs
    .filter(m => !tipo || m.tipo === tipo)
    .filter(m => !metodo || m.metodo === metodo)
    .filter(m => !busca || (m.cliente + " " + m.concepto).toLowerCase().includes(busca))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || a.concepto.localeCompare(b.concepto));

  return { filas, total: filas.reduce((s, m) => s + m.monto, 0) };
}

/* ---- Equipos que concursan (beta, 14-dic-2026) ----
 *
 * Un equipo es un grupo con fechas, no una etiqueta permanente de la persona:
 * el reto de enero, las de la mañana contra las de la tarde. Por eso el
 * marcador cuenta **solo las clases dadas dentro de las fechas del concurso**;
 * lo que alguien hizo antes de entrar no es del equipo. Es la diferencia entre
 * un marcador y una suma.
 */
export const equiposAbiertos = t => (t.equipos || []).filter(e => !e.hasta);
export const equipo = (t, id) => (t.equipos || []).find(e => e.id === id) || null;
export const miembrosDe = (t, equipoId) => (t.equipo_miembros || [])
  .filter(m => m.equipo_id === equipoId)
  .map(m => ({ ...m, c: cliente(t, m.cliente_id) }))
  .filter(m => m.c);

/** El equipo abierto de alguien, si está en uno. Nadie está en dos a la vez. */
export const equipoDe = (t, clienteId) => {
  const m = (t.equipo_miembros || []).find(x => x.cliente_id === clienteId && !(equipo(t, x.equipo_id) || {}).hasta);
  return m ? equipo(t, m.equipo_id) : null;
};

export function marcadorEquipos(t) {
  const porClase = new Map(t.clases.map(c => [c.id, c]));
  return (t.equipos || []).map(e => {
    const miembros = miembrosDe(t, e.id);
    const ids = new Set(miembros.map(m => m.cliente_id));
    let asistencias = 0;
    t.reservas.forEach(r => {
      if (r.estado !== "asistio" || !ids.has(r.cliente_id)) return;
      const cl = porClase.get(r.clase_id);
      if (!cl || cl.fecha < e.desde || (e.hasta && cl.fecha > e.hasta)) return;
      asistencias++;
    });
    return {
      ...e, miembros, integrantes: miembros.length, asistencias,
      porPersona: miembros.length ? Math.round(asistencias / miembros.length * 10) / 10 : 0,
      abierto: !e.hasta,
    };
  }).sort((a, b) => b.porPersona - a.porPersona || b.asistencias - a.asistencias || a.nombre.localeCompare(b.nombre));
}

/** Quién puede entrar a un equipo: nadie que ya esté en otro abierto. */
export const libresParaEquipo = (t, equipoId) => t.clientes
  .filter(c => c.activo !== false)
  .filter(c => {
    const e = equipoDe(t, c.id);
    return !e || e.id === equipoId;
  })
  .filter(c => !(t.equipo_miembros || []).some(m => m.equipo_id === equipoId && m.cliente_id === c.id))
  .sort((a, b) => a.nombre.localeCompare(b.nombre));

/* ---- Captación: de dónde sale la gente y cuántos se quedan (beta, 14-dic-2026) ----
 *
 * El estudio vive de clases de muestra traídas por Instagram y hasta hoy no
 * había forma de saber cuántas convierten ni qué publicación las trae.
 *
 * **Convertir no se guarda, se deriva**: alguien convirtió si después de su
 * compra de prueba hay otra compra que no lo es. Guardarlo obligaría a
 * acordarse de ponerlo, y el día que a alguien se le olvide, el número miente.
 */
export function conversionPruebas(t, desde = null) {
  const porCliente = new Map();
  t.compras.forEach(co => {
    if (!co.es_prueba) return;
    const f = co.fecha_compra || co.fecha_inicio;
    if (!f || (desde && f < desde)) return;
    const prev = porCliente.get(co.cliente_id);
    if (!prev || f < prev) porCliente.set(co.cliente_id, f);
  });

  const filas = [...porCliente.entries()].map(([cid, primera]) => {
    const c = cliente(t, cid);
    if (!c) return null;
    const convirtio = t.compras.some(o => o.cliente_id === cid && !o.es_prueba && (o.fecha_compra || "") >= primera);
    return { c, primera, convirtio };
  }).filter(Boolean).sort((a, b) => b.primera.localeCompare(a.primera));

  const conv = filas.filter(f => f.convirtio).length;
  return { filas, total: filas.length, convirtieron: conv, tasa: filas.length ? Math.round(conv / filas.length * 100) : null };
}

/** Por dónde llegó la gente: cuántos, y cuántos siguen viniendo. */
export function porOrigen(t) {
  const acc = new Map();
  t.clientes.filter(c => c.activo !== false).forEach(c => {
    const k = c.origen || "";
    const a = acc.get(k) || { origen: k, total: 0, vigentes: 0 };
    a.total++;
    if (comprasDe(t, c.id).some(esVigenteCompra)) a.vigentes++;
    acc.set(k, a);
  });
  return [...acc.values()]
    .map(a => ({ ...a, retencion: a.total ? Math.round(a.vigentes / a.total * 100) : 0 }))
    .sort((x, y) => y.total - x.total);
}
