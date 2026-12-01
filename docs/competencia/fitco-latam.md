# FitCo LATAM — análisis de la demo del 1-dic-2026

**La lista de funcionalidades candidatas, con veredicto y esfuerzo, está en
[`candidatas-fitco.md`](candidatas-fitco.md).** Este documento es el análisis del que salió.

Material: `A Evaluar/FitCo LATAM/` (dos transcripciones de Plaud y la grabación de pantalla de 42:08).
Vendedor: Pablo César Bolaños Pichardo, equipo comercial. La demo corrió sobre una cuenta real,
`becomingfit.fitcoapp.net`, versión **6.0.0**, «Copyright Fitco © 2015-2026».

**Cómo se leyó.** La transcripción de Plaud está muy dañada —el audio se cortaba y hay párrafos sin
sentido—, así que sirve para las intenciones de Eneas pero casi no para el producto. Lo que sigue
sale de **84 fotogramas de la grabación, uno cada 30 segundos**, más tres pantallas ampliadas a
resolución nativa. Pudo quedar fuera alguna pantalla que se mostró menos de medio minuto. No se
escuchó el audio: la grabación tiene pista propia y se podría transcribir mejor, pero eso exige
bajar un modelo de voz que hoy no está en la máquina.

---

## Qué es FitCo y cuánto cuesta

Software de gestión para gimnasios, estudios boutique y centros wellness en Latinoamérica. Lo que
declaran en su propia lámina: **11 años en el mercado, +1,400 centros, 16 millones de reservas
gestionadas**, soporte por WhatsApp en menos de 5 minutos, nota A en SSL Labs. Oficinas Nuevo León y
CDMX, con alcance a Colombia y Argentina.

Precio mensual, facturado trimestralmente, más impuesto:

| Plan | Precio | A quién apunta |
|---|---|---|
| LITE | 999 MXN | Estudios pequeños, herramientas esenciales |
| CORE | 1,999 MXN | Estudios nuevos que quieren establecer presencia |
| GROWTH | 3,299 MXN | Estudios en crecimiento, funciones avanzadas |
| ENTERPRISE | 6,999 MXN | Grandes estudios y franquicias |

Para calibrar: Pilates Reformer 360°, el otro producto que evaluamos, pide **499 MXN al mes**. El
rango del mercado va entonces de ~500 a ~7,000 MXN mensuales. Tres años de LITE son ~36,000 MXN;
tres de GROWTH, ~119,000.

No quedó claro en qué plan entra cada módulo: la lámina de precios no desglosa funciones y el
vendedor quedó de mandar cotización. **Eso importa**: varias de las cosas interesantes de abajo
pueden vivir solo en GROWTH o ENTERPRISE.

---

## Lo que tiene, módulo por módulo

El menú lateral de la cuenta demo: Dashboard · Clases · Fitco Live · Clientes · Personal ·
Inventario · Página Web · Web Integrada · Gastos · Promociones y regalos · Comunicaciones ·
Subscripciones · Reportes · Configuración · Gestión de Tours · Eventos · Caja.

**Dashboard.** Ingresos del mes / del día / del año, meta mensual con acumulado y cuánto falta, por
cobrar, egresos, clientes activos, clases de prueba, membresías vendidas y renovadas, próximas
renovaciones con fecha y plan, clientes sin renovar, cumpleaños del mes y un listado de correos.

**Clases.** Calendario semanal con bloques de color por disciplina y filtros por disciplina,
instructor y sala; y una vista de lista por día que muestra *total de reservas del día*, *capacidad
del centro* y *porcentaje de ocupación*. El alta de clase tiene nombre, disciplina, personal, sala,
aforo, fecha, inicio, fin, **repetición de la programación** y dos casillas: mostrar esta clase en
la app y mostrarla en la web.

**Pase de lista.** La pantalla mejor resuelta de toda la demo. Encabezado con fecha, hora, nombre,
disciplina, instructores, barra de ocupación y estado (Abierta / Dictada / Cancelada), notas libres
y navegación «Anterior / Siguiente» entre clases. Debajo, buscador de cliente con filtro
activo/inactivo y alta en el momento. La tabla es configurable —«Campos (14)»— y trae *Sesiones
usadas*, *Fecha de vencimiento*, *Plan*, *Tipo* (renovación), *Establecimiento*, *Estado de
reserva*, **Cargo No-Show**, *Referido*, *Redes sociales* y *Referencia*. Y ocho banderas por
renglón, cada una con su icono:

- cumple años el mismo día de la clase
- tiene alguna alerta en su perfil
- es nuevo en el centro (7 días antes de la reserva)
- reservó con un plan de prueba
- tiene una deuda en el centro
- entró a través de una clase suelta
- **no podrá acceder porque agotó las sesiones de su plan**
- **no podrá acceder porque tiene otra reserva a la misma hora**

**Planes.** Aquí está lo más relevante. Un plan tiene nombre, disciplinas, descripción, tipo de
clase (Presencial / Live / On-Demand / Todos, cada uno con casilla de *ilimitado* y un número),
sesiones, **freeze en días**, forma de pago (único / meses / días), duración con vencimiento,
precio, tratamiento tributario y tasa de impuesto. En *Opciones avanzadas*:

> «Aquí podrás poner cuántas clases por disciplina quieres dar en tus membresías. Si no llenas
> ningún campo, el usuario podrá ir a las clases que desee.»
> **Sesiones Presenciales — Restantes 8/10** · Pilates Reformer [2] · Cycling [ ] · Sculpting & Toning [ ]

Es decir: un plan de 10 sesiones se **reparte por disciplina**. El listado de planes marca en rojo
los que no tienen disciplinas activas, tiene toggle de **Prueba** por plan, tipo de venta (online y
presencial) y establecimiento. La cuenta demo tenía 151 planes.

**Venta en línea.** Página pública por estudio (`elementastudiopilates.fitcolatam.com`,
`powerbarre.fitcolatam.com`, `latinatribe.mx`) con catálogo de planes, registro con correo y
contraseña, resumen de compra, cupón y dos formas de pago: **tarjeta** o **presencial**, esta última
con instrucciones y la advertencia de que la reserva no sirve hasta pagar. Además *Web Integrada*:
un `<div id="fitcoCalendar"></div>` con atributos configurables para incrustar el calendario y el
checkout **en el sitio propio del estudio**, con pestañas de configuración, logo y registro, compra,
calendario y reserva, landing y branded app.

**Clientes.** Ficha con historial de planes, sesiones usadas, vencimientos y deuda. Hay una pantalla
«Agregar condición» que registra **composición corporal y rendimiento** por fecha: porcentaje de
grasa, peso, cintura, IMC, carga de remo, carga máxima de peso muerto, etc. Mencionaron pláticas
para integrarse con una marca conocida de equipo.

**Inventario y Caja.** Productos con categoría, cantidad, precio y tipo de venta (presencial /
online), matrícula como producto, punto de venta en la barra superior. El inventario de la demo
tenía existencias negativas, así que no bloquea la venta sin stock.

**Gastos.** Fecha, categoría, detalle, monto, tipo de comprobante (ticket, factura, recibo, nota),
tipo de pago y número de comprobante.

**Promociones y regalos.** Cupones con código, vigencia, categoría de cliente, porcentaje, cantidad
de clientes asignados, porcentaje de uso y cupones usados.

**Comunicaciones.** Editor de correo con texto enriquecido, imágenes, campos combinados tipo
`[Nombre]`, envío de prueba y recordatorios encadenados.

**Reportes.** Básicos, avanzados, histórico v2, matrícula obligatoria, asistencia, ventas
multisucursal. El catálogo descargable incluye: pago a personal por hora, pago a personal por
salario, reservas, usuarios activos/inactivos, **usuarios prospectos**, venta de membresías, ventas
por plan, registro de entrada de clientes, registro de entrada/salida de personal, clases live y
clases online. Hay un **P&L mensual** con desglose por tipo de membresía y venta de productos, y un
**periodo comparado** que calcula crecimiento contra el periodo anterior (venta de membresías,
cantidad de membresías y ticket promedio).

**Fitco Live / clases online.** Videoteca con almacenamiento medido (0.051 GB de 107 GB usados en la
demo), alta de video con instructor, disciplina, imagen y **tolerancia en minutos** para activar la
clase. De aquí sale el dato de los «2 minutos de tolerancia» de la transcripción.

**Gestión de Tours.** Onboarding guiado dentro del producto, con pasos anclados a selectores CSS,
disparadores y una **encuesta NPS mensual** a los administradores. Es herramienta de ellos como
SaaS, no del estudio.

---

## Dónde Nexo ya está a la par

Agenda con vistas y ocupación, pase de lista, lista de espera, invitados, mapa de sala con lugares,
catálogo de clases, paquetes con vigencia y congelamiento, punto de venta con stock, pagos y
cartera, cupones con analítica, egresos, reportes de P&L e histórico, nómina, portal de alumna,
portal de instructor con check-in, kiosko, credencial con QR y registro de llegada, y desde ayer el
mapa del cuerpo. En varias cosas Nexo está **mejor**: el bloque clínico con RLS por renglón y la
separación entre expediente y bandera para el instructor no tienen equivalente en FitCo, que
resuelve la salud con una «alerta en el perfil» genérica.

---

## Huecos reales de Nexo

### Tocan el esquema — conviene decidirlos antes de correr la Etapa 2

1. **Tipo de plan y membresía ilimitada.** Ya estaba anotado desde el análisis de Pilates Reformer
   360°; FitCo lo confirma y lo amplía. `paquetes` es clases + precio + vigencia + congelamiento.
   El ilimitado **sí se puede representar** —con el centinela `clases >= 999`, que ya se usa en
   seis lugares y tiene su paquete en la semilla; lo corrijo aquí porque el pendiente del 30-nov
   decía lo contrario—. Lo que falta es una columna de tipo en vez de un número mágico, el plan de
   suscripción con cobro recurrente y la clase suelta distinguible de un paquete.

2. **Sesiones por disciplina dentro de un plan.** Hoy `paquetes.clases` es un entero plano y
   `consumirClase()` descuenta exactamente 1 por reserva, sin mirar qué clase es. No se puede
   expresar «10 clases de las cuales máximo 2 de reformer», que es el mecanismo con el que FitCo
   equilibra la ocupación entre áreas. Tampoco se puede expresar el esquema de créditos con costo
   distinto por actividad. Son **dos modelos diferentes** y conviene no confundirlos:
   - *Cuota por disciplina* (lo de FitCo): el plan trae N sesiones y se reparten por disciplina.
   - *Costo en créditos por clase* (lo que Eneas describió en la llamada: 22 créditos el pilates,
     menos el funcional): el plan trae N créditos y cada tipo de clase cuesta lo suyo.
   El segundo es más flexible y más barato de implementar: una columna de costo en `tipos_clase` y
   que `compras` lleve créditos en vez de clases. **Decidido el 1-dic-2026: el estudio quiere
   créditos por tipo de clase**, y Eneas confirmó que es necesidad real, no contexto de la llamada
   de ventas. El diseño propuesto y lo que falta están en `docs/PENDIENTES.md`.

3. **Clase de prueba.** FitCo marca el plan como «Prueba», lo cuenta en el dashboard y reporta la
   conversión de prueba a membresía. Nexo no tiene el concepto. Para un estudio que hoy vive de
   clases de muestra traídas por Instagram, es un hueco con consecuencias: no se puede medir qué
   porcentaje de las pruebas se convierte.

4. **Origen del cliente.** FitCo lleva *Referido*, *Redes sociales* y *Referencia* por cliente, y
   tiene un reporte de prospectos. `clientes` no tiene nada de eso. Es una columna barata y, con la
   captación saliendo toda de redes, es la única forma de saber qué publicación trae alumnas.

5. **Cargo por no-show.** FitCo lo lleva como columna en el pase de lista. En Nexo la política
   vigente ya castiga: la clase se descuenta del paquete al reservar, así que faltar cuesta la
   clase. Lo que no existe es un **cargo en dinero** ni la distinción entre cancelar a tiempo y no
   presentarse. Eneas pidió explícitamente penalización por no-show y por cancelación tardía.

### No tocan el esquema, pero son operación diaria

6. **Página pública de reservas.** Hoy el portal de la alumna exige sesión iniciada y no hay
   calendario público. FitCo da sitio hospedado **y** un widget incrustable en el sitio propio del
   estudio. Esto conecta directo con el problema que Eneas mencionó —el calendario de la web está
   mal—: mientras el horario se escriba a mano en la web, va a seguir estando mal. Un calendario
   embebido que lea de la misma base es la solución estructural.

7. **Venta y cobro en línea.** Nexo cobra en el estudio. FitCo vende planes por internet con tarjeta
   o con «pago presencial» e instrucciones, y bloquea la reserva hasta que el pago entre. Nexo no
   tiene pasarela de ningún tipo. En la llamada Eneas insistió en conservar el cobro con tarjeta vía
   STP en la web; eso hoy no tiene dónde aterrizar en Nexo.

8. **Banderas en el pase de lista.** Nexo muestra la bandera de salud. Las ocho de FitCo son baratas
   de calcular con lo que ya hay en la base: cumpleaños, deuda, alumna nueva, clase de prueba,
   sesiones agotadas y doble reserva a la misma hora. Las dos últimas son las que evitan un
   problema en recepción.

9. **Correos con plantilla y recordatorios.** Está contemplado en la Etapa 8, pero el alcance ahí
   dice «notificaciones». FitCo muestra que lo que se usa en realidad es un editor con campos
   combinados y recordatorios encadenados. Vale la pena ampliar el alcance de la etapa.

*(Lo que parecía un décimo hueco no lo es: FitCo crea clases con regla de repetición, y
`crearClases()` ya recibe `repetir`, genera la serie semanal y **revisa los empalmes de todas las
fechas antes de crear ninguna**, con el detalle de qué instructor o sala choca. Ahí Nexo está por
delante.)*

### Lo que no conviene copiar

Videoteca on-demand con 107 GB de almacenamiento, CRM con agentes de IA, multiestablecimiento,
tours guiados con NPS dentro del producto —eso es herramienta de un SaaS multicliente, no de un
estudio— y la pantalla de composición corporal y cargas máximas, que es de gimnasio de fuerza. Esta
última es la única discutible: si el estudio quisiera seguimiento de medidas, encaja al lado del
bloque clínico, pero hoy nadie lo ha pedido.

---

## Una pregunta de negocio antes que técnica

En la llamada el esquema de créditos aparece como requerimiento propio: créditos en número **non**
para forzar el uso del área funcional, 22 créditos la clase de pilates, menos la funcional, y un
estudio recién abierto por Insurgentes con cinco instructores y área de reformer más zona funcional
con cuerdas y escalera.

Ese perfil no es el que Nexo tenía modelado. **Eneas confirmó el 1-dic-2026 que el esquema de
créditos es necesidad real del estudio**, no contexto armado para la llamada de ventas. Con eso, el
punto 2 deja de ser una pregunta abierta y pasa a ser el primer cambio de esquema pendiente.

---

## Qué sigue

Lo accionable, en el orden en que yo lo haría:

1. ~~**Créditos por tipo de clase.**~~ **Construido el mismo 1-dic-2026** (commit `e723e63`): la
   columna `tipos_clase.costo_creditos` se edita desde *Catálogo de clases* y arranca en 1, que es
   el comportamiento de siempre. Los números son dato, no código: se cargan cuando el estudio los
   cierre. Nota para quien lea esto después — la pregunta «¿los créditos son necesidad real?» que
   aparece más arriba **ya estaba contestada en el repo**: la entrada *Modelo de créditos* de
   `docs/PENDIENTES.md`, del 24-nov-2026, lo confirma y trae equivalencias provisionales de la
   versión de prueba de `nexopfhub.com` (Reformer 2 créditos; Mat, Funcional y Danza 1). No la vi
   porque leí solo la sección de competencia del archivo, y por eso pregunté de más.
2. Tipo de plan y clase de prueba, que van en el mismo cambio de esquema.
3. Origen del cliente: una columna y un selector, media hora.
4. Las ocho banderas del pase de lista: se calculan con lo que ya hay.
5. Calendario público embebible, que es la respuesta al problema de la web.
6. Pedirle a FitCo la cotización con el desglose de qué módulo cae en qué plan, aunque no se les
   compre: dice qué considera caro el mercado.
