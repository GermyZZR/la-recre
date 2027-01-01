'use strict';
/* ===== Stand de tir en VR : baraque de fête foraine =====
   Sur le comptoir : pistolet (une main), carabine (deux mains : la main faible tient le garde-main), deux pistolets (un par main).
   On prend l'arme au grip, on vise avec la croix de visée (réticule projeté là où pointe le canon), gâchette = tir.
   Les cibles (canards, lapins, étoiles, bombes) et le score viennent du jeu 2D : ses rangées deviennent des rails en profondeur. */
const STV = { K: 0.0046, CZ: -0.5, CY: 1.0 };
const STV_W = [{ id: 'pistolet', n: 'Pistolet', cd: 0.16, sp: 0.008 }, { id: 'carabine', n: 'Carabine', cd: 0.3, sp: 0.0015 }, { id: 'duo', n: 'Deux pistolets', cd: 0.2, sp: 0.014 }];
function stvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st && st.players && st.players.some((p) => !p.bot) && st.t !== undefined); }
function stvRowW(st, r) { const G = GMAP.standtir, n = G.rows(st), dz = Math.min(0.32, 1.4 / Math.max(1, n - 1)), dy = Math.min(0.32, 1.5 / Math.max(1, n - 1)); return { y: VR.fy + 0.95 + (n - 1 - r) * dy, z: -1.9 - (n - 1 - r) * dz }; } /* rangées du haut plus loin, comme un vrai stand en gradins */
function stvTgW(st, q) { const G = GMAP.standtir, n = G.rows(st); let r = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.abs(G.rowY(st, i) - q.y); if (d < bd) { bd = d; r = i; } } const R = stvRowW(st, r); return [(q.x - 500) * STV.K, R.y + 0.2, R.z]; }
function stvGunM(m, fw) { /* repère de l'arme : -Z = canon */ const z = v3k(fw, -1), t = Math.abs(z[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]; let x = v3x(t, z); x = v3k(x, 1 / (v3len(x) || 1)); const y = v3x(z, x); return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, m[12], m[13], m[14], 1]); }
function stvDrawPistol(X, M, kick) { const { lit } = X, steel = [0.16, 0.16, 0.18, 1], K = M4.mul(M, M4.mul(M4.tr(0, kick * 0.02, kick * 0.03), M4.rx(kick * 0.35)));
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.035, -0.06), M4.sc(0.03, 0.035, 0.19))), steel, 0, [0.9, 90]); /* culasse */
  lit(X.M.cyl, M4.mul(K, M4.mul(M4.tr(0, 0.035, -0.155), M4.mul(M4.rx(Math.PI / 2), M4.sc(0.008, 0.02, 0.008)))), [0.05, 0.05, 0.05, 1]);
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.03, 0.0), M4.mul(M4.rx(0.25), M4.sc(0.028, 0.1, 0.045)))), [0.32, 0.2, 0.1, 1], 1); /* crosse en bois */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.0, -0.045), M4.sc(0.006, 0.03, 0.04))), steel); lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.058, -0.145), M4.sc(0.004, 0.012, 0.006))), [0.9, 0.6, 0.1, 1]); lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.058, 0.025), M4.sc(0.018, 0.012, 0.006))), steel); }
function stvDrawRifle(X, M, kick) { const { lit } = X, steel = [0.18, 0.18, 0.2, 1], wood = [0.45, 0.27, 0.12, 1], K = M4.mul(M, M4.tr(0, 0, kick * 0.04));
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.03, -0.1), M4.sc(0.035, 0.05, 0.22))), steel, 0, [0.9, 90]); /* boîtier */
  lit(X.M.cyl, M4.mul(K, M4.mul(M4.tr(0, 0.04, -0.2), M4.mul(M4.rx(-Math.PI / 2), M4.sc(0.009, 0.5, 0.009)))), steel, 0, [0.9, 90]); /* canon */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.01, -0.38), M4.sc(0.04, 0.035, 0.3))), wood, 1); /* garde-main */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.02, 0.14), M4.mul(M4.rx(0.12), M4.sc(0.04, 0.09, 0.3)))), wood, 1); /* crosse */
  lit(X.M.cyl, M4.mul(K, M4.mul(M4.tr(0, 0.095, -0.05), M4.mul(M4.rx(-Math.PI / 2), M4.sc(0.012, 0.16, 0.012)))), [0.08, 0.08, 0.1, 1], 0, [0.9, 90]); /* lunette */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.015, -0.03), M4.sc(0.006, 0.03, 0.05))), steel); }
function stvTarget(X, e, p, fall) { const { lit } = X, M = M4.mul(M4.tr(p[0], p[1] - 0.2, p[2]), M4.rx(-(fall || 0) * 1.5)), L = (m, s, c, mat) => lit(X.M.sph, M4.mul(M, M4.mul(m, s)), c, 0, mat || [0.6, 60]);
  lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0.08, 0), M4.sc(0.025, 0.16, 0.02))), [0.5, 0.33, 0.16, 1], 1); /* tige */
  if (e === '🦆') { L(M4.tr(0, 0.22, 0), M4.sc(0.13, 0.09, 0.05), [1, 0.82, 0.12, 1]); L(M4.tr(0.09, 0.32, 0), M4.sc(0.055, 0.055, 0.045), [1, 0.82, 0.12, 1]); L(M4.tr(0.15, 0.31, 0), M4.sc(0.04, 0.015, 0.02), [1, 0.45, 0.1, 1]); L(M4.tr(0.1, 0.335, 0.04), M4.sc(0.012, 0.012, 0.01), [0.05, 0.05, 0.05, 1]); L(M4.tr(-0.03, 0.24, 0.04), M4.sc(0.07, 0.035, 0.012), [0.95, 0.7, 0.1, 1]); }
  else if (e === '🐰') { L(M4.tr(0, 0.22, 0), M4.sc(0.08, 0.1, 0.05), [0.95, 0.95, 0.95, 1]); L(M4.tr(0, 0.34, 0), M4.sc(0.055, 0.05, 0.045), [0.95, 0.95, 0.95, 1]); for (const sx of [-1, 1]) { L(M4.tr(sx * 0.025, 0.44, 0), M4.mul(M4.rz(sx * 0.15), M4.sc(0.016, 0.07, 0.012)), [0.95, 0.95, 0.95, 1]); L(M4.tr(sx * 0.025, 0.44, 0.006), M4.mul(M4.rz(sx * 0.15), M4.sc(0.008, 0.05, 0.008)), [1, 0.6, 0.7, 1]); L(M4.tr(sx * 0.02, 0.35, 0.04), M4.sc(0.008, 0.01, 0.006), [0.05, 0.05, 0.05, 1]); } L(M4.tr(0, 0.33, 0.045), M4.sc(0.01, 0.008, 0.006), [1, 0.5, 0.6, 1]); }
  else if (e === '⭐') { for (let k = 0; k < 5; k++) lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0.27, 0), M4.mul(M4.rz((k * TAU) / 5), M4.mul(M4.tr(0, 0.05, 0), M4.mul(M4.rz(Math.PI / 4), M4.sc(0.07, 0.07, 0.025)))))), [1, 0.85, 0.15, 1], 0, [0.9, 80]); L(M4.tr(0, 0.27, 0), M4.sc(0.06, 0.06, 0.03), [1, 0.9, 0.3, 1], [0.9, 80]); }
  else { L(M4.tr(0, 0.24, 0), M4.sc(0.1, 0.1, 0.1), [0.08, 0.08, 0.1, 1], [0.9, 90]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, 0.33, 0), M4.sc(0.025, 0.03, 0.025))), [0.4, 0.4, 0.42, 1]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0.01, 0.36, 0), M4.mul(M4.rz(-0.5), M4.sc(0.004, 0.05, 0.004)))), [0.8, 0.7, 0.5, 1]); if (Math.sin(performance.now() / 60) > 0) L(M4.tr(0.035, 0.4, 0), M4.sc(0.012, 0.012, 0.012), [1, 0.7, 0.1, 1]); }
}
function stvRack() { const fy = VR.fy; return STV_W.map((w, i) => ({ w, p: [-0.35 + i * 0.35, fy + STV.CY + 0.03, STV.CZ] })); }
function stvFrame(frame, s, t) {
  const st = E.st; if (!st || !stvSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const V = (st.sv = st.sv || { cd: {}, kick: {}, shots: [] }), G = GMAP.standtir, dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; VR.noDot = 1;
  const me = st.players.find((p) => !p.bot), H = {};
  for (const src of s.inputSources) { if (!src.gamepad) continue; const sp = src.gripSpace || src.targetRaySpace, pose = sp && frame.getPose(sp, VR.ref), rp = src.targetRaySpace && frame.getPose(src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), m = pose.transform.matrix, r = (rp || pose).transform.matrix;
    H[src.handedness || 'right'] = { src, m, p: [m[12], m[13], m[14]], fw: [-r[8], -r[9], -r[10]], trig: bt(0), grip: bt(1), B: bt(5) || bt(4) }; }
  const R = H.right, L = H.left;
  /* choisir / reposer l'arme */
  if (!V.w) { VR.hideRay = null; for (const h of [R, L]) if (h && h.grip) { const k = stvRack().find((q) => v3len(v3sub(q.p, h.p)) < 0.2); if (k) { V.w = k.w.id; DB.stW = k.w.id; try { saveDB(); h.src.gamepad.hapticActuators[0].pulse(0.6, 60); } catch (e) {} fx('tick'); } } }
  else if (R && R.B && !V.bPrev) { V.w = null; fx('tick'); }
  V.bPrev = R && R.B;
  V.guns = [];
  if (V.w && R) { const W = STV_W.find((w) => w.id === V.w); VR.hideRay = V.w === 'duo' ? 'both' : 'right';
    const mk = (h, side) => { let fw = h.fw; if (V.w === 'carabine' && L && L.grip) { const d = v3sub(L.p, R.p); if (v3len(d) > 0.15) fw = v3k(d, 1 / v3len(d)); } const M = stvGunM(h.m, fw), muz = v3add(h.p, fw, V.w === 'carabine' ? 0.62 : 0.17); return { side, M, muz: [muz[0], muz[1] + (V.w === 'carabine' ? 0.04 : 0.035), muz[2]], fw }; };
    V.guns.push(mk(R, 'right')); if (V.w === 'duo' && L) V.guns.push(mk(L, 'left'));
    for (const g of V.guns) { const h = H[g.side]; V.cd[g.side] = Math.max(0, (V.cd[g.side] || 0) - dt); V.kick[g.side] = Math.max(0, (V.kick[g.side] || 0) - dt * 6);
      g.aim = stvAim(st, g.muz, g.fw);
      if (h.trig && !V['t' + g.side] && V.cd[g.side] <= 0 && st.phase === 'play' && st.t > 0) { V.cd[g.side] = W.cd; V.kick[g.side] = 1; const d = v3add(g.fw, [rnd(-W.sp, W.sp), rnd(-W.sp, W.sp), 0], 1), A = stvAim(st, g.muz, d);
        if (me) me.rl = 0; if (A.q) { const w = stvTgW(st, A.q); V.shots.push({ p: w, e: A.q.e, t: 0 }); G.shoot(st, me.seat, A.q.x, A.q.y); } else { if (me) { me.rl = 0; G.shoot(st, me.seat, -999, -999); } }
        V.fl = V.fl || []; V.fl.push({ p: g.muz, t: 0.06 }); V.imp = V.imp || []; V.imp.push({ p: A.p, t: 0.5 }); fx('pop'); try { h.src.gamepad.hapticActuators[0].pulse(V.w === 'carabine' ? 1 : 0.7, V.w === 'carabine' ? 70 : 40); if (V.w === 'carabine' && L) L.src.gamepad.hapticActuators[0].pulse(0.6, 60); } catch (e) {} }
      V['t' + g.side] = h.trig; } }
  for (const q of V.shots) q.t += dt; V.shots = V.shots.filter((q) => q.t < 0.8); for (const k of ['fl', 'imp']) if (V[k]) { for (const q of V[k]) q.t -= dt; V[k] = V[k].filter((q) => q.t > 0); }
  st.vmsg = !V.w ? '🔫 Prends une arme sur le comptoir (grip) : pistolet, carabine ou deux pistolets' : STV_W.find((w) => w.id === V.w).n + ' · gâchette = tir · ⏱ ' + Math.max(0, Math.ceil(st.t)) + ' s' + (V.w === 'carabine' ? ' · main gauche (grip) sur le garde-main' : '') + ' · B : changer d’arme';
  return true;
}
function stvAim(st, o, d) { /* le canon vise : première cible touchée (disque de 13 cm) ou point sur le décor du fond */
  let best = null; for (const q of st.tg || []) { if (q.dead) continue; const w = stvTgW(st, q), c = [w[0], w[1] + 0.07, w[2]]; if (d[2] >= -0.05) continue; const tt = (c[2] - o[2]) / d[2]; if (tt <= 0) continue; const P = v3add(o, d, tt); if (Math.hypot(P[0] - c[0], P[1] - c[1]) < 0.13 && (!best || tt < best.t)) best = { t: tt, q, p: P }; }
  if (best) return best; const zb = -3.5; if (d[2] < -0.05) { const tt = (zb - o[2]) / d[2]; return { p: v3add(o, d, tt) }; } return { p: v3add(o, d, 3) };
}
function stvWorld(X) {
  const st = E.st; if (!st || st.t === undefined) return; const V = st.sv || {}, G = GMAP.standtir, { lit } = X, fy = VR.fy, n = G.rows(st), T = performance.now() / 1000;
  /* baraque : comptoir en bois, fond bleu étoilé, auvent rayé rouge et blanc, guirlande d'ampoules */
  lit(X.M.box, M4.mul(M4.tr(0, fy + STV.CY / 2, STV.CZ - 0.05), M4.sc(3.2, STV.CY, 0.4)), [0.55, 0.2, 0.15, 1], 0, [0.2, 20]); lit(X.M.box, M4.mul(M4.tr(0, fy + STV.CY + 0.015, STV.CZ - 0.05), M4.sc(3.3, 0.03, 0.5)), [0.55, 0.36, 0.18, 1], 1);
  lit(X.M.box, M4.mul(M4.tr(0, fy + 1.45, -3.56), M4.sc(5.2, 2.9, 0.1)), [0.12, 0.2, 0.45, 1], 0, [0.1, 8]);
  let sd = 5; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 40; i++) lit(X.M.sph, M4.mul(M4.tr((rr() - 0.5) * 5, fy + 0.3 + rr() * 2.6, -3.5), M4.sc(0.02, 0.02, 0.005)), [1, 0.95, 0.6, 1]);
  for (const sx of [-1, 1]) lit(X.M.box, M4.mul(M4.tr(sx * 2.6, fy + 1.45, -1.95), M4.sc(0.12, 2.9, 3.3)), [0.5, 0.15, 0.12, 1], 0, [0.2, 20]);
  for (let i = 0; i < 10; i++) { const x = -2.6 + i * 0.527; lit(X.M.box, M4.mul(M4.tr(x + 0.26, fy + 2.9, -0.35), M4.mul(M4.rx(0.5), M4.sc(0.527, 0.02, 0.9))), i % 2 ? [0.9, 0.15, 0.15, 1] : [0.97, 0.97, 0.97, 1]); }
  for (let i = 0; i < 18; i++) { const x = -2.5 + i * 0.295, on = Math.sin(T * 3 + i) > -0.3; lit(X.M.sph, M4.mul(M4.tr(x, fy + 2.62 + Math.sin(i * 0.8) * 0.03, -0.75), M4.sc(0.03, 0.04, 0.03)), on ? [1, 0.9, 0.5, 1] : [0.5, 0.45, 0.3, 1], 0, [1, 4]); }
  /* rails des rangées */
  for (let r = 0; r < n; r++) { const R = stvRowW(st, r); lit(X.M.box, M4.mul(M4.tr(0, R.y - 0.02, R.z), M4.sc(5.1, 0.05, 0.14)), r % 2 ? [0.18, 0.52, 0.87, 1] : [0.28, 0.69, 0.97, 1], 0, [0.6, 60]); lit(X.M.box, M4.mul(M4.tr(0, (fy + R.y) / 2 - 0.03, R.z - 0.05), M4.sc(5.1, R.y - fy, 0.04)), [0.3, 0.12, 0.08, 1]); }
  for (const q of st.tg || []) if (!q.dead) stvTarget(X, q.e, stvTgW(st, q), 0);
  for (const q of V.shots || []) stvTarget(X, q.e, q.p, Math.min(1, q.t * 4)); /* cible touchée : elle bascule en arrière */
  /* armes : sur le comptoir, ou en main */
  if (!V.w) for (const k of stvRack()) { const M = M4.mul(M4.tr(k.p[0], k.p[1], k.p[2]), M4.mul(M4.ry(0.3), M4.rz(Math.PI / 2))); if (k.w.id === 'carabine') stvDrawRifle(X, M4.mul(M4.tr(k.p[0], k.p[1], k.p[2] - 0.05), M4.mul(M4.ry(0.5), M4.rz(Math.PI / 2))), 0); else { stvDrawPistol(X, M, 0); if (k.w.id === 'duo') stvDrawPistol(X, M4.mul(M4.tr(0.08, 0, 0.06), M), 0); } }
  for (const g of V.guns || []) { (V.w === 'carabine' ? stvDrawRifle : stvDrawPistol)(X, g.M, (V.kick && V.kick[g.side]) || 0);
    if (g.aim) { const P = g.aim.p, c = V.w === 'carabine' ? [1, 0.2, 0.2, 1] : [0.2, 1, 0.4, 1], s = 0.05 + v3len(v3sub(P, g.muz)) * 0.004; /* croix de visée */
      for (const [w, h] of [[s, 0.004], [0.004, s]]) lit(X.M.box, M4.mul(M4.tr(P[0], P[1], P[2] + 0.02), M4.sc(w, h, 0.002)), c); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; lit(X.M.box, M4.mul(M4.tr(P[0] + Math.cos(a) * s * 0.42, P[1] + Math.sin(a) * s * 0.42, P[2] + 0.02), M4.mul(M4.rz(a), M4.sc(0.003, s * 0.22, 0.002))), c); } } }
  for (const f of V.fl || []) lit(X.M.sph, M4.mul(M4.tr(f.p[0], f.p[1], f.p[2]), M4.sc(0.03, 0.03, 0.05)), [1, 0.85, 0.4, 1], 0, [1, 4]);
  for (const f of V.imp || []) lit(X.M.sph, M4.mul(M4.tr(f.p[0], f.p[1], f.p[2] + 0.01), M4.sc(0.015, 0.015, 0.004)), [0.05, 0.05, 0.05, Math.min(1, f.t * 3)]);
  /* robots : à côté, au comptoir */
  st.players.filter((p) => p.bot).forEach((p, i) => vrOpponent(X, p.seat, (i % 2 ? -1 : 1) * (1.1 + Math.floor(i / 2) * 0.7), fy, 0.15, 0, { arms: 'forward' }));
}
(function () {
  const G = GMAP.standtir; if (!G) return; const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) { if (stvSim(st)) { raw = []; if (!(st.sv && st.sv.w)) return; } return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); }; /* le chrono démarre quand on a pris une arme */
  G.vr3d = { noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: stvFrame, world: stvWorld,
    shadowBox: () => [0, VR.fy, -3, 4], scoreM: () => M4.mul(M4.tr(0, VR.fy + 3.15, -1.2), M4.sc(1.4, 0.35, 1)),
    help: (st) => (st && stvSim(st) ? ['🔫 Prends une arme sur le comptoir (grip) : pistolet, carabine (2 mains) ou deux pistolets', '🎯 Vise avec la croix de visée, gâchette = tir', '🦆 1 · 🐰 2 · ⭐ 3 · 💣 −3 · B : reposer l’arme'] : null) };
})();
