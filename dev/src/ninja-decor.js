'use strict';
/* ===== NINJA BASTON : décors (7 univers en parallaxe), pièges dessinés, musique et bruitages ===== */
const NJD = { cache: {}, amb: [], ambK: null };
function njRand(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function njCv(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
function njVG(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function njRidge(c, W, base, amp, seed, col, rough) { const R = njRand(seed), ph = [R() * 9, R() * 9, R() * 9]; c.fillStyle = col; c.beginPath(); c.moveTo(0, 900); for (let x = 0; x <= W; x += 12) { const y = base - amp * (0.55 * Math.sin(x * 0.0042 + ph[0]) + 0.3 * Math.sin(x * 0.011 + ph[1]) + (rough || 0.12) * Math.sin(x * 0.037 + ph[2])); c.lineTo(x, y); } c.lineTo(W, 900); c.closePath(); c.fill(); }
function njGlow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
const NJ_K = [0.14, 0.34, 0.6]; /* vitesse de parallaxe des 3 couches */
/* ---------- peintres des univers : ciel, 3 couches, sol ---------- */
const NJ_PAINT = {
  dojo: {
    dust: '#e8cfa8', amb: 'petal',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#2a1450', '#7a2a66', '#d8506a', '#ff8a4a', '#ffc070']); c.fillRect(0, 0, 1600, 900);
      njGlow(c, 1040, 470, 460, 'rgba(255,190,120,.55)'); const g = c.createLinearGradient(0, 330, 0, 620); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, '#ff7a3a'); c.fillStyle = g; c.beginPath(); c.arc(1040, 470, 150, 0, TAU); c.fill();
      c.fillStyle = '#ff9a5a'; for (let i = 0; i < 6; i++) c.fillRect(880, 500 + i * 20 + i * i * 1.5, 320, 4 + i);
      c.fillStyle = 'rgba(255,170,190,.45)'; const R = njRand(3); for (let i = 0; i < 7; i++) { const x = R() * 1600, y = 120 + R() * 260; rr(c, x, y, 220 + R() * 260, 10 + R() * 8, 8); c.fill(); } },
    L0(c) { njRidge(c, 1900, 640, 60, 11, '#7a3466'); c.fillStyle = '#93406f'; c.beginPath(); c.moveTo(900, 660); c.lineTo(1330, 250); c.quadraticCurveTo(1360, 232, 1390, 250); c.lineTo(1820, 660); c.fill(); c.fillStyle = '#ffe0ec'; c.beginPath(); c.moveTo(1265, 312); c.lineTo(1330, 250); c.quadraticCurveTo(1360, 232, 1390, 250); c.lineTo(1455, 312); for (let x = 1455; x >= 1265; x -= 19) c.lineTo(x, 312 + (x % 38 ? 22 : 6)); c.fill(); },
    L1(c) { njRidge(c, 1900, 600, 40, 7, '#521c4c'); /* pagode */ c.fillStyle = '#3a1238'; const px = 470; for (let i = 0; i < 4; i++) { const w = 150 - i * 26, y = 520 - i * 58; c.fillRect(px - w * 0.32, y, w * 0.64, 50); c.beginPath(); c.moveTo(px - w / 2 - 20, y + 4); c.quadraticCurveTo(px, y - 34, px + w / 2 + 20, y + 4); c.lineTo(px + w / 2 - 10, y + 12); c.lineTo(px - w / 2 + 10, y + 12); c.fill(); } c.fillRect(px - 3, 260, 6, 40);
      const R = njRand(5); for (let i = 0; i < 18; i++) { const x = R() * 1900, y = 560 + R() * 40; c.beginPath(); c.arc(x, y, 30 + R() * 30, 0, TAU); c.fill(); } },
    L2(c) { const tree = (x, s, flip) => { c.strokeStyle = '#2e1222'; c.lineCap = 'round'; c.lineWidth = 34 * s; c.beginPath(); c.moveTo(x, 720); c.quadraticCurveTo(x + 40 * flip, 520, x + 120 * flip * s, 380); c.stroke(); c.lineWidth = 16 * s; c.beginPath(); c.moveTo(x + 30 * flip, 560); c.quadraticCurveTo(x + 140 * flip, 500, x + 230 * flip * s, 470); c.stroke();
        const R = njRand(x | 0); for (let i = 0; i < 46; i++) { const a = R() * TAU, d = R() * 150 * s; c.fillStyle = ['#ff9ccf', '#ffb8dc', '#e870a8', '#ffd0e8'][i % 4]; c.beginPath(); c.arc(x + 130 * flip * s + Math.cos(a) * d * 1.3, 400 + Math.sin(a) * d * 0.7, (24 + R() * 26) * s, 0, TAU); c.fill(); } };
      tree(120, 1.1, 1); tree(1790, 1.05, -1);
      /* torii */ c.fillStyle = '#c8282c'; c.fillRect(1120, 400, 26, 320); c.fillRect(1330, 400, 26, 320); c.fillRect(1095, 450, 286, 20); c.fillStyle = '#1a0a12'; c.beginPath(); c.moveTo(1070, 392); c.quadraticCurveTo(1238, 410, 1406, 392); c.lineTo(1414, 372); c.quadraticCurveTo(1238, 392, 1062, 372); c.fill(); c.fillStyle = '#c8282c'; c.fillRect(1080, 392, 316, 16);
      /* lanternes de pierre */ for (const x of [700, 1560]) { c.fillStyle = '#5a4658'; c.fillRect(x - 10, 620, 20, 100); c.fillRect(x - 34, 600, 68, 20); c.fillRect(x - 26, 560, 52, 42); c.beginPath(); c.moveTo(x - 44, 562); c.lineTo(x, 528); c.lineTo(x + 44, 562); c.fill(); c.fillStyle = '#ffcf6a'; c.fillRect(x - 14, 570, 28, 24); } },
    lights: [[700, 582], [1560, 582]],
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#c98a52', '#8a5530', '#5a3018', '#2a1408']); c.fillRect(0, 0, 1600, 340); c.fillStyle = '#e8b07a'; c.fillRect(0, 0, 1600, 10); c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < 1600; x += 80) c.fillRect(x, 14, 3, 286); for (let y = 40; y < 300; y += 46) c.fillRect(0, y, 1600, 2); const R = njRand(9); c.strokeStyle = 'rgba(60,25,10,.35)'; c.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = R() * 1600, y = 20 + R() * 260; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y + 4, x + 60, y); c.stroke(); } },
    plat(c, x0, x1, y, T) { c.strokeStyle = '#3a2014'; c.lineWidth = 3; for (const x of [x0 + 24, x1 - 24]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 900); c.stroke(); } c.fillStyle = BM_INK; rr(c, x0 - 4, y - 4, x1 - x0 + 8, 30, 8); c.fill(); c.fillStyle = '#9a5a2a'; rr(c, x0, y, x1 - x0, 22, 6); c.fill(); c.fillStyle = '#e0a060'; c.fillRect(x0 + 4, y, x1 - x0 - 8, 6); c.fillStyle = '#c8282c'; rr(c, x0 - 2, y - 2, 18, 26, 5); c.fill(); rr(c, x1 - 16, y - 2, 18, 26, 5); c.fill();
      const mx = (x0 + x1) / 2, sw = Math.sin(T * 1.6 + x0) * 0.12; c.save(); c.translate(mx, y + 22); c.rotate(sw); c.strokeStyle = '#3a2014'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22); c.stroke(); njGlow(c, 0, 44, 60, 'rgba(255,180,80,.35)'); c.fillStyle = '#e8282c'; c.beginPath(); c.ellipse(0, 44, 15, 21, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd06a'; c.fillRect(-15, 41, 30, 6); c.restore(); },
  },
  toits: {
    dust: '#a8acc0', amb: 'rain',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#060a22', '#141a44', '#3a2260', '#5a2a66']); c.fillRect(0, 0, 1600, 900); const R = njRand(4); c.fillStyle = '#fff'; for (let i = 0; i < 140; i++) { c.globalAlpha = 0.3 + R() * 0.7; c.fillRect(R() * 1600, R() * 520, 2, 2); } c.globalAlpha = 1;
      njGlow(c, 290, 170, 190, 'rgba(220,230,255,.35)'); c.fillStyle = '#f2eed8'; c.beginPath(); c.arc(290, 170, 64, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,150,130,.35)'; for (const [x, y, r] of [[270, 150, 14], [310, 190, 10], [300, 145, 7], [262, 192, 8]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } },
    L0(c) { const R = njRand(21); let x = 0; while (x < 1900) { const w = 60 + R() * 110, h = 140 + R() * 260; c.fillStyle = '#1c1c44'; c.fillRect(x, 660 - h, w, h + 240); c.fillStyle = 'rgba(255,220,140,.45)'; for (let yy = 660 - h + 14; yy < 640; yy += 18) for (let xx = x + 8; xx < x + w - 8; xx += 14) if (R() < 0.3) c.fillRect(xx, yy, 5, 7); x += w + 4; } },
    L1(c) { const R = njRand(33); let x = -40; while (x < 1900) { const w = 120 + R() * 170, h = 260 + R() * 260; c.fillStyle = '#121232'; c.fillRect(x, 700 - h, w, h + 200); c.fillStyle = 'rgba(255,230,160,.8)'; for (let yy = 700 - h + 20; yy < 680; yy += 26) for (let xx = x + 12; xx < x + w - 14; xx += 22) if (R() < 0.35) c.fillRect(xx, yy, 10, 13);
        if (R() < 0.5) { const col = pick(['#ff3bd4', '#3bf0ff', '#ffe03b']), t = pick(['RAMEN', 'NINJA', 'BAR', 'HOTEL', 'SUSHI']); c.save(); c.font = `900 34px ${FONT}`; c.shadowColor = col; c.shadowBlur = 22; c.fillStyle = col; c.textAlign = 'center'; c.fillText(t, x + w / 2, 700 - h + 60 + R() * 80); c.restore(); }
        x += w + 10; } },
    L2(c) { c.fillStyle = '#0a0a1e'; c.fillRect(1500, 470, 160, 250); for (const lx of [1515, 1640]) c.fillRect(lx, 420, 10, 60); c.beginPath(); c.ellipse(1580, 420, 90, 26, 0, 0, TAU); c.fill(); c.fillRect(1490, 330, 180, 90); c.beginPath(); c.moveTo(1490, 330); c.lineTo(1580, 270); c.lineTo(1670, 330); c.fill();
      c.fillRect(220, 330, 8, 390); c.fillRect(180, 420, 90, 6); c.fillRect(196, 380, 58, 5); c.fillRect(80, 600, 190, 120); c.fillRect(360, 650, 120, 70); c.fillStyle = '#16163a'; for (let i = 0; i < 5; i++) c.fillRect(92 + i * 36, 616, 22, 22); },
    lights: [[224, 330, 'blink']],
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#6a6f82', '#3a3d4c', '#24252f', '#121218']); c.fillRect(0, 0, 1600, 340); c.fillStyle = '#8a90a2'; c.fillRect(0, 0, 1600, 12); c.fillStyle = 'rgba(0,0,0,.3)'; for (let x = 0; x < 1600; x += 110) c.fillRect(x, 12, 3, 288); c.fillStyle = 'rgba(20,20,30,.6)'; for (const x of [260, 900, 1340]) { rr(c, x, 40, 90, 50, 6); c.fill(); } c.fillStyle = 'rgba(255,255,255,.12)'; for (const x of [260, 900, 1340]) for (let i = 0; i < 4; i++) c.fillRect(x + 10, 48 + i * 11, 70, 4); },
    plat(c, x0, x1, y) { c.fillStyle = BM_INK; rr(c, x0 - 4, y - 4, x1 - x0 + 8, 32, 4); c.fill(); c.fillStyle = '#6a7284'; c.fillRect(x0, y, x1 - x0, 8); c.fillRect(x0, y + 18, x1 - x0, 8); c.fillStyle = '#4a5062'; c.fillRect(x0 + 6, y + 8, x1 - x0 - 12, 10); c.fillStyle = '#9aa2b4'; for (let x = x0 + 14; x < x1 - 10; x += 34) { c.beginPath(); c.arc(x, y + 4, 2.5, 0, TAU); c.fill(); }
      for (const xe of [x0, x1 - 34]) { c.save(); c.beginPath(); c.rect(xe, y, 34, 26); c.clip(); for (let k = -2; k < 6; k++) { c.fillStyle = k % 2 ? '#1a1a1a' : '#ffd03a'; c.beginPath(); c.moveTo(xe + k * 12, y + 26); c.lineTo(xe + k * 12 + 12, y + 26); c.lineTo(xe + k * 12 + 38, y); c.lineTo(xe + k * 12 + 26, y); c.fill(); } c.restore(); }
      c.strokeStyle = '#2a2e3a'; c.lineWidth = 4; for (const x of [x0 + 30, x1 - 30]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 900); c.stroke(); } },
  },
  bambou: {
    dust: '#d8d4a0', amb: 'leaf',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#f4fae0', '#d8efc0', '#a8d8a0', '#6aac7a']); c.fillRect(0, 0, 1600, 900); njGlow(c, 260, 120, 420, 'rgba(255,255,220,.7)'); },
    L0(c) { njRidge(c, 1900, 560, 70, 3, 'rgba(140,196,150,.8)'); njRidge(c, 1900, 610, 50, 8, 'rgba(110,176,124,.9)'); },
    L1(c) { const R = njRand(41); for (let i = 0; i < 42; i++) { const x = R() * 1900, w = 9 + R() * 7; c.fillStyle = `rgba(${100 + R() * 30},${160 + R() * 30},${110 + R() * 20},.85)`; c.fillRect(x, -10, w, 760); c.fillStyle = 'rgba(60,110,70,.5)'; for (let y = 40 + R() * 60; y < 740; y += 70 + R() * 30) c.fillRect(x - 1, y, w + 2, 4); }
      c.fillStyle = njVG(c, 420, 760, ['rgba(255,255,240,0)', 'rgba(240,250,230,.65)']); c.fillRect(0, 420, 1900, 340); },
    L2(c) { const R = njRand(77); for (const x of [40, 130, 330, 1500, 1640, 1820, 960]) { const w = 26 + R() * 14; const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#2a5a2a'); g.addColorStop(0.35, '#5a9a4a'); g.addColorStop(1, '#244a24'); c.fillStyle = g; c.fillRect(x, -20, w, 760); c.fillStyle = '#1e3f1e'; for (let y = 30 + R() * 50; y < 740; y += 96) { c.fillRect(x - 3, y, w + 6, 7); c.fillStyle = '#7ab85a'; c.fillRect(x - 2, y - 3, w + 4, 2); c.fillStyle = '#1e3f1e'; }
        c.fillStyle = '#2f6a2f'; for (let k = 0; k < 5; k++) { const y = 60 + R() * 420, d = R() < 0.5 ? -1 : 1; c.save(); c.translate(x + w / 2, y); c.rotate(d * (0.5 + R() * 0.5)); c.beginPath(); c.ellipse(d * 50, 0, 56, 10, 0, 0, TAU); c.fill(); c.restore(); } } },
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#6a4a2a', '#4a3420', '#2a1c0e']); c.fillRect(0, 0, 1600, 340); c.fillStyle = '#6aa83a'; c.fillRect(0, 0, 1600, 14); const R = njRand(12); c.fillStyle = '#7ec04a'; for (let x = 0; x < 1600; x += 7) { const h = 6 + R() * 16; c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 3, -h); c.lineTo(x + 6, 4); c.fill(); } c.fillStyle = '#8a7a6a'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(R() * 1600, 40 + R() * 240, 10 + R() * 18, 7 + R() * 8, 0, 0, TAU); c.fill(); } },
    plat(c, x0, x1, y) { for (let k = 0; k < 3; k++) { const yy = y + k * 9; c.fillStyle = BM_INK; rr(c, x0 - 3, yy - 2, x1 - x0 + 6, 12, 6); c.fill(); const g = c.createLinearGradient(0, yy, 0, yy + 9); g.addColorStop(0, '#a8d86a'); g.addColorStop(1, '#4a8a2a'); c.fillStyle = g; rr(c, x0, yy, x1 - x0, 8, 4); c.fill(); c.fillStyle = '#3a6a22'; for (let x = x0 + 40 + k * 17; x < x1 - 10; x += 70) c.fillRect(x, yy, 4, 8); }
      c.strokeStyle = '#8a5a2a'; c.lineWidth = 4; for (const x of [x0 + 18, x1 - 18]) { c.beginPath(); c.moveTo(x - 8, y - 2); c.lineTo(x + 8, y + 28); c.moveTo(x + 8, y - 2); c.lineTo(x - 8, y + 28); c.stroke(); c.strokeStyle = 'rgba(120,80,40,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 900); c.stroke(); c.strokeStyle = '#8a5a2a'; c.lineWidth = 4; } },
  },
  volcan: {
    dust: '#7a5a50', amb: 'ember',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#0e0303', '#2e0a06', '#6a1a08', '#c8461a', '#ff8a3a']); c.fillRect(0, 0, 1600, 900); const R = njRand(2); c.fillStyle = 'rgba(40,10,10,.55)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(R() * 1600, 80 + R() * 300, 200 + R() * 200, 30 + R() * 30, 0, 0, TAU); c.fill(); } },
    L0(c) { c.fillStyle = '#2a0c08'; c.beginPath(); c.moveTo(300, 760); c.lineTo(880, 270); c.lineTo(1020, 270); c.lineTo(1640, 760); c.fill(); njGlow(c, 950, 270, 220, 'rgba(255,120,40,.7)'); c.strokeStyle = '#ff7a2a'; c.lineCap = 'round'; c.shadowColor = '#ff5a1a'; c.shadowBlur = 16; for (const [a, b, w] of [[900, 640, 7], [980, 760, 9], [1010, 1160, 6]]) { c.lineWidth = w; c.beginPath(); c.moveTo(a, 280); c.bezierCurveTo(a + (b - a) * 0.3, 420, b - 40, 520, b, 700); c.stroke(); } c.shadowBlur = 0; },
    L1(c) { const R = njRand(13); for (let i = 0; i < 12; i++) { const x = R() * 1900, h = 180 + R() * 220, w = 60 + R() * 90; c.fillStyle = '#1c0806'; c.beginPath(); c.moveTo(x - w, 760); c.lineTo(x - w * 0.3, 760 - h); c.lineTo(x + w * 0.1, 760 - h * 0.86); c.lineTo(x + w * 0.4, 760 - h * 1.05); c.lineTo(x + w, 760); c.fill(); c.strokeStyle = 'rgba(255,110,40,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + w * 0.4, 760 - h * 1.05); c.lineTo(x + w, 760); c.stroke(); } },
    L2(c) { const R = njRand(17); for (const x of [60, 260, 1650, 1830]) { const h = 220 + R() * 160; c.fillStyle = '#120404'; c.beginPath(); c.moveTo(x - 110, 760); c.lineTo(x - 40, 760 - h); c.lineTo(x + 30, 760 - h * 0.8); c.lineTo(x + 100, 760); c.fill(); c.strokeStyle = '#ff6a1a'; c.lineWidth = 3; c.shadowColor = '#ff4a0a'; c.shadowBlur = 12; c.beginPath(); c.moveTo(x - 20, 760 - h * 0.7); c.lineTo(x, 760 - h * 0.45); c.lineTo(x - 18, 760 - h * 0.25); c.stroke(); c.shadowBlur = 0; } },
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#4a2e28', '#2a1a18', '#140c0a']); c.fillRect(0, 0, 1600, 340); c.fillStyle = '#6a4038'; c.fillRect(0, 0, 1600, 10); NJ_PAINT.volcan.cracks = []; const R = njRand(5); c.strokeStyle = 'rgba(255,110,40,.55)'; c.lineWidth = 2; c.shadowColor = '#ff5a1a'; c.shadowBlur = 6; for (let i = 0; i < 9; i++) { let x = R() * 1600, y = 12; const pts = [[x, y]]; for (let k = 0; k < 3; k++) { x += (R() - 0.5) * 40; y += 14 + R() * 26; pts.push([x, y]); } NJ_PAINT.volcan.cracks.push(pts); c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } c.shadowBlur = 0; },
    plat(c, x0, x1, y, T) { const R = njRand(x0 | 0); njGlow(c, (x0 + x1) / 2, y + 30, (x1 - x0) * 0.6, `rgba(255,90,20,${0.25 + 0.1 * Math.sin(T * 3 + x0)})`); c.fillStyle = BM_INK; c.beginPath(); c.moveTo(x0 - 6, y - 3); c.lineTo(x1 + 6, y - 3); c.lineTo(x1 - 10, y + 30); for (let x = x1 - 20; x > x0 + 10; x -= 30) c.lineTo(x, y + 28 + R() * 14); c.lineTo(x0 + 10, y + 30); c.fill(); c.fillStyle = '#4a2c26'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 - 12, y + 24); for (let x = x1 - 22; x > x0 + 12; x -= 30) c.lineTo(x, y + 22 + R() * 12); c.lineTo(x0 + 12, y + 24); c.fill(); c.fillStyle = '#7a4a40'; c.fillRect(x0 + 2, y, x1 - x0 - 4, 6); },
  },
  glace: {
    dust: '#ffffff', amb: 'snow',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#030d22', '#0a2650', '#1e5a90', '#5aa0d0']); c.fillRect(0, 0, 1600, 900); const R = njRand(8); c.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { c.globalAlpha = 0.3 + R() * 0.7; c.fillRect(R() * 1600, R() * 420, 2, 2); } c.globalAlpha = 1; },
    L0(c) { const R = njRand(31); for (let i = 0; i < 7; i++) { const x = i * 300 + R() * 80, h = 260 + R() * 160, w = 240 + R() * 80; c.fillStyle = '#7eaed0'; c.beginPath(); c.moveTo(x - w, 720); c.lineTo(x, 720 - h); c.lineTo(x + w, 720); c.fill(); c.fillStyle = '#a8cfe8'; c.beginPath(); c.moveTo(x, 720 - h); c.lineTo(x + w, 720); c.lineTo(x + w * 0.2, 720); c.fill(); c.fillStyle = '#f4fbff'; c.beginPath(); c.moveTo(x - w * 0.26, 720 - h * 0.74); c.lineTo(x, 720 - h); c.lineTo(x + w * 0.26, 720 - h * 0.74); c.lineTo(x + w * 0.1, 720 - h * 0.66); c.lineTo(x - w * 0.06, 720 - h * 0.76); c.fill(); } },
    L1(c) { const cx = 980; c.fillStyle = '#5a88b0'; c.fillRect(cx - 330, 620, 660, 120); c.fillStyle = '#6e9cc4'; for (let i = 0; i < 6; i++) { const x = cx - 290 + i * 116; c.fillRect(x, 400, 40, 220); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 6, 400, 8, 220); c.fillStyle = '#6e9cc4'; } c.fillStyle = '#4a7aa4'; c.fillRect(cx - 320, 380, 640, 30); c.beginPath(); c.moveTo(cx - 340, 380); c.lineTo(cx, 280); c.lineTo(cx + 340, 380); c.fill(); c.fillStyle = 'rgba(160,240,255,.6)'; c.beginPath(); c.arc(cx, 345, 22, 0, TAU); c.fill(); njGlow(c, cx, 520, 220, 'rgba(120,220,255,.25)'); },
    L2(c) { const R = njRand(99); for (const x of [90, 260, 1600, 1800]) for (let k = 0; k < 4; k++) { const h = 120 + R() * 200, w = 26 + R() * 20, a = (R() - 0.5) * 0.5; c.save(); c.translate(x + k * 30, 740); c.rotate(a); c.fillStyle = 'rgba(190,232,255,.75)'; c.beginPath(); c.moveTo(-w, 0); c.lineTo(0, -h); c.lineTo(w, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(0, -h); c.lineTo(w * 0.3, 0); c.lineTo(0, 0); c.fill(); c.restore(); } },
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#c8e6f8', '#8ab8d8', '#4a7aa0', '#2a4a6a']); c.fillRect(0, 0, 1600, 340); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 18); for (let x = 0; x <= 1600; x += 40) c.quadraticCurveTo(x + 20, 26 + Math.sin(x) * 6, x + 40, 16); c.lineTo(1600, 0); c.lineTo(0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; const R = njRand(4); for (let i = 0; i < 24; i++) { const x = R() * 1600, y = 40 + R() * 200; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50, y - 22); c.stroke(); } },
    plat(c, x0, x1, y) { c.fillStyle = 'rgba(200,236,255,.9)'; c.strokeStyle = BM_INK; c.lineWidth = 4; rr(c, x0, y, x1 - x0, 24, 6); c.fill(); c.stroke(); c.fillStyle = '#fff'; rr(c, x0 - 2, y - 6, x1 - x0 + 4, 12, 6); c.fill(); c.fillStyle = 'rgba(200,236,255,.9)'; for (let x = x0 + 20; x < x1 - 10; x += 34) { const h = 16 + ((x * 7) % 22); c.beginPath(); c.moveTo(x - 7, y + 22); c.lineTo(x, y + 22 + h); c.lineTo(x + 7, y + 22); c.fill(); } },
  },
  espace: {
    dust: '#9ac0ff', amb: 'star',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#03020a', '#0a0620', '#160a34', '#0a0618']); c.fillRect(0, 0, 1600, 900); for (const [x, y, r, col] of [[400, 300, 380, 'rgba(160,60,220,.28)'], [900, 200, 300, 'rgba(40,180,220,.22)'], [1300, 560, 340, 'rgba(220,60,160,.2)']]) njGlow(c, x, y, r, col); const R = njRand(6); c.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { c.globalAlpha = 0.3 + R() * 0.7; const s = R() < 0.1 ? 3 : 1.6; c.fillRect(R() * 1600, R() * 900, s, s); } c.globalAlpha = 1;
      const px = 1180, py = 300; njGlow(c, px, py, 230, 'rgba(255,140,90,.3)'); const g = c.createLinearGradient(px - 130, py - 130, px + 130, py + 130); g.addColorStop(0, '#ffc08a'); g.addColorStop(0.5, '#d8605a'); g.addColorStop(1, '#4a1a4a'); c.fillStyle = g; c.beginPath(); c.arc(px, py, 130, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(px, py, 130, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i++) c.fillRect(px - 140, py - 120 + i * 44, 280, 14); c.restore(); c.strokeStyle = 'rgba(255,220,180,.7)'; c.lineWidth = 8; c.beginPath(); c.ellipse(px, py, 230, 46, -0.3, 0, TAU); c.stroke(); },
    L0(c) { c.fillStyle = 'rgba(30,34,60,.9)'; c.fillRect(300, 380, 240, 20); c.fillRect(400, 330, 40, 120); c.beginPath(); c.arc(420, 390, 46, 0, TAU); c.fill(); c.fillRect(1400, 520, 160, 12); c.fillRect(1460, 480, 30, 90); },
    L1(c) { c.fillStyle = '#0d0f20'; c.fillRect(0, 0, 1900, 900); c.globalCompositeOperation = 'destination-out'; for (const x of [130, 690, 1250]) { rr(c, x, 120, 520, 480, 60); c.fill(); } c.globalCompositeOperation = 'source-over'; for (const x of [130, 690, 1250]) { c.strokeStyle = '#3a4060'; c.lineWidth = 22; rr(c, x, 120, 520, 480, 60); c.stroke(); c.strokeStyle = 'rgba(80,240,255,.6)'; c.lineWidth = 3; rr(c, x + 12, 132, 496, 456, 50); c.stroke(); c.fillStyle = '#5a6488'; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(x + 30 + k * 51, 112, 4, 0, TAU); c.fill(); } } c.fillStyle = '#1a1d34'; c.fillRect(0, 620, 1900, 300); },
    L2(c) { c.fillStyle = '#20243c'; c.fillRect(-10, 30, 1920, 34); c.fillStyle = '#2c3254'; c.fillRect(-10, 64, 1920, 14); c.fillStyle = '#151830'; for (const x of [60, 1680]) { c.fillRect(x, 560, 200, 180); c.fillStyle = '#0a2a3a'; rr(c, x + 20, 580, 160, 70, 8); c.fill(); c.fillStyle = '#151830'; } c.strokeStyle = '#2a2e48'; c.lineWidth = 6; for (const x of [500, 1300]) { c.beginPath(); c.moveTo(x, 78); c.quadraticCurveTo(x + 60, 200, x + 120, 78); c.stroke(); } },
    lights: [[160, 615, 'console'], [1780, 615, 'console']],
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#4a5068', '#2e3246', '#1a1c2a', '#0c0d16']); c.fillRect(0, 0, 1600, 340); c.save(); c.shadowColor = '#3bf0ff'; c.shadowBlur = 18; c.fillStyle = '#5af4ff'; c.fillRect(0, 0, 1600, 5); c.restore(); c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < 1600; x += 100) c.fillRect(x, 5, 3, 295); for (let y = 60; y < 300; y += 60) c.fillRect(0, y, 1600, 3); c.fillStyle = '#7a84a8'; for (let x = 10; x < 1600; x += 100) for (let y = 15; y < 300; y += 60) { c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); } },
    plat(c, x0, x1, y, T) { const fl = 0.7 + 0.3 * Math.sin(T * 30 + x0); for (const x of [x0 + 40, x1 - 40]) { const g = c.createLinearGradient(0, y + 20, 0, y + 90); g.addColorStop(0, `rgba(80,240,255,${0.55 * fl})`); g.addColorStop(1, 'rgba(80,240,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 14, y + 20); c.lineTo(x + 14, y + 20); c.lineTo(x + 6, y + 90); c.lineTo(x - 6, y + 90); c.fill(); }
      c.fillStyle = BM_INK; rr(c, x0 - 4, y - 4, x1 - x0 + 8, 30, 12); c.fill(); c.fillStyle = '#262a44'; rr(c, x0, y, x1 - x0, 22, 10); c.fill(); c.save(); c.shadowColor = '#3bf0ff'; c.shadowBlur = 16; c.fillStyle = '#5af4ff'; c.fillRect(x0 + 8, y, x1 - x0 - 16, 4); c.restore(); c.fillStyle = '#ff3bd4'; for (let x = x0 + 26; x < x1 - 20; x += 46) c.fillRect(x, y + 12, 12, 4); },
  },
  jungle: {
    dust: '#c8b888', amb: 'firefly',
    sky(c) { c.fillStyle = njVG(c, 0, 900, ['#14402f', '#2a6a4a', '#6aaa6a', '#c0e294']); c.fillRect(0, 0, 1600, 900); c.fillStyle = 'rgba(255,255,200,.12)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(200 + i * 260, 0); c.lineTo(280 + i * 260, 0); c.lineTo(520 + i * 260, 900); c.lineTo(380 + i * 260, 900); c.fill(); } },
    L0(c) { const R = njRand(52); for (let i = 0; i < 26; i++) { const x = R() * 1900, y = 420 + R() * 200; c.fillStyle = `rgba(${50 + R() * 20},${110 + R() * 30},${80 + R() * 20},.75)`; c.beginPath(); c.arc(x, y, 70 + R() * 70, 0, TAU); c.fill(); c.fillRect(x - 8, y, 16, 400); } },
    L1(c) { const R = njRand(61); for (const x of [180, 620, 1080]) { const w = 70 + R() * 30; c.fillStyle = '#26402a'; c.beginPath(); c.moveTo(x - w * 1.8, 760); c.quadraticCurveTo(x - w * 0.6, 640, x - w / 2, 0); c.lineTo(x + w / 2, 0); c.quadraticCurveTo(x + w * 0.6, 640, x + w * 1.8, 760); c.fill(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 4; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 18, 0); c.lineTo(x + k * 22, 700); c.stroke(); } }
      c.strokeStyle = '#3a6a2a'; c.lineWidth = 6; for (let i = 0; i < 14; i++) { const x = R() * 1900, l = 150 + R() * 300; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 30, l / 2, x - 10, l); c.stroke(); c.fillStyle = '#4a8a32'; for (let y = 30; y < l; y += 40) { c.beginPath(); c.ellipse(x + 8, y, 12, 6, 0.5, 0, TAU); c.fill(); } }
      c.fillStyle = '#3a4a3a'; c.beginPath(); c.moveTo(1380, 760); c.lineTo(1400, 220); c.lineTo(1640, 200); c.lineTo(1680, 760); c.fill(); },
    L2(c) { const leaf = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = '#1a4a1c'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(120, -70, 260, 0); c.quadraticCurveTo(120, 70, 0, 0); c.fill(); c.strokeStyle = '#2f6a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(250, 0); c.stroke(); c.restore(); };
      for (const [x, y, a, s] of [[-20, 40, 0.4, 1.2], [60, -10, 0.9, 1], [1920, 40, Math.PI - 0.4, 1.2], [1850, -10, Math.PI - 0.9, 1], [0, 640, -0.5, 0.9], [1900, 660, Math.PI + 0.5, 0.9]]) leaf(x, y, a, s); },
    water: [1470, 1590, 220],
    gnd(c) { c.fillStyle = njVG(c, 0, 300, ['#6a4422', '#4a2e16', '#241608']); c.fillRect(0, 0, 1600, 340); c.fillStyle = '#4a8a2a'; c.fillRect(0, 0, 1600, 14); const R = njRand(14); c.fillStyle = '#62a83a'; for (let x = 0; x < 1600; x += 6) { const h = 8 + R() * 20; c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 3, -h); c.lineTo(x + 6, 6); c.fill(); } c.strokeStyle = '#3a2410'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const x = R() * 1600; c.beginPath(); c.moveTo(x, 20); c.quadraticCurveTo(x + 40, 80, x + 100, 70 + R() * 60); c.stroke(); } },
    plat(c, x0, x1, y) { c.fillStyle = BM_INK; rr(c, x0 - 4, y - 4, x1 - x0 + 8, 32, 14); c.fill(); c.fillStyle = '#6a4422'; rr(c, x0, y, x1 - x0, 24, 12); c.fill(); c.strokeStyle = 'rgba(30,15,5,.5)'; c.lineWidth = 2; for (let x = x0 + 20; x < x1 - 20; x += 26) { c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x + 18, y + 10); c.stroke(); } c.fillStyle = '#5a9a2a'; rr(c, x0 + 2, y - 4, x1 - x0 - 4, 9, 4); c.fill();
      c.strokeStyle = '#3a6a22'; c.lineWidth = 4; for (let x = x0 + 30; x < x1 - 20; x += 90) { const l = 40 + ((x * 13) % 50); c.beginPath(); c.moveTo(x, y + 22); c.quadraticCurveTo(x + 10, y + 22 + l / 2, x - 4, y + 22 + l); c.stroke(); c.fillStyle = '#4a8a32'; c.beginPath(); c.ellipse(x - 4, y + 22 + l, 9, 5, 0.6, 0, TAU); c.fill(); } },
  },
};
/* ---------- cache des couches ---------- */
function njLayers(ar) {
  const sea = typeof seaKey === 'function' ? seaKey() || '' : '', key = ar + ':' + sea;
  if (NJD.cache[key]) return NJD.cache[key];
  const P = NJ_PAINT[ar], sky = njCv(1600, 900), L = [njCv(1900, 900), njCv(1900, 900), njCv(1900, 900)], g = njCv(1600, 340);
  P.sky(sky.getContext('2d')); L.forEach((cv, i) => { const c = cv.getContext('2d'); c.translate(0, 0); P['L' + i](c); });
  P.gnd(g.getContext('2d'));
  return (NJD.cache[key] = { sky, L, g });
}
/* ---------- particules d'ambiance (écran) ---------- */
function njAmb(c, kind, T, dt) {
  if (NJD.ambK !== kind) { NJD.ambK = kind; NJD.amb = Array.from({ length: kind === 'rain' ? 90 : 55 }, () => ({ x: Math.random() * 1600, y: Math.random() * 900, s: Math.random(), p: Math.random() * TAU })); }
  for (const a of NJD.amb) {
    if (kind === 'petal' || kind === 'leaf') { a.y += (40 + a.s * 50) * dt; a.x += (Math.sin(T + a.p) * 40 - 30) * dt; if (a.y > 910) { a.y = -10; a.x = Math.random() * 1700; } c.save(); c.translate(a.x, a.y); c.rotate(T * (1 + a.s) + a.p); c.fillStyle = kind === 'petal' ? (a.s > 0.5 ? '#ffb8dc' : '#ff8cc6') : a.s > 0.5 ? '#7ab84a' : '#4a8a2a'; c.beginPath(); c.ellipse(0, 0, kind === 'petal' ? 7 : 10, kind === 'petal' ? 4 : 4.5, 0, 0, TAU); c.fill(); c.restore(); }
    else if (kind === 'rain') { a.y += (1100 + a.s * 500) * dt; a.x -= 260 * dt; if (a.y > 910) { a.y = -20; a.x = Math.random() * 1800; } c.strokeStyle = `rgba(170,200,255,${0.25 + a.s * 0.3})`; c.lineWidth = 2; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + 9, a.y - 32); c.stroke(); }
    else if (kind === 'snow') { a.y += (50 + a.s * 70) * dt; a.x += Math.sin(T * 1.3 + a.p) * 30 * dt; if (a.y > 910) { a.y = -10; a.x = Math.random() * 1600; } c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(a.x, a.y, 2 + a.s * 3, 0, TAU); c.fill(); }
    else if (kind === 'ember') { a.y -= (60 + a.s * 90) * dt; a.x += Math.sin(T * 2 + a.p) * 40 * dt; if (a.y < -10) { a.y = 910; a.x = Math.random() * 1600; } const fl = 0.5 + 0.5 * Math.sin(T * 9 + a.p); c.fillStyle = `rgba(255,${120 + a.s * 100},40,${0.5 + fl * 0.5})`; c.beginPath(); c.arc(a.x, a.y, 1.5 + a.s * 2.5, 0, TAU); c.fill(); }
    else if (kind === 'star') { a.x -= (80 + a.s * 260) * dt; if (a.x < -20) { a.x = 1620; a.y = Math.random() * 900; } c.strokeStyle = `rgba(200,230,255,${0.2 + a.s * 0.5})`; c.lineWidth = 1.5 + a.s; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + 10 + a.s * 30, a.y); c.stroke(); }
    else if (kind === 'firefly') { a.x += Math.sin(T * 0.7 + a.p) * 30 * dt; a.y += Math.cos(T * 0.9 + a.p * 2) * 24 * dt; const fl = 0.5 + 0.5 * Math.sin(T * 3 + a.p * 5); njGlow(c, a.x, a.y, 14, `rgba(220,255,120,${0.45 * fl})`); c.fillStyle = `rgba(240,255,170,${fl})`; c.beginPath(); c.arc(a.x, a.y, 2.5, 0, TAU); c.fill(); }
  }
}
/* ---------- décor : appelé par le moteur pour chaque couche ---------- */
function njDecor(c, st, T, cam, layer, g) {
  const PLS = (g && g.PL) || NJ_PL;
  const ar = NJ_AR[st.ar || 0].id, P = NJ_PAINT[ar], C = njLayers(ar), th = typeof seaTheme === 'function' ? seaTheme() : null;
  const now = performance.now(), dt = Math.min(0.05, (now - (NJD.lt || now)) / 1000); if (layer === 'back') NJD.lt = now;
  BMC.dust = P.dust;
  const VW = cam.VW || 1600, VH = cam.VH || 900, CS = Math.max(VW / 1600, VH / 900);
  const cover = () => { c.save(); c.translate(VW / 2, VH / 2); c.scale(CS, CS); c.translate(-800, -450); }; /* décor 1600×900 agrandi pour couvrir tout l'écran */
  if (layer === 'back') {
    cover();
    c.drawImage(C.sky, 0, 0);
    /* aurores, cratère, étoiles qui scintillent : animés */
    if (ar === 'glace') { for (let k = 0; k < 3; k++) { c.save(); c.globalAlpha = 0.28; const g = c.createLinearGradient(0, 60, 0, 380); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, ['#3bffa8', '#3be0ff', '#b06bff'][k]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 400); for (let x = 0; x <= 1600; x += 40) c.lineTo(x, 140 + k * 50 + Math.sin(x * 0.004 + T * (0.4 + k * 0.15) + k) * 60); c.lineTo(1600, 400); c.fill(); c.restore(); } }
    NJ_K.forEach((k, i) => {
      const sc = 1 + (cam.z - 1) * k, dx = -(cam.x - 800) * k, dy = -(cam.y - 450) * k * 0.5;
      c.save(); c.translate(800, 450); c.scale(sc, sc); c.translate(-950 + dx, -450 + dy); c.drawImage(C.L[i], 0, 0);
      if (i === 0 && ar === 'volcan') { njGlow(c, 950, 270, 260, `rgba(255,110,30,${0.25 + 0.2 * Math.sin(T * 2)})`); for (let s = 0; s < 6; s++) { const ph = (T * 0.25 + s / 6) % 1; c.fillStyle = `rgba(60,40,40,${0.5 * (1 - ph)})`; c.beginPath(); c.arc(950 + Math.sin(ph * 6 + s) * 40 + ph * 120, 250 - ph * 260, 30 + ph * 70, 0, TAU); c.fill(); } }
      if (i === 1 && ar === 'jungle') { const [x0, x1, y0] = P.water; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, 540); c.clip(); c.fillStyle = 'rgba(190,230,255,.85)'; c.fillRect(x0, y0, x1 - x0, 540); c.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 14; k++) { const yy = y0 + (((T * 420 + k * 61) % 560) | 0), xx = x0 + ((k * 37) % (x1 - x0)); c.fillRect(xx, yy, 6, 50); } c.restore(); for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x0 + 10 + k * 26, 758 + Math.sin(T * 6 + k) * 5, 22, 0, TAU); c.fill(); } }
      if (i === 2 && P.lights) for (const [x, y, kk] of P.lights) { if (kk === 'blink') { if (Math.floor(T * 1.5) % 2) { njGlow(c, x, y, 30, 'rgba(255,40,40,.8)'); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); } } else if (kk === 'console') { for (let q = 0; q < 8; q++) { const on = Math.sin(T * (2 + q) + q * 3) > 0.2; c.fillStyle = on ? ['#3bf0ff', '#ff3bd4', '#7dff6a', '#ffd84a'][q % 4] : 'rgba(255,255,255,.1)'; c.fillRect(x - 70 + (q % 4) * 40, y - 20 + Math.floor(q / 4) * 30, 24, 14); } } else njGlow(c, x, y, 70 + Math.sin(T * 9 + x) * 6, 'rgba(255,200,100,.45)'); }
      c.restore();
    });
    if (ar === 'toits') { for (const [bx, ph] of [[420, 0], [1250, 2]]) { const a = -Math.PI / 2 + Math.sin(T * 0.5 + ph) * 0.6; c.save(); c.translate(bx, 900); c.rotate(a); const g = c.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, 'rgba(200,220,255,.22)'); g.addColorStop(1, 'rgba(200,220,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -10); c.lineTo(900, -90); c.lineTo(900, 90); c.lineTo(0, 10); c.fill(); c.restore(); } }
    if (ar === 'dojo') { for (let b = 0; b < 4; b++) { const x = ((T * 40 + b * 380) % 1900) - 150, y = 200 + b * 36 + Math.sin(T + b) * 10, w = Math.sin(T * 8 + b) * 7; c.strokeStyle = 'rgba(60,20,50,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 12, y - w); c.lineTo(x, y); c.lineTo(x + 12, y - w); c.stroke(); } }
    if (ar === 'espace') { const ph = (T * 0.07) % 1; if (ph < 0.25) { const k = ph / 0.25, x = 1700 - k * 1900, y = 120 + k * 260; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 160, y - 22); c.stroke(); njGlow(c, x, y, 20, 'rgba(180,230,255,.9)'); } }
    c.restore();
    if (th && th.garland) seaGarland(c, 140, VW - 40, 98, T, th.garland, 16);
    return;
  }
  if (layer === 'world') {
    c.drawImage(C.g, 0, NJ.GY);
    if (ar === 'volcan' && P.cracks) { c.save(); c.translate(0, NJ.GY); c.strokeStyle = `rgba(255,200,80,${0.15 + 0.25 * Math.sin(T * 2.5)})`; c.lineWidth = 1.5; for (const pts of P.cracks) { c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } c.restore(); }
    if (th) { if (th.snow) seaSnowCap(c, 800, NJ.GY + 2, 1600, 14); emoji(c, th.deco, 90, NJ.GY - 34, 66, 0); emoji(c, th.deco, 1510, NJ.GY - 34, 66, 0); if (th.k === 'halloween') for (const x of [300, 1240]) emoji(c, '🎃', x, NJ.GY - 22, 44, 0); }
    for (const [x0, x1, y] of PLS[st.lay] || []) { P.plat(c, x0, x1, y, T); if (th && th.snow) seaSnowCap(c, (x0 + x1) / 2, y + 1, x1 - x0, 10); }
    return;
  }
  if (layer === 'front') return;
  if (layer === 'screen') { cover(); njAmb(c, P.amb, T, dt); if (th && th.snow && P.amb !== 'snow') njAmb2(c, T, dt); if (th && th.k === 'halloween') for (let b = 0; b < 3; b++) emoji(c, '🦇', ((T * 90 + b * 600) % 1900) - 150, 180 + b * 60 + Math.sin(T * 3 + b) * 30, 34, 0); c.restore(); }
}
function njAmb2(c, T, dt) { NJD.sn = NJD.sn || Array.from({ length: 50 }, () => [Math.random() * 1600, Math.random() * 900, Math.random()]); for (const a of NJD.sn) { a[1] += (50 + a[2] * 60) * dt; a[0] += Math.sin(T + a[2] * 9) * 20 * dt; if (a[1] > 910) { a[1] = -10; a[0] = Math.random() * 1600; } c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(a[0], a[1], 2 + a[2] * 3, 0, TAU); c.fill(); } }
/* ---------- pièges dessinés selon l'univers ---------- */
function njTrapDraw(c, st, tr, T, layer) {
  const ar = NJ_AR[st.ar || 0];
  if (layer === 'warn') {
    if (tr.ph !== 0) return; const pul = 0.5 + 0.5 * Math.sin(T * 18);
    if (tr.k === 'drop') { const k = Math.min(1, tr.t / 1.15); c.fillStyle = `rgba(0,0,0,${0.25 + k * 0.35})`; c.beginPath(); c.ellipse(tr.x, tr.gy + 3, 20 + k * 40, 6 + k * 9, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(255,60,60,${pul})`; c.lineWidth = 4; c.beginPath(); c.ellipse(tr.x, tr.gy + 3, 64, 16, 0, 0, TAU); c.stroke(); bmWarn(c, tr.x, 150, pul); }
    else if (tr.k === 'saw') { const x = tr.vx > 0 ? 70 : 1530; bmWarn(c, x, tr.y, pul); c.fillStyle = `rgba(255,60,60,${pul})`; c.beginPath(); const d = tr.vx > 0 ? 1 : -1; c.moveTo(x + d * 46, tr.y - 22); c.lineTo(x + d * 80, tr.y); c.lineTo(x + d * 46, tr.y + 22); c.fill(); }
    else { c.save(); c.beginPath(); c.rect(tr.x - 58, 0, 116, NJ.GY); c.clip(); c.globalAlpha = 0.18 + 0.2 * pul; for (let y = -120 + ((T * 200) % 60); y < NJ.GY; y += 60) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.moveTo(tr.x - 60, y); c.lineTo(tr.x + 60, y + 50); c.lineTo(tr.x + 60, y + 78); c.lineTo(tr.x - 60, y + 28); c.fill(); } c.restore(); bmWarn(c, tr.x, 150, pul); }
    return;
  }
  if (tr.ph !== 1) return;
  if (tr.k === 'drop') { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; for (const dx of [-30, 0, 30]) { c.beginPath(); c.moveTo(tr.x + dx, tr.y - 60); c.lineTo(tr.x + dx, tr.y - 160); c.stroke(); } if (ar.id === 'volcan' || ar.id === 'espace') njGlow(c, tr.x, tr.y, 80, 'rgba(255,140,40,.6)'); emoji(c, ar.drop, tr.x, tr.y, 96, T * 3); }
  else if (tr.k === 'saw') {
    c.save(); c.translate(tr.x, tr.y);
    if (ar.id === 'volcan') { njGlow(c, 0, 0, 70, 'rgba(255,120,30,.8)'); c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(255,90,20,.6)'; c.beginPath(); c.arc(-Math.sign(tr.vx) * (20 + k * 16), Math.sin(T * 20 + k) * 8, 22 - k * 3, 0, TAU); c.fill(); } }
    else if (ar.id === 'espace') { njGlow(c, 0, 0, 70, 'rgba(60,240,255,.8)'); c.rotate(T * 20); c.strokeStyle = '#bff8ff'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 40, 14, 0, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); }
    else { c.rotate(T * 22 * Math.sign(tr.vx)); c.fillStyle = BM_INK; c.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU, r = k % 2 ? 36 : 46; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); const g = c.createRadialGradient(-8, -8, 2, 0, 0, 40); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8a94a6'); c.fillStyle = g; c.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU, r = k % 2 ? 32 : 41; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = BM_INK; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); }
    c.restore();
  } else {
    const k = tr.t / 0.6, w = 58 * (k < 0.15 ? k / 0.15 : 1 - Math.max(0, k - 0.75) * 4);
    if (ar.id === 'volcan') { const g = c.createLinearGradient(tr.x - w, 0, tr.x + w, 0); g.addColorStop(0, 'rgba(255,80,20,0)'); g.addColorStop(0.3, '#ff6a1a'); g.addColorStop(0.5, '#fff0a0'); g.addColorStop(0.7, '#ff6a1a'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(tr.x - w, 0, w * 2, NJ.GY); for (let b = 0; b < 8; b++) { c.fillStyle = '#ffb43a'; c.beginPath(); c.arc(tr.x + Math.sin(T * 13 + b) * w * 0.7, NJ.GY - ((T * 900 + b * 97) % NJ.GY), 12, 0, TAU); c.fill(); } }
    else if (ar.id === 'espace' || ar.id === 'glace') { c.save(); c.shadowColor = ar.id === 'espace' ? '#3bf0ff' : '#a8e8ff'; c.shadowBlur = 40; const g = c.createLinearGradient(tr.x - w, 0, tr.x + w, 0); g.addColorStop(0, 'rgba(80,240,255,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(80,240,255,0)'); c.fillStyle = g; c.fillRect(tr.x - w, 0, w * 2, NJ.GY); c.restore(); }
    else { c.save(); c.strokeStyle = '#fff8b0'; c.shadowColor = '#ffe03b'; c.shadowBlur = 30; for (let b = 0; b < 3; b++) { c.lineWidth = b ? 4 : 10; c.beginPath(); let x = tr.x; c.moveTo(x, 0); for (let y = 0; y < NJ.GY; y += 50) { x = tr.x + (Math.random() - 0.5) * w * 1.4; c.lineTo(x, y); } c.lineTo(tr.x, NJ.GY); c.stroke(); } c.restore(); njGlow(c, tr.x, NJ.GY, 120, 'rgba(255,240,150,.6)'); }
  }
}
function bmWarn(c, x, y, pul) { c.save(); c.translate(x, y); c.scale(1 + pul * 0.15, 1 + pul * 0.15); c.fillStyle = '#ff3b3b'; c.beginPath(); c.moveTo(0, -36); c.lineTo(34, 26); c.lineTo(-34, 26); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 6); c.restore(); }

/* ---------- musique « baston » : tambours taiko, basse, koto pentatonique ---------- */
if (typeof PROG !== 'undefined') PROG.baston = { key: 50, bpm: 142, ch: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [10, 14, 17]], swing: 0 };
if (typeof STYLES !== 'undefined') STYLES.baston = function (a, s, t, P, B, ch, bar) {
  const k = P.key, bus = AU.mus, MIN = [0, 3, 5, 7, 10, 12, 15, 17];
  if (s === 0 || s === 3 || s === 6 || s === 10) INS.kick(a, t, s === 0 ? 0.7 : 0.5, bus);
  if (s === 4 || s === 12) { INS.snare(a, t, 0.45, bus); INS.clap(a, t, 0.25, bus); }
  if (s === 15 && bar % 2) INS.snare(a, t, 0.3, bus);
  INS.hat(a, t, s % 4 === 2 ? 0.4 : 0.16, bus);
  if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 8 === 6 ? 12 : 0)), t, B * 1.6, 0.26, bus);
  const r = seeded(bar * 16 + s); if ((s % 2 === 0 && r > 0.35) || s === 0) INS.pluck(a, mtof(k + 12 + MIN[Math.floor(seeded(bar * 5 + s * 3) * 8)]), t, 0.5, 0.1, bus);
  if (bar % 4 === 3 && s >= 12) INS.kick(a, t, 0.4, bus);
};
if (typeof CAT_MUSIC !== 'undefined') CAT_MUSIC.baston = 'baston';
/* ---------- bruitages de combat ---------- */
if (typeof SFX !== 'undefined' && typeof S === 'function') Object.assign(SFX, {
  njp: S((a, t) => { nz(a, t, 0.07, vca(a, t, 0.55, 0.001, 0.06), 'lowpass', 1800, 0.8); osc(a, 'sine', 170, t, 0.09, vca(a, t, 0.45, 0.001, 0.08), 70, 0.08); }),
  njk: S((a, t) => { nz(a, t, 0.1, vca(a, t, 0.6, 0.001, 0.09), 'lowpass', 1200, 0.8); osc(a, 'sine', 120, t, 0.13, vca(a, t, 0.55, 0.001, 0.12), 50, 0.12); }),
  njh: S((a, t) => { nz(a, t, 0.18, vca(a, t, 0.8, 0.001, 0.16, AU.sfx, 0.3), 'lowpass', 2600, 0.7, 300); osc(a, 'sine', 95, t, 0.25, vca(a, t, 0.7, 0.001, 0.22), 38, 0.22); nz(a, t, 0.03, vca(a, t, 0.4, 0.001, 0.025), 'highpass', 4000, 0.7); }),
  njw: S((a, t) => { INS.block(a, t, 0.6, AU.sfx, 520); osc(a, 'sine', 140, t, 0.12, vca(a, t, 0.4, 0.001, 0.1), 60, 0.1); }),
  njs: S((a, t) => { nz(a, t, 0.16, vca(a, t, 0.4, 0.002, 0.14), 'highpass', 3000, 0.8, 9000); osc(a, 'sine', 2600, t, 0.35, vca(a, t, 0.08, 0.001, 0.3, AU.sfx, 0.5)); osc(a, 'sine', 150, t, 0.1, vca(a, t, 0.35, 0.001, 0.09), 60, 0.09); }),
  njhm: S((a, t) => { osc(a, 'sine', 80, t, 0.4, vca(a, t, 0.8, 0.001, 0.35), 30, 0.35); [900, 1400, 2300].forEach((f) => osc(a, 'sine', f, t, 0.4, vca(a, t, 0.08, 0.001, 0.35))); nz(a, t, 0.25, vca(a, t, 0.6, 0.001, 0.2), 'lowpass', 1500); }),
  njblk: S((a, t) => { osc(a, 'triangle', 1700, t, 0.08, vca(a, t, 0.18, 0.001, 0.07)); nz(a, t, 0.05, vca(a, t, 0.3, 0.001, 0.04), 'bandpass', 3800, 3); }),
  njgb: S((a, t) => { for (let i = 0; i < 6; i++) osc(a, 'sine', 2000 + Math.random() * 3000, t + i * 0.025, 0.2, vca(a, t + i * 0.025, 0.08, 0.001, 0.18)); nz(a, t, 0.2, vca(a, t, 0.3, 0.001, 0.18), 'highpass', 5000); }),
  njko: S((a, t) => { osc(a, 'sine', 110, t, 0.8, vca(a, t, 0.8, 0.002, 0.75, AU.sfx, 0.6), 30, 0.75); nz(a, t, 0.6, vca(a, t, 0.7, 0.002, 0.55, AU.sfx, 0.5), 'lowpass', 3000, 0.7, 200); INS.bell(a, mtof(62), t + 0.05, 1.2, 0.08, AU.sfx); }),
  njwh: S((a, t) => nz(a, t, 0.12, vca(a, t, 0.22, 0.02, 0.09), 'bandpass', 900, 1.4, 3400)),
  njjump: S((a, t) => nz(a, t, 0.1, vca(a, t, 0.15, 0.01, 0.08), 'bandpass', 700, 1.5, 2200)),
  njthud: S((a, t) => { osc(a, 'sine', 90, t, 0.18, vca(a, t, 0.5, 0.001, 0.16), 40, 0.16); nz(a, t, 0.12, vca(a, t, 0.3, 0.001, 0.1), 'lowpass', 600); }),
  njpick: S((a, t) => { [76, 83].forEach((m, i) => INS.bell(a, mtof(m), t + i * 0.06, 0.6, 0.1, AU.sfx)); nz(a, t, 0.15, vca(a, t, 0.1, 0.01, 0.12), 'highpass', 5000); }),
  njbon: S((a, t) => { [72, 76, 79, 84].forEach((m, i) => INS.chip(a, mtof(m), t + i * 0.055, 0.12, 0.1, AU.sfx)); }),
  njrsp: S((a, t) => { osc(a, 'sine', 300, t, 0.5, vca(a, t, 0.15, 0.05, 0.4), 1200, 0.45); }),
  njwarn: S((a, t) => { [0, 0.16].forEach((d) => osc(a, 'square', 880, t + d, 0.1, vca(a, t + d, 0.07, 0.002, 0.08))); }),
  njfall: S((a, t) => osc(a, 'sine', 1300, t, 0.5, vca(a, t, 0.1, 0.01, 0.45), 300, 0.45)),
  njsaw: S((a, t) => osc(a, 'sawtooth', 220, t, 0.6, vca(a, t, 0.07, 0.02, 0.5), 260, 0.5)),
  njzap: S((a, t) => { nz(a, t, 0.5, vca(a, t, 0.6, 0.001, 0.45, AU.sfx, 0.4), 'highpass', 1200, 0.7, 300); osc(a, 'sawtooth', 70, t, 0.5, vca(a, t, 0.25, 0.001, 0.45)); }),
});
