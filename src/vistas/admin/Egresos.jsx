import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import NavMeses from "../../ui/NavMeses.jsx";
import { hoyStr, fmtFecha, fmtDinero, METODOS, MESES } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import { Stat } from "../../ui/Indice.jsx";
import Beta from "../../ui/Beta.jsx";

export const CAT_EGRESOS = ["Renta", "Luz", "Agua", "Artículos de limpieza", "Papelería", "Nómina", "Mantenimiento", "Servicios", "Otro"];

export default function Egresos() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const [mes, setMes] = useState(hoyStr().slice(0, 7));
  const lista = t.egresos.filter(e => e.fecha.slice(0, 7) === mes).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const total = lista.reduce((s, e) => s + Number(e.monto), 0);
  // Causado contra pagado. La app no está ligada al banco, así que la palomita
  // es la única manera de saber qué salió de verdad de la caja.
  const pagado = lista.reduce((s, e) => s + (e.pagado_en ? Number(e.monto) : 0), 0);
  const porPagar = total - pagado;
  const porCat = {}; lista.forEach(e => { porCat[e.categoria] = (porCat[e.categoria] || 0) + Number(e.monto); });
  const abrirEgreso = id => abrir(<ModalEgreso egresoId={id} alGuardar={m => setMes(m)} />);
  return (<>
    <h1 className="page-title">Egresos</h1><div className="page-sub">Gastos del estudio — renta, servicios, limpieza, papelería…</div>
    <NavMeses mes={mes} setMes={setMes} meses={q.mesesConActividad(t)} extra={<button className="btn" onClick={() => abrirEgreso(null)}>+ Registrar gasto</button>} />
    <div className="grid grid-4" style={{ marginBottom: 18 }}>
      <Stat n={1} tono="warn" num={fmtDinero(total)} lbl={"Egresos de " + MESES[Number(mes.slice(5, 7)) - 1]} />
      <Stat n={2} num={lista.length} lbl="Gastos registrados" />
      <Stat n={3} tono="ok" num={fmtDinero(pagado)} lbl="Ya pagado" beta />
      <Stat n={4} tono={porPagar > 0 ? "warn" : undefined} num={fmtDinero(porPagar)} lbl="Pendiente de pago" beta /></div>
    {Object.keys(porCat).length > 0 && <div className="leyenda" style={{ marginBottom: 14 }}>{Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, m]) => <span key={c} className="chip gris">{c}: {fmtDinero(m)}</span>)}</div>}
    <div className="card"><table className="tabla-apilada"><thead><tr><th>Fecha</th><th>Categoría</th><th>Concepto</th><th>Método</th><th>Monto</th><th>Pagado <Beta /></th><th></th></tr></thead><tbody>
      {!lista.length && <tr><td colSpan={7} className="vacio">Sin gastos este mes. Registra aquí renta, nómina y servicios para que el estado de resultados cuadre.</td></tr>}
      {lista.map(e => <tr key={e.id}><td data-col="Fecha">{fmtFecha(e.fecha)}</td><td data-titulo><b>{e.categoria}</b></td><td data-col="Concepto">{e.concepto || "—"}</td><td data-col="Método">{e.metodo || "—"}</td><td data-col="Monto"><b style={{ color: "var(--rojo)" }}>{fmtDinero(e.monto)}</b></td>
        <td data-col="Pagado"><label className="chk-linea" title={e.pagado_en ? "Pagado el " + fmtFecha(e.pagado_en) : "Todavía no se paga"}>
          <input type="checkbox" checked={!!e.pagado_en} onChange={ev => ejecutar(api.marcarEgresoPagado, e.id, ev.target.checked)} />
          {e.pagado_en ? <span className="chip ok">{fmtFecha(e.pagado_en)}</span> : <span className="chip gris">Por pagar</span>}
        </label></td>
        <td><div className="acciones"><button aria-label="Editar este gasto" className="btn mini ghost" onClick={() => abrirEgreso(e.id)}><Icono n="editar" t={15} /></button><button aria-label="Eliminar este gasto" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar este gasto?")) ejecutar(api.borrarEgreso, e.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>)}
    </tbody></table></div>
  </>);
}

function ModalEgreso({ egresoId, alGuardar }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const e = egresoId ? t.egresos.find(x => x.id === egresoId) : null;
  const [d, setD] = useState({ fecha: e?.fecha || hoyStr(), categoria: e?.categoria || CAT_EGRESOS[0], monto: e?.monto ?? "", metodo: e?.metodo || METODOS[0], concepto: e?.concepto || "" });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  return (<>
    <h3>{e ? "Editar gasto" : "Registrar gasto"}</h3>
    <div className="fila"><div><label htmlFor="egreso-fecha">Fecha</label><input id="egreso-fecha" type="date" value={d.fecha} onChange={ev => s("fecha", ev.target.value)} /></div><div><label htmlFor="egreso-categoria">Categoría</label><select id="egreso-categoria" value={d.categoria} onChange={ev => s("categoria", ev.target.value)}>{CAT_EGRESOS.map(c => <option key={c}>{c}</option>)}</select></div></div>
    <div className="fila"><div><label htmlFor="egreso-monto">Monto</label><input id="egreso-monto" type="number" min={0} placeholder="0.00" value={d.monto} onChange={ev => s("monto", ev.target.value)} /></div><div><label htmlFor="egreso-metodo-de-pago">Método de pago</label><select id="egreso-metodo-de-pago" value={d.metodo} onChange={ev => s("metodo", ev.target.value)}>{METODOS.map(m => <option key={m}>{m}</option>)}</select></div></div>
    <div className="fila uno"><div><label htmlFor="egreso-concepto-nota">Concepto / nota</label><input id="egreso-concepto-nota" value={d.concepto} placeholder="Ej. Renta agosto, recibo CFE…" onChange={ev => s("concepto", ev.target.value)} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarEgreso, egresoId || null, d); if (r.ok) { alGuardar(r.mes); cerrar(); } }}>Guardar</button></div>
  </>);
}
