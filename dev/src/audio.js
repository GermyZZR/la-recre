'use strict';
/* ===== Moteur audio : musiques générées et bruitages synthétisés ===== */
const AU = { ctx: null, out: null, sfx: null, mus: null, rev: null, noise: null, cache: {}, style: null, timer: null, next: 0, step: 0, bar: 0, gen: null, duck: 1 };
function auInit() {
  const a = au(); if (!a) return null;
  if (AU.ctx === a) return a;
  AU.ctx = a;
  const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(a.destination);
  AU.out = a.createGain(); AU.out.connect(comp);
  AU.sfx = a.createGain(); AU.mus = a.createGain(); AU.sfx.connect(AU.out); AU.mus.connect(AU.out);
  AU.rev = a.createConvolver(); AU.rev.buffer = impulse(a, 2.4, 2.8); const rg = a.createGain(); rg.gain.value = 0.32; AU.rg = rg; rg.connect(AU.out); AU.lite = null; auLite();
  const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; AU.noise = b;
  auVolumes();
  return a;
}
function auLite() { /* appareil lent : pas de réverbération (très coûteuse), musique allégée, programmation plus en avance */
  const lite = typeof PERF !== 'undefined' && PERF.lvl >= 1; if (!AU.ctx || AU.lite === lite) { AU.lite = lite; return; } AU.lite = lite;
  try { if (lite) AU.rev.disconnect(); else AU.rev.connect(AU.rg); } catch (e) {}
  if (AU.timer && AU.style && AU.style !== 'none') { const st = AU.style; AU.style = null; musicPlay(st); }
}
function impulse(a, sec, decay) {
  const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(2, n, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
function auVolumes() {
  if (!AU.ctx) return;
  const on = SOUND ? 1 : 0, mv = (typeof DB !== 'undefined' && DB.mvol !== undefined ? DB.mvol : 0.55), sv = (typeof DB !== 'undefined' && DB.svol !== undefined ? DB.svol : 0.9);
  AU.mus.gain.setTargetAtTime(on * mv * 0.55 * AU.duck, AU.ctx.currentTime, 0.15);
  AU.sfx.gain.setTargetAtTime(on * sv, AU.ctx.currentTime, 0.05);
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function vca(a, t, peak, atk, dec, bus, rev) {
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + atk + dec);
  g.connect(bus || AU.sfx); if (rev && !AU.lite) { const s = a.createGain(); s.gain.value = rev; g.connect(s); s.connect(AU.rev); }
  return g;
}
function osc(a, type, f, t, dur, dest, f2, glide) {
  const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + (glide || dur));
  o.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o;
}
function nz(a, t, dur, dest, type, freq, q, f2) {
  const s = a.createBufferSource(); s.buffer = AU.noise; const f = a.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 2000, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q || 0.7;
  s.connect(f); f.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return s;
}
function ks(a, f, dur, bright) { // corde pincée (Karplus-Strong) précalculée
  const key = Math.round(f) + ':' + dur + ':' + (bright || 0); if (AU.cache[key]) return AU.cache[key];
  const sr = a.sampleRate, n = Math.floor(sr * dur), b = a.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.max(2, Math.round(sr / f)), buf = new Float32Array(p);
  for (let i = 0; i < p; i++) buf[i] = Math.random() * 2 - 1;
  const damp = 0.5 - (bright || 0) * 0.002, fb = 0.996;
  for (let i = 0; i < n; i++) { const j = i % p, nx = (j + 1) % p; const v = buf[j]; d[i] = v; buf[j] = fb * (damp * v + (1 - damp) * buf[nx]); }
  return (AU.cache[key] = b);
}
function playBuf(a, b, t, vol, bus, rev, rate) {
  const s = a.createBufferSource(); s.buffer = b; if (rate) s.playbackRate.value = rate; const g = a.createGain(); g.gain.value = vol; s.connect(g); g.connect(bus || AU.sfx);
  if (rev && !AU.lite) { const r = a.createGain(); r.gain.value = rev; g.connect(r); r.connect(AU.rev); } s.start(t);
}

/* ---------- Instruments ---------- */
const INS = {
  epiano(a, f, t, d, v, bus) { const g = vca(a, t, v, 0.008, d, bus, 0.35); const m = a.createGain(); m.gain.setValueAtTime(f * 1.6, t); m.gain.exponentialRampToValueAtTime(f * 0.05, t + d * 0.6); const mo = osc(a, 'sine', f * 1.003, t, d, m); const c = osc(a, 'sine', f, t, d, g); m.connect(c.frequency); osc(a, 'triangle', f * 2, t, d * 0.4, vca(a, t, v * 0.12, 0.005, d * 0.3, bus)); },
  pad(a, f, t, d, v, bus) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d); lp.connect(g); g.connect(bus); const s = a.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(AU.rev); for (const det of [-7, 0, 7]) { const o = osc(a, 'sawtooth', f, t, d, lp); o.detune.value = det; } },
  bass(a, f, t, d, v, bus) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(220, t + d); const g = vca(a, t, v, 0.01, d, bus); lp.connect(g); osc(a, 'sawtooth', f, t, d, lp); osc(a, 'sine', f, t, d, vca(a, t, v * 0.8, 0.01, d, bus)); },
  pluck(a, f, t, d, v, bus) { playBuf(a, ks(a, f, Math.max(0.6, d), 1), t, v * 1.4, bus, 0.3); },
  bell(a, f, t, d, v, bus) { [[1, 1], [2.76, 0.45], [5.4, 0.25], [8.9, 0.12]].forEach(([k, g]) => osc(a, 'sine', f * k, t, d / k ** 0.3, vca(a, t, v * g, 0.004, d / k ** 0.5, bus, 0.5))); },
  marimba(a, f, t, d, v, bus) { osc(a, 'sine', f, t, 0.5, vca(a, t, v, 0.003, 0.45, bus, 0.2)); osc(a, 'sine', f * 4, t, 0.1, vca(a, t, v * 0.25, 0.002, 0.08, bus)); },
  chip(a, f, t, d, v, bus) { const g = vca(a, t, v * 0.5, 0.004, d, bus, 0.1); const lp = a.createBiquadFilter(); lp.frequency.value = 4000; lp.connect(g); osc(a, 'square', f, t, d, lp); },
  tri(a, f, t, d, v, bus) { osc(a, 'triangle', f, t, d, vca(a, t, v, 0.005, d, bus)); },
  brass(a, f, t, d, v, bus) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(400, t); lp.frequency.exponentialRampToValueAtTime(2600, t + 0.06); lp.frequency.exponentialRampToValueAtTime(900, t + d); const g = vca(a, t, v * 0.6, 0.03, d, bus, 0.3); lp.connect(g); for (const det of [-5, 5]) { const o = osc(a, 'sawtooth', f, t, d, lp); o.detune.value = det; } },
  whistle(a, f, t, d, v, bus) { const g = vca(a, t, v * 0.5, 0.04, d, bus, 0.5); const o = osc(a, 'sine', f, t, d, g); const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 5.5; lg.gain.value = f * 0.012; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.1); },
  kick(a, t, v, bus) { osc(a, 'sine', 150, t, 0.25, vca(a, t, v, 0.002, 0.22, bus), 42, 0.12); nz(a, t, 0.01, vca(a, t, v * 0.3, 0.001, 0.01, bus), 'lowpass', 3000); },
  snare(a, t, v, bus) { nz(a, t, 0.18, vca(a, t, v * 0.7, 0.001, 0.17, bus, 0.25), 'bandpass', 1900, 0.8); osc(a, 'triangle', 190, t, 0.08, vca(a, t, v * 0.5, 0.001, 0.07, bus)); },
  brush(a, t, v, bus) { if (AU.lite && AU.inMus) return; nz(a, t, 0.22, vca(a, t, v * 0.35, 0.02, 0.2, bus, 0.3), 'bandpass', 3000, 0.5); },
  hat(a, t, v, bus, open) { if (AU.lite && AU.inMus && !open) return; nz(a, t, open ? 0.25 : 0.05, vca(a, t, v * 0.35, 0.001, open ? 0.22 : 0.04, bus), 'highpass', 7500); },
  clap(a, t, v, bus) { for (let i = 0; i < 3; i++) nz(a, t + i * 0.012, 0.03, vca(a, t + i * 0.012, v * 0.5, 0.001, i === 2 ? 0.15 : 0.02, bus, 0.3), 'bandpass', 1500, 1); },
  shaker(a, t, v, bus) { if (AU.lite && AU.inMus) return; nz(a, t, 0.06, vca(a, t, v * 0.25, 0.015, 0.05, bus), 'bandpass', 6500, 1.5); },
  block(a, t, v, bus, f) { osc(a, 'sine', f || 880, t, 0.06, vca(a, t, v * 0.6, 0.001, 0.05, bus)); nz(a, t, 0.02, vca(a, t, v * 0.3, 0.001, 0.02, bus), 'bandpass', 2500, 4); },
};

/* ---------- Styles de musique ---------- */
// accords en demi-tons depuis la tonique ; d = degré racine
const PROG = {
  menu: { key: 53, bpm: 86, ch: [[0, 4, 7, 11], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], swing: 0.16 },
  western: { key: 52, bpm: 100, ch: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], swing: 0.1 },
  arcade: { key: 57, bpm: 132, ch: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], swing: 0 },
  sport: { key: 55, bpm: 122, ch: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], swing: 0 },
  calm: { key: 50, bpm: 72, ch: [[0, 4, 7, 11, 14], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]], swing: 0.12 },
  tension: { key: 50, bpm: 104, ch: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [7, 10, 14]], swing: 0 },
  quirky: { key: 55, bpm: 116, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], swing: 0.2 },
  dreamy: { key: 52, bpm: 78, ch: [[0, 4, 7, 11], [4, 7, 11, 14], [9, 12, 16, 19], [5, 9, 12, 16]], swing: 0.1 },
};
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
function seeded(n) { let x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }
const STYLES = {
  menu(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s === 0 || s === 8) ch.forEach((n, i) => INS.epiano(a, mtof(k + n + 12), t + i * 0.012, 1.6, 0.09, bus));
    if (s === 0) INS.bass(a, mtof(k + ch[0] - 12), t, 0.9, 0.22, bus); if (s === 10) INS.bass(a, mtof(k + ch[0] - 12 + 7), t, 0.4, 0.16, bus);
    if (s === 0 || s === 10) INS.kick(a, t, 0.45, bus); if (s === 4 || s === 12) INS.brush(a, t, 0.8, bus);
    if (s % 2 === 0) INS.hat(a, t, 0.35, bus);
    if (s % 4 === 2 && seeded(bar * 16 + s) > 0.45) INS.bell(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar * 7 + s) * 8)]), t, 1.4, 0.05, bus);
  },
  western(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.pluck(a, mtof(k + ch[0] - 12), t, 1, 0.26, bus);
    if (s % 4 === 2) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.018, 0.8, 0.11, bus));
    if (s % 4 === 0 || s === 14) INS.block(a, t, 0.2, bus, s % 8 ? 700 : 520);
    if (bar % 2 === 1 && s % 4 === 0) INS.whistle(a, mtof(k + 24 + [0, 4, 7, 9][Math.floor(seeded(bar * 4 + s) * 4)]), t, 0.5, 0.1, bus); /* volumes réduits : trop fort par rapport aux autres musiques */
  },
  arcade(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    INS.chip(a, mtof(k + 12 + ch[s % ch.length] + (s % 8 >= 4 ? 12 : 0)), t, B * 0.8, 0.12, bus);
    if (s % 2 === 0) INS.tri(a, mtof(k - 12 + ch[0] + (s % 4 === 2 ? 12 : 0)), t, B * 1.6, 0.28, bus);
    if (s % 4 === 0) INS.kick(a, t, 0.55, bus); if (s % 8 === 4) INS.snare(a, t, 0.5, bus); INS.hat(a, t, s % 2 ? 0.25 : 0.4, bus);
    if (bar % 4 >= 2 && s % 2 === 0 && seeded(bar * 32 + s) > 0.5) INS.chip(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar + s) * 8)]), t, B * 1.8, 0.08, bus);
  },
  sport(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.kick(a, t, 0.6, bus); if (s % 8 === 4) { INS.snare(a, t, 0.55, bus); INS.clap(a, t, 0.4, bus); } INS.hat(a, t, s % 4 === 2 ? 0.45 : 0.22, bus, s % 8 === 6);
    if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 8 === 6 ? 7 : 0)), t, B * 1.5, 0.22, bus);
    if (s === 0 || s === 6 || s === 12) ch.forEach((n) => INS.brass(a, mtof(k + n + 12), t, B * 2.5, 0.07, bus));
  },
  calm(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n), t, B * 16, 0.035, bus));
    if (s === 0) INS.bass(a, mtof(k + ch[0] - 12), t, B * 14, 0.12, bus);
    if (s % 3 === 0) INS.marimba(a, mtof(k + 12 + ch[(s / 3 + bar) % ch.length]), t, 0.5, 0.12, bus);
    if (s % 8 === 6 && seeded(bar * 9 + s) > 0.4) INS.bell(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar * 3 + s) * 8)]), t, 2, 0.04, bus);
  },
  tension(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    INS.bass(a, mtof(k - 12 + ch[0]), t, B * 0.9, s % 4 === 0 ? 0.25 : 0.14, bus);
    if (s % 4 === 0) INS.kick(a, t, 0.4, bus); INS.hat(a, t, 0.18, bus); if (s === 12) INS.snare(a, t, 0.3, bus);
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n + 12), t, B * 16, 0.025, bus));
  },
  quirky(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.pluck(a, mtof(k - 12 + ch[0] + (s % 8 ? 7 : 0)), t, 0.6, 0.45, bus);
    if (s % 4 === 2) ch.forEach((n) => INS.marimba(a, mtof(k + 12 + n), t, 0.3, 0.06, bus));
    if (s % 8 === 4) INS.clap(a, t, 0.35, bus); if (s % 2 === 0) INS.shaker(a, t, 0.8, bus);
    if (s % 2 === 1 && seeded(bar * 16 + s) > 0.6) INS.marimba(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar * 5 + s) * 8)]), t, 0.3, 0.1, bus);
  },
  dreamy(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n), t, B * 16, 0.03, bus));
    if (s % 2 === 0) INS.bell(a, mtof(k + 24 + ch[(s / 2 + bar) % ch.length]), t, 1.6, 0.035, bus);
    if (s === 0 || s === 8) INS.bass(a, mtof(k - 12 + ch[0]), t, B * 7, 0.12, bus);
  },
};
/* ---------- Musiques des plateaux de flipper ---------- */
Object.assign(PROG, {
  fp_space: { key: 50, bpm: 118, ch: [[0, 3, 7, 10], [8, 12, 15], [5, 8, 12], [7, 10, 14]], swing: 0, sc: [0, 2, 3, 5, 7, 8, 10] },
  fp_pets: { key: 60, bpm: 124, ch: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], swing: 0.22, sc: [0, 2, 4, 7, 9] },
  fp_safari: { key: 55, bpm: 112, ch: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], swing: 0.12, sc: [0, 2, 4, 7, 9] },
  fp_western: { key: 52, bpm: 136, ch: [[0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 11, 14]], swing: 0.18, sc: [0, 2, 4, 5, 7, 9, 10] },
  fp_temple: { key: 50, bpm: 108, ch: [[0, 3, 7], [8, 12, 15], [5, 8, 12], [7, 11, 14]], swing: 0, sc: [0, 2, 3, 5, 7, 8, 11] },
  fp_arcade: { key: 57, bpm: 144, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], swing: 0, sc: [0, 2, 4, 7, 9] },
  fp_jungle: { key: 53, bpm: 104, ch: [[0, 3, 7], [10, 14, 17], [8, 12, 15], [10, 14, 17]], swing: 0.15, sc: [0, 3, 5, 7, 10] },
  fp_desert: { key: 52, bpm: 100, ch: [[0, 4, 7], [1, 5, 8], [0, 4, 7], [10, 13, 17]], swing: 0.08, sc: [0, 1, 4, 5, 7, 8, 10] },
  fp_halloween: { key: 49, bpm: 96, ch: [[0, 3, 7], [1, 4, 8], [0, 3, 7], [6, 10, 13]], swing: 0.1, sc: [0, 2, 3, 6, 7, 8, 11] },
});
function fpMel(P, bar, s, oct) { /* mélodie : phrase de 2 mesures qui se répète, notes de la gamme du plateau */ const sc = P.sc, ph = bar % 4, i = Math.floor(seeded(ph * 16 + s + 3) * sc.length * 1.6) % (sc.length * 2); return P.key + (oct || 12) + sc[i % sc.length] + (i >= sc.length ? 12 : 0); }
Object.assign(STYLES, {
  fp_space(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 4 === 2 ? 12 : 0)), t, B * 1.8, 0.2, bus);
    if (s % 4 === 0) INS.kick(a, t, 0.55, bus); if (s % 8 === 4) { INS.snare(a, t, 0.45, bus); } INS.hat(a, t, s % 2 ? 0.2 : 0.32, bus);
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n + 12), t, B * 16, 0.03, bus));
    INS.chip(a, mtof(k + 24 + ch[(s >> 1) % ch.length]), t, B * 0.7, 0.05, bus);
    if (s % 4 === 0 && bar % 2) INS.epiano(a, mtof(fpMel(P, bar, s, 12)), t, B * 3, 0.08, bus); },
  fp_pets(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 8 ? 7 : 0)), t, B * 2, 0.2, bus);
    if (s % 4 === 2) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.012, 0.5, 0.14, bus));
    if (s % 8 === 0) INS.kick(a, t, 0.45, bus); if (s % 8 === 4) INS.clap(a, t, 0.35, bus); if (s % 2 === 0) INS.shaker(a, t, 0.7, bus);
    if (s % 2 === 0 && seeded(bar * 16 + s) > 0.35) INS.marimba(a, mtof(fpMel(P, bar, s, 12)), t, 0.3, 0.13, bus);
    if (s === 14 && bar % 2) INS.whistle(a, mtof(k + 31), t, 0.25, 0.1, bus); },
  fp_safari(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if ([0, 3, 6, 10, 12].includes(s)) INS.block(a, t, 0.35, bus, [520, 700, 880][s % 3]);
    if (s % 4 === 0) INS.kick(a, t, 0.5, bus); INS.shaker(a, t, s % 2 ? 0.5 : 0.9, bus);
    if (s % 4 === 0) INS.bass(a, mtof(k - 12 + ch[0]), t, B * 3, 0.2, bus);
    if (s % 2 === 0) INS.marimba(a, mtof(k + 12 + ch[(s / 2 + bar) % ch.length]), t, 0.4, 0.12, bus);
    if (s % 4 === 2 && seeded(bar * 9 + s) > 0.3) INS.marimba(a, mtof(fpMel(P, bar, s, 24)), t, 0.4, 0.1, bus);
    if (s === 0 && bar % 4 === 3) INS.brass(a, mtof(k + 12 + ch[0]), t, B * 6, 0.07, bus); },
  fp_western(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.pluck(a, mtof(k - 12 + ch[0] + (s % 8 ? 7 : 0)), t, 0.6, 0.24, bus);
    if (s % 4 === 2) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.015, 0.5, 0.1, bus));
    if (s % 2 === 1) INS.pluck(a, mtof(k + 12 + ch[(s >> 1) % ch.length]), t, 0.3, 0.07, bus);
    if (s % 4 === 0) INS.block(a, t, 0.2, bus, 520); if (s % 8 === 4) INS.snare(a, t, 0.2, bus);
    if (bar % 2 === 1 && s % 4 === 0) INS.whistle(a, mtof(fpMel(P, bar, s, 24)), t, 0.45, 0.09, bus); },
  fp_temple(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.kick(a, t, 0.55, bus); if (s === 4 || s === 12) INS.snare(a, t, 0.4, bus); if (s === 14) INS.snare(a, t, 0.25, bus);
    if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 8 === 6 ? 7 : 0)), t, B * 1.6, 0.22, bus);
    if (s === 0 || s === 6 || s === 10) ch.forEach((n) => INS.brass(a, mtof(k + n + 12), t, B * (s === 0 ? 5 : 3), 0.07, bus));
    if (s % 2 === 0 && bar % 2 === 1) INS.brass(a, mtof(fpMel(P, bar, s, 24)), t, B * 1.8, 0.06, bus); },
  fp_arcade(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    INS.chip(a, mtof(k + 12 + ch[s % ch.length] + (s % 8 >= 4 ? 12 : 0)), t, B * 0.7, 0.07, bus);
    if (s % 2 === 0) INS.tri(a, mtof(k - 12 + ch[0] + (s % 4 === 2 ? 12 : 0)), t, B * 1.6, 0.26, bus);
    if (s % 4 === 0) INS.kick(a, t, 0.5, bus); if (s % 8 === 4) INS.snare(a, t, 0.45, bus); INS.hat(a, t, s % 2 ? 0.2 : 0.35, bus);
    if (s % 2 === 0) INS.chip(a, mtof(fpMel(P, bar, s, 24)), t, B * 1.8, 0.1, bus); },
  fp_jungle(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if ([0, 6, 8, 11].includes(s)) INS.kick(a, t, 0.5, bus); if ([3, 7, 13, 15].includes(s)) INS.block(a, t, 0.3, bus, s % 2 ? 640 : 820); INS.shaker(a, t, 0.6, bus);
    if (s % 4 === 0) INS.bass(a, mtof(k - 12 + ch[0]), t, B * 3.5, 0.2, bus);
    if (s % 2 === 0 && seeded(bar * 16 + s) > 0.25) INS.marimba(a, mtof(fpMel(P, bar, s, 12)), t, 0.4, 0.13, bus);
    if (s === 0 && bar % 2 === 0) INS.whistle(a, mtof(k + 24 + ch[1]), t, 0.8, 0.08, bus);
    if (s === 8 && bar % 4 === 1) INS.whistle(a, mtof(k + 31), t, 0.15, 0.08, bus); },
  fp_desert(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    if ([0, 3, 6].includes(s % 8)) INS.block(a, t, 0.32, bus, s % 8 ? 900 : 380); if (s % 8 === 4) INS.clap(a, t, 0.3, bus); if (s % 2) INS.shaker(a, t, 0.4, bus);
    if (s % 4 === 0) INS.bass(a, mtof(k - 12 + ch[0]), t, B * 3, 0.2, bus);
    if (s === 0) INS.pad(a, mtof(k + ch[0]), t, B * 16, 0.03, bus);
    if (s % 2 === 0 && seeded(bar * 5 + s) > 0.2) INS.pluck(a, mtof(fpMel(P, bar, s, 12)), t, 0.6, 0.22, bus);
    if (s % 2 === 1 && seeded(bar * 5 + s) > 0.65) INS.pluck(a, mtof(fpMel(P, bar, s - 1, 12) + 1), t, 0.3, 0.12, bus); },
  fp_halloween(a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus;
    INS.bass(a, mtof(k - 12 + ch[0] + [0, 7, 12, 7][s % 4]), t, B * 0.9, 0.16, bus);
    if (s % 8 === 0) INS.kick(a, t, 0.4, bus); if (s === 12) INS.snare(a, t, 0.25, bus); if (s % 4 === 2) INS.hat(a, t, 0.18, bus);
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n + 12), t, B * 16, 0.035, bus));
    if (s % 4 === 0) INS.bell(a, mtof(fpMel(P, bar, s, 24)), t, 1.6, 0.05, bus);
    if (s === 10 && bar % 4 === 3) INS.whistle(a, mtof(k + 36), t, 1, 0.06, bus); },
});
/* ---------- Musique de Noël du menu : « Jingle Bells » (mélodie du domaine public, 1857) ---------- */
const JB_MEL = (() => { const A = [[4, 4], [4, 4], [4, 8], [4, 4], [4, 4], [4, 8], [4, 4], [7, 4], [0, 6], [2, 2], [4, 16], [5, 4], [5, 4], [5, 6], [5, 2], [5, 4], [4, 4], [4, 4], [4, 2], [4, 2]],
  B1 = [[4, 4], [2, 4], [2, 4], [4, 4], [2, 8], [7, 8]], B2 = [[7, 4], [7, 4], [5, 4], [2, 4], [0, 16]], m = {}; let pos = 0; for (const [n, d] of A.concat(B1, A, B2)) { m[pos] = [n, d]; pos += d; } m.len = pos; return m; })();
PROG.m_noel = { key: 60, bpm: 112, ch: [[0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [5, 9, 12], [0, 4, 7], [2, 6, 9, 12], [7, 11, 14], [0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14, 17], [0, 4, 7]], swing: 0.12 };
STYLES.m_noel = function (a, s, t, P, B, ch, bar) { const k = P.key, bus = AU.mus, pos = ((bar % 16) * 16 + s) % JB_MEL.len, nt = JB_MEL[pos];
  if (nt) { INS.bell(a, mtof(k + 12 + nt[0]), t, Math.min(1.6, B * nt[1] * 1.2), 0.09, bus); INS.epiano(a, mtof(k + nt[0]), t, B * nt[1] * 0.9, 0.06, bus); }
  if (s % 4 === 0) INS.bass(a, mtof(k - 24 + ch[0] + (s % 8 ? 7 : 0)), t, B * 3, 0.2, bus);
  if (s % 4 === 2) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.012, 0.4, 0.08, bus));
  if (s % 2 === 0) INS.shaker(a, t, s % 4 ? 0.45 : 0.8, bus); /* grelots */
  if (s % 8 === 4) INS.block(a, t, 0.18, bus, 900);
  if (s === 0 && bar % 4 === 0) ch.forEach((n) => INS.pad(a, mtof(k + n), t, B * 30, 0.025, bus));
};
/* ---------- Chants de Noël traditionnels (domaine public) pour la musique des jeux en décembre ---------- */
function carolMap(mel) { const m = {}; let pos = 0; for (const [n, d] of mel) { m[pos] = [n, d]; pos += d; } m.len = pos; return m; }
const CAROLS = {
  /* « Douce nuit » (Gruber, 1818), en 6/8 : 12 doubles-croches par mesure */
  nuit: { key: 60, bpm: 88, bar: 12, mel: carolMap([[7, 3], [9, 1], [7, 2], [4, 6], [7, 3], [9, 1], [7, 2], [4, 6], [14, 4], [14, 2], [11, 6], [12, 4], [12, 2], [7, 6], [9, 4], [9, 2], [12, 3], [11, 1], [9, 2], [7, 3], [9, 1], [7, 2], [4, 6], [9, 4], [9, 2], [12, 3], [11, 1], [9, 2], [7, 3], [9, 1], [7, 2], [4, 6], [14, 4], [14, 2], [17, 3], [14, 1], [11, 2], [12, 6], [16, 6], [12, 3], [7, 1], [4, 2], [7, 3], [5, 1], [2, 2], [0, 12]]),
    ch: [[0, 4, 7], [0, 4, 7], [7, 11, 14], [0, 4, 7], [5, 9, 12], [0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14], [0, 4, 7], [0, 4, 7], [0, 4, 7]] },
  /* « Deck the Halls » (air gallois traditionnel) */
  halls: { key: 60, bpm: 132, bar: 16, mel: carolMap([[7, 6], [5, 2], [4, 4], [2, 4], [0, 4], [2, 4], [4, 4], [0, 4], [2, 2], [4, 2], [5, 2], [2, 2], [4, 6], [2, 2], [0, 4], [-1, 4], [0, 8], [7, 6], [5, 2], [4, 4], [2, 4], [0, 4], [2, 4], [4, 4], [0, 4], [2, 2], [4, 2], [5, 2], [2, 2], [4, 6], [2, 2], [0, 4], [-1, 4], [0, 8]]),
    ch: [[0, 4, 7], [0, 4, 7], [7, 11, 14], [0, 4, 7], [0, 4, 7], [0, 4, 7], [7, 11, 14], [0, 4, 7]] },
  jingle: { key: 60, bpm: 118, bar: 16, mel: JB_MEL, ch: PROG.m_noel.ch },
};
/* même chant, habillé différemment selon la catégorie du jeu */
const CAROL_FOR = { sports: ['halls', 'brass'], modernes: ['jingle', 'marimba'], duel: ['halls', 'pluck'], billes: ['nuit', 'bell'], reflexes: ['jingle', 'chip'], agilite: ['jingle', 'marimba'], arcade: ['jingle', 'chip'], retro: ['jingle', 'chip'], sport: ['halls', 'brass'], physique: ['halls', 'marimba'], adresse: ['halls', 'pluck'], cartes: ['nuit', 'epiano'], strategie: ['nuit', 'bell'], plateau: ['nuit', 'epiano'], fete: ['jingle', 'bell'] };
for (const [id, C] of Object.entries(CAROLS)) for (const lead of ['chip', 'marimba', 'brass', 'pluck', 'epiano', 'bell']) {
  const name = 'c_' + id + '_' + lead; PROG[name] = { key: C.key, bpm: C.bpm, ch: [[0]], swing: id === 'nuit' ? 0 : 0.1 };
  STYLES[name] = function (a, s, t, P, B, ch0, bar) { const k = C.key, bus = AU.mus, g = bar * 16 + s, pos = g % C.mel.len, nt = C.mel[pos], cb = Math.floor(pos / C.bar), ch = C.ch[cb % C.ch.length], inBar = pos % C.bar;
    if (nt) { const d = B * nt[1]; if (lead === 'chip') INS.chip(a, mtof(k + 12 + nt[0]), t, d * 0.9, 0.07, bus); else if (lead === 'marimba') INS.marimba(a, mtof(k + 12 + nt[0]), t, Math.min(0.6, d), 0.14, bus); else if (lead === 'brass') INS.brass(a, mtof(k + nt[0]), t, d * 0.9, 0.06, bus); else if (lead === 'pluck') INS.pluck(a, mtof(k + nt[0]), t, Math.min(1, d * 1.2), 0.18, bus); else if (lead === 'epiano') INS.epiano(a, mtof(k + nt[0]), t, d, 0.08, bus); else INS.bell(a, mtof(k + 12 + nt[0]), t, Math.min(1.8, d * 1.3), 0.07, bus); }
    if (inBar === 0) INS.bass(a, mtof(k - 24 + ch[0]), t, B * (C.bar - 1), 0.18, bus); else if (id !== 'nuit' && inBar === C.bar / 2) INS.bass(a, mtof(k - 24 + ch[0] + 7), t, B * (C.bar / 2 - 1), 0.14, bus);
    if (id === 'nuit') { if (inBar % 2 === 0) INS.pluck(a, mtof(k + ch[(inBar / 2) % ch.length]), t, 0.5, 0.06, bus); if (inBar === 0 && cb % 2 === 0) ch.forEach((n) => INS.pad(a, mtof(k + n), t, B * 24, 0.02, bus)); }
    else { if (inBar % 4 === 2) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.01, 0.35, 0.06, bus)); if (inBar % 8 === 0) INS.kick(a, t, 0.4, bus); if (inBar % 8 === 4) INS.snare(a, t, 0.25, bus); if (inBar % 2 === 0) INS.shaker(a, t, 0.5, bus); }
  };
}
/* musique d'un jeu selon la saison (chants de Noël en décembre, ambiance lugubre à Halloween) */
function seaMusic(style, g) { const k = typeof AU !== 'undefined' && AU.sea; if (!k || !g || style === 'none') return style; if (k === 'noel') { const [c, l] = CAROL_FOR[g.cat] || ['jingle', 'bell']; return 'c_' + c + '_' + l; } if (k === 'halloween') return 'fp_halloween'; return style; }
/* musique du menu selon le thème de saison */
function menuStyle() { const id = typeof seasonId === 'function' ? seasonId() : null; return id === 'noel' || id === 'nouvelan' ? 'm_noel' : id === 'halloween' ? 'fp_halloween' : 'menu'; }
function musicPlay(style) {
  if (style === 'none') { musicStop(); AU.style = 'none'; return; } // le jeu joue sa propre musique
  if (!auInit()) { AU.want = style; return; }
  if (AU.style === style && AU.timer) return;
  musicStop(); AU.style = style; AU.step = 0; AU.bar = 0; AU.next = AU.ctx.currentTime + 0.15;
  const P = PROG[style] || PROG.menu, gen = STYLES[style] || STYLES.menu;
  AU.timer = setInterval(() => {
    const a = AU.ctx; if (!a || !SOUND) return;
    const B = 60 / P.bpm / 4;
    if (AU.next < a.currentTime) AU.next = a.currentTime + 0.05; /* après un gros ralentissement : on repart sans rattraper (sinon une rafale de notes) */
    while (AU.next < a.currentTime + (AU.lite ? 0.7 : 0.3)) {
      const sw = AU.step % 2 ? B * P.swing : 0;
      AU.inMus = true; try { gen(a, AU.step, AU.next + sw, P, B, P.ch[AU.bar % P.ch.length], AU.bar); } catch (e) {}
      /* ambiance de saison dans la musique des jeux : grelots discrets en hiver et à Noël */
      try { if (style !== 'm_noel' && style.slice(0, 2) !== 'c_' && AU.sea && (AU.sea === 'noel' || AU.sea === 'nouvelan' || AU.sea === 'hiver')) { if (AU.step % 4 === 2) INS.shaker(a, AU.next + sw, 0.35, AU.mus); if (AU.step === 0 && AU.bar % 2 === 0) INS.bell(a, mtof(91 + [0, 4, 7, 12][AU.bar % 4]), AU.next, 0.8, 0.025, AU.mus); } } catch (e) {}
      AU.inMus = false;
      AU.next += B; AU.step++; if (AU.step >= 16) { AU.step = 0; AU.bar++; }
    }
  }, AU.lite ? 120 : 60);
}
function musicStop() { if (AU.timer) clearInterval(AU.timer); AU.timer = null; AU.style = null; }
const CAT_MUSIC = { plateau: 'calm', adresse: 'western', physique: 'arcade', reflexes: 'tension', agilite: 'arcade', sports: 'sport', strategie: 'calm', creatif: 'calm', cartes: 'calm', modernes: 'arcade', duel: 'quirky', billes: 'dreamy' };
function musicFor(g) { return seaMusic(g.music || CAT_MUSIC[g.cat] || 'arcade', g); }

/* ---------- Bruitages ---------- */
function S(fn) { return () => { const a = auInit(); if (!a || !SOUND) return; try { fn(a, a.currentTime + 0.005); } catch (e) {} }; }
Object.assign(SFX, {
  tick: S((a, t) => INS.block(a, t, 0.5, AU.sfx, 1200)),
  tap: S((a, t) => INS.block(a, t, 0.18, AU.sfx, 1800)),
  click: S((a, t) => { osc(a, 'sine', 3200, t, 0.03, vca(a, t, 0.12, 0.001, 0.025)); }),
  go: S((a, t) => { [72, 76, 79, 84].forEach((m) => INS.bell(a, mtof(m), t, 0.9, 0.09, AU.sfx)); nz(a, t, 0.35, vca(a, t, 0.12, 0.05, 0.3), 'bandpass', 900, 1, 4000); }),
  win: S((a, t) => { [67, 71, 74, 79, 83].forEach((m, i) => INS.epiano(a, mtof(m), t + i * 0.08, 0.9, 0.12, AU.sfx)); INS.bell(a, mtof(91), t + 0.42, 1.5, 0.06, AU.sfx); }),
  big: S((a, t) => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]].forEach((c, i) => c.forEach((m) => INS.brass(a, mtof(m), t + i * 0.18, i === 3 ? 1.2 : 0.2, 0.12, AU.sfx))); nz(a, t + 0.54, 1.4, vca(a, t + 0.54, 0.18, 0.01, 1.3, AU.sfx, 0.4), 'highpass', 6000); crowd(a, t + 0.3, 2.2, 0.25); }),
  bad: S((a, t) => { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 8; lp.frequency.setValueAtTime(1600, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.45); lp.connect(vca(a, t, 0.18, 0.01, 0.45)); osc(a, 'sawtooth', 220, t, 0.5, lp, 150, 0.45); }),
  hit: S((a, t) => { osc(a, 'sine', 160, t, 0.12, vca(a, t, 0.35, 0.001, 0.1), 60, 0.1); nz(a, t, 0.04, vca(a, t, 0.25, 0.001, 0.035), 'bandpass', 2200, 1); }),
  bounce: S((a, t) => { nz(a, t, 0.03, vca(a, t, 0.35, 0.001, 0.025), 'bandpass', 2600, 6); osc(a, 'sine', 1250, t, 0.05, vca(a, t, 0.12, 0.001, 0.04)); }),
  pp: S((a, t) => { nz(a, t, 0.025, vca(a, t, 0.45, 0.001, 0.02), 'bandpass', 3100, 9); osc(a, 'sine', 1900, t, 0.03, vca(a, t, 0.1, 0.001, 0.025)); }),
  pop: S((a, t) => { osc(a, 'sine', 500, t, 0.09, vca(a, t, 0.25, 0.002, 0.08, AU.sfx, 0.1), 1400, 0.06); }),
  flip: S((a, t) => { nz(a, t, 0.05, vca(a, t, 0.3, 0.002, 0.045), 'bandpass', 3500, 1.2); nz(a, t + 0.03, 0.04, vca(a, t + 0.03, 0.2, 0.001, 0.03), 'lowpass', 900); }),
  shot: S((a, t) => { nz(a, t, 0.6, vca(a, t, 0.9, 0.001, 0.5, AU.sfx, 0.6), 'lowpass', 5000, 0.7, 300); osc(a, 'sine', 90, t, 0.3, vca(a, t, 0.5, 0.001, 0.25), 40, 0.25); }),
  boom: S((a, t) => { nz(a, t, 1.4, vca(a, t, 0.9, 0.005, 1.3, AU.sfx, 0.5), 'lowpass', 900, 0.7, 120); osc(a, 'sine', 70, t, 0.9, vca(a, t, 0.6, 0.003, 0.8), 30, 0.8); }),
  fall: S((a, t) => { osc(a, 'sine', 1400, t, 0.7, vca(a, t, 0.12, 0.02, 0.65, AU.sfx, 0.3), 260, 0.65); osc(a, 'sine', 90, t + 0.7, 0.2, vca(a, t + 0.7, 0.3, 0.002, 0.18), 50, 0.15); }),
  goal: S((a, t) => { crowd(a, t, 1.8, 0.35); INS.whistle(a, 2900, t, 0.35, 0.25, AU.sfx); [72, 76, 79].forEach((m, i) => INS.chip(a, mtof(m), t + i * 0.07, 0.12, 0.12, AU.sfx)); }),
  swish: S((a, t) => nz(a, t, 0.25, vca(a, t, 0.35, 0.04, 0.2), 'bandpass', 500, 2, 4500)),
  clang: S((a, t) => [[1180, 0.25, 1.2], [2950, 0.15, 0.8], [4370, 0.1, 0.5], [6100, 0.06, 0.3]].forEach(([f, v, d]) => osc(a, 'sine', f, t, d, vca(a, t, v, 0.001, d, AU.sfx, 0.5)))),
  chomp: S((a, t) => { for (let i = 0; i < 3; i++) nz(a, t + i * 0.045, 0.04, vca(a, t + i * 0.045, 0.3, 0.001, 0.035), 'bandpass', 1200 + i * 400, 2); }),
  squirt: S((a, t) => { osc(a, 'sine', 900, t, 0.2, vca(a, t, 0.18, 0.005, 0.18), 380, 0.18); nz(a, t, 0.15, vca(a, t, 0.12, 0.005, 0.14), 'bandpass', 4000, 2); }),
  moo: S((a, t) => { const f1 = a.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 650; f1.Q.value = 5; const f2 = a.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1100; f2.Q.value = 6; const g = vca(a, t, 0.5, 0.15, 1.0, AU.sfx, 0.2); f1.connect(g); f2.connect(g); const o = osc(a, 'sawtooth', 130, t, 1.1, f1, 105, 1.1); o.connect(f2); }),
  ring: S((a, t) => { for (let i = 0; i < 16; i++) { const tt = t + i * 0.05; [1100, 1310, 2400].forEach((f, j) => osc(a, 'sine', f, tt, 0.05, vca(a, tt, [0.12, 0.08, 0.04][j], 0.001, 0.045))); } }),
  alarm: S((a, t) => { for (let i = 0; i < 6; i++) osc(a, 'square', 2050, t + i * 0.11, 0.06, vca(a, t + i * 0.11, 0.06, 0.001, 0.05)); }),
  bell: S((a, t) => { INS.bell(a, mtof(76), t, 1.4, 0.18, AU.sfx); INS.bell(a, mtof(72), t + 0.35, 1.8, 0.18, AU.sfx); }),
  fizz: S((a, t) => { for (let i = 0; i < 10; i++) nz(a, t + Math.random() * 0.15, 0.012, vca(a, t, 0.08, 0.001, 0.15), 'highpass', 6000 + Math.random() * 3000); nz(a, t, 0.2, vca(a, t, 0.08, 0.02, 0.18), 'highpass', 5000); }),
  knock: S((a, t) => { osc(a, 'sine', 110, t, 0.15, vca(a, t, 0.5, 0.001, 0.13), 55, 0.12); nz(a, t, 0.05, vca(a, t, 0.35, 0.001, 0.04), 'lowpass', 1800); }),
  marble: S((a, t) => { const k = rnd(0.9, 1.15); osc(a, 'sine', 3300 * k, t, 0.05, vca(a, t, 0.18, 0.001, 0.045)); osc(a, 'sine', 4900 * k, t, 0.03, vca(a, t, 0.1, 0.001, 0.025)); }),
  roll: S((a, t) => nz(a, t, 0.12, vca(a, t, 0.05, 0.02, 0.1), 'bandpass', 900, 3)),
  whistle: S((a, t) => INS.whistle(a, 2900, t, 0.5, 0.3, AU.sfx)),
  cheer: S((a, t) => crowd(a, t, 2, 0.35)),
  deal: S((a, t) => { nz(a, t, 0.06, vca(a, t, 0.25, 0.003, 0.05), 'bandpass', 2800, 1.5); }),
  tile: S((a, t) => { osc(a, 'sine', 1900, t, 0.04, vca(a, t, 0.2, 0.001, 0.035)); nz(a, t, 0.02, vca(a, t, 0.2, 0.001, 0.02), 'bandpass', 2500, 3); }),
});
['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].forEach((k, i) => { SFX[k] = S((a, t) => INS.epiano(a, mtof([67, 69, 72, 74, 76, 79, 81, 84][i]), t, 0.35, 0.14, AU.sfx)); });
function crowd(a, t, d, v) { const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + d); g.connect(AU.sfx); const s = a.createGain(); s.gain.value = 0.4; g.connect(s); s.connect(AU.rev); for (const f of [700, 1200, 2100]) { const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = rnd(3, 7); lg.gain.value = 0.5; lfo.connect(lg); const m = a.createGain(); m.gain.value = 0.6; lg.connect(m.gain); lfo.start(t); lfo.stop(t + d); nz(a, t, d, m, 'bandpass', f, 1.2); m.connect(g); } }
// redirige les anciens petits sons vers le nouveau bus
function tone(f, d, type, v, slide) { const a = auInit(); if (!a || !SOUND) return; const t = a.currentTime; osc(a, type || 'sine', f, t, d, vca(a, t, v || 0.12, 0.004, d), slide ? f + slide : 0); }
