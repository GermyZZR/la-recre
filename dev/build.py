import pathlib
R = pathlib.Path(__file__).parent
css = (R / 'src/style.css').read_text()
qr = (R / 'src/qrcode.min.js').read_text() + '\n;\n' + (R / 'src/matter.min.js').read_text() + '\n;\n' + (R / 'src/cannon.min.js').read_text()  # moteurs physiques Matter.js (2D) et cannon-es (3D, VR), licences MIT
js = '\n'.join((R / f'src/{f}.js').read_text() for f in ['core', 'vr', 'vrmodels', 'games', 'games2', 'games3', 'games4', 'levels.gen', 'billes', 'sports', 'pingvr', 'tennis3d', 'beach', 'cards', 'mahjong', 'echecs', 'plateau', 'fete', 'adresse', 'physique', 'arcade', 'idees', 'nouveaux', 'nouveaux2', 'nouveaux3', 'nouveaux4', 'nouveaux5', 'nouveaux6', 'nouveaux7', 'nouveaux8', 'nouveaux9', 'audio', 'baston-moteur', 'baston-rendu', 'ninja', 'ninja-decor', 'sport-moteur', 'sports-baston', 'ninja-run', 'gribouille', 'archers', 'archvr', 'basvr', 'catvr', 'cat3d', 'dartvr', 'arcvr', 'tirvr', 'corn3d', 'golfvr', 'vrhands', 'foot', 'babyfoot', 'rush-lv', 'rush', 'coloriage', 'net', 'ui'])
import re
VER = re.search(r"recre-(v\d+)", (R.parent / 'sw.js').read_text()).group(1)  # version affichée dans l'appli (celle du service worker)
js = f"const APP_VER = '{VER}';\n" + js
html = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0d1022">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>La Récré {VER}</title>
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icon-192.png">
<style>{css}</style>
</head>
<body>
<main id="hub"></main>
<canvas id="cv"></canvas>
<script src="bootguard.js"></script>
<script src="app.js"></script>
</body>
</html>
'''
out = R.parent  # le site est publié à la racine du dépôt
(out / 'index.html').write_text(html)
(out / 'app.js').write_text(qr + '\n;\n' + js)
(out / 'bootguard.js').write_text((R / 'src/bootguard.js').read_text())  # script externe : le site fonctionne avec une CSP script-src 'self'
print('ok', len(html))
