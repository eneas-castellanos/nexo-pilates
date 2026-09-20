import { createContext, useContext, useState, useCallback } from "react";

const Ctx = createContext(null);

/** Un solo modal a la vez; `abrir(<Componente/>)` lo muestra, `cerrar()` lo oculta. */
export function ProveedorModal({ children }) {
  const [contenido, setContenido] = useState(null);
  const abrir = useCallback(c => setContenido(c), []);
  const cerrar = useCallback(() => setContenido(null), []);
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
