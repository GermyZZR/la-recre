'use strict';
/* ===== Catapulte à moutons en VR : vrai moteur physique 3D (cannon-es) =====
   En VR, la construction du niveau devient un monde physique en volume : blocs en bois, pierre, verre et caisses TNT qui basculent
   dans tous les sens, roulent, s'effondrent en profondeur ; loups en sphères ; mouton tiré en vraie 3D (la visée latérale compte pour de bon).
   Dégâts à l'impact (vitesse × masse réduite), explosions avec souffle radial, étoiles, points, tours et niveaux : mêmes règles que le jeu 2D.
   Le 2D garde son moteur Matter.js ; le monde 3D n'existe que dans le casque. */
const C3 = { G: 14, SPD: 24, D: 1.2, HP: { b: 60, p: 150, v: 24, t: 14 }, RHO: { b: 0.9, p: 2.4, v: 0.7, t: 0.9 }, KDMG: 2.3 };
const ctv3On = (st) => !!(st && st._w3 && ctvSim(st));
function c3Mat(q, p, s) { const { x, y, z, w } = q, xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z, a = s || [1, 1, 1];
  return new Float32Array([(1 - 2 * (yy + zz)) * a[0], 2 * (xy + wz) * a[0], 2 * (xz - wy) * a[0], 0, 2 * (xy - wz) * a[1], (1 - 2 * (xx + zz)) * a[1], 2 * (yz + wx) * a[1], 0, 2 * (xz + wy) * a[2], 2 * (yz - wx) * a[2], (1 - 2 * (xx + yy)) * a[2], 0, p.x, p.y, p.z, 1]); }
const c3V = (b) => [b.position.x, b.position.y, b.position.z];
function c3To2D(b) { const p = b.position, up = b.quaternion.vmult(new CANNON.Vec3(0, 1, 0)); return [Math.round(CTV.PX - p.z / CTV.K), Math.round(CTV.PY - (p.y - VR.fy) / CTV.K), Math.round(Math.atan2(up.z, up.y) * 100) / 100]; }
function ctv3Build(st) {
  const C = CANNON, L = catLevel(st.lv), K = CTV.K, w = new C.World({ gravity: new C.Vec3(0, -C3.G, 0) }), gY = ctvW(0, CAT_GY, 0)[1];
  w.allowSleep = true; w.broadphase = new C.SAPBroadphase(w); w.solver.iterations = 18; w.solver.tolerance = 0.0005; w.defaultContactMaterial.friction = 0.62; w.defaultContactMaterial.restitution = 0.04;
  w.defaultContactMaterial.contactEquationStiffness = 5e7; w.defaultContactMaterial.contactEquationRelaxation = 4; /* contacts fermes : pas de blocs qui s'enfoncent ni qui flottent */
  const mSheep = new C.Material('mouton'), mBounce = new C.Material('rebond'), mDef = w.defaultMaterial; w.addContactMaterial(new C.ContactMaterial(mSheep, mDef, { friction: 0.5, restitution: 0.3 })); w.addContactMaterial(new C.ContactMaterial(mBounce, mDef, { friction: 0.3, restitution: 0.85 })); st._m3 = { mSheep, mBounce };
  const stat = (shape, p) => { const b = new C.Body({ mass: 0, shape }); b.position.set(p[0], p[1], p[2]); w.addBody(b); return b; };
  { const g = new C.Body({ mass: 0, shape: new C.Plane() }); g.quaternion.setFromEuler(-Math.PI / 2, 0, 0); g.position.set(0, gY, 0); w.addBody(g); }
  { const h = ctvW(170, 760, 0); stat(new C.Box(new C.Vec3(2, 70 * K, 150 * K)), h); } /* colline du lance-pierre */
  for (const l of L.L || []) stat(new C.Box(new C.Vec3(C3.D * 0.8, (l.h * K) / 2, (l.w * K) / 2)), ctvW(l.x, l.y, 0)); /* rebords fixes */
  const dmg = (body) => body.addEventListener('collide', (e) => { if (w.noDmg || !body.plugin) return; const o = e.body, vn = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (vn < 1.2) return;
    const ma = body.mass, mb = o.mass > 0 ? o.mass : 1e6, mr = Math.min(14, (ma * mb) / (ma + mb)), ball = o.plugin && o.plugin.ball, imp = vn * mr * C3.KDMG * (ball ? 1.5 : 1); if (imp < 3) return;
    body.plugin.hp -= imp; if (body.plugin.king && imp > 6) st.talk = { x: 0, y: 0, t: 1.1, txt: pick(['Aïe !', 'Ouille !', 'Hé !']), w3: c3V(body) }; });
  const bl = [], kg = [];
  const block = (x, y, bw, bh, m) => { const he = new C.Vec3(C3.D / 2, (bh * K) / 2, (bw * K) / 2), vol = 8 * he.x * he.y * he.z, b = new C.Body({ mass: vol * C3.RHO[m], shape: new C.Box(he), linearDamping: 0.02, angularDamping: 0.06 });
    const p = ctvW(x, y, 0); b.position.set(p[0], p[1], p[2]); b.sleepSpeedLimit = 0.2; b.sleepTimeLimit = 0.6; b.plugin = { m, hp: C3.HP[m], hp0: C3.HP[m], w: bw, h: bh, he: [he.x, he.y, he.z] }; dmg(b); w.addBody(b); bl.push(b); };
  for (const b of L.B) block(b.x, b.y, b.w, b.h, b.m); for (const t of L.T) block(t.x, t.y, 50, 50, 't');
  for (const k of L.W) { const b = new C.Body({ mass: 2.5, shape: new C.Sphere(27 * K), linearDamping: 0.05, angularDamping: 0.3 }), p = ctvW(k.x, k.y, 0); b.position.set(p[0], p[1], p[2]); b.sleepSpeedLimit = 0.2; b.sleepTimeLimit = 0.6; b.plugin = { king: 1, hp: k.helm ? 60 : 22, helm: k.helm }; dmg(b); w.addBody(b); kg.push(b); }
  w.noDmg = true; for (let i = 0; i < 120; i++) w.step(1 / 120); w.noDmg = false; /* la construction se pose sans dégâts */
  st._w3 = w; st._bl = bl; st._k = kg; st._balls = []; st.shooting = false; st._deb = []; st.cl = null; ctv3Snap(st);
}
function ctv3Snap(st) { st.bl = st._bl.map((b) => [...c3To2D(b), b.plugin.w, b.plugin.h, b.plugin.m, Math.round((b.plugin.hp / b.plugin.hp0) * 10) / 10]); st.kg = st._k.map((b) => [...c3To2D(b), b.plugin.helm ? 1 : 0]); st.balls = st._balls.map((b) => [...c3To2D(b), b.plugin.kind]); }
function ctv3Launch(st, p0, v) { /* le mouton part de la poche, vitesse 3D réelle */
  const C = CANNON, kind = st.Q[st.n], heavy = kind === 'belier', b = new C.Body({ mass: heavy ? 30 : 12, shape: new C.Sphere((heavy ? 34 : 30) * CTV.K), material: kind === 'rebond' ? st._m3.mBounce : st._m3.mSheep, linearDamping: 0.01, angularDamping: 0.2 });
  b.position.set(p0[0], p0[1], p0[2]); b.velocity.set(v[0], v[1], v[2]); b.angularVelocity.set(rnd(-3, 3), 0, -v[2] * 0.6); b.plugin = { ball: 1, kind, bomb: kind === 'petard', p0: p0.slice() }; b.allowSleep = false; st._w3.addBody(b);
  st._balls = [b]; st.used = false; st.n++; st.wt = 0; st.shooting = true; st.boomT = kind === 'petard' ? -1 : null; st.pull = null; fx('swish'); st.baa = { t: 1 }; }
function ctv3Power(st) {
  const b = st._balls[0]; if (!b || st.used || st.wt > 3) return; st.used = true; const k = b.plugin.kind, v = b.velocity, C = CANNON;
  if (k === 'trio') { for (const yaw of [-0.14, 0.14]) { const c = Math.cos(yaw), s = Math.sin(yaw), c2 = new C.Body({ mass: 9, shape: new C.Sphere(24 * CTV.K), material: st._m3.mSheep, linearDamping: 0.01 }); c2.position.copy(b.position); c2.velocity.set(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); c2.plugin = { ball: 1, kind: 'mouton', p0: b.plugin.p0 }; c2.allowSleep = false; st._w3.addBody(c2); st._balls.push(c2); } fx('pop'); } /* le trio s'écarte en éventail, en vraie 3D */
  else if (k === 'belier') { const sp = v.length() || 1, ns = Math.max(18, sp * 1.8); b.velocity.set((v.x / sp) * ns, (v.y / sp) * ns * 0.6, (v.z / sp) * ns); fx('whistle'); }
  else if (k === 'petard') ctv3Explode(st, c3V(b), 4.2, b);
  else if (k === 'rebond') { b.velocity.set(v.x * 1.2, Math.abs(v.y) + 7, v.z * 1.2); fx('bounce'); }
  else st.used = false; }
function ctv3Explode(st, p, R, ball) {
  for (const b of st._bl.concat(st._k)) { const d = v3sub(c3V(b), p), L = v3len(d); if (L < R && b !== ball) { const f = 1 - L / R, n = v3k(d, 1 / (L || 1)); b.wakeUp(); b.applyImpulse(new CANNON.Vec3(n[0] * f * b.mass * 9, (n[1] + 0.6) * f * b.mass * 9, n[2] * f * b.mass * 9)); b.angularVelocity.set(rnd(-4, 4) * f, rnd(-4, 4) * f, rnd(-4, 4) * f); b.plugin.hp -= f * 75; } }
  st.fx.push({ t: 0.6, big: 1, w3: p.slice() }); fx('boom'); (st._deb = st._deb || []); for (let i = 0; i < 14; i++) st._deb.push({ p: p.slice(), v: [rnd(-3, 3), rnd(0.5, 4), rnd(-3, 3)], r: [0, 0, 0], w: [0, 0, 0], s: [0.5, 0.5, 0.5], c: [1, 0.55, 0.15, 0.6], t: 0, life: 0.8, dust: 1 });
  if (ball) { st._w3.removeBody(ball); st._balls = st._balls.filter((q) => q !== ball); } }
function ctv3Break(st, b, wolf) { const p = c3V(b), v = b.velocity, pl = b.plugin || {}, m = wolf ? 'w' : pl.m, c = wolf ? [0.45, 0.45, 0.5, 1] : CTV_MATC[m] || CTV_MATC.b, he = pl.he || [0.3, 0.3, 0.3], n = wolf ? 10 : m === 'v' ? 18 : 14; st._deb = st._deb || [];
  for (let i = 0; i < n; i++) { const o = [rnd(-he[0], he[0]), rnd(-he[1], he[1]), rnd(-he[2], he[2])], s = wolf ? 0.09 : Math.min(0.3, Math.max(0.07, (he[1] + he[2]) * 0.35)); st._deb.push({ p: v3add(p, o), v: [v.x * 0.5 + rnd(-2.5, 2.5), v.y * 0.5 + rnd(1, 4.5), v.z * 0.5 + rnd(-2.5, 2.5)], r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], w: [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], s: [s * rnd(0.5, 1.2), s * rnd(0.3, 0.7), s * rnd(0.5, 1.2)], c, t: 0, life: m === 'v' ? 1.6 : 3.2, glass: m === 'v' }); }
  for (let i = 0; i < 6; i++) st._deb.push({ p: v3add(p, [rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4)]), v: [rnd(-0.6, 0.6), rnd(0.3, 1), rnd(-0.6, 0.6)], r: [0, 0, 0], w: [0, 0, 0], s: [0.3, 0.3, 0.3], c: m === 't' ? [1, 0.6, 0.2, 0.5] : [0.85, 0.8, 0.7, 0.35], t: 0, life: 0.9, dust: 1 });
  if (st._deb.length > 300) st._deb.splice(0, st._deb.length - 300); }
function ctv3Score(st) {
  const gY = ctvW(0, CAT_GY, 0)[1], far = (b) => b.position.y < gY - 3 || Math.abs(b.position.x) > 30 || b.position.z < -45 || b.position.z > 6; let pts = 0;
  for (const b of st._bl.slice()) if (b.plugin.hp <= 0 || far(b)) { const tnt = b.plugin.m === 't'; st._w3.removeBody(b); st._bl.splice(st._bl.indexOf(b), 1); pts += b.plugin.m === 'p' ? 20 : 10; if (!far(b)) ctv3Break(st, b); if (tnt) ctv3Explode(st, c3V(b), 5); else fx(b.plugin.m === 'v' ? 'pop' : 'knock'); }
  for (const k of st._k.slice()) if (k.plugin.hp <= 0 || far(k)) { const p = c3V(k); st.fx.push({ t: 0.9, king: 1, pts: k.plugin.helm ? 150 : 100, w3: p }); st._w3.removeBody(k); st._k.splice(st._k.indexOf(k), 1); pts += k.plugin.helm ? 150 : 100; ctv3Break(st, k, 1); fx('goal'); }
  for (const s of st.stars) if (!s.got) { const sp = ctvW(s.x, s.y, 0), hit = st._balls.concat(st._bl).some((b) => v3len(v3sub(c3V(b), sp)) < 0.95 && b.velocity.length() > 0.6); if (hit) { s.got = 1; pts += 300; st.fx.push({ t: 1, star: 1, w3: sp }); fx('big'); } }
  return pts; }
function ctv3Bot(st) { /* le robot vise un loup : élévation fixe, vitesse balistique exacte, erreur selon son niveau */
  const lv = st.players[st.turn].bot, S = ctvSL(), tg = st._k.length ? c3V(pick(st._k)) : ctvW(1250, 700, 0), el = rnd(0.45, 0.75), dx = tg[0] - S[0], dz = tg[2] - S[2], d = Math.hypot(dx, dz), dh = tg[1] - S[1], c = Math.cos(el);
  const v = Math.sqrt(Math.max(1, (C3.G * d * d) / (2 * c * c * Math.max(0.2, d * Math.tan(el) - dh)))), er = [0, 0.07, 0.035, 0.015][lv] || 0.03, yaw = Math.atan2(dx, -dz) + rnd(-er, er), sp = Math.min(C3.SPD * 1.1, v * (1 + rnd(-er, er)));
  return [S, [Math.sin(yaw) * Math.cos(el) * sp, Math.sin(el) * sp, -Math.cos(yaw) * Math.cos(el) * sp]]; }
function ctv3Update(st, dt) {
  const G = GMAP.chamboule, w = st._w3; w.step(1 / 120, Math.min(dt, 1 / 20), 8); for (const f of st.fx) f.t -= dt; st.fx = st.fx.filter((f) => f.t > 0);
  if (st.talk) { st.talk.t -= dt; if (st.talk.t <= 0) st.talk = null; } if (st.baa) { st.baa.t -= dt; if (st.baa.t <= 0) st.baa = null; }
  if (st._deb) ctvDebStep(st, dt);
  if (st.phase !== 'play') { ctv3Snap(st); return; }
  if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
  const p = st.players[st.turn], got = ctv3Score(st); if (got) { st.tp += got; p.pts += got; p.lvp += got; st.fb = { lab: '+' + got, t: 0.8 }; }
  const b0 = st._balls[0];
  if (b0 && b0.plugin.bomb) { if (st.boomT < 0 && st.wt > 0.25 && (b0.velocity.length() < 9 || b0.position.z < -14)) st.boomT = 0.35; if (st.boomT > 0) { st.boomT -= dt; if (st.boomT <= 0) ctv3Explode(st, c3V(b0), 4.2, b0); } }
  if (p.bot && !st.shooting && st.n < st.Q.length) { st._bt -= dt; if (st._bt <= 0) { const [S, v] = ctv3Bot(st); ctv3Launch(st, S, v); st._pw = rnd(0.5, 1.1); st._bt = rnd(1.2, 2); } }
  if (p.bot && st.shooting && !st.used && b0 && st.wt > (st._pw || 0.6) && b0.plugin.kind !== 'mouton') ctv3Power(st);
  ctv3Snap(st);
  if (st.shooting) {
    st.wt += dt; const gY = ctvW(0, CAT_GY, 0)[1], ballDone = st._balls.every((b) => b.velocity.length() < 0.5 || b.position.y < gY - 2 || b.position.z < -40), still = st._bl.concat(st._k).every((b) => b.sleepState === CANNON.Body.SLEEPING || b.velocity.length() < 0.3);
    if (!(ballDone && still && st.wt > 1.2) && st.wt < 9) return;
    const bomb = st._balls.find((b) => b.plugin.bomb); if (bomb) { ctv3Explode(st, c3V(bomb), 4.2, bomb); st.wt = 0.6; return; }
    for (const b of st._balls) w.removeBody(b); st._balls = []; st.shooting = false;
    if (st._k.length && !got && Math.random() < 0.7) { const k = pick(st._k); st.talk = { t: 1.6, txt: pick(['Hé hé !', 'Même pas mal !', 'Raté !', 'Bêêê… quoi ?']), w3: c3V(k) }; }
    if (st.n >= st.Q.length || !st._k.length) G.endTurn(st);
  }
}
function ctv3Preview(p0, v) { const pts = [], gY = ctvW(0, CAT_GY, 0)[1]; for (let i = 1; i < 60; i++) { const t = i * 0.05, q = [p0[0] + v[0] * t, p0[1] + v[1] * t - 0.5 * C3.G * t * t, p0[2] + v[2] * t]; if (q[1] < gY) break; pts.push(q); } return pts; }
/* ---------- textures (toile, grain, pierre…) collées aux blocs : elles suivent leurs mouvements ---------- */
function c3Tex(m) { const K = { b: 'c3wood', p: 'c3stone', v: 'c3glass', t: 'c3tnt' }[m]; return vrTexOnce(K, 256, 256, (c, w, h) => {
  let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  if (m === 'b') { c.fillStyle = '#c08a4e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const y = r() * h, a = 0.05 + r() * 0.12; c.strokeStyle = r() < 0.5 ? `rgba(90,50,20,${a})` : `rgba(240,200,140,${a})`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.03 + i) * 3 + (r() - 0.5) * 1.5); c.stroke(); }
    for (let k = 0; k < 2; k++) { const x = 40 + r() * 170, y = 40 + r() * 170; for (let j = 6; j > 0; j--) { c.strokeStyle = `rgba(80,45,18,${0.12 + j * 0.03})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, j * 3.4, j * 1.6, 0, 0, TAU); c.stroke(); } }
    c.strokeStyle = 'rgba(70,38,14,0.75)'; c.lineWidth = 9; c.strokeRect(4, 4, w - 8, h - 8); c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 2; c.strokeRect(11, 11, w - 22, h - 22);
    for (const [x, y] of [[20, 20], [w - 20, 20], [20, h - 20], [w - 20, h - 20]]) { c.fillStyle = '#5b5b60'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x - 1.5, y - 1.5, 1.8, 0, TAU); c.fill(); } }
  else if (m === 'p') { c.fillStyle = '#7d8086'; c.fillRect(0, 0, w, h); const rows = 4, bh = h / rows; for (let i = 0; i < rows; i++) { const off = i % 2 ? 0 : -w / 4; for (let x = off; x < w; x += w / 2) { const v = 105 + r() * 40; c.fillStyle = `rgb(${v},${v + 3},${v + 8})`; c.fillRect(x + 3, i * bh + 3, w / 2 - 6, bh - 6); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x + 3, i * bh + 3, w / 2 - 6, 3); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x + 3, i * bh + bh - 6, w / 2 - 6, 3); } }
    vrNoise(c, w, h, 5000, '0,0,0', 0.04, 0.14, 1, 3, 11); vrNoise(c, w, h, 2000, '255,255,255', 0.03, 0.1, 1, 2, 12); }
  else if (m === 'v') { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d8f4ff'); g.addColorStop(1, '#9fd6f0'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.8)'; for (const [x, lw] of [[60, 14], [95, 5], [170, 9]]) { c.lineWidth = lw; c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 90, h); c.stroke(); }
    c.strokeStyle = 'rgba(240,252,255,0.95)'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); }
  else { c.fillStyle = '#c81e1e'; c.fillRect(0, 0, w, h); vrNoise(c, w, h, 2500, '0,0,0', 0.03, 0.08, 1, 3, 5); c.strokeStyle = '#6b3c17'; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22); c.beginPath(); c.moveTo(22, 22); c.lineTo(w - 22, h - 22); c.stroke();
    c.fillStyle = '#111'; c.fillRect(22, h / 2 - 34, w - 44, 68); c.fillStyle = '#ffd23f'; c.font = '900 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TNT', w / 2, h / 2 + 3); }
}, m === 'p'); }
function c3GrassTex() { return vrTexOnce('c3grass', 256, 256, (c, w, h) => { c.fillStyle = '#5c9c3e'; c.fillRect(0, 0, w, h); vrNoise(c, w, h, 6000, '30,70,20', 0.08, 0.25, 1, 4, 21); vrNoise(c, w, h, 3500, '170,220,110', 0.06, 0.2, 1, 3, 22);
  let sd = 9; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h; c.strokeStyle = `rgba(${r() < 0.5 ? '40,90,25' : '150,205,90'},0.5)`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 5); c.stroke(); } }, true); }
function ctv3Render(X) { /* rendu des corps 3D : position et rotation exactes du moteur */
  const st = E.st, { lit } = X;
  for (const b of st._bl) { const pl = b.plugin, hp = pl.hp / pl.hp0, M = c3Mat(b.quaternion, b.position, [pl.he[0] * 2, pl.he[1] * 2, pl.he[2] * 2]), m = pl.m;
    const dk = 0.72 + 0.28 * hp, T = { tex: c3Tex(m), ts: m === 'p' ? [pl.he[0] * 2 / 0.7, pl.he[1] * 2 / 0.7, pl.he[2] * 2 / 0.7] : [1, 1, 1] }; /* bois : une planche par face ; pierre : moellons répétés */
    if (m === 'v') { VR.noCast = 1; lit(X.M.box, M, [1, 1, 1, 0.5 + 0.15 * (1 - hp)], T, [1, 110]); VR.noCast = 0; }
    else lit(X.M.box, M, [dk, dk, dk, 1], T, m === 'p' ? [0.15, 10] : m === 't' ? [0.3, 30] : [0.25, 20]);
    if (hp < 0.6 && m !== 'v') lit(X.M.box, c3Mat(b.quaternion, b.position, [pl.he[0] * 2.01, pl.he[1] * 1.6 * (1 - hp), 0.015]), [0.1, 0.07, 0.05, 1]); } /* fissure quand il est abîmé */
  for (const k of st._k) ctvWolf(X, 0, 0, 0, k.plugin.helm, 27, c3Mat(k.quaternion, k.position));
  for (const b of st._balls) { const d = v3len(v3sub(c3V(b), b.plugin.p0 || c3V(b))), R0 = b.plugin.kind === 'belier' ? 34 : b.plugin.kind === 'mouton' ? 24 : 30; ctvSheep(X, 0, 0, 0, b.plugin.kind, 1.6 + (R0 - 1.6) * clamp(d / 9, 0, 1), c3V(b), c3Mat(b.quaternion, b.position)); }
  for (const s of st.stars || []) if (!s.got) { const p = ctvW(s.x, s.y, 0), a = performance.now() / 600; for (let k = 0; k < 5; k++) lit(X.M.box, M4.mul(M4.tr(p[0], p[1], p[2]), M4.mul(M4.ry(a), M4.mul(M4.rz((k * TAU) / 5), M4.mul(M4.tr(0, 0.22, 0), M4.mul(M4.rz(Math.PI / 4), M4.sc(0.26, 0.26, 0.1)))))), [1, 0.85, 0.2, 1], 0, [1, 80]); }
  for (const f of st.fx || []) if (f.w3 && f.big) { const k = 1 - f.t / 0.6, r = 1.2 + k * 3; lit(X.M.sph, M4.mul(M4.tr(f.w3[0], f.w3[1], f.w3[2]), M4.sc(r, r, r)), [1, 0.7 - k * 0.4, 0.2, 0.6 * (1 - k)], 0, [1, 4]); }
}
(function () {
  const G = GMAP.chamboule; if (!G) return; const bu = G.update, bs = G.setup, bp = G.power;
  G.setup = function (st) { bs.call(this, st); st._w3 = null; if (ctvSim(st)) ctv3Build(st); };
  G.power = function (st) { return ctv3On(st) ? ctv3Power(st) : bp.call(this, st); };
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (ctvSim(st)) { if (!st._w3) { bs.call(this, st); ctv3Build(st); } return ctv3Update(st, dt); } /* en VR : le monde 3D remplace le moteur 2D */
    if (st._w3) { st._w3 = null; bs.call(this, st); } /* on quitte la VR : le niveau repart en 2D */
    return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); };
})();
