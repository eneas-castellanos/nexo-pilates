// Genera `03-salas.sql` a partir de `src/datos/estudio.js`.
//
// Las dos áreas del estudio son una instalación, no configuración: las camas del
// reformer están fijas al piso. Por eso su plano vive en un solo lugar —estudio.js—
// y de ahí salen tanto el dibujo de la app como las filas de la tabla `salas`.
// Escribir el SQL a mano sería tener el plano en dos lados y que un día no coincidan.
//
// Uso: npm run sql:salas   (y volver a correr 03-salas.sql en Supabase)
//
// El armado se EXPORTA, además de correrse: `pruebas/salas.mjs` lo importa para
// comparar el texto con el archivo que está en el repo. Eso es lo que faltaba el
// 18-dic-2026, cuando se descubrió que el SQL llevaba cuatro días desfasado y en
// producción no aparecía ninguna de las tres pantallas de acomodos.

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { AREAS } from "../src/datos/estudio.js";

/** Literal de texto de Postgres: la comilla simple se duplica. */
const txt = s => "'" + String(s).replace(/'/g, "''") + "'";

/* Las coordenadas salen de sumas de decimales, así que traen cola binaria
   (2.6999999999999997 por 2.7). Se redondean al milímetro: el plano está en
   metros, nadie mide una cama con más precisión que eso, y así el archivo se
   puede leer. */
const alMilimetro = (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v);
const json = o => txt(JSON.stringify(o, alMilimetro)) + "::jsonb";

/** El texto completo de `03-salas.sql`, tal como debe quedar hoy. */
export function construirSQL() {
  const filas = AREAS.map(a =>
    `  (${txt(a.id)}, ${txt(a.nombre)}, ${txt(a.tipo)},\n   ${json(a.plano)},\n   ${json(a.posiciones)})`
  ).join(",\n");

  return `-- ============================================================
-- NEXO PILATES — FASE 3 · Paso 1b: las áreas del estudio
-- Ejecutar DESPUÉS de 01-schema.sql y ANTES de usar la app.
--
-- GENERADO: no editar a mano. El plano vive en src/datos/estudio.js
-- y este archivo se regenera con \`npm run sql:salas\`.
-- \`npm run prueba:salas\` falla si se queda atrás.
--
-- Son las instalaciones, no datos de negocio: ${AREAS.map(a => a.nombre).join(" y ")}.
-- Los ids son fijos y los mismos que usa el sandbox, así que un respaldo
-- exportado del navegador se puede importar contra esta base.
-- Las medidas van en metros.
-- ============================================================

insert into salas (id, nombre, tipo, plano, posiciones) values
${filas}
on conflict (id) do update set
  nombre = excluded.nombre,
  tipo = excluded.tipo,
  plano = excluded.plano,
  posiciones = excluded.posiciones;
`;
}

export const ARCHIVO_SQL = new URL("03-salas.sql", import.meta.url);

/* Importarlo no escribe nada: el archivo solo se toca al correrlo a mano. */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(ARCHIVO_SQL, construirSQL());
  console.log(`03-salas.sql escrito: ${AREAS.length} áreas, ${AREAS.reduce((n, a) => n + a.posiciones.length, 0)} posiciones.`);
}
