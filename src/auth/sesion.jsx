// Sesión. Sandbox: usuarios de desarrollo de acceso-local.json. Producción (Etapa 4): Supabase Auth + perfiles.
import { createContext, useContext, useState, useCallback } from "react";
import acceso from "../datos/acceso-local.json";

export const MODO = import.meta.env.VITE_MODO || "local";
export const esSandbox = MODO === "local";
const CLAVE = "nexoSesionV2";

const Ctx = createContext(null);

function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch { return null; } }

export function ProveedorSesion({ children }) {
  const [sesion, setSesion] = useState(leer);

  const entrar = useCallback(async (email, password) => {
    const e = (email || "").trim().toLowerCase();
    const u = acceso.usuarios.find(x => x.email === e && x.password === password);
    if (!u) return { ok: false, error: "Correo o contraseña incorrectos" };
    const s = { rol: u.rol, nombre: u.nombre, email: u.email, cliente_id: u.cliente_id || null, profesor_id: u.profesor_id || null };
    localStorage.setItem(CLAVE, JSON.stringify(s));
    setSesion(s);
    return { ok: true, sesion: s };
  }, []);

  const salir = useCallback(() => { localStorage.removeItem(CLAVE); setSesion(null); }, []);

  return <Ctx.Provider value={{ sesion, entrar, salir, usuariosDemo: esSandbox ? acceso.usuarios : [] }}>{children}</Ctx.Provider>;
}

export function useSesion() { return useContext(Ctx); }
