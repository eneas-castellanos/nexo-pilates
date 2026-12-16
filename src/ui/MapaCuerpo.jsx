import { useState } from "react";

/* Mapa del cuerpo para el bloque clínico: una figura esquemática con las zonas
   que importan en pilates, para marcar lesiones, dolores y cirugías de un
   vistazo. Lo que se guarda son filas de `clientes_zonas`; el texto libre de
   `lesiones` y `operaciones` se queda, porque el matiz no cabe en un código. */

/** Nombre visible de cada zona. El id es el del check de clientes_zonas. */
export const NOMBRE_ZONA = {
  cuello: "Cuello", hombro: "Hombro", codo: "Codo", muñeca: "Muñeca", mano: "Mano",
  pecho: "Pecho", abdomen: "Abdomen", dorsal: "Espalda alta", lumbar: "Espalda baja",
  cadera: "Cadera", cuadriceps: "Cuádriceps", isquios: "Isquiotibial",
  rodilla: "Rodilla", gemelo: "Pantorrilla", tobillo: "Tobillo", pie: "Pie",
};
/** Para que diga «Rodilla derecha» y no «Rodilla derecho». */
const FEMENINAS = new Set(["muñeca", "mano", "dorsal", "lumbar", "cadera", "rodilla", "gemelo"]);
const lado = (l, zona) => (l === "centro" || !l) ? ""
  : (l === "izq" ? "izquierd" : "derech") + (FEMENINAS.has(zona) ? "a" : "o");
export const TIPOS = [["lesion", "Lesión"], ["dolor", "Dolor"], ["cirugia", "Cirugía"]];
const nombreTipo = v => (TIPOS.find(t => t[0] === v) || ["", v])[1];

/** «Rodilla derecha», «Espalda baja». */
export const etiquetaZona = z => {
  const l = lado(z.lado, z.zona);
  return NOMBRE_ZONA[z.zona] + (l ? " " + l : "");
};

/* Una sola figura sirve para las dos vistas: el torso y el muslo solo cambian
   de nombre según por dónde se mire. Medidas en el viewBox de 200×374.
   `f` = cómo se llama de frente, `e` = de espalda; sin nombre es pura silueta.
   En las piezas `par` el rectángulo es el de la izquierda de la pantalla y el
   otro se refleja. */
const PIEZAS = [
  { f: "cuello", e: "cuello", r: [88, 56, 24, 14, 5] },
  { f: "pecho", e: "dorsal", r: [70, 72, 60, 46, 12] },
  { f: "abdomen", e: "lumbar", r: [72, 120, 56, 44, 10] },
  { f: "hombro", e: "hombro", par: true, r: [40, 72, 24, 28, 10] },
  { f: "codo", e: "codo", par: true, r: [42, 124, 20, 24, 9] },
  { par: true, r: [44, 150, 16, 24, 7] },                      // antebrazo
  { f: "muñeca", e: "muñeca", par: true, r: [42, 176, 20, 15, 7] },
  { f: "mano", e: "mano", par: true, r: [40, 193, 24, 26, 10] },
  { f: "cadera", e: "cadera", par: true, r: [70, 166, 28, 26, 9] },
  { f: "cuadriceps", e: "isquios", par: true, r: [72, 194, 26, 58, 12] },
  { f: "rodilla", e: "rodilla", par: true, r: [74, 256, 22, 22, 9] },
  { e: "gemelo", par: true, r: [74, 282, 22, 48, 10] },        // de frente es la espinilla
  { f: "tobillo", e: "tobillo", par: true, r: [76, 332, 18, 16, 6] },
  { f: "pie", e: "pie", par: true, r: [74, 350, 22, 16, 7] },
];

/* El lado es el del cuerpo de la alumna, no el del dibujo: de frente, su lado
   derecho se ve a la izquierda de la pantalla, y de espalda al revés. Es el
   mismo criterio de cualquier expediente, y equivocarlo cambia el diagnóstico. */
const ladoDe = (vista, izquierdaDePantalla) =>
  vista === "frente" ? (izquierdaDePantalla ? "der" : "izq") : (izquierdaDePantalla ? "izq" : "der");

function piezasDe(vista) {
  const out = [];
  PIEZAS.forEach((p, i) => {
    const zona = vista === "frente" ? p.f : p.e;
    const [x, y, w, h, r] = p.r;
    if (p.par) {
      out.push({ k: i + "a", zona, lado: ladoDe(vista, true), x, y, w, h, r });
      out.push({ k: i + "b", zona, lado: ladoDe(vista, false), x: 200 - x - w, y, w, h, r });
    } else {
      out.push({ k: i + "c", zona, lado: "centro", x, y, w, h, r });
    }
  });
  return out;
}

/**
 * La figura. Sin `onZona` es solo de lectura.
 * `zonas` son las filas de clientes_zonas de esa alumna.
 */
export default function MapaCuerpo({ zonas = [], onZona, seleccion, alto = 290 }) {
  const [vista, setVista] = useState("frente");
  const editable = typeof onZona === "function";
  const marcadaEn = (zona, lado) => zonas.find(z => z.zona === zona && z.lado === lado);

  return (
    <div className={"mapa-cuerpo" + (editable ? " editable" : "")}>
      <div className="mini-tabs mapa-vistas">
        <button type="button" className={vista === "frente" ? "activo" : ""} onClick={() => setVista("frente")}>De frente</button>
        <button type="button" className={vista === "espalda" ? "activo" : ""} onClick={() => setVista("espalda")}>De espalda</button>
      </div>
      <svg viewBox="0 0 200 374" style={{ height: alto }} role="img"
        aria-label={"Mapa del cuerpo, vista de " + (vista === "frente" ? "frente" : "espalda")}>
        <circle cx="100" cy="34" r="22" className="cuerpo-pieza" />
        {piezasDe(vista).map(p => {
          const m = p.zona && marcadaEn(p.zona, p.lado);
          const sel = seleccion && p.zona === seleccion.zona && p.lado === seleccion.lado;
          const activa = p.zona && editable;
          const marcar = activa ? () => onZona(p.zona, p.lado) : undefined;
          // El <title> del SVG sirve para el ratón pero no da nombre accesible
          // fiable; el aria-label sí, y además dice cómo está marcada.
          const etiqueta = p.zona
            ? etiquetaZona({ zona: p.zona, lado: p.lado }) + (m ? " · " + nombreTipo(m.tipo) : "")
            : undefined;
          return (
            <rect key={p.k} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r}
              className={"cuerpo-pieza" + (p.zona ? " zona" : "") + (m ? " marcada " + m.tipo : "") + (sel ? " sel" : "")}
              onClick={marcar}
              aria-label={etiqueta}
              tabIndex={activa ? 0 : undefined}
              role={activa ? "button" : undefined}
              onKeyDown={activa ? e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); marcar(); } } : undefined}>
              {etiqueta && <title>{etiqueta}</title>}
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

/** Las zonas marcadas, en texto. Se usa junto al mapa para poder leerlas. */
export function ListaZonas({ zonas, onElegir, seleccion }) {
  if (!zonas.length) return <p className="zonas-vacio">Sin zonas marcadas.</p>;
  return (
    <ul className="zonas-lista">
      {zonas.map(z => {
        const sel = seleccion && z.zona === seleccion.zona && z.lado === seleccion.lado;
        const txt = <>
          <span className={"punto " + z.tipo} /> <b>{etiquetaZona(z)}</b>
          <span className="zonas-tipo">{nombreTipo(z.tipo)}</span>
          {z.nota && <span className="zonas-nota"> · {z.nota}</span>}
        </>;
        return (
          <li key={z.zona + z.lado} className={sel ? "sel" : ""}>
            {onElegir
              ? <button type="button" onClick={() => onElegir(z.zona, z.lado)}>{txt}</button>
              : <span>{txt}</span>}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Mapa + panel para capturar. Trabaja contra una lista en memoria y avisa con
 * `onChange`: no guarda nada por su cuenta, igual que el resto del formulario
 * del alumno, que solo escribe al oprimir Guardar.
 */
export function EditorZonas({ zonas, onChange }) {
  const [sel, setSel] = useState(null);
  const actual = sel ? zonas.find(z => z.zona === sel.zona && z.lado === sel.lado) : null;

  const elegir = (zona, lado) => setSel({ zona, lado });
  function poner(campos) {
    const otras = zonas.filter(z => !(z.zona === sel.zona && z.lado === sel.lado));
    onChange([...otras, { zona: sel.zona, lado: sel.lado, tipo: "lesion", nota: "", desde: "", ...actual, ...campos }]);
  }
  function quitar() {
    onChange(zonas.filter(z => !(z.zona === sel.zona && z.lado === sel.lado)));
    setSel(null);
  }

  return (
    <div className="zonas-editor">
      <MapaCuerpo zonas={zonas} onZona={elegir} seleccion={sel} />
      <div className="zonas-panel">
        {!sel && <p className="zonas-vacio">Toca una zona del dibujo para marcarla. Izquierda y derecha son las de la alumna, no las del dibujo.</p>}
        {sel && <>
          <b>{etiquetaZona(sel)}</b>
          <div className="zonas-tipos">
            {TIPOS.map(([v, tx]) => (
              <button key={v} type="button" className={"chip-btn " + v + (actual && actual.tipo === v ? " activo" : "")}
                onClick={() => poner({ tipo: v })}>{tx}</button>
            ))}
          </div>
          {actual && <>
            <label htmlFor="mapacu-nota">Nota</label>
            <input id="mapacu-nota" value={actual.nota || ""} onChange={e => poner({ nota: e.target.value })} placeholder="Ej. tira al estirar" autoComplete="off" />
            <label htmlFor="mapacu-desde">Desde</label>
            <input id="mapacu-desde" type="date" value={actual.desde || ""} onChange={e => poner({ desde: e.target.value })} />
            <button type="button" className="btn mini sec" onClick={quitar}>Quitar esta marca</button>
          </>}
          {!actual && <p className="zonas-vacio">Elige qué es para marcarla.</p>}
        </>}
        <ListaZonas zonas={zonas} onElegir={elegir} seleccion={sel} />
      </div>
    </div>
  );
}
