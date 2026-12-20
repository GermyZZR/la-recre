'use strict';
/* =====================================================================
   SPORTS-BASTON : 8 jeux bâtis sur SPORT_MOTEUR (lui-même sur le moteur de baston)
   Kungfoot · Boumsket · Volley-Bam · Balle aux prisonniers · Hockey-baffes ·
   Rugby bourrin · Sumo-ring · Ping-Paf
   ===================================================================== */
const SB_ATK = Object.assign({}, NJ_ATK, { shoot: { s: 0.06, a: 0.05, r: 0.2 }, pass: { s: 0.04, a: 0.04, r: 0.14 } });
const SB_POSE = Object.assign({}, BM_POSE, {
  shoot: [{ fa1: 0.4, fa2: 2.2, ba1: 0.5, ba2: 2.1, lean: 0.1, fl1: 0.7, fl2: 1.1 }, { fa1: 2.7, fa2: 0.3, ba1: 2.5, ba2: 0.5, lean: -0.15, fl1: 0.2, fl2: 0.1, bl1: -0.1, bl2: 0.1 }],
  pass: [{ fa1: 0.2, fa2: 2.0, lean: 0 }, { fa1: 1.6, fa2: 0.1, ba1: 1.4, ba2: 0.2, lean: 0.3 }],
});
/* niveaux du solo : adversaires de plus en plus forts, puis à deux, avec parfois un coéquipier */
function sbLevel(n, o) {
  o = o || {}; const sk = clamp(0.08 + (0.85 * (n - 1)) / 29, 0.05, 0.95), F = [], A = [];
  const two = o.max1 ? false : n >= 11 && n % 3 !== 1, ally = two && n >= 17 && n % 2 === 0, three = o.three && n >= 22 && n % 4 === 0;
  const k = three ? 3 : two ? 2 : 1;
  for (let i = 0; i < k; i++) { const P = NJ_FOES[(n * 3 + i * 5) % NJ_FOES.length]; F.push({ name: P.n, emo: P.e, c: P.c, sk: clamp(sk - (k > 1 ? 0.07 * i : 0), 0.05, 0.95) }); }
  if (n % 10 === 0) { const B = NJ_BOSS[(n / 10 - 1) % NJ_BOSS.length]; F[0] = { name: B.n, emo: B.e, c: B.c, sk: Math.min(1, sk + 0.1), sz: 1.22, mhp: 160, boss: 1 }; }
  if (ally) A.push({ name: 'Coéquipier', emo: '😎', c: '#4fd18a', sk: Math.max(0.35, sk - 0.1) });
  if (o.team) { /* jeux d'équipe : toujours des coéquipiers robots, et un adversaire de plus en fin de parcours */
    F.length = 0; A.length = 0; const nf = o.team + (n >= 21 && n % 2 === 0 ? 1 : 0);
    for (let i = 0; i < nf; i++) { const P = NJ_FOES[(n * 3 + i * 3) % NJ_FOES.length]; F.push({ name: P.n, emo: P.e, c: P.c, sk: clamp(sk - 0.05 * i, 0.05, 0.95) }); }
    if (n % 10 === 0) { const B = NJ_BOSS[(n / 10 - 1) % NJ_BOSS.length]; F[0] = { name: B.n, emo: B.e, c: B.c, sk: Math.min(1, sk + 0.1), sz: 1.22, mhp: 160, boss: 1 }; }
    const MATES = [['Coéquipier', '😎', '#4fd18a'], ['Coéquipière', '🤩', '#ffb43a'], ['Copain', '😄', '#b06bff']];
    for (let i = 0; i < o.team - 1; i++) A.push({ name: MATES[i][0], emo: MATES[i][1], c: MATES[i][2], sk: clamp(0.35 + sk * 0.5, 0.3, 0.8) });
  }
  return { foes: F, ally: A, goals: o.goals || 3, time: o.time || 90 };
}
const SB_BASE = { cat: 'baston', min: 1, max: 4, humans: [1, 2], target: 1, input: 'raw', rawKeys: true, layout: 'full', orient: 'landscape', board: [1600, 900], fixedView: true, noCorners: true, noCount: true, music: 'baston', fit: true,
  K: NJ, ATK: SB_ATK, POSE: SB_POSE, WPN: NJ_W, BON: Object.assign({}, NJ_B, { double: { e: '⚽', n: 'Double ballon !' }, giant: { e: '🎈', n: 'Ballon géant !' }, fireb: { e: '🔥', n: 'Ballon de feu !' }, heavy: { e: '🪨', n: 'Poids lourd !' }, net: { e: '🧱', n: 'Filet plus haut !' }, spring: { e: '🦘', n: 'Super saut !' } }), AR: NJ_AR, LEVELS: 30, UNIT: 1,
  decor(c, st, T, cam, layer) { return njDecor(c, st, T, cam, layer, this); },
  trapDraw() {},
};
function sbGame(o) { defGame(Object.assign({}, SPORT_MOTEUR, SB_BASE, o)); }
/* bonus communs des sports */
function sbPick(list) { return () => ({ k: pick(list), w: 0 }); }
function sbBonus(st, f, k) {
  if (k === 'double') { if ((st.B || []).length < 2) { const b = st.B[0]; st.B.push(this.newBall(800, 200, { k: b ? b.k : this.BALL })); } return true; }
  if (k === 'giant') { for (const b of st.B || []) { b.r = this.BR * 1.7; b.bigT = 12; } return true; }
  if (k === 'fireb') { for (const b of st.B || []) b.fire = 6; return true; }
  if (k === 'heavy') { f.bf.h = 8; return true; }
  if (k === 'spring') { f.bf.j = 8; return true; }
  return false;
}
function sbTimers(st, dt) { for (const b of st.B || []) if (b.bigT > 0) { b.bigT -= dt; if (b.bigT <= 0) b.r = b.r0 || b.r / 1.7; } }
/* buts de foot / hockey : poteaux, filet */
function sbGoalDraw(c, x, side, h, T, col) {
  const gy = NJ.GY, d = side < 0 ? 1 : -1, x0 = side < 0 ? 0 : 1600, x1 = x;
  c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let y = gy - h; y <= gy; y += 18) { c.beginPath(); c.moveTo(x0, y + 10); c.lineTo(x1, y); c.stroke(); } for (let k = 0; k <= 4; k++) { const xx = x0 + ((x1 - x0) * k) / 4; c.beginPath(); c.moveTo(xx, gy - h + (4 - k) * 3); c.lineTo(xx, gy); c.stroke(); }
  c.fillStyle = col; c.globalAlpha = 0.18; c.fillRect(Math.min(x0, x1), gy - h, Math.abs(x1 - x0), h); c.restore();
}
function sbPost(c, x, h) { const gy = NJ.GY; c.save(); c.lineCap = 'round'; c.strokeStyle = BM_INK; c.lineWidth = 16; c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - h); c.lineTo(x + (x < 800 ? -70 : 70), gy - h); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.stroke(); c.restore(); }
function sbBalls(c, g, st, T) { for (const b of st.B || []) if (b.h < 0) sbShadow(c, g, st, b); for (const b of st.B || []) sbBall(c, b, T, b.k); }
const SB_BLOCK = (f, dir) => (f.s === 'idle' || f.s === 'block' || f.s === 'crouch') && f.gnd && f.face === -dir && f.ix * f.face < 0.3;

/* =================================== KUNGFOOT =================================== */
sbGame({
  id: 'kungfoot', name: 'Kungfoot', icon: '⚽', grad: ['#3fd16a', '#0f4a2a'], tag: 'Foot + baston : frappe le ballon, cogne l’adversaire',
  how: 'Deux cages, un ballon qui rebondit partout (murs et plafond). Tes coups frappent le ballon : 👊 tir tendu, 🦶 tir en cloche, enchaîne les combos pour une frappe de feu qui renverse le gardien. En l’air : ↑+👊 retourné, ↓+🦶 frappe plongeante. Tu peux aussi cogner l’adversaire pour le sonner et lui piquer l’action. Joystick : ←→ courir, ↑ sauter (double saut), ↓ s’accroupir. Premier à 5 buts ou meilleur score après 2 minutes (but en or en cas d’égalité). Bonus : double ballon, ballon géant, ballon de feu. Seul : 30 niveaux.',
  BALL: 'foot', BR: 27, BG: 1700, REST: 0.78, GOALS: 5, TIME: 120, ARS: [6, 0, 1, 5, 2, 3], GH: 250, GOALX: [70, 1530],
  PL: [[], [[640, 960, 440]], [[220, 440, 470], [1160, 1380, 470]]],
  level: (n) => sbLevel(n, { goals: 3, time: 90 }),
  itemPick: sbPick(['double', 'giant', 'fireb', 'speed', 'power', 'star']), bonusApply: sbBonus,
  ballWalls(st, b) {
    const gm = NJ.GY - this.GH;
    for (const [wx, s] of [[70, -1], [1530, 1]]) {
      const inside = s < 0 ? b.x - b.r < wx : b.x + b.r > wx;
      if (inside && b.y - b.r < gm) { /* au-dessus de la barre : mur */ if (s < 0) { b.x = wx + b.r; b.vx = Math.abs(b.vx) * this.REST; } else { b.x = wx - b.r; b.vx = -Math.abs(b.vx) * this.REST; } this.boing(st, b); }
      const px = wx, py = gm, dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy); if (d < b.r + 8 && d > 0) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; } b.x = px + nx * (b.r + 8); b.y = py + ny * (b.r + 8); this.boing(st, b); }
    }
    if (b.x < 34 && b.y > gm) this.score(st, 1, 1, 'BUT !', 120, NJ.GY - 120);
    else if (b.x > 1566 && b.y > gm) this.score(st, 0, 1, 'BUT !', 1480, NJ.GY - 120);
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.4; } if (b.x + b.r > 1600) { b.x = 1600 - b.r; b.vx = -Math.abs(b.vx) * 0.4; }
  },
  rules(st, dt) { sbTimers(st, dt); },
  drawWorld(c, st, T) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(797, NJ.GY + 2, 6, 40); c.beginPath(); c.ellipse(800, NJ.GY + 20, 120, 16, 0, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.stroke(); sbGoalDraw(c, 70, -1, this.GH, T, this.TEAM[0].c); sbGoalDraw(c, 1530, 1, this.GH, T, this.TEAM[1].c); },
  drawFront(c, st, T) { sbBalls(c, this, st, T); sbPost(c, 70, this.GH); sbPost(c, 1530, this.GH); },
});

/* =================================== BOUMSKET =================================== */
const BK = { RY: 360, L: [120, 200], R: [1400, 1480], BL: 98, BR: 1502 };
sbGame({
  id: 'boumsket', name: 'Boumsket', icon: '🏀', grad: ['#ff8a2a', '#5a1a0a'], tag: 'Basket + baston : dunks qui font BOUM',
  how: 'Passe sur le ballon pour le prendre. Avec le ballon : 🦶 tire vers le panier adverse (de loin, 3 points), 👊 en l’air près du panier = DUNK qui fait trembler l’arène, 👊 au sol = passe à un coéquipier. Sans le ballon : cogne le porteur pour lui faire lâcher, saute et frappe pour contrer un tir. 24 secondes pour tirer, sinon le ballon change de camp. Premier à 21 points ou meilleur score après 2 minutes. Seul : 30 niveaux.',
  BALL: 'basket', BR: 24, BG: 1900, REST: 0.78, HOLD: 1, GRAB: 1100, BHURT: 1500, GOALS: 21, TIME: 120, ARS: [1, 5, 0, 6, 3], STEAL: 'Volé !', UNITS: 'premier à',
  PL: [[], [[640, 960, 470]]],
  level: (n) => sbLevel(n, { goals: 12, time: 100 }),
  itemPick: sbPick(['spring', 'fireb', 'speed', 'power', 'star']), bonusApply: sbBonus,
  hoop(t) { return t === 0 ? { x: 1440, rim: BK.R, board: BK.BR, s: 1 } : { x: 160, rim: BK.L, board: BK.BL, s: -1 }; }, /* panier attaqué par l'équipe t */
  reset(st, side) { const b = this.newBall(800, 300); st.B.push(b); if (side >= 0) { const f = st.F.filter((q) => q.team === side).sort((a, q) => Math.abs(a.x - 800) - Math.abs(q.x - 800))[0]; if (f) { b.h = f.id; b.lt = f.team; b.last = f.id; } } st.poss = side; st.shotT = 24; },
  ballWalls(st, b, py) {
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * this.REST; } if (b.x + b.r > 1600) { b.x = 1600 - b.r; b.vx = -Math.abs(b.vx) * this.REST; }
    for (const t of [0, 1]) {
      const H = this.hoop(t);
      /* panneau */ const bx = H.board; if (b.y > 210 && b.y < 420 && Math.abs(b.x - bx) < b.r + 6) { b.x = bx + (b.x < bx ? -1 : 1) * (b.r + 6); b.vx = -b.vx * 0.6; this.boing(st, b); }
      /* bords du cercle */ for (const px of H.rim) { const dx = b.x - px, dy = b.y - BK.RY, d = Math.hypot(dx, dy); if (d < b.r + 5 && d > 0) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; } b.x = px + nx * (b.r + 5); b.y = BK.RY + ny * (b.r + 5); this.boing(st, b); } }
      /* panier ! */ if (b.vy > 0 && py <= BK.RY && b.y > BK.RY && b.x > H.rim[0] + 6 && b.x < H.rim[1] - 6) { const pts = b.shot && b.shot.t === t ? (Math.abs(b.shot.x - H.x) > 560 ? 3 : 2) : 2; this.score(st, t, pts, pts === 3 ? '3 POINTS !' : 'PANIER !', H.x, BK.RY); }
    }
  },
  rules(st, dt) {
    sbTimers(st, dt);
    const b = st.B[0]; if (!b) return; const h = this.holder(st, b);
    if (h && h.team !== st.poss) { st.poss = h.team; st.shotT = 24; }
    if (h && st.poss >= 0 && !st.pause) { st.shotT -= dt; if (st.shotT <= 0) { this.ev(st, 'txt', { x: Math.round(h.x), y: Math.round(h.y - 200), txt: '24 SECONDES !', col: '#ff6a6a' }); const o = this.foes(st, h)[0]; if (o) { b.h = o.id; b.lt = o.team; } st.poss = o ? o.team : -1; st.shotT = 24; fx('njwarn'); } }
  },
  holdAct(st, f, b, btn) {
    const H = this.hoop(f.team), dist = Math.abs(H.x - f.x);
    if (btn === 'P' && !f.gnd && dist < 240 && f.y < NJ.GY - 40) { /* DUNK */
      b.h = -1; b.x = H.x; b.y = BK.RY - 10; b.vx = 0; b.vy = 300; b.shot = { t: f.team, x: H.x }; f.vy = -600; f.s = 'atk'; f.t = 0; f.atk = { n: 'slam', t: 0.1, hit: {} };
      st.shk = 1; this.ev(st, 'boom', { x: H.x, y: BK.RY }); this.ev(st, 'txt', { x: H.x, y: BK.RY - 120, txt: 'BOUM !', col: '#ffb43a', s: 1.5 }); fx('boom'); this.score(st, f.team, 2, 'DUNK !', H.x, BK.RY); return true;
    }
    if (btn === 'P' && f.gnd) { const m = this.mates(st, f).filter((q) => !q.out).sort((a, q) => Math.abs(a.x - f.x) - Math.abs(q.x - f.x))[0]; if (!m) return false; b.h = -1; b.ng = f.id; b.ngT = 0.4; this.throwTo(b, m.x, m.y - 100, 120); f.s = 'atk'; f.t = 0; f.atk = { n: 'pass', t: 0, hit: {} }; fx('swish'); return true; }
    if (btn === 'K' || btn === 'P') { /* tir : arc vers le panier, précision selon la distance */
      const acc = f.bot ? 1 - f.sk * 0.85 : 0.35, err = rnd(-1, 1) * Math.max(0, dist - 260) * 0.06 * acc;
      b.h = -1; b.ng = f.id; b.ngT = 0.4; b.shot = { t: f.team, x: f.x }; b.y = f.y - 150; this.throwTo(b, H.x + err, BK.RY - 6, 150 + dist * 0.18);
      f.s = 'atk'; f.t = 0; f.atk = { n: 'shoot', t: 0, hit: {} }; fx('swish'); st.shotT = 24; return true;
    }
    return false;
  },
  botPlan(st, f) {
    const b = st.B[0]; if (!b) return; const H = this.hoop(f.team), dir = H.s, h = this.holder(st, b);
    if (h === f) {
      const dist = Math.abs(H.x - f.x), o = this.foes(st, f).find((q) => Math.abs(q.x - f.x) < 140);
      if (dist < 300) { f.ix = dir; if (f.gnd) { f.jq = 0.12; f.pressAir = 'P'; f.wantUp = 1; } return; }
      if (o && this.mates(st, f).length && Math.random() < 0.3) { f.bq.push(['P', 0]); return; }
      if (dist < 700 && Math.random() < 0.25 + f.sk * 0.3) { f.ix = 0; f.face = dir; f.bq.push(['K', 0]); return; }
      f.ix = dir; if (o && f.gnd && Math.random() < 0.25) f.jq = 0.12; return;
    }
    if (h && h.team === f.team) { this.goTo(f, H.x - dir * 380, 60); return this.botBrawl(st, f); }
    if (h) { this.goTo(f, h.x, 50); if (Math.abs(h.x - f.x) < 110 && Math.abs(h.y - f.y) < 90 && Math.random() < 0.4 + f.sk * 0.5) { f.face = Math.sign(h.x - f.x) || 1; f.bq.push([Math.random() < 0.6 ? 'P' : 'K', 0]); } return; }
    this.goTo(f, b.x, 20); if (b.y < f.y - 180 && Math.abs(b.x - f.x) < 160 && f.gnd) { f.jq = 0.12; if (b.shot && b.shot.t !== f.team && Math.random() < f.sk) f.pressAir = 'P'; }
  },
  drawWorld(c, st, T) {
    const gy = NJ.GY; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; for (const x of [160 + 560, 1440 - 560]) { c.beginPath(); c.moveTo(x, gy + 4); c.lineTo(x, gy + 40); c.stroke(); } c.beginPath(); c.ellipse(800, gy + 22, 110, 15, 0, 0, TAU); c.stroke();
    for (const t of [0, 1]) { const H = this.hoop(t), bx = H.board, s = H.s; c.fillStyle = BM_INK; c.fillRect(bx + s * 10 - 8, 380, 16, gy - 380); c.fillRect(bx + s * 10 - 30, gy - 10, 60, 14); c.fillStyle = '#5a6070'; c.fillRect(bx + s * 10 - 5, 384, 10, gy - 384);
      c.fillStyle = BM_INK; rr(c, bx - 9, 205, 18, 220, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.92)'; rr(c, bx - 6, 208, 12, 214, 4); c.fill(); c.fillStyle = this.TEAM[t].c; c.fillRect(bx - 6, 300, 12, 70); }
  },
  drawFront(c, st, T) {
    sbBalls(c, this, st, T);
    for (const t of [0, 1]) { const H = this.hoop(t), [a, b2] = H.rim; c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; for (let k = 0; k <= 5; k++) { const x = a + ((b2 - a) * k) / 5; c.beginPath(); c.moveTo(x, BK.RY); c.lineTo(a + 14 + ((b2 - a - 28) * k) / 5, BK.RY + 60); c.stroke(); } for (let y = 1; y <= 3; y++) { c.beginPath(); c.moveTo(a + y * 4, BK.RY + y * 15); c.lineTo(b2 - y * 4, BK.RY + y * 15); c.stroke(); }
      c.strokeStyle = BM_INK; c.lineWidth = 10; c.beginPath(); c.moveTo(a, BK.RY); c.lineTo(b2, BK.RY); c.moveTo(H.board, BK.RY); c.lineTo(t === 0 ? b2 : a, BK.RY); c.stroke(); c.strokeStyle = '#ff5a1a'; c.lineWidth = 6; c.stroke(); c.restore(); }
    if (st.poss >= 0 && st.B[0] && st.B[0].h >= 0) { const h = this.holder(st, st.B[0]); if (h) { c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillStyle = st.shotT < 6 ? '#ff6a6a' : '#fff'; c.lineWidth = 5; c.strokeStyle = BM_INK; const t = Math.ceil(st.shotT) + ' s'; c.strokeText(t, h.x, h.y - 230 * (h.sz || 1)); c.fillText(t, h.x, h.y - 230 * (h.sz || 1)); } }
  },
});

/* =================================== VOLLEY-BAM =================================== */
const VB = { NX: 800, NT: 440 };
sbGame({
  id: 'volleybam', name: 'Volley-Bam', icon: '🏐', grad: ['#ffd84a', '#1a6ad8'], tag: 'Volley + baston : les smashs renversent',
  how: 'Chaque camp défend sa moitié. Ballon au sol dans ton camp = point pour l’adversaire. 👊 au sol = manchette (la balle monte), 🦶 au sol = lob par-dessus le filet, en l’air 🦶 ou 👊 = SMASH (si tu es assez haut). Un smash qui touche un joueur le renverse : BAM ! Reste en garde (sans bouger) près du filet pour faire un contre. Attention : le filet est électrique, et tous les 3 points la balle devient une bombe à mèche : là où elle explose, on perd le point. Bonus : balle de feu, balle géante, double balle, filet plus haut. Premier à 11 points. Seul : 30 niveaux.',
  BALL: 'volley', BR: 30, BG: 1250, REST: 0.8, BF: 0.5, GOALS: 11, TIME: 180, BHURT: 1050, ARS: [2, 6, 0, 4, 5], GOLD: 'POINT EN OR !', UNITS: 'premier à',
  PL: [[]],
  level: (n) => sbLevel(n, { goals: 7, time: 150, team: 2 }), MINTEAM: 2,
  itemPick: sbPick(['double', 'giant', 'fireb', 'net', 'speed', 'star']),
  bonusApply(st, f, k) { if (k === 'net') { st.netUp = 10; return true; } return sbBonus.call(this, st, f, k); },
  netTop(st) { return VB.NT - (st.netUp > 0 ? 110 : 0); },
  clampF(st, f) { if (st.tm !== 'team' && !this.FFA) return; const s = f.team === 0 ? -1 : 1; if (s < 0 && f.x > VB.NX - 18) { f.x = VB.NX - 18; f.vx = Math.min(0, f.vx); } if (s > 0 && f.x < VB.NX + 18) { f.x = VB.NX + 18; f.vx = Math.max(0, f.vx); } },
  reset(st, side) {
    const srv = st.srv === undefined ? (side < 0 ? 0 : side) : st.srv, bomb = (st.sc[0] + st.sc[1]) % 3 === 2;
    const b = this.newBall(srv === 0 ? 420 : 1180, 260, bomb ? { k: 'bomb', fuse: 9 } : {}); b.g = this.BG * 0.6; st.B.push(b);
    if (bomb) this.ev(st, 'txt', { x: 800, y: 300, txt: '💣 BALLE BOMBE !', col: '#ffb43a', s: 1.2 });
  },
  point(st, team, txt, x, y) { st.srv = team; this.score(st, team, 1, txt || 'POINT !', x, y); },
  onFloor(st, b) { if (st.pause > 0) return; if (b.k === 'bomb') this.boom(st, { x: b.x, y: b.y, tm: -1, o: -1 }); this.point(st, b.x < VB.NX ? 1 : 0, b.k === 'bomb' ? 'BOUM !' : 'POINT !', b.x, NJ.GY - 60); },
  ballWalls(st, b, py) {
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * this.REST; } if (b.x + b.r > 1600) { b.x = 1600 - b.r; b.vx = -Math.abs(b.vx) * this.REST; }
    const nt = this.netTop(st);
    if (b.y + b.r > nt && Math.abs(b.x - VB.NX) < b.r + 8) {
      if (py + b.r <= nt + 6 && b.vy > 0) { b.y = nt - b.r; b.vy = -Math.abs(b.vy) * 0.6; } /* sur la bande */
      else { b.x = VB.NX + Math.sign(b.x - VB.NX || 1) * (b.r + 8); b.vx = -b.vx * 0.45; }
      this.boing(st, b);
    }
  },
  kickAdj(st, a, b, A, vx, vy, n) {
    const dir = a.team === 0 ? 1 : -1, nt = this.netTop(st);
    b.g = this.BG; if (b.k === 'bomb') b.g = this.BG * 0.9;
    if (!a.gnd && b.y < nt + 40 && (A.air || n === 'flyk')) { /* SMASH */ const tx = VB.NX + dir * rnd(180, 600); const t = Math.abs(tx - b.x) / 1350; return [dir * 1350 * (a.bf.p > 0 ? 1.2 : 1), (NJ.GY - b.y) / Math.max(0.15, t) - 0.5 * this.BG * t]; }
    if (n === 'aupper' || n === 'upper') return [dir * 180, -1350];
    if (n[0] === 'k' || n === 'round' || n === 'sweep' || n === 'knee') { /* lob par-dessus le filet */ const tx = VB.NX + dir * rnd(250, 600); this.throwTo(b, tx, NJ.GY - 40, Math.max(120, b.y - nt + 160)); return [b.vx, b.vy]; }
    return [dir * rnd(120, 300), -1180]; /* manchette */
  },
  onKick(st, a, b, A) { if (!a.gnd && Math.abs(b.vx) > 1000) { b.fire = Math.max(b.fire, 1.2); this.ev(st, 'txt', { x: Math.round(b.x), y: Math.round(b.y - 60), txt: 'SMASH !', col: '#ffb43a' }); } },
  ballBody(st, b, f, a) { /* contre au filet */ const dir = Math.sign(b.vx) || 1; if (SB_BLOCK(f, dir) && Math.abs(f.x - VB.NX) < 200) { b.vx = -dir * 620; b.vy = 280; b.lt = f.team; b.last = f.id; this.ev(st, 'txt', { x: Math.round(f.x), y: Math.round(f.y - 210), txt: 'CONTRE !', col: '#7fe8ff' }); fx('njblk'); return true; } return false; },
  rules(st, dt) {
    sbTimers(st, dt); if (st.netUp > 0) st.netUp -= dt;
    for (const b of st.B) if (b.y + b.r >= NJ.GY - 1 && Math.abs(b.vy) < 150 && !st.pause) this.onFloor(st, b);
    for (const b of st.B) if (b.k === 'bomb' && !st.pause) { b.fuse -= dt; if (b.fuse <= 0) { this.boom(st, { x: b.x, y: b.y, tm: -1, o: -1 }); this.point(st, b.x < VB.NX ? 1 : 0, 'BOUM !', b.x, b.y); } }
    /* filet électrique */
    for (const f of st.F) if (!f.out && Math.abs(f.x - VB.NX) < 22 && f.y > this.netTop(st) && f.inv <= 0 && !(f.s in SB_HURT)) { this.hit(st, null, f, { dmg: 6, kb: [380, -420], down: 1, sfx: 'njzap' }, VB.NX, f.y - 90, f.x < VB.NX ? -1 : 1, 1); f.inv = 0.6; this.ev(st, 'txt', { x: VB.NX, y: Math.round(f.y - 200), txt: 'ZAP !', col: '#7fe8ff' }); fx('njzap'); }
  },
  botPlan(st, f) {
    const dir = f.team === 0 ? 1 : -1, mySide = (x) => (x - VB.NX) * dir < 0;
    let b = null, bt = 1e9; for (const q of st.B) { const t = this.landT(q); if (t < bt) { bt = t; b = q; } } if (!b) return;
    const land = clamp(b.x + b.vx * Math.min(bt, 2), 40, 1560), home = VB.NX - dir * 380;
    const mates = this.mates(st, f), mine = !mates.some((m) => Math.abs(m.x - land) + 30 < Math.abs(f.x - land));
    if (!mySide(land) && !mySide(b.x)) { this.goTo(f, home + (mates.length ? (f.id % 2 ? -1 : 1) * 120 : 0), 40); if (Math.random() < f.sk * 0.3 && Math.abs(f.x - VB.NX) < 220) f.ix = 0; return; }
    if (!mine) { this.goTo(f, VB.NX - dir * 200, 40); return; }
    this.goTo(f, land - dir * 20, 18);
    const dx = Math.abs(b.x - f.x), dy = f.y - b.y;
    if (dx < 110 && dy < 260 && dy > 40) { f.face = dir; f.bq.push([Math.random() < 0.65 ? 'P' : 'K', 0]); }
    else if (dx < 140 && dy >= 260 && dy < 430 && Math.abs(b.x - VB.NX) < 420 && f.gnd && Math.random() < 0.3 + f.sk * 0.6) { f.jq = 0.12; f.pressAir = 'K'; f.face = dir; }
  },
  landT(b) { const g = b.g || this.BG, y = NJ.GY - 140 - b.y, D = b.vy * b.vy + 2 * g * y; return D < 0 ? 0 : (b.vy + Math.sqrt(D)) / g; },
  drawWorld(c, st, T) {},
  drawFront(c, st, T) {
    const nt = this.netTop(st), gy = NJ.GY, zap = 0.5 + 0.5 * Math.sin(T * 30);
    c.fillStyle = BM_INK; c.fillRect(VB.NX - 9, nt - 30, 18, gy - nt + 30); c.fillStyle = '#d9d9e0'; c.fillRect(VB.NX - 6, nt - 30, 12, gy - nt + 30);
    c.fillStyle = 'rgba(20,20,30,.25)'; c.fillRect(VB.NX - 14, nt, 28, 170); c.strokeStyle = `rgba(120,230,255,${0.5 + zap * 0.5})`; c.lineWidth = 2; c.beginPath(); for (let y = nt; y <= nt + 170; y += 12) { c.moveTo(VB.NX - 14, y); c.lineTo(VB.NX + 14, y); } c.stroke();
    c.save(); c.shadowColor = '#7fe8ff'; c.shadowBlur = 16; c.fillStyle = '#ffffff'; c.fillRect(VB.NX - 16, nt - 6, 32, 8); c.restore();
    sbBalls(c, this, st, T);
    for (const b of st.B) if (b.k === 'bomb') { c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = b.fuse < 3 ? '#ff4a4a' : '#fff'; c.lineWidth = 6; c.strokeStyle = BM_INK; const t = Math.ceil(b.fuse); c.strokeText(t, b.x, b.y - 52); c.fillText(t, b.x, b.y - 52); }
  },
});

/* =================================== BALLE AUX PRISONNIERS =================================== */
SB_ATK.catch = { s: 0, a: 0.4, r: 0.12 }; SB_ATK.dodge = { s: 0, a: 0.32, r: 0.12 };
SB_POSE.catch = [{ fa1: 1.45, fa2: 0.5, ba1: 1.35, ba2: 0.6, lean: -0.05, fl1: 0.5, fl2: 0.7, bl1: -0.4, bl2: 0.6 }, { fa1: 1.45, fa2: 0.5, ba1: 1.35, ba2: 0.6, lean: -0.05, fl1: 0.5, fl2: 0.7, bl1: -0.4, bl2: 0.6 }];
SB_POSE.dodge = [Object.assign({}, BM_CROUCH, { lean: 0.9 }), Object.assign({}, BM_CROUCH, { lean: 1.1, fl1: 1.6, fl2: 2.5 })];
sbGame({
  id: 'prisonniers', name: 'Balle aux prisonniers', icon: '🔴', grad: ['#e8323c', '#3a0a1a'], tag: 'Lance, esquive, attrape… et libère les tiens',
  how: 'Chaque équipe reste dans son camp. Passe sur un ballon pour le prendre, puis 👊 = lancer tendu (vers l’adversaire que tu regardes), 🦶 = lancer en cloche. Un joueur touché par un ballon lancé (avant qu’il ne touche le sol ou un mur) part en prison, derrière le camp adverse. Sans ballon : 👊 = ATTRAPER (tends les bras juste quand le ballon arrive : tu ne vas pas en prison et tu gardes le ballon), 🦶 = roulade d’esquive. Tu peux aussi sauter ou t’accroupir pour éviter. En prison, ramasse les ballons qui sortent derrière l’adversaire : touche quelqu’un et tu es libéré ! L’équipe dont tous les joueurs sont en prison perd la manche. 2 manches gagnantes. Seul : 30 niveaux avec tes coéquipiers.',
  BALL: 'dodge', BR: 22, BG: 1700, REST: 0.55, BF: 0.2, HOLD: 1, GRAB: 700, BHURT: 99999, TIME: 120, STEAL: 'Lâché !', ARS: [0, 1, 5, 6, 4], target: 2, UNIT: 0, MINTEAM: 3,
  PL: [[]],
  level: (n) => sbLevel(n, { goals: 1, time: 120, team: 3 }),
  itemPick: sbPick(['speed', 'star']),
  jailX(t) { return t === 0 ? [1470, 1570] : [30, 130]; }, /* prison des joueurs de l'équipe t (derrière l'adversaire) */
  clampF(st, f) { if (f.jail) { const [a, b] = this.jailX(f.team); if (f.x < a) { f.x = a; f.vx = Math.max(0, f.vx); } if (f.x > b) { f.x = b; f.vx = Math.min(0, f.vx); } return; } if (f.team === 0) { if (f.x > 770) { f.x = 770; f.vx = Math.min(0, f.vx); } if (f.x < 160) { f.x = 160; f.vx = Math.max(0, f.vx); } } else { if (f.x < 830) { f.x = 830; f.vx = Math.max(0, f.vx); } if (f.x > 1440) { f.x = 1440; f.vx = Math.min(0, f.vx); } } },
  spawnX(st, f, k) { return f.jail ? (f.team === 0 ? 1520 : 80) : f.team === 0 ? 600 - k * 150 : 1000 + k * 150; },
  onPlace(st, f) { if (st.newRound) f.jail = 0; },
  kickoff(st, side) { st.newRound = 1; this.place(st); st.newRound = 0; st.B = [this.newBall(800, 200), this.newBall(480, 200), this.newBall(1120, 200)]; },
  canGrab(st, f, b) { return !b.live || b.live === f.team + 1; },
  onFloor(st, b) { b.live = 0; },
  ballWalls(st, b) { if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.4; b.live = 0; } if (b.x + b.r > 1600) { b.x = 1600 - b.r; b.vx = -Math.abs(b.vx) * 0.4; b.live = 0; } if (b.y < 120 && b.vy < 0) { b.vy = Math.abs(b.vy) * 0.5; } },
  ballBody() { return true; },
  /* pas de coups au corps : 👊 = attraper, 🦶 = roulade */
  preAtk(st, f, btn) {
    const b = this.held(st, f); if (b) return this.holdAct(st, f, b, btn);
    if (!f.gnd) return true;
    if (btn === 'P') { f.s = 'atk'; f.t = 0; f.atk = { n: 'catch', t: 0, hit: {} }; f.catchT = 0.4; f.vx *= 0.2; }
    else { f.s = 'atk'; f.t = 0; f.atk = { n: 'dodge', t: 0, hit: {} }; f.vx = (f.ix ? Math.sign(f.ix) : -f.face) * 620; f.inv = Math.max(f.inv, 0.32); fx('njwh'); }
    return true;
  },
  rules(st, dt) {
    for (const f of st.F) if (f.catchT > 0) f.catchT -= dt;
    /* ballon lancé qui touche un adversaire */
    for (const b of st.B) {
      if (!b.live || b.h >= 0) continue; const T = b.live - 1;
      for (const f of st.F) {
        if (f.team === T || f.out || f.jail || f.jailT > 0) continue; const B = this.box(f);
        if (b.x + b.r < B[0] || b.x - b.r > B[1] || b.y + b.r < B[2] || b.y - b.r > B[3]) continue;
        const a = st.F.find((q) => q.id === b.last), dir = Math.sign(b.vx) || 1;
        if (f.catchT > 0 && f.face === -dir && !this.held(st, f)) { /* attrapé ! */ b.live = 0; b.h = f.id; b.lt = f.team; b.last = f.id; f.catchT = 0; this.ev(st, 'txt', { x: Math.round(f.x), y: Math.round(f.y - 210), txt: 'ATTRAPÉ !', col: '#7dff6a' }); fx('njpick'); }
        else if (f.inv > 0) continue; /* roulade : le ballon passe */
        else { b.live = 0; b.vx = -b.vx * 0.3; b.vy = -300; this.hit(st, a, f, { dmg: 8, kb: [300, -300], down: 1, sfx: 'njh' }, b.x, b.y, dir, 1); this.toJail(st, f, 0.9); if (a && a.jail) { a.jail = 0; a.x = a.team === 0 ? 400 : 1200; a.y = -60; a.gnd = 0; a.s = 'fall'; a.inv = 1; this.ev(st, 'txt', { x: Math.round(a.x), y: 300, txt: 'LIBÉRÉ !', col: '#7dff6a' }); fx('njbon'); } }
        break;
      }
    }
    for (const f of st.F) if (f.jailT > 0) { f.jailT -= dt; if (f.jailT <= 0) { f.jail = 1; this.dropBall(st, f); f.x = f.team === 0 ? 1520 : 80; f.y = -60; f.gnd = 0; f.s = 'fall'; f.inv = 0.6; } }
    /* un ballon qui reste longtemps immobile hors de portée revient au milieu */
    for (const b of st.B) { if (b.h >= 0 || Math.hypot(b.vx, b.vy) > 40) { b.idle = 0; continue; } b.idle = (b.idle || 0) + dt; const reach = st.F.some((f) => !f.out && (f.jail ? (f.team === 0 ? b.x > 1440 : b.x < 160) : f.team === 0 ? b.x < 790 : b.x > 810)); if (b.idle > (reach ? 12 : 2)) { b.x = 800; b.y = 160; b.vx = rnd(-200, 200); b.vy = 0; b.idle = 0; b.live = 0; } }
    st.sc = [st.F.filter((f) => f.team === 0 && !f.jail && !(f.jailT > 0)).length, st.F.filter((f) => f.team === 1 && !f.jail && !(f.jailT > 0)).length];
  },
  toJail(st, f, delay) { if (f.jail || f.jailT > 0) return; f.jailT = delay || 0.05; this.ev(st, 'txt', { x: Math.round(f.x), y: Math.round(f.y - 180), txt: 'EN PRISON !', col: '#ff5d73' }); fx('njko'); st.shk = 0.6; },
  endRule(st) {
    if (st.sc[0] === 0 || st.sc[1] === 0) { st.res = st.sc[0] === 0 ? 1 : 0; st.endT = 1.8; this.ev(st, 'goal', { txt: 'VICTOIRE !', col: this.TEAM[st.res].c, x: 800, y: 400 }); return true; }
    if (st.clock <= 0) { st.res = st.sc[0] === st.sc[1] ? -1 : st.sc[0] > st.sc[1] ? 0 : 1; st.endT = 1.6; this.ev(st, 'goal', { txt: 'TEMPS !', col: '#ffd84a', x: 800, y: 400 }); return true; }
    return false;
  },
  finish(st) {
    if (st.solo) return SPORT_MOTEUR.finish.call(this, st);
    const res = st.res; if (res < 0) { win(st, [], 'Égalité ! Manche à rejouer', 2.4, false); return; }
    win(st, st.F.filter((f) => f.team === res && f.seat >= 0).map((f) => f.seat), sbWins(this.teamName(st, res), 0) + ' la manche !', 2.6);
  },
  /* lancer : vers l'adversaire que l'on regarde (le joueur choisit la cible en se tournant) */
  holdAct(st, f, b, btn) {
    const foes = this.foes(st, f).filter((q) => !q.jail && !(q.jailT > 0)); if (!foes.length) return true;
    const ahead = foes.filter((q) => (q.x - f.x) * f.face > 0), pool = ahead.length ? ahead : foes;
    let tg = pool[0], bd = 1e9; for (const q of pool) { const d = Math.abs(q.x - f.x) + (f.bot ? 0 : Math.abs(q.y - f.y)); if (d < bd) { bd = d; tg = q; } }
    if (!ahead.length) f.face = Math.sign(tg.x - f.x) || 1;
    const err = f.bot ? (1 - f.sk) * rnd(-70, 70) + rnd(-25, 25) : rnd(-15, 15), lead = f.bot ? tg.vx * (Math.abs(tg.x - f.x) / 1150) * f.sk : 0;
    b.h = -1; b.ng = f.id; b.ngT = 0.5; b.live = f.team + 1; b.last = f.id; b.lt = f.team; b.y = f.y - 115; b.x = f.x + f.face * 30;
    if (btn === 'P') this.throwTo(b, tg.x + lead, tg.y - 90 + err, 0, 1150); else this.throwTo(b, tg.x + lead + err, tg.y - 70, 230);
    f.s = 'atk'; f.t = 0; f.atk = { n: 'pass', t: 0, hit: {} }; fx('swish'); return true;
  },
  botPlan(st, f) {
    const mine = this.held(st, f);
    /* ballon qui arrive : attraper, sauter, s'accroupir ou rouler */
    for (const b of st.B) {
      if (!b.live || b.live === f.team + 1 || f.jail) continue; const dx = f.x - b.x; if (Math.sign(b.vx) !== Math.sign(dx)) continue; const t = Math.abs(dx) / Math.max(200, Math.abs(b.vx)); if (t > 0.6) continue;
      const yAt = b.y + b.vy * t + 0.5 * this.BG * t * t, r = Math.random();
      if (r > 0.25 + f.sk * 0.7) break; /* trop lent pour réagir */
      if (!mine && t < 0.35 && r < f.sk * 0.45) { f.face = Math.sign(b.x - f.x) || 1; f.ix = 0; f.bq.push(['P', 0]); return; }
      if (yAt < f.y - 110 && r < 0.6) { f.iy = 1; f.ix = 0; return; }
      if (yAt > f.y - 90 && f.gnd && r < 0.55) { f.jq = 0.12; return; }
      if (!mine) { f.bq.push(['K', 0]); return; }
      break;
    }
    if (mine) { f.holdT = (f.holdT || 0) + 0.2; if (f.holdT > rnd(0.4, 1.4) - f.sk * 0.3) { f.holdT = 0; f.ix = 0; f.bq.push([Math.random() < 0.65 ? 'P' : 'K', 0]); } else f.ix = (Math.random() - 0.5) * 1.2; return; }
    f.holdT = 0;
    let best = null, bd = 1e9; for (const b of st.B) { if (b.h >= 0 || (b.live && b.live !== f.team + 1)) continue; const ok = f.jail ? (f.team === 0 ? b.x > 1450 : b.x < 150) : f.team === 0 ? b.x < 785 : b.x > 815; if (!ok) continue; const d = Math.abs(b.x - f.x); if (d < bd) { bd = d; best = b; } }
    if (best && this.mates(st, f).some((m) => !m.jail === !f.jail && Math.abs(m.x - best.x) + 30 < bd)) best = null; /* un coéquipier y va déjà */
    if (best) this.goTo(f, best.x, 10); else if (Math.random() < 0.3) this.goTo(f, f.jail ? (f.team === 0 ? 1520 : 80) : (f.team === 0 ? 300 : 1300) + rnd(-180, 180), 40);
  },
  hudSub(st) { return (st.solo ? 'NIVEAU ' + st.lv + ' · ' : '') + 'joueurs encore libres'; },
  chip(c, st, f, x, y) { if (f.jail) { c.font = `900 13px ${FONT}`; c.fillStyle = '#ff5d73'; c.textAlign = 'center'; c.fillText('PRISON', x, y + 58); } },
  drawWorld(c, st, T) { const gy = NJ.GY; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(796, gy, 8, 60); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(770, gy, 60, 60); for (const [a, b, col] of [[0, 150, this.TEAM[1].c], [1450, 1600, this.TEAM[0].c]]) { c.fillStyle = col; c.globalAlpha = 0.25; c.fillRect(a, gy, b - a, 60); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(a === 0 ? 150 : 1446, gy, 4, 60); emoji(c, '⛓️', (a + b) / 2, gy + 34, 28, 0); } },
  drawFront(c, st, T) { sbBalls(c, this, st, T); for (const f of st.F) { if (f.jail && !f.out) emoji(c, '⛓️', f.x, f.y - 210 * (f.sz || 1), 26, 0); if (f.catchT > 0) { c.save(); c.strokeStyle = '#7dff6a'; c.globalAlpha = 0.7; c.lineWidth = 4; c.beginPath(); c.arc(f.x + f.face * 50, f.y - 100, 30, 0, TAU); c.stroke(); c.restore(); } } },
});

/* =================================== HOCKEY-BAFFES =================================== */
/* le palet se colle à la palette de la crosse : on le conduit, on tire, on se le fait chiper */
SB_ATK.wrist = { s: 0.05, a: 0.05, r: 0.16 }; SB_ATK.slap = { s: 0.12, a: 0.06, r: 0.24 };
SB_POSE.wrist = [{ fa1: 0.2, fa2: 0.5, ba1: 0.5, ba2: 0.7, lean: 0.35 }, { fa1: 1.25, fa2: 0.15, ba1: 1.0, ba2: 0.3, lean: 0.3 }];
SB_POSE.slap = [{ fa1: -1.6, fa2: 0.3, ba1: -1.2, ba2: 0.5, lean: 0.05, fl1: 0.6, fl2: 0.7 }, { fa1: 0.75, fa2: 0.05, ba1: 0.65, ba2: 0.2, lean: 0.5, fl1: 0.8, fl2: 0.9, bl1: -0.6 }];
sbGame({
  id: 'hockeybaf', name: 'Hockey-baffes', icon: '🏒', grad: ['#a8e0ff', '#1a3a6a'], tag: 'Hockey sur glace : ça glisse et ça cogne',
  how: 'Sur la glace, tout glisse ! Passe ta crosse sur le palet : il reste collé à ta palette et tu le conduis. 👊 = tir du poignet (rapide), 🦶 = lancer frappé (armé, surpuissant, en feu). Sans le palet : 👊 ou 🦶 près de la palette adverse pour lui chiper le palet, ou cogne le porteur (une charge en courant l’envoie valser) pour qu’il le lâche. Buts bas de chaque côté. Premier à 5 buts ou meilleur score après 2 minutes. Seul : 30 niveaux.',
  BALL: 'puck', BR: 15, BG: 2600, REST: 0.25, BF: 0.9, ICE: 3.2, TOOL: 'crosse', HOLD: 1, GRAB: 1250, CAMDY: 70, GOALS: 5, TIME: 120, BHURT: 1500, ARS: [4, 1, 5], GH: 175, GOALX: [70, 1530], STEAL: 'Chipé !',
  PL: [[]],
  level: (n) => sbLevel(n, { goals: 3, time: 100 }),
  itemPick: sbPick(['double', 'fireb', 'speed', 'power', 'star']), bonusApply: sbBonus,
  blade(f) { return [f.x + f.face * 92 * (f.sz || 1), NJ.GY - 14]; },
  holdPos(st, f, b) { const [x, y] = this.blade(f); return [x + Math.sin(st.time * 9 || 0) * 6, y]; },
  canGrab(st, f, b) { return b.y > NJ.GY - 60; },
  /* coups : pas de frappe « au poing » sur le palet, tout passe par la palette */
  ballHit(st, a, A, X0, X1, Y0, Y1) {
    const H = (a.atk.hb = a.atk.hb || {}), [bx] = this.blade(a);
    (st.B || []).forEach((b, i) => {
      if (H[i]) return;
      if (b.h >= 0) { const h = this.holder(st, b); if (h && h.team !== a.team && Math.abs(b.x - bx) < 80) { H[i] = 1; this.dropBall(st, h, a.face); b.vx = a.face * 520; b.vy = -60; b.ng = h.id; b.ngT = 0.6; this.ev(st, 'txt', { x: Math.round(b.x), y: Math.round(b.y - 120), txt: 'Chipé !', col: '#7fe8ff', s: 0.8 }); fx('njblk'); } return; }
      if (Math.abs(b.x - bx) < 85 && b.y > a.y - 110) { H[i] = 1; this.kick(st, a, b, this.ATK[a.atk.n] || A); }
    });
  },
  KICK: { jab: [1300, -40], cross: [1400, -40], upper: [700, -420], k1: [1550, -60], k2: [1600, -60], round: [1900, -80], knee: [900, -300], palm: [1400, -40], lowp: [1300, 0], sweep: [1500, -20], dashp: [1650, -40], flyk: [1650, -60], apunch: [1200, 120], aupper: [500, -400], slam: [900, 300], akick: [1400, 80], dive: [1300, 200] },
  holdAct(st, f, b, btn) {
    const slap = btn === 'K';
    b.h = -1; b.ng = f.id; b.ngT = 0.35; b.cd = 0.05; b.lt = f.team; b.last = f.id;
    b.vx = f.face * (slap ? 2050 : 1500) * (f.bf.p > 0 ? 1.2 : 1) + f.vx * 0.4; b.vy = slap ? -260 : -90; b.fire = slap ? 1.2 : 0;
    f.s = 'atk'; f.t = 0; f.atk = { n: slap ? 'slap' : 'wrist', t: 0, hit: {} }; f.vx *= 0.4;
    this.ev(st, 'bhit', { x: Math.round(b.x), y: Math.round(b.y), p: slap ? 1 : 0, txt: slap ? 'SLAP !' : '' }); fx(slap ? 'njh' : 'njk'); st.shk = Math.min(1, st.shk + (slap ? 0.4 : 0.1));
    return true;
  },
  ballWalls(st, b) {
    const gm = NJ.GY - this.GH;
    if (b.x < 64 && b.y > gm) return this.score(st, 1, 1, 'BUT !', 120, NJ.GY - 80); if (b.x > 1536 && b.y > gm) return this.score(st, 0, 1, 'BUT !', 1480, NJ.GY - 80);
    if (b.x - b.r < 70 && b.y < gm) { b.x = 70 + b.r; b.vx = Math.abs(b.vx) * 0.5; this.boing(st, b); } if (b.x + b.r > 1530 && b.y < gm) { b.x = 1530 - b.r; b.vx = -Math.abs(b.vx) * 0.5; this.boing(st, b); }
  },
  rules(st, dt) {
    sbTimers(st, dt);
    /* ramassage à la palette (pas seulement au contact du corps) */
    for (const b of st.B) { if (b.h >= 0 || b.cd > 0 || b.y < NJ.GY - 60 || Math.hypot(b.vx, b.vy) > this.GRAB) continue;
      for (const f of st.F) { if (f.out || f.s in SB_HURT || f.s === 'atk' || b.ng === f.id || this.held(st, f)) continue; const [bx] = this.blade(f); if (Math.abs(b.x - bx) < 46 && f.gnd) { b.h = f.id; b.lt = f.team; b.last = f.id; b.fire = 0; fx('njpick'); break; } } }
  },
  botPlan(st, f) {
    const b = this.nearBall(st, f); if (!b) return; const dir = f.team === 0 ? 1 : -1, goal = dir > 0 ? 1540 : 60, h = this.holder(st, b);
    if (h === f) {
      f.face = dir; const dist = Math.abs(goal - f.x), block = this.foes(st, f).find((q) => (q.x - f.x) * dir > 0 && (q.x - f.x) * dir < 220);
      if (dist < 520 || (block && Math.random() < 0.5) || Math.random() < 0.06 + f.sk * 0.05) { f.ix = 0; f.bq.push([dist > 420 ? 'K' : 'P', 0]); return; }
      f.ix = dir; return;
    }
    if (h && h.team === f.team) { this.goTo(f, h.x + dir * 300, 80); return this.botBrawl(st, f); }
    if (h) { const [bx] = this.blade(h); this.goTo(f, bx - Math.sign(bx - f.x || 1) * 70, 20); if (Math.abs(f.x - h.x) < 200 && Math.random() < 0.3 + f.sk * 0.5) { f.face = Math.sign(h.x - f.x) || 1; f.bq.push([Math.random() < 0.5 ? 'P' : 'K', 0]); } return; }
    /* palet libre : on aligne la palette dessus */
    const closer = this.mates(st, f).some((m) => Math.abs(m.x - b.x) + 40 < Math.abs(f.x - b.x));
    if (closer && Math.random() < 0.7) { this.goTo(f, (b.x + (dir > 0 ? 200 : 1400)) / 2, 60); return; }
    this.goTo(f, b.x - dir * 92, 12); if (Math.abs(b.x - (f.x + dir * 92)) < 60) f.face = dir;
  },
  drawWorld(c, st, T) {
    const gy = NJ.GY; c.save(); const g = c.createLinearGradient(0, gy, 0, gy + 120); g.addColorStop(0, 'rgba(235,248,255,.95)'); g.addColorStop(1, 'rgba(170,215,240,.9)'); c.fillStyle = g; c.fillRect(fitX0() - 400, gy, fitW() + 800, 140);
    c.fillStyle = 'rgba(220,40,60,.6)'; c.fillRect(796, gy, 8, 140); c.fillStyle = 'rgba(40,110,220,.55)'; c.fillRect(530, gy, 8, 140); c.fillRect(1062, gy, 8, 140); c.strokeStyle = 'rgba(40,110,220,.5)'; c.lineWidth = 4; c.beginPath(); c.ellipse(800, gy + 40, 90, 14, 0, 0, TAU); c.stroke();
    c.fillStyle = '#ffffff'; for (let x = 0; x < 1600; x += 200) { c.globalAlpha = 0.25; c.fillRect(x + ((T * 20) % 200), gy + 10, 80, 3); } c.restore();
    sbGoalDraw(c, 70, -1, this.GH, T, this.TEAM[0].c); sbGoalDraw(c, 1530, 1, this.GH, T, this.TEAM[1].c);
    /* qui a le palet : anneau lumineux sous le porteur */
    for (const b of st.B) { const h = this.holder(st, b); if (h) { c.save(); c.strokeStyle = this.TEAM[h.team % 2].c; c.globalAlpha = 0.6 + 0.3 * Math.sin(T * 10); c.lineWidth = 5; c.beginPath(); c.ellipse(b.x, gy + 2, 34, 8, 0, 0, TAU); c.stroke(); c.restore(); } }
  },
  drawFront(c, st, T) { sbBalls(c, this, st, T); for (const x of [70, 1530]) { c.save(); c.strokeStyle = BM_INK; c.lineWidth = 12; c.beginPath(); c.moveTo(x, NJ.GY); c.lineTo(x, NJ.GY - this.GH); c.lineTo(x + (x < 800 ? -60 : 60), NJ.GY - this.GH); c.stroke(); c.strokeStyle = '#e8323c'; c.lineWidth = 7; c.stroke(); c.restore(); } },
});

/* =================================== RUGBY BOURRIN =================================== */
sbGame({
  id: 'rugby', name: 'Rugby bourrin', icon: '🏉', grad: ['#7ad14a', '#3a1a0a'], tag: 'Porte le ballon jusqu’à l’en-but… si tu tiens debout',
  how: 'Ramasse le ballon et cours jusqu’à l’en-but adverse : ESSAI, 5 points ! Tout coup reçu par le porteur lui fait lâcher le ballon : plaque-les ! Avec le ballon : 🦶 passe en arrière à un coéquipier (ou coup de pied par-dessus si personne derrière), 👊 raffut pour repousser. Premier à 30 points ou meilleur score après 2 minutes. Seul : 30 niveaux.',
  BALL: 'rugby', BR: 21, BG: 1800, REST: 0.55, BF: 0.3, HOLD: 1, GRAB: 1300, BHURT: 99999, GOALS: 30, TIME: 120, ARS: [6, 2, 0, 3], STEAL: 'Plaqué !',
  PL: [[]],
  level: (n) => sbLevel(n, { goals: 10, time: 100 }),
  itemPick: sbPick(['speed', 'power', 'star', 'heavy']), bonusApply: sbBonus,
  onFloor(st, b) { b.vx += rnd(-160, 160); b.r2 += rnd(-1, 1); }, /* rebonds imprévisibles */
  onGrab(st, f, b) { f.inv = Math.max(f.inv, 0.45); f.bf.s = Math.max(f.bf.s, 1.2); }, /* le porteur démarre fort */
  ballBody() { return false; },
  rules(st, dt) {
    sbTimers(st, dt); const b = st.B[0]; if (!b) return; const h = this.holder(st, b);
    if (h && !st.pause) { if (h.team === 0 && h.x > 1470) this.score(st, 0, 5, 'ESSAI !', h.x, h.y - 120); else if (h.team === 1 && h.x < 130) this.score(st, 1, 5, 'ESSAI !', h.x, h.y - 120); }
  },
  holdAct(st, f, b, btn) {
    const dir = f.team === 0 ? 1 : -1;
    if (btn === 'K') {
      const m = this.mates(st, f).filter((q) => (q.x - f.x) * dir < -20 && !q.out).sort((a, q) => Math.abs(a.x - f.x) - Math.abs(q.x - f.x))[0];
      b.h = -1; b.ng = f.id; b.ngT = 0.5; b.y = f.y - 110;
      if (m) this.throwTo(b, m.x, m.y - 100, 90); else this.throwTo(b, f.x + dir * 560, NJ.GY - 30, 260);
      f.s = 'atk'; f.t = 0; f.atk = { n: 'pass', t: 0, hit: {} }; fx('swish'); return true;
    }
    return false; /* 👊 : raffut (coup normal) */
  },
  botPlan(st, f) {
    const b = st.B[0]; if (!b) return; const dir = f.team === 0 ? 1 : -1, h = this.holder(st, b);
    if (h === f) {
      const front = this.foes(st, f).filter((q) => (q.x - f.x) * dir > 0 && (q.x - f.x) * dir < 200);
      if (front.length && this.mates(st, f).some((q) => (q.x - f.x) * dir < -40) && Math.random() < 0.35 + f.sk * 0.3) { f.bq.push(['K', 0]); return; }
      if (front.length && Math.random() < 0.4) { f.face = dir; f.bq.push(['P', 0]); }
      f.ix = dir; if (front.length && f.gnd && Math.random() < 0.2) f.jq = 0.12; return;
    }
    if (h && h.team === f.team) { this.goTo(f, h.x - dir * 160, 40); return this.botBrawl(st, f); }
    if (h) { this.goTo(f, h.x, 30); if (Math.abs(h.x - f.x) < 120 && Math.abs(h.y - f.y) < 90 && Math.random() < 0.35 + f.sk * 0.55) { f.face = Math.sign(h.x - f.x) || 1; f.bq.push([Math.random() < 0.5 ? 'P' : 'K', 0]); } return; }
    this.goTo(f, b.x, 10);
  },
  drawWorld(c, st, T) {
    const gy = NJ.GY; for (const [a, b, t] of [[0, 130, 1], [1470, 1600, 0]]) { c.fillStyle = this.TEAM[t].c; c.globalAlpha = 0.3; c.fillRect(a, gy, b - a, 60); c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(a === 0 ? 128 : 1470, gy, 5, 60); c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('ESSAI', (a + b) / 2, gy + 34); }
    for (const x of [75, 1525]) { c.save(); c.strokeStyle = BM_INK; c.lineWidth = 13; c.beginPath(); c.moveTo(x - 50, gy); c.lineTo(x - 50, gy - 460); c.moveTo(x + 50, gy); c.lineTo(x + 50, gy - 460); c.moveTo(x - 50, gy - 200); c.lineTo(x + 50, gy - 200); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.stroke(); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(797, gy, 6, 60);
  },
  drawFront(c, st, T) { sbBalls(c, this, st, T); },
});

/* =================================== KARATÉ-RING (ring qui rétrécit, coups qui envoient loin) =================================== */
const RING_GAME = {
  id: 'karatering', name: 'Karaté-ring', icon: '🥋', grad: ['#ffcf6a', '#7a1a1a'], tag: 'Éjecte-les du ring qui rétrécit',
  how: 'Pas de vie à perdre ici : chaque coup reçu fait monter ton pourcentage, et plus il est haut, plus tu voles loin ! Sors les autres du ring (ils tombent à l’eau). Le ring rétrécit avec le temps. Les finales de combo (3e coup) envoient très loin. Bonus : poids lourd (on te bouge moins), force, vitesse, invincible. Dernier sur le ring = manche gagnée, 3 manches pour gagner. À 3 ou 4 : chacun pour soi ou équipes. Seul : 30 niveaux.',
  FFA: 1, BALL: null, GOALS: 99, TIME: 75, MHP: 9999, NOWALL: 1, ARS: [0, 2, 6, 3, 4], target: 3, UNIT: 0,
  PL: [[]],
  level: (n) => { const L = sbLevel(n, { goals: 1, time: 75, three: 1 }); L.ally = []; return L; },
  itemPick: sbPick(['heavy', 'power', 'speed', 'star']), bonusApply: sbBonus,
  ring(st) { const t = this.TIME - st.clock, k = Math.min(1, Math.max(0, (t - 15) / 50)); return 560 - k * 320; }, /* demi-largeur du ring */
  floorAt(st, x) { return Math.abs(x - 800) <= this.ring(st) ? NJ.GY : null; },
  ballFloor() { return NJ.GY; },
  spawnX(st, f, k) { const n = st.F.length, i = st.F.indexOf(f); return n <= 1 ? 800 : 800 - this.ring(st) * 0.6 + (i * this.ring(st) * 1.2) / (n - 1); },
  kickoff(st, side) { this.place(st); st.B = []; for (const f of st.F) f.pc = 0; },
  kbMul(st, d, dmg) { d.pc = (d.pc || 0) + dmg; return (1 + d.pc / 55) * (d.bf.h > 0 ? 0.45 : 1); },
  fellOut(st, f) { if (f.out) return; f.out = 1; f.s = 'ko'; f.t = 0; f.vy = 0; f.vx = 0; f.y = 1500; this.ev(st, 'goal', { txt: 'PLOUF !', col: '#4fd8ff', x: Math.round(f.x), y: 600 }); fx('splash'); },
  respawn(st, f) { if (!f.out) { f.s = 'idle'; f.t = 0; } },
  ko() {},
  rules(st, dt) { for (const f of st.F) { f.bf.h = Math.max(0, (f.bf.h || 0) - dt); if (!f.out && f.y > NJ.GY + 260) this.fellOut(st, f); } },
  endRule(st) {
    const al = st.F.filter((f) => !f.out), teams = new Set(al.map((f) => f.team));
    if (teams.size <= 1) { st.res = al.length ? al[0].team : -1; st.endT = 1.8; return true; }
    if (st.clock <= 0) { const best = {}; for (const f of al) best[f.team] = Math.min(best[f.team] === undefined ? 1e9 : best[f.team], f.pc || 0); const m = Math.min(...Object.values(best)), ws = Object.keys(best).filter((k) => best[k] === m); st.res = ws.length === 1 ? +ws[0] : -1; st.endT = 1.6; this.ev(st, 'goal', { txt: 'TEMPS !', col: '#ffd84a', x: 800, y: 400 }); return true; }
    return false;
  },
  finish(st) {
    if (st.solo) return SPORT_MOTEUR.finish.call(this, st);
    if (st.res < 0 || st.res === null) { win(st, [], 'Égalité ! Manche à rejouer', 2.4, false); return; }
    const ws = st.F.filter((f) => f.team === st.res && f.seat >= 0).map((f) => f.seat);
    win(st, ws, sbWins(st.tm === 'ffa' ? pname(st, ws[0]) : this.teamName(st, st.res), ws.length) + ' la manche !', 2.6);
  },
  botPlan(st, f) {
    const R = this.ring(st), foes = this.foes(st, f); if (!foes.length) { f.ix = 0; return; }
    const tg = foes.sort((a, q) => Math.abs(a.x - f.x) - Math.abs(q.x - f.x))[0], dx = tg.x - f.x, edge = R - Math.abs(f.x - 800);
    if (edge < 90 && Math.random() < 0.4 + f.sk * 0.5) { f.ix = Math.sign(800 - f.x); if (!f.gnd) f.jq = 0.1; return; } /* trop près du bord */
    if (!f.gnd && Math.abs(f.x - 800) > R - 20 && f.jumps < 2) { f.jq = 0.1; f.ix = Math.sign(800 - f.x); return; } /* rattrapage en l'air */
    if (tg.s === 'atk' && Math.abs(dx) < 170 && Math.random() < f.sk * 0.6) { f.ix = 0; return; }
    if (Math.abs(dx) > 100) { f.ix = Math.sign(dx) * 0.8; return; }
    f.ix = 0; f.face = Math.sign(dx) || 1; if (Math.random() < 0.35 + f.sk * 0.55) { const r = Math.random(); f.bq.push([r < 0.5 ? 'P' : 'K', 0]); if (Math.random() < f.sk) f.combo = 2; }
  },
  chip(c, st, f, x, y) { c.font = `900 18px ${FONT}`; c.textAlign = 'right'; c.fillStyle = (f.pc || 0) > 100 ? '#ff5d5d' : '#fff'; c.fillText(Math.round(f.pc || 0) + ' %', x + 58, y + 18); },
  hud(c, st, T, dt, VW) {
    const F = st.F, n = F.length, w = Math.min(230, (VW - 260) / n);
    F.forEach((f, i) => { const x = 160 + i * (w + 12), y = 12; c.save(); c.globalAlpha = f.out ? 0.4 : 1; c.fillStyle = 'rgba(12,6,24,.75)'; rr(c, x, y, w, 76, 16); c.fill(); c.strokeStyle = st.tm === 'team' ? this.TEAM[f.team % 2].c : f.c; c.lineWidth = 3; rr(c, x, y, w, 76, 16); c.stroke(); emoji(c, f.out ? '💦' : f.emo, x + 38, y + 38, 38, 0); c.font = `900 18px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(f.name.slice(0, 9), x + 70, y + 24); const pc = Math.round(f.pc || 0); c.font = `900 32px ${FONT}`; c.fillStyle = pc > 120 ? '#ff4a4a' : pc > 60 ? '#ffc53d' : '#7dff6a'; c.fillText(pc + ' %', x + 70, y + 54); if (!st.solo && f.seat >= 0) { c.font = `16px ${FONT}`; c.fillStyle = '#ffd84a'; c.textAlign = 'right'; c.fillText('★'.repeat(st.players[f.seat].score), x + w - 10, y + 22); } c.restore(); });
    const tm = Math.ceil(st.clock); c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.fillStyle = st.clock < 10 ? '#ff6a6a' : '#fff'; c.lineWidth = 6; c.strokeStyle = BM_INK; c.strokeText(tm + ' s', VW / 2, 120); c.fillText(tm + ' s', VW / 2, 120);
    c.font = `900 16px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText(st.solo ? 'NIVEAU ' + st.lv : 'MANCHE ' + ((st.round || 0) + 1), VW / 2, 150);
  },
  drawWorld(c, st, T) {
    const R = this.ring(st), gy = NJ.GY, x0 = fitX0() - 500, W = fitW() + 1000;
    /* eau autour du ring */ const wg = c.createLinearGradient(0, gy - 20, 0, gy + 300); wg.addColorStop(0, '#3ab8e8'); wg.addColorStop(1, '#0a3a6a'); c.fillStyle = wg; c.fillRect(x0, gy + 10, W, 400);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); for (let x = x0; x < x0 + W; x += 24) c.lineTo(x, gy + 14 + Math.sin(x * 0.05 + T * 3) * 5); c.stroke();
    /* dohyo */ c.fillStyle = BM_INK; c.beginPath(); c.moveTo(800 - R - 40, gy + 120); c.lineTo(800 - R - 6, gy - 4); c.lineTo(800 + R + 6, gy - 4); c.lineTo(800 + R + 40, gy + 120); c.fill();
    const dg = c.createLinearGradient(0, gy, 0, gy + 110); dg.addColorStop(0, '#e8c48a'); dg.addColorStop(1, '#a8743a'); c.fillStyle = dg; c.beginPath(); c.moveTo(800 - R - 32, gy + 116); c.lineTo(800 - R, gy); c.lineTo(800 + R, gy); c.lineTo(800 + R + 32, gy + 116); c.fill();
    c.fillStyle = '#f4ead0'; c.fillRect(800 - R, gy - 2, 2 * R, 10); c.strokeStyle = '#7a5a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(800 - R + 4, gy + 2); c.lineTo(800 + R - 4, gy + 2); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(760, gy + 10, 8, 18); c.fillRect(832, gy + 10, 8, 18);
  },
  drawFront(c, st, T) {},
};
sbGame(RING_GAME);

/* =================================== SUMO-RING (vrai sumo : poussées, gifles, charges) =================================== */
SB_ATK.tsup = { s: 0.05, a: 0.07, r: 0.1, dmg: 3, kb: [470, 0], box: [8, 108, -160, -70], hs: 0.14, sfx: 'njp', lm: 'fh' };
SB_ATK.tsup2 = { s: 0.05, a: 0.07, r: 0.1, dmg: 3, kb: [470, 0], box: [8, 108, -160, -70], hs: 0.14, sfx: 'njp', lm: 'bh' };
SB_ATK.charge = { s: 0.12, a: 0.24, r: 0.3, dmg: 6, kb: [980, -220], box: [0, 92, -160, -30], down: 1, sfx: 'njh', lm: 'fh' };
SB_ATK.shiko = { s: 0.28, a: 0.06, r: 0.26 };
SB_POSE.tsup = [{ fa1: 1.1, fa2: 1.5, lean: 0.3, fl1: 0.85, fl2: 1.1, bl1: -0.7, bl2: 1.0 }, { fa1: 1.62, fa2: 0.05, ba1: 0.9, ba2: 1.3, lean: 0.45, fl1: 0.9, fl2: 1.0, bl1: -0.75, bl2: 0.9 }];
SB_POSE.tsup2 = [{ ba1: 1.0, ba2: 1.6, lean: 0.3, fl1: 0.85, fl2: 1.1, bl1: -0.7, bl2: 1.0 }, { ba1: 1.62, ba2: 0.05, fa1: 0.9, fa2: 1.3, lean: 0.45, fl1: 0.9, fl2: 1.0, bl1: -0.75, bl2: 0.9 }];
SB_POSE.charge = [{ lean: 0.62, fa1: 1.3, fa2: 0.6, ba1: 1.2, ba2: 0.7, fl1: 0.95, fl2: 1.4, bl1: -0.5, bl2: 0.9 }, { lean: 0.8, fa1: 1.55, fa2: 0.1, ba1: 1.45, ba2: 0.1, fl1: 0.6, fl2: 0.4, bl1: -0.95, bl2: 0.1 }];
SB_POSE.shiko = [{ fl1: 1.9, fl2: 1.0, bl1: -0.5, bl2: 0.6, lean: -0.35, fa1: 0.7, fa2: 0.5, ba1: 0.5, ba2: 0.6 }, { fl1: 0.85, fl2: 1.2, bl1: -0.75, bl2: 1.1, lean: 0.3, fa1: 0.4, fa2: 0.3, ba1: 0.4, ba2: 0.3 }];
const SUMO_K = Object.assign({}, NJ, { JV: 780, JV2: 640, WALK: 250, RUN: 380 });
sbGame(Object.assign({}, RING_GAME, {
  id: 'sumo', name: 'Sumo-ring', icon: '🙇', grad: ['#ffe0a0', '#8a2a1a'], tag: 'Vrai sumo : pousse, gifle, charge… hors du dohyo !',
  how: 'Tu es un sumo : lourd, lent, mais puissant. Marche contre ton adversaire pour le POUSSER (c’est un bras de fer : celui qui pousse le plus fort avance). 👊 = gifles rapides (tsuppari) qui repoussent, à enchaîner sans fin. 🦶 = charge (tachiai) : tu fonces tête baissée et tu renverses. ↓ + 🦶 = shiko : tu frappes le sol, ceux qui sont près de toi reculent. Reste immobile face à l’autre pour encaisser. Plus tu prends de coups, plus ton pourcentage monte et plus tu recules loin. Fais sortir les autres du dohyo (ils tombent à l’eau). Le dohyo rétrécit avec le temps. 3 manches pour gagner. Seul : 30 niveaux.',
  K: SUMO_K,
  onPlace(st, f) { f.look = 'sumo'; f.sz = Math.max(f.boss ? 1.4 : 1.22, f.sz || 1); },
  preAtk(st, f, btn) {
    if (!f.gnd) return false;
    let n; if (btn === 'P') { n = f.alt ? 'tsup2' : 'tsup'; f.alt = !f.alt; } else n = f.iy > 0.5 ? 'shiko' : 'charge';
    f.s = 'atk'; f.t = 0; f.atk = { n, t: 0, hit: {} }; f.cht = 0;
    if (n === 'charge') { f.vx = f.face * 900; fx('njwh'); } else f.vx *= 0.3;
    if (n === 'shiko') fx('njthud'); else if (n !== 'charge') fx('njwh');
    return true;
  },
  rules(st, dt) {
    RING_GAME.rules.call(this, st, dt);
    for (const f of st.F) if (f.s === 'atk' && f.atk && f.atk.n === 'shiko' && !f.atk.done && f.atk.t >= 0.28) { /* shiko : onde de choc au sol */
      f.atk.done = 1; st.shk = Math.min(1, st.shk + 0.5); this.ev(st, 'land', { x: f.x, y: f.y, b: 1 }); fx('boom');
      for (const g of st.F) { if (g === f || g.out || !g.gnd || g.team === f.team && st.tm === 'team') continue; const d = g.x - f.x; if (Math.abs(d) < 270) { g.vx += Math.sign(d) * 520 * (g.bf.h > 0 ? 0.4 : 1); g.s = 'hurt'; g.t = 0; g.stun = 0.25; } }
    }
    /* poussée : marcher contre quelqu'un le fait reculer, sauf s'il pousse aussi */
    const L = st.F.filter((f) => !f.out && f.gnd && !(f.s in SB_HURT));
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x; if (Math.abs(dx) > 34 * ((a.sz || 1) + (b.sz || 1)) + 6) continue; if (st.tm === 'team' && a.team === b.team) continue;
      const d = Math.sign(dx) || 1, pa = Math.max(0, a.ix * d) * (a.bf.h > 0 ? 1.6 : 1) * (a.bf.p > 0 ? 1.4 : 1) * (a.sz || 1), pb = Math.max(0, -b.ix * d) * (b.bf.h > 0 ? 1.6 : 1) * (b.bf.p > 0 ? 1.4 : 1) * (b.sz || 1), net = (pa - pb) * 230 * dt;
      a.x += net; b.x += net; if (Math.abs(net) > 0.5 && Math.random() < 0.08) this.ev(st, 'land', { x: (a.x + b.x) / 2, y: a.y });
    }
  },
  botPlan(st, f) {
    const R = this.ring(st), foes = this.foes(st, f); if (!foes.length) { f.ix = 0; return; }
    const tg = foes.sort((a, q) => Math.abs(a.x - f.x) - Math.abs(q.x - f.x))[0], dx = tg.x - f.x, edge = R - Math.abs(f.x - 800);
    f.face = Math.sign(dx) || 1;
    if (Math.abs(dx) > 260) { f.ix = Math.sign(dx) * 0.8; if (Math.random() < 0.15 + f.sk * 0.25 && Math.abs(dx) < 420) f.bq.push(['K', 0]); return; }
    if (Math.abs(dx) > 90) { f.ix = Math.sign(dx); if (Math.random() < 0.25 + f.sk * 0.3) f.bq.push(['P', 0]); return; }
    /* au contact : pousser (plus fort quand l'autre est près du bord), gifler, parfois shiko */
    f.ix = Math.sign(dx) * (Math.random() < 0.2 + f.sk * 0.7 ? 1 : 0.4);
    const r = Math.random(); if (r < 0.3 + f.sk * 0.4) f.bq.push(['P', 0]); else if (r < 0.4 + f.sk * 0.4 && edge > 200) { f.iy = 1; f.bq.push(['K', 0]); }
  },
}));

/* =================================== PING-PAF =================================== */
const PP = { X0: 400, X1: 1200, TY: 560, NT: 495 };
sbGame({
  id: 'pingpaf', name: 'Ping-Paf', icon: '🏓', grad: ['#ff9a3a', '#1a4a3a'], tag: 'Tennis de table géant, la balle assomme',
  how: 'Une table géante au milieu, chacun reste à son bout. Ta raquette renvoie la balle : 👊 coup droit tendu, 🦶 lob haut, en l’air = SMASH (la balle file et assomme celui qu’elle touche). La balle doit rebondir une fois sur la moitié adverse de la table. Point perdu si la balle tombe par terre de ton côté après avoir rebondi sur ta moitié, ou si ton coup sort sans toucher la table. Premier à 11 points. Seul : 30 niveaux.',
  BALL: 'ping', BR: 15, BG: 1500, REST: 0.88, BF: 0.5, TOOL: 'raquette', REACH: 1.3, GOALS: 11, TIME: 180, BHURT: 1350, ARS: [5, 1, 0, 2, 4], GOLD: 'POINT EN OR !', UNITS: 'premier à',
  PL: [[]],
  level: (n) => sbLevel(n, { goals: 7, time: 150, max1: 1 }),
  itemPick: sbPick(['fireb', 'giant', 'speed', 'star']), bonusApply: sbBonus,
  clampF(st, f) { if (f.team === 0) { if (f.x > PP.X0 - 30) { f.x = PP.X0 - 30; f.vx = Math.min(0, f.vx); } } else if (f.x < PP.X1 + 30) { f.x = PP.X1 + 30; f.vx = Math.max(0, f.vx); } },
  spawnX(st, f, k) { return f.team === 0 ? 260 - k * 110 : 1340 + k * 110; },
  reset(st, side) { const srv = st.srv === undefined ? 0 : st.srv, b = this.newBall(srv === 0 ? 300 : 1300, 300, { tb: 0 }); b.g = this.BG * 0.45; st.B.push(b); },
  point(st, team, x, y) { st.srv = team; this.score(st, team, 1, 'POINT !', x, y); },
  ballFloor(st, b) { return b.x > PP.X0 && b.x < PP.X1 && b.y < PP.TY + 10 ? PP.TY : NJ.GY; },
  onFloor(st, b) {
    if (st.pause > 0) return;
    const onTable = b.y + b.r <= PP.TY + 2 && b.x > PP.X0 && b.x < PP.X1, half = b.x < 800 ? 0 : 1, T = b.lt;
    if (onTable) { if (T < 0) return; if (half === T) return this.point(st, 1 - T, b.x, b.y); if (b.tb) return this.point(st, T, b.x, b.y); b.tb = 1; return; }
    /* au sol */
    if (T < 0) return this.point(st, half === 0 ? 1 : 0, b.x, NJ.GY - 60);
    if (b.tb) this.point(st, T, b.x, NJ.GY - 60); else this.point(st, 1 - T, b.x, NJ.GY - 60);
  },
  ballWalls(st, b, py) {
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.6; } if (b.x + b.r > 1600) { b.x = 1600 - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
    if (b.y + b.r > PP.NT && b.y - b.r < PP.TY && Math.abs(b.x - 800) < b.r + 5) { if (py + b.r <= PP.NT + 4 && b.vy > 0) { b.y = PP.NT - b.r; b.vy = -Math.abs(b.vy) * 0.5; } else { b.x = 800 + Math.sign(b.x - 800 || 1) * (b.r + 5); b.vx = -b.vx * 0.3; } this.boing(st, b); }
    /* tranche de la table */ if (b.y > PP.TY && b.y < PP.TY + 30) for (const ex of [PP.X0, PP.X1]) if (Math.abs(b.x - ex) < b.r) { b.x = ex + Math.sign(b.x - ex || (ex < 800 ? -1 : 1)) * b.r; b.vx = -b.vx * 0.5; }
  },
  kickAdj(st, a, b, A, vx, vy, n) {
    const dir = a.team === 0 ? 1 : -1, err = a.bot ? (1 - a.sk) * 160 : 50, tx = clamp(800 + dir * rnd(140, 360) + rnd(-err, err), PP.X0 - 80, PP.X1 + 80);
    b.g = this.BG; b.tb = 0;
    if (!a.gnd && (A.air || n === 'flyk')) { const sp = 1500 * (a.bf.p > 0 ? 1.15 : 1), t = Math.abs(tx - b.x) / sp; b.fire = 1; return [dir * sp, (PP.TY - b.y) / Math.max(0.12, t) - 0.5 * this.BG * t]; }
    this.throwTo(b, tx, PP.TY - b.r, n[0] === 'k' || n === 'round' || n === 'sweep' || n === 'knee' ? 300 : Math.max(40, b.y < PP.TY - 100 ? 30 : 110));
    return [b.vx, b.vy];
  },
  rules(st, dt) { sbTimers(st, dt); for (const b of st.B) if (b.y + b.r >= NJ.GY - 1 && Math.abs(b.vy) < 150 && !st.pause) this.onFloor(st, b); },
  botPlan(st, f) {
    const b = st.B[0]; if (!b) return; const dir = f.team === 0 ? 1 : -1, home = f.team === 0 ? 250 : 1350;
    const coming = (b.x - 800) * dir < 0 || Math.sign(b.vx) === -dir;
    if (!coming) { this.goTo(f, home, 50); return; }
    let tx = b.x; for (let t = 0.05; t < 1.4; t += 0.05) { const x = b.x + b.vx * t, y = b.y + b.vy * t + 0.5 * (b.g || this.BG) * t * t; if (y > f.y - 140 && (x - 800) * dir < -400) { tx = x; break; } }
    this.goTo(f, clamp(tx - dir * 40, 50, 1550), 16);
    const dx = Math.abs(b.x - f.x), dy = f.y - b.y;
    if (dx < 120 && dy > 50 && dy < 230 && (b.x - 800) * dir < -380) { f.face = dir; f.bq.push([Math.random() < 0.75 ? 'P' : 'K', 0]); }
    else if (dx < 140 && dy >= 230 && dy < 380 && f.gnd && Math.random() < f.sk * 0.6) { f.jq = 0.12; f.pressAir = 'P'; f.face = dir; }
  },
  drawWorld(c, st, T) {
    const gy = NJ.GY; c.fillStyle = BM_INK; for (const x of [PP.X0 + 60, PP.X1 - 60, 760, 840]) c.fillRect(x - 9, PP.TY + 20, 18, gy - PP.TY - 20);
    c.fillStyle = BM_INK; rr(c, PP.X0 - 6, PP.TY - 6, PP.X1 - PP.X0 + 12, 34, 8); c.fill(); const g = c.createLinearGradient(0, PP.TY, 0, PP.TY + 24); g.addColorStop(0, '#2a8a5a'); g.addColorStop(1, '#16603c'); c.fillStyle = g; c.fillRect(PP.X0, PP.TY, PP.X1 - PP.X0, 22);
    c.fillStyle = '#ffffff'; c.fillRect(PP.X0, PP.TY, PP.X1 - PP.X0, 3); c.fillRect(PP.X0, PP.TY, 4, 22); c.fillRect(PP.X1 - 4, PP.TY, 4, 22);
  },
  drawFront(c, st, T) {
    c.fillStyle = BM_INK; c.fillRect(796, PP.NT - 6, 8, PP.TY - PP.NT + 6); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(786, PP.NT, 28, PP.TY - PP.NT); c.strokeStyle = 'rgba(30,30,40,.6)'; c.lineWidth = 1.5; c.beginPath(); for (let y = PP.NT; y < PP.TY; y += 8) { c.moveTo(786, y); c.lineTo(814, y); } c.stroke(); c.fillStyle = '#fff'; c.fillRect(784, PP.NT - 4, 32, 6);
    sbBalls(c, this, st, T);
  },
});
