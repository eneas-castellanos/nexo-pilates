/* Comprueba el generador de QR de la credencial.
 *
 *   npm run prueba:qr
 *
 * Esta prueba verifica la *estructura* y fija una huella de regresión. La
 * verificación de verdad —que un lector real decodifique lo que generamos—
 * se hizo en el navegador con `BarcodeDetector`, que es el único juez que
 * importa: un QR mal construido se dibuja igual de bonito y ningún lector lo
 * acepta. Para repetirla, basta una página que importe `src/qr.js`, pinte la
 * matriz en un canvas y llame a `new BarcodeDetector({formats:["qr_code"]})`;
 * los casos que pasaron fueron el token de la credencial, un token de ceros,
 * uno de efes, un solo carácter y los 42 bytes de tope.
 */
import { matrizQR, TAMANO_QR, MAX_CARACTERES } from "../src/qr.js";

let fallos = 0;
const prueba = (nombre, cond) => {
  if (cond) return;
  fallos++;
  console.log(`   ✗ ${nombre}`);
};

const m = matrizQR("NEXO:a1b2c3d4e5f60718");

// Tamaño
prueba("la matriz es de 29×29", m.length === TAMANO_QR && m.every(f => f.length === TAMANO_QR));
prueba("solo contiene ceros y unos", m.flat().every(v => v === 0 || v === 1));

// Patrones de búsqueda y su separador
for (const [f0, c0, nombre] of [[0, 0, "superior izquierdo"], [0, 22, "superior derecho"], [22, 0, "inferior izquierdo"]]) {
  let bien = true;
  for (let f = 0; f < 7; f++) {
    for (let c = 0; c < 7; c++) {
      const borde = f === 0 || f === 6 || c === 0 || c === 6;
      const centro = f >= 2 && f <= 4 && c >= 2 && c <= 4;
      if (m[f0 + f][c0 + c] !== (borde || centro ? 1 : 0)) bien = false;
    }
  }
  prueba(`patrón de búsqueda ${nombre}`, bien);
}

// Patrones de tiempo: alternan empezando y terminando en oscuro
let tiempo = true;
for (let i = 8; i < TAMANO_QR - 8; i++) {
  if (m[6][i] !== (i % 2 === 0 ? 1 : 0)) tiempo = false;
  if (m[i][6] !== (i % 2 === 0 ? 1 : 0)) tiempo = false;
}
prueba("patrones de tiempo alternados", tiempo);

// Patrón de alineación centrado en (22,22)
let alin = true;
for (let f = -2; f <= 2; f++) {
  for (let c = -2; c <= 2; c++) {
    const esperado = (Math.abs(f) === 2 || Math.abs(c) === 2 || (f === 0 && c === 0)) ? 1 : 0;
    if (m[22 + f][22 + c] !== esperado) alin = false;
  }
}
prueba("patrón de alineación en (22,22)", alin);

// Módulo siempre oscuro
prueba("módulo siempre oscuro en (21,8)", m[21][8] === 1);

// Tope de capacidad
prueba(`admite ${MAX_CARACTERES} bytes`, (() => { try { matrizQR("x".repeat(MAX_CARACTERES)); return true; } catch { return false; } })());
prueba("rechaza pasarse del tope", (() => { try { matrizQR("x".repeat(MAX_CARACTERES + 1)); return false; } catch { return true; } })());

// Determinismo y huella de regresión del caso verificado con lector real
const plano = m.map(f => f.join("")).join("");
let huella = 0;
for (const ch of plano) huella = (huella * 31 + ch.charCodeAt(0)) >>> 0;
prueba("la salida no cambió (huella c3c109e6)", huella.toString(16) === "c3c109e6");
prueba("es determinista", matrizQR("NEXO:a1b2c3d4e5f60718").map(f => f.join("")).join("") === plano);

if (fallos) { console.log(`\n${fallos} comprobaciones fallaron.`); process.exit(1); }
console.log(`El generador de QR pasa todas las comprobaciones (${TAMANO_QR}×${TAMANO_QR}, versión 3 nivel M).`);
