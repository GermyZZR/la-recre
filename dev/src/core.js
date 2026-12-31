'use strict';
/* ===== La Récré — moteur commun ===== */
const SEATS = [
  { c: '#ff5d73', d: '#a8283f', n: 'Rouge' },
  { c: '#4fa8ff', d: '#1f5fae', n: 'Bleu' },
  { c: '#3fd68a', d: '#178a52', n: 'Vert' },
  { c: '#ffc53d', d: '#b9860c', n: 'Jaune' },
];
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Coins : 0 bas-gauche, 1 haut-droite, 2 haut-gauche, 3 bas-droite
const BC = [[0, 1000], [1000, 0], [0, 0], [1000, 1000]];
const CORNER_ROT = [0, Math.PI, Math.PI, 0];
const OPP = [1, 0, 3, 2];
function anchor(seat, t) { const o = E.OY || 0, y = BC[seat][1] ? 1000 + o : -o; return [lerp(BC[seat][0], 500, t), lerp(y, 500, t)]; } // plateau centré : les coins s'étirent jusqu'aux bords de l'écran

const GAMES = [];
const GMAP = {};
function defGame(g) { g.min = g.min || 2; g.max = g.max || 4; g.input = g.input || 'button'; GAMES.push(g); GMAP[g.id] = g; }

/* ===== Sons ===== */
let AC = null, SOUND = true;
function au() { if (!AC) { const slow = typeof DB !== 'undefined' && (DB.perf === 'eco' || (DB.perf !== 'high' && DB.perfLvl > 0)); try { AC = new (window.AudioContext || window.webkitAudioContext)(slow ? { latencyHint: 'playback' } : undefined); } catch (e) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e2) { AC = null; } } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, slide) {
  const a = au(); if (!a || !SOUND) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
  g.gain.setValueAtTime(v || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v, hp) {
  const a = au(); if (!a || !SOUND) return;
  const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = hp || 1800; s.buffer = b; g.gain.value = v || 0.25;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}
const SFX = {
  tick: () => tone(620, 0.09, 'square', 0.07),
  go: () => { tone(880, 0.18, 'square', 0.09); tone(1320, 0.18, 'triangle', 0.06); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.12), i * 85)),
  big: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 110)),
  bad: () => tone(180, 0.28, 'sawtooth', 0.08, -90),
  hit: () => tone(260, 0.06, 'square', 0.08, -60),
  bounce: () => tone(540, 0.05, 'sine', 0.12),
  pop: () => tone(760, 0.07, 'triangle', 0.12, 300),
  flip: () => tone(1250, 0.035, 'triangle', 0.07),
  tap: () => tone(500, 0.03, 'square', 0.035),
  shot: () => noise(0.25, 0.35, 2500),
  boom: () => { noise(0.4, 0.3, 700); tone(120, 0.35, 'sine', 0.15, -60); },
  fall: () => tone(500, 0.5, 'sine', 0.12, -420),
  goal: () => { noise(0.3, 0.12, 4000); [659, 880, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'square', 0.07), i * 70)); },
};
function sayThen(t, cb) {
  let done = false; const go = () => { if (!done) { done = true; cb && cb(); } };
  E.ev.push('gsay:' + t);
  if (!SOUND || !window.speechSynthesis) { go(); return; }
  try {
    const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.1; u.pitch = 0.9;
    const v = speechSynthesis.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v;
    u.onstart = () => setTimeout(go, 60); u.onerror = go; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(go, 900);
  } catch (e) { go(); }
}
function speak(t) {
  if (!SOUND || !window.speechSynthesis) return;
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.05; u.pitch = 0.9; const v = speechSynthesis.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
function playSfx(n) { if (n.startsWith('gsay:')) { if (E.mode === 'guest') speak(n.slice(5)); return; } if (n.startsWith('say:')) return speak(n.slice(4)); const f = SFX[n]; if (f) try { f(); } catch (e) {} }

/* ===== État du moteur ===== */
const E = {
  g: null, st: null, mode: 'local', V: { rot: 0, mirror: false },
  held: [0, 0, 0, 0], presses: [], taps: [], ev: [], view: {}, raw: [], BW: 1000, BH: 1000,
  running: false, paused: false, mySeat: 0, onOver: null, lastT: 0, sendT: 0,
  cv: null, ctx: null, L: null, ptr: {},
  stick: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, m: 0 })), sb: [null, null, null, null], sendS: 0, flicks: [], drag: [null, null, null, null], tilt: null, touch: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, on: 0 })),
};
function fx(n) { E.ev.push(n); }
function pname(st, s) { const p = st.players[s]; return p.emo + ' ' + p.name; }
function alivePlayers(st) { return st.players.filter((p) => p.alive); }
function win(st, seats, label, dur, give) {
  if (give !== false) for (const s of seats) st.players[s].score++;
  try { if (E.g && typeof chalWin === 'function' && seats.some((s) => st.players[s] && !st.players[s].bot && (E.mode === 'local' || s === E.mySeat))) chalWin(E.g.id); } catch (e) {}
  st.phase = 'end'; st.pt = 0; st.banner = label || ''; st.endDur = dur || 1.9;
  st.bseat = seats.length === 1 ? seats[0] : -1;
  fx(seats.length ? 'win' : 'bad');
}

function newState(g, players) {
  const st = {
    id: g.id, players: players.map((p, i) => ({ seat: i, name: p.name, emo: p.emo, bot: p.bot || 0, score: 0, alive: 1 })),
    phase: g.noCount ? 'play' : 'count', pt: 0, time: 0, round: 0, target: g.target || 5, banner: '', endDur: 1.8, over: false, bseat: -1,
  };
  g.init && g.init(st);
  if (g.vcenter && !st.H) st.H = stretchH(g.noCorners ? 40 : undefined);
  g.round(st);
  return st;
}

function startEngine(g, st, mode, opts) {
  opts = opts || {};
  E.g = g; E.st = st; E.mode = mode; E.view = {}; E.held = [0, 0, 0, 0]; E.ptr = {};
  E.stick = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, m: 0 })); E.sb = [null, null, null, null]; E.flicks = []; E.raw = []; E.drag = [null, null, null, null]; E.touch = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, on: 0 })); E.presses = []; E.taps = []; E.ev = [];
  E.mySeat = opts.mySeat || 0; E.paused = false; E.running = true; E.onOver = opts.onOver || null;
  E.overDone = false;
  if (mode === 'local') {
    E.V = { rot: 0, mirror: st ? st.players.some((p) => (p.seat === 1 || p.seat === 2) && !p.bot) : false };
  } else {
    E.V = { rot: g.fixedView || g.orient === 'landscape' ? 0 : g.seatRot ? g.seatRot(E.mySeat) : CORNER_ROT[E.mySeat], mirror: false };
  }
  document.body.classList.add('playing');
  lockOrient(g);
  try { AU.duck = 0.75; musicPlay(musicFor(g)); auVolumes(); } catch (e) {}
  resize();
  E.lastT = performance.now();
  const id = (E.loopId = (E.loopId || 0) + 1);
  const run = (now) => { if (!E.running || E.loopId !== id) return; requestAnimationFrame(run); if (!E.xr) loop(now); }; /* en VR, c'est le casque qui cadence les images */
  requestAnimationFrame(run);
}
/* Pendant une partie, l'écran ne tourne plus (jeux à inclinaison, téléphone posé à plat…) */
function lockOrient(g) {
  const so = screen.orientation; if (!so || !so.lock) return;
  const phone = Math.min(screen.width || 0, screen.height || 0) < 600, cur = (so.type || '').startsWith('landscape') ? 'landscape' : 'portrait';
  const want = g.orient === 'landscape' ? 'landscape' : g.orient === 'any' || !phone ? cur : 'portrait'; /* téléphone : portrait imposé sauf jeux en paysage */
  const go = () => so.lock(so.type && so.type.startsWith(want) ? so.type : want).catch(() => {});
  const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!standalone && !document.fullscreenElement && document.documentElement.requestFullscreen && matchMedia('(pointer: coarse)').matches) {
    E.ownFs = true; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(go, go);
  } else go();
}
function stopEngine() { try { if (VR.s) VR.s.end(); } catch (e) {} PERF.t = 0; PERF.acc = 0; PERF.n = 0; if (window._recreReload) { setTimeout(() => location.reload(), 50); } try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {} try { if (E.ownFs && document.fullscreenElement) document.exitFullscreen(); } catch (e) {} E.ownFs = false; E.running = false; document.body.classList.remove('playing'); try { AU.duck = 1; musicPlay(menuStyle()); auVolumes(); } catch (e) {} }

function tick(dt) {
  const st = E.st, g = E.g;
  st.pt += dt; st.time += dt;
  if (st.phase === 'count') {
    const n = 3 - Math.floor(st.pt / 0.7);
    if (n !== st.lc) { st.lc = n; if (n > 0) fx('tick'); }
    if (st.pt >= 2.1) { st.phase = 'play'; st.pt = 0; fx('go'); }
    g.idle && g.idle(st, dt);
  } else if (st.phase === 'play') {
    g.update(st, dt, E.presses, E.held, E.taps, E.stick, E.flicks, E.touch, E.raw);
  } else if (st.phase === 'end') {
    g.idle && g.idle(st, dt);
    if (st.pt >= st.endDur) {
      const best = Math.max(...st.players.map((p) => p.score));
      if (st.over || best >= st.target) { st.phase = 'over'; st.pt = 0; }
      else {
        st.round++; st.players.forEach((p) => (p.alive = 1)); g.round(st);
        st.phase = g.quick || g.noCount ? 'play' : 'count'; st.pt = 0; st.lc = 9;
      }
    }
  }
  E.presses = []; E.taps = []; E.flicks = []; E.raw = [];
}

function ranking(st) {
  const arr = st.players.map((p) => ({ seat: p.seat, name: p.name, emo: p.emo, bot: p.bot, score: p.score }));
  arr.sort((a, b) => b.score - a.score);
  let place = 0;
  arr.forEach((r, i) => { if (i > 0 && r.score < arr[i - 1].score) place = i; r.place = place; });
  return arr;
}

/* ===== Performances : qualité graphique adaptée à l'appareil =====
   niveau 0 : pleine qualité ; 1 : résolution réduite, sans halos lumineux (shadowBlur, très coûteux) ; 2 : résolution minimale */
const PERF = { lvl: 0, acc: 0, n: 0, t: 0, good: 0 };
function perfMode() { return (typeof DB !== 'undefined' && DB.perf) || 'auto'; }
function perfApply() {
  const m = perfMode(); PERF.lvl = m === 'high' ? 0 : m === 'eco' ? 2 : clamp((typeof DB !== 'undefined' && DB.perfLvl) || 0, 0, 2);
  if (E.ctx) { if (PERF.lvl >= 1) Object.defineProperty(E.ctx, 'shadowBlur', { configurable: true, get() { return 0; }, set() {} }); else delete E.ctx.shadowBlur; }
  if (document.body) document.body.classList.toggle('eco', PERF.lvl >= 1);
  if (typeof auLite === 'function') auLite();
  resize();
}
function perfSample(raw) { /* en mode auto : si le jeu tourne sous ~40 images/s, on baisse la qualité ; s'il file à 60 longtemps, on la remonte */
  if (perfMode() !== 'auto' || !E.running || E.paused || document.hidden) return;
  PERF.t += raw; if (PERF.t < 1.5 || raw > 0.5) return; PERF.acc += raw; PERF.n++;
  if (PERF.acc < 2) return; const avg = PERF.acc / PERF.n; PERF.acc = 0; PERF.n = 0;
  if (avg > 1 / 40 && PERF.lvl < 2) { DB.perfLvl = PERF.lvl + 1; saveDB(); perfApply(); PERF.t = 0; PERF.good = 0; }
  else if (avg < 1 / 57 && PERF.lvl > 0) { if ((PERF.good += 2) >= 30) { DB.perfLvl = PERF.lvl - 1; saveDB(); perfApply(); PERF.t = 0; PERF.good = 0; } }
  else PERF.good = 0;
}
function loop(now) {
  try { gpFrame(); } catch (e) {}
  perfSample((now - E.lastT) / 1000);
  let dt = (now - E.lastT) / 1000; E.lastT = now;
  if (dt > 0.05) dt = 0.05;
  if (dt <= 0) { render(); return; }
  if (E.mode !== 'guest' && E.st && !E.paused && E.st.phase !== 'over') {
    KB.frame();
    tick(dt);
    if (E.ev.length) { E.ev.forEach(playSfx); }
    if (E.mode === 'host') {
      E.sendT += dt;
      if (E.sendT >= 1 / (E.g.netHz || 30) || E.ev.length || E.st.phase === 'over') {
        E.sendT = 0; netBroadcastState(E.st, E.ev);
      }
    }
    E.ev = [];
    if (E.st.phase === 'over' && !E.overDone) {
      E.overDone = true;
      const rk = ranking(E.st);
      setTimeout(() => E.onOver && E.onOver(rk), 150);
    }
  }
  if (E.mode === 'guest') KB.frame();
  render();
}

/* ===== Rendu ===== */
/* Hauteur de plateau adaptée à l'écran en portrait (largeur 1000) */
function stretchH(reserve, maxR) {
  const W = window.innerWidth, H = window.innerHeight;
  if (!(H > W * 1.08)) return 1000;
  // par défaut : bandes haut/bas pour les pastilles des joueurs
  return Math.round(1000 * clamp((H - (reserve === undefined ? 210 : reserve)) / (W - 12), 1, maxR || 1.9) / 10) * 10;
}
function resize() {
  const cv = E.cv; if (!cv) return;
  const dpr = E.xr ? 1 : Math.min(window.devicePixelRatio || 1, [2.5, 1.5, 1][PERF.lvl] || 2.5);
  const rw = E.xr ? E.xr.w : window.innerWidth, rh = E.xr ? E.xr.h : window.innerHeight, g = E.running ? E.g : null; /* en VR : image de taille fixe, affichée sur l'écran virtuel */
  const land = g && g.orient === 'landscape';
  E.rot90 = !!(land && rh > rw * 1.05);
  const W = E.rot90 ? rh : rw, H = E.rot90 ? rw : rh;
  let [BW, BH] = (g && g.board) || [1000, 1000];
  E.SY = 1;
  if (E.st && E.st.H) BH = E.st.H; // plateau réellement plus haut (choisi par l'hôte au début de la partie)
  if (g && g.views && E.mode !== 'local' && E.st && E.st.H) BH = E.LH = stretchH(16, 2.0); /* jeux de grilles en ligne : chacun joue sur sa propre grille, à la taille de son écran */
  if (g && g.stretch && !(E.st && E.st.H) && H > W * 1.08) { E.SY = clamp((H - 210) / (W - 12), 1, 1.9); BH = Math.round(1000 * E.SY); }
  if (g && g.fit) { const asp = W / H; BW = g.board[0]; BH = g.board[1]; if (asp > BW / BH) BW = Math.round(Math.min(BH * asp, BW * 1.5)); else BH = Math.round(Math.min(BW / asp, BH * 1.5)); } /* tout l'écran, quel que soit le format */
  E.BW = BW; E.BH = BH;
  E.FX = g && g.fit === 'center' ? (BW - g.board[0]) / 2 : 0; E.FY = g && g.fit === 'center' ? (BH - g.board[1]) / 2 : 0; /* jeu dessiné en 1600×900 au centre d'un écran plus grand */
  E.OY = g && g.vcenter && E.st && E.st.H ? (E.st.H - (g.board ? g.board[1] : 1000)) / 2 : 0; // plateau centré dans un écran plus haut
  cv.width = Math.round(rw * dpr); cv.height = Math.round(rh * dpr);
  cv.style.width = rw + 'px'; cv.style.height = rh + 'px';
  const m = Math.min(W, H), full = g && g.layout === 'full';
  let k;
  if (g && (g.fit || full)) k = Math.min(W / BW, H / BH); /* jeux plein écran : pas de marge perdue */
  else if (full || (g && g.stretch) || BH !== BW) k = Math.min((W - 12) / BW, (H - 12) / BH);
  else if (BW === BH) k = (m - 16) / BW;
  else k = Math.min((W - 16) / BW, (H - 16) / BH);
  const bw = BW * k, bh = BH * k, marg = (Math.max(W, H) - (W >= H ? bw : bh)) / 2;
  const R = clamp(Math.min(m * 0.15, Math.max(marg, 60) * 0.45), 44, 96);
  E.L = { W, H, rw, rh, dpr, k, bw, bh, S: Math.min(bw, bh), bx: (W - bw) / 2, by: (H - bh) / 2, R, land: W >= H };
}
function vpt(x, y) { return E.rot90 ? [y, E.L.rw - x] : [x, y]; }
function cornerXY(ci) {
  const { W, H, R } = E.L, p = R + 14;
  return [[p, H - p], [W - p, p], [p, p], [W - p, H - p]][ci];
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

function say(c, text, y, size, col, opts) {
  opts = opts || {};
  const V = E.V;
  const rots = V.mirror && !opts.single ? [0, Math.PI] : [-V.rot];
  if (rots.length === 2 && Math.abs(y) < size * 0.72) y = size * 0.72;
  c.save();
  c.font = `${opts.weight || 900} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const r of rots) {
    c.save(); c.translate(E.BW / 2, E.BH / 2 - (E.inDraw ? E.OY || 0 : 0)); c.rotate(r);
    if (opts.box) {
      const w = c.measureText(text).width + size * 1.1, h = size * 1.6;
      c.fillStyle = opts.box; rr(c, -w / 2, y - h / 2, w, h, h / 2); c.fill();
    }
    c.lineWidth = size * 0.16; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineJoin = 'round';
    if (!opts.noStroke) c.strokeText(text, 0, y);
    c.fillStyle = col || '#fff'; c.fillText(text, 0, y);
    c.restore();
  }
  c.restore();
}
const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Segoe UI", Roboto, system-ui, sans-serif';

function render() {
  if (E.st && E.st.H && E.BH !== E.st.H) resize();
  const c = E.ctx, L = E.L; if (!c || !L) return;
  const { W, H, dpr, k, bw, bh, bx, by } = L, BW = E.BW, BH = E.BH;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (E.rot90) { c.translate(L.rw, 0); c.rotate(Math.PI / 2); }
  const XL = E.xr ? vrLayers() : null; /* VR : décor, jeu et interface sur 3 calques à des profondeurs différentes */
  const gc = XL ? XL.b : c; if (XL) { XL.b.setTransform(c.getTransform()); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
  const g0 = gc.createLinearGradient(0, 0, W, H);
  g0.addColorStop(0, '#141833'); g0.addColorStop(1, '#0b0d1c');
  gc.fillStyle = g0; gc.fillRect(0, 0, W, H);
  const st = E.st, g = E.g;
  if (!st) {
    c.fillStyle = '#fff'; c.font = `800 22px ${FONT}`; c.textAlign = 'center';
    c.fillText('Connexion à la partie…', W / 2, H / 2); return;
  }
  // plateau
  c.save();
  c.translate(bx + bw / 2, by + bh / 2); c.rotate(E.V.rot); c.scale(k, k); c.translate(-BW / 2, -BH / 2);
  c.save(); rr(c, 0, 0, BW, BH, g.fit ? 0 : 46); c.clip();
  if (E.OY) { c.fillStyle = g.bandBg || (g.grad ? g.grad[1] : '#111'); c.fillRect(0, 0, E.BW, E.BH); }
  c.save(); if (E.OY) c.translate(0, E.OY); if (E.FX || E.FY) c.translate(E.FX, E.FY); E.inDraw = true;
  E.vr3d = !!(E.xr && VR.mode === '3d' && g.vr3d);
  try { g.draw(c, st, E.view); } catch (e) { console.error(e); }
  if (XL) { XL.m.setTransform(1, 0, 0, 1, 0, 0); XL.m.clearRect(0, 0, XL.w, XL.h); XL.m.drawImage(c.canvas, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
  if (E.dbg && E.dbg.tr) { /* diagnostic : où le jeu croit que le doigt est passé */ c.save(); for (const [x, y, ty] of E.dbg.tr) { c.fillStyle = ty === 'd' ? '#00ff66' : ty === 'u' ? '#ff3b3b' : 'rgba(255,230,0,.9)'; c.beginPath(); c.arc(x, y, ty === 'm' ? 7 : 16, 0, TAU); c.fill(); } c.restore(); }
  if (E.mode === 'guest' && (NET.hostAway || NET.rejoining) && !(E.lastS && performance.now() - E.lastS > 4000)) { const T1 = NET.rejoining ? '🔄 Reconnexion à la partie…' : '⏸ L’hôte est sorti de l’appli', T2 = NET.rejoining ? 'Ne quitte pas, ça revient tout seul' : 'La partie reprend dès son retour'; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(c.canvas.width / 16)}px ${FONT}`; c.fillText(T1, c.canvas.width / 2, c.canvas.height / 2 - 20); c.font = `700 ${Math.round(c.canvas.width / 26)}px ${FONT}`; c.fillText(T2, c.canvas.width / 2, c.canvas.height / 2 + 30); c.restore(); }
  if (E.mode === 'guest' && E.lastS && performance.now() - E.lastS > 4000) { /* plus de nouvelles de l'hôte : on le dit au lieu de rester figé */ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(c.canvas.width / 16)}px ${FONT}`; c.fillText(NET.rejoining ? '🔄 Reconnexion à la partie…' : NET.hostAway ? '⏸ L’hôte est sorti de l’appli' : '📡 L’hôte ne répond plus…', c.canvas.width / 2, c.canvas.height / 2 - 20); c.font = `700 ${Math.round(c.canvas.width / 26)}px ${FONT}`; c.fillText(NET.rejoining ? 'Ne quitte pas, ça revient tout seul' : NET.hostAway ? 'La partie reprend dès son retour' : 'Pause chez l’hôte ou connexion coupée · ⏸ pour quitter', c.canvas.width / 2, c.canvas.height / 2 + 30); c.restore(); }
  E.inDraw = false; c.restore();
  if (E.dbg) dbgDraw(c);
  if (typeof seasonGameFx === 'function') try { seasonGameFx(c, BW, BH); } catch (e) {}
  // surcouches
  if (st.phase === 'count') {
    const n = 3 - Math.floor(st.pt / 0.7);
    c.fillStyle = 'rgba(8,10,25,.35)'; c.fillRect(0, 0, BW, BH);
    if (st.round === 0) say(c, g.name, -150, 64, '#fff');
    const k = 1 + (st.pt % 0.7) * 0.5;
    say(c, n > 0 ? String(n) : 'GO', 40, 150 * k, '#ffd84a');
  } else if (st.phase === 'end' || st.phase === 'over') {
    if (st.banner) {
      const col = st.bseat >= 0 ? SEATS[st.bseat].c : '#ffffff';
      say(c, st.banner, E.V.mirror ? 90 : 0, st.banner.length > 22 ? 38 : 48, col, { box: 'rgba(10,12,30,.82)' });
    }
  }
  c.restore();
  c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.12)'; rr(c, 0, 0, BW, BH, 46); c.stroke();
  c.restore();
  if (g.layout !== 'full' && !g.noCorners) drawCorners(c, st, g);
  if (g.input === 'flick' && !g.flickSeat && !g.sling) for (let i = 0; i < 4; i++) { const d = E.drag[i]; if (!d) continue; c.save(); c.strokeStyle = SEATS[i].c; c.lineWidth = 6; c.lineCap = 'round'; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(d.sx, d.sy); c.lineTo(d.x, d.y); c.stroke(); c.setLineDash([]); c.fillStyle = SEATS[i].c; c.beginPath(); c.arc(d.x, d.y, 14, 0, TAU); c.fill(); c.restore(); }
  // bouton pause
  const pb = pauseBtn();
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10;
  c.fillStyle = 'rgba(12,14,32,.85)'; c.beginPath(); c.arc(pb[0], pb[1], 26, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  c.fillStyle = '#fff';
  if (E.mode === 'local') { c.fillRect(pb[0] - 8, pb[1] - 9, 6, 18); c.fillRect(pb[0] + 2, pb[1] - 9, 6, 18); }
  else { c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✕', pb[0], pb[1] + 1); }
  c.restore();
  try { vrDrawBtn(c); } catch (e) {}
}
function pauseBtn() { const L = E.L; if (E.g && E.g.layout === 'full') return [L.bx + 40, L.by + 40]; return L.land ? [Math.max(30, L.bx / 2), L.H / 2] : [L.W / 2, Math.max(30, L.by / 2)]; }

function badgeXY(ci) {
  const L = E.L, [x, y] = cornerXY(ci), d = L.R * 1.6;
  const sx = x < L.W / 2 ? 1 : -1, sy = y < L.H / 2 ? 1 : -1;
  const room = L.land ? L.H / 2 - L.R * 2.4 : L.by - L.R * 2.2;
  return room > 0 || !L.land ? [x, y + sy * Math.min(d, Math.max(L.R * 1.25, L.land ? d : L.by - (L.R + 14) - L.R * 0.45))] : [x + sx * d, y];
}
function drawCorners(c, st, g) {
  const L = E.L, R = L.R;
  for (const p of st.players) {
    let ci = p.seat; if (E.V.rot) ci = OPP[ci];
    const [x, y] = cornerXY(ci);
    const mine = E.mode === 'local' ? !p.bot : p.seat === E.mySeat;
    const rot = E.mode === 'local' ? CORNER_ROT[ci] : 0;
    const col = SEATS[p.seat];
    const pressed = E.mode === 'local' ? E.held[p.seat] : (p.seat === E.mySeat && E.held[p.seat]);
    const r = mine && g.input !== 'touch' ? R : R * 0.62;
    const alpha = p.alive || st.phase !== 'play' ? 1 : 0.4;
    // pastille de score, à côté du bouton
    const [bx2, by2] = badgeXY(ci);
    c.save(); c.translate(bx2, by2); c.rotate(rot); c.globalAlpha = alpha;
    const sc = g.scoreText ? g.scoreText(st, p) : String(p.score);
    c.font = `900 ${R * 0.5}px ${FONT}`;
    const bw = Math.max(R * 1.1, c.measureText(sc).width + R * 0.6), bh = R * 0.72;
    c.fillStyle = 'rgba(12,14,32,.9)'; rr(c, -bw / 2, -bh / 2, bw, bh, bh / 2); c.fill();
    c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sc, 0, 2);
    c.restore();
    // bouton ou stick
    const stick = g.input === 'stick' && mine;
    c.save(); c.globalAlpha = alpha;
    if (stick) {
      const base = E.sb[p.seat] || [x, y], rs = R * 1.3, sv = E.stick[p.seat];
      const sx0 = sv.x, sy0 = sv.y;
      c.fillStyle = col.d + 'aa'; c.beginPath(); c.arc(base[0], base[1], rs, 0, TAU); c.fill();
      c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(base[0] + Math.cos(a) * rs * 0.62, base[1] + Math.sin(a) * rs * 0.62); c.lineTo(base[0] + Math.cos(a) * rs * 0.85, base[1] + Math.sin(a) * rs * 0.85); c.stroke(); }
      const nx = base[0] + (E.V.rot ? -sx0 : sx0) * rs * 0.6, ny = base[1] + (E.V.rot ? -sy0 : sy0) * rs * 0.6;
      c.shadowColor = col.c; c.shadowBlur = sv.m > 0 ? 26 : 10;
      const gr = c.createRadialGradient(nx - R * 0.15, ny - R * 0.2, 4, nx, ny, R * 0.55);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, col.c); gr.addColorStop(1, col.d);
      c.fillStyle = gr; c.beginPath(); c.arc(nx, ny, R * 0.55, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.save(); c.translate(nx, ny); c.rotate(rot); c.font = `${R * 0.5}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.emo, 0, 2); c.restore();
    } else {
      c.translate(x, y); c.rotate(rot);
      if (mine && g.input === 'button') { c.shadowColor = col.c; c.shadowBlur = pressed ? 34 : 14; }
      const gr = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r);
      gr.addColorStop(0, pressed ? '#fff' : col.c); gr.addColorStop(1, col.d);
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, pressed ? r * 0.94 : r, 0, TAU); c.fill();
      c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${r * 0.8}px ${FONT}`; c.fillStyle = '#fff';
      c.fillText(p.bot ? '🤖' : p.emo, 0, r * 0.04);
    }
    c.restore();
  }
}

/* ===== Entrées ===== */
function toBoard(x, y) {
  const L = E.L, k = L.k;
  let dx = (x - (L.bx + L.bw / 2)) / k, dy = (y - (L.by + L.bh / 2)) / k;
  const r = -E.V.rot, cs = Math.cos(r), sn = Math.sin(r);
  return [dx * cs - dy * sn + E.BW / 2 - (E.FX || 0), (dx * sn + dy * cs + E.BH / 2) / (E.SY || 1) - (E.OY || 0) - (E.FY || 0)];
}
function seatAt(x, y) {
  const st = E.st, L = E.L; let best = -1, bd = 1e9;
  for (const p of st.players) {
    if (p.bot) continue;
    let ci = p.seat; if (E.V.rot) ci = OPP[ci];
    const [cx, cy] = cornerXY(ci), d = dist(x, y, cx, cy);
    if (d < bd) { bd = d; best = p.seat; }
  }
  // zone généreuse : le quart d'écran du joueur
  return bd < Math.max(L.R * 2.2, Math.min(L.W, L.H) * 0.42) ? best : -1;
}
function inBoard(x, y) { const [bx, by] = toBoard(x, y), fx = E.FX || 0, fy = E.FY || 0; return bx >= -fx && bx <= E.BW - fx && by >= -(E.OY || 0) - fy && by <= E.BH / (E.SY || 1) - (E.OY || 0) - fy; }

function pDown(x, y, id) {
  au();
  if (!E.running || !E.st) return;
  const pb = pauseBtn();
  if (dist(x, y, pb[0], pb[1]) < 30) { UI.pause(); return; }
  if (vrHit(x, y)) return;
  if (E.paused) return;
  const g = E.g;
  if (g.input === 'raw') { const [bx, by] = toBoard(x, y); E.ptr[id] = 1; (E.lp = E.lp || {})[id] = [bx, by]; rawEv('d', id, bx, by); return; }
  if (E.mode === 'local') {
    if (g.input === 'tap' && inBoard(x, y)) { const [bx, by] = toBoard(x, y); E.taps.push({ seat: -1, x: bx, y: by }); return; }
    if (g.input === 'touch') {
      const [bx, by] = toBoard(x, y); let s = g.touchSeat ? g.touchSeat(E.st, bx, by) : seatAt(x, y);
      if (s < 0 || !E.st.players[s] || E.st.players[s].bot) return;
      E.ptr[id] = s; E.touch[s] = { x: bx, y: by, on: 1 }; return;
    }
    if (g.tilt && E.tilt && E.tilt.on) { tiltRecal(); playSfx('click'); return; }
    let s = g.input === 'flick' && g.flickSeat ? g.flickSeat(E.st, ...toBoard(x, y)) : seatAt(x, y);
    if (s < 0 && E.ptype === 'mouse') { const hs = KB.humans(); if (hs.length === 1) s = hs[0]; }
    if (s < 0) return;
    if (g.input === 'stick') { if (Object.values(E.ptr).includes(s)) return; E.ptr[id] = s; E.sb[s] = stickBase(s, x, y); setStick(s, x, y, 1); return; }
    if (g.input === 'flick') { E.ptr[id] = s; E.drag[s] = { sx: x, sy: y, x, y, pts: [[x, y, performance.now()]] }; return; }
    E.ptr[id] = s; E.held[s] = 1; E.presses.push(s); playSfx('tap');
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
  } else {
    const s = E.mySeat;
    if (g.input === 'tap') {
      if (!inBoard(x, y)) return;
      const [bx, by] = toBoard(x, y);
      if (E.mode === 'host') E.taps.push({ seat: s, x: bx, y: by }); else netSend({ t: 'in', k: 't', x: bx, y: by });
      return;
    }
    if (g.input === 'touch') { const [bx, by] = toBoard(x, y); E.ptr[id] = s; E.touch[s] = { x: bx, y: by, on: 1 }; sendTouch(s, 1); return; }
    if (g.tilt && E.tilt && E.tilt.on) { tiltRecal(); playSfx('click'); return; }
    if (g.input === 'stick') { E.ptr[id] = s; E.sb[s] = stickBase(s, x, y); setStick(s, x, y, 1); return; }
    if (g.input === 'flick') { E.ptr[id] = s; E.drag[s] = { sx: x, sy: y, x, y, pts: [[x, y, performance.now()]] }; return; }
    E.ptr[id] = s; E.held[s] = 1; playSfx('tap');
    if (E.mode === 'host') E.presses.push(s); else netSend({ t: 'in', k: 'd' });
  }
}
/* socle du stick : appui sur le stick dessiné = direction immédiate (haut, bas, gauche, droite sans glisser) ; ailleurs, le stick naît sous le doigt */
function stickBase(s, x, y) {
  const home = cornerXY(E.V.rot ? OPP[s] : s), rs = E.L.R * 1.3;
  return dist(x, y, home[0], home[1]) <= rs * 1.35 ? [home[0], home[1]] : [x, y];
}
function setStick(s, x, y, force) {
  const b = E.sb[s]; if (!b) return;
  const rs = E.L.R * 1.3; let dx = x - b[0], dy = y - b[1]; const d = Math.hypot(dx, dy);
  const m = Math.min(1, d / rs); if (d > 0) { dx /= d; dy /= d; }
  const r = -E.V.rot, c0 = Math.cos(r), s0 = Math.sin(r);
  E.stick[s] = { x: (dx * c0 - dy * s0) * m, y: (dx * s0 + dy * c0) * m, m };
  if (E.mode === 'guest') { const now = performance.now(); if (force || now - E.sendS > 35) { E.sendS = now; netSend({ t: 'in', k: 's', x: E.stick[s].x, y: E.stick[s].y }); } }
}
function sendTouch(s, force) {
  if (E.mode !== 'guest') return; const now = performance.now();
  if (force || now - E.sendS > (E.g && E.g.netHz >= 60 ? 16 : 33)) { E.sendS = now; const t = E.touch[s]; netSend({ t: 'in', k: 'p', x: Math.round(t.x), y: Math.round(t.y), on: t.on }); }
}
function rawEv(ty, id, x, y, force) {
  if (E.g && E.g.localRaw && (ty === 'd' || ty === 'm' || ty === 'u') && E.g.localRaw(ty, id, x, y)) return; /* gestes gérés sur l'appareil (zoom, palette…) */
  if (E.dbg) { E.dbg.raw[ty] = (E.dbg.raw[ty] || 0) + 1; E.dbg.rxy = [Math.round(x), Math.round(y)]; const tr = (E.dbg.tr = E.dbg.tr || []); tr.push([x, y, ty]); if (tr.length > 60) tr.shift(); }
  if (E.mode === 'guest') { const now = performance.now(); if (ty === 'm' && !force && now - E.sendS < 30) return; if (ty !== 'm') E.sendS = now - 30; else E.sendS = now; netSend({ t: 'in', k: 'r', ty, id, x: Math.round(x), y: Math.round(y), tm: Math.round(now), vw: E.BW, vh: E.BH }); return; }
  E.raw.push({ seat: E.mode === 'local' ? -1 : E.mySeat, ty, id, x, y, tm: performance.now(), vw: E.BW, vh: E.BH }); /* tm : heure du toucher sur l'appareil du joueur (double tap fiable même en ligne) */
}
function pMove(x, y, id) {
  if (E.g && E.g.input === 'raw') { if (E.ptr[id] !== undefined) { const [bx, by] = toBoard(x, y); (E.lp = E.lp || {})[id] = [bx, by]; rawEv('m', id, bx, by); } return; }
  const s = E.ptr[id]; if (s === undefined || !E.g) return;
  if (E.g.input === 'touch') { const [bx, by] = toBoard(x, y); E.touch[s] = { x: bx, y: by, on: 1 }; sendTouch(s); return; }
  if (E.g.input === 'stick') setStick(s, x, y);
  else if (E.g.input === 'flick' && E.drag[s]) { const d = E.drag[s]; d.x = x; d.y = y; d.pts.push([x, y, performance.now()]); if (d.pts.length > 12) d.pts.shift(); }
}
function endFlick(s) {
  const d = E.drag[s]; E.drag[s] = null; if (!d) return;
  const now = performance.now(), pts = d.pts.filter((q) => now - q[2] < 110);
  const a = pts.length >= 2 ? pts[0] : [d.sx, d.sy, now - 200];
  const dt = Math.max(0.016, (now - a[2]) / 1000), k = E.L.k;
  let vx = (d.x - a[0]) / dt / k, vy = (d.y - a[1]) / dt / k;
  const sp = Math.hypot(vx, vy) || 1, far = Math.hypot(d.x - d.sx, d.y - d.sy);
  if (E.g.sling ? far < 14 : (sp < 120 || far < 12)) return; // « fronde » : on tire en relâchant, même sans élan
  const ns = clamp(sp * 0.33, 180, 1500); vx *= ns / sp; vy *= ns / sp;
  const r = -E.V.rot, c0 = Math.cos(r), s0 = Math.sin(r), bx = vx * c0 - vy * s0, by = vx * s0 + vy * c0;
  const [px, py] = toBoard(d.x, d.y), [sx, sy] = toBoard(d.sx, d.sy); // où le doigt a commencé et lâché
  if (E.mode === 'guest') netSend({ t: 'in', k: 'f', x: bx, y: by, px, py, sx, sy }); else E.flicks.push({ seat: s, vx: bx, vy: by, px, py, sx, sy });
}
function pUp(id) {
  const s = E.ptr[id]; if (s === undefined) return; delete E.ptr[id];
  if (E.g && E.g.input === 'raw') { const q = (E.lp && E.lp[id]) || [0, 0]; if (E.lp) delete E.lp[id]; rawEv('u', id, q[0], q[1], 1); return; } // le lâcher garde la dernière position du doigt
  if (E.g && E.g.input === 'flick') { endFlick(s); return; }
  if (E.g && E.g.input === 'touch') { E.touch[s].on = 0; sendTouch(s, 1); return; }
  if (E.g && E.g.input === 'stick') { E.sb[s] = null; E.stick[s] = { x: 0, y: 0, m: 0 }; if (E.mode === 'guest') netSend({ t: 'in', k: 's', x: 0, y: 0 }); return; }
  if (Object.values(E.ptr).includes(s)) return;
  E.held[s] = 0;
  if (E.mode === 'guest') netSend({ t: 'in', k: 'u' });
}
function hostInput(seat, d) {
  if (!E.st || E.mode !== 'host') return;
  if (d.k === 'd') { E.held[seat] = 1; E.presses.push(seat); }
  else if (d.k === 'u') E.held[seat] = 0;
  else if (d.k === 't') E.taps.push({ seat, x: +d.x, y: +d.y });
  else if (d.k === 'r') { const ty = String(d.ty); E.raw.push({ seat, ty, id: ty[0] === 'k' ? String(d.id) : 'n' + d.id, x: +d.x || 0, y: +d.y || 0, tm: +d.tm || performance.now(), vw: +d.vw || 0, vh: +d.vh || 0 }); /* vw/vh : taille de l'écran du joueur (jeux ajustés à l'écran) */ }
  else if (d.k === 'p') E.touch[seat] = { x: clamp(+d.x || 0, -500, 1500), y: clamp(+d.y || 0, -500, 1500), on: d.on ? 1 : 0 };
  else if (d.k === 'f') E.flicks.push({ seat, vx: clamp(+d.x || 0, -1500, 1500), vy: clamp(+d.y || 0, -1500, 1500), px: +d.px, py: +d.py, sx: +d.sx, sy: +d.sy });
  else if (d.k === 's') { const x = clamp(+d.x || 0, -1, 1), y = clamp(+d.y || 0, -1, 1); E.stick[seat] = { x, y, m: Math.min(1, Math.hypot(x, y)) }; }
}
function tiltStart() {
  const go = () => {
    E.tilt = { on: true, b0: null, g0: null, got: false };
    setTimeout(() => { if (E.tilt && !E.tilt.got) E.tilt.on = false; }, 1500);
    if (!E._tiltL) { E._tiltL = 1; window.addEventListener('deviceorientation', (e) => {
      const T = E.tilt; if (!T || !T.on || !E.running || e.beta === null) return;
      T.got = true; if (T.b0 === null) { T.b0 = e.beta; T.g0 = e.gamma; }
      let gx = (e.gamma - T.g0) / 22, gy = (e.beta - T.b0) / 22;
      const ang = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI / 180;
      const x = gx * Math.cos(ang) + gy * Math.sin(ang), y = -gx * Math.sin(ang) + gy * Math.cos(ang);
      const m = Math.min(1, Math.hypot(x, y)), d = Math.hypot(x, y) || 1, s = E.mode === 'local' ? 0 : E.mySeat;
      const r = -E.V.rot, sx = x / d * m, sy = y / d * m;
      E.stick[s] = { x: sx * Math.cos(r) - sy * Math.sin(r), y: sx * Math.sin(r) + sy * Math.cos(r), m };
      if (E.mode === 'guest') { const now = performance.now(); if (now - E.sendS > 35) { E.sendS = now; netSend({ t: 'in', k: 's', x: E.stick[s].x, y: E.stick[s].y }); } }
    }); }
  };
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') return DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') go(); return r === 'granted'; }).catch(() => false);
  } catch (e) {}
  if (!('DeviceOrientationEvent' in window)) return Promise.resolve(false);
  go(); return Promise.resolve(true);
}
function tiltStop() { if (E.tilt) E.tilt.on = false; }
function tiltRecal() { if (E.tilt) { E.tilt.b0 = null; E.tilt.g0 = null; } }
/* ---------- Clavier et souris (PC) ---------- */
const KB_SETS = [
  { dirs: { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] }, btn: ['Space', 'KeyE'], act: ['KeyF', 'KeyR'] },
  { dirs: { ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowRight: [1, 0] }, btn: ['Enter', 'NumpadEnter'], act: ['ShiftRight', 'ControlRight'] },
  { dirs: { KeyI: [0, -1], KeyJ: [-1, 0], KeyK: [0, 1], KeyL: [1, 0] }, btn: ['KeyH'], act: ['KeyU'] },
  { dirs: { Numpad8: [0, -1], Numpad4: [-1, 0], Numpad5: [0, 1], Numpad6: [1, 0] }, btn: ['Numpad0'], act: ['NumpadDecimal'] },
];
const KB = {
  kd: {},
  humans() { if (!E.st) return []; return E.mode === 'local' ? E.st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; },
  find(code) { for (let k = 0; k < 4; k++) { const S = KB_SETS[k]; if (S.dirs[code]) return { k, t: 'dir', v: S.dirs[code] }; if (S.btn.includes(code)) return { k, t: 'btn' }; if (S.act.includes(code)) return { k, t: 'act' }; } return null; },
  seatOf(k) { const h = KB.humans(); if (!h.length) return -1; if (E.mode !== 'local' || h.length === 1) return h[0]; return h[k] === undefined ? -1 : h[k]; },
  isGameKey(code) { return !!KB.find(code); },
  dirOf(k) { let x = 0, y = 0; for (const c in KB.kd) { const f = KB.find(c); if (f && f.k === k && f.t === 'dir') { x += f.v[0]; y += f.v[1]; } } return [x, y]; },
  seatDir(s) { let x = 0, y = 0; for (let k = 0; k < 4; k++) if (KB.seatOf(k) === s) { const [a, b] = KB.dirOf(k); x += a; y += b; } return [clamp(x, -1, 1), clamp(y, -1, 1)]; },
  down(code) {
    const f = KB.find(code); if (!f) return false; const s = KB.seatOf(f.k); if (s < 0 || !E.st || !E.st.players[s] || E.st.players[s].bot) return true;
    KB.kd[code] = 1; const g = E.g;
    if (g.input === 'raw') { const a = g.rawKeys ? (f.t === 'dir' ? (f.v[0] < 0 ? 'left' : f.v[0] > 0 ? 'right' : f.v[1] < 0 ? 'up' : 'down') : f.t) : f.t === 'dir' ? (f.v[0] < 0 ? 'left' : f.v[0] > 0 ? 'right' : f.v[1] < 0 ? 'jump' : 'act') : f.t === 'btn' ? 'act' : 'jump'; rawEv('kd', f.k + ':' + a, 0, 0, 1); return true; }
    if (f.t === 'btn' || f.t === 'act') {
      if (g.input === 'button') { E.ptr['k' + code] = s; E.held[s] = 1; if (E.mode === 'guest') netSend({ t: 'in', k: 'd' }); else E.presses.push(s); playSfx('tap'); }
      return true;
    }
    KB.sync(s); return true;
  },
  up(code) {
    const f = KB.find(code); if (!f || !KB.kd[code]) return; delete KB.kd[code]; const s = KB.seatOf(f.k);
    if (E.g.input === 'raw') { const a = E.g.rawKeys ? (f.t === 'dir' ? (f.v[0] < 0 ? 'left' : f.v[0] > 0 ? 'right' : f.v[1] < 0 ? 'up' : 'down') : f.t) : f.t === 'dir' ? (f.v[0] < 0 ? 'left' : f.v[0] > 0 ? 'right' : f.v[1] < 0 ? 'jump' : 'act') : f.t === 'btn' ? 'act' : 'jump'; rawEv('ku', f.k + ':' + a, 0, 0, 1); return; }
    if (f.t !== 'dir') { if (E.ptr['k' + code] !== undefined) pUp('k' + code); return; }
    if (s >= 0) KB.sync(s);
  },
  sync(s) { // stick depuis le clavier
    if (E.g.input !== 'stick') return;
    const [x, y] = KB.seatDir(s), d = Math.hypot(x, y) || 1, m = Math.min(1, Math.hypot(x, y));
    E.stick[s] = { x: x / d * m, y: y / d * m, m };
    if (E.mode === 'guest') netSend({ t: 'in', k: 's', x: E.stick[s].x, y: E.stick[s].y });
  },
  frame() { // toucher direct piloté au clavier
    const g = E.g; if (!g || g.input !== 'touch' || !g.ctrlPos || !E.st) return;
    for (const s of KB.humans()) {
      const [x, y] = KB.seatDir(s), p = E.st.players[s];
      if (!p || p.bot) continue;
      if (x || y) { const [px, py] = g.ctrlPos(E.st, s); E.touch[s] = { x: px + x * 220, y: py + y * 220, on: 1 }; sendTouch(s); E._kt = (E._kt || 0) | (1 << s); }
      else if (E._kt & (1 << s)) { E._kt &= ~(1 << s); if (E.hover !== s) { E.touch[s].on = 0; sendTouch(s, 1); } }
    }
  },
  reset() { for (const c in KB.kd) KB.up(c); KB.kd = {}; },
};
function pHover(x, y) {
  const g = E.g; if (!E.running || !g || g.input !== 'touch' || !E.st || E.paused) return;
  const [bx, by] = toBoard(x, y), hs = KB.humans(); if (!hs.length) return;
  let s = hs.length === 1 ? hs[0] : g.touchSeat ? g.touchSeat(E.st, bx, by) : hs[0];
  if (s < 0 || !E.st.players[s] || E.st.players[s].bot) return;
  if (E.hover !== undefined && E.hover !== s) { E.touch[E.hover].on = 0; sendTouch(E.hover, 1); }
  E.hover = s; E.touch[s] = { x: bx, y: by, on: 1 }; sendTouch(s);
}
function initInput() {
  const cv = E.cv;
  E.pd = {}; /* doigts posés (certains téléphones annoncent un toucher comme une « souris » sans bouton) */
  const DBG = (k, e) => { if (!E.dbg) return; const d = E.dbg; d.n[k] = (d.n[k] || 0) + 1; if (e) { d.pt = e.pointerType || (e.touches ? 'touch-ev' : '?'); d.btn = e.buttons; d.xy = [Math.round(e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0)), Math.round(e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0))]; } d.last = k + ' @' + Math.round(performance.now() / 100) / 10 + 's'; };
  for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) window.addEventListener(k, (e) => DBG(k, e), { passive: true, capture: true });
  for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, (e) => DBG(k, e), { capture: true });
  /* Appareils tactiles : on lit directement les contacts (touch*), certains téléphones (Xiaomi HyperOS…) perdant des pointerdown en route.
     Les événements pointer de type « touch » sont alors ignorés pour ne rien compter deux fois ; souris et stylet restent en pointer. */
  E.tIn = 'ontouchstart' in window;
  if (E.tIn) {
    const tOK = (e) => E.running && !(e.target && e.target.closest && e.target.closest('.sheet-wrap'));
    const tH = (fn) => (e) => { if (!tOK(e)) return; e.preventDefault(); E.ptype = 'touch'; for (const t of e.changedTouches) { const [x, y] = vpt(t.clientX, t.clientY); fn(x, y, 't' + t.identifier); } };
    window.addEventListener('touchstart', tH((x, y, id) => pDown(x, y, id)), { passive: false, capture: true });
    window.addEventListener('touchmove', tH((x, y, id) => pMove(x, y, id)), { passive: false, capture: true });
    const tEnd = (e) => { if (!E.running) return; for (const t of e.changedTouches) pUp('t' + t.identifier); };
    window.addEventListener('touchend', tEnd, { capture: true }); window.addEventListener('touchcancel', tEnd, { capture: true });
  }
  cv.addEventListener('pointerdown', (e) => { if (E.tIn && e.pointerType === 'touch') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} E.pd[e.pointerId] = 1; const [x, y] = vpt(e.clientX, e.clientY); E.ptype = e.pointerType; pDown(x, y, e.pointerId); }, { passive: false });
  cv.addEventListener('pointermove', (e) => { if (E.tIn && e.pointerType === 'touch') return; e.preventDefault(); const [x, y] = vpt(e.clientX, e.clientY); if (e.pointerType === 'mouse' && !e.buttons && !E.pd[e.pointerId]) pHover(x, y); else pMove(x, y, e.pointerId); }, { passive: false });
  const up = (e) => { if (E.tIn && e.pointerType === 'touch') return; delete E.pd[e.pointerId]; pUp(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => { if (!E.running || !E.g) return; if (e.key === 'Escape') { UI.pause(); return; } if (e.repeat) { if (KB.isGameKey(e.code)) e.preventDefault(); return; } if (KB.down(e.code)) e.preventDefault(); });
  window.addEventListener('keyup', (e) => { if (E.running && E.g) KB.up(e.code); });
  window.addEventListener('blur', () => KB.reset());
  cv.addEventListener('pointerleave', () => { if (E.hover !== undefined && E.g && E.g.input === 'touch') { E.touch[E.hover].on = 0; sendTouch(E.hover, 1); E.hover = undefined; } });
  window.addEventListener('resize', resize);
}
/* Plateaux « plein écran » : coins du plateau haut (st.H) et bandeaux des joueurs autour d'un plateau centré */
function anchorH(st, seat, t) { if (E.OY) return anchor(seat, t); const H = st.H || 1000, c = [[0, H], [1000, 0], [0, 0], [1000, H]][seat]; return [lerp(c[0], 500, t), lerp(c[1], H / 2, t)]; }
function bandPanels(c, st, info, opts) { // à appeler dans draw d'un jeu vcenter : bandeaux au-dessus et au-dessous du plateau carré
  const oy = E.OY || 0, base = (E.g.board ? E.g.board[1] : 1000); if (oy < 70) return false;
  const h = Math.min(150, oy - 16);
  for (const p of st.players) {
    const top = p.seat === 1 || p.seat === 2, left = p.seat === 0 || p.seat === 2, duo = st.players.length === 2;
    const w = duo ? 640 : 470, x = duo ? 180 : left ? 15 : 515, y = top ? -oy + (oy - h) / 2 : base + (oy - h) / 2;
    const act = opts && opts.active === p.seat, col = SEATS[p.seat];
    c.save(); c.translate(x + w / 2, y + h / 2); if (E.mode === 'local' && top) c.rotate(Math.PI);
    if (act) { c.shadowColor = col.c; c.shadowBlur = 30; }
    c.fillStyle = act ? col.c : col.d; rr(c, -w / 2, -h / 2, w, h, 28); c.fill(); c.shadowBlur = 0;
    c.lineWidth = 5; c.strokeStyle = act ? '#fff' : col.c; c.stroke();
    const e = h * 0.55; emoji(c, p.bot ? '🤖' : p.emo, -w / 2 + e * 0.9, 0, e, 0);
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const sub = info ? info(p) : '';
    c.font = `900 ${Math.min(40, h * 0.3)}px ${FONT}`; c.fillText(p.name.slice(0, 10), -w / 2 + e * 1.8, sub ? -h * 0.17 : 0);
    if (sub) { c.font = `800 ${Math.min(30, h * 0.22)}px ${FONT}`; c.globalAlpha = 0.9; c.fillText(sub, -w / 2 + e * 1.8, h * 0.2); c.globalAlpha = 1; }
    c.restore();
  }
  return true;
}
/* zone réellement visible, en coordonnées du jeu, pour les jeux « fit: 'center' » (écran plus large ou plus haut que le plateau) */
function fitX0() { return E.inDraw ? -(E.FX || 0) : 0; }
function fitY0() { return E.inDraw ? -(E.FY || 0) : 0; }
function fitW(w) { return (w || 1600) + 2 * (E.inDraw ? E.FX || 0 : 0); }
function fitH(h) { return (h || 900) + 2 * (E.inDraw ? E.FY || 0 : 0); }
function fitFill(c, h) { c.fillRect(fitX0(), fitY0(), fitW(), fitH(h)); }

/* ---------- diagnostic du toucher (Paramètres) : ce que le téléphone envoie vraiment ---------- */
function dbgDraw(c) {
  const d = E.dbg, L = [
    'DIAGNOSTIC TOUCHER  ' + (typeof APP_VER !== 'undefined' ? APP_VER : ''),
    'pointer  d:' + (d.n.pointerdown || 0) + ' m:' + (d.n.pointermove || 0) + ' u:' + (d.n.pointerup || 0) + ' annulé:' + (d.n.pointercancel || 0) + ' perdu:' + (d.n.lostpointercapture || 0),
    'touch    d:' + (d.n.touchstart || 0) + ' m:' + (d.n.touchmove || 0) + ' u:' + (d.n.touchend || 0) + ' annulé:' + (d.n.touchcancel || 0),
    'jeu      d:' + (d.raw.d || 0) + ' m:' + (d.raw.m || 0) + ' u:' + (d.raw.u || 0) + '  plateau ' + (d.rxy || '-'),
    'résolution plateau ' + Math.round(E.BW) + '×' + Math.round(E.BH) + (E.st && E.st.H ? ' (H jeu ' + Math.round(E.st.H) + ')' : '') + ' · ' + (E.tIn ? 'mode tactile' : 'mode pointer'),
    'type:' + (d.pt || '-') + ' boutons:' + (d.btn ?? '-') + ' écran ' + (d.xy || '-') + ' · ' + (d.last || ''),
    innerWidth + '×' + innerHeight + ' dpr ' + devicePixelRatio + ' · ' + (matchMedia('(display-mode: fullscreen)').matches ? 'appli' : matchMedia('(display-mode: standalone)').matches ? 'appli std' : 'navigateur'),
    (navigator.userAgent.match(/(SamsungBrowser|MiuiBrowser|XiaoMi|EdgA|Firefox|OPR|Chrome)\/[\d.]+/g) || ['?']).join(' ').slice(0, 60),
  ];
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const fs = Math.max(11, Math.round(Math.min(c.canvas.width, c.canvas.height) / 48)); c.font = `700 ${fs}px monospace`; c.textBaseline = 'top';
  const w = Math.max(...L.map((t) => c.measureText(t).width)) + 20; c.fillStyle = 'rgba(0,0,0,.78)'; c.fillRect(8, c.canvas.height * 0.3, w, L.length * fs * 1.3 + 14);
  c.fillStyle = '#7dff6a'; L.forEach((t, i) => c.fillText(t, 18, c.canvas.height * 0.3 + 8 + i * fs * 1.3)); c.restore();
}
