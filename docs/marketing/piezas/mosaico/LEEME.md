# Mosaico 3×3 — la invitación

**Sábado 5 de diciembre de 2026, 11:00.** Clase de Pilates Reformer y, al terminar, la
experiencia sensorial de café.

Nueve piezas de 1080×1350 px que son **una sola imagen cortada en nueve**. Se generan
con `python3 mosaico.py` desde la carpeta de arriba. Las fotos vienen de `../fotos/`.

**Cómo se publica: de un solo golpe, como carrusel de nueve.** Decidido el 26-nov. Se
desliza en orden, de `pieza-1` a `pieza-9`.

> Si algún día se quiere además como cuadrícula del perfil, se publican de una en una
> **al revés** —`pieza-9` primero, `pieza-1` al final—, porque Instagram acomoda lo más
> nuevo arriba a la izquierda, y no se puede publicar nada más en el feed hasta que
> estén las nueve.

## Las doce juntas

El save the date (1×3) y el mosaico (3×3) **están diseñados como una sola pieza de
doce**. Como se publica primero el save the date, en la cuadrícula queda hasta abajo
—lo más nuevo sube—, así que la composición se lee:

```
 fila 1   mosaico      la clase · 05 diciembre · la canela
 fila 2   mosaico      11:00 · una clase y después la mesa · la taza en la cama
 fila 3   mosaico      la taza en las manos · cuatro cafés · la barra
 fila 4   save date    la posada empieza · SAVE THE DATE · y termina en la mesa
```

Las dos patas del arco bajan del mosaico y siguen de corrido por el save the date, que
es lo que amarra los doce. `conjunto.png`, en la carpeta de arriba, es esa vista; se
arma con `python3 conjunto.py` después de correr los otros dos.

## Cómo está armado

Las dos mitades del evento **van entretejidas, no apiladas**: cada fila y cada columna
mezcla pilates y café, para que se lea como una sola experiencia y no como dos cosas
pegadas.

```
 1 la clase          2  05 diciembre      3 la canela
 4 11:00             5  una clase y       6 la taza sobre
                        después la mesa      la cama   ←  la unión
 7 la taza en        8  cuatro cafés      9 la barra del
   las manos            cero azúcar          Reformer
```

- **Fila 1:** pilates · fecha · café
- **Fila 2:** la hora · el mensaje que los amarra · la foto que los une
- **Fila 3:** café · la cata · pilates

`pieza-6` es **la taza sobre la madera de la cama Reformer**: dice todo el evento en una
sola toma y es la foto firma de la serie. `pieza-5`, al centro, lleva el mensaje:
*una clase, y después la mesa*.

Un **arco gigante** —la firma arquitectónica del estudio— cruza siete de las nueve
piezas. Es lo que las hace rompecabezas: cada pieza enseña un pedazo de arco que sola
no se explica, y juntas lo cierran.

## El tono navideño

No entra por gorros ni por rojo y verde, sino **por el café mismo**: los dos últimos de
la cata saben a manzana, canela, caramelo y ciruela, que es exactamente a lo que sabe
un ponche. De ahí salen las dos cosas navideñas del mosaico:

- `pieza-3`, la canela cayendo sobre la espuma, con manzana deshidratada y palos de
  canela sobre lino.
- El pie de `pieza-8`: *los dos últimos saben a ponche*.

Nada más. En diciembre todo el mundo pone esferas; lo que distingue a esta mesa es que
el diciembre está adentro de la taza.

## Los datos que llevan impresos

`pieza-4` dice *Por reserva · Cupo para diez*. `pieza-5`, al centro, lleva el resto:

- **Reservas · WhatsApp 56 3275 0477**
- **Precio preferencial de apertura** — sin cifra, a propósito
- **Av. Insurgentes Sur 1391 · Mixcoac** — *Sur*, no *Centro*; la ficha de WhatsApp
  del estudio tiene mal ese dato y hay que corregirla
- Y la línea que explica qué es: *experiencia sensorial de Pilates Reformer y cata de
  café de especialidad*

El precio va en el copy y en WhatsApp, donde se puede explicar. Así las piezas no
caducan si se mueve.

## Qué dice cada pieza

Las piezas de foto no llevan texto a propósito: el dato va en el copy. Estas son las
nueve líneas, una por pieza, listas para pegar.

1. **La clase.** Cincuenta minutos de Reformer. Lo que pasa después es la otra mitad.
2. **05 de diciembre.** Sábado. Apúntalo.
3. **La canela.** Diciembre no se pone encima: ya está adentro de la taza.
4. **11:00.** Llegas a las 10:45 y te vas cuando quieras.
5. **Una clase. Y después, la mesa.** Eso es todo el plan.
6. **La taza sobre la cama.** Si te preguntas de qué se trata, es exactamente esto.
7. **La taza en las manos.** La parte que normalmente no cabe en un estudio.
8. **Cero azúcar.** No es regla de nadie: es para que el café sepa a lo que sabe.
9. **La barra.** Primero el cuerpo.

## Antes de publicar

- **Las fotos son de IA.** Se pueden usar como invitación, **nunca presentadas como
  fotos del estudio ni de alumnas**. En cuanto existan las del 5 de diciembre, estas se
  retiran. Ver `../referencia/LEEME.md`.
- **La marca del tostador no aparece** en ninguna pieza ni se etiqueta.

**Repuesto:** `../fotos/cafe-tazas.jpg` (las cuatro tazas desde arriba) y
`../fotos/cafe-vertido.jpg` (el vertido) no están en el mosaico y quedan libres para
stories o para el carrusel de métodos.
