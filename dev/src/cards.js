'use strict';
/* ===== Jeux de cartes : outils communs ===== */
const SUITS = ['♠', '♥', '♦', '♣'];
const isRed = (s) => s === 1 || s === 2;
const PORD = [0, 2, 1, 3]; // tour de table (sens horaire en partant de bas-gauche)
function cOrder(st) { return PORD.filter((s) => st.players[s]); }
function cNext(st, s) { const o = cOrder(st); return o[(o.indexOf(s) + 1) % o.length]; }
function cViewSeat(st) {
  if (E.mode !== 'local') return E.mySeat;
  const hum = st.players.filter((p) => !p.bot);
  if (hum.length === 1) return hum[0].seat;
  if (!hum.length) return -1;
  const cur = st.players[st.turn];
  return cur && !cur.bot && st.rv ? st.turn : -1;
}
function cNeedReveal(st) { return E.mode === 'local' && humansLocal(st) > 1; }
function cRel(st, v, s) { const o = cOrder(st), n = o.length; const base = v >= 0 ? v : o.find((x) => !st.players[x].bot) ?? o[0]; const k = (o.indexOf(s) - o.indexOf(base) + n) % n; return n === 4 ? k : n === 3 ? [0, 1, 3][k] : [0, 2][k]; }
const TRICK_POS = [[800, 545], [520, 420], [800, 290], [1080, 420]];
const CARDS_LAND = { orient: 'landscape', board: [1600, 1000], layout: 'full' };
const PIPS = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[0, -1], [0, 0], [0, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1], [1, -1], [0, -0.5], [-1, 0], [1, 0], [-1, 1], [1, 1]], 8: [[-1, -1], [1, -1], [0, -0.5], [-1, 0], [1, 0], [0, 0.5], [-1, 1], [1, 1]], 9: [[-1, -1], [1, -1], [-1, -1 / 3], [1, -1 / 3], [0, 0], [-1, 1 / 3], [1, 1 / 3], [-1, 1], [1, 1]], 10: [[-1, -1], [1, -1], [0, -2 / 3], [-1, -1 / 3], [1, -1 / 3], [-1, 1 / 3], [1, 1 / 3], [0, 2 / 3], [-1, 1], [1, 1]] };
const CARD_SUITS = '♠♥♦♣';
function drawCardGen(c, x, y, w, h, lab, suit, red, o) {
  o = o || {}; lab = String(lab);
  const R = w * 0.1, ink = red ? '#c8202f' : o.gold ? '#7a4f00' : '#16161f', std = CARD_SUITS.includes(suit), n = /^\d+$/.test(lab) ? +lab : lab === 'A' || lab === '1' ? 1 : 0;
  c.save(); if (o.dim) c.globalAlpha = 0.45;
  // carte : ombre portée douce, papier légèrement nacré, liseré
  c.shadowColor = 'rgba(0,0,0,.38)'; c.shadowBlur = w * 0.09; c.shadowOffsetY = w * 0.035;
  const g = c.createLinearGradient(x, y, x + w * 0.4, y + h); g.addColorStop(0, o.gold ? '#fff6d8' : '#ffffff'); g.addColorStop(1, o.gold ? '#f0d48a' : '#f2eee6');
  c.fillStyle = g; rr(c, x, y, w, h, R); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = Math.max(1, w * 0.012); rr(c, x + 0.5, y + 0.5, w - 1, h - 1, R); c.stroke();
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  // index dans les coins (en haut à gauche, et retourné en bas à droite)
  const fi = w * (lab.length > 2 ? 0.17 : 0.22), corner = () => { c.font = `900 ${fi}px ${FONT}`; c.fillText(lab, x + w * 0.15, y + h * 0.1); if (suit) { c.font = `${w * 0.17}px ${FONT}`; c.fillText(suit, x + w * 0.15, y + h * 0.1 + fi * 0.95); } };
  corner(); if (w >= 70) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(Math.PI); c.translate(-(x + w / 2), -(y + h / 2)); corner(); c.restore(); }
  const cx = x + w / 2, cy = y + h / 2;
  if (std && n >= 2 && n <= 10 && w >= 80) { // vraies dispositions de points
    c.font = `${w * 0.17}px ${FONT}`; for (const [a, b] of PIPS[n]) { c.save(); c.translate(cx + a * w * 0.17, cy + b * h * 0.29); if (b > 0.01) c.rotate(Math.PI); c.fillText(suit, 0, 0); c.restore(); }
  } else if (std && n === 1) { c.font = `${w * 0.5}px ${FONT}`; c.fillText(suit, cx, cy + h * 0.02); }
  else if (std && /^(V|D|R|J|Q|K)$/.test(lab)) { // figure : cadre coloré, lettre et symbole
    const fx = x + w * 0.2, fy = y + h * 0.18, fw = w * 0.6, fh = h * 0.64, fg = c.createLinearGradient(fx, fy, fx, fy + fh); fg.addColorStop(0, red ? '#fde3e3' : '#e3e8fd'); fg.addColorStop(1, red ? '#f6c1c4' : '#c5cdf5');
    c.fillStyle = fg; rr(c, fx, fy, fw, fh, w * 0.05); c.fill(); c.strokeStyle = ink; c.lineWidth = Math.max(1.5, w * 0.018); c.stroke();
    c.fillStyle = '#e0b030'; c.beginPath(); const cw = fw * 0.5, ccx = cx, ccy = fy + fh * 0.2; c.moveTo(ccx - cw / 2, ccy + fh * 0.08); for (let k = 0; k <= 4; k++) c.lineTo(ccx - cw / 2 + (cw * k) / 4, ccy - (k % 2 ? 0 : fh * 0.08)); c.lineTo(ccx + cw / 2, ccy + fh * 0.08); c.closePath(); c.fill();
    c.fillStyle = ink; c.font = `900 ${w * 0.34}px ${FONT}`; c.fillText(lab, cx, cy + h * 0.03); c.font = `${w * 0.2}px ${FONT}`; c.fillText(suit, cx, cy + h * 0.24);
  } else { c.font = `900 ${w * (lab.length > 2 ? 0.3 : 0.4)}px ${FONT}`; c.fillText(lab, cx, y + h * 0.42); if (suit) { c.font = `${w * 0.36}px ${FONT}`; c.fillText(suit, cx, y + h * 0.72); } }
  if (o.hi) { c.strokeStyle = '#ffc928'; c.lineWidth = 6; c.shadowColor = '#ffd84a'; c.shadowBlur = 14; rr(c, x, y, w, h, R); c.stroke(); c.shadowBlur = 0; }
  if (o.sel) { c.strokeStyle = '#2fd17f'; c.lineWidth = 8; rr(c, x, y, w, h, R); c.stroke(); }
  c.restore();
}
function drawBackGen(c, x, y, w, h) {
  const R = w * 0.1; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = w * 0.08; c.shadowOffsetY = w * 0.03; c.fillStyle = '#fff'; rr(c, x, y, w, h, R); c.fill(); c.restore();
  c.save(); rr(c, x + w * 0.06, y + w * 0.06, w - w * 0.12, h - w * 0.12, R * 0.6); c.clip();
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#2c4fd6'); g.addColorStop(1, '#1a2b8a'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = Math.max(1, w * 0.012); const s = w * 0.14; for (let k = -h; k < w + h; k += s) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k + h, y + h); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(x + w / 2, y + h / 2 - h * 0.13); c.lineTo(x + w / 2 + w * 0.15, y + h / 2); c.lineTo(x + w / 2, y + h / 2 + h * 0.13); c.lineTo(x + w / 2 - w * 0.15, y + h / 2); c.closePath(); c.fill(); c.fillStyle = '#2c4fd6'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w * 0.05, 0, TAU); c.fill();
  c.restore(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; rr(c, x + 0.5, y + 0.5, w - 1, h - 1, R); c.stroke();
}
function cHandRects(n, maxRow) {
  maxRow = maxRow || 13; const rows = Math.ceil(n / maxRow), out = [], w = 128, h = 178;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / maxRow), inRow = row === rows - 1 ? n - row * maxRow : maxRow, k = i - row * maxRow;
    const gap = Math.min(w + 8, 1540 / inRow), tot = (inRow - 1) * gap + w;
    out.push([800 - tot / 2 + k * gap, 806 - (rows - 1 - row) * 120, w, h]);
  }
  return out;
}
function hitRect(rs, t) { for (let i = rs.length - 1; i >= 0; i--) { const [x, y, w, h] = rs[i]; if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) return i; } return -1; }
function cBtn(c, b) {
  c.save(); c.fillStyle = b.on === false ? 'rgba(255,255,255,.12)' : b.col || '#ffd84a'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.shadowBlur = 0;
  c.fillStyle = b.on === false ? 'rgba(255,255,255,.4)' : b.tc || '#2a1d00'; c.font = `900 ${b.fs || 32}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 2); c.restore();
}
function cBtnHit(bs, t) { return bs.find((b) => b.on !== false && t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h); }
let FELT_PAT = null;
function feltPattern(c) { // grain de feutrine, calculé une fois
  if (FELT_PAT) return FELT_PAT; try { const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d'), im = x.createImageData(96, 96); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 14; } x.putImageData(im, 0, 0); FELT_PAT = c.createPattern(cv, 'repeat'); } catch (e) { FELT_PAT = 'rgba(0,0,0,0)'; } return FELT_PAT;
}
function cTable(c, col) {
  const X = fitX0(), Y = fitY0(), W = fitW(), H = fitH(1000); /* toute la surface visible (écrans plus larges) */
  // bois du rebord
  const wd = c.createLinearGradient(0, Y, 0, Y + H); wd.addColorStop(0, '#5a3418'); wd.addColorStop(0.5, '#7a4a24'); wd.addColorStop(1, '#3e220e'); c.fillStyle = wd; c.fillRect(X, Y, W, H);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let y = Y + 6; y < Y + H; y += 14) { c.beginPath(); c.moveTo(X, y); c.bezierCurveTo(X + W * 0.31, y + 6, X + W * 0.69, y - 6, X + W, y + 3); c.stroke(); }
  // feutrine avec lumière centrale
  c.save(); rr(c, X + 18, Y + 18, W - 36, H - 36, 60); c.clip();
  const g = c.createRadialGradient(800, 450, 80, 800, 500, 1000 + (W - 1600) / 2); g.addColorStop(0, col || '#2a8a57'); g.addColorStop(0.6, col ? col : '#1a6a40'); g.addColorStop(1, '#0a3320'); c.fillStyle = g; c.fillRect(X, Y, W, H);
  c.fillStyle = feltPattern(c); c.fillRect(X, Y, W, H);
  const v = c.createRadialGradient(800, 500, 500, 800, 500, 1000 + (W - 1600) / 2); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = v; c.fillRect(X, Y, W, H);
  c.restore();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 6; rr(c, X + 18, Y + 18, W - 36, H - 36, 60); c.stroke(); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = 2; rr(c, X + 10, Y + 10, W - 20, H - 20, 66); c.stroke();
}
function cChips(c, st, info) { // bandeau des joueurs
  const o = cOrder(st), n = o.length, w = Math.min(300, 1460 / n);
  o.forEach((s, i) => {
    const p = st.players[s], x = 800 - (n * w) / 2 + i * w + 4, act = st.turn === s && st.phase === 'play';
    c.fillStyle = act ? SEATS[s].c : 'rgba(0,0,0,.35)'; rr(c, x, 10, w - 8, 92, 22); c.fill();
    if (info && info.team) { c.fillStyle = info.team(s) ? '#ffd84a' : '#7ad1ff'; c.fillRect(x + 12, 16, w - 32, 6); }
    emoji(c, p.bot ? '🤖' : p.emo, x + 34, 58, 40, 0);
    c.font = `900 24px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(p.name.slice(0, 9), x + 62, 42);
    c.font = `800 21px ${FONT}`; c.fillStyle = act ? '#fff' : '#cfe'; c.fillText(info && info.line ? info.line(s) : '', x + 62, 74);
  });
}
function cPassScreen(c, st) {
  const cur = st.players[st.turn];
  c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, 380, 610, 840, 240, 40); c.fill();
  say(c, 'Passe l’appareil à ' + cur.emo + ' ' + cur.name, 200, 40, SEATS[cur.seat].c, { single: true });
  say(c, 'puis touche l’écran pour voir ton jeu', 260, 30, '#fff', { single: true, noStroke: true });
}
function cShuffle(n) { return shuffle([...Array(n).keys()]); }

/* ---------- moteur de plis commun ---------- */
function tkStart(st, lead) { st.trick = []; st.turn = lead; st.tt = 0; st.rv = false; }
function tkPlay(st, g, seat, idx) {
  const card = st.hands[seat].splice(idx, 1)[0];
  st.trick.push({ s: seat, c: card }); fx('flip');
  if (st.trick.length === cOrder(st).length) { st.tw = g.trickWinner(st); st.tt = 1.1; }
  else { st.turn = cNext(st, seat); st.rv = false; st._bt = rnd(0.6, 1.0); }
}
function tkUpdate(st, g, dt, taps) {
  if (st.tt > 0) { st.tt -= dt; if (st.tt <= 0) { const w = st.tw, tr = st.trick; g.collect(st, w, tr); fx('deal'); if (st.deal === 'done') return; if (st.hands.every((h) => !h || !h.length)) { g.endDeal(st); return; } tkStart(st, w); st._bt = rnd(0.6, 1.0); } return; }
  const cur = st.players[st.turn];
  if (cur.bot) { st._bt = (st._bt === undefined ? 0.8 : st._bt) - dt; if (st._bt <= 0) { const L = g.legal(st, st.turn); const i = g.botPlay(st, st.turn, L); tkPlay(st, g, st.turn, i); } return; }
  for (const t of taps) {
    if (t.seat >= 0 && t.seat !== cur.seat) continue;
    if (cNeedReveal(st) && !st.rv) { st.rv = true; fx('flip'); return; }
    const R = cHandRects(st.hands[st.turn].length, g.maxRow), i = hitRect(R, t);
    if (i < 0) continue;
    const L = g.legal(st, st.turn);
    if (L.includes(i)) { tkPlay(st, g, st.turn, i); return; } else fx('bad');
  }
}
function tkDraw(c, st, g, opts) {
  const vs = cViewSeat(st);
  if (st.trick) st.trick.forEach((tc) => { const [x, y] = TRICK_POS[cRel(st, vs, tc.s)]; g.drawC(c, x - 64, y - 89, 128, 178, tc.c, { hi: st.tt > 0 && tc.s === st.tw }); });
  if (vs >= 0 && st.hands && st.hands[vs]) {
    const h = st.hands[vs], R = cHandRects(h.length, g.maxRow), my = st.turn === vs && st.phase === 'play' && st.tt <= 0 && (!opts || !opts.noLegal);
    const L = my && g.legal ? g.legal(st, vs) : null;
    R.forEach(([x, y, w, hh], i) => g.drawC(c, x, y, w, hh, h[i], { dim: L && !L.includes(i), sel: opts && opts.sel && opts.sel.includes(i) }));
  } else if (st.phase === 'play' && st.players[st.turn] && !st.players[st.turn].bot) cPassScreen(c, st);
}

/* =================== BELOTE =================== */
// cartes 52 : s = couleur, r = 0 As … 12 Roi ; jeu de 32 : 7,8,9,10,V,D,R,A
const B_RANKS = [6, 7, 8, 9, 10, 11, 12, 0], B_LAB = { 0: 'A', 6: '7', 7: '8', 8: '9', 9: '10', 10: 'V', 11: 'D', 12: 'R' };
const B_TR = { 10: [8, 20], 8: [7, 14], 0: [6, 11], 9: [5, 10], 12: [4, 4], 11: [3, 3], 7: [2, 0], 6: [1, 0] };
const B_NO = { 0: [8, 11], 9: [7, 10], 12: [6, 4], 11: [5, 3], 10: [4, 2], 8: [3, 0], 7: [2, 0], 6: [1, 0] };
const bStr = (st, cd) => (cd.s === st.atout ? 100 + B_TR[cd.r][0] : B_NO[cd.r][0]);
const bVal = (st, cd) => (cd.s === st.atout ? B_TR[cd.r][1] : B_NO[cd.r][1]);
const bTeam = (s) => (s === 0 || s === 1 ? 0 : 1);
defGame({
  id: 'belote', quick: true, name: 'Belote', icon: '🂡', cat: 'cartes', min: 4, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#2e7d4f', '#0f3d26'],
  tag: 'À 4, en équipes',
  how: 'Belote classique à 4 : les joueurs face à face sont partenaires. On prend à l’atout retourné ou on choisit une autre couleur au 2e tour. Il faut fournir, couper et monter à l’atout. Belote-rebelote +20, dix de der +10. La première équipe à 501 gagne. Les robots complètent la table.',
  init(st) { st.tot = [0, 0]; st.dealer = 0; st.nd = 0; },
  round(st) { st.dealer = cNext(st, st.dealer); this.deal(st); },
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (const r of B_RANKS) deck.push({ s, r }); shuffle(deck);
    st.deck = deck; st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 5);
    st.up = deck.shift(); st.bid = 1; st.turn = cNext(st, st.dealer); st.nbid = 0; st.atout = -1; st.taker = -1; st.stage = 'bid'; st.rv = false; st._bt = 1;
    st.won = [[], []]; st.trick = []; st.tt = 0; st.msg = ''; st.belote = -1; st.last = -1;
    this.sortHands(st);
  },
  sortHands(st) { for (const h of st.hands) if (h) h.sort((a, b) => a.s - b.s || bStr(st, b) - bStr(st, a)); },
  take(st, seat, suit) {
    st.atout = suit; st.taker = seat; fx('pop'); fx('say:' + st.players[seat].name + ' prend à ' + ['pique', 'cœur', 'carreau', 'trèfle'][suit]);
    st.hands[seat].push(st.up); st.up = null;
    for (const s of cOrder(st)) while (st.hands[s].length < 8) st.hands[s].push(st.deck.shift());
    for (const s of cOrder(st)) { const h = st.hands[s]; if (h.some((c) => c.s === suit && c.r === 12) && h.some((c) => c.s === suit && c.r === 11)) st.belote = s; }
    this.sortHands(st); st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1;
  },
  botBid(st, s) {
    const h = st.hands[s], lv = st.players[s].bot, sc = (suit, extra) => { let v = 0; for (const c of h.concat(extra ? [extra] : [])) { if (c.s === suit) v += c.r === 10 ? 3 : c.r === 8 ? 2.2 : c.r === 0 ? 1.4 : 0.8; else if (c.r === 0) v += 1; } return v; };
    const th = [0, 6.2, 5.6, 5.2][lv] + rnd(-0.4, 0.4);
    if (st.bid === 1) return sc(st.up.s, st.up) >= th ? st.up.s : -1;
    let best = -1, bv = 0; for (let su = 0; su < 4; su++) { if (su === st.up.s) continue; const v = sc(su, st.up); if (v > bv) { bv = v; best = su; } }
    return bv >= th + 0.5 ? best : -1;
  },
  bidButtons(st) {
    if (st.bid === 1) return [{ x: 500, y: 470, w: 280, h: 90, label: 'Prendre ' + SUITS[st.up.s], act: st.up.s, col: '#ffd84a' }, { x: 820, y: 470, w: 280, h: 90, label: 'Passer', act: -1, col: '#cfd6e0' }];
    const bs = [0, 1, 2, 3].filter((x) => x !== st.up.s).map((su, i) => ({ x: 450 + i * 180, y: 470, w: 160, h: 90, label: SUITS[su], act: su, fs: 48, tc: isRed(su) ? '#c81e1e' : '#111', col: '#fffdf7' }));
    bs.push({ x: 990, y: 470, w: 160, h: 90, label: 'Passer', act: -1, col: '#cfd6e0', fs: 28 }); return bs;
  },
  bidAct(st, s, a) {
    if (a >= 0) return this.take(st, s, a);
    fx('tap'); st.msg = st.players[s].name + ' passe'; st.nbid++;
    if (st.nbid >= 4) { if (st.bid === 1) { st.bid = 2; st.nbid = 0; } else { st.msg = 'Personne ne prend : on redistribue'; this.deal(st); return; } }
    st.turn = cNext(st, st.turn); st.rv = false; st._bt = rnd(0.8, 1.2);
  },
  legal(st, s) {
    const h = st.hands[s], all = h.map((c, i) => i); if (!st.trick.length) return all;
    const led = st.trick[0].c.s, A = st.atout, win = this.curWin(st), partnerWins = bTeam(win.s) === bTeam(s);
    const hi = Math.max(-1, ...st.trick.filter((t) => t.c.s === A).map((t) => bStr(st, t.c)));
    const of = (f) => all.filter((i) => f(h[i]));
    if (led === A) { const tr = of((c) => c.s === A); if (!tr.length) return all; const up = tr.filter((i) => bStr(st, h[i]) > hi); return up.length ? up : tr; }
    const fol = of((c) => c.s === led); if (fol.length) return fol;
    if (partnerWins) return all;
    const tr = of((c) => c.s === A); if (!tr.length) return all;
    const up = tr.filter((i) => bStr(st, h[i]) > hi); return up.length ? up : tr;
  },
  curWin(st) { const led = st.trick[0].c.s; let best = st.trick[0]; for (const t of st.trick) { const a = t.c.s === st.atout ? 100 + bStr(st, t.c) : t.c.s === led ? bStr(st, t.c) : -1, b = best.c.s === st.atout ? 100 + bStr(st, best.c) : best.c.s === led ? bStr(st, best.c) : -1; if (a > b) best = t; } return best; },
  trickWinner(st) { return this.curWin(st).s; },
  collect(st, w, tr) { st.won[bTeam(w)].push(...tr.map((t) => t.c)); st.last = w; },
  botPlay(st, s, L) {
    const h = st.hands[s], lv = st.players[s].bot;
    if (!st.trick.length) {
      const myTeamTook = bTeam(s) === bTeam(st.taker), trumps = L.filter((i) => h[i].s === st.atout);
      if (myTeamTook && trumps.length && lv >= 2) { const j = trumps.sort((a, b) => bStr(st, h[b]) - bStr(st, h[a]))[0]; if (h[j].r === 10 || h[j].r === 8) return j; }
      const aces = L.filter((i) => h[i].r === 0 && h[i].s !== st.atout); if (aces.length) return aces[0];
      return L.sort((a, b) => bVal(st, h[a]) - bVal(st, h[b]))[0];
    }
    const win = this.curWin(st), partner = bTeam(win.s) === bTeam(s);
    const beats = (i) => { const t = st.trick.concat([{ s, c: h[i] }]); const ss = st.trick; st.trick = t; const w = this.curWin(st).s === s; st.trick = ss; return w; };
    if (partner && st.trick.length >= 2) return L.slice().sort((a, b) => ((h[a].s === st.atout) - (h[b].s === st.atout)) || (bVal(st, h[b]) - bVal(st, h[a])))[0];
    const wins = L.filter(beats);
    if (wins.length && (lv > 1 || Math.random() < 0.6)) return wins.sort((a, b) => bStr(st, h[a]) - bStr(st, h[b]))[0];
    return L.sort((a, b) => bVal(st, h[a]) - bVal(st, h[b]) || bStr(st, h[a]) - bStr(st, h[b]))[0];
  },
  endDeal(st) {
    const pts = st.won.map((w) => w.reduce((a, c) => a + bVal(st, c), 0)); pts[bTeam(st.last)] += 10;
    const T = bTeam(st.taker), D = 1 - T, bel = st.belote >= 0 ? bTeam(st.belote) : -1;
    let add = [0, 0], txt;
    if (!st.won[D].length) { add[T] = 252; txt = 'Capot !'; }
    else if (!st.won[T].length) { add[D] = 252; txt = 'Capot de la défense !'; }
    else if (pts[T] + (bel === T ? 20 : 0) > pts[D] + (bel === D ? 20 : 0)) { add = pts.slice(); txt = 'Contrat réussi (' + pts[T] + ')'; }
    else { add[D] = 162; txt = 'Dedans ! (' + pts[T] + ')'; }
    if (bel >= 0) add[bel] += 20;
    st.tot[0] += add[0]; st.tot[1] += add[1]; st.nd++;
    st.players.forEach((p) => (p.score = st.tot[bTeam(p.seat)]));
    const w = st.tot[0] >= 501 || st.tot[1] >= 501 ? (st.tot[0] >= st.tot[1] ? 0 : 1) : -1;
    if (w >= 0) { st.over = true; win(st, cOrder(st).filter((s) => bTeam(s) === w), 'Équipe ' + (w ? 'jaune' : 'bleue') + ' : ' + st.tot[w] + ' points !', 3, false); fx('big'); return; }
    win(st, [], txt + ' · ' + st.tot[0] + ' à ' + st.tot[1], 2.8, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    if (st.stage === 'bid') {
      const cur = st.players[st.turn];
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bidAct(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.bidButtons(st), t); if (b) { this.bidAct(st, st.turn, b.act); return; } }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, B_LAB[cd.r], SUITS[cd.s], isRed(cd.s), Object.assign({ gold: this._st && cd.s === this._st.atout }, o)); },
  draw(c, st) {
    cTable(c); if (!st.hands) return; this._st = st;
    cChips(c, st, { team: (s) => bTeam(s) === 1, line: (s) => (st.taker === s ? '★ preneur · ' : '') + (st.dealer === s ? 'donne' : '') });
    say(c, 'Bleus ' + st.tot[0] + ' · Jaunes ' + st.tot[1] + (st.atout >= 0 ? '   ·   Atout ' + SUITS[st.atout] : ''), -360, 30, '#fff', { single: true, noStroke: true });
    if (st.stage === 'bid') {
      if (st.up) this.drawC(c, 736, 200, 128, 178, st.up, { hi: 1 });
      const vs = cViewSeat(st);
      if (vs >= 0) { cHandRects(st.hands[vs].length).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i])); if (vs === st.turn && st.phase === 'play') this.bidButtons(st).forEach((b) => cBtn(c, b)); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      say(c, st.msg || (st.bid === 1 ? 'Premier tour : prendre ?' : 'Deuxième tour : choisir l’atout'), -110, 32, '#ffd84a', { single: true });
      return;
    }
    tkDraw(c, st, this);
  },
});

/* =================== TAROT =================== */
// couleurs 0-3 rangs 1-14 (V=11 C=12 D=13 R=14) ; atouts s=4 r=1..21 ; excuse s=4 r=0
const T_LAB = (cd) => cd.s === 4 ? (cd.r ? String(cd.r) : '★') : ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'C', 'D', 'R'][cd.r];
const tOud = (cd) => cd.s === 4 && (cd.r === 0 || cd.r === 1 || cd.r === 21);
const tVal = (cd) => (tOud(cd) ? 4.5 : cd.s < 4 && cd.r >= 11 ? cd.r - 9.5 : 0.5);
const T_BIDS = ['Passe', 'Petite', 'Garde', 'Garde sans', 'Garde contre'], T_MULT = [0, 1, 2, 4, 6];
defGame({
  id: 'tarot', quick: true, name: 'Tarot', icon: '🃏', cat: 'cartes', min: 4, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', maxRow: 12, ...CARDS_LAND,
  grad: ['#7a4cc2', '#2b1650'],
  tag: 'À 4, preneur contre défense',
  how: 'Tarot à 4 : enchères Petite, Garde, Garde sans, Garde contre. Le preneur joue seul contre les trois autres. Il faut fournir, sinon couper, et toujours monter à l’atout. L’Excuse se joue à tout moment. Objectif selon les bouts : 56, 51, 41 ou 36 points. 5 donnes, le meilleur total gagne.',
  init(st) { st.tot = [0, 0, 0, 0]; st.dealer = 0; st.nd = 0; },
  round(st) { st.dealer = cNext(st, st.dealer); this.deal(st); },
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 14; r++) deck.push({ s, r }); for (let r = 0; r <= 21; r++) deck.push({ s: 4, r }); shuffle(deck);
    st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 18); st.chien = deck;
    st.best = 0; st.taker = -1; st.turn = cNext(st, st.dealer); st.nbid = 0; st.stage = 'bid'; st.rv = false; st._bt = 1;
    st.wonT = []; st.wonD = []; st.trick = []; st.tt = 0; st.msg = ''; st.sel = []; this.sortHands(st);
  },
  sortHands(st) { for (const h of st.hands) if (h) h.sort((a, b) => (a.s === 4 ? 9 : a.s) - (b.s === 4 ? 9 : b.s) || a.r - b.r); },
  bidButtons(st) { return [0, 1, 2, 3, 4].map((k, i) => ({ x: 320 + i * 196, y: 470, w: 176, h: 80, label: T_BIDS[k], act: k, on: k === 0 || k > st.best, fs: 25, col: k ? '#ffd84a' : '#cfd6e0' })); },
  botBid(st, s) {
    const h = st.hands[s], lv = st.players[s].bot;
    let v = 0; for (const c of h) { if (tOud(c)) v += 4; else if (c.s === 4) v += c.r >= 15 ? 1.6 : 1; else if (c.r === 14) v += 2.2; else if (c.r === 13) v += 1; }
    v += rnd(-2, 2) * (4 - lv) / 3;
    const want = v < 13 ? 0 : v < 17.5 ? 1 : v < 22 ? 2 : v < 27 ? 3 : 4;
    return want > st.best ? want : 0;
  },
  bidAct(st, s, k) {
    if (k > st.best) { st.best = k; st.taker = s; st.msg = st.players[s].name + ' : ' + T_BIDS[k]; fx('pop'); fx('say:' + T_BIDS[k]); }
    else { st.msg = st.players[s].name + ' passe'; fx('tap'); }
    st.nbid++;
    if (st.nbid >= 4) {
      if (st.taker < 0) { st.msg = 'Tout le monde passe : on redistribue'; this.deal(st); return; }
      const T = st.taker;
      if (st.best <= 2) { st.hands[T].push(...st.chien); st.chien = []; this.sortHands(st); st.stage = 'ecart'; st.turn = T; st.rv = false; st._bt = 1.2; st.sel = []; return; }
      if (st.best === 3) st.wonT.push(...st.chien); else st.wonD.push(...st.chien); st.chien = [];
      st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1; return;
    }
    st.turn = cNext(st, st.turn); st.rv = false; st._bt = rnd(0.8, 1.3);
  },
  canDiscard(cd) { return !(cd.s === 4) && cd.r !== 14; },
  finishEcart(st, idx) {
    const h = st.hands[st.taker]; idx.sort((a, b) => b - a).forEach((i) => st.wonT.push(h.splice(i, 1)[0]));
    st.stage = 'play'; st.sel = []; fx('deal'); tkStart(st, cNext(st, st.dealer)); st._bt = 1;
  },
  botEcart(st) { const h = st.hands[st.taker]; const ids = h.map((c, i) => i).filter((i) => this.canDiscard(h[i])).sort((a, b) => tVal(h[a]) - tVal(h[b]) || h.filter((x) => x.s === h[a].s).length - h.filter((x) => x.s === h[b].s).length); return ids.slice(0, 6); },
  ledSuit(st) { const t = st.trick.find((x) => !(x.c.s === 4 && x.c.r === 0)); return t ? t.c.s : -1; },
  legal(st, s) {
    const h = st.hands[s], all = h.map((c, i) => i), L = this.ledSuit(st); if (L < 0) return all;
    const exc = all.filter((i) => h[i].s === 4 && h[i].r === 0), hiT = Math.max(0, ...st.trick.filter((t) => t.c.s === 4 && t.c.r > 0).map((t) => t.c.r));
    const trumps = all.filter((i) => h[i].s === 4 && h[i].r > 0), up = trumps.filter((i) => h[i].r > hiT);
    if (L < 4) { const fol = all.filter((i) => h[i].s === L); if (fol.length) return fol.concat(exc); }
    if (trumps.length) return (up.length ? up : trumps).concat(exc);
    return all;
  },
  trickWinner(st) {
    const L = this.ledSuit(st); let best = null, bv = -1;
    for (const t of st.trick) { const c = t.c; const v = c.s === 4 && c.r > 0 ? 100 + c.r : c.s === L ? c.r : -1; if (v > bv) { bv = v; best = t; } }
    return best ? best.s : st.trick[0].s;
  },
  collect(st, w, tr) {
    const takerSide = (s) => s === st.taker;
    for (const t of tr) { const exc = t.c.s === 4 && t.c.r === 0, toT = exc ? takerSide(t.s) : takerSide(w); (toT ? st.wonT : st.wonD).push(t.c); }
  },
  botPlay(st, s, L) {
    const h = st.hands[s], lv = st.players[s].bot, iAmT = s === st.taker;
    if (!st.trick.length) {
      const kings = L.filter((i) => h[i].s < 4 && h[i].r === 14); if (kings.length && lv >= 2) return kings[0];
      if (iAmT) { const t = L.filter((i) => h[i].s === 4 && h[i].r > 0).sort((a, b) => h[b].r - h[a].r); if (t.length > 5 && lv >= 2) return t[0]; }
      return L.filter((i) => !(h[i].s === 4 && h[i].r < 2)).sort((a, b) => tVal(h[a]) - tVal(h[b]) || h[a].r - h[b].r)[0] ?? L[0];
    }
    const cur = this.trickWinner(st), allyWins = (cur === st.taker) === iAmT;
    const beats = (i) => { const ss = st.trick; st.trick = ss.concat([{ s, c: h[i] }]); const w = this.trickWinner(st) === s; st.trick = ss; return w; };
    const petit = L.find((i) => h[i].s === 4 && h[i].r === 1);
    if (petit !== undefined && L.length > 1) { const others = L.filter((i) => i !== petit); if (!beats(petit) || st.trick.length < 3) return others.sort((a, b) => tVal(h[a]) - tVal(h[b]))[0]; }
    if (allyWins && st.trick.length >= 2) return L.slice().sort((a, b) => ((h[a].s === 4) - (h[b].s === 4)) || (tVal(h[b]) - tVal(h[a])))[0];
    const w = L.filter(beats);
    if (w.length) return w.sort((a, b) => (h[a].s === 4 ? h[a].r : 0) - (h[b].s === 4 ? h[b].r : 0) || h[a].r - h[b].r)[0];
    return L.slice().sort((a, b) => tVal(h[a]) - tVal(h[b]) || h[a].r - h[b].r)[0];
  },
  endDeal(st) {
    const pts = st.wonT.reduce((a, c) => a + tVal(c), 0), bouts = st.wonT.filter(tOud).length, need = [56, 51, 41, 36][bouts];
    const diff = pts - need, ok = diff >= 0, sc = Math.round((25 + Math.abs(diff)) * T_MULT[st.best]) * (ok ? 1 : -1);
    for (const s of cOrder(st)) st.tot[s] += s === st.taker ? 3 * sc : -sc;
    st.players.forEach((p) => (p.score = st.tot[p.seat])); st.nd++;
    const txt = (ok ? 'Fait de ' : 'Chuté de ') + Math.abs(Math.round(diff)) + ' (' + bouts + ' bout' + (bouts > 1 ? 's' : '') + ', ' + Math.round(pts) + ' pts)';
    if (st.nd >= 5) { const best = Math.max(...cOrder(st).map((s) => st.tot[s])), ws = cOrder(st).filter((s) => st.tot[s] === best); st.over = true; win(st, ws, ws.map((s) => pname(st, s)).join(' & ') + ' gagne' + (ws.length > 1 ? 'nt' : '') + ' (' + best + ')', 3, false); fx('big'); return; }
    win(st, [], txt, 3, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    const cur = st.players[st.turn];
    if (st.stage === 'bid') {
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bidAct(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.bidButtons(st), t); if (b) { this.bidAct(st, st.turn, b.act); return; } }
      return;
    }
    if (st.stage === 'ecart') {
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.finishEcart(st, this.botEcart(st)); return; }
      for (const t of taps) {
        if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
        if (st.sel.length === 6 && t.x > 630 && t.x < 970 && t.y > 440 && t.y < 520) { this.finishEcart(st, st.sel.slice()); return; }
        const h = st.hands[st.taker], i = hitRect(cHandRects(h.length, this.maxRow), t); if (i < 0) continue;
        if (st.sel.includes(i)) st.sel = st.sel.filter((x) => x !== i); else if (st.sel.length < 6 && this.canDiscard(h[i])) st.sel.push(i); else fx('bad');
        fx('tap'); return;
      }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, T_LAB(cd), cd.s === 4 ? (cd.r ? '✦' : '🎭') : SUITS[cd.s], cd.s < 4 && isRed(cd.s), Object.assign({ gold: cd.s === 4 }, o)); },
  draw(c, st) {
    cTable(c, '#5a2b8a'); if (!st.hands) return;
    cChips(c, st, { line: (s) => (st.taker === s ? '★ ' + T_BIDS[st.best] : '') + ' · ' + st.tot[s] });
    say(c, 'Donne ' + Math.min(5, st.nd + 1) + '/5' + (st.taker >= 0 && st.stage !== 'bid' ? '   ·   ' + st.players[st.taker].name + ' : ' + T_BIDS[st.best] : ''), -360, 30, '#fff', { single: true, noStroke: true });
    const vs = cViewSeat(st);
    if (st.stage === 'bid') {
      for (let i = 0; i < 6; i++) drawBackGen(c, 560 + i * 82, 240, 84, 118);
      if (vs >= 0) { cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i])); if (vs === st.turn && st.phase === 'play') this.bidButtons(st).forEach((b) => cBtn(c, b)); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      say(c, st.msg || 'Enchères', -120, 32, '#ffd84a', { single: true });
      return;
    }
    if (st.stage === 'ecart') {
      if (vs === st.taker) {
        tkDraw(c, st, this, { sel: st.sel, noLegal: true });
        say(c, 'Écarte 6 cartes (ni roi ni atout) : ' + st.sel.length + '/6', -140, 32, '#ffd84a', { single: true });
        if (st.sel.length === 6) cBtn(c, { x: 630, y: 440, w: 340, h: 80, label: 'Écarter', fs: 34 });
      } else say(c, st.players[st.taker].name + ' fait son écart…', -60, 34, '#fff', { single: true });
      if (vs !== st.taker && st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      return;
    }
    tkDraw(c, st, this);
  },
});

/* =================== BARBU =================== */
const BB = [
  { k: 'plis', n: 'Pas de plis', d: '−2 par pli' }, { k: 'coeurs', n: 'Pas de cœurs', d: '−2 par cœur, l’as −6' }, { k: 'dames', n: 'Pas de dames', d: '−6 par dame' },
  { k: 'barbu', n: 'Pas le Barbu', d: 'Roi de cœur : −20' }, { k: 'derniers', n: '2 derniers plis', d: 'avant-dernier −10, dernier −20' }, { k: 'salade', n: 'Salade', d: 'tout à la fois' }, { k: 'reussite', n: 'Réussite', d: 'poser en suite depuis les valets : +40, +20, +10' },
];
const bbStr = (cd) => (cd.r === 0 ? 14 : cd.r + 1);
const BB_LAB = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
defGame({
  id: 'barbu', quick: true, name: 'Barbu', icon: '🤴', cat: 'cartes', min: 4, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', maxRow: 13, ...CARDS_LAND,
  grad: ['#c0392b', '#4a0f0a'],
  tag: '7 contrats, évite les points',
  how: 'Chaque donne, le donneur choisit un contrat parmi ceux qui restent : pas de plis, pas de cœurs, pas de dames, pas le Barbu (roi de cœur), pas les 2 derniers plis, la Salade (tout à la fois) ou la Réussite. Il faut fournir à la couleur demandée. Après les 7 contrats, le plus haut total gagne.',
  init(st) { st.tot = [0, 0, 0, 0]; st.left = BB.map((b) => b.k); st.dealer = cOrder(st)[3]; },
  round(st) { st.dealer = cNext(st, st.dealer); this.deal(st); },
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) deck.push({ s, r }); shuffle(deck);
    st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 13).sort((a, b) => a.s - b.s || bbStr(a) - bbStr(b));
    st.stage = 'choose'; st.turn = st.dealer; st.rv = false; st._bt = 1.2; st.k = null; st.pen = [0, 0, 0, 0]; st.ntr = 0; st.trick = []; st.tt = 0; st.rows = [[], [], [], []]; st.fin = [];
  },
  chooseButtons(st) { return BB.filter((b) => st.left.includes(b.k)).map((b, i) => ({ x: i % 2 ? 810 : 450, y: 200 + Math.floor(i / 2) * 92, w: 340, h: 78, label: b.n, act: b.k, fs: 27 })); },
  choose(st, k) {
    st.k = k; st.left = st.left.filter((x) => x !== k); fx('pop'); fx('say:' + BB.find((b) => b.k === k).n);
    if (k === 'reussite') { st.stage = 'reussite'; st.turn = cNext(st, st.dealer); st.rv = false; st._bt = 1; return; }
    st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1;
  },
  botChoose(st, s) { const h = st.hands[s], hi = h.filter((c) => bbStr(c) >= 11).length, hearts = h.filter((c) => c.s === 1).length; const pref = hi <= 2 ? 'plis' : hearts <= 2 ? 'coeurs' : !h.some((c) => c.r === 11) ? 'dames' : !h.some((c) => c.s === 1 && c.r === 12) ? 'barbu' : 'reussite'; return st.left.includes(pref) ? pref : pick(st.left); },
  legal(st, s) { const h = st.hands[s], all = h.map((c, i) => i); if (!st.trick.length) return all; const led = st.trick[0].c.s, f = all.filter((i) => h[i].s === led); return f.length ? f : all; },
  trickWinner(st) { const led = st.trick[0].c.s; let b = st.trick[0]; for (const t of st.trick) if (t.c.s === led && bbStr(t.c) > bbStr(b.c)) b = t; return b.s; },
  penOf(st, tr, last2) {
    const k = st.k, sal = k === 'salade'; let p = 0;
    if (k === 'plis' || sal) p -= 2;
    if (k === 'coeurs' || sal) for (const t of tr) if (t.c.s === 1) p -= t.c.r === 0 ? 6 : 2;
    if (k === 'dames' || sal) for (const t of tr) if (t.c.r === 11) p -= 6;
    if (k === 'barbu' || sal) for (const t of tr) if (t.c.s === 1 && t.c.r === 12) p -= 20;
    if ((k === 'derniers' || sal) && last2) p -= last2 === 2 ? 20 : 10;
    return p;
  },
  collect(st, w, tr) {
    st.ntr++; const last2 = st.ntr === 13 ? 2 : st.ntr === 12 ? 1 : 0;
    st.pen[w] += this.penOf(st, tr, last2);
    const gone = (f) => st.hands.every((h) => !h || !h.some(f));
    const early = (st.k === 'dames' && gone((c) => c.r === 11)) || (st.k === 'barbu' && gone((c) => c.s === 1 && c.r === 12)) || (st.k === 'coeurs' && gone((c) => c.s === 1));
    if (early) { st.hands.forEach((h) => h && (h.length = 0)); }
  },
  botPlay(st, s, L) {
    const h = st.hands[s], danger = (c) => (c.s === 1 && c.r === 12 ? 50 : c.r === 11 && (st.k === 'dames' || st.k === 'salade') ? 30 : c.s === 1 && (st.k === 'coeurs' || st.k === 'salade') ? 10 + bbStr(c) : 0) + bbStr(c);
    if (!st.trick.length) return L.slice().sort((a, b) => bbStr(h[a]) - bbStr(h[b]))[0];
    const led = st.trick[0].c.s, follow = h[L[0]].s === led;
    if (!follow) return L.slice().sort((a, b) => danger(h[b]) - danger(h[a]))[0];
    const top = Math.max(...st.trick.filter((t) => t.c.s === led).map((t) => bbStr(t.c)));
    const under = L.filter((i) => bbStr(h[i]) < top);
    if (under.length) return under.sort((a, b) => bbStr(h[b]) - bbStr(h[a]))[0];
    return L.slice().sort((a, b) => (st.trick.length === 3 ? bbStr(h[b]) - bbStr(h[a]) : bbStr(h[a]) - bbStr(h[b])))[0];
  },
  rLegal(st, s) {
    const h = st.hands[s];
    return h.map((c, i) => i).filter((i) => { const c = h[i], row = st.rows[c.s]; if (c.r === 10) return !row.length; if (!row.length) return false; const lo = Math.min(...row), hi = Math.max(...row); const v = c.r === 0 ? 13 : c.r; return v === hi + 1 || v === lo - 1; });
  },
  rPlay(st, s, i) {
    if (i >= 0) { const c = st.hands[s].splice(i, 1)[0]; st.rows[c.s].push(c.r === 0 ? 13 : c.r); fx('flip'); if (!st.hands[s].length) { st.fin.push(s); fx('pop'); } } else fx('tap');
    const o = cOrder(st).filter((x) => st.hands[x].length);
    if (st.fin.length >= 3 || !o.length) { const gains = [40, 20, 10, 0]; st.fin.forEach((x, k) => (st.pen[x] += gains[k])); return this.endDeal(st); }
    let n = cNext(st, s); while (!st.hands[n].length) n = cNext(st, n); st.turn = n; st.rv = false; st._bt = rnd(0.6, 1.0);
  },
  endDeal(st) {
    for (const s of cOrder(st)) st.tot[s] += st.pen[s];
    st.players.forEach((p) => (p.score = st.tot[p.seat]));
    const name = BB.find((b) => b.k === st.k).n, worst = cOrder(st).sort((a, b) => st.pen[a] - st.pen[b])[0];
    if (!st.left.length) { const best = Math.max(...cOrder(st).map((s) => st.tot[s])), ws = cOrder(st).filter((s) => st.tot[s] === best); st.over = true; win(st, ws, ws.map((s) => pname(st, s)).join(' & ') + ' gagne' + (ws.length > 1 ? 'nt' : '') + ' (' + best + ')', 3, false); fx('big'); return; }
    win(st, [], name + ' : ' + (st.k === 'reussite' ? pname(st, st.fin[0]) + ' finit 1er' : pname(st, worst) + ' prend ' + st.pen[worst]), 2.8, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    const cur = st.players[st.turn];
    if (st.stage === 'choose') {
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.choose(st, this.botChoose(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.chooseButtons(st), t); if (b) { this.choose(st, b.act); return; } }
      return;
    }
    if (st.stage === 'reussite') {
      const L = this.rLegal(st, st.turn);
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.rPlay(st, st.turn, L.length ? L.sort((a, b) => Math.abs(st.hands[st.turn][a].r - 6) - Math.abs(st.hands[st.turn][b].r - 6))[0] : -1); return; }
      if (!L.length && (!cNeedReveal(st) || st.rv)) { st._bt -= dt; if (st._bt <= 0) this.rPlay(st, st.turn, -1); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const i = hitRect(cHandRects(st.hands[st.turn].length, this.maxRow), t); if (i >= 0 && L.includes(i)) { this.rPlay(st, st.turn, i); return; } if (i >= 0) fx('bad'); }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, BB_LAB[cd.r], SUITS[cd.s], isRed(cd.s), Object.assign({ gold: cd.s === 1 && cd.r === 12 }, o)); },
  draw(c, st) {
    cTable(c, '#7a2a20'); if (!st.hands) return;
    cChips(c, st, { line: (s) => st.tot[s] + (st.pen[s] ? ' (' + st.pen[s] + ')' : '') + (st.dealer === s ? ' · donne' : '') });
    const K = st.k && BB.find((b) => b.k === st.k);
    say(c, K ? K.n + ' · ' + K.d : 'Contrats restants : ' + st.left.length + '/7', -360, 28, '#fff', { single: true, noStroke: true });
    const vs = cViewSeat(st);
    if (st.stage === 'choose') {
      if (vs >= 0) cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i]));
      if (vs === st.turn && st.phase === 'play') { say(c, 'Choisis le contrat', -300, 34, '#ffd84a', { single: true }); this.chooseButtons(st).forEach((b) => cBtn(c, b)); }
      else if (vs < 0 && st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      else say(c, st.players[st.turn].name + ' choisit le contrat…', -60, 34, '#fff', { single: true });
      return;
    }
    if (st.stage === 'reussite') {
      for (let s = 0; s < 4; s++) { const row = st.rows[s].slice().sort((a, b) => a - b); row.forEach((v, k) => drawCardGen(c, 800 - row.length * 28 + k * 56 - 30, 150 + s * 100, 60, 84, BB_LAB[v === 13 ? 0 : v], SUITS[s], isRed(s))); }
      if (vs >= 0) { const L = vs === st.turn ? this.rLegal(st, vs) : null; cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i], { dim: L && !L.includes(i) })); if (L && !L.length && st.phase === 'play') say(c, 'Aucune carte possible : tu passes', 80, 30, '#ffd84a', { single: true }); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      return;
    }
    tkDraw(c, st, this);
  },
});

/* =================== RÉUSSITE (Klondike) =================== */
const KL = { cw: 150, ch: 208, x0: 198, gx: 172, ty: 272 };
function klNew(seed) {
  const d = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) d.push({ s, r }); shuffle(d);
  const tab = []; for (let i = 0; i < 7; i++) { tab.push(d.splice(0, i + 1).map((c, k) => ({ c, up: k === i }))); }
  return { tab, stock: d, waste: [], moves: 0 };
}
const klCol = (c) => (isRed(c.s) ? 1 : 0);
function klCanTab(pb, c, col) { const t = pb.tab[col]; if (!t.length) return c.r === 12; const top = t[t.length - 1]; return top.up && klCol(top.c) !== klCol(c) && top.c.r === c.r + 1; }
function klOff(pb, col) { const t = pb.tab[col], n = t.length, down = t.filter((x) => !x.up).length, sp = Math.min(54, (1000 - KL.ty - KL.ch - 16) / Math.max(1, n - 1)); return { n, down, sp, dsp: Math.min(20, sp) }; }
function klCardY(pb, col, k) { const t = pb.tab[col], o = klOff(pb, col); let y = KL.ty; for (let i = 0; i < k; i++) y += t[i].up ? o.sp : o.dsp; return y; }
function klDrawBoard(c, pb, found, fx0, opts) {
  drawBackGenOrEmpty(c, KL.x0, 40, pb.stock.length);
  if (pb.waste.length) { const w = pb.waste[pb.waste.length - 1]; drawCardGen(c, KL.x0 + KL.gx, 40, KL.cw, KL.ch, BB_LAB[w.r], SUITS[w.s], isRed(w.s)); }
  else { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; rr(c, KL.x0 + KL.gx, 40, KL.cw, KL.ch, 14); c.stroke(); }
  for (let col = 0; col < 7; col++) {
    const x = KL.x0 + col * KL.gx, t = pb.tab[col];
    if (!t.length) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; rr(c, x, KL.ty, KL.cw, KL.ch, 14); c.stroke(); }
    t.forEach((e, k) => { const y = klCardY(pb, col, k); if (e.up) drawCardGen(c, x, y, KL.cw, KL.ch, BB_LAB[e.c.r], SUITS[e.c.s], isRed(e.c.s), { hi: opts && opts.hint && opts.hint[0] === col && opts.hint[1] === k }); else drawBackGen(c, x, y, KL.cw, KL.ch); });
  }
}
function drawBackGenOrEmpty(c, x, y, n) { if (n) { drawBackGen(c, x, y, KL.cw, KL.ch); c.font = `900 30px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(n, x + KL.cw / 2, y + KL.ch / 2 + 10); } else { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; rr(c, x, y, KL.cw, KL.ch, 14); c.stroke(); emoji(c, '↻', x + KL.cw / 2, y + KL.ch / 2, 60, 0); } }
// tap automatique : renvoie true si un coup a été joué
function klTap(pb, t, found) {
  // pioche
  if (t.x >= KL.x0 && t.x <= KL.x0 + KL.cw && t.y >= 40 && t.y <= 40 + KL.ch) { if (pb.stock.length) pb.waste.push(pb.stock.pop()); else { pb.stock = pb.waste.reverse(); pb.waste = []; } pb.moves++; fx('flip'); return true; }
  // défausse
  if (t.x >= KL.x0 + KL.gx && t.x <= KL.x0 + KL.gx + KL.cw && t.y >= 40 && t.y <= 40 + KL.ch && pb.waste.length) {
    const c = pb.waste[pb.waste.length - 1];
    if (found.put(c)) { pb.waste.pop(); pb.moves++; fx('pop'); return true; }
    for (let col = 0; col < 7; col++) if (klCanTab(pb, c, col)) { pb.waste.pop(); pb.tab[col].push({ c, up: true }); pb.moves++; fx('flip'); return true; }
    fx('bad'); return false;
  }
  // colonnes
  for (let col = 0; col < 7; col++) {
    const x = KL.x0 + col * KL.gx; if (t.x < x || t.x > x + KL.cw) continue;
    const T = pb.tab[col]; for (let k = T.length - 1; k >= 0; k--) {
      const y = klCardY(pb, col, k); if (t.y < y || t.y > y + KL.ch) continue;
      const e = T[k];
      if (!e.up) { if (k === T.length - 1) { e.up = true; fx('flip'); return true; } return false; }
      if (k === T.length - 1 && found.put(e.c)) { T.pop(); klFlip(pb, col); pb.moves++; fx('pop'); return true; }
      for (let d = 1; d <= 7; d++) { const to = (col + d) % 7; if (to === col) continue; if (klCanTab(pb, e.c, to)) { const mv = T.splice(k); pb.tab[to].push(...mv); klFlip(pb, col); pb.moves++; fx('flip'); return true; } }
      fx('bad'); return false;
    }
  }
  return false;
}
function klFlip(pb, col) { const T = pb.tab[col]; if (T.length && !T[T.length - 1].up) T[T.length - 1].up = true; }
function klBotMove(pb, found) { // un coup « raisonnable » pour un robot
  if (pb.waste.length && found.put(pb.waste[pb.waste.length - 1], true)) { found.put(pb.waste.pop()); return 'f'; }
  for (let col = 0; col < 7; col++) { const T = pb.tab[col]; if (T.length && T[T.length - 1].up && found.put(T[T.length - 1].c, true)) { found.put(T.pop().c); klFlip(pb, col); return 'f'; } }
  for (let col = 0; col < 7; col++) { const T = pb.tab[col], k = T.findIndex((e) => e.up); if (k <= 0) continue; for (let to = 0; to < 7; to++) if (to !== col && klCanTab(pb, T[k].c, to)) { pb.tab[to].push(...T.splice(k)); klFlip(pb, col); return 't'; } }
  if (pb.waste.length) { const c = pb.waste[pb.waste.length - 1]; for (let to = 0; to < 7; to++) if (klCanTab(pb, c, to) && (c.r !== 12 || pb.tab.some((T) => T.length && !T[0].up))) { pb.waste.pop(); pb.tab[to].push({ c, up: true }); return 't'; } }
  if (pb.stock.length || pb.waste.length) { if (pb.stock.length) pb.waste.push(pb.stock.pop()); else { pb.stock = pb.waste.reverse(); pb.waste = []; } return 'd'; }
  return null;
}
defGame({
  id: 'reussite', name: 'Réussite', icon: '🂮', cat: 'cartes', min: 1, max: 1, humans: [1, 1], target: 999, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#1f8a5c', '#0b3b27'],
  tag: 'Le solitaire classique',
  how: 'Range toutes les cartes par couleur de l’As au Roi en haut à droite. Dans les colonnes, on descend en alternant rouge et noir ; seul un Roi va sur une colonne vide. Touche une carte : elle part toute seule à la meilleure place. Touche la pioche pour tirer une carte.',
  round(st) { st.pb = klNew(); st.F = [[], [], [], []]; st.t = 0; st.stuck = 0; },
  found(st) { return { put: (c, test) => { const f = st.F[c.s]; const ok = f.length === c.r; if (ok && !test) f.push(c); return ok; } }; },
  update(st, dt, pr, held, taps) {
    st.t += dt;
    for (const t of taps) {
      if (t.x > 560 && t.y < 210 && t.y > 40 && st.pb.stock.length + st.pb.waste.length === 0 && st.pb.tab.every((T) => T.every((e) => e.up))) { this.auto = true; }
      klTap(st.pb, t, this.found(st));
    }
    if (st.pb.stock.length + st.pb.waste.length === 0 && st.pb.tab.every((T) => T.every((e) => e.up))) { st.aut = (st.aut || 0) + dt; if (st.aut > 0.12) { st.aut = 0; klBotMove(st.pb, this.found(st)); } }
    if (st.F.every((f) => f.length === 13)) { st.over = true; st.players[0].score = 1; win(st, [0], 'Gagné en ' + Math.round(st.t) + ' s et ' + st.pb.moves + ' coups !', 3, false); fx('big'); }
  },
  draw(c, st) {
    cTable(c, '#1f7a4c'); if (!st.pb) return;
    for (let s = 0; s < 4; s++) { const x = KL.x0 + (3 + s) * KL.gx, f = st.F[s]; if (f.length) { const k = f[f.length - 1]; drawCardGen(c, x, 40, KL.cw, KL.ch, BB_LAB[k.r], SUITS[k.s], isRed(k.s)); } else { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; rr(c, x, 40, KL.cw, KL.ch, 14); c.stroke(); c.font = `60px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.3)'; c.fillText(SUITS[s], x + KL.cw / 2, 40 + KL.ch / 2 + 20); } }
    klDrawBoard(c, st.pb);
    say(c, '⏱ ' + Math.round(st.t || 0) + ' s · ' + st.pb.moves + ' coups', 470, 26, 'rgba(255,255,255,.8)', { single: true, noStroke: true });
  },
});

/* ---------- RÉUSSITE COURSE : fondations communes ---------- */
defGame({
  id: 'reussite-course', name: 'Réussite Course', icon: '🏁', cat: 'cartes', min: 2, max: 4, onlineMax: 4, humans: [1, 1], target: 999, input: 'tap', fixedView: true, music: 'quirky', ...CARDS_LAND,
  grad: ['#e8a33d', '#1f6e4a'],
  tag: 'Chacun son jeu, piles communes',
  how: 'Chacun a sa propre réussite, mais les piles du haut sont COMMUNES : un As commence une nouvelle pile, et n’importe qui peut y poser la carte suivante. Chaque carte posée en haut rapporte 1 point. Sois plus rapide que les autres pour leur piquer les places ! 4 minutes. Ici contre des robots, ou chacun sur son téléphone en ligne.',
  round(st) { st.boards = st.players.map(() => klNew()); st.F = []; st.t = 240; st.players.forEach((p) => { p.score = 0; p._bt = rnd(1, 2); }); },
  found(st, s) { return { put: (c, test) => { const f = st.F.find((f) => f.s === c.s && f.r === c.r - 1); if (c.r === 0) { if (!test) { st.F.push({ s: c.s, r: 0, o: s }); st.players[s].score++; } return true; } if (!f) return false; if (!test) { f.r = c.r; f.o = s; st.players[s].score++; } return true; } }; },
  update(st, dt, pr, held, taps) {
    st.t -= dt;
    for (const p of st.players) if (p.bot) { p._bt -= dt; if (p._bt <= 0) { const m = klBotMove(st.boards[p.seat], this.found(st, p.seat)); p._bt = m === 'f' ? [0, 1.6, 1.1, 0.7][p.bot] : m === 'd' ? [0, 0.9, 0.6, 0.4][p.bot] : [0, 1.3, 0.9, 0.6][p.bot]; } }
    const me = E.mode === 'local' ? st.players.find((p) => !p.bot) : null;
    for (const t of taps) { const s = t.seat >= 0 ? t.seat : me ? me.seat : -1; if (s < 0) continue; klTap(st.boards[s], { x: t.x, y: t.y + 0 }, this.found(st, s)); }
    if (st.t <= 0 || st.F.length === 4 * st.players.length && st.F.every((f) => f.r === 12)) {
      const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
      st.over = true; win(st, ws, ws.map((s) => pname(st, s)).join(' & ') + ' : ' + best + ' cartes posées !', 3, false); fx('big');
    }
  },
  draw(c, st) {
    cTable(c, '#1f6e4a'); if (!st.boards) return;
    const vs = E.mode === 'local' ? (st.players.find((p) => !p.bot) || st.players[0]).seat : E.mySeat;
    c.save(); c.translate(0, 0);
    // fondations communes (petites) sur la droite du haut
    const F = st.F.slice(-16);
    F.forEach((f, i) => { const x = 560 + (i % 8) * 122, y = 14 + Math.floor(i / 8) * 124; drawCardGen(c, x, y, 86, 116, BB_LAB[f.r], SUITS[f.s], isRed(f.s)); c.fillStyle = SEATS[f.o].c; c.beginPath(); c.arc(x + 78, y + 8, 11, 0, TAU); c.fill(); });
    c.restore();
    c.save(); c.translate(0, 0); c.scale(1, 1);
    const pb = st.boards[vs];
    // pioche et défausse du joueur, plateau décalé
    c.save(); c.translate(0, 0); klDrawBoardCourse(c, pb); c.restore();
    c.restore();
    say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)) + ' s   ·   ' + st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.score).join('   '), 475, 26, '#fff', { single: true, noStroke: true });
  },
});
function klDrawBoardCourse(c, pb) {
  // même disposition que le solitaire : pioche à gauche, défausse, colonnes en dessous
  drawBackGenOrEmpty(c, KL.x0, 40, pb.stock.length);
  if (pb.waste.length) { const w = pb.waste[pb.waste.length - 1]; drawCardGen(c, KL.x0 + KL.gx, 40, KL.cw, KL.ch, BB_LAB[w.r], SUITS[w.s], isRed(w.s)); }
  for (let col = 0; col < 7; col++) { const x = KL.x0 + col * KL.gx, t = pb.tab[col]; if (!t.length) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; rr(c, x, KL.ty, KL.cw, KL.ch, 14); c.stroke(); } t.forEach((e, k) => { const y = klCardY(pb, col, k); if (e.up) drawCardGen(c, x, y, KL.cw, KL.ch, BB_LAB[e.c.r], SUITS[e.c.s], isRed(e.c.s)); else drawBackGen(c, x, y, KL.cw, KL.ch); }); }
}
