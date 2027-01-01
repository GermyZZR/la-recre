'use strict';
/* ===== Les mini-jeux ===== */
function bgGrad(c, a, b) {
  const g = c.createRadialGradient(500, 420, 80, 500, 500, 760);
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; const o = E.inDraw ? E.OY || 0 : 0, W = Math.max(1000, E.BW || 1000), H = Math.max(1000, E.BH || 1000); c.fillRect(-(E.inDraw ? E.FX || 0 : 0), -o - (E.inDraw ? E.FY || 0 : 0), W, H);
  // lumière douce en haut et vignette sur les bords : plus de profondeur
  const l = c.createRadialGradient(W / 2, -o + H * 0.15, 20, W / 2, -o + H * 0.15, W * 0.8); l.addColorStop(0, 'rgba(255,255,255,.10)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.fillRect(-(E.inDraw ? E.FX || 0 : 0), -o - (E.inDraw ? E.FY || 0 : 0), W, H);
  const v = c.createRadialGradient(W / 2, -o + H / 2, Math.min(W, H) * 0.45, W / 2, -o + H / 2, Math.max(W, H) * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = v; c.fillRect(-(E.inDraw ? E.FX || 0 : 0), -o - (E.inDraw ? E.FY || 0 : 0), W, H);
}
/* ===== Habillage de saison dans les jeux (purement visuel : aucun effet sur la physique ni les règles) ===== */
function seaKey() { return E.running && typeof AU !== 'undefined' && AU.sea ? AU.sea : null; }
const SEA_HAT = { noel: 'santa', nouvelan: 'party', hiver: 'beanie', carnaval: 'party', valentin: 'heart', paques: 'bunny', printemps: 'flower', musique: 'party', ete: 'straw', quatorze: 'party', automne: 'beanie2', halloween: 'witch' };
const SEA_FACES = new Set([...'🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🐤🦉🐺🐗🐴🦄🐲🤖👽🗿👻😀😃😄😁😆😅😂🙂😊😇😉😍🤩😎🤓🥳😺😸🙀😼🐻‍❄️🐒🦝🦔🐿️🦦🐙🐳🐬🦖🐊🐢🐌🦀🐝🐞🐥🐣🙃😏😜🤪🤗🤠'.match(/\p{Extended_Pictographic}(‍\p{Extended_Pictographic}|️)*/gu)]);
SEA_FACES.delete('🤠'); /* il a déjà un chapeau */
function seaHat(c, e, size, force) {
  const k = seaKey(); if (!k || size < 26 || (!force && !SEA_FACES.has(e))) return; const h = SEA_HAT[k]; if (!h) return;
  const s = size, y0 = -s * 0.36; c.save(); c.shadowBlur = 0; c.shadowColor = 'transparent';
  if (h === 'santa') { c.fillStyle = '#e8283c'; c.beginPath(); c.moveTo(-s * 0.32, y0); c.quadraticCurveTo(-s * 0.05, y0 - s * 0.55, s * 0.42, y0 - s * 0.34); c.quadraticCurveTo(s * 0.12, y0 - s * 0.3, s * 0.3, y0); c.closePath(); c.fill(); c.fillStyle = '#fff'; rr(c, -s * 0.36, y0 - s * 0.06, s * 0.72, s * 0.14, s * 0.07); c.fill(); c.beginPath(); c.arc(s * 0.43, y0 - s * 0.33, s * 0.08, 0, TAU); c.fill(); }
  else if (h === 'beanie' || h === 'beanie2') { const col = h === 'beanie' ? '#3d8bff' : '#e07a2e'; c.fillStyle = col; c.beginPath(); c.arc(0, y0 + s * 0.02, s * 0.3, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) c.fillRect(i * s * 0.11 - s * 0.02, y0 - s * 0.22, s * 0.04, s * 0.18); rr(c, -s * 0.33, y0 - s * 0.02, s * 0.66, s * 0.12, s * 0.05); c.fill(); c.beginPath(); c.arc(0, y0 - s * 0.32, s * 0.08, 0, TAU); c.fill(); }
  else if (h === 'party') { c.fillStyle = '#b06bff'; c.beginPath(); c.moveTo(-s * 0.2, y0 + s * 0.02); c.lineTo(s * 0.05, y0 - s * 0.5); c.lineTo(s * 0.24, y0); c.closePath(); c.fill(); c.strokeStyle = '#ffd84a'; c.lineWidth = s * 0.05; for (const f of [0.3, 0.6]) { c.beginPath(); c.moveTo(-s * 0.2 + s * 0.25 * f, y0 + s * 0.02 - s * 0.52 * f); c.lineTo(s * 0.24 - s * 0.19 * f, y0 - s * 0.5 * f); c.stroke(); } c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(s * 0.05, y0 - s * 0.52, s * 0.07, 0, TAU); c.fill(); }
  else if (h === 'witch') { c.fillStyle = '#2a1640'; c.beginPath(); c.ellipse(0, y0 + s * 0.02, s * 0.42, s * 0.08, -0.08, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-s * 0.2, y0); c.lineTo(s * 0.12, y0 - s * 0.58); c.lineTo(s * 0.06, y0 - s * 0.3); c.lineTo(s * 0.22, y0); c.closePath(); c.fill(); c.fillStyle = '#ff8a1c'; c.fillRect(-s * 0.19, y0 - s * 0.08, s * 0.4, s * 0.07); }
  else if (h === 'straw') { c.fillStyle = '#e8c56b'; c.beginPath(); c.ellipse(0, y0 + s * 0.02, s * 0.46, s * 0.1, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, y0 - s * 0.08, s * 0.24, s * 0.16, 0, Math.PI, 0); c.fill(); c.fillStyle = '#ff4d5e'; c.fillRect(-s * 0.24, y0 - s * 0.06, s * 0.48, s * 0.06); }
  else if (h === 'bunny') { for (const sx of [-1, 1]) { c.save(); c.translate(sx * s * 0.14, y0 - s * 0.1); c.rotate(sx * 0.25); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -s * 0.2, s * 0.08, s * 0.24, 0, 0, TAU); c.fill(); c.fillStyle = '#ffb3cf'; c.beginPath(); c.ellipse(0, -s * 0.2, s * 0.04, s * 0.17, 0, 0, TAU); c.fill(); c.restore(); } }
  else if (h === 'flower') { const cols = ['#ff9ccf', '#ffd84a', '#ffffff', '#b06bff', '#7ed957']; for (let i = 0; i < 5; i++) { const a = Math.PI + 0.35 + i * 0.6, x = Math.cos(a) * s * 0.36, y = y0 + s * 0.1 + Math.sin(a) * s * 0.2; c.fillStyle = cols[i]; c.beginPath(); c.arc(x, y, s * 0.075, 0, TAU); c.fill(); c.fillStyle = '#ffcc33'; c.beginPath(); c.arc(x, y, s * 0.03, 0, TAU); c.fill(); } }
  else if (h === 'heart') { c.font = `${s * 0.34}px ${FONT}`; c.fillText('💕', s * 0.34, y0); }
  c.restore();
}
const SEA_MAP = { noel: { '🍉': '🎁', '🍎': '🍭', '🍍': '🍬', '🥝': '🧁', '🍋': '⭐', '🍑': '🍪', '🥭': '🔔', '🍐': '🎄' }, halloween: { '🍉': '🎃', '🍎': '🍬', '🍑': '🍭', '🍋': '🦴' }, paques: { '🍉': '🥚', '🍋': '🐣' }, valentin: { '🍎': '💝', '🍑': '🍫' } };
function seaE(e) { const k = seaKey(), m = k && SEA_MAP[k]; return (m && m[e]) || e; }
/* Thème de saison générique pour les nouveaux jeux : fond, bouchons, décor, neige, guirlande (purement visuel) */
const SEA_GAME = {
  noel: { bg: ['#8a1a2e', '#10261a'], cork: '🎀', deco: '🎄', snow: 1, garland: ['#ff3b4a', '#ffd84a', '#4cd964', '#4aa8ff'] },
  nouvelan: { bg: ['#241a5a', '#06040f'], cork: '✨', deco: '🎆', garland: ['#ffd84a', '#ffffff', '#b06bff'] },
  hiver: { bg: ['#2e5784', '#0d1b30'], cork: '❄️', deco: '⛄', snow: 1 },
  valentin: { bg: ['#8a1a52', '#2a0618'], cork: '💖', deco: '💘', garland: ['#ff5c8a', '#ffd0e0', '#ff2d55'] },
  carnaval: { bg: ['#6a1a8a', '#150a2a'], cork: '🎭', deco: '🎊', garland: ['#ffd84a', '#4cd964', '#ff3b4a', '#4aa8ff'] },
  paques: { bg: ['#5fb08f', '#1f4f40'], cork: '🐣', deco: '🥚' },
  printemps: { bg: ['#4f9e62', '#173d22'], cork: '🌸', deco: '🌷' },
  musique: { bg: ['#3a1a7a', '#0c0620'], cork: '🎵', deco: '🎸', garland: ['#ff3b4a', '#ffd84a', '#4aa8ff'] },
  ete: { bg: ['#ff9a5a', '#1f5f9e'], cork: '☀️', deco: '🏖️' },
  quatorze: { bg: ['#1a2a6a', '#080d26'], cork: '🎆', deco: '🇫🇷', garland: ['#2a5bff', '#ffffff', '#ff3b4a'] },
  automne: { bg: ['#8a4a1c', '#24120a'], cork: '🍂', deco: '🍁' },
  halloween: { bg: ['#3a1452', '#0b0510'], cork: '🎃', deco: '🦇', garland: ['#ff8a1c', '#b06bff', '#7ed957'] },
};
function seaTheme() { const k = seaKey(); return k && SEA_GAME[k] ? Object.assign({ k }, SEA_GAME[k]) : null; }
function seaGarland(c, x0, x1, y, T, cols, sag) { sag = sag || 26; const n = Math.max(6, Math.round((x1 - x0) / 38)), seg = 4, Y = (x) => y + Math.abs(Math.sin(((x - x0) / (x1 - x0)) * Math.PI * seg)) * sag;
  c.save(); c.strokeStyle = 'rgba(20,50,25,.9)'; c.lineWidth = 4; c.beginPath(); for (let x = x0; x <= x1; x += 8) x === x0 ? c.moveTo(x, Y(x)) : c.lineTo(x, Y(x)); c.stroke();
  for (let i = 0; i <= n; i++) { const x = x0 + (i * (x1 - x0)) / n, yy = Y(x) + 8, on = (Math.floor(T * 3) + i) % 3 !== 0; c.fillStyle = cols[i % cols.length]; c.globalAlpha = on ? 1 : 0.35; c.beginPath(); c.ellipse(x, yy, 6, 9, 0, 0, TAU); c.fill(); if (on) { c.globalAlpha = 0.25; c.beginPath(); c.arc(x, yy, 16, 0, TAU); c.fill(); } }
  c.restore(); }
function seaSnowCap(c, x, y, w, h) { h = h || 14; c.save(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(x - w / 2 - 4, y + 2); for (let i = 0; i <= 8; i++) { const xx = x - w / 2 + (i * w) / 8; c.lineTo(xx, y - h * (0.6 + 0.4 * Math.sin(i * 2.3 + x))); } c.lineTo(x + w / 2 + 4, y + 2); c.quadraticCurveTo(x, y + h * 0.6, x - w / 2 - 4, y + 2); c.fill(); c.restore(); }
function emoji(c, e, x, y, size, rot) {
  c.save(); c.translate(x, y); c.rotate(rot === undefined ? -E.V.rot : rot);
  c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  { const fs = c.fillStyle; if (typeof fs === 'string' && fs.startsWith('rgba(')) { const m = fs.match(/rgba\(([^,]+),([^,]+),([^,]+),/); if (m) c.fillStyle = `rgb(${m[1]},${m[2]},${m[3]})`; } } // un emoji ne doit pas hériter d'une couleur transparente
  if (size >= 34 && !E.noEmoShadow) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = size * 0.08; c.shadowOffsetY = size * 0.04; } // légère ombre portée : les sprites « posent » sur la scène
  c.fillText(e, 0, size * 0.04); if (E.running && typeof AU !== 'undefined' && AU.sea && !E.noHat) seaHat(c, e, size); c.restore();
}
function token3d(c, x, y, r, col, dark, o) { // pion brillant : ombre, biseau, reflet, stries
  o = o || {};
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + r * 0.08, y + r * 0.16, r, r * 0.95, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, o.light || '#ffffff'); g.addColorStop(0.18, col); g.addColorStop(0.85, dark); g.addColorStop(1, dark);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = Math.max(1.5, r * 0.06); c.stroke();
  if (o.ridges !== false) { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = Math.max(1, r * 0.05); for (const k of [0.72, 0.5]) { c.beginPath(); c.arc(x, y, r * k, 0, TAU); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x - r * 0.02, y - r * 0.03, r * 0.72, Math.PI * 1.05, Math.PI * 1.7); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.42, r * 0.32, r * 0.16, -0.6, 0, TAU); c.fill();
}
function carSprite(c, L, W, col, dark, o) { // voiture vue de dessus : ombre, carrosserie, pare-brise, roues, phares
  o = o || {};
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -L / 2 + 4, -W / 2 + 6, L, W, W * 0.32); c.fill();
  c.fillStyle = '#151515'; for (const [x, y] of [[-L * 0.3, -W / 2 - 3], [L * 0.26, -W / 2 - 3], [-L * 0.3, W / 2 - 7], [L * 0.26, W / 2 - 7]]) { rr(c, x - L * 0.11, y, L * 0.22, 10, 4); c.fill(); }
  const g = c.createLinearGradient(0, -W / 2, 0, W / 2); g.addColorStop(0, o.hit ? '#fff' : col); g.addColorStop(0.5, o.hit ? '#fff' : col); g.addColorStop(1, o.hit ? '#ddd' : dark); c.fillStyle = g; rr(c, -L / 2, -W / 2, L, W, W * 0.32); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = 'rgba(20,30,45,.85)'; rr(c, L * 0.08, -W * 0.36, L * 0.18, W * 0.72, 6); c.fill(); rr(c, -L * 0.34, -W * 0.32, L * 0.12, W * 0.64, 5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, -L * 0.42, -W * 0.38, L * 0.7, W * 0.14, 5); c.fill();
  c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(L / 2 - 4, -W * 0.3, 4, 0, TAU); c.arc(L / 2 - 4, W * 0.3, 4, 0, TAU); c.fill();
  c.fillStyle = '#ff4040'; c.fillRect(-L / 2, -W * 0.36, 3, 8); c.fillRect(-L / 2, W * 0.36 - 8, 3, 8);
}
function iceScratches(c, W, H) { c.strokeStyle = 'rgba(140,180,210,.18)'; c.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = (i * 397) % W, y = (i * 613) % H, a = (i * 1.7) % TAU, L = 40 + (i % 5) * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 10, y + Math.sin(a) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); } }
function curlStone(c, x, y, col, dark) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + 4, y + 7, 31, 0, TAU); c.fill(); const g = c.createRadialGradient(x - 10, y - 12, 3, x, y, 31); g.addColorStop(0, '#d9dce3'); g.addColorStop(0.6, '#8b8f9c'); g.addColorStop(1, '#55596a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(x + Math.cos(k * 2.4) * (8 + (k % 4) * 5), y + Math.sin(k * 2.4) * (8 + (k % 4) * 5), 1.6, 0, TAU); c.fill(); } token3d(c, x, y, 19, col, dark, { ridges: false }); c.fillStyle = dark; rr(c, x - 4, y - 16, 8, 22, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; rr(c, x - 2, y - 14, 3, 14, 2); c.fill(); }
function viewRot(seat) { // rotation pour qu'un élément "regarde" son joueur
  return E.mode === 'local' ? CORNER_ROT[seat] : -E.V.rot;
}
const BOTLV = ['', 'Facile', 'Moyen', 'Fort'];

/* ---------- 1. DÉGAINE ---------- */
const DG_DECOY = [['🍂', 'FEUILLE !'], ['🎉', 'FÊTE !'], ['🧚', 'FÉE !'], ['🐂', 'BŒUF !'], ['🖊️', 'FEUTRE !'], ['🔨', 'FER !'], ['🤏', 'PEU !'], ['🧶', 'FIL !'], ['🍌', 'BANANE !'], ['🐔', 'POULET !'], ['🥖', 'BAGUETTE !'], ['🎆', 'FEU d’artifice !'], ['🐸', 'GRENOUILLE !'], ['🎈', 'BALLON !'], ['🧀', 'FROMAGE !'], ['🦆', 'CANARD !'], ['🌋', 'FEUX… de joie ? Non !'], ['🚦', 'FEU rouge !'], ['🐟', 'FLEUVE !'], ['💐', 'FLEUR !']];
defGame({
  id: 'degaine', vcenter: true, name: 'Dégaine', icon: '🤠', cat: 'reflexes', music: 'western', min: 2, max: 4, target: 5,
  grad: ['#ff9a4d', '#c2412d'],
  tag: 'Tire au pistolet, pas au poulet',
  how: 'Le shérif annonce des mots (à voix haute si le son est activé). Tire UNIQUEMENT sur « FEU ! » avec le pistolet 🔫. FEUILLE, FÊTE, BŒUF, POULET… sont des pièges : tire dessus et tu es éliminé pour la manche.',
  round(st) {
    st.ev = null; st.et = 0; st.next = rnd(1.4, 2.6); st.fire = false; st.ft = 0; st.out = [0, 0, 0, 0]; st.why = ['', '', '', '']; st.shot = -1;
    const r = Math.random(); st.left = r < 0.15 ? 0 : r < 0.4 ? 1 : r < 0.7 ? 2 : r < 0.9 ? 3 : 4;
    st.players.forEach((p) => { p._rt = 99; });
  },
  update(st, dt, pr) {
    if (st.ev && !st.ev.pend) st.et += dt;
    if (!st.fire) {
      if (st.ev && st.et > 0.95) { st.ev = null; }
      st.next -= dt;
      if (st.next <= 0 && !st.ev) {
        st.et = 0;
        if (st.left > 0) {
          st.left--; const d = pick(DG_DECOY); const ev = { e: d[0], t: d[1], real: 0, pend: 1 }; st.ev = ev; st.next = rnd(1.1, 2.2); sayThen(d[1].replace(/[!…]/g, ''), () => { ev.pend = 0; st.et = 0; fx('pop'); });
          for (const p of st.players) if (p.bot) p._rt = Math.random() < [0, 0.22, 0.09, 0.03][p.bot] ? rnd(0.25, 0.55) : 99;
        } else {
          const ev = { e: '🔫', t: 'FEU !', real: 1, pend: 1 }; st.ev = ev; sayThen('Feu !', () => { if (st.ev !== ev) return; ev.pend = 0; st.fire = true; st.ft = 0; st.et = 0; fx('shot'); });
          for (const p of st.players) if (p.bot) p._rt = [0, rnd(0.5, 0.8), rnd(0.36, 0.5), rnd(0.27, 0.36)][p.bot];
        }
      }
    } else st.ft += dt;
    for (const p of st.players) if (p.bot && !st.out[p.seat] && st.ev && !st.ev.pend && st.et >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.out[s] || st.phase !== 'play') continue;
      if (!st.fire) {
        st.out[s] = 1; st.why[s] = st.ev && !st.ev.pend ? st.ev.e : '⏳'; fx('bad');
        const alive = st.players.filter((p) => !st.out[p.seat]);
        if (alive.length === 1) { win(st, [alive[0].seat], pname(st, alive[0].seat) + ' gagne !'); return; }
        if (alive.length === 0) { win(st, [], 'Tout le monde a tiré trop tôt !'); return; }
      } else {
        st.shot = s; fx('hit');
        win(st, [s], `${pname(st, s)} : ${Math.round(st.ft * 1000)} ms`);
        return;
      }
    }
  },
  draw(c, st) {
    const fire = st.fire && st.phase !== 'count';
    const sky = c.createLinearGradient(0, 0, 0, 1000);
    sky.addColorStop(0, fire ? '#ff3b30' : '#ffb366'); sky.addColorStop(0.55, fire ? '#ff7a2f' : '#ff8a4c'); sky.addColorStop(1, '#8a3b22');
    c.fillStyle = sky; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = 'rgba(90,35,20,.45)';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(120 + i * 160, 880 + (i % 2) * 40, 140, 50, 0, 0, TAU); c.fill(); }
    emoji(c, '🌵', 150, 560, 80); emoji(c, '🌵', 860, 470, 64);
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.2);
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, 74, 0, TAU); c.fill();
      c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke();
      emoji(c, st.out && st.out[p.seat] ? '💀' : st.shot === p.seat ? '💥' : '🤠', x, y, 88, viewRot(p.seat));
      if (st.out && st.out[p.seat] && st.why[p.seat]) emoji(c, st.why[p.seat], x + 60, y - 60, 52, viewRot(p.seat));
    }
    c.fillStyle = 'rgba(255,248,230,.95)'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24;
    c.beginPath(); c.arc(500, 500, 230, 0, TAU); c.fill(); c.shadowBlur = 0;
    c.lineWidth = 12; c.strokeStyle = fire ? '#d62d3a' : '#8a5a34'; c.stroke();
    if (st.phase === 'play' || st.phase === 'end') {
      if (st.ev && !st.ev.pend) {
        const k = Math.min(1, st.et / 0.12);
        emoji(c, st.ev.e, 500, 500, 230 * (0.6 + 0.4 * k), -E.V.rot);
        say(c, st.ev.t, 290, st.ev.real ? 90 : 56, st.ev.real ? '#ff3b30' : '#fff');
      } else say(c, 'Patientez…', 0, 64, 'rgba(120,70,40,' + (0.6 + 0.4 * Math.sin(st.time * 5)) + ')', { noStroke: true });
    }
  },
});

/* ---------- 2. TIR À LA CORDE ---------- */
defGame({
  id: 'corde', vcenter: true, name: 'Tir à la corde', icon: '🪢', cat: 'reflexes', min: 2, max: 4, target: 3,
  grad: ['#c9a36b', '#7a5427'],
  tag: 'Tape, tape, tape !',
  how: 'Tape le plus vite possible sur ton bouton pour tirer le nœud jusque dans ta zone.',
  round(st) { st.x = 500; st.y = 500; st.vx = 0; st.vy = 0; st.pl = [0, 0, 0, 0]; st.zr = 205; st.players.forEach((p) => (p._nt = rnd(0.2, 0.5))); },
  update(st, dt, pr) {
    for (const p of st.players) {
      if (!p.bot) continue;
      p._nt -= dt;
      if (p._nt <= 0) { pr.push(p.seat); p._nt = (1 / ([0, 5, 7, 9.2][p.bot])) * rnd(0.6, 1.4); }
    }
    for (const s of pr) {
      const [ax, ay] = anchor(s, 0.12), d = dist(ax, ay, st.x, st.y) || 1;
      st.vx += ((ax - st.x) / d) * 56; st.vy += ((ay - st.y) / d) * 56; st.pl[s] = 1;
    }
    const f = Math.exp(-2.5 * dt); st.vx *= f; st.vy *= f;
    st.x = clamp(st.x + st.vx * dt, 60, 940); st.y = clamp(st.y + st.vy * dt, 60, 940);
    for (let i = 0; i < 4; i++) st.pl[i] = Math.max(0, st.pl[i] - dt * 6);
    if (st.pt > 8) st.zr = Math.min(460, st.zr + 14 * dt);
    for (const p of st.players) {
      const [ax, ay] = anchor(p.seat, 0.12);
      if (dist(ax, ay, st.x, st.y) < st.zr) { win(st, [p.seat], pname(st, p.seat) + ' tire le plus fort !'); return; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#7bbf5a', '#3f7a2c');
    c.fillStyle = 'rgba(120,80,40,.35)'; c.beginPath(); c.arc(500, 500, 130, 0, TAU); c.fill();
    for (const p of st.players) {
      const [ax, ay] = anchor(p.seat, 0.12);
      c.fillStyle = SEATS[p.seat].c + '55'; c.beginPath(); c.arc(ax, ay, st.zr || 205, 0, TAU); c.fill();
      c.setLineDash([18, 14]); c.lineWidth = 6; c.strokeStyle = SEATS[p.seat].c; c.stroke(); c.setLineDash([]);
    }
    for (const p of st.players) {
      const [ax, ay] = anchor(p.seat, 0.12);
      c.lineCap = 'round'; c.strokeStyle = '#6b4a22'; c.lineWidth = 26; c.beginPath(); c.moveTo(ax, ay); c.lineTo(st.x, st.y); c.stroke();
      c.strokeStyle = '#e8c88a'; c.lineWidth = 16; c.stroke();
      const k = 1 + (st.pl ? st.pl[p.seat] : 0) * 0.18;
      emoji(c, p.bot ? '🤖' : p.emo, ax + (st.x - ax) * 0.06, ay + (st.y - ay) * 0.06, 100 * k, viewRot(p.seat));
    }
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(st.x, st.y, 46, 0, TAU); c.fill();
    c.lineWidth = 8; c.strokeStyle = '#a5701b'; c.stroke();
    emoji(c, '⭐', st.x, st.y, 48);
  },
});

/* ---------- 3. COULEUR PIÈGE ---------- */
const CP = [['ROUGE', '#ff4d5e'], ['BLEU', '#3d8bff'], ['VERT', '#2fd27a'], ['JAUNE', '#ffd23d'], ['VIOLET', '#b06bff'], ['ORANGE', '#ff9a3c']];
defGame({
  id: 'couleur', vcenter: true, name: 'Couleur piège', icon: '🎨', cat: 'reflexes', min: 2, max: 4, target: 7, quick: true, fixedView: true,
  grad: ['#a66bff', '#5a2bb0'],
  tag: 'Ne te fais pas piéger',
  how: 'Appuie seulement quand le mot est écrit dans SA couleur (VERT écrit en vert). Si tu appuies à tort, tu perds un point.',
  round(st) { st.lock = [0, 0, 0, 0]; this.card(st); },
  card(st) {
    st.w = ri(0, 5); st.match = Math.random() < 0.38;
    if (st.match) st.k = st.w; else { do { st.k = ri(0, 5); } while (st.k === st.w); }
    st.ct = 0; st.life = st.match ? 2.1 : rnd(1.0, 1.7); st.lock = [0, 0, 0, 0];
    for (const p of st.players) {
      if (!p.bot) continue;
      if (st.match) p._rt = Math.random() < [0, 0.75, 0.88, 0.96][p.bot] ? [0, rnd(0.8, 1.2), rnd(0.58, 0.85), rnd(0.42, 0.6)][p.bot] : 99;
      else p._rt = Math.random() < [0, 0.08, 0.04, 0.015][p.bot] ? rnd(0.3, 0.9) : 99;
    }
  },
  update(st, dt, pr) {
    st.ct += dt;
    for (const p of st.players) if (p.bot && st.ct >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.lock[s]) continue;
      if (st.match) { win(st, [s], pname(st, s) + ' a l’œil !', 1.1); return; }
      st.lock[s] = 1; st.players[s].score = Math.max(0, st.players[s].score - 1); fx('bad');
    }
    if (st.ct >= st.life) this.card(st);
  },
  draw(c, st) {
    bgGrad(c, '#2a2350', '#120f26');
    const mir = E.V.mirror;
    { const y = mir ? 280 : 330, h = mir ? 440 : 340, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ece6da'); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = g; rr(c, 130, y, 740, h, 50); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 3; c.stroke(); }
    if (st.phase === 'play' || st.phase === 'end') {
      const t = clamp(1 - st.ct / st.life, 0, 1);
      const by = mir ? 492 : 610;
      c.fillStyle = '#ddd5c8'; rr(c, 200, by, 600, 16, 8); c.fill();
      c.fillStyle = '#6a5acd'; rr(c, 200 + 300 * (1 - t), by, 600 * t, 16, 8); c.fill();
      const w = CP[st.w][0], col = CP[st.k][1], fs = mir ? 120 : 150;
      c.save(); c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 8; c.shadowOffsetY = 5;
      c.fillText(w, 500, mir ? 610 : 470);
      if (mir) { c.translate(500, 390); c.rotate(Math.PI); c.fillText(w, 0, 0); }
      c.restore();
    }
    for (const p of st.players) if (st.lock && st.lock[p.seat]) {
      const [x, y] = anchor(p.seat, 0.16); emoji(c, '❌', x, y, 90);
    }
    say(c, 'Appuie si le mot est écrit dans SA couleur', 400, 30, 'rgba(255,255,255,.75)', { noStroke: true, weight: 700 });
  },
});

/* ---------- 4. SERPENTS ---------- */
const SN_G = 200, SN_C = 5, SN_GY = 400; // grille : 200 colonnes, jusqu'à 400 rangées (plateau haut)
function snCell(x, y) { const i = Math.floor(x / SN_C), j = Math.floor(y / SN_C); if (i < 0 || j < 0 || i >= SN_G || j >= SN_GY) return -1; return j * SN_G + i; }
function snRay(st, p, a, len) {
  for (let d = 14; d < len; d += 7) {
    const x = (p.x + Math.cos(a) * d + 1000) % 1000, HH = st.H || 1000, y = (p.y + Math.sin(a) * d + HH) % HH; // les bords communiquent
    const k = snCell(x, y);
    if (st._go[k] && !(st._go[k] === p.seat + 1 && st.t - st._gt[k] < 0.35)) return d;
  }
  return len;
}
defGame({
  id: 'serpents', name: 'Serpents', icon: '🐍', cat: 'agilite', min: 2, max: 4, target: 5, input: 'stick',
  grad: ['#38e1b0', '#0f7a6a'],
  tag: 'Le dernier en vie gagne',
  how: 'Ton serpent avance tout seul : pousse ton stick dans la direction où tu veux aller. Pas de murs : sors d’un côté et tu réapparais de l’autre. Évite les traînées. Le dernier en vie marque.',
  init(st) { st.H = stretchH(); },
  round(st) {
    st._go = new Int8Array(SN_G * SN_GY); st._gt = new Float32Array(SN_G * SN_GY); st.t = 0;
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.2);
      p.x = x; p.y = y; p.a = Math.atan2((st.H || 1000) / 2 - y, 500 - x) + rnd(-0.3, 0.3); p.alive = 1; p.gap = 0; p._gn = rnd(1.5, 3); p._lc = -1; p._h = 0;
    }
  },
  idle(st) {},
  update(st, dt, pr, held, taps, sticks) {
    st.t += dt;
    const sp = Math.min(150 + st.t * 3, 235), tr = 4.2;
    for (const p of st.players) {
      if (!p.alive) continue;
      let want = null;
      if (p.bot) {
        const look = [0, 90, 140, 190][p.bot];
        const ds = snRay(st, p, p.a, 240);
        if (ds < look || Math.random() < 0.02) {
          let best = p.a, bd = -1;
          for (const da of [-1.2, -0.6, 0, 0.6, 1.2]) { const d = snRay(st, p, p.a + da, 240) + (da === 0 ? 8 : 0) + (p.bot === 1 ? rnd(0, 60) : 0); if (d > bd) { bd = d; best = p.a + da; } }
          p._w = best;
        }
        if (p._w !== undefined) want = p._w;
      } else { const s0 = sticks[p.seat]; if (s0.m > 0.3) want = Math.atan2(s0.y, s0.x); }
      if (want !== null) { const d = angDiff(want, p.a); p.a += clamp(d, -tr * dt, tr * dt); if (p.bot && Math.abs(d) < 0.05) p._w = undefined; }
      p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt;
      // sortie d'un côté, retour par le côté opposé, même trajectoire
      if (p.x < 0) p.x += 1000; else if (p.x >= 1000) p.x -= 1000;
      const HH = st.H || 1000; if (p.y < 0) p.y += HH; else if (p.y >= HH) p.y -= HH;
      const k = snCell(p.x, p.y);
      if (k !== p._lc) {
        p._lc = k;
        const o = st._go[k];
        if (o && !(o === p.seat + 1 && st.t - st._gt[k] < 0.35)) { p.alive = 0; fx('boom'); continue; }
        if (!p.gap) {
          const i0 = k % SN_G, j0 = (k / SN_G) | 0;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
            const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= SN_G || j >= SN_GY) continue;
            const kk = j * SN_G + i; if (!st._go[kk]) { st._go[kk] = p.seat + 1; st._gt[kk] = st.t; }
          }
        }
      }
    }
    const al = st.players.filter((p) => p.alive);
    if (al.length <= 1) win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' survit !' : 'Égalité !');
  },
  draw(c, st, view) {
    bgGrad(c, '#14324a', '#081521');
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 2;
    const HH = st.H || 1000; for (let i = 50; i < Math.max(1000, HH); i += 50) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, HH); c.moveTo(0, i); c.lineTo(1000, i); c.stroke(); }
    // bords « passages » : pointillés lumineux
    c.strokeStyle = 'rgba(120,220,255,.35)'; c.lineWidth = 6; c.setLineDash([18, 16]); c.lineDashOffset = -((st.t || 0) * 40); c.strokeRect(3, 3, 994, (st.H || 1000) - 6); c.setLineDash([]); c.lineDashOffset = 0;
    if (view.snr !== st.round || !view.tr) { view.snr = st.round; view.tr = st.players.map(() => [[]]); }
    for (const p of st.players) {
      const T = view.tr[p.seat];
      if (st.phase === 'play' && p.alive) {
        if (p.gap) { if (T[T.length - 1].length) T.push([]); }
        else { const L = T[T.length - 1], n = L.length; if (n && (Math.abs(L[n - 2] - p.x) > 400 || Math.abs(L[n - 1] - p.y) > 400)) T.push([p.x, p.y]); else L.push(p.x, p.y); }
      }
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round';
      c.shadowColor = SEATS[p.seat].c; c.shadowBlur = 14;
      for (const seg of T) {
        if (seg.length < 4) continue;
        c.beginPath(); c.moveTo(seg[0], seg[1]);
        for (let i = 2; i < seg.length; i += 2) c.lineTo(seg[i], seg[i + 1]);
        c.stroke(); c.save(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.stroke(); c.restore();
      }
      c.shadowBlur = 0;
      if (p.x !== undefined) {
        if (p.alive) {
          token3d(c, p.x, p.y, 13, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false });
          for (const sd of [-1, 1]) { const ex = p.x + Math.cos(p.a) * 5 + Math.cos(p.a + sd * 1.57) * 6, ey = p.y + Math.sin(p.a) * 5 + Math.sin(p.a + sd * 1.57) * 6; c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, 4, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + Math.cos(p.a) * 1.5, ey + Math.sin(p.a) * 1.5, 2, 0, TAU); c.fill(); }
          if (st.phase === 'count') {
            c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x, p.y);
            c.lineTo(p.x + Math.cos(p.a) * 70, p.y + Math.sin(p.a) * 70); c.stroke();
            emoji(c, p.bot ? '🤖' : p.emo, p.x - Math.cos(p.a) * 50, p.y - Math.sin(p.a) * 50, 56, viewRot(p.seat));
          }
        } else emoji(c, '💥', p.x, p.y, 60);
      }
    }
  },
});

/* ---------- 5. PONG À 4 ---------- */
// côté de chaque siège : 0 bas, 1 haut, 2 gauche, 3 droite
const PG_SIGN = [1, -1, 1, -1];
function pgD(s, x, y, H) { return [(H || 1000) - y, y, x, 1000 - x][s]; }
function pgU(s, x, y) { return s < 2 ? x : y; }
defGame({
  id: 'pong', name: 'Pong à 4', icon: '🏓', cat: 'agilite', min: 2, max: 4, target: 2, input: 'touch',
  ctrlPos(st, s) { const p = st.players[s]; return s < 2 ? [p.pos, s === 0 ? (st.H || 1000) - 45 : 45] : [s === 2 ? 45 : 955, p.pos]; },
  seatRot(s) { return E.st && E.st.H ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  init(st) { if (st.players.length === 2) st.H = stretchH(); },
  touchSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (!p.alive || p.bot) continue; const d = pgD(p.seat, x, y, st.H); if (d < bd) { bd = d; best = p.seat; } } return best; },
  grad: ['#4fa8ff', '#2340a8'],
  tag: 'Défends ton côté',
  vr3d: { /* VR : raquettes et balle en volume */
    width: 1.25, frame: '#1b2350', rim: '#c8d0ff', led: '#ff4dd2',
    pieces: () => [],
    world(X) { /* arène néon : rails lumineux aux couleurs de chaque camp, vies en orbes, raquettes en gélules chromées, balle lumineuse avec traînée */
      const st = E.st; if (!st || !st.players) return; const m = vr3dMap(), { lit } = X, H = st.H || 1000, T = m.top, W = (u, v) => vrS2W(m, ...vrB2S(u, v)), k = m.S * (E.L ? E.L.k : 1), now = performance.now() / 1000;
      const glow = (c, a) => [...vrHex(c).map((x) => Math.min(1, x * 1.25)), a];
      /* rails : chaque bord appartient à un joueur (couleur), gris s'il est éliminé ou absent */
      const sides = [[0, [500, H], 1000, 0], [1, [500, 0], 1000, 0], [2, [0, H / 2], H, 1], [3, [1000, H / 2], H, 1]];
      for (const [sd, c2, L, vert] of sides) { const p = st.players.find((q) => q.seat === sd), w = W(c2[0], c2[1]), on = p && p.alive, col = on ? glow(SEATS[sd].c, 1) : [0.25, 0.27, 0.33, 1], len = L * k;
        lit(X.M.box, M4.mul(M4.tr(w[0], T + 0.012, w[2]), M4.sc(vert ? 0.02 : len + 0.02, 0.024, vert ? len + 0.02 : 0.02)), col, 0, [1, 6]);
        lit(X.M.box, M4.mul(M4.tr(w[0], T + 0.03, w[2]), M4.sc(vert ? 0.006 : len, 0.006, vert ? len : 0.006)), [1, 1, 1, on ? 0.9 : 0.3], 0, [1, 4]);
        if (p) for (let i = 0; i < 3; i++) { const o = (i - 1) * 0.07, q = vert ? [w[0] + (sd === 2 ? -0.06 : 0.06), T + 0.03, w[2] + o] : [w[0] + o, T + 0.03, w[2] + (sd === 0 ? 0.06 : -0.06)], alive = i < p.lives; lit(X.M.sph, M4.mul(M4.tr(...q), M4.sc(0.018, 0.018, 0.018)), alive ? glow(SEATS[sd].c, 1) : [0.15, 0.15, 0.18, 1], 0, [1, 60]); } }
      /* grille lumineuse sur la surface */
      for (let i = 1; i < 10; i++) { const a = W(i * 100, H / 2), b = W(500, (i * H) / 10); lit(X.M.box, M4.mul(M4.tr(a[0], T + 0.001, a[2]), M4.sc(0.002, 0.001, H * k)), [0.35, 0.45, 1, 0.35]); lit(X.M.box, M4.mul(M4.tr(b[0], T + 0.001, b[2]), M4.sc(1000 * k, 0.001, 0.002)), [0.35, 0.45, 1, 0.35]); }
      /* raquettes : gélules chromées avec liseré de couleur */
      for (const p of st.players) { if (!p.alive) continue; const s2 = p.seat, h = s2 < 2, u = h ? p.pos : s2 === 2 ? 45 : 955, v = h ? (s2 === 0 ? H - 45 : 45) : p.pos, w = W(u, v), L = 190 * k, r = 0.024, c = glow(SEATS[s2].c, 1);
        const a = h ? [w[0] - L / 2, T + r, w[2]] : [w[0], T + r, w[2] - L / 2], b = h ? [w[0] + L / 2, T + r, w[2]] : [w[0], T + r, w[2] + L / 2];
        ctvSeg(X, a, b, r, [0.82, 0.84, 0.9, 1]); for (const e of [a, b]) lit(X.M.sph, M4.mul(M4.tr(...e), M4.sc(r, r, r)), [0.82, 0.84, 0.9, 1], 0, [1, 90]);
        ctvSeg(X, a, b, r * 1.08 * (0.9 + 0.1 * Math.sin(now * 6 + s2)), [c[0], c[1], c[2], 0.35]); X.shadow(w[0], T + 0.002, w[2], h ? L / 2 + 0.03 : 0.04, h ? 0.04 : L / 2 + 0.03, 0.3); }
      /* balle lumineuse + traînée */
      if (st.bx !== undefined) { const tr = (st._vtr = st._vtr || []); tr.push([st.bx, st.by]); while (tr.length > 14) tr.shift(); tr.forEach(([u, v], i) => { const w = W(u, v), rr = 0.02 * (i / tr.length); lit(X.M.sph, M4.mul(M4.tr(w[0], T + 0.022, w[2]), M4.sc(rr, rr, rr)), [0.6, 0.9, 1, 0.25 * (i / tr.length)]); });
        const w = W(st.bx, st.by); lit(X.M.sph, M4.mul(M4.tr(w[0], T + 0.022, w[2]), M4.sc(0.02, 0.02, 0.02)), [1, 1, 1, 1], 0, [1, 90]); lit(X.M.sph, M4.mul(M4.tr(w[0], T + 0.022, w[2]), M4.sc(0.034, 0.034, 0.034)), [0.5, 0.85, 1, 0.3]); X.shadow(w[0], T + 0.002, w[2], 0.025, 0.025, 0.4); }
    },
  },
  how: 'Pose le doigt de ton côté de l’écran : ta raquette suit ton doigt. Laisse passer 3 balles et tu es éliminé.',
  round(st) {
    for (const p of st.players) { p.pos = 500; p.lives = 3; p.alive = 1; p._tt = 0; p._tg = 500; }
    this.serve(st);
  },
  serve(st) {
    st.bx = 500; st.by = (st.H || 1000) / 2;
    let a; do { a = rnd(0, TAU); } while (Math.abs(Math.cos(a)) < 0.35 || Math.abs(Math.sin(a)) < 0.35);
    st.sp = 560; st.vx = Math.cos(a) * st.sp; st.vy = Math.sin(a) * st.sp; st.wait = 0.7;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    const half = 95, r = 16;
    const owner = [null, null, null, null];
    for (const p of st.players) if (p.alive) owner[p.seat] = p;
    for (const p of st.players) {
      if (!p.alive) continue;
      if (p.bot) {
        p._tt -= dt;
        if (p._tt <= 0) {
          p._tt = [0, 0.32, 0.16, 0.06][p.bot];
          const vd = [st.vy, -st.vy, -st.vx, st.vx][p.seat];
          let tg = 500;
          if (vd > 0) {
            const d = pgD(p.seat, st.bx, st.by, st.H), t = d / vd;
            const vu = p.seat < 2 ? st.vx : st.vy;
            let u = pgU(p.seat, st.bx, st.by) + vu * t;
            u = ((u % 2000) + 2000) % 2000; if (u > 1000) u = 2000 - u;
            tg = u + rnd(-1, 1) * [0, 150, 105, 70][p.bot] * (st.sp / 420);
          }
          p._tg = tg;
        }
      }
      if (p.bot) p.pos = clamp(p.pos + clamp((p._tg - p.pos) / 50, -1, 1) * 900 * dt, half, 1000 - half);
      else if (touch[p.seat].on) { const tg = p.seat < 2 ? touch[p.seat].x : touch[p.seat].y; p.pos = clamp(p.pos + clamp(tg - p.pos, -2400 * dt, 2400 * dt), half, 1000 - half); }
    }
    if (st.wait > 0) { st.wait -= dt; return; }
    { const k = Math.min(1 + 0.05 * dt, 1400 / st.sp); st.vx *= k; st.vy *= k; st.sp *= k; } // la balle accélère petit à petit
    const ox = st.bx, oy = st.by;
    st.bx += st.vx * dt; st.by += st.vy * dt;
    for (let s = 0; s < 4; s++) {
      const d = pgD(s, st.bx, st.by, st.H), d0 = pgD(s, ox, oy, st.H);
      const vd = [st.vy, -st.vy, -st.vx, st.vx][s];
      if (vd <= 0) continue;
      const p = owner[s];
      if (!p) {
        if (d <= r) { if (s < 2) st.vy = -st.vy; else st.vx = -st.vx; fx('bounce'); }
        continue;
      }
      const u = pgU(s, st.bx, st.by);
      const PL = 58 + r;
      if (d <= PL && d0 >= PL - 24 && Math.abs(u - p.pos) <= half + r) {
        if (s === 0) st.by = (st.H || 1000) - PL; else if (s === 1) st.by = PL; else if (s === 2) st.bx = PL; else st.bx = 1000 - PL;
        st.sp = Math.min(st.sp * 1.06, 1400);
        const off = clamp((u - p.pos) / half, -1, 1) * 0.9;
        const out = -st.sp * Math.cos(off), along = st.sp * Math.sin(off);
        if (s === 0) { st.vy = out; st.vx = along; } else if (s === 1) { st.vy = -out; st.vx = along; }
        else if (s === 2) { st.vx = -out; st.vy = along; } else { st.vx = out; st.vy = along; }
        fx('bounce');
      } else if (d < -r) {
        p.lives--; fx('bad');
        if (p.lives <= 0) { p.alive = 0; fx('boom'); }
        const al = st.players.filter((q) => q.alive);
        if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' gagne !' : 'Égalité'); return; }
        this.serve(st); return;
      }
    }
  },
  draw(c, st) {
    const H = st.H || 1000;
    bgGrad(c, '#1b2350', '#0a0f2a');
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 4; c.setLineDash([20, 20]);
    c.beginPath(); c.arc(500, H / 2, 120, 0, TAU); c.stroke(); if (st.H) { c.beginPath(); c.moveTo(0, H / 2); c.lineTo(1000, H / 2); c.stroke(); } c.setLineDash([]);
    const owner = [null, null, null, null];
    for (const p of st.players) if (p.alive) owner[p.seat] = p;
    for (let s = 0; s < 4; s++) {
      const p = owner[s];
      c.lineCap = 'round';
      if (!p) {
        c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 14; c.beginPath();
        if (s === 0) { c.moveTo(0, H - 6); c.lineTo(1000, H - 6); } else if (s === 1) { c.moveTo(0, 6); c.lineTo(1000, 6); }
        else if (s === 2) { c.moveTo(6, 0); c.lineTo(6, H); } else { c.moveTo(994, 0); c.lineTo(994, H); }
        c.stroke(); continue;
      }
      const col = SEATS[s].c; if (!E.vr3d) { c.strokeStyle = col; c.lineWidth = 26; c.shadowColor = col; c.shadowBlur = 20;
      c.beginPath(); const a = p.pos - 95, b = p.pos + 95;
      if (s === 0) { c.moveTo(a, H - 45); c.lineTo(b, H - 45); } else if (s === 1) { c.moveTo(a, 45); c.lineTo(b, 45); }
      else if (s === 2) { c.moveTo(45, a); c.lineTo(45, b); } else { c.moveTo(955, a); c.lineTo(955, b); }
      c.stroke(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.stroke(); } // reflet de la raquette
      for (let i = 0; i < p.lives; i++) {
        const t = 380 + i * 120;
        const [x, y] = [[t, H - 15], [1000 - t, 15], [15, t], [985, 1000 - t]][s];
        c.fillStyle = col; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
      }
    }
    if (st.bx !== undefined && !E.vr3d) {
      const tr = (this._tr = this._tr || []); tr.push([st.bx, st.by]); if (tr.length > 10) tr.shift();
      tr.forEach(([x, y], k) => { c.fillStyle = `rgba(160,220,255,${(k / tr.length) * 0.35})`; c.beginPath(); c.arc(x, y, 16 * (k / tr.length), 0, TAU); c.fill(); });
      const g = c.createRadialGradient(st.bx - 5, st.by - 5, 2, st.bx, st.by, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, '#bfe6ff'); c.fillStyle = g; c.shadowColor = '#9fdcff'; c.shadowBlur = 28; c.beginPath(); c.arc(st.bx, st.by, 16, 0, TAU); c.fill(); c.shadowBlur = 0; { const k = seaKey(); if (k === 'halloween') emoji(c, '🎃', st.bx, st.by, 34, (st.time || 0) * 4); else if (k === 'noel' || k === 'hiver' || k === 'nouvelan') { c.fillStyle = 'rgba(140,190,230,.7)'; for (let i = 0; i < 5; i++) { const a2 = i * 1.3 + (st.time || 0) * 3; c.beginPath(); c.arc(st.bx + Math.cos(a2) * 8, st.by + Math.sin(a2) * 8, 2.2, 0, TAU); c.fill(); } } }
    }
  },
});

/* ---------- 6. TIR AU BUT ---------- */
defGame({
  id: 'penalty', vcenter: true, name: 'Tir tournant', icon: '⚽', cat: 'sports', min: 2, max: 4, target: 5,
  grad: ['#3fd68a', '#127a46'],
  tag: 'Trompe le gardien',
  how: 'Ta flèche de visée balaye toute seule. Appuie pour tirer vers le but au centre, sans toucher le gardien qui tourne. Le premier à 5 buts gagne.',
  init(st) { st.target = 5; },
  round(st) {
    st.k = rnd(0, TAU); st.kw = 1.8; st.kt = 1.5; st.balls = [];
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.14);
      st.balls[p.seat] = { x, y, sx: x, sy: y, vx: 0, vy: 0, s: 'aim', t: 0, ph: rnd(0, TAU) };
    }
    st.gf = 0;
  },
  update(st, dt, pr) {
    st.kt -= dt; if (st.kt <= 0) { st.kt = rnd(0.7, 2); st.kw = rnd(1.3, 2.9) * (Math.random() < 0.5 ? -1 : 1); }
    st.k = (st.k + st.kw * dt) % TAU; st.gf = Math.max(0, st.gf - dt);
    const KR = 165, KH = 0.5, GR = 92;
    for (const p of st.players) {
      const b = st.balls[p.seat];
      const base = Math.atan2(500 - b.sy, 500 - b.sx);
      b.a = base + Math.sin(st.time * 2.3 + b.ph) * 0.6;
      if (b.s === 'aim' && p.bot) {
        const okAim = Math.abs(b.a - base) < [0, 0.2, 0.13, 0.08][p.bot];
        const arr = (dist(b.sx, b.sy, 500, 500) - KR) / 720;
        const kAt = st.k + st.kw * arr, ballAng = Math.atan2(b.sy - 500, b.sx - 500);
        const free = Math.abs(angDiff(kAt, ballAng)) > KH + 0.25;
        if (okAim && (free || p.bot === 1) && Math.random() < [0, 0.05, 0.12, 0.3][p.bot]) pr.push(p.seat);
      }
    }
    for (const s of pr) {
      const b = st.balls[s]; if (!b || b.s !== 'aim') continue;
      b.s = 'fly'; b.vx = Math.cos(b.a) * 720; b.vy = Math.sin(b.a) * 720; fx('hit');
    }
    for (const p of st.players) {
      const b = st.balls[p.seat];
      if (b.s === 'wait') { b.t -= dt; if (b.t <= 0) { b.s = 'aim'; b.x = b.sx; b.y = b.sy; } continue; }
      if (b.s !== 'fly' && b.s !== 'out') continue;
      const d0 = dist(b.x, b.y, 500, 500);
      b.x += b.vx * dt; b.y += b.vy * dt;
      const d1 = dist(b.x, b.y, 500, 500);
      if (b.s === 'fly' && d0 > KR && d1 <= KR + 18) {
        const ang = Math.atan2(b.y - 500, b.x - 500);
        if (Math.abs(angDiff(ang, st.k)) < KH) {
          const nx = Math.cos(ang), ny = Math.sin(ang), dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; b.vx *= 0.7; b.vy *= 0.7; b.s = 'out'; b.t = 0.6; fx('hit');
        }
      }
      if (b.s === 'fly' && d1 < GR) {
        p.score++; b.s = 'wait'; b.t = 0.8; st.gf = 1; st.gs = p.seat; fx('goal');
        if (p.score >= st.target) { win(st, [p.seat], pname(st, p.seat) + ' champion !', 2.2, false); return; }
      }
      if (b.s === 'out') { b.t -= dt; if (b.t <= 0) { b.s = 'wait'; b.t = 0.3; } }
      if (b.x < -40 || b.y < -40 || b.x > 1040 || b.y > 1040) { b.s = 'wait'; b.t = 0.4; }
    }
  },
  draw(c, st) {
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#3b9a4c' : '#45a957'; c.fillRect(i * 100, 0, 100, 1000); }
    c.fillStyle = 'rgba(20,70,20,.25)'; for (let i = 0; i < 500; i++) c.fillRect((i * 397) % 1000, (i * 613) % 1000, 2, 6);
    { const v = c.createRadialGradient(500, 500, 300, 500, 500, 760); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = v; c.fillRect(0, 0, 1000, 1000); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6;
    c.beginPath(); c.arc(500, 500, 230, 0, TAU); c.stroke();
    // but
    c.fillStyle = st.gf > 0 ? SEATS[st.gs].c : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(500, 500, 92, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(500, 500, 92, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
    for (let i = 400; i <= 600; i += 18) { c.beginPath(); c.moveTo(i, 400); c.lineTo(i, 600); c.moveTo(400, i); c.lineTo(600, i); c.stroke(); }
    c.restore(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.beginPath(); c.arc(500, 500, 92, 0, TAU); c.stroke();
    // gardien
    if (st.k !== undefined) {
      c.lineCap = 'round'; c.strokeStyle = '#ff8a1e'; c.lineWidth = 30; c.shadowColor = '#000'; c.shadowBlur = 10;
      c.beginPath(); c.arc(500, 500, 165, st.k - 0.5, st.k + 0.5); c.stroke(); c.shadowBlur = 0;
      emoji(c, '🧤', 500 + Math.cos(st.k) * 165, 500 + Math.sin(st.k) * 165, 54);
    }
    if (st.balls) for (const p of st.players) {
      const b = st.balls[p.seat]; if (!b) continue;
      if (b.s === 'aim' && b.a !== undefined) {
        c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.setLineDash([16, 14]); c.lineCap = 'round';
        c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(b.a) * 210, b.y + Math.sin(b.a) * 210); c.stroke(); c.setLineDash([]);
      }
      token3d(c, b.sx, b.sy, 52, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false });
      if (b.s !== 'wait') { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 5, b.y + 18, 22, 8, 0, 0, TAU); c.fill(); emoji(c, '⚽', b.x, b.y, 50); }
    }
  },
});

/* ---------- 7. PUISSANCE 4 ---------- */
function p4Lay(st) { const { C, R } = st, cs = Math.min(880 / C, 700 / R), w = cs * C, h = cs * R; return { cs, w, h, x0: 500 - w / 2, y0: 240 }; }
function p4Dims(st) { const n = st.players.length; return n <= 2 ? [7, 6] : [9, 7]; }
function p4Drop(g, C, R, col) { for (let r = R - 1; r >= 0; r--) if (g[r * C + col] < 0) return r; return -1; }
function p4Win(g, C, R, r, col, s) {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [dx, dy] of dirs) {
    const line = [[col, r]];
    for (const sg of [1, -1]) {
      let x = col + dx * sg, y = r + dy * sg;
      while (x >= 0 && y >= 0 && x < C && y < R && g[y * C + x] === s) { line.push([x, y]); x += dx * sg; y += dy * sg; }
    }
    if (line.length >= 4) return line;
  }
  return null;
}
defGame({
  id: 'p4', vcenter: true, noCorners: true, name: 'Puissance 4', icon: '🔴', cat: 'strategie', min: 2, max: 4, target: 2, fixedView: true, input: 'tap',
  grad: ['#4f7dff', '#1d3aa0'],
  tag: 'Aligne 4 jetons',
  how: 'Chacun son tour, touche la colonne où tu veux lâcher ton jeton. Le premier à aligner 4 jetons gagne la manche.',
  round(st) {
    const [C, R] = p4Dims(st); st.C = C; st.R = R; st.g = new Array(C * R).fill(-1);
    st.turn = st.round % st.players.length; st.dx = 0.5; st.dd = 1; st.fall = null; st.wl = null; st._bt = -1;
  },
  botCol(st, s) {
    const { C, R, g } = st, lv = st.players[s].bot, valid = [];
    for (let c = 0; c < C; c++) if (p4Drop(g, C, R, c) >= 0) valid.push(c);
    const winsAt = (who) => valid.filter((c) => { const r = p4Drop(g, C, R, c); g[r * C + c] = who; const w = p4Win(g, C, R, r, c, who); g[r * C + c] = -1; return !!w; });
    const mine = winsAt(s); if (mine.length && Math.random() < [0, 0.6, 0.95, 1][lv]) return mine[0];
    for (const o of st.players) if (o.seat !== s) { const t = winsAt(o.seat); if (t.length && Math.random() < [0, 0.4, 0.85, 1][lv]) return t[0]; }
    let opts = valid.slice();
    if (lv === 3) {
      opts = valid.filter((c) => { const r = p4Drop(g, C, R, c); if (r <= 0) return true; g[r * C + c] = s; let bad = false;
        for (const o of st.players) if (o.seat !== s) { g[(r - 1) * C + c] = o.seat; if (p4Win(g, C, R, r - 1, c, o.seat)) bad = true; g[(r - 1) * C + c] = -1; }
        g[r * C + c] = -1; return !bad; });
      if (!opts.length) opts = valid.slice();
    }
    opts.sort((a, b) => Math.abs(a - (C - 1) / 2) - Math.abs(b - (C - 1) / 2) + rnd(-1.5, 1.5) * (lv === 1 ? 3 : 1));
    return opts[0];
  },
  update(st, dt, pr, held, taps) {
    const { C, R } = st;
    if (st.fall) {
      const f = st.fall; f.v += 30 * dt; f.y += f.v * dt;
      if (f.y >= f.r) {
        st.g[f.r * C + f.c] = f.s; st.fall = null; fx('pop');
        const wl = p4Win(st.g, C, R, f.r, f.c, f.s);
        if (wl) { st.wl = wl; win(st, [f.s], pname(st, f.s) + ' aligne 4 !', 2.4); return; }
        if (st.g.every((v) => v >= 0)) { win(st, [], 'Grille pleine : égalité', 1.8); return; }
        st.turn = (st.turn + 1) % st.players.length; st._bt = -1;
      }
      return;
    }
    const cur = st.players[st.turn];
    const drop = (col) => { const r = p4Drop(st.g, C, R, col); if (r < 0) { fx('bad'); return false; } st.fall = { c: col, r, y: -1, v: 2, s: cur.seat }; fx('flip'); return true; };
    if (cur.bot) {
      if (st._bt < 0) { st._bt = this.botCol(st, cur.seat); st._bw = rnd(0.5, 0.9); }
      st._bw -= dt; st.hov = st._bt;
      if (st._bw <= 0) drop(st._bt);
      return;
    }
    const { cs, x0, y0, h } = p4Lay(st);
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (t.y < y0 - cs * 1.4 || t.y > y0 + h + 20) continue;
      const col = Math.floor((t.x - x0) / cs); if (col < 0 || col >= C) continue;
      st.hov = col; if (drop(col)) break;
    }
  },
  draw(c, st) {
    bgGrad(c, '#1c2453', '#0b1030');
    bandPanels(c, st, (p) => '🏆 ' + p.score, { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.g) return;
    const { C, R } = st, cs = Math.min(880 / C, 700 / R), w = cs * C, h = cs * R, x0 = 500 - w / 2, y0 = 240;
    const cur = st.players[st.turn];
    const tc = st.fall ? SEATS[st.fall.s].c : SEATS[cur.seat].c;
    if (!st.fall && st.phase !== 'end') {
      for (let k = 0; k < C; k++) {
        const x = x0 + (k + 0.5) * cs, full = st.g[k] >= 0;
        c.fillStyle = full ? 'rgba(255,255,255,.05)' : (st.hov === k ? tc + '88' : 'rgba(255,255,255,.1)');
        c.beginPath(); c.arc(x, y0 - cs * 0.6, cs * 0.36, 0, TAU); c.fill();
        if (!full) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x - cs * 0.14, y0 - cs * 0.68); c.lineTo(x + cs * 0.14, y0 - cs * 0.68); c.lineTo(x, y0 - cs * 0.46); c.closePath(); c.fill(); }
      }
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -430, 40, tc, { single: true });
    }
    if (st.fall) token3d(c, x0 + (st.fall.c + 0.5) * cs, y0 + (st.fall.y + 0.5) * cs, cs * 0.39, tc, SEATS[st.fall.s].d);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { // pions vus à travers les trous
      const v = st.g[r * C + k]; if (v < 0) continue; token3d(c, x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.39, SEATS[v].c, SEATS[v].d);
    }
    c.save();
    c.beginPath(); rr(c, x0 - 14, y0 - 10, w + 28, h + 24, 28);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { c.moveTo(x0 + (k + 0.5) * cs + cs * 0.4, y0 + (r + 0.5) * cs); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.4, 0, TAU); }
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    const bg = c.createLinearGradient(0, y0, 0, y0 + h); bg.addColorStop(0, '#4d76ff'); bg.addColorStop(1, '#1f3fc2'); c.fillStyle = bg; c.fill('evenodd'); c.shadowBlur = 0; c.shadowOffsetY = 0; c.restore();
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { const x = x0 + (k + 0.5) * cs, y = y0 + (r + 0.5) * cs; c.strokeStyle = 'rgba(0,0,30,.45)'; c.lineWidth = cs * 0.06; c.beginPath(); c.arc(x, y, cs * 0.42, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, y, cs * 0.42, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 4; rr(c, x0 - 12, y0 - 8, w + 24, h + 20, 26); c.stroke();
    if (st.wl) for (const [k, r] of st.wl) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.3, 0, TAU); c.stroke(); }
  },
});

/* ---------- 8. TAPE LA PILE ---------- */
const TR = ['A', 'R', 'D', 'V', '10', '9', '8', '7'], TS = ['♠', '♥', '♦', '♣'];
defGame({
  id: 'pile', vcenter: true, name: 'Tape la pile', icon: '🃏', cat: 'cartes', min: 2, max: 4, target: 7, quick: true, fixedView: true,
  grad: ['#ff6b8a', '#9e1f4a'],
  tag: 'Bataille corse éclair',
  how: 'Les cartes tombent sur la pile. Tape dès que tu vois un DOUBLÉ (deux cartes de même valeur) ou un SANDWICH (même valeur avec une carte entre les deux). Tape à tort et tu perds un point.',
  round(st) { st.pile = []; st.ft = 0.7; st.iv = 1.25; st.lock = [0, 0, 0, 0]; st.valid = false; st.since = 0; },
  update(st, dt, pr) {
    st.ft -= dt; st.since += dt;
    for (let i = 0; i < 4; i++) st.lock[i] = Math.max(0, st.lock[i] - dt);
    if (st.ft <= 0) {
      const P = st.pile, n = P.length;
      let rk = ri(0, TR.length - 1);
      if (n >= 1 && Math.random() < 0.3) rk = Math.random() < 0.5 || n < 2 ? P[n - 1].r : P[n - 2].r;
      P.push({ r: rk, s: ri(0, 3), a: rnd(-0.25, 0.25) }); if (P.length > 4) P.shift();
      const m = P.length;
      st.valid = (m >= 2 && P[m - 1].r === P[m - 2].r) || (m >= 3 && P[m - 1].r === P[m - 3].r);
      st.iv = Math.max(0.78, st.iv * 0.985); st.ft = st.iv; st.since = 0; fx('flip');
      for (const p of st.players) if (p.bot) {
        p._rt = st.valid ? (Math.random() < [0, 0.7, 0.86, 0.95][p.bot] ? [0, rnd(0.6, 0.95), rnd(0.45, 0.66), rnd(0.33, 0.46)][p.bot] : 99)
          : (Math.random() < [0, 0.06, 0.03, 0.01][p.bot] ? rnd(0.2, 0.6) : 99);
      }
    }
    for (const p of st.players) if (p.bot && st.since >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.lock[s] > 0) continue;
      if (st.valid) { win(st, [s], pname(st, s) + ' tape le premier !', 1.2); return; }
      st.lock[s] = 1; st.players[s].score = Math.max(0, st.players[s].score - 1); fx('bad');
    }
  },
  draw(c, st) {
    bgGrad(c, '#1f7a4a', '#0d3b22');
    c.strokeStyle = 'rgba(255,230,160,.25)'; c.lineWidth = 6; c.beginPath(); c.arc(500, 500, 300, 0, TAU); c.stroke();
    if (st.pile) {
      const P = st.pile, n = P.length;
      P.forEach((cd, i) => {
        const k = n - 1 - i, x = 500 - k * 120, y = 500 - k * 10, sc = k === 0 ? 1 : 0.8;
        c.save(); c.translate(x, y); c.rotate(cd.a * (k ? 1 : 0.3)); c.scale(sc, sc);
        c.globalAlpha = k > 2 ? 0 : 1 - k * 0.22;
        c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 18;
        c.fillStyle = '#fffdf7'; rr(c, -110, -155, 220, 310, 22); c.fill(); c.shadowBlur = 0;
        const red = cd.s === 1 || cd.s === 2; c.fillStyle = red ? '#d62d3a' : '#1b1b2a';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `900 110px ${FONT}`; c.fillText(TR[cd.r], 0, -20);
        c.font = `80px ${FONT}`; c.fillText(TS[cd.s], 0, 90);
        c.font = `900 40px ${FONT}`; c.fillText(TR[cd.r], -70, -115);
        c.restore();
      });
    }
    for (const p of st.players) if (st.lock && st.lock[p.seat] > 0) { const [x, y] = anchor(p.seat, 0.16); emoji(c, '✋', x, y, 90); }
    say(c, 'Tape sur un doublé ou un sandwich', 420, 30, 'rgba(255,255,255,.8)', { noStroke: true, weight: 700 });
  },
});

/* ---------- 9. MÉMORY ---------- */
const MEMO = ['🐶', '🐱', '🦊', '🐸', '🐼', '🦁', '🐙', '🦄', '🐝', '🐢', '🦋', '🐳'];
function memRect(i, H) {
  H = H || 1000;
  if (H < 1300) { const col = i % 6, row = (i / 6) | 0; return [40 + col * 155, 125 + row * 210, 145, 196]; }
  // écran en hauteur : 4 colonnes × 6 rangées, cartes plus grandes
  const cols = 4, rows = 6, cw = 220, gap = 14, ch = Math.min(300, (H - 170 - gap * (rows - 1)) / rows), top = 120 + (H - 170 - rows * ch - gap * (rows - 1)) / 2;
  return [500 - (cols * cw + gap * (cols - 1)) / 2 + (i % cols) * (cw + gap), top + ((i / cols) | 0) * (ch + gap), cw, ch];
}
defGame({
  id: 'memory', name: 'Mémory', icon: '🧠', cat: 'strategie', min: 1, max: 4, target: 99, input: 'tap', fixedView: true,
  init(st) { st.H = stretchH(); if (st.H < 1300) delete st.H; },
  grad: ['#ffb347', '#d0611b'],
  tag: 'Retrouve les paires',
  how: 'Chacun son tour, retourne 2 cartes en les touchant. Une paire trouvée rapporte un point et tu rejoues. Le plus de paires gagne.',
  round(st) {
    const d = shuffle(MEMO.concat(MEMO).slice());
    st.cards = d.map((e) => ({ e, up: 0, own: -1 })); st.turn = 0; st.sel = []; st.wait = 0; st.moves = 0;
    st.players.forEach((p) => { p._mem = {}; p._bt = 0.8; });
  },
  see(st, i) { for (const p of st.players) if (p.bot && Math.random() < [0, 0.35, 0.65, 0.93][p.bot]) p._mem[i] = st.cards[i].e; },
  flip(st, i) {
    const cd = st.cards[i]; if (!cd || cd.up || cd.own >= 0 || st.sel.length >= 2) return;
    cd.up = 1; st.sel.push(i); fx('flip'); this.see(st, i);
    if (st.sel.length === 2) { st.moves++; st.wait = st.cards[st.sel[0]].e === cd.e ? 0.6 : 1.0; }
  },
  botPick(st, p) {
    const free = st.cards.map((c, i) => i).filter((i) => !st.cards[i].up && st.cards[i].own < 0);
    const known = free.filter((i) => p._mem[i]);
    if (st.sel.length === 1) {
      const e = st.cards[st.sel[0]].e, m = known.find((i) => p._mem[i] === e);
      if (m !== undefined) return m;
    } else {
      for (const i of known) { const j = known.find((k) => k !== i && p._mem[k] === p._mem[i]); if (j !== undefined) return i; }
    }
    const unk = free.filter((i) => !p._mem[i]);
    return pick(unk.length ? unk : free);
  },
  update(st, dt, pr, held, taps) {
    if (st.wait > 0) {
      st.wait -= dt;
      if (st.wait <= 0) {
        const [a, b] = st.sel, A = st.cards[a], B = st.cards[b];
        if (A.e === B.e) {
          A.own = B.own = st.players[st.turn].seat; st.players[st.turn].score++; fx('pop');
          if (st.cards.every((cd) => cd.own >= 0)) {
            const best = Math.max(...st.players.map((p) => p.score));
            const ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
            st.over = true;
            const lab = st.players.length === 1 ? `Bravo ! ${st.moves} coups` : ws.length === 1 ? pname(st, ws[0]) + ' gagne !' : 'Égalité !';
            win(st, ws, lab, 2.4, false); fx('big'); return;
          }
        } else { A.up = B.up = 0; st.turn = (st.turn + 1) % st.players.length; }
        st.sel = []; st.players.forEach((p) => (p._bt = rnd(0.6, 1.0)));
      }
      return;
    }
    const cur = st.players[st.turn];
    if (cur.bot) { cur._bt -= dt; if (cur._bt <= 0) { this.flip(st, this.botPick(st, cur)); cur._bt = rnd(0.5, 0.8); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      for (let i = 0; i < st.cards.length; i++) { const [x, y, w, h] = memRect(i, st.H); if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) { this.flip(st, i); break; } }
    }
  },
  draw(c, st) {
    bgGrad(c, '#3a2a5a', '#160f2a');
    if (!st.cards) return;
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -((st.H || 1000) / 2 - 60), 40, SEATS[cur.seat].c, { single: true });
    st.cards.forEach((cd, i) => {
      const [x, y, w, h] = memRect(i, st.H);
      c.save();
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
      if (cd.own >= 0) { c.globalAlpha = 0.9; const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, SEATS[cd.own].c); g.addColorStop(1, SEATS[cd.own].d); c.fillStyle = g; rr(c, x, y, w, h, 20); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.36, 0, TAU); c.fill(); emoji(c, cd.e, x + w / 2, y + h / 2, 64); }
      else if (cd.up) { const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe8da'); c.fillStyle = g; rr(c, x, y, w, h, 20); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; c.stroke(); emoji(c, cd.e, x + w / 2, y + h / 2, 92); }
      else {
        const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#8a6bff'); g.addColorStop(1, '#3f22a6');
        c.fillStyle = g; rr(c, x, y, w, h, 20); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.save(); rr(c, x + 10, y + 10, w - 20, h - 20, 12); c.clip(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3; for (let k = -h; k < w + h; k += 22) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k + h, y + h); c.stroke(); } c.restore();
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; rr(c, x + 10, y + 10, w - 20, h - 20, 12); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.2, 0, TAU); c.fill(); c.fillStyle = '#5a3cd6'; c.font = `900 ${Math.min(w, h) * 0.26}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x + w / 2, y + h / 2 + 2);
      }
      c.restore();
    });
  },
});

/* ---------- 10. SUMO ---------- */
defGame({
  id: 'sumo', vcenter: true, name: 'Sumo', icon: '🥋', cat: 'sports', min: 2, max: 4, target: 3,
  grad: ['#ffd36b', '#c4731b'],
  tag: 'Pousse-les hors du cercle',
  how: 'Ton lutteur tourne sur lui-même. Appuie pour foncer dans la direction de sa flèche. Fais sortir les autres du cercle sans tomber. Le cercle rétrécit !',
  round(st) {
    st.R = 420; st.t = 0;
    for (const p of st.players) {
      const a = Math.atan2(BC[p.seat][1] - 500, BC[p.seat][0] - 500);
      p.x = 500 + Math.cos(a) * 250; p.y = 500 + Math.sin(a) * 250; p.vx = 0; p.vy = 0;
      p.a = a + Math.PI; p.cd = 0; p.alive = 1; p.fl = 0; p.sd = p.seat % 2 ? -1 : 1;
    }
  },
  update(st, dt, pr) {
    st.t += dt; if (st.t > 12) st.R = Math.max(230, st.R - 9 * dt);
    const r = 52;
    for (const p of st.players) {
      if (!p.alive) { p.fl = Math.min(1, p.fl + dt * 2); continue; }
      p.cd -= dt; p.a += p.sd * 3.1 * dt;
      if (p.bot && p.cd <= 0) {
        const dc = dist(p.x, p.y, 500, 500);
        let tgt = null, bd = 1e9;
        for (const o of st.players) if (o !== p && o.alive) { const d = dist(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; tgt = o; } }
        const ax = p.x + Math.cos(p.a) * 170, ay = p.y + Math.sin(p.a) * 170, safe = dist(ax, ay, 500, 500) < st.R - 50;
        const toC = Math.abs(angDiff(p.a, Math.atan2(500 - p.y, 500 - p.x))) < 0.5;
        const aim = tgt && Math.abs(angDiff(p.a, Math.atan2(tgt.y - p.y, tgt.x - p.x))) < [0, 0.5, 0.33, 0.22][p.bot];
        if ((aim && (safe || p.bot === 1)) || (dc > st.R - 130 && toC)) { if (Math.random() < [0, 0.25, 0.6, 0.95][p.bot]) pr.push(p.seat); }
      }
    }
    for (const s of pr) { const p = st.players[s]; if (!p.alive || p.cd > 0) continue; p.vx += Math.cos(p.a) * 640; p.vy += Math.sin(p.a) * 640; p.cd = 0.45; fx('hit'); }
    const f = Math.exp(-1.7 * dt);
    for (const p of st.players) if (p.alive) { p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; }
    const A = st.players.filter((p) => p.alive);
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const a = A[i], b = A[j], d = dist(a.x, a.y, b.x, b.y);
      if (d < 2 * r && d > 0) {
        const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = 2 * r - d;
        a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
        const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rv > 0) { const k = rv * 1.15; a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; if (rv > 120) fx('bounce'); }
      }
    }
    for (const p of A) if (dist(p.x, p.y, 500, 500) > st.R) { p.alive = 0; fx('fall'); }
    const al = st.players.filter((p) => p.alive);
    if (al.length <= 1) win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' est le yokozuna !' : 'Tout le monde dehors !');
  },
  draw(c, st) {
    bgGrad(c, '#3b2a1e', '#1a120c');
    const R = st.R || 420;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(508, 516, R + 30, 0, TAU); c.fill();
    { const g = c.createRadialGradient(480, 470, 40, 500, 500, R + 30); g.addColorStop(0, '#f6e3b8'); g.addColorStop(1, '#d8b578'); c.fillStyle = g; c.beginPath(); c.arc(500, 500, R + 24, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(140,100,50,.12)'; for (let i = 0; i < 260; i++) { const a = i * 2.39, r = Math.sqrt(i / 260) * R; c.beginPath(); c.arc(500 + Math.cos(a) * r, 500 + Math.sin(a) * r, 2 + (i % 3), 0, TAU); c.fill(); }
    c.strokeStyle = '#c9a35d'; c.lineWidth = 18; c.beginPath(); c.arc(500, 500, R, 0, TAU); c.stroke(); // corde de paille tressée
    c.strokeStyle = 'rgba(120,80,30,.55)'; c.lineWidth = 3; for (let k = 0; k < 120; k++) { const a = (k / 120) * TAU; c.beginPath(); c.moveTo(500 + Math.cos(a) * (R - 8), 500 + Math.sin(a) * (R - 8)); c.lineTo(500 + Math.cos(a + 0.03) * (R + 8), 500 + Math.sin(a + 0.03) * (R + 8)); c.stroke(); }
    c.strokeStyle = 'rgba(120,80,40,.4)'; c.lineWidth = 8; c.beginPath(); c.moveTo(440, 500); c.lineTo(470, 500); c.moveTo(530, 500); c.lineTo(560, 500); c.stroke();
    for (const p of st.players) {
      if (p.x === undefined) continue;
      const k = p.alive ? 1 : 1 - (p.fl || 0) * 0.7;
      c.save(); c.translate(p.x, p.y); c.scale(k, k); c.globalAlpha = p.alive ? 1 : 0.5;
      token3d(c, 0, 0, 52, SEATS[p.seat].c, SEATS[p.seat].d, { ridges: false }); c.lineWidth = 5; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.stroke();
      c.rotate(p.a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(84, 0); c.lineTo(58, -18); c.lineTo(58, 18); c.closePath(); c.fill();
      c.restore();
      emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y, 54 * k);
    }
  },
});
