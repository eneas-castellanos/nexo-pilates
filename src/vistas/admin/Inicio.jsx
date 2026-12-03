import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import Avatar from "../../ui/Avatar.jsx";
import Icono from "../../ui/Icono.jsx";
import ModalClase from "./ModalClase.jsx";
import { DIAS, MESES, hoyStr, fmtFecha, fmtDinero, esCumple, primerNombre, waLink, sumarDias, deStr, hm } from "../../utiles.js";

const Wa = ({ tel, texto, children = "WhatsApp", sec }) => tel ? <a className={"btn mini" + (sec ? " sec" : "")} target="_blank" rel="noreferrer" href={waLink(tel, texto)}>{children}</a> : null;
const Item = ({ ico, tono, titulo, sub, children, onClick }) => (
  <div className="alerta-item" style={onClick ? { cursor: "pointer" } : undefined} onClick={onClick}>
    <div className={"alerta-ico " + tono}><Icono n={ico} t={19} /></div>
    <div className="txt"><b>{titulo}</b><span>{sub}</span></div>
    {children}
  </div>
);

export default function Inicio({ alertas: a, irA }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir } = useModal();
  const hoy = hoyStr();
  const abrirClase = id => abrir(<ModalClase claseId={id} />);
  const verCliente = id => irA("clientes", { clienteId: id });
  const abrirVenta = id => irA("clientes", { clienteId: id, venta: true });

  const clasesHoy = t.clases.filter(c => c.fecha === hoy).sort((x, y) => x.hora.localeCompare(y.hora));
  const reinc = Object.entries(a.reincidentes).filter(([, n]) => n >= 3).sort((x, y) => y[1] - x[1]);
  const p = q.datosPyL(t, hoy.slice(0, 7));
  const activos = t.clientes.filter(c => q.compraActiva(t, c.id)).length;
  const cfg = q.config(t);

  // Comunicaciones de hoy
  const cumples = t.clientes.filter(c => esCumple(c.fecha_nac));
  const bienvenidas = t.compras.filter(co => co.fecha_inicio === hoy).map(co => ({ co, cl: q.cliente(t, co.cliente_id) })).filter(x => x.cl);
  const lim15 = sumarDias(hoy, -15);
  const perdidos = t.clientes.filter(c => {
    if (q.compraActiva(t, c.id)) return false;
    const suyas = q.comprasDe(t, c.id).filter(x => x.fecha_vence);
    if (!suyas.length) return false;
    const ult = suyas.map(x => x.fecha_vence).sort().pop();
    return ult >= lim15 && ult < hoy;
  });

  return (
    <>
      <div className="page-title">Hola</div>
      <div className="page-sub">{DIAS[new Date().getDay()]} {new Date().getDate()} de {MESES[new Date().getMonth()]} — resumen del estudio</div>
      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className={"stat " + (a.faltasRecientes.length ? "warn" : "ok")}><div className="num">{a.faltasRecientes.length}</div><div className="lbl">Faltas últimos 7 días</div></div>
        <div className={"stat " + (a.porMarcar.length ? "amber" : "ok")}><div className="num">{a.porMarcar.length}</div><div className="lbl">Asistencias por marcar</div></div>
        <div className="stat"><div className="num">{clasesHoy.length}</div><div className="lbl">Clases hoy</div></div>
        <div className={"stat " + (a.pagosPend.length ? "amber" : "ok")}><div className="num">{fmtDinero(a.pagosPend.reduce((s, x) => s + x.saldo, 0))}</div><div className="lbl">Por cobrar</div></div>
      </div>
      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className="stat ok"><div className="num">{fmtDinero(p.ingresos)}</div><div className="lbl">Ingresos del mes</div></div>
        <div className="stat"><div className="num">{fmtDinero(p.totE + p.cogs)}</div><div className="lbl">Egresos + costos</div></div>
        <div className={"stat " + (p.utilidad >= 0 ? "ok" : "warn")}><div className="num">{p.utilidad < 0 ? "−" : ""}{fmtDinero(Math.abs(p.utilidad))}</div><div className="lbl">Utilidad del mes</div></div>
        <div className="stat"><div className="num">{activos} / {t.clientes.length}</div><div className="lbl">Alumnos con paquete activo</div></div>
      </div>

      <CardNotificaciones t={t} verCliente={verCliente} abrirVenta={abrirVenta} />

      <div className="grid grid-2">
        <div className="card"><div className="seccion-titulo"><Icono n="campana" /> Alertas de inasistencia</div>
          {!a.faltasRecientes.length && !reinc.length && <div className="vacio"><Icono n="palomita" t={22} />Sin faltas recientes</div>}
          {reinc.map(([cid, n]) => { const c = q.cliente(t, cid); return c && (
            <Item key={cid} ico="urgente" tono="rojo" titulo={`${c.nombre} — ${n} faltas acumuladas`} sub={`Reincidente: agendó y no asistió ${n} veces. Considera contactarle.`}>
              <button className="btn mini sec" onClick={() => verCliente(cid)}>Ver</button></Item>); })}
          {a.faltasRecientes.slice(0, 8).map(({ cl, r }) => { const c = q.cliente(t, r.cliente_id); return c && (
            <Item key={r.id} ico="falta" tono="rojo" titulo={`${c.nombre} no asistió`} sub={`${q.nombreTipo(t, cl)} · ${fmtFecha(cl.fecha)} ${hm(cl.hora)}${c.telefono ? " · " + c.telefono : ""}`}>
              <Wa sec tel={c.telefono} texto={`Hola ${c.nombre}, te extrañamos en tu clase de ${q.nombreTipo(t, cl)} en Nexo Pilates. ¿Agendamos tu reposición?`} /></Item>); })}
        </div>

        <div className="card"><div className="seccion-titulo"><Icono n="lista" /> Asistencias por marcar</div>
          {!a.porMarcar.length && <div className="vacio"><Icono n="palomita" t={22} />Todo al día</div>}
          {a.porMarcar.slice(0, 8).map(({ cl, r }) => { const c = q.personaDeReserva(t, r); return c && (
            <Item key={r.id} ico="reloj" tono="ambar" titulo={c.nombre} sub={`${q.nombreTipo(t, cl)} · ${fmtFecha(cl.fecha)} ${hm(cl.hora)}`}>
              <div className="acciones"><button className="btn mini" onClick={() => ejecutar(api.marcar, r.id, "asistio")}>Asistió</button><button className="btn mini peligro" onClick={() => ejecutar(api.marcar, r.id, "falta")}>Faltó</button></div></Item>); })}
        </div>

        <div className="card"><div className="seccion-titulo"><Icono n="reloj" /> Control de clases próximas</div>
          {!a.sinInstructor.length && !a.porConfirmar.length && <div className="vacio"><Icono n="palomita" t={22} />Sin pendientes de check-in ni confirmaciones</div>}
          {a.sinInstructor.map(cl => (
            <Item key={cl.id} ico="instructor" tono="rojo" titulo={`${q.nombreInstructor(t, cl) || "Instructor"} sin check-in`} sub={`${q.nombreTipo(t, cl)} · hoy ${hm(cl.hora)} — debía registrarse ${cfg.min_instructor} min antes`}>
              <button className="btn mini" onClick={() => ejecutar(api.checkInInstructor, cl.id)}>Registrar llegada</button></Item>))}
          {a.porConfirmar.map(({ cl, r }) => { const c2 = q.cliente(t, r.cliente_id); const esp = q.esperaDe(t, cl.id).length; return c2 && (
            <Item key={r.id} ico="reloj" tono="ambar" titulo={`${c2.nombre} no ha confirmado`} sub={`${q.nombreTipo(t, cl)} · ${fmtFecha(cl.fecha)} ${hm(cl.hora)} — venció el límite de ${cfg.min_confirma} min${esp ? " · hay " + esp + " en espera" : ""}`}>
              <div className="acciones"><button className="btn mini" onClick={() => ejecutar(api.confirmarReserva, r.id)}>Confirmar</button>
                <button className="btn mini peligro" onClick={() => ejecutar(api.liberarLugar, r.id)}>Liberar lugar</button></div></Item>); })}
        </div>

        <div className="card"><div className="seccion-titulo"><Icono n="paquetes" /> Paquetes por vencer / agotarse</div>
          {!a.porVencer.length && <div className="vacio"><Icono n="paquetes" t={22} />Ninguno próximo a vencer</div>}
          {a.porVencer.slice(0, 8).map(({ c, restantes }) => { const cl = q.cliente(t, c.cliente_id); return cl && (
            <Item key={c.id} ico="paquetes" tono="ambar" titulo={`${cl.nombre} — ${c.nombre_paquete}`} sub={`${restantes} ${q.unidad(t, restantes)} ${restantes === 1 ? "restante" : "restantes"} · vence ${fmtFecha(c.fecha_vence)}`}>
              <div className="acciones"><Wa sec tel={cl.telefono} texto={`Hola ${cl.nombre}, tu ${c.nombre_paquete} en Nexo vence el ${fmtFecha(c.fecha_vence)} y te quedan ${restantes} ${q.unidad(t, restantes)}. ¿Renovamos para que no pierdas tu ritmo? 🧘`} /><button className="btn mini sec" onClick={() => abrirVenta(c.cliente_id)}>Renovar</button></div></Item>); })}
        </div>

        <div className="card"><div className="seccion-titulo"><Icono n="mensajes" /> Comunicaciones de hoy</div>
          {!cumples.length && !bienvenidas.length && !perdidos.length && <div className="vacio"><Icono n="mensajes" t={22} />Nada pendiente por comunicar hoy</div>}
          {cumples.map(c => <Item key={c.id} ico="cumple" tono="ambar" titulo={`Cumpleaños: ${c.nombre}`} sub="Envíale una felicitación">
            <Wa tel={c.telefono} texto={`¡Feliz cumpleaños, ${primerNombre(c.nombre)}! 🎂🎉 Todo el equipo de Nexo Pilates & Functional Hub te desea un día increíble. ¡Te esperamos en tu clase!`} /></Item>)}
          {bienvenidas.map(({ co, cl }) => <Item key={co.id} ico="saludo" tono="ok" titulo={`Bienvenida: ${cl.nombre}`} sub={`Compró ${co.nombre_paquete} hoy`}>
            <Wa tel={cl.telefono} texto={`¡Bienvenid@ a Nexo, ${primerNombre(cl.nombre)}! 🤍 Gracias por adquirir tu ${co.nombre_paquete}. Tu código de alumno es ${cl.codigo || ""} — con él puedes reservar tus clases. Donde la tensión se convierte en placer 🧘`} /></Item>)}
          {perdidos.map(c => <Item key={c.id} ico="corazon" tono="rojo" titulo={`Recuperar: ${c.nombre}`} sub="Su paquete venció hace poco y no ha renovado">
            <div className="acciones"><Wa tel={c.telefono} texto={`Hola ${primerNombre(c.nombre)}, ¡te extrañamos en Nexo! 🧘 Tu paquete venció hace unos días. ¿Te reservo un lugar esta semana para retomar?`} /><button className="btn mini sec" onClick={() => abrirVenta(c.id)}>Renovar</button></div></Item>)}
        </div>

        <div className="card"><div className="seccion-titulo"><Icono n="agenda" /> Clases de hoy</div>
          {!clasesHoy.length && <div className="vacio"><Icono n="agenda" t={22} />No hay clases programadas hoy</div>}
          {clasesHoy.map(cl => { const res = q.activos(t, cl.id); const llena = res.length >= cl.capacidad; return (
            <Item key={cl.id} ico="clase" tono="ok" titulo={`${hm(cl.hora)} — ${q.nombreTipo(t, cl)}`} sub={`${q.nombreInstructor(t, cl)} · ${res.length}/${cl.capacidad} reservados`} onClick={() => abrirClase(cl.id)}>
              <span className={"chip " + (llena ? "rojo" : "ok")}>{llena ? "Llena" : "Disponible"}</span></Item>); })}
        </div>
      </div>
    </>
  );
}

function CardNotificaciones({ t, verCliente, abrirVenta }) {
  const { cumpleVig, cumpleNoVig, aniversarios } = q.notificacionesMes(t);
  const mesNombre = MESES[new Date().getMonth()];
  const cupCumple = t.cupones.find(cu => cu.solo_cumple && cu.activo);
  const diaHoy = new Date().getDate(), ahoraMs = Date.now();
  const Hoy = () => <span className="chip" style={{ background: "var(--morado-bg)", color: "var(--morado)" }}>¡Hoy!</span>;
  return (
    <div className="card"><div className="seccion-titulo"><Icono n="campana" /> Notificaciones de {mesNombre}</div>
      <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 8 }}><b><Icono n="cumple" t={14} /> Cumpleaños del mes</b> (alumnos vigentes){cupCumple && <> — recuérdales su cupón <span className="chip azul">{cupCumple.codigo}</span></>}</p>
      {!cumpleVig.length && <div className="vacio" style={{ padding: 6 }}>Sin cumpleañeros vigentes este mes</div>}
      {cumpleVig.map(({ c, dia, edad }) => (
        <div className="alerta-item" key={c.id}><div className={"alerta-ico ambar" + (dia === diaHoy ? " hoy-festejo" : "")}><Icono n="cumple" t={19} /></div>
          <div className="txt"><b>{c.nombre} {dia === diaHoy && <Hoy />}</b><span>Cumple el día {dia} · {edad} años</span></div>
          <Wa tel={c.telefono} texto={`¡Feliz cumpleaños, ${primerNombre(c.nombre)}! 🎂 Todo el equipo de Nexo te desea un mes increíble.${cupCumple ? " Este mes tienes tu cupón " + cupCumple.codigo + " con descuento especial de cumpleaños 🎁" : ""}`} /></div>))}
      <p style={{ fontSize: 12, color: "var(--gris)", margin: "12px 0 8px" }}><b><Icono n="fiesta" t={14} /> Aniversarios en Nexo</b> (alumnos vigentes)</p>
      {!aniversarios.length && <div className="vacio" style={{ padding: 6 }}>Sin aniversarios este mes</div>}
      {aniversarios.map(({ c, anios, dia }) => (
        <div className="alerta-item" key={c.id}><div className={"alerta-ico ok" + (dia === diaHoy ? " hoy-festejo" : "")}><Icono n="fiesta" t={19} /></div>
          <div className="txt"><b>{c.nombre} {dia === diaHoy && <Hoy />}</b><span>{anios} año(s) en el estudio (desde el día {dia})</span></div>
          <Wa tel={c.telefono} texto={`¡${primerNombre(c.nombre)}, este mes cumples ${anios} año(s) con nosotros en Nexo! 🎉 Gracias por tu constancia — te esperamos en clase para celebrarlo.`} /></div>))}
      {cumpleNoVig.length > 0 && (<>
        <p style={{ fontSize: 12, color: "var(--rojo)", margin: "12px 0 8px" }}><b><Icono n="dormido" t={14} /> Cumpleañeros NO vigentes</b> — no vienen a clase desde hace más de 60 días: búscalos y hazles una oferta</p>
        <table><thead><tr><th>Alumno</th><th>Cumple</th><th>Última asistencia</th><th></th></tr></thead><tbody>
          {cumpleNoVig.map(({ c, dia, edad, ultima }) => { const diasSin = ultima ? Math.floor((ahoraMs - deStr(ultima).getTime()) / 864e5) : null; return (
            <tr key={c.id}><td><Avatar persona={c} px={26} /> <b>{c.nombre}</b></td><td>Día {dia} ({edad} años)</td>
              <td>{ultima ? fmtFecha(ultima) + " · hace " + diasSin + " días" : <span className="chip gris">Nunca asistió</span>}</td>
              <td><div className="acciones"><Wa tel={c.telefono} texto={`¡Hola ${primerNombre(c.nombre)}! 🎂 En Nexo sabemos que este mes es tu cumpleaños y queremos celebrarte: tenemos una oferta especial para que regreses a clase${cupCumple ? " con tu cupón " + cupCumple.codigo : ""}. ¿Te reservo un lugar esta semana? 🧘`}>WhatsApp oferta</Wa>
                <button className="btn mini sec" onClick={() => abrirVenta(c.id)}>Vender paquete</button><button className="btn mini ghost" onClick={() => verCliente(c.id)}>Ver</button></div></td></tr>); })}
        </tbody></table></>)}
    </div>
  );
}
