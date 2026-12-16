import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { leerArchivo } from "../../datos/archivos.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import CampoFoto from "../../ui/CampoFoto.jsx";
import { EditorZonas } from "../../ui/MapaCuerpo.jsx";
import ModalPerfil from "./ModalPerfil.jsx";
import { hoyStr } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Beta from "../../ui/Beta.jsx";
import { ORIGENES, origen } from "../../datos/origenes.js";

const SANGRE = ["", "O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
const chk = { display: "flex", alignItems: "center", gap: 9, textTransform: "none", letterSpacing: 0, fontSize: 13.5, fontWeight: 600, color: "var(--tinta)", margin: 0, cursor: "pointer" };

/** Alta / edición de alumno: información general, historia clínica y bandera de salud para instructores. */
export default function ModalCliente({ clienteId, alTerminar }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir, cerrar } = useModal();
  const c = clienteId ? q.cliente(t, clienteId) : null;
  const cl = clienteId ? q.clinicoDe(t, clienteId) : null;
  const al = clienteId ? q.alertaSaludDe(t, clienteId) : null;
  const [tab, setTab] = useState("gen");
  const [esInvitado, setEsInvitado] = useState(false);
  const [invitadoDe, setInvitadoDe] = useState("");
  const [d, setD] = useState(() => ({
    nombre: c?.nombre || "", telefono: c?.telefono || "", email: c?.email || "", fecha_nac: c?.fecha_nac || "", lugar_nac: c?.lugar_nac || "",
    curp: c?.curp || "", rfc: c?.rfc || "", cp: c?.cp || "", requiere_factura: !!c?.requiere_factura, emer_nombre: c?.emer_nombre || "", emer_tel: c?.emer_tel || "",
    notas: c?.notas || "", foto_path: c?.foto_path || null,
    origen: c?.origen || "", origen_detalle: c?.origen_detalle || "",
  }));
  const [k, setK] = useState(() => ({ tipo_sangre: cl?.tipo_sangre || "", alergias: cl?.alergias || "", lesiones: cl?.lesiones || "", operaciones: cl?.operaciones || "",
    permiso_path: cl?.permiso_path || null, permiso_nombre: cl?.permiso_nombre || null, permiso_fecha: cl?.permiso_fecha || null }));
  const [a, setA] = useState(() => ({ tiene_restriccion: !!al?.tiene_restriccion, nota_breve: al?.nota_breve || "" }));
  const [z, setZ] = useState(() => (clienteId ? q.zonasDe(t, clienteId) : []));
  const sd = (key, v) => setD(x => ({ ...x, [key]: v }));
  const sk = (key, v) => setK(x => ({ ...x, [key]: v }));

  async function cargarPermiso(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try { const r = await leerArchivo(f, 3); setK(x => ({ ...x, permiso_path: r.data, permiso_nombre: r.nombre, permiso_fecha: hoyStr() })); }
    catch (er) { alert(er.message); e.target.value = ""; }
  }
  async function guardar() {
    if (!c && esInvitado) {
      const r = await ejecutar(api.crearInvitado, { nombre: d.nombre, telefono: d.telefono, email: d.email, fecha_nac: d.fecha_nac, alumno_id: invitadoDe || null, notas: d.notas });
      if (r.ok) { cerrar(); if (alTerminar) alTerminar("invitados"); }
      return;
    }
    const r = await ejecutar(api.guardarCliente, clienteId || null, d, k, a, z);
    if (!r.ok) return;
    // Al dar de alta se abre el perfil en la credencial, que es lo que hay que
    // entregarle a la alumna en ese momento: imprimirla o mandarle la imagen.
    if (c) cerrar(); else abrir(<ModalPerfil clienteId={r.id} pestana="cred" />);
  }
  function borrar() {
    if (!confirm("¿Eliminar a " + c.nombre + "? Se borrarán sus paquetes, reservas y accesos. Esta acción no se puede deshacer.")) return;
    ejecutar(api.borrarCliente, clienteId); cerrar();
  }
  const otros = [...t.clientes].sort((x, y) => x.nombre.localeCompare(y.nombre));

  return (
    <>
      <h3>{c ? "Editar alumno" : "Nuevo alumno"}</h3>
      <div className="mini-tabs"><button type="button" className={tab === "gen" ? "activo" : ""} onClick={() => setTab("gen")}>Información general</button>
        <button type="button" className={tab === "clin" ? "activo" : ""} onClick={() => setTab("clin")}><Icono n="clinico" /> Historia clínica</button></div>
      {tab === "gen" && <div>
        <div className="fila uno"><div><label htmlFor="modalc-nombre-completo">Nombre completo</label><input id="modalc-nombre-completo" value={d.nombre} onChange={e => sd("nombre", e.target.value)} /></div></div>
        {!c && <div style={{ background: "var(--azul-bg)", borderRadius: 10, padding: "10px 12px", marginBottom: 14 }}>
          <label style={chk}><input type="checkbox" style={{ width: 18, height: 18 }} checked={esInvitado} onChange={e => setEsInvitado(e.target.checked)} /> <Icono n="invitados" t={14} /> Es INVITADO (no alumno) — se registrará en el catálogo de invitados</label>
          {esInvitado && <div style={{ marginTop: 10 }}><label htmlFor="modalc-alumno-que-lo-invita">Alumno que lo invita</label>
            <select id="modalc-alumno-que-lo-invita" value={invitadoDe} onChange={e => setInvitadoDe(e.target.value)}><option value="">— Sin vincular —</option>{otros.map(x => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>
            <p style={{ fontSize: 12, color: "var(--gris)", marginTop: 6 }}>Solo se guardarán nombre, teléfono, email, fecha de nacimiento y notas. Sin código de acceso ni paquetes.</p></div>}
        </div>}
        <div className="fila uno"><CampoFoto valor={d.foto_path} onChange={v => sd("foto_path", v)} /></div>
        <div className="fila"><div><label htmlFor="modalc-telefono-whatsapp">Teléfono (WhatsApp)</label><input id="modalc-telefono-whatsapp" value={d.telefono} onChange={e => sd("telefono", e.target.value)} placeholder="5215512345678" /></div>
          <div><label htmlFor="modalc-email">Email</label><input id="modalc-email" type="email" value={d.email} onChange={e => sd("email", e.target.value)} /></div></div>
        <div className="fila"><div><label htmlFor="modalc-fecha-de-nacimiento">Fecha de nacimiento</label><input id="modalc-fecha-de-nacimiento" type="date" value={d.fecha_nac} onChange={e => sd("fecha_nac", e.target.value)} /></div>
          <div><label htmlFor="modalc-lugar-de-nacimiento">Lugar de nacimiento</label><input id="modalc-lugar-de-nacimiento" value={d.lugar_nac} onChange={e => sd("lugar_nac", e.target.value)} placeholder="Ciudad, Estado" /></div></div>
        {!esInvitado && <>
          <div className="fila"><div><label htmlFor="modalc-curp">CURP</label><input id="modalc-curp" value={d.curp} maxLength={18} style={{ textTransform: "uppercase" }} onChange={e => sd("curp", e.target.value)} placeholder="18 caracteres" /></div>
            <div><label htmlFor="modalc-rfc">RFC</label><input id="modalc-rfc" value={d.rfc} maxLength={13} style={{ textTransform: "uppercase" }} onChange={e => sd("rfc", e.target.value)} placeholder="Con homoclave" /></div></div>
          <div className="fila"><div><label htmlFor="modalc-codigo-postal">Código postal</label><input id="modalc-codigo-postal" value={d.cp} maxLength={5} onChange={e => sd("cp", e.target.value)} placeholder="76000" /></div>
            <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 8 }}><label style={chk}><input type="checkbox" style={{ width: 18, height: 18 }} checked={d.requiere_factura} onChange={e => sd("requiere_factura", e.target.checked)} /> <Icono n="ticket" t={14} /> El cliente requerirá facturas</label></div></div>
          <div className="fila"><div><label htmlFor="modalc-contacto-de-emergencia">Contacto de emergencia</label><input id="modalc-contacto-de-emergencia" value={d.emer_nombre} onChange={e => sd("emer_nombre", e.target.value)} placeholder="Nombre" /></div>
            <div><label htmlFor="modalc-telefono-de-emergencia">Teléfono de emergencia</label><input id="modalc-telefono-de-emergencia" value={d.emer_tel} onChange={e => sd("emer_tel", e.target.value)} /></div></div>
        </>}
        <div className="fila"><div><label htmlFor="modalc-por-donde-nos-encontro">¿Por dónde nos encontró? <Beta /></label>
          <select id="modalc-por-donde-nos-encontro" value={d.origen} onChange={e => sd("origen", e.target.value)}>
            <option value="">— Sin registrar —</option>
            {ORIGENES.map(o => <option key={o.clave} value={o.clave}>{o.etiqueta}</option>)}
          </select></div>
          <div>{(origen(d.origen) || {}).detalle
            ? <><label htmlFor="modalc-origen-d-origen-detalle">{origen(d.origen).detalle}</label><input id="modalc-origen-d-origen-detalle" value={d.origen_detalle} onChange={e => sd("origen_detalle", e.target.value)} /></>
            : <><div className="label-grupo" aria-hidden="true">&nbsp;</div><p style={{ fontSize: 12, color: "var(--gris)", paddingTop: 10 }}>Con la captación saliendo toda de redes, esto es lo único que dice qué publicación trae alumnas.</p></>}
          </div></div>
        <div className="fila"><div><label htmlFor="modalc-notas-generales">Notas generales</label><textarea id="modalc-notas-generales" rows={2} value={d.notas} onChange={e => sd("notas", e.target.value)} /></div>
          <div><label htmlFor="modalc-codigo-de-acceso">Código de acceso</label><input id="modalc-codigo-de-acceso" value={c ? c.codigo : "Se genera al guardar"} disabled style={{ background: "var(--arena)" }} /></div></div>
      </div>}
      {tab === "clin" && <div>
        <div className="fila"><div><label htmlFor="modalc-tipo-de-sangre">Tipo de sangre</label><select id="modalc-tipo-de-sangre" value={k.tipo_sangre} onChange={e => sk("tipo_sangre", e.target.value)}>{SANGRE.map(s => <option key={s} value={s}>{s || "— Sin registrar —"}</option>)}</select></div>
          <div><label htmlFor="modalc-alergias">Alergias</label><input id="modalc-alergias" value={k.alergias} onChange={e => sk("alergias", e.target.value)} placeholder="Ej. penicilina, látex, polen…" /></div></div>
        <div className="fila uno"><div><label htmlFor="modalc-lesiones-actuales">Lesiones actuales</label><textarea id="modalc-lesiones-actuales" rows={3} value={k.lesiones} onChange={e => sk("lesiones", e.target.value)} placeholder="Ej. molestia lumbar al flexionar; tendinitis hombro derecho…" /></div></div>
        <div className="fila uno"><div><label htmlFor="modalc-operaciones-cirugias-previ">Operaciones / cirugías previas</label><textarea id="modalc-operaciones-cirugias-previ" rows={3} value={k.operaciones} onChange={e => sk("operaciones", e.target.value)} placeholder="Ej. rodilla izquierda (2022), cesárea (2020)…" /></div></div>
        <div className="fila uno"><div><div className="label-grupo">Mapa del cuerpo</div>
          <EditorZonas zonas={z} onChange={setZ} />
          <p style={{ fontSize: 12, color: "var(--gris)", marginTop: 6 }}>El mapa dice <b>dónde</b>; los dos campos de arriba, cuándo y cómo. Se guardan los dos.</p></div></div>
        <div className="fila uno"><div><label htmlFor="modalc-permiso-medico-pdf-o-image">Permiso médico (PDF o imagen, máx. 3 MB)</label>
          <input id="modalc-permiso-medico-pdf-o-image" type="file" accept=".pdf,image/*" onChange={cargarPermiso} />
          <div style={{ marginTop: 8 }}>{k.permiso_path ? <><span className="chip ok"><Icono n="archivo" /> {k.permiso_nombre}</span> <button type="button" className="btn mini ghost" onClick={() => setK(x => ({ ...x, permiso_path: null, permiso_nombre: null, permiso_fecha: null }))}><Icono n="cerrar" /> Quitar</button></> : <span className="chip gris">Sin archivo adjunto</span>}</div></div></div>
        <div style={{ background: "var(--ambar-bg)", borderRadius: 10, padding: "10px 12px", marginBottom: 14 }}>
          <label style={chk}><input type="checkbox" style={{ width: 18, height: 18 }} checked={a.tiene_restriccion} onChange={e => setA(x => ({ ...x, tiene_restriccion: e.target.checked }))} /> <Icono n="alerta" t={14} /> Bandera para instructores: tiene una restricción física</label>
          {a.tiene_restriccion && <div style={{ marginTop: 10 }}><label htmlFor="modalc-nota-breve-lo-unico-que-ve">Nota breve (lo único que verá el instructor — sin diagnóstico)</label><input id="modalc-nota-breve-lo-unico-que-ve" value={a.nota_breve} onChange={e => setA(x => ({ ...x, nota_breve: e.target.value }))} placeholder="Ej. evitar carga en columna lumbar" /></div>}
          <p style={{ fontSize: 12, color: "var(--gris)", marginTop: 6 }}>El expediente clínico completo solo lo ve administración.</p>
        </div>
      </div>}
      <div className="pie">{c && <><button className="btn peligro" onClick={borrar}>Eliminar</button><div style={{ flex: 1 }} /></>}
        <button className="btn sec" onClick={() => (c ? abrir(<ModalPerfil clienteId={clienteId} />) : cerrar())}>Cancelar</button><button className="btn" onClick={guardar}>{c ? "Guardar" : "Agregar"}</button></div>
    </>
  );
}
