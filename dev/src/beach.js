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
  id: 'beach', name: 'Beach-volley', icon: '🏐', cat: 'sports', min: 4, max: 4, onlineMax: 4, target: 999, input: 'raw', layout: 'full', orient: 'landscape', fit: 'center', board: [1600, 900], fixedView: true, music: 'sport',
  grad: ['#ffcf6b', '#1f9ad6'],
  tag: '2 contre 2 sur le sable',
  how: 'Vue de côté, en paysage. Stick à gauche pour te déplacer ; à droite, ⬆ pour sauter et 🏐 pour frapper. Pour contrer un smash, saute au filet au bon moment. Le coup s’adapte tout seul : réception, passe, puis smash si tu sautes près du filet. 3 touches par équipe, 15 points avec 2 d’écart. Les robots complètent les équipes.',
  init(st) { st.pts = [0, 0]; st.srvT = 0; st.srvIdx = [0, 0]; st._pt = {}; },
  round(st) {
    for (const p of st.players) { const t = bvTeam(p.seat), front = p.seat >= 2; p.x = BV.NX - bvDir(t) * (front ? 190 : 520); p.y = BV.G; p.vx = 0; p.vy = 0; p.mv = 0; p.act = 0; p.jr = 0; p.hcd = 0; p.arm = 0; }
    this.serve(st);
  },
  humansHere(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; },
  clusters(seats, ox) { // par joueur : stick à gauche de sa zone, boutons à droite (collés aux bords de l'écran)
    ox = ox || 0; const n = seats.length || 1, w = (1600 + 2 * ox) / n;
    return seats.map((s, i) => { const x0 = -ox + i * w; return { seat: s, x: x0, w, stick: { x: x0 + 160, y: 772, r: 108 }, jump: { x: x0 + w - 255, y: 822, r: 58 }, act: { x: x0 + w - 108, y: 752, r: 66 } }; });
  },
  serve(st) {
    const t = st.srvT, mates = st.players.filter((p) => bvTeam(p.seat) === t), sv = mates[st.srvIdx[t] % mates.length];
    st.server = sv.seat; st.state = 'serve'; st.sv = 0; st.touch = 0; st.lastT = t; st.lastP = -1; st.why = ''; st.smash = false; st.blocked = false; st.players.forEach((q) => (q._dig = undefined));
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
    st.touch = nt; st.lastT = t; st.lastP = p.seat; st.crossed = false; st.blocked = false; if (nt === 1) st.players.forEach((q) => (q._bk = undefined)); p.hcd = 0.35; p.arm = 0.3; st.hitT = st.time; st.smash = false;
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
    p.hk = smashed ? 'Smash' : k === 'Smash' ? 'Attaque' : k;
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
        for (const C of this.clusters(seats, ((ev.vw || 1600) - 1600) / 2)) {
          const p = st.players[C.seat]; if (!p || p.bot) continue;
          if (ev.x < C.x || ev.x > C.x + C.w || ev.y < 420) continue;
          if (ev.x < C.x + C.w * 0.45) { st._pt[key] = { s: C.seat, x0: C.stick.x }; p.mv = clamp((ev.x - C.stick.x) / 78, -1, 1); break; }
          const dj = dist(ev.x, ev.y, C.jump.x, C.jump.y), da = dist(ev.x, ev.y, C.act.x, C.act.y);
          if (dj < da) { p.jr = 1; p.jp = 0.15; } else { p.act = 0.24; p.press = 0.15; }
          break;
        }
      } else if (ev.ty === 'm') { const q = st._pt[key]; if (q) st.players[q.s].mv = clamp((ev.x - q.x0) / 78, -1, 1); }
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
      // contre : l'avant monte au filet quand l'adversaire prépare l'attaque, et saute avec l'attaquant
      const front = st.players.filter((q) => bvTeam(q.seat) === t).sort((a2, c2) => Math.abs(a2.x - BV.NX) - Math.abs(c2.x - BV.NX))[0] === p;
      if (front && st.lastT !== t && !st.crossed && st.touch >= 2 && !st.blocked) {
        if (p._bk === undefined) p._bk = Math.random() < [0, 0.12, 0.22, 0.32][lv];
        if (p._bk) {
          const att = st.players.find((q) => bvTeam(q.seat) !== t && q.y < BV.G - 40 && Math.abs(q.x - BV.NX) < 330);
          if (att && p.y >= BV.G - 1 && Math.abs(p.x - BV.NX) < 150 && Math.random() < 0.25) p.jr = 1;
          p.mv = Math.abs(BV.NX - d * 75 - p.x) < 14 ? 0 : clamp((BV.NX - d * 75 - p.x) / 40, -1, 1); continue;
        }
      } else p._bk = undefined;
      if (mine) {
        const [px] = bvPredict(st, BV.G - 150), mates = st.players.filter((q) => bvTeam(q.seat) === t);
        // qui y va : décidé une fois par trajectoire, pas recalculé à chaque image
        const gk = t + ':' + (st.hitT || 0) + ':' + (st.blocked ? 1 : 0);
        if (!st._gw) st._gw = {};
        if (st._gw[t] === undefined || st._gwk !== undefined && st._gwk[t] !== gk) { st._gwk = st._gwk || {}; st._gwk[t] = gk; st._gw[t] = mates.slice().sort((a, c) => Math.abs(a.x - px) - Math.abs(c.x - px))[0].seat; }
        const goer = st.players[st._gw[t]];
        const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
        const mateLast = st.lastT === t && !st.crossed && st.touch > 0;
        const me = mateLast ? st.lastP !== p.seat : goer === p;
        if (p._off === undefined || p._oh !== st.hitT) { p._oh = st.hitT; p._off = rnd(-1, 1) * [0, 30, 15, 5][lv]; }
        if (me && !waking) tx = px - d * 22 + p._off; else if (me) tx = p.x;
        if (st.smash && p._dig === undefined) p._dig = Math.random() < [0, 0.3, 0.45, 0.6][lv];
        // smash : sauter près du filet quand la passe arrive
        if (me && nt === 3 && Math.abs(p.x - BV.NX) < 330 && p.y >= BV.G - 1 && b.vy > -250 && Math.abs(b.x - p.x) < 140 && b.y < BV.NET + 10 && Math.random() < [0, 0.4, 0.75, 0.95][lv]) p.jr = 1;
        const hx = p.x + d * 20, hy = p.y - 150, dd = dist(b.x, b.y, hx, hy);
        if (me && dd < 120 && (b.vy > -100 || p.y < BV.G - 40) && p._rt <= 0 && (!st.smash || p._dig)) { p.act = 0.2; p._rt = [0, 0.5, 0.3, 0.2][lv]; }
      }
      if (!st.smash) p._dig = undefined;

      // cible lissée + hystérésis : pas de piétinement ni d'allers-retours
      p._tx = p._tx === undefined ? tx : p._tx + (tx - p._tx) * Math.min(1, dt * 8);
      const gap = p._tx - p.x, going = Math.abs(p.mv || 0) > 0;
      if (Math.abs(gap) < (going ? 8 : 26) || (going && Math.sign(gap) !== Math.sign(p.mv) && Math.abs(gap) < 40)) p.mv = 0;
      else p.mv = clamp(gap / 40, -1, 1) * [0, 0.75, 0.9, 1][lv];
    }
    // joueurs
    for (const p of st.players) {
      const t = bvTeam(p.seat);
      p.hcd = Math.max(0, p.hcd - dt); p.arm = Math.max(0, p.arm - dt); p.act = Math.max(0, p.act - dt); p.press = Math.max(0, (p.press || 0) - dt);
      if (st.state === 'serve' && st.server === p.seat) { p.vx = 0; }
      else p.vx = Math.abs(p.mv) < 0.15 ? 0 : p.mv * BV.SPD;
      if (p.jr && p.y >= BV.G - 1 && st.state !== 'serve') { p.vy = -BV.JUMP; fx('swish'); }
      p.jr = 0;
      const ox = p.x; p.vy += BV.GP * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y >= BV.G) { p.y = BV.G; p.vy = 0; }
      p.x = t === 0 ? clamp(p.x, BV.L, BV.NX - 36) : clamp(p.x, BV.NX + 36, BV.R);
      const v = dt > 0 ? (p.x - ox) / dt : 0; p.rv = (p.rv || 0) * 0.75 + v * 0.25; if (p.y >= BV.G - 1) p.stp = ((p.stp || 0) + Math.abs(p.x - ox)) % 1000; p.jp = Math.max(0, (p.jp || 0) - dt);
    }
    // états
    if (st.state === 'dead') { st.dt -= dt; if (st.dt <= 0 && !st.over && st.phase === 'play') { this.round(st); } return; }
    if (st.state === 'serve') {
      st.sv += dt; const sv = st.players[st.server], t = bvTeam(sv.seat), d = bvDir(t);
      b.x = sv.x + d * 30; b.y = BV.G - 230 - Math.abs(Math.sin(st.sv * 3)) * 30;
      if (sv.act > 0 || st.sv > 6) { sv.act = 0; st.state = 'play'; st.touch = 0; st.lastT = t; st.lastP = sv.seat; st.crossed = false; bvLob(b, BV.NX + d * rnd(330, 600), rnd(120, 190)); fx('knock'); sv.arm = 0.3; sv.hk = 'Service'; }
      return;
    }
    // balle
    if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
    if (st.blk > 0) st.blk -= dt;
    // contre : un défenseur en l'air au filet, mains à hauteur de la balle
    if (Math.abs(b.x - BV.NX) < 70 && !st.blocked && (st.smash || st.touch >= 3) && !st.crossed) {
      for (const p of st.players) {
        const t = bvTeam(p.seat), d = bvDir(t);
        if (t === st.lastT || p.y > BV.G - 30 || Math.abs(p.x - BV.NX) > 130) continue;
        if (b.vx * d > 0) continue;
        const handTop = p.y - 245, handLow = p.y - 200;
        if (b.y > handTop - BV.BR && b.y < handLow + BV.BR) {
          b.x = BV.NX + d * (BV.BR + 10); b.vx = d * rnd(140, 260); b.vy = rnd(520, 680);
          st.lastT = t; st.lastP = p.seat; st.touch = 0; st.crossed = true; st.smash = false; st.blocked = true; st.blk = 1.1; p.arm = 0.3; p.hk = 'Contre';
          st.players.forEach((q) => { if (bvTeam(q.seat) !== t) q.hcd = 0.38; });
          fx('shot'); fx('cheer'); st.fl = { x: b.x, y: b.y, t: 0.3 }; break;
        }
      }
    }
    const ox = b.x;
    b.vy += BV.GB * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if ((ox - BV.NX) * (b.x - BV.NX) <= 0 && ox !== b.x) {
      if (b.y + BV.BR > BV.NET) { b.x = ox; b.vx = -b.vx * 0.35; fx('knock'); st.netHit = true; }
      else { st.crossed = true; st.touch = 0; }
    }
    if (b.y + BV.BR >= BV.G) {
      const side = b.x < BV.NX ? 0 : 1, inC = b.x >= BV.L - 10 && b.x <= BV.R + 10;
      if (inC) this.point(st, 1 - side, st.blocked && side !== st.lastT ? 'Contre gagnant !' : side === st.lastT && !st.crossed && st.touch ? 'Au sol !' : 'Point !');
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
    const T = st.time || 0;
    const sky = c.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, '#3fa9f5'); sky.addColorStop(0.6, '#8fd3ff'); sky.addColorStop(1, '#e6f7ff'); c.fillStyle = sky; c.fillRect(fitX0(), fitY0(), fitW(), 520 - fitY0());
    const sg = c.createRadialGradient(1380, 110, 20, 1380, 110, 200); sg.addColorStop(0, 'rgba(255,250,200,1)'); sg.addColorStop(0.3, 'rgba(255,240,160,.8)'); sg.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = sg; c.fillRect(1180, 0, 400, 320);
    c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(1380, 110, 52, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.92)'; for (const [x0, y, k] of [[180, 120, 1], [900, 80, 0.8], [560, 170, 0.6]]) { const x = ((x0 + T * 8 * k) % 2500) - 450; c.beginPath(); c.ellipse(x, y, 70 * k, 26 * k, 0, 0, TAU); c.ellipse(x + 50 * k, y - 18 * k, 50 * k, 32 * k, 0, 0, TAU); c.ellipse(x + 105 * k, y, 60 * k, 24 * k, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#5c9e6a'; c.beginPath(); c.ellipse(330, 478, 170, 34, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#4a8a58'; c.beginPath(); c.ellipse(300, 478, 70, 22, 0, Math.PI, TAU); c.fill();
    const sea = c.createLinearGradient(0, 470, 0, 560); sea.addColorStop(0, '#1479c4'); sea.addColorStop(0.6, '#2aa7dc'); sea.addColorStop(1, '#7fdcef'); c.fillStyle = sea; c.fillRect(fitX0(), 474, fitW(), 86);
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 20; i++) { const x = (i * 131 + T * 14) % 2500 - 450, y = 490 + (i % 4) * 16; c.fillRect(x, y, 40 + (i % 3) * 14, 3); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); for (let x = fitX0(); x <= fitX0() + fitW(); x += 20) c.lineTo(x, 556 + Math.sin(x / 60 + T * 2) * 4); c.stroke();
    const sand = c.createLinearGradient(0, 556, 0, 900); sand.addColorStop(0, '#fbe6b0'); sand.addColorStop(1, '#e8bd72'); c.fillStyle = sand; c.fillRect(fitX0(), 558, fitW(), 342 + 2 * (E.FY || 0));
    c.fillStyle = 'rgba(170,120,50,.18)'; for (let i = 0; i < 160; i++) { const x = fitX0() + ((i * 977) % fitW()), y = 570 + ((i * 613) % 330); c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, TAU); c.fill(); }
    // palmiers et parasol en fond
    const palm = (x, h, f) => { c.strokeStyle = '#8a5a2b'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 600); c.quadraticCurveTo(x + f * 50, 600 - h / 2, x + f * 30, 600 - h); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 3; for (let k = 1; k < 8; k++) { const yy = 600 - (h * k) / 8; c.beginPath(); c.moveTo(x + f * 50 * (k / 8) * (1.6 - k / 8) - 8, yy); c.lineTo(x + f * 50 * (k / 8) * (1.6 - k / 8) + 8, yy - 4); c.stroke(); } const tx = x + f * 30, ty = 600 - h; c.fillStyle = '#2f9e4f'; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(T * 1.5 + k) * 0.05; c.save(); c.translate(tx, ty); c.rotate(a); c.beginPath(); c.ellipse(60, 0, 70, 14, 0.25, 0, TAU); c.fill(); c.restore(); } c.fillStyle = '#6b3f1a'; for (const [dx, dy] of [[-8, 10], [8, 12], [0, 20]]) { c.beginPath(); c.arc(tx + dx, ty + dy, 9, 0, TAU); c.fill(); } };
    palm(40, 330, 1); palm(1560, 300, -1);
    c.fillStyle = '#7a5a3a'; c.fillRect(1418, 520, 6, 90); c.fillStyle = '#ff5a5f'; c.beginPath(); c.moveTo(1340, 530); c.quadraticCurveTo(1421, 450, 1502, 530); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1394, 524); c.quadraticCurveTo(1421, 470, 1448, 524); c.closePath(); c.fill();
    c.fillStyle = '#ffd23d'; rr(c, 1360, 600, 120, 22, 8); c.fill(); c.fillStyle = '#ff8a3d'; c.fillRect(1390, 600, 16, 22); c.fillRect(1430, 600, 16, 22);
    c.strokeStyle = 'rgba(31,122,196,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(BV.L, BV.G + 6); c.lineTo(BV.R, BV.G + 6); c.stroke();
    // filet : poteau, maille, bandes blanches
    const nh = 130, nw = 26;
    c.fillStyle = 'rgba(80,50,10,.18)'; c.beginPath(); c.ellipse(BV.NX + 30, BV.G + 8, 60, 8, 0, 0, TAU); c.fill();
    c.fillStyle = '#d9d9e0'; c.fillRect(BV.NX - 7, BV.NET - 24, 14, BV.G - BV.NET + 30); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(BV.NX + 2, BV.NET - 24, 5, BV.G - BV.NET + 30); c.fillStyle = '#555'; c.fillRect(BV.NX - 14, BV.G - 4, 28, 12);
    c.fillStyle = 'rgba(20,20,30,.18)'; c.fillRect(BV.NX - nw / 2, BV.NET, nw, nh);
    c.strokeStyle = 'rgba(25,25,35,.75)'; c.lineWidth = 1.6; c.beginPath();
    for (let yy = BV.NET; yy <= BV.NET + nh; yy += 10) { c.moveTo(BV.NX - nw / 2, yy); c.lineTo(BV.NX + nw / 2, yy); }
    for (let xx = -nw / 2; xx <= nw / 2; xx += 7.3) { c.moveTo(BV.NX + xx, BV.NET); c.lineTo(BV.NX + xx, BV.NET + nh); }
    c.stroke();
    c.fillStyle = '#fff'; c.fillRect(BV.NX - nw / 2 - 2, BV.NET - 7, nw + 4, 10); c.fillRect(BV.NX - nw / 2 - 2, BV.NET + nh - 3, nw + 4, 6);
    c.fillStyle = '#e8413c'; c.fillRect(BV.NX - 3, BV.NET - 62, 6, 55); // antenne
    c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) c.fillRect(BV.NX - 3, BV.NET - 62 + i * 18, 6, 9);
    if (!st.ball) return;
    const b = st.ball;
    // ombre de la balle
    const sh = clamp(1 - (BV.G - b.y) / 700, 0.25, 1); c.fillStyle = 'rgba(0,0,0,' + 0.25 * sh + ')'; c.beginPath(); c.ellipse(b.x, BV.G + 8, 28 * sh, 8 * sh, 0, 0, TAU); c.fill();
    // joueurs
    for (const p of st.players) this.drawPlayer(c, st, p);
    // balle
    const tr = (this._tr = this._tr || []); tr.push([b.x, b.y]); if (tr.length > 7) tr.shift();
    if (Math.hypot(b.vx || 0, b.vy || 0) > 500) tr.forEach(([x, y], k) => { c.fillStyle = `rgba(255,255,255,${(k / tr.length) * 0.35})`; c.beginPath(); c.arc(x, y, BV.BR * (0.5 + (k / tr.length) * 0.5), 0, TAU); c.fill(); });
    { const r = BV.BR * 1.15; c.save(); c.translate(b.x, b.y); c.save(); c.rotate((st.time || 0) * ((b.vx || 0) / 90));
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#fff'; c.fillRect(-r, -r, 2 * r, 2 * r);
      for (const [col, a] of [['#1f6fd1', 0], ['#ffc72c', (2 * Math.PI) / 3], ['#fff', (4 * Math.PI) / 3]]) { c.save(); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.4, -r * 0.4, r * 1.2, -r * 0.1, r * 1.2, r * 0.5); c.lineTo(r * 1.2, r * 1.2); c.bezierCurveTo(r * 0.3, r * 0.9, 0, r * 0.4, 0, 0); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke(); c.restore(); }
      c.restore(); const sh2 = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); sh2.addColorStop(0, 'rgba(255,255,255,.55)'); sh2.addColorStop(0.5, 'rgba(255,255,255,0)'); sh2.addColorStop(1, 'rgba(0,0,40,.3)'); c.fillStyle = sh2; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.5; c.stroke(); c.restore(); }
    if (st.fl) { c.strokeStyle = 'rgba(255,255,255,' + st.fl.t * 3 + ')'; c.lineWidth = 6; c.beginPath(); c.arc(st.fl.x, st.fl.y, 40 + (0.3 - st.fl.t) * 260, 0, TAU); c.stroke(); }
    // score
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 560, 14, 480, 74, 37); c.fill();
    c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(st.pts[0] + '  –  ' + st.pts[1], 800, 52);
    const teamEmo = (t) => st.players.filter((p) => bvTeam(p.seat) === t).map((p) => (p.bot ? '🤖' : p.emo)).join('');
    c.font = `34px ${FONT}`; c.fillText(teamEmo(0), 640, 52); c.fillText(teamEmo(1), 960, 52);
    if (st.state === 'play' && st.touch) { for (let i = 0; i < 3; i++) { c.fillStyle = i < st.touch ? '#ffd84a' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc((st.lastT === 0 ? 400 : 1200) + (i - 1) * 30, 60, 10, 0, TAU); c.fill(); } }
    if (st.blk > 0 && st.state === 'play') say(c, 'CONTRE !', -170, 64, '#fff', { box: 'rgba(0,0,0,.45)' });
    if (st.state === 'dead' && st.why && st.phase === 'play') say(c, st.why, -170, 54, '#ffd84a', { box: 'rgba(0,0,0,.5)' });
    // commandes
    this.drawControls(c, st);
  },
  drawPlayer(c, st, p) {
    const t = bvTeam(p.seat), d = bvDir(t), x = p.x, y = p.y, col = SEATS[p.seat], T = st.time || 0;
    const skin = ['#f1c39c', '#c78b5f', '#e9b78d', '#8e5b3c'][p.seat], skinB = ['#d9a57d', '#a9714a', '#cf9a72', '#734630'][p.seat];
    const hair = ['#3b2616', '#141414', '#e3b24c', '#5b2d12'][p.seat];
    const air = y < BV.G - 5, spd = Math.abs(p.rv || 0), moving = !air && spd > 60, ph = (p.stp || 0) / 26 + p.seat, amp = clamp(spd / 300, 0.35, 1);
    const serving = st.state === 'serve' && st.server === p.seat;
    const ready = !air && !moving && st.state === 'play';
    const k = p.arm > 0 ? p.hk || 'Réception' : '', u = 1 - p.arm / 0.3; // u : avancement du geste 0 → 1
    // ombre (rétrécit en l'air)
    const sh = clamp(1 - (BV.G - y) / 400, 0.4, 1); c.fillStyle = 'rgba(80,50,10,' + 0.28 * sh + ')'; c.beginPath(); c.ellipse(x, BV.G + 8, 42 * sh, 11 * sh, 0, 0, TAU); c.fill();
    // squelette
    const hipY = y - 92 + (ready ? 14 : 0) + (moving ? Math.abs(Math.sin(ph)) * -5 : 0), hipX = x - d * (ready ? 4 : 0);
    const lean = ready ? 12 : moving ? 8 : 0, shX = hipX + d * lean, shY = hipY - 70 + (ready ? 4 : 0);
    const headX = shX + d * 4, headY = shY - 30;
    let fB, fF; // pieds arrière / avant
    if (air) { fB = [hipX - d * 22, hipY + 70]; fF = [hipX + d * 14, hipY + 78]; }
    else if (moving) { const sw = Math.sin(ph) * 30 * amp; fB = [x - sw, y - Math.max(0, -Math.cos(ph)) * 14 * amp]; fF = [x + sw, y - Math.max(0, Math.cos(ph)) * 14 * amp]; }
    else { fB = [x - d * 20, y]; fF = [x + d * 22, y]; }
    // mains selon le geste
    let hB, hF;
    const fwd = (r, ang) => [shX + Math.cos(ang) * r * d, shY + Math.sin(ang) * r];
    if (serving) { hF = [st.ball.x - d * 4, st.ball.y + 26]; hB = fwd(60, -2.4); }
    else if (k === 'Smash' || k === 'Attaque' || k === 'Service') { const ang = -2.2 + u * 2.7; hF = fwd(74, ang); hB = fwd(60, -0.6); }
    else if (k === 'Contre') { hF = [shX + d * 26, shY - 74]; hB = [shX + d * 14, shY - 76]; }
    else if (k === 'Passe') { hF = [headX + d * 22, headY - 52 + u * 6]; hB = [headX + d * 8, headY - 54 + u * 6]; }
    else if (k === 'Réception') { hF = fwd(70, 0.55 - u * 0.5); hB = fwd(68, 0.6 - u * 0.5); }
    else if (air && Math.abs(x - BV.NX) < 150) { hF = [shX + d * 22, shY - 74]; hB = [shX + d * 10, shY - 76]; }
    else if (air) { hF = fwd(70, -1.6); hB = fwd(70, -1.9); }
    else if (moving) { const sw = Math.sin(ph) * amp; hF = fwd(58, 1.2 - sw * 0.9); hB = fwd(58, 1.2 + sw * 0.9); }
    else if (ready) { hF = fwd(62, 0.95); hB = fwd(60, 1.0); }
    else { hF = fwd(62, 1.35); hB = fwd(62, 1.5); }
    // membre à deux segments
    const limb = (ax, ay, bx, by, l1, l2, bend, w, colr) => {
      let dx = bx - ax, dy = by - ay, D = Math.hypot(dx, dy) || 1; const L = l1 + l2 - 0.5;
      if (D > L) { bx = ax + dx / D * L; by = ay + dy / D * L; dx = bx - ax; dy = by - ay; D = L; }
      const aa = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
      const kx = ax + dx / D * aa - dy / D * h * bend, ky = ay + dy / D * aa + dx / D * h * bend;
      c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = w + 5; c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.lineTo(bx, by); c.stroke();
      c.strokeStyle = colr; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.lineTo(bx, by); c.stroke();
      return [bx, by];
    };
    const foot = (fx_, fy, colr) => { c.fillStyle = colr; c.beginPath(); c.ellipse(fx_ + d * 8, fy - 5, 15, 7, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = 2.5; c.stroke(); };
    const hand = (hx, hy, colr) => { c.fillStyle = colr; c.beginPath(); c.arc(hx, hy, 9, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = 2.5; c.stroke(); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    // côté arrière (plus sombre)
    let e = limb(shX - d * 6, shY + 6, hB[0], hB[1], 36, 36, d, 12, skinB); hand(e[0], e[1], skinB);
    e = limb(hipX - d * 6, hipY, fB[0], fB[1], 48, 48, -d, 17, skinB); foot(e[0], e[1], skinB);
    // short
    c.fillStyle = col.d; c.beginPath(); c.moveTo(hipX - 20, hipY - 14); c.lineTo(hipX + 20, hipY - 14); c.lineTo(hipX + 24, hipY + 24); c.lineTo(hipX - 24, hipY + 24); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(hipX - 22, hipY + 8, 44, 4);
    // jambe avant
    e = limb(hipX + d * 6, hipY, fF[0], fF[1], 48, 48, -d, 18, skin); foot(e[0], e[1], skin);
    // débardeur
    c.fillStyle = col.c; c.beginPath();
    c.moveTo(shX - 19, shY - 2); c.quadraticCurveTo(shX, shY + 8, shX + 19, shY - 2);
    c.lineTo(hipX + 19, hipY - 10); c.quadraticCurveTo(hipX, hipY - 4, hipX - 19, hipY - 10); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(shX - 4 - d * 8, shY + 6, 6, hipY - shY - 18);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.seat + 1, (shX + hipX) / 2 - d * 7, (shY + hipY) / 2 - 2);
    // cou et tête
    c.strokeStyle = skin; c.lineWidth = 12; c.beginPath(); c.moveTo(shX, shY); c.lineTo(headX, headY + 14); c.stroke();
    const HR = 27, hy2 = headY - 6;
    if (p.seat === 2) { c.fillStyle = hair; c.beginPath(); c.ellipse(headX - d * 14, hy2 + 22, 16, 30, d * 0.3, 0, TAU); c.fill(); } // cheveux longs
    if (p.seat === 0) { c.fillStyle = hair; c.beginPath(); c.ellipse(headX - d * 30, hy2 + 2 + Math.sin(T * 10) * 3, 9, 20, -d * 0.9, 0, TAU); c.fill(); } // queue de cheval
    c.fillStyle = skin; c.beginPath(); c.arc(headX, hy2, HR, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(headX + d * HR * 0.85, hy2 + 5, 7, 0, TAU); c.fillStyle = skin; c.fill(); // nez
    c.fillStyle = skinB; c.beginPath(); c.arc(headX - d * 8, hy2 + 4, 7, 0, TAU); c.fill(); // oreille
    c.fillStyle = hair;
    if (p.seat === 1) { c.beginPath(); c.arc(headX - d * 2, hy2 - 6, HR - 2, Math.PI, TAU); c.fill(); for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(headX - 22 + k * 11, hy2 - 22); c.lineTo(headX - 17 + k * 11, hy2 - 38); c.lineTo(headX - 12 + k * 11, hy2 - 22); c.fill(); } } // court en pics
    else if (p.seat === 3) { c.beginPath(); c.arc(headX - d * 4, hy2 - 10, HR + 6, Math.PI * 0.9, Math.PI * 2.1); c.fill(); c.beginPath(); c.arc(headX - d * 20, hy2 - 2, 16, 0, TAU); c.fill(); } // afro
    else { c.beginPath(); c.arc(headX - d * 3, hy2 - 4, HR, d > 0 ? Math.PI * 0.95 : -Math.PI * 0.05, d > 0 ? Math.PI * 2.05 : Math.PI * 1.05, d < 0); c.fill(); }
    // bandeau aux couleurs du joueur
    c.fillStyle = col.c; c.save(); c.beginPath(); c.arc(headX, hy2, HR + 1, 0, TAU); c.clip(); c.fillRect(headX - HR - 2, hy2 - 14, HR * 2 + 4, 8); c.restore();
    // yeux, sourcil, bouche
    const ex = headX + d * 13, ey = hy2 - 1, blink = Math.sin(T * 1.3 + p.seat * 2) > 0.97;
    if (p.seat % 2) { c.fillStyle = '#18202a'; rr(c, ex - 11, ey - 6, 22, 12, 5); c.fill(); c.fillStyle = 'rgba(120,200,255,.6)'; c.fillRect(ex - 7, ey - 4, 6, 3); c.strokeStyle = '#18202a'; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - d * 10, ey - 2); c.lineTo(headX - d * 10, ey - 4); c.stroke(); }
    else if (blink) { c.strokeStyle = '#1a1a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 6, ey); c.lineTo(ex + 6, ey); c.stroke(); }
    else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 7, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(ex + d * 2.5, ey + 1, 4, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + d * 3.5, ey - 1, 1.4, 0, TAU); c.fill(); c.strokeStyle = hair; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 7, ey - 12); c.lineTo(ex + 7, ey - 13); c.stroke(); }
    c.fillStyle = 'rgba(255,110,110,.35)'; c.beginPath(); c.arc(headX + d * 8, hy2 + 10, 6, 0, TAU); c.fill();
    const big = p.arm > 0 || air; c.strokeStyle = '#7a2e1a'; c.lineWidth = 3; c.beginPath(); if (big) { c.fillStyle = '#7a2e1a'; c.ellipse(headX + d * 16, hy2 + 14, 4, 5, 0, 0, TAU); c.fill(); } else { c.arc(headX + d * 15, hy2 + 10, 6, 0.3, 1.9); c.stroke(); }
    // bras avant
    e = limb(shX + d * 6, shY + 6, hF[0], hF[1], 37, 37, d, 13, skin); hand(e[0], e[1], skin);
    // repère : avatar dans une bulle au-dessus de la tête
    const by = headY - 78;
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(headX, by, 21, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(headX - 7, by + 18); c.lineTo(headX + 7, by + 18); c.lineTo(headX, by + 28); c.closePath(); c.fill();
    emoji(c, p.bot ? '🤖' : p.emo, headX, by + 1, 28, 0);
  },
  drawControls(c, st) {
    const here = this.humansHere(st).filter((s) => st.players[s] && !st.players[s].bot);
    if (!here.length) return;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const C of this.clusters(here, E.FX || 0)) {
      const p = st.players[C.seat], col = SEATS[C.seat], S = C.stick;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.arc(S.x, S.y, S.r, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
      c.font = `900 30px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('◀', S.x - S.r + 24, S.y); c.fillText('▶', S.x + S.r - 24, S.y);
      const kx = S.x + (p.mv || 0) * (S.r - 30); c.fillStyle = col.c; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.beginPath(); c.arc(kx, S.y, 42, 0, TAU); c.fill(); c.shadowBlur = 0;
      emoji(c, p.emo, kx, S.y, 40, 0);
      const k = this.kind(st, p), blockable = p.y >= BV.G - 1 && Math.abs(p.x - BV.NX) < 150 && st.state === 'play' && st.lastT !== bvTeam(p.seat);
      for (const [B, lab, ic, on] of [[C.jump, blockable ? 'Contre' : 'Saut', blockable ? '✋' : '⬆️', p.y < BV.G - 5 || p.jp > 0], [C.act, k || 'Frappe', '🏐', p.press > 0]]) {
        c.globalAlpha = 0.9; c.fillStyle = on ? '#fff' : col.c; c.shadowColor = col.c; c.shadowBlur = 14; c.beginPath(); c.arc(B.x, B.y, B.r, 0, TAU); c.fill(); c.shadowBlur = 0; c.globalAlpha = 1;
        c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
        emoji(c, ic, B.x, B.y - 11, B.r * 0.58, 0);
        c.font = `900 ${lab.length > 7 ? 18 : 21}px ${FONT}`; c.fillStyle = '#1a1206'; c.fillText(lab, B.x, B.y + B.r * 0.5);
      }
    }
  },
});
