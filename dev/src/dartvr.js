'use strict';
/* ===== Fléchettes en VR : tout se fait à la main =====
   Vraie cible réglementaire (centre à 1,73 m, ligne de jet à 2,37 m). La fléchette est dans la main forte : on la pince à la gâchette,
   on arme, on lance et on lâche. Vitesse et direction de la main au lâcher → vol balistique réel (gravité) jusqu'au plan de la cible.
   Les règles (501, 301, Cricket, Horloge, Meilleur score) restent celles du jeu 2D : on lui passe simplement le point d'impact. */
const DTV = { CY: 1.73, Z: -2.37, K: 0.170 / 380, R: 0.225, G: 9.81 };
function dtvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st && st.players && st.players.some((p) => !p.bot) && st.order); }
const dtvC = (s) => [...vrHex(SEATS[s].c), 1];
const dtvW = (x, y) => [(x - 500) * DTV.K, VR.fy + DTV.CY - (y - 500) * DTV.K, DTV.Z]; /* point de la cible (repère 2D) → monde */
const dtvG = (X, Y) => [500 + X / DTV.K, 500 - (Y - VR.fy - DTV.CY) / DTV.K];
function dtvBoardTex() {
  return vrTexOnce('dtvBoard', 1024, 1024, (c) => {
    const C = 512, S = 512 / 1.32, seg = (r0, r1, a0, a1, col) => { c.fillStyle = col; c.beginPath(); c.arc(C, C, r1 * S, a0, a1); c.arc(C, C, r0 * S, a1, a0, true); c.closePath(); c.fill(); };
    c.fillStyle = '#0d0d0d'; c.beginPath(); c.arc(C, C, 512, 0, TAU); c.fill();
    for (let i = 0; i < 20; i++) { const a0 = ((i - 0.5) / 20) * TAU - Math.PI / 2, a1 = a0 + TAU / 20, dark = i % 2 === 0;
      seg(0.095, 0.55, a0, a1, dark ? '#181818' : '#f1e4c2'); seg(0.55, 0.62, a0, a1, dark ? '#c8262f' : '#1f8a45'); seg(0.62, 0.94, a0, a1, dark ? '#181818' : '#f1e4c2'); seg(0.94, 1, a0, a1, dark ? '#c8262f' : '#1f8a45');
      const am = (i / 20) * TAU - Math.PI / 2; c.save(); c.translate(C + Math.cos(am) * 1.15 * S, C + Math.sin(am) * 1.15 * S); c.font = `900 58px ${FONT}`; c.fillStyle = '#f4f4f4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(DT_ORDER[i], 0, 0); c.restore(); }
    c.fillStyle = '#1f8a45'; c.beginPath(); c.arc(C, C, 0.095 * S, 0, TAU); c.fill(); c.fillStyle = '#c8262f'; c.beginPath(); c.arc(C, C, 0.04 * S, 0, TAU); c.fill();
    /* fibres de sisal */ for (let k = 0; k < 9000; k++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * S; c.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},0.05)`; c.fillRect(C + Math.cos(a) * r, C + Math.sin(a) * r, 2, 2); }
    c.strokeStyle = '#c9ced6'; c.lineWidth = 2.2; for (const q of [0.04, 0.095, 0.55, 0.62, 0.94, 1]) { c.beginPath(); c.arc(C, C, q * S, 0, TAU); c.stroke(); }
    for (let i = 0; i < 20; i++) { const a = ((i - 0.5) / 20) * TAU - Math.PI / 2; c.beginPath(); c.moveTo(C + Math.cos(a) * 0.095 * S, C + Math.sin(a) * 0.095 * S); c.lineTo(C + Math.cos(a) * S, C + Math.sin(a) * S); c.stroke(); }
    c.strokeStyle = '#b8bcc4'; c.lineWidth = 5; c.beginPath(); c.arc(C, C, 1.27 * S, 0, TAU); c.stroke();
  });
}
function dtvCorkTex() { return vrTexOnce('dtvCork', 256, 256, (c) => { c.fillStyle = '#7a5434'; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 5000; k++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '40,24,12' : '200,160,110'},${0.15 + Math.random() * 0.3})`; c.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 2); } }, true); }
/* une fléchette de 15 cm : pointe acier, fût tungstène moleté, tige, ailettes en croix (couleur du joueur) ; pointe à l'origine, axe +Z vers l'arrière */
function dtvDart(X, M, col) {
  const { lit } = X, a = (z0, z1, r, c, m) => lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, 0, z0), M4.mul(M4.rx(Math.PI / 2), M4.sc(r, z1 - z0, r)))), c, 0, m);
  a(0, 0.032, 0.0011, [0.85, 0.87, 0.9, 1], [0.9, 90]); a(0.03, 0.036, 0.0032, [0.6, 0.62, 0.66, 1], [0.8, 80]);
  for (let i = 0; i < 6; i++) a(0.036 + i * 0.0085, 0.036 + i * 0.0085 + 0.007, i % 2 ? 0.0036 : 0.0033, [0.42, 0.44, 0.48, 1], [0.8, 70]);
  a(0.087, 0.127, 0.0017, [0.12, 0.12, 0.14, 1], [0.5, 50]);
  for (const rz of [0, Math.PI / 2]) lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0, 0.118), M4.mul(M4.rz(rz), M4.sc(0.028, 0.0006, 0.034)))), col, 0, [0.3, 30]);
}
function dtvAxisM(p, d) { /* repère : Z = -d (la pointe en p, la fléchette part vers d) */
  const z = v3k(d, -1 / (v3len(d) || 1)), t = Math.abs(z[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]; let x = v3x(t, z); x = v3k(x, 1 / (v3len(x) || 1)); const y = v3x(z, x);
  return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]); }
function dtvThrow(st, p0, v, fw) { /* vol balistique jusqu'au plan de la cible */
  const V = st.dv, T = (DTV.Z - p0[2]) / v[2]; let X = p0[0] + v[0] * T, Y = p0[1] + v[1] * T - 0.5 * DTV.G * T * T;
  if ((DB.dtAssist ?? 1) && fw && fw[2] < -0.3) { const k = (DTV.Z - p0[2]) / fw[2]; X = lerp(X, p0[0] + fw[0] * k, 0.5); Y = lerp(Y, p0[1] + fw[1] * k, 0.5); } /* aide : on tire un peu vers là où pointe la fléchette */
  V.fly = { p0, v, t: 0, T, X, Y, s: st.players[st.turn].seat }; fx('swish'); }
function dtvFrame(frame, s, t) {
  const st = E.st; if (!st || !dtvSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const V = (st.dv = st.dv || { hist: [] }), G = GMAP.flechettes, dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t;
  if (st.ph === 'mode') { VR.hideRay = null; VR.noDot = 0; st.vmsg = '🎯 Vise le panneau et appuie sur la gâchette pour choisir le jeu'; return true; }
  VR.noDot = 1;
  const p = st.players[st.turn], mine = p && !p.bot, can = mine && st.phase === 'play' && !(st.pause > 0) && !V.fly && !st.fly && st.dart < 3;
  let R = null, L = null;
  for (const src of s.inputSources) { if (!src.gamepad) continue; const sp = src.gripSpace || src.targetRaySpace, pose = sp && frame.getPose(sp, VR.ref), rp = src.targetRaySpace && frame.getPose(src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), o = { src, m: pose.transform.matrix, r: (rp || pose).transform.matrix, trig: bt(0), grip: bt(1), B: bt(5), ay: gp.axes ? gp.axes[3] || 0 : 0 };
    if ((src.handedness || 'right') === 'left') L = o; else R = o; }
  V.L = L ? L.m : null; VR.hideRay = can ? 'right' : null;
  if (R) { if (R.B && !V.bPrev) { DB.dtAssist = (DB.dtAssist ?? 1) ? 0 : 1; try { saveDB(); } catch (e) {} fx('tick'); } V.bPrev = R.B;
    if (Math.abs(R.ay || 0) > 0.6) { DB.dtA2 = clamp((DB.dtA2 ?? 0.12) - R.ay * 0.016, -0.8, 1.2); V.saveA = 1; } else if (V.saveA) { V.saveA = 0; saveDB(); } /* joystick haut/bas : incliner la fléchette dans la main */
    const gY = [R.m[4], R.m[5], R.m[6]], gZ = [R.m[8], R.m[9], R.m[10]], aa = DB.dtA2 ?? 0.12, fw0 = v3add(v3k(gY, -Math.cos(aa)), gZ, -Math.sin(aa)), fw = v3k(fw0, 1 / (v3len(fw0) || 1)); /* repère grip WebXR : -Y = droit devant (vers les jointures), -Z = vers le pouce : la fléchette pointe devant, pincée entre pouce et index */
    const hp = [R.m[12], R.m[13], R.m[14]], pinch = v3add(v3add(hp, gZ, -0.045), gY, -0.035), tip = v3add(pinch, fw, 0.055); V.hist.push({ t, p: tip }); while (V.hist.length > 12) V.hist.shift();
    V.hand = { tip, fw }; const hold = R.trig || R.grip;
    if (can && hold) V.holding = true;
    else if (V.holding && !hold) { V.holding = false; /* lâcher : vitesse de la main sur les ~60 dernières ms */
      const h = V.hist, a = h[h.length - 1]; let v = [0, 0, 0]; for (let i = h.length - 1; i >= 2; i--) { if (a.t - h[i].t > 120) break; const q0 = h[i - 2], q1 = h[i], w = v3k(v3sub(q1.p, q0.p), 1000 / Math.max(8, q1.t - q0.t)); if (v3len(w) > v3len(v)) v = w; } /* geste le plus vif des 120 dernières ms */
      v = v3k(v, 1.5); const sp = v3len(v); /* bras « sans poids » en VR : on compense */
      if (can && sp > 1.5 && v[2] < -0.8) { dtvThrow(st, a.p, v, fw); try { R.src.gamepad.hapticActuators[0].pulse(0.4, 30); } catch (e) {} } } }
  if (V.fly) { const f = V.fly; f.t += dt; if (f.t >= f.T) { V.fly = null; const [gx, gy] = dtvG(f.X, f.Y); st.aim = [gx, gy]; const n0 = st.darts.length; G.land(st, p);
      const d = st.darts[st.darts.length - 1]; if (st.darts.length > n0 && d) d.vd = [f.v[0], f.v[1] - DTV.G * f.T, f.v[2]]; try { R.src.gamepad.hapticActuators[0].pulse(0.7, 40); } catch (e) {} } }
  const M = st.mode || 'score', tgt = M === 'clock' ? ' · vise le ' + (p.clk >= 21 ? 'centre' : p.clk) : M === 'x501' || M === 'x301' ? ' · reste ' + p.rem : '';
  st.vmsg = !mine ? 'Au tour de ' + pname(st, p.seat) : (can ? (V.holding ? 'Arme… lance… et lâche !' : 'Pince la fléchette (gâchette), lance et lâche') : '') + ' · fléchette ' + Math.min(3, st.dart + 1) + '/3' + tgt + ((DB.dtAssist ?? 1) ? ' · aide ON (B)' : ' · B : aide');
  return true;
}
function dtvWorld(X) {
  const st = E.st; if (!st || !st.order) return; const V = st.dv || {}, { lit, quad } = X, fy = VR.fy, cy = fy + DTV.CY, Z = DTV.Z, wood = [0.42, 0.26, 0.14, 1];
  /* meuble de cible : panneau mural en bois, portes ouvertes avec tableau noir, couronne de liège, éclairage annulaire */
  lit(X.M.box, M4.mul(M4.tr(0, fy + 1.3, Z - 0.07), M4.sc(1.6, 2.6, 0.06)), [0.34, 0.12, 0.13, 1], 0, [0.1, 8]); lit(X.M.box, M4.mul(M4.tr(0, fy + 0.5, Z - 0.03), M4.sc(1.6, 1.0, 0.03)), wood, 1); lit(X.M.box, M4.mul(M4.tr(0, fy + 1.0, Z - 0.01), M4.sc(1.64, 0.05, 0.05)), [0.3, 0.18, 0.09, 1], 1); lit(X.M.box, M4.mul(M4.tr(0, fy + 2.6, Z - 0.03), M4.sc(1.7, 0.08, 0.1)), [0.3, 0.18, 0.09, 1], 1); /* pan de mur : lambris bas, tissu bordeaux */
  lit(X.M.box, M4.mul(M4.tr(0, cy, Z - 0.03), M4.sc(0.62, 0.62, 0.02)), wood, 1);
  for (const sx of [-1, 1]) { const H = M4.mul(M4.tr(sx * 0.31, cy, Z - 0.02), M4.ry(sx * 0.45)); lit(X.M.box, M4.mul(H, M4.mul(M4.tr(sx * 0.155, 0, 0.012), M4.sc(0.31, 0.62, 0.02))), wood, 1); lit(X.M.box, M4.mul(H, M4.mul(M4.tr(sx * 0.155, 0.02, 0.024), M4.sc(0.25, 0.5, 0.004))), [0.08, 0.1, 0.09, 1]); }
  quad(dtvCorkTex(), M4.mul(M4.tr(0, cy, Z - 0.018), M4.sc(0.6, 0.6, 1)), 1);
  lit(X.M.cyl, M4.mul(M4.tr(0, cy, Z - 0.03), M4.mul(M4.rx(Math.PI / 2), M4.sc(DTV.R, 0.038, DTV.R))), [0.08, 0.08, 0.08, 1]);
  quad(dtvBoardTex(), M4.mul(M4.tr(0, cy, Z + 0.0105), M4.sc(DTV.R * 2, DTV.R * 2, 1)), 1);
  { const Lm = M4.mul(M4.tr(0, cy + 0.34, Z + 0.12), M4.rx(0.4)); lit(X.M.box, M4.mul(Lm, M4.sc(0.5, 0.03, 0.06)), [0.15, 0.15, 0.17, 1], 0, [0.8, 80]); lit(X.M.box, M4.mul(Lm, M4.mul(M4.tr(0, -0.016, 0), M4.sc(0.46, 0.004, 0.04))), [1, 0.97, 0.88, 1]); }
  /* ligne de jet (oche) et tapis */
  lit(X.M.box, M4.mul(M4.tr(0, fy + 0.01, 0.02), M4.sc(0.9, 0.02, 0.04)), [0.75, 0.75, 0.78, 1], 0, [0.9, 80]);
  lit(X.M.box, M4.mul(M4.tr(0, fy + 0.002, (Z + 0.3) / 2), M4.sc(0.9, 0.004, -Z + 0.3)), [0.12, 0.14, 0.2, 1], 0, [0.05, 4]);
  /* fléchettes plantées (vibrent à l'impact) */
  for (const d of st.darts || []) { const age = st.t - (d.t0 || 0), wob = Math.sin(age * 42) * 0.05 * Math.exp(-age * 6), w = dtvW(d.x, d.y); w[2] = Z + 0.012; if (Math.abs(w[0]) > 0.72 || w[1] < fy || w[1] > fy + 3) continue;
    const vd = d.vd || [((d.x - 500) / 380) * 0.3, -0.5, -6], dd = [vd[0] + wob, vd[1], vd[2]]; dtvDart(X, dtvAxisM(v3add(w, v3k(dd, 1 / v3len(dd)), 0.012), dd), dtvC(d.s)); }
  if (st.fall) { const f = st.fall, w = dtvW(f.x, f.y), tt = f.t; dtvDart(X, dtvAxisM([w[0] + f.vx * 0.0006 * tt, w[1] - 4.9 * tt * tt, Z + 0.05 + tt * 0.4], [Math.sin(tt * 9), -1, Math.cos(tt * 9)]), dtvC(f.s)); }
  /* vol de la fléchette du joueur (vraie balistique) */
  if (V.fly) { const f = V.fly, t = f.t, pos = [f.p0[0] + f.v[0] * t, f.p0[1] + f.v[1] * t - 4.905 * t * t, f.p0[2] + f.v[2] * t]; dtvDart(X, dtvAxisM(pos, [f.v[0], f.v[1] - DTV.G * t, f.v[2]]), dtvC(f.s)); }
  /* vol d'une fléchette du robot (le jeu 2D calcule le point, on dessine la cloche en 3D depuis sa main) */
  if (st.fly && st.aim) { const f = st.fly, k = clamp(f.t / f.T, 0, 1), a = [0.72, fy + 1.6, -0.25], b = dtvW(st.aim[0], st.aim[1]); b[2] = Z + 0.012; const pos = [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.22, lerp(a[2], b[2], k)], k2 = Math.min(1, k + 0.03), pos2 = [lerp(a[0], b[0], k2), lerp(a[1], b[1], k2) + Math.sin(k2 * Math.PI) * 0.22, lerp(a[2], b[2], k2)];
    dtvDart(X, dtvAxisM(pos, v3sub(pos2, pos)), dtvC(f.s)); }
  const p = st.players[st.turn], mine = p && !p.bot;
  /* la fléchette dans la main forte, les suivantes en éventail dans la main faible */
  if (dtvSim(st) && mine && st.ph !== 'mode' && !V.fly && !st.fly && st.dart < 3 && !(st.pause > 0) && V.hand) dtvDart(X, dtvAxisM(V.hand.tip, V.hand.fw), dtvC(p.seat));
  if (dtvSim(st) && mine && V.L) { const left = Math.max(0, 2 - st.dart) - (V.fly ? 0 : 0); for (let i = 0; i < left; i++) { const Lm = V.L, q = ctvLocal(Lm, [0.01 + i * 0.012, 0.02, -0.05]), d = v3add(v3k([Lm[8], Lm[9], Lm[10]], -1), [Lm[0], Lm[1], Lm[2]], 0.15 * (i - 0.5)); dtvDart(X, dtvAxisM(q, d), dtvC(p.seat)); } }
  if (p && p.bot) vrOpponent(X, p.seat, 0.55, fy, 0.05, 0, { arms: 'forward' });
  /* voyant de zone : petit anneau lumineux à l'endroit du dernier impact */
  const last = (st.darts || [])[st.darts.length - 1]; if (last && st.t - (last.t0 || 0) < 0.8) { const w = dtvW(last.x, last.y), k = (st.t - last.t0) / 0.8; lit(X.M.sph, M4.mul(M4.tr(w[0], w[1], Z + 0.015), M4.sc(0.01 + k * 0.03, 0.01 + k * 0.03, 0.002)), [1, 0.9, 0.3, 0.6 * (1 - k)]); }
}
(function () {
  const G = GMAP.flechettes; if (!G) return; const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) { if (dtvSim(st) && st.ph !== 'mode') raw = []; return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); };
  G.vr3d = { noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: dtvFrame, world: dtvWorld, menu: (st) => !!(st && st.ph === 'mode'),
    shadowBox: () => [0, VR.fy, -1.2, 2.2], scoreM: () => M4.mul(M4.tr(0.95, VR.fy + 2.05, DTV.Z + 0.05), M4.sc(0.8, 0.2, 1)),
    help: (st) => (st && dtvSim(st) ? ['🎯 Main forte : pince la fléchette (gâchette ou grip), arme le bras', '🚀 Lance et lâche : vitesse et direction de ta main = vol réel', '🅱️ Aide à la visée (corrige un peu vers là où pointe la fléchette)'] : null) };
})();
