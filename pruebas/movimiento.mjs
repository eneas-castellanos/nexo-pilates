/* Verifica que el movimiento de la interfaz se pueda apagar.
 *
 *   npm run prueba:movimiento
 *
 * Lee `src/estilos.css` y comprueba cinco cosas:
 *
 *   1. Que no quede ninguna animación `infinite`. La WCAG 2.2.2 pide poder
 *      detener el movimiento que arranca solo y dura más de cinco segundos; una
 *      animación sin fin no se detiene nunca y no hay con qué pararla. El icono
 *      del cumpleaños latió así durante meses sin que nada avisara.
 *   2. Que exista el bloque `prefers-reduced-motion`.
 *   3. Que toda animación con desplazamiento dentro —un `transform` en sus
 *      fotogramas— tenga alternativa en ese bloque.
 *   4. Que toda regla que mueve algo (un `transform` que desplaza, gira o
 *      escala) y que de verdad se anima —porque es un `:hover`/`:active`, o
 *      porque lleva su propia `transition`— quede neutralizada ahí.
 *   5. Que el desplazamiento suave vuelva a ser instantáneo.
 *
 * LO QUE ESTA PRUEBA NO VE, dicho aquí para que nadie la crea más lista de lo
 * que es: lee texto, no resuelve la cascada. Si el `transform` vive en una
 * regla y la `transition` que lo anima en otra —como la flecha del menú, que
 * gira al plegar un grupo—, no las junta. Centrar con `translate(-50%)` no
 * cuenta como movimiento: es colocación, no animación.
 */
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/estilos.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Corta un bloque `@algo{…}` completo, contando llaves. */
function bloque(texto, desde) {
  const ini = texto.indexOf("{", desde);
  let n = 0;
  for (let i = ini; i < texto.length; i++) {
    if (texto[i] === "{") n++;
    else if (texto[i] === "}" && --n === 0) return { cuerpo: texto.slice(ini + 1, i), fin: i + 1 };
  }
  return null;
}

const iRed = css.search(/@media\s*\(\s*prefers-reduced-motion/);
const red = iRed >= 0 ? bloque(css, iRed) : null;
let resto = red ? css.slice(0, iRed) + css.slice(red.fin) : css;

/** Los `@keyframes`, aparte: sus fotogramas no son reglas de estilo. */
const marcos = new Map();
for (let i = resto.search(/@keyframes\s/); i >= 0; i = resto.search(/@keyframes\s/)) {
  const nombre = resto.slice(i).match(/@keyframes\s+([\w-]+)/)[1];
  const b = bloque(resto, i);
  marcos.set(nombre, b.cuerpo);
  resto = resto.slice(0, i) + resto.slice(b.fin);
}

/** Las reglas más internas: `selector{declaraciones}`. */
const reglas = t => [...t.matchAll(/([^{}@]+?)\{([^{}]*)\}/g)]
  .map(m => ({ sel: m[1].trim().replace(/\s+/g, " "), dec: m[2] }))
  .filter(r => r.sel && !/^\d/.test(r.sel));

const fuera = reglas(resto);
const dentro = red ? reglas(red.cuerpo) : [];
const selsDentro = new Set(dentro.flatMap(r => r.sel.split(",").map(x => x.trim())));

/** Un `transform` que mueve: descontado el centrado, aún desplaza, gira o escala. */
const mueve = dec => (dec.match(/transform\s*:([^;}]*)/g) || [])
  .some(v => /translate|scale|rotate/.test(v.replace(/translate[XY]?\(\s*-?50%\s*(,\s*-?50%\s*)?\)/g, "")));

let fallos = 0;
const mal = (titulo, lista) => {
  if (!lista.length) return;
  console.log(`   ✗ ${titulo}`);
  for (const l of lista) console.log(`       ${l}`);
  fallos += lista.length;
};

console.log("── Movimiento ──");

mal("animaciones sin fin (WCAG 2.2.2)",
  fuera.filter(r => /animation[^;}]*\binfinite\b/.test(r.dec)).map(r => r.sel));

if (!red) { console.log("   ✗ no existe el bloque @media (prefers-reduced-motion: reduce)"); fallos++; }

const espaciales = [...marcos].filter(([, c]) => mueve(c)).map(([n]) => n);
mal("animaciones con desplazamiento sin alternativa",
  fuera.filter(r => espaciales.some(n => new RegExp("animation[^;}]*\\b" + n + "\\b").test(r.dec)))
    .filter(r => !r.sel.split(",").some(x => selsDentro.has(x.trim())))
    .map(r => r.sel));

mal("reglas que mueven y no se detienen",
  fuera.filter(r => mueve(r.dec) && (/:hover|:active/.test(r.sel) || /transition\s*:[^;}]*(transform|all)/.test(r.dec)))
    .filter(r => !r.sel.split(",").some(x => selsDentro.has(x.trim())))
    .map(r => r.sel));

if (/scroll-behavior\s*:\s*smooth/.test(resto) && !(red && /scroll-behavior\s*:\s*auto/.test(red.cuerpo))) {
  console.log("   ✗ `scroll-behavior:smooth` sin volver a `auto`"); fallos++;
}

console.log(`   ${marcos.size} animaciones (${espaciales.length} con desplazamiento), ${fuera.filter(r => mueve(r.dec)).length} reglas que mueven, ${dentro.length} contrapartidas`);
if (fallos) { console.log(`\n${fallos} comprobaciones por debajo del objetivo.`); process.exit(1); }
console.log("\nTodo el movimiento termina solo y tiene con qué apagarse.");
