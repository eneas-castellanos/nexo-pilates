# Nexo Pilates v2.0 — Infraestructura

## Estado (20-sep-2026)
- GitHub: `github.com/eneas-castellanos/nexo-pilates` (rama `main`)
- Netlify: `https://nexo-pilates-react.netlify.app`, build automático en cada push a `main`
- Stack: React 19 + Vite 8 + Supabase (`@supabase/supabase-js`)
- Variables en Netlify: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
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
