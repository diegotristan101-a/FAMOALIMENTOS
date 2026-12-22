"""Arma la prueba (un index.html con las dos propuestas y botones para cambiar) en la carpeta indicada.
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
s = re.sub(r'<title>.*?</title>', '<title>Famo: lanzamientos y Navidad</title><meta name="claude:search" content="Prueba de la página de Famo Alimentos con dos propuestas: aviso de nuevos lanzamientos y tema navideño. Se cambia entre ambas con los botones de arriba. Catálogo de quesos con pedido por WhatsApp.">', s, count=1)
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
demo_css = ''':root{--demo:60px}.vplay{display:none!important}
.demo{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 12px;background:#E9ECF1;font:700 14px "Montserrat",system-ui,sans-serif;color:#1E2A22}
.demo button{min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid #1E2A22;background:#fff;color:#1E2A22;font:inherit;cursor:pointer}
.demo button[aria-pressed=true]{background:#1E2A22;color:#fff}'''
demo_js = '''{const d=document.createElement('div');d.className='demo';d.innerHTML='<button type="button">1. Lanzamientos</button><button type="button">2. Navidad</button>';document.body.prepend(d);
const b=[...d.children],pon=i=>{FAMO_TEMA(i===1);b.forEach((x,j)=>x.setAttribute('aria-pressed',i===j));try{localStorage.setItem('famo-prueba',i)}catch(e){}};
b.forEach((x,i)=>x.addEventListener('click',()=>pon(i)));let g=0;try{g=+localStorage.getItem('famo-prueba')||0}catch(e){}pon(g)}'''
cambia('</head>', f'<style>{(AQUI/"novedades.css").read_text()}{demo_css}</style></head>')
i = s.rindex('</body>'); s = s[:i] + f'<script>{(AQUI/"novedades.js").read_text()}</script><script>{demo_js}</script>' + s[i:]
s = s.lstrip()
print('restos:', set(re.findall(r'/FAMOALIMENTOS/[^"\')]{0,40}', s)), len(s)//1024, 'KB'); (OUT/'index.html').write_text(s)
