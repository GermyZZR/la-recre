'use strict';
/* ===== Ping-pong : un seul moteur physique 3D pour la 2D, la VR et le jeu en ligne =====
   Balle réelle (40 mm, 2,7 g) : gravité, freinage de l'air, effet Magnus (lift / coupé / latéral), rebonds avec frottement, filet.
   VR (seul contre le robot) : la raquette est DANS la main, la frappe est 100 % physique, la balle se lance de l'autre main au service.
   2D (et VR à plusieurs) : la même physique ; le geste du doigt choisit le coup (direction, vitesse, lift ou coupé). */
const PPV = { R: 0.02, g: 9.81, kd: 0.14, kM: 0.0034, eT: 0.89, muT: 0.22, eP: 0.86, muP: 0.85, BW: 0.0745, BH: 0.0785, BL: 0.128, TH: 0.0048 };
const PPV_G2 = { top: 0.76, w: 1.525, d: 2.74, zc: 0, zN: 1.37, zF: -1.37, fy: 0, net: 0.1525 }; /* table « abstraite » en mètres (2D) */
const PPV_K = { u: 520 / 1.525, v: 760 / 2.74, h: 210 }; /* mètres → unités du plateau 2D (largeur, longueur, hauteur) */
const v3add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], v3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], v3k = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/* lancer de balle de la main libre : on garde le geste le plus montant des 160 dernières ms (la main ralentit au lâcher),
   et si le geste est trop faible, la balle monte quand même (lancer minimal du service) */
function vrToss(hist, vyMin) {
  let best = null; for (let i = 1; i < hist.length; i++) { const [t0, p0] = hist[i - 1], [t1, p1] = hist[i], k = 1000 / Math.max(1, t1 - t0), v = v3k(v3sub(p1, p0), k); if (!best || v[1] > best[1]) best = v; }
  let v = best ? v3k(best, 1.15) : [0, 0, 0]; v[0] *= 0.5; v[2] *= 0.5; if (v[1] < vyMin * 0.7) v[1] = vyMin; if (v[1] > vyMin * 2.6) v[1] = vyMin * 2.6; return v;
}
const v3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], v3len = (a) => Math.hypot(a[0], a[1], a[2]);

/* VR « vraie 3D » : seul contre le robot, vue 3D, sur cet appareil */
function ppvVRSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.players.length === 2 && st.players.filter((p) => !p.bot).length === 1); }
function ppvGeo() { const m = vr3dMap(), D = E.g.vr3d; return { m, top: m.top, w: m.w, d: m.d, zc: m.zc, zN: m.zc + m.d / 2, zF: m.zc - m.d / 2, fy: VR.fy, net: D.net * E.L.k * m.S }; }
function ppvG(st) { return st.v3 && st.v3.vr ? ppvGeo() : PPV_G2; }
/* côté de la table : l'équipe V.me est au bord +z (le joueur VR, ou l'équipe du bas en 2D) */
function ppvSgn(V, team) { return team === V.me ? 1 : -1; }
function ppvSide(V, G, z) { return z > G.zc ? V.me : 1 - V.me; }

function ppvInit(st, vr) {
  const hum = st.players.find((p) => !p.bot), me = vr && hum ? TEAM(hum.seat) : 0;
  const old = st.v3; st.v3 = { vr: !!vr, me, first: old ? old.first : st.srv ?? 0, b: { p: [0, 0, 0], v: [0, 0, 0], w: [0, 0, 0] }, state: 'serve', last: -1, nb: 0, sv: false, hist: [], pads: {}, t: 0, hand: DB.ppHand || 'right', rot: 0 };
  const G = ppvG(st); for (const p of st.players) { const P = ppvPad(st.v3, p.seat); P.p = ppvRest(st, G, p.seat); }
  ppvServe(st);
}
function ppvPad(V, seat) { if (!V.pads[seat]) V.pads[seat] = { p: null, v: [0, 0, 0], sw: 0 }; return V.pads[seat]; }
function ppvServerTeam(st) { const V = st.v3, a = st.pts[0], b = st.pts[1], n = a + b; return (a >= 10 && b >= 10 ? n + V.first : (n >> 1) + V.first) % 2; }
function ppvServe(st) {
  const V = st.v3; V.server = ppvServerTeam(st); const ps = st.players.filter((p) => TEAM(p.seat) === V.server), n = st.pts[0] + st.pts[1];
  V.serverSeat = ps.length ? ps[(n >> 1) % ps.length].seat : 0; V.state = 'serve'; V.last = -1; V.nb = 0; V.sv = false; V.st = 0; V.cd = 0; V.toss = -1; V.grab = 0; V.pred = {};
  const sp = st.players[V.serverSeat], vrMine = V.vr && sp && !sp.bot && !V.auto; V.held = vrMine;
  V.b.v = [0, 0, 0]; V.b.w = [0, 0, 0]; { const P = V.pads[V.serverSeat]; if (vrMine && V.hp) V.b.p = V.hp.slice(); else if (P && P.p) V.b.p = [P.p[0], P.p[1] + 0.12, P.p[2]]; }
  st.vmsg = sp && !sp.bot ? (V.vr ? 'À toi de servir !' : 'À toi de servir : glisse vers le filet') : 'Service du robot';
}
function ppvPoint(st, team, why) {
  const V = st.v3; if (V.state === 'dead') return; V.state = 'dead'; V.dt = 1.4; st.vmsg = '';
  GMAP.pingpong.point(st, team, why);
}

/* ---------- physique de la balle (jeu et prédictions) ---------- */
function ppvPhys(b, h, G, ev) {
  const v = b.v, s = v3len(v), w = b.w, mg = v3x(w, v);
  v[0] += (-PPV.kd * s * v[0] + PPV.kM * mg[0]) * h; v[1] += (-PPV.g - PPV.kd * s * v[1] + PPV.kM * mg[1]) * h; v[2] += (-PPV.kd * s * v[2] + PPV.kM * mg[2]) * h;
  const f = Math.exp(-0.25 * h); w[0] *= f; w[1] *= f; w[2] *= f;
  const p0 = b.p.slice(); b.p = v3add(b.p, v, h); const p = b.p, R = PPV.R;
  if ((p0[2] - G.zc) * (p[2] - G.zc) <= 0 && Math.abs(p[0]) < G.w / 2 + 0.1525 && p[1] > G.top - 0.02) { /* filet */
    const yn = G.top + G.net;
    if (p[1] < yn - R * 0.3) { p[2] = G.zc + Math.sign(p0[2] - G.zc || 1) * (R + 0.002); v[2] *= -0.12; v[0] *= 0.5; v[1] *= 0.35; ev && ev('net'); }
    else if (p[1] < yn + R) { v[2] *= 0.72; v[1] = Math.abs(v[1]) * 0.5 + 0.5; ev && ev('cord'); }
  }
  if (p[1] - R < G.top && v[1] < 0 && p0[1] - R >= G.top - 0.03 && Math.abs(p[0]) <= G.w / 2 + R * 0.5 && p[2] >= G.zF - R * 0.5 && p[2] <= G.zN + R * 0.5) { /* table : l'effet mord */
    p[1] = G.top + R; const vn = -v[1]; v[1] = vn * PPV.eT;
    const r = [0, -R, 0], uc = v3add([v[0], 0, v[2]], v3x(w, r)), ul = Math.hypot(uc[0], uc[2]);
    if (ul > 1e-6) { let J = (2 / 7) * ul; J = Math.min(J, PPV.muT * (1 + PPV.eT) * vn); const jt = [-uc[0] / ul * J, 0, -uc[2] / ul * J]; v[0] += jt[0]; v[2] += jt[2]; b.w = v3add(w, v3k(v3x(r, jt), 5 / (2 * R * R))); }
    ev && ev('table', p[2]);
  }
  if (p[1] < G.fy + R) { p[1] = G.fy + R; ev && ev('floor'); }
  else if (Math.abs(p[0]) > 3.5 || Math.abs(p[2] - G.zc) > 5) ev && ev('floor');
}

/* ---------- raquette VR : repère (X = largeur, Y = manche → palette, Z = normale côté rouge), origine au creux de la main ---------- */
function ppvPadM(gm, a) {
  const X = [gm[0], gm[1], gm[2]], Y = [gm[4], gm[5], gm[6]], Z = [gm[8], gm[9], gm[10]], c = Math.cos(a), s = Math.sin(a);
  const u = v3add(v3k(Y, s), Z, -c), e2 = v3add(v3k(Y, c), Z, s), n = v3k(X, -1);
  return new Float32Array([e2[0], e2[1], e2[2], 0, u[0], u[1], u[2], 0, n[0], n[1], n[2], 0, gm[12], gm[13], gm[14], 1]);
}
function ppvLerpM(A, B, t) { const M = new Float32Array(16); for (let i = 0; i < 16; i++) M[i] = A[i] + (B[i] - A[i]) * t; return M; }
const ppvCol = (M, i) => [M[i * 4], M[i * 4 + 1], M[i * 4 + 2]];
function ppvPaddleHit(b, P0, P1, h) { /* balayage entre deux poses : même un smash ne traverse pas */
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
    const S = ppvSide(V, G, z), H = V.last; V.nb++; fx('pp'); V.pred = {};
    if (V.sv) { if (V.nb === 1 && S !== H) return ppvPoint(st, 1 - H, 'Faute de service'); if (V.nb === 2 && S === H) return ppvPoint(st, 1 - H, V.netT ? 'Filet !' : 'Faute de service'); if (V.nb === 2 && V.let) { V.let = false; st.vmsg = 'Let : on rejoue'; V.state = 'dead'; V.dt = 1.2; return; } if (V.nb >= 3) return ppvPoint(st, H, S === H ? 'Point !' : 'Double rebond !'); }
    else { if (V.nb === 1 && S === H) return ppvPoint(st, 1 - H, V.netT ? 'Filet !' : 'Faute !'); if (V.nb >= 2) return ppvPoint(st, H, 'Double rebond !'); }
    return;
  }
  if (type === 'net' || type === 'cord') { V.netT = 1; if (type === 'cord' && V.sv && V.nb === 1) V.let = true; return; }
  if (type === 'floor') { const H = V.last, ok = V.sv ? V.nb >= 2 : V.nb >= 1; ppvPoint(st, ok ? H : 1 - H, ok ? 'Point !' : V.netT ? 'Filet !' : 'Dehors !'); }
}
function ppvOnHit(st, G, team, imp) {
  const V = st.v3;
  if (V.state === 'serve') { if (team !== V.server || V.held) return false; V.state = 'play'; V.sv = true; V.last = team; V.nb = 0; V.netT = 0; V.let = false; V.cd = 0.25; st.vmsg = ''; fx('pp'); return true; }
  if (V.state !== 'play') return false;
  if (team === V.last) { if (V.cd > 0) return true; ppvPoint(st, 1 - team, 'Double touche'); return true; }
  const okB = V.sv ? V.nb === 2 : V.nb === 1;
  if (!okB) { const p = V.b.p, over = Math.abs(p[0]) < G.w / 2 && ppvSide(V, G, p[2]) === team && p[2] > G.zF && p[2] < G.zN; if (V.nb === 0) { ppvPoint(st, over ? 1 - team : team, over ? 'Volée sur la table' : 'Dehors !'); return true; } }
  V.last = team; V.nb = 0; V.sv = false; V.netT = 0; V.cd = 0.25; V.pred = {}; fx(imp > 7 ? 'hit' : 'pp'); return true;
}

/* ---------- trajectoires calculées (robots, et coups au doigt en 2D) ---------- */
function ppvRest(st, G, seat) { const V = st.v3, tm = TEAM(seat), sg = ppvSgn(V, tm), mates = st.players.filter((q) => TEAM(q.seat) === tm).length, left = seat === 0 || seat === 2;
  return [mates > 1 ? (left ? -0.38 : 0.38) : 0, G.top + 0.26, G.zc + sg * (G.d / 2 + 0.38)]; }
function ppvPredict(st, G, team) {
  const V = st.v3, b = { p: V.b.p.slice(), v: V.b.v.slice(), w: V.b.w.slice() }, sg = ppvSgn(V, team); let nb = V.nb, sv = V.sv, onMine = (sv ? nb === 2 : nb === 1) && ppvSide(V, G, b.p[2]) === team, t = 0, prevVy = b.v[1], dead = false;
  for (let i = 0; i < 400 && !dead; i++) { const h = 1 / 240; t += h;
    ppvPhys(b, h, G, (ty, z) => { if (ty === 'table') { nb++; const S = ppvSide(V, G, z); if (S === team && (sv ? nb === 2 : nb === 1)) onMine = true; else if (onMine) dead = true; } if (ty === 'floor') dead = true; });
    if (onMine && !dead) { const past = sg > 0 ? b.p[2] > G.zN + 0.12 : b.p[2] < G.zF - 0.12; if ((prevVy > 0 && b.v[1] <= 0) || past) return { p: b.p.slice(), t }; }
    prevVy = b.v[1]; }
  return null;
}
function ppvSolve(G, p, tgt, T, w, sg) { /* vitesse de départ pour atterrir sur tgt (air et effet compris), en passant le filet */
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
function ppvShoot(st, G, seat, tx, tz, T, w) { const V = st.v3, sg = ppvSgn(V, TEAM(seat)); V.b.v = ppvSolve(G, V.b.p.slice(), [tx, 0, tz], T, w, sg); V.b.w = w; ppvPad(V, seat).sw = 1; return ppvOnHit(st, G, TEAM(seat), 6); }
function ppvLv(st, seat) { const P = st.players[seat]; return P && P.bot ? P.bot : 3; }
function ppvBotShot(st, G, seat) {
  const V = st.v3, L = ppvLv(st, seat), sg = ppvSgn(V, TEAM(seat)), T = [0, 0.8, 0.64, 0.52][L] * rnd(0.88, 1.12), spin = [0, 25, 55, 85][L] * rnd(0.4, 1.2), half = G.d / 2;
  let tx = rnd(-0.62, 0.62) * G.w / 2, tz = G.zc - sg * rnd(0.32, 0.86) * half;
  if (Math.random() < [0, 0.13, 0.07, 0.03][L]) { if (Math.random() < 0.5) tz = G.zc - sg * (half + rnd(0.05, 0.3)); else tx = Math.sign(tx || 1) * (G.w / 2 + rnd(0.05, 0.25)); } /* le robot rate aussi */
  ppvShoot(st, G, seat, tx, tz, T, [-sg * spin, 0, 0]);
}
function ppvServeShot(st, G, seat, tx, speed) { /* service : rebond chez soi puis chez l'autre, cherché parmi des trajectoires simulées */
  const V = st.v3, team = TEAM(seat), sg = ppvSgn(V, team), p = V.b.p.slice(), cands = [];
  for (let vz = 2.2; vz <= 5.2; vz += 0.2) for (let vy = -1.8; vy <= 0.6; vy += 0.2) {
    const b = { p: p.slice(), v: [(tx - p[0]) / 0.9, vy, -sg * vz], w: [sg * 30, 0, 0] }, seq = []; let net = false, top2 = 0, k2 = 0;
    for (let i = 0; i < 560; i++) { ppvPhys(b, 1 / 240, G, (ty, z) => { if (ty === 'table') seq.push(ppvSide(V, G, z)); if (ty === 'net' || ty === 'cord') net = true; if (ty === 'floor') seq.push(-1); }); if (net || seq.length > 2) break; if (seq.length === 2) { top2 = Math.max(top2, b.p[1] - G.top); if (++k2 > 70) break; } }
    if (!net && seq.length === 2 && seq[0] === team && seq[1] === 1 - team && top2 > 0.14) cands.push([vz, vy, (tx - p[0]) / 0.9]); /* service qui remonte assez pour être rattrapé */
  }
  if (!cands.length) V.b.v = [0, 2.5, -sg * 3.2];
  else { cands.sort((a, b) => a[0] - b[0]); const c = cands[clamp(Math.floor(cands.length * speed), 0, cands.length - 1)]; V.b.v = [c[2], c[1], -sg * c[0]]; }
  V.b.w = [sg * 30, 0, 0]; ppvPad(V, seat).sw = 1; ppvOnHit(st, G, team, 4);
}
/* qui va chercher la balle dans une équipe à deux : celui dont c'est le côté */
function ppvMine(st, seat, x) { const tm = TEAM(seat), mates = st.players.filter((q) => TEAM(q.seat) === tm); if (mates.length < 2) return true; const left = seat === 0 || seat === 2; return left ? x <= 0.05 : x >= -0.05; }
function ppvBotFrame(st, G, seat, dt) {
  const V = st.v3, P = ppvPad(V, seat), team = TEAM(seat), rest = ppvRest(st, G, seat), L = ppvLv(st, seat), sg = ppvSgn(V, team);
  if (!P.p) P.p = rest.slice(); P.sw = Math.max(0, P.sw - dt * 4); let tgt = rest;
  if (V.state === 'serve' && V.serverSeat === seat) { tgt = [rest[0] * 0.5, G.top + 0.2, G.zc + sg * (G.d / 2 + 0.12)]; V.st += dt;
    if (V.st > 0.4) { V.b.p = [P.p[0], P.p[1] + 0.12 + Math.abs(Math.sin(V.st * 3)) * 0.08, P.p[2] - sg * 0.03]; V.b.v = [0, 0, 0]; }
    if (V.st > 1.4) { V.b.p = [P.p[0], P.p[1] + 0.04, P.p[2] - sg * 0.04]; ppvServeShot(st, G, seat, rnd(-0.5, 0.5) * G.w / 2, [0, 0.12, 0.3, 0.5][L] * rnd(0.6, 1.2)); } }
  else if (V.state === 'play' && V.last !== team) {
    let pr = V.pred[team]; if (!pr || pr.age > 0.12) { const q = ppvPredict(st, G, team); pr = V.pred[team] = { age: 0, p: q ? q.p : null }; } pr.age += dt;
    if (pr.p && ppvMine(st, seat, pr.p[0])) tgt = [pr.p[0], Math.max(G.top + 0.06, pr.p[1]), pr.p[2] + sg * 0.03];
    const okB = V.sv ? V.nb === 2 : V.nb === 1;
    if (okB && v3len(v3sub(V.b.p, P.p)) < 0.2 && (V.b.p[2] - G.zc) * sg > 0) ppvBotShot(st, G, seat);
  }
  const vmax = [0, 2.6, 3.6, 5.2][L], dd = v3sub(tgt, P.p), dl = v3len(dd), s2 = Math.min(dl, vmax * dt);
  P.v = dl > 1e-4 ? v3k(dd, s2 / dl / Math.max(dt, 1e-3)) : [0, 0, 0]; if (dl > 1e-4) P.p = v3add(P.p, dd, s2 / dl);
}

/* ---------- joueur au doigt (2D, et VR à plusieurs) : le geste choisit le coup, la balle suit la vraie physique ---------- */
function ppvHuman2D(st, G, seat, t, dt) {
  const V = st.v3, P = ppvPad(V, seat), team = TEAM(seat), sg = ppvSgn(V, team), b = V.b.p; if (!P.p) P.p = ppvRest(st, G, seat); P.sw = Math.max(0, P.sw - dt * 4);
  let tg = null;
  if (t && t.on) { const ty = t.y + (team === 0 ? -RK_OFF : RK_OFF); tg = [(t.x - 500) / PPV_K.u, 0, (ty - 500) / PPV_K.v * (V.me === 0 ? 1 : -1)]; }
  const near = Math.hypot(b[0] - P.p[0], b[2] - P.p[2]) < 0.7 && V.state === 'play';
  const ty = near ? clamp(b[1], G.top + 0.04, G.top + 0.7) : G.top + 0.2; /* la hauteur suit la balle toute seule */
  const old = P.p.slice();
  if (tg) { tg[2] = sg > 0 ? clamp(tg[2], 0.08, G.d / 2 + 1.1) : clamp(tg[2], -G.d / 2 - 1.1, -0.08); tg[0] = clamp(tg[0], -1.6, 1.6); const dx = tg[0] - P.p[0], dz = tg[2] - P.p[2], dl = Math.hypot(dx, dz), mx = 9 * dt, k = dl > mx ? mx / dl : 1; P.p[0] += dx * k; P.p[2] += dz * k; }
  P.p[1] += (ty - P.p[1]) * Math.min(1, dt * 14);
  const nv = v3k(v3sub(P.p, old), 1 / Math.max(dt, 1e-3)); P.v = v3add(v3k(P.v || [0, 0, 0], 0.55), nv, 0.45);
  const fwd = -sg * P.v[2], side = P.v[0];
  if (V.state === 'serve' && V.serverSeat === seat) { V.st += dt; V.b.p = [P.p[0], G.top + 0.32 + Math.abs(Math.sin(V.st * 3)) * 0.1, P.p[2] - sg * 0.05]; V.b.v = [0, 0, 0];
    if (fwd > 1.1 || V.st > 6) ppvServeShot(st, G, seat, clamp(P.p[0] * 0.3 + side * 0.12, -0.6, 0.6), clamp((fwd - 1) / 3, 0.1, 0.95)); return; }
  if (V.state !== 'play' || V.last === team) return;
  const okB = V.sv ? V.nb === 2 : V.nb === 1, dxz = Math.hypot(b[0] - P.p[0], b[2] - P.p[2]), reach = 0.34;
  if (!okB || (b[2] - G.zc) * sg <= 0 || b[1] > G.top + 0.95 || b[1] < G.top - 0.05) return;
  if (dxz > reach) return; if (sg * (b[2] - P.p[2]) < -0.06 && dxz > 0.14) return; /* on frappe quand la balle arrive à la raquette */
  const half = G.d / 2, high = b[1] > G.top + 0.3; let T, w, depth, ef;
  if (high && fwd > 3) { T = 0.3; w = [0, 0, 0]; depth = rnd(0.7, 0.95); ef = 'smash'; }
  else if (fwd > 1.6) { T = clamp(0.74 - (fwd - 1.6) * 0.07, 0.38, 0.74); const s = clamp(30 + fwd * 13, 30, 115); w = [-sg * s, -side * 12, 0]; depth = clamp(0.45 + fwd * 0.09, 0.45, 1.12); ef = 'top'; }
  else { T = 0.82; const back = fwd < 0.35; w = [sg * (back ? 55 : 8), -side * 10, 0]; depth = clamp(0.4 + fwd * 0.2, 0.35, 0.8); ef = back ? 'back' : ''; }
  if (Math.abs(side) > 2.2 && ef !== 'smash') ef = 'side';
  const tx = clamp(b[0] * 0.25 + side * 0.16, -G.w / 2 * 1.2, G.w / 2 * 1.2), tz = G.zc - sg * depth * half;
  if (ppvShoot(st, G, seat, tx, tz, T, w)) { V.ef = ef; V.efT = 1.1; V.efAt = b.slice(); }
}

/* ---------- boucle 2D (et VR à plusieurs) ---------- */
function ppvStep(st, G, dt, touch) {
  const V = st.v3; V.t += dt; V.cd = Math.max(0, V.cd - dt); V.efT = Math.max(0, (V.efT || 0) - dt);
  if (st.phase !== 'play') return;
  if (V.state === 'dead') { V.dt -= dt; if (V.dt <= 0 && !st.over) ppvServe(st); }
  for (const p of st.players) { if (p.bot) ppvBotFrame(st, G, p.seat, dt); else ppvHuman2D(st, G, p.seat, touch && touch[p.seat], dt); }
  const free = V.state !== 'serve', N = 6, h = dt / N;
  if (free && dt > 0) for (let i = 0; i < N; i++) ppvPhys(V.b, h, G, (ty, z) => ppvEvent(st, G, ty, z));
}
/* l'état 3D est projeté dans la représentation du ping-pong 2D (même dessin, même vue 3D à plusieurs) */
function ppvTo2D(st) {
  const V = st.v3, G = PPV_G2, fl = V.me === 0 ? 1 : -1, U = (x) => 500 + x * PPV_K.u, Vv = (z) => 500 + z * fl * PPV_K.v, b = V.b;
  const hgt = Math.max(0, b.p[1] - G.top) * PPV_K.h, sp = Math.hypot(b.w[0], b.w[1], b.w[2]);
  V.rot += sp * 0.002;
  st.ball = Object.assign(st.ball || {}, { x: U(b.p[0]), y: Vv(b.p[2]), z: hgt, vx: b.v[0] * PPV_K.u, vy: b.v[2] * fl * PPV_K.v, vz: b.v[1] * PPV_K.h, s: 0, ef: V.state === 'play' ? (V.ef || (sp > 60 ? (Math.sign(b.w[0]) === Math.sign(b.v[2] || 1) ? 'top' : 'back') : '')) : '', rot: V.rot });
  for (const p of st.players) { const P = V.pads[p.seat]; if (!P || !P.p) continue; p.rx = U(P.p[0]); p.ry = Vv(P.p[2]); p.vx = (P.v ? P.v[0] : 0) * PPV_K.u; p.vy = (P.v ? P.v[2] : 0) * fl * PPV_K.v; }
  st.state = V.state === 'serve' ? 'serve' : V.state === 'dead' ? 'dead' : 'play'; st.server = V.serverSeat;
  st.efx = V.efT > 0 && V.ef ? { ef: V.ef, t: V.efT, x: U(V.efAt[0]), y: Vv(V.efAt[2]) } : null;
}

/* ---------- boucle VR « vraie 3D » : manettes + physique en sous-pas ---------- */
function ppvFrame(frame, s, t) {
  const st = E.st; if (!st || !ppvVRSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  if (!st.v3 || !st.v3.vr) ppvInit(st, true);
  const V = st.v3, G = ppvGeo(), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; V.t += dt; V.cd = Math.max(0, V.cd - dt);
  const meSeat = st.players.find((p) => !p.bot).seat;
  let pad = null, off = null;
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hand = src.handedness || 'right';
    if (bt(3) && !V['st' + hand]) { V.hand = hand; DB.ppHand = hand; saveDB(); } V['st' + hand] = bt(3); /* clic du joystick : la raquette passe dans cette main */
    const o = { src, m: pose.transform.matrix, trig: bt(1) || bt(0), ay: gp.axes.length > 3 ? gp.axes[3] : gp.axes[1] || 0 };
    if (hand === V.hand) pad = o; else off = o; }
  VR.hideRay = V.hand; VR.noDot = 1;
  if (pad && Math.abs(pad.ay) > 0.5) { DB.ppA2 = clamp((DB.ppA2 ?? -0.7) - pad.ay * dt * 0.9, -1.6, 0.8); V.saveA = 1; } else if (V.saveA) { V.saveA = 0; saveDB(); } /* joystick haut / bas : incliner la palette */
  const Pn = pad ? ppvPadM(pad.m, DB.ppA2 ?? -0.7) : V.P || null, Pp = V.P || Pn; V.P = Pn;
  if (off) { const hp = v3add([off.m[12], off.m[13], off.m[14]], [off.m[4], off.m[5], off.m[6]], 0.035); V.hist.push([t, hp]); while (V.hist.length > 2 && t - V.hist[0][0] > 160) V.hist.shift(); V.hp = hp; V.trig = off.trig; }
  if (st.phase !== 'play') return true;
  if (V.state === 'dead') { V.dt -= dt; if (V.dt <= 0 && !st.over) ppvServe(st); }
  if (V.state === 'serve' && V.serverSeat === meSeat && !V.auto) { /* balle dans l'autre main : gâchette pour la tenir, relâche pour la lancer */
    if (V.held) { if (V.hp) V.b.p = V.hp.slice(); V.b.v = [0, 0, 0]; if (V.trig) V.grab = 1;
      if (V.grab && !V.trig && V.hist.length > 1) { const hv = vrToss(V.hist, 2.3); V.b.v = hv; V.b.w = [0, 0, 0]; V.held = false; V.toss = 0; st.vmsg = ''; } }
    else { V.toss += dt; if (V.toss > 3.5 || V.b.p[1] < G.top - 0.3) ppvServe(st); }
  }
  for (const p of st.players) if (p.bot || V.auto) ppvBotFrame(st, G, p.seat, dt);
  const ballFree = !(V.state === 'serve' && (V.held || ((V.serverSeat !== meSeat || V.auto) && V.st < 1.4)));
  const N = 10, h = dt / N; let imp = 0;
  if (ballFree && dt > 0) for (let i = 1; i <= N; i++) {
    ppvPhys(V.b, h, G, (ty, z) => ppvEvent(st, G, ty, z));
    if (Pn && !V.auto && V.state !== 'dead') { const P0 = ppvLerpM(Pp, Pn, (i - 1) / N), P1 = ppvLerpM(Pp, Pn, i / N), j = ppvPaddleHit(V.b, P0, P1, h); if (j > 0) { imp = Math.max(imp, j); ppvOnHit(st, G, V.me, j); } }
  }
  if (imp && pad) { try { pad.src.gamepad.hapticActuators[0].pulse(clamp(0.06 + imp / 45, 0.06, 0.3), 16); /* petit « toc » sec, pas un bourdonnement */ } catch (e) {} }
  return true;
}

/* ---------- dessin en 3D (VR vraie 3D) ---------- */
const PPV_ELL = (rx, ry, cy, n = 96) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);
function ppvDrawPaddle(X, M, red) {
  const { lit, mesh } = X, L = (key, pts, th, z, col, wd) => lit(mesh(key, pts, th), M4.mul(M, M4.tr(0, 0, z)), col, wd);
  const wood = [0.86, 0.66, 0.42, 1], woodD = [0.55, 0.36, 0.2, 1];
  L('ppTape', PPV_ELL(PPV.BW + 0.0008, PPV.BH + 0.0008, PPV.BL), 0.0098, 0, [0.12, 0.14, 0.22, 1]);
  L('ppRub', PPV_ELL(PPV.BW - 0.0004, PPV.BH - 0.0004, PPV.BL), 0.0012, 0.0046, red ? [0.82, 0.08, 0.1, 1] : [0.1, 0.1, 0.12, 1]);
  L('ppRub', PPV_ELL(PPV.BW - 0.0004, PPV.BH - 0.0004, PPV.BL), 0.0012, -0.0046, red ? [0.1, 0.1, 0.12, 1] : [0.82, 0.08, 0.1, 1]);
  for (const z of [0.0058, -0.0058]) L('ppSh', [[-0.016, 0.034], [0.016, 0.034], [0.024, 0.06], [0.009, 0.078], [-0.009, 0.078], [-0.024, 0.06]], 0.0022, z, wood, 1); /* épaulements */
  const ov = (w, t) => Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.7 * w / 2, Math.sign(s) * Math.abs(s) ** 0.7 * t / 2]; });
  const seg = (y0, y1, w, t, col) => lit(mesh('ppO' + w + '_' + t, ov(w, t), 1), M4.mul(M, M4.mul(M4.tr(0, (y0 + y1) / 2, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(1, 1, y1 - y0)))), col, 1);
  seg(0.022, 0.05, 0.026, 0.0215, wood); seg(0.0, 0.022, 0.0255, 0.0215, wood); seg(-0.02, 0.0, 0.0258, 0.022, wood); seg(-0.035, -0.02, 0.027, 0.0228, wood); seg(-0.047, -0.035, 0.029, 0.0235, wood); seg(-0.056, -0.047, 0.0315, 0.024, wood); seg(-0.061, -0.056, 0.03, 0.0228, woodD); /* manche arrondi, évasé */
  lit(mesh('ppO0.0268_0.0225', ov(0.0268, 0.0225), 1), M4.mul(M, M4.mul(M4.tr(0, 0.03, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(1, 1, 0.006)))), [0.85, 0.12, 0.14, 1]); /* bague */
}
function ppvPadMOf(V, G, seat, team) { /* raquette d'un robot : face au filet, légèrement fermée, qui « fouette » en frappant */
  const P = V.pads[seat], sg = ppvSgn(V, team), yaw = sg > 0 ? Math.PI : 0, b = V.b && V.b.p, dx = b ? (b[0] - P.p[0]) * -sg : 0;
  /* coup droit / revers selon le côté de la balle : la raquette s'incline (manche vers le bas et vers l'extérieur), se ferme et fouette en frappant */
  const side = clamp(dx * 6, -1, 1), roll = P.roll = lerp(P.roll || 0, side * 1.05, 0.2), a = -0.55 - P.sw * 1.1;
  return M4.mul(M4.mul(M4.tr(P.p[0], P.p[1], P.p[2]), M4.ry(yaw)), M4.mul(M4.rz(roll), M4.mul(M4.rx(a), M4.tr(0, -PPV.BL, 0))));
}
function ppvTable(X, G) { /* vraie table ITTF : plateau 25 mm, ceinture métallique, deux moitiés aux pieds en H, roulettes */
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
function ppvNet(X, G) { /* filet noir en maille : on voit la table à travers */
  const { lit } = X, nh = G.net, nw = G.w + 0.305, T = G.top, z = G.zc, gl = VR.gl;
  for (const sx of [-1, 1]) { lit(X.M.cyl, M4.mul(M4.tr(sx * nw / 2, T, z), M4.sc(0.008, nh + 0.004, 0.008)), [0.12, 0.14, 0.18, 1]); lit(X.M.box, M4.mul(M4.tr(sx * (G.w / 2 + 0.06), T - 0.015, z), M4.sc(0.13, 0.03, 0.04)), [0.12, 0.14, 0.18, 1]); }
  lit(X.M.box, M4.mul(M4.tr(0, T + nh - 0.006, z), M4.sc(nw, 0.012, 0.004)), [0.98, 0.98, 1, 1]); /* bande blanche */
  if (gl && X.quad) { /* maille noire transparente (texture) : la table reste visible derrière */
    if (!VR.R.ppNetT) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, 1024, 128); c.strokeStyle = 'rgba(0,0,0,0.95)'; c.lineWidth = 2.2;
      for (let x = 0; x <= 1024; x += 9) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); } for (let y = 0; y <= 128; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); VR.R.ppNetT = t; }
    gl.depthMask(false); X.quad(VR.R.ppNetT, M4.mul(M4.tr(0, T + (nh - 0.012) / 2, z), M4.sc(nw, nh - 0.012, 1)), 1); gl.depthMask(true); }
}
function ppvWorld(X) {
  const st = E.st, V = st && st.v3; if (!V || !V.vr) return; const G = ppvGeo(), { lit, shadow } = X; ppvTable(X, G); ppvNet(X, G);
  if (V.P) { ppvDrawPaddle(X, V.P, true); const c = v3add(ppvCol(V.P, 3), ppvCol(V.P, 1), PPV.BL); if (Math.abs(c[0]) < G.w / 2 + 0.1 && c[2] > G.zF && c[2] < G.zN + 0.1 && c[1] > G.top) shadow(c[0], G.top + 0.003, c[2], 0.075, 0.075, 0.28 * Math.max(0.15, 1 - (c[1] - G.top) * 1.6)); }
  for (const p of st.players) if (p.bot || V.auto) { const P = V.pads[p.seat]; if (P && P.p) { ppvDrawPaddle(X, ppvPadMOf(V, G, p.seat, TEAM(p.seat)), false); } } /* seule la raquette du robot (sans personnage) */
  const b = V.b.p, show = !(V.state === 'serve' && V.held && !V.hp);
  if (show) { lit(X.M.sph, M4.mul(M4.tr(b[0], b[1], b[2]), M4.sc(PPV.R, PPV.R, PPV.R)), [1, 0.62, 0.2, 1]);
    const onT = Math.abs(b[0]) < G.w / 2 && b[2] > G.zF && b[2] < G.zN && b[1] >= G.top, hy = onT ? G.top : G.fy, hh = b[1] - hy; if (hh >= 0 && hh < 2.5) shadow(b[0], hy + 0.002, b[2], PPV.R * 1.2, PPV.R * 1.2, 0.4 * Math.max(0.12, 1 - hh * 1.5)); }
}
function ppvDraw2D(c, st) { /* dessus de la table en VR vraie 3D : bleu, lignes de 2 cm, ligne médiane de 3 mm */
  const SY = E.SY || 1, A = ppvArea(st); c.fillStyle = '#1d2333'; c.fillRect(-200, -200, 1400, 1000 * SY + 400);
  const g = c.createLinearGradient(A[0], A[1], A[2], A[3]); g.addColorStop(0, '#2a7fc4'); g.addColorStop(1, '#1a5f9e'); c.fillStyle = g; c.fillRect(A[0], A[1], A[2] - A[0], A[3] - A[1]);
  c.strokeStyle = '#fff'; c.lineWidth = 6.8; c.strokeRect(A[0] + 3.4, A[1] + 3.4, A[2] - A[0] - 6.8, A[3] - A[1] - 6.8); c.lineWidth = 1.1; c.beginPath(); c.moveTo(500, A[1]); c.lineTo(500, A[3]); c.stroke();
}
function ppvArea(st) { const SY = E.SY || 1, hl = 260 * 2.74 / 1.525; return [240, 500 * SY - hl, 760, 500 * SY + hl]; } /* proportions réelles : 2,74 × 1,525 m */

/* ---------- branchement sur le ping-pong ---------- */
(function () {
  const PP = GMAP.pingpong; if (!PP) return; const D = PP.vr3d;
  const bd = PP.draw, br = PP.round, ba = D.area, bk = D.rackets, bp = D.pieces, bf = PP.finish, bs = PP.scoreText;
  const vr = (st) => !!(st && st.v3 && st.v3.vr);
  /* match en manches gagnantes : au début, on choisit 1, 2, 3 ou 5 manches gagnantes (11 points par manche) */
  const SETS = [1, 2, 3, 5];
  PP.finish = function (st, team) {
    st.sets = st.sets || [0, 0]; st.sets[team]++; const n = st.nSets || 1;
    if (st.sets[team] >= n) return bf.call(this, st, team);
    const ws = st.players.filter((p) => TEAM(p.seat) === team); st.why = 'Manche pour ' + ws.map((p) => p.name).join(' & ') + ' ! (' + st.sets[0] + '-' + st.sets[1] + ')'; fx('win');
    st.pts = [0, 0]; st.vmsg = st.why; if (st.v3) { st.v3.first = 1 - st.v3.first; st.v3.dt = 2.6; } st.players.forEach((p) => (p.score = st.sets[TEAM(p.seat)]));
  };
  PP.scoreText = function (st, p) { const t = bs.call(this, st, p); return (st.nSets || 1) > 1 ? (st.sets ? st.sets[TEAM(p.seat)] : 0) + ' · ' + t : t; };
  PP.vrScore = (st) => [0, 1].map((t) => { const ms = st.players.filter((p) => TEAM(p.seat) === t); return { col: SEATS[ms.length ? ms[0].seat : t].c, emo: ms.map((p) => (p.bot ? '🤖' : p.emo)).join(''), score: ((st.nSets || 1) > 1 ? (st.sets ? st.sets[t] : 0) + ' · ' : '') + (st.pts ? st.pts[t] : 0), name: ms.map((p) => (p.bot ? 'Robot' : p.name)).join(' & ') }; });
  PP.update = function (st, dt, pr, held, taps, sticks, flicks, touch) {
    if (st.pick === undefined) { st.sets = [0, 0]; if (ppvVRSim(st) || E.mode === 'guest' || !st.players.some((p) => !p.bot)) { st.pick = 0; st.nSets = DB.ppSets ?? 5; } else { st.pick = 1; st.nSets = DB.ppSets ?? 5; } }
    if (st.pick) { /* écran de choix du nombre de manches */
      for (const t of touch || []) { if (t && t.on && !t._pk) { const i = Math.floor((t.y - 300) / 130); if (i >= 0 && i < SETS.length && Math.abs(t.x - 500) < 330) { st.nSets = SETS[i]; DB.ppSets = st.nSets; saveDB(); st.pick = 0; fx('tick'); } } if (t) t._pk = t.on; }
      if (st.pick) return; }
    const want = ppvVRSim(st); if (!st.v3 || st.v3.vr !== want) ppvInit(st, want);
    if (want) return; /* VR vraie 3D : tout se passe dans la boucle des manettes */
    ppvStep(st, PPV_G2, dt, touch); ppvTo2D(st);
  };
  PP.draw = function (c, st) { if (vr(st) && E.xr) return ppvDraw2D(c, st); bd.call(this, c, st);
    if (st.pick) { const SY = E.SY || 1; c.save(); c.fillStyle = 'rgba(8,12,24,.84)'; c.fillRect(-500, -500, 2000, 1000 * SY + 1000); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 56px ${FONT}`; c.fillText('🏓 Match en combien de manches ?', 500, 210 * SY);
      SETS.forEach((n, i) => { const y = (300 + i * 130) * SY, on = (st.nSets || 5) === n; c.fillStyle = on ? '#2e9e4f' : '#3a7bd5'; c.beginPath(); c.roundRect ? c.roundRect(180, y + 8, 640, 110 * SY, 28) : c.rect(180, y + 8, 640, 110 * SY); c.fill(); c.fillStyle = '#fff'; c.font = `900 46px ${FONT}`; c.fillText(n === 1 ? '1 manche' : n + ' manches gagnantes', 500, y + 8 + 55 * SY); });
      c.font = `700 28px ${FONT}`; c.fillStyle = '#c8d0dc'; c.fillText('11 points par manche, 2 points d’écart', 500, 860 * SY); c.restore(); } };
  PP.round = function (st) { br.call(this, st); if (st.v3) { ppvInit(st, st.v3.vr); if (!st.v3.vr) ppvTo2D(st); } };
  D.area = (st) => (vr(st) ? ppvArea(st) : ba(st)); D.rackets = (st) => (vr(st) ? [] : bk(st)); D.pieces = (st) => (vr(st) ? [] : bp(st));
  D.onFrame = ppvFrame; D.world = ppvWorld; Object.defineProperty(D, 'noCabinet', { get: () => vr(E.st), configurable: true });
  D.help = (st) => (vr(st) ? ['🏆 Match en ' + ((st.nSets || 1) > 1 ? st.nSets + ' manches gagnantes (' + (st.sets ? st.sets[0] + '-' + st.sets[1] : '0-0') + ')' : '1 manche'), '🏓 Ta raquette est dans ta main', '🎯 Service : serre le grip de la main libre pour tenir la balle, lâche-le en levant la main : la balle monte, frappe-la en redescendant', '🕹️ Joystick ↕ : incliner la raquette · clic : changer de main'] : ['👆 Ta raquette suit ton doigt', '🏓 Glisse vers le filet pour frapper : vite = lift, très vite sur balle haute = smash, en reculant = coupé']);
  PP.how = 'Ta raquette suit ton doigt et monte toute seule à la hauteur de la balle. La balle obéit à une vraie physique : air, effets, rebonds. Glisse vers le filet au moment où la balle arrive : vite = balle liftée qui plonge et accélère au rebond, très vite sur une balle haute = SMASH, en reculant = coupé qui freine. Glisse de côté pour viser. Service : glisse vers le filet (rebond chez toi puis chez l’autre). 11 points, 2 d’écart.';
})();
