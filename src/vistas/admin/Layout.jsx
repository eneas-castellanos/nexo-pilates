import { useState } from "react";
import { useSesion } from "../../auth/sesion.jsx";
import { useAlmacen } from "../../datos/almacen.js";
import { puedeVer, moduloEnBeta } from "../../datos/consultas.js";
import { GRUPOS, MODULOS_SISTEMA } from "../../datos/modulos.js";
import Icono from "../../ui/Icono.jsx";
import Beta from "../../ui/Beta.jsx";

/* El menú sale de `src/datos/modulos.js`, que es la misma lista con la que se
   siembra la tabla `modulos` de la base. Así la pantalla de accesos no puede
   ofrecer un renglón que no existe ni olvidarse de uno nuevo.

   Lo que aquí se esconde es el botón, no el dato: quien sepa pedirlo lo
   obtiene igual si la RLS no se lo niega. Esta es la comodidad; la seguridad
   está en Postgres. */
export { GRUPOS };

function leerGrupos() { try { return JSON.parse(localStorage.getItem("nexoMenuGrupos") || "{}"); } catch { return {}; } }

export default function Layout({ vista, irA, totalAlertas, onVistaAlumnos, children }) {
  const { salir, sesion } = useSesion();
  const tablas = useAlmacen();
  const ve = clave => puedeVer(tablas, sesion, clave);
  const grupos = GRUPOS.map(gr => ({ ...gr, items: gr.items.filter(([id]) => ve(id)) })).filter(gr => gr.items.length);
  const sistema = MODULOS_SISTEMA.filter(m => ve(m.clave));
  const [abierto, setAbierto] = useState(false);
  const [plegados, setPlegados] = useState(leerGrupos);

  function togglePlegado(g) {
    const n = { ...plegados, [g]: !plegados[g] };
    setPlegados(n); localStorage.setItem("nexoMenuGrupos", JSON.stringify(n));
  }
  function nav(v) {
    // Acordeón: al entrar a una vista de un grupo se abre ese grupo y se pliegan los demás
    const grupo = grupos.find(gr => gr.items.some(([id]) => id === v));
    if (grupo) { const n = {}; grupos.forEach(gr => { n[gr.g] = gr.g !== grupo.g; }); n.sistema = plegados.sistema; setPlegados(n); localStorage.setItem("nexoMenuGrupos", JSON.stringify(n)); }
    setAbierto(false); irA(v);
  }
  const btn = (id, contenido) => <button key={id} className={"nav-btn" + (vista === id ? " active" : "")} onClick={() => nav(id)}>{contenido}</button>;
  /* El distintivo de un módulo entero sale de `modulos.en_beta`, el mismo dato
     que decide quién lo ve, y no de una marca escrita aquí: si fueran dos
     cosas, el menú podría decir «beta» de algo que ya dejó de serlo. Hasta hoy
     la barra no lo pintaba nunca, así que un módulo en beta se veía igual que
     cualquier otro justo donde más se mira. */
  const nav2 = (id, tx, ico) => btn(id, <><Icono n={ico} /> {tx}{moduloEnBeta(tablas, id) && <Beta />}</>);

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
        {ve("inicio") && btn("inicio", <><Icono n="inicio" /> Inicio {totalAlertas ? <span className="badge">{totalAlertas}</span> : null}</>)}
        {ve("agenda") && nav2("agenda", "Agenda", "agenda")}
        {grupos.map(gr => (
          <div className={"nav-grupo" + (plegados[gr.g] ? " plegado" : "")} key={gr.g}>
            <button className="nav-grupo-tit" type="button" onClick={() => togglePlegado(gr.g)}>{gr.titulo} <span className="flecha">▾</span></button>
            <div className="nav-grupo-items">{gr.items.map(([id, tx, ico]) => nav2(id, tx, ico))}</div>
          </div>
        ))}
        <div className="nav-esp" style={{ flex: 1 }} />
        {sistema.length > 0 && (
          <div className={"nav-grupo" + (plegados.sistema ? " plegado" : "")}>
            <button className="nav-grupo-tit" type="button" onClick={() => togglePlegado("sistema")}>Sistema <span className="flecha">▾</span></button>
            <div className="nav-grupo-items">
              {sistema.map(m => (m.clave === "vistaAlumnos"
                ? <button key={m.clave} className="nav-btn" onClick={() => { setAbierto(false); onVistaAlumnos(); }}><Icono n={m.ico} /> {m.etiqueta}</button>
                : nav2(m.clave, m.etiqueta, m.ico)))}
            </div>
          </div>
        )}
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
