'use strict';
/* ===== Démineur, 2048 duel, Puyo duel, Jungle Speed, Sudoku, Mots croisés, Super Run, Tirs au but ===== */

// disposition commune des jeux « un puits par joueur » (Tetris-like) : grand pour ceux qui regardent cet écran
function wellViews(st, cols, rows, opt) {
  const H = st.H || 1000, big = E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat], small = st.players.map((p) => p.seat).filter((s) => !big.includes(s)), V = [], sc = opt.smallCell;
  if (big.length <= 1) {
    const top = small.length ? opt.smallTop : 40, cs = Math.min(opt.maxCell, 900 / cols, (H - top - 170) / rows), w = cs * cols;
    if (big.length) V.push({ s: big[0], x: 500 - w / 2, y: top + 20, cs, rot: 0, area: [0, 0, 1000, H] });
    small.forEach((s, i) => { const ww = sc * cols; V.push({ s, x: 500 + (i - (small.length - 1) / 2) * 300 - ww / 2, y: 40, cs: sc, small: 1 }); });
  } else {
    const half = H / 2, cs = Math.min(opt.maxCell * 0.75, (half - 140) / rows, 620 / cols), w = cs * cols;
    big.slice(0, 2).forEach((s, i) => V.push({ s, x: 450 - w / 2, y: i ? half + 60 : 60, cs, rot: i || E.mode !== 'local' ? 0 : Math.PI, area: i ? [0, half, 1000, half] : [0, 0, 1000, half] }));
    small.forEach((s, i) => { const ww = sc * 0.8 * cols; V.push({ s, x: 850 - ww / 2, y: i ? half + 60 : 60, cs: sc * 0.8, small: 1 }); });
  }
  return V;
}
function wellBigCs(st, cols, rows, opt) { const H = st.H || 1000; return Math.min(opt.maxCell, 900 / cols, (H - (st.players.length > 1 ? opt.smallTop : 40) - 170) / rows); }
function swipeDir(dx, dy, min) { if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return null; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'); }

/* ---------- DÉMINEUR ---------- */
defGame({
  id: 'demineur', name: 'Démineur', icon: '⛏️', cat: 'strategie', min: 1, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#7f8c8d', '#2c3e50'],
  tag: 'Seul ou chacun son tour',
  how: 'Touche deux fois rapidement une case pour la découvrir (un seul tap pose un drapeau 🚩). Un chiffre indique combien de mines la touchent (même en diagonale). Seul : découvre toutes les cases sans mine ; un tap pose (ou enlève) un drapeau 🚩, deux taps rapides découvrent la case. À plusieurs : chacun son tour découvre UNE case et marque autant de points que de cases ouvertes ; tomber sur une mine coûte une vie (3 vies). Quand tout est découvert, le meilleur score gagne.',
  init(st) { st.H = stretchH(40, 2); st.C = 9; st.R = clamp(Math.floor(((st.H || 1000) - 330) / 106), 9, 16); },
  round(st) {
    const n = st.C * st.R; st.m = new Array(n).fill(0); st.o = new Array(n).fill(0); st.n = new Array(n).fill(0); st.mines = Math.round(n * 0.16); st.ready = false;
    st.order = plOrder(st); st.turn = st.order[0]; st.t = 0; st.flag = false; st.msg = ''; st._bt = 1;
    st.players.forEach((p) => { p.pts = 0; p.lives = st.players.length === 1 ? 1 : 3; p.alive = 1; p.score = 0; });
  },
  nb(st, i) { const x = i % st.C, y = (i / st.C) | 0, o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < st.C && Y < st.R) o.push(Y * st.C + X); } return o; },
  gen(st, safe) { const ban = new Set([safe, ...this.nb(st, safe)]); let k = 0; while (k < st.mines) { const i = ri(0, st.C * st.R - 1); if (st.m[i] || ban.has(i)) continue; st.m[i] = 1; k++; } for (let i = 0; i < st.m.length; i++) st.n[i] = this.nb(st, i).filter((j) => st.m[j]).length; st.ready = true; },
  open(st, i) { let c = 0; const q = [i]; while (q.length) { const j = q.pop(); if (st.o[j] === 1) continue; st.o[j] = 1; c++; if (!st.n[j]) for (const k of this.nb(st, j)) if (st.o[k] !== 1 && !st.m[k]) q.push(k); } return c; },
  left(st) { return st.o.filter((v, i) => v !== 1 && !st.m[i]).length; },
  reveal(st, i) {
    if (!st.ready) this.gen(st, i);
    const p = st.players[st.turn];
    if (st.m[i]) { st.o[i] = 3; p.lives--; fx('boom'); st.msg = pname(st, p.seat) + ' tombe sur une mine !'; if (p.lives <= 0) p.alive = 0; }
    else { const c = this.open(st, i); p.pts += c; p.score = p.pts; fx(c > 5 ? 'good' : 'pop'); st.msg = st.players.length > 1 ? pname(st, p.seat) + ' +' + c : ''; }
    const al = st.players.filter((q) => q.alive);
    if (st.players.length === 1) { if (!p.alive) { st.over = true; win(st, [], '💥 Boum ! ' + Math.floor(st.t) + ' s', 3); return; } if (!this.left(st)) { st.over = true; win(st, [p.seat], '🏆 Déminé en ' + Math.floor(st.t) + ' s !', 4); return; } return; }
    if (!this.left(st) || al.length <= 1) { const pool = al.length ? al : st.players, best = Math.max(...pool.map((q) => q.pts)), ws = pool.filter((q) => q.pts === best).map((q) => q.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + best + ' cases !', 4, false); return; }
    let k = st.order.indexOf(st.turn); do { k = (k + 1) % st.order.length; } while (!st.players[st.order[k]].alive); st.turn = st.order[k]; st._bt = rnd(0.8, 1.3);
  },
  botMove(st, lv) {
    const C = st.C * st.R, mine = new Set(st.o.map((v, i) => (v === 3 || v === 2 ? i : -1)).filter((i) => i >= 0)), safe = new Set();
    for (let it = 0; it < 4; it++) for (let i = 0; i < C; i++) { if (st.o[i] !== 1 || !st.n[i]) continue; const nb = this.nb(st, i), U = nb.filter((j) => st.o[j] !== 1 && !mine.has(j)), K = nb.filter((j) => mine.has(j)).length; if (!U.length) continue; if (st.n[i] - K === 0) U.forEach((j) => safe.add(j)); else if (st.n[i] - K === U.length) U.forEach((j) => mine.add(j)); }
    const s = [...safe].filter((j) => st.o[j] !== 1); if (s.length && Math.random() < [0, 0.55, 0.85, 1][lv]) return pick(s);
    const cand = []; for (let i = 0; i < C; i++) if (st.o[i] !== 1 && st.o[i] !== 3 && !mine.has(i)) cand.push(i);
    return pick(cand.length ? cand : [...Array(C).keys()].filter((i) => st.o[i] === 0));
  },
  geo(st) { const H = st.H || 1000, cs = Math.min(106, (H - 330) / st.R); return { cs, x0: 500 - (cs * st.C) / 2, y0: 190 }; },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    st.t += dt; const p = st.players[st.turn], G = this.geo(st);
    if (p.bot) { st._bt -= dt; if (st._bt <= 0) this.reveal(st, !st.ready ? ri(0, st.C * st.R - 1) : this.botMove(st, p.bot)); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      const x = Math.floor((t.x - G.x0) / G.cs), y = Math.floor((t.y - G.y0) / G.cs); if (x < 0 || y < 0 || x >= st.C || y >= st.R) continue;
      const i = y * st.C + x; if (st.o[i] === 1 || st.o[i] === 3) continue;
      /* un tap = drapeau ; deux taps rapides sur la même case = découvrir */
      const L = st.lastTap; if (L && L.i === i && st.t - L.t < 0.38) { st.lastTap = null; st.o[i] = L.prev; if (L.prev === 2) { fx('tap'); return; } this.reveal(st, i); return; }
      st.lastTap = { i, t: st.t, prev: st.o[i] }; st.o[i] = st.o[i] === 2 ? 0 : 2; fx('tap'); return;
    }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#2c3e50'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.order) return;
    const G = this.geo(st), cs = G.cs, NC = ['', '#3a7bd5', '#2e9e5b', '#d64545', '#6a3fb5', '#b5651d', '#1aa3a3', '#222', '#777'];
    for (let i = 0; i < st.C * st.R; i++) {
      const x = G.x0 + (i % st.C) * cs, y = G.y0 + ((i / st.C) | 0) * cs, o = st.o[i];
      if (o === 1) { c.fillStyle = '#dfe6e9'; c.fillRect(x + 1, y + 1, cs - 2, cs - 2); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x + 1, y + 1, cs - 2, 4); c.fillRect(x + 1, y + 1, 4, cs - 2); if (st.n[i]) { c.fillStyle = NC[st.n[i]]; c.font = `900 ${cs * 0.55}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(st.n[i], x + cs / 2, y + cs / 2 + 2); } }
      else { const g = c.createLinearGradient(x, y, x + cs, y + cs); g.addColorStop(0, '#a9b9ba'); g.addColorStop(1, '#5f6d70'); c.fillStyle = g; rr(c, x + 2, y + 2, cs - 4, cs - 4, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; rr(c, x + 5, y + 4, cs - 10, cs * 0.18, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; rr(c, x + 2, y + 2, cs - 4, cs - 4, 8); c.stroke(); if (o === 2) emoji(c, '🚩', x + cs / 2, y + cs / 2, cs * 0.6, 0); if (o === 3) { c.fillStyle = '#e74c3c'; c.fillRect(x + 1, y + 1, cs - 2, cs - 2); emoji(c, '💣', x + cs / 2, y + cs / 2, cs * 0.65, 0); } }
      if (st.phase === 'end' && st.m[i] && o !== 3) emoji(c, '💣', x + cs / 2, y + cs / 2, cs * 0.55, 0);
    }
    const n = st.order.length;
    if (n > 1) st.order.forEach((s, i) => { const p = st.players[s], w = 940 / n, x = 30 + i * w; c.fillStyle = s === st.turn ? SEATS[s].c : 'rgba(0,0,0,.35)'; rr(c, x + 4, 50, w - 8, 110, 22); c.fill(); emoji(c, p.alive ? (p.bot ? '🤖' : p.emo) : '💀', x + 40, 105, 40, 0); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.pts + ' · ' + '❤️'.repeat(Math.max(0, p.lives)), x + 70, 105); });
    else { c.fillStyle = '#fff'; c.font = `900 36px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⏱ ' + Math.floor(st.t) + ' s   ·   💣 ' + st.mines + '   ·   reste ' + this.left(st), 500, 110); c.font = `800 30px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('👆 1 tap : 🚩 drapeau   ·   👆👆 2 taps : découvrir', 500, H - 80); }
    if (st.msg) { c.fillStyle = '#ffe08a'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.fillText(st.msg, 500, G.y0 + st.R * cs + 40); }
  },
});

/* ---------- 2048 DUEL ---------- */
const T48_COL = { 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
function t48Move(g, dir) { // renvoie [nouvelle grille, gains, plus grande fusion] ou null
  const L = (r) => { const t = r.filter((v) => v !== 0); const out = []; let gain = 0, big = 0; for (let i = 0; i < t.length; i++) { if (t[i] > 0 && t[i] === t[i + 1]) { out.push(t[i] * 2); gain += t[i] * 2; big = Math.max(big, t[i] * 2); i++; } else out.push(t[i]); } while (out.length < 4) out.push(0); return [out, gain, big]; };
  const n = g.slice(); let gain = 0, big = 0, moved = false;
  for (let k = 0; k < 4; k++) {
    const idx = [0, 1, 2, 3].map((i) => dir === 'L' ? k * 4 + i : dir === 'R' ? k * 4 + 3 - i : dir === 'U' ? i * 4 + k : (3 - i) * 4 + k);
    // les rochers (-1) coupent la ligne en segments
    const row = idx.map((i) => g[i]), res = []; let seg = [];
    const flush = () => { if (!seg.length) return; const [o, ga, b] = L(seg); res.push(...o.slice(0, seg.length)); gain += ga; big = Math.max(big, b); seg = []; };
    for (const v of row) { if (v === -1) { flush(); res.push(-1); } else seg.push(v); } flush();
    idx.forEach((i, j) => { if (n[i] !== res[j]) moved = true; n[i] = res[j]; });
  }
  return moved ? [n, gain, big] : null;
}
function t48Add(g) { const e = g.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0); if (e.length) g[pick(e)] = Math.random() < 0.9 ? 2 : 4; }
const T48_OPT = { maxCell: 210, smallTop: 300, smallCell: 55 };
defGame({
  id: 'duel2048', name: '2048 duel', icon: '🟧', cat: 'modernes', min: 1, max: 4, humans: [1, 2], target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#edc22e', '#7a5a12'],
  tag: 'Fusionne, et envoie des rochers',
  how: 'Glisse le doigt dans une direction : toutes les tuiles glissent, et deux tuiles identiques fusionnent. À chaque fusion de 64 ou plus, tu envoies un rocher 🪨 chez un adversaire : il bloque une case (et coupe les lignes) pendant 12 coups. Celui qui ne peut plus bouger est éliminé ; le premier à 2048 gagne aussi ! Seul : fais le meilleur score. Clavier : flèches.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.drag = {}; for (const p of st.players) { p.g = new Array(16).fill(0); p.age = new Array(16).fill(0); t48Add(p.g); t48Add(p.g); p.pts = 0; p.alive = 1; p.flash = 0; p._t = rnd(0.6, 1); } },
  views(st) { return wellViews(st, 4, 4, T48_OPT); },
  move(st, p, dir) {
    const r = t48Move(p.g, dir); if (!r) return false; const [g, gain, big] = r;
    for (let i = 0; i < 16; i++) if (g[i] === -1) { p.age[i]--; if (p.age[i] <= 0) g[i] = 0; }
    p.g = g; p.pts += gain; t48Add(p.g); fx(gain ? 'pop' : 'tick');
    if (big >= 64 && st.players.length > 1) { const foes = st.players.filter((q) => q !== p && q.alive), q = foes.length && pick(foes); if (q) { const e = q.g.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0); if (e.length) { const i = pick(e); q.g[i] = -1; q.age[i] = 12; q.flash = 0.6; fx('bad'); } } }
    if (big >= 2048) { if (st.players.length === 1) { st.over = true; win(st, [p.seat], '2048 atteint ! ' + p.pts + ' points', 4); } else win(st, [p.seat], pname(st, p.seat) + ' atteint 2048 !', 3); return true; }
    if (!['L', 'R', 'U', 'D'].some((d) => t48Move(p.g, d))) { p.alive = 0; fx('boom'); this.check(st); }
    return true;
  },
  check(st) { const al = st.players.filter((q) => q.alive); if (st.players.length === 1) { if (!al.length) { st.over = true; win(st, [], st.players[0].pts + ' points', 3.5); } return; } if (al.length <= 1) win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' tient le plus longtemps !' : 'Égalité', 2.6); },
  bot(p) { let best = null, bv = -1e9; for (const d of ['L', 'R', 'U', 'D']) { const r = t48Move(p.g, d); if (!r) continue; const g = r[0]; let v = g.filter((x) => x === 0).length * 12 + r[1] * 0.1; const mx = Math.max(...g); if (g[0] === mx || g[3] === mx || g[12] === mx || g[15] === mx) v += 20; if (d === 'U' && p.bot >= 2) v -= 6; v += rnd(0, [0, 30, 8, 1][p.bot]); if (v > bv) { bv = v; best = d; } } return best; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.drag || st.phase !== 'play') return;
    const V = this.views(st);
    for (const ev of raw) {
      if (ev.ty === 'kd') { const p = st.players[ev.seat >= 0 ? ev.seat : (V.find((v) => !v.small) || {}).s ?? 0]; if (!p || !p.alive || p.bot) continue; const a = String(ev.id).split(':')[1]; this.move(st, p, { left: 'L', right: 'R', jump: 'U', act: 'D' }[a]); continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const v = ev.seat >= 0 ? { s: ev.seat, rot: 0 } : V.find((w) => !w.small && ev.y >= w.area[1] && ev.y <= w.area[1] + w.area[3]); if (v) st.drag[key] = { s: v.s, x: ev.x, y: ev.y, rot: v.rot }; }
      else if (ev.ty === 'u') { const d = st.drag[key]; delete st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || p.bot) continue; let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; } const dir = swipeDir(dx, dy, 40); if (dir) this.move(st, p, dir); }
    }
    for (const p of st.players) { p.flash = Math.max(0, p.flash - dt); if (p.bot && p.alive) { p._t -= dt; if (p._t <= 0) { p._t = [0, 0.9, 0.6, 0.4][p.bot]; const d = this.bot(p); if (d) this.move(st, p, d); if (st.phase !== 'play') return; } } }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#faf8ef'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.drag) return;
    for (const v of this.views(st)) {
      const p = st.players[v.s], cs = v.cs, w = cs * 4; c.save(); if (v.rot) { c.translate(500, v.area[1] + v.area[3] / 2); c.rotate(v.rot); c.translate(-500, -(v.area[1] + v.area[3] / 2)); }
      c.fillStyle = p.flash > 0 ? '#e08070' : '#bbada0'; rr(c, v.x - cs * 0.08, v.y - cs * 0.08, w + cs * 0.16, w + cs * 0.16, cs * 0.12); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = v.small ? 4 : 8; c.stroke();
      for (let i = 0; i < 16; i++) { const x = v.x + (i % 4) * cs, y = v.y + ((i / 4) | 0) * cs, val = p.g[i]; if (val) { c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, x + cs * 0.06, y + cs * 0.1, cs * 0.88, cs * 0.88, cs * 0.1); c.fill(); } c.fillStyle = val === -1 ? '#6d5d4b' : val ? T48_COL[val] || '#3c3a32' : '#cdc1b4'; rr(c, x + cs * 0.06, y + cs * 0.06, cs * 0.88, cs * 0.88, cs * 0.1); c.fill(); if (val > 0) { c.fillStyle = 'rgba(255,255,255,.22)'; rr(c, x + cs * 0.1, y + cs * 0.09, cs * 0.8, cs * 0.16, cs * 0.06); c.fill(); } if (val === -1) emoji(c, '🪨', x + cs / 2, y + cs / 2, cs * 0.55, 0); else if (val) { c.fillStyle = val <= 4 ? '#776e65' : '#fff'; c.font = `900 ${cs * (val >= 1000 ? 0.3 : val >= 100 ? 0.38 : 0.48)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(val, x + cs / 2, y + cs / 2 + 2); } }
      emoji(c, p.bot ? '🤖' : p.emo, v.x + w / 2 - (v.small ? 30 : 80), v.y + w + (v.small ? 30 : 60), v.small ? 30 : 50, 0); c.fillStyle = '#776e65'; c.font = `900 ${v.small ? 24 : 40}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.pts, v.x + w / 2 - (v.small ? 10 : 40), v.y + w + (v.small ? 30 : 60));
      if (!p.alive) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(v.x, v.y, w, w); emoji(c, '💀', v.x + w / 2, v.y + w / 2, w * 0.4, 0); }
      c.restore();
    }
  },
});

/* ---------- PUYO DUEL ---------- */
const PY_W = 6, PY_H = 12, PY_COL = ['', '#ff4d4d', '#33c25a', '#3d7bff', '#ffd23d', '#b06bff'], PY_OPT = { maxCell: 120, smallTop: 330, smallCell: 22 };
const PY_ROT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function pyCells(p) { const [dx, dy] = PY_ROT[p.r]; return [[p.x, p.y, p.a], [p.x + dx, p.y + dy, p.b]]; }
function pyFits(b, cells) { return cells.every(([x, y]) => x >= 0 && x < PY_W && y < PY_H && (y < 0 || !b[y * PY_W + x])); }
function pyFall(b) { let moved = false; for (let x = 0; x < PY_W; x++) { let w = PY_H - 1; for (let y = PY_H - 1; y >= 0; y--) { const v = b[y * PY_W + x]; if (v) { if (y !== w) { b[w * PY_W + x] = v; b[y * PY_W + x] = 0; moved = true; } w--; } } } return moved; }
function pyGroups(b) { // groupes de 4+ ; renvoie les cases à éclater
  const seen = new Array(b.length).fill(0), pop = new Set();
  for (let i = 0; i < b.length; i++) { const v = b[i]; if (!v || v === 9 || seen[i]) continue; const g = [i], st = [i]; seen[i] = 1; while (st.length) { const j = st.pop(), x = j % PY_W, y = (j / PY_W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = Y * PY_W + X; if (X >= 0 && X < PY_W && Y >= 0 && Y < PY_H && !seen[k] && b[k] === v) { seen[k] = 1; g.push(k); st.push(k); } } } if (g.length >= 4) for (const k of g) { pop.add(k); const x = k % PY_W, y = (k / PY_W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, q = Y * PY_W + X; if (X >= 0 && X < PY_W && Y >= 0 && Y < PY_H && b[q] === 9) pop.add(q); } } }
  return pop;
}
function pySim(b0) { const b = b0.slice(); let chain = 0, n = 0; pyFall(b); for (;;) { const P = pyGroups(b); if (!P.size) break; chain++; n += P.size; for (const k of P) b[k] = 0; pyFall(b); } return [b, chain, n]; }
defGame({
  id: 'puyo', name: 'Puyo duel', icon: '🫧', cat: 'modernes', min: 1, max: 4, humans: [1, 2], target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#ff6bd6', '#3a1a6b'],
  tag: 'Combos de couleurs et déchets',
  how: 'Des paires de bulles tombent. Glisse le doigt pour les déplacer, touche pour les tourner, glisse vite vers le bas pour les lâcher. 4 bulles de même couleur qui se touchent éclatent ; si leur chute en fait éclater d’autres, c’est une CHAÎNE ! Chaque chaîne envoie des bulles grises chez un adversaire (elles disparaissent quand des bulles éclatent à côté). Celui qui remplit sa colonne de départ est éliminé. Seul : tiens le plus longtemps possible. Clavier : flèches, ↑ pour tourner.',
  init(st) { st.H = stretchH(40, 2.1); },
  round(st) { st.drag = {}; st.t = 0; for (const p of st.players) { Object.assign(p, { b: new Array(PY_W * PY_H).fill(0), alive: 1, inc: 0, pts: 0, res: 0, chain: 0, fl: 0 }); p.nx = [ri(1, 4), ri(1, 4)]; this.spawn(st, p); } },
  spawn(st, p) { p.pc = { x: 2, y: 0, r: 0, a: p.nx[0], b: p.nx[1] }; p.nx = [ri(1, 4), ri(1, 4)]; p.fall = 0; p.lock = 0; p._plan = null; if (!pyFits(p.b, pyCells(p.pc))) { p.alive = 0; fx('boom'); this.check(st); } },
  check(st) { const al = st.players.filter((q) => q.alive); if (st.players.length === 1) { if (!al.length) { st.over = true; win(st, [], st.players[0].pts + ' points', 3.5); } return; } if (al.length <= 1) win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' gagne le duel !' : 'Égalité', 2.6); },
  views(st) { return wellViews(st, PY_W, PY_H, PY_OPT); },
  try(p, dx, dr) { const q = Object.assign({}, p.pc, { x: p.pc.x + dx, r: (p.pc.r + dr) % 4 }); for (const k of dr ? [0, -1, 1] : [0]) { const q2 = Object.assign({}, q, { x: q.x + k }); if (pyFits(p.b, pyCells(q2))) { p.pc = q2; return true; } } return false; },
  place(st, p) { for (const [x, y, v] of pyCells(p.pc)) if (y >= 0) p.b[y * PY_W + x] = v; p.pc = null; p.res = 0.15; p.chain = 0; fx('tick'); },
  step(st, p) { // une étape de résolution (chute puis éclatement)
    if (pyFall(p.b)) { p.res = 0.12; return; }
    const P = pyGroups(p.b);
    if (P.size) { p.chain++; const n = [...P].filter((k) => p.b[k] !== 9).length; for (const k of P) p.b[k] = 0; const gain = n * 10 * [1, 1, 8, 16, 32, 64, 96, 128][Math.min(7, p.chain)]; p.pts += gain; p.fl = 0.25; fx(p.chain > 1 ? 'good' : 'pop');
      if (st.players.length > 1) { let send = Math.floor(gain / 70 * (1 + st.t / 45)); const cancel = Math.min(send, p.inc); p.inc -= cancel; send -= cancel; if (send) { const foes = st.players.filter((q) => q !== p && q.alive); if (foes.length) pick(foes).inc += send; } }
      p.res = 0.35; return; }
    // fin : déchets
    if (p.inc) { const k = Math.min(p.inc, 18); p.inc -= k; const cols = shuffle([0, 1, 2, 3, 4, 5]); for (let i = 0; i < k; i++) { const x = cols[i % 6], y = [...Array(PY_H).keys()].reverse().find((yy) => !p.b[yy * PY_W + x]); if (y !== undefined && y >= 0) p.b[y * PY_W + x] = 9; } fx('bad'); }
    p.res = 0; this.spawn(st, p);
  },
  botPlan(p) {
    let best = null;
    for (let r = 0; r < 4; r++) for (let x = 0; x < PY_W; x++) {
      const q = { x, y: 0, r, a: p.pc.a, b: p.pc.b }; if (!pyFits(p.b, pyCells(q))) continue; while (pyFits(p.b, pyCells(Object.assign({}, q, { y: q.y + 1 })))) q.y++;
      const b = p.b.slice(); for (const [cx, cy, v] of pyCells(q)) if (cy >= 0) b[cy * PY_W + cx] = v; const [b2, ch, n] = pySim(b);
      let v = ch * ch * 30 + n * 2, h = 0; for (let i = 0; i < b2.length; i++) if (b2[i]) { h += PY_H - ((i / PY_W) | 0); const xx = i % PY_W, yy = (i / PY_W) | 0; if (xx < PY_W - 1 && b2[i] === b2[i + 1] && b2[i] !== 9) v += 3; if (yy < PY_H - 1 && b2[i] === b2[i + PY_W] && b2[i] !== 9) v += 3; }
      v -= h * 0.35; if (b2[2] || b2[PY_W + 2]) v -= 500; v += rnd(0, [0, 25, 8, 1][p.bot]); if (!best || v > best.v) best = { x, r, v };
    }
    return best || { x: 2, r: 0 };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.drag || st.phase !== 'play') return;
    st.t += dt; const grav = Math.max(0.07, 0.6 - st.t * 0.006), V = this.views(st);
    for (const ev of raw) {
      if (ev.ty === 'kd') { const p = st.players[ev.seat >= 0 ? ev.seat : (V.find((v) => !v.small) || {}).s ?? 0]; if (!p || !p.alive || p.bot || !p.pc) continue; const a = String(ev.id).split(':')[1]; if (a === 'left') this.try(p, -1, 0); else if (a === 'right') this.try(p, 1, 0); else if (a === 'jump') this.try(p, 0, 1); else if (a === 'act') { while (pyFits(p.b, pyCells(Object.assign({}, p.pc, { y: p.pc.y + 1 })))) p.pc.y++; this.place(st, p); } continue; }
      if (ev.ty === 'ku') continue; const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const v = ev.seat >= 0 ? { s: ev.seat, rot: 0, cs: wellBigCs(st, PY_W, PY_H, PY_OPT) } : V.find((w) => !w.small && ev.y >= w.area[1] && ev.y <= w.area[1] + w.area[3]); if (v) st.drag[key] = { s: v.s, x: ev.x, y: ev.y, t: st.t, mx: 0, my: 0, rot: v.rot, cs: v.cs * 1.1 }; }
      else if (ev.ty === 'm') { const d = st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.pc) continue; let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; } while (dx - d.mx > d.cs) { d.mx += d.cs; this.try(p, 1, 0); } while (dx - d.mx < -d.cs) { d.mx -= d.cs; this.try(p, -1, 0); } while (dy - d.my > d.cs) { d.my += d.cs; const q = Object.assign({}, p.pc, { y: p.pc.y + 1 }); if (pyFits(p.b, pyCells(q))) p.pc = q; } }
      else if (ev.ty === 'u') { const d = st.drag[key]; delete st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.pc) continue; let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; } const T = st.t - d.t; if (Math.abs(dx) < d.cs * 0.6 && Math.abs(dy) < d.cs * 0.6 && T < 0.35) { this.try(p, 0, 1); fx('flip'); } else if (dy > d.cs * 2.2 && T < 0.3 && dy > Math.abs(dx) * 1.5) { while (pyFits(p.b, pyCells(Object.assign({}, p.pc, { y: p.pc.y + 1 })))) p.pc.y++; this.place(st, p); } }
    }
    for (const p of st.players) {
      if (!p.alive) continue; p.fl = Math.max(0, p.fl - dt);
      if (st.players.length > 1 && st.t > 60) { p._mg = (p._mg || 0) + dt; if (p._mg > 15) { p._mg = 0; p.inc += 2; } } // temps limite : des bulles grises arrivent d'elles-mêmes
      if (!p.pc) { p.res -= dt; if (p.res <= 0) this.step(st, p); if (st.phase !== 'play') return; continue; }
      if (p.bot) { if (!p._plan) { p._plan = this.botPlan(p); p._mt = 0.3; } p._mt -= dt; if (p._mt <= 0) { p._mt = [0, 0.2, 0.12, 0.07][p.bot]; if (p.pc.r !== p._plan.r) { if (!this.try(p, 0, 1)) p._plan.r = p.pc.r; } else if (p.pc.x !== p._plan.x) { if (!this.try(p, Math.sign(p._plan.x - p.pc.x), 0)) p._plan.x = p.pc.x; } else { while (pyFits(p.b, pyCells(Object.assign({}, p.pc, { y: p.pc.y + 1 })))) p.pc.y++; this.place(st, p); continue; } } }
      const q = Object.assign({}, p.pc, { y: p.pc.y + 1 });
      if (pyFits(p.b, pyCells(q))) { p.lock = 0; p.fall += dt; if (p.fall >= grav) { p.fall = 0; p.pc = q; } } else { p.lock += dt; if (p.lock > 0.45) this.place(st, p); }
    }
  },
  blob(c, x, y, cs, v, a) { c.globalAlpha = a || 1; if (v === 9) { c.fillStyle = '#c9c9d6'; c.beginPath(); c.arc(x + cs / 2, y + cs / 2, cs * 0.44, 0, TAU); c.fill(); c.globalAlpha = 1; return; } const g = c.createRadialGradient(x + cs * 0.35, y + cs * 0.32, cs * 0.05, x + cs / 2, y + cs / 2, cs * 0.5); g.addColorStop(0, '#fff'); g.addColorStop(0.3, PY_COL[v]); g.addColorStop(1, PY_COL[v]); c.fillStyle = g; c.beginPath(); c.arc(x + cs / 2, y + cs / 2, cs * 0.46, 0, TAU); c.fill(); if (cs > 30) { c.fillStyle = '#222'; c.beginPath(); c.arc(x + cs * 0.36, y + cs * 0.45, cs * 0.06, 0, TAU); c.arc(x + cs * 0.64, y + cs * 0.45, cs * 0.06, 0, TAU); c.fill(); } c.globalAlpha = 1; },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1a6b'); g.addColorStop(1, '#14082a'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.drag) return;
    for (const v of this.views(st)) {
      const p = st.players[v.s], cs = v.cs, w = cs * PY_W, h = cs * PY_H; c.save(); if (v.rot) { c.translate(500, v.area[1] + v.area[3] / 2); c.rotate(v.rot); c.translate(-500, -(v.area[1] + v.area[3] / 2)); }
      c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, v.x - 6, v.y - 6, w + 12, h + 12, 12); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = v.small ? 3 : 6; c.stroke();
      c.fillStyle = 'rgba(255,80,80,.18)'; c.fillRect(v.x + 2 * cs, v.y, cs, cs);
      for (let i = 0; i < PY_W * PY_H; i++) if (p.b[i]) this.blob(c, v.x + (i % PY_W) * cs, v.y + ((i / PY_W) | 0) * cs, cs, p.b[i]);
      if (p.pc) for (const [x, y, val] of pyCells(p.pc)) if (y >= 0) this.blob(c, v.x + x * cs, v.y + y * cs, cs, val);
      if (p.fl > 0) { c.fillStyle = `rgba(255,255,255,${p.fl * 1.5})`; c.fillRect(v.x, v.y, w, h); }
      if (p.inc) { c.fillStyle = '#c9c9d6'; c.font = `900 ${v.small ? 18 : 28}px ${FONT}`; c.textAlign = 'center'; c.fillText('⚪×' + p.inc, v.x + w / 2, v.y - (v.small ? 12 : 22)); }
      if (!v.small) { const q = cs * 0.6; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, v.x + w + 20, v.y, q + 20, q * 2 + 20, 10); c.fill(); this.blob(c, v.x + w + 30, v.y + 10, q, p.nx[1]); this.blob(c, v.x + w + 30, v.y + 10 + q, q, p.nx[0]); }
      emoji(c, p.bot ? '🤖' : p.emo, v.x + w / 2, v.y + h + (v.small ? 22 : 40), v.small ? 26 : 44, 0); c.fillStyle = '#fff'; c.font = `900 ${v.small ? 18 : 30}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.pts, v.x + w / 2, v.y + h + (v.small ? 46 : 84));
      if (p.chain > 1 && p.res > 0) { c.fillStyle = '#ffe08a'; c.font = `900 ${v.small ? 20 : 48}px ${FONT}`; c.fillText(p.chain + ' chaînes !', v.x + w / 2, v.y + h / 2); }
      if (!p.alive) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(v.x, v.y, w, h); emoji(c, '💀', v.x + w / 2, v.y + h / 2, v.small ? 50 : 120, 0); }
      c.restore();
    }
  },
});

/* ---------- JUNGLE SPEED ---------- */
const JS_SH = ['●', '■', '▲', '◆', '✚', '★', '⬟', '⬢'], JS_CL = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db'];
function jsCard(c, x, y, s, cd, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(4, 6, s, 0, TAU); c.fill(); c.fillStyle = '#fdf6e3'; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (cd.sp === 'in') { c.font = `${s}px ${FONT}`; c.fillText('➡️', -s * 0.45, 0); c.fillText('⬅️', s * 0.45, 0); }
  else if (cd.sp === 'col') { JS_CL.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * 0.8, i * Math.PI / 2, (i + 1) * Math.PI / 2); c.fill(); }); }
  else { c.fillStyle = JS_CL[cd.c]; c.font = `900 ${s * 1.2}px ${FONT}`; c.fillText(JS_SH[cd.h], 0, s * 0.05); }
  c.restore();
}
defGame({
  id: 'jungle', name: 'Jungle Speed', icon: '🌴', cat: 'reflexes', min: 2, max: 4, target: 2, input: 'raw', noCorners: true,
  grad: ['#27ae60', '#0b3d20'],
  tag: 'Attrape le totem le premier !',
  how: 'À ton tour, TOUCHE ton paquet pour retourner ta carte. Dès que TA carte visible a le même symbole que celle d’un autre joueur (la couleur ne compte pas !), c’est un duel : TOUCHE le totem au centre (du côté qui est face à toi) pour l’attraper. Il file alors vers le gagnant. Le gagnant donne sa pile visible au perdant, qui reprend aussi la sienne. Attraper pour rien = tu ramasses toutes les piles visibles ! Carte ➡️⬅️ : tout le monde attrape, le plus rapide pose sa pile au centre. Carte 4 couleurs : jusqu’à la prochaine, on compare les COULEURS. Le premier sans carte gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    const deck = []; for (let h = 0; h < 8; h++) for (let c = 0; c < 4; c++) deck.push({ h, c }, { h, c }); for (let i = 0; i < 3; i++) deck.push({ sp: 'in' }, { sp: 'col' }); shuffle(deck);
    st.order = plOrder(st); st.players.forEach((p) => { p.h = []; p.rv = []; p.fb = null; }); deck.forEach((cd, i) => st.players[st.order[i % st.order.length]].h.push(cd));
    st.pot = []; st.turn = st.order[0]; st.tick = 1.2; st.mode = 'shape'; st.allin = false; st.t = 0; st.lock = 0; st.idle = 0; st.tot = [500, (st.H || 1000) / 2]; st.totS = -1;
  },
  top(p) { return p.rv[p.rv.length - 1]; },
  match(st, a, b) { if (!a || !b || a.sp || b.sp) return false; return st.mode === 'col' ? a.c === b.c : a.h === b.h; },
  duels(st) { const o = st.order, out = []; for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) if (this.match(st, this.top(st.players[o[i]]), this.top(st.players[o[j]]))) out.push([o[i], o[j]]); return out; },
  grab(st, s) {
    const p = st.players[s];
    if (st.allin) { st.pot.push(...p.rv); p.rv = []; st.allin = false; p.fb = { txt: 'Pile au centre !', t: 1.3 }; fx('good'); st.lock = 0.8; st.totS = s; return this.checkWin(st); }
    const ds = this.duels(st).filter((d) => d.includes(s));
    if (ds.length) { for (const d of ds) { const L = st.players[d[0] === s ? d[1] : d[0]]; L.h.push(...shuffle(p.rv.concat(L.rv, st.pot))); p.rv = []; L.rv = []; st.pot = []; L.fb = { txt: 'Perdu le duel', t: 1.3 }; } p.fb = { txt: 'Totem ! 🗿', t: 1.3 }; fx('big'); st.turn = s; st.lock = 0.9; st.totS = s; return this.checkWin(st); }
    // erreur : il ramasse toutes les piles visibles
    for (const q of st.players) { if (q !== p) { p.h.push(...q.rv); q.rv = []; } } p.h.push(...p.rv, ...st.pot); p.rv = []; st.pot = []; shuffle(p.h); p.fb = { txt: 'Raté ! Il ramasse tout', t: 1.5 }; fx('bad'); st.lock = 0.9; st.totS = s; return false;
  },
  checkWin(st) { const w = st.players.find((q) => !q.h.length && !q.rv.length); if (w) { win(st, [w.seat], pname(st, w.seat) + ' n’a plus de cartes !', 2.8); return true; } return false; },
  deckPos(st, p) { return anchorH(st, p.seat, 0.13); },
  cardPos(st, p) { return anchorH(st, p.seat, 0.32); },
  update(st, dt, prIn, held, taps, sticks, flicks, touch, raw) {
    if (!st.order || st.phase !== 'play') return;
    const H = st.H || 1000, pr = []; let flipReq = false;
    /* touchers : le totem (on l'attrape du côté qui nous fait face), ou son propre paquet pour retourner sa carte */
    for (const ev of raw || []) {
      if (ev.ty !== 'd') continue; const tp = st.tot || [500, H / 2];
      if (dist(ev.x, ev.y, tp[0], tp[1]) < 150) { let s = ev.seat; if (!(s >= 0)) { let best = 1e9; for (const q of st.players) { if (q.bot) continue; const [x, y] = this.cardPos(st, q), d = dist(ev.x, ev.y, x, y); if (d < best) { best = d; s = q.seat; } } } if (s >= 0 && st.players[s] && !st.players[s].bot) pr.push(s); continue; }
      for (const q of st.players) { if (q.bot || (ev.seat >= 0 && ev.seat !== q.seat)) continue; const [dx, dy] = this.deckPos(st, q), [cx, cy] = this.cardPos(st, q); if (dist(ev.x, ev.y, dx, dy) < 90 || dist(ev.x, ev.y, cx, cy) < 110) { if (q.seat === st.turn) flipReq = true; break; } }
    }
    { /* le totem file vers celui qui l'a attrapé, puis revient au centre */ const tg = st.totS >= 0 && st.lock > 0 ? this.cardPos(st, st.players[st.totS]) : [500, H / 2]; if (st.lock <= 0) st.totS = -1; st.tot = st.tot || [500, H / 2]; const k = Math.min(1, dt * 9); st.tot = [st.tot[0] + (tg[0] - st.tot[0]) * k, st.tot[1] + (tg[1] - st.tot[1]) * k]; }
    st.t += dt; st.lock = Math.max(0, st.lock - dt);
    for (const p of st.players) if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
    const ds = this.duels(st), hot = new Set(ds.flat());
    for (const p of st.players) if (p.bot && st.lock <= 0) {
      if ((hot.has(p.seat) || st.allin) && p._rt === undefined) p._rt = rnd(...[[0, 0], [0.8, 1.4], [0.55, 0.9], [0.35, 0.6]][p.bot]);
      if (p._rt !== undefined) { p._rt -= dt; if (p._rt <= 0) { p._rt = undefined; if (hot.has(p.seat) || st.allin) pr.push(p.seat); } }
    }
    if (st.lock <= 0) for (const s of pr) { if (!st.players[s]) continue; if (this.grab(st, s)) return; for (const q of st.players) q._rt = undefined; break; }
    if (st.lock > 0) return;
    const curP = st.players[st.turn];
    if (curP && !curP.bot && curP.h.length) { /* humain : il retourne sa carte en touchant son paquet (ou tout seul au bout de 8 s) */
      st.idle += dt; if (!flipReq && st.idle < 8) return;
      if ((ds.length || st.allin) && (st.wait = (st.wait || 0) + dt) < 4 && !flipReq) return;
      st.idle = 0;
    } else {
    st.tick -= dt; if (st.tick > 0) return; st.tick = Math.max(0.75, 1.3 - st.t * 0.004);
    if ((ds.length || st.allin) && (st.wait = (st.wait || 0) + 0.4) < 4) { st.tick = 0.4; return; } // on laisse le temps de régler le duel
    }
    st.wait = 0; st.allin = false;
    let cur = st.players[st.turn], k = 0; while (!cur.h.length && k++ < 5) { st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; cur = st.players[st.turn]; }
    if (!cur.h.length) { if (this.checkWin(st)) return; return; }
    const cd = cur.h.shift(); cur.rv.push(cd); fx('flip');
    if (cd.sp === 'in') { st.allin = true; } else if (cd.sp === 'col') st.mode = 'col'; else if (st.mode === 'col' && this.top(cur) && Math.random() < 0) st.mode = 'shape';
    if (cd.sp === 'col') st.colT = 3; else if (st.mode === 'col') { st.colT = (st.colT || 0) - 1; if (st.colT <= 0) st.mode = 'shape'; }
    for (const q of st.players) { q._rt = undefined; if (q.bot && !cd.sp && Math.random() < [0, 0.025, 0.01, 0][q.bot]) q._rt = rnd(0.5, 0.9); }
    st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length];
  },
  draw(c, st) {
    bgGrad(c, '#2e7d32', '#0b2a10'); const H = st.H || 1000;
    for (let i = 0; i < 14; i++) { const x = i % 2 ? 1000 : 0, y = (i * 173) % H, a = (x ? Math.PI : 0) + Math.sin(i * 1.3) * 0.6 + Math.sin((st.time || 0) * 0.8 + i) * 0.04; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 3 ? 'rgba(20,90,30,.75)' : 'rgba(40,130,50,.65)'; c.beginPath(); c.ellipse(110, 0, 140, 46, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,40,0,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, 0); c.lineTo(240, 0); c.stroke(); c.restore(); } // feuillage
    { const l = c.createRadialGradient(500, H / 2, 40, 500, H / 2, 380); l.addColorStop(0, 'rgba(255,240,160,.22)'); l.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = l; c.fillRect(0, 0, 1000, H); }
    if (!st.order) return;
    c.fillStyle = '#8d6e63'; c.beginPath(); c.ellipse(500, H / 2 + 40, 70, 22, 0, 0, TAU); c.fill(); { const [tx0, ty0] = st.tot || [500, H / 2], hotT = this.duels(st).length || st.allin; if (hotT) { c.fillStyle = `rgba(255,230,120,${0.25 + 0.2 * Math.sin((st.time || 0) * 12)})`; c.beginPath(); c.arc(tx0, ty0, 120, 0, TAU); c.fill(); } c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(tx0 + 8, ty0 + 52, 56, 16, 0, 0, TAU); c.fill(); emoji(c, '🗿', tx0, ty0, 120, 0); }
    if (st.pot.length) { c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.fillText('Centre : ' + st.pot.length, 500, H / 2 + 90); }
    if (st.mode === 'col') say(c, '🎨 On compare les COULEURS', -180, 30, '#ffe08a', { single: true });
    if (st.allin) say(c, '➡️⬅️ TOUT LE MONDE ATTRAPE !', 180, 34, '#fff', { single: true, box: 'rgba(200,0,0,.6)' });
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.32), [tx, ty] = anchorH(st, p.seat, 0.13), cd = this.top(p);
      if (cd) jsCard(c, x, y, 95, cd, viewRot(p.seat)); else { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.arc(x, y, 95, 0, TAU); c.stroke(); c.setLineDash([]); }
      const myTurn = p.seat === st.turn && !p.bot && p.h.length; c.fillStyle = p.seat === st.turn ? SEATS[p.seat].c : 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(tx, ty, myTurn ? 58 + 5 * Math.sin((st.time || 0) * 8) : 52, 0, TAU); c.fill(); if (myTurn) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); seatText(c, p, 0.21, 'Touche ton paquet !', 26, '#fff'); }
      c.save(); c.translate(tx, ty); c.rotate(viewRot(p.seat)); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🂠' + p.h.length, 0, -8); c.font = `800 20px ${FONT}`; c.fillText('vis. ' + p.rv.length, 0, 20); c.restore();
      if (p.fb) seatText(c, p, 0.52, p.fb.txt, 30, '#ffe08a');
    }
  },
});
