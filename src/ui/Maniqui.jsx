/* El maniquí de madera que marca un lugar del salón.
 *
 * Por qué una figura y no un cuadro (Eneas, 14-dic-2026): *«como son personas,
 * hazme figuritas tipo humanas… como esos modelos de madera que son flexibles»*.
 * Un cuadro dice «aquí hay una casilla»; un maniquí dice «aquí va alguien», que
 * es lo que de verdad se está apartando.
 *
 * Es el modelo articulado de dibujo: cabeza, pecho, cadera y las piezas de los
 * brazos y las piernas separadas por sus articulaciones. Se dibuja con
 * `currentColor`, así que **toma el color del estado del lugar** —libre,
 * ocupado, instructor— y sigue a los seis temas sin escribir un solo color
 * aquí. Esa es también la razón de que no lleve el tono madera a mano: el color
 * lo manda el tema, no este archivo.
 *
 * Solo se usa en el área funcional. Las camas del reformer son un aparato, no
 * un hueco donde alguien se para, y además son anchas y bajas: ahí la cama
 * dibujada como cama dice más que una figura apretada dentro.
 */

const CAJA = { w: 40, h: 70 };

export default function Maniqui({ lleno = false, alto = 44, titulo }) {
  // Hueco = lugar libre; lleno = ya lo apartaron. La diferencia se ve de lejos
  // sin depender solo del color, que es lo que pide un plano que se mira de
  // reojo desde el mostrador.
  const relleno = lleno ? "currentColor" : "none";
  const grosor = lleno ? 0 : 1.6;
  return (
    <svg className="maniqui" width={(alto * CAJA.w) / CAJA.h} height={alto}
      viewBox={`${-CAJA.w / 2} 0 ${CAJA.w} ${CAJA.h}`} aria-hidden={titulo ? undefined : "true"}
      role={titulo ? "img" : undefined} focusable="false">
      {titulo && <title>{titulo}</title>}
      <g fill={relleno} stroke="currentColor" strokeWidth={grosor} strokeLinejoin="round">
        <ellipse cx="0" cy="7" rx="5.4" ry="6.6" />
        <rect x="-1.7" y="12.6" width="3.4" height="4.4" />
        <path d="M-8 18 L8 18 L6.6 30 L-6.6 30 Z" />
        <ellipse cx="0" cy="32.4" rx="3.7" ry="2.3" />
        <path d="M-6.6 35.2 L6.6 35.2 L5.4 43.6 L-5.4 43.6 Z" />
        <rect x="-13.4" y="18.6" width="4.2" height="10.6" rx="2.1" />
        <rect x="-13.2" y="30.4" width="3.8" height="10" rx="1.9" />
        <rect x="9.2" y="18.6" width="4.2" height="10.6" rx="2.1" />
        <rect x="9.4" y="30.4" width="3.8" height="10" rx="1.9" />
        <rect x="-5.3" y="45" width="4.7" height="11" rx="2.35" />
        <rect x="-5" y="57.2" width="4.2" height="9.4" rx="2.1" />
        <rect x="0.6" y="45" width="4.7" height="11" rx="2.35" />
        <rect x="0.8" y="57.2" width="4.2" height="9.4" rx="2.1" />
      </g>
    </svg>
  );
}
