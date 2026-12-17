/* Verifica el contraste de las combinaciones de color del escritorio.
 *
 *   npm run prueba:temas
 *
 * Son tres pasadas. La primera mide a fondo los seis lienzos con la barra y el
 * acento en automático, que es la combinación por omisión. Las otras dos
 * barren lo que el estudio puede elegir a mano en *Sistema → Colores*: los
 * siete tonos de barra y los siete de acento, contra cada lienzo. Sin esas dos
 * pasadas, el módulo de colores dejaría elegir combinaciones ilegibles y nadie
 * se enteraría hasta verlo en pantalla.
 *
 * Cada tema se deriva con `derivarTema()` y se mide contra los fondos reales
 * en los que cada token llega a aparecer. Objetivos WCAG 2.1:
 *   · 4.5:1  texto (1.4.3)
 *   · 3:1    componentes de interfaz y estados (1.4.11)
 *
 * No se mide `--linea-fuerte` contra 3:1 a propósito. Es el borde estructural
 * de tarjetas, campos y botón secundario, no el elemento que comunica el
 * estado de un control: el campo se identifica por su etiqueta y, al enfocarse,
 * por el borde en `--verde`, que sí se mide. El valor que ship hoy en
 * producción (#D8C0A4 sobre blanco) está en 1.7:1, por debajo de lo que
 * derivan estos temas.
 *
 * Tampoco se mide `--foco` —el halo translúcido del campo— y no es un olvido:
 * es decoración encima del borde, que es el que identifica el estado. El
 * anillo de foco de botones y enlaces, en cambio, sí se mide, porque ahí no
 * hay nada más: es `--verde` sobre el fondo donde se posa el control, y
 * `--barra-txt` en la barra lateral. Son los renglones «anillo de foco».
 */
import { LIENZOS, TONOS, derivarTema, contraste, tintaAvatar } from "../src/datos/tema.js";
import { AV_COLORES } from "../src/utiles.js";

const SEMANTICOS = ["rojo", "ambar", "ok", "azul", "morado", "ocupado"];
/** Lo elegible en el módulo de colores: automático más los seis tonos del manual. */
const ELEGIBLES = ["auto", ...TONOS.map(x => x.id)];
const nombreTono = id => (id === "auto" ? "automático" : TONOS.find(x => x.id === id).nombre);
let fallos = 0;

/** Mide una lista de [nombre, color, fondo, objetivo] y reporta las que no llegan. */
function medir(titulo, pruebas) {
  const malas = pruebas.filter(([, a, b, objetivo]) => contraste(a, b) < objetivo);
  if (!malas.length) return 0;
  console.log(`   ${titulo}`);
  for (const [nombre, a, b, objetivo] of malas) {
    console.log(`     ✗ ${nombre.padEnd(34)} ${a} / ${b}  ${contraste(a, b).toFixed(2)} < ${objetivo}`);
  }
  return malas.length;
}

for (const L of LIENZOS) {
  const v = derivarTema(L.id);
  const sup = v["--blanco"], lienzo = v["--crema"];

  const pruebas = [
    // Texto sobre las dos superficies de la app
    ["tinta sobre superficie", v["--tinta"], sup, 4.5],
    ["tinta sobre lienzo", v["--tinta"], lienzo, 4.5],
    ["tinta sobre tinte de clase", v["--tinta"], v["--verde-tinte"], 4.5],
    // Texto secundario: aparece sobre cuatro fondos
    ["gris sobre superficie", v["--gris"], sup, 4.5],
    ["gris sobre lienzo", v["--gris"], lienzo, 4.5],
    ["gris sobre chip gris", v["--gris"], v["--arena"], 4.5],
    ["gris sobre fila en hover", v["--gris"], v["--arena-sutil"], 4.5],
    ["terra sobre superficie", v["--terra"], sup, 4.5],
    ["terra sobre lienzo", v["--terra"], lienzo, 4.5],
    // Botón primario y su hover
    ["texto del botón primario", v["--btn-txt"], v["--verde-osc"], 4.5],
    ["texto del botón en hover", v["--btn-txt"], v["--bosque"], 4.5],
    // Barra lateral
    ["texto de la barra lateral", v["--barra-txt"], v["--barra-a"], 4.5],
    ["texto de la barra sobre su final", v["--barra-txt"], v["--barra-b"], 4.5],
    // Componentes de interfaz (3:1)
    ["acento sobre superficie", v["--verde"], sup, 3],
    ["acento sobre lienzo", v["--verde"], lienzo, 3],
    // El anillo de foco del teclado es `--verde` con `outline-offset`, así que
    // su único vecino es el FONDO donde se posa el control. Los dos de arriba
    // cubren la tarjeta y el lienzo; falta la fila en hover, que es el tercer
    // fondo bajo un botón —`.alerta-item:hover` y `tr:hover td`— y el del
    // plano de la sala. En la barra lateral el anillo es `--barra-txt`, ya
    // medido a 4.5:1 contra los dos extremos de su degradado.
    ["anillo de foco sobre fila en hover", v["--verde"], v["--arena-sutil"], 3],
    // Pares semánticos. No se mide la tinta semántica contra el lienzo: un
    // color de estado nunca aparece suelto sobre el fondo de la página, va
    // siempre como tinta sobre su fondo pálido, que es opaco y tapa el lienzo
    // (la regla «The Pale Pair Rule» de DESIGN.md). Lo que sí debe cumplirse
    // es que ese fondo pálido se despegue del lienzo. El umbral es bajo (1.05)
    // porque en los pares cálidos la separación la hace el tono, no la
    // luminancia: el verde ok sobre alabastro ya convive así en producción.
    ...SEMANTICOS.flatMap(k => [
      [`${k} sobre su fondo pálido`, v[`--${k}`], v[`--${k}-bg`], 4.5],
      [`${k} sobre superficie`, v[`--${k}`], sup, 4.5],
      [`fondo de ${k} separado del lienzo`, v[`--${k}-bg`], lienzo, 1.05],
    ]),
  ];

  const malas = pruebas.filter(([, a, b, objetivo]) => contraste(a, b) < objetivo);
  const estado = malas.length ? `${malas.length} por debajo` : "todo en objetivo";
  console.log(`\n${L.nombre.padEnd(15)} lienzo ${lienzo}  superficie ${sup}  → ${estado}`);
  for (const [nombre, a, b, objetivo] of malas) {
    fallos++;
    console.log(`   ✗ ${nombre.padEnd(34)} ${a} / ${b}  ${contraste(a, b).toFixed(2)} < ${objetivo}`);
  }
}

/* ---- Barras elegibles ----
 * La barra lateral lleva texto, así que su tinta necesita 4.5:1 contra los dos
 * extremos del degradado. La pleca del elemento activo es un componente de
 * interfaz: 3:1 contra el fondo de la barra. El filete del borde no se mide,
 * por lo mismo que `--linea-fuerte`: es estructura, no estado.
 */
console.log("\n── Barra lateral ──");
let fallosBarra = 0;
for (const L of LIENZOS) {
  for (const barra of ELEGIBLES) {
    const v = derivarTema(L.id, { barra });
    fallosBarra += medir(`${L.nombre} · barra ${nombreTono(barra)}`, [
      ["texto de la barra", v["--barra-txt"], v["--barra-a"], 4.5],
      ["texto sobre el final del degradado", v["--barra-txt"], v["--barra-b"], 4.5],
      ["pleca del elemento activo", v["--barra-marca"], v["--barra-a"], 3],
    ]);
  }
}
console.log(`   ${LIENZOS.length * ELEGIBLES.length} combinaciones → ${fallosBarra ? `${fallosBarra} por debajo` : "todas en objetivo"}`);
fallos += fallosBarra;

/* ---- Acentos elegibles ----
 * El acento no es texto (3:1 contra las dos superficies), pero de él sale
 * `--verde-tinte`, que es el fondo de la tarjeta de clase en la agenda y sí
 * lleva texto encima.
 */
console.log("\n── Acento ──");
let fallosAcento = 0;
for (const L of LIENZOS) {
  for (const acento of ELEGIBLES) {
    const v = derivarTema(L.id, { acento });
    fallosAcento += medir(`${L.nombre} · acento ${nombreTono(acento)}`, [
      ["acento sobre superficie", v["--verde"], v["--blanco"], 3],
      ["acento sobre lienzo", v["--verde"], v["--crema"], 3],
      ["anillo de foco sobre fila en hover", v["--verde"], v["--arena-sutil"], 3],
      ["tinta sobre el tinte de clase", v["--tinta"], v["--verde-tinte"], 4.5],
      // El acento TAMBIÉN se usa como texto —los números «(01)» del índice
      // editorial—, y ahí el mínimo es 4.5:1, no los 3:1 de arriba. Son dos
      // renglones aparte y no una corrección del anterior, porque las dos
      // cosas son ciertas: el mismo tono vale como componente y no como texto.
      ["acento como texto sobre superficie", v["--verde-txt"], v["--blanco"], 4.5],
      ["acento como texto sobre lienzo", v["--verde-txt"], v["--crema"], 4.5],
    ]);
  }
}
console.log(`   ${LIENZOS.length * ELEGIBLES.length} combinaciones → ${fallosAcento ? `${fallosAcento} por debajo` : "todas en objetivo"}`);
fallos += fallosAcento;

/* ---- Iniciales del avatar ----
 * El fondo del avatar no sale del tema: lo reparte `colorDeNombre()` entre los
 * siete de `AV_COLORES`, o lo fija `clientes.color` a mano. Por eso ninguna de
 * las pasadas de arriba lo medía, y por eso el blanco escrito en `.avatar` se
 * quedó en 3.54:1 sobre #8b8880 durante meses. La segunda tanda son tonos
 * capturados a mano, incluidos los medios, que son los que no admiten ni la
 * tinta clara ni la oscura y obligan a ahondar.
 */
console.log("\n── Iniciales del avatar ──");
const A_MANO = ["#FAF5EF", "#E8C1C5", "#F8D1AA", "#AA794D", "#3B1C24", "#241F20",
  "#808080", "#949494", "#767676", "#00AEC7", "#FA4616", "#ffffff", "#000000"];
let fallosAvatar = 0;
for (const fondo of [...AV_COLORES, ...A_MANO]) {
  fallosAvatar += medir(`avatar sobre ${fondo}`, [
    ["iniciales sobre su fondo", tintaAvatar(fondo), fondo, 4.5],
  ]);
}
console.log(`   ${AV_COLORES.length} de la paleta + ${A_MANO.length} capturados a mano → ${fallosAvatar ? `${fallosAvatar} por debajo` : "todos en objetivo"}`);
fallos += fallosAvatar;

if (fallos) { console.log(`\n${fallos} comprobaciones por debajo del objetivo.`); process.exit(1); }
console.log(`\nLos ${LIENZOS.length} temas y sus ${LIENZOS.length * ELEGIBLES.length * 2} combinaciones de barra y acento pasan todas las comprobaciones.`);
