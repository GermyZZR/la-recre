'use strict';
/* ===== Tir à l'arc en VR : pas de tir en plein air, avec le geste des archers VR =====
   Main faible : l'arc (grip). Main forte : gâchette près de la corde, on tire vers soi, on relâche.
   Vraie balistique 3D (vitesse selon l'allonge, gravité, vent latéral). À chaque flèche, un défi différent :
   cible fixe, cible qui glisse sur un rail, fruits lancés en l'air, cible lointaine, ballons, pastèque + orange.
   Même déroulé que le jeu 2D : chacun son tour, 3 flèches par tour, 2 tours, le plus de points gagne. */
const ACV = { G: 9.81, V0: 14, VK: 44, DRAW: 0.62, LINE: 0 };
const ACV_ST = [[{ k: 'cible', z: -18, R: 0.61, n: 'Cible à 18 m' }, { k: 'mobile', z: -14, R: 0.4, n: 'Cible mobile' }, { k: 'fruit', z: -11, fr: ['pomme'], n: 'Pomme lancée !' }],
  [{ k: 'cible', z: -30, R: 0.61, n: 'Cible à 30 m' }, { k: 'ballons', n: 'Ballons' }, { k: 'fruit', z: -12, fr: ['pasteque', 'orange'], n: 'Pastèque et orange !' }]];
const ACV_FR = { pomme: { r: 0.06, c: [0.85, 0.12, 0.1, 1], pts: 10 }, orange: { r: 0.065, c: [1, 0.55, 0.08, 1], pts: 8 }, pasteque: { r: 0.13, c: [0.18, 0.5, 0.2, 1], pts: 6 } };
function acvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st && st.order && st.players.some((p) => !p.bot)); }
function acvStage(st) { return ACV_ST[Math.min(1, st.end)][st.n % 3]; }
function acvFaceTex() { return vrTexOnce('acvFace', 512, 512, (c) => { const cols = ['#fff', '#fff', '#1d1d1d', '#1d1d1d', '#2f8fe0', '#2f8fe0', '#e23b33', '#e23b33', '#ffd22e', '#ffd22e']; c.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 10; i++) { c.fillStyle = cols[i]; c.beginPath(); c.arc(256, 256, 256 - i * 25.6, 0, TAU); c.fill(); c.strokeStyle = i === 2 || i === 3 ? '#888' : 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke(); }
  c.strokeStyle = '#333'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(250, 256); c.lineTo(262, 256); c.moveTo(256, 250); c.lineTo(256, 262); c.stroke(); }); }
function acvStrawTex() { return vrTexOnce('acvStraw', 256, 256, (c) => { c.fillStyle = '#c9a14e'; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 2600; k++) { const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * 0.6 - 0.3; c.strokeStyle = `rgba(${Math.random() < 0.5 ? '120,85,30' : '240,210,130'},.55)`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.stroke(); } }, true); }
/* objets visés, en monde, à l'instant T */
function acvTargets(st, T) {
  const S = acvStage(st), fy = VR.fy, out = [], A = st.acv;
  if (S.k === 'cible') out.push({ id: 'c', disc: 1, p: [0, fy + 1.3, S.z], R: S.R });
  else if (S.k === 'mobile') out.push({ id: 'm', disc: 1, p: [Math.sin(T * 0.75) * 4, fy + 1.25, S.z], R: S.R });
  else if (S.k === 'ballons') for (const b of A.bal) { if (b.pop) continue; out.push({ id: 'b' + b.i, sph: 1, p: [b.x + Math.sin(T * 0.6 + b.i) * 0.25, fy + b.y + Math.sin(T * 0.9 + b.i * 2) * 0.2, b.z], R: 0.16, pts: 4, bal: b }); }
  else if (S.k === 'fruit') { const ph = (T - A.fr0) % 3.4; if (ph >= 0 && ph < 2.3) S.fr.forEach((f, i) => { if (A.got[f]) return; const u = ph / 2.3, x = lerp(-5.5, 5.5, u) + i * 0.9, y = fy + 0.9 + 4.8 * u * (1 - u) * 4 * (0.9 + i * 0.1); out.push({ id: f, sph: 1, p: [x, y, S.z - i * 0.6], R: ACV_FR[f].r, pts: ACV_FR[f].pts, fr: f, vx: 11 / 2.3 }); }); }
  return out;
}
function acvReset(st) { /* nouveau défi */
  const A = st.acv, S = acvStage(st); A.got = {}; A.fr0 = A.T + 1.2; A.res = null; A.arrow = null; A.hits = 0;
  if (S.k === 'ballons') { let sd = 7 + st.end * 13 + st.ti * 5; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); A.bal = []; for (let i = 0; i < 7; i++) A.bal.push({ i, x: (r() - 0.5) * 8, y: 1.8 + r() * 2.4, z: -8 - r() * 9, c: [[0.95, 0.2, 0.25, 1], [0.2, 0.55, 1, 1], [1, 0.85, 0.2, 1], [0.35, 0.85, 0.35, 1], [0.8, 0.35, 0.9, 1]][i % 5] }); }
  A.bot = rnd(1.4, 2.4);
}
function acvInit(st) { if (st.acv && st.acv.k0 === st.end * 10 + st.ti * 3 + st.n + (st.turn << 8)) return; const T = st.acv ? st.acv.T : 0; st.acv = { T, stuck: (st.acv && st.acv.stuck) || [], parts: [], k0: st.end * 10 + st.ti * 3 + st.n + (st.turn << 8) }; acvReset(st); }
function acvFire(st, p0, v, seat) { const A = st.acv; A.arrow = { p: p0.slice(), v: v.slice(), t: 0, s: seat }; fx('twang'); }
function acvScoreDisc(tg, q) { const d = Math.hypot(q[0] - tg.p[0], q[1] - tg.p[1]) / tg.R; return d > 1 ? 0 : Math.max(1, 10 - Math.floor(d * 10)); }
function acvStep(st, dt) {
  const A = st.acv, fy = VR.fy; A.T += dt; if (A.res) { A.res.t -= dt; if (A.res.t <= 0) acvNext(st); }
  for (const q of A.parts) { q.t -= dt; q.v[1] -= 9.8 * dt; q.p = v3add(q.p, q.v, dt); } A.parts = A.parts.filter((q) => q.t > 0);
  const w = A.arrow; if (w && !w.done) { const n = 10, h = dt / n;
    for (let i = 0; i < n && !w.done; i++) { const p0 = w.p.slice(); w.v[1] -= ACV.G * h; w.v[0] += (st.wind || 0) * 1.6 * h; w.p = v3add(w.p, w.v, h); w.t += h;
      for (const tg of acvTargets(st, A.T - dt + h * (i + 1))) {
        if (tg.disc) { if ((p0[2] - tg.p[2]) * (w.p[2] - tg.p[2]) <= 0) { const k = (tg.p[2] - p0[2]) / ((w.p[2] - p0[2]) || 1e-6), q = v3add(p0, v3sub(w.p, p0), k); const boss = Math.abs(q[0] - tg.p[0]) < tg.R * 1.15 && Math.abs(q[1] - tg.p[1]) < tg.R * 1.15;
            if (boss) { const v = acvScoreDisc(tg, q); w.done = 1; A.stuck.push({ p: q, d: w.v.slice(), tgt: tg.id, off: v3sub(q, tg.p), s: w.s }); acvResolve(st, v, v === 10 ? 'Dans le mille ! +10' : v ? '+' + v : 'Dans la paille… 0'); break; } } }
        else { const d = v3sub(w.p, p0), L2 = v3dot(d, d) || 1e-9, u = clamp(v3dot(v3sub(tg.p, p0), d) / L2, 0, 1), c = v3add(p0, d, u); if (v3len(v3sub(c, tg.p)) < tg.R + (tg.fr ? 0.05 : 0.03)) { /* petite marge : une flèche qui frôle le fruit le touche */
            if (tg.bal) { tg.bal.pop = 1; A.hits += tg.pts; for (let k = 0; k < 10; k++) A.parts.push({ p: tg.p.slice(), v: [rnd(-2, 2), rnd(-1, 2), rnd(-2, 2)], t: 0.6, c: tg.bal.c, s: 0.02 }); fx('pop'); /* la flèche continue et peut en crever d'autres */ }
            else if (tg.fr) { A.got[tg.fr] = 1; A.hits += tg.pts; const fc = ACV_FR[tg.fr]; for (let k = 0; k < 14; k++) A.parts.push({ p: tg.p.slice(), v: [rnd(-2.5, 2.5) + tg.vx * 0.5, rnd(-0.5, 3), rnd(-2, 2)], t: 0.9, c: k % 2 ? fc.c : tg.fr === 'pasteque' ? [0.95, 0.25, 0.3, 1] : [1, 0.95, 0.7, 1], s: tg.R * 0.35 }); fx('splat' in SFX ? 'splat' : 'pop');
              if (Object.keys(A.got).length >= acvStage(st).fr.length) { w.done = 1; acvResolve(st, A.hits, '🍉 Touché ! +' + A.hits); break; } } } } }
      if (!w.done && (w.p[1] < fy || w.t > 5 || w.p[2] < -80)) { w.done = 1; if (w.p[1] < fy) A.stuck.push({ p: [w.p[0], fy, w.p[2]], d: w.v.slice(), s: w.s }); const S = acvStage(st);
        acvResolve(st, A.hits, S.k === 'ballons' ? (A.hits ? '🎈 ' + A.hits / 4 + ' ballon' + (A.hits > 4 ? 's' : '') + ' ! +' + A.hits : 'Aucun ballon…') : A.hits ? 'Touché ! +' + A.hits : 'Raté'); } } }
  /* robot : il vise (avec son erreur) et tire */
  const p = st.players[st.turn]; if (p && p.bot && !A.arrow && !A.res) { A.bot -= dt; if (A.bot <= 0) { const S = acvStage(st), o = [1.2, fy + 1.45, -0.3], er = [0, 0.02, 0.011, 0.005][p.bot] || 0.01;
      let tg = acvTargets(st, A.T + 0.6)[0]; if (!tg && S.k === 'fruit') { A.bot = 0.3; return; } if (!tg) tg = { p: [0, fy + 2, -12] };
      const sp = ACV.V0 + ACV.VK * 0.92; let aimP = tg.p; for (let it = 0; it < 3; it++) { const dd = v3len(v3sub(aimP, o)), T = dd / sp, f = acvTargets(st, A.T + T).find((x) => x.id === tg.id); if (f) aimP = f.p; }
      const dx = aimP[0] - o[0], dz = aimP[2] - o[2], hd = Math.hypot(dx, dz), T = hd / sp, dy = aimP[1] - o[1] + 0.5 * ACV.G * T * T - 0.5 * (st.wind || 0) * 1.6 * T * T * 0, pitch = Math.atan2(dy, hd) + rnd(-er, er), yaw = Math.atan2(dx - 0.8 * (st.wind || 0) * T * T, -dz) + rnd(-er, er);
      acvFire(st, o, [Math.sin(yaw) * Math.cos(pitch) * sp, Math.sin(pitch) * sp, -Math.cos(yaw) * Math.cos(pitch) * sp], p.seat); } }
}
function acvResolve(st, v, lab) { const A = st.acv, p = st.players[st.turn]; p.pts += v; st.fb = { lab, t: 1.4 }; A.res = { t: 1.6, v }; fx(v >= 9 ? 'goal' : v ? 'hit' : 'bad'); }
function acvNext(st) { /* même fin de flèche que le jeu 2D */
  const A = st.acv; A.res = null; A.arrow = null; st.n++;
  if (st.n >= 3) { st.n = 0; A.stuck = []; st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; } if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; } st.turn = st.order[st.ti]; }
  st.wind = clamp((st.wind || 0) + rnd(-0.5, 0.5), -1, 1); acvInit(st);
}
function acvFrame(frame, s, t) {
  const st = E.st; if (!st || !acvSim(st) || !st.acv) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const A = st.acv, V = (st.acvH = st.acvH || { draw: 0 }), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; VR.hideRay = null; VR.noDot = 1;
  let head = null; { const vp = frame.getViewerPose(VR.ref); if (vp) head = vp.transform ? vp.transform.matrix : vp.views && vp.views[0] && vp.views[0].transform.matrix; }
  let bowS = null, strS = null; const hand = DB.arHand || 'right';
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hd = src.handedness || 'right', o = { src, m: pose.transform.matrix, trig: bt(0), grip: bt(1), stick: bt(3) };
    if (o.stick && !V['s' + hd]) { DB.arHand = hd; saveDB(); } V['s' + hd] = o.stick; if (hd === hand) strS = o; else bowS = o; }
  const p = st.players[st.turn], mine = p && !p.bot, can = mine && st.phase === 'play' && !A.arrow && !A.res;
  V.bowM = null; V.nock = null; V.aim = null;
  if (bowS && bowS.grip) { const gp = [bowS.m[12], bowS.m[13], bowS.m[14]]; let drawing = false;
    if (strS && can) { const sp = [strS.m[12], strS.m[13], strS.m[14]], d = v3len(v3sub(sp, gp));
      if (strS.trig && (V.drawing || d < 0.4)) { drawing = true; V.drawing = 1; V.draw = clamp((d - 0.12) / ACV.DRAW, 0, 1); V.aim = v3k(v3sub(gp, sp), 1 / (d || 1)); V.nock = sp; V.lastAim = V.aim; V.lastDraw = V.draw; V.lastNock = sp; }
      else if (!strS.trig && V.drawing && (V.lastDraw || 0) > 0.1 && V.lastAim) { const spd = ACV.V0 + ACV.VK * V.lastDraw; acvFire(st, v3add(V.lastNock, V.lastAim, 0.72), v3k(V.lastAim, spd), p.seat); V.draw = 0; V.drawing = 0;
        try { strS.src.gamepad.hapticActuators[0].pulse(1, 60); bowS.src.gamepad.hapticActuators[0].pulse(0.8, 90); } catch (e) {} }
      else if (!strS.trig) { V.draw = 0; V.drawing = 0; } }
    else { V.draw = 0; V.drawing = 0; }
    V.bowM = arvBowPose(bowS.m, head ? [head[12], head[13], head[14]] : [0, 1.6, 0], drawing ? V.aim : null);
    if (drawing && V.draw > 0) { V.buzz = (V.buzz || 0) + dt; if (V.buzz > 0.06) { V.buzz = 0; try { strS.src.gamepad.hapticActuators[0].pulse(0.15 + V.draw * 0.6, 40); bowS.src.gamepad.hapticActuators[0].pulse(0.1 + V.draw * 0.4, 40); } catch (e) {} } } }
  else { V.draw = 0; V.drawing = 0; }
  const S = acvStage(st), wv = st.wind || 0;
  st.vmsg = (mine ? S.n + ' · flèche ' + (st.n + 1) + '/3 · ' + (A.arrow ? '🏹 …' : bowS && bowS.grip ? (V.draw > 0 ? 'Puissance ' + Math.round(V.draw * 100) + ' % — relâche' : 'Gâchette près de la corde, tire vers toi') : 'Serre le grip pour prendre l’arc') : 'Au tour de ' + pname(st, p.seat) + ' · ' + S.n) + ' · Vent ' + (Math.abs(wv) < 0.05 ? 'nul' : (wv > 0 ? '→ ' : '← ') + Math.round(Math.abs(wv) * 10) + '/10');
  return true;
}
function acvBoss(X, p, R, face) { const { lit, quad } = X, s = R * 1.2; /* butte de paille sur chevalet, blason */
  lit(X.M.box, M4.mul(M4.tr(p[0], p[1], p[2] - 0.2), M4.sc(s * 2, s * 2, 0.35)), [0.78, 0.62, 0.32, 1], 0, [0.05, 4]);
  quad(acvStrawTex(), M4.mul(M4.tr(p[0], p[1], p[2] - 0.024), M4.sc(s * 2, s * 2, 1)), 1); quad(face, M4.mul(M4.tr(p[0], p[1], p[2] - 0.02), M4.sc(R * 2, R * 2, 1)), 1);
  for (const sx of [-1, 1]) X.lit(X.M.box, M4.mul(M4.tr(p[0] + sx * s * 0.8, (VR.fy + p[1]) / 2 - 0.05, p[2] - 0.45), M4.mul(M4.rx(-0.25), M4.sc(0.06, p[1] - VR.fy + s, 0.06))), [0.45, 0.3, 0.16, 1], 1); }
function acvWorld(X) {
  const st = E.st; if (!st || !st.order) return; if (!st.acv) acvInit(st); const A = st.acv, V = st.acvH || {}, { lit } = X, fy = VR.fy, S = acvStage(st), T = A.T, face = acvFaceTex();
  /* pas de tir : ligne, abri en bois, tables, râteliers, bottes de foin, drapeaux de vent */
  lit(X.M.box, M4.mul(M4.tr(0, fy + 0.005, 0.15), M4.sc(8, 0.01, 0.06)), [0.96, 0.96, 0.96, 1]);
  for (const sx of [-1, 1]) { lit(X.M.box, M4.mul(M4.tr(sx * 2.4, fy + 1.3, 1.6), M4.sc(0.12, 2.6, 0.12)), [0.45, 0.3, 0.16, 1], 1); lit(X.M.box, M4.mul(M4.tr(sx * 2.4, fy + 1.15, 3.2), M4.sc(0.12, 2.3, 0.12)), [0.45, 0.3, 0.16, 1], 1); }
  lit(X.M.box, M4.mul(M4.tr(0, fy + 2.55, 2.4), M4.mul(M4.rx(-0.15), M4.sc(5.2, 0.08, 2.2))), [0.55, 0.22, 0.16, 1], 0, [0.1, 8]);
  lit(X.M.box, M4.mul(M4.tr(-1.6, fy + 0.45, 1.2), M4.sc(1.2, 0.05, 0.5)), [0.55, 0.38, 0.2, 1], 1); for (let k = 0; k < 4; k++) arvDrawArrow(X, [-2.0 + k * 0.22, fy + 0.5, 0.95], [0, 0.05, -1], [0.9, 0.9, 0.3, 1]);
  for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6 + (i > 2 ? 1 : -1), z = -4 - (i % 3) * 7; lit(X.M.cyl, M4.mul(M4.tr(x < 0 ? x - 4 : x + 4, fy + 0.35, z), M4.mul(M4.rz(Math.PI / 2), M4.mul(M4.tr(0, -0.6, 0), M4.sc(0.4, 1.2, 0.4)))), [0.85, 0.7, 0.35, 1], 0, [0.05, 4]); }
  for (const [x, z] of [[-6, -6], [6, -12], [-6, -20], [6, -28]]) { lit(X.M.cyl, M4.mul(M4.tr(x, fy, z), M4.sc(0.03, 3.2, 0.03)), [0.85, 0.85, 0.88, 1], 0, [0.8, 60]); const wv = st.wind || 0, fl = Math.sin(T * 6 + x) * 0.15;
    lit(X.M.box, M4.mul(M4.tr(x, fy + 2.95, z), M4.mul(M4.ry(fl), M4.mul(M4.tr(0.35 * (wv >= 0 ? 1 : -1), 0, 0), M4.mul(M4.rz(-(1 - Math.abs(wv)) * 1.1 * (wv >= 0 ? 1 : -1)), M4.sc(0.7, 0.4, 0.01))))), [1, 0.45, 0.1, 1]); }
  let sd = 91; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const cone = arvCone(VR.gl);
  for (let i = 0; i < 30; i++) { const side = r() < 0.5 ? -1 : 1, x = side * (10 + r() * 14), z = 4 - r() * 50; lit(X.M.cyl, M4.mul(M4.tr(x, fy, z), M4.sc(0.2, 2.6, 0.2)), [0.4, 0.26, 0.14, 1]); for (let k = 0; k < 4; k++) lit(X.M.sph, M4.mul(M4.tr(x + (r() - 0.5), fy + 2.6 + r() * 0.9, z + (r() - 0.5)), M4.sc(1.3, 1.1, 1.3)), [0.2, 0.46 + r() * 0.12, 0.2, 1], 0, [0.05, 6]); }
  for (let i = 0; i < 12; i++) { const ang = Math.PI + (i / 11 - 0.5) * 2.6, d = 80 + r() * 30; lit(cone, M4.mul(M4.tr(Math.sin(ang) * d, fy - 3, Math.cos(ang) * d), M4.sc(22, 16 + r() * 18, 22)), [0.45, 0.6, 0.72, 1], 0, [0.05, 4]); }
  /* le défi en cours */
  const tgs = acvTargets(st, T);
  if (S.k === 'cible' || S.k === 'mobile') { const tg = tgs[0]; if (S.k === 'mobile') { lit(X.M.box, M4.mul(M4.tr(0, fy + 0.25, S.z - 0.3), M4.sc(10, 0.08, 0.12)), [0.4, 0.4, 0.45, 1], 0, [0.8, 60]); } acvBoss(X, tg.p, tg.R, face);
    for (const k of A.stuck) if (k.tgt === tg.id) arvDrawArrow(X, v3add(v3add(tg.p, k.off), v3k(k.d, 1 / v3len(k.d)), 0.12), k.d, [...vrHex(SEATS[k.s].c), 1]); }
  if (S.k !== 'mobile' && S.k !== 'cible' && S.z) {}
  for (const tg of tgs) { if (tg.bal) { lit(X.M.sph, M4.mul(M4.tr(tg.p[0], tg.p[1], tg.p[2]), M4.sc(0.16, 0.2, 0.16)), tg.bal.c, 0, [0.9, 80]); lit(X.M.cyl, M4.mul(M4.tr(tg.p[0], tg.p[1] - 0.95, tg.p[2]), M4.sc(0.003, 0.75, 0.003)), [0.9, 0.9, 0.9, 1]); }
    if (tg.fr) { const f = ACV_FR[tg.fr]; lit(X.M.sph, M4.mul(M4.tr(tg.p[0], tg.p[1], tg.p[2]), M4.mul(M4.rz(T * 5), M4.sc(f.r * (tg.fr === 'pasteque' ? 1.25 : 1), f.r, f.r))), f.c, 0, [0.5, 40]); lit(X.M.cyl, M4.mul(M4.tr(tg.p[0], tg.p[1] + f.r * 0.9, tg.p[2]), M4.sc(0.004, f.r * 0.4, 0.004)), [0.35, 0.22, 0.1, 1]); } }
  if (S.k === 'fruit') { lit(X.M.box, M4.mul(M4.tr(-6, fy + 0.4, S.z), M4.sc(0.9, 0.8, 0.9)), [0.5, 0.33, 0.18, 1], 1); lit(X.M.box, M4.mul(M4.tr(-5.7, fy + 0.95, S.z), M4.mul(M4.rz(-0.6), M4.sc(0.9, 0.1, 0.2))), [0.4, 0.26, 0.14, 1], 1); } /* lanceur de fruits */
  for (const k of A.stuck) if (!k.tgt) arvDrawArrow(X, v3add(k.p, v3k(k.d, 1 / v3len(k.d)), 0.2), k.d, [...vrHex(SEATS[k.s].c), 1]);
  for (const q of A.parts) lit(X.M.sph, M4.mul(M4.tr(q.p[0], q.p[1], q.p[2]), M4.sc(q.s, q.s, q.s)), q.c);
  if (A.arrow && !A.arrow.done) arvDrawArrow(X, A.arrow.p, A.arrow.v, [...vrHex(SEATS[A.arrow.s].c), 1]);
  /* le joueur : arc et flèche encochée ; le robot à côté */
  const p = st.players[st.turn];
  if (V.bowM && acvSim(st)) { const draw = V.draw || 0; arvDrawBow(X, V.bowM, draw, V.nock ? (() => { const M = V.bowM, d = v3sub(V.nock, [M[12], M[13], M[14]]); return [v3dot(d, [M[0], M[1], M[2]]), v3dot(d, [M[4], M[5], M[6]]), v3dot(d, [M[8], M[9], M[10]])]; })() : null);
    if (p && !p.bot && !A.arrow && !A.res) { const M = V.bowM, nk = V.nock || v3add([M[12], M[13], M[14]], [M[8], M[9], M[10]], 0.05), dir = V.aim || [-M[8], -M[9], -M[10]]; arvDrawArrow(X, v3add(nk, dir, 0.72), dir, [...vrHex(SEATS[p.seat].c), 1]);
      if (V.draw > 0.1) { let q = v3add(nk, dir, 0.72), v = v3k(dir, ACV.V0 + ACV.VK * V.draw); for (let i = 0; i < 16; i++) { for (let k = 0; k < 3; k++) { v[1] -= ACV.G * 0.01; q = v3add(q, v, 0.01); } const rr = 0.012; lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(rr, rr, rr)), [1, 1, 1, 0.8]); } } } } /* début de trajectoire en pointillés */
  if (p && p.bot) { vrOpponent(X, p.seat, 1.2, fy, 0.1, 0, { arms: 'forward' }); }
}
(function () {
  const G = GMAP.arc; if (!G) return; const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks) { if (acvSim(st) && st.phase === 'play') { acvInit(st); return acvStep(st, dt); } return bu.apply(this, arguments); };
  G.vr3d = { outdoor: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: acvFrame, world: acvWorld,
    shadowBox: () => [0, VR.fy, -8, 14], scoreM: () => M4.mul(M4.tr(-3.2, VR.fy + 2.6, -6), M4.sc(1.6, 0.4, 1)),
    help: (st) => (st && acvSim(st) ? ['🏹 Main faible : serre le grip pour tenir l’arc', '🎯 Main forte : gâchette près de la corde, tire vers toi, relâche', '🍎 Chaque flèche a son défi : cible, cible mobile, fruits lancés, ballons… gare au vent'] : null) };
})();
