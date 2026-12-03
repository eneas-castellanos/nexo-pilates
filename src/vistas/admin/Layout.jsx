import { useState } from "react";
import { useSesion } from "../../auth/sesion.jsx";
import Icono from "../../ui/Icono.jsx";

// [id de vista, etiqueta, icono de src/ui/Icono.jsx]
export const GRUPOS = [
  { g: "personas", titulo: "Personas", items: [["recepcion", "Recepción", "recepcion"], ["clientes", "Alumnos", "alumnos"], ["invitados", "Invitados", "invitados"], ["profesores", "Profesores", "profesores"]] },
  { g: "estudio", titulo: "Estudio", items: [["catalogoClases", "Catálogo clases", "catalogo"], ["paquetes", "Paquetes de Clases", "paquetes"], ["salas", "Áreas del estudio", "areas"], ["avisos", "Avisos", "avisos"]] },
  { g: "ventas", titulo: "Ventas", items: [["pos", "Punto de venta", "pos"], ["productos", "Productos", "productos"], ["cupones", "Cupones", "cupones"], ["pagos", "Pagos", "pagos"]] },
  { g: "finanzas", titulo: "Finanzas", items: [["egresos", "Egresos", "egresos"], ["reportes", "Reportes", "reportes"]] },
];

function leerGrupos() { try { return JSON.parse(localStorage.getItem("nexoMenuGrupos") || "{}"); } catch { return {}; } }

export default function Layout({ vista, irA, totalAlertas, onVistaAlumnos, children }) {
  const { salir } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const [plegados, setPlegados] = useState(leerGrupos);

  function togglePlegado(g) {
    const n = { ...plegados, [g]: !plegados[g] };
    setPlegados(n); localStorage.setItem("nexoMenuGrupos", JSON.stringify(n));
  }
  function nav(v) {
    // Acordeón: al entrar a una vista de un grupo se abre ese grupo y se pliegan los demás
    const grupo = GRUPOS.find(gr => gr.items.some(([id]) => id === v));
    if (grupo) { const n = {}; GRUPOS.forEach(gr => { n[gr.g] = gr.g !== grupo.g; }); n.sistema = plegados.sistema; setPlegados(n); localStorage.setItem("nexoMenuGrupos", JSON.stringify(n)); }
    setAbierto(false); irA(v);
  }
  const btn = (id, contenido) => <button key={id} className={"nav-btn" + (vista === id ? " active" : "")} onClick={() => nav(id)}>{contenido}</button>;
  const nav2 = (id, tx, ico) => btn(id, <><Icono n={ico} /> {tx}</>);

  return (
    <div className="app">
      <nav className={"sidebar" + (abierto ? " abierto" : "")}>
        {/* Las dos versiones del logotipo van en el árbol y el CSS enseña la que
            toca según `:root[data-barra]`, que `aplicarTema()` pone al día. Así la
            vista previa de Sistema → Colores cambia el logotipo en el momento, sin
            esperar a que se guarde. La regla es la del manual: sobre fondo claro el
            logotipo va en tono oscuro y al revés. */}
        <div className="logo-box" role="img" aria-label="Nexo Pilates & Functional Hub">
          <span className="logo-par logo-blanco">
            <img className="logo-amplio" src="/logo-apilado-blanco.svg" alt="" />
            <img className="logo-compacto" src="/isotipo-blanco.svg" alt="" />
          </span>
          <span className="logo-par logo-tinta">
            <img className="logo-amplio" src="/logo-apilado.svg" alt="" />
            <img className="logo-compacto" src="/isotipo.svg" alt="" />
          </span>
        </div>
        <button className="hamb" aria-label="Menú" onClick={() => setAbierto(a => !a)}><Icono n="menu" t={22} /></button>
        <div className="lema">Donde la tensión se convierte en placer</div>
        {btn("inicio", <><Icono n="inicio" /> Inicio {totalAlertas ? <span className="badge">{totalAlertas}</span> : null}</>)}
        {nav2("agenda", "Agenda", "agenda")}
        {GRUPOS.map(gr => (
          <div className={"nav-grupo" + (plegados[gr.g] ? " plegado" : "")} key={gr.g}>
            <button className="nav-grupo-tit" type="button" onClick={() => togglePlegado(gr.g)}>{gr.titulo} <span className="flecha">▾</span></button>
            <div className="nav-grupo-items">{gr.items.map(([id, tx, ico]) => nav2(id, tx, ico))}</div>
          </div>
        ))}
        <div className="nav-esp" style={{ flex: 1 }} />
        <div className={"nav-grupo" + (plegados.sistema ? " plegado" : "")}>
          <button className="nav-grupo-tit" type="button" onClick={() => togglePlegado("sistema")}>Sistema <span className="flecha">▾</span></button>
          <div className="nav-grupo-items">
            <button className="nav-btn" onClick={() => { setAbierto(false); onVistaAlumnos(); }}><Icono n="ojo" /> Vista alumnos</button>
            {nav2("colores", "Colores", "colores")}
            {nav2("ajustes", "Respaldo", "ajustes")}
          </div>
        </div>
        <button className="nav-btn" onClick={salir}><Icono n="salir" /> Cerrar sesión</button>
        <div id="syncEstado" style={{ fontSize: 11, letterSpacing: ".8px", textAlign: "center", padding: "8px 4px 2px", color: "var(--barra-tenue)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          {import.meta.env.VITE_MODO === "local" || !import.meta.env.VITE_MODO
            ? <><Icono n="local" t={13} /> sandbox local</>
            : <><Icono n="nube" t={13} /> Supabase</>}
        </div>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
