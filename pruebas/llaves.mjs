/* Comprueba que las llaves primarias que usa el adaptador son las de la base.
 *
 *   npm run prueba:llaves
 *
 * No es una formalidad: con una llave equivocada, `update` toca cero filas sin
 * quejarse. La pantalla se ve bien —el cambio entró en memoria— y el dato se
 * pierde al recargar, que es la peor forma de fallar. Esto lee el esquema SQL
 * y lo compara, para que no haya que acordarse.
 */
import { readFileSync } from "fs";
import { LLAVES, TABLAS } from "../src/datos/llaves.js";

const sql = ["supabase/01-schema.sql", "supabase/07-invitaciones.sql", "supabase/10-acomodos.sql", "supabase/11-bloqueos.sql", "supabase/12-comunidad.sql", "supabase/13-captacion.sql", "supabase/15-planes.sql", "supabase/16-nomina.sql", "supabase/17-calificaciones.sql", "supabase/18-eventos.sql"]
  .map(f => readFileSync(f, "utf8")).join("\n");

let fallos = 0;
const prueba = (nombre, cond) => { if (!cond) { fallos++; console.log(`   ✗ ${nombre}`); } };

const delEsquema = {};
for (const m of sql.matchAll(/create table if not exists (\w+) \(([\s\S]*?)\n\);/g)) {
  const [, tabla, cuerpo] = m;
  const simple = [...cuerpo.matchAll(/^\s*(\w+)\s+[\w[\]. ]*primary key/gm)].map(x => x[1]);
  const compuesta = cuerpo.match(/primary key \(([^)]+)\)/);
  delEsquema[tabla] = simple.length ? simple[0] : compuesta ? compuesta[1].split(",").map(s => s.trim()) : null;
}

for (const [tabla, esperada] of Object.entries(delEsquema)) {
  const nuestra = LLAVES[tabla];
  const igual = Array.isArray(esperada)
    ? Array.isArray(nuestra) && esperada.join() === nuestra.join()
    : nuestra === esperada;
  prueba(`${tabla}: la llave es ${Array.isArray(esperada) ? esperada.join("+") : esperada}`, igual);
}

for (const t of TABLAS) prueba(`${t} tiene llave declarada`, !!LLAVES[t]);
for (const t of Object.keys(LLAVES)) prueba(`${t} es una tabla del almacén`, TABLAS.includes(t));

/* Y al revés: una tabla que el almacén usa pero que no está en ningún SQL.
 * Esto faltaba, y no es teórico: `acomodos` se agregó al almacén y esta prueba
 * siguió diciendo que todo estaba bien, porque solo miraba del esquema hacia el
 * código. En el sandbox una tabla así funciona —vive en memoria— y contra
 * Postgres falla hasta que alguien la usa. */
for (const t of TABLAS) prueba(`${t} existe en el esquema SQL`, new RegExp(`create table if not exists ${t} \\(`).test(sql));

if (fallos) { console.log(`\n${fallos} comprobaciones fallaron.`); process.exit(1); }
console.log(`Las ${TABLAS.length} tablas tienen la llave que dice el esquema.`);
