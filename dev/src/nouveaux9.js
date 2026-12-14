/* =====================================================================
   MIAOUDOKU (façon Meowdoku : un chat par ligne, colonne et couleur, sans se toucher) et SUDOKU
   ===================================================================== */

/* ------------------------- Miaoudoku : génération ------------------------- */
const MD_N = 100, MD_CACHE = {};
const MD_COL = ['#ff8fa3', '#ffc078', '#ffec8a', '#a8e6a1', '#7ee0d1', '#8ec5ff', '#b0a8ff', '#e8a8ff', '#d9c2a3', '#cfd8dc']; /* teintes bien distinctes */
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
/* 100 grilles précalculées : solution unique, et toutes résolubles par déduction sans deviner (les 30 premières avec les techniques les plus simples) */
const MD_DATA = ["0000021110222112223144431", "1111022111222332433324443", "1110011100311023310034444", "2200022100221102213044333", "1100010004110241344433334", "1100011122112221322233442", "0002200122111221332233342", "0001203112033223332233342", "1120011200312203340033400", "1110231122332223344244442", "100000110002311022311224355224355522", "110222111222333332333333443555443555", "000000110022155002354042354442355444", "111000311102331102333542333544335544", "001111001111200111223335444555445555", "000011000111442131443331453551555555", "110004112244112244132244132244555444", "022211222211222111554113544444554444", "110000110000112202132222333224555544", "100022111022110052113552433355335555", "111103122233422233455233445553455555", "111102111112511122531222554444555444", "111110111112111222135244335444335554", "111110111110113222113332445552445552", "110000111000111120311422333445555555", "001111021111021111225553444533445555", "000011011111001122031122335442335544", "000000222110222220333222555542555542", "111100221111222211225533422535455555", "000022002021002221334111344415444455", "0000003110000311222234422233544422654222664422226", "2211110222111322221332222133422333345563634666666", "0002233022231302223330226335024666522446554446655", "2000111220011122200312225031245533344555536445555", "2000011222111122233332223333466333366553336655333", "3301111332222133332443366444555644456664646666664", "2222000222100022233042223344266344466554446666444", "2200033221003322404432244443244444544465554446665", "1100002110300211333421333344113344411534445555644", "0000000011000233322225534444555666455555665555566", "0001112011122200122220113222513332455534445555666", "0011111000031120003130000333404333344443354466655", "0000333000033122003332430335243333524665552446665", "1100002111222211122223312222334222234465523466552", "0223111222333122223332253333225334425556642666664", "0000111000000102003115553333555344455336645536666", "0002211222224122222442322224335564435556663666666", "1113220133322233332423332244333244465554446665544", "1122200111222212222331444234144444415544665566666", "0333111223331122223412233344522222452555665555666", "1111103411111342222334222333445233565553556555555", "1111000111000011332205534400555440056644006666440", "0000011400000144222014433221444455544655556665555", "0000000331000031122243335544355554635555663555666", "1120000122200012222003333004333540435554446655544", "1111120011111220131112203311112233333224536634445766666477776644", "2222000022212003222222032222223344422333474453337755556375555533", "1111111011111111112133132223333322543663255436667757336677776666", "1111100011111002331110223331112233322224355626443576664455766644", "1111100011111100111111024333152244335522443355254463555577655555", "1111112011111120111144221313344633334466335544465555564657777666", "0003333310000333144443324433333344735333447755557475566677777666", "0000111100211111032222110342221133444222534644475556774755667777", "2200331120033331222333332422233344433336546633665466666754666677", "2222210033224114333244443334444433334644355566443577664435777777", "1100022211112222113122221133344211144442554444445566646457666666", "0000011100211113022221330242443344444333454443335554437655555776", "0022211102222313424423134242233344477333444755664447756644477766", "1110000011111003211160032416600344666053466655574656655746555577", "1110000253133002533300425553334455534444555554445555446675556666", "0011111100311111223133312233334423366444663664456633645566666477", "0001111155044331520444335504433355444443555644735566777356677773", "1120003311222033122223331112233344123355444466574444666744446667", "1113333011133322114333221445333214555666555555665566666655777666", "0011144411122444331122443333554433555446735555667335556677755566", "3333220031322000334425553444255534444445444447756667775566777777", "0000111100011115220311152203355522433555244375552667755566677755", "2220344422003441253334445535334455556447555666775666667766667777", "0001222201112222000333323333455544444455466677574446777766667777", "3330000133300011332245553332445577334455773344657777766677777766", "111122202111113222111333223111133333114333555444433555464477555666777885666788885", "000001111000000011020022011222222331222252334255555344555556664577788864577788864", "000000011200000111222211131222221131442233333445333333445573766845777766887777766", "000021111002221111002222211302222211333322441633525444666555544667755588666555588", "111133303111133333111113224111433424554444424555744444655777774665777774887777777", "411111100414411122444111122444411333446411533446551533466655533766855833788888888", "000222111200222331222223333222222233224422333444556633447888633477886666477788866", "000444221030444221330444222333344242333344444555344444655788448667778888677788888", "000022222112222222111223233111323333141333353444335555466636555777666885776666685", "111000000111122020111122223414222233444222223445222333555222286775522886777888866", "111112002113312222133322222333332222555333242555777747665577447855777477885577777", "311000002311100002333333402333444405634444445644444455664444445777747455877777777", "222000011223330111222330011223333116223333546727353556727755566777555566777888666", "111111000441112000441112230441222333444553333444555333867555533887755555887777777", "000111144003111444233311444233311444633555444633575784668575784688877788668888888", "220000000211333333213333333733353444755555464755555664755565666775666668777666668", "221111100223331110222333130253333330253443440556644447555646477555666778555666678", "222211100222241103264445533666645535666444535666644555667777755668877775888888775", "222231100222533116244533666445553666445333666475588666775588666777888686778888886", "111100003241111033244133333441155366441555666475576666477776866777776866777777886"];
function mdLevel(n) { if (MD_CACHE[n]) return MD_CACHE[n]; const str = MD_DATA[Math.max(0, Math.min(MD_N, n) - 1)], N = Math.round(Math.sqrt(str.length)), reg = [...str].map(Number), sol = [];
  const colU = new Array(N).fill(0), regU = new Array(N).fill(0); const go = (r, pc) => { if (r === N) return true; for (let c = 0; c < N; c++) { if (colU[c] || (pc >= 0 && Math.abs(c - pc) < 2)) continue; const g = reg[r * N + c]; if (regU[g]) continue; colU[c] = regU[g] = 1; sol[r] = c; if (go(r + 1, c)) return true; colU[c] = regU[g] = 0; } return false; };
  go(0, -1); return (MD_CACHE[n] = { N, reg, sol }); }

/* ------------------------- Miaoudoku : jeu ------------------------- */
const MD_VH = [1400, 900, 1800];
defGame({
  id: 'miaoudoku', name: 'Miaoudoku', icon: '🐱', cat: 'strategie', min: 1, max: 4, target: 3, netHz: 12, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
  grad: ['#ffd1dc', '#b28dff'], tag: '100 grilles de chats à placer',
  how: 'Place un chat 🐱 dans chaque ligne, chaque colonne et chaque zone de couleur. Les chats sont susceptibles : deux chats ne doivent jamais se toucher, même en diagonale ! Deux taps rapides posent un chat, un tap pose une croix ✖ pour noter une case impossible (glisse le doigt pour en mettre plusieurs). Un chat mal placé coûte un cœur ❤️ (3 par grille). Sur les 2 premières grilles, les cases interdites par un chat se marquent d’un point pour apprendre ; ensuite, à toi de poser tes croix. Astuce pour démarrer : regarde les plus petites zones, et les zones coincées dans une seule ligne ou colonne. Seul, tu as droit à un 💡 indice par grille. Seul : 100 grilles de plus en plus grandes, ta progression est gardée. À plusieurs : la même grille tirée au hasard pour tout le monde, le premier qui la termine gagne la manche.',
  init(st) { st.H = stretchH(16, 2.0); st.solo = st.players.length === 1 && E.mode !== 'online'; if (st.solo) st.target = 1e9; },
  round(st) {
    st.lv = st.solo ? Math.max(1, Math.min(MD_N, (DB.miaou && DB.miaou.lv) || 1)) : ri(8 + (st.round || 0) * 15, Math.min(MD_N, 30 + (st.round || 0) * 25));
    const L = mdLevel(st.lv); st.t0 = 0; st.endT = 0;
    st.players.forEach((p) => Object.assign(p, { cats: {}, marks: {}, hint: 1, hearts: 3, done: 0, out: 0, ft: 0, last: null, drag: null, shake: null, fx: [], bnext: rnd(2, 4) }));
  },
  views(st) { return spViews(st, MD_VH); },
  geo(L, VH) { const sz = Math.min(920, VH - 330), cs = sz / L.N; return { cs, x0: 500 - sz / 2, y0: 150 + (VH - 330 - sz) / 2, sz }; },
  ok(L, i) { const r = Math.floor(i / L.N), c = i % L.N; return L.sol[r] === c; },
  place(st, p, i) {
    const L = mdLevel(st.lv); if (p.cats[i] || p.done || p.out) return;
    if (this.ok(L, i)) { p.cats[i] = 1; delete p.marks[i]; if (st.lv <= 2) { const N = L.N, r0 = Math.floor(i / N), c0 = i % N; for (let j = 0; j < N * N; j++) { const r = Math.floor(j / N), c = j % N; if (j !== i && !p.cats[j] && !p.marks[j] && (r === r0 || c === c0 || L.reg[j] === L.reg[i] || (Math.abs(r - r0) <= 1 && Math.abs(c - c0) <= 1))) p.marks[j] = 2; } } /* points automatiques autour du chat : seulement sur les 2 premières grilles, pour apprendre */ fx('pop'); p.fx.push({ i, t: 0.6, k: 'cat' }); if (!p.bot) txVox(700, 900, 0.18, 0, 0, 'triangle', 1200, 2, 0.08);
      if (Object.keys(p.cats).length === L.N) { p.done = 1; p.ft = st.t0; fx('big'); } }
    else { p.hearts--; p.shake = { i, t: 0.5 }; fx('bad'); if (p.hearts <= 0) { p.out = 1; } }
  },
  useHint(st, p) { /* indice : on pose le chat de la zone la plus petite qui reste */ const L = mdLevel(st.lv), N = L.N; let best = -1, bn = 1e9; for (let g = 0; g < N; g++) { const r = L.sol.findIndex((c, rr) => L.reg[rr * N + c] === g), i = r * N + L.sol[r]; if (p.cats[i]) continue; const n = L.reg.filter((x, j) => x === g && !p.marks[j]).length; if (n < bn) { bn = n; best = i; } } if (best >= 0) { p.hint = 0; this.place(st, p, best); fx('good'); } },
  mark(p, i, v) { if (p.cats[i]) return; if (v === undefined) { if (p.marks[i]) delete p.marks[i]; else p.marks[i] = 1; } else if (v) p.marks[i] = 1; else delete p.marks[i]; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.phase !== 'play' || !st.players[0].cats) return; st.t0 += dt; const L = mdLevel(st.lv), V = this.views(st);
    spRaw(st, raw, V, MD_VH, (p, x, y, ev, v) => { const G0 = this.geo(L, v.VH); if (ev.ty === 'd' && st.solo && p.hint && Math.abs(x - 830) < 110 && Math.abs(y - (G0.y0 + G0.sz + 70)) < 50) { this.useHint(st, p); return; } const G = G0, c = Math.floor((x - G.x0) / G.cs), r = Math.floor((y - G.y0) / G.cs), inside = c >= 0 && r >= 0 && c < L.N && r < L.N, i = r * L.N + c;
      if (ev.ty === 'd') { if (!inside) return; const D = p.last, now = ev.tm || st.t0 * 1000; if (D && D.i === i && now - D.tm < 400) { p.last = null; this.mark(p, i, D.prev); this.place(st, p, i); p.drag = null; return; }
        p.last = { i, tm: now, prev: !!p.marks[i] }; this.mark(p, i); fx('tap'); p.drag = { set: !!p.marks[i], cells: { [i]: 1 } }; return; }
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
      if (p.marks[i] === 2) { c.fillStyle = 'rgba(80,60,90,.35)'; c.beginPath(); c.arc(x + G.cs / 2, y + G.cs / 2, G.cs * 0.08, 0, TAU); c.fill(); }
      else if (p.marks[i]) { c.strokeStyle = 'rgba(80,60,90,.55)'; c.lineWidth = Math.max(3, G.cs * 0.06); const m = G.cs * 0.32; c.beginPath(); c.moveTo(x + m, y + m); c.lineTo(x + G.cs - m, y + G.cs - m); c.moveTo(x + G.cs - m, y + m); c.lineTo(x + m, y + G.cs - m); c.stroke(); } }
    /* grille fine et bords épais entre zones */
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let k2 = 1; k2 < N; k2++) { c.beginPath(); c.moveTo(G.x0 + k2 * G.cs, G.y0); c.lineTo(G.x0 + k2 * G.cs, G.y0 + G.sz); c.moveTo(G.x0, G.y0 + k2 * G.cs); c.lineTo(G.x0 + G.sz, G.y0 + k2 * G.cs); c.stroke(); }
    c.strokeStyle = '#4a3a5a'; c.lineWidth = Math.max(4, G.cs * 0.07); c.lineCap = 'round';
    for (let r = 0; r < N; r++) for (let cc = 0; cc < N; cc++) { const i = r * N + cc, x = G.x0 + cc * G.cs, y = G.y0 + r * G.cs; if (cc < N - 1 && L.reg[i] !== L.reg[i + 1]) { c.beginPath(); c.moveTo(x + G.cs, y); c.lineTo(x + G.cs, y + G.cs); c.stroke(); } if (r < N - 1 && L.reg[i] !== L.reg[i + N]) { c.beginPath(); c.moveTo(x, y + G.cs); c.lineTo(x + G.cs, y + G.cs); c.stroke(); } }
    c.lineWidth = Math.max(5, G.cs * 0.08); c.strokeRect(G.x0, G.y0, G.sz, G.sz);
    const catE = k === 'halloween' ? '🐈‍⬛' : '🐱';
    for (const i in p.cats) { const r = Math.floor(i / N), cc = i % N, f = p.fx.find((q) => q.i == i), s = f ? 1 + Math.sin((0.6 - f.t) * 12) * 0.15 : 1; emoji(c, catE, G.x0 + (cc + 0.5) * G.cs, G.y0 + (r + 0.5) * G.cs + Math.sin(T * 2 + +i) * G.cs * 0.02, G.cs * 0.78 * s, 0); }
    if (sh >= 0) { const r = Math.floor(sh / N), cc = sh % N, a = p.shake.t / 0.5; c.globalAlpha = a; emoji(c, '🙀', G.x0 + (cc + 0.5) * G.cs + Math.sin(T * 60) * 6, G.y0 + (r + 0.5) * G.cs, G.cs * 0.75, 0); c.globalAlpha = 1; c.fillStyle = `rgba(255,60,60,${a * 0.35})`; c.fillRect(G.x0 + cc * G.cs, G.y0 + r * G.cs, G.cs, G.cs); }
    const hy = G.y0 + G.sz + 70; spTxt(c, '❤️'.repeat(Math.max(0, p.hearts)) + '🤍'.repeat(Math.max(0, 3 - p.hearts)), 500, hy, v.mode === 2 ? 70 : 52, '#fff', false);
    if (st.solo) { c.fillStyle = p.hint ? '#fff' : 'rgba(255,255,255,.35)'; rr(c, 720, hy - 40, 220, 80, 40); c.fill(); spTxt(c, p.hint ? '💡 Indice' : '💡 utilisé', 830, hy + 2, 32, p.hint ? '#6a4a8a' : 'rgba(80,60,90,.6)', false); }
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
  id: 'sudoku', name: 'Sudoku', icon: '🔢', cat: 'strategie', min: 1, max: 4, target: 3, netHz: 12, input: 'raw', layout: 'full', noCorners: true, fixedView: true,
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
