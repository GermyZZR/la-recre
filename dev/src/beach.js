'use strict';
/* ===== BEACH-VOLLEY 2 contre 2, vu de côté (paysage) ===== */
const BV = { W: 1600, H: 900, G: 690, NET: 420, NX: 800, BR: 24, GB: 1150, GP: 2100, SPD: 440, JUMP: 860, L: 50, R: 1550 };
const bvTeam = (s) => (s === 0 || s === 2 ? 0 : 1); // 0 = gauche, 1 = droite
const bvDir = (t) => (t === 0 ? 1 : -1); // vers le filet
function bvLaunch(b, xt, apexY) { // trajectoire qui passe par l'apex puis retombe vers xt
  const up = Math.max(60, b.y - apexY), vy = -Math.sqrt(2 * BV.GB * up), tUp = -vy / BV.GB;
  const down = Math.max(20, BV.G - 150 - apexY), tDown = Math.sqrt(2 * down / BV.GB);
  b.vy = vy; b.vx = (xt - b.x) / (tUp + tDown);
}
function bvNetOk(b) { // la trajectoire passe-t-elle au-dessus du filet ?
  const q = Object.assign({}, b), side = Math.sign(q.x - BV.NX);
  for (let i = 0; i < 200; i++) { const dt = 1 / 120; q.vy += BV.GB * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (Math.sign(q.x - BV.NX) !== side) return q.y + BV.BR < BV.NET - 4; if (q.y > BV.G) return true; }
  return true;
}
function bvLob(b, xt, apex) { for (let k = 0; k < 8; k++) { bvLaunch(b, xt, apex); if (bvNetOk(b)) return; apex -= 45; xt += Math.sign(xt - BV.NX) * 40; } }
function bvPredict(st, hY) { // x où la balle repasse à la hauteur hY en descendant
  const b = Object.assign({}, st.ball); for (let i = 0; i < 240; i++) { const dt = 1 / 60; b.vy += BV.GB * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vy > 0 && b.y >= hY) return [b.x, i / 60]; } return [b.x, 4];
}
defGame({
  id: 'beach', name: 'Beach-volley', icon: '🏐', cat: 'sports', min: 4, max: 4, onlineMax: 4, target: 999, input: 'raw', layout: 'full', orient: 'landscape', board: [1600, 900], fixedView: true, music: 'sport',
  grad: ['#ffcf6b', '#1f9ad6'],
  tag: '2 contre 2 sur le sable',
  how: 'Vue de côté, en paysage. Glisse le doigt sur ta zone ◀ ▶ pour te déplacer, ⬆ pour sauter, 🏐 pour frapper. Le coup s’adapte tout seul : réception, passe, puis smash si tu sautes près du filet. 3 touches par équipe, 15 points avec 2 d’écart. Les robots complètent les équipes.',
  init(st) { st.pts = [0, 0]; st.srvT = 0; st.srvIdx = [0, 0]; st._pt = {}; },
  round(st) {
    for (const p of st.players) { const t = bvTeam(p.seat), front = p.seat >= 2; p.x = BV.NX - bvDir(t) * (front ? 190 : 520); p.y = BV.G; p.vx = 0; p.vy = 0; p.mv = 0; p.act = 0; p.jr = 0; p.hcd = 0; p.arm = 0; }
    this.serve(st);
  },
  humansHere(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; },
  clusters(seats) { // zones de commande en bas de l'écran
    const n = seats.length || 1, w = 1600 / n;
    return seats.map((s, i) => { const x0 = i * w, cw = Math.min(w, 560), cx0 = x0 + (w - cw) / 2; return { seat: s, x: cx0, w: cw, pad: { x: cx0 + 12, y: 730, w: cw * 0.48, h: 150 }, jump: { x: cx0 + cw * 0.66, y: 805, r: 62 }, act: { x: cx0 + cw * 0.88, y: 805, r: 62 } }; });
  },
  serve(st) {
    const t = st.srvT, mates = st.players.filter((p) => bvTeam(p.seat) === t), sv = mates[st.srvIdx[t] % mates.length];
    st.server = sv.seat; st.state = 'serve'; st.sv = 0; st.touch = 0; st.lastT = t; st.lastP = -1; st.why = ''; st.smash = false; st.players.forEach((q) => (q._dig = undefined));
    sv.x = t === 0 ? 110 : 1490; sv.y = BV.G; sv.vx = 0;
    st.ball = { x: sv.x + bvDir(t) * 30, y: BV.G - 230, vx: 0, vy: 0 };
  },
  point(st, team, why) {
    st.pts[team]++; st.state = 'dead'; st.dt = 1.6; st.why = why; fx('whistle'); fx('cheer');
    st.players.forEach((p) => (p.score = st.pts[bvTeam(p.seat)]));
    if (st.srvT !== team) { st.srvT = team; st.srvIdx[team]++; }
    const a = st.pts[team], o = st.pts[1 - team];
    if (a >= 15 && a - o >= 2) {
      st.players.forEach((p) => (p.score = bvTeam(p.seat) === team ? 1 : 0));
      const ws = st.players.filter((p) => bvTeam(p.seat) === team);
      st.over = true; win(st, ws.map((p) => p.seat), ws.map((p) => p.emo + ' ' + p.name).join(' & ') + ' gagnent ' + a + ' à ' + o + ' !', 3, false); fx('big');
    }
  },
  kind(st, p) { // quel coup va partir
    const t = bvTeam(p.seat);
    if (st.state === 'serve') return st.server === p.seat ? 'Service' : '';
    const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
    const nearNet = Math.abs(p.x - BV.NX) < 330;
    if (p.y < BV.G - 40 && nearNet && st.ball.y < BV.NET + 60) return 'Smash';
    if (nt === 1) return 'Réception'; if (nt === 2) return 'Passe'; return 'Attaque';
  },
  hit(st, p) {
    const b = st.ball, t = bvTeam(p.seat), d = bvDir(t), k = this.kind(st, p);
    const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
    if (nt > 3) { this.point(st, 1 - t, '4 touches !'); return; }
    if (nt > 1 && st.lastP === p.seat) { this.point(st, 1 - t, 'Deux touches de suite !'); return; }
    st.touch = nt; st.lastT = t; st.lastP = p.seat; st.crossed = false; p.hcd = 0.35; p.arm = 0.3; st.hitT = st.time; st.smash = false;
    const lv = p.bot || 3, err = [0, 90, 50, 20][lv];
    let smashed = false;
    if (k === 'Smash') {
      for (let tries = 0; tries < 6 && !smashed; tries++) {
        const xt = BV.NX + d * rnd(200, 560) * (1 + tries * 0.15), T = rnd(0.38, 0.5) * (1 + tries * 0.1);
        b.vx = (xt - b.x) / T; b.vy = (BV.G - BV.BR - b.y) / T - 0.5 * BV.GB * T; if (b.vy < 120) b.vy = 120;
        smashed = bvNetOk(b);
      }
      if (smashed) { fx('shot'); fx('cheer'); st.fl = { x: b.x, y: b.y, t: 0.3 }; st.smash = true; }
    }
    if (smashed) {} else if (k === 'Réception') { bvLaunch(b, BV.NX - d * rnd(160, 260) + rnd(-err, err), rnd(200, 260)); fx('knock'); }
    else if (k === 'Passe') { bvLaunch(b, BV.NX - d * rnd(80, 140) + rnd(-err, err) * 0.5, rnd(170, 230)); fx('pop'); }
    else {
      const opp = st.players.filter((q) => bvTeam(q.seat) !== t); let best = BV.NX + d * 400, bd = -1;
      for (let k2 = 0; k2 < 8; k2++) { const xt = BV.NX + d * rnd(220, 680), g = Math.min(...opp.map((q) => Math.abs(q.x - xt))); if (g > bd) { bd = g; best = xt; } }
      bvLob(b, p.bot && p.bot < 3 ? BV.NX + d * rnd(260, 620) : best, rnd(150, 230)); fx('knock');
    }
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    // commandes
    const here = this.humansHere(st);
    for (const ev of raw) {
      const seats = ev.seat >= 0 ? [ev.seat] : here, key = ev.seat + ':' + ev.id;
      if (ev.ty === 'kd' || ev.ty === 'ku') {
        const [kset, a] = String(ev.id).split(':'), hs = here.filter((x) => st.players[x] && !st.players[x].bot);
        const s = ev.seat >= 0 ? ev.seat : hs.length === 1 ? hs[0] : hs[+kset]; const p = st.players[s]; if (!p || p.bot) continue; const dn = ev.ty === 'kd';
        if (a === 'left') p.kl = dn; else if (a === 'right') p.kr = dn; else if (dn && a === 'jump') p.jr = 1; else if (dn && a === 'act') { p.act = 0.24; p.press = 0.15; }
        p.mv = (p.kr ? 1 : 0) - (p.kl ? 1 : 0); continue;
      }
      if (ev.ty === 'd') {
        for (const C of this.clusters(seats)) {
          const p = st.players[C.seat]; if (!p || p.bot) continue;
          if (ev.x >= C.pad.x && ev.x <= C.pad.x + C.pad.w && ev.y >= C.pad.y - 30) { st._pt[key] = { s: C.seat, x0: ev.x }; break; }
          if (dist(ev.x, ev.y, C.jump.x, C.jump.y) < C.jump.r + 25) { p.jr = 1; break; }
          if (dist(ev.x, ev.y, C.act.x, C.act.y) < C.act.r + 25) { p.act = 0.24; p.press = 0.15; break; }
        }
      } else if (ev.ty === 'm') { const q = st._pt[key]; if (q) st.players[q.s].mv = clamp((ev.x - q.x0) / 70, -1, 1); }
      else if (ev.ty === 'u') { const q = st._pt[key]; if (q) { st.players[q.s].mv = 0; delete st._pt[key]; } }
    }
    const b = st.ball;
    // robots
    for (const p of st.players) {
      if (!p.bot) continue;
      const t = bvTeam(p.seat), d = bvDir(t), lv = p.bot;
      p._rt = (p._rt || 0) - dt;
      if (st.state === 'serve') { p.mv = 0; if (st.server === p.seat) { st._sw = (st._sw || 0) + dt; if (st.sv > rnd(1.0, 1.6)) p.act = 0.2; } continue; }
      if (st.state !== 'play') { p.mv = 0; continue; }
      const mine = (b.x - BV.NX) * d < 0 || (b.vx * d < 0 && Math.abs(b.x - BV.NX) < 500);
      const waking = st.lastT !== t && st.time - (st.hitT || 0) < [0, 0.42, 0.3, 0.2][lv];
      let tx = BV.NX - d * (p.seat >= 2 ? 200 : 480);
      if (mine) {
        const [px] = bvPredict(st, BV.G - 150), mates = st.players.filter((q) => bvTeam(q.seat) === t);
        const goer = mates.slice().sort((a, c) => Math.abs(a.x - px) - Math.abs(c.x - px))[0];
        const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
        const mateLast = st.lastT === t && !st.crossed && st.touch > 0;
        const me = mateLast ? st.lastP !== p.seat : goer === p;
        if (me && !waking) tx = px - d * 22 + rnd(-1, 1) * [0, 30, 15, 5][lv]; else if (me) tx = p.x;
        if (st.smash && p._dig === undefined) p._dig = Math.random() < [0, 0.3, 0.45, 0.6][lv];
        // smash : sauter près du filet quand la passe arrive
        if (me && nt === 3 && Math.abs(p.x - BV.NX) < 330 && p.y >= BV.G - 1 && b.vy > -250 && Math.abs(b.x - p.x) < 140 && b.y < BV.NET + 10 && Math.random() < [0, 0.4, 0.75, 0.95][lv]) p.jr = 1;
        const hx = p.x + d * 20, hy = p.y - 150, dd = dist(b.x, b.y, hx, hy);
        if (me && dd < 120 && (b.vy > -100 || p.y < BV.G - 40) && p._rt <= 0 && (!st.smash || p._dig)) { p.act = 0.2; p._rt = [0, 0.5, 0.3, 0.2][lv]; }
      }
      if (!st.smash) p._dig = undefined;
      p.mv = clamp((tx - p.x) / 40, -1, 1) * [0, 0.75, 0.9, 1][lv];
    }
    // joueurs
    for (const p of st.players) {
      const t = bvTeam(p.seat);
      p.hcd = Math.max(0, p.hcd - dt); p.arm = Math.max(0, p.arm - dt); p.act = Math.max(0, p.act - dt); p.press = Math.max(0, (p.press || 0) - dt);
      if (st.state === 'serve' && st.server === p.seat) { p.vx = 0; }
      else p.vx = p.mv * BV.SPD;
      if (p.jr && p.y >= BV.G - 1 && st.state !== 'serve') { p.vy = -BV.JUMP; fx('swish'); }
      p.jr = 0;
      p.vy += BV.GP * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y >= BV.G) { p.y = BV.G; p.vy = 0; }
      p.x = t === 0 ? clamp(p.x, BV.L, BV.NX - 36) : clamp(p.x, BV.NX + 36, BV.R);
    }
    // états
    if (st.state === 'dead') { st.dt -= dt; if (st.dt <= 0 && !st.over && st.phase === 'play') { this.round(st); } return; }
    if (st.state === 'serve') {
      st.sv += dt; const sv = st.players[st.server], t = bvTeam(sv.seat), d = bvDir(t);
      b.x = sv.x + d * 30; b.y = BV.G - 230 - Math.abs(Math.sin(st.sv * 3)) * 30;
      if (sv.act > 0 || st.sv > 6) { sv.act = 0; st.state = 'play'; st.touch = 0; st.lastT = t; st.lastP = sv.seat; st.crossed = false; bvLob(b, BV.NX + d * rnd(330, 600), rnd(120, 190)); fx('knock'); sv.arm = 0.3; }
      return;
    }
    // balle
    if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
    const ox = b.x;
    b.vy += BV.GB * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if ((ox - BV.NX) * (b.x - BV.NX) <= 0 && ox !== b.x) {
      if (b.y + BV.BR > BV.NET) { b.x = ox; b.vx = -b.vx * 0.35; fx('knock'); st.netHit = true; }
      else { st.crossed = true; st.touch = 0; }
    }
    if (b.y + BV.BR >= BV.G) {
      const side = b.x < BV.NX ? 0 : 1, inC = b.x >= BV.L - 10 && b.x <= BV.R + 10;
      if (inC) this.point(st, 1 - side, side === st.lastT && !st.crossed && st.touch ? 'Au sol !' : 'Point !');
      else this.point(st, 1 - st.lastT, 'Dehors !');
      b.y = BV.G - BV.BR; fx('hit'); return;
    }
    // frappes
    for (const p of st.players) {
      if (p.act <= 0 || p.hcd > 0) continue;
      const d = bvDir(bvTeam(p.seat)), hx = p.x + d * 20, hy = p.y - 150 - (p.y < BV.G - 30 ? 20 : 0);
      if (dist(b.x, b.y, hx, hy) < 112 && (b.x - BV.NX) * d <= 30) { p.act = 0; this.hit(st, p); break; }
    }
  },
  draw(c, st) {
    // décor
    const sky = c.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, '#6fc3ff'); sky.addColorStop(1, '#d9f3ff'); c.fillStyle = sky; c.fillRect(0, 0, 1600, 520);
    c.fillStyle = 'rgba(255,240,170,.9)'; c.beginPath(); c.arc(1380, 110, 60, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, r] of [[240, 120, 40], [290, 110, 52], [350, 125, 36], [980, 80, 34], [1030, 72, 44]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    const sea = c.createLinearGradient(0, 470, 0, 560); sea.addColorStop(0, '#1f8fd1'); sea.addColorStop(1, '#5fc6e6'); c.fillStyle = sea; c.fillRect(0, 470, 1600, 90);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = (i * 230 + (st.time || 0) * 20) % 1700 - 50; c.beginPath(); c.moveTo(x, 520); c.quadraticCurveTo(x + 30, 510, x + 60, 520); c.stroke(); }
    const sand = c.createLinearGradient(0, 560, 0, 900); sand.addColorStop(0, '#f7dfa6'); sand.addColorStop(1, '#e4b86d'); c.fillStyle = sand; c.fillRect(0, 556, 1600, 344);
    c.strokeStyle = 'rgba(31,122,196,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(BV.L, BV.G + 6); c.lineTo(BV.R, BV.G + 6); c.stroke();
    // filet
    c.fillStyle = '#5a4a3a'; c.fillRect(BV.NX - 7, BV.NET - 20, 14, BV.G - BV.NET + 26);
    c.strokeStyle = 'rgba(30,30,30,.55)'; c.lineWidth = 2; for (let y = BV.NET; y < BV.NET + 150; y += 14) { c.beginPath(); c.moveTo(BV.NX - 4, y); c.lineTo(BV.NX + 4, y); c.stroke(); }
    c.fillStyle = 'rgba(30,30,30,.25)'; c.fillRect(BV.NX - 5, BV.NET, 10, 150);
    c.fillStyle = '#fff'; c.fillRect(BV.NX - 9, BV.NET - 6, 18, 12);
    if (!st.ball) return;
    const b = st.ball;
    // ombre de la balle
    const sh = clamp(1 - (BV.G - b.y) / 700, 0.25, 1); c.fillStyle = 'rgba(0,0,0,' + 0.25 * sh + ')'; c.beginPath(); c.ellipse(b.x, BV.G + 8, 28 * sh, 8 * sh, 0, 0, TAU); c.fill();
    // joueurs
    for (const p of st.players) this.drawPlayer(c, st, p);
    // balle
    c.save(); c.translate(b.x, b.y); c.rotate((st.time || 0) * (b.vx / 120)); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, BV.BR, 0, TAU); c.fill();
    c.strokeStyle = '#1f7ac4'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, BV.BR * 0.72, 0.2, 2.3); c.stroke(); c.strokeStyle = '#ffc53d'; c.beginPath(); c.arc(0, 0, BV.BR * 0.72, 2.6, 4.6); c.stroke(); c.restore();
    if (st.fl) { c.strokeStyle = 'rgba(255,255,255,' + st.fl.t * 3 + ')'; c.lineWidth = 6; c.beginPath(); c.arc(st.fl.x, st.fl.y, 40 + (0.3 - st.fl.t) * 260, 0, TAU); c.stroke(); }
    // score
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 560, 14, 480, 74, 37); c.fill();
    c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(st.pts[0] + '  –  ' + st.pts[1], 800, 52);
    const teamEmo = (t) => st.players.filter((p) => bvTeam(p.seat) === t).map((p) => (p.bot ? '🤖' : p.emo)).join('');
    c.font = `34px ${FONT}`; c.fillText(teamEmo(0), 640, 52); c.fillText(teamEmo(1), 960, 52);
    if (st.state === 'play' && st.touch) { for (let i = 0; i < 3; i++) { c.fillStyle = i < st.touch ? '#ffd84a' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc((st.lastT === 0 ? 400 : 1200) + (i - 1) * 30, 60, 10, 0, TAU); c.fill(); } }
    if (st.state === 'dead' && st.why && st.phase === 'play') say(c, st.why, -170, 54, '#ffd84a', { box: 'rgba(0,0,0,.5)' });
    // commandes
    this.drawControls(c, st);
  },
  drawPlayer(c, st, p) {
    const t = bvTeam(p.seat), d = bvDir(t), x = p.x, y = p.y, col = SEATS[p.seat];
    const air = y < BV.G - 5, run = Math.abs(p.vx) > 30 ? Math.sin((st.time || 0) * 16) : 0;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, BV.G + 8, 40, 10, 0, 0, TAU); c.fill();
    c.lineCap = 'round'; c.strokeStyle = '#d8a274'; c.lineWidth = 16;
    c.beginPath(); c.moveTo(x - 10, y - 70); c.lineTo(x - 14 + run * 14, y - 4 - (air ? 20 : 0)); c.moveTo(x + 10, y - 70); c.lineTo(x + 14 - run * 14, y - 4 - (air ? 20 : 0)); c.stroke();
    c.fillStyle = col.d; rr(c, x - 24, y - 82, 48, 22, 8); c.fill();
    c.fillStyle = col.c; rr(c, x - 26, y - 140, 52, 64, 16); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.seat + 1, x, y - 108);
    const up = p.arm > 0 || air || (st.state === 'serve' && st.server === p.seat);
    c.strokeStyle = '#d8a274'; c.lineWidth = 13; c.beginPath();
    if (up) { c.moveTo(x - 18, y - 130); c.lineTo(x + d * 6 - 10, y - 200); c.moveTo(x + 18, y - 130); c.lineTo(x + d * 16 + 10, y - 200); }
    else { c.moveTo(x - 20, y - 128); c.lineTo(x + d * 30, y - 96); c.moveTo(x + 20, y - 128); c.lineTo(x + d * 36, y - 102); }
    c.stroke();
    c.fillStyle = '#f0c08e'; c.beginPath(); c.arc(x, y - 166, 28, 0, TAU); c.fill();
    emoji(c, p.bot ? '🤖' : p.emo, x, y - 168, 46, 0);
    if (!p.bot) { c.fillStyle = col.c; c.beginPath(); c.moveTo(x, y - 214); c.lineTo(x - 12, y - 232); c.lineTo(x + 12, y - 232); c.closePath(); c.fill(); }
  },
  drawControls(c, st) {
    const here = this.humansHere(st).filter((s) => st.players[s] && !st.players[s].bot);
    if (!here.length) return;
    c.fillStyle = 'rgba(40,25,10,.25)'; c.fillRect(0, 716, 1600, 184);
    for (const C of this.clusters(here)) {
      const p = st.players[C.seat], col = SEATS[C.seat];
      c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, C.pad.x, C.pad.y, C.pad.w, C.pad.h, 40); c.fill(); c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
      c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.75)';
      c.fillText('◀', C.pad.x + 44, C.pad.y + C.pad.h / 2); c.fillText('▶', C.pad.x + C.pad.w - 44, C.pad.y + C.pad.h / 2);
      const kx = C.pad.x + C.pad.w / 2 + (p.mv || 0) * (C.pad.w / 2 - 60); c.fillStyle = col.c; c.beginPath(); c.arc(kx, C.pad.y + C.pad.h / 2, 46, 0, TAU); c.fill();
      emoji(c, p.emo, kx, C.pad.y + C.pad.h / 2, 46, 0);
      const k = this.kind(st, p);
      for (const [B, lab, ic, on] of [[C.jump, 'Saut', '⬆️', p.y < BV.G - 5], [C.act, k || 'Frappe', '🏐', p.press > 0]]) {
        c.fillStyle = on ? '#fff' : col.c; c.shadowColor = col.c; c.shadowBlur = 16; c.beginPath(); c.arc(B.x, B.y, B.r, 0, TAU); c.fill(); c.shadowBlur = 0;
        c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
        emoji(c, ic, B.x, B.y - 10, 40, 0);
        c.font = `900 ${lab.length > 7 ? 19 : 22}px ${FONT}`; c.fillStyle = '#1a1206'; c.fillText(lab, B.x, B.y + 34);
      }
    }
  },
});
