'use strict';
/* =====================================================================
   FOOT — un vrai match vu de dessus : 4 contre 4 (gardien + 3), passes, tirs, tacles.
   Chaque joueur humain dirige un footballeur (changement automatique vers le plus proche
   du ballon), les robots complètent les équipes. Seul : 30 niveaux d'adversaires.
   ===================================================================== */
const FT = { X0: 110, X1: 1490, Y0: 150, Y1: 860, GH: 190, PR: 20, BR: 11, SP: 270, LV: 30 };
FT.CY = (FT.Y0 + FT.Y1) / 2; FT.CX = 800;
function ftGeom(st) { const w = st.fw || 1600, h = st.fh || 900; FT.X0 = 62; FT.X1 = w - 62; FT.Y0 = 112; FT.Y1 = h - 26; FT.CY = (FT.Y0 + FT.Y1) / 2; FT.CX = w / 2; FT.K = clamp((FT.X1 - FT.X0) / 1380, 0.8, 1.45); } /* le terrain prend tout l'écran (celui de l'hôte) */
const FT_KIT = [{ c: '#2f7bff', d: '#1a3f9a', n: 'Bleus' }, { c: '#ff4d4d', d: '#a81e2a', n: 'Rouges' }];
/* commandes à l'écran selon le nombre d'humains sur l'appareil */
function ftPads(n, vw, vh) { const P = ftPads0(n), dx = (vw || 1600) - 1600, dy = (vh || 900) - 900, m = ([x, y]) => [x > 800 ? x + dx : x, y > 450 ? y + dy : y]; return P.map((p) => ({ st: m(p.st), a: m(p.a), b: m(p.b) })); }
function ftPads0(n) {
  if (n <= 1) return [{ st: [210, 700], a: [1330, 770], b: [1470, 650] }];
  if (n === 2) return [{ st: [200, 690], a: [380, 800], b: [420, 640] }, { st: [1400, 690], a: [1220, 800], b: [1180, 640] }];
  return [{ st: [190, 700], a: [360, 810], b: [400, 650] }, { st: [1410, 700], a: [1240, 810], b: [1200, 650] }, { st: [190, 300], a: [360, 190], b: [400, 350] }, { st: [1410, 300], a: [1240, 190], b: [1200, 350] }].slice(0, n);
}
/* ---------- carrière ---------- */
const FT_TEAMS = [ /* n, couleur, foncé, style, note */
  ['Les Pingouins', '#5a6ad8', '#2a3070', 'equi', 1], ['Cours de Récré FC', '#ff9a3d', '#a8561a', 'rapide', 1], ['Les Escargots', '#9adc3d', '#4f7a1a', 'defense', 2], ['Atlético Bonbon', '#ff8fc7', '#a83a72', 'technique', 2],
  ['Racing Croissant', '#f2c94c', '#9a7a1a', 'equi', 3], ['Olympique Pizza', '#e8323c', '#7a1418', 'physique', 3], ['Sporting Mistral', '#46b4e6', '#1a5f80', 'rapide', 4], ['Les Castors', '#a0673a', '#5a3418', 'defense', 4],
  ['Dynamo Chaussette', '#a66cff', '#5a2aa8', 'technique', 5], ['Real Baguette', '#ffffff', '#b8b8c8', 'sniper', 5], ['AS Tornade', '#2ec4b6', '#14706a', 'rapide', 6], ['FC Volcan', '#ff5a2a', '#8a2a10', 'physique', 6],
  ['Inter Galaxie', '#1a1a3a', '#6a6ad8', 'technique', 7], ['Les Requins', '#3a5a8a', '#14284a', 'physique', 7], ['Juventus Glace', '#d8f0ff', '#5a8aa8', 'defense', 8], ['Bayern Bretzel', '#c8282e', '#5a0a10', 'sniper', 8],
  ['Les Dragons', '#2e8b57', '#0f4a2a', 'rapide', 9], ['Étoile Filante', '#ffd84a', '#a88a10', 'technique', 9], ['Les Titans', '#4a4f5c', '#1a1d24', 'physique', 10], ['Galacticos', '#ffffff', '#ffd84a', 'equi', 10],
];
const FT_STY = { equi: ['Équilibré', '⚖️'], rapide: ['Rapide', '💨'], defense: ['Défensif', '🧱'], technique: ['Technique', '🎯'], physique: ['Costaud', '💪'], sniper: ['Tireur de loin', '🚀'] };
const FT_CUPS = [ /* nom, trophée, adversaires (indices), gain */
  { n: 'Coupe des Copains', e: '🥉', o: [0, 1, 2], g: 80 }, { n: 'Coupe du Quartier', e: '🏅', o: [3, 4, 5], g: 120 }, { n: 'Coupe Régionale', e: '🥈', o: [6, 7, 8, 9], g: 160 },
  { n: 'Championnat National', e: '🥇', o: [10, 11, 12, 13], g: 220 }, { n: 'Coupe d’Europe', e: '🏆', o: [14, 15, 16, 17], g: 300 }, { n: 'Coupe du Monde', e: '🌍', o: [16, 17, 18, 19], g: 500 },
];
const FT_RND = ['Huitième', 'Quart de finale', 'Demi-finale', 'Finale'];
const FT_SHOP = {
  kit: [['Bleus', '#2f7bff', '#1a3f9a', 0], ['Verts', '#3ddc84', '#1a7a44', 60], ['Violets', '#a66cff', '#5a2aa8', 80], ['Orange', '#ff9a3d', '#a8561a', 80], ['Noirs', '#2a2f3a', '#ffd84a', 120], ['Roses', '#ff8fc7', '#a83a72', 120], ['Arc-en-ciel', '#ff4d6d', '#ffd84a', 250], ['Or', '#ffd84a', '#a8801a', 400]],
  ball: [['Classique', 'classic', 0], ['Rétro', 'retro', 60], ['Doré', 'gold', 150], ['Plage', 'beach', 100], ['Néon', 'neon', 200], ['Planète', 'planet', 300]],
  stad: [['Jour', 'jour', 0], ['Nuit', 'nuit', 120], ['Neige', 'neige', 150], ['Plage', 'plage', 150], ['Coucher de soleil', 'sunset', 220]],
};
const FT_DAILY = [['volley', 'Marque sur une reprise de volée'], ['lob', 'Marque sur un lob'], ['super', 'Marque un super-but'], ['clean', 'Gagne sans encaisser de but'], ['tackle5', 'Réussis 5 tacles dans un match'], ['three', 'Marque 3 buts dans un match'], ['pass8', 'Réussis 8 passes dans un match']];
function ftCareer() { const D = (DB.footC = DB.footC || { cup: 0, m: 0, coins: 0, own: { kit: [0], ball: [0], stad: [0] }, eq: { kit: 0, ball: 0, stad: 0 }, tro: [] }); if (!D.sea) D.sea = 1; if (D.cup >= FT_CUPS.length) { D.wc = (D.wc || 0) + 1; D.sea++; D.cup = 0; D.m = 0; D.tro = []; D.newSea = 1; saveDB(); } /* tout gagné : nouvelle saison, adversaires plus forts */ const day = new Date().toISOString().slice(0, 10); if (!D.daily || D.daily.d !== day) { let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) % 997; D.daily = { d: day, ch: h % FT_DAILY.length, done: 0 }; } return D; }
function ftLab(h) { const v = [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x > 0.04045 ? ((x + 0.055) / 1.055) ** 2.4 : x / 12.92; });
  const X = (v[0] * 0.4124 + v[1] * 0.3576 + v[2] * 0.1805) / 0.9505, Y = v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722, Z = (v[0] * 0.0193 + v[1] * 0.1192 + v[2] * 0.9505) / 1.089, f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; }
function ftDE(a, b) { const A = ftLab(a), B = ftLab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); }
/* maillots toujours bien distincts : l'adversaire passe en tenue extérieure si besoin, gardiens d'une 3e couleur */
const FT_AWAY = [['#ffffff', '#3a3f4c'], ['#1a1a24', '#ffd84a'], ['#ffd84a', '#7a5a10'], ['#e8323c', '#ffffff'], ['#2ec4b6', '#0f4f4a'], ['#ff9a3d', '#5a2a08'], ['#a66cff', '#2a1060'], ['#2f7bff', '#ffffff']];
function ftFixKits(st) {
  const k0 = ftKit(st, 0), k1 = ftKit(st, 1), score = (c) => Math.min(ftDE(c, k0.c), ftDE(c, k0.d) * 1.3);
  if (score(k1.c) < 45) { let best = null, bs = -1; for (const [c, d] of [[k1.d, k1.c], ...FT_AWAY]) { const sc = score(c) + (c === k1.d ? 12 : 0); if (sc > bs) { bs = sc; best = [c, d]; } } st.kits = [k0, { c: best[0], d: best[1], n: k1.n }]; }
  const K = [ftKit(st, 0), ftKit(st, 1)], gkC = ['#ffd84a', '#3ddc84', '#ff8fc7', '#1a1a24', '#46b4e6', '#ff9a3d', '#ffffff', '#a66cff'];
  st.gkc = []; for (const t of [0, 1]) { let best = gkC[0], bs = -1; for (const c of gkC) { const sc = Math.min(ftDE(c, K[0].c), ftDE(c, K[1].c), ftDE(c, '#3f8a3a') * 0.8, st.gkc[0] ? ftDE(c, st.gkc[0]) : 99); if (sc > bs) { bs = sc; best = c; } } st.gkc.push(best); }
}
function ftKit(st, t) { return (st.kits && st.kits[t]) || FT_KIT[t]; }
function ftLocalHumans(st) { return st.players.filter((p) => !p.bot).map((p) => p.seat); }
defGame({
  id: 'foot', name: 'Foot', icon: '⚽', cat: 'sports', min: 1, max: 4, target: 1, input: 'raw', padIn: true, layout: 'full', orient: 'landscape', fit: true, board: [1600, 900], fixedView: true, noCorners: true, noCount: true, netHz: 40, music: 'sport', grad: ['#3fae4a', '#1d6b2a'],
  tag: 'Un vrai match à 4 contre 4 : passes, tirs, tacles',
  how: 'Le joystick fait courir ton joueur (entouré de ta couleur). Avec le ballon : Ⓐ passe vers le coéquipier dans ta direction, Ⓑ tire : garde le doigt appuyé, la jauge au-dessus du joueur se remplit, et plus elle est pleine, plus la frappe est forte. Une frappe à pleine charge 🔥 peut parfois transpercer le gardien ! Sans le ballon : Ⓐ change de joueur, Ⓑ fait un tacle glissé : le joueur touché reste au sol un moment, de quoi jouer en surnombre ! Joystick poussé à fond = sprint (attention à l’endurance). Double-tape Ⓑ = lob par-dessus le gardien ; Ⓑ quand le ballon arrive en l’air = reprise de volée ; juste après un tir, le joystick donne de l’effet au ballon. Passes réussies, tacles et arrêts remplissent la jauge ⚡ SUPER de ton équipe : pleine, Ⓑ déclenche un super-tir imparable ! Les gardiens jouent tout seuls. Match de 2 minutes ; en cas d’égalité, tirs au but (Ⓐ/Ⓑ pour tirer au bon moment, joystick ⬅ ➡ pour plonger). À plusieurs : les joueurs sont répartis dans les deux équipes, les robots complètent. Seul : mode carrière, 6 coupes de plus en plus dures (de la Coupe des Copains à la Coupe du Monde) contre 20 équipes au style différent (rapides, défensives, costaudes, techniques, tireurs de loin). Chaque match rapporte des pièces 🪙 pour acheter maillots, ballons et stades dans la boutique, avec un défi du jour à réussir. Si tu perds, tu rejoues le même match.',
  init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; if (st.solo) st.target = 1e9; st.evn = 0; st.ev = []; },
  round(st) {
    st.stats = { g: 0, pass: 0, tk: 0, sv: 0, vol: 0, lob: 0, sup: 0 }; st.kits = null; st.ball = 'classic'; st.stad = ['jour', 'nuit', 'sunset'][Math.floor(Math.random() * 3)];
    if (st.solo) { const D = ftCareer(), cup = FT_CUPS[Math.min(D.cup, FT_CUPS.length - 1)], oi = cup.o[Math.min(D.m, cup.o.length - 1)], O = FT_TEAMS[oi], K = FT_SHOP.kit[D.eq.kit] || FT_SHOP.kit[0];
      st.opp = oi; st.lv = Math.min(13, O[4] + (D.sea - 1) * 1.5); st.sty = O[3]; st.kits = [{ c: K[1], d: K[2], n: 'Ton équipe' }, { c: O[1], d: O[2], n: O[0] }]; st.ball = FT_SHOP.ball[D.eq.ball][1]; st.stad = FT_SHOP.stad[D.eq.stad][1];
      if (!st.menuDone) st.ph = 'menu'; st.menuDone = 0; } else st.lv = 15; ftFixKits(st);
    st.fw = Math.round(E.BW || 1600); st.fh = Math.round(E.BH || 900); ftGeom(st);
    st.sc = [0, 0]; st.clk = st.solo ? 100 : 120; st.gold = 0; st.inp = {}; st.ctl = {}; st.sm = [0, 0]; st.pen = null; st.cel = 0; st.slow = 0; st.penW = undefined; st.penS = '';
    st.P = [];
    for (let t = 0; t < 2; t++) for (let r = 0; r < 4; r++) st.P.push({ t, r, x: 0, y: 0, vx: 0, vy: 0, fx: t ? -1 : 1, fy: 0, slide: 0, stun: 0, kick: 0, sta: 1 });
    st.humans = st.players.map((p) => p.seat).filter((s) => !st.players[s].bot);
    st.team = {}; st.players.forEach((p, i) => (st.team[p.seat] = st.solo ? 0 : i % 2));
    this.kickoff(st, Math.random() < 0.5 ? 0 : 1);
  },
  home(st, p) { /* placement selon la phase de jeu (repère : l'équipe attaque vers la droite) */
    const B = st.B, W = FT.X1 - FT.X0, H = FT.Y1 - FT.Y0, bx = B ? (p.t ? (FT.X1 - B.x) / W : (B.x - FT.X0) / W) : 0.5, by = B ? (B.y - FT.Y0) / H : 0.5;
    const own = B && B.own >= 0 ? st.P[B.own].t : -1, att = own === p.t, def = own >= 0 && own !== p.t; let fx, fy;
    if (p.r === 0) { fx = 0.03; fy = 0.5; }
    else if (p.r === 1) { const deep = st.solo && p.t === 1 && st.sty === 'defense' ? 0.08 : 0; fx = att ? clamp(bx - 0.24 - deep, 0.12, 0.5) : clamp(bx - 0.26 - deep, 0.06, 0.34); fy = 0.5 + (by - 0.5) * 0.55; }
    else { const side = p.r === 2 ? 0.2 : 0.8; if (att) { const hold = st.P[B.own], mate = st.P.find((q) => q.t === p.t && q.r >= 2 && q !== p), deep = mate && mate !== hold && dist(p.x, p.y, hold.x, hold.y) > dist(mate.x, mate.y, hold.x, hold.y) || hold === mate;
        if (hold === p) { fx = bx; fy = by; } else if (deep) { fx = clamp(bx + 0.26, 0.35, 0.88); fy = by < 0.5 ? 0.68 : 0.32; } /* appel en profondeur, côté opposé */ else { fx = clamp(bx + 0.06, 0.2, 0.8); fy = clamp(by + (by < 0.5 ? 0.26 : -0.26), 0.12, 0.88); } /* soutien court, en retrait */ } else if (def) { fx = clamp(bx - 0.1, 0.14, 0.62); fy = 0.5 + (side - 0.5) * 0.55 + (by - 0.5) * 0.3; } else { fx = clamp(bx, 0.24, 0.62); fy = side; } }
    return [p.t ? FT.X1 - fx * W : FT.X0 + fx * W, FT.Y0 + fy * H];
  },
  kickoff(st, team) {
    st.B = { x: FT.CX, y: FT.CY, vx: 0, vy: 0, z: 0, vz: 0, own: -1, spin: 0, sup: 0 }; st.freeze = 1.2; st.koT = team;
    for (const p of st.P) { const [x, y] = this.home(st, p); p.x = p.t ? Math.max(x, FT.CX + 60) : Math.min(x, FT.CX - 60); p.y = y; p.vx = p.vy = 0; p.slide = p.stun = 0; p.fx = p.t ? -1 : 1; p.fy = 0; }
    const k = st.P.find((p) => p.t === team && p.r === 2); k.x = team ? FT.CX + 30 : FT.CX - 30; k.y = FT.CY;
  },
  ev(st, k, o) { st.evn++; st.ev.push(Object.assign({ i: st.evn, k }, o)); if (st.ev.length > 12) st.ev.shift(); const S = st.stats; if (!S) return; const mine = (t) => t === 0;
    if (k === 'pc' && mine(o.t)) S.pass++; if (k === 'tackle' && st._tkT === 0) S.tk++; if (k === 'save' && st._svT === 0) S.sv++; if (k === 'goal' && o.t === 0) { S.g++; if (st._lastK === 'volley') S.vol++; if (st._lastK === 'lob') S.lob++; if (o.sup) S.sup++; } if (k === 'volley' || k === 'lob') st._lastK = k; if (k === 'kick') st._lastK = ''; },
  skill(st, t) { if (!st.solo || t !== 1) return 1; return 0.8 + st.lv * 0.034 + (st.sty === 'rapide' ? 0.06 : 0); },
  /* ---------- entrées ---------- */
  readInput(st, raw) {
    st._pt = st._pt || {};
    for (const ev of raw || []) {
      if (ev.ty === 'pad') { /* manette (VR, Bluetooth) : joystick analogique + A (passe) + B (tir) */
        const m = /p(\d)(\d)(\d)$/.exec(ev.id || ''); if (!m) continue; const s = ev.seat >= 0 ? ev.seat : ftLocalHumans(st)[+m[1]]; if (s === undefined) continue;
        const I = (st.inp[s] = st.inp[s] || { dx: 0, dy: 0, a: 0, b: 0, bt: 0 }), a = m[2] === '1', b = m[3] === '1'; I.dx = clamp(ev.x / 100, -1, 1); I.dy = clamp(ev.y / 100, -1, 1);
        if (a && !I.a) I.ap = 1; I.a = a ? 1 : 0;
        if (b && !I.b) { I.bt = 0; const now = ev.tm || performance.now(); I.dbl = now - (I.lb || -1e9) < 320 ? 1 : 0; I.lb = now; } if (!b && I.b) I.br = 1; I.b = b ? 1 : 0; continue; }
      const hs = ev.seat >= 0 ? [ev.seat] : ftLocalHumans(st), pads = ftPads(hs.length, ev.vw || (ev.seat >= 0 ? 1600 : E.BW), ev.vh || (ev.seat >= 0 ? 900 : E.BH)), key = (ev.seat >= 0 ? ev.seat : 'l') + ':' + ev.id;
      if (ev.ty === 'd') { let best = null, bd = 1e9; pads.forEach((pd, i) => { for (const r of ['st', 'a', 'b']) { const d = dist(ev.x, ev.y, pd[r][0], pd[r][1]), lim = r === 'st' ? 240 : 95; if (d < lim && d < bd) { bd = d; best = { s: hs[i], r, pd }; } } }); if (!best) continue; st._pt[key] = best;
        const I = (st.inp[best.s] = st.inp[best.s] || { dx: 0, dy: 0, a: 0, b: 0, bt: 0 }); if (best.r === 'a') { I.a = 1; I.ap = 1; } if (best.r === 'b') { I.b = 1; I.bt = 0; const now = ev.tm || performance.now(); I.dbl = now - (I.lb || -1e9) < 320 ? 1 : 0; I.lb = now; } if (best.r === 'st') this.stickMove(I, best.pd, ev.x, ev.y); }
      else { const q = st._pt[key]; if (!q) continue; const I = st.inp[q.s]; if (!I) continue;
        if (ev.ty === 'm' && q.r === 'st') this.stickMove(I, q.pd, ev.x, ev.y);
        if (ev.ty === 'u') { if (q.r === 'st') { I.dx = I.dy = 0; } if (q.r === 'a') I.a = 0; if (q.r === 'b') { I.b = 0; I.br = 1; } delete st._pt[key]; } }
    }
  },
  stickMove(I, pd, x, y) { const dx = x - pd.st[0], dy = y - pd.st[1], L = Math.hypot(dx, dy), R = 95; if (L < 8) { I.dx = I.dy = 0; return; } const k = Math.min(1, L / R) / L; I.dx = dx * k; I.dy = dy * k; },
  /* ---------- boucle ---------- */
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (E.mode !== 'guest' && E.BW && (Math.round(E.BW) !== st.fw || Math.round(E.BH) !== st.fh)) { /* l'écran de l'hôte a changé (rotation, démarrage) : le terrain suit */
      ftGeom(st); const o = [FT.X0, FT.X1, FT.Y0, FT.Y1]; st.fw = Math.round(E.BW); st.fh = Math.round(E.BH); ftGeom(st);
      const mx = (x) => FT.X0 + ((x - o[0]) / (o[1] - o[0])) * (FT.X1 - FT.X0), my = (y) => FT.Y0 + ((y - o[2]) / (o[3] - o[2])) * (FT.Y1 - FT.Y0);
      for (const q of st.P.concat([st.B])) { q.x = mx(q.x); q.y = my(q.y); } }
    if (st.ph === 'menu' || st.ph === 'shop') return this.menuInput(st, raw);
    ftGeom(st); this.readInput(st, raw);
    if (st.pen) return this.penUpdate(st, dt);
    if (st.slow > 0) { st.slow -= dt; dt *= 0.3; } /* ralenti (super-tir) */
    if (st.cel > 0) { st.cel -= dt; this.ballFlight(st, dt * 0.5, true); for (const p of st.P) { p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * dt; p.y += p.vy * dt; } if (st.cel <= 0) { if (st.gold) return this.finish(st); this.kickoff(st, st.celT); st.freeze = 1; } return; }
    if (st.freeze > 0) { st.freeze -= dt; for (const s of st.humans) { const I = st.inp[s]; if (I) { I.ap = 0; I.br = 0; } } return; }
    st.clk -= dt;
    if (st.clk <= 0 && !st.gold) { if (st.sc[0] !== st.sc[1]) return this.finish(st); st.gold = 1; st.clk = 0; this.startPen(st); return; }
    const B = st.B;
    this.assign(st);
    for (let i = 0; i < st.P.length; i++) { const p = st.P[i]; p.kick = Math.max(0, p.kick - dt); p.stun = Math.max(0, p.stun - dt); p.down = Math.max(0, (p.down || 0) - dt);
      const hs = st.ctl[i]; let mx = 0, my = 0, sp = FT.SP * (FT.K || 1) * this.skill(st, p.t); p.sta = Math.min(1, (p.sta === undefined ? 1 : p.sta) + dt * 0.22);
      if (p.stun > 0) { p.vx *= p.down > 0 ? 0.9 : 0.85; p.vy *= p.down > 0 ? 0.9 : 0.85; }
      else if (p.slide > 0) { p.slide -= dt; p.vx *= Math.exp(-2 * dt); p.vy *= Math.exp(-2 * dt); }
      else if (hs !== undefined) { const I = st.inp[hs] || { dx: 0, dy: 0 }; mx = I.dx; my = I.dy; if (Math.hypot(mx, my) > 0.93 && p.sta > 0.05) { sp *= 1.28; p.sta = Math.max(0, p.sta - dt * 0.65); p.spr = 1; } else p.spr = 0; this.humanAct(st, p, i, I); } /* sprint : joystick poussé à fond */
      else if (p.r === 0) [mx, my, sp] = this.keeper(st, p, i, sp);
      else [mx, my] = this.botAI(st, p, i, dt);
      if (p.slide <= 0 && p.stun <= 0) { const L = Math.hypot(mx, my); if (L > 1) { mx /= L; my /= L; } const own = B.own === i ? 0.88 : 1; p.vx += (mx * sp * own - p.vx) * Math.min(1, dt * 9); p.vy += (my * sp * own - p.vy) * Math.min(1, dt * 9); const n2 = Math.hypot(mx, my); if (n2 > 0.15) { p.fx = mx / n2; p.fy = my / n2; } }
      p.x = clamp(p.x + p.vx * dt, FT.X0 - 30, FT.X1 + 30); p.y = clamp(p.y + p.vy * dt, FT.Y0 + 10, FT.Y1 - 10);
    }
    /* joueurs qui se bousculent */
    for (let i = 0; i < st.P.length; i++) for (let j = i + 1; j < st.P.length; j++) { const a = st.P[i], b = st.P[j], d = dist(a.x, a.y, b.x, b.y); if (d < FT.PR * 2 && d > 0) { const o = (FT.PR * 2 - d) / 2, nx = (a.x - b.x) / d, ny = (a.y - b.y) / d; a.x += nx * o; a.y += ny * o; b.x -= nx * o; b.y -= ny * o;
      if (a.slide > 0 || b.slide > 0) { const sl = a.slide > 0 ? a : b, vi = sl === a ? b : a, vk = sl === a ? j : i; if (sl.t !== vi.t && !(vi.down > 0) && vi.r) { /* tacle réussi : il reste au sol */ vi.down = 1.4; vi.stun = 1.4; vi.vx = sl.vx * 0.5; vi.vy = sl.vy * 0.5; if (B.own === vk) { B.own = -1; B.vx = sl.vx * 0.9; B.vy = sl.vy * 0.9; } st._tkT = sl.t; this.ev(st, 'tackle', { x: Math.round(vi.x), y: Math.round(vi.y) }); this.meter(st, sl.t, 16); fx('knock'); fx('njthud' in SFX ? 'njthud' : 'boom'); } } } }
    this.ball(st, dt);
    for (const s of st.humans) { const I = st.inp[s]; if (I) { I.ap = 0; I.br = 0; if (I.b) I.bt += dt; } }
    st.inpV = {}; for (const s of st.humans) { const I = st.inp[s]; if (I) st.inpV[s] = [Math.round(I.dx * 100) / 100, Math.round(I.dy * 100) / 100, I.a ? 1 : 0, I.b ? Math.min(1, I.bt / 0.9) + 0.01 : 0]; }
    for (const q of st.P) q.sta = Math.round(q.sta * 100) / 100;
  },
  assign(st) { /* quel footballeur chaque humain dirige */
    const B = st.B;
    for (const s of st.humans) {
      const t = st.team[s], cur = st.P.findIndex((p, i) => st.ctl[i] === s), others = new Set(Object.entries(st.ctl).filter(([i, v]) => v !== s).map(([i]) => +i));
      let want = cur;
      if (B.own >= 0 && st.P[B.own].t === t && st.P[B.own].r && !others.has(B.own)) want = B.own;
      else if (B.own < 0 && B.pass && st._pr >= 0 && st.P[st._pr] && st.P[st._pr].t === t && st.P[st._pr].r && !others.has(st._pr)) want = st._pr; /* la passe part : on dirige celui qui la reçoit */
      else if (cur < 0 || st.inp[s] && st.inp[s].ap && !(B.own === cur) || (B.own < 0 || st.P[B.own].t !== t) && (st._sw = (st._sw || 0) + 1) % 20 === 0) {
        let best = -1, bd = 1e9; st.P.forEach((p, i) => { if (p.t !== t || !p.r || others.has(i)) return; let d = dist(p.x, p.y, B.x, B.y); if (i === cur && !(st.inp[s] && st.inp[s].ap)) d -= 70; if (i === cur && st.inp[s] && st.inp[s].ap) d += 1e5; if (d < bd) { bd = d; best = i; } }); if (best >= 0) want = best; }
      if (want !== cur) { if (cur >= 0) delete st.ctl[cur]; if (want >= 0) st.ctl[want] = s; }
    }
  },
  humanAct(st, p, i, I) {
    const B = st.B;
    if (B.own === i) {
      if (I.ap) { this.pass(st, i, I.dx || p.fx, I.dy || p.fy); }
      else if (I.br) { if (st.sm[p.t] >= 100) this.superShot(st, i); else if (I.dbl && I.bt < 0.25) this.lob(st, i, p.fx, p.fy); else { const pw = clamp(I.bt / 0.9, 0.3, 1); this.shoot(st, i, p.fx, p.fy, pw); } B.cs = st.ctl[i]; B.ct = 0.4; }
    } else {
      const air = B.own < 0 && B.z > 0.12 && B.z < 0.8 && dist(p.x, p.y, B.x, B.y) < FT.PR + FT.BR + 26;
      if (I.br && air) { p.fx = (p.t ? -1 : 1); p.fy = (FT.CY - p.y) / 600; const n = Math.hypot(p.fx, p.fy); p.fx /= n; p.fy /= n; B.z = 0.05; this.shoot(st, i, p.fx, p.fy, 0.92); this.ev(st, 'volley', { x: Math.round(p.x), y: Math.round(p.y) }); this.meter(st, p.t, 10); } /* reprise de volée */
      else if (I.br && p.slide <= 0 && I.bt < 0.5) { p.slide = 0.35; p.vx = p.fx * 560; p.vy = p.fy * 560; fx('swish'); }
    }
  },
  passTarget(st, i, dx, dy) { /* coéquipier visé : dans la direction du joystick, de préférence démarqué */
    const p = st.P[i], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let best = -1, bs = -1e9;
    st.P.forEach((q, j) => { if (j === i || q.t !== p.t) return; const vx = q.x - p.x, vy = q.y - p.y, d = Math.hypot(vx, vy); if (d < 60 || d > 950) return; const al = (vx * dx + vy * dy) / d;
      let cut = 0; for (const o of st.P) { if (o.t === p.t) continue; for (let k = 0.25; k < 1; k += 0.25) { const e = dist(o.x, o.y, p.x + vx * k, p.y + vy * k); if (e < 70) cut += (70 - e) / 70; } }
      const sc = al * 2.2 - d / 1100 - cut * 0.5 + (q.r === 0 ? -1.5 : 0); if (al > 0.25 && sc > bs) { bs = sc; best = j; } });
    return best;
  },
  pass(st, i, dx, dy) {
    const p = st.P[i], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; const best = this.passTarget(st, i, dx, dy);
    let tx, ty; if (best >= 0) { const q = st.P[best], fwd = p.t ? -1 : 1; tx = q.x + q.vx * 0.45 + fwd * 40; ty = q.y + q.vy * 0.45; st._pr = best; } else { tx = p.x + dx * 300; ty = p.y + dy * 300; st._pr = -1; } /* passe dans la course du coéquipier */
    const d = dist(p.x, p.y, tx, ty), v = clamp(d * 1.7 + 250, 450, 1050 * (FT.K || 1)); this.kickBall(st, i, (tx - p.x) / d * v, (ty - p.y) / d * v, d > 620 ? 0.3 : 0); st.B.pass = 1; st.B.ptx = tx; st.B.pty = ty; fx('pop');
  },
  shoot(st, i, dx, dy, pw) {
    const p = st.P[i], gx = p.t ? FT.X0 - 20 : FT.X1 + 20, L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const tg = Math.atan2(FT.CY - p.y, gx - p.x), a = Math.atan2(dy, dx); let da = ((tg - a + Math.PI * 3) % TAU) - Math.PI; const aim = Math.abs(da) < 0.6 ? a + da * 0.35 : a; /* petit coup de pouce vers le but */
    const v = (520 + pw * 900) * (FT.K || 1); st.B.pw = pw; this.kickBall(st, i, Math.cos(aim) * v, Math.sin(aim) * v, pw * 0.45); fx('kick' in SFX ? 'kick' : 'boom');
  },
  lob(st, i, dx, dy) { const p = st.P[i], gx = p.t ? FT.X0 : FT.X1, d = Math.min(560, Math.abs(gx - p.x)), a = Math.atan2(FT.CY - p.y, gx - p.x) * 0.5 + Math.atan2(dy, dx) * 0.5, v = (380 + d * 0.75) * (FT.K || 1); this.kickBall(st, i, Math.cos(a) * v, Math.sin(a) * v, 1.25); this.ev(st, 'lob', { x: Math.round(p.x), y: Math.round(p.y) }); fx('pop'); },
  superShot(st, i) { const p = st.P[i], gx = p.t ? FT.X0 - 20 : FT.X1 + 20, a = Math.atan2(FT.CY + rnd(-0.3, 0.3) * FT.GH - p.y, gx - p.x), v = 1750 * (FT.K || 1); st.sm[p.t] = 0; this.kickBall(st, i, Math.cos(a) * v, Math.sin(a) * v, 0.15); st.B.sup = 1; st.B.pow = 0; st.slow = 0.7; this.ev(st, 'super', { x: Math.round(p.x), y: Math.round(p.y), t: p.t }); fx('boom'); },
  meter(st, t, n) { if (st.solo && t === 1 && st.sty === 'technique') n *= 1.3; const was = st.sm[t] >= 100; st.sm[t] = Math.min(100, st.sm[t] + n); if (!was && st.sm[t] >= 100) this.ev(st, 'smfull', { t }); },
  kickBall(st, i, vx, vy, lift) { const B = st.B, p = st.P[i]; B.pow = B.pw >= 0.97 ? 1 : 0; B.pw = 0; B.sup = 0; B.pass = 0; B.ct = 0; if (B.pow) this.ev(st, 'pow', {}); B.own = -1; B.vx = vx; B.vy = vy; B.z = lift ? 0.05 : 0; B.vz = (lift || 0) * 2.4; B.x = p.x + p.fx * (FT.PR + FT.BR + 2); B.y = p.y + p.fy * (FT.PR + FT.BR + 2); p.kick = 0.3; B.last = i; this.ev(st, 'kick', {}); },
  keeper(st, p, i, sp) {
    const B = st.B, gx = p.t ? FT.X1 - 26 : FT.X0 + 26, dir = p.t ? -1 : 1;
    if (B.own === i) { p._hold = (p._hold || 0) + 1 / 60;
      for (const q of st.P) if (q.t !== p.t && q.r) { const d = dist(q.x, q.y, p.x, p.y); if (d < 280) { const k = (280 - d) / d; q.x += (q.x - p.x) * k * 0.12; q.y += (q.y - p.y) * k * 0.12; } } /* zone protégée : les attaquants reculent pendant la relance */
      const hum = st.humans.filter((h) => st.team[h] === p.t), ask = hum.find((h) => st.inp[h] && (st.inp[h].ap || st.inp[h].br));
      if (ask !== undefined || p._hold > (hum.length ? 1.8 : 1.0)) { p._hold = 0; let best = -1, bs = -1e9;
        if (ask !== undefined) best = st.P.findIndex((q, j) => st.ctl[j] === ask); /* le joueur a demandé le ballon */
        if (best < 0) st.P.forEach((q, j) => { if (q.t !== p.t || !q.r) return; const d = dist(p.x, p.y, q.x, q.y); if (d > 760) return; let near = 1e9; for (const o of st.P) { if (o.t === p.t || !o.r) continue; near = Math.min(near, dist(o.x, o.y, q.x, q.y)); for (let k = 0.2; k < 1; k += 0.2) near = Math.min(near, dist(o.x, o.y, p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k) * 1.4); }
          const sc = Math.min(near, 300) * 2 - d * 0.25 + (st.ctl[j] !== undefined ? 160 : 0); if (sc > bs) { bs = sc; best = j; } });
        if (best < 0) best = st.P.findIndex((q) => q.t === p.t && q.r === 1);
        const q = st.P[best]; p.fx = q.x - p.x; p.fy = q.y - p.y; const n = Math.hypot(p.fx, p.fy) || 1; p.fx /= n; p.fy /= n;
        const tx = q.x + q.vx * 0.3, ty = q.y + q.vy * 0.3, d = dist(p.x, p.y, tx, ty) || 1, v = clamp(d * 1.6 + 260, 480, 980) * (FT.K || 1); /* relance à la main, au sol, dans les pieds */
        this.kickBall(st, i, (tx - p.x) / d * v, (ty - p.y) / d * v, 0); st.B.pass = 1; st._pr = best; st.B.ptx = tx; st.B.pty = ty; fx('pop');
        if (ask !== undefined && hum.length) for (const h of hum) if (st.inp[h]) { st.inp[h].ap = 0; st.inp[h].br = 0; } }
      return [0, 0, 0]; }
    const ty = clamp(B.y + (B.vx * dir < 0 ? B.vy * Math.min(0.5, Math.abs((B.x - gx) / (B.vx || 1))) : 0), FT.CY - FT.GH / 2 - 10, FT.CY + FT.GH / 2 + 10), danger = Math.abs(B.x - gx) < 230 && Math.abs(B.y - FT.CY) < 170;
    const tx = danger && B.own >= 0 && st.P[B.own].t !== p.t ? gx + dir * 60 : gx, inc = B.own < 0 && B.vx * dir < -300 && Math.abs(B.x - gx) < 420; const s2 = sp * (inc ? 1.9 : 1) * (0.9 + 0.2 * this.skill(st, p.t));
    return [(tx - p.x) / 30, (ty - p.y) / 20, s2];
  },
  botAI(st, p, i, dt) {
    const B = st.B, gx = p.t ? FT.X0 : FT.X1, myGoalX = p.t ? FT.X1 : FT.X0, sk = this.skill(st, p.t);
    p._dt = (p._dt || 0) - dt;
    if (B.own === i) {
      const dg = dist(p.x, p.y, gx, FT.CY), press = st.P.some((q) => q.t !== p.t && dist(q.x, q.y, p.x, p.y) < 85);
      if (p._dt <= 0) { p._dt = 0.25 / sk;
        if (st.sm[p.t] >= 100 && dg < 560) { this.superShot(st, i); return [0, 0]; }
        if (dg < (st.solo && p.t === 1 && st.sty === 'sniper' ? 560 : 380) && Math.random() < 0.45 * sk + 0.15) { const ty = FT.CY + rnd(-1, 1) * FT.GH * 0.4, er = 0.05 + (1.15 - sk) * 0.3; const a = Math.atan2(ty - p.y, gx - p.x) + rnd(-er, er); p.fx = Math.cos(a); p.fy = Math.sin(a); this.shoot(st, i, p.fx, p.fy, Math.random() < 0.2 + sk * 0.15 ? 1 : rnd(0.5, 0.9)); return [0, 0]; }
        if (press && Math.random() < (st.solo && p.t === 1 && st.sty === 'technique' ? 0.85 : 0.6)) { const dir = p.t ? -1 : 1; this.pass(st, i, dir, rnd(-0.8, 0.8)); return [0, 0]; } }
      const avoid = st.P.filter((q) => q.t !== p.t && dist(q.x, q.y, p.x, p.y) < 120).reduce((a, q) => [a[0] + (p.x - q.x) / 60, a[1] + (p.y - q.y) / 40], [0, 0]);
      return [(gx - p.x) / 200 + avoid[0] * 0.5, (FT.CY - p.y) / 300 + avoid[1]];
    }
    /* sans ballon : le plus proche de l'équipe va au ballon, les autres se placent */
    const mates = st.P.map((q, j) => [q, j]).filter(([q, j]) => q.t === p.t && q.r && st.ctl[j] === undefined);
    const chaser = mates.reduce((b, [q, j]) => (dist(q.x, q.y, B.x, B.y) < dist(b[0].x, b[0].y, B.x, B.y) ? [q, j] : b), mates[0]);
    const ours = B.own >= 0 && st.P[B.own].t === p.t;
    if (B.own < 0 && B.pass && st._pr === i) { const tx = B.ptx !== undefined ? B.ptx : B.x, ty = B.pty !== undefined ? B.pty : B.y, k = dist(p.x, p.y, B.x, B.y) < 160 ? 1 : 0; return [(k ? B.x : tx) - p.x, (k ? B.y : ty) - p.y]; } /* va à la rencontre de la passe */
    if (!ours && chaser && chaser[1] === i) { const lead = 0.25; if (B.own >= 0 && dist(p.x, p.y, B.x, B.y) < 110 && Math.random() < dt * (0.9 + sk) * (st.solo && p.t === 1 && st.sty === 'physique' ? 1.8 : 1) && p.slide <= 0) { const d = dist(p.x, p.y, B.x, B.y) || 1; p.slide = 0.35; p.vx = (B.x - p.x) / d * 560; p.vy = (B.y - p.y) / d * 560; p.fx = (B.x - p.x) / d; p.fy = (B.y - p.y) / d; fx('swish'); } return [B.x + B.vx * lead - p.x, B.y + B.vy * lead - p.y]; }
    let [hx, hy] = this.home(st, p);
    if (B.own >= 0 && !ours && p.r >= 1) { /* marquage : se placer entre un attaquant et le but */ const gxo = p.t ? FT.X1 : FT.X0; let m = null, md = 1e9; for (const o of st.P) { if (o.t === p.t || !o.r || st.P.indexOf(o) === B.own) continue; const d = Math.abs(o.x - gxo); if (d < md && !st.P.some((q, j) => j !== i && q.t === p.t && q._mk === o)) { md = d; m = o; } } if (m && Math.abs(m.x - gxo) < (FT.X1 - FT.X0) * 0.6) { p._mk = m; hx = m.x + (gxo - m.x) * 0.22; hy = m.y + (FT.CY - m.y) * 0.15; } else p._mk = null; } else p._mk = null;
    for (const q of st.P) { if (q === p || q.t !== p.t) continue; const d = dist(q.x, q.y, hx, hy); if (d < 170) { hx += (hx - q.x) / (d || 1) * (170 - d) * 0.8; hy += (hy - q.y) / (d || 1) * (170 - d) * 0.8; } } /* pas de paquet */
    hx = clamp(hx, FT.X0 + 30, FT.X1 - 30); hy = clamp(hy, FT.Y0 + 30, FT.Y1 - 30);
    const dx = hx - p.x, dy = hy - p.y; return Math.hypot(dx, dy) < 15 ? [0, 0] : [dx / 60, dy / 60];
  },
  ball(st, dt) {
    const B = st.B;
    if (B.own >= 0) { const p = st.P[B.own]; B.x = p.x + p.fx * (FT.PR + FT.BR - 2); B.y = p.y + p.fy * (FT.PR + FT.BR - 2); B.vx = p.vx; B.vy = p.vy; B.spin += Math.hypot(p.vx, p.vy) * dt * 0.05;
      /* vol de balle au contact */
      p._prot = Math.max(0, (p._prot || 0) - dt); if (p.r && p._prot <= 0) st.P.forEach((q, j) => { if (q.t !== p.t && q.stun <= 0 && dist(q.x, q.y, B.x, B.y) < FT.PR + FT.BR + 2 && Math.random() < dt * 1.5 * (st.ctl[j] !== undefined ? 1.4 : this.skill(st, q.t))) { B.own = j; p.stun = 0.35; fx('knock'); this.meter(st, q.t, 8); } });
    } else {
      if (this.ballFlight(st, dt)) return;
      /* qui récupère le ballon */
      const sp = Math.hypot(B.vx, B.vy);
      { let bi = -1, bd = 1e9; if (!B.sup) st.P.forEach((q, j) => { if (q.kick > 0 || q.stun > 0 || B.z > (q.r === 0 ? 0.6 : 0.15)) return; const d = dist(q.x, q.y, B.x, B.y), mine = B.pass && st._pr === j, opp = B.pass && B.last !== undefined && st.P[B.last] && st.P[B.last].t !== q.t, reach = q.r === 0 ? FT.PR + FT.BR + 36 : FT.PR + FT.BR + (mine ? 26 : 4); if (d < reach && d < bd && (sp < 900 || q.r === 0 || mine || Math.random() < 0.35) && !(opp && q.r && sp > 380 && Math.random() < 0.55)) { bd = d; bi = j; } }); if (bi >= 0 && B.pow === 1 && st.P[bi].r === 0) { B.pow = 2; /* frappe pleine puissance contre le gardien */ if (Math.random() < 0.4) { const k = st.P[bi]; k.stun = 0.7; k.down = 0.7; k.kick = 0.5; B.vx *= 0.8; B.vy *= 0.8; this.ev(st, 'pierce', { x: Math.round(k.x), y: Math.round(k.y) }); fx('boom'); bi = -1; } else { st._svT = st.P[bi].t; this.ev(st, 'save', { x: Math.round(st.P[bi].x), y: Math.round(st.P[bi].y) }); this.meter(st, st.P[bi].t, 20); } }
      if (bi >= 0) { if (B.pass && B.last !== undefined && st.P[B.last] && st.P[B.last].t === st.P[bi].t && B.last !== bi) { this.meter(st, st.P[bi].t, 13); this.ev(st, 'pc', { t: st.P[bi].t }); } B.pass = 0; B.own = bi; B.pow = 0; st.P[bi]._prot = 0.55; st._pr = -1; if (st.P[bi].r === 0 && sp > 500) fx('clang'); } if (B.pow && sp < 450) B.pow = 0; }
    }
  },
  ballFlight(st, dt, inNet) { /* vol libre : rebonds en hauteur, effet, poteaux, filets */
    const B = st.B;
    B.vz -= 4.6 * dt; B.z += B.vz * dt; if (B.z <= 0) { B.z = 0; if (B.vz < -0.7) { B.vz = -B.vz * 0.48; if (!inNet) fx('bounce'); } else B.vz = 0; }
    const f = Math.exp(-(B.z > 0.02 ? 0.35 : B.sup ? 0.2 : 1.15) * dt); B.vx *= f; B.vy *= f;
    if (B.ct > 0 && B.cs !== undefined && st.inp[B.cs]) { B.ct -= dt; const I = st.inp[B.cs], sp = Math.hypot(B.vx, B.vy) || 1, nx = -B.vy / sp, ny = B.vx / sp, side = I.dx * nx + I.dy * ny; B.vx += nx * side * 1500 * dt; B.vy += ny * side * 1500 * dt; } /* effet : le joystick courbe la frappe juste après le tir */
    if (B.sup) { const gx = B.vx > 0 ? FT.X1 + 30 : FT.X0 - 30, a = Math.atan2(FT.CY - B.y, gx - B.x), sp = Math.hypot(B.vx, B.vy); B.vx += (Math.cos(a) * sp - B.vx) * dt * 3; B.vy += (Math.sin(a) * sp - B.vy) * dt * 3; }
    if (!inNet && B.pass && st._pr >= 0 && st.P[st._pr] && B.z < 0.3) { const q = st.P[st._pr], d = dist(q.x, q.y, B.x, B.y); if (d < 140 && d > 1) { B.vx += (q.x - B.x) / d * 900 * dt; B.vy += (q.y - B.y) / d * 900 * dt; } } /* la passe colle au receveur */
    B.x += B.vx * dt; B.y += B.vy * dt; B.spin += Math.hypot(B.vx, B.vy) * dt * 0.05;
    if (inNet) { const gx = st.celSide ? FT.X1 : FT.X0, d = st.celSide ? 1 : -1; if ((B.x - gx) * d > 40) { B.x = gx + d * 40; B.vx = -B.vx * 0.2; st.net = 1; } B.y = clamp(B.y, FT.CY - FT.GH / 2 + FT.BR, FT.CY + FT.GH / 2 - FT.BR); return false; }
    for (const s of [0, 1]) for (const sy of [-1, 1]) { const px = s ? FT.X1 : FT.X0, py = FT.CY + sy * FT.GH / 2, d = dist(B.x, B.y, px, py); if (d < FT.BR + 7 && B.z < 1) { const nx = (B.x - px) / d, ny = (B.y - py) / d, vn = B.vx * nx + B.vy * ny; if (vn < 0) { B.vx -= 1.8 * vn * nx; B.vy -= 1.8 * vn * ny; B.x = px + nx * (FT.BR + 7); B.y = py + ny * (FT.BR + 7); this.ev(st, 'post', { x: Math.round(px), y: Math.round(py) }); fx('clang' in SFX ? 'clang' : 'bounce'); B.sup = 0; } } } /* poteaux */
    const mouth = Math.abs(B.y - FT.CY) < FT.GH / 2 - FT.BR;
    if ((B.x < FT.X0 - 4 || B.x > FT.X1 + 4) && mouth) { if (B.z > 0.95) { /* au-dessus de la barre : six mètres */ const t = B.x < FT.X0 ? 0 : 1, k = st.P.findIndex((q) => q.t === t && q.r === 0); this.ev(st, 'over', {}); fx('bad'); B.z = 0; B.vz = 0; B.vx = B.vy = 0; B.sup = 0; B.own = k; st.P[k]._hold = 0; return true; } this.goal(st, B.x < FT.X0 ? 1 : 0); return true; }
    if (B.x < FT.X0 + FT.BR && !mouth) { B.x = FT.X0 + FT.BR; B.vx = Math.abs(B.vx) * 0.7; fx('bounce'); } if (B.x > FT.X1 - FT.BR && !mouth) { B.x = FT.X1 - FT.BR; B.vx = -Math.abs(B.vx) * 0.7; fx('bounce'); }
    if (B.y < FT.Y0 + FT.BR) { B.y = FT.Y0 + FT.BR; B.vy = Math.abs(B.vy) * 0.7; fx('bounce'); } if (B.y > FT.Y1 - FT.BR) { B.y = FT.Y1 - FT.BR; B.vy = -Math.abs(B.vy) * 0.7; fx('bounce'); }
    if (B.x < FT.X0 - 40 || B.x > FT.X1 + 40) { B.x = clamp(B.x, FT.X0 + 30, FT.X1 - 30); B.vx = -B.vx * 0.5; }
    if (B.sup && Math.hypot(B.vx, B.vy) < 500) B.sup = 0;
    return false;
  },
  goal(st, team) {
    st.sc[team]++; const sc = st.B.last !== undefined && st.P[st.B.last] ? st.B.last : -1, who = sc >= 0 && st.ctl[sc] !== undefined ? st.ctl[sc] : -1;
    this.ev(st, 'goal', { t: team, x: Math.round(st.B.x), y: Math.round(st.B.y), w: who, sup: st.B.sup ? 1 : 0, own: sc >= 0 && st.P[sc].t !== team ? 1 : 0 }); fx('goal');
    st.cel = 2.6; st.celT = 1 - team; st.celSide = team === 0 ? 1 : 0; st.net = 0; st.slow = 0; st.B.own = -1; st.B.sup = 0;
    for (const p of st.P) if (p.t === team && p.r) { const a = Math.random() * TAU; p.vx = Math.cos(a) * 180; p.vy = Math.sin(a) * 180; } /* ils courent fêter ça */
  },
  /* ---------- tirs au but ---------- */
  startPen(st) { st.pen = { n: [0, 0], g: [0, 0], tm: Math.random() < 0.5 ? 0 : 1, ph: 'aim', t: 0, ay: 0, dive: 0, res: '', rt: 0, sd: 0 }; this.ev(st, 'pen', {}); fx('whistle' in SFX ? 'whistle' : 'tick'); },
  penHuman(st, t) { return st.humans.filter((s) => st.team[s] === t); },
  penUpdate(st, dt) {
    const P = st.pen; P.t += dt; const sh = P.tm, kp = 1 - sh, hs = this.penHuman(st, sh), hk = this.penHuman(st, kp);
    if (P.ph === 'aim') {
      P.ay = Math.sin(P.t * (2.2 + (P.n[0] + P.n[1]) * 0.15)) * 1.08; /* la visée balaie le but */
      for (const s of hk) { const I = st.inp[s]; if (I) P.dive = Math.abs(I.dx) > 0.3 ? Math.sign(I.dx) : 0; }
      const shot = hs.length ? hs.some((s) => { const I = st.inp[s]; return I && (I.br || I.ap); }) : P.t > 1.2 + Math.random() * 1.5;
      if (P.t > 6) P.t = 6;
      if (shot) { if (!hk.length) P.dive = [-1, 0, 1][Math.floor(Math.random() * 3)]; const y = P.ay, save = (P.dive === 0 && Math.abs(y) < 0.38) || (P.dive !== 0 && Math.sign(y) === P.dive && Math.abs(y) > 0.18), out = Math.abs(y) > 1;
        const goal = !save && !out; P._h = P._h || [[], []]; P._h[sh].push(goal ? 1 : 0); P.n[sh]++; if (goal) P.g[sh]++; P.res = out ? 'À côté !' : save ? '🧤 Arrêté !' : '⚽ BUT !'; P.ph = 'shot'; P.rt = 0; P.fy = y; fx(goal ? 'goal' : save ? 'clang' : 'bad'); this.ev(st, 'pk', { g: goal ? 1 : 0 }); if (goal) this.meter(st, sh, 0); }
    } else if (P.ph === 'shot') { P.rt += dt; if (P.rt > 1.6) {
        const [a, b] = P.n, [ga, gb] = P.g, left = (k) => Math.max(0, 5 - P.n[k]);
        const decided = (a <= 5 && b <= 5 && (ga + left(0) < gb || gb + left(1) < ga)) || (a >= 5 && b >= 5 && a === b && ga !== gb);
        if (decided) { st.sc[ga > gb ? 0 : 1]++; st.penW = ga > gb ? 0 : 1; st.penS = ga + '-' + gb; st.pen = null; return this.finish(st); }
        P.tm = 1 - P.tm; P.ph = 'aim'; P.t = 0; P.dive = 0; } }
    for (const s of st.humans) { const I = st.inp[s]; if (I) { I.ap = 0; I.br = 0; } }
    st.inpV = {}; for (const s of st.humans) { const I = st.inp[s]; if (I) st.inpV[s] = [Math.round(I.dx * 100) / 100, Math.round(I.dy * 100) / 100, I.a ? 1 : 0, I.b ? 0.5 : 0]; }
  },
  finish(st) {
    const w = st.penW !== undefined ? st.penW : st.sc[0] > st.sc[1] ? 0 : 1, seats = st.players.filter((p) => st.team[p.seat] === w).map((p) => p.seat);
    if (st.solo) return this.careerEnd(st, w);
    if (false) { const D = (DB.foot = DB.foot || { lv: 1 }); if (w === 0) { D.lv = Math.min(FT.LV, st.lv + 1); saveDB(); win(st, [0], st.lv >= FT.LV ? '🏆 Champion ! Les 30 niveaux sont gagnés' : '⚽ Victoire ' + (st.penS ? 'aux tirs au but ' + st.penS : st.sc[0] + '-' + st.sc[1]) + ' ! Niveau ' + (st.lv + 1) + ' débloqué', 3, false); if (st.lv >= FT.LV) st.over = true; } else win(st, [], 'Défaite ' + st.sc[0] + '-' + st.sc[1] + '… on rejoue le niveau ' + st.lv, 3, false); return; }
    win(st, seats, 'Les ' + ftKit(st, w).n + ' gagnent ' + (st.penS ? 'aux tirs au but (' + st.penS + ') !' : Math.max(...st.sc) + '-' + Math.min(...st.sc) + ' !'), 3.2);
  },
  careerEnd(st, w) {
    const D = ftCareer(), S = st.stats, cup = FT_CUPS[Math.min(D.cup, FT_CUPS.length - 1)], won = w === 0, ga = st.sc[1] - (st.penW !== undefined && st.penW === 1 ? 1 : 0);
    let coins = (won ? 30 : 5) + S.g * 8 + S.sup * 10 + S.vol * 6 + S.lob * 6, msg = [], ch = FT_DAILY[D.daily.ch][0];
    const ok = { volley: S.vol > 0, lob: S.lob > 0, super: S.sup > 0, clean: won && ga <= 0, tackle5: S.tk >= 5, three: S.g >= 3, pass8: S.pass >= 8 }[ch];
    if (ok && !D.daily.done) { D.daily.done = 1; coins += 60; msg.push('Défi du jour réussi ! +60 🪙'); }
    let trophy = '';
    if (won) { D.m++; if (D.m >= cup.o.length) { trophy = cup.e + ' ' + cup.n; coins += cup.g; if (!D.tro.includes(D.cup)) D.tro.push(D.cup); D.cup = Math.min(FT_CUPS.length, D.cup + 1); D.m = 0; } }
    coins = Math.round(coins * (1 + 0.2 * (D.sea - 1))); D.coins += coins; saveDB();
    st.last = { won, sc: st.sc.slice(), pen: st.penS, coins, S: Object.assign({}, S), trophy, msg, opp: st.opp };
    const res = (st.penS ? 'aux tirs au but ' + st.penS : st.sc[0] + '-' + st.sc[1]);
    win(st, won ? [0] : [], trophy ? '🏆 ' + trophy + ' remportée ! +' + coins + ' 🪙' : won ? '⚽ Victoire ' + res + ' ! +' + coins + ' 🪙' : 'Défaite ' + res + '… on rejoue ce match (+' + coins + ' 🪙)', 3, false);
    if (D.cup >= FT_CUPS.length && trophy) { st.last.msg.push('🌍 Champion du monde !', 'Saison ' + (D.sea + 1) + ' : plus dur, +20 % 🪙'); ftCareer(); }
  },
  /* ---------- menu de carrière et boutique (seul) ---------- */
  menuInput(st, raw) {
    for (const ev of raw || []) { if (ev.ty !== 'd') continue; const W = ev.vw || E.BW || 1600, H = ev.vh || E.BH || 900, L = ftMenuL(W, H), D = ftCareer(), hit = (r) => ev.x > r[0] && ev.x < r[0] + r[2] && ev.y > r[1] && ev.y < r[1] + r[3];
      if (st.ph === 'menu') { if (hit(L.play)) { st.ph = null; st.menuDone = 1; this.round(st); st.ph = null; fx('go' in SFX ? 'go' : 'tick'); } else if (hit(L.shop)) { st.ph = 'shop'; st.tab = st.tab || 'kit'; fx('tick'); } }
      else { if (hit(L.back)) { st.ph = 'menu'; this.round(st); st.ph = 'menu'; fx('tick'); continue; }
        ['kit', 'ball', 'stad'].forEach((k, i) => { if (hit(L.tabs[i])) { st.tab = k; fx('tick'); } });
        const items = FT_SHOP[st.tab]; items.forEach((it, i) => { const r = ftShopCell(L, i); if (!hit(r)) return; const pr = it[it.length - 1], own = D.own[st.tab].includes(i);
          if (own) { D.eq[st.tab] = i; fx('pop'); } else if (D.coins >= pr) { D.coins -= pr; D.own[st.tab].push(i); D.eq[st.tab] = i; fx('win'); } else fx('bad'); saveDB(); }); } }
  },
  draw(c, st) { if (st.ph === 'menu' || st.ph === 'shop') return ftMenuDraw(c, st); ftDraw(c, st, this); },
});
/* ================= rendu ================= */
const FTC = { last: 0, goal: 0, gt: 0, crowd: null };
function ftDraw(c, st, g) {
  ftGeom(st); const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null, BW = E.BW || 1600, BH = E.BH || 900, FW = st.fw || 1600, FH = st.fh || 900, X0 = 0, VW = FW, Y0 = 0;
  for (const e of st.ev || []) if (e.i > FTC.last) { FTC.last = e.i; if (e.k === 'goal') { FTC.goal = 2.2; FTC.gt = e.t; } if (e.k === 'gold') FTC.gold = 2; if (e.k === 'tackle') (FTC.pops = FTC.pops || []).push({ x: e.x, y: e.y, t: 1, s: 'TACLE !' }); if (e.k === 'pierce') (FTC.pops = FTC.pops || []).push({ x: e.x, y: e.y, t: 1.2, s: '💥 TRANSPERCÉ !' }); if (e.k === 'save') (FTC.pops = FTC.pops || []).push({ x: e.x, y: e.y, t: 1, s: '🧤 ARRÊT !' });
    const pop = (x, y, t, s2) => (FTC.pops = FTC.pops || []).push({ x, y, t, s: s2 });
    if (e.k === 'volley') pop(e.x, e.y, 1.1, '⚡ VOLÉE !'); if (e.k === 'lob') pop(e.x, e.y, 1, '🌈 LOB !'); if (e.k === 'post') { pop(e.x, e.y, 1, '🔔 POTEAU !'); FTC.shk = 0.25; } if (e.k === 'over') pop(st.fw / 2, st.fh / 2, 1.2, 'Au-dessus !');
    if (e.k === 'super') { FTC.sup = 1.4; FTC.supT = e.t; FTC.shk = 0.5; } if (e.k === 'smfull') FTC.smf = [e.t, 1.6];
    if (e.k === 'goal') { FTC.cz = { x: e.x, y: e.y, t: 0 }; FTC.conf = []; for (let k = 0; k < 140; k++) FTC.conf.push({ x: e.x, y: e.y, vx: rnd(-700, 700), vy: rnd(-900, 100), r: rnd(0, 6), c: [ftKit(st, e.t).c, '#ffd84a', '#ffffff', ftKit(st, e.t).d][k % 4] }); FTC.gw = e.w; FTC.gsup = e.sup; FTC.gown = e.own; FTC.shk = 0.4; } }
  FTC.goal = Math.max(0, FTC.goal - 1 / 60); FTC.sup = Math.max(0, (FTC.sup || 0) - 1 / 60); FTC.shk = Math.max(0, (FTC.shk || 0) - 1 / 60); FTC.gold = Math.max(0, (FTC.gold || 0) - 1 / 60);
  /* tribunes et public */
  const SC = FT_STADC[st.stad] || FT_STADC.jour, snowP = (sea && sea.snow) || st.stad === 'neige';
  if (st.stad === 'sunset') { const sg0 = c.createLinearGradient(0, 0, 0, BH); sg0.addColorStop(0, '#ff9a5a'); sg0.addColorStop(1, '#5a2a4a'); c.fillStyle = sg0; } else c.fillStyle = SC[2]; c.fillRect(-20, -20, BW + 40, BH + 40);
  const sc0 = Math.min(BW / FW, BH / FH); c.save(); c.translate((BW - FW * sc0) / 2, (BH - FH * sc0) / 2); c.scale(sc0, sc0); /* invité avec un autre écran : on ajuste */
  if (FTC.shk) c.translate(Math.sin(T * 70) * FTC.shk * 18, Math.cos(T * 63) * FTC.shk * 12);
  if (st.pen) { ftPenDraw(c, st, T, FW, FH, sea); c.restore(); ftPads_draw(c, st, BW, BH); return; }
  /* caméra : suit le ballon (zoom), pour qu'il reste au centre loin des doigts */
  const nh = (E.mode === 'local' ? ftLocalHumans(st) : [E.mySeat]).length, Zc = st.P ? (nh <= 1 ? 1.5 : nh === 2 ? 1.3 : 1.15) : 1;
  { const B0 = st.B || { x: FW / 2, y: FH / 2, vx: 0, vy: 0, z: 0 }; let tx = B0.x + (B0.vx || 0) * 0.12, ty = B0.y - (B0.z || 0) * 60 + (B0.vy || 0) * 0.12;
    if (!st.P) { tx = FW / 2; ty = FH / 2; }
    let zx = Zc; if (st.cel > 0 && FTC.cz) { const k = Math.min(1, (2.6 - st.cel) * 2) * Math.min(1, st.cel * 2); zx = Zc * (1 + 0.3 * k); tx = lerp(tx, FTC.cz.x, k * 0.8); ty = lerp(ty, FTC.cz.y, k * 0.8); }
    const cm = FTC.cam || (FTC.cam = { x: tx, y: ty, z: zx }), now = performance.now(), dtc = Math.min(0.1, (now - (cm.t || now)) / 1000); cm.t = now;
    const kk = 1 - Math.exp(-dtc * 4.5); cm.x += (tx - cm.x) * kk; cm.y += (ty - cm.y) * kk; cm.z += (zx - cm.z) * (1 - Math.exp(-dtc * 3));
    cm.x = clamp(cm.x, FT.X0 - 40, FT.X1 + 40); cm.y = clamp(cm.y, FT.Y0 - 30, FT.Y1 + 30);
    c.save(); c.translate(FW / 2, FH / 2); c.scale(cm.z, cm.z); c.translate(-cm.x, -cm.y); }
  ftStadium(c, st, FW, FH, T, SC, snowP);
  /* projecteurs */
  for (const [x, y] of [[FT.X0 - 330, FT.Y0 - 330], [FT.X1 + 330, FT.Y0 - 330], [FT.X0 - 330, FT.Y1 + 330], [FT.X1 + 330, FT.Y1 + 330]]) { const lg = c.createRadialGradient(x, y, 10, x, y, st.stad === 'nuit' ? 620 : 420); lg.addColorStop(0, st.stad === 'nuit' ? 'rgba(255,250,220,.55)' : 'rgba(255,250,220,.35)'); lg.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = lg; c.fillRect(x - 420, y - 420, 840, 840); }
  /* panneaux publicitaires */
  { const ads = ['LA RÉCRÉ', '⚽ FOOT', 'GERMYZZR', 'BUT !', 'OLÉ'], cols = ['#ff4d4d', '#2f7bff', '#ffd84a', '#3ddc84', '#a66cff'], M = 78, x0 = FT.X0 - M - 40, x1 = FT.X1 + M + 40, y0 = FT.Y0 - M, y1 = FT.Y1 + M; c.font = `900 20px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = Math.round((x1 - x0) / 190), w = (x1 - x0) / n; for (let k = 0; k < n; k++) for (const y of [y0 - 24, y1 + 2]) { c.fillStyle = cols[(k + (y > FT.CY ? 2 : 0)) % 5]; c.fillRect(x0 + k * w + 3, y, w - 6, 22); c.fillStyle = '#fff'; c.fillText(ads[(k + Math.floor(T / 4)) % 5], x0 + k * w + w / 2, y + 11); }
    const m2 = Math.round((y1 - y0) / 190), h2 = (y1 - y0) / m2; for (let k = 0; k < m2; k++) for (const x of [x0 - 24, x1 + 2]) { const yy = y0 + k * h2; if (Math.abs(yy + h2 / 2 - FT.CY) < FT.GH / 2 + 40) continue; c.fillStyle = cols[(k + 1) % 5]; c.fillRect(x, yy + 3, 22, h2 - 6); c.save(); c.translate(x + 11, yy + h2 / 2); c.rotate(x < FT.CX ? -Math.PI / 2 : Math.PI / 2); c.fillStyle = '#fff'; c.fillText(ads[(k + 2 + Math.floor(T / 4)) % 5], 0, 0); c.restore(); } }
  /* pelouse */
  const PW = FT.X1 - FT.X0, PH = FT.Y1 - FT.Y0, gm = 40;
  c.fillStyle = snowP ? '#e8f1f6' : SC[0]; rr(c, FT.X0 - 118, FT.Y0 - 78, PW + 236, PH + 156, 10); c.fill(); c.fillStyle = 'rgba(0,0,0,.08)'; rr(c, FT.X0 - 118, FT.Y0 - 78, PW + 236, PH + 156, 10); c.fill();
  for (let k = 0; k < 14; k++) { c.fillStyle = snowP ? (k % 2 ? 'rgba(200,220,235,.5)' : 'rgba(255,255,255,.4)') : k % 2 ? SC[1] : SC[0]; c.fillRect(FT.X0 + (k * PW) / 14, FT.Y0, PW / 14 + 1, PH); } c.fillStyle = 'rgba(255,255,255,.04)'; for (let k = 0; k < 6; k++) if (k % 2) c.fillRect(FT.X0, FT.Y0 + (k * PH) / 6, PW, PH / 6);
  { const vg = c.createRadialGradient(FT.CX, FT.CY, PH * 0.3, FT.CX, FT.CY, PW * 0.65); vg.addColorStop(0, 'rgba(255,255,230,.06)'); vg.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = vg; c.fillRect(FT.X0, FT.Y0, PW, PH); }
  c.strokeStyle = snowP ? '#7fa8c8' : 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.strokeRect(FT.X0, FT.Y0, PW, PH); c.beginPath(); c.moveTo(FT.CX, FT.Y0); c.lineTo(FT.CX, FT.Y1); c.stroke();
  c.beginPath(); c.arc(FT.CX, FT.CY, 95, 0, TAU); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(FT.CX, FT.CY, 6, 0, TAU); c.fill();
  for (const s of [-1, 1]) { const gx = s < 0 ? FT.X0 : FT.X1; c.strokeRect(s < 0 ? gx : gx - 230, FT.CY - 220, 230, 440); c.strokeRect(s < 0 ? gx : gx - 90, FT.CY - 140, 90, 280); c.beginPath(); c.arc(gx - s * 160, FT.CY, 5, 0, TAU); c.fill(); c.beginPath(); c.arc(gx - s * 160, FT.CY, 90, s < 0 ? -0.9 : Math.PI - 0.9, s < 0 ? 0.9 : Math.PI + 0.9); c.stroke(); }
  /* buts */
  for (const s of [0, 1]) { const gx = s ? FT.X1 : FT.X0, d0 = s ? 1 : -1, bul = st.cel > 0 && st.celSide === s ? Math.sin(Math.min(1, (2.6 - st.cel) * 3) * Math.PI) * 14 + 6 : 0, d = d0 * (1 + bul / 42), y0 = FT.CY - FT.GH / 2; c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(s ? gx : gx - 42 - bul, y0, 42 + bul, FT.GH); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let k = 0; k <= 42; k += 8) { c.beginPath(); c.moveTo(gx + d * k, y0); c.lineTo(gx + d * k, y0 + FT.GH); c.stroke(); } for (let k = 0; k <= FT.GH; k += 10) { c.beginPath(); c.moveTo(gx, y0 + k); c.lineTo(gx + d * 42, y0 + k); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx + d * 42, y0); c.lineTo(gx + d * 42, y0 + FT.GH); c.lineTo(gx, y0 + FT.GH); c.stroke(); }
  if (!st.P) return;
  const B = st.B;
  /* joueurs */
  const order = st.P.map((p, i) => i).sort((a, b) => st.P[a].y - st.P[b].y);
  for (const i of order) { const p = st.P[i], k = ftKit(st, p.t), hs = st.ctl ? st.ctl[i] : undefined, run = Math.hypot(p.vx, p.vy) > 30 ? Math.sin(T * 16 + i) : 0;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(p.x + 4, p.y + 14, FT.PR, 8, 0, 0, TAU); c.fill();
    if (hs !== undefined) { c.strokeStyle = SEATS[hs].c; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y + 6, FT.PR + 10, 0, TAU); c.stroke(); c.fillStyle = SEATS[hs].c; c.beginPath(); const a = Math.atan2(p.fy, p.fx); c.moveTo(p.x + Math.cos(a) * (FT.PR + 22), p.y + 6 + Math.sin(a) * (FT.PR + 22)); c.lineTo(p.x + Math.cos(a + 0.35) * (FT.PR + 11), p.y + 6 + Math.sin(a + 0.35) * (FT.PR + 11)); c.lineTo(p.x + Math.cos(a - 0.35) * (FT.PR + 11), p.y + 6 + Math.sin(a - 0.35) * (FT.PR + 11)); c.fill(); }
    c.save(); c.translate(p.x, p.y); if (p.slide > 0) { c.rotate(Math.atan2(p.fy, p.fx) * 0.3); c.fillStyle = 'rgba(230,240,220,.5)'; for (let d = 1; d < 5; d++) { c.beginPath(); c.arc(-p.fx * d * 12, -p.fy * d * 12 + 10, 9 - d, 0, TAU); c.fill(); } } if (p.down > 0) { c.rotate(1.35 * (p.t ? -1 : 1)); c.scale(1, 0.8); } else if (p.stun > 0) c.rotate(Math.sin(T * 30) * 0.2);
    const gk = p.r === 0, shirt = gk ? ((st.gkc && st.gkc[p.t]) || (p.t ? '#3ddc84' : '#ffd84a')) : k.c, dark = gk ? (ftDE(shirt, '#1a1a24') < 30 ? '#ffd84a' : '#1a1a24') : k.d;
    c.fillStyle = '#ffd8b0'; c.fillRect(-9 + run * 4, 10, 6, 11); c.fillRect(3 - run * 4, 10, 6, 11); c.fillStyle = '#f4f4f4'; c.fillRect(-9 + run * 4, 16, 6, 5); c.fillRect(3 - run * 4, 16, 6, 5); c.fillStyle = '#1a1a24'; c.fillRect(-10 + run * 4, 20, 8, 5); c.fillRect(2 - run * 4, 20, 8, 5); /* jambes, chaussettes, crampons */
    c.fillStyle = dark; rr(c, -12, 2, 24, 10, 4); c.fill(); /* short */
    c.strokeStyle = '#ffd8b0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-15, -4); c.lineTo(-19 - run * 3, 6); c.moveTo(15, -4); c.lineTo(19 + run * 3, 6); c.stroke(); /* bras qui balancent */
    const sg = c.createLinearGradient(-FT.PR, 0, FT.PR, 0); sg.addColorStop(0, shade(shirt, 0.2)); sg.addColorStop(1, shade(shirt, -0.2)); c.fillStyle = sg; c.beginPath(); c.ellipse(0, -2, FT.PR * 0.85, FT.PR * 0.72, 0, 0, TAU); c.fill(); c.strokeStyle = dark; c.lineWidth = 2.5; c.stroke();
    if (!gk) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-3, -15, 6, 26); }
    c.fillStyle = '#fff'; c.font = `900 16px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(gk ? '1' : String(p.r + 6 + p.t * 3), 0, 0);
    c.fillStyle = '#ffd8b0'; c.beginPath(); c.arc(p.fx * 4, -14, 10, 0, TAU); c.fill(); c.fillStyle = ['#3a2a1a', '#e8c060', '#1a1a1a', '#a0522d'][(i * 3) % 4]; c.beginPath(); c.arc(p.fx * 4, -17, 10, Math.PI, 0); c.fill();
    if (sea && sea.k === 'noel') { c.fillStyle = '#e8323c'; c.beginPath(); c.moveTo(-10 + p.fx * 4, -22); c.lineTo(10 + p.fx * 4, -22); c.lineTo(-p.fx * 14, -38); c.fill(); }
    c.restore();
    if (hs !== undefined && B.own === i && st.inpV && st.inpV[hs] && st.inpV[hs][3] > 0) { const ch = Math.min(1, st.inpV[hs][3]), full = ch >= 0.97, w = 64; c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, p.x - w / 2 - 3, p.y - 66, w + 6, 14, 7); c.fill(); c.fillStyle = full ? (Math.floor(T * 12) % 2 ? '#ff3b1a' : '#ffd84a') : ch > 0.66 ? '#ff9a3d' : ch > 0.33 ? '#ffd84a' : '#3ddc84'; rr(c, p.x - w / 2, p.y - 63, w * ch, 8, 4); c.fill(); if (full) emoji(c, '🔥', p.x + w / 2 + 16, p.y - 59, 22, 0); }
    if (hs !== undefined && p.sta < 0.98) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y + 6, FT.PR + 17, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); c.strokeStyle = p.sta > 0.3 ? '#9fe0ff' : '#ff7a5a'; c.beginPath(); c.arc(p.x, p.y + 6, FT.PR + 17, Math.PI * 0.8 - p.sta * Math.PI * 0.6, Math.PI * 0.8); c.stroke(); }
    if (p.spr) { c.fillStyle = 'rgba(230,240,220,.45)'; for (let d = 1; d < 4; d++) { c.beginPath(); c.arc(p.x - p.vx * d * 0.03, p.y + 16 - p.vy * d * 0.03, 6 - d, 0, TAU); c.fill(); } }
    if (p.down > 0) for (let k = 0; k < 3; k++) { const a = T * 6 + (k * TAU) / 3; emoji(c, '💫', p.x + Math.cos(a) * 22, p.y - 26 + Math.sin(a) * 7, 16, 0); }
    if (hs !== undefined) { const pl = st.players[hs]; c.font = `800 18px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(pl.emo, p.x, p.y - 38); c.fillStyle = '#fff'; c.fillText(pl.emo, p.x, p.y - 38); } }
  for (const q of FTC.pops || []) { q.t -= 1 / 60; c.globalAlpha = Math.max(0, Math.min(1, q.t * 2)); c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#1a1a24'; const y = q.y - 50 - (1 - q.t) * 40; c.strokeText(q.s, q.x, y); c.fillStyle = '#ffd84a'; c.fillText(q.s, q.x, y); c.globalAlpha = 1; } FTC.pops = (FTC.pops || []).filter((q) => q.t > 0);
  /* aide à la construction : coéquipier qui recevrait la passe */
  { const loc = E.mode === 'local' ? ftLocalHumans(st) : [E.mySeat];
    for (const sx of loc) { const i = st.P.findIndex((p, j) => st.ctl[j] === sx); if (i < 0) continue; const p = st.P[i];
      if (B.own === i) { const v = (st.inpV && st.inpV[sx]) || [0, 0], dx = Math.hypot(v[0], v[1]) > 0.2 ? v[0] : p.fx, dy = Math.hypot(v[0], v[1]) > 0.2 ? v[1] : p.fy, j = (() => { const a = g.passTarget(st, i, dx, dy); return a; })();
        if (j >= 0) { const q = st.P[j]; c.save(); c.globalAlpha = 0.55; c.strokeStyle = SEATS[sx].c; c.lineWidth = 4; c.setLineDash([12, 12]); c.lineDashOffset = -T * 40; c.beginPath(); c.moveTo(p.x, p.y + 10); c.lineTo(q.x, q.y + 10); c.stroke(); c.setLineDash([]); c.globalAlpha = 0.8 + Math.sin(T * 8) * 0.2; c.lineWidth = 5; c.beginPath(); c.ellipse(q.x, q.y + 14, FT.PR + 8, 12, 0, 0, TAU); c.stroke(); c.restore(); } } } }

  /* ballon */
  if (B.pow === 1 || B.pow === 2) { for (let k = 1; k < 7; k++) { c.globalAlpha = 0.5 - k * 0.07; c.fillStyle = k < 3 ? '#ffd84a' : '#ff6a2a'; c.beginPath(); c.arc(B.x - B.vx * k * 0.012, B.y - B.vy * k * 0.012, FT.BR + 4 - k, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (B.sup) { for (let k = 1; k < 12; k++) { c.globalAlpha = 0.7 - k * 0.055; c.fillStyle = ['#ffffff', '#9fe0ff', '#a66cff', '#ff4dd2'][k % 4]; c.beginPath(); c.arc(B.x - B.vx * k * 0.01, B.y - B.vy * k * 0.01, FT.BR + 9 - k * 0.6, 0, TAU); c.fill(); } c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 6; k++) { const a = T * 20 + k; c.moveTo(B.x, B.y); c.lineTo(B.x + Math.cos(a) * 30, B.y + Math.sin(a) * 30); } c.stroke(); }
  const bz = B.z * 60; c.fillStyle = `rgba(0,0,0,${0.3 - Math.min(0.2, B.z * 0.2)})`; c.beginPath(); c.ellipse(B.x + 3 + bz * 0.3, B.y + 6, FT.BR * (1 - Math.min(0.4, B.z * 0.4)), 5, 0, 0, TAU); c.fill();
  if (sea && sea.k === 'halloween') emoji(c, '🎃', B.x, B.y - bz, 28, B.spin);
  else { c.save(); c.translate(B.x, B.y - bz); c.rotate(B.spin); const zs = 1 + bz * 0.006; c.scale(zs, zs); ftBall(c, st.ball || 'classic', T); c.restore(); }
  if (FTC.conf && st.cel > 0) for (const q of FTC.conf) { q.vy += 900 / 60; q.x += q.vx / 60; q.y += q.vy / 60; q.vx *= 0.99; q.r += 0.2; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c; c.fillRect(-5, -3, 10, 6); c.restore(); }
  c.restore(); /* fin caméra */
  { const cm = FTC.cam, hs2 = E.mode === 'local' ? ftLocalHumans(st) : [E.mySeat]; if (cm) for (const sx of hs2) { const i = st.P.findIndex((p, j) => st.ctl[j] === sx); if (i < 0) continue; const p = st.P[i], X = FW / 2 + (p.x - cm.x) * cm.z, Y = FH / 2 + (p.y - cm.y) * cm.z;
      if (X > 30 && X < FW - 30 && Y > 120 && Y < FH - 30) continue; const ex = clamp(X, 46, FW - 46), ey = clamp(Y, 140, FH - 46), a = Math.atan2(Y - ey, X - ex);
      c.fillStyle = SEATS[sx].c; c.beginPath(); c.arc(ex, ey, 26, 0, TAU); c.fill(); c.beginPath(); c.moveTo(ex + Math.cos(a) * 40, ey + Math.sin(a) * 40); c.lineTo(ex + Math.cos(a + 0.6) * 24, ey + Math.sin(a + 0.6) * 24); c.lineTo(ex + Math.cos(a - 0.6) * 24, ey + Math.sin(a - 0.6) * 24); c.fill(); emoji(c, st.players[sx].emo, ex, ey, 26, 0); } }
  { const loc = E.mode === 'local' ? ftLocalHumans(st) : [E.mySeat]; if (st.B && st.B.own >= 0 && st.P[st.B.own].r === 0 && loc.some((sx) => st.team[sx] === st.P[st.B.own].t)) { const tx = '🧤 Le gardien a le ballon : A pour le demander'; c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(tx).width + 40; c.fillStyle = 'rgba(10,15,30,.82)'; rr(c, FW / 2 - tw / 2, FH - 150, tw, 56, 28); c.fill(); c.fillStyle = '#fff'; c.fillText(tx, FW / 2, FH - 122); } }
  /* tableau d'affichage */
  const CX = FW / 2; c.fillStyle = 'rgba(10,15,30,.85)'; rr(c, CX - 240, 10, 480, 86, 22); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 50px ${FONT}`; c.fillStyle = ftKit(st, 0).c; c.fillText(st.sc[0], CX - 150, 54); c.fillStyle = ftKit(st, 1).c; c.fillText(st.sc[1], CX + 150, 54);
  const tm = Math.max(0, Math.ceil(st.clk)); c.fillStyle = st.gold ? '#ffd84a' : '#fff'; c.font = `900 36px ${FONT}`; c.fillText(st.gold ? 'BUT EN OR' : Math.floor(tm / 60) + ':' + String(tm % 60).padStart(2, '0'), CX, 44); c.font = `700 20px ${FONT}`; c.fillStyle = '#bbb'; c.fillText(st.solo ? FT_CUPS[Math.min(ftCareer().cup, 5)].n + ' · ' + (ftKit(st, 1).n || '') : 'Bleus  ·  Rouges', CX, 78);
  for (const t of [0, 1]) { const m = (st.sm || [0, 0])[t] / 100, x0 = t ? CX + 250 : CX - 250 - 200, full = m >= 1; c.fillStyle = 'rgba(10,15,30,.85)'; rr(c, x0 - 6, 30, 212, 34, 17); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, x0, 38, 200, 18, 9); c.fill(); const gr = c.createLinearGradient(x0, 0, x0 + 200, 0); gr.addColorStop(0, ftKit(st, t).c); gr.addColorStop(1, full ? (Math.floor(T * 8) % 2 ? '#ffd84a' : '#ffffff') : '#a66cff'); c.fillStyle = gr; rr(c, t ? x0 : x0 + 200 * (1 - m), 38, 200 * m, 18, 9); c.fill(); c.font = `900 16px ${FONT}`; c.fillStyle = '#fff'; c.fillText(full ? '⚡ SUPER PRÊT !' : '⚡ SUPER', x0 + 100, 48); } /* jauges de super-tir */
  c.restore();
  if (sea && sea.garland) seaGarland(c, 0, BW, 8, T, sea.garland, 12);
  if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 60; i++) { const x = ((i * 173 + Math.sin(T * 0.6 + i) * 40) % BW + BW) % BW, y = (i * 131 + T * (30 + (i % 4) * 15)) % BH; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); } }
  ftPads_draw(c, st, BW, BH);
  if (st.freeze > 0 && FTC.goal <= 0 && !(st.cel > 0)) { c.fillStyle = 'rgba(10,15,30,.6)'; rr(c, BW / 2 - 150, BH / 2 - 50, 300, 90, 30); c.fill(); c.fillStyle = '#fff'; c.font = `900 44px ${FONT}`; c.fillText('Coup d’envoi', BW / 2, BH / 2 - 5); }
  if (FTC.goal > 0) { const k = Math.min(1, (2.2 - FTC.goal) * 4), wob = 1 + Math.sin(T * 12) * 0.04; c.save(); c.translate(BW / 2, BH / 2 - 40); c.scale(k * wob, k * wob); c.font = `900 150px ${FONT}`; c.lineWidth = 16; c.strokeStyle = '#1a1a24'; const t1 = FTC.gown ? 'CSC !' : FTC.gsup ? 'SUPER BUT !' : 'BUT !'; c.strokeText(t1, 0, 0); c.fillStyle = ftKit(st, FTC.gt).c; c.fillText(t1, 0, 0); if (FTC.gw >= 0 && st.players[FTC.gw]) { c.font = `900 44px ${FONT}`; c.lineWidth = 8; const t2 = st.players[FTC.gw].emo + ' ' + st.players[FTC.gw].name; c.strokeText(t2, 0, 100); c.fillStyle = '#fff'; c.fillText(t2, 0, 100); } c.restore(); }
  if (FTC.sup > 0) { c.save(); c.globalAlpha = Math.min(1, FTC.sup); const g2 = c.createLinearGradient(0, 0, BW, 0); g2.addColorStop(0, 'rgba(166,108,255,0)'); g2.addColorStop(0.5, 'rgba(166,108,255,.55)'); g2.addColorStop(1, 'rgba(166,108,255,0)'); c.fillStyle = g2; c.fillRect(0, BH / 2 - 70, BW, 140); c.font = `900 90px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 12; c.strokeStyle = '#1a1a24'; c.strokeText('⚡ SUPER TIR ⚡', BW / 2 + (1.4 - FTC.sup) * 60, BH / 2); c.fillStyle = '#ffd84a'; c.fillText('⚡ SUPER TIR ⚡', BW / 2 + (1.4 - FTC.sup) * 60, BH / 2); c.restore(); }
  if (FTC.smf && FTC.smf[1] > 0) { FTC.smf[1] -= 1 / 60; c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#1a1a24'; c.strokeText('⚡ Super-tir prêt : ' + ftKit(st, FTC.smf[0]).n + ' !', BW / 2, 150); c.fillStyle = ftKit(st, FTC.smf[0]).c; c.fillText('⚡ Super-tir prêt : ' + ftKit(st, FTC.smf[0]).n + ' !', BW / 2, 150); }
}
/* tribunes tout autour du terrain (pré-dessinées une fois), le public saute sur les buts */
function ftStadium(c, st, FW, FH, T, SC, snowP) {
  const M = 900, key = [FW, FH, st.stad, snowP ? 1 : 0, st.kits ? st.kits.join() : ''].join(), sc = 0.5;
  if (!FTC.std || FTC.std.key !== key) {
    const W = FW + M * 2, H = FH + M * 2, cv = document.createElement('canvas'); cv.width = Math.ceil(W * sc); cv.height = Math.ceil(H * sc); const g = cv.getContext('2d'); g.scale(sc, sc); g.translate(M, M);
    const night = st.stad === 'nuit', base = night ? '#141a2c' : st.stad === 'sunset' ? '#3a2438' : '#2a3140';
    g.fillStyle = base; g.fillRect(-M, -M, W, H);
    const px0 = FT.X0 - 130, py0 = FT.Y0 - 92, px1 = FT.X1 + 130, py1 = FT.Y1 + 92; /* bord intérieur des tribunes */
    const k0 = ftKit(st, 0), k1 = ftKit(st, 1), crowdC = ['#ff4d4d', '#2f7bff', '#ffd84a', '#ffffff', '#3ddc84', '#ff8fc7', '#ff9a3a', '#a66cff', '#f4d0b0', '#6a4a3a'];
    const band = (d0, d1, fill) => { g.fillStyle = fill; g.beginPath(); g.rect(px0 - d1, py0 - d1, px1 - px0 + d1 * 2, py1 - py0 + d1 * 2); g.rect(px0 - d0, py0 - d0, px1 - px0 + d0 * 2, py1 - py0 + d0 * 2); g.fill('evenodd'); };
    band(0, 26, night ? '#3a4256' : '#8a8f98'); /* allée */
    let rnd2 = 12345; const R = () => ((rnd2 = (rnd2 * 16807) % 2147483647) / 2147483647);
    const tiers = [[26, 330], [380, 640]];
    for (const [a, b] of tiers) {
      for (let d = a, row = 0; d < b; d += 30, row++) {
        band(d, d + 30, row % 2 ? (night ? '#2a3044' : '#5a6070') : (night ? '#323a50' : '#6a7080'));
        /* sièges + spectateurs sur les 4 côtés */
        const L = [[px0 - d - 15, py0 - d - 15, px1 + d + 15, py0 - d - 15], [px0 - d - 15, py1 + d + 15, px1 + d + 15, py1 + d + 15], [px0 - d - 15, py0 - d - 15, px0 - d - 15, py1 + d + 15], [px1 + d + 15, py0 - d - 15, px1 + d + 15, py1 + d + 15]];
        for (const [x0, y0, x1, y1] of L) { const len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len / 22);
          for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (k % 14 === 0) continue; /* escaliers */
            const home = x < FT.CX; g.fillStyle = home ? k0.d : k1.d; g.fillRect(x - 9, y - 9, 18, 18);
            if (R() < 0.82) { const col = R() < 0.45 ? (home ? k0.c : k1.c) : crowdC[Math.floor(R() * crowdC.length)]; g.fillStyle = col; g.beginPath(); g.arc(x, y + 2, 8, 0, TAU); g.fill(); g.fillStyle = ['#f4d0b0', '#c88a5a', '#8a5a3a', '#f0c090'][Math.floor(R() * 4)]; g.beginPath(); g.arc(x, y - 4, 5, 0, TAU); g.fill(); if (R() < 0.08) { g.fillStyle = home ? k0.c : k1.c; g.fillRect(x - 3, y - 26, 4, 22); g.fillRect(x + 1, y - 26, 16, 10); } } } }
      }
      /* escaliers clairs */
      g.fillStyle = night ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.18)';
      for (let k = 0; k * 308 < px1 - px0 + 2 * b; k++) { const x = px0 - b + k * 308 + 3; g.fillRect(x, py0 - b, 16, b - a); g.fillRect(x, py1 + a, 16, b - a); }
    }
    band(330, 380, night ? '#1a1f2e' : '#3a3f4c'); /* coursive + loges vitrées */
    g.fillStyle = night ? '#ffe9a8' : '#9fd0ef'; for (const [y0, y1] of [[py0 - 372, py0 - 340], [py1 + 340, py1 + 372]]) for (let x = px0 - 360; x < px1 + 360; x += 60) g.fillRect(x, y0 + 6, 46, 20);
    band(640, 720, night ? '#0e121e' : '#1e2230'); /* toit */
    g.strokeStyle = snowP ? '#e8f1f6' : night ? '#2a3044' : '#4a5060'; g.lineWidth = 6; for (let x = px0 - 720; x < px1 + 720; x += 80) { g.beginPath(); g.moveTo(x, py0 - 720); g.lineTo(x + 40, py0 - 640); g.lineTo(x + 80, py0 - 720); g.moveTo(x, py1 + 720); g.lineTo(x + 40, py1 + 640); g.lineTo(x + 80, py1 + 720); g.stroke(); }
    if (snowP) { g.fillStyle = 'rgba(255,255,255,.75)'; band(690, 720, 'rgba(255,255,255,.7)'); }
    /* pylônes d'éclairage aux coins */
    for (const [x, y] of [[px0 - 330, py0 - 330], [px1 + 330, py0 - 330], [px0 - 330, py1 + 330], [px1 + 330, py1 + 330]]) { g.fillStyle = '#1a1a24'; g.fillRect(x - 60, y - 40, 120, 80); g.fillStyle = '#fffbe0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillRect(x - 52 + i * 28, y - 32 + j * 34, 22, 28); }
    FTC.std = { key, cv, M, sc };
  }
  const D = FTC.std, jump = FTC.goal > 0 ? Math.abs(Math.sin(T * 14)) * 5 : 0;
  c.drawImage(D.cv, -D.M, -D.M - jump, D.cv.width / D.sc, D.cv.height / D.sc);
}
function ftPads_draw(c, st, BW, BH) { if (E.xr || GP.used) return; /* manette : pas de boutons à l'écran */
  const B = st.B, T = performance.now() / 1000;
  const hs = E.mode === 'guest' || E.mode === 'host' ? [E.mySeat] : ftLocalHumans(st), pads = ftPads(hs.length, BW, BH);
  pads.forEach((pd, k) => { const s = hs[k], v = (st.inpV && st.inpV[s]) || [0, 0, 0, 0], col = SEATS[s] ? SEATS[s].c : '#fff', own = B.own >= 0 && st.ctl && st.ctl[B.own] === s;
    c.globalAlpha = 0.85; c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(pd.st[0], pd.st[1], 95, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(pd.st[0] + v[0] * 70, pd.st[1] + v[1] * 70, 42, 0, TAU); c.fill();
    for (const [r, lab, sub] of [['a', 'A', st.pen ? (st.pen.tm === st.team[s] ? 'tirer' : '') : own ? 'passe' : 'changer'], ['b', 'B', st.pen ? (st.pen.tm === st.team[s] ? 'tirer' : '⬅ plonger ➡') : own ? (st.sm && st.sm[st.team[s]] >= 100 ? 'SUPER ⚡' : 'tir') : 'tacle']]) { const [x, y] = pd[r], on = r === 'a' ? v[2] : v[3] > 0; c.fillStyle = on ? col : 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x, y, 62, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
      if (r === 'b' && v[3] > 0 && own) { c.strokeStyle = '#ffd84a'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 72, -Math.PI / 2, -Math.PI / 2 + v[3] * TAU); c.stroke(); }
      c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText(lab, x, y - 6); c.font = `800 17px ${FONT}`; c.fillText(sub, x, y + 28); }
    c.globalAlpha = 1; });
}
function ftPenDraw(c, st, T, FW, FH, sea) {
  const P = st.pen, sh = P.tm, gx = FW - 240, gy = FH / 2 + 40, GW = Math.min(520, FH * 0.62), GHh = GW * 0.36;
  const bg = c.createLinearGradient(0, 0, 0, FH); bg.addColorStop(0, '#1d2a4a'); bg.addColorStop(0.45, '#2f6b3a'); bg.addColorStop(1, '#3f9f45'); c.fillStyle = bg; c.fillRect(-40, -40, FW + 80, FH + 80);
  for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; c.fillRect(0, FH * 0.45 + k * FH * 0.07, FW, FH * 0.07); }
  /* le but vu de face */
  const x0 = FW / 2 - GW / 2, y0 = gy - GHh; c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x0, y0, GW, GHh); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; for (let x = x0; x <= x0 + GW; x += 18) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, gy); c.stroke(); } for (let y = y0; y <= gy; y += 18) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + GW, y); c.stroke(); }
  c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.moveTo(x0, gy); c.lineTo(x0, y0); c.lineTo(x0 + GW, y0); c.lineTo(x0 + GW, gy); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(FW / 2 - 4, gy + FH * 0.25, 8, 8);
  /* gardien */
  const kp = 1 - sh, kc = kp ? '#3ddc84' : '#ffd84a', shot = P.ph === 'shot', dv = shot ? P.dive : 0, kprog = shot ? Math.min(1, P.rt * 3) : 0, kx = FW / 2 + dv * GW * 0.32 * kprog, ky = gy - 70 + (dv ? kprog * 20 : 0);
  c.save(); c.translate(kx, ky); c.rotate(dv * kprog * 1.1); c.fillStyle = kc; rr(c, -26, -40, 52, 70, 16); c.fill(); c.fillStyle = '#ffd8b0'; c.beginPath(); c.arc(0, -58, 20, 0, TAU); c.fill(); c.strokeStyle = kc; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, -30); c.lineTo(-52, -70 + Math.sin(T * 5) * 6); c.moveTo(22, -30); c.lineTo(52, -70 - Math.sin(T * 5) * 6); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-54, -74, 11, 0, TAU); c.arc(54, -74, 11, 0, TAU); c.fill(); c.fillStyle = '#1a1a24'; c.fillRect(-20, 28, 14, 40); c.fillRect(6, 28, 14, 40); c.restore();
  if (!shot && st.humans.some((s) => st.team[s] === kp) && P.dive) { c.fillStyle = 'rgba(255,255,255,.5)'; c.font = `900 50px ${FONT}`; c.textAlign = 'center'; c.fillText(P.dive < 0 ? '⬅' : '➡', FW / 2 + P.dive * GW * 0.32, y0 - 30); }
  /* visée et ballon */
  const aimX = FW / 2 + (shot ? P.fy : P.ay) * GW / 2, aimY = y0 + GHh * 0.45;
  if (!shot) { c.strokeStyle = ftKit(st, sh).c; c.lineWidth = 6; c.beginPath(); c.arc(aimX, aimY, 26, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(aimX - 36, aimY); c.lineTo(aimX + 36, aimY); c.moveTo(aimX, aimY - 36); c.lineTo(aimX, aimY + 36); c.stroke(); }
  const bk = shot ? Math.min(1, P.rt * 2.5) : 0, bx = lerp(FW / 2, aimX, bk), by = lerp(gy + FH * 0.25, aimY, bk) - Math.sin(bk * Math.PI) * 60, br = lerp(26, 12, bk);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(bx, lerp(gy + FH * 0.25, gy, bk) + 18, br, br * 0.35, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.strokeStyle = '#1a1a24'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(bx, by, br * 0.3, 0, TAU); c.fill();
  /* tireur */
  if (!shot || P.rt < 0.3) { const sx = FW / 2 - 70, sy = gy + FH * 0.25 + 40; c.fillStyle = ftKit(st, sh).c; rr(c, sx - 24, sy - 70, 48, 64, 16); c.fill(); c.fillStyle = '#ffd8b0'; c.beginPath(); c.arc(sx, sy - 88, 18, 0, TAU); c.fill(); c.fillStyle = '#1a1a24'; c.fillRect(sx - 18, sy - 8, 12, 34); c.fillRect(sx + 6, sy - 8 + (shot ? -14 : 0), 12, 34); }
  /* tableau des tirs au but */
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(10,15,30,.85)'; rr(c, FW / 2 - 330, 14, 660, 120, 24); c.fill(); c.fillStyle = '#ffd84a'; c.font = `900 34px ${FONT}`; c.fillText('TIRS AU BUT', FW / 2, 40);
  for (const t of [0, 1]) { const y = 74 + t * 36; c.fillStyle = ftKit(st, t).c; c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.fillText(ftKit(st, t).n, FW / 2 - 310, y); c.textAlign = 'center'; for (let k = 0; k < Math.max(5, P.n[t]); k++) { const x = FW / 2 - 140 + k * 46, done = k < P.n[t]; c.fillStyle = done ? (P._h && P._h[t] && P._h[t][k] ? '#3ddc84' : '#ff4d5e') : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.fillText(P.g[t], FW / 2 + 290, y); }
  if (shot) { c.font = `900 110px ${FONT}`; c.lineWidth = 14; c.strokeStyle = '#1a1a24'; c.strokeText(P.res, FW / 2, FH * 0.32); c.fillStyle = P.res.indexOf('BUT') >= 0 ? ftKit(st, sh).c : '#fff'; c.fillText(P.res, FW / 2, FH * 0.32); }
  else { const me = st.humans.length ? st.team[st.humans[0]] : -1; c.font = `800 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText(st.humans.some((s) => st.team[s] === sh) ? 'Les ' + ftKit(st, sh).n + ' tirent : touche Ⓐ ou Ⓑ au bon moment !' : st.humans.some((s) => st.team[s] === kp) ? 'Garde les ' + ftKit(st, kp).n + ' : joystick ⬅ ou ➡ pour plonger' : 'Les ' + ftKit(st, sh).n + ' tirent…', FW / 2, 165); }
}
/* ---------- écrans de carrière ---------- */
function ftMenuL(W, H) { return { play: [W / 2 + 80, H - 190, 440, 130], shop: [W / 2 - 520, H - 190, 440, 130], back: [40, 150, 200, 80], tabs: [0, 1, 2].map((i) => [W / 2 - 390 + i * 270, 140, 250, 70]), W, H }; }
function ftShopCell(L, i) { const cols = 4, w = Math.min(330, (L.W - 200) / cols), h = 250; return [L.W / 2 - (cols * (w + 20)) / 2 + (i % cols) * (w + 20), 250 + Math.floor(i / cols) * (h + 20), w, h]; }
function ftBtn(c, r, txt, col, sub) { c.fillStyle = col; rr(c, r[0], r[1], r[2], r[3], 30); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 46px ${FONT}`; c.fillText(txt, r[0] + r[2] / 2, r[1] + r[3] / 2 - (sub ? 12 : 0)); if (sub) { c.font = `700 22px ${FONT}`; c.fillText(sub, r[0] + r[2] / 2, r[1] + r[3] / 2 + 30); } }
function ftMiniKit(c, x, y, s, k) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = k.c; c.beginPath(); c.moveTo(-30, -36); c.lineTo(-12, -42); c.quadraticCurveTo(0, -32, 12, -42); c.lineTo(30, -36); c.lineTo(44, -14); c.lineTo(30, -6); c.lineTo(26, 40); c.lineTo(-26, 40); c.lineTo(-30, -6); c.lineTo(-44, -14); c.closePath(); c.fill(); c.strokeStyle = k.d; c.lineWidth = 4; c.stroke(); c.fillStyle = k.d; c.fillRect(-5, -38, 10, 78); c.restore(); }
function ftMenuDraw(c, st) {
  const W = E.BW || 1600, H = E.BH || 900, D = ftCareer(), T = performance.now() / 1000, L = ftMenuL(W, H), sea = typeof seaTheme === 'function' ? seaTheme() : null;
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#16213a'); bg.addColorStop(1, '#0c3a1f'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
  for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? 'rgba(80,180,90,.08)' : 'rgba(0,0,0,.06)'; c.fillRect(0, H * 0.5 + k * H * 0.06, W, H * 0.06); }
  if (sea && sea.garland) seaGarland(c, 0, W, 8, T, sea.garland, 12);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  /* pièces */
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, W - 300, 30, 260, 80, 40); c.fill(); c.fillStyle = '#ffd84a'; c.font = `900 42px ${FONT}`; c.fillText('🪙 ' + D.coins, W - 170, 72);
  if (st.ph === 'shop') {
    ftBtn(c, L.back, '⬅', 'rgba(255,255,255,.15)'); c.fillStyle = '#fff'; c.font = `900 56px ${FONT}`; c.fillText('🛍️ Boutique', W / 2, 80);
    ['👕 Maillots', '⚽ Ballons', '🏟️ Stades'].forEach((t, i) => { const r = L.tabs[i], on = st.tab === ['kit', 'ball', 'stad'][i]; c.fillStyle = on ? '#3ddc84' : 'rgba(255,255,255,.12)'; rr(c, r[0], r[1], r[2], r[3], 35); c.fill(); c.fillStyle = '#fff'; c.font = `800 30px ${FONT}`; c.fillText(t, r[0] + r[2] / 2, r[1] + r[3] / 2); });
    FT_SHOP[st.tab].forEach((it, i) => { const r = ftShopCell(L, i), own = D.own[st.tab].includes(i), eq = D.eq[st.tab] === i, pr = it[it.length - 1], cx = r[0] + r[2] / 2;
      c.fillStyle = eq ? 'rgba(61,220,132,.25)' : 'rgba(255,255,255,.08)'; rr(c, r[0], r[1], r[2], r[3], 26); c.fill(); c.strokeStyle = eq ? '#3ddc84' : 'rgba(255,255,255,.2)'; c.lineWidth = 4; c.stroke();
      if (st.tab === 'kit') ftMiniKit(c, cx, r[1] + 100, 1.3, { c: it[1], d: it[2] }); else if (st.tab === 'ball') { c.save(); c.translate(cx, r[1] + 100); c.scale(3.6, 3.6); ftBall(c, it[1], T); c.restore(); } else ftStadThumb(c, it[1], r[0] + 20, r[1] + 30, r[2] - 40, 130);
      c.fillStyle = '#fff'; c.font = `800 28px ${FONT}`; c.fillText(it[0], cx, r[1] + 190); c.font = `900 26px ${FONT}`; c.fillStyle = eq ? '#3ddc84' : own ? '#c8d4ea' : D.coins >= pr ? '#ffd84a' : '#ff7a7a'; c.fillText(eq ? '✓ Équipé' : own ? 'Choisir' : '🪙 ' + pr, cx, r[1] + 226); });
    return;
  }
  /* carrière */
  const ci = Math.min(D.cup, FT_CUPS.length - 1), cup = FT_CUPS[ci], done = D.cup >= FT_CUPS.length;
  c.fillStyle = '#fff'; c.font = `900 52px ${FONT}`; c.fillText('⚽ Carrière' + (D.sea > 1 ? ' · Saison ' + D.sea + ' ' + '⭐'.repeat(Math.min(5, D.sea - 1)) : ''), W / 2, 70); if (D.wc) { c.font = `800 26px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('🌍 × ' + D.wc + ' Coupe' + (D.wc > 1 ? 's' : '') + ' du monde', W / 2, 106); }
  FT_CUPS.forEach((cp, i) => { const x = W / 2 + (i - 2.5) * 130, y = 160, got = D.tro.includes(i), cur = i === ci && !done; c.fillStyle = cur ? 'rgba(255,216,74,.25)' : 'rgba(255,255,255,.07)'; c.beginPath(); c.arc(x, y, 48, 0, TAU); c.fill(); if (cur) { c.strokeStyle = '#ffd84a'; c.lineWidth = 4; c.stroke(); } c.globalAlpha = got || cur ? 1 : 0.3; emoji(c, got ? cp.e : i > ci ? '🔒' : cp.e, x, y, 50, cur ? Math.sin(T * 3) * 0.1 : 0); c.globalAlpha = 1; });
  if (done) { c.font = `900 60px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('🌍 Champion du monde !', W / 2, H / 2 - 60); }
  else {
    c.fillStyle = '#ffd84a'; c.font = `900 40px ${FONT}`; c.fillText(cup.e + ' ' + cup.n + ' · ' + FT_RND[4 - cup.o.length + D.m], W / 2, 240);
    /* tableau de la coupe */
    cup.o.forEach((oi, k) => { const O = FT_TEAMS[oi], x = W / 2 + (k - (cup.o.length - 1) / 2) * 230, y = 300, st2 = k < D.m ? '✅' : k === D.m ? '▶' : ''; c.fillStyle = k === D.m ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; rr(c, x - 105, y - 30, 210, 60, 20); c.fill(); c.fillStyle = k < D.m ? '#3ddc84' : '#fff'; c.font = `700 20px ${FONT}`; c.fillText(st2 + ' ' + O[0], x, y); });
    /* prochain adversaire */
    const O = FT_TEAMS[st.opp], K = FT_SHOP.kit[D.eq.kit], y0 = H / 2 + 60, sty = FT_STY[O[3]];
    ftMiniKit(c, W / 2 - 330, y0, 1.6, { c: K[1], d: K[2] }); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.fillText('Ton équipe', W / 2 - 330, y0 + 100);
    c.font = `900 80px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('VS', W / 2, y0);
    ftMiniKit(c, W / 2 + 330, y0, 1.6, st.kits && st.kits[1] ? st.kits[1] : { c: O[1], d: O[2] }); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.fillText(O[0], W / 2 + 330, y0 + 100); c.font = `700 26px ${FONT}`; c.fillStyle = '#c8d4ea'; c.fillText(sty[1] + ' ' + sty[0] + ' · ' + (() => { const n = Math.min(5, Math.ceil((st.lv || O[4]) / 2)); return '★'.repeat(n) + '☆'.repeat(5 - n) + ((st.lv || 0) > 10 ? ' +' : ''); })(), W / 2 + 330, y0 + 140);
  }
  /* dernier match */
  if (st.last) { const R = st.last; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 30, H / 2 - 120, 330, 300, 24); c.fill(); c.textAlign = 'left'; c.fillStyle = R.won ? '#3ddc84' : '#ff7a7a'; c.font = `900 30px ${FONT}`; c.fillText((R.won ? 'Victoire ' : 'Défaite ') + R.sc[0] + '-' + R.sc[1], 50, H / 2 - 85); c.font = `700 22px ${FONT}`; c.fillStyle = '#fff';
    [['⚽ Buts', R.S.g], ['🤝 Passes', R.S.pass], ['🦵 Tacles', R.S.tk], ['⚡ Super-buts', R.S.sup], ['🪙 Gagné', R.coins]].forEach(([a, b], k) => c.fillText(a + ' : ' + b, 50, H / 2 - 40 + k * 34)); R.msg.forEach((m, k) => { c.fillStyle = '#ffd84a'; c.fillText(m, 50, H / 2 + 140 + k * 28); }); c.textAlign = 'center'; }
  /* défi du jour */
  const dly = FT_DAILY[D.daily.ch]; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, W - 390, H / 2 - 120, 360, 160, 24); c.fill(); c.fillStyle = '#ffd84a'; c.font = `900 26px ${FONT}`; c.fillText('🎯 Défi du jour', W - 210, H / 2 - 85); c.fillStyle = '#fff'; c.font = `700 22px ${FONT}`; const words = dly[1].split(' '); let line = '', ly = H / 2 - 45; for (const w2 of words) { if ((line + ' ' + w2).length > 26) { c.fillText(line, W - 210, ly); line = w2; ly += 28; } else line = (line ? line + ' ' : '') + w2; } c.fillText(line, W - 210, ly); c.fillStyle = D.daily.done ? '#3ddc84' : '#c8d4ea'; c.fillText(D.daily.done ? '✓ Réussi' : '+60 🪙', W - 210, ly + 36);
  if (!done) ftBtn(c, L.play, '▶ JOUER', '#2e9e4f'); ftBtn(c, L.shop, '🛍️ Boutique', '#5a6ad8');
}
function ftBall(c, kind, T) { /* ballon dessiné en (0,0), rayon ~11 */
  const R = FT.BR, base = { classic: '#fff', retro: '#c8955a', gold: '#ffd84a', beach: '#fff', neon: '#1a1a24', planet: '#3b7dd8' }[kind] || '#fff';
  c.fillStyle = base; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  if (kind === 'beach') { ['#ff4d4d', '#ffd84a', '#3b7dd8'].forEach((col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, k * 2.09, k * 2.09 + 1.05); c.fill(); }); }
  else if (kind === 'planet') { c.fillStyle = '#3ddc84'; c.beginPath(); c.arc(-3, -2, 5, 0, TAU); c.arc(4, 4, 3, 0, TAU); c.fill(); }
  else if (kind === 'retro') { c.strokeStyle = '#6b4226'; c.lineWidth = 1.5; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(-R, k * 5); c.quadraticCurveTo(0, k * 5 + 4, R, k * 5); c.stroke(); } }
  else { c.fillStyle = kind === 'neon' ? '#3ddc84' : kind === 'gold' ? '#a8801a' : '#1a1a24'; for (let k = 0; k < 5; k++) { const a = (k * TAU) / 5; c.beginPath(); c.arc(Math.cos(a) * 7, Math.sin(a) * 7, 2.6, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); }
  c.strokeStyle = kind === 'neon' ? '#3ddc84' : '#1a1a24'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
  if (kind === 'gold' || kind === 'neon') { c.globalAlpha = 0.35 + 0.2 * Math.sin(T * 6); c.strokeStyle = kind === 'gold' ? '#fff6b0' : '#3ddc84'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R + 3, 0, TAU); c.stroke(); c.globalAlpha = 1; }
}
const FT_STADC = { jour: ['#3d9a43', '#4cb352', '#2a2f3a'], nuit: ['#2a6b33', '#327a3b', '#0a0d16'], neige: ['#e8f1f6', '#d4e4ee', '#3a4a5a'], plage: ['#e8c88a', '#f0d49a', '#4aa8d8'], sunset: ['#4a8a3a', '#5a9a44', '#5a2a4a'] };
function ftStadThumb(c, k, x, y, w, h) { const C = FT_STADC[k]; c.fillStyle = C[2]; rr(c, x, y, w, h, 14); c.fill(); c.fillStyle = C[0]; c.fillRect(x + 14, y + 22, w - 28, h - 44); c.fillStyle = C[1]; for (let i = 0; i < 6; i += 2) c.fillRect(x + 14 + ((w - 28) * i) / 6, y + 22, (w - 28) / 6, h - 44); c.strokeStyle = k === 'neige' ? '#7fa8c8' : '#fff'; c.lineWidth = 2; c.strokeRect(x + 14, y + 22, w - 28, h - 44); c.beginPath(); c.moveTo(x + w / 2, y + 22); c.lineTo(x + w / 2, y + h - 22); c.stroke(); }
