import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { useToast } from "../../ui/Toast.jsx";
import ModalPerfil from "./ModalPerfil.jsx";
import { fmtDinero, METODOS, waLink, primerNombre } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Registrar pago a un paquete con saldo. `volver` = modal a reabrir al terminar (opcional). */
export function ModalPago({ compraId, volver }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir, cerrar } = useModal();
  const co = almacenCompra(t, compraId); const c = co && q.cliente(t, co.cliente_id);
  const saldo = co ? q.saldoDe(t, co) : 0;
  const [monto, setMonto] = useState(saldo); const [metodo, setMetodo] = useState(METODOS[0]);
  if (!co) return null;
  async function registrar() { const r = await ejecutar(api.registrarPago, compraId, monto, metodo); if (r.ok) { if (volver) abrir(volver); else cerrar(); } }
  return (<>
    <h3>Registrar pago — {c ? c.nombre : ""}</h3>
    <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 12 }}>{co.nombre_paquete} · saldo pendiente: <b style={{ color: "var(--rojo)" }}>{fmtDinero(saldo)}</b></p>
    <div className="fila"><div><label htmlFor="modale-monto">Monto</label><input id="modale-monto" type="number" min={1} value={monto} onChange={e => setMonto(e.target.value)} /></div>
      <div><label htmlFor="modale-metodo">Método</label><select id="modale-metodo" value={metodo} onChange={e => setMetodo(e.target.value)}>{METODOS.map(m => <option key={m}>{m}</option>)}</select></div></div>
    <div className="pie">{c && c.telefono && <><a className="btn sec" target="_blank" rel="noreferrer" href={waLink(c.telefono, `Hola ${c.nombre}, te recordamos que tienes un saldo pendiente de $${saldo} por tu ${co.nombre_paquete} en Nexo Pilates. ¡Gracias!`)}>Recordar por WhatsApp</a><div style={{ flex: 1 }} /></>}
      <button className="btn sec" onClick={() => (volver ? abrir(volver) : cerrar())}>Cancelar</button><button className="btn" onClick={registrar}>Registrar</button></div>
  </>);
}

/** Editar / eliminar un paquete vendido. */
export function ModalCompra({ compraId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  const co = almacenCompra(t, compraId); const c = co && q.cliente(t, co.cliente_id);
  const [f, setF] = useState(() => ({ fecha_inicio: co?.fecha_inicio || "", fecha_vence: co?.fecha_vence || "", clases_total: co?.clases_total || 1, clases_usadas: co?.clases_usadas || 0, precio: co?.precio || 0 }));
  if (!co) return null;
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const volver = () => abrir(<ModalPerfil clienteId={co.cliente_id} />);
  async function guardar() {
    const pagado = q.pagadoDe(t, compraId);
    if (Number(f.precio) < pagado && !confirm("El precio (" + fmtDinero(f.precio) + ") es menor a lo ya pagado (" + fmtDinero(pagado) + "). ¿Continuar de todos modos?")) return;
    const r = await ejecutar(api.editarCompra, compraId, f); if (r.ok) volver();
  }
  function borrar() { if (!confirm("¿Eliminar este paquete y sus pagos del historial? Las reservas hechas con él se conservan.")) return; ejecutar(api.borrarCompra, compraId); volver(); }
  return (<>
    <h3><Icono n="editar" /> Editar paquete de {c ? c.nombre : ""}</h3>
    <p style={{ color: "var(--gris)", fontSize: 13, marginBottom: 12 }}>{co.nombre_paquete}{co.cupon_codigo ? ` · cupón ${co.cupon_codigo}` : ""}</p>
    {q.esPendiente(co) && <p style={{ fontSize: 12.5, background: "var(--azul-bg)", borderRadius: 8, padding: "8px 10px", marginBottom: 12 }}><Icono n="reloj" /> Este paquete está <b>pendiente de activar</b> (inicia al primer uso). Si capturas fechas de inicio y vencimiento, quedará activado manualmente.</p>}
    <div className="fila"><div><label htmlFor="modale-fecha-de-inicio">Fecha de inicio</label><input id="modale-fecha-de-inicio" type="date" value={f.fecha_inicio} onChange={e => set("fecha_inicio", e.target.value)} /></div>
      <div><label htmlFor="modale-vence">Vence</label><input id="modale-vence" type="date" value={f.fecha_vence} onChange={e => set("fecha_vence", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="modale-q-unidad-t-totales-999-ili">{q.Unidad(t)} totales (999 = ilimitado)</label><input id="modale-q-unidad-t-totales-999-ili" type="number" min={1} value={f.clases_total} onChange={e => set("clases_total", e.target.value)} /></div>
      <div><label htmlFor="modale-q-usacreditos-t-creditos-u">{q.usaCreditos(t) ? "Créditos usados" : "Clases usadas"}</label><input id="modale-q-usacreditos-t-creditos-u" type="number" min={0} value={f.clases_usadas} onChange={e => set("clases_usadas", e.target.value)} /></div></div>
    <div className="fila uno"><div><label htmlFor="modale-precio">Precio</label><input id="modale-precio" type="number" min={0} value={f.precio} onChange={e => set("precio", e.target.value)} /></div></div>
    <h2 className="seccion-titulo">Pagos</h2>
    {!q.pagosDe(t, compraId).length && <div className="vacio">Sin pagos registrados</div>}
    {q.pagosDe(t, compraId).map(p => <FilaPago key={p.id} pago={p} />)}
    <div className="pie"><button className="btn peligro" onClick={borrar}>Eliminar paquete</button><div style={{ flex: 1 }} />
      <button className="btn sec" onClick={volver}>Cancelar</button><button className="btn" onClick={guardar}>Guardar</button></div>
  </>);
}

function FilaPago({ pago }) {
  const ejecutar = useAccion();
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ fecha: pago.fecha, monto: pago.monto, metodo: pago.metodo });
  if (edit) return (
    <div className="alerta-item" style={{ gap: 8 }}>
      <input type="date" value={f.fecha} onChange={e => setF({ ...f, fecha: e.target.value })} style={{ maxWidth: 150 }} />
      <input type="number" min={1} value={f.monto} onChange={e => setF({ ...f, monto: e.target.value })} style={{ maxWidth: 110 }} />
      <select value={f.metodo} onChange={e => setF({ ...f, metodo: e.target.value })} style={{ maxWidth: 150 }}>{METODOS.map(m => <option key={m}>{m}</option>)}</select>
      <button className="btn mini" onClick={async () => { const r = await ejecutar(api.editarPago, pago.id, f); if (r.ok) setEdit(false); }}>Guardar</button>
      <button aria-label="Cancelar la edición" className="btn mini ghost" onClick={() => setEdit(false)}><Icono n="cerrar" t={15} /></button>
    </div>);
  return (
    <div className="alerta-item"><div className="txt"><b>{fmtDinero(pago.monto)}</b><span>{pago.fecha} · {pago.metodo}</span></div>
      <div className="acciones"><button aria-label="Corregir pago" className="btn mini ghost" title="Corregir pago" onClick={() => setEdit(true)}><Icono n="editar" t={15} /></button>
        <button aria-label="Eliminar pago" className="btn mini ghost" title="Eliminar pago" onClick={() => { if (confirm("¿Eliminar este pago de " + fmtDinero(pago.monto) + "? El saldo pendiente del paquete aumentará.")) ejecutar(api.borrarPago, pago.id); }}><Icono n="borrar" t={15} /></button></div></div>);
}

/** Datos de alta para el alumno: en Fase 3 la invitación la manda Supabase Auth por correo; aquí se arma el mensaje para enviarlo a mano. */
export function ModalDatosAlta({ clienteId }) {
  const t = useAlmacen(); const toast = useToast(); const { abrir } = useModal();
  const c = q.cliente(t, clienteId); if (!c) return null;
  const url = q.config(t).app_url || "";
  const asunto = "¡Bienvenid@ a Nexo Pilates & Functional Hub! — Tus datos de acceso";
  const cuerpo = `Hola ${primerNombre(c.nombre)}:

¡Bienvenid@ a Nexo Pilates & Functional Hub! Ya quedaste registrad@ en nuestro sistema.

• Tu código de alumno: ${c.codigo}
${url ? `• Entra aquí: ${url}` : "• Pide en recepción el enlace de la aplicación."}
• Recibirás un correo para crear tu contraseña personal.

Desde tu portal podrás:
✔ Reservar tus clases y elegir tu lugar en el salón
✔ Confirmar tu asistencia
✔ Ver tus clases disponibles, pagos e historial

Donde la tensión se convierte en placer 🧘

— El equipo de Nexo`;
  const volver = () => abrir(<ModalPerfil clienteId={clienteId} />);
  if (!c.email) return (<><h3><Icono n="correo" /> Datos de alta — {c.nombre}</h3><p className="vacio">El alumno no tiene email registrado. Edítalo y agrega su correo primero.</p><div className="pie"><button className="btn sec" onClick={volver}>Cerrar</button></div></>);
  return (<>
    <h3><Icono n="correo" /> Datos de alta — {c.nombre}</h3>
    <p style={{ fontSize: 12.5, color: "var(--gris)", marginBottom: 10 }}>El envío automático de correo llega con Supabase Auth (Etapa 4). Mientras, el botón de correo abre TU aplicación de correo con todo redactado — solo presiona enviar.</p>
    <div style={{ background: "var(--crema)", border: "1.5px solid var(--linea)", borderRadius: 10, padding: 12, fontSize: 12.5, whiteSpace: "pre-line", maxHeight: 220, overflow: "auto", marginBottom: 12 }}><b>Para:</b> {c.email}{"\n"}<b>Asunto:</b> {asunto}{"\n\n"}{cuerpo}</div>
    <div className="acciones">
      <a className="btn" href={"mailto:" + encodeURIComponent(c.email) + "?subject=" + encodeURIComponent(asunto) + "&body=" + encodeURIComponent(cuerpo)}><Icono n="correo" /> Abrir en mi correo</a>
      <button className="btn sec" onClick={() => navigator.clipboard.writeText("Para: " + c.email + "\n\n" + cuerpo).then(() => toast("Mensaje copiado 📋 — pégalo donde quieras"))}><Icono n="lista" /> Copiar mensaje</button>
      {c.telefono && <a className="btn sec" target="_blank" rel="noreferrer" href={waLink(c.telefono, cuerpo)}><Icono n="mensajes" /> Enviar por WhatsApp</a>}
      <button className="btn ghost" onClick={volver}>Cerrar</button></div>
  </>);
}

const almacenCompra = (t, id) => t.compras.find(x => x.id === id) || null;
