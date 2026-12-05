'use strict';
/* ===== Jeux de plateau : Petits chevaux, Jeu de l'oie, Serpents et échelles, Brandubh ===== */
const PL_ORDER = [2, 1, 3, 0]; // sens des aiguilles d'une montre : haut-gauche, haut-droite, bas-droite, bas-gauche
function plOrder(st) { return PL_ORDER.filter((s) => st.players[s]); }
function plCur(st) { return st.players[st.turn]; }
function plNext(st) { const o = plOrder(st); st.turn = o[(o.indexOf(st.turn) + 1) % o.length]; }
// dé dessiné
function dieFace(c, s, v, o) { // dé réaliste : biseau, reflet, points creusés
  o = o || {}; const r = s * 0.2;
  c.fillStyle = 'rgba(0,0,0,.32)'; rr(c, -s / 2 + s * 0.04, -s / 2 + s * 0.08, s, s, r); c.fill();
  const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, o.lock ? '#e3eaf5' : '#ffffff'); g.addColorStop(1, o.lock ? '#aebbd0' : '#d9d5cc'); c.fillStyle = g; rr(c, -s / 2, -s / 2, s, s, r); c.fill();
  const g2 = c.createLinearGradient(0, -s / 2, 0, s / 2); g2.addColorStop(0, 'rgba(255,255,255,.95)'); g2.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = g2; rr(c, -s / 2 + s * 0.08, -s / 2 + s * 0.06, s - s * 0.16, s * 0.4, r * 0.7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = Math.max(1, s * 0.02); rr(c, -s / 2, -s / 2, s, s, r); c.stroke();
  if (o.sel) { c.strokeStyle = '#ffcf3d'; c.lineWidth = s * 0.08; rr(c, -s / 2, -s / 2, s, s, r); c.stroke(); }
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v] || [];
  const red = o.red && (v === 1 || v === 5), pr = s * (v === 1 ? 0.12 : 0.085);
  for (const [a, b] of P) { const px = a * s * 0.26, py = b * s * 0.26, pg = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr); pg.addColorStop(0, red ? '#ff5a5a' : '#3a3a4a'); pg.addColorStop(1, red ? '#a01818' : '#08080f'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(0.8, s * 0.012); c.beginPath(); c.arc(px, py, pr, 0.2, 1.6); c.stroke(); }
}
function drawDie(c, x, y, s, v, spin) { c.save(); c.translate(x, y); if (spin) c.rotate(spin); dieFace(c, s, v); c.restore(); }
// pion
function drawPawn(c, x, y, r, col, emo) {
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 3, y + r * 0.7, r * 0.9, r * 0.35, 0, 0, TAU); c.fill();
  c.fillStyle = col.d; c.beginPath(); c.arc(x, y + 3, r, 0, TAU); c.fill();
  c.fillStyle = col.c; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.16; c.stroke();
  if (emo) emoji(c, emo, x, y + 1, r * 1.15, 0);
}
// gestion commune du dé (lancer au toucher, robots, animation)
function plDiceUpdate(st, dt, taps, onRolled) {
  const cur = plCur(st);
  if (st.roll > 0) { st.roll -= dt; if (st.roll <= 0) { st.die = ri(1, 6); fx('tap'); onRolled(); } return true; }
  if (st.wait > 0) { st.wait -= dt; return true; }
  if (st.need === 'roll') {
    let go = false;
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) go = true; }
    else for (const t of taps) if (t.seat < 0 || t.seat === cur.seat) go = true;
    if (go) { st.roll = 0.6; st.need = ''; fx('flip'); }
    return true;
  }
  return false;
}
function plDiceDraw(c, st, x, y, s) {
  const cur = plCur(st); if (!cur) return;
  const spin = st.roll > 0 ? st.roll * 20 : 0, v = st.roll > 0 ? 1 + (Math.floor(st.roll * 30) % 6) : st.die || 1;
  c.fillStyle = SEATS[cur.seat].c; c.globalAlpha = 0.9; c.beginPath(); c.arc(x, y, s * 0.85, 0, TAU); c.fill(); c.globalAlpha = 1;
  drawDie(c, x, y, s, v, spin);
  if (st.need === 'roll' && !cur.bot && st.phase === 'play') { const k = 1 + Math.sin((st.time || 0) * 6) * 0.06; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, s * 0.85 * k, 0, TAU); c.stroke(); }
}

/* ---------- PETITS CHEVAUX ---------- */
const PC_G = 15, PC_PATH = (() => { // plateau classique 15×15 : 52 cases de parcours + 5 marches d'escalier
  const p = [];
  for (let x = 1; x <= 5; x++) p.push([x, 6]);
  for (let y = 5; y >= 0; y--) p.push([6, y]);
  p.push([7, 0]);
  for (let y = 0; y <= 5; y++) p.push([8, y]);
  for (let x = 9; x <= 14; x++) p.push([x, 6]);
  p.push([14, 7]);
  for (let x = 14; x >= 9; x--) p.push([x, 8]);
  for (let y = 9; y <= 14; y++) p.push([8, y]);
  p.push([7, 14]);
  for (let y = 14; y >= 9; y--) p.push([6, y]);
  for (let x = 5; x >= 0; x--) p.push([x, 8]);
  p.push([0, 7]); p.push([0, 6]);
  return p;
})();
const PC_START = { 2: 0, 1: 13, 3: 26, 0: 39 }, PC_LAST = 50, PC_END = 56;
const PC_HOME = { 2: (i) => [1 + i, 7], 1: (i) => [7, 1 + i], 3: (i) => [13 - i, 7], 0: (i) => [7, 13 - i] };
const PC_YARD = { 2: [3, 3], 1: [12, 3], 3: [12, 12], 0: [3, 12] };
const PC_N = 2, PC_CELL = 1000 / PC_G;
defGame({
  id: 'chevaux', name: 'Petits chevaux', icon: '🐴', cat: 'plateau', min: 2, max: 4, target: 1, input: 'tap', fixedView: true, vcenter: true, noCorners: true,
  grad: ['#ffb347', '#d6573a'],
  tag: 'Course de chevaux au dé',
  how: 'Chacun son tour, touche l’écran pour lancer le dé. Il faut un 1 ou un 6 pour sortir un cheval de l’écurie, et un 6 fait rejouer. Touche ensuite le cheval à avancer. Tomber sur un adversaire le renvoie à l’écurie ! Fais le tour du plateau puis monte l’escalier de ta couleur, au point près. Le premier à rentrer ses 2 chevaux gagne.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) {
    st.turn = plOrder(st)[0]; st.need = 'roll'; st.roll = 0; st.wait = 0; st.die = 0; st._bt = 0.8; st.msg = '';
    st.players.forEach((p) => { p.h = Array(PC_N).fill(-1); }); // -1 écurie, 0..PC_LAST parcours, puis escalier, PC_END arrivé
  },
  cell(seat, k) { if (k <= PC_LAST) return PC_PATH[(PC_START[seat] + k) % PC_PATH.length]; if (k < PC_END) return PC_HOME[seat](k - PC_LAST - 1); return [7, 7]; },
  moves(st, p) {
    const d = st.die, out = [];
    p.h.forEach((k, i) => { if (k < 0) { if (d === 6 || d === 1) out.push(i); } else if (k < PC_END && k + d <= PC_END) out.push(i); });
    return out;
  },
  move(st, p, i) {
    const d = st.die; let k = p.h[i];
    k = k < 0 ? 0 : k + d; p.h[i] = k; fx('pop');
    if (k <= PC_LAST) { // prise
      const [x, y] = this.cell(p.seat, k);
      for (const q of st.players) if (q !== p) q.h.forEach((kk, j) => { if (kk >= 0 && kk <= PC_LAST) { const [a, b] = this.cell(q.seat, kk); if (a === x && b === y) { q.h[j] = -1; st.msg = pname(st, p.seat) + ' renvoie un cheval de ' + q.name + ' !'; st.mt = 1.8; fx('boom'); } } });
    }
    if (k === PC_END) { st.msg = 'Un cheval de ' + p.name + ' est arrivé !'; st.mt = 1.6; fx('goal'); }
    if (p.h.every((v) => v === PC_END)) { win(st, [p.seat], pname(st, p.seat) + ' gagne la course !', 3); return; }
    this.endTurn(st);
  },
  endTurn(st) { if (st.die !== 6) plNext(st); else { st.msg = (st.msg || '') + (st.msg ? ' · ' : '') + '6 : on rejoue !'; st.mt = 1.4; } st.need = 'roll'; st._bt = rnd(0.35, 0.6); st.wait = 0.25; },
  update(st, dt, pr, held, taps) {
    if (!st.players[0].h) return;
    st.mt = Math.max(0, (st.mt || 0) - dt);
    const cur = plCur(st);
    if (plDiceUpdate(st, dt, taps, () => {
      const m = this.moves(st, cur);
      if (!m.length) { st.msg = 'Pas de coup possible'; st.mt = 1.2; st.wait = 0.9; if (st.die !== 6) plNext(st); st.need = 'roll'; st._bt = rnd(0.6, 1); return; }
      st.need = 'pick'; st._bt = rnd(0.4, 0.8);
      if (m.length === 1 && cur.h.filter((v) => v < 0).length !== PC_N) st._auto = 0.35; else st._auto = 0;
    })) return;
    if (st.need !== 'pick') return;
    const m = this.moves(st, cur);
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      // robot : prendre > rentrer > sortir > avancer le plus avancé
      let best = m[0], bv = -1e9;
      for (const i of m) {
        const k = cur.h[i] < 0 ? 0 : cur.h[i] + st.die; let v = k;
        if (k <= PC_LAST) { const [x, y] = this.cell(cur.seat, k); if (st.players.some((q) => q !== cur && q.h.some((kk) => kk >= 0 && kk <= PC_LAST && this.cell(q.seat, kk)[0] === x && this.cell(q.seat, kk)[1] === y))) v += 200 * (cur.bot / 3); }
        if (k === PC_END) v += 150; if (cur.h[i] < 0) v += 80;
        v += rnd(-20, 20) * (4 - cur.bot);
        if (v > bv) { bv = v; best = i; }
      }
      this.move(st, cur, best); return;
    }
    if (st._auto > 0) { st._auto -= dt; if (st._auto <= 0) this.move(st, cur, m[0]); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      for (const i of m) { const [x, y] = this.pawnXY(st, cur, i); if (dist(t.x, t.y, x, y) < PC_CELL * 0.8) { this.move(st, cur, i); return; } }
    }
  },
  pawnXY(st, p, i) {
    const k = p.h[i];
    if (k < 0) { const [yx, yy] = PC_YARD[p.seat]; return [(yx + (i ? 1.1 : -1.1)) * PC_CELL, yy * PC_CELL]; }
    const [x, y] = this.cell(p.seat, k), off = k === PC_END ? (PL_ORDER.indexOf(p.seat) - 1.5) * 16 : i * 10;
    return [x * PC_CELL + PC_CELL / 2 + off, y * PC_CELL + PC_CELL / 2 - off * 0.5];
  },
  draw(c, st) {
    const C = PC_CELL, S = (s) => SEATS[s].c, on = (s) => !!st.players[s], oy = E.OY || 0;
    c.fillStyle = '#163a24'; c.fillRect(0, -oy, 1000, 1000 + 2 * oy);
    c.fillStyle = '#2b6b3f'; rr(c, 4, 4, 992, 992, 30); c.fill();
    // écuries
    for (const s of [2, 1, 3, 0]) { const [yx, yy] = PC_YARD[s]; c.fillStyle = on(s) ? S(s) : '#56705c'; rr(c, (yx - 3) * C + 10, (yy - 3) * C + 10, 6 * C - 20, 6 * C - 20, 40); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, (yx - 2.2) * C, (yy - 1.1) * C, 4.4 * C, 2.2 * C, 34); c.fill(); }
    // parcours : cases blanches bien bordées
    PC_PATH.forEach(([x, y], i) => {
      let col = '#ffffff', st0 = -1; for (const s of [2, 1, 3, 0]) if (PC_START[s] === i) st0 = s;
      if (st0 >= 0 && on(st0)) col = S(st0);
      c.fillStyle = col; rr(c, x * C + 3, y * C + 3, C - 6, C - 6, 10); c.fill();
      c.lineWidth = 3.5; c.strokeStyle = '#0d2616'; c.stroke();
      if (st0 >= 0) emoji(c, '🚩', x * C + C / 2, y * C + C / 2, C * 0.45, 0);
    });
    // escaliers numérotés
    for (const s of [2, 1, 3, 0]) for (let i = 0; i < 5; i++) {
      const [x, y] = PC_HOME[s](i); c.fillStyle = on(s) ? S(s) : '#8aa392'; rr(c, x * C + 3, y * C + 3, C - 6, C - 6, 10); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d2616'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.font = `900 ${C * 0.42}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, x * C + C / 2, y * C + C / 2 + 2);
    }
    // centre
    for (const [s, a] of [[2, Math.PI], [1, -Math.PI / 2], [3, 0], [0, Math.PI / 2]]) { c.fillStyle = on(s) ? S(s) : '#8aa392'; c.beginPath(); c.moveTo(7.5 * C, 7.5 * C); c.arc(7.5 * C, 7.5 * C, 1.5 * C * 1.42, a - Math.PI / 4, a + Math.PI / 4); c.closePath(); c.save(); rr(c, 6 * C + 4, 6 * C + 4, 3 * C - 8, 3 * C - 8, 18); c.clip(); c.fill(); c.restore(); }
    if (!st.players[0] || !st.players[0].h) return;
    const cur = plCur(st), m = st.need === 'pick' && !cur.bot ? this.moves(st, cur) : [];
    bandPanels(c, st, (p) => '🐴 ' + p.h.filter((v) => v === PC_END).length + ' / ' + PC_N + ' arrivés', { active: st.phase === 'play' ? cur.seat : -1 });
    for (const p of st.players) p.h.forEach((k, i) => {
      const [x, y] = this.pawnXY(st, p, i), glow = p === cur && m.includes(i);
      if (glow) { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, C * 0.5 + Math.sin(st.time * 8) * 5, 0, TAU); c.stroke(); }
      drawPawn(c, x, y, C * 0.36, SEATS[p.seat], '🐴');
    });
    plDiceDraw(c, st, 7.5 * C, 7.5 * C, 96);
    if (st.mt > 0 && st.msg) say(c, st.msg, 0, 34, '#fff', { single: true, box: 'rgba(0,0,0,.7)' });
    else if (st.phase === 'play' && !cur.bot) say(c, cur.emo + ' ' + cur.name + (st.need === 'roll' ? ' : touche l’écran (dé)' : st.need === 'pick' ? ' : touche un cheval' : ''), 150, 30, '#fff', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

/* ---------- PARCOURS EN SERPENTIN (oie, serpents et échelles) ---------- */
function snakeXY(i, cols, rows, x0, y0, w, h) { // case i (0..cols*rows-1) en partant d'en bas à gauche
  const r = Math.floor(i / cols), k = i % cols, col = r % 2 ? cols - 1 - k : k;
  return [x0 + (col + 0.5) * w / cols, y0 + h - (r + 0.5) * h / rows];
}
function raceLay(st, N) { // grille en serpentin qui remplit l'écran (bandeau de 150 en haut)
  const H = st.H || 1000, w = 960, h = H - 235; let best = null;
  for (let c = 5; c <= 10; c++) { const r = Math.ceil(N / c), cw = Math.min(w / c, h / r); if (!best || cw > best.cw + 0.5) best = { cols: c, rows: r, cw }; }
  const W = best.cols * best.cw, Hh = best.rows * best.cw; return Object.assign(best, { x0: 500 - W / 2, y0: 70 + (h - Hh) / 2, W, Hh });
}
function raceHud(c, st, dice) { // bandeau du bas
  const Y = (st.H || 1000) - 150; // joueurs à gauche et à droite, dé(s) au centre
  const n = st.players.length, cur = plCur(st);
  st.players.forEach((p, i) => {
    const left = i % 2 === 0, k = (i / 2) | 0, x = left ? 20 + k * 165 : 980 - 160 - k * 165, act = p === cur && st.phase === 'play';
    c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, Y, 160, 106, 24); c.fill(); if (act) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
    emoji(c, p.bot ? '🤖' : p.emo, x + 42, Y + 53, 46, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.pos, x + 115, Y + 55);
  });
  void n; dice();
}
function raceTokens(c, st, xy, R) {
  const at = {}; st.players.forEach((p) => { (at[p.pos] = at[p.pos] || []).push(p); });
  for (const k in at) at[k].forEach((p, j) => { const [x, y] = xy(+k), n = at[k].length, o = n > 1 ? (j - (n - 1) / 2) * R * 0.9 : 0; drawPawn(c, x + o, y - (n > 1 ? R * 0.2 : 0), R, SEATS[p.seat], p.bot ? '🤖' : p.emo); });
}
// avance pas à pas (animation) puis appelle done()
function raceStep(st, dt, done) {
  const p = st.mover; if (!p) return false;
  st.stepT -= dt; if (st.stepT > 0) return true;
  if (st.steps > 0) { p.pos += st.dir; if (p.pos >= st.last) { p.pos = st.last; st.dir = -1; } st.steps--; st.stepT = 0.16; fx('tick'); return true; }
  st.mover = null; done(p); return true;
}

/* ---------- JEU DE L'OIE ---------- */
const OIE_GEESE = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
const OIE_SPEC = { 6: ['🌉', 'Le pont !'], 19: ['🏨', 'L’hôtel'], 31: ['🕳️', 'Le puits'], 42: ['🌀', 'Le labyrinthe'], 52: ['⛓️', 'La prison'], 58: ['💀', 'La mort'], 63: ['🏆', 'Arrivée'] };
defGame({
  id: 'oie', name: 'Jeu de l’oie', icon: '🪿', cat: 'plateau', min: 2, max: 4, target: 1, input: 'tap', fixedView: true, noCorners: true,
  init(st) { st.H = stretchH(40, 2.1); },
  grad: ['#ffe08a', '#c98a2b'],
  tag: 'Le grand classique au dé',
  how: 'Chacun son tour, touche le dé (2 dés). Sur une oie 🪿, tu avances encore d’autant. Le pont mène à la case 12, l’hôtel fait passer 1 tour, le puits et la prison retiennent jusqu’à ce qu’un autre joueur y arrive, le labyrinthe ramène à la 30 et la mort… au départ ! Il faut tomber pile sur la case 63, sinon on recule de l’excédent.',
  round(st) { st.turn = plOrder(st)[0]; st.need = 'roll'; st.roll = 0; st.wait = 0; st.die = 0; st.die2 = 0; st._bt = 0.8; st.msg = ''; st.mover = null; st.last = 63; st.players.forEach((p) => { p.pos = 0; p.skip = 0; p.stuck = 0; }); },
  xy(i) { const L = raceLay(E.st || {}, 64); return snakeXY(i, L.cols, L.rows, L.x0, L.y0, L.W, L.Hh); },
  land(st, p) {
    const k = p.pos, tot = st.die + st.die2;
    const say2 = (t) => { st.msg = t; st.mt = 1.8; };
    if (OIE_GEESE.includes(k) && st.lastDir > 0) { say2('Une oie ! Encore ' + tot); fx('pop'); this.go(st, p, tot); return; }
    if (k === 6) { say2('Le pont : direction la case 12'); p.pos = 12; fx('pop'); }
    else if (k === 19) { say2('L’hôtel : passe 1 tour'); p.skip = 1; }
    else if (k === 31 || k === 52) { for (const q of st.players) if (q !== p && q.pos === k && q.stuck) { q.stuck = 0; } p.stuck = 1; say2(k === 31 ? 'Le puits : attends qu’on vienne te délivrer' : 'La prison : attends qu’on vienne te délivrer'); fx('bad'); }
    else if (k === 42) { say2('Le labyrinthe : retour à la case 30'); p.pos = 30; fx('bad'); }
    else if (k === 58) { say2('La mort : retour au départ !'); p.pos = 0; fx('boom'); }
    else if (k === 63) { win(st, [p.seat], pname(st, p.seat) + ' arrive le premier !', 3); fx('goal'); return; }
    this.endTurn(st);
  },
  go(st, p, n) { st.mover = p; st.steps = n; st.dir = 1; st.stepT = 0.2; st.lastDir = 1; },
  endTurn(st) {
    const o = plOrder(st);
    for (let k = 0; k < 8; k++) { plNext(st); const q = plCur(st); if (q.stuck) continue; if (q.skip) { q.skip = 0; continue; } break; }
    if (st.players.every((q) => q.stuck)) st.players.forEach((q) => (q.stuck = 0));
    st.need = 'roll'; st._bt = rnd(0.6, 1); st.wait = 0.3; void o;
  },
  update(st, dt, pr, held, taps) {
    if (st.players[0].pos === undefined) return;
    st.mt = Math.max(0, (st.mt || 0) - dt);
    if (raceStep(st, dt, (p) => { st.lastDir = st.dir; this.land(st, p); })) return;
    plDiceUpdate(st, dt, taps, () => { st.die2 = ri(1, 6); const p = plCur(st), tot = st.die + st.die2; this.go(st, p, tot); });
  },
  draw(c, st) {
    bgGrad(c, '#fff2c9', '#f0c97a');
    const L = raceLay(st, 64), z = L.cw * 0.47;
    for (let i = 0; i <= 63; i++) {
      const [x, y] = this.xy(i), sp = OIE_SPEC[i], goose = OIE_GEESE.includes(i);
      c.fillStyle = i === 0 ? '#8fd18f' : sp ? '#ffb05a' : goose ? '#fff7d6' : i % 2 ? '#fde7b0' : '#fbd98c';
      rr(c, x - z, y - z, z * 2, z * 2, 12); c.fill(); c.strokeStyle = 'rgba(120,70,10,.45)'; c.lineWidth = 3; c.stroke();
      c.font = `800 ${z * (i === 0 ? 0.36 : 0.44)}px ${FONT}`; c.fillStyle = 'rgba(90,50,10,.7)'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(i === 0 ? 'Départ' : i, x - z * 0.88, y - z * 0.88);
      if (sp) emoji(c, sp[0], x + z * 0.12, y + z * 0.18, z * 0.9, 0); else if (goose) emoji(c, '🪿', x + z * 0.12, y + z * 0.18, z * 0.9, 0);
    }
    if (st.players[0].pos === undefined) return;
    raceTokens(c, st, (k) => this.xy(k), z * 0.52);
    const cur = plCur(st);
    raceHud(c, st, () => {
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 360, E.BH - 150, 280, 106, 30); c.fill();
      const sp = st.roll > 0 ? st.roll * 20 : 0, v1 = st.roll > 0 ? 1 + (Math.floor(st.roll * 30) % 6) : st.die || 1, v2 = st.roll > 0 ? 1 + (Math.floor(st.roll * 37) % 6) : st.die2 || 1;
      drawDie(c, 445, E.BH - 97, 74, v1, sp); drawDie(c, 555, E.BH - 97, 74, v2, -sp);
      if (st.need === 'roll' && !cur.bot && st.phase === 'play') { c.strokeStyle = SEATS[cur.seat].c; c.lineWidth = 6; rr(c, 360, E.BH - 150, 280, 106, 30); c.stroke(); }
    });
    if (st.mt > 0 && st.msg) say(c, st.msg, 0, 40, '#fff', { single: true, box: 'rgba(0,0,0,.6)' });
    else if (st.phase === 'play' && !cur.bot && st.need === 'roll') say(c, cur.emo + ' ' + cur.name + ' : touche l’écran pour lancer', 0, 32, '#fff', { single: true, box: 'rgba(0,0,0,.45)' });
  },
});

/* ---------- SERPENTS ET ÉCHELLES ---------- */
const SE_SPEC = { 13: ['⭐', 'Étoile : rejoue !'], 23: ['🚀', 'Fusée : avance de 5'], 31: ['💣', 'Bombe : recule de 4'], 42: ['🧊', 'Glaçon : passe ton prochain tour'], 57: ['⭐', 'Étoile : rejoue !'], 68: ['🚀', 'Fusée : avance de 5'], 74: ['🌀', 'Tornade : échange ta place avec le premier'], 81: ['💣', 'Bombe : recule de 4'], 89: ['🧊', 'Glaçon : passe ton prochain tour'], 94: ['💣', 'Bombe : recule de 4'] };
const SE_JUMP = { 3: 21, 8: 30, 27: 83, 35: 43, 50: 66, 70: 90, 79: 98, 16: 6, 46: 25, 48: 11, 62: 18, 64: 60, 86: 53, 92: 72, 95: 75, 97: 78 };
defGame({
  id: 'serpentsechelles', name: 'Serpents et échelles', icon: '🪜', cat: 'plateau', min: 2, max: 4, target: 1, input: 'tap', fixedView: true, noCorners: true,
  init(st) { st.H = stretchH(40, 2.1); },
  grad: ['#7ed957', '#2f8a3a'],
  tag: 'Monte aux échelles, glisse sur les serpents',
  how: 'Chacun son tour, touche le dé et avance. Au pied d’une échelle, tu grimpes ; sur la tête d’un serpent, tu glisses jusqu’à sa queue. Cases spéciales : ⭐ rejoue, 🚀 avance de 5, 💣 recule de 4, 🧊 passe ton prochain tour, 🌀 échange ta place avec le premier ! Il faut arriver pile sur la case 100 : sinon tu recules de l’excédent. Un 6 fait rejouer.',
  round(st) { st.turn = plOrder(st)[0]; st.need = 'roll'; st.roll = 0; st.wait = 0; st.die = 0; st._bt = 0.8; st.msg = ''; st.mover = null; st.last = 100; st.bonus = 0; st.players.forEach((p) => { p.pos = 0; p.skip = 0; }); },
  xy(i) { const L = raceLay(E.st || {}, 100); return snakeXY(Math.max(0, i - 1), L.cols, L.rows, L.x0, L.y0, L.W, L.Hh); },
  update(st, dt, pr, held, taps) {
    if (st.players[0].pos === undefined) return;
    st.mt = Math.max(0, (st.mt || 0) - dt);
    if (st.slide) { const s = st.slide; s.t += dt; if (s.t >= 0.7) { s.p.pos = s.to; st.slide = null; this.after(st, s.p); } return; }
    if (raceStep(st, dt, (p) => {
      const to = SE_JUMP[p.pos];
      if (to) { st.slide = { p, from: p.pos, to, t: 0 }; st.msg = to > p.pos ? 'Une échelle ! ⬆️' : 'Un serpent ! 🐍'; st.mt = 1.2; fx(to > p.pos ? 'goal' : 'fall'); return; }
      if (this.special(st, p)) return;
      this.after(st, p);
    })) return;
    plDiceUpdate(st, dt, taps, () => { const p = plCur(st); st.mover = p; st.steps = st.die; st.dir = 1; st.stepT = 0.15; });
  },
  special(st, p) { // cases pièges et bonus (seulement en y arrivant au dé)
    const sp = SE_SPEC[p.pos]; if (!sp || st.chain) return false;
    st.msg = sp[1]; st.mt = 1.6; st.chain = 1;
    if (sp[0] === '⭐') { st.bonus = 1; fx('good'); return false; }
    if (sp[0] === '🚀') { st.mover = p; st.steps = 5; st.dir = 1; st.stepT = 0.35; fx('goal'); return true; }
    if (sp[0] === '💣') { st.mover = p; st.steps = 4; st.dir = -1; st.stepT = 0.4; fx('boom'); return true; }
    if (sp[0] === '🧊') { p.skip = 1; fx('bad'); return false; }
    if (sp[0] === '🌀') { const lead = st.players.filter((q) => q !== p && q.pos > p.pos).sort((a, b) => b.pos - a.pos)[0]; if (lead) { const t = lead.pos; lead.pos = p.pos; p.pos = t; fx('swish'); } else { st.msg = 'Tornade… mais tu es déjà premier !'; } return false; }
    return false;
  },
  after(st, p) {
    st.chain = 0;
    if (p.pos === 100) { win(st, [p.seat], pname(st, p.seat) + ' atteint la case 100 !', 3); fx('goal'); return; }
    if (st.die === 6 || st.bonus) { st.msg = (st.msg && st.mt > 0 ? st.msg + ' · ' : '') + 'On rejoue !'; st.mt = 1.4; }
    else { for (let k = 0; k < 6; k++) { plNext(st); const q = plCur(st); if (q.skip) { q.skip = 0; continue; } break; } }
    st.bonus = 0; st.need = 'roll'; st._bt = rnd(0.5, 0.9); st.wait = 0.25;
  },
  draw(c, st) {
    const L = raceLay(st, 100), z = L.cw / 2, q = L.cw / 76;
    c.fillStyle = '#204a2a'; c.fillRect(0, 0, 1000, Math.max(1000, st.H || 1000));
    for (let i = 1; i <= 100; i++) { const [x, y] = this.xy(i), sp = SE_SPEC[i]; c.fillStyle = sp ? (sp[0] === '💣' || sp[0] === '🧊' ? '#ffb3a8' : '#b8f0c0') : (Math.floor((i - 1) / L.cols) + (i - 1)) % 2 ? '#fff3c9' : '#ffe28a'; c.fillRect(x - z + 1, y - z + 1, z * 2 - 2, z * 2 - 2); c.font = `800 ${18 * q}px ${FONT}`; c.fillStyle = 'rgba(90,60,10,.65)'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(i, x - z + 4, y - z + 3); if (sp) emoji(c, sp[0], x + z * 0.15, y + z * 0.2, z * 0.95, 0); }
    // échelles et serpents
    for (const a in SE_JUMP) {
      const b = SE_JUMP[a], [x1, y1] = this.xy(+a), [x2, y2] = this.xy(b), q = raceLay(st, 100).cw / 76;
      if (b > a) { // échelle
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * 16 * q, ny = dx / L * 16 * q;
        c.strokeStyle = '#8a5a2b'; c.lineWidth = 8 * q; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x1 + nx, y1 + ny); c.lineTo(x2 + nx, y2 + ny); c.moveTo(x1 - nx, y1 - ny); c.lineTo(x2 - nx, y2 - ny); c.stroke();
        c.lineWidth = 6; for (let k = 0.1; k < 1; k += 0.12) { c.beginPath(); c.moveTo(x1 + dx * k + nx, y1 + dy * k + ny); c.lineTo(x1 + dx * k - nx, y1 + dy * k - ny); c.stroke(); }
      } else { // serpent ondulé
        const col = ['#e8413c', '#7b3fe4', '#1e88e5', '#ff8f00'][a % 4];
        c.strokeStyle = col; c.lineWidth = 16 * q; c.lineCap = 'round'; c.beginPath();
        for (let k = 0; k <= 1.001; k += 0.04) { const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), w = Math.sin(k * 10) * 22 * q * (1 - k * 0.5); const px = x - dy / L * w, py = y + dx / L * w; k ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x1, y1, 20 * q, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x1 - 7 * q, y1 - 5 * q, 5 * q, 0, TAU); c.arc(x1 + 7 * q, y1 - 5 * q, 5 * q, 0, TAU); c.fill();
      }
    }
    if (st.players[0].pos === undefined) return;
    if (st.slide) { const s = st.slide, k = clamp(s.t / 0.7, 0, 1), [x1, y1] = this.xy(s.from), [x2, y2] = this.xy(s.to); drawPawn(c, lerp(x1, x2, k), lerp(y1, y2, k), 24 * raceLay(st, 100).cw / 76, SEATS[s.p.seat], s.p.bot ? '🤖' : s.p.emo); }
    const save = st.slide && st.slide.p.pos; if (st.slide) st.slide.p.pos = -99;
    raceTokens(c, Object.assign({}, st, { players: st.players.filter((p) => p.pos >= 0) }), (k) => this.xy(k), 22 * raceLay(st, 100).cw / 76);
    if (st.slide) st.slide.p.pos = save;
    raceHud(c, st, () => plDiceDraw(c, st, 500, E.BH - 97, 84));
    const cur = plCur(st);
    if (st.mt > 0 && st.msg) say(c, st.msg, -120, 40, '#fff', { single: true, box: 'rgba(0,0,0,.6)' });
    else if (st.phase === 'play' && !cur.bot && st.need === 'roll') say(c, cur.emo + ' ' + cur.name + ' : touche le dé', -120, 32, '#fff', { single: true, box: 'rgba(0,0,0,.45)' });
  },
});

/* ---------- BRANDUBH (échecs celtiques) ---------- */
// 7×7 : le roi et ses 4 défenseurs au centre, 8 attaquants autour. Le roi gagne en atteignant un coin.
const BD_O = 115, BD_S = 110;
function bdStart() {
  const b = Array(49).fill('');
  b[24] = 'K'; for (const i of [17, 23, 25, 31]) b[i] = 'D';
  for (const i of [3, 10, 21, 22, 26, 27, 38, 45]) b[i] = 'A';
  return b;
}
const bdCorner = (i) => i === 0 || i === 6 || i === 42 || i === 48;
const bdRestricted = (i) => bdCorner(i) || i === 24;
function bdMoves(b, side) { // side 'A' attaquants, 'D' défenseurs (avec le roi)
  const out = [];
  for (let i = 0; i < 49; i++) {
    const p = b[i]; if (!p || (side === 'A' ? p !== 'A' : p === 'A')) continue;
    const r = Math.floor(i / 7), c0 = i % 7;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let rr2 = r + dr, cc = c0 + dc;
      while (rr2 >= 0 && rr2 < 7 && cc >= 0 && cc < 7) {
        const j = rr2 * 7 + cc; if (b[j]) break;
        if (!bdRestricted(j) || p === 'K') out.push([i, j]);
        else if (j === 24) { rr2 += dr; cc += dc; continue; } // on peut traverser le trône vide
        if (bdCorner(j) && p !== 'K') break;
        rr2 += dr; cc += dc;
      }
    }
  }
  return out;
}
function bdApply(b, [f, t]) {
  const n = b.slice(), p = n[f]; n[t] = p; n[f] = ''; let caps = 0;
  const r = Math.floor(t / 7), c0 = t % 7, foe = (q) => q && (p === 'A' ? q !== 'A' : q === 'A');
  const hostile = (j) => { const q = n[j]; if (q) return p === 'A' ? q === 'A' : q !== 'A'; return bdCorner(j) || (j === 24 && !n[24]); };
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const r1 = r + dr, c1 = c0 + dc, r2 = r + 2 * dr, c2 = c0 + 2 * dc;
    if (r2 < 0 || r2 > 6 || c2 < 0 || c2 > 6) continue;
    const j1 = r1 * 7 + c1, j2 = r2 * 7 + c2;
    if (!foe(n[j1])) continue;
    if (n[j1] === 'K') { // le roi sur ou à côté du trône : il faut l'entourer des 4 côtés
      const near = j1 === 24 || [17, 23, 25, 31].includes(j1);
      if (near) { const R = Math.floor(j1 / 7), C = j1 % 7; if ([[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, b2]) => { const k = (R + a) * 7 + C + b2; return n[k] === 'A' || k === 24; })) { n[j1] = 'X'; caps++; } }
      else if (hostile(j2)) { n[j1] = 'X'; caps++; }
      continue;
    }
    if (hostile(j2)) { n[j1] = ''; caps++; }
  }
  return { b: n, caps };
}
function bdWinner(b) { if (b.includes('X')) return 'A'; const k = b.indexOf('K'); if (k >= 0 && bdCorner(k)) return 'D'; return ''; }
function bdEval(b) { // positif = bon pour les défenseurs
  const k = b.indexOf('K'); if (k < 0 || b.includes('X')) return -1e5; if (bdCorner(k)) return 1e5;
  const r = Math.floor(k / 7), c0 = k % 7, dCorner = Math.min(r + c0, r + 6 - c0, 6 - r + c0, 12 - r - c0);
  let s = -dCorner * 25 + b.filter((q) => q === 'D').length * 60 - b.filter((q) => q === 'A').length * 45;
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const j = (r + dr) * 7 + c0 + dc; if (r + dr >= 0 && r + dr < 7 && c0 + dc >= 0 && c0 + dc < 7 && b[j] === 'A') s -= 35; }
  const mob = bdMoves(b, 'D').filter(([f]) => f === k); for (const [, t] of mob) if (bdCorner(t)) s += 400;
  return s;
}
function bdSearch(b, side, depth, alpha, beta) {
  const w = bdWinner(b); if (w) return (w === 'D' ? 1e5 : -1e5) * (side === 'D' ? 1 : -1);
  if (depth <= 0) return bdEval(b) * (side === 'D' ? 1 : -1);
  const ms = bdMoves(b, side); if (!ms.length) return -1e5;
  let best = -Infinity;
  for (const m of ms) { const v = -bdSearch(bdApply(b, m).b, side === 'A' ? 'D' : 'A', depth - 1, -beta, -alpha); if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break; }
  return best;
}
defGame({
  id: 'brandubh', name: 'Échecs celtiques', icon: '👑', cat: 'plateau', min: 2, max: 2, target: 1, input: 'tap', vcenter: true, noCorners: true,
  init(st) { st.H = stretchH(40, 1.8); },
  grad: ['#4f8a5b', '#1f3b2a'],
  tag: 'Brandubh : le roi doit s’échapper',
  how: 'Jeu celte (Brandubh). Un joueur défend le roi 👑 avec 4 gardes, l’autre l’assiège avec 8 attaquants. Toutes les pièces glissent en ligne droite comme une tour. On capture une pièce en la prenant en sandwich entre deux des siennes (les coins et le trône vide comptent comme alliés). Le roi gagne en atteignant un coin ; les attaquants gagnent en l’encerclant (des 4 côtés s’il est sur ou près du trône).',
  round(st) { st.b = bdStart(); st.side = 'A'; st.sel = -1; st.last = null; st._bt = 1; st.msg = ''; st.rep = 0; },
  role(st, s) { return (s === 0) === (st.round % 2 === 0) ? 'A' : 'D'; },
  mover(st) { return st.players.find((p) => this.role(st, p.seat) === st.side); },
  apply(st, m) {
    const r = bdApply(st.b, m); st.b = r.b; st.last = m; st.sel = -1; fx(r.caps ? 'pop' : 'tap');
    const w = bdWinner(st.b);
    if (w) { const p = st.players.find((q) => this.role(st, q.seat) === w); win(st, [p.seat], w === 'D' ? 'Le roi s’échappe ! ' + pname(st, p.seat) + ' gagne' : 'Le roi est pris ! ' + pname(st, p.seat) + ' gagne', 3); return; }
    st.side = st.side === 'A' ? 'D' : 'A';
    if (!bdMoves(st.b, st.side).length) { const p = st.players.find((q) => this.role(st, q.seat) !== st.side); win(st, [p.seat], 'Plus aucun coup : ' + pname(st, p.seat) + ' gagne', 3); return; }
    if (++st.rep > 160) win(st, [], 'Partie nulle', 3);
  },
  update(st, dt, pr, held, taps) {
    if (!st.b || st.phase !== 'play') return;
    const cur = this.mover(st);
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const ms = bdMoves(st.b, st.side), depth = [0, 1, 2, 2][cur.bot], noise = [0, 160, 40, 5][cur.bot];
      let best = ms[0], bv = -Infinity;
      for (const m of ms) { const v = -bdSearch(bdApply(st.b, m).b, st.side === 'A' ? 'D' : 'A', depth, -Infinity, Infinity) + rnd(-noise, noise); if (v > bv) { bv = v; best = m; } }
      this.apply(st, best); st._bt = rnd(0.5, 0.9); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      const c0 = Math.floor((t.x - BD_O) / BD_S), r = Math.floor((t.y - BD_O) / BD_S); if (c0 < 0 || r < 0 || c0 > 6 || r > 6) continue;
      const i = r * 7 + c0, ms = bdMoves(st.b, st.side);
      if (st.sel >= 0) { const m = ms.find(([f, tt]) => f === st.sel && tt === i); if (m) { this.apply(st, m); return; } }
      st.sel = ms.some(([f]) => f === i) ? i : -1; if (st.sel >= 0) fx('flip');
    }
  },
  draw(c, st) {
    c.fillStyle = '#14281b'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0)); bgGrad(c, '#2c5a38', '#14281b');
    c.fillStyle = '#c9a86a'; rr(c, BD_O - 20, BD_O - 20, 7 * BD_S + 40, 7 * BD_S + 40, 24); c.fill();
    if (!st.b) return;
    bandPanels(c, st, (p) => this.role(st, p.seat) === 'D' ? '👑 Défend le roi' : '⚔️ Attaque', { active: st.phase === 'play' && this.mover(st) ? this.mover(st).seat : -1 });
    const cur = this.mover(st), ms = st.sel >= 0 ? bdMoves(st.b, st.side).filter(([f]) => f === st.sel).map(([, t]) => t) : [];
    for (let i = 0; i < 49; i++) {
      const x = BD_O + (i % 7) * BD_S, y = BD_O + Math.floor(i / 7) * BD_S;
      c.fillStyle = bdCorner(i) ? '#7a5a2e' : i === 24 ? '#8a6a3a' : (i % 2 ? '#e8d3a4' : '#dcc28c'); c.fillRect(x + 2, y + 2, BD_S - 4, BD_S - 4);
      if (bdCorner(i)) emoji(c, '🏰', x + BD_S / 2, y + BD_S / 2, 56, 0);
      if (st.last && st.last.includes(i)) { c.fillStyle = 'rgba(255,216,74,.35)'; c.fillRect(x + 2, y + 2, BD_S - 4, BD_S - 4); }
      if (i === st.sel) { c.fillStyle = 'rgba(80,200,255,.45)'; c.fillRect(x + 2, y + 2, BD_S - 4, BD_S - 4); }
      if (ms.includes(i)) { c.fillStyle = 'rgba(20,40,20,.4)'; c.beginPath(); c.arc(x + BD_S / 2, y + BD_S / 2, 15, 0, TAU); c.fill(); }
      const p = st.b[i]; if (!p) continue;
      const cx = x + BD_S / 2, cy = y + BD_S / 2;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx + 3, cy + 30, 34, 12, 0, 0, TAU); c.fill();
      c.fillStyle = p === 'A' ? '#2b2f3a' : '#f4f0e6'; c.beginPath(); c.arc(cx, cy, 38, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = p === 'A' ? '#8a90a0' : '#8a7a5a'; c.stroke();
      if (p === 'K' || p === 'X') emoji(c, p === 'X' ? '💀' : '👑', cx, cy, 46, 0); else if (p === 'D') emoji(c, '🛡️', cx, cy, 36, 0); else emoji(c, '⚔️', cx, cy, 36, 0);
    }
    if (st.phase === 'play' && cur) say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.side === 'A' ? ' (attaquants ⚔️)' : ' (roi 👑)') + (cur.bot ? ' réfléchit…' : ', à toi !'), 455, 30, SEATS[cur.seat].c, { single: true });
  },
});
