/* Invitar a alguien al sistema.
 *
 * Mismo modal para un administrador, un instructor o una alumna: lo que
 * cambia es el rol que lleva la invitación. Se abre desde la ficha de la
 * persona, para que el correo y el teléfono salgan de ahí y no se tecleen de
 * memoria.
 *
 * Dos pasos a propósito. Primero se prepara la invitación —ahí nace la cuenta
 * y el enlace—, y solo después se manda. Entre uno y otro, quien invita ve a
 * qué número va a salir: **el enlace es la llave de la cuenta**, y un dígito
 * mal puesto se la entrega a un desconocido.
 */
import { useState } from "react";
import { useSesion } from "../auth/sesion.jsx";
import * as api from "../datos/api.js";
import * as inv from "../datos/invitaciones.js";
import { useAccion } from "./useAccion.js";
import { useToast } from "./Toast.jsx";
import { useModal } from "./Modal.jsx";
import Icono from "./Icono.jsx";
import Beta from "./Beta.jsx";

const COMO_SE_LLAMA = { admin: "Administración", instructor: "Instructor", alumno: "Alumna", kiosko: "Kiosko" };

export default function ModalInvitar({ persona }) {
  const { sesion } = useSesion();
  const ejecutar = useAccion();
  const toast = useToast();
  const { cerrar } = useModal();

  /* Desde la ficha de una alumna o de un instructor el nombre ya se sabe. Al
     invitar a administración no: ahí no hay ficha de dónde sacarlo, así que se
     pide, porque el mensaje saluda por su nombre. */
  const pideNombre = !persona.nombre;
  const [nombre, setNombre] = useState(persona.nombre || "");
  const [email, setEmail] = useState(persona.email || "");
  const [telefono, setTelefono] = useState(persona.telefono || "");
  const [listo, setListo] = useState(null);   // { id, enlace, simulado }
  const [esperando, setEsperando] = useState(false);

  const numero = inv.telWhatsapp(telefono);
  const correoOk = inv.correoValido(email);

  async function preparar() {
    setEsperando(true);
    const r = await ejecutar(api.invitar, {
      rol: persona.rol, nombre, email, telefono,
      cliente_id: persona.cliente_id || null,
      profesor_id: persona.profesor_id || null,
      invitado_por: sesion ? sesion.perfil_id : null,
    });
    setEsperando(false);
    if (r && r.ok) setListo(r);
  }

  const texto = listo ? inv.mensajeInvitacion({ nombre, rol: persona.rol, enlace: listo.enlace }) : "";

  function porWhatsapp() {
    const url = inv.enlaceWhatsapp(telefono, texto);
    if (!url) return toast("Ese teléfono no sirve para WhatsApp");
    window.open(url, "_blank", "noopener");
    if (listo.id) ejecutar(api.marcarEnvioInvitacion, listo.id, "whatsapp");
  }

  function porCorreo() {
    const { asunto, cuerpo } = inv.correoInvitacion({ nombre, rol: persona.rol, enlace: listo.enlace });
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    if (listo.id) ejecutar(api.marcarEnvioInvitacion, listo.id, "correo");
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(listo.enlace);
      toast("Enlace copiado");
      if (listo.id) ejecutar(api.marcarEnvioInvitacion, listo.id, "copiado");
    } catch { toast("No se pudo copiar: selecciona el enlace a mano"); }
  }

  return (<>
    <h3>{nombre ? `Invitar a ${nombre}` : "Invitar a alguien"} <Beta /></h3>
    <p style={{ color: "var(--gris)", fontSize: 13.5, marginTop: -6 }}>
      Entra como <b>{COMO_SE_LLAMA[persona.rol] || persona.rol}</b>. Le llega un enlace para poner su
      contraseña; nadie teclea contraseñas por ella.
    </p>

    {!listo ? (<>
      {pideNombre && <div className="fila uno"><div>
        <label htmlFor="modali-nombre">Nombre</label>
        <input id="modali-nombre" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre y apellido" />
      </div></div>}
      <div className="fila">
        <div>
          <label htmlFor="modali-correo">Correo</label>
          <input id="modali-correo" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nombre@correo.mx" />
          <p className="pol-nota">Con esto se identifica la cuenta. Es obligatorio, aunque el mensaje salga por WhatsApp.</p>
        </div>
        <div>
          <label htmlFor="modali-telefono-whatsapp">Teléfono (WhatsApp)</label>
          <input id="modali-telefono-whatsapp" value={telefono} onChange={e => setTelefono(e.target.value)} placeholder="55 1234 5678" />
          <p className="pol-nota">{numero
            ? <>Saldrá a <b>+{numero}</b>. Revísalo: el enlace abre su cuenta.</>
            : <>Sin un número válido se puede mandar por correo o copiar el enlace.</>}</p>
        </div>
      </div>
      <div className="pie">
        <button className="btn sec" type="button" onClick={cerrar}>Cancelar</button>
        <button className="btn" type="button" disabled={!correoOk || !nombre.trim() || esperando} onClick={preparar}>
          {esperando ? "Preparando…" : "Preparar invitación"}
        </button>
      </div>
      {!correoOk && email.length > 0 && <p className="pol-nota" style={{ color: "var(--rojo)" }}>Ese correo no tiene forma de correo.</p>}
    </>) : (<>
      {listo.simulado && (
        <div style={{ background: "var(--ambar-bg)", color: "var(--ambar)", borderRadius: 10, padding: "10px 12px", margin: "10px 0", fontSize: 13 }}>
          <Icono n="local" t={15} /> <b>Sandbox</b>: este enlace es de mentiras y no crea ninguna cuenta.
          Sirve para ver el mensaje tal como le llegaría a {nombre.split(" ")[0]}.
        </div>
      )}
      <label htmlFor="modali-asi-le-va-a-llegar">Así le va a llegar</label>
      <textarea id="modali-asi-le-va-a-llegar" readOnly rows={7} value={texto} style={{ fontSize: 13, lineHeight: 1.5 }} />

      <div className="acciones" style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0 6px" }}>
        <button className="btn" type="button" disabled={!numero} onClick={porWhatsapp}>
          <Icono n="telefono" t={15} /> Mandar por WhatsApp
        </button>
        <button className="btn sec" type="button" onClick={porCorreo}><Icono n="correo" t={15} /> Por correo</button>
        <button className="btn ghost" type="button" onClick={copiar}><Icono n="archivo" t={15} /> Copiar enlace</button>
      </div>
      <p className="pol-nota">
        WhatsApp se abre con el mensaje escrito y el número puesto; el envío lo das tú desde el
        teléfono del estudio. El enlace sirve una vez y caduca en 24 horas.
      </p>
      <div className="pie">
        <button className="btn sec" type="button" onClick={cerrar}>Cerrar</button>
      </div>
    </>)}
  </>);
}
