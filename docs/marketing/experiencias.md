# Programa de Experiencias — Nexo Pilates & Functional HUB

Documento de trabajo. Fecha: 24-nov-2026. Autor: Artica Digital para Juan Antonio González Plata.
Las cifras marcadas como *supuesto* hay que confirmarlas con el estudio antes de publicar nada.

---

## 0. Datos de referencia (tomados de `nexopfhub.com`, 24-nov-2026)

> **Provisionales.** La página se montó para probar y ajustar con el equipo directivo, así que precios, disciplinas y horarios se están moviendo. Lo que sigue es la foto del 24-nov y sirve para dimensionar, no para publicar. En cuanto cierren los números definitivos se actualiza esta sección y todo lo que cuelga de ella (precio de la experiencia, economía del evento y valor del cupón).

- **El estudio abrió el 21-nov-2026.** Lleva tres días de vida. Es el dato que manda sobre todo lo demás de este documento.
- **Dirección**: Av. Insurgentes Sur 1391, piso 1, local 104, Col. Insurgentes Mixcoac, Alcaldía Benito Juárez, **C.P. 03920**, CDMX.
- **WhatsApp del estudio**: **+52 56 3275 0477**. Es el número de la ficha de empresa de WhatsApp y es por donde se levantan las reservas; ya está impreso en las piezas. Horario publicado ahí: 6:00 a 22:00.
- **Ojo con la dirección en WhatsApp**: la ficha de empresa dice *Av. Insurgentes **Centro** 1391*, pero el C.P. 03920, la colonia Mixcoac y el mapa (Actipan, Algeciras) son de **Insurgentes Sur**; Insurgentes Centro está en la Cuauhtémoc. El flyer de inauguración también dice Sur. Las piezas van con **Sur** y la ficha de WhatsApp hay que corregirla, o la gente va a buscar a treinta cuadras de distancia.
- Contacto publicado en la página: hola@nexohub.mx.
- **Instalaciones**: 10 camas Reformer, dos salones (Pilates y Funcional), cupo máximo 15, grupos de 10 a 15.
- **Cómo se ve el salón de verdad** (ahora descrito desde las fotos que el estudio publica en Facebook, revisadas el 26-nov-2026; las dos que no tienen gente están en `referencia-estudio/`): muro blanco con **tres nichos de arco con espejo**, cada arco recorrido por una tira de luz cálida, columnas redondas blancas, techo con cornisa y luz cálida de perímetro, **tres candelabros circulares de dos aros, de cristal con armazón dorado**, plafones esfera de vidrio opalino junto al ventanal y piso de duela clara de tabla ancha. Las camas son **Reformer de madera clara con tapicería negra**, diez, en dos hileras. El logotipo está pintado en negro sobre el muro del fondo. El segundo salón, el funcional, es otra cosa: piso de hule gris, techo industrial negro con tubos de luz y paneles de arco retroiluminados.
- **Consecuencia para las fotos y para la mesa:** el salón **no es solo blanco y luminoso; es blanco con luz cálida, y de noche es a propósito oscuro** —el estudio se describe a sí mismo como *rituales a media luz*—. De los seis tonos del manual, cuatro ya están en el lugar: alabastro en los muros, champagne en la luz, madera miel en la duela y las camas, ónix en la tapicería y en la ropa negra de todo mundo. El que falta es el blush, y ese entra **solo por la mesa**: lino crudo, tazas de cerámica, fruta. Fuera de cuadro las pelotas lilas y las mancuernas verdes, que son el único color del estudio que pelea con la paleta. El detalle está en la sección 6b de `contenidos-cafe.md`.
- **Cuatro disciplinas**, todas de 50 min: Pilates Reformer (10 camas), Pilates Mat (15 lugares), Entrenamiento Funcional (12), Danza Funcional (12).
- **Horario**: 07:00, 09:00, 12:00, 18:00 y 19:30 entre semana; sábado y domingo por la mañana.
- **El modelo es por créditos, no por clases.** Reformer cuesta 2 créditos; Mat, Funcional y Danza, 1 crédito.

| Plan | Créditos | Precio | Con domiciliación |
|---|---|---|---|
| Nexo Move | 8 /mes | $1,599 | $1,519 |
| **Nexo Balance** (plan estrella) | 16 /mes | $2,999 | $2,849 |
| Nexo Total | 24 /mes | $3,999 | $3,799 |
| Clase suelta | 1 crédito | $260 | vigencia 10 días |
| Clase suelta | 2 créditos | $420 | vigencia 10 días |

- **Ya existe una clase demo gratis** como puerta de entrada, y la página menciona convenios con empresas.
- Una clase de Reformer suelta cuesta **$420**. Ese es el piso para poner precio a cualquier experiencia que incluya Reformer.

**Para la lista de pendientes de la página, cuando deje de ser versión de prueba:** los datos de contacto son de plantilla (teléfono +52 55 0000 0000, el botón de WhatsApp al mismo número, Instagram y Facebook sin cuenta) y el correo publicado `hola@nexohub.mx` no coincide con el dominio `nexopfhub.com`. Nada de esto urge mientras el sitio sea interno, pero la campaña no puede salir sin ello: es el último paso del embudo.

**Nota para el proyecto de la app:** el sandbox tiene paquetes por número de clases ($250 la suelta, $900 las 4, etc.) y el modelo que se está probando vende **créditos con equivalencias por disciplina**. Son dos modelos distintos, no un cambio de precios, y si el de créditos se confirma hay trabajo de fondo en la capa de datos. Queda anotado en `docs/PENDIENTES.md`.

---

## 1. Qué es una "experiencia" en Nexo

Un evento de pago, con fecha única, aforo chico y un gancho que **no es la clase**. La clase es la mitad; la otra mitad es algo que no se tiene en casa ni en el gimnasio de la esquina: un café de especialidad bien hecho, una mesa puesta, gente nueva.

No es la clase demo. La demo ya existe, es gratis y sirve para quien **ya** está considerando entrar. La experiencia es para quien todavía no se plantea tomar pilates: viene por el café, se lleva la clase de pilón.

**Para qué sirve, en orden de importancia:**

1. **Llenar un estudio que acaba de abrir.** Es la razón número uno y cambia el orden de todo lo demás. Con tres días de vida no hay alumnas que reactivar ni comunidad que premiar: hay que construirla. Una experiencia de pago, con cupo chico y fecha fija, llena diez lugares con gente que de otro modo tardaría meses en cruzar la puerta.
2. **Captar a quien no venía buscando un estudio.** La clase demo gratis solo convierte intención que ya existe, y un estudio nuevo todavía no genera esa intención. La experiencia la crea: se paga, se agenda con amigas y se publica, cosa que una clase gratis no logra.
3. **Hacer material propio con gente real.** La página ya tiene fotos del salón y de las clases, pero no hay nada de comunidad: ni mesa, ni convivencia, ni caras. Un evento de diez personas con luz de mañana es la sesión de fotos más barata que existe, y da contenido para todo enero.
4. **Dar a los primeros clientes una razón para volver y traer a alguien.** Los que entraron esta semana son los fundadores de la comunidad. Tratarlos como tales, invitándolos primero, vale más que cualquier descuento.
5. **Ticket extra.** Margen del evento, más venta de mostrador el mismo día.

## 2. Reglas del programa

Para que no se vuelva un desorden ni canibalice los planes:

| Regla | Por qué |
|---|---|
| Una experiencia al mes, en sábado por la mañana | No pelea con el horario regular y el sábado ya está abierto |
| Aforo de 10 lugares cuando sea en Reformer | Es el número de camas; sobrevender es lo único que arruina un evento así |
| Mínimo la mitad de los lugares para quien **no** es alumna | Si la llenan las de siempre, es una fiesta, no una campaña. Con el estudio recién abierto esto es casi automático, pero hay que cuidarlo desde la edición 02 |
| Precio único, pagado por adelantado | Sin apartados de palabra. El que paga, llega |
| No se descuenta de créditos ni los reemplaza | La experiencia es ingreso nuevo, no consumo de créditos ya vendidos |
| Cancelación: hasta 48 h antes se mueve a la siguiente edición; después no hay reembolso | Los insumos ya están comprados |
| Cada edición cierra con una oferta con fecha de caducidad | Sin esto es entretenimiento, no captación |

---

## 3. Primera experiencia: **Nexo Café · Sobremesa 01**

La serie se llama **Nexo Café**; cada edición es una *Sobremesa* numerada. "Sobremesa" nombra exactamente lo que es: lo que pasa cuando ya nadie tiene prisa por levantarse de la mesa.

**Promesa de una línea:** entrenamos, y después nos quedamos a tomar café.

**Qué es y qué no es.** No es una cata con experto ni un taller. Es apertura social: la gente llega, toma su clase de pilates y después se sienta a convivir, platicar y probar café mientras alguien que lo ama lo prepara y lo cuenta. El café es el pretexto y el hilo de la conversación, no el examen.

**Quién lo conduce.** Eneas, como anfitrión. No es barista profesional y eso se dice en voz alta, en la invitación y en la mesa: baja la barrera de entrada para quien no sabe nada de café, que es la mayoría, y quita la presión de sostener un discurso técnico.

**Fecha y hora confirmadas:** sábado **5 de diciembre de 2026**, **11:00**. Clase de Pilates Reformer y, al terminar, la experiencia sensorial de café.

Son **11 días desde hoy**. Es poco, y hay que decirlo claro: la preventa se acorta a cinco días y la producción de contenido se hace en una sola sesión, no a lo largo de dos semanas. A cambio, el 5 cae antes de que arranque la temporada de posadas, que a partir del 12 se come todos los sábados. Con dos semanas de vida del estudio, la experiencia funciona como una segunda inauguración, esta vez con un motivo para pagar la entrada.

Segunda edición: **sábado 16-ene-2027**, que es cuando la gente contrata planes.

**Riesgo de la fecha:** diciembre es el peor mes del año para vender planes de ejercicio y el mejor para vender convivencia. Por eso esta edición se mide por lugares llenos, fotos y lista de espera, y la de enero por planes contratados. Si se juzga a diciembre con la vara de enero, va a parecer un fracaso cuando no lo es.

**Lo que hay que resolver esta semana, en este orden:** cerrar el precio, comprar los cuatro cafés y las tazas, y hacer la sesión de fotos de los métodos antes del jueves 26.

### Formato

| Hora | Qué pasa |
|---|---|
| 10:45 | Llegada y registro. Agua, música baja, el equipo de café ya montado a la vista |
| 11:00 | Clase de Pilates Reformer, 50 min |
| 11:50 | Respiración y estiramiento largo |
| 12:00 | A la mesa. Arranca la sobremesa |
| 13:15 | Foto de grupo y cupón |
| 13:30 | Cierra, sin apurar a nadie |

### Los cuatro cafés (el corazón de la experiencia)

| Turno | Perfil | Método | De qué se platica |
|---|---|---|---|
| 1 | Frutal | V60 Switch | Qué es el grano, de dónde viene, por qué sabe a fruta si nadie le puso fruta |
| 2 | Frutal | Kalita Wave | Cómo cambia el mismo café con otro método. Aquí cae la regla del azúcar |
| 3 | Con cuerpo, perfil navideño | Flair 49 | Qué es un espresso de palanca y por qué este café sí pide leche |
| 4 | Con cuerpo, perfil navideño | Aeropress | Leche texturizada. Cierre dulce sin azúcar añadida |

**En la mesa no hay azúcar.** Es la regla de la casa y es, a la vez, el mejor gancho de comunicación que tiene esta experiencia: el azúcar tapa la fruta del café. Se explica, no se impone.

Los dos primeros se toman solos. Los dos últimos, con leche. Ese arco (del café claro y frutal al café con cuerpo y especia) es también el arco de la conversación: empieza técnica y curiosa, termina relajada.

> Pendiente: Eneas define los cuatro orígenes, variedades y procesos. Los textos de la campaña los tienen como huecos.

### Precio (supuesto, a confirmar)

Tomando como piso los $420 que cuesta hoy una clase suelta de Reformer:

| Quién | Precio | Lógica |
|---|---|---|
| Público general | $550 | La clase más la mesa; sigue siendo menos que un brunch en la zona |
| Con plan activo | $300 | Solo paga la mesa. Opción b: $0 + 2 créditos, cuando la app maneje créditos |
| Preventa (hasta el domingo 29-nov) | $490 / $270 | Llena los primeros lugares, que son los que dan confianza al resto. Con 11 días de campaña, la preventa son cinco |

### Economía del evento (supuestos, 10 lugares)

| Concepto | Monto |
|---|---|
| Ingreso estimado (5 público + 5 con plan, ticket promedio $410) | **$4,100** |
| Instructor de la clase | −$300 |
| Café de especialidad, cuatro orígenes (4 × 250 g) | −$1,200 |
| Leche entera y alternativa | −$150 |
| Fruta y pan | −$500 |
| Tazas de cerámica (inversión que sirve para todas las ediciones) | −$600 |
| Flores y detalle de ambiente | −$200 |
| Impresión de cartel y cupones | −$150 |
| **Costo total** | **−$3,100** |
| **Margen de esta edición** | **$1,000 (24%)** |
| **Margen de la segunda en adelante** (ya con tazas) | **$1,600 (39%)** |
| Punto de equilibrio | **8 lugares esta vez, 6 las siguientes** |

Dos notas sobre estos números. La primera: el equipo de café (V60 Switch, Kalita, Flair 49, Aeropress, molino) lo pone el anfitrión, así que no entra como costo; si en algún momento el estudio compra el suyo, es inversión, no gasto del evento. La segunda, y la que importa: el negocio no es este margen, es el plan que se contrata la semana siguiente. Un solo Nexo Balance vale el doble que toda la edición, y es mensual.

### Qué hace falta conseguir

- Los cuatro cafés ya están definidos (ver `docs/marketing/contenidos-cafe.md`, sección 4). Decisión tomada: **no se menciona ni se etiqueta al tostador** en ninguna pieza.
- 10 tazas de cerámica presentables. Esto se fotografía: nada de desechables.
- Mesa larga y mantel para el salón Funcional, que es donde se monta.
- Leche entera y una alternativa vegetal.
- Fruta y pan de una panadería local.
- Alguien que tome fotos y video **durante**, que no esté dando clase ni sirviendo café.
- Agua filtrada y una báscula. Si se va a hablar de método, el método tiene que verse.
- Playlist.

### Cómo se monta en la app (hoy, sin tocar código)

La app no tiene todavía una entidad "experiencia". Se arma con lo que ya existe:

1. **Catálogo de clases** → tipo de clase nuevo `Nexo Café` en la categoría Pilates Reformer.
2. **Agenda** → la clase a las 11:00, con instructor y salón Pilates. El mapa de sala deja elegir cama, igual que siempre.
3. **Paquetes** → paquete `Nexo Café 01` de 1 clase, precio $550, vigencia 20 días, se desactiva después del evento. Así el cobro queda como compra, entra al P&L y la reserva descuenta de ahí y no de su plan.
4. **Invitados** → las que no son alumnas entran como invitadas ligadas a quien las trajo, o se dan de alta como alumnas nuevas si llegan por su cuenta. Ojo: el tope de clases por invitado dice 2 en configuración y 3 en el texto de políticas; hay que alinearlo.
5. **Cupones** → cupón `NEXOCAFE` por monto **$400**, válido 10 días después del evento, límite 10 usos, una vez por alumno. Es el "lo que pagaste se te acredita".
6. **Productos** → stock de calcetas antes del evento; quien prueba Reformer por primera vez las necesita y es la venta más fácil del día.
7. **Avisos** → publicar el aviso; se ve en el portal del alumno y en el kiosko.
8. **Egresos** → café, leche, fruta y tazas con categoría propia, para medir el margen real en Reportes.

### Qué se mide

| Métrica | Meta | Dónde |
|---|---|---|
| Lugares vendidos | 10 de 10 | Agenda → la clase del evento |
| Asistentes que no eran alumnas | ≥ 5 | Invitados / Clientes |
| Planes contratados con `NEXOCAFE` en los 10 días siguientes | ≥ 3 | Cupones → analítica |
| Ingreso atribuido (evento + planes) | ≥ $9,000 | Reportes → ventas |
| Margen del evento | ≥ 24% esta edición | Reportes → P&L con egresos etiquetados |
| Fotos y video utilizables | ≥ 30 fotos y 8 clips verticales | Carpeta del estudio |
| Lista de espera para la 02 | ≥ 5 nombres | Lista de espera de la clase |

Los contenidos de Instagram y TikTok para esta edición están en `docs/marketing/contenidos-cafe.md`.

---

## 4. Siguientes ediciones (banco de ideas)

| # | Experiencia | Gancho | Mes |
|---|---|---|---|
| 02 | **Nexo Café · origen** | Otro tostador, otro método, ya con fotos de la primera | ene-2027 |
| 03 | **Cuerpo de oficina** | 90 min de postura y movilidad para quien trabaja sentada. El más fácil de vender a empresas, que ya es una línea abierta en la página | feb-2027 |
| 04 | **Danza y mesa** | Danza Funcional y after sin alcohol. Aprovecha la disciplina que ningún estudio vecino tiene | mar-2027 |
| 05 | **Corredoras** | Movilidad y core antes de la temporada de carreras, con una tienda de running | abr-2027 |
| 06 | **Aniversario Nexo** | Clase abierta, mesa, rifa de un Nexo Total | según la fecha de apertura |

Regla: ninguna idea nueva entra al calendario hasta que la anterior tenga su número medido.

---

## 5. Decisiones abiertas (requieren a Juan Antonio)

1. ~~**Fecha y hora**~~: cerradas. Sábado **5-dic-2026, 11:00**.
2. ~~**Tostador aliado**~~: no hay. El café lo pone Eneas y **la marca del tostador no se menciona ni se etiqueta** en ninguna pieza. Si algún día se quiere patrocinio, es otra conversación.
3. **Precio final** y si existe preventa.
4. **Quién da la clase.**
5. **Quién toma las fotos**, y si hay presupuesto para que las tome alguien que sepa.
6. **Datos de contacto reales** en la página: el WhatsApp ya existe (+52 56 3275 0477) pero el sitio sigue con el teléfono de plantilla, y faltan las cuentas de redes. Sin esto la campaña no tiene a dónde llegar.
7. **Uso de imagen**: para publicar fotos con caras hace falta consentimiento por escrito. Se junta con el pendiente del aviso de privacidad de la LFPDPPP.
