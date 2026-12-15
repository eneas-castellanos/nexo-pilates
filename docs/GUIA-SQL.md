# Qué correr en Supabase, en orden

Guía del 14-dic-2026, escrita para hacerse de una sentada frente a la computadora.
Todo pasa en **un solo lugar**: `https://supabase.com/dashboard/project/nidcjjdvmiznzodhwqrq`
→ menú de la izquierda → **SQL Editor** → *New query*.

La mecánica es siempre la misma, y conviene no improvisarla:

1. abrir el archivo de esta carpeta, seleccionarlo entero (`⌘A`) y copiarlo (`⌘C`);
2. pegarlo en el SQL Editor (`⌘V`), reemplazando lo que hubiera;
3. apretar **Run** (`⌘↵`);
4. mirar el renglón que devuelve y compararlo con lo que esta guía dice que debe decir.

Si algo sale en rojo, **no sigas al siguiente**: pégame el texto del error tal cual.
Todos estos archivos están escritos para poder correrse dos veces sin romper nada,
así que volver atrás nunca es el problema.

---

## Paso 0 — Saber qué falta antes de tocar nada

Corre **`supabase/verificar-pendientes.sql`**.

No cambia nada: solo lee el catálogo de Postgres. Devuelve **24 renglones** con cuatro
columnas —`revisa`, `hay`, `esperado`, `veredicto`— y el veredicto dice `OK` o `FALTA`.
El nombre de cada renglón empieza con el número del archivo que lo arregla.

**Pégame esa tabla de vuelta.** Con eso sé exactamente dónde estamos y, si algo ya
está hecho, nos saltamos el paso. Lo que sigue asume el caso completo.

---

## El atajo: los cuatro de un jalón

Si no quieres pegar cuatro veces, está `supabase/correr-10-13.sql`: los cuatro
archivos en orden y la tabla de comprobación al final, de un solo pegado. El
resultado son **25 renglones**, uno más que el verificador suelto —el 25 dice
cuántas categorías quedaron con área asignada, pregunta que allá no cabe porque
tronaría si lo corres antes del 10—.

Todo corre en una transacción, así que si algo falla no se aplica nada: te
quedas como estabas y se vuelve a intentar sin pensarlo. Lo que pierdes es
saber **cuál** de los cuatro falló, y por eso los pasos de abajo siguen siendo
la forma recomendada si algo sale mal.

## Paso 1 — `supabase/10-acomodos.sql`

Los acomodos del área funcional, y dónde vive cuánta gente cabe.

Son tres bloques en un solo archivo y el editor **solo enseña el resultado del último
select**, así que de los tres solo vas a ver el tercero:

> `áreas por categoría · <con área> · <sin área>`

El archivo asigna el área sola a las categorías que se llamen «reformer» o «funcional»,
así que los dos números dependen de cómo estén nombradas en la base de verdad. Lo
normal es `2 · 0`. **Si `sin área` sale mayor que cero no es un error**: son categorías
con otro nombre, y el área se les pone a mano en *Catálogo de clases*. Dime el número
que te salga.

Los otros dos bloques —«acomodos listos · 3 · 1» y «catálogo listo · 1»— corren igual
aunque no los veas; el Paso 6 los comprueba.

**Qué trae**: la tabla `acomodos` con los tres acomodos de arranque del área funcional,
`clases.acomodo_id` para la excepción de un día, `tipos_clase.acomodo_id` —que es donde
de verdad vive cuánta gente cabe— y `categorias.sala_id`, que es lo que impide que el
catálogo le ofrezca un acomodo de baile a una clase de reformer.

---

## Paso 2 — `supabase/11-bloqueos.sql`

Las camas fuera de servicio por mantenimiento o falla. **Va después del 10.**

Debe decir:

> `bloqueos listos · 1 · 2`

Una tabla y dos políticas.

---

## Paso 3 — `supabase/12-comunidad.sql`

El ranking que sí se puede ver, el consentimiento de la alumna y los equipos que
concursan. **Va después del 11.**

Debe decir:

> `comunidad lista · 2 · 2 · 4 · 1`

Dos tablas (`equipos`, `equipo_miembros`), dos vistas (`ranking_publico`,
`equipos_marcador`), cuatro políticas y el módulo `comunidad` dado de alta.

**Este archivo no es opcional si el ranking va a verse.** La RLS deja que una alumna
lea solo su propia fila de `clientes`, así que sin la vista `ranking_publico` el ranking
contra Postgres saldría con un renglón: el suyo. En el sandbox se ve bien porque ahí no
hay RLS, y eso engaña.

---

## Paso 4 — `supabase/13-captacion.sql`

Por dónde llegó cada quien, qué clase de plan compra y si la clase de prueba convirtió.
**Va después del 12.**

Debe decir:

> `captación lista · 2 · 1 · 1 · 1`

Las dos columnas de origen en `clientes`, `paquetes.tipo`, `compras.es_prueba` y la
vista `conversion_pruebas`.

---

## `correr-14-18.sql` — **corrido el 15-dic-2026, 16 de 16 en OK**

Los cinco del 14 al 18, en orden, con **una sola** tabla de comprobación al
final. **Ya se corrió**: esto queda como referencia, por si hay que levantar
la base desde cero o repetirlo en otro proyecto. Se abre
`supabase/correr-14-18.sql`, se copia entero y se pega en el SQL Editor; sale
una tabla de **16 renglones**. Los cinco son repetibles sin romper nada.

Abajo está cada archivo por separado, con lo que hace y lo que contesta.

**Quince tienen que decir `OK`.** El **16** es el único que puede salir en
`FALTA` sin que nada esté mal: cuenta los instructores cuya nómina se migró, y
si nunca se capturó un esquema de pago no hay nada que migrar. Lo dice en su
propio texto.

La primera corrida (15-dic-2026) salió 15 de 16, con el **2** en `FALTA`. **No
era la base: era la comprobación**, y vale la pena saber por qué, porque el
error es fácil de repetir. Buscaba `btrim` dentro del texto guardado de la
vista, que es como Postgres *suele* imprimir un `trim(...)` — pero puede
guardarlo como `TRIM(BOTH FROM …)`, y `like` distingue mayúsculas. **Dar por
hecho cómo imprime Postgres el SQL que guarda** es la trampa; se cayó en ella
dos veces el mismo día, la segunda en el propio archivo de diagnóstico, con un
`substring(... from 'else…')` que devolvió `NULL` porque Postgres escribe
`ELSE` en mayúsculas. Ahora el renglón 2 usa `ilike`, que no distingue, y
`supabase/revisar-ranking.sql` —solo lectura— enseña la definición completa
sin patrones de por medio.

**Comprobado el 15-dic-2026**: `tiene_recorte = 1`, `nombres_con_espacio = 0`.
La vista siempre estuvo bien. La definición guardada empieza con
`SELECT c.id, CASE c.ranking_consentimiento WHEN 'nombre'::text THEN …`, y
esas mayúsculas son justo lo que hacía imposible que los dos patrones
encontraran nada. **Con las cinco corridas, los 16 renglones quedan en `OK`.**

**La fuente son los cinco archivos sueltos**, no ése: el de un solo pegado va
sin comentarios, porque el SQL Editor solo enseña el resultado del ÚLTIMO
`select` de todo lo pegado y los de en medio no se verían. Para entender qué
hace cada cosa, hay que leer los archivos. Abajo está cada uno por separado,
por si se prefiere ir de uno en uno.

**De los cinco, solo el 16 mueve datos.** Los otros cuatro agregan, y todo lo
que crean nace nulo o vacío: la app se sigue comportando igual que hoy hasta
que alguien teclee una regla, ponga un precio o califique una clase.

---

## Ya corrido (1 de 5): `14-vistas.sql`

Un solo pegado en el **SQL Editor** de Supabase. Es `create or replace`, así que
correrlo dos veces no hace nada nuevo y no puede romper nada.

Arregla un detalle que destapó `npm run prueba:vistas`: el nombre corto del
ranking dejaba un espacio al final para alguien de **un solo nombre** («Ana »
en vez de «Ana»). No se ve en pantalla, porque HTML colapsa el espacio. Se
arregla porque el sandbox deriva esa misma vista con `nombreCorto()`, que sí
recorta, y la prueba afirma que las dos coinciden; dejar una diferencia
conocida mientras se afirma que no la hay es el hábito que tuvo estas vistas
sin conectar un día entero.

Debe terminar diciendo `nombre recortado al día · 1`.

## Ya corrido (2 de 5): `15-planes.sql`

El otro pegado que falta, también de un jalón. Añade once columnas a `paquetes`
y la tabla `paquete_tipos`: las reglas de un plan —con cuánta anticipación
reserva, qué clases cubre, a qué horas y qué días sirve, cuántas reservas deja
apartadas, con cuánto plazo se cancela y cuándo arranca la vigencia—.

**Correrlo no cambia nada por sí solo.** Todas las columnas nacen nulas y nulo
significa «sin regla», así que los cinco paquetes del catálogo siguen
comportándose igual que hoy. Las reglas aparecen una por una, cuando alguien las
teclea en *Estudio → Paquetes de Clases → Reglas del plan*.

Debe terminar diciendo `reglas del plan listas · 11 · 1 · 2`.

## Ya corrido (3 de 5): `16-nomina.sql`

Cuatro columnas en **`profesores`** —`pago_fijo`, `pago_clase`,
`pago_asistente` y `pago_pct`— más la tabla `profesor_bonos`. Se **suman**:
el pago del mes es la suma de las que estén llenas, y todas nulas = no se le
paga nada, igual que hoy con `pago_tipo` sin definir.

**Este sí mueve datos**, y es el único de los cinco que lo hace: al final
copia lo que ya estaba capturado (`pago_tipo` + `pago_monto`) a las columnas
nuevas. Sin esa copia, correrlo le dejaría la nómina en cero a quien ya la
tenía puesta, y nadie se daría cuenta hasta el día de pagar. `pago_tipo` y
`pago_monto` **se quedan** ahí por ahora, como constancia de lo que había.

Debe terminar diciendo `nómina al día · 4 · 1 · <cuántos instructores migró>`.

## Ya corrido (4 de 5): `17-calificaciones.sql`

La tabla `calificaciones` —una por reserva, con su llave única— y la vista
`mis_calificaciones`, que es lo único que el instructor puede ver de lo suyo:
su promedio del mes y cuántas lo forman, **sin nombres y sin comentarios**, y
solo a partir de tres.

Debe terminar diciendo `calificaciones listas · 1 · 4 · 1`.

## Ya corrido (5 de 5): `18-eventos.sql`

`eventos` y `evento_inscripciones`. Un evento no es una clase: se paga aparte
y en pesos, puede no tener instructor y puede traer gente que no es del
estudio, que se apunta por nombre y sin darla de alta como alumna.

Debe terminar diciendo `eventos listos · 2 · 4`.

## Paso 5 — Lo de la Etapa 4 · **ya no aplica (14-dic-2026)**

**Comprobado y cerrado**: el verificador devolvió los cuatro roles, `perfiles.nombre` y los
cinco perfiles con cuenta. La Etapa 4 estaba hecha y el pendiente estaba desfasado. El único
renglón de ese grupo que salió en `FALTA` fue «los 21 módulos · 20 de 21», y el que falta es
`comunidad`, que lo siembra el Paso 3: no es un pendiente aparte.

*Lo de abajo queda escrito por si alguna vez hay que rehacer esto en otro proyecto.*

Si los renglones «Etapa 4» del verificador salen en `OK`, sáltate este paso
entero: quiere decir que las cuentas y los perfiles ya están.

Si salieron en `FALTA`, va en este orden y **no se puede desordenar**:

1. **`supabase/05-auth.sql`, la parte 1 sola.** El archivo trae dos encabezados:
   `PARTE 1 — el rol del kiosko (correr sola)` y `PARTE 2 — el resto`. Copia desde el
   principio hasta justo antes del encabezado de la parte 2, córrelo, espera el
   *Success*, y hasta entonces pega la parte 2. Postgres no deja usar un valor de enum
   recién creado en la misma transacción, y el rol `kiosko` es justo eso.
   Al terminar las dos partes debe decir: `etapa 4 lista · 21 · 4`.
2. **Las cinco cuentas**, en *Authentication → Users*: los cuatro administradores con
   **Invite** (les llega un correo y ellos ponen su contraseña) y el kiosko con **Create
   new user** + *Auto Confirm*. La contraseña del kiosko la tecleas tú en el panel; no
   va en ningún archivo ni en el chat. Los cuatro correos están en `docs/PENDIENTES.md`:
   no inventar ninguno.
3. **`supabase/06-cuentas.sql`**, que asigna los perfiles por correo y termina diciendo,
   renglón por renglón, quién quedó listo y a quién le falta cuenta.

---

## Paso 6 — Verificar otra vez

Vuelve a correr **`supabase/verificar-pendientes.sql`**.

Los 24 renglones deben decir `OK`. Pégame la tabla.

Si alguno sigue en `FALTA`, el nombre del renglón dice qué archivo volver a correr.

---

## Paso 7 — Dos cosas del panel que no son SQL

Estas dos llevan pendientes desde hace días y no se pueden comprobar desde fuera, así
que hay que verlas en pantalla:

- **Authentication → URL Configuration**: *Site URL* = `https://nexopfhub.netlify.app`
  y, en *Redirect URLs*, `https://nexopfhub.netlify.app/**`. Sin esto, el enlace del
  correo de invitación y el de recuperar contraseña mandan a `localhost` y no sirven
  para nadie.
- **Edge Functions → Deploy a new function**, con el nombre `invitar` y el contenido de
  `supabase/functions/invitar/index.ts`. No necesita variables: la llave secreta ya vive
  en el entorno de la función. Hoy responde 404, así que el botón de invitar no funciona
  todavía contra la base.

---

## Paso 8 — Probar contra la base de verdad

En la terminal, dentro de esta carpeta:

```bash
npm run prod:supabase
```

Abre `http://localhost:5190` y entra con tu cuenta real. Ahí la app lee y escribe en
Postgres y no guarda nada del estudio en el navegador.

Lo que conviene mirar, que es justo lo que las cuatro corridas desbloquean:

| Dónde | Qué debe funcionar |
|---|---|
| *Estudio → Áreas del estudio* | los tres acomodos del área funcional, arrastrar un lugar, y sacar una cama de servicio tocándola |
| *Catálogo de clases* | el acomodo y el área por subcategoría, con el cupo saliendo de ahí |
| *Personas → Comunidad* | el ranking del estudio completo, las rachas, los equipos y cuántas ya decidieron |
| *Portal de una alumna* | la pregunta del ranking, y que al contestar «solo mi nombre de pila» las demás la vean recortada |
| *Reportes → De dónde sale la gente* | los canales con su retención, y la conversión de las clases de prueba |

**Nada de esto se publica todavía.** Los pushes los haces tú con GitHub Desktop, y la
app en producción solo se actualiza cuando tú lo pidas.


---

## Ya corrido — `supabase/19-vistas-que-no-filtran.sql`

**Correctivo, y es de seguridad.** Córrase después del 18.

La vista `mis_calificaciones` que creó el `17` no llevaba `where`. Por sí solo
eso no es un error; junto con `grant select on mis_calificaciones to
authenticated` sí lo es, porque una vista con `security_invoker = false` corre
con los permisos de quien la creó y **no vuelve a pasar por la RLS** de las
tablas de abajo. Resultado: cualquier instructor podía leer el promedio de los
demás, y cualquier alumna el de todo el equipo.

En el sandbox no se veía, porque ahí no hay RLS. Esa es justamente la razón por
la que una vista nueva se revisa preguntando **qué devuelve si la consulta
alguien a quien no le toca**, y no mirando si la pantalla se ve bien.

El mismo archivo arregla una segunda, peor: `conversion_pruebas` entregaba el
**nombre completo** de cada persona que tomó una clase de prueba, por dónde
llegó al estudio y si compró después, a cualquiera que entrara. Contradecía de
frente a `clientes.ranking_consentimiento`, que existe precisamente para que
otra alumna no vea tu nombre sin que lo permitas. Es analítica del negocio y
solo la usa *Reportes*, así que ahora pide `es_admin()`.

Son `create or replace view`: no tocan ningún dato y es inofensivo repetirlos.
Los dos números del final tienen que salir en **1**.

**Comprobado el 15-dic-2026**: `calificaciones_filtra = 1`,
`conversion_filtra = 1`. Las dos fugas quedaron cerradas en la base.
