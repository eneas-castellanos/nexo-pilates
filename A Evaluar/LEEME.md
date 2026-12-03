# A Evaluar

Soluciones de gestión para estudios que se revisan para contrastarlas con Nexo: qué hacen bien, qué
le falta a Nexo y qué conviene no copiar. Una subcarpeta por solución.

**Qué se versiona y qué no.** Las transcripciones y las notas sí entran al repo: pesan kilobytes y
son la evidencia de dónde salió cada conclusión. **El video y el audio no**, porque `.gitignore` ya
ignora `*.mov` y `*.mp4` y una grabación de pantalla pesa gigabytes —la de FitCo son 7.6 GB y la de CoreAccess 4.5 GB—. Si
alguien clona el repo va a encontrar las transcripciones citando grabaciones que no están; eso es a
propósito, viven solo en el disco de Eneas.

**Dónde queda el análisis.** No aquí: en `docs/competencia/<solución>.md`, y los huecos accionables
que salgan se anotan en `docs/PENDIENTES.md` con su fecha. Esta carpeta es material de entrada; el
producto del trabajo es el documento.

**Quién evalúa y quién construye.** Esta evaluación se lleva en su propio chat —la bifurcación de
competencia—, y ahí **se sugiere**: el análisis, los huecos y la dirección. **Lo que se construye se
construye en el chat «Nexo Pilates — versión 2»**, que es el que lleva `main`. Las dos sesiones
trabajan en la misma carpeta y la misma rama, así que no hay nada que trasladar entre ellas; lo que
cambia es dónde se decide y dónde se escribe el código.

| Solución | Fecha | Análisis |
|---|---|---|
| FitCo LATAM | 1-dic-2026 | [`docs/competencia/fitco-latam.md`](../docs/competencia/fitco-latam.md) |
| SpazioFit | 1-dic-2026 | [`docs/competencia/spaziofit.md`](../docs/competencia/spaziofit.md) — **solo video, sin transcripción** |
| Fitune (carpeta `FitTune`) | 1-dic-2026 | [`docs/competencia/fitune.md`](../docs/competencia/fitune.md) — transcripción **y** video |
| CoreAccess | 2-dic-2026 | [`docs/competencia/coreaccess.md`](../docs/competencia/coreaccess.md) — transcripción **y** video |
| Pilates Reformer 360° | 30-nov-2026 | Sin documento propio; los hallazgos están en `docs/PENDIENTES.md`. El promocional nunca estuvo en el repo. |

**El comparativo de todas**, capacidad por capacidad y con una columna por herramienta, está en
[`docs/competencia/comparativo.md`](../docs/competencia/comparativo.md). Es el documento que
acumula: el análisis de cada herramienta se lee una vez, el comparativo se consulta siempre.

**Lo que conviene traerse** —el listado de incorporación— está en
[`docs/competencia/que-incorporar.md`](../docs/competencia/que-incorporar.md): **23 funciones
nuevas y 19 mejoras** a lo que Nexo ya hace, cada una con de dónde sale, de qué depende, cuánto
cuesta y en cuál de las tres olas va. Ese es el documento que se lleva a la junta; los demás son el
respaldo.

**Qué hace cada funcionalidad**, por área de trabajo y con la mejora propuesta para Nexo al lado,
está en [`docs/competencia/catalogo-funcionalidades.md`](../docs/competencia/catalogo-funcionalidades.md).
Es el catálogo: se lee para entender, no para priorizar.

**La dirección visual** que salió de CoreAccess está en
[`docs/competencia/estetica-coreaccess.md`](../docs/competencia/estetica-coreaccess.md).

**La carpeta dice `FitTune` pero el producto se llama `Fitune`.** La transcripción lo escribe de
seis maneras; el nombre bueno es el del logo y la URL, `fitune.io`. La carpeta se dejó como venía.
