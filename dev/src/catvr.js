'use strict';
/* ===== Catapulte à moutons en VR (façon Angry Birds VR) =====
   Le moteur physique 2D du jeu (blocs, loups, explosions) est montré en vrai volume, grandeur nature.
   On attrape la poche du lance-pierre au grip (une main), on tire vers soi : l'élastique s'étire, les pointillés montrent la trajectoire,
   on lâche pour tirer. Gâchette pendant le vol : le pouvoir du mouton (trio, bélier, pétard, rebond). */
const CTV = { K: 0.02, PX: 223, PY: 662, DEPTH: 60, PULL: 0.62 };
function ctvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.players.some((p) => !p.bot) && st.bl); }
function ctvW(x, y, l) { return [(l || 0) * CTV.K, VR.fy + (CTV.PY - y) * CTV.K, -(x - CTV.PX) * CTV.K]; }
const ctvSL = () => ctvW(SL.x, SL.y, 0);

function ctvFrame(frame, s, t) {
  const st = E.st; if (!st || !ctvSim(st)) { if (typeof VR !== 'undefined') VR.noDot = 0; return false; }
  const V = (st.cv = st.cv || {}), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; VR.noDot = 1;
  const p = st.players[st.turn], mine = p && !p.bot, armed = mine && !st.shooting && st.n < st.Q.length && st.phase === 'play', S = ctvSL();
  let grab = null, trig = false;
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hd = src.handedness || 'right', m = pose.transform.matrix, hp = [m[12], m[13], m[14]];
    if (bt(0)) trig = trig || !V['t' + hd]; V['t' + hd] = bt(0);
    const g = bt(1); if (armed && g && (V.hand === hd || (!V.hand && v3len(v3sub(hp, S)) < 0.35))) { V.hand = hd; grab = { hp, src }; } else if (V.hand === hd && !g) V.rel = { hp: V.last || hp, src }; }
  if (trig && st.shooting && mine) GMAP.chamboule.power(st); /* gâchette en vol : pouvoir */
  V.pull = null;
  if (grab) { let d = v3sub(grab.hp, S); const L = v3len(d); if (L > CTV.PULL) d = v3k(d, CTV.PULL / L); V.pull = v3add(S, d, 1); V.last = V.pull;
    V.buzz = (V.buzz || 0) + dt; if (V.buzz > 0.07) { V.buzz = 0; try { grab.src.gamepad.hapticActuators[0].pulse(0.1 + 0.6 * Math.min(1, L / CTV.PULL), 40); } catch (e) {} }
    /* traction convertie en unités du jeu 2D : main vers soi (+z) = vers l'arrière (−x) ; main vers le bas (−y) = vers le bas (+y) */
    st.pull = { id: 'vr', x: SL.x - (d[2] / CTV.PULL) * SL.max, y: SL.y - (d[1] / CTV.PULL) * SL.max }; }
  else if (V.rel) { /* lâcher : on tire */
    const d = v3sub(V.rel.hp, S), L = v3len(d); if (L > 0.08) { const px = SL.x - (d[2] / CTV.PULL) * SL.max, py = SL.y - (d[1] / CTV.PULL) * SL.max; GMAP.chamboule.launch(st, ((SL.x - px) / SL.max) * 40, ((SL.y - py) / SL.max) * 40); try { V.rel.src.gamepad.hapticActuators[0].pulse(1, 60); } catch (e) {} }
    st.pull = null; V.rel = null; V.hand = null; V.last = null; }
  else if (st.pull && st.pull.id === 'vr') st.pull = null;
  const left = st.Q.length - st.n;
  st.vmsg = !mine ? 'Au tour de ' + pname(st, p ? p.seat : 0) : st.shooting ? '🐑 En vol ! Gâchette : pouvoir' : armed ? (V.pull ? 'Vise… et lâche !' : 'Attrape la poche du lance-pierre au grip') : '';
  if (mine) st.vmsg += '  ·  🐑 ×' + left + '  ·  🐺 ×' + (st.kg ? st.kg.length : 0);
  return true;
}

function ctvSeg(X, a, b, r, col, wood) { /* cylindre entre deux points */ const d = v3sub(b, a), L = v3len(d) || 1e-6, y = v3k(d, 1 / L), t = Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let x = [y[1] * t[2] - y[2] * t[1], y[2] * t[0] - y[0] * t[2], y[0] * t[1] - y[1] * t[0]]; const xl = v3len(x); x = v3k(x, 1 / xl); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  X.lit(X.M.cyl, new Float32Array([x[0] * r, x[1] * r, x[2] * r, 0, d[0], d[1], d[2], 0, z[0] * r, z[1] * r, z[2] * r, 0, a[0], a[1], a[2], 1]), col, wood); }
function ctvSheep(X, x, y, a, kind, r, at) { const { lit } = X, w = at || ctvW(x, y, 0), M = M4.mul(M4.tr(w[0], w[1], w[2]), M4.rx(-a)), R = r * CTV.K;
  if (kind === 'petard') { lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, -R * 0.9, 0), M4.sc(R * 0.6, R * 1.8, R * 0.6))), [0.85, 0.12, 0.1, 1], 0, [0.4, 30]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, R * 0.9, 0), M4.sc(R * 0.08, R * 0.5, R * 0.08))), [0.2, 0.15, 0.1, 1]); return; }
  const wool = kind === 'belier' ? [0.78, 0.74, 0.68, 1] : [0.97, 0.97, 0.95, 1]; let sd = 5; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  lit(X.M.sph, M4.mul(M, M4.sc(R, R * 0.92, R)), wool, 0, [0.05, 6]); for (let i = 0; i < 9; i++) { const u = rr() * TAU, v = rr() * Math.PI - Math.PI / 2; lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(Math.cos(u) * Math.cos(v) * R * 0.75, Math.sin(v) * R * 0.7, Math.sin(u) * Math.cos(v) * R * 0.75), M4.sc(R * 0.45, R * 0.45, R * 0.45))), wool, 0, [0.05, 6]); }
  const Hd = M4.mul(M, M4.tr(0, R * 0.1, -R * 0.85)); lit(X.M.sph, M4.mul(Hd, M4.sc(R * 0.42, R * 0.48, R * 0.4)), [0.15, 0.13, 0.13, 1], 0, [0.2, 20]);
  for (const sx of [-1, 1]) { lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.17, R * 0.1, -R * 0.33), M4.sc(R * 0.11, R * 0.13, R * 0.05))), [1, 1, 1, 1]); lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.17, R * 0.08, -R * 0.37), M4.sc(R * 0.05, R * 0.06, R * 0.03))), [0.05, 0.05, 0.05, 1]); lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.42, R * 0.15, 0), M4.mul(M4.rz(sx * 0.6), M4.sc(R * 0.24, R * 0.09, R * 0.12)))), [0.15, 0.13, 0.13, 1]);
    if (kind === 'belier') lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.38, R * 0.35, R * 0.1), M4.sc(R * 0.2, R * 0.28, R * 0.28))), [0.55, 0.42, 0.25, 1], 0, [0.3, 20]); }
  if (kind === 'rebond') lit(X.M.cyl, M4.mul(M, M4.sc(R * 1.15, R * 0.08, R * 1.15)), [0.3, 0.6, 1, 1], 0, [0.6, 40]);
}
function ctvWolf(X, x, y, a, helm, r) { const { lit } = X, w = ctvW(x, y, 0), M = M4.mul(M4.tr(w[0], w[1], w[2]), M4.rx(-a)), R = r * CTV.K, fur = [0.45, 0.45, 0.5, 1];
  lit(X.M.sph, M4.mul(M, M4.sc(R, R * 0.95, R)), fur, 0, [0.1, 10]); lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(0, -R * 0.3, R * 0.55), M4.sc(R * 0.55, R * 0.45, R * 0.5))), [0.85, 0.85, 0.88, 1]);
  lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(0, -R * 0.15, R * 0.85), M4.sc(R * 0.32, R * 0.25, R * 0.38))), [0.55, 0.55, 0.6, 1]); lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(0, -R * 0.05, R * 1.18), M4.sc(R * 0.1, R * 0.08, R * 0.08))), [0.05, 0.05, 0.05, 1]);
  for (const sx of [-1, 1]) { lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(sx * R * 0.35, R * 0.25, R * 0.78), M4.sc(R * 0.16, R * 0.16, R * 0.08))), [1, 0.9, 0.3, 1], 0, [1, 50]); lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(sx * R * 0.35, R * 0.25, R * 0.84), M4.sc(R * 0.07, R * 0.09, R * 0.04))), [0.05, 0.05, 0.05, 1]);
    lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(sx * R * 0.55, R * 0.85, 0), M4.mul(M4.rz(sx * 0.3), M4.sc(R * 0.2, R * 0.35, R * 0.12)))), fur); }
  if (helm) lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(0, R * 0.55, 0), M4.sc(R * 1.05, R * 0.6, R * 1.05))), [0.6, 0.62, 0.66, 1], 0, [0.9, 80]);
}
function ctvWorld(X) {
  const st = E.st; if (!st || !st.bl) return; const V = st.cv || {}, { lit, quad, shadow } = X, fy = VR.fy, gl = VR.gl, L = catLevel(st.lv || 1), gY = ctvW(0, CAT_GY, 0)[1], D = CTV.DEPTH;
  /* prairie, colline du lance-pierre, plateforme du joueur, décor de ferme */
  lit(X.M.box, M4.mul(M4.tr(0, gY - 0.5, -14), M4.sc(90, 1, 90)), [0.36, 0.6, 0.26, 1], 0, [0.04, 4]);
  { const w = ctvW(170, 760, 0); lit(X.M.box, M4.mul(M4.tr(0, w[1], w[2]), M4.sc(4, 140 * CTV.K, 300 * CTV.K)), [0.42, 0.62, 0.3, 1], 0, [0.04, 4]); }
  lit(X.M.box, M4.mul(M4.tr(0, fy - 0.08, 0.3), M4.sc(1.6, 0.16, 1.6)), [0.55, 0.38, 0.2, 1], 1); lit(X.M.box, M4.mul(M4.tr(0, (fy - 0.16 + ctvW(0, 690, 0)[1]) / 2, 0.3), M4.sc(0.2, fy - 0.16 - ctvW(0, 690, 0)[1], 0.2)), [0.45, 0.3, 0.16, 1], 1);
  const cone = arvCone(gl); let sd = 41; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) { const ang = (i / 14) * TAU, d = 55 + r() * 25; lit(cone, M4.mul(M4.tr(Math.cos(ang) * d, gY - 1, -14 + Math.sin(ang) * d), M4.sc(14 + r() * 10, 10 + r() * 14, 14 + r() * 10)), [0.5, 0.62, 0.75, 1], 0, [0.04, 4]); }
  for (let i = 0; i < 20; i++) { const x = (r() < 0.5 ? -1 : 1) * (5 + r() * 14), z = 2 - r() * 34; lit(X.M.cyl, M4.mul(M4.tr(x, gY, z), M4.sc(0.2, 2.2, 0.2)), [0.4, 0.26, 0.14, 1]); for (let k = 0; k < 4; k++) lit(X.M.sph, M4.mul(M4.tr(x + (r() - 0.5), gY + 2.3 + r() * 0.8, z + (r() - 0.5)), M4.sc(1.1, 0.95, 1.1)), [0.22, 0.5 + r() * 0.12, 0.2, 1], 0, [0.05, 6]); }
  { const mx = -9, mz = -26; lit(X.M.cyl, M4.mul(M4.tr(mx, gY, mz), M4.sc(1.6, 7, 1.6)), [0.95, 0.9, 0.8, 1]); lit(cone, M4.mul(M4.tr(mx, gY + 7, mz), M4.sc(2, 1.8, 2)), [0.7, 0.25, 0.18, 1]); const ang = (performance.now() / 1000) * 0.8;
    for (let k = 0; k < 4; k++) lit(X.M.box, M4.mul(M4.tr(mx, gY + 6.2, mz + 1.7), M4.mul(M4.rz(ang + (k * Math.PI) / 2), M4.mul(M4.tr(0, 2.2, 0), M4.sc(0.6, 4.4, 0.08)))), [0.85, 0.8, 0.7, 1]); } /* moulin */
  /* rebords fixes du niveau */
  for (const l of L.L || []) { const w = ctvW(l.x, l.y, 0); lit(X.M.box, M4.mul(M4.tr(0, w[1], w[2]), M4.sc(D * 1.6 * CTV.K, l.h * CTV.K, l.w * CTV.K)), [0.5, 0.46, 0.4, 1], 0, [0.08, 8]); }
  /* blocs : bois veiné, pierre, verre, TNT */
  for (const b of st.bl) { const [x, y, a, bw, bh, m, hp] = b, w = ctvW(x, y, 0), M = M4.mul(M4.tr(w[0], w[1], w[2]), M4.rx(-a)), sc = M4.sc(D * CTV.K, bh * CTV.K, bw * CTV.K);
    if (m === 'b') lit(X.M.box, M4.mul(M, sc), [0.82 * (0.7 + 0.3 * hp), 0.58 * (0.7 + 0.3 * hp), 0.34, 1], 1);
    else if (m === 'p') lit(X.M.box, M4.mul(M, sc), [0.6 * (0.75 + 0.25 * hp), 0.62 * (0.75 + 0.25 * hp), 0.64, 1], 0, [0.1, 8]);
    else if (m === 'v') { VR.noCast = 1; lit(X.M.box, M4.mul(M, sc), [0.7, 0.88, 0.98, 0.45], 0, [0.9, 90]); VR.noCast = 0; }
    else { lit(X.M.box, M4.mul(M, sc), [0.8, 0.12, 0.1, 1], 0, [0.4, 30]); lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0, 0), M4.sc(D * CTV.K * 1.01, bh * CTV.K * 0.3, bw * CTV.K * 1.01))), [1, 0.85, 0.2, 1]); } }
  for (const k of st.kg || []) ctvWolf(X, k[0], k[1], k[2], k[3], 27);
  for (const b of st.balls || []) { const R0 = b[3] === 'belier' ? 34 : 30, d = Math.hypot(b[0] - SL.x, b[1] - SL.y); ctvSheep(X, b[0], b[1], b[2], b[3], 5 + (R0 - 5) * clamp(d / 400, 0, 1)); } /* il grossit en s'éloignant : petit dans la main, taille réelle à l'impact */
  /* lance-pierre : fourche en bois, élastiques, poche (avec le mouton prêt) */
  const S = ctvSL(), wood = [0.5, 0.32, 0.16, 1], fk = [S[0], S[1] - 0.2, S[2] - 0.02], tips = [[S[0] - 0.13, S[1] + 0.06, S[2] - 0.04], [S[0] + 0.13, S[1] + 0.06, S[2] - 0.04]];
  ctvSeg(X, [S[0], gY, S[2] - 0.02], fk, 0.035, wood, 1); for (const tp of tips) { ctvSeg(X, fk, tp, 0.028, wood, 1); lit(X.M.sph, M4.mul(M4.tr(tp[0], tp[1], tp[2]), M4.sc(0.03, 0.03, 0.03)), [0.35, 0.22, 0.12, 1]); }
  const armed = !st.shooting && st.n < st.Q.length, pouch = V.pull || S;
  for (const tp of tips) ctvSeg(X, tp, [pouch[0] + (tp[0] - S[0]) * 0.35, pouch[1], pouch[2]], 0.009, [0.55, 0.18, 0.14, 1]);
  lit(X.M.box, M4.mul(M4.tr(pouch[0], pouch[1] - 0.02, pouch[2] + 0.02), M4.sc(0.11, 0.05, 0.07)), [0.35, 0.22, 0.12, 1]);
  if (armed && st.Q[st.n]) { const P = st.pull || { x: SL.x, y: SL.y }; const q = V.pull || S; ctvSheep(X, 0, 0, 0, st.Q[st.n], 5, q); }
  /* pointillés de trajectoire (même calcul que le jeu 2D) */
  if (st.pull) { const P = st.pull; let x = SL.x, y = SL.y, ux = ((SL.x - P.x) / SL.max) * 40, uy = ((SL.y - P.y) / SL.max) * 40; for (let i = 0; i < 26; i++) { for (let k = 0; k < 2; k++) { x += ux; y += uy; uy += 0.55; } const q = ctvW(x, y, 0), rr = 0.07 - i * 0.002; lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(rr, rr, rr)), [1, 1, 1, 0.95], 0, [1, 4]); } }
  /* moutons en attente, robot qui tire à son tour */
  for (let i = st.n + 1; i < st.Q.length; i++) { const j = i - st.n - 1; ctvSheep(X, 0, 0, 0, st.Q[i], 5, [S[0] - 0.35 - j * 0.24, fy + 0.02 + 0.1, S[2] + 0.35]); }
  const p = st.players[st.turn]; if (p && p.bot) vrOpponent(X, p.seat, 0.9, fy, 0.2, 0, { arms: 'forward' });
  for (const f of st.fx || []) if (f.big) { const w = ctvW(f.x, f.y, 0), k = 1 - f.t / 0.6; lit(X.M.sph, M4.mul(M4.tr(w[0], w[1], w[2]), M4.sc(1.5 + k * 3, 1.5 + k * 3, 1.5 + k * 3)), [1, 0.7 - k * 0.4, 0.2, 0.6 * (1 - k)], 0, [1, 4]); }
}
(function () {
  const G = GMAP.chamboule; if (!G) return; const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) { if (ctvSim(st)) raw = []; return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); };
  G.vr3d = { outdoor: true, noGrass: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1600, 900], onFrame: ctvFrame, world: ctvWorld,
    shadowBox: () => [0, VR.fy - 3, -18, 18], scoreM: () => M4.mul(M4.tr(0, VR.fy + 3.2, -8), M4.sc(3, 0.75, 1)),
    help: (st) => (st && ctvSim(st) ? ['🐑 Serre le grip sur la poche du lance-pierre, tire vers toi', '🎯 Vise avec les pointillés et lâche le grip pour tirer', '⚡ Gâchette pendant le vol : pouvoir du mouton (trio, bélier, pétard, rebond)'] : null) };
})();
