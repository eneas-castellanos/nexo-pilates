// Datos semilla del sandbox (demo). Fechas relativas a hoy para que la demo siempre esté viva.
import { hoyStr, sumarDias, deStr, fechaStr } from "../utiles.js";
import { salasFijas, acomodosBase, SALA_REFORMER, SALA_FUNCIONAL, NEGOCIO } from "./estudio.js";
import { MODULOS } from "./modulos.js";
import acceso from "./acceso-local.json";

const id = (p, n) => `00000000-0000-4000-8000-${p}${String(n).padStart(8, "0")}`;
// Prefijos de 4 hex por tabla para que los UUID demo sean legibles
export const ID = {
  cat: n => id("0ca7", n), tipo: n => id("71d0", n), paq: n => id("0a90", n),
  prof: n => id("0f0f", n), cli: n => id("c11e", n), clase: n => id("c1a5", n), res: n => id("4e5e", n),
  zona: n => id("20a5", n),
  compra: n => id("c0a0", n), pago: n => id("0a60", n), prod: n => id("0d0d", n), egr: n => id("e6e6", n),
  aviso: n => id("a1a1", n), cupon: n => id("c090", n), inv: n => id("1a1a", n), esp: n => id("e5e5", n), venta: n => id("0e7a", n), entrada: n => id("e07a", n),
  pol: n => id("0b11", n),
};

export function semilla() {
  const hoy = hoyStr();
  const lunes = (() => { const d = deStr(hoy); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fechaStr(d); })();
  const dia = n => sumarDias(lunes, n); // 0 = lunes de esta semana
  const anio = Number(hoy.slice(0, 4));

  const categorias = [
    { id: ID.cat(1), nombre: "Pilates Reformer", cupo: 10, sala_id: SALA_REFORMER },
    { id: ID.cat(2), nombre: "Funcional", cupo: 10, sala_id: SALA_FUNCIONAL },
  ];
  // `costo_creditos` en 1 = un crédito es una clase, como siempre. El estudio
  // pone costos distintos desde el catálogo cuando quiera abaratar un área.
  const tipos_clase = [
    { id: ID.tipo(1), categoria_id: ID.cat(1), nombre: "Full Body", costo_creditos: 1 },
    { id: ID.tipo(2), categoria_id: ID.cat(1), nombre: "Abdomen", costo_creditos: 1 },
    { id: ID.tipo(3), categoria_id: ID.cat(1), nombre: "Piernas y Glúteo", costo_creditos: 1 },
    { id: ID.tipo(4), categoria_id: ID.cat(1), nombre: "Espalda/Pecho y Brazos", costo_creditos: 1 },
    { id: ID.tipo(5), categoria_id: ID.cat(2), nombre: "KettleBell Full Body", costo_creditos: 1 },
    { id: ID.tipo(6), categoria_id: ID.cat(2), nombre: "TRX", costo_creditos: 1 },
  ];
  /* Las reglas del plan (15-planes.sql) nacen **todas nulas** a propósito:
     así el estudio se comporta igual que antes de que existieran. Las dos que
     el SQL declara `not null` llevan aquí su mismo default, para que un
     paquete del sandbox y uno de Postgres digan lo mismo. */
  const reglasBase = { cancela_modo: "heredar", inicio_modo: "compra" };
  const paquetes = [
    { id: ID.paq(1), nombre: "Clase suelta", clases: 1, precio: 250, vigencia_dias: 15, congelamiento_dias: 0, tipo: "paquete", activo: true, ...reglasBase },
    { id: ID.paq(2), nombre: "Paquete 4 clases", clases: 4, precio: 900, vigencia_dias: 30, congelamiento_dias: 0, tipo: "paquete", activo: true, ...reglasBase },
    { id: ID.paq(5), nombre: "Clase de prueba", clases: 1, precio: 0, vigencia_dias: 7, congelamiento_dias: 0, tipo: "prueba", activo: true, ...reglasBase },
    { id: ID.paq(3), nombre: "Paquete 8 clases", clases: 8, precio: 1600, vigencia_dias: 30, congelamiento_dias: 5, tipo: "paquete", activo: true, ...reglasBase },
    { id: ID.paq(4), nombre: "Ilimitado mensual", clases: 999, precio: 2400, vigencia_dias: 30, congelamiento_dias: 7, tipo: "ilimitado", activo: true, ...reglasBase },
  ];
  // Sin filas = el plan cubre todos los tipos de clase. El estudio arranca así.
  const paquete_tipos = [];
  // Vacías a propósito: una calificación la escribe quien fue a la clase, y un
  // evento lo arma el estudio. Sembrarlas haría que la primera pantalla que se
  // abra enseñe opiniones que nadie escribió.
  const profesor_bonos = [], calificaciones = [], eventos = [], evento_inscripciones = [];
  // Las dos áreas del estudio son instalaciones fijas (ver datos/estudio.js)
  const salas = salasFijas();
  const acomodos = acomodosBase();
  // Nace vacía a propósito: el estudio arranca con todo su equipo sirviendo.
  const lugares_bloqueados = [];

  /* Dos equipos en un reto abierto, con las ocho alumnas repartidas.
     Sin esto la pantalla de equipos sale vacía y no se puede ver si el marcador
     cuenta bien. Son datos de demo, como todo lo de este archivo. */
  const EQ_A = "eeeeeeee-0000-4000-8000-000000000001";
  const EQ_B = "eeeeeeee-0000-4000-8000-000000000002";
  const equipos = [
    { id: EQ_A, nombre: "Las de la mañana", color: "#AA794D", desde: sumarDias(hoy, -28), hasta: null, creado_en: hoy },
    { id: EQ_B, nombre: "Las de la tarde",  color: "#3B1C24", desde: sumarDias(hoy, -28), hasta: null, creado_en: hoy },
  ];
  const equipo_miembros = [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => ({
    id: "eeeeeeee-1111-4000-8000-" + String(i + 1).padStart(12, "0"),
    equipo_id: i % 2 === 0 ? EQ_A : EQ_B, cliente_id: ID.cli(n), creado_en: hoy,
  }));

  const profesores = [
    { id: ID.prof(1), codigo: "2001", nombre: "Mariana López", especialidades: [ID.tipo(1), ID.tipo(2), ID.tipo(3)], telefono: "5215511110001", email: "mariana@nexo.local", fecha_nac: "1990-04-12", color: "#8F6338", bio: "Certificada en Pilates Reformer y Mat.", pago_clase: 250, foto_path: null, activo: true, creado_en: hoy },
    { id: ID.prof(2), codigo: "2002", nombre: "Diego Ramírez", especialidades: [ID.tipo(5), ID.tipo(6)], telefono: "5215511110002", email: "diego@nexo.local", fecha_nac: "1988-09-03", color: "#8C4A5C", bio: "Entrenador funcional y TRX.", pago_clase: 220, foto_path: null, activo: true, creado_en: hoy },
    { id: ID.prof(3), codigo: "2003", nombre: "Sofía Herrera", especialidades: [ID.tipo(1), ID.tipo(4)], telefono: "5215511110003", email: "sofia@nexo.local", fecha_nac: "1993-12-21", color: "#6E5B4A", bio: "Pilates clínico y postural.", pago_fijo: 9000, pago_asistente: 40, foto_path: null, activo: true, creado_en: hoy },
  ];

  const nombres = ["Ana Torres", "Luis Pérez", "Carla Méndez", "Jorge Salinas", "Paola Rivas", "Renata Ocampo", "Miguel Ángel Cruz", "Valeria Núñez", "Daniela Fuentes", "Andrés Ibarra"];
  /* Por dónde llegó cada quien. Repartido a propósito para que el reporte de
     captación tenga canales que comparar: con todos en «instagram» la tabla
     sale de un renglón y no se ve si la retención se calcula bien. */
  const RANKING_DEMO = ["nombre", "nombre", "inicial", "nombre", "no", "nombre", "inicial", "nombre", "", ""];
  const ORIGEN_DEMO = ["instagram", "recomendacion", "instagram", "paso", "instagram", "recomendacion", "google", "instagram", "evento", ""];
  const clientes = nombres.map((nombre, i) => ({
    id: ID.cli(i + 1), codigo: String(1001 + i), nombre,
    origen: ORIGEN_DEMO[i] || null,
    /* Las cuatro respuestas posibles a «¿quieres salir en el ranking?», para
       poder ver que el portal y el ranking público se comportan bien con cada
       una. Nulo = todavía no se le pregunta, y es el estado en el que nace
       cualquiera: el silencio no es un permiso. */
    ranking_consentimiento: RANKING_DEMO[i] || null,
    ranking_consentimiento_ts: RANKING_DEMO[i] ? sumarDias(hoy, -30) + "T10:00:00" : null,
    origen_detalle: ORIGEN_DEMO[i] === "recomendacion" ? "Vino con una amiga" : null,
    telefono: "52155123450" + String(i).padStart(2, "0"), email: nombre.toLowerCase().replace(/[^a-z]+/g, ".") + "@correo.mx",
    /* Los cumpleaños se reparten sobre los DOCE meses empezando por el de hoy,
       no sobre los primeros nueve. Antes el mes salía de `(i % 9) + 1`, así
       que de octubre a diciembre estos ocho no cumplían nunca y el reparto
       quedaba amontonado en la primera mitad del año. Los dos primeros no
       pasan por aquí: unas líneas abajo se les fija el cumpleaños a hoy y al
       28, para que siempre haya a quién felicitar. */
    fecha_nac: `${1985 + i}-${String(((Number(hoy.slice(5, 7)) - 1 + i) % 12) + 1).padStart(2, "0")}-${String(3 + i * 2).padStart(2, "0")}`,
    lugar_nac: "CDMX", curp: null, rfc: null, cp: "06600", requiere_factura: i % 4 === 0,
    emer_nombre: "Contacto " + nombre.split(" ")[0], emer_tel: "5215500000000", notas: "", foto_path: null, activo: true,
    // Token de la credencial. En la semilla es fijo para que el QR de una
    // alumna no cambie en cada recarga y se pueda probar imprimiéndolo.
    qr_token: "semilla" + String(i + 1).padStart(2, "0") + "0000000000",
    creado_en: sumarDias(hoy, -90 + i * 7), actualizado_en: hoy,
  }));
  // Ana cumple hoy (para probar la comunicación de cumpleaños)
  clientes[0].fecha_nac = `${anio - 34}-${hoy.slice(5)}`;
  clientes[1].fecha_nac = `${anio - 29}-${hoy.slice(5, 7)}-${hoy.slice(8) === "28" ? "27" : "28"}`;

  const clientes_clinico = [
    { cliente_id: ID.cli(1), tipo_sangre: "O+", alergias: "Ninguna", lesiones: "Hernia L4-L5 (2024)", operaciones: null, permiso_path: null, permiso_nombre: null, permiso_fecha: null, actualizado_en: hoy },
    { cliente_id: ID.cli(3), tipo_sangre: "A-", alergias: "Penicilina", lesiones: null, operaciones: "Rodilla derecha 2022", permiso_path: null, permiso_nombre: null, permiso_fecha: null, actualizado_en: hoy },
  ];
  // Mapa del cuerpo: las mismas lesiones de arriba, pero codificadas.
  const clientes_zonas = [
    { id: ID.zona(1), cliente_id: ID.cli(1), zona: "lumbar", lado: "centro", tipo: "lesion", nota: "Hernia L4-L5", desde: sumarDias(hoy, -700), creado_en: hoy },
    { id: ID.zona(2), cliente_id: ID.cli(1), zona: "isquios", lado: "der", tipo: "dolor", nota: "Tira al estirar", desde: sumarDias(hoy, -40), creado_en: hoy },
    { id: ID.zona(3), cliente_id: ID.cli(3), zona: "rodilla", lado: "der", tipo: "cirugia", nota: "Menisco", desde: sumarDias(hoy, -1400), creado_en: hoy },
  ];
  const clientes_alerta_salud = [
    { cliente_id: ID.cli(1), tiene_restriccion: true, nota_breve: "Evitar carga en columna lumbar" },
  ];

  // Compras: activas, una por vencer, una con saldo pendiente, una vencida (recuperar), una pendiente de activar
  const compras = [
    { id: ID.compra(1), cliente_id: ID.cli(1), paquete_id: ID.paq(3), nombre_paquete: "Paquete 8 clases", clases_total: 8, clases_usadas: 3, fecha_compra: sumarDias(hoy, -12), fecha_inicio: sumarDias(hoy, -12), fecha_vence: sumarDias(hoy, 18), vigencia_dias: 30, congelamiento_dias: 5, congelados: [], precio: 1600, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(2), cliente_id: ID.cli(2), paquete_id: ID.paq(2), nombre_paquete: "Paquete 4 clases", clases_total: 4, clases_usadas: 3, fecha_compra: sumarDias(hoy, -25), fecha_inicio: sumarDias(hoy, -25), fecha_vence: sumarDias(hoy, 5), vigencia_dias: 30, congelamiento_dias: 0, congelados: [], precio: 900, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(3), cliente_id: ID.cli(3), paquete_id: ID.paq(4), nombre_paquete: "Ilimitado mensual", clases_total: 999, clases_usadas: 0, fecha_compra: sumarDias(hoy, -3), fecha_inicio: sumarDias(hoy, -3), fecha_vence: sumarDias(hoy, 27), vigencia_dias: 30, congelamiento_dias: 7, congelados: [], precio: 2400, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(4), cliente_id: ID.cli(4), paquete_id: ID.paq(3), nombre_paquete: "Paquete 8 clases", clases_total: 8, clases_usadas: 1, fecha_compra: sumarDias(hoy, -5), fecha_inicio: sumarDias(hoy, -5), fecha_vence: sumarDias(hoy, 25), vigencia_dias: 30, congelamiento_dias: 5, congelados: [], precio: 1600, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(5), cliente_id: ID.cli(5), paquete_id: ID.paq(2), nombre_paquete: "Paquete 4 clases", clases_total: 4, clases_usadas: 4, fecha_compra: sumarDias(hoy, -40), fecha_inicio: sumarDias(hoy, -40), fecha_vence: sumarDias(hoy, -10), vigencia_dias: 30, congelamiento_dias: 0, congelados: [], precio: 900, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(6), cliente_id: ID.cli(6), paquete_id: ID.paq(3), nombre_paquete: "Paquete 8 clases", clases_total: 8, clases_usadas: 0, fecha_compra: hoy, fecha_inicio: null, fecha_vence: null, vigencia_dias: 30, congelamiento_dias: 5, congelados: [], precio: 1600, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(7), cliente_id: ID.cli(7), paquete_id: ID.paq(2), nombre_paquete: "Paquete 4 clases", clases_total: 4, clases_usadas: 1, fecha_compra: sumarDias(hoy, -8), fecha_inicio: sumarDias(hoy, -8), fecha_vence: sumarDias(hoy, 22), vigencia_dias: 30, congelamiento_dias: 0, congelados: [], precio: 900, cupon_codigo: null, creado_en: hoy },
    // Dos clases de prueba: Daniela convirtió (después compró un paquete) y
    // Andrés todavía no. Así la tasa de conversión da 50% y se ve que la
    // derivación funciona en los dos sentidos.
    { id: ID.compra(9),  cliente_id: ID.cli(9),  paquete_id: ID.paq(5), nombre_paquete: "Clase de prueba", es_prueba: true, clases_total: 1, clases_usadas: 1, fecha_compra: sumarDias(hoy, -35), fecha_inicio: sumarDias(hoy, -35), fecha_vence: sumarDias(hoy, -28), vigencia_dias: 7, congelamiento_dias: 0, congelados: [], precio: 0, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(10), cliente_id: ID.cli(9),  paquete_id: ID.paq(3), nombre_paquete: "Paquete 8 clases", es_prueba: false, clases_total: 8, clases_usadas: 2, fecha_compra: sumarDias(hoy, -20), fecha_inicio: sumarDias(hoy, -20), fecha_vence: sumarDias(hoy, 10), vigencia_dias: 30, congelamiento_dias: 5, congelados: [], precio: 1600, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(11), cliente_id: ID.cli(10), paquete_id: ID.paq(5), nombre_paquete: "Clase de prueba", es_prueba: true, clases_total: 1, clases_usadas: 1, fecha_compra: sumarDias(hoy, -11), fecha_inicio: sumarDias(hoy, -11), fecha_vence: sumarDias(hoy, -4), vigencia_dias: 7, congelamiento_dias: 0, congelados: [], precio: 0, cupon_codigo: null, creado_en: hoy },
    { id: ID.compra(8), cliente_id: ID.cli(8), paquete_id: ID.paq(1), nombre_paquete: "Clase suelta", clases_total: 1, clases_usadas: 0, fecha_compra: sumarDias(hoy, -1), fecha_inicio: sumarDias(hoy, -1), fecha_vence: sumarDias(hoy, 14), vigencia_dias: 15, congelamiento_dias: 0, congelados: [], precio: 250, cupon_codigo: null, creado_en: hoy },
  ];
  const pagos = [
    { id: ID.pago(1), compra_id: ID.compra(1), fecha: sumarDias(hoy, -12), monto: 1600, metodo: "Transferencia", creado_en: hoy },
    { id: ID.pago(2), compra_id: ID.compra(2), fecha: sumarDias(hoy, -25), monto: 900, metodo: "Efectivo", creado_en: hoy },
    { id: ID.pago(3), compra_id: ID.compra(3), fecha: sumarDias(hoy, -3), monto: 2400, metodo: "T. Crédito", creado_en: hoy },
    { id: ID.pago(4), compra_id: ID.compra(4), fecha: sumarDias(hoy, -5), monto: 800, metodo: "Efectivo", creado_en: hoy }, // saldo pendiente 800
    { id: ID.pago(5), compra_id: ID.compra(5), fecha: sumarDias(hoy, -40), monto: 900, metodo: "Efectivo", creado_en: hoy },
    { id: ID.pago(6), compra_id: ID.compra(6), fecha: hoy, monto: 1600, metodo: "Transferencia", creado_en: hoy },
    { id: ID.pago(7), compra_id: ID.compra(7), fecha: sumarDias(hoy, -8), monto: 900, metodo: "T. Débito", creado_en: hoy },
    { id: ID.pago(8), compra_id: ID.compra(8), fecha: sumarDias(hoy, -1), monto: 250, metodo: "Efectivo", creado_en: hoy },
  ];

  // Clases de la semana anterior, la actual y la siguiente. Horario: L-V 07:00, 09:00, 18:00 · S 09:00 · D 10:00
  const clases = []; const reservas = []; const lista_espera = [];
  let nc = 0, nr = 0, ne = 0;
  const plantilla = [
    { hora: "07:00", tipo: 1, prof: 1, cat: 1 },
    { hora: "09:00", tipo: 5, prof: 2, cat: 2 },
    { hora: "18:00", tipo: 4, prof: 3, cat: 1 },
  ];
  const pasada = f => f < hoy;
  /* Diez semanas de historia, no una (14-dic-2026).
     Con una sola semana atrás no hay racha que enseñar, ni mapa de calor, ni
     frecuencia de visita: la pantalla de Comunidad salía en ceros y no se podía
     saber si estaba bien calculada o mal. Es andamio de desarrollo —datos de
     demo—, no números del estudio. */
  for (let semana = -9; semana <= 1; semana++) {
    for (let d = 0; d < 7; d++) {
      const fecha = dia(d + semana * 7);
      const bloques = d === 5 ? [plantilla[1]] : d === 6 ? [{ ...plantilla[0], hora: "10:00" }] : plantilla;
      bloques.forEach((b, bi) => {
        const cid = ID.clase(++nc);
        const yaPaso = pasada(fecha);
        clases.push({
          id: cid, fecha, hora: b.hora, tipo_id: ID.tipo(b.tipo), categoria_id: ID.cat(b.cat), profesor_id: ID.prof(b.prof),
          sala_id: b.cat === 1 ? SALA_REFORMER : SALA_FUNCIONAL, capacidad: 10,
          instructor_checkin: yaPaso ? new Date(deStr(fecha).getTime() + (Number(b.hora.slice(0, 2)) * 60 - 35) * 60000).toISOString() : null,
          cancelada: false, creado_en: hoy,
        });
        // Alumnos rotando por clase
        const cuantos = bi === 0 ? 4 : bi === 1 ? 3 : 5;
        for (let k = 0; k < cuantos; k++) {
          const cli = ((d + k + bi + semana + 20) % 8) + 1; // clientes 1..8
          /* Dos ausencias a propósito: una alumna que desapareció dos semanas y
             otra que faltó una. Sin ellas todas las rachas saldrían del mismo
             largo y la pantalla no probaría nada. */
          if (yaPaso && ((cli === 5 && semana >= -5 && semana <= -4) || (cli === 7 && semana === -2))) continue;
          let estado = "reservada";
          if (yaPaso) estado = (k === 1 && d % 2 === 0) ? "falta" : (k === 2 && d === 3 && semana === 0) ? "reservada" : "asistio";
          else if (fecha === hoy) estado = k % 2 === 0 ? "reservada" : "prereg";
          else estado = k === 0 ? "reservada" : "prereg";
          reservas.push({
            id: ID.res(++nr), clase_id: cid, cliente_id: ID.cli(cli), invitado_id: null,
            compra_id: compras.find(c => c.cliente_id === ID.cli(cli))?.id || null,
            estado, lugar: String(k + 1),
            confirmada_ts: estado === "reservada" || estado === "asistio" ? hoy : null, cancelada_ts: null, cancelada_por: null, creado_en: hoy,
          });
        }
      });
    }
  }
  // Una clase de hoy llena con lista de espera (la última del día). Se llena con alumnos
  // hasta ocupar el aforo del área, porque los lugares son fijos: no se recorta el cupo.
  const hoyTarde = clases.filter(c => c.fecha === hoy).sort((a, b) => b.hora.localeCompare(a.hora))[0];
  if (hoyTarde) {
    const suyas = reservas.filter(r => r.clase_id === hoyTarde.id);
    const ocupados = new Set(suyas.map(r => r.lugar));
    const dentro = new Set(suyas.map(r => r.cliente_id));
    for (let i = 1; i <= 10 && dentro.size < hoyTarde.capacidad; i++) {
      const cli = ID.cli(i);
      if (dentro.has(cli)) continue;
      let lug = 1; while (ocupados.has(String(lug))) lug++;
      if (lug > hoyTarde.capacidad) break;
      ocupados.add(String(lug)); dentro.add(cli);
      reservas.push({ id: ID.res(++nr), clase_id: hoyTarde.id, cliente_id: cli, invitado_id: null,
        compra_id: compras.find(c => c.cliente_id === cli)?.id || null, estado: "reservada", lugar: String(lug),
        confirmada_ts: hoy, cancelada_ts: null, cancelada_por: null, creado_en: hoy });
    }
    lista_espera.push({ id: ID.esp(++ne), clase_id: hoyTarde.id, cliente_id: ID.cli(9), creado_en: hoy });
  }
  // Ana reincidente: 3 faltas en la semana pasada
  reservas.filter(r => r.cliente_id === ID.cli(1) && clases.find(c => c.id === r.clase_id).fecha < hoy).slice(0, 3).forEach(r => { r.estado = "falta"; });

  const negocios = [
    { id: NEGOCIO.estudio,   nombre: "Estudio",            clave: "estudio",   activo: true, orden: 1 },
    { id: NEGOCIO.cafeteria, nombre: "Cafetería",          clave: "cafeteria", activo: true, orden: 2 },
    { id: NEGOCIO.eventos,   nombre: "Eventos especiales", clave: "eventos",   activo: true, orden: 3 },
  ];
  const productos = [
    { id: ID.prod(1), negocio_id: NEGOCIO.estudio, nombre: "Calcetas antiderrapantes", categoria: "Accesorios", costo: 90, precio: 180, stock: 14, descripcion: "Talla única", foto_path: null, activo: true },
    { id: ID.prod(2), negocio_id: NEGOCIO.estudio, nombre: "Agua mineral 600 ml", categoria: "Bebidas", costo: 10, precio: 25, stock: 30, descripcion: "", foto_path: null, activo: true },
    { id: ID.prod(3), negocio_id: NEGOCIO.estudio, nombre: "Playera Nexo", categoria: "Ropa", costo: 150, precio: 350, stock: 6, descripcion: "Algodón, unisex", foto_path: null, activo: true },
    { id: ID.prod(4), negocio_id: NEGOCIO.estudio, nombre: "Banda elástica", categoria: "Accesorios", costo: 60, precio: 150, stock: 0, descripcion: "Resistencia media", foto_path: null, activo: true },
  ];
  /* Entradas de mercancía. Cuadran con la demo: lo comprado = lo vendido + lo
     que queda en existencia, y el costo unitario es el mismo que trae el
     producto, así que el promedio ponderado da exactamente ese número. La
     banda elástica se queda sin entradas a propósito: es el caso del producto
     que ya estaba en el catálogo con su costo capturado a mano. */
  const compras_producto = [
    { id: ID.entrada(1), negocio_id: NEGOCIO.estudio, producto_id: ID.prod(1), fecha: sumarDias(hoy, -20), cantidad: 16, costo_unitario: 90, proveedor: "Distribuidora Pilates MX", nota: "", pagado_en: sumarDias(hoy, -20), creado_en: hoy },
    { id: ID.entrada(2), negocio_id: NEGOCIO.estudio, producto_id: ID.prod(2), fecha: sumarDias(hoy, -12), cantidad: 31, costo_unitario: 10, proveedor: "Abarrotes del Valle", nota: "", pagado_en: sumarDias(hoy, -12), creado_en: hoy },
    { id: ID.entrada(3), negocio_id: NEGOCIO.estudio, producto_id: ID.prod(3), fecha: sumarDias(hoy, -3), cantidad: 6, costo_unitario: 150, proveedor: "Textiles Artica", nota: "Pedido de playeras", pagado_en: null, creado_en: hoy },
  ];
  const ventas = [
    { id: ID.venta(1), negocio_id: NEGOCIO.estudio, fecha: sumarDias(hoy, -2), producto_id: ID.prod(1), nombre_producto: "Calcetas antiderrapantes", cantidad: 2, monto: 360, costo_total: 180, metodo: "Efectivo", cliente_id: ID.cli(2), cupon_codigo: null, creado_en: hoy },
    { id: ID.venta(2), negocio_id: NEGOCIO.estudio, fecha: hoy, producto_id: ID.prod(2), nombre_producto: "Agua mineral 600 ml", cantidad: 1, monto: 25, costo_total: 10, metodo: "Efectivo", cliente_id: null, cupon_codigo: null, creado_en: hoy },
  ];
  const egresos = [
    { id: ID.egr(1), negocio_id: NEGOCIO.estudio, fecha: sumarDias(hoy, -6), categoria: "Renta", monto: 12000, metodo: "Transferencia", concepto: "Renta del local", pagado_en: sumarDias(hoy, -6), creado_en: hoy },
    { id: ID.egr(2), negocio_id: NEGOCIO.estudio, fecha: sumarDias(hoy, -4), categoria: "Servicios", monto: 1350, metodo: "Transferencia", concepto: "Luz e internet", pagado_en: null, creado_en: hoy },
  ];
  const cupones = [
    { id: ID.cupon(1), negocio_id: NEGOCIO.estudio, nombre: "Cumpleaños", codigo: "CUMPLE15", tipo: "pct", valor: 15, desde: null, hasta: null, limite: null, usados: 2, activo: true, una_vez_por_alumno: true, solo_cumple: true },
    { id: ID.cupon(2), negocio_id: NEGOCIO.estudio, nombre: "Bienvenida", codigo: "NEXO100", tipo: "monto", valor: 100, desde: null, hasta: null, limite: 50, usados: 5, activo: true, una_vez_por_alumno: true, solo_cumple: false },
  ];
  const invitados = [
    { id: ID.inv(1), nombre: "Lucía Garza", telefono: "5215599990001", email: null, fecha_nac: null, alumno_id: ID.cli(1), notas: "", creado_en: hoy },
  ];
  const avisos = [
    { id: ID.aviso(1), fecha: sumarDias(hoy, -1), titulo: "Nuevo horario de sábado", texto: "A partir de la próxima semana abrimos la clase de 10:00 los sábados.", activo: true, creado_en: hoy },
  ];
  const config = [{
    id: 1, app_url: "https://nexo-pilates-react.netlify.app", min_confirma: 5, min_instructor: 30, max_clases_invitado: 2, min_cancela: 0, tema: "alabastro", tema_acento: null, tema_barra: null, actualizado_en: hoy,
    politicas: `• Llega al menos 10 minutos antes de tu clase. El instructor registra su llegada 30 minutos antes.
• Confirma tu asistencia hasta 5 minutos antes de la clase; de lo contrario tu lugar puede liberarse a la lista de espera.
• Las clases canceladas se descuentan de tu paquete y no se reponen.
• Invitados: cada alumno puede traer un invitado por clase. Después de 3 visitas, el invitado deberá adquirir su propio paquete.
• Los paquetes tienen vigencia y días de congelamiento según el plan contratado.
• Uso de calcetas antiderrapantes obligatorio en Reformer.`,
  }];

  /* Los dos renglones que ningún dato del estudio puede saber. El resto del
     reglamento no se siembra: lo arma la app con sus propias reglas, y un
     derivado sin fila aquí ya se muestra (ver la tabla `politicas` en el
     esquema). Sembrar los nueve sería escribir a mano justo lo que esto viene
     a quitar. */
  const politicas = [
    { id: ID.pol(1), clave: null, texto: "Llega al menos 10 minutos antes de tu clase.", visible: true, orden: 1, actualizado_en: hoy },
    { id: ID.pol(2), clave: null, texto: "Uso de calcetas antiderrapantes obligatorio en Reformer.", visible: true, orden: 2, actualizado_en: hoy },
  ];

  /* Los módulos son los renglones del menú, y salen de `modulos.js` para que
     la pantalla de accesos no se desfase de la barra lateral. Ninguno nace en
     beta: «beta» lo enciende el super admin cuando estrena algo, y entonces
     deja de verlo todo el mundo para verlo solo quien él diga. */
  const modulos = MODULOS.map(m => ({ clave: m.clave, en_beta: false, nota: m.nota, desde: hoy, actualizado_en: hoy }));

  /* Un perfil por usuario de desarrollo. En producción los escribe el
     disparador `perfil_al_invitar` con lo que diga la invitación; aquí se
     siembran para poder probar el reparto de módulos sin backend. */
  const perfiles = acceso.usuarios.map(u => ({
    id: u.perfil_id, rol: u.rol, es_super: !!u.es_super, nombre: u.nombre,
    cliente_id: u.cliente_id || null, profesor_id: u.profesor_id || null,
    preferencias: {}, creado_en: hoy,
  }));

  return { negocios, compras_producto, politicas, categorias, tipos_clase, paquetes, paquete_tipos, profesor_bonos, calificaciones, eventos, evento_inscripciones, salas, acomodos, lugares_bloqueados, equipos, equipo_miembros, profesores, clientes, clientes_clinico, clientes_zonas, clientes_alerta_salud, compras, pagos, clases, reservas, lista_espera, productos, ventas, egresos, cupones, cupon_usos: [], invitados, avisos, config, modulos, perfiles, perfiles_modulos: [], invitaciones: [], notificaciones_log: [] };
}
