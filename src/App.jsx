import { useState, useEffect } from "react";
import { ProveedorSesion, useSesion } from "./auth/sesion.jsx";
import { ProveedorToast } from "./ui/Toast.jsx";
import { ProveedorModal } from "./ui/Modal.jsx";
import { useAlmacen } from "./datos/almacen.js";
import { calcAlertas, colores as leerColores } from "./datos/consultas.js";
import { aplicarTema } from "./datos/tema.js";
import Login from "./vistas/Login.jsx";
import Layout from "./vistas/admin/Layout.jsx";
import Inicio from "./vistas/admin/Inicio.jsx";
import Agenda from "./vistas/admin/Agenda.jsx";
import Clientes from "./vistas/admin/Clientes.jsx";
import Recepcion from "./vistas/admin/Recepcion.jsx";
import POS from "./vistas/admin/POS.jsx";
import Pagos from "./vistas/admin/Pagos.jsx";
import Invitados from "./vistas/admin/Invitados.jsx";
import Profesores from "./vistas/admin/Profesores.jsx";
import CatalogoClases from "./vistas/admin/CatalogoClases.jsx";
import Paquetes from "./vistas/admin/Paquetes.jsx";
import Salas from "./vistas/admin/Salas.jsx";
import Avisos from "./vistas/admin/Avisos.jsx";
import Productos from "./vistas/admin/Productos.jsx";
import Cupones from "./vistas/admin/Cupones.jsx";
import Egresos from "./vistas/admin/Egresos.jsx";
import Reportes from "./vistas/admin/Reportes.jsx";
import Respaldo from "./vistas/admin/Respaldo.jsx";
import Colores from "./vistas/admin/Colores.jsx";
import PortalAlumno from "./vistas/PortalAlumno.jsx";
import PortalProfesor from "./vistas/PortalProfesor.jsx";
import Kiosko from "./vistas/Kiosko.jsx";

function Admin() {
  const t = useAlmacen();
  const [vista, setVista] = useState("inicio");
  const [params, setParams] = useState({});
  const [modoCliente, setModoCliente] = useState(false);
  const irA = (v, p = {}) => { setVista(v); setParams(p); };
  const alertas = calcAlertas(t);
  useEffect(() => { document.body.classList.toggle("modo-cliente", modoCliente); return () => document.body.classList.remove("modo-cliente"); }, [modoCliente]);
  if (modoCliente) return <main className="main"><Kiosko salir={() => setModoCliente(false)} /></main>;
  return (
    <Layout vista={vista} irA={irA} totalAlertas={alertas.total} onVistaAlumnos={() => setModoCliente(true)}>
      {vista === "inicio" && <Inicio alertas={alertas} irA={irA} />}
      {vista === "agenda" && <Agenda />}
      {vista === "clientes" && <Clientes params={params} irA={irA} />}
      {vista === "recepcion" && <Recepcion />}
      {vista === "pos" && <POS />}
      {vista === "pagos" && <Pagos alertas={alertas} />}
      {vista === "invitados" && <Invitados irA={irA} />}
      {vista === "profesores" && <Profesores />}
      {vista === "catalogoClases" && <CatalogoClases />}
      {vista === "paquetes" && <Paquetes />}
      {vista === "salas" && <Salas />}
      {vista === "avisos" && <Avisos />}
      {vista === "productos" && <Productos />}
      {vista === "cupones" && <Cupones />}
      {vista === "egresos" && <Egresos />}
      {vista === "reportes" && <Reportes />}
      {vista === "colores" && <Colores />}
      {vista === "ajustes" && <Respaldo />}
    </Layout>
  );
}

function Raiz() {
  const { sesion } = useSesion();
  const t = useAlmacen();
  const esAdmin = sesion && sesion.rol === "admin";
  // Los colores son una preferencia del estudio (tabla `config`), no del
  // navegador: se aplican en cuanto el almacén los trae y valen para los tres
  // roles. `acento` y `barra` en null son la derivación automática de siempre.
  const { lienzo, acento, barra } = leerColores(t);
  useEffect(() => { aplicarTema(lienzo, { acento, barra }); }, [lienzo, acento, barra]);
  useEffect(() => { document.body.classList.toggle("modo-cliente", !esAdmin); }, [esAdmin]);
  if (!sesion) return <main className="main"><Login /></main>;
  if (sesion.rol === "alumno") return <main className="main"><PortalAlumno /></main>;
  if (sesion.rol === "instructor") return <main className="main"><PortalProfesor /></main>;
  return <Admin />;
}

export default function App() {
  return (
    <ProveedorToast><ProveedorSesion><ProveedorModal><Raiz /></ProveedorModal></ProveedorSesion></ProveedorToast>
  );
}
