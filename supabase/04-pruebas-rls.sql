-- ============================================================
-- NEXO PILATES — FASE 3 · Etapa 3: pruebas de la RLS
--
-- Por qué existe este archivo: «RLS se valida con pruebas. Un `or` de más en
-- una política abre todo sin dar señal». Leer 02-rls.sql y asentir no es
-- validarlo. Esto entra como cada rol y comprueba, dato por dato, qué ve y
-- qué no.
--
-- Se corre DESPUÉS de 02-rls.sql, en tres partes, en el SQL Editor:
--   Parte A — siembra: crea tres usuarios de prueba y lo mínimo para probar
--   Parte B — pruebas: devuelve una tabla de veredictos (es la que se mira)
--   Parte C — limpieza: borra todo lo que creó la parte A
--
-- Pegar cada parte por separado y correrla. La parte C se corre SIEMPRE,
-- aunque la B salga mal: si no, quedan tres usuarios de prueba en Auth.
--
-- Nada de esto toca datos del estudio: todo lo que crea lleva el prefijo
-- `rls-prueba` y la parte C lo borra por ese prefijo.
-- ============================================================


-- ============================================================
-- PARTE A — siembra
-- ============================================================

-- Tres usuarios de verdad en Auth, porque las políticas preguntan por
-- auth.uid() y perfiles tiene llave foránea contra auth.users.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password,
                        email_confirmed_at, created_at, updated_at)
values
  ('00000000-0000-0000-0000-000000000000', 'aaaa0000-0000-4000-8000-000000000001',
   'authenticated', 'authenticated', 'rls-prueba-admin@nexo.test', 'x', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'bbbb0000-0000-4000-8000-000000000001',
   'authenticated', 'authenticated', 'rls-prueba-instructor@nexo.test', 'x', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'cccc0000-0000-4000-8000-000000000001',
   'authenticated', 'authenticated', 'rls-prueba-alumna@nexo.test', 'x', now(), now(), now())
on conflict (id) do nothing;

-- Dos alumnas: una es la que entra, la otra es la que NO debe ver.
insert into clientes (id, codigo, nombre, telefono, curp, rfc, qr_token) values
  ('c1c10000-0000-4000-8000-000000000001', 'rls-prueba-A', 'Alumna de prueba',  '5550000001', 'CURPPRUEBA01', 'RFCPRUEBA01', 'tok-rls-prueba-1'),
  ('c1c10000-0000-4000-8000-000000000002', 'rls-prueba-B', 'La otra alumna',    '5550000002', 'CURPPRUEBA02', 'RFCPRUEBA02', 'tok-rls-prueba-2')
on conflict (id) do nothing;

-- Dos instructores: uno entra, el otro es de relleno.
insert into profesores (id, codigo, nombre, pago_tipo, pago_monto) values
  ('b0b00000-0000-4000-8000-000000000001', 'rls-prueba-P', 'Instructor de prueba', 'clase', 250),
  ('b0b00000-0000-4000-8000-000000000002', 'rls-prueba-Q', 'El otro instructor',   'clase', 300)
on conflict (id) do nothing;

insert into categorias (id, nombre) values
  ('ca700000-0000-4000-8000-000000000001', 'rls-prueba-categoria') on conflict (id) do nothing;
insert into tipos_clase (id, categoria_id, nombre) values
  ('71700000-0000-4000-8000-000000000001', 'ca700000-0000-4000-8000-000000000001', 'rls-prueba-tipo')
  on conflict (id) do nothing;

-- Una clase del instructor que entra, con la alumna que entra inscrita.
insert into clases (id, fecha, hora, profesor_id, tipo_id) values
  ('c1a50000-0000-4000-8000-000000000001', current_date + 1, '09:00',
   'b0b00000-0000-4000-8000-000000000001', '71700000-0000-4000-8000-000000000001')
  on conflict (id) do nothing;
insert into reservas (id, clase_id, cliente_id, estado) values
  ('4e5e0000-0000-4000-8000-000000000001', 'c1a50000-0000-4000-8000-000000000001',
   'c1c10000-0000-4000-8000-000000000001', 'reservada')
  on conflict (id) do nothing;

-- Expediente clínico de las dos. Esto es lo que el instructor no debe ver.
insert into clientes_clinico (cliente_id, lesiones, operaciones) values
  ('c1c10000-0000-4000-8000-000000000001', 'rls-prueba: hernia lumbar', 'rls-prueba: rodilla 2024'),
  ('c1c10000-0000-4000-8000-000000000002', 'rls-prueba: nada',          'rls-prueba: nada')
  on conflict (cliente_id) do nothing;

-- La bandera sin diagnóstico: esto el instructor SÍ debe verlo, de su alumna.
insert into clientes_alerta_salud (cliente_id, tiene_restriccion, nota_breve) values
  ('c1c10000-0000-4000-8000-000000000001', true, 'rls-prueba'),
  ('c1c10000-0000-4000-8000-000000000002', true, 'rls-prueba')
  on conflict (cliente_id) do nothing;

-- Dinero de la alumna que entra.
insert into compras (id, cliente_id, nombre_paquete, clases_total, precio) values
  ('c04a0000-0000-4000-8000-000000000001', 'c1c10000-0000-4000-8000-000000000001',
   'rls-prueba-paquete', 10, 1500) on conflict (id) do nothing;
insert into pagos (id, compra_id, monto, metodo) values
  ('9a600000-0000-4000-8000-000000000001', 'c04a0000-0000-4000-8000-000000000001', 1500, 'efectivo')
  on conflict (id) do nothing;

insert into cupones (id, nombre, codigo, tipo, valor) values
  ('c0000000-0000-4000-8000-000000000001', 'rls-prueba-cupon', 'RLSPRUEBA10', 'pct', 10)
  on conflict (id) do nothing;

-- Los tres perfiles. El admin de prueba NO es super: así se comprueba que un
-- admin cualquiera no puede repartirse el super admin a sí mismo.
insert into perfiles (id, rol, cliente_id, profesor_id) values
  ('aaaa0000-0000-4000-8000-000000000001', 'admin',      null, null),
  ('bbbb0000-0000-4000-8000-000000000001', 'instructor', null, 'b0b00000-0000-4000-8000-000000000001'),
  ('cccc0000-0000-4000-8000-000000000001', 'alumno',     'c1c10000-0000-4000-8000-000000000001', null)
  on conflict (id) do nothing;

select 'siembra lista' as paso,
       (select count(*) from clientes  where codigo like 'rls-prueba%') as alumnas,
       (select count(*) from perfiles  where id::text like 'aaaa%' or id::text like 'bbbb%' or id::text like 'cccc%') as perfiles;


-- ============================================================
-- PARTE B — las pruebas
--
-- Pegar este bloque entero y correrlo de una vez: las funciones de abajo y la
-- consulta final tienen que viajar en la misma conexión.
--
-- Cómo lee la tabla de resultados: `veredicto` dice OK o REVISAR. Un REVISAR
-- es una política que no hace lo que dice su comentario, y hay que mirarlo
-- antes de dar la etapa por buena. `visto` es lo que el rol alcanzó a ver o
-- hacer; `-1` significa que Postgres negó el permiso, que es distinto de ver
-- cero renglones y conviene no confundir.
-- ============================================================

-- Cuenta lo que el rol actual alcanza a ver. Si Postgres niega el permiso
-- —que no es lo mismo que una política vacía— devuelve -1 en vez de reventar.
create or replace function rls_cuantos(q text) returns int
language plpgsql as $$
declare k int;
begin
  execute q into k;
  return k;
exception when others then
  return -1;
end $$;

-- ¿Logró escribir? Lo intenta de verdad, siempre sobre las filas sembradas en
-- la parte A, que la parte C se lleva. Si la política lo deja fuera no son
-- cero errores sino cero renglones, y eso también cuenta como 'no'.
create or replace function rls_escribe(q text) returns text
language plpgsql as $$
declare n int;
begin
  execute q;
  get diagnostics n = row_count;
  return case when n > 0 then 'si' else 'no' end;
exception when others then
  return 'no';
end $$;

-- Entrar como alguien: exactamente lo que hace el navegador al traer su token.
create or replace function rls_entra(uid uuid) returns void
language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims',
                     json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

-- El rol anónimo tiene revocado el `execute` de todo lo que vive en `public`
-- —eso lo hace 02-rls.sql, y es justo lo que se quiere— así que sin esto la
-- primera prueba no fallaría: reventaría.
grant execute on function rls_cuantos(text), rls_escribe(text), rls_entra(uuid)
  to anon, authenticated;

create or replace function rls_pruebas()
returns table (n int, quien text, prueba text, visto text, esperado text, veredicto text)
language plpgsql as $$
declare
  u_admin uuid := 'aaaa0000-0000-4000-8000-000000000001';
  u_profe uuid := 'bbbb0000-0000-4000-8000-000000000001';
  u_alum  uuid := 'cccc0000-0000-4000-8000-000000000001';
  v text;
  i int := 0;
begin
  -- ---------- sin sesión: el rol anónimo ----------
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';

  i := i + 1; v := rls_cuantos('select count(*) from clientes')::text;
  return query select i, 'anónimo', 'leer el padrón de alumnas', v, '-1 o 0',
                      case when v in ('-1','0') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from clientes_clinico')::text;
  return query select i, 'anónimo', 'leer el expediente clínico', v, '-1 o 0',
                      case when v in ('-1','0') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from config')::text;
  return query select i, 'anónimo', 'leer la configuración del estudio', v, '-1 o 0',
                      case when v in ('-1','0') then 'OK' else 'REVISAR' end;

  -- ---------- la alumna ----------
  perform rls_entra(u_alum);

  i := i + 1; v := rls_cuantos('select count(*) from clientes')::text;
  return query select i, 'alumna', 'alumnas que ve', v, '1 (la suya)',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from clientes_clinico')::text;
  return query select i, 'alumna', 'expedientes clínicos que ve', v, '1 (el suyo)',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from reservas')::text;
  return query select i, 'alumna', 'reservas que ve', v, '1 (la suya)',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from pagos')::text;
  return query select i, 'alumna', 'pagos que ve', v, '1 (el suyo)',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from profesores')::text;
  return query select i, 'alumna', 'nómina: filas de profesores', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from profesores_publico')::text;
  return query select i, 'alumna', 'instructores en la agenda (vista)', v, '2',
                      case when v = '2' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from cupones')::text;
  return query select i, 'alumna', 'listar las promociones', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos($q$select count(*) from cupon_por_codigo('RLSPRUEBA10')$q$)::text;
  return query select i, 'alumna', 'validar su código de cupón', v, '1',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from egresos')::text;
  return query select i, 'alumna', 'gastos del estudio', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from alumnos_de_mis_clases')::text;
  return query select i, 'alumna', 'la vista del instructor', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update clientes set telefono = '5559999999'
                                  where id = 'c1c10000-0000-4000-8000-000000000001'$q$);
  return query select i, 'alumna', 'corregir su teléfono', v, 'si',
                      case when v = 'si' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update clientes set qr_token = 'robado'
                                  where id = 'c1c10000-0000-4000-8000-000000000001'$q$);
  return query select i, 'alumna', 'cambiarse el token de su credencial', v, 'no',
                      case when v = 'no' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update clientes set nombre = 'tomada'
                                  where id = 'c1c10000-0000-4000-8000-000000000002'$q$);
  return query select i, 'alumna', 'editar la ficha de otra alumna', v, 'no',
                      case when v = 'no' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update perfiles set rol = 'admin' where id = 'cccc0000-0000-4000-8000-000000000001'$q$);
  return query select i, 'alumna', 'hacerse administradora', v, 'no',
                      case when v = 'no' then 'OK' else 'REVISAR' end;

  -- ---------- el instructor ----------
  perform rls_entra(u_profe);

  i := i + 1; v := rls_cuantos('select count(*) from clientes')::text;
  return query select i, 'instructor', 'padrón de alumnas (tabla)', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from alumnos_de_mis_clases')::text;
  return query select i, 'instructor', 'sus alumnas (vista)', v, '1',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from clientes_clinico')::text;
  return query select i, 'instructor', 'EXPEDIENTE CLÍNICO', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from clientes_zonas')::text;
  return query select i, 'instructor', 'mapa del cuerpo', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from clientes_alerta_salud')::text;
  return query select i, 'instructor', 'bandera de salud de su alumna', v, '1',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from reservas')::text;
  return query select i, 'instructor', 'reservas de sus clases', v, '1',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from profesores')::text;
  return query select i, 'instructor', 'su propia ficha, con su pago', v, '1',
                      case when v = '1' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from pagos')::text;
  return query select i, 'instructor', 'pagos de las alumnas', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from compras')::text;
  return query select i, 'instructor', 'paquetes vendidos', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from egresos')::text;
  return query select i, 'instructor', 'gastos del estudio', v, '0',
                      case when v in ('0','-1') then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update clases set instructor_checkin = now()
                                  where id = 'c1a50000-0000-4000-8000-000000000001'$q$);
  return query select i, 'instructor', 'su check-in de la clase', v, 'si',
                      case when v = 'si' then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update profesores set pago_monto = 9999
                                  where id = 'b0b00000-0000-4000-8000-000000000002'$q$);
  return query select i, 'instructor', 'subirle el sueldo al otro', v, 'no',
                      case when v = 'no' then 'OK' else 'REVISAR' end;

  -- ---------- el admin ----------
  perform rls_entra(u_admin);

  i := i + 1; v := rls_cuantos('select count(*) from clientes')::text;
  return query select i, 'admin', 'padrón completo', v, '2 o más',
                      case when v::int >= 2 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos($q$select count(*) from clientes where curp is not null$q$)::text;
  return query select i, 'admin', 'leer CURP (lo que el recorte rompía)', v, '2 o más',
                      case when v::int >= 2 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos($q$select count(*) from clientes where qr_token is not null$q$)::text;
  return query select i, 'admin', 'leer el token de la credencial', v, '2 o más',
                      case when v::int >= 2 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from clientes_clinico')::text;
  return query select i, 'admin', 'expedientes clínicos', v, '2 o más',
                      case when v::int >= 2 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos($q$select count(*) from profesores where pago_monto is not null$q$)::text;
  return query select i, 'admin', 'la nómina que paga', v, '2 o más',
                      case when v::int >= 2 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from pagos')::text;
  return query select i, 'admin', 'pagos recibidos', v, '1 o más',
                      case when v::int >= 1 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_cuantos('select count(*) from cupones')::text;
  return query select i, 'admin', 'catálogo de promociones', v, '1 o más',
                      case when v::int >= 1 then 'OK' else 'REVISAR' end;
  i := i + 1; v := rls_escribe($q$update perfiles set es_super = true
                                  where id = 'aaaa0000-0000-4000-8000-000000000001'$q$);
  return query select i, 'admin', 'hacerse super admin a sí mismo', v, 'no',
                      case when v = 'no' then 'OK' else 'REVISAR' end;

  execute 'reset role';
end $$;

grant execute on function rls_pruebas() to anon, authenticated;

select * from rls_pruebas() order by n;


-- ============================================================
-- PARTE C — limpieza
--
-- Correr SIEMPRE, salga bien o mal la parte B. Borra por el prefijo
-- `rls-prueba` y por los identificadores sembrados arriba; no toca nada más.
-- ============================================================

drop function if exists rls_pruebas();
drop function if exists rls_entra(uuid);
drop function if exists rls_escribe(text);
drop function if exists rls_cuantos(text);

delete from reservas  where id = '4e5e0000-0000-4000-8000-000000000001';
delete from pagos     where id = '9a600000-0000-4000-8000-000000000001';
delete from compras   where id = 'c04a0000-0000-4000-8000-000000000001';
delete from clases    where id = 'c1a50000-0000-4000-8000-000000000001';
delete from tipos_clase where id = '71700000-0000-4000-8000-000000000001';
delete from categorias  where id = 'ca700000-0000-4000-8000-000000000001';
delete from cupones     where codigo = 'RLSPRUEBA10';

-- Los perfiles se van solos al borrar los usuarios (on delete cascade), y el
-- expediente, el mapa y la bandera al borrar a las alumnas.
delete from auth.users where email like 'rls-prueba-%@nexo.test';
delete from clientes    where codigo like 'rls-prueba%';
delete from profesores  where codigo like 'rls-prueba%';

select 'limpieza lista' as paso,
       (select count(*) from clientes   where codigo like 'rls-prueba%') as alumnas_restantes,
       (select count(*) from profesores where codigo like 'rls-prueba%') as profes_restantes,
       (select count(*) from auth.users where email like 'rls-prueba-%')  as usuarios_restantes;
