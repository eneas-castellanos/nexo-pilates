-- ============================================================
-- NEXO PILATES — FASE 3 · Los acomodos del área funcional
-- Correr DESPUÉS de 01-schema.sql, 02-rls.sql y 03-salas.sql.
-- Es idempotente: se puede volver a correr sin romper nada.
--
-- POR QUÉ EXISTE ESTO
-- Las dos áreas del estudio no son iguales, y la diferencia es física. Las
-- camas del reformer están atornilladas al piso: ese plano es un hecho y la
-- app solo lo muestra. El área funcional no tiene nada fijo, y lo que cabe
-- depende de la clase —en una de baile nadie se acuesta, así que caben muchas
-- más personas de pie que tapetes caben en el suelo—.
--
-- Por eso el acomodo de esa área es un dato del estudio y no una constante del
-- código: se arrastra desde *Estudio → Áreas del estudio* y cada clase puede
-- usar el suyo.
--
-- COMPATIBLE HACIA ATRÁS, A PROPÓSITO
-- `clases.acomodo_id` admite nulo, y nulo significa «las posiciones del área»,
-- que es exactamente lo que hacía la app antes de que esto existiera. Mientras
-- nadie elija un acomodo, el comportamiento es idéntico al de siempre. Es el
-- mismo criterio que se usó con `tipos_clase.costo_creditos`.
-- ============================================================

create table if not exists acomodos (
  id         uuid primary key default gen_random_uuid(),
  sala_id    uuid not null references salas(id) on delete cascade,
  nombre     text not null,
  -- [{ n, x, y, w, h, inst }] en metros, igual que `salas.posiciones`.
  -- n = 0 con inst = true es el lugar del instructor, que no cuenta en el aforo.
  posiciones jsonb not null default '[]'::jsonb,
  activo     boolean not null default true,
  creado_en  timestamptz not null default now()
);

create index if not exists acomodos_sala on acomodos (sala_id) where activo;

-- El acomodo que usa cada clase. Nulo = el del área, como siempre.
-- `on delete set null` y no `cascade`: borrar un acomodo jamás debe borrar
-- clases con gente agendada. La app además impide borrar uno que esté en uso.
alter table clases add column if not exists acomodo_id uuid references acomodos(id) on delete set null;

create index if not exists clases_acomodo on clases (acomodo_id) where acomodo_id is not null;

-- ------------------------------------------------------------
-- RLS — el mismo trato que el resto del catálogo del estudio:
-- lo lee cualquiera que haya entrado, lo escribe el administrador.
-- La alumna necesita leerlo para que su mapa de lugares se dibuje bien.
-- ------------------------------------------------------------
alter table acomodos enable row level security;
alter table acomodos force row level security;

drop policy if exists acomodos_lectura on acomodos;
drop policy if exists acomodos_admin on acomodos;

create policy acomodos_lectura on acomodos
  for select to authenticated using (true);
create policy acomodos_admin on acomodos
  for all to authenticated using (es_admin()) with check (es_admin());

-- ------------------------------------------------------------
-- Los tres acomodos de arranque. Ids fijos, los mismos que el sandbox, para
-- que un respaldo exportado del navegador entre en esta base sin chocar.
-- Son un punto de partida editable, no una instalación: el estudio los
-- arrastra, los renombra y crea los suyos.
-- ------------------------------------------------------------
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

-- ------------------------------------------------------------
-- Comprobación: debe decir «acomodos listos · 3 · 1», o sea tres acomodos
-- del área funcional y la columna nueva en `clases`.
-- ------------------------------------------------------------
select 'acomodos listos'                                              as estado,
       (select count(*) from acomodos)                                as acomodos,
       (select count(*) from information_schema.columns
         where table_name = 'clases' and column_name = 'acomodo_id')  as columna_en_clases;

-- ------------------------------------------------------------
-- SEGUNDA PARTE (14-dic-2026) — el acomodo vive en el catálogo
--
-- Eneas, al revisar la primera versión: «ya cuando hago la agenda ya pongo el
-- catálogo de clases y ya viene con la gente que cabe». Tiene razón, y hay un
-- argumento más fuerte que la comodidad: el cupo estaba en la categoría
-- (`categorias.cupo`), pero el estudio no piensa en categorías, piensa en
-- clases —«Mat caben 10», «Tabata 12», «baile 9 parejas»—, y eso son
-- subcategorías. El dato estaba guardado un nivel más arriba de donde se
-- decide. Es el mismo criterio por el que `costo_creditos` vive aquí.
--
-- `clases.acomodo_id` se queda: la agenda hereda el del tipo y se puede
-- cambiar para un día suelto, que es la excepción, no la regla.
-- ------------------------------------------------------------
alter table tipos_clase add column if not exists acomodo_id uuid references acomodos(id) on delete set null;

create index if not exists tipos_clase_acomodo on tipos_clase (acomodo_id) where acomodo_id is not null;

select 'catálogo listo' as estado,
       (select count(*) from information_schema.columns
         where table_name = 'tipos_clase' and column_name = 'acomodo_id') as columna_en_tipos;

-- En qué área se dan las clases de cada categoría. Faltaba, y por eso el
-- catálogo llegó a ofrecer un acomodo de baile a una clase de reformer, donde
-- las camas están atornilladas al piso. Una categoría se da siempre en la
-- misma área —eso es lo que la hace una categoría—, así que el dato vive ahí
-- y la agenda lo hereda.
alter table categorias add column if not exists sala_id uuid references salas(id) on delete set null;

update categorias set sala_id = '00000000-0000-4000-8000-5a1a00000001'
  where sala_id is null and nombre ilike '%reformer%';
update categorias set sala_id = '00000000-0000-4000-8000-5a1a00000002'
  where sala_id is null and nombre ilike '%funcional%';

select 'áreas por categoría' as estado,
       count(*) filter (where sala_id is not null) as con_area,
       count(*) filter (where sala_id is null)     as sin_area
  from categorias;
