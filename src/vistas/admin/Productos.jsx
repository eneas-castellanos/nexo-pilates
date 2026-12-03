import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import CampoFoto from "../../ui/CampoFoto.jsx";
import { ImgProducto } from "./POS.jsx";
import { hoyStr, fmtFecha, fmtDinero, METODOS } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

export default function Productos() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const mes = hoyStr().slice(0, 7);
  const ventasMes = t.ventas.filter(v => v.fecha.slice(0, 7) === mes);
  const ult = [...t.ventas].sort((a, b) => (b.fecha + b.creado_en).localeCompare(a.fecha + a.creado_en)).slice(0, 15);
  return (<>
    <div className="page-title">Productos</div><div className="page-sub">Catálogo de venta — ropa, accesorios, bebidas…</div>
    <div className="grid grid-4" style={{ marginBottom: 18 }}>
      <div className="stat ok"><div className="num">{fmtDinero(ventasMes.reduce((s, v) => s + Number(v.monto), 0))}</div><div className="lbl">Ventas este mes</div></div>
      <div className="stat ok"><div className="num">{fmtDinero(ventasMes.reduce((s, v) => s + Number(v.monto) - Number(v.costo_total || 0), 0))}</div><div className="lbl">Utilidad del mes</div></div>
      <div className="stat"><div className="num">{ventasMes.reduce((s, v) => s + v.cantidad, 0)}</div><div className="lbl">Unidades vendidas</div></div>
      <div className={"stat" + (t.productos.some(p => p.stock <= 3) ? " amber" : "")}><div className="num">{t.productos.filter(p => p.stock <= 3).length}</div><div className="lbl">Con stock bajo</div></div>
    </div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalProducto />)}>+ Nuevo producto</button></div>
    <div className="card"><table><thead><tr><th>Producto</th><th>Categoría</th><th>Costo</th><th>Precio venta</th><th>Utilidad/u</th><th>Stock</th><th></th></tr></thead><tbody>
      {!t.productos.length && <tr><td colSpan={7} className="vacio">Sin productos aún</td></tr>}
      {t.productos.map(p => { const ut = Number(p.precio) - Number(p.costo || 0), pct = p.precio > 0 ? Math.round(ut / p.precio * 100) : 0; return (
        <tr key={p.id}><td><div style={{ display: "flex", alignItems: "center", gap: 10 }}><ImgProducto p={p} px={38} /><b>{p.nombre}</b></div></td><td>{p.categoria || "—"}</td><td>{fmtDinero(p.costo || 0)}</td><td>{fmtDinero(p.precio)}</td>
          <td><b style={{ color: ut >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(ut)}</b> <small style={{ color: "var(--gris)" }}>{pct}%</small></td>
          <td>{p.stock <= 0 ? <span className="chip rojo">Agotado</span> : p.stock <= 3 ? <span className="chip ambar">{p.stock}</span> : p.stock}</td>
          <td><div className="acciones"><button className="btn mini" disabled={p.stock <= 0} style={{ opacity: p.stock <= 0 ? 0.4 : 1 }} onClick={() => abrir(<ModalVentaProducto productoId={p.id} />)}>Vender</button>
            <button className="btn mini ghost" onClick={() => abrir(<ModalProducto productoId={p.id} />)}><Icono n="editar" t={15} /></button><button className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar producto del catálogo?")) ejecutar(api.borrarProducto, p.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>); })}
    </tbody></table></div>
    <div className="card"><div className="seccion-titulo"><Icono n="ticket" /> Últimas ventas</div><table><thead><tr><th>Fecha</th><th>Producto</th><th>Cant.</th><th>Alumno</th><th>Método</th><th>Total</th></tr></thead><tbody>
      {!ult.length && <tr><td colSpan={6} className="vacio">Sin ventas registradas</td></tr>}
      {ult.map(v => { const cl = v.cliente_id ? q.cliente(t, v.cliente_id) : null; return <tr key={v.id}><td>{fmtFecha(v.fecha)}</td><td><b>{v.nombre_producto}</b></td><td>{v.cantidad}</td><td>{cl ? cl.nombre : "Público"}</td><td>{v.metodo}</td><td>{fmtDinero(v.monto)}</td></tr>; })}
    </tbody></table></div>
  </>);
}

function ModalProducto({ productoId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const p = productoId ? t.productos.find(x => x.id === productoId) : null;
  const [d, setD] = useState({ nombre: p?.nombre || "", categoria: p?.categoria || "", stock: p?.stock ?? 10, costo: p?.costo ?? 0, precio: p?.precio ?? 0, descripcion: p?.descripcion || "", foto_path: p?.foto_path || null });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  const ut = (parseFloat(d.precio) || 0) - (parseFloat(d.costo) || 0), pct = d.precio > 0 ? Math.round(ut / d.precio * 100) : 0;
  return (<>
    <h3>{p ? "Editar producto" : "Nuevo producto"}</h3>
    <div className="fila uno"><div><label>Nombre</label><input value={d.nombre} placeholder="Calcetas antiderrapantes" onChange={e => s("nombre", e.target.value)} /></div></div>
    <div className="fila uno"><CampoFoto valor={d.foto_path} onChange={v => s("foto_path", v)} /></div>
    <div className="fila"><div><label>Categoría</label><input value={d.categoria} list="catsL" placeholder="Ropa, Bebidas…" onChange={e => s("categoria", e.target.value)} /><datalist id="catsL"><option>Ropa</option><option>Accesorios</option><option>Bebidas</option><option>Suplementos</option></datalist></div>
      <div><label>Stock</label><input type="number" min={0} value={d.stock} onChange={e => s("stock", e.target.value)} /></div></div>
    <div className="fila"><div><label>Costo unitario (lo que te cuesta)</label><input type="number" min={0} value={d.costo} onChange={e => s("costo", e.target.value)} /></div><div><label>Precio unitario de venta</label><input type="number" min={0} value={d.precio} onChange={e => s("precio", e.target.value)} /></div></div>
    <p style={{ fontSize: 13, marginBottom: 12, color: "var(--gris)" }}>{d.precio > 0 && <>Utilidad por unidad: <b style={{ color: ut >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(ut)}</b> (margen {pct}%)</>}</p>
    <div className="fila uno"><div><label>Descripción (visible para alumnos)</label><input value={d.descripcion} onChange={e => s("descripcion", e.target.value)} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarProducto, productoId || null, d); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}

function ModalVentaProducto({ productoId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const p = t.productos.find(x => x.id === productoId);
  const [cant, setCant] = useState(1); const [metodo, setMetodo] = useState(METODOS[0]); const [cli, setCli] = useState("");
  if (!p) return null;
  return (<>
    <h3>Vender — {p.nombre}</h3>
    <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 12 }}>{fmtDinero(p.precio)} c/u · {p.stock} en stock</p>
    <div className="fila"><div><label>Cantidad</label><input type="number" min={1} max={p.stock} value={cant} onChange={e => setCant(e.target.value)} /></div><div><label>Método de pago</label><select value={metodo} onChange={e => setMetodo(e.target.value)}>{METODOS.map(m => <option key={m}>{m}</option>)}</select></div></div>
    <div className="fila uno"><div><label>Alumno (opcional)</label><select value={cli} onChange={e => setCli(e.target.value)}><option value="">Venta al público</option>{[...t.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></div></div>
    <p style={{ fontSize: 15, marginTop: 4 }}>Total: <b style={{ fontFamily: "var(--display)", fontSize: 20 }}>{fmtDinero((parseInt(cant) || 0) * Number(p.precio))}</b></p>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.cobrarPOS, { carrito: [{ tipo: "producto", id: p.id, cantidad: parseInt(cant) || 0 }], cliente_id: cli || null, metodo, cupon: null }); if (r.ok) cerrar(); }}>Registrar venta</button></div>
  </>);
}
