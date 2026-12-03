import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { fmtFecha } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

export default function Avisos() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const [pol, setPol] = useState(() => q.config(t).politicas || "");
  const lista = [...t.avisos].sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  return (<>
    <div className="page-title">Avisos y noticias</div><div className="page-sub">Se publican en el portal del alumno y en la vista de catálogo — eventos, masterclass, cambios de horario…</div>
    <div className="card"><div className="seccion-titulo"><Icono n="politicas" /> Políticas del estudio (editables)</div>
      <p style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 10 }}>Este texto aparece en el portal de los alumnos y en el catálogo público. Redáctalo a tu manera: reglas de invitados, cancelaciones, llegadas, vestimenta…</p>
      <textarea rows={9} style={{ lineHeight: 1.6 }} value={pol} onChange={e => setPol(e.target.value)} />
      <div style={{ marginTop: 10 }}><button className="btn" onClick={() => ejecutar(api.guardarConfig, { politicas: pol })}>Guardar políticas</button></div></div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalAviso />)}>+ Publicar aviso</button></div>
    {!lista.length && <div className="card"><div className="vacio">Sin avisos publicados</div></div>}
    {lista.map(n => <div className="card" key={n.id} style={{ opacity: n.activo ? 1 : 0.55 }}><div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}><b style={{ fontSize: 15.5 }}>{n.titulo}</b> {n.activo ? <span className="chip ok">Publicado</span> : <span className="chip gris">Oculto</span>}
        <div style={{ color: "var(--gris)", fontSize: 12.5, margin: "3px 0" }}>{fmtFecha(n.fecha)}</div><div style={{ fontSize: 14 }}>{n.texto}</div></div>
      <div className="acciones"><button className="btn mini sec" onClick={() => ejecutar(api.alternarAviso, n.id)}>{n.activo ? "Ocultar" : "Publicar"}</button>
        <button className="btn mini ghost" onClick={() => abrir(<ModalAviso avisoId={n.id} />)}><Icono n="editar" t={15} /></button><button className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar aviso?")) ejecutar(api.borrarAviso, n.id); }}><Icono n="borrar" t={15} /></button></div></div></div>)}
  </>);
}

function ModalAviso({ avisoId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const n = avisoId ? t.avisos.find(x => x.id === avisoId) : null;
  const [d, setD] = useState({ titulo: n?.titulo || "", texto: n?.texto || "" });
  return (<>
    <h3>{n ? "Editar aviso" : "Publicar aviso"}</h3>
    <div className="fila uno"><div><label>Título</label><input value={d.titulo} placeholder="Masterclass de Reformer este sábado" onChange={e => setD({ ...d, titulo: e.target.value })} /></div></div>
    <div className="fila uno"><div><label>Mensaje</label><textarea rows={3} value={d.texto} onChange={e => setD({ ...d, texto: e.target.value })} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarAviso, avisoId || null, d); if (r.ok) cerrar(); }}>Publicar</button></div>
  </>);
}
