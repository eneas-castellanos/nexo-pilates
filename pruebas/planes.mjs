/* Las reglas de un plan · supabase/15-planes.sql
 *
 * Siete pendientes del bloque B que son propiedades de un plan: qué clases
 * cubre, a qué horas sirve, qué días, con cuánta anticipación se reserva,
 * cuántas reservas deja vivas, con cuánto plazo se cancela y cuándo arranca.
 *
 * La **primera** comprobación es la que sostiene a todas las demás: un plan
 * sin reglas se comporta exactamente como antes de que este archivo existiera.
 * Si esa se rompe, encender esto en el estudio le cambia la operación a todo
 * el mundo de un día para otro, que es justo lo que no puede pasar.
 */
import * as q from "../src/datos/consultas.js";
import { hoyStr, sumarDias } from "../src/utiles.js";

let fallos = 0, hechas = 0;
const ok = (c, m) => { hechas++; if (c) console.log("  ✓ " + m); else { fallos++; console.log("  ✗ " + m); } };
const seccion = n => console.log("\n" + n);

/* ---- Un estudio chiquito ----
   Fechas relativas a hoy, para que la prueba no caduque.

   El lunes se toma de `hoy + 14` y no de `hoy + 7`, aunque «el lunes que viene»
   se lea mejor: `lunesDe(hoy + 7)` cae a una distancia que DEPENDE DEL DÍA en
   que se corra la prueba —7 días si hoy es lunes, 1 si es domingo—, y la
   comprobación de los 3 días de anticipación fallaba los viernes, sábados y
   domingos. Con 14 la distancia va de 8 a 14 días: siempre más de los 3 de esa
   regla y siempre menos de los 30 del caso amplio, los siete días de la semana.
   Descubierto el 18-dic-2026, corriendo la suite un viernes. */
const HOY = hoyStr();
const LUNES = q.lunesDe(sumarDias(HOY, 14));      // el lunes de la OTRA semana: ver la nota de abajo
const MARTES = sumarDias(LUNES, 1);
const SABADO = sumarDias(LUNES, 5);

const tipos = [
  { id: "mat", categoria_id: "c1", nombre: "Mat", costo_creditos: 1 },
  { id: "ref", categoria_id: "c1", nombre: "Reformer", costo_creditos: 1 },
];
const clase = (id, fecha, hora, tipo_id) => ({ id, fecha, hora, tipo_id, capacidad: 10 });
const clases = [
  clase("k-lun-07", LUNES, "07:00", "mat"),
  clase("k-lun-12", LUNES, "12:00", "mat"),
  clase("k-lun-19", LUNES, "19:00", "mat"),
  clase("k-mar-12", MARTES, "12:00", "ref"),
  clase("k-sab-12", SABADO, "12:00", "mat"),
  clase("k-hoy-12", HOY, "12:00", "mat"),
];

/** Un estudio armado a la medida de cada comprobación. */
function estudio({ plan = {}, tiposDel = [], reservas = [], compras = null, minCancela = 0 } = {}) {
  const p = { id: "P", nombre: "Plan", activo: true, clases: 8, precio: 1000, vigencia_dias: 30,
    cancela_modo: "heredar", inicio_modo: "compra", ...plan };
  return {
    paquetes: [p],
    paquete_tipos: tiposDel.map(tipo_id => ({ paquete_id: "P", tipo_id })),
    tipos_clase: tipos,
    categorias: [{ id: "c1", nombre: "Pilates", cupo: 10 }],
    clases, reservas,
    compras: compras || [{ id: "co1", cliente_id: "A", paquete_id: "P", nombre_paquete: p.nombre,
      clases_total: 8, clases_usadas: 0, fecha_compra: HOY, fecha_inicio: HOY, fecha_vence: sumarDias(HOY, 30) }],
    config: [{ min_cancela: minCancela, min_confirma: 5 }],
    clientes: [{ id: "A", nombre: "Ana", activo: true }],
  };
}
const permite = (t, claseId, excluir = null) =>
  q.planPermite(t, t.compras[0], clases.find(c => c.id === claseId), "A", excluir);

console.log("\nLas reglas de un plan\n");

seccion("Todo nulo = el comportamiento de siempre");
{
  const t = estudio();
  ok(permite(t, "k-lun-07") === null, "un plan sin reglas cubre la clase de las 7");
  ok(permite(t, "k-sab-12") === null, "y la del sábado");
  ok(permite(t, "k-mar-12") === null, "y la de otro tipo de clase");
  ok(q.compraActiva(t, "A", 1, clases[0]) !== null, "`compraActiva` sigue encontrando el paquete");
  ok(q.porQueNoAlcanza(t, "A", 1, clases[0]) === null, "y no hay nada que explicar");
  ok(q.reglasDelPlan(t, t.paquetes[0]).length === 0, "la lista de reglas sale vacía");
  ok(q.plazoCancelacion(t, { compra_id: "co1" }) === 0, "el plazo es el del estudio");
}

seccion("Qué clases cubre");
{
  const t = estudio({ tiposDel: ["mat"] });
  ok(permite(t, "k-lun-07") === null, "la clase de mat sí");
  ok(/no cubre Reformer/.test(permite(t, "k-mar-12") || ""), "la de reformer no, y lo dice con el nombre del tipo");
  const todos = estudio({ tiposDel: ["mat", "ref"] });
  ok(permite(todos, "k-mar-12") === null, "marcados los dos, los cubre los dos");
}

seccion("A qué horas sirve (el paquete de horario valle)");
{
  const t = estudio({ plan: { hora_desde: "11:00", hora_hasta: "15:00" } });
  ok(/abre a partir de las 11:00/.test(permite(t, "k-lun-07") || ""), "las 7 quedan fuera, por abajo");
  ok(permite(t, "k-lun-12") === null, "las 12 entran");
  ok(/hasta las 15:00/.test(permite(t, "k-lun-19") || ""), "las 19 quedan fuera, por arriba");
  const pg = estudio({ plan: { hora_desde: "11:00:00", hora_hasta: "15:00:00" } });
  ok(permite(pg, "k-lun-12") === null && permite(pg, "k-lun-07") !== null,
    "con las horas como las devuelve Postgres (HH:MM:SS) decide igual");
  const borde = estudio({ plan: { hora_hasta: "12:00" } });
  ok(permite(borde, "k-lun-12") !== null, "«hasta las 12:00» deja fuera a la clase de las 12:00, no la incluye");
}

seccion("Qué días sirve");
{
  const t = estudio({ plan: { dias_semana: [1, 2, 3, 4, 5] } });
  ok(permite(t, "k-lun-12") === null, "el lunes sí");
  ok(/solo sirve lunes, martes/.test(permite(t, "k-sab-12") || ""), "el sábado no, y enumera los días");
  ok(q.isodow(LUNES) === 1 && q.isodow(SABADO) === 6, "lunes = 1 y sábado = 6, como `isodow` en Postgres");
}

seccion("Con cuánta anticipación se reserva");
{
  const t = estudio({ plan: { dias_anticipacion: 3 } });
  ok(permite(t, "k-hoy-12") === null, "hoy sí");
  ok(/3 días de anticipación/.test(permite(t, "k-lun-12") || ""), "la del lunes de la otra semana todavía no, y dice cuándo abre");
  const amplio = estudio({ plan: { dias_anticipacion: 30 } });
  ok(permite(amplio, "k-lun-12") === null, "con 30 días de anticipación, sí");
}

seccion("Los topes");
{
  const r = (id, claseId) => ({ id, cliente_id: "A", compra_id: "co1", clase_id: claseId, estado: "reservada" });
  const unaPorDia = { max_dia: 1 };
  ok(/1 clase por día/.test(permite(estudio({ plan: unaPorDia, reservas: [r("r1", "k-lun-07")] }), "k-lun-12") || ""),
    "con una ya apartada ese día, la segunda no");
  ok(permite(estudio({ plan: unaPorDia, reservas: [r("r1", "k-lun-07")] }), "k-mar-12") === null,
    "pero otro día sí");
  ok(permite(estudio({ plan: unaPorDia, reservas: [r("r1", "k-lun-07")] }), "k-lun-12", "r1") === null,
    "y la reserva que se está moviendo no cuenta contra su propio tope");

  const dosSemana = { max_semana: 2 };
  ok(/2 clases por semana/.test(permite(estudio({ plan: dosSemana, reservas: [r("r1", "k-lun-07"), r("r2", "k-mar-12")] }), "k-sab-12") || ""),
    "dos en la misma semana de lunes a domingo llenan el tope");

  const dosVivas = { max_activas: 2 };
  ok(/2 reservas apartadas a la vez/.test(permite(estudio({ plan: dosVivas, reservas: [r("r1", "k-lun-07"), r("r2", "k-sab-12")] }), "k-mar-12") || ""),
    "dos apartadas llenan el tope de activas");
  ok(permite(estudio({ plan: dosVivas, reservas: [{ ...r("r1", "k-lun-07"), estado: "cancelada" }, r("r2", "k-sab-12")] }), "k-mar-12") === null,
    "una cancelada no ocupa lugar en el tope");

  // Por plan y no por persona: la regla de un paquete no restringe al otro.
  const t = estudio({ plan: dosVivas,
    compras: [{ id: "co1", cliente_id: "A", paquete_id: "P", nombre_paquete: "Plan", clases_total: 8, clases_usadas: 0, fecha_compra: HOY, fecha_inicio: HOY, fecha_vence: sumarDias(HOY, 30) },
              { id: "co2", cliente_id: "A", paquete_id: "OTRO", nombre_paquete: "Otro", clases_total: 8, clases_usadas: 0, fecha_compra: HOY, fecha_inicio: HOY, fecha_vence: sumarDias(HOY, 30) }],
    reservas: [{ id: "r1", cliente_id: "A", compra_id: "co2", clase_id: "k-lun-07", estado: "reservada" },
               { id: "r2", cliente_id: "A", compra_id: "co2", clase_id: "k-sab-12", estado: "reservada" }] });
  ok(permite(t, "k-mar-12") === null, "las reservas pagadas con OTRO paquete no cuentan contra este tope");
}

seccion("El plazo de cancelación");
{
  const res = { id: "r1", compra_id: "co1", clase_id: "k-lun-12", estado: "reservada" };
  ok(q.plazoCancelacion(estudio({ minCancela: 120 }), res) === 120, "heredar = el del estudio");
  ok(q.plazoCancelacion(estudio({ plan: { cancela_modo: "libre" }, minCancela: 120 }), res) === "libre", "libre = sin plazo");
  ok(q.plazoCancelacion(estudio({ plan: { cancela_modo: "propio", min_cancela: 30 }, minCancela: 120 }), res) === 30, "propio = el suyo");
  ok(q.plazoCancelacion(estudio({ plan: { cancela_modo: "propio", min_cancela: 0 }, minCancela: 120 }), res) === 0,
    "propio en 0 = nunca devuelve, y no se confunde con «hereda»");
  ok(q.devuelveAlCancelar(estudio({ plan: { cancela_modo: "libre" } }), clases.find(c => c.id === "k-lun-12"), res) === true,
    "con plazo libre el crédito vuelve aunque falte un minuto");
  ok(q.plazoCancelacion(estudio({ minCancela: 120 }), null) === 120,
    "sin reserva —el reglamento general— sigue siendo el del estudio");
}

seccion("Cuándo arranca la vigencia");
{
  ok(q.inicioDelPlan(estudio(), "P").manda === false, "por compra: el plan no impone nada");
  const uso = q.inicioDelPlan(estudio({ plan: { inicio_modo: "uso" } }), "P");
  ok(uso.modo === "alUso" && uso.manda === false, "al primer uso: lo propone, no lo impone");
  const fija = q.inicioDelPlan(estudio({ plan: { inicio_modo: "fija", fecha_inicio_fija: "2027-01-04" } }), "P");
  ok(fija.modo === "fecha" && fija.fecha === "2027-01-04" && fija.manda === true,
    "fecha fija: manda, porque es la única regla que trata de todos juntos");
  ok(q.inicioDelPlan(estudio({ plan: { inicio_modo: "fija" } }), "P").manda === false,
    "«fija» sin fecha no impone nada, en vez de imponer una fecha vacía");
}

seccion("Elegir con qué paquete se paga");
{
  const dos = {
    ...estudio({ tiposDel: ["mat"] }),
    paquetes: [
      { id: "P", nombre: "Solo mat", activo: true, cancela_modo: "heredar", inicio_modo: "compra" },
      { id: "Q", nombre: "Todo", activo: true, cancela_modo: "heredar", inicio_modo: "compra" },
    ],
    compras: [
      { id: "co1", cliente_id: "A", paquete_id: "P", nombre_paquete: "Solo mat", clases_total: 8, clases_usadas: 0, fecha_compra: HOY, fecha_inicio: HOY, fecha_vence: sumarDias(HOY, 30) },
      { id: "co2", cliente_id: "A", paquete_id: "Q", nombre_paquete: "Todo", clases_total: 8, clases_usadas: 0, fecha_compra: HOY, fecha_inicio: HOY, fecha_vence: sumarDias(HOY, 60) },
    ],
  };
  const reformer = clases.find(c => c.id === "k-mar-12");
  ok((q.compraActiva(dos, "A", 1, reformer) || {}).id === "co2",
    "con una clase que el primer plan no cubre, se paga con el que sí");
  ok((q.compraActiva(dos, "A", 1) || {}).id === "co1",
    "sin decirle qué clase es, elige como siempre: el que vence antes");

  const solo = estudio({ tiposDel: ["mat"] });
  ok(q.compraActiva(solo, "A", 1, reformer) === null, "si ninguno la cubre, no hay con qué pagar");
  ok(/no cubre Reformer/.test(q.porQueNoAlcanza(solo, "A", 1, reformer) || ""), "y el motivo se puede enseñar tal cual");

  const sinCreditos = estudio({ compras: [{ id: "co1", cliente_id: "A", paquete_id: "P", nombre_paquete: "Plan", clases_total: 8, clases_usadas: 8, fecha_compra: HOY, fecha_inicio: HOY, fecha_vence: sumarDias(HOY, 30) }] });
  ok(q.porQueNoAlcanza(sinCreditos, "A", 1, clases[0]) === null,
    "quedarse sin créditos no es culpa del plan: no inventa un motivo que no es");
}

seccion("El reglamento no puede contradecir a la app");
{
  const r = c => q.RENGLONES.find(x => x.clave === c);
  const base = estudio({ minCancela: 120 });
  ok(!/propio plazo/.test(r("cancelacion").texto(base)), "sin planes con plazo propio, el renglón habla de un solo plazo");
  const conPropio = estudio({ plan: { cancela_modo: "libre" }, minCancela: 120 });
  ok(/propio plazo/.test(r("cancelacion").texto(conPropio)),
    "en cuanto un plan trae el suyo, el renglón deja de afirmar que el plazo es uno solo");
  ok(r("plan-reglas").texto(base) === null, "sin restricciones, el renglón de cobertura no se muestra");
  const valle = estudio({ plan: { hora_desde: "11:00", hora_hasta: "15:00" } });
  ok(/de 11:00 a 15:00/.test(r("plan-reglas").texto(valle) || ""), "con horario valle, lo dice con sus horas");
  ok(r("plan-topes").texto(base) === null, "sin topes, el renglón de topes no se muestra");
  ok(/2 apartadas/.test(r("plan-topes").texto(estudio({ plan: { max_activas: 2 } })) || ""), "con tope, lo dice");
}

console.log("\n" + (fallos ? "✗ " + fallos + " de " + hechas + " fallaron" : "✓ Las " + hechas + " comprobaciones de las reglas del plan pasan") + "\n");
process.exit(fallos ? 1 : 0);
