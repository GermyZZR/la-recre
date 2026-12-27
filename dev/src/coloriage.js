'use strict';
/* =====================================================================
   COLORIAGE — moteur commun (enfants / adultes), façon Color Oasis
   - image vectorielle (coloriage-images.js) → dessin au trait + carte des couleurs
   - zones = taches entre les traits (remplissage), chacune avec sa couleur cible
   - zoom à deux doigts, déplacement à un doigt, ➕ ➖ et 🔍 (trouver une zone)
   - à plusieurs : tout le monde colorie la même image (chacun sa couleur en main)
   L'état partagé ne contient que les points touchés (st.fp) : chaque appareil
   retrouve la zone sur sa propre copie de l'image.
   ===================================================================== */
const CO_EMO = {
  animaux: ['🐱', '🐶', '🐰', '🦉', '🐢', '🐌', '🦋', '🐞', '🐘', '🐥'], nature: ['🌷', '🌻', '🌳', '🌲', '🍄', '🌵', '🌈', '🏔️', '🍂', '💐'],
  mer: ['🐠', '🐙', '🐳', '🦀', '🪼', '⭐', '🐢', '🐚', '🦄', '🚢'], vehicules: ['🚗', '🚌', '🚚', '🚂', '⛵', '✈️', '🚀', '🎈', '🚲', '🚁'],
  objets: ['☕', '🫖', '☂️', '🍦', '🎂', '🎁', '⏰', '🕯️', '🎈', '🏠'], fetes: ['🎄', '⛄', '🎃', '👻', '🥚', '❤️', '🎭', '🎆', '🧦', '🌙'],
};
const COV = { Y0: 205, Y1: 1330 }; /* zone de l'image à l'écran */
const CL = { key: '', img: null, n: 0, sel: 0, z: 1, ox: 0, oy: 0, P: new Map(), mode: '', saveT: 0, flash: 0, wrong: null, prepT: 0 };
/* ---------- préparation d'une image : traits, zones, couleurs, centres ---------- */
const CO_THEMES = [
  { id: 'animaux', n: 'Animaux', e: '🐱' }, { id: 'nature', n: 'Nature', e: '🌻' }, { id: 'mer', n: 'Mer', e: '🐠' },
  { id: 'vehicules', n: 'Véhicules', e: '🚗' }, { id: 'objets', n: 'Objets', e: '🎻' }, { id: 'fetes', n: 'Fêtes', e: '🎄' }, { id: 'estampes2', n: 'Estampes', e: '🗻', adult: 1 },
  { id: 'perso', n: 'Mes images', e: '📷' },
];
function coUrl(gid, th, i) { return 'colo/' + gid + '/' + CO_THEMES[th].id + '/' + i + '.png'; }
/* images importées par le joueur (converties sur le téléphone, gardées dans le stockage local) */
function coMine() { try { return JSON.parse(localStorage.getItem('recreColoMine') || '[]'); } catch (e) { return []; } }
function coMineSave(L) { for (;;) { try { localStorage.setItem('recreColoMine', JSON.stringify(L)); return true; } catch (e) { if (!L.length) return false; L.shift(); } } }
function coLoadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
/* image à palette → zones */
function coFromImage(im, adult) {
  const S = im.naturalWidth || im.width, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, S, S);
  const d = c.getImageData(0, 0, S, S).data, N = S * S, ix = new Uint8Array(N), map = new Map(), pal = [];
  for (let i = 0; i < N; i++) { const k = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]; let v = map.get(k); if (v === undefined) { if (pal.length >= 250) { v = 0; } else { v = pal.length; map.set(k, v); pal.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); } } ix[i] = v; }
  /* palette triée par teinte puis clarté */
  const hsv = (q) => { const [r, g, b] = q.map((x) => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn; let h = 0; if (dd) h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; return [(h * 60 + 360) % 360, mx ? dd / mx : 0, mx]; };
  const ord = pal.map((q, i) => i).sort((a, b) => { const A = hsv(pal[a]), B = hsv(pal[b]), ga = A[1] < 0.16 ? 0 : 1, gb = B[1] < 0.16 ? 0 : 1; return ga - gb || (ga ? Math.floor(A[0] / 15) - Math.floor(B[0] / 15) : 0) || A[2] - B[2]; });
  const re = new Uint8Array(256); ord.forEach((o, k) => (re[o] = k)); for (let i = 0; i < N; i++) ix[i] = re[ix[i]];
  return coPrepPix(S, ix, ord.map((o) => pal[o]), adult);
}
function coPrepPix(S, ix, rgb, adult) {
  const N = S * S, dark = new Uint8Array(N), lab = new Int32Array(N).fill(-1);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; if (x === 0 || y === 0 || x === S - 1 || y === S - 1) { dark[i] = 255; continue; } if (ix[i] !== ix[i + 1] || ix[i] !== ix[i + S]) dark[i] = 255; }
  if (!adult) { const d2 = dark.slice(); for (let i = S; i < N - S; i++) if (d2[i]) { dark[i - 1] = dark[i + 1] = dark[i - S] = dark[i + S] = 255; } } /* traits plus épais pour les petits */
  const stack = new Int32Array(N), R = { col: [], auto: [] }; let nr = 0;
  for (let s0 = 0; s0 < N; s0++) {
    if (dark[s0] || lab[s0] >= 0) continue;
    let sp = 0, area = 0; stack[sp++] = s0; lab[s0] = nr;
    while (sp) { const p = stack[--sp]; area++; const x = p % S;
      if (x > 0 && lab[p - 1] < 0 && !dark[p - 1]) { lab[p - 1] = nr; stack[sp++] = p - 1; } if (x < S - 1 && lab[p + 1] < 0 && !dark[p + 1]) { lab[p + 1] = nr; stack[sp++] = p + 1; }
      if (p >= S && lab[p - S] < 0 && !dark[p - S]) { lab[p - S] = nr; stack[sp++] = p - S; } if (p < N - S && lab[p + S] < 0 && !dark[p + S]) { lab[p + S] = nr; stack[sp++] = p + S; } }
    R.col.push(ix[s0]); R.auto.push(area < (adult ? 22 : 110) ? 1 : 0); nr++;
  }
  /* chaque pixel de trait appartient à la zone la plus proche : il prend sa couleur quand elle est remplie (zen) */
  const own = new Int32Array(N).fill(-1), q = new Int32Array(N); let qh = 0, qt = 0; for (let i = 0; i < N; i++) if (lab[i] >= 0) q[qt++] = i;
  while (qh < qt) { const p = q[qh++], l = own[p] >= 0 ? own[p] : lab[p], x = p % S; for (const n of [x > 0 ? p - 1 : -1, x < S - 1 ? p + 1 : -1, p - S, p + S]) { if (n < 0 || n >= N || lab[n] >= 0 || own[n] >= 0) continue; own[n] = l; q[qt++] = n; } }
  const eCnt = new Int32Array(nr + 1); for (let i = 0; i < N; i++) if (own[i] >= 0) eCnt[own[i] + 1]++; for (let l = 0; l < nr; l++) eCnt[l + 1] += eCnt[l];
  const ePix = new Int32Array(eCnt[nr]), eF = eCnt.slice(0, nr); for (let i = 0; i < N; i++) if (own[i] >= 0) ePix[eF[own[i]]++] = i;
  const D = new Float32Array(N); for (let i = 0; i < N; i++) D[i] = lab[i] < 0 ? 0 : 1e6;
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!D[i]) continue; D[i] = Math.min(D[i], D[i - 1] + 1, D[i - S] + 1, D[i - S - 1] + 1.41, D[i - S + 1] + 1.41); }
  for (let y = S - 2; y > 0; y--) for (let x = S - 2; x > 0; x--) { const i = y * S + x; if (!D[i]) continue; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + S] + 1, D[i + S + 1] + 1.41, D[i + S - 1] + 1.41); }
  const cx = new Int32Array(nr), cy = new Int32Array(nr), rad = new Float32Array(nr), cntR = new Int32Array(nr + 1);
  for (let i = 0; i < N; i++) { const l = lab[i]; if (l < 0) continue; cntR[l + 1]++; if (D[i] > rad[l]) { rad[l] = D[i]; cx[l] = i % S; cy[l] = (i / S) | 0; } }
  for (let l = 0; l < nr; l++) cntR[l + 1] += cntR[l];
  const pix = new Int32Array(cntR[nr]), fillp = cntR.slice(0, nr); for (let i = 0; i < N; i++) { const l = lab[i]; if (l >= 0) pix[fillp[l]++] = i; }
  const tot = R.auto.reduce((a, v) => a + (v ? 0 : 1), 0), byCol = rgb.map(() => 0); for (let l = 0; l < nr; l++) if (!R.auto[l]) byCol[R.col[l]]++;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx2 = cv.getContext('2d'), ID = cx2.createImageData(S, S), d8 = ID.data;
  for (let i = 0; i < N; i++) { const v = dark[i] ? 60 : 255; d8[i * 4] = v; d8[i * 4 + 1] = v; d8[i * 4 + 2] = dark[i] ? 74 : 255; d8[i * 4 + 3] = 255; }
  const hex = (q) => '#' + q.map((v) => v.toString(16).padStart(2, '0')).join('');
  const O = { S, adult, pal: rgb.map(hex), rgb, lab, dark, nr, col: R.col, auto: R.auto, cx, cy, rad, st: cntR, pix, eSt: eCnt, ePix, tot, byCol, cv, cx2, ID, filled: new Uint8Array(nr), done: rgb.map(() => 0), dirty: 1 };
  for (let l = 0; l < nr; l++) if (R.auto[l]) coPaint(O, l, rgb[R.col[l]], adult);
  return O;
}
/* conversion d'une photo en coloriage (k-moyennes sur le téléphone) → image à palette (dataURL) */
async function coConvert(file, adult) {
  const url = URL.createObjectURL(file), im = await coLoadImg(url); URL.revokeObjectURL(url);
  const S = adult ? 900 : 700, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true });
  const w = im.naturalWidth, h = im.naturalHeight, m = Math.min(w, h); c.drawImage(im, (w - m) / 2, (h - m) / 2, m, m, 0, 0, S, S);
  if (!adult) { c.filter = 'blur(2px)'; c.drawImage(cv, 0, 0); c.filter = 'none'; }
  const d = c.getImageData(0, 0, S, S).data, N = S * S, K = adult ? 30 : 9;
  /* k-moyennes++ sur un échantillon */
  const smp = []; for (let k = 0; k < 24000; k++) { const i = (Math.random() * N) | 0; smp.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); }
  const C = [smp[(Math.random() * smp.length) | 0].slice()];
  while (C.length < K) { let tot = 0; const dd = smp.map((p) => { let b = 1e9; for (const q of C) b = Math.min(b, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2); tot += b; return b; }); let r = Math.random() * tot, k = 0; while (k < smp.length - 1 && (r -= dd[k]) > 0) k++; C.push(smp[k].slice()); }
  for (let it = 0; it < 12; it++) { const acc = C.map(() => [0, 0, 0, 0]); for (const p of smp) { let b = 0, bd = 1e9; C.forEach((q, j) => { const v = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (v < bd) { bd = v; b = j; } }); const a = acc[b]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; } acc.forEach((a, j) => { if (a[3]) C[j] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; }); }
  let ix = new Uint8Array(N); for (let i = 0; i < N; i++) { let b = 0, bd = 1e9; for (let j = 0; j < K; j++) { const q = C[j], v = (d[i * 4] - q[0]) ** 2 + (d[i * 4 + 1] - q[1]) ** 2 + (d[i * 4 + 2] - q[2]) ** 2; if (v < bd) { bd = v; b = j; } } ix[i] = b; }
  /* lissage (vote majoritaire 3×3, deux passes) puis petites zones fondues dans leur voisine */
  for (let pass = 0; pass < 2; pass++) { const o = ix.slice(), cnt = new Uint8Array(K); for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { cnt.fill(0); let b = o[y * S + x], bm = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = o[(y + dy) * S + x + dx]; if (++cnt[v] > bm) { bm = cnt[v]; b = v; } } ix[y * S + x] = b; } }
  const minA = adult ? 40 : 500, lab = new Int32Array(N).fill(-1), st = new Int32Array(N);
  for (let s0 = 0; s0 < N; s0++) { if (lab[s0] >= 0) continue; const col = ix[s0], mem = []; let sp = 0; st[sp++] = s0; lab[s0] = s0; const nb = new Map();
    while (sp) { const p = st[--sp]; mem.push(p); const x = p % S; for (const q of [x > 0 ? p - 1 : -1, x < S - 1 ? p + 1 : -1, p - S, p + S]) { if (q < 0 || q >= N) continue; if (ix[q] === col) { if (lab[q] < 0) { lab[q] = s0; st[sp++] = q; } } else nb.set(ix[q], (nb.get(ix[q]) || 0) + 1); } }
    if (mem.length < minA && nb.size) { let b = col, bm = -1; for (const [k, v] of nb) if (v > bm) { bm = v; b = k; } for (const p of mem) ix[p] = b; } }
  const out = c.createImageData(S, S); for (let i = 0; i < N; i++) { const q = C[ix[i]]; out.data[i * 4] = q[0]; out.data[i * 4 + 1] = q[1]; out.data[i * 4 + 2] = q[2]; out.data[i * 4 + 3] = 255; }
  c.putImageData(out, 0, 0); return cv.toDataURL('image/png');
}
function coPaint(O, l, rgb, edge) { const d = O.ID.data, dk = O.dark; if (edge && O.ePix) for (let k = O.eSt[l]; k < O.eSt[l + 1]; k++) { const i = O.ePix[k] * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; } for (let k = O.st[l]; k < O.st[l + 1]; k++) { const i = O.pix[k], a = dk[i] / 255, b = 1 - a; d[i * 4] = rgb[0] * b + 50 * a; d[i * 4 + 1] = rgb[1] * b + 50 * a; d[i * 4 + 2] = rgb[2] * b + 64 * a; } O.dirty = 1; }
const CO_HI = [205, 214, 236];
function coHilite(O, sel, on) { for (let l = 0; l < O.nr; l++) if (!O.auto[l] && !O.filled[l] && O.col[l] === sel) coPaint(O, l, on ? CO_HI : [255, 255, 255]); }
/* ---------- état local (vue, sélection) synchronisé avec l'état partagé ---------- */
function coKey(st, g) { return st.th >= 0 && st.im >= 0 ? g.id + ':' + st.th + ':' + st.im : ''; }
function coSync(st, g) {
  const key = coKey(st, g); if (!key) { CL.key = ''; CL.img = null; return null; }
  if (key !== CL.key) { CL.key = key; CL.img = null; CL.n = 0; CL.loading = ''; CL.err = ''; }
  if (!CL.img) {
    if (!CL.loading && CL.err !== key) { CL.loading = key; const src = CO_THEMES[st.th].id === 'perso' ? (coMine()[st.im] || {}).u : coUrl(g.id, st.th, st.im);
      (src ? coLoadImg(src) : Promise.reject()).then((im) => { if (CL.key !== key) return; CL.img = coFromImage(im, g.adult); CL.n = 0; CL.sel = coFirstSel(CL.img); coHilite(CL.img, CL.sel, 1); coView(1); CL.loading = ''; })
        .catch(() => { if (CL.key === key) { CL.loading = ''; CL.err = key; } }); }
    return null; }
  const O = CL.img, fp = st.fp || [];
  if (fp.length < CL.n * 3) { CL.img = null; return null; }
  for (; CL.n * 3 < fp.length; CL.n++) { const x = fp[CL.n * 3], y = fp[CL.n * 3 + 1], l = O.lab[y * O.S + x]; if (l < 0 || O.filled[l]) continue; O.filled[l] = 1; O.done[O.col[l]]++; coPaint(O, l, O.rgb[O.col[l]], O.adult); }
  if (O.col && O.done[CL.sel] >= O.byCol[CL.sel] && O.byCol[CL.sel]) { const nx = coFirstSel(O); if (nx !== CL.sel && nx >= 0) { CL.sel = nx; coHilite(O, nx, 1); } }
  return O;
}
function coFirstSel(O) { for (let i = 0; i < O.pal.length; i++) if (O.byCol[i] && O.done[i] < O.byCol[i]) return i; return 0; }
function coView(reset) { const O = CL.img; if (!O) return; if (reset) { CL.z = 1; } const s = (1000 / O.S) * CL.z, W = O.S * s, H = W, vh = COV.Y1 - COV.Y0; if (reset) { CL.ox = 500 - W / 2; CL.oy = COV.Y0 + (vh - H) / 2; } coClamp(); }
function coClamp() { const O = CL.img; if (!O) return; const s = (1000 / O.S) * CL.z, W = O.S * s, x0 = typeof fitX0 === 'function' ? 0 : 0; CL.ox = clamp(CL.ox, Math.min(500 - W / 2, 1000 - W - 150), Math.max(500 - W / 2, 150)); const vh = COV.Y1 - COV.Y0, c = COV.Y0 + (vh - W) / 2; CL.oy = clamp(CL.oy, Math.min(c, COV.Y1 - W - 150), Math.max(c, COV.Y0 + 150)); }
function coZoomAt(nz, bx, by) { const O = CL.img; if (!O) return; nz = clamp(nz, 1, O.adult ? 14 : 5); const s0 = (1000 / O.S) * CL.z, s1 = (1000 / O.S) * nz, ix = (bx - CL.ox) / s0, iy = (by - CL.oy) / s0; CL.z = nz; CL.ox = bx - ix * s1; CL.oy = by - iy * s1; coClamp(); }
/* palette en bas : positions des pastilles */
function coSwatches(O) { const n = O.pal.length, rows = n > 11 ? 2 : 1, per = Math.ceil(n / rows), sp = Math.min(O.adult ? 66 : 96, 960 / per), r = Math.min(sp * 0.42, O.adult ? 29 : 42), out = []; for (let i = 0; i < n; i++) { const row = Math.floor(i / per), col = i % per, cnt = row < rows - 1 ? per : n - per * (rows - 1); out.push({ i, x: 500 - ((cnt - 1) * sp) / 2 + col * sp, y: rows === 1 ? 1440 : 1395 + row * 82, r }); } return out; }
const CO_BTN = { hint: { x: 935, y: 268, e: '🔍' }, zin: { x: 935, y: 358, e: '➕' }, zout: { x: 935, y: 448, e: '➖' }, fit: { x: 935, y: 538, e: '⤢' }, back: { x: 935, y: 128, e: '🗂️' } };
/* ---------- gestes (traités sur l'appareil qui touche) ---------- */
function coLocal(g, ty, id, x, y) {
  const st = E.st; if (!st || st.phase !== 'play') return false;
  if (ty === 'd') { CL.vy = 0; CL.P.set(id, { x, y, x0: x, y0: y, t0: performance.now() }); if (CL.P.size === 2) { const [a, b] = [...CL.P.values()]; CL.mode = 'pinch'; CL.pz = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, z: CL.z, ox: CL.ox, oy: CL.oy }; } else if (CL.P.size === 1) CL.mode = 'tap'; return true; }
  const q = CL.P.get(id); if (!q) return true;
  if (ty === 'm') {
    const dx = x - q.x, dy = y - q.y; q.x = x; q.y = y;
    if (CL.mode === 'pinch' && CL.P.size >= 2 && CL.img) { const [a, b] = [...CL.P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, Z = CL.pz, O = CL.img; const nz = clamp(Z.z * d / Z.d, 1, O.adult ? 14 : 5), s0 = (1000 / O.S) * Z.z, s1 = (1000 / O.S) * nz; CL.z = nz; CL.ox = cx - ((Z.cx - Z.ox) / s0) * s1; CL.oy = cy - ((Z.cy - Z.oy) / s0) * s1; coClamp(); }
    else if (CL.mode === 'tap' && Math.hypot(x - q.x0, y - q.y0) > 16 && st.ph === 'paint' && q.y0 > COV.Y0 && q.y0 < COV.Y1) CL.mode = 'pan';
    else if (CL.mode === 'tap' && Math.hypot(x - q.x0, y - q.y0) > 16 && st.ph === 'pick') { CL.mode = 'scroll'; CL.vy = 0; CL.st0 = 0; }
    if (CL.mode === 'scroll') { CL.sy = clamp((CL.sy || 0) - dy, 0, CL.syMax || 0); const now = performance.now(), dt = Math.max(1, now - (CL.st0 || now - 16)); CL.st0 = now; CL.vy = CL.vy * 0.5 + (-dy / dt) * 1000 * 0.5; return true; }
    if (CL.mode === 'pan') { CL.ox += dx; CL.oy += dy; coClamp(); }
    return true;
  }
  if (ty === 'u') { CL.P.delete(id); if (CL.mode === 'tap' && performance.now() - q.t0 < 700) coTap(g, st, q.x0, q.y0); if (CL.P.size === 0) CL.mode = ''; else if (CL.mode === 'pinch') CL.mode = 'pan'; return true; }
  return false;
}
function coLongPress(st) { /* doigt resté appuyé sur une zone : on prend sa couleur */
  if (CL.mode !== 'tap' || CL.P.size !== 1 || st.ph !== 'paint' || !CL.img) return; const q = [...CL.P.values()][0];
  if (performance.now() - q.t0 < 450 || Math.hypot(q.x - q.x0, q.y - q.y0) > 16 || q.y0 < COV.Y0 || q.y0 > COV.Y1) return;
  const O = CL.img, s = (1000 / O.S) * CL.z, ix = Math.floor((q.x0 - CL.ox) / s), iy = Math.floor((q.y0 - CL.oy) / s); CL.mode = 'lp';
  if (ix < 0 || iy < 0 || ix >= O.S || iy >= O.S) return; const l = O.lab[iy * O.S + ix]; if (l < 0 || O.auto[l]) return; const c = O.col[l];
  if (c !== CL.sel) { coHilite(O, CL.sel, 0); CL.sel = c; coHilite(O, c, 1); } CL.pick = { x: q.x0, y: q.y0, t: 0.6, c }; fx('tick');
}
function coSend(ty, x, y) { rawEv(ty, 'c', x, y, true); }
function coTap(g, st, x, y) {
  if (st.ph === 'theme') { const i = coThemeAt(x, y); if (i >= 0) { coSend('th', i, 0); fx('tick'); } return; }
  if (st.ph === 'pick') { if (Math.hypot(x - 900, y - 128) < 60) { coSend('tm', 0, 0); return; } const i = coPickAt(x, y), perso = CO_THEMES[st.th].id === 'perso', n = coCount(st);
    if (perso && i === 0) { coImport(g); return; } const k = perso ? i - 1 : i; if (i >= 0 && k < n) { coSend('im', k, 0); fx('tick'); } return; }
  if (st.ph === 'done') { if (y > 1480) { if (x < 500) coSend('bk', 0, 0); else coSend('im', (st.im + 1) % Math.max(1, coCount(st)), 0); } return; }
  const O = CL.img; if (!O) return;
  for (const k in CO_BTN) { const b = CO_BTN[k]; if (Math.hypot(x - b.x, y - b.y) < 44) { if (k === 'back') { if (st.solo) coSend('bk', 0, 0); } else if (k === 'zin') coZoomAt(CL.z * 1.6, 500, (COV.Y0 + COV.Y1) / 2); else if (k === 'zout') coZoomAt(CL.z / 1.6, 500, (COV.Y0 + COV.Y1) / 2); else if (k === 'fit') coView(1); else coHint(); fx('tick'); return; } }
  if (y > COV.Y1) { for (const s of coSwatches(O)) if (Math.hypot(x - s.x, y - s.y) < s.r + 10) { if (s.i !== CL.sel) { coHilite(O, CL.sel, 0); CL.sel = s.i; coHilite(O, CL.sel, 1); fx('tick'); } return; } return; }
  if (y < COV.Y0) return;
  const s = (1000 / O.S) * CL.z, ix = Math.floor((x - CL.ox) / s), iy = Math.floor((y - CL.oy) / s); if (ix < 0 || iy < 0 || ix >= O.S || iy >= O.S) return;
  let l = O.lab[iy * O.S + ix];
  if (l < 0) { let best = -1, bd = 1e9; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = ix + dx, Y = iy + dy; if (X < 0 || Y < 0 || X >= O.S || Y >= O.S) continue; const q = O.lab[Y * O.S + X]; if (q >= 0 && dx * dx + dy * dy < bd && !O.filled[q] && O.col[q] === CL.sel) { bd = dx * dx + dy * dy; best = q; } } l = best; } /* doigt sur un trait : zone voisine */
  if (l < 0 || O.filled[l] || O.auto[l]) return;
  if (O.col[l] !== CL.sel) { CL.wrong = { x: O.cx[l], y: O.cy[l], t: 0.6, c: O.col[l] }; fx('bad'); return; }
  O.filled[l] = 1; O.done[CL.sel]++; coPaint(O, l, O.rgb[CL.sel], O.adult); /* tout de suite à l'écran ; l'hôte confirme */
  coSend('f', O.cx[l], O.cy[l] + 4096 * CL.sel); fx('pop'); CL.flash = 1;
}
function coHint() { const O = CL.img; if (!O) return; let best = -1, br = 0; for (let l = 0; l < O.nr; l++) if (!O.auto[l] && !O.filled[l] && O.col[l] === CL.sel && O.rad[l] > br * 0.6 + Math.random() * 3) { best = l; br = O.rad[l]; } if (best < 0) return; const nz = clamp(40 / (O.rad[best] * (1000 / O.S)), CL.z, O.adult ? 14 : 5); CL.z = nz; const s = (1000 / O.S) * nz; CL.ox = 500 - O.cx[best] * s; CL.oy = (COV.Y0 + COV.Y1) / 2 - O.cy[best] * s; coClamp(); CL.ping = { l: best, t: 1.2 }; }
/* grilles de choix */
function coThemeOk(i) { const t = CO_THEMES[i], G = E.g; if (t.id === 'perso' && E.mode !== 'local') return false; if (t.adult && !(G && G.adult)) return false; return true; }
function coThemeXY(i) { const ad = E.g && E.g.adult; if (!ad && i === 7) return [500, 1330]; return [260 + (i % 2) * 480, 420 + Math.floor(i / 2) * 300]; }
function coThemeAt(x, y) { for (let i = 0; i < CO_THEMES.length; i++) { if (!coThemeOk(i)) continue; const [X, Y] = coThemeXY(i); if (Math.abs(x - X) < 220 && Math.abs(y - Y) < 130) return i; } return -1; }
const CO_PK = { x0: 20, y0: 250, w: 480, cols: 2 };
function coPickAt(x, y) { if (y < 220) return -1; const c = Math.floor((x - CO_PK.x0) / CO_PK.w), r = Math.floor((y + (CL.sy || 0) - CO_PK.y0) / CO_PK.w); if (c < 0 || c >= CO_PK.cols || r < 0) return -1; return r * CO_PK.cols + c; }
function coCount(st) { return CO_THEMES[st.th] && CO_THEMES[st.th].id === 'perso' ? coMine().length : 50; }
function coImKey(st) { if (CO_THEMES[st.th].id !== 'perso') return st.im; const m = coMine()[st.im]; return m ? m.id : 'x'; }
function coImport(g) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; CL.busy = 1; try { const u = await coConvert(f, g.adult), L = coMine(); L.push({ id: 'm' + Date.now().toString(36), u }); if (!coMineSave(L)) alert('Plus de place pour garder cette image.'); fx('win'); } catch (e) { alert('Cette image n’a pas pu être lue.'); } CL.busy = 0; };
  inp.click();
}
function coSave(g) { DB.colo = DB.colo || {}; return (DB.colo[g.id] = DB.colo[g.id] || {}); }
function coThSave(g, th) { const D = coSave(g), k = CO_THEMES[th].id; return (D[k] = D[k] || { d: {}, p: {} }); }
/* ---------- définition des deux jeux ---------- */
function coDef(o) {
  defGame(Object.assign({
    cat: 'creatif', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', board: [1000, 1600], fit: 'center', fixedView: true, noCorners: true, noCount: true, music: 'calm',
    init(st) { st.solo = st.players.length === 1 && E.mode === 'local' ? 1 : 0; if (st.solo) st.target = 1e9; },
    round(st) { Object.assign(st, { ph: 'theme', th: -1, im: -1, fp: [], sc: st.players.map(() => 0), nf: 0, tot: 0 }); CL.key = ''; },
    localRaw(ty, id, x, y) { return coLocal(this, ty, id, x, y); },
    update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
      for (const ev of raw || []) {
        const s = ev.seat >= 0 ? ev.seat : 0;
        if (ev.ty === 'th' && st.ph === 'theme') { st.th = clamp(Math.round(ev.x), 0, CO_THEMES.length - 1); st.ph = 'pick'; CL.sy = 0; }
        else if (ev.ty === 'tm' && st.ph === 'pick') st.ph = 'theme';
        else if (ev.ty === 'im' && st.th >= 0 && (st.ph === 'pick' || st.ph === 'done')) { const n = coCount(st), k = Math.round(ev.x); if (k >= 0 && k < n) this.start(st, k); else st.ph = 'pick'; }
        else if (ev.ty === 'bk') { st.ph = 'pick'; st.im = -1; st.fp = []; }
        else if (ev.ty === 'f' && st.ph === 'paint') this.fill(st, Math.round(ev.x), Math.round(ev.y) % 4096, Math.floor(Math.round(ev.y) / 4096), s);
      }
      if (st.ph === 'theme' && st.players.every((p) => p.bot)) { st.th = ri(0, 5); this.start(st, ri(0, 49)); }
      if (st.ph === 'paint') { const O = coSync(st, this); if (O) { if (!st.tot) st.tot = O.tot; this.bots(st, dt, O); } }
      if (st.ph === 'done' && !st.solo) { st.dT = (st.dT || 0) + dt; if (st.dT > 3.5 && !st.won) { st.won = 1; const best = Math.max(...st.sc); const ws = st.players.filter((p, i) => st.sc[i] === best).map((p) => p.seat); win(st, st.players.map((p) => p.seat), '🎨 Chef-d’œuvre terminé ! ' + (ws.length === 1 ? pname(st, ws[0]) + ' a colorié le plus de zones' : ''), 4, false); st.over = true; } }
      if (CL.saveT > 0) { CL.saveT -= dt; if (CL.saveT <= 0) saveDB(); }
    },
    start(st, im) { st.im = im; st.fp = []; st.nf = 0; st.tot = 0; st.ph = 'paint'; st.dT = 0; st.won = 0; if (st.solo) { const T = coThSave(this, st.th), K = coImKey(st), p = T.p[K]; if (p && !T.d[K]) for (let i = 0; i + 1 < p.length; i += 2) st.fp.push(p[i], p[i + 1], 0); } },
    fill(st, x, y, col, s) {
      const O = coSync(st, this); if (!O) return; const l = O.lab[y * O.S + x];
      if (l < 0 || O.auto[l] || O.col[l] !== col) return;
      for (let k = 0; k < st.fp.length; k += 3) if (O.lab[st.fp[k + 1] * O.S + st.fp[k]] === l) return; /* déjà colorié */
      st.fp.push(x, y, s); st.nf++; st.sc[s] = (st.sc[s] || 0) + 1; coSync(st, this);
      if (st.solo) { const T = coThSave(this, st.th); const K = coImKey(st); (T.p[K] = T.p[K] || []).push(x, y); CL.saveT = CL.saveT > 0 ? CL.saveT : 1.5; }
      if (st.fp.length / 3 >= O.tot) { st.ph = 'done'; st.dT = 0; fx('win'); if (st.solo) { const T = coThSave(this, st.th); const K = coImKey(st); T.d[K] = 1; delete T.p[K]; saveDB(); } }
    },
    bots(st, dt, O) {
      for (const p of st.players) { if (!p.bot) continue; p._t = (p._t || 0) - dt; if (p._t > 0) continue; p._t = [3, 2.2, 1.5, 1][p.bot] || 2;
        const free = []; for (let l = 0; l < O.nr; l++) if (!O.auto[l] && !O.filled[l]) free.push(l); if (!free.length) return; const l = free[ri(0, free.length - 1)]; this.fill(st, O.cx[l], O.cy[l], O.col[l], p.seat); }
    },
    draw(c, st) { coDraw(c, st, this); },
  }, o));
}
coDef({ id: 'coloenfant', name: 'Coloriage magique', icon: '🖍️', adult: false, grad: ['#ffd84a', '#ff6fa8'],
  tag: 'Colorie les jolis dessins : chaque zone montre sa couleur',
  how: 'Choisis un thème (animaux, nature, mer, véhicules, objets, fêtes) puis un dessin : 50 dessins tous différents par thème. Touche une couleur en bas, puis les zones qui ont un rond de cette couleur (elles sont grisées pour t’aider). Reste appuyé sur une zone pour prendre sa couleur. Écarte deux doigts pour zoomer, glisse un doigt pour te déplacer. 🔍 te montre une zone à colorier. Dans 📷 Mes images, transforme une photo en coloriage. Ton coloriage est gardé. À plusieurs, on colorie ensemble le même dessin.' });
coDef({ id: 'coloadulte', name: 'Coloriage zen', icon: '🎨', adult: true, grad: ['#2ec4b6', '#6a3fd0'],
  tag: 'Coloriage par numéros détaillé, façon Color Oasis',
  how: 'Choisis un thème puis une image : 50 images toutes différentes par thème, avec des centaines de zones et des dégradés de lumière. Prends la couleur du numéro dans la palette et touche les zones du même numéro (elles sont grisées). Reste appuyé sur une zone pour prendre directement sa couleur. Écarte deux doigts pour zoomer (jusqu’à ×14), glisse un doigt pour te déplacer, ou ➕ ➖ ⤢. 🔍 t’emmène vers une zone qui reste à colorier. Dans 📷 Mes images, importe n’importe quelle image ou photo : elle est transformée en coloriage par numéros sur ton téléphone. La progression est sauvegardée. À plusieurs, tout le monde colorie la même image.' });
/* ---------- rendu ---------- */
function coDraw(c, st, g) {
  const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null;
  const bg = c.createLinearGradient(0, 0, 0, 1600); bg.addColorStop(0, g.adult ? '#2b2440' : '#fff1f8'); bg.addColorStop(1, g.adult ? '#121022' : '#e8f4ff'); c.fillStyle = bg; fitFill(c, 1600);
  c.textAlign = 'center'; c.textBaseline = 'middle'; const ink = g.adult ? '#ffffff' : '#3a2a5a';
  if (sea && sea.garland) seaGarland(c, fitX0(), fitX0() + fitW(), fitY0() + 14, T, sea.garland, 14);
  if (st.ph === 'theme') {
    c.fillStyle = ink; c.font = `900 60px ${FONT}`; c.fillText(g.adult ? 'Choisis un thème' : 'Que veux-tu colorier ?', 500, 190);
    for (let i = 0; i < CO_THEMES.length; i++) { if (!coThemeOk(i)) continue; const [X, Y] = coThemeXY(i), t = CO_THEMES[i], D = st.solo && t.id !== 'perso' ? coThSave(g, i) : null, nd = D ? Object.keys(D.d).length : 0;
      c.fillStyle = g.adult ? 'rgba(255,255,255,.08)' : '#ffffff'; rr(c, X - 215, Y - 125, 430, 250, 40); c.fill(); c.strokeStyle = g.adult ? 'rgba(255,255,255,.3)' : '#ffb3d6'; c.lineWidth = 5; c.stroke();
      emoji(c, t.e, X, Y - 30, 100, Math.sin(T * 1.5 + i) * 0.08); c.fillStyle = ink; c.font = `900 44px ${FONT}`; c.fillText(t.n, X, Y + 60); if (D) { c.font = `700 26px ${FONT}`; c.globalAlpha = 0.7; c.fillText(nd + ' / 50', X, Y + 100); c.globalAlpha = 1; } }
    return;
  }
  if (st.ph === 'pick') {
    const t = CO_THEMES[st.th], D = st.solo ? coThSave(g, st.th) : { d: {}, p: {} }, perso = t.id === 'perso', mine = perso ? coMine() : null, n = perso ? mine.length + 1 : 50, rows = Math.ceil(n / CO_PK.cols);
    CL.syMax = Math.max(0, CO_PK.y0 + rows * CO_PK.w - 1580); if (CL.mode !== 'scroll' && Math.abs(CL.vy || 0) > 5) { CL.sy = (CL.sy || 0) + CL.vy / 60; CL.vy *= 0.94; if (CL.sy < 0 || CL.sy > CL.syMax) CL.vy = 0; } CL.sy = clamp(CL.sy || 0, 0, CL.syMax);
    c.save(); c.beginPath(); c.rect(fitX0(), 215, fitW(), fitH(1600)); c.clip(); CL.th = CL.th || {};
    for (let i = 0; i < n; i++) { const col = i % CO_PK.cols, row = Math.floor(i / CO_PK.cols), X = CO_PK.x0 + col * CO_PK.w + CO_PK.w / 2, Y = CO_PK.y0 + row * CO_PK.w + CO_PK.w / 2 - CL.sy, sz = CO_PK.w - 22;
      if (Y < -300 || Y > 1950) continue;
      c.fillStyle = g.adult ? 'rgba(255,255,255,.1)' : '#ffffff'; rr(c, X - sz / 2 - 4, Y - sz / 2 - 4, sz + 8, sz + 8, 22); c.fill();
      if (perso && i === 0) { emoji(c, CL.busy ? '⏳' : '➕', X, Y - 20, 80, 0); c.fillStyle = ink; c.font = `800 26px ${FONT}`; c.fillText(CL.busy ? 'Conversion…' : 'Importer', X, Y + 60); continue; }
      const k = perso ? i - 1 : i, key = perso ? mine[k].id : k, url = perso ? mine[k].u : coUrl(g.id, st.th, k), dn = D.d[key], pr = D.p[key];
      let im = CL.th[url]; if (!im) { im = CL.th[url] = new Image(); im.src = url; }
      if (im.complete && im.naturalWidth) { c.save(); rr(c, X - sz / 2, Y - sz / 2, sz, sz, 18); c.clip(); if (!dn) c.filter = 'grayscale(1) contrast(.55) brightness(1.35)'; c.drawImage(im, X - sz / 2, Y - sz / 2, sz, sz); c.filter = 'none'; c.restore(); }
      else { c.fillStyle = 'rgba(128,128,128,.2)'; rr(c, X - sz / 2, Y - sz / 2, sz, sz, 18); c.fill(); }
      c.strokeStyle = dn ? '#3ddc84' : pr ? '#ffb43a' : g.adult ? 'rgba(255,255,255,.25)' : '#ffc6e0'; c.lineWidth = 5; rr(c, X - sz / 2 - 4, Y - sz / 2 - 4, sz + 8, sz + 8, 22); c.stroke();
      if (dn || pr) emoji(c, dn ? '✅' : '✏️', X + sz / 2 - 34, Y - sz / 2 + 34, 54, 0); }
    c.restore();
    c.fillStyle = g.adult ? '#2b2440' : '#fff1f8'; c.fillRect(fitX0(), fitY0(), fitW(), 215 - fitY0()); c.fillStyle = ink; c.font = `900 54px ${FONT}`; c.fillText(t.e + ' ' + t.n, 500, 130); emoji(c, '🔙', 900, 128, 60, 0);
    if (CL.syMax > 0) { const h = 1300 * 1300 / (1300 + CL.syMax); c.fillStyle = 'rgba(128,128,128,.5)'; rr(c, 985, 230 + (1300 - h) * (CL.sy / CL.syMax), 8, h, 4); c.fill(); }
    return;
  }
  const O = coSync(st, g);
  if (!O) { c.fillStyle = ink; c.font = `900 50px ${FONT}`; c.fillText(CL.err === CL.key && CL.key ? '📡 Image introuvable (connexion ?)' : '🎨 Préparation du dessin…', 500, 760); return; }
  coLongPress(st);
  if (O.dirty) { O.cx2.putImageData(O.ID, 0, 0); O.dirty = 0; }
  if (st.ph === 'done') { if (!CL.doneV) { CL.doneV = 1; coView(1); } } else CL.doneV = 0;
  /* image */
  const s = (1000 / O.S) * CL.z, W = O.S * s; c.save(); c.beginPath(); c.rect(fitX0(), COV.Y0, fitW(), COV.Y1 - COV.Y0); c.clip();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(CL.ox + 8, CL.oy + 10, W, W); c.imageSmoothingEnabled = CL.z < 3; c.drawImage(O.cv, CL.ox, CL.oy, W, W); c.imageSmoothingEnabled = true;
  if (st.ph === 'paint') { /* numéros ou pastilles de couleur */
    const mn = g.adult ? 11 : 9;
    for (let l = 0; l < O.nr; l++) { if (O.auto[l] || O.filled[l]) continue; const R = O.rad[l] * s; if (R < mn) continue; const X = CL.ox + (O.cx[l] + 0.5) * s, Y = CL.oy + (O.cy[l] + 0.5) * s; if (X < fitX0() - 40 || X > fitX0() + fitW() + 40 || Y < COV.Y0 - 40 || Y > COV.Y1 + 40) continue; const ci = O.col[l];
      if (g.adult) { c.fillStyle = ci === CL.sel ? '#30365a' : '#7a8090'; c.font = `${ci === CL.sel ? 900 : 700} ${Math.min(R * 0.95, 44)}px ${FONT}`; c.fillText(String(ci + 1), X, Y); }
      else { const r2 = Math.min(R * 0.42, 24); c.fillStyle = O.pal[ci]; c.strokeStyle = '#3a3a48'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, r2, 0, TAU); c.fill(); c.stroke(); if (ci === CL.sel) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, r2 + 4 + Math.sin(T * 5) * 2, 0, TAU); c.stroke(); } } }
    if (CL.ping && CL.ping.t > 0) { const l = CL.ping.l, X = CL.ox + O.cx[l] * s, Y = CL.oy + O.cy[l] * s; CL.ping.t -= 1 / 60; c.strokeStyle = '#ffb43a'; c.lineWidth = 6; c.globalAlpha = Math.min(1, CL.ping.t * 2); c.beginPath(); c.arc(X, Y, 30 + (1.2 - CL.ping.t) * 60, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (CL.wrong && CL.wrong.t > 0) { CL.wrong.t -= 1 / 60; const X = CL.ox + CL.wrong.x * s, Y = CL.oy + CL.wrong.y * s; c.globalAlpha = Math.min(1, CL.wrong.t * 2); c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(X + Math.sin(T * 60) * 6, Y, 24, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.fillText(g.adult ? String(CL.wrong.c + 1) : '✖', X + Math.sin(T * 60) * 6, Y + 1); c.globalAlpha = 1; }
  }
  if (CL.pick && CL.pick.t > 0) { CL.pick.t -= 1 / 60; const k = 1 - CL.pick.t / 0.6; c.globalAlpha = 1 - k; c.fillStyle = O.pal[CL.pick.c]; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(CL.pick.x, CL.pick.y - 70 - k * 30, 34, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1; }
  c.restore();
  /* en-tête */
  const t = CO_THEMES[st.th], fl = st.fp.length / 3, pc = O.tot ? Math.floor((fl / O.tot) * 100) : 0;
  c.fillStyle = ink; c.font = `900 40px ${FONT}`; c.fillText(t.e + ' ' + t.n + ' · ' + (st.im + 1) + ' / ' + coCount(st), 500, 105); c.font = `800 28px ${FONT}`; c.globalAlpha = 0.8; c.fillText(pc + ' % colorié' + (st.solo ? '' : ' · ' + st.players.map((p, i) => p.emo + ' ' + (st.sc[i] || 0)).join('  ')), 500, 155); c.globalAlpha = 1;
  c.fillStyle = 'rgba(0,0,0,.15)'; rr(c, 200, 178, 600, 12, 6); c.fill(); c.fillStyle = '#3ddc84'; rr(c, 200, 178, 600 * pc / 100, 12, 6); c.fill();
  if (st.ph === 'paint') {
    for (const k in CO_BTN) { if (k === 'back' && !st.solo) continue; const b = CO_BTN[k]; c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(b.x, b.y, 38, 0, TAU); c.fill(); c.strokeStyle = '#3a3a48'; c.lineWidth = 3; c.stroke(); if (k === 'fit') { c.fillStyle = '#3a3a48'; c.font = `900 40px ${FONT}`; c.fillText('⤢', b.x, b.y + 2); } else emoji(c, b.e, b.x, b.y + 2, 40, 0); }
    /* palette */
    c.fillStyle = g.adult ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.8)'; rr(c, fitX0() + 10, COV.Y1 + 10, fitW() - 20, 1600 - COV.Y1 - 20, 30); c.fill();
    for (const w of coSwatches(O)) { const i = w.i, sel = i === CL.sel, full = O.byCol[i] && O.done[i] >= O.byCol[i], R = w.r * (sel ? 1.15 : 1);
      if (!O.byCol[i]) continue;
      c.fillStyle = O.pal[i]; c.beginPath(); c.arc(w.x, w.y, R, 0, TAU); c.fill(); c.strokeStyle = sel ? (g.adult ? '#fff' : '#3a2a5a') : 'rgba(0,0,0,.35)'; c.lineWidth = sel ? 6 : 2; c.stroke();
      const f = O.byCol[i] ? O.done[i] / O.byCol[i] : 1; c.strokeStyle = '#3ddc84'; c.lineWidth = 5; c.beginPath(); c.arc(w.x, w.y, R + 7, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.stroke();
      const lum = O.rgb[i][0] * 0.3 + O.rgb[i][1] * 0.59 + O.rgb[i][2] * 0.11; c.fillStyle = lum > 150 ? '#222' : '#fff'; c.font = `900 ${Math.round(R * 0.8)}px ${FONT}`;
      if (full) c.fillText('✓', w.x, w.y + 2); else if (g.adult) c.fillText(String(i + 1), w.x, w.y + 2); }
  }
  if (st.ph === 'done') {
    const k = Math.min(1, (st.dT || 0) / 0.6); c.globalAlpha = k; for (let i = 0; i < 24; i++) { const a = i * 0.26 + T, q = 300 + Math.sin(T * 2 + i) * 60; emoji(c, ['⭐', '✨', '🎉', '💖'][i % 4], 500 + Math.cos(a) * q, 760 + Math.sin(a) * q * 0.9, 44, 0); }
    c.fillStyle = 'rgba(255,255,255,.95)'; rr(c, 180, 1350, 640, 120, 36); c.fill(); c.fillStyle = '#e8323c'; c.font = `900 58px ${FONT}`; c.fillText(g.adult ? 'Magnifique !' : 'Bravo, c’est fini !', 500, 1410);
    if (st.solo) { c.fillStyle = '#3a3f4b'; rr(c, 100, 1490, 360, 90, 30); c.fill(); rr(c, 540, 1490, 360, 90, 30); c.fill(); c.fillStyle = '#fff'; c.font = `900 36px ${FONT}`; c.fillText('🗂️ Galerie', 280, 1535); c.fillText('Suivante ➡️', 720, 1535); }
    c.globalAlpha = 1;
  }
}
