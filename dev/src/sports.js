'use strict';
/* ===== Sports de raquette : ping-pong, tennis, volley (vue de dessus, balle en 3D) ===== */
const TEAM = (s) => (s === 0 || s === 3 ? 0 : 1); // 0 = en bas, 1 = en haut
const RK = {
  pingpong: { court: [240, 120, 760, 880], courtD: [240, 120, 760, 880], netH: 34, g: 1900, br: 13, rr: 62, reach: 150, spd: [620, 1350], depth: [70, 380], bounce: 0.82, target: 11, lead: 2 },
  tennis: { court: [200, 70, 800, 930], courtD: [140, 70, 860, 930], netH: 40, g: 1300, br: 15, rr: 70, reach: 200, spd: [640, 1450], depth: [130, 430], bounce: 0.7, target: 3, lead: 1 },
  volley: { court: [110, 80, 890, 920], courtD: [110, 80, 890, 920], netH: 150, g: 950, br: 26, rr: 78, reach: 230, spd: [480, 980], depth: [120, 400], bounce: 0.4, target: 15, lead: 2 },
};
function rkPredict(st, team, C, kind) { // où intercepter la balle
  const b = Object.assign({}, st.ball); let bc = st.bc, bs = st.bs;
  for (let i = 0; i < 150; i++) {
    const dt = 1 / 60; b.vx += (b.s || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= C.g * dt;
    if (b.z <= 0 && b.vz < 0) { b.z = 0; b.vz = -b.vz * C.bounce; bc++; bs = b.y > 500 ? 0 : 1; if (kind === 'volley') return null; }
    const mySide = team === 0 ? b.y > 520 : b.y < 480;
    const ok = kind === 'pingpong' ? bc >= 1 && bs === team && b.z < 110 && b.vz < 120 : kind === 'tennis' ? mySide && b.z < 170 && (bc >= 1 || Math.abs(b.y - 500) > 150) : mySide && b.z < 170 && b.vz < 0;
    if (mySide && ok) return [b.x, b.y, i / 60];
  }
  return null;
}
function makeRacket(cfg) {
  const C = RK[cfg.kind], kind = cfg.kind;
  defGame(Object.assign({
    cat: 'sports', min: 2, max: 4, target: 999, input: 'touch', music: 'sport',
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
      st.ball = { x: sv.rx, y: sv.ry + (team === 0 ? -40 : 40), z: 70, vx: 0, vy: 0, vz: 0, s: 0 };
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
    hit(st, p, rvx, rvy, power) {
      const b = st.ball, team = TEAM(p.seat), dir = team === 0 ? -1 : 1;
      const fwd = Math.max(0, rvy * dir), P = power !== undefined ? power : clamp(0.3 + fwd / 1700, 0.15, 1.3);
      if (kind === 'volley') {
        st.touch = st.lastTeam === team && !st.crossed ? st.touch + 1 : 1; st.crossed = false;
        if (st.touch > 3) { this.point(st, 1 - team, '4 touches !'); return; }
      }
      if (kind === 'volley' && st.touch < 3 && P < 0.5) {
        // passe : la balle monte au-dessus de son camp
        st.lastTeam = team; st.last = p.seat; const T = 1.1; b.vz = C.g * T / 2 - b.z / T; b.vx = (500 - b.x) * 0.25 + rvx * 0.1; b.vy = ((team === 0 ? 640 : 360) - b.y) / T; b.s = 0; fx('pop'); p.cd = 0.3; st.bc = 0; return;
      }
      st.rally = Math.min(1.5, st.rally + 0.04);
      const depth = lerp(C.depth[0], C.depth[1], clamp(P, 0, 1)) + Math.max(0, P - 1) * 600;
      const yt = 500 + dir * depth;
      const xt = clamp(b.x + rvx * 0.22 + (b.x - p.rx) * 1.6, C.court[0] - 140, C.court[2] + 140);
      const vy = dir * lerp(C.spd[0], C.spd[1], clamp(P, 0, 1.2)) * st.rally, T = Math.abs(yt - b.y) / Math.abs(vy);
      b.vy = vy; b.s = clamp(rvx, -1500, 1500) * 0.55; b.vx = (xt - b.x) / T - b.s * T / 2; b.vz = C.g * T / 2 - b.z / T;
      st.last = p.seat; st.lastTeam = team; st.bc = 0; st.bs = -1; if (kind !== 'volley') st.touch = 0; p.cd = 0.25;
      st.fl = { x: b.x, y: b.y, t: 0.25, p: P }; fx(kind === 'volley' ? 'knock' : 'pp'); if (P > 0.95) fx('swish');
    },
    update(st, dt, pr, held, taps, sticks, flicks, touch) {
      const b = st.ball;
      if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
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
        } else if (touch[p.seat].on) { tx = touch[p.seat].x; ty = touch[p.seat].y; }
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
        b.vx += b.s * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.vz -= C.g * h;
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
          st.bc = 1; st.bs = side; b.vz = -b.vz * C.bounce; b.vx += b.s * 0.25; fx(kind === 'pingpong' ? 'pp' : 'bounce');
          if (kind === 'tennis' && Math.abs(b.vz) < 120) b.vz = 200;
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
        const d = dist(b.x, b.y, p.rx, p.ry);
        if (d < C.rr + C.br + (p.bot ? 25 : 10)) {
          if (p.bot) { const lv = p.bot, team2 = team; let pw = rnd([0, 0.35, 0.5, 0.65][lv], [0, 0.85, 0.95, 1.03][lv]); if (kind === 'volley') { const nt = st.lastTeam === team2 && !st.crossed ? st.touch + 1 : 1; pw = nt <= 2 && Math.random() < (nt === 1 ? 0.8 : 0.6) ? 0.3 : rnd(0.6, [0, 0.9, 1, 1.05][lv]); } this.hit(st, p, rnd(-600, 600) * (lv / 3), (team2 === 0 ? -1 : 1) * 900, pw); }
          else this.hit(st, p, p.vx, p.vy);
          break;
        }
      }
    },
    draw(c, st) {
      cfg.drawCourt(c, st, C);
      if (!st.ball) return;
      const b = st.ball, sh = Math.max(0.3, 1 - b.z / 600);
      c.fillStyle = 'rgba(0,0,0,' + (0.35 * sh) + ')'; c.beginPath(); c.ellipse(b.x + b.z * 0.25, b.y + b.z * 0.12, C.br * 1.1, C.br * 0.75, 0, 0, TAU); c.fill();
      for (const p of st.players) {
        if (p.rx === undefined) continue;
        cfg.drawRacket(c, p, TEAM(p.seat), C);
      }
      const by = b.y - b.z * 0.55, br = C.br * (1 + b.z / 500);
      cfg.drawBall(c, b.x, by, br, b);
      if (st.fl) { c.strokeStyle = 'rgba(255,255,255,' + st.fl.t * 3 + ')'; c.lineWidth = 6; c.beginPath(); c.arc(st.fl.x, st.fl.y - b.z * 0.5, 40 + (0.25 - st.fl.t) * 200, 0, TAU); c.stroke(); }
      if (st.state === 'dead' && st.why && st.phase === 'play') say(c, st.why, 0, 50, '#ffd84a', { box: 'rgba(0,0,0,.55)' });
      if (st.state === 'serve' && st.phase === 'play') { const sv = st.players[st.server]; if (!sv.bot) say(c, 'Service : glisse le doigt vers le filet', TEAM(sv.seat) === 0 ? 320 : -320, 30, '#fff', { single: true, box: 'rgba(0,0,0,.4)' }); }
      if (st.pts) { const t = kind === 'tennis' ? st.games[0] + '-' + st.games[1] + '  (' + this.scoreText(st, st.players[0]) + ')' : st.pts[0] + ' - ' + st.pts[1]; c.save(); c.translate(36, 500); c.rotate(-Math.PI / 2); c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText(t, 0, 0); c.restore(); }
    },
  }, cfg));
}

/* ---------- PING-PONG ---------- */
makeRacket({
  id: 'pingpong', kind: 'pingpong', name: 'Ping-pong', icon: '🏓', grad: ['#2e86de', '#0b3d75'],
  tag: 'Raquette au doigt, effets et smashs',
  how: 'Ta raquette suit ton doigt. Glisse vers le filet au moment de frapper : plus le geste est rapide, plus la balle part fort (attention à la sortie !). Un geste de côté donne de l’effet. À 2 contre 2, chacun son côté de table. 11 points, 2 d’écart.',
  drawCourt(c, st, C) {
    c.fillStyle = '#1d2333'; c.fillRect(0, 0, 1000, 1000);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 1000; i += 60) c.fillRect(0, i, 1000, 30);
    const [x0, y0, x1, y1] = C.court;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 + 14, y0 + 18, x1 - x0, y1 - y0);
    c.fillStyle = '#1a6fb5'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.lineWidth = 3; c.beginPath(); c.moveTo(500, y0); c.lineTo(500, y1); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 - 30, 503, x1 - x0 + 60, 10);
    c.fillStyle = '#eee'; c.fillRect(x0 - 30, 492, x1 - x0 + 60, 12); c.fillStyle = '#333'; c.fillRect(x0 - 40, 486, 14, 24); c.fillRect(x1 + 26, 486, 14, 24);
  },
  drawRacket(c, p, team) {
    const a = team === 0 ? Math.PI / 2 : -Math.PI / 2, x = p.rx, y = p.ry;
    c.save(); c.translate(x, y); c.rotate(a + clamp(p.vx / 3000, -0.5, 0.5));
    c.fillStyle = '#8a5a2b'; rr(c, -9, 40, 18, 52, 6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(6, 8, 60, 0, TAU); c.fill();
    c.fillStyle = team === 0 ? '#d62d3a' : '#1b1b1b'; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill();
    c.lineWidth = 8; c.strokeStyle = SEATS[p.seat].c; c.stroke(); c.restore();
    emoji(c, p.bot ? '🤖' : p.emo, x, y, 40);
  },
  drawBall(c, x, y, r) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffb84d'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); },
});

/* ---------- TENNIS ---------- */
makeRacket({
  id: 'tennis', kind: 'tennis', name: 'Tennis', icon: '🎾', grad: ['#d9773a', '#2f8f4a'],
  tag: 'Simple ou double',
  how: 'Ta raquette suit ton doigt : vas-y à la rencontre de la balle et glisse vers le filet pour frapper. Volée autorisée, un seul rebond. Geste rapide = coup puissant, geste de côté = balle liftée qui tourne. Jeux en 15-30-40, le premier à 3 jeux gagne.',
  drawCourt(c, st, C) {
    c.fillStyle = '#c96b3c'; c.fillRect(0, 0, 1000, 1000);
    const [x0, y0, x1, y1] = C.courtD, [s0, , s1] = C.court;
    c.fillStyle = '#d97d48'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.beginPath(); c.moveTo(s0, y0); c.lineTo(s0, y1); c.moveTo(s1, y0); c.lineTo(s1, y1); c.moveTo(s0, 285); c.lineTo(s1, 285); c.moveTo(s0, 715); c.lineTo(s1, 715); c.moveTo(500, 285); c.lineTo(500, 715); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 40, 504, x1 - x0 + 80, 12);
    c.fillStyle = '#f4f4f4'; c.fillRect(x0 - 40, 494, x1 - x0 + 80, 10);
    c.strokeStyle = 'rgba(30,30,30,.5)'; c.lineWidth = 2; for (let x = x0 - 40; x < x1 + 40; x += 12) { c.beginPath(); c.moveTo(x, 494); c.lineTo(x, 504); c.stroke(); }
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

/* ---------- VOLLEY ---------- */
makeRacket({
  id: 'volley', kind: 'volley', name: 'Volley-ball', icon: '🏐', grad: ['#ffd36b', '#1f7ac4'],
  tag: 'Passe, passe… smash !',
  how: 'Ton joueur suit ton doigt. Touche doucement la balle pour faire une passe (elle monte dans ton camp), puis frappe d’un geste rapide vers le filet pour smasher. 3 touches maximum par équipe. 15 points, 2 d’écart.',
  drawCourt(c, st, C) {
    c.fillStyle = '#f0d59a'; c.fillRect(0, 0, 1000, 1000);
    c.fillStyle = 'rgba(160,120,60,.12)'; for (let i = 0; i < 300; i++) c.fillRect((i * 137) % 1000, (i * 211) % 1000, 4, 4);
    const [x0, y0, x1, y1] = C.court; c.strokeStyle = '#1f7ac4'; c.lineWidth = 10; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 50, 540, x1 - x0 + 100, 16);
    c.fillStyle = '#222'; c.fillRect(x0 - 50, 470, x1 - x0 + 100, 8); c.fillStyle = '#fff'; c.fillRect(x0 - 50, 462, x1 - x0 + 100, 10);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let x = x0 - 50; x < x1 + 50; x += 14) { c.beginPath(); c.moveTo(x, 472); c.lineTo(x, 520); c.stroke(); }
    c.fillStyle = '#ddd'; c.fillRect(x0 - 60, 455, 12, 80); c.fillRect(x1 + 48, 455, 12, 80);
    if (st.touch !== undefined && st.state === 'play') { c.font = `900 30px ${FONT}`; c.fillStyle = 'rgba(0,0,0,.4)'; c.textAlign = 'center'; c.fillText('touches : ' + st.touch + '/3', 500, st.lastTeam === 0 ? 975 : 40); }
  },
  drawRacket(c, p, team) {
    const x = p.rx, y = p.ry;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 6, y + 10, 60, 44, 0, 0, TAU); c.fill();
    c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, 56, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
    emoji(c, p.bot ? '🤖' : p.emo, x, y, 60);
  },
  drawBall(c, x, y, r) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = '#1f7ac4'; c.lineWidth = r * 0.25; c.beginPath(); c.arc(x, y, r * 0.75, 0.3, 2.2); c.stroke(); c.strokeStyle = '#ffc53d'; c.beginPath(); c.arc(x, y, r * 0.75, 2.5, 4.4); c.stroke();
  },
});
