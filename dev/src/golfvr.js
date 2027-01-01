'use strict';
/* ===== Mini-golf en VR : vrai geste de putting, physique réaliste, mini-carte =====
   Les 3 trous du jeu 2D deviennent un parcours en volume (1 unité = 6 mm : une allée de 3,6 m × 5,2 m).
   Balle réglementaire (4,27 cm), trou de 10,8 cm, moquette qui freine (≈ 1,1 m/s²), bandes en bois qui rendent 70 %,
   la balle ne tombe que si elle arrive assez lentement (sinon elle lèche le bord et ressort), moulin qui balaie l'allée.
   On tient le putter dans la main forte : la tête suit la main, on frappe la balle par un vrai mouvement de pendule.
   Le joueur est placé à côté de sa balle, de profil, le trou sur sa gauche. Mini-carte (vue 2D du parcours) à gauche. */
const GFV = { K: 0.006, R: 0.02135 / 0.006, HR: 0.054 / 0.006, DEC: 1.1 / 0.006, CAP: 1.35 / 0.006, E: 0.7, SHAFT: 0.86, COR: 1.55 };
function gfvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st && st.hole !== undefined && st.players.some((p) => !p.bot)); }
const gfvW = (x, y) => [(x - 500) * GFV.K, VR.fy, (y - 500) * GFV.K];
const gfvG = (X, Z) => [500 + X / GFV.K, 500 + Z / GFV.K];
function gfvPhys(st, p, dt, sim) { /* même interface que la physique 2D, en vraies grandeurs */
  const G = GMAP.golf, H = GF_HOLES[st.hole], R = GFV.R, n = 8;
  for (let k = 0; k < n; k++) {
    const h = dt / n; p.bx += p.vx * h; p.by += p.vy * h;
    for (const [x, y, w, hh] of H.w) { const cx = clamp(p.bx, x, x + w), cy = clamp(p.by, y, y + hh), dx = p.bx - cx, dy = p.by - cy, d = Math.hypot(dx, dy); if (d < R && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; if (vn < 0) { const tx = p.vx - vn * nx, ty = p.vy - vn * ny; p.vx = tx * 0.96 - GFV.E * vn * nx; p.vy = ty * 0.96 - GFV.E * vn * ny; if (!sim && Math.abs(vn) > 30) fx('tick'); } p.bx = cx + nx * R; p.by = cy + ny * R; } }
    if (H.mill) { const a = G.mill(st); for (let b = 0; b < 4; b++) { const ang = a + (b * Math.PI) / 2, ex = Math.cos(ang) * 150, ey = Math.sin(ang) * 150, L2 = ex * ex + ey * ey; let t = ((p.bx - H.mill[0]) * ex + (p.by - H.mill[1]) * ey) / L2; t = clamp(t, 0, 1); const qx = H.mill[0] + ex * t, qy = H.mill[1] + ey * t, dx = p.bx - qx, dy = p.by - qy, d = Math.hypot(dx, dy);
        if (d < R + 6 && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny, sw = 1.4 * t * 150; /* vitesse de la pale au point de contact */ if (vn < sw) { p.vx += (sw - vn) * 1.4 * nx; p.vy += (sw - vn) * 1.4 * ny; } p.bx = qx + nx * (R + 6); p.by = qy + ny * (R + 6); } } }
    const sp = Math.hypot(p.vx, p.vy), dh = dist(p.bx, p.by, H.h[0], H.h[1]);
    if (dh < GFV.HR) { if (sp < GFV.CAP) { p.inn = 1; p.vx = p.vy = 0; if (!sim) fx('goal'); return; } if (!p.lip) { p.lip = 1; const a = rnd(-0.35, 0.35), c = Math.cos(a), s = Math.sin(a); const vx = p.vx * c - p.vy * s, vy = p.vx * s + p.vy * c; p.vx = vx * 0.82; p.vy = vy * 0.82; if (!sim) fx('tick'); } } else if (dh > GFV.HR + 4) p.lip = 0; /* trop vite : elle lèche le bord */
    const f = Math.max(0, sp - GFV.DEC * h) / (sp || 1); p.vx *= f; p.vy *= f;
  }
}
function gfvFrame(frame, s, t) {
  const st = E.st, G = GMAP.golf; if (!st || !gfvSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const V = (st.gv = st.gv || { hist: [], L: DB.gfShaft || GFV.SHAFT }), fy = VR.fy, hand = DB.gfHand || 'right'; VR.noDot = 1; VR.hideRay = hand;
  const p = st.players[st.turn], mine = p && !p.bot && !p.inn, can = mine && st.phase === 'play' && !st.rolling && !(st.wait > 0), H = GF_HOLES[Math.min(st.hole, GF_HOLES.length - 1)];
  /* placement : à côté de la balle, de profil, le trou à gauche */
  if (can) { const key = Math.round(p.bx) + ',' + Math.round(p.by) + ',' + st.turn + ',' + st.hole; if (V.key !== key) { V.key = key; const b = gfvW(p.bx, p.by), hw = gfvW(H.h[0], H.h[1]), dl = Math.hypot(hw[0] - b[0], hw[2] - b[2]) || 1, d = [(hw[0] - b[0]) / dl, (hw[2] - b[2]) / dl], f = [-d[1], d[0]]; /* f : regard vers la balle, la cible à gauche */
      V.stance = { x: b[0] - f[0] * 0.5, z: b[2] - f[1] * 0.5, yaw: Math.atan2(-f[0], -f[1]) }; vrSetRig(V.stance.x, V.stance.z, V.stance.yaw); V.cool = 0.4; } }
  let R = null; for (const src of s.inputSources) { if (!src.gamepad || (src.handedness || 'right') !== hand) continue; const sp = src.gripSpace || src.targetRaySpace, pose = sp && frame.getPose(sp, VR.ref), rp = src.targetRaySpace && frame.getPose(src.targetRaySpace, VR.ref); if (!pose) continue; const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), r = (rp || pose).transform.matrix; const m = pose.transform.matrix; R = { src, m, dir: [-m[8], -m[9], -m[10]], side: [m[0], m[1], m[2]], A: bt(4), B: bt(5) }; }
  V.head = null; V.cool = Math.max(0, (V.cool || 0) - 1 / 72);
  if (R) { const hp = [R.m[12], R.m[13], R.m[14]];
    if (R.A && !V.aPrev) { /* A : ajuste la longueur du putter pour que la tête touche le sol */ const dy = R.dir[1] < -0.2 ? (hp[1] - fy - 0.015) / -R.dir[1] : GFV.SHAFT; V.L = clamp(dy, 0.5, 1.3); DB.gfShaft = V.L; try { saveDB(); R.src.gamepad.hapticActuators[0].pulse(0.5, 50); } catch (e) {} } V.aPrev = R.A;
    const Lg = R.dir[1] < -0.1 ? Math.min(V.L, (hp[1] - fy - 0.002) / -R.dir[1]) : V.L, head = v3add(hp, R.dir, Math.max(0.3, Lg)); /* putter dans l'axe du manche de la manette (vers le pouce) ; la tige coulisse dans la main plutôt que de traverser le sol */
    let face = [R.side[0], 0, R.side[2]]; const fl = Math.hypot(face[0], face[2]) || 1; face = [face[0] / fl, 0, face[2] / fl];
    V.head = head; V.face = face; V.gripP = hp; V.hist.push({ t, p: head }); while (V.hist.length > 10) V.hist.shift();
    if (can && V.cool <= 0) { const b = gfvW(p.bx, p.by), bc = [b[0], fy + 0.0214, b[2]], dx = bc[0] - head[0], dz = bc[2] - head[2], d = Math.hypot(dx, dz);
      const ln = [-face[2], 0, face[0]], dn = dx * face[0] + dz * face[2], dtn = dx * ln[0] + dz * ln[2]; /* balle devant la face (et pas sur le côté de la lame) */
      if (Math.abs(dtn) < 0.058 && Math.abs(dn) < 0.0214 + 0.02 && head[1] - fy < 0.05) { const h = V.hist, a = h[h.length - 1]; let o = h[0]; for (let i = h.length - 1; i >= 0; i--) if (a.t - h[i].t >= 40) { o = h[i]; break; } const dts = Math.max(0.011, (a.t - o.t) / 1000), v = [(a.p[0] - o.p[0]) / dts, (a.p[2] - o.p[2]) / dts], sp = Math.hypot(v[0], v[1]);
        if (sp > 0.08 && v[0] * dx + v[1] * dz > 0) { /* la balle part surtout selon la face du putter, un peu selon le geste */ let fn = [face[0], face[2]]; if (fn[0] * v[0] + fn[1] * v[1] < 0) fn = [-fn[0], -fn[1]]; const dir = [fn[0] * 0.88 + (v[0] / sp) * 0.12, fn[1] * 0.88 + (v[1] / sp) * 0.12], dl = Math.hypot(dir[0], dir[1]), bs = sp * GFV.COR;
          p.vx = (dir[0] / dl) * bs / GFV.K; p.vy = (dir[1] / dl) * bs / GFV.K; p.st++; p.lip = 0; st.rolling = true; fx('pp'); V.cool = 1; try { R.src.gamepad.hapticActuators[0].pulse(clamp(0.3 + bs * 0.2, 0.3, 1), 40); } catch (e) {} } } } }
  st.vmsg = st.wait > 0 ? 'Trou suivant…' : !p ? '' : p.bot ? 'Au tour de ' + pname(st, p.seat) : st.rolling ? '⛳ …' : 'Trou ' + (st.hole + 1) + '/3 · coup ' + (p.st + 1) + ' · balance le putter comme un pendule · A : régler la longueur du putter';
  return true;
}
function gfvWorld(X) {
  const st = E.st; if (!st || st.hole === undefined) return; const V = st.gv || {}, { lit, quad } = X, fy = VR.fy, G = GMAP.golf, H = GF_HOLES[Math.min(st.hole, GF_HOLES.length - 1)], K = GFV.K;
  const o = H.w[0], top = o[1], bot = H.w[3][1] + H.w[3][3], lft = H.w[1][0], rgt = H.w[2][0] + H.w[2][2], c0 = gfvW((lft + rgt) / 2, (top + bot) / 2);
  /* socle et moquette verte (bandes de tonte), bordures en bois, allée en dalles autour */
  lit(X.M.box, M4.mul(M4.tr(c0[0], fy - 0.02, c0[2]), M4.sc((rgt - lft) * K + 0.6, 0.04, (bot - top) * K + 0.6)), [0.75, 0.72, 0.66, 1], 0, [0.1, 8]);
  for (let y = top, k = 0; y < bot; y += 60, k++) { const w0 = gfvW((lft + rgt) / 2, Math.min(bot, y + 30)); lit(X.M.box, M4.mul(M4.tr(w0[0], fy + 0.005, w0[2]), M4.sc((rgt - lft) * K, 0.01, Math.min(60, bot - y) * K)), k % 2 ? [0.2, 0.58, 0.26, 1] : [0.23, 0.63, 0.29, 1], 0, [0.05, 4]); }
  for (const [x, y, w, hh] of H.w) { const w0 = gfvW(x + w / 2, y + hh / 2); lit(X.M.box, M4.mul(M4.tr(w0[0], fy + 0.05, w0[2]), M4.sc(w * K, 0.1, hh * K)), [0.62, 0.42, 0.22, 1], 1); lit(X.M.box, M4.mul(M4.tr(w0[0], fy + 0.102, w0[2]), M4.sc(w * K + 0.01, 0.008, hh * K + 0.01)), [0.75, 0.55, 0.3, 1], 1); }
  /* trou, drapeau, départ */
  const hw = gfvW(H.h[0], H.h[1]); lit(X.M.cyl, M4.mul(M4.tr(hw[0], fy - 0.1, hw[2]), M4.sc(0.054, 0.108, 0.054)), [0.02, 0.02, 0.02, 1]); lit(X.M.cyl, M4.mul(M4.tr(hw[0], fy + 0.006, hw[2]), M4.sc(0.058, 0.006, 0.058)), [0.9, 0.9, 0.92, 1], 0, [0.8, 60]); lit(X.M.cyl, M4.mul(M4.tr(hw[0], fy + 0.0125, hw[2]), M4.sc(0.054, 0.001, 0.054)), [0.02, 0.02, 0.02, 1]);
  const pin = st.rolling || (V.head && Math.hypot(V.head[0] - hw[0], V.head[2] - hw[2]) < 1.2) ? 0 : 1; /* le drapeau se retire quand on est près du trou */
  if (pin) { lit(X.M.cyl, M4.mul(M4.tr(hw[0], fy, hw[2]), M4.sc(0.006, 0.9, 0.006)), [0.95, 0.95, 0.95, 1]); lit(X.M.box, M4.mul(M4.tr(hw[0] + 0.12, fy + 0.8, hw[2]), M4.mul(M4.ry(Math.sin(performance.now() / 700) * 0.3), M4.sc(0.24, 0.16, 0.004))), [0.9, 0.2, 0.2, 1]); }
  const sw = gfvW(H.s[0], H.s[1]); lit(X.M.box, M4.mul(M4.tr(sw[0], fy + 0.011, sw[2]), M4.sc(0.3, 0.004, 0.2)), [0.12, 0.35, 0.16, 1]);
  /* moulin : maisonnette, pales qui balaient l'allée */
  if (H.mill) { const mw = gfvW(H.mill[0], H.mill[1]), a = G.mill(st); lit(X.M.cyl, M4.mul(M4.tr(mw[0], fy, mw[2]), M4.sc(0.14, 0.75, 0.14)), [0.85, 0.75, 0.6, 1], 0, [0.2, 20]); lit(arvCone(VR.gl), M4.mul(M4.tr(mw[0], fy + 0.75, mw[2]), M4.sc(0.2, 0.25, 0.2)), [0.7, 0.25, 0.18, 1]);
    for (let b = 0; b < 4; b++) { const ang = a + (b * Math.PI) / 2; lit(X.M.box, M4.mul(M4.tr(mw[0], fy + 0.045, mw[2]), M4.mul(M4.ry(-ang), M4.mul(M4.tr(0.45, 0, 0), M4.sc(0.9, 0.06, 0.05)))), [0.95, 0.95, 0.93, 1], 1); } }
  /* décor : haies, rochers, fleurs, lampions */
  let sd = 17 + st.hole * 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) { const side = r() < 0.5 ? -1 : 1, x = c0[0] + side * ((rgt - lft) * K / 2 + 0.6 + r() * 3), z = c0[2] + (r() - 0.5) * ((bot - top) * K + 3); lit(X.M.sph, M4.mul(M4.tr(x, fy + 0.25, z), M4.sc(0.4 + r() * 0.3, 0.35, 0.4 + r() * 0.3)), [0.18, 0.45 + r() * 0.15, 0.2, 1], 0, [0.05, 6]); if (r() < 0.5) for (let k = 0; k < 5; k++) lit(X.M.sph, M4.mul(M4.tr(x + (r() - 0.5) * 0.6, fy + 0.5 + r() * 0.1, z + (r() - 0.5) * 0.6), M4.sc(0.04, 0.04, 0.04)), [[1, 0.4, 0.6, 1], [1, 0.9, 0.3, 1], [0.6, 0.5, 1, 1]][k % 3]); }
  /* balles de tout le monde */
  for (const q of st.players) { if (q.inn || q.bx === undefined) continue; const w = gfvW(q.bx, q.by), rad = 0.02135; lit(X.M.sph, M4.mul(M4.tr(w[0], fy + rad + 0.01, w[2]), M4.sc(rad, rad, rad)), [...vrHex(SEATS[q.seat].c).map((v) => v * 0.5 + 0.5), 1], 0, [0.9, 90]); }
  /* le putter dans la main */
  const p = st.players[st.turn];
  if (V.head && V.gripP && gfvSim(st) && p && !p.bot) { const hd = V.head, f = V.face || [1, 0, 0], M = M4.mul(M4.tr(hd[0], hd[1] + 0.012, hd[2]), M4.ry(Math.atan2(f[0], f[2])));
    lit(X.M.box, M4.mul(M, M4.sc(0.025, 0.024, 0.105)), [0.75, 0.77, 0.8, 1], 0, [0.9, 90]); lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0.013, 0), M4.sc(0.004, 0.002, 0.03))), [1, 1, 1, 1]); /* tête (lame) et ligne de visée */
    const up = v3sub(V.gripP, hd), ul = v3len(up) || 1; ctvSeg(X, v3add(hd, [0, 0.012, 0], 1), V.gripP, 0.0045, [0.7, 0.72, 0.76, 1]); lit(X.M.sph, M4.mul(M4.tr(hd[0], hd[1] + 0.014, hd[2]), M4.sc(0.008, 0.008, 0.008)), [0.7, 0.72, 0.76, 1]); /* col de cygne */ ctvSeg(X, v3add(V.gripP, up, -0.26 / ul), v3add(V.gripP, up, 0.03 / ul), 0.012, [0.1, 0.1, 0.12, 1]); } /* tige et poignée */
  if (p && p.bot && p.bx !== undefined) { const w = gfvW(p.bx, p.by); vrOpponent(X, p.seat, w[0] - 0.5, fy, w[2], Math.PI / 2, { arms: 'forward' }); }
  /* mini-carte : le parcours vu de dessus (balles, trou, moulin, ta position), tenue à gauche comme une carte de score */
  const tx = gfvMap(st); if (tx) { const rg = VR.rig || [0, 0], M = M4.mul(M4.mul(M4.tr(rg[0], 0, rg[1]), M4.ry(VR.rigYaw || 0)), M4.mul(M4.tr(0.78, fy + 0.95, -0.2), M4.mul(M4.ry(-1.05), M4.mul(M4.rx(-0.35), M4.sc(0.2, 0.3, 1)))));
    quad(tx, M, 0.72); } /* fixe, à droite (à l'opposé de la ligne de jeu), un peu transparente : visible du coin de l'œil */
}
function gfvMap(st) { const gl = VR.gl; if (!gl) return null; const V = st.gv || (st.gv = { hist: [], L: DB.gfShaft || GFV.SHAFT });
  if (!VR.gfMapT || VR.gfMapGl !== gl) { VR.gfMapT = gl.createTexture(); VR.gfMapGl = gl; gl.bindTexture(gl.TEXTURE_2D, VR.gfMapT); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); VR.gfMapC = document.createElement('canvas'); VR.gfMapC.width = 256; VR.gfMapC.height = 384; VR.gfMapN = 0; }
  if ((VR.gfMapN++ % 4) === 0) { const c = VR.gfMapC.getContext('2d'), H = GF_HOLES[Math.min(st.hole, GF_HOLES.length - 1)], x0 = 100, y0 = 60, sx = 256 / 820, sy = 384 / 900, P = (x, y) => [(x - x0) * sx, (y - y0) * sy];
    c.fillStyle = '#f3ead2'; c.fillRect(0, 0, 256, 384); const a = P(H.w[1][0], H.w[0][1]), b = P(H.w[2][0] + H.w[2][2], H.w[3][1] + H.w[3][3]); c.fillStyle = '#3aa34f'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    c.fillStyle = '#8a5a2b'; for (const [x, y, w, hh] of H.w) { const q = P(x, y); c.fillRect(q[0], q[1], w * sx, hh * sy); }
    if (H.mill) { const m = P(H.mill[0], H.mill[1]), an = GMAP.golf.mill(st); c.strokeStyle = '#fff'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + Math.cos(an + (k * Math.PI) / 2) * 150 * sx, m[1] + Math.sin(an + (k * Math.PI) / 2) * 150 * sy); c.stroke(); } c.fillStyle = '#b5651d'; c.beginPath(); c.arc(m[0], m[1], 7, 0, TAU); c.fill(); }
    const h = P(H.h[0], H.h[1]); c.fillStyle = '#111'; c.beginPath(); c.arc(h[0], h[1], 6, 0, TAU); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[0], h[1] - 24); c.stroke(); c.fillStyle = '#e53935'; c.beginPath(); c.moveTo(h[0], h[1] - 24); c.lineTo(h[0] + 14, h[1] - 19); c.lineTo(h[0], h[1] - 14); c.fill();
    for (const q of st.players) { if (q.inn || q.bx === undefined) continue; const w = P(q.bx, q.by); c.fillStyle = SEATS[q.seat].c; c.beginPath(); c.arc(w[0], w[1], 6, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    if (VR.rig) { const g = gfvG(VR.rig[0], VR.rig[1]), w = P(g[0], g[1]), yw = VR.rigYaw || 0; c.fillStyle = '#1565c0'; c.beginPath(); c.moveTo(w[0] - Math.sin(yw) * 12, w[1] - Math.cos(yw) * 12); c.lineTo(w[0] + Math.cos(yw) * 6, w[1] - Math.sin(yw) * 6); c.lineTo(w[0] - Math.cos(yw) * 6, w[1] + Math.sin(yw) * 6); c.fill(); }
    c.fillStyle = '#4a3420'; c.font = '900 22px sans-serif'; c.textAlign = 'center'; c.fillText('Trou ' + (Math.min(st.hole, 2) + 1) + '/3', 128, 24);
    gl.bindTexture(gl.TEXTURE_2D, VR.gfMapT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, VR.gfMapC); }
  return VR.gfMapT; }
(function () {
  const G = GMAP.golf; if (!G) return; const bp = G.phys, bu = G.update;
  G.phys = function (st, p, dt, sim) { return gfvSim(st) ? gfvPhys(st, p, dt, sim) : bp.call(this, st, p, dt, sim); };
  G.update = function (st, dt, pr, held, taps, sticks, flicks) { if (gfvSim(st)) flicks = []; return bu.call(this, st, dt, pr, held, taps, sticks, flicks); };
  G.vr3d = { outdoor: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: gfvFrame, world: gfvWorld,
    shadowBox: () => [0, VR.fy, 0, 5], scoreM: () => { const H = GF_HOLES[Math.min((E.st && E.st.hole) || 0, 2)], w = gfvW(H.h[0], H.h[1] - 140); return M4.mul(M4.tr(w[0], VR.fy + 1.6, w[2]), M4.sc(1.2, 0.3, 1)); },
    help: (st) => (st && gfvSim(st) ? ['⛳ Le putter suit ta main forte : pointe la manette vers le sol', '🏌️ Balance doucement comme un pendule : la face du putter donne la direction', '🗺️ Mini-carte sur ta droite · A : régler la longueur du putter'] : null) };
})();
