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

-- La comprobación mira lo que la vista HACE, no cómo quedó escrita.
--
-- Antes buscaba `btrim` dentro del texto de la vista, porque es como Postgres
-- suele guardar un `trim(...)`. Eso afirma algo sobre cómo Postgres *imprime*
-- el SQL, que no es lo que nos importa y no es nuestro: si lo imprime de otra
-- forma sale FALTA con todo bien, y ese FALTA manda a alguien a buscar un
-- error que no existe. Pasó la primera vez que se corrió.
--
-- `con_espacio` es lo único que de verdad hay que leer: tiene que ser 0.
--
-- Con `de_un_solo_nombre` en 0 el renglón pasa sin probar nada —no hay a quién
-- recortarle el nombre—, y eso se enseña en vez de esconderse. Quien sí prueba
-- el recorte caso por caso es `npm run prueba:vistas`, contra este archivo.
select 'nombre recortado al día'                                              as estado,
       (select count(*) from ranking_publico where nombre <> btrim(nombre))   as con_espacio,
       (select count(*) from clientes
         where activo and ranking_consentimiento in ('nombre','inicial')
           and split_part(nombre, ' ', 2) = '')                               as de_un_solo_nombre;
