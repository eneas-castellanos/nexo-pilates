import { useSesion } from "../auth/sesion.jsx";
import { useAlmacen } from "../datos/almacen.js";
import * as q from "../datos/consultas.js";

/** Portal del alumno — se porta de vPortal() en la Etapa 6. Por ahora: identidad y salida. */
export default function PortalAlumno() {
  const { sesion, salir } = useSesion();
  const t = useAlmacen();
  const c = q.cliente(t, sesion.cliente_id);
  const ca = c ? q.compraActiva(t, c.id) : null;
  return (
    <div className="login-wrap">
      <div className="hero-cliente"><img src="/logo.jpeg" alt="Nexo Pilates" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="seccion-titulo">🧘 Hola, {c ? c.nombre.split(" ")[0] : sesion.nombre}</div>
        <p style={{ color: "var(--gris)", fontSize: 13.5 }}>Código de alumno: <b>{c ? c.codigo : "—"}</b>{ca ? <> · Paquete activo: <b>{ca.nombre_paquete}</b> ({ca.clases_total >= 999 ? "ilimitado" : `${ca.clases_total - ca.clases_usadas} clase(s) restantes`})</> : " · Sin paquete activo"}</p>
        <div className="vacio">🚧 Portal del alumno en construcción (Fase 3, Etapa 6)</div>
      </div>
      <div className="pie-cliente"><button onClick={salir}>Cerrar sesión</button></div>
    </div>
  );
}
