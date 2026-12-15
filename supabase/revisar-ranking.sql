-- ¿Por qué el renglón 2 salió en FALTA? · 15-dic-2026
--
-- La comprobación que falló mira el TEXTO de la vista, buscando `btrim`, que
-- es como Postgres suele guardar un `trim(...)`. Eso prueba cómo Postgres
-- *imprime* el SQL, no lo que la vista *hace*: si lo imprime de otra forma, el
-- renglón sale en FALTA aunque todo esté bien, y si de verdad falta el recorte,
-- tampoco distingue una cosa de la otra.
--
-- Esto contesta las dos preguntas de verdad, sin depender de cómo se imprima.
-- Es solo de lectura: no cambia nada.

select
  -- 1. Lo que importa: ¿algún nombre sale con espacio al final?
  --    0 = ninguno = el recorte está haciendo su trabajo.
  (select count(*) from ranking_publico where nombre <> btrim(nombre))        as nombres_con_espacio,

  -- 2. Cuántos renglones hay. Si es 0, lo de arriba no prueba nada: no hay a
  --    quién recortarle el nombre todavía.
  (select count(*) from ranking_publico)                                      as renglones,

  -- 3. Y cuántos de ésos son de alguien con UN SOLO nombre, que es el caso que
  --    el recorte vino a arreglar. Si es 0, el defecto no se puede reproducir
  --    hoy con los datos que hay.
  (select count(*) from clientes
    where activo and ranking_consentimiento in ('nombre','inicial')
      and split_part(nombre, ' ', 2) = '')                                    as de_un_solo_nombre,

  -- 4. Cómo quedó guardada la vista, para ver con qué nombre imprimió el
  --    recorte. Si aquí aparece `btrim` o `TRIM`, la vista sí se reemplazó.
  (select substring(definition from 'else[^,]*') from pg_views
    where schemaname = 'public' and viewname = 'ranking_publico')             as asi_quedo_guardada;
