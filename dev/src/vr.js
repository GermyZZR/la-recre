/* ---------- Manettes (Bluetooth / USB) et réalité virtuelle (Meta Quest, WebXR) ----------
   Les manettes deviennent des entrées du moteur : joystick analogique pour les jeux « stick »,
   touches du clavier émulées pour les autres, événement « pad » pour les jeux qui le lisent (g.padIn).
   En VR, le jeu s'affiche sur un grand écran ou une table posée devant soi ; les rayons des
   manettes servent de doigt pour toucher l'écran. */
const GP = { prev: [{}, {}, {}, {}], kd: {}, ss: 0 };
const GP_KEYS = [
  { u: 'KeyW', l: 'KeyA', d: 'KeyS', r: 'KeyD', btn: 'Space', btn2: 'KeyE', act: 'KeyF', act2: 'KeyR' },
  { u: 'ArrowUp', l: 'ArrowLeft', d: 'ArrowDown', r: 'ArrowRight', btn: 'Enter', btn2: 'NumpadEnter', act: 'ShiftRight', act2: 'ControlRight' },
  { u: 'KeyI', l: 'KeyJ', d: 'KeyK', r: 'KeyL', btn: 'KeyH', btn2: 'KeyH', act: 'KeyU', act2: 'KeyU' },
  { u: 'Numpad8', l: 'Numpad4', d: 'Numpad5', r: 'Numpad6', btn: 'Numpad0', btn2: 'Numpad0', act: 'NumpadDecimal', act2: 'NumpadDecimal' },
];
function gpSeat(i) { const h = KB.humans(); if (!h.length) return -1; if (E.mode !== 'local' || h.length === 1) return i === 0 ? h[0] : -1; return h[i] === undefined ? -1 : h[i]; }
function gpKey(code, on) { on = on ? 1 : 0; if ((GP.kd[code] || 0) === on) return; GP.kd[code] = on; try { if (on) KB.down(code); else KB.up(code); } catch (e) {} }
function gpRelease() { for (const c in GP.kd) gpKey(c, 0); GP.prev = [{}, {}, {}, {}]; }
/* S : { lx, ly, a, b, x, y } — a = action principale, b = action secondaire */
function gpApply(i, S) {
  const g = E.g; if (!E.running || !g || !E.st) return;
  if (E.paused) { gpRelease(); return; }
  const P = GP.prev[i], s = gpSeat(i); if (s < 0) return;
  const dz = (v) => (Math.abs(v || 0) < 0.18 ? 0 : clamp(v, -1, 1)), lx = dz(S.lx), ly = dz(S.ly);
  if (lx || ly || S.a || S.b) GP.used = true;
  if (g.padIn) { /* le jeu lit la manette directement (analogique) */
    const sig = Math.round(lx * 20) + ',' + Math.round(ly * 20) + ',' + (S.a ? 1 : 0) + (S.b ? 1 : 0);
    if (sig !== P.sig) { P.sig = sig; rawEv('pad', 'p' + i + (S.a ? 1 : 0) + (S.b ? 1 : 0), Math.round(lx * 100), Math.round(ly * 100), 1); }
    return;
  }
  if (g.input === 'stick') {
    const m = Math.min(1, Math.hypot(lx, ly));
    if (m || P.st) { P.st = m > 0; E.stick[s] = { x: lx, y: ly, m }; if (E.mode === 'guest') { const now = performance.now(); if (!m || now - GP.ss > 35) { GP.ss = now; netSend({ t: 'in', k: 's', x: lx, y: ly }); } } }
  } else { const K = GP_KEYS[i]; gpKey(K.l, lx < -0.5); gpKey(K.r, lx > 0.5); gpKey(K.u, ly < -0.5); gpKey(K.d, ly > 0.5); }
  const K = GP_KEYS[i]; gpKey(K.btn, S.a); gpKey(K.act, S.b); gpKey(K.btn2, S.x); gpKey(K.act2, S.y);
}
/* manettes classiques (Xbox, PlayStation, Switch…) : appelé à chaque image hors VR */
function gpFrame() {
  if (E.xr || !navigator.getGamepads) return; let pads; try { pads = navigator.getGamepads(); } catch (e) { return; }
  let i = 0;
  for (const p of pads || []) {
    if (!p || !p.connected || i > 3) continue; const b = (k) => !!(p.buttons[k] && (p.buttons[k].pressed || p.buttons[k].value > 0.5));
    const dx = (b(15) ? 1 : 0) - (b(14) ? 1 : 0), dy = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    gpApply(i, { lx: dx || p.axes[0] || 0, ly: dy || p.axes[1] || 0, a: b(0) || b(7), b: b(2) || b(5), x: b(1), y: b(3) || b(6) });
    if (b(9) && !GP.st9) { GP.st9 = 1; if (E.running) UI.pause(); } else if (!b(9)) GP.st9 = 0; i++;
  }
}

/* ---------- VR (WebXR) ---------- */
const VR = { ok: false, s: null };
function vrHeadsetUA() { const u = navigator.userAgent || ''; if (/OculusBrowser|Quest|Pico|Wolvic|Vive|VR\b|XR\b/i.test(u)) return true; return !/Mobi|Android|iPhone|iPad|iPod/i.test(u); } /* casque (ou PC VR) : pas un téléphone ni une tablette */
function vrCheck() { try { if (!navigator.xr || !navigator.xr.isSessionSupported || !vrHeadsetUA()) { VR.ok = false; return; } /* téléphone / tablette : jamais de bouton VR (le « AR » du téléphone n'est pas un casque) */
  navigator.xr.isSessionSupported('immersive-vr').then((ok) => { VR.ok = !!ok; if (ok && DB.vrMode === undefined) DB.vrMode = 1; try { saveDB(); if (!E.g && typeof renderHub === 'function') renderHub(); } catch (e) {} }).catch(() => {});
  navigator.xr.isSessionSupported('immersive-ar').then((ok) => { VR.ar = !!ok; }).catch(() => {}); } catch (e) {} }
function vrBtn() { const pb = pauseBtn(); return [pb[0] + 66, pb[1]]; }
function vrDrawBtn(c) {
  if (!VR.ok || E.xr) return; const [x, y] = vrBtn();
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10; c.fillStyle = 'rgba(80,40,160,.92)'; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill(); c.shadowBlur = 0; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  c.font = `900 15px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VR', x, y + 1); c.restore();
}
function vrHit(x, y) { if (!VR.ok || E.xr) return false; const [bx, by] = vrBtn(); if (dist(x, y, bx, by) < 30) { vrStart(); return true; } return false; }

/* petites matrices 4×4 (colonnes) */
const M4 = {
  id() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  tr(x, y, z) { const m = M4.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
  look(e, c, up) { const f = V3.nrm(V3.sub(c, e)), sv = V3.nrm(V3.cross(f, up)), u = V3.cross(sv, f), m = M4.id(); m[0] = sv[0]; m[4] = sv[1]; m[8] = sv[2]; m[1] = u[0]; m[5] = u[1]; m[9] = u[2]; m[2] = -f[0]; m[6] = -f[1]; m[10] = -f[2]; m[12] = -V3.dot(sv, e); m[13] = -V3.dot(u, e); m[14] = V3.dot(f, e); return m; },
  ortho(h, n, f) { const m = M4.id(); m[0] = 1 / h; m[5] = 1 / h; m[10] = -2 / (f - n); m[14] = -(f + n) / (f - n); return m; },
  rx(a) { const m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
  ry(a) { const m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
  rz(a) { const m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
  sc(x, y, z) { const m = M4.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
  ap(m, v) { return [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]]; },
};
const V3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
/* ombres portées en temps réel : carte d'ombre de la lumière principale (profondeur codée en RGBA, filtrage 3×3) */
const VR_SMF = 'uniform sampler2D uSM;uniform mat4 uLM;uniform float uSO;uniform float uSB;float upk(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}float shd(vec3 w){if(uSO<.5)return 1.;vec4 q=uLM*vec4(w,1.);vec3 p=q.xyz*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.)return 1.;float s=0.;float o=1./2048.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){s+=step(p.z-uSB,upk(texture2D(uSM,p.xy+vec2(float(i),float(j))*o*1.25)));}return s/9.;}';

function vrProg(gl, vs, fs) {
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u, pos: gl.getAttribLocation(p, 'aP'), uv: gl.getAttribLocation(p, 'aT') };
}
function vrBuf(gl, arr) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length }; }
function vrInitGL(gl) {
  const R = (VR.R = {});
  R.tex = vrProg(gl, 'attribute vec3 aP;attribute vec2 aT;uniform mat4 uM;uniform mat4 uW;varying vec2 vT;varying vec3 vP;void main(){vT=aT;vP=(uW*vec4(aP,1.)).xyz;gl_Position=uM*vec4(aP,1.);}',
    'precision highp float;varying vec2 vT;varying vec3 vP;uniform sampler2D uS;uniform float uA;uniform float uSh;uniform vec2 uUV;'+VR_SMF+'void main(){vec4 c=texture2D(uS,uUV.x>0.?vT*uUV:vT);if(uSh>.5)c.rgb*=.5+.5*shd(vP+vec3(0.,.004,0.));gl_FragColor=vec4(c.rgb,c.a*uA);}');
  R.col = vrProg(gl, 'attribute vec3 aP;uniform mat4 uM;varying float vY;void main(){vY=aP.y;gl_Position=uM*vec4(aP,1.);}',
    'precision mediump float;uniform vec4 uC;varying float vY;void main(){gl_FragColor=vec4(uC.rgb*(0.75+0.25*vY),uC.a);}');
  R.floor = vrProg(gl, 'attribute vec3 aP;uniform mat4 uM;uniform float uFy;varying vec2 vW;varying vec3 vP;void main(){vW=aP.xz;vP=vec3(aP.x,uFy,aP.z);gl_Position=uM*vec4(aP,1.);}',
    'precision highp float;varying vec2 vW;varying vec3 vP;uniform vec3 uC;'+VR_SMF+'float h(float n){return fract(sin(n)*43758.5);}void main(){vec2 p=vW*vec2(1.,6.);float row=floor(p.y);float x=p.x+h(row)*3.;float pl=floor(x/1.6);float n=h(row*7.+pl*3.);float gr=.5+.5*sin(vW.x*40.+n*20.+sin(vW.y*9.)*2.);vec3 c=uC*(.75+.25*n)*(.9+.1*gr);float e=smoothstep(.0,.04,fract(p.y))*smoothstep(.0,.02,fract(x/1.6));c*=.55+.45*e;float f=clamp(1.-length(vW)/9.,0.,1.);float spot=exp(-dot(vW-vec2(0.,-1.2),vW-vec2(0.,-1.2))*.35);gl_FragColor=vec4(c*(.35+.45*f+.5*spot)*(.45+.55*shd(vP+vec3(0.,.01,0.))),1.);}');
  R.wall = vrProg(gl, 'attribute vec3 aP;uniform mat4 uM;uniform mat4 uW;varying vec3 vP;void main(){vP=(uW*vec4(aP,1.)).xyz;gl_Position=uM*vec4(aP,1.);}',
    'precision highp float;varying vec3 vP;uniform vec3 uC;uniform float uFy;uniform float uN;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
    'void main(){float y=vP.y-uFy;float u=vP.x+vP.z;vec3 c;if(y<1.05){float pl=fract(u/.19);float g=smoothstep(0.,.03,pl)*smoothstep(1.,.97,pl);float n=n2(vec2(u*3.,y*40.))*.5+n2(vec2(u*40.,y*2.))*.3;c=vec3(.36,.22,.13)*(.75+.4*n)*(.55+.45*g);if(y>.97)c=vec3(.5,.33,.2)*(.9+.2*n);if(y<.13)c=vec3(.16,.1,.06);}'+
    'else{float n=n2(vec2(u*7.,y*7.))*.6+n2(vec2(u*60.,y*60.))*.4;c=uC*(.88+.16*n);float wash=0.;for(int i=-3;i<=3;i++){float dx=u-float(i)*2.2;wash+=exp(-dx*dx*1.6)*smoothstep(1.2,3.2,y);}c*=.7+.55*wash*(1.-uN*.5);}'+
    'float dist=length(vP.xz-vec2(0.,-1.));c*=.78+.3*exp(-dist*.18);gl_FragColor=vec4(c,1.);}');
  R.grass = vrProg(gl, 'attribute vec3 aP;uniform mat4 uM;uniform mat4 uW;varying vec3 vP;void main(){vP=(uW*vec4(aP,1.)).xyz;gl_Position=uM*vec4(aP,1.);}',
    'precision highp float;varying vec3 vP;uniform vec3 uC;'+VR_SMF+'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
    'void main(){vec2 p=vP.xz;float st=step(.5,fract(p.y/3.));float n=n2(p*2.3)*.5+n2(p*9.)*.3+n2(p*40.)*.2;vec3 c=uC*(.82+.18*st)*(.8+.35*n);float d=length(p-vec2(0.,-12.));c*=1.-.25*smoothstep(25.,70.,d);gl_FragColor=vec4(c*(.5+.5*shd(vP+vec3(0.,.02,0.))),1.);}');
  R.sky = vrProg(gl, 'attribute vec3 aP;uniform mat4 uM;varying vec3 vD;void main(){vD=aP;gl_Position=uM*vec4(aP,1.);}',
    'precision mediump float;varying vec3 vD;uniform vec3 uT;uniform vec3 uB;uniform float uDay;void main(){vec3 d=normalize(vD);float h=clamp(d.y*.5+.5,0.,1.);vec3 c=mix(uB,uT,h);float s=fract(sin(dot(floor(d*180.),vec3(12.9,78.2,37.7)))*43758.5);if(s>.996&&d.y>0.)c+=vec3(.8)*(1.-uDay);if(uDay>.5&&d.y>0.){vec2 q=d.xz/(d.y+.25)*2.;float cl=0.;float a=1.;for(int i=0;i<4;i++){cl+=a*fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5)*(1.-length(fract(q)-.5));q*=2.03;a*=.5;}cl=smoothstep(.55,1.05,cl);c=mix(c,vec3(1.),cl*.75*smoothstep(0.,.25,d.y));c=mix(c,vec3(.95,.95,1.),pow(1.-d.y,6.)*.5);}gl_FragColor=vec4(c,1.);}');
  R.quad = vrBuf(gl, [-0.5, -0.5, 0, 0, 1, 0.5, -0.5, 0, 1, 1, 0.5, 0.5, 0, 1, 0, -0.5, -0.5, 0, 0, 1, 0.5, 0.5, 0, 1, 0, -0.5, 0.5, 0, 0, 0]);
  const cube = []; const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  for (const [n, u, v] of F) { const p = (a, b) => [n[0] + u[0] * a + v[0] * b, n[1] + u[1] * a + v[1] * b, n[2] + u[2] * a + v[2] * b].map((q) => q * 0.5); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) cube.push(...p(a, b)); }
  R.cube = vrBuf(gl, cube);
  R.floorB = vrBuf(gl, [-4.5, 0, -4.5, 4.5, 0, -4.5, 4.5, 0, 4.5, -4.5, 0, -4.5, 4.5, 0, 4.5, -4.5, 0, 4.5]);
  R.line = gl.createBuffer(); R.M = vrMesh(gl);
  R.lit = vrProg(gl, 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uW;varying vec3 vN;varying vec3 vP;varying vec3 vO;varying vec3 vNo;void main(){vN=(uW*vec4(aN,0.)).xyz;vP=(uW*vec4(aP,1.)).xyz;vO=aP;vNo=aN;gl_Position=uM*vec4(aP,1.);}',
    'precision highp float;varying vec3 vN;varying vec3 vP;varying vec3 vO;varying vec3 vNo;uniform vec4 uC;uniform float uG;uniform sampler2D uWT;uniform sampler2D uAT;uniform vec3 uTS;uniform vec2 uMat;'+VR_SMF+
    'void main(){vec3 n=normalize(vN);vec3 col=uC.rgb;float gl2=24.;float sp=.35;if(uMat.x>0.){sp=uMat.x;gl2=uMat.y;}'+
    'if(uG>1.5){vec3 a=abs(vNo);vec2 uv;if(a.y>a.x&&a.y>a.z){uv=vO.xz*uTS.xz;uv.y*=-sign(vNo.y);}else if(a.z>a.x){uv=vO.xy*uTS.xy;uv.x*=sign(vNo.z);}else{uv=vO.zy*uTS.zy;uv.x*=-sign(vNo.x);}uv.y=-uv.y;vec4 tx=texture2D(uAT,uv+.5);col=uC.rgb*tx.rgb;sp=sp*(.4+.6*tx.a);}else '+ /* texture collée à l\'objet (suit ses mouvements) */
    'if(uG>.5){vec3 a=abs(n);vec2 uv;vec3 T;vec3 B;if(a.y>a.x&&a.y>a.z){uv=vP.xz;T=vec3(1,0,0);B=vec3(0,0,1);}else if(a.z>a.x){uv=vP.xy;T=vec3(1,0,0);B=vec3(0,1,0);}else{uv=vP.zy;T=vec3(0,0,1);B=vec3(0,1,0);}'+
    'uv=uv*vec2(.5,.9);float e=1./512.;float h=texture2D(uWT,uv).r;float hx=texture2D(uWT,uv+vec2(e,0.)).r;float hy=texture2D(uWT,uv+vec2(0.,e)).r;float t=texture2D(uWT,uv).g;'+
    'n=normalize(n-(T*(hx-h)+B*(hy-h))*3.5);col=uC.rgb*mix(.72,1.08,h)*(.95+t*.1);gl2=48.;sp=.22+.2*h;}'+
    'float l=max(dot(n,normalize(vec3(.3,1.,.45))),0.);float f=max(dot(n,normalize(vec3(-.35,.3,1.))),0.);float b=max(dot(n,normalize(vec3(.6,.2,-.8))),0.);float hemi=.5+.5*n.y;float r=pow(max(dot(n,normalize(vec3(-.2,.9,.6))),0.),gl2)+.5*pow(max(dot(n,normalize(vec3(-.3,.4,1.))),0.),gl2);'+
    'float sh=shd(vP+n*.006);vec3 o=col*(.24+.17*hemi+.66*l*sh+.32*f+.13*b)+vec3(r*sp*(.25+.75*sh));o=o*1.06/(1.+o*.06);gl_FragColor=vec4(o,uC.a);}' /* lumière principale (ombrée) + appoint de face + contre-jour léger */);
  R.dep = vrProg(gl, 'attribute vec3 aP;uniform mat4 uM;void main(){gl_Position=uM*vec4(aP,1.);}', 'precision highp float;vec4 pk(float d){vec4 e=fract(d*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}void main(){gl_FragColor=pk(gl_FragCoord.z);}');
  R.smTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.smTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2048, 2048, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  R.smFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.smFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.smTex, 0); const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 2048, 2048); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  R.lit.nrm = gl.getAttribLocation(R.lit.p, 'aN');
  R.woodT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.woodT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, woodCanvas()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  R.tb = gl.createTexture(); R.tf = gl.createTexture(); for (const tx of [R.tb, R.tf]) { gl.bindTexture(gl.TEXTURE_2D, tx); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  R.surf = gl.createBuffer();
  { const nc = document.createElement('canvas'); nc.width = 512; nc.height = 64; const n = nc.getContext('2d'); n.strokeStyle = 'rgba(235,240,255,.75)'; n.lineWidth = 1.2; for (let x = 0; x <= 512; x += 6) { n.beginPath(); n.moveTo(x, 0); n.lineTo(x, 64); n.stroke(); } for (let y = 0; y <= 64; y += 6) { n.beginPath(); n.moveTo(0, y); n.lineTo(512, y); n.stroke(); } n.fillStyle = '#fafcff'; n.fillRect(0, 0, 512, 7);
    R.netT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.netT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nc); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  R.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  /* panneau d'aide */
  const hc = document.createElement('canvas'); hc.width = 1024; hc.height = 200; const h = hc.getContext('2d');
  h.fillStyle = 'rgba(14,16,36,.88)'; h.beginPath(); h.roundRect ? h.roundRect(0, 0, 1024, 200, 40) : h.rect(0, 0, 1024, 200); h.fill(); h.fillStyle = '#fff'; h.textAlign = 'center'; h.textBaseline = 'middle';
  h.font = `800 32px ${FONT}`; h.fillText(E.g && E.g.vr3d ? '✊ Serre le bouton latéral pour attraper, puis bouge la main' : '🕹️ Stick gauche : bouger   🔫 Gâchette / A : action   B : action 2', 512, 58);
  h.font = `700 28px ${FONT}`; h.fillStyle = '#c8d0ff'; h.fillText('Vise l’écran + gâchette = toucher   ·   Y : changer de vue (long : vraie pièce)   ·   ⏸ dans le jeu : quitter la VR', 512, 136);
  R.help = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.help); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hc); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  /* décor : cubes colorés qui flottent */
  VR.deco = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + Math.random() * 0.2, d = 5 + Math.random() * 7; VR.deco.push({ x: Math.cos(a) * d, y: 0.6 + Math.random() * 4.5, z: Math.sin(a) * d, s: 0.25 + Math.random() * 0.6, c: SEATS[i % 4].c, ph: Math.random() * 6 }); }
}
function vrLayers() { const cv = E.cv; let X = E.xl; if (!X || X.w !== cv.width || X.h !== cv.height) { const mk = () => { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; return k; }; const b = mk(), m = mk(); X = E.xl = { w: cv.width, h: cv.height, bc: b, mc: m, b: b.getContext('2d'), m: m.getContext('2d') }; } return X; }
/* les fonds dessinés par les jeux (bgGrad…) vont sur le calque du fond */
function vrWrapBg() { if (VR.wrapped) return; VR.wrapped = 1; for (const n of ['bgGrad', 'spSkyBg', 'iceScratches']) { const f = window[n]; if (typeof f !== 'function') continue; window[n] = function (c, ...a) { if (E.xr && E.xl && c === E.ctx && !E.vr3d) { const b = E.xl.b; b.save(); b.setTransform(c.getTransform()); try { return f.call(this, b, ...a); } finally { b.restore(); } } return f.call(this, c, ...a); }; } }
function vrMesh(gl) { /* maillages éclairés (position + normale) */
  const box = [], F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  for (const [n, u, v] of F) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) box.push(...[0, 1, 2].map((i) => (n[i] + u[i] * a + v[i] * b) * 0.5), ...n);
  const cyl = [], N = 48; for (let i = 0; i < N; i++) { const a0 = (i / N) * TAU, a1 = ((i + 1) / N) * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    cyl.push(c0, 0, s0, c0, 0, s0, c1, 0, s1, c1, 0, s1, c1, 1, s1, c1, 0, s1, c0, 0, s0, c0, 0, s0, c1, 1, s1, c1, 0, s1, c0, 1, s0, c0, 0, s0); cyl.push(0, 1, 0, 0, 1, 0, c1, 1, s1, 0, 1, 0, c0, 1, s0, 0, 1, 0); }
  const sph = [], la = 24, lo = 40, P = (i, j) => { const t = (i / la) * Math.PI, f = (j / lo) * TAU; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; };
  for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); for (const q of [a, b, c, a, c, d]) sph.push(...q, ...q); }
  return { box: vrBuf(gl, box), cyl: vrBuf(gl, cyl), sph: vrBuf(gl, sph) };
}
/* bois procédural : cernes, fibres, pores (hauteur 0..1 dans le canal rouge ; le vert garde une variation de teinte) */
function woodCanvas() {
  if (woodCanvas.c) return woodCanvas.c; const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), d = im.data;
  let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const grid = (gw, gh) => { const g = new Float32Array(gw * gh); for (let i = 0; i < g.length; i++) g[i] = rnd(); return (x, y) => { x = ((x % gw) + gw) % gw; y = ((y % gh) + gh) % gh; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), x1 = (x0 + 1) % gw, y1 = (y0 + 1) % gh;
    const a = g[y0 * gw + x0], b = g[y0 * gw + x1], cc = g[y1 * gw + x0], dd = g[y1 * gw + x1]; return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + dd) * sx * sy; }; };
  const warp = grid(8, 8), warp2 = grid(32, 16), fib = grid(256, 512), tone = grid(4, 16), pore = grid(512, 256);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, w = warp(u * 8, v * 8) * 0.55 + warp2(u * 32, v * 16) * 0.18; /* les fibres ondulent doucement */
    const ring = v * 6 + w * 0.8, rf = ring - Math.floor(ring), late = Math.pow(Math.max(0, Math.sin(rf * Math.PI)), 10); /* veines fines et espacées (hêtre) */
    const f = fib(u * 128, v * 512 + w * 30), p = pore(u * 256, v * 256 + w * 40) > 0.94 ? 0.25 : 0; /* petites mailles du hêtre */
    let h = 0.66 - late * 0.3 + (f - 0.5) * 0.1 - p * 0.35 + (tone(u * 4, v * 16) - 0.5) * 0.16; h = Math.max(0, Math.min(1, h));
    const i = (y * W + x) * 4; d[i] = h * 255; d[i + 1] = tone(u * 4 + 2, v * 16) * 255; d[i + 2] = 0; d[i + 3] = 255; }
  c.putImageData(im, 0, 0); woodCanvas.c = cv; return cv;
}
/* même bois en couleur, pour le dessin 2D (téléphone) */
function woodColorCanvas(light, dark) {
  const key = light + dark; woodColorCanvas.m = woodColorCanvas.m || {}; if (woodColorCanvas.m[key]) return woodColorCanvas.m[key];
  const src = woodCanvas(), W = src.width, H = src.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), s2 = src.getContext('2d').getImageData(0, 0, W, H).data, im = c.createImageData(W, H), d = im.data;
  const A = [1, 3, 5].map((i) => parseInt(light.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(dark.slice(i, i + 2), 16));
  for (let i = 0; i < W * H; i++) { const h = s2[i * 4] / 255, t = s2[i * 4 + 1] / 255; for (let k = 0; k < 3; k++) d[i * 4 + k] = (B[k] + (A[k] - B[k]) * h) * (0.94 + t * 0.12); d[i * 4 + 3] = 255; }
  c.putImageData(im, 0, 0); woodColorCanvas.m[key] = cv; return cv;
}
function vrPrism(gl, pts, th) { /* profil convexe (x, y) extrudé sur l'épaisseur th (axe z), avec normales */
  const v = [], n = pts.length, z0 = -th / 2, z1 = th / 2;
  for (let i = 1; i < n - 1; i++) { for (const [p, q] of [[pts[0], 0], [pts[i], 0], [pts[i + 1], 0]]) v.push(p[0], p[1], z1, 0, 0, 1); for (const p of [pts[0], pts[i + 1], pts[i]]) v.push(p[0], p[1], z0, 0, 0, -1); }
  const en = pts.map((a, i) => { const b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dy / L, -dx / L]; }), smooth = n >= 16; /* contour rond : normales lissées (plus de facettes) */
  const vn = en.map((e, i) => { const p = en[(i - 1 + n) % n], x = e[0] + p[0], y = e[1] + p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; });
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], na = smooth ? vn[i] : en[i], nb = smooth ? vn[(i + 1) % n] : en[i];
    for (const [p, z, q] of [[a, z0, na], [b, z0, nb], [b, z1, nb], [a, z0, na], [b, z1, nb], [a, z1, na]]) v.push(p[0], p[1], z, q[0], q[1], 0); }
  return vrBuf(gl, v);
}
/* textes nets dans le casque : copie dans une texture aux dimensions puissance de 2, mipmaps et filtrage anisotrope (plus de flou ni de scintillement de loin) */
function vrAniso(gl) { if (VR.anisoX === undefined) VR.anisoX = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') || null; if (VR.anisoX) gl.texParameterf(gl.TEXTURE_2D, VR.anisoX.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(VR.anisoX.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
function vrMip(gl) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); vrAniso(gl); }
function vrUpSharp(gl, tex, src, key) { if (!src || !src.width) return; gl.bindTexture(gl.TEXTURE_2D, tex); if (perfMode && perfMode() === 'eco') { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return; }
  const H = src.height > 1100 ? 2048 : 1024, k = 'pot' + key, cv = VR[k] || (VR[k] = document.createElement('canvas')); if (cv.width !== 1024 || cv.height !== H) { cv.width = 1024; cv.height = H; } const c = cv.getContext('2d'); c.clearRect(0, 0, 1024, H); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, 1024, H);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); vrMip(gl); }
function vrHex(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); }

async function vrStart() {
  if (VR.s || !navigator.xr) return;
  /* session « AR » quand le casque sait filmer la pièce (Quest 3) : on peut alors basculer entre la salle de jeux et la vraie pièce (passthrough) */
  let s = null; VR.isAR = false; if (VR.ar) { try { s = await navigator.xr.requestSession('immersive-ar', { optionalFeatures: ['local-floor'] }); VR.isAR = true; } catch (e) { s = null; } }
  if (!s) { try { s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); } catch (e) { return; } }
  VR.pt = VR.isAR && !!DB.vrPt;
  VR.s = s;
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { xrCompatible: true, antialias: true, alpha: true, stencil: true }); VR.gl = gl;
  try { if (gl.makeXRCompatible) await gl.makeXRCompatible(); } catch (e) {}
  { const pm = typeof perfMode === 'function' ? perfMode() : 'auto', nat = (XRWebGLLayer.getNativeFramebufferScaleFactor && XRWebGLLayer.getNativeFramebufferScaleFactor(s)) || 1, sc = pm === 'eco' ? 1 : Math.min(nat, pm === 'high' ? 1.5 : 1.25); /* un peu de suréchantillonnage : contours et textes plus lisses */
    s.updateRenderState({ baseLayer: new XRWebGLLayer(s, gl, { stencil: true, antialias: true, framebufferScaleFactor: sc }) }); }
  try { VR.ref = await s.requestReferenceSpace('local-floor'); VR.fy = 0; } catch (e) { VR.ref = await s.requestReferenceSpace('local'); VR.fy = -1.5; }
  VR.baseRef = VR.ref; VR.rig = [0, 0]; VR.vig = 0;
  vrInitGL(gl);
  const land = E.g && E.g.orient === 'landscape';
  E.xr = land ? { w: 1600, h: 900 } : { w: 1000, h: 1500 };
  vrPrep();
  VR.t0 = 0; VR.mode = E.g && E.g.vr3d ? '3d' : land ? 'screen' : 'table'; VR.ptr = {}; VR.btnY = 0; vrWrapBg();
  resize();
  s.addEventListener('end', vrEnd);
  s.requestAnimationFrame(vrFrame);
}
function vrPrep() { /* réglages propres à la VR sur l'état de jeu (table plus longue au hockey…) */
  if (E.g && E.g.vr3d && E.g.vr3d.vrH && E.st && E.st.duo && E.mode !== 'guest') { E.st.H = E.g.vr3d.vrH; if (E.g.home) E.g.home(E.st); if (E.g.serve && E.st.px !== undefined) { E.st._pi = 0; E.g.serve(E.st, -1); for (const k of E.st.xp || []) { E.st._pi = 1; ahSwap(E.st, k); E.g.serve(E.st, -1); ahSwap(E.st, k); } E.st._pi = 0; } } /* table plus longue en VR : maillets remis contre le bord, palets au centre */
}
function vrEnd() {
  for (const id in VR.ptr || {}) if (VR.ptr[id]) { try { pUp(id); } catch (e) {} }
  gpRelease(); VR.s = null; E.xr = null; VR.ptr = {}; try { resize(); } catch (e) {} E.lastT = performance.now();
}
/* position de l'écran virtuel : centre, axes, taille */
function vrPanel(dz) {
  const w = E.xr.w, h = E.xr.h, fy = VR.fy; dz = dz || 0;
  if (VR.mode === 'table') { const W = 0.78, H = W * h / w, tilt = -1.15, n = [0, Math.sin(-tilt) * 0 + Math.cos(tilt) * 0 + Math.sin(1.15), Math.cos(1.15)]; const M = M4.mul(M4.tr(n[0] * dz, fy + 0.78 + n[1] * dz, -0.62 - H * 0.35 + n[2] * dz), M4.mul(M4.rx(tilt), M4.sc(W, H, 1))); return { M, W, H }; }
  if (VR.mode === '3d') { const H = 0.62, W = H * w / h; return { M: M4.mul(M4.tr(0, fy + 1.55, -2.1 + dz), M4.sc(W, H, 1)), W, H }; } /* tableau des scores au fond */
  const H0 = w > h ? 1.8 : 2.3, f = (2.4 - dz) / 2.4, H = H0 * f, W = H * w / h; return { M: M4.mul(M4.tr(0, fy + 1.55, -2.4 + dz), M4.sc(W, H, 1)), W, H };
}
/* VR 3D : correspondance écran du jeu ↔ table réelle */
function vr3dMap() { /* zone « table » du jeu → table réelle, à taille réelle, bord proche à 35 cm devant soi */
  const D = E.g.vr3d, A = D.area ? D.area(E.st) : [0, 0, 1000, E.st.H || 1000], P = [[A[0], A[1]], [A[2], A[1]], [A[2], A[3]], [A[0], A[3]]].map(([u, v]) => vrB2S(u, v));
  const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), S = (D.width || 1.2) / (x1 - x0), d = (y1 - y0) * S;
  return { S, top: VR.fy + (D.top || 0.8), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, zc: -0.35 - d / 2, w: (x1 - x0) * S, d, A, P }; }
function vrB2S(u, v) { const L = E.L, k = L.k, r = E.V.rot, c = Math.cos(r), s = Math.sin(r), dx = (u + (E.FX || 0) - E.BW / 2) * k, dy = (v + (E.FY || 0) + (E.OY || 0) - E.BH / 2) * k; return [L.bx + L.bw / 2 + dx * c - dy * s, L.by + L.bh / 2 + dx * s + dy * c]; }
function vrS2W(m, px, py) { return [(px - m.cx) * m.S, m.top, m.zc + (py - m.cy) * m.S]; }
/* main au-dessus de la table : elle devient le doigt du joueur (maillet, raquette…) */
function vrRodHaptic(rod, amp, ms) { try { if (!E.xr || !VR.rodG) return; for (const G of Object.values(VR.rodG)) if (G.rod === rod && G.src && G.src.gamepad && G.src.gamepad.hapticActuators && G.src.gamepad.hapticActuators[0]) G.src.gamepad.hapticActuators[0].pulse(amp, ms); } catch (e) {} } /* la main sent la balle */
function vr3dRods(frame, s) { /* baby-foot : on attrape une poignée (grip), le bras fait coulisser la barre, le poignet la fait tourner */
  const g = E.g, D = g.vr3d, m = vr3dMap(), k = E.L.k * m.S, hs = KB.humans(); if (!hs.length) return; VR.rodG = VR.rodG || {};
  const srcs = [...s.inputSources].filter((x) => x.gamepad && (x.gripSpace || x.targetRaySpace));
  srcs.forEach((src, i) => { const hand = src.handedness || 'h' + i, sq = !!(src.gamepad.buttons[1] && (src.gamepad.buttons[1].pressed || src.gamepad.buttons[1].value > 0.5)), G = VR.rodG[hand];
    if (!sq) { if (G) delete VR.rodG[hand]; return; }
    const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) return; const mm = pose.transform.matrix, t = [mm[12], mm[13], mm[14]];
    if (!G) { let best = null, bd = 0.22; for (const seat of (E.mode === 'local' ? hs : [E.mySeat])) for (const H of D.handles(E.st, seat) || []) { if (Object.values(VR.rodG).some((q) => q.rod === H.rod)) continue; const [px, py] = vrB2S(H.u, H.v), w3 = vrS2W(m, px, py), d = Math.hypot(t[0] - w3[0], t[1] - (m.top + 0.075), t[2] - w3[2]); if (d < bd) { bd = d; best = H; } }
      if (!best) return; VR.rodG[hand] = { rod: best.rod, h0: t, off0: best.off, a0: best.a, M0: new Float32Array(mm), src }; try { src.gamepad.hapticActuators && src.gamepad.hapticActuators[0] && src.gamepad.hapticActuators[0].pulse(0.6, 40); } catch (e) {} return; }
    const A = G.M0, B = mm; /* rotation relative autour de l'axe de la barre (z) : R = B · Aᵀ */
    const r00 = B[0] * A[0] + B[4] * A[4] + B[8] * A[8], r10 = B[1] * A[0] + B[5] * A[4] + B[9] * A[8], th = Math.atan2(r10, r00);
    const off = G.off0 + (t[2] - G.h0[2]) / k, ang = G.a0 + th;
    if (Math.abs(off - (G.lo || 1e9)) > 1 || Math.abs(ang - (G.la || 1e9)) > 0.01) { G.lo = off; G.la = ang; rawEv('rod', 'r' + G.rod, Math.round(off), Math.round(ang * 1000), 1); } });
}
function vr3dHand(frame, s) { if (E.g.vr3d.handles) return vr3dRods(frame, s); /* bouton de préhension (grab) : on « attrape » son maillet / sa raquette, puis il suit les mouvements de la main par rapport à ce point de départ */
  const g = E.g, m = vr3dMap(); if (g.input !== 'touch' || !g.ctrlPos) return; const hs = KB.humans(); if (!hs.length) return;
  VR.grab = VR.grab || {}; const one = hs.length === 1 || E.mode !== 'local';
  const srcs = [...s.inputSources].filter((x) => x.gamepad && (x.gripSpace || x.targetRaySpace)).sort((a, b) => (a.handedness === 'right' ? -1 : 1));
  srcs.forEach((src, i) => { const hand = src.handedness || 'h' + i, seat = one ? hs[0] : gpSeat(i); if (seat < 0 || !E.touch[seat]) return;
    const sq = !!(src.gamepad.buttons[1] && (src.gamepad.buttons[1].pressed || src.gamepad.buttons[1].value > 0.5)), G = VR.grab[hand];
    if (!sq) { if (G) { delete VR.grab[hand]; if (!Object.values(VR.grab).some((q) => q.seat === seat)) { E.touch[seat].on = 0; sendTouch(seat, 1); } } return; }
    const pose = frame.getPose(src.gripSpace || src.targetRaySpace, VR.ref); if (!pose) return; const mm = pose.transform.matrix, t = [mm[12], mm[13], mm[14]];
    if (!G) { if (Object.values(VR.grab).some((q) => q.seat === seat)) return; /* l'autre main tient déjà ce joueur */
      const f0 = g.ctrlPos(E.st, seat); VR.grab[hand] = { seat, h0: t, f0: [f0[0], f0[1]] }; try { src.gamepad.hapticActuators && src.gamepad.hapticActuators[0] && src.gamepad.hapticActuators[0].pulse(0.5, 40); } catch (e) {} return; }
    G.mm = mm; const K = 1.25, dpx = (t[0] - G.h0[0]) * K / m.S, dpy = (t[2] - G.h0[2]) * K / m.S, a = toBoard(m.cx, m.cy), b = toBoard(m.cx + dpx, m.cy + dpy);
    E.touch[seat] = { x: G.f0[0] + b[0] - a[0], y: G.f0[1] + b[1] - a[1], on: 1 }; sendTouch(seat); });
}
function vrRayHit(pose, P) {
  const m = pose.transform.matrix, o = [m[12], m[13], m[14]], d = [-m[8], -m[9], -m[10]];
  const C = M4.ap(P.M, [0, 0, 0]), U = V3.sub(M4.ap(P.M, [0.5, 0, 0]), C), Vv = V3.sub(M4.ap(P.M, [0, 0.5, 0]), C);
  const n = [U[1] * Vv[2] - U[2] * Vv[1], U[2] * Vv[0] - U[0] * Vv[2], U[0] * Vv[1] - U[1] * Vv[0]], dn = V3.dot(d, n); if (Math.abs(dn) < 1e-6) return { o, d, t: 3 };
  const t = V3.dot(V3.sub(C, o), n) / dn; if (t < 0) return { o, d, t: 3 };
  const p = V3.add(o, d, t), q = V3.sub(p, C), u = V3.dot(q, U) / V3.dot(U, U), v = V3.dot(q, Vv) / V3.dot(Vv, Vv);
  const on = Math.abs(u) <= 1 && Math.abs(v) <= 1;
  return { o, d, t: on ? t : Math.min(t, 3), on, x: (u + 1) / 2 * E.xr.w, y: (1 - v) / 2 * E.xr.h, p };
}
/* stabilisation des manettes (filtre « One Euro ») : au repos, les micro-tremblements du suivi sont gommés (objets tenus, visée) ;
   dès que la main bouge vite, le filtre s'ouvre et ne retarde rien (coups de raquette, lancers). Toute l'appli lit les poses filtrées : mains et objets restent solidaires. */
function vrOneEuro(prev, x, dt, fc0, beta) { const dx = prev.dx = lerp(prev.dx || 0, (x - prev.x) / dt, 1 / (1 + 1 / (TAU * 1.0 * dt))), fc = fc0 + beta * Math.abs(dx), a = 1 / (1 + 1 / (TAU * fc * dt)); prev.x = prev.x + a * (x - prev.x); return prev.x; }
function vrMatQ(m) { const tr = m[0] + m[5] + m[10]; let x, y, z, w; if (tr > 0) { const S = Math.sqrt(tr + 1) * 2; w = 0.25 * S; x = (m[6] - m[9]) / S; y = (m[8] - m[2]) / S; z = (m[1] - m[4]) / S; }
  else if (m[0] > m[5] && m[0] > m[10]) { const S = Math.sqrt(1 + m[0] - m[5] - m[10]) * 2; w = (m[6] - m[9]) / S; x = 0.25 * S; y = (m[4] + m[1]) / S; z = (m[8] + m[2]) / S; }
  else if (m[5] > m[10]) { const S = Math.sqrt(1 + m[5] - m[0] - m[10]) * 2; w = (m[8] - m[2]) / S; x = (m[4] + m[1]) / S; y = 0.25 * S; z = (m[9] + m[6]) / S; }
  else { const S = Math.sqrt(1 + m[10] - m[0] - m[5]) * 2; w = (m[1] - m[4]) / S; x = (m[8] + m[2]) / S; y = (m[9] + m[6]) / S; z = 0.25 * S; } return { x, y, z, w }; }
function vrSmoothPose(space, pose, t) {
  if (!pose || !pose.transform || (E.g && E.g.vr3d && E.g.vr3d.noSmooth)) return pose; const m = pose.transform.matrix, F = (VR.flt = VR.flt || new WeakMap()); let f = F.get(space);
  const P = [m[12], m[13], m[14]], o = pose.transform.orientation || vrMatQ(m), q = [o.x, o.y, o.z, o.w];
  if (!f || t - f.t > 200 || Math.hypot(P[0] - f.p[0].x, P[1] - f.p[1].x, P[2] - f.p[2].x) > 0.5) { /* premier passage, reprise, ou téléportation du joueur : pas de lissage */ f = { t, p: P.map((x) => ({ x })), q: q.slice(), w: 0, M: m }; F.set(space, f); return pose; }
  if (f.t === t) return f.pose || pose; const dt = Math.max(0.004, (t - f.t) / 1000); f.t = t;
  const sp = [0, 1, 2].map((i) => vrOneEuro(f.p[i], P[i], dt, 1.6, 4.0)); /* position : coupure 1,6 Hz au repos, s'ouvre avec la vitesse (m/s) */
  let d = q[0] * f.q[0] + q[1] * f.q[1] + q[2] * f.q[2] + q[3] * f.q[3]; if (d < 0) { q[0] = -q[0]; q[1] = -q[1]; q[2] = -q[2]; q[3] = -q[3]; d = -d; }
  const ang = 2 * Math.acos(Math.min(1, d)) / dt; f.w = lerp(f.w, ang, 1 / (1 + 1 / (TAU * 1.0 * dt))); const fc = 1.2 + 0.5 * f.w, a = 1 / (1 + 1 / (TAU * fc * dt)); /* orientation : idem, selon la vitesse de rotation (rad/s) */
  let sq = f.q.map((v, i) => v + (q[i] - v) * a); const L = Math.hypot(...sq) || 1; sq = sq.map((v) => v / L); f.q = sq;
  const [x, y, z, w] = sq, M = new Float32Array([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, sp[0], sp[1], sp[2], 1]);
  f.pose = { transform: { matrix: M, position: { x: sp[0], y: sp[1], z: sp[2], w: 1 }, orientation: { x, y, z, w } }, emulatedPosition: pose.emulatedPosition }; return f.pose; }
function vrFrame(t, frame) {
  const s = VR.s; if (!s) return; s.requestAnimationFrame(vrFrame);
  VR.curT = t; if (!frame.__sm) { const og = frame.getPose.bind(frame); try { frame.getPose = (space, ref) => vrSmoothPose(space, og(space, ref), VR.curT); frame.__sm = 1; } catch (e) {} }
  if (!E.running || E.paused) { s.end().catch(() => {}); return; } /* pause ou fin de partie : retour à l'écran normal */
  try { loop(t); } catch (e) {}
  const g = E.g, P = vrPanel(), rays = [];
  const ctl = { lx: 0, ly: 0, rt: 0, rg: 0, A: 0, B: 0, lt: 0, lg: 0, X: 0, Y: 0 }; let hovN = 0;
  VR.hands = {};
  for (const src of s.inputSources) {
    const gp = src.gamepad, hand = src.handedness; if (!gp) continue;
    { const gps = src.gripSpace && frame.getPose(src.gripSpace, VR.ref); const bv = (k) => (gp.buttons[k] ? Math.max(gp.buttons[k].value || 0, gp.buttons[k].pressed ? 1 : 0) : 0); if (gps) VR.hands[hand || 'right'] = { m: gps.transform.matrix, g: bv(1), tr: bv(0) }; } /* pour dessiner les mains */
    const b = (k) => !!(gp.buttons[k] && (gp.buttons[k].pressed || gp.buttons[k].value > 0.55));
    const ax = gp.axes.length >= 4 ? [gp.axes[2], gp.axes[3]] : [gp.axes[0] || 0, gp.axes[1] || 0];
    if (hand === 'left') { ctl.lx = ax[0]; ctl.ly = ax[1]; ctl.lt = b(0); ctl.lg = b(1); ctl.X = b(4); ctl.Y = b(5); }
    else { ctl.rt = b(0); ctl.rg = b(1); ctl.A = b(4); ctl.B = b(5); if (!ctl.lx && !ctl.ly && Math.hypot(ax[0], ax[1]) > 0.3 && E.mode === 'local' && KB.humans().length > 1) { ctl.rx = ax[0]; ctl.ry = ax[1]; } }
    const pose = src.targetRaySpace && frame.getPose(src.targetRaySpace, VR.ref); if (!pose) continue;
    const H = vrRayHit(pose, P); H.hand = hand; H.gp = gp; rays.push(H);
    if (VR.mode === '3d' && g.vr3d && !(g.vr3d.menu && g.vr3d.menu(E.st))) H.on = false; /* en 3D, la main joue : pas de doigt sur un écran (sauf menu du jeu affiché en panneau) */
    VR.hov = VR.hov || {}; VR.pz = VR.pz || {}; const hp = vrPauseHit(pose);
    if (hp) { hovN++; if (!VR.hov[hand]) { try { gp.hapticActuators && gp.hapticActuators[0] && gp.hapticActuators[0].pulse(0.4, 35); } catch (e) {} } VR.hov[hand] = 1; H.on = false; H.t = Math.min(H.t, 0.6);
      if (b(0) && !VR.pz[hand]) { try { gp.hapticActuators && gp.hapticActuators[0] && gp.hapticActuators[0].pulse(1, 80); } catch (e) {} if (E.vrOver) vrQuit(); else UI.pause(); } VR.pz[hand] = b(0); continue; }
    VR.hov[hand] = 0;
    if ((VR.isAR || E.vrOver) && vrPauseHit(pose, vrEyePos())) { hovN += 100; if (!VR.hovE) VR.hovE = {}; if (!VR.hovE[hand]) { try { gp.hapticActuators[0].pulse(0.4, 35); } catch (e) {} } VR.hovE[hand] = 1; H.on = false; H.t = Math.min(H.t, 0.6);
      if (b(0) && !VR.pz[hand]) { try { gp.hapticActuators[0].pulse(1, 80); } catch (e) {} if (E.vrOver) vrReplay(); else vrPtToggle(); } VR.pz[hand] = b(0); continue; }
    if (VR.hovE) VR.hovE[hand] = 0; VR.pz[hand] = b(0);
    /* doigt virtuel : gâchette gauche toujours, gâchette droite pour les jeux tactiles */
    const touchGame = !(g.padIn || g.rawKeys || g.input === 'stick' || g.input === 'button');
    const trig = b(0) && (hand === 'left' || touchGame), id = 'vr' + hand;
    if (trig && H.on && !VR.ptr[id]) { VR.ptr[id] = 1; try { if (!vrHit(H.x, H.y)) pDown(H.x, H.y, id); } catch (e) {} try { gp.hapticActuators && gp.hapticActuators[0] && gp.hapticActuators[0].pulse(0.35, 25); } catch (e) {} }
    else if (trig && VR.ptr[id] && H.on) { try { pMove(H.x, H.y, id); } catch (e) {} }
    else if (!trig && VR.ptr[id]) { VR.ptr[id] = 0; try { pUp(id); } catch (e) {} }
    H.down = !!VR.ptr[id];
  }
  VR.hovAny = hovN % 100 > 0; VR.hovEye = hovN >= 100;
  if (ctl.Y && !VR.btnY) { VR.yT = t; VR.yDone = 0; } /* Y court : changer de vue · Y long (0,6 s) : salle de jeux ⇄ vraie pièce */
  if (ctl.Y && !VR.yDone && VR.isAR && t - VR.yT > 600) { VR.yDone = 1; vrPtToggle(); }
  if (!ctl.Y && VR.btnY && !VR.yDone) { const L = g.vr3d ? ['3d', 'table', 'screen'] : ['table', 'screen']; VR.mode = L[(L.indexOf(VR.mode) + 1) % L.length]; } VR.btnY = ctl.Y;
  try { vrConDrag(frame, s); } catch (e) {}
  if (VR.conDrag) {} /* on déplace le panneau : le jeu ne reçoit pas ce geste */
  else if (VR.mode === '3d' && g.vr3d) { if (g.vr3d.onFrame && g.vr3d.onFrame(frame, s, t)) {} else vr3dHand(frame, s); } /* un jeu peut gérer lui-même les manettes (ping-pong en vraie 3D) */
  if (g.padIn) gpApply(0, { lx: ctl.lx, ly: ctl.ly, a: ctl.A || ctl.rg, b: ctl.rt || ctl.B });
  else gpApply(0, { lx: ctl.lx, ly: ctl.ly, a: (ctl.rt && (g.input === 'stick' || g.input === 'button' || g.rawKeys)) || ctl.A, b: ctl.B || ctl.rg, x: ctl.X, y: ctl.lg });
  if (ctl.rx !== undefined) gpApply(1, { lx: ctl.rx, ly: ctl.ry });
  vrRender(frame, P, rays, t);
}
/* inclinaison de la raquette tenue (VR) : <0 fermée (vers la table), >0 ouverte ; null si pas tenue */
function vrBladeTilt(seat) { const G = Object.values(VR.grab || {}).find((x) => x.seat === seat && x.mm); if (!G || !E.xr) return null; const m = G.mm; let n = [m[0], m[1], m[2]]; if (n[2] > 0) n = n.map((v) => -v); return n[1]; }
/* bouton pause en 3D, flottant à gauche à hauteur de taille */
/* ===== Console VR : un seul composant groupé, sur le côté gauche, tourné vers le joueur (jamais au-dessus de la table) :
   carte d'aide du jeu (titre, consignes, message du moment) + bouton pause + bouton « vraie pièce ».
   Chaque jeu fournit ses consignes avec vr3d.help (tableau ou fonction de l'état), sinon des consignes génériques. */
/* déplacement du joueur dans la scène (stick, placement auto, téléportation) : on décale l'origine de la pièce réelle */
function vrSetRig(x, z, yaw = 0) { /* yaw : le joueur est aussi tourné (face au panier, etc.) */
  VR.rig = [x, z]; VR.rigYaw = yaw; try { if (VR.baseRef && VR.baseRef.getOffsetReferenceSpace && typeof XRRigidTransform !== 'undefined') { const c = Math.cos(-yaw), s = Math.sin(-yaw), px = -(c * x + s * z), pz = -(-s * x + c * z);
    VR.ref = VR.baseRef.getOffsetReferenceSpace(new XRRigidTransform({ x: px, y: 0, z: pz }, { x: 0, y: Math.sin(-yaw / 2), z: 0, w: Math.cos(-yaw / 2) })); } } catch (e) {} }
function vrConsoleM() { const r = VR.rig || [0, 0], C = VR.conLive || DB.vrCon || { x: -1.2, y: 1.08, z: -0.3, a: 1.32 }; return M4.mul(M4.mul(M4.tr(r[0], 0, r[1]), M4.ry(VR.rigYaw || 0)), M4.mul(M4.tr(C.x, VR.fy + C.y, C.z), M4.ry(C.a))); }
/* le panneau (aide, pause, vue) se déplace : on l'attrape au grip (main dans le panneau), on le pose où on veut ; il se tourne vers toi et la place est retenue */
function vrConDrag(frame, s) {
  const G = vrConsoleM(), O = [G[12], G[13], G[14]], ax = [G[0], G[1], G[2]], ay = [G[4], G[5], G[6]], az = [G[8], G[9], G[10]]; VR.conHov = 0; let head = null; { const vp = frame.getViewerPose(VR.ref); const m = vp && (vp.transform ? vp.transform.matrix : vp.views && vp.views[0] && vp.views[0].transform.matrix); if (m) head = [m[12], m[13], m[14]]; }
  VR.gPrev = VR.gPrev || {};
  for (const src of s.inputSources) { const gp = src.gamepad, hand = src.handedness; if (!gp) continue; const sp = src.gripSpace || src.targetRaySpace, pose = sp && frame.getPose(sp, VR.ref); if (!pose) continue; const m = pose.transform.matrix, hp = [m[12], m[13], m[14]], g = !!(gp.buttons[1] && (gp.buttons[1].pressed || gp.buttons[1].value > 0.55));
    const d = v3sub(hp, O), lx = v3dot(d, ax), ly = v3dot(d, ay), lz = v3dot(d, az), inside = Math.abs(lx) < 0.24 && ly > -0.22 && ly < 0.37 && Math.abs(lz) < 0.14;
    if (inside) VR.conHov = 1;
    if (!VR.conDrag && g && !VR.gPrev[hand] && inside) { VR.conDrag = { hand, off: v3sub(O, hp) }; try { gp.hapticActuators[0].pulse(0.5, 40); } catch (e) {} }
    if (VR.conDrag && VR.conDrag.hand === hand) { if (g) { const p = v3add(hp, VR.conDrag.off, 1), r = VR.rig || [0, 0], ry = VR.rigYaw || 0, a = head ? Math.atan2(head[0] - p[0], head[2] - p[2]) : ry + 1.32, dx = p[0] - r[0], dz = p[2] - r[1], c = Math.cos(-ry), sn = Math.sin(-ry);
        VR.conLive = { x: c * dx + sn * dz, y: p[1] - VR.fy, z: -sn * dx + c * dz, a: a - ry }; }
      else { if (VR.conLive) { DB.vrCon = VR.conLive; try { saveDB(); } catch (e) {} } VR.conLive = null; VR.conDrag = null; try { gp.hapticActuators[0].pulse(0.3, 30); } catch (e) {} } }
    VR.gPrev[hand] = g; }
} /* bien à gauche, loin de la zone de jeu (suit le joueur) */
function vrPausePos() { return M4.ap(vrConsoleM(), [VR.isAR || E.vrOver ? -0.09 : 0, -0.115, 0.02]); }
function vrEyePos() { return M4.ap(vrConsoleM(), [0.09, -0.115, 0.02]); }
function vrHelpLines() {
  const g = E.g, st = E.st, D = g && g.vr3d, three = VR.mode === '3d' && D;
  let L = three && D.help ? (typeof D.help === 'function' ? D.help(st) : D.help) : null;
  if (!L) L = three ? ['✊ Grip (bouton latéral) : attraper ta pièce', '✋ Bouge la main pour jouer'] : ['🕹️ Stick gauche : bouger', '🔫 Gâchette ou A : action · B : action 2', '👉 Vise l’écran + gâchette : toucher'];
  return L;
}
function vrConsoleCanvas() { /* redessiné seulement quand le contenu change */
  const g = E.g, st = E.st, O = E.vrOver, L = O ? O.lines : vrHelpLines(), msg = O ? '' : (st && st.vmsg) || '', key = (g && g.id) + '|' + L.join('|') + '|' + msg + '|' + VR.isAR + '|' + VR.mode + '|' + (O ? O.title : '');
  if (VR.cKey === key && VR.ccv) return null; VR.cKey = key;
  const cv = VR.ccv || (VR.ccv = document.createElement('canvas')); cv.width = 1024; cv.height = 1024; const c = cv.getContext('2d'); c.clearRect(0, 0, 1024, 1024);
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  c.fillStyle = 'rgba(14,16,36,.94)'; rr(0, 0, 1024, 1024, 56); c.fill(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 4; rr(4, 4, 1016, 1016, 54); c.stroke();
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `900 60px ${FONT}`; c.fillText(O ? '🏆 ' + O.title : ((g && g.icon) || '') + ' ' + ((g && g.name) || ''), 56, 84);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(56, 140, 912, 3);
  const wrap = (txt, y, size, col, maxW = 912) => { c.font = `700 ${size}px ${FONT}`; c.fillStyle = col; const words = String(txt).split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { c.fillText(line, 56, y); y += size * 1.3; line = w; } else line = t; } if (line) { c.fillText(line, 56, y); y += size * 1.3; } return y; };
  let y = 200; for (const l of L) y = wrap(l, y, 40, '#e6eaff') + 14;
  if (msg) { const h0 = y + 6, ty = h0 + 46, yEnd = wrap(msg, -999, 40, 'rgba(0,0,0,0)', 880) - (-999) + ty; c.fillStyle = 'rgba(255,216,74,.16)'; rr(40, h0, 944, yEnd - 52 + 46 - h0, 28); c.fill(); wrap(msg, ty, 40, '#ffd84a', 880); y = yEnd + 20; }
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(56, 812, 912, 3);
  c.font = `700 32px ${FONT}`; c.fillStyle = '#aab4e8'; c.fillText(O ? 'Vise un bouton et appuie sur la gâchette' : 'Y : changer de vue' + (VR.isAR ? ' · Y long : vraie pièce' : ''), 56, 862);
  c.textAlign = 'center'; c.font = `800 34px ${FONT}`; c.fillStyle = '#fff'; if (O) { c.fillText('🚪 Quitter', 330, 950); c.fillText('🔁 Rejouer', 694, 950); } else if (VR.isAR) { c.fillText('⏸ Pause', 330, 950); c.fillText('👁 Vraie pièce', 694, 950); } else c.fillText('⏸ Pause', 512, 950);
  return cv;
}
function vrIcon(gl, k) { /* pictogrammes dessinés (pas d'émoji : toujours lisibles dans le casque) */
  const R = VR.R; R.ic = R.ic || {}; if (R.ic[k]) return R.ic[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
  if (k === 'pause') { c.fillRect(38, 30, 18, 68); c.fillRect(72, 30, 18, 68); }
  else if (k === 'eye') { c.lineWidth = 9; c.beginPath(); c.moveTo(14, 64); c.quadraticCurveTo(64, 14, 114, 64); c.quadraticCurveTo(64, 114, 14, 64); c.closePath(); c.stroke(); c.beginPath(); c.arc(64, 64, 17, 0, TAU); c.fill(); }
  else if (k === 'again') { c.lineWidth = 12; c.beginPath(); c.arc(64, 66, 34, -0.4, TAU * 0.78); c.stroke(); c.beginPath(); c.moveTo(96, 18); c.lineTo(102, 56); c.lineTo(64, 50); c.closePath(); c.fill(); }
  else if (k === 'quit') { c.lineWidth = 14; c.beginPath(); c.moveTo(36, 36); c.lineTo(92, 92); c.moveTo(92, 36); c.lineTo(36, 92); c.stroke(); }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return (R.ic[k] = t);
}
function vrConsoleDraw(lit, quad, gl) { /* plaque, carte et boutons, tous dans le repère de la console */
  const G = vrConsoleM(), R = VR.R;
  if (!R.ct) { R.ct = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.ct); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  if (VR.fr % 15 === 1 || !VR.ccv) { const cv = vrConsoleCanvas(); if (cv) { gl.bindTexture(gl.TEXTURE_2D, R.ct); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); vrMip(gl); } }
  lit(R.M.box, M4.mul(G, M4.mul(M4.tr(0, 0.075, -0.012), M4.sc(0.4, 0.51, 0.014))), [0.07, 0.08, 0.16, 1]); /* plaque */
  { const on = VR.conDrag || VR.conHov; lit(R.M.box, M4.mul(G, M4.mul(M4.tr(0, 0.345, -0.006), M4.sc(on ? 0.2 : 0.16, 0.022, 0.024))), on ? [0.3, 0.85, 1, 1] : [0.45, 0.48, 0.6, 1], 0, [0.8, 60]); for (const sx of [-1, 1]) lit(R.M.box, M4.mul(G, M4.mul(M4.tr(sx * 0.03, 0.345, 0.008), M4.sc(0.012, 0.006, 0.004))), [0.9, 0.92, 1, 1]); } /* poignée : serre le grip dans le panneau pour le déplacer */
  quad(R.ct, M4.mul(G, M4.mul(M4.tr(0, 0.13, -0.004), M4.sc(0.38, 0.38, 1))), 1);
  const btn = (lx, hv, col, icon, ic) => { const sc = hv ? 1.15 : 1, B = M4.mul(G, M4.mul(M4.tr(lx, -0.115, 0.02), M4.sc(sc, sc, sc)));
    lit(R.M.cyl, M4.mul(B, M4.mul(M4.rx(Math.PI / 2), M4.sc(0.05, 0.025, 0.05))), hv ? [1, 0.85, 0.3, 1] : col); if (ic) quad(vrIcon(gl, ic), M4.mul(B, M4.mul(M4.tr(0, 0, 0.0265), M4.sc(0.07, 0.07, 1))), 1); };
  if (E.vrOver) { btn(-0.09, VR.hovAny, [0.75, 0.2, 0.22, 1], () => {}, 'quit'); btn(0.09, VR.hovEye, [0.2, 0.62, 0.3, 1], () => {}, 'again'); return; }
  btn(VR.isAR ? -0.09 : 0, VR.hovAny, [0.2, 0.2, 0.35, 1], () => {}, 'pause');
  if (VR.isAR) btn(0.09, VR.hovEye, VR.pt ? [0.15, 0.6, 0.55, 1] : [0.2, 0.2, 0.35, 1], () => {}, 'eye');
}
function vrReplay() { /* nouvelle partie, même jeu, mêmes joueurs, on reste dans le casque */
  const g = GMAP[CUR.gid]; E.vrOver = null; E.st = newState(g, CUR.players); E.overDone = false; E.paused = false; E.ev = []; E.raw = []; vrPrep(); VR.cKey = ''; }
function vrQuit() { const o = E.vrOver; E.vrOver = null; if (o) matchOver(o.rk, true); }
function vrPtToggle() { if (!VR.isAR) return; VR.pt = !VR.pt; DB.vrPt = VR.pt ? 1 : 0; saveDB(); }
function vrPauseHit(pose, c0) { const m = pose.transform.matrix, o = [m[12], m[13], m[14]], d = [-m[8], -m[9], -m[10]], c = c0 || vrPausePos(), oc = V3.sub(c, o); if (Math.hypot(...oc) < 0.085) return true; const t = V3.dot(oc, d); if (t < 0) return false; const p = V3.add(o, d, t); return Math.hypot(...V3.sub(p, c)) < 0.07; }
/* tableau des scores (mode 3D) */
function vrScoreCanvas() { const st = E.st; if (!st) return null; const cv = VR.scv || (VR.scv = document.createElement('canvas')); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d');
  c.clearRect(0, 0, 1024, 256); c.fillStyle = 'rgba(14,16,36,.9)'; c.beginPath(); c.roundRect ? c.roundRect(0, 0, 1024, 256, 40) : c.rect(0, 0, 1024, 256); c.fill();
  const ps = E.g.vrScore ? E.g.vrScore(st) : st.players.filter((p) => p.alive !== 0).map((p) => ({ col: SEATS[p.seat].c, emo: p.bot ? '🤖' : p.emo, score: p.score ?? 0, name: p.bot ? 'Robot' : p.name || '' })), n = ps.length || 1, w = 1024 / n; c.textAlign = 'center'; c.textBaseline = 'middle';
  ps.forEach((p, i) => { const x = w * (i + 0.5); c.fillStyle = p.col; c.beginPath(); c.arc(x - 90, 90, 44, 0, TAU); c.fill(); c.font = `60px ${FONT}`; c.fillText(p.emo, x - 90, 94); c.fillStyle = '#fff'; c.font = `900 92px ${FONT}`; c.fillText(String(p.score), x + 50, 96); c.font = `700 30px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(String(p.name).slice(0, 14), x, 176); });
  const msg = st.phase === 'count' ? String(Math.max(1, 3 - Math.floor(st.pt / 0.7))) : (st.phase === 'end' || st.phase === 'over') && st.banner ? st.banner : ''; if (msg) { c.fillStyle = '#ffd84a'; c.font = `900 36px ${FONT}`; c.fillText(msg.slice(0, 40), 512, 228); }
  return cv; }
function XLc() { return E.xl || vrLayers(); }
function vrShadowBox() { /* zone couverte par la carte d'ombre : la table du jeu (ou ce que le jeu demande) */
  const D = E.g && E.g.vr3d; if (VR.mode !== '3d' || !D) return null; if (D.shadowBox) return D.shadowBox();
  const m = vr3dMap(); return [0, m.top, m.zc, Math.max(m.w, m.d) * 0.62 + 0.55];
}
function vrShadowPass(gl, R) {
  const B = vrShadowBox(); VR.smOn = !!B && !(DB.vrShadows === 0); const L = V3.nrm([0.3, 1, 0.45]);
  if (!VR.smOn) { VR.castN = []; return; }
  const [cx, cy, cz, h] = B, dist = Math.max(6, h * 2.2), e = [cx + L[0] * dist, cy + L[1] * dist, cz + L[2] * dist];
  VR.LM = M4.mul(M4.ortho(h, 0.1, dist * 2), M4.look(e, [cx, cy, cz], [0, 0, -1])); VR.smBias = (h > 6 ? 0.05 : 0.009) / (dist * 2);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.smFb); gl.viewport(0, 0, 2048, 2048); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  const pr = R.dep; gl.useProgram(pr.p); gl.enableVertexAttribArray(pr.pos);
  for (const [mesh, M] of VR.casters || []) { gl.uniformMatrix4fv(pr.u.uM, false, M4.mul(VR.LM, M)); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); gl.vertexAttribPointer(pr.pos, 3, gl.FLOAT, false, 24, 0); gl.drawArrays(gl.TRIANGLES, 0, mesh.n / 6); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.BLEND);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, R.smTex); gl.activeTexture(gl.TEXTURE0);
  for (const P of [R.lit, R.floor, R.tex, R.grass]) { gl.useProgram(P.p); gl.uniform1i(P.u.uSM, 2); gl.uniformMatrix4fv(P.u.uLM, false, VR.LM); gl.uniform1f(P.u.uSO, 1); gl.uniform1f(P.u.uSB, VR.smBias); }
  VR.castN = [];
}
function vrRender(frame, P, rays, t) {
  if (!VR.t0) VR.t0 = t;
  const gl = VR.gl, R = VR.R, s = VR.s, layer = s.renderState.baseLayer, pose = frame.getViewerPose(VR.ref); if (!pose) return;
  vrShadowPass(gl, R);
  gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer); gl.clearColor(0.04, 0.05, 0.12, VR.pt ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const X = XLc(); VR.fr = (VR.fr || 0) + 1; try { vrUpSharp(gl, R.t, X.mc, 't'); vrUpSharp(gl, R.tf, E.cv, 'f'); if (VR.fr % 3 === 1) vrUpSharp(gl, R.tb, X.bc, 'b'); } catch (e) {}
  const night = E.st && E.st.theme === 'nuit';
  if (!VR.smOn) for (const P of [R.lit, R.floor, R.tex, R.grass]) { gl.useProgram(P.p); gl.uniform1f(P.u.uSO, 0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
  for (const view of pose.views) { VR.rec = view === pose.views[0];
    const vp = layer.getViewport(view); gl.viewport(vp.x, vp.y, vp.width, vp.height);
    const VPm = M4.mul(view.projectionMatrix, view.transform.inverse.matrix);
    const draw = (pr, buf, M, stride, setup) => { gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.uM, false, M4.mul(VPm, M)); gl.bindBuffer(gl.ARRAY_BUFFER, buf.b); gl.enableVertexAttribArray(pr.pos); gl.vertexAttribPointer(pr.pos, 3, gl.FLOAT, false, stride * 4, 0); if (pr.uv >= 0) { if (stride === 5) { gl.enableVertexAttribArray(pr.uv); gl.vertexAttribPointer(pr.uv, 2, gl.FLOAT, false, 20, 12); } else gl.disableVertexAttribArray(pr.uv); } if (setup) setup(pr); gl.drawArrays(gl.TRIANGLES, 0, buf.n / stride); };
    /* ciel + sol */
    const cam = view.transform.position;
    /* salle de jeux : murs, plafond, parquet, néons, bornes d'arcade */
    const fy = VR.fy, RW = 9, RD = 9, RH = 3.4;
    const neon = ['#ff4d6d', '#4dd2ff', '#ffd84a', '#7dff8a'];
    const outdoor = VR.mode === '3d' && E.g && E.g.vr3d && E.g.vr3d.outdoor;
    if (!VR.pt && outdoor) { /* stade en plein air : ciel et herbe autour */
      const SK = E.g.vr3d.sky ? E.g.vr3d.sky() : [[0.32, 0.55, 0.9], [0.78, 0.86, 0.95], 1]; /* un jeu peut choisir son ciel (paysages du duel d'archers) */
      gl.depthMask(false); draw(R.sky, R.cube, M4.mul(M4.tr(cam.x, cam.y, cam.z), M4.sc(150, 150, 150)), 3, (pr) => { gl.uniform3fv(pr.u.uT, SK[0]); gl.uniform3fv(pr.u.uB, SK[1]); gl.uniform1f(pr.u.uDay, SK[2]); }); gl.depthMask(true);
      if (!E.g.vr3d.noGrass) { const Mg = M4.mul(M4.tr(0, fy - 0.11, -12), M4.sc(160, 0.1, 160)); draw(R.grass, R.cube, Mg, 3, (pr) => { gl.uniform3fv(pr.u.uC, [0.3, 0.52, 0.2]); gl.uniformMatrix4fv(pr.u.uW, false, Mg); }); }
    }
    if (!VR.pt && !outdoor) {
    gl.depthMask(false); draw(R.sky, R.cube, M4.mul(M4.tr(cam.x, cam.y, cam.z), M4.sc(80, 80, 80)), 3, (pr) => { gl.uniform3fv(pr.u.uT, [0.05, 0.05, 0.12]); gl.uniform3fv(pr.u.uB, [0.12, 0.08, 0.2]); gl.uniform1f(pr.u.uDay, 0); }); gl.depthMask(true);
    /* murs : lambris en bois, enduit mat, halos des appliques */
    for (const [x, z, w, d] of [[0, -RD / 2, RW, 0.1], [0, RD / 2, RW, 0.1], [-RW / 2, 0, 0.1, RD], [RW / 2, 0, 0.1, RD]]) { const Mw = M4.mul(M4.tr(x, fy + RH / 2, z), M4.sc(w, RH, d)); draw(R.wall, R.cube, Mw, 3, (pr) => { gl.uniform3fv(pr.u.uC, night ? [0.2, 0.2, 0.32] : [0.42, 0.44, 0.52]); gl.uniform1f(pr.u.uFy, fy); gl.uniform1f(pr.u.uN, night ? 1 : 0); gl.uniformMatrix4fv(pr.u.uW, false, Mw); }); }
    draw(R.col, R.cube, M4.mul(M4.tr(0, fy + RH, 0), M4.sc(RW, 0.08, RD)), 3, (pr) => gl.uniform4fv(pr.u.uC, [0.13, 0.12, 0.17, 1]));
    draw(R.floor, R.floorB, M4.tr(0, fy, 0), 3, (pr) => { gl.uniform3fv(pr.u.uC, [0.62, 0.42, 0.26]); gl.uniform1f(pr.u.uFy, fy); });
    for (let i = 0; i < 4; i++) { const [x, z, w, d] = [[0, -RD / 2 + 0.07, RW - 0.2, 0.03], [0, RD / 2 - 0.07, RW - 0.2, 0.03], [-RW / 2 + 0.07, 0, 0.03, RD - 0.2], [RW / 2 - 0.07, 0, 0.03, RD - 0.2]][i]; draw(R.col, R.cube, M4.mul(M4.tr(x, fy + RH - 0.12, z), M4.sc(w, 0.035, d)), 3, (pr) => gl.uniform4fv(pr.u.uC, [...vrHex(neon[i]), 1])); }
    for (const lx of [-1.5, 0, 1.5]) for (const lz of [-2.6, 0.4]) { draw(R.col, R.cube, M4.mul(M4.tr(lx, fy + RH - 0.05, lz - 0.6), M4.sc(0.6, 0.03, 0.6)), 3, (pr) => gl.uniform4fv(pr.u.uC, [1, 0.97, 0.9, 1])); draw(R.col, R.cube, M4.mul(M4.tr(lx, fy + RH - 0.035, lz - 0.6), M4.sc(0.66, 0.02, 0.66)), 3, (pr) => gl.uniform4fv(pr.u.uC, [0.25, 0.25, 0.28, 1])); } /* dalles lumineuses */
    VR.roomX = { fy, RW, RD, RH, night, t };
    } /* fin de la salle de jeux (cachée en mode « vraie pièce ») */
    const quad = (tx, M, al, sh, uv) => { gl.bindTexture(gl.TEXTURE_2D, tx); draw(R.tex, R.quad, M, 5, (pr) => { gl.uniform1i(pr.u.uS, 0); gl.uniform1f(pr.u.uA, al); gl.uniform1f(pr.u.uSh, sh ? 1 : 0); gl.uniform2fv(pr.u.uUV, uv || [0, 0]); if (sh) gl.uniformMatrix4fv(pr.u.uW, false, M); }); if (sh || uv) { gl.useProgram(R.tex.p); gl.uniform1f(R.tex.u.uSh, 0); gl.uniform2fv(R.tex.u.uUV, [0, 0]); } };
    const lit = (mesh, M, col, wood, mat) => { const pr = R.lit; gl.useProgram(pr.p); const tx = wood && wood.tex; gl.uniform1f(pr.u.uG, tx ? 2 : wood ? 1 : 0); if (tx) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, wood.tex); gl.uniform1i(pr.u.uAT, 3); gl.uniform3fv(pr.u.uTS, wood.ts || [1, 1, 1]); gl.activeTexture(gl.TEXTURE0); wood = 0; } gl.uniform2fv(pr.u.uMat, mat || [0, 0]); if (VR.rec && VR.smOn && col[3] > 0.9 && !VR.noCast && VR.castN.length < 1500) VR.castN.push([mesh, M]); if (wood) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.woodT); gl.uniform1i(pr.u.uWT, 1); gl.activeTexture(gl.TEXTURE0); } gl.uniformMatrix4fv(pr.u.uM, false, M4.mul(VPm, M)); gl.uniformMatrix4fv(pr.u.uW, false, M); gl.uniform4fv(pr.u.uC, col); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); gl.enableVertexAttribArray(pr.pos); gl.vertexAttribPointer(pr.pos, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(pr.nrm); gl.vertexAttribPointer(pr.nrm, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, mesh.n / 6); gl.disableVertexAttribArray(pr.nrm); };
    if (!VR.pt && !outdoor) { VR.noCast = 1; vrRoomProps(lit, quad, t, night, fy); VR.noCast = 0; } /* mobilier de la salle (hors ombres pour alléger) */
    const shadow = (x, y, z, w, d, al) => { if (VR.smOn) al *= 0.35; /* avec les vraies ombres : juste un léger contact */ gl.depthMask(false); lit(R.M.cyl, M4.mul(M4.tr(x, y, z), M4.sc(w, 0.001, d)), [0, 0, 0, al]); gl.depthMask(true); };
    gl.activeTexture(gl.TEXTURE0);
    if (VR.mode === '3d' && E.g && E.g.vr3d) {
      const m = vr3dMap(), D = E.g.vr3d, top = m.top, k = E.L.k * m.S, frameC = vrHex(D.frame || '#1c2a4a'), rimC = vrHex(D.rim || '#e8eef8');
      /* ombre douce au sol */
      if (!D.noSurface) shadow(0, VR.fy + 0.002, m.zc, m.w * 0.75, m.d * 0.75, 0.45);
      /* meuble : caisson, bandeau lumineux, rebords, pieds */
      if (!D.noCabinet) lit(R.M.box, M4.mul(M4.tr(0, top - 0.09, m.zc), M4.sc(m.w + 0.1, 0.16, m.d + 0.1)), [...frameC, 1]);
      if (!D.noCabinet) draw(R.col, R.cube, M4.mul(M4.tr(0, top - 0.17, m.zc), M4.sc(m.w + 0.06, 0.012, m.d + 0.06)), 3, (pr) => gl.uniform4fv(pr.u.uC, [...vrHex(D.led || '#4dd2ff'), 1]));
      if (!D.noCabinet) if (D.rails !== false) for (const [x, z, w, d] of [[-(m.w / 2 + 0.025), m.zc, 0.05, m.d + 0.1], [m.w / 2 + 0.025, m.zc, 0.05, m.d + 0.1], [0, m.zc - m.d / 2 - 0.025, m.w + 0.1, 0.05], [0, m.zc + m.d / 2 + 0.025, m.w + 0.1, 0.05]]) { lit(R.M.box, M4.mul(M4.tr(x, top + 0.018, z), M4.sc(w, 0.036, d)), [...rimC, 1]); }
      if (!D.noCabinet) for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lit(R.M.box, M4.mul(M4.tr(x * (m.w / 2 - 0.06), (VR.fy + top - 0.17) / 2, m.zc + z * (m.d / 2 - 0.06)), M4.sc(0.08, top - 0.17 - VR.fy, 0.08)), [...frameC.map((v) => v * 0.7), 1]);
      if (D.net && D.realNet && !D.noCabinet) { /* (la vraie 3D du ping-pong dessine son filet après sa table) */ const nh = D.net * k, nw = m.w + 0.305; /* vrai filet : maille transparente, bande blanche, poteaux et pinces */
        for (const sx of [-1, 1]) { lit(R.M.cyl, M4.mul(M4.tr(sx * nw / 2, top, m.zc), M4.sc(0.008, nh + 0.004, 0.008)), [0.15, 0.18, 0.22, 1]); lit(R.M.box, M4.mul(M4.tr(sx * (m.w / 2 + 0.06), top - 0.015, m.zc), M4.sc(0.13, 0.03, 0.04)), [0.15, 0.18, 0.22, 1]); }
        lit(R.M.box, M4.mul(M4.tr(0, top + nh - 0.006, m.zc), M4.sc(nw, 0.012, 0.004)), [0.98, 0.98, 1, 1]);
        if (D.netDark) { /* filet noir de ping-pong : maille sombre bien visible, lignes de maille */
          lit(R.M.box, M4.mul(M4.tr(0, top + nh / 2 - 0.004, m.zc), M4.sc(nw, nh - 0.012, 0.002)), [0.04, 0.04, 0.05, 0.62]);
          for (let i = 1; i < 6; i++) lit(R.M.box, M4.mul(M4.tr(0, top + i * nh / 6 - 0.004, m.zc), M4.sc(nw, 0.0015, 0.003)), [0.01, 0.01, 0.01, 0.9]);
          for (let x = -nw / 2 + 0.025; x < nw / 2; x += 0.05) lit(R.M.box, M4.mul(M4.tr(x, top + nh / 2 - 0.004, m.zc), M4.sc(0.0015, nh - 0.012, 0.003)), [0.01, 0.01, 0.01, 0.9]); }
        else { gl.bindTexture(gl.TEXTURE_2D, R.netT); gl.depthMask(false); draw(R.tex, R.quad, M4.mul(M4.tr(0, top + nh / 2, m.zc), M4.sc(nw, nh, 1)), 5, (pr) => { gl.uniform1i(pr.u.uS, 0); gl.uniform1f(pr.u.uA, 1); }); gl.depthMask(true); } }
      else if (D.net && !D.realNet) { const nh = D.net * k; lit(R.M.box, M4.mul(M4.tr(0, top + nh / 2, m.zc), M4.sc(m.w + 0.12, nh, 0.012)), [0.95, 0.95, 1, 0.85]); }
      if (!D.noSurface) {
      /* surface : le dessin du jeu (sans les pièces), seulement la zone de la table */
      const cw = XLc().w, ch = XLc().h, cs = m.P.map(([px, py]) => { const w3 = vrS2W(m, px, py); return [w3[0], top + 0.001, w3[2], px / cw, py / ch]; });
      const sv = [...cs[0], ...cs[1], ...cs[2], ...cs[0], ...cs[2], ...cs[3]]; gl.bindBuffer(gl.ARRAY_BUFFER, R.surf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sv), gl.DYNAMIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, R.tb); draw(R.tex, { b: R.surf, n: 30 }, M4.id(), 5, (pr) => { gl.uniform1i(pr.u.uS, 0); gl.uniform1f(pr.u.uA, 1); gl.uniform1f(pr.u.uSh, 1); gl.uniformMatrix4fv(pr.u.uW, false, M4.id()); }); gl.useProgram(R.tex.p); gl.uniform1f(R.tex.u.uSh, 0);
      gl.bindTexture(gl.TEXTURE_2D, R.t); gl.depthMask(false); draw(R.tex, { b: R.surf, n: 30 }, M4.tr(0, 0.0015, 0), 5, (pr) => { gl.uniform1i(pr.u.uS, 0); gl.uniform1f(pr.u.uA, 1); gl.uniform1f(pr.u.uSh, 1); gl.uniformMatrix4fv(pr.u.uW, false, M4.tr(0, 0.0015, 0)); }); gl.useProgram(R.tex.p); gl.uniform1f(R.tex.u.uSh, 0); gl.depthMask(true);
      }
      /* pièces en volume, avec leur ombre */
      const PCS = D.pieces(E.st) || [], casters = []; VR.cast = casters;
      for (const q of PCS) { const [px, py] = vrB2S(q.u, q.v), w3 = vrS2W(m, px, py), r = q.mt ? q.r : q.r * k, h = q.hb ? q.hb * k : q.h || r * 2, y0 = top + (q.z || 0) * (q.zm ? k : 1), col = [...vrHex(q.c || '#000000'), q.a || 1];
        const W = q.w ? (q.mt ? q.w : q.w * k) : r * 2, Dd = q.d ? (q.mt ? q.d : q.d * k) : r * 2;
        if (q.sh !== false && y0 - top < 0.6) shadow(w3[0], top + 0.003, w3[2], W * 0.6, Dd * 0.6, 0.35 * Math.max(0.2, 1 - (y0 - top) * 2));
        if (q.t === 'shadow') continue;
        if (q.t === 'prism' && q.py === undefined) { const key = q.key; R.cache = R.cache || {}; if (!R.cache[key]) R.cache[key] = vrPrism(gl, q.pts, q.th); lit(R.cache[key], M4.tr(w3[0], top + (q.z || 0), w3[2]), col, q.wd); continue; }
        if (q.py !== undefined) { /* pièce qui pivote autour d'un axe (joueurs de baby-foot autour de leur barre) */
          const M = M4.mul(M4.mul(M4.tr(w3[0], top + q.py, w3[2]), M4.rz(q.rz || 0)), M4.tr(q.ox || 0, q.oy || 0, 0));
          if (q.t === 'prism') { R.cache = R.cache || {}; if (!R.cache[q.key]) R.cache[q.key] = vrPrism(gl, q.pts, q.th); lit(R.cache[q.key], M, col, q.wd); if (q.cast !== false) casters.push([R.cache[q.key], M]); continue; }
          if (q.t === 'sph') { const sy = q.sy || 1, MM = M4.mul(M, M4.sc(r * (q.sx || 1), r * sy, r * (q.sz || 1))); lit(R.M.sph, MM, col); casters.push([R.M.sph, MM]); continue; } else if (q.t === 'cyl') { const MM = M4.mul(M, q.vert ? M4.sc(r, q.h, r) : M4.mul(M4.rx(Math.PI / 2), M4.sc(r, q.h, r))); lit(R.M.cyl, MM, col, q.wd); casters.push([R.M.cyl, MM]); } else { const MM = M4.mul(M, M4.sc(W, q.h, Dd)); lit(R.M.box, MM, col, q.wd); casters.push([R.M.box, MM]); } continue; }
        let M = M4.tr(w3[0], y0, w3[2]); if (q.ry) M = M4.mul(M, M4.ry(q.ry)); if (q.rx) M = M4.mul(M, M4.rx(q.rx));
        if (q.grab !== undefined && VR.rodG && Object.values(VR.rodG).some((g2) => g2.rod === q.grab)) col.splice(0, 3, 1, 0.85, 0.3);
        if (q.t === 'cyl') { const MM = M4.mul(M, M4.sc(r, h, r)); lit(R.M.cyl, MM, col, q.wd); if (q.cast) casters.push([R.M.cyl, MM]); }
        else if (q.t === 'sph') { const sy = q.sy || 1, MM = M4.mul(M, M4.mul(M4.tr(0, r * sy, 0), M4.sc(r, r * sy, r))); lit(R.M.sph, MM, col, q.cork); if (q.cast) casters.push([R.M.sph, MM]); }
        else lit(R.M.box, M4.mul(M, M4.mul(M4.tr(0, h / 2, 0), M4.sc(W, h, Dd))), col, q.wd); }
      if (D.wallH && !D.noCabinet) { const wh = D.wallH, gw = (D.goalW || 0) * k, wc = [...vrHex(D.frame || '#5a3a1e'), 1]; /* bords hauts (baby-foot) avec ouverture des buts */
        for (const sz of [-1, 1]) lit(R.M.box, M4.mul(M4.tr(0, top + wh / 2, m.zc + sz * (m.d / 2 + 0.02)), M4.sc(m.w + 0.08, wh, 0.04)), wc);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const len = (m.d - gw * 2) / 2; lit(R.M.box, M4.mul(M4.tr(sx * (m.w / 2 + 0.02), top + wh / 2, m.zc + sz * (gw + len / 2)), M4.sc(0.04, wh, len)), wc); }
        for (const sx of [-1, 1]) lit(R.M.box, M4.mul(M4.tr(sx * (m.w / 2 + 0.06), top + 0.05, m.zc), M4.sc(0.08, 0.1, gw * 2)), [0.05, 0.05, 0.06, 1]); }
      { const XW = { lit, shadow, mesh: (key, pts, th) => { R.cache = R.cache || {}; return R.cache[key] || (R.cache[key] = vrPrism(gl, pts, th)); }, M: R.M, top, m, casters, quad }; if (D.world) D.world(XW); if (VR.mode === '3d') vrDrawHands(XW); }
      if (D.castShadows && casters.length && !VR.smOn) { /* ombres portées : silhouettes projetées depuis la suspension sur le tapis, sans double assombrissement, bords adoucis */
        const pr = R.col; gl.useProgram(pr.p); gl.enable(gl.STENCIL_TEST); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2);
        const Lc = D.light || [0, top + 1.0, m.zc], hP = top + 0.0012;
        for (const [jx, jz, al] of [[0, 0, 0.2], [0.07, 0.05, 0.1], [-0.07, -0.05, 0.1]]) {
          const L = [Lc[0] + jx, Lc[1], Lc[2] + jz], SM = M4.id(); const dl = L[1] - hP; /* projection sur le plan y = hP depuis la lampe */
          SM[0] = dl; SM[4] = -L[0]; SM[8] = 0; SM[12] = L[0] * hP; SM[1] = 0; SM[5] = -hP; SM[9] = 0; SM[13] = hP * L[1]; SM[2] = 0; SM[6] = -L[2]; SM[10] = dl; SM[14] = L[2] * hP; SM[3] = 0; SM[7] = -1; SM[11] = 0; SM[15] = L[1];
          gl.clear(gl.STENCIL_BUFFER_BIT); gl.stencilFunc(gl.EQUAL, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.uniform4fv(pr.u.uC, [0.02, 0.05, 0.04, al]);
          for (const [mesh, MM] of casters) { gl.uniformMatrix4fv(pr.u.uM, false, M4.mul(VPm, M4.mul(SM, MM))); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); gl.enableVertexAttribArray(pr.pos); gl.vertexAttribPointer(pr.pos, 3, gl.FLOAT, false, 24, 0); gl.drawArrays(gl.TRIANGLES, 0, mesh.n / 6); } }
        gl.disable(gl.STENCIL_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); }
      /* vraies raquettes : tenues par la manette (orientation complète), sinon tournées vers le filet */
      if (D.rackets) for (const q of D.rackets(E.st)) { const [px, py] = vrB2S(q.u, q.v), w3 = vrS2W(m, px, py), G = Object.values(VR.grab || {}).find((x) => x.seat === q.seat && x.mm);
        let Rm, y = top + 0.14;
        if (G) { Rm = new Float32Array(G.mm); Rm[12] = Rm[13] = Rm[14] = 0; y = clamp(top + 0.14 + (G.mm[13] - G.h0[1]), top + 0.03, top + 0.7); }
        else Rm = M4.mul(M4.ry(q.f > 0 ? 0 : Math.PI), M4.rx(-0.5)); /* adversaire : raquette levée face au filet */
        shadow(w3[0], top + 0.003, w3[2], 0.07, 0.07, 0.3 * Math.max(0.2, 1 - (y - top) * 2));
        const B = M4.mul(M4.mul(M4.tr(w3[0], y, w3[2]), Rm), M4.tr(0, -0.03, 0.13)); /* le centre du bois est au point de frappe */
        lit(R.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.0, -0.02), M4.sc(0.024, 0.03, 0.105))), [0.62, 0.4, 0.2, 1]); /* manche */
        lit(R.M.box, M4.mul(B, M4.mul(M4.tr(0, 0.0, -0.02), M4.sc(0.026, 0.012, 0.09))), [0.45, 0.28, 0.14, 1]);
        const blade = (dx, th, col) => lit(R.M.cyl, M4.mul(B, M4.mul(M4.tr(dx, 0.03, -0.155), M4.mul(M4.rz(Math.PI / 2), M4.sc(0.077, th, 0.08)))), col);
        blade(-0.0035, 0.007, [0.85, 0.72, 0.5, 1]); blade(0.0035, 0.004, [0.85, 0.1, 0.12, 1]); blade(-0.0075, 0.004, [0.08, 0.08, 0.1, 1]); }
      /* tableau des scores au fond (plus de vue 2D) */
      if (!R.sc) { R.sc = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.sc); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
      if (VR.fr % 10 === 1 || !VR.scOk) { const sc = vrScoreCanvas(); if (sc) { gl.bindTexture(gl.TEXTURE_2D, R.sc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sc); vrMip(gl); VR.scOk = 1; } }
      if (D.menu && D.menu(E.st)) { const PM = vrPanel(); draw(R.col, R.cube, M4.mul(PM.M, M4.mul(M4.tr(0, 0, -0.02), M4.sc(1.04, 1.06, 0.03))), 3, (pr) => gl.uniform4fv(pr.u.uC, [0.06, 0.06, 0.1, 1])); gl.depthMask(false); quad(R.t, PM.M, 1); gl.depthMask(true); } /* menu du jeu (choix du mode…) : panneau visé au rayon + gâchette */
      gl.depthMask(false); quad(R.sc, D.scoreM ? D.scoreM() : M4.mul(M4.tr(0, top + 1.5, m.zc - m.d / 2 - 0.6), M4.sc(0.8, 0.2, 1)), 1); /* au-dessus de la tête de l'adversaire */ gl.depthMask(true);
    } else {
      if (VR.mode === 'table') { draw(R.col, R.cube, M4.mul(vrPanel(-0.06).M, M4.mul(M4.tr(0, 0, -0.03), M4.sc(1.06, 1.06, 0.04))), 3, (pr) => gl.uniform4fv(pr.u.uC, [0.36, 0.24, 0.16, 1])); const PT = vrPanel(-0.06), c0 = M4.ap(PT.M, [0, -0.5, 0]); draw(R.col, R.cube, M4.mul(M4.tr(c0[0], (VR.fy + c0[1]) / 2, c0[2] + 0.05), M4.sc(0.08, c0[1] - VR.fy, 0.08)), 3, (pr) => gl.uniform4fv(pr.u.uC, [0.3, 0.2, 0.14, 1])); }
      else draw(R.col, R.cube, M4.mul(vrPanel(-0.5).M, M4.mul(M4.tr(0, 0, -0.02), M4.sc(1.04, 1.06, 0.03))), 3, (pr) => gl.uniform4fv(pr.u.uC, [0.06, 0.06, 0.1, 1]));
      /* trois calques : fond, jeu, interface — décalés en profondeur pour le relief */
      const dz = VR.mode === 'table' ? [-0.12, 0, 0.07] : [-1.1, 0, 0.5];
      gl.depthMask(false); quad(R.tb, vrPanel(dz[0]).M, 1); quad(R.t, vrPanel(dz[1]).M, 1); quad(R.tf, vrPanel(dz[2]).M, 1); gl.depthMask(true);
    }
    /* aide sous l'écran */
    gl.bindTexture(gl.TEXTURE_2D, R.help); const HM = VR.mode === 'table' ? M4.mul(M4.tr(0, VR.fy + 0.55, -0.42), M4.mul(M4.rx(-0.5), M4.sc(0.6, 0.117, 1))) : VR.mode === '3d' ? M4.mul(M4.tr(0, VR.fy + 1.55 - P.H / 2 - 0.16, -2.08), M4.sc(1.0, 0.195, 1)) : M4.mul(M4.tr(0, VR.fy + 1.55 - P.H / 2 - 0.28, -2.35), M4.sc(1.6, 0.31, 1));
    const hA = 0; if (hA > 0) draw(R.tex, R.quad, HM, 5, (pr) => { gl.uniform1i(pr.u.uS, 0); gl.uniform1f(pr.u.uA, hA); }); /* l'aide s'efface après 20 s */
    vrConsoleDraw(lit, quad, gl); /* console VR : aide + pause + vraie pièce */
    /* rayons des manettes + curseur */
    for (const H of rays) { if (VR.hideRay && (VR.hideRay === H.hand || VR.hideRay === 'both')) continue;
      const e = V3.add(H.o, H.d, H.t), col = H.on ? (H.down ? [1, 0.85, 0.3, 1] : [0.6, 0.9, 1, 0.9]) : [1, 1, 1, 0.35];
      gl.useProgram(R.col.p); gl.uniformMatrix4fv(R.col.u.uM, false, VPm); gl.uniform4fv(R.col.u.uC, col); gl.bindBuffer(gl.ARRAY_BUFFER, R.line); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...H.o, ...e]), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(R.col.pos); gl.vertexAttribPointer(R.col.pos, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.LINES, 0, 2);
      if (H.on) draw(R.col, R.cube, M4.mul(M4.tr(e[0], e[1], e[2]), M4.sc(0.025, 0.025, 0.025)), 3, (pr) => gl.uniform4fv(pr.u.uC, col));
      if (!VR.noDot) { const pr = R.lit; gl.useProgram(pr.p); const M = M4.mul(M4.tr(H.o[0], H.o[1], H.o[2]), M4.sc(0.022, 0.022, 0.022)); gl.uniformMatrix4fv(pr.u.uM, false, M4.mul(VPm, M)); gl.uniformMatrix4fv(pr.u.uW, false, M); gl.uniform4fv(pr.u.uC, [0.85, 0.9, 1, 1]); gl.bindBuffer(gl.ARRAY_BUFFER, R.M.sph.b); gl.enableVertexAttribArray(pr.pos); gl.vertexAttribPointer(pr.pos, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(pr.nrm); gl.vertexAttribPointer(pr.nrm, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, R.M.sph.n / 6); gl.disableVertexAttribArray(pr.nrm); }
    }
    if (VR.vig > 0.02) { /* confort : la vision se resserre pendant les déplacements au stick */
      if (!R.vigT) { const vc = document.createElement('canvas'); vc.width = vc.height = 256; const x = vc.getContext('2d'), g = x.createRadialGradient(128, 128, 40, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
        R.vigT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.vigT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vc); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
      gl.disable(gl.DEPTH_TEST); quad(R.vigT, M4.mul(view.transform.matrix, M4.mul(M4.tr(0, 0, -0.12), M4.sc(0.5 - VR.vig * 0.12, 0.5 - VR.vig * 0.12, 1))), clamp(VR.vig, 0, 1)); gl.enable(gl.DEPTH_TEST); }
  }
  VR.casters = VR.castN;
}
vrCheck();
