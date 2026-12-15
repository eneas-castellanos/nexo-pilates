import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { ModalPago } from "./ModalesCompra.jsx";
import { fmtFecha, fmtDinero, METODOS } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Pagos y cobranza: saldos pendientes e historial de pagos y ventas. */
export default function Pagos({ alertas }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir } = useModal();
  const [tab, setTab] = useState("pendientes");
  const [edit, setEdit] = useState(null); // { id, fecha, monto, metodo }
  const pend = alertas.pagosPend;

  const movs = [
    ...t.pagos.map(p => { const co = t.compras.find(c => c.id === p.compra_id); const cl = co && q.cliente(t, co.cliente_id); return { key: "p" + p.id, fecha: p.fecha, quien: cl ? cl.nombre : "?", concepto: "" + (co ? co.nombre_paquete : "Paquete"), metodo: p.metodo, monto: p.monto, pago: p }; }),
    ...t.ventas.map(v => { const cl = v.cliente_id ? q.cliente(t, v.cliente_id) : null; return { key: "v" + v.id, fecha: v.fecha, quien: cl ? cl.nombre : "Público", concepto: "" + v.nombre_producto + " ×" + v.cantidad, metodo: v.metodo, monto: v.monto, venta: v }; }),
  ].sort((x, y) => (y.fecha + y.key).localeCompare(x.fecha + x.key));

  return (
    <>
      <h1 className="page-title">Pagos y cobranza</h1><div className="page-sub">Saldos pendientes e historial de pagos</div>
      <div className="mini-tabs"><button className={tab === "pendientes" ? "activo" : ""} onClick={() => setTab("pendientes")}>Pendientes ({pend.length})</button>
        <button className={tab === "historial" ? "activo" : ""} onClick={() => setTab("historial")}>Historial</button></div>
      {tab === "pendientes" && <div className="card"><table className="tabla-apilada"><thead><tr><th>Alumno</th><th>Paquete</th><th>Precio</th><th>Pagado</th><th>Saldo</th><th></th></tr></thead><tbody>
        {!pend.length && <tr><td colSpan={6} className="vacio"><Icono n="palomita" t={22} />Nada pendiente por cobrar</td></tr>}
        {pend.map(({ c, saldo }) => { const cl = q.cliente(t, c.cliente_id); return cl && (
          <tr key={c.id}><td className="col-nombre"><b>{cl.nombre}</b></td><td data-col="Paquete">{c.nombre_paquete}<br /><small style={{ color: "var(--gris)" }}>comprado {fmtFecha(c.fecha_compra)}</small></td><td data-col="Precio">{fmtDinero(c.precio)}</td><td data-col="Pagado">{fmtDinero(q.pagadoDe(t, c.id))}</td><td data-col="Saldo"><span className="chip rojo">{fmtDinero(saldo)}</span></td>
            <td><button className="btn mini" onClick={() => abrir(<ModalPago compraId={c.id} />)}>Registrar pago</button></td></tr>); })}
      </tbody></table></div>}
      {tab === "historial" && <div className="card"><table className="tabla-apilada"><thead><tr><th>Fecha</th><th>Cliente</th><th>Concepto</th><th>Método</th><th>Monto</th><th></th></tr></thead><tbody>
        {!movs.length && <tr><td colSpan={6} className="vacio">Sin pagos registrados</td></tr>}
        {movs.slice(0, 100).map(m => edit && m.pago && edit.id === m.pago.id ? (
          <tr key={m.key}><td data-col="Fecha"><input type="date" value={edit.fecha} onChange={e => setEdit({ ...edit, fecha: e.target.value })} /></td><td data-titulo><b>{m.quien}</b></td><td data-col="Concepto">{m.concepto}</td>
            <td data-col="Método"><select value={edit.metodo} onChange={e => setEdit({ ...edit, metodo: e.target.value })}>{METODOS.map(x => <option key={x}>{x}</option>)}</select></td>
            <td data-col="Monto"><input type="number" min={1} value={edit.monto} onChange={e => setEdit({ ...edit, monto: e.target.value })} style={{ maxWidth: 110 }} /></td>
            <td><div className="acciones"><button className="btn mini" onClick={async () => { const r = await ejecutar(api.editarPago, edit.id, edit); if (r.ok) setEdit(null); }}>Guardar</button><button aria-label="Cancelar la edición" className="btn mini ghost" onClick={() => setEdit(null)}><Icono n="cerrar" t={15} /></button></div></td></tr>
        ) : (
          <tr key={m.key}><td data-col="Fecha">{fmtFecha(m.fecha)}</td><td data-titulo><b>{m.quien}</b></td><td data-col="Concepto">{m.concepto}</td><td data-col="Método">{m.metodo}</td><td data-col="Monto">{fmtDinero(m.monto)}</td>
            <td><div className="acciones">
              {m.pago && <><button aria-label="Corregir pago" className="btn mini ghost" title="Corregir pago" onClick={() => setEdit({ id: m.pago.id, fecha: m.pago.fecha, monto: m.pago.monto, metodo: m.pago.metodo })}><Icono n="editar" t={15} /></button>
                <button aria-label="Eliminar pago" className="btn mini ghost" title="Eliminar pago" onClick={() => { if (confirm("¿Eliminar este pago de " + fmtDinero(m.monto) + "? El saldo pendiente del paquete aumentará.")) ejecutar(api.borrarPago, m.pago.id); }}><Icono n="borrar" t={15} /></button></>}
              {m.venta && <button aria-label="Eliminar venta (regresa stock)" className="btn mini ghost" title="Eliminar venta (regresa stock)" onClick={() => { if (confirm("¿Eliminar la venta de " + m.venta.nombre_producto + " ×" + m.venta.cantidad + "? El stock se regresará al inventario.")) ejecutar(api.borrarVenta, m.venta.id); }}><Icono n="borrar" t={15} /></button>}
            </div></td></tr>))}
      </tbody></table></div>}
    </>
  );
}
