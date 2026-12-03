# Qué incorporar a Nexo — lo mejor de las cuatro herramientas

Lista única y priorizada de lo que conviene traerse de **FitCo LATAM**, **SpazioFit**, **Fitune** y
**CoreAccess**. Sustituye a `candidatas-fitco.md`, que cubría una sola herramienta; el inventario
completo capacidad por capacidad está en [`comparativo.md`](comparativo.md) y el análisis de cada
una en su propio documento.

**Cómo leer la columna «Coincide».** En cuántas de las cuatro herramientas aparece la función. No
es una votación, pero sí una señal: que varios productos independientes, con dueños y precios
distintos, hayan construido lo mismo quiere decir que el problema es real y no una ocurrencia del
vendedor.

**Esfuerzo**: **S** = una sesión de trabajo · **M** = uno o dos días · **L** = varios días o
depende de terceros.

---

## Las seis que yo haría primero

Si hubiera que escoger seis y dejar el resto para después, estas, y en este orden:

| | Función | Por qué estas |
|---|---|---|
| 1 | **Horario público y reserva desde la web** | El estudio abrió hace una semana, no tiene clientes y toda la captación sale de Instagram. Hoy el calendario de la web se escribe a mano y está mal. Es el único hueco que cuesta clientes todos los días. Lo traen tres de las cuatro. |
| 2 | **Tasa de asistencia y su costo en dinero** | Nexo ya guarda cada reserva y cada falta. Falta la cifra. «60 faltas × $420 = $25,000 al mes» es el número que hace actuar a un socio; CoreAccess la pone como cuarta cifra de su tablero. |
| 3 | **Mapa de calor de demanda por día y hora** | **Tres de las cuatro lo traen.** Un `group by` sobre lo que ya existe. Contesta a qué hora abrir clase y cuándo el área funcional se queda vacía, que es el miedo declarado de los socios. |
| 4 | **Origen del contacto y vista de prospectos** | Tres de las cuatro. Sin esto no hay forma de saber qué publicación de Instagram trae alumnas, que es justo en lo que se está gastando el dinero. |
| 5 | **Clase de prueba como concepto** | Tres de las cuatro, y en dos es una simple casilla del plan. El estudio vive hoy de clases de muestra; sin marcarlas no se puede medir la conversión, que es **el** número de un negocio recién abierto. |
| 6 | **Gamificación: racha y ranking** | Lo pidió Eneas por su cuenta antes de que se lo enseñaran, y las dos últimas herramientas lo traen. Es la respuesta opuesta a la multa por falta, y hay que escoger una (ver la nota al final). |

---

## Bloque 1 · Se puede hacer ya — no toca el esquema

Todo esto se calcula o se guarda con lo que ya existe en la base.

| # | Función | De dónde | Coincide | Qué resuelve en Nexo | Esf. |
|---|---|---|:--:|---|:--:|
| 1 | **Tasa de asistencia global y su equivalente en dinero** | Fitune, CoreAccess | 2 | Nexo ya tiene el % por alumna y la ocupación; falta la cifra del estudio y traducirla a pesos perdidos. | S |
| 2 | **Mapa de calor de demanda por día y hora** | SpazioFit, Fitune, CoreAccess | **3** | Nada equivalente. Decide a qué hora abrir clase. | S |
| 3 | **Ocupación media por tipo de clase, con la más llena y la más vacía** | SpazioFit, CoreAccess | 2 | Nexo tiene ocupación del periodo, no por tipo. Mide directamente si el área funcional se está llenando. | S |
| 4 | **Frecuencia de visita** (visitas por alumna en el periodo) | CoreAccess | 1 | Una sola cifra que dice si las alumnas vienen o solo pagan. Se calcula con las reservas que ya existen. | S |
| 5 | **Banderas en el pase de lista** | FitCo, SpazioFit, CoreAccess | **3** | Nexo solo muestra la de salud. Faltan seis que ya se pueden calcular: cumpleaños, deuda, alumna nueva, clase de prueba, créditos agotados y **doble reserva a la misma hora**. Las dos últimas evitan un error en recepción. | S |
| 6 | **Navegar entre clases sin salir del pase de lista** | FitCo, SpazioFit | 2 | Hoy hay que cerrar y volver a la agenda. Se nota cuando se pasa lista cinco veces seguidas. | S |
| 7 | **Plazo mínimo para cancelar, configurable** | SpazioFit, CoreAccess | 2 | Hoy se puede cancelar siempre y la clase se descuenta al reservar. El plazo es política del estudio; va en `config`. | S |
| 8 | **Regalo de cumpleaños automático** | CoreAccess | 1 | Nexo ya sabe quién cumple años y ya tiene cupones: falta unirlos. Un código personal, con descuento y N días para usarlo. De las que se notan y casi no cuestan. | S |
| 9 | **Meta mensual con avance** | FitCo | 1 | Nexo muestra ingresos del mes, pero no contra qué. | S |
| 10 | **Notas libres por clase** | FitCo | 1 | `ModalClase` no tiene nada. Una columna y un textarea. | S |
| 11 | **Tipo y folio de comprobante en egresos** | FitCo | 1 | Para conciliar con la contadora. | S |
| 12 | **Periodo comparado con % de crecimiento** | FitCo, CoreAccess | 2 | Reportes tiene histórico; falta la comparación que contesta «¿vamos mejor que el mes pasado?». CoreAccess la pone junto a cada cifra del tablero. | M |
| 13 | **Reportes con filtros** | Fitune | 1 | Nexo exporta CSV pero no deja armar el reporte. Fitune filtra por servicio, entrenador, fecha, forma de pago. | M |

## Bloque 2 · Decidir antes de correr el esquema en Supabase

Mientras `01-schema.sql` no se haya aplicado, cambiarlo es gratis. Después, cada una es una
migración.

| # | Función | De dónde | Coincide | Qué resuelve en Nexo | Esf. |
|---|---|---|:--:|---|:--:|
| 14 | **Origen del contacto** (referido · redes · Google · walk-in) **y vista de prospectos** | FitCo, Fitune, CoreAccess | **3** | `clientes` no tiene nada. Los prospectos son quienes dejaron datos y no compraron: hoy no existen en el sistema. | S / M |
| 15 | **Clase de prueba, contada y reportada aparte** | FitCo, SpazioFit, CoreAccess | **3** | No existe el concepto y es de lo que vive el estudio ahora mismo. En CoreAccess es una casilla del plan: «es una clase de prueba (uso único)». Habilita el reporte de conversión. | M |
| 16 | **Columna de tipo de plan** | FitCo, SpazioFit, CoreAccess | **3** | Hoy el ilimitado se expresa con el centinela `clases_total >= 999`. Un tipo explícito quita el número mágico y habilita las dos de arriba. | M |
| 17 | **Política del estudio con excepción por paquete, y la línea que dice cuál quedó** | CoreAccess | 1 | **Esto es diseño, no una función.** CoreAccess resuelve cada regla con tres botones —Heredar · Ilimitado · Personalizado— y debajo una frase: «Resultado: usa la política del estudio». Es el patrón con el que deberían entrar las reglas #19 a #24, en vez de un campo suelto por paquete. | S |
| 18 | **Gamificación: racha y ranking visibles para la alumna** | Fitune, CoreAccess | 2 | **Pedido de Eneas.** Premiar la asistencia en vez de castigar la falta. Necesita guardar la racha; el ranking ya se calcula. CoreAccess además **congela** la racha, que es la salida amable para quien se enferma. | M |
| 19 | **Restringir un paquete a ciertos tipos de clase** | SpazioFit, CoreAccess | 2 | Complementa los créditos, no los sustituye: permite el paquete que simplemente no da acceso al reformer. | M |
| 20 | **La vigencia arranca en la primera reserva** | SpazioFit, CoreAccess | 2 | Quita el reclamo de «compré en diciembre y me fui de vacaciones». | S |
| 21 | **Topes de reserva: por día, por semana y activas a la vez** | SpazioFit, CoreAccess | 2 | Contra la alumna que aparta cinco clases y va a dos. | M |
| 22 | **Limitar el paquete por días de la semana y por horas** | SpazioFit, CoreAccess | 2 | El paquete de horario valle: más barato a las 11 de la mañana. CoreAccess lo da con preajustes hechos —Mañana · Tarde · Noche · Hora valle—, que es la mitad del trabajo. | M |
| 23 | **Apertura de reservas distinta por plan** | CoreAccess | 1 | El plan caro abre las reservas antes que el resto. **La mejor idea comercial que salió en cuatro demos**: premia al que paga más sin quitarle el lugar a nadie, y no cuesta nada operarlo. | M |
| 24 | **Membresía promocional activa pero oculta de la vitrina** | Fitune, CoreAccess | 2 | Para el Buen Fin, el *friends and family* que Eneas preguntó, y el enero que el estudio espera: se vende mientras dura, se oculta al terminar, y quien compró conserva el precio. | S |
| 25 | **Plan con fecha de inicio fija para todos** (arranque en grupo) | CoreAccess | 1 | Preventa, plan fundador, reto de enero: todos empiezan el día 4 aunque hayan comprado en diciembre, y el primer cargo cae ese día. | S |
| 26 | **Vigencia mensual** (vence el día del mes, no a los N días) | FitCo, CoreAccess | 2 | Pendiente desde el 24-nov. | S |
| 27 | **Suscripción con cobro recurrente y domiciliación** | las cuatro | **4** | **Las cuatro lo traen.** Distinto de un paquete: se renueva solo, no se agota. El modelo se puede dejar listo antes de tener pasarela. | L |
| 28 | **Multa por falta, aplicada al acumular N** | SpazioFit, CoreAccess | 2 | **Alternativa excluyente de la #18.** Decisión de negocio antes que de código. | S |
| 29 | **Nómina con modelos que se suman y bonos automáticos** | CoreAccess | 1 | Hoy Nexo paga por clase **o** fijo, uno de los dos. CoreAccess suma cuatro —por clase, por asistente, % del ingreso de la clase, sueldo fijo— más bono por clase llena y bono por número de clases en el corte. Con cinco instructoras y un funcional, el % del ingreso es el esquema que alinea al instructor con la ocupación. | M |
| 30 | **Insignias y reconocimiento para los instructores** | CoreAccess | 1 | Va pegado a la #18 y lo venden como medida contra la rotación, que es un problema real de los estudios. | S |
| 31 | **Calificación de la clase por la alumna** (estrellas, comentario, fotos) | CoreAccess | 1 | Es la única señal de calidad que no depende de que alguien se queje. Con cinco instructoras nuevas, dice cuál funciona antes de que se note en las bajas. | M |
| 32 | **Eventos como objeto del sistema** | CoreAccess | 1 | El estudio ya organiza experiencias sociales —la del café— y hoy no hay dónde registrarlas, cobrarlas ni saber quién fue. CoreAccess les da módulo propio y los deja comprar con cupón. | L |
| 33 | **Pedidos de tienda para recoger después de clase** | CoreAccess | 1 | Nexo ya tiene inventario y punto de venta; esto es un estado más en la venta. | M |

## Bloque 3 · Depende del backend, de pasarela o de terceros

| # | Función | De dónde | Coincide | Qué resuelve en Nexo | Esf. |
|---|---|---|:--:|---|:--:|
| 34 | **Horario público y reserva desde la web, sin sesión** | FitCo, Fitune, CoreAccess | **3** | El portal exige sesión y no hay horario público. Mientras el calendario de la web se escriba a mano va a seguir estando mal. **La de más valor de toda la lista.** | L |
| 35 | **Enlace compartible con vista previa**, para la biografía de Instagram | Fitune | 1 | Va pegado a la #34 y casi no cuesta aparte. Es por donde entra toda la captación hoy. | S |
| 36 | **Pago presencial con la reserva bloqueada hasta que entre el pago** | FitCo, CoreAccess | 2 | **No necesita pasarela.** En CoreAccess la alumna declara desde la app que pagará en el estudio, el administrador recibe el aviso y libera el paquete al confirmar. Da buena parte del beneficio de cobrar en línea por una fracción del costo. | M |
| 37 | **Cobro con tarjeta en línea** | FitCo, Fitune, CoreAccess | **3** | Lo que Eneas quiere resolver con STP. Ojo con el costo real: la pasarela cobra por transacción y, encima, las plataformas cobran lo suyo (Fitune 2%, CoreAccess 2% o 1% según el plan). | L |
| 38 | **Correo y avisos con plantillas y segmentos** | FitCo, Fitune, CoreAccess | **3** | La Etapa 8 dice «notificaciones»; lo que de verdad se usa es un editor con campos combinados, etiquetas y un segmento de «creó perfil y no compró». Conviene ampliar el alcance de la etapa, no abrir otra. | M |
| 39 | **Reserva desde Google Maps** (Google Business) | Fitune | 1 | Para un local de calle frente al Liverpool de Insurgentes, corta el camino: ni Instagram ni sitio web de por medio. | M |
| 40 | **App instalable (PWA)** | FitCo, Fitune, CoreAccess, PR360 | **4** | **Las cuatro lo traen**, y la de CoreAccess —que es la que más presume de app— también es una web app instalable, no una app de las tiendas. Nexo no tiene manifiesto. | M |
| 41 | **Contenido bajo demanda** (videos por colección) | Fitune, CoreAccess | 2 | **Reabierto.** Se había descartado con FitCo por ajeno al negocio, pero Eneas lo pidió él mismo, dos veces, para las tabatas del área funcional. | L |
| 42 | **Registro de salida del personal** | FitCo | 1 | Nexo tiene check-in del instructor, no salida. Pega en el reporte de nómina. | S |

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
opuestas**, y no conviene construir las dos. SpazioFit cobra $50 al acumular N faltas y CoreAccess
vende «cargo por cancelación anticipada» desde su plan más barato; Fitune y CoreAccess llevan
rachas y premian al que viene. Eneas se inclinó por premiar antes de que se lo enseñaran —«en
lugar de penalizar, premiar»—, pero también pidió el cargo por no-show en la llamada con FitCo. Es
decisión de Juan Antonio y de los socios, no del código.

Conviene saber de dónde se parte: **hoy Nexo ya castiga la falta al 100%**. La clase se descuenta
al reservar y cancelar no la devuelve (`cancelarReserva` y `cancelarComoAlumno` lo dicen en el
mensaje: «la clase se descontó del paquete»), sin importar si avisó con dos días o no llegó. Es
más duro que la multa de $50 de SpazioFit, y además no distingue a quien avisa de quien no.

Por eso lo que **va de todos modos, gane la racha o la multa, es el plazo mínimo para cancelar**
(#7): con un plazo, cancelar a tiempo devuelve el crédito y la falta pasa a costar lo que el
estudio decida. Sin plazo, ni el premio ni la multa tienen de dónde agarrarse, y la regla actual
castiga por igual a la alumna cumplida y a la que no avisa.
