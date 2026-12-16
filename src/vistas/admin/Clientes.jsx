import { useState, useEffect } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import { useModal } from "../../ui/Modal.jsx";
import Avatar from "../../ui/Avatar.jsx";
import ModalCliente from "./ModalCliente.jsx";
import ModalPerfil from "./ModalPerfil.jsx";
import ModalVenta from "./ModalVenta.jsx";
import { fmtFecha } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";

/** Lista de alumnos con búsqueda; abre perfil, venta o edición. `params` llega desde otras vistas (clienteId, venta). */
export default function Clientes({ params, irA }) {
  const t = useAlmacen();
  const { abrir } = useModal();
  const [filtro, setFiltro] = useState("");
  useEffect(() => {
    if (params && params.clienteId) abrir(params.venta ? <ModalVenta clienteId={params.clienteId} /> : <ModalPerfil clienteId={params.clienteId} />);
  }, [params, abrir]);
  const f = filtro.toLowerCase();
  const lista = t.clientes.filter(c => c.nombre.toLowerCase().includes(f) || String(c.telefono || "").includes(f) || String(c.codigo || "").includes(f)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  return (
    <>
      <h1 className="page-title">Alumnos</h1><div className="page-sub">{t.clientes.length} registrados</div>
      <div className="toolbar"><input type="search" aria-label="Buscar alumno por nombre, teléfono o código" placeholder="Buscar por nombre, teléfono o código…" value={filtro} onChange={e => setFiltro(e.target.value)} />
        <div className="esp" /><button className="btn" onClick={() => abrir(<ModalCliente alTerminar={irA} />)}>+ Nuevo alumno</button></div>
      <div className="card"><table className="tabla-apilada"><thead><tr><th>Nombre</th><th>Teléfono</th><th>Paquete activo</th><th>{q.Unidad(t)}</th><th>Vence</th><th></th></tr></thead><tbody>
        {!lista.length && <tr><td colSpan={6} className="vacio">{t.clientes.length ? "Sin resultados" : "Sin alumnos todavía. Da de alta al primero con el botón de arriba."}</td></tr>}
        {lista.map(c => { const ca = q.compraActiva(t, c.id); const al = q.alertaSaludDe(t, c.id); return (
          <tr key={c.id}><td className="col-nombre"><Avatar persona={c} /><b>{c.nombre}</b>{al && al.tiene_restriccion && <span title={al.nota_breve || "Restricción física"}> <Icono n="alerta" t={14} /></span>}</td><td data-col="Teléfono">{c.telefono || "—"}</td>
            <td data-col="Paquete">{ca ? ca.nombre_paquete : <span className="chip gris">Sin paquete</span>}</td>
            <td data-col={q.Unidad(t)}>{ca ? (ca.clases_total >= 999 ? "Ilimitado" : (ca.clases_total - ca.clases_usadas) + " de " + ca.clases_total) : "—"}</td>
            <td data-col="Vence">{ca ? (q.esPendiente(ca) ? <span className="chip azul"><Icono n="reloj" /> Al 1er uso</span> : fmtFecha(ca.fecha_vence)) : "—"}</td>
            <td><div className="acciones"><button className="btn mini sec" onClick={() => abrir(<ModalPerfil clienteId={c.id} />)}>Perfil</button><button className="btn mini sec" onClick={() => abrir(<ModalVenta clienteId={c.id} />)}>Vender paquete</button><button aria-label="Editar alumno" className="btn mini ghost" onClick={() => abrir(<ModalCliente clienteId={c.id} />)}><Icono n="editar" t={15} /></button></div></td></tr>); })}
      </tbody></table></div>
    </>
  );
}
