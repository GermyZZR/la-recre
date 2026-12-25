'use strict';
/* =====================================================================
   BOUCHONS — façon Rush Hour : fais glisser les véhicules au doigt pour libérer
   la voiture rouge et la faire sortir par la droite. Seul : 50 niveaux.
   À plusieurs : même niveau tiré au hasard, le premier sorti gagne la manche (5 manches).
   ===================================================================== */
const RH_N = 6, RH_EXIT = 2;
const RH_COL = ['#3b7dd8', '#3ddc84', '#ffb43a', '#a66cff', '#ff8fc7', '#2ec4b6', '#f2d24a', '#8a5a3a', '#7a8aa0', '#ff7a3d', '#5a6ad8', '#9adc3d', '#d85ab8', '#46b4e6'];
const RHC = { parsed: {}, sol: {}, drag: new Map(), pend: null, exitT: {}, last: 0 };
/* plateau → véhicules [{ch, o:'h'|'v', L, f (ligne/colonne fixe), p (position de départ)}] */
function rhParse(s) {
  if (RHC.parsed[s]) return RHC.parsed[s];
  const V = [], seen = {};
  for (let i = 0; i < 36; i++) { const ch = s[i]; if (ch === 'o' || seen[ch]) continue; seen[ch] = 1; const r = Math.floor(i / 6), c = i % 6, h = c < 5 && s[i + 1] === ch; let L = 1; if (h) while (c + L < 6 && s[i + L] === ch) L++; else while (r + L < 6 && s[i + L * 6] === ch) L++; V.push({ ch, o: h ? 'h' : 'v', L, f: h ? r : c, p: h ? c : r }); }
  V.sort((a, b) => (a.ch === 'A' ? -1 : b.ch === 'A' ? 1 : a.ch < b.ch ? -1 : 1));
  return (RHC.parsed[s] = V);
}
function rhGrid(V, P, skip) { const g = new Int8Array(36).fill(-1); V.forEach((v, i) => { if (i === skip) return; for (let k = 0; k < v.L; k++) g[v.o === 'h' ? v.f * 6 + P[i] + k : (P[i] + k) * 6 + v.f] = i; }); return g; }
function rhRange(V, P, i) { const v = V[i], g = rhGrid(V, P, i), at = (q) => g[v.o === 'h' ? v.f * 6 + q : q * 6 + v.f]; let a = P[i], b = P[i]; while (a - 1 >= 0 && at(a - 1) < 0) a--; while (b + v.L < 6 && at(b + v.L) < 0) b++; return [a, b]; }
/* solution la plus courte (pour les robots) */
function rhSolve(s) {
  if (RHC.sol[s]) return RHC.sol[s];
  const V = rhParse(s), P0 = V.map((v) => v.p), key = (P) => P.join(','), prev = new Map([[key(P0), null]]), q = [P0]; let end = null;
  for (let h = 0; h < q.length && q.length < 200000; h++) { const P = q[h]; if (P[0] === RH_N - 2) { end = P; break; }
    for (let i = 0; i < V.length; i++) { const [a, b] = rhRange(V, P, i); for (let x = a; x <= b; x++) { if (x === P[i]) continue; const Q = P.slice(); Q[i] = x; const k = key(Q); if (!prev.has(k)) { prev.set(k, [key(P), i, x]); q.push(Q); } } } }
  const path = []; let k = end ? key(end) : null; while (k && prev.get(k)) { const [pk, i, x] = prev.get(k); path.unshift([i, x]); k = pk; }
  return (RHC.sol[s] = path);
}
/* zones de plateau à l'écran pour n humains sur l'appareil */
function rhAreas(n) {
  if (n <= 1) return [{ x: 70, y: 330, s: 780 }];
  if (n === 2) return [{ x: 190, y: 205, s: 540 }, { x: 190, y: 925, s: 540 }];
  return [{ x: 40, y: 330, s: 420 }, { x: 520, y: 330, s: 420 }, { x: 40, y: 900, s: 420 }, { x: 520, y: 900, s: 420 }].slice(0, n);
}
function rhMine(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; }
defGame({
  id: 'bouchons', name: 'Bouchons', icon: '🚗', cat: 'strategie', min: 1, max: 4, target: 1e9, input: 'raw', layout: 'full', board: [1000, 1600], fit: 'center', fixedView: true, noCorners: true, noCount: true, music: 'calm', grad: ['#ff6a5a', '#3b7dd8'],
  tag: 'Libère la voiture rouge du parking embouteillé',
  how: 'Fais glisser les véhicules avec le doigt : ils avancent ou reculent seulement dans leur sens et ne sortent pas du parking. Libère le passage pour que la voiture rouge 🚗 sorte par la droite. Moins tu fais de coups, plus tu gagnes d’étoiles (⭐⭐⭐ = le minimum possible). ↩️ annule un coup, 🔄 recommence. Seul : 50 niveaux de plus en plus durs, progression gardée. À plusieurs : même parking tiré au hasard pour tous, le premier qui sort sa voiture gagne la manche, en 5 manches.',
  init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; st.evn = 0; st.ev = []; },
  round(st) {
    let li; if (st.solo) { const D = (DB.rush = DB.rush || { lv: 1, s: {} }); li = clamp(D.lv || 1, 1, RH_LV.length) - 1; } else { st.used = st.used || []; do { li = ri(12, 44); } while (st.used.includes(li) && st.used.length < 30); st.used.push(li); }
    st.li = li; st.lv = RH_LV[li][0]; st.opt = RH_LV[li][1];
    const V = rhParse(st.lv); st.b = {}; for (const p of st.players) st.b[p.seat] = { p: V.map((v) => v.p), m: 0, h: [], done: 0 };
    st.T = 0; st.endT = 0; st.win = -1; RHC.drag.clear(); RHC.pend = null; RHC.exitT = {};
  },
  ev(st, k, o) { st.evn++; st.ev.push(Object.assign({ i: st.evn, k }, o)); if (st.ev.length > 12) st.ev.shift(); },
  /* gestes traités sur l'appareil, le coup final est envoyé */
  localRaw(ty, id, x, y) { return rhLocal(this, ty, id, x, y); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    st.T += dt;
    for (const ev of raw || []) {
      const s = E.mode === 'local' ? Math.floor(ev.x / 100) : ev.seat, B = st.b[s]; if (!B || B.done || st.win >= 0) continue; const V = rhParse(st.lv);
      if (ev.ty === 'mv') { const i = Math.round(ev.x) % 100, x = Math.round(ev.y); if (!V[i]) continue; const [a, b] = rhRange(V, B.p, i); if (x < a || x > b || x === B.p[i]) continue; B.h.push([i, B.p[i]]); B.p[i] = x; B.m++; if (i === 0 && x === RH_N - 2) this.out(st, s); }
      else if (ev.ty === 'un' && B.h.length) { const [i, x] = B.h.pop(); B.p[i] = x; B.m++; }
      else if (ev.ty === 'rs') { B.p = V.map((v) => v.p); B.h = []; B.m = 0; }
    }
    /* robots : ils jouent la solution, plus ou moins vite */
    for (const p of st.players) { if (!p.bot) continue; const B = st.b[p.seat]; if (B.done || st.win >= 0) continue; B._t = (B._t || 0) + dt; const sol = rhSolve(st.lv), gap = [0, 4.2, 2.8, 1.7][p.bot] || 3;
      if (B._t > gap + Math.random() * 0.8) { B._t = 0; const k = B.m; if (k < sol.length) { const [i, x] = sol[k]; B.h.push([i, B.p[i]]); B.p[i] = x; B.m++; if (i === 0 && x === RH_N - 2) this.out(st, p.seat); } } }
    if (st.endT > 0) { st.endT -= dt; if (st.endT <= 0) this.finish(st); }
  },
  out(st, s) { const B = st.b[s]; B.done = 1; st.win = s; st.endT = 1.4; this.ev(st, 'out', { s }); fx('win'); },
  stars(st, m) { return m <= st.opt ? 3 : m <= Math.ceil(st.opt * 1.6) + 2 ? 2 : 1; },
  finish(st) {
    const s = st.win, B = st.b[s];
    if (st.solo) { const D = (DB.rush = DB.rush || { lv: 1, s: {} }), n = st.li + 1, k = this.stars(st, B.m); D.s[n] = Math.max(D.s[n] || 0, k); if (n >= (D.lv || 1)) D.lv = Math.min(RH_LV.length, n + 1); saveDB();
      win(st, [s], n >= RH_LV.length ? '🏆 Les 50 parkings sont libérés !' : 'Niveau ' + n + ' réussi en ' + B.m + ' coups ' + '⭐'.repeat(k), 2.6, false); if (n >= RH_LV.length) st.over = true; return; }
    win(st, [s], pname(st, s) + ' sort en premier (' + B.m + ' coups) !', 2.6); if (st.round >= 4) st.over = true;
  },
  draw(c, st) { rhDraw(c, st, this); },
});
/* ---------- gestes ---------- */
function rhCellAt(A, x, y) { const cs = A.s / 6; return [(x - A.x) / cs, (y - A.y) / cs]; }
function rhLocal(g, ty, id, x, y) {
  const st = E.st; if (!st || st.phase !== 'play' || !st.b) return false;
  const mine = rhMine(st), A = rhAreas(mine.length), V = rhParse(st.lv);
  if (ty === 'd') {
    for (let k = 0; k < A.length; k++) { const a = A[k], s = mine[k], B = st.b[s]; if (!B) continue;
      if (y > a.y + a.s + 20 && y < a.y + a.s + 120) { if (Math.abs(x - (a.x + a.s * 0.3)) < 60) { rawEv('un', 'r', s * 100 + 1, 0, true); fx('tick'); } if (Math.abs(x - (a.x + a.s * 0.7)) < 60) { rawEv('rs', 'r', s * 100 + 1, 0, true); fx('tick'); } continue; }
      if (B.done || st.win >= 0) continue; const [cx, cy] = rhCellAt(a, x, y); if (cx < -0.1 || cy < -0.1 || cx > 6.1 || cy > 6.1) continue;
      const P = rhPos(st, s); const g2 = rhGrid(V, P, -1), cc = clamp(Math.floor(cx), 0, 5), rr2 = clamp(Math.floor(cy), 0, 5), i = g2[rr2 * 6 + cc]; if (i < 0) continue;
      const v = V[i], [lo, hi] = rhRange(V, P, i); RHC.drag.set(id, { s, i, k, off: (v.o === 'h' ? cx : cy) - P[i], lo, hi: i === 0 && hi === RH_N - 2 ? hi + 0.9 : hi, pf: P[i], p0: P[i] }); fx('tick'); return true; }
    return true;
  }
  const d = RHC.drag.get(id); if (!d) return true;
  const a = A[d.k], [cx, cy] = rhCellAt(a, x, y), v = V[d.i];
  if (ty === 'm') { d.pf = clamp((v.o === 'h' ? cx : cy) - d.off, d.lo, d.hi); return true; }
  if (ty === 'u') { RHC.drag.delete(id); const np = clamp(Math.round(d.pf), d.lo, Math.min(d.hi, RH_N - 2 + (d.i ? 6 : 0))), fin = d.i === 0 && d.pf > RH_N - 2.5 && d.hi > RH_N - 2 ? RH_N - 2 : Math.min(np, Math.floor(d.hi)); if (fin !== d.p0) { RHC.pend = { s: d.s, i: d.i, x: fin, t: 1 }; rawEv('mv', 'r', d.s * 100 + d.i, fin, true); fx('pop'); } return true; }
  return true;
}
function rhPos(st, s) { const B = st.b[s], P = B.p.slice(); if (RHC.pend && RHC.pend.s === s && RHC.pend.t > 0) P[RHC.pend.i] = RHC.pend.x; return P; }
/* ---------- rendu ---------- */
function rhDraw(c, st, g) {
  const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null;
  const bg = c.createLinearGradient(0, 0, 0, 1600); bg.addColorStop(0, '#2b3a55'); bg.addColorStop(1, '#141a2a'); c.fillStyle = bg; fitFill(c, 1600);
  if (!st.b) return; if (RHC.pend) { RHC.pend.t -= 1 / 60; const B = st.b[RHC.pend.s]; if (B && B.p[RHC.pend.i] === RHC.pend.x) RHC.pend = null; }
  for (const e of st.ev || []) if (e.i > RHC.last) { RHC.last = e.i; if (e.k === 'out') RHC.exitT[e.s] = T; }
  if (sea && sea.garland) seaGarland(c, fitX0(), fitX0() + fitW(), fitY0() + 14, T, sea.garland, 14);
  const mine = rhMine(st), A = rhAreas(mine.length), V = rhParse(st.lv);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  /* en-tête */
  c.fillStyle = '#fff'; c.font = `900 ${mine.length > 1 ? 40 : 54}px ${FONT}`;
  c.fillText(st.solo ? 'Niveau ' + (st.li + 1) + ' / ' + RH_LV.length : 'Manche ' + (st.round + 1) + ' / 5', 500, mine.length > 1 ? 62 : 150);
  if (st.solo) { c.font = `700 30px ${FONT}`; c.fillStyle = '#c8d4ea'; c.fillText('Minimum : ' + st.opt + ' coups · ⭐⭐⭐ en ' + st.opt, 500, 215); }
  else { const others = st.players.filter((p) => !mine.includes(p.seat)); others.forEach((p, k) => { const B = st.b[p.seat], x = 500 + (k - (others.length - 1) / 2) * 300, y = mine.length > 1 ? 128 : 240, sol = p.bot ? rhSolve(st.lv).length || 1 : 0; c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, x - 140, y - 36, 280, 72, 22); c.fill(); c.fillStyle = SEATS[p.seat].c; c.font = `800 28px ${FONT}`; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + (B.done ? '🏁 sorti !' : B.m + ' coups'), x, y - (sol ? 10 : 0)); if (sol && !B.done) { c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, x - 110, y + 16, 220, 8, 4); c.fill(); c.fillStyle = SEATS[p.seat].c; rr(c, x - 110, y + 16, 220 * Math.min(1, B.m / sol), 8, 4); c.fill(); } }); }
  A.forEach((a, k) => rhBoard(c, st, a, mine[k], V, T, sea, mine.length > 1));
  if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 50; i++) { const x = fitX0() + ((i * 173 + Math.sin(T * 0.6 + i) * 40) % fitW() + fitW()) % fitW(), y = fitY0() + ((i * 131 + T * (30 + (i % 4) * 15)) % 1700); c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); } }
}
function rhBoard(c, st, a, s, V, T, sea, small) {
  const B = st.b[s]; if (!B) return; const cs = a.s / 6, P = rhPos(st, s);
  /* bordure et parking */
  c.fillStyle = '#9aa3b0'; rr(c, a.x - 22, a.y - 22, a.s + 44, a.s + 44, 26); c.fill();
  c.fillStyle = '#3a3f4b'; rr(c, a.x - 6, a.y - 6, a.s + 12, a.s + 12, 14); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(a.x + k * cs, a.y); c.lineTo(a.x + k * cs, a.y + a.s); c.stroke(); c.beginPath(); c.moveTo(a.x, a.y + k * cs); c.lineTo(a.x + a.s, a.y + k * cs); c.stroke(); }
  /* sortie */
  const ey = a.y + RH_EXIT * cs; c.fillStyle = '#3a3f4b'; c.fillRect(a.x + a.s, ey + 4, 30, cs - 8); c.fillStyle = '#3ddc84'; for (let k = 0; k < 3; k++) { const ox = a.x + a.s + 34 + k * 18 + ((T * 30) % 18); c.globalAlpha = 0.4 + k * 0.2; c.beginPath(); c.moveTo(ox, ey + cs * 0.3); c.lineTo(ox + 14, ey + cs / 2); c.lineTo(ox, ey + cs * 0.7); c.fill(); } c.globalAlpha = 1;
  if (!small) { c.fillStyle = '#3ddc84'; c.font = `900 22px ${FONT}`; c.save(); c.translate(a.x + a.s + 60, ey - 14); c.fillText('SORTIE', 20, 0); c.restore(); }
  if (sea && sea.deco) emoji(c, sea.deco, a.x - 8, a.y - 8, small ? 30 : 44, 0);
  /* véhicules */
  const drag = [...RHC.drag.values()].find((d) => d.s === s);
  V.forEach((v, i) => {
    let p = P[i]; if (drag && drag.i === i) p = drag.pf;
    if (i === 0 && RHC.exitT[s]) p = RH_N - 2 + Math.min(4, (T - RHC.exitT[s]) * 9);
    const x = a.x + (v.o === 'h' ? p : v.f) * cs, y = a.y + (v.o === 'h' ? v.f : p) * cs, w = v.o === 'h' ? v.L * cs : cs, h = v.o === 'h' ? cs : v.L * cs;
    rhVeh(c, x + 5, y + 5, w - 10, h - 10, i === 0 ? '#e8323c' : RH_COL[(v.ch.charCodeAt(0) - 66) % RH_COL.length], v, i === 0, drag && drag.i === i, sea);
  });
  /* boutons et coups */
  const by = a.y + a.s + 70; for (const [k2, e] of [[0.3, '↩️'], [0.7, '🔄']]) { c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(a.x + a.s * k2, by, small ? 38 : 46, 0, TAU); c.fill(); emoji(c, e, a.x + a.s * k2, by, small ? 38 : 46, 0); }
  c.fillStyle = small ? SEATS[s].c : '#fff'; c.font = `900 ${small ? 28 : 36}px ${FONT}`; c.fillText((small ? st.players[s].emo + ' ' : '') + B.m + ' coup' + (B.m > 1 ? 's' : ''), a.x + a.s * 0.5, by);
  if (B.done) { c.fillStyle = 'rgba(20,30,50,.55)'; rr(c, a.x, a.y + a.s / 2 - 60, a.s, 120, 30); c.fill(); c.fillStyle = '#ffd84a'; c.font = `900 ${small ? 40 : 60}px ${FONT}`; c.fillText(st.solo ? '⭐'.repeat(g_rhStars(st, B.m)) : '🏁 Sorti !', a.x + a.s / 2, a.y + a.s / 2); }
  else if (st.win >= 0 && st.win !== s) { c.fillStyle = 'rgba(20,30,50,.5)'; rr(c, a.x, a.y + a.s / 2 - 50, a.s, 100, 30); c.fill(); c.fillStyle = '#fff'; c.font = `900 ${small ? 30 : 44}px ${FONT}`; c.fillText('Trop tard !', a.x + a.s / 2, a.y + a.s / 2); }
}
function g_rhStars(st, m) { return m <= st.opt ? 3 : m <= Math.ceil(st.opt * 1.6) + 2 ? 2 : 1; }
function rhVeh(c, x, y, w, h, col, v, hero, lift, sea) {
  const hz = v.o === 'h', L = v.L, r = Math.min(w, h) * 0.22;
  c.save(); if (lift) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8; } else { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4; }
  c.fillStyle = '#1a1a24'; const wl = Math.min(w, h) * 0.18; /* roues */
  if (hz) for (const fx2 of L === 2 ? [0.22, 0.78] : [0.14, 0.5, 0.86]) { c.fillRect(x + w * fx2 - wl, y - 3, wl * 2, 8); c.fillRect(x + w * fx2 - wl, y + h - 5, wl * 2, 8); }
  else for (const fy of L === 2 ? [0.22, 0.78] : [0.14, 0.5, 0.86]) { c.fillRect(x - 3, y + h * fy - wl, 8, wl * 2); c.fillRect(x + w - 5, y + h * fy - wl, 8, wl * 2); }
  const gr = hz ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, shade(col, 0.25)); gr.addColorStop(1, shade(col, -0.25)); c.fillStyle = gr; rr(c, x, y, w, h, r); c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = shade(col, -0.45); c.lineWidth = 3; rr(c, x, y, w, h, r); c.stroke();
  if (L === 2) { /* voiture : toit + pare-brise */ c.fillStyle = shade(col, -0.15); if (hz) rr(c, x + w * 0.3, y + h * 0.18, w * 0.42, h * 0.64, r * 0.6); else rr(c, x + w * 0.18, y + h * 0.3, w * 0.64, h * 0.42, r * 0.6); c.fill(); c.fillStyle = 'rgba(190,230,255,.85)'; if (hz) { rr(c, x + w * 0.62, y + h * 0.2, w * 0.1, h * 0.6, 4); c.fill(); rr(c, x + w * 0.26, y + h * 0.22, w * 0.06, h * 0.56, 4); c.fill(); } else { rr(c, x + w * 0.2, y + h * 0.26, w * 0.6, h * 0.06, 4); c.fill(); rr(c, x + w * 0.2, y + h * 0.62, w * 0.6, h * 0.1, 4); c.fill(); }
    c.fillStyle = '#fff6b0'; if (hz) { c.beginPath(); c.arc(x + w - 6, y + h * 0.25, 4, 0, TAU); c.arc(x + w - 6, y + h * 0.75, 4, 0, TAU); c.fill(); } else { c.beginPath(); c.arc(x + w * 0.25, y + h - 6, 4, 0, TAU); c.arc(x + w * 0.75, y + h - 6, 4, 0, TAU); c.fill(); } }
  else { /* camion : cabine + caisse */ c.fillStyle = shade(col, -0.2); if (hz) rr(c, x + w * 0.74, y + h * 0.12, w * 0.22, h * 0.76, r * 0.5); else rr(c, x + w * 0.12, y + h * 0.74, w * 0.76, h * 0.22, r * 0.5); c.fill(); c.fillStyle = 'rgba(190,230,255,.85)'; if (hz) rr(c, x + w * 0.86, y + h * 0.2, w * 0.06, h * 0.6, 3); else rr(c, x + w * 0.2, y + h * 0.86, w * 0.6, h * 0.06, 3); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let k = 1; k < 5; k++) { c.beginPath(); if (hz) { c.moveTo(x + w * 0.7 * k / 5, y + 6); c.lineTo(x + w * 0.7 * k / 5, y + h - 6); } else { c.moveTo(x + 6, y + h * 0.7 * k / 5); c.lineTo(x + w - 6, y + h * 0.7 * k / 5); } c.stroke(); } }
  if (hero) emoji(c, '⭐', x + w * 0.45, y + h / 2, Math.min(w, h) * 0.32, 0);
  if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, x + 6, y + 4, w - 12, Math.min(10, h * 0.12), 5); c.fill(); }
  c.restore();
}
