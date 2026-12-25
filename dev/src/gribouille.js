'use strict';
/* =====================================================================
   GRIBOUILLE — dessine des formes qui prennent vie (façon Brain It On)
   Chaque trait devient un objet solide soumis à la gravité (Matter.js).
   Chaque niveau a sa solution : elle sert d'indice 💡, aux robots, et aux
   tests automatiques qui vérifient que tous les niveaux sont faisables.
   ===================================================================== */
const GB = { W: 1000, H: 1600, FY: 1450, IW: 16, TURN: 50, FR: 1, FS: 10, G: 1.5, PI: 10, CH: 0, EX: 0.15, SL: 0, RDP: 6 };
/* ---------- fabrique de niveaux ---------- */
const gW = (x, y, w, h, a) => ({ k: 'wall', x, y, w, h, a: a || 0 });
const gBall = (id, x, y, o) => Object.assign({ k: 'ball', id, x, y, r: 32, c: id === 'b' ? 'b' : 'r' }, o);
const gPit = (id, x0, x1) => ({ k: 'pit', id, x0, x1 });
const gHole = (x0, x1) => ({ k: 'hole', x0, x1 });
const gCup = (id, x, y, w, h) => ({ k: 'cup', id, x, y, w: w || 190, h: h || 120 });
const gGlass = (id, x, y) => ({ k: 'glass', id, x, y });
const gBox = (id, x, y, w, h) => ({ k: 'box', id, x, y, w, h });
const gSaw = (id, x, y, w) => ({ k: 'saw', id, x, y, w });
const gBtn = (id, x, y) => ({ k: 'btn', id, x, y, w: 130 });
const gNo = (x, y, w, h) => ({ k: 'nod', x, y, w, h });
const gPin = (x, y) => ({ k: 'pin', x, y });
const line = (x0, y0, x1, y1, n) => { const p = []; n = n || Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 30)); for (let i = 0; i <= n; i++) p.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); return p; };
const bowl = (cx, cy, w, h) => { const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; p.push([cx + Math.cos(a) * w / 2, cy - Math.sin(a) * h]); } return p; };
const segD = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); return Math.hypot(a[0] + dx * t - px, a[1] + dy * t - py); };
function gbRdp(P, eps) { if (P.length < 3) return P.slice(); let im = 0, dm = 0; for (let i = 1; i < P.length - 1; i++) { const d = segD(P[i][0], P[i][1], P[0], P[P.length - 1]); if (d > dm) { dm = d; im = i; } } if (dm <= eps) return [P[0], P[P.length - 1]]; const A = gbRdp(P.slice(0, im + 1), eps), B = gbRdp(P.slice(im), eps); return A.slice(0, -1).concat(B); }
const square = (x, y, s) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y + 4]];
/* familles d'énigmes (avec leur solution) */
const GBF = {
  /* la balle tombe, une rampe appuyée contre le mur la mène au trou */
  pit(o) { const L = { t: 'Fais tomber la balle dans le trou', g: ['in', 'a', 'p'], o: [gBall('a', o.bx, 380), gPit('p', o.px, o.px + 170)], ink: o.ink || 1400, s: [1, 2], sol: [line(o.rx0, o.ry0, o.rx1, GB.FY - 8)] }; if (o.no) L.o.push(o.no); if (o.extra) L.o.push(...o.extra); return L; },
  touch(o) { return { t: 'Fais se toucher les deux balles', g: ['touch', 'a', 'b'], o: [gBall('a', o.bx, 380), gBall('b', o.cx, o.cy || GB.FY - 32, { st: o.bst })].concat(o.extra || []), ink: o.ink || 1400, s: [1, 2], sol: [line(o.rx0, o.ry0, o.rx1, o.ry1 || GB.FY - 8)] }; },
  keep(o) { return { t: 'Garde la balle loin du sol pendant ' + o.sec + ' s', g: ['keep', 'a', o.sec], o: [gBall('a', o.bx, 360)].concat(o.extra || []), ink: o.ink || 900, s: [1, 2], sol: [bowl(o.bx, o.cy || 1250, o.w || 300, o.h || 170)] }; },
  glass(o) { return { t: 'Renverse le verre', g: ['top', 'v'], o: [gBall('a', o.bx, 380), gGlass('v', o.gx, GB.FY)].concat(o.extra || []), ink: o.ink || 1400, s: [1, 2], sol: [line(o.rx0, o.ry0, o.rx1, GB.FY - 8)] }; },
  stop(o) { return { t: 'Empêche la balle de sortir pendant 5 s', g: ['stay', 'a', 5], o: [gBall('a', o.bx, GB.FY - 34, { v: [o.v, 0] }), gHole(o.hx, o.hx1 || 1000)].concat(o.extra || []), ink: o.ink || 900, s: [1, 2], sol: [square(o.qx, GB.FY - 150, 130)] }; },
  bridge(o) { const y = o.y || 1000, l = o.l, r = o.r; return { t: 'Fais passer la balle de l’autre côté', g: ['reach', 'a', r + 90], o: [gW((l - 60) / 2, y + 40, l - 60, 80), gW(l - 30, y + 48, 60, 64), gW(r + 30, y + 48, 60, 64), gW((r + 60 + 1000) / 2, y + 40, 1000 - r - 60, 80), gW(20, y - 70, 40, 140), gBall('a', 90, y - 32, { v: [o.v || 900, 0] })].concat(o.extra || []), ink: o.ink || 800, s: [1, 2], sol: [line(l - 56, y + 7, r + 56, y + 7)] }; },
  saw(o) { const x = 600, y = GB.FY - 120, A = -0.243, c = Math.cos(A), sn = Math.sin(A), lx = -400, ly = -44; return { t: 'Fais monter la balle jusqu’à l’étoile', g: ['up', 'a', o.top], o: [gSaw('s', x, y, 600), gBall('a', Math.round(x + lx * c - ly * sn), Math.round(y + lx * sn + ly * c), { d: 0.0005 })].concat(o.extra || []), ink: o.ink || 1000, s: [1, 2], sol: [square(700, o.dy || 600, 110)] }; },
  press(o) { return { t: 'Appuie sur le bouton avec la balle', g: ['press', 'a', 't'], o: [gBall('a', o.bx, 380), gBtn('t', o.tx, GB.FY)].concat(o.extra || []), ink: o.ink || 1400, s: [1, 2], sol: [line(o.rx0, o.ry0, o.rx1, GB.FY - 8)] }; },
  cup(o) { return { t: 'Mets la balle dans le panier', g: ['in', 'a', 'c'], o: [gBall('a', o.bx, 380), gCup('c', o.cx, GB.FY)].concat((o.pins || []).map(([x, y]) => gPin(x, y)), o.extra || []), ink: o.ink || 1200, s: [1, 2], sol: o.sol }; },
};
const GB_LV = [
  GBF.pit({ bx: 160, px: 720, rx0: 10, ry0: 820, rx1: 560 }),
  GBF.touch({ bx: 180, cx: 820, rx0: 10, ry0: 780, rx1: 640 }),
  GBF.keep({ bx: 500, sec: 4 }),
  GBF.glass({ bx: 160, gx: 740, rx0: 10, ry0: 800, rx1: 600 }),
  GBF.stop({ bx: 120, v: 520, hx: 760, qx: 520 }),
  GBF.pit({ bx: 840, px: 120, rx0: 990, ry0: 820, rx1: 440 }),
  GBF.bridge({ l: 380, r: 620 }),
  GBF.saw({ top: 800 }),
  GBF.press({ bx: 170, tx: 800, rx0: 10, ry0: 800, rx1: 600 }),
  GBF.keep({ bx: 300, sec: 5, w: 280, extra: [gNo(560, 600, 440, 760)] }),
  GBF.touch({ bx: 840, cx: 170, rx0: 990, ry0: 800, rx1: 380, ink: 1000 }),
  GBF.pit({ bx: 160, px: 760, rx0: 10, ry0: 900, rx1: 600, ink: 1000, no: gNo(10, 380, 250, 400) }),
  GBF.stop({ bx: 100, v: 700, hx: 700, qx: 450 }),
  GBF.bridge({ l: 340, r: 660, ink: 600 }),
  GBF.glass({ bx: 840, gx: 220, rx0: 990, ry0: 800, rx1: 380, ink: 1000 }),
  GBF.cup({ bx: 200, cx: 860, pins: [[250, 850], [650, 1100]], sol: [line(150, 788, 760, 1169)] }),
  GBF.saw({ top: 640 }),
  GBF.press({ bx: 830, tx: 200, rx0: 990, ry0: 820, rx1: 420, ink: 1000 }),
  GBF.keep({ bx: 700, sec: 6, w: 260, h: 190, ink: 700 }),
  GBF.touch({ bx: 160, cx: 820, cy: 1000, bst: 1, rx0: 10, ry0: 640, rx1: 700, ry1: 1060, extra: [gW(820, 1060, 260, 40, 0)] }),
  GBF.stop({ bx: 90, v: 850, hx: 640, qx: 400, ink: 700 }),
  GBF.pit({ bx: 500, px: 790, rx0: 380, ry0: 1100, rx1: 660, ink: 700, extra: [gW(380, 1200, 30, 500, 0)] }),
  GBF.bridge({ l: 300, r: 700, ink: 600 }),
  GBF.glass({ bx: 500, gx: 800, rx0: 380, ry0: 1100, rx1: 700, ink: 700, extra: [gW(380, 1200, 30, 500, 0)] }),
  GBF.saw({ top: 480, ink: 700 }),
  GBF.keep({ bx: 500, sec: 8, w: 300, h: 200, ink: 700, extra: [gNo(0, 1150, 1000, 300)], cy: 1100 }),
  GBF.press({ bx: 500, tx: 820, rx0: 380, ry0: 1100, rx1: 690, ink: 650, extra: [gW(380, 1200, 30, 500, 0)] }),
  GBF.stop({ bx: 900, v: -800, hx: 0, hx1: 280, qx: 430, ink: 650 }),
  GBF.touch({ bx: 500, cx: 860, cy: 1000, bst: 1, rx0: 380, ry0: 900, rx1: 760, ry1: 1060, ink: 600, extra: [gW(380, 1200, 30, 500, 0), gW(860, 1060, 240, 40, 0)] }),
  GBF.cup({ bx: 800, cx: 140, ink: 900, pins: [[750, 850], [350, 1100]], sol: [line(850, 788, 240, 1169)] }),
];
const GB_SOL = {"1":[[[10,560],[260,1442]]],"2":[[[10,560],[260,1442]]],"3":[[[340,900],[345,926],[361,950],[387,971],[420,987],[459,997],[500,1000],[541,997],[580,987],[613,971],[639,950],[655,926],[660,900]]],"4":[[[10,560],[510,1442]]],"5":[[[190,1378],[250,1378],[250,1438],[190,1438],[190,1382]]],"6":[[[990,560],[740,1442]]],"7":[[[334,996],[666,996]]],"8":[[[655,500],[795,500],[795,640],[655,640],[655,504]]],"9":[[[10,560],[210,1442]]],"10":[[[140,900],[145,926],[161,950],[187,971],[220,987],[259,997],[300,1000],[341,997],[380,987],[413,971],[439,950],[455,926],[460,900]]],"11":[[[990,560],[740,1442]]],"12":[[[10,800],[210,1442]]],"13":[[[150,1378],[210,1378],[210,1438],[150,1438],[150,1382]]],"14":[[[294,996],[706,996]]],"15":[[[990,620],[440,1442]]],"16":[[[170,800],[690,1125]]],"17":[[[655,500],[795,500],[795,640],[655,640],[655,504]]],"18":[[[990,560],[790,1442]]],"19":[[[540,900],[545,926],[561,950],[587,971],[620,987],[659,997],[700,1000],[741,997],[780,987],[813,971],[839,950],[855,926],[860,900]]],"20":[[[10,560],[700,1032]]],"21":[[[150,1378],[210,1378],[210,1438],[150,1438],[150,1382]]],"22":[[[402,800],[552,1442]]],"23":[[[264,996],[736,996]]],"24":[[[402,920],[702,1442]]],"25":[[[655,500],[795,500],[795,640],[655,640],[655,504]]],"26":[[[340,900],[345,926],[361,950],[387,971],[420,987],[459,997],[500,1000],[541,997],[580,987],[613,971],[639,950],[655,926],[660,900]]],"27":[[[402,860],[552,1442]]],"28":[[[230,1278],[390,1278],[390,1438],[230,1438],[230,1282]]],"29":[[[402,560],[760,1032]]],"30":[[[830,800],[310,1125]]]}; /* solutions trouvées et vérifiées par simulation (tests/gribouille) */
for (const k in GB_SOL) GB_LV[k - 1].sol = GB_SOL[k];
/* ---------- moteur ---------- */
defGame({
  id: 'gribouille', name: 'Gribouille', icon: '✏️', cat: 'physique', min: 1, max: 4, target: 3, input: 'raw', layout: 'full', board: [GB.W, GB.H], fit: 'center', fixedView: true, noCorners: true, noCount: true, music: 'calm', grad: ['#ffd84a', '#3a7ad8'],
  tag: 'Dessine des formes qui prennent vie pour résoudre les énigmes',
  how: 'Trace avec le doigt : chaque trait devient un objet solide qui tombe, roule et pousse. Résous l’énigme écrite en haut (faire tomber la balle dans le trou, garder la balle loin du sol, renverser le verre…). Tout est figé jusqu’à ton premier trait. Tu ne peux pas dessiner dans les objets ni dans les zones hachurées, et l’encre est limitée. Moins tu utilises de traits, plus tu gagnes d’étoiles. ↺ recommence, 💡 montre un indice (2 étoiles maximum). Un trait qui passe sur un clou 📌 y reste accroché ; sur deux clous, il ne bouge plus. Seul : 30 énigmes de plus en plus dures, ta progression est gardée et 🗂️ permet de rejouer une énigme déjà ouverte. À plusieurs : chacun son tour sur la même énigme (50 s), le plus rapide et le plus économe gagne la manche.',
  init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; if (st.solo) st.target = 1e9; st.evn = 0; st.ev = []; },
  round(st) {
    if (st.solo) { const D = (DB.grib = DB.grib || { lv: 1, s: {} }); st.lv = Math.max(1, Math.min(GB_LV.length, D.lv || 1)); }
    else { st.used = st.used || []; const top = Math.min(GB_LV.length, 8 + st.round * 4); let k = 0; do { st.lv = ri(1, top); k++; } while (st.used.includes(st.lv) && k < 40); st.used.push(st.lv); }
    st.order = st.players.map((p) => p.seat); st.ti = 0; st.sc = {}; this.load(st);
  },
  turnSeat(st) { return st.solo ? 0 : st.order[Math.min(st.ti, st.order.length - 1)]; },
  load(st) {
    const L = GB_LV[st.lv - 1];
    Object.assign(st, { shp: [], pins: [], cur: null, ink: L.ink, run: 0, t: 0, res: 0, done: 0, fail: '', hint: 0, tool: 'draw', okT: 0, keepT: 0, hits: {}, pos: {}, msgT: 0, tt: GB.TURN, endT: 0, _bs: null, _bt: 0, _col: [] });
    st.pins = L.o.filter((o) => o.k === 'pin').map((o) => [o.x, o.y]);
    this.build(st);
  },
  /* ----- monde physique (côté hôte uniquement) ----- */
  build(st) {
    const L = GB_LV[st.lv - 1], e = MT.Engine.create({ enableSleeping: !!GB.SL }); e.gravity.y = GB.G; e.positionIterations = GB.PI; e.velocityIterations = 8;
    const W = (x, y, w, h, a, lab) => MT.Bodies.rectangle(x, y, w, h, { isStatic: true, angle: a || 0, label: lab || 'wall', friction: GB.FR, frictionStatic: GB.FS });
    const B = [], add = (b, id) => { b.gid = id; B.push(b); };
    /* sol (avec trous) et murs */
    const holes = L.o.filter((o) => o.k === 'pit' || o.k === 'hole').map((o) => [o.x0, o.x1]).sort((a, b) => a[0] - b[0]); let x = -200;
    for (const [a, b] of holes.concat([[1200, 1200]])) { if (a > x) add(W((x + a) / 2, GB.FY + 150, a - x, 300, 0, 'floor'), 'floor'); x = b; }
    for (const o of L.o) if (o.k === 'pit') add(W((o.x0 + o.x1) / 2, GB.H - 10, o.x1 - o.x0 + 40, 20, 0, 'pitb'), 'pitb');
    add(W(-200, 800, 400, 2600), 'wl'); add(W(1200, 800, 400, 2600), 'wr');
    for (const o of L.o) {
      if (o.k === 'wall') add(W(o.x, o.y, o.w, o.h, o.a), 'w');
      else if (o.k === 'ball') { const b = MT.Bodies.circle(o.x, o.y, o.r, { restitution: 0.2, friction: 0.05, frictionAir: 0.002, density: o.d || 0.0025, label: o.id }); if (o.st) MT.Body.setStatic(b, true); if (o.v) b._v0 = o.v; add(b, o.id); }
      else if (o.k === 'box') add(MT.Bodies.rectangle(o.x, o.y, o.w, o.h, { friction: 0.6, density: 0.002, label: o.id }), o.id);
      else if (o.k === 'cup') { const t = 16; for (const [cx, cy, w, h] of [[o.x, o.y - t / 2, o.w, t], [o.x - o.w / 2 + t / 2, o.y - o.h / 2, t, o.h], [o.x + o.w / 2 - t / 2, o.y - o.h / 2, t, o.h]]) add(W(cx, cy, w, h, 0, 'cup'), 'cup'); }
      else if (o.k === 'glass') { const t = 12, w = 90, h = 150, parts = [MT.Bodies.rectangle(o.x, o.y - t / 2, w, t), MT.Bodies.rectangle(o.x - w / 2 + t / 2, o.y - h / 2, t, h), MT.Bodies.rectangle(o.x + w / 2 - t / 2, o.y - h / 2, t, h)]; add(MT.Body.create({ parts, friction: 0.5, density: 0.0012, label: o.id }), o.id); }
      else if (o.k === 'saw') { const p = MT.Body.create({ parts: [MT.Bodies.rectangle(o.x - 150, o.y, o.w, 24), MT.Bodies.rectangle(o.x - 450 + 10, o.y - 26, 20, 30)] }); MT.Body.setDensity(p, 0.0006); p.friction = 0.9; p.frictionStatic = 4; p.label = o.id; MT.Body.rotate(p, -0.243, { x: o.x, y: o.y }); add(p, o.id); st._cons = (st._cons || []).concat([MT.Constraint.create({ pointA: { x: o.x, y: o.y }, bodyB: p, pointB: { x: o.x - p.position.x, y: o.y - p.position.y }, length: 0, stiffness: 1 })]); }
      else if (o.k === 'btn') add(MT.Bodies.rectangle(o.x, o.y - 14, o.w, 28, { isStatic: true, label: o.id }), o.id);
    }
    st._cons = st._cons || [];
    MT.Composite.add(e.world, B.concat(st._cons)); st._cons = [];
    st._e = e; st._B = B;
    MT.Events.on(e, 'collisionStart', (ev) => { for (const p of ev.pairs) { const a = p.bodyA.parent.label, b = p.bodyB.parent.label; st._col = st._col || []; st._col.push([a, b]); } });
    this.sync(st);
  },
  sync(st) { /* positions envoyées aux écrans */
    const P = {}; for (const b of st._B) if (!b.isStatic && b.gid && b.gid.length === 1) P[b.gid] = [Math.round(b.position.x), Math.round(b.position.y), Math.round(b.angle * 1000) / 1000];
    st.pos = P; for (const s of st.shp) { const b = s._b; s.x = Math.round(b.position.x * 10) / 10; s.y = Math.round(b.position.y * 10) / 10; s.a = Math.round((b.angle - (s._a0 || 0)) * 1000) / 1000; }
  },
  blocked(st, x, y) {
    const L = GB_LV[st.lv - 1]; if (x < 8 || x > GB.W - 8 || y < 250 || y > GB.FY - 4) return true;
    for (const o of L.o) if (o.k === 'nod' && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) return true;
    const bs = MT.Composite.allBodies(st._e.world); return MT.Query.point(bs, { x, y }).length > 0;
  },
  /* ----- entrées : tracé du joueur dont c'est le tour ----- */
  readIn(st, raw) {
    const me = this.turnSeat(st);
    for (const ev of raw) {
      if (st.done || st.res) continue;
      const s = E.mode === 'online' ? ev.seat : me; if (s !== me || (st.players[me] && st.players[me].bot)) continue;
      if (ev.ty === 'd') {
        const btn = this.btnAt(st, ev.x, ev.y); if (btn) { this.press(st, btn); continue; }
        if (st.tool === 'pin') { if (this.pinLeft(st) > 0 && !this.blocked(st, ev.x, ev.y)) { st.pins.push([Math.round(ev.x), Math.round(ev.y)]); fx('tick'); st.tool = 'draw'; } continue; }
        if (!this.blocked(st, ev.x, ev.y) && st.ink > 20) st.cur = { p: [[Math.round(ev.x), Math.round(ev.y)]], s: me };
      } else if (ev.ty === 'm' && st.cur) this.extend(st, ev.x, ev.y);
      else if (ev.ty === 'u' && st.cur) this.commit(st);
    }
  },
  extend(st, x, y) {
    const c = st.cur, [lx, ly] = c.p[c.p.length - 1], d = Math.hypot(x - lx, y - ly); if (d < 14) return;
    const n = Math.ceil(d / 14);
    for (let k = 1; k <= n; k++) { const px = lx + ((x - lx) * k) / n, py = ly + ((y - ly) * k) / n, dd = d / n; if (st.ink < dd || this.blocked(st, px, py)) { this.commit(st); return; } st.ink -= dd; c.p.push([Math.round(px), Math.round(py)]); }
    if (Math.random() < 0.3) fx('tick');
  },
  commit(st) {
    const c = st.cur; st.cur = null; if (!c) return;
    let pts = gbRdp(c.p, GB.RDP); /* trait simplifié : peu de segments = objet stable */
    if (pts.length > 2) { const R = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const q = R[R.length - 1]; if (Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]) >= 18) R.push(pts[i]); } R.push(pts[pts.length - 1]); pts = R; }
    let b;
    if (pts.length < 2 || Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]) < 6 && pts.length < 3) b = MT.Bodies.circle(pts[0][0], pts[0][1], 14, { friction: 0.6, density: 0.002 });
    else { const parts = []; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0); parts.push(MT.Bodies.rectangle((x0 + x1) / 2, (y0 + y1) / 2, L + GB.IW * GB.EX, GB.IW, { angle: Math.atan2(y1 - y0, x1 - x0), chamfer: GB.CH ? { radius: GB.IW * 0.45 } : undefined })); } b = parts.length === 1 ? parts[0] : MT.Body.create({ parts }); b.restitution = 0.05; MT.Body.setDensity(b, 0.0016); }
    b.friction = GB.FR; b.frictionStatic = GB.FS; b.frictionAir = 0.01;
    b.label = 'shape'; b.gid = 'shape';
    const loc = pts.map(([x, y]) => [Math.round((x - b.position.x) * 10) / 10, Math.round((y - b.position.y) * 10) / 10]);
    MT.Composite.add(st._e.world, b);
    const near = (px, py) => pts.length === 1 ? Math.hypot(pts[0][0] - px, pts[0][1] - py) < 24 : pts.some((q, i) => i > 0 && segD(px, py, pts[i - 1], q) < 24);
    const hp = st.pins.filter(([px, py]) => near(px, py)); if (hp.length > 1) MT.Body.setStatic(b, true); /* deux clous : le trait ne bouge plus */
    else for (const [px, py] of hp) MT.Composite.add(st._e.world, MT.Constraint.create({ pointA: { x: px, y: py }, bodyB: b, pointB: { x: px - b.position.x, y: py - b.position.y }, length: 0, stiffness: 1 }));
    const sh = { pts: loc, x: b.position.x, y: b.position.y, a: 0, s: c.s }; Object.defineProperty(sh, '_b', { value: b, enumerable: false }); Object.defineProperty(sh, '_a0', { value: b.angle, enumerable: false }); st.shp.push(sh); st._B.push(b);
    if (!st.run) { st.run = 1; for (const q of st._B) if (q._v0) MT.Body.setVelocity(q, { x: q._v0[0] / 60, y: q._v0[1] / 60 }); }
    fx('pop');
  },
  pinLeft(st) { const L = GB_LV[st.lv - 1]; return (L.pins || 0) - (st.pins.length - L.o.filter((o) => o.k === 'pin').length); },
  /* boutons du bas */
  btns(st) { const L = GB_LV[st.lv - 1], B = [['reset', '🔄', 180], ['hint', '💡', 290]]; if (L.pins) B.push(['pin', '📌', 400]); if (st.solo) B.push(['lvl', '🗂️', 860]); return B.map(([k, e, x]) => ({ k, e, x, y: 205, r: 40 })); },
  btnAt(st, x, y) { return this.btns(st).find((b) => Math.hypot(x - b.x, y - b.y) < b.r + 10); },
  press(st, b) {
    if (b.k === 'reset') { this.load(st); fx('swish'); }
    else if (b.k === 'hint') { st.hint = 1; fx('tick'); }
    else if (b.k === 'pin') st.tool = st.tool === 'pin' ? 'draw' : 'pin';
    else if (b.k === 'lvl') st.pick = 1;
  },
  /* ----- boucle ----- */
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._e) return; /* invité : l'hôte simule */
    if (st.pick) { this.pickInput(st, raw); return; }
    this.readIn(st, raw || []);
    const me = this.turnSeat(st); if (st.players[me] && st.players[me].bot) this.bot(st, dt);
    if (st.run && !st.res) { const n = Math.max(1, Math.round(dt / (1 / 60))); for (let i = 0; i < n; i++) MT.Engine.update(st._e, 1000 / 60); st.t += dt; }
    this.sync(st); this.goal(st, dt);
    if (!st.solo && !st.res && !st.done) { st.tt -= dt; if (st.tt <= 0) { st.cur = null; st.res = -2; st.fail = 'Temps écoulé !'; st.endT = 1.6; fx('bad'); } }
    if (st.endT > 0) { st.endT -= dt; if (st.endT <= 0) { if (st.res === -1) this.retry(st); else this.next(st); } }
  },
  goal(st, dt) {
    if (st.res || !st.run) { st._col = []; return; }
    const L = GB_LV[st.lv - 1], [k, a, b] = L.g, p = st.pos[a], col = st._col || []; st._col = [];
    const hit = (x, y) => col.some(([u, v]) => (u === x && v === y) || (u === y && v === x)), out = (q) => !q || q[1] > GB.H + 80 || q[0] < -100 || q[0] > GB.W + 100;
    let ok = false;
    if (k === 'in') { const Z = L.o.find((o) => o.id === b); if (p && Z) { ok = Z.k === 'pit' ? p[0] > Z.x0 && p[0] < Z.x1 && p[1] > GB.FY : p[0] > Z.x - Z.w / 2 && p[0] < Z.x + Z.w / 2 && p[1] > Z.y - Z.h && p[1] < Z.y; } st.okT = ok ? st.okT + dt : 0; ok = st.okT > 0.8; }
    else if (k === 'touch') { if (hit(a, b)) st.hits.t = 1; ok = st.hits.t; }
    else if (k === 'press') { if (hit(a, b)) st.hits.t = 1; ok = st.hits.t; }
    else if (k === 'top') { const q = st.pos[a]; if (q && Math.abs(q[2]) > 1.2) st.okT += dt; else st.okT = 0; ok = st.okT > 0.5; }
    else if (k === 'out') ok = out(p);
    else if (k === 'reach') { st.okT = p && p[0] > b ? st.okT + dt : 0; ok = st.okT > 0.3; }
    else if (k === 'up') ok = p && p[1] < b;
    else if (k === 'keep') { if (hit(a, 'floor') || hit(a, 'pitb')) return this.lose(st, 'La balle a touché le sol !'); st.keepT += dt; ok = st.keepT >= b; }
    else if (k === 'stay') { if (out(p)) return this.lose(st, 'La balle est sortie !'); st.keepT += dt; ok = st.keepT >= b; }
    if (k !== 'stay' && k !== 'keep' && out(p) && !ok && k !== 'out') return this.lose(st, 'La balle est sortie !');
    if (ok) this.solved(st);
  },
  stars(st) { const L = GB_LV[st.lv - 1], n = st.shp.length; let s = n <= L.s[0] ? 3 : n <= L.s[1] ? 2 : 1; if (st.hint) s = Math.min(2, s); return s; },
  solved(st) {
    st.res = 1; const s = this.stars(st); st.starsWon = s; fx('win');
    this.ev(st, 'ok', { s });
    if (st.solo) { const D = (DB.grib = DB.grib || { lv: 1, s: {} }); D.s[st.lv] = Math.max(D.s[st.lv] || 0, s); if (st.lv + 1 > (D.lv || 1)) D.lv = Math.min(GB_LV.length, st.lv + 1); saveDB(); st.endT = 2.4; }
    else { const me = this.turnSeat(st); st.sc[me] = Math.round(100 + st.tt * 2 + s * 20); st.endT = 2; }
  },
  lose(st, why) { st.res = -1; st.cur = null; st.fail = why; fx('bad'); st.endT = 1.5; },
  retry(st) { const keep = { ti: st.ti, sc: st.sc, order: st.order, tt: st.tt }; this.load(st); if (!st.solo) Object.assign(st, keep); },
  next(st) {
    if (st.solo) { if (st.res === 1) { if (st.lv >= GB_LV.length) { win(st, [0], '🏆 Les ' + GB_LV.length + ' énigmes sont résolues !', 3, false); st.over = true; return; } win(st, [0], 'Énigme ' + st.lv + ' résolue ' + '⭐'.repeat(st.starsWon) + ' !', 2.2, false); } return; }
    if (st.res !== 1) st.sc[this.turnSeat(st)] = 0; else if (st.solo) return;
    st.ti++;
    if (st.ti < st.order.length) { const keep = { ti: st.ti, sc: st.sc, order: st.order }; this.load(st); Object.assign(st, keep); return; }
    const best = Math.max(...Object.values(st.sc)); const ws = best > 0 ? Object.keys(st.sc).filter((k) => st.sc[k] === best).map(Number) : [];
    win(st, ws, ws.length ? pname(st, ws[0]) + (ws.length > 1 ? ' et les autres' : '') + ' remporte' + (ws.length > 1 ? 'nt' : '') + ' l’énigme !' : 'Personne n’a trouvé…', 2.6, ws.length > 0);
  },
  ev(st, k, o) { st.evn++; st.ev.push(Object.assign({ i: st.evn, k }, o)); if (st.ev.length > 10) st.ev.shift(); },
  /* ----- choix du niveau (solo) ----- */
  pickInput(st, raw) {
    for (const ev of raw || []) { if (ev.ty !== 'd') continue; const i = this.pickAt(ev.x, ev.y); if (i === -2) { st.pick = 0; continue; } if (i >= 0) { const D = DB.grib || { lv: 1 }; if (i + 1 <= (D.lv || 1)) { st.pick = 0; st.lv = i + 1; this.load(st); fx('go'); } else fx('lose'); } }
  },
  pickAt(x, y) { if (y > 1440) return -2; const c = Math.floor((x - 90) / 170), r = Math.floor((y - 300) / 180); if (c < 0 || c > 4 || r < 0 || r > 5) return -1; return r * 5 + c; },
  /* ----- robots : ils retracent la solution, plus ou moins bien ----- */
  bot(st, dt) {
    if (st.res || st.done) return; const me = this.turnSeat(st), sk = [0, 0.4, 0.7, 0.92][st.players[me].bot] || 0.6, L = GB_LV[st.lv - 1];
    st._bt = (st._bt || 0) + dt; if (st._bt < 1.6 - sk) return;
    const B = (st._bs = st._bs || { i: 0, j: 0, off: [rnd(-1, 1) * (1 - sk) * 60, rnd(-1, 1) * (1 - sk) * 60] });
    const S = L.sol[B.i]; if (!S) return;
    const p = S[Math.min(B.j, S.length - 1)], x = p[0] + B.off[0], y = p[1] + B.off[1];
    if (B.j === 0) { if (this.blocked(st, x, y)) { B.j = 1; return; } st.cur = { p: [[x, y]], s: me }; B.j = 1; return; }
    if (B.j < S.length) { if (!st.cur) { B.j = S.length; return; } this.extend(st, x, y); B.j++; return; }
    this.commit(st); B.i++; B.j = 0; st._bt = 0.6;
  },
  /* ---------- dessin ---------- */
  draw(c, st) { gbDraw(c, st, this); },
});
/* ============ rendu ============ */
const GBC = { last: 0, pop: 0, sid: null };
function gbDraw(c, st, g) {
  const L = GB_LV[st.lv - 1]; if (!L) return; const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null;
  for (const e of st.ev || []) if (e.i > GBC.last) { GBC.last = e.i; if (e.k === 'ok') GBC.pop = 0; }
  /* papier de cahier */
  c.fillStyle = '#fbf8ef'; fitFill(c, GB.H);
  c.strokeStyle = 'rgba(80,130,220,.22)'; c.lineWidth = 2; for (let y = 300; y < GB.FY; y += 60) { c.beginPath(); c.moveTo(fitX0(), y); c.lineTo(fitX0() + fitW(), y); c.stroke(); }
  c.strokeStyle = 'rgba(230,80,90,.35)'; c.beginPath(); c.moveTo(70, fitY0()); c.lineTo(70, GB.FY); c.stroke();
  if (sea && sea.garland) seaGarland(c, fitX0(), fitX0() + fitW(), fitY0() + 10, T, sea.garland, 12);
  /* zones interdites */
  for (const o of L.o) if (o.k === 'nod') { c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); c.fillStyle = 'rgba(255,80,80,.1)'; c.fillRect(o.x, o.y, o.w, o.h); c.strokeStyle = 'rgba(255,80,80,.35)'; c.lineWidth = 5; for (let k = -o.h; k < o.w; k += 28) { c.beginPath(); c.moveTo(o.x + k, o.y + o.h); c.lineTo(o.x + k + o.h, o.y); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(220,60,60,.6)'; c.setLineDash([12, 8]); c.lineWidth = 3; c.strokeRect(o.x, o.y, o.w, o.h); c.setLineDash([]); }
  /* objectif dessiné : étoile, drapeau */
  if (L.g[0] === 'up') { const y = L.g[2]; c.strokeStyle = 'rgba(255,190,40,.8)'; c.setLineDash([16, 12]); c.lineWidth = 4; c.beginPath(); c.moveTo(80, y); c.lineTo(980, y); c.stroke(); c.setLineDash([]); emoji(c, '⭐', 230, y - 40, 60, Math.sin(T * 2) * 0.2); }
  if (L.g[0] === 'reach') { const x = L.g[2]; emoji(c, '🚩', x + 50, 940, 70, 0); c.strokeStyle = 'rgba(80,200,120,.6)'; c.setLineDash([14, 10]); c.lineWidth = 4; c.beginPath(); c.moveTo(x, 860); c.lineTo(x, 1000); c.stroke(); c.setLineDash([]); }
  /* sol, trous, murs */
  const holes = L.o.filter((o) => o.k === 'pit' || o.k === 'hole');
  for (const o of holes) { const g2 = c.createLinearGradient(0, GB.FY, 0, GB.H); g2.addColorStop(0, '#2a2f3a'); g2.addColorStop(1, '#0c0e14'); c.fillStyle = g2; c.fillRect(o.x0, GB.FY, o.x1 - o.x0, GB.H - GB.FY + 200); if (o.k === 'pit') { c.fillStyle = 'rgba(80,220,120,.25)'; c.fillRect(o.x0, GB.FY, o.x1 - o.x0, GB.H - GB.FY); emoji(c, '🎯', (o.x0 + o.x1) / 2, GB.FY + 70, 54, 0); } }
  c.fillStyle = '#4a4f5e'; let x = fitX0(); for (const o of holes.slice().sort((a, b) => a.x0 - b.x0).concat([{ x0: fitX0() + fitW(), x1: 0 }])) { if (o.x0 > x) { c.fillRect(x, GB.FY, o.x0 - x, GB.H - GB.FY + 200); c.fillStyle = '#6a7080'; c.fillRect(x, GB.FY, o.x0 - x, 8); c.fillStyle = '#4a4f5e'; } x = Math.max(x, o.x1); }
  if (sea && sea.snow) seaSnowCap(c, 500, GB.FY, 1000, 12);
  if (sea) { emoji(c, sea.deco, 965, 205, 46, Math.sin(T * 1.5) * 0.08); if (sea.snow) { c.fillStyle = 'rgba(160,190,230,.7)'; for (let i = 0; i < 40; i++) { const fx2 = (i * 137 + Math.sin(T * 0.7 + i) * 30) % 1000, fy2 = 240 + ((i * 251 + T * (40 + (i % 5) * 12)) % (GB.FY - 240)); c.beginPath(); c.arc(fx2, fy2, 3 + (i % 3) * 2, 0, TAU); c.fill(); } } else emoji(c, sea.cork, 900, 290, 44, Math.sin(T) * 0.2); }
  for (const o of L.o) if (o.k === 'wall') { c.save(); c.translate(o.x, o.y); c.rotate(o.a); c.fillStyle = '#4a4f5e'; rr(c, -o.w / 2, -o.h / 2, o.w, o.h, 8); c.fill(); c.fillStyle = '#6a7080'; rr(c, -o.w / 2, -o.h / 2, o.w, 8, 4); c.fill(); c.restore(); }
  for (const o of L.o) if (o.k === 'cup') { c.save(); c.strokeStyle = '#3a3f4b'; c.lineWidth = 16; c.lineJoin = 'round'; c.beginPath(); c.moveTo(o.x - o.w / 2 + 8, o.y - o.h); c.lineTo(o.x - o.w / 2 + 8, o.y - 8); c.lineTo(o.x + o.w / 2 - 8, o.y - 8); c.lineTo(o.x + o.w / 2 - 8, o.y - o.h); c.stroke(); c.fillStyle = 'rgba(80,220,120,.18)'; c.fillRect(o.x - o.w / 2 + 16, o.y - o.h, o.w - 32, o.h - 16); emoji(c, '🧺', o.x, o.y - o.h - 40, 44, 0); c.restore(); }
  for (const o of L.o) if (o.k === 'btn') { const on = st.hits && st.hits.t; c.fillStyle = '#3a3f4b'; rr(c, o.x - o.w / 2, o.y - 18, o.w, 18, 6); c.fill(); c.fillStyle = on ? '#7dff6a' : '#ff4d5e'; c.beginPath(); c.ellipse(o.x, o.y - 18, o.w * 0.35, on ? 8 : 18, 0, Math.PI, 0); c.fill(); }
  for (const o of L.o) if (o.k === 'saw') { c.fillStyle = '#4a4f5e'; c.beginPath(); c.moveTo(o.x, o.y + 4); c.lineTo(o.x - 40, o.y + 110); c.lineTo(o.x + 40, o.y + 110); c.fill(); }
  /* objets mobiles */
  for (const o of L.o) {
    const p = st.pos && st.pos[o.id], X = p ? p[0] : o.x, Y = p ? p[1] : o.y, A = p ? p[2] : 0;
    if (o.k === 'ball') { c.save(); c.translate(X, Y); c.rotate(A); const col = o.c === 'b' ? ['#8ac8ff', '#2a6ad8'] : ['#ff9aa4', '#e8323c'], gr = c.createRadialGradient(-o.r * 0.35, -o.r * 0.4, 3, 0, 0, o.r); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(0, 0, o.r + 3, 0, TAU); c.fill(); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, o.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, o.r * 0.62, -0.5, 1); c.stroke(); c.restore(); }
    else if (o.k === 'glass') { const p2 = st.pos && st.pos[o.id], gx = p2 ? p2[0] : o.x, gy = p2 ? p2[1] : o.y - 59, ga = p2 ? p2[2] : 0; c.save(); c.translate(gx, gy); c.rotate(ga); c.fillStyle = 'rgba(140,210,255,.35)'; c.strokeStyle = '#2a5a8a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-45, -91); c.lineTo(-45, 59); c.lineTo(45, 59); c.lineTo(45, -91); c.fill(); c.stroke(); c.fillStyle = 'rgba(60,150,255,.45)'; c.fillRect(-39, 0, 78, 47); c.restore(); }
    else if (o.k === 'box') { c.save(); c.translate(X, Y); c.rotate(A); c.fillStyle = '#c8955a'; c.strokeStyle = '#5a3a1a'; c.lineWidth = 5; c.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); c.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h); c.restore(); }
    else if (o.k === 'saw') { c.save(); c.translate(o.x, o.y); c.rotate(p ? A : -0.243); c.fillStyle = '#c8955a'; c.strokeStyle = '#5a3a1a'; c.lineWidth = 5; rr(c, -450, -12, o.w, 24, 8); c.fill(); c.stroke(); rr(c, -450, -41, 20, 32, 6); c.fill(); c.stroke(); c.restore(); c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(o.x, o.y, 9, 0, TAU); c.fill(); }
  }
  /* traits dessinés */
  const ink = (s) => (st.players[s] ? SEATS[s].c : '#3a3f4b');
  const stroke = (pts, col, w) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#1a1a24'; c.lineWidth = w + 6; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); if (pts.length === 1) c.lineTo(pts[0][0] + 0.1, pts[0][1]); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  for (const s of st.shp || []) { c.save(); c.translate(s.x, s.y); c.rotate(s.a); if (s.pts.length === 1) { c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.fillStyle = ink(s.s); c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); } else stroke(s.pts, ink(s.s), GB.IW); c.restore(); }
  if (st.cur) stroke(st.cur.p, ink(st.cur.s), GB.IW);
  for (const [px, py] of st.pins || []) { c.fillStyle = '#1a1a24'; c.beginPath(); c.arc(px, py, 12, 0, TAU); c.fill(); c.fillStyle = '#c8d0dc'; c.beginPath(); c.arc(px, py, 7, 0, TAU); c.fill(); }
  /* indice */
  if (st.hint && !st.res) { c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(T * 4); c.setLineDash([18, 14]); for (const S of L.sol) { c.strokeStyle = '#ffb43a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); S.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); } c.restore(); }
  /* HUD */
  c.fillStyle = 'rgba(255,255,255,.92)'; rr(c, 130, 12, 850, 146, 26); c.fill(); c.strokeStyle = '#3a3f4b'; c.lineWidth = 4; rr(c, 130, 12, 850, 146, 26); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e8323c'; c.font = `900 34px ${FONT}`; c.fillText((st.solo ? 'Énigme ' + st.lv + ' / ' + GB_LV.length : 'Énigme ' + st.lv + ' · ' + pname(st, g.turnSeat(st))), 555, 40);
  c.fillStyle = '#1a1a24'; c.font = `900 38px ${FONT}`; c.fillText(L.t, 555, 80);
  const n = st.shp ? st.shp.length : 0; c.font = `700 22px ${FONT}`; c.fillStyle = '#5a6070'; c.fillText('⭐⭐⭐ en ' + L.s[0] + ' trait' + (L.s[0] > 1 ? 's' : '') + ' · ⭐⭐ en ' + L.s[1] + ' · traits : ' + n + (st.solo ? '' : ' · ⏳ ' + Math.ceil(st.tt) + ' s'), 555, 112);
  /* encre */ const r = clamp(st.ink / L.ink, 0, 1); c.fillStyle = 'rgba(0,0,0,.12)'; rr(c, 210, 136, 700, 12, 6); c.fill(); c.fillStyle = r > 0.3 ? '#3d9bff' : '#ff6a3a'; rr(c, 210, 136, 700 * r, 12, 6); c.fill(); emoji(c, '✒️', 186, 142, 28, 0);
  if (!st.run && !st.res) { c.font = `900 28px ${FONT}`; c.fillStyle = 'rgba(60,70,90,.7)'; c.fillText('✏️ Dessine ! Tout s’anime après ton premier trait', 500, 290); }
  for (const b of g.btns(st)) { const on = b.k === 'pin' && st.tool === 'pin'; c.fillStyle = on ? '#ffd84a' : '#ffffff'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.strokeStyle = '#1a1a24'; c.lineWidth = 4; c.stroke(); emoji(c, b.e, b.x, b.y + 2, 40, 0); if (b.k === 'pin') { c.font = `900 22px ${FONT}`; c.fillStyle = '#fff'; c.fillText('×' + g.pinLeft(st), b.x + 50, b.y - 28); } if (b.k === 'hint' && st.hint) { c.font = `900 20px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('max ⭐⭐', b.x + 90, b.y); } }
  /* résultat */
  if (st.res === 1) { GBC.pop = Math.min(1, GBC.pop + 0.05); const s = st.starsWon || 1, k = GBC.pop; c.save(); c.translate(500, 760); c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); c.fillStyle = 'rgba(255,255,255,.95)'; rr(c, -330, -150, 660, 300, 40); c.fill(); c.strokeStyle = '#3fb86a'; c.lineWidth = 8; rr(c, -330, -150, 660, 300, 40); c.stroke(); c.fillStyle = '#2a8a4a'; c.font = `900 70px ${FONT}`; c.fillText('BRAVO !', 0, -70); for (let i = 0; i < 3; i++) emoji(c, i < s ? '⭐' : '☆', -110 + i * 110, 50, i < s ? 92 : 70, 0); c.restore(); }
  if (st.res === -1) { c.save(); c.fillStyle = 'rgba(255,255,255,.95)'; rr(c, 170, 640, 660, 240, 40); c.fill(); c.strokeStyle = '#e8323c'; c.lineWidth = 8; rr(c, 170, 640, 660, 240, 40); c.stroke(); c.fillStyle = '#e8323c'; c.font = `900 50px ${FONT}`; c.fillText(st.fail || 'Raté !', 500, 720); c.font = `800 32px ${FONT}`; c.fillStyle = '#3a3f4b'; c.fillText(st.solo ? 'Touche ↺ pour réessayer' : 'Au suivant !', 500, 800); c.restore(); }
  if (st.pick) gbPick(c, st);
}
function gbPick(c, st) {
  const D = DB.grib || { lv: 1, s: {} };
  c.fillStyle = 'rgba(251,248,239,.97)'; fitFill(c, GB.H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a1a24'; c.font = `900 56px ${FONT}`; c.fillText('Choisis une énigme', 500, 210);
  for (let i = 0; i < GB_LV.length; i++) { const cx = 90 + (i % 5) * 170 + 85, cy = 300 + Math.floor(i / 5) * 180 + 80, open = i + 1 <= (D.lv || 1), s = (D.s || {})[i + 1] || 0; c.fillStyle = open ? (s ? '#e8f8ec' : '#ffffff') : '#e0e0e6'; rr(c, cx - 72, cy - 72, 144, 144, 26); c.fill(); c.strokeStyle = open ? '#3a3f4b' : '#b0b4c0'; c.lineWidth = 4; rr(c, cx - 72, cy - 72, 144, 144, 26); c.stroke(); c.fillStyle = open ? '#1a1a24' : '#a0a4b0'; c.font = `900 50px ${FONT}`; c.fillText(open ? String(i + 1) : '🔒', cx, cy - 12); if (s) { c.font = `26px ${FONT}`; c.fillText('⭐'.repeat(s), cx, cy + 44); } }
  c.fillStyle = '#3a3f4b'; rr(c, 300, 1470, 400, 100, 30); c.fill(); c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText('Retour', 500, 1520);
}
