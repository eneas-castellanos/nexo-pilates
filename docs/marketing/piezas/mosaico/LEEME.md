# La invitación 3×3 — nueve piezas, dos momentos

**Sábado 5 de diciembre de 2026, 11:00.** Una experiencia sensorial: Pilates Reformer
y cata de café de especialidad.

Nueve piezas de 1080×1350 px que son **una sola imagen de 3240×4050 cortada en nueve**.
Se generan con `python3 mosaico.py` desde la carpeta de arriba; las fotos vienen de
`../fotos/`.

```
 1 primero el cuerpo   2  11:00               3 aquí se juntan      ┐
                          PILATES REFORMER                          │ info del evento
 4 diciembre ya está   5  cuatro cafés        6 y nadie se va       │ (2×3, después)
   en la taza             cero azúcar            corriendo          ┘

 7 la posada empieza   8  SAVE THE DATE       9 y termina           ┐ save the date
   moviéndose             05 de diciembre        en la mesa         ┘ (1×3, hoy)
```

**La columna de en medio es la espina**: la clase, el café y la fecha, en tres paneles
de color que bajan por el centro —madera miel, ónix, ciruela cacao—. Las seis de los
lados son fotos, y sus seis líneas se leen de corrido de arriba abajo.

Un **arco gigante** —la firma arquitectónica del estudio— cruza siete de las nueve. Es
lo que las hace rompecabezas: cada pieza enseña un pedazo de arco que sola no se
explica, y juntas lo cierran.

`mapa-arco.png` es ese arco visto entero, con los cortes encima y el nombre del pedazo
que le toca a cada pieza: arranca en el piso de la 7, sube por la 4, cruza la 1,
corona en la 2 y baja igual del otro lado —3, 6, 9—. Las únicas dos que no lo llevan
son la 5 y la 8; la 8 tiene en su lugar su propio arco de luz detrás de la fecha. Se
genera con `python3 mapa-arco.py`, que lee las piezas de `mosaico.py`, así que siempre
refleja el arte vigente.

## Cómo se publica

Instagram acomoda lo más nuevo arriba a la izquierda. Como el save the date sale
primero, **queda hasta abajo** y la información se le va acomodando encima hasta que
las nueve cierran.

**Hoy, el save the date.** En este orden, que es al revés:

| Orden | Pieza | Qué es |
|---|---|---|
| 1º | `pieza-9` | Y termina en la mesa |
| 2º | `pieza-8` | Save the date · 05 de diciembre |
| 3º | `pieza-7` | La posada empieza moviéndose |

**Después, la información del evento.** También al revés: `pieza-6`, `pieza-5`,
`pieza-4`, y luego `pieza-3`, `pieza-2`, `pieza-1`. Al terminar, la cuadrícula se lee
en orden de 1 a 9.

**La regla**: entre la primera y la última no se publica nada más en el feed, o se
desacomoda. Stories y reels sí, esos no tocan la cuadrícula.

> **Si no te quieres amarrar**, la alternativa es un carrusel: las tres del save the
> date hoy en una sola publicación (`pieza-7`, `8`, `9`, en orden de lectura) y las
> seis restantes después en otra. Pierdes el mosaico del perfil, pero nada depende del
> orden ni de dejar el feed quieto.

## Lo que dicen las piezas

Las fotos llevan una línea corta; el resto va en los tres paneles del centro.

- **`pieza-2` · la clase.** 11:00 · Pilates Reformer. Cincuenta minutos. Diez camas.
  Todos los niveles, también si nunca te has subido a una. *Por reserva · Cupo para
  diez.* Esa línea de «también si nunca te has subido a una» es la que quita el miedo
  de entrar.
- **`pieza-5` · el café.** Cuatro cafés. Cuatro métodos. Cero azúcar. Una cata, no un
  coffee break. Los dos últimos saben a ponche.
- **`pieza-8` · el save the date.** 05 de diciembre, sábado 11:00. *Una experiencia
  sensorial: Pilates Reformer y cata de café de especialidad.* Reservas · WhatsApp
  **56 3275 0477**. Diez lugares · Precio preferencial por apertura. Av. Insurgentes
  Sur 1391 · Mixcoac.

Las seis líneas de las fotos, en orden de lectura: *Primero el cuerpo. · Aquí se
juntan. · Diciembre ya está en la taza. · Y nadie se va corriendo. · La posada empieza
moviéndose. · Y termina en la mesa.*

## El precio

**No está impreso en ninguna pieza, a propósito.** Dicen *por reserva*, *diez lugares*
y *precio preferencial por apertura*; el número va en el copy y en WhatsApp, donde se
puede explicar y donde se levanta la reserva. Así nada caduca si el precio se mueve.

**Enlace de WhatsApp** con el mensaje ya escrito, para la bio o el sticker de stories:

```
https://wa.me/525632750477?text=Hola,%20quiero%20reservar%20mi%20lugar%20para%20Nexo%20Caf%C3%A9%20del%205%20de%20diciembre
```

## Copy sugerido para la publicación de hoy

> **Save the date.** Sábado 5 de diciembre, 11:00.
>
> Una experiencia sensorial: **Pilates Reformer y cata de café de especialidad.**
> Primero cincuenta minutos de clase. Después nos quedamos en la mesa a probar cuatro
> cafés con cuatro métodos distintos, y a platicar de dónde vienen, cómo se preparan y
> cómo se toman de verdad. En esa mesa no hay azúcar: es para que cada café sepa a lo
> que sabe.
>
> Los dos últimos saben a ponche —manzana, canela, ciruela—, así que sí, es nuestra
> posada. Solo que esta empieza moviéndose.
>
> **Es por reserva y somos diez.** Precio preferencial por apertura.
> Reserva por WhatsApp: **56 3275 0477**.
>
> Av. Insurgentes Sur 1391, piso 1, local 104 · Insurgentes Mixcoac, CDMX

## El tono navideño

No entra por gorros ni por rojo y verde, sino **por el café mismo**: los dos últimos de
la cata saben a manzana, canela, caramelo y ciruela, que es a lo que sabe un ponche. De
ahí salen la foto de la canela (`pieza-4`), el bodegón con anís y pera (`pieza-9`) y la
palabra que amarra la fila de abajo: **posada**, la única fiesta de diciembre que
empieza moviéndose.

En diciembre todo el mundo pone esferas. Lo que distingue a esta mesa es que el
diciembre está adentro de la taza.

## Antes de publicar

- **La dirección va como Insurgentes *Sur*.** Si la ficha de WhatsApp o el mapa dicen
  «Insurgentes Centro», es porque **Google Maps tiene mal etiquetada toda la avenida**.
  No es un dato por corregir del lado del estudio: lo correcto es Sur y así va impreso.
- **Las fotos son de IA.** Se pueden usar como invitación, **nunca presentadas como
  fotos del estudio ni de alumnas**. En cuanto existan las del 5 de diciembre, estas se
  retiran. Ver `../referencia/LEEME.md`.
- **La marca del tostador no aparece** en ninguna pieza ni se etiqueta.
- **Facebook va aparte**: allá no hay cuadrícula de perfil. Ver `../facebook/LEEME.md`.
- **WhatsApp también va aparte**: la pieza se reenvía sola, así que trae el programa
  de la mañana impreso. Ver `../whatsapp/LEEME.md`.
- **Al subir, abrir la imagen a 4:5** con el icono de flechas (⤢), o Instagram la
  recorta a cuadrado y se come el pie de la pieza. Pasó el 27-nov; el detalle y el
  margen de seguridad para las piezas nuevas están en `../encuadre-instagram.md`.

**Repuesto:** `../fotos/cafe-tazas.jpg`, `../fotos/cafe-vertido.jpg` y
`../fotos/navidad-reformer.jpg` no están en la invitación y quedan libres para stories.

**Retiradas:** `../fotos/pilates-clase-con-columna.jpg` es la versión anterior de la
`pieza-1`, con una columna blanca atravesada en el encuadre.
`../fotos/pilates-barra.jpg` es la anterior de la `pieza-7`: un recorte de manos sobre
una barra de madera que no se leía como reformer. Las dos se cambiaron el 26-nov. Las
otras candidatas que se consideraron para la `pieza-7` están en
`../fotos/opciones-pieza7/`.
