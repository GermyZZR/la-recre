'use strict';
/* =====================================================================
   TIR À L'ARC — duel d'archers au tour par tour (façon Bowmasters)
   Tire vers l'arrière pour bander l'arc, lâche pour tirer. Vent, obstacles, paysages.
   2 à 4 joueurs (chacun pour soi ou équipes à 4), solo : 50 niveaux contre un robot.
   ===================================================================== */
SFX.twang = () => { tone(180, 0.12, 'triangle', 0.1, -60); noise(0.06, 0.06, 2600); };
SFX.thunk = () => { tone(140, 0.08, 'square', 0.08); noise(0.05, 0.1, 900); };
const AR = { G: 900, VMAX: 1850, WIND: 130, LV: 50 };
const AR_BIO = [ /* paysages : ciel haut/bas, montagnes (loin, près), sol (dessus, dessous), décor */
  { n: 'Prairie', sky: ['#7ec8ff', '#e8f7ff'], far: '#a9c7e8', near: '#7fae7a', g: ['#79c95c', '#4f8a3c'], d: 'tree' },
  { n: 'Forêt', sky: ['#9fd3c7', '#eefaf4'], far: '#7aa58f', near: '#4f7d5e', g: ['#5f9e4a', '#3d6b30'], d: 'pine' },
  { n: 'Désert', sky: ['#ffb36b', '#ffe9c2'], far: '#e8a878', near: '#d98f5a', g: ['#f2c47a', '#c9934f'], d: 'cactus' },
  { n: 'Montagne', sky: ['#a8c8ff', '#f4f8ff'], far: '#c9d6ec', near: '#9aaac4', g: ['#f4f8ff', '#c8d4e6'], d: 'snowpine' },
  { n: 'Falaises', sky: ['#ff8fa3', '#ffd9a8'], far: '#c78aa8', near: '#8a6a8f', g: ['#9a8a6a', '#6a5a45'], d: 'rock' },
  { n: 'Nuit', sky: ['#14183a', '#3a3a7a'], far: '#2a2f5a', near: '#1f2448', g: ['#3a5a4a', '#22382e'], d: 'lantern' },
];
function arRng(seed) { let s = seed >>> 0 || 7; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
/* ---------- génération d'un terrain ---------- */
function arGen(seed, n, lvl, solo) {
  const R = arRng(seed), rn = (a, b) => a + (b - a) * R(), L = lvl || 10;
  const W = solo ? Math.round(1900 + Math.min(1500, L * 30)) : 1700 + n * 380, h = [];
  const a1 = R() * 6, a2 = R() * 6, amp = rn(40, 120);
  for (let x = 0; x <= W + 40; x += 40) h.push(clamp(700 - Math.sin(x / 520 + a1) * amp - Math.sin(x / 190 + a2) * 30, 520, 820));
  const H = (x) => { const i = clamp(x / 40, 0, h.length - 1.001), k = Math.floor(i); return lerp(h[k], h[k + 1], i - k); };
  const xs = []; for (let i = 0; i < n; i++) xs.push(Math.round(n === 1 ? W / 2 : 230 + (i * (W - 460)) / (n - 1)));
  const A = xs.map((x, i) => { const plat = R() < (solo ? Math.min(0.5, L / 60) : 0.35) ? Math.round(rn(80, 200)) : 0; return { x, y: H(x) - plat, plat }; });
  const ob = []; const k = solo ? 1 + Math.floor(L / 9) : 1 + n;
  for (let i = 0; i < k; i++) {
    const g = Math.floor(R() * (n - 1)), x0 = xs[g] + 160, x1 = xs[g + 1] - 160; if (x1 - x0 < 120) continue; const x = rn(x0, x1), t = R();
    if (t < 0.35) ob.push({ k: 'wall', x, w: rn(50, 100), h: rn(150, solo ? 180 + L * 5 : 330) });
    else if (t < 0.7) ob.push({ k: 'tree', x, r: rn(70, 120), h: rn(160, 260) });
    else ob.push({ k: 'float', x, y: rn(260, 480), w: rn(140, 260), m: solo && L > 25 && R() < 0.5 ? rn(60, 140) : 0, ph: R() * 6 });
  }
  return { W, h, A, ob, bio: Math.floor(R() * 6) };
}
function arH(st, x) { const h = st.h, i = clamp(x / 40, 0, h.length - 1.001), k = Math.floor(i); return lerp(h[k], h[k + 1], i - k); }
function arObsY(o, T) { return o.y + (o.m ? Math.sin(T * 0.9 + o.ph) * o.m : 0); }
/* collision d'un point avec le décor : 'g' sol, objet, ou null */
function arHitWorld(st, x, y, T, l = 0) { /* l : écart latéral (VR) ; les obstacles ont une épaisseur */
  if (y >= arH(st, x)) return 'g';
  for (const a of st.A) if (a.plat && Math.abs(x - a.x) < 60 && y > a.y && y < a.y + a.plat + 20) return 'p';
  for (const o of st.ob) {
    const gy = arH(st, o.x);
    if (o.k === 'wall' && Math.abs(x - o.x) < o.w / 2 && y > gy - o.h && Math.abs(l) < 110) return o;
    if (o.k === 'tree' && ((x - o.x) ** 2 + (y - (gy - o.h)) ** 2 + l * l < o.r * o.r || (Math.abs(x - o.x) < 16 && Math.abs(l) < 16 && y > gy - o.h))) return o;
    if (o.k === 'float') { const oy = arObsY(o, T); if (((x - o.x) / (o.w / 2)) ** 2 + ((y - oy) / 38) ** 2 + (l / 90) ** 2 < 1) return o; }
  }
  return null;
}
function arHitArcher(st, x, y, skip, l = 0) {
  for (const a of st.A) { if (a.dead || a.seat === skip) continue;
    if ((x - a.x) ** 2 + (y - (a.y - 104)) ** 2 + l * l < 22 * 22) return [a, 'tete'];
    if (Math.abs(l) > 22) continue;
    if (Math.abs(x - a.x) < 20 && y > a.y - 88 && y < a.y - 34) return [a, 'corps'];
    if (Math.abs(x - a.x) < 16 && y > a.y - 34 && y < a.y) return [a, 'jambes']; }
  return null;
}
defGame({
  id: 'archers', name: 'Duel d’archers', icon: '🏹', cat: 'adresse', min: 1, max: 4, target: 2, input: 'raw', layout: 'full', orient: 'landscape', fit: 'center', board: [1600, 900], fixedView: true, noCorners: true, noCount: true, netHz: 45, music: 'western', grad: ['#7ec8ff', '#4f8a3c'],
  tag: 'Vise tes adversaires par-dessus collines et obstacles',
  how: 'Chacun son tour. Pose le doigt n’importe où, tire vers l’arrière pour bander l’arc (plus tu tires, plus c’est fort), puis lâche. Le début de la trajectoire s’affiche. Attention au vent 🌬️ et aux obstacles (murs, arbres, rochers volants). Tête 50 dégâts, corps 34, jambes 20 : à 0, l’archer tombe. La petite carte en haut montre où sont tous les archers. À 3 ou 4, vise qui tu veux ; à 4 on peut jouer 2 contre 2 (tes coéquipiers ne sont pas blessés). Seul : 50 niveaux contre un robot de plus en plus précis, avec plus de vent et plus d’obstacles ; si tu perds, tu rejoues le même niveau.',
  init(st) { st.solo = st.players.length === 1 && E.mode === 'local' ? 1 : 0; if (st.solo) { st.target = 1e9; st.players.push({ seat: 1, name: 'Robot', emo: '🤖', bot: 2, score: 0, alive: 1 }); } st.teams = 0; st.ph = st.players.length === 4 && !st.players.every((p) => p.bot) ? 'mode' : 'play'; st.evn = 0; st.ev = []; },
  round(st) {
    const n = st.players.length; let seed;
    if (st.solo) { const D = (DB.arc = DB.arc || { lv: 1 }); st.lv = clamp(D.lv || 1, 1, AR.LV); seed = 1000 + st.lv * 7919; } else { st.lv = 20; seed = (Math.random() * 1e9) | 0; }
    const G = arGen(seed, n, st.lv, st.solo);
    st.W = G.W; st.h = G.h; st.ob = G.ob; st.bio = st.solo ? (st.lv - 1) % 6 : G.bio; st.T = 0;
    st.A = G.A.map((p, i) => ({ seat: i, x: p.x, y: p.y, plat: p.plat, hp: 100, dead: 0, face: p.x < st.W / 2 ? 1 : -1, aim: -0.5, pw: 0, team: st.teams ? i % 2 : i, hit: 0 }));
    if (st.solo) { st.players[1].bot = 1 + Math.min(2, Math.floor(st.lv / 12)); st.players[1].name = 'Robot niv. ' + st.lv; }
    st.turn = st.round % n; while (st.A[st.turn].dead) st.turn = (st.turn + 1) % n;
    st.arrow = null; st.stuck = []; st.txt = []; st.drag = null; st.wait = 0.6; st.tt = 30; this.newWind(st);
    st.camX = clamp(st.A[st.turn].x - (st.A[st.turn].face > 0 ? 450 : 1150), 0, Math.max(0, st.W - 1600)); st._bt = 0; st._plan = null; st._look = 0;
  },
  newWind(st) { const m = st.solo ? Math.min(1, 0.15 + st.lv / 40) : 1; st.wind = Math.round(rnd(-m, m) * 10) / 10; },
  ev(st, k, o) { st.evn++; st.ev.push(Object.assign({ i: st.evn, k }, o)); if (st.ev.length > 12) st.ev.shift(); },
  /* vitesse de départ à partir du geste (tiré vers l'arrière) */
  vel(dx, dy) { const L = Math.hypot(dx, dy) || 1, p = clamp(L / 380, 0.08, 1); return [(-dx / L) * p * AR.VMAX, (-dy / L) * p * AR.VMAX, p]; },
  launchPt(a, vx, vy) { const L = Math.hypot(vx, vy) || 1; return [a.x + (vx / L) * 30, a.y - 80 + (vy / L) * 30]; },
  fire(st, vx, vy, vl, from) { const a = st.A[st.turn], [x, y] = from ? [from[0], from[1]] : this.launchPt(a, vx, vy); st.arrow = { x, y, vx, vy, t: 0, by: a.seat, l: from ? from[2] : 0, vl: vl || 0 }; a.aim = Math.atan2(vy, vx); a.pw = 0; a.face = vx >= 0 ? 1 : -1; st.drag = null; fx('twang'); },
  /* simulation (robots et pointillés) */
  sim(st, x, y, vx, vy, tMax, skip, onPt, l = 0, vl = 0) {
    let T = st.T;
    for (let t = 0; t < tMax; t += 1 / 60) { vx += st.wind * AR.WIND / 60; vy += AR.G / 60; x += vx / 60; y += vy / 60; l += vl / 60; T += 1 / 60; if (onPt) onPt(x, y, t, l);
      if (x < -200 || x > st.W + 200 || y > 1000) return { x, y, t, end: 'out' };
      const ha = arHitArcher(st, x, y, skip, l); if (ha) return { x, y, t, end: 'a', a: ha[0], z: ha[1] };
      if (y > -200 && arHitWorld(st, x, y, T, l)) return { x, y, t, end: 'w' }; }
    return { x, y, t: tMax, end: 'time' };
  },
  enemyOf(st, s) { return st.A.filter((a) => !a.dead && a.seat !== s && a.team !== st.A[s].team); },
  nextTurn(st) {
    const n = st.A.length; this.checkEnd(st); if (st.phase !== 'play') return;
    let t = st.turn; for (let k = 0; k < n; k++) { t = (t + 1) % n; if (!st.A[t].dead) break; } st.turn = t; st.wait = 0.2; st.tt = 30; st._bt = 0; st._plan = null; st._look = 0;
    st.wind = clamp(Math.round((st.wind + rnd(-0.4, 0.4)) * 10) / 10, -1, 1); if (st.solo && Math.abs(st.wind) > 0.15 + st.lv / 40) this.newWind(st);
  },
  checkEnd(st) {
    const teams = [...new Set(st.A.filter((a) => !a.dead).map((a) => a.team))];
    if (teams.length > 1) return;
    const tw = teams[0], ws = st.A.filter((a) => a.team === tw).map((a) => a.seat);
    if (st.solo) { const D = (DB.arc = DB.arc || { lv: 1 }); if (ws.includes(0)) { D.lv = Math.min(AR.LV, st.lv + 1); saveDB(); win(st, [0], st.lv >= AR.LV ? '🏆 Les 50 niveaux sont gagnés !' : '🎯 Niveau ' + st.lv + ' gagné !', 2.6, false); if (st.lv >= AR.LV) st.over = true; } else win(st, [], '💫 Raté… on rejoue le niveau ' + st.lv, 2.4, false); return; }
    if (tw === undefined) { win(st, [], 'Égalité !', 2); return; }
    win(st, ws, st.teams ? 'L’équipe ' + ws.map((s) => st.players[s].emo).join(' ') + ' gagne la manche !' : pname(st, ws[0]) + ' gagne la manche !', 2.6);
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    st.T += dt;
    if (st.ph === 'mode') { for (const ev of raw || []) if (ev.ty === 'd') { st.teams = ev.x > 800 ? 1 : 0; st.ph = 'play'; this.round(st); fx('tick'); } return; }
    for (const t of st.txt) t.t -= dt; st.txt = st.txt.filter((t) => t.t > 0);
    const a = st.A[st.turn];
    /* flèche en vol */
    if (st.arrow) {
      const w = st.arrow;
      for (let k = 0; k < 4; k++) { const h = dt / 4; w.vx += st.wind * AR.WIND * h; w.vy += AR.G * h; w.x += w.vx * h; w.y += w.vy * h; w.l = (w.l || 0) + (w.vl || 0) * h; w.t += h;
        if (w.x < -200 || w.x > st.W + 200 || w.y > 1000 || w.t > 4 || Math.abs(w.l || 0) > 2500) { st.arrow = null; this.ev(st, 'miss', {}); st.wait = 0.3; st._after = 1; break; }
        const ha = arHitArcher(st, w.x, w.y, w.t < 0.15 ? w.by : -1, w.l || 0);
        if (ha) { const [tg, z] = ha, ally = st.teams && tg.team === st.A[w.by].team && tg.seat !== w.by, dmg = ally ? 0 : z === 'tete' ? 50 : z === 'corps' ? 34 : 20;
          tg.hp = Math.max(0, tg.hp - dmg); tg.hit = 0.5; st.stuck.push({ s: tg.seat, dx: w.x - tg.x, dy: w.y - tg.y, a: Math.atan2(w.vy, w.vx), l: w.l || 0, vl: w.vl || 0, vx: w.vx, vy: w.vy }); if (st.stuck.length > 30) st.stuck.shift();
          st.txt.push({ x: tg.x, y: tg.y - 150, s: ally ? 'Coéquipier !' : (z === 'tete' ? '🎯 TÊTE ! −' : '−') + dmg, c: z === 'tete' ? '#ffd84a' : '#fff', t: 1.6 });
          fx(dmg ? 'hit' : 'thunk'); if (tg.hp <= 0 && !tg.dead) { tg.dead = 1; fx('boom'); this.ev(st, 'ko', { s: tg.seat }); }
          st.arrow = null; st.wait = 0.55; st._after = 1; break; }
        const hw = w.y > -200 ? arHitWorld(st, w.x, w.y, st.T, w.l || 0) : null;
        if (hw) { st.stuck.push({ s: -1, x: w.x, y: w.y, l: w.l || 0, vl: w.vl || 0, vx: w.vx, vy: w.vy, a: Math.atan2(w.vy, w.vx), o: hw.k === 'float' ? st.ob.indexOf(hw) : -1, oy: hw.k === 'float' ? w.y - arObsY(hw, st.T) : 0 }); if (st.stuck.length > 30) st.stuck.shift(); fx('thunk'); st.arrow = null; st.wait = 0.35; st._after = 1; break; } }
      if (st.arrow) st.camX += (clamp(st.arrow.x - 800, 0, Math.max(0, st.W - 1600)) - st.camX) * Math.min(1, dt * 6);
      return;
    }
    if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0 && st._after) { st._after = 0; this.nextTurn(st); } return; }
    if (st.phase !== 'play') return;
    const tgt = clamp(a.x - (a.face > 0 ? 450 : 1150), 0, Math.max(0, st.W - 1600)); if (!st._look) st.camX += (tgt - st.camX) * Math.min(1, dt * 7);
    if (!st.solo) { st.tt -= dt; if (st.tt <= 0) { st.txt.push({ x: a.x, y: a.y - 150, s: '⏰ Trop tard !', c: '#fff', t: 1.4 }); st.drag = null; this.nextTurn(st); return; } }
    if (st.players[a.seat].bot) { this.bot(st, dt, a); return; }
    for (const ev of raw || []) {
      const s = E.mode !== 'local' ? ev.seat : a.seat; if (s !== a.seat) continue;
      if (ev.ty === 'd') { if (ev.y < 120 && Math.abs(ev.x - 800) < 330) { st._look = 1; st.camX = clamp((ev.x - 470) / 660 * st.W - 800, 0, Math.max(0, st.W - 1600)); continue; } st.drag = { x0: ev.x, y0: ev.y, x: ev.x, y: ev.y }; st._look = 0; }
      else if (ev.ty === 'm') { if (st._look === 1 && !st.drag) { st.camX = clamp((ev.x - 470) / 660 * st.W - 800, 0, Math.max(0, st.W - 1600)); continue; } if (st.drag) { st.drag.x = ev.x; st.drag.y = ev.y; const [vx, vy, p] = this.vel(st.drag.x - st.drag.x0, st.drag.y - st.drag.y0); a.aim = Math.atan2(vy, vx); a.pw = p; a.face = vx >= 0 ? 1 : -1; } }
      else if (ev.ty === 'u') { if (st._look === 1 && !st.drag) { st._look = 2; continue; } if (st.drag) { const dx = st.drag.x - st.drag.x0, dy = st.drag.y - st.drag.y0; if (Math.hypot(dx, dy) > 40) { const [vx, vy] = this.vel(dx, dy); this.fire(st, vx, vy); } else { st.drag = null; a.pw = 0; } } }
    }
  },
  bot(st, dt, a) {
    st._bt += dt;
    if (!st._plan) {
      const foes = this.enemyOf(st, a.seat); if (!foes.length) return; const tg = foes[Math.floor(Math.random() * foes.length)];
      let best = null, bd = 1e9; const dir = tg.x > a.x ? 1 : -1;
      for (let i = 0; i < 140; i++) { const ang = rnd(0.05, 1.35), p = rnd(0.35, 1), vx = Math.cos(ang) * p * AR.VMAX * dir, vy = -Math.sin(ang) * p * AR.VMAX, [x, y] = this.launchPt(a, vx, vy);
        let md = 1e9; const r = this.sim(st, x, y, vx, vy, 5, a.seat, (px, py) => { const d = Math.hypot(px - tg.x, py - (tg.y - 70)); if (d < md) md = d; });
        const sc = r.end === 'a' && r.a.seat === tg.seat ? -100 + (r.z === 'tete' ? -50 : 0) : md; if (sc < bd) { bd = sc; best = [vx, vy, p]; } }
      const lv = st.solo ? st.lv : 25, er = st.solo ? Math.max(0.006, 0.16 - lv * 0.0031) : [0, 0.1, 0.05, 0.02][st.players[a.seat].bot];
      const ang = Math.atan2(best[1], best[0]) + rnd(-1, 1) * er, sp = Math.hypot(best[0], best[1]) * (1 + rnd(-1, 1) * er * 0.8);
      st._plan = { vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, p: best[2] };
    }
    const P = st._plan, k = clamp((st._bt - 0.25) / 0.6, 0, 1); a.aim = Math.atan2(P.vy, P.vx); a.pw = P.p * k; a.face = P.vx >= 0 ? 1 : -1;
    if (st._bt > 1.0) this.fire(st, P.vx, P.vy);
  },
  draw(c, st) { arDraw(c, st, this); },
});
/* ================= rendu ================= */
const ARC = { last: 0, shake: 0 };
function arDraw(c, st, g) {
  const T = performance.now() / 1000, B = AR_BIO[st.bio || 0], sea = typeof seaTheme === 'function' ? seaTheme() : null, X0 = fitX0(), VW = fitW(), Y0 = fitY0();
  if (st.ph === 'mode') { const gr = c.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, B.sky[0]); gr.addColorStop(1, B.sky[1]); c.fillStyle = gr; fitFill(c, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a1a2a'; c.font = `900 60px ${FONT}`; c.fillText('Comment on joue ?', 800, 200);
    for (const [x, t, e] of [[420, 'Chacun pour soi', '🏹'], [1180, 'Équipes 2 contre 2', '🤝']]) { c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, x - 320, 330, 640, 320, 40); c.fill(); c.strokeStyle = '#1a1a2a'; c.lineWidth = 5; c.stroke(); emoji(c, e, x, 440, 110, 0); c.fillStyle = '#1a1a2a'; c.font = `900 48px ${FONT}`; c.fillText(t, x, 580); } return; }
  if (!st.A) return;
  for (const e of st.ev || []) if (e.i > ARC.last) { ARC.last = e.i; if (e.k === 'ko') ARC.shake = 0.5; }
  ARC.shake = Math.max(0, ARC.shake - 1 / 60);
  const cam0 = st.camX || 0, cam = cam0, sh = ARC.shake ? Math.sin(T * 70) * ARC.shake * 14 : 0;
  /* ciel et parallaxe */
  const gr = c.createLinearGradient(0, Y0, 0, 900); gr.addColorStop(0, B.sky[0]); gr.addColorStop(1, B.sky[1]); c.fillStyle = gr; fitFill(c, 900);
  if (st.bio === 5) { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = ((i * 397 - cam * 0.05) % (VW + 40) + VW + 40) % (VW + 40) + X0 - 20, y = Y0 + ((i * 211) % 420); c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T + i)); c.fillRect(x, y, 3, 3); } c.globalAlpha = 1; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(1250 - cam * 0.03, 150, 60, 0, TAU); c.fill(); }
  else { const sx = 1200 - cam * 0.03, sg = c.createRadialGradient(sx, 160, 10, sx, 160, 200); sg.addColorStop(0, 'rgba(255,250,210,1)'); sg.addColorStop(0.3, 'rgba(255,240,180,.6)'); sg.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = sg; c.fillRect(sx - 200, -40, 400, 400);
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { const x = (((i * 520 + T * 12 - cam * 0.15) % 2400) + 2400) % 2400 - 400 + X0, y = 90 + (i * 67) % 180; for (const [ex, ey, rx, ry] of [[0, 0, 90, 30], [60, -18, 60, 30], [-50, 4, 55, 22]]) { c.beginPath(); c.ellipse(x + ex, y + ey, rx, ry, 0, 0, TAU); c.fill(); } } }
  for (const [par, col, amp, base, f] of [[0.2, B.far, 130, 520, 0.004], [0.45, B.near, 90, 600, 0.007]]) { c.fillStyle = col; c.beginPath(); c.moveTo(X0, 900); for (let x = X0; x <= X0 + VW + 20; x += 20) { const wx = x + cam * par; c.lineTo(x, base - Math.abs(Math.sin(wx * f)) * amp - Math.sin(wx * f * 2.7) * amp * 0.3); } c.lineTo(X0 + VW, 900); c.fill(); if (st.bio === 3 && par < 0.3) { /* neige sur les sommets lointains */ } }
  c.save(); c.translate(-cam + sh, 0);
  /* décor de fond (arbres, cactus…) */
  for (let i = -4; i < st.W / 260 + 4; i++) { const x = i * 260 + ((i * 97) % 120), y = arH(st, x); if (x < cam + X0 - 100 || x > cam + X0 + VW + 100) continue; c.globalAlpha = 0.55; arDeco(c, B.d, x, y, 0.7 + ((i * 13) % 5) / 10, T); c.globalAlpha = 1; }
  /* sol */
  const sg2 = c.createLinearGradient(0, 520, 0, 900); sg2.addColorStop(0, B.g[0]); sg2.addColorStop(1, B.g[1]); c.fillStyle = sg2; c.beginPath(); c.moveTo(cam + X0 - 60, 1000); for (let x = Math.floor((cam + X0 - 60) / 40) * 40; x <= cam + X0 + VW + 60; x += 40) c.lineTo(x, arH(st, x)); c.lineTo(cam + X0 + VW + 60, 1000); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 6; c.beginPath(); for (let x = Math.floor((cam + X0 - 60) / 40) * 40; x <= cam + X0 + VW + 60; x += 40) x === Math.floor((cam + X0 - 60) / 40) * 40 ? c.moveTo(x, arH(st, x) + 3) : c.lineTo(x, arH(st, x) + 3); c.stroke();
  if (st.bio !== 2 && st.bio !== 3) { c.fillStyle = 'rgba(255,255,255,.25)'; for (let x = Math.floor((cam + X0) / 30) * 30; x < cam + X0 + VW; x += 30) { const y = arH(st, x); c.fillRect(x, y - 6 - ((x * 7) % 5), 3, 8); } }
  if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(cam + X0 - 60, arH(st, cam + X0 - 60)); for (let x = Math.floor((cam + X0 - 60) / 40) * 40; x <= cam + X0 + VW + 60; x += 40) c.lineTo(x, arH(st, x) - 6); for (let x = Math.floor((cam + X0 + VW + 60) / 40) * 40; x >= cam + X0 - 60; x -= 40) c.lineTo(x, arH(st, x) + 4); c.fill(); }
  /* obstacles */
  for (const o of st.ob) { const gy = arH(st, o.x);
    if (o.k === 'wall') { const sgw = c.createLinearGradient(o.x - o.w / 2, 0, o.x + o.w / 2, 0); sgw.addColorStop(0, '#8a8f9c'); sgw.addColorStop(1, '#5a5f6c'); c.fillStyle = sgw; rr(c, o.x - o.w / 2, gy - o.h, o.w, o.h + 20, 10); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let y = gy - o.h + 40; y < gy; y += 40) { c.beginPath(); c.moveTo(o.x - o.w / 2, y); c.lineTo(o.x + o.w / 2, y); c.stroke(); } if (sea && sea.snow) { c.fillStyle = '#fff'; rr(c, o.x - o.w / 2 - 4, gy - o.h - 8, o.w + 8, 16, 8); c.fill(); } }
    else if (o.k === 'tree') { c.fillStyle = '#6b4226'; c.fillRect(o.x - 16, gy - o.h, 32, o.h); const tg = c.createRadialGradient(o.x - o.r * 0.3, gy - o.h - o.r * 0.3, 10, o.x, gy - o.h, o.r); tg.addColorStop(0, st.bio === 2 ? '#c8e07a' : '#7fd36a'); tg.addColorStop(1, st.bio === 3 ? '#4a7a6a' : '#2e6b30'); c.fillStyle = tg; c.beginPath(); c.arc(o.x, gy - o.h, o.r, 0, TAU); c.fill(); if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(o.x, gy - o.h - o.r * 0.6, o.r * 0.7, o.r * 0.3, 0, 0, TAU); c.fill(); } }
    else { const oy = arObsY(o, st.T); const fg = c.createLinearGradient(0, oy - 38, 0, oy + 38); fg.addColorStop(0, '#a89a8a'); fg.addColorStop(1, '#5f5448'); c.fillStyle = fg; c.beginPath(); c.ellipse(o.x, oy, o.w / 2, 38, 0, 0, TAU); c.fill(); c.fillStyle = '#6fbf5a'; c.beginPath(); c.ellipse(o.x, oy - 28, o.w / 2 - 8, 12, 0, 0, TAU); c.fill(); } }
  for (const a of st.A) if (a.plat) { const pg = c.createLinearGradient(a.x - 60, 0, a.x + 60, 0); pg.addColorStop(0, '#9a8f80'); pg.addColorStop(1, '#6a6050'); c.fillStyle = pg; rr(c, a.x - 60, a.y, 120, a.plat + 30, 12); c.fill(); }
  /* flèches plantées */
  for (const s of st.stuck) { let x, y; if (s.s >= 0) { const a = st.A[s.s]; x = a.x + s.dx; y = a.y + s.dy; } else { x = s.x; y = s.o >= 0 ? arObsY(st.ob[s.o], st.T) + s.oy : s.y; } arArrow(c, x, y, s.a, 0.8); }
  /* archers */
  const cur = st.A[st.turn];
  for (const a of st.A) arArcher(c, st, a, a === cur && !st.arrow && st.phase === 'play', T);
  /* pointillés de visée */
  if (!st.arrow && cur && cur.pw > 0 && !st.players[cur.seat].bot) { const vx = Math.cos(cur.aim) * cur.pw * AR.VMAX, vy = Math.sin(cur.aim) * cur.pw * AR.VMAX, [x, y] = g.launchPt(cur, vx, vy), tl = st.solo ? (st.lv > 30 ? 0.22 : st.lv > 12 ? 0.32 : 0.45) : 0.32; let k = 0; c.fillStyle = 'rgba(255,255,255,.95)';
    g.sim(st, x, y, vx, vy, tl, cur.seat, (px, py, t) => { if (k++ % 3 === 0) { c.globalAlpha = 1 - t / tl; c.beginPath(); c.arc(px, py, 6, 0, TAU); c.fill(); } }); c.globalAlpha = 1; }
  if (st.arrow) arArrow(c, st.arrow.x, st.arrow.y, Math.atan2(st.arrow.vy, st.arrow.vx), 1);
  for (const t of st.txt) { c.globalAlpha = Math.min(1, t.t * 2); c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#1a1a2a'; c.strokeText(t.s, t.x, t.y - (1.6 - t.t) * 40); c.fillStyle = t.c; c.fillText(t.s, t.x, t.y - (1.6 - t.t) * 40); c.globalAlpha = 1; }
  c.restore();
  if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 70; i++) { const x = X0 + ((i * 173 + Math.sin(T * 0.6 + i) * 40) % VW + VW) % VW, y = Y0 + ((i * 131 + T * (30 + (i % 4) * 15)) % (900 - Y0)); c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); } }
  if (sea && sea.garland) seaGarland(c, X0, X0 + VW, Y0 + 12, T, sea.garland, 12);
  /* interface : mini-carte, vent, tour */
  arHud(c, st, cur, T, X0, VW);
}
function arHud(c, st, cur, T, X0, VW) {
  const mx = 470, mw = 660, my = 30, mh = 74, k = mw / st.W;
  c.fillStyle = 'rgba(10,15,30,.55)'; rr(c, mx - 10, my - 8, mw + 20, mh + 16, 18); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= st.W; x += 80) { const y = my + mh - (900 - arH(st, x)) * 0.17; x ? c.lineTo(mx + x * k, y) : c.moveTo(mx, y); } c.stroke();
  c.strokeStyle = '#ffd84a'; c.lineWidth = 2; c.strokeRect(mx + st.camX * k, my, 1600 * k, mh);
  for (const a of st.A) { const x = mx + a.x * k, y = my + mh - (900 - a.y) * 0.17 - 8; c.fillStyle = a.dead ? '#777' : SEATS[a.seat].c; c.beginPath(); c.arc(x, y, a === cur ? 9 : 7, 0, TAU); c.fill(); if (a === cur) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } }
  if (st.arrow) { c.fillStyle = '#fff'; c.beginPath(); c.arc(mx + st.arrow.x * k, my + Math.max(0, mh - (900 - st.arrow.y) * 0.17), 4, 0, TAU); c.fill(); }
  /* vent */
  const wx = X0 + VW - 190, w = st.wind || 0; c.fillStyle = 'rgba(10,15,30,.55)'; rr(c, wx - 130, 28, 300, 80, 18); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.fillText('🌬️ Vent ' + Math.round(Math.abs(w) * 10), wx - 40, 52);
  c.strokeStyle = Math.abs(w) > 0.6 ? '#ff7a5a' : '#9fe0ff'; c.lineWidth = 8; c.lineCap = 'round'; const L = 20 + Math.abs(w) * 90, cx = wx + 20; c.beginPath(); c.moveTo(cx - (L / 2) * Math.sign(w || 1), 86); c.lineTo(cx + (L / 2) * Math.sign(w || 1), 86); c.stroke(); if (w) { c.beginPath(); c.moveTo(cx + (L / 2) * Math.sign(w), 86); c.lineTo(cx + (L / 2 - 16) * Math.sign(w), 74); c.moveTo(cx + (L / 2) * Math.sign(w), 86); c.lineTo(cx + (L / 2 - 16) * Math.sign(w), 98); c.stroke(); }
  /* à qui le tour */
  if (cur && st.phase === 'play') { const p = st.players[cur.seat]; c.fillStyle = 'rgba(10,15,30,.55)'; rr(c, X0 + 130, 28, 300, 80, 18); c.fill(); c.fillStyle = SEATS[cur.seat].c; c.font = `900 28px ${FONT}`; c.textAlign = 'left'; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name.slice(0, 12), X0 + 150, 56); c.fillStyle = '#fff'; c.font = `700 22px ${FONT}`; c.fillText(st.solo ? 'Niveau ' + st.lv + ' / ' + AR.LV : st.arrow ? '…' : '⏳ ' + Math.ceil(st.tt) + ' s', X0 + 150, 90); c.textAlign = 'center'; }
  /* indicateurs hors écran */
  for (const a of st.A) { if (a.dead) continue; const sx = a.x - st.camX; if (sx > X0 - 20 && sx < X0 + VW + 20) continue; const left = sx < X0, x = left ? X0 + 50 : X0 + VW - 50, y = clamp(a.y - 80, 200, 800); c.fillStyle = SEATS[a.seat].c; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.fillText(left ? '◀' : '▶', x + (left ? -2 : 2), y + 2); c.font = `800 20px ${FONT}`; c.fillText(Math.round(Math.abs(a.x - st.A[st.turn].x) / 10) + ' m', x, y + 52); }
  if (st.solo && st.phase === 'play' && st.T < 3) { c.fillStyle = 'rgba(10,15,30,.6)'; rr(c, 600, 380, 400, 110, 30); c.fill(); c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.fillText('Niveau ' + st.lv, 800, 418); c.font = `700 24px ${FONT}`; c.fillText(AR_BIO[st.bio].n, 800, 462); }
}
function arArrow(c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.strokeStyle = '#6b4226'; c.lineWidth = 5; c.beginPath(); c.moveTo(-60, 0); c.lineTo(0, 0); c.stroke(); c.fillStyle = '#c8ccd4'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.fill(); c.fillStyle = '#ff4d5e'; c.beginPath(); c.moveTo(-60, 0); c.lineTo(-72, -9); c.lineTo(-50, 0); c.lineTo(-72, 9); c.fill(); c.restore(); }
function arDeco(c, d, x, y, s, T) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (d === 'tree') { c.fillStyle = '#6b4a2a'; c.fillRect(-8, -90, 16, 90); c.fillStyle = '#4f9a4a'; c.beginPath(); c.arc(0, -110, 55, 0, TAU); c.arc(-35, -85, 40, 0, TAU); c.arc(35, -85, 40, 0, TAU); c.fill(); }
  else if (d === 'pine' || d === 'snowpine') { c.fillStyle = '#5a3a22'; c.fillRect(-7, -40, 14, 40); c.fillStyle = d === 'pine' ? '#2f6b45' : '#3f6b5a'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, -190 + k * 45); c.lineTo(55 - k * 0 + k * 10, -80 + k * 30); c.lineTo(-55 - k * 10, -80 + k * 30); c.fill(); } if (d === 'snowpine') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -190); c.lineTo(22, -150); c.lineTo(-22, -150); c.fill(); } }
  else if (d === 'cactus') { c.fillStyle = '#4f9a5a'; rr(c, -16, -140, 32, 140, 16); c.fill(); rr(c, -52, -100, 22, 60, 11); c.fill(); rr(c, -52, -60, 50, 20, 10); c.fill(); rr(c, 30, -120, 22, 60, 11); c.fill(); rr(c, 4, -80, 48, 20, 10); c.fill(); }
  else if (d === 'rock') { c.fillStyle = '#7a6a5a'; c.beginPath(); c.moveTo(-60, 0); c.lineTo(-40, -70); c.lineTo(10, -90); c.lineTo(55, -40); c.lineTo(60, 0); c.fill(); }
  else if (d === 'lantern') { c.fillStyle = '#3a2a1a'; c.fillRect(-4, -120, 8, 120); const gl = c.createRadialGradient(0, -130, 4, 0, -130, 60); gl.addColorStop(0, 'rgba(255,220,120,.9)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, -130, 60, 0, TAU); c.fill(); c.fillStyle = '#ffb43a'; rr(c, -12, -145, 24, 30, 8); c.fill(); }
  c.restore();
}
function arArcher(c, st, a, active, T) {
  const col = SEATS[a.seat].c, dk = SEATS[a.seat].d, p = st.players[a.seat];
  c.save(); c.translate(a.x, a.y);
  if (a.dead) { c.rotate(a.face * 1.35); c.globalAlpha = 0.85; }
  if (a.hit > 0) { a.hit -= 1 / 60; c.translate(Math.sin(T * 60) * 4, 0); }
  const f = a.face || 1, bob = active ? Math.sin(T * 3) * 2 : 0;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 30, 7, 0, 0, TAU); c.fill();
  c.strokeStyle = '#2a2a38'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -36); c.lineTo(-14, 0); c.moveTo(6, -36); c.lineTo(14, 0); c.stroke(); /* jambes */
  c.fillStyle = col; c.beginPath(); c.moveTo(-20, -36 + bob); c.lineTo(20, -36 + bob); c.lineTo(15, -88 + bob); c.lineTo(-15, -88 + bob); c.closePath(); c.fill(); /* tunique */
  c.fillStyle = dk; c.fillRect(-20, -46 + bob, 40, 7); /* ceinture */
  c.fillStyle = '#6b4226'; c.save(); c.translate(-f * 12, -80 + bob); c.rotate(f * 0.25); rr(c, -7, -28, 14, 40, 5); c.fill(); c.fillStyle = '#ff4d5e'; for (let i = 0; i < 3; i++) c.fillRect(-6 + i * 4, -36, 3, 10); c.restore(); /* carquois */
  c.fillStyle = '#ffd8b0'; c.beginPath(); c.arc(0, -104 + bob, 19, 0, TAU); c.fill(); /* tête */
  c.fillStyle = dk; c.beginPath(); c.arc(0, -108 + bob, 21, Math.PI, 0); c.lineTo(f * -6, -134 + bob); c.closePath(); c.fill(); /* capuche */
  c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(f * 8, -104 + bob, 3, 0, TAU); c.fill();
  /* bras + arc orientés vers la visée */
  const ang = a.dead ? 0 : a.aim !== undefined ? a.aim : f > 0 ? -0.4 : Math.PI + 0.4, pw = a.pw || 0;
  c.save(); c.translate(0, -78 + bob); c.rotate(ang);
  c.strokeStyle = '#ffd8b0'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(34, 0); c.stroke();
  c.strokeStyle = '#8a5a2a'; c.lineWidth = 6; c.beginPath(); c.arc(30, 0, 34, -1.25, 1.25); c.stroke();
  const pull = 6 + pw * 30, ex = 30 + Math.cos(1.25) * 34; c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(ex, -Math.sin(1.25) * 34); c.lineTo(ex - pull, 0); c.lineTo(ex, Math.sin(1.25) * 34); c.stroke();
  if (active && !st.arrow) { c.strokeStyle = '#ffd8b0'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(ex - pull, 0); c.stroke(); arArrow(c, ex - pull + 62, 0, 0, 0.9); }
  c.restore();
  if (p && p.hat === undefined && typeof seaTheme === 'function') { const se = seaTheme(); if (se && se.k === 'noel') { c.fillStyle = '#e8323c'; c.beginPath(); c.moveTo(-18, -122 + bob); c.lineTo(18, -122 + bob); c.lineTo(f * -24, -152 + bob); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(f * -24, -152 + bob, 6, 0, TAU); c.fill(); } }
  c.restore();
  /* vie + nom */
  if (!a.dead) { const w = 80; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, a.x - w / 2 - 3, a.y - 168, w + 6, 16, 8); c.fill(); c.fillStyle = a.hp > 50 ? '#3ddc84' : a.hp > 25 ? '#ffb43a' : '#ff4d5e'; rr(c, a.x - w / 2, a.y - 165, (w * a.hp) / 100, 10, 5); c.fill();
    c.font = `800 22px ${FONT}`; c.textAlign = 'center'; c.fillStyle = st.teams ? ['#ffd84a', '#9fe0ff'][a.team] : '#fff'; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.6)'; const nm = (p.bot ? '🤖' : p.emo) + (st.teams ? (a.team ? ' 🔵' : ' 🟡') : ''); c.strokeText(nm, a.x, a.y - 186); c.fillText(nm, a.x, a.y - 186);
    if (active) { c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(a.x, a.y - 200 + Math.sin(T * 5) * 6 - 18); c.lineTo(a.x - 12, a.y - 222 + Math.sin(T * 5) * 6 - 18); c.lineTo(a.x + 12, a.y - 222 + Math.sin(T * 5) * 6 - 18); c.fill(); } }
}
