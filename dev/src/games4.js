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
function centerDisc(c, col, r) { c.fillStyle = col; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 22; c.beginPath(); c.arc(500, 500, r || 220, 0, TAU); c.fill(); c.shadowBlur = 0; }
function seatToken(c, st, p, t, sz, emo) {
  const [x, y] = anchor(p.seat, t);
  c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, sz, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  emoji(c, emo || (p.bot ? '🤖' : p.emo), x, y, sz * 1.15, viewRot(p.seat));
  return [x, y];
}
function seatText(c, p, t, txt, size, col) {
  const [x, y] = anchor(p.seat, t);
  c.save(); c.translate(x, y); c.rotate(viewRot(p.seat)); c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.18; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(txt, 0, 0); c.fillStyle = col || '#fff'; c.fillText(txt, 0, 0); c.restore();
}

/* ---------- TÉLÉPHONE ---------- */
const TEL_DECOY = [['⏰', 'DRIIIIN ?', 'alarm', 'Réveil !'], ['🔔', 'DING DONG', 'bell', 'Sonnette !'], ['🐓', 'COCORICO', 'n6', 'Cocorico !'], ['🦆', 'COIN COIN', 'pop', 'Coin coin !'], ['🚒', 'PIN PON', 'n4', 'Pin pon !'], ['📻', 'TUT TUT', 'tick', 'Radio !'], ['🍳', 'TIC TIC', 'click', 'Minuteur !']];
defGame({
  id: 'tel', name: 'Téléphone', icon: '☎️', cat: 'duel', min: 2, max: 4, target: 5,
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

/* ---------- TRAITE DE VACHE ---------- */
defGame({
  id: 'traite', name: 'Traite de vache', icon: '🐄', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#9be15d', '#4d8b31'],
  tag: 'Le bon rythme',
  how: 'Appuie et lâche en rythme, comme pour traire une vache : une pression ni trop courte ni trop longue (environ un quart de seconde) donne le plus de lait. Taper comme un fou ne marche pas ! Le seau le plus plein au bout de 15 secondes gagne.',
  round(st) { st.t = 15; st.players.forEach((p) => { p.milk = 0; p.h = 0; p.sq = 0; p.q = 0; p._ph = 0; p._w = rnd(0.2, 0.5); }); },
  update(st, dt, pr, held) {
    st.t -= dt;
    for (const p of st.players) {
      let h = held[p.seat];
      if (p.bot) {
        p._w -= dt;
        if (p._ph === 0 && p._w <= 0) { p._ph = 1; p._w = 0.25 + rnd(-1, 1) * [0, 0.13, 0.07, 0.03][p.bot]; }
        else if (p._ph === 1 && p._w <= 0) { p._ph = 0; p._w = rnd(0.1, 0.2); }
        h = p._ph;
      }
      p.sq = Math.max(0, p.sq - dt);
      if (h) { p.h += dt; if (p.h > 1.2 && p.h - dt <= 1.2) fx('moo'); }
      else if (p.h > 0) {
        const q = p.h < 0.08 ? 0.15 : p.h > 0.6 ? 0.2 : Math.max(0.2, 1 - Math.abs(p.h - 0.25) / 0.3);
        p.milk += q * 6; p.q = q; p.sq = 0.3; p.h = 0; fx('squirt');
      }
    }
    if (st.t <= 0) {
      const best = Math.max(...st.players.map((p) => p.milk)), ws = st.players.filter((p) => p.milk === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + (best / 10).toFixed(1) + ' L de lait !' : 'Égalité !', 2.2);
    }
  },
  draw(c, st) {
    bgGrad(c, '#bfe58f', '#6aa84f');
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 470, 1000, 12);
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.33), rot = viewRot(p.seat);
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.85, 0.85);
      emoji(c, '🐄', 0, -70, 130, 0);
      const lvl = clamp((p.milk || 0) / 160, 0, 1);
      c.fillStyle = '#8a95a8'; c.beginPath(); c.moveTo(-70, 30); c.lineTo(70, 30); c.lineTo(56, 150); c.lineTo(-56, 150); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.moveTo(-66, 34); c.lineTo(66, 34); c.lineTo(53, 146); c.lineTo(-53, 146); c.closePath(); c.clip();
      c.fillStyle = '#fffdf6'; c.fillRect(-80, 146 - lvl * 112, 160, lvl * 112 + 4); c.restore();
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 8; c.beginPath(); c.moveTo(-70, 30); c.lineTo(70, 30); c.lineTo(56, 150); c.lineTo(-56, 150); c.closePath(); c.stroke();
      if (p.sq > 0) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 30 + (0.3 - p.sq) * 200); c.stroke(); }
      c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#0006'; c.lineWidth = 6;
      const tx = ((p.milk || 0) / 10).toFixed(1) + ' L'; c.strokeText(tx, 0, 190); c.fillText(tx, 0, 190);
      if (p.sq > 0) { c.fillStyle = p.q > 0.8 ? '#ffd84a' : '#fff'; c.font = `900 30px ${FONT}`; c.fillText(p.q > 0.8 ? 'Parfait !' : p.q < 0.3 ? 'Raté' : 'Bien', 0, -150); }
      c.restore();
    }
    if (st.t !== undefined) say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)), 0, 60, '#fff', { box: 'rgba(0,0,0,.35)' });
  },
});

/* ---------- CONCOURS DE MANGEURS ---------- */
defGame({
  id: 'mangeurs', name: 'Concours de mangeurs', icon: '🌭', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#ffb347', '#d4502b'],
  tag: 'Mange vite, gare au piment',
  how: 'Tape vite pour croquer : 3 bouchées par hot-dog. Mais si un PIMENT 🌶️ arrive dans ton assiette, ne tape surtout pas : attends qu’il parte ! Celui qui a mangé le plus de hot-dogs en 12 secondes gagne.',
  round(st) { st.t = 12; st.players.forEach((p) => { p.food = '🌭'; p.b = 0; p.n = 0; p.stun = 0; p.pt = 0; p._nt = rnd(0.1, 0.3); }); },
  serve(p) { if (Math.random() < 0.18) { p.food = '🌶️'; p.pt = rnd(0.9, 1.4); } else p.food = pick(['🌭', '🌭', '🍔', '🌮', '🍩']); p.b = 0; },
  update(st, dt, pr) {
    st.t -= dt;
    for (const p of st.players) {
      p.stun = Math.max(0, p.stun - dt);
      if (p.food === '🌶️') { p.pt -= dt; if (p.pt <= 0) this.serve(p); }
      if (!p.bot) continue;
      p._nt -= dt; if (p._nt > 0) continue; p._nt = 1 / [0, 5, 7, 9][p.bot] * rnd(0.7, 1.3);
      if (p.food !== '🌶️' || Math.random() < [0, 0.25, 0.1, 0.03][p.bot] * (p.pt < 0.8 ? 1 : 0.3)) pr.push(p.seat);
    }
    for (const s of pr) {
      const p = st.players[s]; if (p.stun > 0) continue;
      if (p.food === '🌶️') { p.stun = 1.6; fx('bad'); this.serve(p); continue; }
      p.b++; fx('chomp'); if (p.b >= 3) { p.n++; fx('pop'); this.serve(p); }
    }
    if (st.t <= 0) {
      const best = Math.max(...st.players.map((p) => p.n)), ws = st.players.filter((p) => p.n === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' a avalé ' + best + ' plats !' : 'Égalité !', 2.2);
    }
  },
  draw(c, st) {
    bgGrad(c, '#fff3d6', '#f2c27a');
    c.fillStyle = 'rgba(214,80,43,.12)'; for (let i = 0; i < 1000; i += 100) { c.fillRect(i, 0, 50, 1000); }
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.31), rot = viewRot(p.seat);
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.85, 0.85);
      c.fillStyle = '#fff'; c.shadowColor = '#0003'; c.shadowBlur = 14; c.beginPath(); c.ellipse(0, 0, 150, 110, 0, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.lineWidth = 10; c.strokeStyle = SEATS[p.seat].c; c.stroke();
      if (p.food) {
        c.save(); c.beginPath(); c.rect(-150, -110, 300 - (p.b || 0) * 70, 220); c.clip();
        emoji(c, p.food, 0, 0, p.food === '🌶️' ? 150 : 130, p.food === '🌶️' ? Math.sin(st.time * 20) * 0.2 : 0); c.restore();
      }
      if (p.stun > 0) emoji(c, '🥵', 0, -140, 80, 0);
      c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#7a2e12'; c.fillText('🍽️ ' + (p.n || 0), 0, 160);
      c.restore();
    }
    if (st.t !== undefined) say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)), 0, 60, '#fff', { box: 'rgba(120,40,10,.55)' });
  },
});

/* ---------- SAMOURAÏ ---------- */
defGame({
  id: 'samourai', name: 'Samouraï', icon: '⚔️', cat: 'duel', min: 2, max: 4, target: 3,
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
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 3; for (let i = 0; i < 1000; i += 125) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1000); c.stroke(); }
    centerDisc(c, '#f6efe2', 230);
    emoji(c, '🥷', 500, 540, 170);
    let ang = -0.2;
    if (st.a === 'raise') ang = -1.9 + Math.sin(st.time * 8) * 0.05;
    else if (st.a === 'feint') ang = -1.9 + Math.sin(clamp(1 - st.at / 0.8, 0, 1) * Math.PI) * 0.9;
    else if (st.a === 'strike') ang = -1.9 + (1 - st.at / st.win0) * 2.2;
    c.save(); c.translate(500, 470); c.rotate(ang * (st.dir || 1));
    c.strokeStyle = '#e8ecf5'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -200); c.stroke();
    c.strokeStyle = '#7a4b2a'; c.lineWidth = 20; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, 60); c.stroke(); c.restore();
    if (st.a === 'strike') say(c, 'MAINTENANT !', 300, 56, '#ffd84a');
    if (st.out) for (const p of st.players) seatToken(c, st, p, 0.18, 70, st.out[p.seat] ? '😵' : st.ok[p.seat] ? '👏' : null);
  },
});

/* ---------- DRAPEAUX ---------- */
defGame({
  id: 'drapeaux', name: 'Drapeaux', icon: '🚩', cat: 'duel', min: 2, max: 4, target: 3, input: 'stick',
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
    bgGrad(c, '#f7f4ee', '#dcd3c3');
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
  id: 'boxe', name: 'Boxe', icon: '🥊', cat: 'duel', min: 2, max: 4, target: 7, input: 'stick',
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
    c.strokeStyle = '#d9d9d9'; c.lineWidth = 8; for (const k of [60, 90, 120]) { c.strokeRect(k, k, 1000 - 2 * k, 1000 - 2 * k); }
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
  id: 'compte', name: 'Compte les billes', icon: '🔢', cat: 'duel', min: 2, max: 4, target: 3,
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
    c.fillStyle = '#a0704a'; rr(c, 300, 500, 400, 220, 18); c.fill(); c.fillStyle = '#7a4f2e'; c.fillRect(300, 500, 400, 30);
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

/* ---------- BASEBALL ---------- */
defGame({
  id: 'baseball', name: 'Baseball', icon: '⚾', cat: 'duel', min: 2, max: 4, target: 2,
  grad: ['#5fbf5f', '#1f5f2f'],
  tag: 'Frappe au bon moment',
  how: 'Le lanceur envoie 5 balles, rapides, lentes ou piégeuses. Tout le monde frappe en même temps : appuie pile quand la balle arrive sur le marbre ⬜. Coup de circuit = 4 points ! Le meilleur total gagne la manche.',
  round(st) { st.k = 0; st.players.forEach((p) => { p.pts = 0; p.last = ''; }); this.pitch(st); },
  pitch(st) {
    const ty = pick(['rapide', 'lente', 'piège']); st.ty = ty;
    st.T = ty === 'rapide' ? rnd(0.5, 0.65) : ty === 'lente' ? rnd(1.0, 1.2) : rnd(0.8, 0.95);
    st.wind = rnd(0.8, 1.5); st.bt = -st.wind; st.sw = [0, 0, 0, 0]; st.done = false;
    for (const p of st.players) if (p.bot) p._at = st.T + rnd(-1, 1) * [0, 0.13, 0.08, 0.04][p.bot];
  },
  prog(st, t) { const k = clamp(t / st.T, 0, 1.3); return st.ty === 'piège' ? (k < 0.5 ? k * 1.4 : 0.7 + (k - 0.5) * 0.6) : k; },
  update(st, dt, pr) {
    st.bt += dt;
    if (st.bt < 0) { if (pr.length) for (const s of pr) if (!st.sw[s]) { st.sw[s] = 1; st.players[s].last = 'Trop tôt'; fx('bad'); } return; }
    for (const p of st.players) if (p.bot && !st.sw[p.seat] && st.bt >= p._at) pr.push(p.seat);
    for (const s of pr) {
      if (st.sw[s]) continue; st.sw[s] = 1;
      const e = Math.abs(st.bt - st.T), p = st.players[s];
      const pts = e < 0.035 ? 4 : e < 0.07 ? 3 : e < 0.11 ? 2 : e < 0.17 ? 1 : 0;
      p.pts += pts; p.last = ['Raté', 'Simple', 'Double', 'Triple', 'CIRCUIT !'][pts]; fx(pts >= 4 ? 'goal' : pts ? 'hit' : 'swish');
    }
    if (st.bt > st.T + 0.6) {
      for (const p of st.players) if (!st.sw[p.seat]) p.last = 'Strike';
      st.k++;
      if (st.k >= 5) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.4); return; }
      this.pitch(st);
    }
  },
  draw(c, st) {
    bgGrad(c, '#58b558', '#2a7a3a');
    c.fillStyle = '#c99a5b'; c.save(); c.translate(500, 560); c.rotate(Math.PI / 4); c.fillRect(-230, -230, 460, 460); c.restore();
    c.fillStyle = '#5fbf5f'; c.save(); c.translate(500, 560); c.rotate(Math.PI / 4); c.fillRect(-170, -170, 340, 340); c.restore();
    c.fillStyle = '#c99a5b'; c.beginPath(); c.arc(500, 300, 46, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(470, 800); c.lineTo(530, 800); c.lineTo(530, 820); c.lineTo(500, 845); c.lineTo(470, 820); c.closePath(); c.fill();
    emoji(c, '🧢', 500, 270, 70);
    if (st.T && st.bt !== undefined) {
      if (st.bt >= 0 && st.bt < st.T + 0.6) { const k = this.prog(st, st.bt), y = 300 + k * 515; emoji(c, '⚾', 500, y, 46 + k * 30); }
      if (st.phase === 'play') say(c, 'Balle ' + Math.min(5, (st.k || 0) + 1) + '/5', -440, 40, '#fff', { single: true });
    }
    for (const p of st.players) { seatToken(c, st, p, 0.1, 54, st.sw && st.sw[p.seat] ? '🏏' : null); seatText(c, p, 0.24, (p.pts || 0) + ' pts', 40, '#fff'); if (p.last) seatText(c, p, 0.3, p.last, 32, '#ffd84a'); }
  },
});

/* ---------- COFFRE-FORT ---------- */
defGame({
  id: 'coffre', name: 'Coffre-fort', icon: '🔐', cat: 'duel', min: 2, max: 4, target: 2, input: 'stick',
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
      c.fillStyle = '#7d8793'; rr(c, x - 155, y - 155, 310, 310, 30); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.stroke();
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
  id: 'soda', name: 'Bombe de soda', icon: '🥤', cat: 'duel', min: 2, max: 4, target: 3,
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
