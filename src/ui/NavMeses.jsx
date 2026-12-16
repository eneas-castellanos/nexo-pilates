import { MESES } from "../utiles.js";

export const mesLabel = m => { const [a, me] = m.split("-").map(Number); return MESES[me - 1] + " " + a; };
export const mesSuma = (m, delta) => { const [a, me] = m.split("-").map(Number); const d = new Date(a, me - 1 + delta, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };

/** Navegación por mes: flechas, selector y chips de los meses con actividad. */
export default function NavMeses({ mes, setMes, meses, extra }) {
  return (<>
    <div className="toolbar" style={{ alignItems: "center" }}>
      <button className="btn sec mini" aria-label="Mes anterior" onClick={() => setMes(mesSuma(mes, -1))}>◀</button>
      <input type="month" aria-label="Mes que se muestra" value={mes} style={{ maxWidth: 180 }} onChange={e => e.target.value && setMes(e.target.value)} />
      <button className="btn sec mini" aria-label="Mes siguiente" onClick={() => setMes(mesSuma(mes, 1))}>▶</button>
      <div className="esp" />{extra}
    </div>
    <div className="mini-tabs" style={{ flexWrap: "wrap" }}>{meses.slice(-8).map(m => <button key={m} className={m === mes ? "activo" : ""} onClick={() => setMes(m)}>{mesLabel(m)}</button>)}</div>
  </>);
}
