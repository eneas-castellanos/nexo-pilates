/* Las vistas públicas: que el sandbox y Postgres digan lo mismo.
 *
 * Esta prueba existe por un error concreto (14-dic-2026): las cinco vistas se
 * crearon en la base, con sus `grant`, y la aplicación no leía ninguna. No se
 * notó porque los únicos con cuenta eran administradores, a quienes la RLS les
 * abre `clientes` entera; el día que entrara la primera alumna, su ranking
 * habría tenido un renglón.
 *
 * Lo que se comprueba:
 *   1. que las columnas del `create view` y las de la derivación del sandbox
 *      sean **las mismas**, leyendo el SQL de verdad y no una copia;
 *   2. que ninguna vista esté en `LLAVES` —eso la volvería destino de la cola
 *      de escritura, y una vista no se escribe—;
 *   3. que la derivación respete las reglas que el SQL respeta: el
 *      consentimiento, el recorte del nombre, las fechas del concurso.
 */
import { readFileSync } from "node:fs";
import { VISTAS, derivar } from "../src/datos/vistas.js";
import { LLAVES } from "../src/datos/llaves.js";

let fallos = 0, hechas = 0;
const ok = (c, m) => { hechas++; if (c) console.log("  ✓ " + m); else { fallos++; console.log("  ✗ " + m); } };

/* ---- Leer las columnas que declara un `create view` del SQL ---- */
function columnasDelSQL(archivo, vista) {
  let sql = readFileSync(new URL("../supabase/" + archivo, import.meta.url), "utf8");
  /* Fuera los comentarios de línea ANTES de contar paréntesis. En este repo
     los comentarios explican el porqué de cada decisión y están llenos de
     comas, paréntesis y apóstrofos: contarlos descuadra la profundidad y el
     lector se traga el resto del archivo. */
  sql = sql.split("\n").map(l => {
    let fuera = true;
    for (let i = 0; i < l.length - 1; i++) {
      if (l[i] === "'") fuera = !fuera;
      else if (fuera && l[i] === "-" && l[i + 1] === "-") return l.slice(0, i);
    }
    return l;
  }).join("\n");

  const re = new RegExp("create\\s+(?:or\\s+replace\\s+)?view\\s+" + vista + "\\b[^;]*?\\bas\\b", "i");
  const m = re.exec(sql);
  if (!m) throw new Error("no encontré la vista " + vista + " en " + archivo);
  const cuerpo = sql.slice(m.index + m[0].length);

  /* El select de primer nivel. Se busca a profundidad 0 para saltarse tanto
     los sub-selects como el CTE de `conversion_pruebas`, cuyo primer `select`
     vive dentro del paréntesis del `with`. */
  let prof = 0, comilla = false, ini = -1, fin = -1;
  for (let i = 0; i < cuerpo.length; i++) {
    const ch = cuerpo[i];
    if (ch === "'") { comilla = !comilla; continue; }
    if (comilla) continue;
    if (ch === "(") { prof++; continue; }
    if (ch === ")") { prof--; continue; }
    if (prof !== 0) continue;
    if (ini < 0 && /^select\b/i.test(cuerpo.slice(i, i + 7))) { ini = i + 6; continue; }
    if (ini >= 0 && /^\s+from\b/i.test(cuerpo.slice(i, i + 12))) { fin = i; break; }
  }
  if (ini < 0 || fin < 0) throw new Error("no pude leer la lista de columnas de " + vista);
  const lista = cuerpo.slice(ini, fin);

  const partes = []; let act = ""; prof = 0; comilla = false;
  for (const ch of lista) {
    if (ch === "'") comilla = !comilla;
    if (!comilla) { if (ch === "(") prof++; else if (ch === ")") prof--; }
    if (ch === "," && prof === 0 && !comilla) { partes.push(act); act = ""; } else act += ch;
  }
  if (act.trim()) partes.push(act);

  return partes.map(p => {
    const t = p.trim().replace(/\s+/g, " ");
    const alias = /\bas\s+([a-z_][a-z0-9_]*)\s*$/i.exec(t);
    if (alias) return alias[1];
    return t.split(".").pop().trim();
  });
}

const DONDE = {
  ranking_publico: "14-vistas.sql",
  equipos_marcador: "12-comunidad.sql",
  profesores_publico: "01-schema.sql",
  alumnos_de_mis_clases: "02-rls.sql",
  conversion_pruebas: "19-vistas-que-no-filtran.sql",
  // Las dos vigentes son las del 19: el 17 y el 13 las crearon sin filtrar.
  mis_calificaciones: "19-vistas-que-no-filtran.sql",
};

/* ---- Un estudio chiquito con todo lo que las reglas tocan ---- */
const hoy = new Date().toISOString().slice(0, 10);
const mes = hoy.slice(0, 7) + "-01";
const anioPasado = (Number(hoy.slice(0, 4)) - 1) + "-06-15";

const t = {
  clientes: [
    { id: "c1", codigo: "A1", nombre: "Ana Torres Luna", telefono: "55", foto_path: "f1", activo: true, ranking_consentimiento: "nombre", origen: "instagram" },
    { id: "c2", codigo: "A2", nombre: "Carla Mendoza",   telefono: "56", foto_path: "f2", activo: true, ranking_consentimiento: "inicial" },
    { id: "c3", codigo: "A3", nombre: "Diana Ruiz",      telefono: "57", foto_path: "f3", activo: true, ranking_consentimiento: "no" },
    { id: "c4", codigo: "A4", nombre: "Elsa Paz",        telefono: "58", foto_path: "f4", activo: true, ranking_consentimiento: null },
    { id: "c5", codigo: "A5", nombre: "Baja Pérez",      telefono: "59", foto_path: "f5", activo: false, ranking_consentimiento: "nombre" },
    { id: "c6", codigo: "A6", nombre: "Sol",             telefono: "60", foto_path: "f6", activo: true,  ranking_consentimiento: "inicial" },
  ],
  profesores: [
    { id: "p1", nombre: "Mariana", especialidades: "mat", color: "#111", bio: "b", foto_path: "pf", activo: true, pago_fijo: 9999 },
    { id: "p2", nombre: "Inactiva", especialidades: "", color: "#222", bio: "", foto_path: null, activo: false },
  ],
  clases: [
    { id: "k1", fecha: mes },
    { id: "k2", fecha: mes },
    { id: "k3", fecha: anioPasado },
    // Para `mis_calificaciones`: una clase con instructor.
    { id: "k4", fecha: mes, profesor_id: "p1" },
  ],
  reservas: [
    { clase_id: "k1", cliente_id: "c1", estado: "asistio" },
    { clase_id: "k2", cliente_id: "c1", estado: "asistio" },
    { clase_id: "k3", cliente_id: "c1", estado: "asistio" },
    { clase_id: "k1", cliente_id: "c2", estado: "asistio" },
    { clase_id: "k1", cliente_id: "c3", estado: "asistio" },
    { clase_id: "k1", cliente_id: "c5", estado: "asistio" },
    { clase_id: "k2", cliente_id: "c4", estado: "falta" },
    { clase_id: "k1", cliente_id: "c6", estado: "asistio" },
    /* Las tres de abajo son de `c9`, que **no está en `clientes`** a propósito:
       así este bloque le da filas a `mis_calificaciones` sin moverle el conteo
       a ninguna de las otras cinco vistas, que recorren `clientes`. */
    { id: "rc1", clase_id: "k4", cliente_id: "c9", estado: "asistio" },
    { id: "rc2", clase_id: "k4", cliente_id: "c9", estado: "asistio" },
    { id: "rc3", clase_id: "k4", cliente_id: "c9", estado: "asistio" },
  ],
  equipos: [{ id: "e1", nombre: "Azules", color: "#00AEC7", desde: mes, hasta: null }],
  equipo_miembros: [{ equipo_id: "e1", cliente_id: "c1" }, { equipo_id: "e1", cliente_id: "c2" }],
  // Tres, que es justo el umbral del `having` de la vista.
  calificaciones: [
    { id: "x1", reserva_id: "rc1", estrellas: 5 },
    { id: "x2", reserva_id: "rc2", estrellas: 4 },
    { id: "x3", reserva_id: "rc3", estrellas: 3 },
  ],
  compras: [
    { cliente_id: "c1", es_prueba: true,  fecha_compra: anioPasado },
    { cliente_id: "c1", es_prueba: false, fecha_compra: mes },
    { cliente_id: "c2", es_prueba: true,  fecha_compra: mes },
  ],
};

console.log("\nLas vistas públicas\n");

console.log("Las columnas del SQL y las del sandbox son las mismas");
const d = derivar(t);
for (const v of VISTAS) {
  const esperadas = columnasDelSQL(DONDE[v], v).sort();
  const filas = d[v];
  if (!filas.length) { ok(false, v + ": la derivación no produjo ni una fila, no se pueden comparar columnas"); continue; }
  const dadas = Object.keys(filas[0]).sort();
  const faltan = esperadas.filter(c => !dadas.includes(c));
  const sobran = dadas.filter(c => !esperadas.includes(c));
  ok(!faltan.length && !sobran.length,
    v + " · " + esperadas.length + " columnas" + (faltan.length ? " — FALTAN: " + faltan : "") + (sobran.length ? " — SOBRAN: " + sobran : ""));
}

console.log("\nUna vista no se escribe");
for (const v of VISTAS) ok(!(v in LLAVES), v + " no está en LLAVES");

console.log("\nEl ranking respeta el consentimiento");
const r = d.ranking_publico;
const porId = Object.fromEntries(r.map(x => [x.id, x]));
ok(!!porId.c1, "quien dijo «con mi nombre» sale");
ok(porId.c1 && porId.c1.nombre === "Ana Torres Luna", "y sale con su nombre entero");
ok(porId.c1 && porId.c1.foto_path === "f1", "y con su foto");
ok(!!porId.c2, "quien dijo «solo mi nombre de pila» sale");
ok(porId.c2 && porId.c2.nombre === "Carla M.", "recortada: «Carla M.»");
ok(porId.c6 && porId.c6.nombre === "Sol", "quien tiene un solo nombre queda «Sol», sin el espacio de más que dejaba el SQL");
ok(porId.c2 && porId.c2.foto_path === null, "y sin foto");
ok(!porId.c3, "quien dijo que no, no sale");
ok(!porId.c4, "quien no ha decidido tampoco sale");
ok(!porId.c5, "una alumna dada de baja no sale, aunque hubiera consentido");
ok(porId.c1 && porId.c1.asistencias_mes === 2, "las del mes son 2");
ok(porId.c1 && porId.c1.asistencias_total === 3, "las de siempre son 3");
ok(porId.c1 && porId.c1.asistencias_mes < porId.c1.asistencias_total, "el mes no incluye lo del año pasado");
ok(porId.c1 && porId.c1.con_nombre === true && porId.c2.con_nombre === false, "`con_nombre` distingue las dos formas");

console.log("\nEl marcador del equipo cuenta por persona y dentro de las fechas");
const e = d.equipos_marcador[0];
ok(e.integrantes === 2, "dos integrantes");
ok(e.asistencias === 3, "tres asistencias dentro del concurso (lo del año pasado no cuenta)");
ok(e.por_persona === 1.5, "1.5 por persona, no 3 en bruto");
ok(e.abierto === true, "sin fecha de cierre, sigue abierto");

console.log("\nLas otras tres");
ok(d.profesores_publico.length === 1, "`profesores_publico` deja fuera al inactivo");
ok(!("pago_fijo" in d.profesores_publico[0]), "y no lleva la nómina");
ok(!d.alumnos_de_mis_clases.some(x => "ranking_consentimiento" in x), "`alumnos_de_mis_clases` solo trae las columnas de la vista");
const cp = Object.fromEntries(d.conversion_pruebas.map(x => [x.cliente_id, x]));
ok(cp.c1 && cp.c1.convirtio === true, "quien compró después de su prueba, convirtió");
ok(cp.c2 && cp.c2.convirtio === false, "quien solo tiene la prueba, no");

console.log("\n" + (fallos ? "✗ " + fallos + " de " + hechas + " fallaron" : "✓ Las " + hechas + " comprobaciones de las vistas pasan") + "\n");
process.exit(fallos ? 1 : 0);
