---
objetivo: la aplicación completa (administración, los tres portales y el acceso)
puntaje: 14
maximo: 20
banda: Bueno — atender las dimensiones flojas
p0: 0
p1: 3
p2: 3
p3: 3
fecha: 2026-12-15
commit: 67a8ec8
---

# Auditoría técnica — Nexo Pilates v2

Medida en el sandbox (`npm run dev`), con datos de semilla, en 375, 768, 900, 1024,
1100, 1180 y 1280 px, y en los cinco roles. Todo lo que dice este informe se midió;
donde una sospecha no se confirmó, se dice también.

## Puntaje

| # | Dimensión | Puntaje | Hallazgo principal |
|---|---|:---:|---|
| 1 | Accesibilidad | 2 | 14 de 16 campos del alta de alumna no tienen nombre accesible |
| 2 | Rendimiento | 3 | Cambiar de vista toma 19–49 ms; un solo trozo de 185 KB para todos |
| 3 | Tematización | 3 | 250 usos de token contra 17 literales, casi todos respaldos legítimos |
| 4 | Responsive | 2 | Entre 901 y 1150 px se rompen 5 de 20 vistas; la tableta mide 1024 |
| 5 | Integridad de implementación | 4 | 3 hallazgos del detector, los 3 son excepciones ya declaradas |
| **Total** | | **14/20** | **Bueno — atender las dos dimensiones flojas** |

## Veredicto de integridad: PASA

El sistema es inconfundiblemente de este producto. El CSS lleva escrito el porqué de
cada decisión, los seis temas se derivan de un manual de marca real y se comprueban
con `npm run prueba:temas` sobre 84 combinaciones. El detector baja de 8 hallazgos
(critique del 15-dic) a 3, y los 3 están declarados como excepción en `DESIGN.md`:
el borde de la tarjeta de clase —donde el color ES el dato—, la Montserrat de la
credencial —que exige el manual— y un 13 px fuera de la rampa, también en la
credencial. Ninguno es deriva.

## Resumen ejecutivo

- **14/20 (Bueno).** Dos dimensiones arrastran: accesibilidad y responsive.
- 0 P0 · 3 P1 · 3 P2 · 3 P3.
- Lo tres grandes: los campos sin nombre, los modales que no son diálogos, y la
  franja de ancho donde vive la tableta del mostrador.
- Las dos dimensiones flojas tienen **una causa común cada una**, no una lista:
  el formulario y el diálogo viven en el mismo componente `Modal`, y las cinco
  vistas que desbordan lo hacen todas por `main.main`.

---

## Hallazgos por severidad

### [P1] Los campos del formulario no tienen nombre accesible
**Dónde**: `src/ui/Modal.jsx` y los formularios que viven dentro — `ModalCliente.jsx`
el más grande. También `Login.jsx` (2 campos: correo y contraseña).
**Categoría**: Accesibilidad · **WCAG 1.3.1 y 4.1.2, nivel A**
**Medido**: en *Nuevo alumno*, 16 campos: 8 sin nada, 6 con sólo `placeholder`, 2 con
`label` que envuelve. El árbol de accesibilidad entrega `label "Nombre completo"`
seguido de un `textbox` sin nombre — la etiqueta está ahí, a la vista, pero no está
asociada. En todo el repo hay 138 campos y **un solo** `htmlFor`.
**Impacto**: un lector de pantalla anuncia «cuadro de texto» ocho veces seguidas. Dar
de alta a una alumna no se puede completar sin ver la pantalla. El acceso mismo
—correo y contraseña— tiene el mismo problema, así que empieza en la primera pantalla.
**Cómo se arregla**: `label htmlFor` + `id`, o envolver el campo con su `<label>`. Es
mecánico y no cambia un pixel.
**Comando**: `/impeccable harden`

### [P1] Los modales no son diálogos
**Dónde**: `src/ui/Modal.jsx`
**Categoría**: Accesibilidad · **WCAG 4.1.2 y 2.4.3, nivel A**
**Medido**: sin `role="dialog"`, sin `aria-modal`, sin nombre accesible. Al abrir, el
foco **no entra**: se queda en el botón de atrás. Quedan 61 elementos enfocables
detrás y ninguno queda inerte, así que el tabulador recorre la aplicación entera por
debajo del modal.
**Impacto**: nada anuncia que se abrió un diálogo, y quien navega con teclado tiene que
atravesar la barra lateral y la tabla para llegar al formulario que acaba de abrir.
**No es un hallazgo**: `Escape` **sí** cierra (comprobado con tecla real, no sintética).
**Comando**: `/impeccable harden`

### [P1] La franja de 901 a 1150 px rompe cinco vistas, y la tableta del mostrador mide 1024
**Dónde**: `src/estilos.css` — `.app` es flex, `nav.sidebar` mide 236 px fijos y
`main.main` es un ítem flex con `min-width:auto`.
**Categoría**: Responsive
**Medido**, exceso horizontal a 1024 px: Agenda **251 px**, Cupones 136, Productos 120,
Alumnos 109, Egresos 7. A 768 y 900 px no hay desborde (ahí la barra se vuelve
cabecera); a 1180 tampoco. El problema vive sólo en medio.
**Por qué**: arriba de 900 la barra vuelve a ser columna de 236 px y `main` no puede
encoger por debajo del ancho mínimo de su contenido —la rejilla de 7 días en Agenda,
la tabla en las otras—. 236 + 1029 = 1265 contra 1014 disponibles.
**Experimento** (en el navegador, sin tocar código): `min-width:0` en `main` solo no
basta (1123 → 1044); con `overflow-x:auto` en `.card` sí cierra (→ 1014). `.card`
hoy tiene `overflow-x: visible`.
**Impacto**: Lorena trabaja todo el día a 1024. En Agenda, la pantalla principal del
día, se le va un cuarto de la vista fuera de cuadro.
**Comando**: `/impeccable adapt`

### [P2] Cuatro superficies no tienen un solo encabezado
**Dónde**: `PortalAlumno.jsx`, `PortalProfesor.jsx`, `Kiosko.jsx`, `Login.jsx`
**Categoría**: Accesibilidad · WCAG 1.3.1 (A) y 2.4.6 (AA)
**Medido**: 0 encabezados en las cuatro. El portal de la alumna tiene 47 botones y
ninguna estructura; el de la instructora, 17.
**Contexto**: `polish` dejó un `<h1>` por vista en las 23 de administración. Los
portales quedaron fuera de aquel alcance.
**Comando**: `/impeccable harden`

### [P2] No hay `prefers-reduced-motion`, y hay un parpadeo infinito
**Dónde**: `src/estilos.css` — 23 transiciones, 3 `@keyframes`, y
`.alerta-ico.hoy-festejo` con `animation: parpadeoMorado 1.1s infinite`.
**Categoría**: Accesibilidad · WCAG 2.2.2 (A) para el parpadeo
**Impacto**: quien tiene el sistema en «reducir movimiento» no recibe alternativa, y
el aviso de cumpleaños late sin parar y sin forma de detenerlo.
**Ojo al arreglarlo**: el playbook pide una alternativa intencional que conserve el
cambio de estado, no un `0.01ms` global que mate la retroalimentación útil.
**Comando**: `/impeccable animate`

### [P2] Dos patrones de contraste por debajo de 4.5:1
**Dónde**: `.indice-n` (los números «( 01 )» del índice editorial) y `.avatar` (las
iniciales sobre el círculo de color).
**Categoría**: Accesibilidad · WCAG 1.4.3 (AA)
**Medido**: 31 fallos en 7 vistas, pero son **dos** patrones: `.indice-n` a 3.49–3.78:1
y las iniciales a 3.54:1 (sólo algunos colores de la paleta de avatares, no todos).
**Comando**: `/impeccable colorize`

### [P3] El anillo de foco de los botones es el del navegador, no el del sistema
**Medido**: tabulando de verdad, un botón recibe `outline: 1px auto` —el de Chrome—
mientras los campos reciben el de 3 px con `--foco`. `.lugar.clicable` y el mapa del
cuerpo sí usan el propio.
**No es un hallazgo**: el anillo **existe**. Medirlo con `.focus()` desde la consola
daba «ninguno» porque eso no dispara `:focus-visible`; con tecla real aparece.
**Comando**: `/impeccable polish`

### [P3] Un color a mano en la ocupación de la Agenda
**Dónde**: `Agenda.jsx:163` — `x.pct >= 50 ? "#7D8A5A"`, cuando las otras tres ramas
de la misma expresión usan token. Y el color por omisión de un instructor es
`#6E6159` en `Agenda.jsx:67` pero `#8F6338` en `PortalProfesor.jsx:25` y
`Profesores.jsx:36`: el mismo dato faltante, dos respaldos distintos.
**No son hallazgos**: los literales de `Credencial.jsx` son respaldos de
`token("--blanco", "#ffffff")` y el blanco del QR, que debe ser blanco para que un
lector lo lea.
**Comando**: `/impeccable polish`

### [P3] Toda la administración viaja al teléfono de la alumna
**Medido**: trozo principal de 668 KB (185 KB comprimido), más `jsQR` (45 KB) y
`supabase` (53 KB) ya separados. `App.jsx` importa estáticamente las 36 vistas, no hay
un solo `React.lazy`, y los únicos `import()` dinámicos son los de jsQR y Supabase.
**Impacto**: quien entra a reservar una clase descarga las 23 vistas de administración
que nunca va a ver.
**Comando**: `/impeccable optimize`

---

## Patrones sistémicos

1. **Una causa, cinco síntomas (responsive)**: las cinco vistas que desbordan en la
   tableta lo hacen por lo mismo, `main.main` con `min-width:auto` junto a una barra
   de ancho fijo. Es la tercera vez en esta semana que aparece el mismo mecanismo
   —antes fue el modal y después el plano del estudio—, lo que sugiere revisarlo como
   regla y no como incidente.
2. **El alcance se detuvo en la administración (accesibilidad)**: encabezados, nombres
   de botón y objetivos táctiles se arreglaron en las 23 vistas de admin y no en los
   tres portales ni en el acceso. La alumna y la instructora quedaron atrás.
3. **Lo que se escribe en el JSX no pasa por el detector igual que el CSS**: los
   campos sin `htmlFor` y los modales sin `role` no los ve ninguna prueba del repo.

## Lo que está bien

- Las 10 imágenes tienen `alt`; los 40 SVG decorativos llevan `aria-hidden` correcto.
- `Escape` cierra los modales.
- Cambiar de vista: 19–49 ms, **cero** tareas largas, 709 nodos.
- Cuatro dependencias en total; jsQR y Supabase ya en trozos aparte.
- 250 usos de token contra 17 literales, y de esos 17 la mayoría son respaldos.
- `lang="es"`, sin `user-scalable=no`, objetivos de 44 px donde el puntero es grueso.
- Nueve suites de prueba en verde, incluidas 84 combinaciones de tema.
- A 375 px y a 1280 px no desborda ninguna de las 20 vistas.

## Acciones recomendadas, en orden

1. **[P1] `/impeccable harden`** — nombres de campo, `role="dialog"`, foco al abrir,
   fondo inerte y encabezados en los tres portales y el acceso. Cierra dos P1 y un P2.
2. **[P1] `/impeccable adapt`** — la franja de 901 a 1150 px, empezando por Agenda a
   1024, que es la tableta del mostrador.
3. **[P2] `/impeccable animate`** — `prefers-reduced-motion` con alternativa de verdad,
   y el parpadeo del cumpleaños.
4. **[P2] `/impeccable colorize`** — los dos patrones de contraste.
5. **[P3] `/impeccable optimize`** — separar la administración del portal.
6. **[P3] `/impeccable polish`** — el anillo de foco y los colores a mano.
