import { useSesion } from "../auth/sesion.jsx";
import { useAlmacen } from "../datos/almacen.js";
import * as q from "../datos/consultas.js";

/** Portal del instructor — se porta de vPortalProfe() en la Etapa 6. */
export default function PortalProfesor() {
  const { sesion, salir } = useSesion();
  const t = useAlmacen();
  const p = q.profesor(t, sesion.profesor_id);
  return (
    <div className="login-wrap">
      <div className="hero-cliente"><img src="/logo.jpeg" alt="Nexo Pilates" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="seccion-titulo">🧑‍🏫 Hola, {p ? p.nombre.split(" ")[0] : sesion.nombre}</div>
        <p style={{ color: "var(--gris)", fontSize: 13.5 }}>Especialidades: {p ? q.especialidadesDe(t, p).join(", ") || "—" : "—"}</p>
        <div className="vacio">🚧 Portal del instructor en construcción (Fase 3, Etapa 6)</div>
      </div>
      <div className="pie-cliente"><button onClick={salir}>Cerrar sesión</button></div>
    </div>
  );
}
