---
target: la superficie de administración en celular
total_score: 24
max_score: 40
na_heuristics: 
p0_count: 2
p1_count: 4
target_identity: "file:/Users/Eneas/Mac Pro Docs/MAC Pro Docs/Claude/Code/Nexo Pilates v2/src/vistas/admin"
timestamp: 2026-12-15T04-53-13Z
slug: src-vistas-admin
closed: true
---
Method: dual-agent (A: revisión de diseño · B: detector + evidencia de navegador, aisladas y en paralelo)

Objetivo: `src/vistas/admin/` evaluado EN CELULAR (375×812). Modo Operate.
Vara de medir: PRODUCT.md principio nº1 — «El celular del dueño es el escritorio».

## Puntaje de salud de diseño

| # | Heurística | Puntaje | Hallazgo clave |
|---|---|:---:|---|
| 1 | Visibilidad del estado | 3 | En el POS móvil el ticket deja de ser pegajoso: eliges productos sin ver el total |
| 2 | Correspondencia con el mundo real | 3 | «Haz clic en una clase» y «Toca un producto de la izquierda» hablan de escritorio |
| 3 | Control y libertad | 3 | `Deshacer` y `Mejor no` excelentes; el botón `Cerrar` del modal queda fuera de pantalla |
| 4 | Consistencia y estándares | 2 | Lista de personas es `.alerta-item` en Inicio/Recepción y `<table>` en Alumnos/pase de lista |
| 5 | Prevención de errores | 2 | `Faltó` ejecuta sin confirmar desde 59×25 px, a 6 px de `Asistió` |
| 6 | Reconocimiento antes que recuerdo | 2 | Paquete, clases y vencimiento tras un scroll lateral que nada anuncia |
| 7 | Flexibilidad y eficiencia | 2 | Ninguna de las 8 cifras es tocable |
| 8 | Estético y minimalista | 2 | Inicio mide 7.2 pantallas |
| 9 | Recuperación de errores | 3 | Los mensajes nombran problema, causa y salida, y conservan el ticket |
| 10 | Ayuda y documentación | 2 | Los `title` no existen en táctil |
| **Total** | | **24/40** | **Aceptable (60 %)** |

Ninguna heurística se marcó n/a: máximo aplicable 40.

## Veredicto de especificidad

El lenguaje visual es inconfundiblemente de este producto; la arquitectura de la pantalla en
celular no lo es. 14 de las 30 vistas de administración contienen `<table>` y la única estrategia
móvil para todas ellas es `.card{overflow-x:auto}`. Recepción y POS sí tienen layout propio para
celular y funcionan; Alumnos, el pase de lista y Reportes no recibieron nada. La app no es mala en
móvil: está a medias, y la mitad que falta es la que PRODUCT.md declara irrenunciable. Reportes
está legítimamente exento («la laptop es el cierre del día»); Inicio, Agenda, pase de lista y
Alumnos no lo están.

Detector sobre el objetivo: 8 hallazgos (3 warning, 5 advisory). 4 falsos positivos cubiertos por
«Excepciones declaradas» de DESIGN.md, incluido overused-font sobre Montserrat, que el manual de
marca exige. 2 legítimos: borde lateral de 5px en CatalogoClases.jsx:84 (lo prohíbe un Don't
explícito fuera de la tarjeta de clase) y #ccc/#666 en la ventana de impresión de Credencial.jsx.

Overlay: inyección comprobada, live-server en 8400, detector corrido en 5 pantallas, servidor
detenido y pestaña cerrada. No queda overlay en pantalla.

## Problemas prioritarios

### [P0] El modal del pase de lista se sale de la pantalla
Modal 405 px en viewport de 375; borde derecho en 413. 8 de 21 botones cortados, `Cerrar`
incluido. En la pantalla de cancelar llega a 415 y los dos botones de decisión se leen «Cancelar y
devolve…» / «Cancelar sin devolve…», cortados justo donde se diferencian.
CAUSA EN DISPUTA: la revisión de diseño la atribuye a `min-width:auto` del modal como ítem flex
inflado por el ancho mínimo de la tabla (379+32); la evidencia de navegador la atribuye al
desbordamiento de la página y lo probó (forzar flex-wrap en .mini-tabs llevó el modal de 405 a
359). Contra la segunda: la ficha de alumna, sin tabla, mide 349 y no se corta. No resuelto.
Arreglo (compatible con las dos): `min-width:0` en `.modal`; envolver la tabla en contenedor con
`overflow-x:auto`; arreglar `.mini-tabs`; botones de cancelar con el verbo distintivo al frente.
→ /impeccable adapt

### [P0] Alumnos esconde en celular las respuestas que el producto promete
Tabla de 729 px en tarjeta de 345. Paquete activo, Clases, Vence, `Perfil` y `Vender paquete`
quedan fuera sin ninguna afordancia. «¿Quién debe?» y «¿a quién se le acaba el paquete?» son 2 de
las 4 preguntas que PRODUCT.md define como el éxito del producto.
Mismo patrón en Pagos, Productos, Cupones, Salas, Usuarios, Paquetes, Egresos e Invitados.
Arreglo: tarjeta por renglón bajo 700 px reutilizando `.alerta-item`. → /impeccable adapt

### [P1] El cupo de las tarjetas de clase: 11 px a 2.7:1, ×51
Solo lo encontró el detector. `.clase-card .cupo` #6e6159 11px sobre el degradado del instructor:
2.9:1 sobre #c7b19c, 2.7:1 sobre #c6a5ae; tarjeta llena #b23a2b sobre #b7ada5 = 2.7:1. DESIGN.md
exige ≥4.5:1 sobre el tinte al 10 %, pero el texto cae sobre el tramo al 50 %. No excepcionado.
→ /impeccable audit

### [P1] La acción más repetida del día mide 25 px de alto
`Asistió` 70×25, `Faltó` 59×25, gap 6px. En Inicio 43 de 44 controles bajo 32 px de alto; ninguno
de los 4 módulos principales llega a 44×44. DESIGN.md promete «nunca menos de 32px de alto
tocable». `Faltó` ejecuta sin confirmar; lo salva el `Deshacer` del renglón. → /impeccable adapt

### [P1] Inicio son 7.2 pantallas y las cifras no llevan a la tarea
5,886 px, 34 renglones de alerta sin tope. Las 8 tarjetas de cifra son `<div>` sin onClick.
→ /impeccable distill

### [P1] Las pestañas de la Agenda desbordan 56 px
`.mini-tabs` 417 px con flex-wrap:nowrap y sin overflow-x. `Ocupación` queda fuera de pantalla.
→ /impeccable adapt

## Banderas rojas por persona

Juan Antonio (dueño, celular entre clases): tarea nuclear cortada; no puede cerrar el modal con el
botón que dice cerrar; no puede contestar «¿a quién se le acaba el paquete?»; la decisión de dinero
le llega truncada. Lo único cómodo es Recepción — la pantalla que sí recibió layout móvil.

Lorena (admin en la tableta del mostrador): al abrir una ficha, el expediente clínico llena la
pantalla antes que los paquetes, porque en celular las dos columnas colapsan. Dato sensible bajo
LFPDPPP a la vista de quien esté enfrente.

Sam (lector de pantalla): no existe un solo encabezado en la administración; los títulos son
`<div class="page-title">`. Solo Recepcion.jsx tiene encabezados. El anillo de foco documentado
solo lo reciben los campos, no los botones.

## Observaciones menores

Placeholder de cámara apagada de 190 px. Doble numeración `(01)` + `01` compitiendo en tarjetas de
160 px. Etiquetas de cifra partidas en dos renglones. `confirm()` nativo para borrar una clase.
`span.beta` a 9.5 px, bajo la propia rampa. Bien: lang="es", viewport sin user-scalable=no, cero
desbordamiento en Recepción, POS y ficha.

## Preguntas

1. Si el celular es el escritorio, ¿por qué la vista por omisión de la Agenda es Semana?
2. Si el error ya es reversible con `Deshacer`, ¿por qué `Faltó` sigue exigiendo puntería?
3. Se escribió la pantalla de cancelar con cuidado y el layout la cortó. ¿Qué otros textos buenos
   están llegando truncados?
4. Recepción ya resolvió esto bien. ¿Qué impidió que su patrón llegara a las otras ocho vistas?
