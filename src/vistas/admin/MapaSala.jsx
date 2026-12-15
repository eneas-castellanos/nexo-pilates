import { useLayoutEffect, useRef, useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import { fmtFecha, hm } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Maniqui from "../../ui/Maniqui.jsx";
import Cama from "../../ui/Cama.jsx";

// El plano se dibuja a escala desde las medidas en metros de datos/estudio.js: cada lugar
// se coloca por coordenada, no por casilla de rejilla, para que se vea como el estudio.
const ANCHO_PX = 420;   // ancho con el que se pinta un área en el modal
const ANCHO_MINI = 180; // ancho de la vista en miniatura

const nombreCorto = cl => { if (!cl) return ""; const p = cl.nombre.trim().split(/\s+/); return p[0] + (p[1] ? " " + p[1][0] + "." : ""); };
const escalaDe = (sala, mini, ancho) => (ancho || (mini ? ANCHO_MINI : ANCHO_PX)) / ((sala.plano || {}).ancho || 1);

/**
 * Cuánto ancho hay de verdad donde va el plano.
 *
 * El ancho de arriba es el que se QUIERE, no el que hay: 420 en el modal, 330 en
 * las áreas del estudio. En una pantalla de 375 lo que queda dentro de la tarjeta
 * son 313, y el dibujo se salía por el lado derecho con sus camas 6 a 10 cortadas.
 *
 * Se mide y se encoge, nunca se agranda: en el escritorio sobra sitio, así que el
 * mínimo sigue siendo el ancho pedido y el plano se ve exactamente igual que antes.
 */
function useAnchoDisponible(activo) {
  const caja = useRef(null);
  const [medido, setMedido] = useState(null);
  useLayoutEffect(() => {
    const el = caja.current;
    if (!activo || !el || typeof ResizeObserver === "undefined") return;
    const mide = () => { const w = el.clientWidth; if (w > 40) setMedido(w); };
    mide();
    const ro = new ResizeObserver(mide);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activo]);
  return [caja, medido];
}

/** Un lugar del plano: cama del reformer o estación del área funcional. */
function Lugar({ t, forma, p, ocupanteId, onElegir, onCaido, mini }) {
  const esc = p.esc;
  const esCama = forma === "cama";
  const compacto = mini || p.w * esc < 60;   // en cajas angostas solo cabe el número

  /* El nombre va DEBAJO de la cama, no encima (Eneas, 14-dic-2026): *«el
   * nombre no lo pongas sobre la imagen porque no se ve bien»*. Tenía razón:
   * sobre el dibujo del aparato, el texto compite con los rieles y los
   * resortes. Cabe porque entre una cama y la siguiente hay 38 cm de piso
   * libre, que a la escala del plano son unos 15 píxeles. */
  const rotulo = esCama && !compacto;
  const caja = { left: p.x * esc, top: p.y * esc, width: p.w * esc, height: p.h * esc + (rotulo ? 15 : 0) };
  const base = "lugar " + forma + (p.lado === "der" ? " der" : "");

  // En el área funcional el lugar es un hueco donde alguien se para, así que
  // ahí va el maniquí de pie. En el reformer la persona va acostada, y eso lo
  // dibuja la propia cama.
  const altoFig = esCama ? 0 : Math.min(p.h * esc - (compacto ? 15 : 27), p.h * esc * 0.66);
  const fig = ll => (altoFig > 13 ? <Maniqui lleno={ll} alto={altoFig} /> : null);

  /** El interior de un lugar, igual para los cuatro estados. */
  const cuerpo = (ocupada, etiqueta) => esCama ? (<>
    <div className="cama-caja" style={{ height: p.h * esc }}>
      <Cama ocupada={ocupada} espejo={p.lado === "der"} simple={compacto} />
      {!rotulo && <span className="lugar-num cama-num">{p.n}</span>}
    </div>
    {rotulo && <div className="cama-pie"><b>{p.n}</b>{etiqueta ? <> · {etiqueta}</> : null}</div>}
  </>) : (<>
    {fig(ocupada)}<span className="lugar-num">{p.n}</span>
    {!compacto && <span className="lugar-nombre">{etiqueta}</span>}
  </>);

  // Fuera de servicio manda sobre todo lo demás: si la cama está descompuesta,
  // da igual que alguien la tuviera apartada. Eso es justo lo que hay que ver.
  const caido = p.inst ? null : q.bloqueoDe(t, p.sala_id, p.n);
  if (caido) {
    // Si alguien la tenía apartada, su nombre es lo más importante de la
    // pantalla: es a quien hay que mover antes de la clase. Taparlo con el
    // motivo de la avería sería perder justo el dato que obliga a actuar.
    const atrapada = ocupanteId ? (q.cliente(t, ocupanteId) || q.invitado(t, ocupanteId)) : null;
    const tit = "Lugar " + p.n + " fuera de servicio — " + caido.motivo + (caido.nota ? ": " + caido.nota : "") + " · desde " + caido.desde
      + (atrapada ? " · " + atrapada.nombre + " lo tiene apartado: hay que darle otro lugar" : "");
    const dentro = cuerpo(!!atrapada, atrapada ? "⚠ " + nombreCorto(atrapada) : caido.motivo);
    // Clicable solo donde se administra el estudio (`onCaido`). Al reservar no:
    // ahí un lugar caído es un lugar que no está, y no hay nada que tocar.
    return onCaido ? (
      <div role="button" tabIndex={0} className={base + " bloqueado clicable"} style={{ ...caja, cursor: "pointer" }}
        title={tit + " · tócalo para regresarlo a servicio"} onClick={() => onCaido(p.n)}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onCaido(p.n); } }}>{dentro}</div>
    ) : (
      <div className={base + " bloqueado"} style={caja} title={tit}>{dentro}</div>);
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
        {cuerpo(true, <>{inv && <Icono n="invitados" t={12} />}{inv ? " " : ""}{nombreCorto(per) || "Ocupado"}</>)}
      </div>);
  }

  if (onElegir) return (
    <div role="button" tabIndex={0} className={base + " libre clicable"} style={caja} title={"Apartar el lugar " + p.n}
      onClick={() => onElegir(String(p.n))}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onElegir(String(p.n)); } }}>
      {cuerpo(false, "Libre")}
    </div>);

  return (
    <div className={base + " libre"} style={caja} title={"Lugar " + p.n + " — libre"}>
      {cuerpo(false, "Libre")}
    </div>);
}

/**
 * Plano de un área del estudio, a escala. `ocupados` mapea lugar → id de persona.
 * Con `onElegir(lugar)` los lugares libres son clicables.
 */
export function PlanoSala({ sala, ocupados = {}, onElegir, onCaido, mini, ancho }) {
  const t = useAlmacen();
  const [caja, medido] = useAnchoDisponible(!mini);
  if (!sala) return null;
  const pl = sala.plano || {};
  const quiere = ancho || (mini ? ANCHO_MINI : ANCHO_PX);
  const esc = escalaDe(sala, mini, medido ? Math.min(quiere, medido) : quiere);
  const forma = sala.tipo === "reformer" ? "cama" : "estacion";
  return (
    <div className="plano-caja" ref={caja}>
      <div className={"plano" + (mini ? " mini" : "")} style={{ width: pl.ancho * esc, height: pl.alto * esc }}>
        {pl.pasillo && <div className="pasillo" style={{ left: pl.pasillo.x * esc, width: pl.pasillo.w * esc }}>{!mini && <span>Pasillo</span>}</div>}
        {(sala.posiciones || []).map(p => (
          <Lugar key={p.inst ? "inst" : p.n} t={t} forma={forma} mini={mini} onElegir={onElegir} onCaido={onCaido}
            p={{ ...p, esc, sala_id: sala.id }} ocupanteId={ocupados[String(p.n)]} />
        ))}
      </div>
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
