/* EL ESCRITORIO DE ADMINISTRACIÓN, EN SU PROPIO TROZO.
 *
 * Esto vivía dentro de `App.jsx`, con las 22 vistas importadas arriba del
 * archivo. Como `App.jsx` es lo primero que carga el navegador, una alumna que
 * entraba a ver sus créditos se descargaba también el punto de venta, los
 * reportes, el editor de la sala y el módulo de usuarios: 678 KB para una
 * pantalla con un número y un botón, y encima en el teléfono y con los datos
 * que ella paga.
 *
 * Separarlo no es seguridad —lo que niega el dato es la RLS, no el trozo que
 * no se descargó—, es peso. Quien entra como alumna, instructora o kiosko ya
 * no recibe esto; quien entra como administración lo pide al vuelo, una vez,
 * y el navegador se lo queda en caché.
 */
import { useState, useEffect } from "react";
import { useSesion } from "../../auth/sesion.jsx";
import { useAlmacen } from "../../datos/almacen.js";
import { calcAlertas, puedeVer } from "../../datos/consultas.js";
import { CLAVES } from "../../datos/modulos.js";
import Kiosko from "../Kiosko.jsx";
import Layout from "./Layout.jsx";
import Inicio from "./Inicio.jsx";
import Agenda from "./Agenda.jsx";
import Clientes from "./Clientes.jsx";
import Recepcion from "./Recepcion.jsx";
import POS from "./POS.jsx";
import Pagos from "./Pagos.jsx";
import Invitados from "./Invitados.jsx";
import Profesores from "./Profesores.jsx";
import Comunidad from "./Comunidad.jsx";
import CatalogoClases from "./CatalogoClases.jsx";
import Paquetes from "./Paquetes.jsx";
import Salas from "./Salas.jsx";
import Avisos from "./Avisos.jsx";
import Eventos from "./Eventos.jsx";
import Productos from "./Productos.jsx";
import Cupones from "./Cupones.jsx";
import Egresos from "./Egresos.jsx";
import Reportes from "./Reportes.jsx";
import Respaldo from "./Respaldo.jsx";
import Colores from "./Colores.jsx";
import Usuarios from "./Usuarios.jsx";

export default function Admin() {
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
