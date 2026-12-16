import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import Avatar from "../../ui/Avatar.jsx";
import { fmtFecha, hm } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Invitados: personas que acompañan a un alumno, con tope de clases. Sus visitas son sus reservas. */
export default function Invitados({ irA }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const max = q.config(t).max_clases_invitado;
  const lista = [...t.invitados].sort((a, b) => a.nombre.localeCompare(b.nombre));
  async function convertir(i) {
    if (!confirm("¿Convertir a " + i.nombre + " en alumno? Se creará su registro con código de acceso y podrás venderle un paquete.")) return;
    const r = await ejecutar(api.convertirInvitado, i.id); if (r.ok) irA("clientes", { clienteId: r.id });
  }
  return (<>
    <h1 className="page-title">Invitados</h1><div className="page-sub">Personas que vienen acompañando a un alumno — con control de visitas</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalInvitado />)}>+ Nuevo invitado</button></div>
    <div className="card"><table className="tabla-apilada"><thead><tr><th>Invitado</th><th>Teléfono</th><th>Vinculado a</th><th>Clases</th><th>Última clase</th><th></th></tr></thead><tbody>
      {!lista.length && <tr><td colSpan={6} className="vacio">Sin invitados todavía. Un invitado entra desde el pase de lista de una clase, como acompañante de una alumna.</td></tr>}
      {lista.map(i => { const al = q.cliente(t, i.alumno_id); const vis = t.reservas.filter(r => r.invitado_id === i.id && r.estado !== "cancelada").map(r => t.clases.find(c => c.id === r.clase_id)).filter(Boolean).sort((a, b) => b.fecha.localeCompare(a.fecha)); const n = vis.length; return (
        <tr key={i.id}><td><b>{i.nombre}</b> <span className={"chip " + (n >= max ? "rojo" : "azul")} title={`Clases agendadas (máximo ${max})`}><Icono n="clase" /> {n}/{max} clases</span></td>
          <td data-col="Teléfono">{i.telefono || "—"}</td>
          <td data-col="Vinculado a">{al ? <><Avatar persona={al} px={26} /> <b>{al.nombre}</b></> : <span className="chip gris">Sin vincular</span>}</td>
          <td data-col="Clases"><span className={"chip " + (n >= max ? "ambar" : "azul")}>{n}</span></td>
          <td data-col="Última clase">{n ? fmtFecha(vis[0].fecha) : "—"}</td>
          <td><div className="acciones"><button className="btn mini sec" onClick={() => abrir(<ModalVisitas invitadoId={i.id} />)}>Historial</button>
            {n >= max && <button className="btn mini sec" onClick={() => convertir(i)}>Convertir en alumno</button>}
            <button aria-label="Editar invitado" className="btn mini ghost" onClick={() => abrir(<ModalInvitado invitadoId={i.id} />)}><Icono n="editar" t={15} /></button>
            <button aria-label="Eliminar invitado" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar invitado y su historial de visitas?")) ejecutar(api.borrarInvitado, i.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>); })}
    </tbody></table></div>
    <p style={{ fontSize: 12.5, color: "var(--gris)" }}>Para agendar a un invitado en una clase, ábrela desde la Agenda y usa "Agendar invitado".</p>
  </>);
}

export function ModalInvitado({ invitadoId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const i = invitadoId ? q.invitado(t, invitadoId) : null;
  const [d, setD] = useState({ nombre: i?.nombre || "", telefono: i?.telefono || "", email: i?.email || "", fecha_nac: i?.fecha_nac || "", alumno_id: i?.alumno_id || "", notas: i?.notas || "" });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  return (<>
    <h3>{i ? "Editar invitado" : "Nuevo invitado"}</h3>
    <div className="fila uno"><div><label htmlFor="invita-nombre-completo">Nombre completo</label><input id="invita-nombre-completo" value={d.nombre} onChange={e => s("nombre", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="invita-telefono-whatsapp">Teléfono (WhatsApp)</label><input id="invita-telefono-whatsapp" value={d.telefono} onChange={e => s("telefono", e.target.value)} /></div><div><label htmlFor="invita-email">Email</label><input id="invita-email" value={d.email} onChange={e => s("email", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="invita-fecha-de-nacimiento">Fecha de nacimiento</label><input id="invita-fecha-de-nacimiento" type="date" value={d.fecha_nac} onChange={e => s("fecha_nac", e.target.value)} /></div>
      <div><label htmlFor="invita-alumno-que-lo-invita-vincu">Alumno que lo invita (vínculo)</label><select id="invita-alumno-que-lo-invita-vincu" value={d.alumno_id} onChange={e => s("alumno_id", e.target.value)}><option value="">— Sin vincular —</option>{[...t.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></div></div>
    <div className="fila uno"><div><label htmlFor="invita-notas">Notas</label><textarea id="invita-notas" rows={2} value={d.notas} onChange={e => s("notas", e.target.value)} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarInvitado, invitadoId || null, d); if (r.ok) cerrar(); }}>{i ? "Guardar" : "Registrar invitado"}</button></div>
  </>);
}

function ModalVisitas({ invitadoId }) {
  const t = useAlmacen(); const { cerrar } = useModal();
  const i = q.invitado(t, invitadoId); if (!i) return null;
  const al = q.cliente(t, i.alumno_id);
  const vis = t.reservas.filter(r => r.invitado_id === invitadoId).map(r => ({ r, cl: t.clases.find(c => c.id === r.clase_id) })).filter(x => x.cl).sort((a, b) => b.cl.fecha.localeCompare(a.cl.fecha));
  return (<>
    <h3>Visitas de {i.nombre}</h3>
    <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 12 }}>Vinculado a: <b>{al ? al.nombre : "—"}</b> · Total: <b>{vis.filter(x => x.r.estado !== "cancelada").length}</b> clase(s)</p>
    {!vis.length && <div className="vacio">Sin visitas registradas</div>}
    {vis.map(({ r, cl }) => <div className="alerta-item" key={r.id}><div className="alerta-ico" style={{ background: "var(--azul-bg)" }}><Icono n="invitados" t={15} /></div><div className="txt"><b>{fmtFecha(cl.fecha)} {hm(cl.hora)}</b><span>{q.nombreTipo(t, cl)} · {q.nombreInstructor(t, cl)}</span></div><span className={"chip " + (r.estado === "asistio" ? "ok" : r.estado === "falta" || r.estado === "cancelada" ? "rojo" : "azul")}>{r.estado}</span></div>)}
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cerrar</button></div>
  </>);
}
