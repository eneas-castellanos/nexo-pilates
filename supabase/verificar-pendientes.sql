-- ============================================================
-- QUÉ LE FALTA A LA BASE — del 07 al 13, más la Etapa 4
-- No cambia nada: solo lee el catálogo de Postgres y cuenta.
-- Se puede correr ANTES, para saber qué falta, y DESPUÉS, para confirmar.
--
-- POR QUÉ EXISTE
-- El SQL Editor de Supabase enseña **el resultado del último select** de lo
-- que se pega. Un archivo con tres comprobaciones adentro —el 10, sin ir más
-- lejos— solo muestra la tercera, y las otras dos pasan sin que nadie las vea.
-- Este archivo las junta en una sola tabla, un renglón por cosa, con la
-- columna `veredicto` diciendo OK o FALTA y el archivo que lo arregla.
--
-- Son 24 renglones. Solo lee `information_schema` y `pg_catalog`, nunca las
-- tablas del estudio, así que **no truena aunque no exista ninguna**: lo que
-- no está sale FALTA y lo que sí, OK. Volver a correr cualquiera de los
-- archivos que nombra no rompe nada: están escritos para correrse dos veces.
--
-- Los únicos dos renglones que cuentan datos y no estructura son «los 21
-- módulos» y «perfiles con cuenta», y las dos tablas existen desde el
-- 01-schema, que ya corrió.
-- ============================================================

select x.revisa, x.hay, x.esperado,
       case when x.hay >= x.esperado then 'OK' else 'FALTA' end as veredicto
  from (

  -- ---------- 07 · invitaciones ----------
  select 1 as n, '07 · bitácora de invitaciones' as revisa,
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'invitaciones')                              as hay, 1 as esperado union all
  select 2, '07 · correo del instructor',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'profesores' and column_name = 'email'),        1 union all

  -- ---------- 08 · concurrencia ----------
  select 3, '08 · un lugar, una reserva',
    (select count(*) from pg_indexes where schemaname = 'public' and indexname = 'reservas_lugar_unico'),                                          1 union all

  -- ---------- 09 · registro público cerrado ----------
  -- No basta con que el disparador exista: tiene que llevar la guarda
  -- `invited_at`, que es la que impide que alguien se registre solo y se dé
  -- el rol de administrador en los datos de su propia alta.
  select 4, '09 · la guarda invited_at',
    (select count(*) from pg_proc where proname = 'perfil_al_invitar' and prosrc like '%invited_at%'),                                             1 union all

  -- ---------- Etapa 4 · Auth ----------
  select 5, 'Etapa 4 · los cuatro roles',
    (select count(*) from pg_enum e join pg_type ty on ty.oid = e.enumtypid where ty.typname = 'rol_usuario'),                                     4 union all
  select 6, 'Etapa 4 · perfiles.nombre',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'perfiles' and column_name = 'nombre'),         1 union all
  -- Si éste sale 20 de 21, el que falta es `comunidad` y lo siembra el 12:
  -- no es un pendiente aparte de la Etapa 4.
  select 7, 'Etapa 4 · los 21 módulos',
    (select count(*) from modulos),                                                                                                              21 union all
  select 8, 'Etapa 4 · perfiles con cuenta',
    (select count(*) from perfiles),                                                                                                               5 union all

  -- ---------- 10 · acomodos ----------
  select 9, '10 · tabla acomodos',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'acomodos'),                                   1 union all
  select 10, '10 · clases.acomodo_id',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'clases'      and column_name = 'acomodo_id'),  1 union all
  select 11, '10 · tipos_clase.acomodo_id',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'tipos_clase' and column_name = 'acomodo_id'),  1 union all
  select 12, '10 · categorias.sala_id',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'categorias'  and column_name = 'sala_id'),     1 union all

  -- ---------- 11 · camas fuera de servicio ----------
  select 13, '11 · tabla lugares_bloqueados',
    (select count(*) from information_schema.tables  where table_schema = 'public' and table_name = 'lugares_bloqueados'),                          1 union all
  select 14, '11 · políticas del bloqueo',
    (select count(*) from pg_policies where tablename = 'lugares_bloqueados'),                                                                      2 union all

  -- ---------- 12 · comunidad ----------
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

  -- ---------- 13 · captación ----------
  select 21, '13 · origen del cliente',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'clientes'
       and column_name in ('origen', 'origen_detalle')),                                                                                            2 union all
  select 22, '13 · tipo de paquete',
    (select count(*) from pg_enum e join pg_type ty on ty.oid = e.enumtypid where ty.typname = 'tipo_paquete'),                                     4 union all
  select 23, '13 · compras.es_prueba',
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'compras' and column_name = 'es_prueba'),        1 union all
  select 24, '13 · vista conversion_pruebas',
    (select count(*) from information_schema.views   where table_schema = 'public' and table_name = 'conversion_pruebas'),                           1

) x
 order by x.n;
