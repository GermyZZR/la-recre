'use strict';
/* =====================================================================
   RENDU DU MOTEUR DE BASTON (réutilisable)
   Squelette animé (poses mélangées en douceur), rubans, traînées de coups,
   images fantômes, particules et effets, caméra dynamique, HUD, commandes
   tactiles, intro de manche, choix des équipes.
   Le décor (fond en parallaxe, sol, passerelles) est fourni par le jeu : g.decor(c, st, T, cam, layer).
   ===================================================================== */
const BMC = { a: {}, fx: [], last: 0, sid: null, lt: 0, cam: { x: 800, y: 450, z: 1 }, koT: 0, flash: 0, hpg: {} };
/* ---------- poses : angles depuis la verticale (vers le bas), + = vers l'avant ---------- */
const BM_P0 = { lean: 0.12, hd: -0.05, fa1: 1.05, fa2: 1.45, ba1: 0.55, ba2: 1.75, fl1: 0.38, fl2: 0.45, bl1: -0.32, bl2: 0.28, rot: 0, sx: 1 };
const BM_CROUCH = { lean: 0.38, hd: 0.1, fl1: 1.35, fl2: 2.35, bl1: 0.1, bl2: 2.0, fa1: 1.25, fa2: 1.3, ba1: 0.85, ba2: 1.6 };
const BM_TUCK = { fl1: 1.0, fl2: 1.6, bl1: 0.3, bl2: 1.3 };
/* [préparation, frappe] pour chaque coup */
const BM_POSE = {
  jab: [{ fa1: 0.9, fa2: 1.9, lean: 0.1 }, { fa1: 1.62, fa2: 0.05, lean: 0.28, ba1: 0.6, ba2: 1.8, fl1: 0.6, fl2: 0.3, hd: 0.1 }],
  cross: [{ ba1: 0.4, ba2: 2.0, lean: 0.05 }, { ba1: 1.62, ba2: 0.05, lean: 0.42, fa1: 0.4, fa2: 1.9, bl1: -0.62, bl2: 0.1, fl1: 0.62, fl2: 0.6 }],
  upper: [{ lean: 0.42, ba1: 0.2, ba2: 2.2, fl1: 0.95, fl2: 1.4, bl1: -0.1, bl2: 0.9 }, { ba1: 2.95, ba2: 0.25, lean: -0.25, fl1: 0.25, fl2: 0.1, bl1: -0.15, bl2: 0.1, hd: -0.3 }],
  k1: [{ fl1: 1.4, fl2: 2.0, lean: -0.1 }, { fl1: 1.57, fl2: 0, lean: -0.32, bl1: -0.1, bl2: 0.15, fa1: 0.9, fa2: 1.6, ba1: -0.6, ba2: 1.0 }],
  k2: [{ bl1: 1.3, bl2: 2.0, lean: 0 }, { bl1: 1.62, bl2: 0, lean: -0.36, fl1: -0.1, fl2: 0.15, fa1: -0.5, fa2: 1.0, ba1: 1.0, ba2: 1.4 }],
  round: [{ sx: -1, lean: 0.3, bl1: 0.8, bl2: 1.6, fa1: 0.4, ba1: 1.2 }, { sx: 1, bl1: 2.15, bl2: 0.05, lean: -0.62, fl1: -0.05, fl2: 0.1, fa1: -0.4, fa2: 0.5, ba1: 1.9, ba2: 0.4 }],
  knee: [{ lean: 0.3, fa1: 1.45, fa2: 0.9, ba1: 1.35, ba2: 1.0 }, { fl1: 1.95, fl2: 2.6, lean: 0.12, fa1: 1.2, fa2: 1.6, ba1: 1.1, ba2: 1.8, bl1: -0.2, bl2: 0.1 }],
  palm: [{ fa1: 0.3, fa2: 2.4, ba1: 0.2, ba2: 2.4, lean: -0.12 }, { fa1: 1.55, fa2: 0.1, ba1: 1.45, ba2: 0.2, lean: 0.46, fl1: 0.82, fl2: 0.5, bl1: -0.72, bl2: 0.05 }],
  lowp: [Object.assign({}, BM_CROUCH, { fa1: 0.9, fa2: 1.9 }), Object.assign({}, BM_CROUCH, { fa1: 1.5, fa2: 0.05, lean: 0.55 })],
  sweep: [Object.assign({}, BM_CROUCH), { fl1: 1.52, fl2: 0, bl1: 0.35, bl2: 2.55, lean: 0.62, ba1: 0.85, ba2: 0.2, fa1: 1.6, fa2: 1.2, hd: 0.2 }],
  dashp: [{ lean: 0.3, fa1: 0.7, fa2: 2.0 }, { lean: 0.58, fa1: 1.6, fa2: 0, bl1: -0.95, bl2: 0.1, fl1: 0.95, fl2: 1.0, ba1: 0.2, ba2: 1.9 }],
  flyk: [Object.assign({}, BM_TUCK), { fl1: 1.62, fl2: 0, bl1: -0.2, bl2: 1.9, lean: -0.36, fa1: 0.5, fa2: 1.5, ba1: 2.2, ba2: 0.5 }],
  apunch: [Object.assign({ fa1: 0.8, fa2: 2.0 }, BM_TUCK), Object.assign({ fa1: 1.25, fa2: 0.05, lean: 0.25 }, BM_TUCK)],
  aupper: [Object.assign({ fa1: 0.6, fa2: 2.2 }, BM_TUCK), { fa1: 3.0, fa2: 0.1, lean: -0.12, fl1: 0.8, fl2: 1.4, bl1: -0.1, bl2: 0.5, hd: -0.35 }],
  slam: [{ fa1: 2.85, fa2: 0.4, ba1: 2.75, ba2: 0.4, lean: -0.22, fl1: 0.9, fl2: 1.5, bl1: 0.3, bl2: 1.2 }, { fa1: 0.7, fa2: 0.1, ba1: 0.6, ba2: 0.1, lean: 0.42, fl1: 0.7, fl2: 1.2, bl1: 0.2, bl2: 1.0 }],
  akick: [Object.assign({}, BM_TUCK), { fl1: 1.62, fl2: 0, bl1: -0.2, bl2: 1.9, lean: -0.36, fa1: 0.5, fa2: 1.5, ba1: 2.2, ba2: 0.5 }],
  dive: [Object.assign({}, BM_TUCK, { rot: 0.3 }), { rot: 0.58, fl1: 0.95, fl2: 0, bl1: -0.3, bl2: 1.7, lean: 0.1, fa1: -0.8, fa2: 0.6, ba1: -0.6, ba2: 0.6 }],
  w_baton: [{ fa1: 2.65, fa2: 0.3, lean: -0.12 }, { fa1: 0.85, fa2: 0.1, lean: 0.36, fl1: 0.62, bl1: -0.5 }],
  w_katana: [{ fa1: 2.75, fa2: 0.4, lean: -0.14, ba1: 0.2 }, { fa1: 0.8, fa2: 0.05, lean: 0.4, fl1: 0.65, bl1: -0.55 }],
  w_hammer: [{ fa1: 3.05, fa2: 0.2, ba1: 2.95, ba2: 0.2, lean: -0.32 }, { fa1: 0.7, fa2: 0, ba1: 0.65, ba2: 0, lean: 0.58, fl1: 0.82, fl2: 0.9 }],
  w_shur: [{ fa1: -1.2, fa2: 0.8, lean: -0.15 }, { fa1: 1.9, fa2: 0.1, lean: 0.3 }],
  w_bomb: [{ fa1: -1.3, fa2: 0.9, lean: -0.2 }, { fa1: 2.1, fa2: 0.2, lean: 0.25 }],
};
function bmPose(g, f, T, A) {
  const P = Object.assign({}, BM_P0), s = f.s, ov = (o) => Object.assign(P, o), POSE = g.POSE || BM_POSE;
  if (f.w && f.w !== 'shur' && f.w !== 'bomb') ov({ fa1: 0.75, fa2: 1.15 });
  if (f.look === 'sumo' && (s === 'idle' || s === 'walk' || s === 'run' || s === 'block')) ov({ lean: 0.38, fl1: 0.85, fl2: 1.15, bl1: -0.72, bl2: 1.05, fa1: 1.15, fa2: 0.9, ba1: 0.95, ba2: 1.0, hd: 0.15 }); /* garde basse, jambes écartées */
  if (f.tool === 'crosse') ov({ fa1: 0.5, fa2: 0.25, ba1: 0.85, ba2: 0.45, lean: 0.32 }); /* palette au ras de la glace */
  if (s === 'idle' || s === 'dizzy' || s === 'getup' && 0) { const b = Math.sin(T * 5 + f.id) * 0.06; P.fl2 += b; P.bl2 += b; P.fa2 += b * 0.6; P.lean += b * 0.3; }
  if (s === 'walk' || s === 'run') {
    const run = s === 'run', ph = A.ph, s1 = Math.sin(ph), c1 = Math.cos(ph), amp = run ? 0.95 : 0.55, kb = run ? 1.7 : 0.95;
    ov({ fl1: 0.12 + amp * s1, bl1: 0.12 - amp * s1, fl2: 0.22 + kb * Math.max(0, c1), bl2: 0.22 + kb * Math.max(0, -c1) });
    if (run && f.tool !== 'crosse') ov({ lean: 0.42, fa1: 0.45 - 0.95 * s1, fa2: 1.5, ba1: 0.45 + 0.95 * s1, ba2: 1.5, hd: 0.1 }); else if (run) ov({ lean: 0.45 });
    else if (!f.w && f.tool !== 'crosse') ov({ lean: 0.16, fa1: 1.0 + 0.12 * s1, fa2: 1.4, ba1: 0.55 - 0.12 * s1, ba2: 1.7 });
  } else if (s === 'crouch' || s === 'getup') ov(BM_CROUCH);
  else if (s === 'jump') { ov({ lean: 0.05, fl1: 1.15, fl2: 1.8, bl1: 0.25, bl2: 1.4, fa1: 1.75, fa2: 0.8, ba1: -0.5, ba2: 0.7 }); if (f.jumps === 2 && f.j2 < 0.38) { P.rot = TAU * Math.min(1, f.j2 / 0.36); P.raw = 1; ov(BM_TUCK); } }
  else if (s === 'fall') ov({ lean: 0, fl1: 0.55, fl2: 0.5, bl1: -0.25, bl2: 0.7, fa1: 2.0, fa2: 0.5, ba1: -1.1, ba2: 0.4 });
  else if (s === 'block') ov({ lean: -0.06, fa1: 1.45, fa2: 2.35, ba1: 1.25, ba2: 2.45, fl1: 0.5, fl2: 0.8, bl1: -0.38, bl2: 0.55, hd: 0.15 });
  else if (s === 'hurt') ov({ lean: -0.52, hd: -0.45, fa1: -0.5, fa2: 0.6, ba1: -0.95, ba2: 0.4, fl1: 0.35, fl2: 0.6, bl1: -0.45, bl2: 0.25 });
  else if (s === 'dizzy') ov({ lean: Math.sin(T * 6) * 0.25, hd: Math.sin(T * 7) * 0.3, fa1: 0.25, fa2: 0.3, ba1: -0.15, ba2: 0.3 });
  else if (s === 'air' || s === 'ko') { ov({ rot: f.rot, raw: 1, lean: -0.2, fa1: 2.5 + Math.sin(T * 20) * 0.4, fa2: 0.5, ba1: -2.0, ba2: 0.5, fl1: 0.9, fl2: 0.6, bl1: -0.7, bl2: 0.9 }); if (s === 'ko') ov({ fa1: 2.8, ba1: -2.6, fl1: 1.1, bl1: -1.0 }); }
  else if (s === 'down') ov({ rot: -1.5, lean: 0, fa1: 2.6, fa2: 0.3, ba1: 2.2, ba2: 0.6, fl1: 0.3, fl2: 0.5, bl1: 0.1, bl2: 0.9, hd: 0.2, snapAll: 1 });
  else if (s === 'atk' && f.atk) {
    const At = g.ATK[f.atk.n], PS = POSE[f.atk.n] || POSE.jab, t = f.atk.t;
    if (At.air && !At.dive) ov(BM_TUCK);
    if (At.crouch) ov(BM_CROUCH);
    if (t < At.s) ov(PS[0]); else if (At.dive || t < At.s + At.a + At.r * 0.55) ov(PS[1]); else if (At.crouch) ov(BM_CROUCH);
  }
  return P;
}
/* ---------- squelette (cinématique directe) ---------- */
function bmSkel(f, P) {
  const z = f.sz || 1, Lt = 40 * z, Ls = 40 * z, Lu = 31 * z, Lf = 30 * z, Lto = 52 * z, v = (a) => [Math.sin(a), Math.cos(a)];
  const pts = {}; const add = (k, b, a, l) => { const d = v(a); pts[k] = [b[0] + d[0] * l, b[1] + d[1] * l]; return pts[k]; };
  const hip = [0, 0], td = [Math.sin(P.lean), -Math.cos(P.lean)];
  pts.hip = hip; pts.neck = [td[0] * Lto, td[1] * Lto]; const sh = [td[0] * (Lto - 6 * z), td[1] * (Lto - 6 * z)];
  const ha = P.lean + P.hd; pts.head = [pts.neck[0] + Math.sin(ha) * 22 * z, pts.neck[1] - Math.cos(ha) * 22 * z];
  add('elF', sh, P.fa1, Lu); add('haF', pts.elF, P.fa1 + P.fa2, Lf);
  add('elB', sh, P.ba1, Lu); add('haB', pts.elB, P.ba1 + P.ba2, Lf);
  add('knF', hip, P.fl1, Lt); add('ftF', pts.knF, P.fl1 - P.fl2, Ls);
  add('knB', hip, P.bl1, Lt); add('ftB', pts.knB, P.bl1 - P.bl2, Ls);
  pts.sh = sh;
  /* rotation globale autour du bassin, symétrie (sens et vrille) */
  const cr = Math.cos(P.rot || 0), sr = Math.sin(P.rot || 0), mx = f.face * (P.sx === undefined ? 1 : P.sx);
  for (const k in pts) { const [x, y] = pts[k]; const rx = x * cr - y * sr, ry = x * sr + y * cr; pts[k] = [rx * mx, ry]; }
  /* posé au sol : le point le plus bas touche le sol */
  const grounded = f.gnd && f.s !== 'air' && f.s !== 'ko';
  let oy;
  if (grounded) { let m = Math.max(pts.ftF[1], pts.ftB[1]); if (P.snapAll) for (const k in pts) m = Math.max(m, pts[k][1] + (k === 'head' ? 20 * z : 6 * z)); oy = f.y - m - 4 * z; }
  else oy = f.y - 82 * z;
  for (const k in pts) pts[k] = [f.x + pts[k][0], oy + pts[k][1]];
  pts.ha = (ha + (P.rot || 0)) * mx;
  return pts;
}
/* ---------- couleurs ---------- */
const BM_INK = '#170c22';
function bmLimb(c, a, b, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
function bmLimb2(c, a, b, d, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.stroke(); }
/* arme tenue : dessinée le long de l'avant-bras ; renvoie la pointe */
function bmWeapon(c, k, hand, ang, z, T, face) {
  const dx = Math.cos(ang), dy = Math.sin(ang), P = (l, o) => [hand[0] + dx * l - dy * (o || 0), hand[1] + dy * l + dx * (o || 0)];
  c.save(); c.lineCap = 'round';
  if (k === 'baton') { const a = P(-62 * z), b = P(92 * z); bmLimb(c, a, b, 13 * z, BM_INK); bmLimb(c, a, b, 8 * z, '#a8692e'); bmLimb(c, P(-58 * z, -1.5 * z), P(88 * z, -1.5 * z), 2.5 * z, 'rgba(255,220,160,.7)'); for (const l of [-50, 80]) bmLimb(c, P((l - 6) * z), P((l + 6) * z), 10 * z, '#5a2a10'); c.restore(); return b; }
  if (k === 'katana') {
    bmLimb(c, P(-20 * z), P(10 * z), 11 * z, BM_INK); bmLimb(c, P(-18 * z), P(8 * z), 7 * z, '#2a1a3a'); for (let l = -15; l < 8; l += 6) bmLimb(c, P(l * z, -3 * z), P((l + 3) * z, 3 * z), 1.5 * z, '#c9a227');
    c.fillStyle = '#c9a227'; c.beginPath(); c.ellipse(P(12 * z)[0], P(12 * z)[1], 4 * z, 10 * z, ang, 0, TAU); c.fill();
    const b0 = P(14 * z), b1 = P(118 * z, -8 * z * face), cp = P(70 * z, -2 * z * face);
    c.strokeStyle = BM_INK; c.lineWidth = 9 * z; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(cp[0], cp[1], b1[0], b1[1]); c.stroke();
    const gr = c.createLinearGradient(b0[0], b0[1], b1[0], b1[1]); gr.addColorStop(0, '#9aa6b8'); gr.addColorStop(0.5, '#f4f8ff'); gr.addColorStop(1, '#c8d2e2'); c.strokeStyle = gr; c.lineWidth = 5.5 * z; c.stroke(); c.restore(); return b1;
  }
  if (k === 'hammer') {
    const a = P(-16 * z), b = P(92 * z); bmLimb(c, a, b, 12 * z, BM_INK); bmLimb(c, a, b, 7 * z, '#8a5a2a');
    c.translate(b[0], b[1]); c.rotate(ang); c.fillStyle = BM_INK; rr(c, -18 * z, -34 * z, 36 * z, 68 * z, 8 * z); c.fill(); const gr = c.createLinearGradient(-16 * z, 0, 16 * z, 0); gr.addColorStop(0, '#5a6070'); gr.addColorStop(0.45, '#c8d0dc'); gr.addColorStop(1, '#4a5060'); c.fillStyle = gr; rr(c, -14 * z, -30 * z, 28 * z, 60 * z, 6 * z); c.fill(); c.restore(); return b;
  }
  if (k === 'crosse') { const a = P(-30 * z), b = P(96 * z); bmLimb(c, a, b, 11 * z, BM_INK); bmLimb(c, a, b, 6.5 * z, '#d8a868'); const e = P(118 * z, 14 * z * face); bmLimb(c, b, e, 14 * z, BM_INK); bmLimb(c, b, e, 9 * z, '#2a2a2a'); c.restore(); return e; }
  if (k === 'raquette') { const a = P(-6 * z), b = P(26 * z); bmLimb(c, a, b, 11 * z, BM_INK); bmLimb(c, a, b, 7 * z, '#c8955a'); const m = P(56 * z); c.translate(m[0], m[1]); c.rotate(ang); c.fillStyle = BM_INK; c.beginPath(); c.ellipse(0, 0, 36 * z, 30 * z, 0, 0, TAU); c.fill(); c.fillStyle = '#e8323c'; c.beginPath(); c.ellipse(0, 0, 32 * z, 26 * z, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-8 * z, -8 * z, 12 * z, 8 * z, 0, 0, TAU); c.fill(); c.restore(); return m; }
  if (k === 'shur') { c.translate(hand[0], hand[1]); c.rotate(T * 8); bmStar(c, 15 * z); c.restore(); return hand; }
  if (k === 'bomb') { c.translate(hand[0], hand[1] - 6 * z); bmBomb(c, 15 * z, T); c.restore(); return hand; }
  c.restore(); return hand;
}
function bmStar(c, r) { c.fillStyle = BM_INK; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr2 = i % 2 ? r * 0.42 : r * 1.12; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.closePath(); c.fill(); c.fillStyle = '#d8dee8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr2 = i % 2 ? r * 0.3 : r; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.closePath(); c.fill(); c.fillStyle = BM_INK; c.beginPath(); c.arc(0, 0, r * 0.18, 0, TAU); c.fill(); }
function bmBomb(c, r, T) { c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-r * 0.35, -r * 0.35, r * 0.3, 0, TAU); c.fill(); c.strokeStyle = '#8a6a3a'; c.lineWidth = r * 0.22; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.5, -r * 1.5, r * 0.6, -r * 1.7); c.stroke(); const fl = 0.6 + 0.4 * Math.sin(T * 40); c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(r * 0.62, -r * 1.75, r * 0.32 * fl, 0, TAU); c.fill(); c.fillStyle = '#ff6a1a'; c.beginPath(); c.arc(r * 0.62, -r * 1.75, r * 0.18 * fl, 0, TAU); c.fill(); }
/* ---------- un combattant ---------- */
function bmFighter(c, g, st, f, A, T, dt) {
  const z = f.sz || 1, k = f.s === 'atk' ? 44 : f.s === 'air' || f.s === 'ko' ? 16 : f.s === 'down' ? 12 : 22, tp = bmPose(g, f, T, A), a = 1 - Math.exp(-dt * k);
  if (!A.p || A.snap) { A.p = Object.assign({}, tp); A.snap = 0; } else for (const key in tp) { if (key === 'rot' && tp.raw) A.p.rot = tp.rot; else if (typeof tp[key] === 'number') A.p[key] = A.p[key] === undefined ? tp[key] : A.p[key] + (tp[key] - A.p[key]) * a; }
  if (!tp.raw && Math.abs(A.p.rot) > Math.PI) A.p.rot = Math.atan2(Math.sin(A.p.rot), Math.cos(A.p.rot));
  A.p.snapAll = tp.snapAll; A.p.raw = tp.raw;
  const S = bmSkel(f, A.p); A.S = S;
  const blink = f.inv > 0 && f.s !== 'ko' && Math.floor(T * 14) % 2 === 0;
  /* ombre au sol */
  const gy = bmFloorY(g, st, f), hgt = Math.max(0, gy - f.y), sc = Math.max(0.3, 1 - hgt / 500);
  if (f.s !== 'ko' || f.y < gy + 5) { c.fillStyle = `rgba(0,0,0,${0.32 * sc})`; c.beginPath(); c.ellipse(f.x, gy + 3, 46 * z * sc, 10 * z * sc, 0, 0, TAU); c.fill(); }
  if (st.tm === 'team' && !f.out) { c.strokeStyle = g.TEAM[f.team % 2].c; c.globalAlpha = 0.8 * sc; c.lineWidth = 4; c.beginPath(); c.ellipse(f.x, gy + 3, 40 * z, 9 * z, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  /* images fantômes (vitesse, coups élancés) */
  for (const gh of A.gh) { c.globalAlpha = Math.max(0, 0.22 - gh.t * 1.1); bmStick(c, gh.S, f.c, f.c, z, 0); }
  c.globalAlpha = blink ? 0.35 : 1;
  /* auras */
  if (f.bf.i > 0) { const hue = (T * 360) % 360; c.save(); c.shadowColor = `hsl(${hue},100%,60%)`; c.shadowBlur = 34; bmStick(c, S, `hsl(${hue},100%,70%)`, `hsl(${hue},100%,70%)`, z, 1, 10); c.restore(); }
  if (f.bf.p > 0) { c.save(); c.shadowColor = '#ff3b1a'; c.shadowBlur = 26; bmStick(c, S, 'rgba(255,80,30,.8)', 'rgba(255,80,30,.8)', z, 1, 8); c.restore(); }
  /* ruban du bandeau (derrière) */
  bmRibbon(c, A, f, z);
  const fl = A.fl > 0, col = fl ? '#ffffff' : f.c, dk = fl ? '#ffe0e0' : f.d;
  bmStick(c, S, col, dk, z, 0, 0, f, T);
  c.globalAlpha = 1;
}
/* corps en bâtons : contour encre puis couleur, membres arrière plus sombres */
function bmStick(c, S, col, dk, z, flat, extra, f, T) {
  c.lineCap = 'round'; c.lineJoin = 'round'; const W = 13 * z + (extra || 0), O = 6 * z;
  if (flat) { bmLimb2(c, S.sh, S.elB, S.haB, W, col); bmLimb2(c, S.hip, S.knB, S.ftB, W, col); bmLimb(c, S.hip, S.neck, W + 3 * z, col); bmLimb2(c, S.hip, S.knF, S.ftF, W, col); bmLimb2(c, S.sh, S.elF, S.haF, W, col); c.fillStyle = col; c.beginPath(); c.arc(S.head[0], S.head[1], 23 * z + (extra || 0) / 2, 0, TAU); c.fill(); return; }
  /* arrière */
  bmLimb2(c, S.sh, S.elB, S.haB, W + O, BM_INK); bmLimb2(c, S.sh, S.elB, S.haB, W, dk);
  bmLimb2(c, S.hip, S.knB, S.ftB, W + O, BM_INK); bmLimb2(c, S.hip, S.knB, S.ftB, W, dk);
  bmFoot(c, S.knB, S.ftB, z, dk);
  /* tronc */
  bmLimb(c, S.hip, S.neck, W + 3 * z + O, BM_INK); bmLimb(c, S.hip, S.neck, W + 3 * z, col);
  /* ceinture */
  const bx = S.hip[0] + (S.neck[0] - S.hip[0]) * 0.12, by = S.hip[1] + (S.neck[1] - S.hip[1]) * 0.12; c.fillStyle = BM_INK; c.beginPath(); c.arc(bx, by, 9 * z, 0, TAU); c.fill();
  if (f && f.look === 'sumo') { /* ventre et mawashi */
    const mx = (S.hip[0] + S.neck[0]) / 2, my = (S.hip[1] + S.neck[1]) / 2, a = Math.atan2(S.neck[1] - S.hip[1], S.neck[0] - S.hip[0]) + Math.PI / 2;
    c.save(); c.translate(mx + f.face * 6 * z, my); c.rotate(a); c.fillStyle = BM_INK; c.beginPath(); c.ellipse(0, 0, 33 * z, 30 * z, 0, 0, TAU); c.fill(); c.fillStyle = shade(col, 0.3); c.beginPath(); c.ellipse(0, 0, 29 * z, 26 * z, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-8 * z, -8 * z, 12 * z, 9 * z, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(S.hip[0], S.hip[1] - 6 * z); c.rotate(a); c.fillStyle = BM_INK; rr(c, -30 * z, -13 * z, 60 * z, 26 * z, 8 * z); c.fill(); c.fillStyle = dk; rr(c, -27 * z, -10 * z, 54 * z, 20 * z, 6 * z); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-27 * z, -10 * z, 54 * z, 4 * z); c.restore();
  }
  /* avant */
  bmLimb2(c, S.hip, S.knF, S.ftF, W + O, BM_INK); bmLimb2(c, S.hip, S.knF, S.ftF, W, col);
  bmFoot(c, S.knF, S.ftF, z, col);
  /* reflet de volume */
  c.globalAlpha *= 0.35; bmLimb(c, [S.hip[0] - 2 * z, S.hip[1] - 2 * z], [S.neck[0] - 2 * z, S.neck[1] - 2 * z], 3.5 * z, '#ffffff'); bmLimb2(c, [S.hip[0] - 2 * z, S.hip[1]], [S.knF[0] - 2 * z, S.knF[1]], [S.ftF[0] - 2 * z, S.ftF[1]], 3 * z, '#ffffff'); c.globalAlpha /= 0.35;
  /* tête */
  const [hx, hy] = S.head; c.fillStyle = BM_INK; c.beginPath(); c.arc(hx, hy, 26 * z, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(hx, hy, 23 * z, 0, TAU); c.fill();
  if (f) emoji(c, f.emo, hx, hy + 1 * z, 38 * z, clamp(S.ha * 0.6, -0.9, 0.9));
  if (f && f.look === 'sumo') { const k = [hx - Math.sin(S.ha) * 0 - f.face * 4 * z, hy - 27 * z]; c.fillStyle = BM_INK; c.beginPath(); c.ellipse(k[0], k[1], 11 * z, 8 * z, 0, 0, TAU); c.fill(); c.fillStyle = '#2a2030'; c.beginPath(); c.ellipse(k[0], k[1] - 1, 8 * z, 5.5 * z, 0, 0, TAU); c.fill(); }
  /* bandeau */
  if (f && f.look !== 'sumo') { c.save(); c.translate(hx, hy); c.rotate(S.ha); c.beginPath(); c.arc(0, 0, 24 * z, 0, TAU); c.clip(); c.fillStyle = BM_INK; c.fillRect(-26 * z, -17 * z, 52 * z, 11 * z); c.fillStyle = f.c; c.fillRect(-26 * z, -15.5 * z, 52 * z, 8 * z); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-26 * z, -15.5 * z, 52 * z, 2.5 * z); c.restore(); }
  /* bras avant + poing */
  bmLimb2(c, S.sh, S.elF, S.haF, W + O, BM_INK); bmLimb2(c, S.sh, S.elF, S.haF, W, col);
  for (const [h, cc] of [[S.haF, col]]) { c.fillStyle = BM_INK; c.beginPath(); c.arc(h[0], h[1], 10.5 * z, 0, TAU); c.fill(); c.fillStyle = cc; c.beginPath(); c.arc(h[0], h[1], 7.5 * z, 0, TAU); c.fill(); }
  if (f && (f.w || f.tool)) { const ang = Math.atan2(S.haF[1] - S.elF[1], S.haF[0] - S.elF[0]); S.tip = bmWeapon(c, f.w || f.tool, S.haF, ang, z, T, f.face); }
}
function bmFoot(c, kn, ft, z, col) { const a = Math.atan2(ft[1] - kn[1], ft[0] - kn[0]); c.save(); c.translate(ft[0], ft[1]); c.rotate(a - Math.PI / 2); c.fillStyle = BM_INK; c.beginPath(); c.ellipse(0, 2 * z, 10 * z, 13 * z, 0, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(0, 2 * z, 7 * z, 10 * z, 0, 0, TAU); c.fill(); c.restore(); }
/* rubans du bandeau : petite simulation à points (fluide) */
function bmRibbon(c, A, f, z) {
  if (!A.S || !A.rib) return;
  c.lineCap = 'round';
  for (const tail of A.rib) { for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? f.c : BM_INK; for (let i = 1; i < tail.length; i++) { c.lineWidth = (pass ? 7 : 11) * z * (1 - i / (tail.length + 2)); c.beginPath(); c.moveTo(tail[i - 1][0], tail[i - 1][1]); c.lineTo(tail[i][0], tail[i][1]); c.stroke(); } } }
}
function bmRibbonStep(A, f, dt) {
  const S = A.S; if (!S) return; const z = f.sz || 1, ca = Math.cos(S.ha), sa = Math.sin(S.ha);
  const knot = [S.head[0] - f.face * 20 * z * ca + 11 * z * sa, S.head[1] - f.face * 20 * z * sa - 11 * z * ca];
  if (!A.rib || dist(A.rib[0][0][0], A.rib[0][0][1], knot[0], knot[1]) > 200) { A.rib = [0, 1].map(() => Array.from({ length: 7 }, (_, i) => [knot[0] - f.face * i * 9, knot[1] + i * 2, knot[0] - f.face * i * 9, knot[1] + i * 2])); }
  const n = Math.max(1, Math.round(dt / 0.008)), h = dt / n, L = 10 * z;
  for (let s = 0; s < n; s++) A.rib.forEach((tail, ti) => {
    tail[0][0] = knot[0]; tail[0][1] = knot[1] + (ti ? 4 : -2) * z;
    for (let i = 1; i < tail.length; i++) { const p = tail[i], vx = (p[0] - p[2]) * 0.93, vy = (p[1] - p[3]) * 0.93; p[2] = p[0]; p[3] = p[1]; p[0] += vx - f.face * 260 * h * h * (ti ? 0.8 : 1.2) + Math.sin(A.tt * 7 + i + ti) * 0.25; p[1] += vy + 900 * h * h; }
    for (let it = 0; it < 3; it++) for (let i = 1; i < tail.length; i++) { const a = tail[i - 1], b = tail[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = (d - L) / d; b[0] -= dx * k; b[1] -= dy * k; }
  });
}
function bmFloorY(g, st, f) { let y = g.K.GY; for (const P of g.PL[st.lay]) if (f.x > P[0] - 10 && f.x < P[1] + 10 && P[2] >= f.y - 4 && P[2] < y) y = P[2]; return y; }
function bmLimbPt(f, S, lm) { return lm === 'fh' ? S.haF : lm === 'bh' ? S.haB : lm === 'ff' ? S.ftF : lm === 'bf' ? S.ftB : S.tip || S.haF; }
/* ---------- particules ---------- */
function bmP(o) { if (BMC.fx.length < 260) BMC.fx.push(Object.assign({ t: 0, life: 0.5, vx: 0, vy: 0, s: 1, g: 0, rot: 0 }, o)); }
const BM_WORDS = ['BAM !', 'POW !', 'PAF !', 'WHAM !', 'BOUM !', 'KAPOW !'];
function bmEvent(g, st, e) {
  const R = (a, b) => a + Math.random() * (b - a);
  if (e.k === 'hit') {
    const n = 7 + e.p * 6, col = e.p === 2 ? '#ffd84a' : '#ffffff';
    for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(300, 900) * (1 + e.p * 0.3); bmP({ k: 'sp', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: R(0.12, 0.28), c: col, s: R(2, 4) }); }
    bmP({ k: 'ring', x: e.x, y: e.y, life: 0.22, s: 18 + e.p * 14, c: col });
    bmP({ k: 'burst', x: e.x, y: e.y, life: 0.09, s: 34 + e.p * 18, c: col, rot: R(0, 1) });
    bmP({ k: 'num', x: e.x + R(-10, 10), y: e.y - 30, vy: -170, life: 0.8, txt: '-' + e.d, c: e.p === 2 ? '#ffd84a' : '#ffffff', s: e.p === 2 ? 1.35 : 1 });
    if (e.p === 2 || e.c >= 4) bmP({ k: 'word', x: e.x, y: e.y - 70, vy: -60, life: 0.7, txt: pick(BM_WORDS), c: pick(['#ffd84a', '#ff5d73', '#4fe0ff', '#7dff6a']), rot: R(-0.25, 0.25) });
    const A = BMC.a[e.id]; if (A) A.fl = 0.09;
  } else if (e.k === 'blk') { bmP({ k: 'shield', x: e.x, y: e.y, life: 0.25, s: 40 }); for (let i = 0; i < 6; i++) { const a = R(0, TAU); bmP({ k: 'sp', x: e.x, y: e.y, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400, life: 0.16, c: '#7fe8ff', s: 2.5 }); } }
  else if (e.k === 'gb') { for (let i = 0; i < 12; i++) { const a = R(0, TAU), v = R(250, 650); bmP({ k: 'shard', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, g: 1600, life: 0.6, rot: R(0, 6), c: '#a8f0ff', s: R(6, 12) }); } bmP({ k: 'word', x: e.x, y: e.y - 80, vy: -50, life: 0.9, txt: 'GARDE BRISÉE !', c: '#7fe8ff', s: 0.9 }); }
  else if (e.k === 'ko') { BMC.koT = 1.2; BMC.flash = 0.22; BMC.koTr = e.tr; for (let i = 0; i < 26; i++) { const a = R(0, TAU), v = R(400, 1300); bmP({ k: 'sp', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: R(0.2, 0.45), c: pick(['#ffffff', '#ffd84a', '#ff8a3a']), s: R(3, 6) }); } bmP({ k: 'ring', x: e.x, y: e.y, life: 0.4, s: 80, c: '#ffffff' }); bmP({ k: 'ring', x: e.x, y: e.y, life: 0.55, s: 140, c: '#ffd84a' }); }
  else if (e.k === 'land' || e.k === 'jump') { const n = e.b ? 9 : e.k === 'jump' ? 4 : 6; for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; bmP({ k: 'dust', x: e.x + d * R(5, 30), y: e.y - 6, vx: d * R(60, 260), vy: -R(20, 120), life: R(0.35, 0.6), s: R(10, 20) * (e.b ? 1.4 : 1) }); } }
  else if (e.k === 'jump2') { bmP({ k: 'ring', x: e.x, y: e.y + 40, life: 0.3, s: 36, c: 'rgba(255,255,255,.9)', flat: 1 }); }
  else if (e.k === 'pick' || e.k === 'bon') { for (let i = 0; i < 14; i++) { const a = R(0, TAU), v = R(100, 400); bmP({ k: 'glit', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, life: R(0.4, 0.8), c: pick(['#ffd84a', '#ffffff', '#7dff6a', '#4fe0ff']), s: R(4, 8) }); } bmP({ k: 'word', x: e.x, y: e.y - 60, vy: -80, life: 1, txt: bmPickTxt(g, e), c: '#fff', s: 0.75 }); }
  else if (e.k === 'boom') { bmP({ k: 'flashc', x: e.x, y: e.y, life: 0.15, s: 200 }); for (let i = 0; i < 18; i++) { const a = R(0, TAU), v = R(150, 600); bmP({ k: 'fire', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, life: R(0.35, 0.7), s: R(18, 36) }); } for (let i = 0; i < 10; i++) bmP({ k: 'smoke', x: e.x + R(-40, 40), y: e.y + R(-30, 10), vx: R(-60, 60), vy: -R(40, 140), life: R(0.9, 1.5), s: R(26, 50) }); bmP({ k: 'ring', x: e.x, y: e.y, life: 0.35, s: 180, c: '#ffb43a' }); BMC.flash = 0.12; }
  else if (e.k === 'crash' || e.k === 'trap') { for (let i = 0; i < 14; i++) { const a = R(Math.PI, TAU), v = R(200, 700); bmP({ k: 'shard', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1800, life: 0.7, rot: R(0, 6), c: '#8a7a6a', s: R(5, 11) }); } for (let i = 0; i < 8; i++) bmP({ k: 'dust', x: e.x + R(-50, 50), y: e.y - 6, vx: R(-200, 200), vy: -R(30, 160), life: 0.7, s: R(16, 30) }); if (e.k === 'trap') bmP({ k: 'word', x: e.x, y: e.y - 90, vy: -50, life: 1, txt: 'PIÈGE !', c: '#ff5d3a', s: 1 }); }
  else if (e.k === 'rsp') bmP({ k: 'beam', x: e.x, y: 0, life: 0.7, s: 90 });
  else if (e.k === 'brk') { for (let i = 0; i < 10; i++) { const a = R(0, TAU), v = R(200, 500); bmP({ k: 'shard', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, g: 1600, life: 0.7, rot: R(0, 6), c: e.w === 'baton' ? '#a8692e' : '#c8d0dc', s: R(5, 10) }); } bmP({ k: 'word', x: e.x, y: e.y - 70, vy: -60, life: 0.9, txt: 'Cassé !', c: '#fff', s: 0.75 }); }
  else if (e.k === 'imm') { for (let i = 0; i < 8; i++) { const a = R(0, TAU); bmP({ k: 'glit', x: e.x, y: e.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 0.4, c: '#ffd84a', s: 6 }); } }
  else if (e.k === 'goal') { BMC.goal = { txt: e.txt, col: e.col, t: 0 }; BMC.flash = 0.18; for (let i = 0; i < 40; i++) { const a = R(-Math.PI, 0), v = R(400, 1100); bmP({ k: 'glit', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, life: R(0.8, 1.4), c: pick([e.col, '#ffffff', '#ffd84a']), s: R(5, 10) }); } }
  else if (e.k === 'bhit') { const n = e.p ? 10 : 5; for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(200, 600); bmP({ k: 'sp', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.18, c: e.p ? '#ffb43a' : '#ffffff', s: 3 }); } bmP({ k: 'ring', x: e.x, y: e.y, life: 0.2, s: e.p ? 40 : 24, c: e.p ? '#ffb43a' : '#ffffff' }); if (e.p) bmP({ k: 'word', x: e.x, y: e.y - 60, vy: -60, life: 0.7, txt: e.txt || pick(BM_WORDS), c: '#ffb43a', rot: R(-0.2, 0.2) }); }
  else if (e.k === 'txt') { bmP({ k: 'word', x: e.x, y: e.y, vy: -50, life: 1.1, txt: e.txt, c: e.col || '#fff', s: e.s || 1, rot: 0 }); }
  else if (e.k === 'clk') { for (let i = 0; i < 5; i++) { const a = R(0, TAU); bmP({ k: 'sp', x: e.x, y: e.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 0.12, c: '#ffffff', s: 2 }); } }
}
function bmPickTxt(g, e) { return e.k === 'pick' ? ((g.WPN[e.w] || {}).n || '') + ' !' : (g.BON[e.b] || {}).n || ''; }
function bmFxStep(dt) { for (const p of BMC.fx) { p.t += dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'dust' || p.k === 'smoke' || p.k === 'fire') { p.vx *= Math.pow(0.05, dt); p.vy *= Math.pow(0.2, dt); } p.rot += dt * 8; } BMC.fx = BMC.fx.filter((p) => p.t < p.life); }
function bmFxDraw(c) {
  for (const p of BMC.fx) {
    const k = p.t / p.life, al = 1 - k;
    if (p.k === 'sp') { c.strokeStyle = p.c; c.globalAlpha = al; c.lineWidth = p.s; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); c.stroke(); }
    else if (p.k === 'ring') { c.strokeStyle = p.c; c.globalAlpha = al; c.lineWidth = 6 * al + 1; c.beginPath(); if (p.flat) c.ellipse(p.x, p.y, p.s * (0.4 + k * 1.4), p.s * (0.12 + k * 0.4), 0, 0, TAU); else c.arc(p.x, p.y, p.s * (0.3 + k * 1.5), 0, TAU); c.stroke(); }
    else if (p.k === 'burst') { c.fillStyle = p.c; c.globalAlpha = al; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + p.rot, r = i % 2 ? p.s * 0.35 : p.s; c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (p.k === 'num' || p.k === 'word') { c.globalAlpha = Math.min(1, al * 2.5); const sc = (p.k === 'word' ? 1.2 : 1) * p.s * (k < 0.15 ? 0.6 + k * 4 : 1.2 - k * 0.2); c.save(); c.translate(p.x, p.y); c.rotate(p.rot0 === undefined ? (p.rot0 = p.k === 'word' ? p.rot : 0) : p.rot0); c.scale(sc, sc); c.font = `900 ${p.k === 'word' ? 46 : 34}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = BM_INK; c.strokeText(p.txt, 0, 0); c.fillStyle = p.c; c.fillText(p.txt, 0, 0); c.restore(); }
    else if (p.k === 'shield') { c.globalAlpha = al; c.strokeStyle = '#7fe8ff'; c.lineWidth = 6; c.beginPath(); c.arc(p.x, p.y, p.s * (0.8 + k * 0.5), -1.2, 1.2); c.stroke(); c.beginPath(); c.arc(p.x, p.y, p.s * (0.8 + k * 0.5), Math.PI - 1.2, Math.PI + 1.2); c.stroke(); }
    else if (p.k === 'shard') { c.globalAlpha = al; c.fillStyle = p.c; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); c.moveTo(-p.s, -p.s * 0.4); c.lineTo(p.s, 0); c.lineTo(-p.s * 0.3, p.s * 0.6); c.closePath(); c.fill(); c.restore(); }
    else if (p.k === 'dust') { c.globalAlpha = al * 0.55; c.fillStyle = BMC.dust || '#d8c8b0'; c.beginPath(); c.arc(p.x, p.y, p.s * (0.6 + k), 0, TAU); c.fill(); }
    else if (p.k === 'smoke') { c.globalAlpha = al * 0.45; c.fillStyle = '#3a3440'; c.beginPath(); c.arc(p.x, p.y, p.s * (0.6 + k), 0, TAU); c.fill(); }
    else if (p.k === 'fire') { c.globalAlpha = al; const gr = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.s); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.4, '#ffb43a'); gr.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); }
    else if (p.k === 'flashc') { c.globalAlpha = al; const gr = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); }
    else if (p.k === 'glit') { c.globalAlpha = al; c.fillStyle = p.c; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.s * 0.3 : p.s; c.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r); } c.closePath(); c.fill(); c.restore(); }
    else if (p.k === 'beam') { c.globalAlpha = al * 0.8; const gr = c.createLinearGradient(p.x - p.s, 0, p.x + p.s, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,230,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(p.x - p.s, -200, p.s * 2, 1100); }
  }
  c.globalAlpha = 1;
}
/* ---------- objets, projectiles, pièges (génériques) ---------- */
function bmItem(c, g, it, T) {
  const blink = it.t > 12 && Math.floor(T * 8) % 2 === 0; if (blink) return;
  const bob = it.land ? Math.sin(T * 4 + it.x) * 5 : 0, x = it.x, y = it.y + bob;
  if (!it.land) { /* parachute */ c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, y - 64); c.lineTo(x, y - 16); c.lineTo(x + 30, y - 64); c.stroke(); c.fillStyle = it.w ? '#ff5d73' : '#4fe0ff'; c.beginPath(); c.arc(x, y - 64, 34, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, y - 64, 34, Math.PI, Math.PI * 1.5); c.lineTo(x, y - 64); c.fill(); }
  const gl = c.createRadialGradient(x, y, 4, x, y, 52); gl.addColorStop(0, it.w ? 'rgba(255,230,120,.55)' : 'rgba(120,240,255,.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, 52, 0, TAU); c.fill();
  if (it.w) { c.save(); const ang = -0.8 + Math.sin(T * 2) * 0.15; bmWeapon(c, it.k, [x - Math.cos(ang) * 30, y - Math.sin(ang) * 30], ang, 0.85, T, 1); c.restore(); }
  else emoji(c, g.BON[it.k].e, x, y, 46, Math.sin(T * 3) * 0.15);
}
function bmProj(c, p, T) {
  c.save(); c.translate(p.x, p.y);
  if (p.k === 'shur') { c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(-Math.sign(p.vx) * 70, 0); c.stroke(); c.globalAlpha = 1; c.rotate(p.r); bmStar(c, 17); }
  else { c.rotate(p.r * 0.3); bmBomb(c, 17, T); }
  c.restore();
}
/* ---------- caméra ---------- */
function bmCam(g, st, dt, VW, VH) {
  if (g.camHook) return g.camHook(g, st, dt, VW, VH, BMC.cam); /* caméra propre au jeu (niveaux qui défilent) */
  const al = st.F.filter((f) => !f.out && f.s !== 'ko'), C = BMC.cam, z0 = Math.max(VW / 1600, VH / 1010);
  let tx = 800, ty = 450, tz = z0;
  if (al.length) { const xs = al.map((f) => f.x).concat((st.B || []).map((b) => b.x)), ys = al.map((f) => f.y).concat((st.B || []).map((b) => Math.max(b.y, 250))), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    tz = z0 * clamp(Math.min(1560 / (x1 - x0 + 520), 860 / (y1 - y0 + 460)), 1.04, 1.2); if (st.slow > 0) tz *= 1.07;
    tx = clamp((x0 + x1) / 2, VW / 2 / tz, 1600 - VW / 2 / tz); ty = clamp((y0 + y1) / 2 - (g.CAMDY === undefined ? 175 : g.CAMDY), VH / 2 / tz, 1012 - VH / 2 / tz); } /* le sol reste visible en bas, sans écraser l'action */
  const a = 1 - Math.exp(-dt * 3.5); C.x += (tx - C.x) * a; C.y += (ty - C.y) * a; C.z += (tz - C.z) * a; C.VW = VW; C.VH = VH;
  return C;
}
/* ---------- HUD ---------- */
function bmHud(c, g, st, T, dt, VW) {
  const F = st.solo ? st.F : st.F.filter((f) => f.seat >= 0), n = F.length, w = Math.min(400, (VW - 220 - (n - 1) * 14) / n), y = 12, h = 74;
  F.forEach((f, i) => {
    const x = n === 2 && i === 1 ? VW - 60 - w : 160 + i * (w + 14), right = n === 2 && i === 1, out = f.out;
    const tcol = st.tm === 'team' ? g.TEAM[f.team % 2].c : f.c;
    c.save(); c.globalAlpha = out ? 0.45 : 1;
    c.fillStyle = 'rgba(12,6,24,.72)'; rr(c, x, y, w, h, 16); c.fill(); c.strokeStyle = tcol; c.lineWidth = 3; rr(c, x, y, w, h, 16); c.stroke();
    const ax = right ? x + w - 40 : x + 40; c.fillStyle = BM_INK; c.beginPath(); c.arc(ax, y + h / 2, 30, 0, TAU); c.fill(); c.fillStyle = f.c; c.beginPath(); c.arc(ax, y + h / 2, 26, 0, TAU); c.fill(); emoji(c, out ? '💀' : f.emo, ax, y + h / 2 + 1, 36, 0);
    const bx = right ? x + 14 : x + 80, bw = w - 94;
    c.textBaseline = 'middle'; c.textAlign = right ? 'right' : 'left'; c.font = `900 21px ${FONT}`; c.fillStyle = '#fff'; c.fillText(f.name.slice(0, 13), right ? bx + bw : bx, y + 21);
    /* vies */
    c.font = `20px ${FONT}`; const lv = '❤️'.repeat(Math.max(0, f.lives)); c.textAlign = right ? 'left' : 'right'; c.fillText(lv, right ? bx : bx + bw, y + 21);
    /* barre de vie avec traînée blanche */
    const r = clamp(f.hp / f.mhp, 0, 1), gk = 'h' + f.id; let gh = BMC.hpg[gk]; if (gh === undefined || gh < r) gh = r; BMC.hpg[gk] = gh = Math.max(r, gh - dt * 0.45);
    const by = y + 40; c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, bx, by, bw, 20, 8); c.fill();
    const fx0 = (k) => (right ? bx + bw - bw * k : bx);
    c.fillStyle = '#ffffff'; rr(c, fx0(gh), by + 2, Math.max(0, bw * gh), 16, 7); c.fill();
    const hg = c.createLinearGradient(bx, 0, bx + bw, 0); const hc = r > 0.5 ? ['#3fe07a', '#a8ff6a'] : r > 0.25 ? ['#ffc53d', '#ffe36a'] : ['#ff3b4a', '#ff8a6a']; hg.addColorStop(0, hc[0]); hg.addColorStop(1, hc[1]); c.fillStyle = hg; rr(c, fx0(r), by + 2, Math.max(0, bw * r), 16, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, fx0(r), by + 3, Math.max(0, bw * r), 5, 3); c.fill();
    /* arme et bonus */
    let ix = right ? bx + bw - 6 : bx + 6; const icons = [];
    if (f.w) icons.push(['w', f.w, f.wu]); if (f.bf.i > 0) icons.push(['b', '⭐']); if (f.bf.s > 0) icons.push(['b', '⚡']); if (f.bf.p > 0) icons.push(['b', '💪']);
    for (const ic of icons) { const cx = right ? ix - 14 : ix + 14; if (ic[0] === 'w') { c.save(); bmWeapon(c, ic[1], [cx - 10, y + h + 18], -0.6, 0.32, T, 1); c.restore(); c.font = `900 15px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('×' + ic[2], cx + 10, y + h + 18); ix += right ? -56 : 56; } else { emoji(c, ic[1], cx, y + h + 16, 22, 0); ix += right ? -30 : 30; } }
    /* manches gagnées */
    if (!st.solo) { const p = st.players[f.seat]; for (let k = 0; k < st.target; k++) { const sx = right ? x + 18 + k * 24 : x + w - 18 - k * 24; c.fillStyle = k < p.score ? '#ffd84a' : 'rgba(255,255,255,.18)'; c.font = `20px ${FONT}`; c.textAlign = 'center'; c.fillText('★', sx, y + h - 2); } }
    c.restore();
  });
  /* chrono */
  const noClock = st.solo && g.SOLO_NOCLOCK;
  const tx = VW / 2, ty = n === 2 ? 50 : 120, sec = Math.ceil(st.clock), hot = st.clock <= 10 && st.clock > 0;
  if (!noClock) {
  c.save(); c.translate(tx, ty); const pul = hot ? 1 + 0.08 * Math.sin(T * 12) : 1; c.scale(pul, pul);
  c.fillStyle = 'rgba(12,6,24,.8)'; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos((i / 6) * TAU + Math.PI / 6) * 44, Math.sin((i / 6) * TAU + Math.PI / 6) * 44); c.closePath(); c.fill(); c.strokeStyle = hot ? '#ff3b4a' : '#ffd84a'; c.lineWidth = 4; c.stroke();
  c.font = `900 36px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = hot ? '#ff6a6a' : '#fff'; c.fillText(String(sec), 0, 2); c.restore();
  }
  if (st.solo) { c.font = `900 18px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('NIVEAU ' + st.lv + ' · ' + g.AR[st.ar].n, VW / 2, noClock ? (n === 2 ? 50 : 120) : n === 2 ? 108 : 178); }
  else { c.font = `900 18px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('MANCHE ' + ((st.round || 0) + 1) + ' · ' + g.AR[st.ar].n, VW / 2, n === 2 ? 108 : 178); }
}
/* ---------- commandes tactiles ---------- */
function bmControls(c, g, st, T, ox) {
  const here = g.humansHere(st).filter((s) => st.players[s] && !st.players[s].bot);
  for (const C of g.clusters(here, ox)) {
    const f = g.fOf(st, C.seat); if (!f || f.out) continue;
    c.save();
    if (f.so) { const [ox, oy] = f.so; c.globalAlpha = 0.6; c.fillStyle = 'rgba(10,5,20,.45)'; c.beginPath(); c.arc(ox, oy, 112, 0, TAU); c.fill(); c.strokeStyle = f.c; c.lineWidth = 4; c.stroke();
      c.globalAlpha = 0.9; const kx = ox + f.ix * 88, ky = oy + f.iy * 88, gr = c.createRadialGradient(kx - 14, ky - 16, 5, kx, ky, 54); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, f.c); c.fillStyle = gr; c.beginPath(); c.arc(kx, ky, 52, 0, TAU); c.fill(); }
    else { const S = C.st; c.globalAlpha = 0.42; c.fillStyle = 'rgba(10,5,20,.35)'; c.beginPath(); c.arc(S.x, S.y, S.r, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([10, 10]); c.stroke(); c.setLineDash([]);
      /* flèches : on peut appuyer directement dessus */ c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; c.save(); c.translate(S.x + Math.cos(a) * S.r * 0.66, S.y + Math.sin(a) * S.r * 0.66); c.rotate(a); c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -11); c.lineTo(-8, 11); c.closePath(); c.fill(); c.restore(); } }
    for (const [B, e, on] of [[C.P, '👊', f.pP > 0], [C.K, '🦶', f.pK > 0]]) {
      const sc = on ? 0.9 : 1; c.globalAlpha = on ? 0.95 : 0.6; c.save(); c.translate(B.x, B.y); c.scale(sc, sc);
      const gr = c.createRadialGradient(-B.r * 0.3, -B.r * 0.35, 4, 0, 0, B.r); gr.addColorStop(0, on ? '#ffffff' : shade(f.c, 0.35)); gr.addColorStop(1, f.d); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, B.r, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
      emoji(c, e, 0, 0, B.r * 0.85, 0);
      if (e === '👊' && f.w) { c.globalAlpha = 1; c.fillStyle = BM_INK; c.beginPath(); c.arc(B.r * 0.62, -B.r * 0.62, 24, 0, TAU); c.fill(); bmWeapon(c, f.w, [B.r * 0.52, -B.r * 0.52], -0.8, 0.26, T, 1); }
      c.restore();
    }
    c.restore();
  }
}
/* ---------- écran de choix des équipes ---------- */
function bmPick(c, g, st, T) {
  c.fillStyle = 'rgba(8,4,18,.72)'; c.fillRect(-600, -600, 2800, 2100);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 54px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Comment on se bat ?', 800, 230);
  const n = st.players.length, R = g.pickRects();
  [['Chacun pour soi', '🥷 🥷 🥷' + (n > 3 ? ' 🥷' : ''), 'Tout le monde tape tout le monde'], ['En équipes', n === 3 ? '🥷🥷 contre 🥷' : '🥷🥷 contre 🥷🥷', n === 3 ? 'Le joueur seul a plus de vie' : 'Rouges contre Bleus']].forEach((t, i) => {
    const [x, y, w, h] = R[i], pul = 1 + 0.02 * Math.sin(T * 4 + i * 2); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(pul, pul);
    const gr = c.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, i ? '#3d9bff' : '#ff4d5e'); gr.addColorStop(1, i ? '#1a3a8a' : '#8a1a2a'); c.fillStyle = gr; rr(c, -w / 2, -h / 2, w, h, 28); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#fff'; c.font = `900 44px ${FONT}`; c.fillText(t[0], 0, -90); c.font = `60px ${FONT}`; c.fillText(t[1], 0, 0); c.font = `700 26px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText(t[2], 0, 90); c.restore();
  });
  if (!st.players.every((p) => p.bot)) { c.font = `700 24px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('Touchez un choix · sinon chacun pour soi dans ' + Math.max(0, Math.ceil(14 - (st.pkT || 0))) + ' s', 800, 720); }
}
/* ---------- intro de manche ---------- */
function bmIntro(c, g, st, T) {
  const k = 1.7 - st.intro, first = k < 0.95, s = first ? Math.min(1, k / 0.18) : Math.min(1, (k - 0.95) / 0.12);
  c.save(); c.translate(800, 430);
  c.fillStyle = 'rgba(160,20,40,.88)'; c.save(); c.rotate(-0.04); c.scale(s, 1); c.beginPath(); c.moveTo(-1160, -70); for (let x = -1160; x <= 1160; x += 40) c.lineTo(x, -70 + Math.sin(x * 0.07) * 8); c.lineTo(1160, 70); for (let x = 1160; x >= -1160; x -= 40) c.lineTo(x, 70 + Math.sin(x * 0.05 + 2) * 10); c.closePath(); c.fill(); c.restore();
  const big = first ? (st.solo ? 'NIVEAU ' + st.lv : 'MANCHE ' + ((st.round || 0) + 1)) : 'COMBAT !';
  c.scale(first ? 1 : 0.6 + 0.4 * s + 0.15 * (1 - s), first ? 1 : 0.6 + 0.4 * s + 0.15 * (1 - s)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${first ? 92 : 118}px ${FONT}`; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = BM_INK; c.strokeText(big, 0, 0); c.fillStyle = first ? '#fff' : '#ffd84a'; c.fillText(big, 0, 0);
  c.restore();
  if (first && st.solo) { const foes = st.F.filter((f) => f.seat < 0), boss = foes.find((f) => f.boss); c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.lineWidth = 8; c.strokeStyle = BM_INK; const t = (boss ? 'BOSS : ' + boss.name : 'contre ' + foes.map((f) => f.name).join(', ')); c.strokeText(t, 800, 545); c.fillText(t, 800, 545); }
}
/* ---------- dessin principal ---------- */
function bmDraw(c, st, g) {
  const now = performance.now(), dt = Math.min(0.05, (now - (BMC.lt || now)) / 1000); BMC.lt = now; const T = now / 1000;
  const VW = E.BW || 1600, VH = E.BH || 900, [oxL, oyL] = g.offs(VW, VH);
  if (!st.F) { c.fillStyle = '#120a22'; c.fillRect(0, 0, VW, VH); return; }
  if (BMC.sid !== st.sid) { BMC.sid = st.sid; BMC.fx = []; BMC.a = {}; BMC.koT = 0; BMC.hpg = {}; }
  for (const e of st.ev || []) if (e.i > BMC.last) { BMC.last = e.i; bmEvent(g, st, e); }
  if ((st.ev || []).length && st.ev[st.ev.length - 1].i < BMC.last - 100) BMC.last = 0;
  const slow = st.slow > 0 ? 0.35 : 1, fdt = dt * slow; bmFxStep(fdt); BMC.koT -= dt; BMC.flash -= dt;
  const cam = bmCam(g, st, dt, VW, VH), sh = (st.shk || 0) * 16, ox = (Math.random() - 0.5) * sh, oy = (Math.random() - 0.5) * sh;
  /* fond : fourni par le jeu (couches en parallaxe) */
  g.decor(c, st, T, cam, 'back');
  c.save(); c.translate(VW / 2 + ox, VH / 2 + oy); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  g.decor(c, st, T, cam, 'world');
  if (g.drawWorld) g.drawWorld(c, st, T);
  for (const it of st.it || []) bmItem(c, g, it, T);
  if (g.trapDraw) for (const tr of st.tr || []) g.trapDraw(c, st, tr, T, 'warn');
  /* combattants : animation côté écran */
  const order = st.F.filter((f) => !f.out || f.s === 'ko').sort((a, b) => (a.s === 'ko') - (b.s === 'ko'));
  for (const f of order) {
    if (f.out && f.s !== 'ko') continue; if (f.s === 'ko' && f.t > 1.4) continue;
    const A = (BMC.a[f.id] = BMC.a[f.id] || { ph: 0, tr: [], gh: [], fl: 0, tt: 0, ght: 0 });
    A.tt += fdt; A.fl -= dt; if (f.s === 'walk' || f.s === 'run') A.ph += (f.vx * f.face * fdt) / (f.s === 'run' ? 46 : 34);
    if (A.lx !== undefined && Math.abs(f.x - A.lx) > 300) A.snap = 1; A.lx = f.x;
    bmFighter(c, g, st, f, A, T, fdt); bmRibbonStep(A, f, fdt);
    /* traînée du coup */
    if (f.s === 'atk' && f.atk) { const At = g.ATK[f.atk.n]; if (At.lm && f.atk.t >= At.s * 0.6 && f.atk.t < At.s + At.a + 0.05) { const p = bmLimbPt(f, A.S, At.lm); A.tr.push([p[0], p[1], 0]); } }
    for (const q of A.tr) q[2] += fdt; A.tr = A.tr.filter((q) => q[2] < 0.13);
    if (A.tr.length > 1) { c.save(); c.lineCap = 'round'; c.shadowColor = f.c; c.shadowBlur = 18; for (let i = 1; i < A.tr.length; i++) { const k = i / A.tr.length; c.strokeStyle = `rgba(255,255,255,${0.85 * k})`; c.lineWidth = 3 + 17 * k * (f.sz || 1); c.beginPath(); c.moveTo(A.tr[i - 1][0], A.tr[i - 1][1]); c.lineTo(A.tr[i][0], A.tr[i][1]); c.stroke(); } c.restore(); }
    /* images fantômes */
    const fast = f.bf.s > 0 || (f.s === 'atk' && f.atk && (f.atk.n === 'dashp' || f.atk.n === 'flyk' || f.atk.n === 'dive')) || f.s === 'run';
    A.ght -= fdt; if (fast && A.ght <= 0 && A.S) { A.gh.push({ S: JSON.parse(JSON.stringify(A.S)), t: 0 }); A.ght = 0.045; }
    for (const gh of A.gh) gh.t += fdt; A.gh = A.gh.filter((gh) => gh.t < 0.2);
    /* étourdi */
    if (f.s === 'dizzy' && A.S) for (let i = 0; i < 3; i++) { const a = T * 6 + (i * TAU) / 3; emoji(c, '⭐', A.S.head[0] + Math.cos(a) * 34, A.S.head[1] - 34 + Math.sin(a) * 9, 20, 0); }
    /* compteur de combo */
    if (f.cnt >= 2 && A.S) { const pop = 1 + Math.max(0, 0.3 - (1.1 - f.cntT)) * 1.5; c.save(); c.translate(f.x, A.S.head[1] - 62); c.scale(pop, pop); c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = BM_INK; const t = f.cnt + ' COUPS !'; c.strokeText(t, 0, 0); c.fillStyle = f.cnt >= 5 ? '#ff5d73' : '#ffd84a'; c.fillText(t, 0, 0); c.restore(); }
    /* repère du joueur (qui est qui) */
    if (f.seat >= 0 && A.S && !f.out && f.s !== 'ko') { const hy = A.S.head[1] - 40 * (f.sz || 1); c.fillStyle = f.c; c.beginPath(); c.moveTo(f.x - 11, hy - 14); c.lineTo(f.x + 11, hy - 14); c.lineTo(f.x, hy); c.closePath(); c.fill(); c.strokeStyle = BM_INK; c.lineWidth = 3; c.stroke(); }
  }
  for (const p of st.pj || []) bmProj(c, p, T);
  if (g.drawFront) g.drawFront(c, st, T);
  if (g.trapDraw) for (const tr of st.tr || []) g.trapDraw(c, st, tr, T, 'obj');
  bmFxDraw(c);
  g.decor(c, st, T, cam, 'front');
  c.restore();
  g.decor(c, st, T, cam, 'screen');
  /* ralenti et K.O. */
  if (st.slow > 0) { const vg = c.createRadialGradient(VW / 2, VH / 2, 300, VW / 2, VH / 2, VW * 0.6); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, VW, VH); }
  if (BMC.flash > 0) { c.fillStyle = `rgba(255,255,255,${BMC.flash * 2})`; c.fillRect(0, 0, VW, VH); }
  if (BMC.koT > 0) { const k = 1.2 - BMC.koT, s = k < 0.12 ? 2.4 - k * 12 : 1 + 0.03 * Math.sin(T * 20); c.save(); c.translate(VW / 2, VH * 0.42); c.rotate(-0.06); c.scale(s, s); c.globalAlpha = Math.min(1, BMC.koT * 3); c.font = `900 150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = BM_INK; c.strokeText('K.O.', 0, 0); const gr = c.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(1, '#ff6a1a'); c.fillStyle = gr; c.fillText('K.O.', 0, 0); c.restore(); }
  if (st.endT > 0 && st.res === 'time' || (st.endT > 0 && st.clock <= 0)) { c.font = `900 90px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = BM_INK; c.strokeText('TEMPS !', VW / 2, VH * 0.44); c.fillStyle = '#ffd84a'; c.fillText('TEMPS !', VW / 2, VH * 0.44); }
  if (g.hud) g.hud(c, st, T, dt, VW); else bmHud(c, g, st, T, dt, VW);
  if (BMC.goal) { const G = BMC.goal; G.t += dt; if (G.t > 1.6) BMC.goal = null; else { const k = G.t, sc = k < 0.15 ? 0.4 + k * 5 : 1 + 0.04 * Math.sin(T * 14); c.save(); c.translate(VW / 2, VH * 0.4); c.rotate(-0.05); c.scale(sc, sc); c.globalAlpha = Math.min(1, (1.6 - k) * 3); c.font = `900 130px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 18; c.strokeStyle = BM_INK; c.strokeText(G.txt, 0, 0); c.fillStyle = G.col; c.fillText(G.txt, 0, 0); c.restore(); } }
  c.save(); c.translate(oxL, oyL); /* repère 1600×900 calé en bas et au centre de l'écran */
  if (st.tm === null) { bmPick(c, g, st, T); c.restore(); return; }
  if (st.intro > 0) { c.save(); c.translate(0, -oyL / 2); bmIntro(c, g, st, T); c.restore(); }
  bmControls(c, g, st, T, oxL);
  c.restore();
}
