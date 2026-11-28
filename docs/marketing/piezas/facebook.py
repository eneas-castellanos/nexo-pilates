# -*- coding: utf-8 -*-
"""Versiones para Facebook de Nexo Cafe Sobremesa 01 (5-dic-2026, 11:00).

Facebook no tiene cuadricula de perfil, asi que el mosaico no aplica: alla cada
publicacion se ve sola y de una en una. Por eso aqui cada arte se resuelve en
UNA imagen que se basta sola, con las mismas fotos, la misma paleta y el mismo
logotipo que las piezas de Instagram.

Las tres publicaciones miden lo mismo -1080x1350, el vertical maximo que
admite el feed- para que se suban sin pensar en el tamano:

  fb-savethedate   1080x1350   el save the date, para publicar hoy
  fb-invitacion    1080x1350   la invitacion completa, para publicar despues
  fb-evento        1080x1350   la posada, el angulo de diciembre

Y una pieza que no es publicacion y por eso no mide igual:

  fb-evento-portada 1920x1005  el encabezado del evento de Facebook, que
                               Facebook recorta a banda ancha

Ninguna lleva precio impreso.

La foto de cada pieza tiene que decir que esto es un estudio de pilates. Los
bodegones de cafe solos se leen como cafeteria y pierden la esencia; el cafe
entra por el texto y por las tazas que estan SOBRE una cama de pilates.

Uso: python3 facebook.py
"""
import io, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "facebook")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

C = dict(alabastro="#FAF5EF", blush="#E8C1C5", champagne="#F8D1AA",
         miel="#AA794D", ciruela="#3B1C24", onix="#241F20")

PUBLIC = os.path.normpath(os.path.join(AQUI, "..", "..", "..", "public"))
LOGO_BLANCO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()


def marca(ancho=360):
    svg = LOGO_BLANCO.split("?>", 1)[-1].strip()
    return '<div class="logo" style="width:%dpx">%s</div>' % (ancho, svg)


def arco_luz(w, h, x0, x1, base, radio, op=".26", desenfoque=34):
    """La luz calida de un arco del estudio, detras del texto."""
    return """
<svg class="arcoluz" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
  <defs>
    <linearGradient id="g{x0}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{ch}" stop-opacity="{op}"/>
      <stop offset="100%" stop-color="{ch}" stop-opacity="0"/>
    </linearGradient>
    <filter id="f{x0}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="{des}"/>
    </filter>
  </defs>
  <path d="M {x0} {hh} L {x0} {base} A {r} {r} 0 0 1 {x1} {base} L {x1} {hh} Z"
        fill="url(#g{x0})" filter="url(#f{x0})"/>
</svg>""".format(w=w, h=h, hh=h + 30, x0=x0, x1=x1, base=base, r=radio,
                 ch=C["champagne"], op=op, des=desenfoque)


CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden}
body{position:relative;font-family:Montserrat,sans-serif;-webkit-font-smoothing:antialiased;
  background:%(bg)s}
#foto{position:absolute;inset:0;background-size:cover;background-position:center}
.arcoluz{position:absolute;left:0;top:0;pointer-events:none}
#capa{position:relative;width:100%%;height:100%%;padding:%(PAD)spx;color:%(fg)s;
  display:flex;flex-direction:column;justify-content:space-between}
.logo{line-height:0}
.logo svg{display:block;width:100%%;height:auto}
.display{font-family:Cormorant;font-weight:600;line-height:1.02;letter-spacing:-1px}
.serif{font-family:Cormorant;font-weight:500;line-height:1.08}
.etq{font-family:Montserrat;font-weight:500;font-size:23px;letter-spacing:.26em;
  text-transform:uppercase;opacity:.62}
.pie{font-family:Montserrat;font-weight:500;font-size:21px;letter-spacing:.14em;
  text-transform:uppercase;opacity:.66}
.regla{height:1px;background:currentColor;opacity:.26}
.centro{align-items:center;text-align:center}
/* La portada del evento tiene dos zonas prohibidas, no una:
   - abajo, Facebook encima el titulo del evento, la fecha y los botones;
     por eso se reservan 320px y nada del arte entra ahi.
   - a los lados, el celular recorta; por eso el texto no se acerca al borde
     ni pasa de la mitad del ancho. */
#capa.evento{padding:88px 230px 310px}
/* El titulo va tan intenso como el logotipo: el mismo blanco puro del SVG y
   el peso mas alto de Cormorant. La Cormorant es una serif de trazo fino, y
   a 600 en alabastro se ve apagada junto a un logotipo macizo. */
#capa.evento .display{font-weight:700;color:#FFFFFF}
#capa.evento>div{max-width:1180px}
/* Un respiro extra: la franja de abajo es una estimacion, no una medida
   oficial, asi que el ultimo bloque no se recarga en su borde. */
#capa.evento>div:last-child{margin-bottom:44px}
/* La portada no repite la direccion: el evento de Facebook ya la lleva como
   campo propio, debajo del encabezado. */
"""

PLANTILLA = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>%(css)s</style></head>
<body>%(foto)s%(arco)s<div id="capa"%(clase)s>%(cuerpo)s</div></body></html>"""


def pieza(nombre, cuerpo, w, h, pad, archivo=None, velo="", arco="",
          bg=None, fg=None, clase=""):
    css = CSS % dict(W=w, H=h, PAD=pad, bg=bg or C["ciruela"], fg=fg or C["alabastro"])
    foto = ('<div id="foto" style="background-image:%s url(\'../fotos/%s\')"></div>'
            % (velo, archivo)) if archivo else ""
    clase = (' class="%s"' % clase) if clase else ""
    html = PLANTILLA % dict(css=css, foto=foto, arco=arco, cuerpo=cuerpo,
                            clase=clase)
    ruta = os.path.join(SALIDA, nombre + ".html")
    io.open(ruta, "w", encoding="utf-8").write(html)
    return nombre, ruta, w, h


# El texto se lee sobre el lado oscuro y la foto respira del otro.
VELO_VERT = ("linear-gradient(180deg,rgba(36,31,32,.34) 0%,rgba(36,31,32,0) 26%,"
             "rgba(36,31,32,.58) 100%),"
             "linear-gradient(96deg,rgba(36,31,32,.93) 0%,rgba(36,31,32,.80) 46%,"
             "rgba(36,31,32,.26) 100%),")
VELO_HORZ = ("linear-gradient(90deg,rgba(36,31,32,.94) 0%,rgba(36,31,32,.80) 42%,"
             "rgba(36,31,32,.34) 72%,rgba(36,31,32,.22) 100%),")
# La portada concentra el texto en la mitad de arriba, asi que el oscurecido
# tambien: abajo se deja respirar la foto, que ahi va tapada de todos modos.
# El titulo es blanco puro de trazo fino: necesita campo oscuro abajo de el,
# o la foto se le mete entre las astas y se despinta.
VELO_PORTADA = ("linear-gradient(180deg,rgba(36,31,32,.56) 0%,"
                "rgba(36,31,32,.34) 62%,rgba(36,31,32,0) 100%),"
                "linear-gradient(90deg,rgba(36,31,32,.95) 0%,"
                "rgba(36,31,32,.86) 50%,rgba(36,31,32,.42) 78%,"
                "rgba(36,31,32,.24) 100%),")


def construir():
    piezas = []

    # ------------------------------------------------ save the date (hoy)
    piezas.append(pieza("fb-savethedate", """
      %(LOGO)s
      <div>
        <div class="etq">Save the date</div>
        <div class="display" style="font-size:150px;margin-top:24px">05 de<br>diciembre</div>
        <div class="serif" style="font-size:58px;margin-top:22px;opacity:.82">Sábado · 11:00 am</div>
        <div class="serif" style="font-size:44px;margin-top:28px;opacity:.76;line-height:1.3">
          Una experiencia sensorial:<br>Pilates Reformer y cata de café<br>de especialidad.</div>
      </div>
      <div>
        <div class="regla"></div>
        <div class="pie" style="margin-top:24px">Reservas · WhatsApp 56 3275 0477</div>
        <div class="pie" style="margin-top:9px;opacity:.78">Diez lugares · Precio preferencial por apertura</div>
        <div class="pie" style="margin-top:9px;opacity:.52">Av. Insurgentes Sur 1391, piso 1, local 104 · Mixcoac</div>
      </div>""" % dict(LOGO=marca()),
        1080, 1350, 88, archivo="navidad-reformer.jpg", velo=VELO_VERT,
        arco=arco_luz(1080, 1350, 110, 970, 660, 430)))

    # ------------------------------------------- la invitación (después)
    piezas.append(pieza("fb-invitacion", """
      %(LOGO)s
      <div>
        <div class="display" style="font-size:132px">Una clase.<br>Y después,<br>la mesa.</div>
        <div class="serif" style="font-size:52px;margin-top:26px;opacity:.74">Nexo Café · Sobremesa 01</div>
        <div class="serif" style="font-size:44px;margin-top:34px;opacity:.9">
          Sábado 5 de diciembre · 11:00 am</div>
        <div class="serif" style="font-size:38px;margin-top:14px;opacity:.7;line-height:1.34">
          Experiencia sensorial: cincuenta minutos de Reformer<br>
          y cata de café de especialidad. Cuatro cafés,<br>
          cuatro métodos, cero azúcar.</div>
      </div>
      <div>
        <div class="regla"></div>
        <div class="pie" style="margin-top:24px">Reservas · WhatsApp 56 3275 0477</div>
        <div class="pie" style="margin-top:9px;opacity:.78">Diez lugares · Precio preferencial por apertura</div>
        <div class="pie" style="margin-top:9px;opacity:.52">Av. Insurgentes Sur 1391, piso 1, local 104 · Mixcoac</div>
      </div>""" % dict(LOGO=marca()),
        1080, 1350, 88, archivo="union-taza-reformer.jpg", velo=VELO_VERT,
        arco=arco_luz(1080, 1350, 110, 970, 640, 430, op=".22")))

    # ------------------------------------- el evento, en 1080x1350 (publicar)
    # Las tres publicaciones miden lo mismo: se suben sin pensar en el tamano.
    piezas.append(pieza("fb-evento", """
      %(LOGO)s
      <div>
        <div class="etq">Sábado 5 de diciembre · 11:00 am</div>
        <div class="display" style="font-size:132px;margin-top:24px">La posada<br>empieza<br>moviéndose.</div>
        <div class="serif" style="font-size:44px;margin-top:28px;opacity:.78;line-height:1.3">
          Cincuenta minutos de Reformer y,<br>después, cuatro cafés con cuatro<br>métodos. Los dos últimos<br>saben a ponche.</div>
      </div>
      <div>
        <div class="regla"></div>
        <div class="pie" style="margin-top:24px">Reservas · WhatsApp 56 3275 0477</div>
        <div class="pie" style="margin-top:9px;opacity:.78">Diez lugares · Precio preferencial por apertura</div>
        <div class="pie" style="margin-top:9px;opacity:.52">Av. Insurgentes Sur 1391, piso 1, local 104 · Mixcoac</div>
      </div>""" % dict(LOGO=marca()),
        1080, 1350, 88, archivo="pilates-sala.jpg", velo=VELO_VERT,
        arco=arco_luz(1080, 1350, 110, 970, 650, 430, op=".20")))

    # ------------------- portada del evento de Facebook (1920x1005, aparte)
    # Esta NO es una publicacion: es el encabezado del evento, y Facebook lo
    # recorta a banda ancha. Si se sube ahi una de 1080x1350 se come el
    # logotipo y el telefono. Por eso conserva su proporcion.
    # Ademas recorta los lados en el celular: el texto va al centro.
    piezas.append(pieza("fb-evento-portada", """
      %(LOGO)s
      <div>
        <div class="etq">Sábado 5 de diciembre · 11:00 am</div>
        <div class="display" style="font-size:88px;margin-top:18px">Una clase. Y después,<br>un cafecito de especialidad.</div>
        <div class="serif" style="font-size:36px;margin-top:20px;opacity:.78;line-height:1.3">
          Cincuenta minutos de Reformer y, después,<br>cuatro cafés con cuatro métodos.</div>
      </div>
      <div>
        <div class="pie">Reservas · WhatsApp 56 3275 0477 · Diez lugares</div>
      </div>""" % dict(LOGO=marca(270)),
        1920, 1005, 88, archivo="pilates-clase.jpg", velo=VELO_PORTADA,
        arco=arco_luz(1920, 1005, 250, 1030, 520, 390, op=".20"), clase="evento"))

    return piezas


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
    for nombre, ruta, w, h in construir():
        print(nombre, "->", os.path.basename(render(nombre, ruta, w, h)), "%dx%d" % (w, h))
