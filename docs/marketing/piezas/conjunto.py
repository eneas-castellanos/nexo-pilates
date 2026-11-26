# -*- coding: utf-8 -*-
"""Vista del conjunto: las doce piezas juntas, como se veran en la cuadricula.

Arriba el mosaico 3x3 (se publica despues) y abajo el save the date 1x3 (se
publica hoy, por eso queda al fondo: Instagram y Facebook acomodan lo mas nuevo
arriba). El arco del mosaico baja por las patas del save the date, asi que los
doce cierran como una sola pieza.

Correr antes mosaico.py y savethedate.py. Uso: python3 conjunto.py
"""
import io, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

ESC = 3                      # una pieza de 1080x1350 se dibuja a 360x450
TW, TH = 1080 // ESC, 1350 // ESC
W, H = TW * 3, TH * 4

FILAS = [
    ["mosaico/pieza-1.png", "mosaico/pieza-2.png", "mosaico/pieza-3.png"],
    ["mosaico/pieza-4.png", "mosaico/pieza-5.png", "mosaico/pieza-6.png"],
    ["mosaico/pieza-7.png", "mosaico/pieza-8.png", "mosaico/pieza-9.png"],
    ["savethedate/std-1.png", "savethedate/std-2.png", "savethedate/std-3.png"],
]

HTML = """<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden;background:#241F20}
#r{display:grid;grid-template-columns:repeat(3,%(TW)spx);
   grid-template-rows:repeat(4,%(TH)spx);width:%(W)spx;height:%(H)spx}
img{display:block;width:%(TW)spx;height:%(TH)spx}
</style></head><body><div id="r">%(imgs)s</div></body></html>"""

if __name__ == "__main__":
    for fila in FILAS:
        for rel in fila:
            if not os.path.exists(os.path.join(AQUI, rel)):
                raise SystemExit("Falta %s: corre antes mosaico.py y savethedate.py" % rel)

    imgs = "".join('<img src="%s">' % rel for fila in FILAS for rel in fila)
    ruta = os.path.join(AQUI, "conjunto.html")
    io.open(ruta, "w", encoding="utf-8").write(
        HTML % dict(W=W, H=H, TW=TW, TH=TH, imgs=imgs))

    png = os.path.join(AQUI, "conjunto.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=8000",
                    "--window-size=%d,%d" % (W, H), "--screenshot=" + png,
                    "file://" + ruta], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("conjunto.png", "%dx%d" % (W, H))
