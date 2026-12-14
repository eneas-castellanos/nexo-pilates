import Icono from "./Icono.jsx";

/* La insignia de la alumna, ganada o por ganar.
 *
 * Las dos se muestran siempre, y esa es la decisión de diseño: una insignia que
 * solo aparece cuando ya la tienes no empuja a nadie. La que falta se ve en
 * gris con su avance debajo —«7/10»—, que es lo que convierte una medalla en
 * una meta.
 *
 * El color sale del tema (`--ambar` sobre `--ambar-bg`, el par de los
 * distintivos), nunca escrito a mano: así sigue a los seis lienzos y lo barre
 * `npm run prueba:temas` con todo lo demás.
 */
export default function Medalla({ insignia, px = 56 }) {
  const { nombre, dice, ico, ganada, avance } = insignia;
  return (
    <div className={"medalla" + (ganada ? " ganada" : "")} title={ganada ? dice : dice + (avance ? " — vas en " + avance : "")}>
      <div className="medalla-disco" style={{ width: px, height: px }}>
        <Icono n={ico} t={Math.round(px * 0.46)} />
      </div>
      <div className="medalla-nom">{nombre}</div>
      {!ganada && avance && <div className="medalla-avance">{avance}</div>}
    </div>
  );
}
