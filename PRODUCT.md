# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **El dueño del estudio, Juan Antonio González Plata** (usuario principal del panel de administración). No hay recepcionista dedicada: él administra todo, muchas veces **desde el celular** entre clases y desde la laptop al cierre. Su trabajo: agendar clases, pasar lista, cobrar paquetes, ver quién falta, quién debe y cómo va el mes.
- **Alumnas y alumnos** (portal del alumno, en su celular). Reservan clase, eligen su lugar en el salón, confirman asistencia, ven sus créditos, saldo e historial.
- **Instructores** (portal del instructor, en su celular dentro del salón). Registran su llegada y pasan lista; ven nombre, lugar, teléfono y la bandera breve de salud de cada alumna, nunca el expediente clínico.
- **Kiosko de recepción** (modo "vista alumnos" en tablet o laptop): horario público, equipo y productos, sin datos personales.

## Product Purpose

Sistema de gestión de un estudio boutique de pilates y entrenamiento funcional en México: agenda con reservas y lista de espera, control de asistencias y no-shows, paquetes de clases con vigencia y congelamiento, punto de venta, cobranza, egresos y estado de resultados. Reemplaza cuadernos, WhatsApp y hojas de cálculo. Éxito: el dueño sabe en cualquier momento quién viene, quién falta, quién debe y cuánto ganó; la alumna reserva y confirma sola sin escribirle al estudio.

## Positioning

- **Pilates + funcional en un solo lugar** ("Pilates & Functional Hub"): Reformer y entrenamiento funcional (TRX, kettlebell) bajo el mismo paquete de clases.
- **Atención personal y clases pequeñas**: grupos de 10–12; el instructor conoce las restricciones físicas de cada alumna antes de la clase.
- **Reserva de lugar en el salón**: la alumna elige su cama o reformer en un mapa del salón, y ve quién estará a su lado.

## Operating Context

- Estudio con un salón Reformer con mapa de lugares y clases funcionales sin mapa. Horario típico L–V 07:00 / 09:00 / 18:00, sábado por la mañana.
- Reglas del estudio (configurables): la alumna confirma hasta 5 min antes o pierde el lugar a favor de la lista de espera; el instructor registra llegada 30 min antes; las clases canceladas se descuentan del paquete y no se reponen; invitados con tope de 2 clases; paquetes con vigencia y días de congelamiento; calcetas antiderrapantes obligatorias en Reformer.
- Comunicación con alumnas por **WhatsApp** (enlaces `wa.me` armados por la app) y correo transaccional. Cobros en efectivo, transferencia, débito, crédito y AMEX.
- Datos capturados: contacto, CURP/RFC para factura, contacto de emergencia, **historia clínica** (tipo de sangre, alergias, lesiones, cirugías, permiso médico en PDF). Son datos personales sensibles bajo la **LFPDPPP**; el expediente vive separado de la ficha operativa y solo lo ve administración.
- Idioma: español de México en toda la interfaz.

## Capabilities and Constraints

- Roles: `admin`, `instructor`, `alumno`; Postgres (Supabase) con RLS decide qué ve cada uno; el navegador solo dibuja.
- Ambientes: sandbox local sin backend (`npm run dev`, 5175), producción local contra Supabase (`npm run prod:local`, 5185), producción en Netlify. Se publica solo por lotes cuando el propietario del proyecto lo decide.
- Stack: React 19 + Vite 8, CSS propio en `src/estilos.css` (sin framework de UI), Supabase (Postgres, Auth, Storage, Edge Functions). Sin TypeScript.
- Terminología fija: "alumno/alumna", "paquete", "pre-registro → confirmada → asistió/faltó/cancelada", "lista de espera", "check-in del instructor", "lugar" (no "asiento"), "invitado", "kiosko / vista alumnos".
- Pendiente de Fase 3: Auth real, adaptador Supabase, Storage privado, notificaciones automáticas por correo (SMTP Google Workspace) y WhatsApp manual asistido.
- **Abierto**: plazo de retención del permiso médico y aviso de privacidad publicado (obligatorio por LFPDPPP; hoy no existe en la app).

## Brand Commitments

- Nombre: **Nexo Pilates & Functional Hub**. Lema: **"Donde la tensión se convierte en placer"**.
- **Identidad fijada por la `Guía rápida de uso de marca v03`** (`Empresas/Nexo Pilates/`). Logotipo, versión apilada e isotipo viven en `public/` como SVG vectoriales recortados del manual. Reducción mínima que fija la guía: logotipo horizontal con bajada 209.47 px de ancho, apilado 75 px, isotipo 70 px. Tipografías de marca: **Zalando Sans Expanded** (principal) y **Montserrat** (secundaria), ambas en Google Fonts.
- **Paleta cerrada (23-oct-2026).** Los cinco hex oficiales los entregó el estudio de diseño: Negro #221E1F · Cobalto #2E5373 · Uva #7F4192 · Hematita Roja #DE513C · Arena #E9D7B7. Más el azul #507ABC del punto del isotipo, que la guía llama "La Mente". Ojo al leer la guía: los hex que imprime están equivocados (repite #231F20 en los cinco) y sus RGB son la conversión desde CMYK, medio tono más apagados. En la app se aplicó la dirección **marino protagonista con lienzo de arena**. Los 10 mockups de color de `Claude/Proyectos/Nexo Pilates/mockups-color/` quedan sin efecto. El logotipo y el isotipo viven en `public/` como SVG recortados del propio manual.
- Voz: cercana y directa, en segunda persona ("Confirma tu asistencia"), con emojis funcionales como iconografía en la interfaz heredada.

## Evidence on Hand

- App anterior completa y probada en producción: `referencia/nexo-pilates.html` (fuente de verdad de flujos y reglas de negocio).
- Esquema y políticas: `supabase/01-schema.sql`, `supabase/02-rls.sql`. Plan: `docs/PLAN-FASE3.md`.
- Datos: la base de producción es **demo**; no hay datos reales de alumnas ni testimonios. No inventar clientes, cifras ni testimonios.
- Sin fotografías del estudio, del equipo ni de productos; los productos usan un icono genérico hasta que existan fotos.

## Product Principles

1. **El celular del dueño es el escritorio.** Todo lo que administra debe poder hacerse con una mano, entre clases; la laptop es el cierre del día, no el caso base.
2. **Cada rol ve exactamente lo suyo.** La separación clínico/operativo no es UI, es política: el instructor recibe la bandera, nunca el diagnóstico.
3. **Las reglas del estudio son visibles en el momento de la acción.** Confirmar, cancelar, congelar y liberar lugar muestran su consecuencia antes de ejecutarse.
4. **Menos escritura, más confirmación.** La alumna reserva, confirma y cancela sola; el dueño solo interviene en excepciones (no-shows, saldos, lista de espera).
5. **Conservar antes que rediseñar.** Los flujos probados en producción se mantienen; los cambios visuales se justifican con la escena de uso, no con novedad.

## Accessibility & Inclusion

- Uso principal en pantallas de celular, a menudo de pie y con prisa: objetivos táctiles amplios, texto legible sin zoom, acciones destructivas siempre confirmadas.
- Público mayoritariamente femenino, rango de edad amplio (incluye adultas mayores en clases de pilates clínico): contraste alto y tipografía generosa en el portal del alumno.
