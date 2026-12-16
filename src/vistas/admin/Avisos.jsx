import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { fmtFecha } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import { Seccion } from "../../ui/Indice.jsx";

export default function Avisos() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const lista = [...t.avisos].sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  return (<>
    <h1 className="page-title">Avisos y noticias</h1><div className="page-sub">Se publican en el portal del alumno y en la vista de catálogo — eventos, masterclass, cambios de horario…</div>
    <Politicas />
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalAviso />)}>+ Publicar aviso</button></div>
    {!lista.length && <div className="card"><div className="vacio">Sin avisos publicados. Lo que escribas aquí lo ven los alumnos en su portal y en la pantalla del mostrador.</div></div>}
    {lista.map(n => <div className="card" key={n.id} style={{ opacity: n.activo ? 1 : 0.55 }}><div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}><b style={{ fontSize: 15.5 }}>{n.titulo}</b> {n.activo ? <span className="chip ok">Publicado</span> : <span className="chip gris">Oculto</span>}
        <div style={{ color: "var(--gris)", fontSize: 12.5, margin: "3px 0" }}>{fmtFecha(n.fecha)}</div><div style={{ fontSize: 14 }}>{n.texto}</div></div>
      <div className="acciones"><button className="btn mini sec" onClick={() => ejecutar(api.alternarAviso, n.id)}>{n.activo ? "Ocultar" : "Publicar"}</button>
        <button aria-label="Editar aviso" className="btn mini ghost" onClick={() => abrir(<ModalAviso avisoId={n.id} />)}><Icono n="editar" t={15} /></button><button aria-label="Eliminar aviso" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar aviso?")) ejecutar(api.borrarAviso, n.id); }}><Icono n="borrar" t={15} /></button></div></div></div>)}
  </>);
}

/**
 * Configurador del reglamento.
 *
 * El texto que lee la alumna **se arma** con las reglas que la app ya obedece:
 * el plazo de cancelación, el límite para confirmar, el tope de invitados, el
 * costo en créditos de cada tipo de clase, la vigencia de los paquetes. Antes
 * era un párrafo escrito a mano y se desfasaba al primer cambio de plazo —tanto
 * que el propio texto traía dentro el recordatorio de «actualiza esta línea»—.
 *
 * Aquí el estudio decide **qué se dice**, no **cómo se redacta**: palomea los
 * renglones que arma la app y agrega los suyos, que son los que ningún dato
 * puede saber (calcetas, vestimenta, celulares). Los números se siguen
 * tecleando donde viven, en *Respaldo → Reglas del estudio*.
 */
function Politicas() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const cfg = q.config(t);
  const manual = !!cfg.politicas_manual;
  const renglones = q.renglonesPolitica(t);
  const derivados = renglones.filter(r => r.derivada);
  const propios = renglones.filter(r => !r.derivada);
  const pub = q.politicasPublicadas(t);

  return (
    <div className="card">
      <Seccion ico="politicas" beta>Reglamento del estudio</Seccion>
      <p className="pol-guia">
        {manual
          ? <>El reglamento está <b>escrito a mano</b>: la app no lo revisa, así que al cambiar una regla hay que corregir el texto aquí también.</>
          : <>Se arma solo con las reglas que la app obedece, para que no puedan decir cosas distintas. Los números se teclean en <i>Respaldo → Reglas del estudio</i> y el texto de abajo cambia con ellos.</>}
      </p>

      {manual
        ? <ManualPoliticas texto={cfg.politicas || ""} />
        : <>
          <div className="pol-sub">Lo que arma la app</div>
          {derivados.map(r => (
            <label className={"chk-linea pol-ren" + (r.aplica ? "" : " no-aplica")} key={r.clave}
              title={r.aplica ? (r.visible ? "Aparece en el reglamento" : "Oculto: no aparece") : "Hoy no es verdad, así que no se puede mostrar"}>
              <input type="checkbox" checked={r.aplica && r.visible} disabled={!r.aplica}
                onChange={e => ejecutar(api.mostrarRenglonPolitica, r.clave, e.target.checked)} />
              <span className="pol-cuerpo">
                <b>{r.titulo}</b>
                <span className="pol-txt">{r.aplica ? r.texto : <>No aplica hoy{r.porque ? ": " + r.porque : ""}.</>}</span>
              </span>
            </label>
          ))}

          <div className="pol-sub">Los del estudio <span className="pol-nota">lo que ningún dato puede saber</span></div>
          {!propios.length && <div className="vacio" style={{ padding: "14px 0" }}>Sin renglones propios todavía</div>}
          {propios.map((r, i) => (
            <div className={"pol-ren" + (r.visible ? "" : " oculto")} key={r.filaId}>
              <label className="chk-linea">
                <input type="checkbox" checked={r.visible} onChange={() => ejecutar(api.alternarRenglonPolitica, r.filaId)} />
                <span className="pol-cuerpo"><span className="pol-txt">{r.texto}</span></span>
              </label>
              <div className="acciones">
                <button className="btn mini ghost" disabled={i === 0} title="Subir" onClick={() => ejecutar(api.moverRenglonPolitica, r.filaId, -1)}>↑</button>
                <button className="btn mini ghost" disabled={i === propios.length - 1} title="Bajar" onClick={() => ejecutar(api.moverRenglonPolitica, r.filaId, 1)}>↓</button>
                <button aria-label="Editar" className="btn mini ghost" title="Editar" onClick={() => abrir(<ModalRenglon id={r.filaId} texto={r.texto} />)}><Icono n="editar" t={15} /></button>
                <button aria-label="Eliminar" className="btn mini ghost" title="Eliminar" onClick={() => { if (confirm("¿Eliminar este renglón del reglamento?")) ejecutar(api.borrarRenglonPolitica, r.filaId); }}><Icono n="borrar" t={15} /></button>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 10 }}><button className="btn sec" onClick={() => abrir(<ModalRenglon />)}>+ Agregar renglón</button></div>

          <div className="pol-sub">Así lo lee la alumna</div>
          {pub.lineas.length
            ? <div className="pol-previa">{pub.lineas.map((l, i) => <div key={i}>• {l}</div>)}</div>
            : <div className="vacio" style={{ padding: "14px 0" }}>Nada que publicar: todos los renglones están ocultos</div>}
        </>}

      <p className="pol-guia" style={{ marginTop: 14, marginBottom: 0 }}>
        El <b>aviso de privacidad</b> no va aquí: es texto legal, lleva fecha y constancia de aceptación, y está pendiente.{" "}
        <button className="btn mini ghost" onClick={() => ejecutar(api.usarPoliticasManuales, !manual)}>
          {manual ? "Armarlo con las reglas del estudio" : "Prefiero escribirlo a mano"}
        </button>
      </p>
    </div>
  );
}

/** El párrafo libre de siempre, para el estudio que quiere su propia redacción. */
function ManualPoliticas({ texto }) {
  const ejecutar = useAccion();
  const [pol, setPol] = useState(texto);
  return (<>
    <textarea rows={9} style={{ lineHeight: 1.6 }} value={pol} onChange={e => setPol(e.target.value)} />
    <div style={{ marginTop: 10 }}><button className="btn" onClick={() => ejecutar(api.guardarConfig, { politicas: pol })}>Guardar reglamento</button></div>
  </>);
}

function ModalRenglon({ id, texto }) {
  const ejecutar = useAccion(); const { cerrar } = useModal();
  const [tx, setTx] = useState(texto || "");
  return (<>
    <h3>{id ? "Editar renglón" : "Agregar renglón"}</h3>
    <p style={{ color: "var(--gris)", fontSize: 13, lineHeight: 1.55, marginBottom: 12 }}>
      Para lo que ningún dato del estudio puede saber: calcetas antiderrapantes, vestimenta, celulares, menores de edad, embarazo. Las reglas de reserva, cancelación e invitados ya las escribe la app sola.
    </p>
    <div className="fila uno"><div><label htmlFor="avisos-texto-del-renglon">Texto del renglón</label>
      <textarea id="avisos-texto-del-renglon" rows={3} value={tx} placeholder="Uso de calcetas antiderrapantes obligatorio en Reformer." onChange={e => setTx(e.target.value)} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button>
      <button className="btn" onClick={async () => { const r = await ejecutar(api.guardarRenglonPolitica, id || null, tx); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}

function ModalAviso({ avisoId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const n = avisoId ? t.avisos.find(x => x.id === avisoId) : null;
  const [d, setD] = useState({ titulo: n?.titulo || "", texto: n?.texto || "" });
  return (<>
    <h3>{n ? "Editar aviso" : "Publicar aviso"}</h3>
    <div className="fila uno"><div><label htmlFor="avisos-titulo">Título</label><input id="avisos-titulo" value={d.titulo} placeholder="Masterclass de Reformer este sábado" onChange={e => setD({ ...d, titulo: e.target.value })} /></div></div>
    <div className="fila uno"><div><label htmlFor="avisos-mensaje">Mensaje</label><textarea id="avisos-mensaje" rows={3} value={d.texto} onChange={e => setD({ ...d, texto: e.target.value })} /></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarAviso, avisoId || null, d); if (r.ok) cerrar(); }}>Publicar</button></div>
  </>);
}
