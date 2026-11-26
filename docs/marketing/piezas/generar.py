# -*- coding: utf-8 -*-
"""Genera las piezas graficas de Nexo Cafe Sobremesa 01.
Paleta y tipografias del manual IDENTIDAD NEXO. Uso: python3 generar.py"""
import io, os, subprocess, textwrap

AQUI = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

C = dict(
    alabastro="#FAF5EF", blush="#E8C1C5", champagne="#F8D1AA",
    miel="#AA794D", ciruela="#3B1C24", onix="#241F20",
    arena="#F3E6D6", linea="#EDE1D1", champagne_lavado="#F7EADC",
)

# Logotipo oficial recortado del manual IDENTIDAD NEXO (public/logo.svg y logo-blanco.svg).
# Se usa la version blanca sobre los fondos oscuros y la negra sobre los claros.
PUBLIC = os.path.normpath(os.path.join(AQUI, "..", "..", "..", "public"))
LOGO_OSCURO = io.open(os.path.join(PUBLIC, "logo.svg"), encoding="utf-8").read()
LOGO_BLANCO = io.open(os.path.join(PUBLIC, "logo-blanco.svg"), encoding="utf-8").read()
FONDOS_OSCUROS = {C["ciruela"], C["onix"], C["miel"]}


def marca(bg):
    svg = LOGO_BLANCO if bg in FONDOS_OSCUROS else LOGO_OSCURO
    svg = svg.split("?>", 1)[-1].strip()
    return '<div class="logo">%s</div>' % svg


BASE = """<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(W)spx;height:%(H)spx;overflow:hidden}
body{display:flex;flex-direction:column;justify-content:space-between;
  padding:%(PAD)spx;background:%(bg)s;color:%(fg)s;
  font-family:Montserrat,sans-serif;-webkit-font-smoothing:antialiased}
.logo svg{display:block;width:248px;height:auto}
.logo{line-height:0}
.marca{font-family:Montserrat;font-weight:600;font-size:22px;letter-spacing:.42em;text-transform:uppercase;opacity:.75}
.etq{font-family:Montserrat;font-weight:500;font-size:19px;letter-spacing:.24em;text-transform:uppercase;opacity:.6}
.display{font-family:Cormorant;font-weight:600;line-height:1.02;letter-spacing:-.5px}
.serif{font-family:Cormorant;font-weight:500}
.cuerpo{font-family:Montserrat;font-weight:400;font-size:27px;line-height:1.62;opacity:.82}
.regla{height:1px;background:currentColor;opacity:.22}
.pie{display:flex;justify-content:space-between;align-items:flex-end;font-size:19px;letter-spacing:.1em;opacity:.55}
.sello{display:inline-flex;align-items:center;justify-content:center;width:132px;height:132px;
  border:1px solid currentColor;border-radius:50%%;font-family:Cormorant;font-weight:500;
  font-size:26px;line-height:1.15;text-align:center;letter-spacing:.06em;opacity:.8}
.notas{display:flex;flex-wrap:wrap;gap:14px}
.nota{border:1px solid currentColor;border-radius:999px;padding:12px 26px;font-size:22px;
  letter-spacing:.04em;font-weight:400;opacity:.9}
.num{font-family:Cormorant;font-weight:300;line-height:.85;letter-spacing:-4px}
.dato{display:flex;justify-content:space-between;padding:17px 0;border-bottom:1px solid currentColor;
  font-size:21px;letter-spacing:.05em}
.dato span:first-child{opacity:.52;text-transform:uppercase;letter-spacing:.17em;font-size:18px;font-weight:500}
.dato span:last-child{font-weight:500;text-align:right;max-width:62%%}
</style></head><body>%(cuerpo)s</body></html>"""


def pagina(nombre, cuerpo, bg, fg, w=1080, h=1350, pad=96):
    cuerpo = cuerpo.replace("{{LOGO}}", marca(bg))
    html = BASE % dict(W=w, H=h, PAD=pad, bg=bg, fg=fg, cuerpo=cuerpo)
    ruta = os.path.join(AQUI, nombre + ".html")
    io.open(ruta, "w", encoding="utf-8").write(html)
    return nombre, ruta, w, h


def pie(izq, der=""):
    return '<div class="pie"><div>%s</div><div>%s</div></div>' % (izq, der)


paginas = []

# ---------- carrusel de anuncio ----------
paginas.append(pagina("01-portada", """
{{LOGO}}
<div>
  <div class="etq" style="margin-bottom:34px">Edición de diciembre</div>
  <div class="display" style="font-size:168px">Nexo<br>Café</div>
  <div class="serif" style="font-size:58px;margin-top:26px;opacity:.72">Sobremesa 01</div>
</div>
<div class="pie"><div>Pilates &amp; Functional HUB · Mixcoac</div><div>01</div></div>
""", C["ciruela"], C["alabastro"]))

paginas.append(pagina("02-clase-y-mesa", """
{{LOGO}}
<div>
  <div class="display" style="font-size:112px">Una clase<br>de pilates.<br>Y después,<br>la mesa.</div>
</div>
<div class="pie"><div>Sobremesa 01</div><div>02</div></div>
""", C["alabastro"], C["ciruela"]))

paginas.append(pagina("03-cuatro", """
{{LOGO}}
<div>
  <div class="display" style="font-size:122px">Cuatro cafés.<br>Cuatro métodos.<br>Una hora<br>de plática.</div>
  <div class="regla" style="margin:48px 0 34px"></div>
  <div class="cuerpo">V60 Switch · Kalita Wave · Flair 49 · Aeropress</div>
</div>
<div class="pie"><div>Sobremesa 01</div><div>03</div></div>
""", C["champagne_lavado"], C["ciruela"]))

paginas.append(pagina("04-sin-azucar", """
{{LOGO}}
<div>
  <div class="display" style="font-size:150px">En esta<br>mesa no<br>hay azúcar.</div>
  <div class="cuerpo" style="margin-top:46px;max-width:78%">No es una regla de dieta. Es que el azúcar tapa
  la fruta del café, y estos cafés saben a fruta de verdad.</div>
</div>
<div class="pie"><div>Sobremesa 01</div><div>04</div></div>
""", C["ciruela"], C["champagne"]))

paginas.append(pagina("05-diciembre", """
{{LOGO}}
<div>
  <div class="etq" style="margin-bottom:30px">La segunda mitad de la mesa</div>
  <div class="display" style="font-size:126px">Diciembre<br>sabe a esto.</div>
  <div class="notas" style="margin-top:52px">
    <div class="nota">Manzana</div><div class="nota">Canela</div><div class="nota">Caramelo</div>
    <div class="nota">Ciruela negra</div><div class="nota">Pera deshidratada</div><div class="nota">Melaza</div>
  </div>
  <div class="cuerpo" style="margin-top:44px">Sin jarabes, sin saborizantes y sin azúcar. Todo eso viene del grano.</div>
</div>
<div class="pie"><div>Sobremesa 01</div><div>05</div></div>
""", C["blush"], C["ciruela"]))

paginas.append(pagina("06-anfitrion", """
{{LOGO}}
<div>
  <div class="display" style="font-size:118px">No lo da<br>un barista.</div>
  <div class="serif" style="font-size:62px;line-height:1.22;margin-top:34px;opacity:.82">
  Lo da alguien a quien<br>le encanta el café.</div>
  <div class="regla" style="margin:52px 0 34px"></div>
  <div class="cuerpo">Si sabes de café, vente a corregirme.<br>Si no sabes nada, mejor: vas a probar cosas por primera vez.</div>
</div>
<div class="pie"><div>Sobremesa 01</div><div>06</div></div>
""", C["arena"], C["ciruela"]))

paginas.append(pagina("07-cierre", """
{{LOGO}}
<div>
  <div class="display" style="font-size:112px">Sábado 5<br>de diciembre</div>
  <div style="margin-top:56px">
    <div class="dato"><span>Horario</span><span>11:00 a 13:30</span></div>
    <div class="dato"><span>Dónde</span><span>Estudio Nexo · Mixcoac</span></div>
    <div class="dato"><span>Cupo</span><span>10 lugares</span></div>
    <div class="dato"><span>Preventa</span><span>Hasta el domingo 29 de noviembre</span></div>
    <div class="dato"><span>Incluye</span><span>Clase de Reformer y los cuatro cafés</span></div>
  </div>
</div>
<div style="display:flex;justify-content:space-between;align-items:flex-end">
  <div><div class="etq" style="margin-bottom:14px">Aparta tu lugar</div>
  <div class="serif" style="font-size:46px">WhatsApp</div></div>
  <div class="sello">Dic<br>2026</div>
</div>
""", C["ciruela"], C["alabastro"]))

# ---------- fichas de los cuatro cafés ----------
cafes = [
    dict(n="1", titulo="Mora, uva<br>y lavanda",
         notas=["Mora azul", "Zarzamora", "Vino", "Uva morada", "Lavanda"],
         metodo="V60 Switch", tueste="Nórdico", cuerpo_txt="Jugoso, se toma solo",
         origen="Veracruz, México · Risaralda, Colombia",
         variedad="Obatá, Anacafé 14 y Caturra", proceso="Natural, 144 h de fermentación",
         bg=C["ciruela"], fg=C["blush"]),
    dict(n="2", titulo="Sandía, fresa<br>y frambuesa",
         notas=["Fresa", "Frambuesa", "Cáscara de café", "Sandía"],
         metodo="Kalita Wave", tueste="Nórdico", cuerpo_txt="Jugoso, se toma solo",
         origen="Cauca y Risaralda, Colombia",
         variedad="Castillo y Caturra", proceso="Natural con choque térmico",
         bg=C["blush"], fg=C["ciruela"]),
    dict(n="3", titulo="Manzana, canela<br>y caramelo",
         notas=["Manzana", "Canela", "Caramelo", "Mantequilla"],
         metodo="Flair 49", tueste="Medio", cuerpo_txt="Cremoso, va con leche",
         origen="Chiapas, México · Cauca, Colombia",
         variedad="Típica, Borbón y Castillo", proceso="Lavado y experimental",
         bg=C["champagne"], fg=C["ciruela"]),
    dict(n="4", titulo="Ciruela, melaza<br>y chocolate",
         notas=["Ciruela negra", "Pera deshidratada", "Melaza", "Chocolate cremoso"],
         metodo="Aeropress", tueste="Espresso", cuerpo_txt="Cuerpo pesado, va con leche",
         origen="Mazateca Alta, Oaxaca · 1,800–2,000 msnm",
         variedad="Típica y Borbón", proceso="Lavado con doble fermentación",
         bg=C["miel"], fg=C["alabastro"]),
]
for c in cafes:
    notas = "".join('<div class="nota">%s</div>' % n for n in c["notas"])
    paginas.append(pagina("1%s-taza-%s" % (c["n"], c["n"]), """
<div style="display:flex;justify-content:space-between;align-items:flex-start">
  {{LOGO}}<div class="etq">Taza %(n)s de 4</div>
</div>
<div>
  <div class="num" style="font-size:230px;opacity:.26">0%(n)s</div>
  <div class="display" style="font-size:96px;margin-top:4px">%(titulo)s</div>
  <div class="notas" style="margin-top:44px">%(notas)s</div>
</div>
<div>
  <div class="dato"><span>Método</span><span>%(metodo)s</span></div>
  <div class="dato"><span>Tueste</span><span>%(tueste)s</span></div>
  <div class="dato"><span>En la taza</span><span>%(cuerpo_txt)s</span></div>
  <div class="dato"><span>Origen</span><span>%(origen)s</span></div>
  <div class="dato"><span>Variedad</span><span>%(variedad)s</span></div>
  <div class="dato" style="border-bottom:none"><span>Proceso</span><span>%(proceso)s</span></div>
</div>
""" % dict(c, notas=notas), c["bg"], c["fg"]))

# ---------- historias verticales ----------
paginas.append(pagina("20-story-sin-azucar", """
{{LOGO}}
<div>
  <div class="display" style="font-size:166px">En esta<br>mesa no<br>hay azúcar.</div>
  <div class="cuerpo" style="margin-top:52px;font-size:31px">El azúcar tapa la fruta.<br>Quítalo una vez y aparece el café.</div>
</div>
<div class="pie"><div>Sobremesa 01 · Mixcoac</div><div>Desliza</div></div>
""", C["ciruela"], C["champagne"], w=1080, h=1920, pad=104))

paginas.append(pagina("21-story-fecha", """
{{LOGO}}
<div>
  <div class="etq" style="margin-bottom:34px">Pilates y café</div>
  <div class="display" style="font-size:150px">Sobremesa 01</div>
  <div class="serif" style="font-size:58px;margin-top:40px;opacity:.78">Sábado 5 de diciembre · 11:00</div>
  <div class="cuerpo" style="margin-top:40px;font-size:31px">Clase de Reformer y cuatro cafés.<br>10 lugares.</div>
</div>
<div style="display:flex;justify-content:space-between;align-items:flex-end">
  <div class="serif" style="font-size:44px">Aparta por WhatsApp</div>
  <div class="sello">Dic<br>2026</div>
</div>
""", C["alabastro"], C["ciruela"], w=1080, h=1920, pad=104))

# ---------- render ----------
for nombre, ruta, w, h in paginas:
    png = os.path.join(AQUI, nombre + ".png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=6000",
                    "--window-size=%d,%d" % (w, h), "--screenshot=" + png,
                    "file://" + ruta], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("ok", nombre + ".png")
