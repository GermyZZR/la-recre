/* ===== Classiques du mobile (2) : Pac-Man, Asteroids, Helix Jump ===== */
/* ---------- PAC-MAN ---------- */
const PM_MAP = [
  '###################',
  '#........#........#',
  '#o##.###.#.###.##o#',
  '#.................#',
  '#.##.#.#####.#.##.#',
  '#....#...#...#....#',
  '####.### # ###.####',
  '   #.#       #.#   ',
  '####.# ##-## #.####',
  '    .  #GGG#  .    ',
  '####.# ##### #.####',
  '   #.#       #.#   ',
  '####.# ##### #.####',
  '#........#........#',
  '#.##.###.#.###.##.#',
  '#o.#...........#.o#',
  '##.#.#.#####.#.#.##',
  '#....#...#...#....#',
  '#.######.#.######.#',
  '#.................#',
  '###################',
];
const PM_W = 19, PM_H = 21, PM_D = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], PM_OPP = [0, 2, 1, 4, 3];
const PM_GH = [['#ff3b3b', 'Blinky'], ['#ffb8ff', 'Pinky'], ['#3bdcff', 'Inky'], ['#ffb852', 'Clyde']];
function pmWall(x, y, ghost) { if (y < 0 || y >= PM_H) return true; x = ((x % PM_W) + PM_W) % PM_W; const ch = PM_MAP[y][x]; return ch === '#' || (ch === '-' && !ghost) || (ch === 'G' && !ghost); }
defGame({
  id: 'pacman', name: 'Pac-Man', icon: '🟡', cat: 'retro', min: 1, max: 4, target: 1, input: 'stick',
  grad: ['#1a1a6b', '#000'],
  tag: 'Mange les pastilles, fuis les fantômes',
  how: 'Dirige ton Pac-Man avec le stick dans le labyrinthe. Pastille = 10, super pastille = 50 et les fantômes deviennent bleus : mange-les (200) ! Touché par un fantôme : tu perds une vie (3 vies). Le tunnel du milieu te fait passer de l’autre côté. Quand toutes les pastilles sont mangées, le meilleur score gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    st.dots = {}; for (let y = 0; y < PM_H; y++) for (let x = 0; x < PM_W; x++) { const ch = PM_MAP[y][x]; if (ch === '.' || ch === 'o') st.dots[x + ',' + y] = ch === 'o' ? 2 : 1; }
    const starts = [[9, 15], [9, 3], [1, 19], [17, 19]];
    st.players.forEach((p, i) => { const [x, y] = starts[i]; Object.assign(p, { x, y, tx: x, ty: y, dir: 0, want: 0, pts: 0, lives: 3, inv: 2, dead: 0, rt: 0, out: 0, sx: x, sy: y, mouth: 0 }); });
    st.gh = PM_GH.map((g, i) => ({ x: 8 + (i % 3), y: 9, tx: 8 + (i % 3), ty: 9, dir: 4, home: 2 + i * 3, fr: 0, i }));
    st.fright = 0; st.t = 0; st.pops = [];
  },
  geo(st) { const H = st.H || 1000, cs = Math.min(1000 / PM_W, (H - 230) / PM_H); return { cs, x0: 500 - (cs * PM_W) / 2, y0: 200 + (H - 230 - cs * PM_H) / 2 }; },
  mover(e, sp, dt, ghost, choose) { // déplacement de case en case (centre à centre)
    let rem = sp * dt;
    for (let k = 0; k < 4 && rem > 0; k++) {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.abs(dx) + Math.abs(dy);
      if (d > rem) { e.x += Math.sign(dx) * rem; e.y += Math.sign(dy) * rem; return; }
      e.x = e.tx; e.y = e.ty; rem -= d; if (e.x < 0) { e.x += PM_W; e.tx = e.x; } if (e.x > PM_W - 1) { e.x -= PM_W; e.tx = e.x; }
      choose(e); if (!e.dir) return; const nx = e.x + PM_D[e.dir][0], ny = e.y + PM_D[e.dir][1]; if (pmWall(Math.round(nx), ny, ghost)) { e.dir = 0; return; } e.tx = nx; e.ty = ny;
    }
  },
  bfs(st, sx, sy, goal, avoid) { const seen = new Map(), q = [[sx, sy, 0]]; seen.set(sx + ',' + sy, 0); while (q.length) { const [x, y, f] = q.shift(); if (goal(x, y) && (x !== sx || y !== sy)) return f; for (let d = 1; d <= 4; d++) { let nx = x + PM_D[d][0]; const ny = y + PM_D[d][1]; nx = ((nx % PM_W) + PM_W) % PM_W; const k = nx + ',' + ny; if (seen.has(k) || pmWall(nx, ny) || avoid(nx, ny)) continue; seen.set(k, 1); q.push([nx, ny, f || d]); } } return 0; },
  update(st, dt, pr, held, taps, sticks) {
    if (st.phase !== 'play' || !st.gh) return;
    st.t += dt; st.fright = Math.max(0, st.fright - dt);
    for (const p of st.players) {
      p.inv = Math.max(0, p.inv - dt); p.mouth += dt * 12; if (p.out) continue;
      if (p.dead) { p.rt -= dt; if (p.rt <= 0) { p.dead = 0; p.x = p.tx = p.sx; p.y = p.ty = p.sy; p.dir = 0; p.inv = 2; } continue; }
      if (p.bot) { if (Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) < 0.05 || !p.dir) { const near = (x, y) => st.gh.some((g) => st.fright < 1 && Math.abs(g.x - x) + Math.abs(g.y - y) < [0, 2, 3, 4][p.bot]); p.want = this.bfs(st, Math.round(p.x), Math.round(p.y), (x, y) => st.dots[x + ',' + y] || (st.fright > 2 && st.gh.some((g) => Math.round(g.x) === x && Math.round(g.y) === y)), near) || pick([1, 2, 3, 4]); } }
      else { const s0 = sticks[p.seat]; if (s0 && s0.m > 0.35) p.want = Math.abs(s0.x) > Math.abs(s0.y) ? (s0.x > 0 ? 1 : 2) : s0.y > 0 ? 3 : 4; }
      if (p.dir && p.want === PM_OPP[p.dir]) { [p.tx, p.ty] = [p.tx - PM_D[p.dir][0], p.ty - PM_D[p.dir][1]]; p.dir = p.want; } // demi-tour immédiat
      this.mover(p, 6.2, dt, false, (e) => { if (e.want && !pmWall(Math.round(e.x + PM_D[e.want][0]), e.y + PM_D[e.want][1])) e.dir = e.want; });
      const k = Math.round(p.x) + ',' + Math.round(p.y), dv = st.dots[k];
      if (dv && Math.abs(p.x - Math.round(p.x)) + Math.abs(p.y - Math.round(p.y)) < 0.3) { delete st.dots[k]; p.pts += dv === 2 ? 50 : 10; if (dv === 2) { st.fright = 7; st.combo = 0; fx('big'); } else if (Math.random() < 0.3) fx('tick'); }
    }
    const tgts = st.players.filter((p) => !p.dead && !p.out);
    for (const g of st.gh) {
      if (g.home > 0) { g.home -= dt; if (g.home <= 0) { g.x = g.tx = 9; g.y = g.ty = 7; g.dir = 2; } continue; }
      const sp = st.fright > 0 ? 3.6 : 5.3 + Math.min(1, st.t / 120);
      this.mover(g, sp, dt, true, (e) => {
        const opts = [1, 2, 3, 4].filter((d) => d !== PM_OPP[e.dir] && !pmWall(Math.round(e.x + PM_D[d][0]), e.y + PM_D[d][1], false));
        if (!opts.length) { e.dir = PM_OPP[e.dir]; return; }
        if (st.fright > 0) { e.dir = pick(opts); return; }
        let tx = 9, ty = 9; const t = tgts.length ? tgts.reduce((a, q) => (Math.hypot(q.x - e.x, q.y - e.y) < Math.hypot(a.x - e.x, a.y - e.y) ? q : a)) : null;
        const scatter = Math.floor(st.t / 9) % 4 === 3; // de temps en temps, chacun rentre dans son coin
        if (scatter || !t) [tx, ty] = [[17, 0], [1, 0], [17, 20], [1, 20]][e.i];
        else if (e.i === 0) [tx, ty] = [t.x, t.y]; else if (e.i === 1) [tx, ty] = [t.x + PM_D[t.dir || 1][0] * 4, t.y + PM_D[t.dir || 1][1] * 4]; else if (e.i === 2) [tx, ty] = Math.random() < 0.5 ? [t.x, t.y] : [pick([1, 17]), pick([1, 19])]; else [tx, ty] = Math.hypot(t.x - e.x, t.y - e.y) > 7 ? [t.x, t.y] : [1, 20];
        e.dir = opts.reduce((a, d) => (Math.hypot(e.x + PM_D[d][0] - tx, e.y + PM_D[d][1] - ty) < Math.hypot(e.x + PM_D[a][0] - tx, e.y + PM_D[a][1] - ty) ? d : a), opts[0]);
      });
      for (const p of tgts) if (Math.hypot(p.x - g.x, p.y - g.y) < 0.7) {
        if (st.fright > 0) { st.combo = (st.combo || 0) + 1; const v = 200 * st.combo; p.pts += v; st.pops.push({ x: g.x, y: g.y, v, t: 0 }); g.x = g.tx = 8 + (g.i % 3); g.y = g.ty = 9; g.home = 3; fx('good'); }
        else if (!p.inv) { p.lives--; p.dead = 1; p.rt = 1.6; fx('bad'); if (p.lives <= 0) p.out = 1; }
      }
    }
    for (const q of st.pops) q.t += dt; st.pops = st.pops.filter((q) => q.t < 1);
    if (!Object.keys(st.dots).length || st.players.every((p) => p.out)) endByPts(st, 'pts', 'points');
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0; c.fillStyle = '#05051a'; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.gh) return;
    const G = this.geo(st), cs = G.cs, X = (x) => G.x0 + (x + 0.5) * cs, Y = (y) => G.y0 + (y + 0.5) * cs;
    // murs : contours néon bleus
    c.save(); c.shadowColor = '#2f6bff'; c.shadowBlur = 12; c.strokeStyle = '#3d7bff'; c.lineWidth = cs * 0.14; c.lineCap = 'round';
    for (let y = 0; y < PM_H; y++) for (let x = 0; x < PM_W; x++) { if (PM_MAP[y][x] !== '#') continue; const cx = X(x), cy = Y(y); c.beginPath(); for (const [dx, dy] of [[1, 0], [0, 1]]) { const nx = x + dx, ny = y + dy; if (nx < PM_W && ny < PM_H && PM_MAP[ny][nx] === '#') { c.moveTo(cx, cy); c.lineTo(X(nx), Y(ny)); } } c.stroke(); c.beginPath(); c.arc(cx, cy, cs * 0.07, 0, TAU); c.fillStyle = '#3d7bff'; c.fill(); }
    c.restore();
    c.strokeStyle = '#ffb8ff'; c.lineWidth = cs * 0.12; c.beginPath(); c.moveTo(X(8) - cs * 0.3, Y(8)); c.lineTo(X(10) + cs * 0.3, Y(8)); c.stroke();
    for (const k in st.dots) { const [x, y] = k.split(',').map(Number); c.fillStyle = '#ffd9b0'; if (st.dots[k] === 2) { if (Math.floor(T * 4) % 2) continue; c.beginPath(); c.arc(X(x), Y(y), cs * 0.26, 0, TAU); c.fill(); } else { c.beginPath(); c.arc(X(x), Y(y), cs * 0.09, 0, TAU); c.fill(); } }
    for (const g of st.gh) { // fantômes
      const x = X(g.x), y = Y(g.y), r = cs * 0.46, fr = st.fright > 0, blink = fr && st.fright < 2 && Math.floor(T * 6) % 2;
      c.fillStyle = fr ? (blink ? '#fff' : '#2233dd') : PM_GH[g.i][0]; c.beginPath(); c.arc(x, y - r * 0.1, r, Math.PI, 0); const w = Math.floor(T * 8) % 2; for (let k = 0; k <= 6; k++) c.lineTo(x + r - (k * 2 * r) / 6, y + r * (k % 2 === w ? 0.75 : 0.95)); c.closePath(); c.fill();
      if (fr) { c.fillStyle = blink ? '#f33' : '#ffd9b0'; c.fillRect(x - r * 0.4, y - r * 0.3, r * 0.2, r * 0.2); c.fillRect(x + r * 0.2, y - r * 0.3, r * 0.2, r * 0.2); }
      else { const [ex, ey] = PM_D[g.dir] || [0, 0]; for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + s * r * 0.36, y - r * 0.25, r * 0.24, r * 0.3, 0, 0, TAU); c.fill(); c.fillStyle = '#1a2bd0'; c.beginPath(); c.arc(x + s * r * 0.36 + ex * r * 0.12, y - r * 0.25 + ey * r * 0.12, r * 0.12, 0, TAU); c.fill(); } }
    }
    for (const p of st.players) { // pac-men
      if (p.out || (p.inv > 0 && Math.floor(p.inv * 8) % 2)) continue; const x = X(p.x), y = Y(p.y), r = cs * 0.5, a0 = [0, 0, Math.PI, Math.PI / 2, -Math.PI / 2][p.dir || 1], m = p.dead ? Math.min(Math.PI, (1.6 - p.rt) * 3) : (Math.abs(Math.sin(p.mouth)) * 0.8 + 0.05);
      c.save(); c.shadowColor = SEATS[p.seat].c; c.shadowBlur = 14; c.fillStyle = p.seat === 0 && !p.bot ? '#ffe14d' : SEATS[p.seat].c; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a0 + m / 2, a0 + TAU - m / 2); c.closePath(); c.fill(); c.restore();
      if (!p.dead) { c.fillStyle = '#111'; c.beginPath(); c.arc(x + Math.cos(a0 - 1.2) * r * 0.5, y + Math.sin(a0 - 1.2) * r * 0.5, r * 0.1, 0, TAU); c.fill(); }
    }
    c.fillStyle = '#fff'; c.font = `900 ${cs * 0.6}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const q of st.pops) { c.globalAlpha = 1 - q.t; c.fillText(q.v, X(q.x), Y(q.y) - q.t * 40); } c.globalAlpha = 1;
    hudPills(c, st, (p) => p.pts + ' ' + '●'.repeat(Math.max(0, p.lives)), 110, { dead: (p) => p.out });
  },
});

/* ---------- ASTEROIDS ---------- */
defGame({
  id: 'asteroids', name: 'Asteroids', icon: '☄️', cat: 'retro', min: 1, max: 4, target: 1, input: 'stick',
  grad: ['#20203a', '#000'],
  tag: 'Pulvérise les astéroïdes',
  how: 'Pousse le stick : ton vaisseau se tourne dans cette direction et accélère. Il tire tout seul devant lui. Les gros astéroïdes se cassent en deux moyens, puis en petits (20, 50 et 100 points). Un choc = une vie en moins (3 vies). Les bords de l’écran se rejoignent. 2 minutes : le meilleur score gagne.',
  init(st) { st.H = stretchH(); },
  round(st) { st.ast = []; st.sh = []; st.bits = []; st.left = 120; st.wave = 0; this.wave(st); st.players.forEach((p) => { const [x, y] = anchorH(st, p.seat, 0.3); Object.assign(p, { x, y, vx: 0, vy: 0, a: Math.atan2((st.H || 1000) / 2 - y, 500 - x), pts: 0, lives: 3, inv: 2.5, out: 0, cd: 0, th: 0 }); }); },
  wave(st) { const H = st.H || 1000; st.wave++; for (let i = 0; i < 3 + st.wave; i++) { const e = Math.random() < 0.5; st.ast.push(this.rock(e ? rnd(0, 1000) : pick([0, 1000]), e ? pick([0, H]) : rnd(0, H), 3)); } },
  rock(x, y, s) { const a = rnd(0, TAU), v = rnd(40, 110) * (4 - s) * 0.7 + 30, pts = []; for (let k = 0; k < 11; k++) pts.push(rnd(0.72, 1.08)); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s, r: [0, 34, 62, 104][s], rot: rnd(0, TAU), vr: rnd(-1, 1), pts }; },
  update(st, dt, pr, held, taps, sticks) {
    if (st.phase !== 'play' || !st.ast) return;
    const H = st.H || 1000, wrap = (o, m) => { if (o.x < -m) o.x += 1000 + 2 * m; if (o.x > 1000 + m) o.x -= 1000 + 2 * m; if (o.y < -m) o.y += H + 2 * m; if (o.y > H + m) o.y -= H + 2 * m; };
    st.left -= dt;
    for (const p of st.players) {
      p.inv = Math.max(0, p.inv - dt); p.cd -= dt; if (p.out) continue;
      let want = null, mag = 0;
      if (p.bot) { const t = st.ast.reduce((a, r) => (!a || dist(p.x, p.y, r.x, r.y) < dist(p.x, p.y, a.x, a.y) ? r : a), null); if (t) { const d = dist(p.x, p.y, t.x, t.y); want = Math.atan2(t.y + t.vy * 0.4 - p.y, t.x + t.vx * 0.4 - p.x) + rnd(-1, 1) * [0, 0.35, 0.18, 0.06][p.bot]; mag = d > 360 ? 0.6 : d < t.r + 140 ? 0 : 0.2; if (d < t.r + 90) { want += Math.PI; mag = 0.8; } } }
      else { const s0 = sticks[p.seat]; if (s0 && s0.m > 0.2) { want = Math.atan2(s0.y, s0.x); mag = Math.min(1, s0.m); } }
      if (want !== null) p.a += clamp(angDiff(want, p.a), -6 * dt, 6 * dt);
      p.th = mag; p.vx += Math.cos(p.a) * 520 * mag * dt; p.vy += Math.sin(p.a) * 520 * mag * dt; const f = Math.exp(-0.9 * dt); p.vx *= f; p.vy *= f;
      const sp = Math.hypot(p.vx, p.vy); if (sp > 520) { p.vx *= 520 / sp; p.vy *= 520 / sp; }
      p.x += p.vx * dt; p.y += p.vy * dt; wrap(p, 30);
      if (p.cd <= 0) { p.cd = 0.28; st.sh.push({ x: p.x + Math.cos(p.a) * 34, y: p.y + Math.sin(p.a) * 34, vx: Math.cos(p.a) * 950 + p.vx, vy: Math.sin(p.a) * 950 + p.vy, t: 0.75, s: p.seat }); }
    }
    for (const r of st.ast) { r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; wrap(r, r.r); }
    for (const b of st.sh) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wrap(b, 5); }
    const born = [];
    for (const b of st.sh) for (const r of st.ast) if (!r.dead && b.t > 0 && dist(b.x, b.y, r.x, r.y) < r.r * 0.92) { b.t = 0; r.dead = 1; st.players[b.s].pts += [0, 100, 50, 20][r.s]; fx(r.s === 3 ? 'boom' : 'pop'); for (let k = 0; k < 10; k++) st.bits.push({ x: r.x, y: r.y, vx: rnd(-220, 220), vy: rnd(-220, 220), t: rnd(0.4, 0.9) }); if (r.s > 1) for (let k = 0; k < 2; k++) born.push(this.rock(r.x, r.y, r.s - 1)); }
    for (const p of st.players) if (!p.out && !p.inv) for (const r of st.ast) if (!r.dead && dist(p.x, p.y, r.x, r.y) < r.r * 0.85 + 22) { p.lives--; p.inv = 2.5; p.vx = p.vy = 0; fx('bad'); for (let k = 0; k < 16; k++) st.bits.push({ x: p.x, y: p.y, vx: rnd(-300, 300), vy: rnd(-300, 300), t: rnd(0.5, 1.1), c: SEATS[p.seat].c }); if (p.lives <= 0) p.out = 1; break; }
    st.ast = st.ast.filter((r) => !r.dead).concat(born); st.sh = st.sh.filter((b) => b.t > 0);
    for (const q of st.bits) { q.x += q.vx * dt; q.y += q.vy * dt; q.t -= dt; } st.bits = st.bits.filter((q) => q.t > 0);
    if (!st.ast.length) this.wave(st);
    if (st.left <= 0 || st.players.every((p) => p.out)) { st.left = Math.max(0, st.left); endByPts(st, 'pts', 'points'); }
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0; c.fillStyle = '#03030a'; c.fillRect(0, 0, 1000, Math.max(1000, H));
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + 0.6 * Math.abs(Math.sin(T * 0.7 + i * 1.7)) * ((i % 4) / 3)})`; c.fillRect((i * 397) % 1000, (i * 613) % H, 2, 2); }
    { const g = c.createRadialGradient(200, H * 0.25, 10, 200, H * 0.25, 420); g.addColorStop(0, 'rgba(120,60,200,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1000, H); }
    if (!st.ast) return;
    c.save(); c.lineJoin = 'round'; c.shadowBlur = 10;
    for (const r of st.ast) { c.shadowColor = '#cfd8ff'; c.strokeStyle = '#e8ecff'; c.lineWidth = 4; c.fillStyle = 'rgba(120,130,170,.12)'; c.beginPath(); r.pts.forEach((k, i) => { const a = r.rot + (i / r.pts.length) * TAU; i ? c.lineTo(r.x + Math.cos(a) * r.r * k, r.y + Math.sin(a) * r.r * k) : c.moveTo(r.x + Math.cos(a) * r.r * k, r.y + Math.sin(a) * r.r * k); }); c.closePath(); c.fill(); c.stroke(); }
    for (const b of st.sh) { c.shadowColor = SEATS[st.players[b.s].seat].c; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 5, 0, TAU); c.fill(); }
    for (const p of st.players) {
      if (p.out || (p.inv > 0 && Math.floor(p.inv * 8) % 2)) continue; const col = SEATS[p.seat].c;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1.35, 1.35); c.shadowColor = col; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(34, 0); c.lineTo(-24, -22); c.lineTo(-14, 0); c.lineTo(-24, 22); c.closePath(); c.fillStyle = 'rgba(0,0,0,.6)'; c.fill(); c.stroke();
      if (p.th > 0.1) { c.strokeStyle = '#ffb020'; c.beginPath(); c.moveTo(-16, -9); c.lineTo(-30 - p.th * 28 * (0.7 + 0.3 * Math.sin(T * 40)), 0); c.lineTo(-16, 9); c.stroke(); } c.restore();
    }
    for (const q of st.bits) { c.fillStyle = q.c || '#fff'; c.globalAlpha = Math.min(1, q.t * 2); c.fillRect(q.x - 2, q.y - 2, 4, 4); } c.globalAlpha = 1;
    c.restore();
    hudPills(c, st, (p) => p.pts + ' ' + '▲'.repeat(Math.max(0, p.lives)), 110, { dead: (p) => p.out }); bigTimer(c, st, 190, st.left, 120);
  },
});

/* ---------- HELIX JUMP ---------- */
const HX_N = 30, HX_GAP = 240;
defGame({
  id: 'helix', name: 'Helix Jump', icon: '🌀', cat: 'reflexes', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#ff9a8b', '#6a5acd'],
  tag: 'Fais tourner la tour, descends !',
  how: 'La balle rebondit toute seule. Glisse le doigt à gauche ou à droite pour faire tourner la tour : amène un trou sous la balle pour descendre d’un étage. Les parties rouges t’assomment 2 secondes. Le premier en bas de la tour (30 étages) gagne. À plusieurs, chacun a sa tour et glisse dans sa colonne.',
  init(st) { st.H = stretchH(16, 2.4); },
  round(st) {
    st.fl = []; for (let i = 0; i < HX_N; i++) { const seg = [], gap = ri(0, 11), red = []; if (i > 1) for (let k = 0; k < Math.min(4, 1 + Math.floor(i / 6)); k++) red.push(ri(0, 11)); for (let k = 0; k < 12; k++) seg.push(k === gap || (i > 8 && k === (gap + 1) % 12 && Math.random() < 0.5) ? 0 : red.includes(k) && k !== gap ? 2 : 1); st.fl.push(seg); }
    st.ptr = {}; st.players.forEach((p) => Object.assign(p, { y: -120, vy: 0, phi: 0, lvl: 0, stun: 0, cam: -400, done: 0, _bt: 0, splat: [] }));
  },
  segAt(phi) { const a = ((Math.PI / 2 - phi) % TAU + TAU) % TAU; return Math.floor(a / (TAU / 12)) % 12; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.fl) return;
    for (const ev of raw || []) {
      if (ev.ty === 'kd') { const p = st.players[kdSeat(st, ev)]; if (p) p.phi += kdAct(ev) === 'left' ? -0.52 : 0.52; continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const s = colSeat(st, ev); if (s >= 0) st.ptr[key] = { s, x: ev.x }; continue; }
      const q = st.ptr[key]; if (!q) continue; if (ev.ty === 'u') { delete st.ptr[key]; continue; }
      st.players[q.s].phi += (ev.x - q.x) * 0.011 * (st.players.length > 1 && E.mode === 'local' ? 1.6 : 1); q.x = ev.x;
    }
    for (const p of st.players) {
      if (p.done) continue; p.stun = Math.max(0, p.stun - dt);
      if (p.bot && p.stun <= 0) { const seg = st.fl[p.lvl]; if (seg) { let best = null; for (let k = 0; k < 12; k++) if (!seg[k]) { const tgt = Math.PI / 2 - (k + 0.5) * (TAU / 12); let d = angDiff(tgt, p.phi); if (!best || Math.abs(d) < Math.abs(best)) best = d; } if (best !== null) p.phi += clamp(best, -[0, 2.4, 3.6, 5][p.bot] * dt, [0, 2.4, 3.6, 5][p.bot] * dt); } }
      if (p.stun > 0) continue;
      p.vy += 2600 * dt; const oy = p.y; p.y += p.vy * dt;
      const fy = p.lvl * HX_GAP; // haut de l'étage courant
      if (p.lvl < HX_N && oy <= fy && p.y >= fy) { const k = this.segAt(p.phi), v = st.fl[p.lvl][k];
        if (v === 0) { p.lvl++; fx('swish'); if (p.lvl >= HX_N) { p.done = 1; win(st, [p.seat], pname(st, p.seat) + ' arrive en bas !', 3); return; } }
        else { p.y = fy; p.vy = -980; if (v === 2) { p.stun = 2; fx('bad'); } else fx('bounce'); p.splat.push({ lvl: p.lvl, a: (Math.PI / 2 - p.phi), t: 0 }); if (p.splat.length > 8) p.splat.shift(); } }
      p.cam += (p.lvl * HX_GAP - 380 - p.cam) * Math.min(1, dt * 4);
    }
  },
  draw(c, st) {
    const H = st.H || 1000, n = st.players.length, CW = 1000 / n;
    if (!st.fl) { bgGrad(c, '#ff9a8b', '#6a5acd'); return; }
    st.players.forEach((p, i) => {
      const x0 = i * CW, cx = x0 + CW / 2, R = Math.min(CW * 0.42, 300), hue = (p.seat * 70 + 190 + p.lvl * 4) % 360;
      c.save(); c.beginPath(); c.rect(x0, 0, CW, H); c.clip();
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `hsl(${hue},70%,78%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360},55%,48%)`); c.fillStyle = g; c.fillRect(x0, 0, CW, H);
      const Y = (wy) => 330 + (wy - p.cam) * 1, pw = R * 0.22;
      { const pg = c.createLinearGradient(cx - pw, 0, cx + pw, 0); pg.addColorStop(0, '#e9e9f2'); pg.addColorStop(0.5, '#ffffff'); pg.addColorStop(1, '#b9bccb'); c.fillStyle = pg; c.fillRect(cx - pw, 0, pw * 2, H); }
      for (let L = Math.max(0, p.lvl - 2); L < Math.min(HX_N, p.lvl + 6); L++) {
        const y = Y(L * HX_GAP); if (y < -100 || y > H + 100) continue; const seg = st.fl[L];
        for (const front of [0, 1]) for (let k = 0; k < 12; k++) { if (!seg[k]) continue;
          const a0 = k * (TAU / 12) + p.phi, a1 = a0 + TAU / 12 - 0.02, mid = (((a0 + a1) / 2) % TAU + TAU) % TAU, isFront = mid > 0 && mid < Math.PI; if (isFront !== !!front) continue;
          const col = seg[k] === 2 ? (front ? '#ff3b4f' : '#b3202f') : front ? `hsl(${(hue + 180) % 360},65%,58%)` : `hsl(${(hue + 180) % 360},45%,40%)`;
          c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 46; c.beginPath(); c.ellipse(cx, y + 10, R * 0.72, R * 0.24, 0, a0, a1); c.stroke();
          c.strokeStyle = col; c.lineWidth = 40; c.beginPath(); c.ellipse(cx, y, R * 0.72, R * 0.24, 0, a0, a1); c.stroke();
          if (front) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 6; c.beginPath(); c.ellipse(cx, y - 14, R * 0.72, R * 0.24, 0, a0, a1); c.stroke(); }
        }
        for (const s2 of p.splat) if (s2.lvl === L) { const a = s2.a + p.phi; if (Math.sin(a) > 0.2) { c.fillStyle = SEATS[p.seat].c; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(cx + Math.cos(a) * R * 0.72, y + Math.sin(a) * R * 0.24 - 4, 20, 8, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } }
      }
      if (!p.done) { const by = Y(p.y) - 24; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(cx, Y(p.lvl * HX_GAP) + R * 0.24 - 6, 24, 8, 0, 0, TAU); c.fill(); token3d(c, cx, by + R * 0.24, 28, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); if (p.stun > 0) emoji(c, '💫', cx, by + R * 0.24 - 50, 40, 0); }
      c.fillStyle = '#fff'; c.font = `900 ${Math.min(90, CW * 0.3)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.9; c.fillText(HX_N - p.lvl, cx, 250); c.globalAlpha = 1;
      { c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x0 + 20, H - 60, CW - 40, 16, 8); c.fill(); c.fillStyle = SEATS[p.seat].c; rr(c, x0 + 20, H - 60, (CW - 40) * (p.lvl / HX_N), 16, 8); c.fill(); }
      c.restore(); if (i) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 - 2, 0, 4, H); }
    });
    hudPills(c, st, (p) => (HX_N - p.lvl) + ' étages', 110);
  },
});
