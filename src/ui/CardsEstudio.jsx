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

/**
 * El reglamento del estudio, plegable.
 *
 * Normalmente son los renglones que arma la app con sus propias reglas
 * (`q.politicasPublicadas`), así que lo que lee la alumna aquí no puede
 * contradecir lo que le dice la pantalla de cancelar. Si el estudio prefirió
 * escribirlo a mano, se muestra su párrafo tal cual.
 */
export function CardPoliticas() {
  const t = useAlmacen(); const pol = q.politicasPublicadas(t);
  if (pol.manual ? !pol.texto : !pol.lineas.length) return null;
  return (<div className="card"><details><summary style={{ cursor: "pointer", fontFamily: "var(--display)", fontSize: 16, fontWeight: 600 }}><Icono n="politicas" /> Políticas del estudio</summary>
    {pol.manual
      ? <div style={{ whiteSpace: "pre-line", fontSize: 13.5, color: "var(--tinta)", marginTop: 10, lineHeight: 1.7 }}>{pol.texto}</div>
      : <div style={{ fontSize: 13.5, color: "var(--tinta)", marginTop: 10, lineHeight: 1.7, display: "grid", gap: 5 }}>
          {pol.lineas.map((l, i) => <div key={i}>• {l}</div>)}</div>}
  </details></div>);
}

/** Encabezado de los portales: logo pequeño. */
export function HeroPortal() {
  return <div className="hero-cliente" style={{ marginBottom: 4 }}><img src="/logo.svg" alt="Nexo" style={{ width: "min(240px,60%)" }} /></div>;
}
