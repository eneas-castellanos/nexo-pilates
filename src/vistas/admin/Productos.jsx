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
import { Stat } from "../../ui/Indice.jsx";
import Beta from "../../ui/Beta.jsx";

export default function Productos() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const mes = hoyStr().slice(0, 7);
  const ventasMes = t.ventas.filter(v => v.fecha.slice(0, 7) === mes);
  const ult = [...t.ventas].sort((a, b) => (b.fecha + b.creado_en).localeCompare(a.fecha + a.creado_en)).slice(0, 15);
  const merc = q.comprasMercanciaMes(t, mes);
  const entradas = [...t.compras_producto].sort((a, b) => (b.fecha + b.creado_en).localeCompare(a.fecha + a.creado_en)).slice(0, 15);
  return (<>
    <h1 className="page-title">Productos</h1><div className="page-sub">Catálogo de venta — ropa, accesorios, bebidas…</div>
    <div className="grid grid-4" style={{ marginBottom: 18 }}>
      <Stat n={1} tono="ok" num={fmtDinero(ventasMes.reduce((s, v) => s + Number(v.monto), 0))} lbl="Ventas este mes" />
      <Stat n={2} tono="ok" num={fmtDinero(ventasMes.reduce((s, v) => s + Number(v.monto) - Number(v.costo_total || 0), 0))} lbl="Utilidad del mes" />
      <Stat n={3} num={ventasMes.reduce((s, v) => s + v.cantidad, 0)} lbl="Unidades vendidas" />
      <Stat n={4} tono={t.productos.some(p => p.stock <= 3) ? "amber" : undefined} num={t.productos.filter(p => p.stock <= 3).length} lbl="Con stock bajo" />
    </div>
    <div className="grid grid-4" style={{ marginBottom: 18 }}>
      <Stat n={5} num={fmtDinero(q.valorInventario(t))} lbl="Valor del inventario" beta title="Lo que vale la mercancía parada: existencias por su costo" />
      <Stat n={6} num={fmtDinero(merc.total)} lbl="Comprado este mes" beta />
      <Stat n={7} tono={merc.porPagar > 0 ? "warn" : "ok"} num={fmtDinero(merc.porPagar)} lbl="Por pagar a proveedores" beta />
    </div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalProducto />)}>+ Nuevo producto</button></div>
    <div className="card"><table className="tabla-apilada"><thead><tr><th>Producto</th><th>Categoría</th><th>Costo <Beta /></th><th>Precio venta</th><th>Utilidad/u</th><th>Stock</th><th></th></tr></thead><tbody>
      {!t.productos.length && <tr><td colSpan={7} className="vacio">Sin productos todavía. Agrega el primero para poder venderlo en el punto de venta y llevar su existencia.</td></tr>}
      {t.productos.map(p => { const ut = Number(p.precio) - Number(p.costo || 0), pct = p.precio > 0 ? Math.round(ut / p.precio * 100) : 0; return (
        <tr key={p.id}><td><div style={{ display: "flex", alignItems: "center", gap: 10 }}><ImgProducto p={p} px={38} /><b>{p.nombre}</b></div></td><td data-col="Categoría">{p.categoria || "—"}</td><td data-col="Costo">{(() => { const n = q.entradasDe(t, p.id).length; return <span title={n ? "Promedio ponderado de " + n + (n === 1 ? " entrada" : " entradas") : "Capturado a mano: este producto no tiene entradas registradas"}>
            {fmtDinero(p.costo || 0)} {n ? <small style={{ color: "var(--gris)" }}>· {n}</small> : <small style={{ color: "var(--ambar)" }}>· a mano</small>}</span>; })()}</td><td data-col="Precio">{fmtDinero(p.precio)}</td>
          <td data-col="Utilidad/u"><b style={{ color: ut >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(ut)}</b> <small style={{ color: "var(--gris)" }}>{pct}%</small></td>
          <td data-col="Stock">{p.stock <= 0 ? <span className="chip rojo">Agotado</span> : p.stock <= 3 ? <span className="chip ambar">{p.stock}</span> : p.stock}</td>
          <td><div className="acciones"><button className="btn mini" disabled={p.stock <= 0} style={{ opacity: p.stock <= 0 ? 0.4 : 1 }} onClick={() => abrir(<ModalVentaProducto productoId={p.id} />)}>Vender</button>
            <button className="btn mini sec" onClick={() => abrir(<ModalEntrada productoId={p.id} />)}>Entrada</button>
            <button aria-label="Editar producto" className="btn mini ghost" onClick={() => abrir(<ModalProducto productoId={p.id} />)}><Icono n="editar" t={15} /></button><button aria-label="Eliminar producto" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar producto del catálogo?")) ejecutar(api.borrarProducto, p.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>); })}
    </tbody></table></div>
    <div className="card"><h2 className="seccion-titulo"><Icono n="importar" /> Entradas de mercancía <Beta /></h2>
      <p style={{ fontSize: 12, color: "var(--gris)", margin: "0 0 10px" }}>Lo que se le compra al proveedor. Sube las existencias y de aquí sale el costo de cada producto.
        <b> No es un gasto</b>: comprar mercancía cambia dinero por inventario, y el gasto nace al venderla. Por eso no aparece en egresos ni en la utilidad del P&amp;L.</p>
      <table className="tabla-apilada"><thead><tr><th>Fecha</th><th>Producto</th><th>Cant.</th><th>Costo/u</th><th>Total</th><th>Proveedor</th><th>Pagado</th><th></th></tr></thead><tbody>
      {!entradas.length && <tr><td colSpan={8} className="vacio">Sin entradas de mercancía. Registra una cuando compres producto: con eso el costo promedio se calcula solo y el inventario cuadra.</td></tr>}
      {entradas.map(c => { const pr = t.productos.find(x => x.id === c.producto_id); return <tr key={c.id}><td data-col="Fecha">{fmtFecha(c.fecha)}</td><td data-titulo><b>{pr ? pr.nombre : "(producto eliminado)"}</b></td><td data-col="Cant.">{c.cantidad}</td><td data-col="Costo/u">{fmtDinero(c.costo_unitario)}</td>
        <td data-col="Total"><b>{fmtDinero(c.cantidad * c.costo_unitario)}</b></td><td data-col="Proveedor">{c.proveedor || "—"}</td>
        <td data-col="Pagado"><label className="chk-linea" title={c.pagado_en ? "Pagado el " + fmtFecha(c.pagado_en) : "Todavía se le debe al proveedor"}>
          <input type="checkbox" checked={!!c.pagado_en} onChange={ev => ejecutar(api.marcarCompraPagada, c.id, ev.target.checked)} />
          {c.pagado_en ? <span className="chip ok">{fmtFecha(c.pagado_en)}</span> : <span className="chip ambar">Por pagar</span>}</label></td>
        <td><button aria-label="Eliminar esta entrada" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar esta entrada? Se recalculan existencias y costo.")) ejecutar(api.borrarCompraProducto, c.id); }}><Icono n="borrar" t={15} /></button></td></tr>; })}
      </tbody></table></div>
    <div className="card"><h2 className="seccion-titulo"><Icono n="ticket" /> Últimas ventas</h2><table className="tabla-apilada"><thead><tr><th>Fecha</th><th>Producto</th><th>Cant.</th><th>Alumno</th><th>Método</th><th>Total</th></tr></thead><tbody>
      {!ult.length && <tr><td colSpan={6} className="vacio">Sin ventas registradas</td></tr>}
      {ult.map(v => { const cl = v.cliente_id ? q.cliente(t, v.cliente_id) : null; return <tr key={v.id}><td data-col="Fecha">{fmtFecha(v.fecha)}</td><td data-titulo><b>{v.nombre_producto}</b></td><td data-col="Cant.">{v.cantidad}</td><td data-col="Alumno">{cl ? cl.nombre : "Público"}</td><td data-col="Método">{v.metodo}</td><td data-col="Total">{fmtDinero(v.monto)}</td></tr>; })}
    </tbody></table></div>
  </>);
}

function ModalEntrada({ productoId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const p = t.productos.find(x => x.id === productoId);
  const ultima = q.entradasDe(t, productoId)[0];
  // El costo y el proveedor se proponen de la última entrada: casi siempre se
  // le vuelve a comprar al mismo, al mismo precio.
  const [d, setD] = useState({ cantidad: "", costo_unitario: ultima ? String(ultima.costo_unitario) : String(p?.costo || ""),
    fecha: hoyStr(), proveedor: ultima?.proveedor || "", nota: "", pagado: true });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  const total = (parseInt(d.cantidad) || 0) * (parseFloat(d.costo_unitario) || 0);
  return (<>
    <h3>Entrada de mercancía — {p?.nombre}</h3>
    <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: -6 }}>Existencias actuales: <b>{p?.stock ?? 0}</b> · costo actual <b>{fmtDinero(p?.costo || 0)}</b></p>
    <div className="fila"><div><label htmlFor="produc-cantidad">Cantidad</label><input id="produc-cantidad" type="number" min={1} value={d.cantidad} onChange={e => s("cantidad", e.target.value)} /></div>
      <div><label htmlFor="produc-costo-unitario">Costo unitario</label><input id="produc-costo-unitario" type="number" min={0} step="0.01" value={d.costo_unitario} onChange={e => s("costo_unitario", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="produc-fecha">Fecha</label><input id="produc-fecha" type="date" value={d.fecha} onChange={e => s("fecha", e.target.value)} /></div>
      <div><label htmlFor="produc-proveedor">Proveedor</label><input id="produc-proveedor" value={d.proveedor} placeholder="Ej. Distribuidora…" onChange={e => s("proveedor", e.target.value)} /></div></div>
    <div className="fila uno"><div><label htmlFor="produc-nota">Nota</label><input id="produc-nota" value={d.nota} placeholder="Opcional" onChange={e => s("nota", e.target.value)} /></div></div>
    <label className="chk-item"><input type="checkbox" checked={d.pagado} onChange={e => s("pagado", e.target.checked)} /> Ya se le pagó al proveedor</label>
    {total > 0 && <p style={{ marginTop: 10, fontSize: 13 }}>Total de la entrada: <b>{fmtDinero(total)}</b> · las existencias quedarían en <b>{(p?.stock ?? 0) + (parseInt(d.cantidad) || 0)}</b></p>}
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button>
      <button className="btn" onClick={async () => { const r = await ejecutar(api.registrarCompraProducto, productoId, d); if (r.ok) cerrar(); }}>Registrar entrada</button></div>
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
    <div className="fila uno"><div><label htmlFor="produc-nombre">Nombre</label><input id="produc-nombre" value={d.nombre} placeholder="Calcetas antiderrapantes" onChange={e => s("nombre", e.target.value)} /></div></div>
    <div className="fila uno"><CampoFoto valor={d.foto_path} onChange={v => s("foto_path", v)} /></div>
    <div className="fila"><div><label htmlFor="produc-categoria">Categoría</label><input id="produc-categoria" value={d.categoria} list="catsL" placeholder="Ropa, Bebidas…" onChange={e => s("categoria", e.target.value)} /><datalist id="catsL"><option>Ropa</option><option>Accesorios</option><option>Bebidas</option><option>Suplementos</option></datalist></div>
      <div><label htmlFor="produc-stock">Stock</label><input id="produc-stock" type="number" min={0} value={d.stock} onChange={e => s("stock", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="produc-costo-unitario-lo-que-te-c">Costo unitario (lo que te cuesta)</label><input id="produc-costo-unitario-lo-que-te-c" type="number" min={0} value={d.costo} onChange={e => s("costo", e.target.value)} /></div><div><label htmlFor="produc-precio-unitario-de-venta">Precio unitario de venta</label><input id="produc-precio-unitario-de-venta" type="number" min={0} value={d.precio} onChange={e => s("precio", e.target.value)} /></div></div>
    <p style={{ fontSize: 13, marginBottom: 12, color: "var(--gris)" }}>{d.precio > 0 && <>Utilidad por unidad: <b style={{ color: ut >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(ut)}</b> (margen {pct}%)</>}</p>
    <div className="fila uno"><div><label htmlFor="produc-descripcion-visible-para-a">Descripción (visible para alumnos)</label><input id="produc-descripcion-visible-para-a" value={d.descripcion} onChange={e => s("descripcion", e.target.value)} /></div></div>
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
    <div className="fila"><div><label htmlFor="produc-cantidad-2">Cantidad</label><input id="produc-cantidad-2" type="number" min={1} max={p.stock} value={cant} onChange={e => setCant(e.target.value)} /></div><div><label htmlFor="produc-metodo-de-pago">Método de pago</label><select id="produc-metodo-de-pago" value={metodo} onChange={e => setMetodo(e.target.value)}>{METODOS.map(m => <option key={m}>{m}</option>)}</select></div></div>
    <div className="fila uno"><div><label htmlFor="produc-alumno-opcional">Alumno (opcional)</label><select id="produc-alumno-opcional" value={cli} onChange={e => setCli(e.target.value)}><option value="">Venta al público</option>{[...t.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></div></div>
    <p style={{ fontSize: 15, marginTop: 4 }}>Total: <b style={{ fontFamily: "var(--display)", fontSize: 20 }}>{fmtDinero((parseInt(cant) || 0) * Number(p.precio))}</b></p>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.cobrarPOS, { carrito: [{ tipo: "producto", id: p.id, cantidad: parseInt(cant) || 0 }], cliente_id: cli || null, metodo, cupon: null }); if (r.ok) cerrar(); }}>Registrar venta</button></div>
  </>);
}
