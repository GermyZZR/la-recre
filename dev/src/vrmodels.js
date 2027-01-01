'use strict';
/* ===== Modèles 3D réutilisables pour la VR : personnages articulés, raquettes, textures procédurales ===== */

/* texture dessinée une seule fois (canvas → WebGL), avec mipmaps et répétition en option */
function vrTexOnce(key, w, h, paint, repeat) {
  const gl = VR.gl, R = VR.R; R.txc = R.txc || {}; if (R.txc[key]) return R.txc[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
  return (R.txc[key] = t);
}
function vrNoise(c, w, h, n, col, amin, amax, smin, smax, seed = 3) { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${col},${amin + r() * (amax - amin)})`; const sz = smin + r() * (smax - smin); c.fillRect(r() * w, r() * h, sz, sz); } }

/* ---------- personnage articulé : course (jambes, bras), garde, frappe coup droit / revers ----------
   o = { x, y, z, yaw, shirt, shorts, skin, hair, shoe, run (0..1), ph (phase de course), sw (0..1 frappe), bh (revers), lefty }
   Renvoie la matrice de la main qui tient la raquette (repère : Y = manche → tête, Z = normale du tamis). */
function vrHuman(X, o) {
  const { lit } = X, B = M4.mul(M4.tr(o.x, o.y, o.z), M4.ry(o.yaw || 0)), amp = clamp(o.run || 0, 0, 1), ph = o.ph || 0;
  const skin = o.skin || [0.93, 0.76, 0.62, 1], shirt = o.shirt || [0.9, 0.2, 0.2, 1], shorts = o.shorts || [0.95, 0.95, 0.97, 1], shoe = o.shoe || [0.96, 0.96, 0.96, 1], hair = o.hair || [0.2, 0.13, 0.08, 1];
  const mat = [0.12, 10], bob = Math.abs(Math.sin(ph)) * 0.03 * amp, crouch = 0.04 + 0.03 * amp, H = M4.mul(B, M4.tr(0, bob - crouch, 0));
  /* jambes : cuisse, genou, tibia, chaussette, chaussure */
  for (const sd of [-1, 1]) {
    const p = ph + (sd < 0 ? Math.PI : 0), th = Math.sin(p) * 0.65 * amp + 0.12, kn = 0.28 + Math.max(0, -Math.cos(p)) * 0.9 * amp;
    const hip = M4.mul(H, M4.mul(M4.tr(sd * 0.1, 0.92, 0), M4.rx(-th)));
    lit(X.M.cyl, M4.mul(hip, M4.mul(M4.tr(0, -0.44, 0), M4.sc(0.072, 0.44, 0.078))), skin, 0, mat);
    lit(X.M.cyl, M4.mul(hip, M4.mul(M4.tr(0, -0.2, 0), M4.sc(0.088, 0.22, 0.092))), shorts, 0, mat); /* jambe du short */
    const knee = M4.mul(hip, M4.mul(M4.tr(0, -0.44, 0), M4.rx(kn)));
    lit(X.M.sph, M4.mul(knee, M4.sc(0.062, 0.062, 0.066)), skin, 0, mat);
    lit(X.M.cyl, M4.mul(knee, M4.mul(M4.tr(0, -0.42, 0), M4.sc(0.052, 0.42, 0.058))), skin, 0, mat);
    lit(X.M.cyl, M4.mul(knee, M4.mul(M4.tr(0, -0.42, 0), M4.sc(0.056, 0.12, 0.06))), [0.98, 0.98, 0.98, 1], 0, mat); /* chaussette */
    const ank = M4.mul(knee, M4.mul(M4.tr(0, -0.43, 0), M4.rx(-kn + th - 0.05)));
    lit(X.M.box, M4.mul(ank, M4.mul(M4.tr(0, -0.035, 0.045), M4.sc(0.1, 0.075, 0.27))), shoe, 0, [0.3, 30]);
    lit(X.M.box, M4.mul(ank, M4.mul(M4.tr(0, -0.068, 0.045), M4.sc(0.105, 0.018, 0.28))), [0.25, 0.25, 0.28, 1]); /* semelle */
  }
  /* bassin, torse (pivote pendant la frappe), épaules */
  const tw = (o.bh ? 1 : -1) * (o.lefty ? -1 : 1) * (Math.sin((o.sw || 0) * Math.PI) * 0.9 - 0.25 * (o.sw ? 1 : 0)), T = M4.mul(H, M4.mul(M4.tr(0, 0.98, 0), M4.ry(tw * 0.7)));
  lit(X.M.box, M4.mul(H, M4.mul(M4.tr(0, 0.93, 0), M4.sc(0.32, 0.2, 0.2))), shorts, 0, mat);
  lit(X.M.cyl, M4.mul(T, M4.mul(M4.tr(0, 0.0, 0), M4.sc(0.165, 0.5, 0.11))), shirt, 0, mat);
  lit(X.M.sph, M4.mul(T, M4.mul(M4.tr(0, 0.47, 0), M4.sc(0.215, 0.09, 0.12))), shirt, 0, mat);
  lit(X.M.cyl, M4.mul(T, M4.mul(M4.tr(0, 0.5, 0.005), M4.sc(0.048, 0.09, 0.05))), skin, 0, mat); /* cou */
  /* tête : crâne, cheveux, bandeau, nez, yeux, oreilles */
  const Hd = M4.mul(T, M4.tr(0, 0.69, 0.01));
  lit(X.M.sph, M4.mul(Hd, M4.sc(0.098, 0.118, 0.108)), skin, 0, [0.15, 14]);
  lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(0, 0.03, -0.012), M4.sc(0.104, 0.1, 0.108))), hair, 0, [0.25, 20]);
  lit(X.M.cyl, M4.mul(Hd, M4.mul(M4.tr(0, 0.035, 0), M4.sc(0.106, 0.022, 0.112))), shirt, 0, mat); /* bandeau */
  lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(0, -0.012, 0.106), M4.sc(0.016, 0.022, 0.018))), skin, 0, mat);
  for (const sd of [-1, 1]) { lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sd * 0.036, 0.012, 0.094), M4.sc(0.012, 0.009, 0.006))), [0.1, 0.08, 0.06, 1]); lit(X.M.sph, M4.mul(Hd, M4.mul(M4.tr(sd * 0.098, -0.005, 0), M4.sc(0.016, 0.026, 0.014))), skin, 0, mat); }
  /* bras : libre (équilibre) et bras de la raquette (garde, puis frappe) */
  const rs = o.lefty ? 1 : -1; let hand = null;
  for (const sd of [-1, 1]) {
    const racket = sd === rs, sw = o.sw || 0, sh = M4.mul(T, M4.tr(sd * 0.21, 0.44, 0));
    let yaw, pitch, el;
    if (o.arms === 'forward') { yaw = -sd * 0.18; pitch = -1.25 + (o.armL && sd < 0 ? o.armL : 0) + (o.armR && sd > 0 ? o.armR : 0); el = 0.35; }
    else if (racket) { const k = o.bh ? -1 : 1, prog = sw > 0 ? 1 - sw : 0; yaw = rs * k * (-1.3 + prog * 2.3) * (sw > 0 ? 1 : 0.35) + (sw > 0 ? 0 : -rs * 0.35); pitch = -0.55 - (sw > 0 ? 0.25 : 0); el = 0.5; }
    else { yaw = -sd * 0.25 + Math.sin(ph) * 0.4 * amp; pitch = -0.2 - Math.sin(ph + Math.PI) * 0.5 * amp; el = 0.6; }
    const U = M4.mul(sh, M4.mul(M4.ry(yaw), M4.mul(M4.rx(pitch), M4.rz(sd * 0.12))));
    lit(X.M.sph, M4.mul(U, M4.sc(0.062, 0.062, 0.062)), shirt, 0, mat);
    lit(X.M.cyl, M4.mul(U, M4.mul(M4.tr(0, -0.29, 0), M4.sc(0.045, 0.29, 0.048))), skin, 0, mat);
    lit(X.M.cyl, M4.mul(U, M4.mul(M4.tr(0, -0.12, 0), M4.sc(0.058, 0.13, 0.06))), shirt, 0, mat); /* manche */
    const L = M4.mul(U, M4.mul(M4.tr(0, -0.29, 0), M4.rx(-el)));
    lit(X.M.cyl, M4.mul(L, M4.mul(M4.tr(0, -0.26, 0), M4.sc(0.038, 0.26, 0.04))), skin, 0, mat);
    const Hn = M4.mul(L, M4.tr(0, -0.28, 0)); lit(X.M.sph, M4.mul(Hn, M4.sc(0.042, 0.05, 0.036)), skin, 0, mat);
    if (racket) hand = M4.mul(Hn, M4.mul(M4.rx(1.25), M4.ry(o.bh ? Math.PI : 0))); /* raquette tenue devant, tête vers l'avant et le haut */
  }
  return hand;
}

/* ---------- raquette de tennis réaliste : 68,5 cm, tamis 27 × 33 cm, cordage 16 × 19, gorge ouverte, grip octogonal guipé ---------- */
/* tube lisse (section elliptique) le long d'un chemin plan (x, y) : un seul maillage, normales continues */
function vrTubeVerts(v, pts, closed, rw, rd, sides = 14) {
  const n = pts.length, T = (i) => { const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  const RW = typeof rw === 'function' ? rw : () => rw, RD = typeof rd === 'function' ? rd : () => rd;
  const ring = (i) => { const p = pts[i], t = T(i), nx = -t[1], ny = t[0], rw = RW(i / Math.max(1, n - 1)), rd = RD(i / Math.max(1, n - 1)); return Array.from({ length: sides }, (_, k) => { const th = (k / sides) * TAU, c = Math.cos(th), s = Math.sin(th), nn = [nx * c / rw, ny * c / rw, s / rd], L = Math.hypot(...nn); return [p[0] + nx * c * rw, p[1] + ny * c * rw, s * rd, nn[0] / L, nn[1] / L, nn[2] / L]; }); };
  const R = pts.map((_, i) => ring(i)), m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const A = R[i], B = R[(i + 1) % n]; for (let k = 0; k < sides; k++) { const k2 = (k + 1) % sides; for (const q of [A[k], B[k], B[k2], A[k], B[k2], A[k2]]) v.push(...q); } }
}
function vrRacketMesh() { const R = VR.R; R.cache = R.cache || {}; if (R.cache.tnFrame) return R.cache.tnFrame;
  const a0 = TN.BW, b0 = TN.BH, cy = TN.BL, hb = cy - b0, v = [], bez = (p0, p1, p2, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; });
  vrTubeVerts(v, Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU; return [Math.cos(t) * a0, cy + Math.sin(t) * b0]; }), true, 0.0068, 0.0115); /* cadre du tamis */
  for (const sx of [-1, 1]) vrTubeVerts(v, bez([sx * 0.006, 0.148], [sx * 0.012, 0.215], [sx * a0 * 0.66, hb + 0.028], 16), false, 0.0068, 0.0105); /* cœur (gorge ouverte) */
  vrTubeVerts(v, bez([-a0 * 0.62, hb + 0.03], [0, hb - 0.004], [a0 * 0.62, hb + 0.03], 14), false, 0.005, 0.009); /* pont */
  return (R.cache.tnFrame = vrBuf(VR.gl, v)); }
function vrStringTex() { return vrTexOnce('tnStr', 512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.save(); c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, TAU); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.04)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(245,243,228,0.95)'; c.lineWidth = 3; for (let k = 0; k < 16; k++) { const x = ((k + 0.5) / 16) * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let k = 0; k < 19; k++) { const y = ((k + 0.5) / 19) * h; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.fillStyle = 'rgba(200,30,40,.9)'; c.font = '900 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.55; c.fillText('R', w / 2, h / 2); c.restore(); }); }
function vrTennisRacket(X, M, col, accent) { /* raquette de tennis : cadre tubulaire lisse, cœur ouvert, cordage, manche octogonal guipé, capuchon */
  const { lit, mesh } = X, a0 = TN.BW, b0 = TN.BH, cy = TN.BL, frameM = [0.7, 70];
  lit(vrRacketMesh(), M, col, 0, frameM);
  if (X.quad) { VR.gl.depthMask(false); X.quad(vrStringTex(), M4.mul(M, M4.mul(M4.tr(0, cy, 0), M4.sc(a0 * 2 - 0.006, b0 * 2 - 0.006, 1))), 1); VR.gl.depthMask(true); }
  const ov = (w, t) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU + Math.PI / 16, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)) ** 0.18; return [c * k * w / 2, s * k * t / 2]; }); /* octogone aux arêtes adoucies */
  const seg = (key, w, t, y0, y1, c, m) => lit(mesh(key, ov(w, t), 1), M4.mul(M, M4.mul(M4.tr(0, (y0 + y1) / 2, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(1, 1, y1 - y0)))), c, 0, m);
  seg('tnG2', 0.027, 0.0245, -0.045, 0.138, [0.93, 0.93, 0.9, 1], [0.08, 8]); /* surgrip blanc */
  for (let y = -0.035; y < 0.13; y += 0.02) seg('tnGw2', 0.0276, 0.025, y, y + 0.0025, [0.78, 0.78, 0.76, 1], [0.05, 8]);
  seg('tnS2', 0.022, 0.019, 0.138, 0.152, accent || col, frameM);
  seg('tnB2', 0.031, 0.028, -0.055, -0.045, accent || [0.85, 0.85, 0.88, 1], [0.6, 50]); /* capuchon */
}

/* ---------- salle de jeux : bornes d'arcade détaillées, tapis, canapé, plantes, tableaux, enseigne lumineuse ---------- */
function vrRugTex() { return vrTexOnce('rug', 512, 512, (c, w, h) => { c.fillStyle = '#5a1f2b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b36c'; c.lineWidth = 10; c.strokeRect(22, 22, w - 44, h - 44); c.lineWidth = 3; c.strokeRect(44, 44, w - 88, h - 88);
  c.fillStyle = '#2d4a6b'; c.fillRect(60, 60, w - 120, h - 120); for (let y = 80; y < h - 70; y += 30) for (let x = 80; x < w - 70; x += 30) { c.fillStyle = ((x + y) / 30) % 2 ? '#d9b36c' : '#8f2d3c'; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 8, y); c.lineTo(x, y + 8); c.lineTo(x - 8, y); c.closePath(); c.fill(); }
  vrNoise(c, w, h, 14000, '0,0,0', 0.02, 0.1, 1, 2, 7); vrNoise(c, w, h, 8000, '255,255,255', 0.02, 0.06, 1, 2, 13); }); }
function vrArtTex(k) { return vrTexOnce('art' + k, 256, 256, (c, w, h) => { const P = [['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51'], ['#0b132b', '#1c2541', '#3a506b', '#5bc0be', '#ffffff'], ['#ffbe0b', '#fb5607', '#ff006e', '#8338ec', '#3a86ff']][k % 3];
  c.fillStyle = P[0]; c.fillRect(0, 0, w, h); let sd = 17 + k * 31; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9; i++) { c.fillStyle = P[1 + Math.floor(r() * 4)]; c.globalAlpha = 0.85; if (r() < 0.5) { c.beginPath(); c.arc(r() * w, r() * h, 20 + r() * 80, 0, TAU); c.fill(); } else c.fillRect(r() * w, r() * h, 30 + r() * 120, 20 + r() * 90); } c.globalAlpha = 1; }); }
function vrSignTex() { return vrTexOnce('sign', 1024, 256, (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 150px ${FONT}`; c.shadowColor = '#ff3da6'; c.shadowBlur = 40; c.fillStyle = '#ffd6ef'; c.fillText('LA RÉCRÉ', w / 2, h / 2 + 8); c.shadowBlur = 18; c.fillText('LA RÉCRÉ', w / 2, h / 2 + 8); }); }
function vrScreenTex(k) { return vrTexOnce('scr' + k, 128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#1a0a3a', '#001a2c', '#1a1a00'][k % 3]); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  let sd = 5 + k * 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 14; i++) { c.fillStyle = ['#ff4d6d', '#4dd2ff', '#ffd84a', '#7dff8a'][i % 4]; c.fillRect(8 + r() * 100, 10 + r() * 60, 6 + r() * 10, 5 + r() * 6); }
  c.fillStyle = '#fff'; c.font = '900 12px monospace'; c.fillText('SCORE 0' + (1000 + k * 731), 8, 118); for (let y = 0; y < h; y += 2) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y, w, 1); } }); }
function vrRoomProps(lit, quad, t, night, fy) {
  const RW = 9, RD = 9, neon = ['#ff4d6d', '#4dd2ff', '#ffd84a', '#7dff8a'], X = { lit, M: VR.R.M };
  quad(vrRugTex(), M4.mul(M4.tr(0, fy + 0.003, -1.2), M4.mul(M4.rx(-Math.PI / 2), M4.sc(3.6, 4.5, 1))), 1, 1);
  /* bornes d'arcade : caisson, flancs décorés, écran incliné allumé, fronton lumineux, pupitre avec joystick et boutons, monnayeur */
  (VR.deco || []).slice(0, 7).forEach((d, i) => { const a = -Math.PI * 0.85 + i * (Math.PI * 1.7 / 6), x = Math.sin(a) * 4, z = -Math.cos(a) * 4 * 0.98; const B = M4.mul(M4.tr(x, fy, z), M4.ry(-a)), c = vrHex(d.c), dark = [0.07, 0.07, 0.1, 1];
    lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.5, 0), M4.sc(0.66, 1.0, 0.62))), dark, 0, [0.35, 40]);
    lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 1.45, -0.08), M4.sc(0.66, 0.9, 0.46))), dark, 0, [0.35, 40]);
    for (const sx of [-1, 1]) { lit(X.M.box, M4.mul(B, M4.mul(M4.tr(sx * 0.34, 0.95, -0.02), M4.sc(0.025, 1.9, 0.66))), [...c.map((v) => v * 0.85), 1], 0, [0.5, 50]); lit(X.M.box, M4.mul(B, M4.mul(M4.tr(sx * 0.353, 0.95, -0.02), M4.sc(0.004, 1.5, 0.5))), [...vrHex(neon[(i + 1) % 4]), 1]); }
    const S = M4.mul(B, M4.mul(M4.tr(0, 1.36, 0.17), M4.rx(-0.2))); lit(X.M.box, M4.mul(S, M4.sc(0.58, 0.5, 0.04)), [0.02, 0.02, 0.03, 1], 0, [0.9, 90]); quad(vrScreenTex(i), M4.mul(S, M4.mul(M4.tr(0, 0, 0.022), M4.sc(0.5, 0.4, 1))), 0.75 + 0.25 * Math.sin(t / 300 + i));
    lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 1.83, 0.08), M4.sc(0.66, 0.2, 0.2))), [...c, 1], 0, [0.6, 60]); lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 1.83, 0.182), M4.sc(0.6, 0.15, 0.01))), [...vrHex(neon[i % 4]).map((v) => Math.min(1, v * 1.2)), 1]);
    const Cp = M4.mul(B, M4.mul(M4.tr(0, 1.03, 0.33), M4.rx(0.25))); lit(X.M.box, M4.mul(Cp, M4.sc(0.66, 0.05, 0.3)), [0.15, 0.15, 0.2, 1], 0, [0.4, 40]);
    lit(X.M.cyl, M4.mul(Cp, M4.mul(M4.tr(-0.18, 0.02, 0), M4.sc(0.008, 0.08, 0.008))), [0.1, 0.1, 0.1, 1]); lit(X.M.sph, M4.mul(Cp, M4.mul(M4.tr(-0.18, 0.11, 0), M4.sc(0.025, 0.025, 0.025))), [0.9, 0.1, 0.1, 1], 0, [0.8, 80]);
    for (let b = 0; b < 6; b++) lit(X.M.cyl, M4.mul(Cp, M4.mul(M4.tr(0.0 + (b % 3) * 0.075, 0.02, -0.04 + Math.floor(b / 3) * 0.07), M4.sc(0.022, 0.015, 0.022))), [...vrHex(neon[b % 4]), 1], 0, [0.7, 70]);
    lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.45, 0.315), M4.sc(0.22, 0.28, 0.01))), [0.35, 0.35, 0.4, 1], 0, [0.8, 80]); lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.5, 0.322), M4.sc(0.03, 0.06, 0.005))), [1, 0.85, 0.3, 1]); });
  /* canapé au fond à droite */
  { const B = M4.mul(M4.tr(3.0, fy, 3.6), M4.ry(Math.PI * 1.15)), cl = [0.2, 0.33, 0.42, 1], m = [0.08, 8];
    lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.22, 0), M4.sc(1.9, 0.3, 0.85))), cl, 0, m); lit(X.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.6, -0.34), M4.sc(1.9, 0.6, 0.2))), cl, 0, m);
    for (const sx of [-1, 1]) lit(X.M.box, M4.mul(B, M4.mul(M4.tr(sx * 0.9, 0.42, 0), M4.sc(0.18, 0.5, 0.85))), cl, 0, m);
    for (const sx of [-0.42, 0.42]) { lit(X.M.box, M4.mul(B, M4.mul(M4.tr(sx, 0.42, 0.05), M4.sc(0.8, 0.14, 0.7))), [0.24, 0.38, 0.48, 1], 0, m); lit(X.M.box, M4.mul(B, M4.mul(M4.tr(sx, 0.7, -0.2), M4.mul(M4.rx(-0.2), M4.sc(0.75, 0.42, 0.14)))), [0.24, 0.38, 0.48, 1], 0, m); }
    for (const sx of [-0.8, 0.8]) for (const sz of [-0.35, 0.35]) lit(X.M.cyl, M4.mul(B, M4.mul(M4.tr(sx, 0, sz), M4.sc(0.03, 0.07, 0.03))), [0.15, 0.1, 0.06, 1]); }
  /* plantes en pot */
  for (const [px, pz] of [[-3.9, 3.9], [3.9, -3.9], [-3.9, -3.9]]) { lit(X.M.cyl, M4.mul(M4.tr(px, fy, pz), M4.sc(0.22, 0.42, 0.22)), [0.75, 0.42, 0.28, 1], 0, [0.2, 20]); lit(X.M.cyl, M4.mul(M4.tr(px, fy + 0.4, pz), M4.sc(0.2, 0.03, 0.2)), [0.2, 0.13, 0.08, 1]);
    let sd = Math.floor(px * 13 + pz * 7 + 100); const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 14; k++) { const a = r() * TAU, hh = 0.55 + r() * 0.9, rr = 0.08 + r() * 0.25; lit(X.M.sph, M4.mul(M4.tr(px + Math.cos(a) * rr, fy + hh, pz + Math.sin(a) * rr), M4.mul(M4.ry(a), M4.mul(M4.rz(0.5), M4.sc(0.2, 0.05, 0.08)))), [0.15 + r() * 0.1, 0.42 + r() * 0.2, 0.18, 1], 0, [0.2, 16]); } }
  /* tableaux encadrés sur les murs, enseigne lumineuse au fond */
  [[-2.6, -RD / 2 + 0.06, 0], [2.6, -RD / 2 + 0.06, 0], [-RW / 2 + 0.06, -1.6, Math.PI / 2], [RW / 2 - 0.06, -1.6, -Math.PI / 2]].forEach(([x, z, ry], k) => { const B = M4.mul(M4.tr(x, fy + 1.85, z), M4.ry(ry));
    lit(X.M.box, M4.mul(B, M4.sc(0.82, 1.02, 0.04)), [0.75, 0.6, 0.3, 1], 0, [0.6, 60]); quad(vrArtTex(k), M4.mul(B, M4.mul(M4.tr(0, 0, 0.022), M4.sc(0.7, 0.9, 1))), 1); });
  quad(vrSignTex(), M4.mul(M4.tr(0, fy + 2.55, -RD / 2 + 0.08), M4.sc(2.4, 0.6, 1)), night ? 1 : 0.9);
}

/* adversaire debout au bout d'une table (ping-pong, air hockey, baby-foot) : couleur du joueur, bras vers la table */
function vrOpponent(X, seat, x, y, z, yaw, o) { const c = vrHex(SEATS[seat].c), sk = [[0.93, 0.76, 0.62, 1], [0.78, 0.57, 0.42, 1], [0.55, 0.38, 0.26, 1], [0.98, 0.84, 0.72, 1]][seat % 4], hr = [[0.2, 0.13, 0.08, 1], [0.08, 0.06, 0.05, 1], [0.6, 0.45, 0.2, 1], [0.35, 0.2, 0.1, 1]][seat % 4];
  return vrHuman(X, Object.assign({ x, y, z, yaw, shirt: [...c, 1], shorts: [0.18, 0.2, 0.28, 1], skin: sk, hair: hr, shoe: [0.92, 0.92, 0.94, 1], run: 0 }, o || {})); }
function vrHolesTex() { return vrTexOnce('holes', 64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(40,60,90,.55)'; c.beginPath(); c.arc(32, 32, 5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(30, 30, 2, 0, TAU); c.fill(); }, true); }

/* main robotique fidèle à la référence — proportions humaines, phalanges en coques blanches laquées,
   charnières sombres à chaque articulation, paume en coque avec dessous sombre, disque articulé sur le dos, poignet à rotule, avant-bras segmenté */
function vrRobotHand(X, m, side, pose, col) {
  const L = side === 'left' ? -1 : 1, lit = X.lit;
  const gX = [m[0], m[1], m[2]], gY = [m[4], m[5], m[6]], gZ = [m[8], m[9], m[10]], O = [m[12], m[13], m[14]];
  /* repère « grip » WebXR : origine au creux des doigts repliés, -Z le long du manche vers le pouce, +X dos de la main droite (-X main gauche), +Y vers le coude */
  const A = [-gZ[0], -gZ[1], -gZ[2]], B = [-gY[0], -gY[1], -gY[2]], C = [gX[0] * L, gX[1] * L, gX[2] * L]; /* a : vers le pouce, b : du poignet vers les jointures, c : dos de la main */
  const OB = -0.045, OC = 0.03; /* la paume est derrière le manche (côté dos) et un peu en arrière : les doigts s'enroulent autour de la manette */
  const W = (p) => { const b = p[1] + OB, c = p[2] + OC; return [O[0] + A[0] * p[0] + B[0] * b + C[0] * c, O[1] + A[1] * p[0] + B[1] * b + C[1] * c, O[2] + A[2] * p[0] + B[2] * b + C[2] * c]; };
  const shell = [0.95, 0.96, 0.98, 1], dark = [0.16, 0.17, 0.2, 1], steel = [0.42, 0.45, 0.52, 1], glowC = [0.3, 0.8, 1, 1], band = col || (side === 'left' ? [0.25, 0.55, 1, 1] : [1, 0.33, 0.33, 1]);
  const GL = [0.95, 120], MT = [0.7, 70], GW = [1, 4];
  const ell = (p, s, c, mat, ax) => { const q = W(p), [u, v, w] = ax || [A, B, C]; lit(X.M.sph, new Float32Array([u[0] * s[0], u[1] * s[0], u[2] * s[0], 0, v[0] * s[1], v[1] * s[1], v[2] * s[1], 0, w[0] * s[2], w[1] * s[2], w[2] * s[2], 0, q[0], q[1], q[2], 1]), c, 0, mat); };
  const cap = (p0, p1, r, c, mat) => { const a = W(p0), b = W(p1); ctvSeg(X, a, b, r, c, 0); for (const q of [a, b]) lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(r, r, r)), c, 0, mat); };
  const hinge = (p, r, len, c) => { const a = W([p[0] - len / 2, p[1], p[2]]), b = W([p[0] + len / 2, p[1], p[2]]); ctvSeg(X, a, b, r, c || dark, 0); for (const q of [a, b]) lit(X.M.sph, M4.mul(M4.tr(q[0], q[1], q[2]), M4.sc(r * 0.55, r * 0.55, r * 0.55)), steel, 0, MT); };
  const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
  /* --- avant-bras court et poignet --- */
  cap([0, -0.1, 0], [0, -0.074, 0], 0.0205, shell, GL);
  for (const [y, c, r, h] of [[-0.092, band, 0.021, 0.0045], [-0.085, glowC, 0.0208, 0.0012], [-0.079, dark, 0.0207, 0.002]]) ctvSeg(X, W([0, y - h, 0]), W([0, y + h, 0]), r, c, 0);
  ell([0, -0.058, 0], [0.021, 0.016, 0.017], dark, MT); ell([0, -0.058, 0.0], [0.013, 0.02, 0.019], steel, MT); /* rotule du poignet */
  /* --- paume : coque dorsale blanche, dessous sombre, charnière des métacarpes --- */
  ell([0, 0.004, 0.003], [0.042, 0.052, 0.017], shell, GL); ell([0, 0.006, -0.007], [0.035, 0.045, 0.01], steel, MT);
  ell([0.03, -0.018, -0.002], [0.016, 0.026, 0.016], shell, GL); /* éminence du pouce */
  hinge([0, 0.05, 0.004], 0.0075, 0.066, dark);
  /* disque articulé sur le dos de la main (anneau sombre, centre blanc, liseré lumineux) */
  ell([0.004, -0.02, 0.0175], [0.0125, 0.0125, 0.0022], dark, MT); ell([0.004, -0.02, 0.0192], [0.0088, 0.0088, 0.0018], glowC, GW); ell([0.004, -0.02, 0.0205], [0.0068, 0.0068, 0.0018], shell, GL);
  for (const x of [-0.02, 0.02]) cap([x, 0.012, 0.0182], [x, 0.038, 0.0175], 0.0014, dark, MT); /* lignes de carrosserie */
  /* --- 4 doigts : phalanges proximale, moyenne, distale, charnières sombres --- */
  const F = [[0.026, [0.045, 0.027, 0.022], 0.0101, 0.05], [0.0075, [0.049, 0.03, 0.023], 0.0106, 0.0], [-0.011, [0.046, 0.028, 0.022], 0.0101, -0.045], [-0.028, [0.037, 0.022, 0.019], 0.009, -0.1]];
  const cu = pose.c || [pose.curl, pose.curl, pose.curl, pose.curl];
  F.forEach(([ax, lens, r, spl], i) => {
    const cv = cu[i] || 0, angs = [cv * 1.25 + 0.05, cv * 1.65 + 0.08, cv * 1.05 + 0.06], dirS = [Math.sin(spl), Math.cos(spl), 0];
    let p = [ax, 0.05 + (i === 1 ? 0.004 : i === 3 ? -0.006 : 0), 0.004], phi = 0;
    hinge(p, r * 0.78, r * 1.9);
    for (let k = 0; k < 3; k++) { phi += angs[k]; const d = [dirS[0] * Math.cos(phi), dirS[1] * Math.cos(phi), -Math.sin(phi)], rr = r * (1 - k * 0.07), q = add(p, d, lens[k]);
      cap(add(p, d, rr * 0.95), add(q, d, -rr * (k === 2 ? 0.2 : 0.95)), rr, shell, GL);
      const nrm = [dirS[0] * Math.sin(phi), dirS[1] * Math.sin(phi), Math.cos(phi)];
      cap(add(add(p, d, rr * 1.1), nrm, -rr * 0.42), add(add(q, d, -rr * 1.1), nrm, -rr * 0.42), rr * 0.7, steel, MT); /* coussinet métal dessous */
      if (k < 2) hinge(q, rr * 0.72, rr * 1.85); else if (i === 0) ell(add(q, d, -rr * 0.15), [rr * 0.55, rr * 0.55, rr * 0.55], glowC, GW);
      p = q; } });
  /* --- pouce : métacarpe + 2 phalanges --- */
  { const t = pose.thumb || 0; let p = [0.034, -0.026, -0.002]; const base = [0.42 - t * 0.15, 0.88, -0.1 - t * 0.3], bl = Math.hypot(...base); let d = base.map((v) => v / bl);
    ell(p, [0.012, 0.012, 0.012], dark, MT);
    const lens = [0.03, 0.027, 0.022]; for (let k = 0; k < 3; k++) { if (k > 0) { const bend = (k === 1 ? 0.35 : 0.5) * t + 0.1; d = [d[0] * Math.cos(bend), d[1] * Math.cos(bend), d[2] * Math.cos(bend) - Math.sin(bend) * 0.9]; const dl = Math.hypot(...d); d = d.map((v) => v / dl); }
      const rr = 0.0105 - k * 0.0008, q = add(p, d, lens[k]); cap(add(p, d, rr), add(q, d, -rr * (k === 2 ? 0.2 : 0.95)), rr, shell, GL);
      if (k < 2) ell(q, [rr * 0.85, rr * 0.85, rr * 0.85], dark, MT); p = q; } }
}

/* mains des joueurs dans tous les jeux 3D : pose selon les boutons (grip = poing, gâchette = index/pince), chaque jeu peut imposer sa prise */
function vrDrawHands(X) {
  const g = E.g, D = g && g.vr3d, st = E.st; if (!D || D.noHands || !VR.hands) return; const me = st && st.players && st.players.find((p) => !p.bot), col = me ? [...vrHex(SEATS[me.seat].c), 1] : null;
  VR.noCast = 1; /* pas d'ombre portée calculée pour les doigts (coût) */
  for (const side of ['left', 'right']) { const H = VR.hands[side]; if (!H) continue;
    const gv = H.g, tv = H.tr; let pose = { c: [Math.max(tv * 0.85, gv * 0.92), gv * 0.95, gv, gv], thumb: Math.max(gv * 0.85, tv * 0.6) };
    if (D.handPose) { const o = D.handPose(st, side, H); if (o === false) continue; if (o) pose = { ...pose, ...o }; }
    try { vrRobotHand(X, H.m, side, pose, col); } catch (e) {} }
  VR.noCast = 0;
}
