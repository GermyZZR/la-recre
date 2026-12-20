'use strict';
/* ===== MAHJONG (solitaire et chacun son tour) ===== */
// types : 0-8 ronds, 9-17 bambous, 18-26 caractères, 27-30 vents, 31-33 dragons, 34 fleurs (toutes s'associent), 35 saisons
const MJ_W = 118, MJ_H = 146, MJ_DX = -12, MJ_DY = -16;
const MJ_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'], MJ_WIND = ['東', '南', '西', '北'], MJ_FL = ['🌸', '🌺', '🌼', '🌻'], MJ_SE = ['🌱', '☀️', '🍂', '❄️'];
const MJ_PTS = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1.2], [0, -1.2], [1, -1.2], [-1, 0.4], [1, 0.4], [-1, 1.4], [1, 1.4]], 8: [[-1, -1.3], [1, -1.3], [-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45], [-1, 1.3], [1, 1.3]], 9: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] };
function mjLayout() {
  const T = [];
  const add = (cols, rows, z, ox, oy) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) T.push({ x: ox + c * 2, y: oy + r * 2, z }); };
  add(10, 6, 0, 0, 0); add(8, 4, 1, 2, 2); add(6, 2, 2, 4, 4); add(2, 1, 3, 8, 5);
  return T;
}
const mjCovers = (a, b) => a.z === b.z + 1 && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
function mjFree(tiles, t) {
  if (t.gone) return false;
  let L = false, R = false;
  for (const o of tiles) { if (o.gone || o === t) continue; if (mjCovers(o, t)) return false; if (o.z === t.z && Math.abs(o.y - t.y) < 2) { if (o.x === t.x - 2) L = true; if (o.x === t.x + 2) R = true; } }
  return !(L && R);
}
const mjMatch = (a, b) => a.k === b.k || (a.k >= 34 && b.k >= 34 && Math.floor(a.k / 34) === Math.floor(b.k / 34) && a.k === b.k) || (a.k === 34 && b.k === 34) || (a.k === 35 && b.k === 35);
function mjDeal() { // distribution toujours résoluble : on retire des paires libres au hasard en attribuant les types
  for (let tries = 0; tries < 60; tries++) {
    const tiles = mjLayout().map((p, i) => Object.assign({ i, k: -1, v: 0, gone: false }, p));
    const kinds = []; let n = tiles.length / 2; let k = 0;
    while (kinds.length < n) { kinds.push(k % 36); k++; }
    shuffle(kinds);
    let ok = true;
    for (const kd of kinds) {
      const free = tiles.filter((t) => mjFree(tiles, t));
      if (free.length < 2) { ok = false; break; }
      shuffle(free); const a = free[0]; a.gone = true; const free2 = tiles.filter((t) => mjFree(tiles, t)); if (!free2.length) { ok = false; break; } const b = pick(free2); b.gone = true;
      const va = kd >= 34 ? ri(0, 3) : 0, vb = kd >= 34 ? ri(0, 3) : 0;
      a.k = kd; b.k = kd; a.v = va; b.v = vb;
    }
    if (ok) { tiles.forEach((t) => (t.gone = false)); return tiles; }
  }
  return mjLayout().map((p, i) => Object.assign({ i, k: i % 36, v: 0, gone: false }, p));
}
function mjPos(t) { return [740 - (10 * MJ_W) / 2 + (t.x / 2) * MJ_W + t.z * MJ_DX, 100 + (t.y / 2) * MJ_H + t.z * MJ_DY]; }
function mjPairs(tiles) { const f = tiles.filter((t) => mjFree(tiles, t)); for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (f[i].k === f[j].k) return [f[i], f[j]]; return null; }
function mjFace(c, t, x, y, w, h) {
  const k = t.k, cx = x + w / 2, cy = y + h / 2;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (k < 9) { const n = k + 1, s = n > 6 ? 0.22 : 0.26; for (const [dx, dy] of MJ_PTS[n]) { const px = cx + dx * w * 0.27, py = cy + dy * h * 0.27; c.fillStyle = ['#1f6fb5', '#d62d3a', '#1f8a4c'][(dx + dy + 3) % 3 | 0]; c.beginPath(); c.arc(px, py, w * s * 0.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, w * s * 0.2, 0, TAU); c.fill(); } }
  else if (k < 18) { const n = k - 8; for (const [dx, dy] of MJ_PTS[n]) { const px = cx + dx * w * 0.27, py = cy + dy * h * 0.27; c.fillStyle = n === 1 ? '#d62d3a' : '#1f8a4c'; rr(c, px - w * 0.06, py - h * 0.12, w * 0.12, h * 0.24, w * 0.05); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(px - w * 0.06, py - 1, w * 0.12, 3); } }
  else if (k < 27) { c.fillStyle = '#1b1b2a'; c.font = `900 ${w * 0.42}px ${FONT}`; c.fillText(MJ_CN[k - 18], cx, cy - h * 0.16); c.fillStyle = '#c81e1e'; c.font = `900 ${w * 0.4}px ${FONT}`; c.fillText('萬', cx, cy + h * 0.2); }
  else if (k < 31) { c.fillStyle = '#1b1b2a'; c.font = `900 ${w * 0.62}px ${FONT}`; c.fillText(MJ_WIND[k - 27], cx, cy); }
  else if (k === 31) { c.fillStyle = '#c81e1e'; c.font = `900 ${w * 0.66}px ${FONT}`; c.fillText('中', cx, cy); }
  else if (k === 32) { c.fillStyle = '#1f8a4c'; c.font = `900 ${w * 0.66}px ${FONT}`; c.fillText('發', cx, cy); }
  else if (k === 33) { c.strokeStyle = '#1f6fb5'; c.lineWidth = w * 0.07; rr(c, x + w * 0.2, y + h * 0.18, w * 0.6, h * 0.64, 6); c.stroke(); }
  else { c.font = `${w * 0.6}px ${FONT}`; c.fillText((k === 34 ? MJ_FL : MJ_SE)[t.v], cx, cy); }
}
function mjDraw(c, st, sel, hint) {
  const tiles = st.tiles.slice().filter((t) => !t.gone).sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x);
  for (const t of tiles) {
    const [x, y] = mjPos(t), free = mjFree(st.tiles, t), isSel = sel && sel.includes(t.i), isH = hint && hint.includes(t.i);
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, x + 6, y + 8, MJ_W - 4, MJ_H - 4, 12); c.fill();
    c.fillStyle = '#b8a070'; rr(c, x + 4, y + 6, MJ_W - 4, MJ_H - 4, 12); c.fill(); c.fillStyle = '#d8c49a'; rr(c, x + 2, y + 3, MJ_W - 4, MJ_H - 4, 12); c.fill();
    const g = c.createLinearGradient(x, y, x, y + MJ_H); g.addColorStop(0, isSel ? '#fff3a8' : '#fffdf5'); g.addColorStop(1, isSel ? '#ffd84a' : free ? '#efe6d2' : '#d9cfba');
    c.fillStyle = g; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.fill();
    c.save(); if (!free) c.globalAlpha = 0.65; mjFace(c, t, x, y, MJ_W - 4, MJ_H - 4); c.restore();
    if (!free) { c.fillStyle = 'rgba(40,30,10,.22)'; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.fill(); }
    else { c.strokeStyle = 'rgba(120,80,20,.35)'; c.lineWidth = 2; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.stroke(); }
    if (isH) { c.strokeStyle = '#3fd68a'; c.lineWidth = 6; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.stroke(); }
  }
}
function mjTapTile(st, t) {
  const tiles = st.tiles.filter((q) => !q.gone).sort((a, b) => b.z - a.z);
  for (const q of tiles) { const [x, y] = mjPos(q); if (t.x >= x && t.x <= x + MJ_W - 4 && t.y >= y && t.y <= y + MJ_H - 4) return q; }
  return null;
}
function mjShuffle(st) { const rest = st.tiles.filter((t) => !t.gone), ks = shuffle(rest.map((t) => [t.k, t.v])); rest.forEach((t, i) => { t.k = ks[i][0]; t.v = ks[i][1]; }); fx('deal'); }
defGame({
  id: 'mahjong', name: 'Mahjong', icon: '🀄', cat: 'strategie', min: 1, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', orient: 'landscape', fit: 'center', board: [1600, 1000], layout: 'full',
  grad: ['#c0392b', '#1b5e3a'],
  tag: 'Solitaire ou chacun son tour',
  how: 'Retire les tuiles par paires identiques (toutes les fleurs vont ensemble, toutes les saisons aussi). Une tuile n’est libre que si rien n’est posé dessus et qu’un de ses côtés gauche ou droit est dégagé. Seul : vide le plateau. À plusieurs : chacun son tour, une paire trouvée rapporte 1 point et on rejoue ; une erreur ou 15 secondes sans rien trouver, et la main passe.',
  round(st) { st.tiles = mjDeal(); st.sel = []; st.hint = null; st.t = 0; st.turn = 0; st.tt = 15; st.msg = ''; st.nh = 0; st.players.forEach((p) => (p._bt = rnd(1.5, 3))); },
  next(st) { st.turn = (st.turn + 1) % st.players.length; st.tt = 15; st.sel = []; st.hint = null; st.players[st.turn]._bt = rnd([0, 3, 2.2, 1.5][st.players[st.turn].bot] || 2, ([0, 5, 3.5, 2.4][st.players[st.turn].bot] || 3)); },
  take(st, a, b) {
    a.gone = b.gone = true; st.sel = []; st.hint = null; fx('tile'); fx('pop');
    const p = st.players[st.turn]; p.score++; st.tt = 15; st.last = [a.i, b.i];
    if (st.tiles.every((t) => t.gone)) {
      const solo = st.players.length === 1, best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat);
      st.over = true; win(st, ws, solo ? 'Plateau vidé en ' + Math.round(st.t) + ' s !' : ws.map((s) => pname(st, s)).join(' & ') + ' : ' + best + ' paires !', 3, false); fx('big'); return;
    }
    if (!mjPairs(st.tiles)) { // bloqué : plus aucune paire libre, la partie s'arrête
      const solo = st.players.length === 1, left = st.tiles.filter((t) => !t.gone).length;
      const best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat);
      st.over = true; st.stuck = true; fx('bad');
      win(st, solo ? [] : ws, solo ? 'Bloqué ! Plus aucune paire libre · ' + left + ' tuiles restantes' : 'Plus aucune paire libre : ' + ws.map((q) => pname(st, q)).join(' & ') + ' gagne' + (ws.length > 1 ? 'nt' : '') + ' avec ' + best + ' paire' + (best > 1 ? 's' : ''), 3.5, false);
    }
  },
  update(st, dt, pr, held, taps) {
    st.t += dt; st.mt = Math.max(0, (st.mt || 0) - dt);
    const solo = st.players.length === 1, cur = st.players[st.turn];
    if (!solo) { st.tt -= dt; if (st.tt <= 0) { st.msg = cur.name + ' passe la main'; st.mt = 1.2; fx('bad'); this.next(st); return; } }
    if (cur.bot) {
      cur._bt -= dt; if (cur._bt > 0) return;
      const pr2 = mjPairs(st.tiles);
      if (!pr2 || Math.random() < [0, 0.18, 0.08, 0.02][cur.bot]) { st.msg = cur.name + ' ne trouve pas'; st.mt = 1.2; this.next(st); return; }
      this.take(st, pr2[0], pr2[1]); cur._bt = rnd([0, 2.5, 1.8, 1.1][cur.bot], [0, 4.5, 3, 2][cur.bot]); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (t.x > 1380 && t.y > 440 && t.y < 560) { if (solo) { st.hint = (mjPairs(st.tiles) || []).map((q) => q.i); st.nh++; fx('tap'); } else { mjShuffle(st); } continue; }
      const q = mjTapTile(st, t); if (!q) continue;
      if (!mjFree(st.tiles, q)) { fx('bad'); continue; }
      if (st.sel.includes(q.i)) { st.sel = []; fx('tap'); continue; }
      if (!st.sel.length) { st.sel = [q.i]; fx('tile'); continue; }
      const a = st.tiles[st.sel[0]];
      if (a.k === q.k) this.take(st, a, q);
      else { fx('bad'); st.sel = []; if (!solo) { st.msg = 'Raté ! ' + cur.name + ' passe la main'; st.mt = 1.2; this.next(st); return; } else st.sel = [q.i]; }
    }
  },
  draw(c, st) {
    const g = c.createRadialGradient(800, 480, 80, 800, 500, 1000); g.addColorStop(0, '#2b6e4f'); g.addColorStop(1, '#10301f'); c.fillStyle = g; fitFill(c, 1000);
    if (!st.tiles) return;
    mjDraw(c, st, st.sel, st.hint);
    const solo = st.players.length === 1, cur = st.players[st.turn], left = st.tiles.filter((t) => !t.gone).length;
    if (solo) say(c, '⏱ ' + Math.round(st.t) + ' s · ' + left + ' tuiles' + (st.nh ? ' · ' + st.nh + ' indice' + (st.nh > 1 ? 's' : '') : ''), -470, 32, '#fff', { single: true, noStroke: true });
    else say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !  ⏱ ' + Math.max(0, Math.ceil(st.tt)) + '   ·   ' + st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.score).join('  '), -470, 32, SEATS[cur.seat].c, { single: true });
    cBtn(c, { x: 1380, y: 450, w: 200, h: 100, label: solo ? '💡 Indice' : '🔀 Mélanger', fs: 26 });
    if (st.mt > 0 && st.msg) say(c, st.msg, 0, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});
