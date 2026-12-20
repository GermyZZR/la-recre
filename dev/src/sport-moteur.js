'use strict';
/* =====================================================================
   COUCHE SPORT du moteur de baston (réutilisable)
   Ballons (rebonds, frappe par les coups, possession), buts et score,
   chrono + but en or, équipes, remise en jeu, IA « joueur de balle »,
   tableau de score. Un sport-baston = Object.assign({}, SPORT_MOTEUR, { … }).
   ===================================================================== */
/* frappe de balle par défaut selon le coup : [vx vers l'avant, vy] */
const SB_KICK = {
  jab: [950, -260], cross: [1050, -200], upper: [260, -1350], k1: [760, -720], k2: [880, -640], round: [1450, -380], knee: [420, -1150], palm: [1350, -150],
  lowp: [800, -120], sweep: [560, -820], dashp: [1300, -220], flyk: [1450, -320], apunch: [1050, 120], aupper: [180, -1400], slam: [650, 1300], akick: [1250, -220], dive: [1150, 650],
};
const SB_TEAM = [{ n: 'Rouges', c: '#ff4d5e', d: '#a8202e' }, { n: 'Bleus', c: '#3d9bff', d: '#1a4a9a' }];
const SB_HURT = { hurt: 1, air: 1, down: 1, dizzy: 1, ko: 1, getup: 1 };
const SPORT_MOTEUR = Object.assign({}, BASTON_MOTEUR, {
  BR: 26, BG: 1800, REST: 0.72, BF: 0.35, CEIL: 60, KP: 1, GRAB: 950, BHURT: 1150, TIME: 120, GOALS: 5, TEAM: SB_TEAM, TOOL: null, MHP: 100,
  init(st) {
    st.solo = st.players.length === 1 && !st.players[0].bot ? 1 : 0;
    st.tm = this.FFA ? (st.players.length >= 3 ? null : 'ffa') : 'team'; st._pt = {}; st.evn = 0;
  },
  round(st) {
    Object.assign(st, { sid: Math.random().toString(36).slice(2, 8), ev: [], pj: [], it: [], tr: [], endT: 0, slow: 0, shk: 0, res: null, pause: 0, sc: [0, 0], gold: 0, traps: 0, nTr: 999, kside: -1 });
    if (st.solo) { const D = (DB[this.id] = DB[this.id] || { lv: 1 }); st.lv = Math.max(1, Math.min(this.LEVELS || 30, D.lv || 1)); }
    const L = st.solo ? this.level(st.lv) : {}; st.L = L;
    const A = this.ARS || [0, 1, 2, 3, 4, 5, 6]; st.ar = st.solo ? A[(st.lv - 1) % A.length] : pick(A);
    st.lay = L.lay !== undefined ? L.lay : ri(0, this.PL.length - 1);
    st.clock = L.time || this.TIME; st.goalTo = L.goals || this.GOALS; st.nIt = rnd(5, 8);
    st.intro = st.tm ? 1.7 : 0;
    this.setup(st); /* refait après le choix équipes / chacun pour soi */
  },
  pickSet(st, m) { if (st.tm !== null) return; st.tm = m; fx('go'); st.intro = 1.7; this.setup(st); },
  setup(st) {
    const n = st.players.length, F = (st.F = []);
    const team = (s) => (st.tm === 'ffa' ? s : n === 1 ? 0 : n === 2 ? s : n === 3 ? (s === 0 ? 0 : 1) : s % 2);
    st.players.forEach((p, i) => F.push(this.mk({ id: i, seat: i, team: team(i), name: p.name, emo: p.emo, c: SEATS[i].c, d: SEATS[i].d, sk: p.bot ? [0, 0.32, 0.6, 0.86][p.bot] : 0, bot: p.bot ? 1 : 0, mhp: this.MHP * (n === 3 && i === 0 && st.tm === 'team' ? 1.5 : 1), lives: 99, tool: this.TOOL })));
    if (st.solo) {
      const L = st.L;
      (L.ally || []).forEach((o, k) => F.push(this.mk({ id: 20 + k, seat: -1, team: 0, name: o.name, emo: o.emo, c: o.c || '#4fd18a', d: shade(o.c || '#4fd18a', -0.45), sk: o.sk, bot: 1, mhp: this.MHP, lives: 99, tool: this.TOOL })));
      (L.foes || []).forEach((o, k) => F.push(this.mk({ id: 10 + k, seat: -1, team: 1, name: o.name, emo: o.emo, c: o.c, d: shade(o.c, -0.45), sk: o.sk, bot: 1, mhp: o.mhp || this.MHP, lives: 99, sz: o.sz || 1, boss: o.boss, tool: this.TOOL })));
    }
    /* à plusieurs : des robots complètent les équipes trop petites (volley à 2, prisonniers à 3…) */
    if (!st.solo && this.MINTEAM && st.tm === 'team') {
      const MATES = [['Robo', '🤖', '#9aa6b8'], ['Robotte', '🦾', '#c8a0ff'], ['Bip', '👾', '#7ad1c8']]; let k = 0;
      for (const t of [0, 1]) while (F.filter((f) => f.team === t).length < this.MINTEAM) { const M = MATES[k % 3]; F.push(this.mk({ id: 30 + k, seat: -1, team: t, name: M[0], emo: M[1], c: M[2], d: shade(M[2], -0.45), sk: 0.55, bot: 1, mhp: this.MHP, lives: 99, tool: this.TOOL })); k++; }
    }
    this.kickoff(st, -1);
  },
  /* remise en jeu : chacun dans son camp, ballon au centre (ou au service) */
  place(st) {
    const cnt = [0, 0, 0, 0];
    for (const f of st.F) {
      const k = cnt[f.team]++, side = st.tm === 'ffa' ? (f.team % 2 ? 1 : -1) * (f.team > 1 ? 0.5 : 1) : f.team === 0 ? -1 : 1;
      const x = this.spawnX ? this.spawnX(st, f, k) : 800 + side * (330 + k * 170);
      Object.assign(f, { x, y: this.K.GY, vx: 0, vy: 0, gnd: 1, pl: -1, s: 'idle', t: 0, atk: null, ch: '', bq: [], jq: 0, inv: 0.5, rot: 0, hs: 0, face: x < 800 ? 1 : -1, out: 0, hp: Math.max(f.hp, f.mhp * 0.6) });
      if (this.onPlace) this.onPlace(st, f);
    }
  },
  kickoff(st, side) { this.place(st); st.B = []; this.reset(st, side); },
  reset(st, side) { st.B.push(this.newBall(800 + (side < 0 ? 0 : side === 0 ? -120 : 120), 260)); },
  newBall(x, y, o) { return Object.assign({ x, y, vx: 0, vy: 0, r: this.BR, k: this.BALL || 'foot', last: -1, lt: -1, h: -1, t: 0, fire: 0, cd: 0, r2: 0 }, o); },
  afterPause(st) { if (!st.endT) this.kickoff(st, st.kside); },
  /* un point / un but */
  score(st, team, pts, txt, x, y) {
    if (st.pause > 0 || st.endT) return;
    st.sc[team] += pts; st.kside = 1 - team; st.pause = 1.8; st.shk = 0.8;
    this.ev(st, 'goal', { txt: txt || 'BUT !', col: this.TEAM[team % 2].c, x: Math.round(x || 800), y: Math.round(y || 500) }); fx('njko');
    if (st.gold || st.sc[team] >= st.goalTo) { st.res = team; st.endT = 2.2; }
  },
  endCheck(st, dt) {
    if (st.endT) { st.endT -= dt; if (st.endT <= 0) this.finish(st); return; }
    if (this.endRule && this.endRule(st)) return;
    if (st.clock <= 0 && !st.gold) {
      if (st.sc[0] !== st.sc[1]) { st.res = st.sc[0] > st.sc[1] ? 0 : 1; st.endT = 1.6; this.ev(st, 'goal', { txt: 'FIN !', col: '#ffd84a', x: 800, y: 400 }); }
      else { st.gold = 1; this.ev(st, 'goal', { txt: this.GOLD || 'BUT EN OR !', col: '#ffd84a', x: 800, y: 400 }); fx('go'); }
    }
  },
  teamName(st, t) { const ms = st.F.filter((f) => f.team === t && f.seat >= 0); if (st.tm === 'ffa' || (ms.length === 1 && st.F.filter((f) => f.team === t).length === 1)) return ms.length ? pname(st, ms[0].seat) : t ? 'Les adversaires' : 'Toi'; return 'Les ' + this.TEAM[t % 2].n; },
  finish(st) {
    const res = st.res;
    if (st.solo) {
      const D = (DB[this.id] = DB[this.id] || { lv: 1 }), N = this.LEVELS || 30;
      const sc = this.UNIT ? ' (' + st.sc[0] + ' à ' + st.sc[1] + ')' : '';
      if (res === 0) { if (st.lv + 1 > (D.lv || 1)) D.lv = Math.min(N, st.lv + 1); saveDB(); win(st, [0], st.lv >= N ? '🏆 Les ' + N + ' niveaux sont terminés ! Champion !' : 'Niveau ' + st.lv + ' gagné' + sc + ' ! Place au niveau ' + (st.lv + 1), 2.8, false); if (st.lv >= N) st.over = true; }
      else win(st, [], 'Perdu' + sc + ' · on rejoue le niveau ' + st.lv, 2.6, false);
      return;
    }
    if (res === null || res < 0) { win(st, [], 'Égalité !', 2.4, false); return; }
    const ws = st.F.filter((f) => f.team === res && f.seat >= 0).map((f) => f.seat);
    win(st, ws, sbWins(this.teamName(st, res), ws.length) + ' ' + Math.max(...st.sc) + ' à ' + Math.min(...st.sc) + ' !', 3);
  },
  respawn(st, f) {
    const x = this.spawnX ? this.spawnX(st, f, 0) : f.team === 0 ? 300 : 1300;
    Object.assign(f, { x, y: -90, vx: 0, vy: 0, s: 'fall', t: 0, gnd: 0, pl: -1, hp: f.mhp, inv: 1.2, atk: null, rot: 0, jumps: 1, ch: '', lives: 99 });
    this.ev(st, 'rsp', { x }); fx('njrsp');
  },
  ko(st, d, dir, a, trap) { BASTON_MOTEUR.ko.call(this, st, d, dir, a, trap); st.slow = 0.3; d.lives = 99; this.dropBall(st, d, dir); },
  /* ---------- ballons ---------- */
  holder(st, b) { return b.h >= 0 ? st.F.find((f) => f.id === b.h) : null; },
  held(st, f) { return (st.B || []).find((b) => b.h === f.id); },
  dropBall(st, f, dir) { for (const b of st.B || []) if (b.h === f.id) { b.h = -1; b.vx = (dir || f.face) * 260; b.vy = -520; b.cd = 0.35; b.ng = f.id; b.ngT = 0.6; } },
  sportStep(st, dt) { for (const b of st.B || []) this.ballStep(st, b, dt); st.B = (st.B || []).filter((b) => !b.dead); if (this.rules) this.rules(st, dt); },
  ballStep(st, b, dt) {
    b.t += dt; b.cd = Math.max(0, b.cd - dt); b.fire = Math.max(0, b.fire - dt); b.ngT = Math.max(0, (b.ngT || 0) - dt); if (!b.ngT) b.ng = -1;
    if (b.h >= 0) {
      const f = this.holder(st, b);
      if (!f || f.out || f.s in SB_HURT) { b.h = -1; b.cd = 0.3; }
      else { const z = f.sz || 1; if (this.holdPos) { const P = this.holdPos(st, f, b); b.x = P[0]; b.y = P[1]; } else { b.x = f.x + f.face * 34 * z; b.y = f.y - (f.s === 'crouch' ? 60 : 96) * z; } b.vx = f.vx; b.vy = f.vy; b.lt = f.team; b.last = f.id; return; }
    }
    const py = b.y; b.vy += (b.g === undefined ? this.BG : b.g) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r2 += (b.vx * dt) / b.r;
    if (this.ballWalls) this.ballWalls(st, b, py);
    else {
      if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * this.REST; this.boing(st, b); }
      if (b.x + b.r > 1600) { b.x = 1600 - b.r; b.vx = -Math.abs(b.vx) * this.REST; this.boing(st, b); }
    }
    if (b.y - b.r < this.CEIL && b.vy < 0) { b.y = this.CEIL + b.r; b.vy = Math.abs(b.vy) * this.REST; this.boing(st, b); }
    for (const P of this.PL[st.lay] || []) if (b.vy > 0 && py + b.r <= P[2] + 2 && b.y + b.r >= P[2] && b.x > P[0] && b.x < P[1]) { b.y = P[2] - b.r; b.vy = -b.vy * this.REST; this.boing(st, b); }
    const GY = this.ballFloor ? this.ballFloor(st, b) : this.K.GY;
    if (GY !== null && b.y + b.r >= GY) {
      b.y = GY - b.r;
      if (b.vy > 140) { if (this.onFloor) this.onFloor(st, b); b.vy = -b.vy * this.REST; this.boing(st, b); } else b.vy = 0;
      b.vx *= Math.pow(this.BF, dt);
    }
    if (GY === null && b.y > 1400 && this.onLost) this.onLost(st, b);
    /* contact avec les combattants */
    for (const f of st.F) {
      if (f.out || f.s === 'ko' || b.dead) continue;
      const B = this.box(f), nx = clamp(b.x, B[0], B[1]), ny = clamp(b.y, B[2], B[3]), dx = b.x - nx, dy = b.y - ny, d = Math.hypot(dx, dy);
      if (d > b.r) continue;
      const sp = Math.hypot(b.vx, b.vy);
      if (this.HOLD && b.h < 0 && b.cd <= 0 && b.ng !== f.id && !(f.s in SB_HURT) && (sp < this.GRAB || b.lt === f.team) && (!this.canGrab || this.canGrab(st, f, b))) {
        if (this.held(st, f)) continue; b.h = f.id; b.last = f.id; b.lt = f.team; b.fire = 0; fx('njpick'); if (this.onGrab) this.onGrab(st, f, b); continue;
      }
      if (sp > this.BHURT && b.lt >= 0 && b.lt !== f.team && f.inv <= 0 && !(f.s in SB_HURT) && b.cd <= 0) {
        const a = st.F.find((q) => q.id === b.last);
        if (this.ballBody && this.ballBody(st, b, f, a)) continue;
        this.hit(st, a, f, { dmg: b.fire ? 14 : 7, kb: [b.fire ? 520 : 300, b.fire ? -520 : -260], down: b.fire ? 1 : 0, hs: 0.35, sfx: 'njh' }, b.x, b.y, Math.sign(b.vx) || 1, b.fire ? 1 : 0);
        this.ev(st, 'bhit', { x: Math.round(b.x), y: Math.round(b.y), p: 1, txt: b.fire ? 'BAM !' : 'PAF !' }); b.cd = 0.2;
      }
      /* rebond sur le corps */
      let nX = d > 0.01 ? dx / d : Math.sign(b.x - f.x) || 1, nY = d > 0.01 ? dy / d : 0; const vn = b.vx * nX + b.vy * nY;
      if (vn < 0) { b.vx -= 1.6 * vn * nX; b.vy -= 1.6 * vn * nY; b.vx = b.vx * 0.8 + f.vx * 0.6; }
      b.x = nx + nX * (b.r + 1); b.y = ny + nY * (b.r + 1);
      if (f.gnd && Math.abs(f.vx) > 60 && Math.abs(b.y - (f.y - 30)) < 60) b.vx = f.vx * 1.25 + Math.sign(f.vx) * 60; /* on pousse la balle en courant (dribble) */
    }
  },
  boing(st, b) { const sp = Math.hypot(b.vx, b.vy); if (sp > 380 && b.t - (b.bt || 0) > 0.08) { b.bt = b.t; fx('bounce'); } },
  /* un coup touche le ballon */
  ballHit(st, a, A, X0, X1, Y0, Y1) {
    const H = (a.atk.hb = a.atk.hb || {});
    (st.B || []).forEach((b, i) => {
      if (b.h >= 0 || H[i]) return;
      const nx = clamp(b.x, X0 - 10, X1 + 10), ny = clamp(b.y, Y0 - 10, Y1 + 10); if (Math.hypot(b.x - nx, b.y - ny) > b.r) return;
      H[i] = 1; this.kick(st, a, b, this.ATK[a.atk.n] || A);
    });
  },
  kick(st, a, b, A) {
    const n = a.atk.n, K = (this.KICK && this.KICK[n]) || SB_KICK[n] || [900, -300];
    let vx = K[0] * a.face, vy = K[1]; const pw = (this.KP || 1) * (a.bf.p > 0 ? 1.3 : 1);
    vx *= pw; vy *= pw;
    if (this.kickAdj) [vx, vy] = this.kickAdj(st, a, b, A, vx, vy, n);
    b.vx = vx; b.vy = vy; b.last = a.id; b.lt = a.team; b.cd = 0.08; b.fire = A.fin || a.bf.p > 0 ? 1.4 : 0;
    a.hs = 0.05; st.shk = Math.min(1, st.shk + (A.fin ? 0.45 : 0.15));
    this.ev(st, 'bhit', { x: Math.round(b.x), y: Math.round(b.y), p: A.fin ? 1 : 0 }); fx(A.fin ? 'njh' : 'njk');
    if (this.onKick) this.onKick(st, a, b, A);
  },
  onHit(st, a, d, A) { if (this.held(st, d)) { this.dropBall(st, d, a ? a.face : 1); this.ev(st, 'txt', { x: Math.round(d.x), y: Math.round(d.y - 190), txt: this.STEAL || 'Volé !', col: '#ffd84a', s: 0.8 }); } },
  preAtk(st, f, btn) { const b = this.held(st, f); return b && this.holdAct ? this.holdAct(st, f, b, btn) !== false : false; },
  /* lancer : vise une cible avec une parabole (hauteur max donnée) */
  throwTo(b, tx, ty, peak, sp) {
    const g = b.g === undefined ? this.BG : b.g;
    if (peak) { const top = Math.min(b.y, ty) - peak, vy = -Math.sqrt(2 * g * Math.max(20, b.y - top)), t1 = -vy / g, t2 = Math.sqrt((2 * Math.max(1, ty - top)) / g); b.vy = vy; b.vx = (tx - b.x) / (t1 + t2); }
    else { b.vx = Math.sign(tx - b.x) * sp; b.vy = ((ty - b.y) / Math.max(0.1, Math.abs(tx - b.x) / sp)) - (g * Math.abs(tx - b.x)) / sp / 2; }
  },
  /* ---------- IA ---------- */
  bot(st, f, dt) {
    if (f.s === 'ko' || f.out) return;
    f.th -= dt;
    if (!f.gnd && f.jumps === 1 && f.vy > -160 && f.wantUp && Math.random() < 0.5 + f.sk * 0.5) { f.jq = 0.1; f.wantUp = 0; }
    if (f.pressAir && !f.gnd && f.vy > -380) { f.bq.push([f.pressAir, 0]); f.pressAir = 0; }
    if (f.th > 0) return; f.th = njL(0.3, 0.05, f.sk) * rnd(0.7, 1.3); f.iy = 0;
    if (st.pause > 0) { f.ix = 0; return; }
    if (this.botPlan) this.botPlan(st, f); else this.botKick(st, f);
  },
  goTo(f, x, tol) { const d = x - f.x; f.ix = Math.abs(d) < (tol || 30) ? 0 : Math.sign(d) * (Math.abs(d) > 260 ? 1 : 0.65); return Math.abs(d) < (tol || 30); },
  nearBall(st, f) { let best = null, bd = 1e9; for (const b of st.B || []) { const d = Math.abs(b.x - f.x) + Math.abs(b.y - f.y) * 0.5; if (d < bd) { bd = d; best = b; } } return best; },
  mates(st, f) { return st.F.filter((g) => g !== f && g.team === f.team && !g.out); },
  /* IA « foot » : se placer derrière le ballon et le frapper vers le but adverse */
  botKick(st, f) {
    const b = this.nearBall(st, f); if (!b) { f.ix = 0; return; }
    const dir = this.attackDir(st, f), sk = f.sk;
    const closer = this.mates(st, f).some((m) => Math.abs(m.x - b.x) + 40 < Math.abs(f.x - b.x));
    const ownGoal = dir > 0 ? 80 : 1520;
    /* un coéquipier est plus près : je défends */
    if (closer && Math.random() < 0.75) { this.goTo(f, (b.x + ownGoal) / 2, 60); return this.botBrawl(st, f); }
    const behind = (b.x - f.x) * dir > 0, px = b.x - dir * 50;
    if (!behind && Math.abs(b.x - f.x) < 140) { /* mal placé : on contourne en sautant */ if (f.gnd && Math.random() < 0.4) { f.jq = 0.12; } f.ix = -dir; return; }
    const dx = Math.abs(b.x - f.x), dy = f.y - b.y;
    if (dx > 120) { this.goTo(f, px, 20); if (dy > 170 && dx < 260 && f.gnd && Math.random() < 0.3) { f.jq = 0.12; f.wantUp = 1; } return; }
    f.ix = dir * 0.3;
    if (dy > 190) { if (f.gnd) { f.jq = 0.12; f.pressAir = Math.random() < 0.5 ? 'P' : 'K'; } return; }
    if (Math.random() < 0.35 + sk * 0.6) { const r = Math.random(); f.face = dir; f.bq.push([r < 0.45 ? 'P' : 'K', 0]); if (Math.random() < sk * 0.6) { f.combo = 2; f.lastB = r < 0.45 ? 'P' : 'K'; } }
  },
  /* un peu de bagarre quand un adversaire est collé */
  botBrawl(st, f) { const o = this.foes(st, f).find((g) => Math.abs(g.x - f.x) < 100 && Math.abs(g.y - f.y) < 80); if (o && Math.random() < 0.2 + f.sk * 0.3) { f.face = Math.sign(o.x - f.x) || 1; f.bq.push([Math.random() < 0.5 ? 'P' : 'K', 0]); } },
  attackDir(st, f) { return f.team === 0 ? 1 : -1; },
  /* ---------- HUD de score ---------- */
  hud(c, st, T, dt, VW) { sbHud(c, this, st, T, dt, VW); },
  draw(c, st) { bmDraw(c, st, this); },
});
/* ===== rendu commun des sports ===== */
function sbBall(c, b, T, kind) {
  const r = b.r, sp = Math.hypot(b.vx, b.vy);
  if (b.h < 0 && sp > 500) { c.save(); c.globalAlpha = 0.25; c.strokeStyle = b.fire ? '#ffb43a' : '#ffffff'; c.lineCap = 'round'; c.lineWidth = r * 1.6; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05); c.stroke(); c.restore(); }
  if (b.fire > 0) { const g = c.createRadialGradient(b.x, b.y, r * 0.5, b.x, b.y, r * 2.4); g.addColorStop(0, 'rgba(255,220,80,.9)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, r * 2.4, 0, TAU); c.fill(); }
  c.save(); c.translate(b.x, b.y); c.rotate(b.r2 || 0);
  c.fillStyle = BM_INK; c.beginPath(); if (kind === 'rugby') c.ellipse(0, 0, r * 1.45 + 3, r + 3, 0, 0, TAU); else if (kind === 'puck') c.ellipse(0, 0, r + 3, r * 0.5 + 3, -(b.r2 || 0), 0, TAU); else c.arc(0, 0, r + 3, 0, TAU); c.fill();
  if (kind === 'foot') { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = '#1a1a24'; for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; c.beginPath(); for (let k = 0; k < 5; k++) { const q = a + (k * TAU) / 5; c.lineTo(Math.cos(a) * r * 0.62 + Math.cos(q) * r * 0.24, Math.sin(a) * r * 0.62 + Math.sin(q) * r * 0.24); } c.fill(); } c.beginPath(); for (let k = 0; k < 5; k++) { const q = (k * TAU) / 5 + 0.6; c.lineTo(Math.cos(q) * r * 0.3, Math.sin(q) * r * 0.3); } c.fill(); }
  else if (kind === 'volley') { c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#2a6ad8'; c.lineWidth = r * 0.28; for (const a of [0, 2.1, 4.2]) { c.beginPath(); c.arc(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, r * 0.85, a + 2.2, a + 4.1); c.stroke(); } }
  else if (kind === 'basket') { c.fillStyle = '#f07a1a'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#3a1a0a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); c.beginPath(); c.arc(-r * 1.25, 0, r * 0.95, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r * 0.95, Math.PI - 0.8, Math.PI + 0.8); c.stroke(); }
  else if (kind === 'dodge') { c.fillStyle = '#e8323c'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * 0.7, 0, TAU); c.stroke(); }
  else if (kind === 'rugby') { c.fillStyle = '#8a4a1a'; c.beginPath(); c.ellipse(0, 0, r * 1.45, r, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * 0.5, 0); c.lineTo(r * 0.5, 0); for (let k = -2; k <= 2; k++) { c.moveTo(k * r * 0.2, -5); c.lineTo(k * r * 0.2, 5); } c.stroke(); }
  else if (kind === 'puck') { c.fillStyle = '#1a1a24'; c.beginPath(); c.ellipse(0, 0, r, r * 0.5, -(b.r2 || 0), 0, TAU); c.fill(); }
  else if (kind === 'ping') { c.fillStyle = '#fff6e8'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = '#ff9a3a'; c.beginPath(); c.arc(0, 0, r, 0.3, 1.6); c.lineTo(0, 0); c.fill(); }
  else if (kind === 'bomb') { bmBomb(c, r, T); }
  if (kind !== 'bomb' && kind !== 'puck') { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(-r * 0.35, -r * 0.4, r * 0.28, 0, TAU); c.fill(); }
  c.restore();
}
function sbShadow(c, g, st, b) { const gy = g.K.GY, h = Math.max(0, gy - b.y); if (h > 900) return; const k = Math.max(0.25, 1 - h / 700); c.fillStyle = `rgba(0,0,0,${0.3 * k})`; c.beginPath(); c.ellipse(b.x, gy + 3, b.r * 1.3 * k, b.r * 0.32 * k, 0, 0, TAU); c.fill(); }
function sbHud(c, g, st, T, dt, VW) {
  if (!st.F) return;
  if (g.GOALX && BMC.cam) { const C = BMC.cam; g.GOALX.forEach((gx, k) => { const sx = VW / 2 + (gx - C.x) * C.z; if (sx > 0 && sx < VW) return; const left = sx <= 0, x = left ? 46 : VW - 46, y = (C.VH || 900) / 2 + (NJ.GY - 100 - C.y) * C.z, col = g.TEAM[k].c, pul = 1 + 0.12 * Math.sin(T * 6);
    c.save(); c.translate(x, clamp(y, 160, (C.VH || 900) - 230)); c.scale(pul, pul); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); if (left) { c.moveTo(-26, 0); c.lineTo(10, -24); c.lineTo(10, 24); } else { c.moveTo(26, 0); c.lineTo(-10, -24); c.lineTo(-10, 24); } c.closePath(); c.fill(); c.stroke(); c.font = `900 14px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('BUT', left ? 2 : -2, 42); c.restore(); }); }
  const cx = VW / 2, T0 = g.TEAM[0], T1 = g.TEAM[1], ffa = st.tm === 'ffa';
  if (!ffa) {
    c.save(); c.fillStyle = 'rgba(12,6,24,.8)'; rr(c, cx - 190, 10, 380, 78, 20); c.fill();
    c.fillStyle = T0.c; rr(c, cx - 190, 10, 130, 78, [20, 0, 0, 20]); c.fill(); c.fillStyle = T1.c; rr(c, cx + 60, 10, 130, 78, [0, 20, 20, 0]); c.fill();
    c.font = `900 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(String(st.sc[0]), cx - 125, 52); c.fillText(String(st.sc[1]), cx + 125, 52);
    const tm = Math.ceil(st.clock), txt = st.gold ? 'OR' : Math.floor(tm / 60) + ':' + String(tm % 60).padStart(2, '0'); c.font = `900 ${st.gold ? 30 : 32}px ${FONT}`; c.fillStyle = st.gold ? '#ffd84a' : st.clock < 15 ? '#ff6a6a' : '#fff'; c.fillText(txt, cx, 52);
    c.font = `900 15px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText(g.hudSub ? g.hudSub(st) : (st.solo ? 'NIVEAU ' + st.lv + ' · ' : '') + 'premier à ' + st.goalTo, cx, 104);
    c.restore();
  }
  /* joueurs de chaque camp : emoji + jauge */
  const list = (t) => st.F.filter((f) => (ffa ? true : f.team === t));
  const draw = (arr, x0, right) => arr.forEach((f, i) => { const x = right ? x0 - i * 150 : x0 + i * 150, y = 16; c.save(); c.globalAlpha = f.out ? 0.4 : 1; c.fillStyle = 'rgba(12,6,24,.7)'; rr(c, x - 64, y, 128, 66, 14); c.fill(); c.strokeStyle = ffa ? f.c : g.TEAM[f.team % 2].c; c.lineWidth = 3; rr(c, x - 64, y, 128, 66, 14); c.stroke(); emoji(c, f.out ? '💀' : f.emo, x - 34, y + 30, 32, 0); c.font = `900 14px ${FONT}`; c.textAlign = 'left'; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(f.name.slice(0, 7), x - 12, y + 18); const r = clamp(f.hp / f.mhp, 0, 1); c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, x - 12, y + 34, 66, 12, 5); c.fill(); c.fillStyle = r > 0.5 ? '#3fe07a' : r > 0.25 ? '#ffc53d' : '#ff3b4a'; rr(c, x - 12, y + 34, 66 * r, 12, 5); c.fill(); if (g.chip) g.chip(c, st, f, x, y); c.restore(); });
  if (ffa) draw(list(0), 230, false);
  else { draw(list(0), 230, false); draw(list(1), VW - 120, true); }
}

function sbWins(name, n) { return name + (name.startsWith('Les ') || n > 1 ? ' gagnent' : ' gagne'); }
