'use strict';
/* =====================================================================
   NINJA RUN — plateforme qui défile, sur le moteur de Ninja Baston
   Avance vers le torii : trous, passerelles, pics, scies, jets de feu, méchants qui
   tombent du ciel petit à petit, lanternes de sauvegarde, et un chef à battre au bout.
   Seul : 50 niveaux. À plusieurs : coopération (les robots sont des alliés).
   ===================================================================== */
const NR = { GY: 700, LV: 50 };
const NR_K = Object.assign({}, NJ, { X0: 30, X1: 1e6 });
function nrRng(seed) { let s = seed >>> 0 || 3; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const NR_CACHE = {};
const NR_STY = [ /* styles de niveau : poids des éléments [trou, escalier, pics, scie, feu, ressort, flèches, mobiles, fragiles, pont] */
  { n: 'Sentier', w: [3, 2, 2, 1, 1, 1, 1, 1, 0, 0] },
  { n: 'Toits', w: [4, 2, 0, 1, 0, 1, 1, 3, 1, 1] },
  { n: 'Temple', w: [1, 1, 3, 3, 1, 0, 3, 1, 0, 0] },
  { n: 'Volcan', w: [3, 1, 1, 1, 4, 1, 0, 1, 3, 1] },
  { n: 'Forêt', w: [2, 3, 1, 1, 0, 3, 1, 2, 1, 0] },
  { n: 'Ponts suspendus', w: [2, 1, 1, 0, 1, 1, 1, 2, 2, 4] },
];
function nrGen(lv) {
  if (NR_CACHE[lv]) return NR_CACHE[lv];
  const R = nrRng(lv * 7919 + 17), rn = (a, b) => a + (b - a) * R(), GY = NR.GY, sty = NR_STY[(lv - 1) % NR_STY.length];
  const W = Math.round(Math.min(14000, 6400 + lv * 150)), G = [], PL = [], HZ = [], SP = [], CP = [120], CO = [], MV = [], CR = [], SPR = [], ARW = [];
  let x = 900, s0 = 0, lastSp = 700, lastCp = 0;
  const coinsLine = (x0, x1, y) => { for (let cx = x0; cx <= x1; cx += 70) CO.push([Math.round(cx), Math.round(y)]); };
  const pickF = () => { const w = sty.w.map((v, k) => (k >= 2 && lv < [0, 0, 2, 4, 7, 3, 9, 5, 10, 12][k] ? 0 : v)), t = w.reduce((a, b) => a + b, 0); let r = R() * t; for (let k = 0; k < w.length; k++) { r -= w[k]; if (r < 0) return k; } return 0; };
  const diff = Math.min(1, lv / 40);
  while (x < W - 1500) {
    const f = pickF();
    if (f === 0) { /* trou */
      const gap = Math.round(170 + R() * (90 + diff * 230)); G.push([s0, x]);
      if (gap > 310) { const m = x + gap / 2; PL.push([Math.round(m - 85), Math.round(m + 85), GY - 140]); coinsLine(m - 60, m + 60, GY - 200); } else coinsLine(x + 40, x + gap - 40, GY - 230);
      x += gap; s0 = x; x += Math.round(rn(380, 760));
    } else if (f === 1) { /* escalier de passerelles */
      const n = 2 + Math.floor(R() * 3); let px = x + 60, py = GY - 150;
      for (let k = 0; k < n; k++) { const w = Math.round(rn(170, 280)); PL.push([Math.round(px), Math.round(px + w), Math.round(py)]); coinsLine(px + 30, px + w - 30, py - 60); px += w + rn(60, 150); py -= rn(90, 140); if (py < GY - 520) py = GY - 300; }
      if (lv > 6 && R() < 0.5) HZ.push({ k: 'spike', x0: Math.round(x + 80), x1: Math.round(Math.min(px, x + 560)) });
      x = Math.round(px + 160);
    } else if (f === 2) { const w = Math.round(rn(90, 110 + diff * 120)); HZ.push({ k: 'spike', x0: x + 120, x1: x + 120 + w }); coinsLine(x + 110, x + 130 + w, GY - 220); x += 260 + w + Math.round(rn(150, 400)); }
    else if (f === 3) { const L = Math.round(rn(260, 440)); HZ.push({ k: 'saw', x0: x + 60, x1: x + 60 + L, y: GY - 40, sp: rn(0.5, 0.9 + diff * 0.8), ph: R() * 6 }); x += L + 260; }
    else if (f === 4) { const n = R() < 0.4 ? 2 : 1; for (let k = 0; k < n; k++) HZ.push({ k: 'fire', x: x + 150 + k * 170, per: rn(2.2, 3.2), ph: R() * 3 }); coinsLine(x + 60, x + 240 + (n - 1) * 170, GY - 240); x += 420 + (n - 1) * 170; }
    else if (f === 5) { /* ressort vers une passerelle haute */ SPR.push(x + 120); const py = GY - rn(380, 470); PL.push([x + 220, x + 460, Math.round(py)]); coinsLine(x + 240, x + 440, py - 60); x += 620; }
    else if (f === 6) { /* lanceur de flèches */ ARW.push({ x: x + 520, y: GY - rn(40, 120) | 0, per: rn(1.8, 2.8), ph: R() * 2 }); x += 640; }
    else if (f === 7) { /* passerelle mobile au-dessus d'un trou */ const gap = Math.round(rn(380, 560)); G.push([s0, x]); PL.push([x + 40, x + 210, GY - 120]); MV.push({ i: PL.length - 1, ax: gap - 260, ay: 0, sp: rn(0.5, 0.9), ph: R() * 6, b: [x + 40, x + 210, GY - 120] }); coinsLine(x + 60, x + gap - 60, GY - 230); x += gap; s0 = x; x += Math.round(rn(300, 600)); }
    else if (f === 8) { /* passerelles qui s'effondrent au-dessus d'un trou */ const n = 2 + Math.floor(R() * 2), gap = 120 + n * 210; G.push([s0, x]); for (let k = 0; k < n; k++) { PL.push([x + 40 + k * 210, x + 190 + k * 210, GY - 110 - (k % 2) * 60]); CR.push(PL.length - 1); } coinsLine(x + 60, x + gap - 60, GY - 230); x += gap; s0 = x; x += Math.round(rn(300, 600)); }
    else { /* pont : petites passerelles sur un grand trou, certaines bougent */ const n = 3 + Math.floor(R() * 3), gap = 160 + n * 180; G.push([s0, x]); for (let k = 0; k < n; k++) { const px = x + 60 + k * 180, py = GY - 100 - Math.round(Math.sin(k * 1.3) * 60); PL.push([px, px + 110, py]); if (R() < 0.3 + diff * 0.3) MV.push({ i: PL.length - 1, ax: 0, ay: 70, sp: rn(0.7, 1.2), ph: R() * 6, b: [px, px + 110, py] }); } coinsLine(x + 70, x + gap - 70, GY - 260); x += gap; s0 = x; x += Math.round(rn(300, 600)); }
    if (x - lastSp > 600 && x < W - 1500) { SP.push({ x: Math.round(x - 200), n: 1 + (lv > 6 && R() < 0.5 ? 1 : 0) + (lv > 22 && R() < 0.4 ? 1 : 0) }); lastSp = x; }
    if (x - lastCp > 1900 && x < W - 1500) { CP.push(Math.round(Math.max(s0 + 80, x - 120))); lastCp = x; }
  }
  G.push([s0, W]);
  const arena = W - 1300; PL.push([arena + 250, arena + 560, GY - 170], [arena + 700, arena + 1010, GY - 170]);
  CP.push(arena - 60);
  const onG = (px) => G.some(([a, b]) => px > a + 40 && px < b - 40);
  const cps = CP.filter(onG);
  /* les méchants apparaissent au milieu d'un sol assez large, jamais au bord d'un trou */
  for (const S of SP) { let best = null, bd = 1e9; for (const [a, b] of G) { if (b - a < 320) continue; const m = clamp(S.x + 250, a + 140, b - 140), d = Math.abs(m - (S.x + 250)); if (d < bd) { bd = d; best = [a, b, m]; } } if (best) { S.sx = best[2]; S.a = best[0]; S.b = best[1]; } else S.sx = S.x + 250; }
  return (NR_CACHE[lv] = { W, G, PL, HZ, SP, CP: cps.length ? cps : [120], CO, MV, CR, SPR, ARW, arena, gate: W - 260, sty });
}
function nrMovers(L, T, cr) { /* positions des passerelles mobiles / effondrées à l'instant T */
  for (const m of L.MV) { const P = L.PL[m.i], k = Math.sin(T * m.sp + m.ph) * 0.5 + 0.5; P[0] = m.b[0] + m.ax * k; P[1] = m.b[1] + m.ax * k; P[2] = m.b[2] - m.ay * k; }
  for (const i of L.CR) { const P = L.PL[i], t = cr && cr[i]; if (P._y === undefined) P._y = P[2]; P[2] = t > 0.6 ? 6000 : P._y; }
}
function nrFloor(L, x) { for (const [a, b] of L.G) if (x >= a && x <= b) return NR.GY; return null; }
function nrBoss(lv) {
  const sk = clamp(0.1 + (0.8 * (lv - 1)) / 49, 0, 0.92);
  if (lv % 5 === 0) { const B = NJ_BOSS[(lv / 5 - 1) % NJ_BOSS.length]; return { name: B.n, emo: B.e, c: B.c, sk: Math.min(1, sk + 0.1), mhp: 180 + lv * 3, lives: lv >= 30 ? 2 : 1, sz: 1.3, boss: 1 }; }
  const F = NJ_FOES[(lv * 7) % NJ_FOES.length]; return { name: 'Chef ' + F.n, emo: F.e, c: F.c, sk: Math.min(0.95, sk + 0.06), mhp: 110 + lv * 2, lives: 1, sz: 1.15, boss: 1 };
}
defGame(Object.assign({}, BASTON_MOTEUR, {
  id: 'ninjarun', name: 'Ninja Run', icon: '⛩️', cat: 'baston', min: 1, max: 4, humans: [1, 2], target: 5, input: 'raw', rawKeys: true, layout: 'full', orient: 'landscape', board: [1600, 900],
  fixedView: true, noCorners: true, noCount: true, music: 'baston', fit: true, grad: ['#ff9a3d', '#3a0f4a'],
  tag: 'Plateformes, pièges et méchants jusqu’au torii',
  how: 'Avance vers la droite jusqu’au grand portail torii ⛩️. Joystick : ←→ pour courir, ↑ pour sauter (encore ↑ en l’air pour le double saut), ↓ pour descendre d’une passerelle. 👊 Poing et 🦶 Pied, avec les mêmes combos que Ninja Baston. Saute par-dessus les trous, les pics, les scies, les jets de feu et les flèches ; méfie-toi des passerelles qui bougent ou qui s’effondrent, et utilise les ressorts. Chaque niveau a son style (sentier, toits, temple, volcan, forêt, ponts suspendus). Des méchants tombent du ciel au fil du chemin ; ramasse les pièces 🪙 et les objets qu’ils laissent. Les lanternes 🏮 sont des points de sauvegarde : si tu tombes ou si tu es K.O., tu repars de la dernière (3 vies). Au bout, un chef garde le portail : bats-le pour passer. Seul : 50 niveaux, de plus en plus longs et difficiles. À plusieurs : on joue ensemble (les robots sont des alliés).',
  SOLO_NOCLOCK: 1, NOWALL: 1,
  K: NR_K, ATK: NJ_ATK, WPN: NJ_W, BON: NJ_B, PL: {}, AR: NJ_AR, TEAM: NJ_TEAM, CAMDY: 210,
  init(st) { st.solo = st.players.length === 1 && !st.players[0].bot ? 1 : 0; st.tm = 'ffa'; st._pt = {}; st.evn = 0; st.mlv = 1; },
  round(st) {
    st.sid = Math.random().toString(36).slice(2, 8); st.ev = []; st.pj = []; st.it = []; st.tr = []; st.endT = 0; st.slow = 0; st.shk = 0; st.res = null;
    if (st.solo) { const D = (DB[this.id] = DB[this.id] || { lv: 1 }); st.lv = clamp(D.lv || 1, 1, NR.LV); } else st.lv = clamp(st.mlv, 1, NR.LV);
    const L = nrGen(st.lv); st.lay = 'n' + st.lv; this.PL[st.lay] = L.PL; st.W = L.W;
    st.ar = (st.lv * 5 + Math.floor(st.lv / 7)) % NJ_AR.length; st.cr = {}; st.aw = []; st.awT = {}; st.traps = 0; st.nIt = 1e9; st.clock = 999; st.intro = 0; st.T = 0;
    st.sp = L.SP.map(() => 0); st.cp = L.CP[0]; st.cpi = 0; st.co = L.CO.map(() => 0); st.coins = 0; st.bossOn = 0; st.bossDead = 0; st.nid = 20; st.lvT = 2.6;
    this.setup(st);
  },
  setup(st) {
    st.F = st.players.map((p, i) => this.mk({ id: i, seat: i, team: 0, name: p.name, emo: p.emo, c: SEATS[i].c, d: SEATS[i].d, sk: p.bot ? [0, 0.4, 0.65, 0.86][p.bot] : 0, bot: p.bot ? 1 : 0, mhp: 100, lives: 3, x: 140 + i * 70, face: 1 }));
  },
  floorAt(st, x) { return nrFloor(nrGen(st.lv), x); },
  clampF(st, f) { f.x = clamp(f.x, 30, st.W - 30); if (f.seat >= 0 && !st.bossDead) f.x = Math.min(f.x, nrGen(st.lv).gate); },
  fellOut(st, f) { if (f.s === 'ko' || f.out) return; if (f.seat < 0) { f.out = 1; f.lives = 0; return; } f.y = 1400; this.ko(st, f, 0, null, true); f.vy = 0; f.vx = 0; },
  respawn(st, f) {
    if (f.lives <= 0) { f.out = 1; return; }
    if (f.seat < 0) { f.out = 1; return; }
    const x = st.cp + f.seat * 50; Object.assign(f, { x, y: -60, vx: 0, vy: 0, s: 'fall', t: 0, gnd: 0, pl: -1, hp: f.mhp, inv: 2, atk: null, rot: 0, jumps: 1, ch: '' });
    this.ev(st, 'rsp', { x }); fx('njrsp');
  },
  leader(st) { const H = st.F.filter((f) => f.seat >= 0 && !f.out && f.s !== 'ko'); return H.length ? H.reduce((a, b) => (b.x > a.x ? b : a)) : st.F[0]; },
  spawnFoe(st, o, x) {
    const L = nrGen(st.lv); let sx = x; for (let k = 0; k < 20 && nrFloor(L, sx) === null; k++) sx += 60;
    const f = this.mk(Object.assign({ id: st.nid++, seat: -1, team: 1, d: shade(o.c, -0.45), bot: 1, x: sx, y: -100 - Math.random() * 120, gnd: 0, s: 'fall', face: -1, inv: 0.8 }, o));
    st.F.push(f); this.ev(st, 'rsp', { x: sx }); return f;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.F) return;
    st.T += dt; st.lvT = Math.max(0, st.lvT - dt);
    const L0 = nrGen(st.lv), ox = L0.MV.map((m) => L0.PL[m.i][0]); nrMovers(L0, st.T, st.cr);
    L0.MV.forEach((m, k) => { const dx = L0.PL[m.i][0] - ox[k]; if (dx) for (const f of st.F) if (f.gnd && f.pl === m.i) f.x += dx; }); /* on est porté par la passerelle */
    for (const i of L0.CR) { if (st.cr[i] === undefined && st.F.some((f) => f.seat >= 0 && f.gnd && f.pl === i)) { st.cr[i] = 0; this.ev(st, 'crk', {}); } if (st.cr[i] !== undefined) { st.cr[i] += dt; if (st.cr[i] > 3.8) delete st.cr[i]; } }
    for (const sx of L0.SPR) for (const f of st.F) if (f.gnd && f.pl < 0 && Math.abs(f.x - sx) < 42 && !f.out && f.s !== 'ko') { f.vy = -this.K.JV * 1.7; f.gnd = 0; f.jumps = 1; f.s = 'jump'; fx('njjump'); this.ev(st, 'spr', { x: sx }); }
    const ldx = this.leader(st).x;
    L0.ARW.forEach((a, k) => { if (Math.abs(a.x - ldx) > 1500) return; st.awT[k] = (st.awT[k] || a.ph) + dt; if (st.awT[k] > a.per) { st.awT[k] = 0; st.aw.push({ x: a.x - 30, y: a.y, vx: -760 }); fx('swish'); } });
    for (const w of st.aw) { w.x += w.vx * dt; for (const f of st.F) { if (f.seat < 0 || f.out || f.s === 'ko' || f.inv > 0) continue; if (Math.abs(f.x - w.x) < 26 && w.y > f.y - 160 * f.sz && w.y < f.y + 5) { f.hp -= 15; f.inv = 0.9; w.dead = 1; this.ev(st, 'hit', { x: Math.round(f.x), y: Math.round(w.y), d: 15, id: f.id }); fx('njh'); if (f.hp <= 0) this.ko(st, f, -1, null, true); else { f.s = 'hurt'; f.t = 0; f.stun = 0.25; f.vx = -260; } } } }
    st.aw = st.aw.filter((w) => !w.dead && w.x > ldx - 1800);
    for (const f of st.F) if (!f.out && f.s !== 'ko' && f.y > 1150) this.fellOut(st, f); /* tombé dans un trou (même s'il a glissé sous le sol) */
    BASTON_MOTEUR.update.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw);
    if (st.endT) return;
    const L = nrGen(st.lv), ld = this.leader(st), sk = clamp(0.06 + (0.78 * (st.lv - 1)) / 49, 0, 0.9);
    /* méchants qui arrivent petit à petit */
    L.SP.forEach((S, i) => { if (st.sp[i] || ld.x < S.x - 650) return; st.sp[i] = 1;
      for (let k = 0; k < S.n; k++) { const F = NJ_FOES[(st.lv * 3 + i * 5 + k * 7) % NJ_FOES.length], r = Math.random(), e = this.spawnFoe(st, { name: F.n, emo: F.e, c: F.c, sk: clamp(sk - k * 0.05, 0.04, 0.9), mhp: 55 + st.lv, lives: 1 }, (S.sx || S.x + 250) + (k - (S.n - 1) / 2) * 110); e.pa = (S.a || e.x - 300) + 70; e.pb = (S.b || e.x + 300) - 70; if (st.lv > 5 && r < 0.3) { e.w = 'shur'; e.wu = this.WPN.shur.u; } else if (st.lv > 12 && r < 0.5) { e.w = 'katana'; e.wu = this.WPN.katana.u; } } fx('njrsp'); });
    if (!st.bossOn && ld.x > L.arena + 120) { st.bossOn = 1; const B = this.spawnFoe(st, nrBoss(st.lv), L.arena + 950); B.isBoss = 1; this.ev(st, 'boss', {}); fx('njgong' in SFX ? 'njgong' : 'boom');
      if (st.lv > 15) { const F = NJ_FOES[(st.lv * 5) % NJ_FOES.length]; this.spawnFoe(st, { name: F.n, emo: F.e, c: F.c, sk, mhp: 55 + st.lv, lives: 1 }, L.arena + 700); } }
    if (st.bossOn && !st.bossDead && !st.F.some((f) => f.isBoss && !f.out && !(f.s === 'ko' && f.lives <= 0))) { st.bossDead = 1; this.ev(st, 'open', {}); fx('win'); }
    /* lanternes */
    while (st.cpi + 1 < L.CP.length && ld.x > L.CP[st.cpi + 1]) { st.cpi++; st.cp = L.CP[st.cpi]; this.ev(st, 'cp', { x: st.cp }); fx('njbon'); }
    /* pièges */
    for (const f of st.F) { if (f.out || f.s === 'ko' || f.inv > 0 || f.s === 'air') continue;
      for (const h of L.HZ) { let hit = 0;
        if (h.k === 'spike') hit = f.gnd && f.pl < 0 && f.x > h.x0 && f.x < h.x1;
        else if (h.k === 'saw') { const sx = h.x0 + (h.x1 - h.x0) * (0.5 + 0.5 * Math.sin(st.T * h.sp * 2 + h.ph)); hit = Math.abs(f.x - sx) < 52 && f.y > h.y - 50 && f.y - 150 * f.sz < h.y + 40; }
        else if (h.k === 'fire') { const ph = ((st.T + h.ph) % h.per) / h.per; hit = ph > 0.55 && ph < 0.85 && Math.abs(f.x - h.x) < 46 && f.y > NR.GY - 320; }
        if (hit) { const dmg = f.seat >= 0 ? 25 : 40; f.hp -= dmg; f.inv = 1.1; this.ev(st, 'hit', { x: Math.round(f.x), y: Math.round(f.y - 90), d: dmg, id: f.id }); fx('njh');
          if (f.hp <= 0) this.ko(st, f, -f.face, null, true); else { f.s = 'air'; f.t = 0; f.gnd = 0; f.pl = -1; f.vy = -820; f.vx = -f.face * 280; f.spin = -f.face * 5; f.atk = null; } break; } } }
    /* pièces */
    for (const f of st.F) { if (f.seat < 0 || f.out) continue; L.CO.forEach(([cx, cy], i) => { if (!st.co[i] && Math.abs(f.x - cx) < 40 && cy > f.y - 170 && cy < f.y + 10) { st.co[i] = 1; st.coins++; fx('chip' in SFX ? 'chip' : 'pop'); } }); }
    /* butin des méchants battus */
    for (const f of st.F) if (f.seat < 0 && f.s === 'ko' && !f._dr) { f._dr = 1; if (Math.random() < (f.isBoss ? 1 : 0.3)) { const r = Math.random(), w = r < 0.45; st.it.push({ k: w ? pick(['katana', 'baton', 'shur', 'hammer']) : r < 0.75 ? 'potion' : r < 0.9 ? 'star' : 'life', w: w ? 1 : 0, x: f.x, y: f.y - 200, vy: 210, land: 0, t: 0 }); } }
    /* alliés restés trop loin derrière */
    for (const f of st.F) if (f.seat >= 0 && !f.out && f.s !== 'ko' && ld.x - f.x > 1300) { f.x = ld.x - 120; f.y = -60; f.gnd = 0; f.vy = 0; f.s = 'fall'; }
    st.F = st.F.filter((f) => f.seat >= 0 || !f.out || (f.s === 'ko' && f.t < 1.5));
  },
  bot(st, f, dt) {
    BASTON_MOTEUR.bot.call(this, st, f, dt);
    const L = nrGen(st.lv);
    if (f.seat < 0) {
      const H = st.F.filter((g) => g.seat >= 0 && !g.out && g.s !== 'ko'); let tg = null, d = 1e9; for (const g of H) { const dd = Math.abs(g.x - f.x) + Math.abs(g.y - f.y) * 0.5; if (dd < d) { d = dd; tg = g; } }
      if (d > (f.isBoss ? 1300 : 850)) { /* personne en vue : il fait sa ronde */ f.pd = f.pd || (Math.random() < 0.5 ? 1 : -1); if (f.pa !== undefined) { if (f.x < f.pa) f.pd = 1; if (f.x > f.pb) f.pd = -1; } f.ix = 0.32 * f.pd; f.iy = 0; f.bq = []; tg = null; }
      if (f.gnd && f.pl < 0 && Math.abs(f.ix) > 0.1 && this.floorAt(st, f.x + Math.sign(f.ix) * 70) === null) {
        const dir = Math.sign(f.ix); let far = null; for (const [a, b] of L.G) { if (dir > 0 && a > f.x && (far === null || a < far)) far = a; if (dir < 0 && b < f.x && (far === null || b > far)) far = b; }
        const gap = far === null ? 1e9 : Math.abs(far - f.x);
        if (tg && (tg.x - f.x) * dir > 0 && gap < 330) { f.jq = 0.15; f.ix = dir; } /* il saute le trou pour te poursuivre */
        else { f.ix = 0; if (!tg) f.pd = -dir; } }
      return;
    }
    if (f.bot && !this.foes(st, f).length) f.ix = 0.9; /* allié robot : il avance */
    if (f.bot && f.gnd && f.ix > 0.1) { for (const h of L.HZ) { const hx = h.k === 'fire' ? h.x : h.x0; if (hx - f.x > 40 && hx - f.x < 150) { f.jq = 0.15; break; } } if (f.pl < 0 && this.floorAt(st, f.x + 70) === null) f.jq = 0.15; }
  },
  endCheck(st, dt) {
    if (st.endT) { st.endT -= dt; if (st.endT <= 0) this.finish(st); return; }
    const H = st.F.filter((f) => f.seat >= 0);
    if (H.every((f) => f.out)) { st.res = st.solo ? 'lose' : -1; st.endT = 1.6; return; }
    if (st.bossDead && H.some((f) => !f.out && f.x > st.W - 230)) { st.res = st.solo ? 'win' : 0; st.endT = 1.8; this.ev(st, 'goal', {}); fx('win'); }
  },
  finish(st) {
    if (st.solo) return BASTON_MOTEUR.finish.call(this, st);
    if (st.res === 0) { st.mlv = Math.min(NR.LV, st.mlv + 1); win(st, st.players.map((p) => p.seat), '⛩️ Niveau ' + st.lv + ' terminé ensemble ! 🪙 ' + st.coins, 2.8); }
    else win(st, [], 'Tout le monde est K.O.… on recommence le niveau ' + st.lv, 2.6, false);
  },
  camHook(g, st, dt, VW, VH, C) {
    const z0 = Math.max(VW / 1600, VH / 1010), H = st.F.filter((f) => f.seat >= 0 && !f.out), ld = this.leader(st);
    let tx = ld.x + (ld.face || 1) * 160, ty = (H.length ? Math.min(...H.map((f) => f.y)) : NR.GY) - 210; if (st.bossOn && !st.bossDead) tx = Math.max(tx, nrGen(st.lv).arena + 500);
    const tz = z0 * 1.04; tx = clamp(tx, VW / 2 / tz, st.W - VW / 2 / tz); ty = clamp(ty, VH / 2 / tz - 200, 1012 - VH / 2 / tz);
    const a = 1 - Math.exp(-dt * 4); if (Math.abs(tx - C.x) > 1500) C.x = tx; C.x += (tx - C.x) * a; C.y += (ty - C.y) * a; C.z += (tz - C.z) * a; C.VW = VW; C.VH = VH; return C;
  },
  decor(c, st, T, cam, layer) { nrDecor(c, st, T, cam, layer, this); },
  drawFront(c, st, T) { for (const f of st.F) { if (f.seat >= 0 || f.out || f.s === 'ko') continue; const w = f.isBoss ? 140 : 70, y = f.y - 200 * (f.sz || 1); c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, f.x - w / 2 - 3, y - 3, w + 6, 14, 7); c.fill(); c.fillStyle = f.isBoss ? '#ff3b5a' : '#ffb43a'; rr(c, f.x - w / 2, y, (w * Math.max(0, f.hp)) / f.mhp, 8, 4); c.fill(); if (f.isBoss) { c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = BM_INK; c.strokeText(f.name, f.x, y - 16); c.fillStyle = '#ffd84a'; c.fillText(f.name, f.x, y - 16); } } },
  hud(c, st, T, dt, VW) {
    const F = st.F, so = st.solo; st.F = F.filter((f) => f.seat >= 0); st.solo = 1; bmHud(c, this, st, T, dt, VW); st.F = F; st.solo = so;
    const L = nrGen(st.lv), ld = this.leader(st), w = Math.min(520, VW - 700), x0 = VW / 2 - w / 2, y = 104;
    c.fillStyle = 'rgba(12,6,24,.6)'; rr(c, x0 - 14, y - 16, w + 28, 32, 16); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, x0, y - 4, w, 8, 4); c.fill();
    for (const cx of L.CP) { c.fillStyle = cx <= st.cp ? '#ffb43a' : 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x0 + (cx / L.W) * w, y, 5, 0, TAU); c.fill(); }
    emoji(c, '⛩️', x0 + w, y, 26, 0); for (const f of st.F) if (f.seat >= 0 && !f.out) { c.fillStyle = f.c; c.beginPath(); c.arc(x0 + (clamp(f.x, 0, L.W) / L.W) * w, y, 9, 0, TAU); c.fill(); }
    c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffd84a'; c.fillText('🪙 ' + st.coins, x0 - 120, y);
    if (st.lvT > 0) { c.globalAlpha = Math.min(1, st.lvT); c.textAlign = 'center'; c.font = `900 70px ${FONT}`; c.lineWidth = 12; c.strokeStyle = BM_INK; const t1 = 'Niveau ' + st.lv; c.strokeText(t1, VW / 2, 330); c.fillStyle = '#fff'; c.fillText(t1, VW / 2, 330); c.font = `800 32px ${FONT}`; c.lineWidth = 7; const t2 = L.sty.n + ' · ' + NJ_AR[st.ar].n + ' · ' + nrBoss(st.lv).name + ' t’attend au bout'; c.strokeText(t2, VW / 2, 392); c.fillStyle = '#ffd84a'; c.fillText(t2, VW / 2, 392); c.globalAlpha = 1; }
    if (st.bossOn && !st.bossDead && Math.floor(T * 2) % 2) { c.textAlign = 'center'; c.font = `900 34px ${FONT}`; c.fillStyle = '#ff3b5a'; c.fillText('⚔️ Bats le chef pour ouvrir le portail !', VW / 2, 160); }
    if (st.bossDead && !st.endT) { c.textAlign = 'center'; c.font = `900 34px ${FONT}`; c.fillStyle = '#3ddc84'; c.fillText('⛩️ Le portail est ouvert : fonce !', VW / 2, 160); }
  },
}));
/* ================= décor ================= */
function nrDecor(c, st, T, cam, layer, g) {
  const L = nrGen(st.lv); if (g && g.PL && !g.PL[st.lay]) g.PL[st.lay] = L.PL; const ar = NJ_AR[st.ar || 0].id, P = NJ_PAINT[ar], C = njLayers(ar), th = typeof seaTheme === 'function' ? seaTheme() : null;
  if (layer === 'back') {
    njDecor(c, st, T, { x: 800 + Math.sin(cam.x / 1700) * 130, y: cam.y, z: cam.z, VW: cam.VW, VH: cam.VH }, 'back', g);
    /* silhouettes proches qui défilent : on sent qu'on avance */
    const VW = cam.VW || 1600, VH = cam.VH || 900, k = 0.45, off = -((cam.x * k) % 700);
    c.save(); c.globalAlpha = 0.35; c.fillStyle = '#10081e';
    for (let x = off - 700; x < VW + 700; x += 350) { const id = Math.floor((x - off + cam.x * k) / 350); const h = 120 + ((id * 37) % 5) * 30; if (id % 3 === 0) { c.fillRect(x + 40, VH - h - 60, 14, h); c.beginPath(); c.moveTo(x - 10, VH - h - 50); c.lineTo(x + 104, VH - h - 50); c.lineTo(x + 47, VH - h - 110); c.fill(); } else { for (let b = 0; b < 3; b++) c.fillRect(x + b * 26, VH - h - 40 - b * 20, 9, h + 40 + b * 20); } }
    c.restore(); return;
  }
  if (layer === 'world') {
    /* sol en morceaux, avec les bords des trous */
    for (const [a, b] of L.G) {
      if (b < cam.x - 1400 || a > cam.x + 1400) continue;
      c.save(); c.beginPath(); c.rect(a, NR.GY, b - a, 600); c.clip();
      for (let tx = Math.floor(Math.max(a, cam.x - 1400) / 1600) * 1600; tx < Math.min(b, cam.x + 1400); tx += 1600) c.drawImage(C.g, tx, NR.GY);
      c.restore();
      c.fillStyle = 'rgba(0,0,0,.35)'; if (a > 0) c.fillRect(a, NR.GY, 10, 600); if (b < L.W) c.fillRect(b - 10, NR.GY, 10, 600);
      if (th && th.snow) seaSnowCap(c, (a + b) / 2, NR.GY + 2, b - a, 12);
    }
    nrMovers(L, st.T, st.cr);
    L.PL.forEach(([x0, x1, y], i) => { if (x1 < cam.x - 1400 || x0 > cam.x + 1400 || y > 2000) return; const cr = L.CR.includes(i), t = st.cr && st.cr[i]; c.save(); if (t !== undefined) c.translate(Math.sin(T * 60) * 3 * Math.min(1, t * 2), 0); if (cr) c.globalAlpha = t !== undefined ? 1 - t * 0.5 : 1; P.plat(c, x0, x1, y, T); c.restore();
      if (cr) { c.strokeStyle = 'rgba(30,15,10,.7)'; c.lineWidth = 3; c.beginPath(); for (let k = 1; k < 4; k++) { const cx = x0 + ((x1 - x0) * k) / 4; c.moveTo(cx, y + 2); c.lineTo(cx + 8, y + 12); c.lineTo(cx - 4, y + 22); } c.stroke(); }
      if (L.MV.some((m) => m.i === i)) { c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(x0 + 10, y + 10, 5, 0, TAU); c.arc(x1 - 10, y + 10, 5, 0, TAU); c.fill(); }
      if (th && th.snow) seaSnowCap(c, (x0 + x1) / 2, y + 1, x1 - x0, 10); });
    for (const sx of L.SPR) { if (Math.abs(sx - cam.x) > 1400) continue; c.fillStyle = '#5a5f6c'; c.fillRect(sx - 34, NR.GY - 12, 68, 12); c.strokeStyle = '#c8ccd6'; c.lineWidth = 5; c.beginPath(); for (let k = 0; k < 5; k++) { c.moveTo(sx - 22, NR.GY - 14 - k * 7); c.lineTo(sx + 22, NR.GY - 18 - k * 7); } c.stroke(); c.fillStyle = '#ff4d5e'; rr(c, sx - 38, NR.GY - 54, 76, 14, 7); c.fill(); }
    L.ARW.forEach((a) => { if (Math.abs(a.x - cam.x) > 1500) return; c.fillStyle = '#6b4a2a'; rr(c, a.x - 24, a.y - 60, 48, NR.GY - a.y + 60, 10); c.fill(); c.fillStyle = '#c8282e'; rr(c, a.x - 30, a.y - 22, 60, 44, 12); c.fill(); c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(a.x - 30, a.y, 9, 0, TAU); c.fill(); emoji(c, '👹', a.x, a.y - 80, 40, 0); });
    for (const w of st.aw || []) { c.save(); c.translate(w.x, w.y); c.strokeStyle = '#6b4226'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(56, 0); c.stroke(); c.fillStyle = '#c8ccd4'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(4, -7); c.lineTo(4, 7); c.fill(); c.fillStyle = '#ff4d5e'; c.beginPath(); c.moveTo(56, 0); c.lineTo(68, -8); c.lineTo(60, 0); c.lineTo(68, 8); c.fill(); c.restore(); }
    /* pièges */
    for (const h of L.HZ) {
      if (h.k === 'spike') { if (h.x1 < cam.x - 1400 || h.x0 > cam.x + 1400) continue; for (let x = h.x0; x < h.x1; x += 24) { const gr = c.createLinearGradient(0, NR.GY - 44, 0, NR.GY); gr.addColorStop(0, '#f2f4f8'); gr.addColorStop(1, '#6a7080'); c.fillStyle = gr; c.beginPath(); c.moveTo(x, NR.GY); c.lineTo(x + 12, NR.GY - 44); c.lineTo(x + 24, NR.GY); c.fill(); } }
      else if (h.k === 'saw') { const sx = h.x0 + (h.x1 - h.x0) * (0.5 + 0.5 * Math.sin(st.T * h.sp * 2 + h.ph)); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 6; c.beginPath(); c.moveTo(h.x0, NR.GY - 4); c.lineTo(h.x1, NR.GY - 4); c.stroke(); c.save(); c.translate(sx, h.y); c.rotate(T * 14); c.fillStyle = '#c8ccd6'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24, r = i % 2 ? 34 : 46; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.fillStyle = '#5a5f6c'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.restore(); }
      else if (h.k === 'fire') { const ph = ((st.T + h.ph) % h.per) / h.per; c.fillStyle = '#4a4f5c'; rr(c, h.x - 30, NR.GY - 26, 60, 30, 8); c.fill();
        if (ph > 0.4 && ph < 0.55) { c.fillStyle = `rgba(255,140,40,${(ph - 0.4) * 5})`; c.beginPath(); c.arc(h.x, NR.GY - 30, 16, 0, TAU); c.fill(); }
        if (ph > 0.55 && ph < 0.85) { const hgt = 300 * Math.min(1, (ph - 0.55) * 10); for (let i = 0; i < 3; i++) { const gr = c.createLinearGradient(0, NR.GY - hgt, 0, NR.GY); gr.addColorStop(0, 'rgba(255,230,120,0)'); gr.addColorStop(0.4, ['#ffd84a', '#ff9a3d', '#ff4d2a'][i]); gr.addColorStop(1, '#ff3b1a'); c.fillStyle = gr; const w = 40 - i * 10 + Math.sin(T * 30 + i) * 6; c.beginPath(); c.moveTo(h.x - w, NR.GY - 20); c.quadraticCurveTo(h.x - w * 0.4, NR.GY - hgt * 0.6, h.x + Math.sin(T * 20) * 8, NR.GY - hgt); c.quadraticCurveTo(h.x + w * 0.4, NR.GY - hgt * 0.6, h.x + w, NR.GY - 20); c.fill(); } } }
    }
    /* lanternes de sauvegarde */
    L.CP.forEach((x, i) => { if (Math.abs(x - cam.x) > 1400) return; const on = x <= st.cp; c.fillStyle = '#3a2a1a'; c.fillRect(x - 5, NR.GY - 150, 10, 150); if (on) { const gl = c.createRadialGradient(x, NR.GY - 160, 4, x, NR.GY - 160, 70); gl.addColorStop(0, 'rgba(255,200,90,.85)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, NR.GY - 160, 70, 0, TAU); c.fill(); } emoji(c, '🏮', x, NR.GY - 165, 46, Math.sin(T * 2 + i) * 0.1); if (!on) { c.globalAlpha = 0.45; c.fillStyle = '#000'; c.beginPath(); c.arc(x, NR.GY - 165, 22, 0, TAU); c.fill(); c.globalAlpha = 1; } });
    /* pièces */
    L.CO.forEach(([x, y], i) => { if (st.co && st.co[i] || Math.abs(x - cam.x) > 1400) return; c.save(); c.translate(x, y + Math.sin(T * 3 + i) * 5); c.scale(Math.abs(Math.cos(T * 3 + i * 0.4)) * 0.8 + 0.2, 1); emoji(c, '🪙', 0, 0, 34, 0); c.restore(); });
    /* barrière du chef + torii */
    if (!st.bossDead) { const x = L.gate; c.save(); c.globalAlpha = 0.5 + 0.2 * Math.sin(T * 6); const gr = c.createLinearGradient(x - 20, 0, x + 20, 0); gr.addColorStop(0, 'rgba(255,60,90,0)'); gr.addColorStop(0.5, 'rgba(255,80,120,.9)'); gr.addColorStop(1, 'rgba(255,60,90,0)'); c.fillStyle = gr; c.fillRect(x - 20, NR.GY - 520, 40, 520); c.restore(); }
    const tx = L.W - 150; c.fillStyle = '#c8282e'; c.fillRect(tx - 120, NR.GY - 330, 26, 330); c.fillRect(tx + 94, NR.GY - 330, 26, 330); c.fillRect(tx - 160, NR.GY - 340, 320, 30); c.fillStyle = '#1a1a24'; c.fillRect(tx - 180, NR.GY - 370, 360, 26); c.fillStyle = '#c8282e'; c.fillRect(tx - 140, NR.GY - 270, 280, 20);
    if (st.bossDead) { c.save(); c.globalAlpha = 0.35 + 0.2 * Math.sin(T * 4); c.fillStyle = '#fff6c0'; c.fillRect(tx - 94, NR.GY - 310, 188, 310); c.restore(); }
    if (th && th.deco) emoji(c, th.deco, tx, NR.GY - 410, 60, 0);
    return;
  }
  if (layer === 'screen') njDecor(c, st, T, cam, 'screen', g);
}
