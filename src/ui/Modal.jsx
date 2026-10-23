import { createContext, useContext, useState, useCallback, useEffect } from "react";

const Ctx = createContext(null);

/** Un solo modal a la vez; `abrir(<Componente/>)` lo muestra, `cerrar()` lo oculta. */
export function ProveedorModal({ children }) {
  const [contenido, setContenido] = useState(null);
  const abrir = useCallback(c => setContenido(c), []);
  const cerrar = useCallback(() => setContenido(null), []);

  // Escape cierra, igual que el clic en el velo.
  useEffect(() => {
    if (!contenido) return;
    const alTeclear = e => { if (e.key === "Escape") cerrar(); };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [contenido, cerrar]);

  return (
    <Ctx.Provider value={{ abrir, cerrar }}>
      {children}
      <div className={"overlay" + (contenido ? " abierto" : "")} onMouseDown={e => { if (e.target === e.currentTarget) cerrar(); }}>
        <div className="modal">{contenido}</div>
      </div>
    </Ctx.Provider>
  );
}
export function useModal() { return useContext(Ctx); }
