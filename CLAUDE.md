# Nexo Pilates v2.0

App de gestión para un estudio de pilates: agenda de clases, asistencias, paquetes, punto de venta y alertas de inasistencia. Dueño del estudio: Juan Antonio González Plata. Desarrollo: Artica Digital (Eneas, eneas@artica.digital).

Repo: `github.com/eneas-castellanos/nexo-pilates` · Producción: `https://nexopfhub.netlify.app` (Netlify, build automático en cada push a `main`).

Este repo es la **continuación en React + Vite** del proyecto que vivía en `Claude/Proyectos/Nexo Pilates` (Fase 2, monolito HTML). El plan original recomendaba JS vanilla modularizado; la decisión del 19-sep-2026 fue arrancar en React. Aquí se ejecuta la **Fase 3**.

---

## Prioridad 1 — es una app colaborativa y nada vive en el navegador

Regla de Eneas, 13-dic-2026: *«esta es una aplicación colaborativa… los usuarios que tengan
acceso pueden ver lo que se ha agregado… nada vive en el browser de los usuarios»*.

Lo que uno captura, los demás lo ven. La misma persona entra desde su casa, su trabajo, su
celular o su tableta y encuentra **lo mismo**. Eso no es una mejora pendiente: es lo que la
app es, y por eso manda sobre cualquier otra prioridad del proyecto.

**Hecho y publicado (14-dic-2026).** `https://nexopfhub.netlify.app` corre contra Postgres: se
entra con las cuentas reales y el `localStorage` del sitio publicado **no tiene ni una clave del
estudio**, comprobado en el navegador. El pie del login lo dice: «conectado al estudio».
Lo de abajo sigue siendo cierto **solo del sandbox** (`npm run dev`), que es andamio de
desarrollo.
En el navegador vive esto:

| Clave | Qué guarda | A dónde va |
|---|---|---|
| `nexoPilatesSandboxV2` | las 30 tablas enteras | a Postgres, en la Etapa 5 |
| `nexoSesionV2` | la sesión | la reemplaza Supabase Auth en la Etapa 4 |
| `nexoMenuGrupos` | los grupos plegados del menú | a `perfiles.preferencias`, con la Etapa 5 |

La **única** excepción legítima, cuando todo esto termine, es el token de sesión que Supabase
Auth guarda en el navegador: así funciona la autenticación en todas partes y no es un dato del
negocio. Cualquier otra cosa que se escriba en `localStorage` es un error, y si una función
parece necesitarlo hay que decirlo en vez de hacerlo.

El `localStorage` del sandbox es **andamio para desarrollar sin backend, no un modo de
operación**. Mientras la app corra así, cada navegador es un estudio aparte: dos personas no
pueden probar nada juntas y la misma persona no se encuentra a sí misma al cambiar de equipo.

**Lo que desbloquea esto**: Etapa 2 (esquema) → 3 (RLS probada) → 4 (Auth) → 5 (adaptador).
**Las cinco etapas están hechas (14-dic-2026)**, y los SQL de diciembre —del 07 al 13— corridos
y comprobados contra la base con `supabase/verificar-pendientes.sql`: 25 de 25 en OK. Lo que
queda del backend no es esquema, son dos cosas del panel: el *Site URL* de Authentication y
desplegar la Edge Function `invitar`. Ver `docs/PENDIENTES.md`, que lleva el estado al día.

## Dos versiones del proyecto

El proyecto se maneja en **dos versiones vivas al mismo tiempo**, en un solo repositorio:

| | Versión 1 | Versión 2 |
|---|---|---|
| Rama | `version-1` | `main` |
| Etiqueta | `v1` (en `2fb2854`, 23-oct-2026) | — |
| Carpeta | `Nexo Pilates v1` (worktree de git) | `Nexo Pilates v2` (esta carpeta) |
| Sandbox | `npm run dev` → `localhost:5176` | `npm run dev` → `localhost:5175` |
| Producción local | `npm run prod:local` → `localhost:5186` | `npm run prod:local` → `localhost:5185` |
| Netlify | no se publica | se publica en cada push a `main` |

**Versión 1** = arranca en la Fase 3 tal como quedó el 23-oct-2026, con la paleta oficial del estudio de diseño y la sala editable, **antes** de las adecuaciones del 19-nov-2026 (layout de dos áreas fijas e iconografía). Es una **línea de desarrollo propia**, no un archivo muerto: se trabaja en la carpeta vecina `Nexo Pilates v1` y en su propio chat de Claude Code. La etiqueta `v1` no se mueve: marca el punto de partida.

**Versión 2** = `main`, esta carpeta (`Nexo Pilates v2`) y su propio chat, con las adecuaciones del 19-nov y lo que venga. La carpeta se llamaba `Nexo Pilates` hasta el 20-nov-2026; se le puso el sufijo `v2` para que el nombre diga de qué versión es. Si GitHub Desktop pide volver a localizar el repositorio, es por eso.

Las dos líneas avanzan por separado. Nada pasa de una a otra sola: para llevar un cambio de un lado al otro hay que pedirlo (`git merge` o `git cherry-pick`), y conviene hacerlo a sabiendas, porque el layout del estudio y la iconografía ya divergen.

Las dos carpetas comparten el mismo `.git`, así que los commits de ambas viven en un solo historial. Los puertos son distintos a propósito: se pueden levantar los dos sandbox a la vez y el `localStorage` no se mezcla (cada puerto es un origen distinto para el navegador).

Para abrir la versión 1 desde esta carpeta: `cd "../Nexo Pilates v1"`. Para ver el estado de las dos: `git worktree list`. Si alguna vez hay que eliminar la carpeta de la versión 1, se hace con `git worktree remove "../Nexo Pilates v1"`, nunca borrándola a mano (la rama `version-1` y la etiqueta `v1` quedan en el repo de todos modos, así que la versión 1 nunca se pierde).

## Política de trabajo (leer primero)

Todo se desarrolla y se prueba en local. **No se publica salvo que Eneas lo pida**: cada push a `main` dispara un build en Netlify y consume créditos. Los pushes los hace Eneas con GitHub Desktop. Esta terminal **sí** alcanza el remoto por SSH (comprobado el 14-dic-2026), así que puede empujar si Eneas lo pide; lo que no puede es decidirlo sola.

- **Sandbox** = `npm run dev` → `http://localhost:5175`. Modo local sin Supabase: las 30 tablas viven en `localStorage` (`nexoPilatesSandboxV2`) con datos semilla relativos a hoy (`src/datos/semilla.js`). Usuarios de desarrollo en `src/datos/acceso-local.json`: admin@nexo.local / admin1234 · mariana@nexo.local / instructor1234 (instructor) · ana@nexo.local / alumna1234 (alumna); la pantalla de login los muestra con botón de entrada. Recarga automática. Aquí se verifica cada cambio antes de darlo por hecho.
- **Contra Supabase** = `npm run prod:supabase` → `http://localhost:5190`. El mismo código compilado con `VITE_MODO=supabase`: entra con las cuentas reales, lee y escribe en Postgres y no guarda nada en el navegador. Es el ambiente donde se prueba la Etapa 5 antes de publicar; no reemplaza a los otros dos.
- **Producción local** = `npm run prod:local` → `http://localhost:5185`. El mismo código compilado como en producción (`vite build --mode produccion`) con variables de `.env.produccion.local` (ignorado; plantilla en `.env.produccion.local.example`). **Se recompila tras cada cambio de código, por iniciativa de Claude**, y al terminar un cambio se confirma que 5175 y 5185 están al día. *Hasta que existan Auth (Etapa 4) y el adaptador Supabase (Etapa 5), producción local corre también en modo local; `VITE_MODO=supabase` activará el backend real.*
- Los dos servidores están definidos en `.claude/launch.json` (`sandbox`, `prod-local`) para abrirlos en el navegador integrado.
- Esta carpeta es la **versión 2** (rama `main`). La versión 1 vive en la carpeta vecina `Nexo Pilates v1`, con sus propios puertos y su propio chat; ver *Dos versiones del proyecto* arriba. **No mezclar las dos en una misma sesión.**
- **Paridad**: el sandbox debe poder hacer todo lo que hace producción. Si una función depende del backend (Auth, RLS, Storage, correo), se le da equivalente local.
- **Commits** en local conforme se avanza, mensaje en español; nunca `amend` sobre un commit existente.
- **Secretos**: nunca en el chat ni en archivos versionados. La `service_role` key vive solo en las variables de la Edge Function y jamás llega al navegador. `.env` y `.env.*.local` están ignorados.

---

## Estructura del repo

```
src/
  App.jsx            enruta por rol de sesión: Login / Admin (Layout) / PortalAlumno / PortalProfesor / Kiosko
  estilos.css        CSS del monolito de Fase 2, sin cambios (la UI se conserva)
  utiles.js          fechas, dinero, helpers de clase (claseYaPaso, minsPara…)
  qr.js              generador de códigos QR sin dependencias (versión 3, nivel M) para la credencial
  lectorqr.js        lector de QR de recepción: BarcodeDetector del navegador, o jsqr cargado aparte
  auth/sesion.jsx    contexto de sesión: sandbox = usuarios de acceso-local.json; producción = Supabase Auth (entrar, salir, enlace de recuperación, poner contraseña), con el cliente por import() dinámico
  datos/
    tema.js          paleta del manual y derivación de los 6 temas de color (ver DESIGN.md)
    modulos.js       los 21 módulos del menú: fuente única de la barra lateral y de la tabla `modulos`
    llaves.js        la llave primaria de cada tabla y la lista de las 32 (fuente única, con prueba)
    vistas.js        las cinco vistas públicas: la lista que el adaptador trae, y cómo las deriva el sandbox
    remoto.js        el adaptador de Supabase: carga paginada, cola de escritura en orden, errores en español
    invitaciones.js  el número, el correo y el texto de una invitación (puro, con prueba propia)
    almacen.js       store reactivo (useSyncExternalStore) con las 33 tablas en snake_case. Dos motores: sandbox (semilla + localStorage) y Supabase (todo en la base, nada en el navegador)
    semilla.js       datos demo (UUIDs legibles: prefijo por tabla)
    consultas.js     lecturas derivadas puras: calcAlertas, compraActiva, datosPyL, estadoInstructor, conflictosDe…
    api.js           mutaciones de negocio (crearClases, preRegistrar, marcar, liberarLugar…) → { ok, mensaje | error }
    archivos.js      fotos y permisos médicos: sandbox = data URL en *_path; Etapa 7 = Storage privado
    origenes.js      por dónde llegó cada alumna: la lista, fuente única del selector y del reporte
    acceso-local.json  usuarios de desarrollo
  services/supabase.js   cliente Supabase (se usará en el adaptador de la Etapa 5)
  ui/                Medalla (insignia ganada o por ganar), Ranking (la tabla que ven igual el estudio y la alumna), Banderas (lo que hay que saber de alguien sin abrir su ficha), ModalInvitar (invitar a cualquiera: admin, instructor o alumna), Modal, Toast, Avatar, CampoFoto, CardsEstudio (avisos, políticas, hero), NavMeses, Credencial (QR de la alumna), MapaCuerpo (zonas del bloque clínico), Icono (76 iconos de línea), Indice (índice editorial: Indice, Seccion, Stat), useAccion (ejecuta api + toast)
  vistas/
    Login.jsx (con recuperación de contraseña) · NuevaPassword.jsx (llegando del correo) · PortalAlumno.jsx (créditos, reservar con lugar, confirmar, cancelar, historial) · PortalProfesor.jsx (check-in, pase de lista con bandera de salud) · Kiosko.jsx (horario, equipo, productos)
    admin/Layout.jsx (sidebar con grupos plegables) · Inicio.jsx · Agenda.jsx (día/semana/mes/año/ocupación) · Recepcion.jsx (llegadas: escaneo de credencial y registro manual)
    admin/ModalClase.jsx (pase de lista, espera, invitados) · ModalClaseForm.jsx (alta/edición) · MapaSala.jsx · EditorAcomodo.jsx (arrastrar los lugares del área funcional)
    admin/Comunidad.jsx (rachas, ranking, costo de las faltas y los equipos que concursan)
    admin/Colores.jsx (módulo de colores: lienzo, tono de la barra lateral y acento)
    admin/Usuarios.jsx (quién entra, qué módulos ve cada quien y qué está en beta — solo el super admin)
    admin/Invitados · Profesores · CatalogoClases · Paquetes · Salas (editor de posiciones) · Avisos (+ configurador del reglamento) · Productos · Cupones (+ analítica) · Egresos · Reportes (P&L, histórico, cartera, nómina, ventas, cancelaciones) · Respaldo (reglas del estudio, exportar/importar, demo)
    admin/POS.jsx (ticket, cupón prorrateado, stock) · Pagos.jsx (pendientes, historial con corrección/eliminación)
    admin/Clientes.jsx · ModalPerfil.jsx (ficha, clínico, paquetes, historial) · ModalCliente.jsx (alta/edición, 3 tablas) · ModalVenta.jsx (cupones) · ModalesCompra.jsx (cobro, editar compra/pagos, datos de alta)
supabase/
  01-schema.sql      esquema normalizado Fase 3: 30 tablas, UUIDs, FKs
  02-rls.sql         66 políticas por rol, 8 helpers security definer, 2 disparadores y 2 vistas
  03-salas.sql       las dos áreas del estudio y sus posiciones
  04-pruebas-rls.sql pruebas de la RLS por rol: siembra, 37 comprobaciones, limpieza
  07-invitaciones.sql  el correo del instructor y la bitácora de invitaciones (correr después del 05)
  08-concurrencia.sql  el candado para que dos alumnas no tomen el mismo lugar (Etapa 5)
  10-acomodos.sql      los acomodos del área funcional, y dónde vive cuánta gente cabe (después del 08)
  11-bloqueos.sql      las camas fuera de servicio por mantenimiento o falla (después del 10)
  12-comunidad.sql     la vista del ranking que sí se puede ver, y los equipos que concursan (después del 11)
  13-captacion.sql     por dónde llegó cada quien, qué clase de plan es y la clase de prueba (después del 12)
  14-vistas.sql        el nombre corto del ranking, sin el espacio de más (después del 13)
  15-planes.sql        las reglas de un plan: anticipación, topes, horario, cancelación e inicio (después del 14)
  functions/invitar/   Edge Function que crea la cuenta y devuelve el enlace; la llave secreta vive ahí y no sale
  05-auth.sql        Etapa 4: el rol `kiosko`, `perfiles.nombre`, el perfil que nace al invitar y los 21 módulos (la parte 1 corre sola)
  06-cuentas.sql     asigna los perfiles de los cuatro admins y del kiosko, por correo, después de crear las cuentas en el panel
  verificar-esquema.sql  cuenta lo que quedó en la base y dice qué falta o qué sobra
  correr-10-13.sql    los cuatro pendientes de un solo pegado, con la comprobación al final
  verificar-pendientes.sql  del 07 al 13 más la Etapa 4, en 24 renglones con veredicto OK o FALTA. Solo lee el catálogo, así que no truena aunque no exista nada; existe porque el SQL Editor solo enseña el resultado del ÚLTIMO select y un archivo con tres comprobaciones adentro esconde dos
pruebas/
  contraste-temas.mjs  `npm run prueba:temas`: falla si algún tema de color baja del contraste objetivo
  qr.mjs               `npm run prueba:qr`: estructura y huella del generador de QR
  invitaciones.mjs     `npm run prueba:invitaciones`: los formatos de teléfono que la gente dicta de verdad
  comunidad.mjs        `npm run prueba:comunidad`: la racha, el ranking, las banderas, los equipos y la conversión
  vistas.mjs           `npm run prueba:vistas`: lee los `create view` del SQL y falla si la derivación del sandbox se separa
  planes.mjs           `npm run prueba:planes`: las reglas de un plan, empezando por que sin reglas nada cambia
  llaves.mjs           `npm run prueba:llaves`: las llaves primarias del adaptador contra el esquema real
  columnas.mjs         `npm run prueba:columnas`: que lo que api.js escribe exista como columna
docs/
  PLAN-FASE3.md      plan por etapas, arquitectura destino, decisiones abiertas
  PENDIENTES.md      lista viva de pendientes (backend, diseño, decisiones de negocio, higiene) — revisar al iniciar sesión
  SETUP.md           infraestructura (GitHub, Netlify, variables)
  GUIA-SQL.md        qué correr en Supabase y en qué orden, con lo que debe decir cada archivo
  manual/            los tres PDF para los socios (manual de uso, cargar el estudio, lo nuevo), su fuente HTML con la paleta del manual de marca y sus capturas; cómo se regeneran, en `manual/LEEME.md`
  gobernanza/        método `Code/Blueprint a SO`: 00-blueprint (Lectura B: Claude Code operando la Fase 3), 01-auditoria (READY WITH CONDITIONS), 02-test-pack, diagrama-proceso.mmd y diagrama-estados.mmd, y los siguientes entregables 03–08
PRODUCT.md / DESIGN.md   contexto de producto y sistema visual para Impeccable
docs/IDENTIDAD NEXO.pdf   manual de marca vigente (20-nov-2026): paleta de seis tonos y Cormorant
referencia/
  nexo-pilates.html  app Fase 2 completa (3,344 líneas): fuente de verdad de UI y lógica a portar
  schema-fase2.sql   la tabla `estado` jsonb que se reemplaza
public/              logo.svg · logo-blanco.svg (barra lateral) · isotipo.svg (favicon) · isotipo-blanco.svg — SVG recortados del manual de marca
```

**La difusión no vive aquí.** Las piezas de Instagram, Facebook, WhatsApp y kiosko,
los reels de caricatura y los textos de las experiencias están en
`Code/Nexo Marketing/`, carpeta hermana de esta y proyecto aparte: se nombra
`<estudio> <área>` para que diga de dónde es aunque se copie fuera. No es un
repositorio y **no está respaldada en GitHub**; existe solo en el disco.

Lleva su propia copia de `logo.svg` y `logo-blanco.svg` en `marca/`, para no
depender de `public/` de este repo. **Si el manual de marca cambia, hay que
actualizar los logotipos en los dos lados.**

---

## Dominio (heredado de Fase 2, ver `referencia/nexo-pilates.html`)

Colecciones del estado global `db`: `clientes`, `profesores`, `clases` (con `reservas[]` y `listaEspera[]`), `compras` (con `pagos[]`), `catalogo` (paquetes), `productos`, `ventas`, `egresos`, `cupones`, `cuponUsos`, `salas`, `invitados`, `noticias`, `categorias`, `tiposClase`, `config`, `seq`. Ids correlativos en cliente; `clases.instructor` referencia al profesor por nombre. En Fase 3 todo esto pasa a las 30 tablas de `supabase/01-schema.sql` con UUIDs y FKs.

Roles Fase 2: `admin` (PIN), `alumno` (`vPortal`), `profesor` (`vPortalProfe`), `modoCliente` (kiosko). Roles Fase 3: `admin`, `instructor`, `alumno` y `kiosko` (enum `rol_usuario`, tabla `perfiles` uid → rol). El kiosko es un rol propio desde el 13-dic-2026: la tableta del mostrador no entra como admin, porque está a la vista de cualquiera y lo que puede hacer lo decide Postgres, no un menú escondido.

`calcAlertas()` calcula no-shows, reincidentes, asistencias por marcar, paquetes por vencer, pagos pendientes y clases sin check-in de instructor; en Fase 2 solo se pintan en pantalla. Fase 3 las manda por correo (Etapa 8).

La app captura CURP, RFC, tipo de sangre, alergias, lesiones, operaciones y permisos médicos: **datos personales sensibles bajo la LFPDPPP**. El bloque clínico va en `clientes_clinico` con política propia; el instructor solo ve `clientes_alerta_salud`.

---

## Fase 3 — etapas (detalle en `docs/PLAN-FASE3.md`)

**Por qué existen estas etapas** (Eneas, 13-dic-2026): la misma persona —una alumna o
quien atiende el mostrador— tiene que poder entrar desde la computadora de su casa, la
de su trabajo, su celular y su tableta y encontrar **lo mismo**. Por eso *nada* se guarda
en el navegador: todo vive en la base. El `localStorage` del sandbox es un andamio para
desarrollar sin backend, **no** un modo de operación: mientras la app corra así, cada
navegador es un estudio aparte y no hay prueba posible entre varias personas.

1. Andamio Vite + variables de entorno + modo sandbox — **hecha (20-sep-2026)**: capa de datos local, sesión, Inicio, Agenda y modal de clase portados
2. Esquema (`01-schema.sql`) en Supabase — **hecha (13-dic-2026)**: 30 tablas, 3 enums, 37 llaves foráneas, 57 índices, los 2 buckets privados y las 2 áreas, verificadas leyendo la base de vuelta con `verificar-esquema.sql`
3. RLS (`02-rls.sql`) **validada con pruebas** por rol, no a ojo — **hecha (13-dic-2026)**, 37 de 37 en OK: las pruebas son
   `04-pruebas-rls.sql`, que entra como anónimo, alumna, instructor y admin y comprueba
   37 cosas. **Sin columnas recortadas con `grant`**: en Supabase todos entran como
   `authenticated`, así que un recorte por columna le pega igual al admin. Lo que un rol
   no debe ver se le quita por fila, y lo que sí necesita de una tabla que no le toca se
   le da por vista (`alumnos_de_mis_clases`, `profesores_publico`).
4. Supabase Auth — **la aplicación ya está lista (13-dic-2026)**; falta que Eneas corra `05-auth.sql` y `06-cuentas.sql` y cree las cinco cuentas. Admin/instructores por invitación; a las alumnas las invita recepción (nadie se registra solo, decisión de Eneas). **Cuatro administradores** (Eneas, 13-dic-2026): Lorena, Juan Antonio, Roberto y Eneas, que entra como **super admin**. Los cuatro correos ya están, en `docs/PENDIENTES.md`; no inventar ninguno ni sustituirlos. Va junto con el **acceso por módulos**: el super admin decide qué ve cada quien, en administración y en el portal. Los módulos salen de `GRUPOS` en `src/vistas/admin/Layout.jsx`, para que la pantalla no se desfase del menú. **Apagar un renglón del menú no es seguridad**: lo que protege es la RLS y los grants por columna, así que cada módulo apagado se apaga también en las políticas y se prueba en la Etapa 3. Detalle y forma propuesta en `docs/PENDIENTES.md` → *Acceso por módulos*
5. Capa de datos — **hecha, probada y publicada (14-dic-2026)**: Eneas entró con su cuenta y el sitio publicado no guarda nada en el navegador. `src/datos/remoto.js` trae el estudio al entrar y manda las escrituras por una cola; `almacen.js` elige motor según `VITE_MODO`. Las vistas y `api.js` no cambiaron. Se prueba con `npm run prod:supabase` → `http://localhost:5190`
6. Vistas por rol — **hecha (20-sep-2026)**: las 16 vistas de administración y los 3 portales están portados conservando la UI. Los portales solo consultan lo que el RLS permitirá a su rol (alumno: lo propio + catálogo público; instructor: sus clases, nombre/teléfono/lugar/bandera de salud de sus alumnos). Ya no existe el flujo "código como contraseña" ni el cambio de contraseña en el portal: eso lo hará Supabase Auth (Etapa 4). Las "visitas" de invitados ya no son una lista aparte: son sus reservas (`reservas.invitado_id`).
7. Fotos y permisos médicos a Storage privado con URL firmada
8. Notificaciones: Edge Function + pg_cron; correo por SMTP de Google Workspace (regla Artica, no Resend)

Decisiones abiertas (la de WhatsApp quedó resuelta el 13-dic-2026: asistido); edición de perfil por instructores; plazo de retención del permiso médico; aviso de privacidad.

---

## Reglas de la capa de datos

- Las vistas leen con `useAlmacen()` + funciones de `consultas.js`; escriben **solo** vía `api.js` (nunca tocan `almacen` directamente). Así el adaptador de Supabase reemplaza `api.js`/`almacen.js` sin tocar vistas.
- Nombres de tabla y columna = los de `supabase/01-schema.sql` (snake_case). Relaciones por id (`profesor_id`, `tipo_id`), nunca por nombre.
- Los invitados se reservan con `invitado_id`; los alumnos con `cliente_id`. Las horas se guardan `HH:MM` (Postgres devolverá `HH:MM:SS`; usar `hm()` al mostrar).
- Estados de reserva: `prereg → reservada → asistio | falta | cancelada`. Reservar descuenta el crédito; **si vuelve al cancelar lo decide el plazo del estudio**, `config.min_cancela`, en minutos antes de la clase. En **0 no se devuelve nunca**, que es como nació el estudio y como se entrega: así, mientras nadie teclee un plazo, el comportamiento es el de siempre. Se teclea en *Respaldo → Reglas del estudio* —es política, no un número del código— y la regla se lee con `q.devuelveAlCancelar(t, clase)`. Recepción puede devolver **aunque el plazo haya pasado**: es una decisión explícita en la pantalla de cancelar, no automática, y queda escrita en `reservas.credito_devuelto`. El paquete ilimitado no gasta crédito al reservar, así que no hay nada que devolverle: eso lo filtra `q.creditoDevolvible(t, reserva)` y por eso ningún mensaje le promete una devolución.
- Los contadores de `compras` (`clases_total` / `clases_usadas`) son **créditos**, no clases: lo que descuenta una reserva es `tipos_clase.costo_creditos`. No se renombraron a propósito, para que con todos los tipos en 1 el comportamiento quede idéntico al de siempre. El centinela del ilimitado (`clases_total >= 999`) ignora el costo.

## Convenciones

- **Todo en español**: tablas, columnas, funciones, comentarios, UI (español de México).
- Nombres de archivo sin guiones bajos (los SQL heredados `01-schema.sql` conservan su nombre).
- **Toda función `security definer` lleva `set search_path = public`.**
- **RLS se valida con pruebas.** Un `or` de más en una política abre todo sin dar señal.
- **`force row level security` va en 28 tablas, no en 30.** `enable` sujeta a todos los que entran por la aplicación, que siempre son `authenticated`; `force` añade al **dueño** de la tabla, y en `perfiles` y `modulos` eso rompe lo que el dueño tiene que poder hacer: sembrar los módulos y crear el perfil al invitar a alguien —ese disparador corre sin `auth.uid()`, porque la cuenta la está creando el panel y todavía no hay sesión—. La excepción está escrita en `02-rls.sql` y en `05-auth.sql`, en los dos, para que volver a correr el primero no la deshaga en silencio.
- No editar datos directamente en Supabase; siempre desde la app.
- **Color**: el escritorio tiene seis temas, uno por tono del manual. El admin elige en *Sistema → Colores* (`src/vistas/admin/Colores.jsx`) tres cosas: el **lienzo**, el **tono de la barra lateral** —que es como se decide si la barra se ve clara u oscura— y el **acento**. Las dos últimas tienen «automático», que es la derivación de siempre, y así se entrega. El resto se deriva en `src/datos/tema.js` con el contraste calculado; se guarda en `config.tema`, `config.tema_barra` y `config.tema_acento`, y vale para toda la app. Nunca escribir un color a mano en un JSX **ni en el CSS de la barra lateral**: la barra tiene sus propios tokens (`--barra-txt`, `--barra-marca`, `--barra-activo`…) justamente porque puede ser clara. Correr `npm run prueba:temas` al tocar la paleta o la derivación: barre las 84 combinaciones, no solo los seis lienzos.
- **Credencial y llegada**: cada alumna tiene `clientes.qr_token`, que es lo que lleva el QR (no el `codigo`, que es corto y adivinable). Recepción escanea en *Personas → Recepción* y la llegada queda en `reservas.llegada_ts` + `llegada_via` (`qr` | `codigo` | `manual`). El escaneo vive en `src/lectorqr.js` y tiene dos motores: `BarcodeDetector` donde existe (Chrome y Edge) y `jsqr` donde no (Safari y Firefox). `jsqr` es la **única dependencia de interfaz** del repo y entra con `import()` dinámico para que quede en su propio trozo: solo lo descarga recepción al encender la cámara. Si la cámara no se puede usar, la pantalla lo dice y la llegada se registra por código o desde la lista. El generador de QR es propio (`src/qr.js`), sin dependencias: al tocarlo hay que correr `npm run prueba:qr` y, si se cambia la codificación, volver a verificar con un lector real. El alta de una alumna abre su perfil directo en *Credencial*, y `guardarCredencial()` la entrega como imagen: dibuja la tarjeta en un lienzo con los tokens del tema vigente y en celular abre la hoja de compartir —el camino hasta `share()` es síncrono a propósito, porque iOS solo la permite dentro del gesto del usuario—. **La credencial en la wallet del teléfono quedó diferida por costo**; los requisitos están en `docs/PENDIENTES.md`.
- **Mapa del cuerpo**: las lesiones, dolores y cirugías se marcan sobre una figura en *Alta/edición → Historia clínica* y se leen en la ficha del alumno. Cada marca es una fila de `clientes_zonas` (zona + lado + tipo + nota + desde), con la **misma política RLS que el expediente**: el instructor no entra, se queda con la bandera de `clientes_alerta_salud`. **Izquierda y derecha son las del cuerpo de la alumna, no las del dibujo**: de frente, su lado derecho se ve a la izquierda de la pantalla. Los campos de texto `lesiones` y `operaciones` **se quedan**: el mapa dice dónde, el texto dice cuándo y cómo.
- **El acomodo del área funcional** (Eneas, 14-dic-2026): *«puede ser que tengamos una sesión de baile y puedan entrar 8 parejas… entonces esa parte funcional quiero que sea variable»*. Las dos áreas **no se tratan igual, y la diferencia es física**: las camas del reformer están atornilladas al piso, así que ese plano es un hecho y la app solo lo muestra; el área funcional no tiene nada fijo, y lo que cabe depende de la clase —de pie caben muchas más personas que tapetes caben en el suelo—. Los acomodos son una tabla (`acomodos`) y se arrastran en *Estudio → Áreas del estudio* (`EditorAcomodo.jsx`, eventos de puntero para que sirva con el dedo en la tableta, rejilla de 5 cm). Los lugares **se renumeran al guardar** (la alumna ve «lugar 7», y con saltos no encuentra el suyo) y no se borra un acomodo que una clase o un tipo de clase esté usando.
- **Dónde vive «cuánta gente cabe»** (Eneas, 14-dic-2026, al revisar lo anterior): *«ya cuando hago la agenda ya pongo el catálogo de clases y ya viene con la gente que cabe»*. El dato **baja al catálogo**: `tipos_clase.acomodo_id` dice cuántos caben en una clase de ese tipo, y `categorias.sala_id` en qué área se da. El cupo estaba en `categorias.cupo`, un nivel más arriba de donde se decide: el estudio no piensa en categorías, piensa en clases —«Mat caben 10, Tabata 12, baile 9 parejas»—, que son subcategorías. Es el mismo criterio por el que `costo_creditos` vive ahí. La agenda **hereda** las tres cosas al elegir la categoría y el tipo, y `clases.acomodo_id` se queda para **la excepción de un día**, no para la regla. Sin `sala_id` el catálogo llegó a ofrecer un acomodo de baile a una clase de reformer, donde las camas no se mueven. Todo **nulo = el comportamiento de antes**: el cupo de la categoría, las posiciones del área.
- **Los lugares son personas, y las camas son camas** (Eneas, 14-dic-2026): *«como son personas… ponme figuritas como tipo humanas, como esos modelos de madera que son flexibles»*. En el **área funcional** va `src/ui/Maniqui.jsx`, el modelo articulado de dibujo, de pie: ahí el lugar es un hueco donde alguien se para. En el **reformer** va `src/ui/Cama.jsx`, el aparato visto desde arriba —marco, rieles, carro, resortes y barra de pies— y, cuando alguien la aparta, el maniquí **acostado** encima con la cabeza en las hombreras, que es como se usa de verdad. Se eligió entre cuatro mockups (`docs/mockups/camas.png`), dibujados también a tamaño real, que es donde se vio que la figura estaba girada al revés y se salía del carro. Las dos se pintan con `currentColor`, así que **toman el color del estado del lugar** y siguen a los seis temas sin un color escrito en el componente; la cama del otro lado del pasillo **se voltea sola** con `espejo`.
- **El nombre va debajo de la cama, no encima** (Eneas, 14-dic-2026): *«el nombre no lo pongas sobre la imagen porque no se ve bien»*. Sobre el dibujo del aparato el texto compite con los rieles y los resortes. El rótulo (`.cama-pie`) vive **fuera** de la caja de color, en los 38 cm de piso que hay entre una cama y la siguiente —unos 15 px a la escala del plano—, y por eso la celda del lugar mide el alto físico de la cama **más** el del rótulo. En el área funcional no aplica: ahí el lugar es cuadrado y el nombre cabe debajo del maniquí, dentro.
- **Apartado no es alarma, descompuesto sí** (Eneas, 14-dic-2026): *«ponerle color rojo cuando está ocupado es visualmente como alerta… búscame un color que parezca que está ocupado y que sea armónico a la aplicación»*. Un lugar apartado se pintaba de rojo, el mismo tono de los errores y los pagos vencidos, cuando que una alumna aparte su lugar es **la operación normal del estudio**. Ahora es `--ocupado` / `--ocupado-bg`, el sexto par semántico y el único que sale de la paleta del manual: Madera Miel oscurecido de #AA794D a #8C5F33 hasta que contrasta. Vive en `SEMANTICOS` de `src/datos/tema.js`, así que lo barren las 84 combinaciones de `npm run prueba:temas`. El rojo queda para lo que sí es un problema.
- **Camas fuera de servicio** (Eneas, 14-dic-2026): *«deberíamos de tener en la parte de las máquinas de reformer bloqueo de camas como un concepto, por mantenimiento o por alguna falla»*. No existía: lo único que había era bajar a mano la capacidad de la clase, **un número sin memoria** que no dice qué cama, ni por qué, ni desde cuándo, y que al día siguiente nadie se acuerda de volver a subir. Ahora es la tabla `lugares_bloqueados` (`supabase/11-bloqueos.sql`), con `liberado_en` nulo = sigue fuera de servicio, **fecha y no `boolean`** por lo mismo que `egresos.pagado_en`: «ya se arregló» lleva pegado un «¿cuándo?», y con eso se sabe cuánto estuvo caído un aparato. Se saca y se regresa **tocando el lugar en el plano** de *Estudio → Áreas del estudio*, que es donde uno está mirando cuando se entera. Mientras esté caído **nadie puede apartarlo**: ni recepción, ni el portal, ni el reparto automático de la lista de espera (`q.primerLugarLibre`). Bloquear **no cancela** las reservas que ya estaban ahí —a quién mover es decisión del estudio—, pero el aviso dice cuántas son y el plano **no esconde el nombre** de quien se quedó en la cama rota, que es justo a quien hay que mover. El bloqueo es del **área y el número**, exacto en el reformer porque las camas no se mueven; en el funcional los acomodos renumeran al guardar, y la pantalla lo advierte.
- **La racha no se rompe a media semana** (14-dic-2026). La gamificación la pidió Eneas por su cuenta, antes de que se la enseñaran en ninguna demo: *«generar ahí como comunidades, que puedan estar concursando entre ellos»*. La racha cuenta **semanas seguidas viniendo al menos una vez**, de lunes a domingo —una clase por semana y no dos: quien viene cada martes religiosamente nunca tendría racha con el otro criterio, y esa es justo la constancia que se premia—. Quien todavía no viene esta semana **no ha faltado, le falta venir**: romperle el contador el lunes lo castigaría por algo que aún puede hacer, y eso vuelve inútil el contador. Va con prueba (`npm run prueba:comunidad`) porque es fácil escribirlo mal y la pantalla se vería igual de bien. La racha, el ranking y las insignias **se derivan** de `reservas`, no se guardan; lo único que toca la base son los equipos.
- **Los nombres se ven, y eso es backend** (Eneas, 14-dic-2026): las alumnas y los alumnos se encuentran entre sí en el ranking, no solo su propia posición. **No es un detalle de pantalla**: la RLS deja que una alumna lea solo su propia fila de `clientes`, así que contra Postgres el ranking saldría con un renglón. La salida es la misma de `profesores_publico`: la vista `ranking_publico` de `12-comunidad.sql`, con nombre, foto y la cuenta, y nada más. **La racha queda fuera de la vista** a propósito: dice a qué ritmo viene alguien y es más de lo que otra alumna necesita saber. Los empates comparten posición —dos de 12 clases son las dos primeras y la siguiente es la tercera—, porque lo contrario inventa una diferencia que no existe.
- **Salir en el ranking es opcional, y por eso se pregunta antes** (Eneas, 14-dic-2026): *«lo de gamificación debe de ser opcional si un alumno o alumna quiere participar»* y *«la mezcla de las tres opciones… sirve para dar cumplimiento de la ley de protección de datos»*. Que otra alumna vea tu nombre es tratamiento de un dato personal, así que el consentimiento es **previo** —la tarjeta sale en el portal antes de que aparezcas—, **informado** —cada opción dice con el nombre de quien mira exactamente qué van a ver— y **revocable** —se cambia desde el mismo lugar, cuando quiera—. `clientes.ranking_consentimiento` nulo = **no ha decidido = no aparece**, que es **lo contrario de la convención del proyecto** (en `perfiles_modulos` la ausencia de fila significa «sí se ve»): la diferencia es a propósito, porque el silencio de alguien no es un permiso. `..._ts` es la constancia, y demostrar que se pidió es obligación del estudio. Las tres respuestas están en `q.MODOS_RANKING`; la de en medio, «solo mi nombre de pila», es la que evita que esto mate al módulo: sigues concursando y sumando para tu equipo, nada más que nadie te identifica. **Quien no ha decidido tampoco ve a las demás**: pedir el nombre de otras sin dar el tuyo no es parejo, y así la pregunta es una decisión y no un trámite que se salta. El recorte del nombre y el ocultamiento de la foto se hacen **en la vista `ranking_publico`, no en el JSX**: si la vista entregara el nombre entero y la pantalla lo cortara, el apellido estaría viajando al navegador de otra persona. **El estudio ve su ranking completo** —es el responsable del tratamiento y lo necesita para operar—; lo que se consiente es que te vean *las demás*, y por eso `rankingComunidad(t, desde, publico)` lleva ese tercer parámetro. La pantalla del admin dice cuántas ya decidieron, **sin un botón para decidir por ellas**: un consentimiento que otro da por ti no es consentimiento, y tenerlo a la mano invita a usarlo.
- **Un equipo es un concurso con fechas, no una etiqueta** (14-dic-2026): por eso `equipos` + `equipo_miembros` y no una columna en `clientes`. El marcador cuenta **por persona**: sumando las clases a secas, un equipo de ocho siempre le gana a uno de cinco y el concurso lo decidiría el tamaño, no la constancia. Y solo cuenta lo que pasó **dentro** de las fechas: lo anterior a entrar no es del equipo —esa es la diferencia entre un marcador y una suma—. Nadie en dos equipos abiertos a la vez, regla que vive en `api.js` y en un disparador, para que valga aunque alguien escriba por fuera. Cerrar un equipo **no borra nada**: congela el marcador.
- **Lo que recepción ve sin abrir la ficha** (14-dic-2026): las banderas de `q.banderasDe()`, pintadas por `src/ui/Banderas.jsx`, el mismo componente en las tres pantallas —si cada una decidiera qué enseñar, acabarían diciendo cosas distintas de la misma persona—. Dos evitan un problema que hoy se descubre tarde: **sin paquete** —reservó y su paquete venció, así que la clase no está pagada— y **doble reserva** —apartada dos veces a la misma hora, casi siempre un error de captura que deja un lugar muerto—. `soloSalud` es para el instructor: ve la de salud y nada más, **el mismo límite que le pone la RLS**, no uno más laxo. La bandera de salud **lleva la nota escrita en el renglón** (`detalle`), no solo en el título emergente: en la tableta del mostrador nadie puede pasar el ratón por encima. Las tres pantallas son *Personas → Recepción*, el pase de lista de `ModalClase.jsx` y el portal del instructor.
- **Convertir no se guarda, se deriva** (14-dic-2026): una clase de prueba convirtió si después de ella hay una compra que no es prueba. Guardarlo obligaría a acordarse de ponerlo, y el día que a alguien se le olvide el número miente. Que una compra sea de prueba **también se deriva**, del `paquetes.tipo`, por lo mismo. El **centinela 999 manda sobre `tipo`**: marcar un paquete de 10 clases como «ilimitado» no lo vuelve ilimitado, y eso protege a quien vende. `clientes.origen` es **texto con lista sugerida en `src/datos/origenes.js`, no un enum**: abrir TikTok o un convenio corporativo tiene que ser un renglón, no una migración. Lo que decide dónde gastar es la **retención por canal**, no el conteo: un canal que trae veinte y retiene dos es peor que uno que trae cinco y retiene cuatro.
- **Las reglas de un plan** (15-dic-2026): siete pendientes del bloque B —apertura por anticipación, qué tipos de clase cubre, topes por día/semana/activas, horario valle, plazo de cancelación propio y cuándo arranca la vigencia— **no son siete cosas, son propiedades de un plan**, y por eso viven casi todas en `paquetes` y una en `paquete_tipos`. El estudio no piensa «la regla de topes», piensa «el de 8 clases deja apartar dos a la vez». **TODO NULO = EL COMPORTAMIENTO DE SIEMPRE**: es lo que permite encender esto en un estudio que ya opera sin cambiarle nada, y es la primera comprobación de `npm run prueba:planes`. Las reglas se preguntan en `q.compraActiva(t, cid, costo, clase)`, **donde se decide con qué paquete se paga**: un plan que no cubre la clase no puede pagarla, y bloquear más arriba dejaría el crédito ya descontado del paquete equivocado. **El portal bloquea y recepción avisa**, el mismo reparto que en cancelar: del lado del portal no hay nadie del estudio que pueda decidir una excepción. El motivo (`q.porQueNoAlcanza`) se enseña tal cual, porque un «no se puede» a secas acaba en una llamada a recepción. Los topes cuentan **por plan y no por persona**, o la regla de un paquete restringiría en silencio al otro. La **fecha de inicio fija manda** sobre lo que se elija al vender y las otras dos proponen: es la única que trata de todos juntos —el reto de enero empieza el día 4, y quien empiece el 9 no está en el mismo reto—. Sin filas en `paquete_tipos` = **cubre todos los tipos**, y marcarlos todos se guarda como ninguno, para que el plan no se rompa el día que nazca un tipo nuevo.
- **Créditos por tipo de clase**: cada subcategoría del catálogo cuesta los créditos de `tipos_clase.costo_creditos` (default 1). **Es configuración del estudio, no un número del código**: se teclea en el campo `cr` de cada subcategoría en *Catálogo de clases*, y la semilla deja todo en 1. Nunca cargar los costos reales desde `semilla.js` ni desde un script. Mientras **todos** valgan 1, la app habla de «clases» y se comporta como antes; en cuanto uno cuesta distinto, habla de «créditos». Ese interruptor se **deriva**, no se guarda: `q.usaCreditos(t)`, y la palabra sale de `q.unidad(t, n)` / `q.Unidad(t, n)` — nunca escribir «clases» o «créditos» a mano en un JSX que muestre contadores. **Una clase se paga de un solo paquete**: los créditos de dos paquetes no se suman para pagar una reserva (`q.compraActiva(t, id, costo)` pide uno que alcance solo), y por eso `creditosDe()` devuelve `porPaquete` además de `restantes`. Reservar descuenta el costo, borrar la clase lo devuelve con tope en 0, y cambiar el tipo de una clase con reservas ajusta la diferencia.
- **Distintivo «beta»** (regla de Eneas, 13-dic-2026, al abrir las pruebas integrales con los socios): **todo lo nuevo que entre a la app va marcado** con el recuadro de `src/ui/Beta.jsx`, para que quien la pruebe sepa de un vistazo qué es reciente. `Indice`, `Seccion` y `Stat` aceptan `beta` —`<Seccion n={3} beta>`—, así que marcar un bloque cuesta una palabra; suelto se usa `<div className="beta-fila"><Beta /></div>` encima de lo que se marca. Es **recuadro, no píldora**: los `.chip` dicen cómo va algo, el beta dice desde cuándo existe. El color sale de `--ambar` sobre `--ambar-bg`, par ya comprobado por `npm run prueba:temas`; nunca escribirlo a mano. **Se quita cuando Eneas lo diga**, no solo: «nuevo» es respecto de lo que los socios ya vieron, y eso la app no lo sabe. **Para un módulo entero, «beta» es un dato, no una decoración del código** (Eneas, 13-dic-2026): vive en `modulos.en_beta` y lo enciende el super admin desde la gestión de roles, sin despliegue. Y cambia quién lo ve: un módulo normal lo ven todos salvo a quien se le quite; **uno en beta no lo ve nadie salvo a quien Eneas se lo dé**. Las dos reglas son opuestas a propósito y están explicadas en `supabase/01-schema.sql`, encima de `perfiles_modulos`.
- **Egreso causado contra egreso pagado** (Eneas, 13-dic-2026, al decidir no ligar la app al banco): `egresos.fecha` es cuándo se causó el gasto y `egresos.pagado_en` cuándo se pagó de verdad; **nulo = todavía no se paga**. Es fecha y no `boolean` porque «ya se pagó» siempre lleva pegado un «¿cuándo?». Se palomea en *Egresos* y, para la nómina, en *Reportes → Pago al personal*: registrar el gasto y pagarlo son **dos pasos distintos a propósito**, y entre uno y otro está lo que se le debe al instructor. El P&L muestra las dos columnas, *estimado* y *pagado*, con `q.datosPyL()` devolviendo `totPag`, `porPagar` y `utilidadPag`. Los **ingresos no llevan ese par**: ya son dinero cobrado, porque salen de `pagos` y de `ventas`, así que la utilidad con egresos pagados es flujo de verdad y no una mezcla de criterios.
- **El reglamento se arma, no se escribe** (Eneas, 13-dic-2026): *«¿se puede crear una especie de configurador de políticas?»*. El texto que lee la alumna sale de las reglas que la app ya obedece —`config.min_cancela`, `config.min_confirma`, `config.max_clases_invitado`, `tipos_clase.costo_creditos`, la vigencia de los paquetes—, uno por renglón, en `RENGLONES` de `src/datos/consultas.js`. Antes era un párrafo a mano y se desfasaba al primer cambio de plazo: la pantalla de cancelar decía una cosa y el reglamento otra. **Lo que se guarda son decisiones, no el texto armado** (tabla `politicas`): si se guardara el texto, volvería a poder contradecir a la app. Un renglón derivado **sin fila se muestra** —ausencia = visible, como en `perfiles_modulos` para un módulo normal— y se escribe una fila solo para ocultarlo; los renglones **propios** del estudio (calcetas, vestimenta) llevan su texto y van después de los derivados, en el orden que fije el admin. Un derivado que **hoy no es verdad no se puede mostrar**: el de créditos aparece solo si algún tipo cuesta distinto de 1, el del ilimitado solo si el catálogo lo vende. Se configura en *Estudio → Avisos* y `config.politicas_manual` devuelve el párrafo libre de siempre, que nunca se borra. El **aviso de privacidad no va ahí**: es texto legal, con fecha y constancia de aceptación, y sigue pendiente.
- **Quién ve qué** (Eneas, 13-dic-2026): el super admin reparte los módulos en *Sistema → Usuarios y accesos*. Los 21 módulos viven en `src/datos/modulos.js`, **fuente única**: de ahí salen la barra lateral y la tabla `modulos`, para que la pantalla de accesos no ofrezca un renglón que no existe ni olvide uno nuevo. Las dos reglas son **opuestas a propósito**: un módulo normal lo ve todo el mundo salvo a quien se le quite (ausencia de fila en `perfiles_modulos` = visible) y uno en **beta** no lo ve nadie salvo a quien se le dé. El reparto **no se reparte**: `usuarios` es del super admin y no aparece en la lista, porque quien lo tuviera podría quitárselo a los demás. Se lee con `q.puedeVer(t, sesion, clave)` y se escribe con `api.verModulo` / `api.editarModulo` / `api.moduloBeta`; cuando el estado pedido coincide con el de la ausencia, **se borra la fila** en vez de escribirla. **Esconder un renglón no es seguridad**: quita el botón, no el dato. Lo que protege es la RLS, y cada módulo apagado se apaga también en las políticas.
- **Usuarios de desarrollo**: `src/datos/acceso-local.json` tiene cinco, y **dos son administradores a propósito** —uno super (`admin@nexo.local`) y otro no (`lorena@nexo.local`)—, porque el reparto de módulos no se puede probar con uno solo. Cada uno lleva `perfil_id`, el mismo uuid que siembra `semilla.js` en `perfiles`. El quinto es el kiosko. En producción los reemplaza Supabase Auth.
- **Invitar a alguien** (Eneas, 13-dic-2026): *«me gustaría poder mandar el invite a su cuenta de WhatsApp… para cualquier usuario nuevo, ya sea admin, instructor o alumno»*. Un solo modal (`src/ui/ModalInvitar.jsx`) para los tres, abierto desde la ficha de la persona para que el correo y el teléfono salgan de ahí y no de la memoria. **El envío es asistido**: la app arma el mensaje y abre WhatsApp con el número puesto; quien está en recepción aprieta enviar desde el teléfono del estudio. Sin cuenta de Meta Business, sin plantillas que aprobar y sin costo por mensaje; el día que se quiera automático, lo único que cambia es quién aprieta enviar. **El correo es obligatorio** aunque el mensaje salga por WhatsApp: es con lo que Supabase identifica la cuenta. **El enlace es la llave de la cuenta**, así que no se guarda en ninguna tabla, se enseña el número antes de mandar y caduca en 24 horas; `telWhatsapp()` devuelve null en vez de adivinar, porque un dígito mal puesto no da error, se la entrega a un desconocido. Quién puede invitar lo decide la Edge Function `invitar`, no el botón: comprueba el token de quien llama y solo el super admin puede crear otro administrador.
- **Costo de productos**: `productos.costo` es el **promedio ponderado de lo comprado**, que la app recalcula en cada entrada de `compras_producto`; nunca se teclea si el producto ya tiene entradas (`guardarProducto` ignora el campo en ese caso). Sin entradas conserva el costo capturado a mano, para no romper el catálogo que ya existía. El promedio se saca sobre **todas** las entradas, no sobre lo que queda en existencia: así borrar una entrada devuelve el costo exacto de antes. **Comprar mercancía no es un egreso**: cambia dinero por inventario, y el gasto nace al vender, donde ya está como costo de lo vendido (`ventas.costo_total`); meterlo también en `egresos` contaría el mismo dinero dos veces. Por eso vive en su propia tabla y el P&L lo muestra aparte, fuera de la utilidad, como salida de caja con su `pagado_en`.
- Diseño minimalista. La identidad vigente es el manual `docs/IDENTIDAD NEXO.pdf` (20-nov-2026): Alabastro #FAF5EF, Blush Ballet #E8C1C5, Luz Champagne #F8D1AA, Madera Miel #AA794D, Ciruela Cacao #3B1C24 y Ónix Mate #241F20, con Cormorant para display y Montserrat para cuerpo. Todo el color entra por los tokens de `src/estilos.css`; el detalle y las excepciones están en `DESIGN.md`.
