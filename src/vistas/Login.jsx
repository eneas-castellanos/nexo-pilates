import { useState } from "react";
import { useSesion, esSandbox } from "../auth/sesion.jsx";
import { useToast } from "../ui/Toast.jsx";
import Icono from "../ui/Icono.jsx";

export const APP_VERSION = "v2.0-fase3";

export default function Login() {
  const { entrar, usuariosDemo } = useSesion();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);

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
      <div className="hero-cliente"><img src="/logo.svg" alt="Nexo Pilates" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <div className="grid grid-2" style={{ maxWidth: 760, margin: "0 auto" }}>
        <form className="card" onSubmit={enviar}>
          <div className="seccion-titulo"><Icono n="candado" /> Iniciar sesión</div>
          <p style={{ color: "var(--gris)", fontSize: 13.5, marginBottom: 12 }}>Alumnos: reserva tus clases. Instructores: registra tu llegada y pasa lista. Administración: gestión completa del estudio.</p>
          <label>Correo electrónico</label>
          <input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.mx" />
          <div style={{ height: 10 }} />
          <label>Contraseña</label>
          <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          <button className="btn" type="submit" disabled={cargando} style={{ width: "100%", marginTop: 12 }}>Entrar</button>
          <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 10, textAlign: "center" }}>¿Olvidaste tu contraseña? Pide en recepción que te envíen un enlace de recuperación.</p>
        </form>
        {esSandbox && (
          <div className="card">
            <div className="seccion-titulo"><Icono n="demo" /> Sandbox — usuarios de prueba</div>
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
      <p style={{ textAlign: "center", fontSize: 10.5, color: "var(--gris)", opacity: 0.6, marginTop: 16 }}>{APP_VERSION}{esSandbox ? " · sandbox" : ""}</p>
    </div>
  );
}
