import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useToast } from "../../ui/Toast.jsx";
import { esSandbox } from "../../auth/sesion.jsx";
import { hoyStr, enPalabras } from "../../utiles.js";
import { Seccion } from "../../ui/Indice.jsx";

/** Respaldo y configuración del estudio. En sandbox: exportar/importar/restablecer el almacén local. */
export default function Respaldo() {
  const t = useAlmacen(); const ejecutar = useAccion(); const toast = useToast();
  const cfg = q.config(t);
  const [c, setC] = useState({ app_url: cfg.app_url || "", min_confirma: cfg.min_confirma, min_instructor: cfg.min_instructor, max_clases_invitado: cfg.max_clases_invitado, min_cancela: cfg.min_cancela || 0 });
  function exportar() { const a = document.createElement("a"); a.href = "data:application/json;charset=utf-8," + encodeURIComponent(api.exportarRespaldo()); a.download = "nexo-pilates-respaldo-" + hoyStr() + ".json"; a.click(); toast("Respaldo descargado"); }
  function importar(e) { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { ejecutar(api.importarRespaldo, r.result); } catch { alert("Archivo no válido"); } }; r.readAsText(f); e.target.value = ""; }
  return (<>
    <h1 className="page-title">Respaldo y configuración</h1><div className="page-sub">{esSandbox ? "Sandbox: los datos viven en este navegador." : "Los datos viven en la base central (Supabase)."}</div>
    <div className="card"><Seccion n={1} ico="ajustes">Reglas del estudio</Seccion>
      <div className="fila" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div><label htmlFor="respal-confirmar-hasta-min-antes">Confirmar hasta (min antes)</label><input id="respal-confirmar-hasta-min-antes" type="number" min={0} value={c.min_confirma} onChange={e => setC({ ...c, min_confirma: e.target.value })} /></div>
        <div><label htmlFor="respal-check-in-instructor-min-an">Check-in instructor (min antes)</label><input id="respal-check-in-instructor-min-an" type="number" min={0} value={c.min_instructor} onChange={e => setC({ ...c, min_instructor: e.target.value })} /></div>
        <div><label htmlFor="respal-clases-max-por-invitado">Clases máx. por invitado</label><input id="respal-clases-max-por-invitado" type="number" min={1} value={c.max_clases_invitado} onChange={e => setC({ ...c, max_clases_invitado: e.target.value })} /></div></div>
      <div className="fila uno"><div><label htmlFor="respal-plazo-para-cancelar-con-de">Plazo para cancelar con devolución (min antes)</label>
        <input id="respal-plazo-para-cancelar-con-de" type="number" min={0} value={c.min_cancela} onChange={e => setC({ ...c, min_cancela: e.target.value })} />
        <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 6, lineHeight: 1.5 }}>
          {(parseInt(c.min_cancela) || 0) > 0
            ? <>Quien cancele con <b>{enPalabras(parseInt(c.min_cancela))}</b> o más de anticipación recupera su clase; quien cancele después, no. En horas: 120 = 2 h, 1440 = 1 día.</>
            : <>En <b>0</b> no se devuelve nunca, que es como nació el estudio: cancelar descuenta la clase, se avise o no. Teclea un plazo para distinguir a quien avisa.</>}
          {" "}Recepción siempre puede devolver a mano. El reglamento que lee la alumna se reescribe solo con lo que teclees aquí; se revisa en <i>Estudio → Avisos</i>.
        </p></div></div>
      <div className="fila uno"><div><label htmlFor="respal-enlace-de-la-aplicacion-se">Enlace de la aplicación (se incluye en el mensaje de alta de alumnos)</label><input id="respal-enlace-de-la-aplicacion-se" value={c.app_url} placeholder="https://…" onChange={e => setC({ ...c, app_url: e.target.value })} /></div></div>
      <button className="btn" onClick={() => ejecutar(api.guardarConfig, { app_url: c.app_url.trim() || null, min_confirma: parseInt(c.min_confirma) || 0, min_instructor: parseInt(c.min_instructor) || 0, max_clases_invitado: parseInt(c.max_clases_invitado) || 1, min_cancela: Math.max(0, parseInt(c.min_cancela) || 0) })}>Guardar</button></div>
    <div className="card"><Seccion n={2} ico="importar">Exportar</Seccion><p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Descarga un archivo con todos los datos (alumnos, clases, pagos).</p><button className="btn" onClick={exportar}>Descargar respaldo</button></div>
    {esSandbox
      ? <div className="card"><Seccion n={3} ico="exportar">Restaurar</Seccion><p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Carga un respaldo previamente descargado. Reemplaza los datos de este navegador.</p><input type="file" accept=".json" aria-label="Archivo de respaldo para restaurar" onChange={importar} /></div>
      : <div className="card"><Seccion n={3} ico="exportar">Restaurar</Seccion><p style={{ fontSize: 14, color: "var(--gris)" }}>
          Restaurar un archivo aquí pisaría el estudio de <b>todos</b>, no solo lo tuyo, así que no se hace desde la aplicación.
          Los respaldos de la base los lleva Supabase y se restauran desde su panel, que es donde se puede elegir el momento exacto al que volver.
        </p></div>}
    <div className="card"><Seccion n={4} ico="candado">Accesos</Seccion><p style={{ fontSize: 14, color: "var(--gris)" }}>Administración, instructores y alumnos entran con correo y contraseña. Las invitaciones se mandan por WhatsApp o correo desde la ficha de cada quien, y la contraseña la pone su dueño.{esSandbox && <> En el sandbox, los usuarios de prueba están en <code>src/datos/acceso-local.json</code>.</>}</p></div>
    {esSandbox && <div className="card"><Seccion n={5} ico="demo">Datos de demostración</Seccion><p style={{ marginBottom: 12, fontSize: 14, color: "var(--gris)" }}>Vuelve a los datos semilla del sandbox (clases de esta semana, alumnos de ejemplo). Se pierde lo capturado en este navegador.</p>
      <button className="btn peligro" onClick={() => { if (confirm("¿Restablecer los datos de demostración? Se borrará lo capturado en este navegador.")) ejecutar(api.reiniciarDemo); }}>Restablecer demo</button></div>}
  </>);
}
