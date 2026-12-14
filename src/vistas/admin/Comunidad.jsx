import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import Avatar from "../../ui/Avatar.jsx";
import Icono from "../../ui/Icono.jsx";
import Ranking from "../../ui/Ranking.jsx";
import { Indice, Stat } from "../../ui/Indice.jsx";
import { hoyStr, fechaStr, fmtDinero, sumarDias } from "../../utiles.js";

/* Comunidad: quién viene, quién lleva racha y cuánto cuestan las faltas.
 *
 * Lo pidió Eneas antes de que se lo enseñaran en ninguna demo: «generar ahí
 * como comunidades, que puedan estar concursando entre ellos». Esta pantalla es
 * el lado del estudio; la alumna ve su propia racha, sus insignias y el mismo
 * ranking en su portal.
 *
 * Todo lo que se ve aquí se deriva de las asistencias que recepción ya marca.
 * No hay nada que capturar y no hay un botón de «otorgar»: el día que haya que
 * teclear algo para que el ranking sea cierto, deja de ser cierto.
 */
const PERIODOS = [
  { k: "mes",   txt: "Este mes",     desde: () => hoyStr().slice(0, 7) + "-01" },
  { k: "90",    txt: "90 días",      desde: () => sumarDias(hoyStr(), -90) },
  { k: "anio",  txt: "Este año",     desde: () => hoyStr().slice(0, 4) + "-01-01" },
  { k: "todo",  txt: "Desde siempre", desde: () => null },
];

export default function Comunidad() {
  const t = useAlmacen();
  const [per, setPer] = useState("mes");
  const desde = (PERIODOS.find(p => p.k === per) || PERIODOS[0]).desde();
  const etiqueta = (PERIODOS.find(p => p.k === per) || PERIODOS[0]).txt.toLowerCase();

  const filas = q.rankingComunidad(t, desde);
  const asis = q.asistenciaEstudio(t, desde);
  const conRacha = t.clientes.filter(c => q.rachaDe(t, c.id).actual >= 2).length;
  const vivas = t.clientes.filter(c => q.rachaDe(t, c.id).viva).length;

  return (<>
    <div className="page-title">Comunidad</div>
    <div className="page-sub">Constancia, rachas y el costo de las faltas — todo sale de las asistencias marcadas</div>

    <div className="toolbar">
      <div className="mini-tabs">
        {PERIODOS.map(p => <button key={p.k} className={per === p.k ? "activo" : ""} onClick={() => setPer(p.k)}>{p.txt}</button>)}
      </div>
      <div className="esp" />
    </div>

    <Indice n={1} beta>Cómo va la constancia</Indice>
    <div className="grid grid-4">
      <Stat n={1} num={filas.length} lbl={"Alumnos vinieron " + etiqueta} />
      <Stat n={2} num={vivas} lbl="Ya vinieron esta semana" tono={vivas ? "ok" : undefined} />
      <Stat n={3} num={conRacha} lbl="Llevan racha de 2 semanas o más" />
      <Stat n={4} num={asis.tasa == null ? "—" : asis.tasa + "%"} lbl="De lo reservado, sí asistieron" tono={asis.tasa != null && asis.tasa < 80 ? "warn" : "ok"} />
    </div>

    <Indice n={2} beta>Lo que cuestan las faltas</Indice>
    <div className="card">
      {!asis.marcadas ? <div className="vacio">Todavía no hay asistencias marcadas en este periodo. En cuanto recepción empiece a pasar lista, aquí aparece cuánto cuestan las faltas.</div> : <>
        <div className="grid grid-4" style={{ marginBottom: 0 }}>
          <Stat n={1} num={asis.asistio} lbl="Asistencias" tono="ok" />
          <Stat n={2} num={asis.falta} lbl="Faltas sin avisar" tono={asis.falta ? "warn" : undefined} />
          <Stat n={3} num={asis.cancelada} lbl="Cancelaciones" />
          <Stat n={4} tono={asis.perdido ? "warn" : undefined}
            num={asis.perdido == null ? "—" : fmtDinero(asis.perdido)} lbl="No se cobró por faltas"
            sub={asis.precioClase == null ? "Falta un paquete con precio para poder calcularlo" : asis.falta + " faltas × " + fmtDinero(asis.precioClase)} />
        </div>
        {asis.perdido > 0 && <p style={{ fontSize: 13, color: "var(--gris)", marginTop: 14, lineHeight: 1.6 }}>
          La clase se descuenta del paquete al reservar, así que ese dinero ya entró: lo que dice la cifra es cuánto del estudio se quedó vacío habiendo sido pagado.
          Es el lugar que otra persona no pudo tomar.
        </p>}
      </>}
    </div>

    <Indice n={3} beta>El ranking</Indice>
    <div className="card">
      <p style={{ fontSize: 13.5, color: "var(--gris)", marginBottom: 12 }}>
        Por clases a las que sí vinieron, {etiqueta}. Los alumnos lo ven igual en su portal, con su propio renglón resaltado.
      </p>
      <Ranking desde={desde} tope={15} />
    </div>

    <Indice n={4} beta>Quién lleva más racha</Indice>
    <div className="card">
      <RachasVivas />
    </div>
  </>);
}

/** Las rachas vivas, ordenadas. Es la lista de a quién no conviene perder. */
function RachasVivas() {
  const t = useAlmacen();
  const filas = t.clientes
    .map(c => ({ c, r: q.rachaDe(t, c.id) }))
    .filter(x => x.r.actual > 0)
    .sort((a, b) => b.r.actual - a.r.actual || a.c.nombre.localeCompare(b.c.nombre))
    .slice(0, 12);

  if (!filas.length) return <div className="vacio">Nadie lleva racha todavía. Una racha empieza con venir dos semanas seguidas.</div>;

  return (<>
    <table>
      <thead><tr><th>Quién</th><th style={{ width: 130 }}>Racha actual</th><th style={{ width: 130 }}>Su mejor</th><th style={{ width: 120 }}>Esta semana</th></tr></thead>
      <tbody>
        {filas.map(({ c, r }) => <tr key={c.id}>
          <td><div className="rank-quien"><Avatar persona={c} px={28} /><b>{c.nombre}</b></div></td>
          <td><b style={{ fontSize: 16 }}>{r.actual}</b> <span style={{ color: "var(--gris)", fontSize: 12.5 }}>sem</span></td>
          <td>{r.mejor}</td>
          <td>{r.viva ? <span className="chip ok"><Icono n="palomita" /> Ya vino</span> : <span className="chip ambar" title="Todavía puede: la racha no se rompe hasta que termine la semana">Le falta</span>}</td>
        </tr>)}
      </tbody>
    </table>
    <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 12, lineHeight: 1.6 }}>
      La racha cuenta semanas seguidas viniendo al menos una vez, de lunes a domingo. No se rompe a media semana:
      quien no ha venido todavía aparece como «le falta», no como si ya hubiera fallado.
    </p>
  </>);
}
