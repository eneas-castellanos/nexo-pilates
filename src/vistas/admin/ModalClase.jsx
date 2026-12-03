import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { MapaSala, SelectorLugar } from "./MapaSala.jsx";
import ModalClaseForm from "./ModalClaseForm.jsx";
import { fmtFecha, hm, horaDe, claseYaPaso, waLink, primerNombre } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Detalle de clase: reservas, pase de lista, lista de espera, invitados. */
export default function ModalClase({ claseId }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  const c = t.clases.find(x => x.id === claseId);
  const [selAlumno, setSelAlumno] = useState("");
  const [selInvitado, setSelInvitado] = useState("");
  const [pantalla, setPantalla] = useState(null); // null | {tipo:"lugar", personaId, esInvitado} | {tipo:"mapa"}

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
  function cancelar(r) {
    if (!confirm("¿Cancelar la reserva? Política del estudio: la clase SE DESCUENTA del paquete del alumno y no se repone.")) return;
    ejecutar(api.cancelarReserva, r.id, "recepción");
  }
  function borrar() {
    if (!confirm("¿Eliminar esta clase? Las clases de paquetes reservadas serán devueltas.")) return;
    ejecutar(api.borrarClase, claseId); cerrar();
  }

  if (pantalla && pantalla.tipo === "lugar") {
    const persona = pantalla.esInvitado ? q.invitado(t, pantalla.personaId) : q.cliente(t, pantalla.personaId);
    return <SelectorLugar clase={c} persona={persona} esInvitado={pantalla.esInvitado} onElegir={elegido} onCancelar={() => setPantalla(null)} />;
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

  return (
    <>
      <h3>{tipo} — {fmtFecha(c.fecha)} {hm(c.hora)}</h3>
      <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 10 }}><span className="chip gris">{q.nombreCategoria(t, c)} · máx {c.capacidad}</span>{q.usaCreditos(t) && <span className="chip azul"><Icono n="paquetes" /> {q.costoDeClase(t, c)} {q.unidad(t, q.costoDeClase(t, c))} por alumna</span>} Cupo {res.length}/{c.capacidad}{espera.length ? ` · ${espera.length} en espera` : ""} {paso && <>· <b style={{ color: "var(--ambar)" }}>Clase pasada — pasa lista</b></>}</p>
      <div className="alerta-item" style={{ background: "var(--crema)", borderRadius: 10, padding: "10px 12px", borderBottom: "none", marginBottom: 12 }}>
        <div className="alerta-ico" style={{ background: q.colorInst(t, c) + "22" }}><Icono n="instructor" t={15} /></div>
        <div className="txt"><b>{instructor || "Sin instructor"}</b>{chipInst}</div>
        {tieneSala && <button className="btn mini sec" onClick={() => setPantalla({ tipo: "mapa" })}><Icono n="mapa" /> Mapa del salón</button>}
        {!c.instructor_checkin && !paso && <button className="btn mini" onClick={() => ejecutar(api.checkInInstructor, claseId)}>Registrar llegada</button>}
      </div>

      {disponibles.length > 0 && (
        <div className="fila" style={{ gridTemplateColumns: "1fr auto", alignItems: "end" }}>
          <div><label>{hayLugar ? "Pre-registrar alumno" : "Clase llena — anotar en lista de espera"}</label>
            <select value={alumnoSel} onChange={e => setSelAlumno(e.target.value)}>{disponibles.map(d => <option key={d.id} value={d.id}>{d.nombre}{q.compraActiva(t, d.id) ? "" : " — sin paquete"}</option>)}</select></div>
          <button className={"btn" + (hayLugar ? "" : " sec")} onClick={preRegistrar}>{hayLugar ? "Pre-registrar" : "+ Lista de espera"}</button>
        </div>)}
      {hayLugar && invDisp.length > 0 && (
        <div className="fila" style={{ gridTemplateColumns: "1fr auto", alignItems: "end" }}>
          <div><label><Icono n="invitados" /> Agendar invitado (máx. {cfg.max_clases_invitado} clases por invitado)</label>
            <select value={invitadoSel} onChange={e => setSelInvitado(e.target.value)}>{invDisp.map(i => { const n = q.clasesDeInvitado(t, i.id); const al = q.cliente(t, i.alumno_id); return <option key={i.id} value={i.id} disabled={n >= cfg.max_clases_invitado}>{i.nombre} — {n}/{cfg.max_clases_invitado} clases{al ? " · invitado de " + primerNombre(al.nombre) : ""}{n >= cfg.max_clases_invitado ? " (límite)" : ""}</option>; })}</select></div>
          <button className="btn sec" onClick={agendarInvitado}>Agendar invitado</button>
        </div>)}

      <table><thead><tr><th>Alumno</th><th>Estado</th><th></th></tr></thead><tbody>
        {!res.length && <tr><td colSpan={3} className="vacio">Nadie agendado aún</td></tr>}
        {res.map(r => {
          const per = q.personaDeReserva(t, r); if (!per) return null;
          const inv = r.invitado_id ? per : null; const anf = inv ? q.cliente(t, inv.alumno_id) : null;
          const vencida = q.preregVencida(t, c, r) && !paso;
          return (<tr key={r.id}>
            <td><b>{per.nombre}</b>{inv && <> <span className="chip azul"><Icono n="invitados" /> Invitado de {anf ? primerNombre(anf.nombre) : "—"} · {q.clasesDeInvitado(t, inv.id)}/{cfg.max_clases_invitado}</span></>}{r.lugar && <> <span className="chip gris">Lugar {r.lugar}</span></>}</td>
            <td>{chips(r)}</td>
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
      </tbody></table>

      {espera.length > 0 && <>
        <div className="seccion-titulo" style={{ marginTop: 14 }}><Icono n="reloj" /> Lista de espera</div>
        {espera.map((e, i) => { const cl = q.cliente(t, e.cliente_id); return cl && (
          <div className="alerta-item" key={e.id}><div className="alerta-ico" style={{ background: "var(--ambar-bg)", fontSize: 13, fontWeight: 800 }}>{i + 1}º</div>
            <div className="txt"><b>{cl.nombre}</b><span>{cl.telefono || ""}</span></div>
            <div className="acciones">{hayLugar && <button className="btn mini" onClick={() => ejecutar(api.subirDeEspera, claseId, e.cliente_id)}>Subir a la clase</button>}
              {cl.telefono && <a className="btn mini sec" target="_blank" rel="noreferrer" href={waLink(cl.telefono, `Hola ${cl.nombre}, ¡se liberó un lugar en la clase de ${tipo} de las ${hm(c.hora)} en Nexo! ¿Lo tomas?`)}>WhatsApp</a>}
              <button className="btn mini ghost" onClick={() => ejecutar(api.quitarEspera, claseId, e.cliente_id)}><Icono n="cerrar" t={15} /></button></div></div>); })}
      </>}

      <div className="pie"><button className="btn peligro" onClick={borrar}>Eliminar clase</button><div style={{ flex: 1 }} />
        <button className="btn sec" onClick={() => abrir(<ModalClaseForm claseId={claseId} />)}><Icono n="editar" /> Editar clase</button>
        <button className="btn sec" onClick={cerrar}>Cerrar</button></div>
    </>
  );
}
