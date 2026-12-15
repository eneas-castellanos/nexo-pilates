-- El nombre recortado, sin el espacio de más · 15-dic-2026 (correr después del 13)
--
-- `ranking_publico` arma el nombre corto con `split_part`. Para «Carla Mendoza»
-- da «Carla M.», que es lo correcto. Para alguien de **un solo nombre** —«Ana»,
-- que es como se registra más de una— el segundo `split_part` devuelve cadena
-- vacía y queda «Ana » con un espacio al final.
--
-- En pantalla no se ve: HTML colapsa el espacio. Se arregla igual porque
-- `src/datos/vistas.js` deriva esta misma vista para el sandbox usando
-- `nombreCorto()`, que sí recorta, y `npm run prueba:vistas` afirma que las dos
-- dan lo mismo. Dejar una diferencia conocida mientras se afirma que no la hay
-- es exactamente el hábito que dejó estas vistas sin conectar durante un día.
--
-- Es `create or replace`, así que correrlo dos veces no hace nada nuevo.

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

-- La comprobación, y por qué está escrita así.
--
-- La primera versión buscaba `btrim` dentro del texto guardado de la vista,
-- porque es como Postgres *suele* imprimir un `trim(...)`. Salió FALTA con la
-- vista perfectamente bien: puede quedar como `TRIM(BOTH FROM …)`, y un `like`
-- distingue mayúsculas. Dar por hecho cómo imprime Postgres el SQL que guarda
-- es el error, y se cometió dos veces seguidas el mismo día.
--
-- `ilike` no distingue mayúsculas, así que da igual con cuál de los dos
-- nombres lo imprima: lo que se afirma es que **el recorte está en la vista**,
-- que es lo que este archivo vino a poner.
--
-- `con_espacio` tiene que ser 0. Con la base todavía sin alumnas que hayan
-- dado su consentimiento, da 0 sin probar nada; por eso va acompañado de
-- `tiene_recorte`, que sí dice algo con la base vacía. Quien prueba el recorte
-- caso por caso es `npm run prueba:vistas`, contra este archivo.
select 'nombre recortado al día'                                              as estado,
       (select count(*) from pg_views
         where schemaname = 'public' and viewname = 'ranking_publico'
           and definition ilike '%trim%')                                     as tiene_recorte,
       (select count(*) from ranking_publico where nombre <> btrim(nombre))   as con_espacio;
