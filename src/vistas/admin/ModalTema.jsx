import { useState, useEffect, useRef } from "react";
import { useModal } from "../../ui/Modal.jsx";
import { useAccion } from "../../ui/useAccion.js";
import * as api from "../../datos/api.js";
import { LIENZOS, LIENZO_POR_DEFECTO, derivarTema, aplicarTema, lienzoPorId } from "../../datos/tema.js";
import Icono from "../../ui/Icono.jsx";

/* Muestrario de un lienzo: el fondo, una tarjeta encima, el acento y el botón.
   Se pinta con los valores derivados, así que es el tema de verdad, no un dibujo. */
function Muestra({ id }) {
  const v = derivarTema(id);
  return (
    <div style={{ background: v["--crema"], borderRadius: 10, padding: 9, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ background: v["--blanco"], border: `1px solid ${v["--linea"]}`, borderRadius: 7, padding: "7px 8px", display: "flex", flexDirection: "column", gap: 5 }}>
        <div style={{ height: 3, width: 26, borderRadius: 2, background: v["--verde"] }} />
        <div style={{ height: 7, width: "72%", borderRadius: 3, background: v["--tinta"] }} />
        <div style={{ height: 5, width: "48%", borderRadius: 3, background: v["--gris"] }} />
      </div>
      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <div style={{ background: v["--verde-osc"], color: v["--btn-txt"], borderRadius: 20, fontSize: 8.5, fontWeight: 700, padding: "3px 9px" }}>Cobrar</div>
        {["--rojo", "--ambar", "--ok"].map(k => (
          <div key={k} style={{ width: 11, height: 11, borderRadius: "50%", background: v[k + "-bg"], border: `1.5px solid ${v[k]}` }} />
        ))}
      </div>
    </div>
  );
}

/* Una ficha de color con su nombre y su hex, para la tira de "qué se derivó". */
function Ficha({ nombre, hex, borde }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "var(--gris)" }}>
      <span style={{ width: 16, height: 16, borderRadius: 5, background: hex, border: `1px solid ${borde || "var(--linea-fuerte)"}`, flexShrink: 0 }} />
      <span><b style={{ color: "var(--tinta)", fontWeight: 600 }}>{nombre}</b> {hex.toUpperCase()}</span>
    </div>
  );
}

/**
 * Selector de tema. Eneas elige el lienzo y el resto de la combinación se
 * deriva sola (ver `src/datos/tema.js`). El cambio se ve en vivo detrás del
 * modal; si cancela o cierra sin guardar, se restituye el tema guardado.
 */
export default function ModalTema({ temaGuardado }) {
  const { cerrar } = useModal();
  const ejecutar = useAccion();
  const inicial = lienzoPorId(temaGuardado || LIENZO_POR_DEFECTO).id;
  const [sel, setSel] = useState(inicial);
  const guardado = useRef(false);

  // Vista previa en vivo sobre la aplicación entera.
  useEffect(() => { aplicarTema(sel); }, [sel]);
  // Si se cierra sin guardar (Escape, velo o Cancelar), vuelve lo que había.
  useEffect(() => () => { if (!guardado.current) aplicarTema(inicial); }, [inicial]);

  const v = derivarTema(sel);
  const L = lienzoPorId(sel);

  async function guardar() {
    const r = await ejecutar(api.guardarTema, sel);
    if (r && r.ok) { guardado.current = true; cerrar(); }
  }

  return (<>
    <h3><Icono n="colores" /> Colores del escritorio</h3>
    <p style={{ fontSize: 13.5, color: "var(--gris)", marginBottom: 16, lineHeight: 1.5 }}>
      Elige el <b>lienzo</b>, que es el fondo de la aplicación. Todo lo demás —tarjetas, tinta,
      acento, botones y los colores de estado— se calcula a partir de él, con el contraste
      comprobado. Los seis tonos son los del manual de marca. El cambio se ve aquí detrás
      mientras eliges, y se aplica a toda la app, incluidos los portales y el kiosko.
    </p>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(132px,1fr))", gap: 10, marginBottom: 16 }}>
      {LIENZOS.map(l => {
        const activo = l.id === sel;
        return (
          <button key={l.id} type="button" onClick={() => setSel(l.id)}
            aria-pressed={activo}
            style={{
              border: `1.5px solid ${activo ? "var(--verde)" : "var(--linea)"}`,
              boxShadow: activo ? "0 0 0 3px var(--foco)" : "none",
              borderRadius: 12, padding: 8, background: "var(--blanco)",
              textAlign: "left", display: "flex", flexDirection: "column", gap: 7, transition: "all .15s",
            }}>
            <Muestra id={l.id} />
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: "var(--tinta)" }}>
              <span style={{ width: 11, height: 11, borderRadius: "50%", background: l.tono, border: "1px solid var(--linea-fuerte)", flexShrink: 0 }} />
              {l.nombre}
            </span>
          </button>
        );
      })}
    </div>

    <div style={{ background: "var(--arena-sutil)", border: "1px solid var(--linea)", borderRadius: 12, padding: "13px 15px", marginBottom: 4 }}>
      <p style={{ fontSize: 13, color: "var(--gris)", lineHeight: 1.5, marginBottom: 11 }}>{L.descripcion}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "7px 14px" }}>
        <Ficha nombre="Lienzo" hex={v["--crema"]} />
        <Ficha nombre="Tarjeta" hex={v["--blanco"]} />
        <Ficha nombre="Tinta" hex={v["--tinta"]} />
        <Ficha nombre="Texto 2.º" hex={v["--gris"]} />
        <Ficha nombre="Acento" hex={v["--verde"]} />
        <Ficha nombre="Botón" hex={v["--verde-osc"]} />
      </div>
    </div>

    <div className="pie">
      {sel !== LIENZO_POR_DEFECTO &&
        <button className="btn ghost" onClick={() => setSel(LIENZO_POR_DEFECTO)}>Volver al de siempre</button>}
      <button className="btn sec" onClick={cerrar}>Cancelar</button>
      <button className="btn" onClick={guardar}>Guardar</button>
    </div>
  </>);
}
