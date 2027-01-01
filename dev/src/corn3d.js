'use strict';
/* ===== Cornhole : un seul moteur physique 3D réaliste, partagé par le jeu 2D et la VR =====
   Dimensions officielles : planche 61 × 122 cm, avant à 10 cm du sol, arrière à 30 cm (pente ≈ 9°), trou de 15,24 cm centré à 22,86 cm du bord arrière,
   sacs de 15,24 cm × 3 cm, 27 pieds (8,23 m) entre la ligne de lancer et l'avant de la planche visée.
   Le sac vole (gravité), se pose (le choc vertical mange de la vitesse par frottement), glisse (pente + frottement de Coulomb), se cogne aux autres sacs
   (chocs à quantité de mouvement), peut s'empiler, pousser un sac dans le trou, tomber par l'avant, glisser par-dessus le trou s'il va vite…
   Le 2D affiche ce monde vu de dessus ; la VR le montre en vrai volume et on lance le sac à la main. */
const CB = { BW: 0.61, BL: 1.22, HF: 0.1, HB: 0.3, HR: 0.0762, HD: 0.2286, FRONT: -8.23, BAG: 0.1524, BT: 0.03, MUB: 0.42, MUBS: 0.55, MUG: 1.6, MUIB: 0.72, MUIG: 1.1, G: 9.81, L0: [0, 0.95, -0.4] };
CB.BACK = CB.FRONT - CB.BL; CB.ZC = CB.FRONT - CB.BL / 2; CB.HZ = CB.BACK + CB.HD; CB.TH = Math.atan2(CB.HB - CB.HF, CB.BL);
const cbOnFoot = (x, z) => Math.abs(x) <= CB.BW / 2 && z <= CB.FRONT && z >= CB.BACK;
const cbSurf = (x, z) => (cbOnFoot(x, z) ? CB.HF + (CB.HB - CB.HF) * ((CB.FRONT - z) / CB.BL) : 0);
function cbSolve(tx, ty, tz, el, from) { /* vitesse de lancer pour atteindre (tx, ty, tz) avec une élévation donnée */
  const o = from || CB.L0, dx = tx - o[0], dz = tz - o[2], d = Math.hypot(dx, dz), dh = ty - o[1], c = Math.cos(el), k = d * Math.tan(el) - dh;
  const v = Math.sqrt(Math.max(1, (CB.G * d * d) / (2 * c * c * Math.max(0.05, k)))); return [(dx / d) * v * c, v * Math.sin(el), (dz / d) * v * c]; }
function cbThrow(st, v, from, spin) { const o = from || CB.L0; st.cb.push({ p: [o[0], o[1], o[2]], v: v.slice(), a: rnd(-0.4, 0.4), w: spin === undefined ? rnd(-6, 6) : spin, m: 'air', lv: 0, s: st.turn, ht: 0, f: 0, rest: 0 }); st.fly = 1; fx('swish'); }
function cbStep(st, dt) {
  const B = st.cb, n = 6, h = dt / n, R = CB.BAG / 2;
  for (let it = 0; it < n; it++) {
    for (const b of B) {
      if (b.m === 'in') { b.f = Math.min(1, b.f + h * 3); continue; }
      const bot0 = b.p[1] - CB.BT / 2;
      if (b.m === 'air') {
        b.v[1] -= CB.G * h; const z0 = b.p[2]; b.p = v3add(b.p, b.v, h); b.a += b.w * h; const bot = b.p[1] - CB.BT / 2;
        /* se pose sur un autre sac ? */
        const sup = B.find((o) => o !== b && o.m !== 'air' && o.m !== 'in' && Math.hypot(o.p[0] - b.p[0], o.p[2] - b.p[2]) < CB.BAG * 0.8 && bot <= o.p[1] + CB.BT / 2 && bot0 > o.p[1] + CB.BT / 2 - 0.005);
        if (sup) { const top = sup.p[1] + CB.BT / 2, vy = Math.abs(b.v[1]); sup.v[0] += b.v[0] * 0.35; sup.v[2] += b.v[2] * 0.35; sup.rest = 0; b.v[0] *= 0.35; b.v[2] *= 0.35; const vh = Math.hypot(b.v[0], b.v[2]), k = vh > 0 ? Math.max(0, vh - 0.8 * vy) / vh : 0; b.v = [b.v[0] * k, 0, b.v[2] * k]; b.p[1] = top + CB.BT / 2; b.m = sup.m; b.lv = sup.lv + 1; b.w *= 0.2; fx('tap'); continue; }
        const on = cbOnFoot(b.p[0], b.p[2]), surf = cbSurf(b.p[0], b.p[2]);
        if (on && z0 > CB.FRONT && bot < CB.HF) { b.p[2] = CB.FRONT + R; b.v[2] = Math.abs(b.v[2]) * 0.2; b.v[0] *= 0.6; fx('knock'); continue; } /* cogne le chant avant de la planche */
        if (on && bot <= surf && Math.hypot(b.p[0], b.p[2] - CB.HZ) < CB.HR - 0.02) { b.m = 'in'; b.f = 0; b.v = [0, 0, 0]; fx('goal'); continue; } /* droit dans le trou (« swish ») */
        if (bot <= surf) { const vy = Math.abs(b.v[1]), mu = on ? CB.MUIB : CB.MUIG, vh = Math.hypot(b.v[0], b.v[2]), k = vh > 0 ? Math.max(0, vh - mu * vy) / vh : 0; /* choc : le frottement mange la vitesse horizontale */
          b.v = [b.v[0] * k, 0, b.v[2] * k]; b.p[1] = surf + CB.BT / 2; b.m = on ? 'board' : 'grass'; b.lv = 0; b.w *= on ? 0.35 : 0.1; fx(on ? 'knock' : 'tap'); }
        continue; }
      /* glisse sur la planche ou l'herbe */
      if (b.lv > 0) { const sup = B.find((o) => o !== b && o.m === b.m && o.lv === b.lv - 1 && Math.hypot(o.p[0] - b.p[0], o.p[2] - b.p[2]) < CB.BAG * 0.75);
        if (!sup) { b.lv--; } else { const rv = [b.v[0] - sup.v[0], b.v[2] - sup.v[2]], rs = Math.hypot(rv[0], rv[1]), dec = 0.9 * CB.G * h; if (rs <= dec) { b.v[0] = sup.v[0]; b.v[2] = sup.v[2]; } else { b.v[0] -= (rv[0] / rs) * dec; b.v[2] -= (rv[1] / rs) * dec; }
          b.p[0] += b.v[0] * h; b.p[2] += b.v[2] * h; b.p[1] = sup.p[1] + CB.BT; b.a += b.w * h; b.w *= 0.9; continue; } }
      const onB = b.m === 'board', mu = onB ? CB.MUB : CB.MUG, gs = onB ? CB.G * Math.sin(CB.TH) : 0, gn = onB ? CB.G * Math.cos(CB.TH) : CB.G, sp = Math.hypot(b.v[0], b.v[2]);
      if (sp < 0.04 && gs <= CB.MUBS * gn) { b.v[0] = 0; b.v[2] = 0; b.rest += h; }
      else { b.rest = 0; b.v[2] += gs * h; const sp2 = Math.hypot(b.v[0], b.v[2]), dec = mu * gn * h; if (sp2 <= dec) { b.v[0] = 0; b.v[2] = 0; } else { b.v[0] -= (b.v[0] / sp2) * dec; b.v[2] -= (b.v[2] / sp2) * dec; } }
      b.p[0] += b.v[0] * h; b.p[2] += b.v[2] * h; b.a += b.w * h; b.w *= onB ? 0.97 : 0.8;
      if (onB && !cbOnFoot(b.p[0], b.p[2])) { b.m = 'air'; b.v[1] = 0; continue; } /* tombe de la planche */
      b.p[1] = (onB ? cbSurf(b.p[0], b.p[2]) : 0) + CB.BT / 2;
      if (onB && b.lv === 0) { if (Math.hypot(b.p[0], b.p[2] - CB.HZ) < CB.HR - 0.004) { b.ht += h; if (b.ht > 0.06) { b.m = 'in'; b.v = [0, 0, 0]; fx('goal'); } } else b.ht = 0; } /* au-dessus du trou assez longtemps : il tombe (un sac rapide peut le survoler) */
    }
    /* chocs entre sacs posés (même étage) */
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], c = B[j]; if (a.m === 'in' || c.m === 'in' || a.lv !== c.lv) continue; if (a.m === 'air' && c.m === 'air') continue;
      if (Math.abs(a.p[1] - c.p[1]) > CB.BT * 1.2) continue; const dx = c.p[0] - a.p[0], dz = c.p[2] - a.p[2], d = Math.hypot(dx, dz), md = CB.BAG * 0.92; if (d >= md || d < 1e-6) continue;
      const nx = dx / d, nz = dz / d, rv = (c.v[0] - a.v[0]) * nx + (c.v[2] - a.v[2]) * nz, ov = (md - d) / 2; a.p[0] -= nx * ov; a.p[2] -= nz * ov; c.p[0] += nx * ov; c.p[2] += nz * ov;
      if (rv < 0) { const j2 = (-(1 + 0.2) * rv) / 2; a.v[0] -= j2 * nx; a.v[2] -= j2 * nz; c.v[0] += j2 * nx; c.v[2] += j2 * nz; a.rest = c.rest = 0; if (Math.abs(rv) > 0.3) fx('tap'); } }
  }
}
function cbMoving(st) { return st.cb.some((b) => b.m === 'air' || (b.m !== 'in' && Math.hypot(b.v[0], b.v[2]) > 0.02) || (b.m === 'in' && b.f < 1)); }
/* ---------- projection 2D (vue de dessus) ---------- */
function cbTo2D(G, x, z) { const s = G.h / CB.BL, zf = G.y + G.h / 2; if (z <= CB.FRONT) return [G.x + x * s, G.y + (z - CB.ZC) * s]; const k = clamp((z - CB.FRONT) / (CB.L0[2] - CB.FRONT), 0, 1.2); return [G.x + x * s * (1 - k * 0.3), lerp(zf, G.oy, k)]; }
(function () {
  const G = GMAP.cornhole; if (!G) return;
  G.how = 'Chacun lance un sac à tour de rôle (4 sacs chacun par manche) : d’un geste du doigt vers la planche (la direction vise, la vitesse règle la distance), ou à la main en VR. Vraie physique : le sac glisse sur la planche en pente, freine, se cogne aux autres, peut s’empiler, pousser un sac dans le trou, tomber par l’avant ou survoler le trou s’il va trop vite. On compte à la fin de la manche : sac dans le trou = 3 points, sac sur la planche = 1. Le premier à 21 points gagne (ou le meilleur après 5 manches).';
  G.manche = function (st) { const n = st.order.length; st.first = st.m % n; st.k = 0; st.turn = st.order[st.first]; st.cb = []; st.bags = []; st.fly = 0; st.fb = null; st.sum = null; st.wait = 0; st._bt = rnd(1, 1.6); };
  G.count = function (st) { const r = {}; for (const p of st.players) r[p.seat] = { h: 0, b: 0 }; for (const b of st.cb) { if (b.m === 'in') r[b.s].h++; else if (b.m === 'board') r[b.s].b++; } return r; };
  G.sync = function (st) { const Gb = this.B(st); st.bags = st.cb.map((b) => { const [x, y] = cbTo2D(Gb, b.p[0], b.p[2]); return { x: Math.round(x), y: Math.round(y), h: Math.round(Math.max(0, b.p[1] - (b.m === 'air' ? 0 : cbSurf(b.p[0], b.p[2]))) * 100) / 100, a: Math.round(b.a * 100) / 100, s: b.s, inn: b.m === 'in' ? 1 : 0, f: Math.round(b.f * 100) / 100, lv: b.lv, air: b.m === 'air' ? 1 : 0 }; }); };
  G.throw2D = function (st, a, pw) { /* geste du doigt → vrai lancer 3D (élévation 35°) */
    const dist = (CB.HZ - CB.L0[2]) * -1 * (pw / 0.62), tx = Math.sin(a) * dist, tz = CB.L0[2] - Math.cos(a) * dist; cbThrow(st, cbSolve(tx, cbSurf(tx, tz), tz, 0.61)); };
  G.update = function (st, dt, pr, held, taps, sticks, flicks) {
    if (!st.order || st.phase !== 'play' || !st.cb) return;
    cbStep(st, dt); this.sync(st);
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.sum) { st.sum.t -= dt; if (st.sum.t > 0) return; st.sum = null; st.m++; const best = Math.max(...st.players.map((q) => q.pts)); if (best >= CH_WIN || st.m >= CH_MAXM) { const ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); if (ws.length === 1 || st.m >= CH_MAXM + 2) { win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; } } this.manche(st); return; }
    if (cbMoving(st)) return;
    if (st.fly) { st.fly = 0; st.wait = 0.6; }
    if (st.wait > 0) {
      st.wait -= dt; if (st.wait > 0) return;
      st.k++; const n = st.order.length;
      if (st.k >= CH_BAGS * n) { const r = this.count(st), lines = []; for (const p of st.players) { const v = r[p.seat].h * 3 + r[p.seat].b; p.pts += v; lines.push([p.seat, v, r[p.seat].h, r[p.seat].b]); } st.sum = { t: 3.2, lines }; fx('win'); return; }
      st.turn = st.order[(st.first + st.k) % n]; st._bt = rnd(0.8, 1.4); return; }
    const p = st.players[st.turn];
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const er = [0, 0.3, 0.17, 0.09][p.bot], push = st.cb.some((b) => b.m === 'board' && b.s !== p.seat && Math.hypot(b.p[0], b.p[2] - CB.HZ) < 0.3) && Math.random() < 0.3; /* parfois il vise plus court pour pousser un sac dans le trou */
      const tx = rnd(-1, 1) * er * 0.45, tz = CB.HZ + (push ? 0.35 : 0.42) + rnd(-1, 1) * er * 0.9; cbThrow(st, cbSolve(tx, cbSurf(tx, tz), tz, 0.61 + rnd(-0.05, 0.05))); return; }
    if (this.vrSim && this.vrSim(st)) return; /* en VR, c'est la main qui lance */
    for (const f of flicks) { if (f.seat !== st.turn || f.vy > -60) continue; const raw = (Math.hypot(f.vx, f.vy) - 180) / 1320, a = Math.atan2(f.vx, -f.vy) * 0.12; this.throw2D(st, a, 0.62 + (raw - 0.62) * 0.55); return; }
  };
  G.draw = function (c, st) {
    const H = st.H || 1000, Gb = this.B(st), bs = Gb.bs;
    c.fillStyle = '#5fa04e'; c.fillRect(0, 0, 1000, Math.max(1000, H)); c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < H; i += 100) c.fillRect(0, i, 1000, 50);
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, Gb.x - Gb.w / 2 + 18, Gb.y - Gb.h / 2 + 26, Gb.w, Gb.h, 14); c.fill();
    const L = Gb.x - Gb.w / 2, T = Gb.y - Gb.h / 2, s = Gb.h / CB.BL, hx = Gb.x, hy = Gb.y + (CB.HZ - CB.ZC) * s, hr = CB.HR * s, W = CB.BW * s;
    const wg = c.createLinearGradient(Gb.x - W / 2, 0, Gb.x + W / 2, 0); wg.addColorStop(0, '#e2b06b'); wg.addColorStop(0.5, '#efc382'); wg.addColorStop(1, '#d9a35b'); c.fillStyle = wg; rr(c, Gb.x - W / 2, T, W, Gb.h, 14); c.fill();
    c.strokeStyle = 'rgba(120,70,20,.25)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(Gb.x - W / 2 + (W * i) / 5, T + 8); c.lineTo(Gb.x - W / 2 + (W * i) / 5, T + Gb.h - 8); c.stroke(); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 12; rr(c, Gb.x - W / 2, T, W, Gb.h, 14); c.stroke();
    c.fillStyle = '#1e3a8a'; c.fillRect(Gb.x - W / 2 + 6, Gb.y + Gb.h * 0.06, W - 12, Gb.h * 0.12); c.fillStyle = '#f2f2f2'; c.fillRect(Gb.x - W / 2 + 6, Gb.y + Gb.h * 0.06 + Gb.h * 0.045, W - 12, Gb.h * 0.03);
    const hg = c.createRadialGradient(hx, hy - hr * 0.3, hr * 0.2, hx, hy, hr); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#2a1a0a'); c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); c.strokeStyle = '#6b4a20'; c.lineWidth = 5; c.stroke();
    if (!st.order) return; const bsz = CB.BAG * s;
    for (const b of st.bags || []) if (b.inn && b.f < 1) this.bag(c, hx + (b.x - hx) * (1 - b.f), hy + (b.y - hy) * (1 - b.f), b.a, b.s, 1 - b.f * 0.7, bsz, 1 - b.f);
    for (const lv of [0, 1, 2, 3]) for (const b of st.bags || []) if (!b.inn && !b.air && (b.lv || 0) === lv) this.bag(c, b.x, b.y - lv * 5, b.a, b.s, 1 + lv * 0.05, bsz);
    const inn = (st.bags || []).filter((b) => b.inn && b.f >= 1); inn.forEach((b, i) => { const a = -Math.PI / 2 + (i - (inn.length - 1) / 2) * 0.42; c.fillStyle = SEATS[b.s].c; c.beginPath(); c.arc(hx + Math.cos(a) * (hr + 22), hy + Math.sin(a) * (hr + 22), 11, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); });
    for (const b of st.bags || []) if (b.air) { const z = b.h * s * 0.55; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x, b.y, bsz * 0.5, bsz * 0.25, 0, 0, TAU); c.fill(); this.bag(c, b.x, b.y - z, b.a, b.s, 1 + z / 260, bsz); } /* en vol : ombre au sol, sac plus gros quand il est haut */
    const d = myDrag(st); if (d && !st.fly) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.sx, d.sy); c.lineTo(d.x, d.y); c.stroke(); }
    const cur = st.players[st.turn], n = st.order.length, K = st.k + (st.fly || st.wait > 0 ? 1 : 0);
    if (!st.fly && !st.sum && st.wait <= 0) this.bag(c, Gb.ox, Gb.oy, 0, cur.seat, 1, bs);
    st.order.forEach((s2, i) => { const r = (i - st.first + n) % n, thrown = Math.floor((K - r + n - 1) / n); const left = clamp(CH_BAGS - Math.max(0, thrown), 0, CH_BAGS); const x0 = 40 + (i % 2) * 520, y0 = H - 110 - Math.floor(i / 2) * 50; for (let j = 0; j < left; j++) { c.fillStyle = SEATS[s2].c; rr(c, x0 + j * 34, y0, 28, 24, 7); c.fill(); } });
    scoreLine(c, st, H - 40, (p) => p.pts);
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' · manche ' + (st.m + 1) + ' · premier à ' + CH_WIN, Gb.oy - 120 - (st.H || 1000) / 2, 30, '#fff', { single: true });
    if (st.sum) { const L2 = st.sum.lines; c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, 150, H / 2 - 40 - L2.length * 40, 700, 100 + L2.length * 80, 30); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 40px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('Fin de manche', 500, H / 2 - L2.length * 40); L2.forEach(([s2, v, h2, b2], i) => { const p = st.players[s2]; c.font = `900 34px ${FONT}`; c.fillStyle = SEATS[s2].c; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' : ' + h2 + '×3 + ' + b2 + ' = +' + v + '  (' + p.pts + ')', 500, H / 2 - L2.length * 40 + 70 + i * 70); }); }
  };
  delete G.land; delete G.throwBag; delete G.cf;
  /* ---------- VR : on lance le sac à la main ---------- */
  G.vrSim = (st) => !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st && st.cb && st.players.some((p) => !p.bot));
  G.vr3d = { outdoor: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: cbvFrame, world: cbvWorld,
    shadowBox: () => [0, VR.fy, -5, 6], scoreM: () => M4.mul(M4.tr(2.2, VR.fy + 2.2, CB.ZC), M4.sc(1.6, 0.4, 1)),
    help: (st) => (st && G.vrSim(st) ? ['🎒 Serre le grip : le sac est dans ta main', '🤾 Lancer par en dessous, lâche le grip : vitesse et direction de ta main = vol réel', '🕳️ Trou = 3 points · planche = 1 · B : aide au dosage'] : null) };
})();
function cbvFrame(frame, s, t) {
  const st = E.st, G = GMAP.cornhole; if (!st || !G.vrSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const V = (st.cbv = st.cbv || { hist: [] }), fy = VR.fy; VR.noDot = 1;
  const p = st.players[st.turn], mine = p && !p.bot, can = mine && st.phase === 'play' && !st.fly && !(st.wait > 0) && !st.sum && !cbMoving(st);
  let R = null; for (const src of s.inputSources) { if (!src.gamepad || (src.handedness || 'right') !== (DB.cbHand || 'right')) continue; const sp = src.gripSpace || src.targetRaySpace, pose = sp && frame.getPose(sp, VR.ref); if (!pose) continue; const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)); R = { src, m: pose.transform.matrix, grip: bt(1) || bt(0), B: bt(5) }; }
  V.handM = R ? R.m : null;
  if (R && R.B && !V.bP) { DB.cbAssist = (DB.cbAssist ?? 1) ? 0 : 1; saveDB(); fx('tick'); } V.bP = R && R.B;
  VR.hideRay = can ? DB.cbHand || 'right' : null; V.hand = null;
  if (R) { const hp = [R.m[12], R.m[13] - fy, R.m[14]]; V.hist.push({ t, p: hp }); while (V.hist.length > 14) V.hist.shift(); V.hand = hp;
    if (can && R.grip) V.hold = true;
    else if (V.hold && !R.grip) { V.hold = false; const h = V.hist, a = h[h.length - 1]; let v = [0, 0, 0]; for (let i = h.length - 1; i >= 2; i--) { if (a.t - h[i].t > 140) break; const q0 = h[i - 2], q1 = h[i], w = v3k(v3sub(q1.p, q0.p), 1000 / Math.max(8, q1.t - q0.t)); if (v3len(w) > v3len(v)) v = w; }
      v = v3k(v, 1.22); /* un sac de 450 g lancé avec une manette sans poids : légère compensation */
      if ((DB.cbAssist ?? 1) && Math.hypot(v[0], v[2]) > 1) { const ang = clamp(Math.atan2(v[1], Math.hypot(v[0], v[2])), 0.3, 1.1), dir = Math.atan2(v[0], -v[2]), sp = v3len(v), tz = CB.HZ + 0.3, tx = Math.tan(dir) * (a.p[2] - tz), id = cbSolve(tx, cbSurf(tx, tz), tz, ang, a.p), r = sp / (v3len(id) || 1); if (r > 0.55 && r < 1.6) v = v3add(v, v3sub(v3k(id, clamp(r, 0.85, 1.15)), v), 0.55); } /* aide : rapproche la portée du bon dosage, garde ta direction */
      if (can && Math.hypot(v[0], v[2]) > 1) { cbThrow(st, v, a.p, rnd(-4, 4)); try { R.src.gamepad.hapticActuators[0].pulse(0.5, 40); } catch (e) {} } } }
  const r = G.count(st), me = st.players.find((q) => !q.bot);
  st.vmsg = st.sum ? 'Fin de manche : ' + st.sum.lines.map(([s2, v]) => pname(st, s2) + ' +' + v).join(' · ') : !mine ? 'Au tour de ' + pname(st, p.seat) : can ? (V.hold ? 'Balance le bras par en dessous… et lâche !' : 'Serre le grip pour prendre ton sac') : '🎒 …';
  if (me && !st.sum) st.vmsg += ' · manche ' + (st.m + 1) + ' · 🕳️ ' + r[me.seat].h + ' · 🟫 ' + r[me.seat].b;
  return true;
}
function cbvBoardTex() { return vrTexOnce('cbvBoard', 256, 512, (c) => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#d9a35b'); g.addColorStop(0.5, '#efc382'); g.addColorStop(1, '#d9a35b'); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 90; k++) { c.strokeStyle = `rgba(120,70,20,${0.05 + Math.random() * 0.08})`; c.lineWidth = 1 + Math.random() * 2; const x = Math.random() * 256; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 8, 170, x - 8, 340, x + 4, 512); c.stroke(); }
  c.fillStyle = '#1e3a8a'; c.fillRect(0, 300, 256, 70); c.fillStyle = '#f2f2f2'; c.fillRect(0, 326, 256, 18); c.fillStyle = '#c62828'; c.beginPath(); c.arc(128, 448, 26, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '900 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 128, 450);
  const hy = (CB.HD / CB.BL) * 512, hr = (CB.HR / CB.BW) * 256; c.fillStyle = '#050505'; c.beginPath(); c.arc(128, hy, hr, 0, TAU); c.fill(); c.strokeStyle = '#6b4a20'; c.lineWidth = 4; c.stroke(); }); }
function cbvBagTex(s) { return vrTexOnce('cbBag' + s, 256, 256, (c, w, h) => { const col = SEATS[s].c; c.fillStyle = col; c.fillRect(0, 0, w, h); /* toile de coton (duck cloth) : trame serrée, coutures piquées, écusson */
  for (let y = 0; y < h; y += 3) { c.fillStyle = 'rgba(0,0,0,0.07)'; c.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x, 0, 1, h); } vrNoise(c, w, h, 3000, '0,0,0', 0.03, 0.09, 1, 2, 5 + s);
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.setLineDash([9, 7]); c.strokeRect(14, 14, w - 28, h - 28); c.setLineDash([]); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
  c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(w / 2, h / 2, 34, 0, TAU); c.fill(); c.fillStyle = col; c.font = '900 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', w / 2, h / 2 + 2); }); }
function cbvBagM(X, M, s) { /* sac de 15 cm garni de grains : coussin bombé, bords cousus, toile texturée */
  const { lit, quad } = X, col = [...vrHex(SEATS[s].c), 1], dk = [...vrHex(SEATS[s].c).map((v) => v * 0.6), 1];
  lit(X.M.box, M4.mul(M, M4.sc(CB.BAG * 0.98, CB.BT * 0.55, CB.BAG * 0.98)), dk, 0, [0.05, 6]); /* ourlet */
  lit(X.M.sph, M4.mul(M, M4.sc(CB.BAG * 0.52, CB.BT * 0.58, CB.BAG * 0.52)), col, 0, [0.05, 6]); /* garnissage bombé */
  if (quad) for (const sy of [1, -1]) quad(cbvBagTex(s), M4.mul(M, M4.mul(M4.tr(0, sy * CB.BT * 0.3, 0), M4.mul(M4.rx(-sy * Math.PI / 2), M4.sc(CB.BAG * 0.9, CB.BAG * 0.9, 1)))), 1); }
function cbvBag(X, p, a, s, lv, k) { cbvBagM(X, M4.mul(M4.tr(p[0], p[1], p[2]), M4.mul(M4.ry(a), M4.sc(k || 1, k || 1, k || 1))), s); }
function cbvBoard(X, zf, xo, yaw) { const { lit, quad } = X, fy = VR.fy, th = CB.TH, wood = [0.55, 0.36, 0.18, 1], zc = zf - CB.BL / 2, yc = fy + (CB.HF + CB.HB) / 2, M = M4.mul(M4.tr(xo || 0, 0, 0), M4.ry(yaw || 0));
  const S = M4.mul(M, M4.mul(M4.tr(0, yc, zc), M4.rx(th))); /* plateau incliné */
  lit(X.M.box, M4.mul(S, M4.mul(M4.tr(0, -0.012, 0), M4.sc(CB.BW, 0.018, CB.BL))), wood, 1);
  quad(cbvBoardTex(), M4.mul(S, M4.mul(M4.tr(0, 0.0005, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(CB.BW, CB.BL, 1)))), 1);
  for (const sx of [-1, 1]) lit(X.M.box, M4.mul(S, M4.mul(M4.tr(sx * (CB.BW / 2 - 0.02), -0.05, 0), M4.sc(0.04, 0.09, CB.BL))), wood, 1); /* cadre en tasseaux */
  lit(X.M.box, M4.mul(S, M4.mul(M4.tr(0, -0.05, CB.BL / 2 - 0.02), M4.sc(CB.BW, 0.09, 0.04))), wood, 1); lit(X.M.box, M4.mul(S, M4.mul(M4.tr(0, -0.05, -CB.BL / 2 + 0.02), M4.sc(CB.BW, 0.09, 0.04))), wood, 1);
  for (const sx of [-1, 1]) lit(X.M.box, M4.mul(M, M4.mul(M4.tr(sx * (CB.BW / 2 - 0.05), fy + (CB.HB - 0.05) / 2, zf - CB.BL + 0.06), M4.sc(0.04, CB.HB - 0.05, 0.06))), wood, 1); /* pieds arrière */
  lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, fy, zf - CB.BL + CB.HD), M4.sc(CB.HR * 0.95, CB.HB - 0.06, CB.HR * 0.95))), [0.02, 0.02, 0.02, 1]); }
function cbvWorld(X) {
  const st = E.st; if (!st || !st.cb) return; const V = st.cbv || {}, { lit } = X, fy = VR.fy, G = GMAP.cornhole;
  cbvBoard(X, CB.FRONT, 0, 0); /* planche visée */
  cbvBoard(X, 1.22, -1.0, Math.PI); /* notre planche, derrière la ligne, tournée vers l'autre */
  lit(X.M.box, M4.mul(M4.tr(0, fy + 0.004, 0), M4.sc(2.6, 0.008, 0.05)), [0.95, 0.95, 0.95, 1]); /* ligne de lancer */
  /* décor de jardin : haie, guirlande, glacière, chaises pliantes, arbres */
  lit(X.M.box, M4.mul(M4.tr(0, fy + 0.6, -14), M4.sc(22, 1.2, 0.8)), [0.18, 0.42, 0.2, 1], 0, [0.05, 6]);
  let sd = 33; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) { const x = (r() < 0.5 ? -1 : 1) * (5 + r() * 9), z = 3 - r() * 18; lit(X.M.cyl, M4.mul(M4.tr(x, fy, z), M4.sc(0.18, 2.4, 0.18)), [0.4, 0.26, 0.14, 1]); for (let k = 0; k < 4; k++) lit(X.M.sph, M4.mul(M4.tr(x + (r() - 0.5), fy + 2.4 + r() * 0.8, z + (r() - 0.5)), M4.sc(1.2, 1, 1.2)), [0.2, 0.48 + r() * 0.12, 0.22, 1], 0, [0.05, 6]); }
  for (const sx of [-1, 1]) { lit(X.M.cyl, M4.mul(M4.tr(sx * 2.4, fy, -10.6), M4.sc(0.04, 2.6, 0.04)), [0.3, 0.3, 0.32, 1]); }
  for (let i = 0; i < 16; i++) { const u = i / 15, x = lerp(-2.4, 2.4, u), y = fy + 2.6 - Math.sin(u * Math.PI) * 0.5, on = Math.sin(performance.now() / 400 + i) > -0.2; lit(X.M.sph, M4.mul(M4.tr(x, y, -10.6), M4.sc(0.035, 0.045, 0.035)), on ? [[1, 0.85, 0.4, 1], [1, 0.4, 0.4, 1], [0.5, 0.8, 1, 1]][i % 3] : [0.4, 0.38, 0.3, 1], 0, [1, 4]); }
  lit(X.M.box, M4.mul(M4.tr(1.6, fy + 0.2, 0.6), M4.sc(0.6, 0.4, 0.38)), [0.1, 0.45, 0.8, 1], 0, [0.6, 60]); lit(X.M.box, M4.mul(M4.tr(1.6, fy + 0.42, 0.6), M4.sc(0.62, 0.05, 0.4)), [0.95, 0.95, 0.95, 1]);
  /* les sacs */
  for (const b of st.cb) { if (b.m === 'in') { if (b.f < 1) cbvBag(X, [b.p[0], fy + b.p[1] - b.f * 0.2, b.p[2]], b.a, b.s, 0, 1 - b.f * 0.3); continue; } cbvBag(X, [b.p[0], fy + b.p[1], b.p[2]], b.a + (b.m === 'air' ? 0 : 0), b.s, b.lv); }
  const p = st.players[st.turn];
  if (p && !p.bot && V.handM && G.vrSim(st) && !st.fly && !(st.wait > 0) && !st.sum) { const m = V.handM, L = (DB.cbHand || 'right') === 'left' ? -1 : 1, X0 = [m[0] * L, m[1] * L, m[2] * L], Y0 = [m[4], m[5], m[6]], Z0 = [m[8], m[9], m[10]], c = v3add(v3add([m[12], m[13], m[14]], X0, -0.04), Y0, -0.035);
    cbvBagM(X, new Float32Array([Z0[0], Z0[1], Z0[2], 0, X0[0], X0[1], X0[2], 0, Y0[0], Y0[1], Y0[2], 0, c[0], c[1], c[2], 1]), p.seat); } /* le sac suit la main : à plat dans la paume, il tourne avec elle */
  /* sacs restants de chacun, posés sur notre planche */
  const n = st.order.length, K = st.k + (st.fly || st.wait > 0 ? 1 : 0); st.order.forEach((s2, i) => { const rk = (i - st.first + n) % n, thrown = Math.floor((K - rk + n - 1) / n), left = clamp(CH_BAGS - Math.max(0, thrown), 0, CH_BAGS); for (let j = 0; j < left; j++) cbvBag(X, [-1.0 - 0.2 + (i % 2) * 0.4, fy + 0.25 + j * 0.03, 0.5 + Math.floor(i / 2) * 0.3 + j * 0.01], j, s2, 0); });
  if (p && p.bot) vrOpponent(X, p.seat, 0.9, fy, 0.2, 0, { arms: 'forward' });
}
