# -*- coding: utf-8 -*-
"""Invitacion de WhatsApp a Nexo Cafe Sobremesa 01 (5-dic-2026, 11:00).

WhatsApp no es Instagram ni Facebook: la pieza se ve CHICA, dentro de un
hilo de chat, y sobre todo SE REENVIA. Quien la recibe de segunda mano ya
no tiene el texto que la acompanaba, asi que la imagen tiene que bastarse
sola: que es, cuando, donde y a que numero se reserva, todo impreso.

Por eso esta invitacion no repite el save the date de Facebook. Trae el
programa de la manana en dos momentos -primero el cuerpo, despues la
mesa-, que es lo que uno quiere ver cuando le llega algo al chat y
pregunta "de que se trata".

  wa-invitacion   1080x1350   la que se manda en el chat (la principal)
  wa-estado       1080x1920   la misma, vertical, para estado de WhatsApp

Reusa la marca y la luz de arco de facebook.py para que sea la misma
campana. Ninguna lleva precio impreso. Uso: python3 whatsapp.py
"""
import io, os, subprocess

import facebook as F

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "whatsapp")
CHROME = F.CHROME
C = F.C

# La taza humeando sobre el riel del reformer: la unica foto que dice
# pilates y cafe en el mismo cuadro, que es lo que necesita una pieza
# que va a viajar sola por los chats.
FOTO = "union-taza-reformer.jpg"

# El velo del lado oscuro, mas cerrado que en Facebook: la pieza se ve a
# tamano de pulgar y el texto tiene que ganarle a la foto.
VELO = ("linear-gradient(180deg,rgba(36,31,32,.30) 0%,rgba(36,31,32,.04) 26%,"
        "rgba(36,31,32,.66) 100%),"
        "linear-gradient(100deg,rgba(36,31,32,.90) 0%,rgba(36,31,32,.68) 44%,"
        "rgba(36,31,32,.16) 100%)")

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden}
body{position:relative;font-family:Montserrat,sans-serif;background:%(ciruela)s;
  -webkit-font-smoothing:antialiased}
#foto{position:absolute;inset:0;background:%(onix)s center/cover url('../fotos/%(FOTO)s')}
#velo{position:absolute;inset:0;background:%(VELO)s}
.arcoluz{position:absolute;left:0;top:0;pointer-events:none}
#capa{position:relative;width:100%%;height:100%%;color:%(alabastro)s;display:flex;
  flex-direction:column;justify-content:space-between;
  padding:%(TOPE)spx %(LADO)spx %(PIE)spx}
.logo{line-height:0}
.logo svg{display:block;width:100%%;height:auto}
.display{font-family:Cormorant;font-weight:600;line-height:1;letter-spacing:-1px}
.serif{font-family:Cormorant;font-weight:500;line-height:1.08}
.etq{font-family:Montserrat;font-weight:500;letter-spacing:.26em;
  text-transform:uppercase;opacity:.6}
.pie{font-family:Montserrat;font-weight:500;letter-spacing:.14em;
  text-transform:uppercase;opacity:.66}
.regla{height:1px;background:currentColor;opacity:.24}
/* el programa de la manana, en dos momentos */
.paso{display:flex;gap:%(GAP)spx;align-items:baseline}
.cuando{font-family:Montserrat;font-weight:600;letter-spacing:.2em;
  text-transform:uppercase;color:%(champagne)s;opacity:.9;
  width:%(COL)spx;flex:none}
.que{font-family:Cormorant;font-weight:500;line-height:1.04}
.detalle{font-family:Montserrat;font-weight:400;opacity:.78}
"""

PLANTILLA = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>%(css)s</style></head>
<body><div id="foto"></div><div id="velo"></div>
%(arco)s<div id="capa">%(cuerpo)s</div></body></html>"""


def paso(cuando, que, detalle, t):
    """Un momento de la manana: cuando, que es y el detalle que lo vende."""
    return ("""
      <div class="paso">
        <div class="cuando" style="font-size:%(fc)spx">%(cuando)s</div>
        <div>
          <div class="que" style="font-size:%(fq)spx">%(que)s</div>
          <div class="detalle" style="font-size:%(fd)spx;margin-top:%(sep)spx;
            line-height:1.5">%(detalle)s</div>
        </div>
      </div>""" % dict(cuando=cuando, que=que, detalle=detalle, **t))


def cuerpo(t):
    """El mismo contenido en los dos formatos; solo cambian los tamanos."""
    return """
      %(LOGO)s
      <div>
        <div class="etq" style="font-size:%(fetq)spx">Te invitamos</div>
        <div class="display" style="font-size:%(ffecha)spx;margin-top:%(s1)spx">05 de<br>diciembre</div>
        <div class="serif" style="font-size:%(fhora)spx;margin-top:%(s2)spx;opacity:.82">Sábado · 11:00 hrs</div>
        <div class="serif" style="font-size:%(fbaja)spx;margin-top:%(s3)spx;opacity:.72;line-height:1.3">
          Nexo Café · Sobremesa 01<br>Una experiencia sensorial.</div>
      </div>
      <div>
        <div class="regla" style="margin-bottom:%(s4)spx"></div>
        %(PASO1)s
        <div style="height:%(s5)spx"></div>
        %(PASO2)s
      </div>
      <div>
        <div class="regla"></div>
        <div class="pie" style="font-size:%(ftel)spx;margin-top:%(s6)spx;opacity:1;
          color:%(champagne)s;font-weight:600">Reserva por WhatsApp · 56 3275 0477</div>
        <div class="pie" style="font-size:%(fpie)spx;margin-top:9px;opacity:.78">Diez lugares · Precio preferencial por apertura</div>
        <div class="pie" style="font-size:%(fpie)spx;margin-top:9px;opacity:.5">Av. Insurgentes Sur 1391, piso 1, local 104 · Mixcoac</div>
      </div>""" % dict(
        LOGO=F.marca(t["flogo"]),
        PASO1=paso("Primero", "El cuerpo.",
                   "Cincuenta minutos de Pilates Reformer.<br>"
                   "Diez camas, todos los niveles. También<br>"
                   "si nunca te has subido a una.", t),
        PASO2=paso("Después", "La mesa.",
                   "Cuatro cafés, cuatro métodos, cero azúcar.<br>"
                   "Los dos últimos saben a ponche.<br>"
                   "Aquí nadie se va corriendo.", t),
        champagne=C["champagne"],
        **t)


# Las dos medidas. El estado lleva mas aire arriba y abajo porque WhatsApp
# le encima su propia interfaz (nombre y barra de respuesta).
FORMATOS = [
    ("wa-invitacion", 1080, 1350, dict(
        TOPE=84, LADO=84, PIE=84, GAP=30, COL=176, flogo=330,
        fetq=21, ffecha=116, fhora=46, fbaja=32, fpie=19, ftel=23, fc=19, fq=46,
        fd=23, sep=10, s1=18, s2=14, s3=22, s4=30, s5=30, s6=22)),
    ("wa-estado", 1080, 1920, dict(
        TOPE=250, LADO=96, PIE=290, GAP=34, COL=196, flogo=360,
        fetq=23, ffecha=140, fhora=54, fbaja=36, fpie=21, ftel=26, fc=21, fq=56,
        fd=26, sep=12, s1=22, s2=18, s3=28, s4=38, s5=40, s6=26)),
]


def construir():
    piezas = []
    for nombre, w, h, t in FORMATOS:
        css = CSS % dict(W=w, H=h, TOPE=t["TOPE"], LADO=t["LADO"], PIE=t["PIE"],
                         GAP=t["GAP"], COL=t["COL"], FOTO=FOTO, VELO=VELO,
                         ciruela=C["ciruela"], onix=C["onix"],
                         alabastro=C["alabastro"], champagne=C["champagne"])
        html = PLANTILLA % dict(
            css=css,
            arco=F.arco_luz(w, h, int(w * .10), int(w * .90),
                            int(h * .46), int(w * .40), op=".20"),
            cuerpo=cuerpo(t))
        ruta = os.path.join(SALIDA, nombre + ".html")
        io.open(ruta, "w", encoding="utf-8").write(html)
        piezas.append((nombre, ruta, w, h))
    return piezas


def render(nombre, ruta, w, h):
    png = os.path.join(SALIDA, nombre + ".png")
    # --run-all-compositor-stages-before-draw: sin esto la captura sale a
    # veces antes de que la foto termine de decodificar y queda un hueco
    # con el color de fondo en una esquina.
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
        print(nombre, "->", os.path.basename(render(nombre, ruta, w, h)),
              "%dx%d" % (w, h))
