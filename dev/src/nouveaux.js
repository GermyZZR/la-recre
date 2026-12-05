'use strict';
/* ===== Tetris duel, Skyjo, Flip 7, 5000, Bataille corse, Coinche, Poker, Pili Pili ===== */

/* ---------- TETRIS DUEL ---------- */
const TT_W = 10, TT_H = 20;
const TT_P = { // pièces (cases d'une grille 4×4) et couleurs
  I: [[[0, 1], [1, 1], [2, 1], [3, 1]], '#3ad0f0'], O: [[[1, 0], [2, 0], [1, 1], [2, 1]], '#f7d33c'], T: [[[0, 1], [1, 1], [2, 1], [1, 0]], '#b45cf0'],
  S: [[[1, 0], [2, 0], [0, 1], [1, 1]], '#5ee05e'], Z: [[[0, 0], [1, 0], [1, 1], [2, 1]], '#f05858'], J: [[[0, 0], [0, 1], [1, 1], [2, 1]], '#4a7cf2'], L: [[[2, 0], [0, 1], [1, 1], [2, 1]], '#f2a03a'],
};
const TT_K = Object.keys(TT_P);
function ttCells(k, r) { let c = TT_P[k][0].map(([x, y]) => [x, y]); const n = k === 'I' ? 4 : k === 'O' ? 4 : 3; for (let i = 0; i < r % 4; i++) c = c.map(([x, y]) => [n - 1 - y, x]); return c; }
function ttFits(b, k, r, px, py) { return ttCells(k, r).every(([x, y]) => { const X = px + x, Y = py + y; return X >= 0 && X < TT_W && Y < TT_H && (Y < 0 || !b[Y * TT_W + X]); }); }
function ttEval(b) { // heuristique classique : hauteur, trous, irrégularités
  let agg = 0, holes = 0, bump = 0, prev = -1;
  for (let x = 0; x < TT_W; x++) { let h = 0, seen = false; for (let y = 0; y < TT_H; y++) { if (b[y * TT_W + x]) { if (!seen) { h = TT_H - y; seen = true; } } else if (seen) holes++; } agg += h; if (prev >= 0) bump += Math.abs(h - prev); prev = h; }
  return -0.51 * agg - 0.36 * holes * 2 - 0.18 * bump;
}
function ttClear(b) { let n = 0; for (let y = TT_H - 1; y >= 0; y--) { let full = true; for (let x = 0; x < TT_W; x++) if (!b[y * TT_W + x]) { full = false; break; } if (full) { b.splice(y * TT_W, TT_W); b.unshift(...new Array(TT_W).fill(0)); n++; y++; } } return n; }
defGame({
  id: 'tetris', name: 'Tetris duel', icon: '🟦', cat: 'modernes', min: 1, max: 4, humans: [1, 2], target: 3, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#5b4cff', '#14103a'],
  tag: 'Tes lignes tombent chez les autres',
  how: 'Fais glisser le doigt à gauche ou à droite pour déplacer la pièce, touche pour la tourner, glisse vite vers le bas pour la lâcher (ou garde le doigt vers le bas pour accélérer). Complète des lignes pour les effacer. En effaçant 2 lignes d’un coup, tu envoies 1 ligne de déchets à un adversaire, 3 lignes → 2, 4 lignes → 4 ! Celui dont la pile atteint le haut est éliminé. Seul : tiens le plus longtemps possible. Clavier : flèches, ↑ pour tourner, ↓ pour lâcher.',
  init(st) { st.H = stretchH(40, 2.1); },
  round(st) {
    st.t = 0;
    for (const p of st.players) { Object.assign(p, { b: new Array(TT_W * TT_H).fill(0), bag: [], k: null, r: 0, x: 3, y: -1, nx: null, fall: 0, lock: 0, inc: 0, lines: 0, alive: 1, fl: 0 }); p._plan = null; this.spawn(st, p); }
    st.drag = {};
  },
  nextK(p) { if (!p.bag.length) p.bag = shuffle(TT_K.slice()); return p.bag.pop(); },
  spawn(st, p) {
    p.k = p.nx || this.nextK(p); p.nx = this.nextK(p); p.r = 0; p.x = 3; p.y = -1; p.lock = 0; p.fall = 0; p._plan = null;
    if (!ttFits(p.b, p.k, p.r, p.x, p.y)) { p.alive = 0; fx('boom'); this.check(st); }
  },
  check(st) {
    const al = st.players.filter((q) => q.alive);
    if (st.players.length === 1) { if (!al.length) { st.over = true; win(st, [], st.players[0].lines + ' lignes effacées !', 3); } return; }
    if (al.length <= 1) win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' tient le plus longtemps !' : 'Égalité', 2.6);
  },
  place(st, p) {
    for (const [cx, cy] of ttCells(p.k, p.r)) { const X = p.x + cx, Y = p.y + cy; if (Y < 0) { p.alive = 0; fx('boom'); this.check(st); return; } p.b[Y * TT_W + X] = TT_K.indexOf(p.k) + 1; }
    const n = ttClear(p.b); p.lines += n;
    if (n) { fx(n >= 4 ? 'big' : 'good'); p.fl = 0.3; }
    else fx('tick');
    const send = [0, 0, 1, 2, 4][n];
    if (send && st.players.length > 1) { // on annule d'abord ses propres déchets en attente
      const cancel = Math.min(p.inc, send); p.inc -= cancel; const rest = send - cancel;
      if (rest) { const foes = st.players.filter((q) => q !== p && q.alive); if (foes.length) { const q = foes.sort((a, b) => b.lines - a.lines)[ri(0, foes.length - 1)]; q.inc += rest; q.hitT = 0.8; } }
    }
    if (!n && p.inc) { // les déchets arrivent
      const k = Math.min(p.inc, 8), hole = ri(0, TT_W - 1); p.inc -= k;
      for (let i = 0; i < k; i++) { p.b.splice(0, TT_W); const row = new Array(TT_W).fill(8); row[hole] = 0; p.b.push(...row); }
      fx('bad');
    }
    this.spawn(st, p);
  },
  move(st, p, dx, dr) { if (!p.alive || !p.k) return false; for (const kick of dr ? [0, -1, 1, -2, 2] : [0]) { if (ttFits(p.b, p.k, (p.r + dr) % 4, p.x + dx + kick, p.y)) { p.x += dx + kick; p.r = (p.r + dr) % 4; if (p.lock > 0) p.lock = Math.min(p.lock, 0.3); return true; } } return false; },
  drop(st, p) { while (ttFits(p.b, p.k, p.r, p.x, p.y + 1)) p.y++; this.place(st, p); },
  ghost(p) { let y = p.y; while (ttFits(p.b, p.k, p.r, p.x, y + 1)) y++; return y; },
  botPlan(p) {
    let best = null;
    for (let r = 0; r < 4; r++) for (let x = -2; x < TT_W; x++) {
      if (!ttFits(p.b, p.k, r, x, 0) && !ttFits(p.b, p.k, r, x, -1)) continue;
      let y = ttFits(p.b, p.k, r, x, 0) ? 0 : -1; while (ttFits(p.b, p.k, r, x, y + 1)) y++;
      const b = p.b.slice(); let ok = true; for (const [cx, cy] of ttCells(p.k, r)) { if (y + cy < 0) { ok = false; break; } b[(y + cy) * TT_W + x + cx] = 1; } if (!ok) continue;
      const n = ttClear(b), v = ttEval(b) + n * 0.76 * 3 + rnd(0, [0, 4, 1.2, 0.2][p.bot]);
      if (!best || v > best.v) best = { r, x, v };
    }
    return best || { r: 0, x: 3 };
  },
  bigCs(st) { const H = st.H || 1000; return Math.min(88, 900 / TT_W, (H - (st.players.length > 1 ? 330 : 30) - 150) / TT_H); },
  views(st) { // disposition : grands puits pour les joueurs qui regardent cet écran, petits pour les autres
    const H = st.H || 1000, big = E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat], small = st.players.map((p) => p.seat).filter((s) => !big.includes(s)), V = [];
    if (big.length <= 1) {
      const top = small.length ? 330 : 30, cs = Math.min(88, 900 / TT_W, (H - top - 150) / TT_H), w = cs * TT_W;
      if (big.length) V.push({ s: big[0], x: 500 - w / 2 - 60, y: top + 20, cs, rot: 0, area: [0, 0, 1000, H] });
      small.forEach((s, i) => { const c = 13.5, ww = c * TT_W; V.push({ s, x: 500 + (i - (small.length - 1) / 2) * 300 - ww / 2, y: 40, cs: c, small: 1 }); });
    } else {
      const half = H / 2, cs = Math.min(60, (half - 120) / TT_H, 640 / TT_W), w = cs * TT_W;
      big.slice(0, 2).forEach((s, i) => V.push({ s, x: 470 - w / 2, y: i ? half + 60 : 60, cs, rot: i || E.mode !== 'local' ? 0 : Math.PI, area: i ? [0, half, 1000, half] : [0, 0, 1000, half], top: !i }));
      small.concat(big.slice(2)).forEach((s, i) => { const c = 11, ww = c * TT_W; V.push({ s, x: 820 - ww / 2, y: i ? half + 60 + (i - 1) * 260 : 60, cs: c, small: 1 }); });
    }
    return V;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.drag || st.phase !== 'play') return;
    st.t += dt;
    const grav = Math.max(0.1, 0.75 - st.t * 0.005), V = this.views(st);
    for (const ev of raw) {
      if (ev.ty === 'kd') { const p = st.players[ev.seat >= 0 ? ev.seat : V.find((v) => !v.small)?.s ?? 0]; if (!p || !p.alive || p.bot) continue; const a = String(ev.id).split(':')[1]; if (a === 'left') this.move(st, p, -1, 0); else if (a === 'right') this.move(st, p, 1, 0); else if (a === 'jump') this.move(st, p, 0, 1); else if (a === 'act') this.drop(st, p); continue; }
      if (ev.ty === 'ku') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') {
        const v = ev.seat >= 0 ? { s: ev.seat, rot: 0, cs: this.bigCs(st) } : V.find((w) => !w.small && ev.y >= w.area[1] && ev.y <= w.area[1] + w.area[3]); if (!v) continue;
        const p = st.players[v.s]; if (!p.alive || p.bot) continue;
        st.drag[key] = { s: v.s, x: ev.x, y: ev.y, t: st.t, mx: 0, my: 0, rot: v.rot, cs: v.cs * 1.15, soft: 0 };
      } else if (ev.ty === 'm') {
        const d = st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.k) continue;
        let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; }
        while (dx - d.mx > d.cs) { d.mx += d.cs; this.move(st, p, 1, 0); } while (dx - d.mx < -d.cs) { d.mx -= d.cs; this.move(st, p, -1, 0); }
        while (dy - d.my > d.cs * 1.2) { d.my += d.cs * 1.2; if (ttFits(p.b, p.k, p.r, p.x, p.y + 1)) { p.y++; p.fall = 0; } d.soft = 1; }
        d.lx = ev.x; d.ly = ev.y;
      } else if (ev.ty === 'u') {
        const d = st.drag[key]; delete st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.k) continue;
        let dx = (ev.x || d.x) - d.x, dy = (ev.y || d.y) - d.y; if (d.rot) { dx = -dx; dy = -dy; } const T = st.t - d.t;
        if (Math.abs(dx) < d.cs * 0.6 && Math.abs(dy) < d.cs * 0.6 && T < 0.35) { this.move(st, p, 0, 1); fx('flip'); }
        else if (dy > d.cs * 2.5 && T < 0.3 && Math.abs(dy) > Math.abs(dx) * 1.5) this.drop(st, p);
      }
    }
    for (const p of st.players) {
      if (!p.alive || !p.k) continue;
      p.fl = Math.max(0, p.fl - dt); p.hitT = Math.max(0, (p.hitT || 0) - dt);
      if (p.bot) {
        if (!p._plan) { p._plan = this.botPlan(p); p._mt = 0; }
        p._mt -= dt;
        if (p._mt <= 0) {
          p._mt = [0, 0.16, 0.09, 0.05][p.bot];
          if (p.r !== p._plan.r) { if (!this.move(st, p, 0, 1)) p._plan.r = p.r; }
          else if (p.x !== p._plan.x) { if (!this.move(st, p, Math.sign(p._plan.x - p.x), 0)) p._plan.x = p.x; }
          else if (p.bot >= 2 || st.t % 1 < 0.5) { this.drop(st, p); continue; }
        }
      }
      if (ttFits(p.b, p.k, p.r, p.x, p.y + 1)) { p.lock = 0; p.fall += dt; if (p.fall >= grav) { p.fall = 0; p.y++; } }
      else { p.lock += dt; if (p.lock >= 0.5) this.place(st, p); }
      if (st.phase !== 'play') return;
    }
  },
  well(c, st, p, v) {
    const { x, y, cs } = v, w = cs * TT_W, h = cs * TT_H;
    c.save(); if (v.rot) { c.translate(500, v.area[1] + v.area[3] / 2); c.rotate(v.rot); c.translate(-500, -(v.area[1] + v.area[3] / 2)); }
    c.fillStyle = p.hitT > 0 ? 'rgba(255,80,80,.25)' : 'rgba(0,0,0,.45)'; rr(c, x - 6, y - 6, w + 12, h + 12, 10); c.fill();
    c.strokeStyle = SEATS[p.seat].c; c.lineWidth = v.small ? 3 : 5; rr(c, x - 6, y - 6, w + 12, h + 12, 10); c.stroke();
    if (!v.small) { c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (let i = 1; i < TT_W; i++) { c.beginPath(); c.moveTo(x + i * cs, y); c.lineTo(x + i * cs, y + h); c.stroke(); } }
    const cell = (cx, cy, col, a) => { if (cy < 0) return; c.globalAlpha = a || 1; c.fillStyle = col; c.fillRect(x + cx * cs + 1, y + cy * cs + 1, cs - 2, cs - 2); if (!v.small) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + cx * cs + 1, y + cy * cs + 1, cs - 2, cs * 0.18); } c.globalAlpha = 1; };
    for (let i = 0; i < TT_W * TT_H; i++) { const k = p.b[i]; if (k) cell(i % TT_W, (i / TT_W) | 0, k === 8 ? '#7d7d8c' : TT_P[TT_K[k - 1]][1]); }
    if (p.alive && p.k) {
      const col = TT_P[p.k][1]; if (!v.small) { const gy = this.ghost(p); for (const [cx, cy] of ttCells(p.k, p.r)) cell(p.x + cx, gy + cy, col, 0.22); }
      for (const [cx, cy] of ttCells(p.k, p.r)) cell(p.x + cx, p.y + cy, col);
    }
    if (p.fl > 0) { c.fillStyle = `rgba(255,255,255,${p.fl})`; c.fillRect(x, y, w, h); }
    if (p.inc) { c.fillStyle = '#ff5a5a'; const hh = Math.min(h, p.inc * cs); c.fillRect(x - 6 - (v.small ? 6 : 12), y + h - hh, v.small ? 5 : 9, hh); }
    // tête du joueur, prochaine pièce, lignes
    emoji(c, p.bot ? '🤖' : p.emo, x + w / 2, y - (v.small ? 0 : 0) + h + (v.small ? 22 : 40), v.small ? 26 : 44, 0);
    c.fillStyle = '#fff'; c.font = `900 ${v.small ? 20 : 30}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.lines + ' lignes', x + w / 2, y + h + (v.small ? 46 : 84));
    if (!v.small && p.nx) { const q = cs * 0.55, nx0 = x + w + 26; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, nx0, y, q * 4 + 20, q * 3 + 20, 10); c.fill(); for (const [cx, cy] of ttCells(p.nx, 0)) { c.fillStyle = TT_P[p.nx][1]; c.fillRect(nx0 + 10 + cx * q, y + 10 + cy * q, q - 2, q - 2); } }
    if (!p.alive) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x, y, w, h); emoji(c, '💀', x + w / 2, y + h / 2, v.small ? 50 : 120, 0); }
    c.restore();
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#221a5e'); g.addColorStop(1, '#0b0820'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.drag) return;
    for (const v of this.views(st)) { const p = st.players[v.s]; if (p && p.b) this.well(c, st, p, v); }
  },
});

/* ---------- SKYJO ---------- */
const SK_COL = (v) => v < 0 ? ['#3b4fd8', '#fff'] : v === 0 ? ['#7fd3f7', '#123'] : v <= 4 ? ['#5cc85c', '#fff'] : v <= 8 ? ['#f5d23d', '#3a2a00'] : ['#e8503a', '#fff'];
function skCard(c, x, y, w, h, cd, o) {
  o = o || {}; c.save(); if (o.glow) { c.shadowColor = '#fff'; c.shadowBlur = 24; }
  if (!cd || !cd.up) { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#1d3d7a'); g.addColorStop(1, '#0f1f45'); c.fillStyle = g; rr(c, x, y, w, h, w * 0.14); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; rr(c, x + 5, y + 5, w - 10, h - 10, w * 0.1); c.stroke(); c.font = `900 ${w * 0.3}px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.5)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x + w / 2, y + h / 2); }
  else { const [bg, fg] = SK_COL(cd.v); c.fillStyle = bg; rr(c, x, y, w, h, w * 0.14); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * 0.36, h * 0.3, 0, 0, TAU); c.fill(); c.fillStyle = fg; c.font = `900 ${w * 0.46}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cd.v, x + w / 2, y + h / 2 + 2); c.font = `900 ${w * 0.16}px ${FONT}`; c.fillText(cd.v, x + w * 0.18, y + h * 0.13); }
  if (o.sel) { c.strokeStyle = '#fff'; c.lineWidth = 6; rr(c, x - 4, y - 4, w + 8, h + 8, w * 0.16); c.stroke(); }
  c.restore();
}
defGame({
  id: 'skyjo', name: 'Skyjo', icon: '🌤️', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#4a90e2', '#1a2f6b'],
  tag: 'Le moins de points possible',
  how: 'Chacun a 12 cartes face cachée (de −2 à 12) et en retourne 2 au départ. À ton tour : prends la carte de la défausse ou pioche. Échange-la avec une de tes cartes (cachée ou visible) ; si tu as pioché, tu peux aussi la jeter et retourner une de tes cartes cachées. 3 cartes identiques visibles dans une colonne disparaissent ! Quand quelqu’un a tout retourné, les autres jouent un dernier tour. S’il n’a pas le score le plus bas de la manche, ses points sont doublés. À 100 points, le plus petit total gagne.',
  init(st) { st.H = stretchH(40, 2); st.tot = st.players.map(() => 0); },
  round(st) {
    const deck = []; for (let i = 0; i < 5; i++) deck.push(-2); for (let i = 0; i < 10; i++) deck.push(-1); for (let i = 0; i < 15; i++) deck.push(0); for (let v = 1; v <= 12; v++) for (let i = 0; i < 10; i++) deck.push(v);
    shuffle(deck); st.deck = deck; st.disc = [deck.pop()];
    for (const p of st.players) { p.g = []; for (let i = 0; i < 12; i++) p.g.push({ v: deck.pop(), up: 0 }); p.nr = 0; p.rs = null; }
    st.stage = 'reveal'; st.order = plOrder(st); st.hold = null; st.from = null; st.ender = -1; st.left = -1; st.msg = 'Chacun retourne 2 cartes'; st._bt = rnd(0.6, 1); st.res = null;
  },
  vis(p) { return p.g.reduce((a, c) => a + (c && c.up ? c.v : 0), 0); },
  lay(st, s) {
    const H = st.H || 1000, n = st.players.length, mid = 300, top = s === 1 || s === 2, two = n === 2;
    const areaH = (H - mid) / 2 - 20, areaW = two ? 960 : 480, cw = Math.min((areaW - 40) / 4 - 10, (areaH - 110) / 3 / 1.38 - 10), ch = cw * 1.38;
    const gw = cw * 4 + 30, gh = ch * 3 + 20, cx = two ? 500 : (s === 0 || s === 2) ? 250 : 750, cy = top ? 20 + areaH / 2 + 30 : H - 20 - areaH / 2 - 30;
    return { x: cx - gw / 2, y: cy - gh / 2, cw, ch, gw, gh, cx, cy, rot: E.mode === 'local' && top ? Math.PI : 0 };
  },
  slot(L, i) { return [L.x + (i % 4) * (L.cw + 10), L.y + ((i / 4) | 0) * (L.ch + 10)]; },
  hitSlot(st, s, t) {
    const L = this.lay(st, s); let x = t.x, y = t.y; if (L.rot) { x = 2 * L.cx - x; y = 2 * L.cy - y; }
    for (let i = 0; i < 12; i++) { const [sx, sy] = this.slot(L, i); if (st.players[s].g[i] && x >= sx && x <= sx + L.cw && y >= sy && y <= sy + L.ch) return i; } return -1;
  },
  piles(st) { const H = st.H || 1000, cy = H / 2; return { deck: [300, cy - 95, 130, 180], disc: [460, cy - 95, 130, 180], hold: [680, cy - 95, 130, 180] }; },
  inR(r, t) { return t.x >= r[0] && t.x <= r[0] + r[2] && t.y >= r[1] && t.y <= r[1] + r[3]; },
  cols(st, p) { // colonnes de 3 identiques visibles → défausse
    for (let c = 0; c < 4; c++) { const a = [c, c + 4, c + 8].map((i) => p.g[i]); if (a.every((x) => x && x.up) && a[0].v === a[1].v && a[1].v === a[2].v) { for (const i of [c, c + 4, c + 8]) { st.disc.push(p.g[i].v); p.g[i] = null; } st.msg = pname(st, p.seat) + ' élimine une colonne !'; fx('good'); } }
  },
  endTurn(st, p) {
    this.cols(st, p); st.hold = null; st.from = null;
    if (st.ender < 0 && p.g.every((c) => !c || c.up)) { st.ender = p.seat; st.left = st.players.length - 1; st.msg = pname(st, p.seat) + ' a tout retourné : dernier tour !'; fx('big'); }
    else if (st.ender >= 0) st.left--;
    if (st.ender >= 0 && st.left <= 0) { this.score(st); return; }
    st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; st.stage = 'pick'; st._bt = rnd(0.8, 1.3);
    if (!st.deck.length) { const top = st.disc.pop(); st.deck = shuffle(st.disc); st.disc = [top]; }
  },
  score(st) {
    for (const p of st.players) for (const c of p.g) if (c) c.up = 1;
    for (const p of st.players) this.cols(st, p);
    const rs = st.players.map((p) => this.vis(p)), low = Math.min(...rs);
    st.players.forEach((p, i) => { let r = rs[i]; if (p.seat === st.ender && r > 0 && rs.some((x, j) => j !== i && x <= r)) { r *= 2; p.dbl = 1; } else p.dbl = 0; p.rs = r; st.tot[i] += r; p.score = st.tot[i]; });
    void low;
    const best = Math.min(...st.tot);
    if (Math.max(...st.tot) >= 100) { const ws = st.players.filter((p, i) => st.tot[i] === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + best + ' points !', 4, false); return; }
    st.stage = 'score'; win(st, [], 'Fin de manche', 4, false);
  },
  bot(st, p) {
    const lv = p.bot, hidden = p.g.map((c, i) => c && !c.up ? i : -1).filter((i) => i >= 0);
    const worst = () => { let b = -1, bv = -99; p.g.forEach((c, i) => { if (c && c.up && c.v > bv) { bv = c.v; b = i; } }); return [b, bv]; };
    const colFit = (v) => { for (let c = 0; c < 4; c++) { const a = [c, c + 4, c + 8]; const ups = a.filter((i) => p.g[i] && p.g[i].up && p.g[i].v === v); if (ups.length === 2) { const o = a.find((i) => p.g[i] && !(p.g[i].up && p.g[i].v === v)); if (o !== undefined) return o; } } return -1; };
    const target = (v) => { const cf = colFit(v); if (cf >= 0 && lv >= 2) return cf; const [w, wv] = worst(); if (wv > v + (lv >= 2 ? 2 : 3)) return w; if (v <= (lv >= 2 ? 4 : 3) && hidden.length) return pick(hidden); return -1; };
    const top = st.disc[st.disc.length - 1], ti = target(top);
    if (ti >= 0 && Math.random() > [0, 0.25, 0.08, 0][lv]) return { take: 'disc', at: ti };
    const v = st.deck[st.deck.length - 1], di = target(v);
    if (di >= 0) return { take: 'deck', at: di };
    if (st.ender >= 0 && hidden.length === 1) { const [w] = worst(); return { take: 'deck', at: v < 6 ? hidden[0] : w }; }
    return { take: 'deck', at: -1, flip: hidden.length ? pick(hidden) : -1 };
  },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    const P = this.piles(st);
    if (st.stage === 'reveal') {
      for (const p of st.players) if (p.bot && p.nr < 2) { p._rv = (p._rv || rnd(0.4, 1.2)) - dt; if (p._rv <= 0) { const h = p.g.map((c, i) => c.up ? -1 : i).filter((i) => i >= 0); p.g[pick(h)].up = 1; p.nr++; p._rv = rnd(0.3, 0.8); fx('flip'); } }
      for (const t of taps) for (const p of st.players) { if (p.bot || p.nr >= 2 || (t.seat >= 0 && t.seat !== p.seat)) continue; const i = this.hitSlot(st, p.seat, t); if (i >= 0 && !p.g[i].up) { p.g[i].up = 1; p.nr++; fx('flip'); } }
      if (st.players.every((p) => p.nr >= 2)) { const best = st.players.slice().sort((a, b) => this.vis(b) - this.vis(a))[0]; st.turn = best.seat; st.stage = 'pick'; st.msg = pname(st, best.seat) + ' commence (plus grand total)'; st._bt = 1; }
      return;
    }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      if (st.stage === 'pick') { st._plan = this.bot(st, p); if (st._plan.take === 'disc') { st.hold = st.disc.pop(); st.from = 'disc'; } else { st.hold = st.deck.pop(); st.from = 'deck'; } fx('flip'); st.stage = 'hold'; st._bt = rnd(0.7, 1.1); return; }
      if (st.stage === 'hold') { const pl = st._plan, at = pl.at;
        if (at >= 0) { const old = p.g[at]; st.disc.push(old.v); p.g[at] = { v: st.hold, up: 1 }; fx('pop'); this.endTurn(st, p); return; }
        st.disc.push(st.hold); st.hold = null; if (pl.flip >= 0) { p.g[pl.flip].up = 1; fx('flip'); } this.endTurn(st, p); return; }
      return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (st.stage === 'pick') { if (this.inR(P.deck, t)) { st.hold = st.deck.pop(); st.from = 'deck'; st.stage = 'hold'; fx('flip'); return; } if (this.inR(P.disc, t)) { st.hold = st.disc.pop(); st.from = 'disc'; st.stage = 'hold'; fx('flip'); return; } continue; }
      if (st.stage === 'hold') {
        if (st.from === 'deck' && this.inR(P.disc, t)) { st.disc.push(st.hold); st.hold = null; st.stage = 'flip'; fx('tap'); return; }
        const i = this.hitSlot(st, p.seat, t); if (i >= 0) { const old = p.g[i]; st.disc.push(old.v); p.g[i] = { v: st.hold, up: 1 }; fx('pop'); this.endTurn(st, p); return; }
        continue;
      }
      if (st.stage === 'flip') { const i = this.hitSlot(st, p.seat, t); if (i >= 0 && !p.g[i].up) { p.g[i].up = 1; fx('flip'); this.endTurn(st, p); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a5bb0'); g.addColorStop(1, '#13275a'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.order) return;
    const P = this.piles(st), cur = st.players[st.turn];
    for (const p of st.players) {
      const L = this.lay(st, p.seat), act = st.stage !== 'reveal' && p === cur && st.phase === 'play';
      c.save(); if (L.rot) { c.translate(L.cx, L.cy); c.rotate(L.rot); c.translate(-L.cx, -L.cy); }
      c.fillStyle = act ? SEATS[p.seat].c + '55' : 'rgba(0,0,0,.25)'; rr(c, L.x - 16, L.y - 74, L.gw + 32, L.gh + 90, 24); c.fill(); if (act) { c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 5; c.stroke(); }
      emoji(c, p.bot ? '🤖' : p.emo, L.x + 22, L.y - 40, 40, 0); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      const i = st.players.indexOf(p); c.fillText(p.name.slice(0, 8) + ' · ' + st.tot[i] + ' pts' + (p.rs !== null && st.stage === 'score' ? '  (+' + p.rs + (p.dbl ? ' ×2' : '') + ')' : '  (visible : ' + this.vis(p) + ')'), L.x + 52, L.y - 38);
      const can = act && !cur.bot && (st.stage === 'hold' || st.stage === 'flip');
      for (let k = 0; k < 12; k++) { const cd = p.g[k], [x, y] = this.slot(L, k); if (!cd) { c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3; rr(c, x, y, L.cw, L.ch, 14); c.stroke(); continue; } skCard(c, x, y, L.cw, L.ch, cd, { glow: (can && (st.stage === 'hold' || !cd.up)) || (st.stage === 'reveal' && !p.bot && p.nr < 2 && !cd.up) }); }
      c.restore();
    }
    // pioche, défausse, carte en main
    const top = st.disc[st.disc.length - 1], my = st.phase === 'play' && st.stage !== 'reveal' && !cur.bot;
    skCard(c, ...P.deck, null, { glow: my && st.stage === 'pick' }); c.fillStyle = '#fff'; c.font = `800 22px ${FONT}`; c.textAlign = 'center'; c.fillText('Pioche', P.deck[0] + 65, P.deck[1] + 206);
    if (top !== undefined) skCard(c, ...P.disc, { v: top, up: 1 }, { glow: my && (st.stage === 'pick' || (st.stage === 'hold' && st.from === 'deck')) }); c.fillStyle = '#fff'; c.fillText(my && st.stage === 'hold' && st.from === 'deck' ? 'Jeter ici' : 'Défausse', P.disc[0] + 65, P.disc[1] + 206);
    if (st.hold !== null && st.hold !== undefined) { skCard(c, ...P.hold, { v: st.hold, up: 1 }, { sel: 1 }); c.fillStyle = '#fff'; c.fillText('En main', P.hold[0] + 65, P.hold[1] + 206); }
    const hint = st.stage === 'reveal' ? 'Chacun retourne 2 de ses cartes' : cur.bot ? '🤖 ' + cur.name + ' joue…' : st.stage === 'pick' ? cur.emo + ' ' + cur.name + ' : pioche ou prends la défausse' : st.stage === 'hold' ? (st.from === 'deck' ? 'Échange avec une de tes cartes, ou jette-la' : 'Échange avec une de tes cartes') : st.stage === 'flip' ? 'Retourne une de tes cartes cachées' : '';
    if (st.phase === 'play') { c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 60, H / 2 + 115, 880, 56, 28); c.fill(); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.fillText(hint, 500, H / 2 + 145); if (st.msg) { c.fillStyle = '#ffe08a'; c.font = `800 24px ${FONT}`; c.fillText(st.msg, 500, H / 2 - 125); } }
  },
});

/* ---------- FLIP 7 ---------- */
function f7Deck() { const d = [{ t: 'n', v: 0 }]; for (let v = 1; v <= 12; v++) for (let i = 0; i < v; i++) d.push({ t: 'n', v }); for (const v of [2, 4, 6, 8, 10]) d.push({ t: 'm', v }); d.push({ t: 'x2' }); for (let i = 0; i < 3; i++) d.push({ t: 'f' }, { t: '3' }, { t: 'sc' }); return shuffle(d); }
function f7Card(c, x, y, w, h, cd, dim) {
  const [bg, fg, txt] = cd.t === 'n' ? [['#fff3d6', '#c9a227', '#9ad1ff', '#7ee0a0', '#ffb2a8', '#d9b3ff'][cd.v % 6], '#222', String(cd.v)] : cd.t === 'm' ? ['#ff9f43', '#fff', '+' + cd.v] : cd.t === 'x2' ? ['#ffd84a', '#5a3b00', '×2'] : cd.t === 'f' ? ['#7fd8ff', '#0a3550', '❄️'] : cd.t === '3' ? ['#ff6b9a', '#fff', '3️⃣'] : ['#ff5a5a', '#fff', '❤️'];
  c.save(); c.globalAlpha = dim ? 0.35 : 1; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 3, y + 5, w, h, 12); c.fill(); c.fillStyle = bg; rr(c, x, y, w, h, 12); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = fg; c.font = `900 ${w * (txt.length > 2 ? 0.36 : 0.5)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w / 2, y + h / 2 + 2); c.restore();
}
const F7_NAME = { f: '❄️ Gel', 3: '3️⃣ Pioche-trois', sc: '❤️ Seconde chance' };
defGame({
  id: 'flip7', name: 'Flip 7', icon: '7️⃣', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#ff5f9e', '#5a1f8a'],
  tag: 'Retourne sans doublon',
  how: 'À ton tour : « Encore » pour retourner une carte, ou « Stop » pour mettre tes points à l’abri. Si tu retournes un nombre que tu as déjà : perdu, 0 point pour la manche ! 7 nombres différents = FLIP 7 : +15 et la manche s’arrête. Cartes bonus : +2 à +10, ×2 (double tes nombres). Cartes action : ❄️ Gel (le joueur choisi s’arrête et garde ses points), 3️⃣ Pioche-trois (le joueur choisi retourne 3 cartes d’un coup), ❤️ Seconde chance (annule un doublon). Le premier à 200 points gagne.',
  init(st) { st.H = stretchH(40, 2); st.tot = st.players.map(() => 0); st.deck = f7Deck(); st.dealer = -1; },
  round(st) {
    st.order = plOrder(st); st.dealer = (st.dealer + 1) % st.order.length;
    for (const p of st.players) { p.cards = []; p.st = 'in'; p.sc = 0; }
    st.dealQ = st.order.slice(st.dealer).concat(st.order.slice(0, st.dealer)); st.turn = st.dealQ[st.dealQ.length - 1]; st._nt = 0;
    st.pending = null; st.f3 = null; st.msg = ''; st._bt = 0.6; st.ended = false; st.last = null;
  },
  draw1(st) { if (!st.deck.length) st.deck = f7Deck(); return st.deck.pop(); },
  nums(p) { return p.cards.filter((c) => c.t === 'n').map((c) => c.v); },
  pts(p) { if (p.st === 'bust') return 0; const n = this.nums(p).reduce((a, b) => a + b, 0) * (p.cards.some((c) => c.t === 'x2') ? 2 : 1); return n + p.cards.filter((c) => c.t === 'm').reduce((a, c) => a + c.v, 0) + (p.st === 'f7' ? 15 : 0); },
  active(st) { return st.order.filter((s) => st.players[s].st === 'in'); },
  give(st, s, cd) { // une carte arrive devant s ; renvoie false si elle demande un choix
    const p = st.players[s]; st.last = { s, cd, t: 0.6 };
    if (cd.t === 'n') {
      if (this.nums(p).includes(cd.v)) {
        if (p.sc) { p.sc = 0; p.cards = p.cards.filter((c) => c.t !== 'sc'); st.msg = pname(st, s) + ' : seconde chance utilisée !'; fx('good'); return true; }
        p.st = 'bust'; p.cards.push(cd); st.msg = pname(st, s) + ' retourne un deuxième ' + cd.v + ' : perdu !'; fx('boom'); return true;
      }
      p.cards.push(cd); fx('flip');
      if (new Set(this.nums(p)).size >= 7) { p.st = 'f7'; st.msg = '🎉 FLIP 7 pour ' + pname(st, s) + ' ! +15'; fx('big'); st.ended = true; }
      return true;
    }
    if (cd.t === 'm' || cd.t === 'x2') { p.cards.push(cd); fx('pop'); return true; }
    if (cd.t === 'sc') {
      if (!p.sc) { p.sc = 1; p.cards.push(cd); fx('good'); return true; }
      const others = this.active(st).filter((o) => o !== s && !st.players[o].sc); if (!others.length) { st.msg = 'Seconde chance défaussée'; return true; }
      st.pending = { type: 'sc', from: s, opts: others }; return false;
    }
    const act = this.active(st); if (!act.length) return true;
    st.pending = { type: cd.t, from: s, opts: act }; return false;
  },
  apply(st, type, from, to) {
    const q = st.players[to]; st.pending = null;
    if (type === 'sc') { q.sc = 1; q.cards.push({ t: 'sc' }); st.msg = pname(st, from) + ' donne une seconde chance à ' + q.name; fx('good'); return; }
    if (type === 'f') { q.st = 'stay'; st.msg = '❄️ ' + q.name + ' est gelé avec ' + this.pts(q) + ' points'; fx('swish'); return; }
    st.f3 = { s: to, left: 3, q: [] }; st.msg = '3️⃣ ' + q.name + ' doit retourner 3 cartes !'; fx('swish');
  },
  botTarget(st, type, from, opts) {
    const me = st.players[from], others = opts.filter((s) => s !== from);
    if (type === 'sc') return pick(opts);
    if (type === 'f') { if (opts.includes(from) && this.pts(me) >= 25 && me.bot >= 2) return from; return others.length ? others.sort((a, b) => this.pts(st.players[b]) - this.pts(st.players[a]))[0] : from; }
    return others.length ? others.sort((a, b) => this.nums(st.players[b]).length - this.nums(st.players[a]).length)[0] : from;
  },
  botHit(st, p) {
    const mine = this.nums(p), risk = st.deck.filter((c) => c.t === 'n' && mine.includes(c.v)).length / Math.max(1, st.deck.length) * (p.sc ? 0.25 : 1);
    const i = st.players.indexOf(p); if (st.tot[i] + this.pts(p) >= 200) return false;
    const th = [0, 0.34, 0.27, 0.22][p.bot] - (this.pts(p) > 35 ? 0.06 : 0) + rnd(-0.04, 0.04);
    return risk < th;
  },
  nextTurn(st) {
    if (st.ended || !this.active(st).length) { this.finish(st); return; }
    const o = st.order; let k = o.indexOf(st.turn);
    for (let i = 1; i <= o.length; i++) { const s = o[(k + i) % o.length]; if (st.players[s].st === 'in') { st.turn = s; break; } }
    st._bt = rnd(0.6, 1);
  },
  finish(st) {
    st.players.forEach((p, i) => { p.rp = this.pts(p); st.tot[i] += p.rp; p.score = st.tot[i]; for (const cd of p.cards) void cd; });
    const best = Math.max(...st.tot);
    if (best >= 200) { const ws = st.players.filter((p, i) => st.tot[i] === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' atteint ' + best + ' points !', 4, false); return; }
    win(st, [], 'Fin de manche', 3.4, false);
  },
  btns(st) {
    const H = st.H || 1000, y = H - 150;
    if (st.pending) { const o = st.pending.opts, w = Math.min(220, 900 / o.length); return o.map((s, i) => ({ x: 500 - (o.length * w) / 2 + i * w + 6, y, w: w - 12, h: 100, s, label: (st.players[s].bot ? '🤖' : st.players[s].emo) + ' ' + st.players[s].name.slice(0, 6) })); }
    return [{ x: 110, y, w: 360, h: 100, act: 'hit', label: '🂠 Encore' }, { x: 530, y, w: 360, h: 100, act: 'stay', label: '✋ Stop' }];
  },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.last) st.last.t -= dt;
    st._bt -= dt; if (st._bt > 0) return;
    if (st.pending) {
      const pl = st.players[st.pending.from];
      if (pl.bot || st.pending.opts.length === 1) { this.apply(st, st.pending.type, st.pending.from, pl.bot ? this.botTarget(st, st.pending.type, st.pending.from, st.pending.opts) : st.pending.opts[0]); st._bt = 0.7; return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== pl.seat) continue; const b = this.btns(st).find((b) => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h); if (b) { this.apply(st, st.pending.type, st.pending.from, b.s); st._bt = 0.6; return; } }
      return;
    }
    if (st.f3) { // pioche-trois en cours
      const F = st.f3, p = st.players[F.s];
      if (F.left > 0 && p.st === 'in' && !st.ended) { const cd = this.draw1(st); F.left--; if (cd.t === 'f' || cd.t === '3') { F.q.push(cd); st.last = { s: F.s, cd, t: 0.6 }; fx('flip'); } else this.give(st, F.s, cd); st._bt = 0.55; return; }
      st.f3 = null; if (p.st === 'in' && F.q.length && !st.ended) { for (const cd of F.q.slice(1)) st.deck.unshift(cd); this.give(st, F.s, F.q[0]); st._bt = 0.6; return; }
      st._bt = 0.4; return;
    }
    if (st.dealQ.length) { const s = st.dealQ.shift(); if (st.players[s].st === 'in' && !st.ended) this.give(st, s, this.draw1(st)); st._bt = 0.5; if (!st.dealQ.length) st._nt = 1; return; }
    if (st._nt) { st._nt = 0; this.nextTurn(st); return; }
    if (st.ended || !this.active(st).length) { this.finish(st); return; }
    const p = st.players[st.turn]; if (p.st !== 'in') { this.nextTurn(st); return; }
    let act = null;
    if (p.bot) act = this.botHit(st, p) ? 'hit' : 'stay';
    else for (const t of taps) { if (t.seat >= 0 && t.seat !== p.seat) continue; const b = this.btns(st).find((b) => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h); if (b) act = b.act; }
    if (!act) return;
    if (act === 'stay') { p.st = 'stay'; st.msg = pname(st, p.seat) + ' s’arrête avec ' + this.pts(p) + ' points'; fx('tap'); this.nextTurn(st); return; }
    this.give(st, p.seat, this.draw1(st)); st._bt = 0.5; st._nt = 1;
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1660'); g.addColorStop(1, '#14082a'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.order) return;
    const n = st.order.length, rowH = Math.min(330, (H - 400) / n), cur = st.players[st.turn];
    st.order.forEach((s, i) => {
      const p = st.players[s], y = 40 + i * rowH, act = p === cur && st.phase === 'play' && !st.pending && !st.dealQ.length && !st.f3, k = st.players.indexOf(p);
      c.fillStyle = act ? SEATS[s].c + '55' : 'rgba(255,255,255,.07)'; rr(c, 20, y, 960, rowH - 16, 24); c.fill(); if (act) { c.strokeStyle = SEATS[s].c; c.lineWidth = 5; c.stroke(); }
      emoji(c, p.bot ? '🤖' : p.emo, 62, y + 44, 44, 0); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(p.name.slice(0, 9) + ' · ' + st.tot[k], 100, y + 44);
      const stt = p.st === 'bust' ? '💥 Perdu' : p.st === 'stay' ? '✋ ' + this.pts(p) + ' pts' : p.st === 'f7' ? '🎉 FLIP 7 · ' + this.pts(p) : '+' + this.pts(p);
      c.textAlign = 'right'; c.fillStyle = p.st === 'bust' ? '#ff8a8a' : '#ffe08a'; c.fillText(stt, 950, y + 44);
      const cards = p.cards.slice().sort((a, b) => (a.t === 'n' ? 0 : 1) - (b.t === 'n' ? 0 : 1) || (a.v || 0) - (b.v || 0)), ch = Math.min(150, rowH - 110), cw = ch * 0.72, gap = Math.min(cw + 8, 900 / Math.max(1, cards.length));
      cards.forEach((cd, j) => f7Card(c, 40 + j * gap, y + 80, cw, ch, cd, p.st === 'bust'));
    });
    const yb = H - 300;
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 20, yb - 20, 960, 290, 30); c.fill();
    if (st.last && st.last.t > 0) f7Card(c, 60, yb - 4, 90, 125, st.last.cd);
    c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.textAlign = 'left'; c.fillText(st.msg || '', 170, yb + 30, 800);
    if (st.phase !== 'play') return;
    const showB = st.pending ? !st.players[st.pending.from].bot && st.pending.opts.length > 1 : !st.dealQ.length && !st.f3 && !cur.bot && cur.st === 'in';
    c.font = `800 26px ${FONT}`; c.fillStyle = '#cfe';
    c.fillText(st.pending ? (st.players[st.pending.from].bot ? '🤖 choisit…' : F7_NAME[st.pending.type] + ' : ' + st.players[st.pending.from].name + ', choisis un joueur') : st.f3 ? '3️⃣ ' + st.players[st.f3.s].name + ' retourne ' + st.f3.left + ' carte(s)…' : st.dealQ.length ? 'Distribution…' : (cur.bot ? '🤖 ' + cur.name + ' réfléchit…' : cur.emo + ' ' + cur.name + ' : encore une carte ?'), 170, yb + 75, 800);
    if (showB) this.btns(st).forEach((b) => cBtn(c, Object.assign({ fs: 34 }, b)));
  },
});

/* ---------- 5000 (DÉS) ---------- */
function f5Score(vals, strict) { // strict : tous les dés doivent rapporter (sinon -1)
  if (!vals.length) return strict ? -1 : 0;
  const c = [0, 0, 0, 0, 0, 0, 0]; for (const v of vals) c[v]++;
  if (vals.length === 5 && [1, 2, 3, 4, 5].every((v) => c[v] === 1) || vals.length === 5 && [2, 3, 4, 5, 6].every((v) => c[v] === 1)) return 1000;
  let pts = 0, bad = false;
  for (let f = 1; f <= 6; f++) {
    let n = c[f];
    if (n >= 3) { pts += (f === 1 ? 1000 : f * 100) * (n === 3 ? 1 : n === 4 ? 2 : 4); n = 0; }
    if (f === 1) pts += n * 100; else if (f === 5) pts += n * 50; else if (n) bad = true;
  }
  return strict && bad ? -1 : pts;
}
function drawDie5(c, x, y, s, v, o) {
  o = o || {}; c.save(); c.translate(x, y); c.rotate(o.a || 0);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -s / 2 + 4, -s / 2 + 7, s, s, s * 0.2); c.fill();
  c.fillStyle = o.lock ? '#cfd8e6' : '#fff'; rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.fill();
  if (o.sel) { c.strokeStyle = '#ffcf3d'; c.lineWidth = 9; rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.stroke(); }
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
  c.fillStyle = v === 1 || v === 5 ? '#d62f2f' : '#1d1d2a'; for (const [a, b] of P) { c.beginPath(); c.arc(a * s * 0.26, b * s * 0.26, s * 0.09, 0, TAU); c.fill(); }
  c.restore();
}
defGame({
  id: 'cinqmille', name: 'Le 5000', icon: '🎲', cat: 'plateau', min: 1, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#e44d26', '#5a1a0a'],
  tag: 'Le jeu de dés qui fait monter les points',
  how: 'Lance les 5 dés, puis touche les dés qui rapportent pour les mettre de côté : 1 = 100, 5 = 50, trois identiques = 100 × la valeur (trois 1 = 1000), quatre = double, cinq = ×4, suite 1-2-3-4-5 ou 2-3-4-5-6 = 1000. Ensuite : relance les dés restants pour gagner plus… ou garde tes points. Si un lancer ne rapporte rien, tu perds les points du tour ! Si tes 5 dés rapportent, tu relances les 5. Il faut au moins 500 en un tour pour ouvrir son compteur. Le premier à 5000 gagne.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.order = plOrder(st); st.turn = st.order[0]; st.players.forEach((p) => { p.score = 0; }); this.newTurn(st); },
  newTurn(st) { st.dice = [0, 1, 2, 3, 4].map(() => ({ v: ri(1, 6), lock: 0, sel: 0 })); st.tp = 0; st.stage = 'roll'; st.rt = 0.8; st.msg = ''; st._bt = rnd(0.7, 1.1); },
  roll(st) { for (const d of st.dice) if (!d.lock) { d.v = ri(1, 6); d.sel = 0; } st.stage = 'roll'; st.rt = 0.8; fx('roll'); },
  selPts(st) { return f5Score(st.dice.filter((d) => d.sel).map((d) => d.v), true); },
  afterRoll(st) {
    const free = st.dice.filter((d) => !d.lock).map((d) => d.v);
    if (f5Score(free) <= 0) { st.msg = '💥 Raté ! Tu perds ' + st.tp + ' points'; st.stage = 'bust'; st.bt = 1.8; st.tp = 0; fx('bad'); return; }
    st.stage = 'choose'; st._bt = rnd(0.8, 1.2);
  },
  take(st) { // valide la sélection
    const v = this.selPts(st); if (v <= 0) return false; st.tp += v; for (const d of st.dice) if (d.sel) { d.lock = 1; d.sel = 0; }
    if (st.dice.every((d) => d.lock)) { for (const d of st.dice) d.lock = 0; st.msg = '🔥 Main pleine : on relance les 5 dés !'; fx('good'); }
    return true;
  },
  bank(st) {
    const p = st.players[st.turn];
    p.score += st.tp; st.msg = pname(st, p.seat) + ' garde ' + st.tp + ' points'; fx('good');
    if (p.score >= 5000) { win(st, [p.seat], pname(st, p.seat) + ' atteint ' + p.score + ' !', 3.5, false); st.over = true; return; }
    this.next(st);
  },
  next(st) { if (st.players.length === 1 && st.nt >= 20) { st.over = true; win(st, [], st.players[0].score + ' points en 20 tours', 3.5, false); return; } st.nt = (st.nt || 0) + 1; st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; this.newTurn(st); },
  canBank(st) { const p = st.players[st.turn], v = this.selPts(st), tot = st.tp + Math.max(0, v); return (v > 0 || st.dice.every((d) => !d.sel && !d.lock) === false && v > 0) && (p.score > 0 || tot >= 500); },
  botChoose(st) {
    const p = st.players[st.turn], free = st.dice.map((d, i) => [d, i]).filter(([d]) => !d.lock), vals = free.map(([d]) => d.v), c = [0, 0, 0, 0, 0, 0, 0]; for (const v of vals) c[v]++;
    if (vals.length === 5 && f5Score(vals, true) === 1000) { free.forEach(([d]) => (d.sel = 1)); }
    else {
      for (const [d] of free) if (c[d.v] >= 3 || d.v === 1) d.sel = 1;
      if (!free.some(([d]) => d.sel)) { const five = free.find(([d]) => d.v === 5); if (five) five[0].sel = 1; }
      else if (p.bot >= 1) for (const [d] of free) if (d.v === 5 && !d.sel && (free.filter(([x]) => !x.sel).length <= 2 || p.bot === 1)) d.sel = 1;
    }
    const left = st.dice.filter((d) => !d.lock && !d.sel).length, tot = st.tp + this.selPts(st), need = p.score === 0 ? 500 : 0;
    const th = [0, 350, 450, 550][p.bot] + rnd(-80, 80), leader = Math.max(...st.players.filter((q) => q !== p).map((q) => q.score), 0);
    const bankNow = tot >= need && (p.score + tot >= 5000 || (left === 0 ? false : left <= 2 ? tot >= 250 : tot >= th + (leader > 4000 ? 300 : 0)));
    return bankNow ? 'bank' : 'roll';
  },
  btns(st) { const H = st.H || 1000, y = H - 170, v = this.selPts(st), p = st.players[st.turn], tot = st.tp + Math.max(0, v); return [{ x: 70, y, w: 410, h: 110, act: 'roll', label: '🎲 Relancer', on: v > 0 }, { x: 520, y, w: 410, h: 110, act: 'bank', label: '💰 Garder ' + (v > 0 ? tot : ''), on: v > 0 && (p.score > 0 || tot >= 500), fs: 30 }]; },
  diceXY(st, i) { const H = st.H || 1000; return [140 + i * 180, H / 2 - 20]; },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.stage === 'roll') { st.rt -= dt; if (st.rt <= 0) this.afterRoll(st); return; }
    if (st.stage === 'bust') { st.bt -= dt; if (st.bt <= 0) this.next(st); return; }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const a = this.botChoose(st); if (!this.take(st)) { const f = st.dice.find((d) => !d.lock && (d.v === 1 || d.v === 5)); if (f) { f.sel = 1; this.take(st); } }
      if (a === 'bank') this.bank(st); else this.roll(st); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      for (let i = 0; i < 5; i++) { const d = st.dice[i], [x, y] = this.diceXY(st, i); if (!d.lock && Math.abs(t.x - x) < 85 && Math.abs(t.y - y) < 85) { d.sel = d.sel ? 0 : 1; fx('tap'); } }
      const b = this.btns(st).find((b) => b.on && t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h);
      if (b) { this.take(st); if (b.act === 'bank') this.bank(st); else this.roll(st); return; }
    }
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createRadialGradient(500, H / 2, 80, 500, H / 2, H * 0.7); g.addColorStop(0, '#2f8f53'); g.addColorStop(1, '#0f3d22'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.order) return;
    const n = st.order.length, cur = st.players[st.turn];
    st.order.forEach((s, i) => { const p = st.players[s], w = 940 / n, x = 30 + i * w, act = p === cur; c.fillStyle = act ? SEATS[s].c : 'rgba(0,0,0,.3)'; rr(c, x + 5, 40, w - 10, 140, 26); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + w / 2, 85, 46, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.score, x + w / 2, 145); });
    c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 60, 230, 880, 14, 7); c.fill(); st.order.forEach((s) => { const p = st.players[s]; c.fillStyle = SEATS[s].c; c.beginPath(); c.arc(60 + 880 * clamp(p.score / 5000, 0, 1), 237, 16, 0, TAU); c.fill(); }); c.font = `800 22px ${FONT}`; c.fillStyle = '#fff'; c.fillText('5000', 940, 270);
    c.fillStyle = '#fff'; c.font = `900 44px ${FONT}`; c.fillText((cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name, 500, H / 2 - 260);
    c.font = `900 70px ${FONT}`; c.fillStyle = '#ffe08a'; const sp = this.selPts(st); c.fillText(st.tp + (sp > 0 ? ' + ' + sp : '') + ' pts', 500, H / 2 - 170);
    st.dice.forEach((d, i) => { const [x, y] = this.diceXY(st, i), rolling = st.stage === 'roll' && !d.lock; drawDie5(c, x, d.lock ? y + 190 : y, d.lock ? 110 : 150, rolling ? ri(1, 6) : d.v, { lock: d.lock, sel: d.sel, a: rolling ? rnd(-0.4, 0.4) : 0 }); });
    if (st.dice.some((d) => d.lock)) { c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `800 24px ${FONT}`; c.fillText('Dés mis de côté', 500, H / 2 + 270); }
    if (st.msg) { c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, 60, H / 2 + 310, 880, 70, 35); c.fill(); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.fillText(st.msg, 500, H / 2 + 346); }
    if (st.stage === 'choose' && !cur.bot && st.phase === 'play') { this.btns(st).forEach((b) => cBtn(c, Object.assign({ fs: 36 }, b))); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.fillText(cur.score === 0 ? 'Touche les dés qui rapportent · il faut 500 pour ouvrir' : 'Touche les dés qui rapportent', 500, H - 205); }
  },
});

/* ---------- BATAILLE CORSE ---------- */
const BC_LAB = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], BC_HEAD = { 11: 1, 12: 2, 13: 3, 1: 4 };
defGame({
  id: 'corse', name: 'Bataille corse', icon: '✋', cat: 'cartes', min: 2, max: 4, target: 2,
  grad: ['#c0392b', '#2c1a12'],
  tag: 'Tape sur les doublés !',
  how: 'Les cartes sont posées tour à tour au centre, toutes seules. Quand une tête tombe (Valet, Dame, Roi, As), le joueur suivant a 1, 2, 3 ou 4 cartes pour poser une tête à son tour ; sinon, celui qui a posé la tête ramasse le tas. Mais surtout : TAPE sur ton bouton dès que deux cartes de même valeur se suivent (doublé) ou sont séparées d’une seule carte (sandwich) : le premier qui tape ramasse le tas ! Taper pour rien coûte une carte. Celui qui n’a plus de cartes est éliminé ; à la fin du temps, celui qui en a le plus gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ s, r }); shuffle(deck);
    st.order = plOrder(st); st.players.forEach((p) => { p.h = []; p.alive = 1; p.fb = null; }); deck.forEach((cd, i) => st.players[st.order[i % st.order.length]].h.push(cd));
    st.pile = []; st.turn = st.order[0]; st.chal = null; st.col = null; st.tick = 1; st.t = 0; st.T = 150; st.ok = false; st.okT = 0;
  },
  alive(st) { return st.order.filter((s) => st.players[s].h.length > 0); },
  nextOf(st, s) { const o = st.order; for (let i = 1; i <= o.length; i++) { const q = o[(o.indexOf(s) + i) % o.length]; if (st.players[q].h.length) return q; } return s; },
  valid(st) { const P = st.pile, n = P.length; return n >= 2 && (P[n - 1].r === P[n - 2].r || (n >= 3 && P[n - 1].r === P[n - 3].r)); },
  grab(st, s, why) { const p = st.players[s]; p.h.push(...st.pile); st.pile = []; st.chal = null; st.col = null; st.turn = s; st.tick = 1.1; st.ok = false; p.fb = { txt: why, t: 1.4 }; fx(why === 'Tapé !' ? 'big' : 'good'); this.check(st); },
  check(st) {
    const al = this.alive(st);
    if (al.length <= 1 && !st.pile.length) { win(st, al, al.length ? pname(st, al[0]) + ' a toutes les cartes !' : 'Égalité', 2.8); return true; }
    if (st.t >= st.T) { const best = Math.max(...st.players.map((p) => p.h.length)), ws = st.players.filter((p) => p.h.length === best).map((p) => p.seat); win(st, ws, 'Temps écoulé : ' + pname(st, ws[0]) + ' a le plus de cartes', 2.8); return true; }
    return false;
  },
  update(st, dt, pr) {
    if (!st.order || st.phase !== 'play') return;
    st.t += dt; if (st.t >= st.T && this.check(st)) return;
    for (const p of st.players) if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
    if (st.ok) st.okT += dt;
    // robots : réflexe
    for (const p of st.players) if (p.bot && st.ok && st.okT >= (p._rt ?? 9)) { pr.push(p.seat); }
    for (const s of pr) {
      const p = st.players[s]; if (!p) continue;
      if (st.ok) { this.grab(st, s, 'Tapé !'); return; }
      if (!p.h.length) continue;
      st.pile.unshift(p.h.shift()); p.fb = { txt: 'Raté ! −1 carte', t: 1.2 }; fx('bad');
    }
    if (st.col) { st.col.t -= dt; if (st.col.t <= 0) { this.grab(st, st.col.s, 'Ramasse le tas'); } return; }
    st.tick -= dt; if (st.tick > 0) return;
    st.tick = Math.max(0.5, 0.95 - st.t * 0.003);
    let cur = st.players[st.turn]; if (!cur.h.length) { st.turn = this.nextOf(st, st.turn); cur = st.players[st.turn]; if (!cur.h.length) { if (this.check(st)) return; return; } }
    const cd = cur.h.shift(); st.pile.push(cd); fx('flip');
    st.ok = this.valid(st); st.okT = 0;
    if (st.ok) for (const p of st.players) if (p.bot) p._rt = rnd(...[[0, 0], [0.75, 1.3], [0.5, 0.85], [0.32, 0.55]][p.bot]);
    for (const p of st.players) if (p.bot && !st.ok && Math.random() < [0, 0.03, 0.012, 0.004][p.bot] && p.h.length) { st.pile.unshift(p.h.shift()); p.fb = { txt: 'Raté ! −1 carte', t: 1.2 }; }
    if (BC_HEAD[cd.r]) { st.chal = { by: st.turn, left: BC_HEAD[cd.r] }; st.turn = this.nextOf(st, st.turn); return; }
    if (st.chal) { st.chal.left--; if (st.chal.left <= 0 || !cur.h.length) { st.col = { s: st.chal.by, t: 1.1 }; return; } return; }
    st.turn = this.nextOf(st, st.turn);
    if (!cur.h.length) this.check(st);
  },
  draw(c, st) {
    bgGrad(c, '#7a2a1e', '#1e0d08'); const H = st.H || 1000;
    if (!st.order) return;
    const P = st.pile, n = P.length;
    for (let k = Math.max(0, n - 4); k < n; k++) { const cd = P[k], i = k - (n - 4), a = (k * 0.7) % 0.6 - 0.3; c.save(); c.translate(500 + (i - 1.5) * 30, H / 2 + (i - 1.5) * 8); c.rotate(a * 0.5); drawCardGen(c, -95, -135, 190, 270, BC_LAB[cd.r], SUITS[cd.s], isRed(cd.s), { hi: k === n - 1 }); c.restore(); }
    c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n + ' carte' + (n > 1 ? 's' : '') + ' au centre', 500, H / 2 + 200);
    if (st.chal && !st.col) say(c, '👑 ' + st.players[st.turn].name + ' : ' + st.chal.left + ' carte' + (st.chal.left > 1 ? 's' : '') + ' pour poser une tête', -250, 30, '#ffe08a', { single: true });
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.2), act = p.seat === st.turn && !st.col;
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y, 70, 0, TAU); c.fill(); if (act) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
      emoji(c, p.h.length ? (p.bot ? '🤖' : p.emo) : '💀', x, y - 14, 50, viewRot(p.seat));
      c.save(); c.translate(x, y); c.rotate(viewRot(p.seat)); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.fillText(p.h.length, 0, 38); c.restore();
      if (p.fb) seatText(c, p, 0.33, p.fb.txt, 32, p.fb.txt === 'Tapé !' ? '#7CFFB2' : '#ffd0a0');
    }
    const left = Math.max(0, st.T - st.t); c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `800 26px ${FONT}`; c.fillText('⏱ ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'), 500, H / 2 - 200);
  },
});

/* ---------- COINCHE (belote aux enchères) ---------- */
const CO_VALS = [80, 90, 100, 110, 120, 130, 140, 150, 160, 250];
const coLab = (v) => (v === 250 ? 'Capot' : String(v));
defGame(Object.assign({}, GMAP.belote, {
  id: 'coinche', name: 'Coinche', icon: '🂱', quick: false,
  grad: ['#7b2d8e', '#2a0f33'],
  tag: 'La belote aux enchères',
  how: 'Belote à 4 en équipes (face à face), mais on reçoit ses 8 cartes d’un coup et on annonce un contrat : un nombre de points (80 à 160, ou Capot = tous les plis) et une couleur d’atout. Chacun peut surenchérir ou passer ; après 3 « passe », le dernier contrat est joué. L’équipe adverse peut « Coincher » : les points du contrat sont doublés ! Si l’équipe qui a pris fait au moins son contrat (belote comprise), elle marque le contrat + ses points ; sinon la défense marque 160 + le contrat. La première équipe à 1000 gagne.',
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (const r of B_RANKS) deck.push({ s, r }); shuffle(deck);
    st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 8);
    st.up = null; st.turn = cNext(st, st.dealer); st.cb = { v: 0, s: -1, by: -1 }; st.np = 0; st.coef = 1; st.sel = { v: 80, s: 0 };
    st.atout = -1; st.taker = -1; st.stage = 'bid'; st.rv = false; st._bt = 1; st.won = [[], []]; st.trick = []; st.tt = 0; st.msg = ''; st.belote = -1; st.last = -1; st.hist = [];
    this.sortHands(st);
  },
  sortHands(st) { for (const h of st.hands) if (h) h.sort((a, b) => a.s - b.s || B_NO[b.r][0] - B_NO[a.r][0]); },
  startPlay(st) {
    st.atout = st.cb.s; st.taker = st.cb.by; st.contract = st.cb.v;
    for (const s of cOrder(st)) { const h = st.hands[s]; if (h.some((c) => c.s === st.atout && c.r === 12) && h.some((c) => c.s === st.atout && c.r === 11)) st.belote = s; }
    for (const h of st.hands) if (h) h.sort((a, b) => a.s - b.s || bStr(st, b) - bStr(st, a));
    st.msg = pname(st, st.taker) + ' : ' + coLab(st.contract) + ' ' + SUITS[st.atout] + (st.coef > 1 ? ' · coinché !' : ''); fx('pop');
    st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1.2;
  },
  bidAct(st, s, a) {
    const name = st.players[s].name;
    if (a.t === 'coinche') { st.coef = 2; st.hist.push(name + ' : Coinche !'); fx('big'); this.startPlay(st); return; }
    if (a.t === 'bid') { st.cb = { v: a.v, s: a.s, by: s }; st.np = 0; st.hist.push(name + ' : ' + coLab(a.v) + ' ' + SUITS[a.s]); fx('pop'); if (a.v === 250) { /* capot : plus d'enchère possible */ } }
    else { st.np++; st.hist.push(name + ' : passe'); fx('tap'); }
    if (st.cb.by < 0 && st.np >= 4) { st.msg = 'Personne ne prend : on redistribue'; st.dealer = cNext(st, st.dealer); this.deal(st); return; }
    if (st.cb.by >= 0 && (st.np >= 3 || st.cb.v === 250 && st.np >= 3)) { this.startPlay(st); return; }
    st.turn = cNext(st, s); st.rv = false; st._bt = rnd(0.9, 1.3);
    const nv = CO_VALS.find((v) => v > st.cb.v); st.sel = { v: nv || 250, s: st.sel.s };
  },
  botBid(st, s) {
    const h = st.hands[s], lv = st.players[s].bot, sc = (suit) => { let v = 0; for (const c of h) { if (c.s === suit) v += c.r === 10 ? 3 : c.r === 8 ? 2.2 : c.r === 0 ? 1.4 : c.r === 9 ? 1.1 : 0.8; else if (c.r === 0) v += 1.1; else if (c.r === 9) v += 0.4; } return v; };
    let best = 0, bs = 0; for (let su = 0; su < 4; su++) { const v = sc(su); if (v > bs) { bs = v; best = su; } }
    const est = Math.floor((45 + bs * 10.5 + rnd(-8, 8) * (4 - lv)) / 10) * 10, cb = st.cb, partner = cb.by >= 0 && bTeam(cb.by) === bTeam(s);
    if (cb.by >= 0 && !partner && lv >= 2 && cb.v >= 110) { const def = h.filter((c) => c.r === 0).length + h.filter((c) => c.s === cb.s).length * 0.8; if (def >= 4.2) return { t: 'coinche' }; }
    const need = cb.by < 0 ? 80 : CO_VALS.find((v) => v > cb.v) || 999;
    if (need <= 160 && est >= need + (partner ? 20 : 0)) return { t: 'bid', v: Math.min(160, Math.max(need, partner ? need : Math.min(est - 10, need + 10))), s: best };
    return { t: 'pass' };
  },
  bidButtons(st) {
    const cb = st.cb, opp = cb.by >= 0 && bTeam(cb.by) !== bTeam(st.turn), sel = st.sel, min = cb.by < 0 ? 80 : CO_VALS.find((v) => v > cb.v);
    const bs = [{ x: 430, y: 400, w: 90, h: 90, label: '−', act: { t: 'dec' }, col: '#cfd6e0', fs: 50, on: sel.v > (min || 999) }, { x: 530, y: 400, w: 200, h: 90, label: coLab(sel.v), act: { t: 'none' }, col: '#fffdf7', fs: 40 }, { x: 740, y: 400, w: 90, h: 90, label: '+', act: { t: 'inc' }, col: '#cfd6e0', fs: 50, on: sel.v < 250 }];
    [0, 1, 2, 3].forEach((su, i) => bs.push({ x: 860 + i * 110, y: 400, w: 100, h: 90, label: SUITS[su], act: { t: 'suit', s: su }, fs: 46, tc: isRed(su) ? '#c81e1e' : '#111', col: sel.s === su ? '#ffd84a' : '#fffdf7' }));
    bs.push({ x: 430, y: 520, w: 330, h: 90, label: 'Annoncer ' + coLab(sel.v) + ' ' + SUITS[sel.s], act: { t: 'bid' }, col: '#7CFFB2', fs: 30, on: !!min && sel.v >= min });
    bs.push({ x: 780, y: 520, w: 200, h: 90, label: 'Passer', act: { t: 'pass' }, col: '#cfd6e0', fs: 30 });
    if (opp) bs.push({ x: 1000, y: 520, w: 230, h: 90, label: 'Coincher !', act: { t: 'coinche' }, col: '#ff6b6b', tc: '#fff', fs: 30 });
    return bs;
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    if (st.stage === 'bid') {
      const cur = st.players[st.turn];
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bidAct(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) {
        if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
        const b = cBtnHit(this.bidButtons(st), t); if (!b) continue; const a = b.act, i = CO_VALS.indexOf(st.sel.v);
        if (a.t === 'inc') st.sel.v = CO_VALS[Math.min(CO_VALS.length - 1, i + 1)]; else if (a.t === 'dec') st.sel.v = CO_VALS[Math.max(0, i - 1)]; else if (a.t === 'suit') st.sel.s = a.s;
        else if (a.t === 'bid') this.bidAct(st, st.turn, { t: 'bid', v: st.sel.v, s: st.sel.s }); else if (a.t !== 'none') this.bidAct(st, st.turn, a);
        fx('tap'); return;
      }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  endDeal(st) {
    const pts = st.won.map((w) => w.reduce((a, c) => a + bVal(st, c), 0)); pts[bTeam(st.last)] += 10;
    const T = bTeam(st.taker), D = 1 - T, bel = st.belote >= 0 ? bTeam(st.belote) : -1, v = st.contract, m = st.coef;
    const made = v === 250 ? !st.won[D].length : pts[T] + (bel === T ? 20 : 0) >= v;
    const add = [0, 0]; let txt;
    if (made) { add[T] = v * m + pts[T]; add[D] = pts[D]; txt = 'Contrat réussi (' + pts[T] + ' pts)'; } else { add[D] = (160 + v) * m; txt = 'Chute ! (' + pts[T] + ' / ' + v + ')'; }
    if (bel >= 0) add[bel] += 20;
    st.tot[0] += add[0]; st.tot[1] += add[1]; st.players.forEach((p) => (p.score = st.tot[bTeam(p.seat)]));
    const w = st.tot[0] >= 1000 || st.tot[1] >= 1000 ? (st.tot[0] >= st.tot[1] ? 0 : 1) : -1;
    if (w >= 0) { st.over = true; win(st, cOrder(st).filter((s) => bTeam(s) === w), 'Équipe ' + (w ? 'jaune' : 'bleue') + ' : ' + st.tot[w] + ' points !', 3, false); fx('big'); return; }
    win(st, [], txt + ' · ' + st.tot[0] + ' à ' + st.tot[1], 3, false); st.deal = 'done';
  },
  draw(c, st) {
    cTable(c, '#5a2a6e'); if (!st.hands) return; this._st = st;
    cChips(c, st, { team: (s) => bTeam(s) === 1, line: (s) => (st.taker === s ? '★ ' + coLab(st.contract) + ' ' + SUITS[st.atout] : st.cb && st.cb.by === s && st.stage === 'bid' ? '🗣 ' + coLab(st.cb.v) + ' ' + SUITS[st.cb.s] : '') + (st.dealer === s ? ' · donne' : '') });
    say(c, 'Bleus ' + st.tot[0] + ' · Jaunes ' + st.tot[1] + (st.atout >= 0 ? '   ·   Atout ' + SUITS[st.atout] + '   ·   Contrat ' + coLab(st.contract) + (st.coef > 1 ? ' coinché' : '') : ''), -360, 30, '#fff', { single: true, noStroke: true });
    if (st.stage === 'bid') {
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 420, 150, 760, 230, 26); c.fill(); c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      st.hist.slice(-5).forEach((h, i) => c.fillText(h, 800, 180 + i * 42)); if (!st.hist.length) c.fillText('Enchères : à ' + st.players[st.turn].name + ' de parler', 800, 260);
      const vs = cViewSeat(st);
      if (vs >= 0) { cHandRects(st.hands[vs].length).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i])); if (vs === st.turn && st.phase === 'play') this.bidButtons(st).forEach((b) => cBtn(c, b)); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      return;
    }
    tkDraw(c, st, this);
  },
}));

/* ---------- POKER (Texas Hold'em) ---------- */
const PK_LAB = { 11: 'V', 12: 'D', 13: 'R', 14: 'A' }, PK_CAT = ['Carte haute', 'Paire', 'Deux paires', 'Brelan', 'Suite', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
function pkEval5(cs) {
  const r = cs.map((c) => c.r).sort((a, b) => b - a), fl = cs.every((c) => c.s === cs[0].s), u = [...new Set(r)];
  let st = 0; if (u.length === 5) { if (r[0] - r[4] === 4) st = r[0]; else if (r[0] === 14 && r[1] === 5) st = 5; }
  const cnt = {}; for (const x of r) cnt[x] = (cnt[x] || 0) + 1;
  const g = Object.entries(cnt).map(([k, n]) => [n, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), ks = g.map((x) => x[1]);
  if (st && fl) return [8, st]; if (g[0][0] === 4) return [7, ...ks]; if (g[0][0] === 3 && g[1][0] === 2) return [6, ...ks]; if (fl) return [5, ...r]; if (st) return [4, st];
  if (g[0][0] === 3) return [3, ...ks]; if (g[0][0] === 2 && g[1][0] === 2) return [2, ...ks]; if (g[0][0] === 2) return [1, ...ks]; return [0, ...r];
}
const pkCmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
function pkBest(cs) { let best = null; const n = cs.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const five = cs.filter((_, i) => i !== a && i !== b); if (n === 7) { const v = pkEval5(five); if (!best || pkCmp(v, best) > 0) best = v; } } if (n === 5) return pkEval5(cs); if (n === 6) { for (let a = 0; a < 6; a++) { const v = pkEval5(cs.filter((_, i) => i !== a)); if (!best || pkCmp(v, best) > 0) best = v; } } return best; }
function pkEquity(hole, board, nOpp, sims) {
  const used = new Set(hole.concat(board).map((c) => c.s * 20 + c.r)), deck = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) if (!used.has(s * 20 + r)) deck.push({ s, r });
  let w = 0;
  for (let k = 0; k < sims; k++) {
    for (let i = deck.length - 1; i > deck.length - 1 - (5 - board.length + nOpp * 2) && i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    let p = deck.length; const bd = board.slice(); while (bd.length < 5) bd.push(deck[--p]);
    const me = pkBest(hole.concat(bd)); let res = 1;
    for (let o = 0; o < nOpp; o++) { const v = pkBest([deck[--p], deck[--p]].concat(bd)), d = pkCmp(v, me); if (d > 0) { res = 0; break; } if (d === 0) res = Math.min(res, 0.5); }
    w += res;
  }
  return w / sims;
}
defGame({
  id: 'poker', name: 'Poker', icon: '♠️', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#1e6b45', '#06200f'],
  tag: 'Texas Hold’em, jetons et bluff',
  how: 'Texas Hold’em : chacun reçoit 2 cartes cachées, puis 5 cartes communes arrivent au centre (3, puis 1, puis 1). À chaque étape on mise : « Parole » / « Suivre », « Relancer » ou « Se coucher ». La meilleure combinaison de 5 cartes parmi tes 2 cartes et les 5 du centre gagne le pot (paire, deux paires, brelan, suite, couleur, full, carré, quinte flush). Les petites et grosses blindes augmentent toutes les 6 mains. Le dernier joueur qui a encore des jetons gagne. Sur un seul appareil, passe le téléphone : chacun regarde ses cartes à son tour.',
  init(st) { st.players.forEach((p) => { p.chips = 1000; p.score = 1000; }); st.btn = -1; st.hands = 0; },
  round(st) {
    st.order = cOrder(st).filter((s) => st.players[s].chips > 0);
    const al = st.order; st.btn = al[(al.indexOf(st.btn) + 1 + al.length) % al.length] ?? al[0];
    const lvl = Math.floor(st.hands / 6), bb = 20 * Math.pow(2, lvl); st.bb = bb; st.hands++;
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) deck.push({ s, r }); shuffle(deck); st.deck = deck;
    for (const p of st.players) { p.hole = p.chips > 0 ? [deck.pop(), deck.pop()] : null; p.bet = 0; p.put = 0; p.fold = p.chips <= 0; p.allin = false; p.acted = false; p.last = ''; p.won = 0; }
    st.board = []; st.street = 0; st.show = false; st.msg = ''; st.rv = false;
    const nx = (s) => al[(al.indexOf(s) + 1) % al.length], sb = al.length === 2 ? st.btn : nx(st.btn), bbS = nx(sb);
    this.pay(st, sb, bb / 2); this.pay(st, bbS, bb); st.players[sb].last = 'Petite blinde'; st.players[bbS].last = 'Grosse blinde';
    st.cb = bb; st.mr = bb; st.turn = nx(bbS); st._bt = rnd(0.8, 1.2); st.stage = 'bet'; st.sbS = sb; st.bbS = bbS;
    this.skipDone(st);
  },
  pay(st, s, x) { const p = st.players[s], a = Math.min(x, p.chips); p.chips -= a; p.bet += a; p.put += a; if (!p.chips) p.allin = true; return a; },
  pot(st) { return st.players.reduce((a, p) => a + p.put, 0); },
  live(st) { return st.order.filter((s) => !st.players[s].fold); },
  canAct(st) { return st.order.filter((s) => { const p = st.players[s]; return !p.fold && !p.allin; }); },
  skipDone(st) { // si personne d'autre ne peut miser, on passe directement à la suite
    const ca = this.canAct(st);
    if (this.live(st).length <= 1) { this.endHand(st); return; }
    if (ca.length === 0 || (ca.length === 1 && st.players[ca[0]].bet >= Math.max(...this.live(st).map((s) => st.players[s].bet)))) { this.nextStreet(st, true); return; }
    let s = st.turn; for (let i = 0; i < st.order.length; i++) { const p = st.players[s]; if (!p.fold && !p.allin) break; s = st.order[(st.order.indexOf(s) + 1) % st.order.length]; } st.turn = s; st.rv = false;
  },
  act(st, s, a, amt) {
    const p = st.players[s], call = st.cb - p.bet;
    if (a === 'fold') { p.fold = true; p.last = 'Couché'; fx('tap'); }
    else if (a === 'call') { this.pay(st, s, call); p.last = call ? 'Suit' : 'Parole'; fx('chip'); }
    else { const to = Math.max(st.cb + st.mr, amt), add = Math.min(to - p.bet, p.chips); const before = st.cb; this.pay(st, s, add); if (p.bet > st.cb) { st.mr = Math.max(st.mr, p.bet - st.cb); st.cb = p.bet; for (const q of st.players) if (q !== p) q.acted = false; } p.last = p.allin ? 'Tapis !' : 'Relance ' + p.bet; void before; fx('pop'); }
    p.acted = true;
    if (this.live(st).length <= 1) { this.endHand(st); return; }
    const ca = this.canAct(st); if (ca.every((q) => st.players[q].acted && st.players[q].bet === st.cb)) { this.nextStreet(st); return; }
    let nx = s; for (let i = 0; i < st.order.length; i++) { nx = st.order[(st.order.indexOf(nx) + 1) % st.order.length]; const q = st.players[nx]; if (!q.fold && !q.allin && (!q.acted || q.bet < st.cb)) break; }
    st.turn = nx; st.rv = false; st._bt = rnd(0.9, 1.5);
  },
  nextStreet(st, auto) {
    for (const p of st.players) { p.bet = 0; p.acted = false; } st.cb = 0; st.mr = st.bb;
    if (st.street >= 3) { this.endHand(st); return; }
    st.street++; const n = st.street === 1 ? 3 : 1; for (let i = 0; i < n; i++) st.board.push(st.deck.pop()); fx('deal');
    const al = st.order; let s = st.btn; for (let i = 0; i < al.length; i++) { s = al[(al.indexOf(s) + 1) % al.length]; if (!st.players[s].fold && !st.players[s].allin) break; }
    st.turn = s; st.rv = false; st._bt = rnd(1, 1.5);
    const ca = this.canAct(st); if (auto || ca.length <= 1) { st.stage = 'run'; st.rt = 1.2; }
  },
  endHand(st) {
    const live = this.live(st); st.show = live.length > 1; st.stage = 'end';
    if (live.length > 1) while (st.board.length < 5) st.board.push(st.deck.pop());
    const val = {}; for (const s of live) val[s] = pkBest(st.players[s].hole.concat(st.board));
    // pots successifs (tapis)
    let lv = [...new Set(st.players.filter((p) => p.put > 0).map((p) => p.put))].sort((a, b) => a - b), prev = 0, lines = [];
    for (const L of lv) {
      const part = st.players.reduce((a, p) => a + Math.min(Math.max(p.put - prev, 0), L - prev), 0); const elig = live.filter((s) => st.players[s].put >= L);
      if (part > 0 && elig.length) { let best = [elig[0]]; for (const s of elig.slice(1)) { const d = pkCmp(val[s] || [0], val[best[0]] || [0]); if (d > 0) best = [s]; else if (d === 0) best.push(s); } const sh = Math.floor(part / best.length); best.forEach((s) => { st.players[s].chips += sh; st.players[s].won += sh; }); lines.push(best); }
      prev = L;
    }
    const top = st.players.filter((p) => p.won > 0).sort((a, b) => b.won - a.won)[0];
    st.players.forEach((p) => (p.score = p.chips));
    const txt = top ? pname(st, top.seat) + ' gagne ' + top.won + (st.show && val[top.seat] ? ' · ' + PK_CAT[val[top.seat][0]] : '') : '';
    fx('chip');
    const alive = st.players.filter((p) => p.chips > 0);
    if (alive.length <= 1 || st.hands >= 40) { const best = Math.max(...st.players.map((p) => p.chips)), ws = st.players.filter((p) => p.chips === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' remporte tous les jetons !', 4, false); return; }
    win(st, [], txt, st.show ? 4.5 : 2.5, false);
  },
  bot(st, s) {
    const p = st.players[s], lv = p.bot, nOpp = this.live(st).length - 1, call = st.cb - p.bet, pot = this.pot(st);
    let eq;
    if (!st.board.length) { const [a, b] = p.hole, hi = Math.max(a.r, b.r), lo = Math.min(a.r, b.r); eq = (hi + lo) / 28 * 0.55 + (a.r === b.r ? 0.25 + hi / 60 : 0) + (a.s === b.s ? 0.05 : 0) + (hi - lo <= 2 ? 0.03 : 0); eq = clamp(eq - (nOpp - 1) * 0.06, 0.05, 0.95); }
    else eq = pkEquity(p.hole, st.board, nOpp, [0, 60, 140, 260][lv]);
    eq += rnd(-0.08, 0.08) * (4 - lv) / 2;
    const odds = call / Math.max(1, pot + call), bluff = Math.random() < [0, 0.03, 0.06, 0.08][lv];
    if ((eq > 0.72 || bluff) && p.chips > call) { const amt = st.cb + Math.max(st.mr, Math.round(pot * (eq > 0.85 ? 0.9 : 0.6) / st.bb) * st.bb); return ['raise', amt]; }
    if (call === 0) return eq > 0.55 && Math.random() < 0.5 ? ['raise', st.cb + st.mr] : ['call'];
    if (eq > odds + [0, 0.02, 0.06, 0.1][lv] || (call <= st.bb && eq > 0.3)) return ['call'];
    return ['fold'];
  },
  btns(st) {
    const p = st.players[st.turn], call = st.cb - p.bet, pot = this.pot(st), mn = st.cb + st.mr;
    const bs = [{ x: 960, y: 640, w: 290, h: 84, act: ['fold'], label: 'Se coucher', col: '#cfd6e0', fs: 28 }, { x: 1270, y: 640, w: 290, h: 84, act: ['call'], label: call ? 'Suivre ' + Math.min(call, p.chips) : 'Parole', col: '#7CFFB2', fs: 28 }];
    if (p.chips > call) bs.push({ x: 960, y: 744, w: 190, h: 84, act: ['raise', mn], label: 'Mise ' + Math.min(mn, p.bet + p.chips), fs: 26 }, { x: 1165, y: 744, w: 190, h: 84, act: ['raise', st.cb + Math.max(st.mr, pot)], label: 'Pot', fs: 26 }, { x: 1370, y: 744, w: 190, h: 84, act: ['raise', p.bet + p.chips], label: 'Tapis', col: '#ff6b6b', tc: '#fff', fs: 26 });
    return bs;
  },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.stage === 'run') { st.rt -= dt; if (st.rt <= 0) { if (st.street >= 3) this.endHand(st); else this.nextStreet(st, true); } return; }
    if (st.stage !== 'bet') return;
    const p = st.players[st.turn];
    if (p.fold || p.allin) { this.skipDone(st); return; }
    if (p.bot) { st._bt -= dt; if (st._bt <= 0) { const [a, x] = this.bot(st, st.turn); this.act(st, st.turn, a, x); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (cNeedReveal(st) && !st.rv) { st.rv = true; fx('flip'); return; }
      const b = cBtnHit(this.btns(st), t); if (b) { this.act(st, st.turn, b.act[0], b.act[1]); return; }
    }
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, PK_LAB[cd.r] || String(cd.r), SUITS[cd.s], isRed(cd.s), o); },
  draw(c, st) {
    cTable(c, '#1e7a4a'); if (!st.order) return;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(800, 420, 620, 260, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 6; c.stroke();
    cChips(c, st, { line: (s) => { const p = st.players[s]; return p.chips <= 0 && !p.put ? 'éliminé' : '🪙 ' + p.chips + (p.bet ? ' · mise ' + p.bet : '') + (p.last ? ' · ' + p.last : '') + (s === st.btn ? ' · Ⓓ' : ''); } });
    for (let i = 0; i < 5; i++) { const x = 800 - 2.5 * 150 + i * 150 + 6, cd = st.board[i]; if (cd) this.drawC(c, x, 240, 138, 192, cd); else { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; rr(c, x, 240, 138, 192, 16); c.stroke(); } }
    c.fillStyle = '#ffe08a'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Pot : ' + this.pot(st) + '   ·   blindes ' + st.bb / 2 + '/' + st.bb, 800, 480);
    if (st.show || st.stage === 'end') {
      const live = this.live(st); live.forEach((s, i) => { const p = st.players[s], x = 800 + (i - (live.length - 1) / 2) * 360; if (!p.hole) return; this.drawC(c, x - 120, 560, 110, 154, p.hole[0], { hi: p.won > 0 }); this.drawC(c, x + 4, 560, 110, 154, p.hole[1], { hi: p.won > 0 }); emoji(c, p.bot ? '🤖' : p.emo, x - 150, 540, 40, 0); if (st.show) { const v = pkBest(p.hole.concat(st.board)); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.fillText(PK_CAT[v[0]], x, 740); } });
      return;
    }
    const vs = cViewSeat(st);
    if (vs >= 0 && st.players[vs].hole) {
      const p = st.players[vs]; this.drawC(c, 420, 600, 170, 236, p.hole[0], { dim: p.fold }); this.drawC(c, 610, 600, 170, 236, p.hole[1], { dim: p.fold });
      if (st.board.length >= 3 && !p.fold) { const v = pkBest(p.hole.concat(st.board)); c.fillStyle = '#fff'; c.font = `800 28px ${FONT}`; c.fillText(PK_CAT[v[0]], 600, 870); }
      if (st.turn === vs && st.stage === 'bet' && !p.fold && !p.allin) this.btns(st).forEach((b) => cBtn(c, b));
    } else if (st.stage === 'bet' && !st.players[st.turn].bot) cPassScreen(c, st);
    if (st.stage === 'bet' && st.players[st.turn].bot) say(c, '🤖 ' + st.players[st.turn].name + ' réfléchit…', 200, 30, '#fff', { single: true });
  },
});
SFX.chip = () => { tone(1800, 0.04, 'square', 0.04); setTimeout(() => tone(2300, 0.04, 'square', 0.035), 45); };

/* ---------- PILI PILI ---------- */
const PP_MIS = [ // [id, nom, règle, nombre de cartes]
  ['classique', '🌶️ Manche classique', 'Pas de règle spéciale.', 5],
  ['aveugle', '🙈 Pari à l’aveugle', 'On parie AVANT de regarder ses cartes.', 4],
  ['inverse', '🙃 Monde à l’envers', 'La plus PETITE carte remporte le pli.', 5],
  ['dernier', '🏁 Dernier pli double', 'Le dernier pli compte pour 2.', 6],
  ['pasdezero', '🚫 Pas de zéro', 'Interdit de parier 0.', 3],
  ['echange', '🔄 Échange', 'Chacun donne sa plus forte carte à son voisin de gauche.', 5],
  ['secret', '🤫 Paris secrets', 'Les paris restent cachés jusqu’à la fin de la manche.', 4],
  ['double', '🔥 Double piment', 'Les Pilis de cette manche comptent double.', 3],
  ['grosse', '🃏 Grosse main', '8 cartes chacun !', 8],
  ['petite', '🤏 Mini manche', '2 cartes seulement.', 2],
  ['solo', '☝️ Une seule carte', 'Une carte chacun : tout se joue sur un pli.', 1],
  ['longue', '🎢 Montagnes russes', '7 cartes chacun.', 7],
];
const ppVal = (st, cd) => (cd.j ? (st.mis === 'inverse' ? -1 : 99) : st.mis === 'inverse' ? 56 - cd.v : cd.v);
defGame({
  id: 'pilipili', name: 'Pili Pili', icon: '🌶️', cat: 'cartes', min: 3, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#e8402a', '#4a0d07'],
  tag: 'Parie juste sur tes plis',
  how: 'Cartes de 1 à 55, plus un Joker qui gagne toujours. À chaque manche, une carte Mission change les règles (à l’envers, pari à l’aveugle, paris secrets…). Le nombre de cartes distribuées change selon la Mission (de 1 à 8). Après avoir vu tes cartes, parie combien de plis tu vas remporter ; le dernier à parier ne peut pas choisir un pari qui rendrait le total des paris égal au nombre de plis (il y a forcément au moins un perdant !). Chacun pose une carte, la plus forte remporte le pli (pas de couleur à suivre). À la fin de la manche, chaque pli d’écart avec ton pari = 1 Pili 🌶️ de pénalité. Dès qu’un joueur atteint 10 Pilis, celui qui en a le MOINS gagne.',
  maxRow: 8,
  init(st) { st.dealer = -1; st.nm = 0; st.players.forEach((p) => { p.pili = 0; p.score = 0; }); },
  round(st) {
    const o = cOrder(st); st.dealer = o[(o.indexOf(st.dealer) + 1) % o.length] ?? o[0];
    const deck = []; for (let v = 1; v <= 55; v++) deck.push({ v }); deck.push({ v: 0, j: 1 }); shuffle(deck);
    const M = st.nm === 0 ? PP_MIS[0] : pick(PP_MIS.slice(1)); st.mis = M[0]; st.n = M[3]; st.nm++;
    st.hands = [[], [], [], []]; for (const s of o) st.hands[s] = deck.splice(0, st.n);
    if (st.mis === 'echange') { const give = o.map((s) => { const h = st.hands[s]; let k = 0; h.forEach((c, i) => { if (ppVal(st, c) > ppVal(st, h[k])) k = i; }); return h.splice(k, 1)[0]; }); o.forEach((s, i) => st.hands[cNext(st, s)].push(give[i])); }
    for (const h of st.hands) h.sort((a, b) => ppVal(st, a) - ppVal(st, b));
    st.bids = {}; st.pw = {}; o.forEach((s) => (st.pw[s] = 0)); st.stage = 'bid'; st.turn = cNext(st, st.dealer); st.rv = false; st._bt = 1.6; st.trick = []; st.tt = 0; st.msg = ''; st.ntr = 0; st.intro = 2.4;
  },
  allowed(st, s) {
    const o = cOrder(st), out = [];
    for (let b = 0; b <= st.n + (st.mis === 'dernier' ? 1 : 0); b++) {
      if (st.mis === 'pasdezero' && b === 0) continue;
      if (Object.keys(st.bids).length === o.length - 1) { const sum = Object.values(st.bids).reduce((a, x) => a + x, 0); if (sum + b === st.n + (st.mis === 'dernier' ? 1 : 0)) continue; } // le total des paris ne doit jamais tomber juste
      out.push(b);
    }
    return out;
  },
  botBid(st, s) {
    const h = st.hands[s], n = cOrder(st).length, lv = st.players[s].bot;
    let e = 0; if (st.mis === 'aveugle') e = st.n / n; else for (const c of h) { const v = ppVal(st, c); e += c.j ? 1 : Math.pow(Math.max(0, v - 1) / 55, n - 1) * (v > 45 ? 1.1 : 1); }
    e += rnd(-0.6, 0.6) * (4 - lv) / 3; const A = this.allowed(st, s); let best = A[0]; for (const b of A) if (Math.abs(b - e) < Math.abs(best - e)) best = b; return best;
  },
  bid(st, s, b) {
    st.bids[s] = b; st.players[s].last = st.mis === 'secret' ? '🤫' : 'parie ' + b; fx('tap');
    if (Object.keys(st.bids).length === cOrder(st).length) { st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1; return; }
    st.turn = cNext(st, s); st.rv = false; st._bt = rnd(0.7, 1.1);
  },
  legal(st, s) { return st.hands[s].map((c, i) => i); },
  trickWinner(st) { let b = st.trick[0]; for (const t of st.trick) if (ppVal(st, t.c) > ppVal(st, b.c)) b = t; return b.s; },
  collect(st, w) { st.ntr++; st.pw[w] += st.mis === 'dernier' && st.hands.every((h) => !h || !h.length) ? 2 : 1; },
  botPlay(st, s, L) {
    const h = st.hands[s], need = st.bids[s] - st.pw[s], vals = L.map((i) => [i, ppVal(st, h[i])]).sort((a, b) => a[1] - b[1]);
    const best = st.trick.length ? Math.max(...st.trick.map((t) => ppVal(st, t.c))) : -2, win = vals.filter(([, v]) => v > best), lose = vals.filter(([, v]) => v <= best);
    if (need > 0) { if (win.length) return (st.trick.length === cOrder(st).length - 1 ? win[0] : win[win.length - 1])[0]; return vals[0][0]; }
    if (lose.length) return lose[lose.length - 1][0]; return vals[0][0];
  },
  endDeal(st) {
    const o = cOrder(st), m = st.mis === 'double' ? 2 : 1, parts = [];
    for (const s of o) { const d = Math.abs(st.bids[s] - st.pw[s]) * m, p = st.players[s]; p.pili += d; p.score = p.pili; p.last = st.bids[s] + ' → ' + st.pw[s] + (d ? ' · +' + d + '🌶️' : ' ✓'); parts.push(p.name + (d ? ' +' + d : ' ✓')); }
    if (st.players.some((p) => p.pili >= 10)) { const low = Math.min(...st.players.map((p) => p.pili)), ws = st.players.filter((p) => p.pili === low).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + low + ' Pili' + (low > 1 ? 's' : '') + ' !', 4, false); return; }
    win(st, [], 'Pilis : ' + parts.join(' · '), 3.5, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null; if (!st.hands || st.phase !== 'play') return;
    if (st.intro > 0) { st.intro -= dt; return; }
    if (st.stage === 'bid') {
      const cur = st.players[st.turn];
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bid(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.bidBtns(st), t); if (b) { this.bid(st, st.turn, b.v); return; } }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  bidBtns(st) { const A = this.allowed(st, st.turn), n = st.n + 1 + (st.mis === 'dernier' ? 1 : 0), w = Math.min(130, 1200 / n); return [...Array(n).keys()].map((b) => ({ x: 800 - (n * w) / 2 + b * w + 6, y: 470, w: w - 12, h: 100, label: String(b), v: b, on: A.includes(b), fs: 44 })); },
  drawC(c, x, y, w, h, cd, o) {
    o = o || {}; c.save(); c.globalAlpha = o.dim ? 0.45 : 1;
    const hot = cd.j ? ['#2b2b2b', '#ffcc33'] : cd.v > 45 ? ['#c0392b', '#fff'] : cd.v > 30 ? ['#e67e22', '#fff'] : cd.v > 15 ? ['#f1c40f', '#4a3000'] : ['#27ae60', '#fff'];
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 3, y + 6, w, h, 16); c.fill(); c.fillStyle = hot[0]; rr(c, x, y, w, h, 16); c.fill(); if (o.hi) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w * 0.36, 0, TAU); c.fill();
    c.fillStyle = hot[1]; c.font = `900 ${w * 0.42}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cd.j ? '🃏' : cd.v, x + w / 2, y + h / 2 + 3);
    c.font = `900 ${w * 0.16}px ${FONT}`; c.fillText(cd.j ? 'J' : cd.v, x + w * 0.17, y + h * 0.11); const pk = cd.j ? 3 : Math.ceil(cd.v / 14); c.font = `${w * 0.13}px ${FONT}`; c.fillText('🌶️'.repeat(pk), x + w / 2, y + h * 0.88);
    c.restore();
  },
  draw(c, st) {
    cTable(c, '#8a2a1a'); if (!st.hands) return;
    const M = PP_MIS.find((m) => m[0] === st.mis);
    cChips(c, st, { line: (s) => { const p = st.players[s]; const b = st.bids[s]; return '🌶️ ' + p.pili + (b !== undefined ? ' · ' + (st.mis === 'secret' && st.stage === 'play' && st.phase === 'play' ? 'pari ?' : 'pari ' + b) + ' · plis ' + st.pw[s] : ''); } });
    say(c, M[1] + ' — ' + M[2] + '   ·   ' + st.n + ' cartes', -360, 28, '#ffe08a', { single: true, noStroke: true });
    if (st.intro > 0) { c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, 360, 300, 880, 300, 40); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 56px ${FONT}`; c.fillText(M[1], 800, 400); c.font = `800 34px ${FONT}`; c.fillText(M[2], 800, 490); return; }
    if (st.stage === 'bid') {
      const vs = cViewSeat(st), blind = st.mis === 'aveugle';
      if (vs >= 0) {
        cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => (blind ? drawBackGen(c, x, y, w, h) : this.drawC(c, x, y, w, h, st.hands[vs][i])));
        if (vs === st.turn && st.phase === 'play') { say(c, 'Combien de plis vas-tu remporter ?', -100, 34, '#fff', { single: true }); this.bidBtns(st).forEach((b) => cBtn(c, b)); }
        if (st.mis !== 'secret') { const o = cOrder(st), nb = Object.keys(st.bids).length, sum = Object.values(st.bids).reduce((a, x) => a + x, 0), tot = st.n + (st.mis === 'dernier' ? 1 : 0); say(c, 'Total des paris : ' + sum + ' / ' + tot + ' plis' + (nb === o.length - 1 ? '   ·   interdit pour le dernier : ' + (tot - sum) : ''), 210, 26, '#ffe08a', { single: true, noStroke: true }); }
      } else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      if (st.players[st.turn].bot) say(c, '🤖 ' + st.players[st.turn].name + ' parie…', -100, 30, '#fff', { single: true });
      return;
    }
    tkDraw(c, st, this);
  },
});
