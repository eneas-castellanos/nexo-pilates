# Videos en caricatura — prueba de concepto

Línea de contenido aparte de la campaña del mosaico, inspirada en cuentas como
[@theoopsleys](https://www.instagram.com/theoopsleys/): **caricatura, personajes
propios que no hablan, un chiste por video.**

La prueba es `prueba/reel-primera-vez.mp4` — 11 segundos, 1080 × 1920, sin audio.
Se arma con `python3 reel.py`.

## Por qué sin diálogo

Decisión de Eneas, y es la correcta: el diálogo con labios sincronizados en español
es la parte que peor sale. Sin diálogo, el chiste se cuenta con **la cara del
personaje y un rótulo en pantalla**, que además se lee con el celular en silencio,
que es como la mayoría ve los reels.

El audio se le pone **en la app al publicar**, con un audio de tendencia. Por eso el
mp4 va mudo a propósito.

## Los personajes

Son de Nexo y se repiten en todos los videos. Nada de copiar a nadie.

**La primeriza** — mujer mexicana de unos 35 años, chongo castaño despeinado, ropa
deportiva color crema. Es el personaje con el que se identifica la alumna nueva: llega
confiada, sufre, y termina feliz. Nunca queda ridiculizada; el chiste es la sorpresa,
no la burla.

**La instructora** — bodysuit azul marino, siempre serena, siempre sonriendo apenas.
No se inmuta. El contraste entre las dos es el motor de todos los chistes.

**El lugar** — el estudio con los arcos altos, piso de madera miel, paredes blush y
crema. Los arcos son la firma del estudio y hacen que el video se reconozca sin
logotipo.

Para que el personaje sea el mismo en cada cuadro se pasa el primer cuadro como
**referencia de sujeto** al generar los demás. Funciona razonablemente; no es
perfecto.

## El chiste de esta prueba

Tres tiempos, que es la estructura que conviene repetir:

| Cuadro | Qué se ve | Rótulo |
|---|---|---|
| 1 | Llega confiada, mano en la cintura, viendo el reformer | *Qué tan difícil puede ser.* |
| 2 | De cabeza en el reformer, pies en las correas, ojos de pánico | *Minuto cuatro.* |
| 3 | En la mesa con el café, feliz y derrotada | *Y luego, la mesa.* |
| cierre | Tarjeta de marca con fecha, teléfono y dirección | — |

El tercer tiempo es el que vende: **el chiste termina en la sobremesa**, que es justo
lo que se está promocionando.

## Lo que esto NO es

**No es animación de personaje.** Son cuadros fijos con movimiento de cámara —un zoom
lento sobre cada uno— y cortes. El personaje no se mueve.

Para que de verdad se muevan hace falta **crédito en Higgsfield**, que es la
herramienta de imagen a video. Al 27-nov-2026 la cuenta marcó *Not enough credits*, y
el modelo Soul de generación de imagen marcó *Unavailable model*. Los cuadros de esta
prueba se generaron con Gamma, que sí tiene crédito (≈50–70 por imagen, quedaban
10,270).

Con crédito, el mismo guion de tres tiempos se puede animar: cada cuadro se convierte
en un clip de unos segundos y se pegan igual, con `ffmpeg`.

## Antes de publicar

- **Instagram le pone sola la etiqueta «Contenido de IA».** No hay que esconderlo y no
  es problema: nadie confunde una caricatura con el estudio. Es más limpio que las
  fotos de IA de la campaña, que sí se pueden confundir.
- **El personaje no es una alumna real** y no debe presentarse como tal.
- **Esto no se mezcla con el mosaico.** La campaña fija es minimalista y elegante; la
  caricatura es otro registro. Van en momentos distintos, y la caricatura solo
  funciona si hay **volumen y personaje repetido**: un video suelto no construye nada.
- El reel se publica vertical completo. Lo del recorte a cuadrado aplica igual aquí:
  ver `../piezas/encuadre-instagram.md`.
