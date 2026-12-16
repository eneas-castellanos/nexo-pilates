import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { urlDe } from "../../datos/archivos.js";
import { useAccion } from "../../ui/useAccion.js";
import { useToast } from "../../ui/Toast.jsx";
import { fmtDinero, METODOS } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

export function ImgProducto({ p, px = 44 }) {
  const url = urlDe(p && p.foto_path);
  if (url) return <img src={url} alt="" style={{ width: px, height: px, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} />;
  return <span style={{ width: px, height: px, borderRadius: 10, background: "var(--arena)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: Math.round(px * 0.45), flexShrink: 0 }}><Icono n="productos" t={15} /></span>;
}

/** Punto de venta: productos y paquetes al ticket, cupón, cliente y método de pago. */
export default function POS() {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const toast = useToast();
  const [tab, setTab] = useState("productos");
  const [carrito, setCarrito] = useState([]);
  const [metodo, setMetodo] = useState(METODOS[0]);
  const [clienteId, setClienteId] = useState("");
  const [cuponInp, setCuponInp] = useState("");
  const [cupon, setCupon] = useState(null);

  const info = i => (i.tipo === "producto" ? t.productos.find(x => x.id === i.id) : t.paquetes.find(x => x.id === i.id)) || { nombre: "?", precio: 0, stock: 0 };
  const subtotal = carrito.reduce((s, i) => s + Number(info(i).precio) * i.cantidad, 0);
  let desc = 0;
  if (cupon) { const r = q.cuponPorCodigo(t, cupon, clienteId || null); if (r.cu) desc = q.descuentoDe(r.cu, subtotal); }
  const total = subtotal - desc;
  const hayPaquete = carrito.some(i => i.tipo === "paquete");
  const enCarrito = (tipo, id) => carrito.find(i => i.tipo === tipo && i.id === id);

  function agregar(tipo, id) {
    setCarrito(c => { const ex = c.find(i => i.tipo === tipo && i.id === id); return ex ? c.map(i => (i === ex ? { ...i, cantidad: i.cantidad + 1 } : i)) : [...c, { tipo, id, cantidad: 1 }]; });
  }
  function cambiarCant(idx, delta) {
    const i = carrito[idx]; if (!i) return;
    if (i.tipo === "producto" && delta > 0 && i.cantidad + 1 > info(i).stock) return toast("Stock insuficiente");
    setCarrito(c => c.map((x, k) => (k === idx ? { ...x, cantidad: x.cantidad + delta } : x)).filter(x => x.cantidad > 0));
  }
  function aplicarCupon() {
    const r = q.cuponPorCodigo(t, cuponInp, clienteId || null);
    if (r.err) return toast(r.err);
    setCupon(r.cu.codigo); setCuponInp(r.cu.codigo); toast("Cupón " + r.cu.codigo + " aplicado");
  }
  async function cobrar() {
    const r = await ejecutar(api.cobrarPOS, { carrito, cliente_id: clienteId || null, metodo, cupon });
    if (r.ok) { setCarrito([]); setClienteId(""); setCupon(null); setCuponInp(""); }
  }
  const clientes = [...t.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <>
      <h1 className="page-title">Punto de venta</h1><div className="page-sub">Toca un artículo para agregarlo al ticket</div>
      <div className="pos"><div>
        <div className="mini-tabs">{[["productos", "Productos", "productos"], ["paquetes", "Paquetes de clases", "paquetes"]].map(([v, tx, ic]) => <button key={v} className={tab === v ? "activo" : ""} onClick={() => setTab(v)}><Icono n={ic} t={15} /> {tx}</button>)}</div>
        <div className="pos-grid">
          {tab === "productos" && !t.productos.length && <div className="card"><div className="vacio">Agrega productos en el módulo Productos</div></div>}
          {tab === "productos" && t.productos.filter(p => p.activo !== false).map(p => { const ec = enCarrito("producto", p.id); const agotado = p.stock <= (ec ? ec.cantidad : 0); return (
            <div key={p.id} className={"pos-item" + (agotado ? " agotado" : "")} onClick={() => !agotado && agregar("producto", p.id)}>
              <ImgProducto p={p} px={52} /><b>{p.nombre}</b><span className="pos-precio">{fmtDinero(p.precio)}</span>
              <span className="pos-stock">{p.stock <= 0 ? "Agotado" : "Stock: " + p.stock}{ec ? " · " + ec.cantidad + " en el ticket" : ""}</span></div>); })}
          {tab === "paquetes" && t.paquetes.filter(p => p.activo !== false).map(p => { const ec = enCarrito("paquete", p.id); return (
            <div key={p.id} className="pos-item" onClick={() => agregar("paquete", p.id)}>
              <b>{p.nombre}</b><span className="pos-precio">{fmtDinero(p.precio)}</span>
              <span className="pos-stock">{p.clases >= 999 ? "Ilimitado" : p.clases + " " + q.unidad(t, p.clases)} · {p.vigencia_dias} días{ec ? " · " + ec.cantidad + " en el ticket" : ""}</span></div>); })}
        </div>
      </div>
      <div className="pos-ticket card"><h2 className="seccion-titulo"><Icono n="ticket" /> Ticket</h2>
        {!carrito.length && <div className="vacio">Ticket vacío. Toca un producto de la izquierda para agregarlo.</div>}
        {carrito.map((i, idx) => { const inf = info(i); return (
          <div className="pos-linea" key={i.tipo + i.id}><div style={{ flex: 1 }}><b>{inf.nombre}</b><div style={{ fontSize: 12, color: "var(--gris)" }}>{fmtDinero(inf.precio)} c/u</div></div>
            <div className="pos-cant"><button onClick={() => cambiarCant(idx, -1)}>−</button><span>{i.cantidad}</span><button onClick={() => cambiarCant(idx, 1)}>+</button></div>
            <b style={{ minWidth: 64, textAlign: "right" }}>{fmtDinero(Number(inf.precio) * i.cantidad)}</b></div>); })}
        <form style={{ display: "flex", gap: 6, marginTop: 10 }} onSubmit={e => { e.preventDefault(); aplicarCupon(); }}>
          <input aria-label="Código de cupón" placeholder="Código de cupón" value={cuponInp} style={{ textTransform: "uppercase" }} onChange={e => { setCuponInp(e.target.value); if (cupon) setCupon(null); }} />
          <button type="submit" className="btn sec mini">Aplicar</button>
          {cupon && <button aria-label="Quitar el cupón" type="button" className="btn ghost mini" onClick={() => { setCupon(null); setCuponInp(""); }}><Icono n="cerrar" t={15} /></button>}
        </form>
        {desc > 0 && <><div className="pos-total" style={{ paddingBottom: 0 }}><span>Subtotal</span><span>{fmtDinero(subtotal)}</span></div>
          <div className="pos-total" style={{ padding: "4px 0", color: "var(--ok)" }}><span>Cupón {cupon}</span><span>−{fmtDinero(desc)}</span></div></>}
        <div className="pos-total"><span>Total</span><b>{fmtDinero(total)}</b></div>
        <label style={{ marginTop: 10 }}>Cliente {hayPaquete ? "(obligatorio para paquetes)" : "(opcional)"}</label>
        <select aria-label="A quién se le vende" value={clienteId} onChange={e => setClienteId(e.target.value)}><option value="">Venta al público</option>{clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
        <label style={{ marginTop: 12 }}>Método de pago</label>
        <div className="pos-metodos">{METODOS.map(m => <button key={m} className={metodo === m ? "activo" : ""} onClick={() => setMetodo(m)}>{m}</button>)}</div>
        <button className="btn" style={{ width: "100%", marginTop: 14, padding: 13, opacity: carrito.length ? 1 : 0.4 }} disabled={!carrito.length} onClick={cobrar}>Cobrar {fmtDinero(total)}</button>
        {carrito.length > 0 && <button className="btn ghost" style={{ width: "100%", marginTop: 6 }} onClick={() => setCarrito([])}>Vaciar ticket</button>}
      </div></div>
    </>
  );
}
