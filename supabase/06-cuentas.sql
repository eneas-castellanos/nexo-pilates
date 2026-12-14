-- ============================================================
-- NEXO PILATES — FASE 3 · Etapa 4: los perfiles de las cuentas
-- Ejecutar DESPUÉS de crear las cuentas en Authentication → Users
--
-- Esto no crea cuentas ni contraseñas: solo dice quién es cada quien. Las
-- cuentas se crean en el panel, y la contraseña la pone su dueño desde el
-- correo de invitación. La del kiosko la teclea el super admin en el panel y
-- no se escribe en ningún archivo.
--
-- Es idempotente: se puede correr después de invitar a cada persona. A quien
-- todavía no exista simplemente no le toca nada, y el conteo del final lo dice.
-- ============================================================

-- ------------------------------------------------------------
-- Los cuatro administradores (Eneas, 13-dic-2026).
--
-- El super admin es el único que reparte el acceso por módulos. Va en
-- `eneas@artica.digital`, la cuenta de trabajo y no un correo personal
-- (decisión de Eneas, 13-dic-2026): si algún día el estudio opera sin Artica,
-- el super admin se transfiere a Juan Antonio y esa cuenta se retira sin
-- arrastrar nada personal.
-- ------------------------------------------------------------
insert into perfiles (id, rol, es_super, nombre)
select u.id, 'admin'::rol_usuario, (u.email = 'eneas@artica.digital'),
       case u.email
         when 'eneas@artica.digital'        then 'Eneas Castellanos'
         when 'lorena.plata.m@gmail.com'    then 'Lorena Plata'
         when 'juangonzalezplata@gmail.com' then 'Juan Antonio González'
         when 'yosoyjrparadox@gmail.com'    then 'Roberto'
       end
from auth.users u
where u.email in (
  'eneas@artica.digital',          -- Eneas · super admin
  'lorena.plata.m@gmail.com',      -- Lorena
  'juangonzalezplata@gmail.com',   -- Juan Antonio · dueño del estudio
  'yosoyjrparadox@gmail.com'       -- Roberto
)
on conflict (id) do update
  set rol = 'admin',
      es_super = excluded.es_super,
      nombre = coalesce(perfiles.nombre, excluded.nombre);

-- ------------------------------------------------------------
-- El kiosko.
--
-- Se crea con «Create new user» y no con «Invite»: nadie lee ese correo, la
-- contraseña la pone el super admin ahí mismo y conviene marcar *Auto Confirm
-- User*. El correo es una etiqueta, no un buzón.
--
-- Lo que puede hacer este rol no lo decide esta tabla, lo decide la RLS: ve el
-- horario, el equipo y los productos, que es lo que cualquiera ve al entrar al
-- estudio. No ve alumnas, ni reservas, ni dinero. Si se llevan la tableta, se
-- llevan una tableta.
-- ------------------------------------------------------------
insert into perfiles (id, rol, nombre)
select u.id, 'kiosko'::rol_usuario, 'Kiosko del estudio'
from auth.users u
where u.email = 'kiosko@nexopfhub.com'
on conflict (id) do update set rol = 'kiosko', nombre = 'Kiosko del estudio';

-- ------------------------------------------------------------
-- Quién quedó dado de alta. Si alguien sale con «falta la cuenta», es que
-- todavía no se le ha invitado en el panel.
-- ------------------------------------------------------------
select
  c.correo,
  case when u.id is null then 'falta la cuenta en Authentication'
       when p.id is null then 'cuenta creada, sin perfil'
       else 'listo · ' || p.rol || case when p.es_super then ' · SUPER ADMIN' else '' end
  end as estado,
  case when u.last_sign_in_at is null then 'nunca ha entrado'
       else to_char(u.last_sign_in_at, 'DD-MM-YYYY HH24:MI') end as ultima_entrada
from (values
  ('eneas@artica.digital'),
  ('lorena.plata.m@gmail.com'),
  ('juangonzalezplata@gmail.com'),
  ('yosoyjrparadox@gmail.com'),
  ('kiosko@nexopfhub.com')
) as c(correo)
left join auth.users u on u.email = c.correo
left join perfiles  p on p.id = u.id
order by 1;
