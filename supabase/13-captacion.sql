-- ============================================================
-- 13 · CAPTACIÓN: DE DÓNDE SALE LA GENTE, Y QUÉ CLASE DE PLAN COMPRA
--
-- Tres huecos que destaparon las demos de la competencia y que van juntos
-- porque contestan una sola pregunta: **cuánto cuesta traer a alguien y
-- cuántos se quedan.** Hoy el estudio no puede contestarla, y toda su
-- captación sale de Instagram.
--
--   1. `clientes.origen`       — por dónde llegó. Dos de las cuatro
--                                herramientas lo traen; `clientes` no tiene
--                                nada. Es lo único que diría qué publicación
--                                trae alumnas.
--   2. `paquetes.tipo`         — qué clase de plan es. El ilimitado ya existe,
--                                pero expresado con el centinela `clases >= 999`,
--                                que es un número mágico. Lo que falta no es
--                                poder venderlo, es poder decir qué es.
--   3. `compras.es_prueba`     — la clase de muestra. El estudio vive de ellas
--                                y no hay forma de medir cuántas convierten.
--
-- **Todo nulo o con default = el comportamiento de hoy.** El centinela 999
-- sigue mandando sobre `tipo`: quien ya vendió un ilimitado no tiene que
-- recapturar nada, y una base que todavía no corrió este archivo se comporta
-- igual que una que sí.
--
-- Correr después del 12.
-- ============================================================


-- ------------------------------------------------------------
-- 1 · Por dónde llegó cada quien
--
-- Es texto con una lista sugerida, no un enum: el enum obligaría a correr una
-- migración el día que abran TikTok o entre un gimnasio corporativo, y eso es
-- exactamente la clase de cambio que el estudio tiene que poder hacer solo.
-- La lista vive en `src/datos/origenes.js`, que es la fuente única de la app.
-- ------------------------------------------------------------
alter table clientes add column if not exists origen text;
alter table clientes add column if not exists origen_detalle text;

comment on column clientes.origen is
  'Por dónde llegó: instagram, facebook, recomendacion, paso-por-fuera, google, otro. Texto y no enum, para que abrir un canal nuevo no pida una migración.';
comment on column clientes.origen_detalle is
  'El detalle libre: quién la recomendó, qué publicación la trajo.';

create index if not exists clientes_origen on clientes (origen) where origen is not null;


-- ------------------------------------------------------------
-- 2 · Qué clase de plan es cada paquete
--
-- `paquete` es lo de siempre: N clases con vigencia. `ilimitado` es el que hoy
-- se marca con `clases >= 999`. `suscripcion` cobra cada mes y todavía no se
-- cobra solo —eso necesita pasarela—, así que por ahora solo marca el plan y
-- le avisa a recepción que toca cobrar otra vez.
--
-- El default es 'paquete' y **el centinela 999 gana sobre el tipo**: si alguien
-- marca un paquete de 10 clases como 'ilimitado' por error, la app sigue
-- descontando crédito a crédito, que es lo que protege a quien vende.
-- ------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_type where typname = 'tipo_paquete') then
    create type tipo_paquete as enum ('paquete', 'ilimitado', 'suscripcion', 'prueba');
  end if;
end $$;

alter table paquetes add column if not exists tipo tipo_paquete not null default 'paquete';

comment on column paquetes.tipo is
  'Qué clase de plan es. El centinela clases >= 999 sigue mandando sobre esto: marcar mal un paquete no lo vuelve ilimitado.';

-- Los que ya existen con el centinela quedan dichos, no adivinados.
update paquetes set tipo = 'ilimitado' where clases >= 999 and tipo = 'paquete';


-- ------------------------------------------------------------
-- 3 · La clase de prueba, y si convirtió
--
-- Va en `compras` y no en `clientes` porque es una venta, no una propiedad de
-- la persona: alguien puede traer a una amiga a otra prueba un año después, y
-- las dos pruebas cuentan.
--
-- No hay columna «convirtió». Se deriva: alguien convirtió si después de su
-- compra de prueba tiene otra compra que no lo es. Guardarlo sería tener que
-- acordarse de ponerlo, y el día que a alguien se le olvide, el número miente.
-- ------------------------------------------------------------
alter table compras add column if not exists es_prueba boolean not null default false;

comment on column compras.es_prueba is
  'Clase de muestra. Si convirtió no se guarda: se deriva de que haya una compra posterior que no sea prueba.';

create index if not exists compras_prueba on compras (cliente_id) where es_prueba;


-- ------------------------------------------------------------
-- 4 · Cuántas pruebas se vuelven alumnas
--
-- La cifra que contesta si el dinero de Instagram sirve de algo.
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
  -- SOLO EL ADMIN. Esta vista lleva nombre y apellido de quien probó, por
  -- dónde llegó y si compró; con `security_invoker = false` y el `grant` de
  -- abajo, sin este `where` la leía cualquiera que entrara. Contradecía de
  -- frente a `clientes.ranking_consentimiento`, que existe justamente para que
  -- otra alumna no vea tu nombre sin que lo permitas.
  where es_admin();

revoke all on conversion_pruebas from public, anon;
grant select on conversion_pruebas to authenticated;


select 'captación lista' as estado,
       (select count(*) from information_schema.columns
         where table_name = 'clientes' and column_name in ('origen', 'origen_detalle'))  as cols_cliente,
       (select count(*) from information_schema.columns
         where table_name = 'paquetes' and column_name = 'tipo')                         as col_paquete,
       (select count(*) from information_schema.columns
         where table_name = 'compras' and column_name = 'es_prueba')                     as col_compra,
       (select count(*) from information_schema.views
         where table_name = 'conversion_pruebas')                                        as vista;
