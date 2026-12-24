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
function coPrep(th, idx, adult) {
  const S = adult ? 1400 : 1000, k = S / 1000, lw = adult ? 2.2 : 6, img = coBuild(th, idx, adult);
  /* palette : couleurs distinctes (les teintes trop proches sont fusionnées) */
  const pal = [], map = {}, thr = adult ? 30 : 8;
  const look = (c) => { if (map[c] !== undefined) return map[c]; const v = coHex(c); let b = -1, bd = 1e9; pal.forEach((q, i) => { const w = coHex(q), d = Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]); if (d < bd) { bd = d; b = i; } }); if (b < 0 || bd > thr) { pal.push(c); b = pal.length - 1; } map[c] = b; return b; };
  const walk = (L) => { for (const e of L) { if (e.c) look(e.c); if (e.sub) walk(e.sub); } }; walk(img.it);
  const mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true }); c.setTransform(k, 0, 0, k, 0, 0); return [cv, c]; };
  const [cmv, cm] = mk(), [lnv, ln] = mk();
  ln.fillStyle = '#fff'; ln.fillRect(0, 0, 1000, 1000); cm.fillStyle = 'rgb(0,0,0)'; cm.fillRect(0, 0, 1000, 1000);
  const code = (c) => `rgb(${map[c] + 1},77,155)`;
  ln.lineJoin = ln.lineCap = 'round'; ln.strokeStyle = '#000';
  const paint = (L) => {
    for (let i = 0; i < L.length; i++) {
      const e = L[i];
      if (e.sub) { ln.save(); ln.clip(e.clip); cm.save(); cm.clip(e.clip); paint(e.sub); ln.restore(); cm.restore(); continue; }
      if (e.line) { ln.lineWidth = lw * e.line; ln.stroke(e.p); continue; }
      let j = i; if (e.g) while (j + 1 < L.length && L[j + 1].g === e.g) j++;
      const grp = L.slice(i, j + 1); ln.lineWidth = lw * 2;
      for (const q of grp) ln.stroke(q.p); ln.fillStyle = '#fff'; for (const q of grp) ln.fill(q.p);
      cm.fillStyle = code(e.c); for (const q of grp) cm.fill(q.p);
      i = j;
    }
  };
  paint(img.it);
  ln.lineWidth = lw * 2; ln.strokeRect(0, 0, 1000, 1000); /* cadre */
  const N = S * S, Ld = ln.getImageData(0, 0, S, S).data, Cd = cm.getImageData(0, 0, S, S).data;
  const dark = new Uint8Array(N), lab = new Int32Array(N).fill(-1);
  for (let i = 0; i < N; i++) dark[i] = 255 - Ld[i * 4];
  /* zones : remplissage par taches (4 voisins) */
  const stack = new Int32Array(N), cnt = new Int32Array(pal.length + 1), R = { col: [], area: [], auto: [] };
  let nr = 0;
  for (let s0 = 0; s0 < N; s0++) {
    if (dark[s0] > 110 || lab[s0] >= 0) continue;
    let sp = 0, area = 0; stack[sp++] = s0; lab[s0] = nr; cnt.fill(0);
    while (sp) { const p = stack[--sp]; area++; const ci = Cd[p * 4 + 1] === 77 && Cd[p * 4 + 2] === 155 ? Cd[p * 4] : 0; cnt[ci]++;
      const x = p % S; if (x > 0) { const q = p - 1; if (lab[q] < 0 && dark[q] <= 110) { lab[q] = nr; stack[sp++] = q; } } if (x < S - 1) { const q = p + 1; if (lab[q] < 0 && dark[q] <= 110) { lab[q] = nr; stack[sp++] = q; } }
      if (p >= S) { const q = p - S; if (lab[q] < 0 && dark[q] <= 110) { lab[q] = nr; stack[sp++] = q; } } if (p < N - S) { const q = p + S; if (lab[q] < 0 && dark[q] <= 110) { lab[q] = nr; stack[sp++] = q; } } }
    let b = 0; for (let c = 1; c < cnt.length; c++) if (cnt[c] > cnt[b] || b === 0 && cnt[c] > 0) b = c;
    R.col.push(b ? b - 1 : -1); R.area.push(area); R.auto.push(area < (adult ? 30 : 160) || !b ? 1 : 0); nr++;
  }
  /* centres : distance au trait (chanfrein), point le plus éloigné de chaque zone */
  const D = new Float32Array(N); for (let i = 0; i < N; i++) D[i] = lab[i] < 0 ? 0 : 1e6;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; if (!D[i]) continue; let d = D[i]; const l = lab[i];
    if (x > 0) d = Math.min(d, lab[i - 1] === l ? D[i - 1] + 1 : 1); if (y > 0) { d = Math.min(d, lab[i - S] === l ? D[i - S] + 1 : 1); if (x > 0) d = Math.min(d, lab[i - S - 1] === l ? D[i - S - 1] + 1.41 : 1.41); if (x < S - 1) d = Math.min(d, lab[i - S + 1] === l ? D[i - S + 1] + 1.41 : 1.41); } D[i] = d; }
  for (let y = S - 1; y >= 0; y--) for (let x = S - 1; x >= 0; x--) { const i = y * S + x; if (!D[i]) continue; let d = D[i]; const l = lab[i];
    if (x < S - 1) d = Math.min(d, lab[i + 1] === l ? D[i + 1] + 1 : 1); if (y < S - 1) { d = Math.min(d, lab[i + S] === l ? D[i + S] + 1 : 1); if (x < S - 1) d = Math.min(d, lab[i + S + 1] === l ? D[i + S + 1] + 1.41 : 1.41); if (x > 0) d = Math.min(d, lab[i + S - 1] === l ? D[i + S - 1] + 1.41 : 1.41); } D[i] = d; }
  const cx = new Int32Array(nr), cy = new Int32Array(nr), rad = new Float32Array(nr), cntR = new Int32Array(nr + 1);
  for (let i = 0; i < N; i++) { const l = lab[i]; if (l < 0) continue; cntR[l + 1]++; if (D[i] > rad[l]) { rad[l] = D[i]; cx[l] = i % S; cy[l] = (i / S) | 0; } }
  for (let l = 0; l < nr; l++) cntR[l + 1] += cntR[l];
  const pix = new Int32Array(cntR[nr]), fillp = cntR.slice(0, nr);
  for (let i = 0; i < N; i++) { const l = lab[i]; if (l >= 0) pix[fillp[l]++] = i; }
  const tot = R.auto.reduce((a, v) => a + (v ? 0 : 1), 0), byCol = pal.map(() => 0);
  for (let l = 0; l < nr; l++) if (!R.auto[l] && R.col[l] >= 0) byCol[R.col[l]]++;
  /* image affichée */
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx2 = cv.getContext('2d'); const ID = cx2.createImageData(S, S);
  const O = { S, adult, pal, rgb: pal.map(coHex), lab, dark, nr, col: R.col, auto: R.auto, cx, cy, rad, st: cntR, pix, tot, byCol, cv, cx2, ID, filled: new Uint8Array(nr), done: pal.map(() => 0), name: img.name, dirty: 1 };
  const d8 = ID.data; for (let i = 0; i < N; i++) { const a = dark[i] / 255, v = Math.round(255 * (1 - a) + 50 * a); d8[i * 4] = v; d8[i * 4 + 1] = v; d8[i * 4 + 2] = Math.round(255 * (1 - a) + 64 * a); d8[i * 4 + 3] = 255; }
  for (let l = 0; l < nr; l++) if (R.auto[l]) coPaint(O, l, R.col[l] >= 0 ? O.rgb[R.col[l]] : [255, 255, 255]);
  return O;
}
function coPaint(O, l, rgb) { const d = O.ID.data, dk = O.dark; for (let k = O.st[l]; k < O.st[l + 1]; k++) { const i = O.pix[k], a = dk[i] / 255, b = 1 - a; d[i * 4] = rgb[0] * b + 50 * a; d[i * 4 + 1] = rgb[1] * b + 50 * a; d[i * 4 + 2] = rgb[2] * b + 64 * a; } O.dirty = 1; }
const CO_HI = [205, 214, 236];
function coHilite(O, sel, on) { for (let l = 0; l < O.nr; l++) if (!O.auto[l] && !O.filled[l] && O.col[l] === sel) coPaint(O, l, on ? CO_HI : [255, 255, 255]); }
/* ---------- état local (vue, sélection) synchronisé avec l'état partagé ---------- */
function coKey(st, g) { return st.th >= 0 && st.im >= 0 ? g.id + ':' + st.th + ':' + st.im : ''; }
function coSync(st, g) {
  const key = coKey(st, g); if (!key) { CL.key = ''; CL.img = null; return null; }
  if (key !== CL.key) { CL.key = key; CL.img = null; CL.n = 0; CL.prepT = 0; }
  if (!CL.img) { if (CL.prepT++ < 1) return null; /* une image « Préparation… » d'abord */ CL.img = coPrep(CO_THEMES[st.th].id, st.im, g.adult); CL.n = 0; CL.sel = coFirstSel(CL.img); coHilite(CL.img, CL.sel, 1); coView(1); }
  const O = CL.img, fp = st.fp || [];
  if (fp.length < CL.n * 3) { CL.img = null; return null; }
  for (; CL.n * 3 < fp.length; CL.n++) { const x = fp[CL.n * 3], y = fp[CL.n * 3 + 1], l = O.lab[y * O.S + x]; if (l < 0 || O.filled[l]) continue; O.filled[l] = 1; O.done[O.col[l]]++; coPaint(O, l, O.rgb[O.col[l]]); }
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
  if (ty === 'd') { CL.P.set(id, { x, y, x0: x, y0: y, t0: performance.now() }); if (CL.P.size === 2) { const [a, b] = [...CL.P.values()]; CL.mode = 'pinch'; CL.pz = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, z: CL.z, ox: CL.ox, oy: CL.oy }; } else if (CL.P.size === 1) CL.mode = 'tap'; return true; }
  const q = CL.P.get(id); if (!q) return true;
  if (ty === 'm') {
    const dx = x - q.x, dy = y - q.y; q.x = x; q.y = y;
    if (CL.mode === 'pinch' && CL.P.size >= 2 && CL.img) { const [a, b] = [...CL.P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, Z = CL.pz, O = CL.img; const nz = clamp(Z.z * d / Z.d, 1, O.adult ? 14 : 5), s0 = (1000 / O.S) * Z.z, s1 = (1000 / O.S) * nz; CL.z = nz; CL.ox = cx - ((Z.cx - Z.ox) / s0) * s1; CL.oy = cy - ((Z.cy - Z.oy) / s0) * s1; coClamp(); }
    else if (CL.mode === 'tap' && Math.hypot(x - q.x0, y - q.y0) > 16 && st.ph === 'paint' && q.y0 > COV.Y0 && q.y0 < COV.Y1) CL.mode = 'pan';
    if (CL.mode === 'pan') { CL.ox += dx; CL.oy += dy; coClamp(); }
    return true;
  }
  if (ty === 'u') { CL.P.delete(id); if (CL.mode === 'tap' && performance.now() - q.t0 < 700) coTap(g, st, q.x0, q.y0); if (CL.P.size === 0) CL.mode = ''; else if (CL.mode === 'pinch') CL.mode = 'pan'; return true; }
  return false;
}
function coSend(ty, x, y) { rawEv(ty, 'c', x, y, true); }
function coTap(g, st, x, y) {
  if (st.ph === 'theme') { const i = coThemeAt(x, y); if (i >= 0) { coSend('th', i, 0); fx('tick'); } return; }
  if (st.ph === 'pick') { if (Math.hypot(x - 900, y - 128) < 60) { coSend('tm', 0, 0); return; } const i = coPickAt(x, y); if (i >= 0) { coSend('im', i, 0); fx('tick'); } return; }
  if (st.ph === 'done') { if (st.solo && y > 1480) { if (x < 500) coSend('bk', 0, 0); else coSend('im', (st.im + 1) % 50, 0); } return; }
  const O = CL.img; if (!O) return;
  for (const k in CO_BTN) { const b = CO_BTN[k]; if (Math.hypot(x - b.x, y - b.y) < 44) { if (k === 'back') { if (st.solo) coSend('bk', 0, 0); } else if (k === 'zin') coZoomAt(CL.z * 1.6, 500, (COV.Y0 + COV.Y1) / 2); else if (k === 'zout') coZoomAt(CL.z / 1.6, 500, (COV.Y0 + COV.Y1) / 2); else if (k === 'fit') coView(1); else coHint(); fx('tick'); return; } }
  if (y > COV.Y1) { for (const s of coSwatches(O)) if (Math.hypot(x - s.x, y - s.y) < s.r + 10) { if (s.i !== CL.sel) { coHilite(O, CL.sel, 0); CL.sel = s.i; coHilite(O, CL.sel, 1); fx('tick'); } return; } return; }
  if (y < COV.Y0) return;
  const s = (1000 / O.S) * CL.z, ix = Math.floor((x - CL.ox) / s), iy = Math.floor((y - CL.oy) / s); if (ix < 0 || iy < 0 || ix >= O.S || iy >= O.S) return;
  let l = O.lab[iy * O.S + ix];
  if (l < 0) { let best = -1, bd = 1e9; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = ix + dx, Y = iy + dy; if (X < 0 || Y < 0 || X >= O.S || Y >= O.S) continue; const q = O.lab[Y * O.S + X]; if (q >= 0 && dx * dx + dy * dy < bd && !O.filled[q] && O.col[q] === CL.sel) { bd = dx * dx + dy * dy; best = q; } } l = best; } /* doigt sur un trait : zone voisine */
  if (l < 0 || O.filled[l] || O.auto[l]) return;
  if (O.col[l] !== CL.sel) { CL.wrong = { x: O.cx[l], y: O.cy[l], t: 0.6, c: O.col[l] }; fx('bad'); return; }
  O.filled[l] = 1; O.done[CL.sel]++; coPaint(O, l, O.rgb[CL.sel]); /* tout de suite à l'écran ; l'hôte confirme */
  coSend('f', O.cx[l], O.cy[l] + 4096 * CL.sel); fx('pop'); CL.flash = 1;
}
function coHint() { const O = CL.img; if (!O) return; let best = -1, br = 0; for (let l = 0; l < O.nr; l++) if (!O.auto[l] && !O.filled[l] && O.col[l] === CL.sel && O.rad[l] > br * 0.6 + Math.random() * 3) { best = l; br = O.rad[l]; } if (best < 0) return; const nz = clamp(40 / (O.rad[best] * (1000 / O.S)), CL.z, O.adult ? 14 : 5); CL.z = nz; const s = (1000 / O.S) * nz; CL.ox = 500 - O.cx[best] * s; CL.oy = (COV.Y0 + COV.Y1) / 2 - O.cy[best] * s; coClamp(); CL.ping = { l: best, t: 1.2 }; }
/* grilles de choix */
function coThemeAt(x, y) { for (let i = 0; i < 6; i++) { const X = 260 + (i % 2) * 480, Y = 470 + Math.floor(i / 2) * 330; if (Math.abs(x - X) < 220 && Math.abs(y - Y) < 150) return i; } return -1; }
function coPickAt(x, y) { const c = Math.floor((x - 25) / 190), r = Math.floor((y - 240) / 132); if (c < 0 || c > 4 || r < 0 || r > 9) return -1; return r * 5 + c; }
function coSave(g) { DB.colo = DB.colo || {}; return (DB.colo[g.id] = DB.colo[g.id] || {}); }
function coThSave(g, th) { const D = coSave(g), k = CO_THEMES[th].id; return (D[k] = D[k] || { d: {}, p: {} }); }
/* ---------- définition des deux jeux ---------- */
function coDef(o) {
  defGame(Object.assign({
    cat: 'creatif', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', board: [1000, 1600], fit: 'center', fixedView: true, noCorners: true, noCount: true, music: 'calm',
    init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; if (st.solo) st.target = 1e9; },
    round(st) { Object.assign(st, { ph: 'theme', th: -1, im: -1, fp: [], sc: st.players.map(() => 0), nf: 0, tot: 0 }); CL.key = ''; },
    localRaw(ty, id, x, y) { return coLocal(this, ty, id, x, y); },
    update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
      for (const ev of raw || []) {
        const s = ev.seat >= 0 ? ev.seat : 0;
        if (ev.ty === 'th' && st.ph === 'theme') { st.th = clamp(Math.round(ev.x), 0, 5); if (st.solo) st.ph = 'pick'; else this.start(st, ri(0, 49)); }
        else if (ev.ty === 'tm' && st.ph === 'pick') st.ph = 'theme';
        else if (ev.ty === 'im' && st.th >= 0 && (st.ph === 'pick' || st.ph === 'done')) this.start(st, clamp(Math.round(ev.x), 0, 49));
        else if (ev.ty === 'bk' && st.solo) { st.ph = 'pick'; st.im = -1; st.fp = []; }
        else if (ev.ty === 'f' && st.ph === 'paint') this.fill(st, Math.round(ev.x), Math.round(ev.y) % 4096, Math.floor(Math.round(ev.y) / 4096), s);
      }
      if (st.ph === 'theme' && st.players.every((p) => p.bot)) { st.th = ri(0, 5); this.start(st, ri(0, 49)); }
      if (st.ph === 'paint') { const O = coSync(st, this); if (O) { if (!st.tot) st.tot = O.tot; this.bots(st, dt, O); } }
      if (st.ph === 'done' && !st.solo) { st.dT = (st.dT || 0) + dt; if (st.dT > 3.5 && !st.won) { st.won = 1; const best = Math.max(...st.sc); const ws = st.players.filter((p, i) => st.sc[i] === best).map((p) => p.seat); win(st, st.players.map((p) => p.seat), '🎨 Chef-d’œuvre terminé ! ' + (ws.length === 1 ? pname(st, ws[0]) + ' a colorié le plus de zones' : ''), 4, false); st.over = true; } }
      if (CL.saveT > 0) { CL.saveT -= dt; if (CL.saveT <= 0) saveDB(); }
    },
    start(st, im) { st.im = im; st.fp = []; st.nf = 0; st.tot = 0; st.ph = 'paint'; st.dT = 0; st.won = 0; if (st.solo) { const T = coThSave(this, st.th), p = T.p[im]; if (p && !T.d[im]) for (let i = 0; i + 1 < p.length; i += 2) st.fp.push(p[i], p[i + 1], 0); } },
    fill(st, x, y, col, s) {
      const O = coSync(st, this); if (!O) return; const l = O.lab[y * O.S + x];
      if (l < 0 || O.auto[l] || O.col[l] !== col) return;
      for (let k = 0; k < st.fp.length; k += 3) if (O.lab[st.fp[k + 1] * O.S + st.fp[k]] === l) return; /* déjà colorié */
      st.fp.push(x, y, s); st.nf++; st.sc[s] = (st.sc[s] || 0) + 1; coSync(st, this);
      if (st.solo) { const T = coThSave(this, st.th); (T.p[st.im] = T.p[st.im] || []).push(x, y); CL.saveT = CL.saveT > 0 ? CL.saveT : 1.5; }
      if (st.fp.length / 3 >= O.tot) { st.ph = 'done'; st.dT = 0; fx('win'); if (st.solo) { const T = coThSave(this, st.th); T.d[st.im] = 1; delete T.p[st.im]; saveDB(); } }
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
  how: 'Choisis un thème (animaux, nature, mer, véhicules, objets, fêtes) puis un dessin : 50 dessins par thème. Touche une couleur en bas, puis les zones qui ont un rond de cette couleur. Les zones de la couleur choisie sont grisées pour t’aider. Pour zoomer, écarte deux doigts (ou ➕ ➖) ; pour te déplacer, glisse un doigt. 🔍 te montre une zone à colorier. Ton coloriage est gardé, tu peux le reprendre plus tard. À plusieurs, on colorie tous ensemble le même dessin.' });
coDef({ id: 'coloadulte', name: 'Coloriage zen', icon: '🎨', adult: true, grad: ['#2ec4b6', '#6a3fd0'],
  tag: 'Coloriage par numéros, des centaines de zones, façon Color Oasis',
  how: 'Choisis un thème puis une image (50 par thème). Chaque zone porte un numéro : prends la couleur du même numéro dans la palette et touche les zones (celles du numéro choisi sont grisées). Écarte deux doigts pour zoomer (jusqu’à ×14), glisse un doigt pour te déplacer, ou utilise ➕ ➖ ⤢. 🔍 t’emmène vers une zone qui reste à colorier. La progression de chaque image est sauvegardée. À plusieurs, tout le monde colorie la même image ; chacun choisit sa couleur sur son téléphone.' });
/* ---------- rendu ---------- */
function coDraw(c, st, g) {
  const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null;
  const bg = c.createLinearGradient(0, 0, 0, 1600); bg.addColorStop(0, g.adult ? '#2b2440' : '#fff1f8'); bg.addColorStop(1, g.adult ? '#121022' : '#e8f4ff'); c.fillStyle = bg; fitFill(c, 1600);
  c.textAlign = 'center'; c.textBaseline = 'middle'; const ink = g.adult ? '#ffffff' : '#3a2a5a';
  if (sea && sea.garland) seaGarland(c, fitX0(), fitX0() + fitW(), fitY0() + 14, T, sea.garland, 14);
  if (st.ph === 'theme') {
    c.fillStyle = ink; c.font = `900 64px ${FONT}`; c.fillText(g.adult ? 'Choisis un thème' : 'Que veux-tu colorier ?', 500, 210);
    for (let i = 0; i < 6; i++) { const X = 260 + (i % 2) * 480, Y = 470 + Math.floor(i / 2) * 330, t = CO_THEMES[i], D = st.solo ? coThSave(g, i) : null, nd = D ? Object.keys(D.d).length : 0;
      c.fillStyle = g.adult ? 'rgba(255,255,255,.08)' : '#ffffff'; rr(c, X - 215, Y - 145, 430, 290, 40); c.fill(); c.strokeStyle = g.adult ? 'rgba(255,255,255,.3)' : '#ffb3d6'; c.lineWidth = 5; c.stroke();
      emoji(c, t.e, X, Y - 30, 120, Math.sin(T * 1.5 + i) * 0.08); c.fillStyle = ink; c.font = `900 46px ${FONT}`; c.fillText(t.n, X, Y + 85); if (D) { c.font = `700 28px ${FONT}`; c.globalAlpha = 0.7; c.fillText(nd + ' / 50', X, Y + 125); c.globalAlpha = 1; } }
    if (sea) emoji(c, sea.deco, 500, 1500, 80, Math.sin(T) * 0.1);
    return;
  }
  if (st.ph === 'pick') {
    const t = CO_THEMES[st.th], D = coThSave(g, st.th); c.fillStyle = ink; c.font = `900 56px ${FONT}`; c.fillText(t.e + ' ' + t.n, 500, 130); emoji(c, '🔙', 900, 128, 60, 0);
    for (let i = 0; i < 50; i++) { const X = 25 + (i % 5) * 190 + 95, Y = 240 + Math.floor(i / 5) * 132 + 62, dn = D.d[i], pr = D.p[i];
      c.fillStyle = dn ? (g.adult ? '#3d8a5a' : '#c8f5d2') : g.adult ? 'rgba(255,255,255,.1)' : '#ffffff'; rr(c, X - 88, Y - 58, 176, 118, 24); c.fill(); c.strokeStyle = pr ? '#ffb43a' : g.adult ? 'rgba(255,255,255,.25)' : '#ffc6e0'; c.lineWidth = 4; c.stroke();
      emoji(c, CO_EMO[t.id][i % 10], X - 34, Y - 4, 54, 0); c.fillStyle = ink; c.font = `900 34px ${FONT}`; c.fillText(String(i + 1), X + 40, Y - 14); c.font = `700 22px ${FONT}`; c.fillText(dn ? '✅' : pr ? '✏️' : '', X + 40, Y + 26); }
    return;
  }
  const O = coSync(st, g);
  if (!O) { c.fillStyle = ink; c.font = `900 50px ${FONT}`; c.fillText('🎨 Préparation du dessin…', 500, 760); return; }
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
  c.restore();
  /* en-tête */
  const t = CO_THEMES[st.th], fl = st.fp.length / 3, pc = O.tot ? Math.floor((fl / O.tot) * 100) : 0;
  c.fillStyle = ink; c.font = `900 40px ${FONT}`; c.fillText(t.e + ' ' + t.n + ' · ' + (st.im + 1) + ' / 50', 500, 105); c.font = `800 28px ${FONT}`; c.globalAlpha = 0.8; c.fillText(pc + ' % colorié' + (st.solo ? '' : ' · ' + st.players.map((p, i) => p.emo + ' ' + (st.sc[i] || 0)).join('  ')), 500, 155); c.globalAlpha = 1;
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
