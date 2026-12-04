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
const EQ_PL = { x: 500, y: 640, w: 560 };
defGame({
  id: 'equilibre', vcenter: true, name: 'Équilibre animal', icon: '🐘', cat: 'physique', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#a8e063', '#56ab2f'],
  tag: 'Empile sans rien faire tomber',
  how: 'Chacun son tour, un animal arrive en haut. Fais-le glisser avec le doigt pour le placer, tourne-le avec ⟲ ⟳, puis lâche-le. Le plateau est posé sur un pivot : il penche ! Celui qui fait tomber un animal perd la manche ; les autres marquent. Seul, essaie d’en empiler le plus possible.',
  round(st) {
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.held = { k: ri(0, EQ_AN.length - 1), x: 500, a: 0 }; st.bodies = []; st.state = 'aim'; st.wt = 0; st.count = 0; st._bt = rnd(1.2, 2);
    const e = mtWorld(1); const base = MT.Bodies.polygon(EQ_PL.x, EQ_PL.y + 110, 3, 80, { isStatic: true, angle: -Math.PI / 2 });
    const plank = MT.Bodies.rectangle(EQ_PL.x, EQ_PL.y, EQ_PL.w, 26, { friction: 0.9, density: 0.004, frictionStatic: 1.2 });
    const pin = MT.Constraint.create({ pointA: { x: EQ_PL.x, y: EQ_PL.y }, bodyB: plank, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 });
    const ground = MT.Bodies.rectangle(500, 1200, 3000, 200, { isStatic: true });
    const stops = [EQ_PL.x - 250, EQ_PL.x + 250].map((x) => MT.Bodies.rectangle(x, EQ_PL.y + 75, 30, 40, { isStatic: true })); // butées : le plateau penche de 12° au plus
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
    const fell = st._list.find((b) => b.position.y > EQ_PL.y + 200);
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
        const ang = st._plank.angle, er = [0, 120, 60, 25][p.bot]; H.tx = clamp(EQ_PL.x - ang * 1400 + rnd(-er, er), EQ_PL.x - 220, EQ_PL.x + 220); H.a = EQ_AN[H.k][1] === 'box' && EQ_AN[H.k][3] > EQ_AN[H.k][2] * 1.5 && p.bot >= 2 ? Math.PI / 2 : 0; st._bt = 0.8; return;
      }
      this.drop(st); return;
    }
    for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== p.seat) continue;
      if (ev.ty === 'd') {
        if (ev.y > 880 && Math.abs(ev.x - 380) < 70) { H.a -= Math.PI / 4; fx('tick'); continue; }
        if (ev.y > 880 && Math.abs(ev.x - 620) < 70) { H.a += Math.PI / 4; fx('tick'); continue; }
        st._grab = ev.id; H.x = clamp(ev.x, 120, 880);
      } else if (ev.ty === 'm' && st._grab === ev.id) H.x = clamp(ev.x, 120, 880);
      else if (ev.ty === 'u' && st._grab === ev.id) { st._grab = null; this.drop(st); return; }
      else if (ev.ty === 'kd') { const a = String(ev.id).split(':')[1]; if (a === 'left') H.x = clamp(H.x - 40, 120, 880); else if (a === 'right') H.x = clamp(H.x + 40, 120, 880); else if (a === 'jump') H.a += Math.PI / 4; else if (a === 'act') { this.drop(st); return; } }
    }
  },
  animal(c, k, x, y, a, alpha) {
    const [e, sh, w, h, col] = EQ_AN[k]; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = alpha || 1;
    c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
    if (sh === 'circle') { c.beginPath(); c.arc(0, 0, w / 2, 0, TAU); c.fill(); c.stroke(); }
    else if (sh === 'dome') { c.beginPath(); c.ellipse(0, h * 0.42, w / 2, h, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
    else if (sh === 'tri') { const r = w / 1.7; c.beginPath(); for (let i = 0; i < 3; i++) { const t = -Math.PI / 2 + i * TAU / 3; i ? c.lineTo(Math.cos(t) * r, Math.sin(t) * r) : c.moveTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); c.fill(); c.stroke(); }
    else { rr(c, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.2); c.fill(); c.stroke(); }
    emoji(c, e, 0, sh === 'dome' ? h * 0.1 : 0, Math.min(w, h) * 0.9 + 6, 0); c.restore();
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#e9f7d8'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = '#7cb35a'; c.fillRect(0, 900, 1000, 100);
    c.fillStyle = '#8a6a4a'; c.beginPath(); c.moveTo(EQ_PL.x, EQ_PL.y + 30); c.lineTo(EQ_PL.x - 80, EQ_PL.y + 150); c.lineTo(EQ_PL.x + 80, EQ_PL.y + 150); c.closePath(); c.fill();
    if (!st.plank) return;
    const [px, py, pa] = st.plank; c.save(); c.translate(px, py); c.rotate(pa); c.fillStyle = '#c8955a'; rr(c, -EQ_PL.w / 2, -13, EQ_PL.w, 26, 8); c.fill(); c.strokeStyle = '#7a5530'; c.lineWidth = 4; c.stroke(); c.restore();
    for (const [x, y, a, k] of st.bodies || []) this.animal(c, k, x, y, a);
    const p = st.players[st.turn];
    if (st.state === 'aim' && st.held && st.phase === 'play') {
      const H = st.held; c.strokeStyle = 'rgba(0,0,0,.15)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(H.x, 230); c.lineTo(H.x, 880); c.stroke(); c.setLineDash([]);
      this.animal(c, H.k, H.x, 170, H.a, 0.9);
      if (!p.bot) for (const [x, t] of [[380, '⟲'], [620, '⟳']]) { c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, 940, 50, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `900 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, 944); }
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
    c.fillStyle = 'rgba(120,40,20,.25)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 220 - 60, 560); c.lineTo(i * 220 + 60, 380 + (i % 3) * 40); c.lineTo(i * 220 + 180, 560); c.fill(); }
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
defGame({
  id: 'chamboule', name: 'Smash démolition', icon: '🏰', cat: 'physique', min: 1, max: 4, target: 1, input: 'flick', fixedView: true, sling: true, orient: 'landscape', board: [1600, 900], layout: 'full',
  grad: ['#f7971e', '#6b2a8a'],
  tag: 'Vise, tire, regarde tout s’écrouler',
  how: 'Chacun son tour, le même château apparaît avec des rois 👑 cachés dedans. Pose le doigt, tire vers l’arrière pour viser au canon (les points montrent la trajectoire) et lâche. 2 boulets puis une BOMBE qui explose. Bois, pierre et verre cassent plus ou moins facilement. Roi éliminé (touché fort ou tombé par terre) = 100 points, bloc cassé = 10. 2 tours chacun, le meilleur total gagne.',
  round(st) { st.order = plOrder(st); st.ti = 0; st.end = 0; st.turn = st.order[0]; st.players.forEach((p) => (p.pts = 0)); st.seed = ri(1, 1e6); this.setup(st); },
  rng(st) { st._rs = (st._rs * 16807) % 2147483647; return st._rs / 2147483647; },
  setup(st) {
    const e = mtWorld(1); st._w = e; st.n = 0; st.wt = 0; st.fb = null; st._bt = rnd(1.2, 2); st.fx = []; st.tp = 0; st.shooting = false; st._rs = st.seed + st.end * 7919;
    const ground = MT.Bodies.rectangle(800, 870, 2600, 100, { isStatic: true, friction: 0.8 }), hill = MT.Bodies.rectangle(170, 760, 300, 140, { isStatic: true });
    st._bl = []; st._k = [];
    const MAT = { b: [0.0012, 60, 0.6], p: [0.004, 140, 0.8], v: [0.0009, 22, 0.3] }; // bois, pierre, verre : densité, solidité, friction
    const blk = (x, y, w, h, m) => { const [d, hp, fr] = MAT[m], b = MT.Bodies.rectangle(x, y, w, h, { density: d, friction: fr, restitution: 0.05 }); b.plugin = { m, hp, hp0: hp, w, h }; st._bl.push(b); return b; };
    const king = (x, y) => { const b = MT.Bodies.circle(x, y, 24, { density: 0.0012, friction: 0.6 }); b.plugin = { king: 1, hp: 40 }; st._k.push(b); };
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
    MT.Composite.add(e.world, [ground, hill, ...st._bl, ...st._k]); st._ball = null; st.ball = null;
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) { const a = pr2.bodyA, b = pr2.bodyB, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y), m = (a.mass + b.mass) || 1, imp = v * Math.min(8, (a.isStatic || b.isStatic ? Math.max(a.mass || 0, b.mass || 0) : Math.min(a.mass, b.mass)) * 2) * (a.plugin.ball || b.plugin.ball ? 3 : 1); void m; for (const x of [a, b]) if (x.plugin && x.plugin.hp !== undefined && imp > 2) x.plugin.hp -= imp; } });
    this.snap(st);
  },
  snap(st) { st.bl = st._bl.map((b) => [...mtSnap(b), b.plugin.w, b.plugin.h, b.plugin.m, Math.round(b.plugin.hp / b.plugin.hp0 * 10) / 10]); st.kg = st._k.map(mtSnap); st.ball = st._ball ? [...mtSnap(st._ball), st._ball.plugin.bomb ? 1 : 0] : null; },
  flickSeat(st) { return turnSeat(st); },
  launch(st, ax, ay) {
    const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.25), bomb = st.n === 2;
    const b = MT.Bodies.circle(240, 640, bomb ? 30 : 24, { density: bomb ? 0.01 : 0.02, restitution: 0.25, friction: 0.4 }); b.plugin = { ball: 1, bomb }; MT.Composite.add(st._w.world, b); MT.Body.setVelocity(b, { x: ax / L * pw * 38, y: ay / L * pw * 38 });
    st._ball = b; st.n++; st.wt = 0; st.shooting = true; st.boomT = bomb ? -1 : null; fx(bomb ? 'swish' : 'shot');
  },
  explode(st, x, y) {
    for (const b of st._bl.concat(st._k)) { const dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy); if (d < 210) { const f = (1 - d / 210); MT.Body.applyForce(b, b.position, { x: dx / (d || 1) * f * 0.06 * b.mass * 24, y: (dy / (d || 1) - 0.5) * f * 0.06 * b.mass * 24 }); b.plugin.hp -= f * 70; } }
    st.fx.push({ x, y, t: 0.6, big: 1 }); fx('boom'); MT.Composite.remove(st._w.world, st._ball); st._ball = null;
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
      const b = MT.Bodies.circle(240, 640, 24, { density: 0.02 }); MT.Composite.add(e.world, b); MT.Body.setVelocity(b, { x: Math.cos(a) * pw * 38, y: Math.sin(a) * pw * 38 });
      let dmin = 1e9; for (let i = 0; i < 90; i++) { mtStep(e, 1 / 30); const d = Math.hypot(b.position.x - tg.x, b.position.y - tg.y); if (d < dmin) dmin = d; if (b.position.y > 900) break; }
      MT.Composite.remove(e.world, b); if (!best || dmin < best.d) best = { a, pw, d: dmin };
    }
    const er = [0, 0.09, 0.045, 0.02][lv], a = best.a + rnd(-er, er), pw = best.pw * (1 + rnd(-er, er)); return [Math.cos(a) * pw * 420, Math.sin(a) * pw * 420];
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st._w) return;
    mtStep(st._w, Math.min(dt, 1 / 30)); for (const f of st.fx) f.t -= dt; st.fx = st.fx.filter((f) => f.t > 0);
    if (st.phase !== 'play') { this.snap(st); return; }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const p = st.players[st.turn]; const got = this.score(st); if (got) { st.tp += got; p.pts += got; st.fb = { lab: '+' + got, t: 0.8 }; }
    if (st._ball && st._ball.plugin.bomb) { const b = st._ball; if (st.boomT < 0 && (b.speed < 18 && st.wt > 0.25 && (b.position.x > 900 || b.position.y > 780))) st.boomT = 0.35; if (st.boomT > 0) { st.boomT -= dt; if (st.boomT <= 0) this.explode(st, b.position.x, b.position.y); } }
    this.snap(st);
    if (st.shooting) {
      st.wt += dt; const ballDone = !st._ball || st._ball.speed < 0.6 || st._ball.position.x > 1700 || st._ball.position.y > 900, still = st._bl.every((b) => b.speed < 0.4) && st._k.every((b) => b.speed < 0.4);
      if (!(ballDone && still && st.wt > 1.2) && st.wt < 6) return;
      if (st._ball && st._ball.plugin.bomb) { this.explode(st, st._ball.position.x, st._ball.position.y); st.wt = 0; return; }
      if (st._ball) { MT.Composite.remove(st._w.world, st._ball); st._ball = null; }
      st.shooting = false;
      if (st.n >= 3 || !st._k.length) {
        if (!st._k.length && st.n < 3) { const bonus = (3 - st.n) * 50; p.pts += bonus; st.tp += bonus; }
        st.fb = { lab: p.name + ' : ' + st.tp + ' points' + (!st._k.length ? ' · tous les rois !' : ''), t: 2.2 }; fx(st._k.length ? 'pop' : 'win');
        st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; }
        if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; }
        st.turn = st.order[st.ti]; const keep = st.fb; this.setup(st); st.fb = keep;
      }
      return;
    }
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const [ax, ay] = this.botShot(st); this.launch(st, ax, ay); st._bt = rnd(1, 1.6); return; }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.launch(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#6ec6ff'); g.addColorStop(1, '#d9f1ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { const x = 150 + i * 330, y = 110 + (i % 2) * 60; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.arc(x + 42, y - 14, 46, 0, TAU); c.arc(x + 88, y, 36, 0, TAU); c.fill(); }
    c.fillStyle = '#6aa84f'; c.fillRect(0, 820, 1600, 80); c.fillStyle = '#7d5a3c'; c.fillRect(0, 845, 1600, 60); c.fillStyle = '#6aa84f'; rr(c, 20, 690, 300, 150, 30); c.fill();
    const COL = { b: ['#c98b4f', '#8a5a2b'], p: ['#9aa3ad', '#5e6670'], v: ['rgba(170,225,255,.7)', '#5aa9d6'] };
    for (const [x, y, a, w, h, m, hp] of st.bl || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = COL[m][0]; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = COL[m][1]; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h); if (m === 'b') { c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; for (let k = -h / 2 + 12; k < h / 2; k += 16) { c.beginPath(); c.moveTo(-w / 2, k); c.lineTo(w / 2, k); c.stroke(); } } if (hp < 0.55) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.3, -h * 0.3); c.lineTo(0, 0); c.lineTo(w * 0.2, h * 0.35); c.moveTo(0, 0); c.lineTo(w * 0.35, -h * 0.1); c.stroke(); } c.restore(); }
    for (const [x, y, a] of st.kg || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#f6d3b3'; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.strokeStyle = '#7a4a24'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(-8, -2, 3.5, 0, TAU); c.arc(8, -2, 3.5, 0, TAU); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.arc(0, 8, 7, 0.2, Math.PI - 0.2); c.stroke(); c.restore(); emoji(c, '👑', x, y - 30, 30, 0); }
    for (const f of st.fx) { const k = f.t; if (f.big) { c.fillStyle = `rgba(255,${150 + 100 * k | 0},40,${k})`; c.beginPath(); c.arc(f.x, f.y, 60 + (1 - k / 0.6) * 200, 0, TAU); c.fill(); emoji(c, '💥', f.x, f.y, 160, 0); } else if (f.king) emoji(c, '⭐', f.x, f.y - (0.8 - k) * 120, 50, 0); else { c.fillStyle = f.m === 'v' ? 'rgba(170,225,255,.8)' : f.m === 'p' ? '#888' : '#a0703f'; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.fillRect(f.x + Math.cos(a) * (0.4 - k) * 160, f.y + Math.sin(a) * (0.4 - k) * 160, 12, 12); } } }
    if (st.ball) { const [x, y, , bomb] = st.ball; if (bomb) { emoji(c, '💣', x, y, 70, 0); } else { c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x - 7, y - 7, 7, 0, TAU); c.fill(); } }
    if (!st.order) return;
    const p = st.players[st.turn], d = myDrag(st); let ang = -0.5;
    if (d && !st.ball) { const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.25); ang = Math.atan2(ay, ax); let x = 240, y = 640, vx = ax / L * pw * 38, vy = ay / L * pw * 38; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 26; i++) { for (let k = 0; k < 2; k++) { x += vx; y += vy; vy += 0.55; } c.beginPath(); c.arc(x, y, 7 - i * 0.2, 0, TAU); c.fill(); } }
    c.save(); c.translate(240, 640); c.rotate(ang); c.fillStyle = '#333'; rr(c, -10, -26, 110, 52, 20); c.fill(); c.fillStyle = '#555'; rr(c, 80, -30, 30, 60, 10); c.fill(); c.restore();
    c.fillStyle = '#6b3f1d'; c.beginPath(); c.arc(240, 668, 42, Math.PI, TAU); c.fill(); c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(215, 690, 24, 0, TAU); c.arc(265, 690, 24, 0, TAU); c.fill();
    for (let i = st.n; i < 3; i++) emoji(c, i === 2 ? '💣' : '⚫', 60 + (i - st.n) * 60, 790, 40, 0);
    const n = st.players.length; st.players.forEach((q, i) => { const x = 800 - (n - 1) * 130 + i * 260, act = i === st.turn; c.fillStyle = act ? SEATS[q.seat].c : 'rgba(0,0,0,.4)'; rr(c, x - 115, 20, 230, 60, 30); c.fill(); emoji(c, q.bot ? '🤖' : q.emo, x - 80, 50, 34, 0); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(q.pts, x - 50, 52); });
    say(c, 'Tour ' + (st.end + 1) + '/2 · ' + (st.n === 2 ? 'BOMBE !' : 'boulet ' + (st.n + 1) + '/2') + ' · rois restants : ' + (st.kg || []).length, -330, 28, '#203040', { single: true, noStroke: true });
    if (st.fb) say(c, st.fb.lab, -170, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- FLIPPER ---------- */
const FP = { lx: 330, rx: 670, y: 870, L: 135 };
defGame({
  id: 'flipper', vcenter: true, name: 'Flipper', icon: '🕹️', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#8e2de2', '#4a00e0'],
  tag: 'Fais monter le score',
  how: 'Touche la moitié gauche de l’écran pour le flipper gauche, la moitié droite pour le droit (ou les deux en même temps). Fais rebondir la bille sur les champignons (100 points), les cibles (250) et les rampes. 3 billes chacun, à tour de rôle : le plus gros score gagne.',
  round(st) {
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.balls = 0; st.players.forEach((p) => (p.pts = 0)); st.fb = null; st.L = 0; st.R = 0;
    const e = mtWorld(0.75); st._w = e; const W = [];
    const wall = (x1, y1, x2, y2, opt) => { const L = Math.hypot(x2 - x1, y2 - y1); const b = MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, L, 24, Object.assign({ isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), restitution: 0.4, friction: 0.02 }, opt || {})); W.push(b); return b; };
    wall(90, 980, 90, 140); wall(910, 980, 910, 140); wall(90, 150, 300, 40); wall(910, 150, 700, 40); wall(290, 40, 710, 40);
    wall(90, 720, FP.lx - 8, FP.y - 10); wall(910, 720, FP.rx + 8, FP.y - 10);
    const sl1 = wall(180, 600, 250, 740, { restitution: 1.3 }), sl2 = wall(820, 600, 750, 740, { restitution: 1.3 }); sl1.plugin = { pts: 50 }; sl2.plugin = { pts: 50 };
    st.bump = [[350, 330, 46], [650, 330, 46], [500, 470, 46], [500, 210, 36]];
    for (const [x, y, r] of st.bump) { const b = MT.Bodies.circle(x, y, r, { isStatic: true, restitution: 1.5 }); b.plugin = { pts: 100, bump: 1 }; W.push(b); }
    st.tg = [[200, 300], [800, 300], [200, 420], [800, 420]].map(([x, y]) => ({ x, y, on: 1 }));
    for (const t of st.tg) { const b = MT.Bodies.rectangle(t.x, t.y, 22, 70, { isStatic: true, restitution: 0.8 }); b.plugin = { tgt: t }; W.push(b); }
    const mkF = (x, side) => { const f = MT.Bodies.rectangle(x + side * FP.L / 2, FP.y, FP.L, 26, { density: 0.02, chamfer: { radius: 12 }, restitution: 0.2, friction: 0.1 }); const pin = MT.Constraint.create({ pointA: { x, y: FP.y }, bodyB: f, pointB: { x: -side * FP.L / 2, y: 0 }, stiffness: 1, length: 0 }); W.push(f, pin); return f; };
    st._fl = mkF(FP.lx, 1); st._fr = mkF(FP.rx, -1);
    MT.Composite.add(e.world, W);
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const b of [pr2.bodyA, pr2.bodyB]) { const pl = b.plugin || {}; if (pl.pts) { st._gain = (st._gain || 0) + pl.pts; if (pl.bump) st._flash = b.position; } if (pl.tgt && pl.tgt.on) { pl.tgt.on = 0; st._gain = (st._gain || 0) + 250; } } });
    this.newBall(st);
  },
  newBall(st) { if (st._ball) MT.Composite.remove(st._w.world, st._ball); st._ball = MT.Bodies.circle(rnd(420, 580), 120, 18, { restitution: 0.5, friction: 0.01, frictionAir: 0.002, density: 0.002 }); MT.Composite.add(st._w.world, st._ball); MT.Body.setVelocity(st._ball, { x: rnd(-4, 4), y: 2 }); st.wait = 0.6; },
  flip(st, f, side, up) { const rest = side * 0.5, top = -side * 0.45, a = f.angle; let w = up ? -side * 0.55 : side * 0.3; if ((side > 0 && ((up && a <= top) || (!up && a >= rest))) || (side < 0 && ((up && a >= top) || (!up && a <= rest)))) { w = 0; MT.Body.setAngle(f, up ? top : rest); } MT.Body.setAngularVelocity(f, w); },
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
    if (p.bot && st._ball) { const b = st._ball.position, v = st._ball.velocity, near = b.y > FP.y - 120 && b.y < FP.y + 10 && v.y > -2; const sk = [0, 0.3, 0.5, 0.7][p.bot]; if (near && Math.random() < sk) { if (b.x < 520) p._l = 0.25; if (b.x > 480) p._r = 0.25; } p._l = (p._l || 0) - dt; p._r = (p._r || 0) - dt; L = p._l > 0; R = p._r > 0; }
    st.L = L ? 1 : 0; st.R = R ? 1 : 0;
    for (let i = 0; i < 3; i++) { this.flip(st, st._fl, 1, L); this.flip(st, st._fr, -1, R); MT.Engine.update(st._w, Math.min(dt, 1 / 30) * 1000 / 3); }
    if (st._ball && st._ball.speed > 26) MT.Body.setVelocity(st._ball, { x: st._ball.velocity.x * 26 / st._ball.speed, y: st._ball.velocity.y * 26 / st._ball.speed });
    st.fls = [mtSnap(st._fl), mtSnap(st._fr)]; st.ball = st._ball ? mtSnap(st._ball) : null;
    if (st._flash) { st.flash = [st._flash.x, st._flash.y, 0.15]; st._flash = null; } else if (st.flash) { st.flash[2] -= dt; if (st.flash[2] <= 0) st.flash = null; }
    if (st._gain) { p.pts += st._gain; fx('pop'); st._gain = 0; if (st.tg.every((t) => !t.on)) { st.tg.forEach((t) => (t.on = 1)); p.pts += 1000; st.fb = { lab: 'Toutes les cibles : +1000 !', t: 1.6 }; fx('goal'); } }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.phase !== 'play') return;
    st.bt2 = (st.bt2 || 0) + dt; if (st.bt2 > 75 && st._ball) MT.Body.setPosition(st._ball, { x: 500, y: 1020 }); // une bille dure 75 s au plus
    if (st._ball && st._ball.position.y > 1010) { st.bt2 = 0;
      st.balls++; fx('fall'); const per = 3, total = per * st.order.length;
      if (st.balls >= total) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.8); return; }
      st.ti = (st.ti + 1) % st.order.length; st.turn = st.order[st.ti]; st._ptr = {}; st.fb = { lab: 'Bille perdue ! À ' + st.players[st.turn].name, t: 1.4 }; this.newBall(st);
    }
  },
  draw(c, st) {
    c.fillStyle = '#140a2e'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = '#2a1460'; c.beginPath(); c.moveTo(90, 980); c.lineTo(90, 150); c.lineTo(300, 40); c.lineTo(700, 40); c.lineTo(910, 150); c.lineTo(910, 980); c.closePath(); c.fill();
    c.strokeStyle = '#b388ff'; c.lineWidth = 12; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.moveTo(90, 720); c.lineTo(FP.lx - 8, FP.y - 10); c.moveTo(910, 720); c.lineTo(FP.rx + 8, FP.y - 10); c.stroke();
    c.strokeStyle = '#ff4fa3'; c.lineWidth = 14; c.beginPath(); c.moveTo(180, 600); c.lineTo(250, 740); c.moveTo(820, 600); c.lineTo(750, 740); c.stroke();
    for (const [x, y, r] of st.bump || []) { const fl = st.flash && dist(st.flash[0], st.flash[1], x, y) < 5; c.fillStyle = fl ? '#fff' : '#ffd84a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(x, y, r * 0.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('100', x, y); }
    for (const t of st.tg || []) { c.fillStyle = t.on ? '#3fe07f' : '#2b4a35'; rr(c, t.x - 11, t.y - 35, 22, 70, 6); c.fill(); }
    for (const f of st.fls || []) { c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); c.fillStyle = '#ff4fa3'; rr(c, -FP.L / 2, -13, FP.L, 26, 13); c.fill(); c.restore(); }
    if (st.ball) { c.fillStyle = '#e8eef5'; c.beginPath(); c.arc(st.ball[0], st.ball[1], 18, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(st.ball[0] - 6, st.ball[1] - 6, 6, 0, TAU); c.fill(); }
    if (!st.order) return;
    const p = st.players[st.turn];
    c.fillStyle = 'rgba(255,255,255,.08)'; if (st.L) c.fillRect(0, 900, 500, 100); if (st.R) c.fillRect(500, 900, 500, 100);
    const n = st.players.length; st.players.forEach((q, i) => { const x = 500 - (n - 1) * 115 + i * 230, act = i === st.turn; c.fillStyle = act ? SEATS[q.seat].c : 'rgba(255,255,255,.12)'; rr(c, x - 105, 950, 210, 44, 22); c.fill(); c.font = `900 24px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((q.bot ? '🤖 ' : q.emo + ' ') + q.pts, x, 973); });
    say(c, (p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' · bille ' + (Math.floor(st.balls / st.order.length) + 1) + '/3', -480, 24, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, 0, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});
