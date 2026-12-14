import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { fmtDinero } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Beta from "../../ui/Beta.jsx";

export default function Paquetes() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  return (<>
    <div className="page-title">Catálogo de paquetes</div><div className="page-sub">Define los paquetes que vendes en el estudio{q.usaCreditos(t) ? " · se venden en créditos, y cada tipo de clase cuesta los suyos (Catálogo de clases)" : ""}</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalPaquete />)}>+ Nuevo paquete</button></div>
    <div className="card"><table><thead><tr><th>Nombre</th><th>{q.usaCreditos(t) ? "Créditos" : "# Clases"}</th><th>Precio</th><th>Vigencia</th><th>Congelamiento</th><th></th></tr></thead><tbody>
      {t.paquetes.map(p => <tr key={p.id}><td><b>{p.nombre}</b></td><td>{p.clases >= 999 ? "Ilimitado" : p.clases}</td><td>{fmtDinero(p.precio)}</td><td>{p.vigencia_dias} días</td><td>{p.congelamiento_dias ? <><Icono n="congelar" t={13} /> {p.congelamiento_dias} día(s)</> : "—"}</td>
        <td><div className="acciones"><button className="btn mini ghost" onClick={() => abrir(<ModalPaquete paqueteId={p.id} />)}><Icono n="editar" t={15} /></button><button className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar este paquete del catálogo? Las ventas ya hechas no se afectan.")) ejecutar(api.borrarPaquete, p.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>)}
    </tbody></table></div>
  </>);
}

function ModalPaquete({ paqueteId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const p = paqueteId ? t.paquetes.find(x => x.id === paqueteId) : null;
  const [d, setD] = useState({ nombre: p?.nombre || "", clases: p?.clases ?? 8, tipo: p?.tipo || "paquete", precio: p?.precio ?? 0, vigencia_dias: p?.vigencia_dias ?? 30, congelamiento_dias: p?.congelamiento_dias ?? 0 });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  return (<>
    <h3>{p ? "Editar paquete" : "Nuevo paquete"}</h3>
    <div className="fila uno"><div><label>Nombre</label><input value={d.nombre} placeholder="Paquete 8 clases" onChange={e => s("nombre", e.target.value)} /></div></div>
    <div className="fila"><div><label>{q.usaCreditos(t) ? "Créditos del paquete" : "# de clases"} (999 = ilimitado)</label><input type="number" min={1} value={d.clases} onChange={e => s("clases", e.target.value)} /></div><div><label>Precio</label><input type="number" min={0} value={d.precio} onChange={e => s("precio", e.target.value)} /></div></div>
    <div className="fila uno"><div><label>Qué clase de plan es <Beta /></label>
      <select value={Number(d.clases) >= 999 ? "ilimitado" : d.tipo} disabled={Number(d.clases) >= 999} onChange={e => s("tipo", e.target.value)}>
        <option value="paquete">Paquete de clases — se acaba y se vuelve a comprar</option>
        <option value="ilimitado">Ilimitado — todas las que quiera mientras dure</option>
        <option value="suscripcion">Suscripción — se cobra cada mes</option>
        <option value="prueba">Clase de prueba — para quien viene a conocer</option>
      </select>
      <p style={{ fontSize: 12, color: "var(--gris)", marginTop: 5 }}>
        {Number(d.clases) >= 999
          ? "Con 999 o más créditos el plan es ilimitado, lo diga lo que diga este campo."
          : d.tipo === "suscripcion"
            ? "El cobro automático todavía no existe: esto le avisa a recepción que toca volver a cobrar."
            : "Sirve para medir: cuántas pruebas se vuelven alumnas, cuántos pasan de paquete a ilimitado."}
      </p>
    </div></div>
    <div className="fila"><div><label>Vigencia (días)</label><input type="number" min={1} value={d.vigencia_dias} onChange={e => s("vigencia_dias", e.target.value)} /></div><div><label>Congelamiento (días permitidos)</label><input type="number" min={0} value={d.congelamiento_dias} onChange={e => s("congelamiento_dias", e.target.value)} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarPaquete, paqueteId || null, d); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}
