'use strict';
/* ===== 10 idées : Patate chaude, Course de grenouilles, Morpion géant, Puissance 4 retourné, Sumo de toupies,
   Boules de neige, Mikado, Dessin express, Hockey 2 palets, Twister des doigts ===== */
SFX.good = () => { tone(880, 0.08, 'triangle', 0.1); setTimeout(() => tone(1320, 0.1, 'triangle', 0.09), 70); };
SFX.croak = () => tone(190, 0.12, 'sawtooth', 0.06, 90);
SFX.splash = () => noise(0.22, 0.14, 1800);
function pBtnRect(c, x, y, w, h, col, txt, size, rot) {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot || 0);
  c.fillStyle = col; rr(c, -w / 2, -h / 2, w, h, Math.min(18, h / 2)); c.fill();
  c.fillStyle = '#fff'; c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 2); c.restore();
}

/* ---------- PATATE CHAUDE ---------- */
defGame({
  id: 'patate', name: 'Patate chaude', icon: '🥔', cat: 'reflexes', min: 2, max: 4, target: 3,
  init(st) { st.H = stretchH(); },
  grad: ['#ff7e5f', '#b3202a'],
  tag: 'Passe la bombe avant qu’elle saute',
  how: 'La bombe passe de joueur en joueur. Dès qu’elle est posée devant toi, appuie pour l’envoyer au suivant. Mais si tu appuies pendant qu’elle vole vers toi, tu la rates : elle te colle 1 seconde ! La mèche a une durée secrète (le tic-tac accélère…). Celui qui la tient quand elle explose est éliminé ; le dernier en vie gagne la manche.',
  round(st) { st.order = plOrder(st); st.dir = Math.random() < 0.5 ? 1 : -1; st.bomb = null; st.boom = null; st.wait = 0.6; st.rev = 0; st.players.forEach((p) => (p.fb = null)); },
  alive(st) { return st.order.filter((s) => st.players[s].alive); },
  next(st, s) { const a = this.alive(st), i = a.indexOf(s); return a[(i + st.dir + a.length) % a.length]; },
  newBomb(st) { const a = this.alive(st), s = pick(a); st.bomb = { s, from: s, fl: 0, fuse: rnd(6, 15), t: 0, stick: 0 }; st._tk = 0; this.botT(st); },
  pass(st) {
    const b = st.bomb; b.from = b.s;
    if (this.alive(st).length > 2 && Math.random() < 0.12) { st.dir = -st.dir; st.rev = 1.2; }
    b.s = this.next(st, b.s); b.fl = 0.32; b.stick = 0; fx('swish'); this.botT(st);
  },
  botT(st) { for (const p of st.players) if (p.bot) { p._rt = rnd(...[[0, 0], [0.5, 1.1], [0.33, 0.75], [0.2, 0.45]][p.bot]); p._fum = Math.random() < [0, 0.18, 0.08, 0.03][p.bot]; } },
  update(st, dt, pr) {
    if (!st.order) return;
    st.rev = Math.max(0, st.rev - dt);
    for (const p of st.players) if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
    if (st.boom) {
      st.boom.t -= dt; if (st.boom.t > 0) return; st.boom = null;
      const a = this.alive(st); if (a.length <= 1) { win(st, a, a.length ? pname(st, a[0]) + ' survit à la bombe !' : 'Boum !', 2.4); return; }
      st.wait = 0.8; return;
    }
    if (!st.bomb) { st.wait -= dt; if (st.wait <= 0) this.newBomb(st); return; }
    const b = st.bomb; b.t += dt; b.fl = Math.max(0, b.fl - dt); b.stick = Math.max(0, b.stick - dt);
    st._tk += dt; if (st._tk >= clamp((b.fuse - b.t) * 0.09, 0.1, 0.55)) { st._tk = 0; fx('tick'); }
    if (b.t >= b.fuse) { st.players[b.s].alive = 0; st.boom = { s: b.s, t: 1.4 }; st.bomb = null; fx('boom'); return; }
    const h = st.players[b.s];
    if (h.bot) {
      if (b.fl > 0 && h._fum) { h._fum = false; b.stick = b.fl + 1; h.fb = { txt: 'Raté !', t: 1 }; fx('bad'); }
      else if (b.fl <= 0 && b.stick <= 0) { h._rt -= dt; if (h._rt <= 0) { this.pass(st); return; } }
    }
    for (const s of pr) {
      if (s !== b.s || !st.players[s].alive) continue;
      if (b.fl > 0) { if (b.stick <= 0) { b.stick = b.fl + 1; st.players[s].fb = { txt: 'Raté ! Collée 🧤', t: 1.2 }; fx('bad'); } continue; }
      if (b.stick > 0) continue;
      this.pass(st); return;
    }
  },
  draw(c, st) {
    bgGrad(c, '#ffb36b', '#8a2a1a');
    if (!st.order) return;
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; c.setLineDash([14, 16]); c.beginPath(); c.ellipse(500, (st.H || 1000) / 2, 270, 270 + ((st.H || 1000) - 1000) * 0.35, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.25);
      if (!p.alive) { emoji(c, '💀', x, y, 80, viewRot(p.seat)); continue; }
      seatToken(c, st, p, 0.25, 58);
      if (p.fb) seatText(c, p, 0.08, p.fb.txt, 34, '#ffe08a');
    }
    const b = st.bomb;
    if (b) {
      const P = (s) => anchorH(st, s, 0.4), [x1, y1] = P(b.s), [x0, y0] = P(b.from), k = 1 - b.fl / 0.32;
      const x = lerp(x0, x1, k), y = lerp(y0, y1, k), sz = 110 + Math.sin(k * Math.PI) * 50 * (b.fl > 0 ? 1 : 0);
      const shake = b.fuse - b.t < 2.5 ? Math.sin(st.time * 60) * 5 : 0;
      emoji(c, '💣', x + shake, y, sz, 0);
      const fl = 0.6 + 0.4 * Math.sin(st.time * 40); c.fillStyle = `rgba(255,${200 + 55 * fl | 0},80,${fl})`; c.beginPath(); c.arc(x + sz * 0.3 + shake, y - sz * 0.38, 10 + fl * 8, 0, TAU); c.fill();
      if (b.stick > 0 && b.fl <= 0) emoji(c, '🧤', x + 60, y + 50, 54, 0);
      const h = st.players[b.s];
      if (!h.bot && b.fl <= 0 && b.stick <= 0) seatText(c, h, 0.53, 'PASSE !', 40, '#fff');
    }
    if (st.boom) { const k = 1 - st.boom.t / 1.4, [x, y] = anchorH(st, st.boom.s, 0.33); c.fillStyle = `rgba(255,${200 - k * 150 | 0},40,${1 - k})`; c.beginPath(); c.arc(x, y, 60 + k * 260, 0, TAU); c.fill(); emoji(c, '💥', x, y, 160 + k * 120, 0); }
    if (st.rev > 0) say(c, '🔄 Changement de sens !', 0, 44, '#fff', { box: 'rgba(0,0,0,.4)' });
  },
});

/* ---------- COURSE DE GRENOUILLES ---------- */
const GN_JT = 0.4, GN_W0 = 0.07, GN_W1 = 0.3, GN_LEN = 26;
defGame({
  id: 'grenouilles', name: 'Course de grenouilles', icon: '🐸', cat: 'sports', min: 1, max: 4, target: 2,
  init(st) { st.H = stretchH(); },
  grad: ['#56ccf2', '#1b7f5a'],
  tag: 'Saute en rythme, pas trop vite',
  how: 'Chaque appui fait sauter ta grenouille d’un nénuphar. Attends qu’elle ait atterri : quand le cercle se referme sur elle (il devient vert), appuie pour un SUPER saut. Appuyer pendant le saut ou juste à l’atterrissage la fait glisser dans l’eau (1 seconde perdue) ; trop tard, elle saute normalement. Le premier de l’autre côté de la mare gagne.',
  round(st) { st.t = 0; st.lanes = [2, 1, 3, 0].filter((s) => st.players[s]); st.players.forEach((p) => Object.assign(p, { d: 0, from: 0, to: 0, air: 0, gnd: 1, stun: 0, fb: null, _p: -1 })); },
  jump(st, p, kind) { p.from = p.d; p.to = p.d + (kind === 2 ? 1.4 : 1); p.air = GN_JT; p.fb = kind === 2 ? { txt: 'Super !', t: 0.6, col: '#7CFFB2' } : null; fx(kind === 2 ? 'croak' : 'flip'); },
  press(st, p) {
    if (p.stun > 0) return;
    if (p.air > 0 || p.gnd < GN_W0) { p.stun = 1; p.air = 0; p.d = p.to; p.gnd = 0; p.fb = { txt: 'Plouf !', t: 1, col: '#9fd8ff' }; fx('splash'); return; }
    this.jump(st, p, p.gnd <= GN_W1 ? 2 : 1);
  },
  update(st, dt, pr) {
    if (st.lanes === undefined) return;
    st.t += dt;
    for (const p of st.players) {
      if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
      if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) p.gnd = GN_W0; continue; }
      if (p.air > 0) { p.air -= dt; p.d = lerp(p.from, p.to, 1 - Math.max(0, p.air) / GN_JT); if (p.air <= 0) { p.d = p.to; p.gnd = 0; p._p = -1; } }
      else p.gnd += dt;
      if (p.bot && p.air <= 0) {
        if (p._p < 0) { const er = [0, 0.11, 0.065, 0.03][p.bot]; p._p = (GN_W0 + GN_W1) / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * er * 2; }
        if (p.gnd >= p._p) pr.push(p.seat);
      }
    }
    for (const s of pr) { const p = st.players[s]; if (p) this.press(st, p); }
    const done = st.players.filter((p) => p.d >= GN_LEN).sort((a, b) => b.d - a.d);
    if (done.length) {
      if (st.players.length === 1) { st.over = true; win(st, [], 'Arrivée en ' + st.t.toFixed(1) + ' s !', 3); return; }
      win(st, [done[0].seat], pname(st, done[0].seat) + ' traverse la mare en premier !', 2.4);
    }
  },
  draw(c, st) {
    const HH = E.BH, g = c.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#2d9fd8'); g.addColorStop(1, '#126b8a'); c.fillStyle = g; c.fillRect(0, 0, 1000, HH);
    c.fillStyle = '#6dbb4a'; c.fillRect(0, 0, 80, HH); c.fillStyle = '#e8d26a'; c.fillRect(920, 0, 80, HH);
    for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.ellipse((i * 211 + st.time * 20) % 1000, (i * 137) % 1000, 50, 6, 0, 0, TAU); c.fill(); }
    if (!st.lanes) return;
    const n = st.lanes.length, X = (d) => 110 + d / GN_LEN * 790;
    st.lanes.forEach((s, i) => {
      const p = st.players[s], y = HH / 2 + (i - (n - 1) / 2) * Math.min(n > 2 ? 300 : 360, (HH - 200) / n), col = SEATS[s];
      for (let k = 0; k <= GN_LEN; k += 1) { c.fillStyle = k % 2 ? '#3f9a3a' : '#4daf45'; c.beginPath(); c.ellipse(X(k), y + 10, 26, 18, 0, 0.3, TAU - 0.3); c.lineTo(X(k), y + 10); c.fill(); }
      c.strokeStyle = col.c + '88'; c.lineWidth = 4; c.setLineDash([8, 10]); c.beginPath(); c.moveTo(90, y + 48); c.lineTo(910, y + 48); c.stroke(); c.setLineDash([]);
      emoji(c, p.bot ? '🤖' : p.emo, 40, y, 48, 0);
      const hop = p.air > 0 ? Math.sin((1 - p.air / GN_JT) * Math.PI) : 0, fx0 = X(p.d), fy = y - hop * 60;
      if (!p.air && !p.stun && p.gnd < GN_W1 + 0.15) { const mid = (GN_W0 + GN_W1) / 2, r = 42 + Math.max(0, mid - p.gnd) * 340, ok = p.gnd >= GN_W0 && p.gnd <= GN_W1; c.strokeStyle = ok ? '#7CFFB2' : 'rgba(255,255,255,.55)'; c.lineWidth = ok ? 8 : 4; c.beginPath(); c.arc(fx0, y, r, 0, TAU); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(fx0, y + 24, 30 - hop * 10, 9, 0, 0, TAU); c.fill();
      c.fillStyle = col.c; c.beginPath(); c.arc(fx0, fy, 34, 0, TAU); c.fill();
      emoji(c, p.stun > 0 ? '💦' : '🐸', fx0, fy - 2, p.stun > 0 ? 50 : 56 + hop * 14, 0);
      if (p.fb) { c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(p.fb.txt, fx0, fy - 58); c.fillStyle = p.fb.col; c.fillText(p.fb.txt, fx0, fy - 58); }
    });
    emoji(c, '🏁', 960, 60, 60, 0);
  },
});

/* ---------- MORPION GÉANT (ULTIMATE) ---------- */
const UT_L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const UT_W = [1.25, 1, 1.25, 1, 1.5, 1, 1.25, 1, 1.25];
const utLine = (a, p) => UT_L.some((l) => a[l[0]] === p && a[l[1]] === p && a[l[2]] === p);
function utMoves(S) {
  const out = [];
  for (let B = 0; B < 9; B++) { if (S.sb[B] >= 0 || (S.next >= 0 && S.next !== B)) continue; for (let k = 0; k < 9; k++) if (S.b[B * 9 + k] < 0) out.push(B * 9 + k); }
  return out;
}
function utPlay(S, m, p) {
  const B = (m / 9) | 0, k = m % 9, u = [m, B, S.sb[B], S.next, S.w]; S.b[m] = p;
  const cells = S.b.slice(B * 9, B * 9 + 9);
  if (utLine(cells, p)) S.sb[B] = p; else if (cells.every((v) => v >= 0)) S.sb[B] = 2;
  if (S.sb[B] === p && utLine(S.sb, p)) S.w = p;
  else if (S.sb.every((v) => v >= 0)) { const a = S.sb.filter((v) => v === 0).length, b = S.sb.filter((v) => v === 1).length; S.w = a > b ? 0 : b > a ? 1 : 3; }
  S.next = S.sb[k] < 0 ? k : -1;
  return u;
}
function utUndo(S, u) { S.b[u[0]] = -1; S.sb[u[1]] = u[2]; S.next = u[3]; S.w = u[4]; }
function utEval(S, me, toMove) {
  const op = 1 - me;
  if (S.w === me) return 1e5; if (S.w === op) return -1e5; if (S.w === 3) return 0;
  let v = 0;
  for (let B = 0; B < 9; B++) {
    if (S.sb[B] === me) { v += 100 * UT_W[B]; continue; } if (S.sb[B] === op) { v -= 100 * UT_W[B]; continue; } if (S.sb[B] === 2) continue;
    for (const l of UT_L) { let a = 0, b = 0; for (const i of l) { const x = S.b[B * 9 + i]; if (x === me) a++; else if (x === op) b++; } if (a && !b) v += a === 2 ? 9 * UT_W[B] : 1; else if (b && !a) v -= b === 2 ? 9 * UT_W[B] : 1; }
  }
  for (const l of UT_L) { let a = 0, b = 0, d = 0; for (const i of l) { const x = S.sb[i]; if (x === me) a++; else if (x === op) b++; else if (x === 2) d++; } if (d) continue; if (a && !b) v += a === 2 ? 260 : 25; else if (b && !a) v -= b === 2 ? 260 : 25; }
  if (S.next < 0) v += toMove === me ? 35 : -35;
  return v;
}
function utNega(S, depth, al, be, p, me) {
  if (S.w >= 0 || depth === 0) { const e = utEval(S, me, p); return p === me ? e : -e; }
  const ms = utMoves(S); if (!ms.length) return 0;
  let best = -1e9;
  for (const m of ms) { const u = utPlay(S, m, p); const v = -utNega(S, depth - 1, -be, -al, 1 - p, me); utUndo(S, u); if (v > best) best = v; if (v > al) al = v; if (al >= be) break; }
  return best;
}
defGame({
  id: 'ultimate', name: 'Morpion géant', icon: '#️⃣', cat: 'strategie', min: 1, max: 2, target: 2, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#a18cd1', '#5b3fa0'],
  tag: '9 morpions dans un grand',
  how: 'Le grand plateau contient 9 petits morpions. Aligne 3 symboles dans un petit morpion pour le gagner. Mais la case où tu joues décide où l’adversaire jouera : si tu joues en haut à droite d’un petit morpion, il devra jouer dans le petit morpion en haut à droite du grand ! (Si ce morpion est déjà terminé, il joue où il veut.) Gagne 3 petits morpions alignés. Seul, tu affrontes un robot.',
  init(st) { st.H = stretchH(40, 1.6); if (st.players.length === 1) st.players.push({ seat: 1, name: 'Robo', emo: '🤖', bot: 2, score: 0, alive: 1 }); },
  round(st) { st.S = { b: new Array(81).fill(-1), sb: new Array(9).fill(-1), next: -1, w: -1 }; st.turn = st.round % 2; st.last = -1; st._bt = rnd(0.7, 1.1); },
  geo() { return { x0: 70, y0: Math.max(140, (E.BH || 1000) / 2 - 405), Bs: 290, gap: 10 }; },
  cellXY(m) { const { x0, y0, Bs, gap } = this.geo(), B = (m / 9) | 0, k = m % 9, cs = (Bs - 24) / 3; return [x0 + (B % 3) * (Bs + gap) + 12 + (k % 3 + 0.5) * cs, y0 + ((B / 3) | 0) * (Bs + gap) + 12 + (((k / 3) | 0) + 0.5) * cs, cs]; },
  botMove(st) {
    const S = st.S, me = st.turn, lv = st.players[me].bot, ms = utMoves(S);
    const depth = lv === 1 ? 1 : lv === 2 ? 2 : ms.length > 20 ? 2 : 4, noise = [0, 90, 20, 0][lv];
    let best = ms[0], bv = -1e9;
    for (const m of ms) { const u = utPlay(S, m, me); const v = -utNega(S, depth - 1, -1e9, 1e9, 1 - me, me) + rnd(-noise, noise); utUndo(S, u); if (v > bv) { bv = v; best = m; } }
    return best;
  },
  play(st, m) {
    const S = st.S, p = st.turn, B = (m / 9) | 0, before = S.sb[B];
    utPlay(S, m, p); st.last = m; fx(S.sb[B] !== before ? 'good' : 'pop');
    if (S.w >= 0) {
      if (S.w === 3) win(st, [], 'Égalité parfaite !', 2.4);
      else { const full = !utLine(S.sb, S.w); win(st, [S.w], pname(st, S.w) + (full ? ' a gagné le plus de morpions !' : ' aligne 3 morpions !'), 2.6); }
      return;
    }
    st.turn = 1 - p; st._bt = rnd(0.6, 1.1);
  },
  update(st, dt, pr, held, taps) {
    if (!st.S || st.phase !== 'play') return;
    const p = st.players[st.turn];
    if (p.bot) { st._bt -= dt; if (st._bt <= 0) this.play(st, this.botMove(st)); return; }
    const ms = utMoves(st.S);
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== st.turn) continue;
      let best = -1, bd = 1e9;
      for (const m of ms) { const [x, y, cs] = this.cellXY(m), d = Math.max(Math.abs(t.x - x), Math.abs(t.y - y)); if (d < cs * 0.5 && d < bd) { bd = d; best = m; } }
      if (best >= 0) { this.play(st, best); return; }
    }
  },
  mark(c, p, x, y, r, w) {
    c.strokeStyle = SEATS[p].c; c.lineWidth = w; c.lineCap = 'round';
    if (p === 0) { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); }
    else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  },
  draw(c, st) {
    bgGrad(c, '#3b2a6b', '#170f33');
    if (!st.S) return;
    const S = st.S, { x0, y0, Bs, gap } = this.geo(), ms = st.phase === 'play' ? utMoves(S) : [];
    const act = new Set(ms.map((m) => (m / 9) | 0));
    for (let B = 0; B < 9; B++) {
      const bx = x0 + (B % 3) * (Bs + gap), by = y0 + ((B / 3) | 0) * (Bs + gap);
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, bx + 4, by + 8, Bs, Bs, 18); c.fill(); { const g = c.createLinearGradient(bx, by, bx, by + Bs); g.addColorStop(0, act.has(B) ? SEATS[st.turn].c + '55' : 'rgba(255,255,255,.12)'); g.addColorStop(1, act.has(B) ? SEATS[st.turn].c + '22' : 'rgba(255,255,255,.04)'); c.fillStyle = g; rr(c, bx, by, Bs, Bs, 18); c.fill(); }
      if (act.has(B)) { c.strokeStyle = SEATS[st.turn].c; c.lineWidth = 5; rr(c, bx, by, Bs, Bs, 18); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; const cs = (Bs - 24) / 3;
      for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(bx + 12 + i * cs, by + 16); c.lineTo(bx + 12 + i * cs, by + Bs - 16); c.moveTo(bx + 16, by + 12 + i * cs); c.lineTo(bx + Bs - 16, by + 12 + i * cs); c.stroke(); }
      for (let k = 0; k < 9; k++) { const v = S.b[B * 9 + k]; if (v < 0) continue; const [x, y] = this.cellXY(B * 9 + k); c.globalAlpha = S.sb[B] >= 0 ? 0.35 : 1; this.mark(c, v, x, y, cs * 0.28, 8); c.globalAlpha = 1; if (B * 9 + k === st.last) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x - cs * 0.45, y - cs * 0.45, cs * 0.9, cs * 0.9); } }
      if (S.sb[B] === 0 || S.sb[B] === 1) this.mark(c, S.sb[B], bx + Bs / 2, by + Bs / 2, Bs * 0.32, 22);
      else if (S.sb[B] === 2) { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, bx, by, Bs, Bs, 18); c.fill(); }
    }
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round';
    for (let i = 1; i < 3; i++) { const o = i * (Bs + gap) - gap / 2; c.beginPath(); c.moveTo(x0 + o, y0); c.lineTo(x0 + o, y0 + 3 * Bs + 2 * gap); c.moveTo(x0, y0 + o); c.lineTo(x0 + 3 * Bs + 2 * gap, y0 + o); c.stroke(); }
    st.players.forEach((p, i) => { const x = i ? 750 : 250; c.fillStyle = st.turn === i && st.phase === 'play' ? SEATS[i].c : 'rgba(0,0,0,.3)'; const yy = y0 - 90; rr(c, x - 200, yy - 38, 400, 76, 38); c.fill(); this.mark(c, i, x - 150, yy, 18, 7); emoji(c, p.bot ? '🤖' : p.emo, x - 95, yy, 40, 0); c.font = `900 30px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.name.slice(0, 9) + ' · ' + p.score, x - 65, yy + 2); });
    if (st.phase === 'play') { const p = st.players[st.turn]; say(c, (p.bot ? '🤖 réfléchit…' : 'À ' + p.name + ' : ' + (S.next < 0 ? 'joue où tu veux' : 'joue dans le morpion en surbrillance')), y0 + 3 * Bs + 2 * gap + 50 - E.BH / 2, 28, '#fff', { single: true }); }
  },
});

/* ---------- PUISSANCE 4 RETOURNÉ ---------- */
function p4All(g, C, R, s) { for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) if (g[r * C + k] === s) { const l = p4Win(g, C, R, r, k, s); if (l) return l; } return null; }
defGame({
  id: 'p4flip', name: 'Puissance 4 retourné', icon: '🙃', cat: 'strategie', min: 2, max: 4, target: 2, fixedView: true, input: 'tap', vcenter: true, noCorners: true,
  init(st) { st.H = stretchH(40, 1.8); },
  grad: ['#f7971e', '#b1361e'],
  tag: 'Toutes les 5 pièces, tout se retourne',
  how: 'Comme le Puissance 4 : touche une colonne pour lâcher ton jeton, aligne-en 4. Mais toutes les 5 pièces jouées, le plateau se retourne et les jetons retombent de l’autre côté ! Un alignement peut apparaître (ou disparaître) au retournement. Si plusieurs joueurs alignent 4 en même temps, ils marquent tous.',
  round(st) { const [C, R] = p4Dims(st); st.C = C; st.R = R; st.g = new Array(C * R).fill(-1); st.turn = st.round % st.players.length; st.fall = null; st.wl = null; st._bt = -1; st.np = 0; st.flip = null; st.anim = null; st.hov = -1; },
  doFlip(st) {
    const { C, R } = st, ng = new Array(C * R).fill(-1), an = [];
    for (let k = 0; k < C; k++) {
      const stack = []; for (let r = R - 1; r >= 0; r--) if (st.g[r * C + k] >= 0) stack.push([st.g[r * C + k], r]);
      stack.reverse().forEach(([v, r], i) => { const nr = R - 1 - i; ng[nr * C + k] = v; an.push({ c: k, v, y: R - 1 - r, to: nr, vel: 0 }); });
    }
    st.g2 = ng; st.anim = an; st.g = new Array(C * R).fill(-1);
  },
  afterMove(st) {
    const { C, R } = st, ws = st.players.map((p) => p.seat).filter((s) => p4All(st.g, C, R, s));
    if (ws.length) { st.wl = []; for (const s of ws) st.wl.push(...p4All(st.g, C, R, s)); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' aligne 4 !' : 'Double alignement !', 2.6); return true; }
    if (st.g.every((v) => v >= 0)) { win(st, [], 'Grille pleine : égalité', 1.8); return true; }
    return false;
  },
  update(st, dt, pr, held, taps) {
    const { C, R } = st;
    if (st.flip) { st.flip.t += dt; if (st.flip.t >= 0.7 && !st.anim) this.doFlip(st); }
    if (st.anim) {
      let moving = false; for (const a of st.anim) { if (a.y < a.to) { a.vel += 30 * dt; a.y = Math.min(a.to, a.y + a.vel * dt); moving = true; if (a.y >= a.to) fx('tick'); } }
      if (!moving && st.flip.t > 0.9) { st.g = st.g2; st.anim = null; st.flip = null; if (this.afterMove(st)) return; st.turn = (st.turn + 1) % st.players.length; st._bt = -1; }
      return;
    }
    if (st.flip) return;
    if (st.fall) {
      const f = st.fall; f.v += 30 * dt; f.y += f.v * dt;
      if (f.y >= f.r) {
        st.g[f.r * C + f.c] = f.s; st.fall = null; fx('pop'); st.np++;
        if (this.afterMove(st)) return;
        if (st.np % 5 === 0) { st.flip = { t: 0 }; fx('swish'); return; }
        st.turn = (st.turn + 1) % st.players.length; st._bt = -1;
      }
      return;
    }
    const cur = st.players[st.turn];
    const drop = (col) => { const r = p4Drop(st.g, C, R, col); if (r < 0) { fx('bad'); return false; } st.fall = { c: col, r, y: -1, v: 2, s: cur.seat }; fx('flip'); return true; };
    if (cur.bot) { if (st._bt < 0) { st._bt = GMAP.p4.botCol(st, cur.seat); st._bw = rnd(0.5, 0.9); } st._bw -= dt; st.hov = st._bt; if (st._bw <= 0) drop(st._bt); return; }
    const { cs, x0, y0, h } = p4Lay(st);
    for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (t.y < y0 - cs * 1.4 || t.y > y0 + h + 20) continue; const col = Math.floor((t.x - x0) / cs); if (col < 0 || col >= C) continue; st.hov = col; if (drop(col)) break; }
  },
  draw(c, st) {
    c.fillStyle = '#1c0d05'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0)); bgGrad(c, '#4a2a12', '#1c0d05');
    if (!st.g) return;
    bandPanels(c, st, (p) => '🏆 ' + p.score + ' manche' + (p.score > 1 ? 's' : ''), { active: st.phase === 'play' ? st.players[st.turn].seat : -1 });
    const { C, R } = st, { cs, w, h, x0, y0 } = p4Lay(st), cur = st.players[st.turn];
    const piece = (k, r, v) => { const x = x0 + (k + 0.5) * cs, y = y0 + (r + 0.5) * cs, gr = c.createRadialGradient(x - cs * 0.12, y - cs * 0.12, 2, x, y, cs * 0.4); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, SEATS[v].c); gr.addColorStop(1, SEATS[v].d); c.fillStyle = gr; c.beginPath(); c.arc(x, y, cs * 0.38, 0, TAU); c.fill(); };
    if (!st.fall && !st.flip && st.phase === 'play') {
      for (let k = 0; k < C; k++) { const x = x0 + (k + 0.5) * cs, full = st.g[k] >= 0; c.fillStyle = full ? 'rgba(255,255,255,.05)' : (st.hov === k ? SEATS[cur.seat].c + '88' : 'rgba(255,255,255,.1)'); c.beginPath(); c.arc(x, y0 - cs * 0.6, cs * 0.36, 0, TAU); c.fill(); }
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -430, 40, SEATS[cur.seat].c, { single: true });
    }
    const left = 5 - (st.np % 5);
    say(c, st.flip ? '🙃 Ça se retourne !' : '🔄 Retournement dans ' + left + (left > 1 ? ' pièces' : ' pièce'), 420, 34, left === 1 && !st.flip ? '#ffb347' : '#fff', { single: true });
    c.save();
    if (st.flip && !st.anim) { const k = Math.cos(Math.min(1, st.flip.t / 0.7) * Math.PI); c.translate(500, y0 + h / 2); c.scale(1, Math.abs(k) < 0.02 ? 0.02 : k); c.translate(-500, -(y0 + h / 2)); }
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { const v = st.g[r * C + k]; if (v >= 0) piece(k, r, v); }
    if (st.anim) for (const a of st.anim) piece(a.c, a.y, a.v);
    if (st.fall) piece(st.fall.c, st.fall.y, st.fall.s);
    c.beginPath(); rr(c, x0 - 14, y0 - 10, w + 28, h + 24, 28);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { c.moveTo(x0 + (k + 0.5) * cs + cs * 0.4, y0 + (r + 0.5) * cs); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.4, 0, TAU); }
    c.fillStyle = '#e8892b'; c.fill('evenodd'); c.restore();
    if (st.wl) for (const [k, r] of st.wl) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.3, 0, TAU); c.stroke(); }
  },
});

/* ---------- TOUPIES DE COMBAT (façon Beyblade) ---------- */
const TP_R = 450, TP_r = 66;
const TP_TY = { /* lames, attaque, défense, masse, pointe */
  att: { n: 'Attaque', e: '⚔️', N: 3, atk: 1.55, def: 0.8, m: 1.0, tip: 'flat' },
  def: { n: 'Défense', e: '🛡️', N: 6, atk: 0.75, def: 1.6, m: 1.35, tip: 'ball' },
  end: { n: 'Endurance', e: '⏳', N: 4, atk: 0.7, def: 1.0, m: 1.1, tip: 'sharp' },
  bal: { n: 'Équilibre', e: '⚖️', N: 4, atk: 1.15, def: 1.15, m: 1.15, tip: 'semi' },
};
/* pointe : perte de rotation, adhérence (freine le glissement), mobilité (la toupie « roule » autour de l'arène) */
const TP_TIP = { flat: { loss: 1.6, grip: 0.3, mob: 1 }, semi: { loss: 1.1, grip: 0.55, mob: 0.5 }, ball: { loss: 1, grip: 0.7, mob: 0.25 }, sharp: { loss: 0.65, grip: 1.1, mob: 0.08 } };
const TP_POCK = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; /* sorties de l'arène */
function tpBlade(c, ty, R) { /* une lame, orientée vers +x */
  c.beginPath();
  if (ty === 'att') { c.moveTo(R * 0.55, -R * 0.2); c.quadraticCurveTo(R * 0.95, -R * 0.34, R * 1.2, -R * 0.08); c.lineTo(R * 1.02, R * 0.06); c.quadraticCurveTo(R * 0.9, R * 0.24, R * 0.58, R * 0.24); }
  else if (ty === 'def') { c.arc(0, 0, R * 1.04, -0.42, 0.42); c.arc(0, 0, R * 0.6, 0.42, -0.42, true); }
  else if (ty === 'end') { c.moveTo(R * 0.6, -R * 0.4); c.quadraticCurveTo(R * 0.95, -R * 0.5, R * 1.1, -R * 0.12); c.quadraticCurveTo(R * 1.12, R * 0.12, R * 1.0, R * 0.3); c.lineTo(R * 0.62, R * 0.12); }
  else { c.moveTo(R * 0.58, -R * 0.27); c.lineTo(R * 1.04, -R * 0.2); c.quadraticCurveTo(R * 1.14, 0, R * 1.04, R * 0.2); c.lineTo(R * 0.58, R * 0.27); }
  c.closePath();
}
defGame({
  id: 'toupies', name: 'Toupies de combat', icon: '🪀', cat: 'physique', min: 2, max: 4, target: 3, input: 'flick', noCorners: true,
  grad: ['#3a7bd5', '#1a1440'],
  tag: 'Burst, Over ou Spin finish !',
  how: 'Lance ta toupie d’un geste depuis ton bord : plus le geste est rapide, plus elle tourne vite. Chaque toupie a un type : ⚔️ Attaque (grosses lames, pointe plate qui file autour de l’arène), 🛡️ Défense (lourde, 6 lames), ⏳ Endurance (pointe fine, tourne longtemps au centre), ⚖️ Équilibre. Les chocs arrachent des lames : quand une toupie a perdu toutes ses lames ou encaisse trop, elle explose (BURST). Les toupies qui tournent dans le même sens se repoussent violemment, en sens contraire elles se volent de la rotation. Pendant le combat, un petit geste donne un coup de pouce (coûte un peu de rotation). Éliminée si : éjectée par une des 4 sorties (OVER), à l’arrêt (SPIN) ou en morceaux (BURST).',
  init(st) { st.H = stretchH(40, 1.7); st.ry = Math.min(TP_R * 1.3, TP_R + ((st.H || 1000) - 1000) * 0.45); },
  cy(st) { return (st.H || 1000) / 2; },
  er(st, x, y) { return Math.hypot((x - 500) / TP_R, (y - this.cy(st)) / (st.ry || TP_R)); },
  base(s) { const st = E.st || {}, H = st.H || 1000, [cx, cy] = [[0, H], [1000, 0], [0, 0], [1000, H]][s], a = Math.atan2(cy - H / 2, cx - 500); return [500 + Math.cos(a) * (TP_R - 80), H / 2 + Math.sin(a) * ((st.ry || TP_R) - 80)]; },
  round(st) {
    st.lt = 5; st.fight = false; st.deb = []; st.spk = []; st.pops = []; const types = shuffle(Object.keys(TP_TY));
    st.players.forEach((p, i) => { const [x, y] = this.base(p.seat), ty = types[i % 4], T = TP_TY[ty]; Object.assign(p, { x, y, vx: 0, vy: 0, sp: 0, a: rnd(0, TAU), dir: Math.random() < 0.25 ? -1 : 1, ty, bl: Array(T.N).fill(1), burst: 0, alive: 1, go: 0, cd: 0, fall: 0, why: '', tilt: 0, fx0: 0, fy0: 0 }); p._t = rnd(0.8, 2.2); });
  },
  launch(st, p, vx, vy) { const s = Math.hypot(vx, vy) || 1, k = clamp(s, 180, 1500); p.vx = vx / s * (160 + k * 0.3); p.vy = vy / s * (160 + k * 0.3); p.sp = 52 + (k / 1500) * 48; p.go = 1; fx('swish'); },
  atk(p) { const T = TP_TY[p.ty]; return T.atk * (0.35 + 0.65 * p.bl.filter((b) => b > 0).length / T.N); },
  mass(p) { const T = TP_TY[p.ty]; return T.m * (0.8 + 0.2 * p.bl.filter((b) => b > 0).length / T.N); },
  pop(st, x, y, txt, col) { st.pops.push({ x, y, txt, col, t: 0 }); },
  shed(st, p, k, ang, sp) { /* une lame se déboîte et s'envole */
    p.bl[k] = 0; const a = p.a + (k / p.bl.length) * TAU, v = 260 + sp * 3;
    st.deb.push({ x: p.x + Math.cos(a) * TP_r * 0.8, y: p.y + Math.sin(a) * TP_r * 0.8, vx: Math.cos(ang) * v + p.vx * 0.5 + rnd(-80, 80), vy: Math.sin(ang) * v + p.vy * 0.5 + rnd(-80, 80), a: a, va: p.dir * rnd(8, 16), t: 3, k: 'blade', ty: p.ty, s: p.seat });
  },
  out(st, p, why, txt) { p.alive = 0; p.fall = 1; p.why = why; this.pop(st, p.x, p.y - 80, txt, why === 'burst' ? '#ff5a3c' : why === 'over' ? '#ffd84a' : '#9fd8ff'); },
  burst(st, p, ang) {
    for (let k = 0; k < p.bl.length; k++) if (p.bl[k] > 0) this.shed(st, p, k, ang + rnd(-1.2, 1.2), p.sp);
    for (const k of ['ring', 'core']) st.deb.push({ x: p.x, y: p.y, vx: Math.cos(ang) * rnd(150, 350) + rnd(-120, 120), vy: Math.sin(ang) * rnd(150, 350) + rnd(-120, 120), a: p.a, va: p.dir * rnd(4, 10), t: 3, k, ty: p.ty, s: p.seat });
    for (let i = 0; i < 24; i++) { const a = rnd(0, TAU), v = rnd(200, 700); st.spk.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(0.3, 0.7) }); }
    this.out(st, p, 'burst', 'BURST !'); fx('boom');
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (st.lt === undefined) return;
    const live = st.players.filter((p) => p.alive), cy = this.cy(st), ry = st.ry || TP_R;
    for (const f of flicks) {
      const p = st.players[f.seat]; if (!p || !p.alive || p.bot || st.phase !== 'play') continue;
      if (!p.go) { this.launch(st, p, f.vx, f.vy); continue; }
      if (p.cd > 0) continue; const s = Math.hypot(f.vx, f.vy) || 1; p.vx += (f.vx / s) * 230; p.vy += (f.vy / s) * 230; p.sp -= 4; p.cd = 0.9; fx('flip');
    }
    if (!st.fight) {
      st.lt -= dt;
      for (const p of live) if (!p.go && (p.bot ? (p._t -= dt) <= 0 : st.lt <= 0)) { const a = Math.atan2(cy - p.y, 500 - p.x) + rnd(-0.5, 0.5), sp = p.bot ? [0, rnd(500, 950), rnd(850, 1250), rnd(1150, 1480)][p.bot] : 450; this.launch(st, p, Math.cos(a) * sp, Math.sin(a) * sp); }
      if (live.every((p) => p.go)) st.fight = true;
    }
    const sub = 3, h = dt / sub;
    for (let it = 0; it < sub; it++) {
      for (const p of live) {
        if (!p.go || !p.alive) continue; const T = TP_TY[p.ty], tip = TP_TIP[T.tip];
        const dx = p.x - 500, dy = p.y - cy, ex = dx / TP_R, ey = dy / ry;
        /* pente de la cuvette : plus raide vers le bord */
        const k = 2.0 + 2.6 * Math.min(1, ex * ex + ey * ey); p.vx -= dx * k * h; p.vy -= (dy * TP_R / ry) * k * h;
        /* la pointe frotte : la toupie « roule » dans le sens de sa rotation (trajectoire en fleur pour les pointes plates) */
        const r = Math.hypot(dx, dy) || 1, mob = tip.mob * p.sp * 2.6 * p.dir; p.vx += (-dy / r) * mob * h; p.vy += (dx / r) * mob * h;
        const fr = Math.exp(-tip.grip * h); p.vx *= fr; p.vy *= fr;
        p.x += p.vx * h; p.y += p.vy * h;
        p.sp -= (0.014 * p.sp + 0.55) * tip.loss * h; p.a += p.dir * (8 + p.sp * 0.32) * h;
        /* rebord et sorties */
        const e = this.er(st, p.x, p.y), lim = 1 - TP_r / TP_R * 0.9;
        if (e > lim) {
          let nx = ex / TP_R, ny = ey / ry; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
          const vo = p.vx * nx + p.vy * ny, ang = Math.atan2(ey, ex), inPock = TP_POCK.some((q) => Math.abs(angDiff(ang, q)) < 0.2);
          if (vo > 0 && ((inPock && vo > 110) || vo > 720)) { p.vx += nx * 120; p.vy += ny * 120; this.out(st, p, 'over', 'OVER !'); fx('fall'); continue; }
          if (vo > 0) { p.vx -= 1.5 * vo * nx; p.vy -= 1.5 * vo * ny; p.sp -= vo * 0.006; if (vo > 160) { fx('knock'); for (let i = 0; i < 5; i++) st.spk.push({ x: p.x + nx * TP_r, y: p.y + ny * TP_r, vx: rnd(-200, 200) - nx * 150, vy: rnd(-200, 200) - ny * 150, t: rnd(0.2, 0.4) }); } }
          const back = (e - lim) * 0.9; p.x -= nx * back * TP_R; p.y -= ny * back * ry;
        }
      }
      /* chocs entre toupies */
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const A = live[i], B = live[j]; if (!A.go || !B.go || !A.alive || !B.alive) continue;
        const d = dist(A.x, A.y, B.x, B.y); if (d >= TP_r * 2 || d === 0) continue;
        const nx = (A.x - B.x) / d, ny = (A.y - B.y) / d, tx = -ny, ty = nx, mA = this.mass(A), mB = this.mass(B), ov = TP_r * 2 - d;
        A.x += (nx * ov * mB) / (mA + mB); A.y += (ny * ov * mB) / (mA + mB); B.x -= (nx * ov * mA) / (mA + mB); B.y -= (ny * ov * mA) / (mA + mB);
        const vn = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny; if (vn > -5 && (A._hc > 0 || B._hc > 0)) continue;
        /* glissement au contact : vitesse de surface des lames (6 px/s par unité de rotation) */
        const uA = A.dir * A.sp * 6, uB = B.dir * B.sp * 6, slip = (A.vx - B.vx) * tx + (A.vy - B.vy) * ty - uA - uB;
        const im = 1 / mA + 1 / mB, e = 0.55;
        let J = (-(1 + e) * Math.min(vn, 0)) / im;
        J += Math.abs(slip) * 0.16 * ((this.atk(A) + this.atk(B)) / 2) * (A.dir === B.dir ? 1 : 0.35); /* même sens = gros rejet */
        const Jt = clamp(-slip / (im * 3), -0.4 * J, 0.4 * J);
        A.vx += (nx * J + tx * Jt) / mA; A.vy += (ny * J + ty * Jt) / mA; B.vx -= (nx * J + tx * Jt) / mB; B.vy -= (ny * J + ty * Jt) / mB;
        const dA = (0.3 * Jt) / (mA * 6), dB = (0.3 * Jt) / (mB * 6); A.sp = Math.min(110, A.sp - A.dir * dA); B.sp = Math.min(110, B.sp - B.dir * dB);
        A.sp -= Math.abs(Jt) * 0.003 + 0.5; B.sp -= Math.abs(Jt) * 0.003 + 0.5;
        A._hc = B._hc = 0.08;
        /* dégâts : la lame touchée (repérée dans le repère tournant de la toupie) */
        const P = J + Math.abs(Jt);
        for (const [V, W, nxx, nyy] of [[B, A, nx, ny], [A, B, -nx, -ny]]) {
          const dmg = (P * this.atk(W)) / (TP_TY[V.ty].def * 1500); if (dmg < 0.05) continue;
          const loc = (((Math.atan2(nyy, nxx) - V.a) % TAU) + TAU) % TAU, N = V.bl.length; let best = -1, bd = 9;
          for (let k = 0; k < N; k++) if (V.bl[k] > 0) { const dd = Math.abs(angDiff(loc, (k / N) * TAU)); if (dd < bd) { bd = dd; best = k; } }
          if (best >= 0) { V.bl[best] -= dmg; if (V.bl[best] <= 0) { this.shed(st, V, best, Math.atan2(-nyy, -nxx) + rnd(-0.6, 0.6), V.sp); this.pop(st, V.x, V.y - 70, '💥 Lame !', '#ffb347'); fx('pop'); } }
          V.burst += dmg * (P > 700 ? 0.55 : 0.2);
          if (V.alive && (!V.bl.some((b) => b > 0) || V.burst >= 1 + 0.15 * TP_TY[V.ty].def)) this.burst(st, V, Math.atan2(-nyy, -nxx));
        }
        const cx = (A.x + B.x) / 2, cyy = (A.y + B.y) / 2, n = Math.min(16, 4 + Math.floor(P / 90));
        for (let q = 0; q < n; q++) { const s = rnd(-1, 1) > 0 ? 1 : -1, v = rnd(150, 520); st.spk.push({ x: cx, y: cyy, vx: tx * v * s + nx * rnd(-150, 150), vy: ty * v * s + ny * rnd(-150, 150), t: rnd(0.2, 0.55) }); }
        st.flash = Math.min(1, P / 900); fx(P > 500 ? 'clang' : 'hit');
      }
      for (const p of live) if (p._hc > 0) p._hc -= h;
    }
    for (const p of live) {
      if (!p.go || !p.alive) continue; p.cd = Math.max(0, p.cd - dt);
      p.tilt = p.sp < 24 ? (24 - p.sp) / 24 : 0;
      if (p.sp <= 6) { this.out(st, p, 'spin', 'À L’ARRÊT'); fx('bad'); continue; }
      if (p.bot && st.fight && p.cd <= 0 && Math.random() < dt * [0, 0.6, 1.0, 1.5][p.bot]) {
        let tx, ty; const far = this.er(st, p.x, p.y) > 0.65;
        if (far || p.ty === 'end' || p.ty === 'def') { tx = 500; ty = cy; } else { const foe = live.filter((q) => q !== p && q.go && q.alive).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0]; if (!foe) { tx = 500; ty = cy; } else { tx = foe.x; ty = foe.y; } }
        const a = Math.atan2(ty - p.y, tx - p.x) + rnd(-0.3, 0.3); p.vx += Math.cos(a) * 230; p.vy += Math.sin(a) * 230; p.sp -= 4; p.cd = 0.9;
      }
    }
    for (const q of st.deb) { q.x += q.vx * dt; q.y += q.vy * dt; const f = Math.exp(-1.4 * dt); q.vx *= f; q.vy *= f; q.a += q.va * dt; q.va *= Math.exp(-0.8 * dt); q.t -= dt; }
    st.deb = st.deb.filter((q) => q.t > 0);
    for (const q of st.spk) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.9; q.vy *= 0.9; q.t -= dt; } st.spk = st.spk.filter((q) => q.t > 0);
    for (const q of st.pops) q.t += dt; st.pops = st.pops.filter((q) => q.t < 1.6);
    st.flash = Math.max(0, (st.flash || 0) - dt * 4);
    for (const p of st.players) if (p.fall > 0) p.fall = Math.max(0, p.fall - dt * 0.8);
    if (st.fight || live.length < st.players.length) lastAlive(st, (p) => p.alive, 'tourne encore : victoire !');
  },
  top(c, p, x, y, sc, o) {
    o = o || {}; const col = SEATS[p.seat], T = TP_TY[p.ty], R = TP_r, N = p.bl.length, T0 = (E.st && E.st.time) || 0;
    const wob = p.tilt || 0, wx = Math.cos(T0 * 9) * wob * 10, wy = Math.sin(T0 * 9) * wob * 10;
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(10, 14, R * 1.05, R * 0.95, 0, 0, TAU); c.fill();
    c.translate(wx, wy); if (wob) c.scale(1 - wob * 0.12, 1 - wob * 0.04);
    const fast = p.go && p.alive ? clamp(p.sp / 100, 0, 1) : 0;
    /* disque de poids métallique */
    { const g = c.createRadialGradient(-R * 0.3, -R * 0.3, 4, 0, 0, R * 0.85); g.addColorStop(0, '#f4f6fa'); g.addColorStop(0.55, '#9aa3b2'); g.addColorStop(1, '#4b5260'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 0.82, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.stroke(); }
    c.save(); c.rotate(p.a * 0.98); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); c.fillStyle = 'rgba(40,45,55,.55)'; c.fillRect(R * 0.62, -3, R * 0.18, 6); } c.restore();
    /* lames (avec traînée de vitesse) */
    const ghosts = fast > 0.25 ? [[-0.22, 0.18], [-0.11, 0.32], [0, 1]] : [[0, 1]];
    for (const [off, al] of ghosts) {
      c.save(); c.globalAlpha = al; c.rotate(p.a - p.dir * off * (0.5 + fast));
      for (let k = 0; k < N; k++) { if (p.bl[k] <= 0) continue; c.save(); c.rotate((k / N) * TAU); tpBlade(c, p.ty, R);
        const g = c.createLinearGradient(R * 0.5, 0, R * 1.15, 0); g.addColorStop(0, col.d); g.addColorStop(0.6, col.c); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fill();
        if (al === 1) { c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.5; c.stroke(); if (p.bl[k] < 0.5) { c.strokeStyle = 'rgba(30,20,20,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(R * 0.7, -R * 0.1); c.lineTo(R * 0.85, R * 0.02); c.lineTo(R * 0.78, R * 0.12); c.stroke(); } }
        c.restore(); }
      c.restore();
    }
    c.globalAlpha = 1;
    if (fast > 0.2) { c.strokeStyle = col.c; c.globalAlpha = 0.18 * fast; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, R * 0.95, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    /* anneau central coloré + puce */
    { const g = c.createRadialGradient(-6, -6, 2, 0, 0, R * 0.5); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col.c); g.addColorStop(1, col.d); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 0.48, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke(); }
    c.save(); c.rotate(p.a * 0.5); emoji(c, T.e, 0, 0, R * 0.5, 0); c.restore();
    c.restore();
    if (!o.noHud) {
      emoji(c, p.bot ? '🤖' : p.emo, x, y - R * sc - 26, 34 * sc, 0);
      if (p.alive) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, R * sc * 1.18 + 8, 0, TAU); c.stroke(); c.strokeStyle = p.sp > 25 ? '#7CFFB2' : '#ff6b6b'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, R * sc * 1.18 + 8, -Math.PI / 2, -Math.PI / 2 + clamp(p.sp / 100, 0, 1) * TAU); c.stroke(); }
    }
  },
  draw(c, st) {
    c.fillStyle = '#0b0a1c'; c.fillRect(0, 0, 1000, Math.max(1000, E.BH || 0, st.H || 1000));
    const cy = this.cy(st), ry = st.ry || TP_R, T = st.time || 0;
    /* arène : cuvette en plastique, rebord métallique, 4 sorties */
    c.save(); c.translate(500, cy);
    c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(10, 18, TP_R + 34, ry + 34, 0, 0, TAU); c.fill();
    { const g = c.createLinearGradient(-TP_R, -ry, TP_R, ry); g.addColorStop(0, '#d9dee8'); g.addColorStop(0.5, '#7d8596'); g.addColorStop(1, '#3a404c'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, TP_R + 30, ry + 30, 0, 0, TAU); c.fill(); }
    { const g = c.createRadialGradient(0, 0, 20, 0, 0, Math.max(TP_R, ry)); g.addColorStop(0, '#5d7fd6'); g.addColorStop(0.45, '#2c4592'); g.addColorStop(1, '#0f1a45'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, TP_R, ry, 0, 0, TAU); c.fill(); }
    for (const q of TP_POCK) { c.save(); c.scale(1, ry / TP_R); c.rotate(q); c.fillStyle = '#05060c'; c.beginPath(); c.arc(0, 0, TP_R + 31, -0.2, 0.2); c.arc(0, 0, TP_R - 6, 0.2, -0.2, true); c.closePath(); c.fill();
      for (let k = -2; k <= 2; k++) { c.fillStyle = k % 2 ? '#ffd84a' : '#222'; c.save(); c.rotate(k * 0.075); c.fillRect(TP_R - 4, -6, 10, 12); c.restore(); } c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; for (const k of [0.25, 0.5, 0.75]) { c.beginPath(); c.ellipse(0, 0, TP_R * k, ry * k, 0, 0, TAU); c.stroke(); }
    c.strokeStyle = 'rgba(140,200,255,.35)'; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, TP_R * 0.82, ry * 0.82, 0, 0, TAU); c.stroke();
    { const g = c.createRadialGradient(-30, -30, 5, 0, 0, 120); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.ellipse(-TP_R * 0.3, -ry * 0.45, TP_R * 0.5, ry * 0.2, -0.5, 0, TAU); c.fill();
    c.restore();
    if (st.lt === undefined) return;
    /* morceaux arrachés */
    for (const q of st.deb) {
      const col = SEATS[q.s]; c.save(); c.globalAlpha = Math.min(1, q.t); c.translate(q.x, q.y); c.rotate(q.a);
      if (q.k === 'blade') { c.translate(-TP_r * 0.8, 0); tpBlade(c, q.ty, TP_r); c.fillStyle = col.c; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2.5; c.stroke(); }
      else if (q.k === 'ring') { c.strokeStyle = '#9aa3b2'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, TP_r * 0.7, 0, TAU); c.stroke(); }
      else { c.fillStyle = col.d; c.beginPath(); c.arc(0, 0, TP_r * 0.45, 0, TAU); c.fill(); emoji(c, TP_TY[q.ty].e, 0, 0, TP_r * 0.45, 0); }
      c.restore();
    }
    for (const p of st.players) {
      if (!p.alive && p.fall <= 0) continue;
      if (!p.go) { const [bx, by] = this.base(p.seat); this.top(c, p, bx, by, 0.9); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(TP_TY[p.ty].n + (p.dir < 0 ? ' ↺' : ' ↻'), bx, by + 90);
        if (!p.bot && st.phase === 'play') { const a = Math.atan2(cy - by, 500 - bx); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(bx + Math.cos(a) * 80, by + Math.sin(a) * 80); c.lineTo(bx + Math.cos(a) * 180, by + Math.sin(a) * 180); c.stroke(); c.setLineDash([]); } continue; }
      if (!p.alive) { c.save(); c.globalAlpha = p.fall; this.top(c, p, p.x, p.y, p.why === 'over' ? 0.5 + p.fall * 0.5 : 1, { noHud: 1 }); c.restore(); continue; }
      this.top(c, p, p.x, p.y, 1);
    }
    c.save(); c.globalCompositeOperation = 'lighter'; for (const q of st.spk) { c.strokeStyle = `rgba(255,${190 + ri(0, 60)},90,${Math.min(1, q.t * 3)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); c.stroke(); } c.restore();
    if (st.flash > 0) { c.fillStyle = `rgba(255,255,255,${st.flash * 0.15})`; c.fillRect(0, 0, 1000, Math.max(1000, st.H || 1000)); }
    for (const q of st.pops) { const k = Math.min(1, q.t * 4); c.save(); c.globalAlpha = Math.min(1, (1.6 - q.t) * 2); c.translate(q.x, q.y - q.t * 30); c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); c.font = `900 ${q.txt.length > 8 ? 46 : 60}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 9; c.strokeStyle = '#1a0f00'; c.strokeText(q.txt, 0, 0); c.fillStyle = q.col; c.fillText(q.txt, 0, 0); c.restore(); }
    if (!st.fight && st.phase === 'play') say(c, 'Lancez vos toupies d’un geste ! ' + Math.max(0, Math.ceil(st.lt)), 0, 36, '#fff', { box: 'rgba(0,0,0,.45)' });
  },
});

/* ---------- BOULES DE NEIGE ---------- */
const NG_BR = 32, NG_CR = 38;
function dragOf(s) { const d = E.drag && E.drag[s]; if (!d || (E.mode !== 'local' && E.mySeat !== s)) return null; const [sx, sy] = toBoard(d.sx, d.sy), [x, y] = toBoard(d.x, d.y); return { sx, sy, x, y }; }
defGame({
  id: 'neige', name: 'Boules de neige', icon: '☃️', cat: 'adresse', min: 2, max: 4, target: 3, input: 'flick', noCorners: true,
  grad: ['#a8e6ff', '#3a6fb0'],
  tag: 'Abrite-toi derrière ton mur',
  how: 'Ton bonhomme est caché derrière un mur de neige. Fais un geste vers un adversaire pour lancer une boule : ton bonhomme se déplace d’abord là où tu as posé le doigt (le long de ton mur), puis lance par-dessus. Les boules adverses font fondre ton mur, bloc par bloc ; une fois les trous faits, tu es exposé ! 3 boules reçues et tu es éliminé. Deux boules qui se croisent s’annulent.',
  seatRot(s) { return E.st && E.st.duo ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  init(st) { st.duo = st.players.length === 2; st.H = stretchH(60, 2); },
  geo(st, s) {
    const H = st.H || 1000;
    if (st.duo) { const top = s === 1; return { B: [500, top ? 280 : H - 280], n: [0, top ? 1 : -1], t: [top ? -1 : 1, 0], U: 330, wd: 150, nb: 7, sp: 88 }; }
    const [bx, by] = anchorH(st, s, (st.H || 1000) > 1300 ? 0.34 : 0.36), d = dist(bx, by, 500, H / 2), n = [(500 - bx) / d, (H / 2 - by) / d];
    return { B: [bx, by], n, t: [-n[1], n[0]], U: 110, wd: 128, nb: 5, sp: 56 };
  },
  pos(st, p) { const G = this.geo(st, p.seat); return [G.B[0] + G.t[0] * p.u, G.B[1] + G.t[1] * p.u]; },
  flickSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot || !p.alive) continue; const [px, py] = this.pos(st, p), d = dist(x, y, px, py); if (d < bd) { bd = d; best = p.seat; } } return best; },
  round(st) {
    st.balls = []; st.bl = []; st.pf = [];
    for (const p of st.players) {
      const G = this.geo(st, p.seat);
      for (let i = 0; i < G.nb; i++) { const o = (i - (G.nb - 1) / 2) * G.sp; st.bl.push({ x: G.B[0] + G.n[0] * G.wd + G.t[0] * o, y: G.B[1] + G.n[1] * G.wd + G.t[1] * o, hp: 2, s: p.seat, o }); }
      Object.assign(p, { u: 0, tu: 0, q: null, cd: 0, lives: 3, hit: 0, up: 0, alive: 1 }); p._t = rnd(1, 2.2);
    }
  },
  throw(st, p) {
    const G = this.geo(st, p.seat), [px, py] = this.pos(st, p); let [dx, dy] = p.q, L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const dn = dx * G.n[0] + dy * G.n[1]; if (dn < 0.2) { dx += G.n[0] * (0.2 - dn) * 1.6; dy += G.n[1] * (0.2 - dn) * 1.6; L = Math.hypot(dx, dy); dx /= L; dy /= L; }
    st.balls.push({ x: px + dx * 46, y: py + dy * 46, vx: dx * 900, vy: dy * 900, s: p.seat }); p.cd = 0.55; p.q = null; p.up = 0.35; fx('swish');
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.balls) return;
    const H = st.H || 1000;
    for (const f of flicks) {
      const p = st.players[f.seat]; if (!p || !p.alive || p.bot) continue;
      const G = this.geo(st, p.seat);
      if (isFinite(f.sx)) p.tu = clamp((f.sx - G.B[0]) * G.t[0] + (f.sy - G.B[1]) * G.t[1], -G.U, G.U);
      p.q = [f.vx, f.vy];
    }
    for (const p of st.players) {
      if (!p.alive) continue;
      p.cd = Math.max(0, p.cd - dt); p.hit = Math.max(0, p.hit - dt); p.up = Math.max(0, p.up - dt);
      if (p.bot && !p.q) {
        p._t -= dt;
        if (p._t <= 0) {
          const foes = st.players.filter((q) => q.alive && q !== p); if (!foes.length) continue;
          const tg = pick(foes), G = this.geo(st, p.seat), mine = st.bl.filter((b) => b.s === p.seat && b.hp > 0);
          p.tu = mine.length ? clamp(pick(mine).o + rnd(-8, 8), -G.U, G.U) : rnd(-G.U, G.U);
          const sx = G.B[0] + G.t[0] * p.tu, sy = G.B[1] + G.t[1] * p.tu, [tx, ty] = this.pos(st, tg), a = Math.atan2(ty - sy, tx - sx) + rnd(-1, 1) * [0, 0.16, 0.09, 0.045][p.bot];
          p.q = [Math.cos(a) * 1000, Math.sin(a) * 1000]; p._t = rnd(...[[0, 0], [1.7, 2.8], [1.15, 2], [0.8, 1.4]][p.bot]);
        }
      }
      const d = p.tu - p.u, mv = 900 * dt; p.u = Math.abs(d) <= mv ? p.tu : p.u + Math.sign(d) * mv;
      if (p.q && Math.abs(p.u - p.tu) < 3 && p.cd <= 0) this.throw(st, p);
    }
    for (const b of st.balls) {
      if (b.dead) continue;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < -30 || b.x > 1030 || b.y < -30 || b.y > H + 30) { b.dead = 1; continue; }
      for (const k of st.bl) if (k.s !== b.s && k.hp > 0 && dist(b.x, b.y, k.x, k.y) < NG_BR + 12) { k.hp--; b.dead = 1; st.pf.push({ x: b.x, y: b.y, t: 0.5 }); fx('pop'); break; }
      if (b.dead) continue;
      for (const q of st.players) if (q.alive && q.seat !== b.s) { const [qx, qy] = this.pos(st, q); if (dist(b.x, b.y, qx, qy) < NG_CR + 12) { b.dead = 1; q.lives--; q.hit = 0.6; st.pf.push({ x: b.x, y: b.y, t: 0.6 }); fx('hit'); if (q.lives <= 0) { q.alive = 0; fx('boom'); } break; } }
      if (b.dead) continue;
      for (const o of st.balls) if (o !== b && !o.dead && o.s !== b.s && dist(b.x, b.y, o.x, o.y) < 28) { b.dead = o.dead = 1; st.pf.push({ x: b.x, y: b.y, t: 0.5 }); fx('pop'); break; }
    }
    st.balls = st.balls.filter((b) => !b.dead);
    for (const f of st.pf) f.t -= dt; st.pf = st.pf.filter((f) => f.t > 0);
    lastAlive(st, (p) => p.alive, 'gagne la bataille de neige !');
  },
  draw(c, st) {
    const H = Math.max(1000, st.H || 1000), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eaf6ff'); g.addColorStop(1, '#c8def2'); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 45; i++) { const x = (i * 97 + (st.time || 0) * 18 * (1 + (i % 3))) % 1000, y = (i * 173 + (st.time || 0) * 55 * (1 + (i % 2))) % H; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); }
    if (!st.balls) return;
    for (const k of st.bl) { if (k.hp <= 0) { c.fillStyle = 'rgba(150,190,220,.35)'; c.beginPath(); c.ellipse(k.x, k.y + 8, NG_BR * 0.8, NG_BR * 0.35, 0, 0, TAU); c.fill(); continue; } const r = k.hp === 2 ? NG_BR : NG_BR * 0.72; c.fillStyle = '#fff'; c.strokeStyle = '#9cc0de'; c.lineWidth = 4; c.beginPath(); c.arc(k.x, k.y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = SEATS[k.s].c + '55'; c.beginPath(); c.arc(k.x, k.y + r * 0.5, r * 0.45, 0, Math.PI); c.fill(); }
    for (const p of st.players) {
      const [x, y] = this.pos(st, p), G = this.geo(st, p.seat);
      if (!p.alive) { emoji(c, '☃️', x, y, 70, viewRot(p.seat)); continue; }
      const dg = !p.bot && dragOf(p.seat); if (dg) { const dx = dg.x - dg.sx, dy = dg.y - dg.sy, L = Math.hypot(dx, dy); if (L > 15) { c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 5; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx / L * 260, y + dy / L * 260); c.stroke(); c.setLineDash([]); } }
      const sc = 1 + p.up * 0.4;
      if (p.hit > 0 && Math.floor(p.hit * 20) % 2) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, NG_CR * sc, 0, TAU); c.fill(); } else token3d(c, x, y, NG_CR * sc, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); c.beginPath(); c.arc(x, y, NG_CR * sc, 0, TAU); c.strokeStyle = SEATS[p.seat].d; c.lineWidth = 5; c.stroke();
      emoji(c, p.bot ? '🤖' : p.emo, x, y, 46 * sc, viewRot(p.seat));
      for (let i = 0; i < p.lives; i++) { const o = (i - 1) * 30; emoji(c, '❤️', x - G.n[0] * 58 + G.t[0] * o, y - G.n[1] * 58 + G.t[1] * o, 24, viewRot(p.seat)); }
    }
    for (const b of st.balls) { c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(b.x + 5, b.y + 7, 14, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = '#8aa'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 14, 0, TAU); c.fill(); c.stroke(); }
    for (const f of st.pf) { c.fillStyle = `rgba(255,255,255,${f.t * 1.5})`; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.arc(f.x + Math.cos(a) * (1 - f.t) * 60, f.y + Math.sin(a) * (1 - f.t) * 60, 8, 0, TAU); c.fill(); } }
  },
});

/* ---------- MIKADO ---------- */
const MK_KIND = [[20, '#1d1d1d'], [10, '#2b6cff'], [5, '#e63946'], [3, '#2a9d8f'], [2, '#f4a261']], MK_NUM = [1, 4, 6, 7, 7], MK_T = 8, MK_LIM = 18;
function mkEnds(s) { const c = Math.cos(s.a) * s.L / 2, d = Math.sin(s.a) * s.L / 2; return [s.x - c, s.y - d, s.x + c, s.y + d]; }
function segClose(a, b) { // distance entre deux segments + paramètres (0..1) des points les plus proches
  const [x1, y1, x2, y2] = a, [x3, y3, x4, y4] = b, ux = x2 - x1, uy = y2 - y1, vx = x4 - x3, vy = y4 - y3, wx = x1 - x3, wy = y1 - y3;
  const A = ux * ux + uy * uy, B = ux * vx + uy * vy, C = vx * vx + vy * vy, D = ux * wx + uy * wy, F = vx * wx + vy * wy, den = A * C - B * B;
  let s = den > 1e-6 ? clamp((B * F - C * D) / den, 0, 1) : 0, t = (B * s + F) / C;
  if (t < 0) { t = 0; s = clamp(-D / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((B - D) / A, 0, 1); }
  return [Math.hypot(x1 + ux * s - x3 - vx * t, y1 + uy * s - y3 - vy * t), s, t];
}
function mkCross(a, b) { const [d, , t] = segClose(mkEnds(a), mkEnds(b)); return d < MK_T * 2 ? t * 2 - 1 : null; }
function ptSeg(px, py, s) { const [x1, y1, x2, y2] = mkEnds(s), ux = x2 - x1, uy = y2 - y1, t = clamp(((px - x1) * ux + (py - y1) * uy) / (ux * ux + uy * uy), 0, 1); return Math.hypot(px - x1 - ux * t, py - y1 - uy * t); }
defGame({
  id: 'mikado', name: 'Mikado', icon: '🥢', cat: 'adresse', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#e9c46a', '#a0522d'],
  tag: 'Retire une baguette sans rien bouger',
  how: 'Chacun son tour, pose le doigt sur une baguette et fais-la glisser hors du tas. Si une AUTRE baguette bouge trop, ton tour s’arrête. Astuces : une baguette posée sur le dessus se retire facilement ; tirer une baguette dans sa longueur, doucement, dérange moins que la pousser de côté. Tant que tu réussis, tu continues. Valeurs : noire 20, bleue 10, rouge 5, verte 3, orange 2.',
  init(st) { st.H = stretchH(40, 1.8); },
  round(st) {
    st.sk = []; MK_NUM.forEach((n, k) => { for (let i = 0; i < n; i++) st.sk.push({ k }); });
    shuffle(st.sk).forEach((s) => { const r = Math.sqrt(Math.random()) * 150, a = rnd(0, TAU); Object.assign(s, { x: 500 + Math.cos(a) * r, y: (st.H || 1000) / 2 + 40 + Math.sin(a) * r * (1 + ((st.H || 1000) - 1000) / 900), a: rnd(0, Math.PI), L: rnd(560, 640), mv: 0, md: 0 }); });
    st.order = plOrder(st); st.turn = st.order[st.round % st.order.length]; st.fail = null; st.got = null; st._g = null; st._bot = null; st._bt = rnd(1, 1.6); st._acc = [0, 0];
    st.players.forEach((p) => (p.pts = 0));
  },
  nextTurn(st) { st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; st.sk.forEach((s) => { s.mv = 0; s.md = 0; }); st._bt = rnd(1, 1.6); },
  endRound(st) {
    if (st.players.length === 1) { st.over = true; win(st, [], st.players[0].pts + ' points !', 3); return; }
    const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat);
    win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité à ' + best + ' points', 2.8);
  },
  take(st, i) {
    const s = st.sk[i], p = st.players[st.turn], v = MK_KIND[s.k][0]; p.pts += v; st.got = { txt: '+' + v, x: s.x, y: s.y, t: 1 };
    st.sk.splice(i, 1); st._g = null; st._bot = null; st.sk.forEach((q) => { q.mv = 0; q.md = 0; }); fx('good'); st._bt = rnd(0.8, 1.3);
    if (!st.sk.length) this.endRound(st);
  },
  move(st, i, dx, dy, spd) {
    const S = st.sk, d = S[i], L = Math.hypot(dx, dy); if (!L) return;
    const n = Math.ceil(L / 6), cx = dx / n, cy = dy / n, cl = L / n;
    const along = Math.abs(Math.cos(Math.atan2(dy, dx) - d.a)), fdir = lerp(0.6, 0.07, along), fsp = 0.7 + clamp(spd / 1500, 0, 0.7), fr = clamp((spd - 300) / 3000, 0, 0.12);
    for (let k = 0; k < n; k++) {
      d.x += cx; d.y += cy; d.md += cl;
      for (let j = 0; j < S.length; j++) {
        if (j === i) continue; const t = mkCross(d, S[j]); if (t === null) continue;
        const f = j > i ? fdir * fsp * (1 - 0.75 * Math.abs(t)) : fr; if (!f) continue;
        S[j].x += cx * f; S[j].y += cy * f; S[j].mv += cl * f;
        if (j > i) for (let m = j + 1; m < S.length; m++) if (m !== i && mkCross(S[j], S[m]) !== null) { S[m].x += cx * f * 0.45; S[m].y += cy * f * 0.45; S[m].mv += cl * f * 0.45; }
      }
      const bad = S.findIndex((s, j) => j !== i && s.mv > MK_LIM);
      if (bad >= 0) { st.fail = { j: bad, t: 1.8 }; st._g = null; st._bot = null; fx('bad'); return; }
    }
    if (d.md > 40 && !S.some((s, j) => j !== i && mkCross(d, s) !== null)) this.take(st, i);
  },
  botPlan(st) {
    const S = st.sk, lv = st.players[st.turn].bot, cand = [];
    S.forEach((d, i) => {
      for (const a of [d.a, d.a + Math.PI, d.a + Math.PI / 2, d.a - Math.PI / 2]) {
        const ux = Math.cos(a), uy = Math.sin(a), along = Math.abs(Math.cos(a - d.a)), fdir = lerp(0.6, 0.07, along), save = [d.x, d.y];
        let need = 0, cost = 0;
        for (let s = 0; s <= 720; s += 15) { d.x = save[0] + ux * s; d.y = save[1] + uy * s; let any = false; S.forEach((q, j) => { if (j === i) return; const t = mkCross(d, q); if (t !== null) { any = true; if (j > i) cost += 15 * fdir * (1 - 0.75 * Math.abs(t)); } }); if (!any && s >= 45) { need = s; break; } need = s; }
        d.x = save[0]; d.y = save[1];
        cand.push({ i, ux, uy, need, cost: cost + need * 0.002 - MK_KIND[d.k][0] * 0.05 });
      }
    });
    cand.sort((a, b) => a.cost - b.cost);
    const c = cand[ri(0, Math.min(cand.length - 1, [0, 5, 2, 0][lv]))];
    return { i: c.i, ux: c.ux, uy: c.uy, left: c.need + 20, sp: [0, 700, 430, 260][lv] * rnd(0.9, 1.1) };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.sk || st.phase !== 'play') return;
    if (st.got) { st.got.t -= dt; if (st.got.t <= 0) st.got = null; }
    if (st.fail) { st.fail.t -= dt; if (st.fail.t <= 0) { st.fail = null; if (st.players.length === 1) { this.endRound(st); return; } this.nextTurn(st); } return; }
    const p = st.players[st.turn];
    if (p.bot) {
      if (!st._bot) { st._bt -= dt; if (st._bt <= 0) st._bot = this.botPlan(st); return; }
      const B = st._bot, step = Math.min(B.left, B.sp * dt); B.left -= step; const i = B.i;
      this.move(st, i, B.ux * step, B.uy * step, B.sp * rnd(0.9, 1.3));
      if (st._bot && st._bot.left <= 0) st._bot.left = 30;
      return;
    }
    for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== st.turn) continue;
      if (ev.ty === 'd' && !st._g) {
        for (let j = st.sk.length - 1; j >= 0; j--) if (ptSeg(ev.x, ev.y, st.sk[j]) < 26) { st._g = { id: ev.id, i: j, lx: ev.x, ly: ev.y }; fx('tick'); break; }
      } else if (ev.ty === 'm' && st._g && st._g.id === ev.id) { st._acc[0] += ev.x - st._g.lx; st._acc[1] += ev.y - st._g.ly; st._g.lx = ev.x; st._g.ly = ev.y; }
      else if (ev.ty === 'u' && st._g && st._g.id === ev.id) st._g = null;
    }
    if (st._g && (st._acc[0] || st._acc[1])) { const [ax, ay] = st._acc; st._acc = [0, 0]; this.move(st, st._g.i, ax, ay, Math.hypot(ax, ay) / Math.max(dt, 1 / 120)); }
    else st._acc = [0, 0];
  },
  stick(c, s, hi, bad) {
    const [x1, y1, x2, y2] = mkEnds(s), col = MK_KIND[s.k][1];
    c.lineCap = 'round';
    if (hi || bad) { c.strokeStyle = bad ? '#ff3b3b' : '#fff'; c.lineWidth = MK_T * 2 + 10; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = MK_T * 2; c.beginPath(); c.moveTo(x1 + 3, y1 + 5); c.lineTo(x2 + 3, y2 + 5); c.stroke();
    c.strokeStyle = '#f3dfb0'; c.lineWidth = MK_T * 2 - 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = col; c.lineWidth = MK_T * 2 - 2;
    for (const f of s.k === 0 ? [0.15, 0.3, 0.45, 0.55, 0.7, 0.85] : [0.2, 0.5, 0.8]) { c.beginPath(); c.moveTo(lerp(x1, x2, f - 0.05), lerp(y1, y2, f - 0.05)); c.lineTo(lerp(x1, x2, f + 0.05), lerp(y1, y2, f + 0.05)); c.stroke(); }
    if (s.k === 0) { c.strokeStyle = '#e8c547'; c.lineWidth = 6; for (const f of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(lerp(x1, x2, f - 0.01), lerp(y1, y2, f - 0.01)); c.lineTo(lerp(x1, x2, f + 0.01), lerp(y1, y2, f + 0.01)); c.stroke(); } }
  },
  draw(c, st) {
    const HH = E.BH, g = c.createRadialGradient(500, HH / 2, 60, 500, HH / 2, 760 + (HH - 1000) / 2); g.addColorStop(0, '#d9a066'); g.addColorStop(1, '#7a4a24'); c.fillStyle = g; c.fillRect(0, 0, 1000, HH);
    c.strokeStyle = 'rgba(80,40,10,.15)'; c.lineWidth = 3; for (let y = 30; y < HH; y += 46) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 14, 600, y - 14, 1000, y + 6); c.stroke(); }
    if (!st.sk) return;
    const gi = st._g ? st._g.i : st._bot ? st._bot.i : -1;
    st.sk.forEach((s, i) => this.stick(c, s, i === gi, st.fail && st.fail.j === i && Math.floor(st.fail.t * 6) % 2 === 0));
    scoreLine(c, st, 60, (p) => (p.pts || 0) + ' pts');
    if (st.got) say(c, st.got.txt, -E.BH / 2 + 220, 60, '#7CFFB2', { single: true });
    const p = st.players[st.turn];
    if (st.phase === 'play') say(c, st.fail ? '💥 Ça a bougé !' : (p.bot ? '🤖 ' + p.name + ' retire une baguette…' : p.emo + ' ' + p.name + ' : glisse une baguette hors du tas'), E.BH / 2 - 60, st.fail ? 44 : 30, st.fail ? '#ffb0b0' : '#fff', { single: true, box: 'rgba(0,0,0,.35)' });
    let x = 230; MK_KIND.forEach(([v, col]) => { c.fillStyle = col; rr(c, x, 120, 70, 14, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(v, x + 76, 128); x += 115; });
  },
});

/* ---------- DESSIN EXPRESS ---------- */
const PX_T = {
  soleil: [['c', .5, .5, .17], ['l', .5, .1, .5, .24], ['l', .5, .76, .5, .9], ['l', .1, .5, .24, .5], ['l', .76, .5, .9, .5], ['l', .22, .22, .32, .32], ['l', .68, .68, .78, .78], ['l', .78, .22, .68, .32], ['l', .22, .78, .32, .68]],
  maison: [['l', .22, .85, .22, .48, .78, .48, .78, .85, .22, .85], ['l', .14, .5, .5, .18, .86, .5], ['l', .43, .85, .43, .66, .57, .66, .57, .85], ['l', .29, .56, .37, .56, .37, .63, .29, .63, .29, .56]],
  arbre: [['l', .45, .9, .45, .62], ['l', .55, .9, .55, .62], ['c', .5, .42, .22], ['l', .3, .9, .7, .9]],
  chat: [['c', .5, .56, .26], ['l', .29, .43, .28, .18, .45, .31], ['l', .55, .31, .72, .18, .71, .43], ['c', .41, .52, .035], ['c', .59, .52, .035], ['l', .47, .62, .53, .62, .5, .66, .47, .62], ['l', .2, .6, .4, .64], ['l', .2, .7, .4, .67], ['l', .8, .6, .6, .64], ['l', .8, .7, .6, .67]],
  poisson: [['e', .44, .5, .27, .16], ['l', .7, .5, .9, .34, .9, .66, .7, .5], ['c', .29, .46, .03], ['a', .36, .5, .12, -.35, .35]],
  voiture: [['l', .08, .66, .08, .5, .24, .48, .34, .32, .64, .32, .76, .48, .92, .5, .92, .66, .08, .66], ['c', .27, .68, .08], ['c', .73, .68, .08], ['l', .5, .32, .5, .48]],
  bateau: [['l', .12, .64, .88, .64, .74, .8, .26, .8, .12, .64], ['l', .5, .64, .5, .12], ['l', .5, .16, .8, .58, .5, .58], ['l', .47, .22, .22, .58, .47, .58]],
  fleur: [['c', .5, .34, .07], ['c', .5, .2, .07], ['c', .5, .48, .07], ['c', .36, .34, .07], ['c', .64, .34, .07], ['l', .5, .55, .5, .9], ['l', .5, .74, .66, .62, .52, .7]],
  étoile: [['s', .5, .53, .4]],
  cœur: [['h', .5, .52, .4]],
  lune: [['a', .5, .5, .35, .5, 1.5], ['l', .5, .85, .55, .78], ['a', .64, .5, .3, .6, 1.4], ['l', .5, .15, .55, .22]],
  nuage: [['a', .3, .6, .14, .5, 1.5], ['a', .45, .44, .17, 1, 1.85], ['a', .66, .47, .16, 1.15, 2], ['a', .76, .62, .12, 1.5, 2.5], ['l', .3, .74, .76, .74]],
  pomme: [['c', .5, .58, .27], ['l', .5, .31, .53, .16], ['l', .53, .24, .68, .16, .57, .3]],
  parapluie: [['a', .5, .5, .36, 1, 2], ['l', .14, .5, .86, .5], ['l', .5, .5, .5, .82], ['a', .44, .82, .06, 0, 1]],
  lunettes: [['c', .3, .52, .14], ['c', .7, .52, .14], ['a', .5, .52, .06, 1, 2], ['l', .16, .5, .05, .4], ['l', .84, .5, .95, .4]],
  clé: [['c', .24, .5, .12], ['l', .36, .5, .88, .5], ['l', .76, .5, .76, .63], ['l', .86, .5, .86, .63]],
  tasse: [['l', .24, .35, .3, .8, .64, .8, .7, .35, .24, .35], ['a', .7, .56, .11, -.5, .5], ['l', .4, .28, .44, .2, .4, .12], ['l', .55, .28, .59, .2, .55, .12]],
  bonhomme: [['c', .5, .74, .18], ['c', .5, .45, .13], ['c', .5, .25, .09], ['l', .38, .17, .62, .17], ['l', .43, .17, .43, .05, .57, .05, .57, .17], ['l', .37, .45, .2, .36], ['l', .63, .45, .8, .36]],
  escargot: [['p', .58, .5, .24], ['l', .1, .76, .9, .76], ['l', .16, .76, .16, .58], ['l', .16, .58, .1, .44], ['l', .16, .58, .24, .45]],
  avion: [['l', .08, .5, .84, .44, .93, .5, .84, .56, .08, .5], ['l', .42, .47, .32, .18, .52, .47], ['l', .42, .53, .32, .82, .52, .53], ['l', .12, .5, .07, .34, .18, .48]],
  champignon: [['a', .5, .52, .34, 1, 2], ['l', .16, .52, .84, .52], ['l', .41, .52, .41, .86, .59, .86, .59, .52], ['c', .38, .38, .05], ['c', .6, .32, .05]],
  sapin: [['l', .5, .08, .3, .36, .4, .36, .2, .66, .8, .66, .6, .36, .7, .36, .5, .08], ['l', .45, .66, .45, .82, .55, .82, .55, .66]],
  glace: [['l', .35, .5, .5, .92, .65, .5, .35, .5], ['c', .5, .4, .15], ['c', .5, .22, .11]],
  fusée: [['l', .5, .06, .37, .28, .37, .7, .63, .7, .63, .28, .5, .06], ['l', .37, .52, .24, .74, .37, .7], ['l', .63, .52, .76, .74, .63, .7], ['c', .5, .38, .06], ['l', .43, .72, .5, .9, .57, .72]],
  ballon: [['e', .5, .38, .22, .27], ['l', .5, .65, .46, .73, .54, .81, .48, .92]],
  enveloppe: [['l', .12, .28, .88, .28, .88, .74, .12, .74, .12, .28], ['l', .12, .28, .5, .55, .88, .28]],
};
const PX_X = ['guitare', 'vélo', 'girafe', 'chapeau', 'téléphone', 'gâteau', 'château', 'dinosaure', 'papillon', 'montre', 'crayon', 'livre', 'robot', 'banane', 'serpent', 'éléphant', 'pizza', 'tortue', 'araignée', 'abeille', 'lapin', 'cerise', 'train', 'piano', 'fantôme', 'couronne'];
function pxArea(st) { const H = st.H || 1000, s = Math.min(900, H - 420); return [500 - s / 2, H / 2 - s / 2, s]; }
function pxShape(pr) {
  const [t, ...a] = pr, arc = (cx, cy, rx, ry, a0, a1) => { const n = Math.max(10, Math.round(Math.abs(a1 - a0) * 9)); return [...Array(n + 1)].map((_, i) => { const u = a0 + (a1 - a0) * i / n; return [cx + Math.cos(u) * rx, cy + Math.sin(u) * ry]; }); };
  if (t === 'c') return arc(a[0], a[1], a[2], a[2], 0, TAU);
  if (t === 'e') return arc(a[0], a[1], a[2], a[3], 0, TAU);
  if (t === 'a') return arc(a[0], a[1], a[2], a[2], a[3] * Math.PI, a[4] * Math.PI);
  if (t === 's') return [...Array(11)].map((_, i) => { const u = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? a[2] * 0.42 : a[2]; return [a[0] + Math.cos(u) * r, a[1] + Math.sin(u) * r]; });
  if (t === 'h') return [...Array(41)].map((_, i) => { const u = i / 40 * TAU, k = a[2] / 17; return [a[0] + 16 * Math.sin(u) ** 3 * k, a[1] - (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * k]; });
  if (t === 'p') return [...Array(61)].map((_, i) => { const u = i / 60 * 3 * TAU, r = a[2] * (1 - i / 66); return [a[0] + Math.cos(u) * r, a[1] + Math.sin(u) * r]; });
  const pts = []; for (let i = 0; i < a.length; i += 2) pts.push([a[i], a[i + 1]]); return pts;
}
function pxPlan(word, PX_A) { // traits du robot, découpés tous les ~12 px
  return PX_T[word].map((pr) => { const pts = pxShape(pr).map(([u, v]) => [PX_A[0] + u * PX_A[2], PX_A[1] + v * PX_A[2]]), out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(dist(x0, y0, x1, y1) / 12)); for (let k = 1; k <= n; k++) out.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]); } return out; });
}
function pxInk(c, strokes) { // tracé façon plume : trait lissé, plein dans les courbes lentes, délié quand on va vite, effilé aux extrémités
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const S of strokes) {
    const n = S.length / 2; if (!n) continue;
    if (n === 1) { c.fillStyle = '#1b1f3a'; c.beginPath(); c.arc(S[0], S[1], 4.5, 0, TAU); c.fill(); continue; }
    let w = 6, px = S[0], py = S[1];
    for (let i = 1; i < n; i++) {
      const x = S[i * 2], y = S[i * 2 + 1], d = Math.hypot(x - S[i * 2 - 2], y - S[i * 2 - 1]);
      const taper = Math.min(1, (i + 1) / 4, (n - i + 1) / 4), tw = clamp(12 - d * 0.22, 2.5, 11) * (0.45 + 0.55 * taper); w += (tw - w) * 0.35;
      const mx = i < n - 1 ? (x + S[i * 2 + 2]) / 2 : x, my = i < n - 1 ? (y + S[i * 2 + 3]) / 2 : y;
      c.strokeStyle = '#1b1f3a'; c.lineWidth = w; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(x, y, mx, my); c.stroke();
      c.strokeStyle = 'rgba(90,110,200,.18)'; c.lineWidth = w * 0.35; c.beginPath(); c.moveTo(px - 1, py - 1); c.quadraticCurveTo(x - 1, y - 1, mx - 1, my - 1); c.stroke(); // reflet d'encre
      px = mx; py = my;
    }
  }
}
defGame({
  id: 'dessin', name: 'Dessin express', icon: '🖍️', cat: 'plateau', min: 2, max: 4, target: 6, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#f6d365', '#fda085'],
  tag: 'Dessine, les autres devinent',
  how: 'Chacun son tour, un joueur reçoit un mot secret (les autres ferment les yeux !) et le dessine au doigt sur la feuille. Les autres choisissent la bonne réponse parmi 4, dans leur coin. Le premier qui trouve marque 1 point (2 s’il trouve en moins de 15 s), et le dessinateur aussi. Une mauvaise réponse et tu ne peux plus répondre pour ce dessin. Les robots dessinent aussi !',
  panel(st, s) { const top = s === 1 || s === 2, left = s === 0 || s === 2; return { x: left ? 20 : 520, y: top ? 14 : (st.H || 1000) - 164, w: 460, h: 150, rot: E.mode === 'local' && top ? Math.PI : 0 }; },
  btn(i) { return { x: 10 + (i % 2) * 225, y: 10 + ((i / 2) | 0) * 70, w: 215, h: 60 }; },
  local(P, x, y) { let lx = x - P.x, ly = y - P.y; if (P.rot) { lx = P.w - lx; ly = P.h - ly; } return [lx, ly]; },
  init(st) { st.H = stretchH(40, 1.9); },
  round(st) {
    st.order = plOrder(st); st.dr = st.order[st.round % st.order.length]; const d = st.players[st.dr], tw = Object.keys(PX_T), all = tw.concat(PX_X);
    st.word = pick(d.bot ? tw : all); st.opts = shuffle([st.word, ...shuffle(all.filter((w) => w !== st.word)).slice(0, 3)]);
    st.strokes = []; st.np = 0; st.guess = {}; st.t = 0; st.T = 50; st.stage = 'init'; st._sid = null;
    st._plan = d.bot ? pxPlan(st.word, pxArea(st)) : null; st._si = 0; st._pi = 0; st._tot = st._plan ? st._plan.reduce((a, s) => a + s.length, 0) : 0; st._done = 0;
    for (const p of st.players) if (p.bot && p.seat !== st.dr) { p._g = d.bot ? rnd(...[[0, 0], [0.55, 0.95], [0.4, 0.8], [0.3, 0.6]][p.bot]) : rnd(...[[0, 0], [16, 34], [11, 26], [8, 20]][p.bot]); p._ok = Math.random() < (d.bot ? [0, 0.6, 0.8, 0.95] : [0, 0.4, 0.55, 0.7])[p.bot]; }
  },
  guessers(st) { return st.players.filter((p) => p.seat !== st.dr); },
  guess(st, s, i) {
    if (st.guess[s] !== undefined) return; st.guess[s] = i; const p = st.players[s];
    if (st.opts[i] === st.word) { const pts = st.t < 15 ? 2 : 1; p.score += pts; st.players[st.dr].score += 1; win(st, [s, st.dr], pname(st, s) + ' trouve « ' + st.word + ' » ! +' + pts, 2.8, false); return; }
    fx('bad');
    if (this.guessers(st).every((q) => st.guess[q.seat] !== undefined)) win(st, [], 'Personne n’a trouvé : « ' + st.word + ' »', 2.8, false);
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.order || st.phase !== 'play') return;
    const d = st.players[st.dr];
    if (st.stage === 'init') st.stage = E.mode === 'local' && !d.bot && humansLocal(st) > 1 ? 'secret0' : 'draw';
    if (st.stage !== 'draw') { for (const ev of raw) if (ev.ty === 'd' && (ev.seat < 0 || ev.seat === st.dr)) { st.stage = st.stage === 'secret0' ? 'secret1' : 'draw'; fx('tick'); break; } return; }
    st.t += dt; st.peek = Math.max(0, (st.peek || 0) - dt);
    if (st._plan) { // le robot dessine
      let n = Math.round(650 * dt / 12);
      while (n-- > 0 && st._si < st._plan.length) { const S = st._plan[st._si]; if (st._pi === 0) st.strokes.push([]); const [x, y] = S[st._pi]; st.strokes[st.strokes.length - 1].push(Math.round(x), Math.round(y)); st._pi++; st._done++; if (st._pi >= S.length) { st._si++; st._pi = 0; } }
    }
    const PX_A = pxArea(st);
    for (const ev of raw) {
      if (ev.ty[0] === 'k') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') {
        let used = false;
        for (const p of st.players) {
          const P = this.panel(st, p.seat), [lx, ly] = this.local(P, ev.x, ev.y); if (lx < 0 || ly < 0 || lx > P.w || ly > P.h) continue;
          used = true; if (ev.seat >= 0 && ev.seat !== p.seat) break;
          if (p.seat === st.dr) { if (!p.bot && lx > 325) { st.strokes = []; st.np = 0; fx('swish'); } else if (!p.bot) { st.peek = 2.5; fx('tick'); } break; }
          if (p.bot) break;
          for (let i = 0; i < 4; i++) { const b = this.btn(i); if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) { this.guess(st, p.seat, i); if (st.phase !== 'play') return; } }
          break;
        }
        if (used || d.bot || (ev.seat >= 0 && ev.seat !== st.dr)) continue;
        if (ev.x >= PX_A[0] && ev.x <= PX_A[0] + PX_A[2] && ev.y >= PX_A[1] && ev.y <= PX_A[1] + PX_A[2] && st.np < 1400) { st.strokes.push([Math.round(ev.x), Math.round(ev.y)]); st.np++; st._sid = key; }
      } else if (ev.ty === 'm' && key === st._sid && st.np < 1400) {
        const S = st.strokes[st.strokes.length - 1], x = clamp(ev.x, PX_A[0], PX_A[0] + PX_A[2]), y = clamp(ev.y, PX_A[1], PX_A[1] + PX_A[2]);
        if (S && dist(x, y, S[S.length - 2], S[S.length - 1]) > 6) { S.push(Math.round(x), Math.round(y)); st.np++; }
      } else if (ev.ty === 'u' && key === st._sid) st._sid = null;
    }
    for (const p of st.players) {
      if (!p.bot || p.seat === st.dr || st.guess[p.seat] !== undefined || !st.strokes.length) continue;
      const ready = d.bot ? st._done / st._tot >= p._g : st.t >= p._g && st.np > 25;
      if (ready) { const ok = st.opts.indexOf(st.word), i = p._ok ? ok : pick([0, 1, 2, 3].filter((k) => k !== ok)); this.guess(st, p.seat, i); if (st.phase !== 'play') return; }
    }
    if (st.t >= st.T) win(st, [], 'Temps écoulé : c’était « ' + st.word + ' »', 2.8, false);
  },
  draw(c, st) {
    bgGrad(c, '#ffd9a0', '#e8835a');
    if (!st.order) return;
    const [ax, ay, aw] = pxArea(st), d = st.players[st.dr];
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, ax + 8, ay + 10, aw, aw, 18); c.fill(); c.fillStyle = '#fffdf6'; rr(c, ax, ay, aw, aw, 18); c.fill();
    if (st.stage === 'draw' && st.phase === 'play') { c.fillStyle = st.t > st.T - 10 ? '#ff6b6b' : '#7cc576'; rr(c, ax + 20, ay + 12, (aw - 40) * clamp(1 - st.t / st.T, 0, 1), 10, 5); c.fill(); }
    pxInk(c, st.strokes || []);
    const ended = st.phase === 'end', good = st.opts.indexOf(st.word);
    for (const p of st.players) {
      const P = this.panel(st, p.seat), col = SEATS[p.seat];
      c.save(); c.translate(P.x + P.w / 2, P.y + P.h / 2); c.rotate(P.rot); c.translate(-P.w / 2, -P.h / 2);
      c.fillStyle = col.d; rr(c, 0, 0, P.w, P.h, 22); c.fill(); c.strokeStyle = col.c; c.lineWidth = 5; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (p.seat === st.dr) {
        emoji(c, p.bot ? '🤖' : p.emo, 46, p.bot ? 75 : 50, p.bot ? 54 : 42, 0); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.textAlign = 'left';
        const mine = !p.bot && st.stage === 'draw' && ((E.mode !== 'local' && E.mySeat === st.dr) || (E.mode === 'local' && humansLocal(st) === 1) || st.peek > 0);
        c.fillText('✏️ ' + p.name.slice(0, 7) + ' dessine', 84, mine || !p.bot ? 48 : 75); if (mine) { c.fillStyle = '#ffe08a'; c.font = `900 ${Math.min(54, 520 / (st.word.length + 2))}px ${FONT}`; c.fillText(st.word.toUpperCase(), 84, 106, 240); } else if (!p.bot && st.stage === 'draw') { c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `800 22px ${FONT}`; c.fillText('👁️ Touche ici : revoir le mot', 30, 104); }
        if (!p.bot) { c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, 330, 30, 120, 90, 18); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 24px ${FONT}`; c.fillText('🗑️', 390, 58); c.fillText('Effacer', 390, 96); }
      } else {
        for (let i = 0; i < 4; i++) {
          const b = this.btn(i), mine = st.guess[p.seat] === i;
          c.fillStyle = ended && i === good ? '#2e9e5b' : mine ? '#d64545' : st.guess[p.seat] !== undefined ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.88)';
          rr(c, b.x, b.y, b.w, b.h, 16); c.fill();
          c.fillStyle = (ended && i === good) || mine ? '#fff' : st.guess[p.seat] !== undefined ? 'rgba(255,255,255,.5)' : '#222'; c.font = `900 ${Math.min(44, Math.max(26, (b.w * 1.7) / st.opts[i].length))}px ${FONT}`; c.fillText(st.opts[i], b.x + b.w / 2, b.y + b.h / 2 + 2, b.w - 12);
        }
        if (p.bot) { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 0, 0, P.w, P.h, 22); c.fill(); emoji(c, '🤖', P.w / 2, P.h / 2, 60, 0); }
      }
      c.restore();
    }
    const row = ay - 164 > 100, n = st.players.length;
    st.players.forEach((p, i) => { const cx = row ? 500 + (i - (n - 1) / 2) * 170 : 85 + (i % 2) * 830, cy = row ? ay - 55 : ay + 200 + ((i / 2) | 0) * 140; c.fillStyle = i === st.dr ? SEATS[p.seat].c : 'rgba(0,0,0,.3)'; rr(c, cx - 75, cy - 40, 150, 80, 22); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, cx - 32, cy, 40, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.score, cx + 32, cy + 2); });
    if (st.stage === 'secret0' || st.stage === 'secret1') {
      c.save(); c.translate(500, ay + aw / 2); c.rotate(viewRot(st.dr)); c.fillStyle = 'rgba(20,20,40,.92)'; rr(c, -300, -200, 600, 400, 30); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
      if (st.stage === 'secret0') { c.font = `900 34px ${FONT}`; c.fillText('🙈 Les autres, fermez les yeux !', 0, -90); c.font = `900 30px ${FONT}`; c.fillText(d.emo + ' ' + d.name + ', touche l’écran', 0, 0); c.fillText('pour voir ton mot', 0, 50); }
      else { c.font = `900 30px ${FONT}`; c.fillText('Ton mot :', 0, -100); c.font = `900 ${Math.min(96, 1000 / (st.word.length + 1))}px ${FONT}`; c.fillStyle = '#ffe08a'; c.fillText(st.word.toUpperCase(), 0, -20, 560); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Retiens-le, puis touche', 0, 70); c.fillText('pour commencer à dessiner', 0, 110); }
      c.restore();
    }
    if (ended && st.word) say(c, '« ' + st.word + ' »', 0, 64, '#fff', { box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- HOCKEY 2 PALETS ---------- */
defGame({
  id: 'hockey2', name: 'Hockey à 2 palets', icon: '🏑', cat: 'agilite', min: 2, max: 4, target: 7, input: 'touch',
  seatRot(s) { return GMAP.hockey.seatRot(s); }, grip(st, s) { return GMAP.hockey.grip(st, s); }, ctrlPos(st, s) { return GMAP.hockey.ctrlPos(st, s); }, touchSeat(st, x, y) { return GMAP.hockey.touchSeat(st, x, y); },
  grad: ['#ffd26f', '#3677ff'],
  tag: 'Le air hockey, en double chaos',
  how: 'Comme le air hockey, mais avec DEUX palets en même temps ! Ton maillet suit ton doigt. À 2 : marque dans le but d’en face, le premier à 7 gagne. À 3 ou 4 : chacun défend son coin, 3 buts encaissés et tu es éliminé. Les palets se cognent aussi entre eux.',
  init(st) { GMAP.hockey.init(st); },
  round(st) {
    for (const p of st.players) {
      p.lives = 3; p.alive = 1; p.mvx = 0; p.mvy = 0;
      if (st.duo) { p.mx = 500; p.my = p.seat === 0 ? (st.H || 1000) - 140 : 140; }
      else { const a = AH_A[p.seat] + Math.PI / 4; p.mx = BC[p.seat][0] + Math.cos(a) * 320; p.my = BC[p.seat][1] + Math.sin(a) * 320; }
    }
    st.pk = [{}, {}]; this.serve(st, 0, -1); this.serve(st, 1, -1);
  },
  serve(st, i, toward) {
    const k = st.pk[i], H = st.H || 1000; k.x = 500 + (i ? 110 : -110); k.y = H / 2; k.w = 0.9;
    let a; if (st.duo && toward >= 0) a = (toward === 0 ? Math.PI / 2 : -Math.PI / 2) + rnd(-0.5, 0.5); else if (!st.duo && toward >= 0) a = Math.atan2(BC[toward][1] - 500, BC[toward][0] - k.x) + rnd(-0.4, 0.4); else a = st.duo ? (i ? -1 : 1) * Math.PI / 2 + rnd(-0.6, 0.6) : rnd(0, TAU);
    k.vx = Math.cos(a) * 300; k.vy = Math.sin(a) * 300;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    if (!st.pk) return;
    const H = st.H || 1000, r = AH_PR, hk = GMAP.hockey;
    for (const p of st.players) {
      if (!p.alive) continue; const ox = p.mx, oy = p.my; let vx = 0, vy = 0;
      if (p.bot) { const [gx, gy] = hk.goalPt(st, p.seat), k = st.pk.filter((q) => q.w <= 0).sort((a, b) => dist(a.x, a.y, gx, gy) - dist(b.x, b.y, gx, gy))[0] || st.pk[0]; [vx, vy] = ahBot(st, p, k, dt); } else if (0) {
        const [gx, gy] = hk.goalPt(st, p.seat), k = st.pk.filter((q) => q.w <= 0).sort((a, b) => dist(a.x, a.y, gx, gy) - dist(b.x, b.y, gx, gy))[0] || st.pk[0];
        const mine = st.duo ? (p.seat === 0 ? k.y > H / 2 - 30 : k.y < H / 2 + 30) : dist(k.x, k.y, gx, gy) < AH_ZONE + 60;
        let tx, ty; const d0 = dist(k.x, k.y, gx, gy) || 1;
        if (mine) { tx = k.x + (k.x - gx) / d0 * -18; ty = k.y + (k.y - gy) / d0 * -18; } else { const R0 = st.duo ? 150 : AH_GR + 70; tx = gx + (k.x - gx) / d0 * R0; ty = gy + (k.y - gy) / d0 * R0; }
        p._rt = (p._rt || 0) - dt; if (p._rt <= 0 || p._tx === undefined) { const e = [0, 70, 40, 15][p.bot]; p._rt = [0, 0.3, 0.18, 0.08][p.bot]; p._tx = tx + rnd(-e, e); p._ty = ty + rnd(-e, e); }
        const sp = [0, 380, 540, 720][p.bot], dd = dist(p._tx, p._ty, p.mx, p.my), kk = Math.min(1, dd / 30); if (dd) { vx = (p._tx - p.mx) / dd * sp * kk; vy = (p._ty - p.my) / dd * sp * kk; }
      } else [vx, vy] = ahHuman(st, p, touch[p.seat], dt, 4200);
      p.mx += vx * dt; p.my += vy * dt; hk.clampM(st, p); ahBounce(p, ox, oy, vx, vy, dt); p.mvx = (p.mx - ox) / dt; p.mvy = (p.my - oy) / dt; { const kf = Math.exp(-dt * 9); if (Math.hypot(p.mvx, p.mvy) >= Math.hypot(p.hvx || 0, p.hvy || 0) * kf) { p.hvx = p.mvx; p.hvy = p.mvy; } else { p.hvx *= kf; p.hvy *= kf; } }
    }
    for (let i = 0; i < 2; i++) {
      const k = st.pk[i]; if (k.w > 0) { k.w -= dt; continue; }
      ahJam(st, k, dt);
      const f = Math.exp(-0.35 * dt); k.vx *= f; k.vy *= f; { const sp = Math.hypot(k.vx, k.vy) || 1, mn = st.duo ? 90 : 240; if (sp < mn) { k.vx *= mn / sp; k.vy *= mn / sp; } }
      k.x += k.vx * dt; k.y += k.vy * dt;
      if (st.duo) {
        const mouth = Math.abs(k.x - 500) < AH_GW - r * 0.3;
        if (mouth && (k.y > H + r || k.y < -r)) {
          const s = k.y > H ? 0 : 1, sc = st.players[1 - s]; sc.score++; fx('goal'); st.flash = 1; st.fs = sc.seat;
          if (sc.score >= st.target) { win(st, [sc.seat], pname(st, sc.seat) + ' gagne !', 2.2, false); return; }
          this.serve(st, i, s); continue;
        }
        if (k.x < r) { k.x = r; k.vx = Math.abs(k.vx); fx('bounce'); } if (k.x > 1000 - r) { k.x = 1000 - r; k.vx = -Math.abs(k.vx); fx('bounce'); }
        if (!mouth) { if (k.y < r) { k.y = r; k.vy = Math.abs(k.vy); fx('bounce'); } if (k.y > H - r) { k.y = H - r; k.vy = -Math.abs(k.vy); fx('bounce'); } }
      } else {
        if (k.x < r) { k.x = r; k.vx = Math.abs(k.vx); } if (k.x > 1000 - r) { k.x = 1000 - r; k.vx = -Math.abs(k.vx); }
        if (k.y < r) { k.y = r; k.vy = Math.abs(k.vy); } if (k.y > 1000 - r) { k.y = 1000 - r; k.vy = -Math.abs(k.vy); }
        let scored = false;
        for (let s = 0; s < 4; s++) {
          const [cx, cy] = BC[s], d = dist(k.x, k.y, cx, cy), p = st.players[s];
          if (d >= AH_GR - r * 0.3) continue;
          if (p && p.alive) {
            p.lives--; fx('bad'); if (p.lives <= 0) { p.alive = 0; fx('boom'); }
            const al = st.players.filter((q) => q.alive); if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' gagne !' : 'Égalité'); return; }
            this.serve(st, i, -1); scored = true; break;
          }
          const nx = (k.x - cx) / d, ny = (k.y - cy) / d, dot = k.vx * nx + k.vy * ny; if (dot < 0) { k.vx -= 2 * dot * nx; k.vy -= 2 * dot * ny; } k.x = cx + nx * (AH_GR - r * 0.3); k.y = cy + ny * (AH_GR - r * 0.3); fx('bounce');
        }
        if (scored) continue;
      }
      for (const p of st.players) {
        if (!p.alive) continue; const d = dist(k.x, k.y, p.mx, p.my);
        if (d < r + AH_MR && d > 0) { const nx = (k.x - p.mx) / d, ny = (k.y - p.my) / d; k.x = p.mx + nx * (r + AH_MR); k.y = p.my + ny * (r + AH_MR); const dot = (k.vx - p.mvx) * nx + (k.vy - p.mvy) * ny; if (dot < 0) { k.vx -= 1.9 * dot * nx; k.vy -= 1.9 * dot * ny; } const sp = Math.hypot(k.vx, k.vy); if (sp > 1300) { k.vx *= 1300 / sp; k.vy *= 1300 / sp; } fx('hit'); }
      }
    }
    const [a, b] = st.pk;
    if (a.w <= 0 && b.w <= 0) { const d = dist(a.x, a.y, b.x, b.y); if (d < r * 2 && d > 0) { const nx = (a.x - b.x) / d, ny = (a.y - b.y) / d, ov = r * 2 - d; a.x += nx * ov / 2; a.y += ny * ov / 2; b.x -= nx * ov / 2; b.y -= ny * ov / 2; const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn < 0) { a.vx -= vn * nx; a.vy -= vn * ny; b.vx += vn * nx; b.vy += vn * ny; fx('hit'); } } }
    st.flash = Math.max(0, (st.flash || 0) - dt);
  },
  draw(c, st) {
    const save = [st.px, st.py]; st.px = undefined; GMAP.hockey.draw(c, st); st.px = save[0]; st.py = save[1];
    if (!st.pk) return;
    for (const k of st.pk) { c.globalAlpha = k.w > 0 ? 0.45 : 1; c.fillStyle = '#1b1b2a'; c.shadowColor = '#0006'; c.shadowBlur = 10; c.beginPath(); c.arc(k.x, k.y, AH_PR, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.arc(k.x, k.y, AH_PR * 0.6, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  },
});

/* ---------- TWISTER DES DOIGTS ---------- */
const TW_COL = [['#e74c3c', 'ROUGE'], ['#3498db', 'BLEU'], ['#f1c40f', 'JAUNE'], ['#2ecc71', 'VERT']];
defGame({
  id: 'twister', name: 'Twister des doigts', icon: '🖐️', cat: 'agilite', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#f857a6', '#4a6cf7'],
  tag: 'Garde tes doigts sur l’écran',
  how: 'Chacun son tour, le jeu annonce une couleur : pose UN doigt de plus sur un rond libre de cette couleur, et laisse tous tes autres doigts posés ! Quand tu as trop de doigts sur l’écran, on te demande de DÉPLACER un doigt : soulève-en un et pose-le sur la couleur annoncée. Se tromper de couleur, lever un doigt au mauvais moment ou être trop lent : éliminé ! Seul, tiens le plus longtemps possible.',
  init(st) { st.H = stretchH(150, 2); st.rows = clamp(Math.floor(((st.H || 1000) - 200) / 165), 5, 9); },
  cxy(st, i) { const H = st.H || 1000, R = st.rows || 5; return [170 + (i % 5) * 165, H / 2 - (R - 1) * 82.5 + ((i / 5) | 0) * 165]; },
  cap(st) { return [0, 6, 4, 3, 2][st.players.length]; },
  round(st) { st.cells = shuffle([...Array(5 * (st.rows || 5))].map((_, i) => i % 4)).map((c) => ({ c, o: -1 })); st._f = {}; st.order = plOrder(st); st.turn = -1; st.n = 0; st.fb = null; this.next(st); },
  mine(st, s) { return st.cells.filter((c) => c.o === s).length; },
  next(st) {
    const al = st.order.filter((s) => st.players[s].alive); if (!al.length) return;
    const i = al.indexOf(st.turn); st.turn = al[(i + 1) % al.length];
    const free = [0, 1, 2, 3].filter((k) => st.cells.some((c) => c.o < 0 && c.c === k)); st.need = pick(free);
    st.mode = this.mine(st, st.turn) >= this.cap(st) ? 'move' : 'add'; st.lifted = 0; st.tt = 0; st.T = Math.max(3.5, 7 - st.n * 0.12); st._bt = rnd(0.8, 2);
  },
  out(st, s, why) {
    const p = st.players[s]; if (!p.alive) return; p.alive = 0; st.cells.forEach((c) => { if (c.o === s) c.o = -1; });
    for (const k in st._f) if (st._f[k].s === s) delete st._f[k];
    st.fb = { txt: pname(st, s) + ' ' + why, t: 2 }; fx('bad');
    const al = st.players.filter((q) => q.alive);
    if (st.players.length === 1) { st.over = true; win(st, [], st.n + ' doigts bien placés !', 3); return; }
    if (al.length <= 1) { win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' a les doigts les plus souples !' : 'Tout le monde tombe !', 2.6); return; }
    if (s === st.turn) this.next(st);
  },
  place(st, s, i) { st.cells[i].o = s; st.n++; fx('pop'); this.next(st); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.cells || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    for (const ev of raw) {
      if (ev.ty[0] === 'k' || st.phase !== 'play') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') {
        const cur = st.players[st.turn]; if (cur.bot || (ev.seat >= 0 && ev.seat !== st.turn)) continue;
        const i = st.cells.findIndex((c, k) => { const [x, y] = this.cxy(st, k); return dist(x, y, ev.x, ev.y) < 76; });
        if (i < 0 || st.cells[i].o >= 0) continue;
        if (st.cells[i].c === st.need) { st._f[key] = { s: st.turn, i }; this.place(st, st.turn, i); }
        else this.out(st, st.turn, 'se trompe de couleur !');
      } else if (ev.ty === 'u') {
        const f = st._f[key]; if (!f) continue; delete st._f[key]; st.cells[f.i].o = -1;
        if (f.s === st.turn && st.mode === 'move' && !st.lifted) { st.lifted = 1; fx('tick'); } else this.out(st, f.s, 'a levé un doigt !');
      }
    }
    if (st.phase !== 'play') return;
    st.tt += dt;
    const cur = st.players[st.turn];
    if (cur.bot) {
      st._bt -= dt;
      if (st._bt <= 0) {
        if (Math.random() < [0, 0.1, 0.06, 0.035][cur.bot] * (1 + this.mine(st, st.turn) * 0.35)) { this.out(st, st.turn, 'glisse !'); return; }
        if (st.mode === 'move') { const own = st.cells.filter((c) => c.o === st.turn); if (own.length) pick(own).o = -1; }
        const fr = st.cells.map((c, k) => k).filter((k) => st.cells[k].o < 0 && st.cells[k].c === st.need); if (fr.length) this.place(st, st.turn, pick(fr)); else this.next(st);
      }
      return;
    }
    if (st.tt >= st.T) this.out(st, st.turn, 'est trop lent !');
  },
  draw(c, st) {
    bgGrad(c, '#2c2a4a', '#12111f');
    if (!st.cells) return;
    { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; st.cells.forEach((_, i) => { const [x, y] = this.cxy(st, i); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x0 - 90, y0 - 84, x1 - x0 + 180, y1 - y0 + 180, 24); c.fill(); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e6e4ef'); c.fillStyle = g; rr(c, x0 - 90, y0 - 90, x1 - x0 + 180, y1 - y0 + 180, 24); c.fill(); } // tapis
    st.cells.forEach((cl, i) => {
      const [x, y] = this.cxy(st, i), col = TW_COL[cl.c][0], hot = st.phase === 'play' && cl.c === st.need && cl.o < 0, r = hot ? 70 + Math.sin(st.time * 8) * 4 : 64;
      c.fillStyle = col; c.globalAlpha = hot ? 1 : 0.8; if (hot) { c.shadowColor = col; c.shadowBlur = 30; } c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowBlur = 0; c.globalAlpha = 1;
      { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 2, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      if (cl.o >= 0) { const p = st.players[cl.o]; c.lineWidth = 10; c.strokeStyle = SEATS[cl.o].c; c.beginPath(); c.arc(x, y, 60, 0, TAU); c.stroke(); emoji(c, p.bot ? '🤖' : p.emo, x, y, 52, 0); }
    });
    if (st.phase === 'play' && st.turn >= 0) {
      const p = st.players[st.turn], [col, name] = TW_COL[st.need];
      const txt = (p.bot ? '🤖 ' : p.emo + ' ') + p.name + (st.mode === 'move' ? ' : DÉPLACE un doigt sur ' : ' : un doigt sur ') + name;
      say(c, txt, -E.BH / 2 + 45, 32, col);
      c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 200, E.BH - 25, 600, 14, 7); c.fill(); c.fillStyle = col; rr(c, 200, E.BH - 25, 600 * clamp(1 - st.tt / st.T, 0, 1), 14, 7); c.fill();
    }
    st.players.forEach((p, i) => { const [x, y] = [[60, E.BH - 60], [940, 60], [60, 60], [940, E.BH - 60]][p.seat]; c.globalAlpha = p.alive ? 1 : 0.35; emoji(c, p.alive ? (p.bot ? '🤖' : p.emo) : '💀', x, y, 44, viewRot(p.seat)); c.globalAlpha = 1; });
    if (st.fb) say(c, st.fb.txt, 0, 38, '#fff', { box: 'rgba(0,0,0,.6)' });
  },
});
