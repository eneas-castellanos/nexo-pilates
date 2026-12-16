import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import ModalPerfil from "./ModalPerfil.jsx";
import { hoyStr, fmtFecha, fmtDinero, METODOS } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Venta de paquete a un alumno, con inicio de vigencia, cupón y pago inicial. */
export default function ModalVenta({ clienteId }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  const c = q.cliente(t, clienteId);
  const actual = q.compraActiva(t, clienteId);
  const paquetes = t.paquetes.filter(p => p.activo !== false);
  const [f, setF] = useState({ paquete_id: (paquetes[0] || {}).id || "", tipoInicio: actual ? "alUso" : "hoy", fechaInicio: hoyStr(), cupon: "", pagoInicial: 0, metodo: METODOS[0] });
  const [cuponInfo, setCuponInfo] = useState(null);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  if (!c) return null;
  const p = paquetes.find(x => x.id === f.paquete_id);
  /* La regla de inicio del plan. La fecha fija manda: el selector se bloquea y
     dice por qué, en vez de aceptar algo que `venderPaquete` va a ignorar. */
  const regla = q.inicioDelPlan(t, f.paquete_id);
  const inicioEfectivo = regla.manda ? regla.modo : f.tipoInicio;
  const restantes = actual ? (actual.clases_total >= 999 ? "∞" : actual.clases_total - actual.clases_usadas) : 0;

  function previsualizar() {
    if (!f.cupon.trim()) { setCuponInfo(null); return; }
    const r = q.cuponPorCodigo(t, f.cupon, clienteId);
    if (r.err) { setCuponInfo({ err: r.err }); return; }
    const desc = q.descuentoDe(r.cu, Number(p.precio));
    setCuponInfo({ codigo: r.cu.codigo, desc, final: Number(p.precio) - desc });
  }
  async function vender() {
    const r = await ejecutar(api.venderPaquete, { cliente_id: clienteId, ...f });
    if (r.ok) abrir(<ModalPerfil clienteId={clienteId} />);
  }

  return (
    <>
      <h3>Vender paquete a {c.nombre}</h3>
      {actual && <p style={{ fontSize: 12.5, background: "var(--azul-bg)", borderRadius: 8, padding: "8px 10px", marginBottom: 12 }}><Icono n="info" /> Aún tiene <b>{restantes} {q.unidad(t, Number(restantes) || 2)}</b> {q.esPendiente(actual) ? "pendientes de activar" : "vigentes hasta " + fmtFecha(actual.fecha_vence)} de su {actual.nombre_paquete}. Sugerencia: vende el nuevo con inicio <b>"Al primer uso"</b> para que su vigencia no corra en vano.</p>}
      <div className="fila">
        <div><label htmlFor="modalv-paquete">Paquete</label><select id="modalv-paquete" value={f.paquete_id} onChange={e => {
          const id = e.target.value;
          // Un plan que arranca con el primer uso lo propone solo, para que
          // quien cobra no tenga que acordarse de cada plan.
          const r = q.inicioDelPlan(t, id);
          setF(x => ({ ...x, paquete_id: id, ...(r.modo && !r.manda ? { tipoInicio: r.modo } : {}) }));
          setCuponInfo(null);
        }}>{paquetes.map(x => <option key={x.id} value={x.id}>{x.nombre} — {fmtDinero(x.precio)}</option>)}</select></div>
        <div><label htmlFor="modalv-inicio-de-vigencia">Inicio de vigencia</label><select id="modalv-inicio-de-vigencia" value={inicioEfectivo} disabled={regla.manda} onChange={e => set("tipoInicio", e.target.value)}>
          <option value="alUso">Al primer uso (recomendado si tiene clases)</option><option value="hoy">Hoy</option><option value="fecha">Fecha específica…</option></select></div>
      </div>
      {regla.manda && <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: -6, marginBottom: 12 }}>
        <Icono n="info" /> {regla.nombre} <b>empieza el {fmtFecha(regla.fecha)} para todos</b>, compre quien compre y cuando compre. Se cambia en <i>Ventas → Paquetes</i>.</p>}
      {!regla.manda && f.tipoInicio === "fecha" && <div className="fila uno"><div><label htmlFor="modalv-fecha-de-inicio">Fecha de inicio</label><input id="modalv-fecha-de-inicio" type="date" value={f.fechaInicio} onChange={e => set("fechaInicio", e.target.value)} /></div></div>}
      <div className="fila"><div><label htmlFor="modalv-cupon-de-descuento-opciona">Cupón de descuento (opcional)</label><input id="modalv-cupon-de-descuento-opciona" value={f.cupon} style={{ textTransform: "uppercase" }} placeholder="Ej. NEXO100" onChange={e => { set("cupon", e.target.value); setCuponInfo(null); }} /></div>
        <div style={{ display: "flex", alignItems: "flex-end" }}><button type="button" className="btn sec" onClick={previsualizar}>Aplicar cupón</button></div></div>
      <div style={{ fontSize: 13, marginBottom: 10 }}>{cuponInfo && (cuponInfo.err ? <span className="chip rojo"><Icono n="prohibido" /> {cuponInfo.err}</span> : <><span className="chip ok"><Icono n="palomita" /> {cuponInfo.codigo}: −{fmtDinero(cuponInfo.desc)}</span> Precio final: <b>{fmtDinero(cuponInfo.final)}</b></>)}</div>
      <div className="fila"><div><label htmlFor="modalv-pago-inicial">Pago inicial</label><input id="modalv-pago-inicial" type="number" min={0} value={f.pagoInicial} onChange={e => set("pagoInicial", e.target.value)} /></div>
        <div><label htmlFor="modalv-metodo">Método</label><select id="modalv-metodo" value={f.metodo} onChange={e => set("metodo", e.target.value)}>{METODOS.map(m => <option key={m}>{m}</option>)}</select></div></div>
      <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={vender}>Registrar venta</button></div>
    </>
  );
}
