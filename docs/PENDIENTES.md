# Pendientes — Nexo Pilates v2.0

Lista viva. Se actualiza al cerrar cada punto (fecha entre paréntesis = cuándo se anotó).

## Fase 3 — backend real (en orden)
- [ ] **Etapa 2 · Esquema.** Decidido (20-sep-2026): **proyecto Supabase nuevo**; el actual queda para el sitio de Fase 2. Eneas lo crea y pone URL y anon key en `.env` y `.env.produccion.local`; después se corre `supabase/01-schema.sql` (Eneas en el SQL Editor, Claude prepara y lee de vuelta). Al publicar, cambiar las variables de Netlify al proyecto nuevo. (20-sep-2026)
- [ ] **Etapa 3 · RLS con pruebas.** Correr `supabase/02-rls.sql`. Crear tres usuarios de prueba (admin, instructor, alumno) y una suite que confirme, tabla por tabla, que cada rol puede exactamente lo que debe. Prueba clave: como alumno, `select * from clientes` devuelve una fila y `clientes_clinico` de otro alumno devuelve cero. (20-sep-2026)
- [ ] **Etapa 4 · Supabase Auth.** Login por correo/contraseña; admin e instructores por invitación; alumnos con verificación; trigger que crea `perfiles`; recuperación de contraseña por correo. Reemplaza `src/auth/sesion.jsx` en modo `supabase`. (20-sep-2026)
- [ ] **Etapa 5 · Adaptador Supabase.** Implementar el contrato de `src/datos/api.js` y `almacen.js` contra Supabase (consultas, RPC para operaciones compuestas como `cobrarPOS`, realtime por tabla). Las vistas no se tocan. Activar con `VITE_MODO=supabase` en `.env.produccion.local`. (20-sep-2026)
- [ ] **Etapa 7 · Storage.** Fotos y permisos médicos a buckets privados (`fotos`, `permisos-medicos`) con URL firmada; `src/datos/archivos.js` cambia de data URL a ruta. (20-sep-2026)
- [ ] **Etapa 8 · Notificaciones.** Edge Function + pg_cron; correo por SMTP de Google Workspace (no Resend). Disparadores: recordatorio 24 h, falta registrada, paquete por vencer, resumen diario a admin. `notificaciones_log` evita duplicados. WhatsApp: manual asistido (cola del día). (20-sep-2026)

## Modelo de créditos (24-nov-2026)
- [ ] **El estudio va a operar por créditos, no por número de clases.** Confirmado por Eneas el 24-nov-2026; se trabaja aquí, en el espacio de la versión 2. Hoy `paquetes` guarda `clases` (un entero) y cada reserva descuenta 1. El modelo real: el plan da créditos al mes y cada disciplina cuesta distinto (en la versión de prueba de `nexopfhub.com`, Reformer 2 créditos y Mat, Funcional y Danza 1). Toca `paquetes` (créditos y vigencia mensual), `tipos_clase` o `categorias` (costo en créditos), el consumo en `api.js`, el saldo del portal del alumno, el POS y los reportes. También aparecen planes mensuales con descuento por domiciliación, que hoy no existen como concepto. Los precios y las equivalencias siguen moviéndose con el equipo directivo, así que primero se cierran los números y luego se toca el esquema. (24-nov-2026)

## Gobernanza (método `Code/Blueprint a SO`, entregables en `docs/gobernanza/`)
- [x] Prompt 01 · Auditoría: `01-auditoria.md` → **READY WITH CONDITIONS**; caso elegido para la prueba controlada: Etapa 2. (20-sep-2026)
- [x] B1: proyecto Supabase nuevo → B3 (rotar la anon key del historial) queda sin efecto. (20-sep-2026)
- [ ] **Eneas** crea el proyecto nuevo, escribe URL y anon key en `.env` y `.env.produccion.local` (B4) y confirma B2 (él ejecuta el SQL en el SQL Editor). Con eso la Etapa 2 pasa a READY. (20-sep-2026)
- [x] Prompt 02 · Test Pack: `02-test-pack.md`, cinco pruebas alrededor de la Etapa 2, sin ejecutar. (20-sep-2026)
- [ ] Prompts 03 Guardrails → 04 Runbook → 05 Registro → 06 Prueba controlada → 07 Incidentes → 08 Release Gate. (20-sep-2026)

## Diseño (Impeccable) — después de `init` y `document`
- [ ] **`/impeccable critique agenda`** evaluada en móvil: el dueño opera desde el celular, es la revisión de mayor valor. Alternativa: `critique portal-alumno`. (20-sep-2026)
- [ ] **Regenerar `.impeccable/design.json`** con `/impeccable document`: el sidecar sigue teniendo los colores del sistema monocromo anterior y ahora va dos identidades atrás (se deriva del artefacto construido, no se edita a mano). (23-oct-2026, más urgente desde el 20-nov-2026)
- [x] **`/impeccable polish`** corrido (23-oct-2026): se aplicó la `Guía rápida de uso de marca v03` (colores oficiales por RGB, Zalando Sans Expanded + Montserrat, variantes de logo por tamaño) y se corrigieron el anillo de foco y el día de hoy en verde viejo, el morado #7c5cbf, el celeste sin marca del mapa de sala, el rebote de modal y toast, y el contraste de texto (gris y tintas semánticas ahora ≥4.5:1). Los bordes laterales de la tarjeta de clase y la barra de la tarjeta de estadística quedan como excepciones declaradas en DESIGN.md.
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
- [ ] **Mapa del cuerpo para el bloque clínico.** Marcan lesiones, dolores y cirugías sobre un cuerpo en cuatro vistas (frente, espalda, derecho, izquierdo). `clientes_clinico.lesiones` y `.operaciones` son texto libre: es la misma información con una interfaz que se lee de un vistazo, y encaja con la separación que ya existe entre el expediente y `clientes_alerta_salud`. Tocaría el esquema (zonas codificadas en vez de texto), así que **conviene decidirlo antes de correr la Etapa 2**. (30-nov-2026)
- [ ] **Tipo de paquete.** Ellos venden paquetes, membresías, privadas, clase suelta y cargos; su producto más vendido del mes en la demo fue «Ilimitado mensual». La tabla `paquetes` es clases + precio + vigencia + congelamiento, sin columna de tipo, así que hoy **una membresía ilimitada no se puede representar**. Es decisión de negocio antes que técnica: preguntar a Juan Antonio si quiere venderla. (30-nov-2026)

## Credencial en la wallet del celular — pedido de Eneas (30-nov-2026)

Eneas pidió un apartado que, al dar de alta a una alumna, genere su tarjeta digital con QR y que esa tarjeta se pueda **guardar en la wallet del celular**, en iOS y en Android.

Se partió en tres, de menos a más costo. **Decisión de Eneas (30-nov-2026): se hizo la primera y las dos wallets quedan diferidas por costo.**

- [x] **Credencial al terminar el alta, y guardable como imagen.** **Hecho (30-nov-2026).** Al dar de alta a una alumna su perfil abre directo en *Credencial*. El botón **Guardar imagen** (en el perfil y en el portal de la alumna) dibuja la tarjeta en un lienzo —320×380 puntos al triple, 62 kB— y en celular abre la hoja de compartir, que es por donde la foto llega a la galería; en escritorio descarga el PNG. La imagen toma los mismos tokens de color que la tarjeta en pantalla, así que sigue al tema, con el QR siempre en blanco y negro. Verificado decodificándola con un lector real, incluso reducida a un quinto.
- [ ] **Apple Wallet (`.pkpass`) — diferido por costo.** El pase es un zip con `pass.json` y una **firma PKCS#7 hecha con un certificado Pass Type ID de Apple**. Eso obliga a: membresía del **Apple Developer Program, US$99 al año**, a nombre del estudio o de Artica; un Pass Type ID con su certificado; y **firmar del lado del servidor**, porque la llave privada no puede llegar al navegador — o sea, una Edge Function (Etapa 8). A cambio: el pase lleva el QR nativo, Safari lo ofrece desde una página web sin necesidad de app, y se puede **actualizar a distancia** para mostrar las clases que le quedan.
- [ ] **Google Wallet (pase genérico) — diferido, va junto con el de Apple.** No cuesta nada al año, pero necesita proyecto de Google Cloud con la Wallet API, una **cuenta de emisor aprobada por Google** (en modo demo solo funciona para cuentas de prueba) y una cuenta de servicio cuya llave **firma un JWT del lado del servidor**: otra vez la Edge Function.

Las dos quedan **en espera por costo**, no descartadas: se retoman si Juan Antonio las pide. Dependen del backend, que está detenido mientras no exista el proyecto de Supabase, y de que Juan Antonio acepte el costo y abra las cuentas a nombre del estudio. **Alternativa a considerar si no quiere el Apple Developer Program**: servicios tipo PassKit o pass2u emiten pases por API con *su* certificado y cobran mensualidad; el pase sale a nombre de ellos y los datos de la alumna —nombre y token, nada clínico— pasan por un tercero, lo que hay que pesar con la LFPDPPP enfrente.

Menores, anotados sin compromiso: nivel de la clienta (Activa / Intermedio) en la ficha; plantillas de mensajes de WhatsApp en `config` en vez de en el código (`waLink()` de `src/utiles.js` ya existe); y una ficha pública del estudio para mandar por WhatsApp, distinta del kiosko, que es para adentro.

**Descartado a propósito**: su matriz de permisos editable (5 roles × 7 áreas, «ver y editar» / «sólo ver»). Para un estudio con un dueño, tres roles bien hechos valen más que una pantalla de permisos que alguien configure mal. Además sus permisos son por **área** y los de Nexo serán por **renglón** vía RLS, que es lo que corresponde con datos clínicos bajo la LFPDPPP.

## Decisiones abiertas del negocio (requieren al dueño, Juan Antonio González Plata)
- [ ] Plazo de retención del permiso médico (LFPDPPP exige plazo definido). (01-sep-2026)
- [ ] Aviso de privacidad publicado en la app (obligatorio al capturar CURP y datos clínicos). (01-sep-2026)
- [ ] ¿Los instructores editan su propio perfil y bio, o solo admin? (01-sep-2026)
- [ ] WhatsApp: manual asistido ahora; evaluar API de negocio cuando crezca el volumen. (01-sep-2026)

## Higiene del repo
- [ ] Mover `Dos varios /` (contiene el .docx del token de GitHub) fuera del repo; ya está en `.gitignore`. (20-sep-2026)
- [ ] Publicar en lote cuando Eneas lo decida: push a `main` → Netlify `nexo-pilates-react`. Antes: `/code-review` y `/security-review`. (20-sep-2026)
