# La estética de CoreAccess, y cómo la haríamos nuestra

Eneas lo dijo con todas sus letras el 2-dic-2026: *«me gustó demasiado el diseño de coreAccess,
nuestra aplicación debería de tener esa misma estética»*. Este documento desarma lo que se ve en
pantalla para poder copiar **el sistema**, no las capturas, y dice qué cambia en Nexo y qué no.

**La regla que ordena todo lo que sigue:** se adopta la *estructura* —rejilla, aire, jerarquía
tipográfica, filetes, iconografía—, **no la paleta**. CoreAccess es azul marino sobre blanco
azulado; Nexo es Alabastro, Ciruela Cacao y Madera Miel, y eso viene del manual `IDENTIDAD NEXO`
del 20-nov, que es trabajo pagado y vigente. Lo que se ve bien de CoreAccess no es su azul: es la
cantidad de aire, el tamaño de las cifras y lo poco que grita. Todo eso es independiente del color
y se puede tener en los seis temas de Nexo.

---

## Qué es exactamente lo que se ve bien

Ocho rasgos, en orden de cuánto cambian la sensación:

### 1. Aire. Mucho más del que tenemos

Es el rasgo que más pesa y el más fácil de pasar por alto. Las tarjetas de CoreAccess tienen
aproximadamente el doble de alto que las de Nexo para el mismo contenido, y entre bloque y bloque
hay espacio en blanco de sobra. Nada compite por atención porque casi nada está pegado a nada.

Hoy Nexo tiene `.card{padding:22px 24px; margin-bottom:18px}` y `.stat{padding:18px 20px 16px}`.
Ahí está la diferencia, y es un cambio de tres números.

### 2. Cifras grandes y ligeras, etiqueta pequeña y en versalitas

El patrón que repiten en todas partes: un número enorme, de trazo fino, y debajo una etiqueta
chica, en mayúsculas, con letra espaciada y en gris. `87` sobre `CLASES TOTALES`. `22.2%` sobre
`RETENCIÓN`. `50.0%` sobre `TASA DE NO-SHOW`.

**Nexo ya hace esto**, y es la razón de que el parecido esté más cerca de lo que parece:
`.stat .num` ya es display a 34 px y `.stat .lbl` ya es 11 px, mayúsculas, `letter-spacing:1.1px`.
Lo que falta es el tamaño —ellos van a unos 44–48 px— y quitarle peso a la tipografía.

### 3. El índice numerado

Encima de cada bloque grande va una línea chiquita: `(01) PANEL DE ADMINISTRACIÓN`, y a la derecha
de la columna de cifras, `01 02 03 04` numerando cada dato. Es un gesto editorial, cuesta nada y es
buena parte de lo que hace que se vea «diseñado» y no «programado».

### 4. Iconos de línea, no emojis

Todo el producto usa iconos de trazo fino, monocromos, a veces dentro de un círculo gris pálido.
Nexo usa **emojis**: hay 51 títulos de sección y casi todos empiezan con uno —`👥 Cartera y
retención`, `💼 Estado de resultados`, `🎫 Mi credencial`, `🫥 Clases vacías próximas`—. Eso es lo
que más separa a las dos aplicaciones en una comparación lado a lado: el emoji mete color ajeno a
la marca, se dibuja distinto en cada sistema operativo, no respeta el tema de color y se lee como
provisional.

**Es el cambio de mayor efecto por menor esfuerzo de toda la lista.**

### 5. Filetes en vez de cajas

Donde Nexo pone un borde y una sombra, CoreAccess pone una línea de un píxel, o nada. Las tarjetas
blancas se reservan para agrupar de verdad; dentro de ellas, las secciones se separan con filetes y
con espacio. El resultado es menos ruido de contornos.

### 6. Una sola tinta de acento

Fuera de los estados —rojo de error, verde de confirmado—, CoreAccess usa un solo tono. No hay
barras de color encima de cada tarjeta.

Aquí hay una pieza de Nexo que habría que revisar: `.stat::before`, la barra de 3 px de color en el
borde superior de cada estadística, que cambia de tono según el estado. Está **declarada como
excepción en `DESIGN.md`**, así que quitarla es una decisión consciente, no una limpieza. Yo la
quitaría y dejaría que el color del estado viva en la cifra, que es donde se mira.

### 7. Chips pequeños y pálidos

`Beta`, `Aprende`, `Terminó`: redondeados, fondo muy claro, texto del mismo tono más oscuro, a
veces con un icono diminuto. Nexo ya tiene `.chip` casi igual, con un punto de color en vez de
icono. Está bien; solo hay que usarlos más y hacerlos más chicos.

### 8. Estados vacíos que dicen qué hacer

Cuando no hay nada, CoreAccess pone un icono y una frase: *«Aún no hay reservas. Toca "+ Inscribir"
para agregar a alguien»*. Nexo pone texto gris en cursiva: `.vacio{font-style:italic}`. La cursiva
gris se lee como disculpa; la frase con el icono se lee como instrucción.

---

## La única decisión de verdad: la barra lateral

Es el cambio grande y el que no puedo tomar yo.

| | Nexo hoy | CoreAccess |
|---|---|---|
| Fondo | degradado oscuro, Ciruela → Ónix | el mismo lienzo claro de la página |
| Texto | claro sobre oscuro | tinta sobre claro |
| Separación | por color | un filete de 1 px |
| Elemento activo | fondo translúcido | fondo gris pálido y una barra a la izquierda |
| Agrupación | grupos plegables | grupos separados por filetes, sin plegar |

La barra oscura de Nexo **no es un capricho**: el manual dice que sobre fondo claro el logo va en
tono oscuro y al revés, y la barra oscura con `logo-blanco.svg` es la lectura directa de esa regla.
Aclararla significa cambiar el logo de la barra al oscuro y perder el único bloque de color fuerte
de la interfaz.

A favor de aclararla: es la mitad de por qué CoreAccess se ve tan tranquilo. Una aplicación que se
usa ocho horas al día cansa menos cuando no tiene un muro oscuro a la izquierda, y los seis temas
de color ganarían protagonismo porque el acento dejaría de competir con la barra.

**Mi recomendación**: probarla clara **en un solo tema** y verla, antes de decidir. Es media hora
de trabajo y se decide mirando, no discutiendo. Lo que no haría es cambiarla sin verla.

---

## Lo que yo NO copiaría

| Qué | Por qué no |
|---|---|
| **El azul marino** | Es su marca, no la nuestra. Nexo tiene manual, seis temas derivados y contraste comprobado por prueba automática. |
| **Las tarjetas flotando sobre fondo azulado** | Nexo tiene un lienzo cálido —Alabastro— que es media identidad. El blanco sobre azul grisáceo es correcto y es de cualquiera. |
| **Quitar la Cormorant** | Sus títulos son de palo seco. La serif de display es lo que hace que Nexo no se vea como un panel de control más, y el manual la pide. Se queda. |
| **La fila de historias con fotos arriba de todo** | Es Instagram dentro de la app. Puede funcionar para la comunidad, pero es una decisión de producto, no de estética, y va con la gamificación. |
| **Nombrar los puntos con la marca** («61 mangos») | Esto sí me encanta, pero no es estética: va con el módulo de lealtad y hay que decidirlo cuando se decida la gamificación. |

---

## Cómo lo haría, en tres pasos

**Paso 1 — Tokens y aire (una sesión, sin tocar ningún JSX).**
Todo en `src/estilos.css`: subir el padding de `.card` y `.stat`, subir el tamaño de la cifra a
~46 px con peso más ligero, bajar un punto el peso de las etiquetas, cambiar algunos bordes por
filetes, rehacer `.vacio`, quitar `.stat::before` y aflojar el halo radial del `body::before`. Se ve
el cambio en toda la aplicación de una vez, porque todas las vistas usan las mismas clases.

**Paso 2 — Iconos de línea — hecho (2-dic-2026, commit `0efb5cd`).**
`src/ui/Icono.jsx`: 76 dibujos SVG de trazo fino de una sola fuente (geometría de Lucide, licencia
ISC, incrustada sin dependencia nueva), 163 usos en 32 vistas. Heredan `currentColor`, así que
respetan los seis temas sin escribir un color en ningún JSX. Los emojis se quedaron solo donde el
texto se lo manda a la alumna —WhatsApp, correo de alta, aviso del mapa de sala—: ahí son tono del
estudio, no iconografía. `DESIGN.md` pedía lo contrario y se corrigió, con una sección de
*Iconografía* nueva.

**Paso 3 — La estructura editorial — hecho en Inicio y Agenda (3-dic-2026).**
`src/ui/Indice.jsx` trae las tres piezas del lenguaje: `Indice` (la línea numerada que encabeza un
bloque, con su filete corriendo hasta el borde), `Seccion` (el título de tarjeta de siempre, con
número opcional) y `Stat` (la cifra, con su número en la esquina). Los números se pasan a mano y no
se cuentan solos: lo que se numera es lo que el estudio mira en orden, y ese orden es decisión de
la vista. *Inicio* quedó en cuatro bloques —el día de hoy, el mes en números, por comunicar,
pendientes— con sus ocho cifras numeradas, y las tres sub-secciones de la tarjeta de
notificaciones pasaron de párrafo gris a filete, que es el «filetes dentro de las tarjetas, no
cajas dentro de cajas». *Agenda* numeró las seis cifras de Ocupación, sus tres bloques y los doce
meses de la vista de año.

**Extendido al resto el 3-dic-2026**, con la regla escrita en `DESIGN.md`: bloques entre paréntesis,
cifras desnudas, y cada tanda de cifras reiniciando en 01. Lo llevan *Reportes* (9 bloques y dos
tandas de cifras), *Respaldo*, *Colores*, y las cifras de *Productos*, *Cupones* y *Egresos*. Se
dejaron fuera a propósito los portales de la alumna y del instructor —no leen un informe, buscan su
clase—, los modales y las pantallas de una sola sección.

**La tira de clases del día** cerró el paso el 3-dic-2026: en el pase de lista, arriba del todo,
van las demás clases de ese día con su hora, su tipo y su ocupación, y se salta entre ellas sin
volver a la agenda. En el estudio se pasa lista de las 07:00, luego de las 09:00 y luego de las
18:00, y eso eran tres viajes de ida y vuelta. Solo aparece si el día tiene más de una clase.

**Los tres pasos están hechos.**

Los tres pasos caben en el lienzo de la marca y ninguno pelea con `npm run prueba:temas`, que
seguiría validando el contraste de los seis temas.

**Dónde se construye.** Este documento es análisis y se escribió en la bifurcación de evaluación de
competencia. **Los pasos 1 y 3 se implementan en el chat de la versión 2**, que es el que lleva el
desarrollo de `main`. Las dos sesiones comparten la misma carpeta y la misma rama, así que el
paso 2 ya quedó en su lugar; lo que cambia es de dónde se decide y se avanza.

**Una cosa antes de empezar**: `docs/PENDIENTES.md` tiene abierto *regenerar `.impeccable/design.json`
con `/impeccable document`*, porque el sidecar todavía trae los colores del sistema monocromo y va
dos identidades atrás. Conviene **regenerarlo antes** de este trabajo, no después: si no, el
documento de diseño va a describir una aplicación que ya no existe.
