---
name: Nexo Pilates
description: Sistema visual del estudio — marino de marca sobre lienzo de arena, serif para lo importante, tarjetas que apenas flotan. Paleta oficial del manual de marca.
colors:
  negro: "#221E1F"
  cobalto: "#2E5373"
  cobalto-hover: "#2B445B"
  chispa: "#507ABC"
  uva: "#7F4192"
  hematita-roja: "#DE513C"
  arena: "#E9D7B7"
  lienzo: "#F7F1E6"
  arena-ui: "#F2E7D4"
  arena-sutil: "#FBF7F1"
  linea: "#EEE0C7"
  linea-fuerte: "#D1C1A5"
  gris: "#6B6862"
  gris-tierra: "#6d6a63"
  blanco: "#ffffff"
  hematita-tinta: "#C53621"
  hematita-fondo: "#FBE8E6"
  ambar: "#89672A"
  ambar-fondo: "#F8EFDA"
  ok: "#4F764F"
  ok-fondo: "#EAF0EA"
  azul: "#436CAE"
  azul-fondo: "#E8EEF6"
  uva-fondo: "#EEE6F1"
typography:
  display:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, Montserrat, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "0.3px"
  headline:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, Montserrat, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.2px"
  title:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, Montserrat, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.2px"
  numeral:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, Montserrat, system-ui, sans-serif"
    fontSize: "30px"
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
    backgroundColor: "{colors.cobalto-oscuro}"
    textColor: "{colors.lienzo}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.cobalto-hover}"
    textColor: "{colors.lienzo}"
  button-secondary:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.cobalto-oscuro}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-danger:
    backgroundColor: "{colors.hematita-fondo}"
    textColor: "{colors.hematita-tinta}"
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
    padding: "22px 24px"
  stat:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.xl}"
    padding: "18px 20px 16px"
  chip:
    rounded: "20px"
    padding: "3.5px 11px"
    typography: "{typography.label}"
  input:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.cobalto-oscuro}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  modal:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.modal}"
    padding: "26px 28px"
  sidebar:
    backgroundColor: "{colors.cobalto-oscuro}"
    textColor: "#e9e6dc"
    width: "236px"
  nav-item-active:
    backgroundColor: "rgba(244,241,232,.13)"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "8px 13px"
---

# Design System: Nexo Pilates

## Overview

**Creative North Star: "El salón en calma"**

La app se ve como el salón antes de la clase: superficies claras, aire entre las cosas, y un solo trazo de color que dice lo importante. El fondo es arena diluida, no blanco; las tarjetas son blancas y se despegan de él apenas medio milímetro. Los títulos y los números grandes hablan con la expandida de la marca (Zalando Sans Expanded), de trazo ancho y seguro; todo lo demás —etiquetas, cuerpo, botones— es Montserrat, que no compite. El resultado es sereno y cálido, y al mismo tiempo preciso: cada estado se lee de un vistazo por su chip y su color semántico, sin que la pantalla grite.

El sistema nació monocromo porque el logo lo era. **El 23-oct-2026 se adoptó la identidad de marca** de la `Guía rápida de uso de marca v03` y el manual del logotipo (`Empresas/Nexo Pilates/`). Los cinco colores oficiales son los **hex que entregó el estudio de diseño** el 23-oct-2026 —Negro #221E1F, Cobalto #2E5373, Uva #7F4192, Hematita Roja #DE513C, Arena #E9D7B7—, que son además los valores que el propio PDF rendea. Los RGB impresos en la guía son la conversión desde CMYK y quedan medio tono apagados; los hex que la guía imprime están equivocados (repite #231F20 en los cinco). De las tres direcciones que se probaron sobre la app real, Eneas eligió la **C**: Cobalto protagonista en botón primario y barra lateral, la chispa #507ABC del punto del isotipo en acentos y foco, y lienzo de Arena diluida en vez de hueso neutro.

Las tintas semánticas no son los colores de marca en crudo: se oscurecen lo mínimo para dar **4.5:1 sobre su propio fondo pálido y sobre el lienzo**, porque el público incluye adultas mayores y la app se usa de pie, con prisa y a plena luz. La Hematita Roja #DE513C vive en los rellenos y barras; su tinta de texto es #C53621.

No es una app de gimnasio (nada de negro con neón ni gamificación), no es un ERP (nada de azul corporativo ni tablas grises) y no es un spa de Instagram (nada de rosas pastel, degradados ni cursivas). Es una herramienta de trabajo con modales, refinada y contenida.

**Key Characteristics:**
- Arena diluida como lienzo, blanco como superficie, Cobalto como única voz fuerte.
- Zalando Sans Expanded (principal de marca) solo para títulos de página, encabezados de modal, títulos de sección y numerales; Montserrat (secundaria de marca) para todo lo operativo.
- Etiquetas en mayúsculas pequeñas con tracking amplio (11px / 0.9px): el ritmo visual del sistema.
- Color semántico siempre en par tinta + fondo pálido; nunca saturado, nunca de relleno grande.
- Botones píldora; tarjetas y campos con esquinas de 10–16px; modales de 20px.
- Profundidad ambiental: borde de 1px + sombra difusa; el hover la eleva, no la inventa.
- Emojis como iconografía funcional en menú, secciones y chips: parte del sistema heredado, no decoración.

## Colors

Un neutro cálido de papel con una sola tinta, y cuatro colores funcionales que siempre aparecen atenuados.

### Primary
- **Marino** (#2F4363, `--verde-osc`): el acento del sistema. Botón primario, pestaña activa, arranque del degradado de la barra lateral, avatares de iniciales.
- **Marino oscuro** (#1E2E46, `--bosque`): hover del botón primario y fondo del toast.
- **Chispa** (#507ABC, `--verde`): el azul del punto del isotipo, único color del logo. Barra superior de las tarjetas de estadística, borde del día activo, anillo de foco y el par semántico `--azul`. Tratar como "acento secundario".
- **Tinta** (#231F20, `--tinta`): el negro del logotipo. Texto principal y cierre del degradado de la barra lateral. Es tinta, no acento: no rellena botones.

Los nombres `--verde*` son históricos (vienen de cuando el acento era verde). Son los tokens de acento; no se renombran para no tocar las 24 referencias del CSS.

### Neutral
Todos los neutros cálidos salen de la Arena de marca (#EAD7BA) mezclada con blanco; no hay grises fríos en el sistema.

- **Lienzo** (#F7F1E6, Arena al 35%): fondo de página. Lleva dos halos radiales casi imperceptibles que evitan el plano.
- **Blanco** (#ffffff): superficie de tarjetas, modales, campos y botón secundario.
- **Arena UI** (#F2E7D4, al 60%): chip neutro, pestañas inactivas, campos deshabilitados, barras de progreso vacías.
- **Arena sutil** (#FBF7F1, al 20%): hover de fila de tabla y de fila de acción.
- **Línea** (#EEE0C7): borde de tarjetas, campos y separadores.
- **Línea fuerte** (#D1C1A5): borde del botón secundario, hover de campo, celda de sala vacía, barra de desplazamiento.
- **Gris** (#6B6862): texto secundario, etiquetas, subtítulos. Da 4.5:1 sobre lienzo, blanco y Arena UI; el #8b8880 anterior se quedaba en 3.1 y era el defecto de accesibilidad más extendido del sistema.
- **Gris tierra** (#6d6a63): acentos discretos (fecha de cumpleaños en el perfil).

### Semantic
Cada par da ≥4.5:1 de tinta sobre su fondo.

- **Hematita** (#C53621) sobre **#FBE8E6**: faltas, saldos por cobrar, clase llena, acciones destructivas, egresos. Es la Hematita Roja de marca dos pasos más oscura, para que el chip de 11.5px se lea.
- **Ámbar** (#89672A) sobre **#F8EFDA**: pendientes (asistencias por marcar, check-in tardío, lista de espera, stock bajo, bandera de salud). Es el extremo oscuro de la Arena.
- **Verde ok** (#4F764F) sobre **#EAF0EA**: confirmado, asistió, validado, ingresos, lugar libre. **Es el único color funcional fuera de la marca**: la paleta no tiene verde y el estado "confirmado" necesita distinguirse del rojo sin depender del texto.
- **Azul** (#436CAE) sobre **#E8EEF6**: informativo (pre-registro, invitado, cupón, lugar del instructor, avisos). Es la chispa del isotipo oscurecida para texto.
- **Uva** (#7F4192) sobre **#EEE6F1**: cumpleaños y aniversarios del mes, incluido el icono parpadeante del día.

### Named Rules
**The Single Accent Rule.** El único acento saturado de la interfaz es el marino de marca, con la chispa #507ABC como secundario en bordes, barras finas y foco. Ningún color semántico —terracota, ámbar, verde, morado— rellena un botón primario ni una tarjeta completa.
**The Readable Ink Rule.** Un color de marca se usa tal cual en rellenos, barras y bordes; cuando se vuelve texto, se usa su tinta oscurecida. Ningún texto del sistema baja de 4.5:1 sobre su fondo.
**The Pale Pair Rule.** Todo color semántico aparece como par: tinta (texto/borde) sobre su fondo pálido. Nunca tinta sobre blanco a gran tamaño, nunca fondo saturado con texto blanco (excepción única: el badge de alertas del menú).
**The Instructor Color Rule.** Cada instructor tiene un color propio (elegido por admin) que tiñe sus tarjetas de clase con un degradado horizontal de 50 % → 20 % → 6 % de opacidad. Es el único color libre del sistema y siempre va lavado, nunca sólido.

## Typography

**Display Font:** Zalando Sans Expanded — **principal de marca** (con Zalando Sans, Montserrat, system-ui), pesos 500–700
**Body Font:** Montserrat — **secundaria de marca** (con Avenir Next, Segoe UI, system-ui), pesos 300–700
**Label/Mono Font:** ninguno distinto; las etiquetas son Montserrat 600 en mayúsculas.

**Character:** Las dos caras las fija la guía de marca. La expandida se reserva para lo que se lee una vez y de lejos —el título de la página, el número grande, el nombre de la alumna en el modal—: su ancho es el mismo gesto de las letras del logotipo, de peso visual fuerte y bordes internos suaves. Montserrat sostiene lo que se lee cien veces al día. El contraste no es serif contra sans, sino ancho contra normal.

### Hierarchy
- **Display** (Zalando Sans Expanded 600, 32px, tracking 0.3px): título de página. En móvil baja a 24px.
- **Headline** (Zalando Sans Expanded 600, 22px): encabezado de modal. Nombre del alumno en su perfil.
- **Title** (Zalando Sans Expanded 600, 17px): título de sección dentro de tarjetas, siempre con una línea de 1px que corre hasta el borde derecho (`.seccion-titulo::after`). Semana en la agenda (19px). Logo tipográfico de respaldo (26px, tracking 3px).
- **Numeral** (Zalando Sans Expanded 600, 30px): cifra de las tarjetas de estadística; 26px en el total del ticket; 22px en el precio de producto; 20px en el día del calendario semanal y la utilidad neta.
- **Body** (Montserrat 400, 15px, 1.5): texto general; 14px en celdas de tabla y campos; 13–13.5px en descripciones secundarias en gris; 12–12.5px en notas al pie de tarjeta.
- **Label** (Montserrat 600, 11px, mayúsculas, tracking 0.9px, gris): etiquetas de campo, encabezados de tabla (10.5px, tracking 1.1px), etiqueta de estadística (tracking 1.1px), título de grupo del menú (tracking 1.4px), lema (9.5px, tracking 1.1px).
- **Nav** (Montserrat 500, 15.5px): ítems del menú lateral; 600 cuando activo.

### Named Rules
**The Display Once Rule.** En cualquier tarjeta hay a lo sumo un elemento en la expandida: su título o su cifra. Nunca párrafos.
**The Quiet Label Rule.** Toda etiqueta de campo o de columna es mayúscula pequeña, gris y con tracking; nunca negrita negra de 14px. La jerarquía la da el valor, no la etiqueta.

## Layout

Aplicación de dos columnas: barra lateral fija de 236px (negra, pegajosa, con scroll propio) y contenido con ancho máximo de 1220px y relleno de 34px 40px 60px. Los portales de alumno, instructor y kiosko ocultan la barra y centran el contenido a 920px.

La página se compone de tarjetas apiladas con 18px entre ellas. Dentro de una tarjeta el relleno es 22px 24px. Las rejillas usan `auto-fit`: estadísticas en columnas de mínimo 180px (4 arriba), tarjetas de contenido en columnas de mínimo 330px (2 arriba), productos del POS en 150px, catálogo público en 215px. La agenda semanal es una rejilla fija de 7 columnas con 10px de separación.

Ritmo vertical: título de página (6px) → subtítulo gris (26px) → contenido. Barra de herramientas con 10px entre controles y 16px debajo. Filas de lista (`.alerta-item`) de 12px de alto con 13px entre icono, texto y acciones.

Densidad: operativa pero aireada. Filas de tabla de 11px 12px; nunca menos de 32px de alto tocable.

Responsive (< 900px): la barra lateral pasa a barra superior compacta y pegajosa con logo de 104px y hamburguesa; el menú se despliega debajo con ítems de 16.5px. El contenido baja a 16px 14px 50px; las estadísticas van a 2 columnas; la agenda semanal a 2 columnas; el calendario mensual conserva 560px de mínimo con scroll horizontal; el POS apila el ticket bajo la rejilla; las filas de modal pasan a una columna. Anchos < 600px apilan también las rejillas de casillas.

## Elevation & Depth

Híbrido con predominio del borde: cada superficie blanca lleva un borde de 1px en color línea, y una sombra ambiental tan suave que solo se percibe como separación del hueso. La sombra no construye jerarquía; el borde y el color de fondo lo hacen. En hover la sombra crece y la tarjeta de estadística sube 2px: la profundidad responde al cursor, no está impuesta.

El modal es la única superficie con sombra estructural, sobre un velo oscuro con desenfoque de 4px. El toast flota en negro con sombra fuerte. La barra lateral no tiene sombra en escritorio y sí en móvil (barra superior).

### Shadow Vocabulary
- **Reposo** (`0 1px 2px rgba(38,36,31,.05), 0 8px 24px -8px rgba(38,36,31,.09)`): tarjetas, estadísticas, días de la agenda, calendario mensual, tarjetas de producto.
- **Hover** (`0 2px 4px rgba(38,36,31,.06), 0 14px 34px -8px rgba(38,36,31,.14)`): las mismas superficies al pasar el cursor.
- **Botón primario** (`0 2px 8px -2px rgba(66,80,58,.4)`; hover `0 4px 14px -2px rgba(66,80,58,.5)`): un halo mínimo bajo la tinta.
- **Modal** (`0 24px 80px -12px rgba(0,0,0,.35)`): la única sombra que separa niveles.
- **Toast** (`0 10px 30px -6px rgba(0,0,0,.4)`).
- **Tarjeta de clase hover** (`0 3px 10px -3px rgba(38,36,31,.3)`).
- **Logo en la barra** (`0 4px 14px rgba(0,0,0,.35)`): la caja blanca del logo sobre el negro.

### Named Rules
**The Border-Does-The-Work Rule.** Ninguna superficie depende de su sombra para leerse como superficie. Si se quitaran todas las sombras, la interfaz seguiría funcionando gracias al borde de 1px y al contraste blanco/hueso.
**The Hover-Lifts Rule.** La elevación aumenta solo como respuesta (hover, apertura de modal). Nada está "levantado" en reposo salvo el modal y el toast.

## Shapes

Esquinas redondeadas en toda la interfaz, con una escala corta y consistente: 5px para píldoras de calendario, 9px para tarjetas de clase, 10px para campos, ítems de menú, filas destacadas y celdas de sala, 12px para el icono cuadrado de las filas de lista, 14px para los días de la agenda y la caja del logo, 16px para tarjetas y estadísticas, 20px para el modal. Todo lo que es acción es píldora (24px): botones, pestañas, chips (20px), métodos de pago (18px).

Los círculos se reservan para personas y cantidades: avatares, botones +/− del ticket. El lugar del salón es un cuadrado de 36px con esquinas de 8px; vacío se dibuja con borde punteado, ocupado por una persona es sólido.

Bordes: 1px línea en superficies; 1.5px en campos, botón secundario y chips de pestaña; 2px bajo los encabezados de tabla; borde izquierdo de 4–5px en tarjetas de clase y filas de día (color del instructor) — es el único acento lateral del sistema y va siempre con el degradado lavado del mismo color, nunca solo.

## Components

### Buttons
- **Shape:** píldora (24px); mini 16px.
- **Primary:** Cobalto #2E5373 con texto hueso (#fbf9f3), 10px 20px, Montserrat 600 14px; hover a #2B445B con 1px de elevación.
- **Secondary:** blanco con borde 1.5px #d8d1c1 y texto negro; hover a beige claro sin elevación.
- **Danger:** rojo fondo con texto rojo, sin sombra; hover ligeramente más oscuro.
- **Ghost:** transparente, texto gris, 5px 9px; hover a rojo sobre rojo fondo (se usa para ✕ y 🗑️).
- **Mini:** 5px 13px, 12.5px; misma paleta. Es la variante de las acciones en filas y tablas.
- **Disabled:** opacidad 0.4, sin cambio de forma.
- El botón primario es el único elemento con color de relleno saturado en una pantalla; hay a lo sumo uno por tarjeta o modal.

### Chips
- **Style:** píldora 20px, 3.5px 11px, Montserrat 600 11.5px, con un punto de 5px del mismo color antes del texto (`::before`).
- **Variantes:** rojo, ámbar, ok, azul (par tinta + fondo pálido) y gris (gris sobre beige). Estado de reserva, vigencia de paquete, código de cupón, cupo de clase.
- Nunca interactivos; para filtros se usan pestañas.

### Tabs (mini-tabs)
- Píldoras de 22px, 7px 17px, Montserrat 600 13px, gris sobre Arena UI; activa: hueso sobre Cobalto con la sombra del botón primario. Selector de vista (día/semana/mes), pestañas de modal, periodos de analítica.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** blanco sobre hueso.
- **Shadow Strategy:** reposo → hover (ver Elevación).
- **Border:** 1px línea.
- **Internal Padding:** 22px 24px (16px 14px en móvil).
- **Stat:** misma tarjeta con barra superior de 3px (chispa; hematita/ámbar/verde según estado), cifra en la expandida a 30px y etiqueta gris en mayúsculas.
- **Título de sección:** expandida 17px seguida de una línea de 1px que llena el resto del ancho.

### Inputs / Fields
- **Style:** blanco, borde 1.5px línea, 10px de radio, 10px 12px, Montserrat 14px, ancho completo.
- **Hover:** borde línea fuerte (#DBC9AC). **Focus:** borde chispa + anillo de 3px rgba(80,122,188,.28).
- **Label:** encima, mayúscula pequeña gris.
- **Disabled:** fondo beige. **Error:** no existe tratamiento propio; los errores se comunican por toast o `alert`.

### Navigation
- Barra lateral en degradado 170° de Cobalto #2E5373 a Negro #221E1F, con el **logotipo apilado en blanco a 128px** arriba (sin caja), lema en 9.5px mayúsculas al 50 %, e ítems Montserrat 15.5px al 68 % de opacidad. Hover: opacidad 1, fondo blanco al 7 %, desplazamiento de 2px. Activo: fondo hueso al 13 %, negrita, y una pestaña blanca de 3.5px en el borde izquierdo. Grupos plegables con título en mayúsculas 11px al 45 % y flecha que gira 90°. Badge rojo de alertas en el ítem Inicio.
- Móvil: barra superior pegajosa con el **isotipo en blanco a 34px** y hamburguesa; el menú desplegado ocupa el ancho. La guía de marca fija 70px como reducción mínima del isotipo; esa cifra es para reproducción impresa y una barra que la respetara se comería 70px de alto permanentes en el teléfono del dueño, así que aquí se baja a 34px, que en SVG se lee sin pérdida. Es la única desviación consciente de la guía.

### Lista de acciones (`.alerta-item`) — componente firma
- Fila de 12px de alto con icono cuadrado de 38px (radio 12px, fondo pálido semántico), texto en dos líneas (negrita 14px + gris 12.5px) y acciones a la derecha. Es la unidad de todo lo operativo: alertas, historial, paquetes, lista de espera, alumnos de una clase. Hover a #faf7f0.

### Tarjeta de clase (agenda) — componente firma
- Bloque de 9px de radio con borde izquierdo de 5px del color del instructor y degradado horizontal lavado del mismo color; hora en negrita 12.5px, tipo de clase, cupo `n/cap` y nombre del instructor. Estados: llena (cupo en rojo), pasada (50 % opacidad, desaturada), pendiente de lista (contorno punteado ámbar). Hover: 2px a la derecha y sombra.

### Mapa de sala — componente firma
- Rejilla de cuadrados de 36px (56px con nombre debajo). Vacío: borde punteado. Lugar: tinta sólida con número blanco; libre elegible: verde; ocupado: rojo fondo con nombre corto debajo; instructor: azul con 🧑‍🏫. Es el diferenciador del producto y debe leerse igual en cualquier pantalla.

### Modal
- Blanco, 20px de radio, 26px 28px, máximo 580px, sobre velo oscuro con desenfoque. Entra con una subida de 14px y escala 0.98→1 en 220ms. Encabezado en la expandida a 22px; filas de campos en dos columnas (una en móvil); pie con botones a la derecha.

### Toast
- Píldora negra flotante al pie, texto hueso 14px, 2.5s, sube 8px al aparecer.

## Excepciones declaradas

El detector mecánico marca cuatro cosas que en este proyecto son intencionales, y así se quedan:

- **Borde lateral de 5px en la tarjeta de clase y en la fila de día.** Lleva el color del instructor con su degradado lavado; es el componente firma de la agenda y el único lugar donde existe ese borde.
- **Barra superior de 3px en la tarjeta de estadística.** Es el acento de estado del componente, no decoración.
- **Montserrat como tipografía de cuerpo.** El detector la considera una cara sobreexpuesta; es la **secundaria oficial de la marca** y manda la guía, no la preferencia del sistema.
- **Tamaños de tipografía fuera de la rampa documentada.** Es una app administrativa densa con escalas finas heredadas de Fase 2; la rampa de DESIGN.md describe los seis roles, no el inventario completo.

Lo que **sí** se corrigió en la pasada de pulido del 23-oct-2026: el anillo de foco y el borde del día de hoy seguían en el verde del sistema anterior; el morado de cumpleaños era #7c5cbf; el mapa de sala tenía un celeste sin marca; el modal y el toast entraban con sobreimpulso (`cubic-bezier(.2,.9,.3,1.1/1.2)`) y ahora desaceleran con `cubic-bezier(.22,1,.36,1)`.

## Do's and Don'ts

### Do:
- **Do** usar el lienzo de Arena (#F7F1E6) como fondo de página y blanco solo para superficies; el contraste entre ambos es la profundidad base.
- **Do** reservar Zalando Sans Expanded para título de página, encabezado de modal, título de sección y cifras; todo lo demás en Montserrat.
- **Do** escribir toda etiqueta de campo, columna y estadística en mayúscula pequeña gris con tracking (11px / 0.9px).
- **Do** expresar cada estado con su par semántico (tinta + fondo pálido) en un chip; rojo = falta/deuda/destructivo, ámbar = pendiente, verde = confirmado, azul = informativo.
- **Do** teñir las tarjetas de clase con el color del instructor en degradado lavado (50 → 20 → 6 %); es la única aparición de color libre.
- **Do** mantener un solo botón primario negro por tarjeta o modal; las demás acciones son secundarias, mini o fantasma.
- **Do** confirmar acciones destructivas o con consecuencia de negocio (cancelar descuenta la clase) antes de ejecutarlas, y avisar el resultado con toast.
- **Do** conservar la iconografía por emoji en menú, títulos de sección e iconos de fila: es parte del sistema heredado y lo reconocen las usuarias.

### Don't:
- **Don't** pintar color a mano: todo entra por los tokens (`--verde-osc`, `--bosque`, `--verde`, `--morado`…). Tampoco usar colores fuera del manual de marca: la paleta ya está cerrada.
- **Don't** usar rojo, ámbar, verde o azul saturados como relleno de botón, fondo de tarjeta o texto sobre blanco a gran tamaño; siempre atenuados y en par.
- **Don't** parecer app de gimnasio (negro con neón, fotos de stock, gamificación), ERP (azul corporativo, tablas grises densas) ni spa de Instagram (rosa pastel, degradados suaves, cursivas).
- **Don't** poner párrafos ni texto de cuerpo en Zalando Sans Expanded: es una expandida, solo aguanta títulos cortos y cifras. Tampoco etiquetas en negrita negra grande.
- **Don't** añadir sombras estructurales a tarjetas en reposo ni quitar el borde de 1px confiando en la sombra.
- **Don't** usar bordes laterales gruesos de color fuera de la tarjeta de clase y la fila de día (donde llevan el color del instructor y su degradado); en cualquier otra tarjeta el acento es la barra superior de 3px de las estadísticas o nada.
- **Don't** usar easing elástico o con rebote en interacciones nuevas; la única curva con sobreimpulso es la entrada del modal heredada (`cubic-bezier(.2,.9,.3,1.1)`), y no se extiende.
- **Don't** usar íconos vectoriales de una librería mezclados con los emojis heredados en la misma superficie; una migración de iconografía es una decisión de sistema, no de pantalla.
