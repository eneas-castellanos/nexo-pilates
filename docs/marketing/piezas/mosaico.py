# -*- coding: utf-8 -*-
"""Mosaico 3x3 de invitacion a Nexo Cafe Sobremesa 01 (5-dic-2026, 11:00).

Una sola composicion de 3240x4050 cortada en nueve piezas de 1080x1350, para que
la cuadricula del perfil de Instagram las lea como una sola imagen. La fila de
arriba es pilates, la de abajo es cafe, y un arco gigante -la firma del estudio-
cruza las piezas y hace de rompecabezas.

Uso: python3 mosaico.py
"""
import io, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "mosaico")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

W, H = 1080, 1350          # cada pieza
CW, CH = W * 3, H * 3      # lienzo completo

C = dict(
    alabastro="#FAF5EF", blush="#E8C1C5", champagne="#F8D1AA",
    miel="#AA794D", ciruela="#3B1C24", onix="#241F20",
)

PUBLIC = os.path.normpath(os.path.join(AQUI, "..", "..", "..", "public"))
LOGO_OSCURO = io.open(os.path.join(PUBLIC, "logo.svg"), encoding="utf-8").read()
LOGO_BLANCO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()


def marca(claro=False, ancho=420):
    svg = (LOGO_BLANCO if claro else LOGO_OSCURO).split("?>", 1)[-1].strip()
    return '<div class="logo" style="width:%dpx">%s</div>' % (ancho, svg)


# ---------------------------------------------------------------- el arco
# Arranca abajo, sube recto y cierra en semicirculo. Cruza siete de las nueve
# piezas; las dos que no toca son las de texto de la columna central.
# Geometria: verticales en x=300 y x=2940, arranque del arco en y=1580,
# radio 1320, cuspide en y=260. Calculada para pasar por los huecos: en la
# columna de en medio entra a y=358, muy arriba del "05", y en la pieza de
# las 11:00 el vertical corre por el margen izquierdo, que por eso es ancho.
_D = "M 300 4060 L 300 1580 A 1320 1320 0 0 1 2940 1580 L 2940 4060"
ARCO = """
<svg class="arco" viewBox="0 0 {CW} {CH}" width="{CW}" height="{CH}">
  <path d="{d}" fill="none" stroke="{champagne}" stroke-width="26" opacity=".11"/>
  <path d="{d}" fill="none" stroke="{champagne}" stroke-width="9" opacity=".78"/>
</svg>""".format(CW=CW, CH=CH, champagne=C["champagne"], d=_D)


def foto(archivo, oscuro=".46"):
    """Una pieza de foto, con un velo para que el arco y el grano se sostengan."""
    return ('<div class="foto" style="background-image:'
            "linear-gradient(180deg,rgba(36,31,32,.30),rgba(36,31,32,%s)),"
            "url('../fotos/%s')\"></div>") % (oscuro, archivo)


# ------------------------------------------------------------- las piezas
# (fila, columna, html). Las dos mitades del evento van entretejidas: cada
# fila y cada columna mezcla pilates y cafe, y en el centro esta la foto que
# los une, la taza sobre la madera de la cama.
PIEZAS = [
    (0, 0, foto("pilates-clase.jpg", ".40")),

    (0, 1, """<div class="bloque" style="background:%(ciruela)s;color:%(alabastro)s">
      <div class="etq">Sábado</div>
      <div>
        <div class="num" style="font-size:380px">05</div>
        <div class="serif" style="font-size:96px;margin-top:92px;opacity:.82">diciembre</div>
      </div>
      <div class="pie">2026</div>
    </div>""" % C),

    (0, 2, foto("navidad-canela.jpg", ".30")),

    (1, 0, """<div class="bloque" style="background:%(miel)s;color:%(alabastro)s;padding-left:430px">
      <div class="etq">Empieza</div>
      <div>
        <div class="display" style="font-size:176px">11:00</div>
        <div class="serif" style="font-size:62px;margin-top:16px;opacity:.9">Pilates Reformer</div>
        <div class="cuerpo" style="margin-top:22px;font-size:27px">Cincuenta minutos.<br>Diez camas.<br>Todos los niveles,<br>también si nunca<br>te has subido a una.</div>
      </div>
      <div class="pie">Por reserva · Cupo para diez</div>
    </div>""" % C),

    # El centro: el mensaje que amarra las dos mitades.
    (1, 1, """<div class="bloque hero" style="background:%(alabastro)s;color:%(ciruela)s">
      {{LOGO_OSCURO}}
      <div>
        <div class="display" style="font-size:118px">Una clase.<br>Y después,<br>la mesa.</div>
        <div class="serif" style="font-size:52px;margin-top:24px;opacity:.66">Nexo Café · Sobremesa 01</div>
        <div class="serif" style="font-size:38px;margin-top:22px;opacity:.6;line-height:1.3">
          Experiencia sensorial de Pilates<br>Reformer y cata de café<br>de especialidad.</div>
      </div>
      <div>
        <div class="regla"></div>
        <div class="pie" style="margin-top:24px">Reservas · WhatsApp 56 3275 0477</div>
        <div class="pie" style="margin-top:9px;opacity:.72">Precio preferencial de apertura</div>
        <div class="pie" style="margin-top:9px;opacity:.42">Av. Insurgentes Sur 1391 · Mixcoac</div>
      </div>
    </div>""" % C),

    # La foto que une las dos mitades: la taza sobre la madera de la cama.
    (1, 2, foto("union-taza-reformer.jpg", ".16")),

    (2, 0, foto("cafe-manos.jpg", ".26")),

    (2, 1, """<div class="bloque" style="background:%(onix)s;color:%(champagne)s">
      <div class="etq">Después de la clase</div>
      <div>
        <div class="display" style="font-size:104px">Cuatro cafés.<br>Cuatro métodos.<br>Cero azúcar.</div>
      </div>
      <div class="pie">Los dos últimos saben a ponche</div>
    </div>""" % C),

    (2, 2, foto("pilates-barra.jpg", ".34")),
]

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{overflow:hidden;background:#241F20}
body{width:%(VW)spx;height:%(VH)spx;font-family:Montserrat,sans-serif;
  -webkit-font-smoothing:antialiased}
#marco{position:absolute;left:0;top:0;width:%(VW)spx;height:%(VH)spx;overflow:hidden}
#lienzo{position:absolute;width:%(CW)spx;height:%(CH)spx;left:%(OX)spx;top:%(OY)spx;
  transform:scale(%(ESC)s);transform-origin:0 0;background:%(alabastro)s}
.celda{position:absolute;width:%(W)spx;height:%(H)spx;overflow:hidden}
.foto{width:100%%;height:100%%;background-size:cover;background-position:center}
.bloque{width:100%%;height:100%%;padding:92px;display:flex;flex-direction:column;
  justify-content:space-between}
.hero{padding:88px}
.arco{position:absolute;left:0;top:0;pointer-events:none}
.logo{line-height:0}
.logo svg{display:block;width:100%%;height:auto}
.display{font-family:Cormorant;font-weight:600;line-height:1.02;letter-spacing:-1px}
.serif{font-family:Cormorant;font-weight:500;line-height:1.05}
.num{font-family:Cormorant;font-weight:300;font-size:430px;line-height:.78;letter-spacing:-14px}
.etq{font-family:Montserrat;font-weight:500;font-size:24px;letter-spacing:.26em;
  text-transform:uppercase;opacity:.62}
.cuerpo{font-family:Montserrat;font-weight:400;font-size:30px;line-height:1.56;opacity:.84}
.pie{font-family:Montserrat;font-weight:500;font-size:21px;letter-spacing:.14em;
  text-transform:uppercase;opacity:.58}
.regla{height:1px;background:currentColor;opacity:.26}
"""

PLANTILLA = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>%(css)s</style></head>
<body><div id="marco"><div id="lienzo">%(celdas)s%(arco)s</div></div></body></html>"""


def celdas_html():
    partes = []
    for fila, col, cuerpo in PIEZAS:
        cuerpo = cuerpo.replace("{{LOGO_OSCURO}}", marca(claro=False, ancho=430))
        partes.append('<div class="celda" style="left:%dpx;top:%dpx">%s</div>'
                      % (col * W, fila * H, cuerpo))
    return "".join(partes)


def escribir(nombre, ox, oy, vw, vh, esc=1.0):
    css = CSS % dict(VW=vw, VH=vh, CW=CW, CH=CH, OX=ox, OY=oy, W=W, H=H,
                     ESC=esc, alabastro=C["alabastro"])
    html = PLANTILLA % dict(css=css, celdas=celdas_html(), arco=ARCO)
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

    trabajos = []
    # El orden del nombre es el de LECTURA (1 arriba-izquierda ... 9 abajo-derecha).
    # El orden de PUBLICACION es el inverso; esta en LEEME.md.
    for fila in range(3):
        for col in range(3):
            n = fila * 3 + col + 1
            trabajos.append(escribir("pieza-%d" % n, -col * W, -fila * H, W, H))
    # Vista completa del mosaico, a un tercio.
    trabajos.append(escribir("mosaico-completo", 0, 0, W, H, esc=1.0 / 3.0))

    for nombre, ruta, w, h in trabajos:
        print(nombre, "->", os.path.basename(render(nombre, ruta, w, h)))
