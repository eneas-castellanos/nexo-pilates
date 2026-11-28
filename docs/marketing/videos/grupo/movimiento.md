# Movimiento de los cinco cuadros — reel del grupo

Instrucciones para animar los cuadros de `cuadros/` en **Google Flow**, modo
*Video → Fotogramas*, modelo **Veo 3.1 Lite**, **9:16**, **720p**, **8 s**, **x1**
(10 créditos por clip). La opción *Generar videos sin sonido* va activada: el
reel es mudo a propósito y la música se decide al final.

**El principio**: pedir poco y concreto. El modelo rompe el dibujo cuando se le
pide una acción grande. Un gesto que empieza y termina, más una cámara que casi
no se mueve, ya se lee como animación.

Las cinco instrucciones comparten este encabezado y este cierre:

- **Encabezado** — `2D flat cartoon illustration, clean linework, warm cream and
  blush palette. Preserve the exact art style, characters, faces, clothing and
  background of the source image. Subtle motion only.`
- **Cierre** — `Camera: very slow push in. Do not change the art style. No new
  characters, no text, no lettering, no signage, no logos, no snow.`

| # | Cuadro | Movimiento que se pide |
|---|---|---|
| 1 | `01-llegan` | Las dos mujeres de la izquierda terminan el abrazo y se separan sonriendo; la del suéter claro baja la mano después de saludar; los dos hombres se dan una palmada en el hombro. Afuera, las hojas de la jacaranda se mecen y la luz moteada se mueve en el piso. |
| 2 | `02-preparan` | La de la izquierda termina de amarrarse la coleta y baja los brazos; la de junto estira los dos brazos arriba y los relaja; otra gira los hombros; el hombre de barba rota el torso despacio. |
| 3 | `03-clase` | Los seis hacen **una** repetición lenta y sincronizada: jalan las correas al pecho y sueltan, con los carros deslizándose por los rieles y regresando. |
| 4 | `04-cata` | El barista vierte un hilo de agua en espiral lenta sobre el dripper; sube vapor delgado; los cuatro invitados se inclinan un poco y sonríen. |
| 5 | `05-sobremesa` | Volutas finas de vapor suben de las tazas; la del suéter rosa levanta la taza y bebe; el grupo ríe; las velas parpadean. |

## Por qué ocho segundos si el reel usa menos

Veo 3.1 Lite cobra los mismos 10 créditos por 4, 6 u 8 segundos. Conviene pedir
siempre 8 y cortar lo que sobre al armar el reel: el metraje extra sale gratis y
da margen para elegir el mejor tramo.

## El presupuesto del día

Son 50 créditos diarios y cinco cuadros a 10. **No hay margen para un segundo
intento el mismo día.** Si un clip sale mal, se repite al día siguiente. El reloj
de las 24 horas arranca con la primera generación, no a medianoche.

## Lo que pasó al ejecutarlo (27-nov-2026)

- **Cuatro de cinco salieron.** `01-llegan`, `03-clase`, `04-cata` y `05-sobremesa`
  están en `clips/`, a 720x1280 y 24 fps.
- **`02-preparan` fue rechazado tres veces** por el filtro de contenido, con tres
  instrucciones distintas. Lo que lo dispara es la imagen, no el texto. Se queda
  como cuadro fijo con zoom.
- **Solo sirven los primeros tres segundos** de cada clip. Después la cámara se va
  de más y el vapor se vuelve garabato. El detalle está en `../LEEME.md`.
- El de las camas, que parecía el más riesgoso, salió bien: las máquinas aguantaron.

## El cuadro redibujado (28-nov-2026)

`02-preparan` se volvió a generar para que pase el filtro de Google. El original
quedó guardado en `base/02-preparan-descubierto.jpg`.

Qué cambió, y por qué: **ropa que cubre**. Mangas largas y pants completos en los
seis; nada de tops cortos, sombreras de deporte ni torsos descubiertos. Y las poses
dejaron de ser estiramientos para volverse gestos cotidianos —acomodar una toalla,
amarrarse una agujeta, destaparse la manga, sostener un termo—, que es lo mismo que
contaba la escena sin que el encuadre se vaya a los cuerpos.

Dos intentos. El primero cubrió la ropa pero **puso a los seis de beige**, y así no
se reconocen al cortar entre tomas. El segundo trae el color de cada quien escrito
en el prompt, persona por persona: blush, crema, champagne, gris cálido, carbón y
gris. Ese es el que quedó.

Como siempre, el cuadro 1 va de **referencia de sujeto** para conservar las caras.
La URL del cuadro vigente en el CDN de Gamma se puede recuperar cruzando el tamaño
exacto del archivo local contra las URLs del historial.

**Falta probarlo.** Que el filtro lo acepte es una hipótesis —que lo que estorbaba
eran los cuerpos y no otra cosa— y no se confirma hasta animarlo. Los créditos de
Flow del día se agotaron; se intenta cuando se renueven.
