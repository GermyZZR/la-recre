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
  id: 'helix', name: 'Helix Jump', icon: '🗼', cat: 'reflexes', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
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

/* ---------- BONBONS (match-3, façon Candy Crush, en duel) ---------- */
const BB_N = 8, BB_T = 6, BB_COL = [['#ff4d5e', '#b3122a'], ['#ff9f1c', '#c45a00'], ['#ffe14d', '#c99a00'], ['#3ddc84', '#128a4a'], ['#3da5ff', '#1050b0'], ['#b06bff', '#5a20a8']];
function bbDraw(c, g, x, y, s, T) { /* un bonbon */
  if (!g) return; const [lt, dk] = g.t >= 0 ? BB_COL[g.t] : ['#6b3d1f', '#3a1d0c'], r = s * 0.4;
  c.save(); c.translate(x, y); const pop = g.pop ? 1 + g.pop * 0.6 : 1; c.scale(pop, pop); if (g.pop) c.globalAlpha = Math.max(0, 1 - g.pop * 1.4);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(3, r * 0.9, r * 0.85, r * 0.25, 0, 0, TAU); c.fill();
  const gr = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.15); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, lt); gr.addColorStop(1, dk); c.fillStyle = gr;
  c.beginPath();
  if (g.t < 0) c.arc(0, 0, r, 0, TAU);
  else if (g.t === 0) { c.ellipse(0, 0, r * 0.95, r * 0.75, 0, 0, TAU); } /* dragée */
  else if (g.t === 1) rr(c, -r * 0.85, -r * 0.85, r * 1.7, r * 1.7, r * 0.45); /* caramel */
  else if (g.t === 2) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? r * 0.5 : r * 1.02; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); } /* étoile */
  else if (g.t === 3) { for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + Math.PI / 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); } /* hexagone */
  else if (g.t === 4) { c.moveTo(0, -r * 1.02); c.lineTo(r * 0.85, 0); c.lineTo(0, r * 1.02); c.lineTo(-r * 0.85, 0); c.closePath(); } /* losange */
  else { c.arc(0, 0, r * 0.92, 0, TAU); } /* boule */
  c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke();
  if (g.t === 5) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r * 0.55, -2.4, 0.4); c.stroke(); }
  if (g.t < 0) { for (let k = 0; k < 12; k++) { const a = k * 2.4, q = r * (0.3 + (k % 3) * 0.2); c.fillStyle = BB_COL[k % 6][0]; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, r * 0.1, 0, TAU); c.fill(); } }
  if (g.sp === 'h' || g.sp === 'v') { c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = r * 0.16; for (let k = -2; k <= 2; k++) { c.beginPath(); if (g.sp === 'h') { c.moveTo(-r, k * r * 0.4); c.lineTo(r, k * r * 0.4); } else { c.moveTo(k * r * 0.4, -r); c.lineTo(k * r * 0.4, r); } c.stroke(); } c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-r * 0.32, -r * 0.42, r * 0.28, r * 0.13, -0.6, 0, TAU); c.fill();
  c.restore();
}
defGame({
  id: 'bonbons', name: 'Bonbons', icon: '🍬', cat: 'strategie', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#ff9ad5', '#7a3fd0'],
  tag: 'Aligne 3 bonbons, en duel',
  how: 'Fais glisser un bonbon vers son voisin pour les échanger : il faut aligner au moins 3 bonbons pareils. 4 alignés = bonbon rayé (il efface sa ligne ou sa colonne en explosant), 5 alignés = bombe chocolat (échange-la avec un bonbon : toutes les mêmes couleurs disparaissent). Les chutes en cascade rapportent de plus en plus. Chacun joue à son tour, 10 coups chacun : le meilleur score gagne.',
  init(st) { st.H = stretchH(16, 2.0); },
  round(st) {
    const n = st.players.length; st.moves = n > 2 ? 8 : 10; st.turn = st.round % n; st.ph = 'idle'; st.pops = []; st.casc = 0; st.idle = 0; st.drag = null; st.sw = null;
    st.players.forEach((p) => { p.pts = 0; p.left = st.moves; });
    do { st.b = []; for (let y = 0; y < BB_N; y++) { const row = []; for (let x = 0; x < BB_N; x++) { let t; do t = ri(0, BB_T - 1); while ((x > 1 && row[x - 1].t === t && row[x - 2].t === t) || (y > 1 && st.b[y - 1][x].t === t && st.b[y - 2][x].t === t)); row.push({ t, oy: 0, ox: 0 }); } st.b.push(row); } } while (!this.anyMove(st));
    st._bt = 1.2;
  },
  geo(st) { const H = st.H || 1000, cs = Math.min(116, (H - 380) / BB_N), w = cs * BB_N; return { cs, x0: 500 - w / 2, y0: Math.max(230, (H - w) / 2 + 40) }; },
  runs(st) { /* tous les alignements ≥ 3 */
    const b = st.b, out = [];
    for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; ) { const t = b[y][x] && b[y][x].t; let k = x; while (k < BB_N && b[y][k] && t >= 0 && b[y][k].t === t) k++; if (k - x >= 3) out.push({ h: 1, y, x, n: k - x, t }); x = Math.max(k, x + 1); }
    for (let x = 0; x < BB_N; x++) for (let y = 0; y < BB_N; ) { const t = b[y][x] && b[y][x].t; let k = y; while (k < BB_N && b[k][x] && t >= 0 && b[k][x].t === t) k++; if (k - y >= 3) out.push({ h: 0, y, x, n: k - y, t }); y = Math.max(k, y + 1); }
    return out;
  },
  swapGain(st, x, y, dx, dy) { /* nombre de bonbons effacés si on échange (0 = coup invalide) */
    const b = st.b, x2 = x + dx, y2 = y + dy; if (x2 < 0 || y2 < 0 || x2 >= BB_N || y2 >= BB_N) return 0; const A = b[y][x], B = b[y2][x2];
    if (A.t < 0 || B.t < 0) return A.t < 0 && B.t < 0 ? 64 : 12 + b.flat().filter((g) => g.t === (A.t < 0 ? B.t : A.t)).length;
    b[y][x] = B; b[y2][x2] = A; const r = this.runs(st); b[y][x] = A; b[y2][x2] = B; return r.reduce((s, q) => s + q.n + (q.n >= 4 ? 4 : 0), 0);
  },
  anyMove(st) { for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) if (this.swapGain(st, x, y, 1, 0) || this.swapGain(st, x, y, 0, 1)) return true; return false; },
  doSwap(st, x, y, dx, dy) {
    const b = st.b, x2 = x + dx, y2 = y + dy; if (x2 < 0 || y2 < 0 || x2 >= BB_N || y2 >= BB_N || st.ph !== 'idle') return;
    const A = b[y][x], B = b[y2][x2], ok = this.swapGain(st, x, y, dx, dy) > 0;
    b[y][x] = B; b[y2][x2] = A; A.ox = -dx; A.oy = -dy; B.ox = dx; B.oy = dy; /* décalage en cases, animé vers 0 */
    st.sw = { x, y, x2, y2, ok, t: 0 }; st.ph = 'swap'; st.idle = 0; fx('tap');
  },
  explode(st, kill, g, x, y) { /* effet des bonbons spéciaux pris dans une explosion */
    if (g.sp === 'h') for (let k = 0; k < BB_N; k++) kill.add(y * BB_N + k); if (g.sp === 'v') for (let k = 0; k < BB_N; k++) kill.add(k * BB_N + x);
  },
  resolve(st) { /* efface les alignements, crée les spéciaux ; renvoie vrai s'il y avait quelque chose */
    const b = st.b, R = this.runs(st), kill = new Set(), make = [];
    if (st.bomb) { const { t, x, y, x2, y2 } = st.bomb; st.bomb = null; kill.add(y * BB_N + x); kill.add(y2 * BB_N + x2); for (let yy = 0; yy < BB_N; yy++) for (let xx = 0; xx < BB_N; xx++) if (t === 'all' || b[yy][xx].t === t) kill.add(yy * BB_N + xx); fx('boom'); }
    if (!R.length && !kill.size) return false;
    for (const q of R) { for (let k = 0; k < q.n; k++) kill.add(q.h ? q.y * BB_N + q.x + k : (q.y + k) * BB_N + q.x);
      if (q.n >= 4) { let px = q.h ? q.x + (q.n >> 1) : q.x, py = q.h ? q.y : q.y + (q.n >> 1); if (st.sw) for (const [sx, sy] of [[st.sw.x, st.sw.y], [st.sw.x2, st.sw.y2]]) if (q.h ? sy === q.y && sx >= q.x && sx < q.x + q.n : sx === q.x && sy >= q.y && sy < q.y + q.n) { px = sx; py = sy; } make.push({ x: px, y: py, sp: q.n >= 5 ? 'bomb' : q.h ? 'v' : 'h', t: q.t }); } }
    let grown = true; while (grown) { grown = false; for (const k of [...kill]) { const x = k % BB_N, y = (k / BB_N) | 0, g = b[y][x]; if (g && (g.sp === 'h' || g.sp === 'v') && !g.used) { g.used = 1; const n0 = kill.size; this.explode(st, kill, g, x, y); if (kill.size > n0) { grown = true; fx('swish'); } } } }
    const p = st.players[st.turn], mult = 1 + st.casc * 0.5; let n = 0;
    for (const k of kill) { const x = k % BB_N, y = (k / BB_N) | 0; if (!b[y][x] || b[y][x].pop) continue; b[y][x].pop = 0.001; n++; }
    for (const m of make) { const g = b[m.y][m.x]; if (g) { g.keep = m.sp === 'bomb' ? { t: -1, sp: 'bomb' } : { t: m.t, sp: m.sp }; } }
    const gain = Math.round(n * 10 * mult); p.pts += gain; const G = this.geo(st);
    if (R.length || n) { const q = R[0]; st.pops.push({ x: G.x0 + ((q ? q.x : 3.5) + 0.5) * G.cs, y: G.y0 + ((q ? q.y : 3.5) + 0.5) * G.cs, v: '+' + gain + (st.casc ? '  ×' + mult : ''), t: 0 }); }
    st.casc++; fx(st.casc > 1 ? 'good' : 'pop'); st.ph = 'pop'; st.pt = 0; return true;
  },
  collapse(st) {
    const b = st.b;
    for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) { const g = b[y][x]; if (g && g.pop) b[y][x] = g.keep ? { t: g.keep.t, sp: g.keep.sp, ox: 0, oy: 0 } : null; }
    for (let x = 0; x < BB_N; x++) { let w = BB_N - 1; for (let y = BB_N - 1; y >= 0; y--) if (b[y][x]) { const g = b[y][x]; if (w !== y) { b[w][x] = g; b[y][x] = null; g.oy -= w - y; } w--; }
      for (let y = w; y >= 0; y--) b[y][x] = { t: ri(0, BB_T - 1), ox: 0, oy: -(w + 1) - 0.4, vy: 0 }; }
    st.ph = 'fall';
  },
  endTurn(st) {
    const p = st.players[st.turn]; p.left--; st.casc = 0; st.sw = null;
    if (st.players.every((q) => q.left <= 0)) { endByPts(st, 'pts', 'points'); return; }
    do st.turn = (st.turn + 1) % st.players.length; while (st.players[st.turn].left <= 0);
    if (!this.anyMove(st)) { const all = st.b.flat(); shuffle(all); let i = 0; for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) { st.b[y][x] = all[i++]; st.b[y][x].oy = -1; } st.pops.push({ x: 500, y: (st.H || 1000) / 2, v: 'Mélange !', t: 0 }); st.ph = 'fall'; st.after = 1; }
    else st.ph = 'idle'; st._bt = rnd(0.8, 1.4); st.idle = 0;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.b) return;
    const G = this.geo(st), cur = st.players[st.turn];
    for (const q of st.pops) q.t += dt; st.pops = st.pops.filter((q) => q.t < 1.1);
    for (const row of st.b) for (const g of row) if (g) { if (g.pop) g.pop += dt * 4; }
    if (st.ph === 'idle') {
      st.idle += dt;
      for (const ev of raw || []) {
        if (cur.bot || (ev.seat >= 0 && ev.seat !== cur.seat)) continue;
        const cx = Math.floor((ev.x - G.x0) / G.cs), cy = Math.floor((ev.y - G.y0) / G.cs);
        if (ev.ty === 'd') { if (cx >= 0 && cy >= 0 && cx < BB_N && cy < BB_N) st.drag = { x: cx, y: cy, sx: ev.x, sy: ev.y, id: ev.seat + ':' + ev.id }; else st.drag = null; continue; }
        const d = st.drag; if (!d || d.id !== ev.seat + ':' + ev.id) continue;
        const dx = ev.x - d.sx, dy = ev.y - d.sy;
        if (ev.ty === 'm' && Math.hypot(dx, dy) > G.cs * 0.45) { st.drag = null; if (Math.abs(dx) > Math.abs(dy)) this.doSwap(st, d.x, d.y, Math.sign(dx), 0); else this.doSwap(st, d.x, d.y, 0, Math.sign(dy)); break; }
        if (ev.ty === 'u') { if (st.sel && Math.abs(st.sel.x - d.x) + Math.abs(st.sel.y - d.y) === 1) { this.doSwap(st, st.sel.x, st.sel.y, d.x - st.sel.x, d.y - st.sel.y); st.sel = null; } else st.sel = st.sel && st.sel.x === d.x && st.sel.y === d.y ? null : { x: d.x, y: d.y }; st.drag = null; }
      }
      if (cur.bot && (st._bt -= dt) <= 0) { const opts = []; for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const g = this.swapGain(st, x, y, dx, dy); if (g) opts.push({ x, y, dx, dy, g: g + rnd(0, [0, 12, 4, 0.5][cur.bot]) + (y + dy) * 0.15 }); } opts.sort((a, b) => b.g - a.g); const o = opts[0]; if (o) this.doSwap(st, o.x, o.y, o.dx, o.dy); }
      return;
    }
    if (st.ph === 'swap') {
      st.sw.t += dt; const k = Math.max(0, 1 - st.sw.t / 0.16); for (const [x, y] of [[st.sw.x, st.sw.y], [st.sw.x2, st.sw.y2]]) { const g = st.b[y][x]; g.ox = Math.sign(g.ox) * k; g.oy = Math.sign(g.oy) * k; }
      if (k > 0) return;
      const A = st.b[st.sw.y2][st.sw.x2], B = st.b[st.sw.y][st.sw.x];
      if (!st.sw.ok) { if (!st.sw.back) { st.b[st.sw.y][st.sw.x] = A; st.b[st.sw.y2][st.sw.x2] = B; A.ox = st.sw.x2 - st.sw.x; A.oy = st.sw.y2 - st.sw.y; B.ox = -A.ox; B.oy = -A.oy; st.sw.back = 1; st.sw.t = 0; fx('bad'); return; } st.sw = null; st.ph = 'idle'; return; }
      if (A.t < 0 || B.t < 0) { const o = A.t < 0 ? B : A; st.bomb = { t: A.t < 0 && B.t < 0 ? 'all' : o.t, x: st.sw.x, y: st.sw.y, x2: st.sw.x2, y2: st.sw.y2 }; }
      this.resolve(st); return;
    }
    if (st.ph === 'pop') { st.pt += dt; if (st.pt > 0.3) this.collapse(st); return; }
    if (st.ph === 'fall') {
      let moving = false; for (const row of st.b) for (const g of row) if (g && g.oy < 0) { g.vy = (g.vy || 0) + 40 * dt; g.oy = Math.min(0, g.oy + g.vy * dt); if (g.oy < 0) moving = true; else g.vy = 0; }
      if (moving) return; if (st.after) { st.after = 0; st.ph = 'idle'; return; }
      if (!this.resolve(st)) this.endTurn(st);
    }
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0; bgGrad(c, '#ffb3dc', '#6a3fc0');
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${0.06 + (i % 3) * 0.03})`; c.beginPath(); c.arc((i * 271) % 1000, (i * 397 + T * 8 * (1 + (i % 3))) % H, 10 + (i % 5) * 8, 0, TAU); c.fill(); }
    if (!st.b) return;
    const G = this.geo(st), cs = G.cs, w = cs * BB_N, cur = st.players[st.turn];
    c.fillStyle = 'rgba(40,10,70,.35)'; rr(c, G.x0 - 18, G.y0 - 14, w + 36, w + 36, 34); c.fill();
    for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.32)'; rr(c, G.x0 + x * cs + 2, G.y0 + y * cs + 2, cs - 4, cs - 4, 14); c.fill(); }
    if (st.sel && st.ph === 'idle') { c.strokeStyle = '#fff'; c.lineWidth = 6; rr(c, G.x0 + st.sel.x * cs + 4, G.y0 + st.sel.y * cs + 4, cs - 8, cs - 8, 14); c.stroke(); }
    c.save(); c.beginPath(); c.rect(G.x0 - 10, G.y0 - 6, w + 20, w + 20); c.clip();
    for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) { const g = st.b[y][x]; if (!g) continue; const bob = g.sp === 'bomb' || g.t < 0 ? Math.sin(T * 5 + x) * 2 : 0; bbDraw(c, g, G.x0 + (x + 0.5 + (g.ox || 0)) * cs, G.y0 + (y + 0.5 + (g.oy || 0)) * cs + bob, cs, T); }
    c.restore();
    if (st.ph === 'idle' && !cur.bot && st.idle > 7) { /* indice */ outer: for (let y = 0; y < BB_N; y++) for (let x = 0; x < BB_N; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) if (this.swapGain(st, x, y, dx, dy)) { c.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(T * 8)})`; c.lineWidth = 5; rr(c, G.x0 + x * cs + 6, G.y0 + y * cs + 6, cs * (1 + dx) - 12, cs * (1 + dy) - 12, 16); c.stroke(); break outer; } }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const q of st.pops) { c.save(); c.globalAlpha = Math.min(1, (1.1 - q.t) * 3); c.font = `900 ${cs * 0.55}px ${FONT}`; c.lineWidth = 8; c.strokeStyle = '#4a1070'; c.strokeText(q.v, q.x, q.y - q.t * 70); c.fillStyle = '#fff'; c.fillText(q.v, q.x, q.y - q.t * 70); c.restore(); }
    hudPills(c, st, (p) => p.pts + '  ·  ' + p.left + ' coups', 110, { dead: (p) => p.left <= 0 });
    if (st.phase === 'play') { const y = G.y0 + w + 70; c.fillStyle = SEATS[cur.seat].c; rr(c, 300, y - 34, 400, 68, 34); c.fill(); c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText((cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' joue', 500, y + 2); }
  },
});

/* ---------- BUBBLE SHOOTER (tour par tour sur un même plateau) ---------- */
const BS_W = 11, BS_COL = [['#ff4d5e', '#a3122a'], ['#ffd23f', '#b98a00'], ['#3ddc84', '#128a4a'], ['#3da5ff', '#1050b0'], ['#b06bff', '#5a20a8'], ['#ff8c3a', '#b84a00']];
function bsBubble(c, x, y, r, t, a) {
  if (t < 0) return; const [lt, dk] = BS_COL[t]; c.save(); if (a !== undefined) c.globalAlpha = a;
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, lt); g.addColorStop(1, dk); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.15, -0.6, 0, TAU); c.fill();
  { const k = typeof seaKey === 'function' && seaKey(); if (k === 'noel' || k === 'nouvelan' || k === 'hiver') { /* boule de sapin : attache dorée */ c.fillStyle = '#e8c04a'; rr(c, x - r * 0.22, y - r * 1.08, r * 0.44, r * 0.2, r * 0.05); c.fill(); c.strokeStyle = '#e8c04a'; c.lineWidth = Math.max(1.5, r * 0.07); c.beginPath(); c.arc(x, y - r * 1.16, r * 0.1, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * 0.08; c.beginPath(); c.arc(x, y, r * 0.62, 0.3, 1.2); c.stroke(); } else if (k === 'halloween') { c.fillStyle = '#2a1640'; c.beginPath(); c.ellipse(x - r * 0.3, y, r * 0.12, r * 0.18, 0, 0, TAU); c.ellipse(x + r * 0.3, y, r * 0.12, r * 0.18, 0, 0, TAU); c.fill(); } }
  c.restore();
}
defGame({
  id: 'bulles', name: 'Bubble Shooter', icon: '🔵', cat: 'adresse', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#5ee7df', '#2a4a9a'],
  tag: 'Vise, fais rebondir, éclate !',
  how: 'Pose le doigt n’importe où et glisse pour faire tourner la visée (plus ton doigt est loin du lanceur, plus le réglage est fin), lâche pour tirer. La bulle rebondit sur les murs. 3 bulles de même couleur ou plus qui se touchent éclatent (10 points chacune), et toutes celles qui ne tiennent plus au plafond tombent (20 points chacune) ! Chacun tire à son tour. Tous les 8 tirs, le plafond descend. Quand les bulles atteignent la ligne rouge ou que tout est vidé, le meilleur score gagne.',
  init(st) { st.H = stretchH(16, 2.0); },
  round(st) {
    const n = st.players.length; st.r = Math.min(1000 / (BS_W * 2 + 1) * 0.98, ((st.H || 1000) - 330) / (13 * 1.732)); st.rows = 9; st.turn = st.round % n; st.shots = 0; st.drop = 0; st.fly = null; st.fall = []; st.pops = []; st.aim = null; st._bt = 1.2;
    st.ncol = 5; st.g = []; const NR = clamp(Math.floor((this.deadY(st) - 210) / (st.r * 1.732) * 0.5), 4, 8); for (let y = 0; y < 30; y++) { const row = []; for (let x = 0; x < BS_W; x++) row.push(y < NR && !(y % 2 && x === BS_W - 1) ? ri(0, st.ncol - 1) : -1); st.g.push(row); }
    for (let k = 0; k < 14; k++) { const y = ri(0, NR - 2), x = ri(0, BS_W - 2); if (st.g[y][x] >= 0 && st.g[y + 1][x] >= 0) st.g[y + 1][x] = st.g[y][x]; } /* quelques grappes */
    st.players.forEach((p) => { p.pts = 0; }); st.cur = this.nextCol(st); st.nxt = this.nextCol(st);
  },
  nextCol(st) { const used = new Set(st.g.flat().filter((t) => t >= 0)); const a = [...used]; return a.length ? pick(a) : ri(0, st.ncol - 1); },
  pos(st, x, y) { const r = st.r, y0 = 210 + st.drop * r * 1.732; return [r + x * 2 * r + (y % 2 ? r : 0) + (1000 - (BS_W * 2 + 1) * r) / 2 + 0, y0 + r + y * r * 1.732]; },
  cell(st, px, py) { const r = st.r, y0 = 210 + st.drop * r * 1.732, y = Math.round((py - y0 - r) / (r * 1.732)), off = (1000 - (BS_W * 2 + 1) * r) / 2; const x = Math.round((px - off - r - (y % 2 ? r : 0)) / (2 * r)); return [clamp(x, 0, BS_W - 1 - (y % 2 ? 1 : 0)), Math.max(0, y)]; },
  nb(x, y) { const o = y % 2 ? [[0, -1], [1, -1], [-1, 0], [1, 0], [0, 1], [1, 1]] : [[-1, -1], [0, -1], [-1, 0], [1, 0], [-1, 1], [0, 1]]; return o.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => b >= 0 && b < 30 && a >= 0 && a < BS_W - (b % 2 ? 1 : 0)); },
  gun(st) { return [500, (st.H || 1000) - 150]; },
  deadY(st) { return (st.H || 1000) - 290; },
  shoot(st, ang) { const [gx, gy] = this.gun(st); ang = clamp(ang, -Math.PI + 0.12, -0.12); st.fly = { x: gx, y: gy, vx: Math.cos(ang) * 2100, vy: Math.sin(ang) * 2100, t: st.cur }; st.cur = st.nxt; st.nxt = this.nextCol(st); st.aim = null; fx('swish'); },
  land(st) {
    const f = st.fly, [cx, cy] = this.cell(st, f.x, f.y); let x = cx, y = cy;
    if (st.g[y][x] >= 0) { const free = this.nb(x, y).filter(([a, b]) => st.g[b][a] < 0).sort((A, B) => dist(...this.pos(st, ...A), f.x, f.y) - dist(...this.pos(st, ...B), f.x, f.y))[0]; if (free) [x, y] = free; }
    st.g[y][x] = f.t; st.fly = null; const p = st.players[st.turn];
    const grp = [[x, y]], seen = new Set([x + ',' + y]); for (let i = 0; i < grp.length; i++) for (const [a, b] of this.nb(...grp[i])) if (!seen.has(a + ',' + b) && st.g[b][a] === f.t) { seen.add(a + ',' + b); grp.push([a, b]); }
    let gain = 0;
    if (grp.length >= 3) {
      for (const [a, b] of grp) { const [px, py] = this.pos(st, a, b); st.fall.push({ x: px, y: py, vx: 0, vy: 0, t: st.g[b][a], pop: 1, k: 0 }); st.g[b][a] = -1; } gain += grp.length * 10; fx('pop');
      const keep = new Set(), q = []; for (let a = 0; a < BS_W; a++) if (st.g[0][a] >= 0) { keep.add(a + ',0'); q.push([a, 0]); }
      for (let i = 0; i < q.length; i++) for (const [a, b] of this.nb(...q[i])) if (!keep.has(a + ',' + b) && st.g[b][a] >= 0) { keep.add(a + ',' + b); q.push([a, b]); }
      let dropped = 0; for (let b = 0; b < 30; b++) for (let a = 0; a < BS_W; a++) if (st.g[b][a] >= 0 && !keep.has(a + ',' + b)) { const [px, py] = this.pos(st, a, b); st.fall.push({ x: px, y: py, vx: rnd(-120, 120), vy: rnd(-200, 0), t: st.g[b][a], k: 0 }); st.g[b][a] = -1; dropped++; }
      gain += dropped * 20; if (dropped) fx('good');
      p.pts += gain; const [px, py] = this.pos(st, x, y); st.pops.push({ x: px, y: py, v: '+' + gain, t: 0 });
    } else fx('tap');
    st.shots++; if (st.shots % 8 === 0) { st.drop++; fx('knock'); }
    const any = st.g.some((r) => r.some((t) => t >= 0)), low = st.g.some((r, b) => r.some((t, a) => t >= 0 && this.pos(st, a, b)[1] + st.r > this.deadY(st)));
    if (!any || low) { if (!any) p.pts += 200; endByPts(st, 'pts', 'points'); return; }
    st.turn = (st.turn + 1) % st.players.length; st._bt = rnd(0.9, 1.5);
  },
  botAim(st, lvl) { /* essaie des angles, garde celui qui fait éclater le plus */
    let best = null; const [gx, gy] = this.gun(st);
    for (let k = 0; k < 70; k++) { const ang = -Math.PI + 0.12 + (k / 69) * (Math.PI - 0.24); let x = gx, y = gy, vx = Math.cos(ang) * 30, vy = Math.sin(ang) * 30, hit = null;
      for (let s = 0; s < 120 && !hit; s++) { x += vx; y += vy; if (x < st.r + this.off(st) || x > 1000 - st.r - this.off(st)) vx = -vx; if (y < this.pos(st, 0, 0)[1]) { hit = this.cell(st, x, y); break; } for (let b = 0; b < 30 && !hit; b++) for (let a = 0; a < BS_W; a++) if (st.g[b][a] >= 0) { const [px, py] = this.pos(st, a, b); if (dist(px, py, x, y) < st.r * 1.8) { hit = this.cell(st, x, y); if (st.g[hit[1]][hit[0]] >= 0) { const f = this.nb(...hit).filter(([u, v]) => st.g[v][u] < 0)[0]; hit = f || hit; } break; } } }
      if (!hit) continue; const [hx, hy] = hit; let same = this.nb(hx, hy).filter(([u, v]) => st.g[v][u] === st.cur).length; const sc = same * 3 + (same >= 2 ? 6 : 0) - hy * 0.1 + rnd(0, [0, 6, 2, 0.3][lvl]);
      if (!best || sc > best.sc) best = { sc, ang }; }
    return best ? best.ang + rnd(-1, 1) * [0, 0.06, 0.025, 0.006][lvl] : -Math.PI / 2;
  },
  off(st) { return (1000 - (BS_W * 2 + 1) * st.r) / 2; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.g) return;
    for (const q of st.pops) q.t += dt; st.pops = st.pops.filter((q) => q.t < 1);
    for (const q of st.fall) { q.k += dt; if (!q.pop) { q.vy += 1800 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } } st.fall = st.fall.filter((q) => (q.pop ? q.k < 0.25 : q.y < (st.H || 1000) + 60));
    const cur = st.players[st.turn], [gx, gy] = this.gun(st);
    if (st.fly) {
      const f = st.fly, steps = 6; for (let s = 0; s < steps && st.fly; s++) { f.x += (f.vx * dt) / steps; f.y += (f.vy * dt) / steps; const lo = this.off(st) + st.r, hi = 1000 - this.off(st) - st.r; if (f.x < lo) { f.x = 2 * lo - f.x; f.vx = Math.abs(f.vx); fx('tick'); } if (f.x > hi) { f.x = 2 * hi - f.x; f.vx = -Math.abs(f.vx); fx('tick'); }
        if (f.y < this.pos(st, 0, 0)[1]) { this.land(st); break; }
        let hit = false; for (let b = 0; b < 30 && !hit; b++) for (let a = 0; a < BS_W; a++) if (st.g[b][a] >= 0) { const [px, py] = this.pos(st, a, b); if (dist(px, py, f.x, f.y) < st.r * 1.75) { hit = true; break; } } if (hit) { this.land(st); break; } }
      return;
    }
    if (cur.bot) { if ((st._bt -= dt) <= 0) this.shoot(st, this.botAim(st, cur.bot)); return; }
    for (const ev of raw || []) {
      if (ev.seat >= 0 && ev.seat !== cur.seat) continue; if (ev.ty === 'kd') { continue; }
      /* visée relative et amortie : le geste fait tourner la visée, d'autant plus finement qu'on est loin du lanceur */
      const fa = Math.atan2(ev.y - gy, ev.x - gx), fd = Math.max(60, dist(ev.x, ev.y, gx, gy));
      if (ev.ty === 'd') { if (st.aim === null || st.aim === undefined) st.aim = st.lastAim !== undefined ? st.lastAim : -Math.PI / 2; st.fa = fa; continue; }
      if (ev.ty === 'm' && st.fa !== undefined && st.aim !== null) { st.aim = clamp(st.aim + angDiff(fa, st.fa) * clamp(fd / 600, 0.15, 1), -Math.PI + 0.12, -0.12); st.fa = fa; }
      if (ev.ty === 'u' && st.aim !== null && st.aim !== undefined) { st.lastAim = st.aim; st.fa = undefined; this.shoot(st, st.aim); break; }
    }
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0; bgGrad(c, '#7ee8fa', '#3b3fa8');
    if (!st.g) return; const r = st.r, off = this.off(st), [gx, gy] = this.gun(st), cur = st.players[st.turn];
    c.fillStyle = 'rgba(10,20,60,.28)'; rr(c, off - 8, 190, 1000 - 2 * off + 16, this.deadY(st) - 170, 26); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(off - 8, 196 + st.drop * r * 1.732 - 14, 1000 - 2 * off + 16, 14); /* plafond */
    c.strokeStyle = 'rgba(255,70,70,.7)'; c.setLineDash([16, 12]); c.lineWidth = 4; c.beginPath(); c.moveTo(off, this.deadY(st)); c.lineTo(1000 - off, this.deadY(st)); c.stroke(); c.setLineDash([]);
    for (let b = 0; b < 30; b++) for (let a = 0; a < BS_W; a++) if (st.g[b][a] >= 0) { const [x, y] = this.pos(st, a, b); bsBubble(c, x, y, r * 0.96, st.g[b][a]); }
    for (const q of st.fall) { if (q.pop) { c.strokeStyle = BS_COL[q.t][0]; c.globalAlpha = 1 - q.k * 4; c.lineWidth = 4; c.beginPath(); c.arc(q.x, q.y, r * (1 + q.k * 3), 0, TAU); c.stroke(); c.globalAlpha = 1; } else bsBubble(c, q.x, q.y, r * 0.96, q.t); }
    /* visée en pointillés avec rebond */
    const ang = st.aim !== null && st.aim !== undefined ? clamp(st.aim, -Math.PI + 0.12, -0.12) : null;
    if (ang !== null && !st.fly) { let x = gx, y = gy, vx = Math.cos(ang), vy = Math.sin(ang); c.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 40; k++) { x += vx * 26; y += vy * 26; if (x < off + r) { x = 2 * (off + r) - x; vx = -vx; } if (x > 1000 - off - r) { x = 2 * (1000 - off - r) - x; vx = -vx; } if (y < 200) break; c.beginPath(); c.arc(x, y, 5 - k * 0.08, 0, TAU); c.fill(); } }
    /* canon */
    c.save(); c.translate(gx, gy); c.rotate((ang !== null ? ang : -Math.PI / 2) + Math.PI / 2); c.fillStyle = '#2b2f4a'; rr(c, -26, -110, 52, 110, 18); c.fill(); c.fillStyle = SEATS[cur.seat].c; rr(c, -20, -104, 40, 22, 10); c.fill(); c.restore();
    c.fillStyle = '#1d2140'; c.beginPath(); c.arc(gx, gy, 70, 0, TAU); c.fill(); c.strokeStyle = SEATS[cur.seat].c; c.lineWidth = 8; c.stroke();
    if (!st.fly) bsBubble(c, gx, gy, r * 0.96, st.cur); else bsBubble(c, st.fly.x, st.fly.y, r * 0.96, st.fly.t);
    bsBubble(c, gx + 140, gy + 30, r * 0.7, st.nxt); c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('suivante', gx + 140, gy + 80);
    const left = 8 - (st.shots % 8); c.fillText('Plafond ↓ dans ' + left, gx - 200, gy + 30);
    for (const q of st.pops) { c.save(); c.globalAlpha = Math.min(1, (1 - q.t) * 3); c.font = `900 50px ${FONT}`; c.lineWidth = 8; c.strokeStyle = '#1d2140'; c.strokeText(q.v, q.x, q.y - q.t * 70); c.fillStyle = '#fff'; c.fillText(q.v, q.x, q.y - q.t * 70); c.restore(); }
    hudPills(c, st, (p) => p.pts + ' pts', 110);
    if (st.phase === 'play' && st.players.length > 1) { c.font = `900 32px ${FONT}`; c.fillStyle = '#fff'; c.fillText((cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' tire', 500, H - 50); }
  },
});

/* ---------- ROUE DES MOTS (façon Words of Wonders) ---------- */
const WW = [
 ['AEMR', 'MARE RAME AMER ARME MER'],
 ['AINST', 'SAINT SATIN SAIN TAIN ANS TAS'],
 ['CEHIN', 'CHIEN NICHE CHINE CINE NIE'],
 ['EOPRS', 'POSER PROSE REPOS SPORE ROSE POSE PORE'],
 ['ILNOS', 'LIONS SOIN LOIN LION SOL NOS LIS'],
 ['AIPRS', 'PAIRS PARIS PRIS PAIR PARI SPA PAS'],
 ['AEGNOR', 'ORANGE ORGANE RONGE NAGE RAGE ANGE ORGE GARE'],
 ['AIMNOS', 'MAISON MOINS AMIS MAIS MOIS SOIN NOMS'],
 ['CEORSU', 'COURSE SOURCE COEURS SUCRE COURS ROUES OURS'],
 ['AELNPT', 'PLANTE PLATE PLAN PALE PATE LENT TAPE'],
 ['AABETU', 'BATEAU BEAU TUBA ETAU BUT EAU'],
 ['EFLRSU', 'FLEURS REFUS FUSER LEURS FLEUR SEUL SUR FEU'],
 ['ADIJNR', 'JARDIN NADIR DINAR RADIN RAID AIR NID'],
 ['EILLOS', 'SOLEIL ISOLE SOLE ILES LOIS SEL OSE'],
 ['INOOPSS', 'POISSON POISON PIONS POIS SOIN SONS NOS'],
 ['AEGINR', 'GRAINE GRAIN NAGER GAINE RAGE ANGE AIRE REIN'],
 ['EORTTU', 'TORTUE ROUTE TOUTE TOUR TUER TOUT'],
 ['ACHNOT', 'CHATON CHANT CANOT CHAT TON'],
 ['EILOV', 'VOILE OLIVE VIOLE VOIE VOLE LOI VIE'],
 ['ACEHRT', 'CHARTE TACHER CHAT CHAR RACE TRACE CAR'],
 ['AEILMNR', 'MINERAL MARINE LAMINER MALIN MARIN LIMER LIRE'],
 ['EGNORU', 'ROUGE RONGE GENOU ORGE ROUE NOUE'],
 ['ACEIMNS', 'CINEMAS MANIES CASE SCIE MINE MAIS NICE'],
 ['EILRTV', 'LIVRET RIVET LIVRE TIRE VERT VIL'],
];
function wwFits(w, letters) { const c = {}; for (const ch of letters) c[ch] = (c[ch] || 0) + 1; for (const ch of w) { if (!c[ch]) return false; c[ch]--; } return true; }
function wwGen(len, maxW) { /* nouvelle roue : un mot courant de 6-7 lettres et les mots courants qu'on peut écrire avec ses lettres */
  const OK = (w) => !MF_DICT || MF_DICT.has(w), base = MF_BOT.filter((w) => (len ? w.length === len : w.length === 6 || w.length === 7) && (w.match(/[AEIOUY]/g) || []).length >= 2 && OK(w));
  for (let t = 0; t < 60; t++) { const b = base[Math.floor(Math.random() * base.length)], L = b.split(''), subs = MF_BOT.filter((w) => w.length >= 3 && w !== b && OK(w) && wwFits(w, L));
    if (subs.length < 5) continue; subs.sort((a, c) => c.length - a.length || Math.random() - 0.5); const pick2 = [b, ...subs.slice(0, (maxW || 10) - 1)]; return [b, pick2.join(' ')]; }
  return WW[0];
}
function wwMake(ws) { /* place les mots en croisillons ; ceux qui ne rentrent pas deviennent des mots bonus */
  let best = null;
  for (let att = 0; att < 40; att++) {
    const order = [ws[0], ...shuffle(ws.slice(1))], G = {}, placed = [], at = (x, y) => G[x + ',' + y];
    const ok = (w, x, y, h) => { let cross = 0; if (at(x - (h ? 1 : 0), y - (h ? 0 : 1)) || at(x + (h ? w.length : 0), y + (h ? 0 : w.length))) return -1;
      for (let i = 0; i < w.length; i++) { const cx = x + (h ? i : 0), cy = y + (h ? 0 : i), v = at(cx, cy); if (v) { if (v !== w[i]) return -1; cross++; continue; } if (at(cx + (h ? 0 : 1), cy + (h ? 1 : 0)) || at(cx - (h ? 0 : 1), cy - (h ? 1 : 0))) return -1; } return cross; };
    const put = (w, x, y, h) => { for (let i = 0; i < w.length; i++) G[(x + (h ? i : 0)) + ',' + (y + (h ? 0 : i))] = w[i]; placed.push({ w, x, y, h }); };
    put(order[0], 0, 0, 1); const bonus = [];
    for (const w of order.slice(1)) { const cand = []; for (const k in G) { const [gx, gy] = k.split(',').map(Number); for (let i = 0; i < w.length; i++) if (w[i] === G[k]) for (const h of [0, 1]) { const x = gx - (h ? i : 0), y = gy - (h ? 0 : i), c = ok(w, x, y, h); if (c > 0) cand.push({ x, y, h, c: c + Math.random() * 0.5 }); } }
      if (!cand.length) { bonus.push(w); continue; } cand.sort((a, b) => b.c - a.c); const q = cand[0]; put(w, q.x, q.y, q.h); }
    const xs = Object.keys(G).map((k) => +k.split(',')[0]), ys = Object.keys(G).map((k) => +k.split(',')[1]), W = Math.max(...xs) - Math.min(...xs) + 1, H = Math.max(...ys) - Math.min(...ys) + 1;
    const sc = placed.length * 100 - Math.max(W, H) * 3 - Math.abs(W - H);
    if (W <= 11 && H <= 11 && (!best || sc > best.sc)) { const mx = Math.min(...xs), my = Math.min(...ys); best = { sc, W, H, words: placed.map((q) => ({ ...q, x: q.x - mx, y: q.y - my })), bonus }; }
  }
  return best;
}
defGame({
  id: 'rouemots', name: 'Roue des mots', icon: '🔤', cat: 'strategie', min: 1, max: 4, target: 2, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#ffcf71', '#2376ae'],
  tag: 'Relie les lettres, remplis la grille',
  how: 'À plusieurs : 5 grilles tirées au hasard, tous les points s’additionnent (mots bonus compris) et le plus gros total gagne. Seul : des grilles sans fin, de plus en plus grosses, avec un chrono de plus en plus court ; si le temps est écoulé, tu rejoues la même grille (ta progression est gardée). Fais glisser ton doigt sur les lettres de la roue pour former un mot, puis lâche. S’il est dans la grille, il s’affiche à ta couleur et te rapporte autant de points que de lettres (+3 pour le dernier mot de la grille). Certains mots valent un petit bonus même s’ils ne sont pas dans la grille. 🔀 mélange les lettres. Sur une même tablette, on joue chacun son tour (on garde la main tant qu’on trouve) ; sur plusieurs téléphones, c’est une course !',
  init(st) { st.H = stretchH(16, 2.1); st.solo = st.players.length === 1 && E.mode !== 'online'; st.target = 1e9; st.gi = 0; st.players.forEach((p) => (p.tot = 0)); }, /* à plusieurs : 5 grilles, les points s'additionnent (mots bonus compris) */
  sLvl(n) { return { len: n <= 4 ? 5 : n <= 12 ? 6 : n <= 25 ? 7 : 8, words: Math.min(14, 5 + Math.floor(n / 3)), time: Math.max(75, 200 - n * 4) }; }, /* seul : grilles de plus en plus grosses, chrono de plus en plus court */
  round(st) {
    st.used = st.used || []; let L, ws;
    if (st.solo && typeof MF_BOT !== 'undefined') { st.lvl = Math.max(1, (DB.roue && DB.roue.lv) || 1); const S = this.sLvl(st.lvl), R = DB.roue && DB.roue.g && DB.roue.g.lvl === st.lvl ? DB.roue.g : null, G = R ? [R.L, ''] : wwGen(S.len, S.words); L = G[0]; ws = G[1]; st.tl = S.time; st.endT = 0; st.keepPuz = R ? R.puz : null; } /* la grille en cours est gardée : après un échec on rejoue exactement la même */
    else if (Math.random() < 0.6 && typeof MF_BOT !== 'undefined') { const G = wwGen(); L = G[0]; ws = G[1]; } /* grille fabriquée avec le dictionnaire partagé */
    else { let i; do i = ri(0, WW.length - 1); while (st.used.includes(i) && st.used.length < WW.length); st.used.push(i); [L, ws] = WW[i]; }
    st.puz = st.keepPuz || wwMake(ws.split(' ')); st.keepPuz = null; st.letters = shuffle(L.split(''));
    if (st.solo) try { DB.roue = DB.roue || { lv: 1 }; DB.roue.g = { lvl: st.lvl, L, puz: st.puz }; saveDB(); } catch (e) {} /* la grille en cours est gardée : après un échec on rejoue exactement la même */ st.found = {}; st.bonusF = {}; st.dr = {}; st.fl = []; st.msg = null;
    st.turnMode = E.mode === 'local' && humansLocal(st) > 1; st.turn = st.round % st.players.length;
    st.players.forEach((p) => { p.pts = 0; p._t = rnd(...[[0, 0], [9, 15], [6, 10], [3.5, 6]][p.bot || 0]); }); st._bt = 1.5;
  },
  wheel(st) { const H = st.H || 1000; return { cx: 500, cy: H - (H > 1300 ? 330 : 250), R: H > 1300 ? 220 : 175 }; },
  lpos(st, i) { const W = this.wheel(st), n = st.letters.length, a = -Math.PI / 2 + (i / n) * TAU; return [W.cx + Math.cos(a) * W.R, W.cy + Math.sin(a) * W.R]; },
  gridGeo(st) { const P = st.puz, W = this.wheel(st), top = 210, bot = W.cy - W.R - 110, cs = Math.min(110, 940 / P.W, (bot - top) / P.H); return { cs, x0: 500 - (cs * P.W) / 2, y0: top + (bot - top - cs * P.H) / 2 }; },
  endGrid(st) { /* fin d'une grille à plusieurs : on cumule, et après 5 grilles le total décide */
    st.players.forEach((q) => (q.tot = (q.tot || 0) + q.pts)); st.gi++;
    const bestG = Math.max(...st.players.map((q) => q.pts)), wg = st.players.filter((q) => q.pts === bestG).map((q) => q.seat);
    if (st.gi >= 5) { const tb = Math.max(...st.players.map((q) => q.tot)), ws = st.players.filter((q) => q.tot === tb).map((q) => q.seat); st.over = true; win(st, ws, (ws.length === 1 ? pname(st, ws[0]) + ' gagne' : 'Égalité') + ' avec ' + tb + ' points au total !', 3.2, true); }
    else win(st, wg, 'Grille ' + st.gi + '/5 : ' + (wg.length === 1 ? pname(st, wg[0]) : 'égalité') + ' (' + bestG + ' pts) · totaux ' + st.players.map((q) => q.tot).join(' / '), 3, false);
  },
  submit(st, s, w) {
    const p = st.players[s], P = st.puz, q = P.words.find((q) => q.w === w);
    if (q && st.found[w] === undefined) { st.found[w] = s; p.pts += w.length; st.msg = { t: 0, txt: w + ' +' + w.length, s }; fx('good');
      if (P.words.every((q) => st.found[q.w] !== undefined) && st.solo) { p.pts += 3; fx('big'); const D = (DB.roue = DB.roue || { lv: 1 }); D.lv = st.lvl + 1; D.g = null; saveDB(); win(st, [p.seat], 'Grille ' + st.lvl + ' réussie ! ' + p.pts + ' pts · ' + Math.ceil(st.tl) + ' s d’avance', 2.6, false); return true; }
      if (P.words.every((q) => st.found[q.w] !== undefined)) { p.pts += 3; fx('big'); this.endGrid(st); return true; }
      if (false) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' remporte la grille (' + best + ' pts)' : 'Égalité à ' + best + ' points', 3); }
      return true; }
    if ((P.bonus.includes(w) || (w.length >= 3 && typeof mfOk === 'function' && mfOk(w) && wwFits(w, st.letters))) && st.bonusF[w] === undefined && st.found[w] === undefined) { st.bonusF[w] = s; p.pts += 1; st.msg = { t: 0, txt: w + ' : mot bonus +1', s }; fx('pop'); return true; } /* tout vrai mot formé avec la roue (conjugaisons, pluriels…) compte en bonus */
    st.msg = { t: 0, txt: st.found[w] !== undefined || st.bonusF[w] !== undefined ? w + ' : mot déjà trouvé !' : w.length > 1 ? w + ' ✗' : '', s, bad: 1 }; if (w.length > 1) fx('bad'); return false;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.puz) return;
    if (st.msg) { st.msg.t += dt; if (st.msg.t > 1.1) st.msg = null; }
    if (st.solo) { st.tl -= dt; if (st.tl <= 0) { const P = st.puz, nf = P.words.filter((q) => st.found[q.w] !== undefined).length; win(st, [], '⏰ Temps écoulé ! ' + nf + '/' + P.words.length + ' mots · on rejoue la grille ' + st.lvl, 2.8, false); return; } }
    const W = this.wheel(st), cur = st.players[st.turn];
    for (const ev of raw || []) {
      let s = ev.seat; if (s < 0) { if (st.turnMode) s = cur.seat; else { const h = st.players.find((p) => !p.bot); s = h ? h.seat : -1; } }
      if (s < 0 || st.players[s].bot || (st.turnMode && s !== cur.seat)) continue;
      const hitR = Math.min(78, W.R * Math.sin(Math.PI / st.letters.length) * 0.92);
      const nearAt = (px, py) => { for (let i = 0; i < st.letters.length; i++) { const [x, y] = this.lpos(st, i); if (dist(x, y, px, py) < hitR) return i; } return -1; }, near = () => nearAt(ev.x, ev.y);
      const add = (i) => { const d = st.dr[s]; if (i < 0 || !d) return; if (d.path.length > 1 && d.path[d.path.length - 2] === i) d.path.pop(); else if (!d.path.includes(i)) { d.path.push(i); fx('tick'); } };
      if (ev.ty === 'd') { if (dist(ev.x, ev.y, W.cx, W.cy) < 52) { st.letters = shuffle(st.letters); fx('flip'); continue; } const i = near(); st.dr[s] = i >= 0 || dist(ev.x, ev.y, W.cx, W.cy) < W.R + 110 ? { path: i >= 0 ? [i] : [], x: ev.x, y: ev.y } : null; if (i >= 0) fx('tick'); continue; } /* le tracé peut commencer à côté d'une lettre */
      const d = st.dr[s]; if (!d) continue;
      if (ev.ty === 'm') { /* on suit tout le segment parcouru : un doigt rapide (ou un téléphone qui envoie peu de points) ne saute plus de lettre */
        const L0 = dist(d.x, d.y, ev.x, ev.y), n = Math.max(1, Math.ceil(L0 / 14)), x0 = d.x, y0 = d.y; let last = -1;
        for (let k = 1; k <= n; k++) { const i = nearAt(x0 + ((ev.x - x0) * k) / n, y0 + ((ev.y - y0) * k) / n); if (i >= 0 && i !== last) { add(i); last = i; } }
        d.x = ev.x; d.y = ev.y; }
      if (ev.ty === 'u') { const w = d.path.map((i) => st.letters[i]).join(''); st.dr[s] = null; if (w.length < 2) continue; const okw = this.submit(st, s, w); if (st.phase !== 'play') return; if (st.turnMode && !okw) { st.turn = (st.turn + 1) % st.players.length; st._bt = rnd(1.2, 2); } }
    }
    const left = st.puz.words.filter((q) => st.found[q.w] === undefined);
    if (st.turnMode) { if (cur.bot && (st._bt -= dt) <= 0) { if (Math.random() < [0, 0.5, 0.7, 0.88][cur.bot] && left.length) this.submit(st, cur.seat, pick(left).w); else { st.msg = { t: 0, txt: cur.name + ' passe', s: cur.seat, bad: 1 }; st.turn = (st.turn + 1) % st.players.length; } st._bt = rnd(1.4, 2.4); } }
    else for (const p of st.players) if (p.bot && st.phase === 'play') { p._t -= dt; if (p._t <= 0 && left.length) { this.submit(st, p.seat, pick(left).w); p._t = rnd(...[[0, 0], [9, 15], [6, 10], [3.5, 6]][p.bot]); } }
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0; bgGrad(c, '#ffd58a', '#2c6fb0');
    { const g = c.createRadialGradient(500, H * 0.3, 20, 500, H * 0.3, 700); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 1000, H); }
    if (!st.puz) return; const P = st.puz, G = this.gridGeo(st), cs = G.cs;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const cell = {}; for (const q of P.words) for (let i = 0; i < q.w.length; i++) { const k = (q.x + (q.h ? i : 0)) + ',' + (q.y + (q.h ? 0 : i)); cell[k] = cell[k] || { ch: q.w[i], by: -1 }; if (st.found[q.w] !== undefined && cell[k].by < 0) cell[k].by = st.found[q.w]; }
    for (const k in cell) { const [x, y] = k.split(',').map(Number), v = cell[k], px = G.x0 + x * cs, py = G.y0 + y * cs;
      c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, px + 4, py + 6, cs - 6, cs - 6, cs * 0.18); c.fill();
      c.fillStyle = v.by >= 0 ? SEATS[st.players[v.by].seat].c : 'rgba(255,255,255,.88)'; rr(c, px + 2, py + 2, cs - 6, cs - 6, cs * 0.18); c.fill();
      if (v.by >= 0) { c.fillStyle = '#fff'; c.font = `900 ${cs * 0.58}px ${FONT}`; c.fillText(v.ch, px + cs / 2 - 1, py + cs / 2 + 1); } }
    /* roue */
    const W = this.wheel(st), vs = st.turnMode ? st.players[st.turn].seat : pzViewSeat(st), d = vs >= 0 ? st.dr[vs] : null;
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(W.cx, W.cy, W.R + 80, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.stroke();
    if (d && d.path.length) { c.strokeStyle = vs >= 0 ? SEATS[vs].c : '#ff8a00'; c.lineWidth = 18; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); d.path.forEach((i, k) => { const [x, y] = this.lpos(st, i); k ? c.lineTo(x, y) : c.moveTo(x, y); }); c.lineTo(d.x, d.y); c.stroke(); }
    st.letters.forEach((ch, i) => { const [x, y] = this.lpos(st, i), on = d && d.path.includes(i); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + 3, y + 5, 58, 0, TAU); c.fill(); c.fillStyle = on ? (vs >= 0 ? SEATS[vs].c : '#ff8a00') : '#fff'; c.beginPath(); c.arc(x, y, 58, 0, TAU); c.fill(); c.fillStyle = on ? '#fff' : '#2c3e66'; c.font = `900 66px ${FONT}`; c.fillText(ch, x, y + 3); });
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(W.cx, W.cy, 46, 0, TAU); c.fill(); emoji(c, '🔀', W.cx, W.cy, 44, 0);
    if (d && d.path.length) { const w = d.path.map((i) => st.letters[i]).join(''); c.font = `900 56px ${FONT}`; const tw = c.measureText(w).width + 50; c.fillStyle = SEATS[vs].c; rr(c, 500 - tw / 2, W.cy - W.R - 140, tw, 80, 40); c.fill(); c.fillStyle = '#fff'; c.fillText(w, 500, W.cy - W.R - 98); }
    if (st.msg && st.msg.txt) { /* message discret qui s'envole sur le côté : il ne gêne jamais la saisie du mot suivant */ const u = st.msg.t / 1.1; c.font = `900 34px ${FONT}`; const tw = c.measureText(st.msg.txt).width + 40, my = W.cy - W.R - 190 - u * 50; c.fillStyle = st.msg.bad ? 'rgba(60,20,30,.75)' : SEATS[st.players[st.msg.s].seat].c; c.globalAlpha = Math.min(1, (1 - u) * 3); rr(c, 500 - tw / 2, my - 28, tw, 56, 28); c.fill(); c.fillStyle = '#fff'; c.fillText(st.msg.txt, 500, my + 2); c.globalAlpha = 1; }
    const nf = P.words.filter((q) => st.found[q.w] !== undefined).length; c.font = `800 28px ${FONT}`; c.fillStyle = '#fff'; c.fillText((st.solo ? 'Grille ' + st.lvl + '  ·  ⏳ ' + Math.max(0, Math.ceil(st.tl)) + ' s  ·  ' : 'Grille ' + ((st.gi || 0) + 1) + '/5  ·  ') + nf + ' / ' + P.words.length + ' mots' + (P.bonus.length ? '  ·  ' + P.bonus.length + ' bonus' : ''), 500, 190);
    hudPills(c, st, (p) => p.pts + ' pts', 100);
    if (st.turnMode && st.phase === 'play') { const cur = st.players[st.turn]; c.font = `900 32px ${FONT}`; c.fillStyle = SEATS[cur.seat].c; c.fillText((cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', 500, H - 40); }
  },
});

/* ---------- COUPE LA CORDE (façon Cut the Rope) ---------- */
const CT_LV = [
  { ropes: [[500, 200, 330]], candy: [500, 530], stars: [[500, 760], [500, 920], [500, 1070]], nom: [500, 1240] },
  { ropes: [[250, 240, 380], [750, 240, 380]], candy: [500, 520], stars: [[640, 700], [700, 880], [740, 1040]], nom: [760, 1240] },
  { ropes: [[500, 260, 240]], candy: [500, 500], bubbles: [[500, 1060]], stars: [[500, 760], [500, 960], [500, 380]], nom: [500, 150] },
  { ropes: [[500, 200, 380]], candy: [120, 200], stars: [[300, 520], [700, 520], [820, 860]], nom: [850, 1180] },
  { ropes: [[250, 200, 300]], candy: [250, 500], pins: [[430, 760, 230]], stars: [[250, 640], [560, 1000], [700, 820]], nom: [820, 1230] },
  { ropes: [[300, 220, 320]], candy: [620, 220], bubbles: [[170, 950]], stars: [[300, 540], [170, 700], [170, 400]], nom: [170, 150] },
];
const CT_G = 1700;
function ctRope(ax, ay, cx, cy, len) { const n = Math.max(6, Math.round(len / 34)), pts = []; for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (cx - ax) * k, y = ay + (cy - ay) * k; pts.push({ x, y, px: x, py: y }); } return { ax, ay, pts, seg: len / n, brk: -1, on: 1 }; }
function ctNew(L) {
  const s = { L, c: { x: L.candy[0], y: L.candy[1], px: L.candy[0], py: L.candy[1] }, ropes: [], stars: L.stars.map((q) => ({ x: q[0], y: q[1], got: 0, t: 0 })), bub: (L.bubbles || []).map((q) => ({ x: q[0], y: q[1], on: 1 })), pins: (L.pins || []).map((q) => ({ x: q[0], y: q[1], r: q[2], used: 0 })), inB: 0, done: 0, fail: 0, t: 0, got: 0 };
  for (const [ax, ay, len] of L.ropes) s.ropes.push(ctRope(ax, ay, s.c.x, s.c.y, len));
  return s;
}
function ctStep(s, dt) {
  if (s.done || s.fail) { s.t += dt; return; }
  s.t += dt; const c = s.c, g = s.inB ? -520 : CT_G, damp = s.inB ? 0.985 : 0.998;
  const vx = (c.x - c.px) * damp, vy = (c.y - c.py) * damp; c.px = c.x; c.py = c.y; c.x += vx; c.y += vy + g * dt * dt;
  for (const r of s.ropes) for (let i = 1; i < r.pts.length; i++) { const p = r.pts[i], ux = (p.x - p.px) * 0.99, uy = (p.y - p.py) * 0.99; p.px = p.x; p.py = p.y; p.x += ux; p.y += uy + CT_G * dt * dt; }
  for (let it = 0; it < 14; it++) for (const r of s.ropes) {
    const P = r.pts; P[0].x = r.ax; P[0].y = r.ay;
    for (let i = 0; i < P.length - 1; i++) { if (i === r.brk) continue; const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, df = (d - r.seg) / d; if (i === 0) { b.x -= dx * df; b.y -= dy * df; } else { a.x += dx * df * 0.5; a.y += dy * df * 0.5; b.x -= dx * df * 0.5; b.y -= dy * df * 0.5; } }
    if (r.on) { const b = P[P.length - 1], dx = c.x - b.x, dy = c.y - b.y; b.x += dx * 0.8; b.y += dy * 0.8; c.x -= dx * 0.2; c.y -= dy * 0.2; }
  }
  for (const b of s.bub) if (b.on && Math.hypot(c.x - b.x, c.y - b.y) < 62) { b.on = 0; s.inB = 1; c.px = c.x - (c.x - c.px) * 0.2; c.py = c.y - (c.y - c.py) * 0.2; s.ev = 'bubble'; }
  for (const p of s.pins) if (!p.used && Math.hypot(c.x - p.x, c.y - p.y) < p.r) { p.used = 1; const r = ctRope(p.x, p.y, c.x, c.y, Math.hypot(c.x - p.x, c.y - p.y)); s.ropes.push(r); s.ev = 'pin'; }
  for (const q of s.stars) if (!q.got && Math.hypot(c.x - q.x, c.y - q.y) < 58) { q.got = 1; s.got++; s.ev = 'star'; }
  if (s.inB && c.y < 60) { c.y = 60; c.py = 60; }
  if (Math.hypot(c.x - s.L.nom[0], c.y - s.L.nom[1]) < 78) { s.done = 1; s.t = 0; s.ev = 'eat'; }
  else if (c.y > 1480 || c.x < -120 || c.x > 1120 || c.y < -150) { s.fail = 1; s.t = 0; s.ev = 'fail'; }
}
function ctCut(s, x1, y1, x2, y2) { /* coupe les cordes traversées par le geste */
  let n = 0; const X = (ax, ay, bx, by, cx, cy, dx, dy) => { const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (!d) return false; const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; };
  for (const r of s.ropes) { if (!r.on) continue; const P = r.pts; for (let i = 0; i < P.length - 1; i++) if (X(x1, y1, x2, y2, P[i].x, P[i].y, P[i + 1].x, P[i + 1].y)) { r.brk = i; r.on = 0; n++; break; } }
  return n;
}
function ctPop(s, x, y) { if (s.inB && Math.hypot(x - s.c.x, y - s.c.y) < 110) { s.inB = 0; s.ev = 'pop'; return true; } return false; }
function ctStar(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * 0.45 : r, an = -Math.PI / 2 + (k * Math.PI) / 5; c.lineTo(Math.cos(an) * q, Math.sin(an) * q); } c.closePath(); const g = c.createRadialGradient(-r * 0.2, -r * 0.3, 2, 0, 0, r); g.addColorStop(0, '#fff8c4'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, '#e08a00'); c.fillStyle = g; c.fill(); c.strokeStyle = '#a85d00'; c.lineWidth = 3; c.stroke(); c.restore(); }
const CT_DT = 1 / 120;
function ctGen() { /* niveau aléatoire, toujours faisable avec 3 étoiles : on joue une solution au hasard, puis on pose le petit monstre et les étoiles sur la trajectoire */
  for (let tries = 0; tries < 300; tries++) {
    const cx = rnd(260, 740), cy = rnd(380, 600), nR = pick([1, 1, 2, 2, 2, 3]), ropes = [];
    for (let i = 0; i < nR; i++) { const ax = rnd(80, 920), ay = rnd(110, cy - 130), d = Math.hypot(cx - ax, cy - ay); if (d < 150 || d > 560) { i--; if (ropes.length > 20) break; continue; } ropes.push([Math.round(ax), Math.round(ay), Math.round(d + rnd(0, 35))]); }
    const L = { ropes, candy: [cx, cy], stars: [], nom: [-9999, -9999], bubbles: [], pins: [] };
    if (Math.random() < 0.3) L.bubbles.push([rnd(150, 850), rnd(cy + 220, 1220)]);
    if (Math.random() < 0.4) L.pins.push([rnd(160, 840), rnd(cy + 80, 1050), rnd(160, 240)]);
    /* une suite d'actions au hasard */
    const acts = []; let t = rnd(0.2, 2.2); for (let i = 0; i < nR + L.pins.length; i++) { acts.push({ t, k: 'cut' }); t += rnd(0.25, 1.4); } if (L.bubbles.length) acts.push({ t: t + rnd(0.3, 2.5), k: 'pop', late: 1 });
    const run = (L2, rec) => { const s = ctNew(L2), path = []; let ai = 0, tFree = 1e9; for (let f = 0; f < 120 * 8; f++) { const tt = f * CT_DT; while (ai < acts.length && tt >= acts[ai].t) { const a = acts[ai++]; if (a.k === 'pop') ctPop(s, s.c.x, s.c.y); else { const r = s.ropes.find((r) => r.on); if (r) { r.on = 0; r.brk = 0; } } } if (tFree > 1e8 && !s.ropes.some((r) => r.on)) tFree = tt; ctStep(s, CT_DT); if (rec && f % 2 === 0) path.push({ x: s.c.x, y: s.c.y, t: tt, free: tt >= tFree }); if (s.done || s.fail) break; } return { s, path }; };
    const { path } = run(L, 1);
    const ok = (q) => q.x > 130 && q.x < 870 && q.y > 210 && q.y < 1270 && Math.hypot(q.x - cx, q.y - cy) > 380 && L.ropes.concat(L.pins).every((a) => Math.hypot(q.x - a[0], q.y - a[1]) > 140);
    const iFirst = path.findIndex((q) => Math.hypot(q.x - cx, q.y - cy) > 30); if (iFirst < 0) continue;
    const cand = path.map((q, i) => i).filter((i) => i > iFirst + 20 && ok(path[i])); if (cand.length < 4) continue;
    const iN = cand[Math.min(cand.length - 1, Math.floor(rnd(0.45, 1) * cand.length))];
    L.nom = [Math.round(path[iN].x), Math.round(path[iN].y + 30)];
    for (const f of [0.3, 0.55, 0.8]) { const q = path[Math.round(iFirst + (iN - iFirst) * f)]; L.stars.push([Math.round(q.x + rnd(-20, 20)), Math.round(q.y + rnd(-20, 20))]); }
    if (L.stars.some((a, i) => Math.hypot(a[0] - L.nom[0], a[1] - L.nom[1]) < 130 || L.stars.some((b, j) => j < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 100))) continue;
    const chk = run(L, 0).s; if (!chk.done || chk.got < 3) continue;
    acts.length = 0; const idle = run(L, 0).s; if (idle.done) continue; /* sans rien faire, ça ne doit pas marcher */
    L.bubbles = L.bubbles.map((b) => b.map(Math.round)); L.pins = L.pins.map((b) => b.map(Math.round)); L.candy = L.candy.map(Math.round);
    return L;
  }
  return CT_LV[ri(0, CT_LV.length - 1)];
}
function ctMon(c, x, y, s, T) { /* petit monstre violet à poils, maison (ouvre la bouche, mâchouille, boude) */
  const near = s.done || s.fail ? 0 : Math.max(0, 1 - Math.hypot(s.c.x - x, s.c.y - y) / 330), chew = s.done ? Math.sin(s.t * 13) : 0, sad = s.fail ? Math.min(1, s.t * 4) : 0;
  const bob = Math.sin(T * 3) * 4 + (s.done ? Math.abs(chew) * 3 : 0), by = y + bob;
  c.fillStyle = 'rgba(80,40,10,.35)'; c.beginPath(); c.ellipse(x, y + 66, 82, 18, 0, 0, TAU); c.fill();
  c.fillStyle = '#fff0c9'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * 30, by - 56); c.quadraticCurveTo(x + sx * 52, by - 100, x + sx * 40, by - 104); c.quadraticCurveTo(x + sx * 34, by - 80, x + sx * 14, by - 62); c.closePath(); c.fill(); }
  const g = c.createRadialGradient(x - 22, by - 30, 8, x, by, 82); g.addColorStop(0, '#c9a5ff'); g.addColorStop(0.6, '#9a63f0'); g.addColorStop(1, '#6a35c2'); c.fillStyle = g;
  c.beginPath(); for (let k = 0; k <= 36; k++) { const a = (k / 36) * TAU, fur = k % 2 ? 66 : 72, sq = s.done ? 1 + Math.abs(chew) * 0.06 : 1; c.lineTo(x + Math.cos(a) * fur * sq, by + Math.sin(a) * fur * (0.92 / sq) + (Math.sin(a) > 0 ? 6 : 0)); } c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(x, by + 22, 40, 30, 0, 0, TAU); c.fill();
  for (const sx of [-1, 1]) { c.fillStyle = '#6a35c2'; rr(c, x + sx * 34 - 9, by + 54, 18, 20, 8); c.fill(); }
  /* yeux */
  const lx = clamp((s.c.x - x) * 0.012, -5, 5), ly = clamp((s.c.y - y) * 0.012, -5, 5);
  for (const sx of [-1, 1]) { const ex = x + sx * 24, ey = by - 18;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 17, s.done && chew > 0.3 ? 5 : 20, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,20,90,.5)'; c.lineWidth = 2; c.stroke();
    if (!(s.done && chew > 0.3)) { c.fillStyle = '#2a1640'; c.beginPath(); c.arc(ex + (sad ? 0 : lx), ey + (sad ? 6 : ly) + 2, 9, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + lx - 3, ey + ly - 3, 3.5, 0, TAU); c.fill(); }
    if (sad) { c.strokeStyle = '#3d1a66'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - sx * 16, ey - 20 - sad * 2); c.lineTo(ex + sx * 12, ey - 28 + sad * 8); c.stroke(); } }
  c.fillStyle = 'rgba(255,120,170,.55)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(x + sx * 46, by + 10, 11, 7, 0, 0, TAU); c.fill(); }
  /* bouche */
  const mx = x, my = by + 24;
  if (sad) { c.strokeStyle = '#3d1a66'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(mx, my + 18, 18, -2.5, -0.64); c.stroke();
    const k = (s.t * 0.8) % 1; c.fillStyle = 'rgba(120,200,255,.9)'; c.beginPath(); c.ellipse(x - 30, by - 2 + k * 40, 5, 8, 0, 0, TAU); c.fill(); }
  else if (s.done) { const o = Math.max(0, chew) * 12 + 4; c.fillStyle = '#5a1030'; c.beginPath(); c.ellipse(mx, my, 20, o, 0, 0, TAU); c.fill(); for (const sx of [-1, 1]) { c.fillStyle = '#b07ef7'; c.beginPath(); c.arc(x + sx * 40, by + 22, 12 + Math.abs(chew) * 4, 0, TAU); c.fill(); }
    if (s.t < 2) for (let k = 0; k < 4; k++) { const a = s.t * 6 + k * 1.6, r = 30 + ((s.t * 60 + k * 15) % 40); c.fillStyle = k % 2 ? '#ff3b5c' : '#fff'; c.fillRect(mx + Math.cos(a) * r, my - 10 + Math.sin(a) * r * 0.5, 6, 6); } }
  else { const o = 6 + near * 34; c.fillStyle = '#5a1030'; c.beginPath(); c.ellipse(mx, my, 16 + near * 16, o, 0, 0, TAU); c.fill();
    if (near > 0.15) { c.fillStyle = '#ff7aa8'; c.beginPath(); c.ellipse(mx, my + o * 0.5, 12 + near * 8, o * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; rr(c, mx - 9, my - o, 8, 9, 2); c.fill(); rr(c, mx + 2, my - o, 8, 9, 2); c.fill(); }
    else { c.strokeStyle = '#3d1a66'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(mx, my - 10, 14, 0.5, Math.PI - 0.5); c.stroke(); } }
}
function ctFmt(t) { const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(1) + (m ? '' : ' s'); }
const CT_M = 5;
defGame({
  id: 'coupecorde', name: 'Coupe la corde', icon: '🍭', cat: 'strategie', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#f6d365', '#c97b3a'],
  tag: 'Nourris le petit monstre, au plus vite',
  how: 'Le bonbon pend à des cordes : coupe-les d’un coup de doigt (glisse à travers) pour le faire tomber dans la bouche du petit monstre. Ramasse les étoiles au passage ! Une bulle fait remonter le bonbon : touche-le pour l’éclater. Les cercles en pointillés attrapent le bonbon avec une nouvelle corde. Seul : enchaîne les niveaux, avec de moins en moins de temps pour chacun ; si le temps est écoulé, tu rejoues ce niveau (ta progression est gardée). Raté ? La manche recommence (le chrono continue). 5 manches, toutes différentes et tirées au hasard, les mêmes pour tout le monde : le temps total le plus court gagne.',
  init(st) { st.H = stretchH(16, 2.0); if (st.players.length === 1 && E.mode !== 'online') st.target = 1e9; },
  round(st) { const base = this.solo(st) ? Math.max(0, DB.ctLv || 0) : 0, keep = st.lvls && st.lvls[base]; st.lvls = []; st.lvls[base] = this.solo(st) && keep ? keep : ctGen(); /* seul : après un échec, exactement le même niveau */ st.left = 420; st.ptr = {}; st.players.forEach((p) => { Object.assign(p, { lv: base, stars: 0, fin: 0, time: 0, acc: 0, sim: null, trail: [], lt: 0, _t: this.botT(p) }); }); }, /* seul : on reprend au niveau où l'on a perdu */
  solo(st) { return st.players.length === 1 && E.mode !== 'online'; },
  lim(lv) { return Math.max(14, 45 - lv * 2.5); }, /* seul : temps maximum par niveau, de plus en plus court */
  botT(p) { return rnd(...[[0, 0], [18, 32], [12, 21], [9, 15]][p.bot || 0]); },
  views(st) { /* rectangles d'affichage des joueurs humains visibles sur cet écran */
    const H = st.H || 1000, top = 150, multi = E.mode === 'local' && humansLocal(st) > 1;
    const seats = multi ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [pzViewSeat(st)].filter((s) => s >= 0);
    const n = seats.length; return seats.map((s, i) => { const w = 1000 / n, h = H - top - 20, k = Math.min(w / 1000, h / 1400); return { s, k, x: i * w + (w - 1000 * k) / 2, y: top + (h - 1400 * k) / 2, w, i }; });
  },
  finishLv(st, p, got) {
    p.stars += got; p.lv++; p.trail = []; p.lt = 0;
    if (this.solo(st)) { if (!st.lvls[p.lv]) st.lvls[p.lv] = ctGen(); try { DB.ctLv = p.lv; saveDB(); } catch (e) {} p.sim = ctNew(st.lvls[p.lv]); return; }
    if (p.lv >= CT_M) { p.fin = 1; fx('big'); }
    else p.sim = p.bot ? null : ctNew(st.lvls[p.lv]);
    if (st.players.every((q) => q.fin)) this.over(st);
  },
  over(st) {
    const rank = (p) => (CT_M - p.lv) * 1e5 + p.time, best = Math.min(...st.players.map(rank)), ws = st.players.filter((p) => rank(p) === best).map((p) => p.seat), p = st.players[ws[0]];
    win(st, ws, st.players.length === 1 ? 'Total : ' + ctFmt(p.time) + ' · ' + p.stars + ' ⭐' : pname(st, ws[0]) + ' : ' + (p.fin ? ctFmt(p.time) + ' au total' : p.lv + ' manches'), 4);
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || st.left === undefined) return;
    if (st.lvls.length < CT_M) st.lvls.push(ctGen()); /* une manche de plus préparée à chaque image */
    if (this.solo(st)) { const p = st.players[0]; if (p.sim) p.lt += dt; if (p.lt > this.lim(p.lv)) { const n = p.lv; let rec = ''; try { if (n > (DB.ctRec || 0)) { DB.ctRec = n; saveDB(); rec = ' · nouveau record !'; } else rec = ' · record ' + (DB.ctRec || 0); } catch (e) {} p.sim = null; st.left = undefined; win(st, [], '⏰ Temps écoulé au niveau ' + (n + 1) + ' · on le rejoue' + rec, 3.4, false); return; } }
    else st.left -= dt; const V = this.views(st);
    for (const p of st.players) if (!p.bot && !p.sim && !p.fin && st.lvls[p.lv]) p.sim = ctNew(st.lvls[p.lv]);
    for (const ev of raw || []) {
      let s = ev.seat; if (s < 0) { const multi = E.mode === 'local' && humansLocal(st) > 1; s = multi ? colSeat(st, ev) : (st.players.find((p) => !p.bot) || {}).seat ?? -1; }
      if (s < 0) continue; const p = st.players[s]; if (!p || p.bot || !p.sim) continue;
      const v = V.find((q) => q.s === s), k = v ? v.k : Math.min(1, ((st.H || 1000) - 170) / 1400), ox = v ? v.x : (1000 - 1000 * k) / 2, oy = v ? v.y : 150;
      const x = (ev.x - ox) / k, y = (ev.y - oy) / k, key = s + ':' + ev.id;
      if (ev.ty === 'd') { st.ptr[key] = { x, y }; if (ctPop(p.sim, x, y)) fx('pop'); continue; }
      const q = st.ptr[key]; if (!q) continue;
      if (ev.ty === 'm') { if (ctCut(p.sim, q.x, q.y, x, y)) fx('swish'); q.x = x; q.y = y; p.trail.push({ x, y, t: 0.25 }); }
      if (ev.ty === 'u') delete st.ptr[key];
    }
    for (const p of st.players) {
      if (p.fin) continue;
      if (p.bot) { p.time += dt; p._t -= dt; if (p._t <= 0) { this.finishLv(st, p, ri(1, 3)); p._t = this.botT(p); if (st.phase !== 'play') return; } continue; }
      const s = p.sim; if (!s) continue; if (!s.done) p.time += dt;
      p.acc += dt; while (p.acc >= CT_DT) { p.acc -= CT_DT; ctStep(s, CT_DT); } /* pas fixe : même physique que le générateur */
      if (s.ev) { fx({ star: 'good', eat: 'chomp', fail: 'bad', bubble: 'pop', pin: 'tick', pop: 'pop' }[s.ev] || 'tap'); s.ev = null; }
      if (s.done && s.t > 1.6) { this.finishLv(st, p, s.got); if (st.phase !== 'play') return; }
      else if (s.fail && s.t > 1.5) { p.sim = ctNew(st.lvls[p.lv]); p.trail = []; }
      for (const q of p.trail) q.t -= dt; p.trail = p.trail.filter((q) => q.t > 0);
    }
    if (st.left <= 0) this.over(st);
  },
  drawLv(c, st, p, v) {
    const s = p.sim, L = s.L, T = st.time || 0; c.save(); c.beginPath(); c.rect(v.i * v.w, 140, v.w, (st.H || 1000) - 140); c.clip(); c.translate(v.x, v.y); c.scale(v.k, v.k);
    { const g = c.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#e9c48a'); g.addColorStop(1, '#c38d52'); c.fillStyle = g; rr(c, 0, 0, 1000, 1400, 40); c.fill(); c.strokeStyle = 'rgba(120,70,20,.25)'; c.lineWidth = 3; for (let y = 60; y < 1400; y += 90) { c.beginPath(); c.moveTo(20, y); c.lineTo(980, y); c.stroke(); } c.strokeStyle = 'rgba(90,50,10,.45)'; c.lineWidth = 8; rr(c, 4, 4, 992, 1392, 38); c.stroke(); }
    for (const q of s.pins) { if (q.used) continue; c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([14, 12]); c.lineWidth = 4; c.beginPath(); c.arc(q.x, q.y, q.r, T * 0.5, T * 0.5 + TAU); c.stroke(); c.setLineDash([]); }
    for (const q of s.stars) { if (q.got) continue; const pulse = 1 + 0.08 * Math.sin(T * 4 + q.x); c.fillStyle = 'rgba(255,230,120,.25)'; c.beginPath(); c.arc(q.x, q.y, 62 * pulse, 0, TAU); c.fill(); ctStar(c, q.x, q.y, 42 * pulse, Math.sin(T * 2 + q.y) * 0.2); }
    c.save(); c.translate(L.nom[0], L.nom[1]); c.scale(1.3, 1.3); c.translate(-L.nom[0], -L.nom[1]); ctMon(c, L.nom[0], L.nom[1], s, T); c.restore();
    for (const r of s.ropes) {
      const P = r.pts, part = (a, b) => { if (b <= a) return; c.beginPath(); c.moveTo(P[a].x, P[a].y); for (let i = a + 1; i <= b; i++) c.lineTo(P[i].x, P[i].y); c.strokeStyle = '#6b3d14'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#c98a45'; c.setLineDash([10, 10]); c.lineWidth = 6; c.stroke(); c.setLineDash([]); };
      c.lineCap = 'round'; c.lineJoin = 'round'; if (r.brk >= 0) { part(0, r.brk); part(r.brk + 1, P.length - 1); } else part(0, P.length - 1);
      c.fillStyle = '#5d6470'; c.beginPath(); c.arc(r.ax, r.ay, 20, 0, TAU); c.fill(); c.fillStyle = '#c8ced8'; c.beginPath(); c.arc(r.ax - 3, r.ay - 3, 13, 0, TAU); c.fill(); c.strokeStyle = '#5d6470'; c.lineWidth = 3; c.beginPath(); c.moveTo(r.ax - 8, r.ay - 3); c.lineTo(r.ax + 6, r.ay - 3); c.stroke();
    }
    for (const q of s.pins) { c.fillStyle = q.used ? '#5d6470' : '#8a93a2'; c.beginPath(); c.arc(q.x, q.y, 18, 0, TAU); c.fill(); }
    for (const b of s.bub) if (b.on) { c.fillStyle = 'rgba(180,230,255,.25)'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y + Math.sin(T * 2) * 6, 64, 0, TAU); c.fill(); c.stroke(); }
    if (!s.done) { const { x, y } = s.c, a = T * 1.5; c.fillStyle = '#ffd84a'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * 30, y); c.lineTo(x + sx * 62, y - 22); c.lineTo(x + sx * 58, y + 24); c.closePath(); c.fill(); }
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ff3b5c'; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 0, 22, k * 2.1, k * 2.1 + 1.1); c.stroke(); } c.restore();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - 12, y - 16, 12, 6, -0.6, 0, TAU); c.fill();
      if (s.inB) { c.fillStyle = 'rgba(180,230,255,.3)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 68, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - 24, y - 34, 16, 7, -0.6, 0, TAU); c.fill(); } }
    if (p.trail.length > 1) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); p.trail.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); }
    c.restore();
    const cx = v.i * v.w + v.w / 2, fs = Math.max(22, 40 * Math.min(1, v.k * 1.4)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${fs}px ${FONT}`; c.fillStyle = '#5a2f0c';
    c.fillText((this.solo(st) ? 'Niveau ' + (p.lv + 1) + '  ·  ⏳ ' + Math.max(0, Math.ceil(this.lim(p.lv) - p.lt)) + ' s' : 'Manche ' + (p.lv + 1) + '/' + CT_M + '  ·  ⏱ ' + ctFmt(p.time)) + '  ·  ' + '★'.repeat(s.got) + '☆'.repeat(3 - s.got), cx, v.y + 50 * v.k + fs / 2);
  },
  draw(c, st) {
    const H = st.H || 1000; bgGrad(c, '#f6d79a', '#a8642c'); if (st.left === undefined) return;
    for (const v of this.views(st)) { const p = st.players[v.s]; if (p.sim) this.drawLv(c, st, p, v); else if (p.fin) { c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('Terminé en ' + ctFmt(p.time) + ' !', v.i * v.w + v.w / 2, H / 2); c.font = `800 30px ${FONT}`; c.fillText('On attend les autres…', v.i * v.w + v.w / 2, H / 2 + 60); } }
    hudPills(c, st, (p) => (p.fin ? '🏁 ' : 'M' + (p.lv + 1) + ' ') + ctFmt(p.time), 110);
  },
});

/* ===================== TRI DES COULEURS (Water Sort Puzzle) ===================== */
const WS_CAP = 4, WS_M = 5, WS_NC = [4, 5, 6, 7, 8];
const WS_COL = ['#ff3b4a', '#ff9f1c', '#ffd93d', '#3ddc84', '#1ec8e8', '#3b6bff', '#a855f7', '#ff6fb5', '#9a6232', '#b8f03c'];
function wsTop(t) { return t.length ? t[t.length - 1] : -1; }
function wsRun(t) { let n = 0; const c = wsTop(t); for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++; return n; }
function wsCan(T, a, b) { if (a === b) return 0; const A = T[a], B = T[b]; if (!A.length || B.length >= WS_CAP) return 0; if (B.length && wsTop(B) !== wsTop(A)) return 0; return Math.min(wsRun(A), WS_CAP - B.length); }
function wsFull(t) { return t.length === WS_CAP && wsRun(t) === WS_CAP; }
function wsWon(T) { return T.every((t) => !t.length || wsFull(t)); }
function wsSolve(T0, lim) { /* recherche en profondeur : vérifie que le niveau tiré au hasard a bien une solution */
  const seen = new Set(); let n = 0; const key = (T) => T.map((t) => t.join('')).sort().join('|');
  const go = (T) => { if (wsWon(T)) return true; if (++n > lim) return false; const k = key(T); if (seen.has(k)) return false; seen.add(k);
    for (let a = 0; a < T.length; a++) { const A = T[a]; if (!A.length || wsFull(A)) continue; const r = wsRun(A);
      for (let b = 0; b < T.length; b++) { const m = wsCan(T, a, b); if (!m || (!T[b].length && r === A.length)) continue;
        const N = T.map((t) => t.slice()); for (let i = 0; i < m; i++) N[b].push(N[a].pop()); if (go(N)) return true; if (n > lim) return false; } }
    return false; };
  return go(T0) ? Math.max(1, n) : 0; }
const WS_N = 50;
function wsNC(n) { return n <= 3 ? 3 : n <= 7 ? 4 : n <= 12 ? 5 : n <= 18 ? 6 : n <= 25 ? 7 : n <= 32 ? 8 : n <= 40 ? 9 : 10; }
function wsRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const WS_CACHE = {};
function wsGen(num) { /* niveau n° num (1 à 50) : toujours le même puzzle pour un numéro donné, vérifié soluble */
  if (WS_CACHE[num]) return WS_CACHE[num];
  const R = wsRng(num * 7919 + 1234), nc = wsNC(num), pal = WS_COL.map((_, i) => i).sort(() => R() - 0.5).slice(0, nc);
  let want = num <= 8 ? 1 : num <= 20 ? 2 : 4;
  let best = null, bestN = -1;
  for (let tries = 0; tries < 120 && (want > 0); tries++) {
    const u = []; for (let c = 0; c < nc; c++) for (let i = 0; i < WS_CAP; i++) u.push(c);
    for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; }
    const T = []; for (let t = 0; t < nc; t++) T.push(u.slice(t * WS_CAP, (t + 1) * WS_CAP)); T.push([], []);
    if (T.some((t) => t.length && wsRun(t) >= 3)) continue;
    const n = wsSolve(T.map((t) => t.slice()), 40000); if (!n) continue;
    if (n > bestN) { best = T; bestN = n; } if (--want === 0) break; /* aux niveaux avancés : on garde le plus coriace de plusieurs tirages */
  }
  if (!best) { best = []; for (let t = 0; t < nc; t++) best.push([t, (t + 1) % nc, t, (t + 1) % nc]); best.push([], []); }
  return (WS_CACHE[num] = { T: best, pal, num });
}
function wsPlan(st) { /* seul : on reprend la campagne là où on en est ; à plusieurs : 5 niveaux de difficulté croissante */
  const solo = st.players.filter((p) => !p.bot).length === 1 && E.mode !== 'online', start = Math.max(1, Math.min(WS_N, (DB.wsLv || 1)));
  if (solo && st.players.length === 1) { const a = []; for (let k = 0; k < WS_M; k++) a.push(start + k <= WS_N ? start + k : ri(10, WS_N)); return a; }
  return [ri(3, 9), ri(10, 19), ri(20, 29), ri(30, 39), ri(40, WS_N)];
}
function wsLay(n, cp) { /* positions des tubes : espace 1000 x 1400 (seul), 1000 x 900 (moitié d'écran) ou 1000 x 1800 (quart d'écran) */
  const tall = cp === 2, rows = tall ? 2 : n <= (cp ? 7 : 6) ? 1 : 2, per = Math.ceil(n / rows), sp = 920 / per, w = Math.min(132, sp * 0.62), h = tall ? 620 : cp ? (rows === 1 ? 520 : 300) : rows === 1 ? 640 : 450, bot = tall ? [820, 1570] : cp ? (rows === 1 ? [690] : [420, 780]) : rows === 1 ? [1080] : [680, 1215];
  const P = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / per), cnt = r === rows - 1 ? n - per * r : per, j = i - per * r; P.push({ x: 500 + (j - (cnt - 1) / 2) * sp, y: bot[r] }); }
  return { P, w, h, sp, bot: bot.slice(0, rows), U: (h - 46) / WS_CAP, VH: tall ? 1800 : cp ? 900 : 1400, cp };
}
function wsGlass(c, w, h, layers, ang, T, sel, done) { /* dessin d'un tube dans son repère (origine = fond, au centre) */
  const W = w / 2, U = (h - 46) / WS_CAP, path = () => { c.beginPath(); c.moveTo(-W, -h); c.lineTo(-W, -W); c.arc(0, -W, W, Math.PI, 0, true); c.lineTo(W, -h); };
  c.save(); path(); c.closePath(); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); c.clip();
  const tn = Math.tan(Math.max(-1.45, Math.min(1.45, ang))), bnd = (L, x) => -6 - L * U - tn * x;
  let lev = 0;
  layers.forEach((ly, i) => { if (ly.amt <= 0.001) return; const lo = lev, hi = lev + ly.amt; lev = hi; const top = i === layers.length - 1, wave = (x) => (top ? Math.sin(x * 0.12 + T * 4) * 2.5 : 0);
    c.beginPath(); c.moveTo(-W - 40, i === 0 ? 60 : bnd(lo, -W - 40)); for (let x = -W - 40; x <= W + 40; x += 8) c.lineTo(x, bnd(hi, x) + wave(x)); c.lineTo(W + 40, i === 0 ? 60 : bnd(lo, W + 40)); c.closePath();
    const g = c.createLinearGradient(0, bnd(hi, 0), 0, bnd(lo, 0)); g.addColorStop(0, ly.col); g.addColorStop(1, shade(ly.col, -0.25)); c.fillStyle = g; c.fill();
    if (top) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); for (let x = -W; x <= W; x += 6) x === -W ? c.moveTo(x, bnd(hi, x) + wave(x)) : c.lineTo(x, bnd(hi, x) + wave(x)); c.stroke(); } });
  if (lev > 0.3 && !done) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 3; k++) { const ph = (T * 0.35 + k * 0.33 + w * 0.01) % 1, yy = -6 - ph * lev * U; c.beginPath(); c.arc(Math.sin(T * 2 + k * 2) * W * 0.4, yy, 2.5 + k, 0, TAU); c.fill(); } }
  { const g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.3, 'rgba(255,255,255,.18)'); g.addColorStop(0.45, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = g; c.fillRect(-W, -h, w, h + 10); }
  c.restore();
  path(); c.strokeStyle = sel ? '#ffe680' : 'rgba(225,240,255,.85)'; c.lineWidth = sel ? 6 : 4; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.5)'; rr(c, -W + 7, -h + 22, 7, h - 70, 4); c.fill();
  c.fillStyle = sel ? '#ffe680' : 'rgba(235,245,255,.95)'; rr(c, -W - 8, -h - 6, w + 16, 14, 7); c.fill();
}
function shade(hex, k) { if (k === undefined) k = -0.55; /* même nom que l'ancienne version des billes (assombrit à 45 %) */ const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v + (k < 0 ? v * k : (255 - v) * k)))); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; }
const WS_D = [0.22, 0.34, 0.24]; /* durées : aller, verser, retour */
defGame({
  id: 'trieau', name: 'Tri des couleurs', icon: '🧪', cat: 'strategie', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#5ee7df', '#6a5af9'],
  tag: 'Range les couleurs, tube par tube',
  how: 'Touche un tube puis un autre pour y verser la couleur du dessus : même couleur ou tube vide, 4 doses par tube. Pas besoin d’attendre : tu peux enchaîner plusieurs versements en même temps, même dans le même tube. Range une seule couleur par tube ! ↶ annule, ⟲ recommence le niveau. Seul, tu enchaînes les 50 niveaux sans t’arrêter (ta progression est gardée). À plusieurs, tout le monde a les mêmes 5 niveaux, du plus facile au plus dur, et le temps total le plus court gagne.',
  init(st) { st.H = stretchH(16, 2.0); },
  round(st) { st.nums = wsPlan(st); st.lvls = [wsGen(st.nums[0])]; st.left = 1800; st.players.forEach((p) => Object.assign(p, { lv: 0, fin: 0, time: 0, T: null, hist: [], sel: -1, an: [], lift: [], cork: [], parts: [], wonT: -1, _t: (this._num = st.nums[0], this.botT(p, 0)) })); },
  botT(p, lv) { const r = [[0, 0], [45, 80], [28, 50], [18, 32]][p.bot || 0]; return rnd(r[0], r[1]) * (wsNC(this._num || 10) / 6); },
  views(st) { /* seul : tout l'écran ; à plusieurs sur un téléphone : moitiés face à face (ou 4 quarts), celles du haut retournées */
    const H = st.H || 1000, multi = E.mode === 'local' && humansLocal(st) > 1;
    const seats = multi ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [pzViewSeat(st)].filter((s) => s >= 0), n = seats.length;
    return seats.map((s, i) => { let R;
      if (n <= 1) R = { rx: 0, ry: 150, rw: 1000, rh: H - 160, rot: 0, VH: 1400 };
      else if (n === 2) { const hh = (H - 20) / 2; R = { rx: 0, ry: i === 0 ? 10 + hh : 10, rw: 1000, rh: hh, rot: i === 0 ? 0 : 1, VH: 900 }; }
      else { const hh = (H - 20) / 2, top = i >= 2, col = i % 2; R = { rx: col * 500, ry: top ? 10 : 10 + hh, rw: 500, rh: hh, rot: top ? 1 : 0, VH: 1800 }; }
      R.avoid = R.rot && R.rx === 0; R.k = Math.min(R.rw / 1000, R.rh / R.VH); R.x = R.rx + (R.rw - 1000 * R.k) / 2; R.y = R.ry + (R.rh - R.VH * R.k) / 2; R.s = s; R.i = i; return R; });
  },
  toLocal(v, x, y) { if (v.rot) { x = 2 * (v.rx + v.rw / 2) - x; y = 2 * (v.ry + v.rh / 2) - y; } return [(x - v.x) / v.k, (y - v.y) / v.k]; },
  inView(v, x, y) { return x >= v.rx && x < v.rx + v.rw && y >= v.ry && y < v.ry + v.rh; },
  load(st, p) { const L = st.lvls[p.lv]; p.T = L.T.map((t) => t.slice()); p.pal = L.pal; p.hist = []; p.sel = -1; p.an = []; p.lift = p.T.map(() => 0); p.cork = p.T.map(() => -1); p.wonT = -1; p.lay = wsLay(p.T.length, Math.min(2, this.views(st).length - 1)); },
  nextLv(st, p) { p.lv++;
    if (this.isSolo(st)) { /* seul : on enchaîne tous les niveaux */ while (st.nums.length <= p.lv) { const last = st.nums[st.nums.length - 1]; st.nums.push(last + 1 <= WS_N ? last + 1 : ri(25, WS_N)); } while (st.lvls.length <= p.lv) st.lvls.push(wsGen(st.nums[st.lvls.length])); this.load(st, p); return; }
    if (p.lv >= WS_M) { p.fin = 1; p.T = null; fx('big'); } else if (!p.bot) this.load(st, p); if (st.players.every((q) => q.fin)) this.over(st); },
  over(st) {
    const rank = (p) => (WS_M - p.lv) * 1e5 + p.time, best = Math.min(...st.players.map(rank)), ws = st.players.filter((p) => rank(p) === best).map((p) => p.seat), p = st.players[ws[0]];
    win(st, ws, st.players.length === 1 ? 'Total : ' + ctFmt(p.time) : pname(st, ws[0]) + ' : ' + (p.fin ? ctFmt(p.time) + ' au total' : p.lv + ' niveaux'), 4);
  },
  btns(p, v) { const L = p.lay, tall = L.cp === 2, av = v && v.avoid;
    if (!tall) return [{ x: 330, y: L.VH - 110, w: 280, h: 80, lab: '↶ Annuler', act: 'undo', fs: 38 }, { x: 670, y: L.VH - 110, w: 280, h: 80, lab: '⟲ Recommencer', act: 'reset', fs: 38 }];
    return [{ x: av ? 170 : 330, y: L.VH - 190, w: 210, h: 160, lab: '↶', act: 'undo', fs: 100 }, { x: av ? 420 : 670, y: L.VH - 190, w: 210, h: 160, lab: '⟲', act: 'reset', fs: 100 }]; },
  isSolo(st) { return st.players.length === 1 && E.mode !== 'online'; },
  busy(p, i) { return p.an.some((a) => a.a === i || a.b === i); },
  inAir(p, i) { return p.an.some((a) => a.a === i); }, /* tube en train de verser */
  recv(p, i) { return p.an.some((a) => a.b === i); },  /* tube en train de recevoir */
  tap(st, p, x, y, v) {
    if (p.wonT >= 0) return; const L = p.lay, B = this.btns(p, v), bh = (b) => Math.abs(x - b.x) < b.w / 2 + 10 && y > b.y - 10 && y < b.y + b.h + 10;
    if (B.some(bh)) { if (bh(B[0]) && p.hist.length && !p.an.length) { p.T = p.hist.pop(); p.cork = p.T.map((t, i) => (wsFull(t) ? p.cork[i] : -1)); p.sel = -1; fx('tap'); } else if (bh(B[1]) && !p.an.length) { this.load(st, p); fx('swish'); } return; }
    let hit = -1; L.P.forEach((q, i) => { if (Math.abs(x - q.x) < L.sp / 2 && y > q.y - L.h - 90 && y < q.y + 40) hit = i; });
    if (hit < 0) { p.sel = -1; return; }
    if (p.sel < 0) { if (p.T[hit].length && !this.busy(p, hit)) { p.sel = hit; fx('tap'); } return; }
    if (hit === p.sel) { p.sel = -1; return; }
    const m = wsCan(p.T, p.sel, hit);
    if (this.busy(p, p.sel)) { p.sel = -1; return; }
    if (!m || this.inAir(p, hit) || p.an.filter((a) => a.b === hit).length >= 3) { fx('bad'); p.shake = { i: hit, t: 0.35 }; if (p.T[hit].length && !this.busy(p, hit)) p.sel = hit; else p.sel = -1; return; }
    p.hist.push(p.T.map((t) => t.slice())); if (p.hist.length > 60) p.hist.shift();
    const slot = p.an.filter((a) => a.b === hit).length, col0 = wsTop(p.T[p.sel]); for (let i = 0; i < m; i++) p.T[hit].push(p.T[p.sel].pop()); /* le coup est joué tout de suite, l'animation suit */
    { /* place du tube verseur : côté naturel, sinon côté opposé s'il tient dans l'écran, sinon un cran plus haut */
      const L = p.lay, bx = L.P[hit].x, s0 = bx >= L.P[p.sel].x ? 1 : -1, fits = (sd) => (sd > 0 ? bx > L.h * 0.75 : bx < 1000 - L.h * 0.75), used = p.an.filter((a) => a.b === hit).map((a) => a.side + ':' + a.raise);
      const cands = [[s0, 0], [-s0, 0], [s0, 1], [-s0, 1], [s0, 2]].filter(([sd]) => fits(sd) || sd === s0), pick = cands.find(([sd, r]) => !used.includes(sd + ':' + r)) || [s0, 2];
      p.an.push({ a: p.sel, b: hit, m, col: col0, t: 0, done: 0, slot, side: pick[0], raise: pick[1] }); }
    p.sel = -1; fx('pop');
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || st.left === undefined) return;
    if (st.lvls.length < WS_M) st.lvls.push(wsGen(st.nums[st.lvls.length]));
    if (!this.isSolo(st)) st.left -= dt; const V = this.views(st);
    for (const p of st.players) if (!p.bot && !p.T && !p.fin && st.lvls[p.lv]) this.load(st, p);
    for (const ev of raw || []) {
      if (ev.ty !== 'd') continue;
      let v = null; if (ev.seat >= 0) v = V.find((q) => q.s === ev.seat) || spSolo(st, ev.seat, [1400]); /* joueur distant : sa vue plein écran */ else v = V.length > 1 ? V.find((q) => this.inView(q, ev.x, ev.y)) : V[0];
      if (!v) continue; const p = st.players[v.s]; if (!p || p.bot || !p.T) continue;
      const [x, y] = this.toLocal(v, ev.x, ev.y); this.tap(st, p, x, y, v);
    }
    for (const p of st.players) {
      if (p.fin) continue;
      if (p.bot) { p.time += dt; p._t -= dt; if (p._t <= 0) { this.nextLv(st, p); p._t = p.fin ? 0 : (this._num = st.nums[p.lv], this.botT(p, p.lv)); if (st.phase !== 'play') return; } continue; }
      if (!p.T) continue;
      if (p.wonT < 0) p.time += dt;
      p.lift = p.T.map((_, i) => { const tg = i === p.sel ? 1 : 0, cur = p.lift[i] || 0; return cur + (tg - cur) * Math.min(1, dt * 14); });
      for (const a of p.an) { a.t += dt; if (!a.done && a.t >= WS_D[0] + WS_D[1]) { a.done = 1;
          if (wsFull(p.T[a.b]) && !p.an.some((o) => o !== a && o.b === a.b && !o.done)) { p.cork[a.b] = 0; fx('good'); const q = p.lay.P[a.b]; for (let i = 0; i < 26; i++) p.parts.push({ x: q.x, y: q.y - p.lay.h - 10, vx: rnd(-260, 260), vy: rnd(-520, -150), col: i % 3 ? WS_COL[p.pal[a.col]] : '#fff8c8', t: rnd(0.7, 1.2), r: rnd(4, 9) }); } } }
      p.an = p.an.filter((a) => a.t < WS_D[0] + WS_D[1] + WS_D[2]);
      p.cork = p.cork.map((c0) => (c0 >= 0 ? c0 + dt : c0)); if (p.shake) { p.shake.t -= dt; if (p.shake.t <= 0) p.shake = null; }
      for (const q of p.parts) { q.t -= dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } p.parts = p.parts.filter((q) => q.t > 0);
      if (p.wonT < 0 && !p.an.length && wsWon(p.T)) { p.wonT = 0; fx('big'); { const num = st.nums[p.lv]; if (st.players.length === 1 && E.mode !== 'online' && num >= (DB.wsLv || 1)) { DB.wsLv = Math.min(WS_N + 1, num + 1); saveDB(); } } for (let i = 0; i < 60; i++) p.parts.push({ x: rnd(100, 900), y: rnd(-40, 100), vx: rnd(-120, 120), vy: rnd(0, 300), col: WS_COL[ri(0, 9)], t: rnd(1.2, 2), r: rnd(5, 10), conf: 1 }); }
      if (p.wonT >= 0) { p.wonT += dt; if (p.wonT > 1.8) { this.nextLv(st, p); if (st.phase !== 'play') return; } }
    }
    if (st.left <= 0) this.over(st);
  },
  drawLv(c, st, p, v) {
    const T = st.time || 0, L = p.lay, sea = seaTheme(), col = (i) => WS_COL[p.pal[i]];
    c.save(); c.beginPath(); c.rect(v.rx, v.ry, v.rw, v.rh); c.clip(); if (v.rot) { c.translate(v.rx + v.rw / 2, v.ry + v.rh / 2); c.rotate(Math.PI); c.translate(-(v.rx + v.rw / 2), -(v.ry + v.rh / 2)); } c.translate(v.x, v.y); c.scale(v.k, v.k);
    if (L.cp) { c.fillStyle = 'rgba(255,255,255,.05)'; rr(c, 10, 10, 980, L.VH - 20, 40); c.fill(); c.strokeStyle = SEATS[v.s].c; c.lineWidth = 6; c.stroke(); }
    /* étagères */
    for (const y of L.bot) { const g = c.createLinearGradient(0, y, 0, y + 34); g.addColorStop(0, sea && sea.k === 'halloween' ? '#4a3a52' : '#c9925a'); g.addColorStop(1, sea && sea.k === 'halloween' ? '#1e1424' : '#6e4520'); c.fillStyle = g; rr(c, 30, y + 6, 940, 30, 10); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(50, y + 36, 900, 10);
      if (sea && sea.snow) seaSnowCap(c, 500, y + 8, 930, 12); if (sea && sea.k === 'halloween') { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; for (const sx of [40, 960]) { c.beginPath(); for (let r = 14; r < 60; r += 14) { c.moveTo(sx + (sx < 500 ? r : -r), y + 6); c.quadraticCurveTo(sx + (sx < 500 ? r * 0.7 : -r * 0.7), y - r * 0.7, sx, y + 6 - r); } c.stroke(); } } }
    if (sea && sea.garland) seaGarland(c, 40, 960, L.cp ? 80 : 105, T, sea.garland, 22);
    if (sea && sea.deco && L.cp !== 2) { const yd = L.VH - 70; c.globalAlpha = 0.9; emoji(c, sea.deco, 70, yd, 56, Math.sin(T * 1.5) * 0.15); emoji(c, sea.deco, 930, yd, 56, -Math.sin(T * 1.5) * 0.15); c.globalAlpha = 1; }
    const anOf = (i) => p.an.find((a) => a.a === i), pf = (a) => (a.done ? 1 : Math.max(0, Math.min(1, (a.t - WS_D[0]) / WS_D[1])));
    const layers = (i) => { const arr = p.T[i].map((ci) => ({ col: col(ci), amt: 1 }));
      let rem = 0; for (const a of p.an) if (a.b === i) rem += a.m * (1 - pf(a)); /* ce qui n'est pas encore arrivé */
      for (let k = arr.length - 1; k >= 0 && rem > 0; k--) { const d = Math.min(arr[k].amt, rem); arr[k].amt -= d; rem -= d; }
      const out = anOf(i); if (out && !out.done) arr.push({ col: col(out.col), amt: out.m * (1 - pf(out)) }); /* ce qui reste à verser */
      return arr.filter((q) => q.amt > 0.001); };
    const dispLv = (i) => layers(i).reduce((s0, q) => s0 + q.amt, 0);
    const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    const order = L.P.map((_, i) => i).sort((a, b) => (anOf(a) ? 1 : 0) - (anOf(b) ? 1 : 0)); /* les tubes qui versent passent devant */
    for (const i of order) {
      const q = L.P[i], a = anOf(i), sh = p.shake && p.shake.i === i ? Math.sin(p.shake.t * 60) * 8 * p.shake.t / 0.35 : 0, lift = (p.lift[i] || 0) * 50, done = p.cork[i] >= 0;
      if (!a) { c.save(); c.translate(q.x + sh, q.y - lift); wsGlass(c, L.w, L.h, layers(i), 0, T + i, i === p.sel, done);
        if (done) { const u = Math.min(1, p.cork[i] / 0.35), y0 = -L.h - 60 * (1 - u); c.fillStyle = '#a8703c'; rr(c, -L.w * 0.32, y0 - 30, L.w * 0.64, 36, 8); c.fill(); c.fillStyle = '#c99257'; rr(c, -L.w * 0.32, y0 - 30, L.w * 0.64, 10, 5); c.fill();
          if (sea && sea.cork) emoji(c, sea.cork, 0, y0 - 46, 40 * u, Math.sin(T * 3 + i) * 0.2); else { c.globalAlpha = 0.6 + 0.4 * Math.sin(T * 5 + i); emoji(c, '✨', 0, y0 - 44, 30 * u, 0); c.globalAlpha = 1; }
          if (sea && sea.snow) seaSnowCap(c, 0, y0 - 28, L.w * 0.7, 10); }
        c.restore(); continue; }
      /* tube en train de verser : pivot sur le bec, au-dessus du tube cible */
      const b = L.P[a.b], s = a.side || (b.x >= q.x ? 1 : -1), nLeft = dispLv(i), angP = s * (1.05 + 0.4 * (1 - nLeft / WS_CAP));
      const u = a.t < WS_D[0] ? ease(a.t / WS_D[0]) : a.t < WS_D[0] + WS_D[1] ? 1 : 1 - ease((a.t - WS_D[0] - WS_D[1]) / WS_D[2]);
      const hx = q.x + s * L.w / 2, hy = q.y - L.h - 50, tx = b.x - s * 4, ty = b.y - L.h - 70 - (a.raise || 0) * 120, px = hx + (tx - hx) * u, py = hy + (ty - hy) * u, ang = angP * u;
      if (a.t > WS_D[0] && a.t < WS_D[0] + WS_D[1]) { const cl = col(a.col), lvB = dispLv(a.b), y2 = b.y - 6 - lvB * L.U; c.strokeStyle = cl; c.lineCap = 'round'; c.lineWidth = 12 + Math.sin(T * 30) * 2; c.beginPath(); c.moveTo(px, py + 4); c.quadraticCurveTo(px + s * 6, (py + y2) / 2, b.x, y2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.stroke(); c.fillStyle = cl; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(b.x + Math.sin(T * 20 + k * 2) * 18, y2 - 6 - Math.abs(Math.sin(T * 15 + k)) * 14, 4, 0, TAU); c.fill(); } }
      c.save(); c.translate(px, py); c.rotate(ang); c.translate(-s * L.w / 2, L.h); wsGlass(c, L.w, L.h, layers(i), ang, T + i, false, false); c.restore();
    }
    for (const q of p.parts) { c.globalAlpha = Math.min(1, q.t * 2); c.fillStyle = q.col; if (q.conf) { c.save(); c.translate(q.x, q.y); c.rotate(q.t * 8); c.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); c.restore(); } else { c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); } } c.globalAlpha = 1;
    /* boutons */
    for (const b of this.btns(p, v)) { const ok = b.act !== 'undo' || p.hist.length > 0, bx = b.x, by = b.y, lab = b.lab; c.fillStyle = ok ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.07)'; rr(c, bx - b.w / 2, by, b.w, b.h, Math.min(40, b.h / 2)); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.stroke(); c.fillStyle = ok ? '#fff' : 'rgba(255,255,255,.4)'; c.font = `900 ${b.fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, bx, by + b.h / 2 + 2); }
    if (p.wonT >= 0) { const u = Math.min(1, p.wonT / 0.35); c.save(); c.translate(500, L.VH * 0.42); c.scale(0.6 + 0.4 * u, 0.6 + 0.4 * u); c.globalAlpha = u; c.font = `900 110px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeText('Bravo !', 0, 0); c.fillStyle = '#ffe680'; c.fillText('Bravo !', 0, 0); c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${L.cp === 2 ? 62 : L.cp ? 50 : 44}px ${FONT}`; c.fillStyle = '#fff';
    c.fillText((L.cp ? pname(st, v.s) + '  ·  ' : '') + 'Niveau ' + st.nums[p.lv] + (this.isSolo(st) ? '' : ' (' + (p.lv + 1) + '/' + WS_M + ')') + '  ·  ⏱ ' + ctFmt(p.time), 500, L.cp ? 32 : 30);
    c.restore();
  },
  draw(c, st) {
    const sea = seaTheme(); bgGrad(c, sea ? sea.bg[0] : '#2b2f7a', sea ? sea.bg[1] : '#0c0f2a'); if (st.left === undefined) return;
    { const T = st.time || 0, H = st.H || 1000; c.save(); for (let i = 0; i < 12; i++) { const x = (i * 211 + Math.sin(T * 0.2 + i) * 60 + 1000) % 1000, y = (i * 337) % H; c.fillStyle = `hsla(${(i * 47) % 360},90%,70%,.07)`; c.beginPath(); c.arc(x, y, 60 + (i % 4) * 30, 0, TAU); c.fill(); } c.restore(); }
    for (const v of this.views(st)) { const p = st.players[v.s]; if (p.T) this.drawLv(c, st, p, v); else if (p.fin) { c.save(); c.translate(v.rx + v.rw / 2, v.ry + v.rh / 2); if (v.rot) c.rotate(Math.PI); c.font = `900 ${v.rw < 600 ? 34 : 50}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('🏁 Terminé en ' + ctFmt(p.time), 0, 0); c.restore(); } }
    const V = this.views(st); if (V.length > 1) { const H = st.H || 1000, y = 10 + (H - 20) / 2, txt = st.players.map((p) => (p.fin ? '🏁' : (p.lv + 1) + '/' + WS_M)).join('  ');
      c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, 380, y - 24, 240, 48, 24); c.fill(); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; st.players.forEach((p, i) => { c.fillStyle = SEATS[p.seat].c; c.fillText(p.fin ? '🏁' : (p.lv + 1) + '/5', 500 + (i - (st.players.length - 1) / 2) * 56, y + 1); }); }
    if (V.length < 2) hudPills(c, st, (p) => (p.fin ? '🏁 ' : 'N' + st.nums[p.lv] + ' ') + ctFmt(p.time), 110);
  },
});
