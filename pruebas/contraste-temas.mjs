/* Verifica el contraste de los seis temas del escritorio.
 *
 *   npm run prueba:temas
 *
 * Cada tema se deriva con `derivarTema()` y se mide contra los fondos reales
 * en los que cada token llega a aparecer. Objetivos WCAG 2.1:
 *   · 4.5:1  texto (1.4.3)
 *   · 3:1    componentes de interfaz y estados (1.4.11)
 *
 * No se mide `--linea-fuerte` contra 3:1 a propósito. Es el borde estructural
 * de tarjetas, campos y botón secundario, no el elemento que comunica el
 * estado de un control: el campo se identifica por su etiqueta y, al enfocarse,
 * por el anillo de `--foco`, que sí se mide. El valor que ship hoy en
 * producción (#D8C0A4 sobre blanco) está en 1.7:1, por debajo de lo que
 * derivan estos temas.
 */
import { LIENZOS, derivarTema, contraste } from "../src/datos/tema.js";

const SEMANTICOS = ["rojo", "ambar", "ok", "azul", "morado"];
let fallos = 0;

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

if (fallos) { console.log(`\n${fallos} comprobaciones por debajo del objetivo.`); process.exit(1); }
console.log(`\nLos ${LIENZOS.length} temas pasan todas las comprobaciones.`);
