'use strict';
/* ===== Série 2 ===== */
['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].forEach((k, i) => {
  const f = [392, 440, 523, 587, 659, 784, 880, 1047][i];
  SFX[k] = () => { tone(f, 0.22, 'triangle', 0.09); tone(f / 2, 0.22, 'sine', 0.06); };
});

/* ---------- 11. FEU ROUGE ---------- */
defGame({
  id: 'feu', vcenter: true, name: 'Feu rouge', icon: '🚦', cat: 'reflexes', min: 2, max: 4, target: 3,
  grad: ['#ff5d73', '#2f9e5b'],
  tag: '1, 2, 3… soleil !',
  how: 'Tape vite sur ton bouton pour courir vers le drapeau au centre, mais seulement quand le feu est vert. Si tu cours au rouge, tu recules !',
  round(st) {
    st.L = 'green'; st.lt = rnd(1.8, 3.5); st.since = 0;
    st.players.forEach((p) => { p.d = 0; p.sh = 0; p._nt = rnd(0.1, 0.3); });
  },
  update(st, dt, pr) {
    st.lt -= dt; st.since += dt;
    if (st.lt <= 0) {
      if (st.L === 'green') { st.L = 'orange'; st.lt = 0.55; }
      else if (st.L === 'orange') { st.L = 'red'; st.lt = rnd(1.2, 2.6); fx('bad'); }
      else { st.L = 'green'; st.lt = rnd(1.4, 3.8); fx('go'); }
      st.since = 0;
    }
    for (const p of st.players) {
      p.sh = Math.max(0, p.sh - dt);
      if (!p.bot) continue;
      p._nt -= dt;
      if (p._nt > 0) continue;
      p._nt = (1 / [0, 5, 7, 9][p.bot]) * rnd(0.7, 1.3);
      if (st.L === 'green') pr.push(p.seat);
      else if (st.L === 'orange') { if (Math.random() < [0, 0.45, 0.2, 0.05][p.bot]) pr.push(p.seat); }
      else if (Math.random() < [0, 0.05, 0.02, 0.005][p.bot]) pr.push(p.seat);
    }
    for (const s of pr) {
      const p = st.players[s];
      if (st.L === 'red' && st.since > 0.15) { p.d = Math.max(0, p.d - 0.3); p.sh = 0.5; fx('hit'); }
      else { p.d += 0.034; if (p.d >= 1) { win(st, [s], pname(st, s) + ' arrive le premier !'); return; } }
    }
  },
  draw(c, st) {
    const L = st.L || 'green';
    bgGrad(c, L === 'red' ? '#5a1d26' : L === 'orange' ? '#5a3d1d' : '#1d4a32', '#10141f');
    for (const p of st.players) {
      const [x0, y0] = anchor(p.seat, 0.1);
      c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 140; c.beginPath(); c.moveTo(x0, y0); c.lineTo(500, 500); c.stroke();
      c.strokeStyle = '#3a3f4a'; c.lineWidth = 124; c.beginPath(); c.moveTo(x0, y0); c.lineTo(500, 500); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; for (const sd of [-1, 1]) { const dx = 500 - x0, dy = 500 - y0, L = Math.hypot(dx, dy), nx = (-dy / L) * 56 * sd, ny = (dx / L) * 56 * sd; c.beginPath(); c.moveTo(x0 + nx, y0 + ny); c.lineTo(500 + nx, 500 + ny); c.stroke(); }
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.setLineDash([22, 22]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(500, 500); c.stroke(); c.setLineDash([]);
    }
    const lc = { green: '#3fe07f', orange: '#ffb12b', red: '#ff3b47' }[L];
    // feu tricolore : boîtier, visières, lampes allumées/éteintes
    c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 432, 318, 150, 380, 30); c.fill();
    { const g = c.createLinearGradient(420, 0, 580, 0); g.addColorStop(0, '#2b2f38'); g.addColorStop(0.5, '#454b57'); g.addColorStop(1, '#22262e'); c.fillStyle = g; rr(c, 425, 305, 150, 380, 30); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 4; c.stroke(); }
    [['red', '#ff3b47', 380], ['orange', '#ffb12b', 495], ['green', '#3fe07f', 610]].forEach(([k, cl, y]) => { const on = k === L; c.fillStyle = '#15171c'; c.beginPath(); c.arc(500, y, 50, 0, TAU); c.fill(); const g = c.createRadialGradient(488, y - 14, 4, 500, y, 46); g.addColorStop(0, on ? '#fff' : 'rgba(255,255,255,.15)'); g.addColorStop(0.3, on ? cl : cl + '40'); g.addColorStop(1, on ? cl : cl + '22'); if (on) { c.shadowColor = cl; c.shadowBlur = 50; } c.fillStyle = g; c.beginPath(); c.arc(500, y, 44, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = '#2b2f38'; c.beginPath(); c.ellipse(500, y - 44, 54, 12, 0, Math.PI, TAU); c.fill(); });
    for (const p of st.players) {
      const [x0, y0] = anchor(p.seat, 0.1), t = Math.min(1, p.d || 0) * 0.82;
      const x = lerp(x0, 500, t) + (p.sh ? Math.sin(st.time * 60) * 10 : 0), y = lerp(y0, 500, t);
      token3d(c, x, y, 58, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, 58, 0, TAU); c.stroke();
      emoji(c, p.sh ? '😵' : p.bot ? '🤖' : p.emo, x, y, 64, viewRot(p.seat));
    }
    if (st.phase === 'play') say(c, L === 'red' ? 'STOP !' : L === 'orange' ? 'Attention…' : 'Cours !', 230, 64, lc);
  },
});

/* ---------- 12. AUTOS TAMPONNEUSES ---------- */
defGame({
  id: 'autos', name: 'Autos tamponneuses', icon: '🚗', cat: 'agilite', min: 2, max: 4, target: 10, input: 'stick',
  grad: ['#ff9f43', '#d63a7a'],
  tag: 'Ramasse et tamponne',
  how: 'Pilote ta voiture avec le stick, dans toutes les directions. Ramasse les étoiles. Fonce dans une autre voiture pour lui VOLER une étoile. Le premier à 10 gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    st.stars = [];
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.2);
      p.x = x; p.y = y; p.a = Math.atan2((st.H || 1000) / 2 - y, 500 - x); p.bx = 0; p.by = 0; p.hit = 0; p.v = 0;
    }
    for (let i = 0; i < 2; i++) this.spawn(st);
    st._cd = {};
  },
  spawn(st, x, y) {
    const H = st.H || 1000; if (x === undefined) { x = rnd(150, 850); y = rnd(150, H - 150); }
    st.stars.push({ x: clamp(x, 60, 940), y: clamp(y, 60, H - 60) });
  },
  update(st, dt, pr, held, taps, sticks) {
    const r = 42;
    for (const p of st.players) {
      let want = null, mag = 0;
      if (p.bot) {
        let tg = null, bd = 1e9;
        for (const s of st.stars) { const d = dist(p.x, p.y, s.x, s.y); if (d < bd) { bd = d; tg = s; } }
        if (p.bot >= 2) for (const o of st.players) if (o !== p && o.score > 0) { const d = dist(p.x, p.y, o.x, o.y); if (d < bd * (p.bot === 3 ? 0.8 : 0.5)) { bd = d; tg = o; } }
        if (tg) { want = Math.atan2(tg.y - p.y, tg.x - p.x) + rnd(-1, 1) * [0, 0.5, 0.25, 0.1][p.bot]; mag = [0, 0.8, 0.9, 1][p.bot]; }
      } else { const s0 = sticks[p.seat]; if (s0.m > 0.2) { want = Math.atan2(s0.y, s0.x); mag = s0.m; } }
      if (want !== null) p.a += clamp(angDiff(want, p.a), -5.5 * dt, 5.5 * dt);
      const tv = 300 * mag; p.v += clamp(tv - p.v, -700 * dt, 500 * dt);
      const sp = p.v;
      p.hit = Math.max(0, p.hit - dt);
      const f = Math.exp(-3 * dt); p.bx *= f; p.by *= f;
      p.x += (Math.cos(p.a) * sp + p.bx) * dt; p.y += (Math.sin(p.a) * sp + p.by) * dt;
      if (p.x < r) { p.x = r; p.bx = Math.abs(p.bx) + 200; } if (p.x > 1000 - r) { p.x = 1000 - r; p.bx = -Math.abs(p.bx) - 200; }
      if (p.y < r) { p.y = r; p.by = Math.abs(p.by) + 200; } if (p.y > (st.H || 1000) - r) { p.y = (st.H || 1000) - r; p.by = -Math.abs(p.by) - 200; }
      for (let i = st.stars.length - 1; i >= 0; i--) {
        const s = st.stars[i];
        if (dist(p.x, p.y, s.x, s.y) < r + 26) {
          st.stars.splice(i, 1); p.score++; fx('pop'); this.spawn(st);
          if (p.score >= st.target) { win(st, [p.seat], pname(st, p.seat) + ' gagne la course !', 2.2, false); return; }
        }
      }
    }
    for (const k in st._cd) { st._cd[k] -= dt; if (st._cd[k] <= 0) delete st._cd[k]; }
    if (st.steal) { for (const o of st.steal) o.t += dt; st.steal = st.steal.filter((o) => o.t < 1); }
    const P = st.players;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], d = dist(a.x, a.y, b.x, b.y);
      if (d >= 2 * r || d === 0) continue;
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = 2 * r - d;
      a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
      a.bx -= nx * 380; a.by -= ny * 380; b.bx += nx * 380; b.by += ny * 380;
      const key = i + '-' + j; if (st._cd[key]) continue; st._cd[key] = 0.8; fx('boom');
      const fa = Math.cos(a.a) * nx + Math.sin(a.a) * ny, fb = -(Math.cos(b.a) * nx + Math.sin(b.a) * ny);
      const victim = fa > fb + 0.25 ? b : fb > fa + 0.25 ? a : null;
      if (victim && victim.score > 0) { const thief = victim === a ? b : a; victim.score--; thief.score++; victim.hit = 0.8; (st.steal = st.steal || []).push({ fx: victim.x, fy: victim.y, s: thief.seat, v: victim.seat, t: 0 }); fx('pop'); // l'étoile passe chez celui qui tamponne
        if (thief.score >= st.target) { win(st, [thief.seat], pname(st, thief.seat) + ' gagne la course !', 2.2, false); return; } }
    }
  },
  draw(c, st) {
    { const H = Math.max(1000, st.H || 1000), g = c.createRadialGradient(500, H / 2, 100, 500, H / 2, H * 0.8); g.addColorStop(0, '#3a3f4d'); g.addColorStop(1, '#22252e'); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
      c.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 400; i++) c.fillRect((i * 397) % 1000, (i * 613) % H, 3, 3);
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(200 + (i * 173) % 600, 200 + ((i * 311) % (H - 400)), 120 + i * 20, i, i + 1.6); c.stroke(); } }
    c.strokeStyle = '#ffcf3d'; c.lineWidth = 14; c.setLineDash([40, 30]); rr(c, 8, 8, 984, (st.H || 1000) - 16, 40); c.stroke(); c.setLineDash([]);
    if (st.stars) for (const s of st.stars) emoji(c, '⭐', s.x, s.y + Math.sin(st.time * 4 + s.x) * 4, 50);
    for (const p of st.players) {
      if (p.x === undefined) continue;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      carSprite(c, 96, 68, SEATS[p.seat].c, SEATS[p.seat].d, { hit: p.hit });
      c.restore();
      emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y, 46);
    }
    for (const o of st.steal || []) { // étoile volée : elle file du tamponné vers le voleur
      const T = st.players[o.s], k = Math.min(1, o.t / 0.6), e = k * k * (3 - 2 * k), x = lerp(o.fx, T.x, e), y = lerp(o.fy, T.y, e) - Math.sin(k * Math.PI) * 120, fade = Math.max(0, 1 - (o.t - 0.6) / 0.4);
      c.save(); c.globalAlpha = fade; emoji(c, '⭐', x, y, 54, o.t * 8);
      c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#000a';
      c.strokeText('−1', o.fx, o.fy - 70 - o.t * 40); c.fillStyle = '#ff5a5a'; c.fillText('−1', o.fx, o.fy - 70 - o.t * 40);
      if (k >= 1) { c.strokeText('+1 ⭐', T.x, T.y - 70 - (o.t - 0.6) * 60); c.fillStyle = '#ffe14d'; c.fillText('+1 ⭐', T.x, T.y - 70 - (o.t - 0.6) * 60); }
      c.restore();
    }
  },
});

/* ---------- 13. BASKET ---------- */
function hoopAt(t) { return [500 + 230 * Math.sin(t * 0.55), 500 + 190 * Math.sin(t * 0.8 + 1.3)]; }
defGame({
  id: 'basket', name: 'Basket', icon: '🏀', cat: 'sports', min: 1, max: 4, target: 7, input: 'flick',
  grad: ['#ff8a3d', '#b4440e'],
  tag: 'Lance la balle du doigt',
  how: 'Lance ta balle d’un geste du doigt vers le panier : la direction du geste donne la direction, sa vitesse donne la distance. Le panier bouge, vise là où il sera ! Tout le monde tire en même temps. Le premier à 7 paniers gagne.',
  round(st) {
    st.balls = st.players.map((p) => { const [x, y] = anchor(p.seat, 0.13); return { sx: x, sy: y, s: 'idle', t: 0, D: 0, a: 0 }; });
    st.flash = 0; st.fs = -1;
  },
  throwB(st, p, vx, vy, D) { const b = st.balls[p.seat]; b.s = 'fly'; b.t = 0; b.a = Math.atan2(vy, vx); b.D = D; fx('swish'); },
  update(st, dt, pr, held, taps, sticks, flicks) {
    st.flash = Math.max(0, st.flash - dt);
    const T = 0.75, tol = 70;
    for (const f of flicks || []) { const p = st.players[f.seat], b = st.balls[f.seat]; if (!p || p.bot || b.s !== 'idle') continue; this.throwB(st, p, f.vx, f.vy, 120 + (Math.hypot(f.vx, f.vy) - 180) / 1320 * 1050); }
    for (const p of st.players) {
      const b = st.balls[p.seat];
      if (p.bot && b.s === 'idle') {
        p._wait = (p._wait === undefined ? rnd(0.6, 1.4) : p._wait) - dt;
        if (p._wait <= 0) { const [hx, hy] = hoopAt(st.time + T), er = [0, 110, 65, 32][p.bot]; this.throwB(st, p, hx + rnd(-er, er) - b.sx, hy + rnd(-er, er) - b.sy, dist(b.sx, b.sy, hx, hy) + rnd(-er, er)); p._wait = undefined; }
      }
      if (b.s === 'fly') {
        b.t += dt;
        if (b.t >= T) {
          const [hx, hy] = hoopAt(st.time), lx = b.sx + Math.cos(b.a) * b.D, ly = b.sy + Math.sin(b.a) * b.D;
          if (dist(lx, ly, hx, hy) < tol) {
            p.score++; st.flash = 0.8; st.fs = p.seat; fx('goal'); b.s = 'wait'; b.t = 0.5; b.ok = 1;
            if (p.score >= st.target) { win(st, [p.seat], pname(st, p.seat) + ' champion du panier !', 2.2, false); return; }
          } else { b.s = 'wait'; b.t = 0.5; b.ok = 0; fx('bounce'); }
        }
      } else if (b.s === 'wait') { b.t -= dt; if (b.t <= 0) b.s = 'idle'; }
    }
  },
  draw(c, st) {
    { const g = c.createRadialGradient(500, 480, 60, 500, 500, 760); g.addColorStop(0, '#e9b077'); g.addColorStop(1, '#b0743c'); c.fillStyle = g; c.fillRect(0, 0, 1000, 1000); }
    for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? 'rgba(90,40,10,.06)' : 'rgba(255,255,255,.05)'; c.fillRect(0, i * 50, 1000, 50); c.strokeStyle = 'rgba(90,40,10,.15)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, i * 50); c.lineTo(1000, i * 50); c.stroke(); for (let k = (i * 137) % 220; k < 1000; k += 220) { c.beginPath(); c.moveTo(k, i * 50); c.lineTo(k, i * 50 + 50); c.stroke(); } }
    { const l = c.createRadialGradient(500, 500, 20, 500, 500, 420); l.addColorStop(0, 'rgba(255,255,255,.22)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.fillRect(0, 0, 1000, 1000); }
    c.fillStyle = 'rgba(30,60,140,.22)'; c.beginPath(); c.arc(500, 500, 140, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 6; c.beginPath(); c.arc(500, 500, 140, 0, TAU); c.stroke();
    for (const p of st.players) { const [x, y] = BC[p.seat]; c.beginPath(); c.arc(x, y, 300, 0, TAU); c.stroke(); }
    const [hx, hy] = hoopAt(st.time || 0);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(hx + 14, hy + 22, 80, 66, 0, 0, TAU); c.fill();
    { const g = c.createLinearGradient(hx - 80, hy - 70, hx + 80, hy + 70); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d8dde5'); c.fillStyle = st.flash > 0 ? SEATS[st.fs].c : g; rr(c, hx - 82, hy - 70, 164, 120, 12); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#e53935'; c.lineWidth = 5; c.strokeRect(hx - 34, hy - 46, 68, 50); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.beginPath(); c.moveTo(hx + Math.cos(a) * 48, hy + Math.sin(a) * 48); c.lineTo(hx + Math.cos(a + 0.5) * 24, hy + Math.sin(a + 0.5) * 24 + 10); c.stroke(); } // filet
    c.strokeStyle = '#ff5a1f'; c.lineWidth = 10; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6; c.beginPath(); c.arc(hx, hy, 50, 0, TAU); c.stroke(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,200,150,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 52, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
    if (!st.balls) return;
    for (const p of st.players) {
      const b = st.balls[p.seat]; if (!b) continue;
      token3d(c, b.sx, b.sy, 56, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false });
      if (b.s === 'charge') {
        const ex = b.sx + Math.cos(b.a) * b.pw * 1000, ey = b.sy + Math.sin(b.a) * b.pw * 1000;
        c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 8; c.setLineDash([14, 12]);
        c.beginPath(); c.moveTo(b.sx, b.sy); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#fff'; c.strokeStyle = SEATS[p.seat].d; c.lineWidth = 6; c.beginPath(); c.arc(ex, ey, 18, 0, TAU); c.fill(); c.stroke();
      }
      if (b.s === 'fly') {
        const k = b.t / 0.75, x = b.sx + Math.cos(b.a) * b.D * k, y = b.sy + Math.sin(b.a) * b.D * k, hgt = Math.sin(k * Math.PI);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill();
        emoji(c, '🏀', x, y - hgt * 90, 56 + hgt * 34);
      } else if (b.s === 'wait') emoji(c, b.ok ? '✅' : '❌', b.sx, b.sy, 60);
      else { emoji(c, '🏀', b.sx, b.sy, 62 + Math.sin((st.time || 0) * 6) * 4); }
    }
  },
});

/* ---------- 14. JEU DES CARRÉS ---------- */
const DB_N = 5, DB_S = 160, DB_O = 100;
defGame({
  id: 'carres', vcenter: true, noCorners: true, name: 'Jeu des carrés', icon: '🔲', cat: 'strategie', min: 2, max: 4, target: 99, input: 'tap', fixedView: true,
  grad: ['#5ad1ff', '#2a6fdb'],
  tag: 'Ferme les carrés',
  how: 'Chacun son tour, touche un espace entre deux points pour tracer un trait. Si tu fermes un carré, il est à toi et tu rejoues. Le plus de carrés gagne.',
  round(st) {
    st.h = new Array((DB_N + 1) * DB_N).fill(-1); st.v = new Array(DB_N * (DB_N + 1)).fill(-1); st.b = new Array(DB_N * DB_N).fill(-1);
    st.turn = st.round % st.players.length; st._bt = 0.8; st.last = null;
  },
  sides(st, r, c) { return (st.h[r * DB_N + c] >= 0) + (st.h[(r + 1) * DB_N + c] >= 0) + (st.v[r * (DB_N + 1) + c] >= 0) + (st.v[r * (DB_N + 1) + c + 1] >= 0); },
  boxesOf(t, i) { // cases touchées par un trait
    if (t === 'h') { const r = Math.floor(i / DB_N), c = i % DB_N; return [[r - 1, c], [r, c]].filter(([a]) => a >= 0 && a < DB_N); }
    const r = Math.floor(i / (DB_N + 1)), c = i % (DB_N + 1); return [[r, c - 1], [r, c]].filter(([, b]) => b >= 0 && b < DB_N);
  },
  play(st, t, i) {
    const arr = t === 'h' ? st.h : st.v; if (arr[i] >= 0) return false;
    const s = st.players[st.turn].seat; arr[i] = s; st.last = [t, i]; fx('tap');
    let got = 0;
    for (const [r, c] of this.boxesOf(t, i)) if (st.b[r * DB_N + c] < 0 && this.sides(st, r, c) === 4) { st.b[r * DB_N + c] = s; got++; }
    if (got) { st.players[st.turn].score += got; fx('pop'); } else st.turn = (st.turn + 1) % st.players.length;
    if (st.b.every((x) => x >= 0)) {
      const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
      st.over = true; win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' gagne !' : 'Égalité !', 2.4, false); fx('big');
    }
    return true;
  },
  botMove(st, lv) {
    const moves = [];
    st.h.forEach((v, i) => v < 0 && moves.push(['h', i])); st.v.forEach((v, i) => v < 0 && moves.push(['v', i]));
    const score = (m) => { let g = 0, give = 0; for (const [r, c] of this.boxesOf(m[0], m[1])) { const s = this.sides(st, r, c); if (s === 3) g++; if (s === 2) give++; } return [g, give]; };
    const ev = moves.map((m) => [m, ...score(m)]);
    const takes = ev.filter((e) => e[1] > 0);
    if (takes.length && Math.random() < [0, 0.6, 0.95, 1][lv]) return pick(takes)[0];
    const safe = ev.filter((e) => e[2] === 0);
    if (safe.length && Math.random() < [0, 0.4, 0.85, 1][lv]) return pick(safe)[0];
    return pick(ev)[0];
  },
  update(st, dt, pr, held, taps) {
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { const m = this.botMove(st, cur.bot); this.play(st, m[0], m[1]); st._bt = rnd(0.5, 0.9); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      let best = null, bd = 70;
      for (let r = 0; r <= DB_N; r++) for (let c = 0; c < DB_N; c++) { const d = dist(t.x, t.y, DB_O + (c + 0.5) * DB_S, DB_O + r * DB_S); if (d < bd) { bd = d; best = ['h', r * DB_N + c]; } }
      for (let r = 0; r < DB_N; r++) for (let c = 0; c <= DB_N; c++) { const d = dist(t.x, t.y, DB_O + c * DB_S, DB_O + (r + 0.5) * DB_S); if (d < bd) { bd = d; best = ['v', r * (DB_N + 1) + c]; } }
      if (best && this.play(st, best[0], best[1])) { st._bt = 0.7; break; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#f6f1e6', '#e2d8c3');
    c.strokeStyle = 'rgba(80,130,200,.14)'; c.lineWidth = 1.5; for (let i = -400; i < 1400; i += 25) { c.beginPath(); c.moveTo(0, i); c.lineTo(1000, i); c.stroke(); } c.strokeStyle = 'rgba(220,80,80,.25)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(70, -400); c.lineTo(70, 1400); c.stroke();
    bandPanels(c, st, (p) => '▢ ' + p.score + ' carrés', { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.h) return;
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -455, 38, SEATS[cur.seat].d, { single: true, noStroke: true });
    for (let r = 0; r < DB_N; r++) for (let k = 0; k < DB_N; k++) {
      const o = st.b[r * DB_N + k]; if (o < 0) continue;
      { const X = DB_O + k * DB_S + 8, Y = DB_O + r * DB_S + 8, g = c.createLinearGradient(X, Y, X + DB_S, Y + DB_S); g.addColorStop(0, SEATS[o].c + 'cc'); g.addColorStop(1, SEATS[o].d + 'aa'); c.fillStyle = g; rr(c, X, Y, DB_S - 16, DB_S - 16, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.save(); rr(c, X, Y, DB_S - 16, DB_S - 16, 18); c.clip(); for (let q = -DB_S; q < DB_S; q += 14) { c.beginPath(); c.moveTo(X + q, Y); c.lineTo(X + q + DB_S, Y + DB_S); c.stroke(); } c.restore(); }
      emoji(c, st.players[o].bot ? '🤖' : st.players[o].emo, DB_O + (k + 0.5) * DB_S, DB_O + (r + 0.5) * DB_S, 70);
    }
    c.lineCap = 'round';
    const line = (x1, y1, x2, y2, o, last) => {
      if (o < 0) { c.strokeStyle = 'rgba(60,50,40,.12)'; c.lineWidth = 8; c.setLineDash([4, 18]); }
      else { c.strokeStyle = SEATS[o].d; c.lineWidth = last ? 20 : 15; c.setLineDash([]); }
      if (o >= 0) { c.save(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(x1 + 2, y1 + 4); c.lineTo(x2 + 2, y2 + 4); c.stroke(); c.restore(); }
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
    };
    const L = st.last || [];
    for (let r = 0; r <= DB_N; r++) for (let k = 0; k < DB_N; k++) { const i = r * DB_N + k; line(DB_O + k * DB_S + 14, DB_O + r * DB_S, DB_O + (k + 1) * DB_S - 14, DB_O + r * DB_S, st.h[i], L[0] === 'h' && L[1] === i); }
    for (let r = 0; r < DB_N; r++) for (let k = 0; k <= DB_N; k++) { const i = r * (DB_N + 1) + k; line(DB_O + k * DB_S, DB_O + r * DB_S + 14, DB_O + k * DB_S, DB_O + (r + 1) * DB_S - 14, st.v[i], L[0] === 'v' && L[1] === i); }
    for (let r = 0; r <= DB_N; r++) for (let k = 0; k <= DB_N; k++) token3d(c, DB_O + k * DB_S, DB_O + r * DB_S, 13, '#4a4260', '#1b1528', { ridges: false });
  },
});

/* ---------- 15. CHAISES MUSICALES ---------- */
defGame({
  id: 'chaises', vcenter: true, name: 'Chaises musicales', icon: '🪑', cat: 'modernes', min: 2, max: 4, target: 3,
  grad: ['#c86bff', '#5b2bb8'],
  tag: 'Quand la musique s’arrête…',
  how: 'Tout le monde tourne en musique. Dès qu’elle s’arrête, appuie pour foncer vers une chaise libre. Celui qui reste debout est éliminé. Appuie pendant la musique et tu es étourdi !',
  round(st) {
    st.players.forEach((p, i) => { p.alive = 1; p.th = (i / st.players.length) * TAU; p.st = 'run'; p.stun = 0; p.ch = -1; p.x = 0; p.y = 0; this.place(p); });
    this.music(st);
  },
  place(p) { p.x = 500 + Math.cos(p.th) * 340; p.y = 500 + Math.sin(p.th) * 340; },
  music(st) {
    st.mp = 'music'; st.mt = rnd(3, 6.5); st.beat = 0; st.bi = 0; st.out = -1;
    const n = st.players.filter((p) => p.alive).length - 1, off = rnd(0, TAU);
    st.chairs = Array.from({ length: n }, (_, i) => ({ x: 500 + Math.cos(off + (i / n) * TAU) * 150 * (n > 1 ? 1 : 0), y: 500 + Math.sin(off + (i / n) * TAU) * 150 * (n > 1 ? 1 : 0), o: -1 }));
    st.players.forEach((p) => { if (p.alive) { p.st = 'run'; p.ch = -1; p._rt = undefined; } });
  },
  update(st, dt, pr) {
    const live = st.players.filter((p) => p.alive);
    if (st.mp === 'music') {
      st.mt -= dt; st.beat -= dt;
      if (st.beat <= 0) { st.beat = 0.26; fx('n' + [0, 2, 4, 5, 4, 2, 3, 1, 4, 6, 7, 5][st.bi++ % 12]); }
      if (st.mt <= 0) { st.mp = 'stop'; st.since = 0; fx('shot'); }
    } else if (st.mp === 'stop') st.since += dt;
    else if (st.mp === 'show') { st.mt -= dt; if (st.mt <= 0) { if (live.length <= 1) { win(st, [live[0].seat], pname(st, live[0].seat) + ' garde sa chaise !'); return; } this.music(st); } return; }
    for (const p of live) {
      if (!p.bot) continue;
      if (st.mp === 'music') { if (Math.random() < [0, 0.0015, 0.0006, 0.0002][p.bot] * 60 * dt) pr.push(p.seat); }
      else if (p.st === 'run') { if (p._rt === undefined) p._rt = [0, rnd(0.55, 0.9), rnd(0.35, 0.55), rnd(0.22, 0.36)][p.bot]; if (st.since >= p._rt) pr.push(p.seat); }
    }
    for (const s of pr) {
      const p = st.players[s]; if (!p.alive || p.st !== 'run') continue;
      if (st.mp === 'music') { if (p.stun <= 0) { p.stun = 1.4; fx('bad'); } continue; }
      if (p.stun > 0) continue;
      p.st = 'go'; fx('hit');
    }
    for (const p of live) {
      p.stun = Math.max(0, p.stun - dt);
      if (p.st === 'run') { p.th += 1.25 * dt; this.place(p); }
      else if (p.st === 'go') {
        let tg = -1, bd = 1e9;
        st.chairs.forEach((ch, i) => { if (ch.o < 0) { const d = dist(p.x, p.y, ch.x, ch.y); if (d < bd) { bd = d; tg = i; } } });
        if (tg < 0) continue;
        const ch = st.chairs[tg], d = bd, step = 620 * dt;
        if (d <= step) { p.x = ch.x; p.y = ch.y; ch.o = p.seat; p.st = 'sit'; p.ch = tg; fx('pop'); }
        else { p.x += (ch.x - p.x) / d * step; p.y += (ch.y - p.y) / d * step; }
      }
    }
    if (st.mp === 'stop' && st.chairs.every((ch) => ch.o >= 0)) {
      const loser = live.find((p) => p.st !== 'sit');
      if (loser) { loser.alive = 0; st.out = loser.seat; fx('fall'); }
      st.mp = 'show'; st.mt = 1.6;
    }
  },
  draw(c, st) {
    bgGrad(c, '#3b1f66', '#170c2e');
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(500, 500); c.arc(500, 500, 900, (i * TAU) / 12 + (st.time || 0) * 0.2, ((i + 0.5) * TAU) / 12 + (st.time || 0) * 0.2); c.fill(); } // projecteurs
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 96; c.beginPath(); c.arc(504, 510, 340, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 90; c.beginPath(); c.arc(500, 500, 340, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,216,74,.35)'; c.lineWidth = 3; c.setLineDash([12, 14]); c.beginPath(); c.arc(500, 500, 340, 0, TAU); c.stroke(); c.setLineDash([]);
    if (st.mp === 'music') {
      for (let i = 0; i < 6; i++) { const a = st.time * 0.8 + i * TAU / 6; emoji(c, i % 2 ? '🎵' : '🎶', 500 + Math.cos(a) * 140, 500 + Math.sin(a) * 140 + Math.sin(st.time * 5 + i) * 10, 50); }
      emoji(c, '📻', 500, 500, 90);
    }
    if (st.mp !== 'music' && st.chairs) for (const ch of st.chairs) {
      c.fillStyle = ch.o >= 0 ? SEATS[ch.o].d : '#ffd84a'; c.shadowColor = '#ffd84a'; c.shadowBlur = ch.o >= 0 ? 0 : 30; c.beginPath(); c.arc(ch.x, ch.y, 70, 0, TAU); c.fill(); c.shadowBlur = 0;
      emoji(c, '🪑', ch.x, ch.y, 76);
    }
    for (const p of st.players) {
      if (p.x === undefined || (!p.alive && st.out !== p.seat)) continue;
      c.globalAlpha = p.alive ? 1 : 0.5;
      token3d(c, p.x, p.y, 52, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, 52, 0, TAU); c.stroke();
      emoji(c, !p.alive ? '😭' : p.stun > 0 ? '😵‍💫' : p.bot ? '🤖' : p.emo, p.x, p.y, 58);
      c.globalAlpha = 1;
    }
    if (st.phase === 'play') {
      if (st.mp === 'stop') say(c, 'ASSIS !', 250, 70, '#ffd84a');
      else if (st.mp === 'show' && st.out >= 0) say(c, pname(st, st.out) + ' est éliminé', 0, 42, SEATS[st.out].c, { box: 'rgba(10,12,30,.8)' });
    }
  },
});
