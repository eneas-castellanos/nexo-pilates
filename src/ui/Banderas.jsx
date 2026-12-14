import Icono from "./Icono.jsx";
import * as q from "../datos/consultas.js";
import { useAlmacen } from "../datos/almacen.js";

/* Las banderas del renglón: lo que hay que saber de alguien sin abrir su ficha.
 *
 * Un solo componente para el pase de lista, la recepción y el portal del
 * instructor, porque si cada pantalla decidiera qué enseñar, acabarían
 * enseñando cosas distintas de la misma persona.
 *
 * `soloSalud` es para el instructor: él ve la bandera de salud y nada más —ni
 * deudas, ni paquetes—, que es exactamente lo que la RLS le permite leer. La
 * pantalla respeta aquí el mismo límite que la base, no uno más laxo.
 */
export default function Banderas({ reserva, clase, soloSalud = false }) {
  const t = useAlmacen();
  const bs = q.banderasDe(t, reserva, clase).filter(b => !soloSalud || b.k === "salud");
  if (!bs.length) return null;
  return (<>
    {bs.map(b => (
      <span key={b.k} className={"chip " + b.tono} title={b.dice} style={{ marginLeft: 5 }}>
        <Icono n={b.ico} /> {b.txt}{b.detalle ? " · " + b.detalle : ""}
      </span>
    ))}
  </>);
}
