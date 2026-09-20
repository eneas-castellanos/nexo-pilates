-- ============================================================
-- NEXO PILATES — FASE 2: Base de datos central en Supabase
-- Ejecutar en: Dashboard → SQL Editor → New query → pegar → Run
-- ============================================================

-- Tabla de estado del estudio (toda la información de la app,
-- versionada para sincronización segura entre dispositivos)
create table if not exists public.estado (
  id text primary key,
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

-- Seguridad a nivel de fila
alter table public.estado enable row level security;

-- Políticas para la fase piloto (acceso con la anon key de tu proyecto).
-- NOTA: en la Fase 3 se sustituyen por autenticación por usuario y roles.
drop policy if exists "nexo_select" on public.estado;
drop policy if exists "nexo_insert" on public.estado;
drop policy if exists "nexo_update" on public.estado;

create policy "nexo_select" on public.estado for select using (true);
create policy "nexo_insert" on public.estado for insert with check (id = 'nexo');
create policy "nexo_update" on public.estado for update using (id = 'nexo');

-- Sincronización en tiempo real (los cambios llegan al instante
-- a todos los dispositivos conectados)
alter publication supabase_realtime add table public.estado;
