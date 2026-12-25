'use strict';
/* =====================================================================
   FOOT — un vrai match vu de dessus : 4 contre 4 (gardien + 3), passes, tirs, tacles.
   Chaque joueur humain dirige un footballeur (changement automatique vers le plus proche
   du ballon), les robots complètent les équipes. Seul : 30 niveaux d'adversaires.
   ===================================================================== */
const FT = { X0: 110, X1: 1490, Y0: 150, Y1: 860, GH: 190, PR: 20, BR: 11, SP: 270, LV: 30 };
FT.CY = (FT.Y0 + FT.Y1) / 2; FT.CX = 800;
function ftGeom(st) { const w = st.fw || 1600, h = st.fh || 900; FT.X0 = 62; FT.X1 = w - 62; FT.Y0 = 112; FT.Y1 = h - 26; FT.CY = (FT.Y0 + FT.Y1) / 2; FT.CX = w / 2; FT.K = clamp((FT.X1 - FT.X0) / 1380, 0.8, 1.45); } /* le terrain prend tout l'écran (celui de l'hôte) */
const FT_KIT = [{ c: '#2f7bff', d: '#1a3f9a', n: 'Bleus' }, { c: '#ff4d4d', d: '#a81e2a', n: 'Rouges' }];
/* commandes à l'écran selon le nombre d'humains sur l'appareil */
function ftPads(n, vw, vh) { const P = ftPads0(n), dx = (vw || 1600) - 1600, dy = (vh || 900) - 900, m = ([x, y]) => [x > 800 ? x + dx : x, y > 450 ? y + dy : y]; return P.map((p) => ({ st: m(p.st), a: m(p.a), b: m(p.b) })); }
function ftPads0(n) {
  if (n <= 1) return [{ st: [210, 700], a: [1330, 770], b: [1470, 650] }];
  if (n === 2) return [{ st: [200, 690], a: [380, 800], b: [420, 640] }, { st: [1400, 690], a: [1220, 800], b: [1180, 640] }];
  return [{ st: [190, 700], a: [360, 810], b: [400, 650] }, { st: [1410, 700], a: [1240, 810], b: [1200, 650] }, { st: [190, 300], a: [360, 190], b: [400, 350] }, { st: [1410, 300], a: [1240, 190], b: [1200, 350] }].slice(0, n);
}
function ftLocalHumans(st) { return st.players.filter((p) => !p.bot).map((p) => p.seat); }
defGame({
  id: 'foot', name: 'Foot', icon: '⚽', cat: 'sports', min: 1, max: 4, target: 1, input: 'raw', layout: 'full', orient: 'landscape', fit: true, board: [1600, 900], fixedView: true, noCorners: true, noCount: true, netHz: 40, music: 'sport', grad: ['#3fae4a', '#1d6b2a'],
  tag: 'Un vrai match à 4 contre 4 : passes, tirs, tacles',
  how: 'Le joystick fait courir ton joueur (entouré de ta couleur). Avec le ballon : Ⓐ passe vers le coéquipier dans ta direction, Ⓑ tire : garde le doigt appuyé, la jauge au-dessus du joueur se remplit, et plus elle est pleine, plus la frappe est forte. Une frappe à pleine charge 🔥 peut parfois transpercer le gardien ! Sans le ballon : Ⓐ change de joueur, Ⓑ fait un tacle glissé : le joueur touché reste au sol un moment, de quoi jouer en surnombre ! Les gardiens jouent tout seuls. Match de 2 minutes ; en cas d’égalité, le premier but gagne. À plusieurs : les joueurs sont répartis dans les deux équipes, les robots complètent. Seul : 30 niveaux d’adversaires de plus en plus forts ; si tu ne gagnes pas, tu rejoues le même niveau.',
  init(st) { st.solo = st.players.length === 1 && E.mode !== 'online' ? 1 : 0; if (st.solo) st.target = 1e9; st.evn = 0; st.ev = []; },
  round(st) {
    if (st.solo) { const D = (DB.foot = DB.foot || { lv: 1 }); st.lv = clamp(D.lv || 1, 1, FT.LV); } else st.lv = 15;
    st.fw = Math.round(E.BW || 1600); st.fh = Math.round(E.BH || 900); ftGeom(st);
    st.sc = [0, 0]; st.clk = st.solo ? 100 : 120; st.gold = 0; st.inp = {}; st.ctl = {};
    st.P = [];
    for (let t = 0; t < 2; t++) for (let r = 0; r < 4; r++) st.P.push({ t, r, x: 0, y: 0, vx: 0, vy: 0, fx: t ? -1 : 1, fy: 0, slide: 0, stun: 0, kick: 0 });
    st.humans = st.players.map((p) => p.seat).filter((s) => !st.players[s].bot);
    st.team = {}; st.players.forEach((p, i) => (st.team[p.seat] = st.solo ? 0 : i % 2));
    this.kickoff(st, Math.random() < 0.5 ? 0 : 1);
  },
  home(st, p) { /* placement selon la phase de jeu (repère : l'équipe attaque vers la droite) */
    const B = st.B, W = FT.X1 - FT.X0, H = FT.Y1 - FT.Y0, bx = B ? (p.t ? (FT.X1 - B.x) / W : (B.x - FT.X0) / W) : 0.5, by = B ? (B.y - FT.Y0) / H : 0.5;
    const own = B && B.own >= 0 ? st.P[B.own].t : -1, att = own === p.t, def = own >= 0 && own !== p.t; let fx, fy;
    if (p.r === 0) { fx = 0.03; fy = 0.5; }
    else if (p.r === 1) { fx = att ? clamp(bx - 0.24, 0.16, 0.5) : clamp(bx - 0.26, 0.07, 0.34); fy = 0.5 + (by - 0.5) * 0.55; }
    else { const side = p.r === 2 ? 0.2 : 0.8; if (att) { fx = clamp(bx + 0.15, 0.3, 0.86); fy = side; } else if (def) { fx = clamp(bx - 0.1, 0.14, 0.62); fy = 0.5 + (side - 0.5) * 0.55 + (by - 0.5) * 0.3; } else { fx = clamp(bx, 0.24, 0.62); fy = side; } }
    return [p.t ? FT.X1 - fx * W : FT.X0 + fx * W, FT.Y0 + fy * H];
  },
  kickoff(st, team) {
    st.B = { x: FT.CX, y: FT.CY, vx: 0, vy: 0, z: 0, own: -1, spin: 0 }; st.freeze = 1.2; st.koT = team;
    for (const p of st.P) { const [x, y] = this.home(st, p); p.x = p.t ? Math.max(x, FT.CX + 60) : Math.min(x, FT.CX - 60); p.y = y; p.vx = p.vy = 0; p.slide = p.stun = 0; p.fx = p.t ? -1 : 1; p.fy = 0; }
    const k = st.P.find((p) => p.t === team && p.r === 2); k.x = team ? FT.CX + 30 : FT.CX - 30; k.y = FT.CY;
  },
  ev(st, k, o) { st.evn++; st.ev.push(Object.assign({ i: st.evn, k }, o)); if (st.ev.length > 12) st.ev.shift(); },
  skill(st, t) { if (!st.solo) return 1; return t === 1 ? 0.78 + st.lv * 0.013 : 1; },
  /* ---------- entrées ---------- */
  readInput(st, raw) {
    st._pt = st._pt || {};
    for (const ev of raw || []) {
      const hs = ev.seat >= 0 ? [ev.seat] : ftLocalHumans(st), pads = ftPads(hs.length, ev.vw || (ev.seat >= 0 ? 1600 : E.BW), ev.vh || (ev.seat >= 0 ? 900 : E.BH)), key = (ev.seat >= 0 ? ev.seat : 'l') + ':' + ev.id;
      if (ev.ty === 'd') { let best = null, bd = 1e9; pads.forEach((pd, i) => { for (const r of ['st', 'a', 'b']) { const d = dist(ev.x, ev.y, pd[r][0], pd[r][1]), lim = r === 'st' ? 240 : 95; if (d < lim && d < bd) { bd = d; best = { s: hs[i], r, pd }; } } }); if (!best) continue; st._pt[key] = best;
        const I = (st.inp[best.s] = st.inp[best.s] || { dx: 0, dy: 0, a: 0, b: 0, bt: 0 }); if (best.r === 'a') { I.a = 1; I.ap = 1; } if (best.r === 'b') { I.b = 1; I.bt = 0; } if (best.r === 'st') this.stickMove(I, best.pd, ev.x, ev.y); }
      else { const q = st._pt[key]; if (!q) continue; const I = st.inp[q.s]; if (!I) continue;
        if (ev.ty === 'm' && q.r === 'st') this.stickMove(I, q.pd, ev.x, ev.y);
        if (ev.ty === 'u') { if (q.r === 'st') { I.dx = I.dy = 0; } if (q.r === 'a') I.a = 0; if (q.r === 'b') { I.b = 0; I.br = 1; } delete st._pt[key]; } }
    }
  },
  stickMove(I, pd, x, y) { const dx = x - pd.st[0], dy = y - pd.st[1], L = Math.hypot(dx, dy), R = 95; if (L < 8) { I.dx = I.dy = 0; return; } const k = Math.min(1, L / R) / L; I.dx = dx * k; I.dy = dy * k; },
  /* ---------- boucle ---------- */
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (E.mode !== 'guest' && E.BW && (Math.round(E.BW) !== st.fw || Math.round(E.BH) !== st.fh)) { /* l'écran de l'hôte a changé (rotation, démarrage) : le terrain suit */
      ftGeom(st); const o = [FT.X0, FT.X1, FT.Y0, FT.Y1]; st.fw = Math.round(E.BW); st.fh = Math.round(E.BH); ftGeom(st);
      const mx = (x) => FT.X0 + ((x - o[0]) / (o[1] - o[0])) * (FT.X1 - FT.X0), my = (y) => FT.Y0 + ((y - o[2]) / (o[3] - o[2])) * (FT.Y1 - FT.Y0);
      for (const q of st.P.concat([st.B])) { q.x = mx(q.x); q.y = my(q.y); } }
    ftGeom(st); this.readInput(st, raw);
    if (st.freeze > 0) { st.freeze -= dt; for (const s of st.humans) { const I = st.inp[s]; if (I) { I.ap = 0; I.br = 0; } } return; }
    st.clk -= dt;
    if (st.clk <= 0 && !st.gold) { if (st.sc[0] !== st.sc[1]) return this.finish(st); st.gold = 1; st.clk = 0; this.ev(st, 'gold', {}); }
    const B = st.B;
    this.assign(st);
    for (let i = 0; i < st.P.length; i++) { const p = st.P[i]; p.kick = Math.max(0, p.kick - dt); p.stun = Math.max(0, p.stun - dt); p.down = Math.max(0, (p.down || 0) - dt);
      const hs = st.ctl[i]; let mx = 0, my = 0, sp = FT.SP * (FT.K || 1) * this.skill(st, p.t);
      if (p.stun > 0) { p.vx *= p.down > 0 ? 0.9 : 0.85; p.vy *= p.down > 0 ? 0.9 : 0.85; }
      else if (p.slide > 0) { p.slide -= dt; p.vx *= Math.exp(-2 * dt); p.vy *= Math.exp(-2 * dt); }
      else if (hs !== undefined) { const I = st.inp[hs] || { dx: 0, dy: 0 }; mx = I.dx; my = I.dy; this.humanAct(st, p, i, I); }
      else if (p.r === 0) [mx, my, sp] = this.keeper(st, p, i, sp);
      else [mx, my] = this.botAI(st, p, i, dt);
      if (p.slide <= 0 && p.stun <= 0) { const L = Math.hypot(mx, my); if (L > 1) { mx /= L; my /= L; } const own = B.own === i ? 0.88 : 1; p.vx += (mx * sp * own - p.vx) * Math.min(1, dt * 9); p.vy += (my * sp * own - p.vy) * Math.min(1, dt * 9); const n2 = Math.hypot(mx, my); if (n2 > 0.15) { p.fx = mx / n2; p.fy = my / n2; } }
      p.x = clamp(p.x + p.vx * dt, FT.X0 - 30, FT.X1 + 30); p.y = clamp(p.y + p.vy * dt, FT.Y0 + 10, FT.Y1 - 10);
    }
    /* joueurs qui se bousculent */
    for (let i = 0; i < st.P.length; i++) for (let j = i + 1; j < st.P.length; j++) { const a = st.P[i], b = st.P[j], d = dist(a.x, a.y, b.x, b.y); if (d < FT.PR * 2 && d > 0) { const o = (FT.PR * 2 - d) / 2, nx = (a.x - b.x) / d, ny = (a.y - b.y) / d; a.x += nx * o; a.y += ny * o; b.x -= nx * o; b.y -= ny * o;
      if (a.slide > 0 || b.slide > 0) { const sl = a.slide > 0 ? a : b, vi = sl === a ? b : a, vk = sl === a ? j : i; if (sl.t !== vi.t && !(vi.down > 0) && vi.r) { /* tacle réussi : il reste au sol */ vi.down = 1.4; vi.stun = 1.4; vi.vx = sl.vx * 0.5; vi.vy = sl.vy * 0.5; if (B.own === vk) { B.own = -1; B.vx = sl.vx * 0.9; B.vy = sl.vy * 0.9; } this.ev(st, 'tackle', { x: Math.round(vi.x), y: Math.round(vi.y) }); fx('knock'); fx('njthud' in SFX ? 'njthud' : 'boom'); } } } }
    this.ball(st, dt);
    for (const s of st.humans) { const I = st.inp[s]; if (I) { I.ap = 0; I.br = 0; if (I.b) I.bt += dt; } }
    st.inpV = {}; for (const s of st.humans) { const I = st.inp[s]; if (I) st.inpV[s] = [Math.round(I.dx * 100) / 100, Math.round(I.dy * 100) / 100, I.a ? 1 : 0, I.b ? Math.min(1, I.bt / 0.9) + 0.01 : 0]; }
  },
  assign(st) { /* quel footballeur chaque humain dirige */
    const B = st.B;
    for (const s of st.humans) {
      const t = st.team[s], cur = st.P.findIndex((p, i) => st.ctl[i] === s), others = new Set(Object.entries(st.ctl).filter(([i, v]) => v !== s).map(([i]) => +i));
      let want = cur;
      if (B.own >= 0 && st.P[B.own].t === t && st.P[B.own].r && !others.has(B.own)) want = B.own;
      else if (cur < 0 || st.inp[s] && st.inp[s].ap && !(B.own === cur) || (B.own < 0 || st.P[B.own].t !== t) && (st._sw = (st._sw || 0) + 1) % 20 === 0) {
        let best = -1, bd = 1e9; st.P.forEach((p, i) => { if (p.t !== t || !p.r || others.has(i)) return; let d = dist(p.x, p.y, B.x, B.y); if (i === cur && !(st.inp[s] && st.inp[s].ap)) d -= 70; if (i === cur && st.inp[s] && st.inp[s].ap) d += 1e5; if (d < bd) { bd = d; best = i; } }); if (best >= 0) want = best; }
      if (want !== cur) { if (cur >= 0) delete st.ctl[cur]; if (want >= 0) st.ctl[want] = s; }
    }
  },
  humanAct(st, p, i, I) {
    const B = st.B;
    if (B.own === i) {
      if (I.ap) { this.pass(st, i, I.dx || p.fx, I.dy || p.fy); }
      else if (I.br) { const pw = clamp(I.bt / 0.9, 0.3, 1); this.shoot(st, i, p.fx, p.fy, pw); }
    } else {
      if (I.br && p.slide <= 0 && I.bt < 0.5) { p.slide = 0.35; p.vx = p.fx * 560; p.vy = p.fy * 560; fx('swish'); }
    }
  },
  pass(st, i, dx, dy) {
    const p = st.P[i], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let best = -1, bs = -1e9;
    st.P.forEach((q, j) => { if (j === i || q.t !== p.t) return; const vx = q.x - p.x, vy = q.y - p.y, d = Math.hypot(vx, vy); if (d < 60 || d > 900) return; const al = (vx * dx + vy * dy) / d; const sc = al * 2 - d / 900 + (q.r === 0 ? -1.5 : 0); if (al > 0.3 && sc > bs) { bs = sc; best = j; } });
    let tx, ty; if (best >= 0) { const q = st.P[best]; tx = q.x + q.vx * 0.35; ty = q.y + q.vy * 0.35; } else { tx = p.x + dx * 300; ty = p.y + dy * 300; }
    const d = dist(p.x, p.y, tx, ty), v = clamp(d * 1.7 + 250, 450, 1050 * (FT.K || 1)); this.kickBall(st, i, (tx - p.x) / d * v, (ty - p.y) / d * v, 0); fx('pop');
  },
  shoot(st, i, dx, dy, pw) {
    const p = st.P[i], gx = p.t ? FT.X0 - 20 : FT.X1 + 20, L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const tg = Math.atan2(FT.CY - p.y, gx - p.x), a = Math.atan2(dy, dx); let da = ((tg - a + Math.PI * 3) % TAU) - Math.PI; const aim = Math.abs(da) < 0.6 ? a + da * 0.35 : a; /* petit coup de pouce vers le but */
    const v = (520 + pw * 900) * (FT.K || 1); st.B.pw = pw; this.kickBall(st, i, Math.cos(aim) * v, Math.sin(aim) * v, pw * 0.45); fx('kick' in SFX ? 'kick' : 'boom');
  },
  kickBall(st, i, vx, vy, lift) { const B = st.B, p = st.P[i]; B.pow = B.pw >= 0.97 ? 1 : 0; B.pw = 0; if (B.pow) this.ev(st, 'pow', {}); B.own = -1; B.vx = vx; B.vy = vy; B.z = lift || 0; B.x = p.x + p.fx * (FT.PR + FT.BR + 2); B.y = p.y + p.fy * (FT.PR + FT.BR + 2); p.kick = 0.3; B.last = i; this.ev(st, 'kick', {}); },
  keeper(st, p, i, sp) {
    const B = st.B, gx = p.t ? FT.X1 - 26 : FT.X0 + 26, dir = p.t ? -1 : 1;
    if (B.own === i) { p._hold = (p._hold || 0) + 1 / 60;
      for (const q of st.P) if (q.t !== p.t && q.r) { const d = dist(q.x, q.y, p.x, p.y); if (d < 280) { const k = (280 - d) / d; q.x += (q.x - p.x) * k * 0.12; q.y += (q.y - p.y) * k * 0.12; } } /* zone protégée : les attaquants reculent pendant la relance */
      if (p._hold > 0.8) { p._hold = 0; let best = null, bs = -1e9;
        st.P.forEach((q, j) => { if (q.t !== p.t || !q.r) return; const d = dist(p.x, p.y, q.x, q.y); let near = 1e9; for (const o of st.P) { if (o.t === p.t || !o.r) continue; near = Math.min(near, dist(o.x, o.y, q.x, q.y)); for (let k = 0.2; k < 1; k += 0.2) near = Math.min(near, dist(o.x, o.y, p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k) * 1.4); }
          const sc = Math.min(near, 320) * 2 + Math.abs(q.y - FT.CY) * 0.4 + (q.x - p.x) * dir * 0.3 - (d < 200 ? 300 : 0); if (sc > bs) { bs = sc; best = q; } });
        let tx, ty; if (best && bs > 260) { tx = best.x + best.vx * 0.4; ty = best.y + best.vy * 0.4; } else { tx = p.x + dir * (FT.X1 - FT.X0) * 0.42; ty = p.y < FT.CY ? FT.Y0 + 90 : FT.Y1 - 90; } /* sinon : dégagement long sur un côté */
        const d = dist(p.x, p.y, tx, ty) || 1, v = clamp(d * 1.5 + 350, 650, 1250) * (FT.K || 1); this.kickBall(st, i, (tx - p.x) / d * v, (ty - p.y) / d * v, 0.7); }
      return [0, 0, 0]; }
    const ty = clamp(B.y + (B.vx * dir < 0 ? B.vy * Math.min(0.5, Math.abs((B.x - gx) / (B.vx || 1))) : 0), FT.CY - FT.GH / 2 - 10, FT.CY + FT.GH / 2 + 10), danger = Math.abs(B.x - gx) < 230 && Math.abs(B.y - FT.CY) < 170;
    const tx = danger && B.own >= 0 && st.P[B.own].t !== p.t ? gx + dir * 60 : gx, inc = B.own < 0 && B.vx * dir < -300 && Math.abs(B.x - gx) < 420; const s2 = sp * (inc ? 1.9 : 1) * (0.9 + 0.2 * this.skill(st, p.t));
    return [(tx - p.x) / 30, (ty - p.y) / 20, s2];
  },
  botAI(st, p, i, dt) {
    const B = st.B, gx = p.t ? FT.X0 : FT.X1, myGoalX = p.t ? FT.X1 : FT.X0, sk = this.skill(st, p.t);
    p._dt = (p._dt || 0) - dt;
    if (B.own === i) {
      const dg = dist(p.x, p.y, gx, FT.CY), press = st.P.some((q) => q.t !== p.t && dist(q.x, q.y, p.x, p.y) < 85);
      if (p._dt <= 0) { p._dt = 0.25 / sk;
        if (dg < 380 && Math.random() < 0.45 * sk + 0.15) { const ty = FT.CY + rnd(-1, 1) * FT.GH * 0.4, er = 0.05 + (1.15 - sk) * 0.3; const a = Math.atan2(ty - p.y, gx - p.x) + rnd(-er, er); p.fx = Math.cos(a); p.fy = Math.sin(a); this.shoot(st, i, p.fx, p.fy, Math.random() < 0.2 + sk * 0.15 ? 1 : rnd(0.5, 0.9)); return [0, 0]; }
        if (press && Math.random() < 0.6) { const dir = p.t ? -1 : 1; this.pass(st, i, dir, rnd(-0.8, 0.8)); return [0, 0]; } }
      const avoid = st.P.filter((q) => q.t !== p.t && dist(q.x, q.y, p.x, p.y) < 120).reduce((a, q) => [a[0] + (p.x - q.x) / 60, a[1] + (p.y - q.y) / 40], [0, 0]);
      return [(gx - p.x) / 200 + avoid[0] * 0.5, (FT.CY - p.y) / 300 + avoid[1]];
    }
    /* sans ballon : le plus proche de l'équipe va au ballon, les autres se placent */
    const mates = st.P.map((q, j) => [q, j]).filter(([q, j]) => q.t === p.t && q.r && st.ctl[j] === undefined);
    const chaser = mates.reduce((b, [q, j]) => (dist(q.x, q.y, B.x, B.y) < dist(b[0].x, b[0].y, B.x, B.y) ? [q, j] : b), mates[0]);
    const ours = B.own >= 0 && st.P[B.own].t === p.t;
    if (!ours && chaser && chaser[1] === i) { const lead = 0.25; if (B.own >= 0 && dist(p.x, p.y, B.x, B.y) < 110 && Math.random() < dt * (0.9 + sk) && p.slide <= 0) { const d = dist(p.x, p.y, B.x, B.y) || 1; p.slide = 0.35; p.vx = (B.x - p.x) / d * 560; p.vy = (B.y - p.y) / d * 560; p.fx = (B.x - p.x) / d; p.fy = (B.y - p.y) / d; fx('swish'); } return [B.x + B.vx * lead - p.x, B.y + B.vy * lead - p.y]; }
    let [hx, hy] = this.home(st, p);
    if (B.own >= 0 && !ours && p.r >= 1) { /* marquage : se placer entre un attaquant et le but */ const gxo = p.t ? FT.X1 : FT.X0; let m = null, md = 1e9; for (const o of st.P) { if (o.t === p.t || !o.r || st.P.indexOf(o) === B.own) continue; const d = Math.abs(o.x - gxo); if (d < md && !st.P.some((q, j) => j !== i && q.t === p.t && q._mk === o)) { md = d; m = o; } } if (m && Math.abs(m.x - gxo) < (FT.X1 - FT.X0) * 0.6) { p._mk = m; hx = m.x + (gxo - m.x) * 0.22; hy = m.y + (FT.CY - m.y) * 0.15; } else p._mk = null; } else p._mk = null;
    for (const q of st.P) { if (q === p || q.t !== p.t) continue; const d = dist(q.x, q.y, hx, hy); if (d < 170) { hx += (hx - q.x) / (d || 1) * (170 - d) * 0.8; hy += (hy - q.y) / (d || 1) * (170 - d) * 0.8; } } /* pas de paquet */
    hx = clamp(hx, FT.X0 + 30, FT.X1 - 30); hy = clamp(hy, FT.Y0 + 30, FT.Y1 - 30);
    const dx = hx - p.x, dy = hy - p.y; return Math.hypot(dx, dy) < 15 ? [0, 0] : [dx / 60, dy / 60];
  },
  ball(st, dt) {
    const B = st.B;
    if (B.own >= 0) { const p = st.P[B.own]; B.x = p.x + p.fx * (FT.PR + FT.BR - 2); B.y = p.y + p.fy * (FT.PR + FT.BR - 2); B.vx = p.vx; B.vy = p.vy; B.spin += Math.hypot(p.vx, p.vy) * dt * 0.05;
      /* vol de balle au contact */
      if (p.r) st.P.forEach((q, j) => { if (q.t !== p.t && q.stun <= 0 && dist(q.x, q.y, B.x, B.y) < FT.PR + FT.BR + 2 && Math.random() < dt * 2.2 * (st.ctl[j] !== undefined ? 1.4 : this.skill(st, q.t))) { B.own = j; p.stun = 0.35; fx('knock'); } });
    } else {
      const f = Math.exp(-(B.z > 0 ? 0.4 : 1.15) * dt); B.vx *= f; B.vy *= f; B.z = Math.max(0, B.z - dt * 1.2); B.x += B.vx * dt; B.y += B.vy * dt; B.spin += Math.hypot(B.vx, B.vy) * dt * 0.05;
      const mouth = Math.abs(B.y - FT.CY) < FT.GH / 2 - FT.BR;
      if (B.x < FT.X0 - 4 && mouth) return this.goal(st, 1); if (B.x > FT.X1 + 4 && mouth) return this.goal(st, 0);
      if (B.x < FT.X0 + FT.BR && !mouth) { B.x = FT.X0 + FT.BR; B.vx = Math.abs(B.vx) * 0.7; fx('bounce'); } if (B.x > FT.X1 - FT.BR && !mouth) { B.x = FT.X1 - FT.BR; B.vx = -Math.abs(B.vx) * 0.7; fx('bounce'); }
      if (B.y < FT.Y0 + FT.BR) { B.y = FT.Y0 + FT.BR; B.vy = Math.abs(B.vy) * 0.7; fx('bounce'); } if (B.y > FT.Y1 - FT.BR) { B.y = FT.Y1 - FT.BR; B.vy = -Math.abs(B.vy) * 0.7; fx('bounce'); }
      if (B.x < FT.X0 - 40 || B.x > FT.X1 + 40) { B.x = clamp(B.x, FT.X0 + 30, FT.X1 - 30); B.vx = -B.vx * 0.5; }
      /* qui récupère le ballon */
      const sp = Math.hypot(B.vx, B.vy);
      { let bi = -1, bd = 1e9; st.P.forEach((q, j) => { if (q.kick > 0 || q.stun > 0 || B.z > (q.r === 0 ? 0.6 : 0.15)) return; const d = dist(q.x, q.y, B.x, B.y), reach = q.r === 0 ? FT.PR + FT.BR + 36 : FT.PR + FT.BR + 4; if (d < reach && d < bd && (sp < 900 || q.r === 0 || Math.random() < 0.35)) { bd = d; bi = j; } }); if (bi >= 0 && B.pow === 1 && st.P[bi].r === 0) { B.pow = 2; /* frappe pleine puissance contre le gardien */ if (Math.random() < 0.4) { const k = st.P[bi]; k.stun = 0.7; k.down = 0.7; k.kick = 0.5; B.vx *= 0.8; B.vy *= 0.8; this.ev(st, 'pierce', { x: Math.round(k.x), y: Math.round(k.y) }); fx('boom'); bi = -1; } else this.ev(st, 'save', { x: Math.round(st.P[bi].x), y: Math.round(st.P[bi].y) }); }
      if (bi >= 0) { B.own = bi; B.pow = 0; if (st.P[bi].r === 0 && sp > 500) fx('clang'); } if (B.pow && sp < 450) B.pow = 0; }
    }
  },
  goal(st, team) {
    st.sc[team]++; this.ev(st, 'goal', { t: team }); fx('goal');
    if (st.gold) return this.finish(st);
    this.kickoff(st, 1 - team); st.freeze = 2;
  },
  finish(st) {
    const w = st.sc[0] > st.sc[1] ? 0 : 1, seats = st.players.filter((p) => st.team[p.seat] === w).map((p) => p.seat);
    if (st.solo) { const D = (DB.foot = DB.foot || { lv: 1 }); if (w === 0) { D.lv = Math.min(FT.LV, st.lv + 1); saveDB(); win(st, [0], st.lv >= FT.LV ? '🏆 Champion ! Les 30 niveaux sont gagnés' : '⚽ Victoire ' + st.sc[0] + '-' + st.sc[1] + ' ! Niveau ' + (st.lv + 1) + ' débloqué', 3, false); if (st.lv >= FT.LV) st.over = true; } else win(st, [], 'Défaite ' + st.sc[0] + '-' + st.sc[1] + '… on rejoue le niveau ' + st.lv, 3, false); return; }
    win(st, seats, 'Les ' + FT_KIT[w].n + ' gagnent ' + Math.max(...st.sc) + '-' + Math.min(...st.sc) + ' !', 3.2);
  },
  draw(c, st) { ftDraw(c, st, this); },
});
/* ================= rendu ================= */
const FTC = { last: 0, goal: 0, gt: 0, crowd: null };
function ftDraw(c, st, g) {
  ftGeom(st); const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null, BW = E.BW || 1600, BH = E.BH || 900, FW = st.fw || 1600, FH = st.fh || 900, X0 = 0, VW = FW, Y0 = 0;
  for (const e of st.ev || []) if (e.i > FTC.last) { FTC.last = e.i; if (e.k === 'goal') { FTC.goal = 2.2; FTC.gt = e.t; } if (e.k === 'gold') FTC.gold = 2; if (e.k === 'tackle') (FTC.pops = FTC.pops || []).push({ x: e.x, y: e.y, t: 1, s: 'TACLE !' }); if (e.k === 'pierce') (FTC.pops = FTC.pops || []).push({ x: e.x, y: e.y, t: 1.2, s: '💥 TRANSPERCÉ !' }); if (e.k === 'save') (FTC.pops = FTC.pops || []).push({ x: e.x, y: e.y, t: 1, s: '🧤 ARRÊT !' }); }
  FTC.goal = Math.max(0, FTC.goal - 1 / 60); FTC.gold = Math.max(0, (FTC.gold || 0) - 1 / 60);
  /* tribunes et public */
  c.fillStyle = '#2a2f3a'; c.fillRect(-20, -20, BW + 40, BH + 40);
  const sc0 = Math.min(BW / FW, BH / FH); c.save(); c.translate((BW - FW * sc0) / 2, (BH - FH * sc0) / 2); c.scale(sc0, sc0); /* invité avec un autre écran : on ajuste */
  if (!FTC.crowd) { FTC.crowd = []; for (let i = 0; i < 520; i++) FTC.crowd.push([Math.random(), Math.random(), ['#ff4d4d', '#2f7bff', '#ffd84a', '#ffffff', '#3ddc84', '#ff8fc7'][i % 6], Math.random() * 6]); }
  const jump = FTC.goal > 0 ? 1 : 0.2;
  for (const [u, v, col, ph] of FTC.crowd) { const top = v < 0.5, x = X0 + u * VW, y = top ? 8 + (v * 2) * (FT.Y0 - 34) : FT.Y1 + 20 + (v - 0.5) * 2 * Math.max(0, FH - FT.Y1 - 22); c.fillStyle = col; c.beginPath(); c.arc(x, y - Math.abs(Math.sin(T * 6 + ph)) * 6 * jump, 6, 0, TAU); c.fill(); }
  /* pelouse */
  const PW = FT.X1 - FT.X0, PH = FT.Y1 - FT.Y0, gm = 40;
  c.fillStyle = sea && sea.snow ? '#e8f1f6' : '#3f9f45'; rr(c, FT.X0 - gm, FT.Y0 - 18, PW + gm * 2, PH + 36, 18); c.fill();
  for (let k = 0; k < 12; k++) { c.fillStyle = sea && sea.snow ? (k % 2 ? 'rgba(200,220,235,.5)' : 'rgba(255,255,255,.4)') : k % 2 ? '#47ad4d' : '#3a9540'; c.fillRect(FT.X0 + (k * PW) / 12, FT.Y0, PW / 12 + 1, PH); }
  c.strokeStyle = sea && sea.snow ? '#7fa8c8' : 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.strokeRect(FT.X0, FT.Y0, PW, PH); c.beginPath(); c.moveTo(FT.CX, FT.Y0); c.lineTo(FT.CX, FT.Y1); c.stroke();
  c.beginPath(); c.arc(FT.CX, FT.CY, 95, 0, TAU); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(FT.CX, FT.CY, 6, 0, TAU); c.fill();
  for (const s of [-1, 1]) { const gx = s < 0 ? FT.X0 : FT.X1; c.strokeRect(s < 0 ? gx : gx - 230, FT.CY - 220, 230, 440); c.strokeRect(s < 0 ? gx : gx - 90, FT.CY - 140, 90, 280); c.beginPath(); c.arc(gx - s * 160, FT.CY, 5, 0, TAU); c.fill(); c.beginPath(); c.arc(gx - s * 160, FT.CY, 90, s < 0 ? -0.9 : Math.PI - 0.9, s < 0 ? 0.9 : Math.PI + 0.9); c.stroke(); }
  /* buts */
  for (const s of [0, 1]) { const gx = s ? FT.X1 : FT.X0, d = s ? 1 : -1, y0 = FT.CY - FT.GH / 2; c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(s ? gx : gx - 42, y0, 42, FT.GH); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let k = 0; k <= 42; k += 8) { c.beginPath(); c.moveTo(gx + d * k, y0); c.lineTo(gx + d * k, y0 + FT.GH); c.stroke(); } for (let k = 0; k <= FT.GH; k += 10) { c.beginPath(); c.moveTo(gx, y0 + k); c.lineTo(gx + d * 42, y0 + k); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx + d * 42, y0); c.lineTo(gx + d * 42, y0 + FT.GH); c.lineTo(gx, y0 + FT.GH); c.stroke(); }
  if (!st.P) return;
  const B = st.B;
  /* joueurs */
  const order = st.P.map((p, i) => i).sort((a, b) => st.P[a].y - st.P[b].y);
  for (const i of order) { const p = st.P[i], k = FT_KIT[p.t], hs = st.ctl ? st.ctl[i] : undefined, run = Math.hypot(p.vx, p.vy) > 30 ? Math.sin(T * 16 + i) : 0;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(p.x + 4, p.y + 14, FT.PR, 8, 0, 0, TAU); c.fill();
    if (hs !== undefined) { c.strokeStyle = SEATS[hs].c; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y + 6, FT.PR + 10, 0, TAU); c.stroke(); c.fillStyle = SEATS[hs].c; c.beginPath(); const a = Math.atan2(p.fy, p.fx); c.moveTo(p.x + Math.cos(a) * (FT.PR + 22), p.y + 6 + Math.sin(a) * (FT.PR + 22)); c.lineTo(p.x + Math.cos(a + 0.35) * (FT.PR + 11), p.y + 6 + Math.sin(a + 0.35) * (FT.PR + 11)); c.lineTo(p.x + Math.cos(a - 0.35) * (FT.PR + 11), p.y + 6 + Math.sin(a - 0.35) * (FT.PR + 11)); c.fill(); }
    c.save(); c.translate(p.x, p.y); if (p.slide > 0) { c.rotate(Math.atan2(p.fy, p.fx) * 0.3); c.fillStyle = 'rgba(230,240,220,.5)'; for (let d = 1; d < 5; d++) { c.beginPath(); c.arc(-p.fx * d * 12, -p.fy * d * 12 + 10, 9 - d, 0, TAU); c.fill(); } } if (p.down > 0) { c.rotate(1.35 * (p.t ? -1 : 1)); c.scale(1, 0.8); } else if (p.stun > 0) c.rotate(Math.sin(T * 30) * 0.2);
    c.fillStyle = '#1a1a24'; c.fillRect(-9 + run * 3, 8, 7, 12); c.fillRect(2 - run * 3, 8, 7, 12); /* jambes */
    const gk = p.r === 0; c.fillStyle = gk ? (p.t ? '#3ddc84' : '#ffd84a') : k.c; c.beginPath(); c.ellipse(0, 0, FT.PR, FT.PR * 0.85, 0, 0, TAU); c.fill(); c.strokeStyle = gk ? '#1a1a24' : k.d; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff'; c.font = `900 16px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(gk ? '1' : String(p.r + 6 + p.t * 3), 0, 3);
    c.fillStyle = '#ffd8b0'; c.beginPath(); c.arc(p.fx * 4, -14, 10, 0, TAU); c.fill(); c.fillStyle = ['#3a2a1a', '#e8c060', '#1a1a1a', '#a0522d'][(i * 3) % 4]; c.beginPath(); c.arc(p.fx * 4, -17, 10, Math.PI, 0); c.fill();
    if (sea && sea.k === 'noel') { c.fillStyle = '#e8323c'; c.beginPath(); c.moveTo(-10 + p.fx * 4, -22); c.lineTo(10 + p.fx * 4, -22); c.lineTo(-p.fx * 14, -38); c.fill(); }
    c.restore();
    if (hs !== undefined && B.own === i && st.inpV && st.inpV[hs] && st.inpV[hs][3] > 0) { const ch = Math.min(1, st.inpV[hs][3]), full = ch >= 0.97, w = 64; c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, p.x - w / 2 - 3, p.y - 66, w + 6, 14, 7); c.fill(); c.fillStyle = full ? (Math.floor(T * 12) % 2 ? '#ff3b1a' : '#ffd84a') : ch > 0.66 ? '#ff9a3d' : ch > 0.33 ? '#ffd84a' : '#3ddc84'; rr(c, p.x - w / 2, p.y - 63, w * ch, 8, 4); c.fill(); if (full) emoji(c, '🔥', p.x + w / 2 + 16, p.y - 59, 22, 0); }
    if (p.down > 0) for (let k = 0; k < 3; k++) { const a = T * 6 + (k * TAU) / 3; emoji(c, '💫', p.x + Math.cos(a) * 22, p.y - 26 + Math.sin(a) * 7, 16, 0); }
    if (hs !== undefined) { const pl = st.players[hs]; c.font = `800 18px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(pl.emo, p.x, p.y - 38); c.fillStyle = '#fff'; c.fillText(pl.emo, p.x, p.y - 38); } }
  for (const q of FTC.pops || []) { q.t -= 1 / 60; c.globalAlpha = Math.max(0, Math.min(1, q.t * 2)); c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#1a1a24'; const y = q.y - 50 - (1 - q.t) * 40; c.strokeText(q.s, q.x, y); c.fillStyle = '#ffd84a'; c.fillText(q.s, q.x, y); c.globalAlpha = 1; } FTC.pops = (FTC.pops || []).filter((q) => q.t > 0);
  /* ballon */
  if (B.pow === 1 || B.pow === 2) { for (let k = 1; k < 7; k++) { c.globalAlpha = 0.5 - k * 0.07; c.fillStyle = k < 3 ? '#ffd84a' : '#ff6a2a'; c.beginPath(); c.arc(B.x - B.vx * k * 0.012, B.y - B.vy * k * 0.012, FT.BR + 4 - k, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  const bz = B.z * 40; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(B.x + 3, B.y + 6, FT.BR, 5, 0, 0, TAU); c.fill();
  if (sea && sea.k === 'halloween') emoji(c, '🎃', B.x, B.y - bz, 28, B.spin);
  else { c.save(); c.translate(B.x, B.y - bz); c.rotate(B.spin); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, FT.BR + bz * 0.08, 0, TAU); c.fill(); c.strokeStyle = '#1a1a24'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#1a1a24'; for (let k = 0; k < 5; k++) { const a = (k * TAU) / 5; c.beginPath(); c.arc(Math.cos(a) * 7, Math.sin(a) * 7, 2.6, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.restore(); }
  /* tableau d'affichage */
  const CX = FT.CX; c.fillStyle = 'rgba(10,15,30,.85)'; rr(c, CX - 240, 10, 480, 86, 22); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 50px ${FONT}`; c.fillStyle = FT_KIT[0].c; c.fillText(st.sc[0], CX - 150, 54); c.fillStyle = FT_KIT[1].c; c.fillText(st.sc[1], CX + 150, 54);
  const tm = Math.max(0, Math.ceil(st.clk)); c.fillStyle = st.gold ? '#ffd84a' : '#fff'; c.font = `900 36px ${FONT}`; c.fillText(st.gold ? 'BUT EN OR' : Math.floor(tm / 60) + ':' + String(tm % 60).padStart(2, '0'), CX, 44); c.font = `700 20px ${FONT}`; c.fillStyle = '#bbb'; c.fillText(st.solo ? 'Niveau ' + st.lv + ' / ' + FT.LV : 'Bleus  ·  Rouges', CX, 78);
  c.restore();
  if (sea && sea.garland) seaGarland(c, 0, BW, 8, T, sea.garland, 12);
  if (sea && sea.snow) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 60; i++) { const x = ((i * 173 + Math.sin(T * 0.6 + i) * 40) % BW + BW) % BW, y = (i * 131 + T * (30 + (i % 4) * 15)) % BH; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); } }
  /* commandes (celles de cet appareil) */
  const hs = E.mode === 'guest' || E.mode === 'host' ? [E.mySeat] : ftLocalHumans(st), pads = ftPads(hs.length, BW, BH);
  pads.forEach((pd, k) => { const s = hs[k], v = (st.inpV && st.inpV[s]) || [0, 0, 0, 0], col = SEATS[s] ? SEATS[s].c : '#fff', own = B.own >= 0 && st.ctl && st.ctl[B.own] === s;
    c.globalAlpha = 0.85; c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(pd.st[0], pd.st[1], 95, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(pd.st[0] + v[0] * 70, pd.st[1] + v[1] * 70, 42, 0, TAU); c.fill();
    for (const [r, lab, sub] of [['a', 'A', own ? 'passe' : 'changer'], ['b', 'B', own ? 'tir' : 'tacle']]) { const [x, y] = pd[r], on = r === 'a' ? v[2] : v[3] > 0; c.fillStyle = on ? col : 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x, y, 62, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
      if (r === 'b' && v[3] > 0 && own) { c.strokeStyle = '#ffd84a'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 72, -Math.PI / 2, -Math.PI / 2 + v[3] * TAU); c.stroke(); }
      c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText(lab, x, y - 6); c.font = `800 17px ${FONT}`; c.fillText(sub, x, y + 28); }
    c.globalAlpha = 1; });
  if (st.freeze > 0 && FTC.goal <= 0) { c.fillStyle = 'rgba(10,15,30,.6)'; rr(c, BW / 2 - 150, BH / 2 - 50, 300, 90, 30); c.fill(); c.fillStyle = '#fff'; c.font = `900 44px ${FONT}`; c.fillText('Coup d’envoi', BW / 2, BH / 2 - 5); }
  if (FTC.goal > 0) { const k = Math.min(1, (2.2 - FTC.goal) * 4); c.save(); c.translate(BW / 2, BH / 2); c.scale(k, k); c.font = `900 150px ${FONT}`; c.lineWidth = 14; c.strokeStyle = '#1a1a24'; c.strokeText('BUT !', 0, 0); c.fillStyle = FT_KIT[FTC.gt].c; c.fillText('BUT !', 0, 0); c.restore(); }
  if (FTC.gold > 0) { c.font = `900 70px ${FONT}`; c.fillStyle = '#ffd84a'; c.lineWidth = 10; c.strokeStyle = '#1a1a24'; c.strokeText('But en or !', BW / 2, BH / 2); c.fillText('But en or !', BW / 2, BH / 2); }
}
