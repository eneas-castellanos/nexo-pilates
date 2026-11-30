import { useState } from "react";
import { useSesion } from "../../auth/sesion.jsx";

export const GRUPOS = [
  { g: "personas", titulo: "Personas", items: [["recepcion", "🎫 Recepción"], ["clientes", "👥 Alumnos"], ["invitados", "🤝 Invitados"], ["profesores", "🧘 Profesores"]] },
  { g: "estudio", titulo: "Estudio", items: [["catalogoClases", "📚 Catálogo clases"], ["paquetes", "🎟️ Paquetes de Clases"], ["salas", "🛋️ Áreas del estudio"], ["avisos", "📣 Avisos"]] },
  { g: "ventas", titulo: "Ventas", items: [["pos", "🛒 Punto de venta"], ["productos", "🛍️ Productos"], ["cupones", "🎫 Cupones"], ["pagos", "💳 Pagos"]] },
  { g: "finanzas", titulo: "Finanzas", items: [["egresos", "📉 Egresos"], ["reportes", "📊 Reportes"]] },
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

  return (
    <div className="app">
      <nav className={"sidebar" + (abierto ? " abierto" : "")}>
        <div className="logo-box">
          <img className="logo-amplio" src="/logo-apilado-blanco.svg" alt="Nexo Pilates & Functional Hub" />
          <img className="logo-compacto" src="/isotipo-blanco.svg" alt="Nexo Pilates & Functional Hub" />
        </div>
        <button className="hamb" aria-label="Menú" onClick={() => setAbierto(a => !a)}>☰</button>
        <div className="lema">Donde la tensión se convierte en placer</div>
        {btn("inicio", <>🏠 Inicio {totalAlertas ? <span className="badge">{totalAlertas}</span> : null}</>)}
        {btn("agenda", "📅 Agenda")}
        {GRUPOS.map(gr => (
          <div className={"nav-grupo" + (plegados[gr.g] ? " plegado" : "")} key={gr.g}>
            <button className="nav-grupo-tit" type="button" onClick={() => togglePlegado(gr.g)}>{gr.titulo} <span className="flecha">▾</span></button>
            <div className="nav-grupo-items">{gr.items.map(([id, tx]) => btn(id, tx))}</div>
          </div>
        ))}
        <div className="nav-esp" style={{ flex: 1 }} />
        <div className={"nav-grupo" + (plegados.sistema ? " plegado" : "")}>
          <button className="nav-grupo-tit" type="button" onClick={() => togglePlegado("sistema")}>Sistema <span className="flecha">▾</span></button>
          <div className="nav-grupo-items">
            <button className="nav-btn" onClick={() => { setAbierto(false); onVistaAlumnos(); }}>👁️ Vista alumnos</button>
            {btn("ajustes", "⚙️ Respaldo")}
          </div>
        </div>
        <button className="nav-btn" onClick={salir}>🚪 Cerrar sesión</button>
        <div id="syncEstado" style={{ fontSize: 11, letterSpacing: ".8px", textAlign: "center", padding: "8px 4px 2px", color: "rgba(255,255,255,.55)" }}>
          {import.meta.env.VITE_MODO === "local" || !import.meta.env.VITE_MODO ? "💾 sandbox local" : "☁️ Supabase"}
        </div>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
