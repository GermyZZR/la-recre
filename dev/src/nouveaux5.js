/* ===== Classiques du mobile (1) : Space Invaders, Fruit Ninja, Agar.io, Stack, Crossy Road, Doodle Jump ===== */
function colSeat(st, ev) { // à qui appartient ce toucher ? (en local à plusieurs : la colonne de l'écran)
  if (ev.seat >= 0) return ev.seat;
  const hs = st.players.filter((p) => !p.bot); if (!hs.length) return -1; if (hs.length === 1) return hs[0].seat;
  const n = st.players.length, k = clamp(Math.floor(ev.x / (1000 / n)), 0, n - 1), p = st.players[k]; return p && !p.bot ? p.seat : -1;
}
function kdSeat(st, ev) { if (ev.seat >= 0) return ev.seat; const h = st.players.find((p) => !p.bot); return h ? h.seat : -1; }
function kdAct(ev) { return String(ev.id).split(':')[1]; }
function hudPills(c, st, txt, y, o) { // pastilles de score en haut, une par joueur
  o = o || {}; const n = st.players.length, w = Math.min(280, 850 / n); // à droite du bouton pause
  st.players.forEach((p, i) => { const x = 565 - (w * n) / 2 + i * w, dead = o.dead && o.dead(p); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 6, y + 6, w - 12, 64, 32); c.fill(); c.fillStyle = dead ? 'rgba(90,90,100,.85)' : SEATS[p.seat].c; rr(c, x + 6, y, w - 12, 64, 32); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.stroke(); emoji(c, dead ? '💀' : p.bot ? '🤖' : p.emo, x + 42, y + 32, 38, 0); c.fillStyle = '#fff'; c.font = `900 ${n > 3 ? 26 : 30}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt(p), x + 70, y + 34, w - 84); });
}
function bigTimer(c, st, y, left, T) { const k = clamp(left / T, 0, 1); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 200, y, 600, 16, 8); c.fill(); c.fillStyle = left < 10 ? '#ff5a5a' : '#ffd84a'; rr(c, 200, y, 600 * k, 16, 8); c.fill(); }
function endByPts(st, key, label) { const best = Math.max(...st.players.map((p) => p[key] || 0)), ws = st.players.filter((p) => (p[key] || 0) === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' ' + label : 'Égalité à ' + best + ' ' + label, 3); }

/* ---------- SPACE INVADERS ---------- */
const SI_SP = {
  a: ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'],
  a2: ['00100000100', '10010001001', '10111111101', '11101110111', '11111111111', '01111111110', '00100000100', '01000000010'],
  b: ['00011000', '00111100', '01111110', '11011011', '11111111', '00100100', '01011010', '10100101'],
  b2: ['00011000', '00111100', '01111110', '11011011', '11111111', '01011010', '10000001', '01000010'],
  c: ['000011110000', '011111111110', '111111111111', '111001100111', '111111111111', '000110011000', '001101101100', '110000000011'],
  c2: ['000011110000', '011111111110', '111111111111', '111001100111', '111111111111', '001110011100', '011001100110', '001100001100'],
  ufo: ['0000011111100000', '0001111111111000', '0011111111111100', '0110110110110110', '1111111111111111', '0011100110011100', '0001000000001000'],
  ship: ['0000001000000', '0000011100000', '0000011100000', '0111111111110', '1111111111111', '1111111111111', '1111111111111'],
  boom: ['10001001', '01000010', '00100100', '11000011', '00100100', '01000010', '10010001'],
};
function siPix(c, rows, x, y, px, col) { c.fillStyle = col; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') c.fillRect(x + i * px, y + j * px, px + 0.6, px + 0.6); }); }
function siAlien(c, k, x, y, col, fr, T, seed) { /* envahisseurs modernisés (vectoriels, brillants) ; x,y = coin haut-gauche de la case 72×50 */
  const cx = x + 36, cy = y + 24, dk = 'rgba(0,0,0,.35)', bob = Math.sin(T * 4 + seed) * 2;
  c.save(); c.translate(cx, cy + bob); c.shadowColor = col; c.shadowBlur = 16;
  const g = c.createRadialGradient(-6, -10, 2, 0, 0, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, dk); c.fillStyle = g;
  if (k === 'b') { /* méduse */ c.beginPath(); c.arc(0, -2, 20, Math.PI, 0); c.lineTo(20, 6); c.lineTo(-20, 6); c.closePath(); c.fill(); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const tx = -15 + i * 10; c.beginPath(); c.moveTo(tx, 6); c.quadraticCurveTo(tx + (fr ? 6 : -6), 14, tx + Math.sin(T * 6 + i) * 4, 22); c.stroke(); } }
  else if (k === 'a') { /* crabe */ c.beginPath(); c.ellipse(0, 2, 24, 16, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    for (const sx of [-1, 1]) { const o = fr ? 0.5 : 0.1; c.beginPath(); c.moveTo(sx * 20, -2); c.lineTo(sx * 31, -12); c.stroke(); c.beginPath(); c.arc(sx * 32, -16, 6, sx > 0 ? -1.6 - o : -1.6 + o, sx > 0 ? 1.2 + o : 4.4 - o, sx < 0); c.stroke();
      c.beginPath(); c.moveTo(sx * 10, 14); c.lineTo(sx * (fr ? 18 : 14), 24); c.stroke(); c.beginPath(); c.moveTo(0, -14); c.lineTo(sx * 8, -24); c.stroke(); } }
  else { /* poulpe */ c.beginPath(); c.ellipse(0, -2, 30, 17, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = col;
    for (let i = 0; i < 6; i++) { const lx = -25 + i * 10, ly = 13 + (i % 2 === fr ? 4 : 0); c.beginPath(); c.ellipse(lx, ly, 4, 7, 0, 0, TAU); c.fill(); } }
  /* yeux */
  for (const sx of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(sx * 8, -4, 6, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#120a24'; c.beginPath(); c.arc(sx * 8 + Math.sin(T + seed) * 1.5, -3, 3.2, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-8, -14, 7, 3, -0.4, 0, TAU); c.fill();
  if (typeof seaHat === 'function') { c.translate(0, k === 'b' ? -6 : 4); seaHat(c, '', 50, true); }
  c.restore();
}
function siShip(c, x, y, col, dk, T, fire) { /* canon : petit chasseur */
  c.save(); c.translate(x, y);
  const fl = 10 + Math.sin(T * 40) * 4; c.fillStyle = 'rgba(255,160,40,.85)'; c.beginPath(); c.moveTo(-10, 22); c.lineTo(0, 22 + fl + 8); c.lineTo(10, 22); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,240,180,.9)'; c.beginPath(); c.moveTo(-5, 22); c.lineTo(0, 22 + fl); c.lineTo(5, 22); c.closePath(); c.fill();
  c.shadowColor = col; c.shadowBlur = 18; const g = c.createLinearGradient(0, -34, 0, 24); g.addColorStop(0, '#fff'); g.addColorStop(0.4, col); g.addColorStop(1, dk); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, -36); c.lineTo(10, -12); c.lineTo(42, 10); c.lineTo(42, 20); c.lineTo(12, 16); c.lineTo(8, 24); c.lineTo(-8, 24); c.lineTo(-12, 16); c.lineTo(-42, 20); c.lineTo(-42, 10); c.lineTo(-10, -12); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#1b2a4a'; c.beginPath(); c.ellipse(0, -6, 6, 12, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,230,255,.8)'; c.beginPath(); c.ellipse(-2, -10, 2.5, 6, 0, 0, TAU); c.fill();
  if (fire) { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(0, -38, 5, 0, TAU); c.fill(); }
  c.restore();
}
const SI_ROW = [['b', 30, '#ff5ad8'], ['a', 20, '#5ad8ff'], ['a', 20, '#5ad8ff'], ['c', 10, '#7cff6b'], ['c', 10, '#7cff6b']];
defGame({
  id: 'invaders', name: 'Space Invaders', icon: '👾', cat: 'retro', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#1b1440', '#000000'],
  tag: 'Le classique de l’arcade, à plusieurs',
  how: 'Les envahisseurs descendent ! Pose le doigt n’importe où (dans ta colonne à plusieurs) : ton vaisseau tire tant que tu appuies, et il glisse exactement comme ton doigt glisse, sans sauter. Abrite-toi derrière les bunkers. Squid = 30, crabe = 20, poulpe = 10, soucoupe = mystère. 3 vies chacun. S’ils touchent le sol, c’est perdu. À plusieurs, chacun pilote son canon dans sa colonne de l’écran ; le meilleur score gagne.',
  init(st) { st.H = stretchH(16, 2.4); },
  round(st) {
    const H = st.H || 1000; st.cy = H - 250; st.wave = 0; st.boom = []; st.es = []; st.ufo = null; st.ufoT = rnd(12, 20); st.over2 = 0; st.ptr = {};
    st.players.forEach((p, i) => Object.assign(p, { cx: ((i + 0.5) * 1000) / st.players.length, tx: null, fire: 0, b: null, lives: 3, inv: 1.5, pts: 0, out: 0, _rt: 0 }));
    this.bunkers(st); this.wave(st);
  },
  bunkers(st) { st.bk = []; const shape = ['0011111100', '0111111110', '1111111111', '1111111111', '1110000111', '1100000011']; for (let k = 0; k < 4; k++) { const x0 = 125 + k * 230 - 40; shape.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') st.bk.push([x0 + i * 9, st.cy - 160 + j * 9, 1]); }); } },
  wave(st) { st.inv = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) st.inv.push({ r, c, a: 1 }); st.ox = 70; st.oy = 230 + Math.min(st.wave, 4) * 30; st.dir = 1; st.beat = 0; st.fr = 0; st.wave++; },
  ipos(st, v) { return [st.ox + v.c * 96, st.oy + v.r * 76]; },
  iw(v) { return SI_ROW[v.r][0] === 'b' ? 48 : SI_ROW[v.r][0] === 'a' ? 66 : 72; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.inv) return;
    const H = st.H || 1000, alive = st.inv.filter((v) => v.a);
    for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') { const s = kdSeat(st, ev), p = st.players[s]; if (!p) continue; const a = kdAct(ev); if (ev.ty === 'kd') { if (a === 'left') p.kx = -1; else if (a === 'right') p.kx = 1; else p.fire = 1; } else { p.kx = 0; p.fire = 0; } continue; }
      const key = ev.seat + ':' + ev.id;
      /* contrôle relatif : le canon suit le glissement du doigt (pas sa position), n'importe où dans ta colonne */
      if (ev.ty === 'd') { const s = colSeat(st, ev); if (s < 0) continue; st.ptr[key] = { s, x: ev.x }; st.players[s].fire = 1; st.players[s].tx = null; continue; }
      const q = st.ptr[key]; if (!q) continue; const p = st.players[q.s];
      if (ev.ty === 'u') { delete st.ptr[key]; p.fire = 0; } else { p.cx = clamp(p.cx + (ev.x - q.x) * 1.15, 40, 960); q.x = ev.x; }
    }
    // envahisseurs : marche au rythme du « battement », de plus en plus vite
    st.beat -= dt; if (st.beat <= 0 && alive.length) {
      st.beat = 0.04 + (0.62 * alive.length) / 45 / (1 + st.wave * 0.12); st.fr ^= 1; fx('tick');
      const xs = alive.map((v) => this.ipos(st, v)[0]); const minx = Math.min(...xs), maxx = Math.max(...xs) + 72;
      if ((st.dir > 0 && maxx + 16 > 990) || (st.dir < 0 && minx - 16 < 10)) { st.oy += 34; st.dir *= -1; } else st.ox += 16 * st.dir;
    }
    // tirs ennemis
    st._et = (st._et || 1) - dt; if (st._et <= 0 && alive.length) { st._et = rnd(0.35, 0.9) / (1 + st.wave * 0.15); const col = pick(alive).c, low = alive.filter((v) => v.c === col).sort((a, b) => b.r - a.r)[0], [x, y] = this.ipos(st, low); st.es.push({ x: x + 36, y: y + 50, z: Math.random() < 0.5 }); }
    for (const e of st.es) e.y += 560 * dt;
    // soucoupe mystère
    st.ufoT -= dt; if (st.ufoT <= 0 && !st.ufo) { const d = Math.random() < 0.5 ? 1 : -1; st.ufo = { x: d > 0 ? -120 : 1120, d }; st.ufoT = rnd(14, 24); fx('whistle'); }
    if (st.ufo) { st.ufo.x += st.ufo.d * 230 * dt; if (st.ufo.x < -160 || st.ufo.x > 1160) st.ufo = null; }
    // canons
    for (const p of st.players) {
      p.inv = Math.max(0, p.inv - dt); if (p.out) continue;
      if (p.bot) {
        p._rt -= dt; if (p._rt <= 0) { p._rt = [0, 0.7, 0.45, 0.25][p.bot]; const low = alive.length ? alive.reduce((a, v) => (this.ipos(st, v)[1] > this.ipos(st, a)[1] ? v : a), alive[0]) : null; const targ = st.ufo && p.bot === 3 ? st.ufo.x + 60 : low ? this.ipos(st, pick(alive.filter((v) => v.c === low.c || Math.random() < 0.3)))[0] + 36 : 500; p.tx = clamp(targ + rnd(-60, 60) * (4 - p.bot) * 0.5, 40, 960); }
        const danger = st.es.some((e) => Math.abs(e.x - p.cx) < 50 && e.y > st.cy - 260 && e.y < st.cy); if (danger && p.bot >= 2) p.tx = p.cx + (p.cx < 500 ? 120 : -120);
        p.fire = Math.abs((p.tx || p.cx) - p.cx) < 40 ? 1 : 0;
      }
      if (p.kx) p.cx = clamp(p.cx + p.kx * 520 * dt, 40, 960); else if (p.tx !== null && p.tx !== undefined) p.cx += clamp(p.tx - p.cx, -900 * dt, 900 * dt);
      p.cx = clamp(p.cx, 40, 960);
      if (p.fire && !p.b) { p.b = { x: p.cx, y: st.cy - 30 }; fx('tap'); }
      if (p.b) {
        p.b.y -= 1500 * dt; let hit = false;
        for (const v of alive) { const [x, y] = this.ipos(st, v), w = this.iw(v), x0 = x + (72 - w) / 2; if (p.b.x > x0 && p.b.x < x0 + w && p.b.y > y && p.b.y < y + 50) { v.a = 0; p.pts += SI_ROW[v.r][1]; st.boom.push({ x: x + 36, y: y + 24, t: 0, c: SI_ROW[v.r][2] }); fx('pop'); hit = true; break; } }
        if (!hit && st.ufo && p.b.y > 150 && p.b.y < 210 && p.b.x > st.ufo.x && p.b.x < st.ufo.x + 128) { const v = pick([50, 100, 150, 300]); p.pts += v; st.boom.push({ x: st.ufo.x + 64, y: 180, t: 0, c: '#ff5a5a', txt: v }); st.ufo = null; fx('big'); hit = true; }
        if (!hit) for (const b of st.bk) if (b[2] && Math.abs(b[0] + 4 - p.b.x) < 8 && Math.abs(b[1] + 4 - p.b.y) < 10) { b[2] = 0; for (const o of st.bk) if (o[2] && dist(o[0], o[1], b[0], b[1]) < 14 && Math.random() < 0.4) o[2] = 0; hit = true; break; }
        if (hit || p.b.y < 120) p.b = null;
      }
    }
    // tirs ennemis : bunkers et canons
    st.es = st.es.filter((e) => {
      if (e.y > H) return false;
      for (const b of st.bk) if (b[2] && Math.abs(b[0] + 4 - e.x) < 9 && Math.abs(b[1] + 4 - e.y) < 10) { b[2] = 0; for (const o of st.bk) if (o[2] && dist(o[0], o[1], b[0], b[1]) < 16 && Math.random() < 0.5) o[2] = 0; return false; }
      for (const p of st.players) if (!p.out && !p.inv && Math.abs(e.x - p.cx) < 42 && e.y > st.cy - 30 && e.y < st.cy + 20) { p.lives--; p.inv = 2; st.boom.push({ x: p.cx, y: st.cy, t: 0, c: SEATS[p.seat].c, big: 1 }); fx('boom'); if (p.lives <= 0) p.out = 1; return false; }
      return true;
    });
    for (const b of st.boom) b.t += dt; st.boom = st.boom.filter((b) => b.t < 0.5);
    if (!st.inv.some((v) => v.a)) { this.wave(st); st.es = []; fx('win'); }
    const low = Math.max(...st.inv.filter((v) => v.a).map((v) => this.ipos(st, v)[1] + 50), 0);
    for (const v of st.inv) if (v.a) { const [x, y] = this.ipos(st, v); for (const b of st.bk) if (b[2] && b[0] > x - 4 && b[0] < x + 76 && b[1] > y && b[1] < y + 50) b[2] = 0; }
    if (low >= st.cy - 30 || st.players.every((p) => p.out)) { fx('bad'); endByPts(st, 'pts', 'points'); }
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0;
    { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07051a'); g.addColorStop(0.6, '#140b38'); g.addColorStop(1, '#2a0f45'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H)); }
    for (const [x, y, r, col] of [[200, H * 0.28, 380, 'rgba(120,60,220,.20)'], [820, H * 0.5, 320, 'rgba(40,140,255,.14)'], [450, H * 0.7, 420, 'rgba(255,60,160,.10)']]) { const g = c.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1000, H); }
    for (let i = 0; i < 140; i++) { const sp = 6 + (i % 3) * 14, y = ((i * 613) % H + T * sp) % H, tw = 0.4 + 0.6 * Math.abs(Math.sin(T * 1.5 + i)); c.fillStyle = `rgba(255,255,255,${(0.15 + 0.5 * tw) * (0.4 + (i % 3) * 0.3)})`; c.fillRect((i * 397) % 1000, y, 1 + (i % 3), 1 + (i % 3)); }
    if (!st.inv) return;
    /* sol : planète + grille lumineuse */
    { const gy = st.cy + 44; const g = c.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#3a1260'); g.addColorStop(1, '#0a0418'); c.fillStyle = g; c.fillRect(0, gy, 1000, H - gy);
      c.strokeStyle = 'rgba(255,80,220,.35)'; c.lineWidth = 2; for (let k = 0; k < 9; k++) { const yy = gy + Math.pow(k / 8, 1.8) * (H - gy); c.beginPath(); c.moveTo(0, yy); c.lineTo(1000, yy); c.stroke(); } for (let k = -10; k <= 10; k++) { c.beginPath(); c.moveTo(500 + k * 50, gy); c.lineTo(500 + k * 160, H); c.stroke(); }
      c.shadowColor = '#ff50dc'; c.shadowBlur = 16; c.fillStyle = '#ff7ae6'; c.fillRect(0, gy - 2, 1000, 4); c.shadowBlur = 0; }
    for (const v of st.inv) { if (!v.a) continue; const [x, y] = this.ipos(st, v), [k, , col] = SI_ROW[v.r]; siAlien(c, k, x, y, col, st.fr, T, v.c * 1.7 + v.r); }
    if (st.ufo) { const x = st.ufo.x + 64, y = 182; c.save(); c.shadowColor = '#ff4a4a'; c.shadowBlur = 24; c.fillStyle = 'rgba(160,230,255,.85)'; c.beginPath(); c.ellipse(x, y - 12, 26, 20, 0, Math.PI, 0); c.fill(); const g = c.createLinearGradient(0, y - 10, 0, y + 14); g.addColorStop(0, '#ffb0b0'); g.addColorStop(1, '#a01020'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 64, 16, 0, 0, TAU); c.fill(); c.restore(); for (let k = 0; k < 6; k++) { c.fillStyle = (k + Math.floor(T * 8)) % 2 ? '#ffe14d' : '#fff'; c.beginPath(); c.arc(x - 45 + k * 18, y + 2, 4, 0, TAU); c.fill(); } }
    /* boucliers d'énergie */
    for (const b of st.bk) if (b[2]) { c.fillStyle = 'rgba(80,240,255,.55)'; c.fillRect(b[0], b[1], 8, 8); c.fillStyle = 'rgba(200,255,255,.5)'; c.fillRect(b[0], b[1], 8, 2); }
    c.save(); c.shadowColor = '#50f0ff'; c.shadowBlur = 14; c.strokeStyle = 'rgba(80,240,255,.25)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const x0 = 125 + k * 230 - 40; c.strokeRect(x0 - 4, st.cy - 164, 98, 62); } c.restore();
    /* tirs */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const p of st.players) if (p.b) { const col = SEATS[p.seat].c, g = c.createLinearGradient(0, p.b.y - 40, 0, p.b.y + 4); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(p.b.x - 4, p.b.y - 40, 8, 44); c.fillStyle = '#fff'; c.fillRect(p.b.x - 2, p.b.y - 16, 4, 18); }
    for (const e of st.es) { c.strokeStyle = 'rgba(255,200,60,.9)'; c.lineWidth = 5; c.beginPath(); for (let k = 0; k < 4; k++) { const yy = e.y - 30 + k * 10, xx = e.x + (e.z ? ((k + Math.floor(T * 14)) % 2 ? -5 : 5) : 0); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.fillStyle = 'rgba(255,240,180,.9)'; c.beginPath(); c.arc(e.x, e.y, 5, 0, TAU); c.fill(); }
    c.restore();
    for (const p of st.players) {
      if (p.out) continue; if (p.inv > 0 && Math.floor(p.inv * 10) % 2) continue;
      siShip(c, p.cx, st.cy - 4, SEATS[p.seat].c, SEATS[p.seat].d, T, p.b && p.b.y > st.cy - 120);
      emoji(c, p.bot ? '🤖' : p.emo, p.cx, st.cy + 92, 36, 0);
    }
    for (const b of st.boom) { const k = b.t / 0.5, R = (b.big ? 90 : 46) * (0.4 + k); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k; const g = c.createRadialGradient(b.x, b.y, 2, b.x, b.y, R); g.addColorStop(0, '#fff'); g.addColorStop(0.3, b.c); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, R, 0, TAU); c.fill();
      c.fillStyle = b.c; for (let i = 0; i < 10; i++) { const a = i * 0.63 + b.x, r = R * 1.1; c.fillRect(b.x + Math.cos(a) * r - 3, b.y + Math.sin(a) * r - 3, 6, 6); } c.restore(); if (b.txt) { c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillText(b.txt, b.x, b.y - 40); } }
    hudPills(c, st, (p) => p.pts + '  ' + '▲'.repeat(Math.max(0, p.lives)), 110, { dead: (p) => p.out });
    c.fillStyle = 'rgba(255,255,255,.55)'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VAGUE ' + st.wave, 500, 200);
    if (st.players.length > 1 && E.mode === 'local' && st.players.filter((p) => !p.bot).length > 1) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; for (let i = 1; i < st.players.length; i++) { c.beginPath(); c.moveTo((i * 1000) / st.players.length, st.cy - 60); c.lineTo((i * 1000) / st.players.length, H); c.stroke(); } }
  },
});

/* ---------- FRUIT NINJA ---------- */
const FN_FR = [['🍉', '#ff4d5e'], ['🍊', '#ffa53d'], ['🍎', '#e53935'], ['🍍', '#ffd84a'], ['🥝', '#8bd34a'], ['🍋', '#ffe14d'], ['🍑', '#ffb38a'], ['🥭', '#ffb32b'], ['🍐', '#c9e265'], ['🥥', '#f3efe6']];
defGame({
  id: 'tranche', name: 'Fruit Ninja', icon: '🍉', cat: 'reflexes', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#7a4a24', '#2b170a'],
  tag: 'Tranche les fruits, pas les bombes !',
  how: 'Des fruits sont lancés : glisse le doigt pour les trancher. Plusieurs fruits d’un seul geste = combo bonus. Ne touche pas les bombes 💣 (−10 points). 60 secondes, le meilleur score gagne. À plusieurs sur un même écran, chacun tranche dans sa colonne.',
  init(st) { st.H = stretchH(16, 2.4); },
  round(st) { st.fr = []; st.half = []; st.spl = []; st.tr = {}; st.left = 60; st.sp = 1; st.flash = 0; for (const p of st.players) { p.pts = 0; p._bt = rnd(0.8, 1.5); } },
  spawn(st) {
    const H = st.H || 1000, n = ri(1, st.left < 30 ? 4 : 3); for (let k = 0; k < n; k++) {
      const bomb = Math.random() < 0.13, x = rnd(160, 840), h = rnd(H * 0.45, H * 0.72), vy = -Math.sqrt(2 * 1500 * h), f = pick(FN_FR);
      st.fr.push({ x, y: H + 70, vx: (500 - x) * rnd(0.2, 0.5), vy, e: bomb ? '💣' : f[0], col: f[1], bomb, r: bomb ? 70 : 80, rot: 0, vr: rnd(-3, 3), id: Math.random() });
    }
    fx('swish');
  },
  cut(st, s, f, tr) {
    const p = st.players[s]; f.dead = 1;
    if (f.bomb) { p.pts = Math.max(0, p.pts - 10); st.flash = 0.35; fx('boom'); st.spl.push({ x: f.x, y: f.y, c: '#222', t: 0, b: 1 }); return; }
    p.pts++; if (tr) { tr.cnt = (tr.cnt || 0) + 1; if (tr.cnt >= 3) { p.pts++; tr.combo = tr.cnt; } }
    const a = Math.atan2(tr ? tr.dy || 1 : 1, tr ? tr.dx || 0 : 0);
    for (const sd of [-1, 1]) st.half.push({ x: f.x, y: f.y, vx: f.vx + Math.cos(a + Math.PI / 2) * sd * 220, vy: f.vy * 0.3 - 120, e: f.e, rot: f.rot, vr: sd * 5, sd, a, r: f.r, t: 0 });
    st.spl.push({ x: f.x, y: f.y, c: f.col, t: 0 }); fx('pop');
  },
  segHit(x1, y1, x2, y2, f) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, t = clamp(((f.x - x1) * dx + (f.y - y1) * dy) / L, 0, 1); return dist(x1 + dx * t, y1 + dy * t, f.x, f.y) < f.r; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.fr) return;
    const H = st.H || 1000; st.left -= dt; st.flash = Math.max(0, st.flash - dt);
    st.sp -= dt; if (st.sp <= 0) { st.sp = st.left < 20 ? rnd(0.5, 0.9) : rnd(0.8, 1.3); this.spawn(st); }
    for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const s = colSeat(st, ev); if (s < 0) continue; st.tr[key] = { s, pts: [[ev.x, ev.y, 0]], cnt: 0 }; continue; }
      const tr = st.tr[key]; if (!tr) continue;
      if (ev.ty === 'u') { tr.up = 1; continue; }
      const [lx, ly] = tr.pts[tr.pts.length - 1]; tr.dx = ev.x - lx; tr.dy = ev.y - ly; tr.pts.push([ev.x, ev.y, 0]); if (tr.pts.length > 14) tr.pts.shift();
      if (dist(lx, ly, ev.x, ev.y) > 6) for (const f of st.fr) if (!f.dead && this.segHit(lx, ly, ev.x, ev.y, f)) this.cut(st, tr.s, f, tr);
    }
    for (const k in st.tr) { const tr = st.tr[k]; for (const q of tr.pts) q[2] += dt; if (tr.up) tr.pts = tr.pts.filter((q) => q[2] < 0.15); if (tr.up && !tr.pts.length) delete st.tr[k]; }
    for (const p of st.players) { // robots ninjas
      if (!p.bot) continue; p._bt -= dt; if (p._bt > 0) continue; p._bt = rnd(...[[0, 0], [1.1, 1.8], [0.7, 1.2], [0.4, 0.75]][p.bot]);
      const ok = st.fr.filter((f) => !f.dead && f.vy > -500 && f.y < H - 150); if (!ok.length) continue;
      let f = pick(ok.filter((q) => !q.bomb)) || ok[0]; if (Math.random() < [0, 0.12, 0.06, 0.02][p.bot]) f = pick(ok);
      const a = rnd(0, TAU), L = 130, key = 'bot' + p.seat + Math.random(); st.tr[key] = { s: p.seat, up: 1, pts: [[f.x - Math.cos(a) * L, f.y - Math.sin(a) * L, 0], [f.x + Math.cos(a) * L, f.y + Math.sin(a) * L, 0]], dx: Math.cos(a), dy: Math.sin(a) };
      if (Math.random() > [0, 0.3, 0.15, 0.05][p.bot] || f.bomb) this.cut(st, p.seat, f, st.tr[key]);
    }
    for (const f of st.fr) { f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; if (f.y > H + 140 && f.vy > 0) f.dead = 1; }
    st.fr = st.fr.filter((f) => !f.dead);
    for (const h of st.half) { h.t += dt; h.vy += 1500 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; } st.half = st.half.filter((h) => h.y < H + 200);
    for (const s2 of st.spl) s2.t += dt; st.spl = st.spl.filter((s2) => s2.t < 2.5);
    if (st.left <= 0) { st.left = 0; endByPts(st, 'pts', 'fruits'); }
  },
  draw(c, st) {
    const H = st.H || 1000;
    // planche de bois
    for (let i = 0; i < 6; i++) { const g = c.createLinearGradient(i * 167, 0, (i + 1) * 167, 0); g.addColorStop(0, i % 2 ? '#6b4122' : '#7a4a26'); g.addColorStop(0.5, i % 2 ? '#7d4d29' : '#8a572d'); g.addColorStop(1, i % 2 ? '#5e381c' : '#6b4122'); c.fillStyle = g; c.fillRect(i * 167, 0, 168, Math.max(1000, H)); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(i * 167, 0, 3, H); }
    c.strokeStyle = 'rgba(40,20,5,.25)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = (i * 137) % 1000, y = (i * 311) % H; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 10, y + 80, x - 10, y + 160, x + 4, y + 240); c.stroke(); }
    { const v = c.createRadialGradient(500, H / 2, 200, 500, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, 1000, H); }
    if (!st.fr) return;
    for (const s2 of st.spl) { c.save(); c.globalAlpha = Math.max(0, 0.75 - s2.t * 0.3); c.fillStyle = s2.c; for (let k = 0; k < 7; k++) { const a = k * 0.9 + s2.x, r = (s2.b ? 60 : 34) + (k % 3) * 14; c.beginPath(); c.ellipse(s2.x + Math.cos(a) * r * 0.8, s2.y + Math.sin(a) * r * 0.8, r * 0.5, r * 0.35, a, 0, TAU); c.fill(); } c.beginPath(); c.arc(s2.x, s2.y, s2.b ? 70 : 44, 0, TAU); c.fill(); c.restore(); }
    for (const h of st.half) { c.save(); c.translate(h.x, h.y); c.rotate(h.rot); c.beginPath(); c.rect(h.sd < 0 ? -h.r * 1.2 : 0, -h.r * 1.2, h.r * 1.2, h.r * 2.4); c.clip(); emoji(c, seaE(h.e), 0, 0, h.r * 1.9, 0); c.restore(); }
    for (const f of st.fr) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(f.x + 18, f.y + 30, f.r * 0.7, f.r * 0.3, 0, 0, TAU); c.fill(); emoji(c, seaE(f.e), f.x, f.y, f.r * 1.9, f.rot); if (f.bomb) { c.fillStyle = `rgba(255,${120 + 100 * Math.abs(Math.sin((st.time || 0) * 20))},40,.9)`; c.beginPath(); c.arc(f.x + f.r * 0.45, f.y - f.r * 0.75, 9, 0, TAU); c.fill(); } }
    for (const k in st.tr) { // lames
      const tr = st.tr[k], P = tr.pts; if (P.length < 2) continue; const col = SEATS[st.players[tr.s].seat].c;
      for (let i = 1; i < P.length; i++) { const w = (i / P.length) * 22; c.strokeStyle = col; c.lineWidth = w + 8; c.lineCap = 'round'; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = w; c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke(); }
      if (tr.combo) { c.fillStyle = '#ffe14d'; c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#000a'; const [x, y] = P[P.length - 1]; c.strokeText('Combo ×' + tr.combo + ' !', x, y - 60); c.fillText('Combo ×' + tr.combo + ' !', x, y - 60); }
    }
    if (st.flash) { c.fillStyle = `rgba(255,255,255,${st.flash * 2})`; c.fillRect(0, 0, 1000, H); }
    hudPills(c, st, (p) => p.pts + ' 🍉', 110); bigTimer(c, st, 190, st.left, 60);
  },
});

/* ---------- AGAR.IO ---------- */
const AG_FOOD = ['#ff5a5f', '#ffb32b', '#ffe14d', '#3fe07f', '#2bb3ff', '#a66bff', '#ff6bd5'];
defGame({
  id: 'agar', name: 'Agar.io', icon: '🦠', cat: 'modernes', min: 1, max: 4, target: 1, input: 'stick',
  grad: ['#e9f3ff', '#7fb2e5'],
  tag: 'Mange ou sois mangé',
  how: 'Dirige ta cellule avec le stick. Mange les petites billes de couleur pour grossir, puis les cellules plus petites que toi (joueurs ou blobs). Fuis les plus grosses ! Plus tu es gros, plus tu es lent. Les virus verts 🦠 font éclater les grosses cellules. 90 secondes : la plus grosse cellule gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    const H = st.H || 1000; st.left = 90; st.food = []; for (let i = 0; i < 160; i++) st.food.push(this.fpos(st)); st.vir = []; for (let i = 0; i < 4; i++) st.vir.push(this.fpos(st));
    st.npc = []; for (let i = 0; i < 5; i++) st.npc.push(this.blob(st, rnd(12, 60)));
    st.players.forEach((p, i) => { const [x, y] = anchorH(st, p.seat, 0.22); Object.assign(p, { x, y: clamp(y, 80, H - 80), m: 30, best: 30, dead: 0, rt: 0 }); });
  },
  fpos(st) { const H = st.H || 1000; return { x: rnd(30, 970), y: rnd(30, H - 30), c: ri(0, AG_FOOD.length - 1) }; },
  blob(st, m) { const H = st.H || 1000; return { x: rnd(80, 920), y: rnd(80, H - 80), m, a: rnd(0, TAU), hue: ri(0, 360) }; },
  rad(m) { return 6 * Math.sqrt(m); },
  update(st, dt, pr, held, taps, sticks) {
    if (st.phase !== 'play' || !st.food) return;
    const H = st.H || 1000; st.left -= dt;
    const cells = [...st.players.filter((p) => !p.dead).map((p) => ({ o: p, pl: 1 })), ...st.npc.map((o) => ({ o, pl: 0 }))];
    const move = (o, ax, ay, k) => { const sp = 260 * Math.pow(30 / Math.max(30, o.m), 0.4) * k; o.x = clamp(o.x + ax * sp * dt, this.rad(o.m) * 0.5, 1000 - this.rad(o.m) * 0.5); o.y = clamp(o.y + ay * sp * dt, this.rad(o.m) * 0.5, H - this.rad(o.m) * 0.5); };
    const steer = (o, lvl) => { // IA : chasse la bouffe et les petits, fuit les gros
      const r = this.rad(o.m); let tx = null, ty = null, bd = 1e9, fx2 = 0, fy2 = 0;
      for (const q of cells) { const b = q.o; if (b === o) continue; const d = dist(o.x, o.y, b.x, b.y); if (b.m > o.m * 1.2 && d < 260 + this.rad(b.m)) { fx2 += (o.x - b.x) / d; fy2 += (o.y - b.y) / d; } else if (o.m > b.m * 1.25 && d < 320 && d < bd) { bd = d * 0.6; tx = b.x; ty = b.y; } }
      for (const f of st.food) { const d = dist(o.x, o.y, f.x, f.y); if (d < bd) { bd = d; tx = f.x; ty = f.y; } }
      let ax = 0, ay = 0; if (tx !== null) { const d = dist(o.x, o.y, tx, ty) || 1; ax = (tx - o.x) / d; ay = (ty - o.y) / d; }
      if (fx2 || fy2) { const L = Math.hypot(fx2, fy2); ax = ax * 0.3 + (fx2 / L) * (lvl >= 2 ? 1.2 : 0.7); ay = ay * 0.3 + (fy2 / L) * (lvl >= 2 ? 1.2 : 0.7); }
      for (const v of st.vir) { const d = dist(o.x, o.y, v.x, v.y); if (o.m > 150 && d < r + 90) { ax += (o.x - v.x) / d; ay += (o.y - v.y) / d; } }
      const L = Math.hypot(ax, ay) || 1; return [ax / L, ay / L];
    };
    for (const p of st.players) {
      if (p.dead) { p.rt -= dt; if (p.rt <= 0) { p.dead = 0; p.m = 30; const f = this.fpos(st); p.x = f.x; p.y = f.y; } continue; }
      if (p.bot) { const [ax, ay] = steer(p, p.bot); move(p, ax, ay, [0, 0.8, 0.92, 1][p.bot]); }
      else { const s0 = sticks[p.seat]; if (s0 && s0.m > 0.15) move(p, s0.x / Math.max(1, s0.m) * Math.min(1, s0.m), s0.y / Math.max(1, s0.m) * Math.min(1, s0.m), 1); }
      if (p.m > 120) p.m -= p.m * 0.004 * dt; p.best = Math.max(p.best, Math.round(p.m));
    }
    for (const b of st.npc) { b.a += rnd(-1, 1) * dt; const [ax, ay] = Math.random() < 0.5 ? steer(b, 1) : [Math.cos(b.a), Math.sin(b.a)]; move(b, ax, ay, 0.7); }
    // manger
    const all = [...st.players.filter((p) => !p.dead), ...st.npc];
    for (const o of all) { const r = this.rad(o.m); st.food = st.food.filter((f) => { if (dist(o.x, o.y, f.x, f.y) < r) { o.m += 1; return false; } return true; }); }
    while (st.food.length < 160) st.food.push(this.fpos(st));
    for (const a of all) for (const b of all) {
      if (a === b || a.gone || b.gone || a.dead || b.dead) continue; const ra = this.rad(a.m), rb = this.rad(b.m);
      if (a.m > b.m * 1.2 && dist(a.x, a.y, b.x, b.y) < ra - rb * 0.4) { a.m += b.m * 0.85; fx('pop'); if (b.seat !== undefined) { b.dead = 1; b.rt = 2; } else b.gone = 1; }
    }
    st.npc = st.npc.filter((b) => !b.gone); while (st.npc.length < 5) st.npc.push(this.blob(st, rnd(12, 35)));
    for (const o of all) for (const v of st.vir) if (!o.dead && o.m > 150 && dist(o.x, o.y, v.x, v.y) < this.rad(o.m) * 0.8) { const lost = o.m * 0.4; o.m -= lost; for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; st.food.push({ x: clamp(o.x + Math.cos(a) * 140, 30, 970), y: clamp(o.y + Math.sin(a) * 140, 30, H - 30), c: ri(0, AG_FOOD.length - 1) }); } Object.assign(v, this.fpos(st)); fx('boom'); }
    if (st.left <= 0) { st.left = 0; for (const p of st.players) p.fin = p.dead ? 0 : Math.round(p.m); endByPts(st, 'fin', 'de masse'); }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#f4f8fc'; c.fillRect(0, 0, 1000, Math.max(1000, H));
    c.strokeStyle = 'rgba(120,150,190,.25)'; c.lineWidth = 2; for (let x = 0; x <= 1000; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(1000, y); c.stroke(); }
    if (!st.food) return;
    for (const f of st.food) { c.fillStyle = AG_FOOD[f.c]; c.beginPath(); c.arc(f.x, f.y, 8, 0, TAU); c.fill(); }
    const cell = (x, y, m, col, dark, label, e) => {
      const r = this.rad(m); c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.arc(x + 4, y + 7, r, 0, TAU); c.fill();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.15, col); g.addColorStop(1, dark); c.fillStyle = g; c.beginPath();
      for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, w = 1 + Math.sin(a * 6 + (st.time || 0) * 3 + x * 0.01) * 0.015; k ? c.lineTo(x + Math.cos(a) * r * w, y + Math.sin(a) * r * w) : c.moveTo(x + r * w, y); } c.fill();
      c.strokeStyle = dark; c.lineWidth = Math.max(4, r * 0.08); c.stroke();
      if (e) emoji(c, e, x, y - r * 0.12, Math.max(24, r * 0.75), 0);
      c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; c.font = `900 ${clamp(r * 0.3, 18, 40)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(label, x, y + r * 0.45); c.fillText(label, x, y + r * 0.45);
    };
    const list = [...st.npc.map((b) => ({ x: b.x, y: b.y, m: b.m, col: `hsl(${b.hue},70%,62%)`, dark: `hsl(${b.hue},60%,38%)`, label: Math.round(b.m) + '', e: null })), ...st.players.filter((p) => !p.dead).map((p) => ({ x: p.x, y: p.y, m: p.m, col: SEATS[p.seat].c, dark: SEATS[p.seat].d, label: Math.round(p.m) + '', e: p.bot ? '🤖' : p.emo }))].sort((a, b) => a.m - b.m);
    for (const o of list) cell(o.x, o.y, o.m, o.col, o.dark, o.label, o.e);
    for (const v of st.vir) { c.fillStyle = '#3fd46b'; c.strokeStyle = '#1e8c3f'; c.lineWidth = 6; c.beginPath(); for (let k = 0; k <= 48; k++) { const a = (k / 48) * TAU + (st.time || 0) * 0.3, r = k % 2 ? 46 : 56; k ? c.lineTo(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r) : c.moveTo(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(v.x - 12, v.y - 14, 14, 0, TAU); c.fill(); }
    hudPills(c, st, (p) => (p.dead ? '…' : Math.round(p.m)) + ' ⚖️', 110 + ((st.H || 1000) > 1200 ? 0 : 0), { dead: (p) => p.dead }); bigTimer(c, st, 190, st.left, 90);
  },
});

/* ---------- STACK ---------- */
defGame({
  id: 'stack', name: 'Stack', icon: '🏗️', cat: 'reflexes', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#ffb199', '#6a5acd'],
  tag: 'Empile au millimètre',
  how: 'Un bloc glisse au sommet de ta tour : touche l’écran pour le lâcher. Ce qui dépasse est coupé, ton bloc rétrécit. Pile au bon endroit = parfait (et après 4 parfaits, ton bloc regrandit). Si tu rates complètement, c’est fini. La plus haute tour gagne. À plusieurs, chacun a sa colonne et touche dans sa colonne.',
  init(st) { st.H = stretchH(16, 2.4); },
  round(st) { st.fall = []; const n = st.players.length, CW = 1000 / n; st.players.forEach((p) => { const w = CW * 0.62; Object.assign(p, { tw: [{ x: (CW - w) / 2, w }], cur: { x: -w * 0.3, w, d: 1 }, out: 0, combo: 0, cam: 0, perf: 0, _bt: 0 }); }); },
  drop(st, p) {
    const n = st.players.length, CW = 1000 / n, prev = p.tw[p.tw.length - 1], cu = p.cur, a = Math.max(cu.x, prev.x), b = Math.min(cu.x + cu.w, prev.x + prev.w);
    if (b - a <= 2) { st.fall.push({ s: p.seat, x: cu.x, w: cu.w, y: p.tw.length, vy: 0, rot: 0, hv: p.tw.length }); p.out = 1; fx('fall'); return; }
    let nx = a, nw = b - a;
    if (Math.abs(cu.x - prev.x) < 7) { nx = prev.x; nw = prev.w; p.combo++; p.perf = 0.5; fx('good'); if (p.combo >= 4) nw = Math.min(CW * 0.62, nw + 14); if (p.combo >= 4) nx = Math.max(0, nx - 7); }
    else { p.combo = 0; fx('knock'); const off = cu.x < prev.x ? [cu.x, prev.x - cu.x] : [prev.x + prev.w, cu.x + cu.w - prev.x - prev.w]; st.fall.push({ s: p.seat, x: off[0], w: off[1], y: p.tw.length, vy: 0, rot: 0, hv: p.tw.length }); }
    p.tw.push({ x: nx, w: nw }); const d = Math.random() < 0.5 ? 1 : -1; p.cur = { x: d > 0 ? -nw * 0.3 : CW - nw * 0.7, w: nw, d };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.fall) return;
    const n = st.players.length, CW = 1000 / n;
    for (const ev of raw || []) { if (ev.ty !== 'd' && ev.ty !== 'kd') continue; const s = ev.ty === 'kd' ? kdSeat(st, ev) : colSeat(st, ev), p = st.players[s]; if (p && !p.out && !p.bot) this.drop(st, p); }
    for (const p of st.players) {
      p.perf = Math.max(0, p.perf - dt); p.cam += (p.tw.length - p.cam) * Math.min(1, dt * 5); if (p.out) continue;
      const sp = 300 + p.tw.length * 9, cu = p.cur; cu.x += cu.d * sp * dt; if (cu.x > CW - cu.w * 0.7) { cu.x = CW - cu.w * 0.7; cu.d = -1; } if (cu.x < -cu.w * 0.3) { cu.x = -cu.w * 0.3; cu.d = 1; }
      if (p.bot) { const prev = p.tw[p.tw.length - 1], err = [0, 26, 13, 5][p.bot] * (1 + p.tw.length * 0.03); if (Math.abs(cu.x - prev.x) < err && Math.random() < dt * 14) this.drop(st, p); }
    }
    for (const f of st.fall) { f.vy += 1400 * dt; f.y -= (f.vy * dt) / 50; f.rot += dt * 2; } st.fall = st.fall.filter((f) => f.y > -40);
    if (st.players.every((p) => p.out)) { for (const p of st.players) p.h = p.tw.length - 1; endByPts(st, 'h', 'étages'); }
  },
  blk(c, x, y, w, hue, k) { const D = 22, BH = 50; c.fillStyle = `hsl(${hue},62%,${48 * k}%)`; c.fillRect(x, y, w, BH); c.fillStyle = `hsl(${hue},68%,${66 * k}%)`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + D, y - D); c.lineTo(x + w + D, y - D); c.lineTo(x + w, y); c.fill(); c.fillStyle = `hsl(${hue},55%,${36 * k}%)`; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + D, y - D); c.lineTo(x + w + D, y - D + BH); c.lineTo(x + w, y + BH); c.fill(); },
  draw(c, st) {
    const H = st.H || 1000, n = st.players.length, CW = 1000 / n;
    if (!st.fall) { bgGrad(c, '#ffb199', '#6a5acd'); return; }
    st.players.forEach((p, i) => {
      const x0 = i * CW, top = p.tw.length, hue0 = (p.seat * 80 + 200) % 360, hue = (hue0 + top * 7) % 360, base = H * 0.62 + (p.cam - 1) * 50 - Math.max(0, p.cam - 1) * 50; void base;
      c.save(); c.beginPath(); c.rect(x0, 0, CW, H); c.clip();
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `hsl(${(hue + 40) % 360},55%,78%)`); g.addColorStop(1, `hsl(${(hue + 180) % 360},40%,42%)`); c.fillStyle = g; c.fillRect(x0, 0, CW, H);
      const yOf = (k) => H * 0.55 - (k - p.cam) * 50;
      for (let k = Math.max(0, Math.floor(p.cam) - 30); k < p.tw.length; k++) { const b = p.tw[k], y = yOf(k); if (y > H + 60) continue; this.blk(c, x0 + b.x, y, b.w, (hue0 + k * 7) % 360, 1); }
      if (p.tw.length && yOf(0) < H) { c.fillStyle = `hsl(${hue0},30%,30%)`; c.fillRect(x0 + p.tw[0].x, yOf(0) + 50, p.tw[0].w, H); }
      for (const f of st.fall) if (f.s === p.seat) { c.save(); c.translate(x0 + f.x + f.w / 2, yOf(f.y) + 25); c.rotate(f.rot * (f.x > CW / 2 ? 1 : -1) * 0.5); this.blk(c, -f.w / 2, -25, f.w, (hue0 + f.hv * 7) % 360, 0.9); c.restore(); }
      if (!p.out) { this.blk(c, x0 + p.cur.x, yOf(p.tw.length), p.cur.w, hue, 1.05); if (p.perf) { c.strokeStyle = `rgba(255,255,255,${p.perf * 2})`; c.lineWidth = 6; c.strokeRect(x0 + p.tw[p.tw.length - 1].x - 10, yOf(p.tw.length - 1) - 10, p.tw[p.tw.length - 1].w + 20, 70); } }
      c.fillStyle = '#fff'; c.font = `900 ${Math.min(120, CW * 0.4)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.9; c.fillText(String(p.tw.length - 1), x0 + CW / 2, 260); c.globalAlpha = 1;
      if (p.combo >= 2 && !p.out) { c.font = `900 30px ${FONT}`; c.fillText('Parfait ×' + p.combo, x0 + CW / 2, 340); }
      if (p.out) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, 0, CW, H); c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText('Terminé', x0 + CW / 2, H / 2); }
      c.restore(); if (i) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 - 2, 0, 4, H); }
    });
    hudPills(c, st, (p) => (p.tw.length - 1) + ' étages', 110, { dead: (p) => p.out });
  },
});

/* ---------- CROSSY ROAD ---------- */
const CR_CS = 110, CR_N = 9;
defGame({
  id: 'crossy', name: 'Crossy Road', icon: '🐔', cat: 'reflexes', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#7ed957', '#2e7d32'],
  tag: 'Traverse sans te faire écraser',
  how: 'Touche l’écran pour avancer d’une case. Glisse à gauche ou à droite pour te décaler, vers le bas pour reculer. Évite les voitures et les trains, saute sur les rondins pour traverser les rivières (l’eau, c’est la fin). Ne traîne pas : si l’écran te rattrape, l’aigle t’emporte ! Le dernier survivant gagne (seul : va le plus loin possible). À plusieurs sur un écran, chacun joue dans sa colonne de l’écran.',
  init(st) { st.H = stretchH(16, 2.4); },
  round(st) {
    st.rows = []; st.cam = -1; st.t = 0; st.ptr = {}; for (let r = 0; r < 30; r++) this.gen(st, r);
    const n = st.players.length; st.players.forEach((p, i) => Object.assign(p, { r: 0, c: Math.round(((i + 1) * CR_N) / (n + 1)) - 1 + 0.0, hop: 0, dead: 0, best: 0, why: '', _bt: rnd(0.4, 0.8), fr: 0 }));
  },
  gen(st, r) {
    if (st.rows[r]) return; let t = 'grass'; const prev = st.rows[r - 1];
    if (r > 3) { const v = Math.random(); t = v < 0.38 ? 'road' : v < 0.6 ? 'river' : v < 0.68 ? 'rail' : 'grass'; if (prev && prev.t === 'river' && t === 'river' && Math.random() < 0.5) t = 'grass'; }
    const R = { t, o: [] };
    if (t === 'grass') { R.tree = []; if (r > 0) for (let c = 0; c < CR_N; c++) if (Math.random() < 0.18) R.tree.push(c); R.tree = R.tree.slice(0, 4); }
    if (t === 'road') { R.v = (Math.random() < 0.5 ? -1 : 1) * rnd(130, 260 + Math.min(200, r * 3)); const L = ri(1, 2); for (let x = rnd(0, 300); x < 1300; x += rnd(330, 560)) R.o.push({ x, L, col: pick(['#e53935', '#1e88e5', '#fdd835', '#8e24aa', '#ff7043', '#43a047']) }); }
    if (t === 'river') { R.v = (Math.random() < 0.5 ? -1 : 1) * rnd(70, 150); for (let x = rnd(-100, 100); x < 1400; x += rnd(330, 470)) R.o.push({ x, L: ri(2, 3) }); }
    if (t === 'rail') { R.tt = rnd(2, 6); R.train = null; }
    st.rows[r] = R;
  },
  safeAt(st, r, x, tAhead) { const R = st.rows[r]; if (!R) return true; if (R.t === 'road') return !R.o.some((o) => { const ox = o.x + R.v * tAhead; return x > ox - 30 && x < ox + o.L * CR_CS + 30; }); if (R.t === 'river') return R.o.some((o) => { const ox = o.x + R.v * tAhead; return x > ox + 20 && x < ox + o.L * CR_CS - 20; }); if (R.t === 'rail') return !(R.train || R.tt < 1.2); return !(R.tree || []).includes(Math.round(x / CR_CS - 0.5)); },
  move(st, p, dr, dc) {
    if (p.dead || p.hop > 0) return; const nr = Math.max(0, p.r + dr), nc = Math.round(p.c) + dc; if (nc < 0 || nc >= CR_N) return;
    this.gen(st, nr); const R = st.rows[nr]; if (R.t === 'grass' && R.tree.includes(nc) && !(R.t === 'river')) { fx('tap'); return; }
    p.r = nr; p.c = R.t === 'river' ? p.c + dc : nc; if (st.rows[nr].t !== 'river') p.c = nc; p.hop = 0.14; p.fr = dc; p.best = Math.max(p.best, p.r); fx('tick');
    for (let k = nr; k < nr + 25; k++) this.gen(st, k);
  },
  kill(st, p, why) { if (p.dead) return; p.dead = 1; p.why = why; fx(why === '💦' ? 'splash' : 'boom'); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.rows) return;
    st.t += dt; const H = st.H || 1000;
    for (const ev of raw || []) {
      if (ev.ty === 'kd') { const s = kdSeat(st, ev), p = st.players[s]; if (!p) continue; const a = kdAct(ev); this.move(st, p, a === 'left' || a === 'right' ? 0 : 1, a === 'left' ? -1 : a === 'right' ? 1 : 0); continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const s = colSeat(st, ev); if (s >= 0) st.ptr[key] = { s, x: ev.x, y: ev.y }; continue; }
      if (ev.ty === 'u' && st.ptr[key]) { const q = st.ptr[key], p = st.players[q.s], dx = ev.x - q.x, dy = ev.y - q.y; delete st.ptr[key]; if (!p) continue; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) this.move(st, p, 0, dx > 0 ? 1 : -1); else if (dy > 70) this.move(st, p, -1, 0); else this.move(st, p, 1, 0); }
    }
    // monde
    for (let r = Math.max(0, Math.floor(st.cam) - 2); r < st.cam + 22; r++) {
      this.gen(st, r); const R = st.rows[r];
      if (R.t === 'road' || R.t === 'river') for (const o of R.o) { o.x += R.v * dt; const span = 1300 + o.L * CR_CS; if (R.v > 0 && o.x > 1100) o.x -= span; if (R.v < 0 && o.x < -o.L * CR_CS - 100) o.x += span; }
      if (R.t === 'rail') { if (R.train) { R.train.x += R.train.v * dt; if (R.train.x > 2600 || R.train.x < -2600) { R.train = null; R.tt = rnd(3, 7); } } else { R.tt -= dt; if (R.tt <= 0) { const d = Math.random() < 0.5 ? 1 : -1; R.train = { x: d > 0 ? -1700 : 1100, v: d * 2600 }; fx('whistle'); } } }
    }
    const alive = st.players.filter((p) => !p.dead), lead = alive.length ? Math.max(...alive.map((p) => p.r)) : st.cam;
    st.cam = Math.max(st.cam + (st.t > 3 ? (0.3 + Math.min(0.3, st.t / 300)) * dt : 0), st.cam + (lead - 5 - st.cam) * Math.min(1, dt * 3)); // l'écran avance tout seul : l'aigle guette les traînards
    for (const p of st.players) {
      p.hop = Math.max(0, p.hop - dt); if (p.dead) continue; const R = st.rows[p.r], x = (p.c + 0.5) * CR_CS + 5;
      if (p.bot) { p._bt -= dt; if (p._bt <= 0) { p._bt = rnd(...[[0, 0], [0.5, 0.9], [0.35, 0.6], [0.22, 0.4]][p.bot]); // robot : avance si c'est sûr, contourne les arbres, esquive
        const cx = Math.round(p.c), X = (k) => (k + 0.5) * CR_CS + 5, nxt = st.rows[p.r + 1];
        if (nxt && nxt.t === 'grass' && nxt.tree.includes(cx)) { const dc = [-1, 1, -2, 2].find((d) => cx + d >= 0 && cx + d < CR_N && !nxt.tree.includes(cx + d) && !(R.tree || []).includes(cx + Math.sign(d))); if (dc && this.safeAt(st, p.r, X(cx + Math.sign(dc)), 0.2)) this.move(st, p, 0, Math.sign(dc)); }
        else { const ok = (r, xx, ts) => ts.every((t) => this.safeAt(st, r, xx, t)), horizon = [0.05, 0.2, 0.4, 0.6].slice(0, p.bot + 1);
          if (ok(p.r + 1, X(cx), horizon)) this.move(st, p, 1, 0);
          else if (!ok(p.r, x, [0.1, 0.3, 0.5])) { if (ok(p.r + 1, X(cx), [0.05, 0.2])) this.move(st, p, 1, 0); else if (p.r > 0 && ok(p.r - 1, X(cx), [0.05, 0.2])) this.move(st, p, -1, 0); else { const dc = ok(p.r, x - CR_CS, [0.1, 0.3]) ? -1 : 1; this.move(st, p, 0, dc); } } } } }
      if (p.hop > 0.05) continue;
      if (R.t === 'road' && R.o.some((o) => x > o.x + 10 && x < o.x + o.L * CR_CS - 10)) this.kill(st, p, '🚗');
      else if (R.t === 'river') { const lg = R.o.find((o) => x > o.x - 10 && x < o.x + o.L * CR_CS + 10); if (!lg) this.kill(st, p, '💦'); else { p.c += (R.v * dt) / CR_CS; if (p.c < -0.6 || p.c > CR_N - 0.4) this.kill(st, p, '💦'); } }
      else if (R.t === 'rail' && R.train && x > R.train.x && x < R.train.x + 1600) this.kill(st, p, '🚆');
      if (p.r < st.cam - 1.2) this.kill(st, p, '🦅');
    }
    const al = st.players.filter((p) => !p.dead);
    if ((st.players.length > 1 && al.length <= 1 && st.players.some((p) => p.dead)) || !al.length) { if (st.players.length > 1 && al.length === 1) { al[0].best += 1000; win(st, [al[0].seat], pname(st, al[0].seat) + ' a survécu !', 3); } else { const best = Math.max(...st.players.map((p) => p.best)), ws = st.players.filter((p) => p.best === best).map((p) => p.seat); win(st, ws, (ws.length === 1 ? pname(st, ws[0]) : 'Égalité') + ' : ' + best + ' cases', 3); } }
  },
  draw(c, st) {
    const H = st.H || 1000, T = st.time || 0;
    if (!st.rows) { bgGrad(c, '#7ed957', '#2e7d32'); return; }
    const Y = (r) => H * 0.78 - (r - st.cam) * CR_CS;
    for (let r = Math.floor(st.cam) - 8; r < st.cam + 20; r++) {
      const R = r < 0 ? { t: 'grass', tree: [] } : st.rows[r]; if (!R) continue; const y = Y(r) - CR_CS / 2; if (y > H + CR_CS || y < -CR_CS * 2) continue;
      if (R.t === 'grass') { c.fillStyle = r % 2 ? '#8fd85a' : '#82cf4f'; c.fillRect(0, y, 1000, CR_CS + 1); c.fillStyle = 'rgba(40,110,30,.25)'; for (let k = 0; k < 14; k++) c.fillRect(((k * 137 + r * 61) % 990), y + ((k * 53) % 90) + 8, 6, 12); for (const tc of R.tree) { const x = tc * CR_CS + 5 + CR_CS / 2; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 8, y + CR_CS * 0.8, 40, 12, 0, 0, TAU); c.fill(); emoji(c, r % 3 ? '🌳' : '🌲', x, y + CR_CS * 0.45, 96, 0); } }
      else if (R.t === 'road') { c.fillStyle = '#4b4f5c'; c.fillRect(0, y, 1000, CR_CS + 1); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, y, 1000, 6); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.setLineDash([40, 40]); c.beginPath(); c.moveTo(0, y + CR_CS / 2); c.lineTo(1000, y + CR_CS / 2); c.stroke(); c.setLineDash([]);
        for (const o of R.o) { c.save(); c.translate(o.x + (o.L * CR_CS) / 2, y + CR_CS / 2); if (R.v < 0) c.rotate(Math.PI); if (o.L === 2) { c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -o.L * CR_CS * 0.46 + 6, -36, o.L * CR_CS * 0.92, 80, 14); c.fill(); const g = c.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, '#f5f5f5'); g.addColorStop(1, '#b8bcc6'); c.fillStyle = g; rr(c, -o.L * CR_CS * 0.46, -40, o.L * CR_CS * 0.92, 80, 14); c.fill(); c.fillStyle = o.col; rr(c, o.L * CR_CS * 0.2, -38, o.L * CR_CS * 0.24, 76, 10); c.fill(); c.fillStyle = 'rgba(20,30,45,.8)'; rr(c, o.L * CR_CS * 0.32, -30, 18, 60, 5); c.fill(); } else carSprite(c, 96, 62, o.col, 'rgba(0,0,0,.6)'); c.restore(); } }
      else if (R.t === 'river') { const g = c.createLinearGradient(0, y, 0, y + CR_CS); g.addColorStop(0, '#2aa7e0'); g.addColorStop(1, '#1a7fc0'); c.fillStyle = g; c.fillRect(0, y, 1000, CR_CS + 1); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let k = 0; k < 8; k++) { const xx = ((k * 151 + T * R.v * 0.6) % 1100 + 1100) % 1100 - 50; c.beginPath(); c.moveTo(xx, y + 30 + (k % 3) * 25); c.quadraticCurveTo(xx + 20, y + 22 + (k % 3) * 25, xx + 40, y + 30 + (k % 3) * 25); c.stroke(); }
        for (const o of R.o) { const L = o.L * CR_CS; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, o.x + 6, y + 22, L, 76, 34); c.fill(); const g2 = c.createLinearGradient(0, y + 16, 0, y + 92); g2.addColorStop(0, '#a0703f'); g2.addColorStop(1, '#6b4422'); c.fillStyle = g2; rr(c, o.x, y + 16, L, 76, 34); c.fill(); c.strokeStyle = 'rgba(60,30,10,.4)'; c.lineWidth = 3; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(o.x + 30, y + 16 + k * 19); c.lineTo(o.x + L - 30, y + 16 + k * 19); c.stroke(); } c.fillStyle = '#d9a86c'; c.beginPath(); c.ellipse(o.x + L - 14, y + 54, 14, 34, 0, 0, TAU); c.fill(); } }
      else if (R.t === 'rail') { c.fillStyle = '#8a8070'; c.fillRect(0, y, 1000, CR_CS + 1); c.fillStyle = '#5a4030'; for (let x = 0; x < 1000; x += 46) c.fillRect(x, y + 14, 22, CR_CS - 28); c.fillStyle = '#c9ccd2'; c.fillRect(0, y + 30, 1000, 8); c.fillRect(0, y + CR_CS - 38, 1000, 8);
        const warn = R.train || R.tt < 1.3; c.fillStyle = '#333'; c.fillRect(950, y - 10, 10, 40); c.fillStyle = warn && Math.floor(T * 8) % 2 ? '#ff2d2d' : '#5a1a1a'; c.beginPath(); c.arc(955, y - 14, 14, 0, TAU); c.fill();
        if (R.train) { for (let k = 0; k < 6; k++) { const x = R.train.x + k * 270; c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 6, y + 14, 260, 92, 12); c.fill(); const g = c.createLinearGradient(0, y + 8, 0, y + 100); g.addColorStop(0, k ? '#d84040' : '#ffcd38'); g.addColorStop(1, k ? '#8e1e1e' : '#c58a00'); c.fillStyle = g; rr(c, x, y + 8, 260, 92, 12); c.fill(); c.fillStyle = 'rgba(200,230,255,.85)'; for (let w = 0; w < 4; w++) c.fillRect(x + 22 + w * 58, y + 24, 38, 22); } } }
    }
    for (const p of st.players) { // joueurs
      const x = (p.c + 0.5) * CR_CS + 5, yb = Y(p.r) + 20, j = Math.sin((p.hop / 0.14) * Math.PI) * 40;
      if (yb > H + 80) continue;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, yb + 18, 34, 12, 0, 0, TAU); c.fill();
      if (p.dead) { emoji(c, p.why, x, yb - 20, 70, 0); continue; }
      c.save(); c.translate(x, yb - 22 - j); const sq = p.hop > 0.1 ? 0.85 : 1; c.scale(1 / sq, sq);
      token3d(c, 0, 0, 40, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); c.restore(); emoji(c, p.bot ? '🤖' : p.emo, x, yb - 26 - j, 48, 0);
    }
    hudPills(c, st, (p) => p.best + ' 🐾', 110, { dead: (p) => p.dead });
  },
});

/* ---------- DOODLE JUMP ---------- */
const DJ_AN = ['🐸', '🐵', '🐷', '🐰', '🐱', '🐶', '🐼', '🐨', '🦊', '🐯', '🐔', '👽'];
defGame({
  id: 'doodle', name: 'Doodle Jump', icon: '🦘', cat: 'reflexes', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#fff4d6', '#9fc7ff'],
  tag: 'Saute toujours plus haut',
  how: 'Ton personnage rebondit tout seul. Garde le doigt à gauche ou à droite de ta zone pour te diriger (on passe d’un bord à l’autre de l’écran). Plateformes vertes normales, bleues mobiles, marron fragiles, ressorts 🌀 pour un super saut. Tombe en bas de l’écran et c’est fini. Le dernier en jeu gagne (seul : monte le plus haut possible). Au début, chacun choisit son personnage. À plusieurs, chaque écran suit son propre joueur et montre les autres quand ils sont dans le cadre (une flèche indique ceux qui sont plus haut ou plus bas). Pas de collision entre les joueurs. Sur une même tablette, chacun a sa colonne de l’écran pour se diriger.',
  init(st) { st.H = stretchH(16, 2.4); },
  round(st) {
    const H = st.H || 1000; st.pl = []; st.top = 0; st.cam = 0; st.ptr = {}; st.pl.push({ x: 0, y: 40, w: 1000, k: 'floor' }); this.gen(st, H * 2.2);
    const n = st.players.length; st.players.forEach((p, i) => Object.assign(p, { x: ((i + 0.5) * 1000) / n, y: 120, vy: 1250, dx: 0, face: 1, dead: 0, best: 0, _bt: 0, cam: 0 }));
    st.pk = 'pick'; st.pickI = 0; st.anim = {}; st._pt = rnd(0.5, 0.9);
  },
  pickOrder(st) { return st.players.filter((p) => !p.bot).concat(st.players.filter((p) => p.bot)).map((p) => p.seat); },
  pickRect(st, i) { const H = st.H || 1000, h = Math.min(230, (H - 420) / 4); return [70 + (i % 3) * 296, 330 + Math.floor(i / 3) * (h + 20), 268, h]; },
  pickA(st, s, a) { if (Object.values(st.anim).includes(a)) return; st.anim[s] = a; fx('pop'); st.pickI++; if (st.pickI >= st.players.length) st.pk = 'run'; st._pt = rnd(0.5, 0.9); },
  ava(st, p) { return (st.anim && st.anim[p.seat]) || (p.bot ? '🤖' : p.emo); },
  gen(st, upto) { while (st.top < upto) { const gap = Math.min(250, 120 + st.top / 90); st.top += rnd(gap * 0.6, gap); const v = Math.random(), k = st.top > 1500 && v < 0.16 ? 'move' : st.top > 2500 && v < 0.26 ? 'break' : 'norm'; st.pl.push({ x: rnd(20, 830), y: st.top, w: 150, k, v: k === 'move' ? (Math.random() < 0.5 ? -1 : 1) * rnd(90, 200) : 0, sp: k === 'norm' && Math.random() < 0.08 }); } },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.pl) return;
    const H = st.H || 1000, n = st.players.length, hs = st.players.filter((p) => !p.bot).length;
    if (st.pk === 'pick') {
      const s = this.pickOrder(st)[st.pickI], p = st.players[s], free = DJ_AN.filter((a) => !Object.values(st.anim).includes(a));
      if (p.bot) { st._pt -= dt; if (st._pt <= 0) this.pickA(st, s, pick(free)); return; }
      for (const ev of raw || []) { if (ev.ty !== 'd' || (ev.seat >= 0 && ev.seat !== s)) continue; DJ_AN.forEach((a, i) => { const [x, y, w, h] = this.pickRect(st, i); if (ev.x > x && ev.x < x + w && ev.y > y && ev.y < y + h) this.pickA(st, s, a); }); }
      return;
    }
    for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') { const p = st.players[kdSeat(st, ev)]; if (!p) continue; const a = kdAct(ev); p.dx = ev.ty === 'ku' ? 0 : a === 'left' ? -1 : a === 'right' ? 1 : p.dx; continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const s = colSeat(st, ev); if (s < 0) continue; st.ptr[key] = s; }
      const s = st.ptr[key]; if (s === undefined) continue; const p = st.players[s];
      if (ev.ty === 'u') { delete st.ptr[key]; p.dx = 0; continue; }
      const loc = E.mode === 'local' && hs > 1, i = st.players.indexOf(p), mid = loc ? ((i + 0.5) * 1000) / n : 500; p.dx = ev.x < mid ? -1 : 1;
    }
    for (const q of st.pl) if (q.k === 'move') { q.x += q.v * dt; if (q.x < 10 || q.x > 840) q.v *= -1; }
    for (const p of st.players) {
      if (p.dead) continue;
      if (p.bot) { const apex = p.y + (p.vy > 0 ? (p.vy * p.vy) / 4600 : 0) - 25, cand = st.pl.filter((q) => q.k !== 'broken' && q.k !== 'floor' && q.y < apex && q.y > p.y - 700).sort((a, b) => b.y - a.y); let tg = cand.find((q) => q.k !== 'break') || cand[0]; /* vise la plus haute plateforme atteignable */ if (tg) { const cx = tg.x + 75; let d = cx - p.x; if (Math.abs(d) > 500) d = -Math.sign(d); p.dx = Math.abs(d) < [0, 50, 30, 15][p.bot] ? 0 : Math.sign(d) * (Math.random() < [0, 0.75, 0.9, 1][p.bot] ? 1 : 0); } }
      p.x += p.dx * 560 * dt; if (p.dx) p.face = p.dx; if (p.x < 0) p.x += 1000; if (p.x > 1000) p.x -= 1000;
      const oy = p.y; p.vy -= 2300 * dt; p.y += p.vy * dt;
      if (p.vy < 0) for (const q of st.pl) { if (q.k === 'broken') continue; const inX = (p.x > q.x - 20 && p.x < q.x + q.w + 20) || q.k === 'floor'; if (inX && oy >= q.y && p.y <= q.y) { if (q.k === 'break') { q.k = 'broken'; q.fall = 0; fx('knock'); continue; } p.y = q.y; p.vy = q.sp && p.x > q.x + 50 && p.x < q.x + 100 ? 1900 : 1250; fx(p.vy > 1500 ? 'big' : 'bounce'); if (q.k === 'floor' && st.cam > 200) {} break; } }
      p.best = Math.max(p.best, Math.round(p.y / 10));
    }
    for (const q of st.pl) if (q.k === 'broken') { q.fall += dt; q.y -= 600 * dt; }
    /* chaque joueur a sa propre caméra : on ne meurt qu'en tombant sous la sienne */
    const alive = st.players.filter((p) => !p.dead);
    for (const p of alive) p.cam = Math.max(p.cam, p.y - H * 0.52);
    const cams = alive.map((p) => p.cam), lo = cams.length ? Math.min(...cams) : st.cam, hiC = cams.length ? Math.max(...cams) : st.cam;
    if (lo > 300) st.pl = st.pl.filter((q) => q.k !== 'floor');
    this.gen(st, hiC + H * 1.6); st.pl = st.pl.filter((q) => q.y > lo - 300);
    for (const p of st.players) if (!p.dead && p.y < p.cam - 80) { p.dead = 1; fx('fall'); }
    { /* caméra de cet écran */ const vs = pzViewSeat(st), me = vs >= 0 ? st.players[vs] : null, al2 = st.players.filter((p) => !p.dead), hum = al2.filter((p) => !p.bot);
      st.cam = me && !me.dead ? me.cam : (hum.length ? Math.max(...hum.map((p) => p.cam)) : al2.length ? Math.max(...al2.map((p) => p.cam)) : st.cam); }
    const al = st.players.filter((p) => !p.dead); st.t2 = (st.t2 || 0) + dt;
    if ((st.players.length > 1 && al.length === 1 && st.players.some((p) => p.dead) && al[0].best >= Math.max(...st.players.map((p) => p.best))) || !al.length || st.t2 > 180) { const best = Math.max(...st.players.map((p) => p.best)), ws = st.players.filter((p) => p.best === best).map((p) => p.seat); win(st, ws, (ws.length === 1 ? pname(st, ws[0]) : 'Égalité') + ' : ' + best + ' m', 3); }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, 1000, Math.max(1000, H));
    const off = (st.cam || 0) % 40; c.strokeStyle = 'rgba(120,160,220,.35)'; c.lineWidth = 1.5; for (let x = 0; x <= 1000; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = -40; y <= H + 40; y += 40) { c.beginPath(); c.moveTo(0, y + off); c.lineTo(1000, y + off); c.stroke(); }
    c.strokeStyle = 'rgba(220,80,80,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, H); c.stroke();
    if (!st.pl) return;
    if (st.pk === 'pick') {
      const s = this.pickOrder(st)[st.pickI], p = st.players[s]; c.fillStyle = 'rgba(20,40,80,.35)'; c.fillRect(0, 0, 1000, H);
      c.fillStyle = '#fff'; c.font = `900 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Choisissez vos sauteurs', 500, 190);
      c.font = `900 36px ${FONT}`; c.fillStyle = SEATS[s].c; c.fillText((p.bot ? '🤖 ' : '') + p.name + (p.bot ? ' choisit…' : ', touche ton personnage !'), 500, 262);
      DJ_AN.forEach((a, i) => { const [x, y, w, h] = this.pickRect(st, i), own = Object.keys(st.anim).find((k) => st.anim[k] === a); c.fillStyle = 'rgba(0,0,0,.15)'; rr(c, x + 4, y + 8, w, h, 34); c.fill(); c.fillStyle = own !== undefined ? SEATS[+own].c : 'rgba(255,255,255,.95)'; rr(c, x, y, w, h, 34); c.fill(); emoji(c, a, x + w / 2, y + h / 2 - (own !== undefined ? 14 : 0), Math.min(120, h * 0.6), 0); if (own !== undefined) { c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.fillText(st.players[+own].name.slice(0, 10), x + w / 2, y + h - 24); } });
      return;
    }
    const Y = (y) => H - 40 - (y - st.cam);
    for (const q of st.pl) {
      const y = Y(q.y); if (y < -40 || y > H + 40) continue;
      if (q.k === 'floor') { c.fillStyle = '#8ad04f'; c.fillRect(0, y, 1000, H); continue; }
      const col = q.k === 'move' ? ['#5ab8ff', '#1f73c0'] : q.k === 'break' || q.k === 'broken' ? ['#c58a52', '#7a4a22'] : ['#7be05a', '#3a9a2a'];
      c.save(); if (q.k === 'broken') { c.globalAlpha = Math.max(0, 1 - q.fall * 2); c.translate(q.x + 75, y); c.rotate(q.fall * 1.5); c.translate(-q.x - 75, -y); }
      c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, q.x + 4, y + 8, q.w, 26, 13); c.fill(); const g = c.createLinearGradient(0, y, 0, y + 26); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; rr(c, q.x, y, q.w, 26, 13); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; rr(c, q.x + 10, y + 4, q.w - 20, 6, 3); c.fill();
      if (q.k === 'break' || q.k === 'broken') { c.strokeStyle = 'rgba(60,30,10,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x + 60, y); c.lineTo(q.x + 72, y + 12); c.lineTo(q.x + 66, y + 26); c.stroke(); }
      c.restore(); if (q.sp) { c.strokeStyle = '#999'; c.lineWidth = 5; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(q.x + 62 + (k % 2) * 26, y - 6 - k * 7); c.stroke(); c.fillStyle = '#ccc'; rr(c, q.x + 56, y - 40, 38, 8, 4); c.fill(); }
    }
    for (const p of st.players) {
      if (p.dead) continue; const y = Y(p.y), sq = p.vy > 1000 ? 0.88 : 1;
      for (const xx of [p.x, p.x - 1000, p.x + 1000]) { if (xx < -60 || xx > 1060) continue; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(xx, y + 4, 30, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(xx, y - 44); c.scale(p.face / sq, sq); c.fillStyle = SEATS[p.seat].d; for (const lx of [-16, 0, 16]) { rr(c, lx - 5, 22, 10, 22, 5); c.fill(); } c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.ellipse(0, 22, 30, 10, 0, 0, TAU); c.fill(); c.restore(); emoji(c, this.ava(st, p), xx, y - 58 + (sq < 1 ? 4 : 0), 76, 0); }
    }
    { /* joueurs hors cadre : une flèche au bord */ const vs = pzViewSeat(st); for (const p of st.players) { if (p.dead || p.seat === vs) continue; const y = Y(p.y) - 50, up = y < 130, dn = y > H - 20; if (!up && !dn) continue;
      const x = clamp(p.x, 70, 930), yy = up ? 215 : H - 60, m = Math.round(Math.abs(p.y - (st.cam + H * 0.52)) / 10); c.fillStyle = SEATS[p.seat].c; rr(c, x - 70, yy - 30, 140, 60, 30); c.fill(); emoji(c, this.ava(st, p), x - 38, yy, 36, 0); c.fillStyle = '#fff'; c.font = `900 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((up ? '↑' : '↓') + m, x + 24, yy + 1); } }
    hudPills(c, st, (p) => p.best + ' m', 110, { dead: (p) => p.dead });
  },
});
