'use strict';
/* ===== Sports de raquette : ping-pong, tennis, volley (vue de dessus, balle en 3D) ===== */
const TEAM = (s) => (s === 0 || s === 3 ? 0 : 1); // 0 = en bas, 1 = en haut
const RK = {
  pingpong: { court: [240, 120, 760, 880], courtD: [240, 120, 760, 880], netH: 34, g: 1900, br: 13, rr: 62, reach: 150, spd: [620, 1350], depth: [70, 380], bounce: 0.82, target: 11, lead: 2 },
  tennis: { court: [200, 70, 800, 930], courtD: [140, 70, 860, 930], netH: 40, g: 560, br: 15, rr: 70, reach: 200, spd: [420, 940], rallyMax: 1.2, smashK: 1.35, depth: [130, 430], bounce: 0.7, target: 3, lead: 1 },
  volley: { court: [110, 80, 890, 920], courtD: [110, 80, 890, 920], netH: 150, g: 950, br: 26, rr: 78, reach: 230, spd: [480, 980], depth: [120, 400], bounce: 0.4, target: 15, lead: 2 },
};
function rkPredict(st, team, C, kind) { // où intercepter la balle
  const b = Object.assign({}, st.ball); let bc = st.bc, bs = st.bs;
  for (let i = 0; i < 150; i++) {
    const dt = 1 / 60; b.vx += (b.s || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= C.g * (b.gf || 1) * dt;
    if (b.z <= 0 && b.vz < 0) { b.z = 0; b.vz = -b.vz * C.bounce; if (b.ef === 'top') { b.vy *= 1.12; b.vz *= 0.8; } else if (b.ef === 'back') { b.vy *= 0.62; b.vz *= 0.7; } bc++; bs = b.y > 500 ? 0 : 1; if (kind === 'volley') return null; }
    const mySide = team === 0 ? b.y > 520 : b.y < 480;
    const ok = kind === 'pingpong' ? bc >= 1 && bs === team && b.z < 110 && b.vz < 120 : kind === 'tennis' ? mySide && b.z < 170 && (bc >= 1 || Math.abs(b.y - 500) > 150) : mySide && b.z < 170 && b.vz < 0;
    if (mySide && ok) return [b.x, b.y, i / 60];
  }
  return null;
}
const RK_OFF = 110; // décalage raquette / doigt
const RK_FX = { top: ['Lifté', '#ff8a3d'], back: ['Coupé', '#5fd4ff'], side: ['Effet !', '#c58bff'], smash: ['SMASH !', '#fff36b'] };
function makeRacket(cfg) {
  const C = RK[cfg.kind], kind = cfg.kind;
  defGame(Object.assign({
    cat: 'sports', min: 2, max: 4, target: 999, input: 'touch', music: 'sport', stretch: true,
    seatRot(s) { return TEAM(s) === 0 ? 0 : Math.PI; },
    // la raquette se place un peu devant le doigt (vers le filet) pour rester visible
    ctrlPos(st, s) { const p = st.players[s]; return [p.rx, p.ry - (TEAM(s) === 0 ? -RK_OFF : RK_OFF)]; },
    touchSeat(st, x, y) {
      const team = y > 500 ? 0 : 1, cands = st.players.filter((p) => !p.bot && TEAM(p.seat) === team);
      if (!cands.length) return -1; if (cands.length === 1) return cands[0].seat;
      return cands.sort((a, b) => Math.abs(a.rx - x) - Math.abs(b.rx - x))[0].seat;
    },
    init(st) { st.pts = [0, 0]; st.games = [0, 0]; st.srv = 0; st.duo = st.players.length > 2; },
    round(st) {
      for (const p of st.players) {
        const t = TEAM(p.seat), n = st.players.filter((q) => TEAM(q.seat) === t).length, left = p.seat === 0 || p.seat === 2;
        p.rx = n > 1 ? (left ? 330 : 670) : 500; p.ry = t === 0 ? 940 : 60; p.vx = 0; p.vy = 0; p.cd = 0; p._sw = 0;
      }
      this.serve(st);
    },
    serve(st) {
      const team = st.srv, ps = st.players.filter((p) => TEAM(p.seat) === team);
      const sv = ps[(st.pts[0] + st.pts[1]) % ps.length];
      st.server = sv.seat; st.state = 'serve'; st.st = 0; st.bc = 0; st.bs = team; st.last = sv.seat; st.touch = 0; st.rally = 1; st.lastTeam = team; st.crossed = false;
      st.ball = { x: sv.rx, y: sv.ry + (team === 0 ? -40 : 40), z: 70, vx: 0, vy: 0, vz: 0, s: 0, gf: 1, ef: '' }; st.efx = null;
    },
    point(st, team, why) {
      st.pts[team]++; st.state = 'dead'; st.dt = 1.3; st.why = why; st.pteam = team; st.srv = team; fx(team === 0 ? 'cheer' : 'cheer');
      const a = st.pts[team], o = st.pts[1 - team];
      if (kind === 'tennis') {
        if (a >= 4 && a - o >= 2) { st.games[team]++; st.pts = [0, 0]; st.why = 'Jeu !'; if (st.games[team] >= C.target) return this.finish(st, team); }
      } else if (a >= C.target && a - o >= C.lead) return this.finish(st, team);
      st.players.forEach((p) => (p.score = kind === 'tennis' ? st.games[TEAM(p.seat)] : st.pts[TEAM(p.seat)]));
    },
    finish(st, team) {
      st.players.forEach((p) => (p.score = TEAM(p.seat) === team ? 1 : 0));
      const ws = st.players.filter((p) => TEAM(p.seat) === team);
      st.over = true; win(st, ws.map((p) => p.seat), ws.map((p) => p.emo + ' ' + p.name).join(' & ') + (ws.length > 1 ? ' gagnent !' : ' gagne !'), 2.8, false); fx('big');
    },
    scoreText(st, p) {
      if (!st.pts) return '0';
      if (kind === 'tennis') { const T = ['0', '15', '30', '40'], a = st.pts[TEAM(p.seat)], o = st.pts[1 - TEAM(p.seat)]; const pt = a >= 3 && o >= 3 ? (a === o ? '40' : a > o ? 'AV' : '40') : T[Math.min(3, a)]; return st.games[TEAM(p.seat)] + ' · ' + pt; }
      return String(st.pts[TEAM(p.seat)]);
    },
    hit(st, p, rvx, rvy, power, ef0) {
      const b = st.ball, team = TEAM(p.seat), dir = team === 0 ? -1 : 1;
      const fwd = Math.max(0, rvy * dir), back = Math.max(0, -rvy * dir);
      let P = power !== undefined ? power : clamp(0.3 + fwd / 1700, 0.15, 1.3);
      // nature du coup, d'après le geste (ou choisie par le robot)
      let ef = ef0 || '';
      if (!ef && kind !== 'volley') {
        if (fwd > 1900 && b.z > 38) ef = 'smash';
        else if (back > 260) ef = 'back';
        else if (Math.abs(rvx) > 900 && Math.abs(rvx) > fwd * 0.8) ef = 'side';
        else if (fwd > 1000) ef = 'top';
      }
      if (!ef0 && kind === 'pingpong' && ef !== 'smash' && typeof vrBladeTilt === 'function') { const tl = vrBladeTilt(p.seat); if (tl !== null) { if (tl < -0.28 && fwd > 250) ef = 'top'; else if (tl > 0.32) ef = 'back'; else if (ef === 'top' || ef === 'back') ef = ''; } } /* VR : raquette fermée = lifté, ouverte = coupé */
      if (ef === 'back') P = Math.min(P, 0.55) * 0.9 + 0.15;
      if (kind === 'volley') {
        st.touch = st.lastTeam === team && !st.crossed ? st.touch + 1 : 1; st.crossed = false;
        if (st.touch > 3) { this.point(st, 1 - team, '4 touches !'); return; }
      }
      if (kind === 'volley' && st.touch < 3 && P < 0.5) {
        // passe : la balle monte au-dessus de son camp
        st.lastTeam = team; st.last = p.seat; const T = 1.1; b.vz = C.g * T / 2 - b.z / T; b.vx = (500 - b.x) * 0.25 + rvx * 0.1; b.vy = ((team === 0 ? 640 : 360) - b.y) / T; b.s = 0; fx('pop'); p.cd = 0.3; st.bc = 0; return;
      }
      st.rally = Math.min(C.rallyMax || 1.5, st.rally + (C.rallyMax ? 0.02 : 0.04));
      const gf = ef === 'top' ? 1.45 : ef === 'back' ? 0.72 : 1;
      let depth = lerp(C.depth[0], C.depth[1], clamp(P, 0, 1)) + Math.max(0, P - 1) * 600;
      if (ef === 'smash') depth = rnd(C.depth[1] * 0.55, C.depth[1] * 0.92);
      if (ef === 'top') depth = Math.min(depth + 30, C.depth[1] - 20);
      const yt = 500 + dir * depth;
      const xt = clamp(b.x + rvx * 0.22 + (b.x - p.rx) * 1.6, C.court[0] - 140, C.court[2] + 140);
      const spd = ef === 'smash' ? C.spd[1] * (C.smashK || 1.55) : lerp(C.spd[0], C.spd[1], clamp(P, 0, 1.2)) * (ef === 'back' ? 0.85 : 1);
      const vy = dir * spd * (ef === 'smash' ? Math.max(1, st.rally) : st.rally), T = Math.abs(yt - b.y) / Math.abs(vy);
      b.vy = vy; b.s = clamp(rvx, -1500, 1500) * (ef === 'side' ? 0.9 : 0.55); b.vx = (xt - b.x) / T - b.s * T / 2; b.vz = C.g * gf * T / 2 - b.z / T;
      b.gf = gf; b.ef = ef;
      if (ef) { st.efx = { t: 1.1, ef, x: b.x, y: b.y }; }
      if (ef === 'smash') { st.shk = 0.35; fx('shot'); fx('cheer'); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
      st.last = p.seat; st.lastTeam = team; st.bc = 0; st.bs = -1; if (kind !== 'volley') st.touch = 0; p.cd = 0.25;
      st.fl = { x: b.x, y: b.y, t: ef === 'smash' ? 0.4 : 0.25, p: P, ef }; fx(kind === 'volley' ? 'knock' : 'pp'); if (P > 0.95 || ef === 'smash') fx('swish');
    },
    update(st, dt, pr, held, taps, sticks, flicks, touch) {
      const b = st.ball;
      if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
      if (st.efx) { st.efx.t -= dt; if (st.efx.t <= 0) st.efx = null; }
      if (st.shk > 0) st.shk -= dt;
      if (st.ball) st.ball.rot = (st.ball.rot || 0) + dt * (st.ball.ef === 'back' ? -14 : st.ball.ef ? 16 : 6);
      // raquettes
      for (const p of st.players) {
        const team = TEAM(p.seat), ox = p.rx, oy = p.ry; p.cd = Math.max(0, p.cd - dt);
        let tx = p.rx, ty = p.ry, mx = 3600;
        if (p.bot) {
          p._pt = (p._pt || 0) - dt;
          if (p._pt <= 0) { p._pt = [0, 0.25, 0.15, 0.08][p.bot]; const mates = st.players.filter((q) => TEAM(q.seat) === team); const near = mates.length < 2 || mates.every((q) => q === p || Math.abs(q.rx - b.x) >= Math.abs(p.rx - b.x)); const pr2 = st.state === 'play' && near ? rkPredict(st, team, C, kind) : null; p._t = pr2 ? [pr2[0] + rnd(-1, 1) * [0, 40, 20, 8][p.bot], pr2[1] + (team === 0 ? 30 : -30)] : [mates.length > 1 ? (p.seat === 0 || p.seat === 2 ? 330 : 670) : 500, team === 0 ? 900 : 100]; }
          [tx, ty] = p._t; mx = [0, 650, 900, 1200][p.bot];
          const dd = dist(b.x, b.y, p.rx, p.ry);
          if (st.state === 'play' && dd < 110 && b.z < C.reach) { ty += team === 0 ? -60 : 60; }
        } else if (touch[p.seat].on) { tx = touch[p.seat].x; ty = touch[p.seat].y + (team === 0 ? -RK_OFF : RK_OFF); }
        const d = dist(tx, ty, p.rx, p.ry), k = d > mx * dt ? mx * dt / d : 1;
        p.rx += (tx - p.rx) * k; p.ry += (ty - p.ry) * k;
        p.rx = clamp(p.rx, -60, 1060); p.ry = team === 0 ? clamp(p.ry, kind === 'volley' ? 520 : 470, 1060) : clamp(p.ry, -60, kind === 'volley' ? 480 : 530);
        const vx = (p.rx - ox) / dt, vy = (p.ry - oy) / dt; p.vx = lerp(p.vx, vx, 0.5); p.vy = lerp(p.vy, vy, 0.5);
      }
      if (st.state === 'dead') { st.dt -= dt; if (st.dt <= 0 && !st.over && st.phase === 'play') this.serve(st); return; }
      if (st.state === 'serve') {
        const sv = st.players[st.server], team = TEAM(sv.seat), dir = team === 0 ? -1 : 1;
        st.st += dt; b.x = sv.rx; b.y = sv.ry + dir * 45; b.z = 70 + Math.abs(Math.sin(st.st * 3)) * 40;
        const fwd = sv.vy * dir;
        if ((sv.bot && st.st > rnd(0.8, 1.4)) || (!sv.bot && fwd > 350) || st.st > 5) {
          st.state = 'play';
          if (kind === 'pingpong') { const T = 0.32, yt = sv.ry + dir * 200; b.vy = (yt - b.y) / T; b.vx = rnd(-30, 30); b.vz = C.g * T / 2 - b.z / T; b.s = 0; st.bc = 0; st.serving = true; st.last = sv.seat; st.lastTeam = team; fx('pp'); }
          else this.hit(st, sv, sv.bot ? rnd(-200, 200) : sv.vx, sv.bot ? 0 : sv.vy, sv.bot ? rnd(0.55, 0.8) : clamp(0.35 + fwd / 1700, 0.3, 1.1));
        }
        return;
      }
      // vol de la balle
      const nsub = 3, h = dt / nsub;
      for (let k = 0; k < nsub; k++) {
        const py = b.y;
        b.vx += b.s * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.vz -= C.g * (b.gf || 1) * h;
        if ((py - 500) * (b.y - 500) < 0) {
          if (b.z < C.netH && b.z > -1) { b.vy = -b.vy * 0.15; b.vx *= 0.3; b.y = py; fx('knock'); st.net = true; } // filet
          else { st.crossed = true; st.touch = 0; }
        }
        if (b.z <= 0 && b.vz < 0) {
          b.z = 0; const side = b.y > 500 ? 0 : 1, [x0, y0, x1, y1] = st.duo ? C.courtD : C.court, inC = b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1;
          const ht = st.lastTeam;
          if (kind === 'volley') { if (inC) { this.point(st, 1 - side, 'Au sol !'); } else this.point(st, 1 - ht, 'Dehors !'); fx('hit'); return; }
          if (kind === 'pingpong' && st.serving) { // service : un rebond chez soi puis chez l'autre
            if (!inC) { this.point(st, 1 - ht, 'Faute de service'); return; }
            if (side === ht && st.bc === 0) { st.bc = 1; st.bs = side; b.vz = -b.vz * C.bounce; b.vy = (ht === 0 ? -1 : 1) * 820; fx('pp'); continue; }
            st.serving = false; st.bc = 0;
          }
          if (!inC) { if (st.bc === 0) this.point(st, 1 - ht, st.net ? 'Filet !' : 'Dehors !'); else this.point(st, ht, 'Point !'); fx('bounce'); return; }
          if (side === ht) { this.point(st, 1 - ht, st.net ? 'Filet !' : 'Faute !'); return; }
          if (st.bc >= 1) { this.point(st, ht, 'Double rebond !'); return; }
          st.bc = 1; st.bs = side; b.vz = -b.vz * C.bounce; b.vx += b.s * (b.ef === 'side' ? 0.45 : 0.25); fx(kind === 'pingpong' ? 'pp' : 'bounce');
          if (b.ef === 'top') { b.vy *= 1.12; b.vz *= 0.8; } else if (b.ef === 'back') { b.vy *= 0.62; b.vz *= 0.7; } else if (b.ef === 'smash') { b.vz *= 1.1; }
          if (kind === 'tennis' && Math.abs(b.vz) < 80) b.vz = 130;
        }
        if (b.x < -200 || b.x > 1200 || b.y < -250 || b.y > 1250) { this.point(st, st.bc ? st.lastTeam : 1 - st.lastTeam, st.bc ? 'Point !' : 'Dehors !'); return; }
      }
      st.net = false;
      // frappe
      for (const p of st.players) {
        if (p.cd > 0) continue;
        const team = TEAM(p.seat), towards = team === 0 ? b.vy > -50 : b.vy < 50;
        const allowed = kind === 'pingpong' ? st.bc >= 1 && st.bs === team && !st.serving : kind === 'tennis' ? st.lastTeam !== team : true;
        if (!allowed || b.z > C.reach || (!towards && kind !== 'volley')) continue;
        if (kind === 'volley' && (b.vz > 0 && b.z > 60)) continue;
        const d = Math.hypot(b.x - p.rx, (b.y - p.ry) * (E.SY || 1)); // distance telle qu'elle est affichée
        if (d < C.rr + C.br + (p.bot ? 25 : 10)) {
          if (p.bot) { const lv = p.bot, team2 = team; let pw = rnd([0, 0.35, 0.5, 0.65][lv], [0, 0.85, 0.95, 1.03][lv]); if (kind === 'volley') { const nt = st.lastTeam === team2 && !st.crossed ? st.touch + 1 : 1; pw = nt <= 2 && Math.random() < (nt === 1 ? 0.8 : 0.6) ? 0.3 : rnd(0.6, [0, 0.9, 1, 1.05][lv]); } let bef = ''; if (kind !== 'volley') { const r = Math.random(); if (b.z > 60 && lv >= 2 && r < [0, 0, 0.35, 0.6][lv]) bef = 'smash'; else if (r < [0, 0.1, 0.25, 0.4][lv]) bef = ['top', 'back', 'side'][Math.floor(Math.random() * 3)]; }
          this.hit(st, p, (bef === 'side' ? Math.sign(rnd(-1, 1)) * 950 : rnd(-600, 600)) * (lv / 3), (team2 === 0 ? -1 : 1) * 900, pw, bef); }
          else this.hit(st, p, p.vx, p.vy);
          break;
        }
      }
    },
    draw(c, st) {
      const SY = E.SY || 1, Y = (y) => y * SY;
      c.save();
      if (st.shk > 0) c.translate(rnd(-1, 1) * st.shk * 40, rnd(-1, 1) * st.shk * 40);
      cfg.drawCourt(c, st, C, Y);
      if (!st.ball) { c.restore(); return; }
      const b = st.ball, sh = Math.max(0.3, 1 - b.z / 600);
      if (!E.vr3d) c.fillStyle = 'rgba(0,0,0,' + (0.35 * sh) + ')'; else c.fillStyle = 'rgba(0,0,0,0)'; c.beginPath(); c.ellipse(b.x + b.z * 0.25, Y(b.y) + b.z * 0.12, C.br * 1.1, C.br * 0.75, 0, 0, TAU); c.fill();
      if (!E.vr3d) for (const p of st.players) {
        if (p.rx === undefined) continue;
        cfg.drawRacket(c, Object.assign({}, p, { ry: Y(p.ry) }), TEAM(p.seat), C);
      }
      const by = Y(b.y) - b.z * 0.55, br = C.br * (1 + b.z / 500);
      // traînée colorée selon l'effet
      if (b.ef && st.state === 'play') {
        const col = RK_FX[b.ef][1]; c.strokeStyle = col; c.globalAlpha = 0.45; c.lineCap = 'round'; c.lineWidth = br * (b.ef === 'smash' ? 1.6 : 1.1);
        c.beginPath(); c.moveTo(b.x, by); c.lineTo(b.x - b.vx * 0.05, by - b.vy * SY * 0.05 + b.vz * 0.03); c.stroke(); c.globalAlpha = 1;
      }
      if (!E.vr3d) cfg.drawBall(c, b.x, by, br, b);
      if (b.ef && b.ef !== 'smash') { // rotation visible de la balle
        c.save(); c.translate(b.x, by); c.rotate(b.rot || 0); c.strokeStyle = RK_FX[b.ef][1]; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, br * 0.62, 0, 2.2); c.stroke(); c.restore();
      }
      if (st.fl) { const smash = st.fl.ef === 'smash'; c.strokeStyle = smash ? 'rgba(255,240,120,' + st.fl.t * 2.5 + ')' : 'rgba(255,255,255,' + st.fl.t * 3 + ')'; c.lineWidth = smash ? 12 : 6; c.beginPath(); c.arc(st.fl.x, Y(st.fl.y) - b.z * 0.5, (smash ? 60 : 40) + ((smash ? 0.4 : 0.25) - st.fl.t) * (smash ? 420 : 200), 0, TAU); c.stroke(); }
      if (st.efx && st.phase === 'play') {
        const [txt, col] = RK_FX[st.efx.ef], a = Math.min(1, st.efx.t * 2), big = st.efx.ef === 'smash';
        c.save(); c.globalAlpha = a; c.font = `900 ${big ? 64 : 40}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.translate(clamp(st.efx.x, 160, 840), Y(st.efx.y) - 70 - (1.1 - st.efx.t) * 60);
        if (E.V && E.V.rot) c.rotate(-E.V.rot);
        c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
      }
      c.restore();
      if (st.state === 'dead' && st.why && st.phase === 'play') say(c, st.why, 0, 50, '#ffd84a', { box: 'rgba(0,0,0,.55)' });
      if (st.state === 'serve' && st.phase === 'play') { const sv = st.players[st.server]; if (!sv.bot) say(c, E.xr ? 'Service : attrape ta raquette et frappe' : 'Service : glisse le doigt vers le filet', TEAM(sv.seat) === 0 ? 320 : -320, 30, '#fff', { single: true, box: 'rgba(0,0,0,.4)' }); }
      if (st.pts) { const t = kind === 'tennis' ? st.games[0] + '-' + st.games[1] + '  (' + this.scoreText(st, st.players[0]) + ')' : st.pts[0] + ' - ' + st.pts[1]; c.save(); c.translate(36, Y(500)); c.rotate(-Math.PI / 2); c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText(t, 0, 0); c.restore(); }
    },
  }, cfg));
}

/* ---------- PING-PONG ---------- */
makeRacket({
  id: 'pingpong', kind: 'pingpong', name: 'Ping-pong', icon: '🏓', grad: ['#2e86de', '#0b3d75'],
  vr3d: { /* VR : vraie table de ping-pong (taille réelle), filet, balle qui rebondit en hauteur, raquette dans la main */
    width: 1.525, top: 0.76, rails: false, frame: '#14304f', led: '#ffffff', net: 52, realNet: true, netDark: true, /* filet officiel : 15,25 cm (1 unité = 1525/520 mm) */
    rackets(st) { const SY = E.SY || 1; return st.players.filter((p) => p.rx !== undefined).map((p) => ({ u: p.rx, v: p.ry * SY, seat: p.seat, f: TEAM(p.seat) === 0 ? 1 : -1, vx: p.vx || 0 })); },
    area(st) { const C = RK.pingpong, SY = E.SY || 1; return [C.court[0], C.court[1] * SY, C.court[2], C.court[3] * SY]; },
    grip(st, s) { return [0, TEAM(s) === 0 ? -RK_OFF : RK_OFF]; },
    pieces(st) { const SY = E.SY || 1, out = []; const b = st.ball;
      for (const p of st.players) { if (p.rx === undefined) continue; out.push({ t: 'shadow', u: p.rx, v: p.ry * SY, r: 26 }); }
      if (b) out.push({ t: 'sph', u: b.x, v: b.y * SY, r: 10, z: b.z * 1.5, zm: true, c: '#ffb347' });
      return out; },
  },
  tag: 'Raquette au doigt, effets et smashs',
  how: 'Ta raquette suit ton doigt, juste devant lui. Glisse vers le filet au moment de frapper : geste rapide = balle liftée qui plonge ; très rapide sur une balle haute = SMASH. Recule la raquette en frappant pour un coupé qui freine au rebond, glisse de côté pour un effet latéral. À 2 contre 2, chacun son côté de table. 11 points, 2 d’écart.',
  drawCourt(c, st, C, Y) {
    const H = Y(1000);
    c.fillStyle = '#1d2333'; c.fillRect(-60, -60, 1120, H + 120);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < H; i += 60) c.fillRect(-60, i, 1120, 30);
    const [x0, a0, x1, a1] = C.court, y0 = Y(a0), y1 = Y(a1), ym = Y(500);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 + 14, y0 + 18, x1 - x0, y1 - y0);
    { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#2a86cf'); g.addColorStop(0.5, '#1a6fb5'); g.addColorStop(1, '#14578f'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); const l = c.createRadialGradient(500, ym, 20, 500, ym, (y1 - y0) * 0.6); l.addColorStop(0, 'rgba(255,255,255,.14)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.lineWidth = 3; c.beginPath(); c.moveTo(500, y0); c.lineTo(500, y1); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 - 30, ym + 3, x1 - x0 + 60, 10);
    c.fillStyle = 'rgba(20,20,30,.55)'; c.fillRect(x0 - 30, ym - 8, x1 - x0 + 60, 12); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let x = x0 - 30; x < x1 + 30; x += 8) { c.beginPath(); c.moveTo(x, ym - 8); c.lineTo(x, ym + 4); c.stroke(); } c.fillStyle = '#fff'; c.fillRect(x0 - 30, ym - 10, x1 - x0 + 60, 4); c.fillStyle = '#333'; c.fillRect(x0 - 40, ym - 14, 14, 24); c.fillRect(x1 + 26, ym - 14, 14, 24);
  },
  drawRacket(c, p, team) {
    const a = team === 0 ? Math.PI / 2 : -Math.PI / 2, x = p.rx, y = p.ry;
    c.save(); c.translate(x, y); c.rotate(a + clamp(p.vx / 3000, -0.5, 0.5));
    c.fillStyle = '#8a5a2b'; rr(c, -9, 40, 18, 52, 6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(6, 8, 60, 0, TAU); c.fill();
    { const g = c.createRadialGradient(-18, -20, 5, 0, 0, 62); g.addColorStop(0, team === 0 ? '#ff5a63' : '#4a4a4a'); g.addColorStop(1, team === 0 ? '#a81b26' : '#0e0e0e'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < 40; k++) { c.beginPath(); c.arc(Math.cos(k * 2.4) * (k * 1.3), Math.sin(k * 2.4) * (k * 1.3), 1.6, 0, TAU); c.fill(); } }
    c.lineWidth = 8; c.strokeStyle = SEATS[p.seat].c; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.stroke(); c.restore();
    emoji(c, p.bot ? '🤖' : p.emo, x, y, 40);
  },
  drawBall(c, x, y, r) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffb84d'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); },
});

/* ---------- TENNIS ---------- */
makeRacket({
  id: 'tennis', kind: 'tennis', name: 'Tennis', icon: '🎾', grad: ['#d9773a', '#2f8f4a'],
  tag: 'Simple ou double',
  how: 'Ta raquette suit ton doigt : vas-y à la rencontre de la balle et glisse vers le filet pour frapper. Volée autorisée, un seul rebond. Geste rapide = coup puissant, geste de côté = balle liftée qui tourne. Jeux en 15-30-40, le premier à 3 jeux gagne.',
  drawCourt(c, st, C, Y) {
    c.fillStyle = '#c96b3c'; c.fillRect(-60, -60, 1120, Y(1000) + 120);
    const [x0, a0, x1, a1] = C.courtD, [s0, , s1] = C.court, y0 = Y(a0), y1 = Y(a1), ym = Y(500);
    c.fillStyle = '#d97d48'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = 'rgba(120,50,20,.12)'; for (let i = 0; i < 900; i++) c.fillRect(-60 + (i * 397) % 1120, (i * 613) % (Y(1000) + 60), 3, 3);
    c.strokeStyle = 'rgba(255,220,190,.12)'; c.lineWidth = 6; for (let i = 0; i < 10; i++) { const y = y0 + ((y1 - y0) * i) / 10; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } // traces de brosse
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.beginPath(); c.moveTo(s0, y0); c.lineTo(s0, y1); c.moveTo(s1, y0); c.lineTo(s1, y1); c.moveTo(s0, Y(285)); c.lineTo(s1, Y(285)); c.moveTo(s0, Y(715)); c.lineTo(s1, Y(715)); c.moveTo(500, Y(285)); c.lineTo(500, Y(715)); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 40, ym + 4, x1 - x0 + 80, 12);
    c.fillStyle = '#f4f4f4'; c.fillRect(x0 - 40, ym - 6, x1 - x0 + 80, 10);
    c.strokeStyle = 'rgba(30,30,30,.5)'; c.lineWidth = 2; for (let x = x0 - 40; x < x1 + 40; x += 12) { c.beginPath(); c.moveTo(x, ym - 6); c.lineTo(x, ym + 4); c.stroke(); }
  },
  drawRacket(c, p, team) {
    const a = team === 0 ? Math.PI / 2 : -Math.PI / 2, x = p.rx, y = p.ry;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 8, y + 12, 52, 64, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(a + clamp(p.vx / 3000, -0.5, 0.5));
    c.fillStyle = '#333'; rr(c, -8, 58, 16, 60, 6); c.fill();
    c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 48, 62, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let k = -40; k <= 40; k += 12) { c.beginPath(); c.moveTo(k, -55); c.lineTo(k, 55); c.moveTo(-44, k); c.lineTo(44, k); c.stroke(); }
    c.restore(); emoji(c, p.bot ? '🤖' : p.emo, x, y, 34);
  },
  drawBall(c, x, y, r) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fbffb0'); g.addColorStop(1, '#c6e01a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x - r * 0.9, y, r * 0.8, -0.8, 0.8); c.stroke(); },
});

