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
  // La ventana de impresión es un documento aparte: `var(--linea)` no llega
  // hasta allá. Se leen del tema vigente y se interpolan, para no dejar un
  // color escrito a mano que se quede atrás cuando el estudio cambie de tema.
  const tema = getComputedStyle(document.documentElement);
  const tono = (n, alt) => tema.getPropertyValue(n).trim() || alt;
  const linea = tono("--linea", "#EDE1D1"), gris = tono("--gris", "#6E6159"),
    tinta = tono("--tinta", "#241F20");
  v.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>Credencial · ${cliente.nombre}</title>
<style>
  body { font-family: Montserrat, system-ui, sans-serif; display: flex; justify-content: center; padding: 28px; color: ${tinta}; }
  .t { border: 1px solid ${linea}; border-radius: 14px; padding: 22px; text-align: center; width: 300px; }
  .e { font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: ${gris}; }
  h1 { font-size: 19px; margin: 12px 0 2px; }
  .c { font-size: 13px; color: ${gris}; margin-bottom: 14px; }
  .p { font-size: 11px; color: ${gris}; margin-top: 12px; }
  svg { margin: 0 auto; }
</style></head><body onload="window.print()">
<div class="t"><div class="e">${estudio}</div><h1>${cliente.nombre}</h1>
<div class="c">Código ${cliente.codigo}</div>${svg.outerHTML}
<div class="p">Muestra este código al llegar</div></div></body></html>`);
  v.document.close();
}

/* ---------------- La credencial como imagen, para el celular ---------------- */

// La tarjeta se dibuja a 320×380 puntos y se exporta al triple: se ve nítida en
// la pantalla de un teléfono y alcanza para imprimirla en pequeño.
const IMG_ANCHO = 320, IMG_ALTO = 380, IMG_ESCALA = 3;
const TIPO = '"Montserrat","Avenir Next","Segoe UI",system-ui,sans-serif';

/** Valor de un token de color, leído del tema vigente. */
function token(nombre, respaldo) {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
    return v || respaldo;
  } catch { return respaldo; }
}

/** Baja el tamaño de letra hasta que el texto quepa en el ancho dado. */
function fuenteQueCabe(p, texto, ancho, maximo, peso) {
  for (let px = maximo; px >= 10; px -= 0.5) {
    p.font = peso + " " + px + "px " + TIPO;
    if (p.measureText(texto).width <= ancho) return;
  }
}

/**
 * Dibuja la credencial en un lienzo. El QR se pinta módulo por módulo desde la
 * matriz, no rasterizando el SVG: así cada módulo mide un número entero de
 * puntos y el código sale sin bordes borrosos, que es lo que confunde a un lector.
 */
export function lienzoCredencial(cliente, estudio = "Nexo Pilates") {
  const m = matrizQR(textoCredencial(cliente));
  const c = document.createElement("canvas");
  c.width = IMG_ANCHO * IMG_ESCALA;
  c.height = IMG_ALTO * IMG_ESCALA;
  const p = c.getContext("2d");
  p.scale(IMG_ESCALA, IMG_ESCALA);
  // Los mismos cuatro tokens que usa `.credencial` en estilos.css, así la
  // imagen sale igual que la tarjeta en pantalla con cualquiera de los temas.
  const fondo = token("--blanco", "#ffffff"), tinta = token("--tinta", "#241F20");
  const gris = token("--gris", "#6E6159"), linea = token("--linea-fuerte", "#D8C0A4");
  const medio = IMG_ANCHO / 2;

  p.fillStyle = fondo; p.fillRect(0, 0, IMG_ANCHO, IMG_ALTO);
  p.strokeStyle = linea; p.lineWidth = 1; p.strokeRect(0.5, 0.5, IMG_ANCHO - 1, IMG_ALTO - 1);
  p.textAlign = "center";

  p.fillStyle = gris;
  if ("letterSpacing" in p) p.letterSpacing = "0.14em";
  p.font = "500 10.5px " + TIPO;
  p.fillText(estudio.toUpperCase(), medio, 34);
  if ("letterSpacing" in p) p.letterSpacing = "0px";

  p.fillStyle = tinta;
  fuenteQueCabe(p, cliente.nombre, IMG_ANCHO - 48, 19, "600");
  p.fillText(cliente.nombre, medio, 64);

  p.fillStyle = gris; p.font = "400 12.5px " + TIPO;
  p.fillText("Código " + cliente.codigo, medio, 85);

  // El QR siempre en blanco y negro, pase lo que pase con el tema.
  const borde = 4, lado = m.length + borde * 2;
  const px = Math.floor(222 / lado), real = px * lado;
  const ox = Math.round((IMG_ANCHO - real) / 2), oy = 106;
  p.fillStyle = "#ffffff"; p.fillRect(ox, oy, real, real);
  p.fillStyle = "#000000";
  m.forEach((fila, f) => {
    let ini = -1;
    for (let col = 0; col <= fila.length; col++) {
      if (fila[col] === 1 && ini < 0) ini = col;
      if ((fila[col] !== 1 || col === fila.length) && ini >= 0) {
        p.fillRect(ox + (ini + borde) * px, oy + (f + borde) * px, (col - ini) * px, px);
        ini = -1;
      }
    }
  });

  p.fillStyle = gris; p.font = "400 11.5px " + TIPO;
  p.fillText("Muestra este código al llegar", medio, oy + real + 26);
  return c;
}

/**
 * Guarda la credencial como imagen. En celular abre la hoja de compartir, que
 * es donde está «Guardar imagen» y la única vía para que la foto llegue a la
 * galería; en escritorio descarga el archivo.
 *
 * Todo el camino hasta `share()` es síncrono a propósito: iOS solo permite
 * abrir la hoja dentro del gesto del usuario, y un `await` por medio la bloquea.
 */
export function guardarCredencial(cliente, estudio = "Nexo Pilates") {
  const datos = lienzoCredencial(cliente, estudio).toDataURL("image/png");
  const bin = atob(datos.slice(datos.indexOf(",") + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([bytes], { type: "image/png" });
  const nombre = "credencial-" + (cliente.codigo || "nexo") + ".png";

  const tactil = globalThis.matchMedia && matchMedia("(pointer: coarse)").matches;
  if (tactil && typeof File === "function" && navigator.canShare) {
    const archivo = new File([blob], nombre, { type: "image/png" });
    if (navigator.canShare({ files: [archivo] })) {
      // Si la alumna cierra la hoja de compartir no es un error: no se hace nada.
      navigator.share({ files: [archivo], title: "Credencial · " + cliente.nombre }).catch(() => {});
      return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
