/* Por dónde llegó cada alumna. Fuente única: de aquí salen el selector del
 * alta y las gráficas del reporte de captación.
 *
 * Es una lista de la app y no un enum de la base a propósito (ver
 * `supabase/13-captacion.sql`): el día que el estudio abra TikTok o entre un
 * convenio corporativo, es un renglón aquí y no una migración. La columna
 * guarda la clave, así que renombrar la etiqueta no reescribe el histórico.
 *
 * `detalle` dice si ese origen pide una segunda pregunta: a quién recomendó
 * no se le puede poner «recomendación» y ya, porque entonces no se sabe a
 * quién agradecerle.
 */
export const ORIGENES = [
  { clave: "instagram",     etiqueta: "Instagram",         ico: "mensajes",  detalle: "¿Qué publicación o reel?" },
  { clave: "recomendacion", etiqueta: "Me recomendaron",   ico: "corazon",   detalle: "¿Quién la recomendó?" },
  { clave: "paso",          etiqueta: "Pasó por el local", ico: "ubicacion", detalle: null },
  { clave: "google",        etiqueta: "La buscó en Google", ico: "buscar",   detalle: null },
  { clave: "facebook",      etiqueta: "Facebook",          ico: "mensajes",  detalle: null },
  { clave: "evento",        etiqueta: "Un evento o clase muestra", ico: "fiesta", detalle: "¿Cuál?" },
  { clave: "otro",          etiqueta: "Otro",              ico: "info",      detalle: "¿Cuál?" },
];

export const origen = c => ORIGENES.find(o => o.clave === c) || null;
export const etiquetaOrigen = c => (origen(c) || {}).etiqueta || "Sin registrar";
