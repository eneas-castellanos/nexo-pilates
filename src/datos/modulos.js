/* Los módulos de la aplicación de administración: un renglón por pantalla.
 *
 * Esta lista es la única: de aquí sale el menú de la barra lateral (`GRUPOS`
 * en Layout.jsx se arma con ella) y de aquí sale la tabla `modulos` de la
 * base, que siembra `supabase/05-auth.sql` con las mismas claves. Así la
 * pantalla de accesos no puede ofrecer un módulo que no existe ni olvidarse
 * de uno nuevo: agregar una pantalla es agregar un renglón aquí.
 *
 * `grupo` en null = el renglón va suelto en la barra, fuera de los grupos
 * plegables (Inicio y Agenda arriba; lo de Sistema, abajo).
 */
export const MODULOS = [
  { clave: "inicio",         etiqueta: "Inicio",              ico: "inicio",     grupo: null,       nota: "Resumen del día y alertas" },
  { clave: "agenda",         etiqueta: "Agenda",              ico: "agenda",     grupo: null,       nota: "Calendario de clases" },

  { clave: "recepcion",      etiqueta: "Recepción",           ico: "recepcion",  grupo: "personas", nota: "Llegadas: credencial y registro manual" },
  { clave: "clientes",       etiqueta: "Alumnos",             ico: "alumnos",    grupo: "personas", nota: "Ficha, expediente, paquetes" },
  { clave: "invitados",      etiqueta: "Invitados",           ico: "invitados",  grupo: "personas", nota: "Invitados de las alumnas" },
  { clave: "profesores",     etiqueta: "Profesores",          ico: "profesores", grupo: "personas", nota: "Instructores y su nómina" },
  { clave: "comunidad",      etiqueta: "Comunidad",           ico: "corazon",    grupo: "personas", nota: "Rachas, ranking y costo de las faltas" },

  { clave: "catalogoClases", etiqueta: "Catálogo clases",     ico: "catalogo",   grupo: "estudio",  nota: "Categorías, subcategorías y créditos" },
  { clave: "paquetes",       etiqueta: "Paquetes de Clases",  ico: "paquetes",   grupo: "estudio",  nota: "Paquetes a la venta" },
  { clave: "salas",          etiqueta: "Áreas del estudio",   ico: "areas",      grupo: "estudio",  nota: "Áreas y posiciones" },
  { clave: "avisos",         etiqueta: "Avisos",              ico: "avisos",     grupo: "estudio",  nota: "Avisos y el reglamento" },
  { clave: "eventos",        etiqueta: "Eventos",             ico: "agenda",     grupo: "estudio",  nota: "Experiencias y talleres fuera de la agenda" },

  { clave: "pos",            etiqueta: "Punto de venta",      ico: "pos",        grupo: "ventas",   nota: "Ticket, cupón y existencias" },
  { clave: "productos",      etiqueta: "Productos",           ico: "productos",  grupo: "ventas",   nota: "Catálogo y entradas de mercancía" },
  { clave: "cupones",        etiqueta: "Cupones",             ico: "cupones",    grupo: "ventas",   nota: "Promociones y su analítica" },
  { clave: "pagos",          etiqueta: "Pagos",               ico: "pagos",      grupo: "ventas",   nota: "Pendientes e historial de cobros" },

  { clave: "egresos",        etiqueta: "Egresos",             ico: "egresos",    grupo: "finanzas", nota: "Gastos del estudio" },
  { clave: "reportes",       etiqueta: "Reportes",            ico: "reportes",   grupo: "finanzas", nota: "P&L, cartera, nómina, ventas" },

  { clave: "vistaAlumnos",   etiqueta: "Vista alumnos",       ico: "ojo",        grupo: "sistema",  nota: "El kiosko, como lo ve una alumna" },
  { clave: "usuarios",       etiqueta: "Usuarios y accesos",  ico: "candado",    grupo: "sistema",  nota: "Quién entra y qué ve" },
  { clave: "colores",        etiqueta: "Colores",             ico: "colores",    grupo: "sistema",  nota: "Tema del escritorio" },
  { clave: "ajustes",        etiqueta: "Respaldo",            ico: "ajustes",    grupo: "sistema",  nota: "Reglas del estudio, respaldo y demo" },
];

export const TITULOS = {
  personas: "Personas", estudio: "Estudio", ventas: "Ventas",
  finanzas: "Finanzas", sistema: "Sistema",
};

/* Los grupos plegables de la barra, en orden, armados desde la lista de
   arriba. `sistema` se pinta aparte, al pie, y por eso no entra aquí. */
export const GRUPOS = ["personas", "estudio", "ventas", "finanzas"].map(g => ({
  g, titulo: TITULOS[g],
  items: MODULOS.filter(m => m.grupo === g).map(m => [m.clave, m.etiqueta, m.ico]),
}));

export const MODULOS_SISTEMA = MODULOS.filter(m => m.grupo === "sistema");
export const CLAVES = MODULOS.map(m => m.clave);
export const etiquetaModulo = c => (MODULOS.find(m => m.clave === c) || {}).etiqueta || c;
