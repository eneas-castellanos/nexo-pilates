# -*- coding: utf-8 -*-
"""Save the date 1x3 de Nexo Cafe Sobremesa 01 (5-dic-2026, 11:00).

Tres piezas de 1080x1350 que son una sola imagen de 3240x1350, para publicar
hoy como carrusel. Es arte aparte del mosaico 3x3: fotos propias, con el tono
navideno que sale de los cafes mismos (canela, anis, pera y manzana secas),
y ningun precio impreso.

Uso: python3 savethedate.py
"""
import io, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "savethedate")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

W, H = 1080, 1350
CW, CH = W * 3, H

C = dict(alabastro="#FAF5EF", blush="#E8C1C5", champagne="#F8D1AA",
         miel="#AA794D", ciruela="#3B1C24", onix="#241F20")

PUBLIC = os.path.normpath(os.path.join(AQUI, "..", "..", "..", "public"))
LOGO_BLANCO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()


def marca(ancho=380):
    svg = LOGO_BLANCO.split("?>", 1)[-1].strip()
    return '<div class="logo" style="width:%dpx">%s</div>' % (ancho, svg)


# El arco de luz del estudio, detras del texto de la pieza de en medio.
ARCO_LUZ = """
<svg class="arcoluz" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{champagne}" stop-opacity=".26"/>
      <stop offset="100%" stop-color="{champagne}" stop-opacity="0"/>
    </linearGradient>
    <filter id="suave" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="34"/>
    </filter>
  </defs>
  <path d="M 120 1380 L 120 640 A 420 420 0 0 1 960 640 L 960 1380 Z"
        fill="url(#g)" filter="url(#suave)"/>
</svg>""".format(W=W, H=H, champagne=C["champagne"])


def foto(archivo, linea, abajo=".82"):
    """Pieza de foto con un velo degradado abajo para que la linea se lea."""
    return ('<div class="foto" style="background-image:'
            "linear-gradient(180deg,rgba(36,31,32,.12) 38%%,rgba(36,31,32,%s)),"
            "url('../fotos/%s')\">"
            '<div class="linea">%s</div></div>') % (abajo, archivo, linea)


# Las dos patas del arco del mosaico 3x3, en las mismas x (300 y 2940), para que
# cuando el save the date quede debajo del mosaico en la cuadricula la linea siga
# de corrido y los doce se lean como una sola pieza.
ARCO_PATAS = """
<svg class="patas" viewBox="0 0 {CW} {H}" width="{CW}" height="{H}">
  <path d="M 300 -10 L 300 1360 M 2940 -10 L 2940 1360"
        fill="none" stroke="{champagne}" stroke-width="26" opacity=".11"/>
  <path d="M 300 -10 L 300 1360 M 2940 -10 L 2940 1360"
        fill="none" stroke="{champagne}" stroke-width="9" opacity=".78"/>
</svg>""".format(CW=CW, H=H, champagne=C["champagne"])


# ----------------------------------------------------------- las tres piezas
PIEZAS = [
    (0, foto("navidad-reformer.jpg", "La posada empieza moviéndose.", ".82")),

    (1, """<div class="bloque" style="background:%(ciruela)s;color:%(alabastro)s">
      %(arco)s
      <div class="capa">
        {{LOGO}}
        <div>
          <div class="etq">Save the date</div>
          <div class="display" style="font-size:132px;margin-top:22px">05 de<br>diciembre</div>
          <div class="serif" style="font-size:52px;margin-top:20px;opacity:.78">Sábado · 11:00 h</div>
          <div class="serif" style="font-size:40px;margin-top:26px;opacity:.68;line-height:1.3">
            Una experiencia sensorial:<br>Pilates Reformer y cata<br>de café de especialidad.</div>
        </div>
        <div>
          <div class="regla"></div>
          <div class="pie" style="margin-top:24px">Reservas · WhatsApp 56 3275 0477</div>
          <div class="pie" style="margin-top:9px;opacity:.78">Diez lugares · Precio preferencial de apertura</div>
          <div class="pie" style="margin-top:9px;opacity:.48">Av. Insurgentes Sur 1391 · Mixcoac</div>
        </div>
      </div>
    </div>""" % dict(C, arco=ARCO_LUZ)),

    (2, foto("navidad-mesa.jpg", "Y termina en la mesa.", ".84")),
]

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{overflow:hidden;background:#241F20}
body{width:%(VW)spx;height:%(VH)spx;font-family:Montserrat,sans-serif;
  -webkit-font-smoothing:antialiased}
#marco{position:absolute;left:0;top:0;width:%(VW)spx;height:%(VH)spx;overflow:hidden}
#lienzo{position:absolute;width:%(CW)spx;height:%(CH)spx;left:%(OX)spx;top:0;
  transform:scale(%(ESC)s);transform-origin:0 0;background:%(alabastro)s}
.celda{position:absolute;top:0;width:%(W)spx;height:%(H)spx;overflow:hidden}
.foto{position:relative;width:100%%;height:100%%;background-size:cover;background-position:center}
.linea{position:absolute;left:92px;right:92px;bottom:88px;color:%(champagne)s;
  font-family:Cormorant;font-weight:500;font-size:62px;line-height:1.16}
.bloque{position:relative;width:100%%;height:100%%}
.arcoluz{position:absolute;left:0;top:0;pointer-events:none}
.patas{position:absolute;left:0;top:0;pointer-events:none}
.capa{position:relative;width:100%%;height:100%%;padding:92px;display:flex;
  flex-direction:column;justify-content:space-between}
.logo{line-height:0}
.logo svg{display:block;width:100%%;height:auto}
.display{font-family:Cormorant;font-weight:600;line-height:1.02;letter-spacing:-1px}
.serif{font-family:Cormorant;font-weight:500;line-height:1.05}
.etq{font-family:Montserrat;font-weight:500;font-size:24px;letter-spacing:.26em;
  text-transform:uppercase;opacity:.62}
.pie{font-family:Montserrat;font-weight:500;font-size:21px;letter-spacing:.14em;
  text-transform:uppercase;opacity:.62}
.regla{height:1px;background:currentColor;opacity:.26}
"""

PLANTILLA = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>%(css)s</style></head>
<body><div id="marco"><div id="lienzo">%(celdas)s%(patas)s</div></div></body></html>"""


def celdas_html():
    partes = []
    for col, cuerpo in PIEZAS:
        cuerpo = cuerpo.replace("{{LOGO}}", marca())
        partes.append('<div class="celda" style="left:%dpx">%s</div>' % (col * W, cuerpo))
    return "".join(partes)


def escribir(nombre, ox, vw, vh, esc=1.0):
    css = CSS % dict(VW=vw, VH=vh, CW=CW, CH=CH, OX=ox, W=W, H=H, ESC=esc,
                     alabastro=C["alabastro"], champagne=C["champagne"])
    html = PLANTILLA % dict(css=css, celdas=celdas_html(), patas=ARCO_PATAS)
    ruta = os.path.join(SALIDA, nombre + ".html")
    io.open(ruta, "w", encoding="utf-8").write(html)
    return nombre, ruta, vw, vh


def render(nombre, ruta, w, h):
    png = os.path.join(SALIDA, nombre + ".png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=9000",
                    "--window-size=%d,%d" % (w, h), "--screenshot=" + png,
                    "file://" + ruta], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return png


if __name__ == "__main__":
    if not os.path.isdir(SALIDA):
        os.makedirs(SALIDA)
    trabajos = [escribir("std-%d" % (c + 1), -c * W, W, H) for c, _ in PIEZAS]
    trabajos.append(escribir("savethedate-completo", 0, CW // 3, CH // 3, esc=1.0 / 3.0))
    for nombre, ruta, w, h in trabajos:
        print(nombre, "->", os.path.basename(render(nombre, ruta, w, h)))
