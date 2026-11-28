# Movimiento de los cinco cuadros — reel de la pareja

Cómo animar `cuadros/` en **Google Flow**: *Video → Fotogramas*, **Veo 3.1 Lite**,
**9:16**, **720p**, **8 s**, **x1** (10 créditos por clip), con *Generar videos sin
sonido* activado. El mismo procedimiento del reel del grupo; el detalle de la
herramienta está en `../LEEME.md`.

**De cada clip solo se usan los primeros 2.8 segundos.** Después la cámara se va de
más. Se piden 8 porque cuestan lo mismo que 4.

## El estado hoy

| Cuadro | Clip | Nota |
|---|---|---|
| `01-calle` | **hecho**, en `clips/` | Fue la prueba. Pasó el filtro y quedó bien |
| `02-entrada` | pendiente | Se anima **el original sin logotipo**; ver abajo |
| `03-adentro` | pendiente | |
| `04-clase` | pendiente | |
| `05-cafe` | pendiente | |

Son cuatro clips, 40 créditos: caben en un solo día de los 50 que da Workspace.

## Las cinco instrucciones

Todas abren con `2D flat cartoon illustration, clean linework, warm palette.
Preserve the exact art style, characters, faces, clothing and background of the
source image. Subtle motion only:` y cierran con `Camera: very slow push in. Do not
change the art style. No new characters, no text, no lettering, no signage, no
logos, no snow.`

| # | Movimiento que se pide |
|---|---|
| 1 | Caminan unos pasos hacia la cámara tomados de la mano; ella gira apenas la cabeza como quien percibe un olor y sonríe. Dos o tres cintas finas de aroma se curvan junto a ellos. Las ramas de jacaranda y buganvilia se mecen y la luz moteada se mueve en el empedrado. |
| 2 | Se detienen frente a la entrada; ella cierra los ojos un segundo oliendo, él mira hacia adentro. El aroma sale en cintas finas por el arco de la puerta. **La cámara se queda quieta** (ver abajo). |
| 3 | La encargada extiende la mano señalando las camas; los dos giran la cabeza para mirarlas; ella levanta las cejas. |
| 4 | Los dos hacen **una** repetición lenta sobre los reformers, jalando y soltando; al fondo el barista acomoda una taza en la barra. |
| 5 | Vapor fino sube de las tazas; alguien levanta la suya y bebe; el grupo ríe y las cabezas giran en la conversación; las velas parpadean. |

**El aroma va fino.** En el prompt va explícito *two or three thin translucent
ribbons… NOT a thick cloud, NOT billowing smoke*. Veo engorda el vapor conforme
avanza el clip; a los 2.8 segundos todavía está delgado, y por eso el recorte.

## El cuadro 2: el logotipo de la fachada

Este no se puede animar como los otros. El letrero lleva el `logo-blanco.svg`
**compuesto a mano en perspectiva** con `../medir.py` y `../letrero.py`; si se manda
esa imagen a Flow, el modelo deforma el logotipo y queda ilegible.

Por eso a Flow se le manda **`base/02-entrada-sinlogo.jpg`**, el original con el
letrero vacío, y el logotipo se compone **después, sobre el video**.

El plan, cuando exista el clip:

1. Pedirlo con la cámara lo más quieta posible, para que el letrero no se mueva.
2. Extraer los cuadros del clip.
3. Correr `medir.py` en cada uno: encuentra la cara del letrero por color y devuelve
   sus cuatro esquinas. Como mide cuadro por cuadro, sigue al letrero si se mueve.
4. Suavizar las cuatro trayectorias en el tiempo, o el logotipo va a vibrar.
5. Componer con `letrero.py` y volver a codificar.

**Si eso sale mal, el cuadro 2 se queda fijo.** No es grave: en el reel del grupo una
toma fija entre cuatro animadas no se nota, y vale más un logotipo nítido que un
movimiento de más.

## Lo que la prueba enseñó sobre el filtro

En el reel del grupo, `02-preparan` fue rechazado tres veces y se concluyó que el
problema era la ropa: cuerpos en top corto. **La prueba del cuadro 1 desmiente eso.**
Aquí ella trae top corto y torso descubierto, y pasó a la primera.

Lo que distingue a los dos cuadros no es la ropa, son **las poses**: el del grupo era
gente estirándose, con brazos arriba y el cuerpo como asunto del encuadre. El de la
calle es gente caminando. El filtro reacciona a la pose, no a la prenda.

Eso es buena noticia para este reel: **los cuatro cuadros que faltan son poses
normales** —pararse, señalar, ejercitarse en la cama, estar sentado a la mesa— y
deberían pasar. El de más riesgo es el 4, por el parecido con un estiramiento.
