'use strict';
/* ===== Sudoku, Mots croisés express, Super Run, Tirs au but ===== */

/* ---------- course de casse-têtes : outils communs ---------- */
function pzViewSeat(st) { if (E.mode !== 'local') return E.mySeat; const h = st.players.find((p) => !p.bot); return h ? h.seat : -1; }
function pzBots(st, dt, total, done) { // les robots « avancent » dans leur grille
  for (const p of st.players) { if (!p.bot || p.fin) continue; p._t = (p._t ?? rnd(2, 4)) - dt; if (p._t <= 0) { p._t = rnd(...[[0, 0], [7, 13], [4.5, 8], [2.8, 5]][p.bot]); p.prog = Math.min(total, (p.prog || 0) + 1); if (p.prog >= total) done(p); } }
}
function pzBar(c, st, total, prog) {
  const n = st.players.length; if (n < 2) return;
  st.players.forEach((p, i) => { const w = 940 / n, x = 30 + i * w, k = clamp(prog(p) / total, 0, 1); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 4, 30, w - 8, 70, 20); c.fill(); c.fillStyle = SEATS[p.seat].c; rr(c, x + 4, 30, (w - 8) * k, 70, 20); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 34, 65, 34, 0); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(Math.round(k * 100) + ' %', x + 62, 66); });
}

/* ---------- SUDOKU ---------- */
function sdCands(g, i) { const r = (i / 9) | 0, c = i % 9, br = r - (r % 3), bc = c - (c % 3), used = new Set(); for (let k = 0; k < 9; k++) { used.add(g[r * 9 + k]); used.add(g[k * 9 + c]); used.add(g[(br + ((k / 3) | 0)) * 9 + bc + (k % 3)]); } const o = []; for (let v = 1; v <= 9; v++) if (!used.has(v)) o.push(v); return o; }
function sdSolve(g, limit, rand) { // nombre de solutions (jusqu'à limit) ; remplit g avec la première
  let best = -1, bc = null; for (let i = 0; i < 81; i++) if (!g[i]) { const cs = sdCands(g, i); if (!cs.length) return 0; if (!bc || cs.length < bc.length) { best = i; bc = cs; if (cs.length === 1) break; } }
  if (best < 0) return 1; let n = 0; if (rand) shuffle(bc);
  for (const v of bc) { g[best] = v; n += sdSolve(g, limit - n, rand); if (n >= limit) { if (limit === 1) return n; break; } } if (n === 0 || limit > 1) g[best] = 0; return n;
}
function sdMake(clues) {
  const sol = new Array(81).fill(0); sdSolve(sol, 1, true);
  const g = sol.slice(); let filled = 81;
  for (const i of shuffle([...Array(81).keys()])) { if (filled <= clues) break; const v = g[i]; g[i] = 0; const t = g.slice(); if (sdSolve(t, 2, false) !== 1) g[i] = v; else filled--; }
  return { g, sol };
}
defGame({
  id: 'sudoku', name: 'Sudoku', icon: '✍️', cat: 'strategie', min: 1, max: 4, humans: [1, 1], target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#5c6bc0', '#1a237e'],
  tag: 'Seul, ou en course en ligne',
  how: 'Remplis la grille : chaque ligne, chaque colonne et chaque carré de 3×3 doit contenir les chiffres de 1 à 9, une seule fois. Touche une case, puis un chiffre en bas. Les erreurs s’affichent en rouge. À plusieurs (en ligne ou contre des robots), c’est une course : le premier qui complète sa grille gagne !',
  init(st) { st.H = stretchH(40, 2); st.lv = 0; },
  round(st) { const P = sdMake([34, 30, 27][st.lv % 3]); st.g0 = P.g; st.sol = P.sol; st.ps = {}; for (const p of st.players) { st.ps[p.seat] = { u: P.g.slice(), err: 0, sel: -1 }; p.prog = 0; p.fin = 0; } st.t = 0; st.total = P.g.filter((v) => !v).length; },
  geo(st) { const cs = 106, y0 = 150; return { cs, x0: 500 - cs * 4.5, y0, py: y0 + cs * 9 + 40 }; },
  finish(st, p) { p.fin = 1; if (st.players.length === 1) { st.over = true; win(st, [p.seat], '🏆 Grille finie en ' + Math.floor(st.t / 60) + ' min ' + Math.floor(st.t % 60) + ' s', 4); } else { st.over = true; win(st, [p.seat], pname(st, p.seat) + ' finit sa grille en premier !', 4); } },
  update(st, dt, pr, held, taps) {
    if (!st.ps || st.phase !== 'play') return;
    st.t += dt; pzBots(st, dt, st.total, (p) => this.finish(st, p)); if (st.phase !== 'play') return;
    const G = this.geo(st);
    for (const t of taps) {
      const s = t.seat >= 0 ? t.seat : pzViewSeat(st), P = st.ps[s], p = st.players[s]; if (!P || p.bot) continue;
      const cx = Math.floor((t.x - G.x0) / G.cs), cy = Math.floor((t.y - G.y0) / G.cs);
      if (cx >= 0 && cy >= 0 && cx < 9 && cy < 9) { P.sel = cy * 9 + cx; fx('tap'); continue; }
      for (let k = 0; k < 10; k++) { const bx = 30 + (k % 5) * 190, by = G.py + ((k / 5) | 0) * 140; if (t.x > bx && t.x < bx + 175 && t.y > by && t.y < by + 125 && P.sel >= 0 && !st.g0[P.sel]) {
        const v = k === 9 ? 0 : k + 1; P.u[P.sel] = v; if (v && v !== st.sol[P.sel]) { P.err++; fx('bad'); } else fx('pop');
        p.prog = P.u.filter((x, i) => !st.g0[i] && x === st.sol[i]).length; if (p.prog >= st.total) this.finish(st, p); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#f5f3ec'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.ps) return;
    const vs = pzViewSeat(st), P = st.ps[vs], G = this.geo(st), cs = G.cs;
    pzBar(c, st, st.total, (p) => p.prog || 0);
    if (!P) return;
    const sv = P.sel >= 0 ? P.u[P.sel] : 0;
    for (let i = 0; i < 81; i++) {
      const r = (i / 9) | 0, k = i % 9, x = G.x0 + k * cs, y = G.y0 + r * cs, sr = (P.sel / 9) | 0, sc = P.sel % 9, rel = P.sel >= 0 && (r === sr || k === sc || ((r / 3) | 0) === ((sr / 3) | 0) && ((k / 3) | 0) === ((sc / 3) | 0));
      c.fillStyle = i === P.sel ? '#ffe08a' : sv && P.u[i] === sv ? '#ffd0a8' : rel ? '#e6ecf7' : '#fff'; c.fillRect(x, y, cs, cs);
      const v = P.u[i]; if (v) { c.fillStyle = st.g0[i] ? '#1a237e' : v !== st.sol[i] ? '#e53935' : '#3f7fd8'; c.font = `${st.g0[i] ? 900 : 700} ${cs * 0.55}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, x + cs / 2, y + cs / 2 + 3); }
    }
    for (let k = 0; k <= 9; k++) { c.strokeStyle = '#1a237e'; c.lineWidth = k % 3 ? 1.5 : 5; c.beginPath(); c.moveTo(G.x0 + k * cs, G.y0); c.lineTo(G.x0 + k * cs, G.y0 + 9 * cs); c.moveTo(G.x0, G.y0 + k * cs); c.lineTo(G.x0 + 9 * cs, G.y0 + k * cs); c.stroke(); }
    for (let k = 0; k < 10; k++) { const left = 9 - P.u.filter((x, i) => x === k + 1 && x === st.sol[i]).length; cBtn(c, { x: 30 + (k % 5) * 190, y: G.py + ((k / 5) | 0) * 140, w: 175, h: 125, label: k === 9 ? '⌫' : String(k + 1), fs: 54, col: k === 9 ? '#cfd6e0' : left <= 0 ? '#e0e0e0' : '#ffd84a' }); }
    c.fillStyle = '#555'; c.font = `800 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⏱ ' + Math.floor(st.t / 60) + ':' + String(Math.floor(st.t % 60)).padStart(2, '0') + '   ·   erreurs : ' + P.err, 500, G.py + 310);
  },
});

/* ---------- MOTS CROISÉS EXPRESS ---------- */
const MC_DICO = 'CHAT:Animal qui miaule|CHIEN:Meilleur ami de l’homme|SOLEIL:Il brille le jour|LUNE:Elle éclaire la nuit|POMME:Fruit croqué par Blanche-Neige|BANANE:Fruit jaune des singes|ECOLE:On y apprend à lire|LIVRE:On le lit page après page|MAISON:On y habite|VOITURE:Elle roule sur la route|VELO:Deux roues et des pédales|AVION:Il vole avec des passagers|BATEAU:Il flotte sur l’eau|TRAIN:Il roule sur des rails|PIANO:Touches noires et blanches|GUITARE:Instrument à six cordes|TAMBOUR:On tape dessus en rythme|NEIGE:Flocons blancs de l’hiver|PLUIE:Elle tombe des nuages|NUAGE:Il cache le soleil|OCEAN:Immense étendue d’eau salée|RIVIERE:Cours d’eau|MONTAGNE:Les Alpes en sont pleines|FORET:Beaucoup d’arbres ensemble|ARBRE:Il a des racines et des branches|FLEUR:La rose en est une|ABEILLE:Elle fait le miel|PAPILLON:Ancienne chenille|LAPIN:Il adore les carottes|CHEVAL:On le monte au galop|VACHE:Elle donne du lait|COCHON:Il fait groin groin|MOUTON:Il donne de la laine|POULE:Elle pond des œufs|CANARD:Il fait coin coin|LION:Roi de la savane|TIGRE:Grand félin rayé|ELEPHANT:Il a une trompe|GIRAFE:Animal au très long cou|SINGE:Il grimpe aux arbres|SERPENT:Il rampe et siffle|TORTUE:Elle porte sa maison|REQUIN:Poisson aux dents redoutables|BALEINE:Le plus grand animal marin|DAUPHIN:Mammifère marin joueur|PIZZA:Spécialité italienne ronde|GATEAU:On souffle les bougies dessus|FROMAGE:Le camembert en est un|PAIN:La baguette en est un|BEURRE:On l’étale sur la tartine|CAFE:Boisson noire du matin|LAIT:Boisson blanche|SUCRE:Il adoucit le café|CHOCOLAT:Friandise au cacao|FRAISE:Fruit rouge du printemps|CERISE:Petit fruit rouge à noyau|ORANGE:Fruit et couleur|CITRON:Fruit jaune et acide|TOMATE:Rouge, dans la ratatouille|CAROTTE:Légume orange|SALADE:Feuilles vertes en vinaigrette|SOUPE:On la mange chaude à la cuillère|HIVER:Saison froide|NOEL:Fête du 25 décembre|ROI:Il porte une couronne|REINE:Épouse du roi|CHATEAU:Demeure du roi|PIRATE:Il cherche des trésors|TRESOR:Coffre plein d’or|ROBOT:Machine qui imite l’humain|FUSEE:Elle part dans l’espace|ETOILE:Elle brille dans le ciel nocturne|PLANETE:La Terre en est une|MER:La Méditerranée en est une|PLAGE:Sable au bord de l’eau|SABLE:Grains de la plage|VAGUE:La mer en fait|ILE:Terre entourée d’eau|PONT:Il enjambe la rivière|ROUTE:Les voitures y roulent|VILLE:Paris en est une|PARIS:Capitale de la France|ROME:Capitale de l’Italie|FRANCE:Pays de la tour Eiffel|JOUET:Cadeau d’enfant|BALLON:On joue au foot avec|DOMINO:Pièce à points|HORLOGE:Elle donne l’heure|LAMPE:Elle éclaire la pièce|CHAISE:On s’assoit dessus|TABLE:On mange dessus|LIT:On dort dedans|PORTE:On l’ouvre pour entrer|FENETRE:On regarde dehors à travers|CLE:Elle ouvre la serrure|STYLO:On écrit avec|CRAYON:Il se taille|GOMME:Elle efface|CAHIER:On écrit dedans à l’école|MUSIQUE:Art des sons|DANSE:On la fait en rythme|CHANSON:Elle a des couplets|FILM:On le regarde au cinéma|JARDIN:On y plante des légumes|NID:Maison de l’oiseau|OEUF:La poule le pond|LOUP:Il hurle à la lune|OURS:Il raffole du miel|RENARD:Animal rusé au pelage roux|HIBOU:Oiseau de nuit|ZEBRE:Cheval rayé|KOALA:Il mange de l’eucalyptus|PINGOUIN:Oiseau en smoking|FOOT:Sport du ballon rond|TENNIS:Sport de raquette|SKI:Sport de glisse sur neige|PISCINE:On y nage|VACANCES:Pas d’école !|CADEAU:On le déballe|BOUGIE:Elle brûle sur le gâteau|SORCIERE:Elle vole sur un balai|FANTOME:Il fait bouh|DRAGON:Il crache du feu|FEE:Elle a une baguette magique|NUIT:Le contraire du jour|MATIN:Début de la journée|SOIR:Fin de la journée|ARGENT:On paie avec|TELEPHONE:On appelle avec|ORDINATEUR:On y tape au clavier|RADIO:On l’écoute|CIRQUE:Clowns et acrobates|CLOWN:Il a un nez rouge|MAGIE:Tours de passe-passe'.split('|').map((x) => x.split(':'));
function mcMake() {
  const W = 11, H = 13, G = new Array(W * H).fill(''), words = [], pool = shuffle(MC_DICO.filter(([w]) => w.length >= 3 && w.length <= 9));
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : G[y * W + x]);
  const fit = (w, x, y, d) => { // d : 0 horizontal, 1 vertical
    const dx = d ? 0 : 1, dy = d ? 1 : 0; let cross = 0;
    if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
    for (let i = 0; i < w.length; i++) { const X = x + dx * i, Y = y + dy * i, v = at(X, Y); if (v === null) return -1; if (v) { if (v !== w[i]) return -1; cross++; } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1; }
    return cross;
  };
  const put = (w, x, y, d, clue) => { for (let i = 0; i < w.length; i++) G[(y + (d ? i : 0)) * W + x + (d ? 0 : i)] = w[i]; words.push({ w, x, y, d, clue }); };
  const first = pool.find(([w]) => w.length >= 6 && w.length <= 9); put(first[0], Math.floor((W - first[0].length) / 2), 5, 0, first[1]);
  for (const [w, clue] of pool) {
    if (words.length >= 10) break; if (words.some((o) => o.w === w)) continue;
    let best = null; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const d of [0, 1]) { const f = fit(w, x, y, d); if (f > 0 && (!best || f > best.f || (f === best.f && Math.random() < 0.3))) best = { x, y, d, f }; }
    if (best) put(w, best.x, best.y, best.d, clue);
  }
  // numérotation
  const starts = [...new Set(words.map((o) => o.y * W + o.x))].sort((a, b) => a - b); words.forEach((o) => (o.n = starts.indexOf(o.y * W + o.x) + 1)); words.sort((a, b) => a.n - b.n || a.d - b.d);
  return { W, H, G, words, total: G.filter((v) => v).length };
}
const MC_KEYS = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN⌫'];
// loupe : le mot choisi s'affiche en grand par-dessus la grille, pour jouer facilement sur téléphone
function wzCells(P, w) { return [...Array(w.w.length).keys()].map((k) => (w.y + (w.d ? k : 0)) * P.W + w.x + (w.d ? 0 : k)); }
function wzGeo(st, w) { const H = st.H || 1000, bs = Math.min(120, 920 / w.w.length), y = Math.max(160, (H - 360) / 2 - 150); return { bs, x0: 500 - (bs * w.w.length) / 2, y, by: y + 170, h: 330 }; }
function wzTap(st, S, P, w, t) { // renvoie true si la loupe a traité la touche
  const Z = wzGeo(st, w); if (t.y > (st.H || 1000) - 360) return false;
  if (t.y > Z.by && t.y < Z.by + Z.bs && t.x > Z.x0 && t.x < Z.x0 + Z.bs * w.w.length) { S.sel = wzCells(P, w)[Math.floor((t.x - Z.x0) / Z.bs)]; S.d = w.d; fx('tap'); return true; }
  if (t.y < Z.y - 20 || t.y > Z.y + Z.h + 20) { S.zoom = 0; fx('tap'); return true; } // toucher à côté : on referme
  return true;
}
function wzDraw(c, st, S, P, w, col) {
  const H = st.H || 1000, Z = wzGeo(st, w), cells = wzCells(P, w);
  c.fillStyle = 'rgba(10,12,25,.55)'; c.fillRect(0, 0, 1000, H - 360);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 26, Z.y + 10, 948, Z.h, 30); c.fill(); c.fillStyle = '#fffaf2'; rr(c, 20, Z.y, 960, Z.h, 30); c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 40px ${FONT}`; c.fillText((w.d ? '↓ ' : '→ ') + w.clue, 500, Z.y + 60, 920); c.font = `800 26px ${FONT}`; c.fillStyle = '#777'; c.fillText(w.w.length + ' lettres · touche à côté pour fermer', 500, Z.y + 112);
  cells.forEach((i, k) => { const x = Z.x0 + k * Z.bs, sel = S.sel === i, v = S.u[i]; c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, x + 4, Z.by + 7, Z.bs - 8, Z.bs - 8, 12); c.fill(); c.fillStyle = sel ? '#ffe08a' : '#fff'; rr(c, x + 4, Z.by + 2, Z.bs - 8, Z.bs - 8, 12); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); if (v) { c.fillStyle = v === P.G[i] ? '#1a2a3a' : '#e53935'; c.font = `900 ${Z.bs * 0.6}px ${FONT}`; c.fillText(v, x + Z.bs / 2, Z.by + Z.bs / 2 + 3); } });
}
defGame({
  id: 'motscroises', name: 'Mots croisés express', icon: '✏️', cat: 'strategie', min: 1, max: 4, humans: [1, 1], target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#26a69a', '#004d40'],
  tag: 'Une grille neuve à chaque partie',
  how: 'Une petite grille de mots croisés est fabriquée à chaque partie. Touche une case : la définition du mot s’affiche ; touche-la encore pour passer du mot horizontal au mot vertical. Tape les lettres avec le clavier en bas (pas d’accents). Les mauvaises lettres s’affichent en rouge. À plusieurs, en ligne ou contre des robots : le premier qui remplit sa grille gagne !',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.P = mcMake(); st.ps = {}; for (const p of st.players) { st.ps[p.seat] = { u: st.P.G.map(() => ''), sel: -1, d: 0 }; p.prog = 0; p.fin = 0; } st.t = 0; },
  geo(st) { const P = st.P, cs = Math.min(84, 940 / P.W, ((st.H || 1000) - 760) / P.H); return { cs, x0: 500 - (cs * P.W) / 2, y0: 130 }; },
  wordAt(st, i, d) { const P = st.P, x = i % P.W, y = (i / P.W) | 0; return P.words.find((o) => o.d === d && (d ? o.x === x && y >= o.y && y < o.y + o.w.length : o.y === y && x >= o.x && x < o.x + o.w.length)); },
  finish(st, p) { p.fin = 1; st.over = true; win(st, [p.seat], st.players.length === 1 ? '🏆 Grille finie en ' + Math.floor(st.t) + ' s !' : pname(st, p.seat) + ' remplit sa grille en premier !', 4); },
  type(st, s, ch) {
    const S = st.ps[s], P = st.P, p = st.players[s]; if (S.sel < 0) return; const w = this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d); if (!w) return; S.d = w.d;
    const step = (k) => { const x = S.sel % P.W + (w.d ? 0 : k), y = ((S.sel / P.W) | 0) + (w.d ? k : 0), j = y * P.W + x; if (x >= w.x && y >= w.y && (w.d ? y < w.y + w.w.length : x < w.x + w.w.length)) S.sel = j; };
    if (ch === '⌫') { if (!S.u[S.sel]) step(-1); S.u[S.sel] = ''; fx('tap'); }
    else { S.u[S.sel] = ch; fx(ch === P.G[S.sel] ? 'pop' : 'bad'); step(1); }
    p.prog = S.u.filter((v, i) => v && v === P.G[i]).length; if (p.prog >= P.total) this.finish(st, p);
    if (S.zoom && wzCells(P, w).every((i) => S.u[i] === P.G[i])) { S.zoom = 0; fx('good'); } // mot trouvé : la loupe se referme
  },
  kbRect(st, r, k) { const H = st.H || 1000, row = MC_KEYS[r], kw = r === 2 ? 118 : 94, x0 = 500 - (row.length * kw) / 2; return [x0 + k * kw + 3, H - 330 + r * 105, kw - 6, 95]; },
  update(st, dt, pr, held, taps) {
    if (!st.P || st.phase !== 'play') return;
    st.t += dt; pzBots(st, dt, st.P.total, (p) => this.finish(st, p)); if (st.phase !== 'play') return;
    const G = this.geo(st), P = st.P;
    for (const t of taps) {
      const s = t.seat >= 0 ? t.seat : pzViewSeat(st), S = st.ps[s]; if (!S || st.players[s].bot) continue;
      if (S.zoom && S.sel >= 0) { const w = this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d); if (w && wzTap(st, S, P, w, t)) return; }
      const cx = Math.floor((t.x - G.x0) / G.cs), cy = Math.floor((t.y - G.y0) / G.cs);
      if (cx >= 0 && cy >= 0 && cx < P.W && cy < P.H && P.G[cy * P.W + cx]) { const i = cy * P.W + cx; if (S.sel === i) S.d = 1 - S.d; else { S.sel = i; if (!this.wordAt(st, i, S.d)) S.d = 1 - S.d; } S.zoom = 1; fx('tap'); return; }
      for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { this.type(st, s, MC_KEYS[r][k]); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#eef6f4'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.P) return;
    const P = st.P, G = this.geo(st), cs = G.cs, vs = pzViewSeat(st), S = st.ps[vs];
    pzBar(c, st, P.total, (p) => p.prog || 0); if (!S) return;
    const cur = S.sel >= 0 ? this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d) : null;
    for (let i = 0; i < P.W * P.H; i++) {
      const x = G.x0 + (i % P.W) * cs, y = G.y0 + ((i / P.W) | 0) * cs; if (!P.G[i]) continue;
      const inCur = cur && (cur.d ? i % P.W === cur.x && ((i / P.W) | 0) >= cur.y && ((i / P.W) | 0) < cur.y + cur.w.length : ((i / P.W) | 0) === cur.y && i % P.W >= cur.x && i % P.W < cur.x + cur.w.length);
      c.fillStyle = i === S.sel ? '#ffe08a' : inCur ? '#c8ece6' : '#fff'; c.fillRect(x, y, cs, cs); c.strokeStyle = '#00695c'; c.lineWidth = 2; c.strokeRect(x, y, cs, cs);
      const w = P.words.find((o) => o.y * P.W + o.x === i); if (w) { c.fillStyle = '#00695c'; c.font = `800 ${cs * 0.26}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(w.n, x + 3, y + 2); }
      if (S.u[i]) { c.fillStyle = S.u[i] === P.G[i] ? '#1a3d38' : '#e53935'; c.font = `900 ${cs * 0.6}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.u[i], x + cs / 2, y + cs / 2 + 3); }
    }
    const cy = G.y0 + P.H * cs + 20; c.fillStyle = '#00695c'; rr(c, 30, cy, 940, 110, 24); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (cur) { c.font = `900 30px ${FONT}`; c.fillText(cur.n + (cur.d ? ' ↓ ' : ' → ') + cur.clue, 500, cy + 42, 900); c.font = `800 24px ${FONT}`; c.fillText('(' + cur.w.length + ' lettres)', 500, cy + 82); } else { c.font = `800 28px ${FONT}`; c.fillText('Touche une case pour voir sa définition', 500, cy + 55); }
    if (S.zoom && cur) wzDraw(c, st, S, P, cur, '#00695c');
    for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); cBtn(c, { x, y, w, h, label: MC_KEYS[r][k], fs: 40, col: MC_KEYS[r][k] === '⌫' ? '#cfd6e0' : '#fff' }); }
  },
});

/* ---------- MOTS FLÉCHÉS ---------- */
const MF_DICO = [["OR", "Métal précieux", "Symbole Au"], ["UN", "Premier nombre", "Article indéfini"], ["IL", "Pronom masculin", "Il pleut, ___ neige"], ["ET", "Mot de liaison", "Conjonction de coordination"], ["EN", "Préposition", "Pronom adverbial"], ["LA", "Note ou article", "Note du diapason"], ["SI", "Note ou condition", "Avec des ___, on mettrait Paris en bouteille"], ["DO", "Première note", "Ut"], ["RE", "Deuxième note", "Note après do"], ["MI", "Troisième note", "À ___-chemin"], ["FA", "Quatrième note", "Clé de ___"], ["OS", "Dans le squelette", "Tibia ou fémur"], ["AS", "Carte maîtresse", "Champion"], ["NE", "Avant pas", "Négation"], ["ON", "Pronom indéfini", "Pronom très général"], ["ES", "Tu ___ là", "Tu ___ (être)"], ["OU", "Ceci ___ cela", "Conjonction d’alternative"], ["NU", "Sans vêtement", "Dépouillé"], ["LU", "Pas encore ___", "Parcouru des yeux"], ["VU", "Ni ___ ni connu", "Aperçu"], ["EU", "J’ai ___ peur", "Participe d’avoir"], ["TU", "Toi", "Pronom de la deuxième personne"], ["SA", "Son féminin", "Possessif féminin"], ["MA", "Ma maison", "Possessif"], ["TE", "Je ___ vois", "Pronom complément"], ["SE", "Il ___ lave", "Pronom réfléchi"], ["LE", "Article", "Article défini"], ["ME", "Il ___ parle", "Pronom complément"], ["DE", "Préposition", "Particule nobiliaire"], ["IF", "Arbre toxique", "Conifère des cimetières"], ["AN", "Douze mois", "Révolution terrestre"], ["NI", "Ni oui ___ non", "Conjonction négative"], ["SU", "Je l’ai ___", "Connu"], ["PU", "Il a ___ venir", "Participe de pouvoir"], ["MU", "Mis en mouvement", "Poussé à agir"], ["SOL", "Il est sous nos pieds", "Plancher des vaches"], ["MER", "Grande étendue salée", "La grande bleue"], ["LIT", "Pour dormir", "Couche"], ["NEZ", "On respire avec", "Pif"], ["RIZ", "Céréale d’Asie", "Base du risotto"], ["THE", "Boisson chaude", "Infusion de Chine"], ["ROI", "Il porte la couronne", "Monarque"], ["LOI", "Votée au Parlement", "Règle du législateur"], ["AIR", "On le respire", "Mélodie"], ["EAU", "H2O", "Elle coule de source"], ["ILE", "Terre entourée d’eau", "Corse ou Crète"], ["ETE", "Saison chaude", "Saison des vacances"], ["AMI", "Copain", "Proche"], ["ANE", "Il brait", "Têtu à longues oreilles"], ["OIE", "Elle cacarde", "Volatile du Capitole"], ["RAT", "Rongeur", "Petit élève de l’Opéra"], ["OUI", "Contraire de non", "Approbation"], ["NON", "Refus", "Négation catégorique"], ["PAS", "Négation", "Enjambée"], ["BAS", "Pas haut", "Chaussette fine"], ["DOS", "Arrière du corps", "Verso"], ["CAR", "Autocar", "Parce que"], ["BUS", "Transport en commun", "Véhicule à arrêts"], ["VIN", "Boisson de raisin", "Bordeaux ou bourgogne"], ["PIN", "Arbre résineux", "Il donne des pignons"], ["FIN", "Le bout", "Délicat"], ["NID", "Maison d’oiseau", "Refuge douillet"], ["DIX", "Deux fois cinq", "Nombre de doigts"], ["SIX", "Trois fois deux", "Moitié de douze"], ["ARC", "Il lance des flèches", "Portion de cercle"], ["BAL", "Soirée dansante", "Fête de Cendrillon"], ["SEL", "Il sale", "Chlorure de sodium"], ["MAI", "Mois du muguet", "Cinquième mois"], ["MOI", "Pas toi", "Ego"], ["TOI", "Pas moi", "Pronom tonique"], ["LUI", "Pronom", "Pronom masculin tonique"], ["ELLE", "Pronom féminin", "Pronom de la troisième personne"], ["NUL", "Zéro pointé", "Sans valeur"], ["SUR", "Dessus", "Aigre"], ["SOU", "Petite monnaie", "Ancienne pièce"], ["COU", "Entre tête et épaules", "Celui de la girafe est long"], ["LOUP", "Il hurle à la lune", "Masque de bal"], ["CHAT", "Il miaule", "Félin domestique"], ["CHIEN", "Il aboie", "Meilleur ami de l’homme"], ["LION", "Roi des animaux", "Signe du zodiaque"], ["OURS", "Il hiberne", "Mal léché"], ["VACHE", "Elle donne du lait", "Elle regarde passer les trains"], ["POULE", "Elle pond", "Mouillée, elle a peur"], ["CANARD", "Il fait coin-coin", "Fausse nouvelle"], ["LAPIN", "Il a de grandes oreilles", "Poser un ___"], ["SOURIS", "Proie du chat", "Accessoire d’ordinateur"], ["POMME", "Fruit croquant", "Fruit d’Adam"], ["POIRE", "Fruit en forme de goutte", "Naïf"], ["PRUNE", "Fruit violet", "Pour des ___"], ["ORANGE", "Agrume", "Couleur ou opérateur"], ["CITRON", "Agrume acide", "On le presse"], ["MELON", "Fruit d’été", "Chapeau rond"], ["RAISIN", "Fruit de la vigne", "Grappe"], ["NOIX", "Fruit à coque", "Cerneau"], ["FRAISE", "Fruit rouge", "Outil du dentiste"], ["TOMATE", "Rouge et en salade", "Pomme d’amour"], ["SALADE", "Laitue", "Histoire inventée"], ["CAROTTE", "Légume orange", "Récompense de l’âne"], ["RADIS", "Petit légume rose", "Pas un ___ (sans argent)"], ["OIGNON", "Il fait pleurer", "Grosse montre ancienne"], ["PAIN", "Chez le boulanger", "Baguette"], ["BEURRE", "Sur les tartines", "Il fond dans la poêle"], ["LAIT", "Blanc et nourrissant", "Boisson du nourrisson"], ["SUCRE", "Doux", "Morceau dans le café"], ["MIEL", "Fait par les abeilles", "Lune de ___"], ["OEUF", "Pondu par la poule", "Avant la poule ?"], ["PIZZA", "Spécialité italienne", "Margherita"], ["SOUPE", "Potage", "___ au lait (vite fâché)"], ["GATEAU", "Dessert d’anniversaire", "C’est du ___ (facile)"], ["CREPE", "Fine galette", "Spécialité bretonne"], ["TABLE", "On mange dessus", "Tableau de multiplication"], ["CHAISE", "On s’assoit dessus", "Siège à dossier"], ["PORTE", "On l’ouvre pour entrer", "Elle claque"], ["MUR", "Il sépare", "Le son en a un"], ["TOIT", "Haut de la maison", "Couverture de maison"], ["CLE", "Elle ouvre", "Solution d’une énigme"], ["VERRE", "On boit dedans", "Matière transparente"], ["BOL", "Pour le petit-déjeuner", "Avoir du ___ (chance)"], ["TASSE", "Pour le café", "Boire la ___ (en nageant)"], ["LAMPE", "Elle éclaire", "Celle d’Aladin"], ["LIVRE", "On le lit", "Unité de poids ancienne"], ["STYLO", "Pour écrire", "Bille ou plume"], ["PAPIER", "Feuille", "Il a ses ___ (identité)"], ["ECOLE", "Lieu d’études", "Faire l’___ buissonnière"], ["CLASSE", "Salle d’école", "Élégance"], ["JEU", "Pour s’amuser", "Partie de cartes"], ["BALLE", "Ronde et rebondit", "Projectile de fusil"], ["BALLON", "On le gonfle", "Montgolfière"], ["VELO", "Deux roues", "Bicyclette"], ["TRAIN", "Sur des rails", "Allure"], ["AVION", "Il vole", "Appareil de ligne"], ["BATEAU", "Il flotte", "Mener en ___ (tromper)"], ["AUTO", "Voiture", "Préfixe de soi-même"], ["ROUTE", "Chemin goudronné", "Voie nationale"], ["RUE", "Voie en ville", "Artère"], ["VILLE", "Grande agglomération", "Cité"], ["PARIS", "Capitale de la France", "Ville lumière"], ["ROME", "Capitale de l’Italie", "Ville éternelle"], ["NIL", "Fleuve d’Égypte", "Fleuve des pharaons"], ["ALPES", "Montagnes", "Massif du mont Blanc"], ["SOLEIL", "Astre du jour", "Étoile de notre système"], ["LUNE", "Astre de la nuit", "Satellite de la Terre"], ["ETOILE", "Elle brille la nuit", "Vedette"], ["CIEL", "Il est bleu", "Firmament"], ["NUAGE", "Il apporte la pluie", "Cumulus"], ["PLUIE", "Elle mouille", "Averse"], ["NEIGE", "Blanche et froide", "Flocons"], ["VENT", "Il souffle", "Mistral ou tramontane"], ["ORAGE", "Avec éclairs", "Il gronde"], ["ARBRE", "Il a des feuilles", "Chêne ou hêtre"], ["FLEUR", "Elle sent bon", "À ___ de peau"], ["ROSE", "Fleur à épines", "Couleur pâle"], ["HERBE", "Verte au jardin", "Gazon"], ["SABLE", "Sur la plage", "Château de plage"], ["PLAGE", "Au bord de la mer", "Créneau horaire"], ["LAC", "Étendue d’eau douce", "Léman"], ["RIVE", "Bord de rivière", "Berge"], ["MONT", "Montagne", "Promettre ___ et merveilles"], ["FORET", "Beaucoup d’arbres", "Sylve"], ["ROUGE", "Couleur du sang", "Couleur de la colère"], ["VERT", "Couleur de l’herbe", "Pas mûr"], ["BLEU", "Couleur du ciel", "Débutant"], ["NOIR", "Couleur de la nuit", "Obscur"], ["BLANC", "Couleur de la neige", "Espace vide"], ["GRIS", "Couleur de la souris", "Un peu ivre"], ["ROND", "Comme un cercle", "Circulaire"], ["GRAND", "Pas petit", "Adulte"], ["PETIT", "Pas grand", "Le Prince de Saint-Exupéry"], ["BEAU", "Joli", "Il fait ___ (météo)"], ["LENT", "Pas rapide", "Paresseux"], ["VITE", "Rapidement", "Prestement"], ["TARD", "Pas tôt", "Mieux vaut ___ que jamais"], ["TOT", "Pas tard", "De bonne heure"], ["HAUT", "Pas bas", "Sommet"], ["FORT", "Costaud", "Château militaire"], ["DOUX", "Pas dur", "Tendre"], ["DUR", "Pas mou", "Difficile"], ["CHAUD", "Pas froid", "Brûlant"], ["FROID", "Pas chaud", "Glacial"], ["MAIN", "Cinq doigts", "Coup de ___ (aide)"], ["PIED", "Au bout de la jambe", "Unité de vers"], ["TETE", "En haut du corps", "Chef"], ["BRAS", "Entre épaule et main", "Bras de mer"], ["OEIL", "Pour voir", "À l’___ (gratuit)"], ["DENT", "Pour croquer", "Sommet pointu"], ["BOUCHE", "Pour manger", "Entrée de métro"], ["COEUR", "Il bat", "Centre"], ["NOEL", "Fête de décembre", "Nativité"], ["PAQUES", "Fête des œufs", "Fête du printemps"], ["LUNDI", "Premier jour", "Jour de la Lune"], ["MARDI", "Deuxième jour", "___ gras"], ["JOUR", "Contraire de nuit", "Ouverture"], ["NUIT", "Contraire de jour", "Elle porte conseil"], ["HEURE", "Soixante minutes", "À la bonne ___ !"], ["MOIS", "Trente jours", "Douzième d’année"], ["ANNEE", "Douze mois", "Millésime"], ["PERE", "Papa", "___ Noël"], ["MERE", "Maman", "Supérieure de couvent"], ["FILS", "Garçon", "Héritier"], ["FILLE", "Pas un garçon", "Demoiselle"], ["BEBE", "Tout petit", "Nourrisson"], ["ONCLE", "Frère du père", "___ d’Amérique"], ["TANTE", "Sœur de la mère", "Parente"], ["AMIE", "Copine", "Proche"], ["MUSIQUE", "Mélodies", "Art des sons"], ["PIANO", "Instrument à touches", "Doucement, en musique"], ["RIRE", "Ha ha ha", "S’esclaffer"], ["DANSE", "On bouge en rythme", "Valse ou tango"], ["REVE", "La nuit en dormant", "Songe"], ["IDEE", "Pensée", "Concept"], ["MOT", "Dans la phrase", "Billet"], ["ART", "Peinture ou musique", "Talent"], ["AIDE", "Coup de main", "Assistant"], ["ALLER", "Contraire de venir", "Billet simple"], ["ANGE", "Il a des ailes", "Gardien céleste"], ["ARME", "Épée ou fusil", "Moyen de défense"], ["AUBE", "Lever du jour", "Point du jour"], ["AVIS", "Opinion", "Annonce"], ["BAIN", "Dans la baignoire", "Être dans le ___ (au courant)"], ["BOIS", "Matière des arbres", "Forêt"], ["BOUT", "Extrémité", "Morceau"], ["CAFE", "Boisson noire", "Bistrot"], ["CAGE", "Pour l’oiseau", "But au football"], ["CAMP", "Lieu de vacances", "Ficher le ___"], ["CANNE", "Pour marcher", "À pêche"], ["CERF", "Il brame", "Grand cervidé"], ["CIRQUE", "Clowns et acrobates", "Chahut"], ["COL", "Passage en montagne", "De chemise"], ["CORDE", "Pour sauter", "D’instrument"], ["COTE", "Bord de mer", "Os du thorax"], ["COUP", "Choc", "Gorgée"], ["CRI", "Hurlement", "Dernier ___ (mode)"], ["DAME", "Femme élégante", "Pion couronné"], ["DATE", "Jour précis", "Fruit du palmier"], ["DIRE", "Parler", "Prononcer"], ["DON", "Cadeau", "Talent naturel"], ["DOUCHE", "On se lave dessous", "Déception brutale"], ["DRAP", "Sur le lit", "Être dans de beaux ___"], ["ECHO", "Son répété", "Nymphe amoureuse"], ["ELAN", "Vitesse avant le saut", "Cervidé du Nord"], ["EPEE", "Arme de mousquetaire", "Escrime"], ["ERE", "Longue période", "Époque géologique"], ["ETAGE", "Niveau d’immeuble", "Palier"], ["FARINE", "Pour la pâte", "Blé moulu"], ["FEU", "Il brûle", "Signal tricolore"], ["FIL", "Pour coudre", "Au ___ de l’eau"], ["FOIN", "Herbe séchée", "Faire du ___ (du bruit)"], ["FOU", "Pas raisonnable", "Pièce d’échecs"], ["GARE", "Pour prendre le train", "Attention !"], ["GEL", "Glace", "Pour les cheveux"], ["GOUT", "Saveur", "Un des cinq sens"], ["GUIDE", "Il montre le chemin", "Manuel"], ["HIVER", "Saison froide", "Saison des skieurs"], ["JARDIN", "Avec fleurs et légumes", "D’enfants (école)"], ["JUPE", "Vêtement de fille", "Kilt"], ["LAINE", "Du mouton", "Tricot"], ["LARME", "Elle coule de l’œil", "Une goutte"], ["LETTRE", "De l’alphabet", "Courrier"], ["LIGNE", "Trait droit", "Silhouette"], ["LOTO", "Jeu de hasard", "Boules numérotées"], ["MAGIE", "Tours du magicien", "Sortilège"], ["MALADE", "Pas en bonne santé", "Patient"], ["MARCHE", "Au marché ou en escalier", "Promenade"], ["MATIN", "Début de la journée", "Aurore"], ["MIDI", "Douze heures", "Sud"], ["MIROIR", "Il reflète", "Glace"], ["MODE", "Tendance", "Manière"], ["MOTO", "Deux roues à moteur", "Bécane"], ["NAGE", "Brasse ou crawl", "Être en ___ (en sueur)"], ["NOM", "On le porte", "Patronyme"], ["NORD", "Point cardinal", "Septentrion"], ["OCEAN", "Atlantique ou Pacifique", "Vaste mer"], ["OMBRE", "Elle nous suit au soleil", "Pénombre"], ["ONZE", "Dix plus un", "Équipe de foot"], ["OPERA", "Spectacle chanté", "Bastille ou Garnier"], ["OUEST", "Point cardinal", "Occident"], ["PAGE", "Feuille de livre", "Jeune serviteur"], ["PARC", "Grand jardin", "Pour bébé"], ["PATTE", "Pied d’animal", "Graisser la ___"], ["PEUR", "Frayeur", "Crainte"], ["PHOTO", "Image prise", "Cliché"], ["PIERRE", "Caillou", "Prénom de l’apôtre"], ["PILE", "Batterie", "Côté de pièce"], ["PISTE", "Chemin tracé", "De ski ou de danse"], ["PLAT", "Dans l’assiette", "Sans relief"], ["PLUME", "D’oiseau", "Pour écrire autrefois"], ["POCHE", "Dans le pantalon", "Livre de ___"], ["POMPE", "Pour gonfler", "En grande ___"], ["PONT", "Il enjambe la rivière", "Long week-end"], ["POULET", "Petit de la poule", "Policier familier"], ["PRIX", "Ce que ça coûte", "Récompense"], ["PUITS", "Pour tirer l’eau", "De science"], ["QUAI", "Bord de la gare", "Rive aménagée"], ["RAME", "Pour le bateau", "Train de métro"], ["REINE", "Femme du roi", "Pièce d’échecs"], ["RENARD", "Rusé de la fable", "Goupil"], ["ROBE", "Vêtement long", "Pelage du cheval"], ["ROUE", "Elle tourne", "Faire la ___ (paon)"], ["SAC", "À dos ou à main", "Pillage"], ["SAISON", "Été ou hiver", "Période"], ["SAUT", "Bond", "En hauteur ou en longueur"], ["SAVON", "Pour se laver", "Passer un ___ (gronder)"], ["SEPT", "Six plus un", "Jours de la semaine"], ["SOIR", "Fin de journée", "Crépuscule"], ["SPORT", "Activité physique", "Discipline olympique"], ["SUD", "Point cardinal", "Midi"], ["TAPIS", "Au sol", "Mettre sur le ___ (discuter)"], ["TEMPS", "Il passe", "Météo"], ["TIGRE", "Félin rayé", "De papier"], ["TOUR", "Haute construction", "De France"], ["TRESOR", "Coffre d’or", "Mon chéri"], ["TROU", "Creux", "Village perdu"], ["UNION", "Mariage", "Alliance"], ["USINE", "Lieu de fabrication", "Fabrique"], ["VAGUE", "Sur la mer", "Flou"], ["VASE", "Pour les fleurs", "Boue du fond"], ["VEAU", "Petit de la vache", "Pleurer comme un ___"], ["VOILE", "Du bateau", "Tissu fin"], ["VOIX", "On parle avec", "Suffrage"], ["ZERO", "Rien du tout", "Point de départ"], ["ZOO", "Parc aux animaux", "Ménagerie"]];
function mfMake(lvl) {
  let best = null;
  for (let att = 0; att < 40; att++) {
    const W = 7, H = 9, G = new Array(W * H).fill(''), C = new Array(W * H).fill(null), words = [], pool = shuffle(MF_DICO.filter(([w]) => lvl > 0 || w.length <= 6).map(([w, e, h]) => [w, lvl === 0 ? e : lvl === 2 ? h : Math.random() < 0.5 ? e : h]));
    const L = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : G[y * W + x]);
    const fit = (w, x, y, d) => {
      const dx = d ? 0 : 1, dy = d ? 1 : 0, cx = x - dx, cy = y - dy;
      if (cx < 0 || cy < 0 || L(cx, cy)) return -1; // la case définition doit être libre (ou déjà une case définition)
      const ci = cy * W + cx; if (C[ci] && C[ci][d]) return -1;
      if (x + dx * (w.length - 1) >= W || y + dy * (w.length - 1) >= H) return -1;
      const ex = x + dx * w.length, ey = y + dy * w.length; if (L(ex, ey)) return -1;
      let cross = 0;
      for (let i = 0; i < w.length; i++) { const X = x + dx * i, Y = y + dy * i, v = L(X, Y), k = Y * W + X; if (C[k]) return -1; if (v) { if (v !== w[i]) return -1; cross++; } else if (L(X + dy, Y + dx) || L(X - dy, Y - dx)) return -1; }
      return cross;
    };
    const put = (w, x, y, d, clue) => { const dx = d ? 0 : 1, dy = d ? 1 : 0, ci = (y - dy) * W + (x - dx); C[ci] = C[ci] || [null, null]; C[ci][d] = clue; for (let i = 0; i < w.length; i++) G[(y + dy * i) * W + x + dx * i] = w[i]; words.push({ w, x, y, d, clue, ci }); };
    // premiers mots : depuis le coin
    const a = pool.find(([w]) => w.length >= 5 && w.length <= W - 1); put(a[0], 1, 2 + ri(0, 3), 0, a[1]);
    for (let pass = 0; pass < 3; pass++) for (const [w, clue] of pool) {
      if (words.some((o) => o.w === w)) continue;
      let bp = null; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const d of [0, 1]) { const f = fit(w, x, y, d); if (f >= (pass < 2 ? 1 : 0) && (!bp || f > bp.f || (f === bp.f && Math.random() < 0.35))) bp = { x, y, d, f }; }
      if (bp) put(w, bp.x, bp.y, bp.d, clue);
    }
    const total = G.filter((v) => v).length, score = total + words.length * 2;
    if (!best || score > best.score) best = { W, H, G, C, words, total, score };
  }
  return best;
}
defGame(Object.assign({}, GMAP.motscroises, {
  id: 'motsfleches', name: 'Mots fléchés', icon: '➡️', cat: 'strategie',
  grad: ['#ff9f43', '#b33939'],
  tag: '3 niveaux, une grille neuve à chaque partie',
  how: 'Choisis ton niveau (facile, moyen ou difficile) : une grille de mots fléchés neuve est fabriquée. Les définitions sont dans les cases colorées : la flèche indique dans quel sens écrire le mot (→ vers la droite, ↓ vers le bas). Touche une définition ou une case blanche, puis tape les lettres avec le clavier (pas d’accents). Les mauvaises lettres s’affichent en rouge. À plusieurs, le premier qui finit sa grille gagne.',
  round(st) { st.P = null; st.t = 0; if (st.lvl !== undefined) this.start(st); },
  start(st) { st.P = mfMake(st.lvl); st.ps = {}; for (const p of st.players) { st.ps[p.seat] = { u: st.P.G.map(() => ''), sel: -1, d: 0 }; p.prog = 0; p.fin = 0; } st.t = 0; },
  lvlRect(k) { return [150, 330 + k * 200, 700, 160]; },
  geo(st) { const P = st.P, cs = Math.min(136, 960 / P.W, ((st.H || 1000) - 720) / P.H); return { cs, x0: 500 - (cs * P.W) / 2, y0: 120 }; },
  update(st, dt, pr, held, taps) {
    if (st.phase !== 'play') return;
    if (!st.P) { st._lw = (st._lw || 0) + dt; if (st.players.every((q) => q.bot) || st._lw > 30) { st.lvl = 1; this.start(st); return; } for (const t of taps) for (let k = 0; k < 3; k++) { const [x, y, w, h] = this.lvlRect(k); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { st.lvl = k; fx('pop'); this.start(st); return; } } return; } // choix du niveau
    st.t += dt; pzBots(st, dt, st.P.total, (p) => this.finish(st, p)); if (st.phase !== 'play') return;
    const G = this.geo(st), P = st.P;
    for (const t of taps) {
      const s = t.seat >= 0 ? t.seat : pzViewSeat(st), S = st.ps[s]; if (!S || st.players[s].bot) continue;
      if (S.zoom && S.sel >= 0) { const w = this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d); if (w && wzTap(st, S, P, w, t)) return; }
      const cx = Math.floor((t.x - G.x0) / G.cs), cy = Math.floor((t.y - G.y0) / G.cs);
      if (cx >= 0 && cy >= 0 && cx < P.W && cy < P.H) {
        const i = cy * P.W + cx;
        if (P.C[i]) { // case définition : on saute au début du mot (ou de l'autre mot si on touche à nouveau)
          const ws = P.words.filter((o) => o.ci === i); let w = ws[0]; if (ws.length > 1) { const lower = (t.y - G.y0) % G.cs > G.cs / 2; w = ws.find((o) => o.d === (lower ? 1 : 0)) || ws[0]; }
          S.sel = w.y * P.W + w.x; S.d = w.d; S.zoom = 1; fx('tap'); return;
        }
        if (P.G[i]) { if (S.sel === i) S.d = 1 - S.d; else { S.sel = i; if (!this.wordAt(st, i, S.d)) S.d = 1 - S.d; } S.zoom = 1; fx('tap'); return; }
      }
      for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { this.type(st, s, MC_KEYS[r][k]); return; } }
    }
  },
  clueText(c, txt, x, y, w, h, fs) { // définition coupée sur plusieurs lignes dans sa case
    c.font = `800 ${fs}px ${FONT}`; const words = txt.split(' '), lines = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (c.measureText(t).width > w - 8 && cur) { lines.push(cur); cur = wd; } else cur = t; } if (cur) lines.push(cur);
    let f = fs; while (lines.length * f * 1.05 > h - 4 && f > 9) f -= 1; c.font = `800 ${f}px ${FONT}`;
    lines.forEach((l, k) => c.fillText(l, x + w / 2, y + h / 2 + (k - (lines.length - 1) / 2) * f * 1.05, w - 6));
  },
  draw(c, st) {
    const H = st.H || 1000; { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff7ec'); g.addColorStop(1, '#f3e2c8'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H)); }
    if (!st.P) { if (!st.players) return; c.fillStyle = '#b33939'; c.font = `900 56px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Choisis le niveau', 500, 240);
      [['😊 Facile', 'Mots courts, définitions simples', '#3fae5a'], ['🙂 Moyen', 'Tous les mots, définitions mélangées', '#f0932b'], ['😈 Difficile', 'Définitions à double sens', '#b33939']].forEach(([t, d, col], k) => { const [x, y, w, h] = this.lvlRect(k); c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, x + 6, y + 10, w, h, 34); c.fill(); c.fillStyle = col; rr(c, x, y, w, h, 34); c.fill(); c.fillStyle = '#fff'; c.font = `900 52px ${FONT}`; c.fillText(t, 500, y + 62); c.font = `700 28px ${FONT}`; c.fillText(d, 500, y + 118); }); return; }
    const P = st.P, G = this.geo(st), cs = G.cs, vs = pzViewSeat(st), S = st.ps[vs];
    pzBar(c, st, P.total, (p) => p.prog || 0); if (!S) return;
    const cur = S.sel >= 0 ? this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d) : null;
    c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, G.x0 + 6, G.y0 + 10, cs * P.W, cs * P.H, 10); c.fill();
    for (let i = 0; i < P.W * P.H; i++) {
      const x = G.x0 + (i % P.W) * cs, y = G.y0 + ((i / P.W) | 0) * cs;
      if (P.C[i]) {
        const [cr, cd] = P.C[i], two = cr && cd, curC = cur && cur.ci === i;
        c.fillStyle = curC ? '#ffcf73' : '#ffe2b8'; c.fillRect(x, y, cs, cs); c.strokeStyle = '#b36b1f'; c.lineWidth = 2; c.strokeRect(x, y, cs, cs);
        c.fillStyle = '#5a2e0c'; c.textAlign = 'center'; c.textBaseline = 'middle';
        if (two) { c.beginPath(); c.moveTo(x, y + cs / 2); c.lineTo(x + cs, y + cs / 2); c.stroke(); this.clueText(c, cr, x, y, cs - 10, cs / 2, cs * 0.15); this.clueText(c, cd, x, y + cs / 2, cs, cs / 2 - 8, cs * 0.15); }
        else this.clueText(c, cr || cd, x, y, cr ? cs - 10 : cs, cr ? cs : cs - 10, cs * 0.16);
        c.fillStyle = '#b33939'; // flèches
        if (cr) { const ay = two ? y + cs * 0.25 : y + cs / 2; c.beginPath(); c.moveTo(x + cs + 1, ay - 8); c.lineTo(x + cs + 13, ay); c.lineTo(x + cs + 1, ay + 8); c.fill(); }
        if (cd) { const ax = x + cs / 2; c.beginPath(); c.moveTo(ax - 8, y + cs + 1); c.lineTo(ax, y + cs + 13); c.lineTo(ax + 8, y + cs + 1); c.fill(); }
        continue;
      }
      if (!P.G[i]) { c.fillStyle = '#6b4a2e'; c.fillRect(x, y, cs, cs); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.strokeRect(x, y, cs, cs); continue; }
      const inCur = cur && (cur.d ? i % P.W === cur.x && ((i / P.W) | 0) >= cur.y && ((i / P.W) | 0) < cur.y + cur.w.length : ((i / P.W) | 0) === cur.y && i % P.W >= cur.x && i % P.W < cur.x + cur.w.length);
      c.fillStyle = i === S.sel ? '#ffe08a' : inCur ? '#fff1d6' : '#fff'; c.fillRect(x, y, cs, cs); c.strokeStyle = '#b36b1f'; c.lineWidth = 2; c.strokeRect(x, y, cs, cs);
      if (S.u[i]) { c.fillStyle = S.u[i] === P.G[i] ? '#3a2410' : '#e53935'; c.font = `900 ${cs * 0.58}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.u[i], x + cs / 2, y + cs / 2 + 3); }
    }
    // re-dessine les flèches par-dessus les cases voisines
    for (let i = 0; i < P.W * P.H; i++) { if (!P.C[i]) continue; const x = G.x0 + (i % P.W) * cs, y = G.y0 + ((i / P.W) | 0) * cs, [cr, cd] = P.C[i], two = cr && cd; c.fillStyle = '#b33939'; if (cr) { const ay = two ? y + cs * 0.25 : y + cs / 2; c.beginPath(); c.moveTo(x + cs + 1, ay - 9); c.lineTo(x + cs + 14, ay); c.lineTo(x + cs + 1, ay + 9); c.fill(); } if (cd) { const ax = x + cs / 2; c.beginPath(); c.moveTo(ax - 9, y + cs + 1); c.lineTo(ax, y + cs + 14); c.lineTo(ax + 9, y + cs + 1); c.fill(); } }
    const cy = G.y0 + P.H * cs + 20; c.fillStyle = '#b33939'; rr(c, 30, cy, 940, 100, 24); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (cur) { c.font = `900 32px ${FONT}`; c.fillText((cur.d ? '↓ ' : '→ ') + cur.clue + '  (' + cur.w.length + ' lettres)', 500, cy + 50, 900); } else { c.font = `800 28px ${FONT}`; c.fillText('Touche une définition pour commencer', 500, cy + 50); }
    if (S.zoom && cur) wzDraw(c, st, S, P, cur, '#b33939');
    for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); cBtn(c, { x, y, w, h, label: MC_KEYS[r][k], fs: 40, col: MC_KEYS[r][k] === '⌫' ? '#e8d5bd' : '#fff' }); }
  },
}));

/* ---------- MOT MYSTÈRE (façon CodyCross) ---------- */
const CY_TH = [{"n": "Planète Terre", "m": ["VOLCAN", "OCEAN", "DESERT", "GLACIER"], "w": [["CONTINENT", "Afrique, Asie ou Europe", "L’Océanie en est un, tout comme l’Antarctique", "Il y en a sept selon la tradition, dont un tout blanc"], ["EQUATEUR", "Ligne qui coupe la Terre en deux", "Ligne imaginaire de latitude zéro", "Pays d’Amérique du Sud qui porte le nom d’une ligne"], ["VOLCAN", "Montagne qui crache de la lave", "L’Etna ou le Vésuve", "Le Piton de la Fournaise en est un, à La Réunion"], ["DESERT", "Immense étendue de sable", "Le Gobi en est un, en Asie", "L’Atacama en est le plus aride du monde"], ["OCEAN", "L’Atlantique en est un", "Le Pacifique est le plus grand", "Il couvre environ 70 % de la planète"], ["GLACIER", "Rivière de glace en montagne", "La mer de Glace, à Chamonix, en est un", "Masse qui recule avec le réchauffement climatique"], ["ISLANDE", "Île des geysers", "Pays nordique dont la capitale est Reykjavik", "Île de feu et de glace, au sud du cercle polaire"], ["SAHARA", "Plus grand désert chaud", "Désert qui s’étend du Maroc à l’Égypte", "Les Touaregs le parcourent depuis des siècles"], ["AMAZONE", "Fleuve de la forêt tropicale", "Fleuve au plus grand débit du monde", "Ce fleuve doit son nom à des guerrières mythiques"], ["EVEREST", "Plus haut sommet du monde", "Sommet de 8 849 mètres dans l’Himalaya", "Hillary et Tensing l’ont gravi en 1953"], ["CASCADE", "Chute d’eau", "Les chutes du Niagara en sont une immense", "Une suite d’évènements qui s’enchaînent"], ["TORNADE", "Tourbillon de vent violent", "Phénomène fréquent dans le Midwest américain", "Elle a emporté Dorothy au pays d’Oz"], ["SEISME", "Tremblement de terre", "On le mesure sur l’échelle de Richter", "Mouvement brusque des plaques tectoniques"], ["BANQUISE", "Glace qui flotte sur la mer", "Terrain de chasse de l’ours polaire", "Elle se forme quand l’eau de mer gèle"], ["PLANETE", "Mars ou Vénus", "Le Petit Prince en a visité plusieurs", "Pluton a perdu ce titre en 2006"]]}, {"n": "Cuisine", "m": ["RECETTE", "GRATIN", "DESSERT", "EPICES"], "w": [["FOUET", "Ustensile pour monter les blancs", "Ustensile pour faire une mayonnaise", "Le cocher l’utilise aussi"], ["CASSEROLE", "Récipient à manche pour cuire", "Récipient qui chante faux, selon l’expression", "Les traîner, c’est avoir un passé gênant"], ["GRATIN", "Plat doré au four", "Le dauphinois en est un célèbre", "Le beau monde, en langage familier"], ["OMELETTE", "Œufs battus et cuits à la poêle", "Celle de la Mère Poulard est célèbre", "On ne la fait pas sans casser des œufs"], ["VINAIGRETTE", "Sauce de la salade", "Huile, vinaigre et moutarde", "Sauce froide émulsionnée, aussi pour les poireaux"], ["PATISSIER", "Il fait les gâteaux", "Artisan de l’éclair et du mille-feuille", "Pierre Hermé est le plus célèbre"], ["EPICES", "Poivre, cannelle ou cumin", "On les achetait sur la route de la soie", "Le safran est la plus chère du monde"], ["DESSERT", "Fin sucrée du repas", "On le sert après le fromage", "Il vient de « desservir » la table"], ["FOUR", "Il cuit les gâteaux", "À pain ou à micro-ondes", "Échec complet d’un spectacle"], ["RECETTE", "Liste d’étapes du cuisinier", "Elle peut être de grand-mère", "L’argent encaissé par une entreprise"], ["TABLIER", "Il protège les vêtements", "Le rendre, c’est démissionner", "Partie d’un pont où passent les voitures"], ["CROISSANT", "Viennoiserie en forme de lune", "Pâte feuilletée venue de Vienne", "Symbole de l’islam, aussi forme de lune"], ["RATATOUILLE", "Plat de légumes provençal", "Film Pixar avec un rat cuisinier", "Courgettes, aubergines et poivrons mijotés"], ["FROMAGE", "Camembert ou comté", "La France en compte plus de mille", "Corbeau et Renard se le disputent"], ["BAGUETTE", "Pain long", "Classée au patrimoine de l’UNESCO en 2022", "Celle du chef d’orchestre ou de la fée"]]}, {"n": "Sports", "m": ["PODIUM", "ARBITRE", "MEDAILLE", "STADE"], "w": [["FOOTBALL", "Onze joueurs et un ballon rond", "Sport de Zidane et de Mbappé", "La France l’a gagné en 1998 et 2018"], ["TENNIS", "Raquette et balle jaune", "Roland-Garros en est le tournoi français", "Sport du jeu, set et match"], ["NATATION", "Sport dans la piscine", "Léon Marchand y a brillé en 2024", "Crawl, brasse, dos et papillon"], ["JUDO", "Art martial en kimono", "Sport de Teddy Riner", "La « voie de la souplesse » en japonais"], ["MARATHON", "Course de 42 kilomètres", "Il doit son nom à une bataille grecque", "Distance exacte de 42,195 km"], ["ARBITRE", "Il siffle les fautes", "Il peut sortir le carton rouge", "Il est assisté par la vidéo"], ["STADE", "Grand terrain avec tribunes", "Celui de France est à Saint-Denis", "Étape d’un développement"], ["MEDAILLE", "Récompense d’or, d’argent ou de bronze", "Elle se mord sur le podium", "Elle a toujours son revers"], ["PODIUM", "Trois marches pour les vainqueurs", "On y monte pour la photo", "Lieu du défilé de mode, en anglais"], ["RUGBY", "Ballon ovale", "Sport du Tournoi des Six Nations", "Ville anglaise qui a donné son nom à un sport"], ["ESCRIME", "Sport avec un fleuret", "Fleuret, épée et sabre", "Sport des mousquetaires"], ["CYCLISME", "Le Tour de France", "Le maillot jaune en est le symbole", "Sport de la petite reine"], ["BASKET", "Il faut marquer dans un panier", "Sport de Victor Wembanyama", "Sport inventé par James Naismith en 1891"], ["TROPHEE", "Coupe du gagnant", "La Coupe du monde en est un", "On l’expose sur la cheminée"], ["ENTRAINEUR", "Il prépare l’équipe", "Didier Deschamps en est un", "Coach, en bon français"]]}, {"n": "Animaux", "m": ["SAVANE", "TROUPEAU", "TERRIER", "PELAGE"], "w": [["GIRAFE", "Animal au très long cou", "Plus grand animal terrestre", "Ses taches sont uniques comme une empreinte"], ["ELEPHANT", "Il a une trompe", "Il a une mémoire légendaire", "Babar en est un célèbre"], ["DAUPHIN", "Mammifère marin joueur", "Il se repère grâce à l’écholocation", "Autrefois, fils aîné du roi de France"], ["HERISSON", "Petit animal à piquants", "Sonic en est un très rapide", "Il se roule en boule"], ["KANGOUROU", "Il a une poche", "Symbole de l’Australie", "Son petit s’appelle un joey"], ["PAPILLON", "Insecte aux ailes colorées", "Il naît d’une chrysalide", "Nage ou nœud qui porte son nom"], ["CROCODILE", "Reptile aux grandes mâchoires", "Il verse de fausses larmes", "Il vit dans le Nil comme dans les marais"], ["PINGOUIN", "Oiseau des banquises", "Petit pingouin de l’Atlantique Nord", "Souvent confondu avec le manchot"], ["ECUREUIL", "Il aime les noisettes", "Il fait des réserves pour l’hiver", "Roux et agile dans les branches"], ["TORTUE", "Elle porte sa maison", "Elle a battu le lièvre à la course", "Ninja, elle mange des pizzas"], ["HIBOU", "Oiseau de nuit", "Il a des aigrettes, contrairement à la chouette", "Il tourne la tête presque à 270 degrés"], ["SAVANE", "Plaine africaine", "Royaume du lion et du zèbre", "Prairie tropicale d’herbes hautes"], ["TERRIER", "Abri du lapin", "Le renard en creuse aussi", "Race de chien chasseur"], ["TROUPEAU", "Groupe de moutons", "Le berger le guide", "Foule suiveuse, au figuré"], ["PELAGE", "Poils d’un animal", "Celui du zèbre est rayé", "La robe d’un animal"]]}, {"n": "Musique", "m": ["CONCERT", "ORCHESTRE", "REFRAIN", "GUITARE"], "w": [["GUITARE", "Instrument à six cordes", "Instrument de Jimi Hendrix", "Elle peut être sèche ou électrique"], ["BATTERIE", "Tambours et cymbales", "Ringo Starr en jouait", "Ensemble de piles"], ["VIOLON", "On en joue avec un archet", "Stradivarius en a fabriqué de célèbres", "Celui d’Ingres est une passion secondaire"], ["TROMPETTE", "Instrument à pistons", "Instrument de Louis Armstrong", "Nez en ___, retroussé"], ["PARTITION", "Musique écrite", "On y lit les notes sur une portée", "Division d’un territoire"], ["REFRAIN", "Partie répétée d’une chanson", "On le chante en chœur", "Toujours le même ___"], ["CONCERT", "Spectacle musical", "La Fête de la musique en est pleine", "Agir de ___, ensemble"], ["ORCHESTRE", "Groupe de musiciens classiques", "Il est dirigé par un chef", "Places du bas au théâtre"], ["CHORALE", "Groupe de chanteurs", "Celle du film Les Choristes", "Ensemble vocal"], ["MICRO", "Pour amplifier la voix", "On le tend au chanteur", "Préfixe du tout petit"], ["RYTHME", "Battement régulier", "On le garde en dansant", "Cadence"], ["ACCORDEON", "Piano à bretelles", "Instrument du bal musette", "Il se plie en soufflets"], ["METRONOME", "Il donne le tempo", "Appareil à balancier du musicien", "Régulier comme un ___"], ["CHANTEUR", "Il est au micro", "Johnny en était un", "Le Ténor en est un"], ["HARPE", "Instrument à cordes pincées", "Instrument des anges", "Emblème de l’Irlande"]]}, {"n": "Espace", "m": ["FUSEE", "GALAXIE", "COMETE", "ORBITE"], "w": [["ASTRONAUTE", "Il voyage dans l’espace", "Thomas Pesquet en est un", "Spationaute, pour les Français"], ["FUSEE", "Elle décolle vers l’espace", "Ariane en est une européenne", "Celle de Tintin est à damier"], ["GALAXIE", "La Voie lactée en est une", "Andromède en est une voisine", "Elle contient des milliards d’étoiles"], ["COMETE", "Astre à longue queue", "Celle de Halley revient tous les 76 ans", "Boule de glace et de poussière"], ["SATELLITE", "La Lune en est un", "Spoutnik fut le premier artificiel", "Ville voisine d’une grande cité"], ["TELESCOPE", "Pour observer les étoiles", "James Webb en est un spatial", "Inventé par Newton dans sa version à miroir"], ["ORBITE", "Trajet autour d’une planète", "Mise sur ___, lancement réussi", "Cavité de l’œil"], ["METEORITE", "Pierre tombée du ciel", "Elle aurait éteint les dinosaures", "Elle laisse un cratère"], ["SATURNE", "Planète à anneaux", "Sixième planète du système solaire", "Dieu romain du temps"], ["GRAVITE", "Force qui nous retient au sol", "Newton l’a comprise avec une pomme", "Sérieux d’une situation"], ["ECLIPSE", "La Lune cache le Soleil", "Phénomène de 1999 en France", "Elle peut être totale ou annulaire"], ["MARTIEN", "Habitant imaginaire de Mars", "Petit homme vert", "Film avec Matt Damon cultivant des patates"], ["CONSTELLATION", "Groupe d’étoiles", "La Grande Ourse en est une", "Il y en a 88 officielles"], ["NEBULEUSE", "Nuage de gaz dans l’espace", "Pouponnière d’étoiles", "Flou, peu clair"], ["APESANTEUR", "On y flotte", "État de l’astronaute dans l’ISS", "Absence apparente de poids"]]}, {"n": "École", "m": ["CARTABLE", "RECREATION", "DICTEE", "CANTINE"], "w": [["CARTABLE", "Sac d’écolier", "On le porte sur le dos à la rentrée", "Lourd sac du collégien"], ["CRAYON", "Pour dessiner", "Il se taille", "Mine de graphite dans du bois"], ["GOMME", "Pour effacer", "Elle corrige les erreurs", "Mettre la ___, accélérer"], ["TROUSSE", "Elle range les stylos", "Être aux ___ de quelqu’un", "Sac de toilette aussi"], ["RECREATION", "Pause dans la cour", "On y joue aux billes", "Moment de détente"], ["DICTEE", "Exercice d’orthographe", "Celle de Pivot était célèbre", "Exercice où l’on écrit sous la voix"], ["CANTINE", "On y mange à midi", "Restaurant scolaire", "Malle de voyage militaire"], ["MAITRESSE", "Elle fait la classe", "Institutrice", "Celle de maison dirige le foyer"], ["TABLEAU", "On y écrit à la craie", "La Joconde en est un", "Il peut être blanc ou noir"], ["CAHIER", "Pages lignées", "Celui de vacances", "Celui des charges fixe les règles"], ["REGLE", "Pour tracer des traits", "Celle du jeu", "En ___ générale"], ["DIRECTEUR", "Il dirige l’école", "Chef d’établissement", "Patron d’une entreprise"], ["BULLETIN", "Carnet de notes", "Celui de vote", "Celui de santé"], ["VACANCES", "Pas d’école", "Celles de la Toussaint", "Grandes en été"], ["CALCUL", "Additions et soustractions", "Mental ou écrit", "Pierre dans le rein"]]}, {"n": "Mer et plage", "m": ["PARASOL", "MAREE", "COQUILLAGE", "PHARE"], "w": [["PARASOL", "Il fait de l’ombre", "On le plante dans le sable", "Pin en forme d’ombrelle"], ["MAREE", "La mer monte et descend", "La Lune la provoque", "Celle noire est une catastrophe"], ["COQUILLAGE", "On le ramasse sur le sable", "On y entend la mer", "Coque ou bigorneau"], ["PHARE", "Il guide les bateaux la nuit", "Celui d’Alexandrie était une merveille", "Lumière d’une voiture"], ["MEDUSE", "Elle pique dans l’eau", "Animal gélatineux", "Gorgone au regard pétrifiant"], ["CRABE", "Il marche de côté", "Tourteau ou étrille", "Panier de ___, groupe qui se déchire"], ["SERVIETTE", "On s’allonge dessus", "De bain ou de table", "Porte-documents"], ["BRONZER", "Prendre des couleurs", "Dorer au soleil", "Les ___ font du ski, film culte"], ["CHATEAU", "Il est en sable", "Versailles en est un", "Domaine viticole bordelais"], ["VAGUE", "Elle déferle", "Les surfeurs la cherchent", "Pas très précis"], ["MOUETTE", "Oiseau du bord de mer", "Elle crie au-dessus du port", "Plus petite que le goéland"], ["BOUEE", "Elle aide à flotter", "Elle peut être de sauvetage", "Elle balise un chenal"], ["SURF", "Glisse sur les vagues", "Sport né à Hawaï", "Naviguer sur internet"], ["PLONGEE", "Exploration sous l’eau", "Avec bouteilles et palmes", "Chute brutale"], ["CREME", "Elle protège du soleil", "Indice 50", "La fine fleur, l’élite"]]}, {"n": "Histoire de France", "m": ["REVOLUTION", "CHATEAU", "EMPIRE", "BASTILLE"], "w": [["NAPOLEON", "Empereur des Français", "Il a perdu à Waterloo", "Exilé à Sainte-Hélène"], ["VERSAILLES", "Château du Roi-Soleil", "Sa galerie des Glaces est célèbre", "Un traité y fut signé en 1919"], ["BASTILLE", "Prison prise en 1789", "Prise le 14 juillet", "Place parisienne au génie doré"], ["CHARLEMAGNE", "Empereur à la barbe fleurie", "Couronné en l’an 800", "On dit qu’il a inventé l’école"], ["GAULOIS", "Ancêtre des Français", "Astérix en est un", "Ils craignaient que le ciel leur tombe sur la tête"], ["CHEVALIER", "Il porte une armure", "Ceux de la Table ronde", "Bayard, sans peur et sans reproche"], ["REVOLUTION", "Événement de 1789", "Elle a aboli les privilèges", "Un tour complet sur soi"], ["EMPIRE", "Royaume d’un empereur", "Le Premier fut celui de Napoléon", "Style de meubles du début du XIXe"], ["MARIANNE", "Symbole de la République", "Elle porte un bonnet phrygien", "Son buste trône dans les mairies"], ["JEANNE", "Prénom de la Pucelle d’Orléans", "Elle a délivré Orléans en 1429", "Brûlée à Rouen en 1431"], ["GUILLOTINE", "Machine de la Terreur", "Louis XVI y a perdu la tête", "Elle porte le nom d’un médecin"], ["CHATEAU", "Demeure fortifiée", "Chambord en est un sur la Loire", "Fort, il protège le seigneur"], ["TRAITE", "Accord signé entre pays", "Celui de Versailles", "Il se fait aussi pour le lait des vaches"], ["CROISADE", "Expédition médiévale", "Vers Jérusalem au Moyen Âge", "Campagne acharnée pour une cause"], ["DONJON", "Grande tour du château", "Dernier refuge du seigneur", "Il a donné son nom à un jeu de rôle"]]}, {"n": "Corps humain", "m": ["SQUELETTE", "CERVEAU", "MUSCLE", "ORGANE"], "w": [["CERVEAU", "Il pense", "Il pèse environ 1,4 kg", "Le ___ d’une opération, son organisateur"], ["SQUELETTE", "Ensemble des os", "Il compte 206 os chez l’adulte", "Il sort du placard au figuré"], ["MUSCLE", "Biceps ou triceps", "Le cœur en est un", "Il se gonfle à la salle de sport"], ["POUMON", "Il respire", "Le droit a trois lobes", "L’Amazonie est celui de la planète"], ["ESTOMAC", "Il digère", "Poche entre œsophage et intestin", "Avoir de l’___, de l’audace"], ["SQUELETTIQUE", "Très maigre", "Qui n’a que la peau sur les os", "Réduit à l’essentiel"], ["GENOU", "Articulation de la jambe", "On y porte une rotule", "Être sur les ___, épuisé"], ["NOMBRIL", "Au milieu du ventre", "Trace du cordon", "Se prendre pour le ___ du monde"], ["PAUPIERE", "Elle couvre l’œil", "Elle cligne", "Elle se fait lourde quand on a sommeil"], ["SANG", "Il coule dans les veines", "Globules rouges et blancs", "Bon ___ ne saurait mentir"], ["CHEVEUX", "Sur la tête", "Le coiffeur les coupe", "Couper les ___ en quatre"], ["ORTEIL", "Doigt de pied", "Le gros est le plus fort", "Il se cogne dans le pied du lit"], ["ORGANE", "Le foie en est un", "Le cœur ou les reins", "Voix d’un chanteur"], ["SOURCIL", "Au-dessus de l’œil", "Froncer les ___", "On peut l’épiler"]]}, {"n": "Monuments du monde", "m": ["PYRAMIDE", "MERVEILLE", "TOUR", "STATUE"], "w": [["COLISEE", "Arène de Rome", "Les gladiateurs y combattaient", "Amphithéâtre Flavien"], ["PYRAMIDE", "Tombeau égyptien", "Celle de Khéops", "Celle du Louvre est en verre"], ["MURAILLE", "Grande ___ de Chine", "Rempart très long", "Visible de l’espace, dit la légende"], ["STATUE", "Celle de la Liberté", "Elle peut être de cire", "Rester de marbre comme elle"], ["EIFFEL", "Tour de Paris", "Gustave, ingénieur de 1889", "Il a aussi conçu l’ossature de la Liberté"], ["ACROPOLE", "Rocher d’Athènes", "Le Parthénon y trône", "Ville haute d’une cité grecque"], ["TAJMAHAL", "Mausolée indien", "Monument de marbre blanc à Agra", "Offert par un empereur à son épouse défunte"], ["MERVEILLE", "Sept du monde antique", "Celle du Mont-Saint-Michel", "Chose admirable"], ["SPHINX", "Lion à tête humaine", "Gardien des pyramides de Gizeh", "Il posait des énigmes à Œdipe"], ["TOUR", "De Pise, elle penche", "De Babel", "De France"], ["KREMLIN", "Forteresse de Moscou", "Siège du pouvoir russe", "Mur rouge sur la place Rouge"], ["ALHAMBRA", "Palais de Grenade", "Palais maure d’Andalousie", "Son nom signifie « la rouge »"], ["PETRA", "Cité taillée dans la roche", "Ville rose de Jordanie", "Décor d’Indiana Jones et la dernière croisade"], ["BIGBEN", "Horloge de Londres", "Cloche de Westminster", "Elizabeth Tower, de son vrai nom"], ["STONEHENGE", "Cercle de pierres anglais", "Mégalithes de la plaine de Salisbury", "Monument préhistorique aligné sur le soleil"]]}];
function cyMake(lvl) {
  for (let att = 0; att < 200; att++) {
    const th = pick(CY_TH), myst = pick(th.m), pool = shuffle(th.w.filter(([w]) => w !== myst && (lvl > 0 || w.length <= 9))).slice(0, 8).map((o) => [o[0], o[1 + lvl]]);
    const used = pool.map(() => new Set()), link = [];
    let ok = true;
    for (let j = 0; j < myst.length && ok; j++) { // chaque lettre du mot mystère est reliée à une case d'un mot
      const ch = myst[j], cand = [];
      pool.forEach(([w], k) => { for (let i = 0; i < w.length; i++) if (w[i] === ch && !used[k].has(i)) cand.push([k, i, used[k].size]); });
      if (!cand.length) { ok = false; break; }
      cand.sort((a, b) => a[2] - b[2] || Math.random() - 0.5); const [k, i] = cand[0]; used[k].add(i); link.push([k, i]);
    }
    if (!ok) continue;
    const words = pool.map(([w, clue], k) => { const free = shuffle([...Array(w.length).keys()].filter((i) => !used[k].has(i))), nh = lvl === 0 ? (w.length >= 6 ? 2 : 1) : lvl === 1 ? 1 : 0; return { w, clue, hint: free.length > 3 ? free.slice(0, nh) : [] }; }); // lettres offertes selon le niveau
    const total = words.reduce((a, o) => a + o.w.length - o.hint.length, 0);
    return { theme: th.n, myst, link, words, total };
  }
}
defGame({
  id: 'codycross', name: 'Mot mystère', icon: '🗝️', cat: 'strategie', min: 1, max: 4, humans: [1, 1], target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#7b5cff', '#2bb3c0'],
  tag: 'Thème, définitions et mot mystère',
  how: 'Façon CodyCross : choisis ton niveau (facile, moyen ou difficile), puis une grille sur un thème est tirée au hasard parmi 11, différente à chaque partie. Chaque ligne a sa définition ; touche une ligne et tape le mot avec le clavier (pas d’accents). Une lettre de chaque mot est offerte. Les cases numérotées remplissent le MOT MYSTÈRE en haut, que tu peux aussi compléter directement. Les mauvaises lettres s’affichent en rouge. À plusieurs, le premier qui finit sa grille a gagné.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.P = null; st.t = 0; if (st.lvl !== undefined) this.start(st); },
  start(st) { st.P = cyMake(st.lvl); st.ps = {}; for (const p of st.players) { st.ps[p.seat] = { u: st.P.words.map((o) => o.w.split('').map((ch, i) => (o.hint.includes(i) ? ch : ''))), k: 0, i: 0 }; p.prog = 0; p.fin = 0; } st.t = 0; for (const p of st.players) this.next(st.ps[p.seat], st.P); },
  lvlRect(k) { return [150, 330 + k * 200, 700, 160]; },
  geo(st) { const H = st.H || 1000, top = 330, bot = H - 360, rh = Math.min(150, (bot - top) / st.P.words.length); return { top, rh, ms: Math.min(84, 900 / st.P.myst.length) }; },
  box(st, k, i) { const G = this.geo(st), w = st.P.words[k].w, bs = Math.min(G.rh * 0.56, 920 / w.length); return [500 - (bs * w.length) / 2 + i * bs, G.top + k * G.rh + G.rh * 0.38, bs]; },
  mbox(st, j) { const G = this.geo(st), n = st.P.myst.length; return [500 - (G.ms * n) / 2 + j * G.ms, 190, G.ms]; },
  kbRect(st, r, k) { return GMAP.motscroises.kbRect(st, r, k); },
  next(S, P) { if (!S.u) return; for (let d = 0; d < 400; d++) { const w = P.words[S.k]; if (S.i >= w.w.length) { S.k = (S.k + 1) % P.words.length; S.i = 0; continue; } if (!S.u[S.k][S.i] || S.u[S.k][S.i] !== w.w[S.i]) return; S.i++; } }, // case vide suivante
  finish(st, p) { p.fin = 1; st.over = true; win(st, [p.seat], st.players.length === 1 ? '🏆 Grille finie en ' + Math.floor(st.t) + ' s !' : pname(st, p.seat) + ' finit la grille en premier !', 4); },
  type(st, s, ch) {
    const S = st.ps[s], P = st.P, p = st.players[s], w = P.words[S.k];
    if (ch === '⌫') { if (w.hint.includes(S.i) || !S.u[S.k][S.i]) { do { S.i--; } while (S.i > 0 && w.hint.includes(S.i)); S.i = Math.max(0, S.i); } if (!w.hint.includes(S.i)) S.u[S.k][S.i] = ''; fx('tap'); }
    else { if (w.hint.includes(S.i)) { S.i++; } if (S.i >= w.w.length) S.i = w.w.length - 1; if (w.hint.includes(S.i)) return; S.u[S.k][S.i] = ch; fx(ch === w.w[S.i] ? 'pop' : 'bad'); if (ch === w.w[S.i]) { do { S.i++; } while (S.i < w.w.length && S.u[S.k][S.i] === w.w[S.i]); if (S.i >= w.w.length) { const done = S.u[S.k].join('') === w.w; if (done) { fx('good'); this.next(S, P); } else S.i = w.w.length - 1; } } }
    p.prog = P.words.reduce((a, o, k) => a + o.w.split('').filter((c2, i) => !o.hint.includes(i) && S.u[k][i] === c2).length, 0); if (p.prog >= P.total) this.finish(st, p);
  },
  update(st, dt, pr, held, taps) {
    if (st.phase !== 'play') return;
    if (!st.P) { st._lw = (st._lw || 0) + dt; if (st.players.every((q) => q.bot) || st._lw > 30) { st.lvl = 1; this.start(st); return; } for (const t of taps) for (let k = 0; k < 3; k++) { const [x, y, w, h] = this.lvlRect(k); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { st.lvl = k; fx('pop'); this.start(st); return; } } return; }
    st.t += dt; pzBots(st, dt, st.P.total, (p) => this.finish(st, p)); if (st.phase !== 'play') return;
    const P = st.P;
    for (const t of taps) {
      const s = t.seat >= 0 ? t.seat : pzViewSeat(st), S = st.ps[s]; if (!S || st.players[s].bot) continue;
      for (let j = 0; j < P.myst.length; j++) { const [x, y, b] = this.mbox(st, j); if (t.x > x && t.x < x + b && t.y > y && t.y < y + b) { [S.k, S.i] = P.link[j]; fx('tap'); return; } }
      for (let k = 0; k < P.words.length; k++) { const G = this.geo(st), y0 = G.top + k * G.rh; if (t.y > y0 && t.y < y0 + G.rh && t.y < (st.H || 1000) - 360) { S.k = k; let bi = 0; for (let i = 0; i < P.words[k].w.length; i++) { const [x, , b] = this.box(st, k, i); if (t.x > x && t.x < x + b) bi = i + 1; } if (bi) S.i = bi - 1; else { S.i = 0; while (S.i < P.words[k].w.length - 1 && (P.words[k].hint.includes(S.i) || S.u[k][S.i] === P.words[k].w[S.i])) S.i++; } fx('tap'); return; } }
      for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { this.type(st, s, MC_KEYS[r][k]); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1f6b'); g.addColorStop(1, '#0f5d73'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H)); }
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 397) % 1000, (i * 613) % H, 3 + (i % 4) * 3, 0, TAU); c.fill(); }
    if (!st.P) { if (!st.players) return; c.fillStyle = '#ffd84a'; c.font = `900 56px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Choisis le niveau', 500, 240);
      [['😊 Facile', 'Définitions simples, 2 lettres offertes', '#3fae5a'], ['🙂 Moyen', 'Culture générale, 1 lettre offerte', '#f0932b'], ['😈 Difficile', 'Définitions pièges, aucune lettre offerte', '#c0392b']].forEach(([t, d, col], k) => { const [x, y, w, h] = this.lvlRect(k); c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 6, y + 10, w, h, 34); c.fill(); c.fillStyle = col; rr(c, x, y, w, h, 34); c.fill(); c.fillStyle = '#fff'; c.font = `900 52px ${FONT}`; c.fillText(t, 500, y + 62); c.font = `700 28px ${FONT}`; c.fillText(d, 500, y + 118); }); return; }
    const P = st.P, vs = pzViewSeat(st), S = st.ps[vs]; pzBar(c, st, P.total, (p) => p.prog || 0); if (!S) return;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffd84a'; c.font = `900 34px ${FONT}`; c.fillText('Thème : ' + P.theme, 500, 150);
    // mot mystère
    for (let j = 0; j < P.myst.length; j++) {
      const [x, y, b] = this.mbox(st, j), [k, i] = P.link[j], v = S.u[k][i], good = v === P.words[k].w[i], sel = S.k === k && S.i === i;
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 3, y + 6, b - 6, b - 6, 10); c.fill(); c.fillStyle = sel ? '#ffe08a' : good ? '#ffd84a' : '#fff'; rr(c, x + 3, y + 2, b - 6, b - 6, 10); c.fill();
      if (v) { c.fillStyle = good ? '#2a1f6b' : '#e53935'; c.font = `900 ${b * 0.55}px ${FONT}`; c.fillText(v, x + b / 2, y + b / 2); }
      c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `800 ${Math.max(14, b * 0.24)}px ${FONT}`; c.fillText(j + 1, x + b / 2, y + b + 12);
    }
    // lignes de mots
    const G = this.geo(st);
    P.words.forEach((o, k) => {
      const y0 = G.top + k * G.rh, act = S.k === k, done = S.u[k].join('') === o.w;
      if (act) { c.fillStyle = 'rgba(255,255,255,.14)'; rr(c, 20, y0 + 2, 960, G.rh - 6, 20); c.fill(); }
      c.fillStyle = done ? '#7CFFB2' : act ? '#fff' : 'rgba(255,255,255,.78)'; c.font = `800 ${Math.min(30, G.rh * 0.24)}px ${FONT}`; c.fillText((done ? '✓ ' : '') + o.clue, 500, y0 + G.rh * 0.18, 940);
      for (let i = 0; i < o.w.length; i++) {
        const [x, y, b] = this.box(st, k, i), v = S.u[k][i], hint = o.hint.includes(i), good = v === o.w[i], sel = act && S.i === i, j = P.link.findIndex(([kk, ii]) => kk === k && ii === i);
        c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 2, y + 5, b - 4, b - 4, 8); c.fill();
        c.fillStyle = sel ? '#ffe08a' : done ? '#c8f7dc' : hint ? '#d9d2ff' : '#fff'; rr(c, x + 2, y + 1, b - 4, b - 4, 8); c.fill();
        if (j >= 0) { c.fillStyle = '#7b5cff'; c.font = `900 ${Math.max(12, b * 0.24)}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(j + 1, x + 6, y + 4); c.textAlign = 'center'; c.textBaseline = 'middle'; }
        if (v) { c.fillStyle = good ? '#1b1640' : '#e53935'; c.font = `900 ${b * 0.55}px ${FONT}`; c.fillText(v, x + b / 2, y + b / 2 + 3); }
      }
    });
    for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); cBtn(c, { x, y, w, h, label: MC_KEYS[r][k], fs: 40, col: MC_KEYS[r][k] === '⌫' ? '#cfd6e0' : '#fff' }); }
  },
});

/* ---------- SUPER RUN (plateformes à plusieurs) ---------- */
const SR_LEFT = new Set(['🐧']);
function srEm(c, e, x, y, z, r) { c.fillStyle = '#000'; emoji(c, e, x, y, z, r); }
const SR_T = 60, SR_ROWS = 15, SR_G = 2900, SR_AN = ['🦊', '🐼', '🐸', '🐷', '🐰', '🐯', '🐶', '🐱', '🐵', '🐨', '🦁', '🐧'];
defGame({
  id: 'superrun', name: 'Super Run', icon: '🐾', cat: 'modernes', min: 1, max: 4, target: 3, orient: 'landscape', board: [1600, 900], layout: 'full', fixedView: true, input: 'raw', noCorners: true,
  grad: ['#5ec8ff', '#e84a3a'],
  tag: 'La course de plateformes à plusieurs',
  how: 'Tout le monde court sur le même parcours, l’écran suit le premier. Chacun choisit d’abord son animal. Un seul bouton : touche pour sauter, plus tu gardes le doigt appuyé, plus le saut est haut et long : petite pression = petit saut, appui long = grand saut. Retouche en l’air pour un double saut ! Saute par-dessus les trous et les tuyaux, écrase les hérissons en leur sautant dessus (les toucher de face te sonne), ramasse les pièces. Si tu tombes dans un trou ou si tu sors de l’écran par la gauche, tu perds une vie. Le dernier coureur encore en jeu gagne la manche. Seul : va le plus loin possible !',
  init(st) { st.anim = {}; st.pickI = 0; st.pk = st.players.length ? 'pick' : 'run'; st._pt = 0.8; },
  round(st) {
    st.col = {}; st.gen = 0; st.cam = 0; st.en = []; st.t = 0; st.seed = ri(1, 1e6); st._rs = st.seed;
    for (let i = 0; i < 40; i++) this.genCol(st);
    st.players.forEach((p, i) => Object.assign(p, { x: 200 + i * 60, y: 600, vx: 0, vy: 0, on: 0, jt: 0, stun: 0, inv: 0, lives: st.players.length === 1 ? 3 : 2, alive: 1, coins: 0, dist: 0, dead: 0 }));
  },
  rnd(st) { st._rs = (st._rs * 16807) % 2147483647; return st._rs / 2147483647; },
  genCol(st) { // génère la colonne suivante par petits segments
    const k = st.gen++, R = () => this.rnd(st);
    if (!st.seg || st.seg.left <= 0) { const t = k < 12 ? 'flat' : ['flat', 'flat', 'gap', 'pipe', 'plat', 'stairs', 'coins', 'gap2'][Math.floor(R() * 8)]; st.seg = { t, left: { flat: 5, gap: 2 + Math.floor(R() * 2), gap2: 3, pipe: 4, plat: 6, stairs: 7, coins: 6 }[t], i: 0, h: 12 }; if (t === 'flat' && k >= 12 && R() < 0.5) st.en.push({ x: (k + 3) * SR_T, y: 12 * SR_T - 40, vx: -90, dead: 0 }); }
    const S = st.seg, c = new Array(SR_ROWS).fill('.'), ground = (top) => { for (let y = top; y < SR_ROWS; y++) c[y] = 'G'; };
    if (S.t === 'gap' || (S.t === 'gap2' && S.i === 1)) {} // trou
    else if (S.t === 'gap2') { ground(12); }
    else ground(12);
    if (S.t === 'pipe' && (S.i === 1 || S.i === 2)) { c[10] = 'P'; c[11] = 'P'; }
    if (S.t === 'plat' && S.i >= 1 && S.i <= 4) { c[8] = S.i === 2 ? 'Q' : 'B'; c[6] = S.i === 3 ? 'C' : '.'; if (S.i === 2) { for (let y = 12; y < SR_ROWS; y++) c[y] = '.'; } }
    if (S.t === 'stairs') { const h = S.i < 4 ? S.i : 7 - S.i; for (let y = 12 - h; y < 12; y++) c[y] = 'G'; }
    if (S.t === 'coins' && S.i >= 1 && S.i <= 4) c[9] = 'C';
    if (S.t === 'gap' && S.i === 0) c[8] = 'C';
    S.i++; S.left--; st.col[k] = c.join('');
  },
  tile(st, x, y) { const c = st.col[Math.floor(x / SR_T)]; if (!c) return '.'; const r = Math.floor(y / SR_T); return r < 0 || r >= SR_ROWS ? '.' : c[r]; },
  solid(t) { return t === 'G' || t === 'B' || t === 'P' || t === 'Q'; },
  kill(st, p, why) {
    p.lives--; p.dead = 1; fx('fall'); p.fb = { txt: why, t: 1.2 };
    if (p.lives <= 0) { p.alive = 0; const al = st.players.filter((q) => q.alive); if (st.players.length === 1) { st.over = true; win(st, [], Math.floor(p.dist / SR_T) + ' m · ' + p.coins + ' pièces', 3.5); return; } if (al.length <= 1) { win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' est le dernier coureur !' : 'Égalité', 2.8); } return; }
    // réapparition au milieu de l'écran, au-dessus du sol
    let x = st.cam + 700; for (let k = 0; k < 20; k++) { const c = st.col[Math.floor(x / SR_T)]; if (c && c[12] === 'G') break; x += SR_T; }
    Object.assign(p, { x, y: 200, vx: 0, vy: 0, inv: 1.6, dead: 0, stun: 0 });
  },
  pickOrder(st) { return st.players.map((p) => p.seat); },
  pickRect(i) { return [160 + (i % 6) * 220, 260 + Math.floor(i / 6) * 230, 190, 190]; },
  pick(st, s, a) { if (Object.values(st.anim).includes(a)) return; st.anim[s] = a; fx('pop'); st.pickI++; if (st.pickI >= st.players.length) { st.pk = 'run'; st.t = 0; } st._pt = rnd(0.5, 0.9); },
  corner(s) { return [[110, 790], [1490, 110], [110, 110], [1490, 790]][s]; },
  whoAt(st, ev) { if (ev.seat >= 0) return ev.seat; let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const [cx, cy] = this.corner(p.seat), d = dist(ev.x, ev.y, cx, cy); if (d < bd) { bd = d; best = p.seat; } } return best; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.col || st.phase !== 'play') return;
    st._hp = st._hp || {}; const hd = {}; pr = [];
    for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') { const s = ev.seat >= 0 ? ev.seat : (st.players.find((q) => !q.bot) || {}).seat; if (s === undefined) continue; if (ev.ty === 'kd') { pr.push(s); st._hp['k' + s] = s; } else delete st._hp['k' + s]; taps = (taps || []); continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { if (st.pk === 'pick') { (taps = taps || []).push({ x: ev.x, y: ev.y, seat: ev.seat }); continue; } const s = this.whoAt(st, ev); if (s >= 0) { pr.push(s); st._hp[key] = s; } }
      else if (ev.ty === 'u') delete st._hp[key];
    }
    for (const k in st._hp) hd[st._hp[k]] = 1; held = hd;
    if (st.pk === 'pick') {
      const s = this.pickOrder(st)[st.pickI], p = st.players[s], free = SR_AN.filter((a) => !Object.values(st.anim).includes(a));
      if (p.bot) { st._pt -= dt; if (st._pt <= 0) this.pick(st, s, free.includes(p.emo) ? p.emo : pick(free)); return; }
      for (const tp of taps || []) { if (tp.seat !== undefined && tp.seat >= 0 && tp.seat !== s) continue; SR_AN.forEach((a, i) => { const [x, y, w, h] = this.pickRect(i); if (tp.x > x && tp.x < x + w && tp.y > y && tp.y < y + h) this.pick(st, s, a); }); }
      return;
    }
    st.t += dt;
    const al = st.players.filter((q) => q.alive), lead = Math.max(...al.map((q) => q.x));
    st.cam = Math.max(st.cam, lead - 650, st.cam + dt * Math.min(220, 60 + st.t * 4));
    while (st.gen * SR_T < st.cam + 2200) this.genCol(st);
    for (const k in st.col) if (+k * SR_T < st.cam - 400) delete st.col[k];
    st.en = st.en.filter((e) => e.x > st.cam - 200 && !(e.dead > 1));
    for (const e of st.en) { if (e.dead) { e.dead += dt * 2; continue; } const nx = e.x + e.vx * dt; if (this.solid(this.tile(st, nx + Math.sign(e.vx) * 26, e.y)) || !this.solid(this.tile(st, nx + Math.sign(e.vx) * 26, e.y + 40))) e.vx = -e.vx; else e.x = nx; }
    for (const p of st.players) {
      if (!p.alive) continue;
      if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
      p.inv = Math.max(0, p.inv - dt); p.stun = Math.max(0, p.stun - dt);
      let jump = pr.includes(p.seat), hold = held[p.seat];
      if (p.bot) { // regarde devant : trou, mur, champignon
        const ahead = (d) => this.solid(this.tile(st, p.x + d, p.y + 10)), groundAt = (d) => this.solid(this.tile(st, p.x + d, p.y + 40));
        const err = [0, 0.25, 0.1, 0.02][p.bot]; p._hold = Math.max(0, (p._hold || 0) - dt);
        if (p.on) { const gap = !groundAt(55) || !groundAt(80), wall = ahead(70) || this.solid(this.tile(st, p.x + 70, p.y - 30)), foe = st.en.some((e) => !e.dead && e.x - p.x > 20 && e.x - p.x < 150 && Math.abs(e.y - p.y) < 50); if ((gap || wall || foe) && Math.random() > err) { jump = true; p._hold = (gap || wall ? 0.22 : 0.08) * (1 - Math.random() * err * 2.5); } /* les robots dosent leur appui plus ou moins bien */ }
        if (!p.on && p.dj && p.vy > 150 && (p.coy || 0) <= 0 && Math.random() > err * 3) { let fl = false; for (let r = 1; r < 5; r++) if (this.solid(this.tile(st, p.x + 40, p.y + r * SR_T - 20))) fl = true; if (!fl) { jump = true; p._hold = 0.18 * (1 - Math.random() * err * 2.5); } } /* robots : double saut au-dessus du vide */
        hold = p._hold > 0;
      }
      if (p.stun <= 0) p.vx = 400 + Math.min(220, st.t * 1.5); else p.vx = 0;
      // saut tolérant : appui mémorisé 0,2 s (pris à l'atterrissage) et saut encore possible 0,15 s après avoir quitté le sol
      if (jump) p.buf = 0.2; else p.buf = Math.max(0, (p.buf || 0) - dt);
      p.coy = p.on ? 0.15 : Math.max(0, (p.coy || 0) - dt);
      if (p.buf > 0 && (p.on || p.coy > 0) && !(p.vy < 0 && !p.on)) { p.vy = -560; p.on = 0; p.coy = 0; p.buf = 0; p.jt = 0; p.dj = 1; fx('bounce'); }
      else if (jump && !p.on && p.coy <= 0 && p.dj) { p.vy = -560; p.buf = 0; p.jt = 0; p.dj = 0; p.spin = 0.35; fx('pop'); } /* double saut : un 2e appui en l'air relance (lui aussi dosable) */
      p.spin = Math.max(0, (p.spin || 0) - dt);
      p.jt += dt; const g = hold && p.vy < 0 && p.jt < 0.22 ? 0 : SR_G; /* durée de l'appui : petit saut (1 case) → grand saut (3 cases) */ p.vy = Math.min(1500, p.vy + g * dt);
      // déplacement horizontal
      const hw = 18, hh = 50; let nx = p.x + p.vx * dt;
      if (this.solid(this.tile(st, nx + hw, p.y - 4)) || this.solid(this.tile(st, nx + hw, p.y - hh + 4))) nx = Math.floor((nx + hw) / SR_T) * SR_T - hw - 0.1;
      p.x = nx;
      let ny = p.y + p.vy * dt; p.on = 0;
      if (p.vy > 0) { if (this.solid(this.tile(st, p.x - hw + 2, ny)) || this.solid(this.tile(st, p.x + hw - 2, ny))) { ny = Math.floor(ny / SR_T) * SR_T; p.vy = 0; p.on = 1; p.dj = 1; } }
      else if (this.solid(this.tile(st, p.x, ny - hh))) { const r = Math.floor((ny - hh) / SR_T), cx = Math.floor(p.x / SR_T); if (st.col[cx] && st.col[cx][r] === 'Q') { st.col[cx] = st.col[cx].slice(0, r) + 'B' + st.col[cx].slice(r + 1); p.coins += 3; fx('good'); } ny = (r + 1) * SR_T + hh; p.vy = 60; }
      p.y = ny;
      // pièces
      for (const [ox, oy] of [[0, -10], [0, -40]]) { const cx = Math.floor((p.x + ox) / SR_T), r = Math.floor((p.y + oy) / SR_T), c = st.col[cx]; if (c && c[r] === 'C') { st.col[cx] = c.slice(0, r) + '.' + c.slice(r + 1); p.coins++; fx('pop'); } }
      // champignons
      for (const e of st.en) { if (e.dead || Math.abs(e.x - p.x) > 42 || Math.abs(e.y - (p.y - 25)) > 45) continue; if (p.vy > 100 && p.y - 25 < e.y - 10) { e.dead = 0.01; p.vy = -700; fx('hit'); p.coins++; } else if (!p.inv && !p.stun) { p.stun = 0.7; p.inv = 1; fx('bad'); } }
      p.dist = Math.max(p.dist, p.x);
      if (p.y > SR_ROWS * SR_T + 80) { this.kill(st, p, 'Tombé !'); if (st.phase !== 'play') return; }
      else if (p.x < st.cam - 20) { this.kill(st, p, 'Distancé !'); if (st.phase !== 'play') return; }
    }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#4fb3f6'); g.addColorStop(0.7, '#bfe8ff'); g.addColorStop(1, '#e8f7ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    const cam = st.cam || 0;
    c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 6; i++) { const x = ((i * 420 - cam * 0.2) % 2400 + 2400) % 2400 - 300, y = 90 + (i % 3) * 60; c.beginPath(); c.ellipse(x, y, 70, 30, 0, 0, TAU); c.ellipse(x + 50, y - 18, 56, 34, 0, 0, TAU); c.ellipse(x + 100, y, 64, 28, 0, 0, TAU); c.fill(); }
    for (const [k, col, h, w] of [[0.25, '#9fd8a8', 330, 380], [0.45, '#6cc27a', 250, 300]]) { c.fillStyle = col; for (let i = 0; i < 7; i++) { const x = ((i * w * 1.3 - cam * k) % (w * 9) + w * 9) % (w * 9) - w; c.beginPath(); c.ellipse(x, 760, w, h, 0, Math.PI, TAU); c.fill(); } }
    if (!st.col) return;
    if (st.pk === 'pick') {
      const s = this.pickOrder(st)[st.pickI], p = st.players[s]; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, 1600, 900);
      c.fillStyle = '#fff'; c.font = `900 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐾 Choisissez vos animaux', 800, 110);
      c.font = `900 36px ${FONT}`; c.fillStyle = SEATS[s].c; c.fillText((p.bot ? '🤖 ' : '') + p.name + (p.bot ? ' choisit…' : ', touche ton animal !'), 800, 190);
      SR_AN.forEach((a, i) => { const [x, y, w, h] = this.pickRect(i), own = Object.keys(st.anim).find((k) => st.anim[k] === a); c.fillStyle = own !== undefined ? SEATS[+own].c : 'rgba(255,255,255,.9)'; rr(c, x, y, w, h, 34); c.fill(); srEm(c, a, x + w / 2, y + h / 2, 120, 0); if (own !== undefined) { c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.fillText(st.players[+own].name.slice(0, 8), x + w / 2, y + h - 18); } });
      return;
    }
    c.save(); c.translate(-cam, 0);
    const c0 = Math.floor(cam / SR_T) - 1;
    for (let k = c0; k < c0 + 30; k++) { const col = st.col[k]; if (!col) continue; for (let r = 0; r < SR_ROWS; r++) { const tl = col[r], x = k * SR_T, y = r * SR_T; if (tl === '.') continue;
      if (tl === 'G') { const top = col[r - 1] !== 'G'; const dg = c.createLinearGradient(0, y, 0, y + SR_T); dg.addColorStop(0, '#a8693a'); dg.addColorStop(1, '#8a5228'); c.fillStyle = dg; c.fillRect(x, y, SR_T + 1, SR_T + 1); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(x + 18 + (k * 7) % 20, y + 36, 5, 0, TAU); c.arc(x + 44, y + 18 + (k * 5) % 20, 4, 0, TAU); c.fill(); if (top) { c.fillStyle = '#5fc04a'; c.fillRect(x, y, SR_T + 1, 20); c.fillStyle = '#7ad65e'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(x + 8 + q * 15, y + 18, 9, 0, Math.PI); c.fill(); } c.fillStyle = '#4aa638'; c.fillRect(x, y, SR_T + 1, 5); } }
      else if (tl === 'B') { c.fillStyle = '#d08a4a'; rr(c, x + 2, y + 2, SR_T - 4, SR_T - 4, 10); c.fill(); c.strokeStyle = '#8a5228'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 8, y + 22); c.lineTo(x + 52, y + 22); c.moveTo(x + 8, y + 40); c.lineTo(x + 52, y + 40); c.stroke(); }
      else if (tl === 'Q') { srEm(c, '🎁', x + 30, y + 30, 58, 0); }
      else if (tl === 'P') { const cap = col[r - 1] !== 'P'; c.fillStyle = '#7a4a24'; c.fillRect(x + 6, y, SR_T - 12, SR_T + 1); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 6, y, 10, SR_T); if (cap) { c.fillStyle = '#c8955a'; c.beginPath(); c.ellipse(x + 30, y + 4, 28, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#7a4a24'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + 30, y + 4, 16, 5, 0, 0, TAU); c.stroke(); } }
      else if (tl === 'C') { const sc = Math.abs(Math.sin(st.time * 4 + k)); c.fillStyle = '#ffd23d'; c.beginPath(); c.ellipse(x + 30, y + 30, 18 * sc + 4, 22, 0, 0, TAU); c.fill(); c.strokeStyle = '#c98f00'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x + 26, y + 24, 4 * sc + 1, 7, 0, 0, TAU); c.fill(); } } }
    for (const e of st.en) { const sq = e.dead ? 0.4 : 1; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(e.x, e.y + 40, 24, 6, 0, 0, TAU); c.fill(); c.save(); c.translate(e.x, e.y + 40); c.scale(e.vx > 0 ? -1 : 1, sq); srEm(c, '🦔', 0, -24 + Math.abs(Math.sin(st.time * 10 + e.x)) * -3, 60, 0); c.restore(); }
    for (const p of st.players) {
      if (!p.alive) continue; if (p.inv > 0 && Math.floor(p.inv * 12) % 2) continue;
      const a = (st.anim && st.anim[p.seat]) || p.emo, bob = p.on ? Math.abs(Math.sin(st.time * 18 + p.seat)) * 8 : 0, tilt = p.on ? Math.sin(st.time * 18 + p.seat) * 0.12 : clamp(p.vy / 2000, -0.3, 0.4);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(p.x, p.y - 2, 26, 7, 0, 0, TAU); c.fill();
      c.save(); c.translate(p.x, p.y - 34 - bob); c.rotate(tilt + (p.spin > 0 ? (1 - p.spin / 0.35) * TAU : 0)); if (p.spin > 0.2) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(-20 + q * 20, 40, 10 * (p.spin / 0.35), 0, TAU); c.fill(); } }
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 14); c.quadraticCurveTo(-30, 10 + Math.sin(st.time * 20) * 6, -44, 20 + Math.sin(st.time * 20) * 8); c.stroke();
      if (SR_LEFT.has(a) && !((p.vx || 0) < -1)) c.scale(-1, 1); /* emoji dessiné de profil vers la gauche : on le retourne pour qu'il regarde où il court */
      srEm(c, a, 0, 0, 72, 0); c.restore();
      if (p.stun > 0) srEm(c, '💫', p.x, p.y - 96, 30, 0);
      c.fillStyle = SEATS[p.seat].c; rr(c, p.x - 34, p.y - 112, 68, 22, 11); c.fill(); c.fillStyle = '#fff'; c.font = `900 16px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.bot ? '🤖' : p.name.slice(0, 6), p.x, p.y - 101);
      if (p.fb) { c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.fillText(p.fb.txt, p.x, p.y - 140); }
    }
    c.restore();
    st.players.forEach((p, i) => { const x = 330 + i * 240; c.fillStyle = p.alive ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, 14, 225, 58, 18); c.fill(); srEm(c, p.alive ? (st.anim && st.anim[p.seat]) || p.emo : '💀', x + 30, 43, 34, 0); c.fillStyle = '#fff'; c.font = `900 24px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('❤️'.repeat(Math.max(0, p.lives)) + ' 🪙' + p.coins, x + 56, 44); });
    if (st.players.length === 1) { const p = st.players[0]; c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'right'; c.fillText(Math.floor(p.dist / SR_T) + ' m', 1560, 44); }
    for (const p of st.players) { if (p.bot || !p.alive || (E.mode !== 'local' && E.mySeat !== p.seat)) continue; const [x, y] = this.corner(p.seat); c.fillStyle = SEATS[p.seat].c + 'cc'; c.beginPath(); c.arc(x, y, 80, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); srEm(c, (st.anim && st.anim[p.seat]) || p.emo, x, y - 12, 54, 0); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillText('SAUTE', x, y + 50); }
  },
});

/* ---------- TIRS AU BUT ---------- */
defGame({
  id: 'tirsaubut', name: 'Penalties', icon: '🥅', cat: 'sports', min: 2, max: 2, target: 1, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#2ecc71', '#145a32'],
  tag: 'Le tireur et le gardien, au doigt',
  how: 'Chacun tire à son tour et garde les buts à son tour, 5 tirs chacun puis mort subite. TIREUR : pose le doigt n’importe où en bas et glisse vers le but : la direction vise à gauche ou à droite, la LONGUEUR du geste règle la hauteur (court = à ras de terre, long = sous la barre), la VITESSE règle la puissance (trop vite = moins précis). Un viseur te montre où partira le ballon avant de lâcher ; un geste courbé donne de l’EFFET au ballon. GARDIEN : fais un geste dans la zone du but pour plonger : la direction et la longueur décident jusqu’où et à quelle hauteur tu plonges. Tu peux anticiper… ou attendre le tir !',
  init(st) { st.H = stretchH(40, 2); st.sc = [[], []]; st.k = 0; },
  round(st) { st.shooter = st.k % 2; st.keeper = 1 - st.shooter; st.ball = null; st.kp = { u: 0, v: 0, tu: 0, tv: 0, t: -1 }; st.res = null; st.drag = {}; st._bt = rnd(1.2, 2); st._kb = null; },
  geo(st) { const H = st.H || 1000, gl = Math.min(620, H * 0.36); return { gl, gw: 360, gh: 250, bx: 500, by: H - 300, H }; },
  P(G, u, v) { return [G.bx + u * G.gw, G.gl - v * G.gh]; },
  aim(st, d, now) { // geste → point visé dans le but (u, v), vitesse de frappe, effet
    const G = this.geo(st), [x0, y0] = d.pts[0], [x1, y1] = d.pts[d.pts.length - 1], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    if (dy > -40) return null;
    const D = G.by - G.gl, u = clamp(((D * dx) / -dy / G.gw) * 0.55, -1.6, 1.6), v = clamp((len - 200) / 800, 0, 1.5); /* visée adoucie : un coin = geste nettement en biais */
    const T = Math.max(0.06, (now - d.t0) / 1000), sp = clamp(len / T / 2400, 0.3, 1.2);
    let dev = 0; for (const [x, y] of d.pts) { const c = ((x - x0) * dy - (y - y0) * dx) / Math.max(1, len); if (Math.abs(c) > Math.abs(dev)) dev = c; }
    const prof = []; for (let j = 0; j <= 8; j++) { const tq = j / 8; let best = null, bd = 1e9; for (const [x, y] of d.pts) { const along = ((x - x0) * dx + (y - y0) * dy) / (len * len); if (Math.abs(along - tq) < bd) { bd = Math.abs(along - tq); best = [x, y]; } } prof.push(best ? clamp(((best[0] - x0) * -dy + (best[1] - y0) * dx) / (len * len), -0.45, 0.45) : 0); } // forme du geste, normalisée
    prof[0] = 0; prof[8] = 0;
    return { u, v, sp, spin: clamp((-dev / Math.max(1, len)) * 2.6, -1, 1), prof: prof.map((x) => Math.round(x * 1000) / 1000) };
  },
  shoot2(st, a) {
    const err = 0.02 + Math.max(0, a.sp - 0.9) * 0.35;
    st.ball = { u: a.u + (Math.random() - 0.5) * 2 * err, v: a.v + (Math.random() - 0.5) * 2 * err, spin: a.spin, prof: a.prof, T: 0.95 - a.sp * 0.42, t: 0, pw: a.sp }; fx('hit');
  },
  shoot(st, dx, dy, len, spd, dev) {
    // geste long : la longueur donne la puissance (et la hauteur), la direction vise, la courbe donne l'effet
    const pw = clamp((len - 80) / 620, 0.2, 1.25), err = 0.03 + Math.max(0, pw - 0.85) * 0.4, spin = clamp(dev * 2.6, -1, 1);
    let u = clamp(dx / Math.max(60, -dy) * 1.6, -1.8, 1.8) + (Math.random() - 0.5) * 2 * err, v = clamp((pw - 0.22) * 1.05, 0, 1.6) + (Math.random() - 0.5) * 2 * err;
    u += spin * 0.32; st.ball = { u, v, spin, T: 0.95 - pw * 0.42, t: 0, pw }; fx('hit');
  },
  dive(st, dx, dy) { if (st.kp.t >= 0) return; st.kp.tu = clamp(dx / 230, -1.15, 1.15); st.kp.tv = clamp(-dy / 260, 0, 1); st.kp.t = 0; fx('swish'); },
  resolve(st) {
    const b = st.ball, k = st.kp, kd = k.t >= 0 ? clamp(k.t / 0.38, 0, 1) : 0, ku = k.tu * kd, kv = k.tv * kd, d = Math.hypot((b.u - ku) * 1.1, b.v - (kv * 0.8 + 0.25));
    let r; if (Math.abs(b.u) > 1.03 || b.v > 1.04) r = b.v > 1.04 ? 'Au-dessus !' : 'À côté !'; else if (Math.abs(b.u) > 0.96 || b.v > 0.97) r = 'Sur le poteau !'; else if (d < 0.36 + (k.t < 0 ? 0.05 : 0)) r = 'Arrêté !'; else r = 'BUT !';
    const goal = r === 'BUT !'; st.sc[st.shooter].push(goal ? 1 : 0); st.res = { txt: r, t: 2.2, goal }; fx(goal ? 'goal' : r === 'Arrêté !' ? 'big' : 'bad');
  },
  over(st) {
    const [a, b] = st.sc, na = a.length, nb = b.length, sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0);
    if (na <= 5 && nb <= 5) { if (sa > sb + (5 - nb)) return 0; if (sb > sa + (5 - na)) return 1; if (na === 5 && nb === 5 && sa !== sb) return sa > sb ? 0 : 1; return -1; }
    if (na === nb && sa !== sb) return sa > sb ? 0 : 1; return -1;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.kp || st.phase !== 'play') return;
    const G = this.geo(st), sh = st.players[st.shooter], kp = st.players[st.keeper];
    if (st.res) { st.res.t -= dt; if (st.res.t <= 0) { const w = this.over(st); st.k++; if (w >= 0) { st.players[w].score = 1; st.over = true; win(st, [w], pname(st, w) + ' gagne la séance de tirs au but !', 4, false); return; } this.round(st); } return; }
    if (st.kp.t >= 0) st.kp.t += dt;
    for (const ev of raw) {
      if (ev.ty[0] === 'k') continue; const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { let role = ev.seat >= 0 ? (ev.seat === st.shooter ? 'S' : 'K') : (ev.y > G.gl + 320 ? 'S' : 'K'); if (role === 'S' && (sh.bot || st.ball)) role = null; if (role === 'K' && kp.bot) role = null; if (role) st.drag[key] = { role, pts: [[ev.x, ev.y]], t: st.time || 0, t0: performance.now() }; }
      else if (ev.ty === 'm') { const d = st.drag[key]; if (d) d.pts.push([ev.x, ev.y]); }
      else if (ev.ty === 'u') {
        const d = st.drag[key]; delete st.drag[key]; if (!d) continue; d.pts.push([ev.x, ev.y]); const [x0, y0] = d.pts[0], dx = ev.x - x0, dy = ev.y - y0, len = Math.hypot(dx, dy);
        if (d.role === 'S' && !st.ball) { const a = this.aim(st, d, performance.now()); if (a) this.shoot2(st, a); }
        else if (d.role === 'K' && len > 25) this.dive(st, dx, dy);
      }
    }
    // robots
    if (sh.bot && !st.ball) { st._bt -= dt; if (st._bt <= 0) { const side = pick([-1, 1]), lv = sh.bot; const u = side * rnd(0.45, 0.85), v = rnd(0.1, 0.8), err = [0, 0.22, 0.13, 0.07][lv]; st.ball = { u: u + rnd(-err, err), v: v + rnd(-err, err), spin: rnd(-0.5, 0.5), T: rnd(0.5, 0.75), t: 0, pw: 0.8 }; fx('hit'); } }
    if (kp.bot && st.ball && st.kp.t < 0) { if (st._kb === null) st._kb = rnd(...[[0, 0], [0.22, 0.38], [0.14, 0.26], [0.08, 0.16]][kp.bot]); st._kb -= dt; if (st._kb <= 0) { const read = Math.random() < [0, 0.4, 0.6, 0.75][kp.bot], b = st.ball, tu = read ? b.u : pick([-1, 1]) * rnd(0.3, 0.9), tv = read ? b.v : rnd(0, 0.6); st.kp.tu = clamp(tu + rnd(-0.15, 0.15), -1.15, 1.15); st.kp.tv = clamp(tv, 0, 1); st.kp.t = 0; } }
    if (st.ball) { st.ball.t += dt; if (st.ball.t >= st.ball.T) this.resolve(st); }
  },
  bpos(st, G, bl, q) { // position du ballon : ligne droite + forme du geste du doigt (effet)
    const [tx, ty] = this.P(G, bl.u, bl.v), sx = G.bx, sy = G.by, L = Math.hypot(tx - sx, ty - sy) || 1, nx = -(ty - sy) / L, ny = (tx - sx) / L;
    const pr = bl.prof, k = q * (pr ? pr.length - 1 : 1), i = Math.floor(k), f = k - i, dv = pr ? lerp(pr[i] || 0, pr[Math.min(pr.length - 1, i + 1)] || 0, f) : bl.spin * 0.12 * Math.sin(q * Math.PI);
    return [lerp(sx, tx, q) + nx * dv * L * 1.15, lerp(sy, ty, q) + ny * dv * L * 1.15 - Math.sin(q * Math.PI) * 40 * (bl.v + 0.3), lerp(sx, tx, q), lerp(sy + 40, G.gl + 4, q)];
  },
  ballSprite(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(0.7, '#eef1f4'); g.addColorStop(1, '#b8c0c8'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#1d232b';
    const pent = (px, py, s, a) => { c.beginPath(); for (let k = 0; k < 5; k++) { const t = a + (k * TAU) / 5; k ? c.lineTo(px + Math.cos(t) * s, py + Math.sin(t) * s) : c.moveTo(px + Math.cos(t) * s, py + Math.sin(t) * s); } c.fill(); };
    pent(0, 0, r * 0.34, -Math.PI / 2); for (let k = 0; k < 5; k++) { const t = -Math.PI / 2 + (k * TAU) / 5 + Math.PI / 5; pent(Math.cos(t) * r * 0.95, Math.sin(t) * r * 0.95, r * 0.3, t); }
    c.strokeStyle = 'rgba(30,35,43,.5)'; c.lineWidth = Math.max(1, r * 0.05); for (let k = 0; k < 5; k++) { const t = -Math.PI / 2 + (k * TAU) / 5; c.beginPath(); c.moveTo(Math.cos(t) * r * 0.34, Math.sin(t) * r * 0.34); c.lineTo(Math.cos(t) * r * 0.7, Math.sin(t) * r * 0.7); c.stroke(); }
    c.restore(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.restore();
  },
  draw(c, st) {
    const G = this.geo(st), H = G.H, T = st.time || 0;
    // tribunes et public
    const top = G.gl - G.gh - 110;
    const sg = c.createLinearGradient(0, 0, 0, top); sg.addColorStop(0, '#141a2e'); sg.addColorStop(1, '#27304d'); c.fillStyle = sg; c.fillRect(0, 0, 1000, top + 10);
    const cols = ['#e74c3c', '#f1c40f', '#3498db', '#ecf0f1', '#2ecc71', '#e67e22', '#9b59b6'];
    for (let r = 0, y = top - 12; y > 20; r++, y -= 26) { for (let x = (r % 2) * 13; x < 1000; x += 26) { const h = (x * 7 + r * 13) % 7, j = st.res && st.res.goal ? Math.abs(Math.sin(T * 12 + x + r)) * 8 : Math.sin(T * 2 + x * 0.1 + r) * 1.5; c.fillStyle = cols[h]; c.beginPath(); c.arc(x, y - j, 9, 0, TAU); c.fill(); c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(x, y - 13 - j, 6, 0, TAU); c.fill(); } }
    // panneaux publicitaires
    const ad = c.createLinearGradient(0, top, 0, top + 60); ad.addColorStop(0, '#1e5bd8'); ad.addColorStop(1, '#133b8f'); c.fillStyle = ad; c.fillRect(0, top, 1000, 60);
    c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const off = (T * 60) % 500; for (let x = -off; x < 1100; x += 500) { c.fillText('LA RÉCRÉ ⚽', x + 120, top + 31); c.fillStyle = '#ffd23d'; c.fillText('PENALTIES', x + 370, top + 31); c.fillStyle = '#fff'; }
    // pelouse en bandes
    for (let i = 0; i < 16; i++) { const y0 = top + 60 + ((H - top - 60) * i) / 16; c.fillStyle = i % 2 ? '#2f9e4f' : '#38ad59'; c.fillRect(0, y0, 1000, (H - top - 60) / 16 + 1); }
    const gr = c.createLinearGradient(0, top + 60, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = gr; c.fillRect(0, top + 60, 1000, H - top - 60);
    if (!st.kp) return;
    const [l, t] = this.P(G, -1, 1), [r, b0] = this.P(G, 1, 0);
    // lignes
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, b0 + 4); c.lineTo(1000, b0 + 4); c.stroke(); c.strokeRect(220, b0 + 4, 560, 170); c.strokeRect(80, b0 + 4, 840, 420);
    c.beginPath(); c.arc(500, b0 + 424, 120, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(G.bx, G.by + 40, 12, 6, 0, 0, TAU); c.fill();
    // filet en profondeur (gonfle sur un but)
    const bl = st.ball, goal = st.res && st.res.goal, [gx, gy] = bl ? this.P(G, bl.u, bl.v) : [0, 0], bulge = goal ? Math.max(0, 1 - (2.2 - st.res.t) * 1.5) : 0;
    const back = 42, nb = (x, y) => { if (!bulge) return [x, y]; const d = Math.hypot(x - gx, y - gy), k = Math.max(0, 1 - d / 160) * bulge * 34; return [x + (x - gx) * k / 80, y - k]; };
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(l, b0); c.lineTo(l + 26, t - back); c.lineTo(r - 26, t - back); c.lineTo(r, b0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = 2;
    for (let x = l; x <= r + 1; x += 24) { c.beginPath(); for (let y = t - back + 4; y <= b0; y += 12) { const [px, py] = nb(x + (y - b0) * (x - 500) * -0.00025, y); y === t - back + 4 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); }
    for (let y = t - back + 6; y <= b0; y += 24) { c.beginPath(); for (let x = l; x <= r + 1; x += 12) { const [px, py] = nb(x, y); x === l ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); }
    // poteaux et barre (ombrés)
    const post = (x1, y1, x2, y2) => { c.lineCap = 'round'; c.strokeStyle = '#9aa4ad'; c.lineWidth = 18; c.beginPath(); c.moveTo(x1 + 3, y1 + 3); c.lineTo(x2 + 3, y2 + 3); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 14; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(l, t); c.lineTo(l + 26, t - back); c.moveTo(r, t); c.lineTo(r - 26, t - back); c.lineTo(l + 26, t - back); c.stroke();
    post(l, b0, l, t); post(r, b0, r, t); post(l, t, r, t);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(l, b0, r - l, 10);
    // gardien
    const k = st.kp, kd = k.t >= 0 ? clamp(k.t / 0.38, 0, 1) : 0, e = kd * kd * (3 - 2 * kd), [kx, ky] = this.P(G, k.tu * e, k.tv * e * 0.8), col = SEATS[st.players[st.keeper].seat], side = Math.sign(k.tu || 1);
    const tilt = e * side * Math.min(1.35, Math.abs(k.tu) * 1.2), idle = k.t < 0 ? Math.sin(T * 6) * 4 : 0;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(kx, b0 + 4, 46, 9, 0, 0, TAU); c.fill();
    c.save(); c.translate(kx, ky - 28 - idle); c.rotate(tilt); c.lineCap = 'round';
    const lim = (x1, y1, x2, y2, w, cl) => { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = w + 4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    const spread = k.t >= 0 ? 1 : 0.6 + Math.sin(T * 6) * 0.1;
    lim(-12, 30, -18 - spread * 8, 76, 15, '#1d1d1d'); lim(12, 30, 18 + spread * 8, 76, 15, '#1d1d1d'); c.fillStyle = col.c; c.fillRect(-26, 64, 18, 14); c.fillRect(8, 64, 18, 14);
    c.fillStyle = '#222'; rr(c, -27, 18, 54, 24, 8); c.fill();
    lim(-22, -18, -56 - spread * 10, -50 - spread * 18, 13, col.c); lim(22, -18, 56 + spread * 10, -50 - spread * 18, 13, col.c);
    c.fillStyle = col.c; rr(c, -28, -34, 56, 60, 16); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 0, -4);
    for (const sx of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(sx * (58 + spread * 10), -54 - spread * 18, 15, 0, TAU); c.fill(); c.strokeStyle = col.d; c.lineWidth = 4; c.stroke(); }
    c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(0, -54, 21, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#3b2616'; c.beginPath(); c.arc(0, -60, 21, Math.PI * 1.05, Math.PI * 1.95); c.fill();
    c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(-7, -54, 3, 0, TAU); c.arc(7, -54, 3, 0, TAU); c.fill(); c.strokeStyle = '#7a2e1a'; c.lineWidth = 2.5; c.beginPath(); k.t >= 0 ? c.arc(0, -44, 5, 0, TAU) : c.arc(0, -47, 6, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
    // ballon (trajectoire = forme du geste)
    if (bl) {
      const q = goal || st.res ? 1 : clamp(bl.t / bl.T, 0, 1), [bx, by, shx, shy] = this.bpos(st, G, bl, q), bs = lerp(40, 22, q);
      const tr = []; for (let j = 1; j <= 6; j++) { const qq = q - j * 0.04; if (qq > 0 && !st.res) tr.push(this.bpos(st, G, bl, qq)); }
      tr.forEach(([x, y], j) => { c.fillStyle = `rgba(255,255,255,${0.28 - j * 0.04})`; c.beginPath(); c.arc(x, y, bs * (1 - j * 0.1), 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(shx, shy, bs, bs * 0.35, 0, 0, TAU); c.fill();
      this.ballSprite(c, bx, by, bs, T * 14 * (bl.pw || 0.6) + (bl.spin || 0) * q * 8);
    } else { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(G.bx, G.by + 40, 40, 13, 0, 0, TAU); c.fill(); this.ballSprite(c, G.bx, G.by, 40, 0.3); }
    // aperçu du tir : viseur + trajectoire suivant le doigt
    for (const k2 in st.drag) { const d = st.drag[k2]; if (d.pts.length < 2) continue;
      if (d.role === 'S') { const a = this.aim(st, d, performance.now()); if (a) { const [tx, ty] = this.P(G, a.u, a.v), out = Math.abs(a.u) > 1 || a.v > 1, colA = out ? '#ff5252' : '#ffe14d';
        c.setLineDash([14, 12]); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.beginPath(); for (let j = 0; j <= 20; j++) { const [x, y] = this.bpos(st, G, a, j / 20); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
        c.strokeStyle = colA; c.lineWidth = 6; c.beginPath(); c.arc(tx, ty, 30, 0, TAU); c.moveTo(tx - 44, ty); c.lineTo(tx + 44, ty); c.moveTo(tx, ty - 44); c.lineTo(tx, ty + 44); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 900, G.by - 160, 40, 200, 12); c.fill(); const kk = (a.sp - 0.3) / 0.9; c.fillStyle = a.sp > 0.9 ? '#ff5252' : '#7CFC8A'; rr(c, 904, G.by + 36 - 192 * kk, 32, 192 * kk, 10); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillText('⚡', 920, G.by + 70); } }
      c.strokeStyle = d.role === 'S' ? 'rgba(255,255,255,.55)' : 'rgba(255,220,80,.7)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); d.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    // tableau
    st.players.forEach((p, i) => { const y = 40 + i * 90; c.fillStyle = 'rgba(10,14,28,.88)'; rr(c, 30, y, 940, 76, 24); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 4; c.stroke(); emoji(c, p.bot ? '🤖' : p.emo, 72, y + 38, 40, 0); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.name.slice(0, 8), 104, y + 38); const s = st.sc[i]; for (let j = 0; j < Math.max(5, s.length); j++) emoji(c, j < s.length ? (s[j] ? '⚽' : '❌') : '⚪', 330 + j * 58, y + 38, 36, 0); });
    const sh = st.players[st.shooter], kp = st.players[st.keeper];
    if (goal) { for (let j = 0; j < 40; j++) { const a = j * 2.4 + T, rr2 = (2.2 - st.res.t) * 500 * ((j % 5) / 5 + 0.4); c.fillStyle = cols[j % cols.length]; c.fillRect(gx + Math.cos(a) * rr2, gy + Math.sin(a) * rr2 * 0.6 + (2.2 - st.res.t) * 120, 12, 7); } }
    if (st.res) say(c, st.res.txt, G.gl + 150 - H / 2, 76, st.res.goal ? '#ffe08a' : '#fff', { single: true, box: 'rgba(0,0,0,.5)' });
    else if (!st.ball) { c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((sh.bot ? '🤖 ' : sh.emo + ' ') + sh.name + ' tire · ' + (kp.bot ? '🤖 ' : kp.emo + ' ') + kp.name + ' garde', 500, H - 120); if (!sh.bot) { c.font = `800 24px ${FONT}`; c.fillText('Glisse vers le but : la courbe de ton doigt = la courbe du ballon', 500, H - 80); } }
  },
});

// Penalties en tête de la rubrique Sports
{ const g = GMAP.tirsaubut; GAMES.splice(GAMES.indexOf(g), 1); GAMES.splice(GAMES.findIndex((x) => x.cat === 'sports'), 0, g); }
