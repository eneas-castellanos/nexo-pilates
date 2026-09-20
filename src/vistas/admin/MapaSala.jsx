import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import { fmtFecha, hm } from "../../utiles.js";

const nombreCorto = cl => { if (!cl) return ""; const p = cl.nombre.trim().split(/\s+/); return p[0] + (p[1] ? " " + p[1][0] + "." : ""); };

/** Mapa de lugares de la sala de una clase. Si recibe `onElegir(n)`, los lugares libres son clicables. */
export function MapaSala({ clase, onElegir }) {
  const t = useAlmacen();
  const s = q.sala(t, clase.sala_id); if (!s) return null;
  const occ = q.lugaresOcupados(t, clase.id);
  const celdas = [];
  for (let r = 0; r < s.filas; r++) for (let col = 0; col < s.columnas; col++) {
    const p = (s.posiciones || []).find(x => x.r === r && x.c === col);
    const k = r + "-" + col;
    if (!p) { celdas.push(<span key={k} />); continue; }
    if (p.inst) { celdas.push(<div className="lug-wrap" key={k}><span className="sala-celda instr" style={{ cursor: "default" }} title="Lugar del instructor"><span className="celda-num">🧑‍🏫</span></span><span className="lug-nombre" style={{ color: "var(--azul)" }}>Instructor</span></div>); continue; }
    const ocId = occ[String(p.n)];
    if (ocId) {
      const ocl = q.cliente(t, ocId), oinv = !ocl ? q.invitado(t, ocId) : null, per = ocl || oinv;
      const anf = oinv ? q.cliente(t, oinv.alumno_id) : null;
      celdas.push(<div className="lug-wrap" key={k}><span className="sala-celda ocupado" title={(per ? per.nombre : "Ocupado") + (oinv ? " — Invitado de " + (anf ? anf.nombre : "—") : "")}><span className="celda-num">{p.n}</span></span>
        <span className="lug-nombre ocupado" title={per ? per.nombre : ""}>{oinv ? "🤝 " : ""}{nombreCorto(per) || "Ocupado"}</span>
        {oinv && <span className="lug-nombre" style={{ color: "var(--azul)" }}>Inv. de {anf ? nombreCorto(anf) : "—"}</span>}</div>);
    } else if (onElegir) {
      celdas.push(<div className="lug-wrap" key={k}><div role="button" tabIndex={0} className="sala-celda pos libre" onClick={() => onElegir(String(p.n))}><span className="celda-num">{p.n}</span></div><span className="lug-nombre libre">Libre</span></div>);
    } else {
      celdas.push(<div className="lug-wrap" key={k}><span className="sala-celda pos libre" style={{ cursor: "default" }}><span className="celda-num">{p.n}</span></span><span className="lug-nombre libre">Libre</span></div>);
    }
  }
  return <div className="mapa-scroll"><div className="sala-grid" style={{ gridTemplateColumns: `repeat(${s.columnas}, 56px)` }}>{celdas}</div></div>;
}

/** Selector de lugar al reservar. `onElegir(lugar|null)`; `onCancelar()`. */
export function SelectorLugar({ clase, persona, esInvitado, onElegir, onCancelar }) {
  const t = useAlmacen();
  const s = q.sala(t, clase.sala_id);
  return (
    <>
      <h3>Elige tu lugar — {q.nombreTipo(t, clase)}</h3>
      <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 4 }}>{s ? s.nombre : ""} · {fmtFecha(clase.fecha)} {hm(clase.hora)} · {q.nombreInstructor(t, clase)}</p>
      <p style={{ color: "var(--gris)", fontSize: 12.5, marginBottom: 12 }}>Reservando para <b>{persona ? persona.nombre : ""}{esInvitado ? " (invitado)" : ""}</b> — los lugares ocupados muestran quién estará ahí, por si quieres quedar cerca de alguien 😉</p>
      <MapaSala clase={clase} onElegir={onElegir} />
      <div className="leyenda" style={{ marginTop: 10 }}><span className="chip ok">Verde: libre — tócalo para apartarlo</span><span className="chip rojo">Rojo: ocupado (con nombre)</span></div>
      <div className="pie"><button className="btn sec" onClick={() => onElegir(q.primerLugarLibre(t, clase))}>Asignación automática</button>
        <button className="btn ghost" onClick={onCancelar}>Cancelar</button></div>
    </>
  );
}
