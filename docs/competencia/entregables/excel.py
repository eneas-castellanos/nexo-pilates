# -*- coding: utf-8 -*-
"""Genera el libro de Excel del análisis de competencia.

Seis hojas: resumen con fórmulas, las 42 incorporaciones, el comparativo de
capacidades, la ventaja de Nexo, los descartes y las plataformas evaluadas.
Las filas 1 a 4 de cada hoja se dejan libres para la banda de marca que estampa
después `scripts/brand_xlsx.py` del skill de formato.
"""
import os, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.properties import PageSetupProperties

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lectura as L

AZUL, NARANJA, NEGRO, GRIS, NIEBLA = "00AEC7", "FA4616", "000000", "6B7078", "EAF6F9"
DATOS = "Arial"
FILA_ENC = 5                      # las 4 primeras filas son de la banda de marca

relleno_enc = PatternFill("solid", fgColor=AZUL)
relleno_zebra = PatternFill("solid", fgColor=NIEBLA)
borde = Border(*[Side(style="thin", color="D5DEE1")] * 4)


def impresion(ws, *, apaisado=True, repetir=True):
    """Deja la hoja lista para imprimir o exportar a PDF: una sola página de ancho
    y el encabezado repetido arriba de cada hoja."""
    ws.page_setup.orientation = "landscape" if apaisado else "portrait"
    ws.page_setup.paperSize = ws.PAPERSIZE_LETTER
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.print_options.horizontalCentered = True
    if repetir:
        ws.print_title_rows = f"{FILA_ENC}:{FILA_ENC}"
    ws.page_margins.left = ws.page_margins.right = 0.4
    ws.page_margins.top = ws.page_margins.bottom = 0.5
    ws.oddFooter.left.text = "Artica Digital - Confidencial"
    ws.oddFooter.left.size = 8
    ws.oddFooter.left.color = "6B7078"
    ws.oddFooter.right.text = "&P / &N"
    ws.oddFooter.right.size = 8
    ws.oddFooter.right.color = "6B7078"
    return ws


def hoja(wb, nombre, encabezados, datos, anchos, *, primera=False, envolver=()):
    ws = wb.active if primera else wb.create_sheet()
    ws.title = nombre
    for j, (texto, ancho) in enumerate(zip(encabezados, anchos), start=1):
        c = ws.cell(row=FILA_ENC, column=j, value=texto)
        c.font = Font(name=DATOS, size=10, bold=True, color="FFFFFF")
        c.fill = relleno_enc
        c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        c.border = borde
        ws.column_dimensions[get_column_letter(j)].width = ancho
    ws.row_dimensions[FILA_ENC].height = 30
    for i, fila in enumerate(datos):
        r = FILA_ENC + 1 + i
        for j, valor in enumerate(fila, start=1):
            c = ws.cell(row=r, column=j, value=valor)
            c.font = Font(name=DATOS, size=9.5, color=NEGRO)
            c.alignment = Alignment(vertical="top", wrap_text=(j in envolver),
                                    horizontal="center" if j in (1,) and isinstance(valor, int) else "left")
            c.border = borde
            if i % 2 == 1:
                c.fill = relleno_zebra
    ws.freeze_panes = ws.cell(row=FILA_ENC + 1, column=1)
    if datos:
        ws.auto_filter.ref = (f"A{FILA_ENC}:"
                              f"{get_column_letter(len(encabezados))}{FILA_ENC + len(datos)}")
    impresion(ws)
    return ws


def construir(destino):
    inc = L.incorporaciones()
    caps = L.capacidades()
    wb = Workbook()

    # ------------------------------------------------------------ 1 · resumen
    ws = wb.active
    ws.title = "Resumen"
    n0 = FILA_ENC + len(inc)      # última fila de datos en «Incorporaciones»
    rango = lambda col: f"Incorporaciones!${col}${FILA_ENC + 1}:${col}${n0}"
    bloques = [
        ("La evaluación", [
            ("Plataformas evaluadas a fondo", 4),
            ("Plataforma vista solo en promocional", 1),
            ("Capacidades comparadas", f"=COUNTA(Comparativo!$B${FILA_ENC + 1}:$B${FILA_ENC + len(caps)})"),
            ("Áreas de trabajo del comparativo", 11),
            ("Capacidades en que Nexo va por delante", len(L.ventajas())),
            ("Funciones descartadas con justificación", len(L.descartes())),
        ]),
        ("Las incorporaciones", [
            ("Total", f"=COUNTA({rango('C')})"),
            ("Funciones nuevas", f'=COUNTIF({rango("B")},"Función nueva")'),
            ("Mejoras a lo que Nexo ya hace", f'=COUNTIF({rango("B")},"Mejora")'),
        ]),
        ("Por ola", [
            (o, f'=COUNTIF({rango("D")},"{o}")')
            for o in ["Ola 1 · se puede hoy", "Ola 2 · antes del esquema", "Ola 3 · backend o terceros"]
        ]),
        ("Por esfuerzo", [
            ("S · una sesión de trabajo", f'=COUNTIF({rango("F")},"S")'),
            ("M · uno o dos días", f'=COUNTIF({rango("F")},"M")'),
            ("L · varios días o depende de terceros", f'=COUNTIF({rango("F")},"L")'),
            ("S / M · según alcance", f'=COUNTIF({rango("F")},"S / M")'),
        ]),
        ("Por coincidencia entre plataformas", [
            ("Lo traen las 4", f'=COUNTIF({rango("G")},4)'),
            ("Lo traen 3", f'=COUNTIF({rango("G")},3)'),
            ("Lo traen 2", f'=COUNTIF({rango("G")},2)'),
            ("Lo trae 1", f'=COUNTIF({rango("G")},1)'),
        ]),
        ("Estado", [
            ("En desarrollo", f'=COUNTIF({rango("K")},"En desarrollo")'),
            ("Bloqueadas por decisión de negocio", f'=COUNTIF({rango("K")},"Bloqueada · decisión de negocio")'),
        ]),
    ]
    ws.column_dimensions["A"].width = 52
    ws.column_dimensions["B"].width = 14
    r = FILA_ENC
    for titulo, lineas in bloques:
        c = ws.cell(row=r, column=1, value=titulo)
        c.font = Font(name=DATOS, size=11, bold=True, color="FFFFFF")
        c.fill = relleno_enc
        ws.cell(row=r, column=2).fill = relleno_enc
        r += 1
        for etiqueta, valor in lineas:
            ws.cell(row=r, column=1, value=etiqueta).font = Font(name=DATOS, size=10, color=NEGRO)
            v = ws.cell(row=r, column=2, value=valor)
            v.font = Font(name=DATOS, size=11, bold=True, color=AZUL)
            v.alignment = Alignment(horizontal="center")
            r += 1
        r += 1
    nota = ws.cell(row=r, column=1,
        value="Las cifras de esta hoja son fórmulas sobre las demás hojas; Excel las recalcula al abrir el libro.")
    nota.font = Font(name=DATOS, size=9, italic=True, color=GRIS)
    impresion(ws, apaisado=False, repetir=False)

    # ----------------------------------------------------- 2 · incorporaciones
    estado = {7: "En desarrollo",
              18: "Bloqueada · decisión de negocio",
              28: "Bloqueada · decisión de negocio",
              30: "Depende de la decisión de la #18"}
    hoja(wb, "Incorporaciones",
         ["#", "Tipo", "Incorporación", "Ola", "Depende de", "Esfuerzo", "Coincide",
          "De dónde sale", "Qué hace Nexo hoy", "Qué le falta", "Estado"],
         [[x["num"], x["tipo"], x["nombre"], x["ola"], x["depende"], x["esfuerzo"], x["coincide"],
           x["origen"], x["hoy"], x["falta"], estado.get(x["num"], "Por hacer")] for x in inc],
         [5, 14, 44, 24, 12, 9, 9, 24, 48, 64, 26], envolver=(3, 8, 9, 10, 11))

    # -------------------------------------------------------- 3 · comparativo
    hoja(wb, "Comparativo",
         ["Área", "Capacidad", "Nexo", "FitCo", "Spazio", "Fitune", "Core", "PR360", "Nota"],
         caps, [26, 56, 7, 7, 8, 8, 7, 7, 52], envolver=(2, 9))

    # ------------------------------------------------------- 4 · ventaja Nexo
    hoja(wb, "Ventaja Nexo", ["Capacidad", "Nexo", "Las plataformas evaluadas"],
         L.ventajas(), [34, 44, 70], envolver=(1, 2, 3))

    # ---------------------------------------------------------- 5 · descartes
    hoja(wb, "Descartes", ["Capacidad descartada", "Por qué no"],
         L.descartes(), [40, 100], envolver=(1, 2))

    # -------------------------------------------------------- 6 · plataformas
    hoja(wb, "Plataformas", ["Columna", "Plataforma", "Material analizado", "Precio"],
         L.herramientas(), [10, 34, 44, 60], envolver=(2, 3, 4))

    wb.save(destino)
    return destino


if __name__ == "__main__":
    print(construir(sys.argv[1]))
