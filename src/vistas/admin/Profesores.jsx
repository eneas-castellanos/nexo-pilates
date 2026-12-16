import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import Avatar from "../../ui/Avatar.jsx";
import CampoFoto from "../../ui/CampoFoto.jsx";
import { hoyStr, esCumple } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import ModalInvitar from "../../ui/ModalInvitar.jsx";
import Beta from "../../ui/Beta.jsx";

export default function Profesores() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const mes = hoyStr().slice(0, 7);
  return (<>
    <h1 className="page-title">Profesores</h1><div className="page-sub">El equipo del estudio — sus especialidades salen del Catálogo de clases</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalProfesor />)}>+ Nuevo profesor</button></div>
    <div className="grid grid-2">
      {!t.profesores.length && <div className="card"><div className="vacio">Aún no registras profesores. Da de alta al primero para poder asignarle clases en la agenda.</div></div>}
      {t.profesores.map(p => { const n = t.clases.filter(c => c.profesor_id === p.id && c.fecha.slice(0, 7) === mes).length; const esp = q.especialidadesDe(t, p); return (
        <div className="card" key={p.id}><div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}><Avatar persona={p} px={52} />
          <div style={{ flex: 1 }}><b style={{ fontSize: 16 }}>{p.nombre}</b>
            <div style={{ margin: "4px 0" }}>{esp.length ? esp.map(n2 => <span key={n2} className="chip gris" style={{ marginRight: 4 }}>{n2}</span>) : <span className="chip ambar">Sin especialidades</span>}</div>
            <div style={{ color: "var(--gris)", fontSize: 13 }}>{p.bio || ""}</div>
            <div style={{ color: "var(--gris)", fontSize: 12.5, marginTop: 6 }}>{p.telefono || ""}{p.email ? " · " + p.email : ""} · {n} clase(s) este mes · Código: <b>{p.codigo || "—"}</b>{esCumple(p.fecha_nac) ? " · ¡Hoy cumple!" : ""}</div></div>
          <div className="acciones"><button aria-label="Invitar a la aplicación" className="btn mini sec" title="Invitar a la aplicación" onClick={() => abrir(<ModalInvitar persona={{ rol: "instructor", nombre: p.nombre, email: p.email, telefono: p.telefono, profesor_id: p.id }} />)}><Icono n="candado" t={15} /></button><button aria-label="Editar profesor" className="btn mini ghost" onClick={() => abrir(<ModalProfesor profesorId={p.id} />)}><Icono n="editar" t={15} /></button><button aria-label="Eliminar profesor" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar profesor? Sus clases pasadas no se modifican.")) ejecutar(api.borrarProfesor, p.id); }}><Icono n="borrar" t={15} /></button></div></div></div>); })}
    </div>
  </>);
}

function ModalProfesor({ profesorId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const p = profesorId ? q.profesor(t, profesorId) : null;
  const [d, setD] = useState({ nombre: p?.nombre || "", especialidades: p?.especialidades || [], telefono: p?.telefono || "", email: p?.email || "", fecha_nac: p?.fecha_nac || "", color: p?.color || "#8F6338", bio: p?.bio || "", pago_fijo: p?.pago_fijo || "", pago_clase: p?.pago_clase || "", pago_asistente: p?.pago_asistente || "", pago_pct: p?.pago_pct || "", foto_path: p?.foto_path || null });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  const toggleEsp = id => s("especialidades", d.especialidades.includes(id) ? d.especialidades.filter(x => x !== id) : [...d.especialidades, id]);
  return (<>
    <h3>{p ? "Editar profesor" : "Nuevo profesor"}</h3>
    <div className="fila uno"><div><label htmlFor="profes-nombre">Nombre</label><input id="profes-nombre" value={d.nombre} onChange={e => s("nombre", e.target.value)} /></div></div>
    <div className="fila uno"><div><div className="label-grupo" id="profes-grupo-esp">Especialidades — clases que puede impartir (del catálogo)</div>
      <div className="chk-grid" role="group" aria-labelledby="profes-grupo-esp">{t.categorias.map(cg => <div key={cg.id}><b style={{ fontSize: 12, color: "var(--gris)" }}>{cg.nombre}</b>
        {q.tiposDe(t, cg.id).map(x => <label key={x.id} className="chk-item"><input type="checkbox" checked={d.especialidades.includes(x.id)} onChange={() => toggleEsp(x.id)} /> {x.nombre}</label>)}
        {!q.tiposDe(t, cg.id).length && <div style={{ fontSize: 12, color: "var(--gris)", marginTop: 4 }}>Sin subcategorías</div>}</div>)}</div></div></div>
    <div className="fila uno"><CampoFoto valor={d.foto_path} onChange={v => s("foto_path", v)} /></div>
    <div className="fila"><div><label htmlFor="profes-telefono">Teléfono</label><input id="profes-telefono" value={d.telefono} onChange={e => s("telefono", e.target.value)} /></div><div><label htmlFor="profes-color">Color</label><input id="profes-color" type="color" value={d.color} style={{ height: 42, padding: 4 }} onChange={e => s("color", e.target.value)} /></div></div>
    <div className="fila uno"><div><label htmlFor="profes-correo">Correo</label><input id="profes-correo" type="email" value={d.email} onChange={e => s("email", e.target.value)} placeholder="nombre@correo.mx" />
      <p className="pol-nota">Con esto se le invita a la aplicación: es el nombre de su cuenta. No se publica en el kiosko.</p></div></div>
    <div className="fila"><div><label htmlFor="profes-fecha-de-nacimiento">Fecha de nacimiento</label><input id="profes-fecha-de-nacimiento" type="date" value={d.fecha_nac} onChange={e => s("fecha_nac", e.target.value)} /></div><div><label htmlFor="profes-codigo-de-acceso">Código de acceso</label><input id="profes-codigo-de-acceso" value={p ? p.codigo : "Se genera al guardar"} disabled style={{ background: "var(--arena)" }} /></div></div>
    {/* Los cuatro se SUMAN. Era un selector de dos opciones, y por eso no cabían
        el porcentaje ni el monto por asistente: «fijo más por asistente» no es
        una tercera opción, es la suma de dos. Vacío = ese modelo no aplica. */}
    <div className="fila uno"><div className="beta-fila"><Beta /></div>
      <div className="label-grupo" id="profes-grupo-pago">Cómo se le paga (solo administración) — se suman</div>
      <div className="fila" role="group" aria-labelledby="profes-grupo-pago">
        <div><label htmlFor="profes-fijo-del-mes">Fijo del mes</label><input id="profes-fijo-del-mes" type="number" min={0} value={d.pago_fijo} onChange={e => s("pago_fijo", e.target.value)} placeholder="—" /></div>
        <div><label htmlFor="profes-por-clase-impartida">Por clase impartida</label><input id="profes-por-clase-impartida" type="number" min={0} value={d.pago_clase} onChange={e => s("pago_clase", e.target.value)} placeholder="—" /></div>
      </div>
      <div className="fila">
        <div><label htmlFor="profes-por-asistente">Por asistente</label><input id="profes-por-asistente" type="number" min={0} value={d.pago_asistente} onChange={e => s("pago_asistente", e.target.value)} placeholder="—" /></div>
        <div><label htmlFor="profes-del-ingreso-de-sus-clases">% del ingreso de sus clases</label><input id="profes-del-ingreso-de-sus-clases" type="number" min={0} max={100} value={d.pago_pct} onChange={e => s("pago_pct", e.target.value)} placeholder="—" /></div>
      </div>
      <p className="pol-nota">Déjalos vacíos si no aplican. El pago del mes es la suma de los que llenes, más los bonos que se le pongan en <b>Reportes → Pago al personal</b>.
        {d.pago_asistente && <> El pago por asistente cuenta a quien <b>asistió</b>, no a quien apartó.</>}
        {d.pago_pct && <> El ingreso de una clase se calcula con lo que pagó cada quien por su paquete, repartido entre sus créditos.</>}</p>
      {d.pago_fijo || d.pago_clase || d.pago_asistente || d.pago_pct
        ? <p className="pol-nota"><b>Queda así:</b> {q.esquemaDePago(t, { pago_fijo: d.pago_fijo, pago_clase: d.pago_clase, pago_asistente: d.pago_asistente, pago_pct: d.pago_pct })}</p>
        : null}</div>
    <div className="fila uno"><div><label htmlFor="profes-bio-corta-visible-para-alu">Bio corta (visible para alumnos)</label><textarea id="profes-bio-corta-visible-para-alu" rows={2} value={d.bio} onChange={e => s("bio", e.target.value)} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarProfesor, profesorId || null, d); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}
