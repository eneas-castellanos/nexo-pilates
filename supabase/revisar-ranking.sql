-- ¿La vista del ranking quedó con el recorte? · 15-dic-2026
--
-- Solo lectura: no cambia nada.
--
-- La primera versión de este archivo preguntaba mal dos veces, y las dos por
-- lo mismo: daba por hecho cómo imprime Postgres el SQL que guarda. Buscaba
-- `btrim` en minúsculas, cuando puede quedar como `TRIM(BOTH FROM …)`; y
-- recortaba con `substring(... from 'else...')`, cuando Postgres imprime las
-- palabras clave en MAYÚSCULAS. La segunda devolvió NULL, que no es «no está»:
-- es «no pregunté bien».
--
-- Ahora: `ilike`, que no distingue mayúsculas, y la definición entera, sin
-- recortarla con un patrón que pueda volver a errar.

select
  -- 1 = la vista existe.
  (select count(*) from pg_views
    where schemaname = 'public' and viewname = 'ranking_publico')              as hay_vista,

  -- 1 = la vista TIENE el recorte, se llame `btrim` o `TRIM`. Esto es lo que
  --     zanja la duda: si es 1, la vista está bien y lo único roto era la
  --     comprobación. Si es 0, hay que volver a correr `14-vistas.sql`.
  (select count(*) from pg_views
    where schemaname = 'public' and viewname = 'ranking_publico'
      and definition ilike '%trim%')                                          as tiene_recorte,

  -- Cuántos nombres salen hoy con espacio de más. Tiene que ser 0, pero con la
  -- base todavía sin alumnas da 0 sin probar nada, y eso no es una respuesta.
  (select count(*) from ranking_publico where nombre <> btrim(nombre))        as nombres_con_espacio,

  -- La definición completa, sin patrones de por medio.
  (select definition from pg_views
    where schemaname = 'public' and viewname = 'ranking_publico')             as definicion;
