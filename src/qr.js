/* Generador de códigos QR, sin dependencias.
 *
 * Alcance deliberado: **versión 3, nivel de corrección M**. Son 29×29 módulos,
 * un solo bloque de datos (44 palabras) con 26 de corrección, un patrón de
 * alineación y sin bloque de información de versión (eso empieza en la 7).
 * Caben 42 caracteres, de sobra para la credencial del estudio, que son 21.
 *
 * Fijar la versión evita las tablas de bloques e intercalado, que es donde
 * estos codificadores se equivocan en silencio: el código se dibuja, se ve
 * bien y ningún lector lo acepta. Si algún día hiciera falta más capacidad,
 * el cambio es añadir las tablas, no reescribir esto.
 *
 * Verificado leyendo con la cámara lo que genera (ver `pruebas/qr.mjs`).
 */

const VERSION = 3;
const TAM = 29;            // 4 * VERSION + 17
const PALABRAS_DATOS = 44; // nivel M, versión 3
const PALABRAS_EC = 26;
const MAX_CARACTERES = PALABRAS_DATOS - 2; // menos modo y contador

/* ---- Aritmética en GF(256), polinomio primitivo 0x11D ---- */
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
(function tablas() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();
const mul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

/* Polinomio generador de grado `grado`. */
function generador(grado) {
  let g = [1];
  for (let i = 0; i < grado; i++) {
    const n = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      n[j] ^= g[j];
      n[j + 1] ^= mul(g[j], EXP[i]);
    }
    g = n;
  }
  return g;
}

/* Palabras de corrección de error para un bloque de datos. */
function correccion(datos, cuantas) {
  const g = generador(cuantas);
  const r = [...datos, ...new Array(cuantas).fill(0)];
  for (let i = 0; i < datos.length; i++) {
    const c = r[i];
    if (c === 0) continue;
    for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], c);
  }
  return r.slice(datos.length);
}

/* ---- Codificación de los datos (modo byte) ---- */
function palabrasDe(texto) {
  const bytes = new TextEncoder().encode(texto);
  if (bytes.length > MAX_CARACTERES) {
    throw new Error(`El QR de la credencial admite ${MAX_CARACTERES} bytes y se le dieron ${bytes.length}`);
  }
  const bits = [];
  const empuja = (valor, n) => { for (let i = n - 1; i >= 0; i--) bits.push((valor >> i) & 1); };

  empuja(0b0100, 4);         // modo byte
  empuja(bytes.length, 8);   // contador de caracteres (versiones 1 a 9)
  bytes.forEach(b => empuja(b, 8));

  // Terminador y relleno hasta completar las palabras de datos
  const capacidad = PALABRAS_DATOS * 8;
  for (let i = 0; i < 4 && bits.length < capacidad; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);

  const palabras = [];
  for (let i = 0; i < bits.length; i += 8) {
    palabras.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  }
  const relleno = [0xec, 0x11];
  for (let i = 0; palabras.length < PALABRAS_DATOS; i++) palabras.push(relleno[i % 2]);
  return palabras;
}

/* ---- Patrones fijos ---- */
function lienzo() {
  const m = Array.from({ length: TAM }, () => new Array(TAM).fill(null)); // null = libre
  const fijo = (f, c, v) => { m[f][c] = v; };

  // Los tres patrones de búsqueda con su separador
  for (const [f0, c0] of [[0, 0], [0, TAM - 7], [TAM - 7, 0]]) {
    for (let f = -1; f <= 7; f++) {
      for (let c = -1; c <= 7; c++) {
        const ff = f0 + f, cc = c0 + c;
        if (ff < 0 || ff >= TAM || cc < 0 || cc >= TAM) continue;
        const borde = f === 0 || f === 6 || c === 0 || c === 6;
        const centro = f >= 2 && f <= 4 && c >= 2 && c <= 4;
        fijo(ff, cc, (borde || centro) && f >= 0 && f <= 6 && c >= 0 && c <= 6 ? 1 : 0);
      }
    }
  }
  // Patrones de tiempo
  for (let i = 8; i < TAM - 8; i++) {
    fijo(6, i, i % 2 === 0 ? 1 : 0);
    fijo(i, 6, i % 2 === 0 ? 1 : 0);
  }
  // Patrón de alineación. Para las versiones 2 a 6 los centros son 6 y 4V+10;
  // el de (6,6) cae dentro de un patrón de búsqueda, así que solo se dibuja
  // el otro, que en la versión 3 queda en (22,22).
  const cen = 4 * VERSION + 10;
  for (let f = -2; f <= 2; f++) {
    for (let c = -2; c <= 2; c++) {
      const borde = Math.abs(f) === 2 || Math.abs(c) === 2;
      fijo(cen + f, cen + c, borde || (f === 0 && c === 0) ? 1 : 0);
    }
  }
  // Módulo siempre oscuro
  fijo(4 * VERSION + 9, 8, 1);
  // Espacio reservado para la información de formato (se escribe al final)
  for (let i = 0; i <= 8; i++) {
    if (m[8][i] === null) fijo(8, i, 0);
    if (m[i][8] === null) fijo(i, 8, 0);
  }
  for (let i = 0; i < 8; i++) {
    if (m[TAM - 1 - i][8] === null) fijo(TAM - 1 - i, 8, 0);
    if (m[8][TAM - 1 - i] === null) fijo(8, TAM - 1 - i, 0);
  }
  return m;
}

/* Recorrido en zigzag de abajo a la derecha hacia arriba a la izquierda. */
function colocarDatos(reservado, bits) {
  const m = reservado.map(f => [...f]);
  let i = 0, subiendo = true;
  for (let col = TAM - 1; col > 0; col -= 2) {
    if (col === 6) col--; // la columna 6 es patrón de tiempo
    for (let k = 0; k < TAM; k++) {
      const fila = subiendo ? TAM - 1 - k : k;
      for (const c of [col, col - 1]) {
        if (m[fila][c] !== null) continue;
        m[fila][c] = i < bits.length ? bits[i] : 0;
        i++;
      }
    }
    subiendo = !subiendo;
  }
  return m;
}

const MASCARAS = [
  (f, c) => (f + c) % 2 === 0,
  (f) => f % 2 === 0,
  (f, c) => c % 3 === 0,
  (f, c) => (f + c) % 3 === 0,
  (f, c) => (Math.floor(f / 2) + Math.floor(c / 3)) % 2 === 0,
  (f, c) => ((f * c) % 2) + ((f * c) % 3) === 0,
  (f, c) => (((f * c) % 2) + ((f * c) % 3)) % 2 === 0,
  (f, c) => (((f + c) % 2) + ((f * c) % 3)) % 2 === 0,
];

/* Penalización del estándar: entre menos, mejor se lee. */
function penalizacion(m) {
  let p = 0;
  // Regla 1: cinco o más módulos iguales seguidos
  for (let i = 0; i < TAM; i++) {
    for (const leer of [(k) => m[i][k], (k) => m[k][i]]) {
      let run = 1;
      for (let k = 1; k < TAM; k++) {
        if (leer(k) === leer(k - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; }
        else run = 1;
      }
    }
  }
  // Regla 2: bloques de 2×2 del mismo color
  for (let f = 0; f < TAM - 1; f++) {
    for (let c = 0; c < TAM - 1; c++) {
      const v = m[f][c];
      if (v === m[f][c + 1] && v === m[f + 1][c] && v === m[f + 1][c + 1]) p += 3;
    }
  }
  // Regla 3: el patrón 1:1:3:1:1 con cuatro claros, que imita un patrón de búsqueda
  const A = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], B = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  const coincide = (leer, k, pat) => pat.every((v, j) => leer(k + j) === v);
  for (let i = 0; i < TAM; i++) {
    for (const leer of [(k) => m[i][k], (k) => m[k][i]]) {
      for (let k = 0; k + 11 <= TAM; k++) {
        if (coincide(leer, k, A) || coincide(leer, k, B)) p += 40;
      }
    }
  }
  // Regla 4: desbalance entre claros y oscuros
  const oscuros = m.flat().filter(v => v === 1).length;
  const porcentaje = (oscuros * 100) / (TAM * TAM);
  p += Math.floor(Math.abs(porcentaje - 50) / 5) * 10;
  return p;
}

/* Información de formato: nivel M (0b00) + máscara, con BCH(15,5). */
function bitsDeFormato(mascara) {
  const datos = (0b00 << 3) | mascara;
  let resto = datos << 10;
  for (let i = 4; i >= 0; i--) {
    if ((resto >> (i + 10)) & 1) resto ^= 0b10100110111 << i;
  }
  return ((datos << 10) | resto) ^ 0b101010000010010;
}

function escribirFormato(m, mascara) {
  const f = bitsDeFormato(mascara);
  const bit = (i) => (f >> i) & 1;
  // Primera copia: los bits bajos bajan por la columna 8 y los altos siguen
  // por la fila 8 hacia la izquierda, saltándose el patrón de tiempo.
  for (let i = 0; i <= 5; i++) m[i][8] = bit(i);
  m[7][8] = bit(6);
  m[8][8] = bit(7);
  m[8][7] = bit(8);
  for (let i = 9; i <= 14; i++) m[8][14 - i] = bit(i);
  // Segunda copia: ocho módulos sobre la fila 8 por la derecha y siete bajando
  // por la columna 8; el lugar que falta lo ocupa el módulo siempre oscuro.
  for (let i = 0; i <= 7; i++) m[8][TAM - 1 - i] = bit(i);
  for (let i = 8; i <= 14; i++) m[TAM - 15 + i][8] = bit(i);
}

/**
 * Devuelve la matriz del QR como arreglo de arreglos de 0 y 1.
 * `texto` admite hasta 42 bytes.
 */
export function matrizQR(texto) {
  const datos = palabrasDe(texto);
  const palabras = [...datos, ...correccion(datos, PALABRAS_EC)];
  const bits = [];
  palabras.forEach(p => { for (let i = 7; i >= 0; i--) bits.push((p >> i) & 1); });

  const reservado = lienzo();
  const base = colocarDatos(reservado, bits);

  let mejor = null, mejorP = Infinity;
  for (let k = 0; k < 8; k++) {
    const m = base.map((fila, f) => fila.map((v, c) => (reservado[f][c] === null && MASCARAS[k](f, c)) ? v ^ 1 : v));
    escribirFormato(m, k);
    const p = penalizacion(m);
    if (p < mejorP) { mejorP = p; mejor = m; }
  }
  return mejor;
}

export { TAM as TAMANO_QR, MAX_CARACTERES };
