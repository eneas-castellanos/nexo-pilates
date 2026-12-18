/* Las áreas del estudio: que la base diga lo que dice `estudio.js`.
 *
 * Esta prueba existe por un error concreto (18-dic-2026), y lo reportó un socio
 * mientras cargaba el estudio: la guía dice que en *Áreas del estudio* hay una
 * sección de acomodos del área funcional, y a él no le aparecía. No le aparecía
 * nada de acomodos, en ninguna de las tres pantallas, porque las tres cuelgan de
 * `plano.editable` y en la base ese campo no estaba.
 *
 * `src/datos/estudio.js` lo tenía desde el primer día, así que en el sandbox se
 * veía perfecto. Lo que pasó es que `03-salas.sql` se GENERA de ese archivo y
 * nadie volvió a correr `npm run sql:salas` después de agregarlo: el jsonb que
 * se corrió en Supabase llevaba el plano de cuatro días antes. Un archivo que
 * dice «no editar a mano» y no tiene quien avise cuando su fuente se mueve se
 * desfasa en silencio, y el síntoma aparece a kilómetros de la causa —una
 * sección que falta en una pantalla, sin un solo error en la consola—.
 *
 * Lo que se comprueba:
 *   1. que el SQL del repo sea, letra por letra, lo que el generador arma hoy;
 *   2. que el área funcional llegue a la base con `editable`, que es lo único
 *      que enciende las pantallas de acomodos —nombradas leyendo `src/`, no de
 *      una lista escrita aquí, para que una cuarta se nombre sola—;
 *   3. que el reformer NO lo tenga: sus camas están atornilladas al piso;
 *   4. que los ids sean los mismos de siempre, o un respaldo del sandbox deja
 *      de entrar en la base;
 *   5. que los acomodos de `10-acomodos.sql` cuelguen de un área editable, que
 *      es la otra mitad de lo mismo: un acomodo en un área que no se acomoda no
 *      lo ve nadie.
 */
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { AREAS } from "../src/datos/estudio.js";
import { construirSQL, ARCHIVO_SQL } from "../supabase/generar-salas.mjs";

let fallos = 0, hechas = 0;
const ok = (c, m) => { hechas++; if (c) console.log("  ✓ " + m); else { fallos++; console.log("  ✗ " + m); } };

const sql = readFileSync(ARCHIVO_SQL, "utf8");
const funcional = AREAS.find(a => a.tipo === "funcional");
const reformer = AREAS.find(a => a.tipo === "reformer");

/* ---- 1. El archivo generado está al día ---- */
console.log("\nEl SQL generado contra su fuente");
const alDia = sql === construirSQL();
ok(alDia, "03-salas.sql es lo que `npm run sql:salas` arma de estudio.js");
if (!alDia) console.log("    → córrelo (`npm run sql:salas`) y vuelve a correrlo en Supabase:\n" +
                        "      mientras no lo hagas, la base sigue con el plano viejo.");

/* ---- 2 y 3. `editable`, que es lo que encendió la alarma ---- */
console.log("\nEl campo del que cuelgan los acomodos");

/* La condición se lee de `consultas.js`, no se copia: si deja de ser
   `plano.editable`, esta prueba estaría cuidando un campo que ya no decide
   nada y lo diría con todas sus letras. */
const consultas = readFileSync(new URL("../src/datos/consultas.js", import.meta.url), "utf8");
ok(/export const esEditable = s => .*\(s\.plano \|\| \{\}\)\.editable/.test(consultas),
   "`q.esEditable` sigue siendo `plano.editable` (si cambió, esta prueba hay que rehacerla)");

/* Quién depende de ella, leído de las vistas: así una pantalla nueva entra sola
   en el mensaje de este fallo, que es justamente lo que nadie supo el 18-dic. */
const vistas = [];
(function barrer(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const ruta = new URL(e.name + (e.isDirectory() ? "/" : ""), dir);
    if (e.isDirectory()) barrer(ruta);
    else if (e.name.endsWith(".jsx") && readFileSync(ruta, "utf8").includes("esEditable")) vistas.push(e.name);
  }
})(new URL("../src/vistas/", import.meta.url));

const funcionalEditable = /"editable":true/.test(sql.split("'funcional',")[1] || "");
ok(funcionalEditable, `el área funcional llega a la base con editable:true — de ahí cuelgan ${vistas.join(", ")}`);
ok(funcional.plano.editable === true, "y estudio.js, que es de donde sale, también lo tiene");
ok(vistas.length >= 3, `al menos las tres pantallas de acomodos lo consultan (hoy ${vistas.length}: ${vistas.join(", ")})`);

ok(!/"editable":true/.test(sql.split("'reformer',")[1].split("'funcional',")[0]),
   "el reformer NO es editable: sus camas están atornilladas al piso");
ok(!reformer.plano.editable, "y en estudio.js tampoco");

/* ---- 4. Los ids no se mueven ---- */
console.log("\nLos ids, que son el puente con el sandbox");
for (const a of AREAS) ok(sql.includes(`'${a.id}'`), `${a.nombre} conserva su id (un respaldo del sandbox entra en la base)`);

/* ---- 5. Los acomodos cuelgan de un área que sí se acomoda ---- */
console.log("\nLos acomodos sembrados");
const acomodos = readFileSync(new URL("../supabase/10-acomodos.sql", import.meta.url), "utf8");
const sembrados = [...acomodos.matchAll(/\('[^']+', '([^']+)', '([^']+)'/g)];
ok(sembrados.length > 0, `10-acomodos.sql siembra ${sembrados.length} acomodos de arranque`);
ok(sembrados.every(([, salaId]) => salaId === funcional.id),
   "todos cuelgan del área funcional, que es la editable (si no, no los vería nadie)");

/* ---- Veredicto ---- */
if (fallos) {
  console.log(`\n${fallos} de ${hechas} comprobaciones fallaron.`);
  if (!alDia) {
    try {
      const nuevo = construirSQL();
      const viejas = sql.split("\n"), nuevas = nuevo.split("\n");
      const i = viejas.findIndex((l, n) => l !== nuevas[n]);
      if (i >= 0) console.log(`\nPrimera diferencia, renglón ${i + 1}:\n  repo:      ${viejas[i]?.slice(0, 120)}\n  estudio.js: ${nuevas[i]?.slice(0, 120)}`);
    } catch { /* el detalle es cortesía: el fallo ya quedó dicho */ }
  }
  process.exit(1);
}
console.log(`\nLas ${hechas} comprobaciones de las áreas pasan: el SQL está al día con estudio.js.`);
