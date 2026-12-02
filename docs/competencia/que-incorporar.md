# Qué incorporar a Nexo — lo mejor de las tres herramientas

Lista única y priorizada de lo que conviene traerse de **FitCo LATAM**, **SpazioFit** y **Fitune**.
Sustituye a `candidatas-fitco.md`, que cubría una sola herramienta; el inventario completo
capacidad por capacidad está en [`comparativo.md`](comparativo.md) y el análisis de cada una en su
propio documento.

**Cómo leer la columna «Coincide».** Cuántas de las tres herramientas traían la función. No es una
votación, pero sí una señal: que tres productos independientes, con dueños y precios distintos,
hayan construido lo mismo quiere decir que el problema es real y no una ocurrencia del vendedor.

**Esfuerzo**: **S** = una sesión de trabajo · **M** = uno o dos días · **L** = varios días o
depende de terceros.

---

## Las seis que yo haría primero

Si hubiera que escoger seis y dejar el resto para después, estas, y en este orden:

| | Función | Por qué estas |
|---|---|---|
| 1 | **Horario público y reserva desde la web** | El estudio abrió hace una semana, no tiene clientes y toda la captación sale de Instagram. Hoy el calendario de la web se escribe a mano y está mal. Es el único hueco que cuesta clientes todos los días. |
| 2 | **Tasa de asistencia y su costo en dinero** | Nexo ya guarda cada reserva y cada falta. Falta la cifra. «60 faltas × $420 = $25,000 al mes» es el número que hace actuar a un socio. |
| 3 | **Origen del contacto y vista de prospectos** | Lo traían FitCo y Fitune. Sin esto no hay forma de saber qué publicación de Instagram trae alumnas, que es justo en lo que se está gastando el dinero. |
| 4 | **Clase de prueba como concepto** | El estudio vive hoy de clases de muestra. Sin marcarlas no se puede medir la conversión, que es **el** número de un negocio recién abierto. |
| 5 | **Mapa de calor de demanda por día y hora** | Un `group by` sobre lo que ya existe. Contesta a qué hora abrir clase y cuándo el área funcional se queda vacía, que es el miedo declarado de los socios. |
| 6 | **Gamificación: racha y ranking** | Lo pidió Eneas por su cuenta antes de que se lo enseñaran. Es la respuesta opuesta a la multa por falta, y hay que escoger una (ver la nota al final). |

---

## Bloque 1 · Se puede hacer ya — no toca el esquema

Todo esto se calcula o se guarda con lo que ya existe en la base.

| # | Función | De dónde | Coincide | Qué resuelve en Nexo | Esf. |
|---|---|---|:--:|---|:--:|
| 1 | **Tasa de asistencia global y su equivalente en dinero** | Fitune | 1 | Nexo ya tiene el % por alumna y la ocupación; falta la cifra del estudio y traducirla a pesos perdidos. | S |
| 2 | **Mapa de calor de demanda por día y hora** | SpazioFit, Fitune | 2 | Nada equivalente. Decide a qué hora abrir clase. | S |
| 3 | **Ocupación media por tipo de clase** | SpazioFit | 1 | Nexo tiene ocupación del periodo, no por tipo. Mide directamente si el área funcional se está llenando. | S |
| 4 | **Banderas en el pase de lista** | FitCo, SpazioFit | 2 | Nexo solo muestra la de salud. Faltan seis que ya se pueden calcular: cumpleaños, deuda, alumna nueva, clase de prueba, créditos agotados y **doble reserva a la misma hora**. Las dos últimas evitan un error en recepción. | S |
| 5 | **Navegar entre clases sin salir del pase de lista** | FitCo, SpazioFit | 2 | Hoy hay que cerrar y volver a la agenda. Se nota cuando se pasa lista cinco veces seguidas. | S |
| 6 | **Plazo mínimo para cancelar, configurable** | SpazioFit | 1 | Hoy se puede cancelar siempre y la clase se descuenta al reservar. El plazo es política del estudio; va en `config`. | S |
| 7 | **Meta mensual con avance** | FitCo | 1 | Nexo muestra ingresos del mes, pero no contra qué. | S |
| 8 | **Notas libres por clase** | FitCo | 1 | `ModalClase` no tiene nada. Una columna y un textarea. | S |
| 9 | **Tipo y folio de comprobante en egresos** | FitCo | 1 | Para conciliar con la contadora. | S |
| 10 | **Periodo comparado con % de crecimiento** | FitCo | 1 | Reportes tiene histórico; falta la comparación que contesta «¿vamos mejor que el mes pasado?». | M |
| 11 | **Reportes con filtros** | Fitune | 1 | Nexo exporta CSV pero no deja armar el reporte. Fitune filtra por servicio, entrenador, fecha, forma de pago. | M |

## Bloque 2 · Decidir antes de correr el esquema en Supabase

Mientras `01-schema.sql` no se haya aplicado, cambiarlo es gratis. Después, cada una es una
migración.

| # | Función | De dónde | Coincide | Qué resuelve en Nexo | Esf. |
|---|---|---|:--:|---|:--:|
| 12 | **Origen del contacto** (referido · redes · Google · walk-in) **y vista de prospectos** | FitCo, Fitune | 2 | `clientes` no tiene nada. Los prospectos son quienes dejaron datos y no compraron: hoy no existen en el sistema. | S / M |
| 13 | **Clase de prueba, contada y reportada aparte** | FitCo, SpazioFit | 2 | No existe el concepto y es de lo que vive el estudio ahora mismo. Habilita el reporte de conversión. | M |
| 14 | **Columna de tipo de plan** | FitCo, SpazioFit | 2 | Hoy el ilimitado se expresa con el centinela `clases_total >= 999`. Funciona, pero un tipo explícito quita el número mágico y habilita las dos de arriba. | M |
| 15 | **Gamificación: racha y ranking visibles para la alumna** | Fitune | 1 | **Pedido de Eneas.** Premiar la asistencia en vez de castigar la falta. Necesita guardar la racha; el ranking ya se calcula. | M |
| 16 | **Restringir un paquete a ciertos tipos de clase** | SpazioFit | 1 | Complementa los créditos, no los sustituye: permite el paquete que simplemente no da acceso al reformer. | M |
| 17 | **La vigencia arranca en la primera reserva** | SpazioFit | 1 | Quita el reclamo de «compré en diciembre y me fui de vacaciones». | S |
| 18 | **Topes de reserva: por día, por semana y activas a la vez** | SpazioFit | 1 | Contra la alumna que aparta cinco clases y va a dos. | M |
| 19 | **Membresía promocional activa pero oculta de la vitrina** | Fitune | 1 | Para el Buen Fin y el enero que el estudio espera: se vende mientras dura, se oculta al terminar, y quien compró conserva el precio. Solo cobra sentido con vitrina pública. | S |
| 20 | **Vigencia mensual** (vence el día del mes, no a los N días) | FitCo | 1 | Pendiente desde el 24-nov. | S |
| 21 | **Suscripción con cobro recurrente y domiciliación** | FitCo, SpazioFit, Fitune | **3** | **Las tres lo traen.** Distinto de un paquete: se renueva solo, no se agota. El modelo se puede dejar listo antes de tener pasarela. | L |
| 22 | **Multa por falta, aplicada al acumular N** | SpazioFit | 1 | **Alternativa excluyente de la #15.** Decisión de negocio antes que de código. | S |
| 23 | **Limitar el paquete por días de la semana y por horas** | SpazioFit | 1 | El paquete de horario valle: más barato a las 11 de la mañana. Herramienta de precio para llenar horas muertas. | M |

## Bloque 3 · Depende del backend, de pasarela o de terceros

| # | Función | De dónde | Coincide | Qué resuelve en Nexo | Esf. |
|---|---|---|:--:|---|:--:|
| 24 | **Horario público y reserva desde la web, sin sesión** | FitCo, Fitune | 2 | El portal exige sesión y no hay horario público. Mientras el calendario de la web se escriba a mano va a seguir estando mal. **La de más valor de toda la lista.** | L |
| 25 | **Enlace compartible con vista previa**, para la biografía de Instagram | Fitune | 1 | Va pegado a la #24 y casi no cuesta aparte. Es por donde entra toda la captación hoy. | S |
| 26 | **Pago presencial con la reserva bloqueada hasta que entre el pago** | FitCo | 1 | **No necesita pasarela.** Da buena parte del beneficio de cobrar en línea por una fracción del costo. | M |
| 27 | **Cobro con tarjeta en línea** | FitCo, Fitune | 2 | Lo que Eneas quiere resolver con STP. Fitune confirma que una pasarela de terceros cobra por transacción: 2.97% + $3 + IVA, más 2% de plataforma en su plan barato. | L |
| 28 | **Correo con plantillas y campañas segmentadas a prospectos** | FitCo, Fitune | 2 | La Etapa 8 dice «notificaciones»; lo que de verdad se usa es un editor con campos combinados y un segmento de «creó perfil y no compró». Conviene ampliar el alcance de la etapa, no abrir otra. | M |
| 29 | **Reserva desde Google Maps** (Google Business) | Fitune | 1 | Para un local de calle frente a Galerías Insurgentes, corta el camino: ni Instagram ni sitio web de por medio. | M |
| 30 | **App instalable (PWA)** | FitCo, Fitune, PR360 | **3** | **Las tres lo traen.** Nexo no tiene manifiesto. Da el ícono en la pantalla del teléfono sin tienda de apps. | M |
| 31 | **Contenido bajo demanda** (videos por categoría) | Fitune | 1 | **Reabierto.** Se había descartado con FitCo por ajeno al negocio, pero Eneas lo pidió él mismo para las tabatas del área funcional y para un paquete híbrido. | L |
| 32 | **Registro de salida del personal** | FitCo | 1 | Nexo tiene check-in del instructor, no salida. Pega en el reporte de nómina. | S |

---

## Lo que Nexo ya tiene, y en qué va por delante

Para no volver a proponerlo. Nexo ya hace: agenda con cuatro vistas y ocupación, repetición de
clases, lista de espera, invitados, mapa de sala, congelamiento, cupones con analítica, punto de
venta **con inventario**, egresos, pagos y cartera, P&L exportable, histórico, nómina, alertas,
portales de alumna e instructor, kiosko, credencial con QR y registro de llegada, expediente
clínico con mapa del cuerpo, y seis temas de color derivados del manual de marca.

Y va **por delante de las tres** en cinco cosas:

| | Nexo | Las otras |
|---|---|---|
| **Expediente clínico con permisos por renglón** | RLS: el instructor ve la bandera, no el diagnóstico | FitCo: una «alerta» genérica · SpazioFit: no existe · Fitune: no apareció |
| **Costo en créditos por tipo de clase** | 2 el reformer, 1 el funcional, configurable en pantalla | Ninguna lo mostró |
| **Credencial con QR y check-in escaneando** | Con hora y vía (`qr`/`codigo`/`manual`) | Fitune lo **no** tiene: el coach marca a mano. Eneas lo preguntó y se lo dijeron |
| **Inventario con stock** | Desde el principio | Fitune vende productos pero no lleva stock; SpazioFit no vende productos |
| **Validación de empalmes de toda la serie** | Antes de crear ninguna clase | Ninguna lo mostró |
| **El dato es del estudio, sin renta mensual** | Netlify + Supabase | $499 a $6,999 al mes, más comisiones |

## Lo que se descarta, y por qué

| Qué | Por qué no |
|---|---|
| **Constructor de sitios web con plantillas e IA** (Fitune) | Es su mejor pieza y no tiene sentido copiarla: Nexo no va a ser un constructor de páginas. Lo que hay que resolver es el calendario público (#24). |
| **Pases corporativos: Total Pass, Wellhub, Fitpass** (Fitune) | No es software, es una decisión de negocio sobre abrir ese canal. Si se toma, lo único que Nexo necesita es marcar el origen de la reserva, que es la #12. |
| **Multiestablecimiento** (FitCo, SpazioFit) | Un estudio. Si abre un segundo local, se reabre. |
| **Matrícula o inscripción obligatoria** (FitCo, SpazioFit) | Decidido el 1-dic-2026: el estudio no cobra inscripción. |
| **Reparto de sesiones por disciplina dentro del plan** (FitCo) | Resuelve lo mismo que los créditos pero al revés. Ya se eligió créditos y está construido. |
| **Composición corporal y cargas máximas** (FitCo) | Es de gimnasio de fuerza. |
| **CRM con agentes de IA** (FitCo) | Resuelve un problema de volumen que cinco instructores no tienen. |
| **Matriz de permisos editable** (PR360) | Tres roles bien hechos valen más, y los de Nexo son por renglón vía RLS, que es lo que corresponde con datos clínicos. |
| **Tours guiados y encuesta NPS dentro del producto** (FitCo) | Herramienta de un SaaS para onboardear a 1,400 clientes. Para un estudio con dueño, es contestarse una encuesta a sí mismo. |

---

## La decisión que hay que tomar antes de programar

**#15 (racha y premio) y #22 (multa por falta) son la misma pregunta con dos respuestas opuestas**,
y no conviene construir las dos. SpazioFit cobra $50 al acumular N faltas; Fitune lleva rachas y
premia al que viene. Eneas se inclinó por la segunda antes de que se la enseñaran —«en lugar de
penalizar, premiar»—, pero también pidió el cargo por no-show en la llamada con FitCo. Es decisión
de Juan Antonio y de los socios, no del código.

Lo que sí es independiente de esa decisión, y debería ir de todos modos, es el **plazo mínimo para
cancelar** (#6): sin plazo, ni el premio ni la multa tienen de dónde agarrarse.
