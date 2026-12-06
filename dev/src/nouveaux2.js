'use strict';
/* ===== Yams, Président, 6 qui prend, Perudo, Dominos, Uno Flip ===== */

/* ---------- YAMS ---------- */
const YM_CAT = [['1', 'As'], ['2', 'Deux'], ['3', 'Trois'], ['4', 'Quatre'], ['5', 'Cinq'], ['6', 'Six'], ['br', 'Brelan'], ['ca', 'Carré'], ['fu', 'Full'], ['ps', 'Petite suite'], ['gs', 'Grande suite'], ['ya', 'Yams'], ['ch', 'Chance']];
function ymScore(k, d) {
  const c = [0, 0, 0, 0, 0, 0, 0]; for (const v of d) c[v]++; const sum = d.reduce((a, b) => a + b, 0), mx = Math.max(...c);
  if (/^[1-6]$/.test(k)) return c[+k] * +k;
  if (k === 'br') return mx >= 3 ? sum : 0; if (k === 'ca') return mx >= 4 ? sum : 0; if (k === 'fu') return c.includes(3) && c.includes(2) || mx === 5 ? 25 : 0;
  const has = (a) => a.every((v) => c[v]); if (k === 'ps') return has([1, 2, 3, 4]) || has([2, 3, 4, 5]) || has([3, 4, 5, 6]) ? 30 : 0; if (k === 'gs') return has([1, 2, 3, 4, 5]) || has([2, 3, 4, 5, 6]) ? 40 : 0;
  if (k === 'ya') return mx === 5 ? 50 : 0; return sum;
}
function ymUp(sc) { return ['1', '2', '3', '4', '5', '6'].reduce((a, k) => a + (sc[k] || 0), 0); }
function ymTot(sc) { const up = ymUp(sc); return up + (up >= 63 ? 35 : 0) + YM_CAT.slice(6).reduce((a, [k]) => a + (sc[k] || 0), 0); }
defGame({
  id: 'yams', name: 'Yams', icon: '🎰', cat: 'plateau', min: 1, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#1e88e5', '#0b2e5a'],
  tag: '5 dés, 3 lancers, 13 cases',
  how: 'À ton tour, lance les 5 dés jusqu’à 3 fois : entre deux lancers, touche les dés que tu veux garder. Puis inscris ton résultat dans une case libre de ta colonne (la feuille montre en gris ce que chaque case rapporterait). As à Six : total des dés de cette valeur (bonus de 35 si tu atteins 63). Brelan / Carré : total des 5 dés. Full 25, Petite suite (4 qui se suivent) 30, Grande suite 40, Yams (5 identiques) 50, Chance : total. Après 13 tours, le plus gros total gagne.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.order = plOrder(st); st.players.forEach((p) => { p.sc = {}; p.score = 0; }); st.turn = st.order[0]; this.newTurn(st); },
  newTurn(st) { st.dice = [1, 2, 3, 4, 5].map(() => ({ v: ri(1, 6), hold: 0 })); st.left = 3; st.stage = 'roll0'; st._bt = rnd(0.6, 1); st.rt = 0; },
  roll(st) { for (const d of st.dice) if (!d.hold) d.v = ri(1, 6); st.left--; st.rt = 0.6; fx('roll'); st.stage = 'roll'; },
  vals(st) { return st.dice.map((d) => d.v); },
  write(st, k) {
    const p = st.players[st.turn]; p.sc[k] = ymScore(k, this.vals(st)); p.score = ymTot(p.sc); fx(p.sc[k] ? 'good' : 'tap');
    st.msg = pname(st, p.seat) + ' : ' + YM_CAT.find((c) => c[0] === k)[1] + ' +' + p.sc[k];
    if (st.players.every((q) => Object.keys(q.sc).length === 13)) { const best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat); st.over = true; win(st, ws, st.players.length === 1 ? best + ' points !' : pname(st, ws[0]) + ' gagne avec ' + best + ' !', 4, false); return; }
    st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; this.newTurn(st);
  },
  botHold(st, p) {
    const d = this.vals(st), c = [0, 0, 0, 0, 0, 0, 0]; for (const v of d) c[v]++; const free = (k) => p.sc[k] === undefined;
    const seq = [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [3, 4, 5, 6], [2, 3, 4, 5], [1, 2, 3, 4]].find((s) => s.filter((v) => c[v]).length >= s.length - 1 && (free('gs') || free('ps')));
    let face = 6; for (let f = 6; f >= 1; f--) if (c[f] > c[face]) face = f;
    st.dice.forEach((x) => (x.hold = 0));
    if (seq && c[face] < 3) { const used = {}; st.dice.forEach((x) => { if (seq.includes(x.v) && !used[x.v]) { x.hold = 1; used[x.v] = 1; } }); return; }
    if (c[face] >= 2 || p.bot === 1) st.dice.forEach((x) => { if (x.v === face) x.hold = 1; });
    else st.dice.forEach((x) => { if (x.v >= 5) x.hold = 1; });
  },
  botPick(st, p) {
    const d = this.vals(st); let best = null, bv = -1e9;
    for (const [k] of YM_CAT) {
      if (p.sc[k] !== undefined) continue; const s = ymScore(k, d);
      let v = s; if (/^[1-6]$/.test(k)) v = s - +k * 3 + (s >= +k * 3 ? 6 : 0); else if (k === 'ch') v = s - 22; else if (k === 'ya' && !s) v = -12; else if (!s) v = -8 - (k === 'gs' ? 6 : k === 'fu' ? 3 : 0); else if (k === 'br' || k === 'ca') v = s - 15;
      v += rnd(-3, 3) * (4 - p.bot);
      if (v > bv) { bv = v; best = k; }
    }
    return best;
  },
  geo(st) { const H = st.H || 1000, n = st.players.length, top = 120, sheetY = 520, rowH = Math.min(64, (H - sheetY - 40) / 16); return { top, sheetY, rowH, colW: Math.min(200, 640 / n), x0: 340 }; },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.stage === 'roll') { st.rt -= dt; if (st.rt <= 0) st.stage = 'pick'; return; }
    const p = st.players[st.turn], G = this.geo(st);
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return; st._bt = rnd(0.7, 1.1);
      if (st.stage === 'roll0') { this.roll(st); return; }
      const k = this.botPick(st, p), s = ymScore(k, this.vals(st));
      if (st.left > 0 && (s < (k === 'ya' ? 50 : k === 'gs' ? 40 : k === 'fu' ? 25 : 30) || /^[1-6]$/.test(k) && s < +k * 4)) { this.botHold(st, p); this.roll(st); return; }
      this.write(st, k); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (st.stage === 'pick') st.dice.forEach((d, i) => { if (Math.abs(t.x - (120 + i * 190)) < 85 && Math.abs(t.y - (G.top + 110)) < 85) { d.hold = d.hold ? 0 : 1; fx('tap'); } });
      if (st.left > 0 && t.x > 260 && t.x < 740 && t.y > G.top + 230 && t.y < G.top + 330) { this.roll(st); return; }
      if (st.stage === 'pick') { const col = st.order.indexOf(st.turn), cx = G.x0 + col * G.colW; YM_CAT.forEach(([k], r) => { const y = G.sheetY + (r + (r >= 6 ? 1 : 0)) * G.rowH; if (p.sc[k] === undefined && t.x > cx && t.x < cx + G.colW && t.y > y && t.y < y + G.rowH) this.write(st, k); }); if (st.stage !== 'pick') return; }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; bgGrad(c, '#15457f', '#061a33'); if (!st.order) return;
    const G = this.geo(st), p = st.players[st.turn], my = !p.bot && st.phase === 'play';
    c.fillStyle = '#fff'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' · lancers restants : ' + st.left, 500, 70);
    st.dice.forEach((d, i) => { const rolling = st.stage === 'roll' && !d.hold; drawDie5(c, 120 + i * 190, G.top + 110 + (d.hold ? 18 : 0), 150, rolling ? ri(1, 6) : d.v, { lock: d.hold, sel: d.hold, a: rolling ? rnd(-0.4, 0.4) : 0 }); });
    if (st.stage === 'roll0' || (st.left > 0 && st.stage === 'pick')) cBtn(c, { x: 260, y: G.top + 230, w: 480, h: 100, label: st.stage === 'roll0' ? '🎲 Lancer' : '🎲 Relancer (' + st.left + ')', on: my, fs: 38 });
    // feuille de score
    c.font = `800 ${G.rowH * 0.42}px ${FONT}`;
    st.order.forEach((s, i) => { const q = st.players[s], x = G.x0 + i * G.colW; c.fillStyle = s === st.turn ? SEATS[s].c : 'rgba(0,0,0,.3)'; rr(c, x + 4, G.sheetY - 70, G.colW - 8, 62, 16); c.fill(); emoji(c, q.bot ? '🤖' : q.emo, x + G.colW / 2, G.sheetY - 40, 40, 0); });
    const rows = YM_CAT.slice(0, 6).concat([['bonus', 'Bonus (63)']]).concat(YM_CAT.slice(6)).concat([['tot', 'TOTAL']]);
    rows.forEach(([k, lab], r) => {
      const y = G.sheetY + r * G.rowH; c.fillStyle = r % 2 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.12)'; c.fillRect(20, y, G.x0 - 20 + st.order.length * G.colW, G.rowH);
      c.fillStyle = k === 'tot' ? '#ffe08a' : '#fff'; c.textAlign = 'left'; c.fillText(lab, 36, y + G.rowH / 2);
      st.order.forEach((s, i) => {
        const q = st.players[s], x = G.x0 + i * G.colW + G.colW / 2; c.textAlign = 'center'; let txt = '', col = '#fff';
        if (k === 'bonus') { const u = ymUp(q.sc); txt = u >= 63 ? '35' : u + '/63'; col = u >= 63 ? '#7CFFB2' : 'rgba(255,255,255,.5)'; }
        else if (k === 'tot') txt = ymTot(q.sc);
        else if (q.sc[k] !== undefined) txt = q.sc[k];
        else if (s === st.turn && st.stage === 'pick') { txt = ymScore(k, this.vals(st)); col = my ? 'rgba(124,255,178,.75)' : 'rgba(255,255,255,.35)'; }
        c.fillStyle = col; c.fillText(txt, x, y + G.rowH / 2);
      });
    });
    if (my && st.stage === 'pick') { c.fillStyle = '#cfe'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.fillText('Touche des dés pour les garder, puis une case pour noter', 500, G.sheetY - 100); }
  },
});

/* ---------- PRÉSIDENT ---------- */
const PR_LAB = { 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'V', 12: 'D', 13: 'R', 14: 'A', 15: '2' }, PR_TIT = ['👑 Président', '🎩 Vice-président', '😐 Vice-trou', '🕳️ Trou'];
defGame({
  id: 'president', name: 'Président', icon: '🎩', cat: 'cartes', min: 3, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#c9a227', '#3a2a05'],
  tag: 'Deviens Président, évite d’être Trou',
  how: 'Débarrasse-toi de tes cartes le plus vite possible. Le premier joueur pose une carte, une paire, un brelan ou un carré ; les suivants doivent poser le même nombre de cartes, de valeur plus forte, ou passer. Ordre : 3 (le plus faible) … Roi, As, 2 (le plus fort). Un 2 ferme le pli. Quand tout le monde passe, le dernier à avoir joué recommence. Le premier qui n’a plus de cartes est Président (+2 points), le second Vice-président (+1). À la manche suivante, le Trou donne ses 2 meilleures cartes au Président, qui lui rend ses 2 plus mauvaises. Le premier à 10 points gagne.',
  init(st) { st.rank = null; },
  round(st) {
    const o = cOrder(st), deck = []; for (let s = 0; s < 4; s++) for (let r = 3; r <= 15; r++) deck.push({ s, r }); shuffle(deck);
    st.hands = [[], [], [], []]; deck.forEach((cd, i) => st.hands[o[i % o.length]].push(cd)); this.sortAll(st);
    st.done = []; st.msg = '';
    if (st.rank) { const P = st.rank[0], T = st.rank[st.rank.length - 1], hp = st.hands[P], ht = st.hands[T]; const best = ht.splice(ht.length - 2, 2), worst = hp.splice(0, 2); hp.push(...best); ht.push(...worst); this.sortAll(st); st.msg = 'Échange : ' + st.players[T].name + ' donne ses 2 meilleures cartes à ' + st.players[P].name; }
    st.turn = st.rank ? st.rank[st.rank.length - 1] : o.find((s) => st.hands[s].some((c) => c.r === 3 && c.s === 1)) ?? o[0];
    st.pile = null; st.lastBy = -1; st.passes = new Set(); st.sel = []; st.rv = false; st._bt = 1.4; st.played = null;
  },
  sortAll(st) { for (const h of st.hands) h.sort((a, b) => a.r - b.r || a.s - b.s); },
  groups(h) { const g = {}; h.forEach((c, i) => (g[c.r] = g[c.r] || []).push(i)); return g; },
  legal(st, s, idx) { // idx : indices choisis
    if (!idx.length) return false; const h = st.hands[s], r = h[idx[0]].r; if (!idx.every((i) => h[i].r === r)) return false;
    if (!st.pile) return idx.length <= 4; return idx.length === st.pile.n && r > st.pile.r;
  },
  play(st, s, idx) {
    const h = st.hands[s], cards = idx.map((i) => h[i]); idx.sort((a, b) => b - a).forEach((i) => h.splice(i, 1));
    st.pile = { r: cards[0].r, n: cards.length, cards, by: s }; st.lastBy = s; st.passes = new Set(); st.sel = []; fx('flip');
    st.players[s].last = cards.length === 1 ? '' : ['', '', 'Paire', 'Brelan', 'Carré'][cards.length];
    if (!h.length) { st.done.push(s); st.msg = pname(st, s) + ' : ' + PR_TIT[Math.min(st.done.length - 1, 1)].slice(2) + ' !'; fx('good'); if (this.checkEnd(st)) return; }
    if (cards[0].r === 15) { st.tt = 1; st.lead = h.length ? s : this.nxt(st, s); return; } // un 2 ferme le pli
    st.turn = this.nxt(st, s); st.rv = false; st._bt = rnd(0.8, 1.2);
  },
  nxt(st, s) { const o = cOrder(st); for (let i = 1; i <= o.length; i++) { const q = o[(o.indexOf(s) + i) % o.length]; if (st.hands[q].length) return q; } return s; },
  pass(st, s) {
    st.passes.add(s); st.players[s].last = 'passe'; fx('tap');
    const act = cOrder(st).filter((q) => st.hands[q].length && q !== st.lastBy);
    if (act.every((q) => st.passes.has(q))) { st.tt = 0.9; st.lead = st.hands[st.lastBy].length ? st.lastBy : this.nxt(st, st.lastBy); return; }
    st.turn = this.nxt(st, s); st.rv = false; st._bt = rnd(0.7, 1.1);
  },
  checkEnd(st) {
    const o = cOrder(st), left = o.filter((s) => st.hands[s].length);
    if (left.length > 1) return false;
    st.rank = st.done.concat(left); const pts = st.rank.length === 3 ? [2, 0, -1] : [2, 1, 0, -1];
    st.rank.forEach((s, i) => { st.players[s].score = Math.max(0, (st.players[s].score || 0) + pts[i]); st.players[s].title = PR_TIT[st.rank.length === 3 && i === 2 ? 3 : i]; });
    const best = Math.max(...st.players.map((p) => p.score));
    if (best >= 10) { const ws = st.players.filter((p) => p.score === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne la partie !', 4, false); return true; }
    win(st, [st.rank[0]], pname(st, st.rank[0]) + ' est Président !', 3.2, false); return true;
  },
  bot(st, s) {
    const h = st.hands[s], g = this.groups(h), lv = st.players[s].bot, opts = [];
    for (const r in g) { const idx = g[r]; if (!st.pile) opts.push(idx); else if (idx.length >= st.pile.n && +r > st.pile.r) opts.push(idx.slice(0, st.pile.n)); }
    if (!opts.length) return null;
    opts.sort((a, b) => h[a[0]].r - h[b[0]].r || b.length - a.length);
    const few = h.length <= 4, o = opts.filter((x) => h[x[0]].r < 15 || few || lv === 1); if (!o.length) return Math.random() < 0.5 ? opts[0] : null;
    if (st.pile && lv >= 2 && st.pile.r >= 13 && !few && Math.random() < 0.5) return null;
    return o[0];
  },
  btns(st) { return [{ x: 1120, y: 560, w: 200, h: 84, act: 'play', label: 'Jouer', col: '#7CFFB2', on: this.legal(st, st.turn, st.sel) }, { x: 1340, y: 560, w: 200, h: 84, act: 'pass', label: 'Passer', col: '#cfd6e0', on: !!st.pile }]; },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    if (st.tt > 0) { st.tt -= dt; if (st.tt <= 0) { st.pile = null; st.passes = new Set(); st.turn = st.lead; st.rv = false; st._bt = 1; for (const p of st.players) p.last = ''; } return; }
    const cur = st.players[st.turn];
    if (!st.hands[st.turn].length) { st.turn = this.nxt(st, st.turn); return; }
    if (cur.bot) { st._bt -= dt; if (st._bt > 0) return; const m = this.bot(st, st.turn); if (m) this.play(st, st.turn, m); else this.pass(st, st.turn); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
      const b = cBtnHit(this.btns(st), t); if (b) { if (b.act === 'play') this.play(st, st.turn, st.sel.slice()); else this.pass(st, st.turn); return; }
      const R = cHandRects(st.hands[st.turn].length, 13), i = hitRect(R, t); if (i < 0) continue;
      const h = st.hands[st.turn]; if (st.sel.includes(i)) st.sel = st.sel.filter((x) => x !== i); else { st.sel = st.sel.filter((x) => h[x].r === h[i].r); st.sel.push(i); if (st.pile && st.sel.length < st.pile.n) { const g = this.groups(h)[h[i].r]; st.sel = g.slice(0, st.pile.n); } } fx('tap'); return;
    }
  },
  draw(c, st) {
    cTable(c, '#6b5310'); if (!st.hands) return;
    cChips(c, st, { line: (s) => { const p = st.players[s]; return '🂠 ' + st.hands[s].length + ' · ' + (p.score || 0) + ' pts' + (p.last ? ' · ' + p.last : '') + (p.title && !st.hands[s].length ? '' : ''); } });
    if (st.msg) say(c, st.msg, -360, 26, '#ffe08a', { single: true, noStroke: true });
    if (st.pile) st.pile.cards.forEach((cd, i) => drawCardGen(c, 800 - st.pile.n * 70 + i * 140 - 0, 230, 128, 178, PR_LAB[cd.r], SUITS[cd.s], isRed(cd.s), { hi: 1 }));
    else { c.fillStyle = 'rgba(255,255,255,.6)'; c.font = `800 30px ${FONT}`; c.textAlign = 'center'; c.fillText('Pli libre', 800, 320); }
    st.done.forEach((s, i) => { c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'left'; c.fillText(PR_TIT[i] + ' : ' + st.players[s].name, 40, 160 + i * 34); });
    const vs = cViewSeat(st);
    if (vs >= 0 && st.hands[vs]) {
      const h = st.hands[vs], R = cHandRects(h.length, 13); R.forEach(([x, y, w, hh], i) => drawCardGen(c, x, st.sel.includes(i) && vs === st.turn ? y - 30 : y, w, hh, PR_LAB[h[i].r], SUITS[h[i].s], isRed(h[i].s), { sel: st.sel.includes(i) && vs === st.turn }));
      if (vs === st.turn && st.phase === 'play' && !st.tt) this.btns(st).forEach((b) => cBtn(c, b));
    } else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
    if (st.players[st.turn].bot && st.phase === 'play') say(c, '🤖 ' + st.players[st.turn].name + ' joue…', 40, 28, '#fff', { single: true });
  },
});

/* ---------- 6 QUI PREND ---------- */
const sqBull = (n) => (n === 55 ? 7 : n % 11 === 0 ? 5 : n % 10 === 0 ? 3 : n % 5 === 0 ? 2 : 1);
function sqCard(c, x, y, w, h, n, o) {
  o = o || {}; const b = sqBull(n), col = ['#fff', '#fff', '#a8e0ff', '#ffe08a', '#ffb3b3', '#ffb3b3', '#ffb3b3', '#d9a3ff'][b];
  c.save(); c.globalAlpha = o.dim ? 0.4 : 1; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 3, y + 5, w, h, 12); c.fill(); c.fillStyle = col; rr(c, x, y, w, h, 12); c.fill();
  if (o.sel) { c.strokeStyle = '#ff6b6b'; c.lineWidth = 7; c.stroke(); }
  c.fillStyle = '#5a2a8a'; c.font = `900 ${w * 0.4}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x + w / 2, y + h / 2 + 4);
  c.font = `${w * 0.15}px ${FONT}`; c.fillText('🐮'.repeat(b), x + w / 2, y + h * 0.15); c.restore();
}
defGame({
  id: 'sixqp', name: '6 qui prend', icon: '🐮', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#9b59b6', '#2c0f3d'],
  tag: 'Évite les têtes de bœuf',
  how: 'Tout le monde choisit une carte en secret, puis on les révèle. De la plus petite à la plus grande, chaque carte va au bout de la rangée qui se termine par le nombre le plus proche en dessous. Celui qui pose la 6ᵉ carte d’une rangée ramasse les 5 premières (et leurs têtes de bœuf 🐮) ! Si ta carte est plus petite que toutes les fins de rangées, tu choisis une rangée à ramasser. Quand quelqu’un atteint 66 têtes de bœuf, celui qui en a le moins gagne.',
  init(st) { st.players.forEach((p) => { p.bulls = 0; p.score = 0; }); },
  round(st) {
    const deck = shuffle([...Array(104)].map((_, i) => i + 1)), o = cOrder(st);
    st.hands = [[], [], [], []]; for (const s of o) st.hands[s] = deck.splice(0, 10).sort((a, b) => a - b);
    st.rows = [0, 1, 2, 3].map(() => [deck.pop()]); st.rows.sort((a, b) => a[0] - b[0]);
    st.pick = {}; st.stage = 'pick'; st.turn = o.find((s) => !st.players[s].bot) ?? o[0]; st.rv = false; st.rev = null; st.msg = ''; st._bt = 0.8; st.chooseRow = null;
  },
  bots(st) { for (const s of cOrder(st)) { const p = st.players[s]; if (!p.bot || st.pick[s] !== undefined) continue; const h = st.hands[s]; let best = h[0], bv = 1e9; for (const n of h) { const ends = st.rows.map((r) => r[r.length - 1]), below = ends.filter((e) => e < n); let v; if (!below.length) v = 4 + Math.min(...st.rows.map((r) => r.reduce((a, x) => a + sqBull(x), 0))); else { const ri0 = ends.indexOf(Math.max(...below)), len = st.rows[ri0].length; v = len >= 5 ? st.rows[ri0].reduce((a, x) => a + sqBull(x), 0) * 2 : (n - ends[ri0]) * 0.05 + len * 0.3; } v += rnd(0, [0, 3, 1, 0.2][p.bot]); if (v < bv) { bv = v; best = n; } } st.pick[s] = best; } },
  nextHuman(st) { const hs = cOrder(st).filter((s) => !st.players[s].bot && st.pick[s] === undefined); if (hs.length) { st.turn = hs[0]; st.rv = false; return; } this.reveal(st); },
  reveal(st) { st.rev = cOrder(st).map((s) => ({ s, n: st.pick[s] })).sort((a, b) => a.n - b.n); for (const { s, n } of st.rev) st.hands[s] = st.hands[s].filter((x) => x !== n); st.stage = 'place'; st.k = 0; st._bt = 1.2; fx('flip'); },
  take(st, s, ri0, n) { const got = st.rows[ri0].reduce((a, x) => a + sqBull(x), 0); st.players[s].bulls += got; st.players[s].score = st.players[s].bulls; st.rows[ri0] = [n]; st.msg = pname(st, s) + ' ramasse ' + got + ' 🐮'; fx('bad'); },
  placeOne(st) {
    const { s, n } = st.rev[st.k], ends = st.rows.map((r) => r[r.length - 1]), below = ends.map((e, i) => [e, i]).filter(([e]) => e < n);
    if (!below.length) {
      if (st.players[s].bot) { const sums = st.rows.map((r) => r.reduce((a, x) => a + sqBull(x), 0)); this.take(st, s, sums.indexOf(Math.min(...sums)), n); }
      else { st.chooseRow = { s, n }; st.turn = s; st.rv = true; return false; }
    } else { const ri0 = below.sort((a, b) => b[0] - a[0])[0][1]; if (st.rows[ri0].length >= 5) this.take(st, s, ri0, n); else { st.rows[ri0].push(n); fx('pop'); } }
    st.k++; st._bt = 0.9; return true;
  },
  rowRect(i) { return [120, 150 + i * 150, 1360, 140]; },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    if (st.stage === 'pick') {
      this.bots(st); const cur = st.players[st.turn];
      if (cur.bot || st.pick[st.turn] !== undefined) { this.nextHuman(st); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const R = cHandRects(st.hands[st.turn].length, 10), i = hitRect(R, t); if (i >= 0) { st.pick[st.turn] = st.hands[st.turn][i]; fx('tap'); this.nextHuman(st); return; } }
      return;
    }
    if (st.chooseRow) {
      for (const t of taps) { if (t.seat >= 0 && t.seat !== st.chooseRow.s) continue; for (let i = 0; i < 4; i++) { const [x, y, w, h] = this.rowRect(i); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { this.take(st, st.chooseRow.s, i, st.chooseRow.n); st.chooseRow = null; st.k++; st._bt = 0.8; return; } } }
      return;
    }
    st._bt -= dt; if (st._bt > 0) return;
    if (st.k < st.rev.length) { this.placeOne(st); return; }
    // fin du tour
    if (st.players.some((p) => p.bulls >= 66) || st.hands.every((h) => !h || !h.length)) {
      if (st.players.some((p) => p.bulls >= 66)) { const low = Math.min(...st.players.map((p) => p.bulls)), ws = st.players.filter((p) => p.bulls === low).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + low + ' 🐮', 4, false); return; }
      win(st, [], 'Fin de la manche : on redistribue', 2.6, false); return;
    }
    st.pick = {}; st.rev = null; st.stage = 'pick'; st.turn = cOrder(st).find((s) => !st.players[s].bot) ?? 0; st.rv = false;
  },
  draw(c, st) {
    cTable(c, '#4a2468'); if (!st.hands) return;
    cChips(c, st, { line: (s) => '🐮 ' + st.players[s].bulls + (st.stage === 'pick' ? (st.pick[s] !== undefined ? ' · ✓ choisi' : ' · choisit…') : st.rev ? ' · ' + (st.rev.find((r) => r.s === s) || {}).n : '') });
    st.rows.forEach((r, i) => { const [x, y, w, h] = this.rowRect(i); c.fillStyle = st.chooseRow ? 'rgba(255,107,107,.25)' : 'rgba(0,0,0,.2)'; rr(c, x - 10, y - 6, w, h, 18); c.fill(); r.forEach((n, j) => sqCard(c, x + j * 150, y, 120, 128, n)); c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([10, 8]); c.lineWidth = 3; rr(c, x + 5 * 150, y, 120, 128, 12); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'right'; c.fillText(r.reduce((a, x) => a + sqBull(x), 0) + ' 🐮', x + w - 20, y + h / 2); });
    if (st.rev) st.rev.forEach((r, i) => { if (i < st.k) return; const x = 1500, y = 150 + (i - st.k) * 100; sqCard(c, x - 40, y, 90, 92, r.n); emoji(c, st.players[r.s].bot ? '🤖' : st.players[r.s].emo, x - 70, y + 46, 34, 0); });
    if (st.msg) say(c, st.msg, 300, 28, '#ffe08a', { single: true, box: 'rgba(0,0,0,.5)' });
    if (st.chooseRow) { say(c, st.players[st.chooseRow.s].name + ' : ta carte ' + st.chooseRow.n + ' est trop petite, touche une rangée à ramasser', -380, 28, '#fff', { single: true, box: 'rgba(0,0,0,.6)' }); return; }
    if (st.stage === 'pick') { const vs = cViewSeat(st); if (vs >= 0 && st.hands[vs] && st.pick[vs] === undefined && vs === st.turn) { cHandRects(st.hands[vs].length, 10).forEach(([x, y, w, h], i) => sqCard(c, x, y + 30, w, h - 30, st.hands[vs][i])); say(c, 'Choisis ta carte en secret', 280, 30, '#fff', { single: true }); } else if (!st.players[st.turn].bot && st.phase === 'play') cPassScreen(c, st); }
  },
});

/* ---------- PERUDO ---------- */
defGame({
  id: 'perudo', name: 'Perudo', icon: '🏴‍☠️', cat: 'plateau', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#d35400', '#3d1400'],
  tag: 'Le bluff aux dés cachés',
  how: 'Chacun a 5 dés cachés sous son gobelet. À ton tour, annonce combien de dés d’une valeur il y a sur TOUTE la table (ex. « cinq 3 »), en tenant compte que les 1 (Pacos) sont des jokers. Le suivant doit surenchérir (plus de dés, ou une valeur plus haute) ou crier « Dudo ! » s’il pense que c’est faux. On soulève les gobelets : celui qui s’est trompé perd un dé. Annoncer des Pacos : il suffit de la moitié de la quantité. Le dernier à avoir des dés gagne.',
  init(st) { st.players.forEach((p) => { p.nd = 5; p.score = 5; }); st.start = cOrder(st)[0]; },
  round(st) {
    for (const p of st.players) p.d = p.nd > 0 ? [...Array(p.nd)].map(() => ri(1, 6)).sort() : [];
    st.bid = null; st.turn = st.players[st.start].nd > 0 ? st.start : this.nxt(st, st.start); st.sel = { q: 1, f: 2 }; st.rv = false; st._bt = 1.2; st.res = null; st.hist = [];
  },
  nxt(st, s) { const o = cOrder(st); for (let i = 1; i <= o.length; i++) { const q = o[(o.indexOf(s) + i) % o.length]; if (st.players[q].nd > 0) return q; } return s; },
  total(st) { return st.players.reduce((a, p) => a + p.nd, 0); },
  ok(st, q, f) {
    const b = st.bid; if (q < 1 || q > this.total(st)) return false; if (!b) return f !== 1 || true;
    if (f === 1 && b.f !== 1) return q >= Math.ceil(b.q / 2); if (f !== 1 && b.f === 1) return q >= b.q * 2 + 1;
    return q > b.q || (q === b.q && f > b.f);
  },
  minBid(st, f) { for (let q = 1; q <= this.total(st); q++) if (this.ok(st, q, f)) return q; return 99; },
  bidAct(st, s, q, f) { st.bid = { q, f, by: s }; st.hist.push(st.players[s].name + ' : ' + q + ' × ' + (f === 1 ? 'Paco' : f)); fx('tap'); st.turn = this.nxt(st, s); st.rv = false; st._bt = rnd(1, 1.5); st.sel = { q: this.minBid(st, st.sel.f > 1 ? st.sel.f : 2), f: st.sel.f }; },
  dudo(st, s) {
    const b = st.bid, cnt = st.players.reduce((a, p) => a + p.d.filter((v) => v === b.f || (b.f !== 1 && v === 1)).length, 0), loser = cnt >= b.q ? s : b.by;
    st.res = { s, cnt, loser, t: 4 }; st.players[loser].nd--; st.players[loser].score = st.players[loser].nd; st.start = st.players[loser].nd > 0 ? loser : this.nxt(st, loser); fx('boom');
    st.hist.push(st.players[s].name + ' : DUDO ! Il y en a ' + cnt + ' → ' + st.players[loser].name + ' perd un dé');
  },
  bot(st, s) {
    const p = st.players[s], b = st.bid, unk = this.total(st) - p.nd, mine = (f) => p.d.filter((v) => v === f || (f !== 1 && v === 1)).length, exp = (f) => mine(f) + unk * (f === 1 ? 1 / 6 : 1 / 3);
    if (b) { const e = exp(b.f), m = [0, 1.6, 1.1, 0.7][p.bot]; if (b.q > e + m + rnd(-0.3, 0.3)) return { dudo: 1 }; }
    let best = null, bv = -99; for (let f = 1; f <= 6; f++) { const q = this.minBid(st, f); if (q > this.total(st)) continue; const v = exp(f) - q + (f === 1 ? -0.3 : 0) + rnd(-0.4, 0.4); if (v > bv) { bv = v; best = { q, f }; } }
    if (!best || (b && bv < -1.8)) return b ? { dudo: 1 } : { q: 1, f: 2 };
    return best;
  },
  btns(st) {
    const sel = st.sel, bs = [{ x: 330, y: 600, w: 90, h: 90, label: '−', act: 'dec', col: '#cfd6e0', fs: 50 }, { x: 430, y: 600, w: 140, h: 90, label: String(sel.q), act: 'none', col: '#fffdf7', fs: 46 }, { x: 580, y: 600, w: 90, h: 90, label: '+', act: 'inc', col: '#cfd6e0', fs: 50 }];
    for (let f = 1; f <= 6; f++) bs.push({ x: 700 + (f - 1) * 100, y: 600, w: 90, h: 90, label: f === 1 ? 'P' : String(f), act: 'f' + f, col: sel.f === f ? '#ffd84a' : '#fffdf7', fs: 40 });
    bs.push({ x: 430, y: 710, w: 420, h: 90, label: 'Annoncer ' + sel.q + ' × ' + (sel.f === 1 ? 'Paco' : sel.f), act: 'bid', col: '#7CFFB2', on: this.ok(st, sel.q, sel.f), fs: 32 });
    if (st.bid) bs.push({ x: 880, y: 710, w: 300, h: 90, label: 'Dudo !', act: 'dudo', col: '#ff6b6b', tc: '#fff', fs: 36 });
    return bs;
  },
  update(st, dt, pr, held, taps) {
    if (!st.order && !st.players[0].d) return; if (st.phase !== 'play') return;
    if (st.res) { st.res.t -= dt; if (st.res.t <= 0) { const al = st.players.filter((p) => p.nd > 0); if (al.length <= 1) { st.over = true; win(st, al.map((p) => p.seat), pname(st, al[0].seat) + ' gagne le Perudo !', 4, false); return; } win(st, [], 'Nouvelle manche', 1.2, false); } return; }
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt > 0) return; const a = this.bot(st, st.turn); if (a.dudo) this.dudo(st, st.turn); else this.bidAct(st, st.turn, a.q, a.f); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
      const b = cBtnHit(this.btns(st), t); if (!b) continue; fx('tap');
      if (b.act === 'inc') st.sel.q = Math.min(this.total(st), st.sel.q + 1); else if (b.act === 'dec') st.sel.q = Math.max(1, st.sel.q - 1);
      else if (b.act[0] === 'f') { st.sel.f = +b.act[1]; st.sel.q = Math.max(st.sel.q, this.minBid(st, st.sel.f)); if (!this.ok(st, st.sel.q, st.sel.f)) st.sel.q = this.minBid(st, st.sel.f); }
      else if (b.act === 'bid') this.bidAct(st, st.turn, st.sel.q, st.sel.f); else if (b.act === 'dudo') this.dudo(st, st.turn);
      return;
    }
  },
  draw(c, st) {
    cTable(c, '#7a3a10'); if (!st.players[0].d) return;
    cChips(c, st, { line: (s) => '🎲 ' + st.players[s].nd + ' dé' + (st.players[s].nd > 1 ? 's' : '') + (st.bid && st.bid.by === s ? ' · ' + st.bid.q + '×' + (st.bid.f === 1 ? 'P' : st.bid.f) : '') });
    c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 380, 130, 840, 200, 26); c.fill(); c.fillStyle = '#fff'; c.font = `800 25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    st.hist.slice(-4).forEach((h, i) => c.fillText(h, 800, 165 + i * 40)); if (!st.hist.length) c.fillText('Nouvelle manche : ' + st.players[st.turn].name + ' annonce en premier', 800, 230);
    c.fillStyle = '#ffe08a'; c.font = `900 40px ${FONT}`; c.fillText(st.bid ? 'Enchère : ' + st.bid.q + ' × ' + (st.bid.f === 1 ? 'Paco' : st.bid.f) : 'Total en jeu : ' + this.total(st) + ' dés', 800, 380);
    if (st.res) { // tout le monde montre ses dés
      const o = cOrder(st); o.forEach((s, i) => { const p = st.players[s], y = 450 + i * 120; emoji(c, p.bot ? '🤖' : p.emo, 420, y, 44, 0); p.d.forEach((v, j) => drawDie5(c, 520 + j * 105, y, 90, v, { sel: v === st.bid.f || (st.bid.f !== 1 && v === 1) })); });
      return;
    }
    const vs = cViewSeat(st);
    if (vs >= 0 && st.players[vs].d.length) { const p = st.players[vs]; c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.fillText('Tes dés (cachés aux autres)', 800, 455); p.d.forEach((v, j) => drawDie5(c, 800 - (p.d.length - 1) * 60 + j * 120, 520, 100, v)); if (vs === st.turn && st.phase === 'play') this.btns(st).forEach((b) => cBtn(c, b)); }
    else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
    if (st.players[st.turn].bot && st.phase === 'play') say(c, '🤖 ' + st.players[st.turn].name + ' réfléchit…', 300, 28, '#fff', { single: true });
  },
});

/* ---------- DOMINOS ---------- */
function dmTile(c, x, y, s, a, b, o) { // tuile horizontale 2s × s
  o = o || {}; c.save(); c.globalAlpha = o.dim ? 0.45 : 1; c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 3, y + 5, 2 * s, s, s * 0.18); c.fill();
  c.fillStyle = o.back ? '#2b2b3a' : '#fbf7ea'; rr(c, x, y, 2 * s, s, s * 0.18); c.fill(); if (o.sel) { c.strokeStyle = '#ffcf3d'; c.lineWidth = 6; c.stroke(); }
  if (!o.back) {
    c.strokeStyle = '#999'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s, y + s * 0.15); c.lineTo(x + s, y + s * 0.85); c.stroke();
    const P = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    c.fillStyle = '#222'; [[a, x + s / 2], [b, x + 1.5 * s]].forEach(([v, cx]) => P[v].forEach(([i, j]) => { c.beginPath(); c.arc(cx + i * s * 0.25, y + s / 2 + j * s * 0.25, s * 0.08, 0, TAU); c.fill(); }));
  }
  c.restore();
}
defGame({
  id: 'dominos', name: 'Dominos', icon: '🁫', cat: 'plateau', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#3e2723', '#0d0806'],
  tag: 'Le double-six classique',
  how: 'Chacun reçoit des dominos (7 à deux, 5 à trois ou quatre). À ton tour, pose un domino dont un côté correspond à l’un des deux bouts de la chaîne. Touche ton domino ; s’il peut aller des deux côtés, touche ensuite le bout voulu. Pas de domino possible ? Pioche (ou passe si la pioche est vide). Le premier qui pose tous ses dominos marque les points restant dans la main des autres. Si plus personne ne peut jouer, celui qui a le moins de points gagne la manche. Le premier à 100 gagne.',
  init(st) { st.players.forEach((p) => (p.score = 0)); st.lead = cOrder(st)[0]; },
  round(st) {
    const all = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) all.push({ a, b }); shuffle(all);
    const o = cOrder(st), n = o.length === 2 ? 7 : 5; st.hands = [[], [], [], []]; for (const s of o) st.hands[s] = all.splice(0, n);
    st.pioche = all; st.chain = []; st.turn = st.lead; st.rv = false; st._bt = 1; st.sel = -1; st.passes = 0; st.msg = '';
  },
  ends(st) { return st.chain.length ? [st.chain[0].a, st.chain[st.chain.length - 1].b] : null; },
  fits(st, t) { const e = this.ends(st); if (!e) return ['L']; const o = []; if (t.a === e[0] || t.b === e[0]) o.push('L'); if (t.a === e[1] || t.b === e[1]) o.push('R'); return o; },
  put(st, s, i, side) {
    const t = st.hands[s].splice(i, 1)[0], e = this.ends(st);
    if (!e) st.chain.push({ a: t.a, b: t.b }); else if (side === 'L') st.chain.unshift(t.b === e[0] ? { a: t.a, b: t.b } : { a: t.b, b: t.a }); else st.chain.push(t.a === e[1] ? { a: t.a, b: t.b } : { a: t.b, b: t.a });
    st.passes = 0; st.sel = -1; fx('pop');
    if (!st.hands[s].length) { this.endRound(st, s); return; }
    this.next(st);
  },
  pips(h) { return h.reduce((a, t) => a + t.a + t.b, 0); },
  next(st) { st.turn = cNext(st, st.turn); st.rv = false; st._bt = rnd(0.8, 1.2); },
  endRound(st, w) {
    const o = cOrder(st); if (w < 0) { let best = 1e9; for (const s of o) { const v = this.pips(st.hands[s]); if (v < best) { best = v; w = s; } } }
    const gain = o.filter((s) => s !== w).reduce((a, s) => a + this.pips(st.hands[s]), 0); st.players[w].score += gain; st.lead = w;
    if (st.players[w].score >= 100) { st.over = true; win(st, [w], pname(st, w) + ' atteint ' + st.players[w].score + ' points !', 4, false); return; }
    win(st, [w], pname(st, w) + ' gagne la manche : +' + gain, 3, false);
  },
  noMove(st, s) {
    if (st.pioche.length) { st.hands[s].push(st.pioche.pop()); st.msg = st.players[s].name + ' pioche'; fx('tap'); return; }
    st.passes++; st.msg = st.players[s].name + ' passe'; if (st.passes >= cOrder(st).length) { this.endRound(st, -1); return; } this.next(st);
  },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    const s = st.turn, cur = st.players[s], h = st.hands[s], can = h.map((t, i) => i).filter((i) => this.fits(st, h[i]).length);
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return; st._bt = 0.6;
      if (!can.length) { this.noMove(st, s); return; }
      const i = can.sort((x, y) => (h[y].a + h[y].b + (h[y].a === h[y].b ? 4 : 0) + rnd(0, [0, 8, 3, 0][cur.bot])) - (h[x].a + h[x].b + (h[x].a === h[x].b ? 4 : 0) + rnd(0, [0, 8, 3, 0][cur.bot])))[0];
      this.put(st, s, i, this.fits(st, h[i])[0]); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
      if (st.sel >= 0) { const L = this.chainPos(st); for (const [side, x, y] of [['L', L.lx, L.ly], ['R', L.rx, L.ry]]) if (dist(t.x, t.y, x, y) < 70) { this.put(st, s, st.sel, side); return; } }
      if (!can.length && t.x > 1300 && t.y > 580 && t.y < 680) { this.noMove(st, s); return; }
      const R = this.handRects(h.length), i = hitRect(R, t); if (i < 0) continue;
      const f = this.fits(st, h[i]); if (!f.length) { fx('bad'); continue; }
      const e = this.ends(st); if (f.length === 1 || (e && e[0] === e[1])) this.put(st, s, i, f[0]); else { st.sel = i; fx('tap'); } return;
    }
  },
  handRects(n) { const s = 62, gap = Math.min(2 * s + 16, 1500 / n), tot = (n - 1) * gap + 2 * s; return [...Array(n)].map((_, i) => [800 - tot / 2 + i * gap, 820, 2 * s, s]); },
  chainPos(st) { // disposition en serpentin
    const n = st.chain.length, W = 1360; let s = 56; while (s > 18 && Math.ceil(n * (2 * s + 6) / W) * (s + 30) > 520) s -= 2;
    const per = Math.max(1, Math.floor(W / (2 * s + 6))), rows = Math.ceil(n / per), y0 = 400 - (rows * (s + 30)) / 2, pos = [];
    for (let i = 0; i < n; i++) { const r = Math.floor(i / per), k = i % per, inRow = Math.min(per, n - r * per), rowW = inRow * (2 * s + 6), x0 = 800 - rowW / 2, rev = r % 2 === 1; pos.push([rev ? x0 + (inRow - 1 - k) * (2 * s + 6) : x0 + k * (2 * s + 6), y0 + r * (s + 30), rev]); }
    const f = pos[0] || [800 - s, 400], l = pos[n - 1] || [800 - s, 400];
    return { s, pos, lx: f[0] - 40, ly: f[1] + s / 2, rx: l[2] ? l[0] - 40 : l[0] + 2 * s + 40, ry: l[1] + s / 2 };
  },
  draw(c, st) {
    cTable(c, '#3a5a3a'); if (!st.hands) return;
    cChips(c, st, { line: (s) => '🁫 ' + st.hands[s].length + ' · ' + st.players[s].score + ' pts' });
    const L = this.chainPos(st);
    st.chain.forEach((t, i) => { const [x, y, rev] = L.pos[i]; dmTile(c, x, y, L.s, rev ? t.b : t.a, rev ? t.a : t.b); });
    c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.fillText('Pioche : ' + st.pioche.length, 1450, 140);
    if (st.msg) say(c, st.msg, 210, 26, '#ffe08a', { single: true });
    const vs = cViewSeat(st);
    if (vs >= 0 && st.hands[vs]) {
      const h = st.hands[vs], R = this.handRects(h.length), my = vs === st.turn && st.phase === 'play';
      R.forEach(([x, y, w, hh], i) => dmTile(c, x, st.sel === i && my ? y - 20 : y, hh, h[i].a, h[i].b, { dim: my && !this.fits(st, h[i]).length, sel: st.sel === i && my }));
      if (my && st.sel >= 0) for (const [x, y] of [[L.lx, L.ly], [L.rx, L.ry]]) { c.fillStyle = '#ffcf3d'; c.beginPath(); c.arc(x, y, 40, 0, TAU); c.fill(); emoji(c, '⬇️', x, y, 40, 0); }
      if (my && !h.some((t) => this.fits(st, t).length)) cBtn(c, { x: 1300, y: 580, w: 260, h: 100, label: st.pioche.length ? 'Piocher' : 'Passer', fs: 34 });
    } else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
  },
});

/* ---------- UNO FLIP ---------- */
const UF_COL = { L: ['#e8413c', '#f5c518', '#2fa84f', '#1e7be0', '#222'], D: ['#ff4fa3', '#14b8a6', '#ff8c1a', '#8b3fd9', '#222'] }, UF_CN = { L: ['Rouge', 'Jaune', 'Vert', 'Bleu'], D: ['Rose', 'Turquoise', 'Orange', 'Violet'] };
const UF_LAB = { d1: '+1', d5: '+5', rev: '⇄', skip: '⊘', skipall: '⊘⊘', flip: '🔄', w: '★', w2: '★+2', wc: '★🎨' };
function ufDeck() {
  const L = [], D = [];
  for (let c = 0; c < 4; c++) { for (let v = 1; v <= 9; v++) { L.push([c, v], [c, v]); D.push([c, v], [c, v]); } for (const v of ['d1', 'rev', 'skip', 'flip']) L.push([c, v], [c, v]); for (const v of ['d5', 'rev', 'skipall', 'flip']) D.push([c, v], [c, v]); }
  for (let i = 0; i < 4; i++) { L.push([4, 'w'], [4, 'w2']); D.push([4, 'w'], [4, 'wc']); }
  shuffle(L); shuffle(D); return L.map((l, i) => ({ L: l, D: D[i] }));
}
function ufCard(c, x, y, w, h, k, side, o) {
  o = o || {}; const [col, v] = k[side], other = side === 'L' ? 'D' : 'L';
  c.save(); c.globalAlpha = o.dim ? 0.5 : 1; c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 3, y + 6, w, h, 16); c.fill();
  c.fillStyle = side === 'D' ? '#1a1030' : '#fff'; rr(c, x, y, w, h, 16); c.fill(); c.fillStyle = UF_COL[side][col]; rr(c, x + 7, y + 7, w - 14, h - 14, 12); c.fill();
  if (o.hi) { c.strokeStyle = '#fff'; c.lineWidth = 6; rr(c, x - 3, y - 3, w + 6, h + 6, 18); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * 0.36, h * 0.26, -0.5, 0, TAU); c.fill();
  const lab = typeof v === 'number' ? String(v) : UF_LAB[v]; c.fillStyle = col === 4 ? '#222' : UF_COL[side][col]; c.font = `900 ${w * (lab.length > 2 ? 0.24 : 0.36)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, x + w / 2, y + h / 2 + 2);
  if (o.peek) { c.fillStyle = UF_COL[other][k[other][0]]; rr(c, x + w - 30, y + 10, 20, 20, 5); c.fill(); }
  c.restore();
}
defGame({
  id: 'unoflip', name: 'Uno Flip', icon: '🌗', cat: 'cartes', min: 2, max: 4, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#ff4fa3', '#1a1030'],
  tag: 'Le Uno qui se retourne',
  how: 'Comme le Uno : pose une carte de même couleur ou même symbole. Mais chaque carte a deux faces ! Face claire : +1, ⇄, ⊘, joker, joker +2. La carte 🔄 RETOURNE tout : la pioche, la défausse et les mains passent sur la face sombre, bien plus méchante : +5, ⊘⊘ (tout le monde passe, tu rejoues), joker 🎨 (le suivant pioche jusqu’à trouver la couleur choisie). Un autre 🔄 ramène la face claire. ⚡ Pareil : n’importe qui peut poser à tout moment une carte IDENTIQUE (même couleur, même symbole sur la face visible) à celle du milieu, avec le bouton ⚡ ou en touchant la carte ; le jeu reprend après lui (⚡ sans la carte = 1 carte de pénalité). Quand il ne te reste qu’une carte, appuie vite sur UNO ! Si un autre appuie sur CONTRE-UNO ! avant toi, tu pioches 2 cartes. Le premier sans carte gagne la manche.',
  round(st) {
    const deck = ufDeck(), n = st.players.length; st.hands = st.players.map(() => deck.splice(0, 7));
    let top; do { top = deck.shift(); if (top.L[0] === 4 || typeof top.L[1] !== 'number') deck.push(top); else break; } while (true);
    st.top = top; st.side = 'L'; st.col = top.L[0]; st.deck = deck; st.disc = []; st.dir = 1; st.turn = st.round % n; st.uno = null; st.topN = 0; st.choose = false; st._bt = 1; st.msg = ''; st.mt = 0; st.rv = false;
  },
  f(st, k) { return k[st.side]; },
  ok(st, k) { const [c, v] = this.f(st, k), [, tv] = this.f(st, st.top); return c === 4 || c === st.col || v === tv; },
  give(st, s, n) { for (let i = 0; i < n; i++) { if (!st.deck.length) { st.deck = shuffle(st.disc); st.disc = []; } if (st.deck.length) st.hands[s].push(st.deck.shift()); } },
  nx(st, s) { const n = st.players.length; return (s + st.dir + n) % n; },
  next(st, skip) { st.turn = this.nx(st, skip ? this.nx(st, st.turn) : st.turn); st.rv = false; st._bt = rnd(0.7, 1.1); },
  say(st, m) { st.msg = m; st.mt = 1.7; },
  play(st, i) {
    const s = st.turn, k = st.hands[s].splice(i, 1)[0]; st.disc.push(st.top); st.top = k; st.topN++; fx('flip');
    const [c, v] = this.f(st, k); if (c < 4) st.col = c;
    if (!st.hands[s].length) { win(st, [st.players[s].seat], pname(st, s) + ' n’a plus de cartes !', 2.6); return; }
    if (st.hands[s].length === 1) { st.uno = { s, t: 0 }; st.players.forEach((q, j) => { q._ut = q.bot ? (j === s ? rnd(...[[0, 0], [1.4, 3.2], [0.8, 2], [0.4, 1.1]][q.bot]) : rnd(...[[0, 0], [2.2, 4.5], [1.5, 3], [0.9, 2]][q.bot])) : 0; }); }
    const n = st.players.length, t = this.nx(st, s);
    if (c === 4) { st.choose = true; st.pend = v; if (st.players[s].bot) this.pickCol(st, this.botCol(st, s)); return; }
    if (v === 'flip') { st.side = st.side === 'L' ? 'D' : 'L'; const [nc] = this.f(st, st.top); st.col = nc < 4 ? nc : st.col; this.say(st, '🔄 Tout se retourne : face ' + (st.side === 'D' ? 'sombre !' : 'claire')); fx('big'); this.next(st); return; }
    if (v === 'skip') { this.say(st, st.players[t].name + ' passe son tour'); this.next(st, true); return; }
    if (v === 'skipall') { this.say(st, 'Tout le monde passe : ' + st.players[s].name + ' rejoue !'); st.rv = true; st._bt = 1; return; }
    if (v === 'rev') { if (n === 2) { this.say(st, 'Inversion : on rejoue'); this.next(st, true); return; } st.dir = -st.dir; this.say(st, 'Changement de sens !'); this.next(st); return; }
    if (v === 'd1' || v === 'd5') { const m = v === 'd1' ? 1 : 5; this.give(st, t, m); this.say(st, st.players[t].name + ' pioche ' + m); this.next(st, true); return; }
    this.next(st);
  },
  pickCol(st, col) {
    st.col = col; st.choose = false; const s = st.turn, t = this.nx(st, s); this.say(st, 'Couleur : ' + UF_CN[st.side][col]); fx('pop');
    if (st.pend === 'w2') { this.give(st, t, 2); st.msg += ' · ' + st.players[t].name + ' pioche 2'; this.next(st, true); return; }
    if (st.pend === 'wc') { let n = 0; do { this.give(st, t, 1); n++; } while (n < 25 && st.hands[t].length && st.hands[t][st.hands[t].length - 1].D[0] !== col && (st.deck.length || st.disc.length)); st.msg += ' · ' + st.players[t].name + ' pioche ' + n + ' carte' + (n > 1 ? 's' : ''); this.next(st, true); return; }
    this.next(st);
  },
  botCol(st, s) { const cnt = [0, 0, 0, 0]; st.hands[s].forEach((k) => { const [c] = this.f(st, k); if (c < 4) cnt[c]++; }); return cnt.indexOf(Math.max(...cnt)); },
  idem(st, k) { const a = k[st.side], b = st.top[st.side]; return a[0] < 4 && a[0] === b[0] && a[1] === b[1]; },
  same(st, s) { return st.hands[s].findIndex((k) => this.idem(st, k)); },
  jump(st, s) { /* ⚡ Pareil : carte identique posée hors tour */
    if (st.choose || st.phase !== 'play') return;
    const i = this.same(st, s), p = st.players[s];
    if (i < 0) { this.give(st, s, 1); this.say(st, p.name + ' : pas de carte identique, +1'); fx('bad'); return; }
    const jumped = s !== st.turn; st.turn = s; st.rv = true; this.play(st, i);
    if (jumped && st.phase === 'play' && !st.choose) { this.say(st, '⚡ Pareil ! ' + p.name + ' coupe le tour'); fx('good'); }
  },
  unoBtn(st, s) { /* UNO ! (le joueur concerné) ou CONTRE-UNO ! (les autres) */
    const u = st.uno; if (!u || st.phase !== 'play') return;
    if (s === u.s) { st.uno = null; this.say(st, 'UNO ! (' + st.players[s].name + ')'); fx('say:Uno !'); return; }
    st.uno = null; this.give(st, u.s, 2); this.say(st, 'CONTRE-UNO ! ' + st.players[s].name + ' → ' + st.players[u.s].name + ' pioche 2'); st.mt = 2.2; fx('bad');
  },
  pillX(st, i) { return 800 - (st.players.length * 260) / 2 + i * 260 + 20; },
  btns(st) { /* boutons ⚡ et UNO : sous chaque joueur (tablette partagée) ou en grand pour celui qui regarde */
    const out = []; if (st.phase !== 'play' || !st.hands) return out; const u = st.uno, vs = this.viewSeat(st), multi = E.mode === 'local' && humansLocal(st) > 1;
    if (multi) st.players.forEach((p, i) => { if (p.bot) return; const x = this.pillX(st, i);
      if (!st.choose && st.top[st.side][0] < 4) out.push({ s: i, k: 'jump', x, y: 116, w: 66, h: 60, label: '⚡', col: '#ffffff', fs: 30 });
      if (u) out.push({ s: i, k: 'uno', x: x + 74, y: 116, w: 146, h: 60, label: u.s === i ? 'UNO !' : 'CONTRE !', col: u.s === i ? '#ffd84a' : '#ff5a5a', tc: u.s === i ? '#2a1d00' : '#fff', fs: 26 }); });
    if (!multi && vs >= 0 && !st.players[vs].bot) {
      if (u) out.push({ s: vs, k: 'uno', x: 1180, y: 470, w: 340, h: 110, label: u.s === vs ? 'UNO !' : 'CONTRE-UNO !', col: u.s === vs ? '#ffd84a' : '#ff5a5a', tc: u.s === vs ? '#2a1d00' : '#fff', fs: u.s === vs ? 52 : 40 });
      if (vs !== st.turn && !st.choose && this.same(st, vs) >= 0) out.push({ s: vs, k: 'jump', x: 1180, y: 600, w: 340, h: 84, label: '⚡ Pareil !', col: '#ffffff', fs: 36 });
    }
    return out;
  },
  viewSeat(st) { if (E.mode !== 'local') return E.mySeat; const hum = st.players.filter((p) => !p.bot); if (hum.length === 1) return hum[0].seat; return !st.players[st.turn].bot && st.rv ? st.turn : -1; },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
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
      if (hs >= 0 && hs !== st.turn && !st.choose) { const R = cHandRects(st.hands[hs].length, 12), i = hitRect(R, t); if (i >= 0) { t.used = 1; if (this.idem(st, st.hands[hs][i])) this.jump(st, hs); else fx('bad'); return; } }
    }
    st.mt = Math.max(0, st.mt - dt);
    const cur = st.players[st.turn], s = st.turn;
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const h = st.hands[s], opts = h.map((k, i) => i).filter((i) => this.ok(st, h[i]));
      if (!opts.length) { this.give(st, s, 1); this.say(st, cur.name + ' pioche'); fx('tap'); this.next(st); return; }
      const nxt = st.hands[this.nx(st, s)].length, sc = (i) => { const [c, v] = this.f(st, h[i]); return (c === 4 ? (cur.bot >= 2 ? -5 : 0) : 0) + (typeof v !== 'number' && nxt <= 2 ? 8 : 0) + (v === 'flip' && st.side === 'L' && nxt <= 3 ? 6 : 0) + rnd(0, cur.bot === 1 ? 10 : 2); };
      this.play(st, opts.sort((a, b) => sc(b) - sc(a))[0]); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.used || (t.seat >= 0 && t.seat !== cur.seat)) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      if (st.choose) { for (let q = 0; q < 4; q++) { const x = 480 + q * 170; if (t.x > x && t.x < x + 150 && t.y > 400 && t.y < 550) { this.pickCol(st, q); return; } } continue; }
      const R = cHandRects(st.hands[s].length, 12), i = hitRect(R, t);
      if (i >= 0) { if (this.ok(st, st.hands[s][i])) this.play(st, i); else fx('bad'); return; }
      if (t.x > 860 && t.x < 1020 && t.y > 230 && t.y < 460) { this.give(st, s, 1); this.say(st, cur.name + ' pioche'); fx('tap'); this.next(st); return; }
    }
  },
  draw(c, st) {
    cTable(c, st.side === 'D' ? '#3a1a5a' : '#7a1f2a'); if (!st.hands) return;
    const n = st.players.length, other = st.side === 'L' ? 'D' : 'L';
    st.players.forEach((p, i) => { const x = 800 - (n * 260) / 2 + i * 260 + 20, act = i === st.turn; c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, 16, 220, 92, 24); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 40, 62, 46, 0); c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(p.name.slice(0, 8), x + 72, 46); c.font = `800 24px ${FONT}`; c.fillText('🂠 ' + st.hands[i].length, x + 72, 80); });
    for (const b of this.btns(st)) { const k = b.k === 'uno' ? 1 + 0.05 * Math.sin((st.time || 0) * 12) : 1; c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(k, k); c.translate(-b.x - b.w / 2, -b.y - b.h / 2); cBtn(c, b); c.restore(); }
    ufCard(c, 610, 230, 160, 230, st.top, st.side);
    // la pioche montre la face cachée de sa première carte (comme dans le vrai jeu)
    if (st.deck.length) ufCard(c, 860, 230, 160, 230, st.deck[0], other); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Pioche', 940, 490);
    c.fillStyle = UF_COL[st.side][st.col]; c.beginPath(); c.arc(500, 345, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.font = `900 50px ${FONT}`; c.fillStyle = '#fff'; c.fillText(st.dir > 0 ? '↻' : '↺', 1150, 345); c.font = `800 26px ${FONT}`; c.fillText(st.side === 'D' ? '🌑 Face sombre' : '☀️ Face claire', 1150, 420);
    const vs = this.viewSeat(st), cur = st.players[st.turn];
    if (st.choose && !cur.bot && vs === st.turn) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 300, 1600, 290); for (let q = 0; q < 4; q++) { const x = 480 + q * 170; c.fillStyle = UF_COL[st.side][q]; rr(c, x, 400, 150, 150, 26); c.fill(); } c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Choisis la couleur', 800, 350); }
    if (vs >= 0) { const h = st.hands[vs], R = cHandRects(h.length, 12), my = vs === st.turn && st.phase === 'play'; R.forEach(([x, y, w, hh], i) => ufCard(c, x, y, w, hh, h[i], st.side, { hi: (my && !st.choose && this.ok(st, h[i])) || (!my && st.phase === 'play' && !st.choose && this.idem(st, h[i])), peek: 1 })); }
    else if (st.phase === 'play' && !cur.bot) { say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, 120, 40, SEATS[cur.seat].c, { single: true }); say(c, 'puis touche l’écran pour voir ton jeu', 175, 30, '#fff', { single: true, noStroke: true }); for (let i = 0; i < Math.min(8, st.hands[st.turn].length); i++) ufCard(c, 480 + i * 80, 720, 128, 178, st.hands[st.turn][i], other); }
    if (st.mt > 0 && st.msg) say(c, st.msg, 40, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});
