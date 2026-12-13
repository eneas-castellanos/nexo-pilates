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
    <div className="indice">
      <span className="indice-n">({dos(n)})</span>
      <span>{children}</span>
      {beta && <Beta />}
    </div>
  );
}

/**
 * Título de sección dentro de una tarjeta, con su número opcional.
 * Es el mismo `.seccion-titulo` de siempre; el número solo aparece si se pide.
 */
export function Seccion({ n, ico, beta, children }) {
  return (
    <div className="seccion-titulo">
      {n != null && <span className="indice-n">({dos(n)})</span>}
      {ico && <Icono n={ico} />}
      {children}
      {beta && <Beta />}
    </div>
  );
}

/**
 * Tarjeta de cifra. La cifra manda, la etiqueta va chica debajo y el número
 * del índice se queda en la esquina, tenue: numera sin competir.
 */
export function Stat({ n, tono, num, lbl, sub, beta, onClick, title }) {
  return (
    <div className={"stat" + (tono ? " " + tono : "")} title={title}
      onClick={onClick} style={onClick ? { cursor: "pointer" } : undefined}>
      {n != null && <span className="stat-n">{dos(n)}</span>}
      <div className="num">{num}</div>
      <div className="lbl">{lbl} {beta && <Beta />}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
