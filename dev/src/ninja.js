'use strict';
/* ===== NINJA BASTON : configuration du jeu (le moteur est dans baston-moteur.js, le décor dans ninja-decor.js) ===== */
const NJ = { W: 1600, GY: 700, G: 2900, WALK: 340, RUN: 570, JV: 1160, JV2: 1000, X0: 46, X1: 1554, CLOCK: 90 };
/* coups : s = préparation, a = actif, r = récupération (s) ; box = zone de frappe [x0,x1,y0,y1] tournée vers l'avant, y depuis les pieds */
const NJ_ATK = {
  jab: { s: 0.055, a: 0.06, r: 0.11, dmg: 6, kb: [170, 0], box: [18, 102, -132, -92], hs: 0.22, sfx: 'njp', lm: 'fh' },
  cross: { s: 0.065, a: 0.06, r: 0.13, dmg: 8, kb: [220, 0], box: [18, 110, -134, -92], hs: 0.25, sfx: 'njp', lm: 'bh' },
  upper: { s: 0.09, a: 0.08, r: 0.25, dmg: 12, kb: [230, -780], box: [8, 96, -185, -88], down: 1, fin: 1, sfx: 'njh', lm: 'bh' },
  k1: { s: 0.08, a: 0.07, r: 0.15, dmg: 8, kb: [240, 0], box: [22, 122, -100, -48], hs: 0.25, sfx: 'njk', lm: 'ff' },
  k2: { s: 0.08, a: 0.07, r: 0.17, dmg: 9, kb: [260, 0], box: [22, 128, -118, -62], hs: 0.27, sfx: 'njk', lm: 'bf' },
  round: { s: 0.13, a: 0.1, r: 0.28, dmg: 14, kb: [660, -390], box: [12, 142, -165, -88], down: 1, fin: 1, sfx: 'njh', lm: 'bf' },
  knee: { s: 0.07, a: 0.08, r: 0.24, dmg: 13, kb: [270, -720], box: [12, 84, -118, -52], down: 1, fin: 1, sfx: 'njh', lm: 'ff', lunge: [280, 0] },
  palm: { s: 0.11, a: 0.08, r: 0.27, dmg: 13, kb: [840, -230], box: [18, 114, -138, -80], down: 1, fin: 1, sfx: 'njh', lm: 'fh', lunge: [220, 0] },
  lowp: { s: 0.06, a: 0.06, r: 0.13, dmg: 5, kb: [150, 0], box: [18, 104, -80, -30], hs: 0.2, sfx: 'njp', lm: 'fh', crouch: 1 },
  sweep: { s: 0.09, a: 0.1, r: 0.26, dmg: 9, kb: [170, -320], box: [8, 138, -38, 4], down: 1, sfx: 'njk', lm: 'ff', crouch: 1 },
  dashp: { s: 0.07, a: 0.12, r: 0.22, dmg: 10, kb: [500, -130], box: [18, 108, -134, -84], hs: 0.35, sfx: 'njh', lm: 'fh', lunge: [660, 0] },
  flyk: { s: 0.06, a: 0.2, r: 0.22, dmg: 12, kb: [560, -330], box: [14, 118, -118, -50], down: 1, sfx: 'njh', lm: 'ff', lunge: [740, -440] },
  apunch: { s: 0.05, a: 0.09, r: 0.12, dmg: 7, kb: [240, -90], box: [12, 98, -136, -66], hs: 0.25, sfx: 'njp', lm: 'fh', air: 1 },
  aupper: { s: 0.06, a: 0.1, r: 0.2, dmg: 10, kb: [170, -700], box: [-12, 84, -205, -96], down: 1, sfx: 'njh', lm: 'fh', air: 1, lunge: [0, -460] },
  slam: { s: 0.08, a: 0.12, r: 0.18, dmg: 10, kb: [180, 640], box: [2, 98, -96, 12], down: 1, sfx: 'njh', lm: 'fh', air: 1 },
  akick: { s: 0.06, a: 0.15, r: 0.14, dmg: 9, kb: [340, -130], box: [12, 112, -104, -40], hs: 0.28, sfx: 'njk', lm: 'ff', air: 1 },
  dive: { s: 0.08, a: 1.4, r: 0.15, dmg: 11, kb: [430, -330], box: [6, 88, -64, 12], down: 1, sfx: 'njk', lm: 'ff', air: 1, dive: 1 },
  w_baton: { s: 0.09, a: 0.1, r: 0.2, dmg: 12, kb: [400, -110], box: [18, 190, -155, -40], hs: 0.3, sfx: 'njw', lm: 'w', w: 1 },
  w_katana: { s: 0.07, a: 0.1, r: 0.17, dmg: 16, kb: [320, -90], box: [18, 176, -165, -45], hs: 0.3, sfx: 'njs', lm: 'w', w: 1 },
  w_hammer: { s: 0.26, a: 0.12, r: 0.34, dmg: 23, kb: [840, -540], box: [18, 180, -180, 6], down: 1, fin: 1, sfx: 'njhm', lm: 'w', w: 1 },
  w_shur: { s: 0.07, a: 0.04, r: 0.14, proj: 'shur', w: 1 },
  w_bomb: { s: 0.12, a: 0.04, r: 0.2, proj: 'bomb', w: 1 },
};
const NJ_W = { baton: { u: 10, n: 'Bâton' }, katana: { u: 8, n: 'Katana' }, hammer: { u: 5, n: 'Marteau' }, shur: { u: 6, n: 'Shurikens' }, bomb: { u: 2, n: 'Bombes' } };
const NJ_B = { life: { e: '❤️', n: '+1 vie' }, potion: { e: '🧪', n: '+40 PV' }, star: { e: '⭐', n: 'Invincible !' }, speed: { e: '⚡', n: 'Vitesse !' }, power: { e: '💪', n: 'Force ×2 !' } };
const NJ_AR = [
  { id: 'dojo', n: 'Dojo du soleil couchant', drop: '🪨', mus: 50 },
  { id: 'toits', n: 'Toits de la ville', drop: '🪴', mus: 48 },
  { id: 'bambou', n: 'Forêt de bambous', drop: '🥥', mus: 52 },
  { id: 'volcan', n: 'Volcan', drop: '☄️', mus: 45 },
  { id: 'glace', n: 'Temple glacé', drop: '🧊', mus: 53 },
  { id: 'espace', n: 'Vaisseau spatial', drop: '☄️', mus: 47 },
  { id: 'jungle', n: 'Jungle', drop: '🥥', mus: 51 },
];
const NJ_PL = [ /* passerelles [x0, x1, y] */
  [[170, 560, 505], [1040, 1430, 505], [620, 980, 330]],
  [[560, 1040, 490], [110, 440, 330], [1160, 1490, 330]],
  [[150, 520, 520], [620, 980, 385], [1080, 1450, 520]],
  [[300, 700, 505], [900, 1300, 505], [560, 1040, 320]],
];
const NJ_FOES = [
  { n: 'Ninja de l’ombre', e: '😠', c: '#4a4a62' }, { n: 'Kunoichi', e: '😤', c: '#7a2a8a' }, { n: 'Moine fou', e: '🤪', c: '#c27a1a' },
  { n: 'Samouraï', e: '😡', c: '#2a5a8a' }, { n: 'Yokai', e: '👺', c: '#3a8a5a' }, { n: 'Robot ninja', e: '🤖', c: '#4a7a8a' },
  { n: 'Fantôme', e: '👻', c: '#6a7aa8' }, { n: 'Pirate', e: '🏴‍☠️', c: '#3a3a3a' }, { n: 'Démon', e: '😈', c: '#6a2a7a' }, { n: 'Squelette', e: '💀', c: '#6a6a6a' },
];
const NJ_BOSS = [
  { n: 'Maître Kuro', e: '🥷', c: '#2a2a3a' }, { n: 'Oni le Rouge', e: '👹', c: '#6a1a8a' }, { n: 'Ronin d’Acier', e: '🤖', c: '#5a6a7a' },
  { n: 'Shogun Spectral', e: '💀', c: '#3a2a5a' }, { n: 'L’Empereur Dragon', e: '🐲', c: '#1a7a4a' },
];
const NJ_TEAM = [{ n: 'Rouge', c: '#ff4d5e' }, { n: 'Bleue', c: '#3d9bff' }];

function njLevel(n) {
  const ar = Math.floor((n - 1) / 7) % 7, boss = n % 10 === 0;
  let cnt = n <= 6 ? 1 : n <= 14 ? (n % 3 === 0 ? 2 : 1) : n <= 29 ? (n % 2 === 0 ? 2 : 1) : n <= 40 ? (n % 3 === 0 ? 3 : 2) : n % 2 ? 3 : 2;
  if (boss) cnt = n >= 30 ? 2 : 1;
  const sk = clamp(0.08 + (0.82 * (n - 1)) / 49, 0, 0.95), foes = [];
  for (let i = 0; i < cnt; i++) {
    if (boss && i === 0) { const B = NJ_BOSS[n / 10 - 1]; foes.push({ name: B.n, emo: B.e, c: B.c, sk: Math.min(1, sk + 0.12), mhp: 170 + n * 2, lives: n >= 30 ? 3 : 2, sz: 1.28, boss: 1 }); continue; }
    const F = NJ_FOES[(n * 3 + i * 7) % NJ_FOES.length];
    foes.push({ name: F.n, emo: F.e, c: F.c, sk: clamp(sk - (cnt > 1 ? 0.06 * i : 0), 0.05, 0.95), mhp: 90 + Math.round(n * 0.8), lives: n <= 10 ? 1 : n <= 32 ? 2 : 2, sz: 1 });
  }
  return { ar, lay: (n - 1) % NJ_PL.length, foes, traps: n >= 3, boss };
}

defGame(Object.assign({}, BASTON_MOTEUR, {
  id: 'ninja', name: 'Ninja Baston', icon: '🥷', cat: 'baston', min: 1, max: 4, humans: [1, 2], target: 3, input: 'raw', rawKeys: true, layout: 'full', orient: 'landscape', board: [1600, 900],
  fixedView: true, noCorners: true, noCount: true, music: 'baston', fit: true,
  grad: ['#ff3d5a', '#2a0f4a'],
  tag: 'Combats de stickmen : combos, armes et pièges',
  how: 'Joystick à gauche : ←→ pour bouger (glisse à fond, ou double appui sur la flèche, pour courir), ↑ pour sauter (encore ↑ en l’air pour le double saut), ↓ pour s’accroupir (reste appuyé sur une passerelle pour descendre). À droite : 👊 Poing et 🦶 Pied. Enchaîne vite les appuis pour des combos (👊👊👊, 🦶🦶🦶, 👊👊🦶, 🦶🦶👊) ; combine avec le joystick : ↓+👊 coup bas, ↓+🦶 balayette, en courant 👊 ou 🦶 coup élancé, en l’air ↑+👊 uppercut, ↓+🦶 coup de pied plongeant. Pour parer, ne touche à rien ou recule : la garde encaisse presque tout, mais le dernier coup d’un combo la brise. Passe sur une arme pour la ramasser, frappe avec 👊. Ramasse les bonus (❤️ vie, 🧪 soin, ⭐ invincible, ⚡ vitesse, 💪 force) et évite les pièges : le premier touché perd 30 % de sa jauge (s’il lui en restait moins, elle tombe au minimum et le prochain coup le met K.O.). 3 vies par manche, 90 s par manche, le premier à 3 manches gagne (en solo, pas de chrono). À 3 ou 4 : chacun pour soi ou en équipes. Seul : 50 niveaux contre des ninjas de plus en plus forts.',
  SOLO_NOCLOCK: 1,
  K: NJ, ATK: NJ_ATK, WPN: NJ_W, BON: NJ_B, PL: NJ_PL, AR: NJ_AR, TEAM: NJ_TEAM,
  level: njLevel,
  decor: (c, st, T, cam, layer) => njDecor(c, st, T, cam, layer), /* fond, sol, passerelles : propres au jeu */
  trapDraw: (c, st, tr, T, layer) => njTrapDraw(c, st, tr, T, layer),
}));
