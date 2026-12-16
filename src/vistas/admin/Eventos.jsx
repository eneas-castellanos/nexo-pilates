import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { Seccion } from "../../ui/Indice.jsx";
import Beta from "../../ui/Beta.jsx";
import { hoyStr, fmtFecha, fmtDinero, hm } from "../../utiles.js";

/**
 * Los eventos del estudio · Bloque B 13
 *
 * «La experiencia del café» no tenía dónde registrarse ni cobrarse: vivía en
 * un grupo de WhatsApp y una libreta, y el día del evento nadie sabía con
 * certeza cuántos venían ni quién ya había pagado.
 *
 * Un evento **no es una clase**, y por eso tiene su propia pantalla y sus
 * propias tablas: no se paga con créditos, puede no tener instructor, puede
 * traer gente que no es del estudio y no cuenta para la racha.
 */
export default function Eventos() {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir } = useModal();
  const [abierto, setAbierto] = useState(null);
  const hoy = hoyStr();

  const todos = [...(t.eventos || [])].sort((a, b) => (b.fecha + (b.hora || "")).localeCompare(a.fecha + (a.hora || "")));
  const proximos = todos.filter(e => e.fecha >= hoy && e.activo !== false);
  const pasados = todos.filter(e => e.fecha < hoy || e.activo === false);

  return (<>
    <h1 className="page-title">Eventos <Beta /></h1>
    <div className="page-sub">Lo que el estudio organiza fuera de la agenda de clases: una experiencia, un taller, un café. Se paga aparte y no gasta créditos.</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<FormEvento />)}>+ Nuevo evento</button></div>

    <div className="card"><Seccion n={1} ico="agenda">Lo que viene</Seccion>
      {!proximos.length && <div className="vacio">Nada programado.
        <div style={{ fontSize: 12, marginTop: 4 }}>Un evento no ocupa la sala ni gasta créditos: es aparte de la agenda.</div></div>}
      {proximos.map(e => <FilaEvento key={e.id} e={e} t={t} ejecutar={ejecutar}
        abierto={abierto === e.id} onAbrir={() => setAbierto(abierto === e.id ? null : e.id)} onEditar={() => abrir(<FormEvento e={e} />)} />)}
    </div>

    {pasados.length > 0 && <div className="card"><Seccion n={2} ico="reloj">Ya pasaron</Seccion>
      {pasados.map(e => <FilaEvento key={e.id} e={e} t={t} ejecutar={ejecutar}
        abierto={abierto === e.id} onAbrir={() => setAbierto(abierto === e.id ? null : e.id)} onEditar={() => abrir(<FormEvento e={e} />)} />)}
    </div>}

  </>);
}

function FilaEvento({ e, t, ejecutar, abierto, onAbrir, onEditar }) {
  const d = q.datosEvento(t, e.id);
  return (<div style={{ borderBottom: "1px solid var(--linea)", padding: "10px 0" }}>
    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 200 }}>
        <b style={{ fontSize: 15 }}>{e.nombre}</b>
        {e.activo === false && <span className="chip gris" style={{ marginLeft: 6 }}>Desactivado</span>}
        <div style={{ fontSize: 12.5, color: "var(--gris)" }}>
          {fmtFecha(e.fecha)}{e.hora ? " · " + hm(e.hora) : ""}{e.lugar ? " · " + e.lugar : ""}
          {e.precio > 0 ? " · " + fmtDinero(e.precio) : " · sin costo"}</div>
      </div>
      <div style={{ textAlign: "right", fontSize: 13 }}>
        <b>{d.cuantos}</b> {d.cuantos === 1 ? "inscrito" : "inscritos"}
        {d.lugares !== null && <span style={{ color: d.lleno ? "var(--rojo)" : "var(--gris)" }}>{d.lleno ? " · lleno" : " · quedan " + d.lugares}</span>}
        {d.porCobrar > 0 && <div style={{ color: "var(--ambar)" }}>Falta cobrar {fmtDinero(d.porCobrar)}</div>}
        {d.cobrado > 0 && <div style={{ color: "var(--verde)" }}>{fmtDinero(d.cobrado)} cobrado</div>}
      </div>
      <button className="btn mini sec" onClick={onAbrir}>{abierto ? "Ocultar" : "Lista"}</button>
      <button className="btn mini sec" onClick={onEditar}>Editar</button>
    </div>
    {abierto && <ListaEvento e={e} t={t} d={d} ejecutar={ejecutar} />}
  </div>);
}

/** Quién viene, cuánto paga y si llegó. Las tres cosas que la libreta no juntaba. */
function ListaEvento({ e, t, d, ejecutar }) {
  const [quien, setQuien] = useState("");
  const [suelto, setSuelto] = useState("");
  const yaEstan = d.inscritos.map(i => i.cliente_id).filter(Boolean);
  const libres = t.clientes.filter(c => c.activo !== false && !yaEstan.includes(c.id));
  return (<div style={{ background: "var(--arena)", padding: 12, marginTop: 8, borderRadius: 8 }}>
    {!d.cuantos && <div className="vacio" style={{ padding: 8 }}>Nadie apuntado todavía</div>}
    {d.inscritos.map(i => <div key={i.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 13, flexWrap: "wrap" }}>
      <span style={{ flex: 1, minWidth: 140 }}>{q.nombreInscrito(t, i)}
        {!i.cliente_id && !i.invitado_id && <span className="chip gris" style={{ marginLeft: 6 }}>no es del estudio</span>}</span>
      <span style={{ width: 80, textAlign: "right" }}>{Number(i.precio) > 0 ? fmtDinero(i.precio) : "cortesía"}</span>
      {Number(i.precio) > 0 && <label className="chk-linea" title={i.pagado_en ? "Pagó el " + fmtFecha(i.pagado_en) : "Todavía no paga"}>
        <input type="checkbox" checked={!!i.pagado_en} onChange={ev => ejecutar(api.cobrarEvento, i.id, ev.target.checked)} />
        {i.pagado_en ? <span className="chip ok">Pagó</span> : <span className="chip ambar">Debe</span>}</label>}
      <button className="btn mini sec" onClick={() => ejecutar(api.asistioAEvento, i.id, i.asistio !== true)}>
        {i.asistio === true ? "✓ Vino" : i.asistio === false ? "No vino" : "Pasar lista"}</button>
      <button className="btn mini sec" onClick={() => ejecutar(api.quitarDeEvento, i.id)}>Quitar</button>
    </div>)}

    {!d.lleno && <div style={{ display: "flex", gap: 6, marginTop: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 180px" }}><label style={{ fontSize: 11 }}>Apuntar a una alumna</label>
        <select value={quien} onChange={ev => setQuien(ev.target.value)}>
          <option value="">Elige…</option>
          {libres.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select></div>
      <button className="btn mini" disabled={!quien}
        onClick={async () => { const r = await ejecutar(api.inscribirAEvento, e.id, { cliente_id: quien }, e.precio); if (r.ok) setQuien(""); }}>Apuntar</button>
      <div style={{ flex: "1 1 160px" }}><label style={{ fontSize: 11 }}>…o alguien que no es del estudio</label>
        <input value={suelto} onChange={ev => setSuelto(ev.target.value)} placeholder="Nombre" /></div>
      <button className="btn mini sec" disabled={!suelto.trim()}
        onClick={async () => { const r = await ejecutar(api.inscribirAEvento, e.id, { nombre: suelto }, e.precio); if (r.ok) setSuelto(""); }}>Apuntar</button>
    </div>}
    <p className="pol-nota">A quien no es del estudio se le apunta por nombre y ya: darla de alta como alumna por un evento ensucia la base y le mueve los números de captación.</p>
  </div>);
}

function FormEvento({ e }) {
  const ejecutar = useAccion(); const { cerrar } = useModal();
  const [d, setD] = useState({ nombre: e?.nombre || "", descripcion: e?.descripcion || "", fecha: e?.fecha || hoyStr(),
    hora: e?.hora ? hm(e.hora) : "", lugar: e?.lugar || "", cupo: e?.cupo || "", precio: e?.precio ?? "", activo: e ? e.activo !== false : true });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  return (<>
    <h3>{e ? "Editar evento" : "Nuevo evento"}</h3>
    <div className="fila uno"><div><label htmlFor="evento-nombre">Nombre</label>
      <input id="evento-nombre" value={d.nombre} onChange={ev => s("nombre", ev.target.value)} placeholder="La experiencia del café" /></div></div>
    <div className="fila uno"><div><label htmlFor="evento-de-que-se-trata-opcional">De qué se trata (opcional)</label>
      <textarea id="evento-de-que-se-trata-opcional" rows={2} value={d.descripcion} onChange={ev => s("descripcion", ev.target.value)} /></div></div>
    <div className="fila">
      <div><label htmlFor="evento-fecha">Fecha</label><input id="evento-fecha" type="date" value={d.fecha} onChange={ev => s("fecha", ev.target.value)} /></div>
      <div><label htmlFor="evento-hora-opcional">Hora (opcional)</label><input id="evento-hora-opcional" type="time" value={d.hora} onChange={ev => s("hora", ev.target.value)} /></div>
    </div>
    <div className="fila uno"><div><label htmlFor="evento-donde">Dónde</label>
      <input id="evento-donde" value={d.lugar} onChange={ev => s("lugar", ev.target.value)} placeholder="La terraza, el café de enfrente, un parque…" />
      <p className="pol-nota">Texto libre y no un área del estudio: la gracia de un evento es que puede ser en otro lado.</p></div></div>
    <div className="fila">
      <div><label htmlFor="evento-cuanta-gente-cabe">Cuánta gente cabe</label><input id="evento-cuanta-gente-cabe" type="number" min={1} value={d.cupo} onChange={ev => s("cupo", ev.target.value)} placeholder="sin límite" /></div>
      <div><label htmlFor="evento-cuanto-cuesta">Cuánto cuesta</label><input id="evento-cuanto-cuesta" type="number" min={0} value={d.precio} onChange={ev => s("precio", ev.target.value)} placeholder="0" /></div>
    </div>
    <p className="pol-nota">Un evento se paga <b>aparte y en pesos</b>: no gasta créditos del paquete, y por eso no aparece en la agenda de clases.</p>
    {e && <label className="chk-item"><input type="checkbox" checked={d.activo} onChange={ev => s("activo", ev.target.checked)} /> Activo (se ve en el portal)</label>}
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button>
      <button className="btn" onClick={async () => { const r = await ejecutar(api.guardarEvento, e?.id || null, d); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}
