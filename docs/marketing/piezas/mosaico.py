# -*- coding: utf-8 -*-
"""Invitacion 3x3 a Nexo Cafe Sobremesa 01 (5-dic-2026, 11:00).

Una sola imagen de 3240x4050 cortada en nueve piezas de 1080x1350. Se publica
en dos tiempos:

  filas 1 y 2  (piezas 1 a 6)  la informacion del evento, despues
  fila 3       (piezas 7 a 9)  el save the date, hoy

Como Instagram acomoda lo mas nuevo arriba, al publicar primero el save the date
este queda hasta abajo y la informacion se le va acomodando encima, hasta que
las nueve cierran como una sola pieza. Un arco gigante -la firma del estudio-
las cruza y hace de rompecabezas.

Ninguna pieza lleva precio impreso. Uso: python3 mosaico.py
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
LOGO_BLANCO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()


def marca(ancho=360):
    svg = LOGO_BLANCO.split("?>", 1)[-1].strip()
    return '<div class="logo" style="width:%dpx">%s</div>' % (ancho, svg)


# ---------------------------------------------------------------- el arco
# Verticales en x=300 y x=2940, arranque en y=1580, radio 1320, cuspide en
# y=260. Calculado para pasar por los huecos: en la columna de en medio entra
# a y=358, arriba del texto, y en las laterales corre por las fotos.
_D = "M 300 4060 L 300 1580 A 1320 1320 0 0 1 2940 1580 L 2940 4060"
ARCO = """
<svg class="arco" viewBox="0 0 {CW} {CH}" width="{CW}" height="{CH}">
  <path d="{d}" fill="none" stroke="{champagne}" stroke-width="26" opacity=".11"/>
  <path d="{d}" fill="none" stroke="{champagne}" stroke-width="9" opacity=".78"/>
</svg>""".format(CW=CW, CH=CH, champagne=C["champagne"], d=_D)


def arco_luz(x0, x1, base, radio, op=".26"):
    """La luz calida de un arco del estudio, detras del texto de una pieza."""
    return """
  <svg class="arcoluz" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
    <defs>
      <linearGradient id="g{x0}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="{ch}" stop-opacity="{op}"/>
        <stop offset="100%" stop-color="{ch}" stop-opacity="0"/>
      </linearGradient>
      <filter id="f{x0}" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="34"/>
      </filter>
    </defs>
    <path d="M {x0} {hh} L {x0} {base} A {r} {r} 0 0 1 {x1} {base} L {x1} {hh} Z"
          fill="url(#g{x0})" filter="url(#f{x0})"/>
  </svg>""".format(W=W, H=H, hh=H + 30, x0=x0, x1=x1, base=base, r=radio,
                   ch=C["champagne"], op=op)


def foto(archivo, linea, abajo=".80"):
    """Pieza de foto con una linea abajo. Las seis lineas se leen de corrido."""
    return ('<div class="foto" style="background-image:'
            "linear-gradient(180deg,rgba(36,31,32,.10) 36%%,rgba(36,31,32,%s)),"
            "url('../fotos/%s')\">"
            '<div class="linea">%s</div></div>') % (abajo, archivo, linea)


def bloque(fondo, tinta, cuerpo, luz=""):
    return ('<div class="bloque" style="background:%s;color:%s">%s'
            '<div class="capa">%s</div></div>') % (fondo, tinta, luz, cuerpo)


# ------------------------------------------------------------- las piezas
# (fila, columna, html). Filas 0 y 1 = informacion del evento. Fila 2 = save
# the date. La columna de en medio es la espina: la clase, el cafe, la fecha.
PIEZAS = [
    # --------------------------------------------- fila 1 · la clase
    (0, 0, foto("pilates-clase.jpg", "Primero el cuerpo.", ".72")),

    (0, 1, bloque(C["miel"], C["alabastro"], """
      {{LOGO}}
      <div>
        <div class="etq">Empieza</div>
        <div class="display" style="font-size:168px;margin-top:14px">11:00<span style="font-size:62px;opacity:.72;margin-left:14px">am</span></div>
        <div class="serif" style="font-size:58px;margin-top:12px;opacity:.9">Pilates Reformer</div>
        <div class="cuerpo" style="margin-top:20px">Cincuenta minutos.<br>Diez camas.<br>Todos los niveles,<br>también si nunca<br>te has subido a una.</div>
      </div>
      <div class="pie">Por reserva · Cupo para diez</div>""")),

    (0, 2, foto("union-taza-reformer.jpg", "Aquí se juntan.", ".56")),

    # ---------------------------------------------- fila 2 · el café
    (1, 0, foto("navidad-canela.jpg", "Diciembre ya está en la taza.", ".74")),

    (1, 1, bloque(C["onix"], C["champagne"], """
      <div class="etq">Después de la clase</div>
      <div>
        <div class="display" style="font-size:106px">Cuatro cafés.<br>Cuatro métodos.<br>Cero azúcar.</div>
        <div class="cuerpo" style="margin-top:28px;opacity:.74">Una cata, no un coffee break.<br>Los dos últimos saben a ponche.</div>
      </div>
      <div class="pie">Café de especialidad</div>""")),

    (1, 2, foto("cafe-manos.jpg", "Y nadie se va corriendo.", ".58")),

    # ------------------------------------------ fila 3 · save the date
    (2, 0, foto("pilates-sala.jpg", "La posada empieza moviéndose.", ".78")),

    (2, 1, bloque(C["ciruela"], C["alabastro"], """
      {{LOGO}}
      <div>
        <div class="etq">Save the date</div>
        <div class="display" style="font-size:128px;margin-top:20px">05 de<br>diciembre</div>
        <div class="serif" style="font-size:50px;margin-top:18px;opacity:.78">Sábado · 11:00 am</div>
        <div class="serif" style="font-size:38px;margin-top:24px;opacity:.66;line-height:1.3">
          Una experiencia sensorial:<br>Pilates Reformer y cata<br>de café de especialidad.</div>
      </div>
      <div>
        <div class="regla"></div>
        <div class="pie" style="margin-top:22px">Reservas · WhatsApp 56 3275 0477</div>
        <div class="pie" style="margin-top:9px;opacity:.78">Diez lugares · Precio preferencial por apertura</div>
        <div class="pie" style="margin-top:9px;opacity:.48">Av. Insurgentes Sur 1391 · Mixcoac</div>
      </div>""", luz=arco_luz(130, 950, 650, 410))),

    (2, 2, foto("navidad-mesa.jpg", "Y termina en la mesa.", ".84")),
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
.foto{position:relative;width:100%%;height:100%%;background-size:cover;background-position:center}
.linea{position:absolute;left:88px;right:88px;bottom:84px;color:%(champagne)s;
  font-family:Cormorant;font-weight:500;font-size:58px;line-height:1.16}
.bloque{position:relative;width:100%%;height:100%%}
.capa{position:relative;width:100%%;height:100%%;padding:92px;display:flex;
  flex-direction:column;justify-content:space-between}
.arco{position:absolute;left:0;top:0;pointer-events:none}
.arcoluz{position:absolute;left:0;top:0;pointer-events:none}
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
        cuerpo = cuerpo.replace("{{LOGO}}", marca())
        partes.append('<div class="celda" style="left:%dpx;top:%dpx">%s</div>'
                      % (col * W, fila * H, cuerpo))
    return "".join(partes)


def escribir(nombre, ox, oy, vw, vh, esc=1.0):
    css = CSS % dict(VW=vw, VH=vh, CW=CW, CH=CH, OX=ox, OY=oy, W=W, H=H,
                     ESC=esc, alabastro=C["alabastro"], champagne=C["champagne"])
    html = PLANTILLA % dict(css=css, celdas=celdas_html(), arco=ARCO)
    ruta = os.path.join(SALIDA, nombre + ".html")
    io.open(ruta, "w", encoding="utf-8").write(html)
    return nombre, ruta, vw, vh


def render(nombre, ruta, w, h):
    png = os.path.join(SALIDA, nombre + ".png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=15000",
                    "--run-all-compositor-stages-before-draw",
                    "--force-color-profile=srgb",
                    "--window-size=%d,%d" % (w, h), "--screenshot=" + png,
                    "file://" + ruta], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return png


if __name__ == "__main__":
    if not os.path.isdir(SALIDA):
        os.makedirs(SALIDA)

    trabajos = []
    # El numero es el orden de LECTURA (1 arriba-izquierda ... 9 abajo-derecha).
    # El orden de PUBLICACION es otro y esta en LEEME.md.
    for fila in range(3):
        for col in range(3):
            n = fila * 3 + col + 1
            trabajos.append(escribir("pieza-%d" % n, -col * W, -fila * H, W, H))
    trabajos.append(escribir("mosaico-completo", 0, 0, W, H, esc=1.0 / 3.0))

    for nombre, ruta, w, h in trabajos:
        print(nombre, "->", os.path.basename(render(nombre, ruta, w, h)))
