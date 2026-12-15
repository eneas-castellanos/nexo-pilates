import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { descargar } from "../../datos/archivos.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import Avatar from "../../ui/Avatar.jsx";
import Credencial, { imprimirCredencial, guardarCredencial } from "../../ui/Credencial.jsx";
import ModalInvitar from "../../ui/ModalInvitar.jsx";
import MapaCuerpo, { ListaZonas } from "../../ui/MapaCuerpo.jsx";
import ModalCliente from "./ModalCliente.jsx";
import ModalVenta from "./ModalVenta.jsx";
import { ModalPago, ModalCompra, ModalDatosAlta } from "./ModalesCompra.jsx";
import { fmtFecha, fmtDinero, fmtTs, esCumple, hm, waLink } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

const CHIPS = { prereg: <span className="chip azul">Pre-registro</span>, reservada: <span className="chip ok">Confirmada</span>, asistio: <span className="chip ok">Asistió</span>, falta: <span className="chip rojo">Faltó</span>, cancelada: <span className="chip gris">Cancelada</span> };
const p13 = { color: "var(--gris)", fontSize: 13 };

/**
 * Perfil del alumno: datos, historia clínica, paquetes, historial de clases.
 * `pestana` permite abrirlo directo en una sección: el alta de un alumno nuevo
 * cae en «Credencial», que es lo que hay que entregarle en ese momento.
 */
export default function ModalPerfil({ clienteId, pestana = "perfil" }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  const [tab, setTab] = useState(pestana);
  const [filtro, setFiltro] = useState("todas");
  const c = q.cliente(t, clienteId);
  if (!c) return <><h3>Alumno no encontrado</h3><div className="pie"><button className="btn sec" onClick={cerrar}>Cerrar</button></div></>;
  const cl = q.clinicoDe(t, clienteId), al = q.alertaSaludDe(t, clienteId);
  const compras = q.comprasDe(t, clienteId).sort((a, b) => (b.fecha_compra || "").localeCompare(a.fecha_compra || ""));
  const hist = q.historialDe(t, clienteId);
  const nAsis = hist.filter(x => x.r.estado === "asistio").length, nCanc = hist.filter(x => x.r.estado === "cancelada").length, nFaltas = hist.filter(x => x.r.estado === "falta").length;
  const invs = q.invitadosDe(t, clienteId);
  const zonas = q.zonasDe(t, clienteId);
  // Una alumna puede tener marcado el mapa sin nada escrito, así que el
  // recuadro clínico también aparece por las zonas.
  const hayClinico = !!zonas.length || !!(cl && (cl.tipo_sangre || cl.alergias || cl.lesiones || cl.operaciones || cl.permiso_path));
  const fila = ({ cl: k, r }, conInst) => (
    <div className="alerta-item" key={r.id}><div className="txt"><b>{q.nombreTipo(t, k)}</b><span>{fmtFecha(k.fecha)} {hm(k.hora)}{conInst && q.nombreInstructor(t, k) ? " · " + q.nombreInstructor(t, k) : ""}{r.estado === "cancelada" ? " · canceló el " + fmtTs(r.cancelada_ts) + (r.cancelada_por ? " (" + r.cancelada_por + ")" : "") : ""}</span></div>{CHIPS[r.estado]}</div>);

  function congelar(co, disp) {
    const dias = parseInt(prompt("¿Cuántos días congelar? (disponibles: " + disp + ")\nLa vigencia del paquete se extiende esos días."));
    if (!dias || dias < 1) return;
    ejecutar(api.congelarCompra, co.id, dias);
  }

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}><Avatar persona={c} px={52} /><div>
        <h3 style={{ marginBottom: 2 }}>{c.nombre}</h3>
        <p style={p13}>{c.telefono || "Sin teléfono"} · {c.email || "Sin email"}</p>
        <p style={p13}>Código de acceso: <b>{c.codigo || "—"}</b> <button className="btn mini sec" onClick={() => abrir(<ModalDatosAlta clienteId={clienteId} />)}><Icono n="correo" /> Enviar datos de alta</button>
          {" "}<button className="btn mini sec" onClick={() => abrir(<ModalInvitar persona={{ rol: "alumno", nombre: c.nombre, email: c.email, telefono: c.telefono, cliente_id: c.id }} />)}><Icono n="candado" /> Invitar al portal</button></p>
        <p style={p13}>{c.fecha_nac ? <><Icono n="cumple" t={13} /> {fmtFecha(c.fecha_nac) + " " + c.fecha_nac.slice(0, 4)}</> : ""}{esCumple(c.fecha_nac) && <> · <b style={{ color: "var(--terra)" }}>¡Hoy es su cumpleaños!</b></>}</p>
        {(c.emer_nombre || c.emer_tel) && <p style={p13}><Icono n="emergencia" /> Emergencia: <b>{c.emer_nombre || ""}</b> {c.emer_tel || ""}</p>}
        {(c.lugar_nac || c.curp || c.rfc || c.cp || c.requiere_factura) && <p style={p13}>{c.lugar_nac ? c.lugar_nac : ""}{c.cp ? " · CP " + c.cp : ""}{c.curp && <> · CURP: <b>{c.curp}</b></>}{c.rfc && <> · RFC: <b>{c.rfc}</b></>}{c.requiere_factura && <> · <span className="chip azul"><Icono n="ticket" /> Requiere factura</span></>}</p>}
      </div></div>
      <div className="mini-tabs" style={{ marginTop: 4 }}><button type="button" className={tab === "perfil" ? "activo" : ""} onClick={() => setTab("perfil")}><Icono n="lista" /> Perfil y agenda</button>
        <button type="button" className={tab === "hist" ? "activo" : ""} onClick={() => setTab("hist")}><Icono n="agenda" /> Tomadas / Canceladas</button>
        <button type="button" className={tab === "cred" ? "activo" : ""} onClick={() => setTab("cred")}><Icono n="credencial" /> Credencial</button></div>

      {tab === "perfil" && <div>
        {c.notas && <p style={{ fontSize: 13, background: "var(--arena)", padding: "8px 10px", borderRadius: 8, marginBottom: 10 }}><Icono n="nota" /> {c.notas}</p>}
        {hayClinico && <div style={{ fontSize: 13, background: "var(--azul-bg)", padding: "10px 12px", borderRadius: 10, marginBottom: 10 }}>
          <b><Icono n="clinico" /> Historia clínica</b>{cl?.tipo_sangre && <span className="chip rojo" style={{ marginLeft: 8 }}><Icono n="sangre" /> {cl.tipo_sangre}</span>}
          {cl?.alergias && <div style={{ marginTop: 4 }}><b><Icono n="alerta" /> Alergias:</b> {cl.alergias}</div>}
          {cl?.lesiones && <div style={{ marginTop: 4 }}><b>Lesiones actuales:</b> {cl.lesiones}</div>}
          {cl?.operaciones && <div style={{ marginTop: 4 }}><b>Operaciones:</b> {cl.operaciones}</div>}
          {!!zonas.length && <div className="zonas-ficha">
            <MapaCuerpo zonas={zonas} alto={210} />
            <ListaZonas zonas={zonas} />
          </div>}
          <div style={{ marginTop: 6 }}>{cl?.permiso_path ? <><span className="chip ok"><Icono n="archivo" /> Permiso médico: {cl.permiso_nombre} ({fmtFecha(cl.permiso_fecha)})</span> <button className="btn mini sec" onClick={() => descargar(cl.permiso_path, cl.permiso_nombre)}>Descargar</button></> : <span className="chip ambar">Sin permiso médico adjunto</span>}</div>
        </div>}
        {al && al.tiene_restriccion && <p className="chip ambar" style={{ marginBottom: 10 }}><Icono n="alerta" /> Bandera para instructores: {al.nota_breve || "restricción física"}</p>}
        {nFaltas >= 3 && <p className="chip rojo" style={{ marginBottom: 10 }}><Icono n="urgente" /> {nFaltas} faltas acumuladas</p>}
        {invs.length > 0 && <p style={{ fontSize: 13, marginBottom: 10 }}><Icono n="invitados" /> Invitados: {invs.map(i => <span key={i.id} className="chip azul" style={{ marginRight: 4 }}>{i.nombre} · {q.clasesDeInvitado(t, i.id)} clase(s)</span>)}</p>}
        <div className="seccion-titulo">Paquetes</div>
        {!compras.length && <div className="vacio">Sin paquetes comprados. Véndele uno para que pueda reservar clases.</div>}
        {compras.slice(0, 5).map(co => {
          const saldo = q.saldoDe(t, co), pend = q.esPendiente(co), vig = q.esVigenteCompra(co);
          const congU = q.diasCongelados(co), congD = (co.congelamiento_dias || 0) - congU;
          return (<div className="alerta-item" key={co.id}><div className="txt"><b>{co.nombre_paquete} {pend ? <span className="chip azul"><Icono n="reloj" /> Pendiente — activa al 1er uso</span> : vig ? <span className="chip ok">Vigente</span> : <span className="chip gris">Terminado</span>}{saldo > 0 && <> <span className="chip rojo">Debe {fmtDinero(saldo)}</span></>}</b>
            <span>{co.clases_total >= 999 ? "Ilimitado" : co.clases_usadas + "/" + co.clases_total + (q.usaCreditos(t) ? " créditos usados" : " usadas")} · {pend ? "vigencia de " + (co.vigencia_dias || 30) + " días desde su primer uso" : "vence " + fmtFecha(co.fecha_vence)}{co.congelamiento_dias ? ` · congelado ${congU}/${co.congelamiento_dias} días congelados` : ""}</span></div>
            <div className="acciones">{vig && !pend && congD > 0 && <button className="btn mini sec" onClick={() => congelar(co, congD)}><Icono n="congelar" /> Congelar</button>}
              {saldo > 0 && <button className="btn mini" onClick={() => abrir(<ModalPago compraId={co.id} volver={<ModalPerfil clienteId={clienteId} />} />)}>Cobrar</button>}
              <button aria-label="Editar paquete" className="btn mini ghost" title="Editar paquete" onClick={() => abrir(<ModalCompra compraId={co.id} />)}><Icono n="editar" t={15} /></button></div></div>);
        })}
        <div className="seccion-titulo" style={{ marginTop: 12 }}>Últimas clases</div>
        {!hist.length && <div className="vacio">Sin historial</div>}
        {hist.slice(0, 8).map(x => fila(x, false))}
      </div>}

      {tab === "cred" && <div>
        <p style={{ ...p13, marginBottom: 12 }}>Recepción escanea este código al llegar la alumna y su asistencia queda con la hora exacta. Si no hay cámara, basta con teclear el código <b>{c.codigo}</b>.</p>
        <Credencial cliente={c} px={168} />
        <div className="pie" style={{ marginTop: 14 }}>
          <button className="btn sec" onClick={() => ejecutar(api.rotarCredencial, c.id)}>Generar una nueva</button>
          {c.telefono && <a className="btn sec" href={waLink(c.telefono, `Hola ${c.nombre}, tu código de alumna en Nexo Pilates es ${c.codigo}. Muéstralo al llegar al estudio.`)} target="_blank" rel="noreferrer">Enviar código por WhatsApp</a>}
          <button className="btn sec" onClick={() => guardarCredencial(c)}>Guardar imagen</button>
          <button className="btn" onClick={() => imprimirCredencial(c)}>Imprimir</button>
        </div>
        <p style={{ ...p13, marginTop: 10 }}>Al generar una credencial nueva, la anterior deja de funcionar: sirve si la alumna perdió la impresa o alguien más se quedó con ella.</p>
      </div>}

      {tab === "hist" && <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 12 }}>
          <div className="stat ok"><div className="num">{nAsis}</div><div className="lbl">Tomadas</div></div>
          <div className="stat"><div className="num">{nCanc}</div><div className="lbl">Canceladas</div></div>
          <div className={"stat " + (nFaltas ? "warn" : "ok")}><div className="num">{nFaltas}</div><div className="lbl">Faltas</div></div>
        </div>
        <div className="mini-tabs" style={{ marginBottom: 10 }}>{[["todas", "Todas"], ["asistio", "Tomadas"], ["cancelada", "Canceladas"], ["falta", "Faltas"]].map(([v, tx]) => <button key={v} type="button" className={filtro === v ? "activo" : ""} onClick={() => setFiltro(v)}>{tx}</button>)}</div>
        {!hist.length && <div className="vacio">Sin historial de clases</div>}
        {hist.filter(x => filtro === "todas" || x.r.estado === filtro).map(x => fila(x, true))}
      </div>}

      <div className="pie"><button className="btn ghost" onClick={() => abrir(<ModalCliente clienteId={clienteId} />)}><Icono n="editar" /> Editar datos</button><div style={{ flex: 1 }} />
        <button className="btn sec" onClick={() => abrir(<ModalVenta clienteId={clienteId} />)}>Vender paquete</button><button className="btn sec" onClick={cerrar}>Cerrar</button></div>
    </>
  );
}
