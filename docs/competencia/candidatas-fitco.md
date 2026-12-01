# Candidatas para Nexo, salidas de FitCo LATAM

Inventario de todo lo que se vio en la demo del 1-dic-2026, con veredicto. El análisis de dónde
salió cada cosa está en [`fitco-latam.md`](fitco-latam.md).

**El criterio no es «FitCo lo tiene».** FitCo le vende a 1,400 centros, desde un estudio de barrio
hasta una franquicia; Nexo le sirve a **un** estudio con dos áreas y cinco instructores. Varias
funciones suyas existen porque son un SaaS multicliente, no porque un estudio las necesite. Cada
renglón dice qué hace, qué implicaría aquí y cuánto cuesta aproximadamente, para que se pueda
escoger sin volver a ver el video.

El esfuerzo es grueso y supone que no hay sorpresas: **S** = una sesión de trabajo · **M** = uno o
dos días · **L** = varios días o depende de terceros.

---

## A · Baratas y no tocan el esquema

Lo que se puede hacer con lo que ya hay en la base.

| # | Qué | Qué implica en Nexo | Esf. |
|---|---|---|---|
| A1 | **Banderas en el pase de lista.** FitCo muestra ocho por alumna: cumpleaños, alerta en el perfil, alumna nueva (7 días), plan de prueba, deuda, entró con clase suelta, agotó sus créditos, y **ya tiene otra reserva a la misma hora**. | Nexo muestra solo la de salud. Las demás se calculan con lo que ya existe. Las dos últimas evitan un error en recepción. | S |
| A2 | **Notas por clase.** Campo libre en la clase, se guarda y lo ve quien abra el pase de lista. | `ModalClase` no tiene nada. Una columna y un textarea. | S |
| A3 | **Anterior / Siguiente entre clases** sin salir del pase de lista. | Hoy hay que cerrar y volver a la agenda. Detalle de operación diaria para quien pasa lista cinco veces seguidas. | S |
| A4 | **Tipo y número de comprobante en egresos.** FitCo pide ticket / factura / recibo / nota y el folio. | `egresos` tiene fecha, categoría, monto, método y concepto. Faltan dos columnas; sirve para conciliar con la contadora. | S |
| A5 | **Deuda visible junto al nombre**, no solo en cartera. | El dato ya está en `pagos`; es traerlo al pase de lista y a la ficha (parte de A1). | S |
| A6 | **Meta mensual con avance.** El tablero de FitCo dice meta, acumulado y cuánto falta. | Nexo muestra ingresos del mes pero no contra qué. Una cifra en `config` y un cálculo. | S |
| A7 | **Periodo comparado.** Venta y cantidad de membresías y ticket promedio contra el periodo anterior, con el % de crecimiento. | Reportes ya tiene histórico y exporta CSV; falta la comparación, que es la que contesta «¿vamos mejor que el mes pasado?». | M |
| A8 | **Tolerancia de minutos para registrar la llegada.** | Recepción ya registra con hora exacta; hoy no hay regla de «llegó tarde». Define si una llegada fuera de tolerancia cuenta distinto. Decidir la regla cuesta más que programarla. | S |
| A9 | **Orden de los paquetes en la vitrina.** FitCo deja arrastrar el orden de los planes. | Relevante solo cuando haya página pública (C1). | S |

## B · Tocan el esquema — decidir antes de correr la Etapa 2

Mientras `01-schema.sql` no se haya aplicado en Supabase, cambiarlo es gratis. Después, cada una de
estas es una migración.

| # | Qué | Qué implica en Nexo | Esf. |
|---|---|---|---|
| B1 | **Clase de prueba.** Plan marcado como «Prueba», contado en el tablero y con reporte de conversión a membresía. | Nexo no tiene el concepto y el estudio vive de clases de muestra traídas por Instagram. Sin esto no hay forma de saber cuántas convierten, que es **el** número de un estudio recién abierto. | M |
| B2 | **Columna de tipo de plan.** Hoy el ilimitado se expresa con el número mágico `clases >= 999`. | Funciona, pero un `tipo` explícito (paquete · ilimitado · suscripción · clase suelta · prueba) quita el centinela y habilita B1 y B3. Va en el mismo cambio que B1. | M |
| B3 | **Suscripción con cobro recurrente** y, como pide la entrada del 24-nov, **plan mensual con descuento por domiciliación**. | No existe el concepto. Distinto de un paquete: se renueva solo, no se agota. Depende de pasarela para el cobro real (C2), pero el modelo se puede dejar listo antes. | L |
| B4 | **Vigencia mensual del paquete** (vence el día del mes, no a los N días). | Pendiente desde el 24-nov, va con el modelo de créditos ya construido. | S |
| B5 | **Origen del cliente**: referido · redes sociales · referencia, más una vista de **prospectos** (contactos que todavía no son alumnas). | `clientes` no tiene nada de esto. Con la captación saliendo toda de Instagram, es lo único que diría qué publicación trae gente. Lo de prospectos es un CRM mínimo; el campo de origen solo, es una columna. | S / M |
| B6 | **Matrícula o inscripción como cargo obligatorio.** FitCo la trata como un producto que se cobra en la primera compra. | Decisión de negocio antes que técnica: ¿el estudio cobra inscripción? | S |
| B7 | **Impuesto por plan** (tratamiento tributario y tasa). | `clientes.requiere_factura` ya existe pero los precios no separan impuesto. Pega en POS y en el P&L. Preguntar a la contadora antes de modelarlo. | M |
| B8 | **Tipo de venta por producto y por paquete** (presencial / en línea / ambos). | Nexo vende solo en el estudio; esto solo cobra sentido con C1 y C2. | S |

## C · Dependen de backend, pasarela o terceros

| # | Qué | Qué implica en Nexo | Esf. |
|---|---|---|---|
| C1 | **Calendario público y reserva desde la web.** FitCo da un sitio hospedado por estudio **y** un `<div id="fitcoCalendar">` incrustable en el sitio propio. | Hoy el portal exige sesión y no hay horario público. Es la respuesta estructural a que el calendario de la web esté mal: mientras se escriba a mano, va a seguir estando mal. **De toda la lista, la de más valor visible para el cliente final.** Necesita lectura pública con RLS. | L |
| C2 | **Cobro en línea con tarjeta.** | Nexo cobra solo en el estudio. Es lo que Eneas quiere resolver con STP. Pasarela, webhooks y conciliación. | L |
| C3 | **Pago presencial con reserva bloqueada.** La alumna aparta en línea, el sistema le dice cómo pagar y **no le vale la reserva hasta que el pago entre**. | Esto **no necesita pasarela**: es un estado más en la compra. Da el 70% del beneficio de C2 por una fracción del costo y se puede hacer antes. | M |
| C4 | **Registro de la alumna en línea** (correo y contraseña, sin pasar por recepción). | Llega con Supabase Auth, Etapa 4. Ya está en el plan. | — |
| C5 | **Correo con plantillas, campos combinados y recordatorios encadenados.** | La Etapa 8 dice «notificaciones»; lo que de verdad se usa es un editor con `[Nombre]` y recordatorios. Conviene ampliar el alcance de la etapa, no abrir una nueva. | M |
| C6 | **Registro de entrada y salida del personal**, con reporte. | Nexo tiene check-in del instructor, no salida. Pega en el reporte de nómina. | S |
| C7 | **App de marca.** | Hoy Nexo es web. Una PWA instalable da casi lo mismo sin tienda de apps; una app nativa es otro proyecto. | L |

## D · Nexo ya lo tiene (para no volver a proponerlo)

Agenda con vistas día / semana / mes / año **y vista de ocupación** · repetición de la programación
al crear clases, **con validación de empalmes de toda la serie antes de crear ninguna**, que FitCo
no mostró · lista de espera · invitados · mapa de sala con lugares · congelamiento de paquetes ·
cupones con analítica · punto de venta con inventario y stock · egresos · pagos y cartera · P&L
mensual **exportable a CSV** · histórico · nómina · alertas de paquetes por vencer y de pagos
pendientes · cumpleaños del mes · portal de alumna · portal de instructor con check-in · kiosko ·
credencial con QR y registro de llegada · expediente clínico con mapa del cuerpo · seis temas de
color derivados del manual de marca.

En dos cosas Nexo está **mejor**: el bloque clínico con RLS por renglón —FitCo resuelve la salud con
una «alerta en el perfil» genérica— y la validación de empalmes al programar series.

## E · Descartadas, y por qué

| Qué | Por qué no |
|---|---|
| **Videoteca on-demand y clases en vivo** (107 GB de almacenamiento, tolerancia por video) | No es el negocio del estudio. Si algún día se quiere, se resuelve con un enlace a YouTube sin construir una videoteca. |
| **CRM con agentes de IA** | Resuelve un problema de volumen que un estudio con cinco instructores no tiene. |
| **Multiestablecimiento** | Un solo estudio. Si abre un segundo local, se reabre. |
| **Tours guiados dentro del producto y encuesta NPS** | Es herramienta de FitCo *como SaaS* para onboardear a 1,400 clientes. Para un estudio con un dueño, es contestarse una encuesta a sí mismo. |
| **Composición corporal y cargas máximas** (grasa, IMC, peso muerto, remo) | Es de gimnasio de fuerza. La única discutible: si el estudio quisiera seguimiento de medidas, encaja al lado del bloque clínico. Nadie lo ha pedido. |
| **Matriz de permisos editable** | Ya se descartó en el análisis de Pilates Reformer 360°: tres roles bien hechos valen más que una pantalla de permisos mal configurada, y los de Nexo son por renglón vía RLS, que es lo que corresponde con datos clínicos. |
| **Reparto de sesiones por disciplina dentro del plan** | Resuelve lo mismo que los créditos pero al revés —topa el reformer en vez de abaratar el funcional—. Ya se eligió créditos y está construido. |

---

## Si hubiera que escoger

Tres paquetes de trabajo, en el orden que yo propondría:

1. **La tarde barata**: A1, A2, A3, A4, A5. Son cinco cosas chicas que se notan todos los días en
   recepción y en el pase de lista, y ninguna toca el esquema.
2. **Antes de la Etapa 2**: B1, B2, B4 y el campo de origen de B5, que es una columna. Después de
   correr el esquema, cada una se vuelve migración.
3. **El salto de valor**: C1 y C3 juntos — calendario público donde la alumna aparta, con pago
   presencial e instrucciones. Resuelve el problema del calendario de la web, no necesita pasarela
   y deja C2 como una mejora posterior en vez de un requisito.
