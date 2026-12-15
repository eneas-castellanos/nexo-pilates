-- 19 · «mis_calificaciones» ahora sí es «mis» · 15-dic-2026
--
-- Correctivo. Córrase después del 18. Es `create or replace view`, así que es
-- inofensivo repetirlo y no toca ningún dato.
--
-- QUÉ ESTABA MAL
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

-- La comprobación. `tiene_filtro` es lo único que hay que leer: 1 = arreglada.
select 'mis_calificaciones solo entrega lo del instructor'                     as estado,
       (select count(*) from pg_views
         where schemaname = 'public' and viewname = 'mis_calificaciones'
           and definition ilike '%mi_profesor_id%')                            as tiene_filtro,
       1                                                                       as esperado;
