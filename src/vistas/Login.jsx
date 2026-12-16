import { useState } from "react";
import { useSesion, esSandbox } from "../auth/sesion.jsx";
import { useToast } from "../ui/Toast.jsx";
import Icono from "../ui/Icono.jsx";

export const APP_VERSION = "v2.0-fase3";

export default function Login() {
  const { entrar, recuperar, usuariosDemo } = useSesion();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [olvide, setOlvide] = useState(false);

  /* Mandar el enlace de recuperación. Diga lo que diga el servidor, a la
     persona se le responde lo mismo: si la respuesta cambiara según si el
     correo existe, esta pantalla serviría para averiguar quién es alumna del
     estudio sin tener cuenta. */
  async function pedirEnlace(e) {
    e.preventDefault();
    setCargando(true);
    const r = await recuperar(email);
    setCargando(false);
    toast(r.ok ? r.mensaje : r.error);
    if (r.ok) setOlvide(false);
  }

  async function enviar(e, mail = email, pass = password) {
    if (e) e.preventDefault();
    setCargando(true);
    const r = await entrar(mail, pass);
    setCargando(false);
    if (!r.ok) toast(r.error);
    else toast(r.sesion.rol === "admin" ? "Bienvenido, administrador" : "Hola, " + r.sesion.nombre.split(" ")[0] + "");
  }

  return (
    <div className="login-wrap">
      {/* El `h1` de la pantalla. El diseño no pinta uno —y está bien, el logotipo ya
          dice dónde estás—, pero el documento necesita tenerlo: sin `h1` el lector de
          pantalla no puede decir de qué va la página ni saltar por encabezados, y el
          logotipo es una imagen, no un título. Por eso va en `.sr-solo`: existe para
          el documento, no para la vista. */}
      <h1 className="sr-solo">Nexo Pilates — entrar al estudio</h1>
      <div className="hero-cliente"><img src="/logo.svg" alt="Nexo Pilates" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <div className="grid grid-2" style={{ maxWidth: 760, margin: "0 auto" }}>
        {olvide ? (
        <form className="card" onSubmit={pedirEnlace}>
          <h2 className="seccion-titulo"><Icono n="correo" /> Recuperar tu contraseña</h2>
          <p style={{ color: "var(--gris)", fontSize: 13.5, marginBottom: 12 }}>Escribe el correo con el que entras al estudio y te mandamos un enlace para que pongas una nueva.</p>
          <label htmlFor="rec-correo">Correo electrónico</label>
          <input id="rec-correo" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.mx" />
          <button className="btn" type="submit" disabled={cargando} style={{ width: "100%", marginTop: 12 }}>Mandarme el enlace</button>
          <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 10, textAlign: "center" }}>
            <button type="button" className="btn-enlace" onClick={() => setOlvide(false)}>Volver a iniciar sesión</button>
          </p>
        </form>
        ) : (
        <form className="card" onSubmit={enviar}>
          <h2 className="seccion-titulo"><Icono n="candado" /> Iniciar sesión</h2>
          <p style={{ color: "var(--gris)", fontSize: 13.5, marginBottom: 12 }}>Alumnos: reserva tus clases. Instructores: registra tu llegada y pasa lista. Administración: gestión completa del estudio.</p>
          {/* `htmlFor`/`id`: sin ellos la etiqueta es sólo un texto que está encima.
              El lector de pantalla anunciaba «cuadro de edición» a secas en el correo
              Y en la contraseña, en la puerta de entrada de la aplicación; y tocar la
              palabra no llevaba el cursor al campo, que en la tableta del mostrador es
              justo lo que uno hace. */}
          <label htmlFor="ent-correo">Correo electrónico</label>
          <input id="ent-correo" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.mx" />
          <div style={{ height: 10 }} />
          <label htmlFor="ent-password">Contraseña</label>
          <input id="ent-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          <button className="btn" type="submit" disabled={cargando} style={{ width: "100%", marginTop: 12 }}>Entrar</button>
          <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 10, textAlign: "center" }}>
            <button type="button" className="btn-enlace" onClick={() => setOlvide(true)}>¿Olvidaste tu contraseña?</button>
          </p>
        </form>
        )}
        {esSandbox && (
          <div className="card">
            <h2 className="seccion-titulo"><Icono n="demo" /> Sandbox — usuarios de prueba</h2>
            <p style={{ color: "var(--gris)", fontSize: 13.5, marginBottom: 12 }}>Modo local sin backend: los datos viven en este navegador. Entra con un clic para probar cada rol.</p>
            {usuariosDemo.map(u => (
              <div className="alerta-item" key={u.email}>
                <div className="alerta-ico" style={{ background: "var(--arena)" }}><Icono n={u.rol === "admin" ? "candado" : u.rol === "instructor" ? "instructor" : "clase"} t={19} /></div>
                <div className="txt"><b>{u.nombre} · {u.rol}</b><span>{u.email} / {u.password}</span></div>
                <button type="button" className="btn mini sec" onClick={() => enviar(null, u.email, u.password)}>Entrar</button>
              </div>
            ))}
          </div>
        )}
      </div>
      <p style={{ textAlign: "center", fontSize: 10.5, color: "var(--gris)", opacity: 0.6, marginTop: 16 }}>{APP_VERSION}{esSandbox ? " · sandbox" : " · conectado al estudio"}</p>
    </div>
  );
}
