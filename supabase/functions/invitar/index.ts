/* Edge Function `invitar` — crea la cuenta y devuelve el enlace.
 *
 * Existe por una sola razón: crear una cuenta necesita la llave secreta de
 * Supabase, y esa **jamás** puede estar en el navegador. Aquí sí: vive en las
 * variables de la función y no sale de este archivo.
 *
 * Qué hace, en orden:
 *   1. comprueba quién llama —y que tenga derecho a invitar—;
 *   2. genera el enlace de invitación con el rol dentro;
 *   3. deja constancia en `invitaciones`;
 *   4. devuelve el enlace, que la aplicación mete en un WhatsApp.
 *
 * NO manda el mensaje. Eso lo hace una persona desde el teléfono del estudio
 * (decisión de Eneas, 13-dic-2026): sin cuenta de Meta Business, sin
 * plantillas que aprobar y sin costo por mensaje.
 *
 * Desplegar: Supabase → Edge Functions → Deploy a new function → pegar esto.
 * No necesita variables: `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` ya
 * existen dentro de las funciones.
 */
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ROLES = ["admin", "instructor", "alumno", "kiosko"];

const respuesta = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return respuesta({ error: "Solo POST" }, 405);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  /* 1. Quién llama.
   *
   * Esto no es un trámite: sin esta comprobación, cualquiera con la llave
   * publicable —que viaja en el JavaScript de la página, a la vista de todos—
   * podría crearse una cuenta de administrador. El token se valida contra
   * Auth, no se cree lo que diga el cuerpo de la petición. */
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return respuesta({ error: "Falta la sesión" }, 401);

  const { data: quien, error: errUser } = await admin.auth.getUser(token);
  if (errUser || !quien?.user) return respuesta({ error: "Sesión no válida" }, 401);

  const { data: perfil } = await admin
    .from("perfiles").select("id, rol, es_super")
    .eq("id", quien.user.id).maybeSingle();

  if (!perfil || perfil.rol !== "admin") {
    return respuesta({ error: "Solo administración invita a alguien" }, 403);
  }

  let cuerpo: Record<string, unknown>;
  try { cuerpo = await req.json(); } catch { return respuesta({ error: "Cuerpo mal formado" }, 400); }

  const rol = String(cuerpo.rol ?? "");
  const email = String(cuerpo.email ?? "").trim().toLowerCase();
  const nombre = String(cuerpo.nombre ?? "").trim();
  const telefono = cuerpo.telefono ? String(cuerpo.telefono) : null;
  const cliente_id = cuerpo.cliente_id ? String(cuerpo.cliente_id) : null;
  const profesor_id = cuerpo.profesor_id ? String(cuerpo.profesor_id) : null;
  const redirectTo = cuerpo.redirectTo ? String(cuerpo.redirectTo) : undefined;

  if (!ROLES.includes(rol)) return respuesta({ error: "Ese rol no existe" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return respuesta({ error: "Correo no válido" }, 400);

  /* Un administrador más solo lo hace el super admin. Quien reparte el poder
     no puede ser cualquiera que ya lo tenga, o el reparto deja de significar
     algo en cuanto haya un descuido. */
  if (rol === "admin" && !perfil.es_super) {
    return respuesta({ error: "Solo el super administrador invita a administración" }, 403);
  }

  /* 2. El enlace. `generateLink` crea la cuenta y **no manda ningún correo**:
        el mensaje lo arma la aplicación y lo manda una persona. Lo que va en
        `data` termina en `raw_user_meta_data`, que es de donde el disparador
        `perfil_al_invitar` saca el rol para escribir el perfil. */
  const datos = { rol, nombre, cliente_id, profesor_id };
  let enlace: string | null = null;
  let reenvio = false;

  const { data: inv, error: errInv } = await admin.auth.admin.generateLink({
    type: "invite", email, options: { data: datos, redirectTo },
  });

  if (inv?.properties?.action_link) {
    enlace = inv.properties.action_link;
  } else if (errInv && /already (been )?registered|already exists/i.test(errInv.message)) {
    /* Ya tenía cuenta. No es un error: es que se le está reenviando el acceso,
       o que alguien dio de alta a la misma persona dos veces. Se le manda un
       enlace para recuperar la contraseña, que es lo que de verdad necesita. */
    const { data: rec, error: errRec } = await admin.auth.admin.generateLink({
      type: "recovery", email, options: { redirectTo },
    });
    if (errRec || !rec?.properties?.action_link) return respuesta({ error: errRec?.message ?? "No se pudo generar el enlace" }, 400);
    enlace = rec.properties.action_link;
    reenvio = true;
  } else {
    return respuesta({ error: errInv?.message ?? "No se pudo generar el enlace" }, 400);
  }

  // 3. Constancia: quién invitó a quién, y cuándo.
  await admin.from("invitaciones").insert({
    email, rol, nombre: nombre || email.split("@")[0], telefono,
    cliente_id, profesor_id, invitado_por: perfil.id, reenvio,
  });

  // 4. El enlace, para que la app lo meta en un WhatsApp.
  return respuesta({ ok: true, enlace, reenvio });
});
