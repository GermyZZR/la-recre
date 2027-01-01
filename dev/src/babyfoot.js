/* ---------- BABY-FOOT ----------
   Table réelle : terrain 120 × 68 cm, 8 barres (gardien 1, défense 2, attaque adverse 3, milieu 5…),
   balle de 3,4 cm. Sur téléphone : on glisse pour bouger ses barres, on tape pour frapper.
   À la manette : stick = glisser, A = frapper, B = lever les joueurs.
   En VR : on attrape la poignée d'une barre (grip), le bras la fait coulisser, le poignet la fait tourner. */
const BF = { X0: 200, X1: 1400, Y0: 110, Y1: 790, BR: 18, GH: 105, FOOT: 52, CORN: 42 }; /* 1 unité ≈ 1 mm : terrain 1200 × 680 */
BF.L = BF.X1 - BF.X0; BF.W = BF.Y1 - BF.Y0; BF.CY = (BF.Y0 + BF.Y1) / 2;
/* barres de gauche à droite : [équipe, joueurs, écart] ; l'équipe 0 défend le but de gauche */
const BF_RODS = [[0, 1, 0], [0, 2, 240], [1, 3, 185], [0, 5, 120], [1, 5, 120], [0, 3, 185], [1, 2, 240], [1, 1, 0]];
const BF_RX = BF_RODS.map((r, i) => BF.X0 + 95 + i * ((BF.L - 190) / 7));
const BF_ROLE = [[0, 1, 3, 5], [7, 6, 4, 2]]; /* barres de chaque équipe, de l'arrière vers l'avant */
const BF_THEME = {
  def: { wood: ['#8a5a32', '#5a3a1e'], felt: ['#5aaa8e', '#4a9479'], t: [['#d8262e', '#ffffff', '#ffffff'], ['#f4d23c', '#1f4fa8', '#1f4fa8']] },
  noel: { wood: ['#7a2a24', '#4a1612'], felt: ['#5aaa8e', '#4a9479'], t: [['#e63946', '#ffffff'], ['#1f8a4c', '#ffd84a']] },
  nouvelan: { wood: ['#3a2a50', '#1e1430'], felt: ['#5aaa8e', '#4a9479'], t: [['#ffd84a', '#7a5a10'], ['#4d7bff', '#1a2f7a']] },
  hiver: { wood: ['#a8b8c8', '#6a7a8a'], felt: ['#5aaa8e', '#4a9479'], t: [['#e63946', '#8f1d26'], ['#2f6fdf', '#183e86']] },
  halloween: { wood: ['#3a2440', '#1e1224'], felt: ['#5aaa8e', '#4a9479'], t: [['#ff8a1e', '#5a2a08'], ['#8a4fd6', '#2a1060']] },
  ete: { wood: ['#c89a5a', '#8a6a3a'], felt: ['#5aaa8e', '#4a9479'], t: [['#ff6a3a', '#8a2a10'], ['#1ec0d8', '#0a5a6a']] },
  automne: { wood: ['#7a4a24', '#4a2a12'], felt: ['#5aaa8e', '#4a9479'], t: [['#d8642a', '#6a2a10'], ['#e0b02a', '#6a5010']] },
  printemps: { wood: ['#a07a50', '#6a4a2a'], felt: ['#5aaa8e', '#4a9479'], t: [['#ff6fa8', '#8a2050'], ['#7ad0ff', '#1a5a8a']] },
  valentin: { wood: ['#7a2a40', '#4a1424'], felt: ['#5aaa8e', '#4a9479'], t: [['#ff4d8a', '#8a1040'], ['#ffffff', '#c8a0b0']] },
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
  how: 'Glisse le doigt vers le haut ou le bas pour faire coulisser tes barres, tape pour frapper (un glissé rapide vers le but adverse = tir puissant). À 2 dans une équipe : l’un tient la défense, l’autre l’attaque (moitié haute ou basse de ton côté). Appui long : ton joueur bascule en arrière et coince la balle sous son talon (la « pince »), relâche pour tirer. Manette : stick pour glisser, A pour frapper, B maintenu pour bloquer la balle (relâche = tir). En VR : serre le bouton latéral près d’une poignée pour attraper la barre, bouge le bras pour la faire coulisser et tourne le poignet pour frapper ; incline le joueur en arrière pour bloquer la balle sous le talon (pince) ou en avant pour la bloquer sous la pointe (marteau). Seul : chaque victoire débloque un adversaire plus fort.',
  vr3d: {
    world(X) { /* adversaire(s) debout de l'autre côté, mains sur les poignées */
      const st = E.st; if (!st || !st.players) return; const hum = st.players.find((p) => !p.bot); if (!hum) return; const m = vr3dMap(); let opp = st.players.filter((p) => TEAM(p.seat) !== TEAM(hum.seat)); if (!opp.length) opp = [{ seat: 1 }]; /* en solo : le robot du niveau */
      opp.forEach((p, i) => vrOpponent(X, p.seat, opp.length > 1 ? (i ? 0.42 : -0.42) : 0, VR.fy, m.zc - m.d / 2 - 0.55, 0, { arms: 'forward', armL: Math.sin(E.st.t || 0) * 0.05 })); },
    help: ['✊ Grip sur une poignée : prendre la barre', '💪 Bras : faire glisser · poignet : tourner', '🦶 Pied incliné sur la balle : pince ou marteau'],
    width: 1.2, top: 0.86, rails: false, noCabinet: true, castShadows: true, /* meuble « bistrot » en hêtre massif, fourni par bfPieces */
    area() { return [BF.X0, BF.Y0, BF.X1, BF.Y1]; },
    pieces(st) { return bfPieces(st); },
    handles(st, seat) { const C = bfCtl(st)[seat] || []; return C.map((r) => ({ rod: r, u: BF_RX[r], v: bfTeam(seat) === 0 ? BF.Y1 + 95 : BF.Y0 - 95, off: st.rods[r].off, a: st.rods[r].a })); },
  },
  vrScore(st) { const TH = bfTheme(); return [0, 1].map((t) => { const ms = st.players.filter((p) => bfTeam(p.seat) === t); return { col: TH.t[t][0], emo: ms.length ? ms.map((p) => (p.bot ? '🤖' : p.emo)).join('') : '🤖', score: st.sc ? st.sc[t] : 0, name: ms.length ? ms.map((p) => (p.bot ? 'Robot' : p.name)).join(' & ') : (st.solo ? 'Niveau ' + st.lv : 'Robot') }; }); },
  init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; if (st.solo) st.target = 1e9; },
  round(st) {
    st.rods = BF_RODS.map(() => ({ off: 0, toff: 0, a: 0, av: 0, kick: 0, raise: 0, hold: 0, vy: 0, vr: 0, ta: 0, cd: 0 })); st.pin = null;
    st.sc = [0, 0]; st.goals = 5; st.botT = [];
    if (st.solo) { const D = (DB.bf = DB.bf || { lv: 1 }); st.lv = D.lv || 1; st.goals = 3; st.botT = [1]; st.k = Math.min(0.97, 0.28 + st.lv * 0.022); }
    for (const p of st.players) if (p.bot) st.k = st.k || 0.25 + p.bot * 0.22;
    st.k = st.k || 0.6; st._pt = {}; st.padV = {}; st.hint = 4;
    this.serve(st, Math.random() < 0.5 ? 0 : 1);
  },
  serve(st, team) { st.pin = null; /* la balle entre par le trou du milieu, côté de l'équipe qui a encaissé */
    const top = Math.random() < 0.5; st.b = { x: BF.X0 + BF.L / 2 + rnd(-40, 40), y: top ? BF.Y0 + 30 : BF.Y1 - 30, vx: (team === 0 ? -1 : 1) * rnd(60, 160), vy: (top ? 1 : -1) * rnd(320, 460), lt: -1 };
    st.wait = 0.9; st.still = 0;
  },
  /* ---------- entrées ---------- */
  readIn(st, raw) {
    const C = bfCtl(st), loc = bfLocal(st);
    for (const ev of raw || []) {
      if (ev.ty === 'pad') { const m = /p(\d)(\d)(\d)$/.exec(ev.id || ''); if (!m) continue; const s = ev.seat >= 0 ? ev.seat : loc[+m[1]]; if (s === undefined || !C[s]) continue;
        const P = (st.padV[s] = st.padV[s] || { v: 0, a: 0, b: 0 }); P.v = ev.y / 100; const a = m[2] === '1', b = m[3] === '1'; if (a && !P.a) this.kick(st, s, 1); if (!b && P.b) this.kick(st, s, 1.1); P.a = a; P.b = b; for (const r of C[s]) { st.rods[r].hold = b ? 1 : 0; st.rods[r].hd = -1; } continue; } /* manette : B maintenu = pince, relâché = tir */
      if (ev.ty === 'rod') { const r = +String(ev.id).replace(/\D/g, ''); const rod = st.rods[r]; if (!rod) continue; rod.toff = clamp(ev.x, -bfTravel(r), bfTravel(r)); rod.ta = ev.y / 1000; rod.vr = 0.4; continue; }
      const key = (ev.seat >= 0 ? ev.seat : 'l') + ':' + ev.id;
      if (ev.ty === 'd') {
        let s = ev.seat;
        if (s < 0) { const bx = ev.x - (E.FX || 0), by = ev.y - (E.FY || 0), byTeam = [0, 1].map((t) => loc.filter((q) => bfTeam(q) === t)), side = loc.length > 1 && byTeam[0].length && byTeam[1].length ? (bx < 800 ? 0 : 1) : (byTeam[0].length ? 0 : 1), mates = byTeam[side];
          s = mates.length > 1 ? (by < 450 ? mates[1] : mates[0]) : mates[0]; }
        if (s === undefined || !C[s]) continue; st._pt[key] = { s, y: ev.y, x: ev.x, x0: ev.x, y0: ev.y, t0: ev.tm || performance.now(), hold: 0 }; continue;
      }
      const q = st._pt[key]; if (!q) continue;
      if (ev.ty === 'm') { const dy = ev.y - q.y; q.y = ev.y; q.x = ev.x; for (const r of C[q.s]) { const rod = st.rods[r]; rod.toff = clamp(rod.toff + dy * 1.15, -bfTravel(r), bfTravel(r)); } }
      if (ev.ty === 'u') { const dt = (ev.tm || performance.now()) - q.t0, dx = (ev.x - q.x0) * (bfTeam(q.s) === 0 ? 1 : -1), mv = Math.hypot(ev.x - q.x0, ev.y - q.y0);
        for (const r of C[q.s]) st.rods[r].hold = 0;
        if (q.hold) this.kick(st, q.s, 1.1); /* on relâche la pince : tir */ else if (dt < 260 && mv < 28) this.kick(st, q.s, 0.85); else if (dt < 320 && dx > 60) this.kick(st, q.s, Math.min(1.25, 0.8 + dx / 300)); delete st._pt[key]; }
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
      if (st.pin && st.pin.r === r) { rod.hold = 1; rod._pt = (rod._pt || 0) + dt; if (rod._pt === dt) rod._aim = rnd(-1, 1) * 60; rod.toff = clamp(rod.off + clamp(rod._aim * (1 - k * 0.3), -6, 6), -bfTravel(r), bfTravel(r)); if (rod._pt > 0.5 + rnd(0, 0.9) * (1 - k)) { rod.hold = 0; rod._pt = 0; rod.kick = 0.14; rod.pw = 0.9 + k * 0.4; rod.cd = 0.3; } continue; } /* le robot coince la balle, vise, puis tire */
      if (rod._hw > 0) { rod._hw -= dt; rod.hold = 1; if (rod._hw <= 0) rod.hold = 0; continue; } rod.hold = 0;
      const slow = Math.hypot(b.vx, b.vy) < 380, adx = Math.abs(dx);
      if (slow && adx > 40 && adx < 90 && Math.abs(b.y - man) < 26 && rod.cd <= 0 && Math.random() < dt * (3 + k * 10)) { rod.hold = 1; rod.hd = dx < 0 ? -1 : 1; rod._hw = 0.7; continue; } /* pince (balle derrière) ou marteau (balle devant) */
      if (dx > -14 && dx < 68 && Math.abs(b.y - man) < 36 && rod.cd <= 0 && Math.random() < dt * (9 + k * 22)) { { rod.kick = 0.14; rod.pw = 0.7 + k * 0.6; rod.cd = 0.45 - k * 0.2; } }
    }
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.rods || st.phase !== 'play') return;
    this.readIn(st, raw); st.hint = Math.max(0, st.hint - dt);
    const C = bfCtl(st);
    { const now = performance.now(); for (const key in st._pt) { const q = st._pt[key]; if (!q.hold && now - q.t0 > 280 && Math.hypot(q.x - q.x0, q.y - q.y0) < 40 && C[q.s]) { q.hold = 1; for (const r of C[q.s]) { st.rods[r].hold = 1; st.rods[r].hd = -1; } } } } /* appui long : pince */
    for (const s in st.padV) { const P = st.padV[s]; if (!C[s] || !P.v) continue; for (const r of C[s]) { const rod = st.rods[r]; rod.toff = clamp(rod.toff + P.v * 1500 * dt, -bfTravel(r), bfTravel(r)); } }
    for (const t of [0, 1]) { const ctl = Object.keys(C).filter((s) => bfTeam(+s) === t); if (!ctl.length) this.bot(st, t, dt); else for (const s of ctl) if (st.players[s] && st.players[s].bot) this.bot(st, t, dt, C[s]); } /* robots : équipe vide (solo) ou joueurs robots */
    /* barres : coulisse et rotation */
    st.rods.forEach((rod, i) => { const dir = BF_RODS[i][0] === 0 ? 1 : -1, o0 = rod.off;
      const sp = 3200 * dt; rod.off += clamp(rod.toff - rod.off, -sp, sp); rod.off = clamp(rod.off, -bfTravel(i), bfTravel(i)); rod.vy = (rod.off - o0) / dt;
      const a0 = rod.a; rod.cd = Math.max(0, rod.cd - dt);
      if (rod.vr > 0) { rod.vr -= dt; const d = bfNorm(rod.ta - rod.a); rod.a += clamp(d, -45 * dt, 45 * dt); } /* VR : le poignet tourne la barre */
      else if (rod.kick > 0) { rod.kick -= dt; rod.a += dir * (14 + 9 * (rod.pw || 1)) * dt; }
      else { const tgt = rod.raise ? -1.45 * dir : rod.hold ? ((rod.hd || -1) < 0 ? -1.08 : 1.0) * dir : 0; /* pince : le joueur bascule en arrière, la balle sous le talon */ rod.a += (bfNorm(tgt - rod.a)) * Math.min(1, dt * 14); }
      rod.a = bfNorm(rod.a); rod.av = bfNorm(rod.a - a0) / dt; });
    if (st.wait > 0) { st.wait -= dt; if (st.wait > 0.4) return; }
    /* balle */
    const b = st.b, R = BF.BR, N = 3, h = dt / N;
    for (let it = 0; it < N; it++) {
      if (st.pin) { const P = st.pin, rod = st.rods[P.r], an = bfNorm(rod.a), sg = Math.sign(an) || 1, tx = BF_RX[P.r] + sg * (sg === (BF_RODS[P.r][0] === 0 ? 1 : -1) ? 62 : 67), ty = bfMenY(P.r, P.k) + rod.off; /* la balle est coincée SOUS la chaussure (talon en pince, pointe en marteau) */
        if (Math.abs(an) < 0.7 || Math.abs(an) > 1.28 || Math.abs(rod.av) > 13) { st.pin = null; b.vx = rod.av * Math.cos(an) * BF.FOOT * 0.8; b.vy = rod.vy * 0.6; } /* la pince s'ouvre (ou on tire) */
        else { b.vx = (tx - b.x) / h * 0.5; b.vy = (ty - b.y) / h * 0.5; b.x += b.vx * h; b.y += b.vy * h; st.pinT = (st.pinT || 0) + h; continue; } }
      b.x += b.vx * h; b.y += b.vy * h; { const sp = Math.hypot(b.vx, b.vy); if (sp > 1) { const dec = Math.min(sp, 260 * h), f = Math.exp(-0.35 * h) * (sp - dec) / sp; b.vx *= f; b.vy *= f; } } /* roulement sur le tapis : la balle ralentit vraiment */
      if (b.y < BF.Y0 + R) { b.y = BF.Y0 + R; b.vy = Math.abs(b.vy) * 0.6; b.vx *= 0.92; } if (b.y > BF.Y1 - R) { b.y = BF.Y1 - R; b.vy = -Math.abs(b.vy) * 0.6; b.vx *= 0.92; }
      for (const [cx, cy, sx, sy] of [[BF.X0, BF.Y0, 1, 1], [BF.X1, BF.Y0, -1, 1], [BF.X0, BF.Y1, 1, -1], [BF.X1, BF.Y1, -1, -1]]) { /* coins biseautés */
        const u = (b.x - cx) * sx, v = (b.y - cy) * sy, lim = BF.CORN + R * 1.414; if (u + v < lim && u >= 0 && v >= 0) { const nx = sx / 1.414, ny = sy / 1.414, d = (lim - u - v) / 1.414; b.x += nx * d; b.y += ny * d; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; } } }
      const mouth = Math.abs(b.y - BF.CY) < BF.GH - R * 0.4;
      if (b.x < BF.X0 + R && !mouth) { b.x = BF.X0 + R; b.vx = Math.abs(b.vx) * 0.6; fx('bounce'); } if (b.x > BF.X1 - R && !mouth) { b.x = BF.X1 - R; b.vx = -Math.abs(b.vx) * 0.6; fx('bounce'); }
      if (mouth && (b.x < BF.X0 - R * 0.6 || b.x > BF.X1 + R * 0.6)) { this.goal(st, b.x < BF.X0 ? 1 : 0); return; }
      /* joueurs : pied en bas (|angle| < 1,2) = contact ; le mouvement de la barre donne l'élan */
      st.rods.forEach((rod, i) => { const a = bfNorm(rod.a), ca = Math.cos(a); if (ca < 0.28) return; const high = ca < 41 / 80; /* au-delà : jambes trop levées, la balle passe dessous (sauf pince/marteau) */
        const rx = BF_RX[i], [team, n] = BF_RODS[i], ta = Math.tan(a), x1 = rx + ta * 41, x2 = rx + Math.sin(a) * Math.min(80, 75 / ca), mx = (x1 + x2) / 2, hx = Math.abs(x2 - x1) / 2 + 11, hy = 14; /* jambes et crampons à hauteur de balle */
        if (Math.abs(b.x - mx) > hx + R + 4) return;
        for (let k = 0; k < n; k++) { const my = bfMenY(i, k) + rod.off, cx = clamp(b.x, mx - hx, mx + hx), cy = clamp(b.y, my - hy, my + hy); let dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
          if (d >= R + 3) continue;
          { const an = a; if (Math.abs(an) > 0.65 && Math.abs(an) < 1.25 && Math.abs(rod.av) < 12 && Math.abs(Math.abs(b.x - rx) - 65) < 22 && Math.hypot(b.vx - rod.av * Math.cos(an) * BF.FOOT, b.vy - rod.vy) < 1100 && Math.abs(b.y - my) < 24 && (b.x - rx) * Math.sign(an) > 0) { st.pin = { r: i, k }; st.pinT = 0; b.lt = team; fx('knock'); vrRodHaptic(i, 0.7, 40); return; } } /* pince / marteau : la balle est coincée sous le pied */
          if (high || d >= R) continue; if (d < 0.01) { dx = b.x - rx || 1; dy = 0; d = Math.abs(dx); }
          const nx = dx / d, ny = dy / d; b.x = cx + nx * R; b.y = cy + ny * R;
          const mvx = ca * 60 * rod.av, mvy = rod.vy, rvx = b.vx - mvx, rvy = b.vy - mvy, vn = rvx * nx + rvy * ny;
          if (vn < 0) { b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; } b.vx += mvx * 0.08; b.vy += mvy * 0.1; vrRodHaptic(i, Math.min(1, 0.2 + Math.abs(vn) / 1500), 25);
          const sp = Math.hypot(b.vx, b.vy); if (sp > 2300) { b.vx *= 2300 / sp; b.vy *= 2300 / sp; } if (Math.abs(rod.av) > 8) fx(sp > 1500 ? 'shot' : 'hit'); else if (sp > 200) fx('knock');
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
    /* meuble en hêtre massif façon bistrot : rebords arrondis, veinage, coins biseautés */
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, BF.X0 - 58, BF.Y0 - 30, BF.L + 128, BF.W + 72, 30); c.fill();
    if (!this._wp) { try { this._wp = c.createPattern(woodColorCanvas('#e8b47a', '#9a6232'), 'repeat'); } catch (e) {} }
    c.save(); rr(c, BF.X0 - 64, BF.Y0 - 38, BF.L + 128, BF.W + 76, 30); c.clip(); c.fillStyle = this._wp || '#c88f55'; c.translate(BF.X0 - 64, BF.Y0 - 38); c.scale(0.9, 0.35); c.fillRect(0, 0, (BF.L + 128) / 0.9, (BF.W + 76) / 0.35); c.restore();
    { const g = c.createLinearGradient(0, BF.Y0 - 40, 0, BF.Y1 + 40); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; rr(c, BF.X0 - 64, BF.Y0 - 38, BF.L + 128, BF.W + 76, 30); c.fill(); }
    c.strokeStyle = '#d42a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(BF.X0 - 40, BF.Y0 - 34); c.lineTo(BF.X1 + 40, BF.Y0 - 34); c.moveTo(BF.X0 - 40, BF.Y1 + 34); c.lineTo(BF.X1 + 40, BF.Y1 + 34); c.stroke(); /* liseré rouge des flancs */
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(BF.X0 - 6, BF.Y0 - 6, BF.L + 12, BF.W + 12);
    /* buts */
    for (const s of [0, 1]) { const x = s === 0 ? BF.X0 - 44 : BF.X1; c.fillStyle = '#111'; c.fillRect(x, BF.CY - BF.GH, 44, BF.GH * 2); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let y = BF.CY - BF.GH; y <= BF.CY + BF.GH; y += 14) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 44, y); c.stroke(); } if (st.flash && st.flash.t > 0 && st.flash.team !== s) { c.fillStyle = `rgba(255,216,74,${st.flash.t / 2})`; c.fillRect(x, BF.CY - BF.GH, 44, BF.GH * 2); } }
    /* tapis */
    const fg = c.createLinearGradient(0, BF.Y0, 0, BF.Y1); fg.addColorStop(0, TH.felt[0]); fg.addColorStop(1, TH.felt[1]); c.fillStyle = fg; c.fillRect(BF.X0, BF.Y0, BF.L, BF.W);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 12; i++) if (i % 2) c.fillRect(BF.X0 + i * BF.L / 12, BF.Y0, BF.L / 12, BF.W);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.strokeRect(BF.X0 + 4, BF.Y0 + 4, BF.L - 8, BF.W - 8);
    for (const [cx, cy, sx, sy] of [[BF.X0, BF.Y0, 1, 1], [BF.X1, BF.Y0, -1, 1], [BF.X0, BF.Y1, 1, -1], [BF.X1, BF.Y1, -1, -1]]) { c.fillStyle = '#b8803f'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + sx * BF.CORN * 1.4, cy); c.lineTo(cx, cy + sy * BF.CORN * 1.4); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,235,200,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + sx * BF.CORN * 1.4, cy); c.lineTo(cx, cy + sy * BF.CORN * 1.4); c.stroke(); }
    /* bouliers de score sur les bords d'extrémité */
    for (const t of [0, 1]) { const x = t === 0 ? BF.X0 - 34 : BF.X1 + 34; c.strokeStyle = '#e8edf2'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, BF.Y0 + 20); c.lineTo(x, BF.Y0 + 230); c.stroke(); for (let k = 0; k < 10; k++) { const on = k < (st.sc ? st.sc[t] : 0), y = on ? BF.Y0 + 30 + k * 17 : BF.Y0 + 230 - (9 - k) * 17 - 10; c.fillStyle = on ? TH.t[t][0] : '#f1e6d2'; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); } }
    c.beginPath(); c.moveTo(BF.X0 + BF.L / 2, BF.Y0); c.lineTo(BF.X0 + BF.L / 2, BF.Y1); c.stroke(); c.beginPath(); c.arc(BF.X0 + BF.L / 2, BF.CY, 90, 0, TAU); c.stroke();
    for (const s of [0, 1]) { const x = s === 0 ? BF.X0 : BF.X1, d = s === 0 ? 1 : -1; c.strokeRect(Math.min(x, x + d * 110), BF.CY - 170, 110, 340); c.strokeRect(Math.min(x, x + d * 45), BF.CY - 120, 45, 240); }
    /* trous de remise en jeu */
    for (const y of [BF.Y0 - 17, BF.Y1 + 17]) { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(BF.X0 + BF.L / 2, y, 13, 0, TAU); c.fill(); }
    if (!st.rods) return;
    if (!E.vr3d) {
      const b = st.b;
      /* ombre de la balle puis balle (sous les barres) */
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 6, b.y + 7, BF.BR, BF.BR * 0.8, 0, 0, TAU); c.fill();
      const bg = c.createRadialGradient(b.x - 6, b.y - 6, 3, b.x, b.y, BF.BR); bg.addColorStop(0, '#e0b07a'); bg.addColorStop(1, '#9a6a3a'); c.fillStyle = bg; c.beginPath(); c.arc(b.x, b.y, BF.BR, 0, TAU); c.fill(); c.fillStyle = 'rgba(90,50,20,.45)'; for (let q = 0; q < 9; q++) { const aa = q * 2.4, rr2 = (q % 3 + 1) * 4.5; c.fillRect(b.x + Math.cos(aa) * rr2, b.y + Math.sin(aa) * rr2, 2, 2); } /* liège */
      /* barres, poignées et joueurs */
      st.rods.forEach((rod, i) => { const [team, n] = BF_RODS[i], x = BF_RX[i], col = TH.t[team], a = rod.a, sa = Math.sin(a), ca = Math.cos(a);
        const rg = c.createLinearGradient(x - 7, 0, x + 7, 0); rg.addColorStop(0, '#8a939e'); rg.addColorStop(0.5, '#f4f7fb'); rg.addColorStop(1, '#6a737e'); c.fillStyle = rg; const tv = bfTravel(i); c.fillRect(x - 6, BF.Y0 - 60 + (rod.off - tv) * 0.2, 12, BF.W + 120 + tv * 0.4);
        const hy = team === 0 ? BF.Y1 + 18 + (rod.off + tv) * 0.2 : BF.Y0 - 18 - 64 + (rod.off - tv) * 0.2; /* la poignée reste dehors, son déplacement montre la position de la barre */ const hg = c.createLinearGradient(x - 13, 0, x + 13, 0); hg.addColorStop(0, '#1e120a'); hg.addColorStop(0.45, '#6a4228'); hg.addColorStop(1, '#1a0e08'); c.fillStyle = hg; rr(c, x - 14, hy, 28, 64, 13); c.fill(); c.fillStyle = '#dfe4ea'; c.fillRect(x - 11, team === 0 ? hy - 8 : hy + 64, 22, 8);
        for (let k = 0; k < n; k++) { const y = bfMenY(i, k) + rod.off;
          if (Math.abs(a) < 1.6) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + sa * BF.FOOT * 0.9 + 5, y + 5, 14, 16, 0, 0, TAU); c.fill(); }
          const fx2 = x + sa * BF.FOOT * 1.05; c.fillStyle = '#16161a'; rr(c, Math.min(x, fx2) - 8, y - 12, Math.abs(fx2 - x) + 16, 24, 9); c.fill(); /* chaussures */
          c.fillStyle = col[2] || '#f4f0e8'; rr(c, Math.min(x, x + sa * BF.FOOT * 0.7) - 11, y - 15, Math.abs(sa * BF.FOOT * 0.7) + 22, 30, 10); c.fill(); /* short */
          c.fillStyle = col[0]; c.beginPath(); c.ellipse(x + sa * 6, y, 18, 27, 0, 0, TAU); c.fill(); /* maillot (buste arrondi) */
          c.fillStyle = col[1]; c.fillRect(x - 3 + sa * 6, y - 26, 6, 52); /* bande du maillot */
          c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - 7 + sa * 6, y - 4, 5, 16, 0, 0, TAU); c.fill();
          const hk = 0.7 + 0.3 * Math.abs(ca); c.fillStyle = '#f1c597'; c.beginPath(); c.arc(x - sa * 9, y, 13 * hk, 0, TAU); c.fill(); /* tête ronde peinte */
          c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(x - sa * 9 - 3, y, 10 * hk, Math.PI * 0.55, Math.PI * 1.45); c.fill(); } });
    }
    /* score */
    c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of [0, 1]) { const x = t === 0 ? 85 : 1515; c.fillStyle = 'rgba(10,12,24,.78)'; rr(c, x - 55, 380, 110, 140, 26); c.fill(); c.fillStyle = TH.t[t][0]; c.beginPath(); c.arc(x, 415, 16, 0, TAU); c.fill(); c.font = `900 64px ${FONT}`; c.fillStyle = '#fff'; c.fillText(String(st.sc[t]), x, 475); }
    if (st.solo) { c.font = `800 26px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('Niveau ' + st.lv, 85, 560); }
    if (st.hint > 0 && st.phase === 'play' && !E.xr) { c.globalAlpha = Math.min(1, st.hint); say(c, '👆 Glisse : bouger · Tape : tirer · Appui long : pince', 0, 34, '#fff', { box: 'rgba(0,0,0,.55)' }); c.globalAlpha = 1; }
    if (st.flash && st.flash.t > 0) { st.flash.t -= 1 / 60; if (st.flash.t > 0.4) say(c, 'BUT !', -40, 120 * (1 + (1.6 - st.flash.t) * 0.2), TH.t[st.flash.team][0]); }
  },
});
/* pièces 3D (VR) : barres chromées, poignées, joueurs qui pivotent autour de la barre, balle */
/* profil de chaussure (x vers l'avant, y vers le haut, en mètres) : talon, cheville, cou-de-pied, bout arrondi */
const BF_SHOE = [[-0.0095, 0.001], [-0.004, 0], [0.008, 0], [0.0145, 0.0008], [0.0182, 0.003], [0.0192, 0.0056], [0.0175, 0.0082], [0.012, 0.0102], [0.004, 0.0126], [-0.003, 0.0148], [-0.0085, 0.015], [-0.0108, 0.011], [-0.011, 0.005]];
const BF_SOLE = [[-0.0098, 0], [0.0175, 0], [0.0188, 0.0012], [0.0185, 0.0022], [-0.0102, 0.0022]];
function bfPieces(st) {
  const out = [], TH = bfTheme(); if (!st.rods) return out; const b = st.b, BE = '#c99157', BL = '#dcaa6e', BD = '#a06a38', CH = '#e4e9ef', top = 0.86;
  const box = (u, v, w, d, z, h, c, o) => out.push(Object.assign({ t: 'box', u, v, w, d, z, h, c, sh: false, wd: c === BE || c === BL || c === BD }, o || {})); /* tailles en unités du plateau (1 mm) sauf h, z en mètres */
  const L = BF.X1 - BF.X0, Wd = BF.Y1 - BF.Y0, mx = (BF.X0 + BF.X1) / 2;
  /* flancs galbés en hêtre (profil « bateau »), liseré rouge, rivets chromés */
  const k = 0.001, HW = (L / 2 + 70) * k, prof = []; for (let i = 0; i <= 10; i++) { const t = (i / 10) * Math.PI / 2; prof.push([HW - (1 - Math.cos(t)) * 0.16, 0.16 - Math.sin(t) * 0.42]); } /* arrondi : part du haut, descend et rentre */
  const SP = [[-HW, 0.16], [HW, 0.16], ...prof.slice(1).map(([x, y]) => [x, y]), ...prof.slice(1).reverse().map(([x, y]) => [-x, y])];
  for (const sy of [-1, 1]) { const v = sy < 0 ? BF.Y0 - 22 : BF.Y1 + 22; out.push({ t: 'prism', key: 'bfside', pts: SP, th: 0.032, u: mx, v, c: BE, wd: 1, sh: false });
    /* liseré rouge le long du bord supérieur et des arrondis */
    const edge = [[-HW, 0.16], [HW, 0.16], ...prof.slice(1)]; const edgeL = [...prof.slice(1).map(([x, y]) => [-x, y])];
    for (const E2 of [edge, edgeL]) for (let i = 0; i < E2.length - 1; i++) { const [x0, y0] = E2[i], [x1, y1] = E2[i + 1], len = Math.hypot(x1 - x0, y1 - y0); if (len < 0.001) continue; const ang = Math.atan2(y1 - y0, x1 - x0);
      out.push({ t: 'box', u: mx + (x0 + x1) / 2 / k, v, py: (y0 + y1) / 2, rz: ang, w: len + 0.006, h: 0.011, d: 0.036, mt: 1, c: '#d42a2a', sh: false }); }
    for (const [rx, ry] of [[-HW + 0.03, 0.12], [HW - 0.03, 0.12], [-HW + 0.07, -0.18], [HW - 0.07, -0.18]]) out.push({ t: 'cyl', u: mx + rx / k, v: v + sy * 17, py: ry, r: 0.007, h: 0.004, mt: 1, c: '#e4e9ef', sh: false });
    out.push({ t: 'box', u: mx - (HW - 0.2) / k, v: v + sy * 17, py: -0.12, w: 0.07, h: 0.045, d: 0.004, mt: 1, c: '#0e0e10', sh: false }); /* fenêtre de sortie de balle */ }
  /* extrémités, buts, fond et caisse */
  for (const sx of [-1, 1]) { const u = sx < 0 ? BF.X0 - 40 : BF.X1 + 40, gl = BF.GH;
    for (const sy of [-1, 1]) { const v0 = sy < 0 ? BF.Y0 - 10 : BF.CY + gl, v1 = sy < 0 ? BF.CY - gl : BF.Y1 + 10; box(u, (v0 + v1) / 2, 80, v1 - v0, -0.05, 0.2, BE); }
    box(u, BF.CY, 80, gl * 2, 0.075, 0.075, BE); box(u + sx * 10, BF.CY, 60, gl * 2 - 6, -0.06, 0.07, '#141414');
    /* compteur chromé avec curseurs */
    const sc = st.sc ? st.sc[sx < 0 ? 0 : 1] : 0, cu = u, cv = sx < 0 ? BF.Y0 + 70 : BF.Y1 - 70; box(cu, cv, 60, 150, 0.15, 0.025, '#c8cfd8'); box(cu, cv, 46, 136, 0.174, 0.004, '#8a929c');
    for (let q = 0; q < 10; q++) box(cu - 12 + (q < sc ? 0 : 24), cv - 60 + q * 13.3, 14, 10, 0.176, 0.008, TH.t[sx < 0 ? 0 : 1][0]); }
  box(mx, BF.CY, L + 120, Wd + 20, -0.24, 0.2, BD); box(mx, BF.CY, L + 40, Wd + 10, -0.25, 0.012, '#2a1a10');
  /* pieds noirs inclinés, boulonnés sur les flancs */
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const v = (sy < 0 ? BF.Y0 - 22 : BF.Y1 + 22) + sy * 32, xt = sx * (HW - 0.2), xb = sx * (HW - 0.02), yt = -0.12, yb = -top, len = Math.hypot(xb - xt, yb - yt), ang = -Math.atan2(xb - xt, -(yb - yt)) * 1;
    out.push({ t: 'box', u: mx + (xt + xb) / 2 / k, v, py: (yt + yb) / 2, rz: ang, w: 0.085, h: len, d: 0.03, mt: 1, c: '#141416', sh: false });
    for (const f of [0.08, 0.2]) out.push({ t: 'cyl', u: mx + (xt + (xb - xt) * f) / k, v: v + sy * 16, py: yt + (yb - yt) * f, r: 0.011, h: 0.005, mt: 1, c: '#d8dde4', sh: false }); }
  /* suspension au-dessus de la table */
  out.push({ t: 'cyl', u: mx, v: BF.CY, r: 0.004, mt: 1, h: 0.6, z: 1.15, c: '#222', sh: false }, { t: 'cyl', u: mx, v: BF.CY, r: 0.24, mt: 1, h: 0.13, z: 1.02, c: '#1e5a3a', sh: false }, { t: 'cyl', u: mx, v: BF.CY, r: 0.2, mt: 1, h: 0.01, z: 1.015, c: '#fff6d8', sh: false });
  /* balle en liège */
  out.push({ t: 'sph', u: b.x, v: b.y, r: 0.017, mt: 1, c: '#c4905a', cork: 1, sh: false, cast: 1 }); /* balle en liège */
  st.rods.forEach((rod, i) => { const [team, n] = BF_RODS[i], x = BF_RX[i], col = TH.t[team], a = rod.a, py = 0.075, T = bfTravel(i), dir = team === 0 ? 1 : -1;
    out.push({ t: 'cyl', u: x, v: BF.Y0 - 190 + rod.off, r: 0.0078, mt: 1, hb: BF.Y1 - BF.Y0 + 380, z: py, rx: Math.PI / 2, c: CH, sh: false, cast: 1 });
    /* trous dans les flancs, un peu plus grands que la barre, avec bague laiton */
    for (const pv of [BF.Y0 - 38, BF.Y0 - 7, BF.Y1 + 4, BF.Y1 + 35]) { out.push({ t: 'cyl', u: x, v: pv - 1, r: 0.017, mt: 1, h: 0.004, z: py, rx: Math.PI / 2, c: '#b89a52', sh: false }, { t: 'cyl', u: x, v: pv - 1.5, r: 0.0125, mt: 1, h: 0.005, z: py, rx: Math.PI / 2, c: '#0a0a0a', sh: false }); }
    /* butées caoutchouc et ressorts de fin de course (ils s'écrasent contre le flanc en bout de course) */
    const b0 = BF.Y0 + 14 + (rod.off + T), b1 = BF.Y1 - 14 - (T - rod.off);
    for (const [bv, side] of [[b0, -1], [b1, 1]]) { out.push({ t: 'cyl', u: x, v: bv - 6, r: 0.0135, mt: 1, h: 0.012, z: py, rx: Math.PI / 2, c: '#1a1a1a', sh: false });
      const wall = side < 0 ? BF.Y0 : BF.Y1, gap = Math.abs(bv - wall) - 6, len = Math.max(6, Math.min(26, gap)), nT = 7;
      for (let q = 0; q < nT; q++) { const vv = side < 0 ? bv - 6 - (q + 0.5) * len / nT : bv + 6 + (q + 0.5) * len / nT; out.push({ t: 'cyl', u: x, v: vv - 1, r: 0.0105, mt: 1, h: 0.0016, z: py, rx: Math.PI / 2, c: '#cfd5dc', sh: false }); } }
    const hv = team === 0 ? BF.Y1 + 80 + rod.off : BF.Y0 - 80 - 110 + rod.off; /* poignée en bois foncé, écrou chromé */
    out.push({ t: 'cyl', u: x, v: hv, r: 0.016, mt: 1, h: 0.11, z: py, rx: Math.PI / 2, c: '#3a2216', sh: false, grab: i, wd: 1 }, { t: 'sph', u: x, v: team === 0 ? hv + 110 : hv, r: 0.017, mt: 1, z: py - 0.017, c: '#2a160e', sh: false }, { t: 'cyl', u: x, v: team === 0 ? hv - 16 : hv + 110, r: 0.014, mt: 1, h: 0.016, z: py, rx: Math.PI / 2, c: '#dfe4ea', sh: false });
    for (let k = 0; k < n; k++) { const y = bfMenY(i, k) + rod.off, P = { u: x, v: y, py, rz: a, mt: 1, sh: false }, S = (o) => out.push(Object.assign({}, P, o)), SK = '#efc095', HAIR = ['#2a1a10', '#6a3a1a', '#d8b060', '#141414'][(i * 3 + k) % 4], SH = col[2] || '#f3efe6', ZS = 0.001; /* mm → m sur l'axe de la barre */
      /* figurine sculptée : tête, visage, cheveux, cou, buste galbé, bras, short, cuisses, chaussettes, crampons */
      S({ t: 'sph', r: 0.0105, oy: 0.022, c: SK }); /* tête */
      S({ t: 'sph', r: 0.0112, sy: 0.62, sx: 1.02, oy: 0.0262, ox: -dir * 0.0012, c: HAIR }); /* cheveux */
      for (const ez of [-4, 4]) S({ t: 'sph', r: 0.0016, oy: 0.0235, ox: dir * 0.0096, v: y + ez, c: '#1a1a22' }); /* yeux */
      S({ t: 'sph', r: 0.0022, oy: 0.0205, ox: dir * 0.0102, c: '#e3a87c' }); /* nez */
      for (const ez of [-10.5, 10.5]) S({ t: 'sph', r: 0.0024, oy: 0.021, v: y + ez, c: SK }); /* oreilles */
      S({ t: 'cyl', vert: 1, r: 0.0048, h: 0.007, oy: 0.008, c: SK }); /* cou */
      S({ t: 'sph', r: 0.012, sx: 1.0, sy: 1.75, sz: 1.32, oy: -0.006, c: col[0] }); /* buste galbé */
      S({ t: 'sph', r: 0.0062, sy: 0.6, sx: 1.1, oy: 0.012, c: col[1] }); /* col */
      S({ t: 'box', w: 0.003, h: 0.03, d: 0.006, oy: -0.006, ox: dir * 0.0118, c: col[1] }); /* bande du maillot */
      for (const ez of [-15.5, 15.5]) { S({ t: 'sph', r: 0.0068, oy: 0.008, v: y + ez, c: col[0] }); S({ t: 'sph', r: 0.0052, sy: 2.1, oy: -0.006, v: y + ez * 1.18, c: col[0] }); S({ t: 'sph', r: 0.0044, sy: 1.6, oy: -0.022, v: y + ez * 1.2, c: SK }); } /* épaules, bras, avant-bras */
      S({ t: 'sph', r: 0.0128, sx: 0.95, sy: 0.85, sz: 1.3, oy: -0.031, c: SH }); /* short */
      for (const ez of [-6.5, 6.5]) { S({ t: 'sph', r: 0.006, sy: 1.6, oy: -0.040, v: y + ez, c: SK }); /* cuisse + genou */
        S({ t: 'cyl', vert: 1, r: 0.0056, h: 0.016, oy: -0.063, v: y + ez, c: col[1] }); S({ t: 'cyl', vert: 1, r: 0.0059, h: 0.003, oy: -0.051, v: y + ez, c: col[0] }); /* chaussettes rayées */
        S({ t: 'prism', key: 'bfshoe' + dir, pts: BF_SHOE.map(([x, yy]) => [x * dir, yy]).sort ? (dir > 0 ? BF_SHOE : BF_SHOE.map(([x, yy]) => [-x, yy]).reverse()) : BF_SHOE, th: 0.0122, oy: -0.0712, v: y + ez, c: '#0e0e12' });
        S({ t: 'prism', key: 'bfsole' + dir, pts: dir > 0 ? BF_SOLE : BF_SOLE.map(([x, yy]) => [-x, yy]).reverse(), th: 0.0128, oy: -0.0717, v: y + ez, c: '#2a2a30' }); } /* chaussures galbées : talon, cou-de-pied, bout arrondi, semelle */
    }
  });
  return out;
}
