-- Los cinco pendientes en una sola corrida · 15-dic-2026
--
-- Armado de `14-vistas.sql`, `15-planes.sql`, `16-nomina.sql`,
-- `17-calificaciones.sql` y `18-eventos.sql`, en ese orden, con una sola tabla
-- de comprobación al final.
--
-- **La fuente son esos cinco archivos**, no éste: aquí van sin sus comentarios
-- y sin sus selects de comprobación, porque el SQL Editor de Supabase solo
-- enseña el resultado del ÚLTIMO select de todo lo pegado, y los de en medio
-- no se verían. Para entender qué hace cada cosa, y por qué, hay que leerlos
-- allá; los `comment on` sí se quedan, porque esos viven en la base.
--
-- Esto existe para pegar una sola vez. Los cinco están escritos para poder
-- correrse dos veces sin romper nada.
--
-- **De los cinco, solo el 16 mueve datos.** Al final copia la nómina que ya
-- estuviera capturada (`pago_tipo` + `pago_monto`) a las columnas nuevas. Sin
-- esa copia, correr esto le dejaría el pago en cero a quien ya lo tenía
-- puesto, y nadie se daría cuenta hasta el día de pagar. Los otros cuatro solo
-- agregan: **todo lo que crean nace nulo o vacío**, así que la app se sigue
-- comportando igual que antes hasta que alguien teclee una regla, ponga un
-- precio o califique una clase.
--
-- El resultado son 16 renglones con veredicto OK o FALTA.
--
-- El 16 es el único que puede salir en FALTA sin que nada esté mal: cuenta la
-- nómina migrada, y si nunca se capturó un esquema de pago no hay qué migrar.
-- Los otros quince sí tienen que decir OK.
--
-- El 2 usa `ilike` y no `like` a propósito: Postgres puede guardar el recorte
-- como `btrim(...)` o como `TRIM(BOTH FROM ...)`, y dar por hecho cuál de los
-- dos ya costó un FALTA con la base perfectamente bien.

-- ===== 14 · el nombre corto del ranking, sin el espacio de más =====

create or replace view ranking_publico as
  select
    c.id,
    case c.ranking_consentimiento
      when 'nombre' then c.nombre
      else trim(
             split_part(c.nombre, ' ', 1) || ' ' ||
             left(coalesce(nullif(split_part(c.nombre, ' ', 2), ''), ''), 1) ||
             case when split_part(c.nombre, ' ', 2) <> '' then '.' else '' end
           )
    end                                                                           as nombre,
    case when c.ranking_consentimiento = 'nombre' then c.foto_path end             as foto_path,
    (c.ranking_consentimiento = 'nombre')                                          as con_nombre,
    count(*) filter (where cl.fecha >= date_trunc('month', current_date)::date)  as asistencias_mes,
    count(*) filter (where cl.fecha >= date_trunc('year',  current_date)::date)  as asistencias_anio,
    count(*)                                                                      as asistencias_total
  from clientes c
  join reservas r on r.cliente_id = c.id and r.estado = 'asistio'
  join clases   cl on cl.id = r.clase_id
  where c.activo
    and c.ranking_consentimiento in ('nombre', 'inicial')
  group by c.id, c.nombre, c.foto_path, c.ranking_consentimiento;

revoke all on ranking_publico from public, anon;
grant select on ranking_publico to authenticated;

-- ===== 15 · las reglas de un plan =====

alter table paquetes add column if not exists dias_anticipacion int;
alter table paquetes add column if not exists max_dia           int;
alter table paquetes add column if not exists max_semana        int;
alter table paquetes add column if not exists max_activas       int;
alter table paquetes add column if not exists hora_desde        time;
alter table paquetes add column if not exists hora_hasta        time;
alter table paquetes add column if not exists dias_semana       int[];
alter table paquetes add column if not exists cancela_modo      text not null default 'heredar';
alter table paquetes add column if not exists min_cancela       int;
alter table paquetes add column if not exists inicio_modo       text not null default 'compra';
alter table paquetes add column if not exists fecha_inicio_fija date;

comment on column paquetes.dias_anticipacion is
  'Con cuántos días de anticipación puede reservar quien tiene este plan. Nulo = sin límite, como siempre. Es la palanca comercial: el plan caro reserva antes y por eso vale más.';
comment on column paquetes.max_dia is
  'Reservas por día. Nulo = sin tope.';
comment on column paquetes.max_semana is
  'Reservas por semana (lunes a domingo, la misma semana que cuenta la racha). Nulo = sin tope.';
comment on column paquetes.max_activas is
  'Reservas futuras vivas a la vez. Nulo = sin tope. Es contra quien aparta cinco clases y va a dos: las otras tres ocuparon un lugar que nadie pudo usar.';
comment on column paquetes.hora_desde is
  'Primera hora a la que sirve este plan. Nulo = cualquier hora. Con `hora_hasta` arma el paquete de horario valle: más barato, y solo a las horas muertas.';
comment on column paquetes.dias_semana is
  'Qué días sirve, 1 = lunes … 7 = domingo (ISO, como date_part(''isodow'')). Nulo = todos.';
comment on column paquetes.cancela_modo is
  'Plazo de cancelación: heredar (el del estudio, `config.min_cancela`), libre (se devuelve siempre, sin plazo) o propio (`min_cancela`). Son TRES estados y por eso no cabe en un solo número: `min_cancela` = 0 ya significa «nunca se devuelve» en la configuración del estudio, así que un nulo no podría distinguir «hereda» de «nunca».';
comment on column paquetes.inicio_modo is
  'Cuándo arranca la vigencia: compra (el día que se vende, como siempre), uso (la primera reserva) o fija (`fecha_inicio_fija`, el mismo día para todos — el reto de enero, que empieza el día 4 aunque se compre en diciembre). Esto ya se podía elegir al vender; aquí baja al plan para que quien cobra no tenga que acordarse.';

do $$ begin
  alter table paquetes add constraint paquetes_cancela_modo_ck
    check (cancela_modo in ('heredar', 'libre', 'propio'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table paquetes add constraint paquetes_inicio_modo_ck
    check (inicio_modo in ('compra', 'uso', 'fija'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table paquetes add constraint paquetes_ventana_ck
    check (hora_desde is null or hora_hasta is null or hora_hasta > hora_desde);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table paquetes add constraint paquetes_topes_ck
    check (coalesce(dias_anticipacion, 1) > 0 and coalesce(max_dia, 1) > 0
       and coalesce(max_semana, 1) > 0 and coalesce(max_activas, 1) > 0);
exception when duplicate_object then null; end $$;

create table if not exists paquete_tipos (
  paquete_id uuid not null references paquetes(id)    on delete cascade,
  tipo_id    uuid not null references tipos_clase(id) on delete cascade,
  primary key (paquete_id, tipo_id)
);

create index if not exists paquete_tipos_tipo on paquete_tipos (tipo_id);

alter table paquete_tipos enable row level security;
alter table paquete_tipos force row level security;

drop policy if exists paquete_tipos_lectura on paquete_tipos;
create policy paquete_tipos_lectura on paquete_tipos
  for select to authenticated using (true);

drop policy if exists paquete_tipos_admin on paquete_tipos;
create policy paquete_tipos_admin on paquete_tipos
  for all to authenticated using (es_admin()) with check (es_admin());

-- ===== 16 · la nómina que se suma, y los bonos =====

alter table profesores add column if not exists pago_fijo       numeric(10,2);
alter table profesores add column if not exists pago_clase      numeric(10,2);
alter table profesores add column if not exists pago_asistente  numeric(10,2);
alter table profesores add column if not exists pago_pct        numeric(5,2);

comment on column profesores.pago_fijo is
  'Salario fijo del mes, se pague una clase o veinte. Nulo = no lleva fijo.';
comment on column profesores.pago_clase is
  'Por cada clase impartida. Nulo = no lleva pago por clase.';
comment on column profesores.pago_asistente is
  'Por cada persona que asistió a sus clases. Es lo que alinea al instructor con llenar la sala: una clase de dos y una de diez no cuestan lo mismo de dar, pero tampoco valen lo mismo.';
comment on column profesores.pago_pct is
  'Porcentaje del ingreso de sus clases, de 0 a 100. El ingreso de una clase se deriva: el precio de cada paquete entre sus créditos, por los créditos que la clase costó. Para el ilimitado el precio se reparte entre los créditos que esa compra lleva usados, así que su cifra se mueve mientras el paquete está vivo; se calcula al cerrar el mes, que es cuando ya no se mueve.';

do $$ begin
  alter table profesores add constraint profesores_pago_pct_ck
    check (pago_pct is null or (pago_pct >= 0 and pago_pct <= 100));
exception when duplicate_object then null; end $$;

update profesores set pago_clase = pago_monto
  where pago_tipo = 'clase'   and pago_monto is not null and pago_clase is null;
update profesores set pago_fijo = pago_monto
  where pago_tipo = 'mensual' and pago_monto is not null and pago_fijo  is null;

create table if not exists profesor_bonos (
  id          uuid primary key default gen_random_uuid(),
  profesor_id uuid not null references profesores(id) on delete cascade,
  mes         text not null check (mes ~ '^\d{4}-\d{2}$'),
  concepto    text not null,
  monto       numeric(10,2) not null,
  creado_en   timestamptz not null default now()
);
create index if not exists profesor_bonos_mes on profesor_bonos (mes, profesor_id);

alter table profesor_bonos enable row level security;
alter table profesor_bonos force row level security;

drop policy if exists profesor_bonos_admin on profesor_bonos;
create policy profesor_bonos_admin on profesor_bonos
  for all to authenticated using (es_admin()) with check (es_admin());

-- ===== 17 · cómo estuvo la clase =====

create table if not exists calificaciones (
  id         uuid primary key default gen_random_uuid(),
  reserva_id uuid not null unique references reservas(id) on delete cascade,
  estrellas  int  not null check (estrellas between 1 and 5),
  comentario text,
  creado_en  timestamptz not null default now()
);

comment on table calificaciones is
  'Cómo le pareció la clase a quien fue. Una por reserva. **No es anónima para el estudio**: la reserva dice quién es, y con cinco o diez personas por clase fingir anonimato sería mentir —se puede deducir—. El portal se lo dice a la alumna antes de que califique, que es lo que vuelve informado el consentimiento. Lo que el estudio NO hace es enseñársela al instructor con nombre: ver quién te puso dos estrellas cambia la clase siguiente, y entonces la señal se apaga.';
comment on column calificaciones.comentario is
  'Opcional a propósito: pedir texto obligatorio hace que la gente deje de calificar, y una estrella sola ya es señal.';

create index if not exists calificaciones_creado on calificaciones (creado_en desc);

alter table calificaciones enable row level security;
alter table calificaciones force row level security;

drop policy if exists calificaciones_alumno on calificaciones;
create policy calificaciones_alumno on calificaciones
  for select to authenticated using (
    reserva_id in (select id from reservas where cliente_id = mi_cliente_id()));

drop policy if exists calificaciones_alumno_escribe on calificaciones;
create policy calificaciones_alumno_escribe on calificaciones
  for insert to authenticated with check (
    reserva_id in (select id from reservas
                    where cliente_id = mi_cliente_id() and estado = 'asistio'));

drop policy if exists calificaciones_alumno_corrige on calificaciones;
create policy calificaciones_alumno_corrige on calificaciones
  for update to authenticated using (
    reserva_id in (select id from reservas where cliente_id = mi_cliente_id()));

drop policy if exists calificaciones_admin on calificaciones;
create policy calificaciones_admin on calificaciones
  for all to authenticated using (es_admin()) with check (es_admin());

create or replace view mis_calificaciones as
  select cl.profesor_id,
         to_char(cl.fecha, 'YYYY-MM')        as mes,
         round(avg(ca.estrellas), 2)         as promedio,
         count(*)                            as cuantas
    from calificaciones ca
    join reservas r  on r.id = ca.reserva_id
    join clases   cl on cl.id = r.clase_id
   group by cl.profesor_id, to_char(cl.fecha, 'YYYY-MM')
  having count(*) >= 3;

revoke all on mis_calificaciones from public, anon;
grant select on mis_calificaciones to authenticated;

-- ===== 18 · los eventos del estudio =====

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

drop policy if exists eventos_lectura on eventos;
create policy eventos_lectura on eventos for select to authenticated using (activo);

drop policy if exists eventos_admin on eventos;
create policy eventos_admin on eventos for all to authenticated
  using (es_admin()) with check (es_admin());

drop policy if exists evento_inscripciones_alumno on evento_inscripciones;
create policy evento_inscripciones_alumno on evento_inscripciones
  for select to authenticated using (cliente_id = mi_cliente_id());

drop policy if exists evento_inscripciones_admin on evento_inscripciones;
create policy evento_inscripciones_admin on evento_inscripciones
  for all to authenticated using (es_admin()) with check (es_admin());

-- ===== la tabla de comprobación =====

select x.n, x.revisa, x.hay, x.esperado,
       case when x.hay >= x.esperado then 'OK' else 'FALTA' end as veredicto
  from (

  select 1 as n, '14 · vista ranking_publico' as revisa,
    (select count(*) from information_schema.views   where table_schema = 'public' and table_name = 'ranking_publico')                          as hay, 1 as esperado union all
  select 2, '14 · la vista del ranking trae el recorte del nombre',
    (select count(*) from pg_views where schemaname = 'public' and viewname = 'ranking_publico' and definition ilike '%trim%'),                     1 union all

  select 3, '15 · columnas de reglas en paquetes',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'paquetes'
       and column_name in ('dias_anticipacion','max_dia','max_semana','max_activas','hora_desde','hora_hasta','dias_semana','cancela_modo','min_cancela','inicio_modo','fecha_inicio_fija')), 11 union all
  select 4, '15 · tabla paquete_tipos',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'paquete_tipos'),                               1 union all
  select 5, '15 · políticas de paquete_tipos',
    (select count(*) from pg_policies where tablename = 'paquete_tipos'),                                                                          2 union all

  select 6, '16 · los cuatro modelos de pago',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'profesores'
       and column_name in ('pago_fijo','pago_clase','pago_asistente','pago_pct')),                                                                 4 union all
  select 7, '16 · tabla profesor_bonos',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'profesor_bonos'),                              1 union all
  select 8, '16 · política de profesor_bonos (solo admin)',
    (select count(*) from pg_policies where tablename = 'profesor_bonos'),                                                                         1 union all

  select 9, '17 · tabla calificaciones',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'calificaciones'),                              1 union all
  select 10, '17 · una calificación por reserva',
    (select count(*) from pg_constraint where conrelid = 'calificaciones'::regclass and contype = 'u'),                                             1 union all
  select 11, '17 · políticas de calificaciones',
    (select count(*) from pg_policies where tablename = 'calificaciones'),                                                                         4 union all
  select 12, '17 · vista mis_calificaciones (lo único que ve el instructor)',
    (select count(*) from information_schema.views   where table_schema = 'public' and table_name = 'mis_calificaciones'),                          1 union all

  select 13, '18 · tablas de eventos',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name in ('eventos','evento_inscripciones')),           2 union all
  select 14, '18 · políticas de eventos',
    (select count(*) from pg_policies where tablename in ('eventos','evento_inscripciones')),                                                      4 union all
  select 15, '18 · quien viene es uno de los tres caminos',
    (select count(*) from pg_constraint where conrelid = 'evento_inscripciones'::regclass and conname = 'evento_inscripciones_quien_ck'),           1 union all

  select 16, '16 · instructores con nómina migrada (0 es normal si nunca se capturó)',
    (select count(*) from profesores where pago_fijo is not null or pago_clase is not null),
    (select count(*) from profesores where pago_tipo in ('clase','mensual') and pago_monto is not null)

) x
 order by x.n;
