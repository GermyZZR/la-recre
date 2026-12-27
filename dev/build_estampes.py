"""Coloriages « Estampes » : 50 paysages façon estampes japonaises, dessinés en SVG par programme.
Aplats de couleurs (bandes de dégradé « bokashi », vagues, Fuji, pins, ponts, pagodes…) → image à palette."""
import math, random, os, subprocess, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from build_colo import cleanup

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/colo/out'
ONLY = sys.argv[2] if len(sys.argv) > 2 else ''
W = 1000

def P(pts, fill, extra=''):
    return f'<path d="M{pts[0][0]:.1f},{pts[0][1]:.1f}' + ''.join(f'L{x:.1f},{y:.1f}' for x, y in pts[1:]) + f'Z" fill="{fill}" {extra}/>'

def ridge(r, y0, amp, freq=3, x0=-20, x1=1020, step=8):
    ph = [r.random() * 6 for _ in range(4)]
    return [(x, y0 - amp * (0.55 * math.sin(x / 1000 * freq * 6.28 + ph[0]) + 0.3 * math.sin(x / 1000 * freq * 2.3 * 6.28 + ph[1]) + 0.15 * math.sin(x / 1000 * freq * 5.1 * 6.28 + ph[2]))) for x in range(x0, x1 + 1, step)]

def sky(r, cols, y1):
    """bandes horizontales (dégradé bokashi) au bord légèrement ondulé"""
    out = []; n = len(cols); h = y1 / n
    for i, c in enumerate(cols):
        top = i * h; bot = y1 if i == n - 1 else (i + 1) * h
        pts = [(-10, -10 if i == 0 else top)] if i == 0 else [(x, top + 6 * math.sin(x / 90 + i)) for x in range(-10, 1011, 20)]
        if i == 0: pts = [(-10, -10), (1010, -10)]
        bl = [(x, bot + 6 * math.sin(x / 90 + i + 1)) for x in range(1010, -11, -20)] if i < n - 1 else [(1010, bot), (-10, bot)]
        out.append(P(pts + bl, c))
    return out

def sun(x, y, R, col, rings=None):
    s = [f'<circle cx="{x}" cy="{y}" r="{R}" fill="{col}"/>']
    for k, c in enumerate(rings or []): s.insert(0, f'<circle cx="{x}" cy="{y}" r="{R * (1.25 + 0.25 * k)}" fill="{c}"/>')
    return s

def cloud(r, x, y, w, h, col):
    """nuage stylisé (kasumi) : long ruban arrondi aux bouts festonnés"""
    s = [f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{h / 2:.0f}" fill="{col}"/>']
    for k in range(r.randint(2, 4)):
        cx = x + h / 2 + r.random() * (w - h); s.append(f'<circle cx="{cx:.0f}" cy="{y + h * 0.2:.0f}" r="{h * r.uniform(0.5, 0.8):.0f}" fill="{col}"/>')
    return s

def shade(hx, k):
    c = [int(hx[i:i + 2], 16) for i in (1, 3, 5)]; return '#' + ''.join(f'{max(0, min(255, int(v * k))):02x}' for v in c)

def fuji(r, cx, by, w, h, body, snow, dark=None):
    top = by - h; tw = w * 0.07
    L = [(cx - w / 2 + (w / 2 - tw) * (1 - (1 - t) ** 1.7), by - h * t) for t in [i / 20 for i in range(21)]]
    R = [(cx + w / 2 - (w / 2 - tw) * (1 - (1 - t) ** 1.7), by - h * t) for t in [i / 20 for i in range(20, -1, -1)]]
    s = [P(L + R, body)]
    # bande plus sombre en haut (dégradé bokashi)
    t0 = r.uniform(0.28, 0.38); Lt = [p for p in L if p[1] <= by - h * t0]; Rt = [p for p in R if p[1] <= by - h * t0]
    if len(Lt) > 2: s.append(P(Lt + Rt + [(Rt[-1][0] + (Lt[0][0] - Rt[-1][0]) * k / 10, by - h * t0 + 14 * math.sin(k * 1.9 + cx)) for k in range(1, 10)], shade(body, 0.78)))
    if dark:  # forêt sombre au pied
        s.append(P([(cx - w / 2 - 20, by + 2)] + [(cx - w / 2 + w * t, by - h * 0.18 * (0.6 + 0.4 * math.sin(t * 40 + r.random()))) for t in [i / 60 for i in range(61)]] + [(cx + w / 2 + 20, by + 2)], dark))
    # neige : pointes vers le bas
    sh = h * r.uniform(0.32, 0.45); yy = top + sh; xl = cx - (tw + (w / 2 - tw) * (sh / h) * 0.75); xr = 2 * cx - xl
    pts = [(cx - tw, top), (cx + tw, top)]
    n = r.randint(6, 9)
    for k in range(n + 1):
        t = k / n; x = xr - (xr - xl) * t; pts.append((x, yy + (r.uniform(0.15, 0.5) * sh if k % 2 else -r.uniform(0, 0.12) * sh)))
    s.append(P(pts, snow))
    # stries de neige
    for k in range(3):
        x = cx + r.uniform(-0.5, 0.5) * (xr - xl) * 0.6; s.append(P([(x - 4, top + 10), (x + 4, top + 10), (x + 2, yy + sh * 0.35), (x - 2, yy + sh * 0.35)], body))
    return s

def hills(r, y0, cols, amp=60, freq=2):
    s = []
    for k, c in enumerate(cols):
        pts = ridge(r, y0 + k * 55, amp * (1 - k * 0.15), freq + k * 0.7)
        s.append(P(pts + [(1020, 1020), (-20, 1020)], c))
        s.append(P(pts + [(x, y + 22 + 6 * math.sin(x / 37)) for x, y in reversed(pts)], shade(c, 0.85)))
    return s

def sea(r, y0, cols, lines_col):
    s = []; n = len(cols)
    for k, c in enumerate(cols):
        y = y0 + (1000 - y0) * k / n
        s.append(P([(x, y + 5 * math.sin(x / 50 + k)) for x in range(-20, 1021, 20)] + [(1020, 1020), (-20, 1020)], c))
    # petites vagues en écailles
    for j in range(int((1000 - y0) / 45)):
        y = y0 + 25 + j * 45
        off = r.random() * 80
        for i in range(-1, 14):
            x = i * 80 + off + (j % 2) * 40; w = 60 * (0.7 + 0.3 * (y - y0) / (1000 - y0))
            s.append(f'<path d="M{x:.0f},{y:.0f} Q{x + w / 2:.0f},{y - 16:.0f} {x + w:.0f},{y:.0f} Q{x + w / 2:.0f},{y - 6:.0f} {x:.0f},{y:.0f}Z" fill="{lines_col}"/>')
    return s

def great_wave(r, x, y, S, deep, mid, light, foam):
    """grande vague : rouleau en bandes + griffes d'écume"""
    s = []
    def curl(sc, col):
        return f'<path d="M{x - 1.0 * S * sc:.0f},{y + 0.9 * S:.0f} C{x - 0.9 * S * sc:.0f},{y - 0.2 * S * sc:.0f} {x - 0.2 * S * sc:.0f},{y - 1.05 * S * sc:.0f} {x + 0.55 * S * sc:.0f},{y - 0.85 * S * sc:.0f} C{x + 0.95 * S * sc:.0f},{y - 0.7 * S * sc:.0f} {x + 0.9 * S * sc:.0f},{y - 0.25 * S * sc:.0f} {x + 0.55 * S * sc:.0f},{y - 0.3 * S * sc:.0f} C{x + 0.3 * S * sc:.0f},{y - 0.35 * S * sc:.0f} {x + 0.15 * S * sc:.0f},{y:.0f} {x + 0.4 * S:.0f},{y + 0.9 * S:.0f}Z" fill="{col}"/>'
    for sc, c in ((1.0, deep), (0.82, mid), (0.64, light), (0.46, mid)): s.append(curl(sc, c))
    # écume : griffes le long de la crête
    for k in range(16):
        t = k / 15; a = math.pi * (1.1 - 1.35 * t)
        px = x + 0.2 * S + 0.72 * S * math.cos(a) * (0.9 + 0.1 * t); py = y - 0.45 * S - 0.55 * S * math.sin(a)
        rr = S * 0.06 * (1.2 - 0.5 * t)
        s.append(f'<circle cx="{px:.0f}" cy="{py:.0f}" r="{rr:.0f}" fill="{foam}"/>')
        s.append(f'<path d="M{px - rr:.0f},{py:.0f} L{px + math.cos(a + 2.4) * rr * 2.8:.0f},{py - math.sin(a + 2.4) * rr * 2.8:.0f} L{px + rr:.0f},{py:.0f}Z" fill="{foam}"/>')
    for k in range(10):  # embruns
        s.append(f'<circle cx="{x + r.uniform(-0.6, 0.9) * S:.0f}" cy="{y - r.uniform(0.9, 1.25) * S:.0f}" r="{r.uniform(5, 11):.0f}" fill="{foam}"/>')
    return s

def pine(r, x, y, S, trunk, leaf, leaf2):
    s = []; lean = r.uniform(-0.4, 0.4)
    tx = [(x + lean * S * t * t + 12 * math.sin(t * 5), y - S * t) for t in [i / 12 for i in range(13)]]
    s.append(P([(px - 9 * (1 - t / 1.5), py) for (px, py), t in zip(tx, [i / 12 for i in range(13)])] + [(px + 9 * (1 - t / 1.5), py) for (px, py), t in reversed(list(zip(tx, [i / 12 for i in range(13)])))], trunk))
    for k in range(r.randint(4, 6)):
        t = 0.35 + 0.65 * k / 5; px, py = tx[int(t * 12)]; side = -1 if k % 2 else 1; w = S * r.uniform(0.32, 0.5) * (1.2 - t * 0.5)
        cx = px + side * w * 0.45
        s.append(f'<path d="M{cx - w / 2:.0f},{py:.0f} Q{cx:.0f},{py - w * 0.45:.0f} {cx + w / 2:.0f},{py:.0f} Q{cx:.0f},{py + w * 0.12:.0f} {cx - w / 2:.0f},{py:.0f}Z" fill="{leaf}"/>')
        s.append(f'<path d="M{cx - w * 0.35:.0f},{py - w * 0.05:.0f} Q{cx:.0f},{py - w * 0.3:.0f} {cx + w * 0.35:.0f},{py - w * 0.05:.0f} Q{cx:.0f},{py - w * 0.12:.0f} {cx - w * 0.35:.0f},{py - w * 0.05:.0f}Z" fill="{leaf2}"/>')
    return s

def flower(x, y, R, petal, heart, rot=0):
    s = []
    for k in range(5):
        a = rot + k * 1.2566; s.append(f'<ellipse cx="{x + math.cos(a) * R * 0.55:.1f}" cy="{y + math.sin(a) * R * 0.55:.1f}" rx="{R * 0.5:.1f}" ry="{R * 0.36:.1f}" transform="rotate({math.degrees(a):.0f} {x + math.cos(a) * R * 0.55:.1f} {y + math.sin(a) * R * 0.55:.1f})" fill="{petal}"/>')
    s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{R * 0.2:.1f}" fill="{heart}"/>')
    return s

def branch(r, x0, y0, dirx, L, wood, petals, heart, maple=False):
    s = []; pts = []; x, y, a = x0, y0, math.atan2(0.35, dirx)
    for k in range(10):
        a += r.uniform(-0.25, 0.25); x += math.cos(a) * L / 10; y += math.sin(a) * L / 10; pts.append((x, y))
    def stroke(pp, w0):
        left = [(px - math.sin(a) * w0 * (1 - i / len(pp)) , py + w0 * (1 - i / len(pp))) for i, (px, py) in enumerate(pp)]
        right = [(px, py - w0 * (1 - i / len(pp))) for i, (px, py) in enumerate(pp)]
        return P([(x0, y0 - w0)] + right + list(reversed(left)) + [(x0, y0 + w0)], wood)
    s.append(stroke(pts, 24))
    for k in range(2, 10, 2):  # rameaux
        bx, by = pts[k]; b2 = []; xx, yy, aa = bx, by, a + r.choice([-1, 1]) * r.uniform(0.6, 1.0)
        for j in range(5): xx += math.cos(aa) * L / 18; yy += math.sin(aa) * L / 18; b2.append((xx, yy))
        s.append(P([(bx, by - 8)] + b2 + [(bx, by + 8)], wood))
        for (fx, fy) in b2[1::1]:
            if r.random() < 0.8:
                if maple: s += maple_leaf(fx + r.uniform(-15, 15), fy + r.uniform(-15, 15), r.uniform(24, 34), r.choice(petals), r.random() * 6)
                else: s += flower(fx + r.uniform(-16, 16), fy + r.uniform(-16, 16), r.uniform(20, 30), r.choice(petals), heart, r.random() * 6)
    for (fx, fy) in pts[3:]:
        if r.random() < 0.7:
            if maple: s += maple_leaf(fx + r.uniform(-20, 20), fy + r.uniform(-20, 20), r.uniform(24, 34), r.choice(petals), r.random() * 6)
            else: s += flower(fx + r.uniform(-22, 22), fy + r.uniform(-22, 22), r.uniform(22, 34), r.choice(petals), heart, r.random() * 6)
    return s

def maple_leaf(x, y, R, col, rot):
    pts = []
    for k in range(10):
        a = rot + k * math.pi / 5; rr = R if k % 2 == 0 else R * 0.45; pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    return [P(pts, col)]

def pagoda(x, y, S, wall, roof, accent):
    s = []; tiers = 5 if S > 300 else 3; h = S / tiers
    for k in range(tiers):
        w = S * 0.5 * (1 - k * 0.12); yb = y - k * h
        s.append(f'<rect x="{x - w * 0.32:.0f}" y="{yb - h * 0.75:.0f}" width="{w * 0.64:.0f}" height="{h * 0.75:.0f}" fill="{wall}"/>')
        for j in range(3): s.append(f'<rect x="{x - w * 0.24 + j * w * 0.17:.0f}" y="{yb - h * 0.6:.0f}" width="{w * 0.1:.0f}" height="{h * 0.4:.0f}" fill="{accent}"/>')
        yr = yb - h * 0.75
        s.append(f'<path d="M{x - w * 0.62:.0f},{yr - h * 0.05:.0f} Q{x - w * 0.45:.0f},{yr + h * 0.08:.0f} {x - w * 0.32:.0f},{yr + h * 0.05:.0f} L{x + w * 0.32:.0f},{yr + h * 0.05:.0f} Q{x + w * 0.45:.0f},{yr + h * 0.08:.0f} {x + w * 0.62:.0f},{yr - h * 0.05:.0f} L{x + w * 0.25:.0f},{yr - h * 0.28:.0f} L{x - w * 0.25:.0f},{yr - h * 0.28:.0f}Z" fill="{roof}"/>')
    yt = y - tiers * h - h * 0.05
    s.append(f'<rect x="{x - 4:.0f}" y="{yt - h * 0.9:.0f}" width="8" height="{h * 0.9:.0f}" fill="{roof}"/>')
    for k in range(4): s.append(f'<circle cx="{x:.0f}" cy="{yt - h * 0.2 - k * h * 0.18:.0f}" r="{9 - k:.0f}" fill="{accent}"/>')
    return s

def torii(x, y, S, red, dark):
    w = S; h = S * 0.85; s = []
    for sx in (-1, 1): s.append(P([(x + sx * w * 0.32 - 12, y), (x + sx * w * 0.32 + 12, y), (x + sx * w * 0.3 + 10, y - h), (x + sx * w * 0.3 - 10, y - h)], red))
    s.append(f'<rect x="{x - w * 0.42:.0f}" y="{y - h * 0.78:.0f}" width="{w * 0.84:.0f}" height="{S * 0.06:.0f}" fill="{red}"/>')
    s.append(f'<path d="M{x - w * 0.58:.0f},{y - h - 4:.0f} Q{x:.0f},{y - h + 18:.0f} {x + w * 0.58:.0f},{y - h - 4:.0f} L{x + w * 0.52:.0f},{y - h - S * 0.12:.0f} Q{x:.0f},{y - h - S * 0.04:.0f} {x - w * 0.52:.0f},{y - h - S * 0.12:.0f}Z" fill="{dark}"/>')
    s.append(f'<rect x="{x - w * 0.5:.0f}" y="{y - h - 2:.0f}" width="{w:.0f}" height="{S * 0.07:.0f}" fill="{red}"/>')
    s.append(f'<rect x="{x - 14:.0f}" y="{y - h * 0.95:.0f}" width="28" height="{h * 0.17:.0f}" fill="{dark}"/>')
    return s

def bridge(x, y, w, red, dark):
    s = [f'<path d="M{x - w / 2:.0f},{y:.0f} Q{x:.0f},{y - w * 0.35:.0f} {x + w / 2:.0f},{y:.0f} L{x + w / 2:.0f},{y + 22:.0f} Q{x:.0f},{y - w * 0.35 + 22:.0f} {x - w / 2:.0f},{y + 22:.0f}Z" fill="{red}"/>']
    s.append(f'<path d="M{x - w / 2:.0f},{y - 40:.0f} Q{x:.0f},{y - w * 0.35 - 40:.0f} {x + w / 2:.0f},{y - 40:.0f} L{x + w / 2:.0f},{y - 30:.0f} Q{x:.0f},{y - w * 0.35 - 30:.0f} {x - w / 2:.0f},{y - 30:.0f}Z" fill="{red}"/>')
    for k in range(9):
        t = k / 8; px = x - w / 2 + w * t; py = y - w * 0.35 * 4 * t * (1 - t) * 0.5 * 2 / 2
        py = y - (w * 0.35) * (1 - (2 * t - 1) ** 2) * 0.5
        s.append(f'<rect x="{px - 4:.0f}" y="{py - 38:.0f}" width="8" height="40" fill="{dark}"/>')
    for sx in (-0.38, 0.38): s.append(f'<rect x="{x + sx * w - 8:.0f}" y="{y:.0f}" width="16" height="120" fill="{dark}"/>')
    return s

def boat(r, x, y, S, wood, dark, hat):
    s = [f'<path d="M{x - S:.0f},{y - S * 0.3:.0f} Q{x:.0f},{y - S * 0.05:.0f} {x + S:.0f},{y - S * 0.4:.0f} Q{x + S * 0.8:.0f},{y + S * 0.25:.0f} {x + S * 0.55:.0f},{y + S * 0.25:.0f} L{x - S * 0.6:.0f},{y + S * 0.25:.0f} Q{x - S * 0.85:.0f},{y + S * 0.2:.0f} {x - S:.0f},{y - S * 0.3:.0f}Z" fill="{wood}"/>',
         f'<path d="M{x - S * 0.85:.0f},{y + S * 0.02:.0f} L{x + S * 0.85:.0f},{y - S * 0.05:.0f} L{x + S * 0.75:.0f},{y + S * 0.1:.0f} L{x - S * 0.75:.0f},{y + S * 0.12:.0f}Z" fill="{shade(wood, 0.7)}"/>']
    px = x + r.uniform(-0.3, 0.3) * S; y = y - S * 0.12; S = S * 1.25
    s.append(f'<rect x="{px - S * 0.08:.0f}" y="{y - S * 0.5:.0f}" width="{S * 0.16:.0f}" height="{S * 0.42:.0f}" fill="{dark}"/>')
    s.append(f'<path d="M{px - S * 0.25:.0f},{y - S * 0.48:.0f} L{px:.0f},{y - S * 0.68:.0f} L{px + S * 0.25:.0f},{y - S * 0.48:.0f}Z" fill="{hat}"/>')
    s.append(f'<path d="M{px + S * 0.1:.0f},{y - S * 0.4:.0f} L{px + S * 0.8:.0f},{y + S * 0.25:.0f} L{px + S * 0.76:.0f},{y + S * 0.29:.0f} L{px + S * 0.06:.0f},{y - S * 0.34:.0f}Z" fill="{dark}"/>')
    return s

def birds(r, n, col, y0=120, y1=380):
    s = []
    for k in range(n):
        x, y, S = r.uniform(100, 900), r.uniform(y0, y1), r.uniform(18, 34)
        s.append(f'<path d="M{x - S:.0f},{y - S * 0.3:.0f} Q{x - S * 0.4:.0f},{y - S * 0.45:.0f} {x:.0f},{y:.0f} Q{x + S * 0.4:.0f},{y - S * 0.45:.0f} {x + S:.0f},{y - S * 0.3:.0f} Q{x + S * 0.4:.0f},{y - S * 0.1:.0f} {x:.0f},{y + S * 0.18:.0f} Q{x - S * 0.4:.0f},{y - S * 0.1:.0f} {x - S:.0f},{y - S * 0.3:.0f}Z" fill="{col}"/>')
    return s

def house(x, y, S, wall, roof, win):
    return [f'<rect x="{x - S * 0.5:.0f}" y="{y - S * 0.5:.0f}" width="{S:.0f}" height="{S * 0.5:.0f}" fill="{wall}"/>',
            f'<rect x="{x - S * 0.3:.0f}" y="{y - S * 0.4:.0f}" width="{S * 0.22:.0f}" height="{S * 0.25:.0f}" fill="{win}"/>',
            f'<rect x="{x + S * 0.08:.0f}" y="{y - S * 0.4:.0f}" width="{S * 0.22:.0f}" height="{S * 0.25:.0f}" fill="{win}"/>',
            f'<path d="M{x - S * 0.68:.0f},{y - S * 0.48:.0f} L{x - S * 0.2:.0f},{y - S * 0.95:.0f} L{x + S * 0.2:.0f},{y - S * 0.95:.0f} L{x + S * 0.68:.0f},{y - S * 0.48:.0f}Z" fill="{roof}"/>']

def lantern(x, y, S, red, dark):
    return [f'<rect x="{x - 2:.0f}" y="{y - S * 1.2:.0f}" width="4" height="{S * 0.5:.0f}" fill="{dark}"/>', f'<ellipse cx="{x:.0f}" cy="{y - S * 0.4:.0f}" rx="{S * 0.32:.0f}" ry="{S * 0.42:.0f}" fill="{red}"/>',
            f'<rect x="{x - S * 0.18:.0f}" y="{y - S * 0.86:.0f}" width="{S * 0.36:.0f}" height="{S * 0.08:.0f}" fill="{dark}"/>', f'<rect x="{x - S * 0.18:.0f}" y="{y - S * 0.02:.0f}" width="{S * 0.36:.0f}" height="{S * 0.08:.0f}" fill="{dark}"/>']

def waterfall(r, x, y0, y1, w, cols):
    s = []
    for k in range(7):
        xx = x - w / 2 + w * k / 7; s.append(f'<rect x="{xx:.0f}" y="{y0:.0f}" width="{w / 7 + 1:.0f}" height="{y1 - y0:.0f}" fill="{cols[k % len(cols)]}"/>')
    for k in range(9): s.append(f'<circle cx="{x + r.uniform(-1, 1) * w * 0.8:.0f}" cy="{y1 + r.uniform(-10, 20):.0f}" r="{r.uniform(14, 28):.0f}" fill="{cols[0]}"/>')
    return s

def reeds(r, x, y, n, col, col2):
    s = []
    for k in range(n):
        xx = x + r.uniform(-60, 60); h = r.uniform(80, 170); b = r.uniform(-30, 30)
        s.append(f'<path d="M{xx - 4:.0f},{y:.0f} Q{xx + b * 0.5:.0f},{y - h * 0.6:.0f} {xx + b:.0f},{y - h:.0f} Q{xx + b * 0.5 + 6:.0f},{y - h * 0.6:.0f} {xx + 4:.0f},{y:.0f}Z" fill="{col if k % 2 else col2}"/>')
    return s

def snow(r, n, col):
    return [f'<circle cx="{r.uniform(40, 960):.0f}" cy="{r.uniform(40, 960):.0f}" r="{r.uniform(5, 10):.0f}" fill="{col}"/>' for _ in range(n)]

def frame(r, paper, red, ink):
    s = [f'<path d="M0,0H1000V1000H0Z M28,28V972H972V28Z" fill="{paper}" fill-rule="evenodd"/>']
    x = r.choice([60, 880]); s.append(f'<rect x="{x}" y="60" width="60" height="230" fill="{red}"/>'); s.append(f'<rect x="{x + 8}" y="68" width="44" height="214" fill="{paper}"/>')
    for k in range(4): s.append(f'<rect x="{x + 22}" y="{88 + k * 48}" width="16" height="30" fill="{ink}"/>')
    s.append(f'<rect x="{x + 6}" y="304" width="48" height="48" fill="{red}"/>')
    return s

SEASON = {
    'printemps': dict(sky=['#9cc3db', '#c3dbe6', '#eaf1ec', '#f6e8dc'], petal=['#f4b6c6', '#f8d3dc', '#ffffff'], leaf='#3f6b45', leaf2='#6e9a58', hill=['#7fa36a', '#5e8a54', '#3f6b45']),
    'ete': dict(sky=['#2f6ea6', '#6ea4cf', '#b6d6e8', '#f2ead2'], petal=['#f4b6c6', '#ffffff'], leaf='#2f5a3a', leaf2='#5f8f4a', hill=['#6c9a5a', '#4a7c48', '#2f5a3a']),
    'automne': dict(sky=['#e5a46a', '#f0c58e', '#f6e2b8', '#f2ead2'], petal=['#c8442f', '#e07a2f', '#e8b040'], leaf='#5a4a2a', leaf2='#8a7a3a', hill=['#c07a3a', '#9a5a2e', '#6b3f28']),
    'hiver': dict(sky=['#5a6b85', '#8293ab', '#b8c4d4', '#e4e8ee'], petal=['#ffffff', '#dde6ef'], leaf='#2f4a3f', leaf2='#ffffff', hill=['#dfe6ee', '#c4cfdc', '#a9b7c8']),
    'nuit': dict(sky=['#141c33', '#1f2b4a', '#2c3d63', '#40567f'], petal=['#e8d9a8', '#ffffff'], leaf='#1c2e2a', leaf2='#35504a', hill=['#2c3d55', '#223046', '#18233a']),
    'couchant': dict(sky=['#b8433a', '#e0703f', '#f0a050', '#f7d48a'], petal=['#f4b6c6', '#ffd0a0'], leaf='#3a3a2a', leaf2='#6a5a3a', hill=['#7a4a5a', '#5a3448', '#3a2238']),
}
SEAS = list(SEASON)
INK = '#2a2a33'; PAPER = '#efe2c4'; RED = '#c8442f'; DRED = '#8a2f2a'; BLUE = ['#1f3a5f', '#2b5c8a', '#5b8db8', '#a9c8dd']; WHITE = '#fbf8f0'

def scene(idx):
    r = random.Random(f'estampe-{idx}'); kind = idx % 10; sea_ = SEAS[(idx // 10 + idx * 3) % 6]; S = SEASON[sea_]; s = []
    s += sky(r, S['sky'], 640 if kind not in (1,) else 560)
    if kind == 0:  # Fuji au-dessus de la mer
        s += sun(r.choice([250, 750]), 220, 70, RED if sea_ != 'nuit' else '#f2e6c0')
        s += cloud(r, 80, 300, 420, 46, WHITE); s += cloud(r, 560, 360, 380, 40, '#f6dfe4')
        s += fuji(r, 500, 640, 760, 380, BLUE[1], WHITE, '#2f4f3a')
        s += sea(r, 640, BLUE[1:], BLUE[3]); s += boat(r, r.uniform(250, 750), 820, 60, '#8a6a4a', INK, '#e3cfa0')
    elif kind == 1:  # grande vague
        s += fuji(r, r.uniform(560, 700), 640, 260, 130, BLUE[1], WHITE)
        s += sea(r, 600, BLUE[1:3] + ['#7aa6c8'], BLUE[3])
        s += great_wave(r, r.uniform(330, 420), 560, 300, BLUE[0], BLUE[1], BLUE[2], WHITE)
        s += boat(r, 680, 760, 70, '#e3cfa0', INK, '#e3cfa0'); s += boat(r, 300, 880, 55, '#e3cfa0', INK, '#e3cfa0')
    elif kind == 2:  # pont rouge sur la rivière
        s += hills(r, 500, S['hill'][:2], 50)
        s += sea(r, 700, ['#5b8db8', '#4a7ca8', '#3a6a96'], '#a9c8dd')
        s += bridge(500, 690, 640, RED, DRED); s += reeds(r, 120, 1000, 9, S['leaf'], S['leaf2']); s += reeds(r, 880, 1000, 9, S['leaf'], S['leaf2'])
        s += lantern(160, 760, 90, RED, INK)
    elif kind == 3:  # pagode et cerisier
        s += sun(720, 230, 80, '#f2c0a0' if sea_ != 'nuit' else '#f2e6c0')
        s += hills(r, 560, S['hill'], 60)
        s += pagoda(r.uniform(380, 620), 820, 520, '#e8d6b0', INK, RED)
        s += branch(r, -10, 140, 1, 700, '#4a3428', S['petal'], RED, maple=sea_ == 'automne')
    elif kind == 4:  # torii dans l'eau
        s += sun(500, 300, 110, RED if sea_ not in ('nuit',) else '#f2e6c0', ['#f0a070'] if sea_ != 'nuit' else ['#4a5f88'])
        s += cloud(r, 60, 420, 360, 40, WHITE); s += cloud(r, 600, 460, 340, 36, WHITE)
        s += sea(r, 600, BLUE[1:], BLUE[3]); s += torii(500, 860, 420, RED, INK)
        s += birds(r, 5, INK)
    elif kind == 5:  # montagnes et lune
        s += sun(r.uniform(300, 700), 200, 90, '#f2e6c0', ['#d8cfa8'] if sea_ == 'nuit' else [])
        s += cloud(r, 100, 330, 500, 44, WHITE)
        s += hills(r, 430, ['#7a8aa8', '#5a6a8a', '#3a4a6a'], 110, 1.5); s += hills(r, 650, S['hill'], 50)
        for k in range(r.randint(2, 3)): s += pine(r, r.uniform(120, 880), 1000, r.uniform(300, 420), '#5a3a2a', S['leaf'], S['leaf2'])
        s += birds(r, 6, INK, 120, 300)
    elif kind == 6:  # village sous la neige / au bord de l'eau
        s += fuji(r, 700, 540, 520, 250, BLUE[2], WHITE)
        s += hills(r, 600, S['hill'][:2], 40)
        for k in range(r.randint(4, 6)): s += house(r.uniform(120, 880), r.uniform(800, 900), r.uniform(110, 150), '#e3cfa0', '#6b4a2f' if sea_ != 'hiver' else WHITE, INK)
        s += pine(r, r.choice([100, 900]), 1000, 380, '#5a3a2a', S['leaf'], S['leaf2'])
        if sea_ == 'hiver': s += snow(r, 80, WHITE)
    elif kind == 7:  # cascade
        s += hills(r, 380, ['#5a7a6a', '#3f5f50'], 120, 1.3)
        s += [P([(330, 300), (670, 300), (720, 1000), (280, 1000)], '#4a6a5a')]
        s += waterfall(r, 500, 260, 820, 200, [WHITE, '#cfe2ee', '#a9c8dd'])
        s += sea(r, 820, ['#5b8db8', '#3a6a96'], '#a9c8dd')
        s += pine(r, 200, 900, 420, '#5a3a2a', S['leaf'], S['leaf2']); s += pine(r, 820, 900, 380, '#5a3a2a', S['leaf'], S['leaf2'])
    elif kind == 8:  # bateaux au couchant
        s += sun(r.uniform(300, 700), 520, 140, '#f0d070' if sea_ != 'nuit' else '#f2e6c0', ['#e8a050', '#e07a40'])
        s += hills(r, 600, ['#6a4a5a', '#4a3448'], 40, 2.5)
        s += sea(r, 620, ['#d8784a', '#b85a3a', '#8a3f30'] if sea_ != 'nuit' else BLUE[1:], '#f0b070' if sea_ != 'nuit' else BLUE[3])
        for k in range(r.randint(3, 5)): s += boat(r, r.uniform(150, 850), r.uniform(700, 940), r.uniform(50, 80), '#5a3a2a', INK, '#e3cfa0')
        s += birds(r, 7, INK, 150, 380)
    else:  # érables / cerisiers en gros plan
        s += fuji(r, 500, 700, 620, 320, BLUE[1], WHITE, S['leaf'])
        s += sea(r, 700, BLUE[2:], BLUE[3])
        s += branch(r, 1010, 120, -1, 650, '#4a3428', S['petal'], RED, maple=sea_ in ('automne', 'couchant'))
        s += branch(r, -10, 600, 1, 420, '#4a3428', S['petal'], RED, maple=sea_ in ('automne', 'couchant'))
    s += frame(r, PAPER, RED, INK)
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">' + ''.join(s) + '</svg>'

def build(idx, game='coloadulte', th='estampes'):
    svg = scene(idx); tmp = f'/tmp/est_{idx}'
    open(tmp + '.svg', 'w').write(svg)
    subprocess.run(['rsvg-convert', '-w', '1000', '-h', '1000', '-b', 'white', tmp + '.svg', '-o', tmp + '.png'], check=True)
    img = np.array(Image.open(tmp + '.png').convert('RGB'))
    # couleurs exactes du dessin (aplats) → palette ; les pixels d'anticrénelage vont à la couleur la plus proche
    flat = img.reshape(-1, 3); u, cnt = np.unique(flat, axis=0, return_counts=True); pal = u[cnt > 400].astype(np.float32)
    lab = cv2.cvtColor(pal.astype(np.uint8)[None], cv2.COLOR_RGB2LAB)[0].astype(np.float32)
    keep = []
    for c in lab:
        if all(np.linalg.norm(c - k) > 6 for k in keep): keep.append(c)
    C = np.array(keep, np.float32)
    L = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    lbl = np.empty(len(L), np.int32)
    for i in range(0, len(L), 200000): lbl[i:i + 200000] = ((L[i:i + 200000, None] - C[None]) ** 2).sum(-1).argmin(1)
    Lb, palo = cleanup(lbl.reshape(1000, 1000).astype(np.uint8), C, 60, 1000, 1000)
    im = Image.fromarray(Lb, 'P'); fl = [v for c in palo for v in c]; im.putpalette(fl + [0] * (768 - len(fl)))
    d = f'{OUT}/{game}/{th}'; os.makedirs(d, exist_ok=True); im.save(f'{d}/{idx}.png', optimize=True)
    os.remove(tmp + '.svg'); os.remove(tmp + '.png')
    return len(palo)

if __name__ == '__main__':
    idxs = [int(x) for x in ONLY.split(',')] if ONLY else range(50)
    for i in idxs: print(i, build(i), flush=True)
