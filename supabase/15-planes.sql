-- Las reglas de un plan · Etapa 5+ (correr después del 14)
--
-- Siete pendientes del bloque B que **no son siete cosas**: son propiedades de
-- un plan. Cuándo abre a reservar, qué clases cubre, cuándo arranca su
-- vigencia, cuántas reservas deja tener vivas, a qué horas sirve, con cuánta
-- anticipación se cancela y cuándo empieza. Por eso van en un solo archivo y
-- casi todas en `paquetes`: el estudio no piensa «la regla de topes», piensa
-- «el plan de 8 clases deja apartar dos a la vez».
--
-- **TODO NULO = EL COMPORTAMIENTO DE SIEMPRE.** Es la regla que hace que esto
-- se pueda correr en un estudio que ya opera sin cambiarle nada: un paquete
-- que nadie toque sigue reservando a cualquier hora, cualquier día, con la
-- anticipación que sea y sin topes, igual que antes de este archivo. Las
-- reglas aparecen una por una, cuando alguien las teclea.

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

-- Una ventana al revés (de las 18:00 a las 11:00) no es una restricción
-- estrecha, es una que no se cumple nunca: dejaría el plan inservible sin
-- decir por qué. Se atrapa aquí y no solo en la pantalla, porque la pantalla
-- no es lo único que escribe.
do $$ begin
  alter table paquetes add constraint paquetes_ventana_ck
    check (hora_desde is null or hora_hasta is null or hora_hasta > hora_desde);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table paquetes add constraint paquetes_topes_ck
    check (coalesce(dias_anticipacion, 1) > 0 and coalesce(max_dia, 1) > 0
       and coalesce(max_semana, 1) > 0 and coalesce(max_activas, 1) > 0);
exception when duplicate_object then null; end $$;

-- Qué tipos de clase cubre el plan.
--
-- Tabla y no una columna, porque un plan cubre VARIOS tipos («mat y barre, pero
-- no reformer») y una lista dentro de una columna no se puede consultar ni
-- proteger con una llave foránea: el día que se borre un tipo de clase, la
-- lista quedaría apuntando a un fantasma.
--
-- **Sin filas = cubre todo**, que es la misma convención de `perfiles_modulos`
-- para un módulo normal: la ausencia es el permiso. Lo contrario obligaría a
-- teclear los diez tipos en cada plan nuevo para que siguiera funcionando como
-- antes, y el primero que se olvidara dejaría un plan que no sirve para nada.
create table if not exists paquete_tipos (
  paquete_id uuid not null references paquetes(id)    on delete cascade,
  tipo_id    uuid not null references tipos_clase(id) on delete cascade,
  primary key (paquete_id, tipo_id)
);

create index if not exists paquete_tipos_tipo on paquete_tipos (tipo_id);

alter table paquete_tipos enable row level security;
alter table paquete_tipos force row level security;

-- La alumna necesita leerla: su portal tiene que poder decirle «tu plan no
-- cubre esta clase» antes de que aparte el lugar, no después.
drop policy if exists paquete_tipos_lectura on paquete_tipos;
create policy paquete_tipos_lectura on paquete_tipos
  for select to authenticated using (true);

drop policy if exists paquete_tipos_admin on paquete_tipos;
create policy paquete_tipos_admin on paquete_tipos
  for all to authenticated using (es_admin()) with check (es_admin());

select 'reglas del plan listas' as estado,
       (select count(*) from information_schema.columns
         where table_schema = 'public' and table_name = 'paquetes'
           and column_name in ('dias_anticipacion', 'max_dia', 'max_semana', 'max_activas',
                               'hora_desde', 'hora_hasta', 'dias_semana', 'cancela_modo',
                               'min_cancela', 'inicio_modo', 'fecha_inicio_fija')) as columnas,
       (select count(*) from information_schema.tables
         where table_schema = 'public' and table_name = 'paquete_tipos')           as tabla,
       (select count(*) from pg_policies where tablename = 'paquete_tipos')        as politicas;
