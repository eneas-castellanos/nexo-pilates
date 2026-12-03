# Qué incorporar a Nexo — nuevas funciones y mejoras

Listado único de lo que conviene traerse de **FitCo LATAM**, **SpazioFit**, **Fitune** y
**CoreAccess**, contrastado contra lo que Nexo ya hace. Son **42 incorporaciones: 23 funciones
nuevas y 19 mejoras** a cosas que la app ya hace y se quedan cortas.

Sustituye a `candidatas-fitco.md`, que cubría una sola herramienta. El inventario completo
capacidad por capacidad está en [`comparativo.md`](comparativo.md), el catálogo por área de la app
en [`catalogo-funcionalidades.md`](catalogo-funcionalidades.md), y el análisis de cada herramienta
en su propio documento.

**Nueva o mejora.** *Nueva* = Nexo no tiene nada que haga eso y hay que construir la capacidad.
*Mejora* = Nexo ya lo hace y se queda corto; se extiende lo que existe. La distinción importa
porque una mejora casi siempre cuesta menos y se nota antes: la pantalla ya está, el dato ya se
guarda, y lo que falta es el campo, la cifra o la regla.

**Coincide.** En cuántas de las cuatro herramientas aparece. No es una votación, pero sí una
señal: que varios productos independientes, con dueños y precios distintos, hayan construido lo
mismo quiere decir que el problema es real y no una ocurrencia del vendedor.

**Depende de.** `—` no toca nada: se calcula o se guarda con lo que ya existe · `esquema` conviene
decidirlo **antes** de correr `01-schema.sql` en Supabase, porque después es una migración ·
`backend` necesita Supabase, pasarela o un tercero.

**Esfuerzo.** **S** = una sesión de trabajo · **M** = uno o dos días · **L** = varios días o
depende de terceros.

---

## Las seis que yo haría primero

Si hubiera que escoger seis y dejar el resto para después, estas, y en este orden:

| | Qué | Nueva o mejora | Por qué estas |
|---|---|---|---|
| 1 | **Horario público y reserva desde la web** (#34) | Nueva | El estudio abrió hace poco, no tiene clientes y toda la captación sale de Instagram. Hoy el calendario de la web se escribe a mano y está mal. Es el único hueco que cuesta clientes todos los días. Lo traen tres de las cuatro. |
| 2 | **Tasa de asistencia y su costo en dinero** (#1) | Mejora | Nexo ya guarda cada reserva y cada falta. Falta la cifra. «60 faltas × $420 = $25,000 al mes» es el número que hace actuar a un socio; CoreAccess la pone como cuarta cifra de su tablero. |
| 3 | **Mapa de calor de demanda por día y hora** (#2) | Nueva | **Tres de las cuatro lo traen.** Un `group by` sobre lo que ya existe. Contesta a qué hora abrir clase y cuándo el área funcional se queda vacía, que es el miedo declarado de los socios. |
| 4 | **Origen del contacto y vista de prospectos** (#14) | Nueva | Tres de las cuatro. Sin esto no hay forma de saber qué publicación de Instagram trae alumnas, que es justo en lo que se está gastando el dinero. |
| 5 | **Clase de prueba como concepto** (#15) | Nueva | Tres de las cuatro, y en dos es una simple casilla del plan. El estudio vive hoy de clases de muestra; sin marcarlas no se puede medir la conversión, que es **el** número de un negocio recién abierto. |
| 6 | **Plazo mínimo para cancelar** (#7) | Mejora | Va de todos modos, se decida premiar la racha o cobrar la falta, y arregla una injusticia que ya existe: hoy cancelar con tres días cuesta lo mismo que no llegar. **Construido el 3-dic-2026** en la versión 2 (`config.min_cancela`); se entrega en 0, o sea sin cambio, hasta que el estudio teclee su plazo. |

La sexta era la gamificación (#18) y bajó de la lista: está **bloqueada por una decisión de
negocio** que no es del código. Ver la última sección.

---

## A · Funciones nuevas — Nexo no tiene nada equivalente

| # | Función | De dónde | Coincide | Qué resuelve | Depende de | Esf. |
|---|---|---|:--:|---|:--:|:--:|
| 2 | **Mapa de calor de demanda por día y hora** | SpazioFit, Fitune, CoreAccess | **3** | A qué hora abrir una clase nueva, y cuándo el área funcional se queda vacía. Es la decisión que un estudio recién abierto toma cada mes. | — | S |
| 4 | **Frecuencia de visita** (visitas por alumna en el periodo) | CoreAccess | 1 | Una sola cifra que dice si las alumnas vienen o solo pagan. Sale de las reservas que ya existen. | — | S |
| 8 | **Regalo de cumpleaños automático** | CoreAccess | 1 | Nexo ya sabe quién cumple años y ya tiene cupones, pero nada los une: falta el código personal con descuento y N días para usarlo. De las que se notan y casi no cuestan. | — | S |
| 10 | **Notas libres por clase** | FitCo | 1 | `ModalClase` no tiene dónde escribir «se rompió el muelle del reformer 3». Una columna y un `textarea`. | — | S |
| 14 | **Origen del contacto y vista de prospectos** | FitCo, Fitune, CoreAccess | **3** | `clientes` no guarda de dónde llegó nadie, y los prospectos —quien dejó datos y no compró— simplemente no existen en el sistema. | esquema | S / M |
| 15 | **Clase de prueba, contada y reportada aparte** | FitCo, SpazioFit, CoreAccess | **3** | No existe el concepto, y es de lo que vive el estudio ahora mismo. En CoreAccess es una casilla del plan: «es una clase de prueba (uso único)». Habilita el reporte de conversión. | esquema | M |
| 18 | **Gamificación: racha y ranking visibles para la alumna** | Fitune, CoreAccess | 2 | **Pedido de Eneas.** Premiar la asistencia en vez de castigar la falta. Hay que guardar la racha; el ranking ya se calcula. CoreAccess además **congela** la racha, que es la salida amable para quien se enferma. **Bloqueada por decisión.** | esquema | M |
| 19 | **Restringir un paquete a ciertos tipos de clase** | SpazioFit, CoreAccess | 2 | Complementa los créditos, no los sustituye: permite el paquete que simplemente no da acceso al reformer. | esquema | M |
| 21 | **Topes de reserva: por día, por semana y activas a la vez** | SpazioFit, CoreAccess | 2 | Contra la alumna que aparta cinco clases y va a dos. Hoy no hay ningún tope. | esquema | M |
| 22 | **Limitar el paquete por días de la semana y por horas** | SpazioFit, CoreAccess | 2 | El paquete de horario valle: más barato a las 11 de la mañana. CoreAccess lo da con preajustes hechos —Mañana · Tarde · Noche · Hora valle—, que es la mitad del trabajo. | esquema | M |
| 23 | **Apertura de reservas distinta por plan** | CoreAccess | 1 | El plan caro abre las reservas antes que el resto. **La mejor idea comercial que salió en cuatro demos**: premia al que paga más sin quitarle el lugar a nadie, y no cuesta nada operarlo. | esquema | M |
| 27 | **Suscripción con cobro recurrente y domiciliación** | las cuatro | **4** | **Las cuatro lo traen.** Distinto de un paquete: se renueva solo, no se agota. El modelo se puede dejar listo antes de tener pasarela. | esquema | L |
| 28 | **Multa por falta, aplicada al acumular N** | SpazioFit, CoreAccess | 2 | **Alternativa excluyente de la #18. Bloqueada por la misma decisión.** | esquema | S |
| 30 | **Insignias y reconocimiento para los instructores** | CoreAccess | 1 | Va pegado a la #18 y lo venden como medida contra la rotación, que es un problema real de los estudios. | esquema | S |
| 31 | **Calificación de la clase por la alumna** (estrellas, comentario, fotos) | CoreAccess | 1 | Es la única señal de calidad que no depende de que alguien se queje. Con cinco instructoras nuevas, dice cuál funciona antes de que se note en las bajas. | esquema | M |
| 32 | **Eventos como objeto del sistema** | CoreAccess | 1 | El estudio ya organiza experiencias sociales —la del café— y hoy no hay dónde registrarlas, cobrarlas ni saber quién fue. | esquema | L |
| 34 | **Horario público y reserva desde la web, sin sesión** | FitCo, Fitune, CoreAccess | **3** | El portal exige sesión y no hay horario público. Mientras el calendario de la web se escriba a mano va a seguir estando mal. **La de más valor de toda la lista.** | backend | L |
| 35 | **Enlace compartible con vista previa**, para la biografía de Instagram | Fitune | 1 | Va pegado a la #34 y casi no cuesta aparte. Es por donde entra toda la captación hoy. | backend | S |
| 36 | **Pago presencial con la reserva bloqueada hasta que entre el pago** | FitCo, CoreAccess | 2 | **No necesita pasarela.** La alumna declara desde la app que pagará en el estudio, el administrador recibe el aviso y libera el paquete al confirmar. Da buena parte del beneficio de cobrar en línea por una fracción del costo. | backend | M |
| 37 | **Cobro con tarjeta en línea** | FitCo, Fitune, CoreAccess | **3** | Lo que Eneas quiere resolver con STP. Ojo con el costo real: la pasarela cobra por transacción y, encima, las plataformas cobran lo suyo (Fitune 2%, CoreAccess 2% o 1% según el plan). | backend | L |
| 39 | **Reserva desde Google Maps** (Google Business) | Fitune | 1 | Para un local de calle frente al Liverpool de Insurgentes, corta el camino: ni Instagram ni sitio web de por medio. | backend | M |
| 40 | **App instalable (PWA)** | FitCo, Fitune, CoreAccess, PR360 | **4** | **Las cuatro lo traen**, y la de CoreAccess —que es la que más presume de app— también es una web app instalable, no una app de las tiendas. Nexo no tiene manifiesto. | backend | M |
| 41 | **Contenido bajo demanda** (videos por colección) | Fitune, CoreAccess | 2 | **Reabierto.** Se había descartado con FitCo por ajeno al negocio, pero Eneas lo pidió él mismo, dos veces, para las tabatas del área funcional. | backend | L |

## B · Mejoras — Nexo ya lo hace y se queda corto

| # | Mejora | De dónde | Coincide | Qué hace Nexo hoy | Qué le falta | Depende de | Esf. |
|---|---|---|:--:|---|---|:--:|:--:|
| 1 | **Tasa de asistencia del estudio, y en pesos** | Fitune, CoreAccess | 2 | Porcentaje de asistencia por alumna y ocupación del periodo. | La cifra del estudio completo y su traducción a pesos perdidos. | — | S |
| 3 | **Ocupación por tipo de clase** | SpazioFit, CoreAccess | 2 | Ocupación del periodo, en global. | Partirla por tipo, con la más llena y la más vacía. Mide si el área funcional se está llenando. | — | S |
| 5 | **Banderas en el pase de lista** | FitCo, SpazioFit, CoreAccess | **3** | Una sola bandera: la de salud. | Seis que ya se pueden calcular: cumpleaños, deuda, alumna nueva, clase de prueba, créditos agotados y **doble reserva a la misma hora**. Las dos últimas evitan un error en recepción. | — | S |
| 6 | **Navegar entre clases sin salir del pase de lista** | FitCo, SpazioFit | 2 | El pase de lista se abre desde la agenda y hay que cerrarlo para ir a otra clase. | Pasar a la siguiente desde dentro. Se nota cuando se pasa lista cinco veces seguidas. | — | S |
| 7 | **Plazo mínimo para cancelar, configurable** | SpazioFit, CoreAccess | 2 | ~~Se puede cancelar siempre, y la clase se descuenta al reservar sin devolverse nunca.~~ **Hecho (3-dic-2026).** | `config.min_cancela` en minutos, tecleado en Respaldo; 0 = la regla de siempre. Recepción puede devolver fuera de plazo como decisión explícita. Queda abierto el plazo **por paquete**. | — | ✔ |
| 9 | **Meta mensual con avance** | FitCo | 1 | Ingresos del mes. | Contra qué. La meta y la barra de avance. | — | S |
| 11 | **Tipo y folio de comprobante en egresos** | FitCo | 1 | Egresos con categoría, monto y fecha. | Los dos campos que la contadora necesita para conciliar. | — | S |
| 12 | **Periodo comparado, con % de crecimiento** | FitCo, CoreAccess | 2 | Histórico mes por mes en Reportes. | La comparación que contesta «¿vamos mejor que el mes pasado?». CoreAccess la pone junto a cada cifra del tablero. | — | M |
| 13 | **Reportes con filtros** | Fitune | 1 | Exporta CSV del P&L y del histórico. | Armar el reporte antes de exportarlo: por tipo de clase, instructora, fecha y forma de pago. | — | M |
| 16 | **Tipo de plan explícito, en vez del centinela** | FitCo, SpazioFit, CoreAccess | **3** | El ilimitado se expresa con `clases_total >= 999`. | Una columna de tipo. Quita el número mágico y habilita la clase de prueba y la suscripción. | esquema | M |
| 17 | **Política del estudio con excepción por paquete** | CoreAccess | 1 | Cada regla nueva entraría como un campo suelto en el formulario del paquete. | **Es un patrón de diseño, no una función.** CoreAccess resuelve cada regla con tres botones —Heredar · Ilimitado · Personalizado— y debajo una frase: «Resultado: usa la política del estudio». Es la forma en que deberían entrar las reglas #7, #19 a #23 y #26, en vez de siete campos sueltos. | esquema | S |
| 20 | **Vigencia que arranca en la primera reserva, como propiedad del paquete** | SpazioFit, CoreAccess | 2 | Ya se ofrece **al vender**: *Al primer uso · Hoy · Fecha específica*, y recomienda el primero cuando la alumna todavía tiene clases. | Que sea del paquete y no una decisión de cada venta, para que no dependa de que quien vende se acuerde. | esquema | S |
| 24 | **Membresía activa pero oculta de la vitrina** | Fitune, CoreAccess | 2 | `paquetes.activo` lo esconde y además deja de venderse. | Distinguir «ya no se vende» de «ya no vale»: para el Buen Fin, el *friends and family* que Eneas preguntó y el enero que el estudio espera, quien compró conserva el precio. | esquema | S |
| 25 | **Fecha de inicio fija para todos, como propiedad del plan** | CoreAccess | 1 | La *Fecha específica* existe al vender, una venta a la vez. | Que el plan la traiga: preventa, plan fundador, reto de enero. Todos empiezan el día 4 aunque hayan comprado en diciembre. | esquema | S |
| 26 | **Vigencia mensual** (vence el día del mes, no a los N días) | FitCo, CoreAccess | 2 | `vigencia_dias`, siempre contados. | El vencimiento por día del mes. Pendiente desde el 24-nov. | esquema | S |
| 29 | **Nómina con modelos que se suman y bonos** | CoreAccess | 1 | Paga por clase **o** fijo, uno de los dos (`profesores.pago_tipo`). | Que se sumen cuatro —tarifa por clase, monto por asistente, **% del ingreso de la clase**, sueldo fijo— más bono por clase llena y por número de clases en el corte. Con cinco instructoras, el % del ingreso es el esquema que alinea al instructor con la ocupación. | esquema | M |
| 33 | **Pedidos de tienda para recoger después de clase** | CoreAccess | 1 | Punto de venta con inventario, en el mostrador. | Un estado más en la venta: pedido hecho desde la app, entregado al salir. | esquema | M |
| 38 | **Correo y avisos con plantillas y segmentos** | FitCo, Fitune, CoreAccess | **3** | Avisos en la app, y la Etapa 8 planeada como «notificaciones». | Lo que de verdad se usa: editor con campos combinados, etiquetas y un segmento de «creó perfil y no compró». Conviene **ampliar el alcance de la Etapa 8**, no abrir otra. | backend | M |
| 42 | **Registro de salida del personal** | FitCo | 1 | Check-in del instructor, 30 minutos antes de su clase. | La salida. Pega directo en el reporte de nómina. | backend | S |

---

## Orden propuesto

**Ola 1 — se puede hoy, no toca el esquema.** Trece incorporaciones, casi todas de una sesión, y
se sienten de inmediato porque son las pantallas que el estudio mira todos los días: #2 mapa de
calor · #1 tasa de asistencia en pesos · #3 ocupación por tipo · #5 banderas del pase de lista ·
#7 plazo de cancelación *(ya en el chat de la versión 2)* · #8 cumpleaños automático · #6 navegar
entre clases · #4 frecuencia de visita · #9 meta mensual · #10 notas por clase · #11 folio en
egresos · #12 periodo comparado · #13 reportes con filtros.

**Ola 2 — decidir antes de correr `01-schema.sql` en Supabase.** Mientras el esquema no se haya
aplicado, cambiarlo es gratis; después, cada una es una migración. Van primero las dos que
habilitan al resto: **#16 tipo de plan** —quita el centinela `999`— y **#17 el patrón de
Heredar · Ilimitado · Personalizado**, porque define cómo entran siete reglas en vez de siete
campos sueltos. Luego #14 origen y prospectos · #15 clase de prueba · #19 a #26 las reglas de
paquete · #29 nómina · #33 pedidos de tienda · #30 a #32 lo demás.

**Ola 3 — cuando haya backend, pasarela o terceros.** Empieza por la que más vale de todo el
listado: **#34 horario público con reserva**, y pegado **#35 el enlace para Instagram**. Después
#36 pago presencial bloqueado —que no necesita pasarela y da buena parte del beneficio—, #38
correo con plantillas dentro de la Etapa 8, #40 PWA, #37 cobro con tarjeta, #39 Google Maps, #41
contenido bajo demanda y #42 salida del personal.

**Bloqueadas por una decisión de negocio**: #18 racha y ranking, #28 multa por falta, y #30
insignias, que va pegada a la #18. No se programa ninguna hasta que Juan Antonio y los socios
decidan. Ver la última sección.

---

## Lo que Nexo ya tiene, y en qué va por delante

Para no volver a proponerlo. Nexo ya hace: agenda con cuatro vistas y ocupación, repetición de
clases, lista de espera, invitados, mapa de sala, congelamiento, cupones con analítica, punto de
venta **con inventario**, egresos, pagos y cartera, P&L exportable, histórico, nómina, alertas,
portales de alumna e instructor, kiosko, credencial con QR y registro de llegada, expediente
clínico con mapa del cuerpo, y seis temas de color derivados del manual de marca.

Y va **por delante de las cuatro** en esto:

| | Nexo | Las otras |
|---|---|---|
| **Costo en créditos por tipo de clase** | 2 el reformer, 1 el funcional, configurable en pantalla | Ninguna lo tiene. CoreAccess lo dijo con todas sus letras: **ningún estudio lo usa** y habría que desarrollarlo, «2 a 3 semanas» sin compromiso |
| **Expediente clínico con permisos por renglón** | RLS: el instructor ve la bandera, no el diagnóstico | FitCo: una «alerta» genérica · SpazioFit: no existe · Fitune y CoreAccess: no apareció |
| **Un paquete paga la clase completa o no la paga** | Regla deliberada, no un efecto | Ninguna lo plantea |
| **Credencial con QR y check-in escaneando** | Con hora y vía (`qr`/`codigo`/`manual`) | CoreAccess escanea también; Fitune **no**: el coach marca a mano, Eneas lo preguntó y se lo dijeron |
| **Validación de empalmes de toda la serie** | Antes de crear ninguna clase | Ninguna lo mostró |
| **El dato es del estudio, sin renta mensual** | Netlify + Supabase | De $499 a $6,999 al mes, más comisión por cobro, más tope de miembros activos |

## Lo que se descarta, y por qué

| Qué | Por qué no |
|---|---|
| **Constructor de sitios web con plantillas** (Fitune, CoreAccess) | Es su mejor pieza comercial y no tiene sentido copiarla: Nexo no va a ser un constructor de páginas. Lo que hay que resolver es el calendario público (#34). |
| **Módulo de nutrición** (CoreAccess) | Ni ellos lo tienen probado: ningún estudio lo usa. Si algún día entra la nutrióloga, es un proyecto aparte. |
| **Asistente virtual con IA sobre los datos del estudio** (CoreAccess) | No se vio funcionando, y resuelve un problema de interpretación que un estudio con tres salones no tiene: los números caben en una pantalla. |
| **Pases corporativos: Total Pass, Wellhub, Fitpass** (Fitune, CoreAccess) | No es software, es una decisión de negocio sobre abrir ese canal. Si se toma, lo único que Nexo necesita es marcar el origen de la reserva, que es la #14. |
| **Multiestablecimiento** (FitCo, SpazioFit, CoreAccess) | Un estudio. Si abre un segundo local, se reabre. |
| **Matrícula o inscripción obligatoria** (FitCo, SpazioFit, CoreAccess) | Decidido el 1-dic-2026: el estudio no cobra inscripción. |
| **Reparto de sesiones por disciplina dentro del plan** (FitCo) | Resuelve lo mismo que los créditos pero al revés. Ya se eligió créditos y está construido. |
| **Composición corporal y cargas máximas** (FitCo) | Es de gimnasio de fuerza. |
| **CRM con agentes de IA** (FitCo) | Resuelve un problema de volumen que cinco instructores no tienen. |
| **Matriz de permisos editable** (PR360, CoreAccess) | Tres roles bien hechos valen más, y los de Nexo son por renglón vía RLS, que es lo que corresponde con datos clínicos. |
| **Tours guiados y encuesta NPS dentro del producto** (FitCo) | Herramienta de un SaaS para onboardear a 1,400 clientes. Para un estudio con dueño, es contestarse una encuesta a sí mismo. |

---

## La decisión que hay que tomar antes de programar

**#18 (racha y premio) y #28 (multa por falta) son la misma pregunta con dos respuestas
opuestas**, y no conviene construir las dos: una app que te felicita por tu racha y en la misma
pantalla te cobra $50 por un día malo no se siente generosa ni firme, se siente arbitraria.
SpazioFit cobra $50 al acumular N faltas y CoreAccess vende «cargo por cancelación anticipada»
desde su plan más barato; Fitune y CoreAccess llevan rachas y premian al que viene. Eneas se
inclinó por premiar antes de que se lo enseñaran —«en lugar de penalizar, premiar»—, pero también
pidió el cargo por no-show en la llamada con FitCo. Es decisión de Juan Antonio y de los socios,
no del código.

Conviene saber de dónde se parte: **hoy Nexo ya castiga la falta al 100%**. La clase se descuenta
al reservar y cancelar no la devuelve (`cancelarReserva` y `cancelarComoAlumno` lo dicen en el
mensaje: «la clase se descontó del paquete»), sin importar si avisó con dos días o no llegó. Es
más duro que la multa de $50 de SpazioFit, y además no distingue a quien avisa de quien no.

Por eso lo que **va de todos modos, gane la racha o la multa, es el plazo mínimo para cancelar**
(#7): con un plazo, cancelar a tiempo devuelve el crédito y la falta pasa a costar lo que el
estudio decida. Sin plazo, ni el premio ni la multa tienen de dónde agarrarse, y la regla actual
castiga por igual a la alumna cumplida y a la que no avisa. Esa pieza ya está traspasada al chat
de la versión 2.
