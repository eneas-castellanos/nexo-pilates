-- Cómo estuvo la clase · Bloque B 14 (correr después del 16)
--
-- Con cinco instructoras nuevas, **la única señal de calidad que no depende de
-- una queja**. Hoy el estudio se entera de que una clase salió mal cuando
-- alguien se molesta lo suficiente como para decirlo, que es tarde y es el
-- sesgo más caro que hay: las que se van calladas no aparecen en ningún lado.
--
-- Se califica **la reserva, no la clase**: una por persona que asistió, y la
-- llave única lo garantiza sin tener que acordarse. Cuelga de `reservas` y no
-- de `clases` + `clientes` porque la reserva **ya es** ese par, y porque así
-- quien no fue no puede calificar: no tiene reserva en estado `asistio`.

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

-- La alumna escribe la suya y la puede volver a leer —para saber que quedó—,
-- pero **no las de las demás**: el promedio de una clase es del estudio, no de
-- quien fue a ella.
drop policy if exists calificaciones_alumno on calificaciones;
create policy calificaciones_alumno on calificaciones
  for select to authenticated using (
    reserva_id in (select id from reservas where cliente_id = mi_cliente_id()));

drop policy if exists calificaciones_alumno_escribe on calificaciones;
create policy calificaciones_alumno_escribe on calificaciones
  for insert to authenticated with check (
    reserva_id in (select id from reservas
                    where cliente_id = mi_cliente_id() and estado = 'asistio'));

-- Se corrige, no se borra: cambiar de opinión sobre una clase es legítimo;
-- borrarla para que no quede constancia, no. Sin política de delete.
drop policy if exists calificaciones_alumno_corrige on calificaciones;
create policy calificaciones_alumno_corrige on calificaciones
  for update to authenticated using (
    reserva_id in (select id from reservas where cliente_id = mi_cliente_id()));

drop policy if exists calificaciones_admin on calificaciones;
create policy calificaciones_admin on calificaciones
  for all to authenticated using (es_admin()) with check (es_admin());

-- Lo que el instructor puede ver de lo suyo: **el promedio y cuántas**, sin
-- nombres y sin comentarios. Es la diferencia entre «¿cómo voy?» y «¿quién me
-- puso dos?», y solo la primera mejora la clase siguiente. Con menos de tres
-- calificaciones no devuelve nada: con una o dos, quién la escribió se adivina.
create or replace view mis_calificaciones with (security_invoker = false) as
  select cl.profesor_id,
         to_char(cl.fecha, 'YYYY-MM')        as mes,
         round(avg(ca.estrellas), 2)         as promedio,
         count(*)                            as cuantas
    from calificaciones ca
    join reservas r  on r.id = ca.reserva_id
    join clases   cl on cl.id = r.clase_id
   -- SOLO LAS SUYAS. Sin este `where` la vista se llamaba «mis» y no lo era:
   -- `security_invoker = false` la hace correr con los permisos de quien la
   -- creó, así que no vuelve a pasar por la RLS de `calificaciones`, y el
   -- `grant ... to authenticated` de abajo se la daba a TODOS los que entran
   -- —cualquier instructor y cualquier alumna— con el promedio de todos
   -- dentro. El filtro de una vista así lo pone la vista, en su `where`, como
   -- `alumnos_de_mis_clases`; no hay RLS detrás que lo salve.
   where cl.profesor_id = mi_profesor_id()
   group by cl.profesor_id, to_char(cl.fecha, 'YYYY-MM')
  having count(*) >= 3;

revoke all on mis_calificaciones from public, anon;
grant select on mis_calificaciones to authenticated;

select 'calificaciones listas' as estado,
       (select count(*) from information_schema.tables
         where table_schema = 'public' and table_name = 'calificaciones')  as tabla,
       (select count(*) from pg_policies where tablename = 'calificaciones') as politicas,
       (select count(*) from pg_views
         where schemaname = 'public' and viewname = 'mis_calificaciones')   as vista;
