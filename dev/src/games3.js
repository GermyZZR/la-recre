'use strict';
/* ===== Série 3 ===== */
function quadOf(seat) { return [BC[seat][0] ? 500 : 0, BC[seat][1] ? 500 : 0]; }
function humansLocal(st) { return st.players.filter((p) => !p.bot).length; }

/* ---------- 16. CHASSE AUX MOUCHES ---------- */
defGame({
  id: 'mouches', vcenter: true, name: 'Chasse aux mouches', icon: '🪰', cat: 'reflexes', min: 2, max: 4, target: 10,
  grad: ['#9be15d', '#2e8b57'],
  tag: 'Écrase, mais pas l’abeille',
  how: 'Quand une mouche se pose dans ton coin de table, appuie pour l’écraser (+1, la dorée vaut +3). Surtout pas l’abeille : −2 ! Le premier à 10 gagne.',
  round(st) { st.fl = []; st.nt = 0.8; st.lock = [0, 0, 0, 0]; st.sp = []; },
  update(st, dt, pr) {
    st.nt -= dt;
    if (st.nt <= 0 && st.fl.length < 3) {
      st.nt = rnd(0.5, 1.3);
      const r = Math.random(), k = r < 0.13 ? 'gold' : r < 0.3 ? 'bee' : 'fly';
      const s = pick(st.players).seat, [qx, qy] = quadOf(s);
      const e = ri(0, 3), sx = [-50, 1050, rnd(0, 1000), rnd(0, 1000)][e], sy = [rnd(0, 1000), rnd(0, 1000), -50, 1050][e];
      st.fl.push({ k, s, x: sx, y: sy, tx: qx + rnd(110, 390), ty: qy + rnd(110, 390), st: 'in', t: 0, lt: k === 'bee' ? rnd(1.0, 1.5) : rnd(0.65, 1.1) });
    }
    for (let i = 0; i < 4; i++) st.lock[i] = Math.max(0, st.lock[i] - dt);
    for (const f of st.fl) {
      if (f.st === 'in' || f.st === 'out') {
        const d = dist(f.x, f.y, f.tx, f.ty), sp = 620 * dt;
        if (d <= sp) { f.x = f.tx; f.y = f.ty; if (f.st === 'in') { f.st = 'land'; f.t = 0; const o = st.players[f.s]; if (o.bot) f.rx = f.k === 'bee' ? (Math.random() < [0, 0.25, 0.1, 0.03][o.bot] ? rnd(0.3, 0.6) : 99) : [0, rnd(0.45, 0.8), rnd(0.32, 0.5), rnd(0.22, 0.34)][o.bot]; } else f.dead = 1; }
        else { f.x += ((f.tx - f.x) / d) * sp + Math.sin(st.time * 30 + f.tx) * 2; f.y += ((f.ty - f.y) / d) * sp + Math.cos(st.time * 27) * 2; }
      } else if (f.st === 'land') {
        f.t += dt;
        if (st.players[f.s].bot && f.t >= f.rx) { pr.push(f.s); f.rx = 99; }
        if (f.t >= f.lt) { f.st = 'out'; f.tx = pick([-80, 1080]); f.ty = rnd(0, 1000); }
      }
    }
    for (const s of pr) {
      if (st.lock[s] > 0) continue;
      const f = st.fl.find((q) => q.st === 'land' && q.s === s && !q.dead);
      const p = st.players[s];
      if (!f) { st.lock[s] = 0.5; fx('tap'); continue; }
      f.dead = 1; st.sp.push({ x: f.x, y: f.y, t: 0.7, k: f.k });
      if (f.k === 'bee') { p.score = Math.max(0, p.score - 2); fx('bad'); }
      else { p.score += f.k === 'gold' ? 3 : 1; fx(f.k === 'gold' ? 'goal' : 'pop'); }
      if (p.score >= st.target) { win(st, [s], pname(st, s) + ' roi de la tapette !', 2.2, false); return; }
    }
    st.fl = st.fl.filter((f) => !f.dead);
    st.sp.forEach((q) => (q.t -= dt)); st.sp = st.sp.filter((q) => q.t > 0);
  },
  draw(c, st) {
    c.fillStyle = '#fff8ec'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = 'rgba(220,60,60,.13)';
    for (let i = 0; i < 1000; i += 100) { c.fillRect(i, 0, 50, 1000); c.fillRect(0, i, 1000, 50); }
    c.strokeStyle = 'rgba(160,40,40,.08)'; c.lineWidth = 1; for (let i = 0; i < 1000; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1000); c.stroke(); } // trame de la nappe
    { const v = c.createRadialGradient(500, 500, 300, 500, 500, 760); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(80,30,10,.2)'); c.fillStyle = v; c.fillRect(0, 0, 1000, 1000); }
    for (const p of st.players) { const [qx, qy] = quadOf(p.seat); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; rr(c, qx + 16, qy + 16, 468, 468, 30); c.stroke(); }
    if (st.sp) for (const q of st.sp) { c.globalAlpha = q.t / 0.7; emoji(c, q.k === 'bee' ? '😖' : '💥', q.x, q.y, 90); c.globalAlpha = 1; }
    if (st.fl) for (const f of st.fl) {
      const land = f.st === 'land';
      if (land) { c.strokeStyle = f.k === 'bee' ? '#ff3b47' : SEATS[f.s].c; c.lineWidth = 8; c.beginPath(); c.arc(f.x, f.y, 70 + Math.sin(st.time * 12) * 6, 0, TAU); c.stroke(); }
      if (f.k === 'gold') { c.fillStyle = 'rgba(255,200,40,.7)'; c.beginPath(); c.arc(f.x, f.y, 52, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(f.x + 8, f.y + 30, 34, 12, 0, 0, TAU); c.fill();
      emoji(c, f.k === 'bee' ? '🐝' : '🪰', f.x, f.y, land ? 96 : 70, land ? undefined : Math.sin(st.time * 20) * 0.4);
    }
  },
});

/* ---------- 17. TOTEM ---------- */
const TT_SH = ['●', '■', '▲', '★', '♥', '✚'], TT_COL = ['#e5484d', '#2f7ae5', '#22a85a', '#f2a20c'];
defGame({
  id: 'totem', vcenter: true, name: 'Totem', icon: '🗿', cat: 'cartes', min: 2, max: 4, target: 7, quick: true,
  grad: ['#b9814a', '#6b3f1d'],
  tag: 'Même forme ? Attrape !',
  how: 'Chacun a une carte devant lui. Si ta carte a la même FORME qu’une autre (même de couleur différente), appuie avant ton adversaire. Carte « TOUS » : le premier qui appuie gagne. Appuyer à tort coûte un point.',
  round(st) { st.cards = st.players.map(() => -1); st.ft = 0.9; st.ti = ri(0, st.players.length - 1); st.duel = []; st.all = false; st.lock = [0, 0, 0, 0]; st.since = 0; },
  update(st, dt, pr) {
    st.ft -= dt; st.since += dt;
    for (let i = 0; i < 4; i++) st.lock[i] = Math.max(0, st.lock[i] - dt);
    if (st.ft <= 0) {
      st.ti = (st.ti + 1) % st.players.length;
      const all = Math.random() < 0.1;
      st.cards[st.ti] = all ? 99 : ri(0, 5) * 4 + ri(0, 3);
      st.all = all; st.since = 0; st.ft = rnd(1.0, 1.5); fx('flip');
      st.duel = [];
      if (!all) {
        const sh = Math.floor(st.cards[st.ti] / 4);
        st.duel = st.players.filter((p) => st.cards[p.seat] >= 0 && st.cards[p.seat] < 99 && Math.floor(st.cards[p.seat] / 4) === sh).map((p) => p.seat);
        if (st.duel.length < 2) st.duel = [];
      }
      for (const p of st.players) if (p.bot) {
        const inv = st.all || st.duel.includes(p.seat);
        p._rt = inv ? (Math.random() < [0, 0.75, 0.88, 0.96][p.bot] ? [0, rnd(0.6, 0.95), rnd(0.45, 0.68), rnd(0.32, 0.48)][p.bot] : 99) : (Math.random() < [0, 0.06, 0.03, 0.01][p.bot] ? rnd(0.3, 0.8) : 99);
      }
    }
    for (const p of st.players) if (p.bot && st.since >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.lock[s] > 0) continue;
      if (st.all) { win(st, [s], pname(st, s) + ' attrape le totem !', 1.3); return; }
      if (st.duel.includes(s)) { win(st, [s], pname(st, s) + ' gagne le duel !', 1.3); return; }
      st.lock[s] = 1; st.players[s].score = Math.max(0, st.players[s].score - 1); fx('bad');
    }
  },
  draw(c, st) {
    bgGrad(c, '#3d6b3a', '#1c3a1c');
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 300; i++) c.fillRect((i * 397) % 1000, -(E.OY || 0) + (i * 613) % (1000 + 2 * (E.OY || 0)), 2, 7);
    { const g = c.createRadialGradient(480, 480, 20, 500, 500, 150); g.addColorStop(0, '#a07850'); g.addColorStop(1, '#5a3a1e'); c.fillStyle = g; c.beginPath(); c.arc(500, 500, 150, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,35,15,.5)'; c.lineWidth = 2; for (const r of [40, 75, 110, 140]) { c.beginPath(); c.arc(500, 500, r, 0, TAU); c.stroke(); } } // souche
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(500, 515, 95, 0, TAU); c.fill();
    emoji(c, '🗿', 500, 500, 150);
    if (!st.cards) return;
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.3), v = st.cards[p.seat];
      c.save(); c.translate(x, y); c.rotate(viewRot(p.seat));
      const hot = st.phase === 'play' && (st.duel.includes(p.seat) || (st.all && st.cards[p.seat] === 99));
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16;
      c.fillStyle = v < 0 ? '#7a4b2a' : '#fffdf7'; rr(c, -95, -125, 190, 250, 24); c.fill(); c.shadowBlur = 0;
      c.lineWidth = 10; c.strokeStyle = SEATS[p.seat].c; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (v === 99) { c.fillStyle = '#7b5cff'; c.font = `900 70px ${FONT}`; c.fillText('⇦⇨', 0, -20); c.font = `900 40px ${FONT}`; c.fillText('TOUS', 0, 60); }
      else if (v >= 0) { c.fillStyle = TT_COL[v % 4]; c.font = `130px ${FONT}`; c.fillText(TT_SH[Math.floor(v / 4)], 0, 8); }
      else emoji(c, p.bot ? '🤖' : p.emo, 0, 0, 80, 0);
      if (st.lock && st.lock[p.seat] > 0) emoji(c, '✋', 70, -100, 60, 0);
      c.restore();
    }
  },
});

/* ---------- 18. AIR HOCKEY ---------- */
const AH_A = [-Math.PI / 2, Math.PI / 2, 0, Math.PI], AH_GR = 215, AH_ZONE = 470, AH_MR = 84, AH_PR = 46, AH_GW = 190;
defGame({
  id: 'hockey', name: 'Air hockey', icon: '🏒', cat: 'agilite', min: 2, max: 4, target: 7, input: 'touch', netHz: 60,
  seatRot(s) { return E.st && E.st.players.length === 2 ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  // le maillet se place devant le doigt (vers le centre de la table) pour rester visible
  grip(st, s) { if (st.duo) return [0, s === 0 ? -AH_OFF : AH_OFF]; const [cx, cy] = BC[s], d = dist(cx, cy, 500, 500) || 1; return [(500 - cx) / d * AH_OFF, (500 - cy) / d * AH_OFF]; },
  ctrlPos(st, s) { const p = st.players[s], [ox, oy] = this.grip(st, s); return [p.mx - ox, p.my - oy]; },
  touchSeat(st, x, y) { if (st.duo) { const s = y > (st.H || 1000) / 2 ? 0 : 1; return st.players[s] && !st.players[s].bot ? s : -1; } let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot || !p.alive) continue; const d = dist(x, y, BC[p.seat][0], BC[p.seat][1]); if (d < bd) { bd = d; best = p.seat; } } return best; },
  grad: ['#7fd3ff', '#2a6fb8'],
  vr3d: { /* VR : vraie table, maillets et palet en volume, le maillet suit ta main */
    world(X) { /* trous du coussin d'air sur la surface, adversaire au bout de la table qui suit son maillet */
      const st = E.st; if (!st || !st.players) return; const m = vr3dMap();
      X.quad(vrHolesTex(), M4.mul(M4.tr(0, m.top + 0.0022, m.zc), M4.mul(M4.rx(-Math.PI / 2), M4.sc(m.w - 0.08, m.d - 0.1, 1))), 1, 0, [(m.w - 0.08) / 0.045, (m.d - 0.1) / 0.045]);
      if (!st.duo) return; const hum = st.players.find((p) => !p.bot); if (!hum) return;
      for (const p of st.players) { if (p === hum || p.mx === undefined) continue; const w = vrS2W(m, ...vrB2S(p.mx, p.my)); vrOpponent(X, p.seat, clamp(w[0], -m.w / 2, m.w / 2), VR.fy, m.zc - m.d / 2 - 0.42, 0, { arms: 'forward', armL: 0.2, armR: -0.05 }); } },
    help: ['✊ Grip : attraper ton maillet (posé contre ton but)', '↔️ Bouge la main : le maillet suit', '🫳 Lâche-le en mouvement : il glisse sur l’air'],
    rails: true, width: 1.2, frame: '#1a2f5c', rim: '#f4f8ff', led: '#4dd2ff', vrH: 1800, /* en VR : table de 1,2 × 2,2 m, comme une vraie */
    pieces(st) { const out = [];
      for (const p of st.players) { if (!p.alive || p.mx === undefined) continue; const x = p._dx !== undefined ? p._dx : p.mx, y = p._dx !== undefined ? p._dy : p.my;
        const C = SEATS[p.seat].c, D = SEATS[p.seat].d; /* vrai maillet : semelle, jonc chromé, dôme, col, manche, pommeau */
        out.push({ t: 'cyl', u: x, v: y, r: AH_MR, h: 0.014, c: D }, { t: 'cyl', u: x, v: y, r: AH_MR * 1.01, z: 0.012, h: 0.006, c: '#dfe6f0', sh: false }, { t: 'sph', u: x, v: y, r: AH_MR * 0.93, sy: 0.2, z: 0.012, c: C, sh: false },
          { t: 'cyl', u: x, v: y, r: AH_MR * 0.42, z: 0.028, h: 0.012, c: D, sh: false }, { t: 'cyl', u: x, v: y, r: AH_MR * 0.27, z: 0.034, h: 0.06, c: C, sh: false }, { t: 'cyl', u: x, v: y, r: AH_MR * 0.33, z: 0.088, h: 0.008, c: '#dfe6f0', sh: false }, { t: 'sph', u: x, v: y, r: AH_MR * 0.44, sy: 0.8, z: 0.092, c: C, sh: false }); }
      ahEach(st, () => { if (st.px !== undefined) { const gx = st._gx !== undefined ? clamp(st._gx, AH_PR, 1000 - AH_PR) : st.px, gy = st._gy !== undefined ? st._gy : st.py; out.push({ t: 'cyl', u: gx, v: gy, r: AH_PR, h: 0.012, c: '#1b1b2a' }, { t: 'cyl', u: gx, v: gy, r: AH_PR * 0.98, z: 0.011, h: 0.003, c: '#ffcf3a', sh: false }, { t: 'cyl', u: gx, v: gy, r: AH_PR * 0.62, z: 0.012, h: 0.003, c: '#ff4d4d', sh: false }); } });
      return out; },
  },
  tag: 'Le vrai, à 2, 3 ou 4',
  how: 'Pose le doigt sur la table : ton maillet suit ton doigt, frappe le palet d’un geste vif. À 2 : marque dans le but d’en face, le premier à 7 gagne. À 3 ou 4 : chacun défend son coin, 3 buts encaissés et tu es éliminé.',
  init(st) { st.duo = st.players.length === 2; st.target = st.duo ? 7 : 2; if (st.duo) st.H = stretchH(); },
  round(st) {
    for (const p of st.players) {
      p.lives = 3; p.alive = 1; p.mvx = 0; p.mvy = 0;
    }
    this.home(st);
    st._pi = 0; this.serve(st, -1); st.xp = [];
    for (let i = 1; i < (this.npk || 1); i++) { const k = {}; st._pi = i; ahSwap(st, k); this.serve(st, -1); ahSwap(st, k); st.xp.push(k); } st._pi = 0;
  },
  /* départ : maillet posé contre le bord de la table côté joueur, centré devant son but (repère simple pour l'attraper et caler la main) */
  home(st) { for (const p of st.players) { p.glx = 0; p.gly = 0; p.hvx = 0; p.hvy = 0; p._tx = undefined;
    if (st.duo) { p.mx = 500; p.my = p.seat === 0 ? (st.H || 1000) - AH_MR - 2 : AH_MR + 2; }
    else { const a = AH_A[p.seat] + Math.PI / 4; p.mx = BC[p.seat][0] + Math.cos(a) * (AH_GR + 10); p.my = BC[p.seat][1] + Math.sin(a) * (AH_GR + 10); } } },
  serve(st, toward) {
    st.px = 500 + ((this.npk || 1) > 1 ? (st._pi ? 110 : -110) : 0); st.py = (st.H || 1000) / 2; st.wait = 0.9;
    let a;
    if (st.duo && toward >= 0) a = (toward === 0 ? Math.PI / 2 : -Math.PI / 2) + rnd(-0.5, 0.5);
    else if (!st.duo && toward >= 0) a = Math.atan2(BC[toward][1] - 500, BC[toward][0] - 500) + rnd(-0.4, 0.4);
    else a = rnd(0, TAU);
    st.vx = Math.cos(a) * 320; st.vy = Math.sin(a) * 320;
  },
  clampM(st, p) {
    const m = AH_MR, H = st.H || 1000;
    p.mx = clamp(p.mx, m, 1000 - m); p.my = clamp(p.my, m, H - m);
    if (st.duo) { if (p.seat === 0) p.my = Math.max(p.my, H / 2 + m); else p.my = Math.min(p.my, H / 2 - m); return; }
    const [cx, cy] = BC[p.seat], d = dist(p.mx, p.my, cx, cy) || 1, dd = clamp(d, AH_GR + 10, AH_ZONE);
    p.mx = cx + (p.mx - cx) / d * dd; p.my = cy + (p.my - cy) / d * dd;
  },
  goalPt(st, s) { return st.duo ? [500, s === 0 ? st.H || 1000 : 0] : BC[s]; },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    for (const p of st.players) {
      if (!p.alive) continue;
      const ox = p.mx, oy = p.my;
      let vx, vy;
      if (p.bot) { const [gx, gy] = this.goalPt(st, p.seat), L = [{ x: st.px, y: st.py, vx: st.vx, vy: st.vy, w: st.wait }, ...(st.xp || []).map((q) => ({ x: q.px, y: q.py, vx: q.vx, vy: q.vy, w: q.wait }))], A = L.filter((q) => !(q.w > 0)); [vx, vy] = ahBot(st, p, (A.length ? A : L).sort((a, b) => dist(a.x, a.y, gx, gy) - dist(b.x, b.y, gx, gy))[0], dt); } else if (0) {
        const [gx, gy] = this.goalPt(st, p.seat), mineZone = st.duo ? (p.seat === 0 ? st.py > (st.H || 1000) / 2 - 30 : st.py < (st.H || 1000) / 2 + 30) : dist(st.px, st.py, gx, gy) < AH_ZONE + 60;
        let tx, ty;
        if (mineZone) { const d = dist(st.px, st.py, gx, gy) || 1; tx = st.px + (st.px - gx) / d * -18; ty = st.py + (st.py - gy) / d * -18; }
        else { const d = dist(st.px, st.py, gx, gy) || 1, R0 = st.duo ? 150 : AH_GR + 70; tx = gx + (st.px - gx) / d * R0; ty = gy + (st.py - gy) / d * R0; }
        p._rt = (p._rt || 0) - dt;
        if (p._rt <= 0 || p._tx === undefined) { p._rt = [0, 0.3, 0.18, 0.08][p.bot]; p._tx = tx + rnd(-1, 1) * [0, 70, 40, 15][p.bot]; p._ty = ty + rnd(-1, 1) * [0, 70, 40, 15][p.bot]; }
        tx = p._tx; ty = p._ty;
        const sp = [0, 380, 540, 720][p.bot], d = dist(tx, ty, p.mx, p.my);
        const k = Math.min(1, d / 30); vx = d ? (tx - p.mx) / d * sp * k : 0; vy = d ? (ty - p.my) / d * sp * k : 0;
      } else [vx, vy] = ahHuman(st, p, touch[p.seat], dt, 7000);
      p._ox = ox; p._oy = oy; p.mx += vx * dt; p.my += vy * dt; this.clampM(st, p); ahBounce(p, ox, oy, vx, vy, dt);
      p.mvx = (p.mx - ox) / dt; p.mvy = (p.my - oy) / dt;
      /* élan du maillet gardé ~0,12 s : en ligne le doigt arrive par à-coups, la frappe garde quand même sa puissance */
      const kf = Math.exp(-dt * 9); if (Math.hypot(p.mvx, p.mvy) >= Math.hypot(p.hvx || 0, p.hvy || 0) * kf) { p.hvx = p.mvx; p.hvy = p.mvy; } else { p.hvx *= kf; p.hvy *= kf; }
    }
    /* chaque palet suit exactement la même physique (air hockey à 1 ou 2 palets) */
    const PK = [null, ...(st.xp || [])];
    for (let pi = 0; pi < PK.length; pi++) { const k = PK[pi]; st._pi = pi; if (k) ahSwap(st, k); this.puckRun(st, dt); if (k) ahSwap(st, k); if (st.phase !== 'play') { st._pi = 0; return; } }
    st._pi = 0;
    if (st.xp && st.xp.length) { /* les palets se cognent entre eux */
      const P = [{ o: st, k: 0 }, ...st.xp.map((q) => ({ o: q, k: 1 }))], r = AH_PR;
      for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { const A = P[a].o, B = P[b].o; if (A.wait > 0 || B.wait > 0) continue; const d = dist(A.px, A.py, B.px, B.py); if (d < 2 * r && d > 0) { const nx = (A.px - B.px) / d, ny = (A.py - B.py) / d, ov = 2 * r - d; A.px += nx * ov / 2; A.py += ny * ov / 2; B.px -= nx * ov / 2; B.py -= ny * ov / 2; const vn = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny; if (vn < 0) { A.vx -= vn * nx * 0.95; A.vy -= vn * ny * 0.95; B.vx += vn * nx * 0.95; B.vy += vn * ny * 0.95; fx('bounce'); } } }
    }
    st.flash = Math.max(0, (st.flash || 0) - dt);
  },
  puckRun(st, dt) {
    if (st.wait > 0) { st.wait -= dt; return false; }
    /* sous-pas : maillets et palet rapides ne se traversent jamais */
    let mv = Math.hypot(st.vx, st.vy) * dt; for (const p of st.players) if (p.alive) mv = Math.max(mv, dist(p._ox, p._oy, p.mx, p.my));
    const N = clamp(Math.ceil(mv / 20), 1, 12), h = dt / N; for (const p of st.players) { p._fx = p.mx; p._fy = p.my; }
    let end = false;
    for (let i = 1; i <= N && !end; i++) { for (const p of st.players) if (p.alive) { p.mx = p._ox + (p._fx - p._ox) * i / N; p.my = p._oy + (p._fy - p._oy) * i / N; } end = this.puckStep(st, h); }
    for (const p of st.players) { p.mx = p._fx; p.my = p._fy; }
    if (end) return true;
    { const k = { x: st.px, y: st.py, vx: st.vx, vy: st.vy, _jam: st._jam }; ahJam(st, k, dt); st.vx = k.vx; st.vy = k.vy; st._jam = k._jam; }
    return false;
  },
  puckStep(st, h) {
    const f = Math.exp(-0.35 * h); st.vx *= f; st.vy *= f;
    { const sp = Math.hypot(st.vx, st.vy) || 1, mn = st.duo ? 90 : 260; if (sp < mn) { st.vx *= mn / sp; st.vy *= mn / sp; } }
    st.px += st.vx * h; st.py += st.vy * h;
    const r = AH_PR;
    // buts à 2
    if (st.duo) {
      for (const s of [0, 1]) {
        const inMouth = Math.abs(st.px - 500) < AH_GW - r * 0.3;
        if (inMouth && ((s === 0 && st.py > (st.H || 1000) + r) || (s === 1 && st.py < -r))) {
          const sc = st.players[1 - s]; sc.score++; fx('goal');
          if (sc.score >= st.target) { win(st, [sc.seat], pname(st, sc.seat) + ' gagne !', 2.2, false); return true; }
          st.flash = 1; st.fs = sc.seat; this.serve(st, s); return true;
        }
      }
      if (st.px < r) { st.px = r; st.vx = Math.abs(st.vx); fx('bounce'); } if (st.px > 1000 - r) { st.px = 1000 - r; st.vx = -Math.abs(st.vx); fx('bounce'); }
      if (Math.abs(st.px - 500) >= AH_GW - r * 0.3) {
        if (st.py < r) { st.py = r; st.vy = Math.abs(st.vy); fx('bounce'); } if (st.py > (st.H || 1000) - r) { st.py = (st.H || 1000) - r; st.vy = -Math.abs(st.vy); fx('bounce'); }
      }
    } else {
      if (st.px < r) { st.px = r; st.vx = Math.abs(st.vx); fx('bounce'); } if (st.px > 1000 - r) { st.px = 1000 - r; st.vx = -Math.abs(st.vx); fx('bounce'); }
      if (st.py < r) { st.py = r; st.vy = Math.abs(st.vy); fx('bounce'); } if (st.py > 1000 - r) { st.py = 1000 - r; st.vy = -Math.abs(st.vy); fx('bounce'); }
      for (let s = 0; s < 4; s++) {
        const [cx, cy] = BC[s], d = dist(st.px, st.py, cx, cy), p = st.players[s];
        if (d < AH_GR - r * 0.3) {
          if (p && p.alive) {
            p.lives--; fx('bad'); if (p.lives <= 0) { p.alive = 0; fx('boom'); }
            const al = st.players.filter((q) => q.alive);
            if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' gagne !' : 'Égalité'); return true; }
            this.serve(st, -1); return true;
          }
          const nx = (st.px - cx) / d, ny = (st.py - cy) / d, dot = st.vx * nx + st.vy * ny;
          if (dot < 0) { st.vx -= 2 * dot * nx; st.vy -= 2 * dot * ny; } st.px = cx + nx * (AH_GR - r * 0.3); st.py = cy + ny * (AH_GR - r * 0.3); fx('bounce');
        }
      }
    }
    for (const p of st.players) {
      if (!p.alive) continue;
      const d = dist(st.px, st.py, p.mx, p.my);
      if (d < r + AH_MR && d > 0) {
        const nx = (st.px - p.mx) / d, ny = (st.py - p.my) / d;
        st.px = p.mx + nx * (r + AH_MR); st.py = p.my + ny * (r + AH_MR);
        const hx = p.hvx || p.mvx, hy = p.hvy || p.mvy, rvx = st.vx - hx, rvy = st.vy - hy, dot = rvx * nx + rvy * ny;
        if (dot < 0) { st.vx -= 1.95 * dot * nx; st.vy -= 1.95 * dot * ny; p.hvx *= 0.3; p.hvy *= 0.3; p.glx *= 0.7; p.gly *= 0.7; }
        const sp = Math.hypot(st.vx, st.vy), VM = 3400; if (sp > VM) { st.vx *= VM / sp; st.vy *= VM / sp; }
        fx('hit');
      }
    }
    { const r2 = AH_PR, mouth = st.duo && Math.abs(st.px - 500) < AH_GW - r2 * 0.3;
      if (st.px < r2) { st.px = r2; st.vx = Math.abs(st.vx); } if (st.px > 1000 - r2) { st.px = 1000 - r2; st.vx = -Math.abs(st.vx); }
      if (!mouth) { if (st.py < r2) { st.py = r2; st.vy = Math.abs(st.vy); } if (st.py > (st.H || 1000) - r2) { st.py = (st.H || 1000) - r2; st.vy = -Math.abs(st.vy); } } }
    return false;
  },
  draw(c, st) {
    bgGrad(c, '#f4fbff', '#cfe8f7'); iceScratches(c, 1000, st.H || 1000);
    c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(150 + i * 140, 200 + (i % 3) * 260, 120, 30, -0.4, 0, TAU); c.fill(); }
    c.lineWidth = 8;
    const Y = (y) => y * (st.H || 1000) / 1000;
    if (st.duo) {
      c.strokeStyle = 'rgba(220,40,60,.45)'; c.beginPath(); c.moveTo(0, Y(500)); c.lineTo(1000, Y(500)); c.stroke();
      c.beginPath(); c.arc(500, Y(500), 110, 0, TAU); c.stroke();
      for (const s of [0, 1]) {
        const y = s === 0 ? Y(1000) : 0, col = SEATS[st.players[s].seat];
        c.fillStyle = col.c + '33'; c.beginPath(); c.arc(500, y, 200, 0, TAU); c.fill();
        c.strokeStyle = col.c; c.lineWidth = 6; c.beginPath(); c.arc(500, y, 200, 0, TAU); c.stroke();
        c.fillStyle = st.flash > 0 && st.fs !== s ? '#ffd84a' : '#1b1b2a'; c.fillRect(500 - AH_GW, s === 0 ? Y(1000) - 14 : 0, AH_GW * 2, 14);
      }
    } else {
      c.strokeStyle = 'rgba(220,40,60,.35)'; c.beginPath(); c.arc(500, 500, 120, 0, TAU); c.stroke();
      for (let s = 0; s < 4; s++) {
        const p = st.players[s], [cx, cy] = BC[s];
        if (p && p.alive) { c.strokeStyle = SEATS[s].c + '55'; c.lineWidth = 4; c.setLineDash([16, 14]); c.beginPath(); c.arc(cx, cy, AH_ZONE + AH_MR, 0, TAU); c.stroke(); c.setLineDash([]); }
        c.fillStyle = p && p.alive ? SEATS[s].c + '55' : 'rgba(120,140,160,.35)'; c.beginPath(); c.arc(cx, cy, AH_GR, 0, TAU); c.fill();
        c.lineWidth = 10; c.strokeStyle = p && p.alive ? SEATS[s].c : '#8aa'; c.stroke();
        if (p && p.alive) for (let i = 0; i < p.lives; i++) { const a = AH_A[s] + Math.PI / 4 + (i - 1) * 0.3; c.fillStyle = SEATS[s].d; c.beginPath(); c.arc(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120, 14, 0, TAU); c.fill(); }
      }
    }
    if (E.mode === 'guest' && E.lastS) { /* invité : le palet avance entre deux nouvelles de l'hôte, et son maillet suit le doigt tout de suite */
      const age = Math.min(0.08, (performance.now() - E.lastS) / 1000); ahEach(st, () => { if (st.wait <= 0 && st.px !== undefined) { st._gx = st.px + st.vx * age; st._gy = st.py + st.vy * age; } else { st._gx = st.px; st._gy = st.py; } });
      const me = st.players[E.mySeat], t = E.touch[E.mySeat]; if (me && me.alive && t && t.on) { const q = { seat: me.seat, mx: t.x + this.grip(st, me.seat)[0], my: t.y + this.grip(st, me.seat)[1] }; this.clampM(st, q); me._dx = q.mx; me._dy = q.my; } else if (me) { me._dx = undefined; }
    }
    if (!E.vr3d) for (const p of st.players) {
      if (!p.alive || p.mx === undefined) continue;
      const my = p._dx !== undefined ? p._dy : p.my, mxx = p._dx !== undefined ? p._dx : p.mx;
      token3d(c, mxx, my, AH_MR, SEATS[p.seat].c, SEATS[p.seat].d); token3d(c, mxx, my - 3, 28, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false });
      emoji(c, p.bot ? '🤖' : p.emo, mxx, my, 34);
    }
    ahEach(st, () => { if (st.px !== undefined && !E.vr3d) { const gx = st._gx !== undefined ? clamp(st._gx, AH_PR, 1000 - AH_PR) : st.px, py = st._gy !== undefined ? st._gy : st.py; c.fillStyle = '#1b1b2a'; c.shadowColor = '#0006'; c.shadowBlur = 10; c.beginPath(); c.arc(gx, py, AH_PR, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.arc(gx, py, AH_PR * 0.6, 0, TAU); c.stroke(); } });
  },
});

const AH_OFF = 100; // décalage maillet / doigt
/* Maillet du joueur : suit le doigt / la main ; lâché en mouvement, il glisse sur le coussin d'air et rebondit sur les bandes */
function ahEach(st, fn) { fn(); for (const k of st.xp || []) { ahSwap(st, k); try { fn(); } finally { ahSwap(st, k); } } }
function ahSwap(st, k) { for (const f of ['px', 'py', 'vx', 'vy', 'wait', '_jam', '_gx', '_gy']) { const t = st[f]; st[f] = k[f]; k[f] = t; } }
function ahHuman(st, p, t, dt, mxs) {
  if (t.on) { const [ox, oy] = GMAP.hockey.grip(st, p.seat), gx = t.x + ox, gy = t.y + oy, d = dist(gx, gy, p.mx, p.my), k = d > mxs * dt ? mxs * dt / d : 1; p._hd = 1; p.glx = 0; p.gly = 0; return [(gx - p.mx) * k / dt, (gy - p.my) * k / dt]; }
  if (p._hd) { p._hd = 0; const s = Math.hypot(p.hvx || 0, p.hvy || 0), c = s > 3200 ? 3200 / s : 1; p.glx = (p.hvx || 0) * c; p.gly = (p.hvy || 0) * c; }
  const f = Math.exp(-1.1 * dt); p.glx = (p.glx || 0) * f; p.gly = (p.gly || 0) * f; if (Math.hypot(p.glx, p.gly) < 6) { p.glx = 0; p.gly = 0; }
  return [p.glx, p.gly];
}
function ahBounce(p, ox, oy, vx, vy, dt) {
  if (!p.glx && !p.gly) return; const ex = p.mx - (ox + vx * dt), ey = p.my - (oy + vy * dt), el = Math.hypot(ex, ey);
  if (el > 0.3) { const nx = ex / el, ny = ey / el, vn = p.glx * nx + p.gly * ny; if (vn < 0) { p.glx -= 1.55 * vn * nx; p.gly -= 1.55 * vn * ny; fx('bounce'); } }
}
/* Robot : se place derrière le palet par rapport à sa cible, puis frappe ; ne pousse jamais le palet dans une bande ou un coin */
function ahBot(st, p, k, dt) {
  const hk = GMAP.hockey, H = st.H || 1000, [gx, gy] = hk.goalPt(st, p.seat), Rc = AH_PR + AH_MR, lv = p.bot;
  const mine = st.duo ? (p.seat === 0 ? k.y > H / 2 - 30 : k.y < H / 2 + 30) : dist(k.x, k.y, gx, gy) < AH_ZONE + 60;
  p._back = Math.max(0, (p._back || 0) - dt); p._rt = (p._rt || 0) - dt;
  const fresh = p._rt <= 0 || p._tx === undefined; if (fresh) { p._rt = [0, 0.26, 0.15, 0.07][lv]; p._ao = rnd(-1, 1) * 150; }
  let tx, ty, sp = [0, 400, 560, 740][lv], e = [0, 60, 35, 12][lv];
  if (mine && p._back <= 0) {
    const ld = [0, 0.03, 0.06, 0.1][lv], px = k.x + k.vx * ld, py = k.y + k.vy * ld;
    let ax = 500 + p._ao - px, ay = (st.duo ? (p.seat === 0 ? 0 : H) : 500) - py, al0 = Math.hypot(ax, ay) || 1; ax /= al0; ay /= al0;
    const W = Rc + 50; /* près d'une bande, on vise vers l'intérieur de la table */
    if (px < W) ax += (W - px) / W * 1.6; if (px > 1000 - W) ax -= (px - 1000 + W) / W * 1.6;
    if (py < W) ay += (W - py) / W * 1.6; if (py > H - W) ay -= (py - H + W) / W * 1.6;
    al0 = Math.hypot(ax, ay) || 1; ax /= al0; ay /= al0;
    const rx = p.mx - px, ry = p.my - py, rl = Math.hypot(rx, ry) || 1, al = -(rx * ax + ry * ay) / rl;
    if (al > 0.72 && rl < Rc + 110) { tx = px + ax * 140; ty = py + ay * 140; sp *= 2; e = 0; }
    else if (al < 0.25 && rl < Rc + 70) { const sx = -ay, sy = ax, sd = rx * sx + ry * sy >= 0 ? 1 : -1; tx = px + sx * sd * (Rc + 50) - ax * Rc * 0.6; ty = py + sy * sd * (Rc + 50) - ay * Rc * 0.6; }
    else { tx = px - ax * (Rc + 34); ty = py - ay * (Rc + 34); }
  } else { const d = dist(k.x, k.y, gx, gy) || 1, R0 = st.duo ? 150 : AH_GR + 70; tx = gx + (k.x - gx) / d * R0; ty = gy + (k.y - gy) / d * R0; }
  if (fresh || e === 0) { p._tx = tx + rnd(-e, e); p._ty = ty + rnd(-e, e); }
  const d = dist(p._tx, p._ty, p.mx, p.my), kk = Math.min(1, d / 30);
  return d ? [(p._tx - p.mx) / d * sp * kk, (p._ty - p.my) / d * sp * kk] : [0, 0];
}
/* Anti-blocage : un palet coincé contre une bande ou dans un coin par un maillet est relâché (le robot recule, le palet repart) */
function ahJam(st, k, dt) {
  const H = st.H || 1000, Rc = AH_PR + AH_MR, r = AH_PR, near = st.players.filter((p) => p.alive && dist(k.x, k.y, p.mx, p.my) < Rc + 14);
  const wall = k.x < r + 6 || k.x > 1000 - r - 6 || k.y < r + 6 || k.y > H - r - 6;
  if (near.length && (wall || Math.hypot(k.vx, k.vy) < 420)) k._jam = (k._jam || 0) + dt; else k._jam = Math.max(0, (k._jam || 0) - dt * 2);
  if (k._jam < (near.some((p) => !p.bot) ? 1.2 : 0.45)) return;
  k._jam = 0; let ux = 500 - k.x, uy = H / 2 - k.y; for (const p of near) { const d = dist(k.x, k.y, p.mx, p.my) || 1; ux += (k.x - p.mx) / d * 300; uy += (k.y - p.my) / d * 300; if (p.bot) p._back = 0.9; }
  const ul = Math.hypot(ux, uy) || 1; k.vx = ux / ul * 520; k.vy = uy / ul * 520;
}
/* ---------- 19. MINI-KART ---------- */
const MK_A = 370, MK_B = 330, MK_W = 100, MK_PHI0 = Math.PI / 2, MK_LAPS = 3;
function mkR(phi) { const c = Math.abs(Math.cos(phi)) / MK_A, s = Math.abs(Math.sin(phi)) / MK_B; return 1 / Math.pow(c ** 4 + s ** 4, 0.25); }
function mkPos(phi, off) { const r = mkR(phi) + (off || 0); return [500 + Math.cos(phi) * r, 500 + Math.sin(phi) * r]; }
defGame({
  id: 'kart', vcenter: true, name: 'Mini-kart', icon: '🛞', cat: 'agilite', min: 2, max: 4, target: 2,
  grad: ['#ff4d5e', '#3a3a5a'],
  tag: '3 tours, à fond',
  how: 'Ton kart accélère tout seul. Maintiens ton bouton pour tourner dans les virages, lâche dans les lignes droites. Hors de la piste, tu ralentis. Le premier à faire 3 tours gagne.',
  round(st) {
    st.players.forEach((p, i) => {
      const phi = MK_PHI0 - 0.07 - Math.floor(i / 2) * 0.13, off = i % 2 ? 45 : -45;
      [p.x, p.y] = mkPos(phi, off); const [nx, ny] = mkPos(phi + 0.01, off); p.a = Math.atan2(ny - p.y, nx - p.x);
      p.v = 0; p.phi = phi; p.prog = phi - MK_PHI0; p.lap = 0; p.off = 0;
    });
  },
  update(st, dt, pr, held) {
    for (const p of st.players) {
      const phi = Math.atan2(p.y - 500, p.x - 500), R = mkR(phi), dc = dist(p.x, p.y, 500, 500);
      const on = Math.abs(dc - R) < MK_W; p.off = on ? 0 : 1;
      let h = held[p.seat];
      const [tx0, ty0] = mkPos(phi + 0.01), tang = Math.atan2(ty0 - p.y, tx0 - p.x);
      if (p.bot) {
        const [tx, ty] = mkPos(phi + 0.32, (p.seat % 2 ? 25 : -25));
        h = angDiff(Math.atan2(ty - p.y, tx - p.x), p.a) > 0.04 ? 1 : 0;
      }
      if (h) p.a += 2.7 * dt;
      else { const d = angDiff(tang, p.a); if (d < 0) p.a += Math.max(d, -0.7 * dt); }
      const vmax = (on ? 340 : 140) * (p.bot ? [1, 0.84, 0.92, 0.99][p.bot] : 1);
      p.v += (p.v < vmax ? 260 : -500) * dt; if (p.v > vmax && !on) p.v = Math.max(vmax, p.v - 600 * dt);
      p.x = clamp(p.x + Math.cos(p.a) * p.v * dt, 20, 980); p.y = clamp(p.y + Math.sin(p.a) * p.v * dt, 20, 980);
      const nphi = Math.atan2(p.y - 500, p.x - 500); p.prog += angDiff(nphi, p.phi); p.phi = nphi;
      const lap = Math.floor(p.prog / TAU);
      if (lap > p.lap) { p.lap = lap; fx(lap >= MK_LAPS ? 'goal' : 'pop'); if (lap >= MK_LAPS) { win(st, [p.seat], pname(st, p.seat) + ' passe la ligne !', 2.2); return; } }
    }
    const P = st.players;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], d = dist(a.x, a.y, b.x, b.y);
      if (d < 56 && d > 0) { const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = (56 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; a.v *= 0.9; b.v *= 0.9; }
    }
  },
  draw(c, st) {
    c.fillStyle = '#3f9a4a'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    for (let i = -6; i < 18; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; c.fillRect(0, i * 70, 1000, 70); }
    c.fillStyle = 'rgba(30,90,30,.35)'; for (let i = 0; i < 300; i++) { c.fillRect((i * 397) % 1000, ((i * 613) % 1400) - 200, 3, 7); }
    const path = (off) => { c.moveTo(...mkPos(0, off)); for (let k = 1; k <= 120; k++) c.lineTo(...mkPos(k * TAU / 120, off)); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; c.beginPath(); path(MK_W + 14); path(-MK_W - 14); c.fillStyle = '#e8e8f0'; c.fill('evenodd'); c.restore();
    for (const off of [MK_W + 7, -MK_W - 7]) { c.lineWidth = 14; c.setLineDash([22, 22]); c.strokeStyle = '#e53935'; c.beginPath(); path(off); c.stroke(); c.setLineDash([]); } // vibreurs rouges et blancs
    c.beginPath(); path(MK_W); path(-MK_W); c.fillStyle = '#4b4f63'; c.fill('evenodd');
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; c.setLineDash([26, 24]); c.beginPath(); path(0); c.stroke(); c.setLineDash([]);
    // ligne d'arrivée
    for (let k = 0; k < 10; k++) for (let j = 0; j < 2; j++) {
      const [x, y] = mkPos(MK_PHI0, -MK_W + k * 20 + 10); c.fillStyle = (k + j) % 2 ? '#fff' : '#111'; c.fillRect(x - 20 + j * 20, y - 10, 20, 20);
    }
    emoji(c, '🏁', 500, 500, 120);
    for (const p of st.players) {
      if (p.x === undefined) continue;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      carSprite(c, 76, 48, SEATS[p.seat].c, SEATS[p.seat].d);
      c.restore();
      emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y, 40);
      if (st.phase === 'play') { c.save(); c.translate(p.x, p.y - 46); c.rotate(-E.V.rot); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#000a'; c.lineWidth = 6; const t = 'T' + Math.min(MK_LAPS, p.lap + 1) + '/' + MK_LAPS; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); }
    }
  },
});

/* ---------- 20. CURLING ---------- */
defGame({
  id: 'curling', name: 'Curling', icon: '🥌', cat: 'sports', min: 2, max: 4, target: 5,
  grad: ['#9fd8ff', '#3a6ea8'],
  tag: 'Au plus près du centre',
  how: 'À ton tour, la flèche balaye : maintiens ton bouton pour la bloquer et charger la force, lâche pour lancer. Tu peux pousser les pierres des autres. Les pierres les plus proches du centre marquent.',
  round(st) {
    const n = st.players.length, per = n >= 4 ? 2 : 3;
    st.order = []; for (let k = 0; k < per; k++) for (let i = 0; i < n; i++) st.order.push((i + st.round) % n);
    st.ci = 0; st.stones = []; st.th = { s: 'aim', pw: 0, a: 0, ct: 0 }; st.res = null;
  },
  update(st, dt, pr, held) {
    const moving = st.stones.some((s) => Math.hypot(s.vx, s.vy) > 2);
    for (const s of st.stones) {
      const v = Math.hypot(s.vx, s.vy); if (v < 2) { s.vx = s.vy = 0; continue; }
      const nv = Math.max(0, v - 260 * dt); s.vx *= nv / v; s.vy *= nv / v; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < -30 || s.y < -30 || s.x > 1030 || s.y > 1030) s.out = 1;
    }
    const S = st.stones;
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const a = S[i], b = S[j], d = dist(a.x, a.y, b.x, b.y);
      if (d < 60 && d > 0) {
        const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = (60 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv > 0) { a.vx -= rv * nx; a.vy -= rv * ny; b.vx += rv * nx; b.vy += rv * ny; if (rv > 60) fx('hit'); }
      }
    }
    st.stones = st.stones.filter((s) => !s.out);
    if (st.ci >= st.order.length) {
      if (moving) return;
      const ds = st.stones.map((s) => ({ s: s.s, d: dist(s.x, s.y, 500, 500) })).filter((x) => x.d < 190).sort((a, b) => a.d - b.d);
      if (!ds.length) { win(st, [], 'Aucune pierre dans la maison'); return; }
      const w = ds[0].s, other = ds.find((x) => x.s !== w), lim = other ? other.d : 1e9;
      const pts = ds.filter((x) => x.s === w && x.d < lim).length;
      st.players[w].score += pts; win(st, [w], pname(st, w) + ' marque ' + pts + ' point' + (pts > 1 ? 's' : ''), 2.2, false); return;
    }
    if (moving) return;
    const seat = st.order[st.ci], p = st.players[seat], th = st.th;
    const [sx, sy] = anchor(seat, 0.09), base = Math.atan2(500 - sy, 500 - sx);
    th.sx = sx; th.sy = sy; th.seat = seat;
    let h = held[seat];
    if (p.bot) {
      if (th.s === 'aim') h = Math.abs(th.a - base) < [0, 0.12, 0.06, 0.03][p.bot] ? 1 : 0;
      else { if (p._e === undefined) p._e = rnd(-1, 1) * [0, 120, 60, 25][p.bot]; const need = Math.sqrt(2 * 260 * (dist(sx, sy, 500, 500) + p._e)); h = Math.abs(th.pw * 900 - need) < 14 ? 0 : 1; }
    }
    if (th.s === 'aim') { th.ct += dt; th.a = base + Math.sin(th.ct * 1.8) * 0.32; if (h) { th.s = 'charge'; th.pc = 0; } }
    else if (th.s === 'charge') {
      th.pc += dt; const ph = (th.pc / 1.3) % 2; th.pw = ph < 1 ? ph : 2 - ph;
      if (!h) { st.stones.push({ x: sx, y: sy, vx: Math.cos(th.a) * th.pw * 900, vy: Math.sin(th.a) * th.pw * 900, s: seat }); fx('hit'); p._e = undefined; st.ci++; st.th = { s: 'aim', pw: 0, a: 0, ct: rnd(0, 3) }; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#f3fbff', '#d3ebf7'); iceScratches(c, 1000, 1000);
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc((i * 397) % 1000, (i * 613) % 1000, 1.5, 0, TAU); c.fill(); } // gouttelettes (pebble)
    [[190, '#2f6fd6'], [135, '#fff'], [85, '#e5484d'], [30, '#fff']].forEach(([r, col]) => { c.fillStyle = col; c.globalAlpha = 0.88; c.beginPath(); c.arc(500, 500, r, 0, TAU); c.fill(); c.globalAlpha = 1; });
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(500, 280); c.lineTo(500, 720); c.moveTo(280, 500); c.lineTo(720, 500); c.stroke();
    if (!st.stones) return;
    for (const s of st.stones) {
      curlStone(c, s.x, s.y, SEATS[s.s].c, SEATS[s.s].d);
    }
    if (st.ci < st.order.length && st.th && st.th.sx !== undefined && st.phase === 'play') {
      const th = st.th, col = SEATS[th.seat];
      c.strokeStyle = col.c; c.lineWidth = 9; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(th.sx, th.sy);
      const L = th.s === 'charge' ? 120 + th.pw * 330 : 200; c.lineTo(th.sx + Math.cos(th.a) * L, th.sy + Math.sin(th.a) * L); c.stroke(); c.setLineDash([]);
      curlStone(c, th.sx, th.sy, col.c, col.d);
      const left = st.order.slice(st.ci).filter((x) => x === th.seat).length;
      say(c, (st.players[th.seat].bot ? '🤖 ' : st.players[th.seat].emo + ' ') + st.players[th.seat].name + ' lance (' + left + ' pierre' + (left > 1 ? 's' : '') + ')', 330, 34, col.d, { single: true, noStroke: true });
    }
  },
});

/* ---------- 21. SAUT À SKI ---------- */
const SK_TR = 1.7;
function drawSkier(c, x, y, rot, sz, col) {
  c.save(); c.translate(x, y); c.rotate(rot); const k = sz / 100;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#222'; c.lineWidth = 7 * k; c.beginPath(); c.moveTo(-55 * k, 0); c.lineTo(55 * k, 0); c.quadraticCurveTo(68 * k, 0, 70 * k, -10 * k); c.stroke();
  c.strokeStyle = '#2b2d42'; c.lineWidth = 12 * k; c.beginPath(); c.moveTo(-8 * k, -4 * k); c.lineTo(-2 * k, -30 * k); c.lineTo(10 * k, -48 * k); c.stroke();
  c.strokeStyle = col.c; c.lineWidth = 18 * k; c.beginPath(); c.moveTo(4 * k, -46 * k); c.lineTo(24 * k, -72 * k); c.stroke();
  c.strokeStyle = col.d; c.lineWidth = 8 * k; c.beginPath(); c.moveTo(20 * k, -66 * k); c.lineTo(40 * k, -50 * k); c.lineTo(52 * k, -40 * k); c.stroke();
  c.strokeStyle = '#999'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(48 * k, -44 * k); c.lineTo(-20 * k, -8 * k); c.stroke();
  c.fillStyle = '#f3c79b'; c.beginPath(); c.arc(32 * k, -86 * k, 12 * k, 0, TAU); c.fill();
  c.fillStyle = col.d; c.beginPath(); c.arc(30 * k, -90 * k, 13 * k, Math.PI, TAU); c.fill();
  c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(20 * k, -100 * k, 5 * k, 0, TAU); c.fill();
  c.fillStyle = '#222'; c.fillRect(32 * k, -92 * k, 14 * k, 6 * k);
  c.restore();
}
/* ---------- PINGOUIN VOLANT (façon Bouncemasters) ---------- */
const PB_G = 9.8, PB_HIT = 1.4;
const PB_AN = { phoque: { e: '🦭', h: 1.4, z: 2.6, sz: 3.6 }, baleine: { e: '🐋', h: 2.2, z: 4, sz: 5.5 }, ours: { e: '🐻‍❄️', h: 2.4, z: 2.4, sz: 4.4 } };
defGame({
  id: 'pingouins', name: 'Pingouin volant', icon: '🐧', cat: 'sports', min: 1, max: 4, target: 3, fixedView: true, layout: 'full', input: 'raw',
  grad: ['#bfe3ff', '#2f6db5'],
  tag: 'Frappe et rebondis sur les animaux',
  how: 'Le pingouin tombe sur l’ours : touche au bon moment pour le frapper (à hauteur de la ligne verte = coup parfait). Il s’envole, puis redescend doucement. Quand il passe au-dessus d’un animal (🦭 phoque, 🐋 baleine, 🐻‍❄️ ours), TOUCHE pour rebondir dessus : plus il est proche de l’animal, plus le rebond est fort. S’il touche la neige, il glisse jusqu’à l’arrêt. Attrape les pièces en vol (+1 m chacune). Le plus loin gagne la manche.',
  init(st) { st.H = stretchH(16, 2.4); st.rec = 0; },
  round(st) {
    st.t = 0; st.end = 0;
    let r = ri(1, 1e9); const R = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    st.obj = []; for (let x = 60; x < 4000; x += 35 + R() * 55) { const v = R(); st.obj.push({ x, k: v < 0.62 ? 'phoque' : v < 0.85 ? 'baleine' : 'ours' }); if (R() < 0.5) { const cx = x + 12 + R() * 15, cy = 4 + R() * 12; for (let j = 0; j < 5; j++) st.obj.push({ x: cx + j * 1.6, y: cy + Math.sin(j) * 0.8, k: 'piece' }); } }
    for (const p of st.players) Object.assign(p, { ph: 'drop', x: 0.7, y: 13, vx: 0, vy: 0, rot: 0, d: 0, bon: 0, res: '', rt: 0, used: {}, sw: 0, spl: [], _hy: undefined, _bq: undefined });
  },
  zone(st, p) { for (let j = 0; j < st.obj.length; j++) { const o = st.obj[j]; if (o.k === 'piece' || p.used[j]) continue; const a = PB_AN[o.k], dx = Math.abs(p.x - o.x); if (dx < a.z && p.y < a.h + 6) return j; } return -1; },
  press(st, p) {
    if (p.ph === 'drop' && st.t >= 1) {
      const q = clamp(1 - Math.abs(p.y - PB_HIT) / 1.6, 0, 1), ang = clamp(38 + (p.y - PB_HIT) * 8, 15, 55) * Math.PI / 180, v = 12 + q * 26;
      p.vx = Math.cos(ang) * v; p.vy = Math.sin(ang) * v; p.ph = 'fly'; p.sw = 0.3; this.say(p, q > 0.85 ? 'Coup parfait !' : q > 0.5 ? 'Bon coup !' : q > 0.15 ? 'Coup moyen' : 'Raté…'); fx(q > 0.5 ? 'big' : 'hit');
    } else if (p.ph === 'fly') {
      const j = this.zone(st, p); if (j < 0) return;
      const o = st.obj[j], a = PB_AN[o.k]; p.used[j] = 1; o.sw = st.t;
      const q = clamp(1 - Math.abs(p.x - o.x) / a.z * 0.5 - Math.max(0, p.y - a.h) / 6 * 0.6, 0, 1);
      if (o.k === 'ours') { p.vx = Math.max(p.vx, 22 + q * 8); p.vy = 8 + q * 6; }
      else { p.vy = (o.k === 'baleine' ? 13 : 10) + q * 9; p.vx = Math.max(p.vx * 1.05, 8) + q * 5; }
      p.y = Math.max(p.y, a.h); this.say(p, q > 0.8 ? 'Parfait !' : q > 0.5 ? 'Cool !' : 'Ouf'); fx(q > 0.5 ? 'good' : 'bounce');
    }
  },
  say(p, t) { p.res = t; p.rt = 1.2; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    st.t += dt; pr = [];
    const n = st.players.length, Hs = (st.H || 1000) / n;
    for (const ev of raw || []) { if (ev.ty !== 'd' && ev.ty !== 'kd') continue; let s = ev.seat; if (!(s >= 0)) { if (ev.ty === 'kd') { const h = st.players.find((q) => !q.bot); s = h ? h.seat : -1; } else { const q = this.strips(st)[clamp(Math.floor(ev.y / Hs), 0, n - 1)]; s = q ? q.p.seat : -1; } } if (s >= 0) pr.push(s); } // chacun touche sa bande
    for (const s of pr) { const p = st.players[s]; if (p && !p.bot) this.press(st, p); }
    for (const p of st.players) {
      if (p.bot) {
        const er = [0, 1, 0.45, 0.15][p.bot];
        if (p._hy === undefined) p._hy = PB_HIT + rnd(-er, er);
        if (p.ph === 'drop' && p.y <= p._hy) this.press(st, p);
        if (p.ph === 'fly') { const j = this.zone(st, p); if (j >= 0) { if (p._bq === undefined) p._bq = rnd(0.3, 2.5 + er * 4); const o = st.obj[j]; if (Math.abs(p.x - o.x) < 0.6 + er && p.y < PB_AN[o.k].h + p._bq) { if (Math.random() > er * 0.5) this.press(st, p); else p.used[j] = 1; p._bq = undefined; } } }
      }
      p.sw = Math.max(0, p.sw - dt); p.rt = Math.max(0, p.rt - dt);
      if (p.ph === 'drop') {
        if (st.t < 1) continue;
        p.vy -= PB_G * dt; p.y += p.vy * dt;
        if (p.y <= 0.2) { p.y = 0.2; p.vx = 5; p.vy = 3; p.ph = 'fly'; this.say(p, 'Trop tard…'); fx('bad'); }
      } else if (p.ph === 'fly') {
        for (let i = 0; i < 4; i++) {
          const d = dt / 4;
          p.vx -= 0.004 * p.vx * Math.abs(p.vx) * d; p.vy -= PB_G * 0.75 * d; if (p.vy < -18) p.vy = -18; // vol plané : chute ralentie
          p.x += p.vx * d; p.y += p.vy * d; p.rot += (p.y > 0.05 ? p.vx * 0.35 : 0) * d;
          if (p.y <= 0) {
            p.y = 0;
            if (p.vy < -6) { p.vy = -p.vy * 0.25; p.vx *= 0.8; fx('bounce'); for (let j = 0; j < 8; j++) p.spl.push({ x: p.x, y: 0, vx: rnd(-3, 3) + p.vx * 0.3, vy: rnd(2, 6), t: 0 }); }
            else { p.vy = 0; p.vx = Math.max(0, p.vx - 5 * d); p.rot = Math.PI / 2; if (Math.random() < 0.3) p.spl.push({ x: p.x, y: 0, vx: -rnd(0, 2), vy: rnd(1, 3), t: 0 }); }
          }
          for (let j = 0; j < st.obj.length; j++) { const o = st.obj[j]; if (o.k !== 'piece' || p.used[j]) continue; if (Math.abs(o.x - p.x) < 1.1 && Math.abs(o.y - p.y - 0.8) < 1.3) { p.used[j] = 1; p.bon++; fx('chip'); } }
        }
        p.d = Math.round(p.x + p.bon);
        if (p.y <= 0 && p.vx < 0.25 && p.vy === 0) { p.ph = 'done'; p.vx = 0; fx('pop'); }
      }
      for (const o of p.spl) { o.t += dt; o.vy -= PB_G * dt; o.x += o.vx * dt; o.y += o.vy * dt; }
      p.spl = p.spl.filter((o) => o.t < 1);
    }
    if (!st.end && st.players.every((p) => p.ph === 'done')) st.end = st.t;
    if (st.end && st.t - st.end > 1.8 && st.phase === 'play') {
      const best = Math.max(...st.players.map((p) => p.d)), ws = st.players.filter((p) => p.d === best).map((p) => p.seat);
      const rec = best > st.rec; if (rec) st.rec = best;
      win(st, ws, (ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' m' : 'Égalité à ' + best + ' m') + (rec && st.round > 1 ? ' · record !' : ''), 2.6);
    }
  },
  strips(st) { /* bandes de haut en bas ; sur une même tablette, comme dans les autres jeux : joueur 1 en bas, les joueurs du haut voient leur bande retournée */
    const P = st.players, local = E.mode === 'local' && P.length > 1, by = (s) => P.find((q) => q.seat === s);
    if (!local) return P.map((p) => ({ p, rot: false }));
    const top = P.length === 2 ? [1] : [1, 2].filter((s) => by(s)), bot = [3, 0].filter((s) => by(s) && !top.includes(s));
    return top.map((s) => ({ p: by(s), rot: true })).concat(bot.map((s) => ({ p: by(s), rot: false })));
  },
  draw(c, st) {
    const n = st.players.length, Hs = (st.H || 1000) / n, W = 1000;
    this.strips(st).forEach(({ p, rot }, i) => {
      const y0 = i * Hs;
      c.save(); c.beginPath(); c.rect(0, y0, W, Hs); c.clip(); if (rot) { c.translate(W, y0 + Hs); c.rotate(Math.PI); } else c.translate(0, y0);
      const gy = Hs * 0.8, sc = Math.min(clamp(Hs / 18, 9, 28), (gy - 40) / Math.max(1, (p.y || 0) + 5)), cx = (p.x || 0) - (W * 0.3) / sc;
      const X = (x) => (x - cx) * sc, Y = (y) => gy - y * sc, k0 = sc / 20;
      const g = c.createLinearGradient(0, 0, 0, Hs); g.addColorStop(0, '#5aa9ee'); g.addColorStop(1, '#e3f3ff'); c.fillStyle = g; c.fillRect(0, 0, W, Hs);
      c.fillStyle = 'rgba(255,255,255,.85)'; for (let j = 0; j < 5; j++) { const bx = ((j * 330 - cx * sc * 0.15) % 1650 + 1650) % 1650 - 200, by = Hs * 0.12 + (j % 3) * Hs * 0.07; c.beginPath(); c.ellipse(bx, by, 60, 22, 0, 0, TAU); c.ellipse(bx + 45, by - 12, 45, 26, 0, 0, TAU); c.fill(); }
      for (const [k, col, hh] of [[0.1, '#c3d9ee', 0.4], [0.22, '#a5c5e2', 0.26]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, gy); for (let j = -1; j < 9; j++) { const bx = j * 240 - (((cx * sc * k) % 240) + 240) % 240; c.lineTo(bx + 120, gy - Hs * hh * Math.max(0.4, k0) + ((j * 53) % 50)); c.lineTo(bx + 240, gy); } c.fill(); }
      c.fillStyle = '#fbfdff'; c.fillRect(0, gy, W, Hs); c.fillStyle = '#d9eaf7'; c.fillRect(0, gy, W, 6);
      const step = sc < 12 ? 50 : 25;
      c.font = `900 ${clamp(sc * 0.9, 16, 26)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top';
      for (let m = Math.ceil(cx / step) * step; m < cx + W / sc + step; m += step) { if (m <= 0) continue; c.fillStyle = m % 100 ? '#9cc4e4' : '#2f6db5'; c.fillRect(X(m) - 1.5, gy, 3, 14); if (!(m % (step * 2))) c.fillText(m + ' m', X(m), gy + 16); }
      if (st.rec) { const sx = X(st.rec); c.fillStyle = '#ffb300'; c.fillRect(sx - 2, gy - 60, 4, 60); c.beginPath(); c.moveTo(sx + 2, gy - 60); c.lineTo(sx + 30, gy - 50); c.lineTo(sx + 2, gy - 40); c.fill(); }
      for (const q of st.players) if (q !== p && q.ph !== 'drop') { const sx = X(q.x); if (sx > 0 && sx < W) { c.fillStyle = SEATS[q.seat].c; c.beginPath(); c.moveTo(sx, gy - 4); c.lineTo(sx - 9, gy - 20); c.lineTo(sx + 9, gy - 20); c.fill(); } }
      const zj = p.ph === 'fly' ? this.zone(st, p) : -1;
      for (let j = 0; j < (st.obj || []).length; j++) {
        const o = st.obj[j], sx = X(o.x); if (sx < -150 || sx > W + 150) continue;
        if (o.k === 'piece') { if (p.used[j]) continue; const w = Math.abs(Math.sin(st.t * 4 + j)); c.fillStyle = '#ffd23d'; c.beginPath(); c.ellipse(sx, Y(o.y), Math.max(4, sc * 0.5) * (0.3 + 0.7 * w), Math.max(5, sc * 0.55), 0, 0, TAU); c.fill(); c.strokeStyle = '#c98f00'; c.lineWidth = 2; c.stroke(); continue; }
        const a = PB_AN[o.k], bump = o.sw && st.t - o.sw < 0.25 && p.used[j] ? 0.75 : 1;
        if (j === zj) { c.fillStyle = 'rgba(46,160,67,.25)'; c.fillRect(X(o.x - a.z), Y(a.h + 6), a.z * 2 * sc, 6 * sc); }
        c.save(); c.translate(sx, gy); c.scale(1, bump); c.fillStyle = '#000'; emoji(c, a.e, 0, -a.sz * sc * 0.42, Math.max(30, a.sz * sc), 0); c.restore();
      }
      // l'ours frappeur au départ
      { c.save(); c.translate(X(-0.6), Y(1.8)); c.rotate(p.ph === 'drop' ? 0.9 : p.sw > 0 ? -1.2 + p.sw * 2 : -1.4); c.fillStyle = '#8a5a2a'; rr(c, -sc * 0.18, -sc * 2.6, sc * 0.36, sc * 2.6, 8); c.fill(); c.restore(); c.fillStyle = '#000'; emoji(c, '🐻‍❄️', X(-1.6), Y(1.8), sc * 4.6, 0); }
      if (p.ph === 'drop') { c.strokeStyle = 'rgba(46,160,67,.9)'; c.lineWidth = 5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(X(-0.5), Y(PB_HIT)); c.lineTo(X(2.4), Y(PB_HIT)); c.stroke(); c.setLineDash([]); }
      // pingouin
      const sz = Math.max(46, sc * 3.4); if (p.y > 0.3) { c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(X(p.x), gy, sz * 0.4, 5, 0, 0, TAU); c.fill(); }
      c.save(); c.translate(X(p.x), Y(p.y) - sz * 0.42); c.rotate(p.ph === 'done' ? Math.PI / 2 : p.rot);
      c.fillStyle = SEATS[p.seat].c; c.fillRect(-sz * 0.3, -sz * 0.1, sz * 0.6, sz * 0.12);
      c.fillStyle = '#000'; emoji(c, '🐧', 0, 0, sz, 0); c.restore();
      c.fillStyle = '#fff'; for (const o of p.spl) { c.globalAlpha = Math.max(0, 1 - o.t); c.beginPath(); c.arc(X(o.x), Y(o.y), 3 + sc * 0.2, 0, TAU); c.fill(); } c.globalAlpha = 1;
      if (p.rt > 0 && p.res) { c.globalAlpha = Math.min(1, p.rt * 2); c.font = `900 ${Math.min(48, Hs * 0.09)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#123'; c.strokeText(p.res, X(p.x), Y(p.y) - sz * 1.3); c.fillStyle = '#ffd23d'; c.fillText(p.res, X(p.x), Y(p.y) - sz * 1.3); c.globalAlpha = 1; }
      // infos
      c.fillStyle = SEATS[p.seat].c; c.fillRect(0, 0, 12, Hs);
      const fs = Math.min(34, Hs * 0.08); c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = SEATS[p.seat].d; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name + '  🏆' + (p.score || 0) + (p.bon ? '  🪙' + p.bon : ''), i === 0 ? 150 : 26, 14);
      c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillStyle = '#123';
      const msg = p.ph === 'drop' ? (st.t < 1 ? 'Prêt…' : p.bot ? '' : 'Touche quand il passe la ligne verte !') : p.ph === 'done' ? p.d + ' m' : p.d + ' m' + (zj >= 0 && !p.bot ? ' · TOUCHE !' : '');
      c.font = `900 ${p.ph === 'done' ? fs * 1.6 : fs * 1.2}px ${FONT}`; c.fillText(msg, W / 2, Hs - 14);
      c.restore();
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y0 + Hs - 3, W, 3);
    });
  },
});

/* ---------- 22. DAMES ---------- */
const DM_O = 100, DM_S = 100;
function dmMoves(b, pi, only) {
  const caps = [], simple = [], dirF = pi === 0 ? -1 : 1;
  for (let i = 0; i < 64; i++) {
    if (only !== undefined && i !== only) continue;
    const v = b[i]; if (v < 0 || (v >> 1) !== pi) continue;
    const king = v & 1, r = i >> 3, c = i & 7;
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
      if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8) { const m = b[r1 * 8 + c1]; if (m >= 0 && (m >> 1) !== pi && b[r2 * 8 + c2] < 0) caps.push({ f: i, t: r2 * 8 + c2, x: r1 * 8 + c1 }); }
      if ((king || dr === dirF) && r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && b[r1 * 8 + c1] < 0) simple.push({ f: i, t: r1 * 8 + c1 });
    }
  }
  return caps.length ? caps : (only !== undefined ? [] : simple);
}
defGame({
  id: 'dames', vcenter: true, noCorners: true, name: 'Dames', icon: '⚫', cat: 'strategie', min: 2, max: 2, target: 1, input: 'tap',
  grad: ['#a0724a', '#4a2c16'],
  tag: 'Le grand classique',
  how: 'Touche un de tes pions puis une case en surbrillance. On avance en diagonale, on prend en sautant par-dessus (prise obligatoire, même en arrière). Arrivé au bout, ton pion devient une dame.',
  round(st) {
    st.b = new Array(64).fill(-1);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) st.b[r * 8 + c] = 2; else if (r > 4) st.b[r * 8 + c] = 0; }
    st.turn = 0; st.sel = -1; st.chain = -1; st._bt = 0.9; st.last = null;
  },
  legal(st) { return dmMoves(st.b, st.turn, st.chain >= 0 ? st.chain : undefined); },
  apply(st, m) {
    const v = st.b[m.f]; st.b[m.f] = -1; st.b[m.t] = v; st.last = [m.f, m.t];
    if (m.x !== undefined) { st.b[m.x] = -1; fx('pop'); const more = dmMoves(st.b, st.turn, m.t); if (more.length && more[0].x !== undefined) { st.chain = m.t; st.sel = m.t; return; } }
    else fx('tap');
    const r = m.t >> 3; if ((st.turn === 0 && r === 0) || (st.turn === 1 && r === 7)) st.b[m.t] = v | 1;
    st.chain = -1; st.sel = -1; st.turn = 1 - st.turn;
    const opp = dmMoves(st.b, st.turn);
    if (!opp.length) { const w = st.players[1 - st.turn].seat; win(st, [w], pname(st, w) + ' gagne la partie !', 2.6); fx('big'); }
  },
  botMove(st, lv) {
    const L = this.legal(st);
    if (L[0] && L[0].x !== undefined) return pick(L);
    const safe = L.filter((m) => { const b = st.b.slice(); b[m.t] = b[m.f]; b[m.f] = -1; return !dmMoves(b, 1 - st.turn).some((q) => q.x === m.t); });
    const pool = safe.length && Math.random() < [0, 0.5, 0.85, 1][lv] ? safe : L;
    if (lv === 3) { const adv = pool.slice().sort((a, b) => (st.turn ? (b.t >> 3) - (a.t >> 3) : (a.t >> 3) - (b.t >> 3))); return Math.random() < 0.5 ? adv[0] : pick(pool); }
    return pick(pool);
  },
  update(st, dt, pr, held, taps) {
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { const m = this.botMove(st, cur.bot); if (m) this.apply(st, m); st._bt = rnd(0.5, 0.9); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      const c = Math.floor((t.x - DM_O) / DM_S), r = Math.floor((t.y - DM_O) / DM_S); if (c < 0 || r < 0 || c > 7 || r > 7) continue;
      const i = r * 8 + c, L = this.legal(st);
      if (st.sel >= 0) { const m = L.find((q) => q.f === st.sel && q.t === i); if (m) { this.apply(st, m); return; } }
      if (st.chain < 0 && L.some((q) => q.f === i)) { st.sel = i; fx('flip'); }
    }
  },
  draw(c, st) {
    c.fillStyle = '#3a2414'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    { const fr = c.createLinearGradient(0, DM_O - 30, 0, DM_O + 8 * DM_S + 30); fr.addColorStop(0, '#6b3f1f'); fr.addColorStop(1, '#3e2210'); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = fr; rr(c, DM_O - 26, DM_O - 26, 8 * DM_S + 52, 8 * DM_S + 52, 18); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = 'rgba(255,220,160,.35)'; c.lineWidth = 3; rr(c, DM_O - 20, DM_O - 20, 8 * DM_S + 40, 8 * DM_S + 40, 14); c.stroke(); }
    bandPanels(c, st, (p) => p.seat === 0 ? 'Pions du bas' : 'Pions du haut', { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.b) return;
    const L = st.phase === 'play' && !st.players[st.turn].bot ? this.legal(st) : [];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const i = r * 8 + k, X = DM_O + k * DM_S, Y = DM_O + r * DM_S, dk = (r + k) % 2, wg = c.createLinearGradient(X, Y, X + DM_S, Y + DM_S); wg.addColorStop(0, dk ? '#93603a' : '#f4e2bd'); wg.addColorStop(1, dk ? '#7a4c2b' : '#e6cfa1'); c.fillStyle = wg; c.fillRect(X, Y, DM_S, DM_S);
      c.strokeStyle = dk ? 'rgba(60,30,10,.18)' : 'rgba(150,110,60,.15)'; c.lineWidth = 1.5; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(X + 4, Y + (DM_S * q) / 4 + ((k * 7 + q * 5) % 9) - 4); c.bezierCurveTo(X + DM_S * 0.3, Y + (DM_S * q) / 4 + 6, X + DM_S * 0.7, Y + (DM_S * q) / 4 - 6, X + DM_S - 4, Y + (DM_S * q) / 4 + ((r * 5 + q * 3) % 9) - 4); c.stroke(); }
      if (st.last && st.last.includes(i)) { c.fillStyle = 'rgba(255,216,74,.3)'; c.fillRect(DM_O + k * DM_S, DM_O + r * DM_S, DM_S, DM_S); }
      if (L.some((q) => q.f === i) && st.sel < 0) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.strokeRect(DM_O + k * DM_S + 4, DM_O + r * DM_S + 4, DM_S - 8, DM_S - 8); }
      if (st.sel >= 0 && L.some((q) => q.f === st.sel && q.t === i)) { c.fillStyle = 'rgba(255,216,74,.7)'; c.beginPath(); c.arc(DM_O + (k + 0.5) * DM_S, DM_O + (r + 0.5) * DM_S, 18, 0, TAU); c.fill(); }
    }
    for (let i = 0; i < 64; i++) {
      const v = st.b[i]; if (v < 0) continue;
      const x = DM_O + ((i & 7) + 0.5) * DM_S, y = DM_O + ((i >> 3) + 0.5) * DM_S, seat = st.players[v >> 1].seat;
      token3d(c, x, y, 38, SEATS[seat].c, SEATS[seat].d); if (v & 1) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x, y - 6, 30, 0, TAU); c.fill(); token3d(c, x, y - 8, 36, SEATS[seat].c, SEATS[seat].d); }
      if (i === st.sel) { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 42, 0, TAU); c.stroke(); }
      if (v & 1) emoji(c, '👑', x, y, 40);
    }
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.chain >= 0 ? ', continue la rafle !' : ', à toi !'), 452, 34, SEATS[cur.seat].c, { single: true });
  },
});

/* ---------- 23. BATAILLE NAVALE ---------- */
const BN_SHIPS = [[5, 'Porte-avions'], [4, 'Croiseur'], [3, 'Destroyer'], [3, 'Sous-marin'], [2, 'Torpilleur']];
function bnCells(i, L, hz) { const r = Math.floor(i / 10), c = i % 10; if (hz ? c + L > 10 : r + L > 10) return null; const out = []; for (let k = 0; k < L; k++) out.push(hz ? i + k : i + k * 10); return out; }
function bnShip(c, x, y, w, h, hz, col, dark, sunk, T) { /* coque avec étrave pointue, pont, tourelles */
  c.save(); c.translate(x + w / 2, y + h / 2); if (!hz) c.rotate(Math.PI / 2); const L = hz ? w : h, B = hz ? h : w;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 6, L / 2, B / 2.2, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -B / 2, 0, B / 2); g.addColorStop(0, sunk ? shade(col, 0.1) : '#dfe6ee'); g.addColorStop(0.5, sunk ? col : '#9aa7b4'); g.addColorStop(1, sunk ? shade(col, -0.5) : '#56616d');
  c.fillStyle = g; c.beginPath(); c.moveTo(-L / 2 + B * 0.25, -B / 2); c.lineTo(L / 2 - B * 0.6, -B / 2); c.quadraticCurveTo(L / 2, -B * 0.1, L / 2, 0); c.quadraticCurveTo(L / 2, B * 0.1, L / 2 - B * 0.6, B / 2); c.lineTo(-L / 2 + B * 0.25, B / 2); c.quadraticCurveTo(-L / 2, B / 2, -L / 2, B * 0.25); c.lineTo(-L / 2, -B * 0.25); c.quadraticCurveTo(-L / 2, -B / 2, -L / 2 + B * 0.25, -B / 2); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = sunk ? 'rgba(0,0,0,.25)' : '#c4ccd4'; rr(c, -L * 0.3, -B * 0.22, L * 0.45, B * 0.44, B * 0.12); c.fill();
  c.fillStyle = sunk ? 'rgba(0,0,0,.35)' : '#6b7682'; const nt = Math.max(1, Math.round(L / (B * 1.6))); for (let k = 0; k < nt; k++) { const tx = -L * 0.35 + (k + 0.5) * (L * 0.7) / nt; c.beginPath(); c.arc(tx, 0, B * 0.16, 0, TAU); c.fill(); c.fillRect(tx, -B * 0.04, B * 0.34, B * 0.08); }
  if (!sunk && dark) { c.fillStyle = dark; c.fillRect(-L / 2 + 4, -B / 2 + 3, 6, B - 6); }
  c.restore();
}
function bnSea() { const k = seaKey(); return k === 'noel' || k === 'nouvelan' ? ['#123a5e', '#071a2e', '🧊'] : k === 'hiver' ? ['#3f86b8', '#14466e', '🧊'] : k === 'halloween' ? ['#1f3a33', '#07120f', '🎃'] : k === 'ete' ? ['#19c2c9', '#0a6f9e', '🐠'] : k === 'paques' || k === 'printemps' ? ['#2aa6c9', '#10567e', '🦆'] : ['#1a7fb0', '#0c3d63', '']; }
defGame({
  id: 'navale', noCorners: true, name: 'Bataille navale', icon: '🚢', cat: 'strategie', min: 2, max: 4, target: 99, input: 'raw', fixedView: true, layout: 'full',
  grad: ['#2fb8d8', '#14507a'],
  tag: 'Place ta flotte, coule celles des autres',
  how: 'Chacun place sa flotte en secret : porte-avions (5), croiseur (4), destroyer (3), sous-marin (3) et torpilleur (2). Dessine chaque bateau sur la grille en glissant le doigt (deux cases suffisent pour donner le sens) ; touche un bateau posé pour l’enlever, 🎲 place tout au hasard. Ensuite, chacun son tour, choisis l’adversaire à attaquer (à 3 ou 4) et tire sur une case : dans l’eau, touché ou coulé ! Quand tu touches un bateau, tu rejoues. Chaque bateau coulé rapporte autant de points que sa taille. Une flotte entièrement coulée est éliminée ; à la fin, le plus de points gagne. Sur un même écran, on se passe le téléphone sans regarder !',
  init(st) { st.H = stretchH(16, 2.0); },
  round(st) {
    st.stage = 'place'; st.fl = {}; st.sh = {}; st.turn = 0; st.rv = false; st.anim = null; st.msg = ''; st.mt = 0; st.wait = 0; st.ctgt = -1; st.log = [];
    for (const p of st.players) { st.fl[p.seat] = { ships: [], g: new Array(100).fill(-1) }; st.sh[p.seat] = new Array(100).fill(0); p.score = 0; p.ready = 0; p.cur = 0; p.drag = null; p.tgt = -1; p.out = 0;
      if (p.bot) { this.auto(st, p.seat); p.ready = 1; } }
    st.pi = this.nextPlacer(st, -1);
  },
  locals(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot) : []; },
  hidden(st) { return E.mode === 'local' && this.locals(st).length > 1; },
  nextPlacer(st, after) { const L = st.players.filter((p) => !p.bot && !p.ready); return L.length ? L[0].seat : -1; },
  fits(st, s, cells, ignore) { return cells && cells.every((i) => st.fl[s].g[i] < 0 || st.fl[s].g[i] === ignore); },
  put(st, s, k, cells, hz) { const F = st.fl[s]; F.ships[k] = { cells, hz, L: cells.length, sunk: -1 }; cells.forEach((i) => (F.g[i] = k)); },
  lift(st, s, k) { const F = st.fl[s], sh = F.ships[k]; if (!sh) return; sh.cells.forEach((i) => (F.g[i] = -1)); F.ships[k] = null; },
  auto(st, s) { const F = st.fl[s]; F.ships = []; F.g.fill(-1);
    BN_SHIPS.forEach(([L], k) => { for (let t = 0; t < 800; t++) { const hz = Math.random() < 0.5, cells = bnCells(ri(0, 99), L, hz); if (!cells || !cells.every((i) => F.g[i] < 0 && !this.touch(F, i))) continue; this.put(st, s, k, cells, hz); return; } for (let t = 0; t < 800; t++) { const hz = Math.random() < 0.5, cells = bnCells(ri(0, 99), L, hz); if (cells && cells.every((i) => F.g[i] < 0)) { this.put(st, s, k, cells, hz); return; } } }); },
  touch(F, i) { const r = Math.floor(i / 10), c = i % 10; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const a = r + dr, b = c + dc; if (a >= 0 && a < 10 && b >= 0 && b < 10 && F.g[a * 10 + b] >= 0) return true; } return false; },
  placed(st, s) { return BN_SHIPS.every((_, k) => st.fl[s].ships[k]); },
  alive(st, s) { const F = st.fl[s]; return F.ships.some((sh) => sh && sh.sunk < 0); },
  foes(st, s) { return st.players.filter((q) => q.seat !== s && !q.out).map((q) => q.seat); },
  geo(st) { const H = st.H || 1000, big = Math.min(860, (H - 700)); const S = big / 10, x0 = 500 - big / 2, y0 = 300; return { S, x0, y0, big, my: y0 + big + 90, ms: Math.min(42, (H - (y0 + big + 120) - 40) / 10) }; },
  fire(st, s, t, i) {
    const sh = st.sh[t]; if (sh[i] || st.anim) return false; const F = st.fl[t], k = F.g[i];
    st.anim = { s, t, i, a: 0, res: k < 0 ? 1 : 2 }; st.ctgt = t; return true;
  },
  resolve(st) {
    const { s, t, i, res } = st.anim, F = st.fl[t], p = st.players[s]; st.sh[t][i] = res === 1 ? 1 : 2 + s * 0; st.shBy = st.shBy || {}; st.shBy[t + ':' + i] = s;
    if (res === 1) { fx('bounce'); st.msg = 'Dans l’eau…'; }
    else { const k = F.g[i], ship = F.ships[k]; fx('boom'); st.msg = 'Touché !';
      if (ship.cells.every((q) => st.sh[t][q] >= 2)) { ship.sunk = s; p.score += ship.L; st.msg = 'Coulé ! ' + BN_SHIPS[k][1] + ' de ' + pname(st, t) + ' : +' + ship.L; fx('goal'); st.pop = { t: 0, txt: '+' + ship.L, s };
        if (!this.alive(st, t)) { st.players[t].out = 1; st.msg = '💥 La flotte de ' + pname(st, t) + ' est coulée !'; fx('big'); } } }
    st.mt = 2.2; st.wait = p.bot ? 0.7 : 1.2; st.anim = null; st.again = res === 2 && this.foes(st, s).length > 0; if (st.again) st.msg += ' · ' + pname(st, s) + ' rejoue !';
    const left = st.players.filter((q) => !q.out);
    if (left.length <= 1) { const best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat); st.over = true; win(st, ws, (ws.length === 1 ? pname(st, ws[0]) + ' amiral' : 'Égalité') + ' · ' + best + ' pts', 3.4, false); }
  },
  nextTurn(st) { const n = st.players.length; for (let k = 1; k <= n; k++) { const q = st.players[(st.turn + k) % n]; if (!q.out) { st.turn = q.seat; break; } } st.rv = false; st._bt = rnd(0.4, 0.7); },
  botPick(st, s) { const lv = st.players[s].bot, foes = this.foes(st, s); let best = null, bs = -1;
    for (const t of foes) { const sh = st.sh[t], F = st.fl[t]; let open = 0; for (let i = 0; i < 100; i++) if (sh[i] >= 2 && F.ships[F.g[i]].sunk < 0) open++; const sc = open * 10 + Math.random() * 3; if (sc > bs) { bs = sc; best = t; } }
    const t = best, sh = st.sh[t], F = st.fl[t], free = []; for (let i = 0; i < 100; i++) if (!sh[i]) free.push(i);
    if (lv >= 2 || Math.random() < 0.5) { const tgt = []; for (let i = 0; i < 100; i++) if (sh[i] >= 2 && F.ships[F.g[i]].sunk < 0) { const r = Math.floor(i / 10), c = i % 10; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = r + dr, b = c + dc; if (a >= 0 && a < 10 && b >= 0 && b < 10 && !sh[a * 10 + b]) tgt.push(a * 10 + b); } } if (tgt.length) return [t, pick(tgt)]; }
    if (lv === 3) { const par = free.filter((i) => (Math.floor(i / 10) + (i % 10)) % 2 === 0); if (par.length) return [t, pick(par)]; }
    return [t, pick(free)]; },
  btnsPlace(st) { const G = this.geo(st), y = G.y0 + G.big + 40; return [{ x: 120, y, w: 340, h: 96, act: 'auto', label: '🎲 Au hasard', col: '#ffe9a8', on: true }, { x: 540, y, w: 340, h: 96, act: 'ok', label: '✔ Prêt', col: '#7CFFB2', on: this.placed(st, st.pi) }]; },
  listRects(st) { const G = this.geo(st), y = G.y0 + G.big + 190; return BN_SHIPS.map((_, k) => ({ k, x: 60 + (k % 3) * 300, y: y + Math.floor(k / 3) * 110, w: 290, h: 96 })); },
  cellAt(G, x, y, clampIt) { let c = Math.floor((x - G.x0) / G.S), r = Math.floor((y - G.y0) / G.S); if (clampIt) { c = clamp(c, 0, 9); r = clamp(r, 0, 9); } return c < 0 || r < 0 || c > 9 || r > 9 ? -1 : r * 10 + c; },
  dragPlan(st, q) { /* bateau dessiné : sens donné par les deux premières cases, longueur = celle du bateau choisi */
    const d = q.drag; if (!d || d.b === d.a) return null; const F = st.fl[q.seat], r0 = Math.floor(d.a / 10), c0 = d.a % 10, dr = Math.floor(d.b / 10) - r0, dc = d.b % 10 - c0, hz = Math.abs(dc) >= Math.abs(dr), dir = hz ? Math.sign(dc) : Math.sign(dr), n = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
    const free = BN_SHIPS.map((_, k) => k).filter((k) => !F.ships[k]); if (!free.length) return null;
    let k = free.find((j) => BN_SHIPS[j][0] === n && j === q.cur); if (k === undefined) k = n > 2 ? free.find((j) => BN_SHIPS[j][0] === n) : undefined; if (k === undefined) k = free.includes(q.cur) ? q.cur : free[0];
    const L = BN_SHIPS[k][0], cells = []; let sr = r0, sc = c0; /* si ça dépasse du bord, on recule le bateau pour qu'il tienne */ const er = r0 + (hz ? 0 : dir * (L - 1)), ec = c0 + (hz ? dir * (L - 1) : 0); if (er < 0) sr -= er; if (er > 9) sr -= er - 9; if (ec < 0) sc -= ec; if (ec > 9) sc -= ec - 9;
    for (let t = 0; t < L; t++) { const r = sr + (hz ? 0 : dir * t), c = sc + (hz ? dir * t : 0); cells.push(r * 10 + c); }
    cells.sort((a, b) => a - b); return { k, cells, hz, bad: !this.fits(st, q.seat, cells) }; },
  tabs(st, s) { const f = this.foes(st, s), w = Math.min(300, 900 / Math.max(1, f.length)); return f.map((t, k) => ({ t, x: 500 + (k - (f.length - 1) / 2) * (w + 10) - w / 2, y: 150, w, h: 110 })); },
  update(st, dt, pr, held, taps0, sticks, flicks, touch, raw) { const taps = (raw || []).filter((e) => e.ty === 'd');
    if (!st.fl || st.phase !== 'play') return; st.mt = Math.max(0, st.mt - dt); if (st.pop) { st.pop.t += dt; if (st.pop.t > 1.5) st.pop = null; }
    const G = this.geo(st);
    if (st.stage === 'place') {
      if (E.mode !== 'local') { for (const t of raw || []) { const q = st.players[t.seat >= 0 ? t.seat : E.mySeat]; if (!q || q.bot || q.ready) continue; this.placeEv(st, q, t, G); } }
      else if (st.pi >= 0) { const q = st.players[st.pi]; for (const t of raw || []) { if (this.hidden(st) && !st.rv) { if (t.ty === 'd') st.rv = true; continue; } this.placeEv(st, q, t, G); } }
      if (st.players.every((q) => q.ready)) { st.stage = 'fight'; st.turn = st.players[0].seat; st.rv = false; st._bt = 1; st.msg = 'Feu à volonté !'; st.mt = 1.5; fx('go'); }
      return;
    }
    if (st.anim) { st.anim.a += dt; if (st.anim.a > 0.55) this.resolve(st); return; }
    if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) { if (st.again) { st.again = false; st._bt = rnd(0.4, 0.7); } else this.nextTurn(st); } return; }
    const cur = st.players[st.turn]; if (cur.out) { this.nextTurn(st); return; }
    if (cur.tgt < 0 || st.players[cur.tgt].out || cur.tgt === cur.seat) cur.tgt = this.foes(st, cur.seat)[0];
    if (cur.bot) { st.ctgt = cur.tgt; st._bt -= dt; if (st._bt > 0) return; const [t, i] = this.botPick(st, cur.seat); cur.tgt = t; this.fire(st, cur.seat, t, i); return; }
    st.ctgt = cur.tgt;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (this.hidden(st) && !st.rv) { st.rv = true; return; }
      const tb = this.tabs(st, cur.seat).find((b) => t.x > b.x && t.x < b.x + b.w && t.y > b.y && t.y < b.y + b.h); if (tb) { cur.tgt = tb.t; fx('tap'); return; }
      const c = Math.floor((t.x - G.x0) / G.S), r = Math.floor((t.y - G.y0) / G.S); if (c < 0 || r < 0 || c > 9 || r > 9) continue;
      if (this.fire(st, cur.seat, cur.tgt, r * 10 + c)) return;
    }
  },
  placeEv(st, q, t, G) {
    const s = q.seat, F = st.fl[s];
    if (t.ty === 'd') {
      const bt = cBtnHit(this.btnsPlace(Object.assign({}, st, { pi: s })), t);
      if (bt) { if (bt.act === 'auto') { this.auto(st, s); q.cur = BN_SHIPS.length; fx('pop'); } else if (bt.act === 'ok' && this.placed(st, s)) { q.ready = 1; fx('good'); st.pi = this.nextPlacer(st); st.rv = false; } return; }
      const lr = this.listRects(st).find((r) => t.x > r.x && t.x < r.x + r.w && t.y > r.y && t.y < r.y + r.h); if (lr) { if (F.ships[lr.k]) this.lift(st, s, lr.k); q.cur = lr.k; fx('tap'); return; }
      const i = this.cellAt(G, t.x, t.y); if (i < 0) return;
      if (F.g[i] >= 0) { const k = F.g[i]; this.lift(st, s, k); q.cur = k; q.drag = null; fx('tap'); return; }
      q.drag = { a: i, b: i, id: t.id }; return;
    }
    if (!q.drag || (t.id !== undefined && q.drag.id !== undefined && t.id !== q.drag.id)) return;
    if (t.ty === 'm') { const i = this.cellAt(G, t.x, t.y, true); if (i !== q.drag.b) { q.drag.b = i; fx('tap'); } return; }
    if (t.ty === 'u') { const i = this.cellAt(G, t.x, t.y, true); if (i >= 0) q.drag.b = i; const P = this.dragPlan(st, q); q.drag = null; if (!P) return;
      if (!P.cells || P.bad) { fx('bad'); return; } this.put(st, s, P.k, P.cells, P.hz); fx('flip'); const nx = BN_SHIPS.findIndex((_, j) => !F.ships[j]); q.cur = nx < 0 ? BN_SHIPS.length : nx; }
  },
  viewer(st) { if (E.mode !== 'local') return E.mySeat; const L = this.locals(st); if (L.length === 1) return L[0].seat; if (st.stage === 'place') return st.rv ? st.pi : -1; const cur = st.players[st.turn]; return !cur.bot && st.rv ? cur.seat : -1; },
  grid(c, G, x0, y0, S, label) { c.fillStyle = 'rgba(0,30,60,.35)'; rr(c, x0 - 8, y0 - 8, S * 10 + 16, S * 10 + 16, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; for (let k = 0; k <= 10; k++) { c.beginPath(); c.moveTo(x0 + k * S, y0); c.lineTo(x0 + k * S, y0 + S * 10); c.moveTo(x0, y0 + k * S); c.lineTo(x0 + S * 10, y0 + k * S); c.stroke(); }
    if (label) { c.font = `800 ${S * 0.3}px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k < 10; k++) { c.fillText('ABCDEFGHIJ'[k], x0 + (k + 0.5) * S, y0 - S * 0.28); c.fillText(String(k + 1), x0 - S * 0.3, y0 + (k + 0.5) * S); } } },
  ships(c, st, s, x0, y0, S, showAll, T) { const F = st.fl[s]; F.ships.forEach((sh, k) => { if (!sh || (!showAll && sh.sunk < 0)) return; const a = sh.cells[0], b = sh.cells[sh.cells.length - 1], x = x0 + (a % 10) * S + S * 0.1, y = y0 + Math.floor(a / 10) * S + S * 0.1, w = (b % 10 - a % 10 + 1) * S - S * 0.2, h = (Math.floor(b / 10) - Math.floor(a / 10) + 1) * S - S * 0.2; bnShip(c, x, y, w, h, sh.hz, sh.sunk >= 0 ? SEATS[sh.sunk].c : '#9aa7b4', null, sh.sunk >= 0, T); }); },
  shots(c, st, t, x0, y0, S, T) { const sh = st.sh[t], F = st.fl[t]; for (let i = 0; i < 100; i++) { const v = sh[i]; if (!v) continue; const x = x0 + (i % 10 + 0.5) * S, y = y0 + (Math.floor(i / 10) + 0.5) * S;
      if (v === 1) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(2, S * 0.04); c.beginPath(); c.arc(x, y, S * 0.26, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, S * 0.1, 0, TAU); c.fill(); }
      else { const sunk = F.ships[F.g[i]].sunk >= 0; if (!sunk) { c.fillStyle = 'rgba(255,90,40,.35)'; c.beginPath(); c.arc(x, y, S * 0.42, 0, TAU); c.fill(); } emoji(c, sunk ? '💀' : '🔥', x, y + (sunk ? 0 : Math.sin(T * 8 + i) * S * 0.03), S * (sunk ? 0.45 : 0.55), 0); } } },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0, [s0, s1, deco] = bnSea(), sea = seaTheme();
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s0); g.addColorStop(1, s1); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
    c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 3; for (let i = 0; i < 30; i++) { const y = (i * 97 + T * 14) % H, x = (i * 271) % 1000; c.beginPath(); c.moveTo(x - 40, y); c.quadraticCurveTo(x, y - 8, x + 40, y); c.stroke(); }
    if (deco) for (let i = 0; i < 3; i++) emoji(c, deco, (i * 380 + T * 15) % 1100 - 50, H - 60 - i * 30, 46, Math.sin(T + i) * 0.2);
    if (sea && sea.garland) seaGarland(c, 10, 990, 100, T, sea.garland, 16);
    if (!st.fl) return;
    const G = this.geo(st), V = this.viewer(st);
    if (st.stage === 'place') {
      if (V < 0 || st.players[V].ready) { const who = E.mode === 'local' ? st.pi : -1; c.fillStyle = 'rgba(0,10,30,.6)'; c.fillRect(0, 0, 1000, H);
        if (who >= 0) { spTxt(c, '📱 Passe le téléphone à', 500, H * 0.4, 44, '#fff'); spTxt(c, pname(st, who), 500, H * 0.46, 72, SEATS[who].c); spTxt(c, 'Les autres ne regardent pas 🙈 · Touche pour placer ta flotte', 500, H * 0.53, 30, '#cde'); }
        else spTxt(c, '⏳ Les autres placent leur flotte…', 500, H * 0.45, 44, '#fff');
        return; }
      const q = st.players[V], F = st.fl[V]; spTxt(c, '⚓ ' + pname(st, V) + ' : place ta flotte', 500, 200, 44, SEATS[V].c);
      this.grid(c, G, G.x0, G.y0, G.S, true); this.ships(c, st, V, G.x0, G.y0, G.S, true, T);
      this.btnsPlace(Object.assign({}, st, { pi: V })).forEach((b) => cBtn(c, b));
      { const P = this.dragPlan(st, q); if (P && P.cells) { const a = P.cells[0], b2 = P.cells[P.cells.length - 1], x = G.x0 + (a % 10) * G.S + G.S * 0.1, y = G.y0 + Math.floor(a / 10) * G.S + G.S * 0.1, w = (b2 % 10 - a % 10 + 1) * G.S - G.S * 0.2, h = (Math.floor(b2 / 10) - Math.floor(a / 10) + 1) * G.S - G.S * 0.2; c.globalAlpha = 0.75; bnShip(c, x, y, w, h, P.hz, P.bad ? '#ff5a5a' : '#7CFFB2', null, true, T); c.globalAlpha = 1; spTxt(c, BN_SHIPS[P.k][1] + ' (' + BN_SHIPS[P.k][0] + ')', 500, G.y0 - 40, 30, P.bad ? '#ff8a8a' : '#7CFFB2'); }
        else if (q.drag) { const i = q.drag.a; c.fillStyle = 'rgba(124,255,178,.45)'; c.fillRect(G.x0 + (i % 10) * G.S, G.y0 + Math.floor(i / 10) * G.S, G.S, G.S); } }
      this.listRects(st).forEach(({ k, x: x0r, y: y0r }) => { const [L, n] = BN_SHIPS[k], x = x0r + 10, yy = y0r + 10, on = !F.ships[k], cur = k === q.cur; c.fillStyle = cur ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; rr(c, x - 10, yy - 10, 290, 96, 16); c.fill(); if (on) bnShip(c, x, yy, L * 52, 40, true, '#9aa7b4', null, false, T); else { c.globalAlpha = 0.4; bnShip(c, x, yy, L * 52, 40, true, '#9aa7b4', null, false, T); c.globalAlpha = 1; emoji(c, '✅', x + 250, yy + 20, 34, 0); } c.font = `800 24px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(n + ' (' + L + ')', x, yy + 66); });
      if (!q.drag) spTxt(c, 'Glisse le doigt sur la grille pour dessiner un bateau · touche-le pour l’enlever', 500, G.y0 - 40, 24, '#cde');
      return;
    }
    /* combat */
    const cur = st.players[st.turn], tgt = st.anim ? st.anim.t : st.ctgt >= 0 ? st.ctgt : this.foes(st, cur.seat)[0];
    if (this.hidden(st) && !cur.bot && !st.rv && st.phase === 'play' && !st.anim && !(st.wait > 0)) { c.fillStyle = 'rgba(0,10,30,.6)'; c.fillRect(0, 0, 1000, H); spTxt(c, '📱 Au tour de', 500, H * 0.4, 44, '#fff'); spTxt(c, pname(st, cur.seat), 500, H * 0.46, 72, SEATS[cur.seat].c); spTxt(c, 'Touche pour jouer', 500, H * 0.53, 30, '#cde'); return; }
    /* onglets des cibles */
    const myTurn = !cur.bot && (E.mode !== 'local' ? cur.seat === E.mySeat : true);
    const tabs = this.tabs(st, cur.seat); tabs.forEach((b) => { const q = st.players[b.t], on = b.t === tgt; c.fillStyle = on ? SEATS[b.t].c : 'rgba(0,0,0,.35)'; rr(c, b.x, b.y, b.w, b.h, 22); c.fill(); if (on) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); } emoji(c, q.bot ? '🤖' : q.emo, b.x + 46, b.y + b.h / 2, 54, 0); c.font = `900 ${b.w < 260 ? 24 : 30}px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(q.name.slice(0, 9), b.x + 84, b.y + 36); c.font = `800 22px ${FONT}`; c.fillText('⭐ ' + q.score + ' · 🚢 ' + st.fl[b.t].ships.filter((sh) => sh.sunk < 0).length, b.x + 84, b.y + 76); });
    spTxt(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + pname(st, cur.seat) + (myTurn ? ' : choisis ta cible et tire !' : ' attaque ' + pname(st, tgt) + '…'), 500, 110, 32, SEATS[cur.seat].c);
    /* plateau de la cible */
    this.grid(c, G, G.x0, G.y0, G.S, true); this.ships(c, st, tgt, G.x0, G.y0, G.S, st.phase !== 'play', T); this.shots(c, st, tgt, G.x0, G.y0, G.S, T);
    if (st.anim) { const a = Math.min(1, st.anim.a / 0.55), i = st.anim.i, x = G.x0 + (i % 10 + 0.5) * G.S, y = G.y0 + (Math.floor(i / 10) + 0.5) * G.S; c.strokeStyle = 'rgba(255,230,120,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, G.S * (0.9 - a * 0.5), 0, TAU); c.stroke(); emoji(c, '💣', x, y - (1 - a) * 400, G.S * 0.5, 0.5); }
    if (st.pop) { const a = st.pop.t; c.globalAlpha = Math.max(0, 1 - a / 1.5); spTxt(c, st.pop.txt + ' pts', 500, G.y0 + G.big / 2 - a * 80, 90, SEATS[st.pop.s].c); c.globalAlpha = 1; }
    if (st.mt > 0 && st.msg) spTxt(c, st.msg, 500, G.y0 + G.big + 40, 34, '#ffe08a');
    /* ma flotte (seulement pour celui qui regarde) */
    if (V >= 0 && st.fl[V]) { const ms = G.ms, mx = 60, my = G.my + 20; c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('Ma flotte' + (st.players[V].out ? ' (coulée)' : ''), mx, my - 30); this.grid(c, G, mx, my, ms, false); this.ships(c, st, V, mx, my, ms, true, T); this.shots(c, st, V, mx, my, ms, T); }
    const sx = 560, sy = G.my; c.textAlign = 'left'; st.players.slice().sort((a, b) => b.score - a.score).forEach((q, k) => { c.fillStyle = q.out ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.25)'; rr(c, sx, sy + k * 74, 380, 64, 18); c.fill(); emoji(c, q.out ? '💀' : q.bot ? '🤖' : q.emo, sx + 36, sy + k * 74 + 32, 40, 0); c.font = `900 28px ${FONT}`; c.fillStyle = SEATS[q.seat].c; c.textBaseline = 'middle'; c.fillText(q.name.slice(0, 9), sx + 70, sy + k * 74 + 32); c.fillStyle = '#ffe08a'; c.textAlign = 'right'; c.fillText(q.score + ' pts', sx + 366, sy + k * 74 + 32); c.textAlign = 'left'; });
  },
});
/* ---------- 24. 8 AMÉRICAIN ---------- */
const CR = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], CS = ['♠', '♥', '♦', '♣'];
function drawCardFace(c, x, y, w, h, card, hi) { const su = Math.floor(card / 13); drawCardGen(c, x, y, w, h, CR[card % 13], CS[su], su === 1 || su === 2, { hi }); }
function drawCardBack(c, x, y, w, h) { drawBackGen(c, x, y, w, h); }
function handRects(n) {
  const M = 11, rows = Math.ceil(n / M), w = 128, h = 178, out = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / M), inRow = row === rows - 1 ? n - row * M : M, k = i - row * M;
    const gap = Math.min(w + 8, 1540 / inRow), tot = (inRow - 1) * gap + w;
    out.push([800 - tot / 2 + k * gap, 806 - (rows - 1 - row) * 120, w, h]);
  }
  return out;
}
defGame({
  id: 'huit', name: '8 américain', icon: '🎴', cat: 'cartes', min: 2, max: 4, target: 2, input: 'tap', fixedView: true, orient: 'landscape', fit: 'center', board: [1600, 1000], layout: 'full',
  grad: ['#ff7a59', '#a62f5a'],
  tag: 'Vide ta main',
  how: 'Pose une carte de même couleur (♠♥♦♣) ou de même valeur. Le 8 change la couleur, le 2 fait piocher 2 cartes au suivant, le Valet le fait passer. Pas de carte ? Touche la pioche. Le premier sans carte gagne. Sur un même écran, on se passe la tablette.',
  round(st) {
    const deck = shuffle([...Array(52).keys()]), n = st.players.length, k = n <= 2 ? 7 : 6;
    st.hands = st.players.map(() => deck.splice(0, k));
    let top; do { top = deck.shift(); if (top % 13 === 7 || top % 13 === 1 || top % 13 === 10) deck.push(top); else break; } while (true);
    st.top = top; st.suit = Math.floor(top / 13); st.deck = deck; st.disc = [];
    st.turn = st.round % n; st.choose = false; st._bt = 1; st.msg = ''; st.mt = 0; st.rv = false;
  },
  playable(st, card) { return card % 13 === 7 || card % 13 === st.top % 13 || Math.floor(card / 13) === st.suit; },
  draw1(st, s) { if (!st.deck.length) { st.deck = shuffle(st.disc); st.disc = []; } if (st.deck.length) st.hands[s].push(st.deck.shift()); },
  next(st, skip) { const n = st.players.length; st.turn = (st.turn + 1 + (skip ? 1 : 0)) % n; st.rv = false; st._bt = rnd(0.7, 1.1); },
  play(st, idx) {
    const s = st.turn, card = st.hands[s][idx];
    st.hands[s].splice(idx, 1); st.disc.push(st.top); st.top = card; st.suit = Math.floor(card / 13); fx('flip');
    if (!st.hands[s].length) { win(st, [st.players[s].seat], pname(st, s) + ' n’a plus de cartes !', 2.4); return; }
    const r = card % 13;
    if (r === 7) { st.choose = true; if (st.players[s].bot) this.pickSuit(st, this.botSuit(st, s)); return; }
    if (r === 1) { const n = (s + 1) % st.players.length; this.draw1(st, n); this.draw1(st, n); st.msg = st.players[n].name + ' pioche 2'; st.mt = 1.6; this.next(st, true); return; }
    if (r === 10) { st.msg = st.players[(s + 1) % st.players.length].name + ' passe son tour'; st.mt = 1.6; this.next(st, true); return; }
    this.next(st);
  },
  pickSuit(st, su) { st.suit = su; st.choose = false; st.msg = 'Couleur : ' + CS[su]; st.mt = 1.6; fx('pop'); this.next(st); },
  botSuit(st, s) { const cnt = [0, 0, 0, 0]; st.hands[s].forEach((c) => cnt[Math.floor(c / 13)]++); return cnt.indexOf(Math.max(...cnt)); },
  viewSeat(st) {
    if (E.mode !== 'local') return E.mySeat;
    const hum = st.players.filter((p) => !p.bot);
    if (hum.length === 1) return hum[0].seat;
    return !st.players[st.turn].bot && st.rv ? st.turn : -1;
  },
  update(st, dt, pr, held, taps) {
    st.mt = Math.max(0, st.mt - dt);
    const cur = st.players[st.turn], s = st.turn;
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const h = st.hands[s], opts = h.map((c, i) => i).filter((i) => this.playable(st, h[i]));
      if (!opts.length) { this.draw1(st, s); st.msg = cur.name + ' pioche'; st.mt = 1.2; fx('tap'); this.next(st); return; }
      const non8 = opts.filter((i) => h[i] % 13 !== 7);
      const pickI = cur.bot >= 2 && non8.length ? non8.sort((a, b) => (h[b] % 13 === 1 || h[b] % 13 === 10) - (h[a] % 13 === 1 || h[a] % 13 === 10))[0] : pick(opts);
      this.play(st, pickI); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      if (st.choose) { for (let k = 0; k < 4; k++) { const x = 500 + k * 160; if (t.x > x && t.x < x + 140 && t.y > 400 && t.y < 540) { this.pickSuit(st, k); return; } } continue; }
      const R = handRects(st.hands[s].length);
      for (let i = R.length - 1; i >= 0; i--) { const [x, y, w, h] = R[i]; if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) { if (this.playable(st, st.hands[s][i])) this.play(st, i); else fx('bad'); return; } }
      if (t.x > 850 && t.x < 1010 && t.y > 220 && t.y < 450) { this.draw1(st, s); st.msg = cur.name + ' pioche'; st.mt = 1.2; fx('tap'); this.next(st); return; }
    }
  },
  draw(c, st) {
    cTable(c, '#1f7a4a');
    if (!st.hands) return;
    const n = st.players.length;
    st.players.forEach((p, i) => {
      const x = 800 - (n * 240) / 2 + i * 240 + 20, y = 20, act = i === st.turn;
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.3)'; rr(c, x, y, 200, 90, 24); c.fill();
      emoji(c, p.bot ? '🤖' : p.emo, x + 40, y + 45, 46, 0);
      c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
      c.fillText(p.name.slice(0, 8), x + 72, y + 30); c.font = `800 24px ${FONT}`; c.fillText('🂠 ' + st.hands[i].length, x + 72, y + 64);
    });
    drawCardFace(c, 610, 230, 160, 222, st.top);
    drawCardBack(c, 850, 230, 160, 222);
    c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Pioche', 930, 480);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(500, 341, 50, 0, TAU); c.fill();
    c.font = `60px ${FONT}`; c.fillStyle = st.suit === 1 || st.suit === 2 ? '#ff5d6a' : '#fff'; c.fillText(CS[st.suit], 500, 345);
    const vs = this.viewSeat(st), cur = st.players[st.turn];
    if (st.choose && !cur.bot && vs === st.turn) {
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 280, 1600, 300);
      for (let k = 0; k < 4; k++) { const x = 500 + k * 160; c.fillStyle = '#fffdf7'; rr(c, x, 400, 140, 140, 24); c.fill(); c.font = `90px ${FONT}`; c.fillStyle = k === 1 || k === 2 ? '#d62d3a' : '#1b1b2a'; c.fillText(CS[k], x + 70, 474); }
      c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Choisis la couleur', 800, 340);
    }
    if (vs >= 0) {
      const h = st.hands[vs], R = handRects(h.length), my = vs === st.turn && st.phase === 'play';
      R.forEach(([x, y, w, hh], i) => drawCardFace(c, x, y, w, hh, h[i], my && !st.choose && this.playable(st, h[i])));
    } else if (st.phase === 'play' && !cur.bot) {
      say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, 290, 40, SEATS[cur.seat].c, { single: true });
      say(c, 'puis touche l’écran pour voir ton jeu', 350, 30, '#fff', { single: true, noStroke: true });
      for (let i = 0; i < Math.min(8, st.hands[st.turn].length); i++) drawCardBack(c, 480 + i * 80, 640, 128, 178);
    }
    if (st.mt > 0 && st.msg) say(c, st.msg, 30, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

/* ---------- 25. BOMBERMAN ---------- */
const BM_N = 11, BM_C = 1000 / 11, BM_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const BM_START = [[1, 9], [9, 1], [1, 1], [9, 9]];
defGame({
  id: 'bomber', vcenter: true, name: 'Bomberman', icon: '💣', cat: 'modernes', min: 2, max: 4, target: 3,
  grad: ['#ff7b54', '#7a1f3d'],
  tag: 'Pose et fuis !',
  how: 'Ton bonhomme avance tout seul dans le labyrinthe. Appuie pour poser une bombe : il fait aussitôt demi-tour pour fuir. Les bombes cassent les briques et éliminent les joueurs. Le dernier debout gagne.',
  round(st) {
    const m = new Array(BM_N * BM_N).fill(0);
    for (let y = 0; y < BM_N; y++) for (let x = 0; x < BM_N; x++) {
      if (x === 0 || y === 0 || x === BM_N - 1 || y === BM_N - 1 || (x % 2 === 0 && y % 2 === 0)) m[y * BM_N + x] = 1;
      else if (Math.random() < 0.55) m[y * BM_N + x] = 2;
    }
    for (const [sx, sy] of BM_START) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const x = sx + dx, y = sy + dy; if (x > 0 && y > 0 && x < BM_N - 1 && y < BM_N - 1 && m[y * BM_N + x] === 2) m[y * BM_N + x] = 0; }
    st.m = m; st.bombs = []; st.fl = []; st.t = 0;
    for (const p of st.players) { const [x, y] = BM_START[p.seat]; p.cx = p.tx = x; p.cy = p.ty = y; p.k = 0; p.dir = x === 1 ? 0 : 2; p.alive = 1; }
  },
  free(st, x, y) { return x >= 0 && y >= 0 && x < BM_N && y < BM_N && st.m[y * BM_N + x] === 0 && !st.bombs.some((b) => b.x === x && b.y === y); },
  chooseDir(st, p) {
    for (const d of [p.dir, (p.dir + 1) % 4, (p.dir + 3) % 4, (p.dir + 2) % 4]) { const [dx, dy] = BM_DIR[d]; if (this.free(st, p.cx + dx, p.cy + dy)) { p.dir = d; p.tx = p.cx + dx; p.ty = p.cy + dy; p.k = 0; return; } }
    p.tx = p.cx; p.ty = p.cy;
  },
  pos(p) { return [lerp(p.cx, p.tx, p.k), lerp(p.cy, p.ty, p.k)]; },
  boom(st, b) {
    b.dead = 1; fx('boom');
    const cells = [[b.x, b.y]];
    for (const [dx, dy] of BM_DIR) for (let k = 1; k <= b.r; k++) {
      const x = b.x + dx * k, y = b.y + dy * k, v = st.m[y * BM_N + x];
      if (v === 1) break; cells.push([x, y]); if (v === 2) { st.m[y * BM_N + x] = 0; break; }
    }
    for (const [x, y] of cells) { st.fl.push({ x, y, t: 0.55 }); const o = st.bombs.find((q) => !q.dead && q.x === x && q.y === y); if (o) o.t = Math.min(o.t, 0.05); }
  },
  update(st, dt, pr) {
    st.t += dt;
    for (const p of st.players) if (p.bot && p.alive) {
      const [dx, dy] = BM_DIR[p.dir], ax = p.tx + dx, ay = p.ty + dy, mine = st.bombs.filter((b) => b.o === p.seat).length;
      const soft = st.m[ay * BM_N + ax] === 2 || st.m[p.ty * BM_N + p.tx] === 2;
      const enemy = st.players.some((o) => o !== p && o.alive && ((o.cx === p.tx && Math.abs(o.cy - p.ty) <= 2) || (o.cy === p.ty && Math.abs(o.cx - p.tx) <= 2)));
      if (mine < 1 && p.k > 0.5 && (soft || enemy) && Math.random() < [0, 0.02, 0.05, 0.09][p.bot]) pr.push(p.seat);
    }
    for (const s of pr) {
      const p = st.players[s]; if (!p.alive) continue;
      if (st.bombs.filter((b) => b.o === s && !b.dead).length >= 2) continue;
      const near = p.k < 0.5 ? [p.cx, p.cy] : [p.tx, p.ty];
      if (st.bombs.some((b) => b.x === near[0] && b.y === near[1])) continue;
      st.bombs.push({ x: near[0], y: near[1], t: 2.3, o: s, r: 2 }); fx('pop');
      if (p.k >= 0.5 && (p.tx !== p.cx || p.ty !== p.cy)) { [p.cx, p.tx] = [p.tx, p.cx]; [p.cy, p.ty] = [p.ty, p.cy]; p.k = 1 - p.k; p.dir = (p.dir + 2) % 4; }
      else if (p.tx === p.cx && p.ty === p.cy) this.chooseDir(st, p);
    }
    for (const p of st.players) {
      if (!p.alive) continue;
      if (p.tx === p.cx && p.ty === p.cy) { this.chooseDir(st, p); continue; }
      p.k += 3.3 * dt;
      if (p.k >= 1) { p.cx = p.tx; p.cy = p.ty; p.k = 0; const [dx, dy] = BM_DIR[p.dir]; if (this.free(st, p.cx + dx, p.cy + dy)) { p.tx = p.cx + dx; p.ty = p.cy + dy; } else this.chooseDir(st, p); }
    }
    for (const b of st.bombs) { b.t -= dt; if (b.t <= 0 && !b.dead) this.boom(st, b); }
    st.bombs = st.bombs.filter((b) => !b.dead);
    st.fl.forEach((f) => (f.t -= dt)); st.fl = st.fl.filter((f) => f.t > 0);
    for (const p of st.players) {
      if (!p.alive) continue;
      const [x, y] = this.pos(p), gx = Math.round(x), gy = Math.round(y);
      if (st.fl.some((f) => f.x === gx && f.y === gy)) { p.alive = 0; fx('fall'); }
    }
    const al = st.players.filter((p) => p.alive);
    if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' dernier debout !' : 'Tout le monde a sauté !'); return; }
    if (st.t > 100) win(st, [], 'Temps écoulé : égalité');
  },
  draw(c, st) {
    if (!st.m) return;
    for (let y = 0; y < BM_N; y++) for (let x = 0; x < BM_N; x++) {
      const v = st.m[y * BM_N + x], X = x * BM_C, Y = y * BM_C;
      if (v === 1) { c.fillStyle = '#5b6178'; c.fillRect(X, Y, BM_C, BM_C); c.fillStyle = '#7b819a'; c.fillRect(X + 4, Y + 4, BM_C - 8, BM_C - 14); }
      else { c.fillStyle = (x + y) % 2 ? '#3fa35a' : '#46ad61'; c.fillRect(X, Y, BM_C, BM_C); }
      if (v === 2) { c.fillStyle = '#b8643a'; rr(c, X + 4, Y + 4, BM_C - 8, BM_C - 8, 10); c.fill(); c.strokeStyle = '#8a4420'; c.lineWidth = 4; c.beginPath(); c.moveTo(X + 6, Y + BM_C / 2); c.lineTo(X + BM_C - 6, Y + BM_C / 2); c.moveTo(X + BM_C / 2, Y + 6); c.lineTo(X + BM_C / 2, Y + BM_C / 2); c.stroke(); }
    }
    for (const b of st.bombs) {
      if (b.t < 0.9) { c.fillStyle = 'rgba(255,60,60,' + (0.15 + 0.15 * Math.sin(st.time * 20)) + ')'; for (const [dx, dy] of BM_DIR) for (let k = 0; k <= b.r; k++) { const x = b.x + dx * k, y = b.y + dy * k, v = st.m[y * BM_N + x]; if (v === 1) break; c.fillRect(x * BM_C, y * BM_C, BM_C, BM_C); if (v === 2) break; } }
      emoji(c, '💣', (b.x + 0.5) * BM_C, (b.y + 0.5) * BM_C, 64 * (1 + 0.08 * Math.sin(st.time * 12)));
    }
    for (const f of st.fl) { c.fillStyle = 'rgba(255,170,40,.85)'; c.fillRect(f.x * BM_C + 4, f.y * BM_C + 4, BM_C - 8, BM_C - 8); emoji(c, '🔥', (f.x + 0.5) * BM_C, (f.y + 0.5) * BM_C, 58); }
    for (const p of st.players) {
      if (p.cx === undefined) continue;
      const [x, y] = this.pos(p), X = (x + 0.5) * BM_C, Y = (y + 0.5) * BM_C;
      if (!p.alive) { emoji(c, '👻', X, Y, 56); continue; }
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(X, Y, 36, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
      emoji(c, p.bot ? '🤖' : p.emo, X, Y, 46);
      const [dx, dy] = BM_DIR[p.dir]; c.fillStyle = '#fff'; c.beginPath(); c.arc(X + dx * 40, Y + dy * 40, 8, 0, TAU); c.fill();
    }
  },
});

/* ---------- 26. BRIS DE BRIQUES (version Récré) ---------- */
defGame({
  id: 'briques', name: 'Briques à 4', icon: '🟫', cat: 'modernes', min: 2, max: 4, target: 99, input: 'touch',
  ctrlPos(st, s) { const p = st.players[s]; return s < 2 ? [p.pos, s === 0 ? (st.H || 1000) - 45 : 45] : [s === 2 ? 45 : 955, p.pos]; },
  seatRot(s) { return E.st && E.st.H ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  init(st) { if (st.players.length === 2) st.H = stretchH(); },
  touchSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const d = pgD(p.seat, x, y, st.H); if (d < bd) { bd = d; best = p.seat; } } return best; },
  grad: ['#8a2b3a', '#c9a24a'],
  tag: 'Casse plus que les autres',
  how: 'Chacun défend son côté avec sa raquette, qui suit son doigt, et a sa propre balle. Chaque brique cassée par ta balle rapporte 1 point. Laisser passer une balle coûte 2 points.',
  round(st) {
    st.br = []; const oy = ((st.H || 1000) - 1000) / 2;
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) if (!((r === 3 || r === 4) && (k === 3 || k === 4))) st.br.push({ x: 300 + k * 50, y: 300 + oy + r * 50, hp: (r === 0 || r === 7 || k === 0 || k === 7) ? 2 : 1 });
    for (const p of st.players) { p.pos = 500; p.alive = 1; p._tt = 0; p._tg = 500; }
    st.balls = st.players.map((p) => this.newBall(p.seat, st.H)); st.t = 0;
  },
  newBall(s, H) {
    H = H || 1000;
    const pos = [[500, H - 100], [500, 100], [100, 500], [900, 500]][s], base = Math.atan2(H / 2 - pos[1], 500 - pos[0]) + rnd(-0.5, 0.5);
    return { x: pos[0], y: pos[1], vx: Math.cos(base) * 420, vy: Math.sin(base) * 420, o: s, w: 0.7 };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    st.t += dt;
    const half = 95, r = 14, owner = [null, null, null, null];
    for (const p of st.players) owner[p.seat] = p;
    for (const p of st.players) {
      if (p.bot) {
        p._tt -= dt;
        if (p._tt <= 0) {
          p._tt = [0, 0.3, 0.15, 0.06][p.bot]; let best = null, bt = 1e9;
          for (const b of st.balls) { const vd = [b.vy, -b.vy, -b.vx, b.vx][p.seat]; if (vd <= 0) continue; const t = pgD(p.seat, b.x, b.y, st.H) / vd; if (t < bt) { bt = t; best = b; } }
          p._tg = best ? pgU(p.seat, best.x, best.y) + (p.seat < 2 ? best.vx : best.vy) * bt * 0.8 + rnd(-1, 1) * [0, 110, 60, 25][p.bot] : 500;
        }
      }
      if (p.bot) p.pos = clamp(p.pos + clamp((p._tg - p.pos) / 50, -1, 1) * 720 * dt, half, 1000 - half);
      else if (touch[p.seat].on) { const tg = p.seat < 2 ? touch[p.seat].x : touch[p.seat].y; p.pos = clamp(p.pos + clamp(tg - p.pos, -2400 * dt, 2400 * dt), half, 1000 - half); }
    }
    for (const b of st.balls) {
      if (b.w > 0) { b.w -= dt; continue; }
      const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      for (const q of st.br) {
        if (q.hp <= 0) continue;
        if (b.x + r > q.x && b.x - r < q.x + 46 && b.y + r > q.y && b.y - r < q.y + 46) {
          const fromX = ox + r <= q.x || ox - r >= q.x + 46;
          if (fromX) b.vx = -b.vx; else b.vy = -b.vy;
          b.x = ox; b.y = oy; q.hp--; fx(q.hp ? 'hit' : 'pop');
          if (!q.hp) { st.players[b.o].score++; }
          break;
        }
      }
      for (let s = 0; s < 4; s++) {
        const d = pgD(s, b.x, b.y, st.H), d0 = pgD(s, ox, oy, st.H), vd = [b.vy, -b.vy, -b.vx, b.vx][s]; if (vd <= 0) continue;
        const p = owner[s];
        if (!p) { if (d <= r) { if (s < 2) b.vy = -b.vy; else b.vx = -b.vx; fx('bounce'); } continue; }
        const u = pgU(s, b.x, b.y);
        const PL = 58 + r;
        if (d <= PL && d0 >= PL - 24 && Math.abs(u - p.pos) <= half + r) {
          if (s === 0) b.y = (st.H || 1000) - PL; else if (s === 1) b.y = PL; else if (s === 2) b.x = PL; else b.x = 1000 - PL;
          const sp = Math.min(Math.hypot(b.vx, b.vy) * 1.03, 760), off = clamp((u - p.pos) / half, -1, 1) * 0.9, out = -sp * Math.cos(off), along = sp * Math.sin(off);
          if (s === 0) { b.vy = out; b.vx = along; } else if (s === 1) { b.vy = -out; b.vx = along; } else if (s === 2) { b.vx = -out; b.vy = along; } else { b.vx = out; b.vy = along; }
          b.o = s; fx('bounce');
        } else if (d < -r) { p.score = Math.max(0, p.score - 2); fx('bad'); Object.assign(b, this.newBall(b.o, st.H)); }
      }
    }
    if (st.br.every((q) => q.hp <= 0) || st.t > 80) {
      const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
      st.over = true; win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' casse tout !' : 'Égalité !', 2.4, false); fx('big');
    }
  },
  draw(c, st) {
    bgGrad(c, '#3a1620', '#140810');
    if (!st.br) return;
    const H = st.H || 1000;
    for (const q of st.br) if (q.hp > 0) {
      const g = c.createLinearGradient(q.x, q.y, q.x, q.y + 46); g.addColorStop(0, q.hp > 1 ? '#e8e8f0' : '#e0b24a'); g.addColorStop(1, q.hp > 1 ? '#8a8fa3' : '#a8432f');
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, q.x + 4, q.y + 6, 44, 44, 8); c.fill(); c.fillStyle = g; rr(c, q.x + 2, q.y + 2, 44, 44, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, q.x + 6, q.y + 5, 36, 10, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; rr(c, q.x + 2, q.y + 2, 44, 44, 8); c.stroke();
    }
    const owner = [null, null, null, null]; for (const p of st.players) owner[p.seat] = p;
    for (let s = 0; s < 4; s++) {
      const p = owner[s]; c.lineCap = 'round';
      if (!p) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 14; c.beginPath(); if (s === 0) { c.moveTo(0, H - 6); c.lineTo(1000, H - 6); } else if (s === 1) { c.moveTo(0, 6); c.lineTo(1000, 6); } else if (s === 2) { c.moveTo(6, 0); c.lineTo(6, H); } else { c.moveTo(994, 0); c.lineTo(994, H); } c.stroke(); continue; }
      const col = SEATS[s].c, a = p.pos - 95, b = p.pos + 95; c.strokeStyle = col; c.lineWidth = 26; c.beginPath();
      if (s === 0) { c.moveTo(a, H - 45); c.lineTo(b, H - 45); } else if (s === 1) { c.moveTo(a, 45); c.lineTo(b, 45); } else if (s === 2) { c.moveTo(45, a); c.lineTo(45, b); } else { c.moveTo(955, a); c.lineTo(955, b); }
      c.stroke();
    }
    for (const b of st.balls) { c.fillStyle = SEATS[b.o].c; c.shadowColor = SEATS[b.o].c; c.shadowBlur = 18; c.beginPath(); c.arc(b.x, b.y, 14, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x - 4, b.y - 4, 5, 0, TAU); c.fill(); }
    const left = Math.max(0, Math.ceil(80 - (st.t || 0)));
    say(c, '⏱ ' + left + ' s', 0, 40, 'rgba(255,255,255,.85)', { single: true });
  },
});
