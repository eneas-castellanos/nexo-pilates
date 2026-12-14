-- ============================================================
-- 11 · CAMAS FUERA DE SERVICIO
--
-- Eneas, 14-dic-2026: «deberíamos de tener en la parte de las máquinas de
-- reformer bloqueo de camas como un concepto, por mantenimiento o por alguna
-- falla».
--
-- No existía. Lo único que había era bajar a mano la capacidad de la clase,
-- que es un número sin memoria: no dice qué cama, ni por qué, ni desde cuándo,
-- y al día siguiente nadie se acuerda de volver a subirlo. Un reformer que se
-- descompone un martes y se arregla el viernes deja rastro en tres días de
-- agenda, y ese rastro tiene que vivir en algún lado.
--
-- `liberado_en` nulo = sigue fuera de servicio. Es fecha y no `boolean` por la
-- misma razón que `egresos.pagado_en`: «ya se arregló» siempre lleva pegado un
-- «¿cuándo?», y con eso se puede decir cuánto tiempo estuvo caída una cama.
--
-- El bloqueo es del ÁREA y el NÚMERO de lugar, no del acomodo. En el reformer
-- eso es exacto, porque las camas están atornilladas al piso y el lugar 3 es
-- siempre la misma cama. En el área funcional los acomodos renumeran al
-- guardar, así que ahí un bloqueo hay que revisarlo si se cambia el acomodo;
-- la pantalla lo advierte.
--
-- Correr después del 10.
-- ============================================================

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

-- Un lugar no puede estar bloqueado dos veces a la vez. El índice es parcial
-- porque el histórico sí guarda varios bloqueos del mismo lugar, uno por avería.
create unique index if not exists lugares_bloqueados_vivo
  on lugares_bloqueados (sala_id, lugar) where liberado_en is null;

create index if not exists lugares_bloqueados_sala
  on lugares_bloqueados (sala_id) where liberado_en is null;

alter table lugares_bloqueados enable row level security;
alter table lugares_bloqueados force row level security;

-- Todos los que entran lo leen: la alumna tiene que ver por qué no puede
-- apartar esa cama, y el instructor por qué su clase tiene un lugar menos.
drop policy if exists lugares_bloqueados_lectura on lugares_bloqueados;
create policy lugares_bloqueados_lectura on lugares_bloqueados
  for select to authenticated using (true);

-- Lo escribe quien administra: es una decisión del estudio sobre su equipo.
drop policy if exists lugares_bloqueados_admin on lugares_bloqueados;
create policy lugares_bloqueados_admin on lugares_bloqueados
  for all to authenticated using (es_admin()) with check (es_admin());

select 'bloqueos listos' as estado,
       (select count(*) from information_schema.tables
         where table_name = 'lugares_bloqueados') as tabla,
       (select count(*) from pg_policies
         where tablename = 'lugares_bloqueados') as politicas;
