'use strict';
/* ===== Jeux de billes ===== */
const MB_COL = ['#ff5d73', '#4fa8ff', '#3fd68a', '#ffc53d'];
function drawMarble(c, x, y, r, col, alpha) {
  c.save(); c.globalAlpha = alpha === undefined ? 1 : alpha;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + r * 0.25, y + r * 0.35, r, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, shade(col));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y, r * 0.62, -2.6, -1.2); c.stroke();
  c.restore();
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.round(v * 0.45)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

/* ---------- MIXEUR DE BILLES ---------- */
const q0 = (v) => 120 - v * 13;
const MX_DEC = 420, MX_R = 26, MX_PUSH = 150; // zone où l'on peut tenir sa bille
const MX_MODES = [
  { k: 'cible', n: 'Plateau Cible', d: 'Chacun a 5 billes. Vise les zones à points (5, 3, 1) autour du trou, sans tomber dedans. Tu peux dégommer les billes des autres !' },
  { k: 'espace', n: 'Plateau Galaxie', d: 'Billes illimitées pendant 40 s ! Une bille qui s’arrête sur une planète marque ses points. Gare aux trous noirs.' },
  { k: 'monstre', n: 'Plateau Monstre', d: 'Billes illimitées pendant 40 s ! Nourris le monstre : chaque bille avalée quand il ouvre la bouche rapporte 1 point.' },
  { k: 'bowling', n: 'Plateau Bowling', d: 'Billes illimitées pendant 40 s ! Renverse les quilles du milieu : chaque quille tombée rapporte 1 point à celui qui l’a touchée en dernier.' },
  { k: 'billard', n: 'Plateau Billard', d: 'Billes illimitées pendant 40 s ! Pousse les boules numérotées dans les poches : 1 point par boule empochée. Attention, tes billes peuvent tomber aussi.' },
  { k: 'etoiles', n: 'Plateau Étoiles', d: 'Billes illimitées pendant 40 s ! Les champignons rebondissent fort : sers-t’en pour attraper les étoiles (1 point chacune).' },
  { k: 'glace', n: 'Plateau Banquise', d: 'Chacun a 5 billes. Ça glisse ! Vise les zones à points sans tomber à l’eau sur les bords ni dans le trou du milieu.' },
];
const MX_POCK = (H) => [[0, H / 2 - H * 0.2], [0, H / 2 + H * 0.2], [1000, H / 2 - H * 0.2], [1000, H / 2 + H * 0.2]];
const MX_BCOL = ['#f2c12e', '#2a5bd7', '#d92d2d', '#6a2fb0', '#f07b1d', '#1f8a3e', '#8a1f1f', '#222'];
defGame({
  id: 'mixeur', name: 'Mixeur de billes', icon: '🔮', cat: 'billes', min: 1, max: 4, target: 2, input: 'flick',
  grad: ['#7b5cff', '#ff6b9a'],
  tag: 'Pichenette sur 7 plateaux',
  how: 'Chacun lance ses billes depuis son coin : pose le doigt sur ta bille, pousse-la et lâche-la d’un geste vif vers la table. Plus le geste est rapide, plus la bille va loin. 7 plateaux tirés au hasard à chaque manche : Cible, Galaxie, Monstre, Bowling, Billard, Étoiles et Banquise.',
  // plein écran en portrait : la table occupe tout l'écran, chaque bille part juste au-dessus de la pastille de son joueur
  noCorners: true, // pas de pastilles : on pousse directement sa bille
  init(st) { st.target = st.players.length === 1 ? 3 : 2; const H = stretchH(24, 2.2); if (H > 1000) st.H = H; },
  // le joueur qui touche : celui dont la bille de départ est la plus proche du doigt
  flickSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const [lx, ly] = this.launchPt(p.seat, st), d = dist(x, y, lx, ly); if (d < bd) { bd = d; best = p.seat; } } return bd < 420 ? best : -1; },
  // position de la bille tenue au doigt (limitée à sa zone de départ)
  held(st, s, x, y) { const [lx, ly] = this.launchPt(s, st), d = dist(x, y, lx, ly), k = d > MX_PUSH ? MX_PUSH / d : 1; return [clamp(lx + (x - lx) * k, MX_R, 1000 - MX_R), clamp(ly + (y - ly) * k, MX_R, (st.H || 1000) - MX_R)]; },
  cy(st) { return (st.H || 1000) / 2; },
  round(st) {
    if (!st.bag || !st.bag.length) st.bag = shuffle(MX_MODES.map((_, i) => i)); // chaque plateau une fois avant de revoir le même
    const m = MX_MODES[st.bag.pop()]; st.mode = m.k; st.mname = m.n; st.mdesc = m.d;
    st.ms = []; st.t = 40; st.fx = []; st.mo = { a: 0, open: 0, ot: 0 };
    st.players.forEach((p) => { p.left = m.k === 'cible' || m.k === 'glace' ? 5 : 999; p.cd = 0; p.pts = 0; p._bt = rnd(0.8, 1.6); });
    const H0 = st.H || 1000, cy0 = H0 / 2;
    if (m.k === 'bowling') this.rack(st, 'pin');
    if (m.k === 'billard') this.rack(st, 'ball');
    if (m.k === 'etoiles') { st.bump = []; for (let i = 0; i < 5; i++) { let x, y, k = 0; do { x = rnd(230, 770); y = rnd(cy0 - 300, cy0 + 300); k++; } while (k < 60 && st.bump.some((b) => dist(x, y, b.x, b.y) < 170)); st.bump.push({ x, y, r: 46, f: 0 }); } st.stars = []; for (let i = 0; i < 3; i++) st.stars.push(this.starPos(st)); }
    if (m.k === 'espace') {
      st.pads = []; const vals = [5, 3, 3, 2, 2, 1, 1];
      const H = st.H || 1000;
      for (const v of vals) { let x, y, ok; let tries = 0; do { x = rnd(220, 780); y = H > 1000 ? rnd(520, H - 520) : rnd(220, 780); ok = st.pads.every((q) => dist(x, y, q.x, q.y) > q.r + 110) && dist(x, y, 500, H / 2) > 40 && st.players.every((pl) => { const [lx, ly] = this.launchPt(pl.seat, st); return dist(x, y, lx, ly) > q0(v) + 120; }); tries++; } while (!ok && tries < 200); st.pads.push({ x, y, r: q0(v), v }); }
      st.bh = [{ x: rnd(330, 670), y: H / 2 + rnd(-170, 170), r: 34 }];
    }
  },
  rack(st, kind) { // quilles ou boules au centre
    const cy = this.cy(st), n = kind === 'pin' ? 10 : 6, sp = MX_R * 2.25, rows = kind === 'pin' ? [1, 2, 3, 4] : [1, 2, 3]; let k = 0;
    rows.forEach((cnt, r) => { for (let i = 0; i < cnt && k < n; i++, k++) { const x = 500 + (i - (cnt - 1) / 2) * sp, y = cy - (rows.length - 1) * sp * 0.45 + r * sp * 0.9; st.ms.push({ x, y, vx: 0, vy: 0, o: -1, k: kind, ox: x, oy: y, n: k, age: 0, rest: 0, lt: -1 }); } });
  },
  starPos(st) { const cy = this.cy(st); let x, y, k = 0; do { x = rnd(180, 820); y = rnd(cy - 340, cy + 340); k++; } while (k < 60 && ((st.bump || []).some((b) => dist(x, y, b.x, b.y) < 110) || st.players.some((p) => { const [lx, ly] = this.launchPt(p.seat, st); return dist(x, y, lx, ly) < 200; }))); return { x, y }; },
  launchPt(seat, st) {
    st = st || E.st; const H = st && st.H;
    if (!H) return anchor(seat, 0.115);
    const right = seat === 1 || seat === 3, bottom = seat === 0 || seat === 3, m = 230; // dans le coin du joueur
    return [right ? 845 : 155, bottom ? H - m : m];
  },
  launch(st, s, vx, vy, px, py) {
    const p = st.players[s]; if (p.left <= 0 || p.cd > 0) return;
    let [lx, ly] = this.launchPt(s, st); const ix = 500 - lx, iy = this.cy(st) - ly;
    if (isFinite(px) && isFinite(py)) [lx, ly] = this.held(st, s, px, py);
    if (vx * ix + vy * iy <= 0) return;
    st.ms.push({ x: lx, y: ly, vx, vy, o: s, age: 0, rest: 0 }); p.left--; p.cd = st.mode === 'cible' ? 0.6 : 0.45; fx('hit');
  },
  zone(x, y, st) { const d = dist(x, y, 500, this.cy(st || E.st)); return d < 58 ? -1 : d < 135 ? 5 : d < 225 ? 3 : d < 330 ? 1 : 0; },
  botAim(st, p) {
    const [lx, ly] = this.launchPt(p.seat, st), cy = this.cy(st);
    let tx, ty;
    if (st.mode === 'cible') { const foe = p.bot === 3 && st.ms.find((m) => m.o !== p.seat && this.zone(m.x, m.y, st) >= 3); if (foe) { tx = foe.x; ty = foe.y; } else { const a = rnd(0, TAU), r = rnd(70, 120); tx = 500 + Math.cos(a) * r; ty = cy + Math.sin(a) * r; } }
    else if (st.mode === 'espace') { const pd = pick(st.pads.filter((q) => q.v >= 2)); tx = pd.x; ty = pd.y; }
    else if (st.mode === 'billard') { const t = pick(st.ms.filter((m) => m.o < 0)) || { x: 500, y: cy }, H = st.H || 1000, [px, py] = MX_POCK(H).reduce((a, q) => (dist(t.x, t.y, q[0], q[1]) < dist(t.x, t.y, a[0], a[1]) ? q : a)), L = dist(t.x, t.y, px, py) || 1; tx = t.x - ((px - t.x) / L) * MX_R * 1.8; ty = t.y - ((py - t.y) / L) * MX_R * 1.8; } // vise derrière la boule, vers la poche
    else if (st.mode === 'bowling') { const t = pick(st.ms.filter((m) => m.o < 0)) || { x: 500, y: cy }; tx = t.x; ty = t.y; }
    else if (st.mode === 'etoiles') { const t = pick(st.stars) || { x: 500, y: cy }; tx = t.x; ty = t.y; }
    else if (st.mode === 'glace') { const a = rnd(0, TAU), r = rnd(80, 120); tx = 500 + Math.cos(a) * r; ty = cy + Math.sin(a) * r; }
    else { const k = (dist(lx, ly, 500, cy) - 160) / 700; const a = st.mo.a + 0.9 * k; tx = 500 + Math.cos(a) * 160; ty = cy + Math.sin(a) * 160; }
    const err = [0, 0.16, 0.09, 0.04][p.bot], d = dist(lx, ly, tx, ty) * (1 + rnd(-err, err)), ang = Math.atan2(ty - ly, tx - lx) + rnd(-err, err) * 0.6;
    const v = Math.sqrt(2 * this.dec(st) * d) * (st.mode === 'monstre' ? 1.15 : st.mode === 'bowling' || st.mode === 'billard' ? 1.35 : 1);
    return [Math.cos(ang) * v, Math.sin(ang) * v];
  },
  dec(st) { return st.mode === 'glace' ? 95 : st.mode === 'billard' ? 330 : MX_DEC; },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (st.mode !== 'cible' && st.mode !== 'glace') st.t -= dt;
    for (const p of st.players) {
      p.cd = Math.max(0, p.cd - dt);
      if (p.bot && p.left > 0 && p.cd <= 0) { p._bt -= dt; if (p._bt <= 0) { const [vx, vy] = this.botAim(st, p); this.launch(st, p.seat, vx, vy); p._bt = st.mode === 'cible' ? rnd(1.2, 2.4) : rnd(0.7, 1.4); } }
    }
    for (const f of flicks) this.launch(st, f.seat, f.vx, f.vy, f.px, f.py);
    // monstre
    const mo = st.mo; mo.a += dt * 0.9; mo.ot += dt; if (mo.ot > (mo.open ? 1.6 : 1.1)) { mo.open = 1 - mo.open; mo.ot = 0; }
    const cy = this.cy(st), H = st.H || 1000, mx = 500 + Math.cos(mo.a) * 160, my = cy + Math.sin(mo.a) * 160;
    for (let sub = 0; sub < 2; sub++) {
      const h = dt / 2;
      for (const m of st.ms) {
        if (m.dead) continue;
        const v = Math.hypot(m.vx, m.vy);
        if (v > 0) { const nv = Math.max(0, v - this.dec(st) * (m.k === 'pin' ? 2.2 : 1) * h); m.vx *= nv / v; m.vy *= nv / v; }
        m.x += m.vx * h; m.y += m.vy * h;
        if (st.mode === 'glace' && (m.x < MX_R || m.x > 1000 - MX_R || m.y < MX_R || m.y > H - MX_R)) { m.dead = 1; st.fx.push({ x: clamp(m.x, 40, 960), y: clamp(m.y, 40, H - 40), e: '💦', t: 0.6 }); fx('splash'); continue; } // la banquise n'a pas de bords
        if (st.mode === 'glace' && dist(m.x, m.y, 500, cy) < 40) { m.dead = 1; st.fx.push({ x: 500, y: cy, e: '💦', t: 0.6 }); fx('splash'); continue; }
        if (st.mode === 'billard') { const pk = MX_POCK(H).find(([px, py]) => dist(m.x, m.y, px, py) < 62); if (pk) { m.dead = 1; if (m.o < 0) { if (m.lt >= 0) { st.players[m.lt].pts++; st.fx.push({ x: clamp(pk[0], 70, 930), y: clamp(pk[1], 70, H - 70), e: '+1', t: 0.8, c: MB_COL[m.lt] }); } fx('goal'); } else fx('fall'); continue; } }
        if (st.mode === 'etoiles') {
          for (const b of st.bump) { const d = dist(m.x, m.y, b.x, b.y); if (d < b.r + MX_R && d > 0) { const nx = (m.x - b.x) / d, ny = (m.y - b.y) / d, dot = m.vx * nx + m.vy * ny; if (dot < 0) { m.vx -= 2 * dot * nx; m.vy -= 2 * dot * ny; } const sp = Math.max(Math.hypot(m.vx, m.vy) * 1.25, 520); const vv = Math.hypot(m.vx, m.vy) || 1; m.vx = (m.vx / vv) * sp; m.vy = (m.vy / vv) * sp; m.x = b.x + nx * (b.r + MX_R); m.y = b.y + ny * (b.r + MX_R); b.f = 0.25; fx('bounce'); } } // champignon rebondissant
          if (m.o >= 0) st.stars.forEach((sr, i) => { if (dist(m.x, m.y, sr.x, sr.y) < 52) { st.players[m.o].pts++; st.fx.push({ x: sr.x, y: sr.y - 40, e: '+1', t: 0.8, c: MB_COL[m.o] }); fx('good'); st.stars[i] = this.starPos(st); } });
        }
        if (m.x < MX_R) { m.x = MX_R; m.vx = Math.abs(m.vx) * 0.75; } if (m.x > 1000 - MX_R) { m.x = 1000 - MX_R; m.vx = -Math.abs(m.vx) * 0.75; }
        if (m.y < MX_R) { m.y = MX_R; m.vy = Math.abs(m.vy) * 0.75; } if (m.y > H - MX_R) { m.y = H - MX_R; m.vy = -Math.abs(m.vy) * 0.75; }
        if (st.mode === 'cible' && dist(m.x, m.y, 500, cy) < 40) { m.dead = 1; st.fx.push({ x: 500, y: cy, e: '🕳️', t: 0.6 }); fx('fall'); }
        if (st.mode === 'espace') for (const b of st.bh) if (dist(m.x, m.y, b.x, b.y) < b.r) { m.dead = 1; st.fx.push({ x: b.x, y: b.y, e: '🌀', t: 0.6 }); fx('fall'); }
        if (st.mode === 'monstre') {
          const d = dist(m.x, m.y, mx, my);
          if (d < 70 + MX_R) {
            if (mo.open && d < 70) { m.dead = 1; st.players[m.o].pts++; st.fx.push({ x: mx, y: my - 80, e: '+1', t: 0.7, c: MB_COL[m.o] }); fx('chomp'); }
            else if (!mo.open) { const nx = (m.x - mx) / d, ny = (m.y - my) / d, dot = m.vx * nx + m.vy * ny; if (dot < 0) { m.vx -= 2 * dot * nx; m.vy -= 2 * dot * ny; } m.x = mx + nx * (70 + MX_R); m.y = my + ny * (70 + MX_R); fx('bounce'); }
          }
        }
      }
      const A = st.ms.filter((m) => !m.dead);
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
        const a = A[i], b = A[j], d = dist(a.x, a.y, b.x, b.y);
        if (d < 2 * MX_R && d > 0) {
          const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = (2 * MX_R - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv > 0) { a.vx -= rv * nx * 0.95; a.vy -= rv * ny * 0.95; b.vx += rv * nx * 0.95; b.vy += rv * ny * 0.95; if (rv > 80) fx('marble'); }
          if (a.o < 0 || b.o < 0) { const own = (q) => (q.o >= 0 ? q.o : q.lt); if (a.o < 0 && own(b) >= 0) a.lt = own(b); if (b.o < 0 && own(a) >= 0) b.lt = own(a); } // qui a touché en dernier
        }
      }
    }
    for (const m of st.ms) {
      if (m.dead) continue;
      m.age += dt;
      if (m.k === 'pin' && !m.fall && dist(m.x, m.y, m.ox, m.oy) > 22) { m.fall = 0.01; if (m.lt >= 0) { st.players[m.lt].pts++; st.fx.push({ x: m.x, y: m.y - 40, e: '+1', t: 0.8, c: MB_COL[m.lt] }); } fx('knock'); } // quille renversée
      if (m.fall) { m.fall += dt; if (m.fall > 0.5) m.dead = 1; continue; }
      if (m.o < 0) continue;
      if (Math.hypot(m.vx, m.vy) < 4) {
        m.vx = m.vy = 0; m.rest += dt;
        if (st.mode === 'espace' && m.rest > 0.25) { const pd = st.pads.find((q) => dist(m.x, m.y, q.x, q.y) < q.r); if (pd) { st.players[m.o].pts += pd.v; st.fx.push({ x: m.x, y: m.y - 50, e: '+' + pd.v, t: 0.8, c: MB_COL[m.o] }); fx('pop'); m.dead = 1; } else if (m.rest > 1.5) m.dead = 1; }
        if ((st.mode === 'monstre' || st.mode === 'bowling' || st.mode === 'billard' || st.mode === 'etoiles') && m.rest > 1.2) m.dead = 1;
      } else m.rest = 0;
    }
    st.ms = st.ms.filter((m) => !m.dead);
    if (st.mode === 'bowling' && !st.ms.some((m) => m.k === 'pin')) { this.rack(st, 'pin'); st.fx.push({ x: 500, y: cy - 120, e: '🎳', t: 0.8 }); } // nouvelle partie de quilles
    if (st.mode === 'billard' && st.ms.filter((m) => m.k === 'ball').length < 2) { st.ms = st.ms.filter((m) => m.k !== 'ball'); this.rack(st, 'ball'); }
    if (st.bump) for (const b of st.bump) b.f = Math.max(0, b.f - dt);
    st.fx.forEach((f) => (f.t -= dt)); st.fx = st.fx.filter((f) => f.t > 0);
    if (st.mode === 'cible' || st.mode === 'glace') { for (const p of st.players) p.pts = st.ms.filter((m) => m.o === p.seat).reduce((s, m) => s + Math.max(0, this.zone(m.x, m.y, st)), 0); }
    const done = st.mode === 'cible' || st.mode === 'glace' ? st.players.every((p) => p.left <= 0) && st.ms.every((m) => m.vx === 0 && m.vy === 0) : st.t <= 0;
    if (done) {
      const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat);
      win(st, ws, st.players.length === 1 ? st.mname + ' : ' + best + ' points' : ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité à ' + best + ' !', 2.6);
    }
  },
  draw(c, st) {
    const cy = this.cy(st), H = st.H || 1000;
    if (st.mode === 'cible') {
      bgGrad(c, '#f3e6d0', '#d8bf95');
      [[330, '#c9a36b'], [225, '#e6c58f'], [135, '#d98c5f'], [58, '#2b1b10']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(500, cy, r, 0, TAU); c.fill(); });
      c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(80,40,10,.5)';
      for (const [r, v] of [[96, 5], [180, 3], [278, 1]]) for (const a of [-Math.PI / 2, Math.PI / 2, 0, Math.PI]) c.fillText(v, 500 + Math.cos(a) * r, cy + Math.sin(a) * r);
    } else if (st.mode === 'espace') {
      bgGrad(c, '#1b1446', '#05030f');
      for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(i * 7 + st.time * 2)) + ')'; c.fillRect((i * 173) % 1000, (i * 97) % H, 3, 3); }
      if (st.pads) for (const q of st.pads) { const g = c.createRadialGradient(q.x - q.r * 0.3, q.y - q.r * 0.3, 4, q.x, q.y, q.r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, ['#7bdff2', '#b2f7ef', '#f7d6e0', '#f2b5d4', '#ffd166'][q.v - 1]); g.addColorStop(1, '#3a2b7a'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.font = `900 ${q.r * 0.7}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b1446'; c.fillText(q.v, q.x, q.y); }
      if (st.bh) for (const b of st.bh) { c.fillStyle = '#000'; c.shadowColor = '#b06bff'; c.shadowBlur = 30; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.shadowBlur = 0; }
    } else if (st.mode === 'bowling') {
      const g = c.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, '#d9a066'); g.addColorStop(0.5, '#f0c98f'); g.addColorStop(1, '#d9a066'); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
      c.strokeStyle = 'rgba(120,70,20,.22)'; c.lineWidth = 2; for (let x = 0; x < 1000; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(500, cy, 260, H * 0.45, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(120,60,20,.6)'; for (const a of [-0.6, -0.3, 0, 0.3, 0.6]) { c.beginPath(); c.moveTo(500 + a * 300, cy + 300); c.lineTo(500 + a * 300 - 14, cy + 330); c.lineTo(500 + a * 300 + 14, cy + 330); c.fill(); }
    } else if (st.mode === 'billard') {
      const g = c.createRadialGradient(500, cy, 100, 500, cy, H * 0.7); g.addColorStop(0, '#1f8a55'); g.addColorStop(1, '#0d4a2c'); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
      c.fillStyle = typeof feltPattern === 'function' ? feltPattern(c) : 'rgba(0,0,0,0)'; c.fillRect(0, 0, 1000, H);
      c.strokeStyle = '#5a3418'; c.lineWidth = 24; c.strokeRect(0, 0, 1000, H); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; c.beginPath(); c.arc(500, cy, 160, 0, TAU); c.stroke();
      for (const [px, py] of MX_POCK(H)) { c.fillStyle = '#3a220e'; c.beginPath(); c.arc(px, py, 64, 0, TAU); c.fill(); const pg = c.createRadialGradient(px, py, 5, px, py, 54); pg.addColorStop(0, '#000'); pg.addColorStop(1, '#1a1a1a'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, 52, 0, TAU); c.fill(); }
    } else if (st.mode === 'etoiles') {
      bgGrad(c, '#ffb3d9', '#7a3fb0');
      c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 173) % 1000, (i * 97) % H, 6 + (i % 4) * 4, 0, TAU); c.fill(); }
      for (const b of st.bump || []) { const k = 1 + b.f * 0.6; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x + 6, b.y + 12, b.r * k, b.r * 0.9 * k, 0, 0, TAU); c.fill(); const bg = c.createRadialGradient(b.x - 14, b.y - 16, 4, b.x, b.y, b.r * k); bg.addColorStop(0, '#fff'); bg.addColorStop(0.3, '#ff4f6d'); bg.addColorStop(1, '#a8122e'); c.fillStyle = bg; c.beginPath(); c.arc(b.x, b.y, b.r * k, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (const [dx, dy, r] of [[-16, -12, 9], [14, -18, 7], [10, 12, 10], [-14, 16, 6]]) { c.beginPath(); c.arc(b.x + dx * k, b.y + dy * k, r * k, 0, TAU); c.fill(); } }
      for (const sr of st.stars || []) emoji(c, '⭐', sr.x, sr.y + Math.sin(st.time * 4 + sr.x) * 6, 64, Math.sin(st.time * 2 + sr.y) * 0.2);
    } else if (st.mode === 'glace') {
      c.fillStyle = '#1b6aa8'; c.fillRect(0, 0, 1000, H); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = (i * 137 + (st.time || 0) * 20) % H; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 10, 700, y - 10, 1000, y); c.stroke(); }
      const ig = c.createRadialGradient(480, cy - 30, 50, 500, cy, 470); ig.addColorStop(0, '#ffffff'); ig.addColorStop(1, '#bfe4f7'); c.fillStyle = ig; c.beginPath(); c.moveTo(40, 60); c.lineTo(960, 40); c.lineTo(980, H - 60); c.lineTo(30, H - 40); c.closePath(); c.fill();
      if (typeof iceScratches === 'function') iceScratches(c, 1000, H);
      [[330, 'rgba(80,160,220,.25)'], [225, 'rgba(80,160,220,.35)'], [135, 'rgba(80,160,220,.5)'], [58, '#1b6aa8']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(500, cy, r, 0, TAU); c.fill(); });
      c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(20,70,120,.5)';
      for (const [r, v] of [[96, 5], [180, 3], [278, 1]]) for (const a of [-Math.PI / 2, Math.PI / 2, 0, Math.PI]) c.fillText(v, 500 + Math.cos(a) * r, cy + Math.sin(a) * r);
    } else {
      bgGrad(c, '#b9f0a0', '#5fa84a');
      c.fillStyle = 'rgba(255,60,60,.2)'; for (let i = 0; i < 1000; i += 100) for (let j = 0; j < H; j += 100) if ((i + j) % 200 === 0) c.fillRect(i, j, 100, 100);
      const mo = st.mo || { a: 0, open: 0 }, mx = 500 + Math.cos(mo.a) * 160, my = cy + Math.sin(mo.a) * 160;
      c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 6; c.beginPath(); c.arc(500, cy, 160, 0, TAU); c.stroke();
      c.fillStyle = '#7b5cff'; c.beginPath(); c.arc(mx, my, 70, 0, TAU); c.fill();
      if (mo.open) { c.fillStyle = '#3a0f2a'; c.beginPath(); c.ellipse(mx, my + 10, 46, 36, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(mx + k * 16 - 6, my - 22); c.lineTo(mx + k * 16 + 6, my - 22); c.lineTo(mx + k * 16, my - 8); c.fill(); } }
      else { c.strokeStyle = '#3a0f2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(mx - 34, my + 18); c.quadraticCurveTo(mx, my + 34, mx + 34, my + 18); c.stroke(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(mx - 24, my - 38, 16, 0, TAU); c.arc(mx + 24, my - 38, 16, 0, TAU); c.fill();
      c.fillStyle = '#000'; c.beginPath(); c.arc(mx - 24, my - 36, 7, 0, TAU); c.arc(mx + 24, my - 36, 7, 0, TAU); c.fill();
      if (mo.open) say(c, 'Miam ?', 0, 34, 'rgba(60,20,60,.7)', { noStroke: true, single: true });
    }
    if (!st.ms) return;
    for (const p of st.players) {
      const [lx, ly] = this.launchPt(p.seat, st);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(lx, ly, 48, 0, TAU); c.fill(); c.strokeStyle = MB_COL[p.seat]; c.lineWidth = 6; c.stroke();
      if (p.left > 0 && p.cd <= 0) {
        const d = E.drag && E.drag[p.seat];
        if (d && (E.mode === 'local' || p.seat === E.mySeat)) { const [hx, hy] = this.held(st, p.seat, ...toBoard(d.x, d.y)); c.strokeStyle = MB_COL[p.seat]; c.lineWidth = 4; c.setLineDash([8, 8]); c.beginPath(); c.arc(lx, ly, MX_PUSH, 0, TAU); c.stroke(); c.setLineDash([]); drawMarble(c, hx, hy, MX_R * 1.12, MB_COL[p.seat]); }
        else { drawMarble(c, lx, ly, MX_R, MB_COL[p.seat]); }
      }
      const [tx, ty] = st.H ? [lx + (lx < 500 ? 1 : -1) * 60, ly + (ly > cy ? 100 : -100)] : anchor(p.seat, 0.19); // vers le bord, hors du chemin de la bille
      c.save(); c.translate(tx, ty); c.rotate(viewRot(p.seat)); c.font = `900 32px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.5)'; c.fillStyle = '#fff';
      const t = (p.bot ? '🤖' : p.emo) + ' ' + p.pts + ' pts' + (st.mode === 'cible' || st.mode === 'glace' ? ' · ' + '●'.repeat(Math.max(0, p.left)) : ''); c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore();
    }
    for (const m of st.ms) {
      if (m.k === 'pin') { const k = m.fall ? Math.max(0, 1 - m.fall * 2) : 1; c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(m.x + 5, m.y + 8, MX_R, 0, TAU); c.fill(); const g = c.createRadialGradient(m.x - 8, m.y - 9, 2, m.x, m.y, MX_R); g.addColorStop(0, '#fff'); g.addColorStop(1, '#d6d0c4'); c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, MX_R * (m.fall ? 1 + m.fall : 1), 0, TAU); c.fill(); c.strokeStyle = '#d32f2f'; c.lineWidth = 5; c.beginPath(); c.arc(m.x, m.y, MX_R * 0.62, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(m.x, m.y, MX_R * 0.32, 0, TAU); c.fill(); c.restore(); }
      else if (m.k === 'ball') { drawMarble(c, m.x, m.y, MX_R, MX_BCOL[m.n % MX_BCOL.length]); c.fillStyle = '#fff'; c.beginPath(); c.arc(m.x, m.y, MX_R * 0.45, 0, TAU); c.fill(); c.fillStyle = '#111'; c.font = `900 ${MX_R * 0.6}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(m.n + 1), m.x, m.y + 1); }
      else drawMarble(c, m.x, m.y, MX_R, MB_COL[m.o]);
    }
    for (const f of st.fx) { c.globalAlpha = Math.min(1, f.t * 2); if (f.c) { c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.fillStyle = f.c; c.strokeStyle = '#000a'; c.lineWidth = 6; c.strokeText(f.e, f.x, f.y - (0.8 - f.t) * 60); c.fillText(f.e, f.x, f.y - (0.8 - f.t) * 60); } else emoji(c, f.e, f.x, f.y, 70); c.globalAlpha = 1; }
    if (st.phase === 'count') { say(c, st.mname, 140, 48, '#ffd84a'); }
    if (st.phase === 'play' && st.mode !== 'cible' && st.mode !== 'glace') say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)), -(H / 2 - 60), 36, '#fff', { single: true });
  },
});

/* ---------- LABYRINTHE ---------- */
const LB_C = 50, LB_R = 15;
function labCell(L, x, y) { const c = Math.floor(x / LB_C), r = Math.floor(y / LB_C); if (r < 0 || c < 0 || r > 19 || c > 19) return '#'; return L.g[r][c]; }
function labPath(L, sx, sy) {
  const sc = Math.floor(sx / LB_C), sr = Math.floor(sy / LB_C), prev = {}, q = [[sr, sc]]; prev[sr * 20 + sc] = -1; let end = null;
  while (q.length) { const [r, c] = q.shift(); if (L.g[r][c] === 'F') { end = r * 20 + c; break; } for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc, k = nr * 20 + nc; if (nr < 0 || nc < 0 || nr > 19 || nc > 19 || prev[k] !== undefined || '#O'.includes(L.g[nr][nc])) continue; prev[k] = r * 20 + c; q.push([nr, nc]); } }
  const path = []; while (end !== null && end !== -1) { path.unshift(end); end = prev[end]; } return path;
}
defGame({
  id: 'labyrinthe', vcenter: true, name: 'Labyrinthe', icon: '🌀', cat: 'billes', min: 1, max: 1, onlineMax: 4, humans: [1, 1], target: 6, input: 'stick', tilt: true, fixedView: true,
  grad: ['#c89b63', '#6b4423'],
  tag: '6 plateaux en bois',
  onlineOnly: 'Ici en solo. Pour faire la course à plusieurs, chacun sur son appareil : menu En ligne.',
  how: 'Penche ton téléphone ou ta tablette : le gyroscope fait rouler la bille (touche l’écran pour remettre l’horizon à zéro ; sinon, choisis le stick) pour faire rouler la bille jusqu’au drapeau 🏁 sans tomber dans les trous. Les fanions 🚩 sont des points de reprise. 6 plateaux de plus en plus durs !',
  init(st) { st.target = st.players.length === 1 ? LAB_LEVELS.length : 3; },
  round(st) {
    const L = LAB_LEVELS[st.round % LAB_LEVELS.length]; st.lv = st.round % LAB_LEVELS.length; st.lname = L.n; st.t = 0;
    let sx = 75, sy = 75; L.g.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'S') { sx = c * LB_C + 25; sy = r * LB_C + 25; } }));
    st.players.forEach((p) => { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.cx = sx; p.cy = sy; p.fall = 0; p.falls = 0; p.done = 0; p._pt = 0; p._path = null; });
  },
  update(st, dt, pr, held, taps, sticks) {
    const L = LAB_LEVELS[st.lv]; st.t += dt;
    for (const p of st.players) {
      if (p.done) continue;
      if (p.fall > 0) { p.fall -= dt; if (p.fall <= 0) { p.x = p.cx; p.y = p.cy; p.vx = p.vy = 0; } continue; }
      let ax, ay;
      if (p.bot) {
        p._pt -= dt; if (p._pt <= 0 || !p._path) { p._path = labPath(L, p.x, p.y); p._pt = 0.4; }
        const nx = p._path[Math.min(1, p._path.length - 1)];
        if (nx === undefined) { ax = ay = 0; } else { const tx = (nx % 20) * LB_C + 25, ty = Math.floor(nx / 20) * LB_C + 25, d = dist(tx, ty, p.x, p.y) || 1, sp = [0, 0.45, 0.6, 0.8][p.bot]; ax = ((tx - p.x) / d) * sp - p.vx * 0.004; ay = ((ty - p.y) / d) * sp - p.vy * 0.004; }
      } else { const s = sticks[p.seat]; ax = s.x; ay = s.y; }
      p.vx += ax * 1100 * dt; p.vy += ay * 1100 * dt;
      const f = Math.exp(-1.4 * dt); p.vx *= f; p.vy *= f;
      const sp = Math.hypot(p.vx, p.vy); if (sp > 650) { p.vx *= 650 / sp; p.vy *= 650 / sp; }
      for (let k = 0; k < 3; k++) {
        p.x += p.vx * dt / 3; p.y += p.vy * dt / 3;
        const c0 = Math.floor(p.x / LB_C), r0 = Math.floor(p.y / LB_C);
        for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) {
          if (r < 0 || c < 0 || r > 19 || c > 19 || L.g[r][c] !== '#') continue;
          const qx = clamp(p.x, c * LB_C, c * LB_C + LB_C), qy = clamp(p.y, r * LB_C, r * LB_C + LB_C), d = dist(p.x, p.y, qx, qy);
          if (d < LB_R && d > 0) {
            const nx = (p.x - qx) / d, ny = (p.y - qy) / d; p.x = qx + nx * LB_R; p.y = qy + ny * LB_R;
            const dot = p.vx * nx + p.vy * ny; if (dot < 0) { p.vx -= 1.45 * dot * nx; p.vy -= 1.45 * dot * ny; if (dot < -160) fx('knock'); }
          }
        }
      }
      const ch = labCell(L, p.x, p.y), hx = Math.floor(p.x / LB_C) * LB_C + 25, hy = Math.floor(p.y / LB_C) * LB_C + 25;
      if (ch === 'O' && dist(p.x, p.y, hx, hy) < 18) { p.fall = 0.8; p.falls++; p.hx = hx; p.hy = hy; fx('fall'); }
      else if (ch === 'C' && (p.cx !== hx || p.cy !== hy)) { p.cx = hx; p.cy = hy; fx('pop'); }
      else if (ch === 'F' && dist(p.x, p.y, hx, hy) < 26) {
        p.done = 1; fx('goal');
        const tm = st.t.toFixed(1);
        if (st.players.length === 1) {
          let rec = ''; try { DB.lab = DB.lab || {}; const b = DB.lab[st.lv]; if (!b || st.t < b) { DB.lab[st.lv] = +tm; saveDB(); rec = b ? ' · record !' : ''; } else rec = ' · record ' + b + ' s'; } catch (e) {}
          win(st, [p.seat], st.lname + ' : ' + tm + ' s' + rec, 2.6);
        } else win(st, [p.seat], pname(st, p.seat) + ' arrive en ' + tm + ' s !', 2.6);
        return;
      }
    }
    // les billes se cognent : on peut pousser celle de l'adversaire
    const act = st.players.filter((p) => !p.done && !(p.fall > 0));
    for (let a = 0; a < act.length; a++) for (let b = a + 1; b < act.length; b++) {
      const P = act[a], Q = act[b], dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy), m = LB_R * 2;
      if (d >= m || d === 0) continue;
      const nx = dx / d, ny = dy / d, ov = (m - d) / 2;
      P.x -= nx * ov; P.y -= ny * ov; Q.x += nx * ov; Q.y += ny * ov;
      const rv = (Q.vx - P.vx) * nx + (Q.vy - P.vy) * ny;
      if (rv < 0) { const j2 = -(1 + 0.85) * rv / 2; P.vx -= j2 * nx; P.vy -= j2 * ny; Q.vx += j2 * nx; Q.vy += j2 * ny; if (rv < -120) fx('marble'); }
    }
  },
  draw(c, st) {
    const L = LAB_LEVELS[st.lv || 0];
    const g = c.createLinearGradient(0, 0, 1000, 1000); g.addColorStop(0, '#e2b47a'); g.addColorStop(1, '#c48d52'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.strokeStyle = 'rgba(120,70,30,.12)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(0, i * 26 + Math.sin(i) * 8); c.bezierCurveTo(300, i * 26 + 14, 700, i * 26 - 10, 1000, i * 26 + 6); c.stroke(); }
    for (let r = 0; r < 20; r++) for (let k = 0; k < 20; k++) {
      const ch = L.g[r][k], x = k * LB_C, y = r * LB_C;
      if (ch === 'O') { c.fillStyle = '#4a2c12'; c.beginPath(); c.arc(x + 25, y + 25, 23, 0, TAU); c.fill(); c.fillStyle = '#0d0703'; c.beginPath(); c.arc(x + 25, y + 26, 19, 0, TAU); c.fill(); }
      else if (ch === 'F') { c.fillStyle = '#3fd68a'; c.beginPath(); c.arc(x + 25, y + 25, 24, 0, TAU); c.fill(); emoji(c, '🏁', x + 25, y + 25, 38); }
      else if (ch === 'C') emoji(c, '🚩', x + 25, y + 25, 30);
      else if (ch === 'S') { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.arc(x + 25, y + 25, 20, 0, TAU); c.stroke(); }
    }
    for (let r = 0; r < 20; r++) for (let k = 0; k < 20; k++) if (L.g[r][k] === '#') { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(k * LB_C + 6, r * LB_C + 8, LB_C, LB_C); }
    for (let r = 0; r < 20; r++) for (let k = 0; k < 20; k++) if (L.g[r][k] === '#') {
      const x = k * LB_C, y = r * LB_C; c.fillStyle = '#7a4a22'; c.fillRect(x, y, LB_C, LB_C);
      c.fillStyle = '#9a6332'; c.fillRect(x, y, LB_C, 6); c.fillRect(x, y, 6, LB_C);
    }
    const me = E.mode === 'local' ? 0 : E.mySeat;
    for (const p of st.players.slice().sort((a, b) => (a.seat === me) - (b.seat === me))) {
      if (p.x === undefined || p.done) continue;
      const a = p.seat === me ? 1 : 0.55;
      if (p.fall > 0) { const k = p.fall / 0.8; drawMarble(c, p.hx, p.hy, LB_R * k, MB_COL[p.seat], a * k); }
      else drawMarble(c, p.x, p.y, LB_R, MB_COL[p.seat], a);
    }
    if (st.phase === 'count') say(c, (st.lv + 1) + '. ' + st.lname, 150, 56, '#fff', { box: 'rgba(60,30,10,.7)' });
    if (st.phase === 'play') { const p = st.players.find((q) => q.seat === me) || st.players[0]; say(c, '⏱ ' + (st.t || 0).toFixed(1) + ' s   ·   chutes : ' + (p.falls || 0), -478, 26, '#fff', { single: true }); }
  },
});
