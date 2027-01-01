'use strict';
/* ===== Stand de tir en VR : baraque de fête foraine =====
   Sur le comptoir : pistolet (une main), carabine (deux mains : la main faible tient le garde-main), deux pistolets (un par main).
   On prend l'arme au grip, on vise avec la croix de visée (réticule projeté là où pointe le canon), gâchette = tir.
   Les cibles (canards, lapins, étoiles, bombes) et le score viennent du jeu 2D : ses rangées deviennent des rails en profondeur. */
const STV = { K: 0.0046, CZ: -0.5, CY: 1.0 };
const STV_W = [{ id: 'pistolet', n: 'Pistolet', cd: 0.16, sp: 0.008, mag: 8 }, { id: 'carabine', n: 'Carabine', cd: 0.3, sp: 0.0015, mag: 5 }, { id: 'duo', n: 'Deux pistolets', cd: 0.2, sp: 0.014, mag: 8 }];
function stvSim(st) { return !!(E.xr && typeof VR !== 'undefined' && VR.mode === '3d' && E.mode === 'local' && st && st.players && st.players.some((p) => !p.bot) && st.t !== undefined); }
function stvRowW(st, r) { const G = GMAP.standtir, n = G.rows(st), dz = Math.min(0.32, 1.4 / Math.max(1, n - 1)), dy = Math.min(0.32, 1.5 / Math.max(1, n - 1)); return { y: VR.fy + 0.95 + (n - 1 - r) * dy, z: -1.9 - (n - 1 - r) * dz }; } /* rangées du haut plus loin, comme un vrai stand en gradins */
function stvTgW(st, q) { const G = GMAP.standtir, n = G.rows(st); let r = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.abs(G.rowY(st, i) - q.y); if (d < bd) { bd = d; r = i; } } const R = stvRowW(st, r); return [(q.x - 500) * STV.K, R.y + 0.2, R.z]; }
function stvGunM(m, fw) { /* repère de l'arme : -Z = canon */ const z = v3k(fw, -1), t = Math.abs(z[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]; let x = v3x(t, z); x = v3k(x, 1 / (v3len(x) || 1)); const y = v3x(z, x); return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, m[12], m[13], m[14], 1]); }
function stvDrawPistol(X, M, kick, ammo) { /* pistolet semi-auto : culasse striée, canon, guidon et hausse, pontet, queue de détente, plaquettes de crosse quadrillées, chargeur */
  const { lit } = X, steel = [0.13, 0.13, 0.15, 1], dark = [0.06, 0.06, 0.07, 1], B = (m, c, mat) => lit(X.M.box, M4.mul(K, m), c, 0, mat || [0.9, 90]), K = M4.mul(M, M4.mul(M4.tr(0, kick * 0.015, kick * 0.025), M4.rx(kick * 0.3))), sl = M4.mul(K, M4.tr(0, 0, kick * 0.03));
  lit(X.M.box, M4.mul(sl, M4.mul(M4.tr(0, 0.042, -0.07), M4.sc(0.028, 0.03, 0.19))), steel, 0, [0.95, 110]); /* culasse (recule au tir) */
  for (let k = 0; k < 7; k++) lit(X.M.box, M4.mul(sl, M4.mul(M4.tr(0, 0.042, 0.005 + k * 0.006), M4.sc(0.0285, 0.026, 0.0018))), dark); /* stries */
  lit(X.M.box, M4.mul(sl, M4.mul(M4.tr(0, 0.06, -0.158), M4.sc(0.004, 0.007, 0.005))), [1, 0.55, 0.1, 1], [1, 4]); lit(X.M.box, M4.mul(sl, M4.mul(M4.tr(0, 0.06, 0.018), M4.sc(0.02, 0.008, 0.006))), dark); /* guidon orange, hausse */
  lit(X.M.cyl, M4.mul(K, M4.mul(M4.tr(0, 0.04, -0.168), M4.mul(M4.rx(Math.PI / 2), M4.sc(0.0065, 0.012, 0.0065)))), [0.02, 0.02, 0.02, 1]);
  B(M4.mul(M4.tr(0, 0.018, -0.07), M4.sc(0.024, 0.018, 0.17)), steel); /* carcasse */
  B(M4.mul(M4.tr(0, -0.004, -0.05), M4.sc(0.006, 0.004, 0.05)), steel); B(M4.mul(M4.tr(0, -0.018, -0.075), M4.sc(0.006, 0.03, 0.004)), steel); /* pontet */
  B(M4.mul(M4.tr(0, -0.004, -0.043), M4.mul(M4.rx(0.2), M4.sc(0.005, 0.022, 0.005))), dark); /* détente */
  const G = M4.mul(K, M4.mul(M4.tr(0, -0.035, 0.0), M4.rx(0.28))); lit(X.M.box, M4.mul(G, M4.sc(0.025, 0.1, 0.038)), steel, 0, [0.6, 60]);
  for (const sx of [-1, 1]) { lit(X.M.box, M4.mul(G, M4.mul(M4.tr(sx * 0.0135, -0.005, 0), M4.sc(0.003, 0.08, 0.032))), [0.32, 0.19, 0.09, 1], 1); for (let k = 0; k < 5; k++) lit(X.M.box, M4.mul(G, M4.mul(M4.tr(sx * 0.0152, -0.035 + k * 0.014, 0), M4.sc(0.0008, 0.002, 0.028))), [0.2, 0.11, 0.05, 1]); }
  lit(X.M.box, M4.mul(G, M4.mul(M4.tr(0, -0.055, 0.002), M4.sc(0.022, 0.012, 0.034))), dark); /* talon du chargeur */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.055, 0.034), M4.mul(M4.rx(-0.6), M4.sc(0.008, 0.012, 0.008)))), dark); /* chien */
  if (ammo !== undefined) for (let k = 0; k < 8; k++) lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0.016, 0.02, -0.02 - k * 0.011), M4.sc(0.002, 0.005, 0.007))), k < ammo ? [1, 0.8, 0.2, 1] : [0.2, 0.2, 0.2, 1], 0, [1, 4]); /* compteur de balles sur le flanc */
}
function stvDrawRifle(X, M, kick, ammo) { /* carabine à verrou : canon fin, lunette avec colliers et lentilles, levier, pontet, crosse en noyer avec busc et plaque de couche */
  const { lit } = X, steel = [0.14, 0.14, 0.16, 1], dark = [0.05, 0.05, 0.06, 1], wood = [0.42, 0.24, 0.11, 1], K = M4.mul(M, M4.tr(0, 0, kick * 0.045)), C = (z0, z1, r, y, c, mat) => lit(X.M.cyl, M4.mul(K, M4.mul(M4.tr(0, y, z0), M4.mul(M4.rx(-Math.PI / 2), M4.sc(r, z1 - z0, r)))), c, 0, mat || [0.9, 100]);
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.035, -0.09), M4.sc(0.03, 0.035, 0.2))), steel, 0, [0.9, 100]); /* boîtier */
  C(-0.19, -0.2 - 0.5, 0.0085, 0.04, steel); C(-0.69, -0.71, 0.011, 0.04, dark); /* canon, bouche */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.008, -0.38), M4.sc(0.042, 0.04, 0.34))), wood, 1); /* garde-main */
  C(-0.02, -0.2, 0.014, 0.1, dark); C(-0.2, -0.26, 0.02, 0.1, dark); C(0.04, -0.02, 0.018, 0.1, dark); C(-0.262, -0.264, 0.018, 0.1, [0.4, 0.6, 1, 0.7]); C(0.042, 0.044, 0.016, 0.1, [0.3, 0.5, 0.9, 0.7]); /* lunette, objectif, oculaire */
  for (const z of [-0.04, -0.15]) lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.072, z), M4.sc(0.02, 0.03, 0.012))), dark); /* colliers */
  lit(X.M.cyl, M4.mul(K, M4.mul(M4.tr(0.02, 0.045, -0.02), M4.mul(M4.rz(-Math.PI / 2), M4.sc(0.005, 0.045, 0.005)))), steel); lit(X.M.sph, M4.mul(K, M4.mul(M4.tr(0.066, 0.045, -0.02), M4.sc(0.01, 0.01, 0.01))), steel); /* levier de culasse */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.012, -0.05), M4.sc(0.006, 0.004, 0.07))), steel); lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.004, -0.045), M4.mul(M4.rx(0.2), M4.sc(0.005, 0.022, 0.005)))), dark);
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.03, 0.03), M4.mul(M4.rx(0.5), M4.sc(0.034, 0.09, 0.05)))), wood, 1); /* poignée pistolet */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.01, 0.2), M4.mul(M4.rx(0.1), M4.sc(0.04, 0.085, 0.3)))), wood, 1); lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, 0.035, 0.2), M4.sc(0.036, 0.02, 0.24))), [0.46, 0.27, 0.13, 1], 1); /* crosse, busc */
  lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0, -0.018, 0.352), M4.mul(M4.rx(0.1), M4.sc(0.042, 0.1, 0.012)))), [0.1, 0.1, 0.1, 1], 0, [0.2, 10]); /* plaque de couche */
  if (ammo !== undefined) for (let k = 0; k < 5; k++) lit(X.M.box, M4.mul(K, M4.mul(M4.tr(0.017, 0.03, -0.03 - k * 0.013), M4.sc(0.002, 0.006, 0.008))), k < ammo ? [1, 0.8, 0.2, 1] : [0.2, 0.2, 0.2, 1], 0, [1, 4]);
}
function stvTarget(X, e, p, fall) { const { lit } = X, M = M4.mul(M4.tr(p[0], p[1] - 0.2, p[2]), M4.rx(-(fall || 0) * 1.5)), L = (m, s, c, mat) => lit(X.M.sph, M4.mul(M, M4.mul(m, s)), c, 0, mat || [0.6, 60]);
  lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0.08, 0), M4.sc(0.025, 0.16, 0.02))), [0.5, 0.33, 0.16, 1], 1); /* tige */
  if (e === '🦆') { L(M4.tr(0, 0.22, 0), M4.sc(0.13, 0.09, 0.05), [1, 0.82, 0.12, 1]); L(M4.tr(0.09, 0.32, 0), M4.sc(0.055, 0.055, 0.045), [1, 0.82, 0.12, 1]); L(M4.tr(0.15, 0.31, 0), M4.sc(0.04, 0.015, 0.02), [1, 0.45, 0.1, 1]); L(M4.tr(0.1, 0.335, 0.04), M4.sc(0.012, 0.012, 0.01), [0.05, 0.05, 0.05, 1]); L(M4.tr(-0.03, 0.24, 0.04), M4.sc(0.07, 0.035, 0.012), [0.95, 0.7, 0.1, 1]); }
  else if (e === '🐰') { L(M4.tr(0, 0.22, 0), M4.sc(0.08, 0.1, 0.05), [0.95, 0.95, 0.95, 1]); L(M4.tr(0, 0.34, 0), M4.sc(0.055, 0.05, 0.045), [0.95, 0.95, 0.95, 1]); for (const sx of [-1, 1]) { L(M4.tr(sx * 0.025, 0.44, 0), M4.mul(M4.rz(sx * 0.15), M4.sc(0.016, 0.07, 0.012)), [0.95, 0.95, 0.95, 1]); L(M4.tr(sx * 0.025, 0.44, 0.006), M4.mul(M4.rz(sx * 0.15), M4.sc(0.008, 0.05, 0.008)), [1, 0.6, 0.7, 1]); L(M4.tr(sx * 0.02, 0.35, 0.04), M4.sc(0.008, 0.01, 0.006), [0.05, 0.05, 0.05, 1]); } L(M4.tr(0, 0.33, 0.045), M4.sc(0.01, 0.008, 0.006), [1, 0.5, 0.6, 1]); }
  else if (e === '⭐') { for (let k = 0; k < 5; k++) lit(X.M.box, M4.mul(M, M4.mul(M4.tr(0, 0.27, 0), M4.mul(M4.rz((k * TAU) / 5), M4.mul(M4.tr(0, 0.05, 0), M4.mul(M4.rz(Math.PI / 4), M4.sc(0.07, 0.07, 0.025)))))), [1, 0.85, 0.15, 1], 0, [0.9, 80]); L(M4.tr(0, 0.27, 0), M4.sc(0.06, 0.06, 0.03), [1, 0.9, 0.3, 1], [0.9, 80]); }
  else { L(M4.tr(0, 0.24, 0), M4.sc(0.1, 0.1, 0.1), [0.08, 0.08, 0.1, 1], [0.9, 90]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0, 0.33, 0), M4.sc(0.025, 0.03, 0.025))), [0.4, 0.4, 0.42, 1]); lit(X.M.cyl, M4.mul(M, M4.mul(M4.tr(0.01, 0.36, 0), M4.mul(M4.rz(-0.5), M4.sc(0.004, 0.05, 0.004)))), [0.8, 0.7, 0.5, 1]); if (Math.sin(performance.now() / 60) > 0) L(M4.tr(0.035, 0.4, 0), M4.sc(0.012, 0.012, 0.012), [1, 0.7, 0.1, 1]); }
}
function stvRack() { const fy = VR.fy; return STV_W.map((w, i) => ({ w, p: [-0.35 + i * 0.35, fy + STV.CY + 0.03, STV.CZ] })); }
function stvFrame(frame, s, t) {
  const st = E.st; if (!st || !stvSim(st)) { if (typeof VR !== 'undefined') { VR.hideRay = null; VR.noDot = 0; } return false; }
  const V = (st.sv = st.sv || { cd: {}, kick: {}, shots: [] }), G = GMAP.standtir, dt = clamp((t - (V.lt || t)) / 1000, 0, 0.05); V.lt = t; VR.noDot = 1;
  const me = st.players.find((p) => !p.bot), H = {};
  for (const src of s.inputSources) { if (!src.gamepad) continue; const sp = src.gripSpace || src.targetRaySpace, pose = sp && frame.getPose(sp, VR.ref), rp = src.targetRaySpace && frame.getPose(src.targetRaySpace, VR.ref); if (!pose) continue;
    const gp = src.gamepad, bt = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), m = pose.transform.matrix, r = (rp || pose).transform.matrix;
    H[src.handedness || 'right'] = { src, m, p: [m[12], m[13], m[14]], fw: [-r[8], -r[9], -r[10]], trig: bt(0), grip: bt(1), A: bt(4) }; }
  const R = H.right, L = H.left;
  /* choisir / reposer l'arme */
  if (!V.w) { VR.hideRay = null; for (const h of [R, L]) if (h && h.grip) { const k = stvRack().find((q) => v3len(v3sub(q.p, h.p)) < 0.2); if (k) { V.w = k.w.id; DB.stW = k.w.id; V.ammo = { right: k.w.mag, left: k.w.mag }; V.rl = {}; try { saveDB(); h.src.gamepad.hapticActuators[0].pulse(0.6, 60); } catch (e) {} fx('tick'); } } }
  else if (!(R && R.grip) || (V.w === 'duo' && L && !L.grip && V.duoL)) { V.w = null; V.duoL = 0; fx('tick'); } /* on lâche le grip : l'arme retourne sur le comptoir */
  V.empty = Math.max(0, (V.empty || 0) - dt);
  V.guns = [];
  if (V.w && R) { const W = STV_W.find((w) => w.id === V.w); VR.hideRay = V.w === 'duo' ? 'both' : 'right';
    const mk = (h, side) => { /* l'arme est solidaire de la main : poignée dans le poing (axe du manche), canon vers l'avant (-Y du grip WebXR), elle suit toutes les rotations */
      const m = h.m, X = [m[0], m[1], m[2]], Y = [m[4], m[5], m[6]], Z = [m[8], m[9], m[10]], ga = V.w === 'carabine' ? 0.25 : 0.3;
      let zg = v3add(v3k(Y, Math.cos(ga)), Z, Math.sin(ga)), yg = v3add(v3k(Z, -Math.cos(ga)), Y, Math.sin(ga)); /* inclinaison de la poignée (≈ 17°) */
      if (V.w === 'carabine' && L && L.grip) { const d = v3sub(L.p, R.p); if (v3len(d) > 0.15) { zg = v3k(d, -1 / v3len(d)); const up = v3sub(yg, v3k(zg, v3dot(yg, zg))); yg = v3k(up, 1 / (v3len(up) || 1)); } } /* carabine à deux mains : le canon passe par la main d'appui */
      const xg = v3x(yg, zg), M0 = new Float32Array([xg[0], xg[1], xg[2], 0, yg[0], yg[1], yg[2], 0, zg[0], zg[1], zg[2], 0, m[12], m[13], m[14], 1]);
      const M = M4.mul(M0, V.w === 'carabine' ? M4.tr(0, 0.03, -0.03) : M4.tr(0, 0.034, 0.005)), muz = M4.ap(M, [0, 0.04, V.w === 'carabine' ? -0.71 : -0.17]), fw = v3k(zg, -1); return { side, M, muz, fw }; }; /* la crosse / poignée dans la paume de la main robotique */
    V.guns.push(mk(R, 'right')); if (V.w === 'duo' && L && L.grip) { V.duoL = 1; V.guns.push(mk(L, 'left')); }
    for (const g of V.guns) { const h = H[g.side]; V.cd[g.side] = Math.max(0, (V.cd[g.side] || 0) - dt); V.kick[g.side] = Math.max(0, (V.kick[g.side] || 0) - dt * 6);
      g.aim = stvAim(st, g.muz, g.fw);
      /* recharger : arme pointée vers le ciel ou bouton A/X */
      V.ammo = V.ammo || {}; V.rl = V.rl || {}; if (V.ammo[g.side] === undefined) V.ammo[g.side] = W.mag;
      if (V.rl[g.side] > 0) { V.rl[g.side] -= dt; if (V.rl[g.side] <= 0) { V.ammo[g.side] = W.mag; fx('tick'); try { h.src.gamepad.hapticActuators[0].pulse(0.5, 40); } catch (e) {} } }
      else if (V.ammo[g.side] < W.mag && (g.fw[1] > 0.75 || h.A)) { V.rl[g.side] = V.w === 'carabine' ? 0.9 : 0.6; fx('tick'); try { h.src.gamepad.hapticActuators[0].pulse(0.3, 30); } catch (e) {} }
      if (h.trig && !V['t' + g.side] && V.rl[g.side] <= 0 && V.ammo[g.side] <= 0) { fx('tick'); V.empty = 1.2; try { h.src.gamepad.hapticActuators[0].pulse(0.1, 15); } catch (e) {} } /* clic à vide */
      if (h.trig && !V['t' + g.side] && V.cd[g.side] <= 0 && !(V.rl[g.side] > 0) && V.ammo[g.side] > 0 && st.phase === 'play' && st.t > 0) { V.ammo[g.side]--; V.cd[g.side] = W.cd; V.kick[g.side] = 1; const d = v3add(g.fw, [rnd(-W.sp, W.sp), rnd(-W.sp, W.sp), 0], 1), A = stvAim(st, g.muz, d);
        if (me) me.rl = 0; if (A.q) { const w = stvTgW(st, A.q); V.shots.push({ p: w, e: A.q.e, t: 0 }); G.shoot(st, me.seat, A.q.x, A.q.y); } else { if (me) { me.rl = 0; G.shoot(st, me.seat, -999, -999); } }
        V.fl = V.fl || []; V.fl.push({ p: g.muz, t: 0.06 }); V.imp = V.imp || []; V.imp.push({ p: A.p, t: 0.5 }); fx('pop'); try { h.src.gamepad.hapticActuators[0].pulse(V.w === 'carabine' ? 1 : 0.7, V.w === 'carabine' ? 70 : 40); if (V.w === 'carabine' && L) L.src.gamepad.hapticActuators[0].pulse(0.6, 60); } catch (e) {} }
      V['t' + g.side] = h.trig; } }
  for (const q of V.shots) q.t += dt; V.shots = V.shots.filter((q) => q.t < 0.8); for (const k of ['fl', 'imp']) if (V[k]) { for (const q of V[k]) q.t -= dt; V[k] = V[k].filter((q) => q.t > 0); }
  const Wc = V.w && STV_W.find((w) => w.id === V.w), am = V.ammo || {}; st.vmsg = !V.w ? '🔫 Prends une arme sur le comptoir et garde le grip serré : pistolet, carabine ou deux pistolets' : (Object.values(V.rl || {}).some((x) => x > 0) ? '🔄 Rechargement…' : V.empty > 0 ? '⚠️ Vide ! Lève l’arme vers le ciel ou appuie sur A pour recharger' : Wc.n + ' · 🔸 ' + (am.right ?? Wc.mag) + (V.w === 'duo' ? ' / ' + (am.left ?? Wc.mag) : '') + '/' + Wc.mag) + ' · ⏱ ' + Math.max(0, Math.ceil(st.t)) + ' s' + (V.w === 'carabine' ? ' · main gauche sur le garde-main' : '') + ' · lâcher le grip = reposer l’arme';
  return true;
}
function stvAim(st, o, d) { /* le canon vise : première cible touchée (disque de 13 cm) ou point sur le décor du fond */
  let best = null; for (const q of st.tg || []) { if (q.dead) continue; const w = stvTgW(st, q), c = [w[0], w[1] + 0.07, w[2]]; if (d[2] >= -0.05) continue; const tt = (c[2] - o[2]) / d[2]; if (tt <= 0) continue; const P = v3add(o, d, tt); if (Math.hypot(P[0] - c[0], P[1] - c[1]) < 0.13 && (!best || tt < best.t)) best = { t: tt, q, p: P }; }
  if (best) return best; const zb = -3.5; if (d[2] < -0.05) { const tt = (zb - o[2]) / d[2]; return { p: v3add(o, d, tt) }; } return { p: v3add(o, d, 3) };
}
function stvWorld(X) {
  const st = E.st; if (!st || st.t === undefined) return; const V = st.sv || {}, G = GMAP.standtir, { lit } = X, fy = VR.fy, n = G.rows(st), T = performance.now() / 1000;
  /* baraque : comptoir en bois, fond bleu étoilé, auvent rayé rouge et blanc, guirlande d'ampoules */
  lit(X.M.box, M4.mul(M4.tr(0, fy + STV.CY / 2, STV.CZ - 0.05), M4.sc(3.2, STV.CY, 0.4)), [0.55, 0.2, 0.15, 1], 0, [0.2, 20]); lit(X.M.box, M4.mul(M4.tr(0, fy + STV.CY + 0.015, STV.CZ - 0.05), M4.sc(3.3, 0.03, 0.5)), [0.55, 0.36, 0.18, 1], 1);
  lit(X.M.box, M4.mul(M4.tr(0, fy + 1.45, -3.56), M4.sc(5.2, 2.9, 0.1)), [0.12, 0.2, 0.45, 1], 0, [0.1, 8]);
  let sd = 5; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 40; i++) lit(X.M.sph, M4.mul(M4.tr((rr() - 0.5) * 5, fy + 0.3 + rr() * 2.6, -3.5), M4.sc(0.02, 0.02, 0.005)), [1, 0.95, 0.6, 1]);
  for (const sx of [-1, 1]) lit(X.M.box, M4.mul(M4.tr(sx * 2.6, fy + 1.45, -1.95), M4.sc(0.12, 2.9, 3.3)), [0.5, 0.15, 0.12, 1], 0, [0.2, 20]);
  for (let i = 0; i < 10; i++) { const x = -2.6 + i * 0.527; lit(X.M.box, M4.mul(M4.tr(x + 0.26, fy + 2.9, -0.35), M4.mul(M4.rx(0.5), M4.sc(0.527, 0.02, 0.9))), i % 2 ? [0.9, 0.15, 0.15, 1] : [0.97, 0.97, 0.97, 1]); }
  for (let i = 0; i < 18; i++) { const x = -2.5 + i * 0.295, on = Math.sin(T * 3 + i) > -0.3; lit(X.M.sph, M4.mul(M4.tr(x, fy + 2.62 + Math.sin(i * 0.8) * 0.03, -0.75), M4.sc(0.03, 0.04, 0.03)), on ? [1, 0.9, 0.5, 1] : [0.5, 0.45, 0.3, 1], 0, [1, 4]); }
  /* rails des rangées */
  for (let r = 0; r < n; r++) { const R = stvRowW(st, r); lit(X.M.box, M4.mul(M4.tr(0, R.y - 0.02, R.z), M4.sc(5.1, 0.05, 0.14)), r % 2 ? [0.18, 0.52, 0.87, 1] : [0.28, 0.69, 0.97, 1], 0, [0.6, 60]); lit(X.M.box, M4.mul(M4.tr(0, (fy + R.y) / 2 - 0.03, R.z - 0.05), M4.sc(5.1, R.y - fy, 0.04)), [0.3, 0.12, 0.08, 1]); }
  for (const q of st.tg || []) if (!q.dead) stvTarget(X, q.e, stvTgW(st, q), 0);
  for (const q of V.shots || []) stvTarget(X, q.e, q.p, Math.min(1, q.t * 4)); /* cible touchée : elle bascule en arrière */
  /* armes : sur le comptoir, ou en main */
  if (!V.w) for (const k of stvRack()) { const M = M4.mul(M4.tr(k.p[0], k.p[1], k.p[2]), M4.mul(M4.ry(0.3), M4.rz(Math.PI / 2))); if (k.w.id === 'carabine') stvDrawRifle(X, M4.mul(M4.tr(k.p[0], k.p[1], k.p[2] - 0.05), M4.mul(M4.ry(0.5), M4.rz(Math.PI / 2))), 0); else { stvDrawPistol(X, M, 0); if (k.w.id === 'duo') stvDrawPistol(X, M4.mul(M4.tr(0.08, 0, 0.06), M), 0); } }
  for (const g of V.guns || []) { (V.w === 'carabine' ? stvDrawRifle : stvDrawPistol)(X, g.M, (V.kick && V.kick[g.side]) || 0, V.ammo ? V.ammo[g.side] : undefined);
    if (g.aim) { VR.gl.disable(VR.gl.DEPTH_TEST); const P = v3add(g.aim.p, g.fw, -0.12), /* toujours visible : dessinée par-dessus tout */ c = V.w === 'carabine' ? [1, 0.2, 0.2, 1] : [0.2, 1, 0.4, 1], s = 0.05 + v3len(v3sub(P, g.muz)) * 0.004; /* croix de visée */
      for (const [w, h] of [[s, 0.004], [0.004, s]]) lit(X.M.box, M4.mul(M4.tr(P[0], P[1], P[2] + 0.02), M4.sc(w, h, 0.002)), c); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; lit(X.M.box, M4.mul(M4.tr(P[0] + Math.cos(a) * s * 0.42, P[1] + Math.sin(a) * s * 0.42, P[2] + 0.02), M4.mul(M4.rz(a), M4.sc(0.003, s * 0.22, 0.002))), c); } VR.gl.enable(VR.gl.DEPTH_TEST); } }
  for (const f of V.fl || []) lit(X.M.sph, M4.mul(M4.tr(f.p[0], f.p[1], f.p[2]), M4.sc(0.03, 0.03, 0.05)), [1, 0.85, 0.4, 1], 0, [1, 4]);
  for (const f of V.imp || []) lit(X.M.sph, M4.mul(M4.tr(f.p[0], f.p[1], f.p[2] + 0.01), M4.sc(0.015, 0.015, 0.004)), [0.05, 0.05, 0.05, Math.min(1, f.t * 3)]);
  /* robots : à côté, au comptoir */
  st.players.filter((p) => p.bot).forEach((p, i) => vrOpponent(X, p.seat, (i % 2 ? -1 : 1) * (1.1 + Math.floor(i / 2) * 0.7), fy, 0.15, 0, { arms: 'forward' }));
}
(function () {
  const G = GMAP.standtir; if (!G) return; const bu = G.update;
  G.update = function (st, dt, pr, held, taps, sticks, flicks, touch, raw) { if (stvSim(st)) { raw = []; if (!(st.sv && st.sv.w)) return; } return bu.call(this, st, dt, pr, held, taps, sticks, flicks, touch, raw); }; /* le chrono démarre quand on a pris une arme */
  G.vr3d = { noSurface: true, noCabinet: true, width: 1.2, top: 0, pieces: () => [], area: () => [0, 0, 1000, 1000], onFrame: stvFrame, world: stvWorld,
    shadowBox: () => [0, VR.fy, -3, 4], scoreM: () => M4.mul(M4.tr(0, VR.fy + 3.15, -1.2), M4.sc(1.4, 0.35, 1)),
    help: (st) => (st && stvSim(st) ? ['🔫 Prends une arme sur le comptoir (grip) : pistolet, carabine (2 mains) ou deux pistolets', '🎯 Vise avec la croix de visée, gâchette = tir', '🔄 Recharger : lève l’arme vers le ciel ou A · lâcher le grip = reposer l’arme'] : null) };
})();
