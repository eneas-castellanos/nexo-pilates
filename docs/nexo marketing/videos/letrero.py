# -*- coding: utf-8 -*-
"""Pone el logotipo real sobre el letrero de la fachada, en perspectiva.

El modelo escribe pesimo, asi que el letrero se genera vacio y aqui se le
encima el SVG de la marca. No basta girarlo: el letrero es un plano visto
de lado y el logotipo tiene que converger igual. Por eso:

  1. medir.py saca las cuatro esquinas de la cara del letrero
  2. aqui se calcula la homografia que lleva el rectangulo del logotipo a
     un recuadro dentro de esa cara
  3. se aplica como matrix3d de CSS y se captura con Chrome

Uso: python3 letrero.py            (usa los margenes de abajo)
     python3 letrero.py 0.12 0.30 0.88 0.70
"""
import io, os, subprocess, sys

import medir

AQUI = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.normpath(os.path.join(AQUI, "..", "..", "..", "public"))
BASE = os.path.join(AQUI, "pareja", "base", "02-entrada-sinlogo.jpg")
SALIDA = os.path.join(AQUI, "pareja", "cuadros", "02-entrada.jpg")
TRABAJO = os.path.join(AQUI, "pareja", "trabajo")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 1536, 2752

LOGO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()
LOGO = LOGO.split("?>", 1)[-1].strip()
PROP = 600.0 / 214.0            # proporcion del logotipo

# Recuadro del logotipo dentro de la cara del letrero, en coordenadas de la
# cara (0 a 1): izquierda, arriba, derecha, abajo. Se escala alrededor del
# centro para no deformar: el ancho y el alto crecen en la misma proporcion.
# Ocupa casi toda la cara, porque en pantalla de celular el letrero es chico.
CAJA = (0.03, 0.23, 0.97, 0.77)


def resolver(orig, dest):
    """Homografia de 4 puntos a 4 puntos. Devuelve (a,b,c,d,e,f,g,h)."""
    A, B = [], []
    for (x, y), (X, Y) in zip(orig, dest):
        A.append([x, y, 1, 0, 0, 0, -x * X, -y * X]); B.append(X)
        A.append([0, 0, 0, x, y, 1, -x * Y, -y * Y]); B.append(Y)
    n = 8
    for i in range(n):                       # Gauss con pivoteo
        p = max(range(i, n), key=lambda k: abs(A[k][i]))
        A[i], A[p] = A[p], A[i]; B[i], B[p] = B[p], B[i]
        for k in range(i + 1, n):
            f = A[k][i] / A[i][i]
            for j in range(i, n):
                A[k][j] -= f * A[i][j]
            B[k] -= f * B[i]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (B[i] - sum(A[i][j] * x[j] for j in range(i + 1, n))) / A[i][i]
    return x


def punto(h, u, v):
    a, b, c, d, e, f, g, i = h
    w = g * u + i * v + 1.0
    return ((a * u + b * v + c) / w, (d * u + e * v + f) / w)


PLANTILLA = """<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden}
#foto{position:absolute;inset:0;background:url('%(foto)s') center/cover}
#logo{position:absolute;left:0;top:0;width:%(w)spx;height:%(h)spx;
  transform-origin:0 0;transform:matrix3d(%(m)s);opacity:.94}
#logo svg{display:block;width:100%%;height:100%%}
</style></head><body>
<div id="foto"></div><div id="logo">%(logo)s</div></body></html>"""


def region(foto):
    """La franja donde vive el letrero, en crudo, para medirla."""
    if not os.path.isdir(TRABAJO):
        os.makedirs(TRABAJO)
    raw = os.path.join(TRABAJO, "region.raw")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", foto,
                    "-vf", "crop=900:650:0:700", "-pix_fmt", "rgb24",
                    "-f", "rawvideo", raw], check=True)
    return raw


def componer(foto, salida, caja=CAJA):
    _, e = medir.medir(region(foto))
    cara = resolver([(0, 0), (1, 0), (1, 1), (0, 1)],
                    [e["TL"], e["TR"], e["BR"], e["BL"]])
    u0, v0, u1, v1 = caja
    dest = [punto(cara, u0, v0), punto(cara, u1, v0),
            punto(cara, u1, v1), punto(cara, u0, v1)]

    # el rectangulo del logotipo conserva su proporcion
    anchos = [abs(dest[1][0] - dest[0][0]), abs(dest[2][0] - dest[3][0])]
    w = max(anchos); h = w / PROP
    hom = resolver([(0, 0), (w, 0), (w, h), (0, h)], dest)
    a, b, c, d, f, g, i, j = hom
    m = ",".join("%.6f" % v for v in
                 (a, d, 0, i, b, f, 0, j, 0, 0, 1, 0, c, g, 0, 1))

    html = PLANTILLA % dict(W=W, H=H, foto=foto, logo=LOGO, w=w, h=h, m=m)
    ruta = os.path.join(AQUI, "letrero.html")
    io.open(ruta, "w", encoding="utf-8").write(html)
    png = os.path.join(TRABAJO, "conlogo.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=15000",
                    "--run-all-compositor-stages-before-draw",
                    "--force-color-profile=srgb",
                    "--window-size=%d,%d" % (W, H), "--screenshot=" + png,
                    "file://" + ruta], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", png, "-q:v", "2",
                    salida], check=True)
    return salida, dest


if __name__ == "__main__":
    a = sys.argv[1:]
    caja = tuple(float(v) for v in a) if len(a) == 4 else CAJA
    s, dest = componer(BASE, SALIDA, caja)
    print("esquinas del logotipo:",
          " ".join("(%d,%d)" % (round(p[0]), round(p[1])) for p in dest))
    print(s)
