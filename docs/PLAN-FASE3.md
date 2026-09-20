# Nexo Pilates — Plan de Fase 3

**Fecha:** 1 de septiembre de 2026
**Estado de la base:** demo (sin datos reales de clientes) → podemos rehacer el esquema sin migración
**Alcance acordado:** seguridad completa + notificaciones automáticas
**Entorno de trabajo:** Claude Code (este proyecto queda como handoff)

---

## 1. Por qué Fase 3 es corrección, no mejora

La Fase 2 metió todo el estudio en **una sola fila jsonb** (`estado.id='nexo'`). Funcionó para sincronizar dispositivos, pero tiene tres consecuencias que hoy están vivas en producción:

**El portal del alumno descarga la base completa.** `render()` llama a `guardar()` también en `vPortal()`, así que el navegador de cada alumno baja y vuelve a subir el jsonb entero: CURP, RFC, alergias, lesiones, operaciones y permisos médicos de **todos** los clientes, más `pago_monto` de cada instructor y todos tus egresos. No hace falta hackear nada — está en la memoria de la pestaña.

**La anon key es pública y todopoderosa.** Viaja en el HTML publicado y, peor, embebida en base64 dentro de los enlaces `#sb=` que `enlaceConectado()` genera y tú mandas por correo. Las políticas actuales (`using (true)`) le permiten leer y sobrescribir el estudio.

**La sesión no está firmada.** `localStorage.nexoSesion = '{"tipo":"admin"}'` en la consola da acceso total. El PIN vive en texto plano en `db.config.adminPin`, y las contraseñas de alumnos usan FNV-1a de 32 bits — un hash no criptográfico de 4 bytes, reversible por fuerza bruta en segundos.

Los datos clínicos y fiscales que captura la app son **datos personales sensibles** bajo la LFPDPPP. Esto no se arregla con un parche en el frontend: RLS opera por fila, y mientras todo sea un documento monolítico ninguna política puede darle a un alumno solo lo suyo. **Normalizar es el trabajo.**

---

## 2. Arquitectura destino

```
                    ┌──────────────────────────┐
   Navegador        │  App (Vite, JS modular)  │
   (no confiable)   │  anon key + JWT de sesión│
                    └────────────┬─────────────┘
                                 │ RLS decide cada fila
                    ┌────────────▼─────────────┐
                    │   Supabase Postgres      │
                    │   23 tablas normalizadas │
                    │   perfiles: uid → rol    │
                    └────────────┬─────────────┘
                                 │ service_role (salta RLS)
                    ┌────────────▼─────────────┐
                    │  Edge Function + pg_cron │
                    │  correos de alertas      │
                    └──────────────────────────┘
```

El cambio conceptual: **el navegador deja de ser la autoridad**. Hoy el `if` de `render()` decide qué ve cada quien; en Fase 3 lo decide Postgres, y el frontend solo dibuja lo que le llegó.

### Los tres roles

| Rol | Ve | No ve |
|---|---|---|
| **admin** | Todo | — |
| **instructor** | Sus clases, lista de asistencia con nombre y teléfono, bandera de restricción física | CURP, RFC, historial clínico, nómina (ni la propia de otros), egresos, ventas |
| **alumno** | Su ficha, sus reservas, sus compras y pagos, avisos, catálogo de clases | Cualquier dato de otro alumno, finanzas del negocio, nómina |

El bloque clínico va a **tabla aparte** (`clientes_clinico`) con política propia. El instructor que necesita saber "cuidado con la columna de esta alumna" lo obtiene de `clientes_alerta_salud` — una bandera con nota breve, sin diagnóstico. Separar la necesidad operativa del dato sensible es lo que permite dar acceso sin exponer el expediente.

Refuerzo adicional: además de las políticas de fila, hay `GRANT` a nivel de **columna** sobre `clientes` y `profesores`. Aunque una política dejara pasar la fila, `curp`, `rfc` y `pago_monto` no son seleccionables por el rol `authenticated`.

---

## 3. Etapas de ejecución

Ocho etapas, en orden. Cada una termina en un commit que deja la app funcionando.

### Etapa 1 — Andamio (½ día)
Vite + estructura de carpetas. Sacar el logo base64 (120 KB, un tercio del archivo) a `/public/logo.jpeg`. Variables de entorno para URL y anon key: se acabó el `SB_FIJO` hardcodeado y los enlaces `#sb=`.

### Etapa 2 — Esquema (½ día)
Correr `01-schema.sql` en un proyecto Supabase nuevo. Verificar FKs y índices. Script de datos semilla para desarrollo.

### Etapa 3 — RLS (1 día)
Correr `02-rls.sql`. **Esta etapa se valida con pruebas, no a ojo.** Crear tres usuarios de prueba (uno por rol) y una suite que confirme, para cada tabla, que cada rol puede exactamente lo que debe y nada más. La prueba clave: conectado como alumno, `select * from clientes` devuelve **una fila** y `select * from clientes_clinico` de otro alumno devuelve **cero**.

### Etapa 4 — Auth real (1–2 días)
Reemplazar `loginAdmin`, `loginAlumno`, `hashPass`, `setSesion` y `logout` por Supabase Auth.

- **Admin e instructores:** email + contraseña, creados por invitación desde el panel.
- **Alumnos:** email + contraseña con verificación por correo. El código de 4 dígitos deja de ser credencial y vuelve a ser lo que siempre debió ser: un identificador para recepción.
- **Alta:** `registrarCuenta()` hoy permite auto-alta pública sin verificación de nadie. Pasa a un flujo donde recepción da de alta al cliente y el sistema manda invitación al correo capturado.
- **Vinculación:** al aceptar la invitación, un trigger crea la fila en `perfiles` con `rol='alumno'` y su `cliente_id`.
- **Recuperación de contraseña:** la de Supabase, por correo. Hoy no existe.
- **Retirar:** `enlaceConectado()` y todo el mecanismo `#sb=`.

Migración de credenciales: como la base es demo, no hay contraseñas que rescatar. Se crean usuarios nuevos.

### Etapa 5 — Capa de datos (2–3 días)
Sustituir la variable global `db` y `guardar()` por funciones por entidad (`listarClases`, `crearReserva`, `marcarAsistencia`…). Es la etapa más larga porque toca todas las vistas, pero es mecánica.

Aquí muere `fusionar()` — la función de merge con "en empate gana local" y sin tombstones, donde un borrado local podía ser resucitado por el remoto. Con tablas reales, Postgres resuelve la concurrencia. Realtime pasa a suscripciones por tabla, filtradas por RLS.

### Etapa 6 — Vistas por rol (2 días)
Partir el monolito por vista, empezando por las que menos dependen del resto: `vLogin`, `vPortal`, `vPortalProfe`, luego las 16 vistas de admin. La UI se conserva tal cual — no estamos rediseñando, estamos moviendo de dónde vienen los datos.

### Etapa 7 — Archivos a Storage (½ día)
Fotos y permisos médicos salen del jsonb (donde inflaban la fila única hasta 3 MB por permiso) y se van a buckets privados, servidos por URL firmada con expiración.

### Etapa 8 — Notificaciones (2 días)
Detalle en la sección 4.

**Estimado total: 10 a 13 días de trabajo efectivo.**

---

## 4. Notificaciones automáticas

Hoy `calcAlertas()` calcula bien las alertas pero **solo las pinta en pantalla**. No hay ningún `fetch` de salida en todo el archivo: las 11 salidas de WhatsApp son enlaces `wa.me` que abres a mano, y el alta de alumno es un `mailto:` que dice literalmente que los correos llegan en Fase 3.

### Correo — automático
**Supabase Edge Function + `pg_cron`.** Corre a una hora fija cada día, consulta con `service_role` (salta RLS), y manda por un proveedor transaccional. **Resend** es la recomendación: 3,000 correos gratis al mes, cabe de sobra para un estudio de pilates.

Cuatro disparadores, derivados de lo que `calcAlertas()` ya sabe calcular:

| Disparador | Cuándo | A quién |
|---|---|---|
| Recordatorio de clase | 24 h antes | Alumno con reserva confirmada |
| Falta registrada | Al marcar `falta` | Alumno, con las políticas de cancelación |
| Paquete por vencer | 7 días antes, o al quedar 1 clase | Alumno |
| Resumen de alertas | Diario, 8:00 am | Admin: asistencias por marcar, no-shows, pagos pendientes, clases sin instructor |

`notificaciones_log` tiene un índice único sobre `(tipo, canal, cliente_id, referencia)`. Eso es lo que evita que un cron mal configurado le mande el mismo aviso ocho veces a la misma persona.

### WhatsApp — decisión pendiente
Dos caminos, y conviene que elijas con el costo delante:

**a) Manual asistido (recomendado para arrancar).** Se conserva `wa.me` pero el panel te arma la cola del día: "5 mensajes por mandar", un clic cada uno. Costo cero, esfuerzo bajo, y sigue siendo un humano el que manda — que para un recordatorio de falta suele caer mejor.

**b) WhatsApp Business API.** Automático de verdad, vía Twilio o Meta directo. Requiere número verificado, plantillas aprobadas por Meta (tarda días) y pago por conversación. Se justifica si el volumen crece; hoy probablemente no.

Mi sugerencia: **(a) en Fase 3, evaluar (b) cuando el estudio pase de cierto volumen.** El correo automático cubre lo importante sin fricción regulatoria.

---

## 5. Frontend: modularizar, no reescribir

**Recomendación: JS vanilla modularizado con Vite. No migrar a React.**

Las 3,344 líneas de UI funcionan y están probadas en producción. Reescribirlas a un framework agrega semanas y riesgo de regresión sin resolver el problema real, que es de datos y permisos. Vite da módulos, imports y build sin obligar a cambiar el paradigma.

```
src/
  main.js            arranque y router
  supabase.js        cliente único
  auth.js            login, sesión, guardas por rol
  data/              una función por entidad (clientes, clases, reservas…)
  vistas/
    login.js  portal-alumno.js  portal-profesor.js  kiosko.js
    admin/    agenda.js  clientes.js  pos.js  reportes.js  …
  ui/                modal, toast, avatar, helpers compartidos
public/
  logo.jpeg
```

El orden de corte importa: primero `vLogin` y los portales (poca dependencia del resto), al final las vistas de admin, que comparten más helpers.

---

## 6. Riesgos y decisiones abiertas

**Lo que hay que cuidar durante la ejecución:**

- **RLS mal probada da falsa seguridad.** Una política con un `or` de más abre todo sin avisar. Por eso la Etapa 3 tiene suite de pruebas propia y no se da por buena a ojo.
- **`security definer` sin `search_path` fijo** es un vector de escalación de privilegios conocido. Los helpers de `02-rls.sql` ya lo llevan; cualquier función nueva debe llevarlo también.
- **La service_role key nunca toca el navegador.** Vive solo en las variables de entorno de la Edge Function.

**Lo que falta decidir:**

1. ¿WhatsApp manual asistido o API de negocio? (sección 4)
2. ¿Los instructores editan su propio perfil y bio, o solo admin?
3. ¿Cuánto retienes el permiso médico? La LFPDPPP pide un plazo definido, no "para siempre".
4. ¿Aviso de privacidad publicado? Si capturas CURP y datos clínicos, es obligatorio y hoy no aparece en la app.

---

## 7. Continuación en Claude Code

**20-sep-2026:** el proyecto se retomó en `Claude/Code/Nexo Pilates` (repo `eneas-castellanos/nexo-pilates`), como React + Vite en lugar del JS vanilla que recomienda la sección 5. Los SQL viven en `supabase/`, la app de Fase 2 queda como referencia en `referencia/nexo-pilates.html`. Contexto y política de trabajo en `CLAUDE.md`.
