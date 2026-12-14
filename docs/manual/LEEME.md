# Manual de uso — cómo se hace

El PDF que se les manda a los socios sale de `manual.html`, que es la fuente. Para regenerarlo
después de editar el texto:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=9000 \
  --print-to-pdf="Manual de uso - Nexo Pilates.pdf" "file://$PWD/manual.html"
```

Se hace con Chrome y no con una herramienta de PDF porque el manual usa **la tipografía y la
paleta del manual de marca** —Cormorant y Montserrat, los seis tonos—, y eso se escribe en CSS.
Las fuentes se bajan de Google Fonts al generar, así que hace falta internet.

Las capturas de `img/` salieron del **sandbox**, no de producción: los nombres y los montos son
de la semilla de desarrollo. Es a propósito, para no publicar datos de alumnas reales en un
documento que circula por WhatsApp. Si se vuelven a tomar, que sea del sandbox.

El manual **no lleva números de página**: Chrome no sabe ponerlos sin añadir su propio
encabezado, que es feo. Por eso el índice va por secciones numeradas.

## Qué revisar cuando la aplicación cambie

La sección 12, *Lo que todavía no funciona*, es la que caduca primero. Hoy dice que el botón de
invitar no sirve y que los avisos no se mandan solos. Cuando eso deje de ser cierto, hay que
quitarlo, o el manual empieza a mentir.
