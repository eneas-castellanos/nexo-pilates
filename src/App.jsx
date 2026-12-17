import { useEffect, lazy, Suspense } from "react";
import { ProveedorSesion, useSesion } from "./auth/sesion.jsx";
import { ProveedorToast } from "./ui/Toast.jsx";
import { ProveedorModal } from "./ui/Modal.jsx";
import { useAlmacen, useEstadoAlmacen, almacen, ES_LOCAL } from "./datos/almacen.js";
import { colores as leerColores } from "./datos/consultas.js";
import { aplicarTema } from "./datos/tema.js";
import Icono from "./ui/Icono.jsx";

/* CADA ROL PIDE SU PANTALLA Y NADA MÁS.
 * El acceso y la pantalla de contraseña nueva siguen arriba, cargadas de una:
 * son lo primero que se ve y partirlas solo añadiría una espera antes del
 * login. Lo demás se trae cuando se sabe quién entró. */
const Escritorio = lazy(() => import("./vistas/admin/Escritorio.jsx"));
const PortalAlumno = lazy(() => import("./vistas/PortalAlumno.jsx"));
const PortalProfesor = lazy(() => import("./vistas/PortalProfesor.jsx"));
const Kiosko = lazy(() => import("./vistas/Kiosko.jsx"));
import Login from "./vistas/Login.jsx";
import NuevaPassword from "./vistas/NuevaPassword.jsx";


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
  /* Qué pantalla es, para que el CSS sepa a qué distancia se va a leer: la
     escala tipográfica cuelga de aquí (ver «tres distancias de lectura» en
     estilos.css). Es un dato de presentación y nada más; lo que alguien puede
     ver lo decide la RLS, no este atributo. */
  useEffect(() => {
    document.body.dataset.pantalla = sesion ? sesion.rol : "acceso";
    return () => { delete document.body.dataset.pantalla; };
  }, [sesion]);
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
  return <><AvisoGuardado /><Escritorio /></>;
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
    <ProveedorToast><ProveedorSesion><ProveedorModal>
      {/* El trozo de cada rol llega en un instante y desde la caché a partir de
          la segunda vez; el cartón es el mismo de «Entrando…» para que el
          arranque no cambie de cara a mitad de camino. */}
      <Suspense fallback={<main className="main"><div className="card" style={{ maxWidth: 420, margin: "80px auto" }}><div className="vacio">Entrando…</div></div></main>}>
        <Raiz />
      </Suspense>
    </ProveedorModal></ProveedorSesion></ProveedorToast>
  );
}
