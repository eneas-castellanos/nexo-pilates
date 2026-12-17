import { useState } from "react";
import { useAlmacen } from "../datos/almacen.js";
import { useSesion } from "../auth/sesion.jsx";
import * as q from "../datos/consultas.js";
import { parInstructor } from "../datos/tema.js";
import Avatar from "../ui/Avatar.jsx";
import { CardAvisos, CardPoliticas } from "../ui/CardsEstudio.jsx";
import { ImgProducto } from "./admin/POS.jsx";
import { hoyStr, fechaStr, fmtFecha, fmtDinero, ahoraHM, hm } from "../utiles.js";
import Icono from "../ui/Icono.jsx";

/* Vista de alumnos (kiosko de recepción): horario, equipo y productos. Solo
 * datos públicos.
 *
 * Se llega aquí por dos caminos distintos:
 *   · el admin pulsa *Sistema → Vista alumnos* y vuelve con el mismo botón;
 *   · la tableta del mostrador entra con la cuenta del kiosko, que tiene su
 *     propio rol (Eneas, 13-dic-2026) y no alcanza nada más. Ahí el botón del
 *     pie cierra la sesión, que es lo único que cabe hacer.
 */
export default function Kiosko({ salir }) {
  const { salir: cerrarSesion } = useSesion();
  const volver = salir || cerrarSesion;
  const etiqueta = salir ? "Acceso administrador" : "Cerrar sesión";
  const t = useAlmacen();
  const [tab, setTab] = useState("clases");
  const hoy = hoyStr(), ahora = ahoraHM();
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const fs = fechaStr(new Date(Date.now() + i * 864e5));
    const clases = t.clases.filter(c => c.fecha === fs && !c.cancelada && !(fs === hoy && hm(c.hora) < ahora)).sort((a, b) => a.hora.localeCompare(b.hora));
    if (clases.length) dias.push({ i, fs, clases });
  }
  return (
    <>
      <h1 className="sr-solo">Nexo Pilates — horario, equipo y productos del estudio</h1>
      <div className="hero-cliente"><img src="/logo.svg" alt="Nexo Pilates & Functional Hub" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <div className="mini-tabs tabs-centro">{[["clases", "Clases"], ["profesores", "Profesores"], ["productos", "Productos"]].map(([v, tx]) => <button key={v} className={tab === v ? "activo" : ""} onClick={() => setTab(v)}>{tx}</button>)}</div>
      {tab === "clases" && <>
        <CardAvisos />
        {!dias.length && <div className="card"><div className="vacio">Próximamente publicaremos el horario de la semana</div></div>}
        {dias.map(({ i, fs, clases }) => <div className="card" key={fs}><h2 className="seccion-titulo">{i === 0 ? "Hoy" : i === 1 ? "Mañana" : fmtFecha(fs)}</h2>
          {clases.map(c => { const col = q.colorInst(t, c); const lug = c.capacidad - q.activos(t, c.id).length; return (
            <div className="alerta-item" key={c.id}><div className="alerta-ico" style={{ ...parInstructor(col), fontWeight: 700, fontSize: "var(--t-meta)" }}>{hm(c.hora)}</div>
              <div className="txt"><b>{q.nombreTipo(t, c)} <span className="chip gris" style={{ fontSize: "var(--t-etiqueta)", padding: "2px 8px" }}>{q.nombreCategoria(t, c)}</span></b><span style={{ color: col, fontWeight: 600 }}>{q.nombreInstructor(t, c)}</span></div>
              <span className={"chip " + (lug <= 2 ? "ambar" : "ok")}>{lug <= 0 ? "Lista de espera" : lug + " lugares"}</span></div>); })}
        </div>)}
      </>}
      {tab === "profesores" && <div className="grid grid-2">
        {!t.profesores.length && <div className="card"><div className="vacio">Muy pronto conocerás a nuestro equipo</div></div>}
        {t.profesores.filter(p => p.activo !== false).map(p => <div className="card" key={p.id}><div style={{ display: "flex", gap: 14, alignItems: "center" }}><Avatar persona={p} px={56} />
          <div><b style={{ fontSize: "var(--t-destacado)" }}>{p.nombre}</b><div style={{ color: "var(--terra)", fontSize: "var(--t-meta)", fontWeight: 600, margin: "2px 0" }}>{q.especialidadesDe(t, p).join(" · ")}</div><div style={{ color: "var(--gris)", fontSize: "var(--t-meta)" }}>{p.bio || ""}</div></div></div></div>)}
      </div>}
      {tab === "productos" && <div className="prod-grid">
        {!t.productos.length && <div className="card"><div className="vacio">Muy pronto tendremos productos disponibles</div></div>}
        {t.productos.filter(p => p.activo !== false).map(p => <div className="prod-card" key={p.id}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}><ImgProducto p={p} px={64} /><span className="chip gris">{p.categoria || "Producto"}</span></div>
          <b style={{ fontSize: "var(--t-destacado)" }}>{p.nombre}</b><span style={{ color: "var(--gris)", fontSize: "var(--t-meta)", flex: 1 }}>{p.descripcion || ""}</span>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><span className="precio">{fmtDinero(p.precio)}</span>{p.stock <= 0 ? <span className="chip rojo">Agotado</span> : p.stock <= 3 ? <span className="chip ambar">Últimas piezas</span> : <span className="chip ok">Disponible</span>}</div>
          <div style={{ fontSize: "var(--t-chico)", color: "var(--gris)" }}>Adquiérelo en recepción</div></div>)}
      </div>}
      <CardPoliticas />
      <div className="pie-cliente"><button onClick={volver}><Icono n={salir ? "ajustes" : "salir"} /> {etiqueta}</button></div>
    </>
  );
}
