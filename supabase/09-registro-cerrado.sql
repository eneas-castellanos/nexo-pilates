-- ============================================================
-- NEXO PILATES — FASE 3 · Cerrar el registro público
-- Ejecutar DESPUÉS de 08-concurrencia.sql, ANTES de publicar el sitio
--
-- POR QUÉ EXISTE ESTE ARCHIVO
--
-- `raw_user_meta_data` lo escribe quien pide la cuenta, no el servidor. En una
-- invitación eso es correcto: la manda la Edge Function, que ya comprobó quién
-- llama y si puede crear un administrador. Pero si el registro público está
-- abierto, cualquiera puede pedir una cuenta con la llave publicable —que
-- viaja dentro de la aplicación, a la vista— y mandar `rol: "admin"` en esos
-- datos. El disparador lo creería, porque no tiene cómo saber de dónde viene.
--
-- O sea: registrarse, confirmar el propio correo y entrar como administrador
-- del estudio, desde internet, sin que nadie lo autorice.
--
-- Esto se cierra en dos lados, y hacen falta los dos:
--
--   1. EN EL PANEL (hazlo tú, no lo hace este archivo):
--      Authentication → Sign In / Providers → Email →
--      **apagar "Allow new users to sign up"**.
--      Es además la decisión que ya estaba tomada: a las alumnas las da de
--      alta recepción, nadie se registra solo.
--
--   2. AQUÍ: que el disparador solo cree perfil cuando la cuenta **fue
--      invitada**. `invited_at` únicamente se llena en el flujo de invitación,
--      que exige la llave secreta, así que un registro público nunca lo trae.
--      Es el candado de verdad: sigue puesto aunque algún día alguien vuelva a
--      abrir el registro en el panel sin acordarse de esto.
-- ============================================================

create or replace function perfil_al_invitar() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r text := nullif(new.raw_user_meta_data ->> 'rol', '');
  cl uuid := nullif(new.raw_user_meta_data ->> 'cliente_id', '')::uuid;
  pr uuid := nullif(new.raw_user_meta_data ->> 'profesor_id', '')::uuid;
  nom text := nullif(new.raw_user_meta_data ->> 'nombre', '');
begin
  -- Solo las cuentas invitadas traen su rol consigo.
  --
  -- Una cuenta creada a mano en el panel tampoco pasa por aquí, y está bien:
  -- a esas se les asigna el perfil con `06-cuentas.sql`, a sabiendas y por
  -- correo. Sin perfil no se entra a ningún lado —la aplicación lo exige—,
  -- así que el lado seguro es no crear ninguno.
  if new.invited_at is null then
    return new;
  end if;

  if r is null or r not in ('admin','instructor','alumno','kiosko') then
    return new;
  end if;
  insert into perfiles (id, rol, nombre, cliente_id, profesor_id)
  values (new.id, r::rol_usuario, coalesce(nom, split_part(new.email, '@', 1)), cl, pr)
  on conflict (id) do nothing;
  return new;
exception when others then
  -- Nunca tumbar el alta de la cuenta por un perfil mal formado: la persona
  -- queda sin acceso, que es el lado seguro, y se arregla desde la app.
  return new;
end $$;

-- ------------------------------------------------------------
-- Quién tiene cuenta hoy.
--
-- Si aquí aparece alguien que no reconoces, se registró solo. Revisa que no
-- tenga perfil y bórralo desde Authentication.
-- ------------------------------------------------------------
select u.email,
       u.created_at::date as alta,
       case when u.invited_at is not null then 'invitada' else 'creada en el panel' end as origen,
       coalesce(p.rol::text, '— SIN PERFIL —') as rol,
       coalesce(p.es_super, false) as super
  from auth.users u
  left join perfiles p on p.id = u.id
 order by u.created_at;
