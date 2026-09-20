import { createContext, useContext, useState, useRef, useCallback } from "react";

const Ctx = createContext(() => {});

export function ProveedorToast({ children }) {
  const [msg, setMsg] = useState("");
  const [ver, setVer] = useState(false);
  const timer = useRef(null);
  const toast = useCallback(m => {
    setMsg(m); setVer(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVer(false), 2500);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className={"toast" + (ver ? " ver" : "")}>{msg}</div>
    </Ctx.Provider>
  );
}
export function useToast() { return useContext(Ctx); }
