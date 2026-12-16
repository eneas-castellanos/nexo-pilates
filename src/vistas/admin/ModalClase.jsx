import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { MapaSala, SelectorLugar } from "./MapaSala.jsx";
import ModalClaseForm from "./ModalClaseForm.jsx";
import { fmtFecha, hm, horaDe, claseYaPaso, waLink, primerNombre, minsPara, enPalabras } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Banderas from "../../ui/Banderas.jsx";
import Beta from "../../ui/Beta.jsx";

/** Detalle de clase: reservas, pase de lista, lista de espera, invitados. */
export default function ModalClase({ claseId }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  const c = t.clases.find(x => x.id === claseId);
  const [selAlumno, setSelAlumno] = useState("");
  const [selInvitado, setSelInvitado] = useState("");
  const [pantalla, setPantalla] = useState(null); // null | {tipo:"lugar", personaId, esInvitado} | {tipo:"mapa"} | {tipo:"cancelar", reserva}

  if (!c) return <><h3>Clase no encontrada</h3><div className="pie"><button className="btn sec" onClick={cerrar}>Cerrar</button></div></>;

  const cfg = q.config(t);
  const res = q.activos(t, claseId), espera = q.esperaDe(t, claseId), hayLugar = res.length < c.capacidad;
  const enClase = cid => res.some(r => r.cliente_id === cid) || espera.some(e => e.cliente_id === cid);
  const disponibles = t.clientes.filter(cl => cl.activo !== false && !enClase(cl.id)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const invDisp = t.invitados.filter(i => !res.some(r => r.invitado_id === i.id)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const ei = q.estadoInstructor(t, c);
  const paso = claseYaPaso(c);
  const tieneSala = !!(c.sala_id && q.sala(t, c.sala_id));
  const tipo = q.nombreTipo(t, c), instructor = q.nombreInstructor(t, c);
  const alumnoSel = selAlumno || (disponibles[0] && disponibles[0].id) || "";
  const invitadoSel = selInvitado || (invDisp[0] && invDisp[0].id) || "";

  const chipInst = c.instructor_checkin
    ? (ei === "ok" ? <span className="chip ok">Clase validada · check-in {horaDe(c.instructor_checkin)}</span> : <span className="chip ambar">Check-in tardío · {horaDe(c.instructor_checkin)} (límite {cfg.min_instructor} min antes)</span>)
    : (ei === "alerta" ? <span className="chip rojo"><Icono n="alerta" /> Sin check-in — debía registrarse {cfg.min_instructor} min antes</span>
      : paso ? <span className="chip gris">Sin check-in</span> : <span className="chip gris">Check-in pendiente ({cfg.min_instructor} min antes)</span>);

  async function preRegistrar() {
    if (!alumnoSel) return;
    if (!hayLugar) return ejecutar(api.anotarEspera, claseId, alumnoSel);
    if (tieneSala) setPantalla({ tipo: "lugar", personaId: alumnoSel, esInvitado: false });
    else ejecutar(api.preRegistrar, claseId, alumnoSel, null);
  }
  async function agendarInvitado() {
    if (!invitadoSel) return;
    const inv = q.invitado(t, invitadoSel);
    if (q.clasesDeInvitado(t, invitadoSel) >= cfg.max_clases_invitado) return alert("Política del estudio: máximo " + cfg.max_clases_invitado + " clases por invitado.\n" + inv.nombre + " ya las usó — ofrécele un paquete (puedes convertirlo en alumno desde Invitados).");
    if (tieneSala) setPantalla({ tipo: "lugar", personaId: invitadoSel, esInvitado: true });
    else ejecutar(api.agendarInvitado, claseId, invitadoSel, null);
  }
  async function elegido(lugar) {
    const r = pantalla.esInvitado ? await ejecutar(api.agendarInvitado, claseId, pantalla.personaId, lugar) : await ejecutar(api.preRegistrar, claseId, pantalla.personaId, lugar);
    if (r.ok) setPantalla(null);
  }
  // Cancelar no es un confirm: el mostrador tiene que poder devolver el
  // crédito aunque el plazo haya pasado, y eso es una decisión, no un «sí».
  function cancelar(r) { setPantalla({ tipo: "cancelar", reserva: r }); }
  async function confirmarCancelacion(r, devolver) {
    const res = await ejecutar(api.cancelarReserva, r.id, "recepción", devolver);
    if (res.ok) setPantalla(null);
  }
  function borrar() {
    if (!confirm("¿Eliminar esta clase? Las clases de paquetes reservadas serán devueltas.")) return;
    ejecutar(api.borrarClase, claseId); cerrar();
  }

  if (pantalla && pantalla.tipo === "lugar") {
    const persona = pantalla.esInvitado ? q.invitado(t, pantalla.personaId) : q.cliente(t, pantalla.personaId);
    return <SelectorLugar clase={c} persona={persona} esInvitado={pantalla.esInvitado} onElegir={elegido} onCancelar={() => setPantalla(null)} />;
  }
  if (pantalla && pantalla.tipo === "cancelar") {
    const r = pantalla.reserva;
    const persona = r.cliente_id ? q.cliente(t, r.cliente_id) : q.invitado(t, r.invitado_id);
    const quien = persona ? persona.nombre : "esta persona";
    /* El plazo sale del plan de ESTA reserva, no del estudio a secas: un plan
       puede heredarlo, no tener ninguno o traer el suyo. Si la pantalla
       siguiera leyendo `config`, propondría un botón y la app haría otra cosa,
       que es exactamente lo que el configurador del reglamento vino a evitar. */
    const plazo = q.plazoCancelacion(t, r);
    const libre = plazo === "libre";
    const faltan = minsPara(c);
    const aTiempo = q.devuelveAlCancelar(t, c, r);
    const conPaquete = q.creditoDevolvible(t, r);
    const costo = q.costoDeClase(t, c);
    const credito = costo + " " + q.unidad(t, costo);
    // El botón primario es lo que dice la política; el otro es la excepción.
    const bt = (clase, devolver, texto) =>
      <button className={clase} onClick={() => confirmarCancelacion(r, devolver)}>{texto}</button>;
    return (<>
      <h3>Cancelar la reserva de {quien}</h3>
      <p style={{ color: "var(--gris)", fontSize: 13.5, lineHeight: 1.55, marginBottom: 10 }}>
        {tipo} · {fmtFecha(c.fecha)} {hm(c.hora)}{faltan > 0 ? " · faltan " + enPalabras(faltan) : " · la clase ya empezó"}
      </p>
      <p style={{ background: "var(--arena-sutil)", border: "1px solid var(--linea)", borderRadius: 10, padding: "11px 13px", fontSize: 13.5, lineHeight: 1.55, marginBottom: 14 }}>
        {!conPaquete
          ? (r.compra_id
            ? "Su paquete es ilimitado: no gastó crédito al reservar, así que no hay nada que devolverle."
            : "Esta reserva no se pagó con un paquete, así que no hay crédito que devolver.")
          : libre
            ? <>Su plan <b>cancela sin plazo</b>: su paquete recupera {credito} sin importar cuándo cancele.</>
            : plazo === 0
              ? <>El estudio <b>no devuelve el crédito al cancelar</b>: no hay plazo configurado. Se cambia en <i>Respaldo → Reglas del estudio</i>.</>
              : aTiempo
                ? <>Cancela <b>dentro del plazo</b> de {enPalabras(plazo)}, así que su paquete recupera {credito}.</>
                : <>Cancela <b>fuera del plazo</b> de {enPalabras(plazo)}, así que pierde {credito}. Si hubo un acuerdo, puedes devolver el crédito de todas formas.</>}
      </p>
      <div className="pie">
        <button className="btn ghost" onClick={() => setPantalla(null)}>Mejor no</button>
        {!conPaquete
          ? bt("btn", false, "Cancelar la reserva")
          : aTiempo
            ? <>{bt("btn sec", false, "No devolver el crédito")}{bt("btn", true, "Devolver el crédito")}</>
            : <>{bt("btn sec", true, "Devolver el crédito")}{bt("btn", false, "No devolver el crédito")}</>}
      </div>
    </>);
  }
  if (pantalla && pantalla.tipo === "mapa") {
    const s = q.sala(t, c.sala_id);
    return <><h3><Icono n="mapa" /> {s.nombre} — {tipo} {hm(c.hora)}</h3>
      <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 12 }}>{fmtFecha(c.fecha)} · {res.length}/{c.capacidad} lugares ocupados</p>
      <MapaSala clase={c} />
      <div className="pie"><button className="btn sec" onClick={() => setPantalla(null)}>← Volver a la clase</button></div></>;
  }

  const chips = r => {
    const vencida = q.preregVencida(t, c, r) && !paso;
    return { prereg: vencida ? <span className="chip rojo"><Icono n="reloj" /> No confirmó (límite {cfg.min_confirma} min antes)</span> : <span className="chip azul">Pre-registro</span>,
      reservada: <span className="chip ok">Confirmada</span>, asistio: <span className="chip ok"><Icono n="palomita" /> Asistió</span>, falta: <span className="chip rojo">Faltó</span> }[r.estado] || r.estado;
  };

  /* Las clases del día, para pasar lista de corrido. En el estudio se pasa
     lista de las 07:00, luego de las 09:00 y luego de las 18:00, y hasta hoy
     eso eran tres viajes de ida y vuelta a la agenda. `abrir()` reemplaza el
     contenido del modal, así que saltar de clase no necesita estado nuevo y
     la pantalla interna (mapa, cancelar) se reinicia sola, que es lo correcto. */
  const delDia = t.clases.filter(x => x.fecha === c.fecha).sort((x, y) => x.hora.localeCompare(y.hora));

  return (
    <>
      <h3>{tipo} — {fmtFecha(c.fecha)} {hm(c.hora)}</h3>
      {delDia.length > 1 && (<div className="beta-fila"><Beta /></div>)}
      {delDia.length > 1 && (
        <div className="tira-dia" role="tablist" aria-label={"Clases del " + fmtFecha(c.fecha)}>
          {delDia.map(x => {
            const esta = x.id === claseId;
            const n = q.activos(t, x.id).length;
            return (
              <button key={x.id} type="button" role="tab" aria-selected={esta}
                className={"tira-clase" + (esta ? " activa" : "") + (claseYaPaso(x) ? " pasada" : "")}
                onClick={() => { if (!esta) abrir(<ModalClase claseId={x.id} />); }}>
                <b>{hm(x.hora)}</b>
                <span>{q.nombreTipo(t, x)}</span>
                <i>{n}/{x.capacidad}</i>
              </button>
            );
          })}
        </div>
      )}
      <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 10 }}><span className="chip gris">{q.nombreCategoria(t, c)} · máx {c.capacidad}</span>{q.usaCreditos(t) && <span className="chip azul"><Icono n="paquetes" /> {q.costoDeClase(t, c)} {q.unidad(t, q.costoDeClase(t, c))} por alumna</span>} Cupo {res.length}/{c.capacidad}{espera.length ? ` · ${espera.length} en espera` : ""} {paso && <>· <b style={{ color: "var(--ambar)" }}>Clase pasada — pasa lista</b></>}</p>
      <div className="alerta-item" style={{ background: "var(--crema)", borderRadius: 10, padding: "10px 12px", borderBottom: "none", marginBottom: 12 }}>
        <div className="alerta-ico" style={{ background: q.colorInst(t, c) + "22" }}><Icono n="instructor" t={15} /></div>
        <div className="txt"><b>{instructor || "Sin instructor"}</b>{chipInst}</div>
        {tieneSala && <button className="btn mini sec" onClick={() => setPantalla({ tipo: "mapa" })}><Icono n="mapa" /> Mapa del salón</button>}
        {!c.instructor_checkin && !paso && <button className="btn mini" onClick={() => ejecutar(api.checkInInstructor, claseId)}>Registrar llegada</button>}
      </div>

      {disponibles.length > 0 && (
        <div className="fila accion">
          <div><label htmlFor="modalc-haylugar-pre-registrar-alu">{hayLugar ? "Pre-registrar alumno" : "Clase llena — anotar en lista de espera"}</label>
            <select id="modalc-haylugar-pre-registrar-alu" value={alumnoSel} onChange={e => setSelAlumno(e.target.value)}>{disponibles.map(d => <option key={d.id} value={d.id}>{d.nombre}{q.compraActiva(t, d.id) ? "" : " — sin paquete"}</option>)}</select></div>
          <button className={"btn" + (hayLugar ? "" : " sec")} onClick={preRegistrar}>{hayLugar ? "Pre-registrar" : "+ Lista de espera"}</button>
        </div>)}
      {hayLugar && invDisp.length > 0 && (
        <div className="fila accion">
          <div><label htmlFor="modalc-agendar-invitado-max-clase"><Icono n="invitados" /> Agendar invitado (máx. {cfg.max_clases_invitado} clases por invitado)</label>
            <select id="modalc-agendar-invitado-max-clase" value={invitadoSel} onChange={e => setSelInvitado(e.target.value)}>{invDisp.map(i => { const n = q.clasesDeInvitado(t, i.id); const al = q.cliente(t, i.alumno_id); return <option key={i.id} value={i.id} disabled={n >= cfg.max_clases_invitado}>{i.nombre} — {n}/{cfg.max_clases_invitado} clases{al ? " · invitado de " + primerNombre(al.nombre) : ""}{n >= cfg.max_clases_invitado ? " (límite)" : ""}</option>; })}</select></div>
          <button className="btn sec" onClick={agendarInvitado}>Agendar invitado</button>
        </div>)}

      <div className="tabla-scroll"><table className="tabla-apilada"><thead><tr><th>Alumno</th><th>Estado</th><th></th></tr></thead><tbody>
        {!res.length && <tr><td colSpan={3} className="vacio">Nadie agendado todavía. Aparta un lugar con «Pre-registrar alumno», aquí arriba.</td></tr>}
        {res.map(r => {
          const per = q.personaDeReserva(t, r); if (!per) return null;
          const inv = r.invitado_id ? per : null; const anf = inv ? q.cliente(t, inv.alumno_id) : null;
          const vencida = q.preregVencida(t, c, r) && !paso;
          return (<tr key={r.id}>
            <td><b>{per.nombre}</b>{inv && <> <span className="chip azul"><Icono n="invitados" /> Invitado de {anf ? primerNombre(anf.nombre) : "—"} · {q.clasesDeInvitado(t, inv.id)}/{cfg.max_clases_invitado}</span></>}{r.lugar && <> <span className="chip gris">Lugar {r.lugar}</span></>}<Banderas reserva={r} clase={c} /></td>
            <td data-col="Estado">{chips(r)}</td>
            <td><div className="acciones">
              {r.estado === "prereg" && <>
                <button className="btn mini" onClick={() => ejecutar(api.confirmarReserva, r.id)}>Confirmar</button>
                {vencida && <button className="btn mini peligro" onClick={() => ejecutar(api.liberarLugar, r.id)}>{espera.length ? "Liberar → espera" : "Liberar lugar"}</button>}
                {paso && <button className="btn mini peligro" onClick={() => ejecutar(api.marcar, r.id, "falta")}>Faltó</button>}
                {!vencida && <button className="btn mini ghost" onClick={() => cancelar(r)}>Cancelar</button>}</>}
              {r.estado === "reservada" && <>
                <button className="btn mini" onClick={() => ejecutar(api.marcar, r.id, "asistio")}>Asistió</button>
                <button className="btn mini peligro" onClick={() => ejecutar(api.marcar, r.id, "falta")}>Faltó</button>
                <button className="btn mini ghost" onClick={() => cancelar(r)}>Cancelar</button></>}
              {(r.estado === "asistio" || r.estado === "falta") && <button className="btn mini sec" onClick={() => ejecutar(api.marcar, r.id, "reservada")}>Deshacer</button>}
            </div></td></tr>);
        })}
      </tbody></table></div>

      {espera.length > 0 && <>
        <h2 className="seccion-titulo" style={{ marginTop: 14 }}><Icono n="reloj" /> Lista de espera</h2>
        {espera.map((e, i) => { const cl = q.cliente(t, e.cliente_id); return cl && (
          <div className="alerta-item" key={e.id}><div className="alerta-ico" style={{ background: "var(--ambar-bg)", fontSize: 13, fontWeight: 800 }}>{i + 1}º</div>
            <div className="txt"><b>{cl.nombre}</b><span>{cl.telefono || ""}</span></div>
            <div className="acciones">{hayLugar && <button className="btn mini" onClick={() => ejecutar(api.subirDeEspera, claseId, e.cliente_id)}>Subir a la clase</button>}
              {cl.telefono && <a className="btn mini sec" target="_blank" rel="noreferrer" href={waLink(cl.telefono, `Hola ${cl.nombre}, ¡se liberó un lugar en la clase de ${tipo} de las ${hm(c.hora)} en Nexo! ¿Lo tomas?`)}>WhatsApp</a>}
              <button aria-label="Quitar de la lista de espera" className="btn mini ghost" onClick={() => ejecutar(api.quitarEspera, claseId, e.cliente_id)}><Icono n="cerrar" t={15} /></button></div></div>); })}
      </>}

      <div className="pie"><button className="btn peligro" onClick={borrar}>Eliminar clase</button><div style={{ flex: 1 }} />
        <button className="btn sec" onClick={() => abrir(<ModalClaseForm claseId={claseId} />)}><Icono n="editar" /> Editar clase</button>
        <button className="btn sec" onClick={cerrar}>Cerrar</button></div>
    </>
  );
}
