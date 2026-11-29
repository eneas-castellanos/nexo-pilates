# Versiones para Facebook

**Facebook no tiene cuadrícula de perfil.** Allá cada publicación se ve sola, una por
una, y la página no arma mosaico. Por eso el 3×3 y el 1×3 no se traducen tal cual: lo
que funciona es **una sola imagen que se baste sola**.

Se generan con `python3 facebook.py` desde la carpeta de arriba. Mismas fotos, misma
paleta y mismo logotipo que las piezas de Instagram, para que sea la misma campaña.

**Las tres publicaciones miden lo mismo**, 1080 × 1350 —el vertical más alto que
admite el feed—, para subirlas sin pensar en el tamaño.

| Archivo | Medida | Para qué |
|---|---|---|
| `fb-savethedate.png` | 1080 × 1350 | El save the date. Se publica hoy, al mismo tiempo que las piezas 7 a 9 de Instagram |
| `fb-invitacion.png` | 1080 × 1350 | La invitación completa. Se publica después, cuando salgan las piezas 1 a 6 |
| `fb-evento.png` | 1080 × 1350 | *La posada empieza moviéndose*: el ángulo de diciembre, sobre la fila de camas |
| `fb-evento-portada.png` | 1920 × 1005 | **No es publicación**: es el encabezado del evento de Facebook |

La portada del evento **es la única que no mide igual, y tiene que ser así**. Facebook
recorta el encabezado del evento a banda ancha; si ahí se sube una de 1080 × 1350 se
come el logotipo de arriba y el teléfono de abajo. Por eso conserva su proporción.

**Ninguna lleva precio impreso.** Todas dicen *reservas · WhatsApp 56 3275 0477*,
*diez lugares* y *precio preferencial por apertura*; el número va en el texto de la
publicación. Todas explican también qué es: **una experiencia sensorial de Pilates
Reformer y cata de café de especialidad**.

Las tres publicaciones **dicen cosas distintas**: la fecha, la promesa y el ángulo de
diciembre. Ninguna repite el titular de otra, porque en Facebook se ven seguidas en la
misma página.

La dirección va como **Av. Insurgentes Sur 1391, piso 1, local 104 · Mixcoac**. *Sur*,
no *Centro*: si Google Maps o la ficha de WhatsApp dicen «Centro», es porque Google
tiene mal etiquetada toda la avenida.

## Detalles que importan

- **La foto tiene que decir que esto es pilates.** Un bodegón de café solo se lee
  como cafetería y pierde la esencia del estudio. El café entra por el texto y por
  las tazas que están **sobre una cama de pilates**; la portada del evento lleva
  directamente a alguien en el reformer, con los arcos de fondo.
- **La portada del evento reserva los 310 px de abajo.** Ahí Facebook encima el
  título del evento, la fecha y los botones, y lo que caiga en esa franja no se ve
  en celular. La primera versión perdía el teléfono y la dirección completos.
- **La portada no repite la dirección.** El evento de Facebook ya la lleva como
  campo propio debajo del encabezado; repetirla solo quitaba aire al arte.
- **El evento de Facebook vale la pena.** Es gratis, manda recordatorio a quien dice
  que asiste, y la gente puede invitar a sus conocidos. Para diez lugares, es la
  herramienta más barata que hay. La portada ya está hecha a la medida.
- La portada de evento **se recorta de los lados en el celular**, así que el texto
  está metido al centro a propósito. No moverlo hacia las orillas.
- La medida 1920 × 1005 es la vigente. La anterior era 1920 × 1080 y Facebook la
  cambió justamente para evitar recortes en celular; no usar la vieja.
- Si en vez de una imagen se quiere subir el mosaico completo a Facebook, **no se sube
  cortado en nueve**: se sube `../mosaico/mosaico-completo.png`, que es la imagen
  entera. Cortada no se arma sola allá.
- Facebook comprime fuerte. Subir siempre el PNG, no una captura.

## Antes de publicar

- **Las fotos son de IA.** Nunca presentadas como fotos del estudio ni de alumnas.
  Ver `../referencia/LEEME.md`.
- **La marca del tostador no aparece** en ninguna pieza ni se etiqueta.
