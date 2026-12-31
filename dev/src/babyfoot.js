/* ---------- BABY-FOOT ----------
   Table réelle : terrain 120 × 68 cm, 8 barres (gardien 1, défense 2, attaque adverse 3, milieu 5…),
   balle de 3,4 cm. Sur téléphone : on glisse pour bouger ses barres, on tape pour frapper.
   À la manette : stick = glisser, A = frapper, B = lever les joueurs.
   En VR : on attrape la poignée d'une barre (grip), le bras la fait coulisser, le poignet la fait tourner. */
const BF = { X0: 200, X1: 1400, Y0: 110, Y1: 790, BR: 18, GH: 105, FOOT: 52 }; /* 1 unité ≈ 1 mm : terrain 1200 × 680 */
BF.L = BF.X1 - BF.X0; BF.W = BF.Y1 - BF.Y0; BF.CY = (BF.Y0 + BF.Y1) / 2;
/* barres de gauche à droite : [équipe, joueurs, écart] ; l'équipe 0 défend le but de gauche */
const BF_RODS = [[0, 1, 0], [0, 2, 240], [1, 3, 185], [0, 5, 120], [1, 5, 120], [0, 3, 185], [1, 2, 240], [1, 1, 0]];
const BF_RX = BF_RODS.map((r, i) => BF.X0 + 95 + i * ((BF.L - 190) / 7));
const BF_ROLE = [[0, 1, 3, 5], [7, 6, 4, 2]]; /* barres de chaque équipe, de l'arrière vers l'avant */
const BF_THEME = {
  def: { wood: ['#8a5a32', '#5a3a1e'], felt: ['#2f8a3a', '#256f2f'], t: [['#e63946', '#8f1d26'], ['#2f6fdf', '#183e86']] },
  noel: { wood: ['#7a2a24', '#4a1612'], felt: ['#2a7a3a', '#1e5e2c'], t: [['#e63946', '#ffffff'], ['#1f8a4c', '#ffd84a']] },
  nouvelan: { wood: ['#3a2a50', '#1e1430'], felt: ['#2f8a3a', '#256f2f'], t: [['#ffd84a', '#7a5a10'], ['#4d7bff', '#1a2f7a']] },
  hiver: { wood: ['#a8b8c8', '#6a7a8a'], felt: ['#d8e8f4', '#bcd0e0'], t: [['#e63946', '#8f1d26'], ['#2f6fdf', '#183e86']] },
  halloween: { wood: ['#3a2440', '#1e1224'], felt: ['#3a5a2a', '#2a4420'], t: [['#ff8a1e', '#5a2a08'], ['#8a4fd6', '#2a1060']] },
  ete: { wood: ['#c89a5a', '#8a6a3a'], felt: ['#2fa84a', '#258a3c'], t: [['#ff6a3a', '#8a2a10'], ['#1ec0d8', '#0a5a6a']] },
  automne: { wood: ['#7a4a24', '#4a2a12'], felt: ['#5a8a2a', '#466e20'], t: [['#d8642a', '#6a2a10'], ['#e0b02a', '#6a5010']] },
  printemps: { wood: ['#a07a50', '#6a4a2a'], felt: ['#4ab05a', '#3a924a'], t: [['#ff6fa8', '#8a2050'], ['#7ad0ff', '#1a5a8a']] },
  valentin: { wood: ['#7a2a40', '#4a1424'], felt: ['#2f8a3a', '#256f2f'], t: [['#ff4d8a', '#8a1040'], ['#ffffff', '#c8a0b0']] },
};
function bfTheme() { const s = typeof seasonId === 'function' ? seasonId() : null; return BF_THEME[s] || BF_THEME.def; }
function bfTeam(seat) { return seat % 2; }
function bfMenY(rod, k) { const [, n, sp] = BF_RODS[rod]; return BF.CY + (k - (n - 1) / 2) * sp; }
function bfTravel(rod) { const [, n, sp] = BF_RODS[rod]; if (n === 1) return 120; return BF.W / 2 - 28 - ((n - 1) / 2) * sp; }
function bfNorm(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
function bfLocal(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; }
/* qui pilote quelles barres : une équipe à 1 joueur pilote les 4 barres, à 2 joueurs : défense / attaque */
function bfCtl(st) {
  const C = {}; for (const t of [0, 1]) { const ms = st.players.filter((p) => bfTeam(p.seat) === t).map((p) => p.seat);
    if (!ms.length) continue; if (ms.length === 1) C[ms[0]] = BF_ROLE[t].slice(); else { C[ms[0]] = BF_ROLE[t].slice(0, 2); C[ms[1]] = BF_ROLE[t].slice(2); } }
  return C;
}
defGame({
  id: 'babyfoot', name: 'Baby-foot', icon: '🥅', cat: 'sports', min: 1, max: 4, target: 1, input: 'raw', padIn: true, layout: 'full', orient: 'landscape', fit: 'center', board: [1600, 900], fixedView: true, noCorners: true, noCount: true, netHz: 40, music: 'sport',
  grad: ['#3fae4a', '#8a5a32'],
  tag: 'Le vrai baby-foot, à 1, 2 ou 4 (et en VR !)',
  how: 'Glisse le doigt vers le haut ou le bas pour faire coulisser tes barres, tape pour frapper (un glissé rapide vers le but adverse = tir puissant). À 2 dans une équipe : l’un tient la défense, l’autre l’attaque (moitié haute ou basse de ton côté). Manette : stick pour glisser, A pour frapper, B pour lever tes joueurs. En VR : serre le bouton latéral près d’une poignée pour attraper la barre, bouge le bras pour la faire coulisser et tourne le poignet pour frapper. Seul : chaque victoire débloque un adversaire plus fort.',
  vr3d: {
    width: 1.2, top: 0.86, rails: false, frame: '#5a3a1e', led: '#ffd84a', wallH: 0.12, goalW: BF.GH,
    area() { return [BF.X0, BF.Y0, BF.X1, BF.Y1]; },
    pieces(st) { return bfPieces(st); },
    handles(st, seat) { const C = bfCtl(st)[seat] || []; return C.map((r) => ({ rod: r, u: BF_RX[r], v: bfTeam(seat) === 0 ? BF.Y1 + 95 : BF.Y0 - 95, off: st.rods[r].off, a: st.rods[r].a })); },
  },
  vrScore(st) { const TH = bfTheme(); return [0, 1].map((t) => { const ms = st.players.filter((p) => bfTeam(p.seat) === t); return { col: TH.t[t][0], emo: ms.length ? ms.map((p) => (p.bot ? '🤖' : p.emo)).join('') : '🤖', score: st.sc ? st.sc[t] : 0, name: ms.length ? ms.map((p) => (p.bot ? 'Robot' : p.name)).join(' & ') : (st.solo ? 'Niveau ' + st.lv : 'Robot') }; }); },
  init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; if (st.solo) st.target = 1e9; },
  round(st) {
    st.rods = BF_RODS.map(() => ({ off: 0, toff: 0, a: 0, av: 0, kick: 0, raise: 0, vy: 0, vr: 0, ta: 0, cd: 0 }));
    st.sc = [0, 0]; st.goals = 5; st.botT = [];
    if (st.solo) { const D = (DB.bf = DB.bf || { lv: 1 }); st.lv = D.lv || 1; st.goals = 3; st.botT = [1]; st.k = Math.min(0.97, 0.28 + st.lv * 0.022); }
    for (const p of st.players) if (p.bot) st.k = st.k || 0.25 + p.bot * 0.22;
    st.k = st.k || 0.6; st._pt = {}; st.padV = {}; st.hint = 4;
    this.serve(st, Math.random() < 0.5 ? 0 : 1);
  },
  serve(st, team) { /* la balle entre par le trou du milieu, côté de l'équipe qui a encaissé */
    const top = Math.random() < 0.5; st.b = { x: BF.X0 + BF.L / 2 + rnd(-40, 40), y: top ? BF.Y0 + 30 : BF.Y1 - 30, vx: (team === 0 ? -1 : 1) * rnd(60, 160), vy: (top ? 1 : -1) * rnd(320, 460), lt: -1 };
    st.wait = 0.9; st.still = 0;
  },
  /* ---------- entrées ---------- */
  readIn(st, raw) {
    const C = bfCtl(st), loc = bfLocal(st);
    for (const ev of raw || []) {
      if (ev.ty === 'pad') { const m = /p(\d)(\d)(\d)$/.exec(ev.id || ''); if (!m) continue; const s = ev.seat >= 0 ? ev.seat : loc[+m[1]]; if (s === undefined || !C[s]) continue;
        const P = (st.padV[s] = st.padV[s] || { v: 0, a: 0, b: 0 }); P.v = ev.y / 100; const a = m[2] === '1', b = m[3] === '1'; if (a && !P.a) this.kick(st, s, 1); P.a = a; P.b = b; for (const r of C[s]) st.rods[r].raise = b ? 1 : 0; continue; }
      if (ev.ty === 'rod') { const r = +String(ev.id).replace(/\D/g, ''); const rod = st.rods[r]; if (!rod) continue; rod.toff = clamp(ev.x, -bfTravel(r), bfTravel(r)); rod.ta = ev.y / 1000; rod.vr = 0.4; continue; }
      const key = (ev.seat >= 0 ? ev.seat : 'l') + ':' + ev.id;
      if (ev.ty === 'd') {
        let s = ev.seat;
        if (s < 0) { const bx = ev.x - (E.FX || 0), by = ev.y - (E.FY || 0), byTeam = [0, 1].map((t) => loc.filter((q) => bfTeam(q) === t)), side = loc.length > 1 && byTeam[0].length && byTeam[1].length ? (bx < 800 ? 0 : 1) : (byTeam[0].length ? 0 : 1), mates = byTeam[side];
          s = mates.length > 1 ? (by < 450 ? mates[1] : mates[0]) : mates[0]; }
        if (s === undefined || !C[s]) continue; st._pt[key] = { s, y: ev.y, x: ev.x, x0: ev.x, y0: ev.y, t0: ev.tm || performance.now() }; continue;
      }
      const q = st._pt[key]; if (!q) continue;
      if (ev.ty === 'm') { const dy = ev.y - q.y; q.y = ev.y; q.x = ev.x; for (const r of C[q.s]) { const rod = st.rods[r]; rod.toff = clamp(rod.toff + dy * 1.15, -bfTravel(r), bfTravel(r)); } }
      if (ev.ty === 'u') { const dt = (ev.tm || performance.now()) - q.t0, dx = (ev.x - q.x0) * (bfTeam(q.s) === 0 ? 1 : -1), mv = Math.hypot(ev.x - q.x0, ev.y - q.y0);
        if (dt < 260 && mv < 28) this.kick(st, q.s, 0.85); else if (dt < 320 && dx > 60) this.kick(st, q.s, Math.min(1.4, 0.8 + dx / 300)); delete st._pt[key]; }
    }
  },
  kick(st, s, pw) { /* frappe : la barre la plus utile (balle juste devant) tourne vite vers l'avant */
    const C = bfCtl(st)[s]; if (!C) return; const t = bfTeam(s), dir = t === 0 ? 1 : -1, b = st.b; let best = null, bd = 1e9;
    for (const r of C) { const dx = (b.x - BF_RX[r]) * dir; const d = dx > -30 && dx < 120 ? Math.abs(dx - 30) : 400 + Math.abs(dx); if (d < bd) { bd = d; best = r; } }
    for (const r of C) { const rod = st.rods[r]; if (rod.cd > 0) continue; if (r === best || bd > 300) { rod.kick = 0.14; rod.pw = pw; rod.cd = 0.25; } }
  },
  /* ---------- robot ---------- */
  bot(st, t, dt, rods) {
    const k = st.k, dir = t === 0 ? 1 : -1, b = st.b; st._be = st._be || [0, 0]; st._bt = (st._bt || 0) - dt; if (st._bt <= 0) { st._bt = 0.35 - k * 0.2; st._be = [rnd(-1, 1) * (1 - k) * 70, rnd(-1, 1) * (1 - k) * 70]; }
    for (const r of rods || BF_ROLE[t]) { const rod = st.rods[r], rx = BF_RX[r];
      let yp = b.y; if (Math.abs(b.vx) > 40 && (rx - b.x) * Math.sign(b.vx) > 0) { const T = (rx - b.x) / b.vx; yp = b.y + b.vy * Math.min(T, 1.2); const lo = BF.Y0 + BF.BR, hi = BF.Y1 - BF.BR, span = hi - lo; let u = (yp - lo) % (2 * span); if (u < 0) u += 2 * span; yp = lo + (u > span ? 2 * span - u : u); }
      yp += st._be[r % 2];
      const n = BF_RODS[r][1]; let bk = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.abs(bfMenY(r, i) + rod.off - yp); if (d < bd) { bd = d; bk = i; } }
      const want = clamp(yp - bfMenY(r, bk), -bfTravel(r), bfTravel(r)), sp = (700 + k * 1700) * dt; rod.toff = rod.off + clamp(want - rod.off, -sp, sp);
      const dx = (b.x - rx) * dir, man = bfMenY(r, bk) + rod.off;
      rod.raise = b.lt === t && dx < -30 && b.vx * dir > 150 ? 1 : 0; /* on lève pour laisser passer le tir d'un coéquipier */
      if (dx > -14 && dx < 68 && Math.abs(b.y - man) < 36 && rod.cd <= 0 && Math.random() < dt * (9 + k * 22)) { rod.kick = 0.14; rod.pw = 0.7 + k * 0.6; rod.cd = 0.45 - k * 0.2; }
    }
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.rods || st.phase !== 'play') return;
    this.readIn(st, raw); st.hint = Math.max(0, st.hint - dt);
    const C = bfCtl(st);
    for (const s in st.padV) { const P = st.padV[s]; if (!C[s] || !P.v) continue; for (const r of C[s]) { const rod = st.rods[r]; rod.toff = clamp(rod.toff + P.v * 1500 * dt, -bfTravel(r), bfTravel(r)); } }
    for (const t of [0, 1]) { const ctl = Object.keys(C).filter((s) => bfTeam(+s) === t); if (!ctl.length) this.bot(st, t, dt); else for (const s of ctl) if (st.players[s] && st.players[s].bot) this.bot(st, t, dt, C[s]); } /* robots : équipe vide (solo) ou joueurs robots */
    /* barres : coulisse et rotation */
    st.rods.forEach((rod, i) => { const dir = BF_RODS[i][0] === 0 ? 1 : -1, o0 = rod.off;
      const sp = 3200 * dt; rod.off += clamp(rod.toff - rod.off, -sp, sp); rod.off = clamp(rod.off, -bfTravel(i), bfTravel(i)); rod.vy = (rod.off - o0) / dt;
      const a0 = rod.a; rod.cd = Math.max(0, rod.cd - dt);
      if (rod.vr > 0) { rod.vr -= dt; const d = bfNorm(rod.ta - rod.a); rod.a += clamp(d, -45 * dt, 45 * dt); } /* VR : le poignet tourne la barre */
      else if (rod.kick > 0) { rod.kick -= dt; rod.a += dir * (22 + 12 * (rod.pw || 1)) * dt; }
      else { const tgt = rod.raise ? -1.45 * dir : 0; rod.a += (bfNorm(tgt - rod.a)) * Math.min(1, dt * 14); }
      rod.a = bfNorm(rod.a); rod.av = bfNorm(rod.a - a0) / dt; });
    if (st.wait > 0) { st.wait -= dt; if (st.wait > 0.4) return; }
    /* balle */
    const b = st.b, R = BF.BR, N = 3, h = dt / N;
    for (let it = 0; it < N; it++) {
      b.x += b.vx * h; b.y += b.vy * h; const f = Math.exp(-0.3 * h); b.vx *= f; b.vy *= f;
      if (b.y < BF.Y0 + R) { b.y = BF.Y0 + R; b.vy = Math.abs(b.vy) * 0.78; } if (b.y > BF.Y1 - R) { b.y = BF.Y1 - R; b.vy = -Math.abs(b.vy) * 0.78; }
      const mouth = Math.abs(b.y - BF.CY) < BF.GH - R * 0.4;
      if (b.x < BF.X0 + R && !mouth) { b.x = BF.X0 + R; b.vx = Math.abs(b.vx) * 0.75; fx('bounce'); } if (b.x > BF.X1 - R && !mouth) { b.x = BF.X1 - R; b.vx = -Math.abs(b.vx) * 0.75; fx('bounce'); }
      if (mouth && (b.x < BF.X0 - R * 0.6 || b.x > BF.X1 + R * 0.6)) { this.goal(st, b.x < BF.X0 ? 1 : 0); return; }
      /* joueurs : pied en bas (|angle| < 1,2) = contact ; le mouvement de la barre donne l'élan */
      st.rods.forEach((rod, i) => { const a = rod.a; if (Math.abs(a) > 1.2) return; const rx = BF_RX[i], [team, n] = BF_RODS[i], mx = rx + Math.sin(a) * BF.FOOT * 0.8, hx = 13 + Math.abs(Math.sin(a)) * 10, hy = 17;
        if (Math.abs(b.x - mx) > hx + R + 4) return;
        for (let k = 0; k < n; k++) { const my = bfMenY(i, k) + rod.off, cx = clamp(b.x, mx - hx, mx + hx), cy = clamp(b.y, my - hy, my + hy); let dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
          if (d >= R) continue; if (d < 0.01) { dx = b.x - rx || 1; dy = 0; d = Math.abs(dx); }
          const nx = dx / d, ny = dy / d; b.x = cx + nx * R; b.y = cy + ny * R;
          const mvx = Math.cos(a) * BF.FOOT * rod.av, mvy = rod.vy, rvx = b.vx - mvx, rvy = b.vy - mvy, vn = rvx * nx + rvy * ny;
          if (vn < 0) { b.vx -= 1.55 * vn * nx; b.vy -= 1.55 * vn * ny; } b.vx += mvx * 0.15; b.vy += mvy * 0.12;
          const sp = Math.hypot(b.vx, b.vy); if (sp > 2900) { b.vx *= 2900 / sp; b.vy *= 2900 / sp; } if (Math.abs(rod.av) > 8) fx(sp > 1500 ? 'shot' : 'hit'); else if (sp > 200) fx('knock');
          b.lt = team; }
      });
    }
    /* balle morte entre deux barres : on la remet en jeu */
    if (Math.hypot(b.vx, b.vy) < 40) { st.still += dt; if (st.still > 1.4) { st.still = 0; const a = rnd(0, TAU); b.vx += Math.cos(a) * 380; b.vy += Math.sin(a) * 380; } } else st.still = 0;
  },
  goal(st, team) {
    st.sc[team]++; fx('goal'); st.flash = { t: 1.6, team };
    st.players.forEach((p) => { p.score = st.sc[bfTeam(p.seat)]; });
    if (st.sc[team] >= st.goals) {
      if (st.solo) { const D = (DB.bf = DB.bf || { lv: 1 }); if (team === 0) { D.lv = Math.max(D.lv || 1, st.lv + 1); saveDB(); win(st, [0], '🥅 Niveau ' + st.lv + ' gagné ' + st.sc[0] + '-' + st.sc[1] + ' ! Adversaire suivant plus fort', 3, false); } else win(st, [], 'Perdu ' + st.sc[0] + '-' + st.sc[1] + '… on rejoue le niveau ' + st.lv, 3, false); return; }
      const ws = st.players.filter((p) => bfTeam(p.seat) === team).map((p) => p.seat); win(st, ws, (team === 0 ? 'Les Rouges' : 'Les Bleus') + ' gagnent ' + st.sc[team] + '-' + st.sc[1 - team] + ' !', 3, true); return; }
    this.serve(st, 1 - team); st.wait = 1.6;
  },
  /* ---------- dessin ---------- */
  draw(c, st) {
    const TH = bfTheme(), T = performance.now() / 1000;
    bgGrad(c, '#2a2238', '#120e1c');
    /* meuble en bois */
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, TH.wood[0]); g.addColorStop(1, TH.wood[1]); c.fillStyle = g; rr(c, BF.X0 - 60, BF.Y0 - 34, BF.L + 120, BF.W + 68, 22); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(BF.X0 - 55, BF.Y0 - 30 + i * 6); c.lineTo(BF.X1 + 55, BF.Y0 - 30 + i * 6 + 2); c.stroke(); }
    /* buts */
    for (const s of [0, 1]) { const x = s === 0 ? BF.X0 - 44 : BF.X1; c.fillStyle = '#111'; c.fillRect(x, BF.CY - BF.GH, 44, BF.GH * 2); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let y = BF.CY - BF.GH; y <= BF.CY + BF.GH; y += 14) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 44, y); c.stroke(); } if (st.flash && st.flash.t > 0 && st.flash.team !== s) { c.fillStyle = `rgba(255,216,74,${st.flash.t / 2})`; c.fillRect(x, BF.CY - BF.GH, 44, BF.GH * 2); } }
    /* tapis */
    const fg = c.createLinearGradient(0, BF.Y0, 0, BF.Y1); fg.addColorStop(0, TH.felt[0]); fg.addColorStop(1, TH.felt[1]); c.fillStyle = fg; c.fillRect(BF.X0, BF.Y0, BF.L, BF.W);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 12; i++) if (i % 2) c.fillRect(BF.X0 + i * BF.L / 12, BF.Y0, BF.L / 12, BF.W);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.strokeRect(BF.X0 + 4, BF.Y0 + 4, BF.L - 8, BF.W - 8);
    c.beginPath(); c.moveTo(BF.X0 + BF.L / 2, BF.Y0); c.lineTo(BF.X0 + BF.L / 2, BF.Y1); c.stroke(); c.beginPath(); c.arc(BF.X0 + BF.L / 2, BF.CY, 90, 0, TAU); c.stroke();
    for (const s of [0, 1]) { const x = s === 0 ? BF.X0 : BF.X1, d = s === 0 ? 1 : -1; c.strokeRect(Math.min(x, x + d * 110), BF.CY - 170, 110, 340); c.strokeRect(Math.min(x, x + d * 45), BF.CY - 120, 45, 240); }
    /* trous de remise en jeu */
    for (const y of [BF.Y0 - 17, BF.Y1 + 17]) { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(BF.X0 + BF.L / 2, y, 13, 0, TAU); c.fill(); }
    if (!st.rods) return;
    if (!E.vr3d) {
      const b = st.b;
      /* ombre de la balle puis balle (sous les barres) */
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 6, b.y + 7, BF.BR, BF.BR * 0.8, 0, 0, TAU); c.fill();
      const bg = c.createRadialGradient(b.x - 7, b.y - 7, 3, b.x, b.y, BF.BR); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#cfd6de'); c.fillStyle = bg; c.beginPath(); c.arc(b.x, b.y, BF.BR, 0, TAU); c.fill();
      /* barres, poignées et joueurs */
      st.rods.forEach((rod, i) => { const [team, n] = BF_RODS[i], x = BF_RX[i], col = TH.t[team], a = rod.a, sa = Math.sin(a), ca = Math.cos(a);
        const rg = c.createLinearGradient(x - 7, 0, x + 7, 0); rg.addColorStop(0, '#8a939e'); rg.addColorStop(0.5, '#f4f7fb'); rg.addColorStop(1, '#6a737e'); c.fillStyle = rg; const tv = bfTravel(i); c.fillRect(x - 6, BF.Y0 - 60 + (rod.off - tv) * 0.2, 12, BF.W + 120 + tv * 0.4);
        const hy = team === 0 ? BF.Y1 + 18 + (rod.off + tv) * 0.2 : BF.Y0 - 18 - 64 + (rod.off - tv) * 0.2; /* la poignée reste dehors, son déplacement montre la position de la barre */ c.fillStyle = '#1c1c22'; rr(c, x - 13, hy, 26, 64, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - 9, hy + 6, 4, 52);
        for (let k = 0; k < n; k++) { const y = bfMenY(i, k) + rod.off;
          if (Math.abs(a) < 1.6) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + sa * BF.FOOT * 0.9 + 5, y + 5, 14, 16, 0, 0, TAU); c.fill(); }
          c.fillStyle = '#111'; rr(c, Math.min(x, x + sa * BF.FOOT * 1.1) - 9, y - 13, Math.abs(sa * BF.FOOT * 1.1) + 18, 26, 9); c.fill(); /* chaussures */
          c.fillStyle = col[1]; rr(c, Math.min(x, x + sa * BF.FOOT) - 10, y - 15, Math.abs(sa * BF.FOOT) + 20, 30, 10); c.fill(); /* jambes */
          c.fillStyle = col[0]; rr(c, x - 17 + sa * 7, y - 25, 34, 50, 11); c.fill(); /* buste */
          c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 12 + sa * 7, y - 20, 7, 40); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 6 + sa * 7, y - 20, 6, 40);
          c.fillStyle = '#f2c79a'; c.beginPath(); c.arc(x - sa * 8, y, 13 * (0.7 + 0.3 * Math.abs(ca)), 0, TAU); c.fill(); /* tête */
          c.fillStyle = '#3a2418'; c.beginPath(); c.arc(x - sa * 8 - 2, y, 9 * (0.7 + 0.3 * Math.abs(ca)), -1.2, 1.2); c.fill(); } });
    }
    /* score */
    c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of [0, 1]) { const x = t === 0 ? 85 : 1515; c.fillStyle = 'rgba(10,12,24,.78)'; rr(c, x - 55, 380, 110, 140, 26); c.fill(); c.fillStyle = TH.t[t][0]; c.beginPath(); c.arc(x, 415, 16, 0, TAU); c.fill(); c.font = `900 64px ${FONT}`; c.fillStyle = '#fff'; c.fillText(String(st.sc[t]), x, 475); }
    if (st.solo) { c.font = `800 26px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('Niveau ' + st.lv, 85, 560); }
    if (st.hint > 0 && st.phase === 'play' && !E.xr) { c.globalAlpha = Math.min(1, st.hint); say(c, '👆 Glisse pour bouger · Tape pour tirer', 0, 34, '#fff', { box: 'rgba(0,0,0,.55)' }); c.globalAlpha = 1; }
    if (st.flash && st.flash.t > 0) { st.flash.t -= 1 / 60; if (st.flash.t > 0.4) say(c, 'BUT !', -40, 120 * (1 + (1.6 - st.flash.t) * 0.2), TH.t[st.flash.team][0]); }
  },
});
/* pièces 3D (VR) : barres chromées, poignées, joueurs qui pivotent autour de la barre, balle */
function bfPieces(st) {
  const out = [], TH = bfTheme(); if (!st.rods) return out; const b = st.b;
  out.push({ t: 'sph', u: b.x, v: b.y, r: 0.017, mt: 1, c: '#f4f6f8' });
  st.rods.forEach((rod, i) => { const [team, n] = BF_RODS[i], x = BF_RX[i], col = TH.t[team], a = rod.a, py = 0.075;
    const far = BF.Y0 - 140 + rod.off; out.push({ t: 'cyl', u: x, v: far, r: 0.0075, mt: 1, hb: BF.W + 280, z: py, rx: Math.PI / 2, c: '#dfe5ec', sh: false });
    const hv = team === 0 ? BF.Y1 + 120 + rod.off : BF.Y0 - 120 - 120 + rod.off; out.push({ t: 'cyl', u: x, v: hv, r: 0.016, mt: 1, h: 0.11, z: py, rx: Math.PI / 2, c: '#18181e', sh: false, grab: i });
    for (const yb of [BF.Y0 + 6 + rod.off, BF.Y1 - 6 + rod.off]) out.push({ t: 'cyl', u: x, v: yb - 8, r: 0.013, mt: 1, h: 0.012, z: py, rx: Math.PI / 2, c: '#222', sh: false });
    for (let k = 0; k < n; k++) { const y = bfMenY(i, k) + rod.off, P = { u: x, v: y, py, rz: a, mt: 1, sh: false };
      out.push(Object.assign({ t: 'box', w: 0.026, d: 0.02, h: 0.05, oy: -0.032, c: col[0] }, P)); /* buste (traversé par la barre) */
      out.push(Object.assign({ t: 'box', w: 0.018, d: 0.03, h: 0.042, oy: -0.075, c: col[1] }, P)); /* jambes */
      out.push(Object.assign({ t: 'box', w: 0.03, d: 0.03, h: 0.012, oy: -0.078, ox: 0.007, c: '#111' }, P)); /* pieds */
      out.push(Object.assign({ t: 'sph', r: 0.012, oy: 0.012, c: '#f2c79a' }, P)); /* tête */
      out.push(Object.assign({ t: 'sph', r: 0.0125, sy: 0.55, oy: 0.019, c: '#3a2418' }, P)); /* cheveux */
      out.push({ t: 'shadow', u: x + Math.sin(a) * 30, v: y, r: 16 }); }
  });
  return out;
}
