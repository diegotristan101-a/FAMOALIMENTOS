"""Pone (o actualiza) el aviso de lanzamientos y el modo navideño en las 4 páginas de un repositorio.
Uso: python3 publicar.py CARPETA_DEL_REPO [--quitar]"""
import re, sys
from pathlib import Path
AQUI = Path(__file__).parent; REPO = Path(sys.argv[1]); QUITAR = '--quitar' in sys.argv
A, B = '<!-- novedades:inicio -->', '<!-- novedades:fin -->'
for p in ('index.html', 'quesos-san-roque/index.html', 'villa-magna/index.html', 'don-fito/index.html'):
    f = REPO/p; s = f.read_text()
    s = re.sub(A + '.*?' + B + '\n', '', s, flags=re.S).replace('<html lang="es-MX" data-temporada="navidad">', '<html lang="es-MX">')
    if not QUITAR:
        assert s.count('<html lang="es-MX">') == 1 and s.count('</head>') == 1, p
        s = s.replace('<html lang="es-MX">', '<html lang="es-MX" data-temporada="navidad">')
        s = s.replace('</head>', f'{A}<style>\n{(AQUI/"novedades.css").read_text()}</style>{B}\n</head>')
        i = s.rindex('</body>')
        s = s[:i] + f'{A}<script>\n{(AQUI/"novedades.js").read_text()}</script>{B}\n' + s[i:]
    f.write_text(s)
