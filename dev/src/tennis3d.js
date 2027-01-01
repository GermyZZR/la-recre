'use strict';
/* ===== Tennis sur moteur physique 3D (2D, VR, en ligne) =====
   Court réel : 23,77 × 8,23 m (10,97 m en double), carrés de service à 6,40 m, filet 0,914 m au centre et 1,07 m aux poteaux.
   Balle réelle : 6,7 cm, 58 g, freinage de l'air, effet Magnus (lift, slice), rebond sur terre battue avec frottement.
   VR (un seul humain, en simple ou en double avec un robot partenaire) : raquette dans la main, frappe physique,
   service lancé de l'autre main, déplacement au stick (vision resserrée pendant la course), placement automatique en option.
   2D : la même physique ; ton doigt place ton joueur (doigt levé : il court tout seul vers la balle), le geste choisit le coup. */
const TN = { R: 0.0335, g: 9.81, kd: 0.0201, kM: 0.00037, eG: 0.74, muG: 0.62, eR: 0.42, muR: 0.4, BW: 0.135, BH: 0.165, BL: 0.435, TH: 0.016,
  L: 23.77, Ws: 8.23, Wd: 10.97, SV: 6.4, NC: 0.914, NP: 1.07 };
const TN_G2 = { y0: 0, zc: 0 };
const TN_SPEED2D = 1.4; /* en 2D le court est vu de loin et tassé en longueur : le jeu tourne 1,4 × plus vite pour garder du rythme (la VR reste en temps réel) */
/* 2D : mètres → unités du court dessiné (largeur uniforme, longueur par morceaux pour coller aux lignes de service dessinées) */
const TN_U = 720 / TN.Wd, TN_H = 60;
function tnZ2V(z) { const a = Math.abs(z), s = Math.sign(z); const v = a <= TN.SV ? a * (215 / TN.SV) : 215 + (a - TN.SV) * (215 / (TN.L / 2 - TN.SV)); return 500 + s * v; }
function tnV2Z(v) { const d = v - 500, a = Math.abs(d), s = Math.sign(d); return s * (a <= 215 ? a * (TN.SV / 215) : TN.SV + (a - 215) * ((TN.L / 2 - TN.SV) / 215)); }

function tnVRSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st.players.filter((p) => !p.bot).length === 1); }
function tnGeoVR() { return { y0: VR.fy, zc: -0.5 - TN.L / 2 }; }
function tnG(st) { return st.t3 && st.t3.vr ? tnGeoVR() : TN_G2; }
function tnSgn(V, team) { return team === V.me ? 1 : -1; }
function tnSide(V, G, z) { return z > G.zc ? V.me : 1 - V.me; }
function tnW(st) { return st.players.length > 2 ? TN.Wd : TN.Ws; } /* largeur de jeu : double ou simple */
function tnNetH(x) { return TN.NC + (TN.NP - TN.NC) * Math.min(1, Math.abs(x) / (TN.Wd / 2 + 0.914)); }

function tnInit(st, vr) {
  const hum = st.players.find((p) => !p.bot), me = vr && hum ? TEAM(hum.seat) : 0, old = st.t3;
  st.t3 = { vr: !!vr, me, first: old ? old.first : 0, b: { p: [0, 1, 0], v: [0, 0, 0], w: [0, 0, 0] }, state: 'serve', last: -1, nb: 0, sv: false, fault: 0, hist: [], pads: {}, pred: {}, t: 0, hand: DB.ppHand || 'right', rot: 0, mv: [0, 0] };
  tnServe(st, true);
}
function tnPad(V, seat) { if (!V.pads[seat]) V.pads[seat] = { p: null, v: [0, 0, 0], sw: 0, fv: [0, 0] }; return V.pads[seat]; }
function tnServe(st, place) {
  const V = st.t3, G = tnG(st), tg = st.games[0] + st.games[1], np = st.pts[0] + st.pts[1];
  V.server = (V.first + tg) % 2; const ps = st.players.filter((p) => TEAM(p.seat) === V.server); V.serverSeat = ps.length ? ps[Math.floor(tg / 2) % ps.length].seat : 0;
  V.deuce = np % 2 === 0; V.state = 'serve'; V.last = -1; V.nb = 0; V.sv = false; V.st = 0; V.cd = 0; V.toss = -1; V.grab = 0; V.pred = {}; V.let = false;
  const sp = st.players[V.serverSeat], mine = V.vr && sp && !sp.bot && !V.auto; V.held = mine;
  V.b.v = [0, 0, 0]; V.b.w = [0, 0, 0];
  /* tout le monde se replace : serveur derrière la ligne, du bon côté ; relanceur en diagonale ; partenaires au filet */
  for (const p of st.players) { const P = tnPad(V, p.seat); P.p = tnSpot(st, G, p.seat); P.v = [0, 0, 0]; }
  if (V.vr) { const hum = st.players.find((p) => !p.bot); if (hum) { const P = V.pads[hum.seat]; vrSetRig(P.p[0], P.p[2] - (G.zc + TN.L / 2 + 0.5)); } }
  { const P = V.pads[V.serverSeat]; V.b.p = mine && V.hp ? V.hp.slice() : [P.p[0] + 0.3 * tnSgn(V, V.server), G.y0 + 1.0, P.p[2]]; }
  st.vmsg = (V.fault ? '2e balle — ' : '') + (sp && !sp.bot ? 'À toi de servir !' : 'Service du robot');
}
function tnSpot(st, G, seat) { /* positions de départ de chaque point */
  const V = st.t3, tm = TEAM(seat), sg = tnSgn(V, tm), dsd = (V.deuce ? 1 : -1) * sg, base = G.zc + sg * (TN.L / 2 + 0.6), mates = st.players.filter((q) => TEAM(q.seat) === tm);
  if (seat === V.serverSeat) return [dsd * 0.9, G.y0, base];
  if (tm === V.server) return [-dsd * 2.4, G.y0, G.zc + sg * 2.5]; /* partenaire du serveur au filet */
  const recv = mates.length > 1 ? mates[(Math.floor((st.games[0] + st.games[1]) / 2) + (V.deuce ? 0 : 1)) % mates.length].seat : seat;
  if (seat === recv) return [dsd * 2.4, G.y0, base + sg * 0.4]; /* relanceur face au carré visé */
  return [-dsd * 2.4, G.y0, G.zc + sg * (TN.SV + 0.5)];
}
function tnPoint(st, team, why) { const V = st.t3; if (V.state === 'dead') return; V.state = 'dead'; V.dt = 1.6; st.vmsg = ''; V.fault = 0; GMAP.tennis.point(st, team, why); }
function tnFault(st, why) { const V = st.t3; V.fault++; if (V.fault >= 2) { V.fault = 0; return tnPoint(st, 1 - V.server, 'Double faute'); } V.state = 'dead'; V.dt = 1.1; st.vmsg = why; V.refault = 1; }

/* ---------- physique de la balle ---------- */
function tnPhys(b, h, G, ev) {
  const v = b.v, s = v3len(v), w = b.w, mg = v3x(w, v);
  v[0] += (-TN.kd * s * v[0] + TN.kM * mg[0]) * h; v[1] += (-TN.g - TN.kd * s * v[1] + TN.kM * mg[1]) * h; v[2] += (-TN.kd * s * v[2] + TN.kM * mg[2]) * h;
  const f = Math.exp(-0.12 * h); w[0] *= f; w[1] *= f; w[2] *= f;
  const p0 = b.p.slice(); b.p = v3add(b.p, v, h); const p = b.p, R = TN.R;
  if ((p0[2] - G.zc) * (p[2] - G.zc) <= 0 && Math.abs(p[0]) < TN.Wd / 2 + 0.914) { /* filet (plus bas au centre) */
    const hn = G.y0 + tnNetH(p[0]);
    if (p[1] < hn - R * 0.3) { p[2] = G.zc + Math.sign(p0[2] - G.zc || 1) * (R + 0.01); v[2] *= -0.1; v[0] *= 0.4; v[1] *= 0.3; ev && ev('net'); }
    else if (p[1] < hn + R) { v[2] *= 0.7; v[1] = Math.abs(v[1]) * 0.5 + 0.6; ev && ev('cord'); }
  }
  if (p[1] - R < G.y0 && v[1] < 0) { /* rebond sur la terre battue : l'effet mord */
    p[1] = G.y0 + R; const vn = -v[1]; v[1] = vn * TN.eG; if (v[1] < 0.35) v[1] = 0;
    const r = [0, -R, 0], uc = v3add([v[0], 0, v[2]], v3x(w, r)), ul = Math.hypot(uc[0], uc[2]);
    if (ul > 1e-6) { let J = (2 / 7) * ul; J = Math.min(J, TN.muG * (1 + TN.eG) * vn + (v[1] === 0 ? ul * h * 3 : 0)); const jt = [-uc[0] / ul * J, 0, -uc[2] / ul * J]; v[0] += jt[0]; v[2] += jt[2]; b.w = v3add(w, v3k(v3x(r, jt), 5 / (2 * R * R))); }
    if (vn > 0.5) ev && ev('ground', p[0], p[2]);
  }
  if (Math.abs(p[0]) > 25 || Math.abs(p[2] - G.zc) > 32 || (v3len(v) < 0.3 && p[1] < G.y0 + R + 0.01)) ev && ev('far');
}
function tnIn(st, V, G, x, z, team) { /* la balle tombe-t-elle dans le court de l'équipe « team » ? */ const W = tnW(st), sg = tnSgn(V, team); return Math.abs(x) <= W / 2 + TN.R && (z - G.zc) * sg >= -TN.R && (z - G.zc) * sg <= TN.L / 2 + TN.R; }
function tnInBox(st, V, G, x, z) { /* carré de service en diagonale du serveur */
  const sg = tnSgn(V, V.server), dsd = (V.deuce ? 1 : -1) * sg, rel = (z - G.zc) * -sg; return rel >= -TN.R && rel <= TN.SV + TN.R && x * -dsd >= -TN.R && Math.abs(x) <= TN.Ws / 2 + TN.R; }

/* ---------- règles ---------- */
function tnEvent(st, G, type, x, z) {
  const V = st.t3; if (V.state !== 'play') { if (V.state === 'serve' && V.toss >= 0 && type === 'ground') tnServe(st); return; }
  const H = V.last;
  if (type === 'net' || type === 'cord') { V.netT = 1; if (type === 'cord' && V.sv) V.let = true; return; }
  if (type === 'ground') { V.nb++; V.pred = {}; fx('bounce');
    if (V.sv && V.nb === 1) { if (!tnInBox(st, V, G, x, z)) return tnFault(st, V.netT ? 'Filet !' : 'Faute !'); if (V.let) { V.state = 'dead'; V.dt = 1.1; st.vmsg = 'Let : on rejoue'; V.relet = 1; return; } return; }
    if (V.nb === 1) { if (!tnIn(st, V, G, x, z, 1 - H)) return tnPoint(st, 1 - H, V.netT && tnSide(V, G, z) === H ? 'Filet !' : 'Dehors !'); return; }
    return tnPoint(st, H, 'Point !'); }
  if (type === 'far') { if (V.sv && V.nb === 0) return tnFault(st, 'Faute !'); tnPoint(st, V.nb >= 1 ? H : 1 - H, V.nb >= 1 ? 'Point !' : 'Dehors !'); }
}
function tnOnHit(st, G, team, imp) {
  const V = st.t3;
  if (V.state === 'serve') { if (team !== V.server || V.held) return false; V.state = 'play'; V.sv = true; V.last = team; V.nb = 0; V.netT = 0; V.let = false; V.cd = 0.3; st.vmsg = ''; fx('hit'); return true; }
  if (V.state !== 'play') return false;
  if (team === V.last) return V.cd > 0;
  if (tnSide(V, G, V.b.p[2]) !== team) return false; /* on ne frappe pas de l'autre côté du filet */
  if (V.sv && V.nb === 0) { tnPoint(st, 1 - team, 'Retour de volée interdit'); return true; }
  V.last = team; V.nb = 0; V.sv = false; V.netT = 0; V.cd = 0.3; V.pred = {}; fx(imp > 20 ? 'hit' : 'bounce'); return true;
}

/* ---------- trajectoires calculées ---------- */
function tnSolve(G, p, tgt, T, w, sg) {
  let v = [(tgt[0] - p[0]) / T, (G.y0 + TN.R - p[1]) / T + 0.5 * TN.g * T, (tgt[2] - p[2]) / T];
  for (let it = 0; it < 16; it++) {
    const b = { p: p.slice(), v: v.slice(), w: w.slice() }; let land = null, netOk = true, t = 0;
    for (let i = 0; i < 900; i++) { const h = 1 / 200; t += h; const z0 = b.p[2]; tnPhys(b, h, { y0: -99, zc: 1e9 }, null); if ((z0 - G.zc) * (b.p[2] - G.zc) <= 0 && b.p[1] < G.y0 + tnNetH(b.p[0]) + TN.R + 0.12) netOk = false; if (b.p[1] <= G.y0 + TN.R && b.v[1] < 0) { land = b.p; break; } }
    if (!land) { v[1] -= 0.5; continue; }
    const ex = tgt[0] - land[0], ez = tgt[2] - land[2]; v[0] += ex / t * 0.9; v[2] += ez / t * 0.9;
    if (!netOk) v[1] += 0.35; else if (Math.abs(ez) < 0.05 && Math.abs(ex) < 0.05) break;
  }
  return v;
}
function tnShoot(st, G, seat, tx, tz, T, w) { const V = st.t3, sg = tnSgn(V, TEAM(seat)); V.b.v = tnSolve(G, V.b.p.slice(), [tx, 0, tz], T, w, sg); V.b.w = w; tnPad(V, seat).sw = 1; return tnOnHit(st, G, TEAM(seat), 25); }
function tnLv(st, seat) { const P = st.players[seat]; return P && P.bot ? P.bot : 3; }
function tnServeShot(st, G, seat, aim, speed) { /* service : parmi des trajectoires simulées, celles qui tombent dans le carré */
  const V = st.t3, sg = tnSgn(V, V.server), p = V.b.p.slice(), cands = [], dsd = (V.deuce ? 1 : -1) * sg;
  const tx = -dsd * (aim * TN.Ws / 2 * 0.85 + 0.3), tz = G.zc - sg * TN.SV * 0.82;
  for (let sp = 14; sp <= 46; sp += 2) for (let vy = -7; vy <= 3; vy += 0.5) {
    const dir = v3sub([tx, 0, tz], p), dl = Math.hypot(dir[0], dir[2]), b = { p: p.slice(), v: [dir[0] / dl * sp, vy, dir[2] / dl * sp], w: [-sg * 60, 0, 0] }; let ok = false, bad = false;
    for (let i = 0; i < 600 && !ok && !bad; i++) { tnPhys(b, 1 / 200, G, (ty, x, z) => { if (ty === 'net' || ty === 'cord') bad = true; if (ty === 'ground') { if (tnInBox(st, V, G, x, z)) ok = true; else bad = true; } }); }
    if (ok) cands.push([sp, vy, dir[0] / dl, dir[2] / dl]);
  }
  if (!cands.length) { V.b.v = [0, 3, -sg * 12]; }
  else { cands.sort((a, b) => a[0] - b[0]); const c = cands[clamp(Math.floor(cands.length * speed), 0, cands.length - 1)]; V.b.v = [c[2] * c[0], c[1], c[3] * c[0]]; }
  V.b.w = [-sg * 60, 0, 0]; tnPad(V, seat).sw = 1; tnOnHit(st, G, V.server, 30);
}
function tnPredict(st, G, team) { /* où la balle sera confortable à frapper, après son rebond chez nous */
  const V = st.t3, b = { p: V.b.p.slice(), v: V.b.v.slice(), w: V.b.w.slice() }; let nb = V.nb, onMine = nb === 1 && tnSide(V, G, b.p[2]) === team, t = 0, prevVy = b.v[1], dead = false;
  for (let i = 0; i < 700 && !dead; i++) { const h = 1 / 200; t += h;
    tnPhys(b, h, G, (ty, x, z) => { if (ty === 'ground') { nb++; if (nb === 1 && tnSide(V, G, z) === team && tnIn(st, V, G, x, z, team)) onMine = true; else dead = true; } if (ty === 'far') dead = true; });
    if (onMine && !dead && ((prevVy > 0 && b.v[1] <= 0) || (b.v[1] < 0 && b.p[1] < G.y0 + 0.9))) return { p: b.p.slice(), t };
    prevVy = b.v[1]; }
  return null;
}
function tnMine(st, seat, x) { const tm = TEAM(seat), mates = st.players.filter((q) => TEAM(q.seat) === tm); if (mates.length < 2) return true; const left = seat === 0 || seat === 2, me = st.t3.me === tm; return (left === me) ? x <= 0.3 : x >= -0.3; }
/* coup droit ou revers : le côté qui demande le moins de déplacement (léger avantage au coup droit, et on ne change pas d'avis au dernier moment) */
function tnPickSide(P, bx, px, sg) { const fh = bx - 0.7 * sg, bh = bx + 0.7 * sg, cur = P.bh ? -1 : 1, dF = Math.abs(fh - px) - (cur > 0 ? 0.45 : 0.15), dB = Math.abs(bh - px) - (cur < 0 ? 0.3 : 0); P.bh = dB < dF; return P.bh ? bh : fh; }
function tnHitX(P, sg) { return P.p[0] + 0.7 * sg * (P.bh ? -1 : 1); }
function tnBotFrame(st, G, seat, dt) {
  const V = st.t3, P = tnPad(V, seat), team = TEAM(seat), L = tnLv(st, seat), sg = tnSgn(V, team); if (!P.p) P.p = tnSpot(st, G, seat); P.sw = Math.max(0, P.sw - dt * 3);
  let tgt = null;
  if (V.state === 'serve' && V.serverSeat === seat) { V.st += dt; const up = clamp((V.st - 0.6) / 0.5, 0, 1), dn = clamp((V.st - 1.1) / 0.5, 0, 1);
    V.b.p = [P.p[0] + 0.2 * sg, G.y0 + 1.0 + up * 1.6 - dn * 0.3, P.p[2] - sg * 0.2]; V.b.v = [0, 0, 0];
    if (V.st > 1.6) tnServeShot(st, G, seat, rnd(0.15, 0.95), [0, 0.3, 0.55, 0.8][L] * rnd(0.7, 1.15)); }
  else if (V.state === 'play' && V.last !== team) {
    let pr = V.pred[seat]; if (!pr || pr.age > 0.15) { const q = tnPredict(st, G, team); pr = V.pred[seat] = { age: 0, p: q ? q.p : null }; } pr.age += dt;
    if (pr.p && tnMine(st, seat, pr.p[0])) tgt = [tnPickSide(P, pr.p[0], P.p[0], sg), G.y0, pr.p[2] + sg * 0.25];
    const okB = V.nb === 1 && !(V.sv && V.nb === 0), bp = V.b.p, hd = Math.hypot(bp[0] - tnHitX(P, sg), bp[2] - P.p[2]);
    if (okB && hd < 1.25 && bp[1] < G.y0 + 2.6 && (bp[2] - G.zc) * sg > 0) { /* frappe : croisée et profonde, lift selon le niveau */
      const T = [0, 1.45, 1.2, 0.98][L] * rnd(0.88, 1.12), spin = [0, 60, 140, 220][L] * rnd(0.5, 1.2), W = tnW(st);
      let tx = rnd(-0.75, 0.75) * W / 2, tz = G.zc - sg * rnd(0.5, 0.9) * TN.L / 2;
      if (Math.random() < [0, 0.08, 0.05, 0.025][L]) { if (Math.random() < 0.5) tz = G.zc - sg * (TN.L / 2 + rnd(0.15, 0.7)); else tx = Math.sign(tx || 1) * (W / 2 + rnd(0.15, 0.6)); } /* le robot rate parfois, de peu */
      tnShoot(st, G, seat, tx, tz, T, [-sg * spin, 0, 0]); }
  }
  if (!tgt) { const two = st.players.filter((q) => TEAM(q.seat) === team).length > 1; tgt = V.state === 'play' ? [two ? (tnMine(st, seat, -3) ? -2.2 : 2.2) : 0, G.y0, G.zc + sg * (TN.L / 2 + 0.8)] : P.p; }
  const vmax = [0, 4.8, 6.2, 7.6][L], dx = tgt[0] - P.p[0], dz = tgt[2] - P.p[2], dl = Math.hypot(dx, dz), s2 = Math.min(dl, vmax * dt);
  P.v = dl > 1e-3 ? [dx / dl * s2 / dt, 0, dz / dl * s2 / dt] : [0, 0, 0]; if (dl > 1e-3) { P.p[0] += dx / dl * s2; P.p[2] += dz / dl * s2; } P.ph = (P.ph || 0) + s2 * 2.6;
}

/* ---------- joueur au doigt (2D) : le doigt place le joueur ; doigt levé, il court tout seul vers la balle ---------- */
function tnHuman2D(st, G, seat, t, dt) {
  const V = st.t3, P = tnPad(V, seat), team = TEAM(seat), sg = tnSgn(V, team), b = V.b.p; if (!P.p) P.p = tnSpot(st, G, seat); P.sw = Math.max(0, P.sw - dt * 3);
  let tg = null;
  const rdt = dt / (V.ts || 1); /* vitesse du doigt mesurée en temps réel */
  if (t && t.on) { if (P.lt) { P.fv = [P.fv[0] * 0.5 + (t.x - P.lt[0]) / rdt * 0.5, P.fv[1] * 0.5 + (t.y - P.lt[1]) / rdt * 0.5]; } P.lt = [t.x, t.y];
    const ty = t.y + (team === 0 ? -RK_OFF : RK_OFF) * 0.6; tg = [(t.x - 500) / TN_U, 0, tnV2Z(ty) * (V.me === 0 ? 1 : -1)]; }
  else { P.lt = null; P.fv = [P.fv[0] * 0.8, P.fv[1] * 0.8];
    if (V.state === 'play' && V.last !== team) { let pr = V.pred[seat]; if (!pr || pr.age > 0.15) { const q = tnPredict(st, G, team); pr = V.pred[seat] = { age: 0, p: q ? q.p : null }; } pr.age += dt; if (pr.p && tnMine(st, seat, pr.p[0])) tg = [tnPickSide(P, pr.p[0], P.p[0], sg), 0, pr.p[2] + sg * 0.25]; } }
  const fwd = -(team === 0 ? 1 : -1) * P.fv[1], side = P.fv[0];
  if (V.state === 'serve' && V.serverSeat === seat) { V.st += dt; const bob = Math.abs(Math.sin(V.st * 2.5)); V.b.p = [P.p[0] + 0.2 * sg, G.y0 + 1.0 + bob * 1.4, P.p[2] - sg * 0.2]; V.b.v = [0, 0, 0];
    if (fwd > 450 || V.st > 7) tnServeShot(st, G, seat, clamp(0.5 + side / 1500, 0.05, 1), clamp((fwd - 400) / 1400, 0.15, 0.95)); return; }
  if (tg && V.state !== 'serve') { tg[2] = sg > 0 ? clamp(tg[2] - G.zc, 0.6, TN.L / 2 + 6) + G.zc : -clamp(-(tg[2] - G.zc), 0.6, TN.L / 2 + 6) + G.zc; tg[0] = clamp(tg[0], -TN.Wd / 2 - 3, TN.Wd / 2 + 3);
    const dx = tg[0] - P.p[0], dz = tg[2] - P.p[2], dl = Math.hypot(dx, dz), mx = 7.2 * dt, k = dl > mx ? mx / dl : 1; P.p[0] += dx * k; P.p[2] += dz * k; P.v = [dx * k / dt, 0, dz * k / dt]; P.ph = (P.ph || 0) + dl * k * 2.6; } else P.v = [0, 0, 0];
  if (V.state !== 'play' || V.last === team) return;
  if (t && t.on) P.bh = Math.abs(b[0] - (P.p[0] - 0.7 * sg)) < Math.abs(b[0] - (P.p[0] + 0.7 * sg)); /* au doigt : le côté le plus proche de la balle */
  const okB = V.nb === 1 || (V.nb === 0 && !V.sv), hx = tnHitX(P, sg), dxz = Math.hypot(b[0] - hx, b[2] - P.p[2]);
  if (!okB || tnSide(V, G, b[2]) !== team || b[1] > G.y0 + 2.7 || dxz > 1.35) return;
  if (sg * (b[2] - P.p[2]) < -0.2 && dxz > 0.5) return; /* on frappe quand la balle arrive au joueur */
  /* le coup se décide à la vitesse voulue (et non à la durée de vol) : plus le geste est vif, plus la balle part vite, même à la volée */
  const W = tnW(st), high = b[1] > G.y0 + 1.9, volley = V.nb === 0, pw = clamp((fwd - 150) / 1650, 0, 1), hw = W / 2;
  let vh, w, depth, tx, ef;
  const aim = (k) => clamp(b[0] * 0.1 + side / 300, -hw * k, hw * k);
  if (high && fwd > 1100) { vh = 40; w = [0, 0, 0]; depth = rnd(0.55, 0.9); tx = aim(0.9); ef = 'smash'; }
  else if (Math.abs(side) > 1100 && fwd < 450 && Math.abs(side) > fwd * 2.5) { /* geste surtout de côté : amorti croisé, court et près de la ligne */
    vh = 15 + pw * 8; w = [-sg * (volley ? 40 : 200), -side / 60, 0]; depth = volley ? rnd(0.25, 0.4) : rnd(0.32, 0.48); tx = Math.sign(side) * hw * 0.86; ef = 'side'; }
  else if (fwd < -220) { /* doigt tiré vers soi : AMORTI, balle coupée qui tombe juste derrière le filet */
    vh = volley ? 8.5 : 10; w = [sg * 160, -side / 80, 0]; depth = volley ? rnd(0.12, 0.2) : rnd(0.16, 0.26); tx = aim(0.7); ef = 'back'; V.drop = 1; }
  else if (fwd < 120) { vh = volley ? 11 : 13; w = [sg * 120, -side / 60, 0]; depth = volley ? 0.4 : 0.6; tx = aim(0.85); ef = 'back'; }
  else { vh = (volley ? 14 : 15) + pw * (volley ? 24 : 28); w = [-sg * (volley ? 25 : 80 + pw * 180), -side / 60, 0]; depth = volley ? 0.55 + pw * 0.37 : 0.6 + pw * 0.32; tx = aim(0.88); ef = pw > 0.55 && !volley ? 'top' : volley ? '' : 'top'; }
  if (Math.abs(side) > 2400 && ef !== 'side') tx = clamp(tx * 1.25, -hw * 1.05, hw * 1.05); /* viser la ligne : risqué */
  const tz = G.zc - sg * depth * TN.L / 2, T = clamp(Math.hypot(tx - b[0], tz - b[2]) / vh, 0.32, 2);
  if (tnShoot(st, G, seat, tx, tz, T, w)) { V.ef = ef; V.efT = 1.1; V.efAt = b.slice(); }
}
function tnStep(st, G, dt, touch) {
  const V = st.t3; V.t += dt; V.cd = Math.max(0, V.cd - dt); V.efT = Math.max(0, (V.efT || 0) - dt);
  if (st.phase !== 'play') return;
  if (V.state === 'dead') { V.dt -= dt; if (V.dt <= 0 && !st.over) { const keep = V.fault; tnServe(st); V.fault = keep; if (V.fault) st.vmsg = '2e balle'; V.refault = 0; V.relet = 0; } }
  for (const p of st.players) { if (p.bot) tnBotFrame(st, G, p.seat, dt); else tnHuman2D(st, G, p.seat, touch && touch[p.seat], dt); }
  if (V.state !== 'serve' && dt > 0) { const N = 6; for (let i = 0; i < N; i++) tnPhys(V.b, dt / N, G, (ty, x, z) => tnEvent(st, G, ty, x, z)); }
}
function tnTo2D(st) { /* projection dans la représentation du tennis 2D (même dessin, même raquettes) */
  const V = st.t3, fl = V.me === 0 ? 1 : -1, U = (x) => 500 + x * TN_U, Vv = (z) => tnZ2V(z * fl), b = V.b, G = tnG(st), sp = v3len(b.w);
  V.rot += sp * 0.001;
  st.ball = Object.assign(st.ball || {}, { x: U(b.p[0]), y: Vv(b.p[2] - G.zc), z: Math.max(0, b.p[1] - G.y0) * TN_H, vx: b.v[0] * TN_U, vy: b.v[2] * fl * 36, vz: b.v[1] * TN_H, s: 0, ef: V.state === 'play' ? V.ef || '' : '', rot: V.rot });
  for (const p of st.players) { const P = V.pads[p.seat]; if (!P || !P.p) continue; const sg = tnSgn(V, TEAM(p.seat)); p.rx = U(tnHitX(P, sg)); p.ry = Vv(P.p[2] - G.zc); p.vx = P.v[0] * TN_U; p.vy = P.v[2] * fl * 36; }
  st.state = V.state === 'serve' ? 'serve' : V.state === 'dead' ? 'dead' : 'play'; st.server = V.serverSeat;
  st.efx = V.efT > 0 && V.ef ? { ef: V.ef, t: V.efT, x: U(V.efAt[0]), y: Vv(V.efAt[2] - G.zc) } : null;
}

/* ---------- VR : raquette dans la main, service de l'autre main, stick pour courir, placement auto en option ---------- */
function tnRacketM(gm, a) { return ppvPadM(gm, a); }
function tnRacketHit(b, P0, P1, h, k = 1) { /* comme la palette de ping-pong, avec le tamis d'une raquette de tennis */
  const R = TN.R, T1 = ppvCol(P1, 3), X1 = ppvCol(P1, 0), Y1 = ppvCol(P1, 1), Z1 = ppvCol(P1, 2), C1 = v3add(T1, Y1, TN.BL);
  const rel = v3sub(b.p, C1), q1 = v3dot(rel, X1), q2 = v3dot(rel, Y1), dn1 = v3dot(rel, Z1);
  if ((q1 / ((TN.BW + R * 0.5) * k)) ** 2 + (q2 / ((TN.BH + R * 0.5) * k)) ** 2 > 1) return 0;
  const T0 = ppvCol(P0, 3), X0 = ppvCol(P0, 0), Y0 = ppvCol(P0, 1), Z0 = ppvCol(P0, 2), C0 = v3add(T0, Y0, TN.BL), dn0 = v3dot(v3sub(v3sub(b.p, v3k(b.v, h)), C0), Z0);
  const lim = R + TN.TH / 2; if (!(Math.abs(dn1) < lim || dn0 * dn1 < 0)) return 0;
  const sd = Math.abs(dn0) > 1e-5 ? Math.sign(dn0) : Math.sign(dn1) || 1, nf = v3k(Z1, sd);
  const W1 = v3add(v3add(C1, X1, q1), Y1, q2), W0 = v3add(v3add(C0, X0, q1), Y0, q2), vp = v3k(v3sub(W1, W0), 1 / h);
  const vr = v3sub(b.v, vp), vn = v3dot(vr, nf); if (vn >= 0) return 0;
  const vrn = v3k(nf, vn), vrt = v3sub(vr, vrn), r = v3k(nf, -R), uc = v3add(vrt, v3x(b.w, r)), ul = v3len(uc); let vt2 = vrt;
  if (ul > 1e-6) { let J = (2 / 7) * ul; J = Math.min(J, TN.muR * (1 + TN.eR) * -vn); const jt = v3k(uc, -J / ul); vt2 = v3add(vrt, jt); b.w = v3add(b.w, v3k(v3x(r, jt), 5 / (2 * R * R))); }
  b.v = v3add(v3add(vp, vt2), nf, -TN.eR * vn); b.p = v3add(W1, nf, lim + 0.002); const ws = v3len(b.w); if (ws > 400) b.w = v3k(b.w, 400 / ws);
  return -vn * (1 + TN.eR);
}
/* aide à la frappe (VR) : ta direction et ta puissance sont gardées, la trajectoire est recalculée pour rester dans le court.
   Un coup vraiment raté (balle qui repart vers toi, trop molle) reste raté. */
function tnAssist(st, G) {
  const V = st.t3, sg = tnSgn(V, V.me), b = V.b, v = b.v, fwd = -sg * v[2], hs = Math.hypot(v[0], v[2]);
  if (fwd < 3) return; const W = tnW(st), hw = W / 2, pw = clamp((hs - 8) / 32, 0, 1), dirx = v[0] / Math.max(fwd, 1);
  let tx, tz, vh, w = b.w.slice(); const ws = v3len(w); if (ws > 260) w = v3k(w, 260 / ws);
  if (V.sv) { const dsd = (V.deuce ? 1 : -1) * sg; tz = G.zc - sg * TN.SV * 0.72; const raw = b.p[0] + dirx * Math.abs(tz - b.p[2]); tx = -dsd > 0 ? clamp(raw, 0.35, TN.Ws / 2 * 0.85) : clamp(raw, -TN.Ws / 2 * 0.85, -0.35); vh = 16 + pw * 22; }
  else if (hs < 11 && w[0] * sg > 40) { tz = G.zc - sg * rnd(0.16, 0.26) * TN.L / 2; tx = clamp(b.p[0] + dirx * Math.abs(tz - b.p[2]), -hw * 0.7, hw * 0.7); vh = 9.5; } /* geste lent et coupé : amorti */
  else { tz = G.zc - sg * (0.5 + pw * 0.4) * TN.L / 2; tx = clamp(b.p[0] + dirx * Math.abs(tz - b.p[2]), -hw * 0.88, hw * 0.88); vh = 14 + pw * 26; }
  const T = clamp(Math.hypot(tx - b.p[0], tz - b.p[2]) / vh, 0.35, 2); b.v = tnSolve(G, b.p.slice(), [tx, 0, tz], T, w, sg); b.w = w;
}
function tnFrame(frame, s, t) {
  const st = E.st; if (!st || !tnVRSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; VR.vig = 0; } return false; }
  if (!st.t3 || !st.t3.vr) tnInit(st, true);
  const V = st.t3, G = tnGeoVR(), dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; V.t += dt; V.cd = Math.max(0, V.cd - dt); V.efT = Math.max(0, (V.efT || 0) - dt);
  const me = st.players.find((p) => !p.bot), meSeat = me.seat, P = tnPad(V, meSeat), sgm = tnSgn(V, V.me);
  let pad = null, off = null, head = null; { const vp = frame.getViewerPose(VR.ref); if (vp) head = vp.transform ? vp.transform.matrix : vp.views && vp.views[0] && vp.views[0].transform.matrix; }
  for (const src of s.inputSources) { if (!src.gamepad || !(src.gripSpace || src.targetRaySpace)) continue; const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hand = src.handedness || 'right';
    if (bt(3) && !V['st' + hand]) { V.hand = hand; DB.ppHand = hand; saveDB(); } V['st' + hand] = bt(3);
    const o = { src, m: pose.transform.matrix, trig: bt(1) || bt(0), ax: gp.axes.length > 3 ? gp.axes[2] : gp.axes[0] || 0, ay: gp.axes.length > 3 ? gp.axes[3] : gp.axes[1] || 0, X: bt(4), B: hand === 'right' && bt(5) };
    if (hand === V.hand) pad = o; else off = o; }
  VR.hideRay = V.hand; VR.noDot = 1;
  /* X : placement automatique oui / non */
  if (pad && pad.B && !V.btB) { DB.tnAssist = (DB.tnAssist ?? 1) ? 0 : 1; saveDB(); V.asMsg = 1.6; } V.btB = pad && pad.B; V.asMsg = Math.max(0, (V.asMsg || 0) - dt);
  if (off && off.X && !V.btX) { DB.tnAuto = (DB.tnAuto ?? 1) ? 0 : 1; saveDB(); V.autoMsg = 1.6; } V.btX = off && off.X; V.autoMsg = Math.max(0, (V.autoMsg || 0) - dt);
  /* stick de la main libre : courir, dans la direction du regard */
  let mvx = 0, mvz = 0; const stick = off ? [off.ax, off.ay] : [0, 0];
  if (Math.hypot(stick[0], stick[1]) > 0.18 && head) { const fx2 = -head[8], fz2 = -head[10], fl = Math.hypot(fx2, fz2) || 1, fxn = fx2 / fl, fzn = fz2 / fl; mvx = (fxn * -stick[1] - fzn * stick[0]) * 5.2; mvz = (fzn * -stick[1] + fxn * stick[0]) * 5.2; }
  else if ((DB.tnAuto ?? 1) && V.state === 'play' && V.last !== V.me) { let pr = V.pred.me; if (!pr || pr.age > 0.15) { const q = tnPredict(st, G, V.me); pr = V.pred.me = { age: 0, p: q ? q.p : null }; } pr.age += dt;
    if (pr.p && head) { const side = V.hand === 'left' ? -1 : 1, hx0 = head[12], Pv = V.vrSide || (V.vrSide = {}), fh = pr.p[0] - side * 0.65 * sgm, bh = pr.p[0] + side * 0.6 * sgm, dF = Math.abs(fh - hx0) - (Pv.bh ? 0.15 : 0.45), dB = Math.abs(bh - hx0) - (Pv.bh ? 0.3 : 0); Pv.bh = dB < dF; const tx = Pv.bh ? bh : fh, tz = pr.p[2] + 0.35 * sgm, hx = head[12], hz = head[14], dx = tx - hx, dz = tz - hz, dl = Math.hypot(dx, dz); if (dl > 0.15) { const sp = Math.min(6, dl * 4); mvx = dx / dl * sp; mvz = dz / dl * sp; } } }
  V.mv = [V.mv[0] + (mvx - V.mv[0]) * Math.min(1, dt * 8), V.mv[1] + (mvz - V.mv[1]) * Math.min(1, dt * 8)];
  const spd = Math.hypot(V.mv[0], V.mv[1]); if (spd > 0.05) { const r = VR.rig || [0, 0]; vrSetRig(r[0] + V.mv[0] * dt, r[1] + V.mv[1] * dt); }
  VR.vig = clamp(spd / 4, 0, 0.85) * (DB.tnVig === 0 ? 0 : 1);
  if (head) { P.p = [head[12], G.y0, head[14]]; }
  if (pad && Math.abs(pad.ay) > 0.6) { DB.tnA3 = clamp((DB.tnA3 ?? -0.45) - pad.ay * dt * 0.9, -1.5, 0.8); V.saveA = 1; } else if (V.saveA) { V.saveA = 0; saveDB(); }
  const Pn = pad ? tnRacketM(pad.m, DB.tnA3 ?? -0.45) : V.P || null, Pp = V.P || Pn; V.P = Pn;
  if (off) { const hp = v3add([off.m[12], off.m[13], off.m[14]], [off.m[4], off.m[5], off.m[6]], 0.05); V.hist.push([t, hp]); while (V.hist.length > 2 && t - V.hist[0][0] > 160) V.hist.shift(); V.hp = hp; V.trig = off.trig; }
  st.vmsg = V.asMsg > 0 ? ((DB.tnAssist ?? 1) ? 'Aide à la frappe : oui' : 'Aide à la frappe : non') : V.autoMsg > 0 ? ((DB.tnAuto ?? 1) ? 'Placement automatique : oui' : 'Placement automatique : non') : st.vmsg && (st.vmsg.startsWith('Placement') || st.vmsg.startsWith('Aide')) ? '' : st.vmsg;
  if (st.phase !== 'play') return true;
  if (V.state === 'dead') { V.dt -= dt; if (V.dt <= 0 && !st.over) { const keep = V.fault; tnServe(st); V.fault = keep; if (keep) st.vmsg = '2e balle'; } }
  if (V.state === 'serve' && V.serverSeat === meSeat) {
    if (V.held) { if (V.hp) V.b.p = V.hp.slice(); V.b.v = [0, 0, 0]; if (V.trig) V.grab = 1;
      if (V.grab && !V.trig && V.hist.length > 1) { const hv = vrToss(V.hist, 4.2); V.b.v = hv; V.b.w = [0, 0, 0]; V.held = false; V.toss = 0; st.vmsg = ''; } }
    else { V.toss += dt; if (V.toss > 4) tnServe(st); }
  }
  for (const p of st.players) if (p.bot) tnBotFrame(st, G, p.seat, dt);
  const free = !(V.state === 'serve' && (V.held || V.serverSeat !== meSeat));
  const N = 12, h = dt / N; let imp = 0;
  if (free && dt > 0) for (let i = 1; i <= N; i++) {
    tnPhys(V.b, h, G, (ty, x, z) => tnEvent(st, G, ty, x, z));
    if (Pn && V.state !== 'dead') { const P0 = ppvLerpM(Pp, Pn, (i - 1) / N), P1 = ppvLerpM(Pp, Pn, i / N), j = tnRacketHit(V.b, P0, P1, h, (DB.tnAssist ?? 1) ? 1.35 : 1); if (j > 0) { if (tnOnHit(st, G, V.me, j)) { imp = Math.max(imp, j); if (DB.tnAssist ?? 1) tnAssist(st, G); } } }
  }
  if (imp && pad) { try { pad.src.gamepad.hapticActuators[0].pulse(clamp(0.1 + imp / 140, 0.1, 0.38), 22); } catch (e) {} }
  return true;
}

/* ---------- dessin 3D : court, filet, joueurs, raquettes, balle ---------- */
function tnDrawRacket(X, M, col) { vrTennisRacket(X, M, col, [0.95, 0.95, 0.97, 1]); }
function tnClayTex() { return vrTexOnce('tnClay', 512, 512, (c, w, h) => { c.fillStyle = '#c2693c'; c.fillRect(0, 0, w, h); vrNoise(c, w, h, 9000, '120,50,25', 0.05, 0.25, 1, 3, 5); vrNoise(c, w, h, 6000, '235,150,100', 0.05, 0.2, 1, 2, 9); for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(90,40,20,${0.03 + 0.03 * Math.sin(y * 0.7)})`; c.fillRect(0, y, w, 1); } }, true); }
function tnCrowdTex() { return vrTexOnce('tnCrowd', 1024, 256, (c, w, h) => { c.fillStyle = '#2b3340'; c.fillRect(0, 0, w, h); let sd = 11; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const tops = ['#e63946', '#f1faee', '#a8dadc', '#457b9d', '#1d3557', '#ffb703', '#fb8500', '#8ecae6', '#2a9d8f', '#e9c46a', '#f4a261', '#ffffff', '#6a4c93'], skins = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
  for (let row = 0; row < 8; row++) for (let i = 0; i < 64; i++) { const x = i * 16 + (row % 2) * 8 + r() * 4, y = 20 + row * 30 + r() * 3; c.fillStyle = tops[Math.floor(r() * tops.length)]; c.fillRect(x, y + 9, 12, 16); c.fillStyle = skins[Math.floor(r() * skins.length)]; c.beginPath(); c.arc(x + 6, y + 5, 5, 0, TAU); c.fill(); if (r() < 0.2) { c.fillStyle = tops[Math.floor(r() * tops.length)]; c.fillRect(x + 1, y - 1, 10, 3); } } }); }
function tnBannerTex() { return vrTexOnce('tnBanner', 1024, 128, (c, w, h) => { c.fillStyle = '#0f4d32'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.92)'; c.font = `900 64px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k < 2; k++) c.fillText('LA RÉCRÉ OPEN', 256 + k * 512, 66); }, true); }
const TN_SKIN = [[0.93, 0.76, 0.62, 1], [0.78, 0.57, 0.42, 1], [0.55, 0.38, 0.26, 1], [0.98, 0.84, 0.72, 1]], TN_HAIR = [[0.2, 0.13, 0.08, 1], [0.08, 0.06, 0.05, 1], [0.6, 0.45, 0.2, 1], [0.35, 0.2, 0.1, 1]];
function tnWorld(X) {
  const st = E.st, V = st && st.t3; if (!V) return; const { lit, shadow, quad } = X, Gv = tnGeoVR(), G = tnG(st), dz = V.vr ? 0 : Gv.zc - G.zc, dy = V.vr ? 0 : Gv.y0 - G.y0, y0 = Gv.y0, zc = Gv.zc;
  const line = [0.97, 0.96, 0.92, 1], PW = TN.Wd + 7.3, PL = TN.L + 12.8;
  /* terre battue texturée (reçoit les ombres), bordure de la zone de jeu */
  quad(tnClayTex(), M4.mul(M4.tr(0, y0 + 0.001, zc), M4.mul(M4.rx(-Math.PI / 2), M4.sc(PW, PL, 1))), 1, 1, [PW / 2.2, PL / 2.2]);
  lit(X.M.box, M4.mul(M4.tr(0, y0 - 0.03, zc), M4.sc(PW + 0.3, 0.06, PL + 0.3)), [0.55, 0.28, 0.15, 1]);
  const ln = (x, z, w, d) => lit(X.M.box, M4.mul(M4.tr(x, y0 + 0.002, z), M4.sc(w, 0.004, d)), line, 0, [0.05, 4]);
  for (const sx of [-1, 1]) { ln(sx * TN.Wd / 2, zc, 0.05, TN.L); ln(sx * TN.Ws / 2, zc, 0.05, TN.L); }
  for (const sz of [-1, 1]) { ln(0, zc + sz * (TN.L / 2 - 0.05), TN.Wd, 0.1); ln(0, zc + sz * TN.SV, TN.Ws, 0.05); ln(0, zc + sz * (TN.L / 2 - 0.15), 0.05, 0.1); }
  ln(0, zc, 0.05, TN.SV * 2);
  /* filet : poteaux verts, câble, bande blanche, sangle, maille */
  const nw = TN.Wd + 1.828; for (const sx of [-1, 1]) { lit(X.M.cyl, M4.mul(M4.tr(sx * nw / 2, y0, zc), M4.sc(0.045, TN.NP + 0.03, 0.045)), [0.1, 0.32, 0.2, 1], 0, [0.4, 30]); lit(X.M.box, M4.mul(M4.tr(sx * nw / 2, y0 + TN.NP - 0.1, zc + 0.05), M4.sc(0.05, 0.08, 0.06)), [0.1, 0.1, 0.1, 1]); }
  for (const sx of [-1, 1]) { const x0 = sx * nw / 2, y_0 = TN.NP, y_1 = TN.NC, L = Math.hypot(x0, y_0 - y_1); lit(X.M.box, M4.mul(M4.tr(x0 / 2, y0 + (y_0 + y_1) / 2 - 0.03, zc), M4.mul(M4.rz(Math.atan2(y_1 - y_0, -x0)), M4.sc(L, 0.06, 0.012))), line); }
  lit(X.M.box, M4.mul(M4.tr(0, y0 + TN.NC / 2, zc), M4.sc(0.05, TN.NC, 0.014)), line);
  if (VR.R && VR.R.netT) { const R = VR.R; for (const sx of [-1, 1]) quad(R.netT, M4.mul(M4.tr(sx * nw / 4, y0 + (TN.NC + TN.NP) / 4 - 0.02, zc), M4.sc(nw / 2, (TN.NC + TN.NP) / 2 - 0.04, 1)), 1); }
  /* bâches vertes avec le nom du tournoi, tribunes et public, chaise d'arbitre */
  const fz = PL / 2, fx3 = PW / 2;
  for (const [x, z, w, ry] of [[0, zc - fz, PW, 0], [0, zc + fz, PW, Math.PI], [-fx3, zc, PL, Math.PI / 2], [fx3, zc, PL, -Math.PI / 2]]) {
    lit(X.M.box, M4.mul(M4.tr(x, y0 + 1.1, z), M4.mul(M4.ry(ry), M4.sc(w, 2.2, 0.05))), [0.06, 0.3, 0.19, 1]);
    quad(tnBannerTex(), M4.mul(M4.tr(x, y0 + 0.55, z), M4.mul(M4.ry(ry), M4.mul(M4.tr(0, 0, 0.03), M4.sc(w * 0.98, 0.7, 1)))), 1, 0, [-Math.round(w / 8), 1]); }
  for (const side of [-1, 1]) { /* tribunes sur les côtés : gradins en béton, public */
    for (let r = 0; r < 8; r++) { const x = side * (fx3 + 0.6 + r * 0.8), y = y0 + 0.5 + r * 0.42; lit(X.M.box, M4.mul(M4.tr(x, y / 2 + y0 / 2, zc), M4.sc(0.8, y - y0 + 0.02, PL * 0.92)), [0.55, 0.56, 0.6, 1]); }
    quad(tnCrowdTex(), M4.mul(M4.tr(side * (fx3 + 3.4), y0 + 2.45, zc), M4.mul(M4.ry(-side * Math.PI / 2), M4.mul(M4.rx(side * 0 - 0.48), M4.sc(PL * 0.9, 3.9, 1)))), 1); }
  { const cx = -(nw / 2 + 0.9); /* chaise d'arbitre */
    for (const [ox, oz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) lit(X.M.cyl, M4.mul(M4.tr(cx + ox, y0, zc + oz), M4.sc(0.025, 1.8, 0.025)), [0.12, 0.35, 0.22, 1]);
    lit(X.M.box, M4.mul(M4.tr(cx, y0 + 1.85, zc), M4.sc(0.7, 0.08, 0.7)), [0.12, 0.35, 0.22, 1]); lit(X.M.box, M4.mul(M4.tr(cx - 0.32, y0 + 2.2, zc), M4.sc(0.06, 0.7, 0.7)), [0.12, 0.35, 0.22, 1]);
    vrHuman(X, { x: cx, y: y0 + 1.0, z: zc, yaw: Math.PI / 2, shirt: [0.15, 0.2, 0.35, 1], shorts: [0.2, 0.22, 0.28, 1], skin: TN_SKIN[1], run: 0 }); }
  /* joueurs */
  for (const p of st.players) { const P = V.pads[p.seat]; if (!P || !P.p) continue; if (V.vr && !p.bot) continue; const sg = tnSgn(V, TEAM(p.seat)), c = vrHex(SEATS[p.seat].c);
    const x = P.p[0], z = P.p[2] + dz, yb = P.p[1] + dy, run = Math.hypot(P.v[0], P.v[2]) / 5;
    const hand = vrHuman(X, { x, y: yb, z, yaw: sg > 0 ? Math.PI : 0, shirt: [...c, 1], shorts: [0.96, 0.96, 0.98, 1], skin: TN_SKIN[p.seat % 4], hair: TN_HAIR[p.seat % 4], run, ph: P.ph || 0, sw: P.sw, bh: P.bh });
    if (hand) tnDrawRacket(X, M4.mul(hand, M4.tr(0, -0.02, 0)), [...c.map((v) => v * 0.6), 1]); }
  if (V.vr && V.P) tnDrawRacket(X, V.P, [0.75, 0.1, 0.16, 1]);
  const b = V.b.p, show = !(V.state === 'serve' && V.held && !V.hp);
  if (show) { const bx = b[0], by = b[1] + dy, bz = b[2] + dz; lit(X.M.sph, M4.mul(M4.tr(bx, by, bz), M4.sc(TN.R, TN.R, TN.R)), [0.86, 0.95, 0.22, 1], 0, [0.05, 6]); const hh = by - y0; if (hh < 6) shadow(bx, y0 + 0.004, bz, TN.R * 1.3, TN.R * 1.3, 0.45 * Math.max(0.15, 1 - hh * 0.4)); }
}

/* ---------- branchement sur le tennis ---------- */
(function () {
  const TG = GMAP.tennis; if (!TG) return; const C = RK.tennis; C.court = [500 - TN.Ws / 2 * TN_U, 70, 500 + TN.Ws / 2 * TN_U, 930]; /* lignes de simple à la bonne largeur */
  const br = TG.round;
  TG.update = function (st, dt, pr, held, taps, sticks, flicks, touch) {
    const want = tnVRSim(st); if (!st.t3 || st.t3.vr !== want) tnInit(st, want);
    if (want) return;
    st.t3.ts = TN_SPEED2D; tnStep(st, TN_G2, dt * TN_SPEED2D, touch); tnTo2D(st);
  };
  TG.round = function (st) { br.call(this, st); if (st.t3) { tnInit(st, st.t3.vr); if (!st.t3.vr) tnTo2D(st); } };
  TG.vr3d = { outdoor: true, noSurface: true, noCabinet: true, width: 1.2, top: 0, onFrame: tnFrame, world: tnWorld, shadowBox: () => { const st = E.st, V = st && st.t3, zc = tnGeoVR().zc; return [0, VR.fy, zc, TN.L / 2 + 4]; },
    pieces: () => [], area: (st) => [0, 0, 1000, (st.H || 1000)],
    scoreM: () => { return M4.mul(M4.tr(0, VR.fy + 4.2, -0.5 - TN.L - 6.2), M4.sc(8, 2, 1)); },
    help: (st) => (st && st.t3 && st.t3.vr ? ['🎾 Ta raquette est dans ta main', '🏃 Stick de la main libre : courir · X : placement automatique ' + ((DB.tnAuto ?? 1) ? '(oui)' : '(non)'), '🎯 Service : serre le grip de la main libre pour tenir la balle, lâche-le en levant le bras : la balle monte, frappe-la en haut', '🕹️ Joystick ↕ (raquette) : incliner le tamis · clic : changer de main · B : aide à la frappe ' + ((DB.tnAssist ?? 1) ? '(oui)' : '(non)')] : ['👆 Ton doigt place ton joueur ; doigt levé, il court tout seul vers la balle', '🎾 Glisse vers le filet pour frapper : vite = lift, très vite sur balle haute = smash · doigt immobile = slice · doigt tiré vers toi = amorti · geste de côté = balle courte croisée']) };
  TG.vrScore = (st) => [0, 1].map((t) => { const ms = st.players.filter((p) => TEAM(p.seat) === t); return { col: SEATS[ms.length ? ms[0].seat : t].c, emo: ms.map((p) => (p.bot ? '🤖' : p.emo)).join(''), score: st.games[t] + ' · ' + (TG.scoreText ? TG.scoreText(st, ms[0] || st.players[0]).split('(')[1]?.replace(')', '') || st.pts[t] : st.pts[t]), name: ms.map((p) => (p.bot ? 'Robot' : p.name)).join(' & ') }; });
  TG.how = 'Ton doigt place ton joueur sur le court ; lève-le et ton joueur court tout seul vers la balle. La balle obéit à une vraie physique : air, lift, slice, rebond sur la terre battue. Glisse vers le filet quand la balle arrive : vite = lift, très vite sur une balle haute = SMASH, en reculant = slice. Glisse de côté pour viser. Service dans le carré en diagonale, deux balles. Volée autorisée (sauf au retour de service). Jeux en 15-30-40, le premier à 3 jeux gagne.';
})();
