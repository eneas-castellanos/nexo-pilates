import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import { useModal } from "../../ui/Modal.jsx";
import ModalTema from "./ModalTema.jsx";
import { lienzoPorId } from "../../datos/tema.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useToast } from "../../ui/Toast.jsx";
import { esSandbox } from "../../auth/sesion.jsx";
import { hoyStr } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Respaldo y configuración del estudio. En sandbox: exportar/importar/restablecer el almacén local. */
export default function Respaldo() {
  const t = useAlmacen(); const ejecutar = useAccion(); const toast = useToast(); const { abrir } = useModal();
  const cfg = q.config(t);
  const lienzo = lienzoPorId(cfg.tema);
  const [c, setC] = useState({ app_url: cfg.app_url || "", min_confirma: cfg.min_confirma, min_instructor: cfg.min_instructor, max_clases_invitado: cfg.max_clases_invitado });
  function exportar() { const a = document.createElement("a"); a.href = "data:application/json;charset=utf-8," + encodeURIComponent(api.exportarRespaldo()); a.download = "nexo-pilates-respaldo-" + hoyStr() + ".json"; a.click(); toast("Respaldo descargado"); }
  function importar(e) { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { ejecutar(api.importarRespaldo, r.result); } catch { alert("Archivo no válido"); } }; r.readAsText(f); e.target.value = ""; }
  return (<>
    <div className="page-title">Respaldo y configuración</div><div className="page-sub">{esSandbox ? "Sandbox: los datos viven en este navegador." : "Los datos viven en la base central (Supabase)."}</div>
    <div className="card"><div className="seccion-titulo"><Icono n="ajustes" /> Reglas del estudio</div>
      <div className="fila" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div><label>Confirmar hasta (min antes)</label><input type="number" min={0} value={c.min_confirma} onChange={e => setC({ ...c, min_confirma: e.target.value })} /></div>
        <div><label>Check-in instructor (min antes)</label><input type="number" min={0} value={c.min_instructor} onChange={e => setC({ ...c, min_instructor: e.target.value })} /></div>
        <div><label>Clases máx. por invitado</label><input type="number" min={1} value={c.max_clases_invitado} onChange={e => setC({ ...c, max_clases_invitado: e.target.value })} /></div></div>
      <div className="fila uno"><div><label>Enlace de la aplicación (se incluye en el mensaje de alta de alumnos)</label><input value={c.app_url} placeholder="https://…" onChange={e => setC({ ...c, app_url: e.target.value })} /></div></div>
      <button className="btn" onClick={() => ejecutar(api.guardarConfig, { app_url: c.app_url.trim() || null, min_confirma: parseInt(c.min_confirma) || 0, min_instructor: parseInt(c.min_instructor) || 0, max_clases_invitado: parseInt(c.max_clases_invitado) || 1 })}>Guardar</button></div>
    <div className="card"><div className="seccion-titulo"><Icono n="colores" /> Colores del escritorio</div>
      <p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Elige el fondo de la aplicación entre los seis tonos del manual de marca; el resto de la combinación se calcula sola, con el contraste comprobado.</p>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <button className="btn sec" onClick={() => abrir(<ModalTema temaGuardado={cfg.tema} />)}>Cambiar colores</button>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "var(--gris)" }}>
          <span style={{ width: 18, height: 18, borderRadius: 6, background: lienzo.tono, border: "1px solid var(--linea-fuerte)" }} />
          Ahora: <b style={{ color: "var(--tinta)", fontWeight: 600 }}>{lienzo.nombre}</b>
        </span>
      </div></div>
    <div className="card"><div className="seccion-titulo"><Icono n="importar" /> Exportar</div><p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Descarga un archivo con todos los datos (alumnos, clases, pagos).</p><button className="btn" onClick={exportar}>Descargar respaldo</button></div>
    <div className="card"><div className="seccion-titulo"><Icono n="exportar" /> Restaurar</div><p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Carga un respaldo previamente descargado. Reemplaza los datos actuales.</p><input type="file" accept=".json" onChange={importar} /></div>
    <div className="card"><div className="seccion-titulo"><Icono n="candado" /> Accesos</div><p style={{ fontSize: 14, color: "var(--gris)" }}>Administración, instructores y alumnos entran con correo y contraseña. La recuperación de contraseña y las invitaciones se envían por correo (Supabase Auth, Etapa 4).{esSandbox && <> En el sandbox, los usuarios de prueba están en <code>src/datos/acceso-local.json</code>.</>}</p></div>
    {esSandbox && <div className="card"><div className="seccion-titulo"><Icono n="demo" /> Datos de demostración</div><p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Vuelve a los datos semilla del sandbox (clases de esta semana, alumnos de ejemplo). Se pierde lo capturado en este navegador.</p>
      <button className="btn peligro" onClick={() => { if (confirm("¿Restablecer los datos de demostración? Se borrará lo capturado en este navegador.")) ejecutar(api.reiniciarDemo); }}>Restablecer demo</button></div>}
  </>);
}
