# Nexo Pilates v2.0

App de Nexo Pilates, versión 2 (aún no publicada; la v1 es la que está en producción). Hoy es el arranque: plantilla de React + Vite con el cliente de Supabase en `src/services/supabase.js`. Falta también la app móvil.

## Stack y flujo
- React 19 + Vite 8, JavaScript; Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, ver `.env.example`); lint con `npm run lint` (oxlint).
- Netlify despliega solo `main` de forma automática: cada push a `main` publica. Trabajar en ramas y pasar a `main` solo cuando Eneas lo pida.
- Contexto y plan: `docs/SETUP.md` y `docs/FASE3-PLAN.md` (Fase 3: normalizar BD a 23 tablas, RLS y Auth).

## Seguridad
- Nunca versionar `.env`. El repo es público y el primer commit incluyó un `.env` con la llave `anon`: toda tabla debe tener RLS activado antes de guardar datos reales.

## Herramientas de ECC
Agentes, skills y comandos de Everything Claude Code en `.claude/` (qué hay y cómo usarlo: `docs/ECC.md`). Estas reglas mandan sobre las de ECC.
