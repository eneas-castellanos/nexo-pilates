-- ============================================================
-- NEXO PILATES — FASE 3 · Verificación del esquema
-- Correr DESPUÉS de 01-schema.sql y 03-salas.sql.
--
-- No escribe nada: solo cuenta y compara. Son siete renglones de
-- respuesta y cada uno trae su veredicto, para pegarlos de vuelta
-- en el chat sin tener que interpretarlos.
--
-- Esperado: las siete líneas en OK.
-- ============================================================

with t as (
  select count(*) n from information_schema.tables
  where table_schema = 'public' and table_type = 'BASE TABLE'
), faltantes as (
  select string_agg(x, ', ' order by x) f from (
    select unnest(array[
      'clientes','clientes_clinico','clientes_zonas','clientes_alerta_salud','profesores','perfiles',
      'salas','categorias','tipos_clase','clases','reservas','lista_espera',
      'paquetes','compras','pagos','productos','ventas','egresos',
      'cupones','cupon_usos','invitados','avisos','config','notificaciones_log',
      'modulos','perfiles_modulos','negocios','cupon_negocios','compras_producto','politicas'
    ]) x
  ) e
  where not exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = e.x
  )
), sobrantes as (
  -- Lo contrario de `faltantes`: lo que está en la base y no en la lista. Pasó
  -- el 13-dic-2026 al correr el esquema sobre el proyecto de septiembre, que
  -- todavía tenía la tabla `estado` de la Fase 2: la cuenta daba 31 contra 30 y
  -- la nota salía vacía, así que había que adivinar cuál era. Una cuenta que no
  -- cuadra tiene que decir por qué sin que nadie vaya a buscarla.
  select string_agg(table_name, ', ' order by table_name) f
    from information_schema.tables
   where table_schema = 'public' and table_type = 'BASE TABLE'
     and table_name <> all (array[
      'clientes','clientes_clinico','clientes_zonas','clientes_alerta_salud','profesores','perfiles',
      'salas','categorias','tipos_clase','clases','reservas','lista_espera',
      'paquetes','compras','pagos','productos','ventas','egresos',
      'cupones','cupon_usos','invitados','avisos','config','notificaciones_log',
      'modulos','perfiles_modulos','negocios','cupon_negocios','compras_producto','politicas'
     ])
), en as (
  select count(*) n from pg_type where typname in ('rol_usuario','estado_reserva','tipo_cupon')
), fk as (
  select count(*) n from information_schema.table_constraints
  where constraint_schema = 'public' and constraint_type = 'FOREIGN KEY'
), ix as (
  select count(*) n from pg_indexes where schemaname = 'public'
), bk as (
  select count(*) n from storage.buckets where id in ('fotos','permisos-medicos') and not public
), sa as (select count(*) n from salas), cf as (select count(*) n from config)
select * from (
  select 1 orden, 'tablas' prueba, t.n::text valor, '30' esperado,
         case when t.n = 30 then 'OK' else 'REVISAR' end veredicto,
         trim(both ' · ' from
           coalesce('faltan: ' || faltantes.f, '') ||
           case when faltantes.f is not null and sobrantes.f is not null then ' · ' else '' end ||
           coalesce('sobran: ' || sobrantes.f, '')) nota
    from t, faltantes, sobrantes
  union all
  select 2, 'enums', en.n::text, '3', case when en.n = 3 then 'OK' else 'REVISAR' end, '' from en
  union all
  select 3, 'llaves foráneas', fk.n::text, '>= 20', case when fk.n >= 20 then 'OK' else 'REVISAR' end, '' from fk
  union all
  select 4, 'índices', ix.n::text, '>= 30', case when ix.n >= 30 then 'OK' else 'REVISAR' end, '' from ix
  union all
  select 5, 'buckets privados', bk.n::text, '2', case when bk.n = 2 then 'OK' else 'REVISAR' end, '' from bk
  union all
  select 6, 'áreas del estudio', sa.n::text, '2',
         case when sa.n = 2 then 'OK' else 'REVISAR' end,
         case when sa.n = 0 then 'falta correr 03-salas.sql' else '' end from sa
  union all
  select 7, 'fila de config', cf.n::text, '1', case when cf.n = 1 then 'OK' else 'REVISAR' end, '' from cf
) r order by orden;
