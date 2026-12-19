import Icono from "./Icono.jsx";
import Beta from "./Beta.jsx";

/* Índice editorial.
 *
 * Paso 3 de la estética de CoreAccess (ver `docs/competencia/estetica-coreaccess.md`):
 * encima de cada bloque grande va una línea chiquita numerada —«(01) RESUMEN DE
 * HOY»— y cada cifra lleva su número. Cuesta nada y es buena parte de lo que
 * hace que una pantalla se vea diseñada y no programada: el número ordena la
 * lectura y dice cuántas cosas hay, sin añadir una sola palabra.
 *
 * Las tres piezas aceptan `beta`, que pinta el distintivo de función nueva
 * (ver `src/ui/Beta.jsx`): así marcar un bloque recién llegado cuesta una
 * palabra y no hay excusa para no hacerlo.
 *
 * Los números se pasan a mano, no se cuentan solos: lo que se numera es lo que
 * el estudio tiene que mirar en orden, y ese orden es una decisión de la vista,
 * no del componente.
 */

/** 1 → «01». Dos cifras siempre, que es lo que alinea la columna. */
const dos = n => String(n).padStart(2, "0");

/**
 * La línea numerada que encabeza un bloque de la página.
 * El filete que la sigue corre hasta el borde y es lo que la ata al ancho.
 */
export function Indice({ n, beta, children }) {
  return (
    // LA LÍNEA NUMERADA ES UN ENCABEZADO, NO UNA DECORACIÓN.
    // Encabeza un bloque entero de la página —«(04) PENDIENTES DEL ESTUDIO»— y las
    // tarjetas que vienen debajo cuelgan de ella. Siendo un `div` no había forma de
    // saltar de bloque en bloque ni de notar dónde acaba uno; el CSS de `.indice` ya
    // fija tamaño, peso y margen, así que la etiqueta cambia y el aspecto no.
    <h2 className="indice">
      <span className="indice-n">({dos(n)})</span>
      <span>{children}</span>
      {beta && <Beta />}
    </h2>
  );
}

/**
 * Título de sección dentro de una tarjeta, con su número opcional.
 * Es el mismo `.seccion-titulo` de siempre; el número solo aparece si se pide.
 */
export function Seccion({ n, ico, beta, nivel = 2, children }) {
  // `nivel` existe porque el mismo título vale dos cosas según dónde esté: en una
  // página que sólo tiene tarjetas es una sección de primer orden (h2), y en una que
  // antes agrupa con `Indice` es una subsección de ese bloque (h3). Inventar una
  // jerarquía plana sería decir que la tarjeta y el bloque que la contiene son
  // hermanos, y entonces nadie sabe dónde termina el bloque.
  const H = "h" + nivel;
  return (
    <H className="seccion-titulo">
      {n != null && <span className="indice-n">({dos(n)})</span>}
      {ico && <Icono n={ico} />}
      {children}
      {beta && <Beta />}
    </H>
  );
}

/**
 * Tarjeta de cifra. La cifra manda, la etiqueta va chica debajo y el número
 * del índice se queda en la esquina, tenue: numera sin competir.
 */
export function Stat({ n, tono, num, lbl, sub, beta, onClick, title }) {
  // UNA CIFRA QUE SE PUEDE TOCAR ES UN BOTÓN; UNA QUE NO, NO LO ES.
  // La misma tarjeta sirve para las dos cosas y la etiqueta cambia con `onClick`,
  // porque un `div` clicable no se alcanza con Tab y un `<button>` que no hace nada
  // se anuncia como si hiciera algo. El aspecto no cambia: `.stat` sigue poniendo
  // el fondo, el marco y el relleno, y el reset del botón va con especificidad cero.
  const Caja = onClick ? "button" : "div";
  return (
    <Caja className={"stat" + (tono ? " " + tono : "")} title={title}
      type={onClick ? "button" : undefined}
      onClick={onClick} style={onClick ? { cursor: "pointer" } : undefined}>
      {n != null && <span className="stat-n">{dos(n)}</span>}
      <div className="num">{num}</div>
      <div className="lbl">{lbl} {beta && <Beta />}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </Caja>
  );
}
