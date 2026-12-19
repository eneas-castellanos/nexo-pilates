import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import { parInstructor } from "../../datos/tema.js";
import { useModal } from "../../ui/Modal.jsx";
import ModalClase from "./ModalClase.jsx";
import ModalClaseForm from "./ModalClaseForm.jsx";
import { DIAS, MESES, hoyStr, fechaStr, deStr, fmtFecha, claseYaPaso, hm } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import { Seccion, Stat } from "../../ui/Indice.jsx";

const lunesDe = f => { const ini = new Date(f); ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7)); ini.setHours(0, 0, 0, 0); return ini; };

export default function Agenda() {
  const t = useAlmacen();
  const { abrir } = useModal();
  const [modo, setModo] = useState("semana");
  const [base, setBase] = useState(() => new Date());
  const [filtro, setFiltro] = useState({ q: "", tipo: "", inst: "" });
  const abrirClase = id => abrir(<ModalClase claseId={id} />);
  const nuevaClase = fecha => abrir(<ModalClaseForm fecha={fecha} />);
  const irDia = fs => { setBase(deStr(fs)); setModo("dia"); };

  const pasaFiltro = c => {
    if (filtro.inst && c.profesor_id !== filtro.inst) return false;
    if (filtro.tipo && c.tipo_id !== filtro.tipo) return false;
    if (filtro.q) { const s = filtro.q.toLowerCase(); if (!q.nombreTipo(t, c).toLowerCase().includes(s) && !q.nombreInstructor(t, c).toLowerCase().includes(s) && !q.nombreCategoria(t, c).toLowerCase().includes(s)) return false; }
    return true;
  };
  const clasesDe = fs => t.clases.filter(c => c.fecha === fs && pasaFiltro(c)).sort((x, y) => x.hora.localeCompare(y.hora));

  function mover(dir) {
    const f = new Date(base);
    if (modo === "dia") f.setDate(f.getDate() + dir);
    if (modo === "semana" || modo === "ocupacion") f.setDate(f.getDate() + 7 * dir);
    if (modo === "mes") f.setMonth(f.getMonth() + dir);
    if (modo === "anio") f.setFullYear(f.getFullYear() + dir);
    setBase(f);
  }
  let titulo = "";
  const ini = lunesDe(base), fin = new Date(ini.getTime() + 6 * 864e5);
  if (modo === "dia") titulo = `${DIAS[base.getDay()]} ${base.getDate()} de ${MESES[base.getMonth()]} ${base.getFullYear()}`;
  if (modo === "semana") titulo = `${ini.getDate()} ${MESES[ini.getMonth()].slice(0, 3)} — ${fin.getDate()} ${MESES[fin.getMonth()].slice(0, 3)} ${ini.getFullYear()}`;
  if (modo === "mes") titulo = `${MESES[base.getMonth()]} ${base.getFullYear()}`;
  if (modo === "anio") titulo = String(base.getFullYear());
  if (modo === "ocupacion") titulo = `Ocupación · ${ini.getDate()} ${MESES[ini.getMonth()].slice(0, 3)} — ${fin.getDate()} ${MESES[fin.getMonth()].slice(0, 3)}`;

  const tiposUsados = [...new Set(t.clases.map(c => c.tipo_id))].map(id => q.tipoClase(t, id)).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const hayFiltro = filtro.q || filtro.tipo || filtro.inst;

  return (
    <>
      <h1 className="page-title">Agenda</h1><div className="page-sub">Haz clic en una clase para pasar lista · el color identifica al instructor</div>
      <div className="semana-nav">
        <div className="mini-tabs" style={{ margin: 0 }}>{[["dia", "Día"], ["semana", "Semana"], ["mes", "Mes"], ["anio", "Año"], ["ocupacion", "Ocupación"]].map(([v, tx]) => <button key={v} className={modo === v ? "activo" : ""} onClick={() => setModo(v)}>{tx}</button>)}</div>
        <button className="btn sec mini" onClick={() => mover(-1)} aria-label="Anterior"><Icono n="derecha" t={14} style={{ transform: "rotate(180deg)" }} /></button><h2>{titulo}</h2><button className="btn sec mini" onClick={() => mover(1)} aria-label="Siguiente"><Icono n="derecha" t={14} /></button>
        <button className="btn sec mini" onClick={() => setBase(new Date())}>Hoy</button>
        <div className="esp" style={{ flex: 1 }} /><button className="btn" onClick={() => nuevaClase(fechaStr(base))}>+ Nueva clase</button>
      </div>
      <div className="toolbar" style={{ marginBottom: 10 }}>
        <input type="search" aria-label="Buscar clase o instructor" placeholder="Buscar clase o instructor…" value={filtro.q} style={{ maxWidth: 220 }} onChange={e => setFiltro({ ...filtro, q: e.target.value })} />
        <select aria-label="Filtrar por tipo de clase" style={{ maxWidth: 170 }} value={filtro.tipo} onChange={e => setFiltro({ ...filtro, tipo: e.target.value })}><option value="">Todos los tipos</option>{tiposUsados.map(x => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>
        <select aria-label="Filtrar por instructor" style={{ maxWidth: 190 }} value={filtro.inst} onChange={e => setFiltro({ ...filtro, inst: e.target.value })}><option value="">Todos los instructores</option>{t.profesores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select>
        {hayFiltro && <button className="btn sec mini" onClick={() => setFiltro({ q: "", tipo: "", inst: "" })}>Limpiar</button>}
      </div>
      <div className="leyenda">
        {t.profesores.map(p => <span key={p.id} className="chip" style={parInstructor(p.color || "#6E6159")}>{p.nombre}</span>)}
        <span className="chip gris"><Icono n="palomita" /> instructor registrado</span><span className="chip ambar"><Icono n="reloj" /> pasar lista</span><span className="chip rojo"><Icono n="urgente" /> llena</span><span className="chip azul">+N esp. = lista de espera</span>
      </div>
      {modo === "dia" && <Dia t={t} clases={clasesDe(fechaStr(base))} abrirClase={abrirClase} />}
      {modo === "semana" && <Semana t={t} ini={ini} clasesDe={clasesDe} abrirClase={abrirClase} nuevaClase={nuevaClase} irDia={irDia} />}
      {modo === "mes" && <Mes t={t} base={base} clasesDe={clasesDe} nuevaClase={nuevaClase} irDia={irDia} />}
      {modo === "anio" && <Anio t={t} base={base} irMes={(a, m) => { setBase(new Date(a, m, 1)); setModo("mes"); }} />}
      {modo === "ocupacion" && <Ocupacion t={t} ini={ini} pasaFiltro={pasaFiltro} abrirClase={abrirClase} />}
    </>
  );
}

function TarjetaClase({ t, c, onClick }) {
  const res = q.activos(t, c.id), esp = q.esperaDe(t, c.id).length;
  const paso = claseYaPaso(c), pend = paso && q.reservasDe(t, c.id).some(r => r.estado === "reservada");
  const col = q.colorInst(t, c), llena = res.length >= c.capacidad;
  const instFlag = c.instructor_checkin ? <Icono n="palomita" t={13} /> : (q.estadoInstructor(t, c) === "alerta" ? <Icono n="urgente" t={13} /> : null);
  return (
    // ES UN BOTÓN, NO UNA TARJETA QUE RESPONDE AL RATÓN.
    // El rótulo en prosa existe porque lo que se ve es telegráfico —«08:00», «5/10 ·
    // quedan 5»— y leído en voz alta, fuera de la cuadrícula que le da sentido, no
    // dice de qué clase se trata. Los iconos de bandera no se nombran: lo que
    // significan ya va escrito en el rótulo.
    <button type="button" className={"clase-card" + (llena ? " llena" : "") + (paso ? " pasada" : "") + (pend ? " pendiente" : "")} style={{ borderLeftColor: col, background: `linear-gradient(90deg,${col}80 0%,${col}33 55%,${col}0f 100%)` }} onClick={onClick}
      aria-label={`${hm(c.hora)} ${q.nombreTipo(t, c)}, ${q.nombreInstructor(t, c) || "sin instructor"}, ${res.length} de ${c.capacidad} lugares${llena ? ", llena" : ""}${esp ? `, ${esp} en lista de espera` : ""}${pend ? ", falta pasar lista" : ""}`}>
      <div className="hora">{hm(c.hora)} {instFlag} {pend && <Icono n="reloj" t={13} />} {llena && <Icono n="urgente" t={13} />}</div>{q.nombreTipo(t, c)}
      <div className="cupo"><b>{res.length}/{c.capacidad}</b> · {llena ? "llena" : "quedan " + (c.capacidad - res.length)}{esp ? " +" + esp + " esp." : ""}</div>
      <div className="cupo">{q.nombreInstructor(t, c)}</div>
    </button>
  );
}

function Dia({ t, clases, abrirClase }) {
  return (
    <div className="card">
      {!clases.length && <div className="vacio">Sin clases este día</div>}
      {clases.map(c => { const res = q.activos(t, c.id), col = q.colorInst(t, c), llena = res.length >= c.capacidad; const pend = claseYaPaso(c) && q.reservasDe(t, c.id).some(r => r.estado === "reservada"); return (
        <button type="button" key={c.id} className="alerta-item" style={{ cursor: "pointer", background: `linear-gradient(90deg,${col}59 0%,${col}1f 45%,transparent 100%)`, borderRadius: 10, borderLeft: `5px solid ${col}`, paddingLeft: 12, marginBottom: 6, borderBottom: "none" }} onClick={() => abrirClase(c.id)}>
          <div className="alerta-ico" style={{ background: "#ffffffcc", color: col, fontWeight: 800, fontSize: 13 }}>{hm(c.hora)}</div>
          <div className="txt"><b>{q.nombreTipo(t, c)} {pend ? "⏳" : ""}</b><span style={{ color: col, fontWeight: 700, filter: "brightness(.75)" }}>{q.nombreInstructor(t, c) || "Sin instructor"}</span> <span>· {res.length}/{c.capacidad} reservados</span></div>
          <span className={"chip " + (llena ? "rojo" : "ok")}>{llena ? "Llena" : (c.capacidad - res.length) + " lugares"}</span>
        </button>); })}
    </div>
  );
}

function Semana({ t, ini, clasesDe, abrirClase, nuevaClase, irDia }) {
  const hoy = hoyStr();
  return (
    <div className="agenda">
      {[...Array(7)].map((_, i) => { const d = new Date(ini.getTime() + i * 864e5), fs = fechaStr(d); return (
        <div key={fs} className={"dia" + (fs === hoy ? " hoy" : "")}>
          {/* El encabezado se queda de encabezado y lo clicable es el botón de dentro:
              un encabezado con `onClick` es las dos cosas a medias —no se alcanza con Tab
              deja de ser un sitio al que saltar—. `.dia h3 b` sigue aplicando porque
              el número sigue colgando del mismo encabezado. */}
          <h3><button type="button" className="dia-ir" onClick={() => irDia(fs)}
            aria-label={`Ver el ${DIAS[d.getDay()]} ${d.getDate()} día por día`}>{DIAS[d.getDay()]}<b>{d.getDate()}</b></button></h3>
          {clasesDe(fs).map(c => <TarjetaClase key={c.id} t={t} c={c} onClick={() => abrirClase(c.id)} />)}
          <button className="btn ghost mini" style={{ width: "100%", fontSize: 11.5, color: "var(--gris)" }} onClick={() => nuevaClase(fs)}>+ clase</button>
        </div>); })}
    </div>
  );
}

function Mes({ t, base, clasesDe, nuevaClase, irDia }) {
  const a = base.getFullYear(), m = base.getMonth(), hoy = hoyStr();
  const ini = lunesDe(new Date(a, m, 1));
  const celdas = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(ini.getTime() + i * 864e5), fs = fechaStr(d);
    if (i === 35 && d.getMonth() !== m) break;
    const clases = clasesDe(fs);
    celdas.push(
      // La celda NO declara `role`: sigue siendo el atajo cómodo del ratón y del
      // dedo —tocar el día entero—, y por eso tampoco se anuncia como un control.
      // Lo que el teclado alcanza son los dos botones de dentro, que es también lo
      // que evita el botón dentro de un botón: anidarlos deja a los lectores de
      // pantalla sin saber cuál de los dos se está activando.
      <div key={fs} className={"cal-celda" + (d.getMonth() !== m ? " fuera" : "") + (fs === hoy ? " hoy" : "")} onClick={() => irDia(fs)}>
        <button type="button" className="cal-add" title="Nueva clase este día" aria-label={"Nueva clase el " + fmtFecha(fs)} onClick={e => { e.stopPropagation(); nuevaClase(fs); }}>＋</button>
        <button type="button" className="cal-num" aria-label={"Ver el " + fmtFecha(fs) + " día por día"} onClick={e => { e.stopPropagation(); irDia(fs); }}>{d.getDate()}</button>
        {clases.slice(0, 3).map(c => <span key={c.id} className="pill" style={{ background: q.colorInst(t, c) }}>{hm(c.hora)} {q.nombreTipo(t, c)}</span>)}
        {clases.length > 3 && <span className="pill mas">+{clases.length - 3} más</span>}
      </div>);
  }
  return <div className="cal-mes"><div className="cal-head">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map(d => <span key={d}>{d}</span>)}</div><div className="cal-grid">{celdas}</div></div>;
}

function Anio({ t, base, irMes }) {
  const a = base.getFullYear(), actualPref = hoyStr().slice(0, 7);
  return (
    <div className="grid grid-4">
      {[...Array(12)].map((_, m) => {
        const pref = a + "-" + String(m + 1).padStart(2, "0");
        const clases = t.clases.filter(c => c.fecha.slice(0, 7) === pref);
        const ids = new Set(clases.map(c => c.id));
        let res = 0, asis = 0; t.reservas.forEach(r => { if (ids.has(r.clase_id)) { if (r.estado !== "cancelada") res++; if (r.estado === "asistio") asis++; } });
        return (<Stat key={m} n={m + 1} tono={pref === actualPref ? "ok" : undefined} onClick={() => irMes(a, m)} title={"Ver " + MESES[m] + " mes por mes"}
          num={clases.length} lbl={MESES[m] + " — clases"} sub={res + " reservas · " + asis + " asistencias"} />);
      })}
    </div>
  );
}

function Ocupacion({ t, ini, pasaFiltro, abrirClase }) {
  const dias = [...Array(7)].map((_, i) => fechaStr(new Date(ini.getTime() + i * 864e5)));
  const clases = t.clases.filter(c => dias.includes(c.fecha) && pasaFiltro(c)).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const datos = clases.map(c => { const n = q.activos(t, c.id).length; return { c, n, pct: c.capacidad ? Math.round(n / c.capacidad * 100) : 0 }; });
  if (!datos.length) return <div className="card"><div className="vacio">Sin clases esta semana (revisa los filtros)</div></div>;
  const vacias = datos.filter(x => x.n === 0), llenas = datos.filter(x => x.n >= x.c.capacidad), parciales = datos.filter(x => x.n > 0 && x.n < x.c.capacidad);
  const prom = Math.round(datos.reduce((s, x) => s + x.pct, 0) / datos.length), totAl = datos.reduce((s, x) => s + x.n, 0);
  const colorDe = x => x.n === 0 ? "var(--linea-fuerte)" : x.pct >= 100 ? "var(--ok)" : x.pct >= 50 ? "#7D8A5A" : "var(--ambar)";
  const buckets = [["Vacías (0)", x => x.n === 0], ["1–49%", x => x.n > 0 && x.pct < 50], ["50–99%", x => x.pct >= 50 && x.pct < 100], ["Llenas (100%)", x => x.pct >= 100]];
  const maxB = Math.max(...buckets.map(([, fn]) => datos.filter(fn).length), 1);
  const vaciasProx = vacias.filter(x => !claseYaPaso(x.c));
  const conSep = datos.map((x, i) => ({ ...x, nuevoDia: i === 0 || datos[i - 1].c.fecha !== x.c.fecha }));
  return (<>
    <div className="grid grid-4" style={{ marginBottom: 16 }}>
      <Stat n={1} num={datos.length} lbl="Clases en la semana" />
      <Stat n={2} tono={vacias.length ? "warn" : "ok"} num={vacias.length} lbl="Vacías (0 alumnos)" />
      <Stat n={3} tono="amber" num={parciales.length} lbl="Llenándose" />
      <Stat n={4} tono="ok" num={llenas.length} lbl="Llenas" />
      <Stat n={5} num={prom + "%"} lbl="Ocupación promedio" />
      <Stat n={6} num={totAl} lbl="Alumnos inscritos" />
    </div>
    <div className="card"><Seccion n={1} nivel={3} ico="reportes">Ocupación por clase</Seccion>
      <div className="chart-oc">{conSep.map(x => { return (
        <button type="button" key={x.c.id} className={"bar-oc" + (x.nuevoDia ? " sep" : "")} onClick={() => abrirClase(x.c.id)} title={`${q.nombreTipo(t, x.c)} · ${x.n}/${x.c.capacidad} (${x.pct}%)`}
          aria-label={`${DIAS[deStr(x.c.fecha).getDay()]} ${hm(x.c.hora)}, ${q.nombreTipo(t, x.c)}: ${x.n} de ${x.c.capacidad} lugares, ${x.pct}% de ocupación`}>
          <span className="bar-num">{x.n}</span>
          <div className="bar-col"><div className="bar-fill" style={{ height: Math.max(x.pct, 3) + "%", background: colorDe(x) }} /></div>
          <span className="bar-lbl">{DIAS[deStr(x.c.fecha).getDay()]}<br />{hm(x.c.hora)}</span></button>); })}</div>
      <div className="leyenda" style={{ marginTop: 10 }}><span className="chip gris">Vacía</span><span className="chip ambar">&lt;50%</span><span className="chip" style={{ color: "var(--ok)", background: "var(--ok-bg)" }}>50–99%</span><span className="chip ok">Llena</span> <span style={{ fontSize: 12, color: "var(--gris)" }}>· toca una barra para abrir la clase</span></div></div>
    <div className="card"><Seccion n={2} nivel={3} ico="sube">Distribución de llenado</Seccion><table><tbody>
      {buckets.map(([lbl, fn]) => { const n = datos.filter(fn).length; return <tr key={lbl}><td style={{ width: 120 }}><b>{lbl}</b></td><td><div className="barra" style={{ maxWidth: 420 }}><i style={{ width: Math.round(n / maxB * 100) + "%" }} /></div></td><td style={{ width: 90 }}>{n} clase(s)</td></tr>; })}
    </tbody></table></div>
    {vaciasProx.length > 0 && <div className="card"><Seccion n={3} nivel={3} ico="vacio">Clases vacías próximas — promuévelas o ajústalas</Seccion>
      {vaciasProx.slice(0, 8).map(x => <button type="button" key={x.c.id} className="alerta-item" style={{ cursor: "pointer" }} onClick={() => abrirClase(x.c.id)}><div className="alerta-ico" style={{ background: "var(--arena)" }}><Icono n="vacio" t={15} /></div>
        <div className="txt"><b>{q.nombreTipo(t, x.c)}</b><span>{fmtFecha(x.c.fecha)} {hm(x.c.hora)} · {q.nombreInstructor(t, x.c)} · 0/{x.c.capacidad}</span></div><span className="chip gris">Sin alumnos</span></button>)}</div>}
  </>);
}
