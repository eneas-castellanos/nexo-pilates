import { createClient } from '@supabase/supabase-js'

/* Cliente de Supabase. Lo usan la sesión (`auth/sesion.jsx`) y el adaptador
 * (`datos/remoto.js`), siempre por `import()` dinámico: así este archivo y la
 * biblioteca quedan en su propio trozo y el sandbox no los descarga.
 *
 * `LLAVE_PUBLICA` es la llave publicable del proyecto (`sb_publishable_...`):
 * viaja dentro del JavaScript que descarga el navegador, y lo que puede hacer
 * lo decide la RLS. La secreta (`sb_secret_...`) se salta la RLS y no existe en
 * este lado: vive solo en las variables de la Edge Function.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const LLAVE_PUBLICA = import.meta.env.VITE_SUPABASE_LLAVE_PUBLICA

/* Sin estas dos variables `createClient` revienta y la pantalla se queda en
 * blanco, sin decir nada a quien la está mirando. Pasa de verdad: al publicar,
 * basta con poner el modo y olvidar las credenciales en el panel. Más vale una
 * pantalla que explique qué falta y a quién decírselo. */
if (!SUPABASE_URL || !LLAVE_PUBLICA) {
  const falta = [!SUPABASE_URL && 'VITE_SUPABASE_URL', !LLAVE_PUBLICA && 'VITE_SUPABASE_LLAVE_PUBLICA'].filter(Boolean).join(' y ')
  console.error('Faltan credenciales de Supabase: ' + falta)
  /* Los colores van por token con respaldo: esta pantalla puede dibujarse
     antes de que la hoja de estilos cargue, y entonces no hay tokens. */
  if (typeof document !== 'undefined') {
    document.body.innerHTML = `<div style="font-family:system-ui;max-width:34rem;margin:15vh auto;padding:0 1.5rem;line-height:1.6;color:var(--tinta,#241F20)">
      <h1 style="font-size:1.3rem;margin-bottom:.6rem">La aplicación no está configurada</h1>
      <p>Falta <b>${falta}</b> donde se publicó el sitio. Sin eso no puede conectarse a la base, así que nadie puede entrar.</p>
      <p style="color:var(--gris,#6E6159);font-size:.9rem">No es un problema de tu equipo ni de tu contraseña: avísale a quien administra el sitio.</p>
    </div>`
  }
  throw new Error('Faltan credenciales de Supabase: ' + falta)
}

export const supabase = createClient(SUPABASE_URL, LLAVE_PUBLICA)
