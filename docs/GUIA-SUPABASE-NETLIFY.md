# Guía paso a paso — crear el proyecto de Supabase y dejar Netlify apuntándole

Para Eneas, 3-dic-2026. Es la Etapa 2 del plan de Fase 3 vista desde el navegador:
qué se oprime, en qué orden y cómo se sabe que quedó.

**Lo que esta guía hace**: deja la base de datos creada, con sus 30 tablas, y los tres
ambientes —sandbox, producción local y Netlify— apuntando a ella.

**Lo que esta guía NO hace**: no enciende el backend. Mientras `VITE_MODO` sea `local`,
la app sigue guardando todo en el navegador aunque la base exista, porque el código que
la usa se escribe en la Etapa 5. Así que al terminar **no vas a ver nada distinto**, y eso
es lo correcto: primero se levanta la base, después se le conecta la app.

**Tiempo**: unos 25 minutos, de los cuales 20 son leer los resultados del SQL con calma.

---

## Antes de empezar

| Necesitas | Dónde |
|---|---|
| Cuenta de Supabase | `supabase.com`, con la de GitHub o la de Google |
| Cuenta de Netlify con el sitio ya conectado | `nexopfhub.netlify.app` |
| Gestor de contraseñas abierto | para la contraseña de la base de datos |

Y una regla que vale para toda la guía: **la llave secreta nunca sale del panel de
Supabase.** No al chat, no a un archivo, no a Netlify. Más abajo se dice cuál es cuál.

---

# Parte 1 · Supabase

## 1.1 El proyecto — primero mira si ya lo tienes

> **Comprobado el 13-dic-2026**: el proyecto `nidcjjdvmiznzodhwqrq` que trae `.env`
> **está vivo y su llave sirve**. Al pedirle la tabla `clientes` contesta *«Could not find
> the table public.clientes»*, que es la respuesta de quien ya te dejó entrar y no tiene
> lo que pides: la base está **vacía**, no cerrada. La nota del 3-dic que lo daba por
> inservible leyó mal un 401 de la raíz, que ahí es normal.
>
> Así que **no hace falta crear nada**: se le corre el esquema a ese y `.env` ya apunta
> bien. Lo único viejo son sus llaves, del formato `eyJ…` que Supabase retira a
> principios de 2027; en *Settings → API Keys* puedes ver si el panel ya te ofrece una
> **Publishable key** nueva y usar esa.
>
> Si prefieres empezar en limpio, crea uno nuevo con los pasos de abajo y cambia la URL y
> la llave en los dos `.env` y en Netlify. Las dos rutas terminan igual; la primera es
> tres minutos más corta.

## 1.1 bis · Si vas a crear uno nuevo

1. Entra a `supabase.com/dashboard` y oprime **New project**.
2. **Organization**: la tuya. Si es la primera vez, créala con tu nombre o «Artica
   Digital»; da igual para la app, es solo cómo Supabase agrupa proyectos y facturas.
3. **Project name**: `nexo-pilates`.
   El nombre se ve en el panel; la URL no se arma de aquí, Supabase le asigna un
   identificador aleatorio.
4. **Database password**: oprime **Generate a password** y **guárdala en el gestor de
   contraseñas en ese momento**. Supabase no la vuelve a mostrar.
   No la necesitas para que la app funcione —eso lo hace la llave publicable—, solo para
   conectarte a la base por fuera (`psql`, un cliente de escritorio, un respaldo). Si se
   pierde se puede cambiar, pero es un trámite de más.
5. **Region**: `East US (North Virginia)`. Cualquiera de las dos regiones de Estados
   Unidos sirve —la latencia desde México es de unas decenas de milisegundos y nadie la
   va a notar en una pantalla de reservas—; Virginia es la que Supabase propone por
   omisión y la que se usa casi siempre. **La región no se puede cambiar después** sin
   crear otro proyecto, así que es el único campo de esta pantalla que conviene no
   despachar rápido.
6. **Plan**: Free. Alcanza de sobra para el estudio y para las pruebas. Lo único que hay
   que saber del plan gratuito es que **un proyecto sin actividad por una semana se
   pausa** y hay que despertarlo a mano desde el panel. En cuanto la app esté en uso real
   eso deja de pasar; mientras estemos probando a ratos, puede ocurrir, y la señal es que
   la app deja de responder y el panel dice *Project paused*.
7. **Create new project** y espera: tarda uno o dos minutos en aprovisionar.

## 1.2 Correr el SQL

En el panel, barra de la izquierda → **SQL Editor** → **New query**.

Son tres archivos y van **uno por uno**, pegando el contenido completo, oprimiendo **Run**
y **leyendo el resultado antes de pasar al siguiente**. Están en la carpeta `supabase/`
del repo.

### Paso 1 — `supabase/01-schema.sql`

Crea las 30 tablas, los 3 tipos enumerados, la vista de profesores, los dos *buckets*
privados de archivos y la única fila de configuración. **No borra nada.**

Resultado esperado: `Success. No rows returned`.

Si algo falla, el editor marca la línea. Pégame el error tal cual y lo vemos; no intentes
arreglarlo a mano, porque el archivo está en el repo y la corrección tiene que quedar ahí
también.

### Paso 2 — `supabase/03-salas.sql`

Siembra las dos áreas del estudio —Pilates Reformer y Área Funcional— con sus ids fijos
y el plano en metros.

Esto **no es opcional**: el esquema deja la tabla `salas` vacía, y la primera clase que
guardaras chocaría contra la llave foránea sin decirte por qué.

Resultado esperado: `Success. No rows returned`.

### Paso 3 — `supabase/verificar-esquema.sql`

No escribe nada: cuenta y compara. Devuelve **siete renglones**, cada uno con su
veredicto en `OK` o `REVISAR`.

| prueba | esperado |
|---|---|
| tablas | 30 |
| enums | 3 |
| llaves foráneas | 20 o más |
| índices | 30 o más |
| buckets privados | 2 |
| áreas del estudio | 2 |
| fila de config | 1 |

**Copia los siete renglones y pégamelos en el chat.** Esa es la lectura de vuelta de la
etapa: hasta que yo los cuente, la Etapa 2 no se cierra.

### El archivo de las políticas (ya corrido)

`supabase/02-rls.sql` son las 66 políticas de acceso. Se corrió el **13-dic-2026** y
después `04-pruebas-rls.sql`, que entra como anónimo, alumna, instructor y admin y
comprueba 37 cosas: **37 de 37 en OK**. Esa segunda parte no es un trámite — una política
con un `or` de más abre todo sin dar ninguna señal, y leer el archivo no lo detecta.

Mientras no exista Auth (Etapa 4), la base solo se abre desde el SQL Editor. Es lo
esperado: con la llave publicable, las 30 tablas niegan el acceso.

## 1.3 Sacar la URL y la llave publicable

Arriba en el panel del proyecto hay un botón **Connect**. Ahí vienen los dos datos que
necesitas, y también están en **Settings → API Keys**.

| Dato | Cómo se ve | Para qué |
|---|---|---|
| **Project URL** | `https://algoaleatorio.supabase.co` | a qué proyecto le habla la app |
| **Publishable key** | `sb_publishable_…`, corta | identifica a la app; la filtra la RLS |
| ~~Secret key~~ | `sb_secret_…` | **no la toques en esta guía** |

Tres cosas que importan de las llaves:

1. **La publicable es pública a propósito.** Va dentro del JavaScript que descarga el
   navegador, así que cualquiera que abra el inspector la ve. Eso no es una fuga: lo
   único que esa llave puede hacer es lo que las políticas de la Etapa 3 permitan. Por
   eso la Etapa 3 no es opcional.
2. **La secreta se salta la seguridad por fila por completo.** Con ella se lee y se
   escribe cualquier fila de cualquier tabla. Vive solo en las variables de la Edge
   Function de notificaciones (Etapa 8). No va al chat, ni a `.env`, ni a Netlify.
3. **Si ves una llave larga que empieza con `eyJ`, es de las viejas.** Supabase va a
   retirar `anon` y `service_role` a principios de 2027. Como este proyecto nace ahora,
   arranca con las nuevas y no hay que migrar después.

---

# Parte 2 · Los dos archivos locales

Son dos archivos en la raíz del repo, los dos ignorados por git a propósito, así que las
llaves nunca se publican. La plantilla con los comentarios es `.env.example`.

### `.env` — el sandbox (`npm run dev`, puerto 5175)

```
VITE_MODO=local
VITE_SUPABASE_URL=https://<el-tuyo>.supabase.co
VITE_SUPABASE_LLAVE_PUBLICA=sb_publishable_...
```

El archivo ya existe y trae la URL del proyecto viejo: hay que **reemplazar** las dos
líneas, no agregarlas abajo.

### `.env.produccion.local` — producción local (`npm run prod:local`, puerto 5185)

**Este no existe todavía**: hay que crearlo. Es copiar `.env.produccion.local.example`,
quitarle el `.example` y poner los mismos tres valores.

```bash
cp .env.produccion.local.example .env.produccion.local
```

Luego se editan las dos líneas.

**La variable se llama `VITE_SUPABASE_LLAVE_PUBLICA`** desde el 4-dic-2026. Antes se
llamaba `VITE_SUPABASE_ANON_KEY`, de cuando las llaves se llamaban `anon`; se renombró
ahora justamente para no tener que cambiarla después en Netlify también. Si tu `.env`
todavía trae la línea `VITE_SUPABASE_ANON_KEY=`, hay que **cambiarle el nombre**, no
agregar la nueva debajo: con las dos, la que manda es la nueva y la vieja se queda ahí
confundiendo.

---

# Parte 3 · Netlify

**El sitio ya existe** (`nexopfhub.netlify.app`, conectado al repo, con build
automático en cada push a `main`). Así que aquí no se crea nada: se revisa que la
compilación esté bien configurada y se le ponen las tres variables.

**¿Hay prisa?** No. Mientras `VITE_MODO` sea `local`, el sitio publicado se comporta
igual tenga o no las variables. Pero son dos minutos y se olvidan si no se hacen ahora,
así que conviene dejarlas puestas.

## 3.1 Revisar la compilación

**Project configuration → Developer settings → Continuous deployment → Build settings**.
Debe decir:

| Campo | Valor |
|---|---|
| Base directory | vacío |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Branch to deploy | `main` |

Si el *publish directory* no es `dist`, el sitio queda en blanco: Vite escribe ahí.

No hace falta tocar la versión de Node; el repo no fija ninguna y lo que Netlify trae por
omisión compila bien este proyecto.

> **Una mejora que no hice y que te propongo**: estos cuatro valores viven hoy solo en el
> panel, donde nadie que lea el repo los puede ver, y se pierden si el sitio se
> reconstruye. Se pueden poner en un `netlify.toml` versionado. Son seis líneas y gana
> que la configuración de compilación quede escrita junto al código. No lo hice porque
> cambiar la configuración de compilación es de las cosas que acordamos que apruebas tú.
> Las llaves **no** irían ahí: eso sigue en el panel, que es donde no se publica.

## 3.2 Poner las tres variables

**Project configuration → Environment variables → Add a variable.**

| Clave | Valor | Nota |
|---|---|---|
| `VITE_MODO` | `local` | se cambia a `supabase` en la Etapa 5, no antes |
| `VITE_SUPABASE_URL` | `https://<el-tuyo>.supabase.co` | la misma de los dos `.env` |
| `VITE_SUPABASE_LLAVE_PUBLICA` | `sb_publishable_…` | la publicable, nunca la secreta |

Si ya estaban con los valores del proyecto viejo, se **editan**; no se agregan duplicadas.
Y si existe una `VITE_SUPABASE_ANON_KEY` de antes, se **borra**: el nombre que lee el
código es el nuevo, y la vieja solo queda ahí pareciendo que sirve.

Déjalas con el alcance que Netlify propone por omisión (todos los contextos de despliegue).

## 3.3 Volver a desplegar

Las variables de entorno **no se aplican solas**: entran en el siguiente *build*. Como no
vamos a publicar código todavía, basta con **Deploys → Trigger deploy → Deploy site**
cuando quieras que tomen efecto. Si no lo haces ahora, entrarán con el próximo push.

## 3.4 Si algún día hay que crear el sitio de cero

**Add new project → Import an existing project → GitHub →** repositorio
`eneas-castellanos/nexo-pilates` → rama `main` → *build command* `npm run build` →
*publish directory* `dist` → y luego las tres variables de arriba. Es todo; el proyecto
no necesita funciones de Netlify ni reglas de redirección, porque la app vive en una sola
dirección y no enruta por URL.

---

# Parte 4 · Cómo se sabe que quedó

1. Los siete renglones de `verificar-esquema.sql` en `OK`. **Pégamelos.**
2. En el panel de Supabase, **Table Editor** muestra las 30 tablas; `salas` tiene dos
   filas y `config` una.
3. `grep VITE_SUPABASE_URL .env .env.produccion.local` devuelve **la misma URL** en los
   dos archivos, y es distinta de `https://nidcjjdvmiznzodhwqrq.supabase.co`, que es la
   del proyecto viejo. Este comando no imprime llaves; corre ese y no `cat`.
4. El sandbox sigue funcionando igual en `localhost:5175`. Si cambió algo, algo se rompió:
   en modo local la app no toca Supabase.

---

## Lo que queda vacío a propósito

La base nace sin categorías, sin subcategorías, sin paquetes, sin productos y sin
cupones. **No es un olvido.** Eso es información del negocio —qué clases hay, cuánto
cuestan, cuántos créditos gasta cada una— y se captura desde la app, por quien toma la
decisión. Un script que los siembre pone números inventados en el lugar donde deberían
estar los de Juan Antonio.

Lo único que se siembra es lo que no es decisión de nadie: el plano del estudio, porque
las camas están ancladas al piso, y la fila de configuración.

## Lo que sigue, y lo que no sigue todavía

Con la Etapa 2 cerrada, el orden es **Etapa 3** (las políticas de acceso, con pruebas por
rol), **Etapa 4** (Supabase Auth, que es donde por fin nacen las cuentas de verdad) y
**Etapa 5** (el adaptador, que es donde `VITE_MODO=supabase` empieza a significar algo).
Entre las tres son cinco a siete días de trabajo según el plan.

Antes de la Etapa 4 hay una decisión que es tuya y de Juan Antonio y conviene tomarla
sin prisa: **si tres roles para toda la app alcanzan**, o si el acceso se parte por
módulo —por ejemplo, una recepcionista que registra llegadas y cobra, pero no ve
Reportes ni Pagos—. Lo que se decida ahí cambia la forma de la tabla de perfiles, así que
sale más barato decidirlo antes que después.
