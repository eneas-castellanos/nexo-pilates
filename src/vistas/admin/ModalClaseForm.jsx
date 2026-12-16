import { useState, useMemo } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import Beta from "../../ui/Beta.jsx";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { useToast } from "../../ui/Toast.jsx";
import ModalClase from "./ModalClase.jsx";
import { hoyStr, hm } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Alta (con repetición semanal) o edición de una clase. */
export default function ModalClaseForm({ fecha, claseId }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const toast = useToast();
  const { abrir, cerrar } = useModal();
  const ec = claseId ? t.clases.find(x => x.id === claseId) : null;
  const catInicial = ec ? ec.categoria_id : (t.categorias[0] && t.categorias[0].id) || "";
  const [f, setF] = useState(() => ({
    fecha: ec ? ec.fecha : (fecha || hoyStr()), hora: ec ? hm(ec.hora) : "09:00",
    categoria_id: catInicial, tipo_id: ec ? ec.tipo_id : (q.tiposDe(t, catInicial)[0] || {}).id || "",
    profesor_id: ec ? ec.profesor_id || "" : "", sala_id: ec ? ec.sala_id || "" : ((q.areaDeCategoria(t, catInicial) || {}).id || ""), acomodo_id: ec ? ec.acomodo_id || "" : ((q.acomodoDeTipo(t, (q.tiposDe(t, catInicial)[0] || {}).id) || {}).id || ""),
    capacidad: ec ? ec.capacidad : q.cupoDe(t, catInicial), repetir: 1,
  }));
  const tipos = q.tiposDe(t, f.categoria_id);
  const cupo = q.cupoDe(t, f.categoria_id);
  const area = q.sala(t, f.sala_id);
  const lugares = s => q.lugaresDeSala(s) + " " + (q.esReformer(s) ? "camas" : "estaciones");
  // El acomodo elegido manda sobre el cupo de la categoría: ese cupo es el valor
  // por omisión del área, y el acomodo es una decisión para esta clase. Si no,
  // un acomodo de baile para 18 quedaría topado en los 10 de la categoría.
  const acomodos = area ? q.acomodosDe(t, area.id) : [];
  const acElegido = f.acomodo_id ? q.acomodo(t, f.acomodo_id) : null;
  const lugaresAc = acElegido ? (acElegido.posiciones || []).filter(p => !p.inst).length : 0;
  const tope = acElegido ? lugaresAc : Math.min(cupo, area ? q.lugaresDeSala(area) : cupo);
  const calificados = useMemo(() => { const c = t.profesores.filter(p => p.activo !== false && (p.especialidades || []).includes(f.tipo_id)); return c.length ? c : t.profesores.filter(p => p.activo !== false); }, [t.profesores, f.tipo_id]);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));

  function cambiarCategoria(id) { const ts = q.tiposDe(t, id); const t0 = (ts[0] || {}).id || "";
    const a = q.acomodoDeTipo(t, t0);
    const n = a ? (a.posiciones || []).filter(p => !p.inst).length : null;
    // El área sale de la categoría: las clases de Reformer se dan en el
    // reformer. Quien agenda ya no lo elige, salvo que quiera cambiarlo.
    const ar = q.areaDeCategoria(t, id);
    setF(x => ({ ...x, categoria_id: id, tipo_id: t0, sala_id: ar ? ar.id : x.sala_id, acomodo_id: a ? a.id : "", capacidad: n || Math.min(x.capacidad, q.cupoDe(t, id)) || q.cupoDe(t, id) })); }
  // Elegir el tipo de clase trae su acomodo: es ahí, en el catálogo, donde el
  // estudio decidió cuánta gente cabe. Quien agenda no tiene que acordarse.
  function cambiarTipo(id) {
    const a = q.acomodoDeTipo(t, id);
    setF(x => {
      if (!a) return { ...x, tipo_id: id, acomodo_id: "" };
      const n = (a.posiciones || []).filter(p => !p.inst).length;
      return { ...x, tipo_id: id, acomodo_id: a.id, capacidad: n };
    });
  }
  function cambiarSala(id) { const s = q.sala(t, id); setF(x => ({ ...x, sala_id: id, acomodo_id: "", capacidad: s ? Math.min(q.lugaresDeSala(s), cupo) : x.capacidad })); }
  function cambiarAcomodo(id) {
    const a = id ? q.acomodo(t, id) : null;
    const n = a ? (a.posiciones || []).filter(p => !p.inst).length : Math.min(q.lugaresDeSala(area), cupo);
    setF(x => ({ ...x, acomodo_id: id, capacidad: n }));
  }
  const volver = () => (ec ? abrir(<ModalClase claseId={claseId} />) : cerrar());

  async function guardar() {
    if (ec) { const r = await ejecutar(api.editarClase, claseId, f); if (r.ok) abrir(<ModalClase claseId={claseId} />); return; }
    const r = await ejecutar(api.crearClases, { ...f, repetir: parseInt(f.repetir) || 1 });
    if (r.ok) { if (r.ajustada) toast("Capacidad ajustada al máximo permitido: " + r.ajustada); cerrar(); }
  }

  return (
    <>
      <h3>{ec ? <><Icono n="editar" t={20} /> Editar clase</> : "Nueva clase"}</h3>
      <div className="fila"><div><label htmlFor="modalc-fecha">Fecha</label><input id="modalc-fecha" type="date" value={f.fecha} onChange={e => set("fecha", e.target.value)} /></div><div><label htmlFor="modalc-hora">Hora</label><input id="modalc-hora" type="time" value={f.hora} onChange={e => set("hora", e.target.value)} /></div></div>
      <div className="fila">
        <div><label htmlFor="modalc-categoria">Categoría</label><select id="modalc-categoria" value={f.categoria_id} onChange={e => cambiarCategoria(e.target.value)}>{t.categorias.map(cg => <option key={cg.id} value={cg.id}>{cg.nombre} (cupo {cg.cupo})</option>)}</select></div>
        <div><label htmlFor="modalc-tipo-de-clase-catalogo">Tipo de clase (catálogo)</label><select id="modalc-tipo-de-clase-catalogo" value={f.tipo_id} onChange={e => cambiarTipo(e.target.value)}>{tipos.length ? tipos.map(x => <option key={x.id} value={x.id}>{x.nombre}{q.costoDeTipo(t, x.id) !== 1 ? " · " + q.costoDeTipo(t, x.id) + " créditos" : ""}</option>) : <option value="">— agrega tipos en Catálogo clases —</option>}</select></div>
      </div>
      <div className="fila">
        <div><label htmlFor="modalc-instructor-a-con-esa-espec">Instructor(a) — con esa especialidad</label><select id="modalc-instructor-a-con-esa-espec" value={f.profesor_id} onChange={e => set("profesor_id", e.target.value)}><option value="">Sin asignar</option>{calificados.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></div>
        <div><label htmlFor="modalc-area-del-estudio-mapa-de-l">Área del estudio (mapa de lugares)</label><select id="modalc-area-del-estudio-mapa-de-l" value={f.sala_id} onChange={e => cambiarSala(e.target.value)}><option value="">Sin mapa de lugares</option>{t.salas.map(s => <option key={s.id} value={s.id}>{s.nombre} ({lugares(s)})</option>)}</select></div>
      </div>
      {area && q.esEditable(area) && acomodos.length > 0 && (
        <div className="fila uno"><div>
          <label htmlFor="modalc-acomodo-del-salon-solo-par">Acomodo del salón, solo para este día <Beta /></label>
          <select id="modalc-acomodo-del-salon-solo-par" value={f.acomodo_id} onChange={e => cambiarAcomodo(e.target.value)}>
            <option value="">El de siempre ({q.lugaresDeSala(area)} estaciones)</option>
            {acomodos.map(a => <option key={a.id} value={a.id}>{a.nombre} — {(a.posiciones || []).filter(p => !p.inst).length} lugares</option>)}
          </select>
          <p style={{ fontSize: 11.5, color: "var(--gris)", marginTop: 5 }}>Viene puesto desde el <i>Catálogo de clases</i>. Cámbialo solo si este día en concreto va a ser distinto.</p>
        </div></div>
      )}
      <div className="fila uno"><div><label htmlFor="modalc-capacidad-acelegido-tope-l">Capacidad {acElegido ? `(tope: ${lugaresAc} lugares de ${acElegido.nombre})` : area ? `(tope: ${lugares(area)} de ${area.nombre})` : `(tope: cupo de la categoría, ${cupo})`}</label><input id="modalc-capacidad-acelegido-tope-l" type="number" min={1} max={Math.max(tope, ec ? ec.capacidad : 0)} value={f.capacidad} onChange={e => set("capacidad", e.target.value)} /><p style={{ fontSize: 11.5, color: "var(--gris)", marginTop: 5 }}>{acElegido ? "Los lugares los pone el acomodo. Baja la capacidad solo si vas a dejar alguno fuera de servicio." : "Los lugares del estudio son fijos. Baja la capacidad solo si vas a dejar lugares fuera de servicio."}</p></div></div>
      {!ec && <div className="fila">
        <div><label htmlFor="modalc-repetir-semanalmente-no-de">Repetir semanalmente (nº de semanas)</label><input id="modalc-repetir-semanalmente-no-de" type="number" min={1} max={52} value={f.repetir} onChange={e => set("repetir", e.target.value)} /></div>
        <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 8 }}><span style={{ fontSize: 12.5, color: "var(--gris)" }}>{(parseInt(f.repetir) || 1) <= 1 ? "Se creará solo esta clase" : `Se crearán ${parseInt(f.repetir)} clases, una por semana (mismo día y hora)`}</span></div>
      </div>}
      <div className="pie"><button className="btn sec" onClick={volver}>Cancelar</button><button className="btn" onClick={guardar}>{ec ? "Guardar cambios" : "Crear clase"}</button></div>
    </>
  );
}
