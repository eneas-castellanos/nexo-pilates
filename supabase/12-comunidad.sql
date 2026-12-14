-- ============================================================
-- 12 · COMUNIDAD: EL RANKING QUE SE VE, Y LOS EQUIPOS
--
-- Eneas, 1-dic-2026, antes de que se lo enseñaran en ninguna demo:
-- «generar ahí como comunidades, que puedan estar concursando entre ellos».
--
-- Y el 14-dic-2026, al decidir cómo: **los nombres se ven**. Las alumnas y los
-- alumnos se encuentran entre sí en el ranking, no solo su propia posición.
--
-- Eso NO es un detalle de pantalla, y por eso hay un archivo de SQL.
-- Hoy la RLS dice que una alumna solo lee su propia fila de `clientes`
-- (política `clientes_propio` en 02-rls.sql), así que contra Postgres el
-- ranking saldría con un solo renglón: el suyo. La aplicación lo pinta bien en
-- el sandbox porque ahí no hay RLS, y eso engaña.
--
-- La salida es la misma que ya se usó para `profesores_publico`: una vista que
-- enseña EXACTAMENTE lo que el ranking necesita —nombre, foto, y la cuenta de
-- asistencias— y nada más. Ni teléfono, ni correo, ni paquetes, ni una sola
-- columna del expediente clínico. La vista corre con los permisos de su dueño,
-- o sea se salta la RLS de `clientes` a propósito; eso queda escrito aquí como
-- decisión, no como descuido, que es la condición que se puso en la Etapa 3.
--
-- Lo que la vista NO expone, aunque se vea en la pantalla del administrador:
-- la racha. Una racha dice a qué ritmo viene alguien y eso es más de lo que
-- otra alumna necesita saber. El ranking público va con la cuenta, nada más.
--
-- Correr después del 11.
-- ============================================================


-- ------------------------------------------------------------
-- 1 · El ranking público
--
-- Una fila por persona con asistencias. `desde` no se puede parametrizar en una
-- vista, así que la vista trae el acumulado por mes y por año y la aplicación
-- elige cuál mirar: un mes es el periodo de un concurso y un año el del
-- reconocimiento, y con los dos se cubren los dos usos sin volver a consultar.
-- ------------------------------------------------------------
-- ------------------------------------------------------------
-- 1.a · El consentimiento para salir en el ranking
--
-- Que una alumna aparezca ante OTRAS alumnas con su nombre es tratamiento de
-- un dato personal, y la LFPDPPP pide que sea previo, informado y revocable.
-- No basta con poder apagarlo después: hay que preguntarlo antes.
--
-- Por eso **nulo = todavía no decide = no aparece**, que es lo contrario de la
-- convención del resto del proyecto (en `perfiles_modulos`, la ausencia de
-- fila significa «sí se ve»). La diferencia es a propósito y es justo la que
-- pide la ley: el silencio de alguien no es un permiso.
--
--   null      todavía no se le pregunta, o no ha contestado → no aparece
--   'nombre'  aparece con su nombre completo y su foto
--   'inicial' aparece como «Ana T.», sin foto: participa sin exponerse
--   'no'      no aparece ante nadie más
--
-- `..._ts` es la constancia: cuándo lo decidió. Sin fecha, el consentimiento no
-- se puede demostrar, y demostrarlo es obligación de quien trata los datos, no
-- de la persona. Por eso es fecha y no sólo el valor, igual que `pagado_en`.
--
-- Esto **no limita al estudio**. El responsable del tratamiento ve su ranking
-- completo, con nombres, porque lo necesita para operar y tiene base legítima
-- para hacerlo. Lo que se consiente aquí es que *las demás alumnas* te vean.
alter table clientes add column if not exists ranking_consentimiento    text;
alter table clientes add column if not exists ranking_consentimiento_ts timestamptz;

do $$ begin
  alter table clientes add constraint clientes_ranking_consentimiento_ck
    check (ranking_consentimiento in ('nombre', 'inicial', 'no'));
exception when duplicate_object then null; end $$;

comment on column clientes.ranking_consentimiento is
  'Si aparece ante otras alumnas en el ranking. Nulo = no ha decidido = no aparece.';
comment on column clientes.ranking_consentimiento_ts is
  'Cuándo lo decidió. Es la constancia del consentimiento, y por eso no se borra al cambiar de opinión: se sobrescribe con la fecha nueva.';


-- ------------------------------------------------------------
-- 1.b · El ranking que una alumna sí puede ver
--
-- El recorte del nombre se hace **aquí y no en la aplicación**. Si la vista
-- entregara el nombre completo y el JSX lo cortara al pintarlo, el apellido
-- estaría viajando al navegador de otra persona y bastaría abrir la consola
-- para leerlo. Lo mismo con la foto: identifica tanto como el nombre, así que
-- quien pide discreción tampoco la manda.
create or replace view ranking_publico as
  select
    c.id,
    case c.ranking_consentimiento
      when 'nombre' then c.nombre
      else split_part(c.nombre, ' ', 1) || ' ' ||
           left(coalesce(nullif(split_part(c.nombre, ' ', 2), ''), ''), 1) ||
           case when split_part(c.nombre, ' ', 2) <> '' then '.' else '' end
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
    and c.ranking_consentimiento in ('nombre', 'inicial')   -- nulo y 'no' quedan fuera
  group by c.id, c.nombre, c.foto_path, c.ranking_consentimiento;

-- Quien entra a la aplicación la puede leer; el anónimo no, como todo lo demás.
revoke all on ranking_publico from public, anon;
grant select on ranking_publico to authenticated;


-- ------------------------------------------------------------
-- 2 · Los equipos que concursan
--
-- Un equipo es un grupo de alumnas que compite contra otro durante un periodo:
-- el reto de enero, las de la mañana contra las de la tarde, lo que el estudio
-- decida. No es una categoría permanente de la persona, es una inscripción con
-- fechas, y por eso son dos tablas y no una columna en `clientes`: alguien
-- puede estar en el reto de enero y en el de marzo, y el de enero no se borra
-- cuando termina.
--
-- `hasta` nulo = el equipo sigue abierto. Mismo criterio que `liberado_en` en
-- `lugares_bloqueados` y `pagado_en` en `egresos`: la fecha dice cuándo, que es
-- lo que un `boolean` no sabe contestar.
-- ------------------------------------------------------------
create table if not exists equipos (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  color       text,
  desde       date not null default current_date,
  hasta       date,
  creado_en   timestamptz not null default now(),
  constraint equipos_fechas check (hasta is null or hasta >= desde)
);

comment on table equipos is
  'Los equipos que concursan entre sí. `hasta` nulo = el concurso sigue abierto.';

create table if not exists equipo_miembros (
  id          uuid primary key default gen_random_uuid(),
  equipo_id   uuid not null references equipos(id) on delete cascade,
  cliente_id  uuid not null references clientes(id) on delete cascade,
  creado_en   timestamptz not null default now(),
  unique (equipo_id, cliente_id)
);

create index if not exists equipo_miembros_cliente on equipo_miembros (cliente_id);

-- Nadie puede estar en dos equipos abiertos a la vez: competir contra uno
-- mismo no es una competencia, y el marcador quedaría contando dos veces la
-- misma clase. Un índice no alcanza —hay que mirar `equipos.hasta`—, así que
-- va como disparador.
create or replace function un_equipo_abierto_por_persona() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1
      from equipo_miembros m
      join equipos e on e.id = m.equipo_id
     where m.cliente_id = new.cliente_id
       and m.equipo_id <> new.equipo_id
       and e.hasta is null
  ) and exists (select 1 from equipos e where e.id = new.equipo_id and e.hasta is null)
  then
    raise exception 'Esa persona ya está en otro equipo abierto. Sácala de ese primero.';
  end if;
  return new;
end $$;

drop trigger if exists equipo_miembros_uno_abierto on equipo_miembros;
create trigger equipo_miembros_uno_abierto
  before insert or update on equipo_miembros
  for each row execute function un_equipo_abierto_por_persona();


-- ------------------------------------------------------------
-- 3 · El marcador del equipo
--
-- Cuenta solo las clases dadas **dentro** de las fechas del concurso. Es la
-- diferencia entre un marcador y una suma: lo que alguien hizo antes de
-- entrar al equipo no es del equipo.
-- ------------------------------------------------------------
create or replace view equipos_marcador as
  select
    e.id, e.nombre, e.color, e.desde, e.hasta,
    (e.hasta is null)                       as abierto,
    count(distinct m.cliente_id)                          as integrantes,
    count(r.id) filter (where cl.id is not null)          as asistencias,
    case when count(distinct m.cliente_id) = 0 then 0
         else round(count(r.id) filter (where cl.id is not null)::numeric
                    / count(distinct m.cliente_id), 1) end as por_persona
  from equipos e
  left join equipo_miembros m on m.equipo_id = e.id
  -- El `left join` a clases lleva el rango pegado, así que una asistencia
  -- fuera de las fechas del concurso llega con `cl.id` nulo. El `filter` del
  -- count es lo que la descarta: sin él se contarían también las de antes de
  -- entrar al equipo, que no son del equipo.
  left join reservas r  on r.cliente_id = m.cliente_id and r.estado = 'asistio'
  left join clases   cl on cl.id = r.clase_id
                       and cl.fecha >= e.desde
                       and (e.hasta is null or cl.fecha <= e.hasta)
  group by e.id, e.nombre, e.color, e.desde, e.hasta;

revoke all on equipos_marcador from public, anon;
grant select on equipos_marcador to authenticated;


-- ------------------------------------------------------------
-- 4 · Quién puede qué
--
-- Los equipos los arma el estudio; todos los ven, porque el chiste de un
-- concurso es que se vea el marcador.
-- ------------------------------------------------------------
alter table equipos          enable row level security;
alter table equipos          force  row level security;
alter table equipo_miembros  enable row level security;
alter table equipo_miembros  force  row level security;

drop policy if exists equipos_lectura on equipos;
create policy equipos_lectura on equipos
  for select to authenticated using (true);

drop policy if exists equipos_admin on equipos;
create policy equipos_admin on equipos
  for all to authenticated using (es_admin()) with check (es_admin());

drop policy if exists equipo_miembros_lectura on equipo_miembros;
create policy equipo_miembros_lectura on equipo_miembros
  for select to authenticated using (true);

drop policy if exists equipo_miembros_admin on equipo_miembros;
create policy equipo_miembros_admin on equipo_miembros
  for all to authenticated using (es_admin()) with check (es_admin());


-- ------------------------------------------------------------
-- 5 · El módulo nuevo del menú
--
-- `modulos` es la lista que la pantalla de accesos ofrece. Si el módulo no
-- está aquí, el super admin no puede repartirlo y el renglón del menú queda
-- fuera del control de acceso, que es justo lo que no se quiere.
--
-- Va como módulo normal, no en beta: la regla de `en_beta` es al revés —un
-- módulo en beta no lo ve nadie salvo a quien se le dé— y aquí la etiqueta
-- «beta» de la pantalla ya cumple su papel de avisar que es reciente.
-- ------------------------------------------------------------
insert into modulos (clave, nota) values
  ('comunidad', 'Rachas, ranking y costo de las faltas')
on conflict (clave) do update set nota = excluded.nota;


select 'comunidad lista' as estado,
       (select count(*) from information_schema.tables
         where table_name in ('equipos', 'equipo_miembros'))            as tablas,
       (select count(*) from information_schema.views
         where table_name in ('ranking_publico', 'equipos_marcador'))   as vistas,
       (select count(*) from pg_policies
         where tablename in ('equipos', 'equipo_miembros'))             as politicas,
       (select count(*) from modulos where clave = 'comunidad')         as modulo;
