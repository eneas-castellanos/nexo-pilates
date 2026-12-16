import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import Avatar from "../../ui/Avatar.jsx";
import { hoyStr, fechaStr, fmtFecha, fmtDinero } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import { Stat } from "../../ui/Indice.jsx";

export default function Cupones() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const [periodo, setPeriodo] = useState("mes");
  const hoy = hoyStr(); const lunes = new Date(); lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
  const enPeriodo = u => periodo === "dia" ? u.fecha === hoy : periodo === "semana" ? (u.fecha >= fechaStr(lunes) && u.fecha <= fechaStr(new Date(lunes.getTime() + 6 * 864e5))) : periodo === "mes" ? u.fecha.slice(0, 7) === hoy.slice(0, 7) : u.fecha.slice(0, 4) === hoy.slice(0, 4);
  const usos = t.cupon_usos.filter(enPeriodo).sort((a, b) => (b.creado_en || "").localeCompare(a.creado_en || ""));
  const totDesc = usos.reduce((s, u) => s + Number(u.descuento || 0), 0);
  const alumnos = new Set(usos.filter(u => u.cliente_id).map(u => u.cliente_id)).size;
  const porCupon = {}; usos.forEach(u => { porCupon[u.codigo] = (porCupon[u.codigo] || 0) + 1; });
  const etiqueta = { dia: "hoy", semana: "esta semana", mes: "este mes", anio: "este año" }[periodo];
  return (<>
    <h1 className="page-title">Cupones y promociones</h1><div className="page-sub">Códigos de descuento aplicables en el Punto de venta y en la venta de paquetes</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalCupon />)}>+ Nuevo cupón</button></div>
    <div className="card"><table className="tabla-apilada"><thead><tr><th>Nombre</th><th>Código</th><th>Descuento</th><th>Vigencia</th><th>Políticas</th><th>Usos</th><th>Estado</th><th></th></tr></thead><tbody>
      {!t.cupones.length && <tr><td colSpan={8} className="vacio">Sin cupones todavía. Crea el primero con el botón de arriba: un código de descuento se puede aplicar en el punto de venta y al vender un paquete.</td></tr>}
      {t.cupones.map(cu => <tr key={cu.id}><td><b>{cu.nombre}</b></td><td data-col="Código"><span className="chip azul">{cu.codigo}</span></td>
        <td data-col="Descuento">{cu.tipo === "pct" ? cu.valor + "%" : fmtDinero(cu.valor)}</td>
        <td data-col="Vigencia">{cu.desde ? fmtFecha(cu.desde) : "—"} → {cu.hasta ? fmtFecha(cu.hasta) : "sin límite"}</td>
        <td data-col="Políticas">{cu.una_vez_por_alumno && <span className="chip ambar">1×alumno</span>} {cu.solo_cumple && <span className="chip rojo"><Icono n="cumple" /> mes cumple</span>}{!cu.una_vez_por_alumno && !cu.solo_cumple && "—"}</td>
        <td data-col="Usos">{cu.usados || 0}{cu.limite ? " / " + cu.limite : ""}</td>
        <td data-col="Estado"><button className={"btn mini" + (cu.activo ? "" : " sec")} onClick={() => ejecutar(api.alternarCupon, cu.id)}>{cu.activo ? "Activo" : "Inactivo"}</button></td>
        <td><div className="acciones"><button aria-label="Editar cupón" className="btn mini ghost" onClick={() => abrir(<ModalCupon cuponId={cu.id} />)}><Icono n="editar" t={15} /></button><button aria-label="Eliminar cupón" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar cupón?")) ejecutar(api.borrarCupon, cu.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>)}
    </tbody></table></div>
    <div className="card"><h2 className="seccion-titulo"><Icono n="reportes" /> Analítica de cupones</h2>
      <div className="mini-tabs">{[["dia", "Día"], ["semana", "Semana"], ["mes", "Mes"], ["anio", "Año"]].map(([v, tx]) => <button key={v} className={periodo === v ? "activo" : ""} onClick={() => setPeriodo(v)}>{tx}</button>)}</div>
      <div className="grid grid-4" style={{ marginBottom: 14 }}>
        <Stat n={1} num={usos.length} lbl={"Cupones dados " + etiqueta} />
        <Stat n={2} tono="warn" num={fmtDinero(totDesc)} lbl="Descuento otorgado" />
        <Stat n={3} num={alumnos} lbl="Alumnos beneficiados" /></div>
      {Object.keys(porCupon).length > 0 && <div className="leyenda" style={{ marginBottom: 12 }}>{Object.entries(porCupon).sort((a, b) => b[1] - a[1]).map(([c, n]) => <span key={c} className="chip azul">{c}: {n}</span>)}</div>}
      <table className="tabla-apilada"><thead><tr><th>Fecha</th><th>Cupón</th><th>Se le dio a</th><th>Descuento</th><th>Origen</th></tr></thead><tbody>
        {!usos.length && <tr><td colSpan={5} className="vacio">Sin cupones aplicados {etiqueta}</td></tr>}
        {usos.slice(0, 50).map(u => { const c = u.cliente_id ? q.cliente(t, u.cliente_id) : null; return <tr key={u.id}><td data-col="Fecha">{fmtFecha(u.fecha)}</td><td data-col="Cupón"><span className="chip azul">{u.codigo}</span></td><td data-titulo>{c ? <><Avatar persona={c} px={24} /> <b>{c.nombre}</b></> : <span className="chip gris">Venta al público</span>}</td><td data-col="Descuento">−{fmtDinero(u.descuento || 0)}</td><td data-col="Origen">{u.origen || ""}</td></tr>; })}
      </tbody></table></div>
  </>);
}

function ModalCupon({ cuponId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const cu = cuponId ? t.cupones.find(x => x.id === cuponId) : null;
  const [d, setD] = useState({ nombre: cu?.nombre || "", codigo: cu?.codigo || "", tipo: cu?.tipo || "pct", valor: cu?.valor ?? 10, desde: cu?.desde || (cu ? "" : hoyStr()), hasta: cu?.hasta || "", limite: cu?.limite || 0, una_vez_por_alumno: !!cu?.una_vez_por_alumno, solo_cumple: !!cu?.solo_cumple });
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  return (<>
    <h3>{cu ? "Editar cupón" : "Nuevo cupón"}</h3>
    <div className="fila"><div><label htmlFor="cupone-nombre">Nombre</label><input id="cupone-nombre" value={d.nombre} placeholder="Promo bienvenida" onChange={e => s("nombre", e.target.value)} /></div><div><label htmlFor="cupone-codigo">Código</label><input id="cupone-codigo" value={d.codigo} placeholder="BIENVENIDA10" style={{ textTransform: "uppercase" }} onChange={e => s("codigo", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="cupone-tipo">Tipo</label><select id="cupone-tipo" value={d.tipo} onChange={e => s("tipo", e.target.value)}><option value="pct">Porcentaje (%)</option><option value="monto">Monto fijo ($)</option></select></div><div><label htmlFor="cupone-valor">Valor</label><input id="cupone-valor" type="number" min={1} value={d.valor} onChange={e => s("valor", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="cupone-vigente-desde">Vigente desde</label><input id="cupone-vigente-desde" type="date" value={d.desde} onChange={e => s("desde", e.target.value)} /></div><div><label htmlFor="cupone-hasta-vacio-sin-limite">Hasta (vacío = sin límite)</label><input id="cupone-hasta-vacio-sin-limite" type="date" value={d.hasta} onChange={e => s("hasta", e.target.value)} /></div></div>
    <div className="fila uno"><div><label htmlFor="cupone-limite-de-usos-totales-0-i">Límite de usos totales (0 = ilimitado)</label><input id="cupone-limite-de-usos-totales-0-i" type="number" min={0} value={d.limite} onChange={e => s("limite", e.target.value)} /></div></div>
    <div className="fila uno"><div><div className="label-grupo" id="cup-grupo-politicas">Políticas del cupón</div>
      <div role="group" aria-labelledby="cup-grupo-politicas" style={{ background: "var(--crema)", border: "1.5px solid var(--linea)", borderRadius: 10, padding: "10px 12px" }}>
        <label className="chk-item" style={{ marginTop: 0 }}><input type="checkbox" checked={d.una_vez_por_alumno} onChange={e => s("una_vez_por_alumno", e.target.checked)} /> Solo se puede usar UNA VEZ por alumno</label>
        <label className="chk-item"><input type="checkbox" checked={d.solo_cumple} onChange={e => s("solo_cumple", e.target.checked)} /> <Icono n="cumple" t={14} /> Solo válido en el MES DE CUMPLEAÑOS del alumno</label>
        <p style={{ fontSize: 11.5, color: "var(--gris)", marginTop: 6 }}>Con cualquiera de estas políticas el cupón exige seleccionar al alumno al aplicarlo. Para un cupón de aniversario del estudio, usa la vigencia (desde/hasta) con las fechas del festejo.</p></div></div></div>
    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarCupon, cuponId || null, d); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}
