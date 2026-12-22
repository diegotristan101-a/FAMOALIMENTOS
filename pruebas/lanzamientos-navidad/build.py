"""Arma la prueba (un index.html con el modo navideño) en la carpeta indicada.
Uso: python3 pruebas/lanzamientos-navidad/build.py SALIDA"""
import base64, re, shutil, sys
from pathlib import Path
AQUI = Path(__file__).parent; RAIZ = AQUI.parents[1]; OUT = Path(sys.argv[1]); (OUT/'media').mkdir(parents=True, exist_ok=True)
s = (RAIZ/'index.html').read_text()
def cambia(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b)
s = re.sub(r'<script type="application/ld\+json">.*?</script>', '', s, flags=re.S)
s = re.sub(r'<link rel="(?:canonical|icon|apple-touch-icon|preload)"[^>]*>|<meta (?:property="og:|name="twitter:)[^>]*>', '', s)
s = re.sub(r'<title>.*?</title>', '<title>Famo: modo navideño</title><meta name="claude:search" content="Prueba de la página de Famo Alimentos con tema navideño y el nuevo Queso Crema Sn Roque destacado después de la portada. Catálogo de quesos con pedido por WhatsApp.">', s, count=1)
# rutas de la página -> secciones dentro del mismo archivo
cambia('VPATH={inicio:"/FAMOALIMENTOS/",srq:"/FAMOALIMENTOS/quesos-san-roque/",vmg:"/FAMOALIMENTOS/villa-magna/",dft:"/FAMOALIMENTOS/don-fito/"}', 'VPATH={inicio:"#inicio",srq:"#srq",vmg:"#vmg",dft:"#dft"}')
cambia('.href=VPATH[t[1]]+"#"+t[1]', '.href="#"+t[1]')
for a, b in (('quesos-san-roque/', 'srq'), ('villa-magna/', 'vmg'), ('don-fito/', 'dft'), ('', 'inicio')):
    cambia(f'href="/FAMOALIMENTOS/{a}"', f'href="#{b}"')
# fotos de producto dentro del archivo
uri = lambda p, m: f'data:{m};base64,' + base64.b64encode(p.read_bytes()).decode()
cods = re.search(r'IMG=Object.fromEntries\((\[.*?\])\.map', s).group(1)
fotos = '{' + ','.join(f'"{c}":"{uri(RAIZ/f"img/p/{c}-480.webp", "image/webp")}"' for c in re.findall(r'"(\d+)"', cods) if (RAIZ/f'img/p/{c}-480.webp').exists()) + '}'
s, n = re.subn(r'IMG=Object.fromEntries\(\[.*?IMG360=e=>"[^"]*"\+e\+"-360\.webp"', lambda m: f'FOTOS={fotos},IMG={{...FOTOS,"240":"{uri(RAIZ/"img/p/240.webp", "image/webp")}"}},IMG480=e=>FOTOS[e],IMG360=e=>FOTOS[e]', s, flags=re.S); assert n == 1
cambia('srcset="${IMG360(e[0])} 360w, ${IMG480(e[0])} 480w, ${IMG[e[0]]} 820w"', '')
# videos: versión ligera; el video completo no va en la prueba
s = re.sub(r'data-src="[^"]*" data-srcm="([^"]*)"', r'data-src="\1"', s)
def ruta(m):
    r = m.group(1); p = RAIZ/r
    if r.startswith('media/'):
        if 'famo-video' not in r: shutil.copy(p, OUT/r)
        return r
    return uri(p, {'woff2': 'font/woff2', 'webp': 'image/webp', 'svg': 'image/svg+xml', 'png': 'image/png'}[p.suffix[1:]])
s = re.sub(r'/FAMOALIMENTOS/((?:img|media|fonts|icons)/[\w./-]+)', ruta, s)
demo_css = '.vplay{display:none!important}'
demo_js = 'FAMO_TEMA(true)'  # la prueba muestra el modo navideño
cambia('</head>', f'<style>{(AQUI/"novedades.css").read_text()}{demo_css}</style></head>')
i = s.rindex('</body>'); s = s[:i] + f'<script>{(AQUI/"novedades.js").read_text()}</script><script>{demo_js}</script>' + s[i:]
s = s.lstrip()
print('restos:', set(re.findall(r'/FAMOALIMENTOS/[^"\')]{0,40}', s)), len(s)//1024, 'KB'); (OUT/'index.html').write_text(s)
