'use strict';
/* ===== Interface ===== */
const STORE_KEY = 'larecre-v1';
const AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐵', '🦁', '🐨', '🐷', '🐙', '🦄', '🐲', '🐧', '🦖', '🐰', '🐻', '🐶', '🐱', '🦉', '👑', '🚀', '⚡', '🌈', '🍕', '🎸'];
const BOT_NAMES = ['Robo', 'Bip', 'Zorg', 'Pixel'];
const CATS = [
  { id: 'vr3d', n: 'Vraie 3D', e: '🥽', soon: [], vr: true },
  { id: 'baston', n: 'Baston', e: '🥋', soon: [] },
  { id: 'reflexes', n: 'Réflexes & rapidité', e: '⚡', soon: [] },
  { id: 'agilite', n: 'Agilité', e: '🎯', soon: [] },
  { id: 'sports', n: 'Sports', e: '🏅', soon: [] },
  { id: 'strategie', n: 'Stratégie & mémoire', e: '🧩', soon: [] },
  { id: 'creatif', n: 'Créatif', e: '🎨', soon: [] },
  { id: 'plateau', n: 'Jeux de plateau', e: '🎲', soon: [] },
  { id: 'cartes', n: 'Cartes', e: '🃏', soon: [] },
  { id: 'adresse', n: 'Adresse & tir', e: '🏹', soon: [] },
  { id: 'physique', n: 'Physique', e: '🧱', soon: [] },
  { id: 'modernes', n: 'Modernes', e: '🚀', soon: [] },
  { id: 'retro', n: 'Rétro', e: '👾', soon: [] },
  { id: 'duel', n: 'Face à face', e: '⚔️', soon: [] },
  { id: 'billes', n: 'Billes', e: '🔮', soon: [] },
];
const CORNER_TXT = ['en bas à gauche', 'en haut à droite', 'en haut à gauche', 'en bas à droite'];
const CORNER_ARW = ['↙', '↗', '↖', '↘'];

let DB = { profiles: [], lineup: [], diff: 2, sound: true, me: null };
function loadDB() { try { const s = localStorage.getItem(STORE_KEY); if (s) DB = Object.assign(DB, JSON.parse(s)); } catch (e) {} SOUND = DB.sound !== false; }
function saveDB() { try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); } catch (e) {} }
const $ = (s, r) => (r || document).querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prof = (id) => DB.profiles.find((p) => p.id === id);
function uid() { return Math.random().toString(36).slice(2, 9); }

const UI = {};
let CUR = null; // match courant {gid, players, party}
let PARTY = null;

/* ---------- Accueil ---------- */
/* ===== Thèmes du menu selon la saison et les fêtes ===== */
function easterDate(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
const SEASONS = {
  noel: { n: 'Noël', e: '🎄', bg: 'radial-gradient(900px 520px at 15% -8%,#6b1020 0,transparent 60%),radial-gradient(800px 500px at 105% 8%,#0f4a2e 0,transparent 55%),#0a1024', acc: '#ff4d5e', t: ['#ffffff', '#ffb3b3'], h2: '#ffe3e3', fx: 'snow', deco: '🎅', garland: 1, foot: 'Joyeux Noël de toute l’équipe de La Récré ! 🎅🎁' },
  nouvelan: { n: 'Nouvel an', e: '🎆', bg: 'radial-gradient(900px 520px at 20% -10%,#3a1a6b 0,transparent 60%),radial-gradient(800px 500px at 100% 10%,#5a4310 0,transparent 55%),#0a0a1e', acc: '#ffd84a', t: ['#fff6cc', '#ffcc33'], h2: '#fff1c2', fx: 'fireworks', deco: '🥂', foot: 'Bonne année à tous les joueurs ! 🥳' },
  hiver: { n: 'Hiver', e: '⛄', bg: 'radial-gradient(900px 520px at 10% -10%,#1d3f6e 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#2a5a7a 0,transparent 55%),#0b1526', acc: '#8fd8ff', t: ['#ffffff', '#bfe9ff'], h2: '#dff4ff', fx: 'snow', deco: '⛄', foot: 'Bien au chaud, on joue ! ☕' },
  valentin: { n: 'Saint-Valentin', e: '💘', bg: 'radial-gradient(900px 520px at 10% -10%,#6b1040 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#4a1a5a 0,transparent 55%),#1a0a1a', acc: '#ff6fa8', t: ['#ffffff', '#ffb3d1'], h2: '#ffe0ee', fx: 'hearts', deco: '💝', foot: 'On joue en amoureux ? 💕' },
  carnaval: { n: 'Carnaval', e: '🎭', bg: 'radial-gradient(900px 520px at 10% -10%,#5a1a6b 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#1a5a5a 0,transparent 55%),#12102a', acc: '#ffcf33', t: ['#fff', '#ffd84a'], h2: '#fff3c4', fx: 'confetti', deco: '🎉', foot: 'Déguisements et crêpes de rigueur ! 🥞' },
  paques: { n: 'Pâques', e: '🐣', bg: 'radial-gradient(900px 520px at 10% -10%,#3f6b2a 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#6b5a1a 0,transparent 55%),#13201a', acc: '#ffe066', t: ['#fff', '#ffe9a8'], h2: '#fff6d8', fx: 'eggs', deco: '🐰', foot: 'La chasse aux œufs est ouverte ! 🥚' },
  printemps: { n: 'Printemps', e: '🌸', bg: 'radial-gradient(900px 520px at 10% -10%,#2a6b4a 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#6b2a5a 0,transparent 55%),#101e1c', acc: '#ff9ccf', t: ['#ffffff', '#ffc9e4'], h2: '#ffe8f4', fx: 'petals', deco: '🌷', foot: 'Le printemps est là, on sort jouer ! 🐝' },
  musique: { n: 'Fête de la musique', e: '🎵', bg: 'radial-gradient(900px 520px at 10% -10%,#1a3a6b 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#6b1a5a 0,transparent 55%),#0e0e22', acc: '#7df9ff', t: ['#ffffff', '#a8f7ff'], h2: '#e0fdff', fx: 'notes', deco: '🎸', foot: 'Monte le son ! 🎶' },
  ete: { n: 'Été', e: '☀️', bg: 'radial-gradient(900px 520px at 10% -10%,#a3561a 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#1a6b8a 0,transparent 55%),#0e1a2a', acc: '#ffcf33', t: ['#fff8d6', '#ffb347'], h2: '#fff0c8', fx: 'sun', deco: '🏖️', foot: 'Vive les vacances ! 🍉' },
  quatorze: { n: '14 juillet', e: '🎇', bg: 'radial-gradient(900px 520px at 10% -10%,#16307a 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#7a1622 0,transparent 55%),#0b0f22', acc: '#ff4d5e', t: ['#ffffff', '#9ec5ff'], h2: '#ffffff', fx: 'fireworks', deco: '🇫🇷', foot: 'Bonne fête nationale ! 🎆' },
  automne: { n: 'Automne', e: '🍂', bg: 'radial-gradient(900px 520px at 10% -10%,#6b3a12 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#5a1a12 0,transparent 55%),#1a120c', acc: '#ff9a3c', t: ['#fff1dd', '#ffb366'], h2: '#ffe6cc', fx: 'leaves', deco: '🍄', foot: 'Un chocolat chaud et une partie ? ☕' },
  halloween: { n: 'Halloween', e: '🎃', bg: 'radial-gradient(900px 520px at 10% -10%,#5a2a0a 0,transparent 60%),radial-gradient(800px 500px at 110% 10%,#3a0a5a 0,transparent 55%),#0c0814', acc: '#ff8a1c', t: ['#ffe0b3', '#ff8a1c'], h2: '#ffd9b3', fx: 'bats', deco: '👻', foot: 'Des bonbons ou un sort ? 🍬' },
};
function seasonAuto(d) {
  d = d || new Date(); const m = d.getMonth() + 1, day = d.getDate(), y = d.getFullYear(), md = m * 100 + day, ea = easterDate(y), dd = (a) => Math.round((d - a) / 864e5);
  if (md >= 1201 && md <= 1226) return 'noel'; if (md >= 1227 || md <= 106) return 'nouvelan';
  const e = dd(ea); if (e >= -7 && e <= 1) return 'paques'; const mg = dd(new Date(ea.getFullYear(), ea.getMonth(), ea.getDate() - 47)); if (mg >= -4 && mg <= 1) return 'carnaval';
  if (md >= 208 && md <= 214) return 'valentin'; if (md === 621) return 'musique'; if (md >= 710 && md <= 714) return 'quatorze'; if (md >= 1020 && md <= 1101) return 'halloween';
  if (md < 320) return 'hiver'; if (md < 621) return 'printemps'; if (md < 923) return 'ete'; if (md < 1221) return 'automne'; return 'hiver';
}
function seasonId() { const s = (typeof DB !== 'undefined' && DB.season) || 'auto'; return s === 'auto' ? seasonAuto() : s === 'none' ? null : SEASONS[s] ? s : seasonAuto(); }
function seasonBanner(id) {
  const now = new Date(), y = now.getFullYear(), days = (mo, da, yy) => Math.ceil((new Date(yy || y, mo - 1, da) - new Date(y, now.getMonth(), now.getDate())) / 864e5);
  if (id === 'noel') { const n = days(12, 25); return n > 1 ? `🎄 Noël dans <b>${n} jours</b> !` : n === 1 ? '🎄 C’est le réveillon ce soir !' : n === 0 ? '🎁 Joyeux Noël !' : '🎄 Joyeuses fêtes !'; }
  if (id === 'nouvelan') { const ny = now.getMonth() === 11 ? y + 1 : y, n = now.getMonth() === 11 ? days(1, 1, y + 1) : 0; return n > 0 ? `🎆 Plus que <b>${n} jour${n > 1 ? 's' : ''}</b> avant ${ny} !` : `🥳 Bonne année <b>${ny}</b> !`; }
  if (id === 'valentin') { const n = days(2, 14); return n > 0 ? `💘 Saint-Valentin dans <b>${n} jour${n > 1 ? 's' : ''}</b>` : '💘 Joyeuse Saint-Valentin !'; }
  if (id === 'halloween') { const n = days(10, 31); return n > 0 ? `🎃 Halloween dans <b>${n} jour${n > 1 ? 's' : ''}</b>… 👻` : '🎃 Joyeux Halloween !'; }
  if (id === 'paques') return '🐣 Joyeuses Pâques !'; if (id === 'carnaval') return '🎭 C’est carnaval !'; if (id === 'quatorze') return '🎇 Bon 14 juillet !'; if (id === 'musique') return '🎵 Bonne fête de la musique !';
  return SEASONS[id].e + ' Thème ' + SEASONS[id].n.toLowerCase();
}
function seasonApply() {
  const id = seasonId(), S = id && SEASONS[id]; let st = document.getElementById('season-css'); if (!st) { st = document.createElement('style'); st.id = 'season-css'; document.head.appendChild(st); }
  document.body.dataset.season = id || ''; if (typeof AU !== 'undefined') AU.sea = DB.seaGames === false ? null : id;
  st.textContent = !S ? '' : `body{background:${S.bg};background-attachment:fixed}:root{--acc:${S.acc}}
.logo h1{background:linear-gradient(90deg,${S.t[0]},${S.t[1]});-webkit-background-clip:text;background-clip:text;color:transparent}
section h2{color:${S.h2}}.nbrow button.on{background:${S.acc};box-shadow:0 0 0 4px ${S.acc}44}
.card{box-shadow:0 10px 24px #0006,0 0 0 2px ${S.acc}22 inset}`;
  seasonFx(S ? S.fx : null);
}
/* particules du menu (neige, feuilles, cœurs…) : un canevas derrière le menu, coupé pendant les jeux et sur les appareils lents */
const SEAFX = { kind: null, p: [], cv: null, raf: 0, t: 0 };
function seasonFx(kind) {
  SEAFX.kind = kind; SEAFX.p = [];
  if (!SEAFX.cv) { SEAFX.cv = document.createElement('canvas'); SEAFX.cv.id = 'sfx'; SEAFX.cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'; document.body.insertBefore(SEAFX.cv, document.body.firstChild); const h = document.getElementById('hub'); if (h) { h.style.position = 'relative'; h.style.zIndex = '1'; } }
  if (!SEAFX.raf) SEAFX.raf = requestAnimationFrame(seasonTick);
}
/* ambiance de saison par-dessus les jeux : très discrète (quelques flocons, pétales ou feuilles), coupée sur les appareils lents ou dans les paramètres */
const SEAG = { p: [], t: 0 };
function seasonGameFx(c, W, H) {
  const id = AU.sea, S = id && SEASONS[id]; if (!S || (typeof PERF !== 'undefined' && PERF.lvl >= 1)) return;
  const k = S.fx, N = { snow: 34, hearts: 7, confetti: 14, eggs: 5, petals: 9, notes: 6, sun: 12, leaves: 8, bats: 3, fireworks: 0 }[k] || 0; if (!N) return;
  const now = performance.now(), dt = Math.min(0.05, (now - (SEAG.t || now)) / 1000); SEAG.t = now;
  const EM = { hearts: ['❤️', '💕'], eggs: ['🥚', '🌼'], petals: ['🌸', '💮'], notes: ['🎵', '🎶'], leaves: ['🍂', '🍁'], bats: ['🦇'] }[k];
  if (SEAG.k !== k) { SEAG.k = k; SEAG.p = []; }
  while (SEAG.p.length < N) SEAG.p.push({ x: Math.random() * W, y: SEAG.p.length < N / 2 && !SEAG.on ? Math.random() * H : k === 'hearts' || k === 'notes' || k === 'sun' ? H + 20 : k === 'bats' ? H * Math.random() * 0.5 : -20, s: 0.4 + Math.random(), t: Math.random() * 9, e: EM ? EM[Math.floor(Math.random() * EM.length)] : null, c: ['#ff4d5e', '#ffd84a', '#4dd2ff', '#7ed957'][Math.floor(Math.random() * 4)] });
  SEAG.on = 1; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const q of SEAG.p) { q.t += dt; const up = k === 'hearts' || k === 'notes' || k === 'sun';
    if (k === 'bats') { q.x += (90 + q.s * 60) * dt; q.y += Math.sin(q.t * 4) * 40 * dt; } else { q.y += (up ? -1 : 1) * (k === 'snow' ? 40 + q.s * 60 : 30 + q.s * 30) * dt; q.x += Math.sin(q.t * 1.3 + q.s * 5) * 20 * dt; }
    if (k === 'snow') { c.fillStyle = `rgba(255,255,255,${0.25 + q.s * 0.3})`; c.beginPath(); c.arc(q.x, q.y, 2 + q.s * 3.5, 0, 6.28); c.fill(); }
    else if (k === 'confetti') { c.fillStyle = q.c; c.globalAlpha = 0.5; c.fillRect(q.x, q.y, 9, 5); c.globalAlpha = 1; }
    else if (k === 'sun') { c.fillStyle = `rgba(255,230,140,${0.2 + 0.2 * Math.sin(q.t * 3)})`; c.beginPath(); c.arc(q.x, q.y, 3 + q.s * 3, 0, 6.28); c.fill(); }
    else { c.globalAlpha = 0.32; c.font = `${22 + q.s * 18}px sans-serif`; c.fillText(q.e, q.x, q.y); c.globalAlpha = 1; } }
  c.restore(); SEAG.p = SEAG.p.filter((q) => q.y > -40 && q.y < H + 40 && q.x > -60 && q.x < W + 60);
}
function seasonTick(now) {
  SEAFX.raf = requestAnimationFrame(seasonTick);
  const cv = SEAFX.cv, playing = document.body.classList.contains('playing'), lite = typeof PERF !== 'undefined' && PERF.lvl >= 1;
  if (!cv) return; if (playing || !SEAFX.kind || document.hidden) { if (cv.width) { cv.width = 0; } return; }
  const W = innerWidth, H = innerHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const dt = Math.min(0.05, (now - (SEAFX.t || now)) / 1000); SEAFX.t = now; const c = cv.getContext('2d'); c.clearRect(0, 0, W, H);
  const k = SEAFX.kind, N = lite ? 0 : { snow: 70, fireworks: 4, hearts: 16, confetti: 50, eggs: 12, petals: 22, notes: 16, sun: 22, leaves: 20, bats: 8 }[k] || 0;
  if (!N) return;
  const EM = { hearts: ['❤️', '💖', '💕'], eggs: ['🥚', '🐣', '🌼'], petals: ['🌸', '🌸', '💮'], notes: ['🎵', '🎶', '🎵'], leaves: ['🍂', '🍁', '🍂'], bats: ['🦇', '🦇', '🎃'] }[k];
  while (SEAFX.p.length < N) { const up = k === 'hearts' || k === 'notes' || k === 'sun', side = k === 'bats'; SEAFX.p.push({ x: side ? -40 : Math.random() * W, y: SEAFX.p.length < N / 2 && !SEAFX.init ? Math.random() * H : up ? H + 30 : side ? 40 + Math.random() * H * 0.6 : -30, s: 0.5 + Math.random(), r: Math.random() * 6.28, e: EM ? EM[Math.floor(Math.random() * EM.length)] : null, c: ['#ff4d5e', '#ffd84a', '#4dd2ff', '#7ed957', '#ff9ccf', '#b06bff'][Math.floor(Math.random() * 6)], t: 0 }); }
  SEAFX.init = 1;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const q of SEAFX.p) {
    q.t += dt; q.r += dt * (0.5 + q.s);
    if (k === 'snow') { q.y += (18 + q.s * 30) * dt; q.x += Math.sin(q.t * 1.3 + q.s * 5) * 12 * dt; c.fillStyle = `rgba(255,255,255,${0.35 + q.s * 0.35})`; c.beginPath(); c.arc(q.x, q.y, 1.2 + q.s * 2.4, 0, 6.28); c.fill(); }
    else if (k === 'confetti') { q.y += (40 + q.s * 50) * dt; q.x += Math.sin(q.t * 2 + q.s * 9) * 30 * dt; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c; c.fillRect(-4, -2, 8, 4); c.restore(); }
    else if (k === 'sun') { q.y -= (12 + q.s * 16) * dt; q.x += Math.sin(q.t + q.s * 7) * 8 * dt; c.fillStyle = `rgba(255,230,140,${0.25 + 0.25 * Math.sin(q.t * 3 + q.s * 9)})`; c.beginPath(); c.arc(q.x, q.y, 2 + q.s * 3, 0, 6.28); c.fill(); }
    else if (k === 'fireworks') { if (!q.b || q.t > 2.2) { q.t = 0; q.b = []; q.x = W * (0.15 + Math.random() * 0.7); q.y = H * (0.1 + Math.random() * 0.35); for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.28, v = 60 + Math.random() * 70; q.b.push([Math.cos(a) * v, Math.sin(a) * v]); } }
      const f = Math.max(0, 1 - q.t / 2.2); c.fillStyle = q.c; c.globalAlpha = f; for (const [vx, vy] of q.b) { const x = q.x + vx * q.t, y = q.y + vy * q.t + 30 * q.t * q.t; c.beginPath(); c.arc(x, y, 2.2, 0, 6.28); c.fill(); } c.globalAlpha = 1; }
    else if (k === 'bats') { q.x += (60 + q.s * 60) * dt; q.y += Math.sin(q.t * 4 + q.s * 9) * 30 * dt; c.globalAlpha = 0.6; c.font = `${16 + q.s * 14}px sans-serif`; c.fillText(q.e, q.x, q.y); c.globalAlpha = 1; }
    else { const up = k === 'hearts' || k === 'notes'; q.y += (up ? -1 : 1) * (22 + q.s * 26) * dt; q.x += Math.sin(q.t * 1.4 + q.s * 7) * 22 * dt; c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(q.r) * 0.6); c.globalAlpha = 0.55; c.font = `${14 + q.s * 14}px sans-serif`; c.fillText(q.e, 0, 0); c.restore(); }
  }
  SEAFX.p = SEAFX.p.filter((q) => q.y > -60 && q.y < H + 60 && q.x > -60 && q.x < W + 60);
}

/* ===== Défi du jour / Calendrier de l'Avent ===== */
function dKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function chalGame(key) { /* jeu du défi, tiré au hasard mais toujours le même pour une date donnée (jouable seul contre des robots) */
  let h = 7; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const ok = GAMES.filter((g) => !g.link && humanRange(g)[0] <= 1).sort((a, b) => (a.id < b.id ? -1 : 1)); return ok.length ? ok[h % ok.length] : GAMES[0];
}
function adventOn(d) { d = d || new Date(); return d.getMonth() === 11 && d.getDate() <= 24 && seasonId() === 'noel'; }
function chalDone(key) { return !!(DB.chal && DB.chal[key]); }
function chalStrip() {
  const now = new Date(), today = dKey(now);
  if (adventOn(now)) { const y = now.getFullYear(), done = [...Array(24)].filter((_, i) => chalDone(y + '-12-' + String(i + 1).padStart(2, '0'))).length;
    const doors = [...Array(24)].map((_, i) => { const d = i + 1, key = y + '-12-' + String(d).padStart(2, '0'), g = chalGame(key), st = d > now.getDate() ? 'lock' : chalDone(key) ? 'done' : d === now.getDate() ? 'today' : 'open';
      return `<button class="door ${st}" data-door="${key}" ${st === 'lock' ? 'disabled' : ''}><b>${d}</b><span>${st === 'lock' ? '🎁' : st === 'done' ? '⭐' : g.icon}</span></button>`; }).join('');
    return `<section class="advent"><h2>🗓️ Calendrier de l’Avent <small>⭐ ${done}/24${done === 24 ? ' · 🎄 Lutin d’or !' : ''}</small></h2><div class="doors">${doors}</div></section>`; }
  const g = chalGame(today), ok = chalDone(today);
  return `<section class="advent"><h2>🎯 Défi du jour <small>${DB.chalStreak ? '🔥 ' + DB.chalStreak + ' jour' + (DB.chalStreak > 1 ? 's' : '') + ' de suite' : ''}</small></h2><button class="daily ${ok ? 'done' : ''}" data-door="${today}"><span>${g.icon}</span><div><b>${ok ? 'Défi réussi ! ⭐' : 'Gagne une manche à ' + g.name}</b><small>${ok ? 'Reviens demain pour un nouveau défi' : 'Un nouveau jeu chaque jour'}</small></div></button></section>`;
}
function openChal(key) {
  const g = chalGame(key), ok = chalDone(key), d = +key.slice(8), adv = key.slice(5, 7) === '12' && d <= 24;
  const s = sheet(`<div class="res"><div class="trophy">${ok ? '⭐' : g.icon}</div><h2>${adv ? 'Jour ' + d + ' de l’Avent' : 'Défi du jour'}</h2><p class="how">${ok ? 'Bravo, ce défi est déjà réussi !' : 'Gagne une manche à <b>' + g.name + '</b> (contre des robots ou entre amis) pour gagner une étoile.'}</p><div class="btns"><button class="go" id="go">${ok ? 'Rejouer' : 'Relever le défi'} ${g.icon}</button><button class="ghost" id="no">Plus tard</button></div></div>`);
  $('#go', s).onclick = () => { closeSheet(); DB.chalCur = key; saveDB(); openGame(g.id); }; $('#no', s).onclick = closeSheet;
}
function chalWin(gid) { /* appelé quand un joueur humain gagne une manche */
  const keys = [DB.chalCur, dKey(new Date())].filter(Boolean); for (const key of keys) { if (chalDone(key) || chalGame(key).id !== gid) continue;
    DB.chal = DB.chal || {}; DB.chal[key] = 1; const today = dKey(new Date()); if (key === today) { const y = new Date(); y.setDate(y.getDate() - 1); DB.chalStreak = chalDone(dKey(y)) ? (DB.chalStreak || 0) + 1 : 1; } saveDB();
    const adv = key.slice(5, 7) === '12' && +key.slice(8) <= 24, n = adv ? Object.keys(DB.chal).filter((k) => k.slice(0, 8) === key.slice(0, 8) && +k.slice(8) <= 24).length : 0;
    chalToast(adv ? '🎄 Défi de l’Avent réussi ! ⭐ ' + n + '/24' : '🎯 Défi du jour réussi ! ⭐'); fx('big'); break; }
}
function chalToast(txt) { let t = document.getElementById('ctoast'); if (!t) { t = document.createElement('div'); t.id = 'ctoast'; document.body.appendChild(t); } t.textContent = txt; t.className = 'on'; clearTimeout(t._h); t._h = setTimeout(() => (t.className = ''), 3200); }
let HUB_FOCUS = null; /* jeu à recentrer quand on revient au menu */
function hubFocus() { const id = HUB_FOCUS; if (!id || E.running) return; const el = document.querySelector('#hub .card[data-g="' + id + '"]'); if (!el) return; HUB_FOCUS = null;
  const go = () => { try { el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); } catch (e) { el.scrollIntoView(); } };
  go(); requestAnimationFrame(() => { go(); setTimeout(go, 120); }); }
function vrMode() { return !!(DB.vrMode && navigator.xr && VR.ok); }
function vrCompat(g) { return !g.link && !(g.tilt && g.input !== 'stick'); } /* jouable dans le casque : tout jeu de l'appli (1 joueur + robots), sauf lien externe ou inclinaison obligatoire */
function renderHub() {
  const hub = $('#hub'), SEA = seasonId() ? SEASONS[seasonId()] : null;
  const nb = vrMode() ? 1 : DB.nb || 1; /* en VR : un casque, un joueur (+ robots) */
  const card = (g) => {
    const [a, b] = humanRange(g), ok = nb >= a && nb <= b;
    const badge = ok ? (b === 1 ? (g.onlineMax ? 'Solo · en ligne ' + g.onlineMax : 'Solo') : a === b ? a + ' 👤' : a + '–' + b + ' 👤') : '🔒 ' + needText(g);
    return `<button class="card ${ok ? '' : 'off'}" data-g="${g.id}" ${g.link ? 'data-link="' + g.link + '"' : ''} style="--a:${g.grad[0]};--b:${g.grad[1]}">
      <span class="ce">${g.icon}</span><b>${g.name}</b><small>${g.tag}</small><em>${badge}</em></button>`;
  };
  const soon = ([n, e]) => `<div class="card soon"><span class="ce">${e}</span><b>${n}</b><small>Bientôt</small><em>🔒</em></div>`;
  let rows = ''; const VRM = vrMode();
  for (const cat of CATS) {
    if (cat.vr && !VRM) continue; /* mode VR : les jeux en vraie 3D d'abord, puis tous les jeux jouables dans le casque (affichés sur un écran géant) */
    const gs = cat.vr ? GAMES.filter((g) => g.vr3d && !g.link) : LINKS.filter((g) => g.cat === cat.id && (!VRM || vrCompat(g))).concat(GAMES.filter((g) => g.cat === cat.id && (!VRM || vrCompat(g)))); if (!gs.length) continue;
    rows += `<section${cat.vr ? ' class="vrsec"' : ''}><h2>${cat.e} ${cat.n}</h2><div class="rowwrap"><button class="rarr l" aria-label="Défiler à gauche">‹</button><div class="row">${gs.map((g) => (VRM && g.vr3d ? card(g).replace('<button class="card', '<button class="card vr').replace('</em></button>', '</em><i class="vrb">🥽 3D</i></button>') : card(g))).join('')}${VRM ? '' : cat.soon.map(soon).join('')}</div><button class="rarr r" aria-label="Défiler à droite">›</button></div></section>`;
  }
  hub.innerHTML = `
    <header class="top">
      <div class="logo"><span class="dots"><i></i><i></i><i></i><i></i></span><div><h1>La Récré${SEA ? ' <span class="sdeco">' + SEA.e + '</span>' : ''} <span class="ver">${typeof APP_VER !== 'undefined' ? APP_VER : ''}</span></h1><p>${GAMES.length} mini-jeux · seul ou jusqu’à 4</p></div></div>
      <div class="tbtns">${VR.ok ? '<button class="icon vrt' + (VRM ? ' on' : '') + '" id="vrm" aria-label="Mode VR">🥽</button>' : ''}<button class="icon" id="snd" aria-label="Son">${SOUND ? '🔊' : '🔇'}</button><button class="icon" id="cfg" aria-label="Paramètres">⚙️</button></div>
    </header>
    ${SEA && SEA.garland ? '<div class="garland">' + [...Array(24)].map((_, i) => '<i style="--d:' + (i % 4) * 0.35 + 's;--c:' + ['#ff4d5e', '#ffd84a', '#4dd2ff', '#7ed957'][i % 4] + '"></i>').join('') + '</div>' : ''}
    ${SEA ? '<div class="sban"><div>' + seasonBanner(seasonId()) + '</div><span>' + SEA.deco + '</span></div>' : ''}
    ${VRM ? '<div class="vrban"><b>🥽 Mode VR</b><span>Seuls les jeux jouables dans le casque sont affichés, et ils s’y lancent directement. Les jeux « 3D » sont en vrai volume, les autres sur un écran géant.</span><button id="vroff">Quitter</button></div>' : ''}
    <div class="quick">
      <button class="qb" data-q="rand" style="--a:#7b5cff;--b:#4b2bb8"><span>🎲</span><b>Au hasard</b><small>${VRM ? 'Un jeu surprise en VR' : 'Un jeu surprise'}</small></button>
      ${VRM ? '' : '<button class="qb" data-q="party" style="--a:#ff6b8a;--b:#b4235a"><span>🎉</span><b>Soirée</b><small>Tournoi de plusieurs jeux</small></button>\n      <button class="qb" data-q="online" style="--a:#37c8ff;--b:#1b6fd1"><span>🌐</span><b>En ligne</b><small>Chacun son téléphone</small></button>'}
      <button class="qb" data-q="players" style="--a:#ffc53d;--b:#d07a12"><span>👤</span><b>Joueurs</b><small>Profils & étoiles</small></button>
    </div>
    ${VRM ? '' : '<div class="nbrow"><span>Ici, nous sommes</span>' + [1, 2, 3, 4].map((n) => `<button data-nb="${n}" class="${nb === n ? 'on' : ''}">${n}</button>`).join('') + '</div>'}
    ${chalStrip()}
    ${podiumStrip()}
    ${rows}
    <footer>${SEA ? SEA.foot + '<br>' : ''}Astuce : posez la tablette à plat, chacun prend un coin 🙂</footer>`;
  seasonApply();
  setTimeout(hubFocus, 0);
  hub.querySelectorAll('[data-door]').forEach((b) => (b.onclick = () => openChal(b.dataset.door)));
  hub.querySelectorAll('.card[data-g]').forEach((b) => (b.onclick = () => {
    const g = GMAP[b.dataset.g];
    if (b.classList.contains('off')) {
      const s = sheet(`<div class="res"><div class="trophy">${g.icon}</div><h2>${g.name}</h2><p class="how">${needText(g, true)}</p><div class="btns"><button class="go" id="ok">Compris</button>${g.onlineMax ? '<button class="ghost" id="ol">🌐 Jouer en ligne</button>' : ''}</div></div>`, 'center');
      $('#ok', s).onclick = closeSheet; const ol = $('#ol', s); if (ol) ol.onclick = () => { closeSheet(); openOnline(); };
      return;
    }
    if (g.link) { location.href = g.link; return; }
    openGame(g.id);
  }));
  hub.querySelectorAll('.rowwrap').forEach((w) => { const r = w.querySelector('.row'); w.querySelector('.l').onclick = () => r.scrollBy({ left: -r.clientWidth * 0.8, behavior: 'smooth' }); w.querySelector('.r').onclick = () => r.scrollBy({ left: r.clientWidth * 0.8, behavior: 'smooth' }); });
  hub.querySelectorAll('[data-nb]').forEach((b) => (b.onclick = () => { DB.nb = +b.dataset.nb; saveDB(); playSfx('pop'); const y = window.scrollY; renderHub(); window.scrollTo(0, y); }));
  hub.querySelectorAll('.qb').forEach((b) => (b.onclick = () => {
    const q = b.dataset.q;
    if (q === 'rand') { const ok = GAMES.filter((g) => { const [a, b] = humanRange(g); return !g.link && (!VRM || vrCompat(g)) && nb >= a && nb <= b; }); openGame(pick(ok.length ? ok : GAMES).id); }
    else if (q === 'party') openParty();
    else if (q === 'online') openOnline();
    else openPlayers();
  }));
  $('#cfg').onclick = openSettings;
  const vt = (on) => { DB.vrMode = on ? 1 : 0; saveDB(); playSfx('pop'); renderHub(); window.scrollTo(0, 0); };
  if ($('#vrm')) $('#vrm').onclick = () => vt(!VRM); if ($('#vroff')) $('#vroff').onclick = () => vt(false);
  $('#snd').onclick = () => { SOUND = !SOUND; DB.sound = SOUND; saveDB(); $('#snd').textContent = SOUND ? '🔊' : '🔇'; auVolumes(); if (SOUND) { musicPlay(menuStyle()); playSfx('pop'); } };
}
function podiumStrip() {
  if (!DB.profiles.length) return '';
  const ps = DB.profiles.slice().sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 6);
  return `<div class="stars-strip">${ps.map((p, i) => `<div class="sp"><span>${p.emo}</span><b>${esc(p.name)}</b><small>⭐ ${p.stars || 0}</small>${i === 0 && p.stars ? '<i>👑</i>' : ''}</div>`).join('')}</div>`;
}

const CTRL_HINT = { tap: '👆 On touche directement le plateau, chacun son tour.', stick: '🕹️ Chaque joueur a un stick dans son coin : pose le doigt et fais-le glisser.', flick: '👉 On lance d’un geste du doigt, depuis sa zone.', button: '🔘 Chaque joueur a un gros bouton dans son coin de l’écran.', touch: '✋ Pose le doigt sur ta moitié ou ton coin de l’écran : ton personnage suit ton doigt.', raw: '👆 On touche et on fait glisser directement sur le plateau.' };
function rulesHtml(g) { return `<p class="how">${g.how}</p>${CTRL_HINT[g.input] ? `<p class="hint">${CTRL_HINT[g.input]}</p>` : ''}${isPC() && KB_HINT[g.input] ? `<p class="hint kb">⌨️ ${KB_HINT[g.input]}</p>` : ''}`; }
function showRules(back) {
  const g = E.g; if (!g) return;
  const s = sheet(`<div class="sh-head" style="--a:${g.grad[0]};--b:${g.grad[1]}"><span class="he">${g.icon}</span><div><h3>${g.name}</h3><p>${g.tag}</p></div></div>${rulesHtml(g)}<div class="btns"><button class="go" id="bk">Retour</button></div>`);
  $('#bk', s).onclick = () => { closeSheet(); back(); };
  const t0 = performance.now(); s.addEventListener('click', (e) => { if (e.target === s && performance.now() - t0 > 450) back(); });
}
const isPC = () => { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { return false; } };
const KB_HINT = {
  button: 'Au clavier : joueur 1 Espace, joueur 2 Entrée, joueur 3 H, joueur 4 0 du pavé numérique. Seul : clic n’importe où.',
  stick: 'Au clavier : joueur 1 Z Q S D (W A S D en QWERTY), joueur 2 les flèches, joueur 3 I J K L, joueur 4 pavé 8 4 5 6. Ou cliquer-glisser à la souris.',
  touch: 'À la souris : ta raquette suit le pointeur. Au clavier : joueur 1 Z Q S D, joueur 2 les flèches.',
  tap: 'À la souris : clique directement sur le plateau.',
  flick: 'À la souris : clique sur ta bille et lance-la d’un geste rapide.',
  raw: 'Au clavier : joueur 1 Q/D pour bouger, Z sauter, Espace frapper ; joueur 2 ← → bouger, ↑ sauter, Entrée frapper.',
};
function humanRange(g) { return g.humans || [1, g.max]; }
function needText(g, long) {
  const [a, b] = humanRange(g);
  if (b === 1) return long ? 'Sur un même appareil, ce jeu se joue seul. À plusieurs, chacun prend son téléphone : menu En ligne' + (g.onlineMax ? ' (jusqu’à ' + g.onlineMax + ')' : '') + '.' : 'Solo' + (g.onlineMax ? ' · en ligne' : '');
  if (a > 1) return long ? 'Ce jeu demande au moins ' + a + ' joueurs sur l’appareil.' : a + ' joueurs min.';
  return long ? 'Ce jeu se joue de ' + a + ' à ' + b + ' joueurs sur un même appareil.' : b + ' joueurs max';
}

const LINKS = [{ id: 'bdbfull', name: 'Bris de Briques', icon: '🧱', cat: 'modernes', grad: ['#3a0d1f', '#c9a24a'], tag: 'Le jeu complet : 42 niveaux et 3 modes', max: 2, humans: [1, 2], onlineMax: 2, link: 'briques/' }];
LINKS.forEach((l) => (GMAP[l.id] = l));

/* ---------- Feuilles (modales) ---------- */
function sheet(html, cls) {
  closeSheet();
  const w = document.createElement('div'); w.className = 'sheet-wrap'; w.id = 'sheet';
  w.innerHTML = `<div class="sheet ${cls || ''}">${html}</div>`;
  const t0 = performance.now();
  w.addEventListener('click', (e) => { if (e.target === w && performance.now() - t0 > 450) closeSheet(); });
  document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
  w.querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeSheet));
  return w;
}
function closeSheet() { const s = $('#sheet'); if (s) s.remove(); }

/* ---------- Composition des équipes ---------- */
function resolveLineup(lu) {
  let bi = 0, gi = 0;
  return lu.map((x) => {
    if (x.k === 'p') { const p = prof(x.id); if (p) return { name: p.name, emo: p.emo, pid: p.id }; }
    if (x.k === 'bot') return { name: BOT_NAMES[bi++ % 4], emo: '🤖', bot: DB.diff || 2 };
    gi++; return { name: 'Invité ' + gi, emo: ['🙂', '😎', '🤓', '😺'][gi - 1] || '🙂' };
  });
}
function cleanLineup() { DB.lineup = (DB.lineup || []).filter((x) => x.k !== 'p' || prof(x.id)).slice(0, 4); }
function lineupBlock(root, min, max, onChange) {
  const draw = () => {
    cleanLineup();
    const lu = DB.lineup, pl = resolveLineup(lu);
    let slots = '';
    for (let i = 0; i < 4; i++) {
      const p = pl[i];
      if (i >= max) { slots += `<div class="slot off"></div>`; continue; }
      slots += p ? `<button class="slot" data-i="${i}" style="--c:${SEATS[i].c};--d:${SEATS[i].d}"><span>${p.emo}</span><b>${esc(p.name)}</b><small>${CORNER_ARW[i]} ${p.bot ? BOTLV[p.bot] : 'retirer'}</small></button>`
        : `<div class="slot empty" style="--c:${SEATS[i].c}"><span>＋</span><small>${CORNER_ARW[i]}</small></div>`;
    }
    const used = new Set(lu.filter((x) => x.k === 'p').map((x) => x.id));
    const full = lu.length >= max;
    const chips = DB.profiles.filter((p) => !used.has(p.id)).map((p) => `<button class="chip" data-add="p:${p.id}" ${full ? 'disabled' : ''}>${p.emo} ${esc(p.name)}</button>`).join('')
      + `<button class="chip bot" data-add="bot" ${full ? 'disabled' : ''}>🤖 Robot</button><button class="chip" data-add="g" ${full ? 'disabled' : ''}>🙂 Invité</button><button class="chip new" data-add="new">＋ Nouveau joueur</button>`;
    const hasBot = lu.some((x) => x.k === 'bot');
    root.innerHTML = `<div class="slots">${slots}</div><div class="chips">${chips}</div>
      ${hasBot ? `<div class="seg"><span>Robots</span>${[1, 2, 3].map((l) => `<button data-lv="${l}" class="${DB.diff === l ? 'on' : ''}">${BOTLV[l]}</button>`).join('')}</div>` : ''}`;
    root.querySelectorAll('.slot[data-i]').forEach((b) => (b.onclick = () => { DB.lineup.splice(+b.dataset.i, 1); saveDB(); draw(); }));
    root.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.add;
      if (a === 'new') { editProfile(null, (p) => { if (DB.lineup.length < max) DB.lineup.push({ k: 'p', id: p.id }); saveDB(); draw(); }, true); return; }
      if (DB.lineup.length >= max) return;
      if (a === 'bot') DB.lineup.push({ k: 'bot' }); else if (a === 'g') DB.lineup.push({ k: 'g' }); else DB.lineup.push({ k: 'p', id: a.slice(2) });
      saveDB(); draw(); playSfx('pop');
    }));
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { DB.diff = +b.dataset.lv; saveDB(); draw(); }));
    onChange && onChange(DB.lineup.length);
  };
  draw();
  return draw;
}

/* ---------- Fiche d'un jeu ---------- */
function openGame(id, ...rest) { HUB_FOCUS = id; return openGame0(id, ...rest); }
function openGame0(gid, opt) {
  const g = GMAP[gid], vr = !!((opt && opt.vr) || vrMode());
  const w = sheet(`
    <div class="sh-head" style="--a:${g.grad[0]};--b:${g.grad[1]}"><span class="he">${g.icon}</span><div><h3>${g.name}</h3><p>${g.tag}</p></div><button class="x" data-close>✕</button></div>
    ${rulesHtml(g)}
    ${g.tilt ? `<div class="seg" id="tl"><span>Contrôle</span><button data-t="1" class="${DB.tilt !== false ? 'on' : ''}">📱 Gyroscope</button><button data-t="0" class="${DB.tilt !== false ? '' : 'on'}">🕹️ Stick</button></div>` : ''}
    ${g.onlineOnly ? `<p class="hint">👥 ${g.onlineOnly}</p>` : ''}
    <h4>Joueurs</h4><div id="lu"></div>
    <p class="need" id="need"></p>
    ${vr ? '<p class="hint">🥽 La partie démarre directement dans le casque (vraie 3D). Sans casque, elle se lance à l’écran.</p>' : ''}
    <button class="go" id="go">${vr ? '🥽 Jouer en VR !' : 'Jouer !'}</button>`);
  const upd = (n) => {
    const ok = n >= 1;
    $('#go', w).disabled = !ok;
    $('#need', w).textContent = !ok ? 'Ajoute au moins un joueur.' : n < g.min ? '🤖 Des robots compléteront la partie (' + g.min + ' joueurs).' : '';
    $('#need', w).style.color = ok ? 'var(--mut)' : '';
  };
  lineupBlock($('#lu', w), g.min, g.max, upd);
  w.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { DB.tilt = b.dataset.t === '1'; saveDB(); w.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#go', w).onclick = async () => {
    closeSheet();
    if (g.tilt && DB.tilt !== false) { const ok = await tiltStart(); if (!ok) tiltStop(); } else tiltStop();
    playLocal(gid, resolveLineup(DB.lineup.slice(0, g.max)));
    if (vr && typeof vrStart === 'function' && navigator.xr) vrStart(); /* dans le même geste (clic) : le navigateur autorise l'ouverture du casque */
  };
}

function playLocal(gid, players, party) {
  const g = GMAP[gid];
  /* aucun humain choisi (équipe vide sur ce téléphone) : on joue quand même, ce n'est pas aux robots de jouer seuls */
  if (!party && !players.some((p) => !p.bot)) { const P = (DB.profiles || [])[0]; players.unshift(P ? { name: P.name, emo: P.emo, pid: P.id } : { name: 'Joueur', emo: '🙂' }); }
  players = players.slice(0, g.max);
  if (g.tilt && E.tilt && E.tilt.on) tiltRecal();
  while (players.length < g.min) players.push({ name: BOT_NAMES[players.length % 4], emo: '🤖', bot: DB.diff || 2, temp: 1 });
  CUR = { gid, players, party: !!party, mode: 'local' };
  const st = newState(g, players);
  startEngine(g, st, 'local', { onOver: (rk) => matchOver(rk) });
}

/* ---------- Récompenses ---------- */
function award(rk, players, gid) {
  const multi = players.length > 1;
  for (const r of rk) {
    const pl = players[r.seat]; if (!pl || !pl.pid) continue;
    const p = prof(pl.pid); if (!p) continue;
    p.played = (p.played || 0) + 1;
    const gain = multi ? [3, 2, 1, 0][r.place] || 0 : 1;
    p.stars = (p.stars || 0) + gain; r.gain = gain;
    if (r.place === 0 && multi) { p.wins = p.wins || {}; p.wins[gid] = (p.wins[gid] || 0) + 1; }
  }
  saveDB();
}
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];
function rankList(rk, players, extra) {
  return `<ol class="rank">${rk.map((r) => {
    const p = players[r.seat] || r;
    return `<li style="--c:${SEATS[r.seat].c}"><span class="m">${MEDALS[r.place]}</span><span class="e">${p.emo}</span><b>${esc(p.name)}</b><span class="s">${extra ? extra(r) : r.score}</span>${r.gain ? `<i>+${r.gain}⭐</i>` : ''}</li>`;
  }).join('')}</ol>`;
}
function matchOver(rk, awarded) {
  const g = GMAP[CUR.gid];
  const w = rk.filter((r) => r.place === 0);
  const title = CUR.players.length === 1 ? 'Partie terminée !' : w.length > 1 ? 'Égalité !' : `${CUR.players[w[0].seat].emo} ${esc(CUR.players[w[0].seat].name)} gagne !`;
  /* en VR : on reste dans le casque, la console propose Rejouer / Quitter */
  if (!awarded && typeof VR !== 'undefined' && VR.s && E.xr && CUR.mode === 'local' && !CUR.party) {
    award(rk, CUR.players, CUR.gid); playSfx('big');
    const tt = CUR.players.length === 1 ? 'Partie terminée !' : w.length > 1 ? 'Égalité !' : CUR.players[w[0].seat].name + ' gagne !';
    E.vrOver = { rk, title: tt, lines: rk.slice().sort((a, b) => a.place - b.place).map((r) => { const p = CUR.players[r.seat] || r; return MEDALS[r.place] + ' ' + p.emo + ' ' + p.name + ' — ' + r.score; }) }; return;
  }
  stopEngine();
  if (CUR.mode === 'local' && !awarded) award(rk, CUR.players, CUR.gid);
  if (CUR.party) return partyNext(rk);
  playSfx('big');
  const s = sheet(`<div class="res"><div class="trophy">🏆</div><h2>${title}</h2><p class="sub">${g.icon} ${g.name}</p>
    ${rankList(rk, CUR.players)}
    <div class="btns"><button class="go" id="again">Rejouer</button><button class="ghost" id="menu">Autres jeux</button></div></div>`, 'center');
  confetti(s);
  $('#again', s).onclick = () => { closeSheet(); playLocal(CUR.gid, CUR.players.filter((p) => !p.temp)); };
  $('#menu', s).onclick = () => { closeSheet(); renderHub(); };
}
UI.pause = function () {
  if (!E.running) return;
  if (E.mode !== 'local') {
    const s = sheet(`<h3 class="ttl">Partie en ligne</h3><div class="btns col"><button class="go" id="stay">Continuer</button><button class="ghost" id="rul">📖 Règles et contrôles</button><button class="ghost" id="lg">${NET.host ? '↩️ Arrêter ce jeu (retour au salon)' : '↩️ Quitter ce jeu (rester dans la partie)'}</button><button class="ghost" id="quit">🚪 Quitter la partie en ligne</button></div>`, 'center');
    $('#stay', s).onclick = closeSheet;
    $('#rul', s).onclick = () => { closeSheet(); showRules(() => {}); };
    $('#lg', s).onclick = () => { closeSheet(); netLeaveGame(); };
    $('#quit', s).onclick = () => { closeSheet(); netLeave(); };
    return;
  }
  E.paused = true;
  const s = sheet(`<h3 class="ttl">Pause</h3><div class="btns col">
    <button class="go" id="res">Reprendre</button><button class="ghost" id="rul">📖 Règles et contrôles</button><button class="ghost" id="rst">Recommencer</button><button class="ghost" id="quit">Quitter</button></div>`, 'center');
  const resume = () => { closeSheet(); E.paused = false; E.lastT = performance.now(); };
  const t1 = performance.now();
  s.addEventListener('click', (e) => { if (e.target === s && performance.now() - t1 > 450) resume(); });
  $('#res', s).onclick = resume;
  $('#rul', s).onclick = () => { closeSheet(); showRules(() => { E.paused = false; UI.pause(); }); };
  $('#rst', s).onclick = () => { closeSheet(); stopEngine(); playLocal(CUR.gid, CUR.players.filter((p) => !p.temp), CUR.party); };
  $('#quit', s).onclick = () => { closeSheet(); stopEngine(); PARTY = null; renderHub(); };
};

/* ---------- Soirée ---------- */
function openParty() {
  const w = sheet(`
    <div class="sh-head" style="--a:#ff6b8a;--b:#b4235a"><span class="he">🎉</span><div><h3>Soirée</h3><p>Un tournoi de jeux tirés au sort</p></div><button class="x" data-close>✕</button></div>
    <p class="how">Chaque jeu rapporte des points : 3 au premier, 2 au deuxième, 1 au troisième. À la fin, podium !</p>
    <h4>Joueurs</h4><div id="lu"></div>
    <h4>Nombre de jeux</h4><div class="seg big" id="nb">${[3, 5, 8, 10].map((n) => `<button data-n="${n}" class="${n === 5 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="need" id="need"></p>
    <button class="go" id="go">Lancer la soirée</button>`);
  let nb = 5;
  w.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { nb = +b.dataset.n; w.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('on', x === b)); }));
  lineupBlock($('#lu', w), 1, 4, (n) => { $('#go', w).disabled = n < 2; $('#need', w).textContent = n < 2 ? 'Il faut au moins 2 joueurs (les robots comptent).' : ''; });
  $('#go', w).onclick = () => {
    const players = resolveLineup(DB.lineup);
    let pool = [];
    while (pool.length < nb) pool = pool.concat(shuffle(GAMES.map((g) => g.id)));
    PARTY = { players, games: pool.slice(0, nb), i: 0, pts: players.map(() => 0) };
    closeSheet(); partyInter();
  };
}
function partyStand() {
  const rk = PARTY.players.map((p, i) => ({ seat: i, score: PARTY.pts[i] })).sort((a, b) => b.score - a.score);
  let pl = 0; rk.forEach((r, i) => { if (i && r.score < rk[i - 1].score) pl = i; r.place = pl; });
  return rk;
}
function partyInter() {
  const g = GMAP[PARTY.games[PARTY.i]];
  const s = sheet(`<div class="res"><p class="sub">Jeu ${PARTY.i + 1} / ${PARTY.games.length}</p>
    <div class="trophy">${g.icon}</div><h2>${g.name}</h2><p class="how">${g.how}</p>
    ${PARTY.i ? rankList(partyStand(), PARTY.players, (r) => r.score + ' pts') : ''}
    <div class="btns"><button class="go" id="go">C’est parti !</button><button class="ghost" id="skip">Passer ce jeu</button><button class="ghost" id="stop">Arrêter</button></div></div>`, 'center');
  $('#go', s).onclick = () => { closeSheet(); playLocal(g.id, PARTY.players, true); };
  $('#skip', s).onclick = () => { PARTY.games[PARTY.i] = pick(GAMES.filter((x) => x.id !== g.id)).id; partyInter(); };
  $('#stop', s).onclick = () => { closeSheet(); PARTY = null; renderHub(); };
}
function partyNext(rk) {
  const n = PARTY.players.length;
  for (const r of rk) if (r.seat < n) PARTY.pts[r.seat] += [3, 2, 1, 0][r.place] || 0;
  PARTY.i++;
  if (PARTY.i < PARTY.games.length) { playSfx('win'); return partyInter(); }
  const fin = partyStand();
  for (const r of fin) { const p = PARTY.players[r.seat]; if (p.pid && r.place === 0) { const q = prof(p.pid); if (q) { q.stars = (q.stars || 0) + 5; q.parties = (q.parties || 0) + 1; r.gain = 5; } } }
  saveDB(); playSfx('big');
  const top = fin.filter((r) => r.place === 0).map((r) => PARTY.players[r.seat]);
  const pod = [1, 0, 2].map((k) => fin[k] ? `<div class="pod p${k}" style="--c:${SEATS[fin[k].seat].c}"><span>${PARTY.players[fin[k].seat].emo}</span><b>${esc(PARTY.players[fin[k].seat].name)}</b><div>${MEDALS[fin[k].place]}<small>${fin[k].score} pts</small></div></div>` : '<div class="pod"></div>').join('');
  const s = sheet(`<div class="res"><h2>${top.length > 1 ? 'Égalité au sommet !' : '👑 ' + esc(top[0].name) + ' remporte la soirée !'}</h2>
    <div class="podium">${pod}</div>${rankList(fin, PARTY.players, (r) => r.score + ' pts')}
    <div class="btns"><button class="go" id="menu">Retour à l’accueil</button></div></div>`, 'center');
  confetti(s, 160);
  $('#menu', s).onclick = () => { closeSheet(); PARTY = null; renderHub(); };
}

/* ---------- Profils ---------- */
function openPlayers() {
  const list = DB.profiles.map((p) => {
    const w = Object.values(p.wins || {}).reduce((a, b) => a + b, 0);
    const best = Object.entries(p.wins || {}).sort((a, b) => b[1] - a[1])[0];
    return `<div class="prow"><span class="pe">${p.emo}</span><div><b>${esc(p.name)}</b><small>⭐ ${p.stars || 0} · 🏆 ${w} victoire${w > 1 ? 's' : ''}${best ? ' · jeu fétiche : ' + GMAP[best[0]].icon : ''}${p.parties ? ' · 👑 ' + p.parties + ' soirée' + (p.parties > 1 ? 's' : '') : ''}</small></div><button class="icon" data-ed="${p.id}">✏️</button></div>`;
  }).join('') || '<p class="how">Aucun joueur pour l’instant. Crée un profil pour chaque membre de la famille : il gagne des étoiles à chaque partie.</p>';
  const s = sheet(`<div class="sh-head" style="--a:#ffc53d;--b:#d07a12"><span class="he">👤</span><div><h3>Joueurs</h3><p>Profils, étoiles et trophées</p></div><button class="x" data-close>✕</button></div>
    <div class="plist">${list}</div>
    <button class="go" id="add">＋ Nouveau joueur</button>
    <div class="btns"><button class="ghost" id="exp">Exporter</button><button class="ghost" id="imp">Importer</button></div>`);
  s.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => editProfile(prof(b.dataset.ed), openPlayers)));
  $('#add', s).onclick = () => editProfile(null, openPlayers);
  $('#exp', s).onclick = () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, profiles: DB.profiles }))));
    const x = sheet(`<h3 class="ttl">Exporter les joueurs</h3><p class="how">Copie ce code et colle-le dans « Importer » sur un autre appareil ou dans la version installée.</p><textarea readonly id="cd">${code}</textarea><div class="btns"><button class="go" id="cp">Copier le code</button><button class="ghost" id="bk">Retour</button></div>`, 'center');
    $('#cp', x).onclick = () => { const t = $('#cd', x); t.select(); try { navigator.clipboard.writeText(code); } catch (e) { document.execCommand('copy'); } $('#cp', x).textContent = 'Copié ✓'; };
    $('#bk', x).onclick = openPlayers;
  };
  $('#imp', s).onclick = () => {
    const x = sheet(`<h3 class="ttl">Importer des joueurs</h3><p class="how">Colle ici le code exporté. Les joueurs du code remplaceront ceux de même nom.</p><textarea id="cd" placeholder="Colle le code ici"></textarea><p class="need" id="err"></p><div class="btns"><button class="go" id="ok">Importer</button><button class="ghost" id="bk">Retour</button></div>`, 'center');
    $('#bk', x).onclick = openPlayers;
    $('#ok', x).onclick = () => {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob($('#cd', x).value.trim()))));
        for (const p of d.profiles || []) { const i = DB.profiles.findIndex((q) => q.id === p.id || q.name === p.name); if (i >= 0) DB.profiles[i] = p; else DB.profiles.push(p); }
        saveDB(); renderHub(); openPlayers();
      } catch (e) { $('#err', x).textContent = 'Ce code n’est pas valide.'; }
    };
  };
}
function editProfile(p, back, fromLineup) {
  const isNew = !p;
  let emo = p ? p.emo : pick(AVATARS.filter((a) => !DB.profiles.some((q) => q.emo === a)).concat(AVATARS));
  const prevSheet = fromLineup ? $('#sheet') : null;
  if (prevSheet) prevSheet.style.display = 'none';
  const w = document.createElement('div'); w.className = 'sheet-wrap on top2';
  w.innerHTML = `<div class="sheet center"><h3 class="ttl">${isNew ? 'Nouveau joueur' : 'Modifier le joueur'}</h3>
    <div class="bigav" id="av">${emo}</div>
    <input id="nm" maxlength="12" placeholder="Prénom" value="${p ? esc(p.name) : ''}">
    <div class="avs">${AVATARS.map((a) => `<button data-a="${a}" class="${a === emo ? 'on' : ''}">${a}</button>`).join('')}</div>
    <div class="btns"><button class="go" id="ok">${isNew ? 'Créer' : 'Enregistrer'}</button>${isNew ? '' : '<button class="ghost danger" id="del">Supprimer</button>'}<button class="ghost" id="cn">Annuler</button></div></div>`;
  document.body.appendChild(w);
  const close = () => { w.remove(); if (prevSheet) prevSheet.style.display = ''; };
  w.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { emo = b.dataset.a; $('#av', w).textContent = emo; w.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#cn', w).onclick = () => { close(); if (!fromLineup && back) back(); };
  $('#ok', w).onclick = () => {
    const name = $('#nm', w).value.trim() || 'Joueur';
    if (isNew) { p = { id: uid(), name, emo, stars: 0, wins: {}, played: 0 }; DB.profiles.push(p); } else { p.name = name; p.emo = emo; }
    saveDB(); renderHub(); close(); back && back(p);
  };
  if (!isNew) $('#del', w).onclick = () => {
    if (!confirmBox(w, `Supprimer ${p.name} et ses étoiles ?`, () => { DB.profiles = DB.profiles.filter((q) => q.id !== p.id); cleanLineup(); saveDB(); renderHub(); close(); back && back(); })) return;
  };
  setTimeout(() => $('#nm', w).focus(), 50);
}
function confirmBox(w, msg, yes) {
  const b = $('.btns', w);
  b.innerHTML = `<p class="need">${esc(msg)}</p><button class="go danger" id="y">Oui, supprimer</button><button class="ghost" id="n">Non</button>`;
  $('#y', w).onclick = yes; $('#n', w).onclick = () => { w.remove(); openPlayers(); };
  return false;
}

/* ---------- Paramètres & partage ---------- */
let INSTALL_EVT = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); INSTALL_EVT = e; });
function isHosted() { return location.protocol === 'https:' && !/claude|anthropic|usercontent|localhost/.test(location.hostname); }
function shareUrl() { return (DB.shareUrl || (isHosted() ? location.origin + location.pathname.replace(/index\.html$/, '') : '')).trim(); }
function shareText(url, code) {
  return code ? `Rejoins ma partie de La Récré ! 🎉 Code : ${code}\n${url}#${code}`
    : `Viens jouer à La Récré ! 🎉 ${GAMES.length} mini-jeux à faire seul ou jusqu’à 4.\nOuvre le lien, puis « Ajouter à l’écran d’accueil » pour l’installer :\n${url}`;
}
function qrSvg(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { return ''; } }
function shareBlock(url, code) {
  const txt = shareText(url, code), enc = encodeURIComponent(txt), link = code ? url + '#' + code : url;
  return `<div class="qr">${qrSvg(link)}</div>
    <p class="hint center">${code ? 'Les autres scannent ce code avec l’appareil photo de leur téléphone : la partie s’ouvre directement.' : 'Scanne ce code avec l’appareil photo d’un autre téléphone ou d’une tablette.'}</p>
    <div class="shares">
      ${navigator.share ? '<button class="sh native" data-sh="native"><span>📤</span>Partager…</button>' : ''}
      <a class="sh wa" href="https://wa.me/?text=${enc}" target="_blank" rel="noopener"><span>💬</span>WhatsApp</a>
      <a class="sh sms" href="sms:?&body=${enc}"><span>✉️</span>SMS</a>
      <a class="sh mail" href="mailto:?subject=${encodeURIComponent('La Récré')}&body=${enc}"><span>📧</span>E-mail</a>
      <button class="sh copy" data-sh="copy"><span>🔗</span>Copier le lien</button>
    </div>
    <div class="share-url">${esc(link)}</div>`;
}
function bindShare(root, url, code) {
  const txt = shareText(url, code), link = code ? url + '#' + code : url;
  root.querySelectorAll('[data-sh]').forEach((b) => (b.onclick = async () => {
    if (b.dataset.sh === 'native') { try { await navigator.share({ title: 'La Récré', text: txt, url: link }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(link); } catch (e) { const t = document.createElement('textarea'); t.value = link; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e2) {} t.remove(); }
    b.innerHTML = '<span>✅</span>Lien copié';
  }));
}
function openSettings() {
  const url = shareUrl(), ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches;
  const s = sheet(`<div class="sh-head" style="--a:#6b7bff;--b:#2b2f7a"><span class="he">⚙️</span><div><h3>Paramètres</h3><p>Son, partage et installation</p></div><button class="x" data-close>✕</button></div>
    <h4>Son et voix</h4>
    <div class="seg" id="sd"><button data-v="1" class="${SOUND ? 'on' : ''}">🔊 Activés</button><button data-v="0" class="${SOUND ? '' : 'on'}">🔇 Coupés</button></div>
    <label class="vol"><span>🎵 Musique</span><input type="range" id="mv" min="0" max="100" value="${Math.round((DB.mvol ?? 0.55) * 100)}"></label>
    <label class="vol"><span>💥 Bruitages</span><input type="range" id="sv" min="0" max="100" value="${Math.round((DB.svol ?? 0.9) * 100)}"></label>
    <h4>Thème du menu</h4>
    <select id="sea" class="sel">${[['auto', '📅 Auto : selon la date (' + (SEASONS[seasonAuto()] || {}).n + ')'], ...Object.keys(SEASONS).map((k) => [k, SEASONS[k].e + ' ' + SEASONS[k].n]), ['none', '🌙 Classique']].map(([k, n]) => `<option value="${k}" ${(DB.season || 'auto') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <label class="chk"><input type="checkbox" id="seag" ${DB.seaGames === false ? '' : 'checked'}> Ambiance de saison aussi dans les jeux (flocons, grelots…)</label>
    <h4>Graphismes</h4>
    <div class="seg" id="pf"><button data-p="auto" class="${perfMode() === 'auto' ? 'on' : ''}">⚙️ Auto</button><button data-p="high" class="${perfMode() === 'high' ? 'on' : ''}">✨ Beaux</button><button data-p="eco" class="${perfMode() === 'eco' ? 'on' : ''}">⚡ Rapides</button></div>
    <p class="hint">${perfMode() === 'auto' ? 'Auto : la qualité baisse toute seule si l’appareil rame (actuellement ' + ['pleine', 'réduite', 'minimale'][PERF.lvl] + ').' : perfMode() === 'eco' ? 'Rapides : résolution réduite et sans effets lumineux, pour les appareils lents.' : 'Beaux : pleine qualité, pour les appareils puissants.'}</p>
    <h4>Partager La Récré</h4>
    ${url ? shareBlock(url) : `<p class="how">Le partage fonctionne depuis la version installée de La Récré (sur GitHub Pages). Si tu l’as déjà mise en ligne, colle son adresse ci-dessous.</p>`}
    <h4>Adresse du jeu</h4>
    <div class="join"><input id="su" placeholder="https://ton-pseudo.github.io/la-recre/" value="${esc(url)}" autocomplete="off" style="letter-spacing:0;font-size:15px;text-align:left"><button class="go" id="sok">OK</button></div>
    <p class="hint">${isHosted() ? 'Remplie automatiquement. Change-la seulement si tu héberges le jeu ailleurs.' : 'Sert à créer le lien et le QR code à partager.'}</p>
    <h4>Installer sur cet appareil</h4>
    ${standalone ? '<p class="how">✅ La Récré est déjà installée sur cet appareil.</p>'
      : INSTALL_EVT ? '<button class="go" id="inst">📲 Installer La Récré</button>'
      : ios ? '<p class="how">Sur iPhone et iPad : ouvre le lien dans <b>Safari</b>, touche le bouton Partager <b>⬆️</b>, puis <b>« Sur l’écran d’accueil »</b>.</p>'
      : '<p class="how">Sur Android : ouvre le lien dans <b>Chrome</b>, menu <b>⋮</b>, puis <b>« Ajouter à l’écran d’accueil »</b> ou <b>« Installer l’application »</b>.</p>'}
    <p class="hint center">La Récré · ${GAMES.length} jeux</p>`);
  if (url) bindShare(s, url);
  s.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { SOUND = b.dataset.v === '1'; DB.sound = SOUND; saveDB(); auVolumes(); if (SOUND) musicPlay(menuStyle()); s.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b)); const ic = $('#snd'); if (ic) ic.textContent = SOUND ? '🔊' : '🔇'; if (SOUND) speak('Le son est activé'); }));
  $('#sea', s).onchange = (e) => { DB.season = e.target.value; saveDB(); renderHub(); if (!E.running && SOUND) musicPlay(menuStyle()); };
  $('#seag', s).onchange = (e) => { DB.seaGames = e.target.checked; saveDB(); seasonApply(); };
  s.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { DB.perf = b.dataset.p; if (DB.perf === 'auto') DB.perfLvl = 0; saveDB(); perfApply(); s.querySelector('[data-close]') && s.querySelector('[data-close]').click(); openSettings(); }));
  $('#mv', s).oninput = (e) => { DB.mvol = e.target.value / 100; saveDB(); auVolumes(); };
  $('#sv', s).oninput = (e) => { DB.svol = e.target.value / 100; saveDB(); auVolumes(); };
  $('#sv', s).onchange = () => playSfx('win');
  $('#sok', s).onclick = () => { let v = $('#su', s).value.trim(); if (v && !/^https?:\/\//.test(v)) v = 'https://' + v; DB.shareUrl = v && v !== (isHosted() ? location.origin + location.pathname.replace(/index\.html$/, '') : '') ? v : ''; if (!v) DB.shareUrl = ''; saveDB(); openSettings(); };
  const ib = $('#inst', s); if (ib) ib.onclick = async () => { try { INSTALL_EVT.prompt(); await INSTALL_EVT.userChoice; } catch (e) {} INSTALL_EVT = null; openSettings(); };
}

/* ---------- Confettis ---------- */
function confetti(host, n) {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = SEATS.map((s) => s.c).concat(['#fff', '#b06bff']);
  for (let i = 0; i < (n || 90); i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%'; s.style.background = pick(cols);
    s.style.animationDelay = Math.random() * 0.8 + 's'; s.style.animationDuration = rnd(1.8, 3.2) + 's';
    s.style.transform = `rotate(${ri(0, 360)}deg)`; box.appendChild(s);
  }
  host.appendChild(box); setTimeout(() => box.remove(), 4200);
}

/* ---------- Démarrage ---------- */
if (typeof DB !== 'undefined' && DB.dbgTouch) { delete DB.dbgTouch; saveDB(); } /* ancien diagnostic du toucher, retiré */
function perfProbe() { /* premier lancement en mode auto : on mesure la fluidité du menu pendant 1,5 s */
  if (perfMode() !== 'auto' || DB.perfLvl !== undefined) return; let n = 0, t0 = 0;
  const f = (now) => { if (!t0) t0 = now; n++; if (now - t0 < 1500) requestAnimationFrame(f); else { const avg = (now - t0) / n / 1000; DB.perfLvl = avg > 1 / 40 ? 1 : 0; saveDB(); if (DB.perfLvl) perfApply(); } };
  requestAnimationFrame(f);
}
/* Geste « retour » d'Android (glisser depuis le bord) : on ne quitte jamais l'appli par accident.
   En jeu → menu pause ; fenêtre ouverte → on la ferme ; à l'accueil → il faut faire « retour » deux fois. */
const BACKG = { t: 0, toastEl: null, armed: false };
function backGuardInit() {
  /* Chrome ignore les entrées d'historique créées sans geste de l'utilisateur : on (ré)arme la protection au premier toucher */
  const arm = () => { if (BACKG.armed) return; BACKG.armed = true; try { history.pushState({ recre: 1 }, ''); } catch (e) {} };
  window.addEventListener('pointerdown', arm, true); window.addEventListener('touchstart', arm, { capture: true, passive: true }); window.addEventListener('keydown', arm, true);
  try { history.pushState({ recre: 1 }, ''); } catch (e) {}
  window.addEventListener('popstate', () => {
    const rearm = () => { BACKG.armed = false; try { history.pushState({ recre: 1 }, ''); } catch (e) {} };
    if (E.running) { rearm(); if (!$('#sheet')) UI.pause(); return; }
    if ($('#sheet')) { rearm(); closeSheet(); return; }
    const now = performance.now();
    if (now - BACKG.t < 2200) { BACKG.armed = true; history.back(); return; } /* deuxième « retour » rapide : on sort vraiment */
    BACKG.t = now; rearm(); backToast('Refais « retour » pour quitter La Récré');
  });
}
function backToast(txt) {
  try { if (BACKG.toastEl) BACKG.toastEl.remove(); const d = document.createElement('div'); d.textContent = txt;
    d.style.cssText = 'position:fixed;left:50%;bottom:9%;transform:translateX(-50%);background:rgba(20,20,35,.92);color:#fff;padding:12px 20px;border-radius:24px;font:700 15px var(--f);z-index:9999;pointer-events:none;transition:opacity .4s';
    document.body.appendChild(d); BACKG.toastEl = d; setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 500); }, 1800); } catch (e) {}
}
function boot() {
  backGuardInit();
  try { loadDB(); } catch (e) { console.error(e); }
  E.cv = $('#cv'); E.ctx = E.cv.getContext('2d');
  try { initInput(); perfApply(); renderHub(); window._recreOK = true; perfProbe(); } catch (e) { if (window._recreShow) window._recreShow((e && e.message) + ' [démarrage]'); throw e; }
  const startMusic = () => { if (!E.running) musicPlay(menuStyle()); else musicPlay(musicFor(E.g)); auVolumes(); };
  document.addEventListener('pointerdown', startMusic, { once: true });
  document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend(); else AU.ctx.resume(); });
  const m = /^#([A-Za-z]{4})$/.exec(location.hash || '');
  if (m) { try { history.replaceState(null, '', location.pathname); } catch (e) {} openOnline(m[1].toUpperCase()); }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) {
    try {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => { document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }); }).catch(() => {});
      let had = !!navigator.serviceWorker.controller; // nouvelle version installée → on recharge (tout de suite au menu, sinon à la fin de la partie)
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } let last = 0; try { last = +sessionStorage.getItem('recreReload') || 0; sessionStorage.setItem('recreReload', String(Date.now())); } catch (e) {} if (Date.now() - last < 60000) return; /* jamais deux rechargements de suite : pas de boucle */ if (!E.running) location.reload(); else window._recreReload = true; });
    } catch (e) {}
  }
}
document.addEventListener('DOMContentLoaded', boot);
