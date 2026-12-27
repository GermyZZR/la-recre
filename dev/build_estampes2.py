"""Coloriages « Estampes » v2 : paysages japonais plus réalistes.
Rendu peint par programme (relief ombré, brume, reflets dans l'eau, arbres en masses de feuillage),
bâtiments en vectoriel, puis découpage en zones façon peinture par numéros (k-moyennes + nettoyage)."""
import math, random, os, subprocess, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from build_colo import quantize2
import build_estampes as V

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/colo/out'
ONLY = sys.argv[2] if len(sys.argv) > 2 else ''
N = 1000
YY, XX = np.mgrid[0:N, 0:N].astype(np.float32)

def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def noise(r, gx, gy, interp=cv2.INTER_CUBIC):
    g = np.array([[r.random() for _ in range(gx)] for _ in range(gy)], np.float32)
    return cv2.resize(g, (N, N), interpolation=interp)
def fbm(r, base=4, octv=5, sx=1, sy=1):
    s = np.zeros((N, N), np.float32); a = 1; t = 0
    for o in range(octv):
        f = base * 2 ** o; s += a * noise(r, max(2, int(f * sx)), max(2, int(f * sy))); t += a; a *= 0.5
    return s / t
def prof(r, base=3, octv=5, amp=1):
    """profil 1D (crête de montagne) sur x, valeurs ~0..1"""
    s = np.zeros(N, np.float32); a = 1; t = 0
    for o in range(octv):
        k = base * 2 ** o; pts = np.array([r.random() for _ in range(k + 2)], np.float32)
        s += a * np.interp(np.linspace(0, k, N), np.arange(k + 2), pts); t += a; a *= 0.52
    s = s / t; return (s - s.min()) / (s.max() - s.min() + 1e-6)
def lerp(a, b, t): return a + (b - a) * t[..., None] if isinstance(t, np.ndarray) else a + (b - a) * t
def put(img, mask, col): m = mask[..., None].astype(np.float32); img[:] = img * (1 - m) + col * m

SEAS = {
    'printemps': dict(sky=['#8fb8d8', '#cfe1ea', '#f4e6dc'], mist='#eef0ea', far='#8aa0b8', near='#3f6b4a', near2='#7aa05a', water='#4f7fa8', tree='#2f5038', bloom=('#f2b0c4', '#fbe0e8'), sun='#f3d9c8'),
    'ete': dict(sky=['#2f6fa8', '#86b6d8', '#e6eee6'], mist='#dde8ea', far='#6f8fb0', near='#2f5a3a', near2='#5f8f4a', water='#2f6a98', tree='#244a30', bloom=('#f2b0c4', '#ffffff'), sun='#fff4d8'),
    'automne': dict(sky=['#d88a5a', '#f0c08a', '#f7e6c0'], mist='#f2e2c8', far='#a08a8a', near='#7a3f28', near2='#c0682e', water='#5a7a90', tree='#3a3020', bloom=('#c8442f', '#e8902f'), sun='#fbe6b0'),
    'hiver': dict(sky=['#5a6b88', '#93a3bb', '#dde3ea'], mist='#e8ecf0', far='#9aa8bc', near='#e4eaf0', near2='#b8c4d2', water='#4a6078', tree='#2a4038', bloom=('#c83a50', '#f4a8b8'), sun='#f0f0e8'),
    'nuit': dict(sky=['#0e1530', '#1f2c50', '#3a4c78'], mist='#4a5a80', far='#34456a', near='#18243a', near2='#24344e', water='#1a2848', tree='#101a24', bloom=('#d8c8e0', '#f0e8f0'), sun='#f4ecc8'),
    'couchant': dict(sky=['#9a3a3a', '#e07040', '#f6c070'], mist='#f0b088', far='#8a5a6a', near='#3a2a38', near2='#5a3a40', water='#7a4a48', tree='#2a1a24', bloom=('#f2a0b4', '#ffd0b0'), sun='#ffe8a0'),
}

def shade_layer(r, H, light=(-0.7, -0.5), k=9.0):
    gx = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=5) / 32; gy = cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=5) / 32
    return np.clip(0.55 + k * (gx * light[0] + gy * light[1]), 0, 1)

def render(idx):
    r = random.Random(f'estampe2-{idx}'); seas = list(SEAS)[(idx % 10 * 5 + idx // 10) % 6]; S = SEAS[seas]
    kind = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9][idx % 10]; flip = r.random() < 0.5
    hz = r.uniform(600, 700) if kind not in (3, 5, 6, 7) else 1000  # horizon (eau)
    img = np.zeros((N, N, 3), np.float32)
    # ciel : dégradé + nuages en bandes
    t = YY / max(1, hz); c0, c1, c2 = (hexc(c) for c in S['sky'])
    sk = np.where((t < 0.5)[..., None], lerp(c0, c1, np.clip(t * 2, 0, 1)), lerp(c1, c2, np.clip(t * 2 - 1, 0, 1)))
    img[:] = sk
    cl = fbm(r, 3, 5, 0.6, 2.2); cl = np.clip((cl - 0.52) * 4, 0, 1) * np.clip(1 - YY / (hz * 0.9), 0, 1)
    put(img, cl * 0.85, lerp(hexc(S['mist']), np.ones(3, np.float32), 0.4))
    # soleil / lune
    sx, sy, sr = r.uniform(200, 800), r.uniform(150, hz * 0.45), r.uniform(50, 95)
    d = np.hypot(XX - sx, YY - sy); put(img, np.clip(1 - (d - sr) / 160, 0, 1) * 0.35, hexc(S['sun'])); put(img, (d < sr).astype(np.float32), hexc(S['sun']) if seas in ('nuit', 'hiver', 'printemps') else hexc('#d0442f') if seas != 'couchant' else hexc('#f8d070'))
    fg = np.zeros((N, N), bool)
    far, near, mist = hexc(S['far']), hexc(S['near']), hexc(S['mist'])
    # chaînes de montagnes (de la plus lointaine à la plus proche) avec brume au pied
    nl = r.randint(2, 4) if kind != 1 else 1
    for k in range(nl):
        u = k / max(1, nl - 1) if nl > 1 else 0
        base = (hz if hz < 1000 else 820) - (nl - 1 - k) * r.uniform(30, 60)
        top = base - r.uniform(140, 300) * (1 - 0.4 * u) * (0.6 if kind == 0 else 1)
        p = prof(r, r.randint(2, 4)); ridge = base - (base - top) * p
        m = YY > ridge[None, :]
        Hh = (fbm(r, 6, 5) * 1.0 + (1 - np.abs(fbm(r, 5, 4, 1.5, 0.7) * 2 - 1)) * 0.8) * 30 - (YY - ridge[None, :]) * 0.03
        sh = shade_layer(r, Hh)
        col = lerp(lerp(far, near, u * 0.8), np.ones(3, np.float32) * 0.95, 0) * (0.65 + 0.6 * sh[..., None])
        if seas == 'hiver': col = lerp(col, np.ones(3, np.float32) * 0.95, np.clip(sh * 1.4 - 0.2, 0, 1) * 0.8)
        fogt = np.clip((YY - (base - 70)) / 90, 0, 1) * 0.85 + (1 - u) * 0.25
        col = lerp(col, mist, np.clip(fogt, 0, 1))
        put(img, m.astype(np.float32), col)
    # Fuji
    if kind in (0, 1, 6, 9) or (kind == 8 and r.random() < 0.5):
        fx = r.uniform(380, 620) if kind != 1 else r.uniform(620, 760); fb = hz if hz < 1000 else 780; fh = r.uniform(300, 420) * (0.45 if kind == 1 else 1); fw = fh * 2.4
        ax = np.abs(XX - fx) / (fw / 2); top = fb - fh * (1 - np.clip(ax, 0, 1)) ** 1.6 * (np.clip(1 - ax, 0, 1) > 0)
        topf = fb - fh * (np.clip(1 - ax, 0, 1)) ** 0.75
        topf = np.minimum(topf, fb - fh * 0.0) ; topf = np.maximum(topf, fb - fh * 0.97)
        m = (YY > topf) & (YY < fb + 5) & (ax < 1)
        ang = np.arctan2(XX - fx, YY - (fb - fh * 1.05))
        g1 = np.interp(ang, np.linspace(-1.6, 1.6, 400), np.array([r.random() for _ in range(400)], np.float32)).astype(np.float32)
        g1 = cv2.GaussianBlur(g1, (0, 0), 5)
        Hh = g1 * 30 + fbm(r, 8, 5) * 22
        sh = shade_layer(r, Hh, (-0.9, 0.0), 7)
        body = lerp(hexc('#24456e') if seas not in ('couchant', 'automne') else hexc('#8a3a2a'), hexc('#6a8fbf') if seas not in ('couchant', 'automne') else hexc('#d07040'), sh)
        snowl = fb - fh * (1 - r.uniform(0.32, 0.45)) + (g1 - 0.5) * 120
        snow = YY < snowl
        col = np.where(snow[..., None], lerp(hexc('#b8c8dc'), np.ones(3, np.float32), sh), body)
        col = lerp(col, mist, np.clip((YY - (fb - 60)) / 80, 0, 1) * 0.8)
        put(img, m.astype(np.float32), col)
    # eau : reflet + vaguelettes
    if hz < 1000:
        h = int(hz); wcol = hexc(S['water']); rows = np.arange(h, N)
        src = np.clip(2 * h - rows, 0, h - 1).astype(np.int32)
        wav = (fbm(r, 3, 4, 3, 0.3)[h:] - 0.5) * 30
        refl = np.zeros((N - h, N, 3), np.float32)
        for i, y in enumerate(rows): refl[i] = np.roll(img[src[i]], int(wav[i, 0] * (1 + i / 80)), axis=0)
        refl = cv2.GaussianBlur(refl, (9, 1), 0)
        tt = np.clip((rows - h) / (N - h), 0, 1)[:, None, None]
        water = refl * (0.55 - 0.3 * tt) + wcol * (0.45 + 0.3 * tt)
        streak = fbm(r, 4, 4, 0.5, 8)[h:]; water = water * (0.85 + 0.3 * np.clip((streak - 0.45) * 3, 0, 1))[..., None]
        img[h:] = water
    elif kind != 7:
        # sol / prairie au premier plan
        gb = r.uniform(780, 860); p = prof(r, 3); m = YY > (gb - 60 * p)[None, :]
        n2 = fbm(r, 10, 4); col = lerp(hexc(S['near']), hexc(S['near2']), np.clip(n2 * 1.6 - 0.3, 0, 1))
        put(img, m.astype(np.float32), col)
    # cascade
    if kind == 7:
        cx = r.uniform(400, 600); cw = r.uniform(120, 200)
        p = prof(r, 3); cliff = 260 + 120 * p
        m = YY > cliff[None, :]; n2 = fbm(r, 7, 5, 1, 2.0)
        col = lerp(hexc('#3a4a40'), hexc('#8a9a88'), shade_layer(r, n2 * 60, (-0.8, -0.2), 5)); put(img, m.astype(np.float32), col)
        wm = (np.abs(XX - cx - 20 * np.sin(YY / 90)) < cw / 2) & (YY > cliff[int(cx)] - 5) & (YY < 860)
        st = fbm(r, 3, 4, 4, 0.2); put(img, wm.astype(np.float32), lerp(hexc('#a9c8dd'), np.ones(3, np.float32), st))
        pool = YY > 860; put(img, pool.astype(np.float32), lerp(hexc(S['water']), hexc('#cfe2ee'), np.clip(fbm(r, 5, 3, 4, 0.5) * 1.4 - 0.4, 0, 1)))
        foam = (np.hypot((XX - cx) / (cw * 1.1), (YY - 860) / 40) < 1) * (fbm(r, 12, 3) > 0.45); put(img, foam.astype(np.float32), np.ones(3, np.float32))
    # vague
    if kind == 1:
        wx, wy, ws = r.uniform(280, 420), hz - 40, r.uniform(280, 340)
        svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000">' + ''.join(V.great_wave(r, wx, wy, ws, '#1c3558', '#2b5c8a', '#6c9cc8', '#f8f6ee')) + '</svg>'
        lay = rast(svg); m = lay[..., 3] > 0.5
        Hh = fbm(r, 12, 4) * 30; sh = shade_layer(r, Hh, (-0.6, -0.6), 6)
        col = lay[..., :3] * (0.8 + 0.4 * sh[..., None]); put(img, lay[..., 3], col); fg |= m
    # arbres et bâtiments (vectoriels, puis ombrés)
    svg = []
    if kind == 0: svg += V.boat(r, r.uniform(250, 750), hz + r.uniform(90, 200), 70, '#8a6a4a', '#2a2a33', '#e3cfa0')
    if kind == 1: svg += V.boat(r, r.uniform(600, 760), hz + 120, 80, '#e3cfa0', '#2a2a33', '#e3cfa0') + V.boat(r, r.uniform(250, 400), hz + 260, 65, '#e3cfa0', '#2a2a33', '#e3cfa0')
    if kind == 2: svg += V.bridge(r.uniform(420, 580), hz + 40, r.uniform(560, 700), '#c8442f', '#6a2a24') + V.lantern(r.choice([150, 850]), hz + 140, 100, '#c8442f', '#2a2a33')
    if kind == 3: svg += V.pagoda(r.uniform(380, 620), r.uniform(860, 900) if hz >= 1000 else hz + 40, r.uniform(480, 560), '#e8d6b0', '#2a2a33', '#c8442f')
    if kind == 4: svg += V.torii(r.uniform(420, 580), hz + r.uniform(200, 260), r.uniform(380, 460), '#c8442f', '#2a2a33')
    if kind == 6:
        for k in range(r.randint(4, 7)): svg += V.house(r.uniform(100, 900), r.uniform(840, 940), r.uniform(110, 160), '#e3cfa0', '#6b4a2f' if seas != 'hiver' else '#f4f6f8', '#2a2a33')
    if kind == 8:
        for k in range(r.randint(3, 6)): svg += V.boat(r, r.uniform(120, 880), hz + r.uniform(60, 300), r.uniform(45, 80), '#5a3a2a', '#2a2a33', '#e3cfa0')
    if kind in (4, 5, 8): svg += V.birds(r, r.randint(4, 9), '#2a2a33', 100, 360)
    if svg:
        lay = rast('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000">' + ''.join(svg) + '</svg>')
        shd = 0.82 + 0.3 * np.clip(1 - (YY % 1000) / 1000, 0, 1)
        put(img, lay[..., 3], lay[..., :3] * (0.85 + 0.25 * fbm(r, 30, 2)[..., None])); fg |= lay[..., 3] > 0.5
    # arbres : pins (masses de feuillage) et cerisiers / érables
    trees = []
    if kind in (3, 9, 2): trees.append('bloom')
    if kind in (5, 6, 7, 0) or r.random() < 0.3: trees.append('pine')
    for tk in trees:
        for _ in range(1 if tk == 'bloom' else r.randint(1, 3)):
            side = r.choice([-1, 1]); tx = 500 + side * r.uniform(250, 430); ty = 1000
            if tk == 'pine': tree_pine(r, img, fg, tx, ty, r.uniform(380, 560), S)
            else: tree_bloom(r, img, fg, side, S, maple=seas in ('automne', 'couchant'))
    if flip: img = img[:, ::-1].copy(); fg = fg[:, ::-1].copy()
    # cadre papier + cartouche (gardé net, pas retourné)
    fr = rast('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000">' + ''.join(V.frame(r, '#efe2c4', '#c8442f', '#2a2a33')) + '</svg>')
    put(img, fr[..., 3], fr[..., :3]); fg |= fr[..., 3] > 0.5
    return np.clip(img * 255, 0, 255).astype(np.uint8), fg

def rast(svg):
    tmp = f'/tmp/e2_{os.getpid()}'; open(tmp + '.svg', 'w').write(svg)
    subprocess.run(['rsvg-convert', '-w', str(N), '-h', str(N), tmp + '.svg', '-o', tmp + '.png'], check=True)
    a = np.array(Image.open(tmp + '.png').convert('RGBA')).astype(np.float32) / 255; os.remove(tmp + '.svg'); os.remove(tmp + '.png'); return a

def blob_mask(r, cx, cy, rx, ry, rough=0.35):
    d = np.hypot((XX - cx) / rx, (YY - cy) / ry); n = noise(r, 40, 40)
    return d < 1 - rough * (n - 0.5) * 2

def tree_pine(r, img, fg, x, y, h, S):
    # tronc tordu
    pts = []; xx = x; lean = r.uniform(-0.5, 0.5)
    for k in range(14):
        t = k / 13; pts.append((xx + lean * h * t * t * 0.6 + 15 * math.sin(t * 6 + x), y - h * t))
    tr = np.zeros((N, N), np.uint8)
    for k in range(13): cv2.line(tr, (int(pts[k][0]), int(pts[k][1])), (int(pts[k + 1][0]), int(pts[k + 1][1])), 1, int(26 - 16 * k / 13))
    bark = lerp(hexc('#3a2a20'), hexc('#8a6a50'), np.clip(fbm(r, 30, 3, 0.3, 3) * 1.5 - 0.3, 0, 1)); put(img, tr.astype(np.float32), bark); fg |= tr > 0
    leaf, leaf2 = hexc(S['tree']), hexc(S['near2'])
    for k in range(r.randint(5, 8)):
        t = 0.35 + 0.62 * k / 7; px, py = pts[int(t * 13)]; side = -1 if k % 2 else 1; w = h * r.uniform(0.22, 0.34) * (1.25 - t * 0.5)
        cx = px + side * w * r.uniform(0.3, 0.7)
        m = np.zeros((N, N), bool)
        for j in range(r.randint(3, 5)): m |= blob_mask(r, cx + r.uniform(-0.55, 0.55) * w, py + r.uniform(-0.15, 0.1) * w, w * r.uniform(0.35, 0.55), w * r.uniform(0.22, 0.32), 0.5)
        lt = np.clip(1 - (YY - (py - w * 0.3)) / (w * 0.45), 0, 1) * (0.6 + 0.5 * fbm(r, 40, 2))
        col = lerp(leaf * 0.7, leaf2 if S['tree'] != '#2a4038' or True else leaf2, np.clip(lt, 0, 1))
        put(img, m.astype(np.float32), col); fg |= m

def tree_bloom(r, img, fg, side, S, maple=False):
    # grosse branche qui entre par un bord, couverte de fleurs en grappes
    x0 = 0 if side < 0 else 1000; y0 = r.uniform(80, 420); a = math.atan2(r.uniform(0.1, 0.5), -side * -1 if False else (1 if side < 0 else -1))
    tr = np.zeros((N, N), np.uint8); pts = [(x0, y0)]; x, y = x0, y0
    L = r.uniform(550, 750)
    for k in range(12):
        a += r.uniform(-0.3, 0.3); x += math.cos(a) * L / 12; y += math.sin(a) * L / 12; pts.append((x, y))
    for k in range(12): cv2.line(tr, (int(pts[k][0]), int(pts[k][1])), (int(pts[k + 1][0]), int(pts[k + 1][1])), 1, int(40 - 30 * k / 12))
    tips = []
    for k in range(2, 12, 2):
        bx, by = pts[k]; aa = a + r.choice([-1, 1]) * r.uniform(0.5, 1.1); xx, yy = bx, by
        for j in range(6):
            nx, ny = xx + math.cos(aa) * L / 20, yy + math.sin(aa) * L / 20; cv2.line(tr, (int(xx), int(yy)), (int(nx), int(ny)), 1, max(3, int(12 - j * 2))); xx, yy = nx, ny; aa += r.uniform(-0.3, 0.3); tips.append((xx, yy))
    bark = lerp(hexc('#2a1c18'), hexc('#6a4a3a'), np.clip(fbm(r, 30, 3, 3, 0.4) * 1.5 - 0.3, 0, 1)); put(img, tr.astype(np.float32), bark); fg |= tr > 0
    b0, b1 = hexc(S['bloom'][0]), hexc(S['bloom'][1])
    for (px, py) in tips + pts[4:]:
        if r.random() < 0.25: continue
        rr = r.uniform(30, 60); m = blob_mask(r, px + r.uniform(-20, 20), py + r.uniform(-20, 20), rr, rr * 0.8, 0.5)
        lt = np.clip(1 - (YY - (py - rr)) / (rr * 1.6), 0, 1) * 0.6 + 0.4 * fbm(r, 60, 2)
        put(img, m.astype(np.float32), lerp(b0 * 0.85, b1, np.clip(lt, 0, 1))); fg |= m
    # pétales / feuilles détachés
    svg = []
    for _ in range(r.randint(10, 20)):
        px, py = r.uniform(60, 940), r.uniform(300, 950)
        svg += V.maple_leaf(px, py, r.uniform(12, 20), S['bloom'][0], r.random() * 6) if maple else V.flower(px, py, r.uniform(12, 18), S['bloom'][1], '#c8442f', r.random() * 6)
    lay = rast('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000">' + ''.join(svg) + '</svg>'); put(img, lay[..., 3], lay[..., :3]); fg |= lay[..., 3] > 0.5

def build(idx, game='coloadulte', th='estampes'):
    img, fg = render(idx)
    img = cv2.bilateralFilter(img, 7, 30, 7)
    L, pal = quantize2(img, fg, (26, 18), 55, idx + 3)
    im = Image.fromarray(L, 'P'); fl = [v for c in pal for v in c]; im.putpalette(fl + [0] * (768 - len(fl)))
    d = f'{OUT}/{game}/{th}'; os.makedirs(d, exist_ok=True); im.save(f'{d}/{idx}.png', optimize=True)
    n, _ = cv2.connectedComponents((L == L).astype(np.uint8))
    return len(pal)

if __name__ == '__main__':
    idxs = [int(x) for x in ONLY.split(',')] if ONLY else range(50)
    for i in idxs: print(i, build(i), flush=True)
