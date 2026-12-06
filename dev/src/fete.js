'use strict';
/* ===== Qui est-ce ?, Uno, Dobble, Quiz de maths ===== */

/* ---------- QUI EST-CE ? ---------- */
const QE_NAMES_F = ['Alice', 'Chloé', 'Inès', 'Julie', 'Léa', 'Manon', 'Nina', 'Rose', 'Sarah', 'Zoé', 'Lucie', 'Emma'];
const QE_NAMES_H = ['Bruno', 'Hugo', 'Karim', 'Louis', 'Marc', 'Noé', 'Paul', 'Rémi', 'Théo', 'Victor', 'Yanis', 'Max'];
const QE_HAIR = { blond: '#f2cf5b', brun: '#4a2f1c', roux: '#d35a1e', gris: '#c9c9c9' };
const QE_EYES = { bleus: '#3a8be0', marron: '#6b3f1d', verts: '#3aa65a' };
const QE_SKIN = ['#f6d3b3', '#e8b88f', '#c68a5e', '#8e5b3c'];
const QE_Q = [
  ['Est-ce une femme ?', (f) => f.f],
  ['A-t-il/elle des lunettes ?', (f) => f.glasses],
  ['Porte-t-il/elle un chapeau ?', (f) => f.hat],
  ['A-t-il une barbe ?', (f) => f.beard],
  ['A-t-il une moustache ?', (f) => f.mous],
  ['Est-il chauve ?', (f) => f.hair === 'chauve'],
  ['Cheveux blonds ?', (f) => f.hair === 'blond'],
  ['Cheveux bruns ?', (f) => f.hair === 'brun'],
  ['Cheveux roux ?', (f) => f.hair === 'roux'],
  ['Cheveux gris ?', (f) => f.hair === 'gris'],
  ['Les yeux bleus ?', (f) => f.eyes === 'bleus'],
  ['Les yeux verts ?', (f) => f.eyes === 'verts'],
  ['Des boucles d’oreilles ?', (f) => f.ear],
  ['Les cheveux longs ?', (f) => f.long],
];
function qeFaces() {
  const out = [], key = (f) => [f.f, f.hair, f.eyes, f.glasses, f.hat, f.beard, f.mous, f.ear, f.long].join();
  const nf = shuffle(QE_NAMES_F.slice()), nh = shuffle(QE_NAMES_H.slice()); const seen = new Set();
  while (out.length < 24) {
    const f = out.length % 2 === 0;
    const o = { f, hair: f ? pick(['blond', 'brun', 'roux', 'gris']) : pick(['blond', 'brun', 'roux', 'gris', 'chauve']), eyes: pick(['bleus', 'marron', 'verts']), glasses: Math.random() < 0.3, hat: Math.random() < 0.25, beard: !f && Math.random() < 0.35, mous: !f && Math.random() < 0.35, ear: f && Math.random() < 0.45, long: f ? Math.random() < 0.6 : Math.random() < 0.12, skin: ri(0, 3) };
    if (o.hair === 'chauve') o.long = false;
    if (seen.has(key(o))) continue; seen.add(key(o)); o.name = f ? nf.pop() : nh.pop(); out.push(o);
  }
  return shuffle(out);
}
function qeFace(c, f, x, y, s, down) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (down) { c.fillStyle = '#5a6475'; rr(c, -62, -78, 124, 156, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.font = `900 60px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 0); c.restore(); return; }
  c.fillStyle = '#fffaf0'; rr(c, -62, -78, 124, 156, 14); c.fill();
  const hair = QE_HAIR[f.hair], skin = QE_SKIN[f.skin];
  if (f.long && hair) { c.fillStyle = hair; rr(c, -40, -40, 80, 80, 20); c.fill(); }
  c.fillStyle = skin; c.fillRect(-12, 14, 24, 22); c.beginPath(); c.ellipse(0, -8, 30, 36, 0, 0, TAU); c.fill();
  c.fillStyle = f.f ? '#e85a8a' : '#4a7fd4'; c.beginPath(); c.moveTo(-44, 70); c.quadraticCurveTo(-40, 30, 0, 30); c.quadraticCurveTo(40, 30, 44, 70); c.closePath(); c.fill();
  if (hair) { c.fillStyle = hair; c.beginPath(); c.ellipse(0, -30, 32, 18, 0, Math.PI, 0); c.fill(); c.fillRect(-32, -32, 8, 18); c.fillRect(24, -32, 8, 18); }
  c.fillStyle = '#fff'; for (const ex of [-12, 12]) { c.beginPath(); c.ellipse(ex, -10, 7, 5, 0, 0, TAU); c.fill(); }
  c.fillStyle = QE_EYES[f.eyes]; for (const ex of [-12, 12]) { c.beginPath(); c.arc(ex, -10, 3.6, 0, TAU); c.fill(); }
  c.strokeStyle = '#a0522d'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 10, 9, 0.2, Math.PI - 0.2); c.stroke();
  if (f.glasses) { c.strokeStyle = '#222'; c.lineWidth = 2.5; for (const ex of [-12, 12]) { c.beginPath(); c.arc(ex, -10, 9, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-3, -10); c.lineTo(3, -10); c.stroke(); }
  if (f.beard) { c.fillStyle = hair || '#555'; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(0, 46, 28, 0); c.quadraticCurveTo(0, 22, -28, 0); c.fill(); }
  if (f.mous) { c.fillStyle = hair || '#555'; c.beginPath(); c.ellipse(-7, 4, 8, 3.5, 0.2, 0, TAU); c.ellipse(7, 4, 8, 3.5, -0.2, 0, TAU); c.fill(); }
  if (f.ear) { c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(-30, 4, 4, 0, TAU); c.arc(30, 4, 4, 0, TAU); c.fill(); }
  if (f.hat) { c.fillStyle = '#2b2f3a'; c.fillRect(-38, -46, 76, 8); rr(c, -24, -78, 48, 34, 6); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-24, -52, 48, 6); }
  c.fillStyle = '#2a2140'; c.font = `800 17px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.name, 0, 64 + 4);
  c.restore();
}
const QE_GRID = (i) => [70 + (i % 6) * 150, 60 + Math.floor(i / 6) * 220 + 90];
defGame({
  id: 'quiestce', name: 'Qui est-ce ?', icon: '🕵️', cat: 'plateau', min: 2, max: 2, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#6a8dff', '#3b2f9a'],
  tag: 'Devine le personnage secret',
  how: 'Chacun a un personnage secret. À ton tour, pose UNE question (touche-la à droite) : le jeu répond oui ou non et retourne les visages qui ne collent plus sur ton plateau. Quand tu penses savoir, touche un visage puis « C’est lui / elle ! ». Bonne réponse : tu gagnes. Mauvaise : tu perds la manche !',
  round(st) {
    st.faces = qeFaces(); st.sec = st.players.map(() => ri(0, 23)); st.down = st.players.map(() => Array(24).fill(0));
    st.turn = st.round % 2; st.rv = false; st.sel = -1; st.msg = ''; st.mt = 0; st._bt = 1.2; st.asked = st.players.map(() => []);
  },
  viewSeat(st) { return cViewSeat(st); },
  ask(st, qi) {
    const s = st.turn, o = 1 - s, Q = QE_Q[qi], ans = !!Q[1](st.faces[st.sec[o]]);
    st.faces.forEach((f, i) => { if (!!Q[1](f) !== ans) st.down[s][i] = 1; });
    st.asked[s].push(qi); st.msg = Q[0] + ' → ' + (ans ? 'OUI' : 'NON'); st.mt = 2.4; fx(ans ? 'good' : 'bad');
    st.turn = o; st.rv = false; st.sel = -1; st._bt = rnd(1.2, 1.8);
  },
  accuse(st, i) {
    const s = st.turn, o = 1 - s, ok = i === st.sec[o], p = st.players[s], q = st.players[o];
    if (ok) win(st, [p.seat], pname(st, p.seat) + ' trouve ' + st.faces[i].name + ' !', 3);
    else win(st, [q.seat], 'Raté ! C’était ' + st.faces[st.sec[o]].name + ' : ' + pname(st, q.seat) + ' gagne', 3.4);
  },
  update(st, dt, pr, held, taps) {
    if (!st.faces || st.phase !== 'play') return;
    st.mt = Math.max(0, st.mt - dt);
    const s = st.turn, p = st.players[s];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const up = st.faces.map((f, i) => i).filter((i) => !st.down[s][i]);
      if (up.length === 1 || (p.bot === 1 && up.length <= 3 && Math.random() < 0.5)) { this.accuse(st, p.bot === 1 ? pick(up) : up[0]); return; }
      let best = 0, bv = 1e9;
      QE_Q.forEach((Q, qi) => { if (st.asked[s].includes(qi)) return; const yes = up.filter((i) => Q[1](st.faces[i])).length; const v = Math.abs(yes - up.length / 2) + (p.bot === 1 ? rnd(0, 6) : p.bot === 2 ? rnd(0, 1.5) : 0); if (yes > 0 && yes < up.length && v < bv) { bv = v; best = qi; } });
      this.ask(st, best); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      for (let i = 0; i < 24; i++) { const [x, y] = QE_GRID(i); if (Math.abs(t.x - x) < 62 && Math.abs(t.y - y) < 80) { if (!st.down[s][i]) { st.sel = st.sel === i ? -1 : i; fx('tap'); } else { st.down[s][i] = 0; } return; } }
      if (st.sel >= 0 && t.x > 1000 && t.y > 880) { this.accuse(st, st.sel); return; }
      QE_Q.forEach((Q, qi) => { const bx = 1000 + (qi % 2) * 295, by = 120 + Math.floor(qi / 2) * 100; if (t.x > bx && t.x < bx + 285 && t.y > by && t.y < by + 88 && !st.asked[s].includes(qi)) this.ask(st, qi); });
    }
  },
  draw(c, st) {
    cTable(c, '#3b4fa8');
    if (!st.faces) return;
    const v = this.viewSeat(st), cur = st.players[st.turn], mine = v === st.turn && st.phase === 'play';
    if (v < 0) {
      for (let i = 0; i < 24; i++) { const [x, y] = QE_GRID(i); qeFace(c, null, x, y, 1, true); }
      if (st.phase === 'play' && !cur.bot) { say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, -60, 40, SEATS[cur.seat].c, { single: true, box: 'rgba(0,0,0,.6)' }); say(c, 'puis touche l’écran pour voir ton plateau', 0, 30, '#fff', { single: true, box: 'rgba(0,0,0,.5)' }); }
    } else {
      for (let i = 0; i < 24; i++) { const [x, y] = QE_GRID(i); qeFace(c, st.faces[i], x, y, 1, !!st.down[v][i]); if (i === st.sel && mine) { c.strokeStyle = '#ffd84a'; c.lineWidth = 8; rr(c, x - 66, y - 82, 132, 164, 16); c.stroke(); } }
      // mon personnage secret
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 1000, 10, 580, 96, 20); c.fill();
      qeFace(c, st.faces[st.sec[v]], 1060, 58, 0.55, false);
      c.font = `900 26px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Ton personnage : ' + st.faces[st.sec[v]].name, 1110, 44);
      c.font = `700 20px ${FONT}`; c.fillStyle = '#cfe'; c.fillText(st.down[v].filter((d) => !d).length + ' visages encore debout', 1110, 76);
      QE_Q.forEach((Q, qi) => { const bx = 1000 + (qi % 2) * 295, by = 120 + Math.floor(qi / 2) * 100, used = st.asked[v].includes(qi); c.fillStyle = used ? 'rgba(255,255,255,.12)' : mine ? '#fffaf0' : 'rgba(255,255,255,.55)'; rr(c, bx, by, 285, 88, 18); c.fill(); c.fillStyle = used ? 'rgba(255,255,255,.4)' : '#2a2140'; c.font = `800 21px ${FONT}`; c.textAlign = 'center'; c.fillText(Q[0], bx + 142, by + 44); });
      if (mine) cBtn(c, { x: 1060, y: 890, w: 460, h: 86, label: st.sel >= 0 ? 'C’est ' + st.faces[st.sel].name + ' !' : 'Touche un visage pour accuser', on: st.sel >= 0, col: '#ff6b6b', tc: '#fff' });
    }
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (cur.bot ? ' réfléchit…' : ' pose une question'), 470, 30, '#fff', { single: true });
    if (st.mt > 0 && st.msg) say(c, st.msg, -440, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.65)' });
  },
});

/* ---------- UNO ---------- */
const UNO_COL = ['#e8413c', '#f5c518', '#2fa84f', '#1e7be0'], UNO_CN = ['Rouge', 'Jaune', 'Vert', 'Bleu'];
// carte : couleur*16 + valeur (0-9, 10 passe, 11 inversion, 12 +2) ; 64 joker, 65 +4
function unoDeck() { const d = []; for (let c = 0; c < 4; c++) { d.push(c * 16); for (let v = 1; v <= 12; v++) d.push(c * 16 + v, c * 16 + v); } for (let i = 0; i < 4; i++) d.push(64, 65); return shuffle(d); }
const unoCol = (k) => (k >= 64 ? -1 : k >> 4), unoVal = (k) => (k >= 64 ? k : k & 15);
const unoLab = (k) => (k === 64 ? '★' : k === 65 ? '+4' : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '⊘', '⇄', '+2'][k & 15]);
function unoCard(c, x, y, w, h, k, hi) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.fillStyle = '#fff'; rr(c, x, y, w, h, 16); c.fill(); c.shadowBlur = 0;
  const col = unoCol(k); c.fillStyle = col < 0 ? '#1b1b2a' : UNO_COL[col]; rr(c, x + 7, y + 7, w - 14, h - 14, 12); c.fill();
  if (col < 0) for (let q = 0; q < 4; q++) { c.fillStyle = UNO_COL[q]; c.beginPath(); c.moveTo(x + w / 2, y + h / 2); c.arc(x + w / 2, y + h / 2, w * 0.33, q * Math.PI / 2, (q + 1) * Math.PI / 2); c.fill(); }
  c.fillStyle = '#fff'; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, w * 0.36, h * 0.3, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = col < 0 ? '#1b1b2a' : UNO_COL[col]; c.font = `900 ${w * 0.38}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(unoLab(k), x + w / 2, y + h / 2 + 2);
  c.fillStyle = '#fff'; c.font = `900 ${w * 0.17}px ${FONT}`; c.fillText(unoLab(k), x + w * 0.2, y + h * 0.13);
  if (hi) { c.strokeStyle = '#ffd84a'; c.lineWidth = 7; rr(c, x - 2, y - 2, w + 4, h + 4, 18); c.stroke(); }
  c.restore();
}
function unoBack(c, x, y, w, h) { c.fillStyle = '#1b1b2a'; rr(c, x, y, w, h, 16); c.fill(); c.fillStyle = '#e8413c'; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, w * 0.36, h * 0.28, 0, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#ffd84a'; c.font = `900 ${w * 0.22}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UNO', x + w / 2, y + h / 2); }
defGame({
  id: 'uno', name: 'Uno', icon: '🟥', cat: 'cartes', min: 2, max: 4, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#e8413c', '#1e7be0'],
  tag: 'Couleurs, +2, +4 et Uno !',
  how: 'Pose une carte de même couleur ou de même symbole que celle du milieu. ⊘ fait passer le suivant, ⇄ change le sens, +2 fait piocher 2 cartes au suivant (qui passe son tour). Le joker ★ change la couleur, le +4 aussi et fait piocher 4. Pas de carte jouable ? Touche la pioche. ⚡ Pareil : n’importe qui peut poser à tout moment une carte IDENTIQUE (même couleur, même valeur) à celle du milieu, avec le bouton ⚡ ou en touchant la carte ; le jeu reprend après lui (⚡ sans la carte = 1 carte de pénalité). Quand il ne te reste qu’une carte, appuie vite sur UNO ! Si un autre appuie sur CONTRE-UNO ! avant toi, tu pioches 2 cartes. Le premier sans carte gagne la manche.',
  round(st) {
    const deck = unoDeck(), n = st.players.length;
    st.hands = st.players.map(() => deck.splice(0, 7));
    let top; do { top = deck.shift(); if (top >= 64 || unoVal(top) >= 10) deck.push(top); else break; } while (true);
    st.top = top; st.col = unoCol(top); st.deck = deck; st.disc = []; st.dir = 1;
    st.turn = st.round % n; st.uno = null; st.topN = 0; st.choose = false; st._bt = 1; st.msg = ''; st.mt = 0; st.rv = false;
  },
  ok(st, k) { return k >= 64 || unoCol(k) === st.col || unoVal(k) === unoVal(st.top); },
  give(st, s, n) { for (let i = 0; i < n; i++) { if (!st.deck.length) { st.deck = shuffle(st.disc); st.disc = []; } if (st.deck.length) st.hands[s].push(st.deck.shift()); } },
  nx(st, s) { const n = st.players.length; return (s + st.dir + n) % n; },
  next(st, skip) { st.turn = this.nx(st, skip ? this.nx(st, st.turn) : st.turn); st.rv = false; st._bt = rnd(0.7, 1.1); },
  play(st, i) {
    const s = st.turn, k = st.hands[s][i]; st.hands[s].splice(i, 1); st.disc.push(st.top); st.top = k; st.topN++; fx('flip');
    if (k < 64) st.col = unoCol(k);
    if (!st.hands[s].length) { win(st, [st.players[s].seat], pname(st, s) + ' n’a plus de cartes !', 2.6); return; }
    if (st.hands[s].length === 1) { st.uno = { s, t: 0 }; st.players.forEach((q, j) => { q._ut = q.bot ? (j === s ? rnd(...[[0, 0], [1.4, 3.2], [0.8, 2], [0.4, 1.1]][q.bot]) : rnd(...[[0, 0], [2.2, 4.5], [1.5, 3], [0.9, 2]][q.bot])) : 0; }); }
    const v = unoVal(k), n = st.players.length;
    if (k >= 64) { st.choose = true; st.pend = k === 65; if (st.players[s].bot) this.pickCol(st, this.botCol(st, s)); return; }
    if (v === 10) { st.msg = st.players[this.nx(st, s)].name + ' passe son tour'; st.mt = 1.5; this.next(st, true); return; }
    if (v === 11) { if (n === 2) { st.msg = 'Inversion : on rejoue'; st.mt = 1.5; this.next(st, true); return; } st.dir = -st.dir; st.msg = 'Changement de sens !'; st.mt = 1.5; this.next(st); return; }
    if (v === 12) { const t = this.nx(st, s); this.give(st, t, 2); st.msg = st.players[t].name + ' pioche 2'; st.mt = 1.6; this.next(st, true); return; }
    this.next(st);
  },
  pickCol(st, col) { st.col = col; st.choose = false; const s = st.turn; st.msg = 'Couleur : ' + UNO_CN[col]; st.mt = 1.6; fx('pop'); if (st.pend) { const t = this.nx(st, s); this.give(st, t, 4); st.msg += ' · ' + st.players[t].name + ' pioche 4'; this.next(st, true); } else this.next(st); },
  botCol(st, s) { const cnt = [0, 0, 0, 0]; st.hands[s].forEach((k) => { if (k < 64) cnt[unoCol(k)]++; }); return cnt.indexOf(Math.max(...cnt)); },
  same(st, s) { return st.top < 64 ? st.hands[s].indexOf(st.top) : -1; },
  jump(st, s) { /* ⚡ Pareil : carte identique posée hors tour */
    if (st.choose || st.phase !== 'play') return;
    const i = this.same(st, s), p = st.players[s];
    if (i < 0) { this.give(st, s, 1); st.msg = p.name + ' : pas de carte identique, +1'; st.mt = 1.6; fx('bad'); return; }
    const jumped = s !== st.turn; st.turn = s; st.rv = true; this.play(st, i);
    if (jumped && st.phase === 'play' && !st.choose) { st.msg = '⚡ Pareil ! ' + p.name + ' coupe le tour'; st.mt = 1.6; fx('good'); }
  },
  unoBtn(st, s) { /* UNO ! (le joueur concerné) ou CONTRE-UNO ! (les autres) */
    const u = st.uno; if (!u || st.phase !== 'play') return;
    if (s === u.s) { st.uno = null; st.msg = 'UNO ! (' + st.players[s].name + ')'; st.mt = 1.6; fx('say:Uno !'); return; }
    st.uno = null; this.give(st, u.s, 2); st.msg = 'CONTRE-UNO ! ' + st.players[s].name + ' → ' + st.players[u.s].name + ' pioche 2'; st.mt = 2.2; fx('bad');
  },
  pillX(st, i) { return 800 - (st.players.length * 260) / 2 + i * 260 + 20; },
  btns(st) { /* boutons ⚡ et UNO sous chaque joueur humain, + un grand bouton pour celui qui regarde */
    const out = []; if (st.phase !== 'play' || !st.hands) return out; const u = st.uno, vs = this.viewSeat(st);
    const multi = E.mode === 'local' && humansLocal(st) > 1;
    if (!multi && vs >= 0 && !st.players[vs].bot && vs !== st.turn && !st.choose && this.same(st, vs) >= 0) out.push({ s: vs, k: 'jump', x: 1180, y: 390, w: 340, h: 90, label: '⚡ Pareil !', col: '#ffffff', fs: 36 });
    if (multi) st.players.forEach((p, i) => { if (p.bot) return; const x = this.pillX(st, i);
      if (!st.choose && st.top < 64) out.push({ s: i, k: 'jump', x, y: 116, w: 66, h: 60, label: '⚡', col: '#ffffff', fs: 30 });
      if (u) out.push({ s: i, k: 'uno', x: x + 74, y: 116, w: 146, h: 60, label: u.s === i ? 'UNO !' : 'CONTRE !', col: u.s === i ? '#ffd84a' : '#ff5a5a', tc: u.s === i ? '#2a1d00' : '#fff', fs: 26 }); });
    if (vs >= 0 && !st.players[vs].bot && u) out.push({ s: vs, k: 'uno', x: 1180, y: 240, w: 340, h: 120, label: u.s === vs ? 'UNO !' : 'CONTRE-UNO !', col: u.s === vs ? '#ffd84a' : '#ff5a5a', tc: u.s === vs ? '#2a1d00' : '#fff', fs: u.s === vs ? 52 : 40 });
    return out;
  },
  viewSeat(st) { if (E.mode !== 'local') return E.mySeat; const hum = st.players.filter((p) => !p.bot); if (hum.length === 1) return hum[0].seat; return !st.players[st.turn].bot && st.rv ? st.turn : -1; },
  update(st, dt, pr, held, taps) {
    if (!st.hands) return;
    st.mt = Math.max(0, st.mt - dt);
    if (st.phase !== 'play') return;
    if (st.uno && st.hands[st.uno.s].length !== 1) st.uno = null;
    if (st.uno) { st.uno.t += dt; for (const q of st.players) if (q.bot && q._ut > 0) { q._ut -= dt; if (q._ut <= 0 && st.uno) { this.unoBtn(st, q.seat); break; } } }
    for (const q of st.players) { /* robots : coup de Pareil */
      if (!q.bot || q.seat === st.turn || st.choose) continue;
      if (q._jn !== st.topN) { q._jn = st.topN; q._jt = this.same(st, q.seat) >= 0 && Math.random() < [0, 0.4, 0.7, 0.9][q.bot] ? rnd(...[[0, 0], [2.2, 4], [1.3, 2.6], [0.7, 1.6]][q.bot]) : 0; }
      if (q._jt > 0) { q._jt -= dt; if (q._jt <= 0 && this.same(st, q.seat) >= 0) { this.jump(st, q.seat); return; } }
    }
    const B = this.btns(st);
    for (const t of taps) {
      const b = B.find((b) => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h && (t.seat < 0 || t.seat === b.s));
      if (b) { t.used = 1; if (b.k === 'jump') this.jump(st, b.s); else this.unoBtn(st, b.s); return; }
      let hs = -1; if (t.seat >= 0) hs = t.seat; else if (humansLocal(st) === 1) hs = st.players.find((p) => !p.bot).seat;
      if (hs >= 0 && hs !== st.turn && !st.choose) { const R = cHandRects(st.hands[hs].length, 12), i = hitRect(R, t); if (i >= 0) { t.used = 1; if (st.hands[hs][i] === st.top && st.top < 64) this.jump(st, hs); else fx('bad'); return; } }
    }
    const cur = st.players[st.turn], s = st.turn;
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const h = st.hands[s], opts = h.map((k, i) => i).filter((i) => this.ok(st, h[i]));
      if (!opts.length) { this.give(st, s, 1); st.msg = cur.name + ' pioche'; st.mt = 1.1; fx('tap'); this.next(st); return; }
      const nxt = st.hands[this.nx(st, s)].length, sc = (i) => { const k = h[i], v = unoVal(k); return (k >= 64 ? (cur.bot >= 2 ? -5 : 0) : 0) + (v >= 10 && v < 64 && nxt <= 2 ? 8 : 0) + (k === 65 && nxt <= 2 ? 10 : 0) + rnd(0, cur.bot === 1 ? 10 : 2); };
      this.play(st, opts.sort((a, b) => sc(b) - sc(a))[0]); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.used || (t.seat >= 0 && t.seat !== cur.seat)) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      if (st.choose) { for (let q = 0; q < 4; q++) { const x = 480 + q * 170; if (t.x > x && t.x < x + 150 && t.y > 400 && t.y < 550) { this.pickCol(st, q); return; } } continue; }
      const R = cHandRects(st.hands[s].length, 12), i = hitRect(R, t);
      if (i >= 0) { if (this.ok(st, st.hands[s][i])) this.play(st, i); else fx('bad'); return; }
      if (t.x > 860 && t.x < 1020 && t.y > 230 && t.y < 460) { this.give(st, s, 1); st.msg = cur.name + ' pioche'; st.mt = 1.1; fx('tap'); this.next(st); return; }
    }
  },
  draw(c, st) {
    cTable(c, '#7a1f2a');
    if (!st.hands) return;
    const n = st.players.length;
    st.players.forEach((p, i) => {
      const x = 800 - (n * 260) / 2 + i * 260 + 20, y = 16, act = i === st.turn;
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, y, 220, 92, 24); c.fill();
      emoji(c, p.bot ? '🤖' : p.emo, x + 40, y + 46, 46, 0);
      c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(p.name.slice(0, 8), x + 72, y + 30);
      c.font = `800 24px ${FONT}`; c.fillText('🂠 ' + st.hands[i].length, x + 72, y + 64);
    });
    for (const b of this.btns(st)) { const k = b.k === 'uno' ? 1 + 0.05 * Math.sin((st.time || 0) * 12) : 1; c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(k, k); c.translate(-b.x - b.w / 2, -b.y - b.h / 2); cBtn(c, b); c.restore(); }
    unoCard(c, 610, 230, 160, 230, st.top); unoBack(c, 860, 230, 160, 230);
    c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Pioche', 940, 490);
    c.fillStyle = UNO_COL[st.col]; c.beginPath(); c.arc(500, 345, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.font = `900 50px ${FONT}`; c.fillStyle = '#fff'; c.fillText(st.dir > 0 ? '↻' : '↺', 1150, 345);
    const vs = this.viewSeat(st), cur = st.players[st.turn];
    if (st.choose && !cur.bot && vs === st.turn) {
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 300, 1600, 290);
      for (let q = 0; q < 4; q++) { const x = 480 + q * 170; c.fillStyle = UNO_COL[q]; rr(c, x, 400, 150, 150, 26); c.fill(); }
      c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Choisis la couleur', 800, 350);
    }
    if (vs >= 0) {
      const h = st.hands[vs], R = cHandRects(h.length, 12), my = vs === st.turn && st.phase === 'play';
      R.forEach(([x, y, w, hh], i) => unoCard(c, x, y, w, hh, h[i], (my && !st.choose && this.ok(st, h[i])) || (!my && st.phase === 'play' && !st.choose && h[i] === st.top && st.top < 64)));
    } else if (st.phase === 'play' && !cur.bot) {
      say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, 120, 40, SEATS[cur.seat].c, { single: true });
      say(c, 'puis touche l’écran pour voir ton jeu', 175, 30, '#fff', { single: true, noStroke: true });
      for (let i = 0; i < Math.min(8, st.hands[st.turn].length); i++) unoBack(c, 480 + i * 80, 720, 128, 178);
    }
    if (st.mt > 0 && st.msg) say(c, st.msg, 40, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

/* ---------- DOBBLE ---------- */
const DB_SYM = ['🍎', '🐶', '🚗', '⭐', '🌙', '🔑', '🎈', '🍀', '🐱', '🎸', '⚽', '🍕', '🌵', '🐟', '🚀', '🎁', '🍌', '🦋', '🔥', '❄️', '🍓', '🐢', '🎩', '☂️', '🌻', '🦄', '🍦', '🐸', '⚓', '🎲', '💎', '🐝', '🍄', '🏠', '🚲', '🕶️', '🧀', '🐧', '🎯', '🔔', '🦊', '🌈', '🍩', '🐞', '⏰', '🧸', '🎵', '🍋', '🐘', '✏️', '🦀', '🍉', '🛸', '🪁', '🦁', '🥕', '👻'];
const DB_CARDS = (() => {
  const n = 7, cards = [];
  for (let i = 0; i <= n; i++) { const c0 = [0]; for (let j = 0; j < n; j++) c0.push(i * n + j + 1); cards.push(c0); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c0 = [i + 1]; for (let k = 0; k < n; k++) c0.push(n + 1 + n * k + ((i * k + j) % n)); cards.push(c0); }
  return cards; // 57 cartes de 8 symboles, chaque paire en a exactement un en commun
})();
function dbLayout(card) { // positions déterministes des 8 symboles
  const out = [], seed = (k) => seeded(card * 13 + k);
  out.push([0, 0, 0.36 + seed(0) * 0.12, seed(1) * TAU]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + seed(2) * 0.9; out.push([Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.24 + seed(i + 3) * 0.12, seed(i + 9) * TAU]); }
  return out;
}
function dbDraw(c, card, x, y, R, rot, hit) {
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.fillStyle = '#fffdf7'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 16; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.shadowBlur = 0;
  const syms = DB_CARDS[card], L = dbLayout(card), order = shuffleSeeded(card);
  L.forEach(([sx, sy, sz, a], i) => { const sym = syms[order[i]]; c.save(); c.translate(sx * R, sy * R); c.rotate(a); emoji(c, DB_SYM[sym], 0, 0, sz * R, 0); if (hit === sym) { c.strokeStyle = '#3fe07f'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, sz * R * 0.7, 0, TAU); c.stroke(); } c.restore(); });
  c.restore();
}
function shuffleSeeded(card) { const a = [0, 1, 2, 3, 4, 5, 6, 7]; for (let i = 7; i > 0; i--) { const j = Math.floor(seeded(card * 7 + i) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function dbHit(card, cx, cy, R, rot, x, y) { // symbole touché sur une carte
  const dx = x - cx, dy = y - cy, cs = Math.cos(-rot), sn = Math.sin(-rot), lx = dx * cs - dy * sn, ly = dx * sn + dy * cs;
  if (Math.hypot(lx, ly) > R) return -2;
  const syms = DB_CARDS[card], L = dbLayout(card), order = shuffleSeeded(card); let best = -1, bd = 1e9;
  L.forEach(([sx, sy, sz], i) => { const d = Math.hypot(lx - sx * R, ly - sy * R); if (d < sz * R * 0.75 && d < bd) { bd = d; best = syms[order[i]]; } });
  return best;
}
const dbCommon = (a, b) => DB_CARDS[a].find((s) => DB_CARDS[b].includes(s));
defGame({
  id: 'dobble', name: 'Dobble', icon: '🔍', cat: 'cartes', min: 1, max: 4, target: 2, input: 'tap', noCorners: true,
  init(st) { st.H = stretchH(40, 1.9); },
  grad: ['#ff9f43', '#ee5253'],
  tag: 'Trouve le symbole commun',
  how: 'Ta carte et la carte du milieu ont TOUJOURS exactement un symbole en commun. Trouve-le et touche-le sur TA carte ! Le plus rapide marque un point et reçoit une nouvelle carte. Une erreur te bloque une seconde. Le premier à 5 points gagne la manche.',
  round(st) {
    st.deck = shuffle([...Array(57).keys()]); st.mid = st.deck.pop(); st.need = 5; st.fl = null;
    st.players.forEach((p) => { p.card = st.deck.pop(); p.pts = 0; p.frz = 0; p.ok = 0; this.botT(p); });
  },
  botT(p) { if (p.bot) p._t = rnd(...[[0, 0], [4.5, 8], [3, 5.5], [1.8, 3.4]][p.bot]); },
  cardPos(st, s) { const H = st.H || 1000, [x, y] = anchorH(st, s, H > 1300 ? 0.3 : 0.34); return [x, y, H > 1300 ? 185 : 150]; },
  score(st, p) {
    p.pts++; p.ok = 0.6; fx('good'); st.fl = { s: p.seat, sym: dbCommon(p.card, st.mid), t: 0.6 };
    const old = p.card; st.mid = old; p.card = st.deck.length ? st.deck.pop() : ri(0, 56);
    if (p.pts >= st.need) { win(st, [p.seat], pname(st, p.seat) + ' a l’œil le plus rapide !', 2.4); return; }
    for (const q of st.players) this.botT(q);
  },
  update(st, dt, pr, held, taps) {
    if (st.mid === undefined || st.phase !== 'play') return;
    if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
    for (const p of st.players) { p.frz = Math.max(0, p.frz - dt); p.ok = Math.max(0, p.ok - dt); if (p.bot) { p._t -= dt; if (p._t <= 0) { this.score(st, p); return; } } }
    for (const t of taps) {
      // en local, la carte touchée désigne le joueur
      for (const p of st.players) {
        if (p.bot || (t.seat >= 0 && t.seat !== p.seat) || p.frz > 0) continue;
        const [x, y, R] = this.cardPos(st, p.seat), rot = viewRot(p.seat), sym = dbHit(p.card, x, y, R, rot, t.x, t.y);
        if (sym === -2) continue;
        if (sym === dbCommon(p.card, st.mid)) { this.score(st, p); return; }
        if (sym >= 0) { p.frz = 1; fx('bad'); }
      }
    }
  },
  draw(c, st) {
    bgGrad(c, '#ffd18a', '#f08a4b');
    if (st.mid === undefined) return;
    dbDraw(c, st.mid, 500, (st.H || 1000) / 2, (st.H || 1000) > 1300 ? 230 : 200, -E.V.rot + (st.time || 0) * 0.05, st.fl ? st.fl.sym : -1);
    for (const p of st.players) {
      const [x, y, R] = this.cardPos(st, p.seat), rot = viewRot(p.seat);
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, R + 12, 0, TAU); c.fill();
      dbDraw(c, p.card, x, y, R, rot, st.fl && st.fl.s === p.seat ? -1 : -1);
      if (p.frz > 0) { c.fillStyle = 'rgba(40,0,0,.45)'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); emoji(c, '❌', x, y, 90, rot); }
      if (p.ok > 0) emoji(c, '✅', x, y, 90 * (1 + (0.6 - p.ok)), rot);
      const [tx, ty] = anchorH(st, p.seat, 0.03); c.save(); c.translate(tx, ty); c.rotate(rot); c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.5)'; c.fillStyle = '#fff'; const txt = (p.bot ? '🤖' : p.emo) + ' ' + (p.pts || 0) + ' / ' + st.need; c.strokeText(txt, 0, 0); c.fillText(txt, 0, 0); c.restore();
    }
  },
});

/* ---------- QUIZ DE MATHS (vrai ou faux) ---------- */
function mqMake(lv) {
  const op = pick(lv === 0 ? ['+', '-'] : lv === 1 ? ['+', '-', '×'] : ['+', '-', '×', '×', '÷']);
  let a, b, r;
  if (op === '+') { a = ri(2, lv ? 60 : 20); b = ri(2, lv ? 40 : 15); r = a + b; }
  else if (op === '-') { a = ri(5, lv ? 80 : 25); b = ri(1, a); r = a - b; }
  else if (op === '×') { a = ri(2, lv > 1 ? 13 : 10); b = ri(2, 10); r = a * b; }
  else { b = ri(2, 10); r = ri(2, 11); a = b * r; }
  const truth = Math.random() < 0.5;
  let shown = r;
  if (!truth) { const d = pick([1, 2, 10, -1, -2, -10, b, -b]); shown = r + (d || 1); if (shown === r || shown < 0) shown = r + 1; }
  return { txt: a + ' ' + op + ' ' + b + ' = ' + shown, truth: shown === r };
}
defGame({
  id: 'quizmaths', name: 'Quiz de maths', icon: '🧮', cat: 'reflexes', min: 1, max: 4, target: 2,
  init(st) { st.H = stretchH(); },
  grad: ['#4fc3f7', '#1565c0'],
  tag: 'Vrai ou faux ? Calcule vite',
  how: 'Un calcul s’affiche avec un résultat. Appuie sur ton bouton seulement si c’est VRAI ! Le plus rapide à répondre juste gagne 2 points, les autres bonnes réponses 1 point. Appuyer sur un calcul FAUX coûte 1 point. 10 calculs par manche.',
  round(st) { st.k = 0; st.players.forEach((p) => (p.pts = 0)); this.ask(st); },
  ask(st) { st.q = mqMake(Math.min(2, st.round)); st.qt = 0; st.got = []; st.res = null; st.T = 3.6; for (const p of st.players) if (p.bot) { const right = Math.random() < [0, 0.65, 0.82, 0.95][p.bot]; p._go = (st.q.truth === right) ? rnd(...[[0, 0], [1.6, 3.2], [1.1, 2.3], [0.7, 1.6]][p.bot]) : 99; } },
  update(st, dt, pr) {
    if (!st.q) return;
    st.qt += dt;
    if (st.res) { if (st.qt > st.T + 1.4) { st.k++; if (st.k >= 10) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points' : 'Égalité !', 2.4); return; } this.ask(st); } return; }
    for (const p of st.players) if (p.bot && st.qt >= p._go && !st.got.includes(p.seat)) pr.push(p.seat);
    for (const s of pr) {
      if (st.got.includes(s)) continue; st.got.push(s); const p = st.players[s];
      if (st.q.truth) { const first = st.got.filter((x) => x !== s).length === 0; p.pts += first ? 2 : 1; p.fb = first ? '+2' : '+1'; fx('good'); }
      else { p.pts -= 1; p.fb = '−1'; fx('bad'); }
    }
    if (st.qt >= st.T) { st.res = st.q.truth ? 'VRAI' : 'FAUX'; fx(st.q.truth ? 'pop' : 'tick'); }
  },
  draw(c, st) {
    bgGrad(c, '#3b8fd8', '#123a78');
    if (!st.q) return;
    const k = clamp(1 - st.qt / st.T, 0, 1);
    const cy = (st.H || 1000) / 2; c.fillStyle = 'rgba(255,255,255,.06)'; c.font = `900 90px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; ['+', '−', '×', '÷', '=', '7', '3', '9'].forEach((t, i) => c.fillText(t, (i * 233 + 80) % 1000, (i * 311 + 60) % (st.H || 1000)));
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(508, cy + 12, 250, 0, TAU); c.fill(); { const g = c.createRadialGradient(440, cy - 70, 20, 500, cy, 250); g.addColorStop(0, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = g; c.beginPath(); c.arc(500, cy, 250, 0, TAU); c.fill(); }
    c.strokeStyle = k > 0.3 ? '#7CFFB2' : '#ff6b6b'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.arc(500, cy, 250, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke();
    say(c, st.q.txt, 0, 74, '#fff', { box: 'rgba(0,0,0,.25)' });
    if (st.res) say(c, st.res, 110, 64, st.res === 'VRAI' ? '#7CFFB2' : '#ff8a8a');
    else say(c, 'Vrai ? Appuie !', 110, 34, '#cfe9ff', { noStroke: true });
    say(c, 'Calcul ' + Math.min(10, st.k + 1) + '/10', -170, 30, '#fff', { noStroke: true });
    for (const p of st.players) { seatText(c, p, 0.3, (p.pts || 0) + ' pts', 40, '#fff'); if (st.got.includes(p.seat)) seatText(c, p, 0.37, st.res ? (p.fb || '') : '✋', 40, p.fb === '−1' ? '#ff8a8a' : '#ffd84a'); }
  },
});
