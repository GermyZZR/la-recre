/* =====================================================================
   MIAOUDOKU (façon Meowdoku : un chat par ligne, colonne et couleur, sans se toucher) et SUDOKU
   ===================================================================== */

/* ------------------------- Miaoudoku : génération ------------------------- */
const MD_N = 100, MD_CACHE = {};
const MD_COL = ['#ffb3ba', '#ffdfba', '#fff3a8', '#baffc9', '#bae1ff', '#d7baff', '#ffc4ec', '#c4f0ff', '#e2f0cb', '#f9d5a7'];
function mdSize(n) { return n <= 10 ? 5 : n <= 30 ? 6 : n <= 55 ? 7 : n <= 80 ? 8 : 9; }
function mdCount(N, reg, lim) { /* nombre de solutions (on s'arrête à lim) */
  let cnt = 0; const colU = new Array(N).fill(0), regU = new Array(N).fill(0);
  const go = (r, pc) => { if (r === N) { cnt++; return; } for (let c = 0; c < N && cnt < lim; c++) { if (colU[c] || (pc >= 0 && Math.abs(c - pc) < 2)) continue; const g = reg[r * N + c]; if (regU[g]) continue; colU[c] = regU[g] = 1; go(r + 1, c); colU[c] = regU[g] = 0; } };
  go(0, -1); return cnt;
}
function mdGen(seedN, N, R) {
  for (let tries = 0; tries < 4000; tries++) {
    /* placement des chats : une permutation sans voisins */
    const p = [], used = new Array(N).fill(0); const place = (r) => { if (r === N) return true; const cs = [...Array(N).keys()].sort(() => R() - 0.5); for (const c of cs) { if (used[c] || (r && Math.abs(c - p[r - 1]) < 2)) continue; used[c] = 1; p[r] = c; if (place(r + 1)) return true; used[c] = 0; } return false; };
    if (!place(0)) continue;
    /* régions qui poussent autour de chaque chat */
    const reg = new Array(N * N).fill(-1); for (let r = 0; r < N; r++) reg[r * N + p[r]] = r; let left = N * N - N, guard = 0;
    while (left > 0 && guard++ < 20000) { const g = Math.floor(R() * N), cells = []; for (let i = 0; i < N * N; i++) if (reg[i] === g) cells.push(i); const i = cells[Math.floor(R() * cells.length)], r = Math.floor(i / N), c = i % N, nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && reg[a * N + b] < 0); if (!nb.length) continue; const [a, b] = nb[Math.floor(R() * nb.length)]; reg[a * N + b] = g; left--; }
    if (left > 0) continue;
    if (mdCount(N, reg, 2) === 1) return { N, reg, sol: p };
  }
  return null;
}
/* 100 grilles précalculées (solution unique vérifiée), de 5×5 à 9×9, de la plus simple à la plus coriace */
const MD_DATA = ["0001101111011123342233444", "0001100011022112243322444", "1120011222311233333344444", "0011130111302213332433344", "0001133311231112331124444", "2000020011220114233142333", "0001320013203334433344433", "0111101113221332443324444", "0003320013201134414344444", "3111031122322223442433444", "111022122222111322153322553324555554", "000011002011002221022231425551444555", "000001000001023311443311444551445555", "111130111233112223222233444533444553", "111000111110241110245553245533255555", "111220122222132222335244355244355544", "001113001313021313053333555334555344", "000033022113002233042233044235055555", "111220121223122223142233444553444553", "000000033111032221035411335444335554", "011111011114221144222344222444555544", "221000221111221311221333525344555444", "000112011122011122033422033422333425", "022111222131422231442233445553445533", "302211332111332141322441334451334455", "220000122003122033442433442433444453", "022211442331442231455233445233455533", "113000113222113522133524335554335544", "000000110205112225332225335455355555", "000011220015220335443335433555333555", "0000111000000100211114222231443333564335556435555", "2220013222201322222332224333224433352443335566633", "1111000111110211122023112222344552233445556664555", "0000111020111102011112203344265535426555552666555", "2211110321111132211113331146533444655354465555566", "1110000111111111141421314442155546615555661556666", "1132220133222233322223336224333624455666465666666", "0011112111332211133323333322555364255336665556666", "0000111002111102231110023333022534302554440556664", "1110002131332213132221333332333442235564425556442", "2220011222201324222334444334444444466645556444445", "0002222011111211111223134424333444433544445555546", "2222110222110023333332233444333346455336665333666", "0000222300122233312523333352433355546335554663555", "2201111220113142331314633333466335546633354466555", "0001111311122233312223334252363455566366656666665", "1112220142222244335224433552444355566635556663555", "3330000133332014432204433500444555566465666666666", "3331102331100235552223355542335444263555446666644", "0011222111122341222334444333445336645555564555666", "0011122111312233333243333344655554465655556665555", "2200000220330123333445553334555344455336645566666", "0001111022111134221113445566334555655555665556666", "1110000121133022133002233566444356655555665556666", "2220000233111023331554443555444555546655554666665", "1111110011111102111113021133130214333352446655524667775566677555", "1100222211112222111122223151222231512224315555443165574466665744", "0000000010300022333000023334400233544442335444443357766755557777", "0122222401122224032222243322222433222244335555553555666636666677", "0013333310133223111332221333332244443332554444225447666255777662", "1000000011110000551100025511322245113332455333364455636647556666", "1111100011133330211133302413333544133335466333354666555566666577", "0000001100011111002221113032241130344451333444556364455566666675", "2211000322211033222213332243133324433333444453334465573366677733", "1110000011000000111320005533222053333244535374445555776455577764", "2233111022231311222333312333355124435555266665756666777766667777", "0000111100001411200044112233344152353444525534445555674455556774", "3331122033331222443111224333555244435552645555556656667766667777", "0000011120111131201111312244133522244355224443556677435567773355", "2221111022222113522251335555543354444443555444436555477366777773", "0000222401100024111122243111122455515544755555667555655677756666", "4331110244311122443222224432262644522626445566267757666677777766", "4400011342011113422213334222535344455553444555536665555367755553", "0000011120200131222203312223333342556633775666637756663377566663", "2222111022211100622133556223355566444555666445556664455766655577", "0022221140442221404422114444553674555666777555667777766677776666", "1111111013334220133344225533444455544464556666667766666677766666", "2200111122200011332554413355444133554744355777463357744633577746", "3110000031111020333111223631542766615447666655577766667777777777", "1000000010022222333332443355544435555447655554776666547766555777", "222211101322211111322222211332221111333311144363355554666335584766555588766655888", "011133222411333332414333222414333332444333322444553222474558886477758866475558888", "224444000224444001224444333224444333224444443255443333555786663557786666777888666", "111111303411111333441113322441133355441155555444115885611115588667188888666668888", "222211110222231111222333333224443333244555555245555555446565555666667555888887777", "222011111232011111232211611334411616533446666553476666544477666544477666544777778", "221000000221110334222133334222333434222333444226533344266533444668555547688777777", "200011114201111114200311114220311114223311144223335554777555886775555588775555888", "111222220111222222111222522133345555166445555166648588116668888666678888666668888", "111122220144333222444333322443353337445553337444455537466555777668555777668877777", "111100222111110002111110022133313622444333622555355622555556677555556687555555887", "222230000222235011222235001222335111622335554662655544666655584766658888666666888", "222111100221135105222235555242335555246385555666688555666888555668888575668888555", "111222202133222222333225226443355226443356666443556666744588866777888888788888888", "000122222011155552033155552333455555343445557344485557344685887344685877366688887", "332200111333220211333222211334444666444444666474466665777446668777778888777777888", "122000000122230300422333366442336666444333366455537666555777766777777666777777778", "331111100731331122733311142733814444773884444757866444777866664777886866777888866", "000022222100022445133324445332224455366444455366447758666447778666777778666788888", "221100000211110333221333333421333535477665555776665555776866555777866555778886555"];
function mdLevel(n) { if (MD_CACHE[n]) return MD_CACHE[n]; const str = MD_DATA[Math.max(0, Math.min(MD_N, n) - 1)], N = Math.round(Math.sqrt(str.length)), reg = [...str].map(Number), sol = [];
  const colU = new Array(N).fill(0), regU = new Array(N).fill(0); const go = (r, pc) => { if (r === N) return true; for (let c = 0; c < N; c++) { if (colU[c] || (pc >= 0 && Math.abs(c - pc) < 2)) continue; const g = reg[r * N + c]; if (regU[g]) continue; colU[c] = regU[g] = 1; sol[r] = c; if (go(r + 1, c)) return true; colU[c] = regU[g] = 0; } return false; };
  go(0, -1); return (MD_CACHE[n] = { N, reg, sol }); }

/* ------------------------- Miaoudoku : jeu ------------------------- */
const MD_VH = [1400, 900, 1800];
defGame({
  id: 'miaoudoku', name: 'Miaoudoku', icon: '🐱', cat: 'strategie', min: 1, max: 4, target: 3, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#ffd1dc', '#b28dff'], tag: '100 grilles de chats à placer',
  how: 'Place un chat 🐱 dans chaque ligne, chaque colonne et chaque zone de couleur. Les chats sont susceptibles : deux chats ne doivent jamais se toucher, même en diagonale ! Deux taps rapides posent un chat, un tap pose une croix ✖ pour noter une case impossible (glisse le doigt pour en mettre plusieurs). Un chat mal placé coûte un cœur ❤️ (3 par grille). Seul : 100 grilles de plus en plus grandes, ta progression est gardée. À plusieurs : la même grille tirée au hasard pour tout le monde, le premier qui la termine gagne la manche.',
  init(st) { st.H = stretchH(16, 2.0); st.solo = st.players.length === 1 && E.mode !== 'online'; if (st.solo) st.target = 1e9; },
  round(st) {
    st.lv = st.solo ? Math.max(1, Math.min(MD_N, (DB.miaou && DB.miaou.lv) || 1)) : ri(8 + (st.round || 0) * 15, Math.min(MD_N, 30 + (st.round || 0) * 25));
    const L = mdLevel(st.lv); st.t0 = 0; st.endT = 0;
    st.players.forEach((p) => Object.assign(p, { cats: {}, marks: {}, hearts: 3, done: 0, out: 0, ft: 0, last: null, drag: null, shake: null, fx: [], bnext: rnd(2, 4) }));
  },
  views(st) { return spViews(st, MD_VH); },
  geo(L, VH) { const sz = Math.min(920, VH - 330), cs = sz / L.N; return { cs, x0: 500 - sz / 2, y0: 150 + (VH - 330 - sz) / 2, sz }; },
  ok(L, i) { const r = Math.floor(i / L.N), c = i % L.N; return L.sol[r] === c; },
  place(st, p, i) {
    const L = mdLevel(st.lv); if (p.cats[i] || p.done || p.out) return;
    if (this.ok(L, i)) { p.cats[i] = 1; delete p.marks[i]; fx('pop'); p.fx.push({ i, t: 0.6, k: 'cat' }); if (!p.bot) txVox(700, 900, 0.18, 0, 0, 'triangle', 1200, 2, 0.08);
      if (Object.keys(p.cats).length === L.N) { p.done = 1; p.ft = st.t0; fx('big'); } }
    else { p.hearts--; p.shake = { i, t: 0.5 }; fx('bad'); if (p.hearts <= 0) { p.out = 1; } }
  },
  mark(p, i, v) { if (p.cats[i]) return; if (v === undefined) { if (p.marks[i]) delete p.marks[i]; else p.marks[i] = 1; } else if (v) p.marks[i] = 1; else delete p.marks[i]; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.players[0].cats) return; st.t0 += dt; const L = mdLevel(st.lv), V = this.views(st);
    spRaw(st, raw, V, MD_VH, (p, x, y, ev, v) => { const G = this.geo(L, v.VH), c = Math.floor((x - G.x0) / G.cs), r = Math.floor((y - G.y0) / G.cs), inside = c >= 0 && r >= 0 && c < L.N && r < L.N, i = r * L.N + c;
      if (ev.ty === 'd') { if (!inside) return; const D = p.last; if (D && D.i === i && st.t0 - D.t < 0.38) { p.last = null; this.mark(p, i, D.prev); this.place(st, p, i); p.drag = null; return; }
        p.last = { i, t: st.t0, prev: !!p.marks[i] }; this.mark(p, i); fx('tap'); p.drag = { set: !!p.marks[i], cells: { [i]: 1 } }; return; }
      if (ev.ty === 'm' && p.drag && inside && !p.drag.cells[i]) { p.drag.cells[i] = 1; this.mark(p, i, p.drag.set); p.last = null; return; }
      if (ev.ty === 'u') p.drag = null; });
    for (const p of st.players) { for (const f of p.fx) f.t -= dt; p.fx = p.fx.filter((f) => f.t > 0); if (p.shake) { p.shake.t -= dt; if (p.shake.t <= 0) p.shake = null; }
      if (p.bot && !p.done && !p.out) { p.bnext -= dt; if (p.bnext <= 0) { p.bnext = rnd(1.5, 3.5) * [0, 2, 1.3, 0.85][p.bot] * (5 / L.N + 0.4); const free = L.sol.map((c, r) => r * L.N + c).filter((i) => !p.cats[i]); if (Math.random() < [0, 0.12, 0.06, 0.02][p.bot]) { const w = ri(0, L.N * L.N - 1); if (!p.cats[w]) this.place(st, p, w); } else if (free.length) this.place(st, p, pick(free)); } } }
    if (st.solo) { const p = st.players[0];
      if (p.done && !st.endT) { st.endT = st.t0; const D = (DB.miaou = DB.miaou || { lv: 1 }); if (st.lv + 1 > (D.lv || 1)) D.lv = Math.min(MD_N, st.lv + 1); saveDB(); }
      if (st.endT && st.t0 - st.endT > 1.2) { st.endT = 0; win(st, [p.seat], 'Grille ' + st.lv + ' réussie en ' + ctFmt(p.ft) + ' · ' + '❤️'.repeat(p.hearts), 2.6, false); return; }
      if (p.out && !st.endT) { st.endT = -1; win(st, [], 'Plus de cœurs ! On recommence la grille ' + st.lv + ' 🐱', 2.4, false); }
      return; }
    const fin = st.players.filter((p) => p.done); if (fin.length && !st.endT) st.endT = st.t0;
    if (st.endT && st.t0 - st.endT > 1) { st.endT = 0; const w = fin.sort((a, b) => a.ft - b.ft)[0]; win(st, [w.seat], pname(st, w.seat) + ' place tous ses chats en ' + ctFmt(w.ft) + ' !', 2.6); return; }
    if (st.players.every((p) => p.out || p.done) && !fin.length) win(st, [], 'Tout le monde a perdu ses cœurs ! 🙀', 2.4);
  },
  drawBoard(c, st, p, v) {
    const L = mdLevel(st.lv), VH = v.VH, G = this.geo(L, VH), T = st.time || 0, k = seaKey(), sea = seaTheme(), N = L.N;
    const bg = sea ? sea.bg : ['#ffe3ec', '#cdb4ff'], g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(-20, -20, 1040, VH + 40);
    for (let i = 0; i < 10; i++) emoji(c, sea && sea.deco ? sea.deco : '🐾', (i * 233) % 1000, (i * 377) % VH, 34, Math.sin(T * 0.5 + i) * 0.3);
    if (sea && sea.garland) seaGarland(c, 20, 980, 100, T, sea.garland, 18);
    c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, G.x0 - 14, G.y0 - 8, G.sz + 28, G.sz + 28, 26); c.fill(); c.fillStyle = '#fff'; rr(c, G.x0 - 10, G.y0 - 10, G.sz + 20, G.sz + 20, 22); c.fill();
    const sh = p.shake ? p.shake.i : -1;
    for (let i = 0; i < N * N; i++) { const r = Math.floor(i / N), cc = i % N, x = G.x0 + cc * G.cs, y = G.y0 + r * G.cs; c.fillStyle = MD_COL[L.reg[i] % MD_COL.length]; c.fillRect(x, y, G.cs + 0.5, G.cs + 0.5);
      if (p.marks[i]) { c.strokeStyle = 'rgba(80,60,90,.55)'; c.lineWidth = Math.max(3, G.cs * 0.06); const m = G.cs * 0.32; c.beginPath(); c.moveTo(x + m, y + m); c.lineTo(x + G.cs - m, y + G.cs - m); c.moveTo(x + G.cs - m, y + m); c.lineTo(x + m, y + G.cs - m); c.stroke(); } }
    /* grille fine et bords épais entre zones */
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let k2 = 1; k2 < N; k2++) { c.beginPath(); c.moveTo(G.x0 + k2 * G.cs, G.y0); c.lineTo(G.x0 + k2 * G.cs, G.y0 + G.sz); c.moveTo(G.x0, G.y0 + k2 * G.cs); c.lineTo(G.x0 + G.sz, G.y0 + k2 * G.cs); c.stroke(); }
    c.strokeStyle = '#4a3a5a'; c.lineWidth = Math.max(4, G.cs * 0.07); c.lineCap = 'round';
    for (let r = 0; r < N; r++) for (let cc = 0; cc < N; cc++) { const i = r * N + cc, x = G.x0 + cc * G.cs, y = G.y0 + r * G.cs; if (cc < N - 1 && L.reg[i] !== L.reg[i + 1]) { c.beginPath(); c.moveTo(x + G.cs, y); c.lineTo(x + G.cs, y + G.cs); c.stroke(); } if (r < N - 1 && L.reg[i] !== L.reg[i + N]) { c.beginPath(); c.moveTo(x, y + G.cs); c.lineTo(x + G.cs, y + G.cs); c.stroke(); } }
    c.lineWidth = Math.max(5, G.cs * 0.08); c.strokeRect(G.x0, G.y0, G.sz, G.sz);
    const catE = k === 'halloween' ? '🐈‍⬛' : '🐱';
    for (const i in p.cats) { const r = Math.floor(i / N), cc = i % N, f = p.fx.find((q) => q.i == i), s = f ? 1 + Math.sin((0.6 - f.t) * 12) * 0.15 : 1; emoji(c, catE, G.x0 + (cc + 0.5) * G.cs, G.y0 + (r + 0.5) * G.cs + Math.sin(T * 2 + +i) * G.cs * 0.02, G.cs * 0.78 * s, 0); }
    if (sh >= 0) { const r = Math.floor(sh / N), cc = sh % N, a = p.shake.t / 0.5; c.globalAlpha = a; emoji(c, '🙀', G.x0 + (cc + 0.5) * G.cs + Math.sin(T * 60) * 6, G.y0 + (r + 0.5) * G.cs, G.cs * 0.75, 0); c.globalAlpha = 1; c.fillStyle = `rgba(255,60,60,${a * 0.35})`; c.fillRect(G.x0 + cc * G.cs, G.y0 + r * G.cs, G.cs, G.cs); }
    const hy = G.y0 + G.sz + 70; spTxt(c, '❤️'.repeat(Math.max(0, p.hearts)) + '🤍'.repeat(Math.max(0, 3 - p.hearts)), 500, hy, v.mode === 2 ? 70 : 52, '#fff', false);
    spTxt(c, (st.solo ? 'Grille ' + st.lv + ' / ' + MD_N : pname(st, p.seat) + ' · ⭐ ' + p.score) + '  ·  ' + N + '×' + N + '  ·  ⏱ ' + ctFmt(p.done ? p.ft : st.t0), 500, v.mode ? 50 : 60, v.mode === 2 ? 58 : 40, '#fff');
    if (st.t0 < 6 && !p.done) spTxt(c, '👆👆 2 taps : chat   ·   👆 1 tap : ✖', 500, hy + 70, v.mode === 2 ? 50 : 32, '#fff');
    if (p.done) spTxt(c, '😻 Bravo !', 500, G.y0 + G.sz / 2, 110, '#ff7ab6');
    if (p.out) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(G.x0, G.y0, G.sz, G.sz); spTxt(c, '😿 Plus de cœurs', 500, G.y0 + G.sz / 2, 80, '#fff'); }
  },
  draw(c, st) { bgGrad(c, '#3a2a5a', '#160f24'); if (!st.players[0].cats) return; const V = this.views(st); for (const v of V) { spBegin(c, v); this.drawBoard(c, st, st.players[v.s], v); c.restore(); } if (!st.solo) spScores(c, st, V, (p) => (p.done ? '🏁' : p.out ? '💀' : Object.keys(p.cats).length + '🐱')); },
});

/* ------------------------- Sudoku : génération ------------------------- */
const SU_N = 50, SU_CACHE = {};
const SU_PEERS = (() => { const P = []; for (let i = 0; i < 81; i++) { const r = Math.floor(i / 9), c = i % 9, s = new Set(); for (let k = 0; k < 9; k++) { s.add(r * 9 + k); s.add(k * 9 + c); } const br = r - (r % 3), bc = c - (c % 3); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s.add((br + a) * 9 + bc + b); s.delete(i); P.push([...s]); } return P; })();
const SU_UNITS = (() => { const U = []; for (let k = 0; k < 9; k++) { U.push([...Array(9)].map((_, j) => k * 9 + j)); U.push([...Array(9)].map((_, j) => j * 9 + k)); const br = Math.floor(k / 3) * 3, bc = (k % 3) * 3; U.push([...Array(9)].map((_, j) => (br + Math.floor(j / 3)) * 9 + bc + (j % 3))); } return U; })();
function suSingles(g0) { /* ne résout qu'avec les techniques simples (singletons) : garantit débutant/intermédiaire et solution unique */
  const g = g0.slice(); for (let it = 0; it < 200; it++) { let prog = false, empty = 0;
    const cand = g.map((v, i) => { if (v) return 0; empty++; let m = 0x3fe; for (const q of SU_PEERS[i]) if (g[q]) m &= ~(1 << g[q]); return m; });
    if (!empty) return true;
    for (let i = 0; i < 81; i++) if (!g[i]) { const m = cand[i]; if (!m) return false; if ((m & (m - 1)) === 0) { g[i] = Math.log2(m); prog = true; } }
    if (!prog) for (const U of SU_UNITS) for (let d = 1; d <= 9; d++) { let pos = -1, n = 0; for (const i of U) { if (g[i] === d) { n = -9; break; } if (!g[i] && cand[i] & (1 << d)) { n++; pos = i; } } if (n === 1) { g[pos] = d; prog = true; } }
    if (!prog) return false; }
  return false;
}
function suLevel(n) {
  if (SU_CACHE[n]) return SU_CACHE[n]; const R = catRng(n * 9311 + 7), sol = new Array(81).fill(0);
  const fill = (i) => { if (i === 81) return true; const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5); for (const d of ds) { if (SU_PEERS[i].some((q) => sol[q] === d)) continue; sol[i] = d; if (fill(i + 1)) return true; } sol[i] = 0; return false; };
  fill(0); const g = sol.slice(), target = Math.round(44 - (n - 1) * (14 / (SU_N - 1))), order = [...Array(81).keys()].sort(() => R() - 0.5);
  let givens = 81; for (const i of order) { if (givens <= target) break; const v = g[i]; g[i] = 0; if (suSingles(g)) givens--; else g[i] = v; }
  return (SU_CACHE[n] = { n, sol, g, givens });
}

/* ------------------------- Sudoku : jeu ------------------------- */
const SU_VH = [1400, 900, 1800];
defGame({
  id: 'sudoku', name: 'Sudoku', icon: '🔢', cat: 'strategie', min: 1, max: 4, target: 3, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#89f7fe', '#66a6ff'], tag: '50 grilles, de débutant à intermédiaire',
  how: 'Remplis la grille : chaque ligne, chaque colonne et chaque carré de 3×3 contient tous les chiffres de 1 à 9, une seule fois. Touche une case, puis un chiffre en bas. ✏️ active les petites notes, ⌫ efface. Une erreur s’affiche en rouge et coûte un cœur (3 par grille). Seul : 50 grilles de plus en plus difficiles, ta progression est gardée. À plusieurs : la même grille pour tout le monde, le premier qui la termine gagne la manche.',
  init(st) { st.H = stretchH(16, 2.0); st.solo = st.players.length === 1 && E.mode !== 'online'; if (st.solo) st.target = 1e9; },
  round(st) {
    st.lv = st.solo ? Math.max(1, Math.min(SU_N, (DB.sudo && DB.sudo.lv) || 1)) : ri(1 + (st.round || 0) * 12, Math.min(SU_N, 15 + (st.round || 0) * 15));
    const L = suLevel(st.lv); st.t0 = 0; st.endT = 0;
    st.players.forEach((p) => Object.assign(p, { v: L.g.slice(), notes: {}, sel: -1, note: 0, hearts: 3, bad: {}, done: 0, out: 0, ft: 0, fx: [], bnext: rnd(3, 6) }));
  },
  views(st) { return spViews(st, SU_VH); },
  geo(VH) { const sz = Math.min(930, VH - 430), cs = sz / 9, y0 = 120 + Math.max(0, (VH - 430 - sz) / 3); return { cs, x0: 500 - sz / 2, y0, sz, py: y0 + sz + 40, ph: Math.min(110, (VH - y0 - sz - 80) / 2.3) }; },
  pad(G) { const B = []; const w = 920 / 9; for (let d = 1; d <= 9; d++) B.push({ d, x: 40 + (d - 1) * w, y: G.py, w: w - 8, h: G.ph }); B.push({ act: 'note', x: 160, y: G.py + G.ph + 16, w: 320, h: G.ph * 0.9 }); B.push({ act: 'del', x: 520, y: G.py + G.ph + 16, w: 320, h: G.ph * 0.9 }); return B; },
  put(st, p, d) {
    const L = suLevel(st.lv), i = p.sel; if (i < 0 || L.g[i] || p.done || p.out) return;
    if (p.note) { p.notes[i] = p.notes[i] || {}; if (p.notes[i][d]) delete p.notes[i][d]; else p.notes[i][d] = 1; fx('tap'); return; }
    if (p.v[i] === d) return;
    p.v[i] = d; delete p.notes[i];
    if (L.sol[i] !== d) { p.bad[i] = 1; p.hearts--; fx('bad'); if (p.hearts <= 0) p.out = 1; return; }
    delete p.bad[i]; fx('pop'); for (const q of SU_PEERS[i]) if (p.notes[q]) delete p.notes[q][d];
    /* petite fête quand une ligne, colonne ou carré est complet */
    for (const U of SU_UNITS) if (U.includes(i) && U.every((q) => p.v[q] === L.sol[q])) p.fx.push({ U, t: 0.8 });
    if (p.v.every((x, q) => x === L.sol[q])) { p.done = 1; p.ft = st.t0; fx('big'); }
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.players[0].v) return; st.t0 += dt; const L = suLevel(st.lv), V = this.views(st);
    spRaw(st, raw, V, SU_VH, (p, x, y, ev, v) => { if (ev.ty !== 'd') return; const G = this.geo(v.VH), c = Math.floor((x - G.x0) / G.cs), r = Math.floor((y - G.y0) / G.cs);
      if (c >= 0 && r >= 0 && c < 9 && r < 9) { p.sel = r * 9 + c; fx('tap'); return; }
      const b = this.pad(G).find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (!b) return;
      if (b.d) this.put(st, p, b.d); else if (b.act === 'note') { p.note = !p.note; fx('tap'); } else if (b.act === 'del' && p.sel >= 0 && !L.g[p.sel]) { p.v[p.sel] = 0; delete p.bad[p.sel]; delete p.notes[p.sel]; fx('tap'); } });
    for (const p of st.players) { for (const f of p.fx) f.t -= dt; p.fx = p.fx.filter((f) => f.t > 0);
      if (p.bot && !p.done && !p.out) { p.bnext -= dt; if (p.bnext <= 0) { p.bnext = rnd(2.5, 6) * [0, 2, 1.3, 0.8][p.bot]; const empty = [...Array(81).keys()].filter((i) => p.v[i] !== L.sol[i]); if (empty.length) { p.sel = pick(empty); this.put(st, p, Math.random() < [0, 0.1, 0.05, 0.02][p.bot] ? ri(1, 9) : L.sol[p.sel]); } } } }
    if (st.solo) { const p = st.players[0];
      if (p.done && !st.endT) { st.endT = st.t0; const D = (DB.sudo = DB.sudo || { lv: 1 }); if (st.lv + 1 > (D.lv || 1)) D.lv = Math.min(SU_N, st.lv + 1); saveDB(); }
      if (st.endT > 0 && st.t0 - st.endT > 1.2) { st.endT = 0; win(st, [p.seat], 'Grille ' + st.lv + ' réussie en ' + ctFmt(p.ft) + ' · ' + '❤️'.repeat(p.hearts), 2.6, false); return; }
      if (p.out && !st.endT) { st.endT = -1; win(st, [], 'Plus de cœurs ! On recommence la grille ' + st.lv, 2.4, false); }
      return; }
    const fin = st.players.filter((p) => p.done); if (fin.length && !st.endT) st.endT = st.t0;
    if (st.endT && st.t0 - st.endT > 1) { st.endT = 0; const w = fin.sort((a, b) => a.ft - b.ft)[0]; win(st, [w.seat], pname(st, w.seat) + ' termine la grille en ' + ctFmt(w.ft) + ' !', 2.6); return; }
    if (st.players.every((p) => p.out || p.done) && !fin.length) win(st, [], 'Tout le monde a perdu ses cœurs !', 2.4);
  },
  drawBoard(c, st, p, v) {
    const L = suLevel(st.lv), VH = v.VH, G = this.geo(VH), T = st.time || 0, sea = seaTheme(), sel = p.sel, sr = Math.floor(sel / 9), sc = sel % 9, sv = sel >= 0 ? p.v[sel] : 0;
    const bg = sea ? sea.bg : ['#d8f3ff', '#9cc9ff'], g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(-20, -20, 1040, VH + 40);
    if (sea && sea.deco) for (let i = 0; i < 6; i++) emoji(c, sea.deco, (i * 211 + 60) % 1000, VH - 60 - (i % 2) * 40, 44, Math.sin(T + i) * 0.2);
    if (sea && sea.garland) seaGarland(c, 20, 980, G.y0 - 40, T, sea.garland, 14);
    c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, G.x0 - 12, G.y0 - 6, G.sz + 24, G.sz + 24, 22); c.fill(); c.fillStyle = '#fff'; rr(c, G.x0 - 8, G.y0 - 8, G.sz + 16, G.sz + 16, 18); c.fill();
    for (let i = 0; i < 81; i++) { const r = Math.floor(i / 9), cc = i % 9, x = G.x0 + cc * G.cs, y = G.y0 + r * G.cs, box = Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(cc / 3) === Math.floor(sc / 3);
      let col = (Math.floor(r / 3) + Math.floor(cc / 3)) % 2 ? '#f4f8ff' : '#ffffff';
      if (sel >= 0 && (r === sr || cc === sc || box)) col = '#e3eeff'; if (sv && p.v[i] === sv) col = '#c9dcff'; if (i === sel) col = '#9cc2ff'; if (p.bad[i]) col = '#ffd0d0';
      c.fillStyle = col; c.fillRect(x, y, G.cs, G.cs); }
    for (const f of p.fx) { c.fillStyle = `rgba(255,220,90,${f.t * 0.6})`; for (const i of f.U) c.fillRect(G.x0 + (i % 9) * G.cs, G.y0 + Math.floor(i / 9) * G.cs, G.cs, G.cs); }
    for (let k = 0; k <= 9; k++) { c.strokeStyle = k % 3 ? 'rgba(40,60,100,.25)' : '#2a3a5a'; c.lineWidth = k % 3 ? 2 : 5; c.beginPath(); c.moveTo(G.x0 + k * G.cs, G.y0); c.lineTo(G.x0 + k * G.cs, G.y0 + G.sz); c.moveTo(G.x0, G.y0 + k * G.cs); c.lineTo(G.x0 + G.sz, G.y0 + k * G.cs); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 81; i++) { const x = G.x0 + (i % 9 + 0.5) * G.cs, y = G.y0 + (Math.floor(i / 9) + 0.5) * G.cs;
      if (p.v[i]) { c.font = `${L.g[i] ? 900 : 700} ${G.cs * 0.62}px ${FONT}`; c.fillStyle = L.g[i] ? '#1f2a44' : p.bad[i] ? '#e03131' : '#2f6fe0'; c.fillText(p.v[i], x, y + G.cs * 0.04); }
      else if (p.notes[i]) { c.font = `700 ${G.cs * 0.24}px ${FONT}`; c.fillStyle = '#6a7a9a'; for (const d in p.notes[i]) { const dd = d - 1; c.fillText(d, x + ((dd % 3) - 1) * G.cs * 0.3, y + (Math.floor(dd / 3) - 1) * G.cs * 0.3); } } }
    /* pavé */
    const cnt = {}; for (let i = 0; i < 81; i++) if (p.v[i] && p.v[i] === L.sol[i]) cnt[p.v[i]] = (cnt[p.v[i]] || 0) + 1;
    for (const b of this.pad(G)) { const full = b.d && cnt[b.d] >= 9, on = b.act === 'note' && p.note; c.fillStyle = full ? 'rgba(255,255,255,.3)' : on ? '#ffd84a' : '#fff'; rr(c, b.x, b.y, b.w, b.h, 16); c.fill(); c.strokeStyle = 'rgba(40,60,100,.25)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = full ? 'rgba(40,60,100,.3)' : '#2a3a5a'; c.font = `900 ${b.h * (b.d ? 0.55 : 0.4)}px ${FONT}`; c.fillText(b.d ? b.d : b.act === 'note' ? '✏️ Notes' : '⌫ Effacer', b.x + b.w / 2, b.y + b.h / 2 + 2); }
    spTxt(c, (st.solo ? 'Grille ' + st.lv + ' / ' + SU_N : pname(st, p.seat) + ' · ⭐ ' + p.score) + '  ·  ' + '❤️'.repeat(Math.max(0, p.hearts)) + '🤍'.repeat(Math.max(0, 3 - p.hearts)) + '  ·  ⏱ ' + ctFmt(p.done ? p.ft : st.t0), 500, G.y0 - 70, v.mode === 2 ? 54 : 36, '#fff');
    if (p.done) spTxt(c, '🎉 Bravo !', 500, G.y0 + G.sz / 2, 110, '#ffd84a');
    if (p.out) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(G.x0, G.y0, G.sz, G.sz); spTxt(c, 'Plus de cœurs', 500, G.y0 + G.sz / 2, 80, '#fff'); }
  },
  draw(c, st) { bgGrad(c, '#1a2a4a', '#0a1222'); if (!st.players[0].v) return; const V = this.views(st); for (const v of V) { spBegin(c, v); this.drawBoard(c, st, st.players[v.s], v); c.restore(); } if (!st.solo) spScores(c, st, V, (p) => (p.done ? '🏁' : p.out ? '💀' : p.v.filter(Boolean).length)); },
});
