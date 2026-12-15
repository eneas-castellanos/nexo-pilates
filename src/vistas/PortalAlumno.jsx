import { useState } from "react";
import { useSesion } from "../auth/sesion.jsx";
import { useAlmacen } from "../datos/almacen.js";
import * as q from "../datos/consultas.js";
import { parInstructor } from "../datos/tema.js";
import * as api from "../datos/api.js";
import { useAccion } from "../ui/useAccion.js";
import { useModal } from "../ui/Modal.jsx";
import Avatar from "../ui/Avatar.jsx";
import Credencial, { guardarCredencial } from "../ui/Credencial.jsx";
import { CardAvisos, CardPoliticas, HeroPortal } from "../ui/CardsEstudio.jsx";
import { SelectorLugar } from "./admin/MapaSala.jsx";
import { hoyStr, fechaStr, fmtFecha, fmtDinero, fmtTs, esCumple, claseYaPaso, ahoraHM, hm, enPalabras } from "../utiles.js";
import Icono from "../ui/Icono.jsx";
import Beta from "../ui/Beta.jsx";
import Medalla from "../ui/Medalla.jsx";
import Ranking from "../ui/Ranking.jsx";

const chipCat = tx => <span className="chip gris" style={{ fontSize: 10, padding: "2px 8px" }}>{tx}</span>;

/** Portal del alumno: créditos, mis clases, reservar, historial, compras, cancelaciones. Solo usa datos propios + catálogo público. */
export default function PortalAlumno() {
  const { sesion, salir } = useSesion();
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  const c = q.cliente(t, sesion.cliente_id);
  if (!c) return <div className="login-wrap"><div className="card vacio">Tu cuenta no está vinculada a un alumno. Pregunta en recepción.<div style={{ marginTop: 10 }}><button className="btn sec" onClick={salir}>Salir</button></div></div></div>;
  const cr = q.creditosDe(t, c.id);
  const sinCreditos = cr.restantes <= 0;
  const hoy = hoyStr(), ahora = ahoraHM();

  // Mis próximas clases (reserva activa o en espera)
  const mias = t.clases.filter(cl => !claseYaPaso(cl)).map(cl => ({ cl, r: q.activos(t, cl.id).find(x => x.cliente_id === c.id), eIdx: q.esperaDe(t, cl.id).findIndex(e => e.cliente_id === c.id) }))
    .filter(x => x.r || x.eIdx >= 0).sort((a, b) => (a.cl.fecha + a.cl.hora).localeCompare(b.cl.fecha + b.cl.hora));
  const hist = q.historialDe(t, c.id).filter(x => x.r.estado === "asistio" || x.r.estado === "falta");
  const cancs = q.historialDe(t, c.id).filter(x => x.r.estado === "cancelada").sort((a, b) => (b.r.cancelada_ts || "").localeCompare(a.r.cancelada_ts || ""));
  const misVentas = t.ventas.filter(v => v.cliente_id === c.id).sort((a, b) => b.fecha.localeCompare(a.fecha));

  async function reservar(cl) {
    if (sinCreditos) return ejecutar(api.reservarComoAlumno, cl.id, c.id);
    const llena = q.activos(t, cl.id).length >= cl.capacidad;
    if (!llena && cl.sala_id && q.sala(t, cl.sala_id)) {
      abrir(<SelectorLugar clase={cl} persona={c} onCancelar={cerrar} onElegir={async lugar => { const r = await ejecutar(api.reservarComoAlumno, cl.id, c.id, lugar); if (r.ok) cerrar(); }} />);
    } else ejecutar(api.reservarComoAlumno, cl.id, c.id, null);
  }
  function cancelar(r) {
    // El aviso dice lo que de verdad va a pasar con el crédito, no la política
    // en abstracto: cancelar a tiempo y cancelar tarde ya no cuestan lo mismo.
    const cl = t.clases.find(x => x.id === r.clase_id);
    // El plazo es el de SU plan: puede heredar el del estudio, no tener
    // ninguno o traer el suyo propio.
    const plazo = q.plazoCancelacion(t, r);
    const aviso = plazo === "libre"
      ? "Tu plan deja cancelar sin plazo: tu clase vuelve a tu paquete. ¿Cancelar?"
      : q.devuelveAlCancelar(t, cl, r)
      ? "Cancelas dentro del plazo de " + enPalabras(plazo) + ", así que tu clase vuelve a tu paquete. ¿Cancelar?"
      : plazo > 0
        ? "El plazo para cancelar sin perder la clase es de " + enPalabras(plazo) + " y ya pasó: al cancelar, la clase se descuenta de tu paquete. ¿Cancelar?"
        : "Política del estudio: al cancelar, la clase se descuenta de tu paquete y no se repone. ¿Deseas cancelar?";
    if (!confirm(aviso)) return;
    ejecutar(api.cancelarComoAlumno, r.id);
  }

  const dias = [];
  for (let i = 0; i < 14; i++) {
    const fs = fechaStr(new Date(Date.now() + i * 864e5));
    const clases = t.clases.filter(x => x.fecha === fs && !x.cancelada && !(fs === hoy && hm(x.hora) <= ahora)).sort((a, b) => a.hora.localeCompare(b.hora));
    if (clases.length) dias.push({ i, fs, clases });
  }

  return (
    <>
      <HeroPortal />
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 14 }}><Avatar persona={c} px={56} />
        <div style={{ flex: 1 }}><b style={{ fontSize: 18, fontFamily: "var(--display)" }}>Hola, {c.nombre}{esCumple(c.fecha_nac) && <> <Icono n="cumple" t={16} /></>}</b>
          <div style={{ color: "var(--gris)", fontSize: 13 }}>Código de alumno: <b>{c.codigo || "—"}</b></div></div>
        <button className="btn sec mini" onClick={salir}>Salir</button></div>
      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <div className={"stat " + (sinCreditos ? "warn" : "ok")}><div className="num">{cr.ilimitado ? "∞" : cr.restantes}</div><div className="lbl">{q.Unidad(t)} disponibles</div></div>
        <div className="stat"><div className="num">{cr.pagadas}{cr.ilimitado ? "+∞" : ""}</div><div className="lbl">{q.usaCreditos(t) ? "Créditos pagados" : "Clases pagadas"}</div></div>
        <div className="stat"><div className="num">{cr.usadas}</div><div className="lbl">{q.usaCreditos(t) ? "Créditos usados" : "Clases usadas"}</div></div>
        <div className={"stat" + (cr.saldo > 0 ? " warn" : "")}><div className="num">{fmtDinero(cr.saldo)}</div><div className="lbl">Saldo pendiente</div></div>
      </div>
      <CardAvisos />
      <CardPoliticas />
      {sinCreditos ? <div className="card" style={{ borderLeft: "5px solid var(--rojo)", background: "var(--rojo-bg)" }}><b style={{ color: "var(--rojo)" }}><Icono n="alerta" /> No tienes créditos disponibles</b>
        <p style={{ fontSize: 13.5, marginTop: 4 }}>Tus {q.unidad(t)} pagad{q.usaCreditos(t) ? "os" : "as"} ({cr.pagadas}) ya fueron utilizad{q.usaCreditos(t) ? "os" : "as"} o tu paquete venció. Realiza tu pago en recepción para poder reservar de nuevo.</p></div>
        : cr.vence ? <div className="card" style={{ padding: "12px 20px", fontSize: 13.5 }}><Icono n="paquetes" /> Tu paquete vence el <b>{fmtFecha(cr.vence)}</b>{cr.pendientes ? ` · tienes ${cr.pendientes} paquete(s) más que se activarán al usarlos` : ""}{cr.saldo > 0 && <> · <span style={{ color: "var(--rojo)" }}>tienes un saldo pendiente de <b>{fmtDinero(cr.saldo)}</b></span></>}</div>
        : cr.pendientes ? <div className="card" style={{ padding: "12px 20px", fontSize: 13.5 }}><Icono n="reloj" /> Tienes un paquete <b>pendiente de activar</b>: su vigencia empezará a correr con tu primera reserva.</div> : null}

      <div className="card"><div className="seccion-titulo"><Icono n="credencial" /> Mi credencial</div>
        <p style={{ fontSize: 13.5, color: "var(--gris)", marginBottom: 12 }}>Muestra este código al llegar al estudio y tu asistencia queda registrada con la hora.</p>
        <Credencial cliente={c} px={150} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
          <button className="btn" onClick={() => guardarCredencial(c)}>Guardar imagen</button>
          <span style={{ fontSize: 12.5, color: "var(--gris)" }}>Guárdala en tus fotos y funciona aunque no tengas señal en el estudio.</span>
        </div>
      </div>

      <div className="card"><div className="seccion-titulo"><Icono n="pin" /> Mis próximas clases</div>
        {!mias.length && <div className="vacio">No tienes clases reservadas. Elige una abajo y aparta tu lugar.</div>}
        {mias.map(({ cl, r, eIdx }) => { const col = q.colorInst(t, cl); return (
          <div className="alerta-item" key={cl.id}><div className="alerta-ico" style={{ ...parInstructor(col), fontWeight: 800, fontSize: 13 }}>{hm(cl.hora)}</div>
            <div className="txt"><b>{q.nombreTipo(t, cl)} {chipCat(q.nombreCategoria(t, cl))}{r && r.lugar ? ` · Lugar ${r.lugar}` : ""}</b><span>{fmtFecha(cl.fecha)} · {q.nombreInstructor(t, cl)}</span></div>
            <div className="acciones">
              {r && r.estado === "prereg" && (q.preregVencida(t, cl, r) ? <span className="chip rojo"><Icono n="reloj" /> No confirmaste a tiempo</span> : <><span className="chip azul">Pre-registro</span><button className="btn mini" onClick={() => ejecutar(api.confirmarComoAlumno, r.id)}>Confirmar asistencia</button><button className="btn mini ghost" onClick={() => cancelar(r)}>Cancelar</button></>)}
              {r && r.estado === "reservada" && <><span className="chip ok">Confirmada</span><button className="btn mini ghost" onClick={() => cancelar(r)}>Cancelar</button></>}
              {!r && eIdx >= 0 && <><span className="chip ambar">Lista de espera · {eIdx + 1}º</span><button className="btn mini ghost" onClick={() => ejecutar(api.quitarEspera, cl.id, c.id)}>Salir</button></>}
            </div></div>); })}
      </div>

      <MiComunidad cliente={c} />

      <div className="card"><div className="seccion-titulo"><Icono n="agenda" /> Reservar clase</div>
        {!dias.length && <div className="vacio">Aún no hay clases publicadas. En cuanto el estudio abra el horario, aparecen aquí.</div>}
        {dias.map(({ i, fs, clases }) => (<div key={fs}>
          <div style={{ fontWeight: 700, fontSize: 13, margin: "12px 0 4px", color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1 }}>{i === 0 ? "Hoy" : i === 1 ? "Mañana" : fmtFecha(fs)}</div>
          {clases.map(cl => { const col = q.colorInst(t, cl); const res = q.activos(t, cl.id); const lugares = cl.capacidad - res.length; const mia = res.find(x => x.cliente_id === c.id); const enEspera = q.esperaDe(t, cl.id).some(e => e.cliente_id === c.id);
            // Una clase se paga de un solo paquete: alcanza si el mejor de ellos la cubre.
            const costo = q.costoDeClase(t, cl); const alcanza = cr.ilimitado || cr.porPaquete >= costo; return (
            <div className="alerta-item" key={cl.id} style={{ background: `linear-gradient(90deg,${col}40 0%,transparent 80%)`, borderRadius: 10, borderLeft: `4px solid ${col}`, paddingLeft: 12, borderBottom: "none", marginBottom: 5 }}>
              <div className="alerta-ico" style={{ background: "#ffffffcc", color: col, fontWeight: 800, fontSize: 13 }}>{hm(cl.hora)}</div>
              <div className="txt"><b>{q.nombreTipo(t, cl)} {chipCat(q.nombreCategoria(t, cl))}</b><span>{q.nombreInstructor(t, cl)} · {lugares > 0 ? lugares + " lugares" : "llena"}{q.usaCreditos(t) ? " · " + costo + " " + q.unidad(t, costo) : ""}</span></div>
              {mia ? <span className={"chip " + (mia.estado === "reservada" ? "ok" : "azul")}>{mia.estado === "reservada" ? "Confirmada" : "Pre-registrado"}</span>
                : enEspera ? <span className="chip ambar">En espera</span>
                : sinCreditos ? <span className="chip rojo" title="Paga en recepción">Sin créditos — paga para reservar</span>
                : !alcanza ? <span className="chip rojo" title={"Esta clase cuesta " + costo + " créditos y tu paquete con más saldo tiene " + cr.porPaquete}>Te faltan créditos ({costo})</span>
                : lugares <= 0 ? <button className="btn mini sec" onClick={() => reservar(cl)}>Lista de espera</button>
                : <button className="btn mini" onClick={() => reservar(cl)}>Reservar</button>}
            </div>); })}
        </div>))}
      </div>

      {hist.length > 0 && <div className="card"><div className="seccion-titulo"><Icono n="historial" /> Mi historial</div>
        {hist.slice(0, 6).map(({ cl, r }) => <div className="alerta-item" key={r.id}><div className="txt"><b>{q.nombreTipo(t, cl)}</b><span>{fmtFecha(cl.fecha)} {hm(cl.hora)}</span></div>{r.estado === "asistio" ? <span className="chip ok">Asistió</span> : <span className="chip rojo">Faltó</span>}</div>)}</div>}
      {misVentas.length > 0 && <div className="card"><div className="seccion-titulo"><Icono n="productos" /> Mis compras</div>
        {misVentas.slice(0, 8).map(v => <div className="alerta-item" key={v.id}><div className="txt"><b>{v.nombre_producto} ×{v.cantidad}</b><span>{fmtFecha(v.fecha)} · {v.metodo}</span></div><b>{fmtDinero(v.monto)}</b></div>)}</div>}
      {cancs.length > 0 && <div className="card"><div className="seccion-titulo"><Icono n="prohibido" /> Mis clases canceladas</div>
        <p style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 8 }}>Las clases canceladas se descuentan de tu paquete (política del estudio).</p>
        {cancs.slice(0, 10).map(({ cl, r }) => <div className="alerta-item" key={r.id}><div className="txt"><b>{q.nombreTipo(t, cl)} — {fmtFecha(cl.fecha)} {hm(cl.hora)}</b><span>Cancelaste el {fmtTs(r.cancelada_ts)}{r.cancelada_por === "recepción" ? " (por recepción)" : ""}</span></div><span className="chip gris">Descontada</span></div>)}</div>}
    </>
  );
}

/* Mi constancia: la racha, las insignias y dónde voy en el ranking.
 *
 * Lo pidió Eneas: «generar ahí como comunidades, que puedan estar concursando
 * entre ellos». Va después de las clases propias y antes de reservar, que es el
 * orden en que importa: primero lo que ya tengo, luego por qué volver.
 *
 * Los nombres de las demás personas se ven (decisión de Eneas, 14-dic-2026).
 * Quien mira encuentra siempre su renglón, aunque no haya entrado al corte.
 */
function MiComunidad({ cliente: c }) {
  const t = useAlmacen();
  const r = q.rachaDe(t, c.id);
  const ins = q.insigniasDe(t, c.id);
  const ganadas = ins.filter(i => i.ganada).length;
  // Quien no ha decidido no ve el ranking de las demás: pedirles su nombre a
  // ellas y no dar el tuyo no es un trato parejo, y la pregunta se vuelve una
  // decisión de verdad en vez de un trámite que se salta.
  const falta = q.faltaDecidirRanking(c);

  return (
    <div className="card">
      <div className="seccion-titulo"><Icono n="corazon" /> Mi constancia <Beta /></div>

      <div className="racha-caja" style={{ marginBottom: 18 }}>
        <div>
          <div className={"racha-num" + (r.actual ? "" : " cero")}>{r.actual}</div>
          <div style={{ fontSize: 12, color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, marginTop: 4 }}>
            {r.actual === 1 ? "semana seguida" : "semanas seguidas"}
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 210, fontSize: 13.5, lineHeight: 1.65, color: "var(--gris)" }}>
          {r.actual === 0
            ? <>Tu racha empieza con tu próxima clase. Cuenta una clase por semana, de lunes a domingo.</>
            : r.viva
              ? <>Ya viniste esta semana. {r.mejor > r.actual ? <>Tu mejor racha fue de <b>{r.mejor}</b> semanas.</> : <>Es tu mejor racha hasta ahora.</>}</>
              : <>Todavía no vienes esta semana. <b>Tu racha sigue viva</b> hasta el domingo: reserva una clase y la conservas.</>}
        </div>
      </div>

      <div style={{ fontSize: 12, color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
        Mis insignias · {ganadas} de {ins.length}
      </div>
      <div className="medallas" style={{ marginBottom: 20 }}>
        {ins.map(i => <Medalla key={i.clave} insignia={i} />)}
      </div>

      <div style={{ fontSize: 12, color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>
        El ranking del mes
      </div>
      {falta
        ? <div className="vacio" style={{ marginBottom: 0 }}>
            Para ver a las demás primero hay que decidir si tú quieres aparecer. Es la pregunta de aquí arriba.
          </div>
        : <Ranking periodo="mes" tope={5} yo={c.id} publico />}

      <MiPrivacidadRanking cliente={c} />
    </div>
  );
}

/* ---- Si salgo o no en el ranking de las demás (beta, 14-dic-2026) ----
 *
 * Eneas, 14-dic-2026: la gamificación es opcional, y la mezcla de las tres
 * formas es lo que da cumplimiento a la ley de protección de datos.
 *
 * Que otra alumna vea tu nombre es tratamiento de un dato personal, así que el
 * consentimiento tiene que ser **previo** (se pregunta antes de que aparezcas),
 * **informado** (se dice exactamente qué van a ver) y **revocable** (se cambia
 * cuando quieras, aquí mismo). Mientras no contestes **no apareces**: el
 * silencio no es un permiso.
 *
 * La tercera opción es la que hace que esto no mate al módulo: con «solo mi
 * nombre de pila» sigues concursando y sumando para tu equipo, nada más que
 * nadie te identifica. Proteger tu privacidad no te cuesta dejar de jugar.
 */
function MiPrivacidadRanking({ cliente: c }) {
  const [abierto, setAbierto] = useState(false);
  const ejecutar = useAccion();
  const modo = c.ranking_consentimiento || null;
  const falta = !modo;
  const elegir = m => ejecutar(api.decidirRanking, c.id, m);

  const opciones = (
    <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
      {q.MODOS_RANKING.map(o => (
        <button key={o.clave} onClick={() => elegir(o.clave)}
          className={"opcion-privacidad" + (modo === o.clave ? " elegida" : "")}>
          <b>{o.etiqueta}</b>
          <span>{o.dice.replace("{completo}", c.nombre).replace("{corto}", q.nombreCorto(c.nombre))}</span>
        </button>
      ))}
    </div>
  );

  if (falta) return (
    <div className="aviso-privacidad">
      <div className="seccion-titulo" style={{ marginTop: 0 }}><Icono n="candado" /> ¿Quieres salir en el ranking? <Beta /></div>
      <p>
        El estudio lleva un ranking de constancia y las alumnas se ven entre sí. <b>Tú decides si apareces</b>,
        y lo puedes cambiar cuando quieras desde aquí. Mientras no contestes, no sales en el de nadie.
      </p>
      <p style={{ marginTop: 8 }}>
        Tu racha, tus insignias y tu propia posición las ves siempre, decidas lo que decidas: eso es tuyo
        y no lo ve ninguna otra alumna.
      </p>
      {opciones}
    </div>
  );

  return (
    <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--arena)" }}>
      <button className="btn txt" onClick={() => setAbierto(a => !a)} style={{ padding: 0, fontSize: 13 }}>
        <Icono n="candado" t={13} />{" "}
        {modo === "nombre" ? "Sales con tu nombre" : modo === "inicial" ? "Sales como " + q.nombreCorto(c.nombre) : "No sales en el ranking"}
        {" "}· cambiar
      </button>
      {abierto && opciones}
    </div>
  );
}
