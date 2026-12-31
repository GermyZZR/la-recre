'use strict';
/* ===== Ping-pong en vraie 3D (VR) =====
   Inspiré des sensations d'un simulateur de tennis de table en VR : la raquette est DANS la main (pas besoin de l'attraper),
   la balle est lancée de l'autre main au service, et tout est physique : gravité, freinage de l'air, effet Magnus (lift / coupé),
   rebonds sur la table avec frottement, filet, et frappe calculée avec la vitesse réelle de la raquette (bras + poignet). */
const PPV = { R: 0.02, g: 9.81, kd: 0.14, kM: 0.0034, eT: 0.89, muT: 0.22, eP: 0.86, muP: 0.85, BW: 0.0745, BH: 0.0785, BL: 0.128, TH: 0.0048 };
const v3add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], v3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], v3k = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const v3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], v3len = (a) => Math.hypot(a[0], a[1], a[2]);

function ppvActive(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.players.length === 2 && st.players.filter((p) => !p.bot).length === 1); }
function ppvGeo() { const m = vr3dMap(), D = E.g.vr3d; return { m, top: m.top, w: m.w, d: m.d, zc: m.zc, zN: m.zc + m.d / 2, zF: m.zc - m.d / 2, fy: VR.fy, net: D.net * E.L.k * m.S }; }
/* côté de la table d'une équipe : l'humain est toujours au bord proche (+z) */
function ppvSgn(V, team) { return team === V.me ? 1 : -1; }
function ppvSide(V, G, z) { return z > G.zc ? V.me : 1 - V.me; }

function ppvInit(st) {
  const me = TEAM(st.players.find((p) => !p.bot).seat);
  st.v3 = { me, first: st.srv ?? me, b: { p: [0, 0, 0], v: [0, 0, 0], w: [0, 0, 0] }, state: 'serve', last: -1, nb: 0, sv: false, hist: [], bots: {}, t: 0, hand: DB.ppHand || 'right' };
  ppvServe(st);
}
function ppvServerTeam(st) { const V = st.v3, a = st.pts[0], b = st.pts[1], n = a + b; return (a >= 10 && b >= 10 ? n + V.first : (n >> 1) + V.first) % 2; }
function ppvServe(st) {
  const V = st.v3; V.server = ppvServerTeam(st); V.state = 'serve'; V.last = -1; V.nb = 0; V.sv = false; V.st = 0; V.held = V.server === V.me && !V.auto; V.grab = 0; V.toss = -1; V.cd = 0;
  V.b.v = [0, 0, 0]; V.b.w = [0, 0, 0]; V.pred = null; { const B = V.bots[V.server]; if (B && B.p) V.b.p = [B.p[0], B.p[1] + 0.12, B.p[2]]; else if (V.hp) V.b.p = V.hp.slice(); }
  st.vmsg = V.server === V.me ? 'À toi de servir !' : 'Service du robot';
}
function ppvPoint(st, team, why) {
  const V = st.v3; if (V.state === 'dead') return; V.state = 'dead'; V.dt = 1.4; st.vmsg = '';
  GMAP.pingpong.point(st, team, why); st.state = 'v3';
}

/* ---------- physique de la balle (partagée par le jeu et par les prédictions) ---------- */
function ppvPhys(b, h, G, ev) {
  const v = b.v, s = v3len(v), w = b.w;
  const mg = v3x(w, v);
  v[0] += (-PPV.kd * s * v[0] + PPV.kM * mg[0]) * h; v[1] += (-PPV.g - PPV.kd * s * v[1] + PPV.kM * mg[1]) * h; v[2] += (-PPV.kd * s * v[2] + PPV.kM * mg[2]) * h;
  const f = Math.exp(-0.25 * h); w[0] *= f; w[1] *= f; w[2] *= f;
  const p0 = b.p.slice(); b.p = v3add(b.p, v, h); const p = b.p, R = PPV.R;
  /* filet */
  if ((p0[2] - G.zc) * (p[2] - G.zc) <= 0 && Math.abs(p[0]) < G.w / 2 + 0.15 && p[1] > G.top - 0.02) {
    const yn = G.top + G.net;
    if (p[1] < yn - R * 0.3) { p[2] = G.zc + Math.sign(p0[2] - G.zc || 1) * (R + 0.002); v[2] *= -0.12; v[0] *= 0.5; v[1] *= 0.35; ev && ev('net'); }
    else if (p[1] < yn + R) { v[2] *= 0.72; v[1] = Math.abs(v[1]) * 0.5 + 0.5; ev && ev('cord'); }
  }
  /* table : rebond avec frottement, l'effet mord la table (lift qui accélère, coupé qui freine) */
  if (p[1] - R < G.top && v[1] < 0 && p0[1] - R >= G.top - 0.03 && Math.abs(p[0]) <= G.w / 2 + R * 0.5 && p[2] >= G.zF - R * 0.5 && p[2] <= G.zN + R * 0.5) {
    p[1] = G.top + R; const vn = -v[1]; v[1] = vn * PPV.eT;
    const r = [0, -R, 0], uc = v3add([v[0], 0, v[2]], v3x(w, r)), ul = Math.hypot(uc[0], uc[2]);
    if (ul > 1e-6) { let J = (2 / 7) * ul; J = Math.min(J, PPV.muT * (1 + PPV.eT) * vn); const jt = [-uc[0] / ul * J, 0, -uc[2] / ul * J]; v[0] += jt[0]; v[2] += jt[2]; const dw = v3k(v3x(r, jt), 5 / (2 * R * R)); b.w = v3add(w, dw); }
    ev && ev('table', p[2]);
  }
  if (p[1] < G.fy + R) { p[1] = G.fy + R; ev && ev('floor'); }
  else if (Math.abs(p[0]) > 3.5 || Math.abs(p[2] - G.zc) > 5) ev && ev('floor');
}

/* ---------- raquette : repère (X = largeur, Y = manche → palette, Z = normale côté rouge), origine au creux de la main ---------- */
function ppvPadM(gm, a) {
  const X = [gm[0], gm[1], gm[2]], Y = [gm[4], gm[5], gm[6]], Z = [gm[8], gm[9], gm[10]], c = Math.cos(a), s = Math.sin(a);
  const u = v3add(v3k(Y, s), Z, -c), e2 = v3add(v3k(Y, c), Z, s), n = v3k(X, -1);
  return new Float32Array([e2[0], e2[1], e2[2], 0, u[0], u[1], u[2], 0, n[0], n[1], n[2], 0, gm[12], gm[13], gm[14], 1]);
}
function ppvLerpM(A, B, t) { const M = new Float32Array(16); for (let i = 0; i < 16; i++) M[i] = A[i] + (B[i] - A[i]) * t; return M; }
const ppvCol = (M, i) => [M[i * 4], M[i * 4 + 1], M[i * 4 + 2]];
/* collision balle / palette entre deux poses (balayage : même un coup très rapide ne traverse pas) */
function ppvPaddleHit(b, P0, P1, h) {
  const R = PPV.R, T1 = ppvCol(P1, 3), X1 = ppvCol(P1, 0), Y1 = ppvCol(P1, 1), Z1 = ppvCol(P1, 2), C1 = v3add(T1, Y1, PPV.BL);
  const rel = v3sub(b.p, C1), q1 = v3dot(rel, X1), q2 = v3dot(rel, Y1), dn1 = v3dot(rel, Z1);
  if ((q1 / (PPV.BW + R * 0.6)) ** 2 + (q2 / (PPV.BH + R * 0.6)) ** 2 > 1) return 0;
  const T0 = ppvCol(P0, 3), X0 = ppvCol(P0, 0), Y0 = ppvCol(P0, 1), Z0 = ppvCol(P0, 2), C0 = v3add(T0, Y0, PPV.BL), bp0 = v3sub(b.p, v3k(b.v, h)), dn0 = v3dot(v3sub(bp0, C0), Z0);
  const lim = R + PPV.TH / 2; if (!(Math.abs(dn1) < lim || dn0 * dn1 < 0)) return 0;
  const sd = Math.abs(dn0) > 1e-5 ? Math.sign(dn0) : Math.sign(dn1) || 1, nf = v3k(Z1, sd);
  const W1 = v3add(v3add(C1, X1, q1), Y1, q2), W0 = v3add(v3add(C0, X0, q1), Y0, q2), vp = v3k(v3sub(W1, W0), 1 / h);
  const vr = v3sub(b.v, vp), vn = v3dot(vr, nf); if (vn >= 0) return 0;
  const vrn = v3k(nf, vn), vrt = v3sub(vr, vrn), r = v3k(nf, -R), uc = v3add(vrt, v3x(b.w, r)), ul = v3len(uc);
  let vt2 = vrt;
  if (ul > 1e-6) { let J = (2 / 7) * ul; J = Math.min(J, PPV.muP * (1 + PPV.eP) * -vn); const jt = v3k(uc, -J / ul); vt2 = v3add(vrt, jt); b.w = v3add(b.w, v3k(v3x(r, jt), 5 / (2 * R * R))); }
  const e = PPV.eP - Math.min(0.12, -vn * 0.006); b.v = v3add(v3add(vp, vt2), nf, -e * vn); b.p = v3add(W1, nf, lim + 0.001);
  const ws = v3len(b.w); if (ws > 900) b.w = v3k(b.w, 900 / ws);
  return -vn * (1 + e);
}

/* ---------- règles ---------- */
function ppvEvent(st, G, type, z) {
  const V = st.v3; if (V.state !== 'play') { if (V.state === 'serve' && type === 'floor' && V.toss >= 0) ppvServe(st); return; }
  if (type === 'table') {
    const S = ppvSide(V, G, z), H = V.last; V.nb++; fx('pp');
    if (V.sv) { if (V.nb === 1 && S !== H) return ppvPoint(st, 1 - H, 'Faute de service'); if (V.nb === 2 && S === H) return ppvPoint(st, 1 - H, V.netT ? 'Filet !' : 'Faute de service'); if (V.nb === 2 && V.let) { V.let = false; st.vmsg = 'Let : on rejoue'; V.state = 'dead'; V.dt = 1.2; V.replay = 1; return; } if (V.nb >= 3) return ppvPoint(st, H, S === H ? 'Point !' : 'Double rebond !'); }
    else { if (V.nb === 1 && S === H) return ppvPoint(st, 1 - H, V.netT ? 'Filet !' : 'Faute !'); if (V.nb >= 2) return ppvPoint(st, H, 'Double rebond !'); }
    V.pred = null; return;
  }
  if (type === 'net' || type === 'cord') { V.netT = 1; if (type === 'cord' && V.sv && V.nb === 1) V.let = true; return; }
  if (type === 'floor') { const H = V.last, ok = V.sv ? V.nb >= 2 : V.nb >= 1; ppvPoint(st, ok ? H : 1 - H, ok ? 'Point !' : V.netT ? 'Filet !' : 'Dehors !'); }
}
function ppvOnHit(st, G, team, imp) {
  const V = st.v3;
  if (V.state === 'serve') { if (team !== V.server || V.held) return false; V.state = 'play'; V.sv = true; V.last = team; V.nb = 0; V.netT = 0; V.let = false; V.cd = 0.25; st.vmsg = ''; fx('pp'); return true; }
  if (V.state !== 'play') return false;
  if (team === V.last) { if (V.cd > 0) return true; return ppvPoint(st, 1 - team, 'Double touche'), true; }
  const okB = V.sv ? V.nb === 2 : V.nb === 1;
  if (!okB) { const p = V.b.p, over = Math.abs(p[0]) < G.w / 2 && ppvSide(V, G, p[2]) === team && p[2] > G.zF && p[2] < G.zN; if (V.nb === 0 && over) return ppvPoint(st, 1 - team, 'Volée sur la table'), true; if (V.nb === 0) return ppvPoint(st, team, 'Dehors !'), true; }
  V.last = team; V.nb = 0; V.sv = false; V.netT = 0; V.cd = 0.25; V.pred = null; fx(imp > 7 ? 'hit' : 'pp'); return true;
}

/* ---------- robot : se place sur la trajectoire prédite, puis renvoie avec une vraie trajectoire calculée ---------- */
function ppvBotOf(V, team) { if (!V.bots[team]) V.bots[team] = { p: null, sw: 0 }; return V.bots[team]; }
function ppvRest(V, G, team) { const sg = ppvSgn(V, team); return [0, G.top + 0.28, G.zc + sg * (G.d / 2 + 0.38)]; }
function ppvPredict(st, G, team) {
  const V = st.v3, b = { p: V.b.p.slice(), v: V.b.v.slice(), w: V.b.w.slice() }, sg = ppvSgn(V, team); let nb = V.nb, sv = V.sv, onMine = (sv ? nb === 2 : nb === 1) && ppvSide(V, G, b.p[2]) === team, out = null, t = 0, prevVy = b.v[1], dead = false;
  for (let i = 0; i < 400 && !dead; i++) { const h = 1 / 240; t += h;
    ppvPhys(b, h, G, (ty, z) => { if (ty === 'table') { nb++; const S = ppvSide(V, G, z); if (S === team && (sv ? nb === 2 : nb === 1)) onMine = true; else if (onMine) dead = true; } if (ty === 'floor') dead = true; });
    if (onMine && !dead) { const past = sg > 0 ? b.p[2] > G.zN + 0.12 : b.p[2] < G.zF - 0.12; if ((prevVy > 0 && b.v[1] <= 0) || past) { out = { p: b.p.slice(), t }; break; } }
    prevVy = b.v[1]; }
  return out;
}
function ppvSolve(G, p, tgt, T, w, sg) { /* vitesse de départ pour atterrir sur tgt (frein de l'air et effet compris), en passant le filet */
  let v = [(tgt[0] - p[0]) / T, (G.top + PPV.R - p[1]) / T + 0.5 * PPV.g * T, (tgt[2] - p[2]) / T];
  for (let it = 0; it < 14; it++) {
    const b = { p: p.slice(), v: v.slice(), w: w.slice() }; let land = null, netY = 9, t = 0;
    for (let i = 0; i < 600; i++) { const h = 1 / 240; t += h; const z0 = b.p[2]; ppvPhys(b, h, { ...G, net: -1, top: -99 }, null); if ((z0 - G.zc) * (b.p[2] - G.zc) <= 0) netY = b.p[1]; if (b.p[1] <= G.top + PPV.R && b.v[1] < 0 && (b.p[2] - G.zc) * sg < 0) { land = b.p; break; } }
    if (!land) { v[1] -= 0.3; continue; }
    const ex = tgt[0] - land[0], ez = tgt[2] - land[2]; v[0] += ex / t * 0.9; v[2] += ez / t * 0.9;
    if (netY < G.top + G.net + PPV.R + 0.025) v[1] += 0.18; else if (Math.abs(ez) < 0.01 && Math.abs(ex) < 0.01) break;
  }
  return v;
}
function ppvBotShot(st, G, team) {
  const V = st.v3, P = st.players.find((q) => TEAM(q.seat) === team), L = P && P.bot ? P.bot : 3, sg = ppvSgn(V, team), B = ppvBotOf(V, team);
  const T = [0, 0.8, 0.64, 0.52][L] * rnd(0.88, 1.12), spin = [0, 25, 55, 85][L] * rnd(0.4, 1.2), half = G.d / 2;
  let tx = rnd(-0.62, 0.62) * G.w / 2, tz = G.zc - sg * rnd(0.32, 0.86) * half;
  if (Math.random() < [0, 0.13, 0.07, 0.03][L]) { if (Math.random() < 0.5) tz = G.zc - sg * (half + rnd(0.05, 0.3)); else tx = Math.sign(tx || 1) * (G.w / 2 + rnd(0.05, 0.25)); } /* le robot rate aussi */
  const w = [-sg * spin, 0, 0], p = V.b.p.slice();
  V.b.v = ppvSolve(G, p, [tx, 0, tz], T, w, sg); V.b.w = w; B.sw = 1;
  ppvOnHit(st, G, team, 6);
}
function ppvBotServe(st, G, team) {
  const V = st.v3, sg = ppvSgn(V, team), B = ppvBotOf(V, team), P = st.players.find((q) => TEAM(q.seat) === team), L = P && P.bot ? P.bot : 3, p = V.b.p.slice(), cands = [];
  const tx = rnd(-0.5, 0.5) * G.w / 2;
  for (let vz = 2.2; vz <= 5.2; vz += 0.2) for (let vy = -1.8; vy <= 0.6; vy += 0.2) {
    const b = { p: p.slice(), v: [(tx - p[0]) / 0.9, vy, -sg * vz], w: [sg * 30, 0, 0] }; const seq = []; let net = false;
    for (let i = 0; i < 480; i++) { ppvPhys(b, 1 / 240, G, (ty, z) => { if (ty === 'table') seq.push(ppvSide(V, G, z)); if (ty === 'net' || ty === 'cord') net = true; if (ty === 'floor') seq.push(-1); }); if (seq.length >= 2 || net) break; }
    if (!net && seq.length >= 2 && seq[0] === team && seq[1] === 1 - team) cands.push([vz, vy, (tx - p[0]) / 0.9]);
  }
  if (!cands.length) { V.b.v = [0, 2.5, -sg * 3.2]; }
  else { cands.sort((a, b) => a[0] - b[0]); const k = Math.min(cands.length - 1, Math.floor(cands.length * [0, 0.25, 0.5, 0.75][L] * rnd(0.6, 1.2))); const c = cands[k]; V.b.v = [c[2], c[1], -sg * c[0]]; }
  V.b.w = [sg * 30, 0, 0]; B.sw = 1; ppvOnHit(st, G, team, 4);
}
function ppvBotFrame(st, G, team, dt) {
  const V = st.v3, B = ppvBotOf(V, team), rest = ppvRest(V, G, team), P = st.players.find((q) => TEAM(q.seat) === team), L = P && P.bot ? P.bot : 3, sg = ppvSgn(V, team);
  if (!B.p) B.p = rest.slice(); B.sw = Math.max(0, B.sw - dt * 4);
  let tgt = rest;
  if (V.state === 'serve' && V.server === team) { tgt = [rest[0] * 0.5, G.top + 0.2, G.zc + sg * (G.d / 2 + 0.12)]; V.st += dt; if (V.st > 0.4) { V.b.p = [B.p[0], B.p[1] + 0.12 + Math.abs(Math.sin(V.st * 3)) * 0.08, B.p[2] - sg * 0.03]; V.b.v = [0, 0, 0]; } if (V.st > 1.4) { V.b.p = [B.p[0], B.p[1] + 0.04, B.p[2] - sg * 0.04]; ppvBotServe(st, G, team); } }
  else if (V.state === 'play' && V.last !== team) {
    if (!V.pred || V.pred.team !== team || V.pred.age > 0.12) { const pr = ppvPredict(st, G, team); V.pred = { team, age: 0, p: pr ? pr.p : null }; } V.pred.age += dt;
    if (V.pred.p) tgt = [V.pred.p[0], Math.max(G.top + 0.06, V.pred.p[1]), V.pred.p[2] + sg * 0.03];
    const okB = V.sv ? V.nb === 2 : V.nb === 1;
    if (okB && v3len(v3sub(V.b.p, B.p)) < 0.2 && (V.b.p[2] - G.zc) * sg > 0) ppvBotShot(st, G, team);
  }
  const vmax = [0, 2.6, 3.6, 5.2][L], dd = v3sub(tgt, B.p), dl = v3len(dd), st2 = Math.min(dl, vmax * dt);
  if (dl > 1e-4) B.p = v3add(B.p, dd, st2 / dl);
}
function ppvBotM(V, G, team) { /* raquette du robot : face au filet, légèrement fermée, qui « fouette » quand elle frappe */
  const B = ppvBotOf(V, team), sg = ppvSgn(V, team), a = -0.35 - B.sw * 0.9, yaw = sg > 0 ? Math.PI : 0;
  const M = M4.mul(M4.mul(M4.tr(B.p[0], B.p[1], B.p[2]), M4.ry(yaw)), M4.mul(M4.rx(a), M4.tr(0, -PPV.BL, 0)));
  return M;
}

/* ---------- boucle VR : manettes + physique en sous-pas ---------- */
function ppvFrame(frame, s, t) {
  const st = E.st; if (!st || !ppvActive(st)) { if (st && st.v3) { st.v3 = null; VR.hideRay = null; VR.noDot = 0; } return false; }
  if (!st.v3) ppvInit(st);
  const V = st.v3, G = ppvGeo(), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; V.t += dt; V.cd = Math.max(0, V.cd - dt);
  /* manettes : la raquette dans une main (clic du joystick pour changer de main), la balle dans l'autre */
  let pad = null, off = null;
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hand = src.handedness || 'right';
    if (bt(3) && !V['st' + hand]) { V.hand = hand; DB.ppHand = hand; saveDB(); } V['st' + hand] = bt(3);
    const o = { src, m: pose.transform.matrix, trig: bt(0), ay: gp.axes.length > 3 ? gp.axes[3] : gp.axes[1] || 0 };
    if (hand === V.hand) pad = o; else off = o; }
  VR.hideRay = V.hand; VR.noDot = 1;
  if (pad && Math.abs(pad.ay) > 0.5) { DB.ppA = clamp((DB.ppA ?? 0.3) - pad.ay * dt * 0.9, -0.7, 1.3); V.saveA = 1; } else if (V.saveA) { V.saveA = 0; saveDB(); } /* joystick haut / bas : incliner la palette dans la main */
  const Pn = pad ? ppvPadM(pad.m, DB.ppA ?? 0.3) : V.P || null, Pp = V.P || Pn; V.P = Pn;
  /* balle dans l'autre main : appuie sur la gâchette pour la tenir, relâche pour la lancer */
  if (off) { const hp = v3add([off.m[12], off.m[13], off.m[14]], [off.m[4], off.m[5], off.m[6]], 0.035); V.hist.push([t, hp]); while (V.hist.length > 2 && t - V.hist[0][0] > 90) V.hist.shift(); V.hp = hp; V.trig = off.trig; }
  if (st.phase !== 'play') return true;
  if (V.state === 'dead') { V.dt -= dt; if (V.dt <= 0 && !st.over) { if (V.replay) { V.replay = 0; } ppvServe(st); } }
  if (V.state === 'serve' && V.server === V.me && !V.auto) {
    if (V.held) { if (V.hp) V.b.p = V.hp.slice(); V.b.v = [0, 0, 0]; if (V.trig) V.grab = 1;
      if (V.grab && !V.trig && V.hist.length > 1) { const [t0, p0] = V.hist[0], [t1, p1] = V.hist[V.hist.length - 1], k = 1000 / Math.max(1, t1 - t0); let hv = v3k(v3sub(p1, p0), k); const sp = v3len(hv); if (sp > 6) hv = v3k(hv, 6 / sp); V.b.v = hv; V.b.w = [0, 0, 0]; V.held = false; V.toss = 0; st.vmsg = ''; } }
    else { V.toss += dt; if (V.toss > 3.5 || V.b.p[1] < G.top - 0.3) ppvServe(st); }
  }
  for (const tm of [0, 1]) if (tm !== V.me || V.auto) ppvBotFrame(st, G, tm, dt);
  /* physique : sous-pas fins, la raquette est interpolée entre deux images */
  const ballFree = !(V.state === 'serve' && (V.held || (V.server !== V.me && V.st < 1.4)));
  const N = 10, h = dt / N; let imp = 0;
  if (ballFree && dt > 0) for (let i = 1; i <= N; i++) {
    ppvPhys(V.b, h, G, (ty, z) => ppvEvent(st, G, ty, z));
    if (Pn && !V.auto && V.state !== 'dead') { const P0 = ppvLerpM(Pp, Pn, (i - 1) / N), P1 = ppvLerpM(Pp, Pn, i / N), j = ppvPaddleHit(V.b, P0, P1, h); if (j > 0) { imp = Math.max(imp, j); ppvOnHit(st, G, V.me, j); } }
  }
  if (imp && pad) { try { pad.src.gamepad.hapticActuators[0].pulse(clamp(0.25 + imp / 10, 0.25, 1), 28); } catch (e) {} }
  return true;
}

/* ---------- dessin en 3D ---------- */
const PPV_ELL = (rx, ry, cy, n = 36) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);
function ppvDrawPaddle(X, M, red) {
  const { lit, mesh } = X, L = (key, pts, th, z, col, wd) => lit(mesh(key, pts, th), M4.mul(M, M4.tr(0, 0, z)), col, wd);
  const wood = [0.86, 0.66, 0.42, 1], woodD = [0.55, 0.36, 0.2, 1];
  L('ppTape', PPV_ELL(PPV.BW + 0.0008, PPV.BH + 0.0008, PPV.BL), 0.0098, 0, [0.12, 0.14, 0.22, 1]);
  L('ppRub', PPV_ELL(PPV.BW - 0.0004, PPV.BH - 0.0004, PPV.BL), 0.0012, 0.0046, red ? [0.82, 0.08, 0.1, 1] : [0.1, 0.1, 0.12, 1]);
  L('ppRub', PPV_ELL(PPV.BW - 0.0004, PPV.BH - 0.0004, PPV.BL), 0.0012, -0.0046, red ? [0.1, 0.1, 0.12, 1] : [0.82, 0.08, 0.1, 1]);
  for (const z of [0.0058, -0.0058]) L('ppSh', [[-0.016, 0.034], [0.016, 0.034], [0.024, 0.06], [0.009, 0.078], [-0.009, 0.078], [-0.024, 0.06]], 0.0022, z, wood, 1); /* épaulement du manche sur chaque face */
  /* manche arrondi et évasé : sections ovales empilées le long du manche */
  const ov = (w, t) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.7 * w / 2, Math.sign(s) * Math.abs(s) ** 0.7 * t / 2]; });
  const seg = (y0, y1, w, t, col) => lit(mesh('ppO' + w + '_' + t, ov(w, t), 1), M4.mul(M, M4.mul(M4.tr(0, (y0 + y1) / 2, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(1, 1, y1 - y0)))), col, 1);
  seg(0.022, 0.05, 0.026, 0.0215, wood); seg(0.0, 0.022, 0.0255, 0.0215, wood); seg(-0.02, 0.0, 0.0258, 0.022, wood); seg(-0.035, -0.02, 0.027, 0.0228, wood); seg(-0.047, -0.035, 0.029, 0.0235, wood); seg(-0.056, -0.047, 0.0315, 0.024, wood); seg(-0.061, -0.056, 0.03, 0.0228, woodD);
  lit(mesh('ppO0.0268_0.0225', ov(0.0268, 0.0225), 1), M4.mul(M, M4.mul(M4.tr(0, 0.03, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(1, 1, 0.006)))), [0.85, 0.12, 0.14, 1]); /* bague de marque */
}
function ppvTable(X, G) { /* vraie table ITTF : plateau de 25 mm, ceinture métallique, deux moitiés avec pieds en H et roulettes */
  const { lit } = X, T = G.top, blue = [0.08, 0.2, 0.36, 1], steel = [0.16, 0.17, 0.2, 1], ch = [0.7, 0.72, 0.76, 1];
  lit(X.M.box, M4.mul(M4.tr(0, T - 0.0125, G.zc), M4.sc(G.w, 0.025, G.d)), blue);
  for (const sz of [-1, 1]) { const zm = G.zc + sz * G.d / 4;
    for (const sx of [-1, 1]) lit(X.M.box, M4.mul(M4.tr(sx * (G.w / 2 - 0.06), T - 0.055, zm), M4.sc(0.03, 0.06, G.d / 2 - 0.1)), steel);
    for (const zz of [zm - sz * (G.d / 4 - 0.06), zm + sz * (G.d / 4 - 0.08)]) lit(X.M.box, M4.mul(M4.tr(0, T - 0.055, zz), M4.sc(G.w - 0.12, 0.06, 0.03)), steel);
    const zl = G.zc + sz * (G.d / 2 - 0.42), hL = T - 0.085 - G.fy - 0.06;
    for (const sx of [-1, 1]) { lit(X.M.box, M4.mul(M4.tr(sx * (G.w / 2 - 0.2), G.fy + 0.06 + hL / 2, zl), M4.sc(0.05, hL, 0.05)), steel);
      lit(X.M.cyl, M4.mul(M4.tr(sx * (G.w / 2 - 0.2), G.fy + 0.0, zl), M4.sc(0.035, 0.06, 0.035)), [0.08, 0.08, 0.1, 1]);
      lit(X.M.box, M4.mul(M4.tr(sx * (G.w / 2 - 0.2), G.fy + 0.07, zl), M4.sc(0.08, 0.025, 0.08)), ch); }
    lit(X.M.box, M4.mul(M4.tr(0, G.fy + 0.25, zl), M4.sc(G.w - 0.4, 0.035, 0.035)), steel); }
}
function ppvWorld(X) {
  const st = E.st, V = st && st.v3; if (!V) return; const G = ppvGeo(), { lit, shadow } = X; ppvTable(X, G);
  if (V.P) { ppvDrawPaddle(X, V.P, true); const c = v3add(ppvCol(V.P, 3), ppvCol(V.P, 1), PPV.BL); if (Math.abs(c[0]) < G.w / 2 + 0.1 && c[2] > G.zF && c[2] < G.zN + 0.1 && c[1] > G.top) shadow(c[0], G.top + 0.003, c[2], 0.075, 0.075, 0.28 * Math.max(0.15, 1 - (c[1] - G.top) * 1.6)); }
  for (const tm of [0, 1]) if (tm !== V.me || V.auto) { const B = ppvBotOf(V, tm); if (!B.p) continue; ppvDrawPaddle(X, ppvBotM(V, G, tm), false); }
  const b = V.b.p, show = !(V.state === 'serve' && V.server === V.me && !V.hp);
  if (show) { lit(X.M.sph, M4.mul(M4.tr(b[0], b[1], b[2]), M4.sc(PPV.R, PPV.R, PPV.R)), [1, 0.62, 0.2, 1]);
    const onT = Math.abs(b[0]) < G.w / 2 && b[2] > G.zF && b[2] < G.zN && b[1] >= G.top, hy = onT ? G.top : G.fy, hh = b[1] - hy; if (hh >= 0 && hh < 2.5) shadow(b[0], hy + 0.002, b[2], PPV.R * 1.2, PPV.R * 1.2, 0.4 * Math.max(0.12, 1 - hh * 1.5)); }
}
/* surface de la table (texture du dessus) : bleu, lignes blanches, ligne centrale */
function ppvDraw2D(c, st) {
  const SY = E.SY || 1, A = ppvArea(st); c.fillStyle = '#1d2333'; c.fillRect(-200, -200, 1400, 1000 * SY + 400);
  const g = c.createLinearGradient(A[0], A[1], A[2], A[3]); g.addColorStop(0, '#2a7fc4'); g.addColorStop(1, '#1a5f9e'); c.fillStyle = g; c.fillRect(A[0], A[1], A[2] - A[0], A[3] - A[1]);
  c.strokeStyle = '#fff'; c.lineWidth = 6.8; c.strokeRect(A[0] + 3.4, A[1] + 3.4, A[2] - A[0] - 6.8, A[3] - A[1] - 6.8); c.lineWidth = 1.1; c.beginPath(); c.moveTo(500, A[1]); c.lineTo(500, A[3]); c.stroke(); /* ligne médiane : 3 mm ; bords : 2 cm */
}
function ppvArea(st) { const SY = E.SY || 1, hl = 260 * 2.74 / 1.525; return [240, 500 * SY - hl, 760, 500 * SY + hl]; } /* proportions réelles : 2,74 × 1,525 m */

/* ---------- branchement sur le ping-pong existant ---------- */
(function () {
  const PP = GMAP.pingpong; if (!PP) return; const D = PP.vr3d;
  const bu = PP.update, bd = PP.draw, br = PP.round, ba = D.area, bk = D.rackets, bp = D.pieces;
  PP.update = function (st, ...a) { if (st.v3) { if (ppvActive(st)) return; st.v3 = null; if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } this.serve(st); } return bu.call(this, st, ...a); };
  PP.draw = function (c, st) { if (st.v3 && E.xr) return ppvDraw2D(c, st); return bd.call(this, c, st); };
  PP.round = function (st) { br.call(this, st); if (st.v3) ppvServe(st); };
  D.area = (st) => (st.v3 ? ppvArea(st) : ba(st)); D.rackets = (st) => (st.v3 ? [] : bk(st)); D.pieces = (st) => (st.v3 ? [] : bp(st));
  D.onFrame = ppvFrame; D.world = ppvWorld; Object.defineProperty(D, 'noCabinet', { get: () => !!(E.st && E.st.v3), configurable: true }); /* en vraie 3D : la table ITTF dessinée à part */
  D.help = (st) => (st && st.v3 ? ['🏓 Ta raquette est dans ta main', '🎯 Service : gâchette de la main libre pour tenir la balle, relâche en levant la main pour la lancer, puis frappe', '🕹️ Joystick ↕ : incliner la raquette · clic : changer de main'] : null);
})();
