-- ============================================================
-- NEXO PILATES — FASE 3 · Invitaciones
-- Ejecutar DESPUÉS de 05-auth.sql
--
-- Dos cosas:
--   1. el correo del instructor, que no existía en ninguna parte
--   2. la bitácora de invitaciones: quién le dio acceso a quién
--
-- El envío es **asistido** (Eneas, 13-dic-2026): la aplicación arma el
-- mensaje con el enlace y lo abre en WhatsApp; quien está en recepción
-- aprieta enviar desde el teléfono del estudio. Por eso aquí no hay nada de
-- Meta ni plantillas: lo único que el servidor hace es generar el enlace, y
-- eso vive en la Edge Function `invitar`.
-- ============================================================

-- ------------------------------------------------------------
-- El correo del instructor.
--
-- `clientes` siempre tuvo `email`; `profesores` no, porque hasta ahora un
-- instructor no necesitaba cuenta. Con Auth sí: el correo **es** el nombre de
-- la cuenta, así que sin esta columna no hay a quién invitar. No se publica en
-- el kiosko: `profesores_publico` no la incluye y no hay que agregarla.
-- ------------------------------------------------------------
alter table profesores add column if not exists email text;

-- ------------------------------------------------------------
-- Quién invitó a quién.
--
-- No es decoración: una invitación entrega el acceso a los datos de las
-- alumnas —incluido el expediente clínico, si el rol es admin—, y eso tiene
-- que poder reconstruirse después. Es también lo que convierte «no me llegó»
-- en una pregunta con respuesta.
--
-- Lo que **no** se guarda es el enlace. Es la llave de la cuenta: escrito en
-- una tabla, cualquiera que leyera la bitácora entraría como esa persona. Se
-- genera, se manda y se olvida; si se pierde, se manda otro.
-- ------------------------------------------------------------
create table if not exists invitaciones (
  id           uuid primary key default gen_random_uuid(),
  email        text not null,
  rol          rol_usuario not null,
  nombre       text,
  telefono     text,
  cliente_id   uuid references clientes(id) on delete set null,
  profesor_id  uuid references profesores(id) on delete set null,
  invitado_por uuid references perfiles(id) on delete set null,
  reenvio      boolean not null default false,
  -- Por dónde salió: 'whatsapp' | 'correo' | 'copiado'. Nulo = se preparó y
  -- todavía no se manda, que es un estado real y vale la pena distinguir.
  enviada_via  text,
  enviada_en   timestamptz,
  aceptada_en  timestamptz,
  creada_en    timestamptz not null default now()
);

create index if not exists invitaciones_email_idx on invitaciones (email);
create index if not exists invitaciones_pendientes_idx on invitaciones (creada_en desc) where aceptada_en is null;

-- ------------------------------------------------------------
-- Cuándo se dio por usada.
--
-- La persona confirma su correo al abrir el enlace y poner su contraseña: ahí
-- `auth.users.email_confirmed_at` deja de ser nulo. Se marca entonces, para
-- que la lista de pendientes sea de verdad la de quienes no han entrado y no
-- una lista que crece para siempre.
-- ------------------------------------------------------------
create or replace function invitacion_aceptada() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    update invitaciones set aceptada_en = now()
     where email = new.email and aceptada_en is null;
  end if;
  return new;
exception when others then
  return new;   -- nunca estorbar a quien está entrando
end $$;

drop trigger if exists al_confirmar on auth.users;
create trigger al_confirmar after update on auth.users
  for each row execute function invitacion_aceptada();

-- ------------------------------------------------------------
-- RLS: esto lo ve administración y nadie más.
--
-- Aquí hay correos y teléfonos de todo el estudio juntos, que es justo el tipo
-- de lista que no debe poder leer una alumna ni un instructor. La escribe la
-- Edge Function, que usa la llave secreta y se salta la RLS por diseño.
--
-- Sin `force`, por la misma razón que `perfiles` y `modulos` (ver 05-auth.sql):
-- el disparador de arriba escribe aquí sin `auth.uid()`.
-- ------------------------------------------------------------
alter table invitaciones enable row level security;
alter table invitaciones no force row level security;

drop policy if exists invitaciones_admin on invitaciones;
create policy invitaciones_admin on invitaciones
  for all to authenticated using (es_admin()) with check (es_admin());

revoke all on invitaciones from public, anon;
grant select, insert, update, delete on invitaciones to authenticated;

select 'invitaciones listas' as paso,
       (select count(*) from information_schema.columns
         where table_name = 'profesores' and column_name = 'email') as correo_de_instructor,
       (select count(*) from pg_policies where tablename = 'invitaciones') as politicas;
