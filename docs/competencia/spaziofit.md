# SpazioFit

Segunda herramienta evaluada. Sesión de demostración del 1-dic-2026, 30 minutos, con pantalla
compartida. El estudio de la demo es **RITMO Studio**, de cycling, no de pilates.

## Cómo se hizo este análisis

**Solo hay video.** A diferencia de FitCo, esta vez no hay transcripción de Plaud, así que todo lo
que sigue sale de mirar la pantalla: 59 cuadros muestreados cada 30 segundos y recortes a
resolución completa de las pantallas que podían cambiar algo en Nexo. Eso tiene un límite claro:
**no sé qué se dijo**, solo qué se enseñó. El precio, las condiciones comerciales y lo que haya
quedado prometido «para la siguiente versión» no están aquí.

La grabación son 1.7 GB y no entra al repo. Vive en `A Evaluar/SpazioFit/`.

**Lo que no se vio se marca «no consta», no «no lo tiene».** Treinta minutos de demo no recorren un
producto entero. Donde sí hay evidencia de ausencia —el menú lateral completo, por ejemplo— lo digo
con esas palabras.

## Qué es

Un SaaS de gestión para estudios de clases grupales, con el pie de página «2023 - 2026 © SpazioFit».
Tiene administración web y una aplicación para la alumna. El menú lateral completo es:

> Dashboard · Analítica · Punto de Venta · Ventas · Clientes · Coaches · Calendario ·
> Reservaciones · Paquetes de clases · Configuración · Empresa (sucursales)

Eso es el producto entero. **No hay egresos, ni nómina, ni cupones como módulo, ni invitados, ni
avisos.** No es que no se hayan enseñado: no están en el menú.

## La primera impresión es correcta, y es incompleta

La lectura de Eneas al salir de la sesión fue «es una aplicación muy básica». Tiene razón en lo
que abarca: SpazioFit hace **reservar y cobrar**, y poco más. Al lado de FitCo, que tiene
videoteca, CRM, facturación, portal público y correo con plantillas, es media herramienta. Al lado
de Nexo le faltan cosas que para este estudio no son opcionales: no hay expediente clínico, no hay
mapa del cuerpo, no hay permiso médico, no hay egresos ni P&L.

Y aun así **hay una pantalla donde SpazioFit está por delante de los dos**, y conviene no perderla
entre el resto: la configuración de un paquete.

## La pantalla que vale la sesión completa

«Crear paquete de créditos» no es un formulario de nombre, clases y precio. Es un motor de reglas:

**Lo que el paquete es**
- Nombre, **créditos**, duración en días, precio
- **Suscripción (cargo domiciliado)** como una casilla del mismo formulario, no como otro producto
- Paquete de prueba
- Cliente requiere comprar inscripción

**Dónde y cuándo vale**
- **Clases permitidas**: «Todas», o una casilla por tipo de clase. En la demo: Pilates reformer ✓,
  Power Ride ✓, Rhythm Ride ✗, Ride & Burn ✗
- Limitar por **días de la semana**
- Limitar por **horas** — esto es el paquete de horario valle: más barato si vienes a las 11 de la
  mañana
- Sucursales
- **Activar la vigencia a partir de la primera reserva**, no desde la compra

**Cuánto se puede usar**
- Límite de reservaciones **por día** y **por semana**
- Límite de reservas **activas a la vez**, por cliente y total
- Permitir reservar para un amigo (la alumna aparta más de un lugar con su propio paquete)

**Qué pasa si no viene**
- Cancelación desde la app: «los usuarios cuentan con **N horas** antes de la clase para cancelar».
  Vacío = pueden cancelar hasta que empiece
- Penalizaciones: **multa por no asistir, $50.00**, y «aplicar al acumular» N faltas

Nexo tiene **una** de esas reglas: el costo en créditos por tipo de clase, que SpazioFit no tiene.
Todo lo demás —el plazo de cancelación, la multa, los topes, el horario valle, la vigencia que
arranca al reservar— en Nexo no existe, y son exactamente las reglas con las que un estudio
pequeño defiende su cupo.

**Las dos miradas son complementarias, no rivales.** Nexo cobra más créditos por la clase cara;
SpazioFit prohíbe la clase cara en el paquete barato. Lo primero es más fino, pero lo segundo
resuelve el caso de «este paquete es solo de mat» sin inventar números.

## Lo demás que sí se vio

**Analítica.** Tres cosas que Nexo no tiene y que son baratas de calcular con lo que ya guarda:
mapa de calor de **demanda por día y hora**, **ocupación media por tipo de clase**, y rankings de
alumnas por **check-ins** y por **cancelaciones**, más altas de clientes por semana. El de demanda
es el que decide a qué hora abrir una clase nueva.

**Reservaciones.** Una pantalla de día: a la izquierda los horarios con su cupo, a la derecha la
clase seleccionada con su lista y un botón de check-in por alumna. Arriba, el día en números:
horarios 6, total 108, ocupación 2. Se pasa de una clase a otra sin cerrar nada — lo que en la
lista de FitCo quedó como la candidata A3.

**App de la alumna.** Check-in con QR y con código corto (`CLI-H6R4AA`), «mis créditos y
membresías» con los activos y su vigencia, historial de créditos, mis compras, tienda para comprar
paquetes, y **selección de lugar en el mapa del salón** al reservar. Es, funcionalmente, el portal
de Nexo más la tienda.

**Alta de clase.** Clase, coach, salón, fecha, hora, duración, capacidad, y **apertura de reservas
en minutos antes y después**. Repetición por días de la semana con fecha de fin. No se vio si
valida empalmes.

**Editor de salón.** Filas, columnas, cupo de lugares ocupables, color, activo, con el frente
marcado. Es el mismo problema que resuelve `MapaSala` de Nexo.

**Punto de venta.** Vende **créditos, membresías e inscripciones**. No vende productos: no hay
inventario en el menú. El carrito tiene subtotal, descuento, total y método de pago.

## Qué nos llevamos

Ninguna de estas toca el expediente clínico ni la identidad, que es donde Nexo decide. Son reglas
de negocio y cifras de dirección. Las que valen la pena, en orden:

1. **Plazo de cancelación configurable** (horas antes de la clase). Hoy Nexo descuenta la clase al
   reservar y deja cancelar siempre; es una política del estudio que debería poder teclearse.
2. **Mapa de calor de demanda por día y hora.** Es un `group by` sobre las reservas que ya existen
   y contesta la pregunta de a qué hora abrir clase.
3. **Restringir un paquete a ciertos tipos de clase.** Complementa los créditos, no los sustituye.
4. **Vigencia que arranca en la primera reserva.** Quita el reclamo de «compré en diciembre y me
   fui de vacaciones».
5. **Topes de reserva por día, por semana y activas a la vez.** Contra la alumna que aparta cinco
   clases y va a dos.
6. **Limitar por horas (paquete de horario valle).** Herramienta de precio para llenar las horas
   muertas; depende de que el estudio quiera usarla.
7. **Ocupación media por tipo de clase** y **rankings de check-ins y cancelaciones.**
8. **Multa por falta al acumular N.** Decidir la política cuesta más que programarla, y hay que
   preguntarle a Juan Antonio si quiere cobrarla.

Las dos primeras las haría ya. La tercera y la cuarta tocan el esquema, así que entran en la misma
conversación que las candidatas B de FitCo: mientras `01-schema.sql` no corra en Supabase, son
gratis.

## Qué no nos llevamos

**Sucursales.** Un estudio.

**La inscripción obligatoria.** Ya está decidido que no se cobra (1-dic-2026).

**El producto como tal.** SpazioFit es más chico que Nexo en todo lo que no sea el motor de
paquetes: sin expediente clínico, sin egresos, sin P&L, sin nómina, sin invitados, sin avisos, sin
cupones, sin inventario. Si la pregunta era «¿nos conviene rentar esto en vez de construir?», la
respuesta es no, y no está cerca.

## Lo que queda sin saber

- **Precio.** No se vio en pantalla y no hay transcripción.
- Si valida empalmes al repetir una clase.
- Si hay lista de espera, congelamiento, cartera por cobrar o corte de caja.
- Si el costo en créditos cambia por tipo de clase, o si todas las clases cuestan lo mismo y el
  paquete solo dice a cuáles entra. Lo segundo es lo que parece.
- Si la cancelación devuelve el crédito.
- Cómo cobra la suscripción domiciliada y con qué pasarela.

Si aparece la transcripción de la sesión, lo primero que contesta es el precio y la cuarta
pregunta de esa lista.
