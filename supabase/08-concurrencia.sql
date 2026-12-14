-- ============================================================
-- NEXO PILATES — FASE 3 · Etapa 5: lo que hace falta cuando son varios
-- Ejecutar DESPUÉS de 07-invitaciones.sql
--
-- Mientras la aplicación corría en un solo navegador, nadie podía pelearse
-- nada: la pantalla era el único juez. Al conectarla a la base, dos personas
-- capturan al mismo tiempo desde el mostrador y desde su casa, y hay cosas
-- que solo Postgres puede impedir.
-- ============================================================

-- ------------------------------------------------------------
-- Dos alumnas no pueden quedarse con el mismo reformer.
--
-- `reservas` ya tenía `unique (clase_id, cliente_id)` —nadie reserva dos
-- veces la misma clase—, pero nada impedía que dos reservas distintas
-- apuntaran al **mismo lugar** de la misma clase. En un navegador eso no
-- ocurría porque la pantalla veía el lugar ocupado al instante; con dos
-- personas capturando a la vez, las dos ven el lugar libre y las dos lo
-- toman. El que pierde se entera al llegar al estudio.
--
-- Es un índice parcial a propósito: una reserva cancelada **libera** el
-- lugar, así que no debe seguir reservándolo. Y las clases sin lugares
-- asignados (`lugar` nulo) no entran en la cuenta.
-- ------------------------------------------------------------
create unique index if not exists reservas_lugar_unico
  on reservas (clase_id, lugar)
  where lugar is not null and estado <> 'cancelada';

-- ------------------------------------------------------------
-- Un código de alumna no se puede repetir.
--
-- `clientes.codigo` ya es único en el esquema. Esto es el recordatorio de por
-- qué importa ahora: el código se calcula tomando el último y sumando uno, y
-- dos altas simultáneas calculan el mismo. Antes era imposible; ahora el
-- segundo insert choca contra la restricción y la aplicación avisa, que es lo
-- correcto. Si llega a estorbar en el mostrador, la solución no es quitar el
-- candado: es que el código lo genere la base con una secuencia.
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- Comprobación.
-- ------------------------------------------------------------
select 'concurrencia lista' as paso,
       (select count(*) from pg_indexes
         where tablename = 'reservas' and indexname = 'reservas_lugar_unico') as candado_de_lugar,
       (select count(*) from reservas r1 join reservas r2
          on r1.clase_id = r2.clase_id and r1.lugar = r2.lugar and r1.id <> r2.id
         where r1.lugar is not null and r1.estado <> 'cancelada' and r2.estado <> 'cancelada') as choques_existentes;
