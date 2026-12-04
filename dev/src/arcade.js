'use strict';
/* ===== Arcade : Duel de canons, Tanks, Gravity run, Flappy ===== */
const lastAlive = (st, alive, label) => {
  const al = st.players.filter(alive);
  if (st.players.length > 1 && al.length <= 1) { if (al.length) win(st, [al[0].seat], pname(st, al[0].seat) + ' ' + label, 2.4); else win(st, [], 'Personne ne s’en sort !', 2.2); return true; }
  return false;
};

/* ---------- DUEL DE CANONS ---------- */
const CN_X = [200, 1400], CN_G = 900;
defGame({
  id: 'canons', name: 'Duel de canons', icon: '💣', cat: 'physique', min: 2, max: 2, target: 2, input: 'flick', fixedView: true, sling: true, orient: 'landscape', board: [1600, 900], layout: 'full',
  grad: ['#4b6cb7', '#182848'],
  tag: 'Vise par-dessus la colline',
  how: 'Chacun son tour. Pose le doigt, tire vers l’arrière comme une fronde (la ligne montre l’angle et la force), puis lâche : le boulet part en cloche. Attention au vent 🌬️ ! Chaque explosion creuse le terrain. Touche le canon adverse 3 fois pour gagner la manche.',
  round(st) {
    const h = []; const a = rnd(0, TAU), b = rnd(0, TAU);
    for (let i = 0; i <= 80; i++) { const x = i * 20; h.push(clamp(650 - Math.sin(x / 1600 * Math.PI) * rnd(250, 260) - Math.sin(x / 210 + a) * 40 - Math.sin(x / 90 + b) * 15, 260, 820)); }
    for (const cx of CN_X) for (let i = Math.round(cx / 20) - 3; i <= Math.round(cx / 20) + 3; i++) h[i] = h[Math.round(cx / 20)];
    st.h = h; st.hp = [3, 3]; st.turn = st.round % 2; st.shot = null; st.boom = null; st.wind = rnd(-1, 1); st._bt = rnd(1.2, 2); st.fb = null;
  },
  H(st, x) { const i = clamp(x / 20, 0, 79.999), k = Math.floor(i), f = i - k; return lerp(st.h[k], st.h[k + 1], f); },
  flickSeat(st) { return turnSeat(st); },
  fire(st, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.3) * 1250, x = CN_X[st.turn], y = this.H(st, x) - 40; st.shot = { x, y, vx: ax / L * pw, vy: ay / L * pw, t: 0 }; fx('boom'); },
  sim(st, s, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.3) * 1250; let x = CN_X[s], y = this.H(st, x) - 40, vx = ax / L * pw, vy = ay / L * pw; for (let t = 0; t < 8; t += 1 / 60) { vx += st.wind * 140 / 60; vy += CN_G / 60; x += vx / 60; y += vy / 60; if (x < 0 || x > 1600) return 9999; if (y >= this.H(st, x)) return Math.abs(x - CN_X[1 - s]); } return 9999; },
  explode(st, x, y) {
    for (let i = 0; i <= 80; i++) { const d = Math.abs(i * 20 - x); if (d < 70) st.h[i] = Math.min(860, Math.max(st.h[i], y + Math.sqrt(70 * 70 - d * d) * 0.6)); }
    st.boom = { x, y, t: 0.5 }; fx('boom');
    for (let s = 0; s < 2; s++) { const cx = CN_X[s], cy = this.H(st, cx) - 20; if (dist(x, y, cx, cy) < 75) { st.hp[s]--; st.fb = { lab: (s === st.turn ? 'Aïe, ' : 'Touché ! ') + st.players[s].name + ' : ' + st.hp[s] + ' ❤️', t: 1.6 }; fx('hit'); } }
    const dead = st.hp.findIndex((v) => v <= 0);
    if (dead >= 0) { const w = st.players[1 - dead]; win(st, [w.seat], pname(st, w.seat) + ' détruit le canon adverse !', 2.6); return; }
    st.turn = 1 - st.turn; st.wind = clamp(st.wind + rnd(-0.6, 0.6), -1, 1); st._bt = rnd(1, 1.6);
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.h || st.phase !== 'play') return;
    if (st.boom) { st.boom.t -= dt; if (st.boom.t <= 0) st.boom = null; }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.shot) {
      const s = st.shot; for (let k = 0; k < 3; k++) { const h = dt / 3; s.vx += st.wind * 140 * h; s.vy += CN_G * h; s.x += s.vx * h; s.y += s.vy * h; if (s.x < -50 || s.x > 1650 || s.y > 950) { st.shot = null; st.turn = 1 - st.turn; st._bt = rnd(1, 1.6); st.fb = { lab: 'Hors du terrain !', t: 1.2 }; return; } if (s.y >= this.H(st, s.x)) { st.shot = null; this.explode(st, s.x, s.y); return; } }
      return;
    }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      let best = null, bd = 1e9, dir = st.turn ? -1 : 1;
      for (let i = 0; i < 160; i++) { const a = rnd(0.25, 1.35), L = rnd(150, 540), ax = Math.cos(a) * L * dir, ay = -Math.sin(a) * L, d = this.sim(st, st.turn, ax, ay); if (d < bd) { bd = d; best = [ax, ay]; } }
      const er = [0, 0.14, 0.06, 0.025][p.bot]; this.fire(st, best[0] * (1 + rnd(-er, er)), best[1] * (1 + rnd(-er, er))); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.fire(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#5b86e5'); g.addColorStop(1, '#bfe3ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    if (!st.h) return;
    c.fillStyle = '#4f8a3a'; c.beginPath(); c.moveTo(0, 900); st.h.forEach((y, i) => c.lineTo(i * 20, y)); c.lineTo(1600, 900); c.closePath(); c.fill();
    c.strokeStyle = '#3a6a2a'; c.lineWidth = 8; c.beginPath(); st.h.forEach((y, i) => (i ? c.lineTo(i * 20, y) : c.moveTo(0, y))); c.stroke();
    const d = myDrag(st);
    for (let s = 0; s < 2; s++) {
      const x = CN_X[s], y = this.H(st, x), col = SEATS[st.players[s].seat], dir = s ? -1 : 1;
      let ang = -0.6; if (d && st.turn === s && !st.shot) ang = Math.atan2(d.sy - d.y, (d.sx - d.x) * dir);
      c.save(); c.translate(x, y - 34); c.scale(dir, 1); c.rotate(ang); c.fillStyle = '#333'; rr(c, 0, -12, 80, 24, 8); c.fill(); c.restore();
      c.fillStyle = col.c; c.beginPath(); c.arc(x, y - 30, 34, Math.PI, 0); c.fill(); c.fillStyle = '#5a3a1a'; c.beginPath(); c.arc(x - 22, y - 8, 14, 0, TAU); c.arc(x + 22, y - 8, 14, 0, TAU); c.fill();
      emoji(c, st.players[s].bot ? '🤖' : st.players[s].emo, x, y - 110, 40, 0);
      c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('❤️'.repeat(Math.max(0, st.hp[s])), x, y - 150);
    }
    if (d && !st.shot && st.players[st.turn] && !st.players[st.turn].bot) { const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.3), x = CN_X[st.turn], y = this.H(st, x) - 40; c.strokeStyle = 'rgba(255,255,255,.85)'; c.setLineDash([10, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ax / L * pw * 220, y + ay / L * pw * 220); c.stroke(); c.setLineDash([]); }
    if (st.shot) { c.fillStyle = '#111'; c.beginPath(); c.arc(st.shot.x, st.shot.y, 13, 0, TAU); c.fill(); }
    if (st.boom) { const k = 1 - st.boom.t / 0.5; c.fillStyle = `rgba(255,${160 - k * 120},40,${1 - k})`; c.beginPath(); c.arc(st.boom.x, st.boom.y, 30 + k * 70, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 680, 20, 240, 60, 30); c.fill(); emoji(c, '🌬️', 720, 50, 34, 0); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(830, 50); c.lineTo(830 + st.wind * 70, 50); c.stroke();
    const p = st.players[st.turn]; say(c, (p.bot ? '🤖 ' : p.emo + ' ') + p.name + (p.bot ? ' vise…' : ' : tire en arrière et lâche'), -340, 28, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, -230, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- TANKS ---------- */
const TK_WALLS = [[240, 240, 160, 40], [600, 240, 160, 40], [240, 720, 160, 40], [600, 720, 160, 40], [480, 400, 40, 200], [140, 470, 120, 40], [740, 470, 120, 40]];
defGame({
  id: 'tanks', name: 'Tanks', icon: '🪖', cat: 'physique', min: 2, max: 4, target: 3,
  grad: ['#5a7d3a', '#2a3d1a'],
  tag: 'Un seul bouton : avance, tourne, tire',
  how: 'Ton tank tourne sur lui-même tant que tu ne touches à rien. Garde ton bouton appuyé pour avancer tout droit, et LÂCHE pour tirer. Les obus rebondissent sur les murs (attention aux tiens !). Le dernier tank debout gagne la manche.',
  init(st) { st.H = stretchH(); const k = (st.H || 1000) / 1000; st.walls = TK_WALLS.map(([x, y, w, h]) => [x, Math.round(y * k), w, Math.round(h * k)]); },
  round(st) {
    st.t = 0; st.sh = [];
    st.players.forEach((p) => { const [x, y] = anchorH(st, p.seat, 0.12); p.x = x; p.y = y; p.a = Math.atan2((st.H || 1000) / 2 - y, 500 - x); p.alive = 1; p.dir = 1; p.cd = 0; p.was = 0; p._bt = rnd(0.5, 1.2); });
  },
  wallHit(x, y, r) { const st = E.st || {}, H = st.H || 1000; if (x < r + 20 || x > 980 - r || y < r + 20 || y > H - 20 - r) return true; return (st.walls || TK_WALLS).some(([wx, wy, w, h]) => x > wx - r && x < wx + w + r && y > wy - r && y < wy + h + r); },
  fire(st, p) { if (p.cd > 0 || st.sh.filter((b) => b.s === p.seat).length >= 3) return; st.sh.push({ x: p.x + Math.cos(p.a) * 46, y: p.y + Math.sin(p.a) * 46, vx: Math.cos(p.a) * 560, vy: Math.sin(p.a) * 560, s: p.seat, life: 3.5 }); p.cd = 0.45; fx('shot'); },
  update(st, dt, pr, held) {
    if (st.t === undefined || st.phase !== 'play') return;
    st.t += dt;
    for (const p of st.players) {
      if (!p.alive) continue; p.cd = Math.max(0, p.cd - dt);
      let h = held[p.seat];
      if (p.bot) {
        p._bt -= dt;
        const foes = st.players.filter((q) => q.alive && q !== p), tgt = foes.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
        const aim = tgt ? Math.abs(angDiff(Math.atan2(tgt.y - p.y, tgt.x - p.x), p.a)) : 9;
        if (p._mode === 'drive') { h = 1; if (p._bt <= 0 || this.wallHit(p.x + Math.cos(p.a) * 60, p.y + Math.sin(p.a) * 60, 30)) { p._mode = ''; h = 0; } }
        else if (p._mode === 'shoot') { h = 1; if (p._bt <= 0) { p._mode = ''; h = 0; } }
        else if (aim < [0, 0.35, 0.22, 0.12][p.bot] && p.cd <= 0) { p._mode = 'shoot'; p._bt = 0.05; h = 1; }
        else if (p._bt <= 0) { p._mode = 'drive'; p._bt = rnd(0.3, 0.8); h = 1; }
        p.held = h;
      }
      if (h) { const nx = p.x + Math.cos(p.a) * 200 * dt, ny = p.y + Math.sin(p.a) * 200 * dt; if (!this.wallHit(nx, ny, 32)) { p.x = nx; p.y = ny; } }
      else p.a += p.dir * 2.4 * dt;
      if (p.was && !h) { this.fire(st, p); p.dir = -p.dir; }
      p.was = h ? 1 : 0;
    }
    for (const b of st.sh) {
      b.life -= dt; const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      if (this.wallHit(nx, b.y, 8)) { b.vx = -b.vx; fx('tick'); } else b.x = nx;
      if (this.wallHit(b.x, ny, 8)) { b.vy = -b.vy; fx('tick'); } else b.y = ny;
      for (const p of st.players) if (p.alive && dist(b.x, b.y, p.x, p.y) < 34 && !(b.s === p.seat && b.life > 3.3)) { p.alive = 0; b.life = 0; fx('boom'); }
    }
    st.sh = st.sh.filter((b) => b.life > 0);
    lastAlive(st, (p) => p.alive, 'est le dernier tank debout !');
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#b8a47a'; c.fillRect(0, 0, 1000, H); c.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < Math.max(1000, H); i += 50) { c.fillRect(i, 0, 2, H); c.fillRect(0, i, 1000, 2); }
    c.strokeStyle = '#5a4a2a'; c.lineWidth = 20; c.strokeRect(10, 10, 980, H - 20);
    c.fillStyle = '#6b5a3a'; for (const [x, y, w, h] of st.walls || TK_WALLS) { rr(c, x, y, w, h, 8); c.fill(); }
    if (st.t === undefined) return;
    for (const p of st.players) {
      if (!p.alive) { emoji(c, '💥', p.x, p.y, 70, 0); continue; }
      const col = SEATS[p.seat]; c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      c.fillStyle = '#333'; c.fillRect(-30, -30, 60, 12); c.fillRect(-30, 18, 60, 12);
      c.fillStyle = col.c; rr(c, -26, -22, 52, 44, 10); c.fill(); c.fillStyle = col.d; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillRect(0, -5, 44, 10);
      c.restore();
    }
    for (const b of st.sh) { c.fillStyle = SEATS[b.s].d; c.beginPath(); c.arc(b.x, b.y, 8, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 3, 0, TAU); c.fill(); }
  },
});

/* ---------- GRAVITY RUN ---------- */
const GR_FLOOR = 760, GR_CEIL = 140;
defGame({
  id: 'gravity', name: 'Gravity run', icon: '🔄', cat: 'modernes', min: 1, max: 4, target: 3, orient: 'landscape', board: [1600, 900],
  grad: ['#00c9ff', '#6a3093'],
  tag: 'Inverse la gravité au bon moment',
  how: 'Ton coureur avance tout seul. Appuie pour inverser la gravité : il tombe vers le plafond, puis vers le sol au prochain appui. Il faut toujours atterrir sur une plateforme ! Celui qui tombe dans le vide est éliminé ; ça accélère petit à petit. Le dernier en course gagne.',
  round(st) {
    st.cam = 0; st.v = 380; st.floor = [[-400, 900]]; st.ceil = [[-400, 600]]; st.gen = 900;
    this.extend(st);
    st.players.forEach((p, i) => { p.x = 360 - i * 50; p.y = GR_FLOOR - 26; p.vy = 0; p.g = 1; p.alive = 1; p.dist = 0; p._r = rnd(0, 1); });
  },
  extend(st) {
    while (st.gen < st.cam + 2400) {
      const gap = rnd(150, 230) + Math.min(80, st.cam / 400), len = rnd(320, 700), lane = Math.random() < 0.5 ? 'floor' : 'ceil';
      const L = st[lane], other = lane === 'floor' ? 'ceil' : 'floor', O = st[other];
      // on laisse un trou sur une voie pendant que l'autre continue : il y a toujours un chemin
      const x0 = st.gen; O.push([x0 - 40, x0 + gap + len * 0.6]); L.push([x0 + gap, x0 + gap + len]); st.gen = x0 + gap + len * 0.6;
    }
    st.floor = st.floor.filter((s) => s[1] > st.cam - 300); st.ceil = st.ceil.filter((s) => s[1] > st.cam - 300);
  },
  on(segs, x) { return segs.some(([a, b]) => x >= a - 14 && x <= b + 14); },
  update(st, dt, pr) {
    if (st.cam === undefined || st.phase !== 'play') return;
    st.v += dt * 16; st.cam += st.v * dt; this.extend(st);
    for (const p of st.players) {
      if (!p.alive) continue;
      const wx = st.cam + p.x, ground = p.g > 0 ? p.y >= GR_FLOOR - 26 - 0.5 && this.on(st.floor, wx) : p.y <= GR_CEIL + 26 + 0.5 && this.on(st.ceil, wx);
      let flip = pr.includes(p.seat);
      if (p.bot && ground) { // regarde devant : si sa voie s'arrête bientôt, il change
        const ahead = wx + st.v * [0, 0.12, 0.22, 0.32][p.bot] + 40, mine = p.g > 0 ? st.floor : st.ceil, oth = p.g > 0 ? st.ceil : st.floor;
        if (!this.on(mine, ahead) && this.on(oth, ahead + 60) && Math.random() < [0, 0.5, 0.75, 0.9][p.bot]) flip = true;
      }
      if (flip && ground) { p.g = -p.g; fx('flip'); }
      p.vy += p.g * 2600 * dt; p.y += p.vy * dt;
      if (p.g > 0 && p.y >= GR_FLOOR - 26 && p.y - p.vy * dt <= GR_FLOOR - 26 + 2 && this.on(st.floor, wx)) { p.y = GR_FLOOR - 26; p.vy = 0; }
      if (p.g < 0 && p.y <= GR_CEIL + 26 && p.y - p.vy * dt >= GR_CEIL + 26 - 2 && this.on(st.ceil, wx)) { p.y = GR_CEIL + 26; p.vy = 0; }
      if (p.y > 980 || p.y < -80) { p.alive = 0; fx('fall'); }
      if (p.alive) p.dist = Math.floor(st.cam / 10);
    }
    if (st.players.length === 1) { if (!st.players[0].alive) { st.over = true; win(st, [], st.players[0].dist + ' m parcourus !', 2.4); } return; }
    lastAlive(st, (p) => p.alive, 'court le plus loin !');
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#1a0b3a'); g.addColorStop(1, '#0b2a4a'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    if (st.cam === undefined) return;
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 60; i++) { const x = ((i * 397 - st.cam * 0.2) % 1700 + 1700) % 1700 - 50; c.fillRect(x, (i * 131) % 900, 2, 2); }
    for (const [segs, y] of [[st.floor, GR_FLOOR], [st.ceil, GR_CEIL - 40]]) for (const [a, b] of segs) { const x = a - st.cam; c.fillStyle = '#00c9ff'; c.fillRect(x, y, b - a, 40); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y === GR_FLOOR ? y : y + 34, b - a, 6); }
    for (const p of st.players) {
      if (!p.alive) continue; const col = SEATS[p.seat], run = Math.sin(st.cam / 18 + p.seat) * 10;
      c.save(); c.translate(p.x, p.y); c.scale(1, p.g); c.fillStyle = col.c; rr(c, -18, -26, 36, 40, 10); c.fill();
      c.strokeStyle = col.d; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 12); c.lineTo(-6 + run, 26); c.moveTo(6, 12); c.lineTo(6 - run, 26); c.stroke();
      c.restore(); emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y - 4 * p.g, 28, 0);
    }
    say(c, Math.floor(st.cam / 10) + ' m', -400, 34, '#fff', { box: 'rgba(0,0,0,.3)' });
  },
});

/* ---------- FLAPPY ---------- */
defGame({
  id: 'flappy', name: 'Flappy', icon: '🐤', cat: 'modernes', min: 1, max: 4, target: 3, orient: 'landscape', board: [1600, 900],
  grad: ['#f9d423', '#ff4e50'],
  tag: 'Passe entre les tuyaux',
  how: 'Chaque appui sur ton bouton fait battre des ailes ton oiseau. Passe entre les tuyaux sans les toucher, ni le sol ni le plafond ! Tous les oiseaux volent en même temps : le dernier en l’air gagne. Seul, fais le meilleur score.',
  round(st) { st.cam = 0; st.pipes = []; st.next = 950; while (st.next < 1800) { st.pipes.push({ x: st.next, gy: rnd(260, 640), gap: 290 }); st.next += rnd(380, 480); } // parcours visible dès le départ
    st.players.forEach((p, i) => { p.x = 420 - i * 45; p.y = 400 + i * 20; p.vy = 0; p.alive = 1; p.sc = 0; p._t = rnd(0, 0.3); }); st.go = 1.2; },
  update(st, dt, pr) {
    if (st.cam === undefined || st.phase !== 'play') return;
    if (st.go > 0) { st.go -= dt; for (const p of st.players) if (pr.includes(p.seat)) st.go = 0; if (st.go > 0) return; }
    const v = 300 + st.cam * 0.01; st.cam += v * dt;
    while (st.next < st.cam + 1800) { const gap = Math.max(210, 290 - st.cam / 200); st.pipes.push({ x: st.next, gy: rnd(200, 700), gap }); st.next += rnd(380, 480); }
    st.pipes = st.pipes.filter((q) => q.x - st.cam > -200);
    for (const p of st.players) {
      if (!p.alive) continue;
      let flap = pr.includes(p.seat);
      if (p.bot) { const nx = st.pipes.find((q) => q.x - st.cam + 60 > p.x), target = nx ? nx.gy + 30 : 450, err = [0, 70, 35, 12][p.bot]; p._t -= dt; if (p._t <= 0 && p.y > target + rnd(-err, err) && p.vy > -100) { flap = true; p._t = 0.18; } }
      if (flap) { p.vy = -560; fx('flap'); }
      p.vy += 1700 * dt; p.y += p.vy * dt;
      const wx = st.cam + p.x;
      if (p.y < 20 || p.y > 860) { p.alive = 0; fx('fall'); continue; }
      for (const q of st.pipes) { if (Math.abs(wx - q.x) < 60 + 24 && (p.y < q.gy - q.gap / 2 + 24 || p.y > q.gy + q.gap / 2 - 24)) { p.alive = 0; fx('boom'); break; } if (!q['p' + p.seat] && wx > q.x + 60) { q['p' + p.seat] = 1; p.sc++; } }
    }
    if (st.players.length === 1) { if (!st.players[0].alive) { st.over = true; win(st, [], st.players[0].sc + ' tuyaux passés !', 2.4); } return; }
    lastAlive(st, (p) => p.alive, 'vole le plus longtemps !');
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#7fd6ff'); g.addColorStop(1, '#d8f4ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    if (st.cam === undefined) return;
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { const x = ((i * 410 - st.cam * 0.3) % 1900 + 1900) % 1900 - 150; c.beginPath(); c.ellipse(x, 120 + (i % 3) * 60, 90, 34, 0, 0, TAU); c.fill(); }
    for (const q of st.pipes) { const x = q.x - st.cam; c.fillStyle = '#5ac43a'; c.fillRect(x - 60, 0, 120, q.gy - q.gap / 2); c.fillRect(x - 60, q.gy + q.gap / 2, 120, 900); c.fillStyle = '#3e9a28'; c.fillRect(x - 70, q.gy - q.gap / 2 - 36, 140, 36); c.fillRect(x - 70, q.gy + q.gap / 2, 140, 36); }
    c.fillStyle = '#d9b26a'; c.fillRect(0, 860, 1600, 40);
    for (const p of st.players) {
      if (!p.alive) continue; c.save(); c.translate(p.x, p.y); c.rotate(clamp(p.vy / 900, -0.5, 0.9));
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.ellipse(0, 0, 30, 24, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(12, -8, 9, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(15, -8, 4, 0, TAU); c.fill();
      c.fillStyle = '#ff9f1a'; c.beginPath(); c.moveTo(26, 0); c.lineTo(44, 5); c.lineTo(26, 10); c.fill(); c.fillStyle = SEATS[p.seat].d; c.beginPath(); c.ellipse(-8, 6 + Math.sin(st.cam / 20) * 6, 14, 8, 0, 0, TAU); c.fill(); c.restore();
    }
    if (st.go > 0) say(c, 'Appuie pour décoller !', 0, 44, '#fff', { box: 'rgba(0,0,0,.4)' });
    say(c, st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.sc).join('   '), -400, 32, '#fff', { box: 'rgba(0,0,0,.3)' });
  },
});
