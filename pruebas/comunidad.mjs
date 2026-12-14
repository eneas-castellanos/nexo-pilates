/* `npm run prueba:comunidad` — la racha, el ranking y las insignias.
 *
 * Lo que de verdad se prueba aquí es la regla que no se ve a ojo: **la racha no
 * se rompe a media semana**. Quien no ha venido todavía pero la semana sigue
 * corriendo no ha faltado, le falta venir, y romperle el contador el lunes lo
 * castigaría por algo que todavía puede hacer. Es fácil escribirlo mal y la
 * pantalla se vería igual de bien, así que va con prueba.
 *
 * El ranking se prueba por los empates: dos personas con las mismas clases
 * comparten posición, y la siguiente no hereda el número que se saltó.
 */
import * as q from "../src/datos/consultas.js";

let ok = 0, mal = 0;
const comprueba = (dice, real, esperado) => {
  const bien = JSON.stringify(real) === JSON.stringify(esperado);
  if (bien) { ok++; console.log("  ✓ " + dice); }
  else { mal++; console.log("  ✗ " + dice + "\n      esperaba " + JSON.stringify(esperado) + " y dio " + JSON.stringify(real)); }
};

/* Un estudio de mentiras: lo mínimo para que las consultas tengan de dónde
   leer. Las fechas se calculan desde hoy, para que la prueba no caduque. */
const dia = 864e5;
const fechaStr = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
const haceDias = n => fechaStr(new Date(hoy.getTime() - n * dia));
const lunesDeHoy = q.lunesDe(fechaStr(hoy));
// Días transcurridos de esta semana: 0 el lunes, 6 el domingo.
const diaDeSemana = Math.round((new Date(fechaStr(hoy)).getTime() - new Date(lunesDeHoy).getTime()) / dia);

function estudio(asistencias) {
  // `asistencias` = [[clienteId, fecha], …]
  const clases = asistencias.map(([, f], i) => ({ id: "cl" + i, fecha: f, hora: "09:00", capacidad: 10, tipo_id: "t1", cancelada: false }));
  const reservas = asistencias.map(([cid], i) => ({ id: "r" + i, clase_id: "cl" + i, cliente_id: cid, estado: "asistio" }));
  return {
    clases, reservas,
    clientes: [...new Set(asistencias.map(a => a[0]))].map(id => ({ id, nombre: "Alumna " + id, activo: true })),
    tipos_clase: [{ id: "t1", nombre: "Mat", costo_creditos: 1 }],
    paquetes: [{ id: "p1", nombre: "10 clases", clases: 10, precio: 4200 }],
    compras: [], pagos: [], ventas: [], egresos: [], lista_espera: [], invitados: [],
    config: [{}], salas: [], categorias: [], acomodos: [],
  };
}

console.log("\nLa racha");
{
  // Vino esta semana y las tres anteriores: cuatro semanas seguidas.
  const t = estudio([["a", haceDias(diaDeSemana)], ["a", haceDias(diaDeSemana + 7)], ["a", haceDias(diaDeSemana + 14)], ["a", haceDias(diaDeSemana + 21)]]);
  const r = q.rachaDe(t, "a");
  comprueba("cuatro semanas seguidas dan racha de 4", r.actual, 4);
  comprueba("y la marca como viva, porque ya vino esta semana", r.viva, true);
}
{
  // Vino las tres semanas pasadas pero esta todavía no: la racha NO se rompe.
  const t = estudio([["a", haceDias(diaDeSemana + 7)], ["a", haceDias(diaDeSemana + 14)], ["a", haceDias(diaDeSemana + 21)]]);
  const r = q.rachaDe(t, "a");
  comprueba("no haber venido aún esta semana no rompe la racha", r.actual, 3);
  comprueba("pero no cuenta como viva", r.viva, false);
}
{
  // Se saltó una semana entera: la racha vieja ya no cuenta.
  const t = estudio([["a", haceDias(diaDeSemana)], ["a", haceDias(diaDeSemana + 14)], ["a", haceDias(diaDeSemana + 21)]]);
  const r = q.rachaDe(t, "a");
  comprueba("saltarse una semana entera sí rompe la racha", r.actual, 1);
  comprueba("pero su mejor racha histórica se conserva", r.mejor, 2);
}
{
  const t = estudio([]);
  comprueba("quien nunca ha venido no tiene racha", q.rachaDe(t, "a").actual, 0);
}
{
  // Dos clases en la misma semana cuentan como una sola semana.
  const t = estudio([["a", haceDias(diaDeSemana)], ["a", haceDias(diaDeSemana)]]);
  comprueba("dos clases en una semana son una semana, no dos", q.rachaDe(t, "a").actual, 1);
}

console.log("\nEl ranking");
{
  const t = estudio([
    ["a", haceDias(1)], ["a", haceDias(2)], ["a", haceDias(3)],
    ["b", haceDias(1)], ["b", haceDias(2)], ["b", haceDias(3)],
    ["c", haceDias(1)],
  ]);
  const filas = q.rankingComunidad(t, null);
  comprueba("tres personas, las dos de arriba empatadas", filas.map(f => [f.c.id, f.asistencias, f.pos]),
    [["a", 3, 1], ["b", 3, 1], ["c", 1, 3]]);
  comprueba("el empate no se salta el 2 por error: la siguiente es la 3ª", filas[2].pos, 3);
}
{
  const t = estudio([["a", haceDias(2)], ["a", haceDias(400)]]);
  comprueba("acotar por fecha deja fuera lo viejo", q.rankingComunidad(t, haceDias(30))[0].asistencias, 1);
}

console.log("\nLas insignias");
{
  const t = estudio(Array.from({ length: 10 }, (_, i) => ["a", haceDias(i + 1)]));
  const ins = q.insigniasDe(t, "a");
  const g = ins.filter(i => i.ganada).map(i => i.clave);
  comprueba("con 10 clases se gana la primera y la de diez", g.includes("primera") && g.includes("diez"), true);
  comprueba("y todavía no la de veinticinco", g.includes("veinti"), false);
  comprueba("la que falta enseña su avance", ins.find(i => i.clave === "veinti").avance, "10/25");
}

console.log("\nLo que cuestan las faltas");
{
  const t = estudio([["a", haceDias(1)], ["a", haceDias(2)]]);
  t.reservas.push({ id: "rf", clase_id: "cl0", cliente_id: "b", estado: "falta" });
  const a = q.asistenciaEstudio(t, null);
  comprueba("dos de tres marcadas dan 67%", a.tasa, 67);
  comprueba("el precio sale del paquete, no de un número inventado", a.precioClase, 420);
  comprueba("una falta de $420 es $420 que no se cobraron", a.perdido, 420);
}
{
  const t = estudio([["a", haceDias(1)]]);
  t.paquetes = [];
  comprueba("sin paquetes no se inventa un precio", q.asistenciaEstudio(t, null).perdido, null);
}

console.log("\nLas banderas del pase de lista");
{
  // Dos clases a la misma hora, la misma persona en las dos.
  const t = estudio([]);
  t.clases = [
    { id: "c1", fecha: haceDias(-1), hora: "09:00", capacidad: 10, tipo_id: "t1", cancelada: false },
    { id: "c2", fecha: haceDias(-1), hora: "09:00", capacidad: 10, tipo_id: "t1", cancelada: false },
  ];
  t.tipos_clase = [{ id: "t1", nombre: "Mat", costo_creditos: 1 }];
  t.clientes = [{ id: "a", nombre: "Ana", activo: true }];
  t.clientes_alerta_salud = [];
  t.reservas = [
    { id: "r1", clase_id: "c1", cliente_id: "a", estado: "reservada" },
    { id: "r2", clase_id: "c2", cliente_id: "a", estado: "reservada" },
  ];
  const b = q.banderasDe(t, t.reservas[0], t.clases[0]).map(x => x.k);
  comprueba("estar apartada dos veces a la misma hora levanta la bandera", b.includes("doble"), true);
  comprueba("y sin paquete vigente, también la de pago", b.includes("sincreditos"), true);
  comprueba("quien nunca ha venido sale como nueva", b.includes("nueva"), true);
}
{
  // Quien cumple años hoy.
  const t = estudio([]);
  t.clases = [{ id: "c1", fecha: haceDias(-1), hora: "09:00", capacidad: 10, tipo_id: "t1", cancelada: false }];
  t.tipos_clase = [{ id: "t1", nombre: "Mat", costo_creditos: 1 }];
  t.clientes = [{ id: "a", nombre: "Ana", activo: true, fecha_nac: "1990" + fechaStr(hoy).slice(4) }];
  t.clientes_alerta_salud = [];
  t.reservas = [{ id: "r1", clase_id: "c1", cliente_id: "a", estado: "reservada" }];
  comprueba("el cumpleaños del día se avisa", q.banderasDe(t, t.reservas[0], t.clases[0]).some(x => x.k === "cumple"), true);
}
{
  // Una clase ya pasada no vuelve a pedir pago: eso ya se resolvió en su día.
  const t = estudio([]);
  t.clases = [{ id: "c1", fecha: haceDias(10), hora: "09:00", capacidad: 10, tipo_id: "t1", cancelada: false }];
  t.tipos_clase = [{ id: "t1", nombre: "Mat", costo_creditos: 1 }];
  t.clientes = [{ id: "a", nombre: "Ana", activo: true }];
  t.clientes_alerta_salud = [];
  t.reservas = [{ id: "r1", clase_id: "c1", cliente_id: "a", estado: "asistio" }];
  comprueba("a quien ya asistió no se le reclama el paquete", q.banderasDe(t, t.reservas[0], t.clases[0]).some(x => x.k === "sincreditos"), false);
}

console.log("\nLos equipos que concursan");
{
  const t = estudio([
    ["a", haceDias(2)], ["a", haceDias(3)], ["a", haceDias(4)],   // 3, equipo A
    ["b", haceDias(2)],                                            // 1, equipo B
    ["c", haceDias(2)], ["c", haceDias(3)],                        // 2, equipo B
  ]);
  t.equipos = [
    { id: "eA", nombre: "Mañana", desde: haceDias(30), hasta: null },
    { id: "eB", nombre: "Tarde",  desde: haceDias(30), hasta: null },
  ];
  t.equipo_miembros = [
    { id: "m1", equipo_id: "eA", cliente_id: "a" },
    { id: "m2", equipo_id: "eB", cliente_id: "b" },
    { id: "m3", equipo_id: "eB", cliente_id: "c" },
  ];
  const m = q.marcadorEquipos(t);
  comprueba("el equipo de una persona con 3 clases va a 3 por persona", m[0].porPersona, 3);
  comprueba("el de dos personas con 3 entre las dos, a 1.5", m[1].porPersona, 1.5);
  comprueba("gana el más constante, no el más grande", m[0].nombre, "Mañana");
}
{
  // Lo que pasó ANTES de que arrancara el concurso no es del concurso.
  const t = estudio([["a", haceDias(2)], ["a", haceDias(100)]]);
  t.equipos = [{ id: "eA", nombre: "Reto", desde: haceDias(30), hasta: null }];
  t.equipo_miembros = [{ id: "m1", equipo_id: "eA", cliente_id: "a" }];
  comprueba("el marcador no cuenta lo anterior a las fechas del concurso", q.marcadorEquipos(t)[0].asistencias, 1);
}
{
  const t = estudio([["a", haceDias(2)]]);
  t.equipos = [
    { id: "eA", nombre: "Abierto", desde: haceDias(30), hasta: null },
    { id: "eB", nombre: "Cerrado", desde: haceDias(90), hasta: haceDias(40) },
  ];
  t.equipo_miembros = [{ id: "m1", equipo_id: "eA", cliente_id: "a" }];
  comprueba("estar en un equipo abierto deja a alguien fuera de la lista de libres",
    q.libresParaEquipo(t, "eB").some(c => c.id === "a"), false);
  comprueba("pero sigue libre para su propio equipo", q.libresParaEquipo(t, "eA").length, 0);
}

console.log("\nLa conversión de las clases de prueba");
{
  const t = estudio([]);
  t.clientes = [{ id: "a", nombre: "Ana", activo: true, origen: "instagram" },
                { id: "b", nombre: "Bruno", activo: true, origen: "instagram" }];
  t.compras = [
    { id: "c1", cliente_id: "a", es_prueba: true,  fecha_compra: haceDias(40), fecha_vence: haceDias(33), clases_total: 1, clases_usadas: 1 },
    { id: "c2", cliente_id: "a", es_prueba: false, fecha_compra: haceDias(20), fecha_vence: haceDias(-10), clases_total: 8, clases_usadas: 2 },
    { id: "c3", cliente_id: "b", es_prueba: true,  fecha_compra: haceDias(10), fecha_vence: haceDias(3),  clases_total: 1, clases_usadas: 1 },
  ];
  const r = q.conversionPruebas(t);
  comprueba("dos pruebas, una convirtió: 50%", r.tasa, 50);
  comprueba("convertir se deriva de la compra posterior, no se guarda",
    r.filas.find(f => f.c.id === "a").convirtio, true);
  comprueba("y quien solo probó no cuenta como convertido",
    r.filas.find(f => f.c.id === "b").convirtio, false);
}
{
  // Una compra ANTERIOR a la prueba no cuenta como conversión de esa prueba.
  const t = estudio([]);
  t.clientes = [{ id: "a", nombre: "Ana", activo: true }];
  t.compras = [
    { id: "c1", cliente_id: "a", es_prueba: false, fecha_compra: haceDias(90), fecha_vence: haceDias(60), clases_total: 8, clases_usadas: 8 },
    { id: "c2", cliente_id: "a", es_prueba: true,  fecha_compra: haceDias(5),  fecha_vence: haceDias(-2), clases_total: 1, clases_usadas: 0 },
  ];
  comprueba("una compra vieja no convierte una prueba nueva", q.conversionPruebas(t).tasa, 0);
}
{
  const t = estudio([]);
  t.clientes = [
    { id: "a", nombre: "Ana", activo: true, origen: "instagram" },
    { id: "b", nombre: "Bruno", activo: true, origen: "instagram" },
    { id: "c", nombre: "Cris", activo: true, origen: "recomendacion" },
  ];
  t.compras = [{ id: "c1", cliente_id: "c", es_prueba: false, fecha_compra: haceDias(3), fecha_vence: haceDias(-25), clases_total: 8, clases_usadas: 1 }];
  const o = q.porOrigen(t);
  comprueba("instagram trae dos y retiene cero", [o[0].origen, o[0].total, o[0].retencion], ["instagram", 2, 0]);
  comprueba("la recomendación trae uno y lo retiene", [o[1].origen, o[1].total, o[1].retencion], ["recomendacion", 1, 100]);
}

console.log("\nQuién sale en el ranking de las demás");
{
  comprueba("el nombre corto es nombre de pila y la inicial", q.nombreCorto("Ana Torres"), "Ana T.");
  comprueba("sin apellido no inventa una inicial", q.nombreCorto("Ana"), "Ana");
  comprueba("con dos nombres toma la segunda palabra, que es lo que se ve", q.nombreCorto("Miguel Ángel Cruz"), "Miguel Á.");

  const con = n => ({ id: "x", nombre: "Ana Torres", foto_path: "f.jpg", ranking_consentimiento: n });
  comprueba("quien da su nombre sale entero y con foto",
    [q.comoSaleEnRanking(con("nombre")).nombre, q.comoSaleEnRanking(con("nombre")).foto], ["Ana Torres", "f.jpg"]);
  comprueba("quien pide discreción sale recortada y SIN foto",
    [q.comoSaleEnRanking(con("inicial")).nombre, q.comoSaleEnRanking(con("inicial")).foto], ["Ana T.", null]);
  comprueba("quien dijo que no, no sale", q.comoSaleEnRanking(con("no")).sale, false);
  comprueba("y quien no ha contestado tampoco: el silencio no es permiso",
    q.comoSaleEnRanking(con(null)).sale, false);
  comprueba("a quien no ha contestado se le pregunta", q.faltaDecidirRanking(con(null)), true);
  comprueba("a quien ya dijo que no, no se le vuelve a preguntar", q.faltaDecidirRanking(con("no")), false);
}
{
  // El ranking del estudio y el de las alumnas no son el mismo.
  const t = estudio([]);
  t.clientes = [
    { id: "a", nombre: "Ana Torres",   activo: true, ranking_consentimiento: "nombre" },
    { id: "b", nombre: "Bruno Salas",  activo: true, ranking_consentimiento: "inicial" },
    { id: "c", nombre: "Cris Medina",  activo: true, ranking_consentimiento: "no" },
    { id: "d", nombre: "Dalia Ortega", activo: true, ranking_consentimiento: null },
  ];
  const hoyL = fechaStr(hoy);
  t.clases = [{ id: "k1", fecha: hoyL, hora: "09:00", tipo_id: "t1", estado: "programada" }];
  t.reservas = ["a", "b", "c", "d"].map((cid, i) => ({ id: "r" + i, clase_id: "k1", cliente_id: cid, estado: "asistio" }));

  comprueba("el estudio ve a las cuatro", q.rankingComunidad(t, null).length, 4);
  const pub = q.rankingComunidad(t, null, true);
  comprueba("una alumna solo ve a las dos que aceptaron", pub.length, 2);
  comprueba("y las ve con el nombre que cada una eligió",
    pub.map(f => f.c.nombre).sort(), ["Ana Torres", "Bruno S."]);
  comprueba("el apellido de quien pidió discreción no viaja al portal",
    pub.some(f => /Salas/.test(f.c.nombre)), false);
  comprueba("ni su foto", pub.find(f => /Bruno/.test(f.c.nombre)).c.foto_path, null);
  comprueba("la racha no sale en el ranking de las alumnas",
    pub.every(f => f.racha === null), true);
}

console.log("\n" + (mal ? "✗ " + mal + " de " + (ok + mal) + " fallaron" : "✓ Las " + ok + " comprobaciones de comunidad pasan") + "\n");
process.exit(mal ? 1 : 0);
