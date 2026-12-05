'use strict';
/* ===== Face à face (inspiré des jeux de salon à deux) ===== */
SFX.ring = () => { for (let i = 0; i < 6; i++) setTimeout(() => tone(i % 2 ? 1150 : 950, 0.05, 'square', 0.07), i * 55); };
SFX.alarm = () => { for (let i = 0; i < 4; i++) setTimeout(() => tone(2000, 0.06, 'square', 0.05), i * 120); };
SFX.bell = () => { tone(660, 0.4, 'sine', 0.12); setTimeout(() => tone(523, 0.5, 'sine', 0.12), 300); };
SFX.moo = () => tone(160, 0.7, 'sawtooth', 0.06, -40);
SFX.squirt = () => noise(0.08, 0.12, 5000);
SFX.chomp = () => noise(0.05, 0.18, 900);
SFX.clang = () => { tone(1400, 0.3, 'triangle', 0.08); tone(2100, 0.25, 'sine', 0.05); };
SFX.swish = () => noise(0.18, 0.2, 3500);
SFX.click = () => tone(2400, 0.02, 'square', 0.05);
SFX.fizz = () => noise(0.12, 0.08, 6000);
SFX.knock = () => tone(110, 0.12, 'square', 0.12);

const DIRS = { haut: [0, -1, '⬆️', 'HAUT'], bas: [0, 1, '⬇️', 'BAS'], gauche: [-1, 0, '⬅️', 'GAUCHE'], droite: [1, 0, '➡️', 'DROITE'] };
function playerStick(st, p, sticks) { // stick dans le repère du joueur (haut = vers le centre pour lui)
  const s = sticks[p.seat], r = CORNER_ROT[p.seat];
  return { x: s.x * Math.cos(r) + s.y * Math.sin(r), y: -s.x * Math.sin(r) + s.y * Math.cos(r), m: s.m };
}
function stickDir(v) { if (v.m < 0.6) return null; return Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'droite' : 'gauche') : (v.y > 0 ? 'bas' : 'haut'); }
function centerDisc(c, col, r) { r = r || 220; c.fillStyle = col; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.beginPath(); c.arc(500, 500, r, 0, TAU); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; const g = c.createRadialGradient(440, 430, r * 0.1, 500, 500, r); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.beginPath(); c.arc(500, 500, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 4; c.stroke(); }
function seatToken(c, st, p, t, sz, emo) {
  const [x, y] = anchorH(st, p.seat, t);
  token3d(c, x, y, sz, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, sz, 0, TAU); c.stroke();
  emoji(c, emo || (p.bot ? '🤖' : p.emo), x, y, sz * 1.15, viewRot(p.seat));
  return [x, y];
}
function seatText(c, p, t, txt, size, col) {
  const [x, y] = anchorH(E.st || {}, p.seat, t);
  c.save(); c.translate(x, y); c.rotate(viewRot(p.seat)); c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.18; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(txt, 0, 0); c.fillStyle = col || '#fff'; c.fillText(txt, 0, 0); c.restore();
}

/* ---------- TÉLÉPHONE ---------- */
const TEL_DECOY = [['⏰', 'DRIIIIN ?', 'alarm', 'Réveil !'], ['🔔', 'DING DONG', 'bell', 'Sonnette !'], ['🐓', 'COCORICO', 'n6', 'Cocorico !'], ['🦆', 'COIN COIN', 'pop', 'Coin coin !'], ['🚒', 'PIN PON', 'n4', 'Pin pon !'], ['📻', 'TUT TUT', 'tick', 'Radio !'], ['🍳', 'TIC TIC', 'click', 'Minuteur !']];
defGame({
  id: 'tel', vcenter: true, name: 'Téléphone', icon: '☎️', cat: 'duel', min: 2, max: 4, target: 5,
  grad: ['#ff6b6b', '#8e2b4f'],
  tag: 'Décroche le premier',
  how: 'Plein de choses sonnent dans la maison ! Appuie seulement quand c’est le TÉLÉPHONE ☎️ qui sonne. Si tu décroches pour le réveil, la sonnette ou le coq, tu es éliminé pour la manche.',
  round(st) { st.ev = null; st.et = 0; st.next = rnd(1.4, 2.6); st.real = false; st.rt = 0; st.out = [0, 0, 0, 0]; st.why = ['', '', '', '']; st.got = -1; st.left = ri(0, 4); st.players.forEach((p) => (p._rt = 99)); },
  update(st, dt, pr) {
    if (st.ev) st.et += dt;
    if (!st.real) {
      if (st.ev && st.et > 1.0) st.ev = null;
      st.next -= dt;
      if (st.next <= 0 && !st.ev) {
        st.et = 0;
        if (st.left > 0) { st.left--; const d = pick(TEL_DECOY); st.ev = { e: d[0], t: d[1] }; st.next = rnd(1.1, 2.2); fx(d[2]); for (const p of st.players) if (p.bot) p._rt = Math.random() < [0, 0.2, 0.08, 0.03][p.bot] ? rnd(0.25, 0.6) : 99; }
        else { st.ev = { e: '☎️', t: 'DRING DRING !' }; st.real = true; st.rt = 0; fx('ring'); for (const p of st.players) if (p.bot) p._rt = [0, rnd(0.5, 0.8), rnd(0.37, 0.5), rnd(0.28, 0.37)][p.bot]; }
      }
    } else { st.rt += dt; if (Math.floor(st.rt / 0.6) !== Math.floor((st.rt - dt) / 0.6)) fx('ring'); }
    for (const p of st.players) if (p.bot && !st.out[p.seat] && st.ev && st.et >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.out[s] || st.phase !== 'play') continue;
      if (!st.real) {
        st.out[s] = 1; st.why[s] = st.ev ? st.ev.e : '⏳'; fx('bad');
        const al = st.players.filter((p) => !st.out[p.seat]);
        if (al.length === 1) { win(st, [al[0].seat], pname(st, al[0].seat) + ' gagne !'); return; }
        if (!al.length) { win(st, [], 'Tout le monde a décroché trop tôt !'); return; }
      } else { st.got = s; win(st, [s], `${pname(st, s)} décroche en ${Math.round(st.rt * 1000)} ms`); fx('say:Allô ?'); return; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#ffe9d6', '#e7b98f');
    c.fillStyle = 'rgba(120,70,30,.12)'; for (let i = 0; i < 1000; i += 80) c.fillRect(0, i, 1000, 40);
    for (const p of st.players) {
      seatToken(c, st, p, 0.2, 70, st.out && st.out[p.seat] ? '😵' : st.got === p.seat ? '🗣️' : null);
      if (st.out && st.out[p.seat]) emoji(c, st.why[p.seat], anchor(p.seat, 0.2)[0] + 60, anchor(p.seat, 0.2)[1] - 60, 50, viewRot(p.seat));
    }
    centerDisc(c, st.real ? '#ff4d5e' : '#fff8ef');
    if ((st.phase === 'play' || st.phase === 'end') && st.ev) {
      const wob = Math.sin(st.time * 60) * 0.12;
      emoji(c, st.ev.e, 500, 490, 210, -E.V.rot + wob);
      say(c, st.ev.t, 285, st.real ? 76 : 56, st.real ? '#ff3b30' : '#6b3f1d');
    } else if (st.phase === 'play') say(c, 'Chut…', 0, 64, 'rgba(110,70,40,.7)', { noStroke: true });
  },
});

/* ---------- TRAITE DE VACHE (jeu de rythme) ---------- */
// Une musique de ferme ; les notes arrivent vers chaque seau : appuie pile au moment où elles touchent le pis.
const TR_BPM = 100, TR_BEAT = 60 / TR_BPM, TR_LEAD = 1.7, TR_IN = 8; // 8 temps de décompte
const TR_PAT = [
  [[0, 1, 2, 3], [0, 2], [0, 1, 2, 3], [0, 1, 2]],
  [[0, 1, 2, 3], [0, 1.5, 2, 3], [0, 1, 2, 2.5, 3], [0, 2, 2.5, 3]],
  [[0, 0.5, 1, 2, 3], [0, 1, 1.5, 2, 3, 3.5], [0, 0.5, 1.5, 2, 3], [0, 1, 2, 2.5, 3, 3.5]],
];
const TR_JUDGE = [[0.05, 3, 'Parfait !', '#ffd84a'], [0.1, 2, 'Bien', '#7CFFB2'], [0.16, 1, 'Ok', '#cfe9ff']];
const TR_SONG = { key: 55, ch: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] }; // sol majeur, I-IV-V-I
const TR_AU = { round: -1, step: -1 };
function trPlay(st) { // musique calée sur l'horloge du jeu (chaque appareil la joue)
  const a = AU.ctx; if (!a || !SOUND || st.phase === 'count') return;
  if (TR_AU.round !== st.round || st.mt < TR_AU.t0) { TR_AU.round = st.round; TR_AU.step = Math.floor(st.mt / (TR_BEAT / 2)) - 1; }
  TR_AU.t0 = st.mt;
  const E8 = TR_BEAT / 2, k = TR_SONG.key, bus = AU.mus, end = st.end + TR_BEAT * 2;
  while ((TR_AU.step + 1) * E8 < st.mt + 0.12) {
    const s = ++TR_AU.step, tt = s * E8; if (tt > end) break;
    const t = a.currentTime + Math.max(0, tt - st.mt), beat = s / 2, bar = Math.floor(beat / 4), ch = TR_SONG.ch[bar % 4];
    try {
      if (beat < TR_IN) { if (s % 2 === 0) INS.block(a, t, beat % 4 === 0 ? 0.6 : 0.4, bus, beat % 4 === 0 ? 1200 : 900); continue; }
      if (s % 4 === 0) INS.kick(a, t, 0.55, bus);
      if (s % 4 === 2) { INS.snare(a, t, 0.3, bus); INS.clap(a, t, 0.25, bus); }
      INS.shaker(a, t, s % 2 ? 0.5 : 0.8, bus);
      if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 4 === 2 ? 7 : 0)), t, E8 * 1.6, 0.24, bus);
      if (s % 2 === 1) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.012, 0.5, 0.18, bus));
      if (st.notes && st.notes.some((q) => Math.abs(q - tt) < 0.01)) INS.marimba(a, mtof(k + 12 + ch[Math.floor(beat * 2) % ch.length] + (beat % 1 ? 7 : 12)), t, 0.4, 0.16, bus);
    } catch (e) {}
  }
}
defGame({
  id: 'traite', vcenter: true, name: 'Traite de vache', icon: '🐄', cat: 'duel', min: 2, max: 4, target: 3, music: 'none',
  grad: ['#9be15d', '#4d8b31'],
  tag: 'Trais en rythme',
  how: 'Un air de ferme démarre. Des gouttes de lait descendent vers le seau de chacun : appuie pile quand une goutte touche le pis, au rythme de la musique. Parfait = 3 points, Bien = 2, Ok = 1. Appuyer à côté fait gicler par terre ! Le seau le plus plein à la fin du morceau gagne la manche.',
  round(st) {
    const lv = Math.min(2, st.round), notes = [];
    for (let bar = 0; bar < 8; bar++) { const pat = pick(TR_PAT[Math.min(2, lv + (bar >= 4 ? 1 : 0))]); for (const b of pat) notes.push((TR_IN + bar * 4 + b) * TR_BEAT); }
    st.notes = notes; st.end = notes[notes.length - 1] + 0.6; st.mt = 0;
    st.players.forEach((p) => { p.milk = 0; p.done = notes.map(() => 0); p.fb = null; p.combo = 0; p.sq = 0; p.spill = 0; p._next = 0; });
  },
  update(st, dt, pr) {
    st.mt += dt;
    for (const p of st.players) {
      p.sq = Math.max(0, p.sq - dt); p.spill = Math.max(0, p.spill - dt);
      if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
      if (p.bot) { // le robot appuie près de chaque note, plus ou moins précis
        while (p._next < st.notes.length && st.mt > st.notes[p._next] + 0.2) p._next++;
        const i = p._next; if (i < st.notes.length && st.mt >= st.notes[i] + p._err) { pr.push(p.seat); p._next++; }
        if (p._err === undefined || p._ni !== p._next) { p._ni = p._next; const sd = [0, 0.09, 0.055, 0.03][p.bot]; p._err = Math.random() < [0, 0.12, 0.06, 0.02][p.bot] ? 99 : rnd(-sd, sd); }
      }
      // notes manquées
      st.notes.forEach((q, i) => { if (!p.done[i] && st.mt > q + 0.18) { p.done[i] = -1; p.combo = 0; p.fb = { txt: 'Raté', col: '#ff8a8a', t: 0.5 }; } });
    }
    for (const s of pr) {
      const p = st.players[s]; if (!p || st.phase !== 'play') continue;
      let best = -1, be = 9;
      st.notes.forEach((q, i) => { const e = Math.abs(st.mt - q); if (!p.done[i] && e < be) { be = e; best = i; } });
      const J = TR_JUDGE.find((j) => be <= j[0]);
      if (best >= 0 && J) {
        p.done[best] = J[1]; p.combo++; const bonus = p.combo >= 8 ? 1 : 0;
        p.milk += J[1] + bonus; p.sq = 0.28; p.fb = { txt: J[2] + (bonus ? ' ×' + p.combo : ''), col: J[3], t: 0.55 }; fx('squirt');
      } else { p.spill = 0.35; p.combo = 0; p.fb = { txt: 'À côté !', col: '#ff8a8a', t: 0.45 }; p.milk = Math.max(0, p.milk - 1); }
    }
    if (st.mt > st.end + 0.4) {
      const best = Math.max(...st.players.map((p) => p.milk)), ws = st.players.filter((p) => p.milk === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points de lait !' : 'Égalité !', 2.4); fx('moo');
    }
  },
  draw(c, st) {
    trPlay(st);
    bgGrad(c, '#bfe58f', '#6aa84f');
    c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 1000; i += 120) c.fillRect(0, i, 1000, 10);
    const mt = st.mt || 0, beatK = 1 - ((mt / TR_BEAT) % 1);
    // centre : grange qui bat la mesure
    c.save(); c.translate(500, 500); const pul = 0.7 * (1 + (mt > TR_IN * TR_BEAT - 0.1 ? 0.08 * beatK * beatK : 0)); c.scale(pul, pul);
    c.fillStyle = '#b8402e'; rr(c, -90, -60, 180, 140, 14); c.fill(); c.fillStyle = '#8e2b1f'; c.beginPath(); c.moveTo(-110, -55); c.lineTo(0, -130); c.lineTo(110, -55); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(-40, 0, 80, 80); c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 80); c.moveTo(40, 0); c.lineTo(-40, 80); c.stroke(); c.restore();
    if (st.phase === 'play' && mt < TR_IN * TR_BEAT) say(c, String(Math.max(1, 8 - Math.floor(mt / TR_BEAT)) > 4 ? '…' : 8 - Math.floor(mt / TR_BEAT)), 230, 70, '#fff', { box: 'rgba(0,0,0,.35)' });
    for (const p of st.players) {
      if (!p.done) continue;
      const [x, y] = anchor(p.seat, 0.45), rot = viewRot(p.seat), col = SEATS[p.seat];
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.8, 0.8);
      // piste des gouttes (elles viennent du centre vers le pis)
      const top = -250, hit = -40;
      c.fillStyle = 'rgba(255,255,255,.18)'; rr(c, -34, top, 68, hit - top + 30, 30); c.fill();
      c.strokeStyle = col.c; c.lineWidth = 6; c.beginPath(); c.arc(0, hit, 34, 0, TAU); c.stroke();
      st.notes.forEach((q, i) => {
        const k = (q - mt) / TR_LEAD; if (k > 1 || k < -0.15 || p.done[i] > 0) return;
        const yy = hit + (top - hit) * k, miss = p.done[i] < 0;
        c.globalAlpha = miss ? 0.35 : 1; c.fillStyle = miss ? '#9aa' : '#fffdf4'; c.beginPath(); c.moveTo(0, yy - 26); c.quadraticCurveTo(22, yy, 0, yy + 18); c.quadraticCurveTo(-22, yy, 0, yy - 26); c.fill();
        c.strokeStyle = col.c; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
      });
      // vache, pis et seau
      emoji(c, '🐄', 0, 40, 120, 0);
      if (p.sq > 0) { c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 70); c.lineTo(0, 70 + (0.28 - p.sq) * 300); c.stroke(); }
      if (p.spill > 0) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-50 + i * 25, 200 - p.spill * 60 - (i % 2) * 15, 7, 0, TAU); c.fill(); } }
      const lvl = clamp(p.milk / (st.notes.length * 2.6), 0, 1);
      c.fillStyle = '#8a95a8'; c.beginPath(); c.moveTo(-60, 120); c.lineTo(60, 120); c.lineTo(48, 220); c.lineTo(-48, 220); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.moveTo(-56, 124); c.lineTo(56, 124); c.lineTo(45, 216); c.lineTo(-45, 216); c.closePath(); c.clip(); c.fillStyle = '#fffdf6'; c.fillRect(-70, 216 - lvl * 92, 140, lvl * 92 + 4); c.restore();
      c.strokeStyle = col.c; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, 120); c.lineTo(60, 120); c.lineTo(48, 220); c.lineTo(-48, 220); c.closePath(); c.stroke();
      c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#0006'; c.fillStyle = '#fff';
      c.strokeText(p.milk + ' pts', 0, 256); c.fillText(p.milk + ' pts', 0, 256);
      if (p.fb) { c.globalAlpha = Math.min(1, p.fb.t * 3); c.font = `900 38px ${FONT}`; c.fillStyle = p.fb.col; c.strokeText(p.fb.txt, 95, -60); c.fillText(p.fb.txt, 95, -60); c.globalAlpha = 1; }
      c.restore();
    }
  },
});

/* ---------- SAMOURAÏ ---------- */
defGame({
  id: 'samourai', vcenter: true, name: 'Samouraï', icon: '⚔️', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#5b6cff', '#1b1f4a'],
  tag: 'Attrape la lame',
  how: 'Le maître lève son sabre… et frappe ! Appuie au moment exact où la lame s’abat pour l’attraper entre tes mains 👏. Trop tôt (il fait parfois semblant) ou trop tard : touché ! Le dernier samouraï debout gagne.',
  round(st) { st.out = [0, 0, 0, 0]; st.ok = [0, 0, 0, 0]; st.a = 'wait'; st.at = rnd(1.4, 2.4); st.win0 = 0.42; st.sw = 0; st.dir = pick([-1, 1]); st.n = 0; st.players.forEach((p) => (p._rt = 99)); },
  update(st, dt, pr) {
    st.at -= dt;
    if (st.a === 'wait' && st.at <= 0) {
      if (st.n > 0 && Math.random() < 0.35) { st.a = 'feint'; st.at = 0.8; fx('swish'); for (const p of st.players) if (p.bot && !st.out[p.seat]) p._rt = Math.random() < [0, 0.3, 0.12, 0.04][p.bot] ? rnd(0.1, 0.4) : 99; }
      else { st.a = 'raise'; st.at = rnd(0.5, 1.3); }
      st.ok = [0, 0, 0, 0];
    } else if (st.a === 'feint' && st.at <= 0) { st.a = 'wait'; st.at = rnd(0.6, 1.4); st.n++; }
    else if (st.a === 'raise' && st.at <= 0) {
      st.a = 'strike'; st.at = st.win0; fx('swish'); fx('say:Ha !');
      for (const p of st.players) if (p.bot && !st.out[p.seat]) p._rt = Math.random() < [0, 0.6, 0.8, 0.92][p.bot] ? rnd(0.12, [0, 0.42, 0.36, 0.3][p.bot]) : 99;
    } else if (st.a === 'strike' && st.at <= 0) {
      for (const p of st.players) if (!st.out[p.seat] && !st.ok[p.seat]) { st.out[p.seat] = 1; fx('hit'); }
      st.a = 'wait'; st.at = rnd(1.0, 2.2); st.n++; st.win0 = Math.max(0.26, st.win0 - 0.03); st.dir = pick([-1, 1]);
      st.players.forEach((p) => (p._rt = 99));
      const al = st.players.filter((p) => !st.out[p.seat]);
      if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ', maître du sabre !' : 'Tout le monde est touché !'); return; }
    }
    if (st.a !== 'wait') for (const p of st.players) if (p.bot && !st.out[p.seat]) { p._rt -= dt; if (p._rt <= 0) { pr.push(p.seat); p._rt = 99; } }
    for (const s of pr) {
      if (st.out[s] || st.ok[s]) continue;
      if (st.a === 'strike') { st.ok[s] = 1; fx('clang'); }
      else { st.out[s] = 1; fx('bad'); const al = st.players.filter((p) => !st.out[p.seat]); if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' garde son calme !' : 'Tout le monde est touché !'); return; } }
    }
  },
  draw(c, st) {
    bgGrad(c, '#2a2f6b', '#0c0e26');
    { const g = c.createRadialGradient(780, 180, 10, 780, 180, 160); g.addColorStop(0, 'rgba(255,250,220,.9)'); g.addColorStop(0.35, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(600, 0, 400, 360); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(780, 180, 54, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(214,190,120,.16)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { rr(c, 30 + i * 240, 30 + j * 240 + ((i % 2) * 120) % 240, 220, 220, 8); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 3; for (let i = 0; i < 1000; i += 125) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1000); c.stroke(); }
    centerDisc(c, '#f6efe2', 230);
    emoji(c, '🥷', 500, 540, 170);
    let ang = -0.2;
    if (st.a === 'raise') ang = -1.9 + Math.sin(st.time * 8) * 0.05;
    else if (st.a === 'feint') ang = -1.9 + Math.sin(clamp(1 - st.at / 0.8, 0, 1) * Math.PI) * 0.9;
    else if (st.a === 'strike') ang = -1.9 + (1 - st.at / st.win0) * 2.2;
    c.save(); c.translate(500, 470); c.rotate(ang * (st.dir || 1));
    { const g = c.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#9aa3b2'); g.addColorStop(0.45, '#ffffff'); g.addColorStop(1, '#7b8494'); c.fillStyle = g; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.quadraticCurveTo(10, -120, 2, -210); c.lineTo(-6, -190); c.quadraticCurveTo(-2, -100, -8, 0); c.fill(); }
    c.fillStyle = '#d4a017'; rr(c, -20, -4, 40, 10, 4); c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 66); c.stroke(); c.strokeStyle = '#c9b08a'; c.lineWidth = 3; for (let k = 16; k < 64; k += 9) { c.beginPath(); c.moveTo(-9, k); c.lineTo(9, k + 6); c.stroke(); } c.restore();
    if (st.a === 'strike') say(c, 'MAINTENANT !', 300, 56, '#ffd84a');
    if (st.out) for (const p of st.players) seatToken(c, st, p, 0.18, 70, st.out[p.seat] ? '😵' : st.ok[p.seat] ? '👏' : null);
  },
});

/* ---------- DRAPEAUX ---------- */
defGame({
  id: 'drapeaux', vcenter: true, name: 'Drapeaux', icon: '🚩', cat: 'duel', min: 2, max: 4, target: 3, input: 'stick',
  grad: ['#ff5d73', '#3a63d6'],
  tag: 'Haut, bas… pas bas !',
  how: 'L’arbitre crie une direction : pousse vite ton stick dans ce sens (HAUT = vers le centre de l’écran pour toi). Attention aux « PAS… » : là, il ne faut surtout pas bouger dans ce sens ! 3 erreurs et tu es éliminé.',
  round(st) { st.players.forEach((p) => { p.lives = 3; p.alive = 1; p.res = ''; p.rt = 0; }); st.cmd = null; st.ct = 1.4; st.win0 = 1.4; st.k = 0; },
  update(st, dt, pr, held, taps, sticks) {
    st.ct -= dt;
    if (!st.cmd) {
      if (st.ct <= 0) {
        const d = pick(Object.keys(DIRS)), neg = Math.random() < 0.25;
        const cmd = { d, neg, pend: 1 }; st.cmd = cmd; st.ct = st.win0; st.k++;
        sayThen((neg ? 'Pas ' : '') + DIRS[d][3].toLowerCase() + ' !', () => { cmd.pend = 0; fx('tick'); });
        for (const p of st.players) { p.res = ''; p.mv = null; if (p.bot) { p._rt = rnd(0.35, [0, 0.95, 0.75, 0.55][p.bot]); p._err = Math.random() < [0, 0.22, 0.1, 0.04][p.bot]; } }
      }
      return;
    }
    if (st.cmd.pend) { st.ct = st.win0; return; }
    for (const p of st.players) {
      if (!p.alive || p.mv) continue;
      let d = null;
      if (p.bot) { p._rt -= dt; if (p._rt <= 0) { d = st.cmd.neg ? (p._err ? st.cmd.d : 'none') : (p._err ? pick(Object.keys(DIRS).filter((x) => x !== st.cmd.d)) : st.cmd.d); } }
      else d = stickDir(playerStick(st, p, sticks));
      if (d) p.mv = d;
    }
    if (st.ct <= 0) {
      for (const p of st.players) {
        if (!p.alive) continue;
        const ok = st.cmd.neg ? p.mv !== st.cmd.d : p.mv === st.cmd.d;
        p.res = ok ? '✅' : '❌';
        if (!ok) { p.lives--; fx('bad'); if (p.lives <= 0) { p.alive = 0; fx('fall'); } }
      }
      fx('tick'); st.cmd = null; st.ct = 0.9; st.win0 = Math.max(0.85, st.win0 - 0.04);
      const al = st.players.filter((p) => p.alive);
      if (al.length <= 1) win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' ne s’est pas trompé !' : 'Égalité !');
    }
  },
  draw(c, st) {
    bgGrad(c, '#9fd17a', '#4f8f3a'); for (let i = -2; i < 14; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.04)'; c.fillRect(0, i * 80, 1000, 80); }
    centerDisc(c, '#fff', 210);
    if (st.cmd && !st.cmd.pend) {
      const D = DIRS[st.cmd.d];
      for (const p of st.players) if (p.alive) {
        const [x, y] = anchor(p.seat, 0.36), r = CORNER_ROT[p.seat] - E.V.rot;
        c.save(); c.translate(x, y); c.rotate(r);
        c.font = `90px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(D[2], 0, 0);
        if (st.cmd.neg) { c.strokeStyle = '#e5484d'; c.lineWidth = 14; c.beginPath(); c.moveTo(-48, -48); c.lineTo(48, 48); c.stroke(); }
        c.restore();
      }
      say(c, (st.cmd.neg ? 'PAS ' : '') + D[3] + ' !', 0, 74, st.cmd.neg ? '#e5484d' : '#2f6fd6');
      const t = clamp(st.ct / st.win0, 0, 1); c.strokeStyle = '#ffb12b'; c.lineWidth = 14; c.beginPath(); c.arc(500, 500, 225, -Math.PI / 2, -Math.PI / 2 + t * TAU); c.stroke();
    } else if (st.phase === 'play') emoji(c, '🧑‍⚖️', 500, 500, 150);
    for (const p of st.players) {
      seatToken(c, st, p, 0.12, 56, p.alive ? null : '😵');
      const [x, y] = anchor(p.seat, 0.12);
      for (let i = 0; i < (p.lives || 0); i++) { c.fillStyle = '#e5484d'; c.beginPath(); c.arc(x - 30 + i * 30, y + (BC[p.seat][1] ? -76 : 76), 11, 0, TAU); c.fill(); }
      if (p.res) emoji(c, p.res, x + (BC[p.seat][0] ? -80 : 80), y, 56);
    }
  },
});

/* ---------- BOXE ---------- */
const BX = [['haut', 'DIRECT', '👊⬆️'], ['gauche', 'CROCHET GAUCHE', '🤛⬅️'], ['droite', 'CROCHET DROIT', '🤜➡️'], ['bas', 'ESQUIVE', '🙇⬇️']];
defGame({
  id: 'boxe', vcenter: true, name: 'Boxe', icon: '🥊', cat: 'duel', min: 2, max: 4, target: 7, input: 'stick',
  grad: ['#ff4d4d', '#7a1010'],
  tag: 'Frappe au signal',
  how: 'Le coach annonce un coup : DIRECT (pousse vers le centre), CROCHET GAUCHE ou DROIT (sur le côté), ESQUIVE (vers toi). Le premier à faire le bon geste marque. Un mauvais geste et tu es sonné un moment !',
  round(st) { st.cmd = null; st.ct = rnd(0.8, 1.6); st.players.forEach((p) => { p.stun = 0; p.mv = null; p.hit = 0; }); },
  update(st, dt, pr, held, taps, sticks) {
    st.ct -= dt;
    for (const p of st.players) { p.stun = Math.max(0, p.stun - dt); p.hit = Math.max(0, p.hit - dt); const v = p.bot ? null : stickDir(playerStick(st, p, sticks)); if (!p.bot && !v) p.mv = null; }
    if (!st.cmd) {
      if (st.ct <= 0) {
        const cmd = pick(BX).slice(); cmd.pend = 1; st.cmd = cmd; st.ct = 2.2; sayThen(cmd[1].toLowerCase(), () => { cmd.pend = 0; fx('tick'); });
        for (const p of st.players) if (p.bot) { p._rt = rnd(0.45, [0, 1.1, 0.8, 0.6][p.bot]); p._e = Math.random() < [0, 0.2, 0.1, 0.04][p.bot]; }
      }
      return;
    }
    if (st.cmd.pend) { st.ct = 2.2; return; }
    for (const p of st.players) {
      if (p.stun > 0) continue;
      let d = null;
      if (p.bot) { p._rt -= dt; if (p._rt <= 0) { d = p._e ? pick(BX.filter((b) => b[0] !== st.cmd[0]))[0] : st.cmd[0]; p._rt = 99; } }
      else { const v = stickDir(playerStick(st, p, sticks)); if (v && v !== p.mv) d = v; p.mv = v; }
      if (!d) continue;
      if (d === st.cmd[0]) { p.score++; p.hit = 0.6; fx('knock'); st.cmd = null; st.ct = rnd(0.9, 1.8); st.last = p.seat; if (p.score >= st.target) win(st, [p.seat], pname(st, p.seat) + ' champion !', 2.2, false); return; }
      p.stun = 1.0; fx('bad');
    }
    if (st.cmd && st.ct <= 0) { st.cmd = null; st.ct = rnd(0.8, 1.4); }
  },
  draw(c, st) {
    bgGrad(c, '#3a1414', '#120505');
    { const g = c.createRadialGradient(500, 500, 60, 500, 500, 520); g.addColorStop(0, '#3a6fd0'); g.addColorStop(1, '#1d3a7a'); c.fillStyle = g; c.fillRect(50, 50, 900, 900); c.fillStyle = 'rgba(255,255,255,.06)'; c.font = `900 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RÉCRÉ', 500, 820); }
    [[60, '#e53935'], [90, '#f5f5f5'], [120, '#1e88e5']].forEach(([k, col]) => { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 12; c.strokeRect(k + 3, k + 5, 1000 - 2 * k, 1000 - 2 * k); c.strokeStyle = col; c.lineWidth = 9; c.strokeRect(k, k, 1000 - 2 * k, 1000 - 2 * k); });
    for (const [x, y] of [[60, 60], [940, 60], [60, 940], [940, 940]]) token3d(c, x, y, 26, '#d0d0d0', '#555', { ridges: false });
    centerDisc(c, '#fff4e6', 200);
    if (st.cmd && !st.cmd.pend) { emoji(c, st.cmd[2], 500, 470, 120); say(c, st.cmd[1] + ' !', 150, 52, '#c81e1e'); }
    else emoji(c, '🥊', 500, 500, 140);
    for (const p of st.players) {
      seatToken(c, st, p, 0.2, 66, p.stun > 0 ? '😵‍💫' : p.hit > 0 ? '💥' : null);
    }
  },
});

/* ---------- COMPTE LES BILLES ---------- */
defGame({
  id: 'compte', vcenter: true, name: 'Compte les billes', icon: '🔢', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#4fd1c5', '#2c5282'],
  tag: 'Combien dans la boîte ?',
  how: 'Des billes tombent dans la boîte : compte-les bien ! Ensuite, appuie sur ton bouton autant de fois qu’il y avait de billes. Le plus proche du bon nombre marque.',
  round(st) {
    st.N = ri(7, 18 + st.round * 2); st.drops = []; let t = 0.3;
    for (let i = 0; i < st.N; i++) { t += rnd(0.12, 0.45); st.drops.push({ t, x: rnd(360, 640), c: ri(0, 5) }); }
    st.dur = t + 0.8; st.ph = 'drop'; st.t = 0; st.players.forEach((p) => { p.g = 0; p._g = undefined; });
  },
  update(st, dt, pr) {
    st.t += dt;
    if (st.ph === 'drop') { for (const d of st.drops) if (!d.p && st.t >= d.t) { d.p = 1; fx('click'); } if (st.t >= st.dur) { st.ph = 'guess'; st.t = 0; fx('go'); fx('say:Combien ?'); } return; }
    if (st.ph === 'guess') {
      for (const p of st.players) if (p.bot) { if (p._g === undefined) { p._g = Math.max(1, Math.round(st.N + rnd(-1, 1) * [0, 4, 2.5, 1.2][p.bot])); p._nt = 0.3; } p._nt -= dt; if (p._nt <= 0 && p.g < p._g) { pr.push(p.seat); p._nt = rnd(0.12, 0.22); } }
      for (const s of pr) { st.players[s].g++; fx('tap'); }
      if (st.t >= 7) {
        st.ph = 'show';
        const best = Math.min(...st.players.map((p) => Math.abs(p.g - st.N))), ws = st.players.filter((p) => Math.abs(p.g - st.N) === best).map((p) => p.seat);
        win(st, ws, 'Il y avait ' + st.N + ' billes !', 2.8);
      }
    }
  },
  draw(c, st) {
    bgGrad(c, '#1d3b57', '#0b1a2b');
    const COL = ['#ff5d73', '#4fa8ff', '#3fd68a', '#ffc53d', '#b06bff', '#ff9a3c'];
    if (st.drops) for (const d of st.drops) {
      if (st.ph !== 'drop' || st.t < d.t) continue;
      const k = (st.t - d.t) / 0.35; if (k > 1) continue;
      const y = 140 + k * 360; c.fillStyle = COL[d.c]; c.beginPath(); c.arc(d.x, y, 26, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(d.x - 8, y - 8, 8, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 312, 516, 400, 220, 18); c.fill();
    { const g = c.createLinearGradient(0, 500, 0, 720); g.addColorStop(0, '#b88356'); g.addColorStop(1, '#7a4f2e'); c.fillStyle = g; rr(c, 300, 500, 400, 220, 18); c.fill(); c.fillStyle = '#5a3a1e'; c.fillRect(300, 500, 400, 30); c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(310, 560 + k * 40); c.bezierCurveTo(420, 570 + k * 40, 580, 550 + k * 40, 690, 562 + k * 40); c.stroke(); } }
    c.strokeStyle = '#5a3a1e'; c.lineWidth = 6; rr(c, 300, 500, 400, 220, 18); c.stroke();
    if (st.ph === 'show' || st.phase === 'end') { say(c, String(st.N), 110, 110, '#ffd84a'); }
    if (st.ph === 'guess' && st.phase === 'play') { say(c, 'Combien ? ' + Math.max(0, Math.ceil(7 - st.t)) + ' s', -330, 52, '#fff'); }
    if (st.ph === 'drop' && st.phase === 'play') say(c, 'Compte bien…', -360, 46, '#fff');
    for (const p of st.players) {
      seatToken(c, st, p, 0.1, 54);
      if (st.ph !== 'drop') seatText(c, p, 0.22, String(p.g), 80, SEATS[p.seat].c);
    }
  },
});

/* ---------- BASEBALL (vrais joueurs) ---------- */
// Chacun son tour à la batte. Le lanceur prend son élan et lance ; appuie pour frapper pile quand la balle arrive au marbre.
const BB_PLATE = [500, 790], BB_MOUND = [500, 395], BB_SKIN = ['#f1c39c', '#c78b5f', '#e9b78d', '#8e5b3c'];
function bbLimb(c, ax, ay, bx, by, l1, l2, bend, w, col) {
  let dx = bx - ax, dy = by - ay, D = Math.hypot(dx, dy) || 1; const L = l1 + l2 - 0.5;
  if (D > L) { bx = ax + dx / D * L; by = ay + dy / D * L; dx = bx - ax; dy = by - ay; D = L; }
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const kx = ax + dx / D * a - dy / D * h * bend, ky = ay + dy / D * a + dx / D * h * bend;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.lineTo(bx, by); c.stroke();
  return [bx, by];
}
// personnage : pose = positions (relatives aux pieds) des mains, des pieds, du bassin, des épaules
function bbPerson(c, x, y, s, P, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const { hip, sh, hB, hF, fB, fF, jersey, pants, cap, skin } = P;
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 4, 46, 11, 0, 0, TAU); c.fill();
  bbLimb(c, sh[0] - 8, sh[1] + 6, hB[0], hB[1], 34, 34, P.eB || 1, 12, skin);
  bbLimb(c, hip[0] - 7, hip[1], fB[0], fB[1], 46, 46, P.kB || -1, 17, pants);
  c.fillStyle = '#222'; c.beginPath(); c.ellipse(fB[0] + 4, fB[1] - 3, 13, 6, 0, 0, TAU); c.fill();
  bbLimb(c, hip[0] + 7, hip[1], fF[0], fF[1], 46, 46, P.kF || -1, 18, pants);
  c.fillStyle = '#222'; c.beginPath(); c.ellipse(fF[0] + 4, fF[1] - 3, 13, 6, 0, 0, TAU); c.fill();
  c.fillStyle = jersey; c.beginPath(); c.moveTo(sh[0] - 20, sh[1] - 2); c.lineTo(sh[0] + 20, sh[1] - 2); c.lineTo(hip[0] + 18, hip[1] + 4); c.lineTo(hip[0] - 18, hip[1] + 4); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; c.stroke();
  const hx = sh[0] + (look || 0) * 4, hy = sh[1] - 28;
  c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 19, 0, TAU); c.fill();
  c.fillStyle = cap; c.beginPath(); c.arc(hx, hy - 4, 19, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(hx + (look || 0) * 16, hy - 5, 15, 5, 0, 0, TAU); c.fill();
  if (look) { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(hx + look * 9, hy + 2, 2.5, 0, TAU); c.fill(); }
  bbLimb(c, sh[0] + 8, sh[1] + 6, hF[0], hF[1], 34, 34, P.eF || 1, 13, skin);
  c.restore();
}
defGame({
  id: 'baseball', vcenter: true, name: 'Baseball', icon: '⚾', cat: 'duel', min: 2, max: 4, target: 2,
  grad: ['#5fbf5f', '#1f5f2f'],
  tag: 'Chacun son tour à la batte',
  how: 'Chacun son tour à la batte : 3 lancers par joueur et par manche. Le lanceur prend son élan, puis la balle arrive, rapide, lente ou piégeuse. Un cercle se resserre sur la zone de frappe : appuie quand il touche le rond jaune (il devient vert). Simple = 1 point, double = 2, triple = 3, coup de circuit = 4 ! Le meilleur total gagne la manche.',
  round(st) {
    st.order = st.players.map((p) => p.seat); st.ti = 0; st.k = 0; st.per = 3;
    st.players.forEach((p) => { p.pts = 0; p.last = ''; });
    this.pitch(st);
  },
  bat(st) { return st.players[st.order[st.ti]]; },
  pitch(st) {
    const ty = pick(['rapide', 'lente', 'piège']); st.ty = ty;
    st.T = ty === 'rapide' ? rnd(0.78, 0.88) : ty === 'lente' ? rnd(1.2, 1.4) : rnd(1.0, 1.15);
    st.wind = rnd(1.1, 1.6); st.bt = -st.wind; st.sw = -1; st.res = null; st.hit = null; st.done = 0;
    const b = this.bat(st); if (b.bot) b._at = Math.random() < [0, 0.15, 0.07, 0.03][b.bot] ? 99 : st.T + rnd(-1, 1) * [0, 0.2, 0.12, 0.06][b.bot];
  },
  prog(st, t) { const k = clamp(t / st.T, 0, 1.4); return st.ty === 'piège' ? (k < 0.5 ? k * 1.4 : 0.7 + (k - 0.5) * 0.6) : k; },
  update(st, dt, pr) {
    st.bt += dt;
    const b = this.bat(st);
    if (st.hit) { st.hit.t += dt; }
    if (st.done) { st.done -= dt; if (st.done <= 0) this.after(st); return; }
    if (b.bot && st.sw < 0 && st.bt >= b._at) pr.push(b.seat);
    for (const s of pr) {
      if (s !== b.seat || st.sw >= 0) continue;
      st.sw = st.bt; fx('swish');
      if (st.bt < st.T * 0.35) { st.sw = -1; continue; } // appui pendant l'élan ou tout au début : ignoré, on peut réessayer
      const e = st.bt - st.T, ae = Math.abs(e);
      const pts = ae < 0.06 ? 4 : ae < 0.1 ? 3 : ae < 0.15 ? 2 : ae < 0.24 ? 1 : 0;
      if (pts) {
        b.pts += pts; b.last = ['', 'Simple', 'Double', 'Triple', 'CIRCUIT !'][pts]; st.res = b.last;
        // trajectoire : en avance = tirée à gauche, en retard = à droite ; plus c'est juste, plus c'est loin
        st.hit = { t: 0, a: clamp(-e * 9, -0.9, 0.9), d: [0, 330, 470, 600, 820][pts], h: [0, 120, 200, 260, 380][pts], pts };
        fx(pts >= 4 ? 'goal' : 'hit'); if (pts >= 4) { fx('cheer'); try { navigator.vibrate && navigator.vibrate(60); } catch (x) {} }
        st.done = pts >= 4 ? 2.6 : 2;
      } else { b.last = 'Raté'; st.res = 'Strike !'; st.done = 1.5; }
      return;
    }
    if (st.sw < 0 && st.bt > st.T + 0.4) { b.last = 'Strike'; st.res = 'Strike !'; st.done = 1.3; fx('knock'); }
  },
  after(st) {
    st.k++;
    if (st.k >= st.per) { st.k = 0; st.ti++; }
    if (st.ti >= st.order.length) {
      const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return;
    }
    this.pitch(st);
  },
  draw(c, st) {
    c.fillStyle = '#2f7d3a'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    if (!st.order) return;
    const b = this.bat(st), rot = viewRot(b.seat);
    c.save(); c.translate(500, 500); c.rotate(rot); c.translate(-500, -500);
    // terrain en perspective : herbe rayée, losange, monticule, gradins
    c.fillStyle = '#1d3b5a'; c.fillRect(-300, -300, 1600, 330);
    for (let i = 0; i < 40; i++) { c.fillStyle = ['#e85a5a', '#ffd84a', '#5ab0ff', '#ffffff'][i % 4]; c.beginPath(); c.arc(-200 + i * 36, 10 - (i % 3) * 14, 9, 0, TAU); c.fill(); }
    c.fillStyle = '#25632f'; c.fillRect(-300, 30, 1600, 30);
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#3a9447' : '#348a40'; c.beginPath(); c.moveTo(-300, 60 + i * 80); c.lineTo(1300, 60 + i * 80); c.lineTo(1300, 140 + i * 80); c.lineTo(-300, 140 + i * 80); c.fill(); }
    c.fillStyle = '#c99a5b'; c.beginPath(); c.moveTo(500, 860); c.lineTo(860, 560); c.lineTo(500, 330); c.lineTo(140, 560); c.closePath(); c.fill();
    c.fillStyle = '#3f9a4b'; c.beginPath(); c.moveTo(500, 770); c.lineTo(740, 565); c.lineTo(500, 405); c.lineTo(260, 565); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(500, 860); c.lineTo(1100, 360); c.moveTo(500, 860); c.lineTo(-100, 360); c.stroke();
    for (const [bx, by] of [[860, 560], [500, 330], [140, 560]]) { c.fillStyle = '#fff'; c.fillRect(bx - 14, by - 8, 28, 16); }
    c.fillStyle = '#b8874c'; c.beginPath(); c.ellipse(BB_MOUND[0], BB_MOUND[1] + 30, 70, 22, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(470, 800); c.lineTo(530, 800); c.lineTo(530, 812); c.lineTo(500, 826); c.lineTo(470, 812); c.closePath(); c.fill();
    // lanceur (de face, au loin) : élan, jambe levée, bras armé puis lancer
    const ph = st.bt + st.wind, W = st.wind, skin2 = '#d9a57d';
    let P;
    if (ph < W * 0.55) { const k = ph / (W * 0.55); P = { hip: [0, -92], sh: [0, -160], hB: [-14, -150], hF: [14, -150], fB: [-18, 0], fF: [22, -k * 55], kF: 1, jersey: '#e8e8e8', pants: '#e8e8e8', cap: '#1d3b8a', skin: skin2 }; }
    else if (ph < W) { const k = (ph - W * 0.55) / (W * 0.45); P = { hip: [0, -88], sh: [0, -156], hB: [-30, -150 + k * 20], hF: [40 + k * 20, -170 - k * 40], fB: [-18, 0], fF: [22 - k * 10, -55 + k * 55], kF: 1, jersey: '#e8e8e8', pants: '#e8e8e8', cap: '#1d3b8a', skin: skin2, eF: -1 }; }
    else { const k = clamp((ph - W) / 0.3, 0, 1); P = { hip: [0, -84], sh: [-6 * k, -150 + 14 * k], hB: [-40, -130], hF: [-20 - 20 * k, -120 + 70 * k], fB: [-26, 0], fF: [26, 0], jersey: '#e8e8e8', pants: '#e8e8e8', cap: '#1d3b8a', skin: skin2 }; }
    bbPerson(c, BB_MOUND[0], BB_MOUND[1] + 30, 0.62, P, 0);
    // balle
    if (st.bt >= 0 && !st.hit && st.bt < st.T + 0.4) {
      const k = this.prog(st, st.bt), y = BB_MOUND[1] - 40 + k * (BB_PLATE[1] - 30 - (BB_MOUND[1] - 40)), r = 10 + k * 16;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(500, BB_MOUND[1] + 30 + k * 420, r, r * 0.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(500 + Math.sin(k * 9) * (st.ty === 'piège' ? 10 : 0), y, r, 0, TAU); c.fill(); c.strokeStyle = '#d33'; c.lineWidth = 2; c.beginPath(); c.arc(500, y, r * 0.7, -0.6, 0.6); c.stroke();
    }
    // repère : un cercle se resserre sur la zone de frappe ; il devient vert quand c'est le moment
    if (st.bt >= 0 && !st.hit && st.sw < 0 && st.bt < st.T + 0.3) {
      const rem = st.T - st.bt, zx = 500, zy = BB_PLATE[1] - 30, rr2 = 32 + Math.max(0, rem) * 200, good = Math.abs(rem) < 0.1;
      c.strokeStyle = good ? '#3fe07f' : 'rgba(255,255,255,.85)'; c.lineWidth = good ? 10 : 6; c.beginPath(); c.arc(zx, zy, rr2, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,216,74,.9)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.arc(zx, zy, 32, 0, TAU); c.stroke(); c.setLineDash([]);
    }
    // balle frappée : s'envole vers le champ
    if (st.hit) {
      const h = st.hit, k = clamp(h.t / 1.2, 0, 1), sx = 500 + Math.sin(h.a) * h.d * k, sy = BB_PLATE[1] - 40 - Math.cos(h.a) * h.d * k, z = Math.sin(k * Math.PI) * h.h, r = 20 - 12 * k;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sx, sy, r, r * 0.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(sx, sy - z, r, 0, TAU); c.fill();
      if (h.pts >= 4 && h.t > 1) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr2 = (h.t - 1) * 260; c.fillStyle = ['#ffd84a', '#ff5a5a', '#5ab0ff', '#fff'][i % 4]; c.beginPath(); c.arc(500 + Math.cos(a) * rr2, 160 + Math.sin(a) * rr2 * 0.6, 9, 0, TAU); c.fill(); }
    }
    // receveur accroupi
    bbPerson(c, 610, 960, 0.85, { hip: [-6, -48], sh: [-14, -110], hB: [-40, -70], hF: [-50, -100], fB: [-30, 0], fF: [26, 0], kB: 1, kF: -1, jersey: '#444c5a', pants: '#2b313b', cap: '#20242c', skin: '#c78b5f' }, -1);
    c.fillStyle = '#7a4a24'; c.beginPath(); c.arc(610 - 50 * 0.85, 960 - 100 * 0.85, 15, 0, TAU); c.fill();
    // batteur (de profil, face au marbre) : garde, élan, frappe, accompagnement
    const col = SEATS[b.seat], sk = BB_SKIN[b.seat];
    let sw = st.sw >= 0 ? clamp((st.bt - st.sw) / 0.22, 0, 1) : 0;
    const wig = st.sw < 0 ? Math.sin((st.time || 0) * 4) * 4 : 0;
    const hands = sw < 1 ? [-46 + sw * 120, -140 + Math.sin(sw * Math.PI) * 50] : [60 - Math.min(1, (st.bt - st.sw - 0.22) / 0.2) * 70, -150];
    const ang = -2.2 + sw * 3.1 + (sw >= 1 ? 0.9 : 0) + wig * 0.01;
    const BX = 405, BY = 820;
    bbPerson(c, BX, BY, 1.05, { hip: [sw * 6, -92], sh: [-6 + sw * 16, -158], hB: [hands[0] - 6, hands[1] + 4], hF: hands, fB: [-34, 0], fF: [34, 0], kB: -1, kF: -1, jersey: col.c, pants: '#f2f2f2', cap: col.d, skin: sk, eB: 1, eF: 1 }, 1);
    // batte
    const hx = BX + hands[0] * 1.05, hy = BY + hands[1] * 1.05;
    c.strokeStyle = '#c8955a'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(ang) * 120, hy + Math.sin(ang) * 120); c.stroke();
    c.lineWidth = 16; c.beginPath(); c.moveTo(hx + Math.cos(ang) * 70, hy + Math.sin(ang) * 70); c.lineTo(hx + Math.cos(ang) * 118, hy + Math.sin(ang) * 118); c.stroke();
    emoji(c, b.bot ? '🤖' : b.emo, BX - 80, BY - 230, 46, 0);
    c.restore();
    // textes (tournés vers le batteur)
    if (st.phase === 'play') {
      c.save(); c.translate(500, 500); c.rotate(rot);
      c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.55)'; c.fillStyle = '#fff';
      const t1 = (b.bot ? '🤖 ' : b.emo + ' ') + b.name + ' à la batte · lancer ' + (st.k + 1) + '/' + st.per;
      c.strokeText(t1, 0, -440); c.fillText(t1, 0, -440);
      const t2 = st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.pts).join('   ');
      c.font = `800 30px ${FONT}`; c.strokeText(t2, 0, -395); c.fillText(t2, 0, -395);
      if (st.res) { c.font = `900 ${st.res === 'CIRCUIT !' ? 84 : 64}px ${FONT}`; c.fillStyle = st.res === 'Strike !' || st.res === 'Trop tôt !' ? '#ff6b6b' : '#ffd84a'; c.strokeText(st.res, 0, -150); c.fillText(st.res, 0, -150); }
      else if (st.bt < 0 && st.bt > -0.6) { c.font = `800 30px ${FONT}`; c.fillStyle = '#ffd84a'; c.strokeText(st.ty === 'rapide' ? 'Ça va vite…' : st.ty === 'lente' ? 'Balle lente…' : 'Attention, piège !', 0, -150); c.fillText(st.ty === 'rapide' ? 'Ça va vite…' : st.ty === 'lente' ? 'Balle lente…' : 'Attention, piège !', 0, -150); }
      c.restore();
    }
  },
});

/* ---------- COFFRE-FORT ---------- */
defGame({
  id: 'coffre', vcenter: true, name: 'Coffre-fort', icon: '🔐', cat: 'duel', min: 2, max: 4, target: 2, input: 'stick',
  grad: ['#9aa5b1', '#3b4450'],
  tag: 'Trouve la combinaison',
  how: 'Fais tourner la molette de ton coffre avec ton stick (fais le tour lentement). Quand le voyant passe au VERT, ne bouge plus : le cran se débloque. Trouve les 3 crans avant les autres !',
  round(st) { st.players.forEach((p) => { p.code = [rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)]; p.k = 0; p.d = rnd(0, TAU); p.hold = 0; p._sp = rnd(0.6, 1.0) * (Math.random() < 0.5 ? 1 : -1); }); },
  update(st, dt, pr, held, taps, sticks) {
    for (const p of st.players) {
      if (p.bot) { const e = Math.abs(angDiff(p.code[p.k], p.d)); if (e > 0.05) p.d += p._sp * [0, 0.8, 1.1, 1.4][p.bot] * dt * (e < 0.3 ? 0.35 : 1); }
      else { const s = sticks[p.seat]; if (s.m > 0.5) p.d = Math.atan2(s.y, s.x); }
      const e = Math.abs(angDiff(p.code[p.k], p.d));
      if (e < 0.07) { p.hold += dt; if (Math.floor(p.hold * 10) !== Math.floor((p.hold - dt) * 10)) fx('click'); if (p.hold >= 0.7) { p.k++; p.hold = 0; fx('clang'); if (p.k >= 3) { win(st, [p.seat], pname(st, p.seat) + ' ouvre son coffre !', 2.2); fx('say:Clac !'); return; } } }
      else p.hold = 0;
    }
  },
  draw(c, st) {
    bgGrad(c, '#4a535e', '#1b1f24');
    for (const p of st.players) {
      if (!p.code) continue;
      const [x, y] = anchor(p.seat, 0.33), e = Math.abs(angDiff(p.code[Math.min(2, p.k)], p.d));
      c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x - 147, y - 145, 310, 310, 30); c.fill();
      { const g = c.createLinearGradient(x - 155, y - 155, x + 155, y + 155); g.addColorStop(0, '#a9b3bf'); g.addColorStop(0.5, '#7d8793'); g.addColorStop(1, '#565f6a'); c.fillStyle = g; rr(c, x - 155, y - 155, 310, 310, 30); c.fill(); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; for (let k = -150; k < 150; k += 5) { c.beginPath(); c.moveTo(x - 150, y + k); c.lineTo(x + 150, y + k); c.stroke(); } }
      for (const [dx, dy] of [[-130, -130], [130, -130], [-130, 130], [130, 130]]) token3d(c, x + dx, y + dy, 9, '#c9d2dc', '#4a525c', { ridges: false });
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; rr(c, x - 155, y - 155, 310, 310, 30); c.stroke();
      c.fillStyle = '#2b3138'; c.beginPath(); c.arc(x, y, 120, 0, TAU); c.fill();
      c.strokeStyle = '#cfd6de'; c.lineWidth = 4; for (let i = 0; i < 40; i++) { const a = i * TAU / 40; c.beginPath(); c.moveTo(x + Math.cos(a) * 105, y + Math.sin(a) * 105); c.lineTo(x + Math.cos(a) * (i % 5 ? 113 : 120), y + Math.sin(a) * (i % 5 ? 113 : 120)); c.stroke(); }
      c.fillStyle = '#e8edf2'; c.beginPath(); c.arc(x, y, 70, 0, TAU); c.fill();
      c.strokeStyle = '#d62d3a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(p.d) * 95, y + Math.sin(p.d) * 95); c.stroke();
      const lc = e < 0.07 ? '#3fe07f' : e < 0.3 ? '#ffb12b' : '#ff3b47';
      c.fillStyle = lc; c.shadowColor = lc; c.shadowBlur = 25; c.beginPath(); c.arc(x + (BC[p.seat][0] ? -135 : 135), y + (BC[p.seat][1] ? -135 : 135), 22, 0, TAU); c.fill(); c.shadowBlur = 0;
      for (let i = 0; i < 3; i++) { c.fillStyle = i < p.k ? '#3fe07f' : '#2b3138'; c.beginPath(); c.arc(x - 40 + i * 40, y + (BC[p.seat][1] ? 150 : -150), 14, 0, TAU); c.fill(); }
      emoji(c, p.bot ? '🤖' : p.emo, x, y, 60, viewRot(p.seat));
    }
  },
});

/* ---------- BOMBE DE SODA ---------- */
defGame({
  id: 'soda', vcenter: true, name: 'Bombe de soda', icon: '🥤', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#ff6b9a', '#6b2bd6'],
  tag: 'Secoue… mais pas trop',
  how: 'Chacun son tour, secoue la bouteille en appuyant au moins 3 fois sur ton bouton, puis arrête-toi pour la passer au suivant. Plus elle tremble, plus elle est prête à exploser. Celui qui la fait exploser perd : les autres marquent !',
  round(st) { st.P = 0; st.X = rnd(0.5, 1.0); st.turn = st.round % st.players.length; st.n = 0; st.idle = 0; st.boom = 0; st._bt = rnd(0.3, 0.6); st.players.forEach((p) => (p._want = undefined)); },
  update(st, dt, pr) {
    const cur = st.players[st.turn];
    st.idle += dt;
    if (cur.bot) {
      if (cur._want === undefined) { const guess = st.P + rnd(-0.1, 0.1); cur._want = 3 + (guess < 0.35 ? ri(1, 4) : guess < 0.55 ? ri(0, 2) : Math.random() < [0, 0.5, 0.25, 0.1][cur.bot] ? 1 : 0); }
      st._bt -= dt; if (st._bt <= 0 && st.n < cur._want) { pr.push(cur.seat); st._bt = rnd(0.25, 0.45); }
    }
    if (st.n < 3 && st.idle > 5) pr.push(cur.seat);
    for (const s of pr) {
      if (s !== cur.seat) continue;
      st.P += rnd(0.025, 0.08); st.n++; st.idle = 0; fx('fizz');
      if (st.P >= st.X) { st.boom = 1; fx('boom'); const others = st.players.filter((p) => p.seat !== s).map((p) => p.seat); win(st, others, '💥 ' + pname(st, s) + ' a tout fait exploser !', 2.4); return; }
    }
    if (st.n >= 3 && st.idle > 1.3) { cur._want = undefined; st.turn = (st.turn + 1) % st.players.length; st.n = 0; st.idle = 0; st._bt = rnd(0.4, 0.8); fx('pop'); }
  },
  draw(c, st) {
    bgGrad(c, '#3d1d6b', '#150a2b');
    { const g = c.createRadialGradient(500, 560, 20, 500, 560, 420); g.addColorStop(0, 'rgba(120,255,180,.18)'); g.addColorStop(1, 'rgba(120,255,180,0)'); c.fillStyle = g; c.fillRect(0, 0, 1000, 1000); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(500, 712, 150, 26, 0, 0, TAU); c.fill(); }
    const P = st.P || 0, w = Math.sin(st.time * (20 + P * 40)) * P * 22 * (st.idle < 0.3 ? 1.6 : 1);
    c.save(); c.translate(500 + w, 520); c.rotate(w * 0.004);
    if (st.boom) { emoji(c, '💥', 0, 0, 320); c.restore(); }
    else {
      const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#2f9e5b'); g.addColorStop(0.5, '#6ee7a0'); g.addColorStop(1, '#2f9e5b');
      c.fillStyle = g; rr(c, -90, -150, 180, 330, 50); c.fill(); c.fillRect(-40, -230, 80, 100);
      c.fillStyle = '#e5484d'; rr(c, -48, -262, 96, 40, 10); c.fill();
      c.fillStyle = '#fff'; rr(c, -90, -40, 180, 80, 4); c.fill(); c.fillStyle = '#e5484d'; c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SODA', 0, 2);
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < Math.floor(P * 30); i++) { const bx = Math.sin(i * 12.9 + st.time * 3) * 70, by = 160 - ((i * 37 + st.time * 120) % 300); c.beginPath(); c.arc(bx, by, 6, 0, TAU); c.fill(); }
      c.restore();
    }
    if (st.players && st.phase === 'play') {
      const cur = st.players[st.turn];
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.n < 3 ? ' : secoue encore ' + (3 - st.n) + ' fois' : ' : encore ? ou attends'), -420, 36, SEATS[cur.seat].c, { single: true });
    }
    if (st.players) for (const p of st.players) seatToken(c, st, p, 0.12, 60, st.phase === 'play' && p.seat === st.turn ? '🫨' : null);
  },
});
