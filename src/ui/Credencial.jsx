import { matrizQR } from "../qr.js";
import { textoCredencial } from "../datos/consultas.js";
import Avatar from "./Avatar.jsx";

/** El QR como SVG, con la zona de silencio que el estándar exige para que se lea. */
export function QR({ texto, px = 150, titulo = "Código QR de la credencial", id }) {
  let m;
  try { m = matrizQR(texto); } catch { return <span className="chip rojo">Credencial no disponible</span>; }
  const borde = 4, lado = m.length + borde * 2;
  const rects = [];
  // Se agrupan los módulos oscuros contiguos de cada fila en un solo rectángulo:
  // el SVG pesa la mitad y los lectores no ven costuras entre rectángulos.
  m.forEach((fila, f) => {
    let ini = -1;
    for (let c = 0; c <= fila.length; c++) {
      if (fila[c] === 1 && ini < 0) ini = c;
      if ((fila[c] !== 1 || c === fila.length) && ini >= 0) {
        rects.push(<rect key={f + "-" + ini} x={ini + borde} y={f + borde} width={c - ini} height={1} />);
        ini = -1;
      }
    }
  });
  return (
    <svg id={id} width={px} height={px} viewBox={`0 0 ${lado} ${lado}`} role="img" aria-label={titulo}
      style={{ display: "block", shapeRendering: "crispEdges" }}>
      <rect x="0" y="0" width={lado} height={lado} fill="#ffffff" />
      <g fill="#000000">{rects}</g>
    </svg>
  );
}

/**
 * Credencial de la alumna: foto, nombre, código y el QR que recepción escanea.
 * El QR siempre se pinta en blanco y negro, pase lo que pase con el tema: un
 * lector necesita contraste real, no el de la paleta del momento.
 */
export default function Credencial({ cliente, estudio = "Nexo Pilates", px = 150 }) {
  if (!cliente) return null;
  return (
    <div className="credencial">
      <div className="credencial-datos">
        <span className="credencial-estudio">{estudio}</span>
        <div className="credencial-persona">
          <Avatar persona={cliente} px={44} />
          <div>
            <b>{cliente.nombre}</b>
            <span>Código {cliente.codigo}</span>
          </div>
        </div>
        <span className="credencial-pie">Muestra este código al llegar</span>
      </div>
      <div className="credencial-qr"><QR texto={textoCredencial(cliente)} px={px} id={"credencial-" + cliente.id} /></div>
    </div>
  );
}

/** Abre una ventana con la credencial sola, lista para imprimir. */
export function imprimirCredencial(cliente, estudio = "Nexo Pilates") {
  const svg = document.getElementById("credencial-" + cliente.id);
  if (!svg) return;
  const v = window.open("", "_blank", "width=520,height=680");
  if (!v) return;
  v.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>Credencial · ${cliente.nombre}</title>
<style>
  body { font-family: Montserrat, system-ui, sans-serif; display: flex; justify-content: center; padding: 28px; }
  .t { border: 1px solid #ccc; border-radius: 14px; padding: 22px; text-align: center; width: 300px; }
  .e { font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: #666; }
  h1 { font-size: 19px; margin: 12px 0 2px; }
  .c { font-size: 13px; color: #666; margin-bottom: 14px; }
  .p { font-size: 11px; color: #666; margin-top: 12px; }
  svg { margin: 0 auto; }
</style></head><body onload="window.print()">
<div class="t"><div class="e">${estudio}</div><h1>${cliente.nombre}</h1>
<div class="c">Código ${cliente.codigo}</div>${svg.outerHTML}
<div class="p">Muestra este código al llegar</div></div></body></html>`);
  v.document.close();
}
