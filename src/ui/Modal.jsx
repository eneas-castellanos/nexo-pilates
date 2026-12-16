import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";

const Ctx = createContext(null);

/** Un solo modal a la vez; `abrir(<Componente/>)` lo muestra, `cerrar()` lo oculta. */
export function ProveedorModal({ children }) {
  const [contenido, setContenido] = useState(null);
  const abrir = useCallback(c => setContenido(c), []);
  const cerrar = useCallback(() => setContenido(null), []);

  const caja = useRef(null);
  const previo = useRef(null);

  // Escape cierra, igual que el clic en el velo.
  useEffect(() => {
    if (!contenido) return;
    const alTeclear = e => { if (e.key === "Escape") cerrar(); };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [contenido, cerrar]);

  // EL FOCO ENTRA AL MODAL Y VUELVE DE DONDE SALIÓ.
  // Sin esto, abrir un modal dejaba el foco en el botón de la página de atrás: quien
  // navega con el teclado seguía tabulando por la lista de alumnos mientras el modal
  // le tapaba la pantalla, y al cerrarlo el foco se iba al principio del documento.
  // Se enfoca la CAJA y no el primer campo a propósito: así el lector lee de qué va
  // la ventana antes de meter a nadie a escribir, y en el celular no salta el teclado.
  // El nombre sale del primer encabezado que haya dentro —que es el título que se ve—,
  // y por eso se lee en cada apertura en vez de escribirlo en los nueve modales.
  useEffect(() => {
    if (!contenido) { previo.current = null; return; }
    previo.current = document.activeElement;
    const c = caja.current;
    if (c) {
      const tit = c.querySelector("h2,h3,h4");
      if (tit && tit.textContent.trim()) c.setAttribute("aria-label", tit.textContent.trim());
      c.focus();
    }
    return () => { const p = previo.current; if (p && p.isConnected && p.focus) p.focus(); };
  }, [contenido]);

  return (
    <Ctx.Provider value={{ abrir, cerrar }}>
      {children}
      <div className={"overlay" + (contenido ? " abierto" : "")} onMouseDown={e => { if (e.target === e.currentTarget) cerrar(); }}>
        <div className="modal" ref={caja} role="dialog" aria-modal="true" tabIndex={-1}>{contenido}</div>
      </div>
    </Ctx.Provider>
  );
}
export function useModal() { return useContext(Ctx); }
