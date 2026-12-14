import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import { fmtFecha, hm } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Maniqui from "../../ui/Maniqui.jsx";

// El plano se dibuja a escala desde las medidas en metros de datos/estudio.js: cada lugar
// se coloca por coordenada, no por casilla de rejilla, para que se vea como el estudio.
const ANCHO_PX = 420;   // ancho con el que se pinta un área en el modal
const ANCHO_MINI = 180; // ancho de la vista en miniatura

const nombreCorto = cl => { if (!cl) return ""; const p = cl.nombre.trim().split(/\s+/); return p[0] + (p[1] ? " " + p[1][0] + "." : ""); };
const escalaDe = (sala, mini, ancho) => (ancho || (mini ? ANCHO_MINI : ANCHO_PX)) / ((sala.plano || {}).ancho || 1);

/** Un lugar del plano: cama del reformer o estación del área funcional. */
function Lugar({ t, forma, p, ocupanteId, onElegir, onCaido, mini }) {
  const esc = p.esc;
  const caja = { left: p.x * esc, top: p.y * esc, width: p.w * esc, height: p.h * esc };
  const base = "lugar " + forma + (p.lado === "der" ? " der" : "");
  const compacto = mini || p.w * esc < 60; // en cajas angostas solo cabe el número
  // La figura va solo en el área funcional: ahí el lugar es un hueco donde
  // alguien se para. Una cama de reformer es un aparato, ancho y bajo, y
  // dibujada como cama dice más que un maniquí apretado dentro.
  const alto = forma === "estacion" ? Math.min(p.h * esc - (compacto ? 15 : 27), p.h * esc * 0.66) : 0;
  const fig = l => (alto > 13 ? <Maniqui lleno={l} alto={alto} /> : null);

  // Fuera de servicio manda sobre todo lo demás: si la cama está descompuesta,
  // da igual que alguien la tuviera apartada. Eso es justo lo que hay que ver.
  const caido = p.inst ? null : q.bloqueoDe(t, p.sala_id, p.n);
  if (caido) {
    // Clicable solo donde se administra el estudio (`onCaido`). Al reservar no:
    // ahí un lugar caído es un lugar que no está, y no hay nada que tocar.
    // Si alguien la tenía apartada, su nombre es lo más importante de la
    // pantalla: es a quien hay que mover antes de la clase. Taparlo con el
    // motivo de la avería sería perder justo el dato que obliga a actuar.
    const atrapada = ocupanteId ? (q.cliente(t, ocupanteId) || q.invitado(t, ocupanteId)) : null;
    const tit = "Lugar " + p.n + " fuera de servicio — " + caido.motivo + (caido.nota ? ": " + caido.nota : "") + " · desde " + caido.desde
      + (atrapada ? " · " + atrapada.nombre + " lo tiene apartado: hay que darle otro lugar" : "");
    return onCaido ? (
      <div role="button" tabIndex={0} className={base + " bloqueado clicable"} style={{ ...caja, cursor: "pointer" }}
        title={tit + " · tócalo para regresarlo a servicio"} onClick={() => onCaido(p.n)}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onCaido(p.n); } }}>
        {fig(!!atrapada)}<span className="lugar-num">{p.n}</span>
        {!compacto && <span className="lugar-nombre">{atrapada ? "⚠ " + nombreCorto(atrapada) : caido.motivo}</span>}
      </div>
    ) : (
      <div className={base + " bloqueado"} style={caja} title={tit}>
        {fig(!!atrapada)}<span className="lugar-num">{p.n}</span>
        {!compacto && <span className="lugar-nombre">{atrapada ? "⚠ " + nombreCorto(atrapada) : caido.motivo}</span>}
      </div>);
  }

  if (p.inst) return (
    <div className={base + " instructor"} style={caja} title="Lugar del instructor — no cuenta en el aforo">
      <span className="lugar-num"><Icono n="instructor" t={15} /></span>{!compacto && <span className="lugar-nombre">Instructor</span>}
    </div>);

  if (ocupanteId) {
    const alumno = q.cliente(t, ocupanteId);
    const inv = alumno ? null : q.invitado(t, ocupanteId);
    const per = alumno || inv;
    const anfitrion = inv ? q.cliente(t, inv.alumno_id) : null;
    return (
      <div className={base + " ocupado"} style={caja}
        title={(per ? per.nombre : "Ocupado") + (inv ? " — Invitado de " + (anfitrion ? anfitrion.nombre : "—") : "")}>
        {fig(true)}<span className="lugar-num">{p.n}</span>
        {!compacto && <span className="lugar-nombre">{inv && <Icono n="invitados" t={12} />}{inv ? " " : ""}{nombreCorto(per) || "Ocupado"}</span>}
      </div>);
  }

  if (onElegir) return (
    <div role="button" tabIndex={0} className={base + " libre clicable"} style={caja} title={"Apartar el lugar " + p.n}
      onClick={() => onElegir(String(p.n))}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onElegir(String(p.n)); } }}>
      {fig(false)}<span className="lugar-num">{p.n}</span>{!compacto && <span className="lugar-nombre">Libre</span>}
    </div>);

  return (
    <div className={base + " libre"} style={caja} title={"Lugar " + p.n + " — libre"}>
      {fig(false)}<span className="lugar-num">{p.n}</span>{!compacto && <span className="lugar-nombre">Libre</span>}
    </div>);
}

/**
 * Plano de un área del estudio, a escala. `ocupados` mapea lugar → id de persona.
 * Con `onElegir(lugar)` los lugares libres son clicables.
 */
export function PlanoSala({ sala, ocupados = {}, onElegir, onCaido, mini, ancho }) {
  const t = useAlmacen();
  if (!sala) return null;
  const pl = sala.plano || {};
  const esc = escalaDe(sala, mini, ancho);
  const forma = sala.tipo === "reformer" ? "cama" : "estacion";
  return (
    <div className={"plano" + (mini ? " mini" : "")} style={{ width: pl.ancho * esc, height: pl.alto * esc }}>
      {pl.pasillo && <div className="pasillo" style={{ left: pl.pasillo.x * esc, width: pl.pasillo.w * esc }}>{!mini && <span>Pasillo</span>}</div>}
      {(sala.posiciones || []).map(p => (
        <Lugar key={p.inst ? "inst" : p.n} t={t} forma={forma} mini={mini} onElegir={onElegir} onCaido={onCaido}
          p={{ ...p, esc, sala_id: sala.id }} ocupanteId={ocupados[String(p.n)]} />
      ))}
    </div>
  );
}

/** Mapa de lugares de la clase. Si recibe `onElegir(n)`, los lugares libres son clicables. */
export function MapaSala({ clase, onElegir, mini }) {
  const t = useAlmacen();
  const s = q.salaDeClase(t, clase); if (!s) return null;
  return (
    <div className="mapa-scroll">
      <PlanoSala sala={s} ocupados={q.lugaresOcupados(t, clase.id)} onElegir={onElegir} mini={mini} />
    </div>
  );
}

/** Selector de lugar al reservar. `onElegir(lugar|null)`; `onCancelar()`. */
export function SelectorLugar({ clase, persona, esInvitado, onElegir, onCancelar }) {
  const t = useAlmacen();
  const s = q.salaDeClase(t, clase);
  const esReformer = s && s.tipo === "reformer";
  return (
    <>
      <h3>Elige tu {esReformer ? "cama" : "lugar"} — {q.nombreTipo(t, clase)}</h3>
      <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 4 }}>{s ? s.nombre : ""} · {fmtFecha(clase.fecha)} {hm(clase.hora)} · {q.nombreInstructor(t, clase)}</p>
      <p style={{ color: "var(--gris)", fontSize: 12.5, marginBottom: 12 }}>Reservando para <b>{persona ? persona.nombre : ""}{esInvitado ? " (invitado)" : ""}</b> — los lugares ocupados muestran quién estará ahí, por si quieres quedar cerca de alguien 😉</p>
      <MapaSala clase={clase} onElegir={onElegir} />
      <div className="leyenda" style={{ marginTop: 10 }}><span className="chip ok">Libre — tócalo para apartarlo</span><span className="chip" style={{ color: "var(--ocupado)", background: "var(--ocupado-bg)" }}>Apartado (con nombre)</span><span className="chip" style={{ color: "var(--rojo)", background: "var(--rojo-bg)" }}>Fuera de servicio</span></div>
      <div className="pie"><button className="btn sec" onClick={() => onElegir(q.primerLugarLibre(t, clase))}>Asignación automática</button>
        <button className="btn ghost" onClick={onCancelar}>Cancelar</button></div>
    </>
  );
}
