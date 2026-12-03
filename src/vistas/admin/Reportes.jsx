import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useToast } from "../../ui/Toast.jsx";
import NavMeses, { mesLabel } from "../../ui/NavMeses.jsx";
import { hoyStr, fmtFecha, fmtDinero, fmtTs, claseYaPaso, hm, METODOS, MESES } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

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
  const ranking = Object.entries(porAlumno).map(([id, v]) => ({ c: q.cliente(t, id), ...v })).filter(x => x.c).sort((x, y) => (y.a + y.f) - (x.a + x.f));

  return (<>
    <div className="page-title">Reportes</div><div className="page-sub">Desempeño del estudio — {MESES[m - 1]} {anio}</div>
    <NavMeses mes={mes} setMes={setMes} meses={q.mesesConActividad(t)} />
    <div className="grid grid-4" style={{ marginBottom: 18 }}>
      <div className="stat ok"><div className="num">{fmtDinero(p.ingresos)}</div><div className="lbl">Ingresos del mes</div><div style={{ fontSize: 12, color: "var(--gris)", marginTop: 4 }}>{fmtDinero(p.ingP)} en productos</div></div>
      <div className="stat"><div className="num">{clasesMes.length}</div><div className="lbl">Clases impartidas</div></div>
      <div className="stat"><div className="num">{ocup}%</div><div className="lbl">Ocupación promedio</div></div>
      <div className={"stat " + (faltas ? "warn" : "ok")}><div className="num">{asis} / {faltas}</div><div className="lbl">Asistencias / Faltas</div></div>
    </div>
    <PyL t={t} mes={mes} p={p} toast={toast} />
    <Historico t={t} mes={mes} setMes={setMes} />
    <Cartera t={t} mes={mes} />
    <PagoPersonal t={t} mes={mes} ejecutar={ejecutar} />
    <Ventas t={t} mes={mes} toast={toast} />
    <Cancelaciones t={t} mes={mes} />
    <div className="card"><div className="seccion-titulo">Asistencia por alumno — {MESES[m - 1]} {anio}</div>
      <table><thead><tr><th>Alumno</th><th>Asistió</th><th>Faltó</th><th>% asistencia</th><th></th></tr></thead><tbody>
        {!ranking.length && <tr><td colSpan={5} className="vacio">Sin datos este mes</td></tr>}
        {ranking.map(x => { const tot = x.a + x.f, pct = tot ? Math.round(x.a / tot * 100) : 0; return <tr key={x.c.id}><td><b>{x.c.nombre}</b></td><td>{x.a}</td><td>{x.f ? <span className="chip rojo">{x.f}</span> : 0}</td><td>{pct}%</td><td><div className="barra"><i style={{ width: pct + "%" }} /></div></td></tr>; })}
      </tbody></table></div>
  </>);
}

function Desplegable({ id, abiertos, setAbiertos }) { const ab = abiertos[id]; return <button className="btn ghost mini" style={{ width: 24, padding: "2px 0", fontWeight: 800 }} onClick={() => setAbiertos({ ...abiertos, [id]: !ab })}>{ab ? "−" : "+"}</button>; }
const FilaDet = ({ texto, monto, neg }) => <tr><td style={{ paddingLeft: 38, color: "var(--gris)", fontSize: 13 }}>↳ {texto}</td><td style={{ textAlign: "right", fontSize: 13, color: neg ? "var(--rojo)" : "var(--gris)" }}>{neg ? "−" : ""}{fmtDinero(monto)}</td></tr>;

function PyL({ t, mes, p, toast }) {
  const [ab, setAb] = useState({});
  const detC = {}; t.pagos.forEach(pg => { if ((pg.fecha || "").slice(0, 7) === mes) { const co = t.compras.find(c => c.id === pg.compra_id); const k = co ? co.nombre_paquete : "Paquete"; detC[k] = (detC[k] || 0) + Number(pg.monto); } });
  const detP = {}; t.ventas.forEach(v => { if (v.fecha.slice(0, 7) === mes) detP[v.nombre_producto] = (detP[v.nombre_producto] || 0) + Number(v.monto); });
  const egsMes = t.egresos.filter(e => e.fecha.slice(0, 7) === mes);
  function exportar() {
    const [a, mm] = mes.split("-");
    const filas = [["ESTADO DE RESULTADOS — NEXO PILATES & FUNCTIONAL HUB"], ["Periodo", MESES[Number(mm) - 1] + " " + a], [], ["Concepto", "Monto"], ["Ingresos por clases y paquetes", p.ingC], ["Ingresos por productos", p.ingP], ["Total ingresos", p.ingresos], ["(-) Costo de productos vendidos", -p.cogs], ["Utilidad bruta", p.utilBruta]];
    Object.entries(p.porCat).sort((x, y) => y[1] - x[1]).forEach(([c, mn]) => filas.push(["(-) " + c, -mn]));
    filas.push(["Total egresos operativos", -p.totE], ["UTILIDAD NETA", p.utilidad]);
    csv(filas, "nexo-PyL-" + mes + ".csv"); toast("P&L descargado");
  }
  return (<div className="card"><div className="seccion-titulo"><Icono n="pyl" /> Estado de resultados (P&L)</div>
    <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 8 }}>Toca el <b>+</b> de cualquier concepto para desplegar su detalle.</p>
    <table><tbody>
      <tr><td><Desplegable id="ingc" abiertos={ab} setAbiertos={setAb} /> <b>Ingresos por clases y paquetes</b></td><td style={der}>{fmtDinero(p.ingC)}</td></tr>
      {ab.ingc && Object.entries(detC).sort((x, y) => y[1] - x[1]).map(([k, mo]) => <FilaDet key={k} texto={k} monto={mo} />)}
      <tr><td><Desplegable id="ingp" abiertos={ab} setAbiertos={setAb} /> <b>Ingresos por productos</b></td><td style={der}>{fmtDinero(p.ingP)}</td></tr>
      {ab.ingp && Object.entries(detP).sort((x, y) => y[1] - x[1]).map(([k, mo]) => <FilaDet key={k} texto={k} monto={mo} />)}
      <tr><td style={der}><b>Total ingresos</b></td><td style={der}><b>{fmtDinero(p.ingresos)}</b></td></tr>
      <tr><td style={{ color: "var(--gris)" }}>(−) Costo de productos vendidos</td><td style={rojo}>−{fmtDinero(p.cogs)}</td></tr>
      <tr><td style={der}><b>Utilidad bruta</b></td><td style={der}><b>{fmtDinero(p.utilBruta)}</b></td></tr>
      {Object.entries(p.porCat).sort((x, y) => y[1] - x[1]).map(([c, mo], ix) => { const id = "eg" + ix; return [
        <tr key={id}><td style={{ color: "var(--gris)" }}><Desplegable id={id} abiertos={ab} setAbiertos={setAb} /> (−) {c}</td><td style={rojo}>−{fmtDinero(mo)}</td></tr>,
        ...(ab[id] ? egsMes.filter(e => e.categoria === c).sort((x, y) => y.monto - x.monto).map(e => <FilaDet key={e.id} texto={(e.concepto || "(sin concepto)") + " · " + fmtFecha(e.fecha) + (e.metodo ? " · " + e.metodo : "")} monto={e.monto} neg />) : [])]; })}
      <tr><td style={der}><b>Total egresos operativos</b></td><td style={rojo}><b>−{fmtDinero(p.totE)}</b></td></tr>
      <tr><td style={{ ...der, fontSize: 15 }}><b>Utilidad neta</b></td><td style={der}><b style={{ color: p.utilidad >= 0 ? "var(--ok)" : "var(--rojo)", fontFamily: "var(--display)", fontSize: 20 }}>{p.utilidad < 0 ? "−" : ""}{fmtDinero(Math.abs(p.utilidad))}</b></td></tr>
    </tbody></table>
    <div style={{ marginTop: 14 }}><button className="btn sec" onClick={exportar}><Icono n="abajo" /> Descargar P&L (CSV)</button></div></div>);
}

function Historico({ t, mes, setMes }) {
  const datos = q.mesesConActividad(t).slice(-12).reverse().map(mm => ({ m: mm, ...q.datosPyL(t, mm) }));
  const max = Math.max(...datos.map(d => Math.max(d.ingresos, d.totE + d.cogs)), 1);
  return (<div className="card"><div className="seccion-titulo"><Icono n="agenda" /> Histórico mensual — cierre por mes</div>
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
  return (<div className="card"><div className="seccion-titulo"><Icono n="alumnos" /> Cartera y retención</div><div className="grid grid-4">
    <div className="stat ok"><div className="num">{nuevos}</div><div className="lbl">Membresías nuevas</div></div>
    <div className="stat ok"><div className="num">{renov}</div><div className="lbl">Renovaciones</div></div>
    <div className={"stat" + (ret !== null && ret < 50 ? " warn" : "")}><div className="num">{ret === null ? "—" : ret + "%"}</div><div className="lbl">Retención (vencieron y renovaron)</div></div>
    <div className="stat"><div className="num">{activos}</div><div className="lbl">Alumnos activos hoy</div></div></div></div>);
}

function PagoPersonal({ t, mes, ejecutar }) {
  const filas = t.profesores.map(p => { const n = q.clasesImpartidasMes(t, p.id, mes); const pago = p.pago_tipo === "clase" ? n * Number(p.pago_monto || 0) : p.pago_tipo === "mensual" ? Number(p.pago_monto || 0) : 0; const ya = t.egresos.some(e => e.categoria === "Nómina" && e.concepto === "Pago " + p.nombre + " " + mes); return { p, n, pago, ya }; });
  const tot = filas.reduce((s, f) => s + f.pago, 0);
  return (<div className="card"><div className="seccion-titulo"><Icono n="dinero" /> Pago al personal — {MESES[Number(mes.slice(5, 7)) - 1]}</div>
    <table><thead><tr><th>Instructor</th><th>Esquema</th><th>Clases impartidas</th><th>A pagar</th><th></th></tr></thead><tbody>
      {!filas.length && <tr><td colSpan={5} className="vacio">Registra profesores con su esquema de pago</td></tr>}
      {filas.map(({ p, n, pago, ya }) => <tr key={p.id}><td><b>{p.nombre}</b></td><td>{p.pago_tipo === "clase" ? fmtDinero(p.pago_monto || 0) + " / clase" : p.pago_tipo === "mensual" ? "Salario fijo" : <span className="chip gris">Sin definir</span>}</td><td>{n}</td><td><b>{fmtDinero(pago)}</b></td>
        <td>{pago > 0 && (ya ? <span className="chip ok">En egresos</span> : <button className="btn mini sec" onClick={() => ejecutar(api.registrarNomina, p.id, mes, pago)}>Registrar egreso</button>)}</td></tr>)}
      {filas.length > 0 && <tr><td colSpan={3} style={der}><b>Total nómina</b></td><td colSpan={2}><b>{fmtDinero(tot)}</b></td></tr>}
    </tbody></table></div>);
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
    <div className="card"><div className="seccion-titulo"><Icono n="paquetes" /> Venta de clases y paquetes</div><table><thead><tr><th>Paquete</th><th>Vendidos</th><th>Importe vendido</th><th>Cobrado en el mes</th></tr></thead><tbody>
      {!kp.length && <tr><td colSpan={4} className="vacio">Sin ventas de paquetes este mes</td></tr>}
      {kp.map(k => <tr key={k}><td><b>{k}</b></td><td>{porPaquete[k].n}</td><td>{fmtDinero(porPaquete[k].vendido)}</td><td>{fmtDinero(porPaquete[k].cobrado)}</td></tr>)}
      {kp.length > 0 && <tr><td colSpan={3} style={der}><b>Total cobrado</b></td><td><b>{fmtDinero(totC)}</b></td></tr>}</tbody></table></div>
    <div className="card"><div className="seccion-titulo"><Icono n="productos" /> Venta de productos</div><table><thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th><th>Costo</th><th>Utilidad</th><th>Margen</th></tr></thead><tbody>
      {!kd.length && <tr><td colSpan={6} className="vacio">Sin ventas de productos este mes</td></tr>}
      {kd.map(k => { const x = porProducto[k], ut = x.total - x.costo; return <tr key={k}><td><b>{k}</b></td><td>{x.u}</td><td>{fmtDinero(x.total)}</td><td>{fmtDinero(x.costo)}</td><td><b style={{ color: ut >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(ut)}</b></td><td>{x.total > 0 ? Math.round(ut / x.total * 100) : 0}%</td></tr>; })}
      {kd.length > 0 && <tr><td colSpan={2} style={der}><b>Total</b></td><td><b>{fmtDinero(totP)}</b></td><td><b>{fmtDinero(totCosto)}</b></td><td><b style={{ color: totUtil >= 0 ? "var(--ok)" : "var(--rojo)" }}>{fmtDinero(totUtil)}</b></td><td><b>{totP > 0 ? Math.round(totUtil / totP * 100) : 0}%</b></td></tr>}</tbody></table></div>
    <div className="card"><div className="seccion-titulo"><Icono n="pagos" /> Ingresos por método de pago</div><table><thead><tr><th>Método</th><th>Clases/Paquetes</th><th>Productos</th><th>Total</th></tr></thead><tbody>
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
  return (<div className="card"><div className="seccion-titulo"><Icono n="prohibido" /> Clases canceladas por alumno</div>
    <p style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 10 }}>Política: la clase cancelada se descuenta del paquete del alumno, sin reposición.</p>
    {!dets.length ? <div className="vacio">Sin cancelaciones este mes</div> : <>
      <div className="leyenda" style={{ marginBottom: 12 }}>{resumen.map(x => <span key={x.c.id} className={"chip " + (x.n >= 3 ? "rojo" : "gris")}>{x.c.nombre}: {x.n}</span>)}</div>
      <table><thead><tr><th>Alumno</th><th>Clase</th><th>Día y hora de la clase</th><th>Canceló el</th><th>Por</th></tr></thead><tbody>
        {dets.map(({ cl, r }) => { const c2 = q.cliente(t, r.cliente_id); return c2 && <tr key={r.id}><td><b>{c2.nombre}</b></td><td>{q.nombreTipo(t, cl)}</td><td>{fmtFecha(cl.fecha)} {hm(cl.hora)}</td><td>{fmtTs(r.cancelada_ts)}</td><td>{r.cancelada_por || "—"}</td></tr>; })}
      </tbody></table><p style={{ fontSize: 13, marginTop: 10 }}><b>Total: {dets.length} cancelación(es)</b></p></>}
  </div>);
}
