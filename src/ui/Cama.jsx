/* La cama del Reformer, vista desde arriba.
 *
 * Eneas eligió esta entre cuatro mockups (`docs/mockups/camas.png`): la cama
 * dibujada y, cuando alguien la aparta, el maniquí acostado encima. Antes era
 * un rectángulo, que no decía si era una cama, un tapete o una casilla.
 *
 * Es un aparato real y por eso se dibuja como aparato: el marco, los dos
 * rieles, el carro que se desliza, los resortes y la barra de pies. La
 * persona va acostada con la cabeza en las hombreras, que es el extremo
 * contrario a la barra, como se usa de verdad.
 *
 * Todo con `currentColor`, así que toma el color del estado del lugar —libre,
 * apartada, fuera de servicio— y sigue a los seis temas sin un solo color
 * escrito aquí. El lado derecho del pasillo se voltea con `espejo`, igual que
 * antes se volteaba la barrita del cabecero.
 */

export default function Cama({ ocupada = false, espejo = false, simple = false }) {
  return (
    <svg className="cama-svg" viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true" focusable="false"
      style={espejo ? { transform: "scaleX(-1)" } : undefined}>
      <g fill="none" stroke="currentColor" strokeWidth="2.4" opacity=".5">
        <rect x="3" y="7" width="234" height="58" rx="5" />
        <rect x="28" y="13" width="92" height="46" rx="4" />
        <rect x="196" y="11" width="8" height="50" rx="4" />
        {!simple && <>
          <line x1="12" y1="19" x2="228" y2="19" strokeWidth="1.8" />
          <line x1="12" y1="53" x2="228" y2="53" strokeWidth="1.8" />
          <path d="M126 30 q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0 q4 -4 8 0" strokeWidth="1.8" />
          <path d="M126 42 q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0 q4 -4 8 0" strokeWidth="1.8" />
        </>}
      </g>
      {/* La persona acostada. Entra solo cuando el lugar está apartado: una
          cama vacía es una cama vacía, y dibujarle una silueta tenue sería
          decir que hay alguien a medias. */}
      {ocupada && (
        <g transform="translate(34,36) rotate(-90) scale(1.08)" fill="currentColor">
          <ellipse cx="0" cy="7" rx="5.4" ry="6.6" />
          <rect x="-1.7" y="12.6" width="3.4" height="4.4" />
          <path d="M-8 18 L8 18 L6.6 30 L-6.6 30 Z" />
          <ellipse cx="0" cy="32.4" rx="3.7" ry="2.3" />
          <path d="M-6.6 35.2 L6.6 35.2 L5.4 43.6 L-5.4 43.6 Z" />
          <rect x="-13.4" y="18.6" width="4.2" height="21.8" rx="2.1" />
          <rect x="9.2" y="18.6" width="4.2" height="21.8" rx="2.1" />
          <rect x="-5.3" y="45" width="4.7" height="22" rx="2.35" />
          <rect x="0.6" y="45" width="4.7" height="22" rx="2.35" />
        </g>
      )}
    </svg>
  );
}
