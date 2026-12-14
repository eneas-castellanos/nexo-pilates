// Plano físico del estudio. Es una instalación, no configuración: las camas del reformer
// están fijas al piso y el área funcional tiene sus estaciones marcadas, así que la app
// dibuja el plano pero no lo edita. Cambiar el estudio es cambiar este archivo.
//
// El estudio es un rectángulo partido a lo largo:
//
//   ┌──────────────────────────────┬──────────────────────────────┐
//   │ PILATES REFORMER (izquierda) │ ÁREA FUNCIONAL (derecha)     │
//   │ 10 camas fijas,              │ 10 estaciones + instructor   │
//   │ 5 de cada lado del pasillo   │ (11 personas en total)       │
//   └──────────────────────────────┴──────────────────────────────┘
//
// Las medidas van en METROS y el origen (0,0) es la esquina superior izquierda de cada
// área, vista de frente. El dibujo se calca de estos números, así que un plano a mano se
// digitaliza cambiando solo las coordenadas: el código que lo pinta no se toca.

const idSala = n => `00000000-0000-4000-8000-5a1a${String(n).padStart(8, "0")}`;
export const SALA_REFORMER = idSala(1);
export const SALA_FUNCIONAL = idSala(2);
const idAcomodo = n => `00000000-0000-4000-8000-ac00${String(n).padStart(8, "0")}`;

/* Los tres negocios que conviven en Nexo (Eneas, 13-dic-2026): el estudio, la
   cafetería y los eventos especiales. Comparten clientes y ofertas, pero cada
   uno lleva su propia venta, su propio inventario y su propio P&L.

   Vive aquí, junto al plano, porque es estructura del negocio y no datos demo:
   lo necesitan tanto la semilla como `api.js` al escribir. Los ids están
   escritos igual en `supabase/01-schema.sql`, donde el del estudio es además el
   valor por omisión de `negocio_id`. */
const idNegocio = n => `00000000-0000-4000-8000-9e60${String(n).padStart(8, "0")}`;
export const NEGOCIO = { estudio: idNegocio(1), cafeteria: idNegocio(2), eventos: idNegocio(3) };

const CAMA = { w: 2.4, h: 0.72 };      // cama de reformer: 2.40 × 0.72 m
const PASILLO = 1.2;                   // pasillo central del área de reformer
const ESTACION = { w: 1.1, h: 1.1 };   // tapete del área funcional
const MARGEN = 0.3;                    // holgura contra el muro

/** 10 camas: 1–5 del lado izquierdo del pasillo, 6–10 del derecho, de frente a fondo. */
function camasReformer() {
  const xIzq = MARGEN, xDer = MARGEN + CAMA.w + PASILLO, paso = 1.1;
  const camas = [];
  for (let i = 0; i < 5; i++) camas.push({ n: i + 1, x: xIzq, y: MARGEN + i * paso, w: CAMA.w, h: CAMA.h, lado: "izq" });
  for (let i = 0; i < 5; i++) camas.push({ n: i + 6, x: xDer, y: MARGEN + i * paso, w: CAMA.w, h: CAMA.h, lado: "der" });
  return camas;
}

/* Una rejilla de estaciones: `cols` por hilera, tantas hileras como hagan falta.
 * El lugar del instructor va al frente y no cuenta en el aforo. */
export function rejillaFuncional(cuantas, cols = 5, lado = ESTACION.w) {
  const paso = lado + 0.25;
  // Redondeado a centímetros: sumar 1.35 tres veces da 4.050000000000001, y ese
  // ruido acabaría escrito en la base, distinto del SQL que siembra lo mismo.
  const cm = v => Math.round(v * 100) / 100;
  const pos = [{ n: 0, inst: true, x: cm(MARGEN + 2 * paso), y: MARGEN, w: ESTACION.w, h: ESTACION.h }];
  for (let i = 0; i < cuantas; i++) {
    pos.push({ n: i + 1, x: cm(MARGEN + (i % cols) * paso), y: cm(1.9 + Math.floor(i / cols) * paso), w: lado, h: lado });
  }
  return pos;
}

/* Los acomodos del área funcional. El primero es el de siempre —diez estaciones
 * en dos hileras— y es el que usa una clase que no elija ninguno, así que el
 * comportamiento sin tocar nada es idéntico al de antes de que esto existiera.
 *
 * Los demás existen porque el área funcional **no tiene nada fijo al piso**: en
 * una clase de baile nadie se acuesta, así que caben muchas más personas de pie
 * que tapetes caben en el suelo. El reformer no tiene esta pantalla porque sus
 * camas sí están ancladas.
 *
 * Son un punto de partida editable, no una instalación: el estudio los arrastra,
 * los renombra y crea los suyos desde *Estudio → Áreas del estudio*.
 */
export const ACOMODOS = [
  { n: 1, nombre: "Funcional · 10 estaciones", posiciones: rejillaFuncional(10, 5) },
  { n: 2, nombre: "Baile · 18 de pie", posiciones: rejillaFuncional(18, 6, 0.8) },
  { n: 3, nombre: "Circuito · 6 estaciones", posiciones: rejillaFuncional(6, 3) },
];

export const AREAS = [
  {
    id: SALA_REFORMER, nombre: "Pilates Reformer", tipo: "reformer",
    plano: {
      ancho: 6.6, alto: 5.75, lado: "izquierdo", pasillo: { x: MARGEN + CAMA.w, w: PASILLO },
      nota: "10 camas fijas, 5 de cada lado del pasillo. El instructor no ocupa cama.",
    },
    posiciones: camasReformer(),
  },
  {
    id: SALA_FUNCIONAL, nombre: "Área Funcional", tipo: "funcional",
    plano: {
      ancho: 7.1, alto: 4.7, lado: "derecho", pasillo: null,
      nota: "Sin nada fijo al piso: el acomodo se arrastra y cada clase puede usar el suyo.",
      editable: true,
    },
    posiciones: rejillaFuncional(10, 5),
  },
];

/** Filas de la tabla `salas`, recién copiadas (el plano no se comparte por referencia). */
/** Filas de `acomodos`, con ids fijos para que un respaldo del sandbox entre en la base. */
export const acomodosBase = () => ACOMODOS.map(a => ({
  id: idAcomodo(a.n), sala_id: SALA_FUNCIONAL, nombre: a.nombre,
  posiciones: JSON.parse(JSON.stringify(a.posiciones)), activo: true,
}));

/** El acomodo que usa una clase que no eligió ninguno. */
export const ACOMODO_BASE = idAcomodo(1);

export const salasFijas = () => JSON.parse(JSON.stringify(AREAS));
