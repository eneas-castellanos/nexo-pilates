# -*- coding: utf-8 -*-
"""Arma reels verticales a partir de cuadros fijos ilustrados.

Linea de contenido en caricatura: personajes propios que NO hablan, un
chiste o una historia por video, rotulo en pantalla y tarjeta de marca al
final. Esto no es animacion de personaje -para eso hace falta credito en
Higgsfield-; el movimiento lo pone la camara.

Cada reel vive en su carpeta, con sus cuadros numerados adentro:

  prueba/cuadros/  01-llega 02-sufre 03-mesa            -> reel-primera-vez
  grupo/cuadros/   01-llegan ... 05-sobremesa           -> reel-sobremesa

Los rotulos y la tarjeta de cierre se arman en HTML con las tipografias de
la marca y se capturan con Chrome, igual que las piezas fijas. El video se
pega con ffmpeg. Sin audio: se le pone en la app al publicar.

Uso: python3 reel.py            (arma todos los guiones de GUIONES)
"""
import io, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

W, H = 1080, 1920          # vertical de reel
FPS = 30
DUR = 2.8                  # segundos por cuadro
CIERRE = 3.0               # segundos de la tarjeta final

C = dict(
    alabastro="#FAF5EF", blush="#E8C1C5", champagne="#F8D1AA",
    miel="#AA794D", ciruela="#3B1C24", onix="#241F20",
)

PUBLIC = os.path.normpath(os.path.join(AQUI, "..", "..", "..", "public"))
LOGO_BLANCO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()


def marca(ancho=380):
    svg = LOGO_BLANCO.split("?>", 1)[-1].strip()
    return '<div class="logo" style="width:%dpx">%s</div>' % (ancho, svg)


CABEZA = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>%s</style></head><body>%s</body></html>"""

# --- rotulo: texto abajo sobre un degradado, fondo transparente -----------
# El texto se queda arriba de los ultimos 300px: ahi Instagram encima su
# propia interfaz (nombre, pie de foto, botones).
CSS_ROTULO = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden;background:transparent}
#velo{position:absolute;left:0;right:0;bottom:0;height:760px;
  background:linear-gradient(180deg,rgba(36,31,32,0) 0%%,rgba(36,31,32,.80) 60%%,
  rgba(36,31,32,.94) 100%%)}
#texto{position:absolute;left:96px;right:96px;bottom:300px;
  font-family:Cormorant;font-weight:600;font-size:%(f)spx;line-height:1.06;
  color:%(alabastro)s;letter-spacing:-1px;text-align:center}
"""

# --- tarjeta de cierre ----------------------------------------------------
CSS_CIERRE = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden}
body{background:%(ciruela)s;color:%(alabastro)s;font-family:Montserrat,sans-serif;
  -webkit-font-smoothing:antialiased;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:54px;padding:0 110px;
  text-align:center}
.logo{line-height:0}
.logo svg{display:block;width:100%%;height:auto}
.display{font-family:Cormorant;font-weight:600;font-size:132px;line-height:1.02;
  letter-spacing:-1px}
.serif{font-family:Cormorant;font-weight:500;font-size:52px;opacity:.82}
.pie{font-family:Montserrat;font-weight:500;font-size:24px;letter-spacing:.14em;
  text-transform:uppercase;opacity:.72;line-height:2}
.regla{width:260px;height:1px;background:currentColor;opacity:.3}
"""

# ------------------------------------------------------------- los guiones
# (carpeta, archivo final, [(cuadro, rotulo, tamano de letra[, foco]), ...])
# El foco es opcional: (x, y) de 0 a 1, el punto al que se acerca la camara.
GUIONES = [
    ("prueba", "reel-primera-vez.mp4", [
        ("01-llega", "Qué tan difícil<br>puede ser.", 104),
        ("02-sufre", "Minuto cuatro.", 112),
        ("03-mesa", "Y luego, la mesa.", 104),
    ]),
    ("grupo", "reel-sobremesa.mp4", [
        ("01-llegan", "A las once<br>en punto.", 108),
        ("02-preparan", "Primero, el cuerpo.", 100),
        ("03-clase", "Cincuenta minutos.", 100),
        ("04-cata", "Después, la mesa.", 104),
        ("05-sobremesa", "Aquí nadie<br>se va corriendo.", 96),
    ]),
    ("pareja", "reel-aroma.mp4", [
        ("01-calle", "Iban pasando.", 116),
        # La camara se va sobre el letrero, o el logotipo no se alcanza a leer.
        ("02-entrada", "Algo olía<br>demasiado bien.", 100, (0.20, 0.36)),
        ("03-adentro", "¿Y esas camas?", 108),
        ("04-clase", "Se quedaron a la clase<br>de Pilates Reformer.", 92),
        ("05-cafe", "Llegaron dos<br>y el grupo creció<br>a ocho amigos.", 92),
    ]),
]


def capturar(ruta_html, png, transparente):
    cmd = [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
           "--force-device-scale-factor=1", "--virtual-time-budget=15000",
           "--run-all-compositor-stages-before-draw", "--force-color-profile=srgb",
           "--window-size=%d,%d" % (W, H), "--screenshot=" + png,
           "file://" + ruta_html]
    if transparente:
        cmd.insert(2, "--default-background-color=00000000")
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL)


def armar_capas(trabajo, rotulos):
    for paso in rotulos:
        nombre, texto, f = paso[0], paso[1], paso[2]
        css = CSS_ROTULO % dict(W=W, H=H, f=f, alabastro=C["alabastro"])
        html = CABEZA % (css, '<div id="velo"></div><div id="texto">%s</div>' % texto)
        ruta = os.path.join(trabajo, "rotulo-%s.html" % nombre)
        io.open(ruta, "w", encoding="utf-8").write(html)
        capturar(ruta, os.path.join(trabajo, "rotulo-%s.png" % nombre), True)

    cuerpo = """
      %s
      <div>
        <div class="display">05 de<br>diciembre</div>
        <div class="serif" style="margin-top:24px">Sábado · 11:00 am</div>
      </div>
      <div class="regla"></div>
      <div class="pie">Nexo Café · Sobremesa 01<br>
        Reserva por WhatsApp · 56 3275 0477<br>
        Insurgentes Sur 1391 · Mixcoac</div>""" % marca()
    css = CSS_CIERRE % dict(W=W, H=H, ciruela=C["ciruela"], alabastro=C["alabastro"])
    ruta = os.path.join(trabajo, "cierre.html")
    io.open(ruta, "w", encoding="utf-8").write(CABEZA % (css, cuerpo))
    capturar(ruta, os.path.join(trabajo, "cierre.png"), False)


def toma(cuadro, rotulo, salida, acerca, foco=None):
    """Un cuadro con zoom lento (el movimiento que no da la animacion).

    `foco` es un punto del cuadro, en coordenadas de 0 a 1, hacia el cual se
    acerca la camara; ese punto se queda quieto en pantalla mientras el resto
    crece a su alrededor. Sirve cuando hay algo que tiene que leerse -el
    logotipo de la fachada- y con el zoom al centro se queda demasiado chico.
    Sin foco, la camara trabaja desde el centro.
    """
    n = int(DUR * FPS)
    # El zoompan trabaja sobre una copia grande para que el paso sea suave.
    z = ("'min(1.0001+0.00060*on,1.11)'" if acerca
         else "'max(1.11-0.00060*on,1.0001)'")
    if foco:
        nx, ny = foco
        x = "'iw*%s*(1-1/zoom)'" % nx
        y = "'ih*%s*(1-1/zoom)'" % ny
    else:
        x, y = "'iw/2-(iw/zoom/2)'", "'ih/2-(ih/zoom/2)'"
    filtro = (
        "[0:v]scale=2160:3840:force_original_aspect_ratio=increase,"
        "crop=2160:3840,"
        "zoompan=z=%s:d=%d:x=%s:y=%s:"
        "s=%dx%d:fps=%d[v];"
        "[v][1:v]overlay=0:0,format=yuv420p[out]" % (z, n, x, y, W, H, FPS)
    )
    subprocess.run(["ffmpeg", "-y", "-loop", "1", "-i", cuadro,
                    "-loop", "1", "-i", rotulo,
                    "-filter_complex", filtro, "-map", "[out]",
                    "-t", str(DUR), "-r", str(FPS), "-c:v", "libx264",
                    "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    salida], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def toma_clip(mp4, rotulo, salida):
    """Una toma a partir de un clip animado de Flow.

    Flow entrega 720x1280 a 24 fps y ocho segundos. Se usan solo los
    primeros DUR: despues la camara se va de mas, los personajes se
    recomponen y el vapor de las tazas se vuelve garabato. El metraje
    sobrante no cuesta nada -Veo cobra igual 4, 6 u 8 segundos- y sirve
    de margen para elegir tramo.
    """
    filtro = (
        "[0:v]trim=0:%s,setpts=PTS-STARTPTS,"
        "scale=%d:%d:flags=lanczos,fps=%d[v];"
        "[v][1:v]overlay=0:0,format=yuv420p[out]" % (DUR, W, H, FPS)
    )
    subprocess.run(["ffmpeg", "-y", "-i", mp4, "-loop", "1", "-i", rotulo,
                    "-filter_complex", filtro, "-map", "[out]", "-an",
                    "-t", str(DUR), "-r", str(FPS), "-c:v", "libx264",
                    "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    salida], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def tarjeta(png, salida, dur):
    subprocess.run(["ffmpeg", "-y", "-loop", "1", "-i", png,
                    "-vf", "scale=%d:%d,format=yuv420p" % (W, H),
                    "-t", str(dur), "-r", str(FPS), "-c:v", "libx264",
                    "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    salida], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def construir(carpeta, final, rotulos):
    base = os.path.join(AQUI, carpeta)
    cuadros, trabajo = os.path.join(base, "cuadros"), os.path.join(base, "trabajo")
    if not os.path.isdir(trabajo):
        os.makedirs(trabajo)

    armar_capas(trabajo, rotulos)

    clips = os.path.join(base, "clips")
    tomas = []
    for i, paso in enumerate(rotulos):
        nombre = paso[0]
        foco = paso[3] if len(paso) > 3 else None
        mp4 = os.path.join(trabajo, "toma-%s.mp4" % nombre)
        rotulo = os.path.join(trabajo, "rotulo-%s.png" % nombre)
        animado = os.path.join(clips, "%s.mp4" % nombre)
        if os.path.isfile(animado):
            toma_clip(animado, rotulo, mp4)
            print("  toma", nombre, "lista (animada)")
        else:
            # Sin clip de Flow: cuadro fijo con zoom lento. El zoom alterna
            # -acercar, alejar- para que el reel no se sienta plano.
            toma(os.path.join(cuadros, "%s.jpg" % nombre), rotulo, mp4,
                 acerca=(i % 2 == 0), foco=foco)
            print("  toma", nombre, "lista (fija)")
        tomas.append(mp4)

    fin = os.path.join(trabajo, "toma-cierre.mp4")
    tarjeta(os.path.join(trabajo, "cierre.png"), fin, CIERRE)
    tomas.append(fin)

    lista = os.path.join(trabajo, "lista.txt")
    io.open(lista, "w", encoding="utf-8").write(
        "".join("file '%s'\n" % t for t in tomas))
    salida = os.path.join(base, final)
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lista,
                    "-c", "copy", salida], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return salida


if __name__ == "__main__":
    for carpeta, final, rotulos in GUIONES:
        if not os.path.isdir(os.path.join(AQUI, carpeta, "cuadros")):
            print(carpeta, "-> sin cuadros, se salta")
            continue
        print(carpeta)
        print("listo ->", os.path.basename(construir(carpeta, final, rotulos)))
