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
    const base = sh === 'tri' ? (() => { const b = MT.Bodies.fromVertices(EQ_PL.x, EQ_GR - sh_h / 3, [[{ x: 0, y: -sh_h * 2 / 3 }, { x: sh_h * 0.6, y: sh_h / 3 }, { x: -sh_h * 0.6, y: sh_h / 3 }]], bo); MT.Body.setPosition(b, { x: EQ_PL.x, y: EQ_GR - sh_h / 3 }); return b; })() /* pointe en haut, comme dessiné */ : sh === 'ball' || sh === 'log' ? MT.Bodies.circle(EQ_PL.x, cy, sh_h / 2, bo) : MT.Bodies.rectangle(EQ_PL.x, cy, sh === 'spring' ? 90 : sh_h, sh_h, bo);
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
    if (sh === 'tri') { /* mêmes sommets que le dessin (pointe en haut) : forme physique = forme affichée */ const r = w / 1.7; delete o.angle; const b = MT.Bodies.fromVertices(x, y, [[0, 1, 2].map((i) => ({ x: Math.cos(-Math.PI / 2 + (i * TAU) / 3) * r, y: Math.sin(-Math.PI / 2 + (i * TAU) / 3) * r }))], o); MT.Body.setPosition(b, { x, y }); MT.Body.setAngle(b, a); return b; }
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
  how: 'À chaque manche, les deux pilotes ont le même véhicule : voitures, motos ou monster trucks, dans une arène en cuvette. Chacun a deux boutons dans son coin : AVANT pour foncer, ARRIÈRE pour reculer (aucun bouton : tu roules en roue libre). Le but : toucher la TÊTE de l’autre pilote avec ton véhicule (roues, carrosserie…), sans te faire toucher la tienne ! On peut se retourner, faire des sauts et des loopings ; un véhicule retourné et immobile se remet tout seul sur ses roues. 3 points pour gagner.',
  round(st) {
    const e = mtWorld(1.1); st._w = e; const G = ccGround(); st.ground = G;
    const parts = []; for (let i = 0; i < G.length - 1; i++) { const [x1, y1] = G[i], [x2, y2] = G[i + 1], L = Math.hypot(x2 - x1, y2 - y1); parts.push(MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2 + 30, L + 4, 60, { isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), friction: 1 })); }
    const slick = { isStatic: true, friction: 0, restitution: 0.4 }; // murs glissants : on ne grimpe pas aux murs
    parts.push(MT.Bodies.rectangle(-30, 300, 60, 1400, slick), MT.Bodies.rectangle(1630, 300, 60, 1400, slick), MT.Bodies.rectangle(800, -40, 1700, 60, slick));
    MT.Composite.add(e.world, parts);
    const kind = ri(0, 2); st._v = st.players.map((p, i) => this.vehicle(e, i, kind)); /* même véhicule pour les deux : duel équilibré */ st.flip = []; st.v = []; st.t = 0; st.hit = null;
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
        /* retourné et immobile : le véhicule se remet sur ses roues tout seul (plus de blocage) */
        const a = ((v.body.angle % TAU) + TAU) % TAU, upside = a > 1.9 && a < TAU - 1.9;
        if (upside && v.body.speed < 4) { p._up = (p._up || 0) + dt; if (p._up > 1.2) { p._up = 0; const sgn = a < Math.PI ? -1 : 1; MT.Body.setVelocity(v.body, { x: v.body.velocity.x, y: -15 }); MT.Body.setAngularVelocity(v.body, sgn * 0.22); st.flip.push({ x: v.body.position.x, y: v.body.position.y - 60, t: 0 }); fx('swish'); } } else p._up = 0;
      });
    }
    mtStep(st._w, Math.min(dt, 1 / 30));
    if (st.flip) { for (const f of st.flip) f.t += dt; st.flip = st.flip.filter((f) => f.t < 1); }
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
    for (const f of st.flip || []) { c.save(); c.globalAlpha = Math.max(0, 1 - f.t); c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 6; c.strokeText('Hop !', f.x, f.y - f.t * 40); c.fillText('Hop !', f.x, f.y - f.t * 40); c.restore(); }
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

/* ---------- FLIPPER : plateaux tous différents (1 ou 2 écrans), billes de tous les joueurs en même temps ---------- */
/* coordonnées : largeur 1000 ; couloir du lanceur à droite (x 860-941) ; un écran = 1900 de haut, deux écrans = 3600 */
const FPW = { L: 59, R: 941, LANE: 860, VH: 1900 };
function fpPath(pts, t) { /* Catmull-Rom le long des points */
  const n = pts.length - 1, f = clamp(t, 0, 0.9999) * n, i = Math.floor(f), u = f - i, P = (k) => pts[clamp(k, 0, n)];
  const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return [q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])];
}
function fpArc(cx, cy, r, a0, a1, n) { const out = []; for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
/* constructeur de plateau : tout est décrit par des données, la physique et le dessin les lisent */
function fpNew(HT, two) {
  const L = { HT, two, walls: [], polys: [], bump: [], posts: [], slings: [], drops: [], stands: [], rolls: [], saucers: [], tps: [], ramps: [], rotors: [], toys: [], flips: [], spins: [], lane: [900, HT - 100] };
  const B = {
    wall(pts, o) { L.walls.push(Object.assign({ pts, w: 12 }, o || {})); return B; },
    poly(pts, o) { L.polys.push(Object.assign({ pts }, o || {})); return B; },
    bump(x, y, r) { L.bump.push([x, y, r || 46]); return B; },
    post(x, y, r) { L.posts.push([x, y, r || 11]); return B; },
    sling(i, a, b, d) { L.slings.push({ i, a, b, d }); return B; },
    drop(x, y, ang) { L.drops.push([x, y, ang || 0]); return B; },
    stand(x, y, ang) { L.stands.push([x, y, ang || 0]); return B; },
    rolls(xs, y) { xs.forEach((x) => L.rolls.push([x, y])); const d = xs.length > 1 ? (xs[1] - xs[0]) / 2 : 58; [xs[0] - d, ...xs.map((x) => x + d)].forEach((x) => { L.posts.push([x, y - 45, 11]); L.walls.push({ pts: [[x, y - 45], [x, y + 25]], w: 10, acc: 1 }); }); return B; },
    saucer(x, y) { L.saucers.push([x, y]); return B; },
    tp(a, b, v) { L.tps.push({ a, b, v }); return B; },
    ramp(pts, out) { L.ramps.push({ e: pts[0], pts, out }); return B; },
    rotor(x, y, len, w) { L.rotors.push({ x, y, len, w }); return B; },
    toy(o) { L.toys.push(o); return B; },
    flip(x, y, side, len) { L.flips.push({ x, y, side, L: len || 140 }); return B; },
    spin(x, y, w) { L.spins.push([x, y, w || 60]); return B; },
    /* bas de plateau classique : flippers, élastiques, couloirs de retour et de perte */
    bottom(FY, o) { o = o || {};
      B.flip(300, FY, 1).flip(630, FY, -1);
      B.wall([[126, FY - 325], [126, FY - 215], [294, FY - 8]], { acc: 0 }).wall([[794, FY - 325], [794, FY - 215], [636, FY - 8]], { acc: 1 }); B.post(126, FY - 328, 11).post(794, FY - 328, 11);
      B.sling(0, [196, FY - 390], [270, FY - 165], [196, FY - 230]).sling(1, [726, FY - 390], [660, FY - 165], [726, FY - 230]); /* couloirs de retour assez larges pour la bille */
      if (o.post) B.post(465, FY + 92, 13);
      L.apron = FY; return B; },
    /* bas d'une zone haute (2 écrans) : paire de flippers qui laisse tomber la bille vers l'écran du bas */
    upperBottom(FY) { B.flip(300, FY, 1).flip(630, FY, -1); B.wall([[125, FY - 170], [294, FY - 8]], { acc: 0 }).wall([[800, FY - 170], [636, FY - 8]], { acc: 1 }); B.post(125, FY - 172, 10).post(800, FY - 172, 10); L.upFY = FY; return B; },
    frame(o) { o = o || {}; /* arche du haut, murs, couloir du lanceur */
      B.wall(fpArc(500, 470, 441, Math.PI, 2 * Math.PI, 20), { w: 12, frame: 1 }).wall([[FPW.L, 470], [FPW.L, HT]], { frame: 1 }).wall([[FPW.R, 470], [FPW.R, HT]], { frame: 1 }).wall([[FPW.LANE, o.laneTop || 600], [FPW.LANE, HT]], { frame: 1 }).wall([[862, HT - 34], [940, HT - 34]], { frame: 1, hidden: 1 }); B.post(FPW.LANE, o.laneTop || 600, 12); /* haut du couloir arrondi */
      return B; },
  };
  return { L, B };
}
const FP_TABLES = {
  /* ESPACE : 2 écrans. En bas, un ascenseur vers les étoiles ; en haut, un satellite qui tourne et un trou noir qui renvoie en bas */
  espace() { const { L, B } = fpNew(3600, true); B.frame();
    /* zone haute */
    B.rolls([350, 465, 580], 300); B.bump(360, 560, 48).bump(570, 560, 48).bump(465, 725, 48); B.rotor(465, 1010, 170, 1.4);
    B.saucer(250, 1180); B.tp([680, 1200], [465, 2080], [0, 6]); B.stand(760, 880, 0).stand(760, 960, 0);
    B.wall([[125, 1250], [125, 2300]], { acc: 0 }).wall([[800, 1250], [800, 2300]], { acc: 1 }); B.post(125, 1248).post(800, 1248);
    B.upperBottom(1640);
    /* zone basse */
    B.drop(170, 2420, 0).drop(170, 2500, 0).drop(170, 2580, 0); B.bump(390, 2380, 46).bump(560, 2470, 46); B.saucer(465, 2950); B.spin(92, 1900, 56).spin(830, 1900, 56);
    B.toy({ e: '🛸', path: 'h', cx: 465, cy: 2680, ax: 150, ay: 0, sp: 1.1, w: 100, h: 40 });
    B.ramp([[705, 2760], [745, 2450], [770, 1900], [770, 1300], [720, 700], [580, 330], [470, 260]], [0, 3]);
    B.bottom(3410); return L; },
  /* COPAINS À POILS : la niche au centre, 4 champignons en carré, boucles à gauche et à droite, un terrier qui téléporte */
  compagnie() { const { L, B } = fpNew(1900, false); B.frame();
    B.rolls([350, 465, 580], 300); B.bump(300, 560, 44).bump(630, 560, 44).bump(300, 760, 44).bump(630, 760, 44);
    B.wall([[140, 1120], [140, 560]], { acc: 0 }).wall([[790, 1120], [790, 560]], { acc: 1 }); B.post(140, 1123).post(790, 1123); B.spin(100, 850, 56).spin(825, 850, 56);
    B.poly([[365, 1040], [465, 925], [565, 1040], [565, 1150], [365, 1150]], { kind: 'house' }); B.saucer(465, 1205);
    B.toy({ e: '🐭', path: 'h', cx: 465, cy: 660, ax: 55, ay: 0, sp: 1.6, w: 90, h: 36 });
    B.tp([235, 1250], [465, 260], [0, 3]); B.stand(690, 1000, 0.25);
    B.bottom(1710, { post: 1 }); return L; },
  /* SAFARI : un 3e flipper à mi-hauteur, des champignons en haut à droite, une rangée de cibles, une rivière-rampe et un baobab qui tourne */
  safari() { const { L, B } = fpNew(1900, false); B.frame();
    B.rolls([300, 400, 500], 290); B.bump(610, 450, 44).bump(730, 590, 44).bump(570, 640, 44);
    for (let k = 0; k < 5; k++) B.drop(320 + k * 70, 1040, Math.PI / 2);
    B.flip(150, 1010, 1, 115); B.wall([[59, 900], [145, 995]], { acc: 0 });
    B.ramp([[255, 760], [165, 520], [255, 260], [500, 150], [765, 260], [830, 700], [830, 1300], [770, 1440]], [-6, 5]);
    B.rotor(430, 1250, 120, -0.9); B.toy({ e: '🦓', path: '8', cx: 465, cy: 880, ax: 150, ay: 34, sp: 1.1, w: 100, h: 40 }); B.saucer(700, 1150);
    B.bottom(1710); return L; },
  /* FAR WEST : la ville au centre, on tourne autour ; la banque s'ouvre par une porte étroite ; un train passe en haut ; une mine téléporte */
  western() { const { L, B } = fpNew(1900, false); B.frame();
    for (let k = 0; k < 4; k++) B.drop(345 + k * 80, 395, Math.PI / 2);
    B.poly([[300, 660], [465, 600], [630, 660], [630, 1010], [505, 1010], [505, 940], [425, 940], [425, 1010], [300, 1010]], { kind: 'town', parts: [[[300, 660], [425, 615], [425, 1010], [300, 1010]], [[505, 615], [630, 660], [630, 1010], [505, 1010]], [[425, 615], [465, 600], [505, 615], [505, 940], [425, 940]]] }); /* toit en pente : la bille n'y reste pas */ B.saucer(465, 985);
    B.toy({ e: '🚂', path: 'h', cx: 465, cy: 530, ax: 150, ay: 0, sp: 0.8, w: 110, h: 44 });
    B.bump(180, 760, 44).bump(745, 820, 44); B.spin(180, 1130, 70); B.tp([745, 1160], [160, 330], [3, 2]); B.stand(250, 1100, 0.3);
    B.bottom(1710, { post: 1 }); return L; },
  /* ARCADE : un pachinko de picots en haut, un losange de champignons, deux hélices */
  arcade() { const { L, B } = fpNew(1900, false); B.frame();
    B.rolls([350, 465, 580], 290);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = 175 + k * 100 + (r % 2 ? 50 : 0); if (x < 790) B.post(x, 420 + r * 75, 9); }
    B.bump(465, 870, 40).bump(345, 970, 40).bump(585, 970, 40).bump(465, 1070, 40);
    B.rotor(185, 1010, 100, 2.2).rotor(745, 1010, 100, -2.2);
    B.toy({ e: '👾', path: 'h', cx: 465, cy: 1240, ax: 160, ay: 0, sp: 1.5, w: 90, h: 40 }); B.saucer(160, 1270); B.stand(770, 1250, 0.3);
    B.bottom(1710); return L; },
  /* JUNGLE : trois branches qui tournent, un singe qui se balance sur une liane, une cascade-rampe et un 3e flipper */
  jungle() { const { L, B } = fpNew(1900, false); B.frame();
    B.rolls([380, 480, 580], 300); B.toy({ e: '🐒', path: 'pend', cx: 465, cy: 330, ax: 250, ay: 0.85, sp: 1.4, w: 70, h: 70 });
    B.bump(250, 640, 44).bump(690, 620, 44); B.rotor(300, 830, 130, 1.1).rotor(630, 830, 130, -1.1).rotor(465, 1020, 140, 1.6);
    B.wall([[140, 1160], [140, 560]], { acc: 0 }); B.post(140, 1163); B.spin(100, 900, 56);
    B.ramp([[465, 1215], [470, 1000], [430, 600], [300, 300], [150, 430], [98, 900], [100, 1300], [152, 1430]], [6, 5]);
    B.flip(785, 1080, -1, 110); B.wall([[860, 980], [790, 1070]], { acc: 1 }); B.saucer(260, 1180);
    B.bottom(1710); return L; },
  /* DÉSERT : la grande pyramide (chambre secrète au sommet), des dunes qui dévient, un mirage qui téléporte, une tornade */
  desert() { const { L, B } = fpNew(1900, false); B.frame();
    B.rolls([350, 465, 580], 290); B.bump(250, 640, 46).bump(680, 640, 46).bump(465, 500, 46);
    B.poly([[330, 1110], [600, 1110], [465, 880]], { kind: 'pyramid' }); B.saucer(465, 830);
    B.poly(fpArc(-100, 880, 250, -0.88, 0.88, 10), { kind: 'dune' }).poly(fpArc(1000, 900, 210, Math.PI - 0.84, Math.PI + 0.84, 10), { kind: 'dune' }); /* dunes pleines, collées aux murs : aucune poche */
    B.tp([170, 1150], [760, 330], [-3, 2]); B.toy({ e: '🌪️', path: 'o', cx: 465, cy: 1240, ax: 160, ay: 26, sp: 1.3, w: 90, h: 50 }); B.stand(770, 1180, 0.3);
    B.bottom(1710, { post: 1 }); return L; },
  /* CAUCHEMAR : 2 écrans. En haut le château hanté (tours, crypte, fantôme), en bas le cimetière et l'escalier hanté */
  cauchemar() { const { L, B } = fpNew(3600, true); B.frame();
    B.rolls([350, 465, 580], 300); B.poly([[195, 560], [247, 495], [300, 560], [300, 820], [195, 820]], { kind: 'tower' }).poly([[630, 560], [682, 495], [735, 560], [735, 820], [630, 820]], { kind: 'tower' }); /* toits pointus */ B.saucer(465, 700);
    B.bump(465, 520, 44); B.toy({ e: '👻', path: '8', cx: 465, cy: 1000, ax: 190, ay: 40, sp: 1, w: 80, h: 70 }); B.rotor(465, 1290, 150, 2.4);
    B.wall([[125, 1250], [125, 2300]], { acc: 0 }).wall([[800, 1250], [800, 2300]], { acc: 1 }); B.post(125, 1248).post(800, 1248);
    B.upperBottom(1640);
    B.poly([[280, 2170], [330, 2150], [345, 2240], [295, 2260]], { kind: 'grave' }).poly([[600, 2230], [650, 2210], [665, 2300], [615, 2320]], { kind: 'grave' }).poly([[440, 2380], [490, 2380], [490, 2460], [440, 2460]], { kind: 'grave' });
    B.bump(260, 2560, 44).bump(670, 2560, 44); B.drop(760, 2640, 0).drop(760, 2720, 0).drop(760, 2800, 0); B.saucer(465, 2950); B.spin(92, 1900, 56).spin(830, 1900, 56);
    B.ramp([[235, 2830], [190, 2500], [160, 1900], [170, 1200], [250, 600], [380, 330], [470, 270]], [0, 3]);
    B.tp([465, 2700], [465, 1100], [0, -4]);
    B.bottom(3410); return L; },
  /* TEMPLE PERDU : 2 écrans. En haut, couloirs en zigzag, rocher qui roule et l'idole d'or ; en bas, la rampe du serpent et une trappe */
  temple() { const { L, B } = fpNew(3600, true); B.frame();
    B.saucer(465, 330); B.post(395, 300, 12).post(535, 300, 12); B.wall([[395, 300], [395, 380]], { acc: 0 }).wall([[535, 300], [535, 380]], { acc: 1 });
    B.wall([[150, 560], [360, 640]], { acc: 0 }).wall([[780, 560], [570, 640]], { acc: 1 }).wall([[250, 800], [415, 860]], { acc: 0 }).wall([[680, 800], [515, 860]], { acc: 1 }); /* passage central assez large */
    B.bump(300, 470, 42).bump(630, 470, 42).bump(465, 690, 42);
    B.toy({ e: '🪨', path: 'h', cx: 465, cy: 1000, ax: 230, ay: 0, sp: 0.9, w: 80, h: 80 }); B.rotor(300, 1230, 110, 1.6).rotor(630, 1230, 110, -1.6);
    B.wall([[125, 1250], [125, 2300]], { acc: 0 }).wall([[800, 1250], [800, 2300]], { acc: 1 }); B.post(125, 1248).post(800, 1248);
    B.upperBottom(1640);
    for (let k = 0; k < 4; k++) B.drop(360 + k * 70, 2240, Math.PI / 2);
    B.bump(330, 2450, 44).bump(600, 2450, 44); B.rolls([400, 530], 2120); B.tp([200, 2700], [700, 1080], [-3, 0]);
    B.ramp([[705, 2760], [750, 2400], [770, 1900], [770, 1300], [700, 600], [560, 420], [465, 380]], [0, 3]);
    B.saucer(465, 2950); B.spin(92, 1900, 56).spin(830, 1900, 56);
    B.bottom(3410); return L; },
};
const FP_LCACHE = {};
function fpLayout(id) { return FP_LCACHE[id] || (FP_LCACHE[id] = FP_TABLES[id]()); }

/* ===== Habillage de saison des flippers : le plateau et sa physique ne changent pas, seulement le décor ===== */
const FP_SEA = { noel: { bump: ['🎁', '⛄', '🎄', '🔔', '🦌', '⭐'], sub: '🎄 Édition de Noël', glow: 'rgba(255,90,90,.35)' }, nouvelan: { bump: ['🎆', '🥂', '🎉', '⭐'], sub: '🎆 Spécial Nouvel An' }, hiver: { bump: ['❄️', '⛄', '🧊', '🌨️'], sub: '❄️ Édition d’hiver' }, halloween: { bump: ['🎃', '👻', '🦇', '💀'], sub: '🎃 Édition Halloween', glow: 'rgba(255,140,30,.35)' }, paques: { bump: ['🥚', '🐣', '🐰', '🌷'], sub: '🐣 Spécial Pâques' }, valentin: { bump: ['💖', '💝', '🌹', '💘'], sub: '💖 Saint-Valentin' } };
const _fpSeaC = new Map();
function fpSea(th) { const k = typeof AU !== 'undefined' && AU.sea, S = k && FP_SEA[k]; if (!S) return th; const key = th.id + k; if (!_fpSeaC.has(key)) _fpSeaC.set(key, Object.assign({}, th, { bump: S.bump, sub: S.sub || th.sub, glow: S.glow || th.glow, sea: k })); return _fpSeaC.get(key); }
function fpSeaDeco(c, th, T, HT, L) {
  const k = th.sea, cold = k === 'noel' || k === 'hiver' || k === 'nouvelan';
  c.save();
  if (cold) { /* neige accumulée en haut et le long des bords */ c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= 1000; x += 25) c.lineTo(x, 26 + Math.sin(x * 0.05) * 9 + Math.sin(x * 0.013) * 7); c.lineTo(1000, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(220,240,255,.5)'; for (let y = 60; y < HT; y += 140) { c.beginPath(); c.ellipse(FPW.L - 4, y, 10, 30, 0, 0, TAU); c.ellipse(FPW.R + 4, y + 70, 10, 30, 0, 0, TAU); c.fill(); } }
  /* guirlande lumineuse le long du haut */
  const cols = k === 'halloween' ? ['#ff8a1c', '#b06bff', '#7ed957'] : k === 'valentin' ? ['#ff5c8a', '#ffd0e0', '#ff2d55'] : ['#ff3b4a', '#ffd84a', '#4cd964', '#4aa8ff'];
  c.strokeStyle = 'rgba(30,60,30,.9)'; c.lineWidth = 4; c.beginPath(); for (let x = 70; x <= 930; x += 10) { const y = 70 + Math.abs(Math.sin((x - 70) / 860 * Math.PI * 4)) * -26 + 30; x === 70 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  for (let i = 0; i <= 24; i++) { const x = 70 + i * 860 / 24, y = 70 + Math.abs(Math.sin((x - 70) / 860 * Math.PI * 4)) * -26 + 34, on = (Math.floor(T * 3) + i) % 3 !== 0; c.fillStyle = cols[i % cols.length]; c.globalAlpha = on ? 1 : 0.35; c.beginPath(); c.ellipse(x, y + 6, 6, 9, 0, 0, TAU); c.fill(); if (on) { c.globalAlpha = 0.25; c.beginPath(); c.arc(x, y + 6, 16, 0, TAU); c.fill(); } }
  c.globalAlpha = 1;
  /* flocons, feuilles ou étincelles qui tombent derrière les éléments (aucune collision) */
  const e = k === 'halloween' ? '🦇' : k === 'paques' ? '🌸' : k === 'valentin' ? '💗' : k === 'nouvelan' ? '✨' : '❄️';
  for (let i = 0; i < 14; i++) { const x = (i * 137 + Math.sin(T * 0.7 + i) * 40 + 1000) % 900 + 60, y = ((i * 263 + T * (40 + (i % 4) * 12)) % HT); c.globalAlpha = 0.45; emoji(c, e, x, y, 18 + (i % 3) * 6, T + i); }
  c.restore();
}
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

const FP_DESC = { espace: 'Ascenseur vers les étoiles, satellite, trou noir', compagnie: 'La niche, la gamelle, le terrier secret', safari: '3e flipper, rivière-rampe, baobab qui tourne', western: 'Tourne autour de la ville, braque la banque', temple: 'Couloirs en zigzag, rocher, idole d’or', arcade: 'Pachinko de picots, hélices, envahisseur', jungle: 'Singe sur sa liane, branches qui tournent', desert: 'Grande pyramide, dunes, mirage', cauchemar: 'Château hanté, cimetière, escalier' };
const FP_POLY_E = { house: '🐕', town: '🏦', pyramid: '👁️', tower: '🦇', grave: '🪦', dune: '🌵' };
defGame({
  id: 'flipper', name: 'Flipper', icon: '🕹️', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', fixedView: true, noCorners: true, music: 'none', noCount: true,
  grad: ['#8e2de2', '#4a00e0'],
  tag: '9 plateaux tous différents, dont 3 sur deux écrans',
  how: 'Choisis ton plateau : chacun a son parcours, sa musique et ses pièges. La Récré, Cauchemar et Temple perdu font deux écrans de haut, avec une deuxième paire de flippers en haut : l’écran suit ta bille. On trouve selon les plateaux : rampes qui montent d’un écran à l’autre, téléporteurs, hélices qui tournent, picots façon pachinko, troisième flipper, maisons et pyramides à contourner, trous qui gardent la bille. Pour lancer : tire le ressort vers le bas en glissant le doigt, puis lâche (plus tu tires, plus ça part fort). Moitié gauche de l’écran = flippers gauches, moitié droite = flippers droits. À plusieurs, tout le monde joue en même temps : tu vois les billes des autres et elles se cognent, mais tes flippers ne touchent que ta bille. 3 billes chacun, le meilleur score gagne.',
  init(st) { st.H = stretchH(16, 2.25); },
  round(st) { st.pk = 'pick'; st._pt = st.players.every((p) => p.bot) ? 1.5 : 40; st.theme = null; st.pops = []; st.players.forEach((p) => (p.pts = 0)); },
  th(st) { return fpSea(FP_TH.find((t) => t.id === st.theme) || FP_TH[0]); },
  lay(st) { return fpLayout(st.theme || 'espace'); },
  view(st) { const H = st.H || 1000, top = 165, L = this.lay(st), k = Math.min(1, (H - top - 6) / Math.min(L.HT, FPW.VH)), vh = (H - top - 6) / k, shown = Math.min(L.HT, vh); return { k, ox: (1000 - 1000 * k) / 2, oy: H - 6 - shown * k, vh: shown, top }; },
  pickRect(st, i) { const H = st.H || 1000, h = Math.min(240, (H - 400) / 3 - 16); return [40 + (i % 3) * 315, 330 + Math.floor(i / 3) * (h + 16), 290, h]; },
  build(st) {
    const L = this.lay(st); st.pk = 'run';
    st.drop = L.drops.map(() => 0); st.stand = L.stands.map(() => 0); st.bf = L.bump.map(() => 0); st.sf = L.slings.map(() => 0); st.spin = L.spins.map(() => 0); st.rspin = L.ramps.map(() => 0); st.toy = L.toys.map((t) => [t.cx, t.cy, 0, 1]); st.rot = L.rotors.map(() => 0); st.sh = L.saucers.map(() => null); st.lane = -1; st.comp = 0;
    const e = mtWorld(0.75); st._w = e; const W = [];
    const seg = (x1, y1, x2, y2, opt) => { const d = Math.hypot(x2 - x1, y2 - y1); const b = MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, d + 6, 22, Object.assign({ isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), restitution: 0.35, friction: 0.01 }, opt || {})); W.push(b); return b; };
    for (const w of L.walls) { for (let i = 0; i < w.pts.length - 1; i++) seg(w.pts[i][0], w.pts[i][1], w.pts[i + 1][0], w.pts[i + 1][1]); if (!w.frame) for (const q of [w.pts[0], w.pts[w.pts.length - 1]]) W.push(MT.Bodies.circle(q[0], q[1], 12, { isStatic: true, restitution: 0.5 })); } /* bouts arrondis : la bille ne tient pas en équilibre dessus */
    const solid = (pts) => { /* intérieur plein (légèrement rétréci) : la bille ne peut jamais se glisser dedans */ const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length, sh = pts.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1, k = Math.max(0, d - 8) / d; return { x: cx + (x - cx) * k, y: cy + (y - cy) * k }; }); const b = MT.Bodies.fromVertices(cx, cy, [sh], { isStatic: true, restitution: 0.4 }); if (b) { MT.Body.setPosition(b, { x: cx + (b.position.x - MT.Vertices.centre(sh).x), y: cy + (b.position.y - MT.Vertices.centre(sh).y) }); W.push(b); } };
    for (const p of L.polys) { for (let i = 0; i < p.pts.length; i++) { const a = p.pts[i], b = p.pts[(i + 1) % p.pts.length]; seg(a[0], a[1], b[0], b[1], { restitution: 0.45 }); } for (const part of p.parts || [p.pts]) solid(part); }
    for (const [x, y, r] of L.posts) W.push(MT.Bodies.circle(x, y, r, { isStatic: true, restitution: 0.6 }));
    L.bump.forEach(([x, y, r], i) => { const b = MT.Bodies.circle(x, y, r, { isStatic: true, restitution: 1.45 }); b.plugin = { ev: 'bump', i }; W.push(b); });
    L.slings.forEach((s, i) => { const h = seg(s.a[0], s.a[1], s.b[0], s.b[1], { restitution: 1.35 }); h.plugin = { ev: 'sling', i }; seg(s.a[0], s.a[1], s.d[0], s.d[1]); seg(s.d[0], s.d[1], s.b[0], s.b[1]); solid([s.a, s.b, s.d]); });
    st._drop = L.drops.map(([x, y, a], i) => { const b = MT.Bodies.rectangle(x, y, 22, 64, { isStatic: true, angle: a, restitution: 0.5 }); b.plugin = { ev: 'drop', i }; W.push(b); return b; });
    L.stands.forEach(([x, y, a], i) => { const b = MT.Bodies.rectangle(x, y, 22, 64, { isStatic: true, angle: a, restitution: 0.7 }); b.plugin = { ev: 'stand', i }; W.push(b); });
    L.rolls.forEach(([x, y], i) => { const b = MT.Bodies.rectangle(x, y, 40, 30, { isStatic: true, isSensor: true }); b.plugin = { ev: 'roll', i }; W.push(b); });
    L.ramps.forEach((r, i) => { const b = MT.Bodies.rectangle(r.e[0], r.e[1], 100, 44, { isStatic: true, isSensor: true }); b.plugin = { ev: 'ramp', i }; W.push(b); });
    L.spins.forEach(([x, y, w], i) => { const b = MT.Bodies.rectangle(x, y, w, 16, { isStatic: true, isSensor: true }); b.plugin = { ev: 'spin', i }; W.push(b); });
    st._rot = L.rotors.map((r, i) => { const b = MT.Bodies.rectangle(r.x, r.y, r.len * 2, 18, { isStatic: true, chamfer: { radius: 8 }, restitution: 0.6 }); b.plugin = { ev: 'rotor', i }; W.push(b); return b; });
    st._toy = L.toys.map((t, i) => { const b = MT.Bodies.rectangle(t.cx, t.cy, t.w, t.h, { isStatic: true, chamfer: { radius: Math.min(t.w, t.h) * 0.45 }, restitution: 0.9 }); b.plugin = { ev: 'toy', i }; W.push(b); return b; });
    st._f = {}; st._b = {};
    const mkF = (f, s) => { const b = MT.Bodies.rectangle(f.x + f.side * f.L / 2, f.y, f.L, 28, { density: 0.02, chamfer: { radius: 13 }, restitution: 0.2, friction: 0.1, collisionFilter: { category: 32 << s, mask: 2 << s } }); const pin = MT.Constraint.create({ pointA: { x: f.x, y: f.y }, bodyB: b, pointB: { x: -f.side * f.L / 2, y: 0 }, stiffness: 1, length: 0 }); W.push(b, pin); return b; };
    for (const p of st.players) { st._f[p.seat] = L.flips.map((f) => mkF(f, p.seat)); Object.assign(p, { left: 3, mult: 1, roll: L.rolls.map(() => 0), rc: 0, rcT: 0, save: 0, ramp: null, tp: null, tpc: 0, bt: 0, out: 0, q: 'wait', trail: [], L: 0, R: 0, fb: null, _l: 0, _r: 0 }); }
    MT.Composite.add(e.world, W);
    st._evs = []; MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const b of [pr2.bodyA, pr2.bodyB]) if (b.plugin && b.plugin.ev) {
      const ball = b === pr2.bodyA ? pr2.bodyB : pr2.bodyA; if (!ball.plugin || ball.plugin.s === undefined) continue; const s = ball.plugin.s, p = st.players[s], P = ball.position, V = ball.velocity, pl = b.plugin;
      if (pl.ev === 'bump') { const [x, y] = L.bump[pl.i], d = Math.hypot(P.x - x, P.y - y) || 1; MT.Body.setVelocity(ball, { x: ((P.x - x) / d) * 24, y: ((P.y - y) / d) * 24 }); }
      else if (pl.ev === 'sling') { const sl = L.slings[pl.i], dx = sl.b[0] - sl.a[0], dy = sl.b[1] - sl.a[1], d = Math.hypot(dx, dy); let nx = dy / d, ny = -dx / d; if ((sl.d[0] - sl.a[0]) * nx + (sl.d[1] - sl.a[1]) * ny > 0) { nx = -nx; ny = -ny; } const vn = V.x * nx + V.y * ny; if (vn < 1) MT.Body.setVelocity(ball, { x: V.x + nx * (21 - vn), y: V.y + ny * (21 - vn) }); }
      else if (pl.ev === 'toy') { const d = Math.hypot(P.x - b.position.x, P.y - b.position.y) || 1; MT.Body.setVelocity(ball, { x: ((P.x - b.position.x) / d) * 17, y: ((P.y - b.position.y) / d) * 17 }); }
      else if (pl.ev === 'rotor') { const r = L.rotors[pl.i], rx = P.x - r.x, ry = P.y - r.y, d = Math.hypot(rx, ry) || 1, ts = clamp((Math.abs(r.w) * d) / 9, 5, 16) * Math.sign(r.w); MT.Body.setVelocity(ball, { x: V.x * 0.5 - (ry / d) * ts + (rx / d) * 4, y: V.y * 0.5 + (rx / d) * ts + (ry / d) * 4 }); }
      else if (pl.ev === 'ramp') { if (V.y > -3 || p.ramp) continue; }
      st._evs.push({ ev: pl.ev, i: pl.i, s });
    } });
    fx('big');
  },
  ballMask(s) { return 1 | 0x1e | (32 << s); },
  toLane(st, p) { const L = this.lay(st), s = p.seat; if (st._b[s]) MT.Composite.remove(st._w.world, st._b[s]);
    const b = MT.Bodies.circle(L.lane[0], L.lane[1], 18, { restitution: 0.45, friction: 0.005, frictionAir: 0.0015, density: 0.002, collisionFilter: { category: 2 << s, mask: this.ballMask(s) } }); b.plugin = { s };
    st._b[s] = b; MT.Composite.add(st._w.world, b); p.q = 'lane'; st.lane = s; st.comp = 0; p.pull = null; p.idle = 0; p._pt = rnd(0.7, 1.4); p.bt = 0; p.trail = []; },
  launch(st, p) { const L = this.lay(st), b = st._b[p.seat], v = L.two ? 17 + 24 * clamp(st.comp, 0, 1) : 12 + 21 * clamp(st.comp, 0, 1); MT.Body.setVelocity(b, { x: 0, y: -v }); b.frictionAir = 0; p.q = 'play'; p.save = 0; p.fresh = 1; st.lane = -1; st.comp = 0; p.pull = null; fx('swish'); },
  flip(b, f, up) { const side = f.side, rest = side * 0.5, top = -side * 0.45, a = b.angle, tol = 0.03;
    const atLim = up ? (side > 0 ? a <= top + tol : a >= top - tol) : (side > 0 ? a >= rest - tol : a <= rest + tol);
    if (atLim) { const t = up ? top : rest; MT.Body.setAngle(b, t); MT.Body.setAngularVelocity(b, 0); MT.Body.setVelocity(b, { x: 0, y: 0 }); MT.Body.setPosition(b, { x: f.x + side * Math.cos(t) * f.L / 2, y: f.y + side * Math.sin(t) * f.L / 2 }); return; }
    MT.Body.setAngularVelocity(b, up ? -side * 0.55 : side * 0.3); },
  gain(st, s, v, x, y, lab) { st.players[s].pts += v; st.pops.push({ x, y, v: lab || '+' + v, t: 0, s }); },
  say2(st, p, lab, t) { p.fb = { lab, t: t || 1.4 }; },
  zone(st, ev) { if (ev.seat >= 0) return { s: ev.seat, side: ev.x < 500 ? 'L' : 'R' }; const hum = st.players.filter((p) => !p.bot); if (!hum.length) return null; const n = hum.length, w = 1000 / n, i = clamp(Math.floor(ev.x / w), 0, n - 1); return { s: hum[i].seat, side: ev.x - i * w < w / 2 ? 'L' : 'R' }; },
  toyPos(t, T) { const a = T * t.sp; if (t.path === '8') return [t.cx + Math.sin(a) * t.ax, t.cy + Math.sin(a * 2) * t.ay]; if (t.path === 'o') return [t.cx + Math.sin(a) * t.ax, t.cy + Math.cos(a) * t.ay]; if (t.path === 'pend') { const g = Math.sin(a) * t.ay; return [t.cx + Math.sin(g) * t.ax, t.cy + Math.cos(g) * t.ax]; } return [t.cx + Math.sin(a) * t.ax, t.cy]; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.pk === 'pick') { /* carrousel : on glisse à gauche / à droite, on touche JOUER */
      const n = FP_TH.length, H = st.H || 1000; st.pi = st.pi || 0;
      for (const ev of raw || []) {
        if (ev.seat >= 0 && st.players[ev.seat] && st.players[ev.seat].bot) continue;
        if (ev.ty === 'd') { st._pd = { id: ev.seat + ':' + ev.id, x0: ev.x, y0: ev.y }; continue; }
        const d = st._pd; if (!d || d.id !== ev.seat + ':' + ev.id) continue;
        if (ev.ty === 'm') { st.pdx = ev.x - d.x0; continue; }
        if (ev.ty === 'u') { const dx = ev.x - d.x0; st._pd = null; st.pdx = 0; st._pt = Math.max(st._pt, 20);
          if (Math.abs(dx) > 110) { st.pi = (st.pi + (dx < 0 ? 1 : -1) + n) % n; st.pdir = dx < 0 ? 1 : -1; fx('swish'); }
          else if (Math.abs(dx) < 30) { if (ev.y > H - 200 && ev.y < H - 70 && ev.x > 280 && ev.x < 720) { st.theme = FP_TH[st.pi].id; fx('big'); break; } if (ev.x < 130 || ev.x > 870) { const k = ev.x < 130 ? -1 : 1; st.pi = (st.pi + k + n) % n; st.pdir = k; fx('swish'); } } }
      }
      st._pt -= dt; if (!st.theme && st._pt <= 0) st.theme = st.players.every((p) => p.bot) ? pick(FP_TH).id : FP_TH[st.pi].id;
      if (st.theme) this.build(st); return;
    }
    if (!st._w) return; const T = st.time || 0, L = this.lay(st), HT = L.HT;
    st._ptr = st._ptr || {};
    if (st.phase === 'play') for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') { const s = ev.seat >= 0 ? ev.seat : (st.players.find((p) => !p.bot) || {}).seat; const p = st.players[s]; if (!p || p.bot) continue; const a = String(ev.id).split(':')[1];
        if (p.q === 'lane') { if (ev.ty === 'kd') p.kc = 1; else { p.kc = 0; if (st.comp > 0.05) this.launch(st, p); } continue; }
        const k = 'k' + s + a; if (ev.ty === 'ku') delete st._ptr[k]; else st._ptr[k] = { s, v: a === 'left' ? 'L' : a === 'right' ? 'R' : 'B' }; continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const z = this.zone(st, ev); if (!z) continue; const p = st.players[z.s]; if (!p || p.bot || p.out) continue; if (p.q === 'lane') { p.pull = { y0: ev.y, key }; continue; } st._ptr[key] = { s: z.s, v: z.side }; fx('tick'); continue; }
      if (st._ptr[key] && ev.ty === 'u') { delete st._ptr[key]; continue; }
      for (const p of st.players) if (p.pull && p.pull.key === key) { if (ev.ty === 'm') { st.comp = clamp((ev.y - p.pull.y0) / 260, 0, 1); p.idle = 0; } else if (ev.ty === 'u') { if (st.comp > 0.05) this.launch(st, p); else p.pull = null; } }
    }
    for (const p of st.players) { p.L = 0; p.R = 0; }
    for (const k in st._ptr) { const q = st._ptr[k], p = st.players[q.s]; if (!p) continue; if (q.v === 'L' || q.v === 'B') p.L = 1; if (q.v === 'R' || q.v === 'B') p.R = 1; }
    /* file d'attente du lanceur */
    if (st.lane < 0) { const busy = st.players.some((p) => p.q === 'play' && st._b[p.seat] && st._b[p.seat].position.x > 862 && st._b[p.seat].position.y > 560); const nx = st.players.find((p) => p.q === 'wait' && !p.out); if (nx && !busy) this.toLane(st, nx); }
    if (st.lane >= 0) { const p = st.players[st.lane], b = st._b[st.lane]; if (p.kc) st.comp = Math.min(1, st.comp + dt * 0.9);
      if (p.bot) { p._pt -= dt; st.comp = Math.min(p._cmp || (p._cmp = rnd(0.8, 0.99)), st.comp + dt * 1.3); if (p._pt <= 0) { p._cmp = 0; this.launch(st, p); } }
      else { p.idle = (p.idle || 0) + dt; if (p.idle > 12 && !p.pull) { st.comp = 0.9; this.launch(st, p); } }
      if (p.q === 'lane') { MT.Body.setPosition(b, { x: L.lane[0], y: L.lane[1] + st.comp * 36 }); MT.Body.setVelocity(b, { x: 0, y: 0 }); } }
    /* robots : ils surveillent tous leurs flippers */
    for (const p of st.players) { if (!p.bot || p.q !== 'play') continue; const B = st._b[p.seat], b = B.position, v = B.velocity; if (B.speed < 2) { p._l = Math.min(p._l, 0); p._r = Math.min(p._r, 0); } const sk = [0, 0.3, 0.5, 0.7][p.bot];
      if (v.y > 1.5) for (const f of L.flips) { const x0 = Math.min(f.x, f.x + f.side * f.L) - 30, x1 = Math.max(f.x, f.x + f.side * f.L) + 30; if (b.x > x0 && b.x < x1 && b.y > f.y - 125 && b.y < f.y + 12 && Math.random() < sk) { if (f.side > 0) p._l = 0.25; else p._r = 0.25; } }
      p._l -= dt; p._r -= dt; p.L = p._l > 0 ? 1 : 0; p.R = p._r > 0 ? 1 : 0; }
    /* trous qui gardent la bille */
    L.saucers.forEach(([x, y], i) => { const h = st.sh[i];
      if (h && h.s !== undefined && h.t > 0) { const b = st._b[h.s]; h.t -= dt; if (b) { MT.Body.setPosition(b, { x, y }); MT.Body.setVelocity(b, { x: 0, y: 0 }); } if (h.t <= 0) { if (b) MT.Body.setVelocity(b, { x: rnd(-7, 7), y: -16 }); st.sh[i] = { cd: 0.7 }; fx('knock'); } return; }
      if (h && h.cd > 0) { h.cd -= dt; if (h.cd <= 0) st.sh[i] = null; return; }
      for (const p of st.players) { const b = st._b[p.seat]; if (p.q === 'play' && !p.ramp && !p.tp && b && dist(b.position.x, b.position.y, x, y) < 24 && b.speed < 16 && !st.sh.some((q) => q && q.s === p.seat)) { st.sh[i] = { s: p.seat, t: 1.2 }; this.gain(st, p.seat, 1000 * p.mult, x, y - 50); fx('goal'); break; } } });
    /* téléporteurs */
    for (const p of st.players) { const b = st._b[p.seat]; p.tpc = Math.max(0, p.tpc - dt); if (!b || p.q !== 'play') continue;
      if (p.tp) { p.tp.t -= dt; const t = L.tps[p.tp.i]; MT.Body.setPosition(b, { x: t.a[0], y: t.a[1] }); MT.Body.setVelocity(b, { x: 0, y: 0 }); if (p.tp.t <= 0) { MT.Body.setPosition(b, { x: t.b[0], y: t.b[1] }); MT.Body.setVelocity(b, { x: t.v[0], y: t.v[1] }); b.collisionFilter.mask = this.ballMask(p.seat); p.tp = null; p.tpc = 1.2; fx('whistle'); } continue; }
      if (!p.ramp && !p.tpc) L.tps.forEach((t, i) => { if (!p.tp && dist(b.position.x, b.position.y, t.a[0], t.a[1]) < 26) { p.tp = { i, t: 0.7 }; b.collisionFilter.mask = 0; this.gain(st, p.seat, 500 * p.mult, t.a[0], t.a[1] - 50, 'TÉLÉPORTE +' + 500 * p.mult); fx('big'); } }); }
    /* objets qui bougent */
    L.toys.forEach((t, i) => { const [x, y] = this.toyPos(t, T); const o = st.toy[i]; MT.Body.setPosition(st._toy[i], { x, y }); o[3] = x > o[0] ? 1 : x < o[0] ? -1 : o[3]; o[0] = x; o[1] = y; o[2] = Math.max(0, o[2] - dt); });
    L.rotors.forEach((r, i) => { st.rot[i] = T * r.w; });
    st.spin = st.spin.map((v) => v * Math.exp(-1.5 * dt)); st.rspin = st.rspin.map((v) => v * Math.exp(-1.5 * dt));
    for (const p of st.players) { p.rcT = Math.max(0, p.rcT - dt); if (!p.rcT) p.rc = 0;
      if (p.ramp) { const r = L.ramps[p.ramp.i], b = st._b[p.seat], len = r.pts.reduce((s2, q, k) => (k ? s2 + dist(q[0], q[1], r.pts[k - 1][0], r.pts[k - 1][1]) : 0), 0); p.ramp.t += (dt * 1300) / Math.max(800, len); const [x, y] = fpPath(r.pts, p.ramp.t); MT.Body.setPosition(b, { x, y }); MT.Body.setVelocity(b, { x: 0, y: 0 });
        if (p.ramp.t >= 1) { b.collisionFilter.mask = this.ballMask(p.seat); MT.Body.setVelocity(b, { x: r.out[0], y: r.out[1] }); p.ramp = null; fx('swish'); } } }
    for (let k = 0; k < 3; k++) { L.rotors.forEach((r, i) => MT.Body.setAngle(st._rot[i], (T + (k * dt) / 3) * r.w)); for (const p of st.players) { const fs = st._f[p.seat]; L.flips.forEach((f, j) => this.flip(fs[j], f, f.side > 0 ? !!p.L : !!p.R)); } MT.Engine.update(st._w, Math.min(dt, 1 / 30) * 1000 / 3); }
    const cap = L.two ? 41 : 32;
    for (const p of st.players) { const B = st._b[p.seat]; if (!B || p.q !== 'play') continue;
      if (B.frictionAir === 0 && B.position.x < 850) B.frictionAir = 0.0015; /* pas de freinage de l'air dans le couloir du lanceur */
      /* bille qui sort du lanceur : la bille sauvée ne démarre qu'à la sortie du couloir, et un tir trop fort qui redescend le long du mur gauche est renvoyé vers le centre */
      if (p.fresh === 1 && B.position.x < 850) { p.fresh = 2; p.freshT = 0; p.save = 8; }
      else if (p.fresh === 2) { p.freshT += dt; const q = B.position; if (q.x < 270 && q.y < 700 && B.velocity.x < 0) { const tx = 465 - q.x, ty = 760 - q.y, d = Math.hypot(tx, ty) || 1, sp = Math.min(13, B.speed); MT.Body.setVelocity(B, { x: (tx / d) * sp, y: (ty / d) * sp }); p.fresh = 0; } else if (p.freshT > 3) p.fresh = 0; }
      { const q = B.position, a0 = p._anc; if (p.ramp || p.tp || st.sh.some((h) => h && h.s === p.seat) || p.L || p.R || !a0 || dist(q.x, q.y, a0.x, a0.y) > 6) p._anc = { x: q.x, y: q.y, t: 0 }; else if ((a0.t += dt) > 1) { if (window._nudge) window._nudge.push([Math.round(q.x), Math.round(q.y)]); const again = p._nk && dist(p._nk[0], p._nk[1], q.x, q.y) < 40 && T - p._nk[2] < 6; MT.Body.setVelocity(B, again ? { x: Math.sign(465 - q.x) * 9, y: -14 } : { x: Math.sign(465 - q.x) * 4, y: -3 }); p._nk = [q.x, q.y, T]; p._anc = null; } } /* coincée deux fois au même endroit : pichenette plus forte */
      if (B.speed > cap) MT.Body.setVelocity(B, { x: (B.velocity.x * cap) / B.speed, y: (B.velocity.y * cap) / B.speed }); }
    /* événements */
    for (const ev of st._evs.splice(0)) {
      const p = st.players[ev.s], s = ev.s; if (!p) continue;
      if (ev.ev === 'bump') { st.bf[ev.i] = 0.25; const [x, y] = L.bump[ev.i]; this.gain(st, s, 100 * p.mult, x, y - 70); fx('pop'); }
      else if (ev.ev === 'sling') { st.sf[ev.i] = 0.2; const sl = L.slings[ev.i]; this.gain(st, s, 50, (sl.a[0] + sl.b[0]) / 2, sl.a[1] + 60); fx('knock'); }
      else if (ev.ev === 'roll' && !p.roll[ev.i]) { p.roll[ev.i] = 1; const [x, y] = L.rolls[ev.i]; this.gain(st, s, 250, x, y - 60); fx('tick');
        if (p.roll.every((v) => v)) { p.mult = Math.min(5, p.mult + 1); p.roll = p.roll.map(() => 0); this.say2(st, p, 'Multiplicateur ×' + p.mult + ' !', 1.8); fx('big'); } }
      else if (ev.ev === 'drop' && !st.drop[ev.i]) { st.drop[ev.i] = 1; MT.Composite.remove(st._w.world, st._drop[ev.i]); const [x, y] = L.drops[ev.i]; this.gain(st, s, 300, x + 50, y - 40); fx('hit');
        if (st.drop.every((v) => v)) { this.gain(st, s, 1500 * p.mult, x, y - 90, 'Cibles ! +' + 1500 * p.mult); st.dropT = 1.5; fx('goal'); } }
      else if (ev.ev === 'ramp' && !p.ramp && !p.tp && p.q === 'play') { p.ramp = { i: ev.i, t: 0 }; st._b[s].collisionFilter.mask = 0; st.rspin[ev.i] = 30; p.rc++; p.rcT = 6; const v = 750 * p.mult * p.rc, [ex, ey] = L.ramps[ev.i].e; this.gain(st, s, v, ex, ey - 70, (p.rc > 1 ? 'COMBO ×' + p.rc + ' ' : 'RAMPE ') + '+' + v); this.say2(st, p, p.rc > 1 ? 'COMBO RAMPES ×' + p.rc + ' !' : 'RAMPE !', 1.2); fx(p.rc > 1 ? 'big' : 'goal'); }
      else if (ev.ev === 'toy') { st.toy[ev.i][2] = 0.35; this.gain(st, s, 500 * p.mult, st.toy[ev.i][0], st.toy[ev.i][1] - 60); fx('whistle'); }
      else if (ev.ev === 'stand') { st.stand[ev.i] = 0.4; const [x, y] = L.stands[ev.i]; this.gain(st, s, 200, x - 50, y - 40); fx('hit'); }
      else if (ev.ev === 'spin') { st.spin[ev.i] = 40; const [x, y] = L.spins[ev.i]; this.gain(st, s, 100 * p.mult, x + 50, y); fx('tick'); }
      else if (ev.ev === 'rotor') { this.gain(st, s, 50, L.rotors[ev.i].x, L.rotors[ev.i].y - 40); fx('knock'); }
    }
    if (st.dropT > 0) { st.dropT -= dt; if (st.dropT <= 0) { st.drop = st.drop.map(() => 0); for (const b of st._drop) MT.Composite.add(st._w.world, b); } }
    st.bf = st.bf.map((v) => Math.max(0, v - dt)); st.sf = st.sf.map((v) => Math.max(0, v - dt)); st.stand = st.stand.map((v) => Math.max(0, v - dt));
    for (const q of st.pops) q.t += dt; st.pops = st.pops.filter((q) => q.t < 1);
    st.fls = {}; st.balls = {}; for (const p of st.players) { st.fls[p.seat] = st._f[p.seat].map(mtSnap); const b = st._b[p.seat]; if (b && p.q !== 'wait' && !p.out) { const s2 = mtSnap(b); st.balls[p.seat] = s2; p.trail.push([s2[0], s2[1]]); if (p.trail.length > 7) p.trail.shift(); } if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; } }
    if (st.phase !== 'play') return;
    for (const p of st.players) {
      if (p.q !== 'play') continue; const B = st._b[p.seat]; p.save = Math.max(0, p.save - dt); p.bt += dt; if (p.bt > 120 && !p.ramp && !p.tp) MT.Body.setPosition(B, { x: 465, y: HT + 20 });
      if (!p.ramp && !p.tp && B.position.x > 862 && B.position.y > HT - 190 && B.velocity.y > 0.5) { MT.Composite.remove(st._w.world, B); st._b[p.seat] = null; p.q = 'wait'; this.say2(st, p, 'Relance !', 1); continue; }
      if (B.position.y > HT - 10 || B.position.x < 0 || B.position.x > 1000) {
        MT.Composite.remove(st._w.world, B); st._b[p.seat] = null; st.sh = st.sh.map((h) => (h && h.s === p.seat ? null : h));
        if (p.save > 0 && p.bt < 120) { this.say2(st, p, 'Bille sauvée !', 1.4); fx('good'); p.q = 'wait'; continue; }
        p.left--; p.mult = 1; p.roll = p.roll.map(() => 0); fx('fall');
        if (p.left <= 0) { p.out = 1; p.q = 'out'; this.say2(st, p, 'Partie finie : ' + p.pts, 3); } else { p.q = 'wait'; this.say2(st, p, 'Bille perdue !', 1.4); }
      }
    }
    if (st.players.every((p) => p.out)) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.8); }
  },
  drawBall(c, bx, by, col, r) { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(bx + (6 * r) / 18, by + (9 * r) / 18, r, r * 0.83, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(bx - r / 3, by - r * 0.4, 1, bx, by, r + 1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#d4dbe3'); g.addColorStop(0.75, '#6b7682'); g.addColorStop(1, '#2a3038'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(bx, by, r - 2, 0.3, 2.6); c.stroke(); },
  drawTable(c, st, vs, y0, y1) {
    const T = st.time || 0, L = this.lay(st), HT = L.HT, th = this.th(st), A = th.acc, vp = vs >= 0 ? st.players[vs] : null, FY = L.apron;
    { const g = c.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, th.wood[0]); g.addColorStop(0.03, th.wood[1]); g.addColorStop(0.06, th.wood[0]); g.addColorStop(0.94, th.wood[0]); g.addColorStop(0.97, th.wood[1]); g.addColorStop(1, th.wood[0]); c.fillStyle = g; rr(c, 0, 0, 1000, HT, 46); c.fill(); }
    c.save(); c.beginPath(); c.moveTo(59, HT - 5); c.lineTo(59, 470); c.arc(500, 470, 441, Math.PI, 0); c.lineTo(941, HT - 5); c.closePath(); c.clip();
    { const g = c.createLinearGradient(0, 0, 0, HT); g.addColorStop(0, th.bg[0]); g.addColorStop(0.45, th.bg[1]); g.addColorStop(1, th.bg[2]); c.fillStyle = g; c.fillRect(0, 0, 1000, HT); }
    for (const cy of L.two ? [640, HT - 1270] : [640]) { c.save(); c.translate(465, cy); c.rotate(T * 0.03); for (let k = 0; k < 24; k++) { c.rotate(TAU / 24); c.fillStyle = th.ray[k % 2]; c.beginPath(); c.moveTo(0, 0); c.lineTo(1100, -130); c.lineTo(1100, 130); c.closePath(); c.fill(); } c.restore(); const g = c.createRadialGradient(465, cy, 10, 465, cy, 330); g.addColorStop(0, th.glow); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, cy - 350, 1000, 700); }
    c.save(); c.translate(0, HT - 1750); fpScene(c, th, T); c.restore(); if (th.sea) fpSeaDeco(c, th, T, HT, L); if (L.two) { c.save(); c.globalAlpha = 0.7; c.translate(0, -150); fpScene(c, th, T); c.restore(); }
    c.save(); c.translate(465, FY - 440); c.rotate(-0.06); c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = th.title.length > 9 ? 64 : 84; c.font = `900 ${fs}px ${FONT}`; c.lineWidth = 14; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(th.title, 0, 0); { const g = c.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, th.tc[0]); g.addColorStop(1, th.tc[1]); c.fillStyle = g; } c.fillText(th.title, 0, 0); c.font = `800 26px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(th.sub, 0, 58); c.restore();
    if (L.two) { c.save(); c.translate(465, L.upFY - 330); c.textAlign = 'center'; c.font = `900 40px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.18)'; c.fillText('▲ ÉTAGE ▲', 0, 0); c.restore(); }
    const mult = vp ? vp.mult : Math.max(...st.players.map((p) => p.mult || 1)), roll = vp ? vp.roll : L.rolls.map(() => 0);
    for (let k = 0; k < 5; k++) fpLamp(c, 345 + k * 60, FY - 330, 16, A[2], mult > k, 'circle');
    c.font = `900 20px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.textAlign = 'center'; for (let k = 0; k < 5; k++) c.fillText('×' + (k + 1), 345 + k * 60, FY - 298);
    L.rolls.forEach(([x, y], i) => { fpLamp(c, x, y + 130, 18, A[1], roll[i], 'arrow'); c.font = `900 26px ${FONT}`; c.fillStyle = roll[i] ? '#fff' : 'rgba(255,255,255,.4)'; c.fillText(th.let[i % th.let.length], x, y + 170); });
    L.saucers.forEach(([x, y], i) => { for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + T * 0.8; fpLamp(c, x + Math.cos(a) * 52, y + Math.sin(a) * 52, 7, A[3], !!(st.sh[i] && st.sh[i].s !== undefined) || (k + Math.floor(T * 6)) % 8 < 2); } });
    const sv = vp ? vp.save > 0 : st.players.some((p) => p.save > 0); fpLamp(c, 465, FY - 90, 14, '#ff3b3b', sv, 'circle'); c.font = `800 17px ${FONT}`; c.fillStyle = sv ? '#fff' : 'rgba(255,255,255,.4)'; c.fillText('SAUVÉE', 465, FY - 64);
    for (const x of [89, 830]) { c.fillStyle = 'rgba(255,40,40,.14)'; c.fillRect(x - 30, FY - 320, 60, 420); c.save(); c.translate(x, FY - 30); c.rotate(-Math.PI / 2); c.font = `900 18px ${FONT}`; c.fillStyle = 'rgba(255,140,140,.8)'; c.fillText('PERTE', 0, 0); c.restore(); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(860, 600, 81, HT);
    /* îlots (niche, ville, pyramide, tours, tombes) */
    for (const pg of L.polys) { const xs = pg.pts.map((q) => q[0]), ys = pg.pts.map((q) => q[1]), cx = xs.reduce((a, b) => a + b) / xs.length, cy = ys.reduce((a, b) => a + b) / ys.length, mny = Math.min(...ys), mxy = Math.max(...ys);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); pg.pts.forEach(([x, y], k) => (k ? c.lineTo(x + 8, y + 12) : c.moveTo(x + 8, y + 12))); c.closePath(); c.fill();
      const g = c.createLinearGradient(0, mny, 0, mxy); g.addColorStop(0, '#fff'); g.addColorStop(0.15, A[pg.kind === 'pyramid' ? 2 : pg.kind === 'grave' || pg.kind === 'tower' ? 3 : 0]); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = A[0]; c.beginPath(); pg.pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.fillStyle = g; c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; for (let y = mny + 24; y < mxy; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(1000, y); c.stroke(); } c.restore();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.beginPath(); pg.pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke();
      emoji(c, FP_POLY_E[pg.kind] || th.e, cx, cy - (pg.kind === 'town' ? 40 : 0), Math.min(80, (mxy - mny) * 0.5), 0); }
    c.restore();
    c.beginPath(); c.arc(500, 470, 441, Math.PI, 0); c.lineWidth = 16; c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#b8c0cc'; c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
    for (const w of L.walls) { if (w.hidden || (w.frame && w.pts.length > 3)) continue; if (Math.max(...w.pts.map((q) => q[1])) < y0 - 50 || Math.min(...w.pts.map((q) => q[1])) > y1 + 50) continue; fpRail(c, w.pts, w.w || 11, w.frame ? undefined : A[w.acc || 0]); }
    for (const [x, y, r] of L.posts) if (y > y0 - 30 && y < y1 + 30) fpPost(c, x, y, r - 2);
    L.rolls.forEach(([x, y]) => { c.strokeStyle = 'rgba(220,230,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 12, y - 15); c.lineTo(x, y + 11); c.lineTo(x + 12, y - 15); c.stroke(); });
    L.slings.forEach(({ i, a, b, d }, k) => { c.fillStyle = A[i]; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(a[0], a[1] + 30); c.lineTo(d[0] + (i ? -1 : 1) * 30, d[1] - 10); c.lineTo(d[0], d[1] - 40); c.closePath(); c.fill();
      emoji(c, th.bump[(i + 2) % th.bump.length], (a[0] + b[0] + d[0]) / 3 - (i ? -6 : 6), (a[1] + b[1] + d[1]) / 3 + 10, 34, 0);
      const kick = st.sf[k] * 60, mx = (a[0] + b[0]) / 2 + (i ? -1 : 1) * kick, my = (a[1] + b[1]) / 2 - kick * 0.3; c.strokeStyle = '#111'; c.lineWidth = 15; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(mx, my, ...b); c.stroke(); c.strokeStyle = st.sf[k] ? '#fff' : '#e8e8e8'; c.lineWidth = 9; c.stroke(); fpPost(c, ...a, 10); fpPost(c, ...b, 10); fpPost(c, ...d, 8); });
    L.drops.forEach(([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a); if (st.drop[i]) { c.fillStyle = '#05030f'; rr(c, -12, -33, 24, 66, 4); c.fill(); c.restore(); return; } c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -7, -28, 24, 66, 5); c.fill(); c.fillStyle = A[0]; rr(c, -11, -33, 22, 66, 5); c.fill(); const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; rr(c, -11, -33, 22, 66, 5); c.fill(); c.rotate(-a); c.fillStyle = '#fff'; c.font = `900 20px ${FONT}`; c.fillText(String(i + 1), 0, 1); c.restore(); });
    L.stands.forEach(([x, y, a], i) => { const hit = st.stand[i] > 0; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -7, -28, 24, 66, 5); c.fill(); c.fillStyle = hit ? '#fff' : A[2]; rr(c, -11, -33, 22, 66, 5); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.restore(); });
    L.saucers.forEach(([x, y]) => { c.fillStyle = '#c8ced8'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); c.fillStyle = '#05030f'; c.beginPath(); c.arc(x, y, 22, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - 8, y - 10, 6, 0, TAU); c.fill(); });
    L.tps.forEach((t, i) => { const [x, y] = t.a; for (let k = 3; k >= 1; k--) { c.strokeStyle = k % 2 ? A[3] : A[1]; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 10 + k * 9, T * (2 + k) * (k % 2 ? 1 : -1), T * (2 + k) * (k % 2 ? 1 : -1) + 4.2); c.stroke(); } c.fillStyle = '#05030f'; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.font = `900 16px ${FONT}`; c.fillStyle = '#fff'; c.fillText('500', x, y + 50);
      const [bx, by] = t.b; c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([6, 8]); c.lineWidth = 3; c.beginPath(); c.arc(bx, by, 24, 0, TAU); c.stroke(); c.setLineDash([]); });
    L.spins.forEach(([x, y, w], i) => { const sa = (st._sa = st._sa || {}); sa[i] = (sa[i] || 0) + st.spin[i] * 0.016; const h = Math.abs(Math.cos(sa[i])) * 14; c.fillStyle = '#c8ced8'; rr(c, x - w / 2, y - h / 2, w, Math.max(3, h), 2); c.fill(); c.fillStyle = A[2]; c.fillRect(x - w / 2, y - 1, w, 2); });
    L.bump.forEach(([x, y, r], i) => { if (y < y0 - 100 || y > y1 + 100) return; const f = st.bf[i] > 0, col = A[i % A.length];
      if (f) { const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,240,150,.7)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.arc(x + 6, y + 10, r + 8, 0, TAU); c.fill(); c.fillStyle = '#1a1a2a'; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill(); c.strokeStyle = f ? '#fff' : '#d0d6e0'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r - (f ? 6 : 2), 0, TAU); c.stroke();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 3, x, y, r * 0.78); g.addColorStop(0, '#fff'); g.addColorStop(0.35, f ? '#fff6b0' : col); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 0.74, 0, TAU); c.fill(); c.fillStyle = g; c.fill();
      c.save(); c.translate(x, y - 4); const sq = f ? 1.25 : 1 + Math.sin(T * 3 + i) * 0.04; c.scale(sq, sq); emoji(c, th.bump[i % th.bump.length], 0, 0, r * 0.82, 0); c.restore(); c.font = `900 16px ${FONT}`; c.fillStyle = '#fff'; c.fillText('100', x, y + r * 0.6); });
    L.rotors.forEach((r, i) => { c.save(); c.translate(r.x, r.y); c.fillStyle = 'rgba(0,0,0,.35)'; c.save(); c.translate(6, 10); c.rotate(st.rot[i]); rr(c, -r.len, -9, r.len * 2, 18, 9); c.fill(); c.restore(); c.rotate(st.rot[i]); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#fff'); g.addColorStop(0.4, A[(i + 1) % 4]); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = A[(i + 1) % 4]; rr(c, -r.len, -9, r.len * 2, 18, 9); c.fill(); c.fillStyle = g; c.fill(); c.rotate(-st.rot[i]); fpPost(c, 0, 0, 11); c.restore(); });
    L.toys.forEach((t, i) => { const [x, y, f, d] = st.toy[i]; if (t.path === 'pend') { c.strokeStyle = 'rgba(80,50,20,.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(t.cx, t.cy); c.lineTo(x, y); c.stroke(); fpPost(c, t.cx, t.cy, 8); }
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 8, y + t.h / 2 + 4, t.w * 0.55, 12, 0, 0, TAU); c.fill(); c.save(); c.shadowColor = f ? '#fff' : A[3]; c.shadowBlur = f ? 34 : 14; c.fillStyle = f ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.16)'; rr(c, x - t.w / 2, y - t.h / 2, t.w, t.h, Math.min(t.w, t.h) * 0.45); c.fill(); c.restore();
      c.save(); c.translate(x, y - 4 + Math.sin(T * 8) * 3); c.scale(-d, 1); emoji(c, t.e, 0, 0, Math.max(t.w, t.h) * 0.62, 0); if (th.sea && typeof seaHat === 'function' && !SEA_FACES.has(t.e)) { c.translate(0, -Math.max(t.w, t.h) * 0.06); seaHat(c, '', Math.max(t.w, t.h) * 0.62, true); } c.restore(); c.font = `900 15px ${FONT}`; c.fillStyle = '#fff'; c.fillText('500', x, y + t.h / 2 + 14); });
    L.ramps.forEach((r, i) => { const [x, y] = r.e; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(x - 46, y + 22); c.lineTo(x - 34, y - 26); c.lineTo(x + 34, y - 26); c.lineTo(x + 46, y + 22); c.closePath(); c.fill(); fpLamp(c, x, y + 52, 14, A[i % 4], st.players.some((p) => p.ramp && p.ramp.i === i) || Math.floor(T * 3 + i) % 2, 'arrow');
      const sa = (st._ra = st._ra || {}); sa[i] = (sa[i] || 0) + st.rspin[i] * 0.016; const h = Math.abs(Math.cos(sa[i])) * 14; c.fillStyle = '#c8ced8'; rr(c, x - 30, y - 6 - h / 2, 60, Math.max(3, h), 2); c.fill(); fpPost(c, x - 38, y - 6, 5); fpPost(c, x + 38, y - 6, 5); });
    { const pl = st.lane >= 0 ? st.comp * 36 : 0, x = 900, yb = HT - 78 + pl; c.strokeStyle = '#c8ced8'; c.lineWidth = 4; c.beginPath(); for (let k = 0; k <= 14; k++) c.lineTo(x + (k % 2 ? 14 : -14), yb + (k / 14) * (HT - 5 - yb)); c.stroke(); c.fillStyle = '#ff3b3b'; rr(c, x - 22, yb - 10, 44, 18, 8); c.fill();
      if (st.lane >= 0) { const p = st.players[st.lane], yy = HT - 430; c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, 870, yy, 60, 200, 10); c.fill(); const g = c.createLinearGradient(0, yy + 190, 0, yy + 10); g.addColorStop(0, '#7CFFB2'); g.addColorStop(0.6, '#ffd84a'); g.addColorStop(1, '#ff3b3b'); c.fillStyle = g; rr(c, 878, yy + 190 - 180 * st.comp, 44, 180 * st.comp, 6); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, 900, yy - 30, 34, 0);
        if (!p.bot && st.comp < 0.05) { c.save(); c.globalAlpha = 0.5 + 0.5 * Math.sin(T * 6); c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText('⇩', 900, HT - 190 + Math.sin(T * 6) * 10); c.restore(); } } }
    const order = st.players.filter((p) => !p.out).sort((a, b) => (a.seat === vs) - (b.seat === vs));
    for (const p of order) { const fl = st.fls && st.fls[p.seat]; if (!fl) continue; const mine = vs < 0 || p.seat === vs; c.save(); c.globalAlpha = mine ? 1 : 0.3;
      fl.forEach((f, i) => { const d = L.flips[i]; if (!d) return; c.save(); c.translate(f[0] + 4, f[1] + 8); c.rotate(f[2]); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -d.L / 2, -14, d.L, 28, 14); c.fill(); c.restore();
        c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); c.fillStyle = SEATS[p.seat].c; rr(c, -d.L / 2 - 3, -17, d.L + 6, 34, 17); c.fill(); const g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9cfda'); c.fillStyle = g; rr(c, -d.L / 2 + 2, -11, d.L - 4, 22, 11); c.fill();
        c.fillStyle = SEATS[p.seat].d; c.font = `900 14px ${FONT}`; c.fillText(th.e + ' ' + p.name.slice(0, 6).toUpperCase(), d.side * 6, 1); const px = -d.side * (d.L / 2 - 14); c.fillStyle = '#9aa4b4'; c.beginPath(); c.arc(px, 0, 9, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - 2, -2, 3, 0, TAU); c.fill(); c.restore(); });
      c.restore(); }
    for (const p of st.players) { const b = st.balls && st.balls[p.seat]; if (!b || p.ramp) continue; p.trail.forEach(([x, y], k) => { c.fillStyle = `rgba(200,220,255,${(k / p.trail.length) * 0.16})`; c.beginPath(); c.arc(x, y, 18 * (k / p.trail.length), 0, TAU); c.fill(); }); c.save(); if (p.tp) { c.globalAlpha = Math.max(0.1, p.tp.t); } this.drawBall(c, b[0], b[1], SEATS[p.seat].c, p.tp ? 18 * Math.max(0.3, p.tp.t / 0.7) : 18); c.restore(); }
    L.ramps.forEach((r, i) => { const N = 70, pts = []; for (let k = 0; k <= N; k++) pts.push(fpPath(r.pts, k / N));
      const side = (o) => pts.map(([x, y], k) => { const [x2, y2] = pts[Math.min(N, k + 1)], [x1, y1] = pts[Math.max(0, k - 1)], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1; return [x - (dy / d) * o, y + (dx / d) * o]; });
      const Aa = side(26), Bs = side(-26); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); Aa.forEach(([x, y], k) => (k ? c.lineTo(x + 10, y + 16) : c.moveTo(x + 10, y + 16))); Bs.slice().reverse().forEach(([x, y]) => c.lineTo(x + 10, y + 16)); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); Aa.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); Bs.slice().reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
      for (const S of [Aa, Bs]) fpRail(c, S, 7, th.rail[i % 2]);
      for (let k = 6; k < N; k += 6) { const [x, y] = pts[k], [x2, y2] = pts[k + 1]; c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); c.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * ((Math.floor(T * 12) - k / 6) % 5 === 0 ? 1 : 0)})`; c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.closePath(); c.fill(); c.restore(); } });
    for (const p of st.players) { const b = st.balls && st.balls[p.seat]; if (b && p.ramp) this.drawBall(c, b[0], b[1], SEATS[p.seat].c, 21); }
    { c.fillStyle = '#2a2f3a'; c.beginPath(); c.moveTo(59, HT - 5); c.lineTo(59, FY + 80); c.lineTo(290, FY + 60); c.lineTo(640, FY + 60); c.lineTo(860, FY + 80); c.lineTo(860, HT - 5); c.closePath(); c.fill(); const g = c.createLinearGradient(0, FY + 40, 0, HT); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill();
      c.font = `900 24px ${FONT}`; c.fillStyle = A[2]; c.fillText(vp ? (vp.out ? 'PARTIE FINIE' : 'BILLE ' + (4 - vp.left) + ' / 3') : th.n.toUpperCase(), 465, FY + 130); c.font = `800 18px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText(E.mode === 'local' && st.players.filter((p) => !p.bot).length > 1 ? 'chacun sa part de l’écran : ◀ ▶' : '◀ gauche   ·   droite ▶', 465, FY + 162); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const q of st.pops) { c.save(); c.globalAlpha = Math.min(1, (1 - q.t) * 3); c.font = `900 ${q.v.length > 6 ? 34 : 30}px ${FONT}`; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(q.v, q.x, q.y - q.t * 50); c.fillStyle = st.players.length > 1 ? SEATS[st.players[q.s].seat].c : '#fff'; c.fillText(q.v, q.x, q.y - q.t * 50); c.restore(); }
  },
  preview(id, T) { /* état factice pour dessiner un plateau au repos dans le carrousel */
    const L = fpLayout(id), pv = (this._pv = this._pv || {})[id] || (this._pv[id] = { theme: id, players: [{ seat: 0, name: '', out: 0, mult: 1, roll: L.rolls.map(() => 0), save: 0, left: 3, trail: [] }], balls: {}, pops: [], sh: L.saucers.map(() => null), lane: -1, comp: 0,
      bf: L.bump.map(() => 0), sf: L.slings.map(() => 0), drop: L.drops.map(() => 0), stand: L.stands.map(() => 0), spin: L.spins.map(() => 0), rspin: L.ramps.map(() => 0),
      fls: { 0: L.flips.map((f) => { const t = f.side * 0.5; return [f.x + f.side * Math.cos(t) * f.L / 2, f.y + f.side * Math.sin(t) * f.L / 2, t]; }) } });
    pv.time = T; pv.toy = L.toys.map((t) => { const [x, y] = this.toyPos(t, T); return [x, y, 0, Math.cos(T * t.sp) >= 0 ? 1 : -1]; }); pv.rot = L.rotors.map((r) => T * r.w); return pv;
  },
  drawPick(c, st) {
    const H = st.H || 1000, T = st.time || 0, n = FP_TH.length, pi = st.pi || 0, th = fpSea(FP_TH[pi]);
    if (SOUND && typeof musicPlay === 'function' && AU.style !== th.mus) musicPlay(th.mus);
    if (this._lpi !== pi) { if (this._lpi !== undefined) this._off = (st.pdir || 1) * 1000; this._lpi = pi; }
    const now = performance.now(), dtc = Math.min(0.1, (now - (this._pt2 || now)) / 1000); this._pt2 = now; this._off = (this._off || 0) * Math.exp(-dtc * 12);
    const off = (st.pdx || 0) + this._off;
    for (const k of [-1, 0, 1]) { const ox = off + k * 1000; if (ox < -1000 || ox > 1000) continue; const id = FP_TH[(pi + k + n) % n].id, L = fpLayout(id), k2 = Math.min(1, H / Math.min(L.HT, FPW.VH)), vh = H / k2, maxCam = Math.max(0, L.HT - vh), cam = maxCam * (0.5 - 0.5 * Math.cos(T * 0.35));
      c.save(); c.beginPath(); c.rect(ox, 0, 1000, H); c.clip(); c.translate(ox + (1000 - 1000 * k2) / 2, Math.max(0, H - Math.min(L.HT, vh) * k2)); c.scale(k2, k2); c.translate(0, -cam); c.textAlign = 'center'; c.textBaseline = 'middle'; this.drawTable(c, this.preview(id, T), 0, cam, cam + vh); c.restore(); }
    /* titre en grand par-dessus */
    { const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(0.7, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1000, 480); }
    c.save(); c.translate(off * 0.4, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
    emoji(c, th.e, 500, 175 + Math.sin(T * 2.5) * 6, 150, 0);
    c.font = `900 ${th.n.length > 12 ? 78 : 96}px ${FONT}`; c.lineWidth = 14; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText(th.n, 500, 320); { const g = c.createLinearGradient(0, 270, 0, 370); g.addColorStop(0, th.tc[0]); g.addColorStop(1, th.tc[1]); c.fillStyle = g; } c.fillText(th.n, 500, 320);
    const L = fpLayout(th.id); c.font = `800 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText(FP_DESC[th.id] || '', 500, 392);
    if (L.two) { c.fillStyle = '#ffd84a'; rr(c, 400, 420, 200, 44, 22); c.fill(); c.fillStyle = '#2a1d00'; c.font = `900 24px ${FONT}`; c.fillText('2 ÉCRANS', 500, 443); }
    c.restore();
    /* navigation */
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, ch] of [[65, '‹'], [935, '›']]) { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x, H / 2, 52, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fff'; c.font = `900 80px ${FONT}`; c.fillText(ch, x, H / 2 - 6); }
    { const g = c.createLinearGradient(0, H - 330, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = g; c.fillRect(0, H - 330, 1000, 330); }
    for (let i = 0; i < n; i++) { c.fillStyle = i === pi ? '#fff' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(500 + (i - (n - 1) / 2) * 34, H - 240, i === pi ? 10 : 7, 0, TAU); c.fill(); }
    const bots = st.players.every((p) => p.bot), pulse = 1 + 0.04 * Math.sin(T * 5);
    c.save(); c.translate(500, H - 135); c.scale(pulse, pulse); c.fillStyle = th.acc[0]; rr(c, -210, -55, 420, 110, 55); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff'; c.font = `900 52px ${FONT}`; c.fillText(bots ? 'Les robots choisissent…' : 'JOUER ▶', 0, 2); c.restore();
    c.font = `700 26px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('◀ glisse pour changer de plateau ▶', 500, H - 290);
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#0b0618'; c.fillRect(0, 0, 1000, Math.max(H, 1000));
    if (st.pk === 'pick' || !st.bf) { this.drawPick(c, st); return; }
    const th = this.th(st), L = this.lay(st), V = this.view(st); if (SOUND && typeof musicPlay === 'function' && AU.style !== th.mus) musicPlay(th.mus);
    const vs = E.mode === 'local' && st.players.filter((p) => !p.bot).length > 1 ? -1 : pzViewSeat(st);
    /* caméra : suit ma bille (ou la plus basse) ; sur 2 écrans, bascule d'un écran à l'autre */
    let cam = 0; const maxCam = Math.max(0, L.HT - V.vh);
    if (maxCam > 0) { const mine = vs >= 0 && st.balls[vs] ? st.balls[vs] : null, bl = mine || Object.values(st.balls || {}).sort((a, b) => b[1] - a[1])[0], now = performance.now(), dtc = Math.min(0.1, (now - (this._ct || now)) / 1000); this._ct = now;
      if (this._cam === undefined || this._camT !== st.theme) { this._cam = maxCam; this._camT = st.theme; this._scr = 1; }
      if (bl) { if (bl[1] < L.upFY + 60) this._scr = 0; else if (bl[1] > L.upFY + 120) this._scr = 1; } else if (st.lane >= 0) this._scr = 1;
      this._cam += ((this._scr ? maxCam : 0) - this._cam) * Math.min(1, dtc * 7); cam = this._cam; }
    c.save(); c.beginPath(); c.rect(0, V.oy - 4, 1000, H - V.oy + 4); c.clip(); c.translate(V.ox, V.oy); c.scale(V.k, V.k); c.translate(0, -cam); c.textAlign = 'center'; c.textBaseline = 'middle'; this.drawTable(c, st, vs, cam, cam + V.vh); c.restore();
    if (maxCam > 0) { const k2 = cam / maxCam; c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 974, V.oy + 20, 14, H - V.oy - 40, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, 974, V.oy + 20 + (H - V.oy - 40) * 0.55 * k2, 14, (H - V.oy - 40) * 0.45, 7); c.fill();
      for (const p of st.players) { const b = st.balls[p.seat]; if (!b) continue; const yy = (b[1] - cam) * V.k + V.oy; if (yy < V.oy) { c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.moveTo(V.ox + b[0] * V.k, V.oy + 6); c.lineTo(V.ox + b[0] * V.k - 14, V.oy + 30); c.lineTo(V.ox + b[0] * V.k + 14, V.oy + 30); c.closePath(); c.fill(); } else if (yy > H) { c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.moveTo(V.ox + b[0] * V.k, H - 6); c.lineTo(V.ox + b[0] * V.k - 14, H - 30); c.lineTo(V.ox + b[0] * V.k + 14, H - 30); c.closePath(); c.fill(); } } }
    /* bandeau du haut : scores + afficheur à points */
    const p = vs >= 0 ? st.players[vs] : st.players.reduce((a, q) => (q.pts > a.pts ? q : a), st.players[0]), fbP = vs >= 0 ? p : st.players.find((q) => q.fb), lab = fbP && fbP.fb ? (vs < 0 && st.players.length > 1 ? fbP.name + ' : ' : '') + fbP.fb.lab : null;
    hudPills(c, st, (q) => String(q.pts) + (q.out ? ' ✓' : ' ' + '●'.repeat(Math.max(0, q.left))), 14, { dead: (q) => q.out });
    { const dy = 90, dh = 66; c.fillStyle = '#1a0d05'; rr(c, 130, dy, 740, dh, 14); c.fill(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 3; c.stroke(); c.save(); c.beginPath(); rr(c, 138, dy + 6, 724, dh - 12, 9); c.clip(); c.fillStyle = '#2a1200'; c.fillRect(138, dy, 724, dh); c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 138; x < 862; x += 5) c.fillRect(x, dy, 2, dh); for (let y = dy; y < dy + dh; y += 5) c.fillRect(138, y, 724, 2);
      c.shadowColor = '#ff8a1c'; c.shadowBlur = 10; c.fillStyle = '#ff9a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${lab && lab.length > 18 ? 28 : 36}px ${FONT}`; c.fillText(lab || (p.bot ? 'ROBOT ' : '') + p.name.toUpperCase() + '  ' + String(p.pts).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '  ×' + p.mult, 500, dy + dh / 2 + 1); c.restore(); }
  },
});
