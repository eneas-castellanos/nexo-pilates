-- Los cuatro pendientes en una sola corrida · 14-dic-2026
--
-- Armado de `10-acomodos.sql`, `11-bloqueos.sql`, `12-comunidad.sql` y
-- `13-captacion.sql`, en ese orden, con la tabla de comprobación al final.
-- **La fuente son esos cuatro archivos**, no éste: aquí van sin los
-- comentarios y sin sus selects de comprobación, porque el SQL Editor de
-- Supabase solo enseña el resultado del ÚLTIMO select de todo lo pegado y los
-- de en medio no se verían. Para entender qué hace cada cosa, y por qué, hay
-- que leerlos allá.
--
-- Esto existe para pegar una sola vez. Todo corre en una transacción: si algo
-- falla no se aplica nada, que es mejor que quedarse a medias, y los cuatro
-- están escritos para poder correrse dos veces sin romper nada.
--
-- El resultado son 25 renglones con veredicto OK o FALTA. El 25 no está en
-- `verificar-pendientes.sql` y no puede estar: pregunta por
-- `categorias.sala_id`, que aquí ya existe porque el 10 acaba de correr, pero
-- allá tronaría si alguien lo corre antes. Si sale FALTA no es un error, son
-- categorías cuyo nombre no dice «reformer» ni «funcional»: se les pone el
-- área a mano en Catálogo de clases.

-- ===== 10-acomodos =====
create table if not exists acomodos (
  id         uuid primary key default gen_random_uuid(),
  sala_id    uuid not null references salas(id) on delete cascade,
  nombre     text not null,
  posiciones jsonb not null default '[]'::jsonb,
  activo     boolean not null default true,
  creado_en  timestamptz not null default now()
);

create index if not exists acomodos_sala on acomodos (sala_id) where activo;

alter table clases add column if not exists acomodo_id uuid references acomodos(id) on delete set null;

create index if not exists clases_acomodo on clases (acomodo_id) where acomodo_id is not null;

alter table acomodos enable row level security;
alter table acomodos force row level security;

drop policy if exists acomodos_lectura on acomodos;
drop policy if exists acomodos_admin on acomodos;

create policy acomodos_lectura on acomodos
  for select to authenticated using (true);
create policy acomodos_admin on acomodos
  for all to authenticated using (es_admin()) with check (es_admin());

insert into acomodos (id, sala_id, nombre, posiciones) values
  ('00000000-0000-4000-8000-ac0000000001', '00000000-0000-4000-8000-5a1a00000002', 'Funcional · 10 estaciones',
   '[{"n":0,"inst":true,"x":3,"y":0.3,"w":1.1,"h":1.1},{"n":1,"x":0.3,"y":1.9,"w":1.1,"h":1.1},{"n":2,"x":1.65,"y":1.9,"w":1.1,"h":1.1},{"n":3,"x":3,"y":1.9,"w":1.1,"h":1.1},{"n":4,"x":4.35,"y":1.9,"w":1.1,"h":1.1},{"n":5,"x":5.7,"y":1.9,"w":1.1,"h":1.1},{"n":6,"x":0.3,"y":3.25,"w":1.1,"h":1.1},{"n":7,"x":1.65,"y":3.25,"w":1.1,"h":1.1},{"n":8,"x":3,"y":3.25,"w":1.1,"h":1.1},{"n":9,"x":4.35,"y":3.25,"w":1.1,"h":1.1},{"n":10,"x":5.7,"y":3.25,"w":1.1,"h":1.1}]'::jsonb),
  ('00000000-0000-4000-8000-ac0000000002', '00000000-0000-4000-8000-5a1a00000002', 'Baile · 18 de pie',
   '[{"n":0,"inst":true,"x":2.4,"y":0.3,"w":1.1,"h":1.1},{"n":1,"x":0.3,"y":1.9,"w":0.8,"h":0.8},{"n":2,"x":1.35,"y":1.9,"w":0.8,"h":0.8},{"n":3,"x":2.4,"y":1.9,"w":0.8,"h":0.8},{"n":4,"x":3.45,"y":1.9,"w":0.8,"h":0.8},{"n":5,"x":4.5,"y":1.9,"w":0.8,"h":0.8},{"n":6,"x":5.55,"y":1.9,"w":0.8,"h":0.8},{"n":7,"x":0.3,"y":2.95,"w":0.8,"h":0.8},{"n":8,"x":1.35,"y":2.95,"w":0.8,"h":0.8},{"n":9,"x":2.4,"y":2.95,"w":0.8,"h":0.8},{"n":10,"x":3.45,"y":2.95,"w":0.8,"h":0.8},{"n":11,"x":4.5,"y":2.95,"w":0.8,"h":0.8},{"n":12,"x":5.55,"y":2.95,"w":0.8,"h":0.8},{"n":13,"x":0.3,"y":4,"w":0.8,"h":0.8},{"n":14,"x":1.35,"y":4,"w":0.8,"h":0.8},{"n":15,"x":2.4,"y":4,"w":0.8,"h":0.8},{"n":16,"x":3.45,"y":4,"w":0.8,"h":0.8},{"n":17,"x":4.5,"y":4,"w":0.8,"h":0.8},{"n":18,"x":5.55,"y":4,"w":0.8,"h":0.8}]'::jsonb),
  ('00000000-0000-4000-8000-ac0000000003', '00000000-0000-4000-8000-5a1a00000002', 'Circuito · 6 estaciones',
   '[{"n":0,"inst":true,"x":3,"y":0.3,"w":1.1,"h":1.1},{"n":1,"x":0.3,"y":1.9,"w":1.1,"h":1.1},{"n":2,"x":1.65,"y":1.9,"w":1.1,"h":1.1},{"n":3,"x":3,"y":1.9,"w":1.1,"h":1.1},{"n":4,"x":0.3,"y":3.25,"w":1.1,"h":1.1},{"n":5,"x":1.65,"y":3.25,"w":1.1,"h":1.1},{"n":6,"x":3,"y":3.25,"w":1.1,"h":1.1}]'::jsonb)
on conflict (id) do update set
  nombre     = excluded.nombre,
  posiciones = excluded.posiciones;


alter table tipos_clase add column if not exists acomodo_id uuid references acomodos(id) on delete set null;

create index if not exists tipos_clase_acomodo on tipos_clase (acomodo_id) where acomodo_id is not null;


alter table categorias add column if not exists sala_id uuid references salas(id) on delete set null;

update categorias set sala_id = '00000000-0000-4000-8000-5a1a00000001'
  where sala_id is null and nombre ilike '%reformer%';
update categorias set sala_id = '00000000-0000-4000-8000-5a1a00000002'
  where sala_id is null and nombre ilike '%funcional%';

-- ===== 11-bloqueos =====
create table if not exists lugares_bloqueados (
  id            uuid primary key default gen_random_uuid(),
  sala_id       uuid not null references salas(id) on delete cascade,
  lugar         integer not null check (lugar > 0),
  motivo        text not null,
  nota          text,
  desde         date not null default current_date,
  liberado_en   timestamptz,
  creado_en     timestamptz not null default now()
);

comment on column lugares_bloqueados.liberado_en is
  'Cuándo volvió a servicio. Nulo = sigue fuera de servicio.';

create unique index if not exists lugares_bloqueados_vivo
  on lugares_bloqueados (sala_id, lugar) where liberado_en is null;

create index if not exists lugares_bloqueados_sala
  on lugares_bloqueados (sala_id) where liberado_en is null;

alter table lugares_bloqueados enable row level security;
alter table lugares_bloqueados force row level security;

drop policy if exists lugares_bloqueados_lectura on lugares_bloqueados;
create policy lugares_bloqueados_lectura on lugares_bloqueados
  for select to authenticated using (true);

drop policy if exists lugares_bloqueados_admin on lugares_bloqueados;
create policy lugares_bloqueados_admin on lugares_bloqueados
  for all to authenticated using (es_admin()) with check (es_admin());

-- ===== 12-comunidad =====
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

revoke all on ranking_publico from public, anon;
grant select on ranking_publico to authenticated;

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
  left join reservas r  on r.cliente_id = m.cliente_id and r.estado = 'asistio'
  left join clases   cl on cl.id = r.clase_id
                       and cl.fecha >= e.desde
                       and (e.hasta is null or cl.fecha <= e.hasta)
  group by e.id, e.nombre, e.color, e.desde, e.hasta;

revoke all on equipos_marcador from public, anon;
grant select on equipos_marcador to authenticated;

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

insert into modulos (clave, nota) values
  ('comunidad', 'Rachas, ranking y costo de las faltas')
on conflict (clave) do update set nota = excluded.nota;

-- ===== 13-captacion =====
alter table clientes add column if not exists origen text;
alter table clientes add column if not exists origen_detalle text;

comment on column clientes.origen is
  'Por dónde llegó: instagram, facebook, recomendacion, paso-por-fuera, google, otro. Texto y no enum, para que abrir un canal nuevo no pida una migración.';
comment on column clientes.origen_detalle is
  'El detalle libre: quién la recomendó, qué publicación la trajo.';

create index if not exists clientes_origen on clientes (origen) where origen is not null;

do $$ begin
  if not exists (select 1 from pg_type where typname = 'tipo_paquete') then
    create type tipo_paquete as enum ('paquete', 'ilimitado', 'suscripcion', 'prueba');
  end if;
end $$;

alter table paquetes add column if not exists tipo tipo_paquete not null default 'paquete';

comment on column paquetes.tipo is
  'Qué clase de plan es. El centinela clases >= 999 sigue mandando sobre esto: marcar mal un paquete no lo vuelve ilimitado.';

update paquetes set tipo = 'ilimitado' where clases >= 999 and tipo = 'paquete';

alter table compras add column if not exists es_prueba boolean not null default false;

comment on column compras.es_prueba is
  'Clase de muestra. Si convirtió no se guarda: se deriva de que haya una compra posterior que no sea prueba.';

create index if not exists compras_prueba on compras (cliente_id) where es_prueba;

create or replace view conversion_pruebas as
  with pruebas as (
    select cliente_id, min(fecha_compra) as primera_prueba
      from compras where es_prueba group by cliente_id
  )
  select
    p.cliente_id,
    c.nombre,
    c.origen,
    p.primera_prueba,
    exists (
      select 1 from compras o
       where o.cliente_id = p.cliente_id
         and not o.es_prueba
         and o.fecha_compra >= p.primera_prueba
    ) as convirtio
  from pruebas p
  join clientes c on c.id = p.cliente_id;

revoke all on conversion_pruebas from public, anon;
grant select on conversion_pruebas to authenticated;

-- ===== la tabla de comprobación =====
select x.revisa, x.hay, x.esperado,
       case when x.hay >= x.esperado then 'OK' else 'FALTA' end as veredicto
  from (

  select 1 as n, '07 · bitácora de invitaciones' as revisa,
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'invitaciones')                              as hay, 1 as esperado union all
  select 2, '07 · correo del instructor',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'profesores' and column_name = 'email'),        1 union all

  select 3, '08 · un lugar, una reserva',
    (select count(*) from pg_indexes where schemaname = 'public' and indexname = 'reservas_lugar_unico'),                                          1 union all

  select 4, '09 · la guarda invited_at',
    (select count(*) from pg_proc where proname = 'perfil_al_invitar' and prosrc like '%invited_at%'),                                             1 union all

  select 5, 'Etapa 4 · los cuatro roles',
    (select count(*) from pg_enum e join pg_type ty on ty.oid = e.enumtypid where ty.typname = 'rol_usuario'),                                     4 union all
  select 6, 'Etapa 4 · perfiles.nombre',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'perfiles' and column_name = 'nombre'),         1 union all
  select 7, 'Etapa 4 · los 21 módulos',
    (select count(*) from modulos),                                                                                                              21 union all
  select 8, 'Etapa 4 · perfiles con cuenta',
    (select count(*) from perfiles),                                                                                                               5 union all

  select 9, '10 · tabla acomodos',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'acomodos'),                                   1 union all
  select 10, '10 · clases.acomodo_id',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'clases'      and column_name = 'acomodo_id'),  1 union all
  select 11, '10 · tipos_clase.acomodo_id',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'tipos_clase' and column_name = 'acomodo_id'),  1 union all
  select 12, '10 · categorias.sala_id',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'categorias'  and column_name = 'sala_id'),     1 union all

  select 13, '11 · tabla lugares_bloqueados',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'lugares_bloqueados'),                          1 union all
  select 14, '11 · políticas del bloqueo',
    (select count(*) from pg_policies where tablename = 'lugares_bloqueados'),                                                                      2 union all

  select 15, '12 · consentimiento del ranking',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'clientes'
       and column_name in ('ranking_consentimiento', 'ranking_consentimiento_ts')),                                                                 2 union all
  select 16, '12 · vista ranking_publico',
    (select count(*) from information_schema.views   where table_schema = 'public' and table_name = 'ranking_publico'),                             1 union all
  select 17, '12 · tablas de equipos',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name in ('equipos', 'equipo_miembros')),               2 union all
  select 18, '12 · políticas de equipos',
    (select count(*) from pg_policies where tablename in ('equipos', 'equipo_miembros')),                                                           4 union all
  select 19, '12 · nadie en dos equipos a la vez',
    (select count(*) from pg_trigger where tgname = 'equipo_miembros_uno_abierto'),                                                                 1 union all
  select 20, '12 · módulo comunidad',
    (select count(*) from modulos where clave = 'comunidad'),                                                                                      1 union all

  select 21, '13 · origen del cliente',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'clientes'
       and column_name in ('origen', 'origen_detalle')),                                                                                            2 union all
  select 22, '13 · tipo de paquete',
    (select count(*) from pg_enum e join pg_type ty on ty.oid = e.enumtypid where ty.typname = 'tipo_paquete'),                                     4 union all
  select 23, '13 · compras.es_prueba',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'compras' and column_name = 'es_prueba'),        1 union all
  select 24, '13 · vista conversion_pruebas',
    (select count(*) from information_schema.views   where table_schema = 'public' and table_name = 'conversion_pruebas'),                           1 union all
  select 25, '10 · categorías con área asignada',
    (select count(*) from categorias where sala_id is not null),
    (select count(*) from categorias)

) x
 order by x.n;
