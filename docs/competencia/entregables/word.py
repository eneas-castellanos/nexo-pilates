# -*- coding: utf-8 -*-
"""Genera el documento Word del análisis de competencia.

Registro consultivo (McKinsey / pirámide de Minto): la respuesta primero, luego
el soporte. El contenido sale de `lectura.py`, que lee los markdown de
`docs/competencia/`; aquí solo vive la redacción ejecutiva y el armado.
La portada y el pie los estampa después `scripts/brand_docx.py` del skill de marca.
"""
import os, sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lectura as L

AZUL, NARANJA, NEGRO, GRIS = "00AEC7", "FA4616", "000000", "6B7078"
NIEBLA = "EAF6F9"
CUERPO, TITULO = "American Typewriter", "Sagona"


def _sombrear(celda, hexa):
    tc = celda._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear"); sh.set(qn("w:color"), "auto"); sh.set(qn("w:fill"), hexa)
    tc.append(sh)


def _run(p, texto, *, negrita=False, pt=10.5, color=NEGRO, fuente=CUERPO, cursiva=False):
    r = p.add_run(texto)
    r.bold, r.italic = negrita, cursiva
    r.font.size = Pt(pt)
    r.font.name = fuente
    r.font.color.rgb = RGBColor.from_string(color)
    rpr = r._element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), fuente)
    return r


def parrafo(doc, texto, *, pt=10.5, espacio=6, color=NEGRO, cursiva=False, sangria=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(espacio)
    p.paragraph_format.space_before = Pt(0)
    if sangria:
        p.paragraph_format.left_indent = Cm(sangria)
    # negritas con **…**
    for i, trozo in enumerate(texto.split("**")):
        if trozo:
            _run(p, trozo, negrita=(i % 2 == 1), pt=pt, color=color, cursiva=cursiva)
    return p


def vineta(doc, texto, *, pt=10.5):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(4)
    for i, trozo in enumerate(texto.split("**")):
        if trozo:
            _run(p, trozo, negrita=(i % 2 == 1), pt=pt)
    return p


def titulo(doc, texto, nivel=1):
    h = doc.add_heading(texto, level=nivel)
    h.paragraph_format.space_before = Pt(16 if nivel == 1 else 12)
    h.paragraph_format.space_after = Pt(6)
    h.paragraph_format.keep_with_next = True
    return h


def _repetir_encabezado(fila):
    """Marca la fila como encabezado para que Word la repita en cada página."""
    tr = fila._tr.get_or_add_trPr()
    th = OxmlElement("w:tblHeader")
    th.set(qn("w:val"), "true")
    tr.append(th)


def tabla(doc, encabezados, datos, anchos, pt=8.5):
    t = doc.add_table(rows=1, cols=len(encabezados))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    for j, (texto, ancho) in enumerate(zip(encabezados, anchos)):
        c = t.rows[0].cells[j]
        c.width = Cm(ancho)
        _sombrear(c, AZUL)
        p = c.paragraphs[0]; p.paragraph_format.space_after = Pt(2); p.paragraph_format.space_before = Pt(2)
        _run(p, texto, negrita=True, pt=pt, color="FFFFFF", fuente=TITULO)
    _repetir_encabezado(t.rows[0])
    for i, fila in enumerate(datos):
        celdas = t.add_row().cells
        for j, valor in enumerate(fila):
            celdas[j].width = Cm(anchos[j])
            if i % 2 == 1:
                _sombrear(celdas[j], NIEBLA)
            p = celdas[j].paragraphs[0]
            p.paragraph_format.space_after = Pt(2); p.paragraph_format.space_before = Pt(2)
            for k, trozo in enumerate(str(valor).split("**")):
                if trozo:
                    _run(p, trozo, negrita=(k % 2 == 1), pt=pt)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


COLS_OLA = ["#", "Incorporación", "Tipo", "Origen", "Esf", "Estado"]
ANCHOS_OLA = [0.9, 6.2, 2.3, 4.3, 1.0, 1.9]
ETIQUETA = {"Hecho": "Hecho", "Bloqueada · decisión de negocio": "Bloqueada", "Por hacer": "—"}


def fila_ola(x):
    return [x["num"], x["nombre"], x["tipo"], x["origen"], x["esfuerzo"], ETIQUETA[x["estado"]]]


def nota(doc, texto):
    p = parrafo(doc, texto, pt=9, color=GRIS, cursiva=True, espacio=10)
    return p


def construir(destino):
    inc = L.incorporaciones()
    caps = L.capacidades()
    nuevas = [x for x in inc if x["tipo"] == "Función nueva"]
    mejoras = [x for x in inc if x["tipo"] == "Mejora"]
    olas = {}
    for x in inc:
        olas.setdefault(x["ola"], []).append(x)

    doc = Document()
    for s in doc.sections:
        s.top_margin = Cm(2.2); s.bottom_margin = Cm(2.2)
        s.left_margin = Cm(2.2); s.right_margin = Cm(2.2)
    normal = doc.styles["Normal"]
    normal.font.name = CUERPO; normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor.from_string(NEGRO)

    # ------------------------------------------------------------- contenido
    titulo(doc, "Contenido", 1)
    for n in ["Resumen ejecutivo", "Contexto y alcance de la evaluación",
              "Posición de Nexo frente al mercado", "Plan de incorporación",
              "Decisiones que no son del código", "Lo que se descarta, y por qué",
              "Siguientes pasos"]:
        vineta(doc, n, pt=10)

    # -------------------------------------------------------------- resumen
    titulo(doc, "Resumen ejecutivo", 1)
    titulo(doc, "Se recomienda continuar con desarrollo propio: ninguna de las plataformas "
                "evaluadas resuelve el modelo comercial del estudio", 2)
    parrafo(doc,
        "Se evaluaron cuatro plataformas de gestión para estudios de pilates y acondicionamiento "
        "—FitCo LATAM, SpazioFit, Fitune y CoreAccess— más una quinta vista en material "
        "promocional, Pilates Reformer 360°. El contraste se hizo capacidad por capacidad contra "
        f"**Nexo Pilates**: **{len(caps)} capacidades** comparadas sobre casi tres horas de "
        "demostración grabada, dos de ellas con transcripción completa.")
    parrafo(doc,
        "**La conclusión es que el modelo de negocio del estudio no está disponible en el mercado.** "
        "El cobro de **créditos distintos por tipo de clase** —dos por reformer, uno por funcional— "
        "no lo tiene ninguna de las cinco. CoreAccess, la más completa de todas, lo declaró "
        "expresamente en la demostración: ningún estudio de su cartera lo utiliza y habría que "
        "desarrollarlo, con una estimación de dos a tres semanas y sin compromiso de entrega. "
        "Migrar implicaría renunciar a la regla que hoy diferencia la oferta del estudio.")
    parrafo(doc,
        f"**La evaluación sí produjo un plan de trabajo: {len(inc)} incorporaciones**, "
        f"**{len(nuevas)} funciones nuevas** y **{len(mejoras)} mejoras** a capacidades que Nexo ya "
        "tiene y se quedan cortas. Están ordenadas en tres olas por dependencia técnica, y "
        f"**{len(olas['Ola 1 · se puede hoy'])} de ellas se pueden ejecutar de inmediato**, sin "
        "modificar la base de datos.")
    parrafo(doc,
        "**Dos decisiones son del negocio y no del desarrollo**, y una de ellas bloquea tres "
        "incorporaciones: premiar la asistencia con rachas y reconocimientos, o cobrar la falta. "
        "Construir ambas es contradictorio. La evaluación arrojó además un hallazgo sobre la regla "
        "vigente de cancelación que conviene corregir en cualquier escenario.")

    titulo(doc, "Las cifras de la evaluación", 2)
    tabla(doc,
        ["Concepto", "Dato"],
        [["Plataformas evaluadas a fondo", "4 (FitCo LATAM, SpazioFit, Fitune, CoreAccess)"],
         ["Plataforma vista en promocional", "1 (Pilates Reformer 360°)"],
         ["Material analizado", "2 h 55 min de demostración grabada; 2 transcripciones completas"],
         ["Capacidades comparadas", f"{len(caps)}, en 11 áreas de trabajo"],
         ["Incorporaciones identificadas", f"{len(inc)} · {len(nuevas)} funciones nuevas y {len(mejoras)} mejoras"],
         ["Ejecutables sin tocar la base de datos", f"{len(olas['Ola 1 · se puede hoy'])}"],
         ["Capacidades en que Nexo va por delante", f"{len(L.ventajas())}"],
         ["Funciones descartadas con justificación", f"{len(L.descartes())}"],
         ["Renta mensual de las plataformas", "499 a 6,999 MXN, más 1 % a 2 % de comisión de plataforma y la comisión de la pasarela"],
         ["Costo de infraestructura de Nexo", "Netlify y Supabase; el dato es propiedad del estudio"]],
        [5.5, 11.0], pt=9)

    # -------------------------------------------------------------- contexto
    titulo(doc, "Contexto y alcance de la evaluación", 1)
    titulo(doc, "La pregunta era comprar o construir, con el estudio ya operando", 2)
    parrafo(doc,
        "**Situación.** El estudio opera con Nexo Pilates, desarrollo propio en su Fase 3, que ya "
        "cubre agenda, asistencias, paquetes, punto de venta con inventario, cobranza, egresos, "
        "estado de resultados, nómina, expediente clínico con control de acceso por renglón, "
        "credencial con código QR y portales de alumna e instructor.")
    parrafo(doc,
        "**Complicación.** El mercado ofrece plataformas que resuelven de fábrica lo que a Nexo le "
        "falta —sitio público con reserva, cobro en línea, suscripción recurrente, analítica de "
        "demanda— a cambio de una renta mensual, una comisión por transacción y la custodia de los "
        "datos del estudio.")
    parrafo(doc,
        "**Pregunta.** ¿Conviene migrar a una plataforma comercial, o incorporar a Nexo lo mejor de "
        "ellas?")
    parrafo(doc,
        "**Respuesta.** Incorporar. El costo de migrar no es la renta: es perder el modelo de "
        "créditos por tipo de clase y el expediente clínico con permisos por renglón, que ninguna "
        "plataforma evaluada iguala.")

    titulo(doc, "Las plataformas evaluadas", 2)
    tabla(doc, ["Columna", "Plataforma", "Material", "Precio"],
          L.herramientas(), [1.8, 4.2, 4.6, 5.9], pt=8)
    nota(doc, "De Pilates Reformer 360° solo se analizó un promocional de dos minutos y de SpazioFit "
              "media hora de demostración sin transcripción. En el comparativo detallado, lo que no "
              "se observó se marca como «no consta», nunca como ausencia.")

    # ------------------------------------------------------------- posición
    titulo(doc, "Posición de Nexo frente al mercado", 1)
    titulo(doc, "Nexo aventaja al mercado en seis capacidades, todas ligadas al modelo del estudio", 2)
    tabla(doc, ["Capacidad", "Nexo", "Las plataformas evaluadas"],
          L.ventajas(), [4.4, 5.0, 7.1], pt=8)
    titulo(doc, "Donde Nexo va atrás es en lo que mira hacia afuera", 2)
    parrafo(doc,
        "El rezago no está en la operación interna, que es el terreno fuerte de Nexo, sino en la "
        "captación y el cobro: sitio público con reserva sin sesión, enlace compartible para redes, "
        "cobro con tarjeta, suscripción con cargo recurrente y aplicación instalable. "
        "**La suscripción recurrente y la aplicación instalable las traen las cuatro plataformas**, "
        "lo que indica que no son un adorno comercial sino una expectativa del mercado.")
    parrafo(doc,
        "En analítica el rezago es menor de lo que parece: Nexo ya guarda cada reserva, cada falta "
        "y cada pago. Lo que falta son las cifras derivadas —tasa de asistencia del estudio, su "
        "equivalente en pesos, mapa de calor de demanda, frecuencia de visita—, que **no requieren "
        "cambios en la base de datos**.")

    # ------------------------------------------------------------------ plan
    titulo(doc, "Plan de incorporación", 1)
    titulo(doc, "Seis incorporaciones concentran el valor; cinco de ellas atacan la captación y la medición", 2)
    tabla(doc, ["#", "Incorporación", "Tipo", "Por qué estas"],
          L.primeras(), [0.9, 5.0, 1.9, 8.7], pt=8)

    titulo(doc, f"Ola 1 · {len(olas['Ola 1 · se puede hoy'])} incorporaciones ejecutables de inmediato", 2)
    parrafo(doc,
        "No modifican la base de datos: se calculan o se guardan con lo que ya existe. Casi todas "
        "son de una sesión de trabajo y se perciben de inmediato, porque afectan las pantallas que "
        "el estudio consulta a diario.")
    tabla(doc, COLS_OLA, [fila_ola(x) for x in olas["Ola 1 · se puede hoy"]], ANCHOS_OLA, pt=8)

    titulo(doc, f"Ola 2 · {len(olas['Ola 2 · antes del esquema'])} incorporaciones a decidir antes "
                "de aplicar el esquema en Supabase", 2)
    parrafo(doc,
        "Mientras el esquema de base de datos no se haya aplicado, modificarlo no tiene costo; "
        "después, cada cambio es una migración. **Esta ola tiene fecha límite técnica**, y por eso "
        "conviene resolverla antes de la Etapa 2 de la Fase 3.")
    parrafo(doc,
        "Dos incorporaciones van primero porque habilitan al resto: el **tipo de plan explícito**, "
        "que elimina el valor centinela con el que hoy se representa el paquete ilimitado, y el "
        "**patrón de política del estudio con excepción por paquete** —Heredar, Ilimitado o "
        "Personalizado, con una línea que declara cuál regla quedó vigente—, que define cómo entran "
        "siete reglas distintas en lugar de siete campos sueltos en un formulario.")
    tabla(doc, COLS_OLA, [fila_ola(x) for x in olas["Ola 2 · antes del esquema"]], ANCHOS_OLA, pt=8)

    titulo(doc, f"Ola 3 · {len(olas['Ola 3 · backend o terceros'])} incorporaciones que dependen "
                "del backend, de la pasarela o de terceros", 2)
    parrafo(doc,
        "Empieza por la de mayor valor de todo el plan: el **horario público con reserva sin "
        "sesión**, y pegado a él el enlace compartible para la biografía de Instagram, que es por "
        "donde hoy entra toda la captación. Le sigue el **pago presencial con la reserva bloqueada "
        "hasta que entre el pago**, que no requiere pasarela y entrega buena parte del beneficio de "
        "cobrar en línea a una fracción del costo.")
    tabla(doc, COLS_OLA, [fila_ola(x) for x in olas["Ola 3 · backend o terceros"]], ANCHOS_OLA, pt=8)
    nota(doc, "Esfuerzo: S = una sesión de trabajo · M = uno o dos días · L = varios días o depende "
              "de terceros; las ya construidas no llevan estimación. El detalle de cada incorporación —qué resuelve, qué hace Nexo hoy y qué "
              "le falta— está en el libro de Excel que acompaña a este documento.")

    # ------------------------------------------------------------ decisiones
    titulo(doc, "Decisiones que no son del código", 1)
    titulo(doc, "Premiar la asistencia y cobrar la falta son excluyentes: hay que elegir una", 2)
    parrafo(doc,
        "Las cuatro plataformas atacan el mismo problema —la alumna que reserva y no llega, que "
        "pierde la clase y además ocupó el lugar de alguien más— por dos caminos opuestos. Fitune y "
        "CoreAccess **premian la asistencia** con rachas, ranking y recompensas. SpazioFit y "
        "CoreAccess **cobran la falta**: SpazioFit aplica 50 pesos al acumular un número de "
        "ausencias y CoreAccess vende el cargo por cancelación tardía desde su plan más económico.")
    parrafo(doc,
        "**No conviene construir ambas.** Una aplicación que felicita a la alumna por su racha y en "
        "la misma pantalla le cobra una multa no se percibe generosa ni firme, sino arbitraria; y "
        "para el estudio son dos sistemas distintos de administrar, uno de recompensas y otro de "
        "cobros con excepciones. La decisión corresponde a la dirección del estudio.")
    titulo(doc, "La regla vigente de cancelación ya es más severa que la multa del mercado, y castiga "
                "igual a quien avisa", 2)
    parrafo(doc,
        "Al revisar el código se encontró que **Nexo ya penaliza la falta al cien por ciento**: la "
        "clase se descuenta al reservar y la cancelación no la devuelve en ningún caso, sin "
        "distinguir si la alumna avisó con tres días de anticipación o simplemente no llegó. Es una "
        "regla más dura que la multa de 50 pesos de SpazioFit, y recae por igual sobre la alumna "
        "cumplida.")
    parrafo(doc,
        "**El plazo mínimo para cancelar procede en cualquier escenario**, se decida premiar o "
        "cobrar: con un plazo configurable, cancelar a tiempo devuelve el crédito y la ausencia "
        "cuesta lo que el estudio determine. Sin plazo, ni la recompensa ni la multa tienen base "
        "sobre la que aplicarse. **La corrección ya está construida** y se entrega en cero, es "
        "decir sin cambio de comportamiento, hasta que el estudio fije su plazo en horas.")

    # ------------------------------------------------------------- descartes
    titulo(doc, "Lo que se descarta, y por qué", 1)
    parrafo(doc,
        "Un análisis de competencia también sirve para no construir. Las siguientes capacidades se "
        "vieron funcionando en las plataformas evaluadas y se descartan deliberadamente, para que "
        "no vuelvan a proponerse.")
    tabla(doc, ["Capacidad descartada", "Razón"], L.descartes(), [5.6, 10.9], pt=8)

    # ---------------------------------------------------------------- pasos
    titulo(doc, "Siguientes pasos", 1)
    tabla(doc, ["Acción", "Responsable", "Plazo"],
        [["Resolver la disyuntiva entre premiar la asistencia y cobrar la falta. Bloquea tres incorporaciones.",
          "Dirección del estudio", "Antes de iniciar la Ola 2"],
         ["Fijar en horas el plazo mínimo para cancelar. La función ya está construida y se entrega "
          "en cero, sin cambio de comportamiento, hasta que se teclee el plazo.",
          "Dirección del estudio", "Inmediato"],
         ["Ejecutar la Ola 1: 13 incorporaciones sin cambios en la base de datos.",
          "Artica Digital", "Sesiones de trabajo sucesivas"],
         ["Cerrar el alcance de la Ola 2 y fijar el esquema definitivo antes de aplicarlo en Supabase.",
          "Artica Digital, con validación del estudio", "Antes de la Etapa 2 de la Fase 3"],
         ["Definir la prioridad del horario público con reserva, que es la incorporación de mayor valor.",
          "Dirección del estudio y Artica Digital", "Al cerrar la Ola 2"],
         ["Documentar por escrito la comisión de plataforma que ofrezca cualquier proveedor, si se "
          "reconsidera la migración. CoreAccess ofreció verbalmente cero por ciento y su página "
          "cobra entre uno y dos.",
          "Artica Digital", "Solo si se reabre la evaluación"]],
        [8.6, 4.2, 3.7], pt=8.5)

    titulo(doc, "Documentos de respaldo", 2)
    parrafo(doc,
        "El análisis completo de cada plataforma, el comparativo de las "
        f"{len(caps)} capacidades y el listado de las {len(inc)} incorporaciones viven en el "
        "repositorio del proyecto, en «docs/competencia». Este documento y el libro de Excel que lo "
        "acompaña se generan a partir de esas fuentes.")

    doc.save(destino)
    return destino


if __name__ == "__main__":
    print(construir(sys.argv[1]))
