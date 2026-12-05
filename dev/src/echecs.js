'use strict';
/* ===== ÉCHECS (règles complètes, robot à 3 niveaux) =====
   Plateau : 64 cases, index = rangée * 8 + colonne, rangée 0 en haut (côté noirs).
   Pièces : majuscules = blancs (joueur 1, en bas), minuscules = noirs. */
const CH_O = 100, CH_S = 100;
const CH_V = { p: 100, n: 320, b: 335, r: 500, q: 920, k: 0 };
const CH_GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const CH_N = [-17, -15, -10, -6, 6, 10, 15, 17], CH_K = [-9, -8, -7, -1, 1, 7, 8, 9];
const chW = (p) => !!p && p === p.toUpperCase();
const chOn = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

function chStart() {
  const back = 'rnbqkbnr'.split('');
  const b = new Array(64).fill('');
  for (let c = 0; c < 8; c++) { b[c] = back[c]; b[8 + c] = 'p'; b[48 + c] = 'P'; b[56 + c] = back[c].toUpperCase(); }
  return { b, w: true, cs: 'KQkq', ep: -1, half: 0 };
}
// la case sq est-elle attaquée par le camp byW ?
function chAttacked(b, sq, byW) {
  const r = sq >> 3, c = sq & 7;
  const pr = byW ? r + 1 : r - 1;
  for (const dc of [-1, 1]) if (chOn(pr, c + dc) && b[pr * 8 + c + dc] === (byW ? 'P' : 'p')) return true;
  for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) if (chOn(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === (byW ? 'N' : 'n')) return true;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && chOn(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === (byW ? 'K' : 'k')) return true;
  const ray = (dirs, set) => {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (chOn(rr, cc)) { const p = b[rr * 8 + cc]; if (p) { if (chW(p) === byW && set.includes(p.toLowerCase())) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  };
  return ray([[-1, 0], [1, 0], [0, -1], [0, 1]], 'rq') || ray([[-1, -1], [-1, 1], [1, -1], [1, 1]], 'bq');
}
function chKing(b, w) { return b.indexOf(w ? 'K' : 'k'); }
function chInCheck(pos) { const k = chKing(pos.b, pos.w); return k >= 0 && chAttacked(pos.b, k, !pos.w); }
function chPseudo(pos) {
  const b = pos.b, w = pos.w, out = [];
  const add = (f, t, x) => out.push(Object.assign({ f, t }, x || {}));
  for (let f = 0; f < 64; f++) {
    const p = b[f]; if (!p || chW(p) !== w) continue;
    const t = p.toLowerCase(), r = f >> 3, c = f & 7;
    if (t === 'p') {
      const d = w ? -1 : 1, start = w ? 6 : 1, last = w ? 0 : 7;
      const push = (to, x) => { if ((to >> 3) === last) for (const pr of ['q', 'r', 'b', 'n']) add(f, to, Object.assign({ pr }, x)); else add(f, to, x); };
      if (chOn(r + d, c) && !b[(r + d) * 8 + c]) {
        push((r + d) * 8 + c);
        if (r === start && !b[(r + 2 * d) * 8 + c]) add(f, (r + 2 * d) * 8 + c, { dbl: 1 });
      }
      for (const dc of [-1, 1]) {
        if (!chOn(r + d, c + dc)) continue; const to = (r + d) * 8 + c + dc, q = b[to];
        if (q && chW(q) !== w) push(to);
        else if (to === pos.ep) add(f, to, { ep: 1 });
      }
    } else if (t === 'n' || t === 'k') {
      const steps = t === 'n' ? [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]] : [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
      for (const [dr, dc] of steps) { if (!chOn(r + dr, c + dc)) continue; const to = (r + dr) * 8 + c + dc, q = b[to]; if (!q || chW(q) !== w) add(f, to); }
      if (t === 'k') { // roque
        const home = w ? 60 : 4, K = w ? 'K' : 'k', Q = w ? 'Q' : 'q';
        if (f === home && !chAttacked(b, home, !w)) {
          if (pos.cs.includes(K) && !b[home + 1] && !b[home + 2] && b[home + 3] === (w ? 'R' : 'r') && !chAttacked(b, home + 1, !w) && !chAttacked(b, home + 2, !w)) add(f, home + 2, { cs: K });
          if (pos.cs.includes(Q) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (w ? 'R' : 'r') && !chAttacked(b, home - 1, !w) && !chAttacked(b, home - 2, !w)) add(f, home - 2, { cs: Q });
        }
      }
    } else {
      const dirs = t === 'r' ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : t === 'b' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (chOn(rr, cc)) { const to = rr * 8 + cc, q = b[to]; if (q) { if (chW(q) !== w) add(f, to); break; } add(f, to); rr += dr; cc += dc; }
      }
    }
  }
  return out;
}
function chMake(pos, m) {
  const b = pos.b.slice(), w = pos.w, p = b[m.f], cap = b[m.t];
  b[m.t] = m.pr ? (w ? m.pr.toUpperCase() : m.pr) : p; b[m.f] = '';
  let capV = cap ? cap.toLowerCase() : '';
  if (m.ep) { b[m.t + (w ? 8 : -8)] = ''; capV = 'p'; }
  if (m.cs === 'K') { b[63] = ''; b[61] = 'R'; } else if (m.cs === 'Q') { b[56] = ''; b[59] = 'R'; }
  else if (m.cs === 'k') { b[7] = ''; b[5] = 'r'; } else if (m.cs === 'q') { b[0] = ''; b[3] = 'r'; }
  let cs = pos.cs;
  const drop = (s) => { cs = cs.replace(s, ''); };
  if (p === 'K') { drop('K'); drop('Q'); } if (p === 'k') { drop('k'); drop('q'); }
  for (const sq of [m.f, m.t]) { if (sq === 63) drop('K'); if (sq === 56) drop('Q'); if (sq === 7) drop('k'); if (sq === 0) drop('q'); }
  return { b, w: !w, cs, ep: m.dbl ? (m.f + m.t) / 2 : -1, half: p.toLowerCase() === 'p' || capV ? 0 : pos.half + 1, cap: capV };
}
function chLegal(pos) {
  return chPseudo(pos).filter((m) => { const n = chMake(pos, m), k = chKing(n.b, pos.w); return !chAttacked(n.b, k, !pos.w); });
}
function chKey(pos) { return pos.b.map((p) => p || '.').join('') + (pos.w ? 'w' : 'b') + pos.cs + pos.ep; }
function chInsufficient(b) {
  const rest = b.filter((p) => p && p.toLowerCase() !== 'k');
  return !rest.length || (rest.length === 1 && 'nb'.includes(rest[0].toLowerCase()));
}
// évaluation (positive = avantage aux blancs)
function chEval(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const t = p.toLowerCase(), w = chW(p), r = i >> 3, c = i & 7;
    let v = CH_V[t];
    const center = 7 - Math.abs(3.5 - r) - Math.abs(3.5 - c);
    if (t === 'n' || t === 'b') v += center * 5;
    else if (t === 'p') v += (w ? 6 - r : r - 1) * 9 + (c >= 2 && c <= 5 ? 6 : 0);
    else if (t === 'q') v += center * 2;
    else if (t === 'k') v += (w ? (r === 7 ? 12 : -10) : (r === 0 ? 12 : -10)) + (c === 4 || c === 3 ? -8 : 6);
    s += w ? v : -v;
  }
  return s;
}
function chSearch(pos, depth, alpha, beta, ply, budget) {
  budget.n++;
  const L = chLegal(pos);
  if (!L.length) return chInCheck(pos) ? -100000 + ply : 0;
  if (depth <= 0 || budget.n > budget.max) return (pos.w ? 1 : -1) * chEval(pos.b);
  L.sort((a, b) => (CH_V[(pos.b[b.t] || '').toLowerCase()] || 0) - (CH_V[(pos.b[a.t] || '').toLowerCase()] || 0) + (b.pr ? 800 : 0) - (a.pr ? 800 : 0));
  let best = -Infinity;
  for (const m of L) {
    const v = -chSearch(chMake(pos, m), depth - 1, -beta, -alpha, ply + 1, budget);
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
function chBotMove(pos, lv) {
  const L = chLegal(pos); if (!L.length) return null;
  const depth = [0, 1, 2, 3][lv], noise = [0, 140, 40, 8][lv], budget = { n: 0, max: [0, 4000, 30000, 120000][lv] };
  let best = null, bv = -Infinity;
  for (const m of L) {
    const v = -chSearch(chMake(pos, m), depth - 1, -Infinity, Infinity, 1, budget) + rnd(-noise, noise) + (m.pr && m.pr !== 'q' ? -300 : 0);
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}
const chName = (t) => ({ q: 'Dame', r: 'Tour', b: 'Fou', n: 'Cavalier' }[t]);

defGame({
  id: 'echecs', name: 'Échecs', icon: '♟️', cat: 'strategie', min: 2, max: 2, target: 1, input: 'tap', vcenter: true, noCorners: true,
  init(st) { st.H = stretchH(40, 1.8); },
  grad: ['#5b6b7a', '#1c2430'],
  tag: 'Le roi des jeux',
  how: 'Les blancs commencent. Touche une de tes pièces : ses coups possibles s’allument, touche la case d’arrivée. Toutes les règles y sont : roque, prise en passant, promotion (tu choisis la pièce), échec et mat, pat et nulles. Le robot réfléchit plus ou moins selon son niveau.',
  round(st) {
    const p = chStart(); st.b = p.b; st.w = true; st.cs = p.cs; st.ep = -1; st.half = 0;
    st.sel = -1; st.last = null; st.promo = null; st._bt = 1; st.caps = [[], []]; st._rep = {}; st.check = false; st.msg = '';
  },
  pos(st) { return { b: st.b, w: st.w, cs: st.cs, ep: st.ep, half: st.half }; },
  mover(st) { return st.players[st.w ? 0 : 1]; },
  apply(st, m) {
    const before = this.pos(st), n = chMake(before, m), side = st.w ? 0 : 1;
    if (n.cap) st.caps[side].push(n.cap);
    st.b = n.b; st.w = n.w; st.cs = n.cs; st.ep = n.ep; st.half = n.half; st.last = [m.f, m.t]; st.sel = -1; st.promo = null;
    const k = chKey(n); st._rep[k] = (st._rep[k] || 0) + 1;
    const L = chLegal(n); st.check = chInCheck(n);
    fx(n.cap ? 'pop' : m.cs ? 'flip' : 'tap');
    st.msg = m.cs ? 'Roque !' : m.ep ? 'Prise en passant !' : m.pr ? 'Promotion : ' + chName(m.pr) : '';
    if (!L.length) {
      if (st.check) { const wnr = st.players[side]; win(st, [wnr.seat], 'Échec et mat ! ' + pname(st, wnr.seat) + ' gagne', 3); fx('big'); }
      else { win(st, [], 'Pat : partie nulle', 3); }
      return;
    }
    if (st.half >= 100) return win(st, [], 'Nulle : 50 coups sans prise ni pion', 3);
    if (st._rep[k] >= 3) return win(st, [], 'Nulle par répétition', 3);
    if (chInsufficient(st.b)) return win(st, [], 'Nulle : plus assez de pièces pour mater', 3);
    if (st.check) { st.msg = 'Échec !'; fx('bad'); }
  },
  update(st, dt, pr, held, taps) {
    if (!st.b || st.phase !== 'play') return;
    const cur = this.mover(st);
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { const m = chBotMove(this.pos(st), cur.bot); if (m) this.apply(st, m); st._bt = rnd(0.5, 0.9); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (st.promo) { // choix de la pièce de promotion
        const i = CH_PROMO.findIndex((q, j) => Math.abs(t.x - (500 + (j - 1.5) * 170)) < 80 && Math.abs(t.y - 500) < 80);
        if (i >= 0) { const m = chLegal(this.pos(st)).find((q) => q.f === st.promo.f && q.t === st.promo.t && q.pr === CH_PROMO[i]); if (m) this.apply(st, m); }
        else st.promo = null;
        return;
      }
      const c = Math.floor((t.x - CH_O) / CH_S), r = Math.floor((t.y - CH_O) / CH_S); if (c < 0 || r < 0 || c > 7 || r > 7) continue;
      const i = r * 8 + c, L = chLegal(this.pos(st));
      if (st.sel >= 0) {
        const ms = L.filter((q) => q.f === st.sel && q.t === i);
        if (ms.length > 1) { st.promo = { f: st.sel, t: i }; fx('flip'); return; }
        if (ms.length === 1) { this.apply(st, ms[0]); return; }
      }
      if (L.some((q) => q.f === i)) { st.sel = i; fx('flip'); } else st.sel = -1;
    }
  },
  draw(c, st) {
    c.fillStyle = '#1c2430'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    if (!st.b) return;
    bandPanels(c, st, (p) => p.seat === 0 ? '♔ Blancs' : '♚ Noirs', { active: st.phase === 'play' ? this.mover(st).seat : -1 });
    const pos = this.pos(st), cur = this.mover(st), mine = st.phase === 'play' && !cur.bot;
    const L = mine ? chLegal(pos) : [], king = st.check ? chKing(st.b, st.w) : -1;
    { const fr = c.createLinearGradient(0, CH_O - 40, 0, CH_O + 8 * CH_S + 40); fr.addColorStop(0, '#5c3a1e'); fr.addColorStop(1, '#2e1c0e'); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = fr; rr(c, CH_O - 44, CH_O - 44, 8 * CH_S + 88, 8 * CH_S + 88, 18); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = 'rgba(255,220,160,.35)'; c.lineWidth = 3; rr(c, CH_O - 6, CH_O - 6, 8 * CH_S + 12, 8 * CH_S + 12, 4); c.stroke(); }
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const i = r * 8 + k, x = CH_O + k * CH_S, y = CH_O + r * CH_S;
      { const dk = (r + k) % 2, wg = c.createLinearGradient(x, y, x + CH_S, y + CH_S); wg.addColorStop(0, dk ? '#b07a4a' : '#f3dcb2'); wg.addColorStop(1, dk ? '#93603a' : '#e5c894'); c.fillStyle = wg; c.fillRect(x, y, CH_S, CH_S); c.strokeStyle = dk ? 'rgba(70,35,10,.16)' : 'rgba(150,100,50,.13)'; c.lineWidth = 1.5; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(x + 3, y + (CH_S * q) / 4 + ((k * 7 + q * 5) % 9) - 4); c.bezierCurveTo(x + CH_S * 0.35, y + (CH_S * q) / 4 + 6, x + CH_S * 0.65, y + (CH_S * q) / 4 - 6, x + CH_S - 3, y + (CH_S * q) / 4 + ((r * 5 + q * 3) % 9) - 4); c.stroke(); } }
      if (st.last && st.last.includes(i)) { c.fillStyle = 'rgba(255,216,74,.38)'; c.fillRect(x, y, CH_S, CH_S); }
      if (i === king) { const g = c.createRadialGradient(x + 50, y + 50, 8, x + 50, y + 50, 62); g.addColorStop(0, 'rgba(255,40,40,.9)'); g.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = g; c.fillRect(x, y, CH_S, CH_S); }
      if (i === st.sel) { c.fillStyle = 'rgba(80,200,255,.45)'; c.fillRect(x, y, CH_S, CH_S); }
      if (st.sel >= 0 && L.some((q) => q.f === st.sel && q.t === i)) {
        c.fillStyle = 'rgba(20,30,40,.35)';
        if (st.b[i] || L.some((q) => q.f === st.sel && q.t === i && q.ep)) { c.lineWidth = 8; c.strokeStyle = 'rgba(20,30,40,.4)'; c.beginPath(); c.arc(x + 50, y + 50, 44, 0, TAU); c.stroke(); }
        else { c.beginPath(); c.arc(x + 50, y + 50, 16, 0, TAU); c.fill(); }
      }
    }
    // coordonnées
    c.font = `800 18px ${FONT}`; c.fillStyle = 'rgba(255,225,180,.75)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < 8; k++) { c.fillText('abcdefgh'[k], CH_O + k * CH_S + 50, CH_O + 8 * CH_S + 24); c.fillText(String(8 - k), CH_O - 24, CH_O + k * CH_S + 50); }
    // pièces
    for (let i = 0; i < 64; i++) { const p = st.b[i]; if (p) chPiece(c, p, CH_O + (i & 7) * CH_S + 50, CH_O + (i >> 3) * CH_S + 52, 84); }
    // pièces prises
    for (const side of [0, 1]) {
      const list = st.caps[side].slice().sort((a, b) => CH_V[b] - CH_V[a]), y = side === 0 ? 958 : 42;
      list.forEach((t, j) => chPiece(c, side === 0 ? t : t.toUpperCase(), 130 + j * 34, y, 34));
    }
    // promotion
    if (st.promo && mine) {
      c.fillStyle = 'rgba(8,12,20,.75)'; c.fillRect(0, 0, 1000, 1000);
      CH_PROMO.forEach((t, j) => { const x = 500 + (j - 1.5) * 170; c.fillStyle = '#e9eef2'; rr(c, x - 75, 425, 150, 150, 22); c.fill(); chPiece(c, st.w ? t.toUpperCase() : t, x, 502, 110); });
      say(c, 'Choisis ta pièce', -150, 42, '#fff', { single: true });
    }
    if (st.phase === 'play') {
      if (st.msg) say(c, st.msg, 0, 56, st.msg === 'Échec !' ? '#ff5a5a' : '#ffd84a', { box: 'rgba(0,0,0,.5)', single: true });
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.w ? ' (blancs)' : ' (noirs)') + (cur.bot ? ' réfléchit…' : ', à toi !'), st.w ? 470 : -470, 30, SEATS[cur.seat].c, { single: true });
    }
  },
});
const CH_PROMO = ['q', 'r', 'b', 'n'];
function chPiece(c, p, x, y, size) {
  const w = chW(p);
  c.save(); c.font = `${size}px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const g = CH_GLYPH[p.toLowerCase()] + '︎';
  c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = size * 0.08; c.shadowOffsetY = size * 0.05; c.lineWidth = size * 0.09; c.strokeStyle = w ? '#1b1f27' : '#d9d4c6'; c.strokeText(g, x, y); c.shadowBlur = 0; c.shadowOffsetY = 0;
  const gr = c.createLinearGradient(x, y - size / 2, x, y + size / 2); if (w) { gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e4dcc8'); } else { gr.addColorStop(0, '#4a4f5c'); gr.addColorStop(1, '#101218'); } c.fillStyle = gr; c.fillText(g, x, y);
  c.restore();
}
