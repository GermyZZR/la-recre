'use strict';
/* =====================================================================
   MOTEUR DE BASTON (réutilisable)
   Physique de plateforme, coups et combos, garde, projections, K.O.,
   armes, projectiles, bonus, pièges, IA, manches et équipes, commandes
   tactiles (joystick + 2 boutons), clavier, jeu en ligne.
   Un jeu de baston = Object.assign({}, BASTON_MOTEUR, { id, name…, K, ATK, WPN, PL, AR, TEAM, level() }).
   Le rendu générique (squelette animé, effets, HUD, commandes) est dans baston-rendu.js.
   ===================================================================== */
const BM_CTL = { idle: 1, walk: 1, run: 1, crouch: 1, jump: 1, fall: 1 };
const njL = (a, b, k) => a + (b - a) * k;
const BASTON_MOTEUR = {
  init(st) {
    st.solo = st.players.length === 1 && !st.players[0].bot ? 1 : 0;
    st.tm = st.players.length >= 3 ? null : 'ffa'; st._pt = {}; st.evn = 0;
  },
  round(st) {
    st.sid = Math.random().toString(36).slice(2, 8); st.ev = []; st.pj = []; st.it = []; st.tr = []; st.endT = 0; st.slow = 0; st.shk = 0; st.res = null;
    if (st.solo) { const D = (DB[this.id] = DB[this.id] || { lv: 1 }); st.lv = Math.max(1, Math.min(50, D.lv || 1)); }
    const L = st.solo ? this.level(st.lv) : null;
    st.ar = st.solo ? L.ar : ((st.round || 0) * 3 + ri(0, 2)) % this.AR.length; if (!st.solo && (st.round || 0) === 0) st.ar = ri(0, this.AR.length - 1);
    st.lay = st.solo ? L.lay : ri(0, this.PL.length - 1); st.traps = st.solo ? L.traps : 1;
    st.clock = this.K.CLOCK; st.intro = st.tm ? 1.7 : 0; st.nIt = rnd(4, 6); st.nTr = rnd(16, 20);
    this.setup(st);
  },
  setup(st) {
    const F = (st.F = []), n = st.players.length;
    const team = (s) => (st.solo ? 0 : st.tm === 'team' ? (n === 3 ? (s === 0 ? 0 : 1) : s % 2) : s);
    st.players.forEach((p, i) => {
      const solo3 = st.tm === 'team' && n === 3 && i === 0;
      F.push(this.mk({ id: i, seat: i, team: team(i), name: p.name, emo: p.emo, c: SEATS[i].c, d: SEATS[i].d, sk: p.bot ? [0, 0.32, 0.6, 0.86][p.bot] : 0, bot: p.bot ? 1 : 0, mhp: solo3 ? 160 : 100, lives: 3 }));
    });
    if (st.solo) this.level(st.lv).foes.forEach((o, k) => F.push(this.mk({ id: 10 + k, seat: -1, team: 1, name: o.name, emo: o.emo, c: o.c, d: shade(o.c, -0.45), sk: o.sk, bot: 1, mhp: o.mhp, lives: o.lives, sz: o.sz, boss: o.boss })));
    /* positions de départ réparties */
    const m = F.length; F.forEach((f, i) => { f.x = m === 1 ? 800 : 260 + (i * 1080) / (m - 1); f.face = f.x < 800 ? 1 : -1; });
    if (st.solo) { F[0].x = 300; F[0].face = 1; F.slice(1).forEach((f, k) => { f.x = 1300 - k * 160; f.face = -1; }); }
  },
  mk(o) {
    return Object.assign({ x: 800, y: this.K.GY, vx: 0, vy: 0, face: 1, gnd: 1, pl: -1, s: 'idle', t: 0, hp: o.mhp, out: 0, inv: 0.6, hs: 0, atk: null, ch: '', cht: 0, w: null, wu: 0,
      bf: { s: 0, p: 0, i: 0 }, ix: 0, iy: 0, jq: 0, bq: [], jumps: 0, j2: 9, aa: 0, dd: 0, hd: 0, cnt: 0, cntT: 0, rot: 0, stun: 0, so: null, pP: 0, pK: 0, th: 0, sz: 1, boss: 0, ko: 0, kos: 0 }, o);
  },
  humansHere(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; },
  /* décalage d'un écran plus large / plus haut que 1600×900 : les commandes restent collées aux bords */
  offs(vw, vh) { return [((vw || 1600) - 1600) / 2, (vh || 900) - 900]; },
  clusters(seats, ox) { /* par joueur : joystick à gauche de sa zone, boutons à droite */
    ox = ox || 0; const n = seats.length || 1, w = (1600 + 2 * ox) / n;
    return seats.map((s, i) => { const x0 = -ox + i * w, k = n > 1 ? 0.86 : 1; return { seat: s, x: x0, w, st: { x: x0 + 175, y: 745, r: 112 }, P: { x: x0 + w - 118 * k, y: 762, r: 74 * k }, K: { x: x0 + w - 285 * k, y: 812, r: 66 * k } }; });
  },
  fOf(st, seat) { return st.F && st.F.find((f) => f.seat === seat); },
  readIn(st, raw) {
    const here = this.humansHere(st);
    for (let ev of raw || []) {
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'kd' || ev.ty === 'ku') {
        const [kset, a] = String(ev.id).split(':'), hs = here.filter((x) => st.players[x] && !st.players[x].bot);
        const s = ev.seat >= 0 ? ev.seat : hs.length === 1 ? hs[0] : hs[+kset]; const f = this.fOf(st, s); if (!f || f.bot) continue; const dn = ev.ty === 'kd';
        if (st.pk !== undefined && dn) this.pickKey(st, a);
        f.kb = f.kb || {};
        if (a === 'left' || a === 'right' || a === 'up' || a === 'down') { if (dn && a === 'up' && !f.kb.up) f.jq = 0.15; if (dn && !f.kb[a] && (a === 'left' || a === 'right')) { const tm = ev.tm || performance.now(); f.kbRun = f._kt && f._kt[0] === a && tm - f._kt[1] < 380 ? 1 : 0; f._kt = [a, tm]; } f.kb[a] = dn; f.ix = ((f.kb.right ? 1 : 0) - (f.kb.left ? 1 : 0)) * (f.kbRun ? 1 : 0.7); f.iy = (f.kb.down ? 1 : 0) - (f.kb.up ? 1 : 0); }
        else if (dn && (a === 'btn' || a === 'jump')) { f.bq.push(['P', 0]); f.pP = 0.12; } else if (dn && a === 'act') { f.bq.push(['K', 0]); f.pK = 0.12; }
        continue;
      }
      const seats = ev.seat >= 0 ? [ev.seat] : here, [ox, oy] = this.offs(ev.vw, ev.vh); ev = Object.assign({}, ev, { x: ev.x - ox, y: ev.y - oy });
      if (ev.ty === 'd') {
        if (st.tm === null) { this.pickTap(st, ev); continue; }
        for (const C of this.clusters(seats, ox)) {
          const f = this.fOf(st, C.seat); if (!f || f.bot) continue;
          if (ev.x < C.x || ev.x > C.x + C.w || ev.y < 250) continue;
          if (ev.x < C.x + C.w * 0.46) {
            /* appui sur le joystick dessiné : direction immédiate (haut/bas/gauche/droite sans glisser) ; ailleurs : joystick sous le pouce */
            const onBase = dist(ev.x, ev.y, C.st.x, C.st.y) <= C.st.r * 1.3;
            const q = (st._pt[key] = { s: C.seat, ox: onBase ? C.st.x : clamp(ev.x, C.x + 115, C.x + C.w * 0.46 - 40), oy: onBase ? C.st.y : clamp(ev.y, 580, 790) }); f.so = [Math.round(q.ox), Math.round(q.oy)];
            if (onBase) { /* double appui sur ← ou → : course */
              const dx = ev.x - C.st.x, side = Math.abs(dx) > C.st.r * 0.3 && Math.abs(dx) > Math.abs(ev.y - C.st.y) ? Math.sign(dx) : 0, tm = ev.tm || performance.now();
              q.run = side && f._tap && f._tap[0] === side && tm - f._tap[1] < 380 ? 1 : 0; f._tap = side ? [side, tm] : null;
              this.stickAt(f, q, ev.x, ev.y);
            }
            break;
          }
          const dP = dist(ev.x, ev.y, C.P.x, C.P.y) / C.P.r, dK = dist(ev.x, ev.y, C.K.x, C.K.y) / C.K.r;
          if (dP <= dK) { f.bq.push(['P', 0]); f.pP = 0.12; } else { f.bq.push(['K', 0]); f.pK = 0.12; }
          break;
        }
      } else if (ev.ty === 'm') {
        const q = st._pt[key]; if (!q) continue; const f = this.fOf(st, q.s); if (!f) continue;
        this.stickAt(f, q, ev.x, ev.y);
      } else if (ev.ty === 'u') {
        const q = st._pt[key]; if (q) { const f = this.fOf(st, q.s); if (f) { f.ix = 0; f.iy = 0; f.so = null; } delete st._pt[key]; }
      }
    }
  },
  /* direction du joystick depuis la position du doigt (glissé ou appui direct) */
  stickAt(f, q, x, y) {
    let dx = (x - q.ox) / 92, dy = (y - q.oy) / 92; const m = Math.hypot(dx, dy);
    if (m > 1.6) { q.ox = x - (dx / m) * 92 * 1.6; q.oy = y - (dy / m) * 92 * 1.6; f.so = [Math.round(q.ox), Math.round(q.oy)]; } /* le socle suit le doigt s'il part trop loin */
    if (m > 1) { dx /= m; dy /= m; }
    const piy = f.iy; f.ix = Math.abs(dx) < 0.3 ? 0 : q.run ? Math.sign(dx) : dx; f.iy = Math.abs(dy) < 0.38 ? 0 : dy; /* q.run : course après un double appui */
    if (f.iy < -0.55 && !(piy < -0.55)) f.jq = 0.15;
  },
  /* ----- choix chacun pour soi / équipes (3-4 joueurs) ----- */
  pickRects() { return [[260, 330, 500, 330], [840, 330, 500, 330]]; },
  pickTap(st, ev) { this.pickRects().forEach((R, i) => { if (ev.x > R[0] && ev.x < R[0] + R[2] && ev.y > R[1] && ev.y < R[1] + R[3]) this.pickSet(st, i ? 'team' : 'ffa'); }); },
  pickKey(st, a) { if (st.tm === null && (a === 'left' || a === 'right')) this.pickSet(st, a === 'left' ? 'ffa' : 'team'); },
  pickSet(st, m) { if (st.tm !== null) return; st.tm = m; fx('go'); st.intro = 1.7; this.setup(st); },
  ev(st, k, o) { st.evn = (st.evn || 0) + 1; st.ev.push(Object.assign({ i: st.evn, k }, o)); if (st.ev.length > 14) st.ev.shift(); },
  foes(st, f) { return st.F.filter((g) => g !== f && !g.out && g.team !== f.team && g.s !== 'ko'); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.F) return;
    this.readIn(st, raw);
    if (st.tm === null) { st.pkT = (st.pkT || 0) + dt; if (st.players.every((p) => p.bot) ? st.pkT > 1.5 : st.pkT > 14) this.pickSet(st, st.players.every((p) => p.bot) && Math.random() < 0.5 ? 'team' : 'ffa'); return; }
    if (st.intro > 0) { st.intro -= dt; for (const f of st.F) { f.t += dt; f.bq = []; f.jq = 0; } return; }
    if (st.pause > 0) { st.pause -= dt; for (const f of st.F) { f.t += dt; f.bq = []; f.jq = 0; } if (st.pause <= 0) { st.pause = 0; if (this.afterPause) this.afterPause(st); } return; } /* célébration d'un but, d'un point… */
    let sdt = dt; if (st.slow > 0) { st.slow -= dt; sdt = dt * 0.32; }
    st.shk = Math.max(0, st.shk - dt * 2.6);
    if (!st.endT && !(st.solo && this.SOLO_NOCLOCK)) st.clock = Math.max(0, st.clock - dt); /* pas de chrono en solo (Ninja Baston) */
    for (const f of st.F) if (f.bot && !f.out) this.bot(st, f, sdt);
    for (const f of st.F) this.step(st, f, sdt);
    this.push(st);
    this.hits(st);
    this.proj(st, sdt); this.items(st, sdt); this.traps(st, sdt);
    if (this.sportStep) this.sportStep(st, sdt);
    this.endCheck(st, dt);
    this.compact(st);
  },
  /* état plus léger pour le jeu en ligne : nombres arrondis */
  compact(st) {
    const R1 = (v) => Math.round(v * 10) / 10, R3 = (v) => Math.round(v * 1000) / 1000;
    for (const f of st.F) { f.x = R1(f.x); f.y = R1(f.y); f.vx = R1(f.vx); f.vy = R1(f.vy); f.hp = R1(f.hp); f.t = R3(f.t); f.rot = R3(f.rot); f.ix = R3(f.ix); f.iy = R3(f.iy); if (f.atk) f.atk.t = R3(f.atk.t); f.j2 = R3(Math.min(f.j2, 9)); for (const k in f.bf) f.bf[k] = R3(f.bf[k]); f.inv = R3(f.inv); f.cntT = R3(f.cntT); }
    for (const p of st.pj) { p.x = R1(p.x); p.y = R1(p.y); p.r = R3(p.r); }
    for (const b of st.B || []) { b.x = R1(b.x); b.y = R1(b.y); b.vx = R1(b.vx); b.vy = R1(b.vy); b.r2 = R3(b.r2 || 0); }
    st.clock = R3(st.clock); st.shk = R3(st.shk);
  },
  /* ---------------- un combattant ---------------- */
  step(st, f, dt) {
    if (f.out) return;
    f.pP = Math.max(0, f.pP - dt); f.pK = Math.max(0, f.pK - dt);
    if (f.hs > 0) { f.hs -= dt; return; }
    f.t += dt; f.j2 += dt; f.inv = Math.max(0, f.inv - dt); f.bf.s = Math.max(0, f.bf.s - dt); f.bf.p = Math.max(0, f.bf.p - dt); f.bf.i = Math.max(0, f.bf.i - dt); for (const k in f.bf) if (k !== 's' && k !== 'p' && k !== 'i') f.bf[k] = Math.max(0, f.bf[k] - dt);
    f.cntT -= dt; if (f.cntT <= 0) f.cnt = 0; f.jq -= dt; if (f.s !== 'atk') { f.cht -= dt; if (f.cht <= 0) f.ch = ''; } f.dd -= dt;
    for (const b of f.bq) b[1] += dt; f.bq = f.bq.filter((b) => b[1] < 0.24);
    const S = f.s;
    if (S === 'ko') { this.phys(st, f, dt, 1); f.rot += f.spin * dt; if (f.t > 1.45) this.respawn(st, f); return; }
    if (S === 'air') { this.phys(st, f, dt, 1); f.rot += f.spin * dt; if (f.gnd) { if (f.vy0 > 950) { f.vy = -f.vy0 * 0.32; f.gnd = 0; f.vy0 = 0; this.ev(st, 'land', { x: f.x, y: f.y, b: 1 }); } else { f.s = 'down'; f.t = 0; f.rot = 0; this.ev(st, 'land', { x: f.x, y: f.y, b: 1 }); fx('njthud'); } } return; }
    if (S === 'down') { f.vx *= Math.pow(0.0008, dt); this.phys(st, f, dt); if (f.t > 0.5) { f.s = 'getup'; f.t = 0; f.inv = Math.max(f.inv, 0.35); } return; }
    if (S === 'getup') { this.phys(st, f, dt); if (f.t > 0.24) { f.s = 'idle'; f.t = 0; } return; }
    if (S === 'hurt') { f.vx *= Math.pow(0.004, dt); this.phys(st, f, dt); if (f.t > f.stun) { f.s = 'idle'; f.t = 0; } return; }
    if (S === 'dizzy') { f.vx *= Math.pow(0.002, dt); this.phys(st, f, dt); if (f.t > 0.75) { f.s = 'idle'; f.t = 0; } return; }
    if (S === 'block') { f.vx *= Math.pow(0.001, dt); this.phys(st, f, dt); if (f.t > 0.16) { f.s = 'idle'; f.t = 0; } return; }
    if (S === 'atk') { this.atkStep(st, f, dt); return; }
    /* ----- contrôlable ----- */
    const foes = this.foes(st, f);
    if (f.gnd) { let near = null, nd = 640; for (const g of foes) { const d = Math.abs(g.x - f.x) + Math.abs(g.y - f.y) * 0.5; if (d < nd) { nd = d; near = g; } } if (near) f.face = near.x >= f.x ? 1 : -1; else if (Math.abs(f.ix) > 0.2) f.face = Math.sign(f.ix); }
    else if (Math.abs(f.ix) > 0.4 && f.vx * f.ix > 0) f.face = Math.sign(f.ix);
    const crouch = f.gnd && f.iy > 0.55;
    /* descendre d'une passerelle : rester accroupi */
    if (crouch && f.pl >= 0) { f.hd += dt; if (f.hd > 0.26) { f.dd = 0.3; f.gnd = 0; f.pl = -1; f.hd = 0; f.y += 4; } } else f.hd = 0;
    const spd = (Math.abs(f.ix) > 0.82 ? this.K.RUN : this.K.WALK) * (f.bf.s > 0 ? 1.4 : 1) * (f.boss ? 0.92 : 1);
    let tv = crouch ? 0 : f.ix * spd; if (f.gnd && f.ix * f.face < -0.2) tv *= 0.72; /* reculer = plus lent */
    f.vx += (tv - f.vx) * Math.min(1, dt * (f.gnd ? this.ICE || 16 : 6));
    if (f.jq > 0) {
      if (f.gnd) { f.vy = -this.K.JV * (f.boss ? 0.95 : 1) * (f.bf.j > 0 ? 1.35 : 1); f.gnd = 0; f.pl = -1; f.jumps = 1; f.jq = 0; f.aa = 0; this.ev(st, 'jump', { x: f.x, y: f.y }); fx('njjump'); }
      else if (f.jumps < 2) { f.vy = -this.K.JV2; f.jumps = 2; f.j2 = 0; f.jq = 0; this.ev(st, 'jump2', { x: f.x, y: f.y - 40 }); fx('njjump'); }
    }
    /* attaque demandée ? */
    if (f.bq.length) { const b = f.bq.shift()[0]; this.startAtk(st, f, b); if (f.s === 'atk') return; }
    this.phys(st, f, dt);
    f.s = !f.gnd ? (f.vy < 0 ? 'jump' : 'fall') : crouch ? 'crouch' : Math.abs(f.vx) > 420 ? 'run' : Math.abs(f.vx) > 40 ? 'walk' : 'idle';
    if (f.s !== S && !(S in BM_CTL)) f.t = 0;
  },
  phys(st, f, dt, loose) {
    const py = f.y, dive = f.s === 'atk' && f.atk && this.ATK[f.atk.n].dive;
    if (!f.gnd || dive) { f.vy += this.K.G * (f.vy > 0 ? 1.22 : 1) * dt; f.vy = Math.min(f.vy, dive ? 1300 : 1800); }
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (!this.NOWALL) {
      if (f.x < this.K.X0) { f.x = this.K.X0; f.vx = loose ? -f.vx * 0.55 : 0; if (loose) f.spin = -f.spin; }
      if (f.x > this.K.X1) { f.x = this.K.X1; f.vx = loose ? -f.vx * 0.55 : 0; if (loose) f.spin = -f.spin; }
    }
    if (this.clampF) this.clampF(st, f);
    const GY = this.floorAt ? this.floorAt(st, f.x) : this.K.GY; /* null : pas de sol ici (on tombe) */
    if (GY === null && f.y > 1500 && this.fellOut) { this.fellOut(st, f); return; }
    if (f.gnd) { /* toujours soutenu ? */
      if (f.pl >= 0) { const P = this.PL[st.lay][f.pl]; if (!P || f.x < P[0] - 14 || f.x > P[1] + 14) { f.gnd = 0; f.pl = -1; f.jumps = Math.max(f.jumps, 1); } else f.y = P[2]; }
      else if (GY === null) { f.gnd = 0; f.jumps = Math.max(f.jumps, 1); }
      else f.y = GY;
      if (f.gnd) f.vy = 0; return;
    }
    let land = -1, ly = 0;
    if (GY !== null && f.y >= GY && py <= GY + 30) { land = 9; ly = GY; }
    else if (f.vy >= 0 && !(f.dd > 0)) this.PL[st.lay].forEach((P, i) => { if (py <= P[2] + 1 && f.y >= P[2] && f.x > P[0] - 12 && f.x < P[1] + 12) { land = i; ly = P[2]; } });
    if (land >= 0) {
      f.vy0 = f.vy; f.y = ly; f.vy = 0; f.gnd = 1; f.pl = land === 9 ? -1 : land; f.jumps = 0; f.aa = 0;
      if (f.vy0 > 700 && f.s !== 'air' && f.s !== 'ko') this.ev(st, 'land', { x: f.x, y: f.y });
    }
  },
  respawn(st, f) {
    if (f.lives <= 0) { f.out = 1; return; }
    const spots = [200, 500, 800, 1100, 1400], foes = this.foes(st, f);
    let bx = 800, bd = -1; for (const x of spots) { const d = foes.length ? Math.min(...foes.map((g) => Math.abs(g.x - x))) : 999; if (d > bd) { bd = d; bx = x; } }
    Object.assign(f, { x: bx, y: -90, vx: 0, vy: 0, s: 'fall', t: 0, gnd: 0, pl: -1, hp: f.mhp, inv: 1.8, atk: null, rot: 0, jumps: 1, ch: '' });
    this.ev(st, 'rsp', { x: bx }); fx('njrsp');
  },
  /* les corps ne se traversent pas : on écarte doucement deux combattants trop proches */
  push(st) {
    const L = st.F.filter((f) => !f.out && f.s !== 'ko' && f.s !== 'down');
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, need = 30 * ((a.sz || 1) + (b.sz || 1)); if (Math.abs(dx) >= need || Math.abs(a.y - b.y) > 90) continue;
      const o = (need - Math.abs(dx)) / 2, d = dx === 0 ? (a.id < b.id ? 1 : -1) : Math.sign(dx);
      a.x = clamp(a.x - d * o * 0.5, this.K.X0, this.K.X1); b.x = clamp(b.x + d * o * 0.5, this.K.X0, this.K.X1);
    }
  },
  /* ----- choix du coup ----- */
  startAtk(st, f, b) {
    if (this.preAtk && this.preAtk(st, f, b)) return; /* le jeu peut détourner un appui (tir, passe…) */
    let n;
    if (!f.gnd) {
      if (f.aa >= 2) return; f.aa++;
      n = b === 'P' ? (f.iy < -0.5 ? 'aupper' : f.iy > 0.5 ? 'slam' : f.w === 'shur' || f.w === 'bomb' ? 'w_' + f.w : 'apunch') : f.iy > 0.5 ? 'dive' : 'akick';
    } else if (b === 'P' && f.w) n = 'w_' + f.w;
    else if (f.iy > 0.55) n = b === 'P' ? 'lowp' : 'sweep';
    else if (Math.abs(f.vx) > 430 && f.ix * f.face > 0.6) n = b === 'P' ? 'dashp' : 'flyk';
    else {
      const seq = (f.cht > 0 ? f.ch : '') + b;
      if (seq.length >= 3) { const l2 = seq.slice(-2); n = l2 === 'PP' ? 'upper' : l2 === 'KK' ? 'round' : l2 === 'PK' ? 'knee' : 'palm'; f.ch = ''; }
      else { n = seq.length === 2 ? (b === 'P' ? 'cross' : 'k2') : b === 'P' ? 'jab' : 'k1'; f.ch = seq; }
    }
    const A = this.ATK[n];
    f.s = 'atk'; f.t = 0; f.atk = { n, t: 0, hit: {} }; f.cht = 0;
    if (A.lunge) { f.vx = f.face * A.lunge[0]; if (A.lunge[1]) { f.vy = A.lunge[1]; f.gnd = 0; f.pl = -1; } }
    else if (!A.air) f.vx *= 0.25;
    if (A.dive) { f.vx = f.face * 760; f.vy = 950; }
    if (n === 'slam') f.vy = Math.min(f.vy, 200);
    fx(A.w ? 'swish' : 'njwh');
  },
  atkStep(st, f, dt) {
    const A = this.ATK[f.atk.n]; f.atk.t += dt; const t = f.atk.t;
    if (A.dive) { this.phys(st, f, dt); if (f.gnd) { f.atk = null; f.s = 'idle'; f.t = 0; f.vx *= 0.3; this.ev(st, 'land', { x: f.x, y: f.y }); } return; }
    if (A.air) { f.vy += this.K.G * 0.25 * dt; }
    if (!A.lunge && !A.air) f.vx *= Math.pow(0.002, dt); else if (A.lunge && !A.air && t > A.s + A.a) f.vx *= Math.pow(0.0005, dt);
    this.phys(st, f, dt);
    if (A.proj && !f.atk.fired && t >= A.s) { f.atk.fired = 1; this.fire(st, f, A.proj); }
    if (A.air && f.gnd && t > A.s) { f.atk = null; f.s = 'idle'; f.t = 0; return; }
    const end = A.s + A.a + A.r;
    /* annulation de la récupération dans le coup suivant du combo (fluide) */
    if (t > A.s + A.a + A.r * 0.35 && f.bq.length && !A.fin && !A.w && f.gnd) { const b = f.bq.shift()[0]; f.cht = 0.3; f.s = 'idle'; this.startAtk(st, f, b); return; }
    if (t >= end) { f.atk = null; f.s = f.gnd ? 'idle' : 'fall'; f.t = 0; f.cht = A.fin ? 0 : 0.34; if (A.fin) f.ch = ''; }
  },
  fire(st, f, k) {
    const y = f.y - 112 * f.sz;
    if (k === 'shur') { st.pj.push({ k, x: f.x + f.face * 40, y, vx: f.face * 1350, vy: 0, o: f.id, tm: f.team, t: 0, r: 0 }); fx('swish'); }
    else { st.pj.push({ k, x: f.x + f.face * 30, y: y - 10, vx: f.face * 620 + f.vx * 0.4, vy: -620, o: f.id, tm: f.team, t: 0, r: 0, b: 0 }); fx('swish'); }
    if (--f.wu <= 0) { f.w = null; }
  },
  /* ----- touches ----- */
  box(f) { const sz = f.sz || 1, h = f.s === 'crouch' || f.s === 'down' || (f.atk && this.ATK[f.atk.n].crouch) ? (f.s === 'down' ? 50 : 98) : 150; return [f.x - 26 * sz, f.x + 26 * sz, f.y - h * sz, f.y]; },
  hits(st) {
    for (const a of st.F) {
      if (a.out || a.s !== 'atk' || !a.atk || a.hs > 0) continue; const A = this.ATK[a.atk.n]; if (!A.box) continue;
      const t = a.atk.t, act = t >= A.s && (A.dive ? !a.gnd : t < A.s + A.a); if (!act) continue;
      const sz = (a.sz || 1) * (this.REACH || 1), xa = a.x + a.face * A.box[0] * sz, xb = a.x + a.face * A.box[1] * sz, X0 = Math.min(xa, xb), X1 = Math.max(xa, xb), Y0 = a.y + A.box[2] * sz, Y1 = a.y + A.box[3] * sz;
      for (const d of st.F) {
        if (d === a || d.out || d.s === 'ko' || d.inv > 0 || d.team === a.team || a.atk.hit[d.id]) continue;
        const B = this.box(d); if (X1 < B[0] || X0 > B[1] || Y1 < B[2] || Y0 > B[3]) continue;
        a.atk.hit[d.id] = 1; this.hit(st, a, d, A, (Math.max(X0, B[0]) + Math.min(X1, B[1])) / 2, (Math.max(Y0, B[2]) + Math.min(Y1, B[3])) / 2, a.face);
        if (A.w && a.w && a.w !== 'shur' && a.w !== 'bomb' && !a.atk.used) { a.atk.used = 1; if (--a.wu <= 0) { this.ev(st, 'brk', { x: (X0 + X1) / 2, y: (Y0 + Y1) / 2, w: a.w }); a.w = null; fx('njgb'); } }
      }
      if (this.ballHit) this.ballHit(st, a, A, X0, X1, Y0, Y1);
    }
  },
  hit(st, a, d, A, hx, hy, dir, nb) {
    if (d.bf.i > 0) { this.ev(st, 'imm', { x: hx, y: hy }); if (a) a.hs = 0.04; fx('njblk'); return; }
    let dmg = A.dmg * (a && a.bf.p > 0 ? 1.7 : 1) * (a && a.boss ? 1.2 : 1);
    if (st.solo && a && a.seat < 0) dmg *= 0.7 + 0.45 * a.sk; /* les ninjas faibles tapent moins fort */
    const ctl = (d.s in BM_CTL || d.s === 'block') && d.gnd && d.s !== 'jump' && d.s !== 'fall';
    if (!nb && ctl && d.face === -dir && d.ix * d.face < 0.3) { /* GARDE */
      if (A.fin) { d.s = 'dizzy'; d.t = 0; d.vx = dir * 280; if (a) a.hs = 0.08; d.hs = 0.08; d.ch = ''; st.shk = Math.min(1, st.shk + 0.45); this.ev(st, 'gb', { x: hx, y: hy }); fx('njgb'); return; }
      d.hp = Math.max(1, d.hp - dmg * 0.12); d.s = 'block'; d.t = 0; d.vx = dir * (200 + A.kb[0] * 0.35); if (a) a.hs = 0.045; d.hs = 0.045; this.ev(st, 'blk', { x: hx, y: hy }); fx('njblk'); return;
    }
    d.hp -= dmg; d.atk = null; d.ch = ''; d.hd = 0;
    if (a) { a.cnt++; a.cntT = 1.1; }
    const hsT = A.fin || A.down ? 0.1 : 0.06; if (a) a.hs = hsT; d.hs = hsT;
    st.shk = Math.min(1, st.shk + (A.fin ? 0.55 : A.down ? 0.35 : 0.18));
    this.ev(st, 'hit', { x: Math.round(hx), y: Math.round(hy), d: Math.round(dmg), p: A.fin ? 2 : A.down ? 1 : 0, id: d.id, c: a ? a.cnt : 0, a: a ? a.id : -1 }); fx(A.sfx || 'njh');
    if (d.hp <= 0) { this.ko(st, d, dir, a); return; }
    d.face = -dir;
    const km = this.kbMul ? this.kbMul(st, d, dmg) : 1;
    if (A.down || !d.gnd) { d.s = 'air'; d.t = 0; d.gnd = 0; d.pl = -1; d.vx = dir * A.kb[0] * km; d.vy = (A.kb[1] || -300) * Math.min(km, 1.8); d.spin = dir * (A.fin ? 12 : 7); d.rot = 0; }
    else { d.s = 'hurt'; d.t = 0; d.stun = A.hs || 0.26; d.vx = dir * A.kb[0] * km; }
    if (this.onHit) this.onHit(st, a, d, A);
  },
  ko(st, d, dir, a, trap) {
    d.lives--; d.s = 'ko'; d.t = 0; d.gnd = 0; d.pl = -1; d.vx = dir * 980; d.vy = -860; d.spin = dir * 14; d.rot = 0; d.hp = 0; d.atk = null; d.hs = 0; d.ko++;
    if (d.w) { d.w = null; }
    st.slow = 0.6; st.shk = 1; if (a) a.kos++;
    this.ev(st, 'ko', { x: Math.round(d.x), y: Math.round(d.y - 80), id: d.id, tr: trap ? 1 : 0, l: d.lives }); fx('njko');
  },
  /* ----- projectiles ----- */
  proj(st, dt) {
    for (const p of st.pj) {
      p.t += dt; p.r += dt * (p.k === 'shur' ? 26 : 6) * Math.sign(p.vx || 1);
      if (p.k === 'shur') {
        p.x += p.vx * dt; if (p.x < 20 || p.x > 1580 || p.t > 1.6) { p.dead = 1; this.ev(st, 'clk', { x: p.x, y: p.y }); continue; }
        for (const d of st.F) { if (d.out || d.s === 'ko' || d.inv > 0 || d.team === p.tm) continue; const B = this.box(d); if (p.x > B[0] && p.x < B[1] && p.y > B[2] && p.y < B[3]) { p.dead = 1; const a = st.F.find((f) => f.id === p.o); this.hit(st, a, d, { dmg: 9, kb: [280, -60], hs: 0.25, sfx: 'njs' }, p.x, p.y, Math.sign(p.vx)); break; } }
      } else {
        const py = p.y; p.vy += this.K.G * 0.75 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 30 || p.x > 1570) { p.vx = -p.vx * 0.6; p.x = clamp(p.x, 30, 1570); }
        let fl = p.y >= this.K.GY - 14 ? this.K.GY - 14 : -1; if (fl < 0 && p.vy > 0) for (const P of this.PL[st.lay]) if (py <= P[2] - 14 && p.y >= P[2] - 14 && p.x > P[0] && p.x < P[1]) fl = P[2] - 14;
        if (fl >= 0) { p.y = fl; p.vy = -Math.abs(p.vy) * 0.42; p.vx *= 0.65; if (Math.abs(p.vy) > 120) fx('bounce'); }
        let boom = p.t > 1.35; for (const d of st.F) { if (d.out || d.s === 'ko' || d.team === p.tm) continue; const B = this.box(d); if (p.x > B[0] - 10 && p.x < B[1] + 10 && p.y > B[2] && p.y < B[3]) boom = true; }
        if (boom) { p.dead = 1; this.boom(st, p); }
      }
    }
    st.pj = st.pj.filter((p) => !p.dead);
  },
  boom(st, p) {
    this.ev(st, 'boom', { x: Math.round(p.x), y: Math.round(p.y) }); fx('boom'); st.shk = 1;
    const a = st.F.find((f) => f.id === p.o);
    for (const d of st.F) { if (d.out || d.s === 'ko' || d.inv > 0 || d.team === p.tm) continue; const dd = dist(d.x, d.y - 70, p.x, p.y); if (dd < 175) this.hit(st, a, d, { dmg: 22 * (1 - dd / 400), kb: [680, -640], down: 1, fin: 1, sfx: 'njh' }, d.x, d.y - 70, d.x >= p.x ? 1 : -1, 1); }
  },
  /* ----- objets qui tombent ----- */
  items(st, dt) {
    st.nIt -= dt;
    if (st.nIt <= 0 && st.it.length < 3 && !st.endT) {
      st.nIt = rnd(6, 10); let wpn = Math.random() < 0.55; const r = Math.random();
      let k = wpn ? pick(['baton', 'katana', 'hammer', 'shur', 'bomb', 'katana', 'baton']) : r < 0.36 ? 'potion' : r < 0.56 ? 'star' : r < 0.74 ? 'speed' : r < 0.9 ? 'power' : 'life';
      if (this.itemPick) { const o = this.itemPick(st); if (!o) return; k = o.k; wpn = o.w ? 1 : 0; } /* chaque jeu choisit ses objets */
      st.it.push({ k, w: wpn ? 1 : 0, x: rnd(140, 1460), y: -50, vy: 210, land: 0, t: 0 });
    }
    for (const it of st.it) {
      it.t += dt;
      if (!it.land) { const py = it.y; it.y += it.vy * dt; if (it.y >= this.K.GY - 30) { it.y = this.K.GY - 30; it.land = 1; } else for (const P of this.PL[st.lay]) if (py <= P[2] - 30 && it.y >= P[2] - 30 && it.x > P[0] + 10 && it.x < P[1] - 10) { it.y = P[2] - 30; it.land = 1; } }
      if (it.t > 15) { it.dead = 1; continue; }
      for (const f of st.F) {
        if (f.out || !(f.s in BM_CTL || f.s === 'atk') || Math.abs(f.x - it.x) > 50 || it.y < f.y - 170 * f.sz || it.y > f.y + 20) continue;
        it.dead = 1;
        if (it.w) { f.w = it.k; f.wu = this.WPN[it.k].u; this.ev(st, 'pick', { x: it.x, y: it.y, w: it.k, id: f.id }); fx('njpick'); }
        else {
          if (this.bonusApply && this.bonusApply(st, f, it.k)) { /* bonus propre au jeu */ }
          else if (it.k === 'life') f.lives = Math.min(5, f.lives + 1); else if (it.k === 'potion') f.hp = Math.min(f.mhp, f.hp + 40); else if (it.k === 'star') f.bf.i = 5; else if (it.k === 'speed') f.bf.s = 6; else f.bf.p = 6;
          this.ev(st, 'bon', { x: it.x, y: it.y, b: it.k, id: f.id }); fx('njbon');
        }
        break;
      }
    }
    st.it = st.it.filter((i) => !i.dead);
  },
  /* ----- pièges : le premier touché perd une vie ----- */
  traps(st, dt) {
    if (st.traps && !st.endT) { st.nTr -= dt; if (st.nTr <= 0) { st.nTr = rnd(11, 17); this.newTrap(st); } }
    for (const tr of st.tr) {
      tr.t += dt;
      if (tr.k === 'drop') {
        if (tr.ph === 0) { if (tr.t > 1.15) { tr.ph = 1; tr.y = -80; tr.vy = 600; fx('njfall'); } continue; }
        tr.vy += 2600 * dt; tr.y += tr.vy * dt;
        if (tr.y >= tr.gy) { tr.dead = 1; this.ev(st, 'crash', { x: tr.x, y: tr.gy, ar: st.ar }); fx('boom'); st.shk = Math.min(1, st.shk + 0.5); continue; }
        for (const f of st.F) { const B = this.box(f); if (!f.out && f.s !== 'ko' && Math.abs(f.x - tr.x) < 52 && tr.y > B[2] - 20 && tr.y < B[3]) { if (this.trapHit(st, f, tr)) break; } }
      } else if (tr.k === 'saw') {
        if (tr.ph === 0) { if (tr.t > 1.0) { tr.ph = 1; fx('njsaw'); } continue; }
        tr.x += tr.vx * dt; if (tr.x < -120 || tr.x > 1720) { tr.dead = 1; continue; }
        for (const f of st.F) { const B = this.box(f); if (!f.out && f.s !== 'ko' && tr.x > B[0] - 38 && tr.x < B[1] + 38 && tr.y > B[2] - 34 && tr.y < B[3] + 30) { if (this.trapHit(st, f, tr)) break; } }
      } else {
        if (tr.ph === 0) { if (tr.t > 1.05) { tr.ph = 1; tr.t = 0; fx('njzap'); st.shk = Math.min(1, st.shk + 0.4); } continue; }
        if (tr.t > 0.6) { tr.dead = 1; continue; }
        for (const f of st.F) if (!f.out && f.s !== 'ko' && Math.abs(f.x - tr.x) < 58) { if (this.trapHit(st, f, tr)) break; }
      }
    }
    st.tr = st.tr.filter((t) => !t.dead);
  },
  newTrap(st) {
    const alive = st.F.filter((f) => !f.out && f.s !== 'ko'); if (!alive.length) return; const v = pick(alive), k = pick(['drop', 'drop', 'saw', 'zap']);
    if (k === 'drop') { const x = clamp(v.x + rnd(-40, 40), 80, 1520); let gy = this.K.GY; for (const P of this.PL[st.lay]) if (x > P[0] && x < P[1] && P[2] < gy && P[2] >= v.y - 2) gy = P[2]; st.tr.push({ k, x, gy, ph: 0, t: 0, y: -80 }); }
    else if (k === 'saw') { const left = Math.random() < 0.5, lv = [this.K.GY, ...this.PL[st.lay].map((P) => P[2])], y = (Math.random() < 0.6 ? v.y : pick(lv)) - 40; st.tr.push({ k, x: left ? -90 : 1690, y, vx: left ? 820 : -820, ph: 0, t: 0 }); }
    else st.tr.push({ k, x: clamp(v.x + rnd(-30, 30), 90, 1510), ph: 0, t: 0 });
    fx('njwarn');
  },
  trapHit(st, f, tr) {
    if (f.inv > 0 || f.bf.i > 0) return false;
    tr.dead = 1; if (tr.k === 'zap') tr.dead = 0, (tr.t = 0.6);
    this.ev(st, 'trap', { x: Math.round(f.x), y: Math.round(f.y - 80), tk: tr.k, ar: st.ar });
    /* piège : -30 % de la jauge ; s'il en restait 30 % ou moins, la jauge tombe au minimum (le prochain coup reçu fait perdre la vie) */
    const cut = f.mhp * 0.3, dir = f.x < 800 ? 1 : -1;
    f.hp = f.hp > cut ? Math.max(1, f.hp - cut) : 1;
    f.atk = null; f.ch = ''; f.s = 'air'; f.t = 0; f.gnd = 0; f.pl = -1; f.vx = dir * 420; f.vy = -720; f.spin = dir * 10; f.rot = 0; f.inv = Math.max(f.inv, 0.25);
    st.shk = 1; this.ev(st, 'hit', { x: Math.round(f.x), y: Math.round(f.y - 80), d: Math.round(cut), p: 2, id: f.id, c: 0, a: -1 }); fx('njh'); return true;
  },
  /* ----- fin de manche ----- */
  endCheck(st, dt) {
    if (st.endT) { st.endT -= dt; if (st.endT <= 0) this.finish(st); return; }
    const alive = st.F.filter((f) => !f.out), teams = new Set(alive.map((f) => f.team));
    if (st.solo) {
      const me = st.F[0];
      if (me.out) { st.res = 'lose'; st.endT = 1.6; }
      else if (!st.F.some((f) => f.team !== 0 && !f.out)) { st.res = 'win'; st.endT = 1.6; }
      else if (st.clock <= 0) { st.res = 'time'; st.endT = 0.8; }
      return;
    }
    if (teams.size <= 1) { st.res = alive.length ? alive[0].team : -1; st.endT = 1.6; }
    else if (st.clock <= 0) {
      const sc = {}; for (const f of alive) sc[f.team] = (sc[f.team] || 0) + f.lives * 1000 + (f.hp / f.mhp) * 100;
      const best = Math.max(...Object.values(sc)), ws = Object.keys(sc).filter((k) => sc[k] === best);
      st.res = ws.length === 1 ? +ws[0] : -1; st.endT = 0.8;
    }
  },
  finish(st) {
    if (st.solo) {
      const D = (DB[this.id] = DB[this.id] || { lv: 1 });
      if (st.res === 'win') { if (st.lv + 1 > (D.lv || 1)) D.lv = Math.min(50, st.lv + 1); saveDB(); win(st, [0], st.lv >= 50 ? '🏆 Les 50 niveaux sont terminés ! Grand maître ninja !' : 'Niveau ' + st.lv + ' gagné ! 🥷 Place au niveau ' + (st.lv + 1), 2.8, false); if (st.lv >= 50) st.over = true; }
      else win(st, [], (st.res === 'time' ? 'Temps écoulé ! ' : 'K.O. ! ') + 'On recommence le niveau ' + st.lv, 2.6, false);
      return;
    }
    if (st.res === -1 || st.res === null) { win(st, [], 'Égalité ! Manche à rejouer', 2.4, false); return; }
    const ws = st.F.filter((f) => f.team === st.res && f.seat >= 0).map((f) => f.seat);
    const lab = st.tm === 'team' ? 'L’équipe ' + this.TEAM[st.res % 2].n + ' gagne la manche !' : pname(st, ws[0]) + ' gagne la manche !';
    win(st, ws, lab, 2.6);
  },
  /* ---------------- IA ---------------- */
  bot(st, f, dt) {
    if (f.s === 'ko' || f.out) return;
    const sk = f.sk; f.th -= dt;
    /* deuxième saut pour rejoindre une passerelle */
    if (!f.gnd && f.jumps === 1 && f.vy > -160 && f.wantUp && Math.random() < 0.5 + sk * 0.5) { f.jq = 0.1; f.wantUp = 0; }
    /* enchaîner le combo pendant un coup */
    if (f.s === 'atk' && f.atk && !this.ATK[f.atk.n].fin && f.atk.t > this.ATK[f.atk.n].s && !f.bq.length && f.combo > 0 && Math.random() < dt * (6 + sk * 10)) { f.bq.push([f.combo-- > 1 ? (Math.random() < 0.6 ? f.lastB : f.lastB === 'P' ? 'K' : 'P') : pick(['P', 'K']), 0]); }
    if (f.th > 0) return; f.th = njL(0.34, 0.05, sk) * rnd(0.7, 1.3);
    const foes = this.foes(st, f); if (!foes.length) { f.ix = 0; f.iy = 0; return; }
    let tg = foes[0], bd = 1e9; for (const g of foes) { const d = Math.abs(g.x - f.x) + Math.abs(g.y - f.y) * 0.8 + (g.inv > 0 ? 300 : 0); if (d < bd) { bd = d; tg = g; } }
    const dx = tg.x - f.x, dy = tg.y - f.y, adx = Math.abs(dx);
    f.iy = 0;
    /* pièges */
    for (const tr of st.tr) {
      if (tr.k === 'drop' && tr.ph === 0 && Math.abs(tr.x - f.x) < 120 && Math.random() < 0.25 + sk) { f.ix = f.x < tr.x ? -1 : 1; return; }
      if (tr.k === 'zap' && tr.ph === 0 && Math.abs(tr.x - f.x) < 110 && Math.random() < 0.25 + sk) { f.ix = f.x < tr.x ? -1 : 1; return; }
      if (tr.k === 'saw' && tr.ph === 1 && Math.abs(tr.y - (f.y - 40)) < 70 && (tr.x - f.x) * Math.sign(tr.vx) < 0 && Math.abs(tr.x - f.x) < 360 && f.gnd && Math.random() < 0.3 + sk) { f.jq = 0.12; return; }
    }
    /* objets intéressants */
    let goal = null, gd = 1e9;
    for (const it of st.it) { if (!it.land && it.y < 300) continue; const want = it.w ? !f.w && Math.random() < 0.25 + sk * 0.6 : it.k === 'potion' ? f.hp < f.mhp * 0.65 : true; const d = Math.abs(it.x - f.x) + Math.abs(it.y - f.y); if (want && d < 560 && d < gd) { gd = d; goal = it; } }
    if (goal && adx > 150) { f.ix = Math.sign(goal.x - f.x); if (goal.y < f.y - 120 && f.gnd && Math.abs(goal.x - f.x) < 260) { f.jq = 0.12; f.wantUp = 1; } if (goal.y > f.y + 100 && f.pl >= 0) f.iy = 1; return; }
    /* défense : garde si l'adversaire attaque tout près */
    if (tg.s === 'atk' && adx < 180 && Math.abs(dy) < 90 && f.gnd && f.s !== 'atk' && Math.random() < sk * 0.8) { f.ix = Math.random() < 0.5 ? 0 : -Math.sign(dx) * 0.5; f.combo = 0; return; }
    /* hauteur */
    if (dy < -130 && adx < 340 && f.gnd) { f.jq = 0.12; f.wantUp = 1; }
    if (dy > 130 && f.pl >= 0) { f.iy = 1; f.ix = 0; return; }
    /* armes à distance */
    if (f.w === 'shur' || f.w === 'bomb') {
      if (adx < 240) { f.ix = -Math.sign(dx); return; }
      f.face = Math.sign(dx) || 1; if (Math.abs(dy) < 90 && adx < 760 && Math.random() < 0.4 + sk * 0.5) { f.ix = 0; f.bq.push(['P', 0]); return; }
      f.ix = Math.sign(dx) * 0.6; return;
    }
    const rng = f.w ? 150 : 98;
    if (adx > rng) {
      f.ix = Math.sign(dx) * (adx > 330 ? 1 : 0.62);
      if (adx < 280 && adx > 170 && f.gnd && Math.abs(f.vx) > 430 && Math.random() < sk * 0.35) f.bq.push([Math.random() < 0.5 ? 'P' : 'K', 0]);
      if (dy < -90 && adx < 160 && !f.gnd && Math.random() < sk) { f.iy = -1; f.bq.push(['P', 0]); }
      return;
    }
    f.ix = 0;
    if (Math.abs(dy) > 110) { if (dy < 0 && f.gnd && Math.random() < 0.5) { f.jq = 0.12; } return; }
    if (Math.random() < 0.3 + sk * 0.6) {
      if (Math.random() < 0.14) f.iy = 1;
      if (tg.y < f.y - 60 && !f.gnd) f.iy = -1;
      const b = Math.random() < 0.55 ? 'P' : 'K'; f.lastB = b; f.combo = Math.random() < sk ? 2 : Math.random() < 0.5 ? 1 : 0; f.bq.push([b, 0]);
    } else if (Math.random() < 0.3) f.ix = -Math.sign(dx) * 0.5;
  },
  draw(c, st) { bmDraw(c, st, this); },
};
