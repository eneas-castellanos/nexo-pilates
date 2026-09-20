import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { useToast } from "../../ui/Toast.jsx";

export default function Salas() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  return (<>
    <div className="page-title">Salas</div><div className="page-sub">Diseña el acomodo del salón — camas, reformers o estaciones numeradas. Al reservar, el alumno elige su lugar.</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalSala />)}>+ Nueva sala</button></div>
    <div className="grid grid-2">
      {!t.salas.length && <div className="card"><div className="vacio">Sin salas aún. Crea la primera (ej. "Salón Reformer").</div></div>}
      {t.salas.map(s => { const pos = s.posiciones || []; const alum = pos.filter(p => !p.inst).length; const celdas = []; for (let r = 0; r < s.filas; r++) for (let c = 0; c < s.columnas; c++) { const p = pos.find(x => x.r === r && x.c === c); celdas.push(<span key={r + "-" + c} className={"sala-celda " + (p ? (p.inst ? "instr" : p.manual ? "pos numerada" : "pos") : "")} style={{ width: 22, height: 22, fontSize: p && p.inst ? 12 : 11 }}>{p ? (p.inst ? "🧑‍🏫" : p.n) : ""}</span>); } return (
        <div className="card" key={s.id}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <div><b style={{ fontSize: 16 }}>{s.nombre}</b><div style={{ color: "var(--gris)", fontSize: 13 }}>{s.filas}×{s.columnas} · Aforo <b>{alum}</b> lugares{pos.some(p => p.inst) ? " · 🧑‍🏫 con lugar de instructor" : ""}</div></div>
          <div className="acciones"><button className="btn mini ghost" onClick={() => abrir(<ModalSala salaId={s.id} />)}>✏️</button><button className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar sala? Las clases que la usan quedarán sin mapa (reserva sin lugar).")) ejecutar(api.borrarSala, s.id); }}>🗑️</button></div></div>
          <div className="sala-grid mini" style={{ gridTemplateColumns: `repeat(${s.columnas}, 22px)`, marginTop: 10 }}>{celdas}</div></div>); })}
    </div>
  </>);
}

const HINTS = {
  colocar: "Haz clic en las casillas para colocar o quitar lugares (cada nuevo lugar toma el siguiente número libre).",
  numerar: "Haz clic en un lugar y escribe el número que quieras darle. Si el número ya existe en otro lugar, se intercambian.",
  instructor: "Haz clic en un lugar para marcarlo como el del INSTRUCTOR (azul 🧑‍🏫). Solo puede haber uno: no lleva número, no cuenta en el aforo y los alumnos no pueden elegirlo.",
};
const siguienteLibre = (pos, excluir) => { let n = 1; const usados = new Set(pos.filter(p => !p.inst && p !== excluir).map(p => p.n)); while (usados.has(n)) n++; return n; };

/** Editor de sala: rejilla filas×columnas; modos colocar / numerar / instructor. */
function ModalSala({ salaId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const toast = useToast(); const { cerrar } = useModal();
  const s = salaId ? t.salas.find(x => x.id === salaId) : null;
  const [d, setD] = useState(() => (s ? JSON.parse(JSON.stringify({ nombre: s.nombre, filas: s.filas, columnas: s.columnas, posiciones: s.posiciones || [] })) : { nombre: "", filas: 6, columnas: 8, posiciones: [] }));
  const [modo, setModo] = useState("colocar");
  const redimensionar = (k, v) => { const n = Math.min(15, Math.max(1, parseInt(v) || 1)); setD(x => ({ ...x, [k]: n, posiciones: x.posiciones.filter(p => p.r < (k === "filas" ? n : x.filas) && p.c < (k === "columnas" ? n : x.columnas)) })); };

  function click(r, c) {
    const pos = d.posiciones.map(p => ({ ...p }));
    const me = pos.find(x => x.r === r && x.c === c);
    const aplicar = (nuevas, msg) => { setD(x => ({ ...x, posiciones: nuevas })); if (msg) toast(msg); };
    if (modo === "colocar") return aplicar(me ? pos.filter(x => x !== me) : [...pos, { r, c, n: siguienteLibre(pos) }]);
    if (!me) return toast(modo === "numerar" ? "Esa casilla no tiene lugar — colócalo primero en modo Colocar" : "Coloca primero un objeto en esa casilla (modo Colocar)");
    if (modo === "numerar") {
      if (me.inst) return toast("Ese es el lugar del instructor — no lleva número");
      const v = parseInt(prompt("Número para este lugar:", me.n)); if (!v || v < 1) return;
      const otro = pos.find(x => x.n === v && x !== me && !x.inst); if (otro) otro.n = me.n;
      me.n = v; me.manual = true;
      return aplicar(pos, otro ? "Números intercambiados ✓" : "✓ Lugar numerado: " + v);
    }
    // instructor
    if (me.inst) { delete me.inst; me.n = siguienteLibre(pos, me); return aplicar(pos, "Ahora es lugar de alumno · número " + me.n); }
    pos.forEach(x => { if (x.inst) { delete x.inst; x.n = siguienteLibre(pos, x); } });
    me.inst = true; me.n = 0;
    aplicar(pos, "🧑‍🏫 Marcado como lugar del instructor");
  }
  function renumerar() { const pos = d.posiciones.map(p => ({ ...p })); const alum = pos.filter(p => !p.inst).sort((a, b) => a.r - b.r || a.c - b.c); alum.forEach((p, i) => { p.n = i + 1; delete p.manual; }); setD(x => ({ ...x, posiciones: pos })); toast("Renumerado 1…" + alum.length + " (por filas)"); }
  const alum = d.posiciones.filter(p => !p.inst).length;
  const celdas = [];
  for (let r = 0; r < d.filas; r++) for (let c = 0; c < d.columnas; c++) { const p = d.posiciones.find(x => x.r === r && x.c === c);
    celdas.push(<div key={r + "-" + c} role="button" tabIndex={0} className={"sala-celda" + (p ? (p.inst ? " instr" : p.manual ? " pos numerada" : " pos") : "")} onClick={() => click(r, c)}><span className="celda-num">{p ? (p.inst ? "🧑‍🏫" : String(Number(p.n) || "?")) : ""}</span></div>); }
  return (<>
    <h3>{s ? "Editar sala" : "Nueva sala"}</h3>
    <div className="fila"><div><label>Nombre</label><input value={d.nombre} placeholder="Salón Reformer" onChange={e => setD({ ...d, nombre: e.target.value })} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label>Filas</label><input type="number" min={1} max={15} value={d.filas} onChange={e => redimensionar("filas", e.target.value)} /></div>
        <div><label>Columnas</label><input type="number" min={1} max={15} value={d.columnas} onChange={e => redimensionar("columnas", e.target.value)} /></div></div></div>
    <div className="mini-tabs" style={{ marginBottom: 8, flexWrap: "wrap" }}>
      <button type="button" className={modo === "colocar" ? "activo" : ""} onClick={() => setModo("colocar")}>🧱 Colocar / quitar</button>
      <button type="button" className={modo === "numerar" ? "activo" : ""} onClick={() => setModo("numerar")}>🔢 Numerar</button>
      <button type="button" className={modo === "instructor" ? "activo" : ""} onClick={() => setModo("instructor")}>🧑‍🏫 Lugar del instructor</button>
      <button type="button" onClick={renumerar}>↕ Renumerar 1…N</button></div>
    <p style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 8 }}>{HINTS[modo]}</p>
    <div className="mapa-scroll"><div className="sala-grid" style={{ gridTemplateColumns: `repeat(${d.columnas}, 36px)`, width: "max-content" }}>{celdas}</div></div>
    <p style={{ fontSize: 14, marginTop: 8 }}>Aforo: <b>{alum}{d.posiciones.some(p => p.inst) ? " (+ lugar del instructor)" : ""}</b> lugares</p>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarSala, salaId || null, d); if (r.ok) cerrar(); }}>Guardar sala</button></div>
  </>);
}
