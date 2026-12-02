# Fitune

Tercera herramienta evaluada. Sesión del 1-dic-2026, 57:47, con transcripción de Plaud y grabación
de pantalla. `fitune.io` · administración en `admin.fitune.io`.

La transcripción la escribe de seis maneras distintas —Fitun, Fitum, Fitoum, Feetune, Fitzun,
Fituno—. El nombre real, leído del logo y de la URL, es **Fitune**.

## Cómo se hizo este análisis

Las dos fuentes, por primera vez: la transcripción completa (53 kB) y 57 cuadros de la grabación,
más recortes a resolución completa de las pantallas que deciden algo. Donde una fuente dice algo
que la otra no muestra, se dice de cuál salió. La grabación son 6.9 GB y no entra al repo; vive en
`A Evaluar/FitTune/`.

Dos avisos sobre el resumen automático de Plaud, que **se equivoca en dos cosas**:

- Dice que la ubicación del estudio es ambigua, «San Luis Río Colorado o Centro Armand». No lo es:
  **el estudio está en Centro Armand, frente a Galerías Insurgentes, Ciudad de México**. San Luis
  Río Colorado es donde está Francisco, el vendedor de Fitune, que es quien tenía la tormenta de
  arena que tiró la llamada.
- Dice que «5 para Pilates» no se puede interpretar. Sí se puede, y es importante: ver abajo.

## El dato que corrige nuestro propio registro

En la llamada con FitCo, la transcripción de Plaud registró «una clase de pilates te vale **22
créditos**», y así quedó anotado en `PENDIENTES.md`, con la nota de que el número del área
funcional era ininteligible. **Estaba mal transcrito.** Aquí Eneas lo explica dos veces y la
aritmética cierra:

> «una clase de pilates te cuesta **2 créditos** y la clase de funcional te cuesta **un crédito**
> […] tienes **5 créditos**, de los cuales 4 se van a pilates, **2 y 2**, y uno se va para la parte
> funcional»

El «22» de la otra transcripción era «2, 2». Entonces los números del estudio son:

| | |
|---|---|
| Clase de pilates reformer | **2 créditos** |
| Clase de funcional | **1 crédito** |
| Paquete mensual | **5 créditos**, nones a propósito |
| Clase suelta | **$420** |

Nones a propósito: con 5, nadie puede gastarlos todos en reformer. Siempre sobra uno que solo
sirve en el área funcional. Esa es toda la mecánica, y la capacidad para ejecutarla ya está
construida en Nexo desde el 1-dic. **Lo único que faltaba eran estos números**, y aquí están.

Quedan por confirmar los créditos por paquete más allá del de 5.

## Qué es Fitune

Plataforma británica con más de ocho años, seis o siete operando en México como «Fitune México».
El menú de administración, leído de la pantalla:

> Inicio · Punto de venta · Calendario · Productos · Membresías · Contactos · Marketing ·
> Analítica · Personal · Funcionalidades · **Gamificación**

Su centro de gravedad es **distinto al de las otras dos**. FitCo y SpazioFit son herramientas para
operar el estudio por dentro. Fitune es una herramienta para **traer gente de afuera y que no se
vaya**: sitio web, app de marca, pasarela, campañas, prospectos, rachas. La operación interna
—expediente, egresos, inventario— es su parte más floja.

### Precios, leídos de la pantalla

| Plan | Para | Precio | Tarifa de plataforma |
|---|---|---|---|
| **Pro** | «solo fundadores», 10–40 clientes | **$1,299 MXN/mes + IVA** | **2%** |
| **Plus** | estudios pequeños, 40–100 clientes | **$2,499 MXN/mes + IVA** | 0% |
| **Ultra** | — | **$3,999 MXN/mes + IVA** | 0% |

Anual con 17% de descuento. Sin costo inicial ni plazo forzoso; había una promoción de dos meses
al 30%.

**Ojo con el plan barato.** El Pro cobra **2% de todo lo que se venda por la plataforma**, además
de la renta y **además** de la pasarela: FitunePay va sobre Stripe y cobra **2.97% + $3 + IVA por
transacción**. En el plan de $1,299, una mensualidad de $2,000 pagada en línea deja de comisiones
unos $140. Vendiendo 40 mensualidades al mes son ~$5,600, más que la renta misma. El vendedor
mencionó el 2.97% pero **no mencionó el 2% de plataforma**; salió de leer su propia página de
precios. Para un estudio chico, el plan barato puede terminar siendo el caro.

## Lo que hace, módulo por módulo

**Sitio web del estudio.** 30 plantillas, un lienzo en blanco, y generación con IA o HTML pegado.
Dominio propio. El dueño lo edita sin pedirle nada a su ejecutivo de cuenta —lo dijeron como
diferenciador y es cierto que en estas herramientas no suele ser así—. Es su pieza más fuerte y la
que resuelve el problema que Eneas trae desde la primera llamada: la página de GoDaddy es estática
y su calendario está mal escrito a mano.

**Reserva pública.** Desde el sitio, sin sesión: la alumna ve los horarios, **cuántos lugares
quedan** (un número, no un mapa de sala), reserva o se mete a **lista de espera**, y paga. Se ve
quién ocupó cada lugar en el calendario del administrador.

**Cobro.** FitunePay sobre Stripe: tarjeta y **Apple Pay**. También registra transferencia,
terminal y efectivo. Sin reserva pagada no hay reserva: **sin paquete activo con créditos no se
puede reservar**, igual que en Nexo.

**App de marca.** Aplicación web con el logo, el nombre y el ícono del estudio, que se abre con un
**código QR** y no se descarga de ninguna tienda. No hay app nativa, y lo presentan como ventaja.

**Membresías.** Créditos y vigencia configurables, **domiciliación**, y algo que no tiene ninguna
de las otras: **la membresía puede estar activa pero oculta de la página pública**. Sirve para
promociones de Buen Fin: se vende mientras dura, se oculta cuando termina, y quien la compró
conserva su precio. Se puede volver a encender.

**Marketing.** Correos masivos segmentados, con historial de campañas y a cuántos se mandó cada
una. El segmento que importa: **prospectos, gente que creó su perfil y nunca compró**. WhatsApp
estaba en pruebas, «dos semanas, máximo tres».

**Contactos por fuente.** Walk-in, Google, sitio web, teléfono. Es el «origen del cliente» que ya
veníamos arrastrando desde FitCo, aquí con gráfica.

**Analítica.** Tablero de ingresos por método de cobro para el corte; altas de clientes; ventas
por servicio y por producto. Y un **constructor de reportes** (`custom-reports`) con barra de
filtros: contacto, correo, tipo de servicio, nombre del servicio, fecha, tipo de ubicación,
entrenador, pagado con, opción de pago. Exporta a Excel.

**Asistencia.** «Vista General» con reservas totales (318), asistencias (258), **tasa de asistencia
(81.13%)** y faltas, más tendencia en el tiempo de asistencias contra cancelaciones, top de
alumnas que más vienen, y días con menos asistencia. El vendedor hizo la cuenta que vale la pena
copiar: **60 faltas × $420 = $25,000 al mes que el estudio dejó de ganar**. No es una función, es
una forma de presentar un dato que ya se tiene.

**Nómina.** Semanal, quincenal o mensual; tarifa por clase, por cita uno a uno o salario fijo.
**La dispersión del pago está en desarrollo**: hoy solo da el reporte.

**Gamificación.** Rachas semanales con reporte y configuración: cuántas alumnas traen racha (32),
racha promedio (1.6) y top 5 de rachas más largas; la alumna ve la suya y su ranking. La idea que
vendieron —y que Eneas ya traía pensada por su cuenta— es **premiar en lugar de penalizar**.

**Contenido bajo demanda.** Cursos y videos por categoría, para paquetes híbridos.

**Google Business.** Conectando la cuenta, quien encuentre el estudio en Google Maps **reserva
desde ahí**, sin pasar por el sitio ni por Instagram.

**Enlace compartible** con tarjeta de vista previa, para la biografía de Instagram.

**Pases corporativos.** Usuarios de Total Pass, Wellhub y Fitpass aparecen en la lista de la clase
como cualquier otra alumna, y Fitune consolida ese calendario con el propio. Según el vendedor no
cobran afiliación: el estudio les factura el volumen.

## Dónde Nexo está por delante

No es un detalle menor y conviene decirlo:

- **Credencial con QR y check-in escaneando.** Eneas preguntó textualmente si había «un QR por
  alumno y se escanea». La respuesta fue no: en Fitune el coach entra al calendario y marca la
  asistencia a mano. Nexo lo tiene desde el 30-nov, con registro de hora y vía.
- **Inventario.** Fitune vende productos pero **no lleva stock** —lo dijeron, está en desarrollo—.
  Nexo tiene `productos.stock` desde el principio. Esto importa porque el estudio va a vender
  calcetines antiderrapantes, proteína y suplementos.
- **Expediente clínico.** No apareció nada. Con 10 camas de reformer y la LFPDPPP encima, no es
  opcional.
- **Egresos y P&L.** Fitune muestra «tendencia de gastos», no un estado de resultados.
- **Mapa de sala.** Fitune dice cuántos lugares quedan; no se vio que la alumna elija cuál.
- **Dispersión de nómina.** En desarrollo en Fitune; en Nexo el pago se registra como egreso.

## Lo que Eneas pidió él mismo, y conviene no perder

Tres cosas salieron de su boca, no del vendedor. Pesan más que cualquier función de la demo:

1. **Gamificación y comunidad.** «Generar ahí como comunidades, que puedan estar concursando entre
   ellos.» Lo dijo antes de que le enseñaran el módulo.
2. **Videos bajo demanda para el área funcional.** «Cuando hacen tabatas, dejar ahí como videítos
   […] tener dos paquetes, uno únicamente asistencia y otro híbrido.» **Esto cambia una decisión
   ya tomada**: la videoteca se había descartado al analizar FitCo, por considerarla ajena al
   negocio. No lo es, si el dueño la quiere para llenar el área funcional. Queda reabierta.
3. **Vender cosas que no son clases**, con reporte separado de ingresos por clases y por productos.
   Nexo ya lo hace y Fitune no lleva stock.

## Qué nos llevamos

Ordenado por lo que mueve la aguja en un estudio que acaba de abrir y no tiene clientes. El detalle
y el cruce con las otras dos herramientas está en
[`que-incorporar.md`](que-incorporar.md).

1. **Horario público y reserva desde la web**, con lista de espera. Ya venía de FitCo; Fitune lo
   confirma y agrega el enlace compartible para la biografía de Instagram, que es por donde entra
   toda la captación hoy.
2. **Gamificación: rachas y ranking.** Pedido del dueño, y la alternativa a la multa por falta que
   veníamos considerando desde SpazioFit. Son dos respuestas opuestas al mismo problema y hay que
   escoger una.
3. **Tasa de asistencia y su costo en dinero.** Nexo ya guarda todo lo necesario; falta la cifra y
   el «esto son $25,000 al mes».
4. **Origen del contacto y vista de prospectos.** Tercera herramienta que lo trae. Con la captación
   saliendo toda de Instagram, es lo único que diría qué publicación trae alumnas.
5. **Membresía promocional activa pero oculta**, para el Buen Fin y el enero que Eneas espera.
6. **Reserva desde Google Maps.** Barata en concepto, alta en retorno para un local de calle.
7. **Contenido bajo demanda** para el paquete híbrido del área funcional. Reabierto.
8. **Reportes con filtros guardables.** Nexo exporta CSV pero no deja armar un reporte.

## Qué no nos llevamos

**El sitio web construido dentro de la herramienta.** Es su mejor pieza y no tiene sentido copiarla:
Nexo no va a ser un constructor de páginas. Lo que sí hay que resolver es que el horario de la web
deje de escribirse a mano, y para eso basta un calendario público embebible.

**Pases corporativos (Total Pass, Wellhub, Fitpass).** No es software: es una decisión de negocio
sobre si el estudio quiere ese canal, con su tabulador y su facturación. Si algún día la toman, lo
que Nexo necesitaría es marcar la reserva con su origen —que es la candidata 4—.

**La pasarela propia.** Eneas ya quiere resolver el cobro con STP. Lo de Fitune solo confirma que
una pasarela de terceros cobra por transacción, que es justo lo que se quiere evitar.

## Lo que queda sin saber

- Si el costo en créditos cambia por tipo de clase. Eneas describió su esquema 2/1 y el vendedor
  contestó «defines los créditos y la vigencia», sin mostrarlo. Es **la** pregunta para la próxima
  llamada.
- Si valida empalmes, si hay congelamiento, cupo por sala, plazo de cancelación o penalizaciones.
- Si la cancelación devuelve el crédito.
- Cómo se ve el expediente de la alumna por dentro.
