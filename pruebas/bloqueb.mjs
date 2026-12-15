/* Los cuatro últimos del bloque B
 *   11 · la nómina se suma, no se elige        supabase/16-nomina.sql
 *   12 · el regalo de cumpleaños automático    (sin SQL: ya existía todo)
 *   14 · cómo estuvo la clase                  supabase/17-calificaciones.sql
 *   13 · los eventos del estudio               supabase/18-eventos.sql
 *
 * Lo que se comprueba aquí no es que las funciones corran: es que cada una
 * siga obedeciendo la decisión por la que se escribió. Casi todas son
 * decisiones que la pantalla no delata —un promedio con dos calificaciones se
 * ve igual de bien que uno con veinte—, y por eso van en una prueba.
 */
import * as q from "../src/datos/consultas.js";
import { hoyStr, sumarDias } from "../src/utiles.js";

let fallos = 0, hechas = 0;
const ok = (c, m) => { hechas++; if (c) console.log("  ✓ " + m); else { fallos++; console.log("  ✗ " + m); } };
const casi = (a, b, m) => ok(Math.abs(a - b) < 0.01, m + "  (" + Math.round(a * 100) / 100 + ")");
const seccion = n => console.log("\n" + n);

const HOY = hoyStr();
const MES = HOY.slice(0, 7);
const AYER = sumarDias(HOY, -1);

/* ---- Un estudio chiquito ---- */
const tipos = [
  { id: "mat", categoria_id: "c1", nombre: "Mat", costo_creditos: 1 },
  { id: "duo", categoria_id: "c1", nombre: "Dúo", costo_creditos: 2 },
];
// Dos clases de ayer, ya pasadas, de la misma instructora.
const clases = [
  { id: "k1", fecha: AYER, hora: "07:00", tipo_id: "mat", profesor_id: "p1", capacidad: 10 },
  { id: "k2", fecha: AYER, hora: "09:00", tipo_id: "duo", profesor_id: "p1", capacidad: 10 },
  { id: "k3", fecha: AYER, hora: "18:00", tipo_id: "mat", profesor_id: "p2", capacidad: 10 },
];
// Dos compras: una de 10 clases a $2,000 ($200 el crédito) y un ilimitado de
// $3,000 con 6 créditos usados ($500 cada uno, por ahora).
const compras = [
  { id: "co1", cliente_id: "a1", precio: 2000, clases_total: 10, clases_usadas: 4 },
  { id: "co2", cliente_id: "a2", precio: 3000, clases_total: 999, clases_usadas: 6 },
];
const reservas = [
  { id: "r1", clase_id: "k1", cliente_id: "a1", compra_id: "co1", estado: "asistio" },
  { id: "r2", clase_id: "k1", cliente_id: "a2", compra_id: "co2", estado: "asistio" },
  { id: "r3", clase_id: "k1", cliente_id: "a3", compra_id: null,  estado: "asistio" },
  { id: "r4", clase_id: "k2", cliente_id: "a1", compra_id: "co1", estado: "falta"   },
  { id: "r5", clase_id: "k3", cliente_id: "a1", compra_id: "co1", estado: "asistio" },
];
const base = {
  tipos_clase: tipos, categorias: [{ id: "c1", nombre: "Pilates" }],
  clases, compras, reservas, calificaciones: [], profesor_bonos: [],
  eventos: [], evento_inscripciones: [], invitados: [], cupones: [], cupon_usos: [],
  clientes: [
    { id: "a1", nombre: "Ana Torres", fecha_nac: "1990-" + MES.slice(5) + "-15", activo: true },
    { id: "a2", nombre: "Luis Pérez", fecha_nac: null, activo: true },
    { id: "a3", nombre: "Carla Méndez", fecha_nac: "1992-" + (MES.slice(5) === "06" ? "07" : "06") + "-10", activo: true },
  ],
  profesores: [
    { id: "p1", nombre: "Mariana" },
    { id: "p2", nombre: "Sofía" },
  ],
};
const con = x => ({ ...base, ...x });
const prof = (id, pago) => con({ profesores: base.profesores.map(p => p.id === id ? { ...p, ...pago } : p) });

/* ============================================================
   11 · LA NÓMINA SE SUMA, NO SE ELIGE
   ============================================================ */
seccion("La nómina: sin modelo puesto, no se paga nada");
{
  const n = q.nominaDe(base, "p1", MES);
  ok(n.total === 0, "sin ningún modelo, el total es cero");
  ok(n.sinDefinir === true, "y lo marca como SIN DEFINIR, que no es lo mismo que cero");
  ok(n.clases === 2, "aunque sí cuenta las clases que dio");
}

seccion("Los cuatro modelos, uno por uno");
{
  ok(q.nominaDe(prof("p1", { pago_fijo: 9000 }), "p1", MES).total === 9000, "fijo: se paga igual dé dos clases o veinte");
  ok(q.nominaDe(prof("p1", { pago_clase: 250 }), "p1", MES).total === 500, "por clase: 2 clases × 250");
  // k1 tiene 3 asistencias, k2 tiene 0 (la única reserva es falta) = 3.
  ok(q.nominaDe(prof("p1", { pago_asistente: 80 }), "p1", MES).total === 240, "por asistente: 3 asistencias × 80, la falta no cuenta");
}

seccion("El porcentaje del ingreso: de dónde sale el número");
{
  // k1: Ana paga 200/crédito × 1 = 200 · Luis 500 × 1 = 500 · la tercera no
  // tiene compra = 0. k2 cuesta 2 créditos: Ana faltó, pero el crédito se
  // gastó, así que 200 × 2 = 400. Total de p1 = 1,100.
  const n = q.nominaDe(prof("p1", { pago_pct: 30 }), "p1", MES);
  casi(n.ingreso, 1100, "el ingreso de sus clases");
  casi(n.total, 330, "y el 30% de eso");
  ok(q.ingresoDeClase(base, clases[0]) === 700, "una reserva sin paquete no aporta ingreso: no pagó nada");
  casi(q.ingresoDeClase(base, clases[1]), 400, "quien faltó sí aporta: el crédito se gastó igual");
}

seccion("Y la razón de que sean columnas y no un selector: se SUMAN");
{
  const n = q.nominaDe(prof("p1", { pago_fijo: 3000, pago_asistente: 80 }), "p1", MES);
  ok(n.total === 3240, "fijo de 3,000 más 80 por asistente = 3,240");
  ok(n.partes.length === 2, "y el desglose tiene los dos renglones, no uno");
  ok(n.sinDefinir === false, "con modelos puestos ya no está sin definir");
}

seccion("Los bonos");
{
  const t = { ...prof("p1", { pago_clase: 250 }), profesor_bonos: [
    { id: "b1", profesor_id: "p1", mes: MES, concepto: "Cubrió a Sofía", monto: 400 },
    { id: "b2", profesor_id: "p1", mes: "2020-01", concepto: "De otro mes", monto: 999 },
  ] };
  const n = q.nominaDe(t, "p1", MES);
  ok(n.total === 900, "el bono del mes se suma (500 + 400) y el de otro mes no");
  ok(n.partes.some(x => x.k === "bono" && x.bonoId === "b1"), "el bono viene en el desglose, con su id para poder quitarlo");
  ok(n.partes.find(x => x.k === "bono").txt.includes("Cubrió a Sofía"), "y con su concepto: un monto sin razón no se puede defender");
}

seccion("Lo que el ilimitado no puede decir");
{
  // Ese es el punto de ser ilimitado: no tiene precio por crédito. Se reparte
  // entre lo usado, así que la cifra se mueve hasta que el mes cierra.
  const menos = con({ compras: [compras[0], { ...compras[1], clases_usadas: 3 }] });
  ok(q.ingresoDeClase(menos, clases[0]) > q.ingresoDeClase(base, clases[0]),
     "con menos clases usadas, cada una del ilimitado vale más");
  const cero = con({ compras: [compras[0], { ...compras[1], clases_usadas: 0 }] });
  ok(Number.isFinite(q.ingresoDeClase(cero, clases[0])), "y con cero usadas no se divide entre cero");
}

/* ============================================================
   12 · EL REGALO DE CUMPLEAÑOS
   ============================================================ */
seccion("El regalo de cumpleaños: sin cupón no hay regalo");
{
  ok(q.regaloDeCumple(base, "a1") === null, "aunque cumpla este mes, sin cupón activo no se promete nada");
}

const CUP = { id: "cu1", codigo: "CUMPLE15", tipo: "pct", valor: 15, activo: true, solo_cumple: true, una_vez_por_alumno: false, usados: 0, limite: null, desde: null, hasta: null };
seccion("Con cupón activo");
{
  const t = con({ cupones: [CUP] });
  const g = q.regaloDeCumple(t, "a1");
  ok(g !== null, "a quien cumple este mes sí se le enseña");
  ok(g.dice === "15% de descuento", "y le dice cuánto, no solo que hay algo");
  ok(g.cupon.codigo === "CUMPLE15", "con el código que va a decir en recepción");
  ok(q.regaloDeCumple(t, "a3") === null, "a quien cumple otro mes, no");
  ok(q.regaloDeCumple(t, "a2") === null, "y a quien no tiene fecha de nacimiento, tampoco");
}

seccion("Lo que apaga el regalo");
{
  ok(q.regaloDeCumple(con({ cupones: [{ ...CUP, activo: false }] }), "a1") === null, "un cupón desactivado deja de anunciarse solo: nada que ir a recoger");
  ok(q.regaloDeCumple(con({ cupones: [{ ...CUP, limite: 5, usados: 5 }] }), "a1") === null, "un cupón agotado no se promete");
  ok(q.regaloDeCumple(con({ cupones: [{ ...CUP, hasta: sumarDias(HOY, -1) }] }), "a1") === null, "ni uno vencido");
  const usado = con({ cupones: [{ ...CUP, una_vez_por_alumno: true }], cupon_usos: [{ cupon_id: "cu1", cliente_id: "a1" }] });
  ok(q.regaloDeCumple(usado, "a1") === null, "si es una vez por alumno y ya lo usó, deja de anunciarse: el POS lo rechazaría");
}

/* ============================================================
   14 · CÓMO ESTUVO LA CLASE
   ============================================================ */
seccion("Calificar: solo quien entró, y una vez");
{
  const t = con({ calificaciones: [{ id: "x1", reserva_id: "r1", estrellas: 5, comentario: "Muy bien", creado_en: HOY + "T10:00:00" }] });
  ok(q.calificacionDe(t, "r1").estrellas === 5, "la calificación se encuentra por su reserva");
  ok(q.calificacionDe(t, "r2") === null, "y una reserva sin calificar no tiene ninguna");
  const pend = q.porCalificar(t, "a1");
  ok(!pend.some(x => x.reserva.id === "r1"), "lo ya calificado sale de los pendientes");
  ok(pend.some(x => x.reserva.id === "r5"), "y lo que falta, sigue ahí");
  ok(!pend.some(x => x.reserva.id === "r4"), "quien FALTÓ no puede calificar: no entró a la clase");
}

seccion("No se pregunta por clases viejas");
{
  const vieja = con({ clases: [...clases, { id: "k9", fecha: sumarDias(HOY, -200), hora: "07:00", tipo_id: "mat", profesor_id: "p1", capacidad: 10 }],
                      reservas: [...reservas, { id: "r9", clase_id: "k9", cliente_id: "a1", compra_id: "co1", estado: "asistio" }] });
  ok(!q.porCalificar(vieja, "a1").some(x => x.reserva.id === "r9"),
     "una clase de hace 200 días ya no se pregunta: la respuesta sería inventada");
}

seccion("El promedio necesita tres, y esa es la regla que protege a quien calificó");
{
  const dos = con({ calificaciones: [
    { id: "x1", reserva_id: "r1", estrellas: 5, creado_en: HOY },
    { id: "x2", reserva_id: "r2", estrellas: 1, creado_en: HOY },
  ] });
  const c2 = q.calificacionDeProfesor(dos, "p1", MES);
  ok(c2.cuantas === 2 && c2.promedio === 3, "con dos sí calcula el promedio…");
  ok(c2.suficientes === false, "…pero dice que NO son suficientes: con dos, quién puso qué se adivina");

  const tres = con({ calificaciones: [
    { id: "x1", reserva_id: "r1", estrellas: 5, creado_en: HOY },
    { id: "x2", reserva_id: "r2", estrellas: 4, creado_en: HOY },
    { id: "x3", reserva_id: "r4", estrellas: 3, creado_en: HOY },
  ] });
  const c3 = q.calificacionDeProfesor(tres, "p1", MES);
  ok(c3.suficientes === true, "con tres ya es un promedio");
  ok(c3.promedio === 4, "y sale bien");
  ok(q.calificacionDeProfesor(tres, "p2", MES).cuantas === 0, "lo de una instructora no se le cuenta a la otra");
}

seccion("Por tipo de clase");
{
  const t = con({ calificaciones: [
    { id: "x1", reserva_id: "r1", estrellas: 5, creado_en: HOY },   // k1 = mat
    { id: "x3", reserva_id: "r4", estrellas: 1, creado_en: HOY },   // k2 = duo
  ] });
  ok(q.calificacionDeTipo(t, "mat", MES).promedio === 5, "el Mat salió en 5");
  ok(q.calificacionDeTipo(t, "duo", MES).promedio === 1, "y el Dúo en 1: se pueden comparar");
}

/* ============================================================
   13 · LOS EVENTOS
   ============================================================ */
const EV = { id: "e1", nombre: "La experiencia del café", fecha: sumarDias(HOY, 10), hora: "19:00", lugar: "La terraza", cupo: 3, precio: 250, activo: true };
seccion("Un evento vacío");
{
  const t = con({ eventos: [EV] });
  const d = q.datosEvento(t, "e1");
  ok(d.cuantos === 0 && d.lugares === 3, "nadie apuntado, quedan los tres lugares");
  ok(d.lleno === false, "y no está lleno");
  ok(d.pasaronLista === false, "nadie ha pasado lista todavía");
}

seccion("Quién viene: los tres caminos del esquema");
{
  const t = con({ eventos: [EV], invitados: [{ id: "g1", nombre: "Lucía Garza" }], evento_inscripciones: [
    { id: "i1", evento_id: "e1", cliente_id: "a1", invitado_id: null, nombre: null, precio: 250, pagado_en: HOY, asistio: null },
    { id: "i2", evento_id: "e1", cliente_id: null, invitado_id: "g1", nombre: null, precio: 250, pagado_en: null, asistio: null },
    { id: "i3", evento_id: "e1", cliente_id: null, invitado_id: null, nombre: "La amiga de Ana", precio: 0, pagado_en: null, asistio: null },
  ] });
  ok(q.nombreInscrito(t, t.evento_inscripciones[0]) === "Ana Torres", "una alumna sale por su nombre");
  ok(q.nombreInscrito(t, t.evento_inscripciones[1]) === "Lucía Garza", "un invitado del estudio, también");
  ok(q.nombreInscrito(t, t.evento_inscripciones[2]) === "La amiga de Ana", "y quien no está en el sistema, por el nombre que se escribió");
  const d = q.datosEvento(t, "e1");
  ok(d.lleno === true && d.lugares === 0, "con tres de tres, lleno");
  ok(d.cobrado === 250, "cobrado: solo lo que tiene fecha de pago");
  ok(d.porCobrar === 250, "por cobrar: lo que debe, y la cortesía de 0 no suma");
}

seccion("El dinero de los eventos va aparte, y solo lo cobrado");
{
  const t = con({ eventos: [{ ...EV, fecha: HOY }], evento_inscripciones: [
    { id: "i1", evento_id: "e1", cliente_id: "a1", precio: 250, pagado_en: HOY },
    { id: "i2", evento_id: "e1", cliente_id: "a2", precio: 250, pagado_en: null },
  ], pagos: [], ventas: [], egresos: [] });
  const ie = q.ingresoEventos(t, MES);
  ok(ie.cobrado === 250 && ie.porCobrar === 250, "lo cobrado y lo que falta, separados");
  const pyl = q.datosPyL(t, MES);
  ok(pyl.ingE === 250, "el P&L enseña solo lo cobrado: lo que falta todavía no es dinero");
  ok(pyl.ingresos === 250, "y entra al total de ingresos");
  ok(pyl.eventos.porCobrar === 250, "pero lo por cobrar queda a la vista, no se pierde");
}

seccion("Sin eventos, el P&L es exactamente el de antes");
{
  const t = con({ pagos: [{ fecha: HOY, monto: 1000 }], ventas: [], egresos: [] });
  const pyl = q.datosPyL(t, MES);
  ok(pyl.ingE === 0, "sin eventos, cero");
  ok(pyl.ingresos === 1000, "y el total no cambió: encender esto no le mueve los números a nadie");
}

seccion("Lo que viene, y en qué orden");
{
  const t = con({ eventos: [
    { ...EV, id: "e1", fecha: sumarDias(HOY, 10) },
    { id: "e2", nombre: "Taller", fecha: sumarDias(HOY, 2), activo: true, precio: 0 },
    { id: "e3", nombre: "El del mes pasado", fecha: sumarDias(HOY, -30), activo: true, precio: 0 },
    { id: "e4", nombre: "Desactivado", fecha: sumarDias(HOY, 5), activo: false, precio: 0 },
  ] });
  const p = q.eventosProximos(t);
  ok(p.length === 2, "solo los que vienen y están activos");
  ok(p[0].id === "e2", "y el más cercano primero");
}

console.log("\n" + (fallos ? fallos + " de " + hechas + " comprobaciones fallaron." : "Las " + hechas + " comprobaciones de los cuatro pasan."));
process.exit(fallos ? 1 : 0);
