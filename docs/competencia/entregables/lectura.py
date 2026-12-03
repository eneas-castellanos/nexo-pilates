# -*- coding: utf-8 -*-
"""Lee los documentos de análisis en markdown y los devuelve como datos.

Los markdown de `docs/competencia/` son la fuente de verdad. Este módulo los
parsea para que el Word y el Excel no repitan el contenido: si el análisis
cambia, se regeneran los entregables y no hay dos versiones de la verdad.
"""
import io, os, re

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

def limpiar(s):
    """Quita el marcado de markdown y deja texto corrido."""
    s = s.strip()
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)   # enlaces → su texto
    s = s.replace("**", "").replace("`", "")
    s = s.replace("~~", "")                          # tachado: el texto se conserva
    return re.sub(r"\s+", " ", s).strip()

def filas(texto, columnas):
    """Las filas de las tablas markdown de `texto` que tengan `columnas` celdas."""
    out = []
    for ln in texto.splitlines():
        ln = ln.strip()
        if not ln.startswith("|") or not ln.endswith("|"):
            continue
        celdas = [c for c in ln.split("|")[1:-1]]
        if len(celdas) != columnas:
            continue
        if set("".join(celdas).replace(" ", "")) <= set(":-"):   # separador
            continue
        out.append([limpiar(c) for c in celdas])
    return out

def _leer(nombre):
    return io.open(os.path.join(RAIZ, nombre), encoding="utf-8").read()

def _entre(texto, desde, hasta=None):
    i = texto.index(desde)
    j = texto.index(hasta, i) if hasta else len(texto)
    return texto[i:j]

# ---------------------------------------------------------------- herramientas
def herramientas():
    """Las plataformas evaluadas: columna, nombre, material, precio."""
    t = _entre(_leer("comparativo.md"), "**Herramientas evaluadas hasta ahora**", "**Ojo con las columnas")
    f = filas(t, 4)
    return [x for x in f if x[0] != "Col."]

# ---------------------------------------------------------------- comparativo
def capacidades():
    """Las capacidades del comparativo, con su área y la marca de cada herramienta."""
    texto = _leer("comparativo.md")
    out, area = [], ""
    for ln in texto.splitlines():
        if ln.startswith("## "):
            area = limpiar(ln[3:])
            continue
        ln = ln.strip()
        if not (ln.startswith("|") and ln.endswith("|")):
            continue
        c = ln.split("|")[1:-1]
        if len(c) != 8:
            continue
        if set("".join(c).replace(" ", "")) <= set(":-"):
            continue
        if limpiar(c[0]) == "Capacidad":
            continue
        out.append([area] + [limpiar(x) for x in c])
    return out

# ------------------------------------------------------------- incorporaciones
OLA = {"—": "Ola 1 · se puede hoy", "esquema": "Ola 2 · antes del esquema",
       "backend": "Ola 3 · backend o terceros"}
ESFUERZOS = ("S", "M", "L", "S / M")
HECHO = ("✔", "✓")


def _estado(esfuerzo, *textos):
    """El estado sale del propio markdown, no de una lista escrita aparte.

    La columna de esfuerzo deja de tener sentido cuando la incorporación ya se
    construyó: el documento marca esas con una palomita."""
    if esfuerzo in HECHO or any("Hecho (" in t for t in textos):
        return "Hecho"
    if any("Bloqueada" in t for t in textos):
        return "Bloqueada · decisión de negocio"
    return "Por hacer"

def incorporaciones():
    """Las 42 incorporaciones, nuevas y mejoras, en una sola lista de dicts."""
    texto = _leer("que-incorporar.md")
    nuevas = filas(_entre(texto, "## A · Funciones nuevas", "## B · Mejoras"), 7)
    nuevas = [x for x in nuevas if x[0] != "#"]
    mejoras = filas(_entre(texto, "## B · Mejoras", "## Orden propuesto"), 8)
    mejoras = [x for x in mejoras if x[0] != "#"]
    out = []
    for n, func, origen, coincide, resuelve, dep, esf in nuevas:
        est = _estado(esf, resuelve)
        out.append(dict(num=int(n), tipo="Función nueva", nombre=func, origen=origen,
                        coincide=int(coincide), hoy="Nexo no tiene nada equivalente",
                        falta=resuelve, depende=dep, ola=OLA[dep], estado=est,
                        esfuerzo=esf if esf in ESFUERZOS else "—"))
    for n, func, origen, coincide, hoy, falta, dep, esf in mejoras:
        est = _estado(esf, hoy, falta)
        out.append(dict(num=int(n), tipo="Mejora", nombre=func, origen=origen,
                        coincide=int(coincide), hoy=hoy, falta=falta,
                        depende=dep, ola=OLA[dep], estado=est,
                        esfuerzo=esf if esf in ESFUERZOS else "—"))
    out.sort(key=lambda x: x["num"])
    return out

def ventajas():
    """Las capacidades en que Nexo va por delante de las cuatro."""
    t = _entre(_leer("que-incorporar.md"), "Y va **por delante de las cuatro**", "## Lo que se descarta")
    return [x for x in filas(t, 3) if x[0] != ""] or filas(t, 3)

def descartes():
    t = _entre(_leer("que-incorporar.md"), "## Lo que se descarta", "## La decisión que hay que tomar")
    return [x for x in filas(t, 2) if x[0] != "Qué"]

def primeras():
    t = _entre(_leer("que-incorporar.md"), "## Las seis que yo haría primero", "## A · Funciones nuevas")
    return [x for x in filas(t, 4) if x[0] != ""]

if __name__ == "__main__":
    inc = incorporaciones()
    print("herramientas   ", len(herramientas()))
    print("capacidades    ", len(capacidades()))
    print("incorporaciones", len(inc),
          "· nuevas", sum(1 for x in inc if x["tipo"] == "Función nueva"),
          "· mejoras", sum(1 for x in inc if x["tipo"] == "Mejora"))
    for k in sorted({x["ola"] for x in inc}):
        print("  ", k, sum(1 for x in inc if x["ola"] == k))
    for k in sorted({x["estado"] for x in inc}):
        print("   estado", k, sum(1 for x in inc if x["estado"] == k))
    print("ventajas       ", len(ventajas()))
    print("descartes      ", len(descartes()))
    print("primeras       ", len(primeras()))
