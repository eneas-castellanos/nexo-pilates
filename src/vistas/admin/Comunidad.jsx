import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import Avatar from "../../ui/Avatar.jsx";
import Icono from "../../ui/Icono.jsx";
import Ranking from "../../ui/Ranking.jsx";
import { Indice, Stat } from "../../ui/Indice.jsx";
import { hoyStr, fmtFecha, fmtDinero, sumarDias } from "../../utiles.js";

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
    <h1 className="page-title">Comunidad</h1>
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
        Por clases a las que sí vinieron, {etiqueta}. Este es el del estudio y sale completo;
        el que ven los alumnos entre sí solo trae a quien aceptó aparecer.
      </p>
      <Ranking desde={desde} tope={15} />
      <ConsentimientoRanking t={t} />
    </div>

    <Indice n={4} beta>Quién lleva más racha</Indice>
    <div className="card">
      <RachasVivas />
    </div>

    <Indice n={5} beta>Equipos que concursan</Indice>
    <Equipos />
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


/* Los equipos que concursan entre sí.
 *
 * Es la parte de «comunidades» que Eneas pidió y la única de la gamificación
 * que toca la base: una racha se deriva, un equipo hay que decidirlo.
 *
 * El marcador va **por persona**, no por total: un equipo de ocho siempre le
 * ganaría a uno de cinco si se sumaran las clases a secas, y entonces el
 * concurso lo decidiría el tamaño del equipo y no la constancia.
 */
function Equipos() {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const [nombre, setNombre] = useState("");
  const [abierto, setAbierto] = useState(null);
  const eqs = q.marcadorEquipos(t);
  const vivos = eqs.filter(e => e.abierto);

  return (<div className="card">
    <p style={{ fontSize: 13.5, color: "var(--gris)", marginBottom: 14, lineHeight: 1.6 }}>
      Un equipo es un concurso con fechas —el reto de enero, las de la mañana contra las de la tarde—, no una etiqueta permanente.
      El marcador cuenta <b>por persona</b>: así no gana el equipo más grande, gana el más constante.
    </p>

    <div className="toolbar" style={{ marginBottom: 14 }}>
      <input aria-label="Nombre del equipo nuevo" placeholder="Nombre del equipo nuevo" value={nombre} onChange={e => setNombre(e.target.value)}
        style={{ maxWidth: 280 }} onKeyDown={e => { if (e.key === "Enter" && nombre.trim()) { ejecutar(api.guardarEquipo, { nombre }); setNombre(""); } }} />
      <button className="btn" disabled={!nombre.trim()} onClick={() => { ejecutar(api.guardarEquipo, { nombre }); setNombre(""); }}>+ Crear equipo</button>
      <div className="esp" />
    </div>

    {!eqs.length && <div className="vacio">Todavía no hay equipos. Crea dos y reparte a los alumnos: el marcador se arma solo con las asistencias que ya se marcan.</div>}

    {vivos.length === 1 && <p style={{ fontSize: 13, color: "var(--ambar)", marginBottom: 12 }}>
      <Icono n="info" /> Hay un solo equipo abierto. Un concurso necesita al menos dos.
    </p>}

    {eqs.map(e => (
      <div key={e.id} className={"equipo" + (e.abierto ? "" : " cerrado")}>
        <div className="equipo-cab" onClick={() => setAbierto(abierto === e.id ? null : e.id)}>
          <span className="equipo-pos">{e.abierto && vivos.length > 1 ? "#" + (vivos.findIndex(x => x.id === e.id) + 1) : "—"}</span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 15.5 }}>{e.nombre}</b>
            {!e.abierto && <span className="chip gris" style={{ marginLeft: 7 }}>Cerrado el {fmtFecha(e.hasta)}</span>}
            <div style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 2 }}>
              {e.integrantes} {e.integrantes === 1 ? "integrante" : "integrantes"} · desde el {fmtFecha(e.desde)}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "var(--display)", fontSize: 30, fontWeight: 500, lineHeight: 1 }}>{e.porPersona}</div>
            <div style={{ fontSize: 10.5, color: "var(--gris)", textTransform: "uppercase", letterSpacing: .9 }}>clases por persona</div>
          </div>
          <span className="equipo-flecha">{abierto === e.id ? "−" : "+"}</span>
        </div>

        {abierto === e.id && <div className="equipo-cuerpo">
          <div style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 10 }}>
            {e.asistencias} asistencias en total dentro del periodo del concurso.
          </div>
          {!e.miembros.length && <div className="vacio" style={{ padding: "14px 0" }}>Nadie en este equipo todavía. Agrega a alguien abajo.</div>}
          {e.miembros.map(m => (
            <div className="alerta-item" key={m.id}>
              <Avatar persona={m.c} px={30} />
              <div className="txt" style={{ marginLeft: 9 }}><b>{m.c.nombre}</b><span>Racha de {q.rachaDe(t, m.c.id).actual} semanas</span></div>
              <button className="btn mini ghost" onClick={() => ejecutar(api.sacarDeEquipo, m.id)}>Sacar</button>
            </div>
          ))}

          <div className="toolbar" style={{ marginTop: 12 }}>
            <select defaultValue="" onChange={ev => { if (ev.target.value) { ejecutar(api.sumarAEquipo, e.id, ev.target.value); ev.target.value = ""; } }} style={{ maxWidth: 260 }}>
              <option value="">Agregar a alguien…</option>
              {q.libresParaEquipo(t, e.id).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <div className="esp" />
            {e.abierto
              ? <button className="btn sec mini" onClick={() => { if (confirm("Cerrar «" + e.nombre + "»? El marcador se queda como está y no se borra nada.")) ejecutar(api.cerrarEquipo, e.id); }}>Cerrar concurso</button>
              : <button className="btn sec mini" onClick={() => ejecutar(api.reabrirEquipo, e.id)}>Reabrir</button>}
            <button className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar «" + e.nombre + "»? Esto sí borra el equipo y su marcador.")) ejecutar(api.borrarEquipo, e.id); }}>
              <Icono n="borrar" t={15} />
            </button>
          </div>
        </div>}
      </div>
    ))}
  </div>);
}


/* ---- Quién aceptó aparecer ante las demás (beta, 14-dic-2026) ----
 *
 * El estudio ve este ranking completo porque lo necesita para operar y es el
 * responsable del tratamiento. Lo que las alumnas consienten es que *las otras
 * alumnas* las vean, y eso lo decide cada una en su portal.
 *
 * Este renglón existe para que recepción sepa si ya vale la pena presumir el
 * ranking, o si todavía casi nadie ha contestado. **No trae un botón para
 * decidir por ellas**: un consentimiento que otro da por ti no es
 * consentimiento, y tenerlo a la mano invita a usarlo.
 */
function ConsentimientoRanking({ t }) {
  const c = q.consentimientoRanking(t);
  if (!c.total) return null;
  const aceptaron = c.nombre + c.inicial;

  return (
    <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--arena)", fontSize: 13, color: "var(--gris)", lineHeight: 1.7 }}>
      <b style={{ color: "var(--tinta)" }}>{aceptaron} de {c.total}</b> aceptaron aparecer ante las demás
      {c.inicial > 0 && <> —{c.inicial} solo con su nombre de pila—</>}
      {c.no > 0 && <>, {c.no === 1 ? "una prefirió" : c.no + " prefirieron"} no salir</>}
      {c.pendientes > 0 && <> y a <b style={{ color: "var(--tinta)" }}>{c.pendientes}</b> todavía no {c.pendientes === 1 ? "se le" : "se les"} pregunta: la pregunta {c.pendientes === 1 ? "le sale sola la próxima vez que entre" : "les sale sola la próxima vez que entren"} a su portal</>}.
      {" "}Lo decide cada quien desde su portal, y se puede cambiar cuando quiera.
    </div>
  );
}
