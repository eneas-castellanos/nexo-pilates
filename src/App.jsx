import { useState, useEffect } from "react";
import { ProveedorSesion, useSesion } from "./auth/sesion.jsx";
import { ProveedorToast } from "./ui/Toast.jsx";
import { ProveedorModal } from "./ui/Modal.jsx";
import { useAlmacen, useEstadoAlmacen, almacen, ES_LOCAL } from "./datos/almacen.js";
import { calcAlertas, colores as leerColores, puedeVer } from "./datos/consultas.js";
import { CLAVES } from "./datos/modulos.js";
import { aplicarTema } from "./datos/tema.js";
import Icono from "./ui/Icono.jsx";
import Login from "./vistas/Login.jsx";
import NuevaPassword from "./vistas/NuevaPassword.jsx";
import Layout from "./vistas/admin/Layout.jsx";
import Inicio from "./vistas/admin/Inicio.jsx";
import Agenda from "./vistas/admin/Agenda.jsx";
import Clientes from "./vistas/admin/Clientes.jsx";
import Recepcion from "./vistas/admin/Recepcion.jsx";
import POS from "./vistas/admin/POS.jsx";
import Pagos from "./vistas/admin/Pagos.jsx";
import Invitados from "./vistas/admin/Invitados.jsx";
import Profesores from "./vistas/admin/Profesores.jsx";
import Comunidad from "./vistas/admin/Comunidad.jsx";
import CatalogoClases from "./vistas/admin/CatalogoClases.jsx";
import Paquetes from "./vistas/admin/Paquetes.jsx";
import Salas from "./vistas/admin/Salas.jsx";
import Avisos from "./vistas/admin/Avisos.jsx";
import Eventos from "./vistas/admin/Eventos.jsx";
import Productos from "./vistas/admin/Productos.jsx";
import Cupones from "./vistas/admin/Cupones.jsx";
import Egresos from "./vistas/admin/Egresos.jsx";
import Reportes from "./vistas/admin/Reportes.jsx";
import Respaldo from "./vistas/admin/Respaldo.jsx";
import Colores from "./vistas/admin/Colores.jsx";
import Usuarios from "./vistas/admin/Usuarios.jsx";
import PortalAlumno from "./vistas/PortalAlumno.jsx";
import PortalProfesor from "./vistas/PortalProfesor.jsx";
import Kiosko from "./vistas/Kiosko.jsx";

function Admin() {
  const t = useAlmacen();
  const { sesion } = useSesion();
  const [vista, setVista] = useState("inicio");
  const [params, setParams] = useState({});
  const [modoCliente, setModoCliente] = useState(false);
  const irA = (v, p = {}) => { setVista(v); setParams(p); };
  const alertas = calcAlertas(t);
  /* El menú ya esconde lo que esta persona no tiene, pero la vista se elige
     aquí: si alguien llega a una pantalla que no le toca —por un enlace de
     otra pantalla, o porque se la quitaron mientras la tenía abierta— se le
     lleva a la primera que sí. Esto es comodidad, no seguridad: el dato lo
     niega la RLS. */
  const ve = c => puedeVer(t, sesion, c);
  const visible = ve(vista) ? vista : CLAVES.find(ve) || null;
  useEffect(() => { document.body.classList.toggle("modo-cliente", modoCliente); return () => document.body.classList.remove("modo-cliente"); }, [modoCliente]);
  if (modoCliente) return <main className="main"><Kiosko salir={() => setModoCliente(false)} /></main>;
  if (!visible) return (
    <Layout vista="" irA={irA} totalAlertas={0} onVistaAlumnos={() => setModoCliente(true)}>
      <div className="card"><div className="vacio">Tu cuenta no tiene ningún módulo asignado. Pídele al super administrador que te dé acceso.</div></div>
    </Layout>
  );
  const vis = visible;
  return (
    <Layout vista={vis} irA={irA} totalAlertas={alertas.total} onVistaAlumnos={() => setModoCliente(true)}>
      {vis === "inicio" && <Inicio alertas={alertas} irA={irA} />}
      {vis === "agenda" && <Agenda />}
      {vis === "clientes" && <Clientes params={params} irA={irA} />}
      {vis === "recepcion" && <Recepcion />}
      {vis === "pos" && <POS />}
      {vis === "pagos" && <Pagos alertas={alertas} />}
      {vis === "invitados" && <Invitados irA={irA} />}
      {vis === "profesores" && <Profesores />}
      {vis === "comunidad" && <Comunidad />}
      {vis === "catalogoClases" && <CatalogoClases />}
      {vis === "paquetes" && <Paquetes />}
      {vis === "salas" && <Salas />}
      {vis === "avisos" && <Avisos />}
      {vis === "eventos" && <Eventos />}
      {vis === "productos" && <Productos />}
      {vis === "cupones" && <Cupones />}
      {vis === "egresos" && <Egresos />}
      {vis === "reportes" && <Reportes />}
      {vis === "colores" && <Colores />}
      {vis === "ajustes" && <Respaldo />}
      {vis === "usuarios" && <Usuarios />}
    </Layout>
  );
}

/* Cada cuánto se vuelve a mirar la base.
 *
 * La aplicación es colaborativa: alguien más está capturando al mismo tiempo
 * desde el mostrador o desde su casa. Un minuto es suficiente para un estudio
 * —no es un tablero de bolsa— y no castiga la batería de la tableta. Lo que
 * de verdad impide que dos personas se peleen un lugar no es esto, es el
 * candado de la base. */
const CADA = 60_000;

function Raiz() {
  const { sesion, cargando, poniendoPassword } = useSesion();
  const t = useAlmacen();
  const est = useEstadoAlmacen();
  const perfilId = sesion ? sesion.perfil_id : null;

  /* Traer el estudio al entrar, y soltarlo al salir: quien use esta
     computadora después no hereda lo que vio el anterior. */
  useEffect(() => {
    if (ES_LOCAL) return;
    if (perfilId) almacen.conectar();
    else almacen.desconectar();
  }, [perfilId]);

  /* Lo que capturan los demás. También al volver a la pestaña, que es cuando
     de verdad importa: se vuelve del teléfono y se quiere ver lo de ahora. */
  useEffect(() => {
    if (ES_LOCAL || !perfilId) return;
    const reloj = setInterval(() => almacen.refrescar(), CADA);
    const alVolver = () => { if (document.visibilityState === "visible") almacen.refrescar(); };
    document.addEventListener("visibilitychange", alVolver);
    return () => { clearInterval(reloj); document.removeEventListener("visibilitychange", alVolver); };
  }, [perfilId]);
  const esAdmin = sesion && sesion.rol === "admin";
  // Los colores son una preferencia del estudio (tabla `config`), no del
  // navegador: se aplican en cuanto el almacén los trae y valen para los tres
  // roles. `acento` y `barra` en null son la derivación automática de siempre.
  const { lienzo, acento, barra } = leerColores(t);
  useEffect(() => { aplicarTema(lienzo, { acento, barra }); }, [lienzo, acento, barra]);
  useEffect(() => { document.body.classList.toggle("modo-cliente", !esAdmin); }, [esAdmin]);
  /* Producción: Supabase tarda un instante en devolver la sesión guardada. Sin
     esto se vería el login un parpadeo antes de entrar, en cada recarga. */
  if (cargando) return <main className="main"><div className="card" style={{ maxWidth: 420, margin: "80px auto" }}><div className="vacio">Entrando…</div></div></main>;
  /* Quien llega del correo tiene sesión válida, pero no viene a ver el
     escritorio: viene a poner su contraseña. Primero eso. */
  if (poniendoPassword) return <main className="main"><NuevaPassword /></main>;
  if (!sesion) return <main className="main"><Login /></main>;
  /* Con sesión pero sin datos todavía: las pantallas dan por hecho que las
     tablas están, y una a medio traer se vería como un estudio vacío. */
  if (!est.listo) return <main className="main"><div className="card" style={{ maxWidth: 460, margin: "80px auto" }}>
    <div className="vacio">{est.error ? "No se pudo traer el estudio" : "Trayendo el estudio…"}</div>
    {est.error && <p className="pol-nota" style={{ textAlign: "center" }}>{est.error}</p>}
    {est.error && <div className="pie"><button className="btn" onClick={() => almacen.conectar()}>Reintentar</button></div>}
  </div></main>;
  if (sesion.rol === "alumno") return <main className="main"><PortalAlumno /></main>;
  if (sesion.rol === "instructor") return <main className="main"><PortalProfesor /></main>;
  /* El kiosko tiene cuenta propia (decisión de Eneas, 13-dic-2026): la tableta
     del mostrador entra con un rol que solo alcanza horario, equipo y
     productos, y no con la sesión de administración. */
  if (sesion.rol === "kiosko") return <main className="main"><Kiosko /></main>;
  return <><AvisoGuardado /><Admin /></>;
}

/* Cuando algo no se guardó, se dice. Es la contraparte honesta de que la
 * pantalla responda al instante: si el cambio se pintó y luego la base lo
 * rechazó, callarlo dejaría a alguien creyendo que cobró un pago que no
 * existe. */
function AvisoGuardado() {
  const est = useEstadoAlmacen();
  if (!est.aviso) return null;
  return (
    <div className="aviso-guardado">
      <Icono n="alerta" t={16} /> <span>{est.aviso}</span>
      <button className="btn mini sec" onClick={() => almacen.descartarAviso()}>Entendido</button>
    </div>
  );
}

export default function App() {
  return (
    <ProveedorToast><ProveedorSesion><ProveedorModal><Raiz /></ProveedorModal></ProveedorSesion></ProveedorToast>
  );
}
