/* =====================================================================
   CATAPULTE À MOUTONS (60 niveaux) et TROUPEAU EXPRESS (façon Sheep Dash, 50 niveaux)
   ===================================================================== */

/* ------------------------- Catapulte : données ------------------------- */
const SL = { x: 250, y: 600, max: 170 }, SL_EMO = { mouton: '🐑', trio: '🐑', belier: '🐏', petard: '🧨', rebond: '🐑' };
const CAT_N = 60, CAT_GY = 820;
const CAT_CH = [ /* chapitres : nom et ambiance (quand aucun thème de saison n'est actif) */
  { n: 'La prairie', sky: ['#6ec6ff', '#d9f1ff'], hill: '#7cc86a', far: '#a6cfe8', grd: '#6aa84f' },
  { n: 'La forêt', sky: ['#7fd1c7', '#e2fbf3'], hill: '#3f9b5a', far: '#8fbfa8', grd: '#4f8f3f' },
  { n: 'Les collines', sky: ['#ffb36b', '#ffe8c4'], hill: '#c0a05a', far: '#e2b98a', grd: '#9a8a3c' },
  { n: 'La montagne', sky: ['#7fa8ff', '#e6eeff'], hill: '#8a96a8', far: '#c4ccd8', grd: '#6f7c66' },
  { n: 'Le château des loups', sky: ['#a77bd6', '#f0d8ff'], hill: '#6e5a8a', far: '#b9a3d6', grd: '#5b6b4a' },
  { n: 'Le repaire du grand loup', sky: ['#ff7a59', '#2b1b3a'], hill: '#4a2f3f', far: '#7a4a5a', grd: '#3f3a2a' },
];
function catRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CAT_CACHE = {};
function catLevel(n) { /* n = 1..60, toujours le même plan pour un numéro donné */
  if (CAT_CACHE[n]) return CAT_CACHE[n];
  const R = catRng(n * 7919 + 31), rr2 = (a, b) => a + R() * (b - a), ri2 = (a, b) => Math.floor(rr2(a, b + 1)), d = (n - 1) / (CAT_N - 1);
  const B = [], W = [], T = [], S = [], L = [];
  const mat = () => { const r = R(); return r < 0.22 + d * 0.3 ? 'p' : r < 0.45 + d * 0.15 ? 'v' : 'b'; };
  const wolf = (x, y) => W.push({ x, y, helm: n >= 12 && R() < 0.12 + d * 0.45 });
  const blk = (x, y, w, h, m) => B.push({ x, y, w, h, m: m || mat() });
  const tower = (cx, yb, fl, wd) => { let y = yb; for (let f = 0; f < fl; f++) { const ph = 100 + ri2(0, 3) * 10, m = f === 0 && d > 0.3 ? 'p' : mat(); blk(cx - wd / 2 + 12, y - ph / 2, 24, ph, m); blk(cx + wd / 2 - 12, y - ph / 2, 24, ph, m); if (R() < 0.75) wolf(cx, y - 27); y -= ph; blk(cx, y - 11, wd + 10, 22, R() < 0.5 ? 'b' : mat()); y -= 22; } if (R() < 0.6) wolf(cx, y - 27); else { blk(cx - 30, y - 30, 30, 60, 'v'); blk(cx + 30, y - 30, 30, 60, 'v'); wolf(cx, y - 87); } return y; };
  const pyramid = (cx, yb, rows) => { const s = 56; let y = yb; for (let r = 0; r < rows; r++) { const k = rows - r; for (let i = 0; i < k; i++) { const x = cx + (i - (k - 1) / 2) * s; if (r === 0 && k >= 3 && i === Math.floor(k / 2) && R() < 0.6) { wolf(x, y - 27); continue; } blk(x, y - s / 2, s, s, mat()); } y -= s; } wolf(cx, y - 27); return y; };
  const bridge = (cx, yb) => { const ph = 140 + ri2(0, 4) * 15; blk(cx - 115, yb - ph / 2, 30, ph, 'p'); blk(cx + 115, yb - ph / 2, 30, ph, 'p'); const y = yb - ph; blk(cx, y - 11, 280, 22, 'b'); wolf(cx - 50, y - 49); if (R() < 0.6) { blk(cx + 40, y - 22 - 45, 24, 90, mat()); blk(cx + 100, y - 22 - 45, 24, 90, mat()); blk(cx + 70, y - 22 - 90 - 11, 90, 22, 'b'); wolf(cx + 70, y - 22 - 27); } else wolf(cx + 50, y - 49); return y; };
  const fort = (cx, yb) => { blk(cx - 95, yb - 65, 30, 130, 'p'); blk(cx + 95, yb - 65, 30, 130, 'p'); blk(cx - 40, yb - 30, 20, 60, 'v'); wolf(cx + 30, yb - 27); const y = yb - 130; blk(cx, y - 12, 230, 24, 'p'); return tower(cx, y - 24, 1 + (R() < 0.5 ? 1 : 0), 150); };
  const KINDS = n < 6 ? ['tower', 'pyramid'] : n < 16 ? ['tower', 'pyramid', 'bridge'] : ['tower', 'pyramid', 'bridge', 'fort', 'ledge'];
  const ns = n <= 6 ? 1 : n <= 26 ? 2 : 3, slots = ns === 1 ? [1260] : ns === 2 ? [1050, 1390] : [960, 1215, 1460];
  slots.forEach((cx) => { cx += rr2(-25, 25); const k = KINDS[Math.floor(R() * KINDS.length)];
    if (k === 'tower') tower(cx, CAT_GY, Math.min(4, 1 + ri2(0, 1) + Math.floor(d * 3)), 150 + ri2(0, 2) * 20);
    else if (k === 'pyramid') pyramid(cx, CAT_GY, Math.min(5, 2 + ri2(0, 1) + Math.floor(d * 2.5)));
    else if (k === 'bridge') bridge(cx, CAT_GY);
    else if (k === 'fort') fort(cx, CAT_GY);
    else { const ly = CAT_GY - 170 - ri2(0, 2) * 60; L.push({ x: cx, y: ly + 20, w: 230, h: 40, top: ly }); L.push({ x: cx, y: (ly + 40 + CAT_GY) / 2, w: 70, h: CAT_GY - ly - 40, pil: 1 }); tower(cx, ly, 1 + ri2(0, 1), 150); }
  });
  /* caisses de TNT et étoile bonus */
  if (n >= 4) { const nt = n >= 25 ? 2 : 1; for (let i = 0; i < nt; i++) { const s = slots[Math.floor(R() * slots.length)]; T.push({ x: s + rr2(-70, 70), y: CAT_GY - 25 }); } }
  { const s = slots[Math.floor(R() * slots.length)], top = Math.min(...B.map((b) => b.y - b.h / 2), CAT_GY - 100); S.push({ x: s + rr2(-40, 40), y: Math.max(150, top - 90 - R() * 80) }); }
  /* les TNT ne doivent pas chevaucher un bloc : on les retire si besoin */
  const T2 = T.filter((t) => !B.some((b) => Math.abs(b.x - t.x) < b.w / 2 + 28 && Math.abs(b.y - t.y) < b.h / 2 + 28) && !W.some((w) => Math.abs(w.x - t.x) < 60 && Math.abs(w.y - t.y) < 60));
  const nq = Math.max(3, Math.min(6, Math.ceil(W.length * 0.75) + 1)), pool = n < 3 ? ['mouton'] : n < 8 ? ['mouton', 'trio'] : n < 14 ? ['mouton', 'trio', 'belier'] : n < 22 ? ['mouton', 'trio', 'belier', 'petard'] : ['trio', 'belier', 'petard', 'rebond', 'mouton'];
  const Q = ['mouton']; for (let i = 1; i < nq; i++) Q.push(pool[Math.floor(R() * pool.length)]);
  const ch = Math.min(CAT_CH.length - 1, Math.floor((n - 1) / 10));
  return (CAT_CACHE[n] = { n, B, W, T: T2, S, L, Q, ch, name: CAT_CH[ch].n });
}

/* ------------------------- Catapulte : dessin ------------------------- */
function catSky(c, st, T, cam) {
  const k = seaKey(), C = CAT_CH[st.lv ? catLevel(st.lv).ch : 0];
  const sky = k === 'noel' || k === 'hiver' || k === 'nouvelan' ? ['#5b7bb0', '#dde8f5'] : k === 'halloween' ? ['#1a0b2e', '#6a3a2a'] : k === 'ete' ? ['#3fb6ff', '#e0f6ff'] : C.sky;
  const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; fitFill(c, 900);
  /* astre */ if (k === 'halloween') emoji(c, '🌕', 1300 - cam * 10, 160, 150, 0); else { const sx = 1300 - cam * 10, sg = c.createRadialGradient(sx, 170, 10, sx, 170, 200); sg.addColorStop(0, 'rgba(255,255,220,1)'); sg.addColorStop(0.25, 'rgba(255,240,170,.75)'); sg.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = sg; c.fillRect(sx - 220, 0, 440, 400); }
  /* nuages (dérivent) */ c.fillStyle = k === 'halloween' ? 'rgba(80,60,90,.6)' : 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) { const x = ((i * 330 + T * (8 + i * 3) - cam * 40) % 2600 + 2600) % 2600 - 500, y = 80 + (i % 3) * 55; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.arc(x + 40, y - 14, 44, 0, TAU); c.arc(x + 84, y, 32, 0, TAU); c.fill(); }
  /* montagnes lointaines (parallaxe lente) */ const cold = k === 'noel' || k === 'hiver' || k === 'nouvelan';
  c.fillStyle = k === 'halloween' ? '#3a2448' : cold ? '#9fb4cf' : C.far; c.beginPath(); c.moveTo(fitX0() - 300, 640); for (let i = -3; i <= 13; i++) { const x = i * 190 - 50 - cam * 50; c.lineTo(x, 420 + ((i * 53) % 5) * 30); c.lineTo(x + 95, 640); } c.lineTo(fitX0() + fitW() + 300, 900 + (E.FY || 0)); c.lineTo(fitX0() - 300, 900 + (E.FY || 0)); c.fill();
  if (cold) { c.fillStyle = '#fff'; for (let i = -3; i <= 13; i++) { const x = i * 190 - 50 - cam * 50, y = 420 + ((i * 53) % 5) * 30; c.beginPath(); c.moveTo(x - 30, y + 45); c.lineTo(x, y); c.lineTo(x + 30, y + 45); c.fill(); } }
  /* collines (parallaxe moyenne) + moulin qui tourne */ c.fillStyle = k === 'halloween' ? '#2a1a33' : cold ? '#e9f1fa' : C.hill; c.beginPath(); c.moveTo(fitX0() - 400, 900 + (E.FY || 0)); for (let x = fitX0() - 400; x <= fitX0() + fitW() + 400; x += 50) c.lineTo(x - cam * 110, 700 - Math.sin(x * 0.006 + 1) * 60 - Math.sin(x * 0.013) * 25); c.lineTo(fitX0() + fitW() + 400, 900 + (E.FY || 0)); c.fill();
  { const mx = 640 - cam * 110, my = 640; c.fillStyle = k === 'halloween' ? '#1b1020' : '#f3e6cf'; c.beginPath(); c.moveTo(mx - 26, my + 60); c.lineTo(mx - 16, my - 50); c.lineTo(mx + 16, my - 50); c.lineTo(mx + 26, my + 60); c.fill(); c.fillStyle = '#b3462f'; c.beginPath(); c.moveTo(mx - 22, my - 48); c.lineTo(mx, my - 78); c.lineTo(mx + 22, my - 48); c.fill(); c.save(); c.translate(mx, my - 50); c.rotate(T * 0.9); c.fillStyle = k === 'halloween' ? '#3a2a3a' : '#fff'; c.strokeStyle = '#8a6a4a'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillRect(4, -7, 70, 14); c.strokeRect(4, -7, 70, 14); } c.restore(); }
  /* arbres (parallaxe rapide) */ for (let i = 0; i < 12; i++) { const x = ((i * 230 + 60 - cam * 190) % 2760 + 2760) % 2760 - 530, y = 790 - (i % 3) * 8; c.globalAlpha = 0.85; emoji(c, k === 'halloween' ? '🌲' : cold ? '🌲' : i % 3 ? '🌳' : '🌲', x, y - 30, 66 + (i % 2) * 16, Math.sin(T * 1.2 + i) * 0.03); c.globalAlpha = 1; if (cold) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x, y - 58, 20, 6, 0, 0, TAU); c.fill(); } }
  /* oiseaux ou chauves-souris */ for (let i = 0; i < 4; i++) { const x = ((T * (60 + i * 15) + i * 500) % 2000) - 200, y = 230 + i * 40 + Math.sin(T * 3 + i) * 15; c.save(); c.translate(x, y); c.scale(-1, 1); emoji(c, k === 'halloween' ? '🦇' : '🐦', 0, 0, 30, Math.sin(T * 10 + i) * 0.2); c.restore(); }
  if (k === 'noel') { const sea = seaTheme(); if (sea && sea.garland) seaGarland(c, fitX0() + 20, fitX0() + fitW() - 20, 6 + fitY0(), T, sea.garland, 20); }
}
function catGround(c, st, T) {
  const k = seaKey(), cold = k === 'noel' || k === 'hiver' || k === 'nouvelan', C = CAT_CH[catLevel(st.lv || 1).ch];
  c.fillStyle = cold ? '#f4f8ff' : k === 'halloween' ? '#2b2235' : C.grd; c.fillRect(fitX0(), CAT_GY, fitW(), 80); c.fillStyle = cold ? '#c9d8ea' : '#7d5a3c'; c.fillRect(fitX0(), CAT_GY + 28, fitW(), 60 + 2 * (E.FY || 0) + 40);
  if (!cold) { c.strokeStyle = k === 'halloween' ? '#4a3a5a' : '#4f8f3f'; c.lineWidth = 3; for (let x = fitX0() + 6; x < fitX0() + fitW(); x += 14) { const s = Math.sin(T * 2 + x * 0.05) * 4; c.beginPath(); c.moveTo(x, CAT_GY + 4); c.lineTo(x + s, CAT_GY - 8 - (x % 3) * 3); c.stroke(); } }
  c.fillStyle = cold ? '#f4f8ff' : C.grd; rr(c, 20, 690, 300, 150, 30); c.fill();
  /* papillons */ if (!cold && k !== 'halloween') for (let i = 0; i < 2; i++) emoji(c, '🦋', 500 + i * 300 + Math.sin(T * 0.7 + i) * 120, 760 + Math.sin(T * 2.3 + i * 2) * 30, 26, Math.sin(T * 8) * 0.3);
}
function catBlock(c, x, y, a, w, h, m, hp, snow) {
  c.save(); c.translate(x, y); c.rotate(a);
  if (m === 't') { c.fillStyle = '#c0392b'; rr(c, -w / 2, -h / 2, w, h, 6); c.fill(); c.strokeStyle = '#6e1a12'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#ffd84a'; c.font = `900 ${h * 0.36}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TNT', 0, 2); c.restore(); return; }
  const G = { b: ['#e0a96a', '#b07a40', '#7a4f24'], p: ['#b8c0c8', '#8a939c', '#5e6670'], v: ['rgba(200,240,255,.75)', 'rgba(140,205,240,.65)', '#5aa9d6'] }[m];
  const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, G[0]); g.addColorStop(1, G[1]); c.fillStyle = g; rr(c, -w / 2, -h / 2, w, h, 4); c.fill(); c.strokeStyle = G[2]; c.lineWidth = 3; c.stroke();
  if (m === 'b') { c.strokeStyle = 'rgba(90,50,20,.25)'; c.lineWidth = 2; const L = Math.max(w, h), hz = w > h; for (let k = -L / 2 + 10; k < L / 2; k += 14) { c.beginPath(); if (hz) { c.moveTo(-w / 2 + 4, k * h / L); c.quadraticCurveTo(0, k * h / L + 3, w / 2 - 4, k * h / L); } else { c.moveTo(k * w / L, -h / 2 + 4); c.quadraticCurveTo(k * w / L + 3, 0, k * w / L, h / 2 - 4); } c.stroke(); } c.fillStyle = '#5a3a1a'; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(sx * (w / 2 - 6), sy * (h / 2 - 6), 2.5, 0, TAU); c.fill(); } }
  else if (m === 'p') { c.strokeStyle = 'rgba(40,45,50,.3)'; c.lineWidth = 2; const bh = 18; for (let yy = -h / 2 + bh; yy < h / 2; yy += bh) { c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(w / 2, yy); c.stroke(); } for (let yy = -h / 2, r = 0; yy < h / 2; yy += bh, r++) for (let xx = -w / 2 + (r % 2 ? 14 : 28); xx < w / 2; xx += 28) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, Math.min(h / 2, yy + bh)); c.stroke(); } }
  else { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 5, h / 2 - 8); c.lineTo(-w / 2 + Math.min(w, h) * 0.6, -h / 2 + 5); c.stroke(); }
  if (hp < 0.6) { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.3, -h * 0.4); c.lineTo(w * 0.05, -h * 0.05); c.lineTo(-w * 0.1, h * 0.2); c.lineTo(w * 0.25, h * 0.4); if (hp < 0.35) { c.moveTo(w * 0.3, -h * 0.35); c.lineTo(0, 0); } c.stroke(); }
  if (snow && Math.abs(Math.sin(a)) < 0.3) { c.fillStyle = 'rgba(255,255,255,.95)'; rr(c, -w / 2 - 2, -h / 2 - 7, w + 4, 10, 5); c.fill(); }
  c.restore();
}

/* ------------------------- Catapulte : jeu ------------------------- */
defGame({
  id: 'chamboule', name: 'Catapulte à moutons', icon: '🐑', cat: 'physique', min: 1, max: 4, target: 1e9, input: 'raw', fixedView: true, orient: 'landscape', fit: 'center', board: [1600, 900], layout: 'full',
  grad: ['#f7971e', '#6b2a8a'],
  tag: '60 niveaux pour renverser les loups',
  how: 'Pose le doigt sur le mouton du lance-pierre, tire vers l’arrière (les points montrent la trajectoire) et lâche ! Touche l’écran pendant le vol pour le pouvoir : 🐑🐑🐑 Trio se sépare · 🐏 Bélier fonce · 🧨 Pétard explose · 🐑 Rebond (bleu) rebondit comme une balle. Bois, verre 🧊 et pierre n’ont pas la même solidité ; les caisses TNT explosent ; l’étoile 🌟 rapporte un gros bonus. Les loups à casque 🪖 sont plus coriaces. Seul : 60 niveaux, avec 1 à 3 ⭐ par niveau. À plusieurs : 3 niveaux, chacun son tour joue le même niveau avec les mêmes moutons ; le plus de points au total gagne.',
  init(st) {
    if (st.players.length === 1) { const D = DB.cat || {}; st.solo = 1; st.lv = Math.max(1, Math.min(CAT_N, D.lv || 1)); }
    else { st.plan = [ri(2, 20), ri(21, 40), ri(41, 60)]; st.li = 0; }
    st.players.forEach((p) => (p.pts = 0));
  },
  round(st) {
    if (!st.solo) st.lv = st.plan[st.li];
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.players.forEach((p) => (p.lvp = 0)); st.cam = 0; st.res = null; this.setup(st);
  },
  setup(st) {
    const L = catLevel(st.lv), e = mtWorld(1); e.enableSleeping = true; e.positionIterations = 14; e.velocityIterations = 12; /* empilements plus stables, chocs plus nets */ st._w = e; st.n = 0; st.wt = 0; st.fb = null; st._bt = rnd(1.2, 2); st.fx = []; st.tp = 0; st.shooting = false; st.Q = L.Q.slice(); st.stars = L.S.map((s) => ({ x: s.x, y: s.y, got: 0 })); st.talk = null; st.parts = [];
    const ground = MT.Bodies.rectangle(800, CAT_GY + 50, 2800, 100, { isStatic: true, friction: 0.9 }), hill = MT.Bodies.rectangle(170, 760, 300, 140, { isStatic: true }), walls = [MT.Bodies.rectangle(1700, 400, 100, 1400, { isStatic: true })];
    st._bl = []; st._k = []; const statics = [ground, hill, ...walls];
    const MAT = { b: [0.0012, 60, 0.6], p: [0.0035, 150, 0.85], v: [0.0009, 24, 0.25], t: [0.001, 14, 0.6] };
    for (const b of L.B) { const [dn, hp, fr] = MAT[b.m], body = MT.Bodies.rectangle(b.x, b.y, b.w, b.h, { density: dn, friction: fr, frictionStatic: 1.2, restitution: 0.05, slop: 0.02 }); body.plugin = { m: b.m, hp, hp0: hp, w: b.w, h: b.h }; st._bl.push(body); }
    for (const t of L.T) { const body = MT.Bodies.rectangle(t.x, t.y, 50, 50, { density: 0.001, friction: 0.7 }); body.plugin = { m: 't', hp: 14, hp0: 14, w: 50, h: 50 }; st._bl.push(body); }
    for (const w of L.W) { const body = MT.Bodies.circle(w.x, w.y, 27, { density: 0.0013, friction: 0.7, restitution: 0.1 }); body.plugin = { king: 1, hp: w.helm ? 110 : 40, helm: w.helm }; st._k.push(body); }
    for (const l of L.L) statics.push(MT.Bodies.rectangle(l.x, l.y, l.w, l.h, { isStatic: true, friction: 0.9 }));
    MT.Composite.add(e.world, [...statics, ...st._bl, ...st._k]); st._balls = []; st.balls = []; st.pull = null;
    MT.Events.on(e, 'collisionStart', (ev) => { if (e.noDmg) return; for (const pr2 of ev.pairs) { const a = pr2.bodyA, b = pr2.bodyB, n2 = pr2.collision.normal, vn = Math.abs((a.velocity.x - b.velocity.x) * n2.x + (a.velocity.y - b.velocity.y) * n2.y);
        const ma = a.isStatic ? 1e9 : a.mass, mb = b.isStatic ? 1e9 : b.mass, mr = Math.min(12, (ma * mb) / (ma + mb)), ball = (a.plugin && a.plugin.ball) || (b.plugin && b.plugin.ball), imp = vn * mr * (ball ? 2.2 : 1.6);
        if (imp < 3) continue; for (const x of [a, b]) if (x.plugin && x.plugin.hp !== undefined) { x.plugin.hp -= imp; if (x.plugin.king && imp > 8) st.talk = { x: x.position.x, y: x.position.y - 60, t: 1.1, txt: pick(['Aïe !', 'Ouille !', 'Hé !']) }; } } });
    /* on laisse la construction se poser sans dégâts */
    e.noDmg = true; for (let i = 0; i < 60; i++) MT.Engine.update(e, 1000 / 60); e.noDmg = false;
    this.snap(st);
  },
  snap(st) { st.bl = st._bl.map((b) => [...mtSnap(b), b.plugin.w, b.plugin.h, b.plugin.m, Math.round((b.plugin.hp / b.plugin.hp0) * 10) / 10]); st.kg = st._k.map((b) => [...mtSnap(b), b.plugin.helm ? 1 : 0]); st.balls = st._balls.map((b) => [...mtSnap(b), b.plugin.kind]); },
  flickSeat(st) { return turnSeat(st); },
  launch(st, vx, vy) {
    const kind = st.Q[st.n], heavy = kind === 'belier', b = MT.Bodies.circle(SL.x, SL.y, heavy ? 34 : 30, { density: heavy ? 0.045 : 0.018, restitution: kind === 'rebond' ? 0.85 : 0.3, friction: 0.5, frictionAir: 0.0008 });
    b.plugin = { ball: 1, kind, bomb: kind === 'petard' }; MT.Composite.add(st._w.world, b); MT.Body.setVelocity(b, { x: vx, y: vy });
    st._balls = [b]; st.used = false; st.n++; st.wt = 0; st.shooting = true; st.boomT = kind === 'petard' ? -1 : null; st.pull = null; fx('swish'); st.baa = { t: 1 };
  },
  power(st) {
    const b = st._balls[0]; if (!b || st.used || st.wt > 3) return; st.used = true; const k = b.plugin.kind;
    if (k === 'trio') { for (const da of [-0.22, 0.22]) { const v = b.velocity, a = Math.atan2(v.y, v.x) + da, sp = Math.hypot(v.x, v.y), c2 = MT.Bodies.circle(b.position.x, b.position.y, 24, { density: 0.014, restitution: 0.3 }); c2.plugin = { ball: 1, kind: 'mouton' }; MT.Composite.add(st._w.world, c2); MT.Body.setVelocity(c2, { x: Math.cos(a) * sp, y: Math.sin(a) * sp }); st._balls.push(c2); } fx('pop'); }
    else if (k === 'belier') { const v = b.velocity, sp = Math.hypot(v.x, v.y) || 1; MT.Body.setVelocity(b, { x: (v.x / sp) * Math.max(30, sp * 1.8), y: (v.y / sp) * Math.max(30, sp * 1.8) * 0.6 }); fx('whistle'); }
    else if (k === 'petard') this.explode(st, b.position.x, b.position.y, 210, b);
    else if (k === 'rebond') { MT.Body.setVelocity(b, { x: b.velocity.x * 1.2, y: -Math.abs(b.velocity.y) - 14 }); fx('bounce'); }
    else st.used = false;
  },
  explode(st, x, y, R, ball) {
    for (const b of st._bl.concat(st._k)) { const dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy); if (d < R && b !== ball) { const f = 1 - d / R; MT.Sleeping.set(b, false); MT.Body.applyForce(b, b.position, { x: (dx / (d || 1)) * f * 0.06 * b.mass * 24, y: (dy / (d || 1) - 0.5) * f * 0.06 * b.mass * 24 }); b.plugin.hp -= f * 75; } }
    st.fx.push({ x, y, t: 0.6, big: 1 }); fx('boom'); if (ball) { MT.Composite.remove(st._w.world, ball); st._balls = st._balls.filter((q) => q !== ball); }
  },
  score(st) {
    let pts = 0;
    for (const b of st._bl.slice()) if (b.plugin.hp <= 0 || b.position.y > 950 || b.position.x < -100) { const tnt = b.plugin.m === 't'; MT.Composite.remove(st._w.world, b); st._bl.splice(st._bl.indexOf(b), 1); pts += b.plugin.m === 'p' ? 20 : 10;
      for (let i = 0; i < 7; i++) st.parts.push({ x: b.position.x, y: b.position.y, vx: rnd(-260, 260), vy: rnd(-380, -60), t: 0.8, m: b.plugin.m });
      if (tnt) this.explode(st, b.position.x, b.position.y, 250); else fx(b.plugin.m === 'v' ? 'pop' : 'knock'); }
    for (const k of st._k.slice()) if (k.plugin.hp <= 0 || k.position.y > CAT_GY + 10 || k.position.x > 1660 || k.position.x < -60) { st.fx.push({ x: k.position.x, y: k.position.y, t: 0.9, king: 1, pts: k.plugin.helm ? 150 : 100 }); MT.Composite.remove(st._w.world, k); st._k.splice(st._k.indexOf(k), 1); pts += k.plugin.helm ? 150 : 100; fx('goal'); }
    for (const s of st.stars) if (!s.got) { const hit = st._balls.concat(st._bl).some((b) => Math.hypot(b.position.x - s.x, b.position.y - s.y) < 46 && b.speed > 0.5); if (hit) { s.got = 1; pts += 300; st.fx.push({ x: s.x, y: s.y, t: 1, star: 1 }); fx('big'); } }
    return pts;
  },
  botShot(st) {
    const lv = st.players[st.turn].bot, tg = st._k.length ? pick(st._k).position : { x: 1250, y: 600 }; let best = null; const e = mtWorld(1);
    for (let a = -1.25; a <= -0.05; a += 0.1) for (let pw = 0.45; pw <= 1.25; pw += 0.1) {
      const b = MT.Bodies.circle(SL.x, SL.y, 30, { density: 0.02, frictionAir: 0.0008 }); MT.Composite.add(e.world, b); MT.Body.setVelocity(b, { x: Math.cos(a) * pw * 40, y: Math.sin(a) * pw * 40 });
      let dmin = 1e9; for (let i = 0; i < 90; i++) { mtStep(e, 1 / 30); const d = Math.hypot(b.position.x - tg.x, b.position.y - tg.y); if (d < dmin) dmin = d; if (b.position.y > 900) break; }
      MT.Composite.remove(e.world, b); if (!best || dmin < best.d) best = { a, pw, d: dmin };
    }
    const er = [0, 0.09, 0.045, 0.02][lv], a = best.a + rnd(-er, er), pw = best.pw * (1 + rnd(-er, er)); return [Math.cos(a) * pw * 40, Math.sin(a) * pw * 40];
  },
  starsFor(st) { const L = catLevel(st.lv); if (st._k.length) return 0; const left = st.Q.length - st.n; return 1 + (left >= 1 ? 1 : 0) + (left >= 2 || st.stars.every((s) => s.got) ? 1 : 0); },
  endTurn(st) {
    const p = st.players[st.turn], allDead = !st._k.length;
    if (allDead && st.n < st.Q.length) { const bonus = (st.Q.length - st.n) * 100; p.pts += bonus; p.lvp += bonus; st.tp += bonus; }
    if (st.solo) {
      const s = this.starsFor(st), lv = st.lv; try { const D = (DB.cat = DB.cat || { lv: 1, st: {} }); D.st = D.st || {}; if (s > (D.st[lv] || 0)) D.st[lv] = s; if (s && lv + 1 > (D.lv || 1)) D.lv = Math.min(CAT_N, lv + 1); saveDB(); } catch (e) {}
      if (s) { win(st, [p.seat], 'Niveau ' + lv + ' : ' + '⭐'.repeat(s) + '☆'.repeat(3 - s) + ' · ' + st.tp + ' pts', 2.8, false); st.lv = Math.min(CAT_N, lv + 1); }
      else win(st, [], 'Raté ! Il reste ' + st._k.length + ' loup' + (st._k.length > 1 ? 's' : '') + ' 🐺 · on recommence', 2.4, false);
      return true;
    }
    st.fb = { lab: pname(st, p.seat) + ' : ' + st.tp + ' points' + (allDead ? ' · tous les loups !' : ''), t: 2.2 }; fx(allDead ? 'win' : 'pop');
    st.ti++;
    if (st.ti >= st.order.length) { /* tout le monde a joué ce niveau */
      const best = Math.max(...st.players.map((q) => q.lvp)), lw = st.players.filter((q) => q.lvp === best).map((q) => q.seat); st.li++;
      if (st.li >= st.plan.length) { const tb = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === tb).map((q) => q.seat); st.over = true; win(st, ws, (ws.length === 1 ? pname(st, ws[0]) : 'Égalité') + ' : ' + tb + ' points au total !', 3, true); }
      else win(st, lw, 'Niveau ' + st.lv + ' : ' + (lw.length === 1 ? pname(st, lw[0]) : 'égalité') + ' (' + best + ' pts)', 2.6, false);
      return true;
    }
    st.turn = st.order[st.ti]; const keep = st.fb; this.setup(st); st.fb = keep; return false;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    mtStep(st._w, Math.min(dt, 1 / 30)); for (const f of st.fx) f.t -= dt; st.fx = st.fx.filter((f) => f.t > 0);
    for (const q of st.parts) { q.t -= dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } st.parts = st.parts.filter((q) => q.t > 0);
    if (st.talk) { st.talk.t -= dt; if (st.talk.t <= 0) st.talk = null; } if (st.baa) { st.baa.t -= dt; if (st.baa.t <= 0) st.baa = null; }
    const b0 = st._balls[0]; st.cam += ((st.shooting && b0 ? clamp((b0.position.x - SL.x) / 1150, 0, 1) : 0) - st.cam) * Math.min(1, dt * 2.5);
    if (st.shooting && b0 && b0.speed > 6 && Math.random() < 0.5) st.parts.push({ x: b0.position.x, y: b0.position.y, vx: rnd(-30, 30), vy: rnd(-30, 30), t: 0.5, wool: 1 });
    if (st.phase !== 'play') { this.snap(st); return; }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const p = st.players[st.turn]; const got = this.score(st); if (got) { st.tp += got; p.pts += got; p.lvp += got; st.fb = { lab: '+' + got, t: 0.8 }; }
    if (b0 && b0.plugin.bomb) { if (st.boomT < 0 && b0.speed < 18 && st.wt > 0.25 && (b0.position.x > 850 || b0.position.y > 780)) st.boomT = 0.35; if (st.boomT > 0) { st.boomT -= dt; if (st.boomT <= 0) this.explode(st, b0.position.x, b0.position.y, 210, b0); } }
    for (const ev of raw || []) {
      if (ev.ty[0] === 'k' || (ev.seat >= 0 && ev.seat !== p.seat) || p.bot) continue;
      if (st.shooting) { if (ev.ty === 'd') this.power(st); continue; }
      if (ev.ty === 'd' && dist(ev.x, ev.y, SL.x, SL.y) < 230) st.pull = { id: ev.id, x: SL.x, y: SL.y };
      else if (ev.ty === 'm' && st.pull && st.pull.id === ev.id) { const dx = ev.x - SL.x, dy = ev.y - SL.y, L = Math.hypot(dx, dy), k = L > SL.max ? SL.max / L : 1; st.pull.x = SL.x + dx * k; st.pull.y = SL.y + dy * k; }
      else if (ev.ty === 'u' && st.pull && st.pull.id === ev.id) { const dx = SL.x - st.pull.x, dy = SL.y - st.pull.y; st.pull = null; if (Math.hypot(dx, dy) > 25) this.launch(st, (dx / SL.max) * 40, (dy / SL.max) * 40); }
    }
    if (p.bot && st.shooting && !st.used && b0 && st.wt > (st._pw || 0.6) && b0.plugin.kind !== 'mouton') this.power(st);
    this.snap(st);
    if (st.shooting) {
      st.wt += dt; const ballDone = st._balls.every((b) => b.speed < 0.6 || b.position.x > 1650 || b.position.y > 900), still = st._bl.every((b) => b.speed < 0.45 || b.isSleeping) && st._k.every((b) => b.speed < 0.45 || b.isSleeping);
      if (!(ballDone && still && st.wt > 1.2) && st.wt < 7) return;
      const bomb = st._balls.find((b) => b.plugin.bomb); if (bomb) { this.explode(st, bomb.position.x, bomb.position.y, 210, bomb); st.wt = 0.6; return; }
      for (const b of st._balls) MT.Composite.remove(st._w.world, b); st._balls = []; st.shooting = false;
      if (st._k.length && !got && Math.random() < 0.7) { const k = pick(st._k); st.talk = { x: k.position.x, y: k.position.y - 60, t: 1.6, txt: pick(['Hé hé !', 'Même pas mal !', 'Raté !', 'Bêêê… quoi ?']) }; }
      if (st.n >= st.Q.length || !st._k.length) { this.endTurn(st); }
      return;
    }
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const [vx, vy] = this.botShot(st); st._pw = rnd(0.45, 0.9); this.launch(st, vx, vy); st._bt = rnd(1, 1.6); }
  },
  draw(c, st) {
    const T = st.time || 0, cam = st.cam || 0, k = seaKey(), cold = k === 'noel' || k === 'hiver' || k === 'nouvelan';
    catSky(c, st, T, cam); catGround(c, st, T); if (!st.order) return;
    const L = catLevel(st.lv);
    for (const l of L.L) { c.fillStyle = l.pil ? '#7a6a5a' : '#8a7a6a'; rr(c, l.x - l.w / 2, l.y - l.h / 2, l.w, l.h, l.pil ? 10 : 14); c.fill(); c.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(l.x - l.w / 3 + i * l.w / 5, l.y + (i % 2 ? 6 : -4), 6, 0, TAU); c.fill(); } if (!l.pil) { c.fillStyle = cold ? '#fff' : '#6aa84f'; rr(c, l.x - l.w / 2, l.top, l.w, 10, 5); c.fill(); } }
    for (const [x, y, a, w, h, m, hp] of st.bl || []) catBlock(c, x, y, a, w, h, m, hp, cold);
    for (const s of st.stars || []) if (!s.got) { c.save(); c.globalAlpha = 0.35 + 0.2 * Math.sin(T * 4); c.fillStyle = '#ffe680'; c.beginPath(); c.arc(s.x, s.y, 44, 0, TAU); c.fill(); c.restore(); emoji(c, '🌟', s.x, s.y + Math.sin(T * 2) * 6, 58, Math.sin(T) * 0.2); }
    for (const [x, y, a, helm] of st.kg || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(0, 4, 28, 0, TAU); c.fill(); c.restore(); emoji(c, '🐺', x, y, 58, a + Math.sin(T * 2 + x) * 0.04); if (helm) emoji(c, '🪖', x + Math.sin(a) * 26, y - Math.cos(a) * 26, 40, a); }
    for (const f of st.fx) { const kk = f.t; if (f.big) { c.fillStyle = `rgba(255,${(150 + 100 * kk) | 0},40,${kk})`; c.beginPath(); c.arc(f.x, f.y, 60 + (1 - kk / 0.6) * 200, 0, TAU); c.fill(); emoji(c, '💥', f.x, f.y, 160, 0); } else if (f.king) { c.fillStyle = `rgba(230,230,230,${kk * 0.7})`; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(f.x + Math.cos(i) * (1 - kk) * 70, f.y + Math.sin(i * 2) * (1 - kk) * 40, 22 * kk + 6, 0, TAU); c.fill(); } spTxt(c, '+' + f.pts, f.x, f.y - (0.9 - kk) * 130, 44, '#ffd84a'); } else if (f.star) { spTxt(c, '🌟 +300', f.x, f.y - (1 - kk) * 120, 52, '#ffe680'); } }
    for (const q of st.parts) { c.globalAlpha = Math.min(1, q.t * 2); if (q.wool) { c.fillStyle = '#fff'; c.beginPath(); c.arc(q.x, q.y, 8 * q.t + 3, 0, TAU); c.fill(); } else { c.fillStyle = q.m === 'v' ? 'rgba(170,225,255,.9)' : q.m === 'p' ? '#8a939c' : q.m === 't' ? '#c0392b' : '#b07a40'; c.fillRect(q.x - 6, q.y - 4, 12, 8); } c.globalAlpha = 1; }
    for (const [x, y, a, kd] of st.balls || []) { emoji(c, SL_EMO[kd], x, y, kd === 'belier' ? 76 : kd === 'mouton' && (st.balls || []).length > 1 ? 54 : 66, a); if (kd === 'rebond') { c.strokeStyle = '#4fa8ff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 36, 0, TAU); c.stroke(); } if (kd === 'petard') { c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(x + 20, y - 34 + Math.sin(T * 30) * 3, 6, 0, TAU); c.fill(); } }
    if (st.baa && st.balls && st.balls[0]) spBubble(c, st.balls[0][0], st.balls[0][1] - 80, 'Bêêêê !', 26, 0);
    if (st.talk) spBubble(c, st.talk.x, st.talk.y, st.talk.txt, 26, 0);
    const p = st.players[st.turn], P = st.pull, px = P ? P.x : SL.x, py = P ? P.y : SL.y, armed = !st.shooting && st.n < st.Q.length;
    c.strokeStyle = '#6b3f1d'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(SL.x, 820); c.lineTo(SL.x, SL.y + 70); c.lineTo(SL.x - 34, SL.y - 30); c.stroke();
    if (armed) { c.strokeStyle = '#4a2a14'; c.lineWidth = 9; c.beginPath(); c.moveTo(SL.x - 34, SL.y - 30); c.lineTo(px - 10, py); c.stroke(); }
    if (P) { const vx = ((SL.x - P.x) / SL.max) * 40, vy = ((SL.y - P.y) / SL.max) * 40; let x = SL.x, y = SL.y, ux = vx, uy = vy; c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 26; i++) { for (let kk = 0; kk < 2; kk++) { x += ux; y += uy; uy += 0.55; } c.beginPath(); c.arc(x, y, 7 - i * 0.2, 0, TAU); c.fill(); } }
    if (armed) { const kd = st.Q[st.n]; emoji(c, SL_EMO[kd], px, py, 70, 0); if (kd === 'rebond') { c.strokeStyle = '#4fa8ff'; c.lineWidth = 5; c.beginPath(); c.arc(px, py, 38, 0, TAU); c.stroke(); } }
    if (armed) { c.strokeStyle = '#4a2a14'; c.lineWidth = 9; c.beginPath(); c.moveTo(SL.x + 34, SL.y - 30); c.lineTo(px + 10, py); c.stroke(); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 22; c.beginPath(); c.moveTo(SL.x, SL.y + 70); c.lineTo(SL.x + 34, SL.y - 30); c.stroke();
    /* moutons qui attendent leur tour (ils sautillent) */
    for (let i = st.n + 1; i < st.Q.length; i++) { const j = i - st.n - 1, x = 70 + j * 62, y = 800 - Math.abs(Math.sin(T * 4 + j)) * 14, kd = st.Q[i]; emoji(c, SL_EMO[kd], x, y, 54, 0); if (kd === 'rebond') { c.strokeStyle = '#4fa8ff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke(); } }
    if (armed && !P && !p.bot) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 60, 470, 420, 56, 28); c.fill(); spTxt(c, 'Tire le mouton vers l’arrière, puis lâche', 270, 499, 24, '#fff', false); }
    if (st.shooting && !st.used && st.balls && st.balls[0] && st.balls[0][3] !== 'mouton' && !p.bot) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 560, 830, 480, 56, 28); c.fill(); spTxt(c, '👆 Touche l’écran : pouvoir !', 800, 859, 26, '#ffe08a', false); }
    /* bandeau */
    const stars = st.solo ? (DB.cat && DB.cat.st && DB.cat.st[st.lv]) || 0 : 0;
    c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 520, 18, 560, 54, 27); c.fill();
    spTxt(c, 'Niveau ' + st.lv + ' · ' + L.name + (st.solo ? '  ' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '  (' + (st.li + 1) + '/3)'), 800, 45, 26, '#fff', false);
    if (!st.solo) { const n = st.players.length; st.players.forEach((q, i) => { const x = 800 - (n - 1) * 130 + i * 260, act = q.seat === st.turn; c.fillStyle = act ? SEATS[q.seat].c : 'rgba(0,0,0,.4)'; rr(c, x - 115, 82, 230, 56, 28); c.fill(); emoji(c, q.bot ? '🤖' : q.emo, x - 80, 110, 32, 0); spTxt(c, String(q.pts), x + 10, 112, 28, '#fff', false); }); }
    else { c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 640, 82, 320, 44, 22); c.fill(); spTxt(c, '⭐ ' + st.tp + ' pts · 🐺 ' + (st.kg || []).length, 800, 105, 26, '#fff', false); }
    if (st.fb) { c.fillStyle = 'rgba(0,0,0,.55)'; c.font = `900 46px ${FONT}`; const w = c.measureText(st.fb.lab).width + 60; rr(c, 800 - w / 2, 170, w, 70, 35); c.fill(); spTxt(c, st.fb.lab, 800, 206, 46, '#ffd84a', false); }
  },
});

/* =====================================================================
   TROUPEAU EXPRESS (façon Sheep Dash) : touche un animal, il fonce tout droit dans le sens de sa flèche
   ===================================================================== */
const TX_N = 50, TX_D = [[0, -1], [1, 0], [0, 1], [-1, 0]], TX_CACHE = {}; /* haut, droite, bas, gauche */
const TX_ANI = ['🐑', '🐑', '🐑', '🐥', '🐷', '🐑', '🐐'];
function txLevel(n) { /* construction à l'envers : chaque nouvel animal doit avoir la voie libre parmi ceux déjà posés => toujours soluble */
  if (TX_CACHE[n]) return TX_CACHE[n];
  const R = catRng(n * 4241 + 17), d = (n - 1) / (TX_N - 1), C = Math.min(8, 4 + Math.floor(n / 9)), Rw = Math.min(10, C + 1 + Math.floor(n / 16)), want = Math.round(C * Rw * (0.42 + d * 0.38));
  const g = [...Array(Rw)].map(() => Array(C).fill(-1)), A = [], obs = [];
  const nob = n < 8 ? 0 : Math.min(5, 1 + Math.floor(n / 12)); for (let i = 0; i < nob; i++) { const x = Math.floor(R() * C), y = Math.floor(R() * Rw); if (g[y][x] === -1) { g[y][x] = obs.length % 2 ? -3 : -2; obs.push([x, y]); } } /* -3 = cadeau : il ne bloque jamais (l'animal le défonce au passage) */
  const clear = (x, y, dir, skip) => { const [dx, dy] = TX_D[dir]; let cx = x + dx, cy = y + dy; while (cx >= 0 && cy >= 0 && cx < C && cy < Rw) { if (g[cy][cx] !== -1 && g[cy][cx] !== -3 && g[cy][cx] !== skip) return false; cx += dx; cy += dy; } return true; };
  for (let t = 0; t < 4000 && A.length < want; t++) {
    const x = Math.floor(R() * C), y = Math.floor(R() * Rw), dir = Math.floor(R() * 4); if (g[y][x] !== -1) continue;
    const big = n >= 5 && R() < 0.12 + d * 0.15; /* vache sur deux cases : la queue derrière la tête */
    if (big) { const [dx, dy] = TX_D[dir], tx = x - dx, ty = y - dy; if (tx < 0 || ty < 0 || tx >= C || ty >= Rw || g[ty][tx] !== -1) continue; if (!clear(x, y, dir)) continue; const id = A.length; A.push({ x, y, dir, big: 1, e: '🐄' }); g[y][x] = id; g[ty][tx] = id; continue; }
    if (!clear(x, y, dir)) continue; const id = A.length; A.push({ x, y, dir, e: TX_ANI[Math.floor(R() * TX_ANI.length)] }); g[y][x] = id;
  }
  /* chaque cadeau doit se trouver sur la route d'au moins un animal (sinon on le déplace sur une case vide d'une route) */
  const onRoute = (gx, gy) => A.some((an) => { const [dx, dy] = TX_D[an.dir]; let x = an.x + dx, y = an.y + dy; while (x >= 0 && y >= 0 && x < C && y < Rw) { if (x === gx && y === gy) return true; x += dx; y += dy; } return false; });
  obs.forEach((o, oi) => { if (oi % 2 === 0 || onRoute(o[0], o[1])) return; const cand = []; for (const an of A) { const [dx, dy] = TX_D[an.dir]; let x = an.x + dx, y = an.y + dy; while (x >= 0 && y >= 0 && x < C && y < Rw) { if (g[y][x] === -1) cand.push([x, y]); x += dx; y += dy; } }
    if (cand.length) { const [x, y] = cand[Math.floor(R() * cand.length)]; g[o[1]][o[0]] = -1; g[y][x] = -3; obs[oi] = [x, y]; } });
  return (TX_CACHE[n] = { n, C, R: Rw, A, obs });
}
/* cris d'animaux synthétisés (aucun fichier son) */
function txVox(f0, f1, dur, vib, depth, type, fq, q, vol, am) { const a = au(); if (!a || !SOUND) return; const t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur); l.frequency.value = vib; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency);
  f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (am) { const m = a.createOscillator(), mg = a.createGain(); m.frequency.value = am; mg.gain.value = vol * 0.9; m.connect(mg); mg.connect(g.gain); m.start(t); m.stop(t + dur + 0.05); }
  o.connect(f); f.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05); }
const TX_CRI = {
  '🐑': () => { const p = rnd(0.9, 1.15); txVox(330 * p, 290 * p, 0.55, 11, 22, 'sawtooth', 1100, 2.5, 0.22); txVox(660 * p, 580 * p, 0.55, 11, 40, 'sawtooth', 2400, 4, 0.06); },
  '🐐': () => { const p = rnd(0.95, 1.1); txVox(470 * p, 420 * p, 0.45, 15, 40, 'sawtooth', 1500, 3, 0.2); },
  '🐥': () => { for (let i = 0; i < 2; i++) setTimeout(() => txVox(2300, 3400, 0.09, 0, 0, 'sine', 2800, 1, 0.12), i * 120); },
  '🐷': () => { txVox(140, 105, 0.32, 0, 0, 'sawtooth', 500, 3, 0.25, 28); noise(0.2, 0.05, 700); },
  '🐄': () => { txVox(125, 105, 0.9, 4, 3, 'sawtooth', 420, 2, 0.28); txVox(250, 205, 0.9, 4, 6, 'triangle', 700, 3, 0.06); },
};
function txCells(a) { if (!a.big) return [[a.x, a.y]]; const [dx, dy] = TX_D[a.dir]; return [[a.x, a.y], [a.x - dx, a.y - dy]]; }
const TX_VH = [1400, 900, 1800];
defGame({
  id: 'troupeau', name: 'Troupeau express', icon: '🐏', cat: 'strategie', min: 1, max: 4, target: 3, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#a8e063', '#56ab2f'], tag: '50 niveaux : fais sortir tout le troupeau !',
  how: 'Le pré est bondé ! Touche un animal : il fonce tout droit dans le sens de sa flèche et sort du pré… sauf si quelqu’un lui barre la route : il se cogne et revient. Trouve le bon ordre pour vider le pré. Seul : 50 niveaux, 3 cœurs par niveau (une bosse = un cœur). Les rochers et sapins ne bougent jamais. Les cadeaux 🎁 ne bloquent personne : fais passer un animal dessus, il les défonce au passage et tu gagnes un cœur (à plusieurs : une botte de foin pour les autres). À plusieurs : tout le monde a le même pré, le premier qui le vide gagne la manche ; une bosse t’étourdit 1 s et quand tu fais sortir 3 animaux d’affilée très vite, tu envoies une botte de foin 🌾 dans le pré des autres (elle s’envole au bout de 8 s) !',
  init(st) { st.H = stretchH(16, 2.0); if (st.players.length === 1) st.solo = 1; },
  round(st) {
    st.lv = st.solo ? Math.max(1, Math.min(TX_N, (DB.dash && DB.dash.lv) || 1)) : Math.min(TX_N, 4 + (st.round || 0) * 9 + ri(0, 6));
    const L = txLevel(st.lv); st.dt0 = 0;
    st.players.forEach((p) => Object.assign(p, { an: L.A.map((a, i) => ({ ...a, i, out: 0, mv: null })), hay: [], left: L.A.length, moves: 0, bumps: 0, hearts: 3, stun: 0, opened: {}, combo: [], done: 0, fx: [], bnext: rnd(1, 2) }));
  },
  views(st) { return spViews(st, TX_VH); },
  geo(L, VH) { const top = 150, bot = VH - 170, cs = Math.min(900 / L.C, (bot - top) / L.R), w = cs * L.C, h = cs * L.R; return { cs, x0: 500 - w / 2, y0: top + (bot - top - h) / 2, w, h }; },
  occ(st, p, x, y, skip) { const L = txLevel(st.lv), oi = L.obs.findIndex(([ox, oy]) => ox === x && oy === y); if (oi >= 0 && !p.opened[oi]) return oi % 2 ? { gift: oi } : 'o'; if (p.hay.some((h) => h.x === x && h.y === y)) return 'h'; for (const a of p.an) if (!a.out && a.i !== skip && txCells(a).some(([cx, cy]) => cx === x && cy === y)) return a; return null; },
  tapA(st, p, a) {
    if (a.out || a.mv || p.stun > 0 || p.done) return; const L = txLevel(st.lv), [dx, dy] = TX_D[a.dir]; let x = a.x + dx, y = a.y + dy, steps = 0, hit = null;
    const gifts = []; while (x >= 0 && y >= 0 && x < L.C && y < L.R) { const o = this.occ(st, p, x, y, a.i); if (o && o.gift !== undefined) gifts.push(o.gift); else if (o) { hit = o; break; } x += dx; y += dy; steps++; }
    for (const oi of gifts) this.openGift(st, p, oi);
    p.moves++; if (!p.bot || st.players.every((q) => q.bot)) (TX_CRI[a.e] || TX_CRI['🐑'])();
    if (!hit) { a.mv = { t: 0, ok: 1, dist: steps + 2 + (a.big ? 1 : 0) }; a.out = 1; p.left--; fx('swish'); const now = st.dt0; p.combo = p.combo.filter((t) => now - t < 2.2); p.combo.push(now);
      if (!st.solo && p.combo.length >= 3) { p.combo = []; this.sendHay(st, p); }
      if (p.left === 0) { p.done = 1; p.ft = st.dt0; } }
    else { a.mv = { t: 0, ok: 0, dist: steps, hit: typeof hit === 'object' ? hit.i : -1 }; p.bumps++; fx('bad'); if (st.solo) { p.hearts--; } else p.stun = 1.1; }
  },
  openGift(st, p, oi) { /* bonus : un cœur seul, une botte de foin pour les autres à plusieurs */
    const L = txLevel(st.lv); if (p.opened[oi]) return; p.opened[oi] = 1; const [gx, gy] = L.obs[oi]; p.fx.push({ k: 'gift', t: 1.4, x: gx, y: gy });
    if (st.solo) { p.hearts = Math.min(5, p.hearts + 1); p.fx.push({ k: 'heart', t: 1.4 }); } else this.sendHay(st, p); fx('goal'); },
  sendHay(st, p) { const L = txLevel(st.lv); for (const q of st.players) { if (q === p || q.done) continue; for (let t = 0; t < 40; t++) { const x = ri(0, L.C - 1), y = ri(0, L.R - 1); if (!this.occ(st, q, x, y)) { q.hay.push({ x, y, t: 8 }); q.fx.push({ k: 'hay', t: 1.2 }); break; } } } fx('pop'); p.fx.push({ k: 'sent', t: 1.2 }); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.players[0].an) return; st.dt0 += dt; const L = txLevel(st.lv), V = this.views(st);
    spRaw(st, raw, V, TX_VH, (p, x, y, ev, v) => { if (ev.ty !== 'd') return; const G = this.geo(L, v.VH), cx = Math.floor((x - G.x0) / G.cs), cy = Math.floor((y - G.y0) / G.cs); if (cx < 0 || cy < 0 || cx >= L.C || cy >= L.R) return; const o = this.occ(st, p, cx, cy); if (o && o.i !== undefined) this.tapA(st, p, o); else if (o) fx('tap'); });
    for (const p of st.players) {
      p.stun = Math.max(0, p.stun - dt); for (const h of p.hay) h.t -= dt; p.hay = p.hay.filter((h) => h.t > 0); for (const f of p.fx) f.t -= dt; p.fx = p.fx.filter((f) => f.t > 0);
      for (const a of p.an) if (a.mv) { a.mv.t += dt; if (a.mv.ok ? a.mv.t > 0.12 * a.mv.dist + 0.3 : a.mv.t > 0.12 * a.mv.dist * 2 + 0.35) a.mv = null; }
      if (p.bot && !p.done && p.stun <= 0) { p.bnext -= dt; if (p.bnext <= 0) { p.bnext = rnd(0.5, 1.1) * [0, 1.8, 1.25, 0.85][p.bot];
          const live = p.an.filter((a) => !a.out && !a.mv), free = live.filter((a) => { const [dx, dy] = TX_D[a.dir]; let x = a.x + dx, y = a.y + dy; while (x >= 0 && y >= 0 && x < L.C && y < L.R) { const o = this.occ(st, p, x, y, a.i); if (o && o.gift === undefined) return false; x += dx; y += dy; } return true; });
          const a = free.length && Math.random() > [0, 0.25, 0.12, 0.05][p.bot] ? pick(free) : live.length ? pick(live) : null; if (a) this.tapA(st, p, a); } }
    }
    if (st.solo) { const p = st.players[0];
      if (p.done && !st.endT) { st.endT = st.dt0; const D = (DB.dash = DB.dash || { lv: 1, best: {} }); D.best = D.best || {}; const tm = +(p.ft).toFixed(1); const rec = !D.best[st.lv] || tm < D.best[st.lv]; if (rec) D.best[st.lv] = tm; if (st.lv + 1 > (D.lv || 1)) D.lv = Math.min(TX_N, st.lv + 1); saveDB(); }
      if (st.endT && st.dt0 - st.endT > 1) { st.endT = 0; win(st, [p.seat], 'Niveau ' + st.lv + ' réussi ! ' + p.ft.toFixed(1) + ' s · ' + p.moves + ' coups · ' + '❤️'.repeat(p.hearts), 2.6, false); return; }
      if (p.hearts <= 0 && !p.done) { win(st, [], 'Plus de cœurs ! On recommence le niveau ' + st.lv + ' 🐑', 2.4, false); return; }
      return; }
    const fin = st.players.filter((p) => p.done); if (fin.length && !st.endT) st.endT = st.dt0;
    if (st.endT && st.dt0 - st.endT > 0.9) { st.endT = 0; const w = fin.sort((a, b) => a.ft - b.ft)[0]; win(st, [w.seat], pname(st, w.seat) + ' vide le pré en ' + w.ft.toFixed(1) + ' s (' + w.moves + ' coups)', 2.6); }
  },
  drawBoard(c, st, p, v) {
    const L = txLevel(st.lv), VH = v.VH, G = this.geo(L, VH), T = st.time || 0, k = seaKey(), cold = k === 'noel' || k === 'hiver' || k === 'nouvelan', sea = seaTheme();
    const bgc = cold ? ['#dfeaf6', '#b9cde6'] : k === 'halloween' ? ['#2a1f36', '#140d1c'] : k === 'ete' ? ['#9be36a', '#5fbf3f'] : ['#8fd46a', '#4fa83a'];
    const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, bgc[0]); g.addColorStop(1, bgc[1]); c.fillStyle = g; c.fillRect(-20, -20, 1040, VH + 40);
    for (let i = 0; i < 18; i++) { const x = (i * 157) % 1000, y = (i * 263) % VH; emoji(c, cold ? '❄️' : k === 'halloween' ? '🍂' : '🌼', x, y, 26, Math.sin(T + i) * 0.3); }
    if (sea && sea.garland) seaGarland(c, 20, 980, G.y0 - 70, T, sea.garland, 18);
    /* pré : damier d'herbe et clôture */
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, G.x0 - 18, G.y0 - 10, G.w + 36, G.h + 36, 26); c.fill();
    for (let y = 0; y < L.R; y++) for (let x = 0; x < L.C; x++) { c.fillStyle = cold ? ((x + y) % 2 ? '#f4f8ff' : '#e6eef9') : k === 'halloween' ? ((x + y) % 2 ? '#3d3350' : '#352b46') : (x + y) % 2 ? '#a6e07a' : '#97d66a'; c.fillRect(G.x0 + x * G.cs, G.y0 + y * G.cs, G.cs + 0.5, G.cs + 0.5); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 8; c.strokeRect(G.x0 - 6, G.y0 - 6, G.w + 12, G.h + 12); c.fillStyle = '#6b3f1d';
    for (let i = 0; i <= L.C; i++) for (const yy of [G.y0 - 6, G.y0 + G.h + 6]) { c.fillRect(G.x0 + i * G.cs - 6, yy - 12, 12, 24); }
    for (let i = 0; i <= L.R; i++) for (const xx of [G.x0 - 6, G.x0 + G.w + 6]) { c.fillRect(xx - 12, G.y0 + i * G.cs - 6, 24, 12); }
    const obsE = k === 'noel' || k === 'nouvelan' ? '🎄' : cold ? '⛄' : k === 'halloween' ? '🎃' : '🪨';
    L.obs.forEach(([x, y], oi) => { const X = G.x0 + (x + 0.5) * G.cs, Y = G.y0 + (y + 0.5) * G.cs;
      if (oi % 2 === 0) { emoji(c, obsE, X, Y, G.cs * 0.8, 0); return; }
      if (p.opened[oi]) return; c.save(); c.globalAlpha = 0.3 + 0.2 * Math.sin(T * 4 + oi); c.fillStyle = '#ffe680'; c.beginPath(); c.arc(X, Y, G.cs * 0.48, 0, TAU); c.fill(); c.restore();
      emoji(c, '🎁', X, Y + Math.sin(T * 3 + oi) * G.cs * 0.03, G.cs * 0.74, Math.sin(T * 2 + oi) * 0.08); if (Math.floor(T * 2 + oi) % 3 === 0) emoji(c, '✨', X + G.cs * 0.3, Y - G.cs * 0.3, G.cs * 0.3, 0); });
    for (const h of p.hay) { const a = Math.min(1, h.t / 0.4, (8 - h.t) * 4); c.globalAlpha = a; emoji(c, '🌾', G.x0 + (h.x + 0.5) * G.cs, G.y0 + (h.y + 0.5) * G.cs - (h.t < 0.4 ? (0.4 - h.t) * 200 : 0), G.cs * 0.8, Math.sin(T * 6) * 0.1); c.globalAlpha = 1; }
    /* animaux */
    for (const a of p.an) {
      if (a.out && !a.mv) continue; const [dx, dy] = TX_D[a.dir]; let off = 0;
      if (a.mv) { const t = a.mv.t, sp = 1 / 0.12; if (a.mv.ok) off = Math.max(0, t - 0.08) * sp * (1 + t * 2); else { const go = a.mv.dist * 0.12, d0 = Math.min(a.mv.dist + 0.25, t * sp); off = t < go + 0.12 ? d0 : Math.max(0, (a.mv.dist + 0.25) - (t - go - 0.12) * sp); } }
      const cells = txCells(a), cx = cells.reduce((s, q) => s + q[0], 0) / cells.length, cy = cells.reduce((s, q) => s + q[1], 0) / cells.length;
      const x = G.x0 + (cx + 0.5 + dx * off) * G.cs, y = G.y0 + (cy + 0.5 + dy * off) * G.cs, bob = a.mv ? Math.abs(Math.sin(a.mv.t * 25)) * G.cs * 0.08 : Math.sin(T * 2 + a.i) * G.cs * 0.02, sz = G.cs * (a.big ? 1.15 : 0.82);
      c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(x, y + G.cs * 0.32, G.cs * (a.big && dx ? 0.8 : 0.36), G.cs * (a.big && dy ? 0.7 : 0.12), 0, 0, TAU); c.fill();
      if (a.mv && a.mv.ok) for (let i = 1; i < 4; i++) { c.fillStyle = `rgba(255,255,255,${0.35 - i * 0.08})`; c.beginPath(); c.arc(x - dx * i * G.cs * 0.25, y - dy * i * G.cs * 0.25 + G.cs * 0.2, G.cs * 0.12, 0, TAU); c.fill(); }
      c.save(); c.translate(x, y - bob); if (a.big && dy) c.rotate(dy > 0 ? -Math.PI / 2 : Math.PI / 2); else if (dx > 0) c.scale(-1, 1); emoji(c, a.e, 0, 0, sz, !a.big && dy ? dy * 0.15 : 0); if (seaKey()) { c.translate(0, -sz * 0.05); seaHat(c, '', sz * 0.85, true); } c.restore();
      /* flèche centrée sur l'animal, bien détourée */ c.save(); c.translate(x, y - bob + G.cs * 0.05); c.rotate(Math.atan2(dy, dx)); const s = G.cs * (a.big ? 0.19 : 0.16), path = () => { c.beginPath(); c.moveTo(s, 0); c.lineTo(s * 0.05, -s * 0.72); c.lineTo(s * 0.05, -s * 0.3); c.lineTo(-s * 0.85, -s * 0.3); c.lineTo(-s * 0.85, s * 0.3); c.lineTo(s * 0.05, s * 0.3); c.lineTo(s * 0.05, s * 0.72); c.closePath(); };
      c.lineJoin = 'round'; path(); c.strokeStyle = 'rgba(20,20,40,.9)'; c.lineWidth = Math.max(4, G.cs * 0.06); c.stroke(); path(); c.fillStyle = a.mv && !a.mv.ok ? '#ff6b6b' : '#ffffff'; c.fill(); path(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.stroke(); c.restore();
      if (a.mv && !a.mv.ok && a.mv.t < 0.12 * a.mv.dist + 0.5 && a.mv.t > 0.12 * a.mv.dist) spTxt(c, '💫', x, y - G.cs * 0.5, G.cs * 0.4, '#fff', false);
    }
    /* infos */
    spTxt(c, 'Niveau ' + st.lv + '  ·  🐑 ' + p.left + '  ·  ⏱ ' + (p.done ? p.ft : st.dt0).toFixed(1) + ' s', 500, v.mode ? 44 : 60, v.mode === 2 ? 60 : 44, '#fff');
    const by = VH - 95; if (st.solo) spTxt(c, '❤️'.repeat(Math.max(0, p.hearts)) + '🤍'.repeat(Math.max(0, 3 - p.hearts)) + '   ·   coups : ' + p.moves, 500, by, 46, '#fff');
    else spTxt(c, pname(st, p.seat) + '  ·  coups : ' + p.moves + '  ·  ⭐ ' + p.score, 500, by, v.mode === 2 ? 56 : 42, '#fff');
    if (p.stun > 0) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(G.x0, G.y0, G.w, G.h); spTxt(c, '💫 Bing !', 500, G.y0 + G.h / 2, 90, '#ffd84a'); }
    for (const f of p.fx) { if (f.k === 'gift') { const X = G.x0 + (f.x + 0.5) * G.cs, Y = G.y0 + (f.y + 0.5) * G.cs, u = 1.4 - f.t; for (let i = 0; i < 12; i++) { const an = i * 0.52; c.fillStyle = ['#ff3b4a', '#ffd84a', '#4cd964', '#4aa8ff'][i % 4]; c.globalAlpha = Math.min(1, f.t); c.fillRect(X + Math.cos(an) * u * G.cs * 1.6, Y + Math.sin(an) * u * G.cs * 1.6 + u * u * G.cs, 10, 6); } c.globalAlpha = 1; emoji(c, '🎉', X, Y - u * G.cs * 0.6, G.cs * 0.7, 0); continue; }
      if (f.k === 'heart') { spTxt(c, '🎁 +❤️ Un cœur en plus !', 500, G.y0 + G.h / 2 - (1.4 - f.t) * 80, 54, '#ffb3c8'); continue; }
      spTxt(c, f.k === 'hay' ? '🌾 Botte de foin reçue !' : '🌾 Envoyée aux autres !', 500, G.y0 + G.h / 2 - (1.2 - f.t) * 80, 54, f.k === 'hay' ? '#ff8a8a' : '#7dff8a'); }
    if (p.done) spTxt(c, '🎉 Pré vidé !', 500, G.y0 + G.h / 2, 100, '#ffe680');
  },
  draw(c, st) {
    { const k = seaKey(), cold = k === 'noel' || k === 'hiver' || k === 'nouvelan'; bgGrad(c, cold ? '#b9cde6' : k === 'halloween' ? '#2a1f36' : '#5fbf3f', cold ? '#7f98bd' : k === 'halloween' ? '#0d0812' : '#2f7a22'); } if (!st.players[0].an) return; const V = this.views(st);
    for (const v of V) { spBegin(c, v); this.drawBoard(c, st, st.players[v.s], v); c.restore(); }
    if (V.length > 1 || !st.solo) spScores(c, st, V, (p) => (p.done ? '🏁' : '🐑' + p.left));
  },
});
