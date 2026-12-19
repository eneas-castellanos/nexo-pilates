# Pendientes — Nexo Pilates v2.0

Lista viva. Se actualiza al cerrar cada punto (fecha entre paréntesis = cuándo se anotó).

## Fase 3 — backend real (en orden)
- [ ] **Etapa 2 · Esquema.** Decidido (20-sep-2026): **proyecto Supabase nuevo**; el actual queda para el sitio de Fase 2. Eneas lo crea y pone URL y llave pública en `.env` y `.env.produccion.local`; después se corre el SQL (Eneas en el SQL Editor, Claude prepara y lee de vuelta). Al publicar, cambiar las variables de Netlify al proyecto nuevo. (20-sep-2026)
  **Preparado el 3-dic-2026, a la espera del proyecto** (Eneas dijo que lo crea): el paso a paso para el navegador quedó en `docs/GUIA-SUPABASE-NETLIFY.md` y el resumen técnico en `docs/SETUP.md` → *Etapa 2*; `supabase/03-salas.sql` siembra las dos áreas con sus ids fijos —se **genera** de `src/datos/estudio.js` con `npm run sql:salas`, para que el plano no viva en dos lados—; `supabase/verificar-esquema.sql` cuenta tablas, enums, FKs, índices, buckets, áreas y la fila de `config` y devuelve siete renglones con veredicto, para pegarlos de vuelta. Se comprobó columna por columna que lo que la app escribe existe en el esquema (entonces 24 tablas en `almacen.js` y 24 `create table`; desde el 13-dic-2026 son **29** en los dos lados, con `modulos`, `perfiles_modulos`, `negocios`, `cupon_negocios` y `compras_producto`). **No se ejecutó nada**: en esta máquina no hay `psql` ni Docker, así que el SQL está revisado a mano, no corrido.
  **En pausa desde el 12-dic-2026, por decisión de Eneas.** Se empezó a seguir la guía juntos —yo dictando pantalla por pantalla, él oprimiendo— y se detuvo en el paso 1 de 7: **el proyecto de Supabase no se creó**. Nada cambió en Supabase, en Netlify ni en `.env`, que sigue apuntando al proyecto viejo. Todo lo preparado el 3-dic sigue sirviendo tal cual; para retomar se abre `docs/GUIA-SUPABASE-NETLIFY.md` en la Parte 1. **Esto bloquea las Etapas 3 a 5 y, con ellas, la prueba con usuarios reales**, que es el renglón de prioridad alta de más abajo.
- [x] **Acceso por módulos y los cuatro administradores — pedido de Eneas (13-dic-2026). HECHO EN LA APLICACIÓN el 13-dic-2026**, a falta de que Eneas cree las cuentas. Ver *Etapa 4* más abajo.
  Eneas: *«vamos a tener 4 usuarios administradores, Lorena, Juan Antonio, Roberto y yo… un apartado de administración por roles donde yo como super admin pueda poner qué módulos pueden ver los usuarios de la aplicación de administración y los clientes»*.
  **Verificado el 13-dic-2026: no está construido ni anotado como pendiente.** No hay vista de usuarios en `src/vistas/admin/`, no hay una sola mención de permisos por módulo en el código, y `supabase/01-schema.sql` solo tiene tres roles planos (`rol_usuario` = admin · instructor · alumno) sin super admin y sin granularidad. Lo que sí estaba escrito era **lo contrario**: un descarte, más abajo en este documento, que era recomendación mía y no decisión de Eneas. Queda revertido.
  **Por qué el momento importa**: `01-schema.sql` **nunca se ha corrido**, así que `perfiles` todavía se puede nacer con la forma correcta. Si esto entra después, es una migración; si entra ahora, es gratis. **Hay que resolverlo antes de la primera corrida de la Etapa 2.**
  **Forma propuesta, a confirmar por Eneas**: (a) un `perfiles.es_super boolean`, en vez de un cuarto valor del enum, para no tocar las políticas que ya preguntan por `rol = 'admin'`; (b) los módulos salen de `GRUPOS`, que ya está exportado en `src/vistas/admin/Layout.jsx` —19 entradas: Inicio, Agenda, los 4 grupos y Sistema—, de modo que la pantalla se genera del menú real y no puede desfasarse; (c) una tabla `perfiles_modulos` (perfil_id, modulo, puede_ver, puede_editar); (d) para los clientes, lo mismo sobre las secciones del portal.
  **La advertencia que no se puede perder de vista**: **esconder un renglón del menú no es seguridad.** Mientras la protección de verdad no esté en la RLS y en los grants por columna, quien sepa pedir el dato lo obtiene aunque no vea el botón. Así que cada módulo que se apague en la pantalla tiene que apagarse también en las políticas —Pagos, Reportes, nómina y el expediente clínico sobre todo—, y eso se valida con pruebas en la Etapa 3, no a ojo.
  **Los cuatro administradores**: Lorena, Juan Antonio (dueño del estudio), Roberto y Eneas. Correos, dados por Eneas el 13-dic-2026:

  | Quién | Correo | Papel |
  |---|---|---|
  | Eneas | `eneas@artica.digital` | **super admin**: reparte el acceso por módulos |
  | Lorena | `lorena.plata.m@gmail.com` | admin |
  | Juan Antonio | `juangonzalezplata@gmail.com` | admin · dueño del estudio |
  | Roberto | `yosoyjrparadox@gmail.com` | admin |

  **Ya están los cuatro correos** (el de Roberto lo dio Eneas el 13-dic-2026; se guarda en minúsculas, que es como lo normaliza el correo, aunque él lo escribió con mayúscula inicial). Las cuatro cuentas se crean en la **Etapa 4** (Supabase Auth, por invitación); hasta entonces no hay forma de darles acceso real, porque el sandbox tiene un solo usuario `admin@nexo.local` y cada navegador es un estudio aparte. **Decidido el 13-dic-2026**: el super admin va en `eneas@artica.digital`, la cuenta de trabajo y no el Gmail personal, para que el día que el estudio opere sin Artica el super se transfiera a Juan Antonio y esa cuenta se retire sin arrastrar nada personal. Se decidió antes de crear las cuentas, que era el momento barato. (13-dic-2026)
  **Lo que queda vacío a propósito**: categorías, subcategorías, paquetes, productos y cupones no se siembran. Son decisiones del estudio y se capturan desde la app; los créditos por tipo de clase, en particular, nunca salen de un script.
  **Bloqueo según la Prueba B del test pack** (comprobado el 3-dic-2026): `.env.produccion.local` no existe y la `VITE_SUPABASE_URL` de `.env` es idéntica a la del historial (`git show 9f3d271:.env`), o sea el proyecto viejo.
- [ ] **Etapa 3 · RLS con pruebas.** Correr `supabase/02-rls.sql`. Crear tres usuarios de prueba (admin, instructor, alumno) y una suite que confirme, tabla por tabla, que cada rol puede exactamente lo que debe. Prueba clave: como alumno, `select * from clientes` devuelve una fila y `clientes_clinico` de otro alumno devuelve cero. (20-sep-2026)
  **Cinco cosas vistas al revisar el archivo el 3-dic-2026, antes de correrlo** (ninguna se tocó: se resuelven en la Etapa 3, con prueba):
  - `force row level security` en las 30 tablas aplica la RLS **también al dueño de la tabla**. Hay que comprobar a propósito si después de eso el SQL Editor todavía puede correr `01-schema.sql` de nuevo (su `insert into config` pasaría por política). Si no puede, el esquema deja de ser re-ejecutable y eso hay que saberlo, no descubrirlo.
  - La vista `profesores_publico` se crea en `01-schema.sql` y **nadie la puede leer**: el archivo termina con `revoke all on all tables in schema public from anon` y no hay `grant` para `authenticated`. Hoy es código muerto. Decidir: se concede a `authenticated` o se borra.
  - Si se concede, ojo: una vista sin `security_invoker = on` lee la tabla base **con los permisos de su dueño**, saltándose la RLS de `profesores`. Aquí es a propósito —limita las columnas y esconde la nómina—, pero tiene que quedar escrito como decisión, no como descuido.
  - El `revoke` final cubre las tablas que existen en ese momento. Una tabla creada después vuelve a nacer con permiso para `anon`, porque así están los privilegios por omisión de Supabase. Falta un `alter default privileges`. El síntoma a buscar es distinto del de una política: Postgres evalúa primero los *grants* y luego la RLS, así que un permiso que falta da **error de permiso** —incluso a `service_role`— mientras que una política que no casa devuelve **cero filas**.
  - Consecuencia de producto, no de seguridad: sin acceso anónimo, **el kiosko necesita su propia cuenta**. Es decisión de la Etapa 4.
- [ ] **Invitaciones por WhatsApp — pedido de Eneas (13-dic-2026). Hecho en la aplicación; falta el servidor.**
  Eneas: *«también me gustaría poder mandar el invite a su cuenta de whatsapp y me gustaría que esta función sea para cualquier usuario nuevo al sistema, ya sea admin, instructor o alumno»*.
  **Decidido ese día, por él**: envío **asistido** (la app arma el mensaje y abre WhatsApp; quien atiende aprieta enviar desde el teléfono del estudio) y **correo obligatorio** para tener cuenta. Lo segundo es una restricción de Supabase Auth, no una preferencia: la cuenta se identifica con el correo. Quien no quiera dar correo sigue usando el estudio sin portal, reservando en recepción.
  **Por qué asistido y no la API de Meta**: la API cuesta centavos por mensaje (~0.0085 USD por mensaje de utilidad en México), pero pide cuenta de Meta Business verificada, un número dedicado que deja de servir en la app normal de WhatsApp, y plantillas aprobadas una por una. El trámite tarda días o semanas. El asistido funciona hoy y deja hecho casi todo lo que la API necesitaría después: lo único que cambia es quién aprieta enviar.
  **Hecho**: `src/datos/invitaciones.js` (número, correo y texto, con `npm run prueba:invitaciones`), `src/ui/ModalInvitar.jsx`, botón en la ficha del alumno, en Profesores y en *Usuarios y accesos*, lista de invitaciones sin usar, `profesores.email` (no existía: un instructor no tenía dónde guardar correo), y la bitácora `invitaciones`.
  **`07-invitaciones.sql` ya corrió** (comprobado el 14-dic-2026 con `verificar-pendientes.sql`: la bitácora `invitaciones` y `profesores.email` están en la base).
  **Falta, y lo hace Eneas**: desplegar la Edge Function `supabase/functions/invitar` (Supabase → Edge Functions → Deploy a new function → pegar el archivo; no necesita variables). Mientras no esté, el botón de invitar da 404.
  **Lo que queda abierto**: el texto del mensaje no es configurable todavía —está en `invitaciones.js`—; si el estudio quiere redactarlo a su manera, va donde el reglamento, que es configuración y no código.

- [x] **Las reglas de un plan — hechas el 15-dic-2026.** Bloque B 05, 06, 07, 08, 09, 10 y 15:
  apertura de reservas por anticipación, restringir el paquete a ciertos tipos de clase, vigencia
  que arranca en la primera reserva, topes de reserva, paquete de horario valle, plazo de
  cancelación por paquete y plan con fecha de inicio fija para todos.
  **Siete pendientes que eran uno**: son propiedades de un plan, no siete reglas sueltas, y por eso
  viven en `paquetes` (once columnas) y en `paquete_tipos`.
  **TODO NULO = EL COMPORTAMIENTO DE SIEMPRE**, que es lo que permite encenderlo en un estudio que
  ya opera; es la primera comprobación de `npm run prueba:planes` (49 en total).
  **Dónde se preguntan**: en `q.compraActiva(t, cid, costo, clase)`, que es donde se decide con qué
  paquete se paga. Un plan que no cubre la clase no puede pagarla; bloquear más arriba dejaría el
  crédito descontado del paquete equivocado.
  **El portal bloquea, recepción avisa** — el mismo reparto que en cancelar. El motivo se enseña
  tal cual (`q.porQueNoAlcanza`): un «no se puede» a secas acaba en una llamada a recepción.
  Se configuran en *Estudio → Paquetes de Clases → Reglas del plan*, marcado beta.
  `supabase/15-planes.sql` **corrido y comprobado el 15-dic-2026**.

- [x] **Los cuatro últimos del bloque B — hechos el 15-dic-2026.** Con esto el bloque B queda
  cerrado salvo el 04.

  - **11 · La nómina se suma, no se elige.** Era «por clase o fijo», un selector de dos opciones
    con el cálculo dentro del JSX de *Reportes*. Ahora son cuatro columnas de `profesores` que se
    suman —fijo, por clase, por asistente y % del ingreso—, porque «fijo más por asistente» no es
    una tercera opción, es la suma de dos. El cálculo salió a `q.nominaDe()`, que devuelve el
    **desglose** además del total. Los bonos son tabla aparte (`profesor_bonos`): un bono es de un
    mes y lleva su porqué. `supabase/16-nomina.sql` **corrido el 15-dic-2026**; era el único de los cinco
    que movía datos, y no había nómina capturada que migrar.
  - **12 · El regalo de cumpleaños.** No necesitó esquema: la fecha de nacimiento y
    `cupones.solo_cumple` ya existían y no estaban unidas. Ahora la alumna lo ve en su portal sin
    que nadie se acuerde de mandarle un WhatsApp. Se deriva, así que desactivar el cupón lo quita
    de todas partes. De paso se arregló que ocho de los diez clientes de la semilla no cumplieran
    años nunca de octubre a diciembre.
  - **13 · Los eventos.** Tablas propias (`eventos`, `evento_inscripciones`) y pantalla propia en
    *Estudio → Eventos*, porque un evento no es una clase: se paga aparte, puede no tener
    instructor y puede traer gente de fuera, que se apunta por nombre sin darla de alta como
    alumna. Su dinero va en su propio renglón del P&L, y solo lo cobrado.
    `supabase/18-eventos.sql` **corrido el 15-dic-2026**.
  - **14 · Cómo estuvo la clase.** Cuelga de la reserva, no de la clase. El promedio necesita
    tres: con una o dos, quién la escribió se adivina. El estudio ve nombres y comentarios; el
    instructor, solo su promedio. `supabase/17-calificaciones.sql` **corrido el 15-dic-2026**.

  `supabase/19-vistas-que-no-filtran.sql` **corrido y comprobado el
  15-dic-2026**: `calificaciones_filtra = 1`, `conversion_filtra = 1`.
  Era el correctivo de seguridad del 17 y del 13. Dos vistas se daban a todo el que entrara sin un
  `where`: `mis_calificaciones` dejaba que cualquier instructor leyera el
  promedio de los demás y cualquier alumna el de todo el equipo, y
  `conversion_pruebas` entregaba **nombre y apellido** de quien tomó una clase
  de prueba, por dónde llegó y si compró. Dos vistas se daban a todo el que entrara sin filtrar, y ahora las dos
  piden quién pregunta.

  58 comprobaciones en `npm run prueba:bloqueb`, y las nueve pruebas del repo pasan.

- [ ] **Bloque B 04 — suscripción con cobro recurrente.** Es el único que queda, y **no se puede
  terminar aquí**: `paquetes.tipo` ya distingue la suscripción, pero el cobro recurrente necesita
  la pasarela de pago en línea, que es **bloque C**. No es un pendiente de esta app todavía, es
  una decisión de negocio sobre con quién se cobra.

- [x] **Las vistas públicas ya se leen — encontrado y arreglado el 14-dic-2026, al publicar.**
  `ranking_publico`, `equipos_marcador`, `profesores_publico`, `alumnos_de_mis_clases` y
  `conversion_pruebas` estaban creadas, con sus `grant`, y la aplicación no leía ninguna: el
  adaptador carga `TABLAS = Object.keys(LLAVES)` y ahí no estaban. No se notaba porque los cinco
  con cuenta son los cuatro admins y el kiosko, y a un admin la RLS le abre `clientes` entera.
  El día que entrara la primera alumna, su ranking habría tenido un renglón: ella.
  **Cómo quedó**: `src/datos/vistas.js` con la lista `VISTAS` —**aparte de `LLAVES`**, porque esa
  dice por qué columna se escribe y una vista no se escribe—; `remoto.js` las trae en el mismo
  viaje que las tablas y la cola **se niega** a mandarles una escritura, con un aviso que dice
  qué pantalla está escribiendo donde no debe; `almacen.js` las deriva en el sandbox, guardadas
  y no recalculadas al leer, porque `useSyncExternalStore` compara por identidad.
  **El criterio del sandbox, escrito a propósito**: reproduce las **columnas** de cada vista
  —eso atrapa a un JSX leyendo un campo que no va a existir— y **no** los renglones, que los
  decide la RLS (`alumnos_de_mis_clases` filtra por `auth.uid()`). Esa parte la prueban
  `supabase/04-pruebas-rls.sql`. Creer que el sandbox cubría las dos cosas fue el error.
  **`npm run prueba:vistas`** lee los `create view` del SQL de verdad y falla si las columnas y
  la derivación se separan. Destapó que el nombre corto dejaba un espacio al final para alguien
  de un solo nombre; lo recorta `supabase/14-vistas.sql`.
  `supabase/14-vistas.sql` **corrido y comprobado el 15-dic-2026**: la vista trae el recorte.

- [x] **Etapa 5 · Publicada el 14-dic-2026.** El sitio corre contra Postgres. Comprobado en `https://nexopfhub.netlify.app`: el bundle publicado es idéntico byte por byte al que se probó en local, no lleva los usuarios del sandbox, el único token que viaja declara rol `anon` (la llave publicable) y `localStorage` no tiene ninguna clave del estudio. El pie del login dice «conectado al estudio».
  **Lo que queda abierto de esta etapa**: el refresco es cada minuto, no tiempo real; la Edge Function `invitar` sigue sin desplegar (da 404), así que el botón de invitar no funciona todavía.

- [x] **`08-concurrencia.sql` corrido** (comprobado el 14-dic-2026): el índice `reservas_lugar_unico` está en la base, así que dos personas capturando a la vez ya no pueden quedarse con la misma cama.

- [x] **El registro público estaba abierto — cerrado el 14-dic-2026.** Con la llave publicable, que viaja en la aplicación, cualquiera podía registrarse mandando `rol: "admin"` y entrar como administrador. Cerrado en los dos lados: el interruptor del panel (comprobado desde fuera: `disable_signup` en true) y la guarda `invited_at` del disparador (`09-registro-cerrado.sql`, repetida en `05-auth.sql`). Las cinco cuentas son las esperadas, sin intrusos.

- [x] **Etapa 4 · Supabase Auth — cerrada. Comprobado el 14-dic-2026 leyendo la base**, no de memoria:
  `verificar-pendientes.sql` devolvió los cuatro roles del enum, `perfiles.nombre` y **cinco perfiles
  con cuenta**, los cinco esperados. Este renglón llevaba días diciendo que faltaba, y era mentira:
  se corrió en algún momento del 14-dic y nadie lo tachó. La Etapa 5 publicada ya lo delataba —Eneas
  entró con su cuenta real, cosa imposible sin perfiles asignados—, pero hasta el verificador nadie
  lo comprobó. **Lección**: un pendiente que depende del estado de la base se cierra leyendo la base.
  Lo de abajo es lo que había que hacer, y ya está hecho.
  **Hecho**: `src/auth/sesion.jsx` tiene los dos caminos con la misma forma (sandbox y Supabase Auth: entrar, salir, enlace de recuperación, poner contraseña), el login recupera contraseña, `NuevaPassword.jsx` recibe a quien llega del correo, el kiosko entra con su propio rol, y el acceso por módulos funciona de punta a punta en *Sistema → Usuarios y accesos* (probado con dos administradores en el sandbox: quitar Reportes a uno y marcar Cupones en beta cambian su menú, y las dos reglas son opuestas a propósito).
  **Falta, y lo hace Eneas**:
  1. correr `supabase/05-auth.sql` — **la parte 1 sola** (Postgres no deja usar un valor de enum recién creado en la misma transacción), esperar el *Success*, y luego la parte 2;
  2. crear las cinco cuentas en *Authentication → Users*: los cuatro admins con **Invite** y el kiosko con **Create new user** + *Auto Confirm* (su contraseña la teclea él en el panel y no se escribe en ningún archivo);
  3. correr `supabase/06-cuentas.sql`, que asigna los perfiles por correo y termina diciendo, renglón por renglón, quién quedó listo y a quién le falta la cuenta.
  **Lo que queda abierto**: a las alumnas las invita recepción (decisión de Eneas, 13-dic-2026: nadie se registra solo), así que falta el botón que manda esa invitación desde la ficha del alumno —hoy el alta crea el cliente, no la cuenta—. También falta decidir la plantilla del correo de invitación, que hoy es la de Supabase en inglés.
- [ ] **Etapa 5 · Adaptador Supabase.** Implementar el contrato de `src/datos/api.js` y `almacen.js` contra Supabase (consultas, RPC para operaciones compuestas como `cobrarPOS`, realtime por tabla). Las vistas no se tocan. Activar con `VITE_MODO=supabase` en `.env.produccion.local`. (20-sep-2026)
- [ ] **Etapa 7 · Storage.** Fotos y permisos médicos a buckets privados (`fotos`, `permisos-medicos`) con URL firmada; `src/datos/archivos.js` cambia de data URL a ruta. (20-sep-2026)
- [ ] **Etapa 8 · Notificaciones.** Edge Function + pg_cron; correo por SMTP de Google Workspace (no Resend). Disparadores: recordatorio 24 h, falta registrada, paquete por vencer, resumen diario a admin. `notificaciones_log` evita duplicados. WhatsApp: manual asistido (cola del día). (20-sep-2026)

## Modelo de créditos (24-nov-2026)
- [ ] **El estudio va a operar por créditos, no por número de clases.** Confirmado por Eneas el 24-nov-2026; se trabaja aquí, en el espacio de la versión 2. Hoy `paquetes` guarda `clases` (un entero) y cada reserva descuenta 1. El modelo real: el plan da créditos al mes y cada disciplina cuesta distinto (en la versión de prueba de `nexopfhub.com`, Reformer 2 créditos y Mat, Funcional y Danza 1). Toca `paquetes` (créditos y vigencia mensual), `tipos_clase` o `categorias` (costo en créditos), el consumo en `api.js`, el saldo del portal del alumno, el POS y los reportes. También aparecen planes mensuales con descuento por domiciliación, que hoy no existen como concepto. Los precios y las equivalencias siguen moviéndose con el equipo directivo, así que primero se cierran los números y luego se toca el esquema. (24-nov-2026)
  **Construido el 1-dic-2026** (ver la entrada de abajo): la capacidad ya está en el código, con todos los tipos en costo 1 para que nada cambie hasta que el estudio ponga los números. Siguen abiertos los **planes mensuales con descuento por domiciliación**, que no existen como concepto, y la vigencia mensual del paquete.

## Gobernanza (método `Code/Blueprint a SO`, entregables en `docs/gobernanza/`)
- [x] Prompt 01 · Auditoría: `01-auditoria.md` → **READY WITH CONDITIONS**; caso elegido para la prueba controlada: Etapa 2. (20-sep-2026)
- [x] B1: proyecto Supabase nuevo → B3 (rotar la anon key del historial) queda sin efecto. (20-sep-2026)
- [x] **Etapa 2 cerrada el 13-dic-2026.** El esquema corrió en el proyecto que ya existía (`nidcjjdvmiznzodhwqrq`, organización Eneas, plan Pro), no en uno nuevo: se comprobó que estaba vivo y vacío, así que crear otro habría sido trabajo de más. Eneas corrió `01-schema.sql` con **Run and enable RLS** —el botón del SQL Editor—, luego `03-salas.sql`, y el verificador devolvió los **siete renglones en OK**: 30 tablas, 3 enums, 37 llaves foráneas, 57 índices, 2 buckets privados, 2 áreas del estudio y la fila de config.
  **Lo que apareció de paso**: la cuenta daba 31 y la tabla de más era `estado`, el monolito jsonb de la Fase 2, **sin RLS y legible con la llave publicable** — 5 clientes con teléfono, 4 con bloque clínico y 3 con contraseña guardada, capturados a mano en agosto de 2026. Eneas confirmó que eran pruebas suyas y se borró (`drop table public.estado`). La copia que se bajó para contarla se eliminó enseguida. Lección para el blueprint: **correr un esquema nuevo sobre un proyecto viejo no deja el proyecto limpio**, y lo que sobra puede ser justo lo que no tiene políticas.
  **Cerrado el mismo día**: `.env` y `.env.produccion.local` quedaron con `VITE_SUPABASE_URL`, `VITE_SUPABASE_LLAVE_PUBLICA` —el nombre que el código lee; antes decía `VITE_SUPABASE_ANON_KEY` y no lo leía nadie— y `VITE_MODO=local`, los dos ignorados por git. En Netlify están las tres con el mismo valor y se borró la `VITE_SUPABASE_ANON_KEY` vieja. La llave sigue siendo la del formato antiguo (`eyJ…`), que Supabase retira a principios de 2027: cambiarla por una `sb_publishable_…` es trabajo de la Etapa 5, en los tres lugares a la vez.
- [x] **Etapa 3 cerrada el 13-dic-2026: la RLS está probada, no revisada.** `02-rls.sql`
  corrido y `04-pruebas-rls.sql` con **37 de 37 en OK**. Entra como anónimo, alumna,
  instructor y admin con `auth.uid()` de verdad —tres usuarios en `auth.users`, borrados
  al final— y comprueba qué alcanza cada uno. Más la prueba del rol anónimo desde fuera,
  con la llave publicable: las 30 tablas, las 2 vistas y `cupon_por_codigo` responden
  `42501 permission denied`, y un intento de alta también.
  **Tres errores que la revisión encontró antes de que tocaran la base**, y que leer el
  archivo asintiendo no habría encontrado:
  1. El **recorte por columna** (`revoke select … grant select (cols)`) no distingue roles:
     en Supabase todos entran como `authenticated`, así que cegaba igual al admin. Dejaba
     sin CURP, RFC, facturación ni notas a quien las captura, sin nómina a quien la paga y
     sin `qr_token` a nadie, incluida la dueña de la credencial. Se cambió por la vista
     `alumnos_de_mis_clases`, y el instructor dejó de leer `clientes` por completo.
  2. La política de **cupones** decía en su comentario que el alumno no debía listar las
     promociones y hacía justo lo contrario. Ahora valida su código con `cupon_por_codigo`.
  3. La **alumna** podía escribir su propio `codigo`, `qr_token` y `activo` al editar su
     ficha. Lo impide un disparador, como el de `es_super`.
  **Lo que queda pendiente de esta etapa**, para cuando se decida: separar *qué
  administrador atiende qué negocio* en las políticas de ventas, egresos, productos y
  cupones; hoy todos ven todo, como siempre. Y volver a correr el `04` cada vez que se
  toque una política: para eso el `02` ya es re-ejecutable.
- [x] Prompt 02 · Test Pack: `02-test-pack.md`, cinco pruebas alrededor de la Etapa 2, sin ejecutar. (20-sep-2026)
- [ ] Prompts 03 Guardrails → 04 Runbook → 05 Registro → 06 Prueba controlada → 07 Incidentes → 08 Release Gate. (20-sep-2026)

## Diseño (Impeccable) — después de `init` y `document`
- [ ] **`/impeccable critique agenda`** evaluada en móvil: el dueño opera desde el celular, es la revisión de mayor valor. Alternativa: `critique portal-alumno`. (20-sep-2026)
- [ ] **Regenerar `.impeccable/design.json`** con `/impeccable document`: el sidecar sigue teniendo los colores del sistema monocromo anterior y ahora va dos identidades atrás (se deriva del artefacto construido, no se edita a mano). (23-oct-2026, más urgente desde el 20-nov-2026)
- [x] **`/impeccable polish`** corrido (23-oct-2026): se aplicó la `Guía rápida de uso de marca v03` (colores oficiales por RGB, Zalando Sans Expanded + Montserrat, variantes de logo por tamaño) y se corrigieron el anillo de foco y el día de hoy en verde viejo, el morado #7c5cbf, el celeste sin marca del mapa de sala, el rebote de modal y toast, y el contraste de texto (gris y tintas semánticas ahora ≥4.5:1). Los bordes laterales de la tarjeta de clase y la barra de la tarjeta de estadística quedan como excepciones declaradas en DESIGN.md.
- [ ] **Estética al estilo de CoreAccess — pedido de Eneas (2-dic-2026).** «Me gustó demasiado el diseño de coreAccess, nuestra aplicación debería de tener esa misma estética.» Se adopta la **estructura** —más aire, cifras grandes de trazo ligero, índice numerado, filetes en vez de cajas, iconos de línea en lugar de los 51 emojis de los títulos de sección, estados vacíos que dicen qué hacer—, **no la paleta**: el manual `IDENTIDAD NEXO` y los seis temas se quedan. El desarme completo y el plan en tres pasos están en [`docs/competencia/estetica-coreaccess.md`](competencia/estetica-coreaccess.md). **La barra lateral ya no es una decisión de código: es configuración (3-dic-2026).** En vez de elegir por Eneas entre clara y oscura, *Sistema → Colores* deja escoger el tono de la barra entre «automática» y los seis del manual, con vista previa en vivo; eligiendo un tono claro la barra se aclara, el texto pasa a tinta y el logotipo cambia a su versión oscura, como pide el manual. Se entrega en automática, que es la oscura de siempre. **Regenerar `.impeccable/design.json` antes de empezar**, no después. **Paso 2 (iconos de línea) hecho** en el commit `0efb5cd`: `src/ui/Icono.jsx`, 76 iconos y 163 usos en 32 vistas, sin dependencia nueva. **Paso 1 (aire y tamaños) hecho** el 2-dic-2026, solo `src/estilos.css`: tarjeta a `30px 32px`, cifra de la estadística a 46px con peso 500, fuera la barra de 3px de color, sombras y halo más tenues, filete en el encabezado de tabla y `.vacio` sin cursiva. Está documentado en `DESIGN.md`, sección *Aire y peso*, y los seis temas siguen pasando `npm run prueba:temas`. **Paso 3 (estructura editorial) hecho en Inicio y Agenda** el 3-dic-2026: `src/ui/Indice.jsx` con `Indice`, `Seccion` y `Stat`; Inicio en cuatro bloques numerados con sus ocho cifras, y Agenda con las seis cifras de Ocupación, sus tres bloques y los doce meses del año. **Extendido al resto de las vistas** el mismo día: *Reportes*, *Respaldo*, *Colores*, *Productos*, *Cupones* y *Egresos*, con la regla en `DESIGN.md` (bloques entre paréntesis, cifras desnudas, cada tanda reinicia en 01). Fuera quedaron los portales, los modales y las pantallas de una sola sección. **La tira de clases del día** cerró el paso el mismo día: el pase de lista lleva arriba las demás clases de ese día y se salta entre ellas sin volver a la agenda. **Los tres pasos de la estética están hechos.** Falta también **redactar los estados vacíos** para que digan qué hacer —el paso 1 solo les dio la forma, la frase de cada uno toca los JSX—. (2-dic-2026)
- [ ] **`/impeccable adapt`**: revisar el CSS responsive heredado del monolito en celular y tablet. (20-sep-2026)
- [x] **Identidad nueva aplicada (20-nov-2026)**: el manual `IDENTIDAD NEXO` (`docs/IDENTIDAD NEXO.pdf`, Jose Rafael García Palafox) sustituye a la `Guía rápida v03`. El logotipo y el isotipo **no cambian** —los SVG de `public/` ya eran ese dibujo, coinciden al centésimo de punto—; cambian la paleta (Alabastro #FAF5EF · Blush Ballet #E8C1C5 · Luz Champagne #F8D1AA · Madera Miel #AA794D · Ciruela Cacao #3B1C24 · Ónix Mate #241F20) y la tipografía de display (Cormorant en lugar de Zalando Sans Expanded). Aplicado en `src/estilos.css`, `index.html`, los tres JSX con color en línea y `src/datos/semilla.js`; `DESIGN.md` reescrito sobre el sistema nuevo. Verificado en 5175 y 5185. (20-nov-2026)
- [ ] **Decisión pendiente del estudio de diseño**: el manual nombra solo Cormorant. Se aplicó a display (≥17px) y el cuerpo quedó en Montserrat, porque Cormorant a 14–15px en tablas densas es ilegible. Confirmar con el diseñador o probar la serif en la tabla de clientes antes de extenderla. (20-nov-2026)
- [x] **Dónde vive el PDF del manual**: Eneas decidió **versionarlo** en `docs/IDENTIDAD NEXO.pdf` (8.4 MB), para que la fuente de la identidad viaje con el repo y las rutas que citan `DESIGN.md` y `src/estilos.css` resuelvan en cualquier clon. Queda en el historial de forma permanente; si en el futuro hubiera que adelgazar el repo, es el archivo a mirar. (20-nov-2026)
- [x] **Paleta de marca (superada)**: cerrada con el manual de marca (`Empresas/Nexo Pilates/Nexo-Logo-Paleta-de-colores.pdf`). Aplicada por tokens la dirección C —marino #2F4363 protagonista, chispa #507ABC, lienzo de arena #F7F1E6, terracota #C84930, morado #6E3483—. Logotipo e isotipo nuevos en `public/*.svg`, recortados en vector del propio manual; `logo.jpeg` y el favicon genérico se retiraron. (23-oct-2026)

## Colores del escritorio (20-nov-2026)
- [x] **Selector de temas**: botón en *Respaldo → Colores del escritorio*. Eneas elige uno de los seis tonos del manual como lienzo y el resto de la combinación se deriva sola en `src/datos/tema.js`, con el contraste comprobado (`npm run prueba:temas` y una auditoría sobre la página renderizada). Se guarda en `config.tema`. (20-nov-2026)
- [ ] **Llevar `config.tema` a Supabase**: la columna ya está en `supabase/01-schema.sql`, así que entra sola cuando se corra el esquema en la Etapa 2. Si para entonces el esquema ya estuviera corrido, hace falta `alter table config add column tema text not null default 'alabastro';`. (20-nov-2026)
- [x] **El tema alcanza a todos los roles.** Decisión de Eneas (20-nov-2026): el color es del estudio, no del escritorio del administrador, así que el tema elegido se aplica igual a administración, portal de alumna, portal de instructor y kiosko. Es lo que ya hacía el efecto de `App.jsx`; queda como comportamiento querido, no como pendiente. Si algún día hubiera que acotarlo a un rol, el cambio es ahí.
- [ ] **Aviso en el alta de instructor**: el selector de color deja elegir cualquiera. `parInstructor()` ya lo corrige para que se lea en cualquier tema, pero convendría avisar en el formulario cuando el color elegido queda muy lavado. (20-nov-2026)

## Bóveda Segundo Cerebro
- [x] **Ingesta del tramo 23-oct → 20-nov-2026**: hecha desde el chat de la versión 1 (Fase A aprobada por Eneas, Fase B comprometida en la bóveda, `d6078fb`, proyecto `nexo-pilates`). Cubre los dos manuales de marca, el layout de dos áreas fijas, el inventario de emojis, los seis temas de color derivados y la partición en dos versiones — o sea, también el trabajo de `main` de hoy. Fuente: `2026-11-20 Registro · Nexo Pilates, dos manuales de marca y la partición en dos versiones`; evidencias EV-0065 a EV-0069, decisiones DEC-0095 a DEC-0098; DEC-0054 (la paleta estaba abierta) quedó `deprecated`, superada por DEC-0096. **Corte: `main` hasta `b49936c` y `version-1` hasta `dc9ca10`.**
- [ ] **El corte se lleva por commit, no por fecha.** Lo ingestado llega hasta `main@b49936c` y `version-1@dc9ca10`. Para saber qué falta, no hay que interpretar nada:

      git log --oneline b49936c..main
      git log --oneline dc9ca10..version-1

  Las dos versiones comparten un solo `.git`, así que ese par de hashes fija el corte sin ambigüedad. Una fecha no sirve: el 20-nov-2026 trabajaron los dos chats, y «arranca en el 20-nov» no dice si el trabajo de ese día entró o no. **Al cerrar cada ingesta se actualizan estos dos hashes**, que son el único dato que dice dónde quedó. Protocolo completo: leer primero el `CLAUDE.md` de la bóveda, Fase A → aprobación de Eneas → Fase B, candado `vault-lock.sh`, IDs solo con `next-id.sh`. (20-nov-2026)
- [ ] **Cuándo ingestar**: la propuesta es amarrarlo al lote que se publica —antes de cada push a `main` se ingesta lo que el push se lleva— en lugar de un calendario, que o llega vacío o llega tarde. Sin decidir. (20-nov-2026)
- [ ] **Este corte debería vivir también en la bóveda** (archivo de proyecto `nexo-pilates`), no solo aquí: el `PENDIENTES.md` de la versión 1 es otro archivo y ya divergió, así que si la próxima ingesta la arranca ese chat, no verá estos hashes. Tocar la bóveda exige el protocolo completo (Fase A → aprobación → Fase B), así que queda pendiente de que Eneas lo pida. (20-nov-2026)

## Funcionalidad por evaluar — análisis de competencia (30-nov-2026)

Eneas compartió el promocional de **Pilates Reformer 360°** (Quadri Editores), software de administración para estudios de pilates que se renta en **$499 al mes**. El video no está en el repo: es `WhatsApp Video 2026-11-30 at 08.18.43.mp4`, 2:18 min, en las descargas de Eneas. Son diez módulos —Inicio, Agenda, Clientas, Salud, Horario, Paquetes, Caja, Instructoras, Portal clientas, Mi estudio y Roles y usuarios— y casi todos tienen equivalente en Nexo. Es una PWA y la pantalla de roles dice «Modo local · este equipo» con un solo usuario, así que lo que filmaron parece correr con los datos en el dispositivo, como el sandbox de Nexo hoy. Lo que sí es hueco:

- [x] **Credencial con QR y check-in escaneando.** **Hecho (30-nov-2026).** Cada alumna tiene credencial con QR (`clientes.qr_token`), visible en su portal y en *Perfil → Credencial*, imprimible. Recepción escanea en *Personas → Recepción* y la llegada queda en `reservas.llegada_ts` con `llegada_via`. El generador de QR es propio, sin dependencias (`src/qr.js`, versión 3 nivel M), verificado contra un lector real y con `npm run prueba:qr`.
- [x] **Escaneo en Safari y Firefox.** **Hecho (30-nov-2026).** `src/lectorqr.js` elige entre dos motores: `BarcodeDetector` donde existe (Chrome y Edge, lo hace el sistema y no pesa nada) y `jsqr` donde no (Safari y Firefox, incluido el iPad). `jsqr` no tiene dependencias y se descarga con `import()` dinámico, así que queda en su propio trozo —47 kB comprimidos— que solo baja recepción al encender la cámara; el paquete principal subió 1.3 kB comprimidos. Medido: 9–14 ms por cuadro a 1280×720, contra un intervalo de escaneo de 200 ms.
- [x] **Mapa del cuerpo para el bloque clínico.** **Hecho (30-nov-2026).** Tabla `clientes_zonas` (zona + lado + tipo + nota + desde), una fila por marca, con la misma política RLS que `clientes_clinico`: el instructor no entra. Se captura en *Alta/edición → Historia clínica* sobre una figura esquemática y se lee en la ficha. Dos vistas, de frente y de espalda, que alcanzan para las 16 zonas del catálogo; las vistas laterales no se hicieron porque no dan acceso a ninguna zona nueva. Los campos de texto `lesiones` y `operaciones` se quedan. Izquierda y derecha son las del cuerpo de la alumna, no las del dibujo.
- [ ] **Tipo de paquete.** Ellos venden paquetes, membresías, privadas, clase suelta y cargos; su producto más vendido del mes en la demo fue «Ilimitado mensual». La tabla `paquetes` es clases + precio + vigencia + congelamiento, sin columna de tipo. **Corrección del 1-dic-2026: el ilimitado sí se puede representar y de hecho ya está** — se expresa con el centinela `clases >= 999`, hay un «Ilimitado mensual» de $2,400 en la semilla y seis lugares del código lo tratan como infinito. Lo que falta no es poder venderlo sino una columna de tipo en vez de un número mágico, y distinguir paquete de suscripción con cobro recurrente. (30-nov-2026, corregido el 1-dic-2026)

- [x] **El conteo de tablas en los entregables de gobernanza.** **Hecho (30-nov-2026).** Con `clientes_zonas` son 24. Se corrigieron los 13 conteos de `00-blueprint.md`, `01-auditoria.md`, `02-test-pack.md` y `diagrama-proceso.mmd`, y los tres documentos en prosa llevan una nota fechada que dice qué cambió y que lo demás queda como se escribió el 20-sep-2026.

## Huecos que destapó FitCo LATAM (1-dic-2026)

Demo comercial de **FitCo** (`fitcoapp.net`, v6.0.0): 11 años, +1,400 centros en Latam, de **999 a 6,999 MXN al mes** más impuesto, facturado trimestralmente. El análisis completo, módulo por módulo, está en [`docs/competencia/fitco-latam.md`](competencia/fitco-latam.md); el material fuente en `A Evaluar/FitCo LATAM/`. Lo accionable:

- [x] **Créditos por tipo de clase — construido (1-dic-2026).** Eneas confirmó el 1-dic-2026 que el esquema es **necesidad real del estudio**, no contexto de la llamada de ventas: el paquete se compra en créditos y cada tipo de clase cuesta los suyos —22 el pilates reformer, menos el funcional— para empujar la ocupación del área funcional. Se descarta el modelo de FitCo (repartir las sesiones del plan por disciplina), que resuelve lo mismo topando el reformer en vez de abaratar el funcional.
  **Diseño propuesto, compatible hacia atrás**: una columna `tipos_clase.costo_creditos` con default 1, y `compras.clases_total` / `clases_usadas` reinterpretados como créditos. Con todos los tipos en 1, el comportamiento es idéntico al de hoy y nada se rompe; el estudio activa los créditos poniendo costos distintos. `consumirClase()` (`api.js:26`) descuenta el costo de la clase en vez de 1, y la devolución al cancelar (`api.js:33`) lo regresa; la reserva pasa a exigir `restantes >= costo`. El centinela 999 del ilimitado sigue funcionando igual. Son 8 archivos y unos 25 puntos de uso de los contadores, más el texto en pantalla, que debe decir «créditos» y no «clases» cuando algún tipo cueste distinto de 1.
  **Falta el dato**: cuánto cuesta una clase del área funcional. En la llamada se oye «22 créditos» el pilates y el número del funcional quedó ininteligible en la transcripción. También quedó dicho que los créditos del paquete serían **nones** a propósito, para que nunca cuadren en puro reformer. (1-dic-2026)
  **Cómo quedó (1-dic-2026)**: columna `tipos_clase.costo_creditos` (default 1, `check >= 1`), que se teclea en el campo `cr` de cada subcategoría en *Catálogo de clases*: es una variable de configuración de la app, no un número del código. `compras.clases_total` / `clases_usadas` se leen como créditos sin renombrarse: con todos los tipos en 1 el comportamiento es idéntico al de siempre y la pantalla sigue diciendo «clases»; en cuanto un tipo cuesta distinto, toda la app dice «créditos» (`q.usaCreditos`, `q.unidad`). Reservar descuenta el costo del tipo, borrar la clase lo devuelve, y cambiar el tipo de una clase ya reservada ajusta la diferencia en los paquetes. El centinela 999 del ilimitado no se toca: un ilimitado ignora el costo. **Una clase se paga de un solo paquete** —los créditos de dos no se juntan—, así que el portal avisa «Te faltan créditos (22)» cuando ningún paquete suyo alcanza, aunque la suma sí dé. La alerta de «paquete por agotarse» ya no es «le queda 1», es «ya no alcanza para la clase más barata». Verificado en 5175: descuento, devolución con tope en 0, ilimitado intacto, paquete que no alcanza, y el modo normal (todos en 1) descontando 1.
- [x] **Clase de prueba — construida (14-dic-2026).** `compras.es_prueba`, que se deriva de `paquetes.tipo = 'prueba'` para que nadie tenga que acordarse de marcarla, y la conversión que **también se deriva**: convirtió quien después de la prueba compró otra cosa. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Clase de prueba**~~ (anotación original): FitCo marca el plan como «Prueba», la cuenta en el tablero y reporta la conversión a membresía. Nexo no tiene el concepto, y hoy el estudio vive de clases de muestra traídas por Instagram: no hay forma de medir cuántas convierten. Toca el esquema; va junto con el tipo de paquete. (1-dic-2026)
- [x] **Origen del cliente — construido (14-dic-2026).** `clientes.origen` + `origen_detalle` (`13-captacion.sql`), con la lista en `src/datos/origenes.js` —texto y no enum, para que abrir un canal nuevo sea un renglón y no una migración— y el reporte *De dónde sale la gente*, que ordena por **retención** y no por conteo. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Origen del cliente**~~ (anotación original): FitCo lo lleva por cliente y tiene reporte de prospectos; `clientes` no tiene nada. Una columna y un selector. Con la captación saliendo toda de redes, es lo único que diría qué publicación trae alumnas. (1-dic-2026)
- [x] **Banderas en el pase de lista — construidas (14-dic-2026).** Las seis que faltaban, en `q.banderasDe()` y `src/ui/Banderas.jsx`. Dos evitan un problema que se descubre tarde: «sin paquete» y «doble reserva a la misma hora». `soloSalud` le deja al instructor exactamente lo que la RLS le permite. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Banderas**~~ (anotación original): FitCo muestra ocho por renglón; Nexo solo la de salud. Las seis que faltan se calculan con lo que ya hay en la base: cumpleaños, deuda, alumna nueva, clase de prueba, **sesiones agotadas** y **doble reserva a la misma hora**. Las dos últimas evitan un problema en recepción. No toca el esquema. (1-dic-2026)
- [ ] **Calendario público embebible.** El portal de la alumna exige sesión y no hay horario público; FitCo da sitio hospedado y un `<div id="fitcoCalendar">` para incrustar en el sitio del estudio. Mientras el horario se escriba a mano en la web va a seguir estando mal, que es justo el problema que Eneas mencionó. (1-dic-2026)
- [ ] **Venta y cobro en línea.** Nexo cobra solo en el estudio. FitCo vende planes por internet con tarjeta o con «pago presencial» con instrucciones, y bloquea la reserva hasta que entre el pago. El cobro con tarjeta vía STP que Eneas quiere en la web hoy no tiene dónde aterrizar. (1-dic-2026)
- [ ] **Cargo por no-show.** La política vigente ya castiga —la clase se descuenta al reservar, así que faltar cuesta la clase—, pero no hay cargo en dinero ni distinción entre cancelar a tiempo y no presentarse, que es lo que Eneas pidió. (1-dic-2026)
- [ ] **Ampliar el alcance de la Etapa 8.** Dice «notificaciones»; lo que FitCo usa en la práctica es un editor de correo con campos combinados y recordatorios encadenados. (1-dic-2026)

**Descartado a propósito**: CRM con agentes de IA, multiestablecimiento, tours guiados con NPS dentro del producto (eso es herramienta de un SaaS multicliente, no de un estudio) y la pantalla de composición corporal y cargas máximas, que es de gimnasio de fuerza.

**Corregido el 1-dic-2026**: la **videoteca on-demand** estaba en esta lista de descartes, por considerarla ajena al negocio. Eneas la pidió él mismo en la llamada con Fitune —videos de tabatas para el área funcional, y un paquete híbrido de asistencia más contenido—, así que **queda reabierta** y se anota abajo.


## Huecos que destapó SpazioFit (1-dic-2026)

Demo grabada de **SpazioFit** (30 min, estudio de cycling RITMO Studio). **No hay transcripción**, así que todo salió de mirar la pantalla: no sé qué se dijo, solo qué se enseñó, y el precio no se vio. El análisis está en [`docs/competencia/spaziofit.md`](competencia/spaziofit.md); el material en `A Evaluar/SpazioFit/`.

Como producto es más chico que Nexo —no tiene expediente clínico, ni egresos, ni P&L, ni nómina, ni invitados, ni avisos, ni inventario—, pero su **formulario de paquete** es el mejor diseñado de las tres herramientas vistas y ahí Nexo va atrás. Lo accionable, en orden:

- [x] **Plazo mínimo para cancelar — construido (3-dic-2026).** `config.min_cancela`, en minutos, se teclea en *Respaldo → Reglas del estudio* y se entrega en **0**, que es el comportamiento de siempre: cancelar descuenta la clase, se avise o no. Con un plazo tecleado, cancelar a tiempo devuelve el crédito y cancelar tarde no; la alumna ve en el aviso lo que de verdad va a pasar, no la política en abstracto. Recepción cancela desde una pantalla propia que propone lo que dice la política y deja **devolver aunque el plazo haya pasado**, para el acuerdo o la enfermedad, y lo que pasó queda en `reservas.credito_devuelto`. El ilimitado se trata aparte: no gastó crédito, así que no se le promete ninguna devolución. Queda abierto llevar el plazo **por paquete** (ahí sí toca esquema) con el patrón Heredar · Ilimitado · Personalizado. **Lo del texto de `politicas` quedó resuelto el 13-dic-2026**: ya no se escribe a mano, se arma con las reglas (ver *Configurador del reglamento*, abajo), así que tocar el plazo reescribe solo el renglón que lee la alumna. *Lo de abajo es el desarme con el que se construyó.* SpazioFit lo pone por paquete: «los usuarios cuentan con N horas antes de la clase para cancelar», y vacío significa hasta que empiece. Hoy Nexo deja cancelar siempre y descuenta la clase al reservar; el plazo es política del estudio y debería teclearse, no estar implícito. No toca el esquema si vive en `config`; por paquete sí lo toca. **Traspasado al chat de la versión 2 el 3-dic-2026** para construirlo ahí, con el desarme: `devolverClase()` (api.js) ya devuelve con tope en 0 e ignora el ilimitado, y `minsPara()` ya da los minutos que faltan, así que la pieza nueva es una llave en `config` en minutos —`min_cancela`, al estilo de `min_confirma` y `min_instructor`, con **0 = el comportamiento de hoy**— más la condición en `cancelarComoAlumno` y una decisión explícita del admin en `cancelarReserva`. Los mensajes de las dos funciones dejan de poder decir «se descontó del paquete» en seco, y el texto de `politicas` en la semilla —«Las clases canceladas se descuentan de tu paquete y no se reponen»— queda desactualizado. (1-dic-2026)
- [x] **Configurador del reglamento — construido (13-dic-2026).** Lo pidió Eneas: *«¿se puede crear una especie de configurador de políticas?»*. El texto que lee la alumna **se arma** con las reglas que la app ya obedece, un renglón por regla (`RENGLONES` en `src/datos/consultas.js`), y lo que se guarda en la tabla `politicas` son decisiones sobre él —qué se muestra, qué agregó el estudio, en qué orden—, nunca el texto armado. Así se cierra la contradicción que venía desde el 3-dic: tocar `min_cancela` reescribe el renglón de cancelación solo, y ya no hay un párrafo que recuerde «actualiza esta línea». Un derivado **sin fila se muestra**, y uno que hoy no es verdad —créditos sin créditos, ilimitado sin paquete ilimitado— no se puede mostrar y la pantalla dice por qué. `config.politicas_manual` devuelve el párrafo libre, que no se borra nunca. Se configura en *Estudio → Avisos*.
  **Límite conocido**: los renglones propios del estudio van **después** de los nueve derivados y solo se ordenan entre sí. Por eso «Llega 10 minutos antes», que cronológicamente es lo primero, queda al final. Mezclar los dos bloques en un solo listado ordenable es posible —habría que dar `orden` también a los derivados y sembrarlos— y hoy no vale la complejidad; si a Eneas le estorba al verlo, se hace.
  **Queda abierto**: el renglón de cancelación supone un plazo **único**; si el plazo llega a ser por paquete, hay que redactarlo distinto (*«según tu paquete»* y el detalle). El aviso de privacidad no entra aquí, por lo dicho abajo. (13-dic-2026)
- [x] **Mapa de calor de demanda — construido (14-dic-2026).** En *Reportes*, sobre los últimos 90 días. Mide lugares apartados contra lugares ofrecidos, no clases dadas. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Mapa de calor**~~ (anotación original): Un `group by` sobre las reservas que ya existen. Contesta a qué hora abrir una clase nueva, que es la decisión que un estudio recién abierto toma cada mes. No toca el esquema. (1-dic-2026)
- [x] **Ocupación por tipo de clase y rankings — construidos (14-dic-2026).** En *Reportes* y en *Comunidad*. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Ocupación media**~~ (anotación original): Mismo caso: cálculo sobre lo que ya se guarda. El ranking de cancelaciones se traslapa con `calcAlertas()`, que ya detecta reincidentes. (1-dic-2026)
- [ ] **Restringir un paquete a ciertos tipos de clase.** Una casilla por tipo, o «todas». No sustituye a los créditos: los complementa. Los créditos encarecen la clase cara; esto permite el paquete que sencillamente no da acceso al reformer, sin inventar un número. Toca el esquema. (1-dic-2026)
- [ ] **La vigencia arranca en la primera reserva, no en la compra.** Una casilla en el paquete. Quita el reclamo de «compré en diciembre y me fui de vacaciones». Toca el esquema (`compras` necesita saber si ya arrancó). (1-dic-2026)
- [ ] **Topes de reserva: por día, por semana y activas a la vez.** Contra la alumna que aparta cinco clases y va a dos. Toca el esquema. (1-dic-2026)
- [ ] **Limitar el paquete por días de la semana y por horas.** El paquete de horario valle: más barato si vienes a las 11 de la mañana. Es herramienta de precio para llenar horas muertas; depende de que el estudio la quiera. Toca el esquema. (1-dic-2026)
- [ ] **Multa en dinero por falta, aplicada al acumular N.** SpazioFit la lleva por paquete, con monto. Se junta con el «cargo por no-show» que ya estaba anotado desde FitCo; lo que agrega es el disparo por acumulación en vez de por falta suelta. **Decisión de negocio antes que de código**: hay que preguntarle a Juan Antonio si quiere cobrarla. (1-dic-2026)
- [ ] **Ventana de apertura de la reserva** (desde cuántos minutos antes se puede reservar, y hasta cuántos después de empezada). SpazioFit la pone por clase. (1-dic-2026)

**Ya anotado desde FitCo, y SpazioFit confirma**: plan de prueba, columna de tipo de plan, suscripción con cobro recurrente y navegar entre clases sin salir del pase de lista. Que dos herramientas independientes lo traigan sube su prioridad.

**Descartado**: sucursales (un estudio) e inscripción obligatoria (ya se decidió que no se cobra).

**Sin saber**: el precio, si valida empalmes al repetir, si hay lista de espera o congelamiento, si la cancelación devuelve el crédito, y si el costo en créditos cambia por tipo de clase o todas cuestan lo mismo. Si aparece la transcripción, eso es lo primero que contesta.


## Huecos que destapó Fitune (1-dic-2026)

Demo de 57 minutos **con transcripción y grabación** de **Fitune** (`fitune.io`, británica, más de ocho años, seis o siete en México). Planes de **1,299 / 2,499 / 3,999 MXN al mes + IVA**; el plan chico cobra además **2% de plataforma** sobre lo vendido, y la pasarela (FitunePay, sobre Stripe) cobra **2.97% + $3 + IVA** por transacción. El análisis está en [`docs/competencia/fitune.md`](competencia/fitune.md); el material en `A Evaluar/FitTune/`.

Fitune mira hacia afuera —sitio web, app de marca, pasarela, campañas, prospectos, rachas— y su operación interna es la más floja de las tres: **no lleva inventario**, **no tiene credencial con QR** (el coach marca la asistencia a mano; Eneas lo preguntó y se lo dijeron) y no se le vio expediente clínico. Lo accionable:

- [x] **Tasa de asistencia y su costo — construida (14-dic-2026).** En *Comunidad* y en el encabezado de *Reportes*. El precio de referencia sale del paquete más caro dividido entre sus créditos; sin paquetes no se inventa un número y la cifra en pesos no se muestra. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Tasa de asistencia**~~ (anotación original): Fitune la muestra como cifra —318 reservas, 258 asistencias, 81.13%— y el vendedor hizo la cuenta que convence a un socio: 60 faltas × $420 = **$25,000 al mes que no se cobraron**. Nexo ya guarda cada reserva y cada falta y tiene el % por alumna; falta el del estudio y la traducción a pesos. No toca el esquema. (1-dic-2026)
> **CORRIDOS Y COMPROBADOS (14-dic-2026).** Los cuatro —10, 11, 12 y 13— se corrieron de un
> solo pegado con `supabase/correr-10-13.sql`, y la tabla del final devolvió **25 de 25 en OK**,
> leyendo la base y no de memoria. Con esto la base tiene todo lo que la aplicación pide: ya no
> hay nada que funcione «solo en el sandbox» por falta de tablas o columnas.
>
> El paso a paso sigue en `docs/GUIA-SQL.md`, por si hay que rehacerlo en otro proyecto.
>
> *Pedido original (14-dic-2026, desde el celular): «no tengo acceso al SQL… déjalo pendiente
> hasta que te diga que ya estoy en la computadora».* Se levantó ese mismo día.
>
> **Lo que el renglón 25 dejó ver**: `categorías con área asignada · 0 · 0`. No es que falten
> áreas: **no hay ni una categoría en la base**. El catálogo del estudio está vacío, así que el
> `update` del 10 que asigna el área sola por nombre («reformer», «funcional») no encontró a
> quién asignársela. **Al cargar el catálogo hay que elegir el área a mano** en *Catálogo de
> clases*, en el selector de cada categoría (`api.fijarAreaCategoria`). Sin área, el catálogo
> llega a ofrecer un acomodo de baile a una clase de reformer. Lo mismo vale para el acomodo de
> cada subcategoría y para `tipos_clase.costo_creditos`, que nacen en su valor de siempre.

- [x] **`03-salas.sql` vuelto a correr (18-dic-2026).** Un socio reportó que no le aparecía la
  sección de *Acomodos del Área Funcional* que la guía describe. No era de la aplicación: el
  archivo se **genera** de `src/datos/estudio.js` y nadie lo regeneró al volver editable el área
  el 14-dic, así que la base se quedó con el plano viejo y las **tres** pantallas que cuelgan de
  `plano.editable` —la sección de *Áreas del estudio*, el acomodo del catálogo y el selector de
  la agenda— desaparecían en producción mientras en el sandbox se veían perfectas. El archivo
  quedó al día en el commit `f56a4ab`, Eneas lo corrió el 18-dic-2026 y el SQL Editor marcó
  éxito. El candado para que no vuelva a pasar es `npm run prueba:salas` (`96fcb59`).
  **Falta comprobarlo desde la app en producción**, que necesita entrar con cuenta real.

- [x] **Los cuatro SQL corridos (14-dic-2026)**: `10-acomodos` (la tabla `acomodos` con los tres
  de arranque, `clases.acomodo_id`, `tipos_clase.acomodo_id` y `categorias.sala_id`),
  `11-bloqueos` (`lugares_bloqueados`, cómo se saca de servicio una cama descompuesta),
  `12-comunidad` (la vista `ranking_publico`, el consentimiento y los equipos) y `13-captacion`
  (origen, tipo de plan y clase de prueba). Comprobado renglón por renglón.

- [x] **Gamificación: racha semanal y ranking visibles para la alumna — construida (14-dic-2026).** Eneas decidió ese día que **los nombres se ven**: las alumnas y los alumnos se encuentran entre sí, no solo su propia posición. Racha, ranking e insignias se derivan de `reservas` y no tocaron la base; los **equipos que concursan** sí, y están en `12-comunidad.sql` junto con la vista `ranking_publico`, que es lo que hace posible ver los nombres sin abrir `clientes` entera. Vive en *Personas → Comunidad* y en el portal del alumno. 35 comprobaciones en `npm run prueba:comunidad`. **Participar es opcional (14-dic-2026)**: Eneas preguntó si la gamificación era opcional y no lo era, así que se construyó el consentimiento — previo, informado y revocable, con las tres respuestas de `q.MODOS_RANKING` y la constancia en `clientes.ranking_consentimiento_ts`. Quien no decide no aparece. Esto **cubre el ranking, no el aviso de privacidad general**, que sigue pendiente y es el único punto con riesgo legal abierto. **Queda abierto**: decidir si además se castiga la falta (ver abajo) — por ahora se premia, que es lo que esto hace.
  *Lo de abajo es como estaba anotado.*
- [ ] ~~**Gamificación**~~ (anotación original): **Lo pidió Eneas por su cuenta**, antes de que se lo enseñaran: «generar ahí como comunidades, que puedan estar concursando entre ellos». Fitune lleva racha actual, racha promedio y top 5. **Es excluyente del cargo por no-show**: son dos respuestas opuestas al mismo problema y no conviene construir las dos. Decisión de Juan Antonio y los socios. (1-dic-2026)
  **Preguntado de nuevo el 14-dic-2026**: Eneas preguntó qué había pasado con este módulo. No se
  construyó nada y no se perdió nada: sigue esperando esa decisión, que ahora es más fácil de tomar
  porque los tres socios ya están dentro de la aplicación. Lo que haría falta para arrancar es
  acordar **premiar la asistencia o castigar la falta**, no programar.
- [ ] **Membresía promocional activa pero oculta de la vitrina.** Se vende mientras dura la promoción; al terminar se oculta y quien compró conserva su precio; se puede volver a encender. Útil para el Buen Fin y para el enero que el estudio espera. Solo cobra sentido con vitrina pública. (1-dic-2026)
- [ ] **Enlace compartible con vista previa para la biografía de Instagram.** Va pegado al calendario público y casi no cuesta aparte. Es por donde entra toda la captación hoy. (1-dic-2026)
- [ ] **Reserva desde Google Maps** (conectando Google Business). Para un local de calle frente a Galerías Insurgentes corta el camino: ni Instagram ni sitio web de por medio. (1-dic-2026)
- [x] **Reporte a la medida — construido (14-dic-2026).** Fechas, concepto, forma de pago y búsqueda por nombre, y el CSV sale con lo que se ve en pantalla. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Reportes personalizados**~~ (anotación original): Nexo exporta CSV pero no deja armar el reporte. (1-dic-2026)
- [ ] **Contenido bajo demanda — reabierto.** Videos por categoría para las tabatas del área funcional, y un **paquete híbrido** de asistencia más contenido. Se había descartado al analizar FitCo; **Eneas lo pidió él mismo aquí**, así que vuelve a la mesa. Depende del backend y de dónde se alojen los videos; el internet del estudio «está medio malo», lo que descarta transmitir en vivo. (1-dic-2026)
- [ ] **Registro de la fuente del contacto con gráfica** (walk-in, Google, sitio web, teléfono). Refuerza la candidata de «origen del cliente» que ya venía de FitCo: dos herramientas de tres la traen. (1-dic-2026)

**Ya anotado, y Fitune confirma**: calendario público y reserva desde la web, cobro con tarjeta, suscripción con cobro recurrente y domiciliación, correo con plantillas y campañas a prospectos, app instalable (PWA), lista de espera. La suscripción recurrente y la PWA las traen **las tres** herramientas evaluadas a fondo.

**Descartado**: el constructor de sitios web con plantillas e IA (Nexo no va a ser un constructor de páginas; lo que hay que resolver es el calendario público) y los pases corporativos Total Pass / Wellhub / Fitpass (es decisión de negocio sobre abrir ese canal, no software; si se toma, basta marcar el origen de la reserva).

**Sin saber**: si el costo en créditos cambia por tipo de clase —Eneas describió su esquema 2/1 y el vendedor contestó en general, sin mostrarlo—, si valida empalmes, si hay congelamiento o plazo de cancelación, y si la cancelación devuelve el crédito.


## Huecos que destapó CoreAccess (2-dic-2026)

Demo de 46 minutos **con transcripción y grabación** de **CoreAccess** (`coreaccess.fit`, mexicana, arrancó en marzo de 2026, dice tener ~70 estudios activos). Planes de **599 / 1,299 / 2,499 MXN al mes**, con **2% / 1% / 0% de comisión de plataforma** según el plan —la vendedora dijo en la llamada que sería 0% para todos desde enero, pero su propia página de precios, abierta en esa misma llamada, cobra 2% y 1%: **pedirlo por escrito**—. El análisis está en [`docs/competencia/coreaccess.md`](competencia/coreaccess.md); el material en `A Evaluar/CoreAccess/`.

**Es la más completa de las cuatro y la única que compite con Nexo en la operación interna.** Y aun así la pieza que el estudio necesita —el costo en créditos por tipo de clase— **no la tiene**: preguntada de frente, la vendedora contestó que ningún estudio lo usa, que «creo que sí podríamos implementarlo» y que una función nueva les toma «2, máximo 3 semanas», sin comprometer ni el desarrollo ni el plazo. Nexo lo terminó el 1 de diciembre. Lo accionable:

- [ ] **Política del estudio con excepción por paquete, y la línea que dice cuál quedó.** CoreAccess resuelve cada regla con tres botones —Heredar · Ilimitado · Personalizado— y debajo una frase: «Resultado: usa la política del estudio». **Es el patrón con el que deberían entrar todas las reglas de paquete** que ya están anotadas (plazo de cancelación, topes, horarios), en vez de un campo suelto en cada una. Es diseño, no función. (2-dic-2026)
- [ ] **Apertura de reservas distinta por plan.** El plan caro abre las reservas antes que el resto; vacío = usa la apertura del estudio. La mejor idea comercial de las cuatro demos: premia al que paga más sin quitarle el lugar a nadie y no cuesta nada operarlo. Toca el esquema. (2-dic-2026)
- [ ] **Nómina con modelos que se suman y bonos automáticos.** Hoy Nexo paga por clase **o** fijo (`profesores.pago_tipo`). CoreAccess suma cuatro —tarifa por clase, monto por asistente, **% del ingreso de la clase**, sueldo fijo— más bono por clase llena y bono por número de clases en el corte, con las reglas finas escritas en pantalla (el % se calcula sobre los lugares con asistencia confirmada; los pases de cortesía no cuentan). Toca el esquema. (2-dic-2026)
- [x] **Frecuencia de visita — construida (14-dic-2026).** Solo mira a quien tiene paquete vigente: quien dejó de venir hace un año no es baja frecuencia, es baja, y mezclarlos hundiría el promedio sin decir nada. *Lo de abajo es como estaba anotado.*
- [ ] ~~**Frecuencia de visita**~~ (anotación original): Una cifra que dice si las alumnas vienen o solo pagan. Cálculo sobre lo que ya se guarda. (2-dic-2026)
- [ ] **Regalo de cumpleaños automático.** El día de su cumpleaños cada socia recibe un código solo para ella, con descuento en % o en pesos y N días para usarlo, válido para membresías, eventos o productos. Nexo ya sabe quién cumple años y ya tiene cupones: falta unirlos. (2-dic-2026)
- [ ] **Plan con fecha de inicio fija para todos** (arranque en grupo). Preventa, plan fundador, reto de enero: todos empiezan el día 4 aunque compren en diciembre, y el primer cargo cae ese día. (2-dic-2026)
- [ ] **Eventos como objeto del sistema.** El estudio ya organiza experiencias sociales —la del café— y hoy no hay dónde registrarlas, cobrarlas ni saber quién fue. CoreAccess les da módulo propio. (2-dic-2026)
- [ ] **Calificación de la clase por la alumna** (estrellas, comentario y fotos). Con cinco instructoras nuevas, es la única señal de calidad que no depende de que alguien se queje. (2-dic-2026)
- [ ] **Insignias y reconocimiento para los instructores.** Va pegado a la gamificación y lo venden como medida contra la rotación. (2-dic-2026)
- [ ] **Pedidos de tienda para recoger después de clase.** Nexo ya tiene inventario y POS; es un estado más en la venta. (2-dic-2026)

**Ya anotado, y CoreAccess confirma**: mapa de calor de demanda (tercera herramienta que lo trae), tasa de no-show en el tablero, ocupación por tipo de clase con la más llena y la más vacía, plazo de cancelación, clase de prueba como casilla del plan, columna de tipo de plan, origen del contacto y prospectos, restringir el paquete a ciertos tipos de clase, vigencia desde la primera reserva, topes de reserva, horario valle, membresía oculta de la vitrina, calendario público, pago presencial con reserva bloqueada, suscripción recurrente y PWA. La suscripción recurrente y la PWA las traen **las cuatro**.

**La regla de cancelación actual, revisada a la luz de esto**: hoy Nexo descuenta la clase al reservar y cancelar no la devuelve, avise la alumna con dos días o no llegue —`cancelarReserva` y `cancelarComoAlumno` lo dicen en el mensaje—. Es **más duro que la multa de $50 de SpazioFit** y no distingue a quien avisa de quien no. El plazo mínimo para cancelar deja de ser una mejora y pasa a ser la corrección de una regla injusta.

**Descartado**: nutrición (ningún estudio lo usa, ni siquiera ellos lo tienen probado), asistente virtual con IA (no se vio funcionando; un estudio con tres salones lee sus números en una pantalla), multisucursal y la cuota de inscripción.

**Sin saber**: si «pagos manuales ampliados (10/mes)» del plan de $599 es un tope —si lo es, para un estudio que cobra en efectivo el plan de entrada no alcanza—, si la comisión queda en 0% como se dijo o en 2%/1% como dice su página, si la terminal de Mercado Pago del cuñado se integra, y si hay lista de espera, corte de caja o cartera por cobrar.


## Credencial en la wallet del celular — pedido de Eneas (30-nov-2026)

Eneas pidió un apartado que, al dar de alta a una alumna, genere su tarjeta digital con QR y que esa tarjeta se pueda **guardar en la wallet del celular**, en iOS y en Android.

Se partió en tres, de menos a más costo. **Decisión de Eneas (30-nov-2026): se hizo la primera y las dos wallets quedan diferidas por costo.**

- [x] **Credencial al terminar el alta, y guardable como imagen.** **Hecho (30-nov-2026).** Al dar de alta a una alumna su perfil abre directo en *Credencial*. El botón **Guardar imagen** (en el perfil y en el portal de la alumna) dibuja la tarjeta en un lienzo —320×380 puntos al triple, 62 kB— y en celular abre la hoja de compartir, que es por donde la foto llega a la galería; en escritorio descarga el PNG. La imagen toma los mismos tokens de color que la tarjeta en pantalla, así que sigue al tema, con el QR siempre en blanco y negro. Verificado decodificándola con un lector real, incluso reducida a un quinto.
- [ ] **Apple Wallet (`.pkpass`) — diferido por costo.** El pase es un zip con `pass.json` y una **firma PKCS#7 hecha con un certificado Pass Type ID de Apple**. Eso obliga a: membresía del **Apple Developer Program, US$99 al año**, a nombre del estudio o de Artica; un Pass Type ID con su certificado; y **firmar del lado del servidor**, porque la llave privada no puede llegar al navegador — o sea, una Edge Function (Etapa 8). A cambio: el pase lleva el QR nativo, Safari lo ofrece desde una página web sin necesidad de app, y se puede **actualizar a distancia** para mostrar las clases que le quedan.
- [ ] **Google Wallet (pase genérico) — diferido, va junto con el de Apple.** No cuesta nada al año, pero necesita proyecto de Google Cloud con la Wallet API, una **cuenta de emisor aprobada por Google** (en modo demo solo funciona para cuentas de prueba) y una cuenta de servicio cuya llave **firma un JWT del lado del servidor**: otra vez la Edge Function.

Las dos quedan **en espera por costo**, no descartadas: se retoman si Juan Antonio las pide. Dependen del backend, que está detenido mientras no exista el proyecto de Supabase, y de que Juan Antonio acepte el costo y abra las cuentas a nombre del estudio. **Alternativa a considerar si no quiere el Apple Developer Program**: servicios tipo PassKit o pass2u emiten pases por API con *su* certificado y cobran mensualidad; el pase sale a nombre de ellos y los datos de la alumna —nombre y token, nada clínico— pasan por un tercero, lo que hay que pesar con la LFPDPPP enfrente.

Menores, anotados sin compromiso: nivel de la clienta (Activa / Intermedio) en la ficha; plantillas de mensajes de WhatsApp en `config` en vez de en el código (`waLink()` de `src/utiles.js` ya existe); y una ficha pública del estudio para mandar por WhatsApp, distinta del kiosko, que es para adentro.

~~**Descartado a propósito**: su matriz de permisos editable (5 roles × 7 áreas, «ver y editar» / «sólo ver»). Para un estudio con un dueño, tres roles bien hechos valen más que una pantalla de permisos que alguien configure mal.~~ **Revertido por Eneas el 13-dic-2026** (ver *Acceso por módulos* arriba): el descarte fue una recomendación mía escrita como si fuera decisión, y además partía de un supuesto que ya no se cumple —«un estudio con un dueño»—, porque ahora son cuatro administradores con oficios distintos. Lo que **sí** se sostiene de aquel párrafo: los permisos de Nexo son por **renglón** vía RLS, que es lo que corresponde con datos clínicos bajo la LFPDPPP. La pantalla de módulos se suma a eso, no lo reemplaza.

## Tres negocios dentro de Nexo — **resuelto en el esquema** (13-dic-2026)

Eneas: dentro de Nexo van a convivir el estudio de pilates, una **cafetería** y **eventos
especiales**. Misma plataforma, manejo independiente, accesos distintos. Lo adelantó pidiendo
no construir nada; horas después decidió que **la base naciera sabiéndolo**, y entró antes de
la primera corrida de `01-schema.sql`, que era la ventana en que salía gratis.

**Lo que quedó hecho** (opción 1 de las tres que se habían planteado):

- Tabla `negocios`, sembrada con los tres: `estudio`, `cafeteria`, `eventos`. Ids fijos y
  legibles, como los de las áreas, para poder escribirlos como valor por omisión.
- `negocio_id` en las cuatro tablas del dinero: `productos`, `ventas`, `egresos`, `cupones`.
  **Con el estudio por omisión**, así que lo que ya existe cuelga del estudio sin que nadie lo
  diga y la app se comporta exactamente igual sin saber que la columna existe.
- Índices `(negocio_id, fecha)` en ventas y egresos, que es como va a cortar el P&L.
- Políticas: cualquiera que entre lee `negocios` —sin eso no se puede ni rotular un ticket—;
  crear o apagar un negocio lo hace el super admin.

**Lo que NO se hizo, a propósito**: ninguna pantalla, ningún filtro por negocio en los
reportes, ningún producto de cafetería. Eneas pidió no construir la cafetería y no se
construyó. Lo único que entró es la costura para que quepa.

**Cómo quedó el modelo** (Eneas, 13-dic-2026, contestando las tres preguntas):

- **Clientes compartidos.** Una alumna sale de su clase y pasa por un expreso con cupón; es la
  misma persona. `clientes` **no** lleva `negocio_id`, y eso es la decisión, no un olvido.
- **Inventario y venta, por negocio.** `productos` lleva `negocio_id`, así que cada negocio tiene
  su catálogo y su propio stock; `ventas` registra en qué negocio se cobró. Lo que consume la
  cafetería no toca el inventario del estudio.
- **Un P&L por negocio.** Ingresos, costo de lo vendido y egresos filtran por `negocio_id`, y los
  índices `(negocio_id, fecha)` están puestos para ese corte.
- **Ofertas que cruzan.** `cupones.negocio_id` es **de quién es la promoción**, y por lo tanto
  quién absorbe el descuento; `cupon_negocios` dice **dónde se puede canjear** —sin renglones,
  solo en su propio negocio, que es el caso de siempre—; y `cupon_usos.negocio_id` dice **dónde
  se canjeó**. Son tres cosas distintas y con las ofertas cruzadas ya no se pueden deducir una de
  otra.

  Esa separación es lo que hace honestos los dos P&L a la vez. Si el estudio regala el café, el
  descuento es gasto del estudio y **la cafetería cobra completo**. Si se hiciera al revés, el
  circuito de ingresos se vería como una pérdida de la cafetería y nadie querría entrarle. Es la
  razón de ser de la tabla, no un detalle contable.

**Lo que falta decidir cuando se retome**:

- [ ] **Qué se considera «pagado» en la nómina.** La palomita dice que el gasto salió de la caja,
      no que el instructor haya recibido el dinero. Mientras sea la misma persona la que paga y
      la que palomea, da igual; si un día alguien más captura, hay que decidir si la palomita es
      del que paga o del que confirma que le pagaron.
- [ ] **Los gastos compartidos.** La renta y la luz son del local, no de un negocio, y hoy caen
      enteras en el estudio porque es el valor por omisión. Mientras la cafetería no abra da igual;
      el día que abra, un P&L que le cargue $0 de renta a la cafetería la hace ver más rentable de
      lo que es. Hay que decidir si se capturan dos egresos, si se prorratean por una regla —metros,
      ingresos— o si se acepta que los gastos del local vivan en el estudio y se vea así. **Es una
      decisión de negocio, no de código**, y conviene tomarla con Juan Antonio.
- [ ] ¿Qué administrador atiende qué negocio? Eneas dijo que cada negocio lleva **su propia
      administración**. Eso **no** se resuelve en la tabla `negocios` sino en las políticas de
      `ventas`, `egresos`, `productos` y `cupones`, y va junto con el acceso por módulos en la
      Etapa 3. Hoy todos ven todo, como siempre.
- [ ] Los **eventos especiales**: falta saber si se venden como producto, como paquete o como algo
      propio. No se modeló nada todavía porque no hay con qué decidirlo.

## Decisiones abiertas del negocio (requieren al dueño, Juan Antonio González Plata)
- [ ] Plazo de retención del permiso médico (LFPDPPP exige plazo definido). (01-sep-2026)
- [ ] Aviso de privacidad publicado en la app (obligatorio al capturar CURP y datos clínicos). **No va en el configurador del reglamento** (13-dic-2026): ahí el texto se arma solo con las reglas de operación, y un aviso de privacidad necesita redacción propia, fecha, versión y constancia de que la alumna lo aceptó. Es su propio bloque, con su columna de aceptación en `clientes`. (01-sep-2026)
- [ ] ¿Los instructores editan su propio perfil y bio, o solo admin? (01-sep-2026)
- [ ] WhatsApp: manual asistido ahora; evaluar API de negocio cuando crezca el volumen. (01-sep-2026)
- [ ] **¿Se premia la asistencia o se castiga la falta?** Racha y ranking (Fitune, CoreAccess) contra multa o cargo por cancelación tardía (SpazioFit, CoreAccess). **No conviene construir las dos.** Eneas se inclinó por premiar, pero también pidió el cargo por no-show. Hay que saber de dónde se parte: hoy la clase se descuenta al reservar y cancelar no la devuelve, avise la alumna o no, así que **la regla vigente ya es más dura que la multa de $50 de SpazioFit**. Independientemente de lo que se decida, el **plazo mínimo para cancelar** va de todos modos. (2-dic-2026)
- [x] **De cuántos créditos es cada paquete — resuelto, no era un dato que faltara (2-dic-2026).** Eneas: «los créditos de cada paquete deben de ser parte de la configuración, es una variable dinámica». Ya lo es: el campo `paquetes.clases` se teclea en *Paquetes de Clases* —la etiqueta misma cambia de «# de clases» a «Créditos del paquete» cuando `q.usaCreditos(t)`— y `999` sigue siendo el centinela del ilimitado. No hay nada que construir y **no se carga ningún número real desde `semilla.js` ni desde un script**: la semilla deja valores de demo y el estudio cambia los suyos cuando mueva precios, sin pedir un despliegue. Misma regla que `tipos_clase.costo_creditos`. (1-dic-2026 · resuelto 2-dic-2026)

## Decisiones de negocio ya cerradas

- **No se cobra inscripción ni matrícula.** (Eneas, 1-dic-2026.) FitCo la trata como producto obligatorio en la primera compra y se había anotado como candidata; queda descartada, no pendiente.
- **El estudio opera por créditos**, con costo distinto por tipo de clase. (Eneas, 24-nov-2026, confirmado el 1-dic-2026.) Construido el 1-dic; los números se cargan desde *Catálogo de clases*.
- **Los números de los créditos, corregidos (1-dic-2026).** Aquí decía «22 créditos» la clase de pilates, tomado de la transcripción de la llamada con FitCo, con el número del funcional marcado como ininteligible. **Estaba mal transcrito.** En la llamada con Fitune, Eneas lo explica dos veces y la aritmética cierra: «una clase de pilates te cuesta **2 créditos** y la clase de funcional te cuesta **un crédito** […] tienes **5 créditos**, de los cuales 4 se van a pilates, **2 y 2**, y uno se va para la parte funcional». El «22» era «2, 2». Entonces: **reformer 2 · funcional 1 · paquete mensual de 5, nones a propósito · clase suelta $420**. Con 5 créditos nadie puede gastarlos todos en reformer, que es exactamente el efecto buscado.

## Higiene del repo
- [ ] Mover `Dos varios /` (contiene el .docx del token de GitHub) fuera del repo; ya está en `.gitignore`. (20-sep-2026)
- [ ] Publicar en lote cuando Eneas lo decida: push a `main` → Netlify `nexopfhub`. Antes: `/code-review` y `/security-review`. (20-sep-2026)
  **Estado comprobado el 13-dic-2026, y no es el que decía `CLAUDE.md`**: `main` en GitHub sigue en `abf5f70` (20-sep-2026) y el sitio en vivo sirve la **plantilla de Vite** —«Edit src/App.jsx and save to test HMR», «Count is 0»—. La app de Fase 3 **nunca se ha publicado**: son 116 commits sin empujar. Netlify sí compila en cada push; lo que no ha habido es pushes.
  **Verificado antes de publicar** (13-dic-2026): `npm run build` compila, `prueba:temas` y `prueba:qr` en verde, 17 avisos de lint (los de siempre), y `dist` pesa 752 KB con solo el bundle, el CSS, el trozo del lector de QR y los logos —ni el PDF del manual ni los documentos llegan a la web—.
  **Lo que se publicaría es un demo abierto, no una plataforma**: sin backend la app corre en modo local y `src/vistas/Login.jsx:46` imprime los tres usuarios con su contraseña y un botón de entrada, así que cualquiera entra al panel de administración. No hay datos reales —cada visitante recibe su propia copia de la semilla—, pero tampoco hay un estudio compartido: eso llega con las Etapas 2 a 4.
  **Dos trampas del push**: pesa unos 185 MB, por las piezas de marketing que vivieron en el repo antes de mudarse a `Nexo Marketing/` y que se quedan en el historial (ningún archivo pasa el límite de 100 MB de GitHub, el mayor es el PDF del manual con 8.4 MB); y en GitHub Desktop hay que confirmar que la rama es `main`, porque el worktree de la v1 comparte el mismo `.git` y empujar `version-1` no dispara el build. En Netlify, revisar que `VITE_MODO` esté en `local` o no exista: en `supabase` la app no se rompe, pero la pantalla de Respaldo miente y desaparecen los botones de entrada.
- [x] **El repo es privado** (confirmado por Eneas el 13-dic-2026). Por eso la anon key del proyecto viejo que quedó en el historial (`9f3d271` la metió, `5e2ed8a` la quitó, los dos ya en GitHub desde septiembre) **no está expuesta al público**. Renovarla cuando se apague el proyecto viejo, o antes si el repo se vuelve público. Cierra B3 de `01-auditoria.md` con la razón, no solo con la promesa.
- [ ] `git worktree repair`: la carpeta de trabajo se mudó a `Mac Pro Docs/MAC Pro Docs/Claude/Code/`, y el registro del worktree de la versión 1 sigue apuntando a la ruta vieja, así que `git worktree list` lo marca `prunable`. La carpeta sí existe, en `../Nexo Pilates v1`. Un `repair` reescribe la ruta y no toca código; no usar `prune`. Pase lo que pase, la rama `version-1` y la etiqueta `v1` viven en el repo. (13-dic-2026)
