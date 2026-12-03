# Entregables del análisis de competencia

El Word y el Excel que se llevan a la junta **no se versionan**: se generan. La fuente de verdad
son los markdown de `docs/competencia/`, y estos tres scripts los convierten. Así no hay dos
versiones de la verdad: si el análisis cambia, se vuelven a generar y punto.

| Archivo | Qué hace |
|---|---|
| `lectura.py` | Lee los markdown y los devuelve como datos. Parsea las tablas y quita el marcado. |
| `word.py` | Arma el documento Word. Aquí vive la **redacción ejecutiva**, en registro consultivo (pirámide de Minto: la respuesta primero). |
| `excel.py` | Arma el libro de Excel: seis hojas, con fórmulas reales en la de resumen. |

La identidad visual —portada, pie, colores, tipografía, color de pestaña y logo en cada hoja— la
estampan los scripts del skill **formato-artica**, no estos. El contenido se genera primero y la
marca se pone al final.

## Cómo regenerarlos

Hace falta `python-docx`, `openpyxl` y `Pillow`, que no son dependencias del proyecto: van en un
entorno aparte.

```sh
python3 -m venv /tmp/venv-entregables
/tmp/venv-entregables/bin/pip install python-docx openpyxl Pillow
```

Con eso, desde esta carpeta:

```sh
V=/tmp/venv-entregables/bin/python
S="<ruta del skill formato-artica>"

$V word.py "Análisis de competencia y plan de incorporación - Nexo Pilates.docx"
$V "$S/scripts/brand_docx.py" "Análisis de competencia y plan de incorporación - Nexo Pilates.docx" \
   --title "Análisis de competencia y plan de incorporación" \
   --subtitle "Nexo Pilates & Functional Hub · Fase 3" \
   --author "Artica Digital" --date "Diciembre 2026"

$V excel.py "Incorporación de funciones - Nexo Pilates.xlsx"
$V "$S/scripts/brand_xlsx.py" "Incorporación de funciones - Nexo Pilates.xlsx" \
   --title "Incorporación de funciones · Nexo Pilates"
```

`lectura.py` corre solo y sirve de prueba: imprime los conteos y falla si el parseo se rompe.

```sh
$V lectura.py
```

Debe decir **138 capacidades** y **42 incorporaciones (23 nuevas y 19 mejoras)**, repartidas
13 · 20 · 9 en las tres olas. Si un número no cuadra, el parseo se rompió por un cambio de formato
en el markdown, no por el contenido.

## Nota sobre las fórmulas del Excel

La hoja *Resumen* usa fórmulas reales (`COUNTIF` sobre las demás hojas), no números escritos. Se
generan sin valor en caché, así que **Excel las calcula al abrir el libro**; una vista previa rápida
—Quick Look, Numbers— puede mostrarlas vacías hasta que se abran en Excel. Es normal.
