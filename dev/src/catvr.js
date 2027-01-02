'use strict';
/* ===== Catapulte à moutons en VR (façon Angry Birds VR) =====
   Le moteur physique 2D du jeu (blocs, loups, explosions) est montré en vrai volume, grandeur nature.
   On attrape la poche du lance-pierre au grip (une main), on tire vers soi : l'élastique s'étire, les pointillés montrent la trajectoire,
   on lâche pour tirer. Gâchette pendant le vol : le pouvoir du mouton (trio, bélier, pétard, rebond). */
const CTV = { K: 0.02, PX: 223, PY: 662, DEPTH: 60, PULL: 0.62 };
function ctvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.players.some((p) => !p.bot) && st.bl); }
function ctvW(x, y, l) { return [(l || 0) * CTV.K, VR.fy + (CTV.PY - y) * CTV.K, -(x - CTV.PX) * CTV.K]; }
const ctvSL = () => ctvW(SL.x, SL.y, 0);

/* lance-pierre tenu dans la main faible (gauche) : le manche suit le poing, la fourche pointe vers le haut et l'avant */
const CTS = { C: [0, 0.165, -0.035], TIP: 0.058, PULL: 0.42, GRAB: 0.14, SPD: 50 }; /* traction plus courte et plus de puissance qu'au doigt */
function ctvPreview(kind, x0, y0, vx, vy, vl, l0, fdt) { fdt = clamp(fdt || 1 / 60, 1 / 120, 1 / 30); /* pointillés exacts : on fait voler un mouton fantôme dans le même moteur physique que le jeu */
  const k = [kind, Math.round(x0), Math.round(y0), Math.round(vx * 10), Math.round(vy * 10), Math.round(vl * 10), Math.round(1 / fdt)].join(','); if (ctvPreview.k === k) return ctvPreview.pts;
  const e = mtWorld(), heavy = kind === 'belier', b = MT.Bodies.circle(x0, y0, heavy ? 34 : 30, { density: heavy ? 0.045 : 0.018, frictionAir: 0.0008 }); MT.Composite.add(e.world, b); MT.Body.setVelocity(b, { x: vx, y: vy });
  const pts = []; const N = Math.ceil(2.7 / fdt), ev = Math.max(1, Math.round(0.05 / fdt)); for (let i = 0; i < N && b.position.y < CAT_GY + 40 && b.position.x < 1750; i++) { mtStep(e, fdt); /* même pas de temps que le jeu (le moteur dépend du pas) */ if (i % ev === ev - 1) pts.push([b.position.x, b.position.y, l0 + (vl / (vx || 1e-6)) * (b.position.x - x0)]); }
  ctvPreview.k = k; return (ctvPreview.pts = pts); }
function ctvLocal(M, p) { return [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]]; }
function ctvOld(m) { /* repère grip WebXR → repère du lance-pierre (y = vers le haut le long du manche = -Z grip, z = vers le joueur = +Y grip) */ return new Float32Array([m[0], m[1], m[2], 0, -m[8], -m[9], -m[10], 0, m[4], m[5], m[6], 0, m[12], m[13], m[14], 1]); }
function ctvStandM() { const S = ctvSL(); return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, S[0], S[1] - CTS.C[1], S[2] - CTS.C[2], 1]); }
function ctvToGame(w) { return { x: CTV.PX - w[2] / CTV.K, y: CTV.PY - (w[1] - VR.fy) / CTV.K, l: w[0] / CTV.K }; }
function ctvFrame(frame, s, t) {
  const st = E.st; if (!st || !ctvSim(st)) { if (typeof VR !== 'undefined') { VR.noDot = 0; VR.hideRay = null; } return false; }
  const V = (st.cv = st.cv || {}), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; VR.noDot = 1; VR.hideRay = 'left';
  const p = st.players[st.turn], mine = p && !p.bot, armed = mine && !st.shooting && st.n < st.Q.length && st.phase === 'play';
  let L = null, R = null;
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), o = { src, m: pose.transform.matrix, trig: bt(0), grip: bt(1) };
    if ((src.handedness || 'right') === 'left') L = o; else R = o; }
  V.M = L ? ctvOld(L.m) : ctvStandM(); V.held = !!L; /* sans manette gauche : lance-pierre sur un piquet */
  const C = ctvLocal(V.M, CTS.C), tl = ctvLocal(V.M, [-CTS.TIP, CTS.C[1] + 0.02, CTS.C[2]]), tr = ctvLocal(V.M, [CTS.TIP, CTS.C[1] + 0.02, CTS.C[2]]); V.C = C; V.tips = [tl, tr];
  const rp = R ? [R.m[12], R.m[13], R.m[14]] : null, rt = R && (R.trig || R.grip);
  if (R && R.trig && !V.rtPrev && st.shooting && mine) GMAP.chamboule.power(st); /* gâchette en vol : pouvoir */
  V.rtPrev = R && R.trig;
  if (armed && rp && rt && (V.pulling || (!V.rtHeld && v3len(v3sub(rp, C)) < CTS.GRAB))) V.pulling = true;
  if (V.pulling && armed && rp && rt) { let d = v3sub(rp, C); const Ln = v3len(d); if (Ln > CTS.PULL) d = v3k(d, CTS.PULL / Ln); V.pouch = v3add(C, d, 1); V.pw = Math.min(1, v3len(d) / CTS.PULL);
    const dir = v3k(d, -1 / (v3len(d) || 1)), sp = V.pw * CTS.SPD; V.aim = { v: [-dir[2] * sp, -dir[1] * sp, dir[0] * sp], g: ctvToGame(C), p0: C.slice(), v3: v3k(dir, V.pw * C3.SPD) };
    V.buzz = (V.buzz || 0) + dt; if (V.buzz > 0.06) { V.buzz = 0; try { R.src.gamepad.hapticActuators[0].pulse(0.08 + 0.55 * V.pw, 30); } catch (e) {} try { L.src.gamepad.hapticActuators[0].pulse(0.05 + 0.3 * V.pw, 30); } catch (e) {} } }
  else if (V.pulling) { /* on lâche l'élastique */
    if (armed && V.aim && V.pw > 0.12) { if (ctv3On(st)) ctv3Launch(st, V.aim.p0, V.aim.v3); else { const G = GMAP.chamboule, a = V.aim, gx = clamp(a.g.x, 150, 340), gy = clamp(a.g.y, 430, 685); G.launch(st, a.v[0], a.v[1]); const b = st._balls[0]; if (b) MT.Body.setPosition(b, { x: gx, y: gy }); st.cl = { l: a.g.l, l0: a.g.l, x0: gx, vx0: a.v[0], vl: a.v[2] }; }
      try { R.src.gamepad.hapticActuators[0].pulse(1, 50); L.src.gamepad.hapticActuators[0].pulse(0.8, 70); } catch (e) {} }
    V.pulling = false; V.pouch = null; V.aim = null; V.pw = 0; }
  V.rtHeld = !!rt; if (!V.pulling) { V.pouch = null; V.aim = null; }
  const left = st.Q.length - st.n;
  st.vmsg = !mine ? 'Au tour de ' + pname(st, p ? p.seat : 0) : st.shooting ? '🐑 En vol ! Gâchette : pouvoir' : armed ? (V.pulling ? 'Vise avec le lance-pierre… et lâche !' : V.held ? 'Main droite : attrape l’élastique (gâchette ou grip)' : 'Prends le lance-pierre dans la main gauche') : '';
  if (mine) st.vmsg += '  ·  🐑 ×' + left + '  ·  🐺 ×' + (st._k ? st._k.length : 0);
  return true;
}
const CTV_MATC = { b: [0.75, 0.52, 0.3, 1], p: [0.58, 0.6, 0.62, 1], v: [0.72, 0.9, 1, 0.55], t: [0.8, 0.12, 0.1, 1] };
function ctvBreak(st, b, wolf) { const pl = b.plugin || {}, m = wolf ? 'w' : pl.m, c = wolf ? [0.45, 0.45, 0.5, 1] : CTV_MATC[m] || CTV_MATC.b, w = ctvW(b.position.x, b.position.y, (st.cl && st.cl.l) || 0), n = wolf ? 10 : m === 'v' ? 16 : 12, sz = wolf ? 0.09 : Math.min(0.28, ((pl.w || 40) + (pl.h || 40)) * CTV.K * 0.18);
  const v0 = [0, -b.velocity.y * 60 * CTV.K, -b.velocity.x * 60 * CTV.K]; w[0] = 0;
  for (let i = 0; i < n; i++) st._deb.push({ p: [rnd(-0.5, 0.5), w[1] + rnd(-0.2, 0.2), w[2] + rnd(-0.2, 0.2)], v: [rnd(-2.5, 2.5) + v0[0], rnd(1, 4.5) + v0[1] * 0.4, rnd(-2.5, 2.5) + v0[2] * 0.4], r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], w: [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], s: [sz * rnd(0.5, 1.2), sz * rnd(0.25, 0.7), sz * rnd(0.5, 1.2)], c, t: 0, life: m === 'v' ? 1.6 : 3.2, glass: m === 'v' });
  for (let i = 0; i < 6; i++) st._deb.push({ p: [rnd(-0.4, 0.4), w[1], w[2] + rnd(-0.3, 0.3)], v: [rnd(-0.6, 0.6), rnd(0.3, 1), rnd(-0.6, 0.6)], r: [0, 0, 0], w: [0, 0, 0], s: [0.3, 0.3, 0.3], c: m === 't' ? [1, 0.6, 0.2, 0.5] : [0.85, 0.8, 0.7, 0.35], t: 0, life: 0.9, dust: 1 });
  if (st._deb.length > 260) st._deb.splice(0, st._deb.length - 260); }
function ctvDebStep(st, dt) { const gY = ctvW(0, CAT_GY, 0)[1];
  for (const d of st._deb) { d.t += dt; if (d.dust) { d.p = v3add(d.p, d.v, dt); d.s = d.s.map((x) => x + dt * 0.6); continue; } d.v[1] -= 9.81 * dt; d.p = v3add(d.p, d.v, dt); d.r = v3add(d.r, d.w, dt);
    const hb = d.s[1] * 0.5; if (d.p[1] < gY + hb) { d.p[1] = gY + hb; if (d.v[1] < 0) { d.v[1] = -d.v[1] * 0.3; d.v[0] *= 0.7; d.v[2] *= 0.7; d.w = v3k(d.w, 0.6); } } }
  st._deb = st._deb.filter((d) => d.t < d.life); }
function ctvSeg(X, a, b, r, col, wood) { /* cylindre entre deux points */ const d = v3sub(b, a), L = v3len(d) || 1e-6, y = v3k(d, 1 / L), t = Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let x = [y[1] * t[2] - y[2] * t[1], y[2] * t[0] - y[0] * t[2], y[0] * t[1] - y[1] * t[0]]; const xl = v3len(x); x = v3k(x, 1 / xl); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  X.lit(X.M.cyl, new Float32Array([x[0] * r, x[1] * r, x[2] * r, 0, d[0], d[1], d[2], 0, z[0] * r, z[1] * r, z[2] * r, 0, a[0], a[1], a[2], 1]), col, wood); }
function ctvSheep(X, x, y, a, kind, r, at, Mo) { const { lit } = X, w = at || ctvW(x, y, 0), M = Mo ? new Float32Array([Mo[0], Mo[1], Mo[2], 0, Mo[4], Mo[5], Mo[6], 0, Mo[8], Mo[9], Mo[10], 0, w[0], w[1], w[2], 1]) : M4.mul(M4.tr(w[0], w[1], w[2]), M4.rx(-a)), R = r * CTV.K;
  if (kind === 'petard') { lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, -R * 0.9, 0), M4.sc(R * 0.6, R * 1.8, R * 0.6))), [0.85, 0.12, 0.1, 1], 0, [0.4, 30]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, R * 0.9, 0), M4.sc(R * 0.08, R * 0.5, R * 0.08))), [0.2, 0.15, 0.1, 1]); return; }
  const wool = kind === 'belier' ? [0.78, 0.74, 0.68, 1] : [0.97, 0.97, 0.95, 1]; let sd = 5; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  lit(X.M.sph, M4.mul(M, M4.sc(R, R * 0.92, R)), wool, 0, [0.05, 6]); for (let i = 0; i < 9; i++) { const u = rr() * TAU, v = rr() * Math.PI - Math.PI / 2; lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(Math.cos(u) * Math.cos(v) * R * 0.75, Math.sin(v) * R * 0.7, Math.sin(u) * Math.cos(v) * R * 0.75), M4.sc(R * 0.45, R * 0.45, R * 0.45))), wool, 0, [0.05, 6]); }
  const Hd = M4.mul(M, M4.tr(0, R * 0.1, -R * 0.85)); lit(X.M.sph, M4.mul(Hd, M4.sc(R * 0.42, R * 0.48, R * 0.4)), [0.15, 0.13, 0.13, 1], 0, [0.2, 20]);
  for (const sx of [-1, 1]) { lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.17, R * 0.1, -R * 0.33), M4.sc(R * 0.11, R * 0.13, R * 0.05))), [1, 1, 1, 1]); lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.17, R * 0.08, -R * 0.37), M4.sc(R * 0.05, R * 0.06, R * 0.03))), [0.05, 0.05, 0.05, 1]); lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.42, R * 0.15, 0), M4.mul(M4.rz(sx * 0.6), M4.sc(R * 0.24, R * 0.09, R * 0.12)))), [0.15, 0.13, 0.13, 1]);
    if (kind === 'belier') lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sx * R * 0.38, R * 0.35, R * 0.1), M4.sc(R * 0.2, R * 0.28, R * 0.28))), [0.55, 0.42, 0.25, 1], 0, [0.3, 20]); }
  for (const lx of [-1, 1]) for (const lz of [-1, 1]) lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(lx * R * 0.4, -R * 1.25, lz * R * 0.4), M4.sc(R * 0.11, R * 0.5, R * 0.11))), [0.15, 0.13, 0.13, 1]);
  lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(0, R * 0.15, R * 0.95), M4.sc(R * 0.22, R * 0.2, R * 0.2))), wool, 0, [0.05, 6]);
  if (kind === 'rebond') lit(X.M.cyl, M4.mul(M, M4.sc(R * 1.15, R * 0.08, R * 1.15)), [0.3, 0.6, 1, 1], 0, [0.6, 40]);
}
function ctvWolf(X, x, y, a, helm, r, Mo) { /* loup boule (façon cochon d'Angry Birds) : fourrure bicolore, museau, crocs, sourcils froncés, oreilles, pattes, queue */
  const { lit } = X, w = ctvW(x, y, 0), M = Mo || M4.mul(M4.tr(w[0], w[1], w[2]), M4.rx(-a)), R = r * CTV.K, fur = [0.42, 0.43, 0.5, 1], dk = [0.3, 0.31, 0.37, 1], lt = [0.88, 0.88, 0.9, 1], S = (p, s, c, mat, rot) => lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(p[0] * R, p[1] * R, p[2] * R), M4.mul(rot || M4.id(), M4.sc(s[0] * R, s[1] * R, s[2] * R)))), c, 0, mat || [0.12, 10]);
  S([0, 0, 0], [1, 0.95, 1], fur); S([0, 0.12, -0.12], [0.92, 0.82, 0.88], dk); S([0, -0.32, 0.45], [0.62, 0.5, 0.55], lt); /* corps, dos plus sombre, ventre clair */
  for (let k = 0; k < 7; k++) { const an = (k / 7) * Math.PI - Math.PI / 2; S([Math.sin(an) * 0.18, 0.93, Math.cos(an) * 0.1 - 0.05], [0.16, 0.2, 0.16], dk); } /* touffe sur la tête */
  S([0, -0.12, 0.86], [0.38, 0.28, 0.36], [0.6, 0.6, 0.66, 1]); S([0, -0.04, 1.16], [0.13, 0.1, 0.1], [0.05, 0.05, 0.06, 1], [0.9, 80]); /* museau, truffe brillante */
  S([0, -0.28, 0.95], [0.26, 0.06, 0.12], [0.35, 0.08, 0.1, 1]); for (const sx of [-1, 1]) lit(X.M.box, M4.mul(M, M4.mul(M4.tr(sx * 0.1 * R, -0.33 * R, 1.02 * R), M4.mul(M4.rz(sx * 0.2), M4.sc(0.05 * R, 0.12 * R, 0.04 * R)))), [1, 1, 0.96, 1], 0, [0.6, 40]); /* gueule, crocs */
  for (const sx of [-1, 1]) {
    S([sx * 0.34, 0.24, 0.8], [0.19, 0.19, 0.1], [1, 0.92, 0.35, 1], [1, 60]); S([sx * 0.34, 0.24, 0.87], [0.08, 0.11, 0.05], [0.04, 0.04, 0.04, 1], [1, 80]); S([sx * 0.31, 0.29, 0.9], [0.03, 0.03, 0.02], [1, 1, 1, 1], [1, 4]); /* yeux jaunes, pupilles, reflet */
    lit(X.M.box, M4.mul(M, M4.mul(M4.tr(sx * 0.33 * R, 0.47 * R, 0.82 * R), M4.mul(M4.rz(sx * -0.45), M4.sc(0.32 * R, 0.07 * R, 0.08 * R)))), [0.15, 0.15, 0.18, 1]); /* sourcils froncés */
    S([sx * 0.55, 0.82, 0.05], [0.2, 0.36, 0.11], dk, 0, M4.rz(sx * 0.32)); S([sx * 0.54, 0.8, 0.1], [0.11, 0.24, 0.05], [0.9, 0.55, 0.6, 1], 0, M4.rz(sx * 0.32)); /* oreilles, intérieur rose */
    S([sx * 0.62, -0.05, 0.6], [0.2, 0.16, 0.14], lt); /* joues duveteuses */
    S([sx * 0.42, -0.9, 0.35], [0.2, 0.12, 0.26], dk); S([sx * 0.42, -0.9, -0.3], [0.18, 0.11, 0.22], dk); } /* pattes */
  S([0, 0.1, -1.0], [0.18, 0.18, 0.42], dk, 0, M4.rx(-0.6)); S([0, 0.38, -1.25], [0.13, 0.13, 0.16], lt); /* queue, bout clair */
  if (helm) { lit(X.M.sph, M4.mul(M, M4.mul(M4.tr(0, R * 0.55, 0), M4.sc(R * 1.06, R * 0.62, R * 1.06))), [0.62, 0.64, 0.68, 1], 0, [0.95, 110]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, R * 0.36, 0), M4.sc(R * 1.1, R * 0.08, R * 1.1))), [0.45, 0.46, 0.5, 1], 0, [0.9, 90]);
    for (let k = 0; k < 8; k++) { const an = (k / 8) * TAU; S([Math.sin(an) * 1.07, 0.42, Math.cos(an) * 1.07], [0.06, 0.06, 0.06], [0.8, 0.8, 0.84, 1], [1, 90]); } lit(arvCone(VR.gl), M4.mul(M, M4.mul(M4.tr(0, R * 1.1, 0), M4.sc(R * 0.14, R * 0.35, R * 0.14))), [0.7, 0.72, 0.76, 1], 0, [1, 100]); } /* casque à rivets et pointe */
}
function ctvWorld(X) {
  const st = E.st; if (!st || !st.bl) return; const V = st.cv || {}, { lit, quad, shadow } = X, fy = VR.fy, gl = VR.gl, L = catLevel(st.lv || 1), gY = ctvW(0, CAT_GY, 0)[1], D = CTV.DEPTH;
  /* prairie, colline du lance-pierre, plateforme du joueur, décor de ferme */
  if (ctv3On(st)) { X.quad(c3GrassTex(), M4.mul(M4.tr(0, gY + 0.001, -14), M4.mul(M4.rx(-Math.PI / 2), M4.sc(120, 120, 1))), 1, 1, [40, 40]); lit(X.M.box, M4.mul(M4.tr(0, gY - 0.51, -14), M4.sc(120, 1, 120)), [0.3, 0.5, 0.22, 1]); } /* prairie texturée qui reçoit les ombres */
  else lit(X.M.box, M4.mul(M4.tr(0, gY - 0.5, -14), M4.sc(90, 1, 90)), [0.36, 0.6, 0.26, 1], 0, [0.04, 4]);
  { const w = ctvW(170, 760, 0); lit(X.M.box, M4.mul(M4.tr(0, w[1], w[2]), M4.sc(4, 140 * CTV.K, 300 * CTV.K)), ctv3On(st) ? [1, 1, 1, 1] : [0.42, 0.62, 0.3, 1], ctv3On(st) ? { tex: c3GrassTex(), ts: [4 / 1.5, 2.8 / 1.5, 6 / 1.5] } : 0, [0.04, 4]); } /* colline en herbe */
  lit(X.M.box, M4.mul(M4.tr(0, fy - 0.08, 0.3), M4.sc(1.6, 0.16, 1.6)), [0.55, 0.38, 0.2, 1], 1); lit(X.M.box, M4.mul(M4.tr(0, (fy - 0.16 + ctvW(0, 690, 0)[1]) / 2, 0.3), M4.sc(0.2, fy - 0.16 - ctvW(0, 690, 0)[1], 0.2)), [0.45, 0.3, 0.16, 1], 1);
  const cone = arvCone(gl); let sd = 41; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) { const ang = (i / 14) * TAU, d = 55 + r() * 25; lit(cone, M4.mul(M4.tr(Math.cos(ang) * d, gY - 1, -14 + Math.sin(ang) * d), M4.sc(14 + r() * 10, 10 + r() * 14, 14 + r() * 10)), [0.5, 0.62, 0.75, 1], 0, [0.04, 4]); }
  for (let i = 0; i < 20; i++) { const x = (r() < 0.5 ? -1 : 1) * (5 + r() * 14), z = 2 - r() * 34; lit(X.M.cyl, M4.mul(M4.tr(x, gY, z), M4.sc(0.2, 2.2, 0.2)), [0.4, 0.26, 0.14, 1]); for (let k = 0; k < 4; k++) lit(X.M.sph, M4.mul(M4.tr(x + (r() - 0.5), gY + 2.3 + r() * 0.8, z + (r() - 0.5)), M4.sc(1.1, 0.95, 1.1)), [0.22, 0.5 + r() * 0.12, 0.2, 1], 0, [0.05, 6]); }
  { const mx = -9, mz = -26; lit(X.M.cyl, M4.mul(M4.tr(mx, gY, mz), M4.sc(1.6, 7, 1.6)), [0.95, 0.9, 0.8, 1]); lit(cone, M4.mul(M4.tr(mx, gY + 7, mz), M4.sc(2, 1.8, 2)), [0.7, 0.25, 0.18, 1]); const ang = (performance.now() / 1000) * 0.8;
    for (let k = 0; k < 4; k++) lit(X.M.box, M4.mul(M4.tr(mx, gY + 6.2, mz + 1.7), M4.mul(M4.rz(ang + (k * Math.PI) / 2), M4.mul(M4.tr(0, 2.2, 0), M4.sc(0.6, 4.4, 0.08)))), [0.85, 0.8, 0.7, 1]); } /* moulin */
  if (ctv3On(st)) { /* ferme : clôtures en bois, grange rouge, bottes de foin, tonneaux */
    const fw = [0.55, 0.38, 0.2, 1]; for (const sx of [-1, 1]) { for (let z = -6; z > -34; z -= 2.2) lit(X.M.box, M4.mul(M4.tr(sx * 7, gY + 0.55, z), M4.sc(0.14, 1.1, 0.14)), fw, 1); for (const hy of [0.45, 0.9]) lit(X.M.box, M4.mul(M4.tr(sx * 7, gY + hy, -20), M4.sc(0.06, 0.12, 28)), fw, 1); }
    { const bx = -14, bz = -34, red = [0.68, 0.16, 0.13, 1]; lit(X.M.box, M4.mul(M4.tr(bx, gY + 2.5, bz), M4.sc(8, 5, 6)), red, 0, [0.1, 8]); for (const sz of [-1, 1]) lit(X.M.box, M4.mul(M4.tr(bx, gY + 6.1, bz + sz * 1.6), M4.mul(M4.rx(sz * 0.62), M4.sc(8.4, 0.2, 3.9))), [0.35, 0.18, 0.12, 1]);
      lit(X.M.box, M4.mul(M4.tr(bx, gY + 1.6, bz + 3.02), M4.sc(2.6, 3.2, 0.06)), [0.95, 0.95, 0.9, 1]); for (const d of [1, -1]) lit(X.M.box, M4.mul(M4.tr(bx, gY + 1.6, bz + 3.05), M4.mul(M4.rz(d * 0.9), M4.sc(0.14, 3.9, 0.04))), [0.95, 0.95, 0.9, 1]); lit(X.M.box, M4.mul(M4.tr(bx, gY + 1.6, bz + 3.04), M4.sc(2.4, 3.0, 0.05)), red); }
    for (const [hx, hz, ry] of [[5, -9, 0.3], [5.6, -10.4, -0.2], [-5, -27, 0.5], [9, -24, 0.1]]) { lit(X.M.cyl, M4.mul(M4.tr(hx, gY + 0.6, hz), M4.mul(M4.ry(ry), M4.mul(M4.rz(Math.PI / 2), M4.mul(M4.tr(0, -0.7, 0), M4.sc(0.6, 1.4, 0.6))))), [0.86, 0.72, 0.36, 1], 0, [0.05, 4]); for (const o of [-0.35, 0.35]) lit(X.M.cyl, M4.mul(M4.tr(hx, gY + 0.6, hz), M4.mul(M4.ry(ry), M4.mul(M4.rz(Math.PI / 2), M4.mul(M4.tr(0, o - 0.02, 0), M4.sc(0.61, 0.04, 0.61))))), [0.6, 0.45, 0.2, 1]); }
    for (const [tx, tz] of [[-5.5, -11], [-6, -12.2]]) { lit(X.M.cyl, M4.mul(M4.tr(tx, gY, tz), M4.sc(0.4, 1.0, 0.4)), [0.5, 0.32, 0.16, 1], 1); for (const y of [0.15, 0.85]) lit(X.M.cyl, M4.mul(M4.tr(tx, gY + y, tz), M4.sc(0.42, 0.05, 0.42)), [0.3, 0.3, 0.32, 1], 0, [0.8, 60]); } }
  /* rebords fixes du niveau */
  for (const l of L.L || []) { const w = ctvW(l.x, l.y, 0), W3 = ctv3On(st); lit(X.M.box, M4.mul(M4.tr(0, w[1], w[2]), M4.sc(D * 1.6 * CTV.K, l.h * CTV.K, l.w * CTV.K)), W3 ? [0.85, 0.85, 0.85, 1] : [0.5, 0.46, 0.4, 1], W3 ? { tex: c3Tex('p'), ts: [D * 1.6 * CTV.K / 0.7, l.h * CTV.K / 0.7, l.w * CTV.K / 0.7] } : 0, [0.08, 8]); } /* rebords en pierre taillée */
  /* blocs : bois veiné, pierre, verre, TNT */
  const W3 = ctv3On(st); if (W3) ctv3Render(X);
  if (!W3) for (const b of st.bl) { const [x, y, a, bw, bh, m, hp] = b, w = ctvW(x, y, 0), M = M4.mul(M4.tr(w[0], w[1], w[2]), M4.rx(-a)), sc = M4.sc(D * CTV.K, bh * CTV.K, bw * CTV.K);
    if (m === 'b') lit(X.M.box, M4.mul(M, sc), [0.82 * (0.7 + 0.3 * hp), 0.58 * (0.7 + 0.3 * hp), 0.34, 1], 1);
    else if (m === 'p') lit(X.M.box, M4.mul(M, sc), [0.6 * (0.75 + 0.25 * hp), 0.62 * (0.75 + 0.25 * hp), 0.64, 1], 0, [0.1, 8]);
    else if (m === 'v') { VR.noCast = 1; lit(X.M.box, M4.mul(M, sc), [0.7, 0.88, 0.98, 0.45], 0, [0.9, 90]); VR.noCast = 0; }
    else { lit(X.M.box, M4.mul(M, sc), [0.8, 0.12, 0.1, 1], 0, [0.4, 30]); lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0, 0), M4.sc(D * CTV.K * 1.01, bh * CTV.K * 0.3, bw * CTV.K * 1.01))), [1, 0.85, 0.2, 1]); } }
  if (!W3) for (const k of st.kg || []) ctvWolf(X, k[0], k[1], k[2], k[3], 27);
  for (const d of st._deb || []) { const fade = d.dust ? 1 - d.t / d.life : Math.min(1, (d.life - d.t) * 2), c = [d.c[0], d.c[1], d.c[2], d.c[3] * fade]; if (d.dust || d.glass) VR.noCast = 1;
    lit(d.dust ? X.M.sph : X.M.box, M4.mul(M4.tr(d.p[0], d.p[1], d.p[2]), M4.mul(M4.rx(d.r[0]), M4.mul(M4.ry(d.r[1]), M4.mul(M4.rz(d.r[2]), M4.sc(d.s[0], d.s[1], d.s[2]))))), c, !d.dust && !d.glass && d.c === CTV_MATC.b ? 1 : 0, d.glass ? [0.9, 90] : [0.1, 8]); VR.noCast = 0; }
  /* ombres de contact : chaque pièce posée assombrit le sol sous elle (elle touche le sol, elle ne flotte pas) */
  if (!W3) for (const b of st.bl) { if (b[1] + b[4] / 2 < CAT_GY - 6) continue; const w = ctvW(b[0], CAT_GY, 0); X.shadow(0, gY + 0.004, w[2], D * CTV.K * 0.55, b[3] * CTV.K * 0.62, 0.55); }
  if (!W3) for (const k of st.kg || []) { if (k[1] + 27 < CAT_GY - 8) continue; const w = ctvW(k[0], CAT_GY, 0); X.shadow(0, gY + 0.004, w[2], 0.6, 0.6, 0.5); }
  const cl = st.cl ? st.cl.l : 0; if (!W3) for (const b of st.balls || []) { const R0 = b[3] === 'belier' ? 34 : 30, d = Math.hypot(b[0] - SL.x, b[1] - SL.y); ctvSheep(X, b[0], b[1], b[2], b[3], 1.6 + (R0 - 1.6) * clamp(d / 450, 0, 1), ctvW(b[0], b[1], cl)); } /* il grossit en s'éloignant : petit dans la main, taille réelle à l'impact */
  /* lance-pierre : fourche en bois, élastiques, poche (avec le mouton prêt) */
  const S = ctvSL(), wood = [0.5, 0.32, 0.16, 1], Mh = V.M || ctvStandM(), Lp = (q) => ctvLocal(Mh, q), armed = !st.shooting && st.n < st.Q.length;
  if (!V.held) ctvSeg(X, [S[0], gY, S[2] - CTS.C[2]], Lp([0, -0.07, 0]), 0.03, wood, 1); /* piquet quand personne ne le tient */
  const fk = Lp([0, 0.07, -0.01]), tips = V.tips || [Lp([-CTS.TIP, CTS.C[1] + 0.02, CTS.C[2]]), Lp([CTS.TIP, CTS.C[1] + 0.02, CTS.C[2]])];
  ctvSeg(X, Lp([0, -0.075, 0.005]), fk, 0.017, wood, 1); ctvSeg(X, Lp([0, -0.05, 0.005]), Lp([0, 0.03, 0]), 0.02, [0.3, 0.18, 0.1, 1]); /* manche + poignée cuir */
  for (const tp of tips) { ctvSeg(X, fk, tp, 0.012, wood, 1); lit(X.M.sph, M4.mul(M4.tr(tp[0], tp[1], tp[2]), M4.sc(0.013, 0.013, 0.013)), [0.42, 0.27, 0.13, 1]); }
  const C = V.C || Lp(CTS.C), pouch = V.pouch || Lp([0, CTS.C[1], CTS.C[2] + 0.012]), side = v3sub(tips[1], tips[0]), sl = v3len(side) || 1, sdir = v3k(side, 1 / sl);
  const pl = v3add(pouch, sdir, -0.018), pr = v3add(pouch, sdir, 0.018);
  ctvSeg(X, tips[0], pl, 0.0045, [0.7, 0.2, 0.15, 1]); ctvSeg(X, tips[1], pr, 0.0045, [0.7, 0.2, 0.15, 1]); ctvSeg(X, pl, pr, 0.008, [0.35, 0.22, 0.12, 1]);
  if (armed && st.Q[st.n]) ctvSheep(X, 0, 0, 0, st.Q[st.n], 1.6, v3add(pouch, v3sub(C, pouch), 0.01), Mh); /* notre mouton, en détail, posé dans la poche */
  /* pointillés de trajectoire en 3D (même pas de temps que le jeu 2D) */
  if (V.aim && W3) ctv3Preview(V.aim.p0, V.aim.v3).forEach((q, i) => { const rr = Math.max(0.025, 0.06 - i * 0.0012); lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(rr, rr, rr)), [1, 1, 1, 0.95], 0, [1, 4]); });
  else if (V.aim && st.Q[st.n]) { const a = V.aim, gx = clamp(a.g.x, 150, 340), gy = clamp(a.g.y, 430, 685), P = ctvPreview(st.Q[st.n], gx, gy, a.v[0], a.v[1], a.v[2], a.g.l, st._fdt); P.forEach(([x, y, l], i) => { const q = ctvW(x, y, l), rr = Math.max(0.025, 0.06 - i * 0.0012); lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(rr, rr, rr)), [1, 1, 1, 0.95], 0, [1, 4]); }); }
  /* moutons en attente, robot qui tire à son tour */
  for (let i = st.n + 1; i < st.Q.length; i++) { const j = i - st.n - 1; ctvSheep(X, 0, 0, 0, st.Q[i], 5, [S[0] - 0.35 - j * 0.24, fy + 0.02 + 0.1, S[2] + 0.35]); }
  const p = st.players[st.turn]; if (p && p.bot) vrOpponent(X, p.seat, 0.9, fy, 0.2, 0, { arms: 'forward' });
  if (!W3) for (const f of st.fx || []) if (f.big) { const w = ctvW(f.x, f.y, 0), k = 1 - f.t / 0.6; lit(X.M.sph, M4.mul(M4.tr(w[0], w[1], w[2]), M4.sc(1.5 + k * 3, 1.5 + k * 3, 1.5 + k * 3)), [1, 0.7 - k * 0.4, 0.2, 0.6 * (1 - k)], 0, [1, 4]); }
}
(function () {
  const G = GMAP.chamboule; if (!G) return; const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) { if (st._w3 && ctvSim(st)) return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); const vr = ctvSim(st); if (vr) raw = []; st._fdt = lerp(st._fdt || Math.min(dt, 1 / 30), Math.min(dt, 1 / 30), 0.1);
    if (vr && st.cl && st._balls && st._balls.length) { { const b0 = st._balls[0], c = st.cl; if (!c.hit && b0) { if (b0.velocity.x < c.vx0 * 0.5 || b0.position.x < c.x0 - 5) c.hit = 1; else c.l = c.l0 + (c.vl / (c.vx0 || 1e-6)) * (b0.position.x - c.x0); } } /* dérive latérale liée à l'avancée réelle : même trajectoire que les pointillés */ const off = Math.abs(st.cl.l) > CTV.DEPTH / 2 + 26; /* à côté de la construction : le mouton passe sans rien toucher */
      for (const b of st._balls) b.collisionFilter.mask = off ? 0 : 0xFFFFFFFF; if (off && st._balls.every((b) => Math.abs(st.cl.l) > 900)) for (const b of st._balls) MT.Body.setPosition(b, { x: b.position.x, y: 2000 }); }
    const before = vr && st._bl ? st._bl.slice() : null, kb = vr && st._k ? st._k.slice() : null;
    const r = bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw);
    if (before) { /* blocs détruits : ils éclatent en morceaux qui volent, rebondissent et roulent au sol */ st._deb = st._deb || []; for (const b of before) if (!st._bl.includes(b)) ctvBreak(st, b); for (const k of kb) if (!st._k.includes(k)) ctvBreak(st, k, 1); }
    if (st._deb) ctvDebStep(st, dt); if (vr && !st.shooting && st.cl && !(st._balls || []).length) st.cl = null; return r; };
  G.vr3d = { outdoor: true, noGrass: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1600, 900], onFrame: ctvFrame, world: ctvWorld,
    shadowBox: () => [0, VR.fy - 3, -18, 18], scoreM: () => M4.mul(M4.tr(0, VR.fy + 3.2, -8), M4.sc(3, 0.75, 1)),
    help: (st) => (st && ctvSim(st) ? ['🪵 Main gauche : tiens le lance-pierre au grip, tourne-le pour voir ton mouton', '🐑 Main droite : attrape l’élastique (gâchette ou grip) et tire vers toi', '🎯 Vise avec le lance-pierre (pointillés), lâche pour tirer', '⚡ Gâchette pendant le vol : pouvoir du mouton (trio, bélier, pétard, rebond)'] : null) };
})();
