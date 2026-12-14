/* Sesión.
 *
 * Dos caminos con la misma forma, que es de lo que se trata la paridad:
 *
 *   · sandbox (`VITE_MODO=local`): los usuarios de `acceso-local.json`, la
 *     sesión en `localStorage`. Andamio para desarrollar sin backend.
 *   · producción (`VITE_MODO=supabase`): Supabase Auth. El único dato que
 *     queda en el navegador es el token de la sesión, que es como funciona la
 *     autenticación en todas partes y no es un dato del negocio.
 *
 * Quien consume esto no sabe en cuál está: `entrar`, `salir`, `recuperar` y
 * `establecerPassword` se llaman igual y devuelven lo mismo.
 *
 * La sesión lleva `perfil_id` y `es_super` porque de ahí cuelga el acceso por
 * módulos (ver `puedeVer` en consultas.js). El perfil es lo que convierte una
 * cuenta en alguien del estudio: sin él, la RLS no deja ver absolutamente
 * nada, y la aplicación lo dice con todas sus letras en vez de enseñar una
 * pantalla vacía.
 */
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import acceso from "../datos/acceso-local.json";

export const MODO = import.meta.env.VITE_MODO || "local";
export const esSandbox = MODO === "local";
const CLAVE = "nexoSesionV2";

const Ctx = createContext(null);

/* La sesión que quedó guardada antes de que existiera el acceso por módulos no
   trae `perfil_id` ni `es_super`. Se completan por correo al leerla, para que
   nadie tenga que volver a entrar solo por eso. */
function leer() {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (!s) return null;
    if (s.perfil_id) return s;
    const u = acceso.usuarios.find(x => x.email === s.email);
    return u ? { ...s, perfil_id: u.perfil_id || null, es_super: !!u.es_super } : s;
  } catch { return null; }
}

/* El cliente de Supabase entra por import dinámico: en el sandbox no se
   descarga, y en producción queda en su propio trozo. */
const cliente = async () => (await import("../services/supabase.js")).supabase;

/* Los errores de Auth llegan en inglés y con jerga. La persona que no puede
   entrar merece una frase que le diga qué hacer. */
function enEspanol(error) {
  const m = (error && error.message) || "";
  if (/invalid login credentials/i.test(m)) return "Correo o contraseña incorrectos";
  if (/email not confirmed/i.test(m)) return "Falta confirmar tu correo: busca el mensaje de invitación";
  if (/rate limit|too many/i.test(m)) return "Demasiados intentos seguidos. Espera un minuto y vuelve a probar";
  if (/network|fetch/i.test(m)) return "No se pudo conectar. Revisa tu conexión e inténtalo otra vez";
  return m || "No se pudo iniciar sesión";
}

const SIN_PERFIL = "Tu cuenta existe, pero todavía no tiene acceso al estudio. Pídele al administrador que te lo habilite.";

export function ProveedorSesion({ children }) {
  const [sesion, setSesion] = useState(esSandbox ? leer : null);
  const [cargando, setCargando] = useState(!esSandbox);
  /* Al abrir el enlace del correo —el de invitación o el de recuperación—
     Supabase deja una sesión válida y avisa con este evento. Entonces no toca
     enseñar el escritorio: toca pedirle una contraseña, que es a lo que vino. */
  const [poniendoPassword, setPoniendoPassword] = useState(false);

  /* Producción: recoger la sesión que Supabase ya tenga guardada, y seguir
     los cambios (entrar, salir, token renovado, enlace de recuperación). */
  useEffect(() => {
    if (esSandbox) return;
    let vivo = true;
    let quitar = null;
    (async () => {
      const sb = await cliente();
      const { data } = await sb.auth.getSession();
      if (!vivo) return;
      setSesion(data.session ? await armarSesion(sb, data.session.user) : null);
      setCargando(false);
      const sus = sb.auth.onAuthStateChange(async (evento, s) => {
        if (evento === "PASSWORD_RECOVERY") setPoniendoPassword(true);
        setSesion(s ? await armarSesion(sb, s.user) : null);
      });
      quitar = () => sus.data.subscription.unsubscribe();
    })();
    return () => { vivo = false; if (quitar) quitar(); };
  }, []);

  const entrar = useCallback(async (email, password) => {
    const e = (email || "").trim().toLowerCase();

    if (esSandbox) {
      const u = acceso.usuarios.find(x => x.email === e && x.password === password);
      if (!u) return { ok: false, error: "Correo o contraseña incorrectos" };
      const s = {
        rol: u.rol, nombre: u.nombre, email: u.email,
        cliente_id: u.cliente_id || null, profesor_id: u.profesor_id || null,
        perfil_id: u.perfil_id || null, es_super: !!u.es_super,
      };
      localStorage.setItem(CLAVE, JSON.stringify(s));
      setSesion(s);
      return { ok: true, sesion: s };
    }

    const sb = await cliente();
    const { data, error } = await sb.auth.signInWithPassword({ email: e, password });
    if (error) return { ok: false, error: enEspanol(error) };
    const s = await armarSesion(sb, data.user);
    if (!s) { await sb.auth.signOut(); return { ok: false, error: SIN_PERFIL }; }
    setSesion(s);
    return { ok: true, sesion: s };
  }, []);

  const salir = useCallback(async () => {
    if (esSandbox) { localStorage.removeItem(CLAVE); setSesion(null); return; }
    const sb = await cliente();
    await sb.auth.signOut();
    setSesion(null);
  }, []);

  /* Enlace de recuperación al correo. En el sandbox no hay correo que mandar,
     así que lo dice en vez de fingir que lo mandó. */
  const recuperar = useCallback(async email => {
    const e = (email || "").trim().toLowerCase();
    if (!e) return { ok: false, error: "Escribe tu correo para mandarte el enlace" };
    if (esSandbox) {
      const hay = acceso.usuarios.some(x => x.email === e);
      return hay
        ? { ok: true, mensaje: "En el sandbox no hay correo: la contraseña de este usuario está en la pantalla de entrada." }
        : { ok: false, error: "Ese correo no está dado de alta" };
    }
    const sb = await cliente();
    const { error } = await sb.auth.resetPasswordForEmail(e, { redirectTo: window.location.origin });
    if (error) return { ok: false, error: enEspanol(error) };
    return { ok: true, mensaje: "Te mandamos un enlace a " + e + ". Revisa tu correo, y la carpeta de no deseados." };
  }, []);

  /* Poner contraseña: al llegar del correo de invitación o de recuperación, y
     también para cambiarla estando dentro. */
  const establecerPassword = useCallback(async nueva => {
    if ((nueva || "").length < 8) return { ok: false, error: "La contraseña necesita al menos 8 caracteres" };
    if (esSandbox) return { ok: false, error: "En el sandbox las contraseñas viven en acceso-local.json" };
    const sb = await cliente();
    const { error } = await sb.auth.updateUser({ password: nueva });
    if (error) return { ok: false, error: enEspanol(error) };
    setPoniendoPassword(false);
    return { ok: true, mensaje: "Contraseña actualizada" };
  }, []);

  const valor = {
    sesion, cargando, entrar, salir, recuperar, establecerPassword,
    poniendoPassword, usuariosDemo: esSandbox ? acceso.usuarios : [],
  };
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

/* Del usuario de Auth a alguien del estudio. Devuelve null si no tiene
   perfil: eso no es un error del sistema, es una cuenta sin habilitar. */
async function armarSesion(sb, user) {
  if (!user) return null;
  const { data: p } = await sb.from("perfiles")
    .select("id, rol, es_super, nombre, cliente_id, profesor_id")
    .eq("id", user.id).maybeSingle();
  if (!p) return null;

  let nombre = p.nombre || (user.user_metadata && user.user_metadata.nombre) || "";
  if (!nombre && p.cliente_id) {
    const { data: c } = await sb.from("clientes").select("nombre").eq("id", p.cliente_id).maybeSingle();
    nombre = (c && c.nombre) || "";
  }
  if (!nombre && p.profesor_id) {
    const { data: f } = await sb.from("profesores").select("nombre").eq("id", p.profesor_id).maybeSingle();
    nombre = (f && f.nombre) || "";
  }
  if (!nombre) nombre = p.rol === "kiosko" ? "Kiosko del estudio" : (user.email || "").split("@")[0];

  return {
    rol: p.rol, nombre, email: user.email,
    cliente_id: p.cliente_id, profesor_id: p.profesor_id,
    perfil_id: p.id, es_super: !!p.es_super,
  };
}

export function useSesion() { return useContext(Ctx); }
