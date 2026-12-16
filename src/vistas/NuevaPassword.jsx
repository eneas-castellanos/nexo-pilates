/* Poner contraseña.
 *
 * Es la primera pantalla que ve quien llega del correo: la invitación de una
 * cuenta nueva y la recuperación de una olvidada terminan las dos aquí. Por
 * eso no dice «cambiar»: para la mitad de quienes la ven, es la primera que
 * tienen.
 */
import { useState } from "react";
import { useSesion } from "../auth/sesion.jsx";
import { useToast } from "../ui/Toast.jsx";
import Icono from "../ui/Icono.jsx";

export default function NuevaPassword() {
  const { establecerPassword, salir, sesion } = useSesion();
  const toast = useToast();
  const [uno, setUno] = useState("");
  const [dos, setDos] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    if (uno !== dos) return toast("Las dos contraseñas no son iguales");
    setCargando(true);
    const r = await establecerPassword(uno);
    setCargando(false);
    toast(r.ok ? r.mensaje : r.error);
  }

  return (
    <div className="login-wrap">
      <h1 className="sr-solo">Nexo Pilates — poner una contraseña nueva</h1>
      <div className="hero-cliente"><img src="/logo.svg" alt="Nexo Pilates" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <form className="card" onSubmit={enviar} style={{ maxWidth: 420, margin: "0 auto" }}>
        <h2 className="seccion-titulo"><Icono n="candado" /> Pon tu contraseña</h2>
        <p style={{ color: "var(--gris)", fontSize: 13.5, marginBottom: 12 }}>
          {sesion && sesion.email ? <>Para la cuenta <b>{sesion.email}</b>. </> : null}
          Al menos 8 caracteres. Que no sea la que usas en otro lado.
        </p>
        <label htmlFor="pass-uno">Contraseña nueva</label>
        <input id="pass-uno" type="password" autoComplete="new-password" value={uno} onChange={e => setUno(e.target.value)} placeholder="••••••••" />
        <div style={{ height: 10 }} />
        <label htmlFor="pass-dos">Otra vez, para no equivocarnos</label>
        <input id="pass-dos" type="password" autoComplete="new-password" value={dos} onChange={e => setDos(e.target.value)} placeholder="••••••••" />
        <button className="btn" type="submit" disabled={cargando} style={{ width: "100%", marginTop: 12 }}>Guardar y entrar</button>
        <p style={{ fontSize: 12.5, color: "var(--gris)", marginTop: 10, textAlign: "center" }}>
          <button type="button" className="btn-enlace" onClick={salir}>Salir sin cambiarla</button>
        </p>
      </form>
    </div>
  );
}
