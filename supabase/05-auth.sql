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

-- ------------------------------------------------------------
-- `force` se queda en 28 tablas, no en 30.
--
-- `enable row level security` sujeta a todos los que entran por la aplicación,
-- que siempre son el rol `authenticated`. `force` añade **al dueño de la
-- tabla**, y ahí está el problema: el dueño es quien siembra desde el SQL
-- Editor y, sobre todo, quien ejecuta el disparador que crea el perfil al
-- invitar a alguien. Ese disparador corre sin `auth.uid()` —la cuenta la está
-- creando el panel, todavía no hay sesión—, así que para las políticas no es
-- nadie y su insert sería rechazado. Como la función traga el error para no
-- tumbar el alta, el síntoma sería el peor posible: cuentas creadas sin
-- perfil, en silencio, y nadie pudiendo entrar.
--
-- Quitar `force` de estas dos **no le abre nada a nadie que use la app**:
-- `authenticated` sigue sujeto a las 66 políticas, y las 37 pruebas de la
-- Etapa 3 entran por ahí, no como dueño. Lo que cambia es que el dueño de la
-- base puede volver a administrar su base, que es lo normal en Postgres.
-- ------------------------------------------------------------
alter table perfiles no force row level security;
alter table modulos  no force row level security;
-- (`02-rls.sql` ya trae la misma excepción, para que volver a correrlo no
--  deshaga esto en silencio.)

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
  -- Solo las cuentas **invitadas** traen su rol consigo. `raw_user_meta_data`
  -- lo escribe quien pide la cuenta, así que con el registro público abierto
  -- cualquiera podría pedirse una mandando `rol: "admin"`. `invited_at` solo
  -- se llena en el flujo de invitación, que exige la llave secreta.
  --
  -- Esta guarda está repetida en `09-registro-cerrado.sql` a propósito, igual
  -- que la excepción del `force` de la RLS: volver a correr este archivo no
  -- puede deshacer un candado en silencio.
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

drop trigger if exists al_invitar on auth.users;
create trigger al_invitar after insert on auth.users
  for each row execute function perfil_al_invitar();

-- ------------------------------------------------------------
-- Los módulos, que son los renglones del menú de administración.
--
-- Claves y notas salen de `src/datos/modulos.js`, que es la fuente única: de
-- ahí se arma también la barra lateral, así que la pantalla de accesos no
-- puede ofrecer un módulo que no existe ni olvidarse de uno nuevo. Al agregar
-- un módulo se toca ese archivo y se vuelve a correr este bloque, que es
-- re-ejecutable.
--
-- Recordatorio de la regla, que es contraintuitiva a propósito: un módulo
-- normal **lo ve todo el mundo salvo a quien se le quite** (ausencia de fila
-- en `perfiles_modulos` = visible), y uno en beta **no lo ve nadie salvo a
-- quien se le dé**. Por eso `en_beta` no es decoración: cambia el sentido de
-- la ausencia.
-- ------------------------------------------------------------
insert into modulos (clave, nota) values
  ('inicio',           'Resumen del día y alertas'),
  ('agenda',           'Calendario de clases'),
  ('recepcion',        'Llegadas: credencial y registro manual'),
  ('clientes',         'Ficha, expediente, paquetes'),
  ('invitados',        'Invitados de las alumnas'),
  ('profesores',       'Instructores y su nómina'),
  ('catalogoClases',   'Categorías, subcategorías y créditos'),
  ('paquetes',         'Paquetes a la venta'),
  ('salas',            'Áreas y posiciones'),
  ('avisos',           'Avisos y el reglamento'),
  ('pos',              'Ticket, cupón y existencias'),
  ('productos',        'Catálogo y entradas de mercancía'),
  ('cupones',          'Promociones y su analítica'),
  ('pagos',            'Pendientes e historial de cobros'),
  ('egresos',          'Gastos del estudio'),
  ('reportes',         'P&L, cartera, nómina, ventas'),
  ('comunidad',        'Rachas, ranking y costo de las faltas'),
  ('vistaAlumnos',     'El kiosko, como lo ve una alumna'),
  ('usuarios',         'Quién entra y qué ve'),
  ('colores',          'Tema del escritorio'),
  ('ajustes',          'Reglas del estudio, respaldo y demo')
on conflict (clave) do update set nota = excluded.nota;

-- Debe decir «etapa 4 lista · 21 · 4»: los 21 módulos de `src/datos/modulos.js`
-- y los cuatro roles del enum (admin, instructor, alumno, kiosko).
select 'etapa 4 lista' as paso,
       (select count(*) from modulos) as modulos,
       (select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid
         where t.typname = 'rol_usuario') as roles;
