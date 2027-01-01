'use strict';
/* ===== Basket en VR : concours de tirs façon Wii Sports =====
   Vrai terrain de rue, panier à 3,05 m (cercle de 45 cm, planche 1,83 × 1,07 m), ballon taille 7 (24 cm, 620 g).
   On attrape le ballon au grip (une ou deux mains), on le lance d'un vrai geste : vitesse et direction de la main, effet rétro.
   Physique : gravité, air, effet, rebonds sur l'arceau (tore), la planche, le sol, freinage dans le filet.
   Concours : 5 positions autour du panier, 5 ballons par position (le 5e, multicolore, vaut 2 points), 60 secondes par joueur.
   Les robots tirent à leur tour, en personne. Aide au tir (B) : le ballon est légèrement guidé si le geste est proche du bon. */
const BVR = { R: 0.12, g: 9.81, kd: 0.0205, kM: 0.0004, RIM: 3.05, RR: 0.2286, TUBE: 0.01, HZ: -5.2, BB: 0.15, T: 60 };
function bvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.players.filter((p) => !p.bot).length === 1); }
function bvHoop() { return [0, VR.fy + BVR.RIM, BVR.HZ]; }
function bvSpot(i, lvl) { const a = [-1.3, -0.65, 0, 0.65, 1.3][i % 5], r = [3.6, 4.5, 5.6][clamp(lvl || 0, 0, 2)], H = bvHoop(); return { x: H[0] + Math.sin(a) * r, z: H[2] + BVR.BB + 0.35 + Math.cos(a) * r, a }; }

function bvInit(st) {
  const order = st.players.map((p) => p.seat); st.players.forEach((p) => (p.score = 0));
  st.bv = { order, cur: 0, spot: 0, ball: 0, t: BVR.T, balls: [], hold: null, hist: { left: [], right: [] }, state: 'start', wait: 1.2, lvl: 1, done: [] };
  bvPlace(st);
}
function bvPlayer(st) { const V = st.bv; return st.players.find((p) => p.seat === V.order[V.cur]); }
function bvPlace(st) { const V = st.bv, S = bvSpot(V.spot, V.lvl), p = bvPlayer(st); V.rack = { x: S.x + Math.cos(S.a) * 0.8 - Math.sin(S.a) * 0.15, z: S.z - Math.sin(S.a) * 0.8 - Math.cos(S.a) * 0.15, a: S.a }; /* râtelier un peu plus loin, à droite et devant */
  if (p && !p.bot) vrSetRig(S.x, S.z, S.a); V.botPos = S; st.vmsg = p ? (p.bot ? 'Au tour de ' + pname(st, p.seat) : 'À toi ! Attrape un ballon au grip et tire') : ''; }
function bvNewBall(st) { const V = st.bv, R = V.rack, money = V.ball === 4, k = V.ball; const pos = [R.x + Math.cos(R.a) * (k - 2) * 0.0, VR.fy + 0.95, R.z];
  V.live = { p: pos, v: [0, 0, 0], w: [0, 0, 0], money, held: true, onRack: true, scored: false, life: 0, rot: M4.id() }; }

/* ---------- physique ---------- */
function bvPalm(m, side) { const L = side === 'left' ? -1 : 1, O = [m[12], m[13], m[14]], X = [m[0] * L, m[1] * L, m[2] * L], Y = [m[4], m[5], m[6]]; return v3add(v3add(O, X, -(BVR.R - 0.02)), Y, -0.02); } /* centre du ballon posé dans la paume (côté paume, un peu en avant) */
function bvRotM(M, w, dt) { const a = v3len(w) * dt; if (a < 1e-6) return M; const k = v3k(w, 1 / v3len(w)), c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = k;
  const R = new Float32Array([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]); return M4.mul(R, M); }
function bvContact(b, n, mu, e) { /* choc avec frottement : l'effet (rotation) et la vitesse s'échangent au point de contact (ballon creux, I = 2/3 m R²) */
  const R = BVR.R, vn = v3dot(b.v, n); if (vn >= 0) return false; const vt = v3sub(b.v, v3k(n, vn)), r = v3k(n, -R), slip = v3add(vt, v3x(b.w, r)), sl = v3len(slip);
  b.v = v3add(vt, n, -vn * e); if (sl > 1e-4) { const jmax = mu * (1 + e) * Math.abs(vn), dvm = Math.min(jmax, sl * 0.4), dv = v3k(slip, -dvm / sl); b.v = v3add(b.v, dv, 1); b.w = v3add(b.w, v3k(v3x(r, dv), 1.5 / (R * R)), 1); } return true; }
function bvPhys(b, h, ev) {
  const v = b.v, s = v3len(v), w = b.w, mg = v3x(w, v), H = bvHoop();
  v[0] += (-BVR.kd * s * v[0] + BVR.kM * mg[0]) * h; v[1] += (-BVR.g - BVR.kd * s * v[1] + BVR.kM * mg[1]) * h; v[2] += (-BVR.kd * s * v[2] + BVR.kM * mg[2]) * h;
  const p0 = b.p.slice(); b.p = v3add(b.p, v, h); const p = b.p, R = BVR.R;
  /* arceau : tore (cercle de 22,9 cm, tube de 1 cm) */
  { const dx = p[0] - H[0], dz = p[2] - H[2], dh = Math.hypot(dx, dz) || 1e-6, q = [H[0] + (dx / dh) * BVR.RR, H[1], H[2] + (dz / dh) * BVR.RR], d = v3sub(p, q), dl = v3len(d);
    if (dl < R + BVR.TUBE) { const n = v3k(d, 1 / (dl || 1)), vn = v3dot(v, n); if (vn < 0) { bvContact(b, n, 0.5, 0.55); ev && ev('rim', -vn); } b.p = v3add(q, n, R + BVR.TUBE + 0.001); } }
  /* planche */
  { const zb = H[2] - BVR.RR - BVR.BB, x0 = -0.915, x1 = 0.915, y0 = H[1] - 0.15, y1 = H[1] + 0.92;
    if (p0[2] - R >= zb - 0.03 && p[2] - R < zb && p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && b.v[2] < 0) { b.p[2] = zb + R; bvContact(b, [0, 0, 1], 0.45, 0.62); ev && ev('board'); } }
  /* filet : freine le ballon qui passe dedans */
  { const dx = p[0] - H[0], dz = p[2] - H[2], dh = Math.hypot(dx, dz); if (p[1] < H[1] && p[1] > H[1] - 0.42 && dh < BVR.RR) { const k = Math.exp(-5 * h); b.v[0] *= k; b.v[2] *= k; b.v[1] = b.v[1] * Math.exp(-1.2 * h); } }
  /* panier réussi : passe le plan de l'arceau vers le bas, bien à l'intérieur */
  if (!b.scored && p0[1] > H[1] && p[1] <= H[1] && Math.hypot(p[0] - H[0], p[2] - H[2]) < BVR.RR - R * 0.3) { b.scored = true; ev && ev('score'); }
  /* poteau */
  { const px = H[0], pz = H[2] - BVR.RR - BVR.BB - 0.9; if (Math.hypot(p[0] - px, p[2] - pz) < R + 0.08 && p[1] < H[1] + 0.5) { const n = v3k([p[0] - px, 0, p[2] - pz], 1 / (Math.hypot(p[0] - px, p[2] - pz) || 1)), vn = v3dot(b.v, n); if (vn < 0) b.v = v3add(b.v, n, -vn * 1.5); } }
  if (p[1] < VR.fy + R) { p[1] = VR.fy + R; if (b.v[1] < 0) { const hard = b.v[1] < -0.6; bvContact(b, [0, 1, 0], 0.6, 0.78); if (b.v[1] < 0.35) b.v[1] = 0; if (hard) ev && ev('floor'); } }
  if (p[1] <= VR.fy + R + 0.002 && Math.abs(b.v[1]) < 0.01) { const f = Math.exp(-0.55 * h); b.v[0] *= f; b.v[2] *= f; b.w = [-b.v[2] / R * 0 + b.w[0] * 0.5 + (b.v[2] / R) * 0.5, b.w[1] * 0.98, b.w[2] * 0.5 - (b.v[0] / R) * 0.5]; } /* il roule en freinant */
  { const H2 = bvHoop(), x0 = -7.2, x1 = 7.2, z0 = H2[2] - 1.6, z1 = H2[2] + 10; if (p[0] < x0 + R) { p[0] = x0 + R; bvContact(b, [1, 0, 0], 0.3, 0.5); } if (p[0] > x1 - R) { p[0] = x1 - R; bvContact(b, [-1, 0, 0], 0.3, 0.5); } if (p[2] < z0 + R) { p[2] = z0 + R; bvContact(b, [0, 0, 1], 0.3, 0.5); } if (p[2] > z1 - R) { p[2] = z1 - R; bvContact(b, [0, 0, -1], 0.3, 0.5); } } /* grillage autour du terrain */
  const f = Math.exp(-0.15 * h); b.w = v3k(b.w, f);
}
/* vitesse idéale pour rentrer le ballon (même angle de tir que le joueur), frein de l'air compensé */
function bvIdeal(p0, ang) { const H = bvHoop(), dx = H[0] - p0[0], dz = H[2] - p0[2], D = Math.hypot(dx, dz), dy = H[1] + 0.02 - p0[1], th = clamp(ang, 0.62, 1.2), c = Math.cos(th), den = 2 * c * c * (D * Math.tan(th) - dy);
  if (den <= 0.05) return null; const v = Math.sqrt(BVR.g * D * D / den) * (1 + 0.012 * D); return [dx / D * v * c, v * Math.sin(th), dz / D * v * c]; }

/* ---------- boucle VR ---------- */
function bvFrame(frame, s, t) {
  const st = E.st; if (!st || !bvSim(st)) { if (typeof VR !== 'undefined') { VR.noDot = 0; } return false; }
  if (!st.bv) bvInit(st);
  const V = st.bv, dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; VR.noDot = 1;
  const P = bvPlayer(st), human = P && !P.bot;
  const hands = {}; for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hd = src.handedness || 'right', m = pose.transform.matrix;
    hands[hd] = { src, m, p: [m[12], m[13], m[14]], grip: bt(1) || bt(0), B: hd === 'right' && bt(5) };
    const H = V.hist[hd]; H.push([t, [m[12], m[13], m[14]]]); while (H.length > 2 && t - H[0][0] > 140) H.shift(); }
  if (hands.right && hands.right.B && !V.btB) { DB.bvAssist = (DB.bvAssist ?? 1) ? 0 : 1; saveDB(); st.vmsg = 'Aide au tir : ' + (DB.bvAssist ? 'oui' : 'non'); } V.btB = hands.right && hands.right.B;
  if (st.phase !== 'play') return true;
  if (V.state === 'start') { V.wait -= dt; if (V.wait <= 0) { V.state = 'play'; bvNewBall(st); } return true; }
  if (V.state === 'next') { V.wait -= dt; if (V.wait <= 0) { V.cur++; V.spot = 0; V.ball = 0; V.t = BVR.T; if (V.cur >= V.order.length) return bvEnd(st), true; bvPlace(st); V.state = 'start'; V.wait = 1.2; } return true; }
  V.t -= dt; if (V.t <= 0) { V.state = 'next'; V.wait = 2; st.vmsg = '⏱️ Temps écoulé ! ' + pname(st, P.seat) + ' : ' + P.score + ' points'; return true; }
  const b = V.live;
  if (human && b) {
    /* attraper / tenir / lancer */
    const near = (h) => h && v3len(v3sub(h.p, b.p)) < 0.28;
    if (!V.hold && (b.onRack || !b.thrown || b.life > 0.3)) { for (const hd of ['right', 'left']) if (hands[hd] && hands[hd].grip && !V['g' + hd] && (b.onRack || near(hands[hd]))) { V.hold = hd; b.onRack = false; b.held = true; V.fly = 0; try { hands[hd].src.gamepad.hapticActuators[0].pulse(0.35, 30); } catch (e) {} } } /* le ballon prêt vient dans la main dès qu'on serre le grip (comme sur Wii/Switch) */
    if (V.hold) { const hs = ['left', 'right'].filter((hd) => hands[hd] && hands[hd].grip && (hd === V.hold || v3len(v3sub(hands[hd].p, b.p)) < 0.4)), ps = hs.map((hd) => bvPalm(hands[hd].m, hd));
      if (hs.length) { const c = ps.reduce((a, q) => v3add(a, q, 1 / ps.length), [0, 0, 0]), tgt = c; b.p = tgt; b.v = [0, 0, 0]; if (V.hold && hands[V.hold]) { const m = hands[V.hold].m, pm = V.prevM; if (pm) { /* le ballon tourne avec la main */ const Rn = new Float32Array([m[0], m[1], m[2], 0, m[4], m[5], m[6], 0, m[8], m[9], m[10], 0, 0, 0, 0, 1]), Rp = new Float32Array([pm[0], pm[4], pm[8], 0, pm[1], pm[5], pm[9], 0, pm[2], pm[6], pm[10], 0, 0, 0, 0, 1]); b.rot = M4.mul(M4.mul(Rn, Rp), b.rot || M4.id()); } V.prevM = m.slice ? m.slice() : Array.from(m); } }
      else { /* lâcher : on lance avec la vitesse de la main (le geste le plus vif des 140 dernières ms) */
        const H = V.hist[V.hold]; let best = [0, 0, 0]; for (let i = 2; i < H.length; i++) { const [t0, p0] = H[i - 2], [t1, p1] = H[i], v = v3k(v3sub(p1, p0), 1000 / Math.max(1, t1 - t0)); if (v3len(v) > v3len(best)) best = v; }
        V.prevM = null; if (v3len(best) < 1.6) { /* lâché sans lancer : il retourne sur le râtelier */ b.onRack = true; b.held = true; b.thrown = false; const R0 = V.rack; b.p = [R0.x, VR.fy + 0.95, R0.z]; b.v = [0, 0, 0]; V.hold = null; fx('tick'); }
        else {
        let v = v3k(best, 1.45); /* bras « sans poids » en VR : on compense comme Wii Sports */ const ang = Math.atan2(v[1], Math.hypot(v[0], v[2]));
        if ((DB.bvAssist ?? 1) && v3len(v) > 2) { const id = bvIdeal(b.p, ang > 0.3 ? ang : 0.95); if (id) { const err = v3len(v3sub(v, id)) / v3len(id), k = err < 0.4 ? 0.8 : err < 0.7 ? 0.55 : 0.3; v = v3add(v, v3sub(id, v), k); } }
        b.v = v; b.thrown = true; b.held = false; b.life = 0; const hz = v3k([v[0], 0, v[2]], 1 / (Math.hypot(v[0], v[2]) || 1)), lat = v3x([0, 1, 0], hz), side = v3dot(best, lat); b.w = v3add(v3k(v3x(hz, [0, 1, 0]), 12 + v3len(v) * 0.9), [0, 1, 0], clamp(side * 1.5, -8, 8)); /* effet rétro (coup de poignet) + un peu d'effet latéral selon le geste */
        V.hold = null; fx('swish'); } try { hands.right && hands.right.src.gamepad.hapticActuators[0].pulse(0.3, 25); } catch (e) {} } }
    for (const hd of ['left', 'right']) V['g' + hd] = hands[hd] && hands[hd].grip && !V.hold ? V['g' + hd] : hands[hd] && hands[hd].grip;
  } else if (!human && b) { /* le robot tire */
    V.bt = (V.bt || 0) + dt; const S = V.botPos, hp = [S.x - Math.sin(S.a) * 0.3, VR.fy + 2.05, S.z - Math.cos(S.a) * 0.3];
    if (b.onRack) { b.p = hp; b.v = [0, 0, 0]; if (V.bt > 0.9) { const lv = P.bot || 2, id = bvIdeal(hp, 0.95) || [0, 7, -5], er = [0, 0.07, 0.045, 0.025][lv]; b.v = v3add(id, [rnd(-1, 1) * er * 6, rnd(-1, 1) * er * 6, rnd(-1, 1) * er * 6], 1); b.onRack = false; b.thrown = true; b.held = false; b.life = 0; b.w = [-18, 0, 0]; V.bt = 0; fx('swish'); } }
  }
  /* vol du ballon */
  if (b && b.thrown && !b.held) { b.life += dt; const N = 8; for (let i = 0; i < N; i++) bvPhys(b, dt / N, (k, x) => { if (k === 'score') { const pts = b.money ? 2 : 1; P.score += pts; fx('goal'); st.vmsg = (b.money ? '💰 Ballon multicolore ! +2' : '🏀 Panier ! +1') + '  ·  ' + P.score + ' pts'; V.flash = 0.8; } if (k === 'rim') fx('bounce'); if (k === 'board') fx('thunk'); });
    b.rot = bvRotM(b.rot, b.w, dt);
    if (b.life > (b.scored ? 1.6 : 3.2) || (b.life > 1.2 && v3len(b.v) < 0.4)) { V.balls.push(b); if (V.balls.length > 30) V.balls.shift(); V.ball++; if (V.ball >= 5) { V.ball = 0; V.spot++; if (V.spot >= 5) { V.state = 'next'; V.wait = 2.2; st.vmsg = '🏁 ' + pname(st, P.seat) + ' : ' + P.score + ' points'; V.live = null; return true; } bvPlace(st); } bvNewBall(st); } }
  for (const o of V.balls) { if (v3len(o.v) < 0.01 && o.p[1] <= VR.fy + BVR.R + 0.003) continue; for (let i = 0; i < 4; i++) bvPhys(o, dt / 4, (k) => { if (k === 'rim') fx('bounce'); }); o.rot = bvRotM(o.rot || M4.id(), o.w, dt); } /* les ballons déjà tirés continuent : ils tombent, rebondissent, roulent, restent sur le terrain */
  V.flash = Math.max(0, (V.flash || 0) - dt);
  if (human && !st.vmsg.startsWith('🏀') && !st.vmsg.startsWith('💰') && !st.vmsg.startsWith('Aide')) st.vmsg = '⏱️ ' + Math.ceil(V.t) + ' s  ·  position ' + (V.spot + 1) + '/5  ·  ballon ' + (V.ball + 1) + '/5' + (V.ball === 4 ? ' (💰 ×2)' : '');
  return true;
}
function bvEnd(st) { const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat); st.bv.state = 'over'; win(st, ws, ws.length > 1 ? 'Égalité !' : pname(st, ws[0]) + ' gagne le concours avec ' + best + ' points !', 2.6, false); }

/* ---------- rendu ---------- */
function bvCourtTex() { return vrTexOnce('bvCourt', 1024, 1024, (c, w, h) => { c.fillStyle = '#3a3f47'; c.fillRect(0, 0, w, h); vrNoise(c, w, h, 30000, '0,0,0', 0.05, 0.18, 1, 3, 3); vrNoise(c, w, h, 20000, '255,255,255', 0.03, 0.1, 1, 2, 8);
  const S = w / 15, cx = w / 2, by = 1.2 * S; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.06 * S; /* raquette, lancer franc, ligne à 3 points */
  c.fillStyle = 'rgba(200,60,50,.55)'; c.fillRect(cx - 2.45 * S, by, 4.9 * S, 5.8 * S); c.strokeRect(cx - 2.45 * S, by, 4.9 * S, 5.8 * S); c.beginPath(); c.arc(cx, by + 5.8 * S, 1.8 * S, 0, Math.PI); c.stroke();
  c.beginPath(); c.arc(cx, by + 1.575 * S, 6.75 * S, 0.15, Math.PI - 0.15); c.stroke(); c.beginPath(); c.moveTo(cx - 6.6 * S, by); c.lineTo(cx - 6.6 * S, by + 2.5 * S); c.moveTo(cx + 6.6 * S, by); c.lineTo(cx + 6.6 * S, by + 2.5 * S); c.stroke();
  c.strokeRect(0.5 * S, by, w - 1 * S, h - by - 0.5 * S); c.beginPath(); c.arc(cx, h - 0.5 * S, 1.8 * S, Math.PI, TAU); c.stroke(); }); }
function bvFenceTex() { return vrTexOnce('bvFence', 64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(170,175,180,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64); c.stroke(); }, true); }
function bvDrawBall(X, b) { const { lit } = X, M = M4.mul(M4.tr(b.p[0], b.p[1], b.p[2]), b.rot || M4.id()), R = BVR.R;
  lit(X.M.sph, M4.mul(M, M4.sc(R, R, R)), b.money ? [0.95, 0.95, 0.97, 1] : [0.86, 0.4, 0.12, 1], 0, [0.15, 10]);
  const segs = 14, rings = b.money ? [[0, [0.85, 0.15, 0.2, 1]], [1, [0.15, 0.3, 0.85, 1]], [2, [0.85, 0.15, 0.2, 1]]] : [[0, [0.08, 0.06, 0.05, 1]], [1, [0.08, 0.06, 0.05, 1]], [2, [0.08, 0.06, 0.05, 1]]];
  for (const [k, col] of rings) for (let i = 0; i < segs; i++) { const a = (i / segs) * TAU, L = (TAU * R) / segs * 1.1, R2 = R * 1.003; const Mr = k === 0 ? M4.ry(0) : k === 1 ? M4.rz(Math.PI / 2) : M4.rx(Math.PI / 2);
    lit(X.M.box, M4.mul(M, M4.mul(Mr, M4.mul(M4.ry(a), M4.mul(M4.tr(R2, 0, 0), M4.sc(0.004, 0.006, L))))), col); } }
function bvWorld(X) {
  const st = E.st; if (!st || !st.bv) return; const V = st.bv, { lit, quad, shadow } = X, H = bvHoop(), fy = VR.fy, gl = VR.gl;
  /* terrain de rue : bitume peint, grillage, arbres autour */
  quad(bvCourtTex(), M4.mul(M4.tr(0, fy + 0.002, H[2] - 2.775 + 7.5), /* le cercle du dessin tombe pile sous l'arceau */ M4.mul(M4.rx(-Math.PI / 2), M4.sc(15, 15, 1))), 1, 1);
  lit(X.M.box, M4.mul(M4.tr(0, fy - 0.03, H[2] + 6.3), M4.sc(19, 0.06, 19)), [0.5, 0.5, 0.48, 1]);
  const fz0 = H[2] - 2.6, fz1 = H[2] + 15, fx = 9;
  for (const [x, z, w, ry] of [[0, fz0, fx * 2, 0], [-fx, (fz0 + fz1) / 2, fz1 - fz0, Math.PI / 2], [fx, (fz0 + fz1) / 2, fz1 - fz0, -Math.PI / 2]]) { quad(bvFenceTex(), M4.mul(M4.tr(x, fy + 1.6, z), M4.mul(M4.ry(ry), M4.sc(w, 3.2, 1))), 1, 0, [w / 0.12, 3.2 / 0.12]);
    for (let k = -w / 2; k <= w / 2; k += 3) { const pw = M4.mul(M4.tr(x, fy, z), M4.mul(M4.ry(ry), M4.tr(k, 0, 0))); lit(X.M.cyl, M4.mul(pw, M4.sc(0.035, 3.3, 0.035)), [0.55, 0.57, 0.6, 1], 0, [0.6, 60]); } }
  const cone = arvCone(gl); let sd = 77; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) { const side = i % 3, x = side === 0 ? (r() - 0.5) * 30 : (side === 1 ? -1 : 1) * (11 + r() * 5), z = side === 0 ? fz0 - 3 - r() * 5 : H[2] + r() * 18, sc = 0.9 + r() * 0.6;
    lit(X.M.cyl, M4.mul(M4.tr(x, fy, z), M4.sc(0.2 * sc, 2.6 * sc, 0.2 * sc)), [0.4, 0.26, 0.14, 1]); for (let k = 0; k < 4; k++) lit(X.M.sph, M4.mul(M4.tr(x + (r() - 0.5) * 1.2, fy + (2.6 + r() * 1) * sc, z + (r() - 0.5) * 1.2), M4.sc(1.3 * sc, 1.1 * sc, 1.3 * sc)), [0.2, 0.46 + r() * 0.12, 0.22, 1], 0, [0.05, 6]); }
  /* panier : poteau, bras, planche transparente avec son carré, arceau orange, filet */
  const pz = H[2] - BVR.RR - BVR.BB - 0.9, zb = H[2] - BVR.RR - BVR.BB, steel = [0.2, 0.32, 0.55, 1];
  lit(X.M.cyl, M4.mul(M4.tr(0, fy, pz), M4.sc(0.08, 3.6, 0.08)), steel, 0, [0.5, 40]); lit(X.M.box, M4.mul(M4.tr(0, fy + 3.2, (pz + zb) / 2), M4.sc(0.1, 0.1, zb - pz)), steel, 0, [0.5, 40]);
  lit(X.M.box, M4.mul(M4.tr(0, fy + 0.25, pz), M4.sc(0.7, 0.5, 0.7)), [0.25, 0.27, 0.3, 1]);
  lit(X.M.box, M4.mul(M4.tr(0, H[1] + 0.385, zb - 0.02), M4.sc(1.83, 1.07, 0.03)), [0.9, 0.93, 0.96, 0.55], 0, [0.9, 90]);
  for (const [x, y, w, hh] of [[0, H[1] + 0.92, 1.83, 0.05], [0, H[1] - 0.15, 1.83, 0.05], [-0.9, H[1] + 0.385, 0.05, 1.07], [0.9, H[1] + 0.385, 0.05, 1.07], [0, H[1] + 0.45, 0.59, 0.05], [0, H[1] + 0.0, 0.59, 0.05], [-0.295, H[1] + 0.225, 0.05, 0.45], [0.295, H[1] + 0.225, 0.05, 0.45]]) lit(X.M.box, M4.mul(M4.tr(x, y, zb - 0.002), M4.sc(w, hh, 0.012)), x || y > H[1] + 0.5 || y < H[1] - 0.1 ? [0.1, 0.1, 0.12, 1] : [0.9, 0.2, 0.15, 1]);
  const n = 32; for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU, x0 = Math.cos(a0) * BVR.RR, z0 = Math.sin(a0) * BVR.RR, x1 = Math.cos(a1) * BVR.RR, z1 = Math.sin(a1) * BVR.RR, L = Math.hypot(x1 - x0, z1 - z0);
    lit(X.M.box, M4.mul(M4.tr(H[0] + (x0 + x1) / 2, H[1], H[2] + (z0 + z1) / 2), M4.mul(M4.ry(-Math.atan2(z1 - z0, x1 - x0)), M4.sc(L * 1.15, 0.018, 0.018))), [0.95, 0.35, 0.08, 1], 0, [0.6, 60]); }
  lit(X.M.box, M4.mul(M4.tr(H[0], H[1], zb + 0.07), M4.sc(0.12, 0.03, 0.14)), [0.95, 0.35, 0.08, 1]);
  const sway = V.flash || 0; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, top = [H[0] + Math.cos(a) * BVR.RR, H[1], H[2] + Math.sin(a) * BVR.RR], bot = [H[0] + Math.cos(a + 0.5) * BVR.RR * 0.55, H[1] - 0.42 + sway * 0.08, H[2] + Math.sin(a + 0.5) * BVR.RR * 0.55], d = v3sub(bot, top), L = v3len(d), mid = v3add(top, d, 0.5);
    lit(X.M.box, M4.mul(M4.tr(mid[0], mid[1], mid[2]), M4.mul(M4.ry(Math.atan2(d[0], d[2])), M4.mul(M4.rx(-Math.acos(clamp(-d[1] / L, -1, 1))), M4.sc(0.005, L, 0.005)))), [0.96, 0.96, 0.96, 1]); }
  for (let k = 1; k <= 2; k++) { const rr = BVR.RR * (1 - k * 0.15), y = H[1] - k * 0.14; for (let i = 0; i < 16; i++) { const a0 = (i / 16) * TAU, a1 = ((i + 1) / 16) * TAU, x0 = Math.cos(a0) * rr, z0 = Math.sin(a0) * rr, x1 = Math.cos(a1) * rr, z1 = Math.sin(a1) * rr; lit(X.M.box, M4.mul(M4.tr(H[0] + (x0 + x1) / 2, y, H[2] + (z0 + z1) / 2), M4.mul(M4.ry(-Math.atan2(z1 - z0, x1 - x0)), M4.sc(Math.hypot(x1 - x0, z1 - z0), 0.004, 0.004))), [0.96, 0.96, 0.96, 1]); } }
  /* repères des 5 positions, porte-ballons */
  for (let i = 0; i < 5; i++) { const S = bvSpot(i, V.lvl); lit(X.M.cyl, M4.mul(M4.tr(S.x, fy + 0.003, S.z), M4.sc(0.22, 0.004, 0.22)), i === V.spot ? [1, 0.8, 0.2, 1] : [0.85, 0.85, 0.9, 1]); }
  if (V.rack) { const R = V.rack; lit(X.M.box, M4.mul(M4.tr(R.x, fy + 0.42, R.z), M4.mul(M4.ry(-R.a), M4.sc(0.55, 0.84, 0.35))), [0.2, 0.22, 0.26, 1], 0, [0.5, 40]);
    for (let k = V.ball + 1; k < 5; k++) bvDrawBall(X, { p: [R.x + Math.cos(R.a) * (k - 2.5) * 0.0 + (k - 3) * 0.2 * Math.cos(R.a), fy + 0.96, R.z - (k - 3) * 0.2 * Math.sin(R.a)], money: k === 4 }); }
  for (const b of V.balls) bvDrawBall(X, b); if (V.live) bvDrawBall(X, V.live);
  if (V.live) shadow(V.live.p[0], fy + 0.004, V.live.p[2], 0.13, 0.13, 0.4);
  /* le robot en personne quand c'est son tour */
  const P = bvPlayer(st); if (P && P.bot && V.botPos) { const S = V.botPos; vrOpponent(X, P.seat, S.x, fy, S.z, S.a + Math.PI, { arms: 'forward', armL: -0.6 * clamp((V.bt || 0) / 0.9, 0, 1), armR: -0.6 * clamp((V.bt || 0) / 0.9, 0, 1) }); }
}

/* ---------- branchement ---------- */
(function () {
  const G = GMAP.basket; if (!G) return; const bu = G.update;
  G.update = function (st, ...a) { if (bvSim(st)) return; if (st.bv) st.bv = null; return bu.call(this, st, ...a); };
  G.vr3d = { outdoor: true, noGrass: false, noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: bvFrame, world: bvWorld,
    shadowBox: () => [0, VR.fy, BVR.HZ + 3, 7], scoreM: () => M4.mul(M4.tr(2.6, VR.fy + 3.6, BVR.HZ - 0.6), M4.sc(2.2, 0.55, 1)),
    help: (st) => (st && bvSim(st) ? ['🏀 Attrape un ballon au grip (une ou deux mains), lance d’un vrai geste et lâche', '⏱️ 60 s : 5 positions, 5 ballons chacune (le multicolore vaut 2 points)', '🎯 B : aide au tir ' + ((DB.bvAssist ?? 1) ? '(oui)' : '(non)')] : null) };
})();
