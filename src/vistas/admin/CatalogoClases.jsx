import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import Icono from "../../ui/Icono.jsx";

/**
 * Créditos que cuesta una clase de este tipo: configuración del estudio, no un
 * número en el código. Guarda al salir del campo, no en cada tecla, para no
 * soltar un aviso por dígito.
 */
function CostoTipo({ tipo }) {
  const ejecutar = useAccion();
  const actual = Math.max(1, parseInt(tipo.costo_creditos) || 1);
  // `borrador` solo existe mientras se teclea; en null manda lo guardado, así
  // que el campo se pone al día solo si el costo cambia en otro lado.
  const [borrador, setBorrador] = useState(null);
  const v = borrador === null ? String(actual) : borrador;
  function guardar() {
    const n = parseInt(v);
    setBorrador(null);
    if (!n || n < 1 || n === actual) return;
    ejecutar(api.fijarCostoTipo, tipo.id, n);
  }
  return <span className="costo-cr" title={"Créditos que cuesta una clase de " + tipo.nombre + " · 1 = una clase"}>
    <input type="number" min={1} value={v} aria-label={"Créditos por clase de " + tipo.nombre}
      onChange={e => setBorrador(e.target.value)} onBlur={guardar} onFocus={e => e.target.select()}
      onKeyDown={e => { if (e.key === "Enter") e.target.blur(); }} />cr</span>;
}

export default function CatalogoClases() {
  const t = useAlmacen(); const ejecutar = useAccion();
  const [nuevos, setNuevos] = useState({});
  const [nc, setNc] = useState({ nombre: "", cupo: 10 });
  const agregarTipo = async cg => { const r = await ejecutar(api.agregarTipoClase, cg.id, nuevos[cg.id] || ""); if (r.ok) setNuevos(x => ({ ...x, [cg.id]: "" })); };
  function editar(cg) {
    const nombre = prompt("Nombre de la categoría:", cg.nombre); if (nombre === null) return;
    const cupo = prompt("Cupo máximo de alumnos por clase:", cg.cupo); if (cupo === null) return;
    ejecutar(api.editarCategoria, cg.id, nombre, cupo);
  }
  function renombrar(x) { const n = prompt("Nuevo nombre para la subcategoría:", x.nombre); if (n === null || !n.trim() || n.trim() === x.nombre) return; ejecutar(api.renombrarTipoClase, x.id, n); }
  return (<>
    <div className="page-title">Catálogo de clases</div><div className="page-sub">Categorías (con su cupo máximo) y subcategorías. De aquí se eligen las especialidades de cada instructor y el tipo al programar una clase. El campo <b>cr</b> de cada subcategoría es lo que cuesta una clase de ese tipo en créditos: déjalo en 1 y el paquete se gasta por clases, como siempre.</div>
    {q.usaCreditos(t) && <div className="card" style={{ borderLeft: "5px solid var(--azul)", background: "var(--azul-bg)", padding: "12px 20px", fontSize: 13.5 }}>
      <Icono n="paquetes" t={15} /> <b>Los paquetes se venden en créditos.</b> Al reservar se descuentan los créditos del tipo de clase, y una clase se paga de un solo paquete: los créditos de dos paquetes no se juntan.</div>}
    <div className="card">
      {t.categorias.map((cg, ix) => { const tipos = q.tiposDe(t, cg.id); return (
        <div key={cg.id} style={{ marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid var(--linea)" }}>
          <b style={{ fontSize: 13.5 }}>{cg.nombre}</b> <span className="chip gris">cupo máx. {cg.cupo}</span>
          <button className="btn mini ghost" onClick={() => editar(cg)}><Icono n="editar" t={15} /></button>
          <button className="btn mini ghost" onClick={() => { if (confirm(`¿Eliminar la categoría "${cg.nombre}" y sus subcategorías del catálogo? Las clases ya programadas no se borran.`)) ejecutar(api.borrarCategoria, cg.id); }}><Icono n="borrar" t={15} /></button>
          <div className="leyenda" style={{ margin: "6px 0 4px" }}>
            {tipos.map(x => <span key={x.id} className={"chip " + (ix % 2 === 0 ? "azul" : "ok")}>{x.nombre} <CostoTipo tipo={x} /><button className="btn ghost" style={{ padding: "0 2px", fontSize: 12 }} title="Renombrar" onClick={() => renombrar(x)}><Icono n="editar" t={15} /></button><button className="btn ghost" style={{ padding: "0 2px", fontSize: 12 }} onClick={() => { if (confirm(`¿Eliminar "${x.nombre}" del catálogo? Las clases ya programadas la conservan; se quitará de las especialidades de los instructores.`)) ejecutar(api.borrarTipoClase, x.id); }}><Icono n="cerrar" t={15} /></button></span>)}
            {!tipos.length && <span className="chip gris">Sin subcategorías aún</span>}
          </div>
          <form style={{ display: "flex", gap: 6, maxWidth: 340 }} onSubmit={e => { e.preventDefault(); agregarTipo(cg); }}>
            <input placeholder={`Nueva subcategoría de ${cg.nombre}`} value={nuevos[cg.id] || ""} onChange={e => setNuevos(x => ({ ...x, [cg.id]: e.target.value }))} /><button type="submit" className="btn mini sec">+ Agregar</button></form>
        </div>); })}
      <form style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "end", maxWidth: 480 }} onSubmit={async e => { e.preventDefault(); const r = await ejecutar(api.agregarCategoria, nc.nombre, nc.cupo); if (r.ok) setNc({ nombre: "", cupo: 10 }); }}>
        <div style={{ flex: 1, minWidth: 160 }}><label>Nueva categoría padre</label><input placeholder="Ej. Barre, Yoga…" value={nc.nombre} onChange={e => setNc({ ...nc, nombre: e.target.value })} /></div>
        <div style={{ width: 110 }}><label>Cupo máx.</label><input type="number" min={1} max={50} value={nc.cupo} onChange={e => setNc({ ...nc, cupo: e.target.value })} /></div>
        <button type="submit" className="btn mini">+ Categoría</button></form>
    </div>
  </>);
}
