-- Los eventos del estudio · Bloque B 13 (correr después del 17)
--
-- «La experiencia del café» no tiene hoy dónde registrarse ni cobrarse, así que
-- vive en un grupo de WhatsApp y una libreta. Un evento **no es una clase**, y
-- por eso no se mete en `clases` con una bandera:
--
--   · no se paga con créditos del paquete, se paga aparte y en pesos;
--   · puede no tener instructor, y puede tener invitados que no son alumnas;
--   · no cuenta para la racha ni para el ranking, porque no es entrenar;
--   · su cupo y su precio son de ese evento, no de un catálogo.
--
-- Meterlo en `clases` habría obligado a poner un `if` en cada una de esas seis
-- reglas, y el primero que se olvidara habría dejado a alguien reservando el
-- café con un crédito de reformer.

create table if not exists eventos (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  descripcion text,
  fecha       date not null,
  hora        time,
  lugar       text,
  cupo        int,
  precio      numeric(10,2) not null default 0,
  activo      boolean not null default true,
  creado_en   timestamptz not null default now()
);
create index if not exists eventos_fecha on eventos (fecha desc);

comment on column eventos.cupo is 'Nulo = sin límite. El café en la terraza aguanta lo que aguante.';
comment on column eventos.lugar is
  'Texto libre y no una referencia a `salas`: la gracia de un evento es que puede ser en la cafetería de al lado, en un parque o en casa de alguien.';
comment on column eventos.precio is
  'El precio de lista. Lo que de verdad se cobró va en cada inscripción, porque a un evento se entra con cortesía más seguido que a una clase.';

create table if not exists evento_inscripciones (
  id          uuid primary key default gen_random_uuid(),
  evento_id   uuid not null references eventos(id) on delete cascade,
  -- Uno de los dos, nunca los dos: es quien viene. Misma forma que `reservas`,
  -- para que el día de mañana se puedan contar juntas sin traducir nada.
  cliente_id  uuid references clientes(id)  on delete cascade,
  invitado_id uuid references invitados(id) on delete cascade,
  nombre      text,
  precio      numeric(10,2) not null default 0,
  pagado_en   date,
  asistio     boolean,
  creado_en   timestamptz not null default now(),
  constraint evento_inscripciones_quien_ck check (
    (cliente_id is not null and invitado_id is null)
    or (cliente_id is null and invitado_id is not null)
    or (cliente_id is null and invitado_id is null and nombre is not null)),
  unique (evento_id, cliente_id),
  unique (evento_id, invitado_id)
);
create index if not exists evento_inscripciones_evento on evento_inscripciones (evento_id);

comment on column evento_inscripciones.nombre is
  'Para quien no está en el sistema: la amiga que vino al café una vez. Darla de alta como alumna por un evento ensucia la base y le mueve los números de captación.';
comment on column evento_inscripciones.pagado_en is
  'Fecha y no `boolean`, por lo mismo que `egresos.pagado_en` y `lugares_bloqueados.liberado_en`: «ya pagó» lleva pegado un «¿cuándo?». Nulo = debe.';
comment on column evento_inscripciones.asistio is
  'Nulo = todavía no se pasa lista. `false` es distinto de nulo: es que no vino, y eso sí se quiere saber cuando ya pagó.';

alter table eventos               enable row level security;
alter table eventos               force  row level security;
alter table evento_inscripciones  enable row level security;
alter table evento_inscripciones  force  row level security;

-- Los eventos activos los ve cualquiera que entre, porque son para invitar.
drop policy if exists eventos_lectura on eventos;
create policy eventos_lectura on eventos for select to authenticated using (activo);

drop policy if exists eventos_admin on eventos;
create policy eventos_admin on eventos for all to authenticated
  using (es_admin()) with check (es_admin());

-- La alumna ve **su** inscripción, no la lista: quién más va al café es de los
-- demás. El estudio la arma; apuntarse solo desde el portal no existe todavía,
-- y es decisión de negocio, no un olvido.
drop policy if exists evento_inscripciones_alumno on evento_inscripciones;
create policy evento_inscripciones_alumno on evento_inscripciones
  for select to authenticated using (cliente_id = mi_cliente_id());

drop policy if exists evento_inscripciones_admin on evento_inscripciones;
create policy evento_inscripciones_admin on evento_inscripciones
  for all to authenticated using (es_admin()) with check (es_admin());

select 'eventos listos' as estado,
       (select count(*) from information_schema.tables
         where table_schema = 'public' and table_name in ('eventos','evento_inscripciones')) as tablas,
       (select count(*) from pg_policies
         where tablename in ('eventos','evento_inscripciones'))                              as politicas;
