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

const chipCat = tx => <span className="chip gris" style={{ fontSize: "var(--t-etiqueta)", padding: "2px 8px" }}>{tx}</span>;

/** Portal del alumno: créditos, mis clases, reservar, historial, compras, cancelaciones. Solo usa datos propios + catálogo público. */
export default function PortalAlumno() {
  const { sesion, salir } = useSesion();
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  // Los dos hooks van ANTES del return por cuenta no vinculada que sigue abajo:
  // un hook que a veces se llama y a veces no rompe el orden entre renders.
  const [diaSel, setDiaSel] = useState(null);   // el día elegido en «Reservar clase»
  const [todasMias, setTodasMias] = useState(false); // ver las 3 próximas o todas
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
  // El día elegido, o el primero que tenga clases si todavía no eligió (o si el que
  // tenía se quedó sin ninguna).
  const diaActivo = dias.find(d => d.fs === diaSel) || dias[0];

  return (
    <>
      <HeroPortal />
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 14 }}><Avatar persona={c} px={56} />
        <div style={{ flex: 1 }}><h1 className="saludo">Hola, {c.nombre}{esCumple(c.fecha_nac) && <> <Icono n="cumple" t={16} /></>}</h1>
          <div style={{ color: "var(--gris)", fontSize: "var(--t-meta)" }}>Código de alumno: <b>{c.codigo || "—"}</b></div></div>
        <button className="btn sec mini" onClick={salir}>Salir</button></div>
      {/* LA CIFRA QUE MANDA ES UNA, NO CUATRO, Y VIVE EN LA MISMA TARJETA QUE SU CONTEXTO.
          Eran cuatro mosaicos del mismo tamaño y dos de ellos eran restas de los otros
          dos: 5 disponibles = 8 pagadas − 3 usadas. La pregunta que la alumna trae al
          abrir es «¿puedo apartar?», y esa la contesta un solo número; cuadrar cuentas
          es otra cosa y va de renglón.
          Debajo había ADEMÁS una tarjeta aparte sólo para la vigencia. Son el mismo
          dato —cuánto te queda y hasta cuándo—, así que son una tarjeta: `.stat` ya es
          una, con su fondo y su sombra, y meterle otra dentro habría sido anidarlas.
          El saldo aparece sólo cuando lo hay: un «$0» ocupa lo mismo que un problema. */}
      {sinCreditos
        ? <div className="card" style={{ background: "var(--rojo-bg)", marginBottom: 16 }}><b style={{ color: "var(--rojo)" }}><Icono n="alerta" /> No tienes créditos disponibles</b>
          <p style={{ fontSize: "var(--t-meta)", marginTop: 4 }}>Tus {q.unidad(t)} pagad{q.usaCreditos(t) ? "os" : "as"} ({cr.pagadas}) ya fueron utilizad{q.usaCreditos(t) ? "os" : "as"} o tu paquete venció. Realiza tu pago en recepción para poder reservar de nuevo.</p></div>
        : <div className="stat ok" style={{ marginBottom: 16 }}>
          <div className="num">{cr.ilimitado ? "∞" : cr.restantes}</div>
          <div className="lbl">{q.Unidad(t)} disponibles</div>
          <div className="stat-sub">
            {cr.vence ? <>Tu paquete vence el <b>{fmtFecha(cr.vence)}</b></>
              : cr.pendientes ? <>Tu paquete <b>está por activarse</b>: su vigencia empieza con tu primera reserva</>
              : <>Tu paquete está al corriente</>}
            {cr.pendientes && cr.vence ? ` · ${cr.pendientes} paquete(s) más se activan al usarlos` : ""}
            {" · "}{cr.pagadas}{cr.ilimitado ? "+∞" : ""} pagad{q.usaCreditos(t) ? "os" : "as"}, {cr.usadas} usad{q.usaCreditos(t) ? "os" : "as"}
            {cr.saldo > 0 && <> · <span style={{ color: "var(--rojo)", fontWeight: 600 }}>saldo pendiente de {fmtDinero(cr.saldo)}</span></>}
          </div>
        </div>}

      {/* PRIMERO LO SUYO, DESPUÉS LO DEL ESTUDIO.
          Antes de esto había seis tarjetas —evento, calificar, cumpleaños, avisos,
          políticas, credencial— entre el saludo y sus clases, y «Reservar» empezaba
          en el píxel 7,023: 8.6 pantallas de pulgar hasta el botón por el que entró.
          Ninguna de las seis le pide algo a ella; todas le piden algo al estudio.
          Van después, que es distinto de no estar. */}
      <div className="card"><h2 className="seccion-titulo"><Icono n="pin" /> Mis próximas clases</h2>
        {!mias.length && <div className="vacio">No tienes clases reservadas. Elige una abajo y aparta tu lugar.</div>}
        {(todasMias ? mias : mias.slice(0, 3)).map(({ cl, r, eIdx }) => { const col = q.colorInst(t, cl); return (
          <div className="alerta-item" key={cl.id}><div className="alerta-ico" style={{ ...parInstructor(col), fontWeight: 800, fontSize: "var(--t-meta)" }}>{hm(cl.hora)}</div>
            <div className="txt"><b>{q.nombreTipo(t, cl)} {chipCat(q.nombreCategoria(t, cl))}{r && r.lugar ? ` · Lugar ${r.lugar}` : ""}</b><span>{fmtFecha(cl.fecha)} · {q.nombreInstructor(t, cl)}</span></div>
            <div className="acciones">
              {r && r.estado === "prereg" && (q.preregVencida(t, cl, r) ? <span className="chip rojo"><Icono n="reloj" /> No confirmaste a tiempo</span> : <><span className="chip azul">Pre-registro</span><button className="btn mini" onClick={() => ejecutar(api.confirmarComoAlumno, r.id)}>Confirmar asistencia</button><button className="btn mini ghost" onClick={() => cancelar(r)}>Cancelar</button></>)}
              {r && r.estado === "reservada" && <><span className="chip ok">Confirmada</span><button className="btn mini ghost" onClick={() => cancelar(r)}>Cancelar</button></>}
              {!r && eIdx >= 0 && <><span className="chip ambar">Lista de espera · {eIdx + 1}º</span><button className="btn mini ghost" onClick={() => ejecutar(api.quitarEspera, cl.id, c.id)}>Salir</button></>}
            </div></div>); })}
        {mias.length > 3 && <button className="btn sec mini" style={{ marginTop: 10 }} onClick={() => setTodasMias(v => !v)}>{todasMias ? "Ver sólo las próximas" : `Ver mis ${mias.length} clases`}</button>}
      </div>

      {/* CATORCE DÍAS SEGUIDOS ERAN 29 CLASES Y 3,652 PÍXELES.
          No se recortó el horario: se recortó lo que se enseña de golpe. Los catorce
          días siguen ahí, uno por pestaña, porque cuántos días puede apartar por
          delante lo decide la regla de anticipación de SU plan y eso no es nuestro.
          Lo que cambia es que ya no hay que pasar por encima de los otros trece para
          ver el que le interesa. */}
      <div className="card"><h2 className="seccion-titulo"><Icono n="agenda" /> Reservar clase</h2>
        {!dias.length && <div className="vacio">Aún no hay clases publicadas. En cuanto el estudio abra el horario, aparecen aquí.</div>}
        {dias.length > 0 && <div className="mini-tabs">{dias.map(({ i, fs, clases }) => (
          <button key={fs} className={diaActivo.fs === fs ? "activo" : ""} onClick={() => setDiaSel(fs)}>{i === 0 ? "Hoy" : i === 1 ? "Mañana" : fmtFecha(fs)} · {clases.length}</button>))}</div>}
        {diaActivo && diaActivo.clases.map(cl => { const col = q.colorInst(t, cl); const res = q.activos(t, cl.id); const lugares = cl.capacidad - res.length; const mia = res.find(x => x.cliente_id === c.id); const enEspera = q.esperaDe(t, cl.id).some(e => e.cliente_id === c.id);
          // Una clase se paga de un solo paquete: alcanza si el mejor de ellos la cubre.
          const costo = q.costoDeClase(t, cl); const alcanza = cr.ilimitado || cr.porPaquete >= costo; return (
          <div className="alerta-item" key={cl.id} style={{ background: `linear-gradient(90deg,${col}40 0%,transparent 80%)`, borderRadius: 10, borderLeft: `4px solid ${col}`, paddingLeft: 12, borderBottom: "none", marginBottom: 5 }}>
            <div className="alerta-ico" style={{ background: "#ffffffcc", color: col, fontWeight: 800, fontSize: "var(--t-meta)" }}>{hm(cl.hora)}</div>
            <div className="txt"><b>{q.nombreTipo(t, cl)} {chipCat(q.nombreCategoria(t, cl))}</b><span>{q.nombreInstructor(t, cl)} · {lugares > 0 ? lugares + " lugares" : "llena"}{q.usaCreditos(t) ? " · " + costo + " " + q.unidad(t, costo) : ""}</span></div>
            {mia ? <span className={"chip " + (mia.estado === "reservada" ? "ok" : "azul")}>{mia.estado === "reservada" ? "Confirmada" : "Pre-registrado"}</span>
              : enEspera ? <span className="chip ambar">En espera</span>
              : sinCreditos ? <span className="chip rojo" title="Paga en recepción">Sin créditos — paga para reservar</span>
              : !alcanza ? <span className="chip rojo" title={"Esta clase cuesta " + costo + " créditos y tu paquete con más saldo tiene " + cr.porPaquete}>Te faltan créditos ({costo})</span>
              : lugares <= 0 ? <button className="btn mini sec" onClick={() => reservar(cl)}>Lista de espera</button>
              : <button className="btn mini" onClick={() => reservar(cl)}>Reservar</button>}
          </div>); })}
      </div>

      <CardCalificar cliente={c} />
      <CardCumple cliente={c} />
      <CardEventos cliente={c} />
      <CardAvisos />

      <div className="card"><h2 className="seccion-titulo"><Icono n="credencial" /> Mi credencial</h2>
        <p style={{ fontSize: "var(--t-meta)", color: "var(--gris)", marginBottom: 12 }}>Muestra este código al llegar al estudio y tu asistencia queda registrada con la hora.</p>
        <Credencial cliente={c} px={150} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
          <button className="btn" onClick={() => guardarCredencial(c)}>Guardar imagen</button>
          <span style={{ fontSize: "var(--t-chico)", color: "var(--gris)" }}>Guárdala en tus fotos y funciona aunque no tengas señal en el estudio.</span>
        </div>
      </div>

      <MiComunidad cliente={c} />
      <CardPoliticas />

      {/* LA PÁGINA YA NO TERMINA EN LO QUE PERDIÓ.
          Cerraba con «Faltó» y «Descontada»: lo último que leía cada vez que abría su
          portal era el registro de sus penalizaciones, en un estudio cuyo lema es
          «donde la tensión se convierte en placer». No era una decisión de nadie, era
          el orden en que se escribieron los div. Los tres registros siguen completos
          y a un toque; lo que se fue es la obligación de pasar por ellos. */}
      {(hist.length > 0 || misVentas.length > 0 || cancs.length > 0) && <div className="card"><details>
        <summary style={{ cursor: "pointer", fontFamily: "var(--display)", fontSize: "var(--t-destacado)", fontWeight: 600 }}><Icono n="historial" /> Mis registros</summary>
        {hist.length > 0 && <><h2 className="seccion-titulo" style={{ marginTop: 18 }}><Icono n="historial" /> Mi historial</h2>
          {hist.slice(0, 6).map(({ cl, r }) => <div className="alerta-item" key={r.id}><div className="txt"><b>{q.nombreTipo(t, cl)}</b><span>{fmtFecha(cl.fecha)} {hm(cl.hora)}</span></div>{r.estado === "asistio" ? <span className="chip ok">Asistió</span> : <span className="chip rojo">Faltó</span>}</div>)}</>}
        {misVentas.length > 0 && <><h2 className="seccion-titulo" style={{ marginTop: 18 }}><Icono n="productos" /> Mis compras</h2>
          {misVentas.slice(0, 8).map(v => <div className="alerta-item" key={v.id}><div className="txt"><b>{v.nombre_producto} ×{v.cantidad}</b><span>{fmtFecha(v.fecha)} · {v.metodo}</span></div><b>{fmtDinero(v.monto)}</b></div>)}</>}
        {cancs.length > 0 && <><h2 className="seccion-titulo" style={{ marginTop: 18 }}><Icono n="prohibido" /> Mis clases canceladas</h2>
          <p style={{ fontSize: "var(--t-chico)", color: "var(--gris)", marginBottom: 8 }}>Las clases canceladas se descuentan de tu paquete (política del estudio).</p>
          {cancs.slice(0, 10).map(({ cl, r }) => <div className="alerta-item" key={r.id}><div className="txt"><b>{q.nombreTipo(t, cl)} — {fmtFecha(cl.fecha)} {hm(cl.hora)}</b><span>Cancelaste el {fmtTs(r.cancelada_ts)}{r.cancelada_por === "recepción" ? " (por recepción)" : ""}</span></div><span className="chip gris">Descontada</span></div>)}</>}
      </details></div>}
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
      <h2 className="seccion-titulo"><Icono n="corazon" /> Mi constancia <Beta /></h2>

      <div className="racha-caja" style={{ marginBottom: 18 }}>
        <div>
          <div className={"racha-num" + (r.actual ? "" : " cero")}>{r.actual}</div>
          <div style={{ fontSize: "var(--t-etiqueta)", color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, marginTop: 4 }}>
            {r.actual === 1 ? "semana seguida" : "semanas seguidas"}
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 210, fontSize: "var(--t-meta)", lineHeight: 1.65, color: "var(--gris)" }}>
          {r.actual === 0
            ? <>Tu racha empieza con tu próxima clase. Cuenta una clase por semana, de lunes a domingo.</>
            : r.viva
              ? <>Ya viniste esta semana. {r.mejor > r.actual ? <>Tu mejor racha fue de <b>{r.mejor}</b> semanas.</> : <>Es tu mejor racha hasta ahora.</>}</>
              : <>Todavía no vienes esta semana. <b>Tu racha sigue viva</b> hasta el domingo: reserva una clase y la conservas.</>}
        </div>
      </div>

      <div style={{ fontSize: "var(--t-etiqueta)", color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
        Mis insignias · {ganadas} de {ins.length}
      </div>
      <div className="medallas" style={{ marginBottom: 20 }}>
        {ins.map(i => <Medalla key={i.clave} insignia={i} />)}
      </div>

      <div style={{ fontSize: "var(--t-etiqueta)", color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>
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
/**
 * Los eventos que vienen · Bloque B 13
 *
 * Para esto existe el objeto: antes la invitación salía por WhatsApp y quien
 * no estaba en el grupo no se enteraba. Aquí lo ve cualquiera que entre.
 *
 * Dice si ya está apuntada, porque la pregunta que trae a alguien a esta
 * tarjeta la segunda vez es «¿quedé?». No hay botón para apuntarse: a la lista
 * la arma el estudio, que es decisión de negocio y no un olvido.
 */
function CardEventos({ cliente: c }) {
  const t = useAlmacen();
  const prox = q.eventosProximos(t);
  if (!prox.length) return null;
  return (<div className="card">
    <div className="beta-fila"><Beta /></div>
    <h2 className="seccion-titulo"><Icono n="agenda" /> Lo que viene en el estudio</h2>
    {prox.map(e => {
      const d = q.datosEvento(t, e.id);
      const mia = d.inscritos.find(i => i.cliente_id === c.id);
      return (<div key={e.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--linea)" }}>
        <b style={{ fontSize: "var(--t-cuerpo)" }}>{e.nombre}</b>
        {mia && <span className="chip ok" style={{ marginLeft: 6 }}>{mia.pagado_en ? "Ya quedaste" : "Apartado — falta pagar"}</span>}
        <div style={{ fontSize: "var(--t-chico)", color: "var(--gris)" }}>
          {fmtFecha(e.fecha)}{e.hora ? " · " + hm(e.hora) : ""}{e.lugar ? " · " + e.lugar : ""}
          {Number(e.precio) > 0 ? " · " + fmtDinero(e.precio) : " · sin costo"}
          {d.lleno && !mia && <b style={{ color: "var(--rojo)" }}> · lleno</b>}</div>
        {e.descripcion && <div style={{ fontSize: "var(--t-meta)", marginTop: 2 }}>{e.descripcion}</div>}
      </div>);
    })}
    <p className="pol-nota">Apúntate en recepción. Un evento se paga aparte: no gasta créditos de tu paquete.</p>
  </div>);
}

/**
 * Cómo estuvo la clase · Bloque B 14
 *
 * Pregunta **una clase a la vez**, la más reciente sin calificar, y **no dice
 * cuántas faltan**. En el sandbox ese contador decía «te faltan 31 más», y
 * ahí se vio lo que era: un marcador de culpa. El estudio no necesita que
 * nadie califique treinta clases, necesita una señal; y a quien abre su portal,
 * saber que debe treinta respuestas solo lo hace cerrarlo.
 *
 * El comentario es opcional a propósito. Exigir texto hace que la gente deje
 * de calificar, y una estrella sola ya dice algo.
 *
 * Le dice **quién la va a leer** antes de que escriba. Con cinco o diez
 * personas en una clase, prometer anonimato al estudio sería mentira —se
 * deduce—, y una promesa que no se puede cumplir es peor que la verdad.
 */
function CardCalificar({ cliente: c }) {
  const t = useAlmacen(); const ejecutar = useAccion();
  const [estrellas, setEstrellas] = useState(0);
  const [txt, setTxt] = useState("");
  const pendientes = q.porCalificar(t, c.id);
  const hoy1 = pendientes[0];
  if (!hoy1) return null;
  const { clase: cl, reserva } = hoy1;
  const tipo = q.tipoClase(t, cl.tipo_id);
  const prof = q.profesor(t, cl.profesor_id);
  return (<div className="card">
    <div className="beta-fila"><Beta /></div>
    <h2 className="seccion-titulo"><Icono n="corazon" /> ¿Cómo estuvo tu clase?</h2>
    <p style={{ fontSize: "var(--t-meta)", color: "var(--gris)", marginTop: -4 }}>
      <b>{tipo ? tipo.nombre : "Clase"}</b> del {fmtFecha(cl.fecha)}{prof ? " con " + prof.nombre : ""}
      </p>
    <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
      {[1, 2, 3, 4, 5].map(n => <button key={n} className="btn sec"
        onClick={() => setEstrellas(n)} aria-label={n + " de 5"}
        style={{ fontSize: "var(--t-cifra)", padding: "2px 10px", lineHeight: 1.3,
                 color: n <= estrellas ? "var(--ambar)" : "var(--gris)",
                 borderColor: n <= estrellas ? "var(--ambar)" : undefined }}>★</button>)}
    </div>
    {estrellas > 0 && <>
      {/* Un `placeholder` no es una etiqueta: desaparece en cuanto escribes y hay
          lectores que ni lo anuncian. La etiqueta va escondida porque el texto de
          arriba ya lo explica a la vista, pero el campo tiene que tener nombre. */}
      <label className="sr-solo" htmlFor="cal-comentario">Comentario sobre la clase (opcional)</label>
      <textarea id="cal-comentario" rows={2} value={txt} onChange={e => setTxt(e.target.value)}
        placeholder="Si quieres, cuéntanos por qué (opcional)" />
      <p className="pol-nota">Lo lee el estudio, con tu nombre. Tu instructor ve su promedio, no quién puso qué.</p>
      <button className="btn" onClick={async () => {
        const r = await ejecutar(api.calificarClase, reserva.id, estrellas, txt);
        if (r.ok) { setEstrellas(0); setTxt(""); }
      }}>Enviar</button></>}
  </div>);
}

/**
 * El regalo de cumpleaños · Bloque B 12
 *
 * El cupón y la fecha de nacimiento ya existían; lo que faltaba era que la
 * alumna se enterara **sola**. Antes el único camino era que alguien en
 * recepción viera el aviso de Inicio y se acordara de mandar el WhatsApp, y un
 * regalo que depende de eso no se da la mitad de las veces.
 *
 * Enseña el código, no un botón que lo canjee: el descuento se aplica en la
 * caja, cuando compre algo, y aquí no hay nada que comprar. Prometer un botón
 * que no existe es peor que no decir nada.
 */
function CardCumple({ cliente: c }) {
  const t = useAlmacen();
  const g = q.regaloDeCumple(t, c.id);
  if (!g) return null;
  return (<div className="card" style={{ background: "var(--ambar-bg)" }}>
    <div className="beta-fila"><Beta /></div>
    <b style={{ color: "var(--ambar)", fontSize: "var(--t-destacado)", fontFamily: "var(--display)" }}>
      <Icono n="cumple" /> {g.esHoy ? "¡Feliz cumpleaños!" : "Este mes cumples años"}</b>
    <p style={{ fontSize: "var(--t-meta)", marginTop: 6 }}>
      {g.esHoy ? "Hoy es tu día y " : "El día " + g.dia + " es tu día, y "}
      el estudio te tiene un regalo: <b>{g.dice}</b> en tu próxima compra.</p>
    <p style={{ fontSize: "var(--t-meta)" }}>Di el código <b style={{ letterSpacing: 1 }}>{g.cupon.codigo}</b> en recepción.
      Vale todo tu mes de cumpleaños{g.cupon.hasta ? ", hasta el " + fmtFecha(g.cupon.hasta) : ""}.</p>
  </div>);
}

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
      <h2 className="seccion-titulo" style={{ marginTop: 0 }}><Icono n="candado" /> ¿Quieres salir en el ranking? <Beta /></h2>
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
      <button className="btn txt" onClick={() => setAbierto(a => !a)} style={{ padding: 0, fontSize: "var(--t-meta)" }}>
        <Icono n="candado" t={13} />{" "}
        {modo === "nombre" ? "Sales con tu nombre" : modo === "inicial" ? "Sales como " + q.nombreCorto(c.nombre) : "No sales en el ranking"}
        {" "}· cambiar
      </button>
      {abierto && opciones}
    </div>
  );
}
