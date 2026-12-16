import { useState, Fragment } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useToast } from "../../ui/Toast.jsx";
import NavMeses, { mesLabel } from "../../ui/NavMeses.jsx";
import { hoyStr, fmtFecha, fmtDinero, fmtTs, claseYaPaso, hm, sumarDias, METODOS, MESES, DIAS } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import { Seccion, Stat } from "../../ui/Indice.jsx";
import Beta from "../../ui/Beta.jsx";
import { etiquetaOrigen } from "../../datos/origenes.js";

const der = { textAlign: "right" };
const rojo = { textAlign: "right", color: "var(--rojo)" };
const csv = (filas, nombre) => { const s = "﻿" + filas.map(f => f.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n"); const a = document.createElement("a"); a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(s); a.download = nombre; a.click(); };

export default function Reportes() {
  const t = useAlmacen(); const ejecutar = useAccion(); const toast = useToast();
  const [mes, setMes] = useState(hoyStr().slice(0, 7));
  const [anio, m] = mes.split("-").map(Number);
  const enMes = s => s && s.slice(0, 7) === mes;
  const clasesMes = t.clases.filter(c => enMes(c.fecha) && claseYaPaso(c));
  const idsMes = new Set(clasesMes.map(c => c.id));
  let asis = 0, faltas = 0, resTotal = 0; const porAlumno = {};
  const cupoTotal = clasesMes.reduce((s, c) => s + c.capacidad, 0);
  t.reservas.forEach(r => { if (!idsMes.has(r.clase_id) || r.estado === "cancelada") return; resTotal++; if (!r.cliente_id) return; porAlumno[r.cliente_id] = porAlumno[r.cliente_id] || { a: 0, f: 0 }; if (r.estado === "asistio") { asis++; porAlumno[r.cliente_id].a++; } if (r.estado === "falta") { faltas++; porAlumno[r.cliente_id].f++; } });
  const p = q.datosPyL(t, mes);
  const ocup = cupoTotal ? Math.round(resTotal / cupoTotal * 100) : 0;
  const desdeMes = mes + "-01";
  const asisMes = q.asistenciaEstudio(t, desdeMes);
  const ranking = Object.entries(porAlumno).map(([id, v]) => ({ c: q.cliente(t, id), ...v })).filter(x => x.c).sort((x, y) => (y.a + y.f) - (x.a + x.f));

  return (<>
    <h1 className="page-title">Reportes</h1><div className="page-sub">Desempeño del estudio — {MESES[m - 1]} {anio}</div>
    <NavMeses mes={mes} setMes={setMes} meses={q.mesesConActividad(t)} />
    <div className="grid grid-4" style={{ marginBottom: 18 }}>
      <Stat n={1} tono="ok" num={fmtDinero(p.ingresos)} lbl="Ingresos del mes" sub={fmtDinero(p.ingP) + " en productos"} />
      <Stat n={2} num={clasesMes.length} lbl="Clases impartidas" />
      <Stat n={3} num={ocup + "%"} lbl="Ocupación promedio" />
      <Stat n={4} tono={faltas ? "warn" : "ok"} num={asis + " / " + faltas} lbl="Asistencias / Faltas"
        sub={asisMes.perdido ? fmtDinero(asisMes.perdido) + " en lugares vacíos ya pagados" : undefined} />
    </div>
    <PyL t={t} mes={mes} p={p} toast={toast} />
    <Historico t={t} mes={mes} setMes={setMes} />
    <Cartera t={t} mes={mes} />
    <PagoPersonal t={t} mes={mes} ejecutar={ejecutar} />
    <Ventas t={t} mes={mes} toast={toast} />
    <Cancelaciones t={t} mes={mes} />
    <Captacion t={t} />
    <ReporteLibre t={t} mes={mes} />
    <Demanda t={t} />
    <OcupacionTipo t={t} mes={mes} />
    <Frecuencia t={t} mes={mes} />
    <div className="card"><Seccion n={14}>Asistencia por alumno — {MESES[m - 1]} {anio}</Seccion>
      <table><thead><tr><th>Alumno</th><th>Asistió</th><th>Faltó</th><th>% asistencia</th><th></th></tr></thead><tbody>
        {!ranking.length && <tr><td colSpan={5} className="vacio">Sin datos este mes</td></tr>}
        {ranking.map(x => { const tot = x.a + x.f, pct = tot ? Math.round(x.a / tot * 100) : 0; return <tr key={x.c.id}><td><b>{x.c.nombre}</b></td><td>{x.a}</td><td>{x.f ? <span className="chip rojo">{x.f}</span> : 0}</td><td>{pct}%</td><td><div className="barra"><i style={{ width: pct + "%" }} /></div></td></tr>; })}
      </tbody></table></div>
    {/* La 15 va al final, después de la 14, porque en pantalla el orden es el
        que manda: una sección numerada 15 encima de la 14 se lee como un
        error del programa. */}
    <Calidad t={t} mes={mes} />
  </>);
}

function Desplegable({ id, abiertos, setAbiertos }) { const ab = abiertos[id]; return <button className="btn ghost mini" style={{ width: 24, padding: "2px 0", fontWeight: 800 }} onClick={() => setAbiertos({ ...abiertos, [id]: !ab })}>{ab ? "−" : "+"}</button>; }
const FilaDet = ({ texto, monto, neg, pag }) => <tr><td style={{ paddingLeft: 38, color: "var(--gris)", fontSize: 13 }}>↳ {texto}</td><td style={{ textAlign: "right", fontSize: 13, color: neg ? "var(--rojo)" : "var(--gris)" }}>{neg ? "−" : ""}{fmtDinero(monto)}</td><td style={{ textAlign: "right", fontSize: 13, color: "var(--gris)" }}>{pag === undefined ? "" : pag ? "−" + fmtDinero(monto) : "—"}</td></tr>;

function PyL({ t, mes, p, toast }) {
  const [ab, setAb] = useState({});
  const detC = {}; t.pagos.forEach(pg => { if ((pg.fecha || "").slice(0, 7) === mes) { const co = t.compras.find(c => c.id === pg.compra_id); const k = co ? co.nombre_paquete : "Paquete"; detC[k] = (detC[k] || 0) + Number(pg.monto); } });
  const detP = {}; t.ventas.forEach(v => { if (v.fecha.slice(0, 7) === mes) detP[v.nombre_producto] = (detP[v.nombre_producto] || 0) + Number(v.monto); });
  const egsMes = t.egresos.filter(e => e.fecha.slice(0, 7) === mes);
  const merc = q.comprasMercanciaMes(t, mes);
  function exportar() {
    const [a, mm] = mes.split("-");
    const filas = [["ESTADO DE RESULTADOS — NEXO PILATES & FUNCTIONAL HUB"], ["Periodo", MESES[Number(mm) - 1] + " " + a], [], ["Concepto", "Monto", "Pagado"], ["Ingresos por clases y paquetes", p.ingC], ["Ingresos por productos", p.ingP], ["Total ingresos", p.ingresos], ["(-) Costo de productos vendidos", -p.cogs], ["Utilidad bruta", p.utilBruta]];
    filas.push([], ["Egresos", "Estimado", "Pagado"]);
    Object.entries(p.porCat).sort((x, y) => y[1] - x[1]).forEach(([c, mn]) => filas.push(["(-) " + c, -mn, -(p.porCatPag[c] || 0)]));
    filas.push(["Total egresos operativos", -p.totE, -p.totPag], ["Pendiente de pago", p.porPagar],
               ["UTILIDAD NETA", p.utilidad, p.utilidadPag]);
    if (merc.total > 0) filas.push([], ["Fuera del P&L — compra de mercancia (no es gasto, es inventario)"],
      ["Comprado en el mes", merc.total], ["Pagado al proveedor", merc.pagado], ["Pendiente con proveedores", merc.porPagar]);
    csv(filas, "nexo-PyL-" + mes + ".csv"); toast("P&L descargado");
  }
  return (<div className="card"><Seccion n={1} ico="pyl">Estado de resultados (P&L)</Seccion>
    <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 8 }}>Toca el <b>+</b> de cualquier concepto para desplegar su detalle. <b>Estimado</b> es lo que se causó en el mes; <b>pagado</b> es lo que ya salió de la caja, según la palomita de cada gasto. Los ingresos no llevan ese par porque ya son dinero cobrado.</p>
    <table><tbody>
      <tr><td><Desplegable id="ingc" abiertos={ab} setAbiertos={setAb} /> <b>Ingresos por clases y paquetes</b></td><td style={der}>{fmtDinero(p.ingC)}</td><td /></tr>
      {ab.ingc && Object.entries(detC).sort((x, y) => y[1] - x[1]).map(([k, mo]) => <FilaDet key={k} texto={k} monto={mo} />)}
      <tr><td><Desplegable id="ingp" abiertos={ab} setAbiertos={setAb} /> <b>Ingresos por productos</b></td><td style={der}>{fmtDinero(p.ingP)}</td><td /></tr>
      {ab.ingp && Object.entries(detP).sort((x, y) => y[1] - x[1]).map(([k, mo]) => <FilaDet key={k} texto={k} monto={mo} />)}
      {(p.ingE > 0 || p.eventos.porCobrar > 0) && <tr><td><b>Ingresos por eventos</b> <Beta />
        {p.eventos.porCobrar > 0 && <span style={{ color: "var(--ambar)", fontSize: 12 }}> · faltan {fmtDinero(p.eventos.porCobrar)} por cobrar</span>}</td>
        <td style={der}>{fmtDinero(p.ingE)}</td><td /></tr>}
      <tr><td style={der}><b>Total ingresos</b></td><td style={der}><b>{fmtDinero(p.ingresos)}</b></td><td /></tr>
      <tr><td style={{ color: "var(--gris)" }}>(−) Costo de productos vendidos</td><td style={rojo}>−{fmtDinero(p.cogs)}</td><td /></tr>
      <tr><td style={der}><b>Utilidad bruta</b></td><td style={der}><b>{fmtDinero(p.utilBruta)}</b></td><td /></tr>
      <tr><td style={{ fontSize: 11, letterSpacing: ".6px", textTransform: "uppercase", color: "var(--gris)", paddingTop: 14 }}>Egresos <Beta /></td>
        <td style={{ ...der, fontSize: 11, letterSpacing: ".6px", textTransform: "uppercase", color: "var(--gris)", paddingTop: 14 }}>Estimado</td>
        <td style={{ ...der, fontSize: 11, letterSpacing: ".6px", textTransform: "uppercase", color: "var(--gris)", paddingTop: 14 }}>Pagado</td></tr>
      {Object.entries(p.porCat).sort((x, y) => y[1] - x[1]).map(([c, mo], ix) => { const id = "eg" + ix; const pg = p.porCatPag[c] || 0; return [
        <tr key={id}><td style={{ color: "var(--gris)" }}><Desplegable id={id} abiertos={ab} setAbiertos={setAb} /> (−) {c}</td><td style={rojo}>−{fmtDinero(mo)}</td><td style={pg ? rojo : { ...der, color: "var(--gris)" }}>{pg ? "−" + fmtDinero(pg) : "—"}</td></tr>,
        ...(ab[id] ? egsMes.filter(e => e.categoria === c).sort((x, y) => y.monto - x.monto).map(e => <FilaDet key={e.id} texto={(e.concepto || "(sin concepto)") + " · " + fmtFecha(e.fecha) + (e.metodo ? " · " + e.metodo : "")} monto={e.monto} neg pag={!!e.pagado_en} />) : [])]; })}
      <tr><td style={der}><b>Total egresos operativos</b></td><td style={rojo}><b>−{fmtDinero(p.totE)}</b></td><td style={rojo}><b>−{fmtDinero(p.totPag)}</b></td></tr>
      {p.porPagar > 0 && <tr><td style={{ ...der, color: "var(--ambar)" }}>Pendiente de pago</td><td colSpan={2} style={{ ...der, color: "var(--ambar)" }}><b>{fmtDinero(p.porPagar)}</b></td></tr>}
      <tr><td style={{ ...der, fontSize: 15 }}><b>Utilidad neta</b></td>
        <td style={der}><b style={{ color: p.utilidad >= 0 ? "var(--ok)" : "var(--rojo)", fontFamily: "var(--display)", fontSize: 20 }}>{p.utilidad < 0 ? "−" : ""}{fmtDinero(Math.abs(p.utilidad))}</b></td>
        <td style={der}><b style={{ color: p.utilidadPag >= 0 ? "var(--ok)" : "var(--rojo)", fontFamily: "var(--display)", fontSize: 20 }}>{p.utilidadPag < 0 ? "−" : ""}{fmtDinero(Math.abs(p.utilidadPag))}</b></td></tr>
    </tbody></table>
    {merc.total > 0 && <div style={{ marginTop: 16, padding: "12px 14px", border: "1px dashed var(--linea)", borderRadius: 10 }}>
      <div style={{ fontSize: 12, letterSpacing: ".6px", textTransform: "uppercase", color: "var(--gris)", marginBottom: 6 }}>Fuera del P&amp;L — compra de mercancía <Beta /></div>
      <p style={{ fontSize: 12.5, color: "var(--gris)", margin: "0 0 8px" }}>Comprar inventario <b>no es un gasto</b>: cambia dinero por mercancía. El gasto ya está arriba, como costo de lo vendido, y contarlo dos veces haría ver una pérdida que no existe. Se anota aquí porque sí es salida de caja.</p>
      <table><tbody>
        <tr><td>Comprado en el mes</td><td style={der}><b>{fmtDinero(merc.total)}</b></td></tr>
        <tr><td style={{ color: "var(--gris)" }}>Ya pagado al proveedor</td><td style={der}>{fmtDinero(merc.pagado)}</td></tr>
        {merc.porPagar > 0 && <tr><td style={{ color: "var(--ambar)" }}>Pendiente con proveedores</td><td style={{ ...der, color: "var(--ambar)" }}><b>{fmtDinero(merc.porPagar)}</b></td></tr>}
      </tbody></table></div>}
    <div style={{ marginTop: 14 }}><button className="btn sec" onClick={exportar}><Icono n="abajo" /> Descargar P&L (CSV)</button></div></div>);
}

function Historico({ t, mes, setMes }) {
  const datos = q.mesesConActividad(t).slice(-12).reverse().map(mm => ({ m: mm, ...q.datosPyL(t, mm) }));
  const max = Math.max(...datos.map(d => Math.max(d.ingresos, d.totE + d.cogs)), 1);
  return (<div className="card"><Seccion n={2} ico="agenda">Histórico mensual — cierre por mes</Seccion>
    <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 8 }}>Toca cualquier mes para consultar su reporte completo. Barra superior: ingresos · barra inferior: gastos.</p>
    <table><thead><tr><th>Mes</th><th style={der}>Ingresos</th><th style={der}>Gastos</th><th style={der}>Utilidad</th><th></th></tr></thead><tbody>
      {datos.map(d => { const g = d.totE + d.cogs; return <tr key={d.m} style={{ cursor: "pointer", background: d.m === mes ? "var(--verde-tinte)" : undefined }} onClick={() => setMes(d.m)}>
        <td><b>{mesLabel(d.m)}</b>{d.m === mes && <> <span className="chip azul">Viendo</span></>}</td><td style={{ ...der, color: "var(--ok)" }}>{fmtDinero(d.ingresos)}</td><td style={rojo}>−{fmtDinero(g)}</td>
        <td style={der}><b style={{ color: d.utilidad >= 0 ? "var(--ok)" : "var(--rojo)" }}>{d.utilidad < 0 ? "−" : ""}{fmtDinero(Math.abs(d.utilidad))}</b></td>
        <td style={{ minWidth: 110 }}><div className="barra"><i style={{ width: Math.round(d.ingresos / max * 100) + "%" }} /></div><div className="barra" style={{ marginTop: 3 }}><i style={{ width: Math.round(g / max * 100) + "%", background: "var(--rojo)" }} /></div></td></tr>; })}
    </tbody></table></div>);
}

function Cartera({ t, mes }) {
  const fc = c => c.fecha_compra || c.fecha_inicio || "";
  const comprasMes = t.compras.filter(c => fc(c).slice(0, 7) === mes);
  let nuevos = 0, renov = 0;
  comprasMes.forEach(c => { if (t.compras.some(x => x.cliente_id === c.cliente_id && fc(x) < fc(c))) renov++; else nuevos++; });
  const vencidas = t.compras.filter(c => (c.fecha_vence || "").slice(0, 7) === mes);
  const recuperadas = vencidas.filter(c => t.compras.some(x => x.cliente_id === c.cliente_id && fc(x) > c.fecha_vence && fc(x) <= mes + "-31")).length;
  const ret = vencidas.length ? Math.round(recuperadas / vencidas.length * 100) : null;
  const activos = t.clientes.filter(c => q.compraActiva(t, c.id)).length;
  return (<div className="card"><Seccion n={3} ico="alumnos">Cartera y retención</Seccion><div className="grid grid-4">
    <Stat n={1} tono="ok" num={nuevos} lbl="Membresías nuevas" />
    <Stat n={2} tono="ok" num={renov} lbl="Renovaciones" />
    <Stat n={3} tono={ret !== null && ret < 50 ? "warn" : undefined} num={ret === null ? "—" : ret + "%"} lbl="Retención (vencieron y renovaron)" />
    <Stat n={4} num={activos} lbl="Alumnos activos hoy" /></div></div>);
}

/**
 * Pago al personal.
 *
 * El cálculo **ya no vive aquí**: está en `q.nominaDe()`, que devuelve el
 * desglose además del total. Mientras estuvo dentro de este JSX no pudo crecer
 * de «por clase o fijo», y los dos modelos que faltaban —por asistente y
 * porcentaje del ingreso— no cabían en un selector de dos opciones.
 *
 * El renglón se abre: un pago que no se puede desglosar no se puede explicar,
 * y la primera pregunta de cualquier instructor es «¿por qué este mes menos?».
 */
function PagoPersonal({ t, mes, ejecutar }) {
  const [abierto, setAbierto] = useState(null);
  const filas = t.profesores.map(p => ({ p, nom: q.nominaDe(t, p.id, mes),
    eg: t.egresos.find(e => e.categoria === "Nómina" && e.concepto === "Pago " + p.nombre + " " + mes) }));
  const tot = filas.reduce((s, f) => s + f.nom.total, 0);
  // Lo que se le debe al personal: lo calculado menos lo que ya tiene palomita.
  const deuda = filas.reduce((s, f) => s + (f.eg && f.eg.pagado_en ? 0 : f.nom.total), 0);
  return (<div className="card"><Seccion n={4} ico="dinero">Pago al personal — {MESES[Number(mes.slice(5, 7)) - 1]}</Seccion>
    <table><thead><tr><th>Instructor</th><th>Cómo se le paga <Beta /></th><th>Clases</th><th>A pagar</th><th>Pago</th></tr></thead><tbody>
      {!filas.length && <tr><td colSpan={5} className="vacio">Registra profesores con su esquema de pago</td></tr>}
      {filas.map(({ p, nom, eg }) => <Fragment key={p.id}>
        <tr><td><b>{p.nombre}</b></td>
          <td>{nom.sinDefinir ? <span className="chip gris">Sin definir</span> : q.esquemaDePago(t, p)}</td>
          <td>{nom.clases}{nom.asistentes > 0 && <span style={{ color: "var(--gris)" }}> · {nom.asistentes} asist.</span>}</td>
          <td><b>{fmtDinero(nom.total)}</b>
            {nom.partes.length > 1 && <button className="btn mini sec" style={{ marginLeft: 6 }}
              onClick={() => setAbierto(abierto === p.id ? null : p.id)}>{abierto === p.id ? "Ocultar" : "Desglose"}</button>}</td>
          <td>{nom.total > 0 && (eg
            ? <label className="chk-linea" title={eg.pagado_en ? "Pagado el " + fmtFecha(eg.pagado_en) : "Registrado en egresos, todavía sin pagar"}>
                <input type="checkbox" checked={!!eg.pagado_en} onChange={ev => ejecutar(api.marcarEgresoPagado, eg.id, ev.target.checked)} />
                {eg.pagado_en ? <span className="chip ok">Pagado {fmtFecha(eg.pagado_en)}</span> : <span className="chip ambar">Por pagar</span>}
              </label>
            : <button className="btn mini sec" onClick={() => ejecutar(api.registrarNomina, p.id, mes, nom.total)}>Registrar egreso</button>)}</td></tr>
        {abierto === p.id && <tr><td colSpan={5} style={{ background: "var(--arena)" }}>
          <div className="pol-nota" style={{ marginBottom: 6 }}>De dónde sale {fmtDinero(nom.total)} de {p.nombre}:</div>
          {nom.partes.map((x, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", fontSize: 13 }}>
            <span>{x.txt}{x.bonoId && <button className="btn mini sec" style={{ marginLeft: 6 }}
              onClick={() => ejecutar(api.borrarBono, x.bonoId)}>Quitar</button>}</span>
            <b>{fmtDinero(x.monto)}</b></div>)}
          <FormBono profesorId={p.id} mes={mes} ejecutar={ejecutar} />
        </td></tr>}
      </Fragment>)}
      {filas.length > 0 && <tr><td colSpan={3} style={der}><b>Total nómina</b></td><td><b>{fmtDinero(tot)}</b></td>
        <td>{deuda > 0 ? <b style={{ color: "var(--ambar)" }}>Falta pagar {fmtDinero(deuda)}</b> : tot > 0 && <span className="chip ok">Todo pagado</span>}</td></tr>}
    </tbody></table>
    <p className="pol-nota">El pago por asistente cuenta a quien <b>asistió</b>. El porcentaje se saca del ingreso de sus clases: lo que cada quien pagó por su paquete, repartido entre los créditos de ese paquete. Un paquete ilimitado se reparte entre lo que lleva usado, así que su cifra se mueve hasta que el mes cierra.</p>
  </div>);
}

/** Un bono es de un mes y lleva su porqué, así que se captura aquí y no en la ficha. */
function FormBono({ profesorId, mes, ejecutar }) {
  const [c, setC] = useState(""); const [m, setM] = useState("");
  return (<div style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
    <div style={{ flex: "1 1 180px" }}><label style={{ fontSize: 11 }}>Bono del mes — por qué</label>
      <input value={c} onChange={e => setC(e.target.value)} placeholder="Cubrió tres clases de Sofía" /></div>
    <div style={{ width: 110 }}><label style={{ fontSize: 11 }}>Monto</label>
      <input type="number" value={m} onChange={e => setM(e.target.value)} /></div>
    <button className="btn mini" onClick={async () => { const r = await ejecutar(api.agregarBono, profesorId, mes, c, m); if (r.ok) { setC(""); setM(""); } }}>Agregar bono</button>
  </div>);
}

/**
 * Cómo estuvieron las clases · Bloque B 14
 *
 * La señal de calidad que no depende de que alguien se queje. Enseña el
 * promedio **con cuántas lo forman**, siempre juntos: cinco estrellas de una
 * persona no es un promedio, es una anécdota, y tratarla como dato lleva a
 * corregir o premiar a alguien por el humor de un día.
 *
 * Debajo de tres no enseña promedio, dice cuántas faltan. Es el mismo umbral
 * que la vista `mis_calificaciones`, que es lo que el instructor puede ver.
 */
function Calidad({ t, mes }) {
  const [quien, setQuien] = useState(null);
  const profes = t.profesores.map(p => ({ p, c: q.calificacionDeProfesor(t, p.id, mes) }))
    .filter(x => x.c.cuantas > 0)
    .sort((a, b) => (b.c.promedio || 0) - (a.c.promedio || 0));
  const total = profes.reduce((s, x) => s + x.c.cuantas, 0);
  return (<div className="card"><Seccion n={15} ico="corazon" beta>Cómo estuvieron las clases — {MESES[Number(mes.slice(5, 7)) - 1]}</Seccion>
    {!total && <div className="vacio">Nadie ha calificado una clase de este mes todavía.
      <div style={{ fontSize: 12, marginTop: 4 }}>Se les pregunta en su portal, por la clase a la que acaban de entrar.</div></div>}
    {total > 0 && <>
      <table><thead><tr><th>Instructor</th><th>Promedio</th><th>Calificaciones</th><th /></tr></thead><tbody>
        {profes.map(({ p, c }) => <Fragment key={p.id}>
          <tr><td><b>{p.nombre}</b></td>
            <td>{c.suficientes
              ? <b style={{ color: c.promedio >= 4 ? "var(--verde)" : c.promedio >= 3 ? "var(--ambar)" : "var(--rojo)" }}>{"★".repeat(Math.round(c.promedio))} {c.promedio}</b>
              : <span className="chip gris">faltan {3 - c.cuantas} para un promedio</span>}</td>
            <td>{c.cuantas}</td>
            <td>{c.notas.some(n => n.comentario) &&
              <button className="btn mini sec" onClick={() => setQuien(quien === p.id ? null : p.id)}>
                {quien === p.id ? "Ocultar" : "Lo que dijeron"}</button>}</td></tr>
          {quien === p.id && <tr><td colSpan={4} style={{ background: "var(--arena)" }}>
            {c.notas.filter(n => n.comentario).map(n => <div key={n.id} style={{ padding: "4px 0", fontSize: 13, borderBottom: "1px solid var(--linea)" }}>
              <b style={{ color: "var(--ambar)" }}>{"★".repeat(n.estrellas)}</b>{" "}
              <span style={{ color: "var(--gris)" }}>{q.cliente(t, n.cliente_id)?.nombre || "—"} · {fmtFecha(n.clase.fecha)}</span>
              <div>{n.comentario}</div></div>)}
          </td></tr>}
        </Fragment>)}
      </tbody></table>
      <p className="pol-nota">El promedio sale con <b>tres calificaciones o más</b>: con una o dos, quién la escribió se adivina y el número no dice nada.
        El instructor ve su promedio en su portal, <b>no quién puso qué</b> — ver eso cambia la clase siguiente, y entonces la señal se apaga.</p>
    </>}
  </div>);
}

function Ventas({ t, mes, toast }) {
  const movs = q.movimientosMes(t, mes);
  const porPaquete = {};
  t.compras.forEach(c => { if ((c.fecha_compra || c.fecha_inicio || "").slice(0, 7) === mes) { const x = porPaquete[c.nombre_paquete] = porPaquete[c.nombre_paquete] || { n: 0, vendido: 0, cobrado: 0 }; x.n++; x.vendido += Number(c.precio); } });
  t.pagos.forEach(pg => { if ((pg.fecha || "").slice(0, 7) === mes) { const co = t.compras.find(c => c.id === pg.compra_id); const k = co ? co.nombre_paquete : "Paquete"; const x = porPaquete[k] = porPaquete[k] || { n: 0, vendido: 0, cobrado: 0 }; x.cobrado += Number(pg.monto); } });
  const porProducto = {};
  t.ventas.forEach(v => { if (v.fecha.slice(0, 7) === mes) { const x = porProducto[v.nombre_producto] = porProducto[v.nombre_producto] || { u: 0, total: 0, costo: 0 }; x.u += v.cantidad; x.total += Number(v.monto); x.costo += Number(v.costo_total || 0); } });
  const porMetodo = {}; movs.forEach(mo => { const x = porMetodo[mo.metodo] = porMetodo[mo.metodo] || { clases: 0, productos: 0 }; x[mo.tipo === "Productos" ? "productos" : "clases"] += mo.monto; });
  const totC = Object.values(porPaquete).reduce((s, x) => s + x.cobrado, 0), totP = Object.values(porProducto).reduce((s, x) => s + x.total, 0);
  const kp = Object.keys(porPaquete), kd = Object.keys(porProducto);
  const km = METODOS.filter(mm => porMetodo[mm]).concat(Object.keys(porMetodo).filter(mm => !METODOS.includes(mm)));
  let totCosto = 0, totUtil = 0; kd.forEach(k => { totCosto += porProducto[k].costo; totUtil += porProducto[k].total - porProducto[k].costo; });
  function exportarCSV() {
    const todo = [...movs]; t.egresos.filter(e => e.fecha.slice(0, 7) === mes).forEach(e => todo.push({ fecha: e.fecha, tipo: "Egreso — " + e.categoria, concepto: e.concepto || e.categoria, cliente: "", metodo: e.metodo || "", cantidad: 1, monto: -Number(e.monto) }));
    if (!todo.length) return toast("Sin movimientos este mes");
    todo.sort((a, b) => a.fecha.localeCompare(b.fecha));
    csv([["Fecha", "Tipo", "Concepto", "Cliente", "Método de pago", "Cantidad", "Monto"], ...todo.map(mo => [mo.fecha, mo.tipo, mo.concepto, mo.cliente, mo.metodo, mo.cantidad, mo.monto])], "nexo-ventas-" + mes + ".csv"); toast("CSV descargado");
  }
  return (<>
    <div className="card"><Seccion n={5} ico="paquetes">Venta de clases y paquetes</Seccion><table><thead><tr><th>Paquete</th><th>Vendidos</th><th>Importe vendido</th><th>Cobrado en el mes</th></tr></thead><tbody>
      {!kp.length && <tr><td colSpan={4} className="vacio">Sin ventas de paquetes este mes</td></tr>}
      {kp.map(k => <tr key={k}><td><b>{k}</b></td><td>{porPaquete[k].n}</td><td>{fmtDinero(porPaquete[k].vendido)}</td><td>{fmtDinero(porPaquete[k].cobrado)}</td></tr>)}
      {kp.length > 0 && <tr><td colSpan={3} style={der}><b>Total cobrado</b></td><td><b>{fmtDinero(totC)}</b></td></tr>}</tbody></table></div>
    <div className="card"><Seccion n={6} ico="productos">Venta de productos</Seccion><table><thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th><th>Costo</th><th>Utilidad</th><th>Margen</th></tr></thead><tbody>
      {!kd.length && <tr><td colSpan={6} className="vacio">Sin ventas de productos este mes</td></tr>}
      {kd.map(k => { const x = porProducto[k], ut = x.total - x.costo; return <tr key={k}><td><b>{k}</b></td><td>{x.u}</td><td>{fmtDinero(x.total)}</td><td>{fmtDinero(x.costo)}</td><td><b style={{ color: ut >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(ut)}</b></td><td>{x.total > 0 ? Math.round(ut / x.total * 100) : 0}%</td></tr>; })}
      {kd.length > 0 && <tr><td colSpan={2} style={der}><b>Total</b></td><td><b>{fmtDinero(totP)}</b></td><td><b>{fmtDinero(totCosto)}</b></td><td><b style={{ color: totUtil >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(totUtil)}</b></td><td><b>{totP > 0 ? Math.round(totUtil / totP * 100) : 0}%</b></td></tr>}</tbody></table></div>
    <div className="card"><Seccion n={7} ico="pagos">Ingresos por método de pago</Seccion><table><thead><tr><th>Método</th><th>Clases/Paquetes</th><th>Productos</th><th>Total</th></tr></thead><tbody>
      {!km.length && <tr><td colSpan={4} className="vacio">Sin movimientos este mes</td></tr>}
      {km.map(mm => <tr key={mm}><td><b>{mm}</b></td><td>{fmtDinero(porMetodo[mm].clases)}</td><td>{fmtDinero(porMetodo[mm].productos)}</td><td><b>{fmtDinero(porMetodo[mm].clases + porMetodo[mm].productos)}</b></td></tr>)}
      {km.length > 0 && <tr><td style={der}><b>Total</b></td><td><b>{fmtDinero(totC)}</b></td><td><b>{fmtDinero(totP)}</b></td><td><b>{fmtDinero(totC + totP)}</b></td></tr>}</tbody></table>
      <div style={{ marginTop: 14 }}><button className="btn sec" onClick={exportarCSV}><Icono n="abajo" /> Descargar detalle CSV (para tu P&L en Excel)</button></div></div>
  </>);
}

function Cancelaciones({ t, mes }) {
  const dets = q.cancelacionesMes(t, mes);
  const porAlumno = {}; dets.forEach(({ r }) => { porAlumno[r.cliente_id] = (porAlumno[r.cliente_id] || 0) + 1; });
  const resumen = Object.entries(porAlumno).map(([id, n]) => ({ c: q.cliente(t, id), n })).filter(x => x.c).sort((a, b) => b.n - a.n);
  return (<div className="card"><Seccion n={8} ico="prohibido">Clases canceladas por alumno</Seccion>
    <p style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 10 }}>Política: la clase cancelada se descuenta del paquete del alumno, sin reposición.</p>
    {!dets.length ? <div className="vacio">Sin cancelaciones este mes</div> : <>
      <div className="leyenda" style={{ marginBottom: 12 }}>{resumen.map(x => <span key={x.c.id} className={"chip " + (x.n >= 3 ? "rojo" : "gris")}>{x.c.nombre}: {x.n}</span>)}</div>
      <table><thead><tr><th>Alumno</th><th>Clase</th><th>Día y hora de la clase</th><th>Canceló el</th><th>Por</th></tr></thead><tbody>
        {dets.map(({ cl, r }) => { const c2 = q.cliente(t, r.cliente_id); return c2 && <tr key={r.id}><td><b>{c2.nombre}</b></td><td>{q.nombreTipo(t, cl)}</td><td>{fmtFecha(cl.fecha)} {hm(cl.hora)}</td><td>{fmtTs(r.cancelada_ts)}</td><td>{r.cancelada_por || "—"}</td></tr>; })}
      </tbody></table><p style={{ fontSize: 13, marginTop: 10 }}><b>Total: {dets.length} cancelación(es)</b></p></>}
  </div>);
}


/* ---- Mapa de calor de la demanda (beta, 14-dic-2026) ----
 *
 * Contesta la pregunta que un estudio recién abierto se hace cada mes: a qué
 * hora abrir una clase nueva. Lo traen tres de las cuatro herramientas que se
 * evaluaron, y en Nexo salía gratis porque las reservas ya están guardadas.
 *
 * Mide **lugares apartados contra lugares ofrecidos**, no clases dadas: una
 * clase llena de 4 personas y una vacía de 20 no dicen lo mismo, y contarlas
 * igual las haría parecer iguales.
 *
 * Mira los últimos 90 días, no el mes elegido: con un mes la rejilla se llena
 * de huecos y una semana rara pesa demasiado.
 */
function Demanda({ t }) {
  const d = q.demandaPorHora(t, sumarDias(hoyStr(), -90));
  if (!d.filas.length) return (
    <div className="card"><Seccion n={11} beta>Demanda por día y hora</Seccion>
      <div className="vacio">Todavía no hay clases pasadas suficientes. Cuando el estudio lleve algunas semanas de operación, aquí se ve a qué horas se llena y a cuáles conviene abrir una clase nueva.</div>
    </div>);

  const celda = (dow, h) => d.filas.find(f => f.dow === dow && f.h === h);
  const dows = [1, 2, 3, 4, 5, 6, 0];   // la semana del estudio empieza en lunes
  const mejor = d.filas.reduce((a, b) => (b.pct > (a ? a.pct : -1) ? b : a), null);
  const peor = d.filas.filter(f => f.clases >= 2).reduce((a, b) => (b.pct < (a ? a.pct : 999) ? b : a), null);

  return (
    <div className="card"><Seccion n={11} beta>Demanda por día y hora</Seccion>
      <p style={{ fontSize: 13.5, color: "var(--gris)", marginBottom: 14 }}>
        Qué tan llenas van las clases en los últimos 90 días. Más oscuro, más llena.
      </p>
      <table className="calor">
        <thead><tr><th /><>{dows.map(w => <th key={w}>{DIAS[w]}</th>)}</></tr></thead>
        <tbody>
          {d.horas.map(h => <tr key={h}>
            <th className="calor-hora">{h}:00</th>
            {dows.map(w => { const c = celda(w, h); return (
              <td key={w} className={"calor-celda" + (c ? "" : " sin")}
                style={c ? { "--i": Math.max(0.08, c.pct / 100) } : undefined}
                title={c ? c.clases + " clases · " + c.res + " de " + c.cap + " lugares" : "No hay clase a esta hora"}>
                {c ? c.pct + "%" : ""}
              </td>); })}
          </tr>)}
        </tbody>
      </table>
      {mejor && <p style={{ fontSize: 13, marginTop: 14, lineHeight: 1.7 }}>
        La hora más buscada es el <b>{DIAS[mejor.dow]} a las {mejor.h}:00</b>, al {mejor.pct}% de su cupo.
        {peor && peor.pct < mejor.pct && <> La más floja, el <b>{DIAS[peor.dow]} a las {peor.h}:00</b>, al {peor.pct}%: ahí hay horario que mover o precio que bajar.</>}
      </p>}
    </div>
  );
}

/* Ocupación por tipo de clase: cuál llena y cuál se queda vacía.
   Lo confirmaron tres de las cuatro herramientas evaluadas. */
function OcupacionTipo({ t, mes }) {
  const filas = q.ocupacionPorTipo(t, mes + "-01");
  return (
    <div className="card"><Seccion n={12} beta>Ocupación por tipo de clase</Seccion>
      {!filas.length ? <div className="vacio">No hay clases dadas este mes. Elige otro mes arriba, o espera a que pase la primera clase.</div> : <>
        <table><thead><tr><th>Tipo de clase</th><th>Clases</th><th>Lugares tomados</th><th>Ocupación</th><th /></tr></thead><tbody>
          {filas.map(f => <tr key={f.tipo_id}>
            <td><b>{f.nombre}</b></td>
            <td>{f.clases}</td>
            <td>{f.res} de {f.cap}</td>
            <td><b>{f.pct}%</b></td>
            <td style={{ width: 160 }}><div className="barra"><i style={{ width: f.pct + "%" }} /></div></td>
          </tr>)}
        </tbody></table>
        {filas.length > 1 && <p style={{ fontSize: 13, color: "var(--gris)", marginTop: 12, lineHeight: 1.6 }}>
          <b>{filas[0].nombre}</b> es la que más se llena ({filas[0].pct}%) y <b>{filas[filas.length - 1].nombre}</b> la que menos ({filas[filas.length - 1].pct}%).
        </p>}
      </>}
    </div>
  );
}

/* Frecuencia de visita: dice si las alumnas vienen o nada más pagan.
   No es la misma pregunta que contesta la cartera. */
function Frecuencia({ t, mes }) {
  const f = q.frecuenciaVisita(t, mes + "-01");
  return (
    <div className="card"><Seccion n={13} beta>Frecuencia de visita</Seccion>
      {!f.filas.length ? <div className="vacio">Nadie tiene paquete vigente ahora mismo. Esta cifra mira solo a quien está pagando: quien dejó de venir hace meses no es baja frecuencia, es baja.</div> : <>
        <div className="grid grid-4" style={{ marginBottom: 14 }}>
          <Stat n={1} num={f.promedio} lbl="Visitas por alumno en el mes" />
          <Stat n={2} num={f.filas.length} lbl="Alumnos con paquete vigente" />
          <Stat n={3} tono={f.sinVenir ? "warn" : "ok"} num={f.sinVenir} lbl="Pagaron y no han venido" />
        </div>
        <table><thead><tr><th>Alumno</th><th>Visitas este mes</th><th /></tr></thead><tbody>
          {f.filas.slice(0, 15).map(x => <tr key={x.c.id}>
            <td><b>{x.c.nombre}</b></td>
            <td>{x.visitas || <span className="chip ambar">Ninguna</span>}</td>
            <td style={{ width: 160 }}><div className="barra"><i style={{ width: Math.min(100, x.visitas * 12) + "%" }} /></div></td>
          </tr>)}
        </tbody></table>
        {f.sinVenir > 0 && <p style={{ fontSize: 13, color: "var(--gris)", marginTop: 12, lineHeight: 1.6 }}>
          Hay <b>{f.sinVenir}</b> con paquete pagado que no ha venido este mes. Son a quienes conviene llamar antes de que el paquete venza: el reclamo llega después.
        </p>}
      </>}
    </div>
  );
}


/* ---- Reporte a la medida (beta, 14-dic-2026) ----
 *
 * Nexo ya exportaba a CSV, pero el reporte venía armado: el mes entero, todo
 * junto. Lo que faltaba era acotarlo —estas fechas, este método, esta persona—,
 * que es como se contesta una pregunta concreta sin pasar por Excel.
 *
 * Arranca con el mes que esté elegido arriba, para que no haya que teclear dos
 * fechas antes de ver nada.
 */
function ReporteLibre({ t, mes }) {
  const finMes = () => { const [a, m] = mes.split("-").map(Number); return mes + "-" + String(new Date(a, m, 0).getDate()).padStart(2, "0"); };
  const [f, setF] = useState({ desde: mes + "-01", hasta: finMes(), tipo: "", metodo: "", texto: "" });
  const { filas, total } = q.movimientosRango(t, f);
  const pon = (k, v) => setF({ ...f, [k]: v });

  return (
    <div className="card"><Seccion n={10} beta>Reporte a la medida</Seccion>
      <p style={{ fontSize: 13.5, color: "var(--gris)", marginBottom: 14 }}>
        El dinero que entró, acotado como quieras. Lo que se vea aquí es lo que sale en el archivo.
      </p>
      <div className="filtros">
        <div><label htmlFor="report-desde">Desde</label><input id="report-desde" type="date" value={f.desde} onChange={e => pon("desde", e.target.value)} /></div>
        <div><label htmlFor="report-hasta">Hasta</label><input id="report-hasta" type="date" value={f.hasta} onChange={e => pon("hasta", e.target.value)} /></div>
        <div><label htmlFor="report-concepto">Concepto</label><select id="report-concepto" value={f.tipo} onChange={e => pon("tipo", e.target.value)}>
          <option value="">Todo</option><option>Clases/Paquetes</option><option>Productos</option></select></div>
        <div><label htmlFor="report-forma-de-pago">Forma de pago</label><select id="report-forma-de-pago" value={f.metodo} onChange={e => pon("metodo", e.target.value)}>
          <option value="">Todas</option>{METODOS.map(x => <option key={x}>{x}</option>)}</select></div>
        <div style={{ flex: 1, minWidth: 180 }}><label htmlFor="report-alumno-o-producto">Alumno o producto</label>
          <input id="report-alumno-o-producto" placeholder="Escribe un nombre" value={f.texto} onChange={e => pon("texto", e.target.value)} /></div>
      </div>

      <div className="toolbar" style={{ marginTop: 4 }}>
        <b style={{ fontSize: 15 }}>{filas.length} movimiento{filas.length === 1 ? "" : "s"} · {fmtDinero(total)}</b>
        <div className="esp" />
        <button className="btn sec mini" disabled={!filas.length}
          onClick={() => csv([["Fecha", "Concepto", "Detalle", "Alumno", "Forma de pago", "Cantidad", "Monto"],
            ...filas.map(m => [m.fecha, m.tipo, m.concepto, m.cliente, m.metodo, m.cantidad, m.monto])],
            "nexo-reporte-" + f.desde + "-a-" + f.hasta + ".csv")}>
          <Icono n="exportar" /> Descargar CSV
        </button>
      </div>

      <table><thead><tr><th>Fecha</th><th>Concepto</th><th>Alumno</th><th>Forma de pago</th><th style={der}>Monto</th></tr></thead><tbody>
        {!filas.length && <tr><td colSpan={5} className="vacio">Ningún movimiento con estos filtros. Prueba ampliando las fechas o quitando la forma de pago.</td></tr>}
        {filas.slice(0, 60).map(m => <tr key={m.id}>
          <td>{fmtFecha(m.fecha)}</td>
          <td><b>{m.concepto}</b> <span className="chip gris">{m.tipo === "Productos" ? "Producto" : "Paquete"}</span>{m.cantidad > 1 && <> ×{m.cantidad}</>}</td>
          <td>{m.cliente}</td>
          <td>{m.metodo}</td>
          <td style={der}><b>{fmtDinero(m.monto)}</b></td>
        </tr>)}
      </tbody></table>
      {filas.length > 60 && <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 10 }}>
        Se muestran los 60 más recientes. El archivo los lleva todos ({filas.length}).
      </p>}
    </div>
  );
}


/* ---- Captación: de dónde sale la gente y cuántos se quedan (beta, 14-dic-2026) ----
 *
 * Toda la captación del estudio sale de Instagram y hasta hoy no había forma
 * de saber qué publicación trae alumnas ni cuántas pruebas se vuelven clientas.
 * Las dos cifras salen de dos columnas nuevas, `clientes.origen` y
 * `compras.es_prueba` (ver `supabase/13-captacion.sql`).
 *
 * La retención por canal es la cifra que de verdad decide dónde gastar: un
 * canal que trae veinte y retiene dos es peor que uno que trae cinco y retiene
 * cuatro, aunque en el conteo bruto se vea al revés.
 */
function Captacion({ t }) {
  const orgs = q.porOrigen(t);
  const pr = q.conversionPruebas(t);
  const sinRegistrar = (orgs.find(o => !o.origen) || {}).total || 0;
  const conDato = orgs.filter(o => o.origen);

  return (
    <div className="card"><Seccion n={9} beta>De dónde sale la gente</Seccion>

      {!conDato.length
        ? <div className="vacio">Nadie tiene registrado por dónde llegó. El campo está en el alta del alumno, debajo de las notas: en cuanto recepción empiece a llenarlo, aquí se ve qué canal trae gente y cuál la retiene.</div>
        : <>
          <table><thead><tr><th>Por dónde llegó</th><th>Alumnos</th><th>Siguen activos</th><th>Retención</th><th /></tr></thead><tbody>
            {conDato.map(o => <tr key={o.origen}>
              <td><b>{etiquetaOrigen(o.origen)}</b></td>
              <td>{o.total}</td>
              <td>{o.vigentes}</td>
              <td><b>{o.retencion}%</b></td>
              <td style={{ width: 150 }}><div className="barra"><i style={{ width: o.retencion + "%" }} /></div></td>
            </tr>)}
          </tbody></table>
          <p style={{ fontSize: 13, color: "var(--gris)", marginTop: 12, lineHeight: 1.65 }}>
            Lo que decide dónde gastar es la <b>retención</b>, no el conteo: un canal que trae veinte y retiene dos es peor que uno que trae cinco y retiene cuatro.
            {sinRegistrar > 0 && <> Hay <b>{sinRegistrar}</b> sin registrar, que no entran en la cuenta.</>}
          </p>
        </>}

      <div style={{ fontSize: 12, color: "var(--gris)", textTransform: "uppercase", letterSpacing: 1, margin: "22px 0 12px" }}>
        Clases de prueba
      </div>
      {!pr.total
        ? <div className="vacio">No se ha vendido ninguna clase de prueba. Marca un paquete como «Clase de prueba» en Paquetes de Clases y, desde ahí, cada venta cuenta sola.</div>
        : <>
          <div className="grid grid-4" style={{ marginBottom: 14 }}>
            <Stat n={1} num={pr.total} lbl="Pruebas vendidas" />
            <Stat n={2} tono="ok" num={pr.convirtieron} lbl="Se volvieron alumnos" />
            <Stat n={3} tono={pr.tasa != null && pr.tasa < 30 ? "warn" : "ok"} num={pr.tasa + "%"} lbl="Convierten" />
          </div>
          <table><thead><tr><th>Quién</th><th>Vino a probar</th><th>Por dónde llegó</th><th>¿Se quedó?</th></tr></thead><tbody>
            {pr.filas.slice(0, 12).map(f => <tr key={f.c.id}>
              <td><b>{f.c.nombre}</b></td>
              <td>{fmtFecha(f.primera)}</td>
              <td>{etiquetaOrigen(f.c.origen)}</td>
              <td>{f.convirtio ? <span className="chip ok"><Icono n="palomita" /> Sí</span> : <span className="chip ambar">Todavía no</span>}</td>
            </tr>)}
          </tbody></table>
        </>}
    </div>
  );
}
