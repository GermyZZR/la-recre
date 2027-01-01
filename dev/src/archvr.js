'use strict';
/* ===== Duel d'archers en VR (vraie 3D) =====
   Main faible + grip : tenir l'arc. Main forte + gâchette près de la corde : encocher et tirer vers soi (plus on recule, plus c'est fort),
   relâcher : la flèche part dans l'axe main forte → arc. On vise en inclinant et en tournant l'arc ; la flèche peut partir à gauche ou à droite.
   Pendant la visée : pointillés 3D du début de trajectoire + vignette 2D du jeu d'origine près de l'arc ; pendant le vol, la vignette devient la
   « caméra flèche » (la vue 2D suit la flèche). Le terrain 2D devient une vallée 3D ; les tours des robots restent dans le plan des archers. */
const ARV = { K: 1.75 / 104, DRAW: 0.62, LATW: 26 };

function arvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.A && st.players.filter((p) => !p.bot).length === 1); }
function arvMe(st) { const p = st.players.find((q) => !q.bot); return p ? st.A[p.seat] : st.A[0]; }
/* repère du monde : l'archer du joueur est à l'origine, face à ses adversaires (vers -z) */
function arvFrame(st) { const a = arvMe(st), foes = st.A.filter((q) => q.seat !== a.seat), avg = foes.length ? foes.reduce((s, q) => s + q.x, 0) / foes.length : a.x + 1; return { ax: a.x, ay: a.y + 0, fw: avg >= a.x ? 1 : -1 }; }
function arvW(F, x, y, l) { return [(l || 0) * ARV.K, VR.fy + (F.ay - y) * ARV.K, -(x - F.ax) * ARV.K * F.fw]; }
function arvTo2D(F, w) { return [F.ax - w[2] / ARV.K * F.fw, F.ay - (w[1] - VR.fy) / ARV.K, w[0] / ARV.K]; }

/* ---------- maillages : vallée (relief du jeu 2D étiré en largeur), cône ---------- */
function arvTerrain(st, F) {
  const key = st.W + ':' + st.h.length + ':' + st.h[3] + ':' + F.ax + ':' + F.fw; if (ARV.tk === key) return ARV.tm; ARV.tk = key;
  const gl = VR.gl, xs = st.h.length, NL = 30, LW = ARV.LATW, pos = (i, j) => { const x = i * 40, lat = -LW + (j / NL) * 2 * LW, e = Math.max(0, Math.abs(lat) - 7); const w = arvW(F, x, st.h[i], 0); return [lat, w[1] + Math.pow(e, 1.35) * 0.12 + Math.sin(i * 0.7 + j * 1.3) * 0.03 * e, w[2]]; };
  const P = []; for (let i = 0; i < xs; i++) { P.push([]); for (let j = 0; j <= NL; j++) P[i].push(pos(i, j)); }
  const N = (i, j) => { const a = P[Math.min(xs - 1, i + 1)][j], b = P[Math.max(0, i - 1)][j], c = P[i][Math.min(NL, j + 1)], d = P[i][Math.max(0, j - 1)], u = v3sub(a, b), v = v3sub(c, d); let n = v3x(v, u); if (n[1] < 0) n = v3k(n, -1); const l = v3len(n) || 1; return v3k(n, 1 / l); };
  const arr = []; for (let i = 0; i < xs - 1; i++) for (let j = 0; j < NL; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const p = P[i + a][j + b]; arr.push(...p, ...N(i + a, j + b)); }
  /* bord : le terrain se prolonge loin derrière les archers */
  ARV.tm = vrBuf(gl, arr); return ARV.tm;
}
function arvCone(gl) { if (ARV.cone) return ARV.cone; const a = [], n = 18; for (let i = 0; i < n; i++) { const t0 = (i / n) * TAU, t1 = ((i + 1) / n) * TAU, p0 = [Math.cos(t0), 0, Math.sin(t0)], p1 = [Math.cos(t1), 0, Math.sin(t1)], tp = [0, 1, 0];
  const nr = (p) => v3k([p[0], 0.55, p[2]], 1 / Math.hypot(p[0], 0.55, p[2])); a.push(...p0, ...nr(p0), ...p1, ...nr(p1), ...tp, ...nr([(p0[0] + p1[0]) / 2, 0, (p0[2] + p1[2]) / 2])); } return (ARV.cone = vrBuf(gl, a)); }

/* ---------- arc, flèche ---------- */
function arvBowPose(grip, head, aimDir) { /* poignée de l'arc dans le poing : branches le long du manche de la manette (-Z du grip WebXR, vers le pouce = vers le haut) */
  const Yg = [-grip[8], -grip[9], -grip[10]], O = [grip[12], grip[13], grip[14]];
  let F = aimDir; if (!F) { const Zg = [-grip[4], -grip[5], -grip[6]], h = [Zg[0], Zg[1] * 0.5, Zg[2]], hl = v3len(h); /* au repos : l'arc vise où pointe le poing (-Y du grip) */ F = hl > 0.3 ? v3k(h, 1 / hl) : (() => { const d = v3sub(O, head); return v3k([d[0], 0, d[2]], 1 / (Math.hypot(d[0], d[2]) || 1)); })(); } /* au repos, l'arc vise là où pointe la main qui le tient */
  let Y = v3sub(Yg, v3k(F, v3dot(Yg, F))); if (v3len(Y) < 0.2) Y = v3sub([0, 1, 0], v3k(F, F[1])); const yl = v3len(Y) || 1; Y = v3k(Y, 1 / yl); if (Y[1] < 0) Y = v3k(Y, -1); const Xb = v3x(Y, F);
  return new Float32Array([Xb[0], Xb[1], Xb[2], 0, Y[0], Y[1], Y[2], 0, F[0], F[1], F[2], 0, O[0], O[1], O[2], 1]);
}
function arvTension(V, strS, bowS, dt) { /* la tension se sent : vibration continue qui monte avec l'allonge, petits crans (grincement) tous les 20 %, butée en pleine allonge */
  const d = V.draw || 0, st = Math.floor(d * 5); V.buzz = (V.buzz || 0) + dt;
  try { if (st > (V.dstep || 0)) { strS.src.gamepad.hapticActuators[0].pulse(0.55 + d * 0.4, 25); bowS.src.gamepad.hapticActuators[0].pulse(0.35 + d * 0.3, 25); V.buzz = 0; }
    else if (V.buzz > 0.045) { V.buzz = 0; const k = Math.pow(d, 1.5); strS.src.gamepad.hapticActuators[0].pulse(0.08 + 0.85 * k, 55); bowS.src.gamepad.hapticActuators[0].pulse(0.05 + 0.55 * k + (d > 0.97 ? 0.2 : 0), 55); } } catch (e) {}
  V.dstep = st; }
/* arc recurve olympique (68") : poignée alu de 64 cm avec fenêtre de visée, grip bois côté archer, branches lamellées qui reviennent vers l'archer puis se recourbent vers la cible, corde à 22 cm du grip */
const ARB = { RY: 0.32, TY: 0.86, BR: 0.2 };
function arvLimbZ(u, draw) { return -0.015 - (0.19 + draw * 0.17) * Math.pow(u, 1.55) + (u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2) * 0.075 : 0); }
function arvLimbMesh(q) { const R = VR.R; R.cache = R.cache || {}; const key = 'bowLimb2_' + q; if (R.cache[key]) return R.cache[key]; const draw = q / 20, v = [];
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([arvLimbZ(u, draw), s * (ARB.RY - 0.02 + u * (ARB.TY - ARB.RY))]); }
    vrTubeVerts(v, pts, false, (t) => 0.0062 - 0.0026 * t, (t) => 0.021 - 0.012 * t, 12); }
  return (R.cache[key] = vrBuf(VR.gl, v)); }
function arvLimbTip(draw, s) { return [0, s * ARB.TY, arvLimbZ(1, draw)]; }
function arvDrawBow(X, M, draw, nock) {
  const { lit, mesh } = X, R0 = M4.mul(M, M4.ry(-Math.PI / 2)), alu = [0.1, 0.12, 0.16, 1], wood = [0.45, 0.26, 0.12, 1], AL = [0.95, 110];
  const P = (x, y, z) => ctvLocal(M, [x, y, z]), seg = (a, b, r, c, m) => { ctvSeg(X, P(...a), P(...b), r, c, 0); };
  lit(arvLimbMesh(Math.round(clamp(draw, 0, 1) * 20)), R0, [0.12, 0.1, 0.08, 1], 0, [0.7, 80]); /* branches */
  for (const s of [-1, 1]) { const t = arvLimbTip(draw, s); lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(t[0], t[1], t[2]), M4.sc(0.007, 0.007, 0.007))), [0.92, 0.92, 0.9, 1]); /* pointes */
    /* poignée alu : montants galbés jusqu'aux logements de branches */
    seg([0.004, s * 0.085, -0.006], [0.0, s * 0.2, 0.012], 0.016, alu, AL); seg([0.0, s * 0.2, 0.012], [0.0, s * (ARB.RY - 0.01), -0.004], 0.0145, alu, AL);
    lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, s * ARB.RY, -0.01), M4.sc(0.036, 0.04, 0.028))), [0.25, 0.27, 0.3, 1], 0, AL); /* logement de branche + vis */
    lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, s * ARB.RY, -0.004), M4.mul(M4.rz(Math.PI / 2), M4.mul(M4.tr(0, -0.021, 0), M4.sc(0.007, 0.042, 0.007))))), [0.75, 0.76, 0.8, 1], 0, AL); }
  /* fenêtre de visée : la poignée est décalée à droite au-dessus de l'étagère pour laisser passer la flèche */
  lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0.009, 0.045, -0.004), M4.sc(0.014, 0.08, 0.03))), alu, 0, AL);
  lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0.0, 0.004, -0.004), M4.sc(0.03, 0.012, 0.034))), alu, 0, AL); /* étagère */
  lit(mesh('bowGrip2', Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU; return [Math.cos(a) * 0.016, Math.sin(a) * 0.022 - 0.01]; }), 0.13), M4.mul(M, M4.mul(M4.tr(0, -0.06, -0.012), M4.rx(-Math.PI / 2))), wood, 1); /* grip bois, renflé côté archer */
  lit(X.M.box, M4.mul(M, M4.mul(M4.tr(-0.012, 0.012, -0.005), M4.sc(0.01, 0.003, 0.014))), [0.75, 0.75, 0.78, 1], 0, AL); /* repose-flèche */
  /* viseur : barre latérale + œilleton vert ; stabilisateur long vers la cible avec contrepoids */
  seg([-0.016, 0.11, 0.0], [-0.016, 0.11, 0.16], 0.004, [0.2, 0.2, 0.22, 1]); seg([-0.016, 0.11, 0.16], [-0.016, 0.06, 0.16], 0.004, [0.2, 0.2, 0.22, 1]); lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(-0.016, 0.06, 0.16), M4.sc(0.006, 0.006, 0.006))), [0.2, 1, 0.3, 1], 0, [1, 4]);
  seg([0, -0.11, 0.01], [0, -0.13, 0.7], 0.006, [0.08, 0.08, 0.1, 1]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, -0.13, 0.7), M4.mul(M4.rx(Math.PI / 2), M4.sc(0.014, 0.05, 0.014)))), [0.1, 0.1, 0.12, 1], 0, AL);
  /* corde (Dacron) avec tranche-fil et point d'encoche */
  const top = arvLimbTip(draw, 1), bot = arvLimbTip(draw, -1), nl = nock || [0, 0, top[2]], W = (p) => ctvLocal(M, p);
  for (const t of [top, bot]) ctvSeg(X, W(t), W(nl), 0.0014, [0.95, 0.93, 0.85, 1]);
  ctvSeg(X, W(v3add(nl, v3sub(top, nl), 0.0)), W(v3add(nl, v3sub(top, nl), 0.09)), 0.0021, [0.1, 0.1, 0.12, 1]); ctvSeg(X, W(nl), W(v3add(nl, v3sub(bot, nl), 0.06)), 0.0021, [0.1, 0.1, 0.12, 1]);
  lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(nl[0], nl[1] + 0.006, nl[2]), M4.sc(0.0035, 0.0035, 0.0035))), [0.95, 0.75, 0.1, 1]); /* point d'encoche */
}
function arvDrawArrow(X, p, dir, col) { /* fût, pointe, empennage */
  const { lit } = X, d = v3k(dir, 1 / (v3len(dir) || 1)), yaw = Math.atan2(d[0], d[2]), pitch = -Math.asin(clamp(d[1], -1, 1)), M = M4.mul(M4.mul(M4.tr(p[0], p[1], p[2]), M4.ry(yaw)), M4.rx(pitch + Math.PI / 2));
  lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, -0.72, 0), M4.sc(0.0045, 0.7, 0.0045))), [0.72, 0.55, 0.33, 1], 0, [0.2, 20]);
  lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, -0.02, 0), M4.sc(0.007, 0.04, 0.007))), [0.6, 0.62, 0.66, 1], 0, [0.9, 90]);
  for (let k = 0; k < 3; k++) lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, -0.66, 0), M4.mul(M4.ry((k * TAU) / 3), M4.mul(M4.tr(0.012, 0, 0), M4.sc(0.022, 0.09, 0.002))))), col || [0.9, 0.2, 0.2, 1]);
}

/* ---------- boucle des manettes ---------- */
function arvFrame2(frame, s, t) {
  const st = E.st; if (!st || !arvSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const V = (st.av = st.av || { draw: 0, hist: [] }), F = arvFrame(st), me = arvMe(st), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t;
  let head = null; { const vp = frame.getViewerPose(VR.ref); if (vp) head = vp.transform ? vp.transform.matrix : vp.views && vp.views[0] && vp.views[0].transform.matrix; }
  let bowS = null, strS = null; const hand = DB.arHand || 'right';
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hd = src.handedness || 'right', o = { src, m: pose.transform.matrix, trig: bt(0), grip: bt(1), stick: bt(3) };
    if (o.stick && !V['s' + hd]) { DB.arHand = hd; saveDB(); } V['s' + hd] = o.stick; /* clic du joystick : cette main tire la corde */
    if (hd === hand) strS = o; else bowS = o; }
  VR.hideRay = null; VR.noDot = 1; V.head = head;
  const myTurn = st.phase === 'play' && st.A[st.turn] === me && !st.arrow && !(st.wait > 0) && st.ph !== 'mode';
  V.bowM = null; V.nockW = null; V.aim = null;
  if (bowS && (bowS.grip || V.holding)) { V.holding = bowS.grip; }
  const holding = bowS && bowS.grip;
  if (holding) {
    const gp = [bowS.m[12], bowS.m[13], bowS.m[14]];
    let drawing = false;
    if (strS && myTurn) { const sp = [strS.m[12], strS.m[13], strS.m[14]], d = v3len(v3sub(sp, gp));
      if (strS.trig && (V.drawing || d < 0.4)) { drawing = true; V.drawing = 1; V.draw = clamp((d - 0.12) / ARV.DRAW, 0, 1); V.aim = v3k(v3sub(gp, sp), 1 / (d || 1)); V.nockW = sp; V.lastAim = V.aim; V.lastDraw = V.draw; { const A2 = st.A[st.turn], spd = V.draw * AR.VMAX, vx = -V.aim[2] * F.fw * spd, vy = -V.aim[1] * spd; if (A2) { A2.aim = Math.atan2(vy, vx); A2.pw = V.draw; A2.face = vx >= 0 ? 1 : -1; } } } /* la vignette 2D montre en direct la puissance et la direction, comme au doigt */
      else if (!strS.trig && V.drawing && (V.lastDraw || 0) > 0.12 && V.lastAim) { /* décocher */
        const spd = V.lastDraw * AR.VMAX, a2 = V.lastAim, vx = -a2[2] * F.fw * spd, vy = -a2[1] * spd, vl = a2[0] / ARV.K * ARV.K * spd, from = arvTo2D(F, gp);
        GMAP.archers.fire(st, vx, vy, vl, from); V.shotT = 0; V.draw = 0; V.drawing = 0; fx('twang');
        try { strS.src.gamepad.hapticActuators[0].pulse(1, 60); bowS.src.gamepad.hapticActuators[0].pulse(0.8, 90); } catch (e) {} }
      else if (!strS.trig) { V.draw = 0; V.drawing = 0; const A2 = st.A[st.turn]; if (A2 && A2.pw && !st.arrow) A2.pw = 0; } }
    else { V.draw = 0; V.drawing = 0; }
    V.bowM = arvBowPose(bowS.m, head ? [head[12], head[13], head[14]] : [0, 1.6, 0], drawing ? V.aim : null);
    if (drawing) arvTension(V, strS, bowS, dt); else V.dstep = 0;
  } else { V.draw = 0; V.drawing = 0; }
  V.shotT = (V.shotT ?? 9) + dt;
  /* message de la console */
  const cur = st.A[st.turn], wv = st.wind || 0;
  st.vmsg = st.phase !== 'play' ? '' : st.arrow ? (st.arrow.by === me.seat ? '🏹 Ta flèche vole…' : '⚠️ Flèche adverse !') : myTurn ? (holding ? (V.draw > 0 ? 'Puissance ' + Math.round(V.draw * 100) + ' % — relâche pour tirer' : 'Gâchette près de la corde et tire vers toi') : 'À toi ! Serre le grip pour prendre l’arc') : 'Tour de ' + pname(st, cur.seat);
  st.vmsg += '  ·  Vent ' + (Math.abs(wv) < 0.05 ? 'nul' : (wv * F.fw > 0 ? 'dans le dos ' : 'de face ') + Math.round(Math.abs(wv) * 10) + '/10') + '  ·  ❤️ ' + me.hp;
  return true;
}

/* ---------- rendu 3D ---------- */
function arvWorld(X) {
  const st = E.st; if (!st || !st.A || st.ph === 'mode') return; const V = st.av || {}, F = arvFrame(st), { lit, shadow, quad } = X, B = AR_BIO[st.bio || 0], gl = VR.gl, sim = arvSim(st);
  const gcol = [...vrHex(B.g[0]), 1], gcol2 = [...vrHex(B.g[1]), 1];
  lit(arvTerrain(st, F), M4.id(), gcol, 0, [0.06, 6]);
  /* montagnes lointaines */
  const cone = arvCone(gl); let sd = (st.W * 7 + st.h.length) | 0; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) { const ang = (i / 16) * TAU + r() * 0.3, d = 70 + r() * 40, hh = 14 + r() * 22; lit(cone, M4.mul(M4.tr(Math.cos(ang) * d, VR.fy - 3, Math.sin(ang) * d - st.W * ARV.K * 0.5), M4.sc(18 + r() * 14, hh, 18 + r() * 14)), [...vrHex(i % 2 ? B.far : B.near), 1], 0, [0.05, 4]); }
  /* décor du paysage, hors du couloir de tir */
  for (let i = 0; i < 44; i++) { const x = r() * st.W, lat = (r() < 0.5 ? -1 : 1) * (6 + r() * 16), w = arvW(F, x, arH(st, x), 0); w[0] = lat; w[1] += Math.pow(Math.max(0, Math.abs(lat) - 7), 1.35) * 0.12; const sc = 0.7 + r() * 0.7;
    if (B.d === 'pine' || B.d === 'snowpine') { lit(X.M.cyl, M4.mul(M4.tr(w[0], w[1], w[2]), M4.sc(0.12 * sc, 1.2 * sc, 0.12 * sc)), [0.35, 0.22, 0.12, 1]); for (let k = 0; k < 3; k++) lit(cone, M4.mul(M4.tr(w[0], w[1] + (0.9 + k * 0.85) * sc, w[2]), M4.sc((1.3 - k * 0.32) * sc, 1.5 * sc, (1.3 - k * 0.32) * sc)), B.d === 'snowpine' && k === 2 ? [0.92, 0.95, 1, 1] : [0.12, 0.35 + k * 0.05, 0.2, 1], 0, [0.05, 6]); }
    else if (B.d === 'cactus') { lit(X.M.cyl, M4.mul(M4.tr(w[0], w[1], w[2]), M4.sc(0.22 * sc, 2.2 * sc, 0.22 * sc)), [0.3, 0.55, 0.3, 1]); for (const sx of [-1, 1]) { lit(X.M.cyl, M4.mul(M4.tr(w[0] + sx * 0.38 * sc, w[1] + 1.1 * sc, w[2]), M4.sc(0.15 * sc, 0.8 * sc, 0.15 * sc)), [0.3, 0.55, 0.3, 1]); lit(X.M.box, M4.mul(M4.tr(w[0] + sx * 0.2 * sc, w[1] + 1.1 * sc, w[2]), M4.sc(0.4 * sc, 0.14 * sc, 0.14 * sc)), [0.3, 0.55, 0.3, 1]); } }
    else if (B.d === 'rock') lit(X.M.sph, M4.mul(M4.tr(w[0], w[1] + 0.3 * sc, w[2]), M4.mul(M4.ry(r() * 6), M4.sc(1.1 * sc, 0.7 * sc, 0.9 * sc))), [0.5, 0.45, 0.4, 1], 0, [0.1, 8]);
    else if (B.d === 'lantern') { lit(X.M.cyl, M4.mul(M4.tr(w[0], w[1], w[2]), M4.sc(0.05, 2.2, 0.05)), [0.2, 0.2, 0.22, 1]); lit(X.M.sph, M4.mul(M4.tr(w[0], w[1] + 2.25, w[2]), M4.sc(0.16, 0.2, 0.16)), [1, 0.85, 0.45, 1], 0, [1, 4]); }
    else { lit(X.M.cyl, M4.mul(M4.tr(w[0], w[1], w[2]), M4.sc(0.16 * sc, 2.3 * sc, 0.16 * sc)), [0.4, 0.26, 0.14, 1]); for (let k = 0; k < 4; k++) lit(X.M.sph, M4.mul(M4.tr(w[0] + (r() - 0.5) * 0.6 * sc, w[1] + (2.0 + r() * 0.5) * sc, w[2] + (r() - 0.5) * 0.6 * sc), M4.sc(0.85 * sc, 0.75 * sc, 0.85 * sc)), [0.22, 0.5 + r() * 0.12, 0.22, 1], 0, [0.05, 6]); } } /* feuillage posé sur le tronc */
  /* obstacles : murs de pierre, arbres, rochers flottants */
  for (const o of st.ob) { const gy = arH(st, o.x);
    if (o.k === 'wall') { const w0 = arvW(F, o.x, gy, 0), hh = o.h * ARV.K, ww = o.w * ARV.K; lit(X.M.box, M4.mul(M4.tr(0, w0[1] + hh / 2 - 0.3, w0[2]), M4.sc(110 * 2 * ARV.K, hh + 0.6, ww)), [0.55, 0.52, 0.48, 1], 0, [0.08, 8]);
      for (let k = 0; k < Math.floor(hh / 0.35); k++) lit(X.M.box, M4.mul(M4.tr(0, w0[1] + 0.2 + k * 0.35, w0[2]), M4.sc(110 * 2 * ARV.K + 0.02, 0.02, ww + 0.02)), [0.4, 0.38, 0.35, 1]); }
    else if (o.k === 'tree') { const w0 = arvW(F, o.x, gy, 0), hh = o.h * ARV.K, rr = o.r * ARV.K; lit(X.M.cyl, M4.mul(M4.tr(0, w0[1], w0[2]), M4.sc(16 * ARV.K, hh, 16 * ARV.K)), [0.4, 0.26, 0.14, 1], 0, [0.05, 6]);
      lit(X.M.sph, M4.mul(M4.tr(0, w0[1] + hh, w0[2]), M4.sc(rr, rr * 0.92, rr)), [0.2, 0.48, 0.22, 1], 0, [0.05, 6]); lit(X.M.sph, M4.mul(M4.tr(rr * 0.35, w0[1] + hh + rr * 0.35, w0[2] + rr * 0.2), M4.sc(rr * 0.6, rr * 0.55, rr * 0.6)), [0.26, 0.55, 0.25, 1], 0, [0.05, 6]); }
    else if (o.k === 'float') { const w0 = arvW(F, o.x, arObsY(o, st.T), 0); lit(X.M.sph, M4.mul(M4.tr(0, w0[1], w0[2]), M4.sc(90 * ARV.K, 38 * ARV.K, o.w / 2 * ARV.K)), [0.5, 0.46, 0.42, 1], 0, [0.1, 8]); lit(X.M.sph, M4.mul(M4.tr(0, w0[1] + 30 * ARV.K, w0[2]), M4.sc(80 * ARV.K, 12 * ARV.K, o.w / 2.2 * ARV.K)), gcol, 0, [0.05, 6]); } }
  /* archers (tour en bois si plateforme), barre de vie */
  for (const a of st.A) { const w0 = arvW(F, a.x, a.y, 0), c = vrHex(SEATS[a.seat].c);
    if (a.plat) lit(X.M.box, M4.mul(M4.tr(0, w0[1] - a.plat * ARV.K / 2, w0[2]), M4.sc(1.2, a.plat * ARV.K, 1.2)), [0.5, 0.33, 0.18, 1], 1);
    if (sim && a === arvMe(st)) continue;
    const yaw = (a.face * F.fw > 0 ? Math.PI : 0);
    if (a.dead) { lit(X.M.box, M4.mul(M4.tr(0.3, w0[1] + 0.15, w0[2]), M4.mul(M4.rz(1.5), M4.sc(0.35, 1.6, 0.25))), [...c.map((v) => v * 0.6), 1]); continue; }
    const hand = vrHuman(X, { x: 0, y: w0[1], z: w0[2], yaw, shirt: [...c, 1], shorts: [0.35, 0.28, 0.2, 1], shoe: [0.3, 0.2, 0.12, 1], skin: TN_SKIN ? TN_SKIN[a.seat % 4] : undefined, run: 0, sw: 0 });
    /* arc tenu bras tendu vers la cible */
    const aimA = a.aim || -0.5, dx = Math.cos(aimA) * a.face * 0 + Math.cos(aimA), dy = Math.sin(aimA), dirW = v3k([0, -dy, -dx * F.fw], 1);
    const bp = v3add([0, w0[1] + 1.42, w0[2]], dirW, 0.55), Mb = arvBowPose(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, bp[0], bp[1], bp[2], 1]), [0, w0[1] + 1.6, w0[2]], v3k(dirW, 1 / (v3len(dirW) || 1)));
    arvDrawBow(X, Mb, a.pw || 0, [0, 0, -0.045 - 0.35 * (a.pw || 0) - 0.02]);
    const hp = a.hp / 100; lit(X.M.box, M4.mul(M4.tr(0, w0[1] + 2.05, w0[2]), M4.sc(0.62, 0.07, 0.02)), [0.1, 0.1, 0.12, 1]); lit(X.M.box, M4.mul(M4.tr(-0.3 * (1 - hp), w0[1] + 2.05, w0[2] + 0.012), M4.sc(0.6 * hp, 0.05, 0.02)), hp > 0.5 ? [0.3, 0.85, 0.35, 1] : hp > 0.25 ? [1, 0.75, 0.2, 1] : [0.95, 0.25, 0.2, 1]); }
  /* flèches plantées */
  for (const k of st.stuck || []) { let p, d;
    const dir2 = (vx, vy, vl) => v3k([vl * ARV.K, -vy * ARV.K, -vx * ARV.K * F.fw], 1);
    if (k.s >= 0) { const a = st.A[k.s]; if (!a) continue; p = arvW(F, a.x + k.dx, a.y + k.dy, k.l || 0); } else { const oy = k.o >= 0 && st.ob[k.o] ? arObsY(st.ob[k.o], st.T) + k.oy : k.y; p = arvW(F, k.x, oy, k.l || 0); }
    d = k.vx !== undefined ? dir2(k.vx, k.vy, k.vl || 0) : dir2(Math.cos(k.a), Math.sin(k.a), 0); const dl = v3len(d) || 1; d = v3k(d, 1 / dl); arvDrawArrow(X, v3add(p, d, 0.1), d); }
  /* flèche en vol */
  if (st.arrow) { const w = st.arrow, p = arvW(F, w.x, w.y, w.l || 0), d = v3k([(w.vl || 0), -w.vy, -w.vx * F.fw], 1); arvDrawArrow(X, p, d, [1, 0.85, 0.2, 1]); }
  /* le joueur : arc dans la main, flèche encochée, pointillés 3D, vignette 2D (ou caméra flèche) près de l'arc */
  if (sim && V.bowM) {
    const M = V.bowM; let nockL = null;
    if (V.nockW) { const rel = v3sub(V.nockW, [M[12], M[13], M[14]]); nockL = [v3dot(rel, [M[0], M[1], M[2]]), v3dot(rel, [M[4], M[5], M[6]]), v3dot(rel, [M[8], M[9], M[10]])]; }
    arvDrawBow(X, M, V.draw || 0, nockL);
    if (V.nockW && V.aim) { arvDrawArrow(X, v3add(V.nockW, V.aim, 0.78), V.aim, [0.9, 0.2, 0.2, 1]);
      if (V.draw > 0.05) { const gp = [M[12], M[13], M[14]], from = arvTo2D(F, gp), spd = V.draw * AR.VMAX, a2 = V.aim; let n = 0;
        GMAP.archers.sim(st, from[0], from[1], -a2[2] * F.fw * spd, -a2[1] * spd, 0.55, arvMe(st).seat, (x, y, tt, l) => { if (++n % 2 === 0) { const q = arvW(F, x, y, l), rr = 0.03 + n * 0.0012; lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(rr, rr, rr)), [1, 0.9, 0.3, 1], 0, [1, 4]); } }, from[2], a2[0] * spd); } }
  }
  if (sim && VR.R && VR.R.t && V.head && (V.draw > 0 || st.arrow || (V.shotT ?? 9) < 2.5)) { /* vignette : la vue 2D du jeu (qui suit la flèche pendant le vol) */
    const hd = V.head, anchor = V.bowM ? [V.bowM[12], V.bowM[13], V.bowM[14]] : [hd[12], hd[13] - 0.2, hd[14] - 0.5], fwd = v3k([-hd[8], 0, -hd[10]], 1 / (Math.hypot(hd[8], hd[10]) || 1)), right = [-fwd[2], 0, fwd[0]];
    const c = v3add(v3add(anchor, right, -0.78), [0, -0.12, 0.0], 1), yaw = Math.atan2(-fwd[0], -fwd[2]) - 0.75; /* bien sur le côté, tournée vers toi : visible du coin de l'œil sans cacher la cible */
    lit(X.M.box, M4.mul(M4.mul(M4.tr(c[0], c[1], c[2]), M4.ry(yaw)), M4.mul(M4.tr(0, 0, -0.006), M4.sc(0.43, 0.25, 0.008))), [0.08, 0.09, 0.14, 1]);
    quad(VR.R.t, M4.mul(M4.mul(M4.tr(c[0], c[1], c[2]), M4.ry(yaw)), M4.sc(0.4, 0.225, 1)), 0.88);
  }
}

/* ---------- branchement ---------- */
(function () {
  const G = GMAP.archers; if (!G) return;
  const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) { if (arvSim(st)) raw = []; return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); }; /* en VR, on tire avec l'arc, pas au doigt */
  G.vr3d = { outdoor: true, noGrass: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: (st) => [0, 0, 1600, 900], onFrame: arvFrame2, world: arvWorld,
    sky: () => { const B = AR_BIO[(E.st && E.st.bio) || 0]; return [vrHex(B.sky[0]).map((v) => v * 0.9), vrHex(B.sky[1]), (E.st && E.st.bio) === 5 ? 0 : 1]; },
    shadowBox: () => { const st = E.st; if (!st || !st.A) return null; return [0, VR.fy, -st.W * ARV.K * 0.4, Math.max(20, st.W * ARV.K * 0.6)]; },
    scoreM: () => M4.mul(M4.tr(0, VR.fy + 3.2, -6), M4.sc(3.2, 0.8, 1)),
    help: (st) => (st && arvSim(st) ? ['🏹 Main faible : serre le grip pour tenir l’arc', '🎯 Main forte : gâchette près de la corde, tire vers toi (plus tu recules, plus c’est fort), relâche pour tirer', '👀 Pointillés et vignette 2D pour viser ; la vignette suit ta flèche en vol', '🕹️ Clic du joystick : changer de main pour la corde'] : null) };
  G.vrScore = (st) => st.players.map((p) => ({ col: SEATS[p.seat].c, emo: p.bot ? '🤖' : p.emo, score: p.score || 0, name: (p.bot ? 'Robot' : p.name) + (st.A && st.A[p.seat] ? ' ❤️' + st.A[p.seat].hp : '') }));
})();
