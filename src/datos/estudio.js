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

/** 11 lugares: el del instructor al frente y 10 estaciones en dos hileras de 5. */
function estacionesFuncional() {
  const paso = ESTACION.w + 0.25;
  const pos = [{ n: 0, inst: true, x: MARGEN + 2 * paso, y: MARGEN, w: ESTACION.w, h: ESTACION.h }];
  let n = 0;
  for (let hilera = 0; hilera < 2; hilera++) {
    for (let c = 0; c < 5; c++) pos.push({ n: ++n, x: MARGEN + c * paso, y: 1.9 + hilera * paso, w: ESTACION.w, h: ESTACION.h });
  }
  return pos;
}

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
      nota: "11 personas: 10 estaciones más el lugar del instructor.",
    },
    posiciones: estacionesFuncional(),
  },
];

/** Filas de la tabla `salas`, recién copiadas (el plano no se comparte por referencia). */
export const salasFijas = () => JSON.parse(JSON.stringify(AREAS));
