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

/* ---------- FLIPPER (plein écran, plateaux à thème, billes de tous les joueurs en même temps) ---------- */
/* table de référence 1000 × 1750, mise à l'échelle de l'écran ; le centre du plateau est à x = 465 (couloir du lanceur à droite) */
const FP = { lx: 300, rx: 630, y: 1560, L: 140, H: 1750, cx: 465 };
const FP_LAY = [ /* dispositions des champignons */
  [[360, 560, 50], [570, 560, 50], [465, 725, 50]],
  [[465, 545, 50], [345, 705, 48], [585, 705, 48]],
  [[330, 560, 46], [465, 645, 46], [600, 730, 46]],
  [[465, 520, 44], [345, 642, 44], [585, 642, 44], [465, 765, 44]],
];
const FP_TH = [
  { id: 'espace', n: 'La Récré', e: '🚀', mus: 'fp_space', bg: ['#1a0f4d', '#311a8a', '#120a38'], wood: ['#3b1d0c', '#7a4420'], ray: ['rgba(255,120,220,.07)', 'rgba(120,200,255,.05)'], glow: 'rgba(255,220,120,.35)', title: 'LA RÉCRÉ', sub: '★ ESPACE ★', tc: ['#ffe680', '#ff7a2e'], acc: ['#ff4fa3', '#4dd2ff', '#ffd23f', '#7CFFB2'], bump: ['⭐', '🪐', '🌙', '☄️'], let: 'RÉC', toy: '🛸', path: 'h', lay: 0, scene: 'space', rail: ['#9fe6ff', '#ffb27a'] },
  { id: 'compagnie', n: 'Copains à poils', e: '🐶', mus: 'fp_pets', bg: ['#ff9ac1', '#ffc3a0', '#8fd3f4'], wood: ['#6b3a1e', '#b0743d'], ray: ['rgba(255,255,255,.12)', 'rgba(255,240,200,.1)'], glow: 'rgba(255,255,255,.4)', title: 'COPAINS', sub: '🐾 À POILS 🐾', tc: ['#ffffff', '#ffd1e8'], acc: ['#ff6fa8', '#5ab8ff', '#ffb347', '#7ed957'], bump: ['🐶', '🐱', '🐰', '🐹'], let: 'MIA', toy: '🐭', path: 'h', lay: 1, scene: 'paws', rail: ['#ffffff', '#ffe0f0'] },
  { id: 'safari', n: 'Safari', e: '🦁', mus: 'fp_safari', bg: ['#ffb347', '#e8742c', '#7a3b12'], wood: ['#3a2510', '#8a5a2b'], ray: ['rgba(255,240,180,.12)', 'rgba(255,200,120,.08)'], glow: 'rgba(255,240,170,.45)', title: 'SAFARI', sub: '— LA SAVANE —', tc: ['#fff3c4', '#ffcf5a'], acc: ['#d9534f', '#f0ad4e', '#8bc34a', '#c98b3a'], bump: ['🦁', '🐘', '🦒', '🦓'], let: 'ZOO', toy: '🦓', path: '8', lay: 2, scene: 'savanna', rail: ['#ffe6a8', '#ffd08a'] },
  { id: 'western', n: 'Far West', e: '🤠', mus: 'fp_western', bg: ['#f2b56b', '#c46a32', '#5a2a12'], wood: ['#2e1a0c', '#6e4020'], ray: ['rgba(255,220,160,.1)', 'rgba(255,180,100,.06)'], glow: 'rgba(255,230,160,.4)', title: 'FAR WEST', sub: '★ WANTED ★', tc: ['#fff1c9', '#e0a040'], acc: ['#c0392b', '#e67e22', '#d4a017', '#8e5a2b'], bump: ['🤠', '🌵', '🐎', '💰'], let: 'BAR', toy: '🚂', path: 'h', lay: 0, scene: 'mesa', rail: ['#ffd9a0', '#f5c27a'] },
  { id: 'temple', n: 'Temple perdu', e: '🗿', mus: 'fp_temple', bg: ['#3d4a2a', '#5b5a3a', '#2a2418'], wood: ['#1e1810', '#5a4630'], ray: ['rgba(255,220,120,.08)', 'rgba(200,255,160,.05)'], glow: 'rgba(255,210,90,.4)', title: 'TEMPLE PERDU', sub: '~ L’IDOLE D’OR ~', tc: ['#ffe9a0', '#d49a20'], acc: ['#d4a017', '#2e8b57', '#b5651d', '#8a7f6a'], bump: ['💎', '🗿', '🐍', '🏺'], let: 'IDO', toy: '🪨', path: 'o', lay: 3, scene: 'stones', rail: ['#e8d8a8', '#c8b080'] },
  { id: 'arcade', n: 'Arcade', e: '👾', mus: 'fp_arcade', bg: ['#0a0020', '#1a0548', '#050012'], wood: ['#111', '#333'], ray: ['rgba(0,255,255,.07)', 'rgba(255,0,255,.07)'], glow: 'rgba(0,255,255,.3)', title: 'ARCADE', sub: 'INSERT COIN', tc: ['#7dfcff', '#ff4fd8'], acc: ['#ff2bd6', '#00e5ff', '#ffe600', '#39ff14'], bump: ['👾', '🕹️', '🎮', '💾'], let: '1UP', toy: '🛸', path: '8', lay: 1, scene: 'grid', rail: ['#7dfcff', '#ff8cf0'] },
  { id: 'jungle', n: 'Jungle', e: '🐒', mus: 'fp_jungle', bg: ['#0f5a2a', '#1f7a3a', '#0a2e16'], wood: ['#2a1a0c', '#5e3d1d'], ray: ['rgba(200,255,150,.08)', 'rgba(120,220,120,.06)'], glow: 'rgba(220,255,150,.35)', title: 'JUNGLE', sub: '~ AU CŒUR DES LIANES ~', tc: ['#e6ff9a', '#7ed957'], acc: ['#ff7f27', '#ffd400', '#1ec8ff', '#e83e8c'], bump: ['🐒', '🦜', '🐸', '🐆'], let: 'LIA', toy: '🐍', path: '8', lay: 2, scene: 'leaves', rail: ['#d8ffb0', '#b0f090'] },
  { id: 'desert', n: 'Désert', e: '🐫', mus: 'fp_desert', bg: ['#ffd27a', '#e9a24a', '#9a5a22'], wood: ['#4a2e12', '#9a6a32'], ray: ['rgba(255,255,220,.12)', 'rgba(255,220,150,.08)'], glow: 'rgba(255,255,200,.5)', title: 'DÉSERT', sub: '✦ L’OASIS ✦', tc: ['#fffbe6', '#ffcc4d'], acc: ['#e07a2e', '#1fa3a3', '#c9a227', '#b84a2a'], bump: ['🐫', '🦂', '☀️', '🏜️'], let: 'OAS', toy: '🌪️', path: 'o', lay: 3, scene: 'dunes', rail: ['#fff0c0', '#ffe0a0'] },
  { id: 'cauchemar', n: 'Cauchemar', e: '🎃', mus: 'fp_halloween', bg: ['#1a0b2e', '#3a1250', '#07020f'], wood: ['#120810', '#3a1a30'], ray: ['rgba(160,255,120,.05)', 'rgba(200,120,255,.06)'], glow: 'rgba(180,255,140,.25)', title: 'CAUCHEMAR', sub: '† MINUIT †', tc: ['#c9ff7a', '#7a2ac0'], acc: ['#ff7a00', '#9b59ff', '#6aff3d', '#ff3d6a'], bump: ['🎃', '👻', '🦇', '💀'], let: 'BOU', toy: '👻', path: '8', lay: 0, scene: 'graves', rail: ['#d8b0ff', '#ffb070'] },
];
/* rampes : entrée (capteur) puis trajet surélevé, sortie dans le couloir opposé au-dessus d'un flipper */
const FP_RAMP = [
  { e: [228, 652], pts: [[228, 652], [205, 380], [330, 190], [600, 175], [785, 330], [832, 700], [832, 1100], [815, 1395]], out: [-6, 5] },
  { e: [702, 652], pts: [[702, 652], [725, 380], [600, 190], [330, 175], [145, 330], [98, 700], [98, 1100], [115, 1395]], out: [6, 5] },
];
function fpPath(pts, t) { /* Catmull-Rom le long des points */
  const n = pts.length - 1, f = clamp(t, 0, 0.9999) * n, i = Math.floor(f), u = f - i, P = (k) => pts[clamp(k, 0, n)];
  const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return [q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])];
}
const FP_ROLL = [350, 465, 580];
const FP_DROP = [[112, 770], [112, 850], [112, 930]], FP_STAND = [[818, 800], [818, 900]], FP_SAUCER = [465, 965], FP_LANE = [900, 1650];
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
function fpScene(c, th, T) { /* décor peint propre à chaque plateau */
  const sil = 'rgba(0,0,0,.28)';
  if (th.scene === 'space') { for (const [x, y, r, col] of [[200, 1050, 70, '#ff7ac8'], [720, 980, 45, '#7ad7ff'], [640, 1330, 30, '#ffd23f']]) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, col); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.globalAlpha = 0.45; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, r * 1.7, r * 0.35, -0.3, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    for (let i = 0; i < 40; i++) { const x = 80 + ((i * 197) % 760), y = 420 + ((i * 331) % 1000), tw = 0.4 + 0.6 * Math.abs(Math.sin(T * 1.5 + i)); c.fillStyle = `rgba(255,255,255,${0.3 * tw})`; c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, TAU); c.fill(); } }
  else if (th.scene === 'paws') { c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 14; i++) { const x = 120 + ((i * 233) % 680), y = 480 + ((i * 377) % 900), a = (i * 0.7) % TAU; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 8, 16, 13, 0, 0, TAU); c.fill(); for (const [dx, dy] of [[-15, -10], [-5, -18], [6, -18], [16, -10]]) { c.beginPath(); c.ellipse(dx, dy, 5.5, 7, 0, 0, TAU); c.fill(); } c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.25)'; for (const [x, y] of [[250, 1310], [690, 1040]]) { c.save(); c.translate(x, y); c.rotate(-0.4); rr(c, -40, -8, 80, 16, 8); c.fill(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(sx * 40, sy * 8, 11, 0, TAU); c.fill(); } c.restore(); } }
  else if (th.scene === 'savanna') { const g = c.createRadialGradient(465, 1180, 20, 465, 1180, 260); g.addColorStop(0, 'rgba(255,240,160,.85)'); g.addColorStop(0.4, 'rgba(255,170,60,.4)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(465, 1180, 260, 0, TAU); c.fill();
    c.fillStyle = sil; c.fillRect(59, 1290, 860, 400); for (const [x, s] of [[190, 1], [700, 0.8]]) { c.fillRect(x - 6 * s, 1180, 12 * s, 120); c.beginPath(); c.ellipse(x, 1180, 110 * s, 26 * s, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 4; i++) { c.strokeStyle = sil; c.lineWidth = 4; c.beginPath(); const x = 330 + i * 40, y = 950 + Math.sin(T + i) * 6; c.moveTo(x - 10, y); c.quadraticCurveTo(x, y - 8, x + 10, y); c.stroke(); } }
  else if (th.scene === 'mesa') { c.fillStyle = 'rgba(255,240,200,.55)'; c.beginPath(); c.arc(640, 1010, 90, 0, TAU); c.fill(); c.fillStyle = sil; c.beginPath(); c.moveTo(59, 1300); c.lineTo(110, 1140); c.lineTo(300, 1140); c.lineTo(340, 1300); c.lineTo(520, 1300); c.lineTo(560, 1180); c.lineTo(720, 1180); c.lineTo(760, 1300); c.lineTo(860, 1300); c.lineTo(860, 1700); c.lineTo(59, 1700); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.35)'; for (const x of [420, 800]) { rr(c, x - 9, 1200, 18, 100, 9); c.fill(); rr(c, x - 34, 1225, 14, 40, 7); c.fill(); rr(c, x + 20, 1215, 14, 46, 7); c.fill(); rr(c, x - 34, 1255, 34, 12, 6); c.fill(); rr(c, x + 9, 1250, 25, 12, 6); c.fill(); }
    c.fillStyle = 'rgba(80,30,10,.35)'; c.save(); c.translate(240, 520); c.rotate(-0.15); rr(c, -70, -90, 140, 180, 8); c.fill(); c.fillStyle = 'rgba(255,230,180,.35)'; c.font = `900 30px ${FONT}`; c.fillText('WANTED', 0, -55); c.font = `900 22px ${FONT}`; c.fillText('1000 $', 0, 60); c.restore(); }
  else if (th.scene === 'stones') { c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3; for (let y = 400; y < 1700; y += 60) { c.beginPath(); c.moveTo(59, y); c.lineTo(860, y); c.stroke(); for (let x = 59 + ((y / 60) % 2) * 60; x < 860; x += 120) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.stroke(); } }
    c.strokeStyle = 'rgba(60,140,40,.55)'; c.lineWidth = 8; for (const x of [90, 830]) { c.beginPath(); c.moveTo(x, 450); for (let y = 450; y < 1300; y += 50) c.quadraticCurveTo(x + (y % 100 ? 30 : -30), y + 25, x, y + 50); c.stroke(); }
    const g = c.createRadialGradient(465, 1110, 10, 465, 1110, 160); g.addColorStop(0, 'rgba(255,220,90,.5)'); g.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(465, 1110, 160, 0, TAU); c.fill(); }
  else if (th.scene === 'grid') { c.strokeStyle = 'rgba(0,255,255,.18)'; c.lineWidth = 2; for (let k = 0; k < 12; k++) { const y = 1150 + Math.pow(k / 11, 1.7) * 550; c.beginPath(); c.moveTo(59, y); c.lineTo(860, y); c.stroke(); } for (let k = -8; k <= 8; k++) { c.beginPath(); c.moveTo(465 + k * 40, 1150); c.lineTo(465 + k * 160, 1700); c.stroke(); }
    const px = ['0010000100', '0001001000', '0011111100', '0110110110', '1111111111', '1011111101', '1010000101']; c.fillStyle = 'rgba(255,60,220,.22)'; for (const [ox, oy] of [[150, 1000], [640, 960]]) px.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') c.fillRect(ox + i * 9, oy + j * 9 + Math.sin(T * 2 + ox) * 6, 8, 8); }); }
  else if (th.scene === 'leaves') { for (let i = 0; i < 12; i++) { const left = i % 2 === 0, x = left ? 70 : 850, y = 460 + i * 95, a = (left ? 0.5 : Math.PI - 0.5) + Math.sin(T * 0.8 + i) * 0.08; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 3 ? 'rgba(40,140,50,.5)' : 'rgba(90,190,70,.45)'; c.beginPath(); c.ellipse(70, 0, 80, 22, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,60,0,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(145, 0); c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(90,60,20,.5)'; c.lineWidth = 7; for (const x of [300, 630]) { c.beginPath(); c.moveTo(x, 400); c.quadraticCurveTo(x + 40 * Math.sin(T * 0.7 + x), 520, x, 640); c.stroke(); } }
  else if (th.scene === 'dunes') { c.fillStyle = 'rgba(255,255,230,.7)'; c.beginPath(); c.arc(260, 1000, 70, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,90,30,.35)'; c.beginPath(); c.moveTo(520, 1260); c.lineTo(620, 1100); c.lineTo(720, 1260); c.closePath(); c.fill(); c.beginPath(); c.moveTo(660, 1260); c.lineTo(730, 1150); c.lineTo(800, 1260); c.closePath(); c.fill();
    c.fillStyle = 'rgba(150,80,20,.3)'; c.beginPath(); c.moveTo(59, 1300); c.quadraticCurveTo(260, 1180, 460, 1290); c.quadraticCurveTo(660, 1390, 860, 1270); c.lineTo(860, 1700); c.lineTo(59, 1700); c.closePath(); c.fill();
    c.fillStyle = 'rgba(40,120,60,.45)'; for (const x of [150, 230]) { c.fillRect(x - 4, 1190, 8, 90); for (let k = 0; k < 5; k++) { c.save(); c.translate(x, 1190); c.rotate(-1.4 + k * 0.7); c.beginPath(); c.ellipse(28, 0, 30, 7, 0, 0, TAU); c.fill(); c.restore(); } } }
  else if (th.scene === 'graves') { const g = c.createRadialGradient(650, 1000, 10, 650, 1000, 130); g.addColorStop(0, 'rgba(255,255,220,.75)'); g.addColorStop(0.6, 'rgba(220,255,180,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(650, 1000, 130, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(59, 1300, 860, 400); for (const [x, h] of [[160, 70], [300, 55], [560, 80], [740, 60]]) { c.beginPath(); c.moveTo(x - 28, 1305); c.lineTo(x - 28, 1305 - h); c.arc(x, 1305 - h, 28, Math.PI, 0); c.lineTo(x + 28, 1305); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 7; c.beginPath(); c.moveTo(420, 1300); c.lineTo(420, 1150); c.lineTo(370, 1080); c.moveTo(420, 1190); c.lineTo(480, 1120); c.stroke();
    for (let i = 0; i < 3; i++) { const x = 200 + ((T * 40 + i * 260) % 600), y = 560 + Math.sin(T * 3 + i) * 30; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 14, y - 12, x - 26, y - 2); c.quadraticCurveTo(x - 14, y - 4, x, y + 4); c.quadraticCurveTo(x + 14, y - 4, x + 26, y - 2); c.quadraticCurveTo(x + 14, y - 12, x, y); c.fill(); } }
}
defGame({
  id: 'flipper', name: 'Flipper', icon: '🕹️', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', fixedView: true, noCorners: true, music: 'none',
  grad: ['#8e2de2', '#4a00e0'],
  tag: '9 plateaux à thème, tous en même temps',
  how: 'Choisis un plateau (Espace, Copains à poils, Safari, Far West, Temple perdu, Arcade, Jungle, Désert, Cauchemar), chacun avec sa musique. Pour lancer : tire le ressort vers le bas en glissant le doigt, puis lâche : plus tu tires, plus la bille part vite. Ensuite, moitié gauche de l’écran = flipper gauche, moitié droite = flipper droit. À plusieurs, tout le monde joue en même temps sur le même plateau : tu vois les billes des autres (elles se cognent entre elles), mais tes flippers ne frappent que ta bille. Champignons 100, élastiques 50, rampes 750 (combos !), soucoupe 500, trou central 1000. Les 3 couloirs du haut augmentent ton multiplicateur (×5 max). 3 billes chacun ; attention aux couloirs de perte sur les côtés. Le meilleur score gagne.',
  init(st) { st.H = stretchH(16, 2.2); },
  view(st) { const H = st.H || 1000, top = H > 1400 ? 250 : 150, k = Math.min(1, (H - top - 8) / FP.H); return { k, ox: (1000 - 1000 * k) / 2, oy: H - FP.H * k - 8, top }; },
  round(st) { st.pk = 'pick'; st._pt = st.players.every((p) => p.bot) ? 1.5 : 40; st.theme = null; st.pops = []; st.players.forEach((p) => (p.pts = 0)); },
  th(st) { return FP_TH.find((t) => t.id === st.theme) || FP_TH[0]; },
  pickRect(st, i) { const H = st.H || 1000, h = Math.min(240, (H - 400) / 3 - 16); return [40 + (i % 3) * 315, 330 + Math.floor(i / 3) * (h + 16), 290, h]; },
  build(st) {
    const th = this.th(st); st.bump = FP_LAY[th.lay].map((b) => b.slice()); st.pk = 'run';
    st.drop = FP_DROP.map(() => 0); st.stand = FP_STAND.map(() => 0); st.bf = st.bump.map(() => 0); st.sf = [0, 0]; st.spin = [0, 0]; st.toy = [465, 862, 0]; st.sauc = null; st.lane = -1; st.comp = 0;
    const e = mtWorld(0.75); st._w = e; const W = [];
    const wall = (x1, y1, x2, y2, opt) => { const L = Math.hypot(x2 - x1, y2 - y1); const b = MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, L + 6, 22, Object.assign({ isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), restitution: 0.35, friction: 0.01 }, opt || {})); W.push(b); return b; };
    let pa = null; for (let k = 0; k <= 18; k++) { const a = Math.PI + (k / 18) * Math.PI, p = [500 + Math.cos(a) * 441, 470 + Math.sin(a) * 441]; if (pa) wall(pa[0], pa[1], p[0], p[1]); pa = p; }
    wall(59, 470, 59, 1745); wall(941, 470, 941, 1745); wall(860, 600, 860, 1745); wall(862, 1716, 940, 1716); /* fond du couloir du lanceur */
    wall(120, 1235, 120, 1345); wall(800, 1235, 800, 1345); for (const x of [120, 800]) W.push(MT.Bodies.circle(x, 1232, 11, { isStatic: true, restitution: 0.6 }));
    wall(120, 1345, FP.lx - 6, FP.y - 8); wall(800, 1345, FP.rx + 6, FP.y - 8);
    const s1 = wall(182, 1170, 262, 1395, { restitution: 1.35 }), s2 = wall(740, 1170, 668, 1395, { restitution: 1.35 }); s1.plugin = { ev: 'sling', i: 0 }; s2.plugin = { ev: 'sling', i: 1 };
    wall(182, 1170, 182, 1330); wall(182, 1330, 262, 1395); wall(740, 1170, 740, 1330); wall(740, 1330, 668, 1395);
    for (const x of [292, 408, 522, 638]) { W.push(MT.Bodies.circle(x, 300, 11, { isStatic: true, restitution: 0.6 })); wall(x, 300, x, 370); }
    FP_ROLL.forEach((x, i) => { const b = MT.Bodies.rectangle(x, 345, 40, 30, { isStatic: true, isSensor: true }); b.plugin = { ev: 'roll', i }; W.push(b); });
    st.bump.forEach(([x, y, r], i) => { const b = MT.Bodies.circle(x, y, r, { isStatic: true, restitution: 1.45 }); b.plugin = { ev: 'bump', i }; W.push(b); });
    st._drop = FP_DROP.map(([x, y], i) => { const b = MT.Bodies.rectangle(x, y, 22, 64, { isStatic: true, restitution: 0.5 }); b.plugin = { ev: 'drop', i }; W.push(b); return b; });
    FP_STAND.forEach(([x, y], i) => { const b = MT.Bodies.rectangle(x, y, 22, 64, { isStatic: true, restitution: 0.7 }); b.plugin = { ev: 'stand', i }; W.push(b); });
    wall(59, 700, 92, 720); wall(59, 990, 92, 970);
    FP_RAMP.forEach((r, i) => { const b = MT.Bodies.rectangle(r.e[0], r.e[1], 100, 44, { isStatic: true, isSensor: true }); b.plugin = { ev: 'ramp', i }; W.push(b); });
    st._toy = MT.Bodies.rectangle(465, 862, 100, 40, { isStatic: true, chamfer: { radius: 18 }, restitution: 0.9 }); st._toy.plugin = { ev: 'toy' }; W.push(st._toy);
    /* une paire de flippers par joueur : chacune ne touche que la bille de son joueur */
    st._f = {}; st._b = {};
    const mkF = (x, side, s) => { const f = MT.Bodies.rectangle(x + side * FP.L / 2, FP.y, FP.L, 28, { density: 0.02, chamfer: { radius: 13 }, restitution: 0.2, friction: 0.1, collisionFilter: { category: 32 << s, mask: 2 << s } }); const pin = MT.Constraint.create({ pointA: { x, y: FP.y }, bodyB: f, pointB: { x: -side * FP.L / 2, y: 0 }, stiffness: 1, length: 0 }); W.push(f, pin); return f; };
    for (const p of st.players) { st._f[p.seat] = [mkF(FP.lx, 1, p.seat), mkF(FP.rx, -1, p.seat)]; Object.assign(p, { left: 3, mult: 1, roll: [0, 0, 0], rc: 0, rcT: 0, save: 0, ramp: null, bt: 0, out: 0, q: 'wait', fl: [0, 0], trail: [], L: 0, R: 0, fb: null, _l: 0, _r: 0 }); }
    MT.Composite.add(e.world, W);
    st._evs = []; MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const b of [pr2.bodyA, pr2.bodyB]) if (b.plugin && b.plugin.ev) {
      const ball = b === pr2.bodyA ? pr2.bodyB : pr2.bodyA; if (!ball.plugin || ball.plugin.s === undefined) continue; const s = ball.plugin.s, p = st.players[s];
      const P = ball.position, V = ball.velocity, pl = b.plugin;
      if (pl.ev === 'bump') { const [x, y] = st.bump[pl.i], d = Math.hypot(P.x - x, P.y - y) || 1; MT.Body.setVelocity(ball, { x: ((P.x - x) / d) * 24, y: ((P.y - y) / d) * 24 }); }
      else if (pl.ev === 'sling') { const nx = pl.i ? -0.94 : 0.94, ny = -0.34, vn = V.x * nx + V.y * ny; if (vn < 1) MT.Body.setVelocity(ball, { x: V.x + nx * (21 - vn), y: V.y + ny * (21 - vn) }); }
      else if (pl.ev === 'toy') { const d = Math.hypot(P.x - b.position.x, P.y - b.position.y) || 1; MT.Body.setVelocity(ball, { x: ((P.x - b.position.x) / d) * 17, y: ((P.y - b.position.y) / d) * 17 }); }
      else if (pl.ev === 'ramp') { if (V.y > -3 || p.ramp) continue; }
      st._evs.push({ ev: pl.ev, i: pl.i, s });
    } });
    fx('big');
  },
  ballMask(s) { return 1 | 0x1e | (32 << s); },
  toLane(st, p) { /* la bille du joueur se pose sur le ressort */
    const s = p.seat; if (st._b[s]) MT.Composite.remove(st._w.world, st._b[s]);
    const b = MT.Bodies.circle(FP_LANE[0], FP_LANE[1], 18, { restitution: 0.45, friction: 0.005, frictionAir: 0.0015, density: 0.002, collisionFilter: { category: 2 << s, mask: this.ballMask(s) } }); b.plugin = { s };
    st._b[s] = b; MT.Composite.add(st._w.world, b); p.q = 'lane'; st.lane = s; st.comp = 0; p.pull = null; p.idle = 0; p._pt = rnd(0.7, 1.4); p.bt = 0; p.trail = [];
  },
  launch(st, p) { const b = st._b[p.seat], v = 12 + 21 * clamp(st.comp, 0, 1); MT.Body.setVelocity(b, { x: 0, y: -v }); p.q = 'play'; p.save = 6; st.lane = -1; st.comp = 0; p.pull = null; fx('swish'); },
  flip(f, side, up) { /* en butée : on fige exactement la palette */
    const rest = side * 0.5, top = -side * 0.45, a = f.angle, tol = 0.03, px = side > 0 ? FP.lx : FP.rx;
    const atLim = up ? (side > 0 ? a <= top + tol : a >= top - tol) : (side > 0 ? a >= rest - tol : a <= rest + tol);
    if (atLim) { const t = up ? top : rest; MT.Body.setAngle(f, t); MT.Body.setAngularVelocity(f, 0); MT.Body.setVelocity(f, { x: 0, y: 0 }); MT.Body.setPosition(f, { x: px + side * Math.cos(t) * FP.L / 2, y: FP.y + side * Math.sin(t) * FP.L / 2 }); return; }
    MT.Body.setAngularVelocity(f, up ? -side * 0.55 : side * 0.3);
  },
  gain(st, s, v, x, y, lab) { const p = st.players[s]; p.pts += v; st.pops.push({ x, y, v: lab || '+' + v, t: 0, s }); },
  say2(st, p, lab, t) { p.fb = { lab, t: t || 1.4 }; },
  zone(st, ev) { /* à qui appartient ce doigt, et quel côté */
    if (ev.seat >= 0) return { s: ev.seat, side: ev.x < 500 ? 'L' : 'R' };
    const hum = st.players.filter((p) => !p.bot); if (!hum.length) return null; const n = hum.length, w = 1000 / n, i = clamp(Math.floor(ev.x / w), 0, n - 1);
    return { s: hum[i].seat, side: ev.x - i * w < w / 2 ? 'L' : 'R' };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.pk === 'pick') {
      for (const ev of raw || []) { if (ev.ty !== 'd') continue; if (ev.seat >= 0 && st.players[ev.seat] && st.players[ev.seat].bot) continue; FP_TH.forEach((t, i) => { const [x, y, w, h] = this.pickRect(st, i); if (ev.x > x && ev.x < x + w && ev.y > y && ev.y < y + h) { st.theme = t.id; fx('pop'); } }); if (st.theme) break; }
      st._pt -= dt; if (!st.theme && st._pt <= 0) st.theme = pick(FP_TH).id;
      if (st.theme) this.build(st); return;
    }
    if (!st._w) return; const T = st.time || 0;
    /* commandes */
    st._ptr = st._ptr || {};
    if (st.phase === 'play') for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') { const s = ev.seat >= 0 ? ev.seat : (st.players.find((p) => !p.bot) || {}).seat; const p = st.players[s]; if (!p || p.bot) continue; const a = String(ev.id).split(':')[1];
        if (p.q === 'lane') { if (ev.ty === 'kd') p.kc = 1; else { p.kc = 0; if (st.comp > 0.05) this.launch(st, p); } continue; }
        const k = 'k' + s + a; if (ev.ty === 'ku') delete st._ptr[k]; else st._ptr[k] = { s, v: a === 'left' ? 'L' : a === 'right' ? 'R' : 'B' }; continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const z = this.zone(st, ev); if (!z) continue; const p = st.players[z.s]; if (!p || p.bot || p.out) continue;
        if (p.q === 'lane') { p.pull = { y0: ev.y, key }; continue; } st._ptr[key] = { s: z.s, v: z.side }; fx('tick'); continue; }
      const q = st._ptr[key]; if (q && ev.ty === 'u') { delete st._ptr[key]; continue; }
      for (const p of st.players) if (p.pull && p.pull.key === key) { if (ev.ty === 'm') { st.comp = clamp((ev.y - p.pull.y0) / 260, 0, 1); p.idle = 0; } else if (ev.ty === 'u') { if (st.comp > 0.05) this.launch(st, p); else p.pull = null; } }
    }
    for (const p of st.players) { p.L = 0; p.R = 0; }
    for (const k in st._ptr) { const q = st._ptr[k], p = st.players[q.s]; if (!p) continue; if (q.v === 'L' || q.v === 'B') p.L = 1; if (q.v === 'R' || q.v === 'B') p.R = 1; }
    /* file d'attente du lanceur : une bille à la fois dans le couloir */
    if (st.lane < 0) { const laneBusy = st.players.some((p) => p.q === 'play' && st._b[p.seat] && st._b[p.seat].position.x > 862 && st._b[p.seat].position.y > 900); const nx = st.players.find((p) => p.q === 'wait' && !p.out); if (nx && !laneBusy) this.toLane(st, nx); }
    if (st.lane >= 0) { const p = st.players[st.lane], b = st._b[st.lane]; if (p.kc) st.comp = Math.min(1, st.comp + dt * 0.9);
      if (p.bot) { p._pt -= dt; st.comp = Math.min(p._cmp || (p._cmp = rnd(0.75, 0.98)), st.comp + dt * 1.3); if (p._pt <= 0) { p._cmp = 0; this.launch(st, p); } }
      else { p.idle = (p.idle || 0) + dt; if (p.idle > 12 && !p.pull) { st.comp = 0.85; this.launch(st, p); } }
      if (p.q === 'lane') { MT.Body.setPosition(b, { x: FP_LANE[0], y: FP_LANE[1] + st.comp * 36 }); MT.Body.setVelocity(b, { x: 0, y: 0 }); } }
    /* robots */
    for (const p of st.players) { if (!p.bot || p.q !== 'play') continue; const B = st._b[p.seat]; const b = B.position, v = B.velocity, near = b.y > FP.y - 125 && b.y < FP.y + 12 && v.y > 1.5 && b.x < 860; if (B.speed < 2) { p._l = Math.min(p._l, 0); p._r = Math.min(p._r, 0); } const sk = [0, 0.3, 0.5, 0.7][p.bot]; if (near && Math.random() < sk) { if (b.x < FP.cx + 25) p._l = 0.25; if (b.x > FP.cx - 25) p._r = 0.25; } p._l -= dt; p._r -= dt; p.L = p._l > 0 ? 1 : 0; p.R = p._r > 0 ? 1 : 0; }
    /* trou central : garde une bille puis la recrache */
    if (st.sauc) { const b = st._b[st.sauc.s]; st.sauc.t -= dt; if (b) { MT.Body.setPosition(b, { x: FP_SAUCER[0], y: FP_SAUCER[1] }); MT.Body.setVelocity(b, { x: 0, y: 0 }); } if (st.sauc.t <= 0) { if (b) MT.Body.setVelocity(b, { x: rnd(-7, 7), y: -16 }); st.sauc = null; st._sc = 0.6; fx('knock'); } }
    else { st._sc = Math.max(0, (st._sc || 0) - dt); if (!st._sc) for (const p of st.players) { const b = st._b[p.seat]; if (p.q === 'play' && !p.ramp && b && dist(b.position.x, b.position.y, FP_SAUCER[0], FP_SAUCER[1]) < 24 && b.speed < 16) { st.sauc = { s: p.seat, t: 1.2 }; this.gain(st, p.seat, 1000 * p.mult, FP_SAUCER[0], FP_SAUCER[1] - 40); fx('goal'); break; } } }
    { const th = this.th(st), a = T * 1.1; let x = 465 + Math.sin(a) * 150, y = 862; if (th.path === '8') y += Math.sin(a * 2) * 38; else if (th.path === 'o') y += Math.cos(a) * 40; MT.Body.setPosition(st._toy, { x, y }); st.toy = [x, y, Math.max(0, st.toy[2] - dt), Math.cos(a) >= 0 ? 1 : -1]; }
    st.spin = st.spin.map((v) => v * Math.exp(-1.5 * dt));
    for (const p of st.players) { p.rcT = Math.max(0, p.rcT - dt); if (!p.rcT) p.rc = 0;
      if (p.ramp) { const r = FP_RAMP[p.ramp.i], b = st._b[p.seat]; p.ramp.t += dt / 1.25; const [x, y] = fpPath(r.pts, p.ramp.t); MT.Body.setPosition(b, { x, y }); MT.Body.setVelocity(b, { x: 0, y: 0 });
        if (p.ramp.t >= 1) { b.collisionFilter.mask = this.ballMask(p.seat); MT.Body.setVelocity(b, { x: r.out[0], y: r.out[1] }); p.ramp = null; fx('swish'); } } }
    for (let i = 0; i < 3; i++) { for (const p of st.players) { const f = st._f[p.seat]; this.flip(f[0], 1, !!p.L); this.flip(f[1], -1, !!p.R); } MT.Engine.update(st._w, Math.min(dt, 1 / 30) * 1000 / 3); }
    for (const p of st.players) { const B = st._b[p.seat]; if (!B || p.q !== 'play') continue;
      { const q = B.position, a0 = p._anc; if (p.ramp || (st.sauc && st.sauc.s === p.seat) || p.L || p.R || !a0 || dist(q.x, q.y, a0.x, a0.y) > 6) p._anc = { x: q.x, y: q.y, t: 0 }; else if ((a0.t += dt) > 1) { MT.Body.setVelocity(B, { x: Math.sign(FP.cx - q.x) * 4, y: -3 }); p._anc = null; } }
      if (B.speed > 32) MT.Body.setVelocity(B, { x: (B.velocity.x * 32) / B.speed, y: (B.velocity.y * 32) / B.speed }); }
    /* événements de jeu */
    for (const ev of st._evs.splice(0)) {
      const p = st.players[ev.s], s = ev.s; if (!p) continue;
      if (ev.ev === 'bump') { st.bf[ev.i] = 0.25; const [x, y] = st.bump[ev.i]; this.gain(st, s, 100 * p.mult, x, y - 70); fx('pop'); }
      else if (ev.ev === 'sling') { st.sf[ev.i] = 0.2; this.gain(st, s, 50, ev.i ? 730 : 200, 1240); fx('knock'); }
      else if (ev.ev === 'roll' && !p.roll[ev.i]) { p.roll[ev.i] = 1; this.gain(st, s, 250, FP_ROLL[ev.i], 260); fx('tick');
        if (p.roll.every((v) => v)) { p.mult = Math.min(5, p.mult + 1); p.roll = [0, 0, 0]; this.say2(st, p, this.th(st).let.split('').join('-') + ' ! ×' + p.mult, 1.8); fx('big'); } }
      else if (ev.ev === 'drop' && !st.drop[ev.i]) { st.drop[ev.i] = 1; MT.Composite.remove(st._w.world, st._drop[ev.i]); const [x, y] = FP_DROP[ev.i]; this.gain(st, s, 300, x + 60, y); fx('hit');
        if (st.drop.every((v) => v)) { this.gain(st, s, 1500 * p.mult, 250, 850, 'Cibles ! +' + 1500 * p.mult); st.dropT = 1.5; fx('goal'); } }
      else if (ev.ev === 'ramp' && !p.ramp && p.q === 'play') { p.ramp = { i: ev.i, t: 0 }; st._b[s].collisionFilter.mask = 0; st.spin[ev.i] = 30; p.rc++; p.rcT = 5; const v = 750 * p.mult * p.rc, [ex, ey] = FP_RAMP[ev.i].e; this.gain(st, s, v, ex, ey - 70, (p.rc > 1 ? 'COMBO ×' + p.rc + ' ' : 'RAMPE ') + '+' + v); this.say2(st, p, p.rc > 1 ? 'COMBO RAMPES ×' + p.rc + ' !' : 'RAMPE !', 1.2); fx(p.rc > 1 ? 'big' : 'goal'); }
      else if (ev.ev === 'toy') { st.toy[2] = 0.35; this.gain(st, s, 500 * p.mult, st.toy[0], st.toy[1] - 60); fx('whistle'); }
      else if (ev.ev === 'stand') { st.stand[ev.i] = 0.4; const [x, y] = FP_STAND[ev.i]; this.gain(st, s, 200, x - 60, y); fx('hit'); }
    }
    if (st.dropT > 0) { st.dropT -= dt; if (st.dropT <= 0) { st.drop = st.drop.map(() => 0); for (const b of st._drop) MT.Composite.add(st._w.world, b); } }
    st.bf = st.bf.map((v) => Math.max(0, v - dt)); st.sf = st.sf.map((v) => Math.max(0, v - dt)); st.stand = st.stand.map((v) => Math.max(0, v - dt));
    for (const q of st.pops) q.t += dt; st.pops = st.pops.filter((q) => q.t < 1);
    /* instantané pour l'affichage */
    st.fls = {}; st.balls = {}; for (const p of st.players) { st.fls[p.seat] = st._f[p.seat].map(mtSnap); const b = st._b[p.seat]; if (b && p.q !== 'wait' && !p.out) { const s2 = mtSnap(b); st.balls[p.seat] = s2; p.trail.push([s2[0], s2[1]]); if (p.trail.length > 7) p.trail.shift(); } if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; } }
    if (st.phase !== 'play') return;
    /* billes perdues, relances */
    for (const p of st.players) {
      if (p.q !== 'play') continue; const B = st._b[p.seat]; p.save = Math.max(0, p.save - dt); p.bt += dt; if (p.bt > 90 && !p.ramp) MT.Body.setPosition(B, { x: FP.cx, y: 1760 });
      if (!p.ramp && B.position.x > 862 && B.position.y > 1560 && B.velocity.y > 0.5) { /* retour dans le couloir du lanceur : pas de perte */ MT.Composite.remove(st._w.world, B); st._b[p.seat] = null; p.q = 'wait'; this.say2(st, p, 'Relance !', 1); continue; }
      if (B.position.y > 1740 || B.position.x < 0 || B.position.x > 1000) {
        MT.Composite.remove(st._w.world, B); st._b[p.seat] = null; if (st.sauc && st.sauc.s === p.seat) st.sauc = null;
        if (p.save > 0 && p.bt < 90) { this.say2(st, p, 'Bille sauvée !', 1.4); fx('good'); p.q = 'wait'; continue; }
        p.left--; p.mult = 1; p.roll = [0, 0, 0]; fx('fall');
        if (p.left <= 0) { p.out = 1; p.q = 'out'; this.say2(st, p, 'Partie finie : ' + p.pts, 3); } else { p.q = 'wait'; this.say2(st, p, 'Bille perdue !', 1.4); }
      }
    }
    if (st.players.every((p) => p.out)) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.8); }
  },
  drawBall(c, bx, by, col, r) { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(bx + 6 * r / 18, by + 9 * r / 18, r, r * 0.83, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(bx - r / 3, by - r * 0.4, 1, bx, by, r + 1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#d4dbe3'); g.addColorStop(0.75, '#6b7682'); g.addColorStop(1, '#2a3038'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(bx, by, r - 2, 0.3, 2.6); c.stroke(); },
  drawTable(c, st, vs) {
    const T = st.time || 0, H = FP.H, th = this.th(st), A = th.acc, vp = vs >= 0 ? st.players[vs] : null;
    { const g = c.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, th.wood[0]); g.addColorStop(0.03, th.wood[1]); g.addColorStop(0.06, th.wood[0]); g.addColorStop(0.94, th.wood[0]); g.addColorStop(0.97, th.wood[1]); g.addColorStop(1, th.wood[0]); c.fillStyle = g; rr(c, 0, 0, 1000, H, 46); c.fill(); }
    c.save(); c.beginPath(); c.moveTo(59, 1745); c.lineTo(59, 470); c.arc(500, 470, 441, Math.PI, 0); c.lineTo(941, 1745); c.closePath(); c.clip();
    { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, th.bg[0]); g.addColorStop(0.45, th.bg[1]); g.addColorStop(1, th.bg[2]); c.fillStyle = g; c.fillRect(0, 0, 1000, H); }
    c.save(); c.translate(465, 640); c.rotate(T * 0.03); for (let k = 0; k < 24; k++) { c.rotate(TAU / 24); c.fillStyle = th.ray[k % 2]; c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -110); c.lineTo(900, 110); c.closePath(); c.fill(); } c.restore();
    { const g = c.createRadialGradient(465, 640, 10, 465, 640, 330); g.addColorStop(0, th.glow); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 300, 1000, 700); }
    fpScene(c, th, T);
    c.save(); c.translate(FP.cx, 1120); c.rotate(-0.06); c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = th.title.length > 9 ? 64 : 84; c.font = `900 ${fs}px ${FONT}`; c.lineWidth = 14; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(th.title, 0, 0); { const g = c.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, th.tc[0]); g.addColorStop(1, th.tc[1]); c.fillStyle = g; } c.fillText(th.title, 0, 0); c.font = `800 26px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(th.sub, 0, 58); c.restore();
    const mult = vp ? vp.mult : Math.max(...st.players.map((p) => p.mult || 1)), roll = vp ? vp.roll : [0, 0, 0];
    for (let k = 0; k < 5; k++) fpLamp(c, FP.cx - 120 + k * 60, 1230, 16, A[2], mult > k, 'circle');
    c.font = `900 20px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.textAlign = 'center'; for (let k = 0; k < 5; k++) c.fillText('×' + (k + 1), FP.cx - 120 + k * 60, 1262);
    FP_ROLL.forEach((x, i) => { fpLamp(c, x, 430, 18, A[1], roll[i], 'arrow'); c.font = `900 26px ${FONT}`; c.fillStyle = roll[i] ? '#fff' : 'rgba(255,255,255,.4)'; c.fillText(th.let[i], x, 470); });
    for (let k = 0; k < 3; k++) fpLamp(c, 190, 790 + k * 80, 12, A[0], !st.drop[k], 'circle');
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + T * 0.8; fpLamp(c, FP_SAUCER[0] + Math.cos(a) * 52, FP_SAUCER[1] + Math.sin(a) * 52, 7, A[3], !!st.sauc || (k + Math.floor(T * 6)) % 8 < 2); }
    const sv = vp ? vp.save > 0 : st.players.some((p) => p.save > 0); fpLamp(c, FP.cx, 1470, 14, '#ff3b3b', sv, 'circle'); c.font = `800 17px ${FONT}`; c.fillStyle = sv ? '#fff' : 'rgba(255,255,255,.4)'; c.fillText('SAUVÉE', FP.cx, 1496);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(860, 600, 81, 1150);
    c.restore();
    c.beginPath(); c.arc(500, 470, 441, Math.PI, 0); c.lineWidth = 16; c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#b8c0cc'; c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
    for (const x of [89, 830]) { c.fillStyle = 'rgba(255,40,40,.14)'; c.fillRect(x - 30, 1240, 60, 420); fpLamp(c, x, 1420, 11, '#ff3b3b', sv); c.save(); c.translate(x, 1530); c.rotate(-Math.PI / 2); c.font = `900 18px ${FONT}`; c.fillStyle = 'rgba(255,140,140,.8)'; c.fillText('PERTE', 0, 0); c.restore(); }
    fpRail(c, [[59, 470], [59, 1745]], 12); fpRail(c, [[941, 470], [941, 1745]], 12); fpRail(c, [[860, 1745], [860, 600]], 12);
    fpRail(c, [[120, 1235], [120, 1345], [FP.lx - 6, FP.y - 8]], 11, A[0]); fpRail(c, [[800, 1235], [800, 1345], [FP.rx + 6, FP.y - 8]], 11, A[1]); fpPost(c, 120, 1232, 9); fpPost(c, 800, 1232, 9);
    fpRail(c, [[59, 700], [92, 720]], 8); fpRail(c, [[59, 990], [92, 970]], 8);
    for (const x of [292, 408, 522, 638]) { fpRail(c, [[x, 300], [x, 370]], 10, A[0]); fpPost(c, x, 300, 9); }
    FP_ROLL.forEach((x) => { c.strokeStyle = 'rgba(220,230,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 12, 330); c.lineTo(x, 356); c.lineTo(x + 12, 330); c.stroke(); });
    for (const [i, a, b, d] of [[0, [182, 1170], [262, 1395], [182, 1330]], [1, [740, 1170], [668, 1395], [740, 1330]]]) {
      c.fillStyle = A[i]; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(a[0], a[1] + 30); c.lineTo(d[0] + (i ? -1 : 1) * 30, d[1] - 10); c.lineTo(d[0], d[1] - 40); c.closePath(); c.fill();
      emoji(c, th.bump[(i + 2) % th.bump.length], (a[0] + b[0] + d[0]) / 3 - (i ? -6 : 6), (a[1] + b[1] + d[1]) / 3 + 10, 34, 0);
      const kick = st.sf[i] * 60, mx = (a[0] + b[0]) / 2 + (i ? -1 : 1) * kick, my = (a[1] + b[1]) / 2 - kick * 0.3;
      c.strokeStyle = '#111'; c.lineWidth = 15; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(mx, my, ...b); c.stroke(); c.strokeStyle = st.sf[i] ? '#fff' : '#e8e8e8'; c.lineWidth = 9; c.stroke();
      fpPost(c, ...a, 10); fpPost(c, ...b, 10); fpPost(c, ...d, 8);
    }
    FP_DROP.forEach(([x, y], i) => { if (st.drop[i]) { c.fillStyle = '#05030f'; rr(c, x - 12, y - 33, 24, 66, 4); c.fill(); return; } const g = c.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, '#fff'); g.addColorStop(0.2, A[0]); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x - 7, y - 28, 24, 66, 5); c.fill(); c.fillStyle = A[0]; rr(c, x - 11, y - 33, 22, 66, 5); c.fill(); c.fillStyle = g; rr(c, x - 11, y - 33, 22, 66, 5); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.fillText(String(i + 1), x, y + 1); });
    FP_STAND.forEach(([x, y], i) => { const hit = st.stand[i] > 0; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x - 7, y - 28, 24, 66, 5); c.fill(); c.fillStyle = hit ? '#fff' : A[2]; rr(c, x - 11 - (hit ? 4 : 0), y - 33, 22, 66, 5); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x - (hit ? 4 : 0), y, 7, 0, TAU); c.fill(); });
    { const [x, y] = FP_SAUCER; c.fillStyle = '#c8ced8'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); c.fillStyle = '#05030f'; c.beginPath(); c.arc(x, y, 22, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - 8, y - 10, 6, 0, TAU); c.fill(); }
    st.bump.forEach(([x, y, r], i) => { const f = st.bf[i] > 0, col = A[i % A.length];
      if (f) { const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,240,150,.7)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.arc(x + 6, y + 10, r + 8, 0, TAU); c.fill();
      c.fillStyle = '#1a1a2a'; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill();
      c.strokeStyle = f ? '#fff' : '#d0d6e0'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r - (f ? 6 : 2), 0, TAU); c.stroke();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 3, x, y, r * 0.78); g.addColorStop(0, '#fff'); g.addColorStop(0.35, f ? '#fff6b0' : col); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 0.74, 0, TAU); c.fill(); c.fillStyle = g; c.fill();
      c.save(); c.translate(x, y - 4); const sq = f ? 1.25 : 1 + Math.sin(T * 3 + i) * 0.04; c.scale(sq, sq); emoji(c, th.bump[i % th.bump.length], 0, 0, r * 0.82, 0); c.restore();
      c.font = `900 16px ${FONT}`; c.fillStyle = '#fff'; c.fillText('100', x, y + r * 0.6); });
    if (st.toy) { const [x, y, f, d] = st.toy; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 8, y + 22, 54, 14, 0, 0, TAU); c.fill(); c.save(); c.shadowColor = f ? '#fff' : A[3]; c.shadowBlur = f ? 34 : 16; c.fillStyle = f ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.18)'; rr(c, x - 50, y - 20, 100, 40, 18); c.fill(); c.restore();
      c.save(); c.translate(x, y - 6 + Math.sin(T * 8) * 3); c.scale(-d, 1); emoji(c, th.toy, 0, 0, 58, 0); c.restore(); c.font = `900 15px ${FONT}`; c.fillStyle = '#fff'; c.fillText('500', x, y + 32); }
    FP_RAMP.forEach((r, i) => { const [x, y] = r.e; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(x - 46, y + 22); c.lineTo(x - 34, y - 26); c.lineTo(x + 34, y - 26); c.lineTo(x + 46, y + 22); c.closePath(); c.fill();
      fpLamp(c, x, y + 52, 14, A[i], st.players.some((p) => p.ramp && p.ramp.i === i) || Math.floor(T * 3 + i) % 2, 'arrow');
      const sa = (st.spinA = st.spinA || [0, 0]); sa[i] += st.spin[i] * 0.016; const h = Math.abs(Math.cos(sa[i])) * 14; c.fillStyle = '#c8ced8'; rr(c, x - 30, y - 6 - h / 2, 60, Math.max(3, h), 2); c.fill(); fpPost(c, x - 38, y - 6, 5); fpPost(c, x + 38, y - 6, 5); });
    /* lanceur : ressort comprimé selon le tirage */
    { const pl = st.lane >= 0 ? st.comp * 36 : 0, x = 900, y0 = 1672 + pl; c.strokeStyle = '#c8ced8'; c.lineWidth = 4; c.beginPath(); for (let k = 0; k <= 14; k++) { const yy = y0 + (k / 14) * (1745 - y0); c.lineTo(x + (k % 2 ? 14 : -14), yy); } c.stroke(); c.fillStyle = '#ff3b3b'; rr(c, x - 22, y0 - 10, 44, 18, 8); c.fill();
      if (st.lane >= 0) { const p = st.players[st.lane]; c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, 870, 1320, 60, 200, 10); c.fill(); const g = c.createLinearGradient(0, 1510, 0, 1330); g.addColorStop(0, '#7CFFB2'); g.addColorStop(0.6, '#ffd84a'); g.addColorStop(1, '#ff3b3b'); c.fillStyle = g; rr(c, 878, 1510 - 180 * st.comp, 44, 180 * st.comp, 6); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, 900, 1290, 34, 0);
        if (!p.bot && st.comp < 0.05) { c.save(); c.globalAlpha = 0.5 + 0.5 * Math.sin(T * 6); c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText('⇩', 900, 1560 + Math.sin(T * 6) * 10); c.restore(); } } }
    /* flippers de chaque joueur : les miens bien visibles, ceux des autres en transparence */
    const order = st.players.filter((p) => !p.out).sort((a, b) => (a.seat === vs) - (b.seat === vs));
    for (const p of order) { const fl = st.fls && st.fls[p.seat]; if (!fl) continue; const mine = vs < 0 || p.seat === vs; c.save(); c.globalAlpha = mine ? 1 : 0.3;
      for (const [i, f] of fl.entries()) { c.save(); c.translate(f[0] + 4, f[1] + 8); c.rotate(f[2]); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -FP.L / 2, -14, FP.L, 28, 14); c.fill(); c.restore();
        c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); const side = i ? -1 : 1; c.fillStyle = SEATS[p.seat].c; rr(c, -FP.L / 2 - 3, -17, FP.L + 6, 34, 17); c.fill(); const g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9cfda'); c.fillStyle = g; rr(c, -FP.L / 2 + 2, -11, FP.L - 4, 22, 11); c.fill();
          c.fillStyle = SEATS[p.seat].d; c.font = `900 14px ${FONT}`; c.fillText(th.e + ' ' + p.name.slice(0, 6).toUpperCase(), side * 6, 1); const px = -side * (FP.L / 2 - 14); c.fillStyle = '#9aa4b4'; c.beginPath(); c.arc(px, 0, 9, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - 2, -2, 3, 0, TAU); c.fill(); c.restore(); }
      c.restore(); }
    /* billes au sol */
    for (const p of st.players) { const b = st.balls && st.balls[p.seat]; if (!b || p.ramp) continue; p.trail.forEach(([x, y], k) => { c.fillStyle = `rgba(200,220,255,${(k / p.trail.length) * 0.16})`; c.beginPath(); c.arc(x, y, 18 * (k / p.trail.length), 0, TAU); c.fill(); }); this.drawBall(c, b[0], b[1], SEATS[p.seat].c, 18); }
    FP_RAMP.forEach((r, i) => { const N = 60, pts = []; for (let k = 0; k <= N; k++) pts.push(fpPath(r.pts, k / N));
      const side = (o) => pts.map(([x, y], k) => { const [x2, y2] = pts[Math.min(N, k + 1)], [x1, y1] = pts[Math.max(0, k - 1)], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1; return [x - (dy / d) * o, y + (dx / d) * o]; });
      const Aa = side(26), Bs = side(-26); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); Aa.forEach(([x, y], k) => (k ? c.lineTo(x + 10, y + 16) : c.moveTo(x + 10, y + 16))); Bs.slice().reverse().forEach(([x, y]) => c.lineTo(x + 10, y + 16)); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); Aa.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); Bs.slice().reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
      for (const S of [Aa, Bs]) fpRail(c, S, 7, th.rail[i]);
      for (let k = 6; k < N; k += 6) { const [x, y] = pts[k], [x2, y2] = pts[k + 1]; c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); c.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * ((Math.floor(T * 12) - k / 6) % 5 === 0 ? 1 : 0)})`; c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.closePath(); c.fill(); c.restore(); } });
    for (const p of st.players) { const b = st.balls && st.balls[p.seat]; if (b && p.ramp) this.drawBall(c, b[0], b[1], SEATS[p.seat].c, 21); }
    { c.fillStyle = '#2a2f3a'; c.beginPath(); c.moveTo(59, 1745); c.lineTo(59, 1640); c.lineTo(FP.lx - 10, FP.y + 60); c.lineTo(FP.rx + 10, FP.y + 60); c.lineTo(860, 1640); c.lineTo(860, 1745); c.closePath(); c.fill(); const g = c.createLinearGradient(0, 1600, 0, 1745); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill();
      c.font = `900 24px ${FONT}`; c.fillStyle = A[2]; c.fillText(vp ? (vp.out ? 'PARTIE FINIE' : 'BILLE ' + (4 - vp.left) + ' / 3') : th.n.toUpperCase(), FP.cx, 1690); c.font = `800 18px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText(st.players.length > 1 && E.mode === 'local' && st.players.filter((p) => !p.bot).length > 1 ? 'chacun sa part de l’écran : ◀ ▶' : '◀ gauche   ·   droite ▶', FP.cx, 1722); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const q of st.pops) { c.save(); c.globalAlpha = Math.min(1, (1 - q.t) * 3); c.font = `900 ${q.v.length > 6 ? 34 : 30}px ${FONT}`; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(q.v, q.x, q.y - q.t * 50); c.fillStyle = st.players.length > 1 ? SEATS[st.players[q.s].seat].c : '#fff'; c.fillText(q.v, q.x, q.y - q.t * 50); c.restore(); }
  },
  drawPick(c, st) {
    const H = st.H || 1000, T = st.time || 0; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 56px ${FONT}`; c.fillText('Choisis ton plateau', 500, 200); c.font = `700 28px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(st.players.every((p) => p.bot) ? 'Les robots choisissent…' : 'Touche un plateau', 500, 262);
    FP_TH.forEach((t, i) => { const [x, y, w, h] = this.pickRect(st, i); c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 5, y + 8, w, h, 26); c.fill(); c.beginPath(); rr(c, x, y, w, h, 26); c.clip(); const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, t.bg[0]); g.addColorStop(0.5, t.bg[1]); g.addColorStop(1, t.bg[2]); c.fillStyle = g; c.fillRect(x, y, w, h);
      c.translate(x + w / 2, y + h * 0.42); c.rotate(T * 0.2); for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); c.fillStyle = t.ray[k % 2]; c.beginPath(); c.moveTo(0, 0); c.lineTo(300, -50); c.lineTo(300, 50); c.closePath(); c.fill(); } c.restore();
      emoji(c, t.e, x + w / 2, y + h * 0.4 + Math.sin(T * 3 + i) * 4, Math.min(90, h * 0.42), 0); t.bump.slice(0, 3).forEach((b, k) => emoji(c, b, x + 40 + k * 26, y + 30, 22, 0));
      c.font = `900 ${Math.min(30, h * 0.14)}px ${FONT}`; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(t.n, x + w / 2, y + h - 32); c.fillStyle = t.tc[0]; c.fillText(t.n, x + w / 2, y + h - 32);
      c.strokeStyle = st.theme === t.id ? '#fff' : 'rgba(255,255,255,.25)'; c.lineWidth = st.theme === t.id ? 6 : 2; rr(c, x, y, w, h, 26); c.stroke(); });
  },
  draw(c, st) {
    const H = st.H || 1000, V = this.view(st); c.fillStyle = '#0b0618'; c.fillRect(0, 0, 1000, Math.max(H, 1000));
    if (st.pk === 'pick' || !st.bump) { this.drawPick(c, st); return; }
    const th = this.th(st); if (SOUND && typeof musicPlay === 'function' && AU.style !== th.mus) musicPlay(th.mus);
    const vs = E.mode === 'local' && st.players.filter((p) => !p.bot).length > 1 ? -1 : pzViewSeat(st);
    c.save(); c.translate(V.ox, V.oy); c.scale(V.k, V.k); c.textAlign = 'center'; c.textBaseline = 'middle'; this.drawTable(c, st, vs); c.restore();
    /* afficheur à points (DMD) */
    const p = vs >= 0 ? st.players[vs] : st.players.reduce((a, q) => (q.pts > a.pts ? q : a), st.players[0]), fbP = vs >= 0 ? p : st.players.find((q) => q.fb), dy = Math.max(110, V.oy - 120), dh = Math.min(110, Math.max(70, V.oy - 130));
    const lab = fbP && fbP.fb ? (vs < 0 && st.players.length > 1 ? fbP.name + ' : ' : '') + fbP.fb.lab : null;
    if (V.oy > 150) { c.fillStyle = '#1a0d05'; rr(c, 140, dy, 720, dh, 16); c.fill(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 4; c.stroke();
      c.save(); c.beginPath(); rr(c, 150, dy + 8, 700, dh - 16, 10); c.clip(); c.fillStyle = '#2a1200'; c.fillRect(150, dy, 700, dh); c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 150; x < 850; x += 6) c.fillRect(x, dy, 2, dh); for (let y = dy; y < dy + dh; y += 6) c.fillRect(150, y, 700, 2);
      c.shadowColor = '#ff8a1c'; c.shadowBlur = 12; c.fillStyle = '#ff9a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${dh * (lab && lab.length > 16 ? 0.3 : 0.42)}px ${FONT}`;
      c.fillText(lab || String(p.pts).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), 500, dy + dh * 0.42); c.font = `800 ${dh * 0.2}px ${FONT}`; c.fillText(th.n.toUpperCase() + '  ·  ' + (vs < 0 && st.players.length > 1 ? 'EN TÊTE : ' : '') + (p.bot ? 'ROBOT ' : '') + p.name.toUpperCase() + '  ·  ×' + p.mult, 500, dy + dh * 0.8); c.restore(); }
    else if (lab) say(c, lab, 0, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
    hudPills(c, st, (q) => String(q.pts) + (q.out ? ' ✓' : ' ' + '●'.repeat(Math.max(0, q.left))), 60, { dead: (q) => q.out });
  },
});
