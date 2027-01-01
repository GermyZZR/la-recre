'use strict';
/* prise de la main robotique selon le jeu et l'objet tenu */
(function () {
  const FIST = { c: [0.92, 0.96, 1, 1], thumb: 0.85 }, BALL = { c: [0.3, 0.32, 0.35, 0.4], thumb: 0.3 }, PINCH = { c: [0.55, 0.85, 0.95, 0.95], thumb: 0.6 }, SMALL = { c: [0.55, 0.6, 0.65, 0.7], thumb: 0.55 }, HOOK = { c: [0.6, 0.62, 0.58, 0.9], thumb: 0.75 };
  const set = (id, f) => { const g = GMAP[id]; if (g && g.vr3d) g.vr3d.handPose = f; };
  set('pingpong', (st, side, H) => { const V = st && st.v3; if (!V) return null; if (side === V.hand) return FIST; return H.g > 0.5 ? SMALL : null; });
  set('tennis', (st, side, H) => { const V = st && st.t3; if (!V) return null; if (side === V.hand) return FIST; return H.g > 0.5 ? SMALL : null; });
  set('basket', (st, side) => (st && st.bv && st.bv.hold === side ? BALL : null));
  set('flechettes', (st, side, H) => (side === 'right' && st && st.ph !== 'mode' ? (H.g > 0.5 || H.tr > 0.5 ? PINCH : { c: [0.35, 0.7, 0.85, 0.9], thumb: 0.45 }) : null));
  for (const id of ['arc', 'archers']) set(id, (st, side, H) => { const sh = DB.arHand || 'right'; if (side !== sh) return H.g > 0.5 ? FIST : null; return H.tr > 0.5 ? HOOK : null; });
  set('standtir', (st, side, H) => { const V = st && st.sv; if (!V || !V.w) return null; if (side === 'right' || (V.w === 'duo' && H.g > 0.5)) return { c: [0.3 + 0.45 * H.tr, 1, 1, 1], thumb: 0.85 }; if (V.w === 'carabine' && H.g > 0.5) return { c: [0.7, 0.75, 0.8, 0.85], thumb: 0.6 }; return null; });
  set('cornhole', (st, side, H) => (side === (DB.cbHand || 'right') && H.g > 0.5 ? SMALL : null));
  set('golf', (st, side) => (side === (DB.gfHand || 'right') ? FIST : null));
  set('chamboule', (st, side, H) => (side === 'left' ? FIST : H.g > 0.5 || H.tr > 0.5 ? PINCH : null));
})();
