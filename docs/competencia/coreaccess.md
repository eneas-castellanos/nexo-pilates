# CoreAccess

Cuarta herramienta evaluada. Sesión del **2-dic-2026**, 46:32, con pantalla compartida.
Presentó **Victoria Salinas**, cofundadora. Dominio: `coreaccess.fit`.

## Cómo se hizo este análisis

Hay **transcripción de Plaud y grabación**, como con Fitune. De la grabación salieron 69 cuadros
muestreados cada 40 segundos y recortes a resolución completa de las pantallas que podían cambiar
algo en Nexo. Lo que sigue distingue lo que **se vio en pantalla** de lo que **solo se dijo**;
donde solo hay palabra del vendedor, se dice.

El `.mov` son 4.5 GB y no entra al repo; los dos `.md` de Plaud sí. Todo vive en
`A Evaluar/CoreAccess/`.

**Dos cosas que la transcripción trae mal y conviene no arrastrar:**

1. **«Que una clase valga 234 créditos»** (minuto 33:17) y el renglón del resumen que pide
   «reconciliar la propuesta de 2 créditos con la referencia de 234 créditos» persiguen un
   fantasma. Eneas había dicho, cuarenta minutos antes y en la misma llamada: *«la clase de pilates
   te cuesta 2 créditos y la de funcional te cuesta uno»*. No hay dos propuestas que reconciliar:
   hay una, y Plaud la escribió dos veces mal. Es el mismo tipo de error que el «22 créditos» de la
   transcripción de FitCo.
2. El resumen dice que la ubicación quedó por confirmar. En la transcripción está dicha con todas
   sus letras: frente al Liverpool de Insurgentes.

## Qué es

Un SaaS mexicano de gestión para estudios. Lo hicieron **Victoria** (marketing, ventas y diseño) y
**Eduardo** (desarrollo, 15 años), matrimonio regiomontano que vivió en Estados Unidos y copió de
allá la idea de que el software del estudio sirve para **retener**, no solo para agendar.
**Arrancaron en marzo de 2026 y dicen tener unos 70 estudios activos** en México. Sacan funciones
casi todos los viernes y las marcan `Beta` dentro del producto.

El menú lateral completo, leído de la pantalla:

> Pase de lista `Beta` · Panel de Administración · Clases y Horarios · Miembros ·
> Planes de Membresía · Promociones `Beta` · Panel de Finanzas · Anuncios `Beta` · Recompensas ·
> Eventos · Tienda · Studio Online · Nutrición · Sitio web · App Móvil · Integraciones (Wellhub) ·
> Perfil del estudio · Ajustes

## El veredicto corto

**Es la más completa de las cuatro y la única que compite con Nexo en la operación interna.** FitCo
es más grande como empresa pero su producto está pensado para 1,400 centros; SpazioFit hace
reservar y cobrar; Fitune mira hacia afuera y por dentro está hueca. CoreAccess cubre sitio web,
app, reservas, créditos, lealtad, gamificación, tienda con inventario, finanzas con nómina,
analítica, videos y hasta nutrición, y lo hace con una lógica de producto que se nota pensada
—Eneas lo dijo en la llamada y es un juicio que el video sostiene—.

Es también la única de las cuatro donde la respuesta a «¿nos conviene rentar esto en vez de
construir?» no es obvia de entrada. Lo que la decide no es la lista de funciones, es esto: **la
pieza que el estudio necesita y que ninguna herramienta trae —el costo en créditos por tipo de
clase— Nexo la terminó el 1 de diciembre, y CoreAccess la tendría que desarrollar.** Preguntada de
frente, Victoria contestó que **ningún estudio lo usa**, que *«yo creo que sí podríamos
implementarlo»* y que una función nueva les toma *«entre 2, máximo 3 semanas»*. No comprometió ni
el desarrollo ni el plazo para este caso. Mientras tanto propuso dos rodeos —dos membresías
distintas al mismo tiempo, o resolverlo con paquetes de productos—, que son exactamente los rodeos
que el modelo de créditos existe para no tener que dar.

## Precio, leído de su propia página

| | STUDIO | GROWTH | ELITE |
|---|---|---|---|
| Mensual | **$599** (de $1,299) | **$1,299** (de $2,199) | **$2,499** (de $3,499) |
| Comisión de plataforma | **+2% por transacción** | **+1% por transacción** | **0%** |
| Miembros | hasta 100 activos | ilimitados | ilimitados |
| Sucursales | 1 | hasta 3 | ilimitadas + dominio propio |

Anual: se pagan 10 meses y se llevan 12, con opción a meses sin intereses. Trimestral: 5% de
descuento. Prueba de 7 días, configuración asistida en uno o dos días, **30 días de garantía con
devolución**, sin costo de configuración. La gamificación completa empieza en GROWTH.

**La comisión es otra vez la parte que no viene en el titular.** Victoria dijo en la llamada:
*«teníamos el 1% de transacción, pero ahorita en diciembre vamos a estar manejando 0% y ya en enero
vamos a empezar a tener todos los paquetes en 0%»*, y enseguida: *«ahorita lo estamos metiendo como
una promoción y ya más adelante ya se va a quitar»*. Su página de precios, abierta en pantalla en
esa misma llamada, cobra **2% en el plan de $599 y 1% en el de $1,299**. Las dos cosas no pueden
ser ciertas al mismo tiempo. Es la segunda herramienta en dos días cuya comisión de plataforma
aparece en la página y no en la conversación; **si se avanza, esto va por escrito**.

Lo que sí quedó claro: la comisión aplica solo a lo que se cobra **por la plataforma**. Efectivo y
transferencia no pagan comisión de CoreAccess, y las de Stripe o Mercado Pago corren aparte.

Un renglón del plan de $599 que conviene aclarar antes de firmar: **«Pagos manuales ampliados
(10/mes)»**. Si eso significa que en el plan chico solo se pueden registrar diez cobros manuales al
mes, para un estudio que cobra casi todo en efectivo y transferencia el plan de entrada no alcanza
y el precio real es el de $1,299. No se preguntó en la llamada.

## Lo que trae y hay que mirar con cuidado

### 1. El formulario de plan es el mejor de los cuatro

«Crear Plan» es un asistente de seis pasos —**Básicos · Precio · Acceso · Beneficios · Apariencia ·
Anticipada**— y en *Acceso* le gana al de SpazioFit, que hasta ayer era el mejor que habíamos
visto:

- **Qué clases ve y reserva** este plan. Lista vacía = todas.
- **Horario de acceso** con botones hechos: Mañana · Tarde · Noche · **Hora valle**, más un
  Desde/Hasta libre, y debajo la frase que resuelve la regla en español: *«Los miembros ven clases
  que comienzan entre 6:00 PM y 10:00 PM»*.
- **Apertura de reservas por plan**: cuántas horas antes de la clase se abren las reservas para
  los miembros de *este* plan. *«Un plan premium puede abrir antes que el resto.»* Ni SpazioFit ni
  FitCo tienen esto: es una ventaja de verdad para el socio que paga más, sin quitarle el lugar a
  nadie.
- **Reservas por día y por semana** con tres opciones cada una: **Heredar · Ilimitado ·
  Personalizado**, y abajo *«Resultado: usa la política del estudio»*.

Ese patrón —política del estudio arriba, excepción por plan abajo, y la interfaz diciendo en una
línea cuál quedó— es, de todo lo que se vio en cuatro demos, **lo mejor copiable como diseño**, no
solo como función.

En *Básicos* hay dos cosas más: **«Es una clase de prueba (uso único)»** como casilla del plan —el
concepto que FitCo también tiene y Nexo no— y **Tipo de cobro: Suscripción · Pago Único · Cuotas**.
En *Anticipada*, el plan se puede vender solo entre dos fechas o con **fecha de inicio fija para
todos** («arranque en grupo»: preventa, plan fundador, reto de enero), con la nota de que el primer
cargo se hace en la fecha de inicio y no al comprar. En *Apariencia*: color de acento, «resaltar
como recomendado» y **ocultarlo de la página de planes** —que es como se resuelve el precio de
*friends and family* que Eneas preguntó—.

De *Beneficios* no se vio la pantalla; Victoria los enumeró: **pausar el plan** (cuántas veces y
cuántos días), **pases de invitado** incluidos, y **plan familiar con créditos compartidos** entre
dos o tres personas, un paquete y un solo cobro.

### 2. La analítica del tablero

Se vio completa, y es la más útil de las cuatro:

- Reservas del periodo con gráfica por día y comparación contra el periodo previo
- Ingresos 30 días · Clases próximas · Miembros activos
- Crecimiento de miembros · **Retención %** · **Tasa de no-show %** · **Frecuencia de visita**
- Ocupación: lugares ocupados sobre el total, porcentaje, **clase más llena y clase más vacía**
- **Horas más concurridas**: mapa de calor día × hora de las últimas 8 semanas

De estas, Nexo ya calcula retención, altas y renovaciones. **Tasa de no-show, frecuencia de visita,
ocupación media y mapa de calor de demanda, no.** Es la tercera herramienta que trae el mapa de
calor y la segunda que pone el no-show como cifra de tablero: deja de ser idea de un vendedor.

### 3. Nómina con modelos que se suman

El Panel de Finanzas tiene cuatro pestañas —**Ingresos · Egresos · Tarifas · Resumen**— y la de
Tarifas es, por instructor: se le paga **semanal / quincenal / mensual**, y luego cuatro modelos
que *«se suman»* dejando en blanco los que no apliquen:

- Tarifa fija por clase
- Monto por asistente
- **% del ingreso de la clase**
- Sueldo fijo por mes

Más **bonos automáticos**: bono por clase llena (a partir de N asistentes) y bono por número de
clases en el corte. Y las reglas finas escritas en la propia pantalla: el % se calcula sobre lo que
pagaron los lugares con asistencia confirmada, los pases de cortesía y las pruebas gratis no
cuentan, y el monto por asistente se puede pagar por lugar reservado o solo por quien se presentó.

Nexo tiene nómina, pero con **un solo modelo a la vez** (`pago_tipo` = clase | mensual, más
`pago_monto`) y sin bonos. Aquí CoreAccess está claramente arriba. La parte buena: en Nexo el pago
calculado **se registra como egreso** y entra al P&L, cosa que aquí no se vio.

### 4. Retención, que es de lo que presumen

Cuatro recuadros en la portada del miembro: meta mensual propia, progreso, clases de la semana y
**racha**. Tarjeta de puntos que se llenan con **asistencias y con compras en la tienda**, y se
canjean por productos, descuento en la siguiente membresía o un pase para una amiga. Encima:
**niveles que se desbloquean, desafíos** («ven tres veces por semana en diciembre»), **insignias**
con plantillas editables y animación al ganarlas, y **tabla de posiciones** de la comunidad por
puntos, insignias y semanas de racha. El plan GROWTH lo resume como *«rachas semanales +
congelamiento»*: la racha se puede congelar, que es la respuesta amable a la alumna que se enferma.

Y una pieza que las otras tres no tienen: **insignias y recompensas para los instructores**,
vendida como medida contra la rotación.

### 5. Lo demás que se vio o se dijo

**Sitio web y app incluidos en todos los planes.** Plantillas, tipografía, paletas, galería,
equipo, horario, reseñas de Google conectadas y venta de membresías desde el sitio. La app es una
**web app** instalable con el nombre y el logo del estudio, no una app de las tiendas.

**Reservas.** Croquis con selección de lugar; la lista de quién va, con foto, para que la alumna se
apunte con su amiga —apagable por el estudio y, dentro de él, por cada miembro, que es el detalle
de privacidad bien resuelto—; calificación de la clase con estrellas, comentario y fotos.

**Pase de lista** con lugar asignado, vista de croquis y **escaneo de QR**; también lo tiene el
panel del instructor, junto con sus clases pasadas y su resumen de actividad.

**Cobro manual.** Asignar y cobrar un plan en efectivo, transferencia o terminal; fecha de inicio
hoy, en una fecha fija o **cuando el miembro reserve por primera vez**; y **«pago pendiente»**, que
pinta una leyenda en el pase de lista. La alumna también puede declarar desde la app que pagará en
el estudio y el administrador recibe el aviso y libera el paquete al confirmar.

**Ficha del miembro** con notas internas, historial de membresías, actividad (reservó, canceló, no
se presentó) y **ajuste manual de créditos**.

**Promociones.** Códigos con límite de usos, **gift cards** con plantillas que un miembro compra y
manda por correo, y **regalo de cumpleaños automático**: el día de su cumpleaños cada socia recibe
un código solo para ella, con descuento en % o en pesos y N días para usarlo, válido para
membresías, eventos o productos.

**Anuncios** con etiquetas, envío a personas puntuales, redacción asistida por IA y elección de
canal (push o correo); los últimos cinco quedan guardados dentro de la app para quien no tenga
notificaciones. **WhatsApp**: *«a mediados o por los 20s»* de diciembre, sin fecha firme.

**Tienda** con stock que se descuenta, punto de venta con ticket enviado al miembro y **pedidos
para recoger** después de clase.

**Studio Online**: videos en colecciones por tipo de ejercicio o por plan de semanas, acceso según
membresía, progreso del miembro, métricas de video más visto e insignias propias. Es justo lo que
Eneas pidió para las tabatas del área funcional.

**Nutrición**: planes, lista de alimentos, cédula profesional de la nutrióloga y avances. **Ningún
estudio lo usa todavía**; lo ofrecieron como que Nexo sería de los primeros.

**Integraciones**: Wellhub y TotalPass, con cupo liberado por plataforma sin bloquear el lugar
—quien llegue primero—. **Eventos** es un módulo propio del menú, cosa que ninguna otra trae y que
le viene al dedillo a las experiencias sociales que ya organiza el estudio.

**Asistente virtual** con los datos del estudio, que según la vendedora dice qué requiere acción y
sugiere configuraciones. Se vio la entrada; no se vio funcionando.

**Permisos**: «Gestionar Admins», para dar a cada persona de recepción acceso a ciertas secciones.
Granular por rol aparece listado solo en el plan ELITE.

**Mercado Pago**: cobros con tarjeta, OXXO y SPEI. La **terminal física** que ya compró el cuñado
quedó sin confirmar; Victoria ofreció preguntarle a Eduardo.

## Dónde Nexo sigue por delante

- **Créditos por tipo de clase.** Construido y probado. Aquí es una petición sin compromiso.
- **Expediente clínico con mapa del cuerpo**, permiso médico y **RLS por renglón** para que el
  instructor solo vea la bandera de salud. No se vio nada parecido, y con CURP, tipo de sangre y
  lesiones de por medio no es un adorno.
- **Un paquete paga la clase completa o no la paga.** Es regla nuestra, deliberada.
- **Validación de empalmes** al programar una serie completa antes de crear ninguna clase.
- **Lista de espera** con promoción automática al liberarse un lugar.
- **Congelamiento del paquete** con días disponibles por compra (CoreAccess congela la racha; el
  paquete se pausa desde *Beneficios*, pero no se vio la mecánica).
- **Cupones con analítica** y **P&L mensual exportable a CSV**, con la nómina aterrizada en egresos.
- **Invitados** como personas con su propio registro, no solo como pase.
- **Seis temas derivados del manual de marca**, con el contraste comprobado por prueba.
- **Los datos son del estudio.** Es la diferencia que no aparece en ninguna comparación de
  funciones: aquí no hay plan que limite los miembros activos, ni comisión por cobro, ni una
  función que dependa de que el proveedor decida desarrollarla.

## Qué nos llevamos

En orden de lo que yo haría primero. Las que ya estaban en la lista de otra herramienta se marcan;
que vuelvan a salir es la señal de que valen.

1. **Mapa de calor de demanda por día y hora** — tercera vez (SpazioFit, Fitune, CoreAccess).
2. **Tasa de no-show en el tablero** — segunda vez (Fitune).
3. **Frecuencia de visita** (visitas por alumna en el periodo) y **ocupación media con clase más
   llena y más vacía** — segunda vez (SpazioFit).
4. **Política del estudio con excepción por paquete, y la línea que dice cuál quedó.** El patrón
   Heredar / Ilimitado / Personalizado. Esto es diseño, no función, y se aplica a todas las reglas
   que vengan después.
5. **Apertura de reservas por plan** (el plan caro abre antes). Nueva, y es la mejor idea
   comercial que salió en cuatro demos.
6. **Horario de acceso del paquete con preajustes** Mañana / Tarde / Noche / Hora valle — segunda
   vez (SpazioFit), pero aquí con los botones ya hechos.
7. **Regalo de cumpleaños automático.** Nexo ya sabe quién cumple años este mes y ya tiene cupones;
   falta unirlos. Barata y de las que se notan.
8. **Nómina con modelos que se suman y bonos automáticos.** Hoy Nexo paga por clase *o* fijo.
9. **Clase de prueba como casilla del plan** — segunda vez (FitCo), tercera si cuenta el filtro de
   SpazioFit.
10. **Plan con fecha de inicio fija para todos** (preventa, reto de enero) y **plan oculto de la
    página pública** (friends and family) — Eneas preguntó por las dos en la llamada.
11. **Pedidos de tienda para recoger** después de clase. Nexo ya tiene inventario y POS; esto es
    un estado más en la venta.
12. **Eventos** como objeto del sistema. El estudio ya hace experiencias sociales —la del café— y
    hoy no hay dónde registrarlas, cobrarlas ni medir quién fue.
13. **Videoteca por colecciones** — segunda vez, y Eneas la pidió por su cuenta las dos veces.
14. **Insignias para instructores.** Curiosa y barata; la rotación de instructoras es un problema
    real de los estudios.

## Qué no nos llevamos

| Qué | Por qué no |
|---|---|
| **Nutrición** | Ni ellos lo tienen probado: ningún estudio lo usa. Si algún día entra la nutrióloga, es un proyecto aparte, no un módulo de la app de clases. |
| **Multisucursal** | Un estudio. |
| **Wellhub / TotalPass** | Es una decisión de negocio del estudio, no una función de Nexo. Si se contratan, se integran; hoy ni siquiera está decidido. |
| **Asistente virtual con IA** | No se vio funcionando y resuelve un problema de interpretación que el dueño de un estudio con tres salones no tiene: los números caben en una pantalla. |
| **Cuota de inscripción automática** | Ya se decidió que no se cobra inscripción (1-dic-2026). |
| **App de tienda** | La suya tampoco lo es: es una web app instalable. Nexo puede ser una PWA con el mismo resultado. |

## Lo que queda sin saber

- Si **«pagos manuales ampliados (10/mes)»** es un tope. Cambia el precio real del plan de entrada.
- Si la comisión de plataforma es **0% a partir de enero** como se dijo, o **2% / 1%** como dice su
  página. Pedirlo por escrito.
- Si el desarrollo del **costo en créditos por tipo de clase** está siquiera aprobado, y a qué
  precio. El «2 a 3 semanas» fue un promedio, no un compromiso.
- Si la **terminal de Mercado Pago** que ya compró el cuñado se integra.
- Qué hay exactamente en el paso **Beneficios** del plan: cómo se pausa, cuántos invitados, cómo
  reparte créditos el plan familiar.
- Si hay **lista de espera**, **cartera por cobrar** y **corte de caja**.
- Si la cancelación **devuelve el crédito** y con cuánta anticipación. En la cancelación hecha por
  el estudio sí lo devuelve: la notificación dice *«ya tiene su crédito de vuelta»*. El plan STUDIO
  incluye **«cargo por cancelación anticipada»**, así que algún plazo existe; no se vio dónde se
  configura.
- Dónde viven los datos y qué pasa con ellos al cancelar el servicio.
