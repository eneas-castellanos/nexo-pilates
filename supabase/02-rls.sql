-- ============================================================
-- NEXO PILATES — FASE 3 · Paso 2: seguridad por fila (RLS)
-- Ejecutar DESPUÉS de 01-schema.sql
--
-- Principio: el navegador ya no es de confianza. Todo permiso se
-- decide en Postgres. Si una política no existe, el acceso se niega.
--
-- Regla de oro que corrige el hueco de Fase 2:
--   · el alumno solo ve SUS datos
--   · el instructor ve sus clases y la lista de asistencia, pero
--     NUNCA CURP, RFC, historial clínico ni nómina
--   · la nómina y las finanzas son exclusivas de admin
-- ============================================================

-- ------------------------------------------------------------
-- Helpers. SECURITY DEFINER + search_path fijo para evitar
-- recursión infinita al consultar `perfiles` dentro de una política.
-- ------------------------------------------------------------
create or replace function auth_rol() returns rol_usuario
language sql stable security definer set search_path = public as $$
  select rol from perfiles where id = auth.uid()
$$;

create or replace function es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select rol = 'admin' from perfiles where id = auth.uid()), false)
$$;

create or replace function mi_cliente_id() returns uuid
language sql stable security definer set search_path = public as $$
  select cliente_id from perfiles where id = auth.uid()
$$;

create or replace function mi_profesor_id() returns uuid
language sql stable security definer set search_path = public as $$
  select profesor_id from perfiles where id = auth.uid()
$$;

-- ¿La clase pertenece al instructor conectado?
create or replace function es_mi_clase(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from clases
    where id = c and profesor_id = mi_profesor_id()
  )
$$;

-- ¿Este alumno está inscrito en alguna clase que yo imparto?
-- Habilita el pase de lista sin abrir el padrón completo.
create or replace function es_mi_alumno(cl uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from reservas r
    join clases c on c.id = r.clase_id
    where r.cliente_id = cl and c.profesor_id = mi_profesor_id()
  )
$$;

-- ¿Es el super admin? Es quien reparte el acceso por módulos (Eneas, 13-dic-2026).
create or replace function es_super() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select es_super from perfiles where id = auth.uid()), false)
$$;

revoke execute on function auth_rol, es_admin, es_super, mi_cliente_id,
  mi_profesor_id, es_mi_clase, es_mi_alumno from public;
grant execute on function auth_rol, es_admin, es_super, mi_cliente_id,
  mi_profesor_id, es_mi_clase, es_mi_alumno to authenticated;

-- Una política es por renglón y esto hace falta por columna: la política de
-- `perfiles` deja escribir a cualquier admin, así que sin este disparador un
-- admin se encendería `es_super` a sí mismo y el reparto de módulos sería
-- decorativo. El primer super admin se siembra desde el SQL Editor, donde
-- `auth.uid()` es nulo y `es_super()` da falso: por eso la excepción explícita
-- de abajo, que deja pasar lo que no viene de una sesión del navegador.
create or replace function solo_super_reparte_super() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;              -- SQL Editor / service_role
  if tg_op = 'INSERT' and new.es_super and not es_super() then
    raise exception 'Solo el super admin puede crear otro super admin';
  end if;
  if tg_op = 'UPDATE' and new.es_super is distinct from old.es_super and not es_super() then
    raise exception 'Solo el super admin puede repartir el super admin';
  end if;
  return new;
end $$;

drop trigger if exists perfiles_super on perfiles;
create trigger perfiles_super before insert or update on perfiles
  for each row execute function solo_super_reparte_super();

revoke execute on function solo_super_reparte_super from public, anon;

-- ------------------------------------------------------------
-- Activar RLS en absolutamente todo, y dejar la mesa limpia primero.
--
-- El borrado previo es lo que permite volver a correr este archivo tantas
-- veces como haga falta mientras se afinan las políticas: sin él, el segundo
-- intento muere en el primer `create policy` con «ya existe», y uno acaba
-- borrando a mano lo que debería borrar el script. Solo toca las políticas de
-- estas 30 tablas; no barre nada que no sea suyo.
-- ------------------------------------------------------------
do $$
declare t text; p record;
begin
  foreach t in array array[
    'clientes','clientes_clinico','clientes_zonas','clientes_alerta_salud','profesores','perfiles',
    'salas','categorias','tipos_clase','clases','reservas','lista_espera',
    'paquetes','compras','pagos','productos','ventas','egresos',
    'cupones','cupon_usos','cupon_negocios','invitados','avisos','config',
    'notificaciones_log',
    'modulos','perfiles_modulos','negocios','compras_producto','politicas'
  ] loop
    for p in select policyname from pg_policies
             where schemaname = 'public' and tablename = t loop
      execute format('drop policy if exists %I on public.%I', p.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
    -- `force` alcanza también al dueño de la tabla. En 28 tablas eso es un
    -- cinturón más; en `perfiles` y `modulos` rompería lo que el dueño tiene
    -- que poder hacer: sembrar los módulos y, sobre todo, crear el perfil al
    -- invitar a alguien —ese disparador corre sin `auth.uid()`, porque la
    -- cuenta la está creando el panel y todavía no hay sesión—. Explicado al
    -- detalle en `05-auth.sql`. Nadie que entre por la aplicación gana nada
    -- con esto: `authenticated` sigue sujeto a las 66 políticas.
    if t not in ('perfiles', 'modulos') then
      execute format('alter table public.%I force row level security', t);
    else
      execute format('alter table public.%I no force row level security', t);
    end if;
  end loop;
end $$;

-- ------------------------------------------------------------
-- perfiles — cada quien lee el suyo; solo admin reparte roles.
-- Crítico: si un alumno pudiera escribir aquí, se haría admin.
-- ------------------------------------------------------------
create policy perfiles_leer_propio on perfiles
  for select to authenticated using (id = auth.uid() or es_admin());
create policy perfiles_admin_escribe on perfiles
  for all to authenticated using (es_admin()) with check (es_admin());

-- ------------------------------------------------------------
-- perfiles_modulos — cada quien lee lo suyo, para que la app sepa qué menú
-- pintarle; solo el super admin escribe. Un admin que pudiera escribir aquí
-- se devolvería los módulos que le quitaron.
-- ------------------------------------------------------------
create policy perfiles_modulos_leer on perfiles_modulos
  for select to authenticated using (perfil_id = auth.uid() or es_admin());
create policy perfiles_modulos_super on perfiles_modulos
  for all to authenticated using (es_super()) with check (es_super());

-- ------------------------------------------------------------
-- modulos — lo lee cualquiera que haya entrado, porque sin saber qué módulos
-- están en beta la app no puede decidir qué menú pintar ni dónde va el
-- distintivo. No hay nada sensible aquí: una clave y una bandera. Escribe solo
-- el super admin, que es quien decide qué es beta y quién lo prueba.
-- ------------------------------------------------------------
create policy modulos_leer on modulos
  for select to authenticated using (true);
create policy modulos_super on modulos
  for all to authenticated using (es_super()) with check (es_super());

-- ------------------------------------------------------------
-- negocios — el estudio, la cafetería y los eventos especiales. Lo lee
-- cualquiera que haya entrado: sin esto no se puede ni rotular un ticket. Crear
-- o apagar un negocio es estructural y raro, así que lo hace el super admin.
-- Nota para la Etapa 3: separar *quién ve qué negocio* no se hace aquí, se hace
-- en las políticas de ventas, egresos, productos y cupones, cuando se decida
-- qué administrador atiende qué negocio. Hoy todos ven todo, como siempre.
-- ------------------------------------------------------------
create policy negocios_leer on negocios
  for select to authenticated using (true);
create policy negocios_super on negocios
  for all to authenticated using (es_super()) with check (es_super());

-- ------------------------------------------------------------
-- clientes
-- ------------------------------------------------------------
create policy clientes_admin on clientes
  for all to authenticated using (es_admin()) with check (es_admin());

-- El alumno lee y edita su propia ficha.
create policy clientes_alumno_lee on clientes
  for select to authenticated using (id = mi_cliente_id());
create policy clientes_alumno_edita on clientes
  for update to authenticated
  using (id = mi_cliente_id()) with check (id = mi_cliente_id());

-- El instructor NO lee esta tabla. Ni una fila, ni una columna.
--
-- Aquí estuvo el error que encontró la prueba de la Etapa 3: antes había una
-- política que le dejaba ver a sus alumnos y un `grant` por columna para
-- taparle CURP y RFC. El `grant` por columna no distingue instructor de
-- admin —en Supabase todo el mundo entra como `authenticated`—, así que
-- recortaba la tabla para TODOS: el admin se quedaba sin CURP, sin RFC, sin
-- datos de facturación y sin notas, y nadie, ni la propia alumna, podía leer
-- `qr_token`, que es lo que lleva la credencial. Seis pantallas rotas por una
-- medida pensada para una sola.
--
-- Lo que el instructor necesita se lo da la vista `alumnos_de_mis_clases`,
-- más abajo: columnas elegidas a mano, filas filtradas por sus clases. La
-- tabla queda para el admin y para la dueña de la ficha.
grant select on clientes to service_role;

-- Campos que no son de la alumna aunque la ficha sea suya: su código, el
-- token de su credencial y la baja. Una política es por renglón y esto es por
-- columna, así que va con disparador. Mismo patrón que `perfiles.es_super`.
create or replace function clientes_campos_reservados() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or es_admin() then return new; end if;
  if new.codigo is distinct from old.codigo
     or new.qr_token is distinct from old.qr_token
     or new.activo is distinct from old.activo then
    raise exception 'El código, la credencial y la baja los cambia administración';
  end if;
  return new;
end $$;

drop trigger if exists clientes_reservados on clientes;
create trigger clientes_reservados before update on clientes
  for each row execute function clientes_campos_reservados();

revoke execute on function clientes_campos_reservados from public, anon;

-- ------------------------------------------------------------
-- clientes_clinico — el bloque más sensible. Admin y el propio
-- alumno. El instructor NO entra aquí bajo ninguna circunstancia.
-- ------------------------------------------------------------
create policy clinico_admin on clientes_clinico
  for all to authenticated using (es_admin()) with check (es_admin());
create policy clinico_alumno on clientes_clinico
  for select to authenticated using (cliente_id = mi_cliente_id());
create policy clinico_alumno_edita on clientes_clinico
  for update to authenticated
  using (cliente_id = mi_cliente_id()) with check (cliente_id = mi_cliente_id());

-- El mapa del cuerpo es tan sensible como el expediente —de hecho dice
-- más, porque es el diagnóstico hecho visible—, así que lleva la misma
-- política: admin y la propia alumna. El instructor tampoco entra aquí.
create policy zonas_admin on clientes_zonas
  for all to authenticated using (es_admin()) with check (es_admin());
-- Una sola política `for all` y no un select aparte: dos políticas que se
-- solapan se suman con OR y es justo así como se abre una tabla sin que
-- nada avise. La alumna sí necesita insertar y borrar, no solo editar,
-- porque marcar una zona es crear una fila.
create policy zonas_alumno on clientes_zonas
  for all to authenticated
  using (cliente_id = mi_cliente_id()) with check (cliente_id = mi_cliente_id());

-- Bandera sin diagnóstico: esto SÍ lo ve el instructor de la clase.
create policy alerta_admin on clientes_alerta_salud
  for all to authenticated using (es_admin()) with check (es_admin());
create policy alerta_lectura on clientes_alerta_salud
  for select to authenticated
  using (cliente_id = mi_cliente_id() or es_mi_alumno(cliente_id));

-- ------------------------------------------------------------
-- profesores — la nómina (pago_tipo, pago_monto) es solo de admin.
-- Mismo arreglo que en `clientes`: el recorte por columna cegaba también al
-- admin, que es quien paga la nómina desde *Reportes → Pago al personal*.
-- La tabla queda para el admin y para el propio instructor —que tiene todo
-- el derecho de ver cuánto gana—; la agenda lee la vista `profesores_publico`.
-- ------------------------------------------------------------
create policy profesores_admin on profesores
  for all to authenticated using (es_admin()) with check (es_admin());
create policy profesores_lee_propio on profesores
  for select to authenticated using (id = mi_profesor_id());
create policy profesores_edita_propio on profesores
  for update to authenticated
  using (id = mi_profesor_id()) with check (id = mi_profesor_id());

grant select on profesores to service_role;

-- ------------------------------------------------------------
-- Las dos vistas que sustituyen a los `grant` por columna.
--
-- Son `security_invoker = false`, es decir, se ejecutan con los permisos de
-- quien las creó y por eso no vuelven a pasar por la RLS de la tabla: el
-- filtro lo pone la vista misma, en su `where`. Lo que no está en el `select`
-- no existe para quien la consulta, y eso no depende de acordarse de nada.
-- ------------------------------------------------------------

-- Lo que el instructor ve de sus alumnos: nombre para pasar lista, teléfono
-- por si hay que avisarle algo, foto para reconocerla. Nada más. El expediente
-- clínico sigue estando en otra tabla a la que no entra, y la bandera de salud
-- la saca de `clientes_alerta_salud`, que sí puede leer.
drop view if exists alumnos_de_mis_clases;
create view alumnos_de_mis_clases with (security_invoker = false) as
  select id, codigo, nombre, telefono, foto_path, activo
  from clientes
  where es_mi_alumno(id);

-- `profesores_publico` —quién imparte qué, para pintar la agenda, sin nómina—
-- no se crea aquí: ya existe desde `01-schema.sql`, y de ahí sale. Aquí solo
-- se le ponen los permisos. Intentar redefinirla desde este archivo fue un
-- error que la base rechazó de inmediato: `create or replace view` no cambia
-- los nombres de las columnas de una vista que ya existe. Que exista en el
-- esquema es lo correcto: una vista es estructura, no permiso.

revoke all on alumnos_de_mis_clases, profesores_publico from public, anon;
grant select on alumnos_de_mis_clases, profesores_publico to authenticated;

-- ------------------------------------------------------------
-- Catálogo del estudio — lectura para todos, escritura admin.
-- ------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['salas','categorias','tipos_clase','paquetes','productos','avisos','politicas'] loop
    execute format(
      'create policy %I on public.%I for select to authenticated using (true)',
      t||'_lectura', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (es_admin()) with check (es_admin())',
      t||'_admin', t);
  end loop;
end $$;

-- `politicas` entra en ese mismo lote y por la misma razón que `avisos`: es el
-- reglamento, lo lee cualquiera que haya entrado y lo escribe el admin. Ojo con
-- la lectura: un renglón derivado *oculto* se guarda como una fila visible=false
-- que todos pueden leer, así que ocultar un renglón no esconde nada, solo deja
-- de redactarlo. No se usa para guardar nada que deba quedar reservado.

create policy config_lectura on config for select to authenticated using (true);
create policy config_admin on config
  for all to authenticated using (es_admin()) with check (es_admin());

-- ------------------------------------------------------------
-- clases — todos ven la agenda (para poder reservar).
-- El instructor actualiza solo las suyas (check-in).
-- ------------------------------------------------------------
create policy clases_lectura on clases for select to authenticated using (true);
create policy clases_admin on clases
  for all to authenticated using (es_admin()) with check (es_admin());
create policy clases_instructor_checkin on clases
  for update to authenticated
  using (profesor_id = mi_profesor_id())
  with check (profesor_id = mi_profesor_id());

-- ------------------------------------------------------------
-- reservas — el alumno solo las suyas; el instructor las de sus
-- clases (para pasar lista); admin todo.
-- ------------------------------------------------------------
create policy reservas_admin on reservas
  for all to authenticated using (es_admin()) with check (es_admin());

create policy reservas_alumno_lee on reservas
  for select to authenticated using (cliente_id = mi_cliente_id());
create policy reservas_alumno_crea on reservas
  for insert to authenticated with check (cliente_id = mi_cliente_id());
create policy reservas_alumno_cancela on reservas
  for update to authenticated
  using (cliente_id = mi_cliente_id()) with check (cliente_id = mi_cliente_id());

create policy reservas_instructor on reservas
  for select to authenticated using (es_mi_clase(clase_id));
create policy reservas_instructor_lista on reservas
  for update to authenticated
  using (es_mi_clase(clase_id)) with check (es_mi_clase(clase_id));

create policy espera_admin on lista_espera
  for all to authenticated using (es_admin()) with check (es_admin());
create policy espera_alumno on lista_espera
  for all to authenticated
  using (cliente_id = mi_cliente_id()) with check (cliente_id = mi_cliente_id());

-- ------------------------------------------------------------
-- Dinero — compras y pagos: el alumno ve los suyos y NO los edita.
-- ------------------------------------------------------------
create policy compras_admin on compras
  for all to authenticated using (es_admin()) with check (es_admin());
create policy compras_alumno_lee on compras
  for select to authenticated using (cliente_id = mi_cliente_id());

create policy pagos_admin on pagos
  for all to authenticated using (es_admin()) with check (es_admin());
create policy pagos_alumno_lee on pagos
  for select to authenticated
  using (exists (select 1 from compras c
                 where c.id = pagos.compra_id and c.cliente_id = mi_cliente_id()));

-- Ventas, egresos y cupones: finanzas del negocio, solo admin.
create policy ventas_admin on ventas
  for all to authenticated using (es_admin()) with check (es_admin());
create policy egresos_admin on egresos
  for all to authenticated using (es_admin()) with check (es_admin());
-- Lo que se le compra al proveedor es finanzas del estudio: nadie fuera de
-- administración tiene por qué ver a cómo se compra lo que se revende.
create policy compras_producto_admin on compras_producto
  for all to authenticated using (es_admin()) with check (es_admin());
create policy cupon_usos_admin on cupon_usos
  for all to authenticated using (es_admin()) with check (es_admin());
create policy cupon_usos_alumno_lee on cupon_usos
  for select to authenticated using (cliente_id = mi_cliente_id());

-- Cupones: el alumno necesita validar un código al canjearlo, pero no debe
-- poder listar el catálogo completo de promociones.
--
-- Esa frase estaba escrita aquí desde el principio y la política de abajo
-- hacía lo contrario: dejaba leer *todos* los cupones vigentes, que es la
-- lista de promociones entera. Validar un código es preguntar por uno; una
-- política de select no sabe distinguir las dos cosas, así que el que
-- pregunta no es el `select`, es esta función.
create policy cupones_admin on cupones
  for all to authenticated using (es_admin()) with check (es_admin());

create or replace function cupon_por_codigo(cod text)
returns table (id uuid, nombre text, codigo text, tipo tipo_cupon,
               valor numeric, una_vez_por_alumno boolean, solo_cumple boolean,
               negocios uuid[])
language sql stable security definer set search_path = public as $$
  select c.id, c.nombre, c.codigo, c.tipo, c.valor,
         c.una_vez_por_alumno, c.solo_cumple,
         coalesce(array(select cn.negocio_id from cupon_negocios cn
                        where cn.cupon_id = c.id), '{}')
  from cupones c
  where upper(c.codigo) = upper(trim(cod))
    and c.activo
    and (c.desde is null or c.desde <= current_date)
    and (c.hasta is null or c.hasta >= current_date)
    and (c.limite is null or c.usados < c.limite)
$$;

revoke execute on function cupon_por_codigo from public, anon;
grant execute on function cupon_por_codigo to authenticated;

-- Dónde vale cada cupón. La tabla queda para administración: el alumno recibe
-- los negocios dentro de la respuesta de `cupon_por_codigo`, del cupón que ya
-- escribió, y no de una lista que pueda recorrer.
create policy cupon_negocios_admin on cupon_negocios
  for all to authenticated using (es_admin()) with check (es_admin());

-- ------------------------------------------------------------
-- Invitados — el alumno gestiona los que él invitó.
-- ------------------------------------------------------------
create policy invitados_admin on invitados
  for all to authenticated using (es_admin()) with check (es_admin());
create policy invitados_alumno on invitados
  for all to authenticated
  using (alumno_id = mi_cliente_id()) with check (alumno_id = mi_cliente_id());

-- ------------------------------------------------------------
-- Log de notificaciones — lo escribe la Edge Function con la
-- service_role key (que salta RLS). Nadie más lo toca.
-- ------------------------------------------------------------
create policy notif_admin on notificaciones_log
  for select to authenticated using (es_admin());

-- ------------------------------------------------------------
-- Storage — fotos y permisos médicos
-- ------------------------------------------------------------
-- Convención de ruta: '<cliente_id>/<archivo>'
drop policy if exists fotos_admin      on storage.objects;
drop policy if exists fotos_propias    on storage.objects;
drop policy if exists permisos_admin   on storage.objects;
drop policy if exists permisos_propios on storage.objects;

create policy fotos_admin on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos' and es_admin())
  with check (bucket_id = 'fotos' and es_admin());

create policy fotos_propias on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos'
         and (storage.foldername(name))[1] = mi_cliente_id()::text);

-- El permiso médico es el archivo más sensible del sistema:
-- solo admin y su dueño. Servir siempre por URL firmada.
create policy permisos_admin on storage.objects
  for all to authenticated
  using (bucket_id = 'permisos-medicos' and es_admin())
  with check (bucket_id = 'permisos-medicos' and es_admin());

create policy permisos_propios on storage.objects
  for select to authenticated
  using (bucket_id = 'permisos-medicos'
         and (storage.foldername(name))[1] = mi_cliente_id()::text);

-- ------------------------------------------------------------
-- Cierre: el rol anónimo no toca NADA. Se acabó el modelo de
-- Fase 2 donde la anon key leía y escribía el estudio completo.
-- ------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon;

-- Ojo al agregar tablas después: este `revoke` alcanza solo a las que existen
-- al correrlo, así que una tabla nueva nace otra vez alcanzable por `anon`. El
-- síntoma no es «cero renglones», es un error de permiso, que despista. Para
-- que no dependa de acordarse:
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on functions from anon;
