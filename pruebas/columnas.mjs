/* Comprueba que lo que la aplicación escribe existe en la base.
 *
 *   npm run prueba:columnas
 *
 * Mientras los datos vivían en `localStorage`, un campo de más no molestaba a
 * nadie: el objeto se guardaba entero y listo. Contra Postgres, una columna
 * que no existe hace fallar la escritura completa —y como la pantalla ya pintó
 * el cambio, la persona cree que guardó—. Esto lee el esquema SQL y los
 * objetos que `api.js` manda al almacén, y los compara.
 *
 * Es un análisis de texto, no un intérprete: solo alcanza a los objetos
 * escritos a la vista en la llamada. Lo que se arma en una variable o entra
 * por `...spread` no lo puede ver, así que esto quita errores obvios, no
 * sustituye a probar contra la base.
 */
import { readFileSync } from "fs";

const sql = ["supabase/01-schema.sql", "supabase/05-auth.sql", "supabase/07-invitaciones.sql", "supabase/10-acomodos.sql", "supabase/11-bloqueos.sql", "supabase/12-comunidad.sql", "supabase/13-captacion.sql", "supabase/15-planes.sql", "supabase/16-nomina.sql", "supabase/17-calificaciones.sql", "supabase/18-eventos.sql"]
  .map(f => readFileSync(f, "utf8")).join("\n");

const columnas = {};
for (const m of sql.matchAll(/create table if not exists (\w+) \(([\s\S]*?)\n\);/g)) {
  const [, tabla, cuerpo] = m;
  const set = new Set();
  for (let linea of cuerpo.split("\n")) {
    linea = linea.trim();
    if (!linea || linea.startsWith("--") || /^(constraint|unique|primary key|check)\b/.test(linea)) continue;
    const c = linea.match(/^(\w+)\s+\S/);
    if (c) set.add(c[1]);
  }
  columnas[tabla] = set;
}
for (const m of sql.matchAll(/alter table (\w+) add column if not exists (\w+)/g)) {
  (columnas[m[1]] ??= new Set()).add(m[2]);
}

const api = readFileSync("src/datos/api.js", "utf8");
/* Solo las claves del primer nivel. Lo que va dentro de otro objeto no es una
   columna: `congelados: [{ fecha, dias }]` es un jsonb, y `dias` vive dentro
   del valor, no en la tabla. */
const claves = cuerpo => {
  let plano = cuerpo, antes;
  do { antes = plano; plano = plano.replace(/\{[^{}]*\}/g, ""); } while (plano !== antes);
  return [...plano.matchAll(/(?:^|,)\s*(\w+)\s*:/g)].map(x => x[1]);
};

let fallos = 0, revisadas = 0;
const prueba = (nombre, cond) => { if (!cond) { fallos++; console.log(`   ✗ ${nombre}`); } };

const OBJETO = "\\{([^{}]*(?:\\{[^{}]*\\}[^{}]*)*)\\}";

for (const m of api.matchAll(new RegExp(`almacen\\.(?:insertar|insertarVarias)\\(\\s*"(\\w+)"\\s*,\\s*${OBJETO}`, "g"))) {
  const [, tabla, cuerpo] = m;
  prueba(`la tabla ${tabla} existe`, !!columnas[tabla]);
  if (!columnas[tabla]) continue;
  revisadas++;
  for (const k of claves(cuerpo)) prueba(`${tabla}.${k} existe en la base (se inserta)`, columnas[tabla].has(k));
}

for (const m of api.matchAll(new RegExp(`almacen\\.actualizar\\(\\s*"(\\w+)"\\s*,\\s*[^,]+,\\s*${OBJETO}`, "g"))) {
  const [, tabla, cuerpo] = m;
  if (!columnas[tabla]) { prueba(`la tabla ${tabla} existe`, false); continue; }
  revisadas++;
  for (const k of claves(cuerpo)) prueba(`${tabla}.${k} existe en la base (se actualiza)`, columnas[tabla].has(k));
}

for (const m of api.matchAll(/almacen\.upsertPor\(\s*"(\w+)"\s*,\s*"(\w+)"/g)) {
  const [, tabla, llave] = m;
  prueba(`${tabla}.${llave} existe (llave del upsert)`, columnas[tabla]?.has(llave));
}

if (fallos) { console.log(`\n${fallos} comprobaciones fallaron.`); process.exit(1); }
console.log(`Las ${revisadas} escrituras legibles de api.js usan columnas que existen.`);
