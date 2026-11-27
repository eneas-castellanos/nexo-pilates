# -*- coding: utf-8 -*-
"""Mapa del arco: el mosaico completo con las lineas de corte encima.

Las nueve piezas se publican de una en una, pero el arco -la firma del
estudio- es uno solo y las cruza. Este mapa sirve para ver el dibujo
entero antes de cortarlo: donde cae cada corte, que pedazo de arco le
toca a cada pieza y cuales dos no lo llevan.

Lee las piezas de mosaico.py, asi que siempre refleja el arte vigente.
Uso: python3 mapa-arco.py
"""
import io, os, subprocess

import mosaico as M

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "mosaico")
CHROME = M.CHROME
C = M.C

ESC = 0.5                                   # el lienzo a la mitad
MW, MH = int(M.CW * ESC), int(M.CH * ESC)   # 1620 x 2025
PAD, TOPE, PIE = 100, 300, 250
VW, VH = MW + PAD * 2, MH + TOPE + PIE

# El arco repasado por encima del arte, para que se siga de un vistazo.
REPASO = """
<svg class="repaso" viewBox="0 0 {CW} {CH}" width="{CW}" height="{CH}">
  <defs>
    <filter id="brillo" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="26"/>
    </filter>
  </defs>
  <path d="{d}" fill="none" stroke="{ch}" stroke-width="40" opacity=".34" filter="url(#brillo)"/>
  <path d="{d}" fill="none" stroke="{ch}" stroke-width="11" opacity="1"/>
</svg>""".format(CW=M.CW, CH=M.CH, ch=C["champagne"], d=M._D)

# Que lleva cada pieza del arco. Calculado sobre el trazo: las verticales
# caen en la columna 1 y la 3; la corona entra en la pieza 2 a y=358.
ARCO_DE = {
    1: "el arranque de la curva",
    2: "la corona",
    3: "el arranque de la curva",
    4: "el codo izquierdo",
    5: None,
    6: "el codo derecho",
    7: "la pata izquierda",
    8: None,
    9: "la pata derecha",
}

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(VW)spx;height:%(VH)spx;overflow:hidden}
body{background:#1A1617;color:%(alabastro)s;font-family:Montserrat,sans-serif;
  -webkit-font-smoothing:antialiased}
#cab{position:absolute;left:%(PAD)spx;top:78px;width:%(MW)spx}
h1{font-family:Cormorant;font-weight:600;font-size:64px;line-height:1}
.sub{font-size:21px;opacity:.6;margin-top:14px;line-height:1.5}
#caja{position:absolute;left:%(PAD)spx;top:%(TOPE)spx;width:%(MW)spx;height:%(MH)spx;
  overflow:hidden}
#lienzo{position:absolute;left:0;top:0;width:%(CW)spx;height:%(CH)spx;
  transform:scale(%(ESC)s);transform-origin:0 0;background:%(alabastro)s}
.celda{position:absolute;width:%(W)spx;height:%(H)spx;overflow:hidden}
.foto{position:relative;width:100%%;height:100%%;background-size:cover;background-position:center}
.linea{position:absolute;left:88px;right:88px;bottom:84px;color:%(champagne)s;
  font-family:Cormorant;font-weight:500;font-size:58px;line-height:1.16}
.bloque{position:relative;width:100%%;height:100%%}
.capa{position:relative;width:100%%;height:100%%;padding:92px;display:flex;
  flex-direction:column;justify-content:space-between}
.arco,.arcoluz,.repaso{position:absolute;left:0;top:0;pointer-events:none}
.logo{line-height:0}
.logo svg{display:block;width:100%%;height:auto}
.display{font-family:Cormorant;font-weight:600;line-height:1.02;letter-spacing:-1px}
.serif{font-family:Cormorant;font-weight:500;line-height:1.05}
.etq{font-family:Montserrat;font-weight:500;font-size:23px;letter-spacing:.26em;
  text-transform:uppercase;opacity:.62}
.cuerpo{font-family:Montserrat;font-weight:400;font-size:27px;line-height:1.56;opacity:.84}
.pie{font-family:Montserrat;font-weight:500;font-size:21px;letter-spacing:.14em;
  text-transform:uppercase;opacity:.6}
.regla{height:1px;background:currentColor;opacity:.26}
/* --- encima del arte --- */
#velo{position:absolute;inset:0;background:rgba(26,22,23,.34);pointer-events:none}
.corte{position:absolute;background:transparent;pointer-events:none}
.corte.v{top:0;bottom:0;width:0;border-left:2px dashed rgba(250,245,239,.72)}
.corte.h{left:0;right:0;height:0;border-top:2px dashed rgba(250,245,239,.72)}
/* a la derecha: en la columna de en medio la izquierda la ocupan el
   logotipo y la etiqueta de la pieza */
.ficha{position:absolute;display:flex;flex-direction:row-reverse;
  align-items:center;gap:10px}
.num{width:56px;height:56px;border-radius:50%%;background:%(champagne)s;color:#241F20;
  font-family:Cormorant;font-weight:600;font-size:36px;display:flex;
  align-items:center;justify-content:center}
.num.sin{background:rgba(250,245,239,.22);color:%(alabastro)s}
.que{font-size:16px;letter-spacing:.1em;text-transform:uppercase;font-weight:600;
  padding:7px 12px;background:rgba(26,22,23,.78);color:%(champagne)s}
.que.sin{color:rgba(250,245,239,.56)}
#pie{position:absolute;left:%(PAD)spx;top:%(PIETOP)spx;width:%(MW)spx;display:flex;gap:54px}
#pie div{font-size:19px;line-height:1.6;opacity:.82;flex:1}
#pie b{font-weight:600;color:%(champagne)s}
"""

PLANTILLA = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>%(css)s</style></head><body>
<div id="cab">
  <h1>El arco, completo</h1>
  <div class="sub">Nexo Café · Sobremesa 01 — las nueve piezas antes de cortarlas.
  Las rayas son los cortes; cada pieza se publica sola y solo enseña su pedazo de arco.</div>
</div>
<div id="caja">
  <div id="lienzo">%(celdas)s%(arco)s%(repaso)s</div>
  <div id="velo"></div>
  %(cortes)s
  %(fichas)s
</div>
<div id="pie">
  <div><b>Una sola curva.</b> Arranca en el piso de la pieza 7, sube por la 4,
  cruza la 1, corona en la 2 y baja igual del otro lado: 3, 6, 9.</div>
  <div><b>Dos piezas no lo llevan:</b> la 5 y la 8, las del centro.
  La 8 tiene en su lugar su propio arco de luz, detrás de la fecha.</div>
  <div><b>Por eso es rompecabezas.</b> Suelta, cada pieza enseña un trazo que no
  se explica. Juntas, cierran el arco del estudio.</div>
</div>
</body></html>"""


def cortes_html():
    partes = []
    for i in (1, 2):
        partes.append('<div class="corte v" style="left:%dpx"></div>' % (i * M.W * ESC))
        partes.append('<div class="corte h" style="top:%dpx"></div>' % (i * M.H * ESC))
    return "".join(partes)


def fichas_html():
    partes = []
    for fila in range(3):
        for col in range(3):
            n = fila * 3 + col + 1
            que = ARCO_DE[n]
            sin = "" if que else " sin"
            texto = que if que else "sin arco"
            partes.append(
                '<div class="ficha" style="right:%dpx;top:%dpx">'
                '<div class="num%s">%d</div><div class="que%s">%s</div></div>'
                % (MW - (col + 1) * M.W * ESC + 22, fila * M.H * ESC + 22,
                   sin, n, sin, texto))
    return "".join(partes)


def construir():
    css = CSS % dict(VW=VW, VH=VH, MW=MW, MH=MH, CW=M.CW, CH=M.CH, W=M.W, H=M.H,
                     PAD=PAD, TOPE=TOPE, PIETOP=TOPE + MH + 62, ESC=ESC,
                     alabastro=C["alabastro"], champagne=C["champagne"])
    html = PLANTILLA % dict(css=css, celdas=M.celdas_html(), arco=M.ARCO,
                            repaso=REPASO, cortes=cortes_html(),
                            fichas=fichas_html())
    ruta = os.path.join(SALIDA, "mapa-arco.html")
    io.open(ruta, "w", encoding="utf-8").write(html)
    return ruta


if __name__ == "__main__":
    if not os.path.isdir(SALIDA):
        os.makedirs(SALIDA)
    ruta = construir()
    png = os.path.join(SALIDA, "mapa-arco.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=15000",
                    "--window-size=%d,%d" % (VW, VH), "--screenshot=" + png,
                    "file://" + ruta], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("mapa-arco ->", os.path.basename(png), "%dx%d" % (VW, VH))
