# Los manuales — cómo se hacen

Son tres documentos, para tres momentos distintos:

| Fuente | PDF | Para qué |
|---|---|---|
| `manual.html` | Manual de uso | Cómo funciona la aplicación, ya cargada. Se lee una vez. |
| `guia.html` | Cargar el estudio | Campo por campo, **toda** la configuración de la aplicación. Se tiene al lado mientras se captura. |
| `novedades.html` | Lo nuevo de diciembre | Lo que se construyó después del manual. **No lo reemplaza: lo acompaña.** |

Los tres comparten los estilos: `guia.html` y `novedades.html` copian la cabecera de
`manual.html`. Si se cambia el diseño, hay que cambiarlo en los tres.

`guia.html` cubre **las 22 pantallas** de administración, en el orden en que hay que
cargarlas: cada paso se apoya en el anterior, y por eso el orden no es alfabético ni el del
menú. Los pasos 00 al 09 son lo que hay que tener antes de abrir; del 10 al 15 se puede dejar
para después, porque el estudio ya opera sin ellos. Es el documento que **caduca más rápido de
los tres**: cualquier campo nuevo en cualquier formulario lo deja incompleto, y un campo que
cambia de forma lo deja **equivocado**, que es peor. Pasó el 14-dic-2026: la guía mandaba
buscar un selector de «por clase o fijo» que ya eran cuatro campos que se suman, y quien la
siguiera habría buscado en la pantalla algo que no existe. Al tocar un formulario, revisar aquí.

`novedades.html` es un documento **con fecha**, no una lista viva: describe lo que entró el
14-dic-2026 — las nueve funciones de la mañana y las cinco de la tarde (nómina, reglas de un
plan, eventos, calificaciones y cumpleaños), catorce en total, en quince secciones. Lo de la
tarde se agregó **al mismo documento y no a uno nuevo** porque entró el mismo día: su alcance
es «lo que entró el 14 de diciembre», y partirlo en dos habría hecho que ninguno de los dos
fuera verdad por sí solo. Lo que venga después va en otro documento con su propia fecha, no dentro de éste;
así cada uno sigue siendo verdad el día que se mandó. Lo que ya se dio por conocido se mueve
al manual de uso.

El PDF sale de la fuente HTML. Para regenerarlo
después de editar el texto:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=9000 \
  --print-to-pdf="Manual de uso - Nexo Pilates.pdf" "file://$PWD/manual.html"
```

Y lo mismo con los otros dos:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=9000 \
  --print-to-pdf="Guia - Cargar el estudio.pdf" "file://$PWD/guia.html"
```

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=9000 \
  --print-to-pdf="Novedades - Lo nuevo de diciembre.pdf" "file://$PWD/novedades.html"
```

Se hace con Chrome y no con una herramienta de PDF porque el manual usa **la tipografía y la
paleta del manual de marca** —Cormorant y Montserrat, los seis tonos—, y eso se escribe en CSS.
Las fuentes se bajan de Google Fonts al generar, así que hace falta internet.

Las capturas de `novedades.html` llevan el prefijo `n-` para distinguirlas. Son **catorce**.
Casi todas miden 780 × 488; `n-planes.jpg` es más alta (780 × 614) a propósito: el panel de
reglas es largo y angosto, y en formato apaisado el texto quedaba ilegible. Se tomaron con el
navegador integrado emulando un ancho **menor** que el real (1040 px en vez de 1440), porque
así el modal ocupa más del cuadro y la letra se lee en el PDF. Las de `img/`
salieron del **sandbox**, no de producción: los nombres y los montos son
de la semilla de desarrollo. Es a propósito, para no publicar datos de alumnas reales en un
documento que circula por WhatsApp. Si se vuelven a tomar, que sea del sandbox.

El manual **no lleva números de página**: Chrome no sabe ponerlos sin añadir su propio
encabezado, que es feo. Por eso el índice va por secciones numeradas.

## Qué revisar cuando la aplicación cambie

La sección 12, *Lo que todavía no funciona*, es la que caduca primero. Hoy dice que el botón de
invitar no sirve y que los avisos no se mandan solos. Cuando eso deje de ser cierto, hay que
quitarlo, o el manual empieza a mentir.
