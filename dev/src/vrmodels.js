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
function vrTennisRacket(X, M, col, accent) {
  const { lit, mesh } = X, a0 = TN.BW, b0 = TN.BH, cy = TN.BL, n = 40, frameM = [0.55, 60], strg = [0.94, 0.93, 0.86, 1];
  for (let i = 0; i < n; i++) { const t0 = (i / n) * TAU, t1 = ((i + 1) / n) * TAU, x0 = Math.cos(t0) * a0, y0 = Math.sin(t0) * b0 + cy, x1 = Math.cos(t1) * a0, y1 = Math.sin(t1) * b0 + cy, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    lit(X.M.box, M4.mul(M, M4.mul(M4.tr(mx, my, 0), M4.mul(M4.rz(ang), M4.sc(L * 1.1, 0.013, 0.023)))), i % 10 < 3 ? accent || col : col, 0, frameM); }
  for (let k = -7; k <= 8; k++) { const x = (k - 0.5) * a0 / 8.6, hh = b0 * Math.sqrt(Math.max(0, 1 - (x / a0) ** 2)) * 0.985; lit(X.M.box, M4.mul(M, M4.mul(M4.tr(x, cy, 0), M4.sc(0.0015, hh * 2, 0.0015))), strg); }
  for (let k = -9; k <= 9; k++) { const y = k * b0 / 10.2, ww = a0 * Math.sqrt(Math.max(0, 1 - (y / b0) ** 2)) * 0.985; lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, cy + y, 0.0012), M4.sc(ww * 2, 0.0015, 0.0015))), strg); }
  const hb = cy - b0; /* bas du tamis */
  for (const sx of [-1, 1]) { const xa = sx * 0.011, ya = 0.125, xb = sx * a0 * 0.58, yb = hb + 0.022, L = Math.hypot(xb - xa, yb - ya); lit(X.M.box, M4.mul(M, M4.mul(M4.tr((xa + xb) / 2, (ya + yb) / 2, 0), M4.mul(M4.rz(Math.atan2(yb - ya, xb - xa)), M4.sc(L, 0.015, 0.021)))), col, 0, frameM); }
  lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, hb + 0.004, 0), M4.sc(a0 * 1.05, 0.012, 0.02))), col, 0, frameM); /* pont de gorge */
  const ov = (w, t) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + Math.PI / 8; return [Math.cos(a) * w / 2, Math.sin(a) * t / 2]; });
  const seg = (key, w, t, y0, y1, c, m) => lit(mesh(key, ov(w, t), 1), M4.mul(M, M4.mul(M4.tr(0, (y0 + y1) / 2, 0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(1, 1, y1 - y0)))), c, 0, m);
  seg('tnG', 0.029, 0.026, -0.092, 0.105, [0.13, 0.13, 0.15, 1], [0.08, 8]); /* grip guipé */
  for (let y = -0.08; y < 0.1; y += 0.024) seg('tnGw', 0.0296, 0.0266, y, y + 0.003, [0.32, 0.32, 0.36, 1], [0.05, 8]); /* spirales du guipage */
  seg('tnS', 0.024, 0.02, 0.105, 0.13, col, frameM);
  seg('tnB', 0.033, 0.03, -0.102, -0.09, accent || [0.85, 0.85, 0.88, 1], [0.5, 40]); /* capuchon */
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
