'use strict';
/* ===== Adresse & tir : fléchettes, arc, stand de tir, couteaux, cornhole, golf, billard ===== */
const turnSeat = (st) => { const p = st.players[st.turn]; return p && !p.bot ? st.turn : -1; };
// glisser en cours du joueur dont c'est le tour (en coordonnées du plateau)
function myDrag(st) {
  const s = st.turn, d = E.drag && E.drag[s];
  if (!d || (E.mode !== 'local' && E.mySeat !== s)) return null;
  const [sx, sy] = toBoard(d.sx, d.sy), [x, y] = toBoard(d.x, d.y); return { sx, sy, x, y };
}
function scoreLine(c, st, y, f) {
  const n = st.players.length;
  st.players.forEach((p, i) => { const x = 500 - (n - 1) * 115 + i * 230, act = i === st.turn && st.phase === 'play'; c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x - 105, y - 30, 210, 60, 30); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x - 70, y, 34, 0); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(f(p), x - 44, y + 1); });
}

/* ---------- FLÉCHETTES ---------- */
const DT_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
function dartScore(x, y) { // cible au centre, rayon 380
  const dx = x - 500, dy = y - 500, r = Math.hypot(dx, dy) / 380;
  if (r < 0.04) return [50, 'Plein centre !']; if (r < 0.095) return [25, '25'];
  if (r > 1) return [0, 'À côté']; let a = Math.atan2(dx, -dy) / TAU * 20 + 0.5; a = ((Math.floor(a) % 20) + 20) % 20; const v = DT_ORDER[a];
  if (r > 0.94) return [v * 2, 'Double ' + v]; if (r > 0.55 && r < 0.62) return [v * 3, 'Triple ' + v]; return [v, String(v)];
}
function dartHit(x, y) { /* segment touché : n (1-20, 25 = centre), m (1, 2, 3) */
  const dx = x - 500, dy = y - 500, r = Math.hypot(dx, dy) / 380;
  if (r < 0.04) return { n: 25, m: 2, v: 50 }; if (r < 0.095) return { n: 25, m: 1, v: 25 }; if (r > 1) return { n: 0, m: 0, v: 0 };
  let a = Math.atan2(dx, -dy) / TAU * 20 + 0.5; a = ((Math.floor(a) % 20) + 20) % 20; const n = DT_ORDER[a], m = r > 0.94 ? 2 : r > 0.55 && r < 0.62 ? 3 : 1; return { n, m, v: n * m };
}
function dartPt(n, m) { /* point visé pour un segment */ if (n === 25) return [500, 500]; const i = DT_ORDER.indexOf(n), a = (i / 20) * TAU - Math.PI / 2, r = m === 2 ? 0.97 : m === 3 ? 0.585 : 0.78; return [500 + Math.cos(a) * r * 380, 500 + Math.sin(a) * r * 380]; }
const DT_MODES = [{ id: 'x501', n: '501', e: '🎯', d: 'Pars de 501, arrive pile à 0' }, { id: 'x301', n: '301', e: '🎯', d: 'Pars de 301, arrive pile à 0' }, { id: 'cricket', n: 'Cricket', e: '🏏', d: 'Ferme 15 à 20 et le centre, marque des points' }, { id: 'clock', n: 'Tour de l’horloge', e: '🕐', d: 'Touche 1, 2, 3… jusqu’à 20 puis le centre' }, { id: 'score', n: 'Meilleur score', e: '⭐', d: '3 tours, le plus gros total gagne' }];
const DT_CR = [20, 19, 18, 17, 16, 15, 25];
const DTY = 250; /* décalage de la cible dans l'écran (repère cible 1000×1000, centre 500,500) */
defGame({
  id: 'flechettes', noCorners: true, name: 'Fléchettes', icon: '🎯', cat: 'adresse', min: 1, max: 4, target: 1, fixedView: true, input: 'raw', layout: 'full', board: [1000, 1600], fit: 'center',
  grad: ['#e84a5f', '#2a363b'],
  tag: 'Vise le triple 20',
  how: 'Chacun son tour, 3 fléchettes. Une ligne verticale balaye la cible : touche l’écran pour la bloquer, puis une ligne horizontale : touche encore pour lancer au croisement. Anneau extérieur = double, anneau du milieu = triple, centre = 25 (vert) ou 50 (rouge). Une fléchette sur un fil peut rebondir ! Jeux : 501 et 301 (on part de 501 ou 301 et on retire ses points ; il faut arriver pile à 0, sinon « dépassé » et le tour est annulé ; option « sortie au double » : le dernier lancer doit être un double ou le centre rouge) ; Cricket (3 marques ferment un numéro de 15 à 20 ou le centre ; un numéro fermé rapporte des points tant que l’adversaire ne l’a pas fermé ; le premier qui ferme tout avec au moins autant de points gagne) ; Tour de l’horloge (touche 1, puis 2… jusqu’à 20 puis le centre ; double = +2, triple = +3) ; Meilleur score (3 tours).',
  round(st) { if (!st.mode) { st.ph = 'mode'; if (st.players.every((p) => p.bot)) { st.mode = 'x301'; st.ph = null; } } else st.ph = null; st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.dart = 0; st.end = 0; st.darts = []; st.t = 0; st.fb = null; const M = st.mode || 'score'; st.players.forEach((p) => { p.pts = 0; p.lastT = []; p.rem = M === 'x301' ? 301 : 501; p.ts = p.rem; p.mk = { 15: 0, 16: 0, 17: 0, 18: 0, 19: 0, 20: 0, 25: 0 }; p.clk = 1; }); st._bt = rnd(1, 2); st.aim = [500, 500]; st.stg = 'h'; st.gx = 500; st.gy = 500; st.gt = 0; st.fall = null; },
  gauge(st) { const k = 1.6 + st.end * 0.25; return 500 + Math.sin(st.gt * k) * 400; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.order || st.phase !== 'play') return;
    if (st.ph === 'mode') { for (const ev of raw || []) { if (ev.ty !== 'd') continue; const i = Math.floor((ev.y - 420) / 190); if (ev.y > 1395 && ev.y < 1515 && Math.abs(ev.x - 500) < 400) { st.dout = !st.dout; fx('tick'); continue; } if (i >= 0 && i < DT_MODES.length && Math.abs(ev.x - 500) < 400 && (ev.y - 420) % 190 < 165) { st.mode = DT_MODES[i].id; st.ph = null; this.round(st); fx('tick'); } } return; }
    st.t += dt; if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; } if (st.fall) { st.fall.t += dt; if (st.fall.t > 1) st.fall = null; }
    if (st.pause > 0) { st.pause -= dt; if (st.pause <= 0) this.nextTurn(st); return; }
    const p = st.players[st.turn];
    if (st.fly) { st.fly.t += dt; if (st.fly.t < st.fly.T) return; st.fly = null; this.land(st, p); return; }
    st.gt += dt; const g = this.gauge(st); if (st.stg === 'h') st.gx = g; else st.gy = g;
    let fire = (raw || []).some((ev) => ev.ty === 'd' && (E.mode === 'local' ? !p.bot : ev.seat === p.seat));
    if (p.bot) { const BT = this.botTarget(st, p), tgt = st.stg === 'h' ? BT[0] : BT[1]; st._bt -= dt; if (st._bt <= 0 && (Math.abs(g - tgt) < [0, 70, 35, 14][p.bot] || st._bt < -3)) fire = true; }
    if (!fire) return;
    if (st.stg === 'h') { st.stg = 'v'; st.gt = rnd(0, 3); fx('tick'); st._bt = rnd(0.3, 0.7); return; }
    st.stg = 'h'; st.gt = rnd(0, 3); const w = rnd(0, 10) + (p.bot ? rnd(0, [0, 40, 24, 14][p.bot]) : 0), wa = rnd(0, TAU); st.aim = [st.gx + Math.cos(wa) * w, st.gy + Math.sin(wa) * w];
    st.fly = { t: 0, T: 0.5, s: p.seat, x0: 500 + (st.aim[0] - 500) * 0.25 + rnd(-30, 30), y0: 1420 }; fx('swish');
  },
  land(st, p) {
    const [x, y] = st.aim, [v0, lab0] = dartScore(x, y), dx = x - 500, dy = y - 500, r = Math.hypot(dx, dy) / 380, a = ((Math.atan2(dx, -dy) / TAU) * 20 + 0.5 + 20) % 1;
    /* sur un fil métallique : la fléchette peut rebondir */
    const wire = r < 1.01 && r > 0.09 && (Math.min(a, 1 - a) < 0.035 || [0.55, 0.62, 0.94, 1].some((q) => Math.abs(r - q) < 0.008));
    if (wire && Math.random() < 0.35) { st.fall = { x, y, t: 0, s: p.seat, vx: rnd(-160, 160) }; st.fb = { lab: '💥 Rebond sur le fil !', t: 1.1 }; fx('clang' in SFX ? 'clang' : 'bad'); p.lastT.push('✕'); }
    else { st.darts.push({ x, y, s: p.seat, t0: st.t, a: -0.35 + (st.fly0 || 0) }); const H = dartHit(x, y); this.rule(st, p, H, lab0); fx(H.v >= 50 ? 'goal' : H.v ? 'knock' : 'bad'); }
    st.shake = 0.18; st.dart++; st._bt = rnd(0.6, 1.4);
    if (st.winS !== undefined) { const w = st.winS; st.winS = undefined; st.pause = 0; st.fly = null; win(st, [w], pname(st, w) + ' gagne la partie de ' + DT_MODES.find((m) => m.id === st.mode).n + ' !', 2.8); return; }
    if (st.dart >= 3) st.pause = 1.3;
  },
  dart(c, x, y, k, col, a, fore) { /* pointe en (x, y) ; fore = raccourci (vue de face quand elle est plantée) */
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(k, k * (fore || 1));
    c.fillStyle = '#c0c4c8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-3, 16); c.lineTo(3, 16); c.closePath(); c.fill();
    const gb = c.createLinearGradient(-6, 0, 6, 0); gb.addColorStop(0, '#2a2a2a'); gb.addColorStop(0.5, '#8a8f96'); gb.addColorStop(1, '#2a2a2a'); c.fillStyle = gb; rr(c, -6, 16, 12, 38, 5); c.fill(); c.fillStyle = '#bbb'; for (let i = 0; i < 4; i++) c.fillRect(-6, 20 + i * 8, 12, 2);
    c.fillStyle = '#ddd'; c.fillRect(-2, 54, 4, 34);
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 76); c.lineTo(-20, 104); c.lineTo(-4, 98); c.lineTo(0, 104); c.lineTo(4, 98); c.lineTo(20, 104); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; c.stroke();
    c.restore();
  },
  rule(st, p, H, lab) {
    const M = st.mode || 'score', tag = H.n ? (H.n === 25 ? (H.m === 2 ? 'Centre 50' : '25') : (H.m === 3 ? 'T' : H.m === 2 ? 'D' : '') + H.n) : '✕';
    if (M === 'score') { p.pts += H.v; p.lastT.push(H.v || '✕'); st.fb = { lab: lab + (H.v ? ' : +' + H.v : ''), t: 1 }; return; }
    if (M === 'x501' || M === 'x301') {
      const r = p.rem - H.v, dbl = H.m === 2;
      const over = r < 0, noD = st.dout && (r === 1 || (r === 0 && !dbl)); if (over || noD) { p.rem = p.ts; p.lastT.push('💥'); st.fb = { lab: over ? '💥 Dépassé ! Retour à ' + p.ts : '💥 Il faut finir sur un double ! Retour à ' + p.ts, t: 1.6 }; st.dart = 2; fx('bad'); return; }
      p.rem = r; p.lastT.push(tag); st.fb = { lab: tag + (H.v ? ' : −' + H.v : '') + ' → reste ' + r, t: 1 };
      if (r === 0) { st.fb = { lab: '🏁 ' + tag + ' : terminé !', t: 2 }; st.winS = p.seat; } return; }
    if (M === 'cricket') {
      p.lastT.push(tag); if (!DT_CR.includes(H.n)) { st.fb = { lab: tag + ' (hors jeu)', t: 1 }; return; }
      const others = st.players.filter((q) => q !== p); let add = H.m, pts = 0;
      while (add > 0) { if (p.mk[H.n] < 3) p.mk[H.n]++; else if (others.some((q) => q.mk[H.n] < 3)) pts += H.n; add--; }
      p.pts += pts; st.fb = { lab: tag + (p.mk[H.n] >= 3 && !pts ? ' · fermé !' : '') + (pts ? ' : +' + pts : ''), t: 1 };
      if (DT_CR.every((n) => p.mk[n] >= 3) && others.every((q) => p.pts >= q.pts)) st.winS = p.seat; return; }
    if (M === 'clock') {
      const tgt = p.clk === 21 ? 25 : p.clk; p.lastT.push(tag);
      if (H.n === tgt) { p.clk = Math.min(22, p.clk + (tgt === 25 ? 1 : H.m)); if (p.clk > 20 && tgt !== 25) p.clk = 21; st.fb = { lab: '✅ ' + tag + (p.clk >= 22 ? ' : fini !' : ' → vise ' + (p.clk === 21 ? 'le centre' : p.clk)), t: 1 }; if (p.clk >= 22) st.winS = p.seat; }
      else st.fb = { lab: tag + ' · il fallait le ' + (tgt === 25 ? 'centre' : tgt), t: 1 }; }
  },
  botTarget(st, p) {
    const M = st.mode || 'score';
    if (M === 'x501' || M === 'x301') { const r = p.rem; if (!st.dout) { if (r <= 20) return dartPt(r, 1); if (r === 25 || r === 50) return dartPt(25, r / 25); if (r <= 60 && r % 3 === 0) return dartPt(r / 3, 3); if (r <= 40 && r % 2 === 0) return dartPt(r / 2, 2); if (r <= 60) return dartPt(Math.min(20, r - 20), 1); return dartPt(20, 3); } if (r === 50) return dartPt(25, 2); if (r <= 40 && r % 2 === 0) return dartPt(r / 2, 2); if (r <= 40) return dartPt(1, 1); if (r <= 60) return dartPt(r - 40, 1); return dartPt(20, 3); }
    if (M === 'cricket') { const open = DT_CR.filter((n) => p.mk[n] < 3); const sc = DT_CR.filter((n) => p.mk[n] >= 3 && st.players.some((q) => q !== p && q.mk[n] < 3)); const n = open.length ? open[0] : sc.length ? sc[0] : 20; return dartPt(n, n === 25 ? 1 : 3); }
    if (M === 'clock') return dartPt(p.clk >= 21 ? 25 : p.clk, 1);
    return dartPt(20, 3);
  },
  nextTurn(st) {
    st.dart = 0; st.darts = []; st.ti++; const cur = st.players[st.turn]; if (cur) cur.ts = cur.rem;
    if (st.ti >= st.order.length) { st.ti = 0; st.end++; }
    const M = st.mode || 'score', cap = M === 'score' ? 3 : 20;
    if (st.end >= cap) { const val = (p) => (M === 'score' ? p.pts : M === 'cricket' ? p.pts + DT_CR.filter((n) => p.mk[n] >= 3).length * 1000 : M === 'clock' ? p.clk : -p.rem), best = Math.max(...st.players.map(val)), ws = st.players.filter((p) => val(p) === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' gagne aux points !' : 'Égalité !', 2.6); return; }
    st.turn = st.order[st.ti]; st.players[st.turn].lastT = []; st.players[st.turn].ts = st.players[st.turn].rem; st._bt = rnd(1, 1.8);
  },
  draw(c, st) {
    const T = performance.now() / 1000, sea = typeof seaTheme === 'function' ? seaTheme() : null;
    const bg = c.createRadialGradient(500, 760, 100, 500, 760, 1100); bg.addColorStop(0, '#2f3a44'); bg.addColorStop(1, '#10151b'); c.fillStyle = bg; fitFill(c, 1600);
    if (sea && sea.garland) seaGarland(c, fitX0(), fitX0() + fitW(), fitY0() + 12, T, sea.garland, 12);
    const sh = st.shake > 0 ? (st.shake -= 1 / 60, Math.sin(T * 80) * st.shake * 20) : 0;
    c.save(); c.translate(sh, DTY);
    /* cible avec son cadre en bois */
    c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(500, 500, 470, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(500, 500, 440, 0, TAU); c.fill();
    for (let i = 0; i < 20; i++) {
      const a0 = (i - 0.5) / 20 * TAU - Math.PI / 2, a1 = a0 + TAU / 20, dark = i % 2 === 0;
      for (const [r0, r1, col] of [[0.095, 0.55, dark ? '#1b1b1b' : '#efe3c4'], [0.55, 0.62, dark ? '#d4343f' : '#2e9e4f'], [0.62, 0.94, dark ? '#1b1b1b' : '#efe3c4'], [0.94, 1, dark ? '#d4343f' : '#2e9e4f']]) {
        c.fillStyle = col; c.beginPath(); c.arc(500, 500, r1 * 380, a0, a1); c.arc(500, 500, r0 * 380, a1, a0, true); c.closePath(); c.fill();
      }
      const am = (i / 20) * TAU - Math.PI / 2; c.font = `900 32px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(DT_ORDER[i], 500 + Math.cos(am) * 410, 500 + Math.sin(am) * 410);
    }
    c.fillStyle = '#2e9e4f'; c.beginPath(); c.arc(500, 500, 0.095 * 380, 0, TAU); c.fill(); c.fillStyle = '#d4343f'; c.beginPath(); c.arc(500, 500, 0.04 * 380, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(200,205,215,.55)'; c.lineWidth = 1.5; for (const q of [0.095, 0.55, 0.62, 0.94, 1]) { c.beginPath(); c.arc(500, 500, q * 380, 0, TAU); c.stroke(); } for (let i = 0; i < 20; i++) { const a = (i - 0.5) / 20 * TAU - Math.PI / 2; c.beginPath(); c.moveTo(500 + Math.cos(a) * 0.095 * 380, 500 + Math.sin(a) * 0.095 * 380); c.lineTo(500 + Math.cos(a) * 380, 500 + Math.sin(a) * 380); c.stroke(); } /* fils métalliques */
    const lg = c.createRadialGradient(380, 330, 40, 500, 500, 520); lg.addColorStop(0, 'rgba(255,255,240,.12)'); lg.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = lg; c.beginPath(); c.arc(500, 500, 440, 0, TAU); c.fill();
    if (!st.order) { c.restore(); return; }
    if (st.ph === 'mode') { c.restore(); c.fillStyle = 'rgba(8,12,24,.82)'; c.fillRect(-500, -500, 2000, 2600); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 60px ${FONT}`; c.fillText('🎯 Quel jeu ?', 500, 330);
      DT_MODES.forEach((m, i) => { const y = 420 + i * 190; c.fillStyle = ['#d4343f', '#e0702a', '#2e9e4f', '#3a7bd5', '#8a4fd6'][i]; rr(c, 100, y, 800, 165, 34); c.fill(); c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.fillText(m.e + ' ' + m.n, 500, y + 60); c.font = `700 27px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.88)'; c.fillText(m.d, 500, y + 118); });
      c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, 100, 1400, 800, 110, 30); c.fill(); c.fillStyle = '#fff'; c.font = `800 32px ${FONT}`; c.fillText('501 / 301 : sortie au double', 420, 1442); c.font = `700 22px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('(règle des pros : finir sur un double ou le centre)', 420, 1480);
      c.fillStyle = st.dout ? '#2e9e4f' : '#555c6a'; rr(c, 760, 1425, 110, 60, 30); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(st.dout ? 840 : 790, 1455, 24, 0, TAU); c.fill(); c.font = `900 20px ${FONT}`; c.fillStyle = st.dout ? '#2e9e4f' : '#555c6a'; c.fillText(st.dout ? 'OUI' : 'NON', st.dout ? 840 : 790, 1456);
      return; }
    /* fléchettes plantées (elles vibrent juste après l'impact) */
    for (const d of st.darts) { const age = st.t - (d.t0 || 0), wob = Math.sin(age * 42) * 0.22 * Math.exp(-age * 6); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(d.x + 16, d.y + 70, 10, 28, -0.4, 0, TAU); c.fill(); this.dart(c, d.x, d.y, 1.45, SEATS[d.s].c, d.a + wob, 0.72); }
    if (st.fall) { const f = st.fall, y = f.y + 40 * f.t + 900 * f.t * f.t, x = f.x + f.vx * f.t; c.globalAlpha = Math.max(0, 1 - f.t); this.dart(c, x, y, 1.45, SEATS[f.s].c, 1.2 + f.t * 6, 1); c.globalAlpha = 1; }
    /* vol : trajectoire en cloche, la fléchette pique du nez à l'arrivée */
    if (st.fly) { const f = st.fly, k = clamp(f.t / f.T, 0, 1), e = 1 - Math.pow(1 - k, 1.6), x = lerp(f.x0, st.aim[0], e), arc = Math.sin(k * Math.PI) * 220, y = lerp(f.y0, st.aim[1], e) - arc;
      const k2 = clamp(k + 0.02, 0, 1), e2 = 1 - Math.pow(1 - k2, 1.6), x2 = lerp(f.x0, st.aim[0], e2), y2 = lerp(f.y0, st.aim[1], e2) - Math.sin(k2 * Math.PI) * 220, ang = Math.atan2(y2 - y, x2 - x) + Math.PI / 2 + Math.PI;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 30 * (1 - e), y + arc * 0.9 + 40, 16 * (2 - e), 6, 0, 0, TAU); c.fill();
      this.dart(c, x, y, lerp(4, 1.45, e), SEATS[f.s].c, lerp(ang, -0.35, Math.pow(e, 3)), lerp(1, 0.72, e)); }
    /* visée */
    if (st.phase === 'play' && !(st.pause > 0) && !st.fly) {
      const col = SEATS[st.players[st.turn].seat].c, x = st.gx, y = st.gy;
      c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 90, 950, 820, 26, 13); c.fill(); rr(c, 958, 90, 26, 820, 13); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(x, 963, 22, 0, TAU); c.fill(); if (st.stg === 'v') { c.beginPath(); c.arc(971, y, 22, 0, TAU); c.fill(); }
      c.strokeStyle = col; c.lineWidth = 5; c.setLineDash(st.stg === 'h' ? [14, 10] : []); c.beginPath(); c.moveTo(x, 80); c.lineTo(x, 930); c.stroke(); c.setLineDash([]);
      if (st.stg === 'v') { c.setLineDash([14, 10]); c.beginPath(); c.moveTo(60, y); c.lineTo(940, y); c.stroke(); c.setLineDash([]); c.lineWidth = 6; c.beginPath(); c.arc(x, y, 22, 0, TAU); c.stroke(); }
    }
    c.restore();
    /* en-tête */
    const cur = st.players[st.turn]; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#fff'; c.font = `900 40px ${FONT}`; c.fillText((cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name, 500, 120);
    c.font = `700 28px ${FONT}`; c.fillStyle = '#c8d0dc'; const M = st.mode || 'score', MD = DT_MODES.find((m) => m.id === M), tgt = M === 'clock' ? ' · Vise ' + (cur.clk >= 21 ? 'le centre' : 'le ' + cur.clk) : M === 'x501' || M === 'x301' ? ' · Reste ' + cur.rem : '';
    c.fillText(MD.n + ' · Fléchette ' + Math.min(3, st.dart + 1) + '/3' + (M === 'score' ? ' · Tour ' + Math.min(3, st.end + 1) + '/3' : '') + tgt, 500, 168);
    if (st.phase === 'play' && !(st.pause > 0) && !st.fly) { c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, 150, 196, 700, 50, 25); c.fill(); c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.fillText(st.stg === 'h' ? '① Touche pour bloquer la ligne verticale' : '② Touche pour lancer !', 500, 222); }
    if (st.fb) { c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, 220, 690, 560, 100, 30); c.fill(); c.fillStyle = '#ffd84a'; let fs = 50; c.font = `900 ${fs}px ${FONT}`; while (fs > 26 && c.measureText(st.fb.lab).width > 530) { fs -= 2; c.font = `900 ${fs}px ${FONT}`; } c.fillText(st.fb.lab, 500, 742); }
    /* tableau des scores (jamais tronqué) */
    const n = st.players.length, cols = n <= 2 ? n : 2, rows = Math.ceil(n / cols), w = cols === 1 ? 560 : 440, h = 120, y0 = 1270;
    st.players.forEach((p, i) => { const cx = 500 + ((i % cols) - (cols - 1) / 2) * (w + 20), cy = y0 + Math.floor(i / cols) * (h + 16) + h / 2, act = i === st.turn && st.phase === 'play';
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(255,255,255,.1)'; rr(c, cx - w / 2, cy - h / 2, w, h, 26); c.fill(); if (act) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); }
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `800 30px ${FONT}`; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name.slice(0, M === 'cricket' ? 8 : 12), cx - w / 2 + 22, cy - 22);
      if (M === 'cricket') { const cw = (w - 40) / 7; DT_CR.forEach((n, k) => { const x = cx - w / 2 + 20 + (k + 0.5) * cw, mk = p.mk[n]; c.textAlign = 'center'; c.font = `800 20px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(n === 25 ? 'C' : String(n), x, cy + 12); c.font = `900 32px ${FONT}`; c.fillStyle = mk >= 3 ? '#5be37d' : '#fff'; c.fillText(['·', '/', '✕', 'Ⓧ'][Math.min(3, mk)], x, cy + 40); }); }
      else { c.font = `700 24px ${FONT}`; c.fillStyle = act ? '#fff' : '#c8d0dc'; c.fillText((p.lastT || []).map((v) => (v ? v : '✕')).join('  ·  ') || ' ', cx - w / 2 + 22, cy + 24); }
      if (M === 'cricket') { c.textAlign = 'right'; c.font = `900 36px ${FONT}`; c.fillStyle = '#fff'; c.fillText(p.pts + ' pts', cx + w / 2 - 22, cy - 22); return; }
      const big = M === 'x501' || M === 'x301' ? p.rem : M === 'clock' ? (p.clk >= 22 ? '🏁' : p.clk === 21 ? '◎' : p.clk) : p.pts;
      c.textAlign = 'right'; c.font = `900 54px ${FONT}`; c.fillStyle = '#fff'; c.fillText(String(big), cx + w / 2 - 22, cy + 2); });
    c.textAlign = 'center';

  },
});

/* ---------- TIR À L'ARC ---------- */
defGame({
  id: 'arc', vcenter: true, noCorners: true, name: 'Tir à l’arc', icon: '🏹', cat: 'adresse', min: 1, max: 4, target: 1, input: 'flick', fixedView: true, sling: true,
  grad: ['#7fb800', '#2c5f2d'],
  tag: 'Bande l’arc, gare au vent',
  how: 'Chacun son tour. Pose le doigt n’importe où, tire vers l’arrière (vers le bas) pour bander l’arc, vise, et lâche. Plus tu tires loin, plus la flèche va loin : la cible est à mi-distance ! Le vent 🌬️ dévie la flèche, compense-le. 3 flèches par tour, 2 tours.',
  round(st) { st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.n = 0; st.end = 0; st.arrows = []; st.fly = null; st.fb = null; st.wind = rnd(-1, 1); st.players.forEach((p) => (p.pts = 0)); st._bt = rnd(1.2, 2); },
  flickSeat(st) { return turnSeat(st); },
  shoot(st, ax, ay) { // ax, ay : vecteur de tir (vers le haut)
    const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 520, 0.15, 1.3), dx = ax / L, dy = ay / L;
    const range = pw * 900, tx = 500 + dx * range + st.wind * 160 * pw, ty = 900 + dy * range;
    st.fly = { t: 0, T: 0.6 + pw * 0.4, x0: 500, y0: 900, x1: tx, y1: ty }; fx('swish');
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.order || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.fly) {
      const f = st.fly; f.t += dt; if (f.t < f.T) return;
      const d = dist(f.x1, f.y1, 500, 330), v = d < 170 ? Math.max(1, 10 - Math.floor(d / 17)) : 0, p = st.players[st.turn];
      p.pts += v; st.arrows.push({ x: f.x1, y: f.y1, s: p.seat }); st.fb = { lab: v === 10 ? 'Dans le mille ! +10' : v ? '+' + v : 'Raté', t: 1.1 }; fx(v >= 9 ? 'goal' : v ? 'hit' : 'bad');
      st.fly = null; st.n++; st._bt = rnd(1, 1.8);
      if (st.n >= 3) { st.n = 0; st.arrows = []; st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; } if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; } st.turn = st.order[st.ti]; }
      st.wind = clamp(st.wind + rnd(-0.5, 0.5), -1, 1); return;
    }
    const p = st.players[st.turn];
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const er = [0, 0.16, 0.08, 0.035][p.bot], need = (570 / 900) * 520; const ax = -st.wind * 160 / 900 * 520 + rnd(-1, 1) * er * 520, ay = -need * (1 + rnd(-1, 1) * er); this.shoot(st, ax, ay); return; }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.shoot(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#9ad1ff'); g.addColorStop(0.25, '#d8f0ff'); g.addColorStop(0.26, '#7cc35a'); g.addColorStop(1, '#3c8a3a'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    // cible (vue de dessus, au loin)
    for (let i = 10; i >= 1; i--) { c.fillStyle = ['#fff', '#fff', '#222', '#222', '#3aa0ff', '#3aa0ff', '#e8413c', '#e8413c', '#ffd84a', '#ffd84a'][10 - i]; c.beginPath(); c.arc(500, 330, i * 17, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let i = 1; i <= 10; i++) { c.beginPath(); c.arc(500, 330, i * 17, 0, TAU); c.stroke(); }
    if (!st.order) return;
    for (const a of st.arrows) { c.fillStyle = SEATS[a.s].c; c.beginPath(); c.arc(a.x, a.y, 9, 0, TAU); c.fill(); c.strokeStyle = '#4a2f1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x, a.y + 26); c.stroke(); }
    // vent
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 380, 20, 240, 60, 30); c.fill(); emoji(c, '🌬️', 420, 50, 34, 0);
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(530, 50); c.lineTo(530 + st.wind * 70, 50); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); const wx = 530 + st.wind * 70, sg = Math.sign(st.wind) || 1; c.moveTo(wx + sg * 14, 50); c.lineTo(wx - sg * 4, 38); c.lineTo(wx - sg * 4, 62); c.fill();
    // arc et visée
    const d = myDrag(st); let aimX = 0, aimY = -1, pull = 0;
    if (d) { aimX = d.sx - d.x; aimY = d.sy - d.y; pull = Math.min(1.3, Math.hypot(aimX, aimY) / 520); const L = Math.hypot(aimX, aimY) || 1; c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([12, 12]); c.lineWidth = 5; c.beginPath(); c.moveTo(500, 900); c.lineTo(500 + aimX / L * pull * 900, 900 + aimY / L * pull * 900); c.stroke(); c.setLineDash([]); }
    const ang = Math.atan2(aimY, aimX) + Math.PI / 2;
    c.save(); c.translate(500, 930 + Math.min(60, (E.OY || 0) * 0.4)); c.rotate(ang); c.scale(2.4, 2.4); c.strokeStyle = '#7a4a24'; c.lineWidth = 12; c.beginPath(); c.arc(0, 40, 90, -Math.PI * 0.85, -Math.PI * 0.15); c.stroke();
    c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(-Math.PI * 0.85) * 90, 40 + Math.sin(-Math.PI * 0.85) * 90); c.lineTo(0, -10 + pull * 60); c.lineTo(Math.cos(-Math.PI * 0.15) * 90, 40 + Math.sin(-Math.PI * 0.15) * 90); c.stroke();
    if (!st.fly) { c.strokeStyle = '#4a2f1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -10 + pull * 60); c.lineTo(0, -110 + pull * 60); c.stroke(); c.fillStyle = '#c0c0c0'; c.beginPath(); c.moveTo(0, -124 + pull * 60); c.lineTo(-6, -108 + pull * 60); c.lineTo(6, -108 + pull * 60); c.fill(); c.fillStyle = '#e8413c'; c.fillRect(-5, -16 + pull * 60, 10, 12); }
    c.restore();
    if (st.fly) { const f = st.fly, k = clamp(f.t / f.T, 0, 1), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * 120; c.strokeStyle = '#4a2f1c'; c.lineWidth = 12 - k * 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (f.x1 - f.x0) * 0.08, y + 110 - k * 70); c.stroke(); }
    scoreLine(c, st, 1000 + Math.min(90, Math.max(0, (E.OY || 0) - 20)), (p) => p.pts);
    const cur = st.players[st.turn];
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' · flèche ' + Math.min(3, st.n + 1) + '/3 · tour ' + (st.end + 1) + '/2', -390, 26, '#203040', { single: true, noStroke: true });
    if (st.fb) say(c, st.fb.lab, -60, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- STAND DE TIR (cibles mouvantes) ---------- */
const ST_T = [['🦆', 1], ['🦆', 1], ['🦆', 1], ['🐰', 2], ['⭐', 3], ['💣', -3]];
defGame({
  id: 'standtir', noCorners: true, name: 'Stand de tir', icon: '🔫', cat: 'adresse', min: 1, max: 4, target: 2, input: 'raw', fixedView: true,
  grad: ['#ff9966', '#c0392b'],
  tag: 'Tape sur les cibles, vite !',
  how: 'Les cibles défilent sur les rangées du stand. TAPE directement dessus : un tap = un tir. Canard = 1, lapin = 2, étoile = 3, mais la bombe 💣 fait perdre 3 points ! Un tir dans le vide ne coûte rien, mais il faut 0,15 s entre deux tirs. À plusieurs sur le même écran, chaque tir compte pour le joueur dont le coin est le plus proche. 40 secondes : le meilleur score gagne.',
  init(st) { st.H = stretchH(40, 2); },
  rows(st) { const H = st.H || 1000; return clamp(Math.floor((H - 480) / 200), 3, 7); },
  rowY(st, r) { const H = st.H || 1000, n = this.rows(st), top = 360, gap = (H - top - 160) / n; return top + gap * (r + 0.5); },
  round(st) { st.t = 40; st.tg = []; st.spawn = 0; st.fx = []; st.holes = []; st.players.forEach((p) => { p.pts = 0; p.rl = 0; p._bt = rnd(0.5, 1); }); },
  shooter(st, ev) { // local : le joueur humain dont le coin est le plus proche
    if (ev.seat >= 0) return ev.seat; let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const [cx, cy] = anchorH(st, p.seat, 0), d = dist(ev.x, ev.y, cx, cy); if (d < bd) { bd = d; best = p.seat; } } return best;
  },
  shoot(st, s, x, y) {
    const p = st.players[s]; if (!p || p.rl > 0) return; p.rl = 0.15; st.holes.push({ x, y, t: 1.2 });
    const t = st.tg.find((q) => !q.dead && dist(q.x, q.y, x, y) < 70);
    if (t) { t.dead = 1; p.pts += t.v; st.fx.push({ x: t.x, y: t.y, txt: (t.v > 0 ? '+' : '') + t.v, col: t.v > 0 ? SEATS[s].c : '#ff5a5a', t: 0.8, pop: 1 }); fx(t.v > 0 ? 'hit' : 'boom'); }
    else fx('tick');
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.t === undefined || st.phase !== 'play') return;
    st.t -= dt; st.spawn -= dt; const n = this.rows(st);
    if (st.spawn <= 0) { const row = ri(0, n - 1), dir = row % 2 ? -1 : 1, [e, v] = pick(ST_T); st.tg.push({ x: dir > 0 ? -80 : 1080, y: this.rowY(st, row), vx: dir * rnd(170, 300) * (1 + st.round * 0.15) * (1 + (40 - st.t) * 0.01), e, v }); st.spawn = rnd(0.22, 0.5) * 3 / n; }
    for (const t of st.tg) t.x += t.vx * dt; st.tg = st.tg.filter((t) => t.x > -120 && t.x < 1120 && !t.dead);
    st.fx = st.fx.filter((f) => (f.t -= dt) > 0); st.holes = st.holes.filter((h) => (h.t -= dt) > 0);
    for (const p of st.players) {
      p.rl = Math.max(0, p.rl - dt);
      if (p.bot) { p._bt -= dt; if (p._bt <= 0) { p._bt = rnd(...[[0, 0], [0.55, 1.1], [0.38, 0.75], [0.25, 0.5]][p.bot]); const ok = st.tg.filter((q) => !q.dead && q.x > 60 && q.x < 940 && (q.v > 0 || Math.random() < [0, 0.25, 0.08, 0][p.bot])); if (ok.length) { const q = pick(ok), e = [0, 45, 25, 10][p.bot]; this.shoot(st, p.seat, q.x + q.vx * 0.05 + rnd(-e, e), q.y + rnd(-e, e)); } } }
    }
    for (const ev of raw) if (ev.ty === 'd') { const s = this.shooter(st, ev); if (s >= 0) this.shoot(st, s, ev.x, ev.y); }
    if (st.t <= 0) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.4); }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#5a2a1a'; c.fillRect(0, 0, 1000, Math.max(1000, H));
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#e74c3c' : '#fff'; c.beginPath(); c.moveTo(i * 100, 170); c.quadraticCurveTo(i * 100 + 50, 250, i * 100 + 100, 170); c.lineTo(i * 100 + 100, 150); c.lineTo(i * 100, 150); c.fill(); }
    if (st.t === undefined) return;
    const n = this.rows(st);
    for (let r = 0; r < n; r++) { const y = this.rowY(st, r); c.fillStyle = r % 2 ? '#2e86de' : '#48b0f7'; c.fillRect(0, y + 50, 1000, 30); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, y + 80, 1000, 8); }
    for (const t of st.tg) { c.fillStyle = '#8a5a2b'; c.fillRect(t.x - 7, t.y + 30, 14, 30); emoji(c, t.e, t.x, t.y, 110, 0); }
    for (const h of st.holes) { c.globalAlpha = Math.min(1, h.t * 2); c.fillStyle = '#111'; c.beginPath(); c.arc(h.x, h.y, 9, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
    for (const f of st.fx) { c.globalAlpha = Math.min(1, f.t * 3); if (f.pop) { c.strokeStyle = f.col; c.lineWidth = 6; c.beginPath(); c.arc(f.x, f.y, 40 + (0.8 - f.t) * 120, 0, TAU); c.stroke(); } c.font = `900 56px ${FONT}`; c.fillStyle = f.col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.txt, f.x, f.y - (0.8 - f.t) * 90); c.globalAlpha = 1; }
    const np = st.players.length; st.players.forEach((p, i) => { const w = 940 / np, x = 30 + i * w; c.fillStyle = SEATS[p.seat].c; rr(c, x + 4, 262, w - 8, 76, 24); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 44, 300, 40, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.pts, x + 80, 302); });
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 410, H - 110, 180, 70, 35); c.fill(); c.fillStyle = '#fff'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.fillText('⏱ ' + Math.max(0, Math.ceil(st.t)), 500, H - 74);
  },
});

/* ---------- LANCER DE COUTEAUX ---------- */
const KN_R = 200;
defGame({
  id: 'couteaux', vcenter: true, name: 'Lancer de couteaux', icon: '🔪', cat: 'adresse', min: 1, max: 4, target: 2,
  grad: ['#c79a63', '#5d3a1a'],
  tag: 'Plante-les dans la bûche qui tourne',
  how: 'La bûche tourne au centre. Tape sur ton bouton (ou n’importe où de ton côté de l’écran) pour lancer un couteau : tu peux en lancer très vite, à la chaîne ! Il se plante du côté de ton coin. S’il heurte un couteau déjà planté, il rebondit et s’envole (−1 point, et ta main est bloquée une demi-seconde). Couteau planté = 1 point, pomme 🍎 = 3 points. La bûche change de vitesse et de sens. 30 secondes.',
  round(st) { st.t = 30; st.a = 0; st.w = 1.4; st.wt = 2; st.kn = []; st.ap = [0, 1, 2].map((i) => ({ a: i * 2.1 + rnd(0, 1), on: 1 })); st.fly = []; st.fb = []; st.bnc = []; st.players.forEach((p) => { p.pts = 0; p.stun = 0; p.cd = 0; p._bt = rnd(0.3, 1); }); },
  dirOf(seat) { const [x, y] = BC[seat]; return Math.atan2(y - 500, x - 500); },
  update(st, dt, pr) {
    if (st.t === undefined || st.phase !== 'play') return;
    st.t -= dt; st.wt -= dt; if (st.wt <= 0) { st.w = rnd(0.8, 2.4) * (Math.random() < 0.4 ? -1 : 1) * (1 + st.round * 0.2); st.wt = rnd(1.2, 3); }
    st.a += st.w * dt; st.fb = st.fb.filter((f) => (f.t -= dt) > 0);
    for (const p of st.players) {
      p.stun = Math.max(0, p.stun - dt); p.cd = Math.max(0, p.cd - dt);
      if (p.bot) { p._bt -= dt; if (p._bt <= 0) { const la = this.dirOf(p.seat) - st.a, risky = st.kn.some((k) => Math.abs(angDiff(k.a, la - st.w * 0.25)) < 0.24); if (!risky || Math.random() < [0, 0.5, 0.2, 0.05][p.bot]) pr.push(p.seat); p._bt = rnd(...[[0, 0], [0.5, 0.9], [0.3, 0.6], [0.18, 0.4]][p.bot]); } }
    }
    for (const s of pr) { const p = st.players[s]; if (!p || p.stun > 0 || p.cd > 0) continue; p.cd = 0.09; st.fly.push({ s, k: 0 }); fx('swish'); }
    for (const f of st.fly) {
      f.k += dt / 0.14; if (f.k < 1) continue; f.done = 1;
      const p = st.players[f.s], la = this.dirOf(f.s) - st.a; // angle sur la bûche
      if (st.kn.some((k) => Math.abs(angDiff(k.a, la)) < 0.13)) { p.pts -= 1; p.stun = 0.5; st.fb.push({ s: f.s, txt: 'Clang ! −1', col: '#ff6b6b', t: 0.8 }); fx('clang'); const a = this.dirOf(f.s), r = KN_R + 90; st.bnc.push({ x: 500 + Math.cos(a) * r, y: 500 + Math.sin(a) * r, vx: Math.cos(a) * 700 + rnd(-300, 300), vy: Math.sin(a) * 700 - 400, a: a + Math.PI, va: rnd(-18, 18), t: 1, s: f.s }); continue; }
      st.kn.push({ a: la, s: f.s }); let v = 1;
      for (const ap of st.ap) if (ap.on && Math.abs(angDiff(ap.a, la)) < 0.25) { ap.on = 0; v += 2; fx('pop'); }
      p.pts += v; st.fb.push({ s: f.s, txt: '+' + v, col: '#ffd84a', t: 0.7 }); fx('knock');
      if (st.kn.length > 16) { st.kn = []; st.ap.forEach((ap, i) => { ap.on = 1; ap.a = i * 2.1 + rnd(0, 1); }); st.fb.push({ s: -1, txt: 'Nouvelle bûche !', col: '#fff', t: 1.2 }); fx('boom'); }
    }
    st.fly = st.fly.filter((f) => !f.done);
    for (const b of st.bnc) { b.t -= dt; b.vy += 1800 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; } st.bnc = st.bnc.filter((b) => b.t > 0);
    if (st.t <= 0) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.4); }
  },
  knife(c, x, y, a, col, len) { const w = len / 12; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#d9dee5'; c.beginPath(); c.moveTo(0, -w * 0.9); c.lineTo(len * 0.55, -w * 0.7); c.lineTo(len * 0.55 + w * 2.4, 0); c.lineTo(len * 0.55, w * 0.7); c.lineTo(0, w * 0.9); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(w, -w * 0.5, len * 0.45, w * 0.3); c.fillStyle = '#555'; rr(c, -w * 0.6, -w * 1.5, w * 1.2, w * 3, 3); c.fill(); c.fillStyle = col; rr(c, -len * 0.45, -w * 1.1, len * 0.42, w * 2.2, w * 0.8); c.fill(); c.restore(); },
  draw(c, st) {
    bgGrad(c, '#3b2a1a', '#1a120a');
    if (st.t === undefined) return;
    c.save(); c.translate(500, 500); c.rotate(st.a);
    for (const k of st.kn) this.knife(c, Math.cos(k.a) * (KN_R + 85), Math.sin(k.a) * (KN_R + 85), k.a + Math.PI, SEATS[k.s].c, 170);
    c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(0, 0, KN_R, 0, TAU); c.fill(); c.strokeStyle = '#6b4220'; c.lineWidth = 4; for (let r = 30; r < KN_R; r += 30) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
    for (const ap of st.ap) if (ap.on) emoji(c, '🍎', Math.cos(ap.a) * (KN_R + 30), Math.sin(ap.a) * (KN_R + 30), 66, ap.a + Math.PI / 2);
    c.restore();
    for (const p of st.players) {
      const a = this.dirOf(p.seat), col = SEATS[p.seat].c;
      for (const fl of st.fly.filter((f) => f.s === p.seat)) { const dd = lerp(470, KN_R + 85, fl.k); this.knife(c, 500 + Math.cos(a) * dd, 500 + Math.sin(a) * dd, a + Math.PI, col, 170); }
      c.globalAlpha = p.stun > 0 ? 0.35 : 1; this.knife(c, 500 + Math.cos(a) * 520, 500 + Math.sin(a) * 520, a + Math.PI, col, 170); c.globalAlpha = 1;
      seatText(c, p, 0.24, (p.bot ? '🤖 ' : p.emo + ' ') + p.pts + ' pts', 44, '#fff');
      const f = st.fb.find((q) => q.s === p.seat); if (f) seatText(c, p, 0.33, f.txt, 44, f.col);
    }
    for (const b of st.bnc) { c.globalAlpha = clamp(b.t * 2, 0, 1); this.knife(c, b.x, b.y, b.a, SEATS[b.s].c, 170); c.globalAlpha = 1; }
    const g = st.fb.find((q) => q.s < 0); if (g) say(c, g.txt, 0, 50, '#fff', { box: 'rgba(0,0,0,.5)' });
    say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)), -440, 38, '#fff', { box: 'rgba(0,0,0,.35)' });
  },
});

/* ---------- CORNHOLE ---------- */
const CH_FA = { board: 0.05, grass: 0.28 }, CH_BAGS = 4, CH_WIN = 21, CH_MAXM = 5;
defGame({
  id: 'cornhole', noCorners: true, name: 'Cornhole', icon: '🎒', cat: 'adresse', min: 1, max: 4, target: 1, input: 'flick', fixedView: true,
  grad: ['#f39c12', '#7e5109'],
  tag: 'Le sac dans le trou !',
  how: 'Chacun lance un sac à tour de rôle (4 sacs chacun par manche) d’un geste du doigt vers la planche : la direction du geste vise, la vitesse règle la distance. Les sacs restent en place : ils glissent sur la planche, se poussent, se gênent… et un sac peut en pousser un autre dans le trou ! On compte à la fin de la manche : sac dans le trou = 3 points, sac sur la planche = 1. Le premier à 21 points gagne (ou le meilleur après 5 manches).',
  init(st) { st.H = stretchH(40, 2); st.tot = {}; st.m = 0; },
  B(st) { const H = st.H || 1000, h = Math.min(820, H * 0.46), w = Math.min(560, h * 0.62), y = 130 + h / 2; return { x: 500, y, w, h, hx: 500, hy: y - h * 0.27, hr: w * 0.16, ox: 500, oy: H - 240, bs: Math.min(118, w * 0.25) }; },
  round(st) { st.order = plOrder(st); st.tot = {}; st.players.forEach((p) => { p.pts = 0; st.tot[p.seat] = 0; }); st.m = 0; this.manche(st); },
  manche(st) {
    const n = st.order.length; st.first = st.m % n; st.k = 0; st.turn = st.order[st.first]; st.bags = []; st.fly = null; st.fb = null; st.sum = null; st.wait = 0; st._bt = rnd(1, 1.6);
    const e = mtWorld(0); st._w = e; st._b = [];
  },
  flickSeat(st) { return turnSeat(st); },
  reach(st) { const G = this.B(st); return (G.oy - G.hy - 120) / 0.62; },
  onBoard(st, x, y) { const G = this.B(st); return Math.abs(x - G.x) < G.w / 2 && Math.abs(y - G.y) < G.h / 2; },
  throwBag(st, dx, dy, pw) { const G = this.B(st), L = Math.hypot(dx, dy) || 1, d = 120 + clamp(pw, 0, 1.15) * this.reach(st), T = 0.8; st.fly = { t: 0, T, x: G.ox, y: G.oy, vx: dx / L * d / T, vy: dy / L * d / T, s: st.turn, a: rnd(-0.3, 0.3) }; fx('swish'); },
  land(st) {
    const f = st.fly, G = this.B(st), sp = Math.hypot(f.vx, f.vy) || 1, ux = f.vx / sp, uy = f.vy / sp;
    let x = f.x + f.vx * f.T, y = f.y + f.vy * f.T;
    // atterrit sur d'autres sacs ? il s'empile dessus (et les bouscule un peu)
    const under = st._b.filter((o) => !o.inn && dist(x, y, o.body.position.x, o.body.position.y) < G.bs * 0.8);
    const lv = under.length ? Math.min(2, Math.max(...under.map((o) => o.lv)) + 1) : 0;
    if (!under.length) for (let k = 0; k < 10; k++) { const hit = st._b.find((o) => !o.inn && o.lv === 0 && dist(x, y, o.body.position.x, o.body.position.y) < G.bs * 0.92); if (!hit) break; x -= ux * 4; y -= uy * 4; } // simple frôlement : la physique fait le choc
    const on = this.onBoard(st, x, y), body = MT.Bodies.rectangle(x, y, G.bs, G.bs * 0.86, { chamfer: { radius: G.bs * 0.2 }, frictionAir: on ? CH_FA.board : CH_FA.grass, friction: 0.25, restitution: 0.15, density: 0.002, angle: f.a, collisionFilter: this.cf(lv) });
    const v = sp * (lv ? 0.1 : on ? 0.24 : 0.1) / 60; MT.Body.setVelocity(body, { x: ux * v, y: uy * v }); MT.Body.setAngularVelocity(body, rnd(-0.03, 0.03));
    for (const o of under) MT.Body.setVelocity(o.body, { x: o.body.velocity.x + ux * sp * 0.12 / 60, y: o.body.velocity.y + uy * sp * 0.12 / 60 });
    MT.Composite.add(st._w.world, body); st._b.push({ body, s: f.s, inn: 0, fall: 0, lv }); fx(on || lv ? 'knock' : 'tap'); st.fly = null; st.wait = 0.5;
  },
  cf(lv) { const c = 2 << lv; return { group: 0, category: c, mask: c }; }, // un sac ne heurte que les sacs du même étage
  sync(st) { st.bags = st._b.map((b) => ({ x: Math.round(b.body.position.x), y: Math.round(b.body.position.y), a: Math.round(b.body.angle * 100) / 100, s: b.s, inn: b.inn, f: Math.round(b.fall * 100) / 100, lv: b.lv || 0 })); },
  count(st) { const r = {}; for (const p of st.players) r[p.seat] = { h: 0, b: 0 }; for (const b of st.bags) { if (b.inn) r[b.s].h++; else if (this.onBoard(st, b.x, b.y)) r[b.s].b++; } return r; },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.order || st.phase !== 'play' || !st._w) return;
    const G = this.B(st);
    for (const b of st._b) {
      if (b.inn) { b.fall = Math.min(1, b.fall + dt * 3); continue; }
      const p = b.body.position;
      if (b.lv > 0) { // sac empilé : il suit les sacs qui le portent, et retombe d'un étage s'il n'est plus porté
        const sup = st._b.filter((o) => !o.inn && o.lv === b.lv - 1 && dist(p.x, p.y, o.body.position.x, o.body.position.y) < G.bs * 0.78);
        if (!sup.length) { b.lv--; b.body.collisionFilter = this.cf(b.lv); fx('tap'); }
        else { const vx = sup.reduce((a, o) => a + o.body.velocity.x, 0) / sup.length, vy = sup.reduce((a, o) => a + o.body.velocity.y, 0) / sup.length; MT.Body.setVelocity(b.body, { x: b.body.velocity.x * 0.85 + vx * 0.15, y: b.body.velocity.y * 0.85 + vy * 0.15 }); b.body.frictionAir = 0.12; continue; }
      }
      b.body.frictionAir = this.onBoard(st, p.x, p.y) ? CH_FA.board : CH_FA.grass;
      const dh = dist(p.x, p.y, G.hx, G.hy);
      if (dh < G.hr * 0.72) { b.inn = 1; MT.Composite.remove(st._w.world, b.body); fx('goal'); } // tombe dans le trou
      else if (dh < G.hr && b.body.speed > 0.15) MT.Body.applyForce(b.body, p, { x: (G.hx - p.x) / dh * 0.00004 * b.body.mass, y: (G.hy - p.y) / dh * 0.00004 * b.body.mass }); // bord du trou : le sac bascule s'il bouge encore
    }
    mtStep(st._w, dt); this.sync(st);
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.sum) { st.sum.t -= dt; if (st.sum.t > 0) return; st.sum = null; st.m++; const best = Math.max(...st.players.map((q) => q.pts)); if (best >= CH_WIN || st.m >= CH_MAXM) { const ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); if (ws.length === 1 || st.m >= CH_MAXM + 2) { win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; } } this.manche(st); return; }
    if (st.fly) { st.fly.t += dt; if (st.fly.t >= st.fly.T) this.land(st); return; }
    const moving = st._b.some((b) => !b.inn && b.body.speed > 0.05) || st._b.some((b) => b.inn && b.fall < 1);
    if (moving) return;
    if (st.wait > 0) {
      st.wait -= dt; if (st.wait > 0) return;
      st.k++; const n = st.order.length;
      if (st.k >= CH_BAGS * n) { // fin de manche : on compte
        const r = this.count(st), lines = [];
        for (const p of st.players) { const v = r[p.seat].h * 3 + r[p.seat].b; p.pts += v; lines.push([p.seat, v, r[p.seat].h, r[p.seat].b]); }
        st.sum = { t: 3.2, lines }; fx('win'); return;
      }
      st.turn = st.order[(st.first + st.k) % n]; st._bt = rnd(0.8, 1.4); return;
    }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const er = [0, 0.5, 0.3, 0.15][p.bot], tx = G.hx + rnd(-1, 1) * er * 240, ty = G.hy + 55 + rnd(-1, 1) * er * 280, dx = tx - G.ox, dy = ty - G.oy, L = Math.hypot(dx, dy);
      this.throwBag(st, dx, dy, (L - 120) / this.reach(st)); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || f.vy > -60) continue; const raw = (Math.hypot(f.vx, f.vy) - 180) / 1320, a = Math.atan2(f.vx, -f.vy) * 0.6; this.throwBag(st, Math.sin(a), -Math.cos(a), 0.62 + (raw - 0.62) * 0.55); return; }
  },
  bag(c, x, y, a, s, k, bs, alpha) {
    k = k || 1; const w = bs * k, h = bs * 0.86 * k; c.save(); c.translate(x, y); c.rotate(a || 0); c.globalAlpha = alpha === undefined ? 1 : alpha;
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, -w / 2 + 5, -h / 2 + 7, w, h, w * 0.22); c.fill();
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, SEATS[s].c); g.addColorStop(1, SEATS[s].d); c.fillStyle = g; rr(c, -w / 2, -h / 2, w, h, w * 0.22); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.setLineDash([6, 6]); rr(c, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, w * 0.15); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-w * 0.15, -h * 0.18, w * 0.25, h * 0.14, -0.4, 0, TAU); c.fill();
    c.restore();
  },
  draw(c, st) {
    const H = st.H || 1000, G = this.B(st), bs = G.bs;
    c.fillStyle = '#5fa04e'; c.fillRect(0, 0, 1000, Math.max(1000, H)); c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < H; i += 100) c.fillRect(0, i, 1000, 50);
    // planche : ombre, pieds, lattes, bordure, bande, trou
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, G.x - G.w / 2 + 18, G.y - G.h / 2 + 26, G.w, G.h, 14); c.fill();
    const L = G.x - G.w / 2, T = G.y - G.h / 2;
    const wg = c.createLinearGradient(L, 0, L + G.w, 0); wg.addColorStop(0, '#e2b06b'); wg.addColorStop(0.5, '#efc382'); wg.addColorStop(1, '#d9a35b'); c.fillStyle = wg; rr(c, L, T, G.w, G.h, 14); c.fill();
    c.strokeStyle = 'rgba(120,70,20,.25)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(L + (G.w * i) / 5, T + 8); c.lineTo(L + (G.w * i) / 5, T + G.h - 8); c.stroke(); }
    c.strokeStyle = 'rgba(120,70,20,.12)'; c.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const x = L + 12 + ((i * 137) % (G.w - 24)), y = T + 20 + ((i * 251) % (G.h - 60)); c.beginPath(); c.ellipse(x, y, 4, 16, 0, 0, TAU); c.stroke(); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 12; rr(c, L, T, G.w, G.h, 14); c.stroke();
    c.fillStyle = '#1e3a8a'; c.fillRect(L + 6, G.y + G.h * 0.06, G.w - 12, G.h * 0.12); c.fillStyle = '#f2f2f2'; c.fillRect(L + 6, G.y + G.h * 0.06 + G.h * 0.045, G.w - 12, G.h * 0.03);
    const hg = c.createRadialGradient(G.hx, G.hy - G.hr * 0.3, G.hr * 0.2, G.hx, G.hy, G.hr); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#2a1a0a'); c.fillStyle = hg; c.beginPath(); c.arc(G.hx, G.hy, G.hr, 0, TAU); c.fill(); c.strokeStyle = '#6b4a20'; c.lineWidth = 6; c.stroke();
    if (!st.order) return;
    for (const b of st.bags || []) if (b.inn && b.f < 1) this.bag(c, G.hx + (b.x - G.hx) * (1 - b.f), G.hy + (b.y - G.hy) * (1 - b.f), b.a, b.s, 1 - b.f * 0.7, bs, 1 - b.f);
    for (const lv of [0, 1, 2]) for (const b of st.bags || []) if (!b.inn && (b.lv || 0) === lv) this.bag(c, b.x, b.y - lv * 6, b.a, b.s, 1 + lv * 0.06, bs);
    // sacs tombés : pastilles autour du trou
    const inn = (st.bags || []).filter((b) => b.inn && b.f >= 1); inn.forEach((b, i) => { const a = -Math.PI / 2 + (i - (inn.length - 1) / 2) * 0.42; c.fillStyle = SEATS[b.s].c; c.beginPath(); c.arc(G.hx + Math.cos(a) * (G.hr + 22), G.hy + Math.sin(a) * (G.hr + 22), 11, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); });
    if (st.fly) { const f = st.fly, k = f.t / f.T, x = f.x + f.vx * f.t, y = f.y + f.vy * f.t, z = Math.sin(k * Math.PI) * 220; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, bs * 0.5, bs * 0.25, 0, 0, TAU); c.fill(); this.bag(c, x, y - z, f.a + k * 3, f.s, 1 + z / 400, bs); }
    const d = myDrag(st);
    if (d && !st.fly) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.sx, d.sy); c.lineTo(d.x, d.y); c.stroke(); }
    const cur = st.players[st.turn], n = st.order.length, K = st.k + (st.fly || st.wait > 0 ? 1 : 0);
    if (!st.fly && !st.sum && st.wait <= 0) this.bag(c, G.ox, G.oy, 0, cur.seat, 1, bs);
    // sacs restants de chaque joueur
    st.order.forEach((s, i) => { const r = (i - st.first + n) % n, thrown = Math.floor((K - r + n - 1) / n); const left = clamp(CH_BAGS - Math.max(0, thrown), 0, CH_BAGS); const x0 = 40 + (i % 2) * 520, y0 = H - 110 - Math.floor(i / 2) * 50; for (let j = 0; j < left; j++) { c.fillStyle = SEATS[s].c; rr(c, x0 + j * 34, y0, 28, 24, 7); c.fill(); } });
    scoreLine(c, st, H - 40, (p) => p.pts);
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' · manche ' + (st.m + 1) + ' · premier à ' + CH_WIN, G.oy - 120 - (st.H || 1000) / 2, 30, '#fff', { single: true });
    if (st.sum) { const L2 = st.sum.lines; c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, 150, H / 2 - 40 - L2.length * 40, 700, 100 + L2.length * 80, 30); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 40px ${FONT}`; c.fillStyle = '#ffd84a'; c.fillText('Fin de manche', 500, H / 2 - L2.length * 40); L2.forEach(([s, v, h, b], i) => { const p = st.players[s]; c.font = `900 34px ${FONT}`; c.fillStyle = SEATS[s].c; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' : ' + h + '×3 + ' + b + ' = +' + v + '  (' + p.pts + ')', 500, H / 2 - L2.length * 40 + 70 + i * 70); }); }
  },
});

/* ---------- MINI-GOLF ---------- */
const GF_HOLES = [
  { s: [500, 860], h: [500, 160], w: [[200, 80, 600, 30], [200, 80, 30, 860], [770, 80, 30, 860], [200, 910, 600, 30], [340, 470, 320, 34]] },
  { s: [250, 860], h: [760, 180], w: [[120, 80, 760, 30], [120, 80, 30, 860], [850, 80, 30, 860], [120, 910, 760, 30], [120, 520, 520, 34], [420, 300, 460, 34]] },
  { s: [500, 880], h: [500, 150], w: [[150, 80, 700, 30], [150, 80, 30, 860], [820, 80, 30, 860], [150, 910, 700, 30], [300, 640, 140, 34], [560, 640, 140, 34], [430, 420, 140, 34]], mill: [500, 320] },
];
defGame({
  id: 'golf', vcenter: true, noCorners: true, name: 'Mini-golf', icon: '⛳', cat: 'adresse', min: 1, max: 4, target: 1, input: 'flick', fixedView: true, sling: true,
  grad: ['#38ef7d', '#11998e'],
  tag: '3 trous, le moins de coups gagne',
  how: 'Chacun son tour. Pose le doigt, tire vers l’arrière comme une fronde (la flèche montre la direction et la force), puis lâche. La balle rebondit sur les bords. Le moins de coups sur les 3 trous gagne (6 coups maximum par trou). Attention au moulin du dernier trou !',
  round(st) { st.hole = 0; st.players.forEach((p) => (p.tot = 0)); this.setHole(st); },
  setHole(st) { const H = GF_HOLES[st.hole]; st.order = plOrder(st); st.players.forEach((p) => { p.bx = H.s[0]; p.by = H.s[1]; p.vx = 0; p.vy = 0; p.st = 0; p.inn = 0; }); st.ti = 0; st.turn = st.order[0]; st.rolling = false; st._bt = rnd(1, 1.6); st.fb = null; },
  flickSeat(st) { return turnSeat(st); },
  mill(st) { return (st.time || 0) * 1.4; },
  hit(st, p, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.05, 1.2) * 1300; p.vx = ax / L * pw; p.vy = ay / L * pw; p.st++; st.rolling = true; fx('pp'); },
  phys(st, p, dt, sim) {
    const H = GF_HOLES[st.hole], R = 14;
    for (let k = 0; k < 4; k++) {
      const h = dt / 4; p.bx += p.vx * h; p.by += p.vy * h;
      for (const [x, y, w, hh] of H.w) { const cx = clamp(p.bx, x, x + w), cy = clamp(p.by, y, y + hh), dx = p.bx - cx, dy = p.by - cy, d = Math.hypot(dx, dy); if (d < R && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= 1.8 * vn * nx; p.vy -= 1.8 * vn * ny; if (!sim) fx('tick'); } p.bx = cx + nx * R; p.by = cy + ny * R; } }
      if (H.mill) { const a = this.mill(st); for (let b = 0; b < 4; b++) { const ang = a + b * Math.PI / 2, x2 = H.mill[0] + Math.cos(ang) * 150, y2 = H.mill[1] + Math.sin(ang) * 150, ex = x2 - H.mill[0], ey = y2 - H.mill[1], L2 = ex * ex + ey * ey; let t = ((p.bx - H.mill[0]) * ex + (p.by - H.mill[1]) * ey) / L2; t = clamp(t, 0, 1); const qx = H.mill[0] + ex * t, qy = H.mill[1] + ey * t, dx = p.bx - qx, dy = p.by - qy, d = Math.hypot(dx, dy); if (d < R + 8 && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= 1.8 * vn * nx; p.vy -= 1.8 * vn * ny; } p.vx += nx * 120; p.vy += ny * 120; p.bx = qx + nx * (R + 8); p.by = qy + ny * (R + 8); } } }
    }
    const sp = Math.hypot(p.vx, p.vy), dh = dist(p.bx, p.by, H.h[0], H.h[1]);
    if (dh < 22 && sp < 700) { p.inn = 1; p.vx = p.vy = 0; if (!sim) fx('goal'); return; }
    if (dh < 60 && sp < 400) { p.vx += (H.h[0] - p.bx) * 2 * dt; p.vy += (H.h[1] - p.by) * 2 * dt; }
    const f = Math.max(0, sp - 520 * dt) / (sp || 1); p.vx *= f; p.vy *= f;
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (st.hole === undefined || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const p = st.players[st.turn];
    if (st.rolling) {
      this.phys(st, p, dt);
      if (p.inn || Math.hypot(p.vx, p.vy) < 6) {
        st.rolling = false; p.vx = p.vy = 0;
        if (p.inn) st.fb = { lab: p.st === 1 ? 'Trou en un ! 🎉' : 'Dans le trou en ' + p.st + ' coups', t: 1.6 };
        else if (p.st >= 6) { p.inn = 1; p.st = 7; st.fb = { lab: 'Trop de coups : 7', t: 1.4 }; }
        // joueur suivant (le plus loin du trou joue, simplifié : tour à tour parmi ceux qui ne sont pas rentrés)
        const o = st.order, left = o.filter((s) => !st.players[s].inn);
        if (!left.length) { for (const q of st.players) q.tot += q.st; st.hole++; if (st.hole >= GF_HOLES.length) { const best = Math.min(...st.players.map((q) => q.tot)), ws = st.players.filter((q) => q.tot === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' coups !' : 'Égalité !', 2.8); return; } st.wait = 1.6; return; }
        let k = o.indexOf(st.turn); do { k = (k + 1) % o.length; } while (st.players[o[k]].inn); st.turn = o[k]; st._bt = rnd(0.8, 1.4);
      }
      return;
    }
    if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) this.setHole(st); return; }
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      // robot : essaie quelques coups simulés et garde le meilleur
      let best = null, bd = 1e9; const H = GF_HOLES[st.hole];
      for (let i = 0; i < 60; i++) { const a = Math.atan2(H.h[1] - p.by, H.h[0] - p.bx) + rnd(-1.6, 1.6), L = rnd(60, 480), q = { bx: p.bx, by: p.by, vx: 0, vy: 0, st: 0 }, pw = clamp(L / 420, 0.05, 1.2) * 1300; q.vx = Math.cos(a) * pw; q.vy = Math.sin(a) * pw; const st2 = Object.assign({}, st); for (let t = 0; t < 240 && !q.inn && Math.hypot(q.vx, q.vy) > 6; t++) { st2.time = (st.time || 0) + t / 60; this.phys(st2, q, 1 / 60, true); } const d = q.inn ? 0 : dist(q.bx, q.by, H.h[0], H.h[1]) + rnd(0, [0, 160, 60, 10][p.bot]); if (d < bd) { bd = d; best = [a, L]; } }
      const er = [0, 0.12, 0.05, 0.02][p.bot]; this.hit(st, p, Math.cos(best[0] + rnd(-er, er)) * best[1], Math.sin(best[0] + rnd(-er, er)) * best[1]); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.hit(st, p, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    c.fillStyle = '#2d6a3e'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    if (st.hole === undefined) return;
    const H = GF_HOLES[Math.min(st.hole, GF_HOLES.length - 1)];
    c.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 400; i++) c.fillRect((i * 397) % 1000, -(E.OY || 0) + (i * 613) % (1000 + 2 * (E.OY || 0)), 3, 6);
    c.fillStyle = '#58c26b'; c.fillRect(H.w[0][0], H.w[0][1], H.w[0][2], H.w[3][1] - H.w[0][1] + 30);
    for (let y = H.w[0][1], k = 0; y < H.w[3][1] + 30; y += 50, k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; c.fillRect(H.w[0][0], y, H.w[0][2], 50); }
    for (const [x, y, w, h] of H.w) { c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 4, y + 6, w, h, 8); c.fill(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#b07a44'); g.addColorStop(1, '#6e4520'); c.fillStyle = g; rr(c, x, y, w, h, 8); c.fill(); c.strokeStyle = 'rgba(255,230,190,.35)'; c.lineWidth = 2; rr(c, x + 3, y + 3, w - 6, h - 6, 6); c.stroke(); }
    { const g = c.createRadialGradient(H.h[0], H.h[1], 10, H.h[0], H.h[1], 70); g.addColorStop(0, 'rgba(120,230,120,.6)'); g.addColorStop(1, 'rgba(120,230,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(H.h[0], H.h[1], 70, 0, TAU); c.fill(); }
    c.fillStyle = '#111'; c.beginPath(); c.arc(H.h[0], H.h[1], 22, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(H.h[0], H.h[1]); c.lineTo(H.h[0], H.h[1] - 90); c.stroke(); c.fillStyle = '#e8413c'; c.beginPath(); c.moveTo(H.h[0], H.h[1] - 90); c.lineTo(H.h[0] + 50, H.h[1] - 75); c.lineTo(H.h[0], H.h[1] - 60); c.fill();
    if (H.mill) { c.fillStyle = '#b5651d'; c.beginPath(); c.arc(H.mill[0], H.mill[1], 26, 0, TAU); c.fill(); c.strokeStyle = '#f5f5f5'; c.lineWidth = 16; c.lineCap = 'round'; const a = this.mill(st); for (let b = 0; b < 4; b++) { c.beginPath(); c.moveTo(H.mill[0], H.mill[1]); c.lineTo(H.mill[0] + Math.cos(a + b * Math.PI / 2) * 150, H.mill[1] + Math.sin(a + b * Math.PI / 2) * 150); c.stroke(); } }
    for (const p of st.players) { if (p.inn || p.bx === undefined) continue; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(p.bx + 3, p.by + 4, 14, 0, TAU); c.fill(); { const g = c.createRadialGradient(p.bx - 4, p.by - 5, 1, p.bx, p.by, 14); g.addColorStop(0, '#fff'); g.addColorStop(1, '#c9ced6'); c.fillStyle = g; c.beginPath(); c.arc(p.bx, p.by, 14, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(p.bx + Math.cos(k * 0.9) * 7, p.by + Math.sin(k * 0.9) * 7, 1.4, 0, TAU); c.fill(); } } c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.stroke(); }
    const p = st.players[st.turn], d = myDrag(st);
    if (d && !st.rolling && p && !p.inn) { const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.05, 1.2); c.strokeStyle = pw > 1 ? '#ff6b6b' : '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.bx, p.by); c.lineTo(p.bx + ax / L * pw * 260, p.by + ay / L * pw * 260); c.stroke(); }
    scoreLine(c, st, 960, (q) => q.tot + q.st);
    say(c, 'Trou ' + (Math.min(st.hole, 2) + 1) + '/3 · ' + (p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' · coup ' + (p.st + 1), -470, 26, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, 0, 48, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- BILLARD (8 américain simplifié) ---------- */
const BL = { x0: 140, y0: 160, x1: 1460, y1: 840, r: 20, pr: 34 };
const BL_POCK = [[BL.x0, BL.y0], [800, BL.y0 - 6], [BL.x1, BL.y0], [BL.x0, BL.y1], [800, BL.y1 + 6], [BL.x1, BL.y1]];
const BL_COL = ['#fff', '#f5c518', '#1e5bd8', '#e8413c', '#7b3fe4', '#ff8f00', '#1f9d55', '#8b1e1e', '#111', '#f5c518', '#1e5bd8', '#e8413c', '#7b3fe4', '#ff8f00', '#1f9d55', '#8b1e1e'];
defGame({
  id: 'billard', name: 'Billard', icon: '🎱', cat: 'adresse', min: 2, max: 2, target: 1, input: 'flick', fixedView: true, sling: true, orient: 'landscape', fit: 'center', board: [1600, 1000], layout: 'full',
  grad: ['#1f9d55', '#0b3d22'],
  tag: 'Pleines contre rayées, puis la noire',
  how: 'Tire comme une fronde : pose le doigt, recule (la queue apparaît), vise et lâche. La première bille rentrée te donne ta famille (pleines 1-7 ou rayées 9-15). Tu rejoues tant que tu rentres une des tiennes. Blanche dans un trou = faute. Rentre toutes tes billes puis la noire 8 pour gagner… mais la noire trop tôt fait perdre !',
  round(st) {
    const B = [{ n: 0, x: 480, y: 500 }], order = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12]; let k = 0;
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) { B.push({ n: order[k++], x: 1080 + row * 36, y: 500 + (i - row / 2) * 41 }); }
    st.b = B.map((b) => Object.assign(b, { vx: 0, vy: 0, in: 0 })); st.turn = st.round % 2; st.grp = [0, 0]; st.moving = false; st.pot = []; st.first = 0; st._bt = rnd(1, 1.6); st.msg = ''; st.mt = 0;
  },
  flickSeat(st) { return turnSeat(st); },
  shoot(st, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 380, 0.04, 1) * 2300, cb = st.b[0]; cb.vx = ax / L * pw; cb.vy = ay / L * pw; st.moving = true; st.pot = []; st.first = 0; fx('pp'); },
  step(st, dt) {
    const B = st.b.filter((b) => !b.in), R = BL.r;
    for (let k = 0; k < 6; k++) {
      const h = dt / 6;
      for (const b of B) { b.x += b.vx * h; b.y += b.vy * h; }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const j2 = -rv * 0.96; a.vx -= j2 * nx; a.vy -= j2 * ny; b.vx += j2 * nx; b.vy += j2 * ny; if (!st.first && (a.n === 0 || b.n === 0)) st.first = a.n || b.n; if (-rv > 60) fx('tick'); } }
      }
      for (const b of B) {
        if (b.in) continue;
        for (const [px, py] of BL_POCK) if (dist(b.x, b.y, px, py) < BL.pr) { b.in = 1; b.vx = b.vy = 0; st.pot.push(b.n); fx('fall'); }
        if (b.in) continue;
        if (b.x < BL.x0 + R) { b.x = BL.x0 + R; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > BL.x1 - R) { b.x = BL.x1 - R; b.vx = -Math.abs(b.vx) * 0.8; }
        if (b.y < BL.y0 + R) { b.y = BL.y0 + R; b.vy = Math.abs(b.vy) * 0.8; } if (b.y > BL.y1 - R) { b.y = BL.y1 - R; b.vy = -Math.abs(b.vy) * 0.8; }
      }
    }
    for (const b of B) { const sp = Math.hypot(b.vx, b.vy); if (sp < 8) { b.vx = b.vy = 0; continue; } const f = Math.max(0, sp - 380 * dt) / sp; b.vx *= f; b.vy *= f; }
  },
  mine(st, s, n) { const g = st.grp[s]; return g === 1 ? n >= 1 && n <= 7 : g === 2 ? n >= 9 : false; },
  left(st, s) { return st.b.filter((b) => !b.in && b.n !== 0 && b.n !== 8 && this.mine(st, s, b.n)).length; },
  resolve(st) {
    const s = st.turn, o = 1 - s, pot = st.pot, p = st.players[s], q = st.players[o];
    const say2 = (t) => { st.msg = t; st.mt = 2; };
    if (pot.includes(8)) {
      const ok = st.grp[s] && this.left(st, s) === 0 && !pot.includes(0);
      win(st, [ok ? p.seat : q.seat], ok ? pname(st, p.seat) + ' rentre la noire et gagne !' : 'Noire rentrée trop tôt : ' + pname(st, q.seat) + ' gagne', 3); return;
    }
    let foul = pot.includes(0) || !st.first;
    if (!st.grp[s] && pot.some((n) => n > 0)) { const n = pot.find((x) => x > 0); st.grp[s] = n < 8 ? 1 : 2; st.grp[o] = n < 8 ? 2 : 1; say2(p.name + ' prend les ' + (n < 8 ? 'pleines' : 'rayées')); }
    if (st.grp[s] && st.first && st.first !== 8 && !this.mine(st, s, st.first) && this.left(st, s) > 0) foul = true;
    if (pot.includes(0)) { const cb = st.b[0]; cb.in = 0; cb.x = 480; cb.y = 500; cb.vx = cb.vy = 0; }
    const good = !foul && pot.some((n) => n > 0 && (!st.grp[s] || this.mine(st, s, n)));
    if (foul) say2('Faute ! À ' + q.name);
    if (!good) st.turn = o;
    st._bt = rnd(1, 1.6);
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.b || st.phase !== 'play') return;
    st.mt = Math.max(0, st.mt - dt);
    if (st.moving) { this.step(st, dt); if (st.b.every((b) => b.in || (!b.vx && !b.vy))) { st.moving = false; this.resolve(st); } return; }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const cb = st.b[0], targets = st.b.filter((b) => !b.in && b.n && (this.left(st, st.turn) === 0 && st.grp[st.turn] ? b.n === 8 : b.n !== 8 && (!st.grp[st.turn] || this.mine(st, st.turn, b.n))));
      let best = null, bs = -1e9;
      for (const t of targets) for (const [px, py] of BL_POCK) {
        const tx = px - t.x, ty = py - t.y, tl = Math.hypot(tx, ty), gx = t.x - tx / tl * 2 * BL.r, gy = t.y - ty / tl * 2 * BL.r, ax = gx - cb.x, ay = gy - cb.y, al = Math.hypot(ax, ay);
        const cut = (ax * tx + ay * ty) / (al * tl); if (cut < 0.3) continue;
        const blocked = st.b.some((o) => !o.in && o !== t && o.n !== 0 && (() => { const u = ((o.x - cb.x) * ax + (o.y - cb.y) * ay) / (al * al); if (u < 0 || u > 1) return false; return dist(o.x, o.y, cb.x + ax * u, cb.y + ay * u) < 2 * BL.r; })());
        const sc = cut * 2 - (al + tl) / 1500 - (blocked ? 3 : 0);
        if (sc > bs) { bs = sc; best = [ax / al, ay / al, (al + tl)]; }
      }
      if (!best) { const t = targets[0] || st.b.find((b) => !b.in && b.n); best = [(t.x - cb.x) / dist(t.x, t.y, cb.x, cb.y), (t.y - cb.y) / dist(t.x, t.y, cb.x, cb.y), 600]; }
      const er = [0, 0.06, 0.025, 0.008][p.bot], a = Math.atan2(best[1], best[0]) + rnd(-er, er), pw = clamp(best[2] / 1400 + 0.25, 0.3, 0.9) * 380;
      this.shoot(st, Math.cos(a) * pw, Math.sin(a) * pw); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.shoot(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    c.fillStyle = '#3a2412'; fitFill(c, 1000); { const fl = c.createRadialGradient(800, 500, 300, 800, 500, 1200); fl.addColorStop(0, 'rgba(255,200,120,.12)'); fl.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = fl; fitFill(c, 1000); }
    c.fillStyle = '#6b3f1d'; rr(c, BL.x0 - 60, BL.y0 - 60, BL.x1 - BL.x0 + 120, BL.y1 - BL.y0 + 120, 40); c.fill();
    c.fillStyle = '#1f8a4c'; c.fillRect(BL.x0, BL.y0, BL.x1 - BL.x0, BL.y1 - BL.y0);
    c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3; c.beginPath(); c.moveTo(480, BL.y0); c.lineTo(480, BL.y1); c.stroke();
    c.fillStyle = '#0b0b0b'; for (const [x, y] of BL_POCK) { c.beginPath(); c.arc(x, y, BL.pr, 0, TAU); c.fill(); }
    if (!st.b) return;
    for (const b of st.b) {
      if (b.in) continue;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(b.x + 3, b.y + 4, BL.r, 0, TAU); c.fill();
      c.fillStyle = b.n > 8 ? '#fff' : BL_COL[b.n]; c.beginPath(); c.arc(b.x, b.y, BL.r, 0, TAU); c.fill();
      if (b.n > 8) { c.save(); c.beginPath(); c.arc(b.x, b.y, BL.r, 0, TAU); c.clip(); c.fillStyle = BL_COL[b.n]; c.fillRect(b.x - BL.r, b.y - 11, 2 * BL.r, 22); c.restore(); }
      if (b.n) { c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 9, 0, TAU); c.fill(); c.fillStyle = '#111'; c.font = `800 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.n, b.x, b.y + 1); }
    }
    const cb = st.b[0], d = myDrag(st);
    if (d && !st.moving && !cb.in) {
      const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 380, 0.04, 1), ux = ax / L, uy = ay / L;
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(cb.x, cb.y); c.lineTo(cb.x + ux * 900, cb.y + uy * 900); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#d9a35b'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(cb.x - ux * (30 + pw * 120), cb.y - uy * (30 + pw * 120)); c.lineTo(cb.x - ux * (430 + pw * 120), cb.y - uy * (430 + pw * 120)); c.stroke();
    }
    // joueurs et familles
    st.players.forEach((p, i) => {
      const x = i ? 1100 : 130, act = i === st.turn && st.phase === 'play';
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.4)'; rr(c, x, 18, 400, 84, 26); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 44, 60, 44, 0);
      c.font = `900 26px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.name.slice(0, 10), x + 80, 44);
      c.font = `800 22px ${FONT}`; c.fillText(st.grp[i] ? (st.grp[i] === 1 ? 'Pleines' : 'Rayées') + ' · reste ' + this.left(st, i) : 'Famille à prendre', x + 80, 76);
    });
    if (st.mt > 0) say(c, st.msg, -440, 34, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});
