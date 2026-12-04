import { createClient } from '@supabase/supabase-js'

/* Cliente de Supabase. Todavía no lo importa ninguna vista: entra en la Etapa 5,
 * cuando el adaptador reemplace a `api.js` y `almacen.js`.
 *
 * `LLAVE_PUBLICA` es la llave publicable del proyecto (`sb_publishable_...`):
 * viaja dentro del JavaScript que descarga el navegador, y lo que puede hacer
 * lo decide la RLS. La secreta (`sb_secret_...`) se salta la RLS y no existe en
 * este lado: vive solo en las variables de la Edge Function.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const LLAVE_PUBLICA = import.meta.env.VITE_SUPABASE_LLAVE_PUBLICA

if (!SUPABASE_URL || !LLAVE_PUBLICA) {
  console.error('Faltan credenciales de Supabase en .env')
}

export const supabase = createClient(SUPABASE_URL, LLAVE_PUBLICA)
