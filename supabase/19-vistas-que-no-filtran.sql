-- 19 · Dos vistas que se daban a todos sin filtrar · 15-dic-2026
--
-- Correctivo, y es de seguridad. Córrase después del 18. Son dos
-- `create or replace view`: no tocan ningún dato y es inofensivo repetirlos.
--
-- Las dos tienen el mismo defecto, y por eso van juntas: una vista con
-- `security_invoker = false` corre con los permisos de quien la creó y **no
-- vuelve a pasar por la RLS** de las tablas de abajo. Con un
-- `grant select ... to authenticated` —y en Supabase todos entran como
-- `authenticated`— eso significa que el filtro lo tiene que poner la vista, en
-- su `where`, como hace `alumnos_de_mis_clases`. Si no lo pone, no hay nada
-- detrás que la salve.
--
-- Ninguna de las dos dio señal, y no podía darla: en el sandbox no hay RLS, así
-- que las dos pantallas se veían perfectas. Una vista nueva se revisa
-- preguntando **qué devuelve si la consulta alguien a quien no le toca**.
--
-- 1 · `mis_calificaciones` — QUÉ ESTABA MAL
--
-- La vista del 17 no llevaba `where`. Dos cosas que por separado están bien se
-- juntaron en una fuga:
--
--   * `security_invoker` por omisión es FALSE, así que la vista corre con los
--     permisos de quien la creó y **no vuelve a pasar por la RLS** de
--     `calificaciones`, `reservas` ni `clases`;
--   * `grant select on mis_calificaciones to authenticated` se la da a TODOS
--     los que entran, que en Supabase son todos: admin, instructor y alumna.
--
-- Resultado: cualquier instructor podía leer el promedio de los demás, y
-- cualquier alumna el de todo el equipo. En una vista así el filtro lo pone la
-- vista, en su `where` —como `alumnos_de_mis_clases`—, porque detrás no queda
-- RLS que lo salve. Se llamaba «mis» y no lo era.
--
-- Es exactamente lo que advierte `02-rls.sql`: «un `or` de más en una política
-- abre todo sin dar señal». Aquí no fue un `or` de más, fue un `where` de
-- menos, y tampoco dio señal: en el sandbox no hay RLS, así que se veía bien.
--
-- El admin deja de leer esta vista, y está bien: lee `calificaciones` directo,
-- con nombres y comentarios, que es lo que necesita como responsable. Lo que
-- esta vista hace es contestarle al instructor «¿cómo voy?» sin contestarle
-- «¿quién me puso dos?».

create or replace view mis_calificaciones with (security_invoker = false) as
  select cl.profesor_id,
         to_char(cl.fecha, 'YYYY-MM')        as mes,
         round(avg(ca.estrellas), 2)         as promedio,
         count(*)                            as cuantas
    from calificaciones ca
    join reservas r  on r.id = ca.reserva_id
    join clases   cl on cl.id = r.clase_id
   where cl.profesor_id = mi_profesor_id()
   group by cl.profesor_id, to_char(cl.fecha, 'YYYY-MM')
  having count(*) >= 3;

grant select on mis_calificaciones to authenticated;



-- ------------------------------------------------------------
-- 2 · `conversion_pruebas` — QUÉ ESTABA MAL
--
-- Entregaba el **nombre completo** de cada persona que tomó una clase de
-- prueba, **por dónde llegó** al estudio y **si compró después**, a cualquiera
-- que entrara: toda alumna, todo instructor.
--
-- Es más grave que lo de arriba, porque son personas con nombre y apellido. Y
-- contradice de frente lo que el proyecto ya había decidido: el consentimiento
-- de `clientes.ranking_consentimiento` existe para que **otra alumna no vea tu
-- nombre sin que tú lo permitas**, y esta vista lo entregaba por la puerta de
-- al lado, con el dato de que estuviste probando y no compraste.
--
-- Es analítica del negocio y solo la usa *Reportes*, así que es del admin: el
-- responsable del tratamiento. `es_admin()` lo dice, y la alumna recibe cero
-- renglones en vez de la lista del estudio.
-- ------------------------------------------------------------

create or replace view conversion_pruebas with (security_invoker = false) as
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
  join clientes c on c.id = p.cliente_id
  where es_admin();

grant select on conversion_pruebas to authenticated;

-- La comprobación de las dos. Los dos tienen que decir 1.
select 'las dos vistas ya filtran'                                             as estado,
       (select count(*) from pg_views
         where schemaname = 'public' and viewname = 'mis_calificaciones'
           and definition ilike '%mi_profesor_id%')                            as calificaciones_filtra,
       (select count(*) from pg_views
         where schemaname = 'public' and viewname = 'conversion_pruebas'
           and definition ilike '%es_admin%')                                  as conversion_filtra;
