import { useState, useEffect } from "react";
import { ProveedorSesion, useSesion } from "./auth/sesion.jsx";
import { ProveedorToast } from "./ui/Toast.jsx";
import { ProveedorModal } from "./ui/Modal.jsx";
import { useAlmacen } from "./datos/almacen.js";
import { calcAlertas } from "./datos/consultas.js";
import Login from "./vistas/Login.jsx";
import Layout from "./vistas/admin/Layout.jsx";
import Inicio from "./vistas/admin/Inicio.jsx";
import Agenda from "./vistas/admin/Agenda.jsx";
import Clientes from "./vistas/admin/Clientes.jsx";
import POS from "./vistas/admin/POS.jsx";
import Pagos from "./vistas/admin/Pagos.jsx";
import Pendiente from "./vistas/admin/Pendiente.jsx";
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
      {vista === "pos" && <POS />}
      {vista === "pagos" && <Pagos alertas={alertas} />}
      {!["inicio", "agenda", "clientes", "pos", "pagos"].includes(vista) && <Pendiente vista={vista} params={params} />}
    </Layout>
  );
}

function Raiz() {
  const { sesion } = useSesion();
  const esAdmin = sesion && sesion.rol === "admin";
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
