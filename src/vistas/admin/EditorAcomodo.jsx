import { useState, useRef } from "react";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import Icono from "../../ui/Icono.jsx";
import Maniqui from "../../ui/Maniqui.jsx";

/* Editor del acomodo de un área: se arrastran los lugares sobre el plano.
 *
 * Esto existe solo para el área funcional. El reformer no lo tiene porque sus
 * camas están atornilladas al piso: ahí el plano es un hecho, no una decisión.
 * En el área funcional no hay nada fijo, y lo que cabe depende de la clase —en
 * una de baile nadie se acuesta, así que caben muchas más personas de pie que
 * tapetes caben en el suelo—.
 *
 * Las medidas son metros, como en todo el plano del estudio; la escala solo
 * sirve para pintar. Se mueve con eventos de puntero, que cubren el dedo y el
 * ratón con el mismo código: esto se usa en la tableta del estudio.
 */

const REJILLA = 0.05;   // 5 cm: pega los lugares a una cuadrícula para que no queden chuecos
const LADO = 1.1;       // tapete nuevo, en metros

const pega = v => Math.round(v / REJILLA) * REJILLA;
const limpia = v => Math.round(v * 100) / 100;

export default function EditorAcomodo({ sala, acomodo, onCerrar }) {
  const correr = useAccion();
  const pl = sala.plano || {};
  const [nombre, setNombre] = useState(acomodo ? acomodo.nombre : "");
  const [pos, setPos] = useState(() => JSON.parse(JSON.stringify(acomodo ? acomodo.posiciones : sala.posiciones || [])));
  const [sel, setSel] = useState(null);
  const lienzo = useRef(null);
  const arrastre = useRef(null);

  const ANCHO = 520;
  const esc = ANCHO / (pl.ancho || 7);
  // El lienzo crece con lo que se le ponga dentro: un acomodo de tres hileras
  // no cabe en el alto del área, y recortarlo escondería lugares.
  const alto = Math.max(pl.alto || 4.7, ...pos.map(p => p.y + p.h + 0.3));

  const lugares = pos.filter(p => !p.inst).length;

  function alBajar(e, i) {
    e.preventDefault();
    const caja = lienzo.current.getBoundingClientRect();
    arrastre.current = {
      i,
      dx: (e.clientX - caja.left) / esc - pos[i].x,
      dy: (e.clientY - caja.top) / esc - pos[i].y,
    };
    setSel(i);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function alMover(e) {
    const a = arrastre.current; if (!a) return;
    const caja = lienzo.current.getBoundingClientRect();
    const p = pos[a.i];
    // Nadie puede sacar un lugar del área: se queda pegado al muro.
    const x = Math.min(Math.max(0, pega((e.clientX - caja.left) / esc - a.dx)), (pl.ancho || 7) - p.w);
    const y = Math.max(0, pega((e.clientY - caja.top) / esc - a.dy));
    setPos(v => v.map((q, j) => (j === a.i ? { ...q, x: limpia(x), y: limpia(y) } : q)));
  }

  const alSoltar = () => { arrastre.current = null; };

  function agregar() {
    // El lugar nuevo nace debajo de todo, donde se ve, no encima de otro.
    const y = pos.length ? Math.max(...pos.map(p => p.y + p.h)) + 0.25 : 1.9;
    setPos(v => [...v, { n: lugares + 1, x: 0.3, y: limpia(y), w: LADO, h: LADO }]);
    setSel(pos.length);
  }

  function quitar() {
    if (sel == null || pos[sel].inst) return;
    setPos(v => v.filter((_, j) => j !== sel));
    setSel(null);
  }

  function enHilera(cuantos) {
    // Reacomodo rápido: la mano puesta, pero sin quitarle a nadie el arrastre.
    // El paso sale del tamaño real de los lugares, no del tapete grande: en un
    // acomodo de baile los cuadros son más chicos y por eso caben seis donde
    // solo caben cinco tapetes. Antes decía «Alinear 6» y alineaba de cinco.
    const primero = pos.find(p => !p.inst);
    const paso = (primero ? primero.w : LADO) + 0.25, ancho = pl.ancho || 7;
    const cols = Math.max(1, Math.min(cuantos, Math.floor(ancho / paso)));
    setPos(v => {
      const inst = v.filter(p => p.inst);
      const otros = v.filter(p => !p.inst);
      return [...inst, ...otros.map((p, i) => ({
        ...p, x: limpia(0.3 + (i % cols) * paso), y: limpia(1.9 + Math.floor(i / cols) * paso),
      }))];
    });
  }

  async function guardar() {
    const r = await correr(api.guardarAcomodo, acomodo ? acomodo.id : null, { sala_id: sala.id, nombre, posiciones: pos });
    if (r && r.ok) onCerrar();
  }

  return (
    <div className="editor-acomodo">
      <div className="ea-barra">
        <input className="input" value={nombre} onChange={e => setNombre(e.target.value)}
          placeholder="Ej. Baile en parejas, Circuito de 6…" style={{ maxWidth: 260 }} />
        <span className="chip gris">{lugares} lugar{lugares === 1 ? "" : "es"}</span>
        <div className="ea-acciones">
          <button className="btn sec" onClick={agregar}><Icono n="mas" t={14} /> Lugar</button>
          <button className="btn ghost" onClick={quitar} disabled={sel == null || pos[sel].inst}>Quitar</button>
          <button className="btn ghost" onClick={() => enHilera(5)}>Alinear 5</button>
          <button className="btn ghost" onClick={() => enHilera(6)}>Alinear 6</button>
        </div>
      </div>

      <p className="ea-ayuda">Arrastra los cuadros para acomodarlos como va a quedar el salón. Se pegan a una cuadrícula de 5 cm para que queden derechos.</p>

      <div ref={lienzo} className="plano ea-lienzo" style={{ width: ANCHO, height: alto * esc }}
        onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}>
        {pos.map((p, i) => (
          <div key={i} onPointerDown={e => alBajar(e, i)}
            className={"lugar estacion ea-lugar" + (p.inst ? " instructor" : " libre") + (sel === i ? " ea-sel" : "")}
            style={{ left: p.x * esc, top: p.y * esc, width: p.w * esc, height: p.h * esc }}
            title={p.inst ? "Lugar del instructor" : "Lugar " + p.n}>
            {!p.inst && p.h * esc > 30 && <Maniqui alto={Math.min(p.h * esc - 16, p.h * esc * 0.64)} />}
            <span className="lugar-num">{p.inst ? <Icono n="instructor" t={14} /> : p.n}</span>
          </div>
        ))}
      </div>

      <div className="pie">
        <button className="btn" onClick={guardar}>Guardar acomodo</button>
        <button className="btn ghost" onClick={onCerrar}>Cancelar</button>
      </div>
    </div>
  );
}
