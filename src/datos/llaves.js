/* La llave primaria de cada tabla.
 *
 * El almacén del sandbox busca siempre por `id`, porque en memoria eso basta.
 * Contra Postgres no: para actualizar o borrar hay que decirle **por qué
 * columna**, y cuatro tablas no se llaman `id`. Una llave equivocada aquí no
 * da error: actualiza cero filas, la pantalla se ve bien porque el cambio sí
 * entró en memoria, y el dato se pierde al recargar. Por eso esto tiene su
 * propia prueba, que lo compara contra el esquema de verdad.
 */
export const LLAVES = {
  clientes: "id",
  clientes_clinico: "cliente_id",
  clientes_zonas: "id",
  clientes_alerta_salud: "cliente_id",
  profesores: "id",
  profesor_bonos: "id",
  calificaciones: "id",
  eventos: "id",
  evento_inscripciones: "id",
  perfiles: "id",
  salas: "id",
  acomodos: "id",
  lugares_bloqueados: "id",
  equipos: "id",
  equipo_miembros: "id",
  categorias: "id",
  tipos_clase: "id",
  clases: "id",
  reservas: "id",
  lista_espera: "id",
  paquetes: "id",
  paquete_tipos: ["paquete_id", "tipo_id"],
  compras: "id",
  pagos: "id",
  productos: "id",
  ventas: "id",
  egresos: "id",
  cupones: "id",
  cupon_usos: "id",
  invitados: "id",
  avisos: "id",
  config: "id",
  notificaciones_log: "id",
  modulos: "clave",
  perfiles_modulos: ["perfil_id", "modulo"],
  negocios: "id",
  cupon_negocios: ["cupon_id", "negocio_id"],
  compras_producto: "id",
  politicas: "id",
  invitaciones: "id",
};

/** ¿Esta fila es la que identifica esa llave? Sirve para las dos formas. */
export function esLaFila(tabla, fila, valor) {
  const k = LLAVES[tabla];
  if (Array.isArray(k)) return k.every((c, i) => fila[c] === (Array.isArray(valor) ? valor[i] : valor?.[c]));
  return fila[k] === valor;
}

/** El valor de la llave de una fila: un dato suelto, o un objeto si es compuesta. */
export function llaveDe(tabla, fila) {
  const k = LLAVES[tabla];
  if (Array.isArray(k)) return Object.fromEntries(k.map(c => [c, fila[c]]));
  return fila[k];
}

/** Las tablas del estudio, en el orden en que se declararon arriba.
 *
 * Sale de `LLAVES` a propósito: cuando eran dos listas separadas, agregar una
 * tabla y olvidar la llave era un error que nadie veía hasta que algo no se
 * guardaba. */
export const TABLAS = Object.keys(LLAVES);
