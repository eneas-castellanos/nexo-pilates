-- ============================================================
-- NEXO PILATES — FASE 3 · Etapa 4: Auth
-- Ejecutar DESPUÉS de 02-rls.sql
--
-- Tres cosas, y ninguna crea cuentas: las cuentas se crean desde el panel
-- (Authentication → Users → Invite) o desde la app, y sus perfiles los pone
-- `06-cuentas.sql`.
--
--   1. el rol `kiosko`, que es una decisión de Eneas del 13-dic-2026
--   2. el perfil que nace solo cuando se invita a alguien
--   3. la lista de módulos, que sale del menú real de la aplicación
--
-- OJO: la parte 1 va SOLA, en su propia ejecución. Postgres no deja usar un
-- valor de enum recién creado dentro de la misma transacción que lo creó, y el
-- SQL Editor manda todo el bloque como una sola. Correr primero la parte 1,
-- esperar el «Success», y luego pegar el resto.
-- ============================================================


-- ============================================================
-- PARTE 1 — el rol del kiosko (correr sola)
--
-- Por qué un rol y no un admin con los módulos apagados: apagar un renglón
-- del menú no es seguridad. La tableta del kiosko vive en el mostrador, a la
-- vista de cualquiera; si entrara como admin, quien la tome se lleva el
-- estudio entero. Como rol propio, lo que puede hacer lo decide Postgres, y
-- es: ver el horario, el equipo y los productos. Nada más.
-- ============================================================

alter type rol_usuario add value if not exists 'kiosko';


-- ============================================================
-- PARTE 2 — el resto (correr después del «Success» de la parte 1)
-- ============================================================

-- El kiosko no es de nadie: no tiene alumna ni instructor detrás. El check
-- de `perfiles` exigía que todo perfil fuera una de las tres personas del
-- estudio, así que hay que admitirlo explícitamente.
alter table perfiles drop constraint if exists perfil_coherente;
alter table perfiles add constraint perfil_coherente check (
  (rol = 'alumno'     and cliente_id  is not null and profesor_id is null) or
  (rol = 'instructor' and profesor_id is not null and cliente_id  is null) or
  (rol = 'admin'      and cliente_id  is null     and profesor_id is null) or
  (rol = 'kiosko'     and cliente_id  is null     and profesor_id is null)
);

-- Cómo se llama quien entra.
--
-- Un admin y el kiosko no son ni alumna ni instructor, así que su nombre no
-- vive en ninguna otra tabla del estudio: sin esta columna, la pantalla de
-- accesos tendría que llamarlos a todos «Administración» y el super admin no
-- sabría a quién le está quitando un módulo. Va en `perfiles` y no se lee de
-- `auth.users`, que solo alcanza la llave secreta y es de la autenticación,
-- no del negocio.
alter table perfiles add column if not exists nombre text;

-- ------------------------------------------------------------
-- El perfil nace al invitar, no al entrar.
--
-- Quien invita —recepción desde la app, o el super admin desde el panel—
-- dice en la invitación qué rol lleva y a quién corresponde. Este disparador
-- lo recoge de ahí y escribe el perfil.
--
-- Si la invitación no trae rol, NO se crea perfil. Esa es la puerta: una
-- cuenta sin perfil entra a Auth y la aplicación le dice que su acceso no
-- está habilitado, porque toda la RLS pregunta por el perfil y sin él no ve
-- absolutamente nada. Así, aunque algún día se abra el registro público por
-- descuido, nadie se cuela al estudio: tendría cuenta y ninguna llave.
-- ------------------------------------------------------------
create or replace function perfil_al_invitar() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r text := nullif(new.raw_user_meta_data ->> 'rol', '');
  cl uuid := nullif(new.raw_user_meta_data ->> 'cliente_id', '')::uuid;
  pr uuid := nullif(new.raw_user_meta_data ->> 'profesor_id', '')::uuid;
  nom text := nullif(new.raw_user_meta_data ->> 'nombre', '');
begin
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

drop trigger if exists al_invitar on auth.users;
create trigger al_invitar after insert on auth.users
  for each row execute function perfil_al_invitar();

-- ------------------------------------------------------------
-- Los módulos, que son los renglones del menú de administración.
--
-- Las claves son las mismas que `GRUPOS` en `src/vistas/admin/Layout.jsx`:
-- la pantalla de accesos se genera del menú real, así que no puede ofrecer un
-- módulo que no existe ni olvidar uno nuevo.
--
-- Recordatorio de la regla, que es contraintuitiva a propósito: un módulo
-- normal **lo ve todo el mundo salvo a quien se le quite** (ausencia de fila
-- en `perfiles_modulos` = visible), y uno en beta **no lo ve nadie salvo a
-- quien se le dé**. Por eso `en_beta` no es decoración: cambia el sentido de
-- la ausencia.
-- ------------------------------------------------------------
insert into modulos (clave, nota) values
  ('inicio',         'Resumen del día y alertas'),
  ('agenda',         'Calendario de clases'),
  ('recepcion',      'Llegadas: credencial y registro manual'),
  ('clientes',       'Alumnos: ficha, expediente, paquetes'),
  ('invitados',      'Invitados de las alumnas'),
  ('profesores',     'Instructores y su nómina'),
  ('catalogoClases', 'Categorías, subcategorías y créditos'),
  ('paquetes',       'Paquetes de clases a la venta'),
  ('salas',          'Áreas del estudio y posiciones'),
  ('avisos',         'Avisos y el reglamento'),
  ('pos',            'Punto de venta'),
  ('productos',      'Catálogo y existencias'),
  ('cupones',        'Promociones y su analítica'),
  ('pagos',          'Pendientes e historial de cobros'),
  ('egresos',        'Gastos del estudio'),
  ('reportes',       'P&L, cartera, nómina, ventas'),
  ('colores',        'Tema del escritorio'),
  ('ajustes',        'Reglas del estudio, respaldo y demo'),
  ('vistaAlumnos',   'El kiosko, como lo ve una alumna'),
  ('usuarios',       'Quién entra y qué ve')
on conflict (clave) do update set nota = excluded.nota;

select 'etapa 4 lista' as paso,
       (select count(*) from modulos) as modulos,
       (select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid
         where t.typname = 'rol_usuario') as roles;
