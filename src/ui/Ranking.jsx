import { useAlmacen } from "../datos/almacen.js";
import * as q from "../datos/consultas.js";
import Avatar from "./Avatar.jsx";
import Icono from "./Icono.jsx";

/* La tabla del ranking, que ven igual el estudio y la alumna.
 *
 * Es un solo componente a propósito: si el admin y el portal pintaran cada uno
 * el suyo, tarde o temprano dirían números distintos y nadie sabría cuál creer.
 *
 * **Los nombres se ven** (Eneas, 14-dic-2026). Quien mira su propio renglón lo
 * ve resaltado, y si no alcanzó el corte se le añade al pie, para que siempre
 * sepa dónde va: un ranking en el que no te encuentras no invita a competir,
 * desanima.
 *
 * `publico` es quién está mirando. Sin él, el estudio ve a todas con su nombre,
 * porque lo necesita para operar. Con él —el portal de la alumna— solo entran
 * quienes consintieron, con el nombre que cada una eligió y sin la racha.
 * Quien mira se ve siempre a sí misma, decida lo que decida: lo que se
 * consiente es que te vean las demás, no que te veas tú.
 */
export default function Ranking({ desde, tope = 10, yo = null, publico = false }) {
  const t = useAlmacen();
  const base = q.rankingComunidad(t, desde, publico);
  const falto = publico && yo && !base.some(f => f.c.id === yo);
  const filas = falto
    ? q.rankingComunidad(t, desde).filter(f => f.c.id === yo).concat(base).sort((a, b) => a.pos - b.pos)
    : base;
  if (!filas.length) return <div className="vacio">{publico
    ? "Todavía nadie ha dicho que quiere aparecer en el ranking. En cuanto alguien lo haga, lo vas a ver aquí."
    : "Nadie ha asistido a clase en este periodo todavía. El ranking se arma solo con las asistencias que recepción va marcando."}</div>;

  const visibles = filas.slice(0, tope);
  const mio = yo ? filas.find(f => f.c.id === yo) : null;
  const fuera = mio && !visibles.some(f => f.c.id === yo);

  const renglon = f => (
    <tr key={f.c.id} className={yo && f.c.id === yo ? "yo" : undefined}>
      <td className="rank-pos">{f.pos <= 3 ? <span className={"rank-medalla p" + f.pos}>{f.pos}</span> : f.pos}</td>
      <td>
        <div className="rank-quien">
          <Avatar persona={f.c} px={30} />
          <b>{f.c.nombre}{yo && f.c.id === yo ? " (tú)" : ""}</b>
        </div>
      </td>
      <td><b>{f.asistencias}</b></td>
      {!publico && <td>{f.racha > 0 ? <span className="chip ok" title="Semanas seguidas viniendo"><Icono n="sube" /> {f.racha}</span> : <span style={{ color: "var(--gris)" }}>—</span>}</td>}
    </tr>
  );

  return (
    <table className="rank">
      <thead><tr><th style={{ width: 54 }}>#</th><th>Quién</th><th style={{ width: 90 }}>Clases</th>{!publico && <th style={{ width: 110 }}>Racha</th>}</tr></thead>
      <tbody>
        {visibles.map(renglon)}
        {fuera && <>
          <tr className="rank-corte"><td colSpan={4}>···</td></tr>
          {renglon(mio)}
        </>}
      </tbody>
    </table>
  );
}
