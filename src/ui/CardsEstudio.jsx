import { useAlmacen } from "../datos/almacen.js";
import * as q from "../datos/consultas.js";
import { fmtFecha } from "../utiles.js";
import Icono from "./Icono.jsx";

/** Avisos activos del estudio (visibles para todos los roles). */
export function CardAvisos() {
  const t = useAlmacen(); const av = q.avisosActivos(t);
  if (!av.length) return null;
  return (<div className="card"><div className="seccion-titulo"><Icono n="avisos" /> Avisos del estudio</div>
    {av.map(n => <div className="alerta-item" key={n.id}><div className="alerta-ico" style={{ background: "var(--azul-bg)" }}><Icono n="avisos" t={15} /></div><div className="txt"><b>{n.titulo}</b><span>{n.texto} · {fmtFecha(n.fecha)}</span></div></div>)}
  </div>);
}

/** Políticas del estudio (config.politicas), plegables. */
export function CardPoliticas() {
  const t = useAlmacen(); const tx = (q.config(t).politicas || "").trim();
  if (!tx) return null;
  return (<div className="card"><details><summary style={{ cursor: "pointer", fontFamily: "var(--display)", fontSize: 16, fontWeight: 600 }}><Icono n="politicas" /> Políticas del estudio</summary>
    <div style={{ whiteSpace: "pre-line", fontSize: 13.5, color: "var(--tinta)", marginTop: 10, lineHeight: 1.7 }}>{tx}</div></details></div>);
}

/** Encabezado de los portales: logo pequeño. */
export function HeroPortal() {
  return <div className="hero-cliente" style={{ marginBottom: 4 }}><img src="/logo.svg" alt="Nexo" style={{ width: "min(240px,60%)" }} /></div>;
}
