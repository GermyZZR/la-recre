'use strict';
/* ===== Jeux à physique (moteur Matter.js) : Équilibre, Crash Cars, Chamboule-tout, Flipper =====
   L'hôte fait tourner le moteur (st._w, non transmis) et recopie les positions dans l'état partagé. */
const MT = typeof Matter !== 'undefined' ? Matter : null;
function mtWorld(g) { const e = MT.Engine.create(); e.gravity.y = g === undefined ? 1 : g; e.positionIterations = 8; e.velocityIterations = 6; return e; }
function mtStep(e, dt) { const n = Math.max(1, Math.round(dt / (1 / 120))); for (let i = 0; i < n; i++) MT.Engine.update(e, (dt / n) * 1000); }
function mtSnap(b) { return [Math.round(b.position.x * 10) / 10, Math.round(b.position.y * 10) / 10, Math.round(b.angle * 1000) / 1000]; }
function polyPath(c, verts) { c.beginPath(); verts.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]))); c.closePath(); }

/* ---------- ÉQUILIBRE ANIMAL ---------- */
const EQ_AN = [
  ['🐘', 'box', 150, 105, '#9aa7b8'], ['🦒', 'box', 60, 170, '#f2c14e'], ['🐢', 'dome', 120, 60, '#5fae5f'], ['🐧', 'box', 60, 95, '#3b4a6b'],
  ['🐍', 'box', 190, 30, '#7cc576'], ['🐷', 'circle', 50, 50, '#f4a6c0'], ['🐻', 'box', 100, 100, '#a0703f'], ['🦓', 'box', 140, 80, '#ddd'],
  ['🐸', 'circle', 40, 40, '#5fbf4f'], ['🦛', 'box', 160, 70, '#9a86a8'], ['🐊', 'box', 210, 40, '#4f8a4f'], ['🐙', 'tri', 110, 90, '#e8659a'],
];
const EQ_PL = { x: 500, y: 700, w: 780 }, EQ_GR = 905;
// supports : [nom, forme, hauteur, inclinaison maxi (°), adhérence de la planche, rappel (+ stable / − instable), description]
const EQ_SUP = [
  ['Triangle', 'tri', 190, 12, 0.9, 0, 'classique'],
  ['Boule', 'ball', 170, 22, 0.7, -2.5, 'très instable'],
  ['Bloc', 'box', 150, 7, 1.0, 4, 'stable'],
  ['Ressort', 'spring', 200, 16, 0.85, 6, 'rebondit, revient au centre'],
  ['Rondin', 'log', 160, 15, 0.6, 0, 'un peu glissant'],
  ['Glaçon', 'ice', 160, 10, 0.25, 1.5, 'très glissant'],
];
defGame({
  id: 'equilibre', vcenter: true, name: 'Équilibre animal', icon: '🐘', cat: 'physique', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#a8e063', '#56ab2f'],
  tag: 'Empile sans rien faire tomber',
  how: 'Chacun son tour, un animal arrive en haut. Fais-le glisser avec le doigt pour le placer, tourne-le avec les boutons ⟲ ⟳ à côté de lui, puis lâche-le. La planche est posée sur un support tiré au hasard (triangle, boule, bloc, ressort, rondin, glaçon) : chacun penche et glisse plus ou moins ! Celui qui fait tomber un animal perd la manche ; les autres marquent. Seul, essaie d’en empiler le plus possible.',
  round(st) {
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.held = { k: ri(0, EQ_AN.length - 1), x: 500, a: 0 }; st.bodies = []; st.state = 'aim'; st.wt = 0; st.count = 0; st._bt = rnd(1.2, 2);
    st.sup = ri(0, EQ_SUP.length - 1); // un support au hasard à chaque manche
    const [, sh, sh_h, lim, fr, kk] = EQ_SUP[st.sup], py = EQ_GR - sh_h - 13; st.py = py;
    const e = mtWorld(1), bo = { isStatic: true, friction: 0.8 }, cy = EQ_GR - sh_h / 2;
    const base = sh === 'tri' ? MT.Bodies.polygon(EQ_PL.x, EQ_GR - sh_h / 3, 3, sh_h * 2 / 3, Object.assign(bo, { angle: -Math.PI / 2 })) : sh === 'ball' || sh === 'log' ? MT.Bodies.circle(EQ_PL.x, cy, sh_h / 2, bo) : MT.Bodies.rectangle(EQ_PL.x, cy, sh === 'spring' ? 90 : sh_h, sh_h, bo);
    const plank = MT.Bodies.rectangle(EQ_PL.x, py, EQ_PL.w, 26, { friction: fr, density: 0.004, frictionStatic: fr < 0.5 ? 0.3 : 1.2, frictionAir: sh === 'spring' ? 0.005 : 0.02 });
    const pin = MT.Constraint.create({ pointA: { x: EQ_PL.x, y: py }, bodyB: plank, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 });
    const ground = MT.Bodies.rectangle(500, EQ_GR + 300, 3000, 600, { isStatic: true });
    const d = EQ_PL.w / 2 - 40, sy = py + 13 + d * Math.tan(lim * Math.PI / 180) + 20;
    const stops = [EQ_PL.x - d, EQ_PL.x + d].map((x) => MT.Bodies.rectangle(x, sy, 30, 40, { isStatic: true })); // butées invisibles : inclinaison maxi du support
    MT.Events.on(e, 'beforeUpdate', () => { if (kk) MT.Body.setAngularVelocity(plank, plank.angularVelocity - kk * plank.angle * 0.0006); }); // facteur d'équilibre du support
    MT.Composite.add(e.world, [base, plank, pin, ground, ...stops]); st._w = e; st._plank = plank; st._list = [];
    st.plank = mtSnap(plank);
  },
  mk(k, x, y, a) {
    const [, sh, w, h] = EQ_AN[k], o = { friction: 0.9, frictionStatic: 1.3, restitution: 0.02, density: 0.0016, angle: a };
    if (sh === 'circle') return MT.Bodies.circle(x, y, w / 2, o);
    if (sh === 'dome') return MT.Bodies.fromVertices(x, y, [[...Array(9)].map((_, i) => ({ x: Math.cos(Math.PI + i / 8 * Math.PI) * w / 2, y: Math.sin(Math.PI + i / 8 * Math.PI) * h }))], o) || MT.Bodies.rectangle(x, y, w, h, o);
    if (sh === 'tri') return MT.Bodies.polygon(x, y, 3, w / 1.7, Object.assign(o, { angle: a - Math.PI / 2 }));
    return MT.Bodies.rectangle(x, y, w, h, Object.assign(o, { chamfer: { radius: Math.min(w, h) * 0.2 } }));
  },
  drop(st) {
    const H = st.held, b = this.mk(H.k, H.x, 170, H.a); b.plugin = { k: H.k }; MT.Composite.add(st._w.world, b); st._list.push(b);
    st.state = 'fall'; st.wt = 0; st.count++; fx('pop');
  },
  nextTurn(st) { st.ti = (st.ti + 1) % st.order.length; st.turn = st.order[st.ti]; st.held = { k: ri(0, EQ_AN.length - 1), x: 500, a: 0 }; st.state = 'aim'; st._bt = rnd(1, 1.8); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return; // invité : rien à simuler
    mtStep(st._w, Math.min(dt, 1 / 30));
    st.plank = mtSnap(st._plank); st.bodies = st._list.map((b) => mtSnap(b).concat(b.plugin.k));
    if (st.phase !== 'play') return;
    const fell = st._list.find((b) => b.bounds.max.y > EQ_GR - 4 || b.position.y > EQ_GR); // un animal qui touche l'herbe = tombé
    if (fell && st.state !== 'over') {
      st.state = 'over'; const p = st.players[st.turn]; fx('boom');
      if (st.players.length === 1) { st.over = true; win(st, [], (st.count - 1) + ' animaux empilés !', 3); return; }
      win(st, st.players.filter((q) => q !== p).map((q) => q.seat), pname(st, p.seat) + ' fait tout tomber !', 3); return;
    }
    if (st.state === 'fall') { st.wt += dt; const calm = st._list.every((b) => b.speed < 0.25 && Math.abs(b.angularSpeed) < 0.02) && Math.abs(st._plank.angularSpeed) < 0.01; if ((calm && st.wt > 1.2) || st.wt > 5) this.nextTurn(st); return; }
    const p = st.players[st.turn], H = st.held;
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) { H.x = lerp(H.x, H.tx || 500, 0.05); return; }
      if (H.tx === undefined) { // compense la pente : pose du côté qui remonte
        const ang = st._plank.angle, er = [0, 120, 60, 25][p.bot]; H.tx = clamp(EQ_PL.x - ang * 1900 + rnd(-er, er), EQ_PL.x - 300, EQ_PL.x + 300); H.a = EQ_AN[H.k][1] === 'box' && EQ_AN[H.k][3] > EQ_AN[H.k][2] * 1.5 && p.bot >= 2 ? Math.PI / 2 : 0; st._bt = 0.8; return;
      }
      this.drop(st); return;
    }
    for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== p.seat) continue;
      if (ev.ty === 'd') {
        const [l, r] = this.rotBtns(H); if (dist(ev.x, ev.y, l[0], l[1]) < 58) { H.a -= Math.PI / 4; fx('tick'); continue; }
        if (dist(ev.x, ev.y, r[0], r[1]) < 58) { H.a += Math.PI / 4; fx('tick'); continue; }
        st._grab = ev.id; st._gdx = Math.abs(ev.x - H.x) < 120 && Math.abs(ev.y - 170) < 140 ? H.x - ev.x : 0; H.x = clamp(ev.x + st._gdx, 80, 920);
      } else if (ev.ty === 'm' && st._grab === ev.id) H.x = clamp(ev.x + (st._gdx || 0), 80, 920);
      else if (ev.ty === 'u' && st._grab === ev.id) { st._grab = null; this.drop(st); return; }
      else if (ev.ty === 'kd') { const a = String(ev.id).split(':')[1]; if (a === 'left') H.x = clamp(H.x - 40, 80, 920); else if (a === 'right') H.x = clamp(H.x + 40, 80, 920); else if (a === 'jump') H.a += Math.PI / 4; else if (a === 'act') { this.drop(st); return; } }
    }
  },
  rotBtns(H) { const w = Math.max(EQ_AN[H.k][2], EQ_AN[H.k][3]) / 2 + 70; return [[H.x - w, 170], [H.x + w, 170]]; },
  animal(c, k, x, y, a, alpha) {
    const [e, sh, w, h, col] = EQ_AN[k]; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = alpha || 1;
    c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
    if (sh === 'circle') { c.beginPath(); c.arc(0, 0, w / 2, 0, TAU); c.fill(); c.stroke(); }
    else if (sh === 'dome') { c.beginPath(); c.ellipse(0, h * 0.42, w / 2, h, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
    else if (sh === 'tri') { const r = w / 1.7; c.beginPath(); for (let i = 0; i < 3; i++) { const t = -Math.PI / 2 + i * TAU / 3; i ? c.lineTo(Math.cos(t) * r, Math.sin(t) * r) : c.moveTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); c.fill(); c.stroke(); }
    else { rr(c, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.2); c.fill(); c.stroke(); }
    const es = sh === 'circle' ? w * 0.7 : sh === 'tri' ? w / 1.7 * 0.8 : sh === 'dome' ? Math.min(w * 0.55, h * 0.8) : Math.min(w, h) * 0.78; emoji(c, e, 0, sh === 'dome' ? h * 0.02 : 0, es, 0); c.restore();
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#e9f7d8'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = '#7cb35a'; c.fillRect(0, EQ_GR, 1000, 1000 - EQ_GR + (E.OY || 0)); c.fillStyle = '#5f9a40'; c.fillRect(0, EQ_GR, 1000, 8);
    if (!st.plank || st.sup === undefined) return;
    const [nm, sh, h, , , , ds] = EQ_SUP[st.sup], X = EQ_PL.x, cy = EQ_GR - h / 2;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(X, EQ_GR + 4, h * 0.6, 12, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.35)';
    if (sh === 'tri') { c.fillStyle = '#8a6a4a'; c.beginPath(); c.moveTo(X, EQ_GR - h); c.lineTo(X - h * 0.6, EQ_GR); c.lineTo(X + h * 0.6, EQ_GR); c.closePath(); c.fill(); c.stroke(); }
    else if (sh === 'ball') { const gg = c.createRadialGradient(X - h * 0.15, cy - h * 0.15, 5, X, cy, h / 2); gg.addColorStop(0, '#ff8a8a'); gg.addColorStop(1, '#c0392b'); c.fillStyle = gg; c.beginPath(); c.arc(X, cy, h / 2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X, cy, h * 0.17, 0, TAU); c.fill(); }
    else if (sh === 'box') { c.fillStyle = '#6d7b8a'; rr(c, X - h / 2, EQ_GR - h, h, h, 12); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.strokeRect(X - h / 2 + 18, EQ_GR - h + 18, h - 36, h - 36); }
    else if (sh === 'spring') { c.fillStyle = '#555'; rr(c, X - 60, EQ_GR - 22, 120, 22, 6); c.fill(); c.strokeStyle = '#b8c2cc'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); const n = 7; for (let i = 0; i <= n; i++) { const y = EQ_GR - 22 - i * (h - 22) / n, x = i === 0 || i === n ? X : X + (i % 2 ? 42 : -42); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    else if (sh === 'log') { c.fillStyle = '#9a6a3a'; c.beginPath(); c.arc(X, cy, h / 2, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#c99a62'; c.lineWidth = 4; for (const r of [0.33, 0.22, 0.1]) { c.beginPath(); c.arc(X, cy, h * r, 0, TAU); c.stroke(); } }
    else { c.fillStyle = 'rgba(170,225,255,.85)'; rr(c, X - h / 2, EQ_GR - h, h, h, 22); c.fill(); c.strokeStyle = '#7cc4ee'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, X - h / 2 + 16, EQ_GR - h + 14, h * 0.35, 18, 9); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, 250, EQ_GR + 22, 500, 56, 28); c.fill(); c.fillStyle = '#203040'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Support : ' + nm + ' · ' + ds, 500, EQ_GR + 50);
    const [px, py, pa] = st.plank; c.save(); c.translate(px, py); c.rotate(pa); c.fillStyle = EQ_SUP[st.sup][4] < 0.5 ? '#bfe3f5' : '#c8955a'; rr(c, -EQ_PL.w / 2, -13, EQ_PL.w, 26, 8); c.fill(); c.strokeStyle = '#7a5530'; c.lineWidth = 4; c.stroke(); c.restore();
    for (const [x, y, a, k] of st.bodies || []) this.animal(c, k, x, y, a);
    const p = st.players[st.turn];
    if (st.state === 'aim' && st.held && st.phase === 'play') {
      const H = st.held; c.strokeStyle = 'rgba(0,0,0,.15)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(H.x, 230); c.lineTo(H.x, (st.py || 700) - 20); c.stroke(); c.setLineDash([]);
      this.animal(c, H.k, H.x, 170, H.a, 0.9);
      if (!p.bot) this.rotBtns(H).forEach(([x, y], i) => { c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i ? '⟳' : '⟲', x, y + 3); });
    }
    say(c, (p.bot ? '🤖 ' : p.emo + ' ') + p.name + (st.state === 'aim' ? (p.bot ? ' place un animal…' : ' : glisse, tourne, lâche') : '') + ' · ' + st.count + ' animaux', -460, 28, '#203040', { single: true, noStroke: true });
  },
});

/* ---------- CRASH CARS (voitures et motos) ---------- */
const CC_KIND = [['Voiture', 1.0, 160, 40, 30], ['Moto', 0.7, 125, 30, 34], ['Monster', 1.3, 170, 54, 42]];
function ccGround() { // arène en cuvette avec bosses
  const pts = []; for (let i = 0; i <= 40; i++) { const x = i * 40, y = 800 - Math.pow((x - 800) / 800, 2) * 330 + Math.sin(i * 0.9) * 14; pts.push([x, y]); }
  return pts;
}
defGame({
  id: 'crashcars', name: 'Crash cars', icon: '🏎️', cat: 'physique', min: 2, max: 2, target: 3, orient: 'landscape', board: [1600, 900], input: 'raw', noCorners: true, fixedView: true,
  grad: ['#ff512f', '#dd2476'],
  tag: 'Écrase la tête de l’autre pilote',
  how: 'Voitures, motos ou monster trucks dans une arène en cuvette. Chacun a deux boutons dans son coin : AVANT pour foncer, ARRIÈRE pour reculer (aucun bouton : tu roules en roue libre). Le but : toucher la TÊTE de l’autre pilote avec ton véhicule (roues, carrosserie…), sans te faire toucher la tienne ! On peut se retourner, faire des sauts et des loopings. 3 points pour gagner.',
  round(st) {
    const e = mtWorld(1.1); st._w = e; const G = ccGround(); st.ground = G;
    const parts = []; for (let i = 0; i < G.length - 1; i++) { const [x1, y1] = G[i], [x2, y2] = G[i + 1], L = Math.hypot(x2 - x1, y2 - y1); parts.push(MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2 + 30, L + 4, 60, { isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), friction: 1 })); }
    const slick = { isStatic: true, friction: 0, restitution: 0.4 }; // murs glissants : on ne grimpe pas aux murs
    parts.push(MT.Bodies.rectangle(-30, 300, 60, 1400, slick), MT.Bodies.rectangle(1630, 300, 60, 1400, slick), MT.Bodies.rectangle(800, -40, 1700, 60, slick));
    MT.Composite.add(e.world, parts);
    st._v = st.players.map((p, i) => this.vehicle(e, i, ri(0, 2))); st.v = []; st.t = 0; st.hit = null;
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const [a, b] of [[pr2.bodyA, pr2.bodyB], [pr2.bodyB, pr2.bodyA]]) { if (a.plugin && a.plugin.head !== undefined && b.plugin && b.plugin.car !== undefined && b.plugin.car !== a.plugin.head) st._hits = (st._hits || []).concat(a.plugin.head); } });
  },
  btns(i) { // boutons de chaque pilote : [x, y, w, h, sens]
    return i === 0 ? [[20, 730, 200, 150, -1], [240, 730, 200, 150, 1]] : [[1160, 730, 200, 150, 1], [1380, 730, 200, 150, -1]];
  },
  ctl(st, i) { let m = 0; for (const k in st._ptr || {}) { const q = st._ptr[k]; if (q.i === i) m = q.m; } return m; },
  vehicle(e, i, kind) {
    const [, sc, W, R, H] = CC_KIND[kind], x = i ? 1250 : 350, y = 380, dir = i ? -1 : 1, grp = MT.Body.nextGroup(true);
    const body = MT.Bodies.rectangle(x, y, W, H, { collisionFilter: { group: grp }, density: 0.002 * sc, chamfer: { radius: 8 }, friction: 0.6 }); body.plugin = { car: i };
    const head = MT.Bodies.circle(x - dir * 10, y - H / 2 - 22, 17, { collisionFilter: { group: grp }, density: 0.0005 }); head.plugin = { head: i };
    const w1 = MT.Bodies.circle(x - W * 0.36, y + H / 2, R, { collisionFilter: { group: grp }, friction: 1.4, density: 0.0016 * sc }), w2 = MT.Bodies.circle(x + W * 0.36, y + H / 2, R, { collisionFilter: { group: grp }, friction: 1.4, density: 0.0016 * sc });
    w1.plugin = { car: i }; w2.plugin = { car: i };
    const sus = (w, ox) => MT.Constraint.create({ bodyA: body, pointA: { x: ox, y: H / 2 }, bodyB: w, stiffness: 0.35, damping: 0.12, length: 4 });
    const neck = MT.Constraint.create({ bodyA: body, pointA: { x: -dir * 10, y: -H / 2 }, bodyB: head, pointB: { x: 0, y: 15 }, stiffness: 0.9, length: 4 });
    const neck2 = MT.Constraint.create({ bodyA: body, pointA: { x: -dir * 10 + 14, y: -H / 2 }, bodyB: head, stiffness: 0.6, length: 34 });
    MT.Composite.add(e.world, [body, head, w1, w2, sus(w1, -W * 0.36), sus(w2, W * 0.36), neck, neck2]);
    return { body, head, w1, w2, kind, dir, W, H, R };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    st._ptr = st._ptr || {};
    for (const ev of raw || []) {
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'kd' || ev.ty === 'ku') { const a = String(ev.id).split(':')[1], i = ev.seat >= 0 ? ev.seat : 0; if (ev.ty === 'ku') delete st._ptr['k' + a + i]; else if (a === 'left' || a === 'right') st._ptr['k' + a + i] = { i, m: (a === 'right') === (i === 0) ? 1 : -1 }; continue; }
      if (ev.ty === 'u') { delete st._ptr[key]; continue; }
      if (ev.ty === 'd' || ev.ty === 'm') { let hit = null; for (let i = 0; i < 2; i++) { if (ev.seat >= 0 && ev.seat !== st.players[i].seat) continue; for (const [x, y, w, h, m] of this.btns(i)) if (ev.x > x - 20 && ev.x < x + w + 20 && ev.y > y - 60 && ev.y < y + h + 20) hit = { i, m }; } if (hit) st._ptr[key] = hit; else if (ev.ty === 'd') delete st._ptr[key]; }
    }
    if (st.phase === 'play') {
      st.t += dt;
      st._v.forEach((v, i) => {
        const p = st.players[i]; let m = this.ctl(st, i);
        if (p.bot) { const o = st._v[1 - i], mine = v.body.position, oh = o.head.position, toward = Math.sign(oh.x - mine.x); p._t = (p._t || 0) - dt; if (p._t <= 0) { p._go = Math.sign(Math.cos(v.body.angle) * v.dir) === toward ? Math.random() < 0.85 : Math.random() < 0.3; p._t = rnd(0.2, [0, 0.9, 0.6, 0.35][p.bot]); } m = p._go ? 1 : -1; }
        const sp = (m > 0 ? 0.42 : m < 0 ? -0.3 : 0) * (v.kind === 1 ? 1.15 : 1);
        for (const w of [v.w1, v.w2]) MT.Body.setAngularVelocity(w, lerp(w.angularVelocity, sp * v.dir, m ? 0.2 : 0.03));
        if (m <= 0) MT.Body.setAngularVelocity(v.body, v.body.angularVelocity * 0.98);
      });
    }
    mtStep(st._w, Math.min(dt, 1 / 30));
    st.v = st._v.map((v) => ({ k: v.kind, d: v.dir, b: mtSnap(v.body), h: mtSnap(v.head), w1: mtSnap(v.w1), w2: mtSnap(v.w2), W: v.W, H: v.H, R: v.R }));
    if (st.phase !== 'play') return;
    if (st._hits && st._hits.length) {
      const lost = [...new Set(st._hits)]; st._hits = [];
      if (lost.length === 1) { const w = st.players[1 - lost[0]]; win(st, [w.seat], pname(st, w.seat) + ' écrase la tête de ' + st.players[lost[0]].name + ' !', 2.4); fx('boom'); return; }
    }
    if (st.t > 45) win(st, [], 'Temps écoulé : personne ne marque', 2);
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#ff9a5a'); g.addColorStop(1, '#ffd6a0'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    { const sg = c.createRadialGradient(1250, 220, 10, 1250, 220, 220); sg.addColorStop(0, 'rgba(255,255,220,1)'); sg.addColorStop(0.25, 'rgba(255,230,150,.8)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = sg; c.fillRect(1000, 0, 500, 450); }
    c.fillStyle = 'rgba(120,40,20,.25)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 220 - 60, 560); c.lineTo(i * 220 + 60, 380 + (i % 3) * 40); c.lineTo(i * 220 + 180, 560); c.fill(); }
    c.fillStyle = 'rgba(90,30,10,.3)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 300 - 100, 600); c.lineTo(i * 300 + 50, 460 + (i % 2) * 50); c.lineTo(i * 300 + 220, 600); c.fill(); }
    if (st.ground) { c.fillStyle = '#6b4a2e'; c.beginPath(); c.moveTo(0, 900); st.ground.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(1600, 900); c.closePath(); c.fill(); c.strokeStyle = '#3e2a18'; c.lineWidth = 8; c.beginPath(); st.ground.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    (st.v || []).forEach((v, i) => {
      const col = SEATS[st.players[i].seat];
      for (const w of [v.w1, v.w2]) { c.save(); c.translate(w[0], w[1]); c.rotate(w[2]); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(0, 0, v.R, 0, TAU); c.fill(); c.fillStyle = '#bbb'; c.beginPath(); c.arc(0, 0, v.R * 0.45, 0, TAU); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 4; c.beginPath(); c.moveTo(-v.R * 0.45, 0); c.lineTo(v.R * 0.45, 0); c.stroke(); c.restore(); }
      c.save(); c.translate(v.b[0], v.b[1]); c.rotate(v.b[2]); c.scale(v.d, 1);
      if (v.k === 1) { c.fillStyle = col.c; c.beginPath(); c.moveTo(-v.W / 2, v.H / 2); c.lineTo(-v.W / 2 + 10, -v.H / 2); c.lineTo(v.W / 2, -v.H / 4); c.lineTo(v.W / 2, v.H / 2); c.closePath(); c.fill(); }
      else { c.fillStyle = col.c; rr(c, -v.W / 2, -v.H / 2, v.W, v.H, 10); c.fill(); c.fillStyle = 'rgba(200,240,255,.8)'; rr(c, v.W * 0.05, -v.H / 2 + 5, v.W * 0.3, v.H * 0.45, 5); c.fill(); c.fillStyle = col.d; c.fillRect(-v.W / 2, v.H * 0.1, v.W, 6); }
      c.restore();
      c.save(); c.translate(v.h[0], v.h[1]); c.rotate(v.h[2]); c.fillStyle = col.d; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,240,255,.9)'; rr(c, v.d > 0 ? 0 : -14, -7, 14, 10, 4); c.fill(); c.restore();
      emoji(c, st.players[i].bot ? '🤖' : st.players[i].emo, v.h[0], v.h[1] - 44, 30, 0);
    });
    if (st.phase === 'play' && st.t !== undefined) say(c, '⏱ ' + Math.max(0, Math.ceil(45 - st.t)), -400, 34, '#fff', { box: 'rgba(0,0,0,.3)' });
    st.players.forEach((p, i) => { if (p.bot || (E.mode !== 'local' && E.mySeat !== p.seat)) return; const m = this.ctl(st, i); for (const [x, y, w, h, d] of this.btns(i)) { const on = m === d; c.fillStyle = on ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, y, w, h, 28); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const fwd = d > 0; c.fillText(fwd ? 'AVANT' : 'ARRIÈRE', x + w / 2, y + h / 2 + 22); c.font = `900 50px ${FONT}`; c.fillText((i === 0) === fwd ? '▶' : '◀', x + w / 2, y + h / 2 - 22); } });
  },
});

/* ---------- CHAMBOULE-TOUT ---------- */
const SL = { x: 260, y: 600, max: 170 }, SL_KIND = ['mouton', 'trio', 'belier', 'petard'], SL_EMO = { mouton: '🐑', trio: '🐑', belier: '🐏', petard: '🧨' };
defGame({
  id: 'chamboule', name: 'Catapulte à moutons', icon: '🐑', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', fixedView: true, orient: 'landscape', board: [1600, 900], layout: 'full',
  grad: ['#f7971e', '#6b2a8a'],
  tag: 'Tire l’élastique, renverse les loups',
  how: 'Des loups 🐺 se cachent dans leur château. Pose le doigt sur le mouton du lance-pierre, tire vers l’arrière comme un élastique (les points montrent la trajectoire) et lâche ! 4 moutons par tour, chacun avec son pouvoir : TOUCHE l’écran pendant son vol pour l’activer. 🐑 Mouton simple · 🐑🐑🐑 Trio : se sépare en trois · 🐏 Bélier : fonce tout droit, très lourd · 🧨 Mouton pétard : explose (tout seul après l’impact, ou quand tu touches). Loup éliminé = 100 points, bloc cassé = 10, bonus si tous les loups tombent avant la fin. 2 tours chacun.',
  round(st) { st.order = plOrder(st); st.ti = 0; st.end = 0; st.turn = st.order[0]; st.players.forEach((p) => (p.pts = 0)); st.seed = ri(1, 1e6); this.setup(st); },
  rng(st) { st._rs = (st._rs * 16807) % 2147483647; return st._rs / 2147483647; },
  setup(st) {
    const e = mtWorld(1); st._w = e; st.n = 0; st.wt = 0; st.fb = null; st._bt = rnd(1.2, 2); st.fx = []; st.tp = 0; st.shooting = false; st._rs = st.seed + st.end * 7919;
    const ground = MT.Bodies.rectangle(800, 870, 2600, 100, { isStatic: true, friction: 0.8 }), hill = MT.Bodies.rectangle(170, 760, 300, 140, { isStatic: true });
    st._bl = []; st._k = [];
    const MAT = { b: [0.0012, 60, 0.6], p: [0.004, 140, 0.8], v: [0.0009, 22, 0.3] }; // bois, pierre, verre : densité, solidité, friction
    const blk = (x, y, w, h, m) => { const [d, hp, fr] = MAT[m], b = MT.Bodies.rectangle(x, y, w, h, { density: d, friction: fr, restitution: 0.05 }); b.plugin = { m, hp, hp0: hp, w, h }; st._bl.push(b); return b; };
    const king = (x, y) => { const b = MT.Bodies.circle(x, y, 28, { density: 0.0012, friction: 0.6 }); b.plugin = { king: 1, hp: 40 }; st._k.push(b); };
    // château : 2 ou 3 tours côte à côte, de 2 à 4 étages
    const R = () => this.rng(st), towers = 2 + (R() < 0.5 ? 1 : 0), x0 = 1020, span = towers === 3 ? 170 : 230;
    for (let t = 0; t < towers; t++) {
      const cx = x0 + t * span, floors = 2 + Math.floor(R() * 3); let y = 820;
      for (let f = 0; f < floors; f++) {
        const m = f === 0 ? 'p' : R() < 0.35 ? 'v' : R() < 0.5 ? 'p' : 'b', ph = 110 + Math.floor(R() * 3) * 10;
        blk(cx - 60, y - ph / 2, 24, ph, m); blk(cx + 60, y - ph / 2, 24, ph, m); y -= ph;
        blk(cx, y - 11, 170, 22, f % 2 ? 'b' : 'p'); y -= 22;
        if (R() < 0.6 || f === floors - 1) king(cx, y + 22 + ph / 2 + (f === floors - 1 ? -ph / 2 - 50 : 0));
      }
      if (R() < 0.6) { blk(cx - 40, y - 30, 30, 60, 'v'); blk(cx + 40, y - 30, 30, 60, 'v'); }
    }
    if (towers === 2 && R() < 0.7) { blk(x0 + span / 2, 600, 120, 22, 'b'); king(x0 + span / 2, 560); }
    MT.Composite.add(e.world, [ground, hill, ...st._bl, ...st._k]); st._balls = []; st.balls = []; st.pull = null;
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) { const a = pr2.bodyA, b = pr2.bodyB, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y), m = (a.mass + b.mass) || 1, imp = v * Math.min(8, (a.isStatic || b.isStatic ? Math.max(a.mass || 0, b.mass || 0) : Math.min(a.mass, b.mass)) * 2) * (a.plugin.ball || b.plugin.ball ? 3 : 1); void m; for (const x of [a, b]) if (x.plugin && x.plugin.hp !== undefined && imp > 2) x.plugin.hp -= imp; } });
    this.snap(st);
  },
  snap(st) { st.bl = st._bl.map((b) => [...mtSnap(b), b.plugin.w, b.plugin.h, b.plugin.m, Math.round(b.plugin.hp / b.plugin.hp0 * 10) / 10]); st.kg = st._k.map(mtSnap); st.balls = st._balls.map((b) => [...mtSnap(b), b.plugin.kind]); },
  flickSeat(st) { return turnSeat(st); },
  launch(st, vx, vy) {
    const kind = SL_KIND[st.n], heavy = kind === 'belier', b = MT.Bodies.circle(SL.x, SL.y, heavy ? 34 : 30, { density: heavy ? 0.045 : 0.018, restitution: 0.3, friction: 0.5 });
    b.plugin = { ball: 1, kind, bomb: kind === 'petard' }; MT.Composite.add(st._w.world, b); MT.Body.setVelocity(b, { x: vx, y: vy });
    st._balls = [b]; st.used = false; st.n++; st.wt = 0; st.shooting = true; st.boomT = kind === 'petard' ? -1 : null; st.pull = null; fx('swish');
  },
  power(st) { // pouvoir activé en touchant l'écran pendant le vol
    const b = st._balls[0]; if (!b || st.used || st.wt > 3) return; st.used = true; const k = b.plugin.kind;
    if (k === 'trio') { for (const da of [-0.22, 0.22]) { const v = b.velocity, a = Math.atan2(v.y, v.x) + da, sp = Math.hypot(v.x, v.y), c2 = MT.Bodies.circle(b.position.x, b.position.y, 24, { density: 0.014, restitution: 0.3 }); c2.plugin = { ball: 1, kind: 'mouton' }; MT.Composite.add(st._w.world, c2); MT.Body.setVelocity(c2, { x: Math.cos(a) * sp, y: Math.sin(a) * sp }); st._balls.push(c2); } fx('pop'); }
    else if (k === 'belier') { const v = b.velocity, sp = Math.hypot(v.x, v.y) || 1; MT.Body.setVelocity(b, { x: v.x / sp * Math.max(30, sp * 1.8), y: v.y / sp * Math.max(30, sp * 1.8) * 0.6 }); fx('whistle'); }
    else if (k === 'petard') this.explode(st, b);
    else st.used = false;
  },
  explode(st, ball) {
    const x = ball.position.x, y = ball.position.y;
    for (const b of st._bl.concat(st._k)) { const dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy); if (d < 210) { const f = (1 - d / 210); MT.Body.applyForce(b, b.position, { x: dx / (d || 1) * f * 0.06 * b.mass * 24, y: (dy / (d || 1) - 0.5) * f * 0.06 * b.mass * 24 }); b.plugin.hp -= f * 70; } }
    st.fx.push({ x, y, t: 0.6, big: 1 }); fx('boom'); MT.Composite.remove(st._w.world, ball); st._balls = st._balls.filter((q) => q !== ball);
  },
  score(st) { // blocs cassés et rois éliminés
    let pts = 0;
    for (const b of st._bl.slice()) if (b.plugin.hp <= 0 || b.position.y > 950) { st.fx.push({ x: b.position.x, y: b.position.y, t: 0.4, m: b.plugin.m }); MT.Composite.remove(st._w.world, b); st._bl.splice(st._bl.indexOf(b), 1); pts += 10; fx(b.plugin.m === 'v' ? 'pop' : 'knock'); }
    for (const k of st._k.slice()) if (k.plugin.hp <= 0 || k.position.y > 790 || k.position.x > 1650) { st.fx.push({ x: k.position.x, y: k.position.y, t: 0.8, king: 1 }); MT.Composite.remove(st._w.world, k); st._k.splice(st._k.indexOf(k), 1); pts += 100; fx('goal'); }
    return pts;
  },
  botShot(st) { // essaie des tirs dans un monde vide pour viser un roi
    const lv = st.players[st.turn].bot, tg = st._k.length ? pick(st._k).position : { x: 1150, y: 600 }; let best = null;
    const e = mtWorld(1);
    for (let a = -1.25; a <= -0.05; a += 0.1) for (let pw = 0.45; pw <= 1.25; pw += 0.1) {
      const b = MT.Bodies.circle(SL.x, SL.y, 30, { density: 0.02 }); MT.Composite.add(e.world, b); MT.Body.setVelocity(b, { x: Math.cos(a) * pw * 38, y: Math.sin(a) * pw * 38 });
      let dmin = 1e9; for (let i = 0; i < 90; i++) { mtStep(e, 1 / 30); const d = Math.hypot(b.position.x - tg.x, b.position.y - tg.y); if (d < dmin) dmin = d; if (b.position.y > 900) break; }
      MT.Composite.remove(e.world, b); if (!best || dmin < best.d) best = { a, pw, d: dmin };
    }
    const er = [0, 0.09, 0.045, 0.02][lv], a = best.a + rnd(-er, er), pw = best.pw * (1 + rnd(-er, er)); return [Math.cos(a) * pw * 38, Math.sin(a) * pw * 38];
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    mtStep(st._w, Math.min(dt, 1 / 30)); for (const f of st.fx) f.t -= dt; st.fx = st.fx.filter((f) => f.t > 0);
    if (st.phase !== 'play') { this.snap(st); return; }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const p = st.players[st.turn]; const got = this.score(st); if (got) { st.tp += got; p.pts += got; st.fb = { lab: '+' + got, t: 0.8 }; }
    const b0 = st._balls[0];
    if (b0 && b0.plugin.bomb) { if (st.boomT < 0 && (b0.speed < 18 && st.wt > 0.25 && (b0.position.x > 900 || b0.position.y > 780))) st.boomT = 0.35; if (st.boomT > 0) { st.boomT -= dt; if (st.boomT <= 0) this.explode(st, b0); } }
    // commandes : tirer l'élastique, puis toucher pendant le vol pour le pouvoir
    for (const ev of raw || []) {
      if (ev.ty[0] === 'k' || (ev.seat >= 0 && ev.seat !== p.seat) || p.bot) continue;
      if (st.shooting) { if (ev.ty === 'd') this.power(st); continue; }
      if (ev.ty === 'd' && dist(ev.x, ev.y, SL.x, SL.y) < 230) st.pull = { id: ev.id, x: SL.x, y: SL.y };
      else if (ev.ty === 'm' && st.pull && st.pull.id === ev.id) { const dx = ev.x - SL.x, dy = ev.y - SL.y, L = Math.hypot(dx, dy), k = L > SL.max ? SL.max / L : 1; st.pull.x = SL.x + dx * k; st.pull.y = SL.y + dy * k; }
      else if (ev.ty === 'u' && st.pull && st.pull.id === ev.id) { const dx = SL.x - st.pull.x, dy = SL.y - st.pull.y; st.pull = null; if (Math.hypot(dx, dy) > 25) this.launch(st, dx / SL.max * 40, dy / SL.max * 40); }
    }
    if (p.bot && st.shooting && !st.used && b0 && st.wt > (st._pw || 0.6) && b0.plugin.kind !== 'mouton') this.power(st);
    this.snap(st);
    if (st.shooting) {
      st.wt += dt; const ballDone = st._balls.every((b) => b.speed < 0.6 || b.position.x > 1700 || b.position.y > 900), still = st._bl.every((b) => b.speed < 0.4) && st._k.every((b) => b.speed < 0.4);
      if (!(ballDone && still && st.wt > 1.2) && st.wt < 6) return;
      const bomb = st._balls.find((b) => b.plugin.bomb); if (bomb) { this.explode(st, bomb); st.wt = 0; return; }
      for (const b of st._balls) MT.Composite.remove(st._w.world, b); st._balls = [];
      st.shooting = false;
      if (st.n >= SL_KIND.length || !st._k.length) {
        if (!st._k.length && st.n < SL_KIND.length) { const bonus = (SL_KIND.length - st.n) * 50; p.pts += bonus; st.tp += bonus; }
        st.fb = { lab: p.name + ' : ' + st.tp + ' points' + (!st._k.length ? ' · tous les loups !' : ''), t: 2.2 }; fx(st._k.length ? 'pop' : 'win');
        st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; }
        if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; }
        st.turn = st.order[st.ti]; const keep = st.fb; this.setup(st); st.fb = keep;
      }
      return;
    }
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const [vx, vy] = this.botShot(st); st._pw = rnd(0.45, 0.9); this.launch(st, vx, vy); st._bt = rnd(1, 1.6); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#6ec6ff'); g.addColorStop(1, '#d9f1ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { const x = 150 + i * 330, y = 110 + (i % 2) * 60; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.arc(x + 42, y - 14, 46, 0, TAU); c.arc(x + 88, y, 36, 0, TAU); c.fill(); }
    c.fillStyle = '#6aa84f'; c.fillRect(0, 820, 1600, 80); c.fillStyle = '#7d5a3c'; c.fillRect(0, 845, 1600, 60); c.fillStyle = '#6aa84f'; rr(c, 20, 690, 300, 150, 30); c.fill();
    const COL = { b: ['#c98b4f', '#8a5a2b'], p: ['#9aa3ad', '#5e6670'], v: ['rgba(170,225,255,.7)', '#5aa9d6'] };
    for (const [x, y, a, w, h, m, hp] of st.bl || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = COL[m][0]; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = COL[m][1]; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h); if (m === 'b') { c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; for (let k = -h / 2 + 12; k < h / 2; k += 16) { c.beginPath(); c.moveTo(-w / 2, k); c.lineTo(w / 2, k); c.stroke(); } } if (hp < 0.55) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.3, -h * 0.3); c.lineTo(0, 0); c.lineTo(w * 0.2, h * 0.35); c.moveTo(0, 0); c.lineTo(w * 0.35, -h * 0.1); c.stroke(); } c.restore(); }
    for (const [x, y, a] of st.kg || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#7d7f8a'; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill(); c.restore(); emoji(c, '🐺', x, y, 56, a); }
    for (const f of st.fx) { const k = f.t; if (f.big) { c.fillStyle = `rgba(255,${150 + 100 * k | 0},40,${k})`; c.beginPath(); c.arc(f.x, f.y, 60 + (1 - k / 0.6) * 200, 0, TAU); c.fill(); emoji(c, '💥', f.x, f.y, 160, 0); } else if (f.king) emoji(c, '⭐', f.x, f.y - (0.8 - k) * 120, 50, 0); else { c.fillStyle = f.m === 'v' ? 'rgba(170,225,255,.8)' : f.m === 'p' ? '#888' : '#a0703f'; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.fillRect(f.x + Math.cos(a) * (0.4 - k) * 160, f.y + Math.sin(a) * (0.4 - k) * 160, 12, 12); } } }
    for (const [x, y, a, k] of st.balls || []) emoji(c, SL_EMO[k], x, y, k === 'belier' ? 76 : k === 'mouton' && (st.balls || []).length > 1 ? 54 : 66, a);
    if (!st.order) return;
    const p = st.players[st.turn], P = st.pull, px = P ? P.x : SL.x, py = P ? P.y : SL.y, armed = !st.shooting && st.n < SL_KIND.length;
    // fourche arrière, élastique, projectile, fourche avant
    c.strokeStyle = '#6b3f1d'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(SL.x, 820); c.lineTo(SL.x, SL.y + 70); c.lineTo(SL.x - 34, SL.y - 30); c.stroke();
    if (armed) { c.strokeStyle = '#4a2a14'; c.lineWidth = 9; c.beginPath(); c.moveTo(SL.x - 34, SL.y - 30); c.lineTo(px - 10, py); c.stroke(); }
    if (P) { const vx = (SL.x - P.x) / SL.max * 40, vy = (SL.y - P.y) / SL.max * 40; let x = SL.x, y = SL.y, ux = vx, uy = vy; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 24; i++) { for (let k = 0; k < 2; k++) { x += ux; y += uy; uy += 0.55; } c.beginPath(); c.arc(x, y, 7 - i * 0.22, 0, TAU); c.fill(); } }
    if (armed) emoji(c, SL_EMO[SL_KIND[st.n]], px, py, 70, 0);
    if (armed) { c.strokeStyle = '#4a2a14'; c.lineWidth = 9; c.beginPath(); c.moveTo(SL.x + 34, SL.y - 30); c.lineTo(px + 10, py); c.stroke(); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 22; c.beginPath(); c.moveTo(SL.x, SL.y + 70); c.lineTo(SL.x + 34, SL.y - 30); c.stroke();
    if (armed && !P && !p.bot) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 60, 470, 420, 56, 28); c.fill(); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Tire le mouton vers l’arrière, puis lâche', 270, 499); }
    if (st.shooting && !st.used && st.balls && st.balls[0] && st.balls[0][3] !== 'mouton' && !p.bot) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 560, 830, 480, 56, 28); c.fill(); c.fillStyle = '#ffe08a'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('👆 Touche l’écran : pouvoir !', 800, 859); }
    for (let i = st.n + 1; i < SL_KIND.length; i++) emoji(c, SL_EMO[SL_KIND[i]], 60 + (i - st.n - 1) * 70, 860, 52, 0);
    const n = st.players.length; st.players.forEach((q, i) => { const x = 800 - (n - 1) * 130 + i * 260, act = i === st.turn; c.fillStyle = act ? SEATS[q.seat].c : 'rgba(0,0,0,.4)'; rr(c, x - 115, 20, 230, 60, 30); c.fill(); emoji(c, q.bot ? '🤖' : q.emo, x - 80, 50, 34, 0); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(q.pts, x - 50, 52); });
    say(c, 'Tour ' + (st.end + 1) + '/2 · ' + 'mouton ' + Math.min(SL_KIND.length, st.n + (st.shooting ? 0 : 1)) + '/' + SL_KIND.length + ' · loups restants : ' + (st.kg || []).length, -330, 28, '#203040', { single: true, noStroke: true });
    if (st.fb) say(c, st.fb.lab, -170, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- FLIPPER (plein écran, table détaillée) ---------- */
/* table de référence 1000 × 1750, mise à l'échelle de l'écran ; le centre du plateau est à x = 465 (couloir du lanceur à droite) */
const FP = { lx: 300, rx: 630, y: 1560, L: 140, H: 1750, cx: 465 };
const FP_BUMP = [[360, 560, 50], [570, 560, 50], [465, 725, 50]];
/* rampes : entrée (capteur) puis trajet surélevé, sortie dans le couloir opposé au-dessus d'un flipper */
const FP_RAMP = [
  { e: [228, 652], pts: [[228, 652], [205, 380], [330, 190], [600, 175], [785, 330], [832, 700], [832, 1100], [815, 1395]], out: [-6, 5], col: '#4dd2ff' },
  { e: [702, 652], pts: [[702, 652], [725, 380], [600, 190], [330, 175], [145, 330], [98, 700], [98, 1100], [115, 1395]], out: [6, 5], col: '#ff7a2e' },
];
function fpPath(pts, t) { /* Catmull-Rom le long des points */
  const n = pts.length - 1, f = clamp(t, 0, 0.9999) * n, i = Math.floor(f), u = f - i, P = (k) => pts[clamp(k, 0, n)];
  const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return [q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])];
}
const FP_ROLL = [350, 465, 580], FP_ROLL_L = ['R', 'É', 'C'];
const FP_DROP = [[112, 770], [112, 850], [112, 930]], FP_STAND = [[818, 800], [818, 900]], FP_SAUCER = [465, 965];
function fpRail(c, pts, w, col) { /* rail chromé ou guide en plastique */
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = w + 8; c.stroke();
  c.strokeStyle = col || '#9aa4b4'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2, w * 0.28); c.stroke();
}
function fpPost(c, x, y, r) { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(x + 3, y + 4, r + 5, 0, TAU); c.fill(); c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8a93a2'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function fpLamp(c, x, y, r, col, on, shape) {
  c.save(); c.translate(x, y);
  if (on) { c.shadowColor = col; c.shadowBlur = 22; }
  c.fillStyle = on ? col : 'rgba(255,255,255,.08)'; c.strokeStyle = on ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.22)'; c.lineWidth = 2.5;
  c.beginPath(); if (shape === 'arrow') { c.moveTo(0, -r * 1.3); c.lineTo(r, r * 0.6); c.lineTo(0, r * 0.2); c.lineTo(-r, r * 0.6); c.closePath(); } else c.arc(0, 0, r, 0, TAU); c.fill(); c.shadowBlur = 0; c.stroke();
  if (on) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-r * 0.25, -r * 0.3, r * 0.3, 0, TAU); c.fill(); }
  c.restore();
}
defGame({
  id: 'flipper', name: 'Flipper', icon: '🕹️', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', fixedView: true, noCorners: true,
  grad: ['#8e2de2', '#4a00e0'],
  tag: 'Fais monter le score',
  how: 'Touche la moitié gauche de l’écran pour le flipper gauche, la moitié droite pour le droit (ou les deux en même temps). Le lanceur envoie la bille tout seul. Champignons 100, élastiques 50, cibles 200 à 300, trou central 1000. Passe dans les 3 couloirs du haut (R-É-C) pour augmenter le multiplicateur (jusqu’à ×5), abats les 3 cibles de gauche pour un bonus. Les champignons et les élastiques te renvoient la bille plus vite. Monte les 2 rampes (750 points, et plus si tu les enchaînes) et touche la soucoupe qui se promène (500). Attention aux couloirs de perte tout à gauche et tout à droite ! Si la bille retombe dans le couloir du lanceur, elle est relancée. Bille sauvée si tu la perds dans les 6 premières secondes. 3 billes chacun, à tour de rôle : le meilleur score gagne.',
  init(st) { st.H = stretchH(16, 2.2); },
  view(st) { const H = st.H || 1000, top = H > 1400 ? 250 : 150, k = Math.min(1, (H - top - 8) / FP.H); return { k, ox: (1000 - 1000 * k) / 2, oy: H - FP.H * k - 8, top }; },
  round(st) {
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.balls = 0; st.players.forEach((p) => (p.pts = 0)); st.fb = null; st.L = 0; st.R = 0;
    st.roll = [0, 0, 0]; st.mult = 1; st.drop = FP_DROP.map(() => 0); st.stand = FP_STAND.map(() => 0); st.lit = {}; st.bf = FP_BUMP.map(() => 0); st.sf = [0, 0]; st.trail = [];
    const e = mtWorld(0.75); st._w = e; const W = [];
    const wall = (x1, y1, x2, y2, opt) => { const L = Math.hypot(x2 - x1, y2 - y1); const b = MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, L + 6, 22, Object.assign({ isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), restitution: 0.35, friction: 0.01 }, opt || {})); W.push(b); return b; };
    /* arche du haut (centre 500,470 r 430) + murs */
    let pa = null; for (let k = 0; k <= 18; k++) { const a = Math.PI + (k / 18) * Math.PI, p = [500 + Math.cos(a) * 441, 470 + Math.sin(a) * 441]; if (pa) wall(pa[0], pa[1], p[0], p[1]); pa = p; }
    wall(59, 470, 59, 1745); wall(941, 470, 941, 1745); wall(860, 600, 860, 1745);
    /* couloirs de perte (outlanes) : entre le mur et le séparateur ; couloirs de retour (inlanes) vers les flippers */
    wall(120, 1235, 120, 1345); wall(800, 1235, 800, 1345); for (const x of [120, 800]) MT.Composite.add(e.world, MT.Bodies.circle(x, 1232, 11, { isStatic: true, restitution: 0.6 }));
    wall(120, 1345, FP.lx - 6, FP.y - 8); wall(800, 1345, FP.rx + 6, FP.y - 8);
    /* élastiques (slingshots) */
    const s1 = wall(182, 1170, 262, 1395, { restitution: 1.35 }), s2 = wall(740, 1170, 668, 1395, { restitution: 1.35 }); s1.plugin = { ev: 'sling', i: 0 }; s2.plugin = { ev: 'sling', i: 1 };
    wall(182, 1170, 182, 1330); wall(182, 1330, 262, 1395); wall(740, 1170, 740, 1330); wall(740, 1330, 668, 1395);
    /* couloirs du haut */
    for (const x of [292, 408, 522, 638]) { const b = MT.Bodies.circle(x, 300, 11, { isStatic: true, restitution: 0.6 }); W.push(b); wall(x, 300, x, 370); }
    FP_ROLL.forEach((x, i) => { const b = MT.Bodies.rectangle(x, 345, 40, 30, { isStatic: true, isSensor: true }); b.plugin = { ev: 'roll', i }; W.push(b); });
    FP_BUMP.forEach(([x, y, r], i) => { const b = MT.Bodies.circle(x, y, r, { isStatic: true, restitution: 1.45 }); b.plugin = { ev: 'bump', i }; W.push(b); });
    st._drop = FP_DROP.map(([x, y], i) => { const b = MT.Bodies.rectangle(x, y, 22, 64, { isStatic: true, restitution: 0.5 }); b.plugin = { ev: 'drop', i }; W.push(b); return b; });
    FP_STAND.forEach(([x, y], i) => { const b = MT.Bodies.rectangle(x, y, 22, 64, { isStatic: true, restitution: 0.7 }); b.plugin = { ev: 'stand', i }; W.push(b); });
    wall(59, 700, 92, 720); wall(59, 990, 92, 970); /* petits guides autour des cibles tombantes */
    const mkF = (x, side) => { const f = MT.Bodies.rectangle(x + side * FP.L / 2, FP.y, FP.L, 28, { density: 0.02, chamfer: { radius: 13 }, restitution: 0.2, friction: 0.1 }); const pin = MT.Constraint.create({ pointA: { x, y: FP.y }, bodyB: f, pointB: { x: -side * FP.L / 2, y: 0 }, stiffness: 1, length: 0 }); W.push(f, pin); return f; };
    st._fl = mkF(FP.lx, 1); st._fr = mkF(FP.rx, -1);
    MT.Composite.add(e.world, W);
    FP_RAMP.forEach((r, i) => { const b = MT.Bodies.rectangle(r.e[0], r.e[1], 100, 44, { isStatic: true, isSensor: true }); b.plugin = { ev: 'ramp', i }; MT.Composite.add(e.world, b); });
    st._ufo = MT.Bodies.rectangle(465, 862, 110, 34, { isStatic: true, chamfer: { radius: 16 }, restitution: 0.9 }); st._ufo.plugin = { ev: 'ufo' }; MT.Composite.add(e.world, st._ufo);
    st.ramp = null; st.rc = 0; st.rcT = 0; st.ufo = [465, 862, 0]; st.spin = [0, 0];
    st._evs = []; MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const b of [pr2.bodyA, pr2.bodyB]) if (b.plugin && b.plugin.ev) {
      const ball = b === pr2.bodyA ? pr2.bodyB : pr2.bodyA; if (ball !== st._ball) continue;
      const P = ball.position, V = ball.velocity, pl = b.plugin;
      if (pl.ev === 'bump') { /* champignon actif : éjecte la bille à grande vitesse */ const [x, y] = FP_BUMP[pl.i], d = Math.hypot(P.x - x, P.y - y) || 1; MT.Body.setVelocity(ball, { x: ((P.x - x) / d) * 24, y: ((P.y - y) / d) * 24 }); }
      else if (pl.ev === 'sling') { /* élastique actif : coup de fouet vers le centre */ const nx = pl.i ? -0.94 : 0.94, ny = -0.34, vn = V.x * nx + V.y * ny; if (vn < 1) MT.Body.setVelocity(ball, { x: V.x + nx * (21 - vn), y: V.y + ny * (21 - vn) }); }
      else if (pl.ev === 'ufo') { const d = Math.hypot(P.x - b.position.x, P.y - b.position.y) || 1; MT.Body.setVelocity(ball, { x: ((P.x - b.position.x) / d) * 17, y: ((P.y - b.position.y) / d) * 17 }); }
      else if (pl.ev === 'ramp') { if (V.y > -3 || st.ramp) continue; }
      st._evs.push(pl);
    } });
    this.newBall(st);
  },
  newBall(st) { if (st._ball) MT.Composite.remove(st._w.world, st._ball); st._ball = MT.Bodies.circle(900, 1650, 18, { restitution: 0.45, friction: 0.005, frictionAir: 0.0015, density: 0.002 }); MT.Composite.add(st._w.world, st._ball); st.plunge = 0.001; st.save = 0; st.sauc = 0; st.bt2 = 0; },
  flip(st, f, side, up) { /* en butée : on fige exactement la palette (sinon elle tremble contre la butée et la gravité) */
    const rest = side * 0.5, top = -side * 0.45, a = f.angle, tol = 0.03, px = side > 0 ? FP.lx : FP.rx;
    const atLim = up ? (side > 0 ? a <= top + tol : a >= top - tol) : (side > 0 ? a >= rest - tol : a <= rest + tol);
    if (atLim) { const t = up ? top : rest; MT.Body.setAngle(f, t); MT.Body.setAngularVelocity(f, 0); MT.Body.setVelocity(f, { x: 0, y: 0 }); MT.Body.setPosition(f, { x: px + side * Math.cos(t) * FP.L / 2, y: FP.y + side * Math.sin(t) * FP.L / 2 }); return; }
    MT.Body.setAngularVelocity(f, up ? -side * 0.55 : side * 0.3);
  },
  gain(st, v, x, y, lab) { const p = st.players[st.turn]; p.pts += v; st.pops = st.pops || []; st.pops.push({ x, y, v: lab || '+' + v, t: 0 }); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    const p = st.players[st.turn];
    if (st.phase === 'play' && !p.bot) for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== p.seat) continue;
      st._ptr = st._ptr || {};
      if (ev.ty === 'd') { st._ptr[ev.id] = ev.x < 500 ? 'L' : 'R'; fx('tick'); }
      else if (ev.ty === 'u') delete st._ptr[ev.id];
      else if (ev.ty === 'kd' || ev.ty === 'ku') { const a = String(ev.id).split(':')[1], k = 'k' + a; if (ev.ty === 'ku') delete st._ptr[k]; else st._ptr[k] = a === 'left' ? 'L' : a === 'right' ? 'R' : 'B'; }
    }
    let L = false, R = false;
    for (const k in st._ptr || {}) { const v = st._ptr[k]; if (v === 'L' || v === 'B') L = true; if (v === 'R' || v === 'B') R = true; }
    if (p.bot && st._ball) { const b = st._ball.position, v = st._ball.velocity, near = b.y > FP.y - 125 && b.y < FP.y + 12 && v.y > 1.5 && b.x < 860; if (st._ball.speed < 2) { p._l = Math.min(p._l || 0, 0); p._r = Math.min(p._r || 0, 0); } /* bille au repos sur une palette levée : on relâche */ const sk = [0, 0.3, 0.5, 0.7][p.bot]; if (near && Math.random() < sk) { if (b.x < FP.cx + 25) p._l = 0.25; if (b.x > FP.cx - 25) p._r = 0.25; } p._l = (p._l || 0) - dt; p._r = (p._r || 0) - dt; L = p._l > 0; R = p._r > 0; }
    st.L = L ? 1 : 0; st.R = R ? 1 : 0;
    const B = st._ball;
    /* lanceur : le ressort se tend puis part tout seul */
    if (st.plunge > 0) { st.plunge += dt; MT.Body.setPosition(B, { x: 900, y: 1650 + Math.min(1, st.plunge / 0.9) * 30 }); MT.Body.setVelocity(B, { x: 0, y: 0 });
      if (st.plunge > 1.05) { st.plunge = 0; MT.Body.setVelocity(B, { x: 0, y: -rnd(29, 31.5) }); st.save = 6; fx('swish'); } }
    /* trou central : garde la bille puis la recrache */
    if (st.sauc > 0) { st.sauc -= dt; MT.Body.setPosition(B, { x: FP_SAUCER[0], y: FP_SAUCER[1] }); MT.Body.setVelocity(B, { x: 0, y: 0 }); if (st.sauc <= 0) { MT.Body.setVelocity(B, { x: rnd(-7, 7), y: -16 }); st.sauc = -0.6; fx('knock'); } }
    else { if (st.sauc < 0) st.sauc = Math.min(0, st.sauc + dt); if (!st.sauc && !st.plunge && dist(B.position.x, B.position.y, FP_SAUCER[0], FP_SAUCER[1]) < 24 && B.speed < 16) { st.sauc = 1.2; this.gain(st, 1000 * st.mult, FP_SAUCER[0], FP_SAUCER[1] - 40); fx('goal'); } }
    { const T = st.time || 0, ux = 465 + Math.sin(T * 1.1) * 150; MT.Body.setPosition(st._ufo, { x: ux, y: 862 }); st.ufo = [ux, 862, Math.max(0, st.ufo[2] - dt)]; }
    st.spin = st.spin.map((v) => v * Math.exp(-1.5 * dt)); st.rcT = Math.max(0, st.rcT - dt); if (!st.rcT) st.rc = 0;
    if (st.ramp) { /* la bille roule sur la rampe, au-dessus du plateau */
      const r = FP_RAMP[st.ramp.i]; st.ramp.t += dt / 1.25; const [x, y] = fpPath(r.pts, st.ramp.t); MT.Body.setPosition(B, { x, y }); MT.Body.setVelocity(B, { x: 0, y: 0 });
      if (st.ramp.t >= 1) { B.collisionFilter.mask = -1; MT.Body.setVelocity(B, { x: r.out[0], y: r.out[1] }); st.ramp = null; fx('swish'); }
    }
    for (let i = 0; i < 3; i++) { this.flip(st, st._fl, 1, L); this.flip(st, st._fr, -1, R); MT.Engine.update(st._w, Math.min(dt, 1 / 30) * 1000 / 3); }
    { /* bille coincée (elle ne bouge plus de 6 px en 1 s) : petite pichenette vers le centre */ const q = B.position, a0 = st._anc; if (st.plunge || st.ramp || st.sauc > 0 || st.L || st.R || !a0 || dist(q.x, q.y, a0.x, a0.y) > 6) st._anc = { x: q.x, y: q.y, t: 0 }; else if ((a0.t += dt) > 1) { MT.Body.setVelocity(B, { x: Math.sign(FP.cx - q.x) * 4, y: -3 }); st._anc = null; } }
    if (B.speed > 32) MT.Body.setVelocity(B, { x: (B.velocity.x * 32) / B.speed, y: (B.velocity.y * 32) / B.speed });
    /* événements de jeu */
    for (const ev of st._evs.splice(0)) {
      if (ev.ev === 'bump') { st.bf[ev.i] = 0.25; const [x, y] = FP_BUMP[ev.i]; this.gain(st, 100 * st.mult, x, y - 70); fx('pop'); }
      else if (ev.ev === 'sling') { st.sf[ev.i] = 0.2; this.gain(st, 50, ev.i ? 730 : 200, 1240); fx('knock'); }
      else if (ev.ev === 'roll' && !st.roll[ev.i]) { st.roll[ev.i] = 1; this.gain(st, 250, FP_ROLL[ev.i], 260); fx('tick');
        if (st.roll.every((v) => v)) { st.mult = Math.min(5, st.mult + 1); st.roll = [0, 0, 0]; st.fb = { lab: 'R-É-C ! Multiplicateur ×' + st.mult, t: 1.8 }; fx('big'); } }
      else if (ev.ev === 'drop' && !st.drop[ev.i]) { st.drop[ev.i] = 1; MT.Composite.remove(st._w.world, st._drop[ev.i]); const [x, y] = FP_DROP[ev.i]; this.gain(st, 300, x + 60, y); fx('hit');
        if (st.drop.every((v) => v)) { this.gain(st, 1500 * st.mult, 250, 850, 'Cibles ! +' + 1500 * st.mult); st.dropT = 1.5; fx('goal'); } }
      else if (ev.ev === 'ramp' && !st.ramp) { st.ramp = { i: ev.i, t: 0 }; B.collisionFilter.mask = 0; st.spin[ev.i] = 30; st.rc++; st.rcT = 5; const v = 750 * st.mult * st.rc; const [ex, ey] = FP_RAMP[ev.i].e; this.gain(st, v, ex, ey - 70, (st.rc > 1 ? 'COMBO ×' + st.rc + ' ' : 'RAMPE ') + '+' + v); st.fb = { lab: st.rc > 1 ? 'COMBO RAMPES ×' + st.rc + ' !' : 'RAMPE !', t: 1.2 }; fx(st.rc > 1 ? 'big' : 'goal'); }
      else if (ev.ev === 'ufo') { st.ufo[2] = 0.35; this.gain(st, 500 * st.mult, st.ufo[0], 800); fx('whistle'); }
      else if (ev.ev === 'stand') { st.stand[ev.i] = 0.4; const [x, y] = FP_STAND[ev.i]; this.gain(st, 200, x - 60, y); fx('hit'); }
    }
    if (st.dropT > 0) { st.dropT -= dt; if (st.dropT <= 0) { st.drop = st.drop.map(() => 0); for (const b of st._drop) MT.Composite.add(st._w.world, b); } }
    st.bf = st.bf.map((v) => Math.max(0, v - dt)); st.sf = st.sf.map((v) => Math.max(0, v - dt)); st.stand = st.stand.map((v) => Math.max(0, v - dt));
    for (const q of st.pops || []) q.t += dt; if (st.pops) st.pops = st.pops.filter((q) => q.t < 1);
    st.fls = [mtSnap(st._fl), mtSnap(st._fr)]; st.ball = mtSnap(B);
    st.trail.push([st.ball[0], st.ball[1]]); if (st.trail.length > 7) st.trail.shift();
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.phase !== 'play') return;
    st.save = Math.max(0, st.save - dt);
    st.bt2 += dt; if (st.bt2 > 90) MT.Body.setPosition(B, { x: FP.cx, y: 1760 }); /* une bille dure 90 s au plus */
    if (!st.plunge && !st.ramp && B.position.x > 862 && B.position.y > 1580 && B.velocity.y > 0.5) { st.plunge = 0.001; st.fb = { lab: 'Relance !', t: 1 }; return; } /* retour dans le couloir du lanceur : pas de perte */
    if (B.position.y > 1740 || B.position.x < 0 || B.position.x > 1000) {
      if (st.save > 0 && st.bt2 < 90) { st.fb = { lab: 'Bille sauvée !', t: 1.4 }; fx('good'); this.newBall(st); return; }
      st.balls++; fx('fall'); const total = 3 * st.order.length;
      if (st.balls >= total) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.8); return; }
      st.ti = (st.ti + 1) % st.order.length; st.turn = st.order[st.ti]; st._ptr = {}; st.mult = 1; st.roll = [0, 0, 0]; st.fb = { lab: 'Bille perdue ! À ' + st.players[st.turn].name, t: 1.6 }; this.newBall(st);
    }
  },
  drawTable(c, st) {
    const T = st.time || 0, H = FP.H;
    /* cadre en bois + rails latéraux */
    { const g = c.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, '#3b1d0c'); g.addColorStop(0.03, '#7a4420'); g.addColorStop(0.06, '#3b1d0c'); g.addColorStop(0.94, '#3b1d0c'); g.addColorStop(0.97, '#7a4420'); g.addColorStop(1, '#3b1d0c'); c.fillStyle = g; rr(c, 0, 0, 1000, H, 46); c.fill(); }
    /* plateau */
    c.save(); c.beginPath(); c.moveTo(59, 1745); c.lineTo(59, 470); c.arc(500, 470, 441, Math.PI, 0); c.lineTo(941, 1745); c.closePath(); c.clip();
    { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0f4d'); g.addColorStop(0.45, '#311a8a'); g.addColorStop(1, '#120a38'); c.fillStyle = g; c.fillRect(0, 0, 1000, H); }
    /* décor : rayons, étoiles, damier lumineux */
    c.save(); c.translate(465, 640); for (let k = 0; k < 24; k++) { c.rotate(TAU / 24); c.fillStyle = k % 2 ? 'rgba(255,120,220,.07)' : 'rgba(120,200,255,.05)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -110); c.lineTo(900, 110); c.closePath(); c.fill(); } c.restore();
    { const g = c.createRadialGradient(465, 640, 10, 465, 640, 330); g.addColorStop(0, 'rgba(255,220,120,.35)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(0, 300, 1000, 700); }
    for (let i = 0; i < 40; i++) { const x = 80 + ((i * 197) % 760), y = 420 + ((i * 331) % 1000), tw = 0.4 + 0.6 * Math.abs(Math.sin(T * 1.5 + i)); c.fillStyle = `rgba(255,255,255,${0.25 * tw})`; c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2; for (let y = 1000; y < H; y += 46) { c.beginPath(); c.moveTo(59, y); c.lineTo(860, y); c.stroke(); }
    /* titre peint */
    c.save(); c.translate(FP.cx, 1120); c.rotate(-0.06); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 84px ${FONT}`; c.lineWidth = 14; c.strokeStyle = '#1a0f4d'; c.strokeText('LA RÉCRÉ', 0, 0); { const g = c.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#ff7a2e'); c.fillStyle = g; } c.fillText('LA RÉCRÉ', 0, 0); c.font = `800 28px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('★ FLIPPER ★', 0, 62); c.restore();
    /* lampes d'insert */
    for (let k = 0; k < 5; k++) fpLamp(c, FP.cx - 120 + k * 60, 1230, 16, '#ffd84a', st.mult > k, 'circle');
    c.font = `900 20px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.6)'; c.textAlign = 'center'; for (let k = 0; k < 5; k++) c.fillText('×' + (k + 1), FP.cx - 120 + k * 60, 1262);
    FP_ROLL.forEach((x, i) => { fpLamp(c, x, 430, 18, '#4dd2ff', st.roll[i], 'arrow'); c.font = `900 26px ${FONT}`; c.fillStyle = st.roll[i] ? '#fff' : 'rgba(255,255,255,.35)'; c.fillText(FP_ROLL_L[i], x, 470); });
    for (let k = 0; k < 3; k++) fpLamp(c, 190, 790 + k * 80, 12, '#ff4fa3', !st.drop[k], 'circle');
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + T * 0.8; fpLamp(c, FP_SAUCER[0] + Math.cos(a) * 52, FP_SAUCER[1] + Math.sin(a) * 52, 7, '#7CFFB2', st.sauc > 0 || (k + Math.floor(T * 6)) % 8 < 2); }
    fpLamp(c, FP.cx, 1470, 14, '#ff3b3b', st.save > 0, 'circle'); c.font = `800 17px ${FONT}`; c.fillStyle = st.save > 0 ? '#fff' : 'rgba(255,255,255,.35)'; c.fillText('SAUVÉE', FP.cx, 1496);
    /* couloir du lanceur */
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(860, 600, 81, 1150);
    c.restore();
    /* arche et rails */
    c.beginPath(); c.arc(500, 470, 441, Math.PI, 0); c.lineWidth = 16; c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#b8c0cc'; c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
    for (const [x, xo] of [[89, 59], [830, 860]]) { c.fillStyle = 'rgba(255,40,40,.12)'; c.fillRect(Math.min(x, xo) + (x < 400 ? 0 : -30) , 1240, 60, 420); fpLamp(c, x + (x < 400 ? 0 : 0), 1420, 11, '#ff3b3b', st.save > 0); c.save(); c.translate(x, 1530); c.rotate(-Math.PI / 2); c.font = `900 18px ${FONT}`; c.fillStyle = 'rgba(255,120,120,.7)'; c.fillText('PERTE', 0, 0); c.restore(); }
    fpRail(c, [[59, 470], [59, 1745]], 12); fpRail(c, [[941, 470], [941, 1745]], 12); fpRail(c, [[860, 1745], [860, 600]], 12);
    fpRail(c, [[120, 1235], [120, 1345], [FP.lx - 6, FP.y - 8]], 11, '#ff4fa3'); fpRail(c, [[800, 1235], [800, 1345], [FP.rx + 6, FP.y - 8]], 11, '#ff7a2e'); fpPost(c, 120, 1232, 9); fpPost(c, 800, 1232, 9);
    fpRail(c, [[59, 700], [92, 720]], 8); fpRail(c, [[59, 990], [92, 970]], 8);
    /* couloirs du haut : poteaux */
    for (const x of [292, 408, 522, 638]) { fpRail(c, [[x, 300], [x, 370]], 10, '#ff4fa3'); fpPost(c, x, 300, 9); }
    FP_ROLL.forEach((x) => { c.strokeStyle = 'rgba(220,230,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 12, 330); c.lineTo(x, 356); c.lineTo(x + 12, 330); c.stroke(); });
    /* élastiques */
    for (const [i, a, b, d] of [[0, [182, 1170], [262, 1395], [182, 1330]], [1, [740, 1170], [668, 1395], [740, 1330]]]) {
      c.fillStyle = i ? '#ff7a2e' : '#ff4fa3'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(a[0], a[1] + 30); c.lineTo(d[0] + (i ? -1 : 1) * 30, d[1] - 10); c.lineTo(d[0], d[1] - 40); c.closePath(); c.fill();
      const kick = st.sf[i] * 60, mx = (a[0] + b[0]) / 2 + (i ? -1 : 1) * kick, my = (a[1] + b[1]) / 2 - kick * 0.3;
      c.strokeStyle = '#111'; c.lineWidth = 15; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(mx, my, ...b); c.stroke(); c.strokeStyle = st.sf[i] ? '#fff' : '#e8e8e8'; c.lineWidth = 9; c.stroke();
      fpPost(c, ...a, 10); fpPost(c, ...b, 10); fpPost(c, ...d, 8);
    }
    /* cibles tombantes */
    FP_DROP.forEach(([x, y], i) => { if (st.drop[i]) { c.fillStyle = '#05030f'; rr(c, x - 12, y - 33, 24, 66, 4); c.fill(); return; } const g = c.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, '#ff9ccf'); g.addColorStop(1, '#c2186b'); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x - 7, y - 28, 24, 66, 5); c.fill(); c.fillStyle = g; rr(c, x - 11, y - 33, 22, 66, 5); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.fillText(String(i + 1), x, y + 1); });
    FP_STAND.forEach(([x, y], i) => { const hit = st.stand[i] > 0; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x - 7, y - 28, 24, 66, 5); c.fill(); c.fillStyle = hit ? '#fff' : '#ffd23f'; rr(c, x - 11 - (hit ? 4 : 0), y - 33, 22, 66, 5); c.fill(); c.fillStyle = '#b06a00'; c.beginPath(); c.arc(x - (hit ? 4 : 0), y, 7, 0, TAU); c.fill(); });
    /* trou central */
    { const [x, y] = FP_SAUCER; c.fillStyle = '#c8ced8'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); c.fillStyle = '#05030f'; c.beginPath(); c.arc(x, y, 22, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - 8, y - 10, 6, 0, TAU); c.fill(); }
    /* champignons */
    FP_BUMP.forEach(([x, y, r], i) => { const f = st.bf[i] > 0;
      if (f) { const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,240,150,.7)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.arc(x + 6, y + 10, r + 8, 0, TAU); c.fill();
      c.fillStyle = '#1a1a2a'; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill();
      c.strokeStyle = f ? '#fff' : '#d0d6e0'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r - (f ? 6 : 2), 0, TAU); c.stroke();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 3, x, y, r * 0.78); g.addColorStop(0, '#fff'); g.addColorStop(0.3, f ? '#fff6b0' : ['#ff4fa3', '#4dd2ff', '#ffd23f'][i]); g.addColorStop(1, ['#8a0f4d', '#0f5a8a', '#a66a00'][i]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 0.74, 0, TAU); c.fill();
      c.save(); c.translate(x, y); c.rotate(T * 0.6 + i); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * 0.14 : r * 0.34, a = (k * Math.PI) / 5; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.restore();
      c.font = `900 18px ${FONT}`; c.fillStyle = '#fff'; c.fillText('100', x, y + r * 0.5); });
    /* soucoupe qui se promène */
    if (st.ufo) { const [x, y, f] = st.ufo, T2 = st.time || 0; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + 8, y + 16, 58, 16, 0, 0, TAU); c.fill();
      c.save(); c.shadowColor = f ? '#fff' : '#7CFFB2'; c.shadowBlur = f ? 30 : 14; c.fillStyle = 'rgba(170,240,255,.85)'; c.beginPath(); c.ellipse(x, y - 8, 26, 22, 0, Math.PI, 0); c.fill(); c.restore();
      emoji(c, '👽', x, y - 16, 24, 0);
      const g = c.createLinearGradient(0, y - 12, 0, y + 16); g.addColorStop(0, f ? '#fff' : '#e8ecf4'); g.addColorStop(1, '#6b7486'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y + 2, 56, 16, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke();
      for (let k = 0; k < 7; k++) { c.fillStyle = (k + Math.floor(T2 * 10)) % 3 ? '#7CFFB2' : '#ffd84a'; c.beginPath(); c.arc(x - 42 + k * 14, y + 6, 3.5, 0, TAU); c.fill(); }
      c.font = `900 15px ${FONT}`; c.fillStyle = '#fff'; c.fillText('500', x, y + 30); }
    /* entrées de rampe (portillon qui tourne) */
    FP_RAMP.forEach((r, i) => { const [x, y] = r.e, T2 = st.time || 0; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(x - 46, y + 22); c.lineTo(x - 34, y - 26); c.lineTo(x + 34, y - 26); c.lineTo(x + 46, y + 22); c.closePath(); c.fill();
      fpLamp(c, x, y + 52, 14, r.col, st.ramp ? st.ramp.i === i : Math.floor(T2 * 3 + i) % 2, 'arrow');
      const sa = (st.spinA = st.spinA || [0, 0]); sa[i] += st.spin[i] * 0.016; const h = Math.abs(Math.cos(sa[i])) * 14; c.fillStyle = '#c8ced8'; rr(c, x - 30, y - 6 - h / 2, 60, Math.max(3, h), 2); c.fill(); fpPost(c, x - 38, y - 6, 5); fpPost(c, x + 38, y - 6, 5); });
    /* lanceur */
    { const pl = st.plunge > 0 ? Math.min(1, st.plunge / 0.9) * 30 : 0, x = 900, y0 = 1672 + pl; c.strokeStyle = '#c8ced8'; c.lineWidth = 4; c.beginPath(); for (let k = 0; k <= 14; k++) { const yy = y0 + (k / 14) * (1740 - y0); c.lineTo(x + (k % 2 ? 14 : -14), yy); } c.stroke(); c.fillStyle = '#ff3b3b'; rr(c, x - 22, y0 - 10, 44, 18, 8); c.fill(); }
    /* flippers */
    for (const [i, f] of (st.fls || []).entries()) { c.save(); c.translate(f[0] + 4, f[1] + 8); c.rotate(f[2]); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -FP.L / 2, -14, FP.L, 28, 14); c.fill(); c.restore();
      c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); const side = i ? -1 : 1; c.fillStyle = '#d91e5b'; rr(c, -FP.L / 2 - 3, -17, FP.L + 6, 34, 17); c.fill(); const g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9cfda'); c.fillStyle = g; rr(c, -FP.L / 2 + 2, -11, FP.L - 4, 22, 11); c.fill();
        c.fillStyle = '#d91e5b'; c.font = `900 14px ${FONT}`; c.fillText('RÉCRÉ', side * 6, 1); const px = -side * (FP.L / 2 - 14); c.fillStyle = '#9aa4b4'; c.beginPath(); c.arc(px, 0, 9, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - 2, -2, 3, 0, TAU); c.fill(); c.restore(); }
    /* bille (au sol) */
    if (st.ball && !st.ramp) { const [bx, by] = st.ball; st.trail.forEach(([x, y], k) => { c.fillStyle = `rgba(200,220,255,${(k / st.trail.length) * 0.18})`; c.beginPath(); c.arc(x, y, 18 * (k / st.trail.length), 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(bx + 6, by + 9, 18, 15, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(bx - 6, by - 7, 1, bx, by, 19); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#d4dbe3'); g.addColorStop(0.75, '#6b7682'); g.addColorStop(1, '#2a3038'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, 18, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,80,255,.35)'; c.beginPath(); c.ellipse(bx + 4, by + 8, 9, 4, 0.3, 0, TAU); c.fill(); }
    /* rampes en plastique transparent, par-dessus le plateau */
    FP_RAMP.forEach((r, i) => { const N = 60, pts = []; for (let k = 0; k <= N; k++) pts.push(fpPath(r.pts, k / N));
      const side = (o) => pts.map(([x, y], k) => { const [x2, y2] = pts[Math.min(N, k + 1)], [x1, y1] = pts[Math.max(0, k - 1)], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1; return [x - (dy / d) * o, y + (dx / d) * o]; });
      const A = side(26), Bs = side(-26); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); A.forEach(([x, y], k) => (k ? c.lineTo(x + 10, y + 16) : c.moveTo(x + 10, y + 16))); Bs.reverse().forEach(([x, y]) => c.lineTo(x + 10, y + 16)); c.closePath(); c.fill(); Bs.reverse();
      c.fillStyle = i ? 'rgba(255,140,60,.16)' : 'rgba(80,200,255,.16)'; c.beginPath(); A.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); Bs.slice().reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
      for (const S of [A, Bs]) fpRail(c, S, 7, i ? '#ffb27a' : '#9fe6ff');
      for (let k = 6; k < N; k += 6) { const [x, y] = pts[k], [x2, y2] = pts[k + 1]; c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); c.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * ((Math.floor((st.time || 0) * 12) - k / 6) % 5 === 0 ? 1 : 0)})`; c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.closePath(); c.fill(); c.restore(); } });
    if (st.ball && st.ramp) { const [bx, by] = st.ball; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(bx + 14, by + 22, 20, 16, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(bx - 7, by - 8, 1, bx, by, 22); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#d4dbe3'); g.addColorStop(0.75, '#6b7682'); g.addColorStop(1, '#2a3038'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, 21, 0, TAU); c.fill(); }
    /* tablier */
    { c.fillStyle = '#2a2f3a'; c.beginPath(); c.moveTo(59, 1745); c.lineTo(59, 1640); c.lineTo(FP.lx - 10, FP.y + 60); c.lineTo(FP.rx + 10, FP.y + 60); c.lineTo(860, 1640); c.lineTo(860, 1745); c.closePath(); c.fill(); const g = c.createLinearGradient(0, 1600, 0, 1745); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill();
      const p = st.players[st.turn]; c.font = `900 24px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('BILLE ' + (Math.floor(st.balls / st.order.length) + 1) + ' / 3', FP.cx, 1690); c.font = `800 18px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText('◀ gauche   ·   droite ▶', FP.cx, 1722); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const q of st.pops || []) { c.save(); c.globalAlpha = Math.min(1, (1 - q.t) * 3); c.font = `900 ${q.v.length > 6 ? 34 : 30}px ${FONT}`; c.lineWidth = 6; c.strokeStyle = '#1a0f4d'; c.strokeText(q.v, q.x, q.y - q.t * 50); c.fillStyle = '#fff'; c.fillText(q.v, q.x, q.y - q.t * 50); c.restore(); }
  },
  draw(c, st) {
    const H = st.H || 1000, V = this.view(st); c.fillStyle = '#0b0618'; c.fillRect(0, 0, 1000, Math.max(H, 1000));
    if (!st.order) return;
    c.save(); c.translate(V.ox, V.oy); c.scale(V.k, V.k); c.textAlign = 'center'; c.textBaseline = 'middle'; this.drawTable(c, st); c.restore();
    /* afficheur à points (DMD) */
    const p = st.players[st.turn], dy = Math.max(110, V.oy - 120), dh = Math.min(110, Math.max(70, V.oy - 130));
    if (V.oy > 150) { c.fillStyle = '#1a0d05'; rr(c, 140, dy, 720, dh, 16); c.fill(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 4; c.stroke();
      c.save(); c.beginPath(); rr(c, 150, dy + 8, 700, dh - 16, 10); c.clip(); c.fillStyle = '#2a1200'; c.fillRect(150, dy, 700, dh); c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 150; x < 850; x += 6) c.fillRect(x, dy, 2, dh); for (let y = dy; y < dy + dh; y += 6) c.fillRect(150, y, 700, 2);
      c.shadowColor = '#ff8a1c'; c.shadowBlur = 12; c.fillStyle = '#ff9a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${dh * 0.42}px ${FONT}`;
      c.fillText(st.fb ? st.fb.lab : String(p.pts).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), 500, dy + dh * 0.42); c.font = `800 ${dh * 0.2}px ${FONT}`; c.fillText((p.bot ? 'ROBOT ' : '') + p.name.toUpperCase() + '  ·  BILLE ' + (Math.floor(st.balls / st.order.length) + 1) + '/3  ·  ×' + st.mult, 500, dy + dh * 0.8); c.restore(); }
    else if (st.fb) say(c, st.fb.lab, 0, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
    hudPills(c, st, (q) => String(q.pts), 60);
    c.fillStyle = 'rgba(255,255,255,.06)'; if (st.L) c.fillRect(0, H - 200, 500, 200); if (st.R) c.fillRect(500, H - 200, 500, 200);
  },
});