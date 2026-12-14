# Nexo Pilates v2.0 — Infraestructura

## Estado (20-sep-2026)
- GitHub: `github.com/eneas-castellanos/nexo-pilates` (rama `main`)
- Netlify: `https://nexopfhub.netlify.app`, build automático en cada push a `main`
- Stack: React 19 + Vite 8 + Supabase (`@supabase/supabase-js`)
- Variables en Netlify: `VITE_SUPABASE_URL`, `VITE_SUPABASE_LLAVE_PUBLICA`
- Sitio anterior (Fase 2, monolito HTML): `https://nexo-pilates.netlify.app`

## Ambientes locales
| Ambiente | Comando | URL | Backend |
|---|---|---|---|
| Sandbox | `npm run dev` | `http://localhost:5175` | ninguno (modo local) |
| Producción local | `npm run prod:local` | `http://localhost:5185` | Supabase real, `.env.produccion.local` |

## Flujo de trabajo
1. Desarrollar y verificar en el sandbox.
2. Recompilar producción local y verificar contra Supabase.
3. Commit en local.
4. **Publicar solo cuando Eneas lo pida**, en lote: push a `main` → Netlify → verificar en la URL pública.

## Fase 3
Ver `../CLAUDE.md` y `PLAN-FASE3.md`. SQL en `../supabase/`.

---

## Etapa 2 — levantar la base (3-dic-2026)

**Paso a paso para el navegador: `GUIA-SUPABASE-NETLIFY.md`.** Esta sección es el resumen
técnico; la guía es la que se sigue oprimiendo botones.

Se arranca con un **proyecto nuevo**. El viejo (`nidcjjdvmiznzodhwqrq`) se queda con el
sitio de Fase 2: su llave pública ya no sirve y la tabla `estado` de entonces no se
parece a nada de lo que viene. No hay nada que migrar: los datos de hoy son demo.

### Lo que hace Eneas en el panel de Supabase

1. **Crear el proyecto.** Nombre `nexo-pilates`, región de Estados Unidos
   (`us-east-1` es la cercana a México). La contraseña de la base la genera el panel:
   **guardarla en el gestor de contraseñas, no en el chat ni en ningún archivo.** No se
   necesita para que la app funcione —eso lo hace la llave pública—, solo para conectarse
   por `psql`.
2. **Correr el SQL**, en *SQL Editor → New query*, **uno por uno y en este orden**,
   leyendo el resultado de cada uno antes de seguir:

   | # | Archivo | Qué deja | Cuándo |
   |---|---|---|---|
   | 1 | `supabase/01-schema.sql` | las 30 tablas, 3 enums, la vista de profesores, los 2 buckets privados y la fila única de `config` | ahora |
   | 2 | `supabase/03-salas.sql` | las dos áreas del estudio con sus ids fijos | ahora, justo después |
   | 3 | `supabase/02-rls.sql` | las 66 políticas de acceso, 10 funciones, 2 disparadores y 1 vista | corrido el 13-dic-2026 |
   | 4 | `supabase/04-pruebas-rls.sql` | nada: comprueba. 37 pruebas por rol, en tres partes | después del 02, cada vez que se toquen las políticas |

   Los cuatro se pueden volver a correr sin romper nada: el `02` empieza borrando las
   políticas de las 30 tablas antes de recrearlas, y el `04` siembra con `on conflict do
   nothing` y limpia lo suyo al final.

   Mientras no exista Supabase Auth (Etapa 4), la base queda cerrada para todos salvo
   desde el SQL Editor. Eso es lo correcto y es justo lo que se comprobó: con la llave
   publicable, las 30 tablas, las 2 vistas y la función de cupones contestan
   `42501 permission denied`.
3. **Pasar a Claude la URL y la llave publicable** (botón *Connect*, o *Settings → API
   Keys*): la `sb_publishable_…`, que es la que viaja al navegador. **La `sb_secret_…`
   jamás**: esa vive solo en las variables de la Edge Function (Etapa 8). Supabase retira
   las llaves viejas (`anon` y `service_role`, las largas que empiezan con `eyJ`) a
   principios de 2027, así que este proyecto nace con las nuevas y no habrá que migrar.

### Lo que queda vacío a propósito

El esquema no siembra categorías, subcategorías, paquetes, productos ni cupones. Eso es
información del negocio y **se captura desde la app**, nunca desde un script: los
créditos por tipo de clase y los precios de los paquetes son decisiones del estudio y
tienen que quedar escritas por quien las decide. Lo único que se siembra es lo que no es
decisión de nadie: el plano del estudio y la fila de configuración.

El plano de `03-salas.sql` **se genera**, no se escribe: sale de `src/datos/estudio.js`
con `npm run sql:salas`, para que el dibujo de la app y las filas de la tabla no puedan
discrepar. Si cambian las camas, se edita `estudio.js`, se regenera y se vuelve a correr.

### Variables de entorno

Las mismas tres en los tres lados —`.env` (sandbox), `.env.produccion.local`
(producción local) y las variables de Netlify—, con la plantilla en `.env.example`:

| Variable | Valor |
|---|---|
| `VITE_MODO` | `local` hasta la Etapa 5; después `supabase` |
| `VITE_SUPABASE_URL` | `https://<proyecto>.supabase.co` |
| `VITE_SUPABASE_LLAVE_PUBLICA` | la llave publicable (`sb_publishable_…`); se llamaba `VITE_SUPABASE_ANON_KEY` hasta el 4-dic-2026 |

Mientras `VITE_MODO` sea `local`, la app guarda todo en el navegador aunque la base
exista: el adaptador que la usa se escribe en la Etapa 5. Por eso levantar la base no
cambia nada de lo que se ve, y no hay prisa por publicar.

## Cómo se publica (13-dic-2026)

La configuración del despliegue vive en **`netlify.toml`**, versionado, no solo en el panel.
Antes estaba únicamente en el panel, y eso tiene un problema: si alguien la cambia o se
reconecta el sitio, nadie se entera hasta que la aplicación sale mal publicada.

Lo que fija el archivo: el comando (`npm run build`), la carpeta (`dist`), **`VITE_MODO=supabase`**,
la versión de Node, el redirect de una sola página y los encabezados de seguridad.

Lo que **tiene** que estar en el panel de Netlify, porque no va en el repositorio:

| Variable | Valor |
|---|---|
| `VITE_SUPABASE_URL` | la URL del proyecto |
| `VITE_SUPABASE_LLAVE_PUBLICA` | la llave publicable |

No es por secreto —la llave publicable viaja dentro de la aplicación y lo que protege los datos
es la RLS—: es para poder apuntar a otro proyecto de Supabase sin tocar el código.

Si faltan, el sitio **no se queda en blanco**: dice qué variable falta y que avisen a quien
administra el sitio. Eso está en `src/services/supabase.js`.

En Supabase, *Authentication → URL Configuration*, la **Site URL** debe ser
`https://nexopfhub.netlify.app`. Es lo que hace que el enlace de recuperación de contraseña
regrese al sitio; sin ella, quien olvide su contraseña se queda fuera.

### El registro público va apagado (14-dic-2026)

En *Authentication → Sign In / Providers → Email*, **"Allow new users to sign up" debe estar
apagado**. Nadie se registra solo: a las alumnas las da de alta recepción.

No es solo una regla de negocio. La llave publicable viaja dentro de la aplicación, y los datos
que acompañan a un alta los escribe quien la pide; con el registro abierto, cualquiera podía
pedirse una cuenta mandando `rol: "admin"` y el disparador se la creaba. Eso se cerró en los dos
lados: el interruptor del panel y la guarda `invited_at` del disparador
(`09-registro-cerrado.sql`, repetida en `05-auth.sql` para que volver a correrlo no la deshaga).
