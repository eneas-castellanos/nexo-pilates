-- ============================================================
-- NEXO PILATES — FASE 3 · Paso 1: esquema normalizado
-- Ejecutar en: Supabase → SQL Editor → New query → Run
--
-- Reemplaza la tabla monolítica `estado` (jsonb único) de Fase 2
-- por tablas reales, para que RLS pueda aplicar permisos por fila.
--
-- Requiere: proyecto de Supabase LIMPIO o dispuesto a perder la
-- fila `estado` (la base actual es demo, según definición de
-- alcance del 2026-09-01).
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Tipos
-- ------------------------------------------------------------
do $$ begin
  create type rol_usuario as enum ('admin','instructor','alumno');
exception when duplicate_object then null; end $$;

do $$ begin
  create type estado_reserva as enum ('prereg','reservada','asistio','falta','cancelada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tipo_cupon as enum ('pct','monto');
exception when duplicate_object then null; end $$;

-- ------------------------------------------------------------
-- Negocios
-- ------------------------------------------------------------
-- Eneas, 13-dic-2026: dentro de Nexo van a convivir el estudio de pilates, una
-- **cafetería** y **eventos especiales**. Misma plataforma, manejo
-- independiente y accesos distintos.
--
-- Entra ahora, antes de la primera corrida, porque es cuando sale gratis:
-- después significaría `alter table`, rellenar la columna en ventas y egresos
-- ya capturados y repasar las políticas con el estudio operando.
--
-- Hoy **no cambia nada**. Todo lo que ya existe cuelga del estudio por
-- omisión, así que la app sigue comportándose igual sin saber que esta columna
-- existe. El día que la cafetería arranque, el estado de resultados se filtra
-- por negocio en vez de mezclar el café con las clases, que es lo único que de
-- verdad hacía falta separar.
--
-- Los ids son fijos y legibles, como los de las áreas del estudio, para poder
-- escribirlos como valor por omisión y sembrarlos sin inventar nada.
create table if not exists negocios (
  id     uuid primary key,
  nombre text not null,
  clave  text unique not null,
  activo boolean not null default true,
  orden  int not null default 0
);

insert into negocios (id, nombre, clave, orden) values
  ('00000000-0000-4000-8000-9e6000000001', 'Estudio',           'estudio',  1),
  ('00000000-0000-4000-8000-9e6000000002', 'Cafetería',         'cafeteria', 2),
  ('00000000-0000-4000-8000-9e6000000003', 'Eventos especiales','eventos',  3)
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Personas
-- ------------------------------------------------------------

-- Datos generales del alumno. NO incluye el bloque clínico:
-- ese vive aparte para poder darle una política RLS más estricta.
create table if not exists clientes (
  id            uuid primary key default gen_random_uuid(),
  codigo        text unique not null,
  nombre        text not null,
  telefono      text,
  email         text,
  fecha_nac     date,
  lugar_nac     text,
  curp          text,
  rfc           text,
  cp            text,
  requiere_factura boolean not null default false,
  emer_nombre   text,
  emer_tel      text,
  notas         text,
  foto_path     text,            -- Storage: bucket 'fotos'
  -- Credencial de la alumna: lo que lleva el QR. Es un token propio y no el
  -- `codigo`, que es corto y correlativo: quien adivine un código no debe
  -- poder registrar la llegada de otra. Se puede rotar sin tocar el código.
  qr_token      text unique,
  activo        boolean not null default true,
  creado_en     timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- Bloque clínico separado (LFPDPPP: datos personales sensibles).
-- Solo admin y el propio alumno pueden leerlo. El instructor NO.
create table if not exists clientes_clinico (
  cliente_id     uuid primary key references clientes(id) on delete cascade,
  tipo_sangre    text,
  alergias       text,
  lesiones       text,
  operaciones    text,
  permiso_path   text,           -- Storage: bucket 'permisos-medicos' (privado)
  permiso_nombre text,
  permiso_fecha  date,
  actualizado_en timestamptz not null default now()
);

-- Mapa del cuerpo: una fila por zona marcada. Es la misma información
-- que `clientes_clinico.lesiones` / `.operaciones` pero codificada, para
-- verla de un vistazo y poder preguntarla ("cuántas alumnas con lumbar").
-- NO las reemplaza: el texto libre guarda el matiz ("molestia al
-- flexionar") que un código de zona no puede decir.
--
-- Va en tabla aparte y no en un jsonb dentro de clientes_clinico porque
-- toda la Fase 3 existe para no volver a tener blobs. Es tan sensible
-- como el bloque clínico y lleva exactamente su misma política.
create table if not exists clientes_zonas (
  id         uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes(id) on delete cascade,
  zona       text not null check (zona in (
               'cuello','hombro','codo','muñeca','mano','pecho','abdomen',
               'dorsal','lumbar','cadera','cuadriceps','isquios','rodilla',
               'gemelo','tobillo','pie')),
  -- El lado es del cuerpo de la alumna, no del dibujo: de frente, su
  -- lado derecho se ve a la izquierda de la pantalla.
  lado       text not null default 'centro' check (lado in ('izq','der','centro')),
  tipo       text not null check (tipo in ('lesion','dolor','cirugia')),
  nota       text,
  desde      date,
  creado_en  timestamptz not null default now(),
  unique (cliente_id, zona, lado)
);
create index if not exists idx_zonas_cliente on clientes_zonas (cliente_id);

-- Bandera no sensible derivada del bloque clínico, para que el
-- instructor sepa que debe consultar sin ver el diagnóstico.
create table if not exists clientes_alerta_salud (
  cliente_id uuid primary key references clientes(id) on delete cascade,
  tiene_restriccion boolean not null default false,
  nota_breve text                -- ej. "consultar antes de carga en columna"
);

create table if not exists profesores (
  id             uuid primary key default gen_random_uuid(),
  codigo         text unique not null,
  nombre         text not null,
  especialidades text[] not null default '{}',
  telefono       text,
  fecha_nac      date,
  color          text,
  bio            text,
  pago_tipo      text,           -- nómina: solo admin
  pago_monto     numeric(10,2),  -- nómina: solo admin
  foto_path      text,
  activo         boolean not null default true,
  creado_en      timestamptz not null default now()
);

-- Vista sin nómina, para lo que el alumno o el kiosko pueden ver.
create or replace view profesores_publico as
  select id, nombre, especialidades, color, bio, foto_path, activo
  from profesores where activo;

-- Puente auth.users → rol → persona. Es el corazón de toda la RLS.
--
-- `es_super` es el super admin (Eneas, 13-dic-2026): el único que reparte el
-- acceso por módulos. Es bandera y no un cuarto valor de `rol_usuario` a
-- propósito: las 44 políticas de 02-rls.sql preguntan por `rol = 'admin'` y así
-- ninguna cambia. Quién puede encenderla lo cuida un disparador en 02-rls.sql,
-- porque una política es por renglón y esto es por columna: sin él, cualquier
-- admin se haría super a sí mismo y el reparto de módulos sería decorativo.
--
-- `preferencias` guarda lo que antes vivía en el navegador —los grupos plegados
-- del menú, por ejemplo—. Regla de Eneas del 13-dic-2026: *nada* vive en el
-- navegador del usuario. Entrar desde la casa, el trabajo o el celular tiene que
-- dar lo mismo, y una preferencia que no viaja es una diferencia que se nota.
create table if not exists perfiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  rol          rol_usuario not null default 'alumno',
  es_super     boolean not null default false,
  cliente_id   uuid unique references clientes(id) on delete set null,
  profesor_id  uuid unique references profesores(id) on delete set null,
  preferencias jsonb not null default '{}'::jsonb,
  creado_en    timestamptz not null default now(),
  constraint perfil_coherente check (
    (rol = 'alumno'     and cliente_id  is not null and profesor_id is null) or
    (rol = 'instructor' and profesor_id is not null and cliente_id  is null) or
    (rol = 'admin')
  ),
  -- El super admin es un admin. Sin esto, un alumno con la bandera encendida
  -- pasaría todas las comprobaciones que preguntan por `es_super()`.
  constraint super_es_admin check (not es_super or rol = 'admin')
);

-- Estado de cada módulo. La *lista* de módulos sigue saliendo de `GRUPOS` en
-- src/vistas/admin/Layout.jsx, para que no pueda desfasarse del menú real; esta
-- tabla guarda solo lo que el super admin decide y el código no puede saber:
-- si el módulo está **en beta**.
--
-- Eneas, 13-dic-2026: *«cuando publiquemos un módulo nuevo beta yo decidiré
-- quién o quiénes pueden probarlo desde la gestión de roles»*. Por eso la
-- bandera vive en la base y no en una constante del código: marcar algo como
-- beta, o graduarlo, no puede necesitar un despliegue.
--
-- Un módulo sin renglón aquí no está en beta, que es lo normal. La pantalla de
-- roles crea el renglón la primera vez que toca un módulo, porque
-- `perfiles_modulos.modulo` apunta aquí: así una clave mal escrita no puede
-- producir una regla huérfana que parezca aplicarse y no haga nada.
create table if not exists modulos (
  clave          text primary key,
  en_beta        boolean not null default false,
  nota           text,
  desde          date not null default current_date,
  actualizado_en timestamptz not null default now()
);

-- Acceso por módulos. Un renglón por cada decisión del super admin sobre qué
-- ve quién. Cómo se lee la ausencia de renglón **depende de si el módulo está
-- en beta**, y son dos reglas opuestas a propósito:
--
--   · Módulo normal → **ausencia = acceso completo.** Se escribe para
--     *restringir*. Es una app colaborativa: lo que uno agrega, los demás lo
--     ven, y un valor por omisión que esconda lo de siempre se siente como
--     falla.
--   · Módulo **en beta** → **ausencia = no se ve.** Se escribe para *conceder*.
--     Lo nuevo lo prueba a quien el super admin escoja, y nadie más se lo
--     encuentra a medio terminar.
--
-- El super admin nunca se acota, ni siquiera en beta: `es_super()` gana.
--
-- Y lo que no hay que perder de vista: esto apaga *botones*. Lo que protege el
-- dato son las políticas y los grants por columna. Cada módulo que se apague
-- aquí se apaga también allá, y se prueba en la Etapa 3.
create table if not exists perfiles_modulos (
  perfil_id    uuid not null references perfiles(id) on delete cascade,
  modulo       text not null references modulos(clave) on update cascade on delete cascade,
  puede_ver    boolean not null default true,
  puede_editar boolean not null default true,
  -- La llave primaria ya indexa `perfil_id` por ser la primera columna, y esa
  -- es la única búsqueda que hace la app: «los módulos de este perfil». Un
  -- índice aparte sobre `perfil_id` sería el mismo índice dos veces.
  primary key (perfil_id, modulo)
);

-- ------------------------------------------------------------
-- Estudio
-- ------------------------------------------------------------
-- Áreas del estudio. Son instalaciones fijas (10 camas de reformer, 5 de cada lado del
-- pasillo; área funcional para 11 personas contando al instructor): la app las dibuja,
-- no las edita. El plano vive en src/datos/estudio.js y se siembra desde ahí.
create table if not exists salas (
  id     uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo   text not null default 'funcional',       -- 'reformer' | 'funcional'
  plano  jsonb not null default '{}'::jsonb,      -- { ancho, alto, lado, pasillo, nota } en metros
  posiciones jsonb not null default '[]'::jsonb,  -- [{ n, x, y, w, h, lado, inst }] en metros
  constraint salas_tipo_valido check (tipo in ('reformer', 'funcional'))
);

create table if not exists categorias (
  id     uuid primary key default gen_random_uuid(),
  nombre text not null,
  cupo   int not null default 10
);

create table if not exists tipos_clase (
  id           uuid primary key default gen_random_uuid(),
  categoria_id uuid references categorias(id) on delete set null,
  nombre       text not null,
  -- Créditos que cuesta una clase de este tipo. Con todos en 1 un crédito es
  -- una clase y el paquete se comporta como siempre; el estudio enciende los
  -- créditos poniendo costos distintos para empujar la ocupación de un área.
  costo_creditos int not null default 1 check (costo_creditos >= 1)
);

create table if not exists clases (
  id            uuid primary key default gen_random_uuid(),
  fecha         date not null,
  hora          time not null,
  tipo_id       uuid references tipos_clase(id) on delete set null,
  categoria_id  uuid references categorias(id) on delete set null,
  profesor_id   uuid references profesores(id) on delete set null,  -- antes: nombre en texto
  sala_id       uuid references salas(id) on delete set null,
  capacidad     int not null default 10,
  instructor_checkin timestamptz,
  cancelada     boolean not null default false,
  creado_en     timestamptz not null default now()
);
create index if not exists clases_fecha_idx on clases(fecha, hora);
create index if not exists clases_profesor_idx on clases(profesor_id);

create table if not exists reservas (
  id            uuid primary key default gen_random_uuid(),
  clase_id      uuid not null references clases(id) on delete cascade,
  cliente_id    uuid references clientes(id) on delete cascade,
  invitado_id   uuid,                                  -- FK abajo
  compra_id     uuid,                                  -- FK abajo
  estado        estado_reserva not null default 'prereg',
  lugar         text,
  confirmada_ts timestamptz,
  -- Llegada al estudio, con la hora exacta y por dónde entró: 'qr' (se escaneó
  -- la credencial), 'codigo' (se tecleó) o 'manual' (recepción la marcó).
  llegada_ts    timestamptz,
  llegada_via   text check (llegada_via in ('qr', 'codigo', 'manual')),
  cancelada_ts  timestamptz,
  cancelada_por text,
  -- Si al cancelar volvió el crédito al paquete. Lo decide el plazo del
  -- estudio (config.min_cancela) o, desde recepción, quien está en el
  -- mostrador. Se guarda porque es la respuesta a «yo cancelé a tiempo».
  credito_devuelto boolean not null default false,
  creado_en     timestamptz not null default now(),
  constraint reserva_tiene_persona check (cliente_id is not null or invitado_id is not null),
  unique (clase_id, cliente_id)
);
create index if not exists reservas_clase_idx on reservas(clase_id);
create index if not exists reservas_cliente_idx on reservas(cliente_id);

create table if not exists lista_espera (
  id         uuid primary key default gen_random_uuid(),
  clase_id   uuid not null references clases(id) on delete cascade,
  cliente_id uuid not null references clientes(id) on delete cascade,
  creado_en  timestamptz not null default now(),
  unique (clase_id, cliente_id)
);

-- ------------------------------------------------------------
-- Comercial
-- ------------------------------------------------------------
create table if not exists paquetes (
  id                 uuid primary key default gen_random_uuid(),
  nombre             text not null,
  clases             int not null,
  precio             numeric(10,2) not null,
  vigencia_dias      int not null default 30,
  congelamiento_dias int not null default 0,
  activo             boolean not null default true
);

create table if not exists compras (
  id                 uuid primary key default gen_random_uuid(),
  cliente_id         uuid not null references clientes(id) on delete cascade,
  paquete_id         uuid references paquetes(id) on delete set null,
  nombre_paquete     text not null,
  -- Contadores en créditos: con todos los tipos de clase en costo 1, un crédito
  -- es una clase. 999 o más sigue siendo el centinela del paquete ilimitado.
  clases_total       int not null,
  clases_usadas      int not null default 0,
  fecha_compra       date not null default current_date,
  fecha_inicio       date,
  fecha_vence        date,
  vigencia_dias      int,
  congelamiento_dias int not null default 0,
  congelados         jsonb not null default '[]'::jsonb,
  precio             numeric(10,2) not null default 0,
  cupon_codigo       text,
  creado_en          timestamptz not null default now()
);
create index if not exists compras_cliente_idx on compras(cliente_id);

create table if not exists pagos (
  id        uuid primary key default gen_random_uuid(),
  compra_id uuid not null references compras(id) on delete cascade,
  fecha     date not null default current_date,
  monto     numeric(10,2) not null,
  metodo    text not null,
  creado_en timestamptz not null default now()
);
create index if not exists pagos_compra_idx on pagos(compra_id);

alter table reservas drop constraint if exists reservas_compra_fk;
alter table reservas add constraint reservas_compra_fk
  foreign key (compra_id) references compras(id) on delete set null;

-- `costo` es el **promedio ponderado de lo comprado** (`compras_producto`), no
-- un número que alguien teclea: lo recalcula la app en cada entrada. Mientras
-- un producto no tenga ninguna compra registrada conserva el costo capturado a
-- mano, para que el catálogo de siempre siga funcionando.
create table if not exists productos (
  id          uuid primary key default gen_random_uuid(),
  negocio_id  uuid not null default '00000000-0000-4000-8000-9e6000000001' references negocios(id),
  nombre      text not null,
  categoria   text,
  costo       numeric(10,2) not null default 0,
  precio      numeric(10,2) not null default 0,
  stock       int not null default 0,
  descripcion text,
  foto_path   text,
  activo      boolean not null default true
);

-- Entradas de mercancía: lo que el estudio **compra** para revender. Hasta el
-- 13-dic-2026 las existencias solo sabían bajar —una venta las descuenta— y
-- para subirlas había que teclear el número a mano; `productos.costo` era un
-- dato suelto que alguien recordaba actualizar. Eneas pidió control de costos y
-- esto es lo que faltaba: de dónde salió ese costo y cuánto se pagó por él.
--
-- **Esto NO es un egreso, y es importante no confundirlo.** Comprar mercancía
-- no empobrece al estudio: cambia dinero por inventario. El gasto nace cuando
-- se vende, y ese ya está en el P&L como costo de lo vendido
-- (`ventas.costo_total`). Si una compra entrara además como egreso, el mismo
-- dinero se contaría dos veces y la utilidad saldría falsa. Por eso vive en su
-- propia tabla y no en `egresos`.
--
-- Sí es salida de caja, así que lleva `pagado_en` con el mismo criterio que los
-- egresos: nulo = todavía se le debe al proveedor.
create table if not exists compras_producto (
  id             uuid primary key default gen_random_uuid(),
  negocio_id     uuid not null default '00000000-0000-4000-8000-9e6000000001' references negocios(id),
  producto_id    uuid not null references productos(id) on delete cascade,
  fecha          date not null default current_date,
  cantidad       int not null check (cantidad > 0),
  costo_unitario numeric(10,2) not null check (costo_unitario >= 0),
  proveedor      text,
  nota           text,
  pagado_en      date,
  creado_en      timestamptz not null default now()
);

create table if not exists ventas (
  id              uuid primary key default gen_random_uuid(),
  negocio_id      uuid not null default '00000000-0000-4000-8000-9e6000000001' references negocios(id),
  fecha           date not null default current_date,
  producto_id     uuid references productos(id) on delete set null,
  nombre_producto text not null,
  cantidad        int not null default 1,
  monto           numeric(10,2) not null,
  costo_total     numeric(10,2) not null default 0,
  metodo          text,
  cliente_id      uuid references clientes(id) on delete set null,
  cupon_codigo    text,
  creado_en       timestamptz not null default now()
);

-- Egresos. `fecha` es cuándo se causó el gasto; `pagado_en` es cuándo se pagó
-- de verdad, y **en nulo significa que todavía no se paga**.
--
-- Eneas, 13-dic-2026, al decidir no ligar la app a una cuenta de banco: *«uno
-- es un egreso planificado y el otro es un egreso realmente pagado»*. Sin esa
-- distinción, registrar la nómina del mes y pagarla son el mismo acto para la
-- app, y el P&L no puede decir cuánto se debe todavía.
--
-- Es una fecha y no un `boolean` porque «ya se pagó» siempre lleva pegado un
-- «¿cuándo?», y una palomita obliga a volver a preguntarlo después. Nulo es la
-- respuesta de un gasto que aún no se paga, más honesta que un false.
create table if not exists egresos (
  id         uuid primary key default gen_random_uuid(),
  negocio_id uuid not null default '00000000-0000-4000-8000-9e6000000001' references negocios(id),
  fecha      date not null default current_date,
  categoria  text,
  monto      numeric(10,2) not null,
  metodo     text,
  concepto   text,
  pagado_en  date,
  creado_en  timestamptz not null default now()
);

-- Cupones. `negocio_id` es **de quién es la promoción**, y por lo tanto quién
-- absorbe el descuento en su estado de resultados. No es dónde se canjea: eso
-- lo dice `cupon_negocios`, abajo, y pueden ser distintos a propósito.
--
-- Eneas, 13-dic-2026: los tres negocios *comparten clientes y ofertas* para
-- armar circuitos de ingresos —una alumna sale de su clase y pasa por un
-- expreso con cupón—, pero cada uno lleva su propia administración y su propio
-- P&L. Las dos cosas a la vez solo cuadran si se sabe quién paga la cortesía:
-- si el estudio regala el café, el descuento es gasto del estudio y la
-- cafetería cobra completo. Si no, el circuito se vería como una pérdida de la
-- cafetería y nadie querría entrarle.
create table if not exists cupones (
  id                 uuid primary key default gen_random_uuid(),
  negocio_id         uuid not null default '00000000-0000-4000-8000-9e6000000001' references negocios(id),
  nombre             text not null,
  codigo             text unique not null,
  tipo               tipo_cupon not null default 'pct',
  valor              numeric(10,2) not null,
  desde              date,
  hasta              date,
  limite             int,
  usados             int not null default 0,
  activo             boolean not null default true,
  una_vez_por_alumno boolean not null default false,
  solo_cumple        boolean not null default false
);

-- Dónde vale un cupón. **Sin renglones vale solo en su propio negocio**, que es
-- el caso de siempre y por eso no hay que escribir nada para que todo siga como
-- está. Con renglones, los renglones son la lista completa: así se puede decir
-- tanto «vale en los tres» como «es del estudio pero se canjea solo en la
-- cafetería», que es justo el cupón del café de cortesía. Se eligió lista
-- completa y no «negocios adicionales» para que no haya dos maneras de leer lo
-- mismo.
create table if not exists cupon_negocios (
  cupon_id   uuid not null references cupones(id) on delete cascade,
  negocio_id uuid not null references negocios(id) on delete cascade,
  primary key (cupon_id, negocio_id)
);

-- `negocio_id` aquí es **dónde se canjeó**, que con las ofertas cruzadas ya no
-- se puede deducir del cupón: el del estudio que se usa en la cafetería deja un
-- uso en la cafetería. Por omisión es el estudio, como todo lo demás.
create table if not exists cupon_usos (
  id         uuid primary key default gen_random_uuid(),
  negocio_id uuid not null default '00000000-0000-4000-8000-9e6000000001' references negocios(id),
  cupon_id   uuid references cupones(id) on delete cascade,
  codigo     text,
  cliente_id uuid references clientes(id) on delete set null,
  descuento  numeric(10,2) not null default 0,
  origen     text,
  fecha      date not null default current_date,
  creado_en  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Invitados y avisos
-- ------------------------------------------------------------
create table if not exists invitados (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  telefono   text,
  email      text,
  fecha_nac  date,
  alumno_id  uuid references clientes(id) on delete set null,  -- quién lo invitó
  notas      text,
  creado_en  timestamptz not null default now()
);

alter table reservas drop constraint if exists reservas_invitado_fk;
alter table reservas add constraint reservas_invitado_fk
  foreign key (invitado_id) references invitados(id) on delete cascade;

create table if not exists avisos (
  id        uuid primary key default gen_random_uuid(),
  fecha     date not null default current_date,
  titulo    text not null,
  texto     text,
  activo    boolean not null default true,
  creado_en timestamptz not null default now()
);

-- Configuración del estudio. Una sola fila. Ya NO guarda el PIN:
-- la autenticación pasa a Supabase Auth.
create table if not exists config (
  id        int primary key default 1,
  app_url   text,
  -- El párrafo libre del reglamento. Desde el configurador de políticas solo
  -- se usa cuando `politicas_manual` está encendido; el resto del tiempo el
  -- texto se arma de la tabla `politicas` y de las reglas de abajo.
  politicas text,
  politicas_manual boolean not null default false,
  min_confirma int not null default 5,
  min_instructor int not null default 30,
  -- Plazo para cancelar con devolución del crédito, en minutos antes de la
  -- clase. 0 = nunca se devuelve, que es la política con la que nació el
  -- estudio: cancelar descuenta la clase, se avise o no.
  min_cancela int not null default 0,
  max_clases_invitado int not null default 2,
  -- Colores del escritorio (Sistema → Colores). `tema` es el id de un lienzo
  -- de src/datos/tema.js; los otros dos son ids de tono del manual y en null
  -- significan «automático», que es la derivación de siempre.
  tema         text not null default 'alabastro',
  tema_acento  text,
  tema_barra   text,
  actualizado_en timestamptz not null default now(),
  constraint config_fila_unica check (id = 1)
);
insert into config (id) values (1) on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Políticas del estudio
-- ------------------------------------------------------------
-- El reglamento que lee la alumna se **arma solo** con las reglas que la app ya
-- obedece —`config.min_confirma`, `config.min_cancela`,
-- `config.max_clases_invitado`, `tipos_clase.costo_creditos`—: cada una produce
-- su renglón, con las palabras del estudio, y así el texto no puede contradecir
-- a la app. Antes era un párrafo escrito a mano en `config.politicas` que se
-- desfasaba al primer cambio de plazo; tanto, que la semilla traía dentro del
-- propio texto el aviso de «actualiza esta línea».
--
-- Esta tabla **no guarda el texto armado**, solo las decisiones sobre él:
--
--   · Renglón **derivado** (`clave` no nula): uno de los que arma el código.
--     **Ausencia de renglón = se muestra**, igual que en `perfiles_modulos`
--     para un módulo normal: el reglamento nace completo y correcto, y se
--     escribe una fila solo para *ocultar* uno. `texto` va en null porque el
--     texto sale del dato; guardarlo aquí sería volver a tener dos verdades.
--   · Renglón **propio** (`clave` nula, `texto` lleno): lo que ningún dato
--     puede saber —calcetas, vestimenta, celulares, menores, embarazo—. Se
--     muestran después de los derivados, en el `orden` que fije el estudio.
--
-- `config.politicas_manual` apaga todo esto y vuelve al párrafo libre de
-- `config.politicas`, que se conserva intacto: quien quiera escribir su propia
-- redacción no la pierde.
create table if not exists politicas (
  id             uuid primary key default gen_random_uuid(),
  -- Null = renglón propio del estudio. Si no, el id de un renglón derivado
  -- (reserva, confirmacion, cancelacion, faltas, invitados, creditos,
  -- ilimitado), tal como los nombra RENGLONES en src/datos/consultas.js.
  clave          text,
  texto          text,
  visible        boolean not null default true,
  orden          int not null default 0,
  actualizado_en timestamptz not null default now(),
  constraint politicas_derivada_sin_texto check (clave is null or texto is null),
  constraint politicas_propia_con_texto   check (clave is not null or coalesce(texto, '') <> '')
);
-- Un renglón derivado no puede estar dos veces: dos filas con la misma clave
-- serían dos respuestas a «¿se muestra?».
create unique index if not exists idx_politicas_clave on politicas(clave) where clave is not null;

-- ------------------------------------------------------------
-- Notificaciones (Paso 4)
-- ------------------------------------------------------------
create table if not exists notificaciones_log (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null,        -- 'falta','por_vencer','recordatorio','pago_pendiente'
  canal      text not null,        -- 'email','whatsapp'
  cliente_id uuid references clientes(id) on delete cascade,
  referencia text,                 -- id de la reserva/compra que originó el aviso
  enviado_en timestamptz not null default now(),
  exito      boolean not null default true,
  detalle    text,
  unique (tipo, canal, cliente_id, referencia)   -- evita reenviar lo mismo
);

-- Índices del corte por negocio: el estado de resultados filtra por negocio y
-- recorre por fecha, así que van juntos en el mismo índice.
create index if not exists idx_ventas_negocio  on ventas(negocio_id, fecha);
create index if not exists idx_egresos_negocio on egresos(negocio_id, fecha);
-- Lo que falta por pagar se consulta seguido y casi siempre es poco: índice
-- parcial, que solo indexa los renglones que todavía deben algo.
create index if not exists idx_egresos_por_pagar on egresos(fecha) where pagado_en is null;
create index if not exists idx_productos_negocio on productos(negocio_id);
create index if not exists idx_compras_producto on compras_producto(producto_id, fecha);
create index if not exists idx_compras_producto_negocio on compras_producto(negocio_id, fecha);
create index if not exists idx_compras_producto_por_pagar on compras_producto(fecha) where pagado_en is null;
create index if not exists idx_cupon_usos_negocio on cupon_usos(negocio_id, fecha);

-- ------------------------------------------------------------
-- Storage
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('fotos','fotos', false) on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('permisos-medicos','permisos-medicos', false) on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Timestamps automáticos
-- ------------------------------------------------------------
create or replace function tocar_actualizado_en() returns trigger
language plpgsql as $$
begin new.actualizado_en = now(); return new; end $$;

drop trigger if exists clientes_touch on clientes;
create trigger clientes_touch before update on clientes
  for each row execute function tocar_actualizado_en();

drop trigger if exists clinico_touch on clientes_clinico;
create trigger clinico_touch before update on clientes_clinico
  for each row execute function tocar_actualizado_en();

drop trigger if exists modulos_touch on modulos;
create trigger modulos_touch before update on modulos
  for each row execute function tocar_actualizado_en();

drop trigger if exists politicas_touch on politicas;
create trigger politicas_touch before update on politicas
  for each row execute function tocar_actualizado_en();
