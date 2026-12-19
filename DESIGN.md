---
name: Nexo Pilates
description: Sistema visual del estudio — ciruela y miel sobre lienzo de alabastro, serif de display para lo importante, tarjetas que apenas flotan. Paleta del manual IDENTIDAD NEXO.
colors:
  alabastro: "#FAF5EF"
  blush-ballet: "#E8C1C5"
  luz-champagne: "#F8D1AA"
  madera-miel: "#AA794D"
  ciruela-cacao: "#3B1C24"
  onix-mate: "#241F20"
  ciruela-honda: "#2A1319"
  champagne-lavado: "#F7EADC"
  arena-ui: "#F3E6D6"
  arena-sutil: "#FCF9F4"
  linea: "#EDE1D1"
  linea-fuerte: "#D8C0A4"
  gris: "#6E6159"
  gris-tierra: "#6E5B4A"
  blanco: "#ffffff"
  terracota-tinta: "#B23A2B"
  terracota-fondo: "#FAE6E1"
  ocre: "#8A6224"
  ocre-fondo: "#F9EEDB"
  ok: "#5C6E44"
  ok-fondo: "#EEF1E7"
  azul: "#4A5A72"
  azul-fondo: "#E9EDF2"
  blush-tinta: "#93485C"
  blush-fondo: "#F7E7EA"
  miel-honda: "#8F6338"
  blush-honda: "#8C4A5C"
  ocupado: "#8C5F33"
  ocupado-fondo: "#F6EBDC"
typography:
  display:
    fontFamily: "Cormorant, Cormorant Garamond, Georgia, Times New Roman, serif"
    fontSize: "36px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "0.3px"
  headline:
    fontFamily: "Cormorant, Cormorant Garamond, Georgia, Times New Roman, serif"
    fontSize: "25px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.2px"
  title:
    fontFamily: "Cormorant, Cormorant Garamond, Georgia, Times New Roman, serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.2px"
  numeral:
    fontFamily: "Cormorant, Cormorant Garamond, Georgia, Times New Roman, serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.3px"
  body:
    fontFamily: "Montserrat, Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Montserrat, Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.9px"
  # Los seis papeles del texto chico (17-dic-2026). Antes eran 34 tamaños
  # sueltos de 8.5 a 52 px, 177 de ellos escritos a mano dentro del JSX, con
  # 12 / 12.5 / 13 / 13.5 repartiéndose 129 usos para hacer un solo trabajo.
  # Los valores de abajo son los de la administración; el portal y el kiosko
  # usan los MISMOS papeles con otra calibración, porque se leen a otra
  # distancia (ver `body[data-pantalla]` en src/estilos.css).
  # `portal` son los DOS portales, el de la alumna y el del instructor: la
  # misma situación física —un teléfono, a veces de pie en el estudio—, así
  # que es un solo bloque con los dos selectores y no dos calibraciones.
  roles:
    etiqueta:  { token: "--t-etiqueta",  admin: "11.5px", portal: "12.5px", kiosko: "13.5px" }
    chico:     { token: "--t-chico",     admin: "12.5px", portal: "13.5px", kiosko: "15px" }
    meta:      { token: "--t-meta",      admin: "13.5px", portal: "15px",   kiosko: "16.5px" }
    cuerpo:    { token: "--t-cuerpo",    admin: "15px",   portal: "16px",   kiosko: "18px" }
    destacado: { token: "--t-destacado", admin: "16px",   portal: "18px",   kiosko: "21px" }
    cifra:     { token: "--t-cifra",     admin: "22px",   portal: "26px",   kiosko: "30px" }
rounded:
  xs: "5px"
  sm: "9px"
  md: "10px"
  lg: "14px"
  xl: "16px"
  modal: "20px"
  pill: "24px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "22px"
  xl: "34px"
components:
  button-primary:
    backgroundColor: "{colors.ciruela-cacao}"
    textColor: "{colors.alabastro}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.ciruela-honda}"
    textColor: "{colors.alabastro}"
  button-secondary:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.ciruela-cacao}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-danger:
    backgroundColor: "{colors.terracota-fondo}"
    textColor: "{colors.terracota-tinta}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.gris}"
    padding: "5px 9px"
  button-mini:
    rounded: "{rounded.xl}"
    padding: "5px 13px"
  card:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.xl}"
    padding: "30px 32px"
  stat:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.xl}"
    padding: "26px 24px 22px"
  chip:
    rounded: "20px"
    padding: "3.5px 11px"
    typography: "{typography.label}"
  input:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.onix-mate}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  modal:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.modal}"
    padding: "26px 28px"
  sidebar:
    backgroundColor: "{colors.ciruela-cacao}"
    textColor: "#F0E5DA"
    width: "236px"
  nav-item-active:
    backgroundColor: "rgba(250,245,239,.14)"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "8px 13px"
---

# Design System: Nexo Pilates

## Overview

**Creative North Star: "El salón en calma"**

La app se ve como el salón antes de la clase: superficies claras, aire entre las cosas, y un solo trazo de color que dice lo importante. El fondo es alabastro, no blanco; las tarjetas son blancas y se despegan de él apenas medio milímetro. Los títulos y los números grandes hablan con la serif de la marca (Cormorant), de asta fina y remate clásico; todo lo demás —etiquetas, cuerpo, botones— es Montserrat, que no compite. El resultado es sereno y cálido, y al mismo tiempo preciso: cada estado se lee de un vistazo por su chip y su color semántico, sin que la pantalla grite.

**El 20-nov-2026 se adoptó el manual `IDENTIDAD NEXO`** (Jose Rafael García Palafox, en `docs/IDENTIDAD NEXO.pdf`), que sustituye por completo a la `Guía rápida de uso de marca v03` aplicada el 23-oct. El logotipo y el isotipo **no cambiaron**: los SVG de `public/` se habían recortado del manual anterior y resultaron ser exactamente el mismo dibujo que trae el manual nuevo (coinciden al centésimo de punto). Lo que cambió es todo lo demás: la paleta pasó de marino, uva y hematita a seis tonos cálidos con nombre propio, y la tipografía de display pasó de una sans expandida a una serif.

Los seis tonos del manual son **Alabastro #FAF5EF, Blush Ballet #E8C1C5, Luz Champagne #F8D1AA, Madera Miel #AA794D, Ciruela Cacao #3B1C24 y Ónix Mate #241F20**. El manual fija una sola regla de aplicación: sobre fondo claro el logo va en tono oscuro y sobre fondo oscuro en tono claro, y cuando el fondo es Blush Ballet el logo va en Alabastro. Nombra además a Madera Miel y Ciruela Cacao como los dos Pantones protagonistas, y pide que ese mismo criterio rija todo elemento gráfico que los use.

De ahí sale el reparto de la app: **Ciruela Cacao** como voz fuerte (botón primario, arranque de la barra lateral, toast, pestaña activa), **Madera Miel** como acento de marca en bordes, barras finas y anillo de foco, **Ónix Mate** como tinta de texto y cierre del degradado de la barra, y **Alabastro** como lienzo. Blush Ballet y Luz Champagne no pintan superficies grandes: viven en los tintes lavados (fondo de tarjeta de clase, festejos del día) y en la atmósfera de la página.

Las tintas semánticas no son los colores de marca en crudo ni pretenden estarlo: se afinan para dar **4.5:1 sobre su propio fondo pálido, sobre el lienzo y sobre blanco**, porque el público incluye adultas mayores y la app se usa de pie, con prisa y a plena luz.

No es una app de gimnasio (nada de negro con neón ni gamificación), no es un ERP (nada de azul corporativo ni tablas grises) y no es un spa de Instagram (nada de degradados ni cursivas decorativas). Es una herramienta de trabajo con modales, refinada y contenida.

**Key Characteristics:**
- Alabastro como lienzo, blanco como superficie, Ciruela Cacao como única voz fuerte y Madera Miel como acento.
- Cormorant (serif del manual) solo para títulos de página, encabezados de modal, títulos de sección y numerales; Montserrat para todo lo operativo.
- Etiquetas en mayúsculas pequeñas con tracking amplio (11px / 0.9px): el ritmo visual del sistema.
- Color semántico siempre en par tinta + fondo pálido; nunca saturado, nunca de relleno grande.
- Botones píldora; tarjetas y campos con esquinas de 10–16px; modales de 20px.
- Profundidad ambiental: borde de 1px + sombra difusa; el hover la eleva, no la inventa.
- Iconografía de línea propia (`src/ui/Icono.jsx`) en menú, títulos de sección, chips y filas: trazo de 1.8, 24×24, sin color propio. Sustituyó a los emojis heredados el 2-dic-2026.

## Colors

Un neutro cálido de papel con una sola tinta fuerte, un acento de marca y cinco colores funcionales que siempre aparecen atenuados.

### Primary
- **Ciruela Cacao** (#3B1C24, `--verde-osc`, alias `--ciruela`): la voz fuerte del sistema. Botón primario, pestaña activa, arranque del degradado de la barra lateral, selección de texto.
- **Ciruela honda** (#2A1319, `--bosque`): hover del botón primario y fondo del toast.
- **Madera Miel** (#AA794D, `--verde`, alias `--miel`): el acento de marca. Barra superior de las tarjetas de estadística, borde del día de hoy, anillo de foco, borde izquierdo de la tarjeta de clase, relleno de las barras de progreso. **Se usa solo como elemento no textual**: sobre alabastro da 3.49:1, suficiente para componentes de interfaz (WCAG 1.4.11 pide 3:1) pero no para texto. Cuando Madera Miel tiene que ser texto —el color de un instructor en su chip— se usa la miel honda #8F6338, que da 4.59:1 sobre su propio tinte.
- **Ónix Mate** (#241F20, `--tinta`, alias `--onix`): el negro del logotipo. Texto principal y cierre del degradado de la barra lateral. Es tinta, no acento: no rellena botones.

Los nombres `--verde*` son históricos (vienen de cuando el acento era verde) y se conservan porque el CSS y los JSX los referencian en decenas de lugares. Los alias `--ciruela`, `--miel`, `--onix`, `--alabastro`, `--blush` y `--champagne` existen en `:root` con los nombres del manual: **para código nuevo, usar los alias**.

### Neutral
Los neutros intermedios se derivan mezclando Luz Champagne con Alabastro y blanco; no hay grises fríos en el sistema.

- **Alabastro** (#FAF5EF): fondo de página. Lleva dos halos radiales casi imperceptibles —uno de Madera Miel al 10 %, otro de blush al 7 %— que evitan el plano.
- **Blanco** (#ffffff): superficie de tarjetas, modales, campos y botón secundario.
- **Arena UI** (#F3E6D6): chip neutro, pestañas inactivas, campos deshabilitados, barras de progreso vacías.
- **Arena sutil** (#FCF9F4): hover de fila de tabla y de fila de acción.
- **Línea** (#EDE1D1): borde de tarjetas, campos y todos los separadores de fila.
- **Línea fuerte** (#D8C0A4): borde del botón secundario, hover de campo, contorno del plano del estudio, barra de desplazamiento.
- **Gris** (#6E6159): texto secundario, etiquetas, subtítulos. Da ≥4.5:1 sobre alabastro (5.51), blanco (5.97), Arena UI (4.86) y Arena sutil (5.69).
- **Gris tierra** (#6E5B4A): acentos discretos (fecha de cumpleaños en el perfil).

### Semantic
Cada par da ≥4.5:1 de tinta sobre su fondo pálido, sobre el lienzo y sobre blanco.

- **Terracota** (#B23A2B) sobre **#FAE6E1**: faltas, saldos por cobrar, clase llena, acciones destructivas, egresos.
- **Ocre** (#8A6224) sobre **#F9EEDB**: pendientes (asistencias por marcar, check-in tardío, lista de espera, stock bajo, bandera de salud). Es el extremo oscuro de Luz Champagne.
- **Verde ok** (#5C6E44) sobre **#EEF1E7**: confirmado, asistió, validado, ingresos, lugar libre. Es un olivo apagado, elegido para convivir con los cálidos sin convertirse en un verde de semáforo.
- **Azul** (#4A5A72) sobre **#E9EDF2**: informativo (pre-registro, invitado, cupón, lugar del instructor, avisos). Es un pizarra desaturado, no un azul corporativo.
- **Blush oscuro** (#93485C) sobre **#F7E7EA**: cumpleaños y aniversarios del mes, incluido el icono parpadeante del día. Es el único semántico que sí sale del manual: es Blush Ballet llevado a tinta.

**Verde ok y azul son los dos colores funcionales fuera del manual**, y lo son a propósito: la paleta no tiene ni verde ni azul, y los estados "confirmado" e "informativo" necesitan distinguirse del resto sin depender del texto. Son señales de estado, no marca; por eso viven solo en chips, iconos de fila y el mapa del estudio, nunca en superficies grandes.

### Named Rules
**The Single Accent Rule.** El único relleno saturado de la interfaz es la Ciruela Cacao del botón primario, con Madera Miel como acento secundario en bordes, barras finas y foco. Ningún color semántico —terracota, ocre, verde, azul, blush— rellena un botón primario ni una tarjeta completa.
**The Readable Ink Rule.** Un color de marca se usa tal cual en rellenos, barras y bordes; cuando se vuelve texto, se usa su tinta oscurecida. Ningún texto del sistema baja de 4.5:1 sobre su fondo. Madera Miel es el caso límite y por eso está vedado como texto.
**The Pale Pair Rule.** Todo color semántico aparece como par: tinta (texto/borde) sobre su fondo pálido. Nunca tinta sobre blanco a gran tamaño, nunca fondo saturado con texto blanco (excepción única: el badge de alertas del menú).
**The Instructor Color Rule.** Cada instructor tiene un color propio (elegido por admin) que tiñe sus tarjetas de clase con un degradado horizontal de 50 % → 20 % → 6 % de opacidad. Es el único color libre del sistema y siempre va lavado, nunca sólido. Los tres de la semilla son #8F6338 (miel honda), #8C4A5C (blush honda) y #6E5B4A (tierra); los tres dan ≥4.5:1 como texto sobre su propio tinte al 10 %, que es la prueba que debe pasar cualquier color nuevo de instructor.

## Typography

**Display Font:** Cormorant — **tipografía del manual** (con Cormorant Garamond, Georgia, Times New Roman, serif), pesos 400–700 más itálicas
**Body Font:** Montserrat (con Avenir Next, Segoe UI, system-ui), pesos 300–700
**Label/Mono Font:** ninguno distinto; las etiquetas son Montserrat 600 en mayúsculas.

**Character:** El manual nombra una sola cara, Cormorant, y la muestra en sus variantes Variable y Variable Concept. Cormorant es una serif de display: asta fina, mucho contraste entre trazos, altura de x baja y remates clásicos. Da exactamente el aire del manual en un título o en una cifra, y se vuelve ilegible en una tabla densa a 14px. Por eso **el cuerpo de la app sigue en Montserrat** y Cormorant se reserva para lo que se lee una vez y de lejos: el título de la página, el número grande, el nombre de la alumna en el modal. Es una decisión declarada, no un olvido; está anotada abajo entre las excepciones. El contraste del sistema es serif contra sans.

Por esa altura de x baja, **todos los tamaños de display subieron ~12 %** respecto al sistema anterior: una cifra de 30px en la sans expandida y una de 30px en Cormorant no pesan lo mismo en pantalla.

### Hierarchy
- **Display** (Cormorant 600, 36px, tracking 0.3px): título de página. En móvil baja a 27px.
- **Headline** (Cormorant 600, 25px): encabezado de modal. Nombre del alumno en su perfil.
- **Title** (Cormorant 600, 19px): título de sección dentro de tarjetas, siempre con una línea de 1px que corre hasta el borde derecho (`.seccion-titulo::after`). Semana en la agenda (21px). Logo tipográfico de respaldo (30px, tracking 3px).
- **Numeral** (Cormorant 600, 34px): cifra de las tarjetas de estadística; 29px en el total del ticket; 25px en el precio de producto; 22px en el día del calendario semanal; 19px en el precio del POS. En móvil la cifra de estadística baja a 27px.
- **Body** (Montserrat 400, 15px, 1.5): texto general; 14px en celdas de tabla y campos; 13–13.5px en descripciones secundarias en gris; 12–12.5px en notas al pie de tarjeta.
- **Label** (Montserrat 600, 11px, mayúsculas, tracking 0.9px, gris): etiquetas de campo, encabezados de tabla (10.5px, tracking 1.1px), etiqueta de estadística (tracking 1.1px), título de grupo del menú (tracking 1.4px), lema (9.5px, tracking 1.1px).
- **Nav** (Montserrat 500, 15.5px): ítems del menú lateral; 600 cuando activo.

### Named Rules
**The Display Once Rule.** En cualquier tarjeta hay a lo sumo un elemento en Cormorant: su título o su cifra. Nunca párrafos.
**The Quiet Label Rule.** Toda etiqueta de campo o de columna es mayúscula pequeña, gris y con tracking; nunca negrita negra de 14px. La jerarquía la da el valor, no la etiqueta.
**The Serif Floor Rule.** Cormorant no baja de 17px en ningún uso. Por debajo de ese tamaño su asta fina se rompe en pantallas sin retina y su altura de x la deja más pequeña que el cuerpo que la rodea.

## Layout

Aplicación de dos columnas: barra lateral fija de 236px (ciruela a ónix, pegajosa, con scroll propio) y contenido con ancho máximo de 1220px y relleno de 34px 40px 60px. Los portales de alumno, instructor y kiosko ocultan la barra y centran el contenido a 920px.

La página se compone de tarjetas apiladas con 18px entre ellas. Dentro de una tarjeta el relleno es 22px 24px. Las rejillas usan `auto-fit`: estadísticas en columnas de mínimo 180px (4 arriba), tarjetas de contenido en columnas de mínimo 330px (2 arriba), productos del POS en 150px, catálogo público en 215px. La agenda semanal es una rejilla fija de 7 columnas con 10px de separación.

Ritmo vertical: título de página (6px) → subtítulo gris (26px) → contenido. Barra de herramientas con 10px entre controles y 16px debajo. Filas de lista (`.alerta-item`) de 12px de alto con 13px entre icono, texto y acciones.

Densidad: operativa pero aireada. Filas de tabla de 11px 12px; nunca menos de 32px de alto tocable.

Responsive (< 900px): la barra lateral pasa a barra superior compacta y pegajosa con isotipo y hamburguesa; el menú se despliega debajo con ítems de 16.5px. El contenido baja a 16px 14px 50px; las estadísticas van a 2 columnas; la agenda semanal a 2 columnas; el calendario mensual conserva 560px de mínimo con scroll horizontal; el POS apila el ticket bajo la rejilla; las filas de modal pasan a una columna. Anchos < 600px apilan también las rejillas de casillas.

## Aire y peso

Revisión del 2-dic-2026, a partir de la estética de CoreAccess (el desarme completo está en
`docs/competencia/estetica-coreaccess.md`). Lo que se adoptó es la **estructura**, no la paleta:
el manual `IDENTIDAD NEXO` y los seis temas no se tocaron, y `npm run prueba:temas` sigue en verde.

- **La tarjeta respira.** `.card` pasó de `22px 24px` a `30px 32px` y de `18px` a `26px` de
  separación entre tarjetas; la rejilla, de `16px` a `20px` de hueco. El margen de página subió a
  `40px 46px`. Es el cambio que más pesa de toda la revisión y es puro número.
- **La cifra manda.** `.stat .num` pasó de 34px/600 a **46px/500**: grande y de trazo ligero, con la
  etiqueta chica en versalitas debajo. En Cormorant, bajar el peso al subir el tamaño es lo que
  evita que la cifra se vea pesada.
- **Menos contorno.** Las sombras de reposo y hover se aflojaron, el encabezado de tabla cambió su
  doble línea por un filete de 1px y el halo radial del lienzo quedó al 55 %. La tarjeta se separa
  del fondo por su borde, no por la sombra; sigue valiendo *The Border-Does-The-Work Rule*.
- **El estado vacío instruye.** `.vacio` perdió la cursiva: la cursiva gris se lee como disculpa.
  Ahora es texto de peso 500 con aire alrededor y el icono encima cuando la vista se lo pasa. La
  **redacción** de cada estado vacío —decir qué hacer, no solo que no hay nada— es trabajo aparte,
  pendiente, y toca los JSX.

Pendiente de este mismo frente: la **estructura editorial** (índice numerado, filetes en vez de
cajas) y la **decisión de la barra lateral**, que es de Eneas.

### Índice editorial

Revisión del 3-dic-2026 (paso 3 de la estética CoreAccess). `src/ui/Indice.jsx`:

- **`Indice`** — la línea numerada que encabeza un bloque de página: `(01) EL DÍA DE HOY`, en
  versalitas de 10.5px con tracking de 1.7px, el número en Cormorant y en el acento, y un filete de
  1px que corre hasta el borde derecho. Es el gesto que convierte una lista plana de tarjetas en
  una página con capítulos, y no añade una sola palabra.
- **`Seccion`** — el `.seccion-titulo` de siempre, con número opcional delante.
- **`Stat`** — la cifra, con su número en la esquina superior derecha, en gris al 60 %: numera sin
  competir con el dato, que es lo que se mira.

**Los números se escriben a mano, no se cuentan solos.** Lo que se numera es lo que el estudio tiene
que mirar en orden, y ese orden es una decisión de la vista. Un contador automático numeraría
también lo que apareció por casualidad —y numeraría por orden de aparición en el archivo, que no es
el orden en que se lee la página: en *Reportes*, «Asistencia por alumno» está escrita primero y se
lee al final.

**Las dos numeraciones conviven porque se distinguen.** Los bloques van entre paréntesis —`(01)`— y
las cifras van desnudas —`01`—, que es como lo resuelve CoreAccess. Sin esa diferencia, una página
con capítulos y cifras tendría dos cuentas iguales compitiendo.

**Cada tanda de cifras reinicia en 01.** Una tanda es una fila de cifras bajo un mismo encabezado;
las cuatro de *Cartera y retención* son 01–04 dentro de su bloque (03), no 09–12 de la página. Lo
que numera el bloque es la página; lo que numera la cifra es su tanda.

**Dónde se aplica y dónde no.** Lleva índice lo que se lee en orden: *Inicio* (4 bloques), *Agenda*
en Ocupación y Año, *Reportes* (9 bloques), *Respaldo* (5), *Colores* (4), y las cifras de
*Productos*, *Cupones* y *Egresos*. **No lo llevan** los portales de la alumna y del instructor —no
están leyendo un informe, están buscando su clase—, los modales —ya son un contexto único—, ni una
pantalla con una sola sección, donde un `(01)` solitario no indexa nada.

**Tira de clases del día** (`.tira-dia`): en el pase de lista, las demás clases de ese día con su
hora en Cormorant, su tipo y su ocupación; la actual va en el tinte del acento y las que ya pasaron
al 55 %. Solo aparece con más de una clase en el día. Cambiar de clase reemplaza el contenido del
modal, así que la pantalla interna —mapa, cancelación— se reinicia sola.

**Filetes dentro de las tarjetas, no cajas dentro de cajas** (`.sub-seccion`): una tarjeta blanca
agrupa de verdad; dentro de ella, las secciones se separan con una línea de 1px y con aire. La
primera lleva `.primera` y va sin línea, porque arriba ya está la del título.

## Elevation & Depth

Híbrido con predominio del borde: cada superficie blanca lleva un borde de 1px en color línea, y una sombra ambiental tan suave que solo se percibe como separación del alabastro. La sombra no construye jerarquía; el borde y el color de fondo lo hacen. En hover la sombra crece y la tarjeta de estadística sube 2px: la profundidad responde al cursor, no está impuesta.

El modal es la única superficie con sombra estructural, sobre un velo oscuro con desenfoque de 4px. El toast flota en ciruela honda con sombra fuerte. La barra lateral no tiene sombra en escritorio y sí en móvil (barra superior).

### Shadow Vocabulary
- **Reposo** (`0 1px 1px rgba(36,31,32,.03), 0 6px 18px -10px rgba(36,31,32,.06)`): tarjetas, estadísticas, días de la agenda, calendario mensual, tarjetas de producto.
- **Hover** (`0 1px 2px rgba(36,31,32,.04), 0 12px 28px -10px rgba(36,31,32,.10)`): las mismas superficies al pasar el cursor.
- **Botón primario** (`0 2px 8px -2px rgba(59,28,36,.38)`; hover `0 4px 14px -2px rgba(59,28,36,.48)`): un halo mínimo bajo la tinta.
- **Modal** (`0 24px 80px -12px rgba(0,0,0,.35)`): la única sombra que separa niveles.
- **Toast** (`0 10px 30px -6px rgba(0,0,0,.4)`).
- **Tarjeta de clase hover** (`0 3px 10px -3px rgba(38,36,31,.3)`).
- **Anillo de foco** (`0 0 0 3px rgba(170,121,77,.32)`): Madera Miel al 32 % en campos; 38 % en lugares del plano y en el día de hoy.

### Named Rules
**The Border-Does-The-Work Rule.** Ninguna superficie depende de su sombra para leerse como superficie. Si se quitaran todas las sombras, la interfaz seguiría funcionando gracias al borde de 1px y al contraste blanco/alabastro.
**The Hover-Lifts Rule.** La elevación aumenta solo como respuesta (hover, apertura de modal). Nada está "levantado" en reposo salvo el modal y el toast.

## Shapes

Esquinas redondeadas en toda la interfaz, con una escala corta y consistente: 5px para píldoras de calendario, 9px para tarjetas de clase, 10px para campos, ítems de menú, filas destacadas y celdas del plano, 12px para el icono cuadrado de las filas de lista, 14px para los días de la agenda, 16px para tarjetas y estadísticas, 20px para el modal. Todo lo que es acción es píldora (24px): botones, pestañas, chips (20px), métodos de pago (18px).

Los círculos se reservan para personas y cantidades: avatares, botones +/− del ticket. Los lugares del plano del estudio son rectángulos de 7px de radio: las camas con una barra de 4px en el cabecero, del lado del muro, y las estaciones apiladas con el número arriba.

Bordes: 1px línea en superficies; 1.5px en campos, botón secundario, chips de pestaña y lugares del plano; 2px bajo los encabezados de tabla; borde izquierdo de 5px en tarjetas de clase (color del instructor) — es el único acento lateral del sistema y va siempre con el degradado lavado del mismo color, nunca solo.

## Components

### Buttons
- **Shape:** píldora (24px); mini 16px.
- **Primary:** Ciruela Cacao #3B1C24 con texto alabastro (#FAF5EF), 10px 20px, Montserrat 600 14px; hover a #2A1319 con 1px de elevación.
- **Secondary:** blanco con borde 1.5px #D8C0A4 y texto ciruela; hover a champagne lavado sin elevación.
- **Danger:** terracota fondo con texto terracota, sin sombra; hover ligeramente más oscuro (#F5DCD5).
- **Ghost:** transparente, texto gris, 5px 9px; hover a terracota sobre terracota fondo (se usa para ✕ y 🗑️).
- **Mini:** 5px 13px, 12.5px; misma paleta. Es la variante de las acciones en filas y tablas.
- **Disabled:** opacidad 0.4, sin cambio de forma.
- El botón primario es el único elemento con color de relleno saturado en una pantalla; hay a lo sumo uno por tarjeta o modal.

### Chips
- **Style:** píldora 20px, 3.5px 11px, Montserrat 600 11.5px, con un punto de 5px del mismo color antes del texto (`::before`).
- **Variantes:** terracota, ocre, ok, azul (par tinta + fondo pálido) y gris (gris sobre Arena UI). Estado de reserva, vigencia de paquete, código de cupón, cupo de clase.
- Nunca interactivos; para filtros se usan pestañas.

### Tabs (mini-tabs)
- Píldoras de 22px, 7px 17px, Montserrat 600 13px, gris sobre Arena UI; activa: alabastro sobre Ciruela Cacao con la sombra del botón primario. Selector de vista (día/semana/mes), pestañas de modal, periodos de analítica.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** blanco sobre alabastro.
- **Shadow Strategy:** reposo → hover (ver Elevación).
- **Border:** 1px línea.
- **Internal Padding:** 30px 32px (20px 16px en móvil).
- **Stat:** la misma tarjeta, con la cifra en Cormorant a 46px y peso 500 —grande y de trazo ligero— y la etiqueta gris en mayúsculas a 11px debajo. **Sin barra de color arriba**: el estado vive en el color de la cifra (terracota / ocre / verde), que es donde se mira.
- **Título de sección:** Cormorant 19px seguida de una línea de 1px que llena el resto del ancho.

### Inputs / Fields
- **Style:** blanco, borde 1.5px línea, 10px de radio, 10px 12px, Montserrat 14px, ancho completo.
- **Hover:** borde línea fuerte (#D8C0A4). **Focus:** borde Madera Miel + anillo de 3px rgba(170,121,77,.32).
- **Label:** encima, mayúscula pequeña gris.
- **Disabled:** fondo Arena UI. **Error:** no existe tratamiento propio; los errores se comunican por toast o `alert`.

### Navigation
- Barra lateral en degradado 170° de Ciruela Cacao #3B1C24 a Ónix Mate #241F20, con el **logotipo apilado en blanco a 128px** arriba (sin caja), lema en 9.5px mayúsculas al 50 %, e ítems Montserrat 15.5px en #F0E5DA al 68 % de opacidad. Hover: opacidad 1, fondo blanco al 7 %, desplazamiento de 2px. Activo: fondo alabastro al 14 %, negrita, y una pestaña blanca de 3.5px en el borde izquierdo. Grupos plegables con título en mayúsculas 11px al 45 % y flecha que gira 90°. Badge terracota de alertas en el ítem Inicio.
- Móvil: barra superior pegajosa con el **isotipo en blanco a 34px** y hamburguesa; el menú desplegado ocupa el ancho. El manual anterior fijaba 70px como reducción mínima del isotipo; esa cifra es para reproducción impresa y una barra que la respetara se comería 70px de alto permanentes en el teléfono del dueño, así que aquí se baja a 34px, que en SVG se lee sin pérdida. Es la única desviación consciente de la guía.

### Lista de acciones (`.alerta-item`) — componente firma
- Fila de 12px de alto con icono cuadrado de 38px (radio 12px, fondo pálido semántico), texto en dos líneas (negrita 14px + gris 12.5px) y acciones a la derecha. Es la unidad de todo lo operativo: alertas, historial, paquetes, lista de espera, alumnos de una clase. Hover a Arena sutil.
- **Cuando la fila entera abre algo, se escribe `<button className="alerta-item">`, no un `div` con `onClick`.** El aspecto no cambia —el reset de `:where(button.alerta-item)` solo quita la letra, el fondo y el marco que impone el navegador—, y a cambio la fila se alcanza con Tab, responde a Enter y a la barra espaciadora y se anuncia como lo que es.

### Tarjeta de clase (agenda) — componente firma
- Bloque de 9px de radio con borde izquierdo de 5px del color del instructor y degradado horizontal lavado del mismo color; hora en negrita 12.5px, tipo de clase, cupo `n/cap` y nombre del instructor. Estados: llena (cupo en terracota), pasada (50 % opacidad, desaturada), pendiente de lista (contorno punteado ocre). Hover: 2px a la derecha y sombra.
- Es un `<button>` y lleva `aria-label` en prosa: lo que se ve —«08:00», «5/10 · quedan 5»— es telegráfico y leído en voz alta, fuera de la cuadrícula que le da sentido, no dice de qué clase se trata.

### Plano del estudio — componente firma
- Dos áreas fijas lado a lado, separadas por un borde de 3px: Pilates Reformer (10 camas, 5 por lado de un pasillo punteado) y Área Funcional (10 estaciones + instructor). Cada lugar se coloca por coordenada en metros, no por rejilla. Libre: verde ok sobre su fondo. Ocupado: terracota sobre su fondo, con el nombre corto debajo. Instructor: azul con 🧑‍🏫. Es el diferenciador del producto y debe leerse igual en cualquier pantalla.

### Modal
- Blanco, 20px de radio, 26px 28px, máximo 580px, sobre velo rgba(36,31,32,.55) con desenfoque. Entra con una subida de 14px y escala 0.98→1 en 220ms. Encabezado en Cormorant a 25px; filas de campos en dos columnas (una en móvil); pie con botones a la derecha.

### Toast
- Píldora de ciruela honda flotante al pie, texto alabastro 14px, 2.5s, sube 8px al aparecer.

## Temas del escritorio

Desde el 20-nov-2026 el lienzo es elegible. En *Sistema → Colores* el admin escoge uno de los seis tonos del manual como fondo de la aplicación, y el resto de la combinación —superficie de tarjeta, tinta, grises, líneas, acento, botón, barra lateral y los cinco pares semánticos— se **deriva** de él en `src/datos/tema.js`. La preferencia se guarda en `config.tema` y vale para los tres roles.

Desde el 3-dic-2026 la misma pantalla deja fijar a mano otras dos piezas, y las dos traen «automático», que es la derivación de siempre:

- **El tono de la barra lateral** (`config.tema_barra`). Es la forma de elegir si la barra se quiere **clara u oscura**: se escoge un tono del manual y de su luminancia sale todo lo demás —la tinta de la barra, el filete, el elemento activo y qué versión del logotipo se enseña—. Un tono que no pueda cargar texto a 4.5:1 se ahonda o se aclara solo hasta que lo cargue (`fondoLegible()`), igual que el lienzo Madera Miel; Madera Miel pleno, por ejemplo, se queda en 3.4:1 con texto encima.
- **El acento** (`config.tema_acento`), que arrastra el tinte de la tarjeta de clase, el anillo de foco y el halo del lienzo.

Mientras las dos estén en automático —que es como se entrega— la combinación es exactamente la de antes de que existiera el módulo.

Lo que hace que esto no sea un rompecabezas de 23 colores por tema: cada lienzo declara solo cuatro cosas —qué tono es la superficie, cuál la tinta, cuál el acento y cuál la acción primaria— y todo lo demás se calcula mezclando sobre la superficie real y corrigiendo hasta alcanzar su objetivo de contraste. Si el estudio cambia un hex del manual, los seis temas se recalculan solos.

| Lienzo | Fondo | Superficie | Tinta | Acento | Acción |
|---|---|---|---|---|---|
| Alabastro *(por defecto)* | `#FAF5EF` | blanco | Ónix Mate | Madera Miel | Ciruela Cacao |
| Luz Champagne | `#F8D1AA` | `#FFFCF8` | Ónix Mate | miel honda `#8F6338` | Ciruela Cacao |
| Blush Ballet | `#E8C1C5` | `#FFFDFD` | Ónix Mate | blush honda `#93485C` | Ciruela Cacao |
| Madera Miel | `#D5B392` | `#FFFCF8` | Ónix Mate | `#7F5730` | Ciruela Cacao |
| Ciruela Cacao | `#3B1C24` | `#4A2630` | Alabastro | Luz Champagne | Luz Champagne |
| Ónix Mate | `#241F20` | `#312B2C` | Alabastro | Blush Ballet | Blush Ballet |

**Alabastro no se deriva.** Lleva los valores afinados a mano contra la interfaz real en la pasada de pulido, los que documenta este archivo. La derivación los acerca pero no los clava, y no tiene sentido que el tema que usa todo el mundo se mueva medio tono por un redondeo. Pasa las mismas comprobaciones que los otros cinco.

**Madera Miel va lavado al 55 %.** El tono pleno del manual es un tono medio: con él de fondo, el texto secundario no llega a 4.5:1 por mucho que se oscurezca. Se usa lavado como lienzo y pleno como acento, que es donde el manual lo quiere.

### Named Rules
**The Derived Palette Rule.** Un tema declara cuatro tonos; el resto se calcula. Nadie escribe a mano la lista completa de tokens de un tema, porque entonces nadie la vuelve a verificar.
**The Chosen Tone Rule.** Lo que el estudio elige es siempre un tono del manual, nunca un color libre: no hay selector de color en el módulo. Un tono elegido que no pueda cargar texto se corrige hasta que pueda, en vez de rechazarse — el estudio pidió ese tono y lo que importa es que el resultado se lea.
**The Free Colour Rule.** El color de un instructor lo elige el admin y puede ser cualquiera, así que nunca se pinta directo: pasa por `parInstructor()`, que le construye un fondo tenue sobre la superficie del tema y le corrige la tinta hasta 4.5:1. Sin eso, un color pensado para fondo claro se queda en 2.2:1 al cambiar a un tema oscuro.
**The Inverted Pair Rule.** Cuando un color semántico tiene que ser relleno y no tinta —el badge de alertas del menú—, se invierte el par: relleno en la tinta, texto en el fondo pálido. Así conserva el contraste garantizado del par en todos los temas. El blanco fijo que llevaba antes se quedaba en 2.4:1 en los temas oscuros.
**The Own Focus Ring Rule.** El anillo de foco del teclado lo pinta la aplicación, nunca el navegador: en macOS el anillo de fábrica es el color de acento que la persona eligió en el sistema operativo, así que cambia de computadora en computadora y la aplicación no puede probarlo. Es `--verde` a 2px con `outline-offset:2px` —el offset lo despega del control, para que su único vecino sea el fondo— y `--barra-txt` dentro de la barra lateral, que tiene fondo propio. El acento se corrige a 3:1 contra los TRES fondos bajo los que puede caer un control: superficie, lienzo y fila en hover. Va en `:where()`, con especificidad cero, para que lo que ya tiene foco propio —los lugares del plano, las zonas del mapa del cuerpo, los campos— siga ganando sin excepciones escritas.

### Cómo se verifica
Dos capas, y las dos tienen que pasar antes de tocar un tema:
- `npm run prueba:temas` deriva los seis y mide cada token contra los fondos reales donde aparece, y además barre las 84 combinaciones que el módulo de colores deja elegir (6 lienzos × 7 tonos de barra, y 6 × 7 de acento). Falla con código distinto de cero. Sin ese barrido, el módulo dejaría elegir combinaciones ilegibles y nadie se enteraría hasta verlas en pantalla.
- Una auditoría sobre la página renderizada que recorre cada nodo de texto, compone las capas translúcidas hasta el primer fondo opaco y compara con 4.5:1 (3:1 para texto grande). Es la que encontró el badge y el chip de instructor; la derivación sola no los veía porque uno llevaba un color fijo en el CSS y el otro venía de datos.

## Iconografía

Un solo componente, `src/ui/Icono.jsx`, con 76 dibujos incrustados como SVG. No hay dependencia:
la geometría es de **Lucide** (licencia ISC, atribuida en el encabezado del archivo), tomada de
`lucide-static` 1.86.0 y pegada a mano, igual que se hizo con los logotipos del manual y con el
generador de QR.

- **24×24, trazo redondeado**, grosor 1.8 que se afina a 1.65 y 1.5 en los tamaños grandes, para
  que el peso óptico no cambie al crecer.
- **Sin color propio**: `stroke="currentColor"`. El icono toma el color del texto que acompaña, así
  que funciona en los seis temas y sobre la barra oscura sin escribir un color en ningún JSX —que
  es la regla del proyecto—.
- **Tamaños de uso**: 13–14 en línea dentro de texto, 15 en botones y chips, 18 por defecto en
  menú y títulos de sección, 19 en el icono cuadrado de las filas, 22 en estados vacíos.
- **Es decorativo**: lleva `aria-hidden`. Cuando el icono es la única etiqueta de un botón, el
  botón lleva su propio `aria-label` (menú, anterior, siguiente).
- **Nombres en español**, por función y no por dibujo: `alumnos`, `paquetes`, `congelar`,
  `clinico`. Agregar uno es pegar su SVG en el mapa del archivo.

El icono cuadrado de las filas (`.alerta-ico`, 38px) toma su par semántico de una clase —`rojo`,
`ambar`, `ok`, `azul`, `morado`— en vez del fondo en línea que usaba antes: el icono necesita
heredar la tinta, no solo el fondo.

## Distintivo «beta»

Regla de Eneas del 13-dic-2026, al abrir el periodo de pruebas integrales con los socios:
**todo lo nuevo que entra a la app va marcado**, para que quien la esté probando sepa de
un vistazo qué es reciente y dónde mirar con lupa.

- **Forma**: recuadro, `border-radius: 4px`. A propósito **no** es píldora: los `.chip`
  —rojo, ámbar, verde, azul— dicen *cómo va* algo; el beta dice *desde cuándo existe*. Dos
  cosas distintas no deben compartir forma.
- **Tipografía**: 9.5 px, 700, versalitas, `letter-spacing: .9px`. La palabra va en
  minúsculas en el código y la mayúscula la pone el CSS, como el resto de las etiquetas.
- **Color**: `--ambar` sobre `--ambar-bg`, con el borde en `currentColor`. Es un par que
  `npm run prueba:temas` ya comprueba en los seis temas, así que el distintivo se lee en
  todos sin añadir una combinación nueva que validar. Nunca escribir el color a mano.
- **Cómo se pone**: `Indice`, `Seccion` y `Stat` aceptan `beta` (`<Seccion n={3} beta>`).
  Suelto, encima de lo que se marca: `<div className="beta-fila"><Beta /></div>`.
- **Cuándo se quita**: cuando Eneas lo diga. No hay caducidad automática, porque «nuevo»
  es respecto de lo que los socios ya vieron y eso la aplicación no lo sabe.
- **De dónde sale**: para una función suelta, se escribe en el JSX. Para un **módulo**
  entero es un dato —`modulos.en_beta`—, que el super admin enciende desde la gestión de
  roles sin necesidad de un despliegue, y que además decide quién lo ve: un módulo en
  beta no lo ve nadie salvo a quien se le conceda.

Hoy lo lleva la tira de clases del día del pase de lista, que es lo último que entró.

## Excepciones declaradas

El detector mecánico marca estas cosas; en este proyecto son intencionales y así se quedan:

- **Montserrat como tipografía de cuerpo, con un manual que nombra solo Cormorant.** Cormorant es una serif de display de asta fina y altura de x baja; a 14–15px en tablas de asistencia y listas de pagos se vuelve ilegible, y esta app se opera de pie y con prisa. Cormorant queda para display (≥17px) y Montserrat sostiene lo operativo. Si el estudio de diseño quiere la serif también en cuerpo, es una decisión suya y hay que probarla en la tabla de clientes antes de adoptarla.
- **Verde ok (#5C6E44) y azul (#4A5A72) fuera del manual.** Son señales de estado, no marca; la paleta no tiene verde ni azul y "confirmado" e "informativo" deben distinguirse sin leer el texto.
- **Borde lateral de 5px en la tarjeta de clase.** Lleva el color del instructor con su degradado lavado; es el componente firma de la agenda y el único lugar donde existe ese borde.
- **Tamaños de tipografía fuera de la rampa documentada.** Es una app administrativa densa con escalas finas heredadas de Fase 2; la rampa describe los seis roles, no el inventario completo.
- **Madera Miel a 3.49:1 sobre alabastro.** Está por debajo de 4.5:1 y por encima del 3:1 que WCAG 1.4.11 pide para componentes de interfaz. Por eso solo aparece en bordes, barras y anillos de foco, nunca como texto.

## Do's and Don'ts

### Do:
- **Do** usar Alabastro (#FAF5EF) como fondo de página y blanco solo para superficies; el contraste entre ambos es la profundidad base.
- **Do** reservar Cormorant para título de página, encabezado de modal, título de sección y cifras, siempre a 17px o más; todo lo demás en Montserrat.
- **Do** escribir toda etiqueta de campo, columna y estadística en mayúscula pequeña gris con tracking (11px / 0.9px).
- **Do** expresar cada estado con su par semántico (tinta + fondo pálido) en un chip; terracota = falta/deuda/destructivo, ocre = pendiente, verde = confirmado, azul = informativo, blush = festejo.
- **Do** teñir las tarjetas de clase con el color del instructor en degradado lavado (50 → 20 → 6 %); es la única aparición de color libre.
- **Do** comprobar que cualquier color nuevo de instructor dé ≥4.5:1 como texto sobre su propio tinte al 10 % antes de ofrecerlo en el selector.
- **Do** mantener un solo botón primario de ciruela por tarjeta o modal; las demás acciones son secundarias, mini o fantasma.
- **Do** confirmar acciones destructivas o con consecuencia de negocio (cancelar descuenta la clase) antes de ejecutarlas, y avisar el resultado con toast.
- **Do** usar `<Icono n="…" />` para toda la iconografía de interfaz. Hereda `currentColor`, así que nunca se le escribe un color: el tono lo pone la clase semántica del contenedor (`.alerta-ico.rojo`, `.chip.ok`).
- **Do** dejar el emoji donde el texto es **voz del estudio dirigida a la alumna** —mensajes de WhatsApp, el correo de alta, el aviso del mapa de sala—: ahí no es iconografía, es tono.

### Don't:
- **Don't** pintar color a mano: todo entra por los tokens (`--ciruela`, `--miel`, `--onix`, `--alabastro`…). Para código nuevo, usar los alias con nombre de manual, no los históricos `--verde*`.
- **Don't** usar Madera Miel como color de texto: no llega a 4.5:1 sobre ningún fondo claro del sistema. Para texto, #8F6338.
- **Don't** usar terracota, ocre, verde, azul o blush saturados como relleno de botón, fondo de tarjeta o texto sobre blanco a gran tamaño; siempre atenuados y en par.
- **Don't** parecer app de gimnasio (negro con neón, fotos de stock, gamificación), ERP (azul corporativo, tablas grises densas) ni spa de Instagram (degradados suaves, cursivas decorativas).
- **Don't** poner párrafos ni texto de cuerpo en Cormorant, ni usarla por debajo de 17px: es una serif de display y a tamaños pequeños desaparece.
- **Don't** añadir sombras estructurales a tarjetas en reposo ni quitar el borde de 1px confiando en la sombra.
- **Don't** usar bordes laterales gruesos de color fuera de la tarjeta de clase, ni devolverle a la estadística la barra de color superior: fuera de la agenda, el acento de estado va en la cifra o no va.
- **Don't** usar easing elástico o con rebote; la curva del sistema es `cubic-bezier(.22,1,.36,1)`, que desacelera sin sobreimpulso.
- **Don't** escribir un `div` con `onClick`. Si se toca y pasa algo, es un `<button type="button">` —o un `<a href>` si navega—, por feo que suene la palabra: de ahí salen el foco, Enter, la barra espaciadora y el anuncio del lector de pantalla, y ninguna de las cuatro se consigue con CSS. Cuando el contenedor ya tiene un control dentro, el contenedor **no** declara `role="button"`: conserva su `onClick` como atajo del ratón y lo enfocable son los botones de dentro, porque anidar dos controles deja al lector sin saber cuál se activa.
- **Don't** saltarse un nivel de encabezado para conseguir un tamaño. El nivel dice de qué cuelga el bloque y el tamaño lo pone la clase; en la agenda el rango de fechas es `h2` y los siete días `h3` aunque sean los textos más chicos de la pantalla.
- **Don't** volver a meter emojis en la interfaz —títulos, botones, chips, menú, estados vacíos—: cambian de dibujo en cada sistema operativo, meten color ajeno a la paleta y no respetan el tema elegido.
- **Don't** poner un icono dentro de un `<option>` ni dentro de un atributo de texto (`title`, `alt`, `placeholder`): ahí va texto plano.
