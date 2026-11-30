{
const W=390,H=640,TOP=40,COLS=13,BW=28,BH=14,OX=13,OY=TOP+48,PY=H-46,WALL=TOP+13;
const COL={r:'#ff5a5f',o:'#ff9f1c',y:'#ffd23f',g:'#3ddc97',c:'#2ec4d6',b:'#4d7cfe',p:'#ff7ad9',w:'#f4efe9',s:'#b9c3d0','#':'#e3b322'};
const CK='roygcbpw';
const T=(n,f)=>Array.from({length:n},(_,r)=>Array.from({length:COLS},(_,c)=>f(r,c)).join(''));
const PATS=[
 {name:'Arc-en-ciel',m:T(6,r=>CK[r])},
 {name:'Pyramide',m:T(9,(r,c)=>Math.abs(c-6)<=r*0.75?CK[(r>>1)%8]:'.')},
 {name:'Damier',m:T(9,(r,c)=>(r+c)%2?'.':CK[(c>>1)%8])},
 {name:'Envahisseur',m:["...g.....g...","....g...g....","...ggggggg...","..gg.ggg.gg..",".ggggggggggg.",".g.ggggggg.g.",".g.g.....g.g.","....gg.gg...."]},
 {name:'Diamant',m:T(11,(r,c)=>{const d=Math.abs(r-5)+Math.abs(c-6);return d>5?'.':d==5?'s':CK[d+1]})},
 {name:'Cœur',m:["..rr.....rr..",".rrrr...rrrr.","rrrrrr.rrrrrr","rrrrrppprrrrr","rrrrrppprrrrr",".rrrrrrrrrrr.","..rrrrrrrrr..","...rrrrrrr...","....rrrrr....",".....rrr.....","......r......"]},
 {name:'Cadres',m:T(11,(r,c)=>{const d=Math.min(r,10-r,c,12-c);return d==1?'.':d==3?'s':CK[(d+3)%8]})},
 {name:'Zigzag',m:T(10,(r,c)=>(c+r)%6<3?CK[(r+3)%8]:'.')},
 {name:'Vagues',m:T(11,(r,c)=>Math.abs(r-(5+3.5*Math.sin(c*.62)))<1.6?CK[(c>>1)%8]:'.')},
 {name:'Sourire',m:["....yyyyy....","..yyyyyyyyy..",".yyyyyyyyyyy.",".yyy.yyy.yyy.","yyyy.yyy.yyyy","yyyyyyyyyyyyy","yy.yyyyyyy.yy","yyy.rrrrr.yyy",".yyy.....yyy.","..yyyyyyyyy..","....yyyyy...."]},
 {name:'Forteresse',m:["bbbbbbbbbbbbb","bcccccccccccb","bc.........cb","bc..sssss..cb","bc..swwws..cb","bc..sssss..cb","bc.........cb","#####...#####"]},
 {name:'Croix',m:T(11,(r,c)=>c==6||r==5?'s':(Math.abs(c-6)+Math.abs(r-5))%3==0?CK[(r+c)%8]:'.')},
 {name:'Champignon',m:["....rrrrr....","..rrwwrrrrr..",".rrwwwrrwwrr.","rrrwwrrrwwwrr","rrrrrrrrrwwrr","rwwrrrrrrrrrr",".rwww.....rr.","....wwwww....","....ww.ww....","....wwwww...."]},
 {name:'Chaos',m:T(10,(r,c)=>{const h=Math.sin(r*12.9898+c*78.233)*43758.5453%1;const v=Math.abs(h);return v<.35?'.':v<.47?'s':CK[(r*3+c)%8]})},
];
const NL=PATS.length*3;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const rnd=n=>Math.random()*n|0;

// ---------- settings (stored apart from the saves)
const SET={sfx:70,mus:50,track:'auto',sound:'auto',skin:'classic'};
try{const d=JSON.parse(localStorage.getItem('bdb_settings')||'{}');
  if(d&&typeof d=='object'){for(const k of['sfx','mus'])if(d[k]!=null&&Number.isFinite(+d[k]))SET[k]=Math.max(0,Math.min(100,+d[k]));
    if(['auto','arcade','neon','funk','calme'].includes(d.track))SET.track=d.track;
    if(['auto','retro','soft'].includes(d.sound))SET.sound=d.sound;
    if(['classic','modern'].includes(d.skin))SET.skin=d.skin}}catch(e){}
const saveSet=()=>{try{localStorage.setItem('bdb_settings',JSON.stringify(SET))}catch(e){}};
let SKIN=SET.skin;const MOD=()=>SKIN=='modern';
const soft=()=>SET.sound=='soft'||(SET.sound=='auto'&&SET.skin=='modern');
const ft=sz=>MOD()?'800 '+sz+'px Manrope,system-ui,sans-serif':sz+'px Bungee,sans-serif';
const fb=sz=>MOD()?'600 '+sz+'px Manrope,system-ui,sans-serif':sz+'px "Chakra Petch",sans-serif';
const PAL={classic:COL,modern:{r:'#ef6f6c',o:'#f2a65a',y:'#f0cf65',g:'#5ec8a0',c:'#57b8d9',b:'#6f8ff2',p:'#d08bd8',w:'#e8e4dc',s:'#c3cbd6','#':'#d6b25e'}};
const colOf=t=>PAL[SKIN][t]||'#fff';
function shade(h,a){const n=parseInt(h.slice(1,7),16);let r=n>>16,g=n>>8&255,b=n&255;const t=a>0?255:0,p=Math.abs(a);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}

// ---------- audio: effects + generated music
let ac=null,sfxG=null,musG=null,noiseBuf=null;
const wave=t=>soft()?({square:'triangle',sawtooth:'triangle',triangle:'sine'}[t]||t):t;
function beep(f,d=.06,type='square',v=.06){if(!ac||!sfxG)return;try{const o=ac.createOscillator(),g=ac.createGain(),sf=soft();o.type=wave(type);o.frequency.value=f;g.gain.setValueAtTime(v*(sf?1.6:1),ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d*(sf?1.6:1));o.connect(g).connect(sfxG);o.start();o.stop(ac.currentTime+d*1.7)}catch(e){}}
function initAudio(){
  if(ac){if(ac.state=='suspended')ac.resume().catch(()=>{});return}
  try{ac=new (window.AudioContext||window.webkitAudioContext)();sfxG=ac.createGain();musG=ac.createGain();musG.gain.value=0;sfxG.connect(ac.destination);musG.connect(ac.destination);
    noiseBuf=ac.createBuffer(1,Math.round(ac.sampleRate*.5),ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    levels();if(MUS.want)musPlay(MUS.want,true)}catch(e){ac=null}
}
function levels(){if(!ac)return;sfxG.gain.value=(SET.sfx/100)**1.5;musG.gain.setTargetAtTime(((SET.mus/100)**1.5)*.55*(G.paused?.35:1),ac.currentTime,.08)}
const fanfare=()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.12,'square',.05),i*110));
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})});

const CH={m:[0,3,7,12],M:[0,4,7,12],m7:[0,3,7,10],M7:[0,4,7,11],'7':[0,4,7,10]};
const TRACKS={
  arcade:{name:'Arcade',bpm:148,key:57,sc:[0,3,5,7,10],ch:[[0,'m'],[-4,'M'],[3,'M'],[-2,'M']],k:'x...x...x...x...',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',b:'x.x.o.x.x.x.o.x.',a:'0.2.4.2.0.2.4.2.',l:'x.x.xx.x..x.x.x.',w:{l:'square',b:'triangle',a:'square'},lead:'always',seed:11},
  neon:{name:'Néon',bpm:108,key:50,sc:[0,3,5,7,10],ch:[[0,'m'],[-4,'M'],[5,'m'],[7,'M']],k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.',b:'xoxoxoxoxoxoxoxo',a:'0124210401242104',l:'x...x.x...x.x...',w:{l:'sawtooth',b:'sawtooth',a:'triangle'},lead:'half',seed:23},
  funk:{name:'Groove',bpm:116,key:52,sc:[0,3,5,7,10],ch:[[0,'m7'],[5,'7'],[0,'m7'],[7,'m7']],k:'x..x..x...x..x..',s:'....x..x....x...',h:'xxxxxxxxxxxxxxxx',b:'x..x.ox..x.5.x.o',a:'..c...c...c..c..',l:'x..x..x.x...x...',w:{l:'square',b:'sawtooth',a:'square'},lead:'half',seed:37},
  calme:{name:'Rêverie',bpm:76,key:60,sc:[0,2,4,7,9],ch:[[0,'M7'],[-3,'m7'],[-7,'M7'],[-5,'7']],k:'................',s:'................',h:'........x.......',b:'x.......5.......',a:'0.1.2.3.4.3.2.1.',l:'x.......x...x...',w:{l:'triangle',b:'sine',a:'triangle'},lead:'half',seed:5}
};
const MUS={cur:null,want:null,step:0,next:0,timer:null,mel:{}};
const trackFor=level=>SET.track=='auto'?['arcade','neon','funk'][level%3]:SET.track;
function musPlay(name,force){MUS.want=name;if(!ac)return;if(MUS.cur===name&&!force)return;MUS.cur=name;MUS.step=0;MUS.next=ac.currentTime+.08;if(!MUS.timer)MUS.timer=setInterval(musTick,25)}
function musTick(){
  if(!ac||!MUS.cur||ac.state!='running')return;
  const tr=TRACKS[MUS.cur],d=60/tr.bpm/4;if(MUS.next<ac.currentTime)MUS.next=ac.currentTime+.03;
  try{while(MUS.next<ac.currentTime+.15){if(SET.mus>0)stepMus(tr,MUS.step,MUS.next,d);MUS.next+=d;MUS.step++}}catch(e){}
}
const mf=n=>440*2**((n-69)/12);
function note(type,n,t,len,vol,cut){
  const o=ac.createOscillator(),g=ac.createGain(),sf=soft();o.type=wave(type);o.frequency.value=mf(n);let out=o;
  if(cut||sf){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut||1800;o.connect(f);out=f}
  const a=sf?.025:.005;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setTargetAtTime(0,t+len*.6,len*.35+.01);
  out.connect(g).connect(musG);o.start(t);o.stop(t+len+.5);
}
function drum(kind,t,v=1){
  const sf=soft();
  if(kind=='k'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(sf?110:150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.55*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(musG);o.start(t);o.stop(t+.22);return}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;
  f.type=kind=='h'?'highpass':'bandpass';f.frequency.value=kind=='h'?7000:(sf?1200:1800);
  const len=kind=='h'?.04:.14,vol=(kind=='h'?.11:.28)*v*(sf?.55:1);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(musG);s.start(t);s.stop(t+len+.02);
}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function melody(name,tr,p){
  const key=name+p;if(MUS.mel[key])return MUS.mel[key];
  const r=rng(tr.seed*97+p),[root,q]=tr.ch[p%tr.ch.length],ct=CH[q],S2=[];
  for(let o=0;o<2;o++)for(const x of tr.sc)S2.push(tr.key+12+x+12*o);
  let cur=S2[3];const out=[];
  for(let s=0;s<16;s++){
    if(tr.l[s]!='x'){out.push(null);continue}
    if(s%4==0){const pc=((root+ct[r()*3|0])%12+12)%12;let n=tr.key+12+pc;if(Math.abs(n+12-cur)<Math.abs(n-cur))n+=12;cur=n}
    else{let i=0,bd=99;S2.forEach((n,j)=>{if(Math.abs(n-cur)<bd){bd=Math.abs(n-cur);i=j}});i=Math.max(0,Math.min(S2.length-1,i+[-2,-1,1,1,2][r()*5|0]));cur=S2[i]}
    out.push(cur);
  }
  return MUS.mel[key]=out;
}
function stepMus(tr,step,t,d){
  const bar=step>>4,s=step&15,[root,q]=tr.ch[bar%tr.ch.length],ct=CH[q];
  if(tr.k[s]=='x')drum('k',t);if(tr.s[s]=='x')drum('s',t);if(tr.h[s]=='x')drum('h',t,s%4==0?1:.6);
  const bc=tr.b[s];if(bc!='.')note(tr.w.b,tr.key-12+root+(bc=='o'?12:bc=='5'?7:0),t,d*1.6,.2,tr.w.b=='sawtooth'?(soft()?500:900):0);
  const a=tr.a[s];
  if(a=='c'){for(const x of ct.slice(0,3))note(tr.w.a,tr.key+12+root+x,t,d*1.3,.045)}
  else if(a!='.'){const i=+a,iv=i<4?ct[i]:12+ct[i-4];note(tr.w.a,tr.key+12+root+iv,t,d*.9,.045,soft()?1400:0)}
  if(tr.lead=='always'||((bar>>2)&1)){const mel=melody(MUS.cur,tr,bar%8),n=mel[s];
    if(n!=null){let len=1;while(s+len<16&&mel[s+len]==null&&len<4)len++;note(tr.w.l,n,t,d*len*.9,.07,tr.w.l=='sawtooth'?2200:0)}}
}

// ---------- saves (same keys as earlier versions: progress is kept)
let best=0,maxL=0,DB={cur:-1,slots:[null,null,null,null,null]};
function readDB(d){if(d&&Array.isArray(d.slots))return{cur:Number.isInteger(d.cur)?d.cur:-1,slots:[0,1,2,3,4].map(i=>{const s=d.slots[i];return s&&typeof s=='object'?{name:String(s.name||('Joueur '+(i+1))).slice(0,12),best:Math.max(0,+s.best||0),maxL:Math.max(0,Math.min(NL-1,+s.maxL||0))}:null})};return null}
try{
  const raw=localStorage.getItem('bdb_slots');
  if(raw){const d=readDB(JSON.parse(raw));if(d)DB=d}
  else{const ob=+localStorage.getItem('bdb_best')||0,om=+localStorage.getItem('bdb_max')||0;
    if(ob||om){DB.slots[0]={name:'Joueur 1',best:ob,maxL:om};DB.cur=0}}
}catch(e){}
function persist(){try{localStorage.setItem('bdb_slots',JSON.stringify(DB))}catch(e){}}
function useSlot(i){DB.cur=i;const sl=DB.slots[i];best=sl?sl.best||0:0;maxL=sl?sl.maxL||0:0;persist()}
const save=()=>{const sl=DB.slots[DB.cur];if(sl){sl.best=Math.max(sl.best||0,best);sl.maxL=Math.max(sl.maxL||0,maxL)}persist()};
if(DB.cur>=0&&DB.slots[DB.cur])useSlot(DB.cur);else DB.cur=-1;
const myName=()=>DB.cur>=0&&DB.slots[DB.cur]?DB.slots[DB.cur].name:'Joueur';
const exportCode=()=>'BDB1:'+btoa(unescape(encodeURIComponent(JSON.stringify(DB))));
function importCode(t){try{t=String(t).trim();if(!t.startsWith('BDB1:'))return null;return readDB(JSON.parse(decodeURIComponent(escape(atob(t.slice(5))))))}catch(e){return null}}

// ---------- bonus & malus
const CAPS={E:['#4d7cfe','Raquette élargie'],M:['#3ddc97','Multi-balles'],S:['#ff9f1c','Balle ralentie'],L:['#ff5a5f','Tir simple'],D:['#ffd23f','Tir double'],C:['#2ec4d6','Raquette collante'],P:['#ff7ad9','Vie en plus'],N:['#6d6478','Malus : raquette rétrécie'],F:['#b0305a','Malus : balle accélérée']};
function icon(g,k,x,y){
  g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=2.2;g.shadowColor='#0009';g.shadowBlur=2;g.beginPath();
  if(k=='E'){g.moveTo(-8,0);g.lineTo(8,0);g.moveTo(-5,-3.5);g.lineTo(-8.5,0);g.lineTo(-5,3.5);g.moveTo(5,-3.5);g.lineTo(8.5,0);g.lineTo(5,3.5);g.stroke()}
  else if(k=='N'){g.moveTo(-9,0);g.lineTo(-2,0);g.moveTo(-5,-3.5);g.lineTo(-1.5,0);g.lineTo(-5,3.5);g.moveTo(9,0);g.lineTo(2,0);g.moveTo(5,-3.5);g.lineTo(1.5,0);g.lineTo(5,3.5);g.stroke()}
  else if(k=='F'){g.moveTo(-6,-5);g.lineTo(-1,0);g.lineTo(-6,5);g.moveTo(1,-5);g.lineTo(6,0);g.lineTo(1,5);g.stroke()}
  else if(k=='M'){for(const[a,b]of[[-6,2],[0,-3],[6,2]]){g.moveTo(a+2.8,b);g.arc(a,b,2.8,0,7)}g.fill()}
  else if(k=='S'){g.moveTo(-4.5,-5);g.lineTo(4.5,-5);g.lineTo(-4.5,5);g.lineTo(4.5,5);g.closePath();g.stroke()}
  else if(k=='L'){g.moveTo(1,-6);g.lineTo(-2.5,0.5);g.lineTo(1.5,0.5);g.lineTo(-1,6);g.stroke()}
  else if(k=='D'){for(const o of[-4.5,4.5]){g.moveTo(o+1,-6);g.lineTo(o-2.5,0.5);g.lineTo(o+1.5,0.5);g.lineTo(o-1,6)}g.stroke()}
  else if(k=='C'){g.lineWidth=3;g.moveTo(-5,-5);g.lineTo(-5,0);g.arc(0,0,5,Math.PI,0,true);g.lineTo(5,-5);g.stroke()}
  else if(k=='P'){g.moveTo(0,5.5);g.bezierCurveTo(-9,-1,-4,-8,0,-3);g.bezierCurveTo(4,-8,9,-1,0,5.5);g.fill()}
  g.restore();
}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};

// ---------- levels
function mkBrick(c,r,t,hp,max){return{id:r*COLS+c,c,r,x:OX+c*BW,y:OY+r*BH,w:BW-2,h:BH-2,t,hp,max:max||hp,hit:0}}
function buildLevel(i){
  const p=PATS[i%PATS.length],tier=Math.floor(i/PATS.length);
  let m=p.m.slice();if(tier>=1)m=['.'.repeat(COLS)].concat(m);
  if(tier==2)m=m.map(s=>s.split('').reverse().join(''));
  const hpS=2+tier,out=[];
  m.forEach((row,r)=>[...row].forEach((ch,c)=>{
    if(ch=='.')return;let t=ch;
    if(CK.includes(t)){t=CK[(CK.indexOf(t)+tier*2)%8];if(tier>=1&&(r*5+c)%7==0)t='s';if(tier>=2&&(r*7+c*3)%17==0&&r<m.length-1)t='#'}
    out.push(mkBrick(c,r,t,t=='s'?hpS:t=='#'?1e9:1));
  }));
  return out;
}
const encode=bs=>bs.map(b=>String.fromCharCode(97+b.c)+String.fromCharCode(97+b.r)+b.t+Math.min(9,b.hp)).join('');
function decode(k){const out=[];k=String(k||'');for(let i=0;i+3<k.length;i+=4){const c=k.charCodeAt(i)-97,r=k.charCodeAt(i+1)-97,t=k[i+2],hp=+k[i+3]||1;if(c>=0&&c<COLS&&r>=0&&r<30&&COL[t])out.push(mkBrick(c,r,t,t=='#'?1e9:hp,t=='s'?Math.max(hp,2):hp))}return out}

// ---------- a playfield
class Field{
  constructor(name){this.name=name;this.on=()=>{};this.extra='';this.infinite=false;this.score=0;this.lives=3;this.level=0;this.px=W/2;this.pw=64;this.clearAll();this.state='idle'}
  clearAll(){this.bricks=[];this.balls=[];this.caps=[];this.shots=[];this.parts=[];this.fx={};this.combo=0;this.msg='';this.msgT=0;this.flash=0;this.banner='';this.cleared=false;this.recent={}}
  load(level,keep){this.level=level;if(!keep){this.score=0;this.lives=3}if(this.lives<0)this.lives=0;this.clearAll();this.pw=64;this.bricks=buildLevel(level);this.total=this.remaining()||1;this.serve()}
  countdown(level,keep){this.load(level,keep);this.state='count';this.count=3}
  remaining(){let n=0;for(const b of this.bricks)if(b.t!='#')n++;return n}
  progress(){return Math.max(0,Math.min(1,1-this.remaining()/this.total))}
  base(){return Math.min(300+this.level*5,470)}
  serve(){this.balls=[{x:this.px,y:PY-7,vx:0,vy:0,r:6,stuck:true,off:0,sp:this.base()}];this.state='serve';this.serveT=0}
  launch(b,a){a=a??(-.35+Math.random()*.7);b.stuck=false;b.vx=b.sp*Math.sin(a);b.vy=-b.sp*Math.cos(a);beep(520,.05)}
  tap(){if(this.state=='serve'){this.state='play';this.launch(this.balls[0])}else if(this.state=='play')this.balls.forEach(b=>{if(b.stuck)this.launch(b,b.off/(this.pw/2))})}
  say(t){this.msg=t;this.msgT=1.8}
  addParts(br){const c=colOf(br.t);for(let i=0;i<8;i++)this.parts.push({x:br.x+br.w/2,y:br.y+br.h/2,vx:(Math.random()-.5)*220,vy:(Math.random()-.7)*200,l:.6,c})}
  hit(br,remote){
    if(br.t=='#'){br.hit=.15;if(!remote)beep(180,.05,'triangle');return}
    br.hp--;br.hit=.15;
    if(!remote){this.on('hit',br.id);this.recent[br.id]=performance.now()}
    if(br.hp>0){if(!remote){beep(300+br.hp*60,.05,'triangle');this.score+=10}return}
    br.dead=true;this.addParts(br);
    if(!remote){beep(660+Math.random()*300,.05);this.score+=br.t=='s'?50*br.max:50+this.level*2;
      if(Math.random()<.15&&this.caps.length<3){const ks='EEEMMMSSLLDDCCP';this.caps.push({x:br.x+br.w/2,y:br.y,k:ks[rnd(ks.length)]})}
      this.combo++;this.on('break',this.combo)}
    this.bricks=this.bricks.filter(b=>!b.dead);
    this.checkClear();
  }
  checkClear(){if(!this.cleared&&this.state!='idle'&&!this.remaining()){this.cleared=true;this.state='done';this.balls=[];this.on('clear')}}
  applyHit(id){const br=this.bricks.find(b=>b.id==id);if(br)this.hit(br,true)}
  applySync(k){const now=performance.now(),fresh=decode(k),map={};fresh.forEach(b=>map[b.id]=b);
    const keep=this.bricks.filter(b=>{const f=map[b.id];if(!f)return false;if(now-(this.recent[b.id]||0)>1200)b.hp=Math.min(b.hp,f.hp);delete map[b.id];return true});
    for(const id in map)if(now-(this.recent[id]||0)>1200)keep.push(map[id]);
    this.bricks=keep;this.checkClear()}
  bonus(k,remote){
    if(!remote){beep(880,.1,'sine',.08);this.score+=100;this.on('cap',k)}
    if(k=='E')this.fx.E=15;if(k=='S')this.fx.S=10;if(k=='C')this.fx.C=15;if(k=='P')this.lives++;
    if(k=='L'){delete this.fx.D;this.fx.L=10}if(k=='D'){delete this.fx.L;this.fx.D=10}
    if(k=='M'&&this.state=='play'&&this.balls.length){const src=this.balls.find(b=>!b.stuck)||this.balls[0];if(src.stuck)this.launch(src);const add=[];
      for(const a of[-.45,.45]){if(this.balls.length+add.length>=8)break;const c=Math.cos(a),s=Math.sin(a);add.push({...src,tr:[],vx:src.vx*c-src.vy*s,vy:src.vx*s+src.vy*c,stuck:false})}
      this.balls.push(...add)}
    if(remote)this.say('Bonus de ton équipier !');
  }
  attack(k){
    beep(140,.25,'sawtooth',.06);this.flash=.25;
    if(k=='N'){this.fx.N=8;this.say('Malus : raquette rétrécie !')}
    else if(k=='F'){this.fx.F=8;this.say('Malus : balle accélérée !')}
    else if(k=='silver'){const cs=this.bricks.filter(b=>CK.includes(b.t));for(let i=0;i<5&&cs.length;i++){const b=cs.splice(rnd(cs.length),1)[0];b.t='s';b.hp=b.max=2}this.say('Malus : briques blindées !')}
    else{let low=0;for(const b of this.bricks)low=Math.max(low,b.y+b.h);
      if(low<PY-170)this.bricks.forEach(b=>{b.r++;b.y+=BH;b.id=b.r*COLS+b.c});
      const used=new Set(this.bricks.filter(b=>b.r==0).map(b=>b.c));let n=0;
      for(let c=0;c<COLS;c++)if(!used.has(c)&&Math.random()<.75){this.bricks.push(mkBrick(c,0,CK[rnd(8)],1));n++}
      this.total+=n;this.say('Malus : rangée de briques !')}
  }
  lose(){
    beep(160,.35,'sawtooth',.07);this.flash=.4;this.fx={};this.caps=[];this.shots=[];this.combo=0;this.balls=[];
    if(this.infinite){this.state='respawn';this.respawn=2;return}
    this.lives--;if(this.lives<0){this.lives=-1;this.state='out';this.on('out');return}
    this.serve();
  }
  norm(b){const sp=b.sp*(this.fx.S?.7:1)*(this.fx.F?1.3:1),m=Math.hypot(b.vx,b.vy)||1;b.vx=b.vx/m*sp;b.vy=b.vy/m*sp;
    if(Math.abs(b.vy)<sp*.3){b.vy=Math.sign(b.vy||-1)*sp*.3;const m2=Math.hypot(b.vx,b.vy);b.vx=b.vx/m2*sp;b.vy=b.vy/m2*sp}}
  update(dt,kl,kr){
    for(const k in this.fx){this.fx[k]-=dt;if(this.fx[k]<=0)delete this.fx[k]}
    const tw=64*(this.fx.E?1.5:1)*(this.fx.N?.62:1);this.pw+=(tw-this.pw)*Math.min(1,dt*10);
    if(kl)this.px-=420*dt;if(kr)this.px+=420*dt;
    this.px=Math.max(OX+this.pw/2-4,Math.min(W-OX-this.pw/2+4,this.px));
    this.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.l-=dt});this.parts=this.parts.filter(p=>p.l>0);
    this.bricks.forEach(b=>b.hit=Math.max(0,b.hit-dt));this.flash=Math.max(0,this.flash-dt);this.msgT=Math.max(0,this.msgT-dt);
    if(this.state=='count'){const c0=Math.ceil(this.count);this.count-=dt;if(Math.ceil(this.count)!=c0)beep(this.count<=0?880:440,.08);if(this.count<=0)this.state='serve';
      const b=this.balls[0];if(b){b.x=this.px;b.y=PY-b.r-1}return}
    if(this.state=='respawn'){this.respawn-=dt;if(this.respawn<=0)this.serve();return}
    if(this.state=='serve'){const b=this.balls[0];b.x=this.px;b.y=PY-b.r-1;this.serveT+=dt;if(this.serveT>5)this.tap();return}
    if(this.state!='play')return;
    if(this.fx.L||this.fx.D){this.shotT-=dt;if(this.shotT<=0){if(this.fx.D){this.shotT=.32;this.shots.push({x:this.px-this.pw/2+6,y:PY-4},{x:this.px+this.pw/2-6,y:PY-4})}else{this.shotT=.26;this.shots.push({x:this.px,y:PY-4})}beep(1200,.03,'square',.03)}}
    for(const s of this.shots){s.y-=640*dt;for(const br of this.bricks)if(s.x>br.x&&s.x<br.x+br.w&&s.y<br.y+br.h&&s.y>br.y){s.dead=true;this.hit(br);break}if(s.y<WALL)s.dead=true}
    this.shots=this.shots.filter(s=>!s.dead);if(this.state!='play')return;
    for(const c of this.caps){c.y+=130*dt;if(c.y+9>PY&&c.y-9<PY+12&&Math.abs(c.x-this.px)<this.pw/2+17){c.dead=true;this.bonus(c.k)}if(c.y>H)c.dead=true}
    this.caps=this.caps.filter(c=>!c.dead);
    for(const b of this.balls){
      if(b.stuck){b.x=this.px+b.off;b.y=PY-b.r-1;b.st=(b.st||0)+dt;if(b.st>2.5)this.launch(b,b.off/(this.pw/2));continue}
      b.sp=Math.min(b.sp+3*dt,this.base()+120);this.norm(b);(b.tr||(b.tr=[])).push([b.x,b.y]);if(b.tr.length>7)b.tr.shift();
      const n=Math.ceil(Math.hypot(b.vx,b.vy)*dt/3),h=dt/n;
      for(let k=0;k<n&&!b.out;k++){
        b.x+=b.vx*h;b.y+=b.vy*h;
        if(b.x<OX-6+b.r){b.x=OX-6+b.r;b.vx=Math.abs(b.vx);beep(240,.02,'triangle',.03)}
        if(b.x>W-OX+6-b.r){b.x=W-OX+6-b.r;b.vx=-Math.abs(b.vx);beep(240,.02,'triangle',.03)}
        if(b.y<WALL+b.r){b.y=WALL+b.r;b.vy=Math.abs(b.vy);beep(240,.02,'triangle',.03)}
        if(b.vy>0&&b.y+b.r>=PY&&b.y-b.r<PY+12&&Math.abs(b.x-this.px)<this.pw/2+b.r){
          const hp=Math.max(-1,Math.min(1,(b.x-this.px)/(this.pw/2))),a=hp*1.05;
          b.vx=Math.sin(a);b.vy=-Math.cos(a);this.norm(b);b.y=PY-b.r;beep(400,.04);this.combo=0;
          if(this.fx.C){b.stuck=true;b.off=b.x-this.px;b.st=0;break}
        }
        if(b.y>H+10){b.out=true;break}
        for(const br of this.bricks){
          const cx=Math.max(br.x,Math.min(b.x,br.x+br.w)),cy=Math.max(br.y,Math.min(b.y,br.y+br.h)),dx=b.x-cx,dy=b.y-cy;
          if(dx*dx+dy*dy<b.r*b.r){
            if(Math.abs(dx)>Math.abs(dy)){const s=dx?Math.sign(dx):-Math.sign(b.vx);b.vx=Math.abs(b.vx)*s;b.x=cx+s*(b.r+.1)}
            else{const s=dy?Math.sign(dy):-Math.sign(b.vy);b.vy=Math.abs(b.vy)*s;b.y=cy+s*(b.r+.1)}
            this.hit(br);break;
          }
        }
        if(this.state!='play')return;
      }
    }
    this.balls=this.balls.filter(b=>!b.out);
    if(!this.balls.length)this.lose();
  }
  draw(g,s,ghosts){
    const m=MOD(),now=performance.now();
    g.drawImage(bgFor(s),0,0,W,H);
    if(m){g.fillStyle='rgba(255,255,255,.08)';g.fillRect(12,TOP+4,W-24,1)}else{g.fillStyle='#00000059';g.fillRect(0,0,W,TOP+6)}
    g.textAlign='left';g.fillStyle=m?'#f3f1ec':'#fff3e6';g.font=m?ft(14):ft(14);g.fillText(this.name.slice(0,12),12,18);
    g.font=fb(12);g.fillStyle=m?'#a7adb8':'#d9b9a8';g.fillText('Niveau '+(this.level+1)+'/'+NL,12,34);
    g.textAlign='right';g.font=ft(m?19:16);g.fillStyle=m?'#f3f1ec':'#e7b54a';g.fillText(String(this.score),W-58,m?20:19);
    if(this.infinite||this.lives<0){g.font=ft(13);g.fillStyle=m?'#ff8a7a':'#ff5a5f';g.fillText(this.infinite?'∞':'–',W-58,35)}
    else if(m){const n=Math.min(6,this.lives+1);for(let i=0;i<n;i++)heart(g,W-63-i*13,30,'#ff8a7a')}
    else{g.font=ft(13);g.fillStyle='#ff5a5f';g.fillText('♥'.repeat(Math.min(6,this.lives+1)),W-58,35)}
    if(this.extra){g.textAlign='center';g.font=m?fb(13):ft(13);g.fillStyle=m?'#7cdbd5':'#3ddc97';g.fillText(this.extra,W/2-8,35)}
    g.textAlign='center';g.fillStyle=m?'rgba(243,241,236,.4)':'#ffffff55';g.font=fb(m?11:12);
    if(this.state!='idle'){const nm=PATS[this.level%PATS.length].name,st=this.level>=PATS.length?'  '+'★'.repeat(Math.floor(this.level/PATS.length)):'';g.fillText((m?nm:nm.toUpperCase())+st,W/2,OY-12)}
    for(const b of this.bricks){
      g.drawImage(brickSprite(b.t,s),b.x-3,b.y-3,b.w+6,b.h+6);
      if(b.t=='s'&&b.hp<b.max){g.strokeStyle=m?'rgba(40,48,60,.6)':'#33333399';g.lineWidth=m?.8:1;g.beginPath();g.moveTo(b.x+6,b.y+2);g.lineTo(b.x+12,b.y+7);g.lineTo(b.x+9,b.y+b.h-1);if(b.max-b.hp>1){g.moveTo(b.x+12,b.y+7);g.lineTo(b.x+19,b.y+5)}g.stroke()}
      if(b.hit){g.fillStyle=`rgba(255,255,255,${b.hit*4})`;rr(g,b.x,b.y,b.w,b.h,m?4:3);g.fill()}
    }
    if(m){g.save();g.globalCompositeOperation='lighter';for(const p of this.parts){const a=Math.max(0,p.l/.6);g.globalAlpha=a*.85;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,.8+2.4*a,0,7);g.fill()}g.restore()}
    else{for(const p of this.parts){g.globalAlpha=Math.max(0,p.l/.6);g.fillStyle=p.c;g.fillRect(p.x-2,p.y-2,4,4)}g.globalAlpha=1}
    for(const c of this.caps){const col=CAPS[c.k][0];g.save();g.translate(c.x,c.y);
      if(m){g.translate(0,Math.sin(now/180+c.x)*1.2);g.shadowColor=col;g.shadowBlur=12;const gr=g.createLinearGradient(0,-9,0,9);gr.addColorStop(0,shade(col,.3));gr.addColorStop(1,shade(col,-.25));g.fillStyle=gr;rr(g,-17,-9,34,18,9);g.fill();g.shadowBlur=0;g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(-10,-7.3);g.lineTo(10,-7.3);g.stroke()}
      else{const pu=1+.06*Math.sin(now/120);g.scale(pu,pu);g.fillStyle=col+'55';rr(g,-21,-13,42,26,13);g.fill();g.fillStyle='#1a0610';rr(g,-18,-10,36,20,10);g.fill();g.fillStyle=col;rr(g,-17,-9,34,18,9);g.fill();g.fillStyle='#0000003a';g.fillRect(-12,4,24,3)}
      icon(g,c.k,0,0);g.restore()}
    if(m){g.save();g.shadowColor='#ff8a7a';g.shadowBlur=8;g.fillStyle='#ffd6cf';for(const sh of this.shots){rr(g,sh.x-1.2,sh.y-9,2.4,12,1.2);g.fill()}g.restore()}
    else{g.fillStyle='#ff5a5f';for(const sh of this.shots)g.fillRect(sh.x-1.5,sh.y-8,3,10)}
    if(this.state!='out'&&this.state!='idle'){
      const x=this.px-this.pw/2,pw=this.pw;
      const acc=this.fx.L||this.fx.D?(m?'#ff8a7a':'#ff5a5f'):this.fx.C?(m?'#7cdbd5':'#2ec4d6'):this.fx.N?(m?'#8b8f99':'#6d6478'):(m?'#7cdbd5':'#e7b54a');
      if(m){g.save();g.shadowColor=acc+'99';g.shadowBlur=16;g.shadowOffsetY=2;const gr=g.createLinearGradient(0,PY,0,PY+12);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#d4dbe3');gr.addColorStop(1,'#8e99a7');g.fillStyle=gr;rr(g,x,PY,pw,12,6);g.fill();g.restore();
        g.fillStyle=acc;rr(g,x+3,PY+3,9,6,3);g.fill();rr(g,x+pw-12,PY+3,9,6,3);g.fill();g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x+14,PY+1.6,Math.max(0,pw-28),1.2)}
      else{g.fillStyle='#0006';rr(g,x+2,PY+4,pw,12,6);g.fill();const gr=g.createLinearGradient(0,PY,0,PY+12);gr.addColorStop(0,'#f4efe9');gr.addColorStop(1,'#9aa3ad');
        g.fillStyle=gr;rr(g,x,PY,pw,12,6);g.fill();g.fillStyle=acc;rr(g,x,PY,12,12,6);g.fill();rr(g,x+pw-12,PY,12,12,6);g.fill();g.fillStyle='#ffffffaa';g.fillRect(x+14,PY+2,Math.max(0,pw-28),2)}
    }
    if(ghosts)for(const[x,y]of ghosts){g.fillStyle=m?'rgba(124,219,213,.3)':'#2ec4d655';g.beginPath();g.arc(+x||0,+y||0,7,0,7);g.fill();g.strokeStyle=m?'#7cdbd5':'#2ec4d6';g.lineWidth=1.5;g.stroke()}
    for(const b of this.balls){
      if(m){if(b.tr&&!b.stuck)b.tr.forEach((p,i)=>{const a=(i+1)/b.tr.length;g.fillStyle=`rgba(190,240,236,${a*.2})`;g.beginPath();g.arc(p[0],p[1],b.r*a,0,7);g.fill()});
        const F=this.fx.F,gl=g.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r+9);gl.addColorStop(0,F?'rgba(255,160,160,.45)':'rgba(190,240,236,.42)');gl.addColorStop(1,'rgba(190,240,236,0)');g.fillStyle=gl;g.beginPath();g.arc(b.x,b.y,b.r+9,0,7);g.fill();
        const bg=g.createRadialGradient(b.x-2,b.y-2,.5,b.x,b.y,b.r);bg.addColorStop(0,'#ffffff');bg.addColorStop(.6,F?'#ffd2d2':'#e3f1f3');bg.addColorStop(1,F?'#d98c95':'#93aab6');g.fillStyle=bg;g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}
      else{g.fillStyle='#ffffff30';g.beginPath();g.arc(b.x,b.y,b.r+4,0,7);g.fill();g.fillStyle=this.fx.F?'#ffb3c6':'#fff';g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill();g.fillStyle='#e7b54a';g.beginPath();g.arc(b.x+1.5,b.y+1.5,b.r*.45,0,7);g.fill()}
    }
    let ex=OX;g.textAlign='center';
    for(const k in this.fx){const col=CAPS[k][0];
      if(m){g.fillStyle='rgba(255,255,255,.09)';rr(g,ex,H-25,52,20,10);g.fill();g.fillStyle=col;g.beginPath();g.arc(ex+11,H-15,7.5,0,7);g.fill();g.save();g.translate(ex+11,H-15);g.scale(.62,.62);icon(g,k,0,0);g.restore();g.fillStyle='#f3f1ec';g.font=fb(12);g.fillText(Math.ceil(this.fx[k]),ex+35,H-10.5);ex+=58}
      else{g.fillStyle=col;rr(g,ex,H-22,46,18,9);g.fill();g.save();g.translate(ex+12,H-13);g.scale(.75,.75);icon(g,k,0,0);g.restore();g.fillStyle='#111';g.font=ft(12);g.fillText(Math.ceil(this.fx[k]),ex+32,H-8);ex+=52}
    }
    const MC={'#e7b54a':'#7cdbd5','#ff5a5f':'#ff8a7a','#ffd23f':'#f0cf65','#fff3e6':'#f3f1ec'};
    const big=(t,y,sz=22,c='#fff3e6')=>{g.font=ft(sz);
      if(m){if(t===t.toUpperCase()&&/[A-Z]/.test(t))t=t.charAt(0)+t.slice(1).toLowerCase();g.save();g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=14;g.fillStyle=MC[c]||c;g.fillText(t,W/2,y);g.restore()}
      else{g.lineWidth=5;g.strokeStyle='#14040bcc';g.strokeText(t,W/2,y);g.fillStyle=c;g.fillText(t,W/2,y)}};
    if(this.state=='count')big(String(Math.max(1,Math.ceil(this.count))),H*.62,64,'#e7b54a');
    if(this.state=='serve'){g.globalAlpha=.6+.4*Math.sin(now/200);big('TOUCHEZ POUR LANCER',PY-60,m?17:15);g.globalAlpha=1}
    if(this.state=='respawn')big('Retour dans '+Math.ceil(this.respawn),H*.62,20);
    if(this.state=='out')big(this.banner||'ÉLIMINÉ',H*.62,26,'#ff5a5f');
    if(this.state=='done'&&this.banner)big(this.banner,H*.62,26,'#e7b54a');
    if(this.msgT){g.globalAlpha=Math.min(1,this.msgT*2);big(this.msg,H*.72,15,'#ffd23f');g.globalAlpha=1}
    if(this.flash){g.fillStyle=`rgba(255,60,80,${this.flash*(m?.35:.6)})`;g.fillRect(0,0,W,H)}
  }
}
function heart(g,x,y,col){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,4.5);g.bezierCurveTo(-7.5,-1,-3.5,-7.5,0,-3);g.bezierCurveTo(3.5,-7.5,7.5,-1,0,4.5);g.fillStyle=col;g.fill();g.restore()}
const spr={};
function brickSprite(t,s){
  const key=SKIN+t+Math.round(s*dpr*100);if(spr[key])return spr[key];
  const P=3,w=BW-2,h=BH-2,c=document.createElement('canvas');c.width=Math.max(1,Math.ceil((w+2*P)*s*dpr));c.height=Math.max(1,Math.ceil((h+2*P)*s*dpr));
  const g=c.getContext('2d');g.scale(c.width/(w+2*P),c.height/(h+2*P));g.translate(P,P);const col=colOf(t);
  if(MOD()){
    g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=3;g.shadowOffsetY=1.2;
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,shade(col,.3));gr.addColorStop(.55,col);gr.addColorStop(1,shade(col,-.25));g.fillStyle=gr;rr(g,0,0,w,h,4);g.fill();g.restore();
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=.8;g.beginPath();g.moveTo(3,1);g.lineTo(w-3,1);g.stroke();
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.6;rr(g,.3,.3,w-.6,h-.6,4);g.stroke();
    if(t=='#'||t=='s'){g.save();rr(g,0,0,w,h,4);g.clip();g.fillStyle=t=='#'?'rgba(255,255,255,.4)':'rgba(255,255,255,.28)';g.beginPath();g.moveTo(w*.55,0);g.lineTo(w*.72,0);g.lineTo(w*.47,h);g.lineTo(w*.3,h);g.fill();g.restore()}
  }else{
    g.fillStyle=col;rr(g,0,0,w,h,3);g.fill();g.fillStyle='#0000004d';g.fillRect(1,h-4,w-2,3);g.fillStyle='#ffffff70';g.fillRect(2,1.5,w-4,2.5);
    if(t=='#'){g.fillStyle='#fff5';g.fillRect(w-8,3,3,3)}
  }
  return spr[key]=c;
}
function drawMini(g,s,snap){
  const m=MOD();g.drawImage(bgFor(s),0,0,W,H);
  for(const b of snap.bricks||[]){g.fillStyle=colOf(b.t);if(m){rr(g,b.x,b.y,b.w,b.h,4);g.fill()}else g.fillRect(b.x,b.y,b.w,b.h)}
  if(snap.st!='out'){g.fillStyle=m?'#e3e8ee':'#f4efe9';rr(g,(+snap.px||W/2)-(+snap.pw||64)/2,PY,+snap.pw||64,12,6);g.fill()}
  g.fillStyle='#fff';for(const p of snap.b||[]){g.beginPath();g.arc(+p[0]||0,+p[1]||0,9,0,7);g.fill()}
  if(snap.st=='out'||snap.st=='done'){g.fillStyle='#000a';g.fillRect(0,0,W,H)}
}

// ---------- background cache
const bgc={};
function bgFor(s){
  const key=SKIN+Math.round(s*dpr*100);if(bgc[key])return bgc[key];
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*s*dpr));c.height=Math.max(1,Math.round(H*s*dpr));const g=c.getContext('2d');g.scale(c.width/W,c.height/H);
  if(MOD()){
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1f232c');gr.addColorStop(1,'#0f1115');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(255,255,255,.035)';g.lineWidth=1;g.beginPath();for(let x=OX;x<W;x+=BW){g.moveTo(x+.5,WALL);g.lineTo(x+.5,H)}for(let y=WALL;y<H;y+=BW){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
    const v=g.createRadialGradient(W/2,H*.42,60,W/2,H*.42,H*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
    g.save();g.shadowColor='rgba(124,219,213,.7)';g.shadowBlur=8;g.fillStyle='rgba(205,240,236,.6)';g.fillRect(5.5,WALL-1.5,1.5,H);g.fillRect(W-7,WALL-1.5,1.5,H);g.fillRect(5.5,WALL-1.5,W-11,1.5);g.restore();
  }else{
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a0a18');gr.addColorStop(1,'#12040a');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.strokeStyle='#ffffff0c';g.lineWidth=1;for(let y=TOP;y<H;y+=24)for(let x=(y/24%2)*14;x<W;x+=28){g.beginPath();g.arc(x,y,9,0,7);g.stroke()}
    const rail=x=>{const r=g.createLinearGradient(x,0,x+7,0);r.addColorStop(0,'#8a5d12');r.addColorStop(.5,'#ffd77a');r.addColorStop(1,'#8a5d12');g.fillStyle=r;g.fillRect(x,WALL-7,7,H)};
    rail(0);rail(W-7);const t=g.createLinearGradient(0,WALL-7,0,WALL);t.addColorStop(0,'#ffd77a');t.addColorStop(1,'#8a5d12');g.fillStyle=t;g.fillRect(0,WALL-7,W,7);
  }
  return bgc[key]=c;
}

// ---------- game controller
const G={kind:'menu',mode:null,fields:[],paused:false,remote:null,views:[],strip:null};
const M={round:0,wins:[0,0],level:0,outs:[false,false],busy:false,final:false};
const ov=$('ov'),pan=$('pan'),pz=$('pz');
function showOv(html){pan.innerHTML=html;ov.hidden=false;pan.scrollTop=0}
function hideOv(){ov.hidden=true;pan.innerHTML=''}
function setPause(){pz.hidden=G.kind=='menu';pz.classList.toggle('mid',G.kind=='local')}
const demo=new Field('');demo.bricks=buildLevel(3);
function toMenu(){G.kind='menu';G.fields=[demo];G.paused=false;G.remote=null;NET.close();setPause();levels();musPlay('calme');menu()}

// ----- solo
function startSolo(level,keep){
  const f=keep&&G.kind=='solo'?G.fields[0]:new Field(myName());
  G.kind='solo';G.mode='solo';G.fields=[f];G.paused=false;f.infinite=false;f.extra='';
  f.on=(e)=>{if(e=='clear')soloClear();if(e=='out')soloOver()};
  f.load(level,keep);maxL=Math.max(maxL,level);save();hideOv();setPause();levels();musPlay(trackFor(level));
}
function soloClear(){
  const f=G.fields[0],bonus=1000+Math.max(0,f.lives)*250;f.score+=bonus;best=Math.max(best,f.score);
  maxL=Math.max(maxL,Math.min(f.level+1,NL-1));save();fanfare();
  setTimeout(()=>{
    if(G.kind!='solo')return;
    if(f.level+1>=NL)return showOv(`<h1>Victoire !</h1><p>Les ${NL} niveaux sont tombés. Score final : <b style="color:var(--brass)">${f.score}</b></p><div class="col"><button class="btn" data-a="new">Rejouer</button><button class="btn alt" data-a="menu">Menu</button></div>`);
    showOv(`<h2>Niveau ${f.level+1} terminé !</h2><p>Bonus +${bonus}</p><p>Prochain : ${esc(PATS[(f.level+1)%PATS.length].name)}</p><div class="col"><button class="btn" data-a="next">Niveau suivant</button></div>`)},600);
}
function soloOver(){
  const f=G.fields[0];best=Math.max(best,f.score);save();
  setTimeout(()=>showOv(`<h2>Partie terminée</h2><p>Score : <b style="color:var(--brass)">${f.score}</b> · niveau ${f.level+1}</p><div class="col"><button class="btn" data-a="retry">Réessayer ce niveau</button><button class="btn alt" data-a="menu">Menu</button></div>`),700);
}

// ----- two players (local or online)
const MODES={duel:['Duel à malus','Cassez des séries de briques pour envoyer des malus à l\'autre. 2 manches gagnantes.'],race:['Course','Même niveau, vies illimitées : le premier qui vide son mur gagne la manche.'],coop:['Coopération','Mur commun : chaque brique cassée disparaît chez les deux. Bonus partagés.']};
const meIdx=()=>G.kind=='online'&&NET.role=='guest'?1:0;
function startMatch(kind,mode){
  G.kind=kind;G.mode=mode;G.paused=false;G.remote=null;
  Object.assign(M,{round:0,wins:[0,0],level:0,outs:[false,false],busy:false,final:false});
  G.fields=kind=='local'?[new Field('Joueur 1'),new Field('Joueur 2')]:[new Field(myName())];
  G.fields.forEach((f,i)=>{f.infinite=mode=='race';f.on=(e,d)=>fieldEvent(i,e,d)});
  setPause();
}
function sendTo(j,msg){if(G.kind=='local')recv(G.fields[j],msg);else NET.send(msg)}
function recv(f,m){if(!f)return;if(m.t=='atk')f.attack(String(m.k));if(m.t=='hit')f.applyHit(+m.id);if(m.t=='cap'&&CAPS[m.k])f.bonus(m.k,true)}
function fieldEvent(i,e,d){
  if(G.mode=='duel'&&e=='break'&&d%5==0){const ks=['row','N','F','silver'];sendTo(1-i,{t:'atk',k:ks[rnd(4)]});G.fields[i].say('Malus envoyé !')}
  if(G.mode=='coop'&&e=='hit')sendTo(1-i,{t:'hit',id:d});
  if(G.mode=='coop'&&e=='cap')sendTo(1-i,{t:'cap',k:d});
  if(e=='clear'||e=='out'){if(G.kind=='online'&&NET.role=='guest')NET.send({t:'ev',e});else judge(G.kind=='online'?0:i,e)}
}
function judge(i,e){
  if(M.busy||M.final)return;
  if(G.mode=='coop'){
    if(e=='clear'){M.busy=true;setTimeout(()=>coopNext(),1500)}
    if(e=='out'){M.outs[i]=true;if(M.outs[0]&&M.outs[1])coopEnd(false)}
    return;
  }
  if(e=='clear')roundEnd(i);
  if(e=='out'&&G.mode=='duel')roundEnd(1-i);
}
function roundEnd(w){
  M.busy=true;M.wins[w]++;const fin=M.wins[w]>=2;M.final=fin;
  const m={t:'round',w,wins:M.wins.slice(),fin};if(G.kind=='online')NET.send(m);applyRound(m);
  if(!fin)setTimeout(()=>{if(G.kind!='menu')nextRound()},3200);
}
function applyRound(m){
  M.wins=[+m.wins[0]||0,+m.wins[1]||0];M.final=!!m.fin;M.busy=true;
  G.fields.forEach((f,i)=>{const me=G.kind=='local'?i:meIdx(),won=+m.w==me;
    f.state='done';f.balls=[];f.caps=[];f.shots=[];f.banner=m.fin?(won?'VICTOIRE !':'DÉFAITE'):(won?'MANCHE GAGNÉE':'MANCHE PERDUE');
    f.extra=winsTxt(me)});
  if(m.fin){(+m.w==meIdx()||G.kind=='local')?fanfare():beep(150,.5,'sawtooth',.06);
    setTimeout(()=>{if(G.kind=='menu')return;const who=G.kind=='local'?'Joueur '+(+m.w+1)+' gagne':+m.w==meIdx()?'Tu as gagné !':'Ton adversaire gagne';
      showOv(`<h2>${who}</h2><p>Manches ${M.wins[0]} – ${M.wins[1]}</p><div class="col"><button class="btn" data-a="rematch">Revanche</button><button class="btn alt" data-a="menu">Quitter</button></div><p class="st" id="st"></p>`)},2200)}
  else beep(m.w==meIdx()?700:200,.2,'square',.05);
}
const winsTxt=me=>G.mode=='coop'?'':'Manches '+M.wins[me]+'–'+M.wins[1-me];
function pickLevel(){return M.round==0&&G.mode!='coop'?rnd(14):rnd(28)}
function nextRound(){
  if(G.mode=='coop')return;
  const m={t:'start',level:pickLevel(),round:M.round+1,keep:false};
  if(G.kind=='online')NET.send(m);applyStart(m);
}
function coopNext(){
  if(M.level+1>=NL)return coopEnd(true);
  const m={t:'start',level:M.level+1,round:M.round+1,keep:true};if(G.kind=='online')NET.send(m);applyStart(m);
}
function coopEnd(win){const m={t:'over',win,level:M.level};if(G.kind=='online')NET.send(m);applyOver(m)}
function applyOver(m){
  M.final=true;M.busy=true;G.fields.forEach(f=>{f.state='done';f.balls=[];f.banner=m.win?'VICTOIRE !':'PERDU'});
  const tot=G.fields.reduce((a,f)=>a+f.score,0)+(G.remote?+G.remote.sc||0:0);
  setTimeout(()=>{if(G.kind=='menu')return;showOv(`<h2>${m.win?'Tous les niveaux sont tombés !':'Partie terminée'}</h2><p>Vous avez atteint le niveau ${(+m.level||0)+1} ensemble · ${tot} points à deux</p><div class="col"><button class="btn" data-a="rematch">Rejouer</button><button class="btn alt" data-a="menu">Quitter</button></div><p class="st" id="st"></p>`)},1500);
}
function applyStart(m){
  hideOv();if(+m.round==1&&!m.keep)M.wins=[0,0];M.level=Math.max(0,Math.min(NL-1,+m.level||0));M.round=+m.round||1;M.busy=false;M.final=false;M.outs=[false,false];
  musPlay(trackFor(M.level));levels();G.fields.forEach((f,i)=>{f.countdown(M.level,!!m.keep);f.banner='';f.extra=winsTxt(G.kind=='local'?i:meIdx())});
}
function rematch(){
  if(G.kind=='local'){startMatch('local',G.mode);G.mode=='coop'?applyStart({level:0,round:1,keep:false}):nextRound();return}
  if(NET.role=='guest'){NET.send({t:'rematch'});const st=$('st');if(st)st.textContent='Demande envoyée…';return}
  restartOnline();
}
function restartOnline(){
  const rn=G.remoteName;startMatch('online',G.mode);G.remoteName=rn;
  if(G.mode=='coop'){const m={t:'start',level:0,round:1,keep:false};NET.send(m);applyStart(m)}else nextRound();
}

// ----- network (PeerJS, direct phone-to-phone)
const NET={peer:null,conn:null,role:null,mode:null,
  ok(){return typeof Peer!='undefined'&&typeof RTCPeerConnection!='undefined'},
  close(){const c=this.conn,p=this.peer;this.conn=this.peer=null;this.role=null;try{c&&c.close()}catch(e){}try{p&&p.destroy()}catch(e){}},
  send(m){try{if(this.conn&&this.conn.open)this.conn.send(m)}catch(e){}},
  host(mode,tries=0){
    this.close();this.role='host';this.mode=mode;const L='ABCDEFGHJKLMNPQRSTUVWXYZ';const code=Array.from({length:4},()=>L[rnd(L.length)]).join('');
    showOv(`<h2>${esc(MODES[mode][0])} en ligne</h2><p>Donne ce code à ton ami :</p><div class="big">${code}</div><p class="st" id="st">Connexion au service…</p><button class="btn alt" data-a="menu">Annuler</button>`);
    let p;try{p=new Peer('bdb7-'+code,Object.assign({debug:0},window.BDB_PEER||{}))}catch(e){return netErr({type:'init'})}this.peer=p;
    p.on('open',()=>status('En attente de ton ami…'));
    p.on('connection',c=>{if(this.conn){try{c.close()}catch(e){}return}this.conn=c;wire(c);
      c.on('open',()=>{status('Connecté !');this.send({t:'hello',mode,name:myName(),v:1})})});
    p.on('error',e=>{if(this.peer!==p)return;if(e.type=='unavailable-id'&&tries<3)return this.host(mode,tries+1);if(!this.conn||!this.conn.open)netErr(e)});
  },
  join(code){
    this.close();this.role='guest';
    showOv(`<h2>Connexion…</h2><p>Partie ${esc(code)}</p><p class="st" id="st">Connexion au service…</p><button class="btn alt" data-a="menu">Annuler</button>`);
    let p;try{p=new Peer(Object.assign({debug:0},window.BDB_PEER||{}))}catch(e){return netErr({type:'init'})}this.peer=p;
    p.on('open',()=>{status('Recherche de la partie…');const c=p.connect('bdb7-'+code,{reliable:true,serialization:'json'});this.conn=c;wire(c);
      c.on('open',()=>status('Connecté ! Lancement…'));setTimeout(()=>{if(this.conn===c&&!c.open)netErr({type:'timeout'})},15000)});
    p.on('error',e=>{if(this.peer!==p)return;if(!this.conn||!this.conn.open)netErr(e)});
  }
};
function status(t){const st=$('st');if(st)st.textContent=t}
function netErr(e){
  const t=e&&e.type;NET.close();if(G.kind=='online'){G.kind='menu';G.fields=[demo];setPause()}
  const msg=t=='peer-unavailable'?'Aucune partie ne correspond à ce code. Vérifie-le et réessaie.':t=='timeout'?'La connexion directe n\'a pas pu s\'établir. Certains réseaux mobiles la bloquent : essayez tous les deux en Wi-Fi.':t=='init'?'Le jeu en ligne n\'est pas disponible dans ce navigateur.':'Impossible de joindre le service de connexion. Vérifie ta connexion internet et réessaie.';
  showOv(`<h2>Oups</h2><p>${msg}</p><div class="col"><button class="btn" data-a="two">Retour</button></div>`);
}
function wire(c){
  c.on('data',onNet);
  c.on('close',()=>{if(NET.conn!==c)return;if(G.kind=='online'){NET.close();G.paused=true;showOv(`<h2>Connexion perdue</h2><p>Ton ami a quitté la partie ou la connexion a coupé.</p><div class="col"><button class="btn" data-a="menu">Menu</button></div>`)}});
  c.on('error',()=>{});
}
function onNet(m){
  if(!m||typeof m!='object')return;
  const t=m.t;
  if(t=='snap'){const r=G.remote||{};r.px=+m.px;r.pw=+m.pw;r.b=Array.isArray(m.b)?m.b.slice(0,8):[];r.sc=+m.sc||0;r.lv=+m.lv;r.p=+m.p||0;r.st=String(m.st);r.n=String(m.n||'Ami').slice(0,12);
    if(typeof m.k=='string')r.bricks=decode(m.k);G.remote=r;return}
  if(NET.role=='guest'){
    if(t=='hello'&&MODES[m.mode]){G.remoteName=String(m.name||'Ami').slice(0,12);startMatch('online',m.mode);NET.send({t:'hi',name:myName()});showOv(`<h2>${esc(MODES[m.mode][0])}</h2><p>Contre ${esc(G.remoteName)}. Ça commence !</p>`)}
    if(G.kind!='online')return;
    if(t=='start')applyStart(m);
    if(t=='round')applyRound(m);
    if(t=='over')applyOver(m);
    if(t=='sync'&&G.mode=='coop')G.fields[0].applySync(m.k);
  }else{
    if(t=='hi'){G.remoteName=String(m.name||'Ami').slice(0,12);startMatch('online',NET.mode);G.remoteName=String(m.name||'Ami').slice(0,12);
      if(G.mode=='coop'){const s={t:'start',level:0,round:1,keep:false};NET.send(s);applyStart(s)}else nextRound()}
    if(G.kind!='online')return;
    if(t=='ev'&&(m.e=='clear'||m.e=='out'))judge(1,m.e);
    if(t=='rematch'&&M.final)restartOnline();
  }
  if(G.kind=='online'&&(t=='atk'||t=='hit'||t=='cap'))recv(G.fields[0],m);
}
let snapT=0,snapN=0,syncT=0;
function netTick(now){
  if(G.kind!='online'||!NET.conn||!NET.conn.open)return;
  const f=G.fields[0];if(!f)return;
  if(now-snapT>80){snapT=now;snapN++;
    const m={t:'snap',px:Math.round(f.px),pw:Math.round(f.pw),b:f.balls.map(b=>[Math.round(b.x),Math.round(b.y)]),sc:f.score,lv:f.lives,p:+f.progress().toFixed(3),st:f.state,n:f.name};
    if(snapN%4==0)m.k=encode(f.bricks);NET.send(m)}
  if(G.mode=='coop'&&NET.role=='host'&&now-syncT>1500&&f.state!='count'){syncT=now;NET.send({t:'sync',k:encode(f.bricks)})}
}

// ---------- menus
function menu(){
  if(DB.cur<0)return profiles();
  showOv(`<h1>Bris de<br>Briques</h1><p>${NL} niveaux à pulvériser, seul ou à deux.</p>
  <div class="col">${maxL>0?`<button class="btn" data-a="cont">Continuer · niv. ${maxL+1}</button>`:''}
  <button class="btn ${maxL>0?'alt':''}" data-a="new">Nouvelle partie solo</button>
  <button class="btn alt" data-a="pick">Choisir un niveau</button>
  <button class="btn" data-a="two">Jouer à deux</button>
  <div class="row2"><button class="btn alt" data-a="help">Bonus</button><button class="btn alt" data-a="profiles">Joueurs</button></div>
  <button class="btn alt" data-a="settings" data-f="menu">Paramètres</button>
  <a class="btn alt" href="../" style="text-decoration:none;text-align:center;display:block">← Retour à La Récré</a></div>
  <p>${esc(myName())} · record <b style="color:var(--brass)">${best}</b></p>`);
}
function pick(){
  const b=Array.from({length:NL},(_,i)=>`<button class="lvb ${i==maxL?'cur':''}" data-l="${i}" ${i>maxL?'disabled':''} aria-label="Niveau ${i+1}">${i+1}</button>`).join('');
  showOv(`<h2>Niveaux</h2><p>Débloqués : ${maxL+1} sur ${NL}</p><div class="grid">${b}</div><button class="btn alt" data-a="menu">Retour</button>`);
}
function help(){
  showOv(`<h2>Bonus</h2><p>Attrapez les capsules qui tombent des briques cassées.</p><div class="legend">${Object.entries(CAPS).map(([k,[c,l]])=>`<canvas class="ic" data-k="${k}"></canvas><span>${l}</span>`).join('')}
  <i style="background:${COL.s}">▬</i><span>Brique d'argent : plusieurs coups</span><i style="background:${COL['#']}">▬</i><span>Brique d'or : indestructible</span></div><button class="btn" data-a="menu">Compris</button>`);
  pan.querySelectorAll('canvas.ic').forEach(c=>{const d=Math.min(devicePixelRatio||1,2);c.width=40*d;c.height=22*d;c.style.width='40px';c.style.height='22px';const g=c.getContext('2d');g.scale(d,d);g.fillStyle=CAPS[c.dataset.k][0];rr(g,1,1,38,20,10);g.fill();icon(g,c.dataset.k,20,11)});
}
function two(){
  showOv(`<h2>Jouer à deux</h2>
  <div class="col"><button class="btn" data-a="local">Face à face sur cet appareil<br><small style="font:13px 'Chakra Petch'">un joueur de chaque côté de l'écran</small></button>
  <div class="sep" style="align-self:center"></div>
  <button class="btn alt" data-a="host">Créer une partie en ligne</button>
  <button class="btn alt" data-a="join">Rejoindre avec un code</button>
  <button class="btn alt" data-a="menu">Retour</button></div>`);
}
function modes(kind){
  showOv(`<h2>${kind=='local'?'Face à face':'Partie en ligne'}</h2><p>Choisis le mode de jeu</p><div class="col">${Object.entries(MODES).map(([k,[n,d]])=>`<button class="btn alt mode" data-a="mode" data-m="${k}" data-k="${kind}"><span>${n}</span><small>${d}</small></button>`).join('')}<button class="btn alt" data-a="two">Retour</button></div>`);
}
function noNet(){showOv(`<h2>En ligne indisponible ici</h2><p>Le jeu en ligne fonctionne dans la version installée du jeu (site web ou appli). Ici, tu peux jouer en face à face.</p><div class="col"><button class="btn" data-a="local">Face à face</button><button class="btn alt" data-a="two">Retour</button></div>`)}
function profiles(){
  const rows=DB.slots.map((sl,i)=>sl?`<div class="slot"><button class="btn ${i==DB.cur?'':'alt'}" data-a="slot" data-s="${i}"><span>${esc(sl.name)}</span><small>Niveau ${(sl.maxL||0)+1} · record ${sl.best||0}</small></button><button class="btn alt del" data-a="del" data-s="${i}" aria-label="Effacer ${esc(sl.name)}">✕</button></div>`
    :`<div class="slot"><button class="btn alt free" data-a="slot" data-s="${i}"><span>Emplacement ${i+1}</span><small>Libre · créer un joueur</small></button></div>`).join('');
  showOv(`<h2>Joueurs</h2><p>Chaque joueur a sa propre progression.</p><div class="col">${rows}</div>
  <div class="row2"><button class="btn alt" data-a="exp">Exporter</button><button class="btn alt" data-a="imp">Importer</button></div>${DB.cur>=0?'<button class="btn alt" data-a="menu">Retour</button>':''}`);
}
function newSlot(i){
  showOv(`<h2>Nouveau joueur</h2><form class="col" id="nf"><input id="nm" maxlength="12" placeholder="Prénom" autocomplete="off" aria-label="Prénom du joueur"><button class="btn" type="submit">Créer</button><button class="btn alt" type="button" data-a="profiles">Annuler</button></form>`);
  pan.dataset.s=i;pan.dataset.f='name';setTimeout(()=>{try{$('nm').focus()}catch(e){}},50);
}
function exp(){
  showOv(`<h2>Exporter</h2><p>Copie ce code et colle-le dans « Importer » sur l'autre version du jeu. Il contient les 5 joueurs.</p><textarea id="ex" readonly aria-label="Code de sauvegarde">${esc(exportCode())}</textarea><div class="col"><button class="btn" data-a="copy">Copier le code</button><p class="st" id="st"></p><button class="btn alt" data-a="profiles">Retour</button></div>`);
}
function imp(){
  showOv(`<h2>Importer</h2><p>Colle ici le code exporté depuis l'autre version.</p><form class="col" id="if"><textarea id="im" aria-label="Code à importer" placeholder="BDB1:…"></textarea><button class="btn" type="submit">Vérifier le code</button><p class="st" id="st"></p><button class="btn alt" type="button" data-a="profiles">Annuler</button></form>`);
  pan.dataset.f='imp';
}
function joinForm(){
  showOv(`<h2>Rejoindre</h2><p>Entre le code affiché sur l'écran de ton ami.</p><form class="col" id="jf"><input id="cd" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Code de la partie" placeholder="ABCD"><button class="btn" type="submit">Rejoindre</button><button class="btn alt" type="button" data-a="two">Retour</button></form>`);
  pan.dataset.f='join';setTimeout(()=>{try{$('cd').focus()}catch(e){}},50);
}
let pendingImport=null;
ov.addEventListener('submit',e=>{
  e.preventDefault();const f=pan.dataset.f;
  if(f=='name'){const i=+pan.dataset.s,n=($('nm').value||'').trim().slice(0,12)||('Joueur '+(i+1));DB.slots[i]={name:n,best:0,maxL:0};useSlot(i);menu()}
  if(f=='join'){const c=($('cd').value||'').toUpperCase().replace(/[^A-Z]/g,'');if(c.length!=4){$('cd').focus();return}if(!NET.ok())return noNet();NET.join(c)}
  if(f=='imp'){const d=importCode($('im').value);if(!d){status('Ce code n\'est pas valide.');return}pendingImport=d;
    const names=d.slots.filter(Boolean).map(s=>esc(s.name)).join(', ')||'aucun joueur';
    showOv(`<h2>Remplacer les sauvegardes ?</h2><p>Le code contient : ${names}.</p><p>Les 5 emplacements actuels seront remplacés.</p><div class="col"><button class="btn" data-a="impok">Oui, importer</button><button class="btn alt" data-a="profiles">Annuler</button></div>`)}
});
ov.addEventListener('click',e=>{
  initAudio();
  const t=e.target.closest('button');if(!t||(t.type=='submit'&&t.closest('form')))return;
  const a=t.dataset.a;
  if(t.dataset.l)return startSolo(+t.dataset.l,false);
  ({new:()=>startSolo(0,false),cont:()=>startSolo(maxL,false),pick,help,menu:toMenu,profiles,two,exp,imp,
    next:()=>startSolo(G.fields[0].level+1,true),retry:()=>startSolo(G.fields[0].level,false),
    resume:()=>{hideOv();G.paused=false;levels()},
    settings:()=>settings(t.dataset.f||'menu'),
    share:()=>{const u=shareURL();if(!u)return;navigator.share({title:'Bris de Briques',text:shareMsg(u).replace(u,'').trim(),url:u}).catch(()=>{})},
    copylink:()=>{const u=shareURL();if(!u)return;try{navigator.clipboard.writeText(u).then(()=>status('Lien copié !'),()=>status(u))}catch(e){status(u)}},
    setback:()=>{setFrom=='pause'?showPause():menu()},
    seg:()=>{const g=t.dataset.g,v=t.dataset.v;SET[g]=v;saveSet();t.parentNode.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b==t);b.setAttribute('aria-pressed',b==t)});if(g=='track')musPlay(setFrom=='menu'?(v=='auto'?'arcade':v):curTrack(),true);if(g=='sound')beep(660,.12,'square',.07)},
    skin:()=>{SET.skin=t.dataset.v;saveSet();applySkin();settings()},
    local:()=>modes('local'),host:()=>NET.ok()?modes('online'):noNet(),join:()=>NET.ok()?joinForm():noNet(),
    mode:()=>{const m=t.dataset.m;if(t.dataset.k=='local'){startMatch('local',m);hideOv();m=='coop'?applyStart({level:0,round:1,keep:false}):nextRound()}else NET.host(m)},
    rematch,
    slot:()=>{const i=+t.dataset.s;if(DB.slots[i]){useSlot(i);menu()}else newSlot(i)},
    del:()=>{const i=+t.dataset.s;showOv(`<h2>Effacer ${esc(DB.slots[i].name)} ?</h2><p>Sa progression sera perdue définitivement.</p><div class="col"><button class="btn" data-a="delok" data-s="${i}">Oui, effacer</button><button class="btn alt" data-a="profiles">Annuler</button></div>`)},
    delok:()=>{const i=+t.dataset.s;DB.slots[i]=null;if(DB.cur==i){DB.cur=-1;best=0;maxL=0}persist();profiles()},
    impok:()=>{if(!pendingImport)return profiles();DB=pendingImport;pendingImport=null;if(DB.cur<0||!DB.slots[DB.cur])DB.cur=DB.slots.findIndex(Boolean);if(DB.cur>=0)useSlot(DB.cur);else persist();profiles()},
    copy:()=>{const v=$('ex').value;const done=()=>status('Code copié !');try{navigator.clipboard.writeText(v).then(done,()=>{$('ex').select();status('Sélectionné : copie-le avec un appui long.')})}catch(err){$('ex').select();status('Sélectionné : copie-le avec un appui long.')}}
  }[a]||(()=>{}))();
});
function showPause(){
  const f=G.fields[0],st='<button class="btn alt" data-a="settings" data-f="pause">Paramètres</button>';
  if(G.kind=='online'){showOv(`<h2>Quitter la partie ?</h2><p>La partie continue pendant ce temps.</p><div class="col"><button class="btn" data-a="resume">Continuer</button>${st}<button class="btn alt" data-a="menu">Quitter</button></div>`);return}
  showOv(`<h2>Pause</h2>${G.kind=='solo'?`<p>Niveau ${f.level+1} · ${esc(PATS[f.level%PATS.length].name)}</p>`:''}<div class="col"><button class="btn" data-a="resume">Reprendre</button>${G.kind=='solo'?'<button class="btn alt" data-a="retry">Recommencer le niveau</button>':''}${st}<button class="btn alt" data-a="menu">Menu</button></div>`);
}
pz.onclick=()=>{initAudio();if(G.kind!='online')G.paused=true;levels();showPause()};

// ---------- settings screen
let setFrom='menu',PV=null;
function settings(from){
  if(from)setFrom=from;
  const seg=(g,opts)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button class="${SET[g]==v?'on':''}" data-a="seg" data-g="${g}" data-v="${v}" aria-pressed="${SET[g]==v}">${l}</button>`).join('')}</div>`;
  const rg=(k,l)=>`<label class="rg"><span>${l}</span><input type="range" min="0" max="100" step="5" value="${SET[k]}" data-r="${k}" aria-label="${l}"><b id="v-${k}">${SET[k]}</b></label>`;
  showOv(`<h2>Paramètres</h2><div class="set">
  <h3>Audio</h3>${rg('sfx','Effets sonores')}${rg('mus','Musique')}
  <div class="lab">Musique en jeu</div>${seg('track',[['auto','Auto'],['arcade','Arcade'],['neon','Néon'],['funk','Groove'],['calme','Rêverie']])}
  <div class="lab">Style des sons</div>${seg('sound',[['auto','Suit le visuel'],['retro','Rétro 8-bit'],['soft','Doux']])}
  <h3>Visuels</h3>
  <div class="skins">${[['classic','Classique'],['modern','Moderne']].map(([v,l])=>`<button class="skin ${SET.skin==v?'on':''}" data-a="skin" data-v="${v}" aria-pressed="${SET.skin==v}"><canvas class="pv" data-v="${v}"></canvas><span>${l}</span></button>`).join('')}</div>
  <p class="note">Réglages propres à cet appareil. Ils ne touchent pas aux sauvegardes.</p>
  <h3>Partager le jeu</h3>${shareBlock()}
  </div><button class="btn" data-a="setback">Retour</button>`);
  requestAnimationFrame(paintPreviews);
}
function pvField(){if(PV)return PV;PV=new Field('Fred');PV.bricks=buildLevel(1);PV.state='play';PV.level=1;PV.score=1250;PV.lives=2;PV.px=215;PV.pw=96;
  PV.balls=[{x:262,y:380,r:6,tr:[[292,432],[287,423],[282,414],[277,406],[272,397],[267,389]]}];PV.caps=[{x:120,y:330,k:'M'}];PV.fx={E:9};return PV}
function paintPreviews(){
  pan.querySelectorAll('canvas.pv').forEach(c=>{
    const cw=c.clientWidth||140,ch=Math.round(cw*H/W),d=Math.min(devicePixelRatio||1,2),old=SKIN;
    c.width=Math.round(cw*d);c.height=Math.round(ch*d);c.style.height=ch+'px';
    const g=c.getContext('2d'),s=cw/W;g.setTransform(s*d,0,0,s*d,0,0);
    SKIN=c.dataset.v;try{pvField().draw(g,s*d/dpr)}catch(e){}SKIN=old;
  });
}
function applySkin(){
  SKIN=SET.skin;document.documentElement.dataset.skin=SKIN;
  for(const k in bgc)delete bgc[k];for(const k in spr)delete spr[k];
  const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=MOD()?'#111318':'#3a0d1f';
}
const shareURL=()=>{const h=location.hostname;if(!/^https?:$/.test(location.protocol)||/claude|anthropic|claudeusercontent/.test(h))return null;return location.origin+location.pathname.replace(/index\.html$/,'')};
const shareMsg=u=>'Viens jouer à Bris de Briques avec moi ! Ouvre ce lien dans Chrome, puis menu ⋮ > « Ajouter à l\'écran d\'accueil » pour l\'installer : '+u;
function shareBlock(){
  const u=shareURL();
  if(!u)return '<p class="note">Le partage du lien d\'installation est disponible dans la version en ligne du jeu (Netlify ou GitHub Pages).</p>';
  const t=encodeURIComponent(shareMsg(u));
  return `<p class="note">Envoie ce lien à tes amis pour qu'ils installent le jeu : <b class="url">${esc(u)}</b></p>
  <div class="row2"><a class="btn wa" href="https://wa.me/?text=${t}" target="_blank" rel="noopener">WhatsApp</a><a class="btn alt" href="sms:?&body=${t}">SMS</a></div>
  <div class="row2">${navigator.share?'<button class="btn alt" data-a="share">Autres applis…</button>':''}<button class="btn alt" data-a="copylink">Copier le lien</button></div>
  <p class="st" id="st"></p>`;
}
const curTrack=()=>G.kind=='menu'?'calme':trackFor(G.fields[0]?G.fields[0].level:0);
ov.addEventListener('input',e=>{const r=e.target.dataset&&e.target.dataset.r;if(!r)return;SET[r]=Math.max(0,Math.min(100,+e.target.value||0));const v=$('v-'+r);if(v)v.textContent=SET[r];initAudio();levels();saveSet()});
ov.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.r=='sfx')beep(660,.1,'square',.07)});

// ---------- input
const ptrs={};
const skip=e=>e.target.closest&&e.target.closest('button,.ov');
function viewAt(y){return G.kind=='local'&&y<innerHeight/2?1:0}
document.addEventListener('pointerdown',e=>{if(skip(e))return;initAudio();e.preventDefault();ptrs[e.pointerId]={fi:viewAt(e.clientY),last:e.clientX,moved:0,t:performance.now()}},{passive:false});
document.addEventListener('pointermove',e=>{
  if(G.kind=='menu'||G.paused)return;
  const p=ptrs[e.pointerId];
  if(e.pointerType=='mouse'&&!p&&G.kind!='local'){if(skip(e))return;const v=G.views[0];if(v)G.fields[0].px=(e.clientX-v.x)/v.s;return}
  if(!p)return;const v=G.views[p.fi],f=G.fields[p.fi];if(!v||!f)return;
  const dx=(e.clientX-p.last)/v.s*(v.rot?-1:1);
  if(e.pointerType=='mouse'&&G.kind!='local')f.px=(e.clientX-v.x)/v.s;else f.px+=dx*1.3;
  p.moved+=Math.abs(e.clientX-p.last);p.last=e.clientX;
});
const up=e=>{const p=ptrs[e.pointerId];if(!p)return;delete ptrs[e.pointerId];if(e.type=='pointerup'&&p.moved<14&&performance.now()-p.t<400&&!G.paused){const f=G.fields[p.fi];if(f&&G.kind!='menu')f.tap()}};
document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
document.addEventListener('touchmove',e=>{if(!e.target.closest||!e.target.closest('.pan'))e.preventDefault()},{passive:false});
const keys={};
addEventListener('keydown',e=>{const tg=e.target.tagName;if(tg=='INPUT'||tg=='TEXTAREA')return;keys[e.key.toLowerCase()]=true;
  if(e.key==' '){e.preventDefault();initAudio();if(G.kind!='menu'&&!G.paused)G.fields[0].tap()}
  if(e.key=='z'&&G.kind=='local'&&!G.paused)G.fields[1].tap();
  if(e.key=='Escape'&&G.kind!='menu')pz.click()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

// ---------- layout & render
const cv=$('cv'),ctx=cv.getContext('2d');let dpr=1,VW=0,VH=0;
function resize(){dpr=Math.min(devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);cv.style.width=VW+'px';cv.style.height=VH+'px';for(const k in bgc)delete bgc[k];for(const k in spr)delete spr[k]}
addEventListener('resize',resize);
function layout(){
  const w=VW,h=VH,pad=6;G.views=[];G.strip=null;
  if(G.kind=='local'){const hh=h/2,s=Math.min((w-2*pad)/W,(hh-pad*1.5)/H);
    G.views[0]={x:(w-W*s)/2,y:hh+(hh-H*s)/2,s,rot:false};G.views[1]={x:(w-W*s)/2,y:(hh-H*s)/2,s,rot:true};return}
  if(G.kind=='online'){const sh=Math.max(84,Math.min(h*.2,150)),s=Math.min((w-2*pad)/W,(h-sh-2*pad)/H);
    G.strip={h:sh,ms:(sh-12)/H};G.views[0]={x:(w-W*s)/2,y:sh+(h-sh-H*s)/2,s,rot:false};return}
  const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0;
  const s=Math.min((w-2*pad)/W,(h-2*pad-top)/H);G.views[0]={x:(w-W*s)/2,y:top+(h-top-H*s)/2,s,rot:false};
}
function frame(g,v){g.save();if(v.rot){g.translate(v.x+W*v.s,v.y+H*v.s);g.rotate(Math.PI)}else g.translate(v.x,v.y);g.scale(v.s,v.s);
  if(MOD()){g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle='#0f1115';rr(g,0,0,W,H,14);g.fill();g.restore();
    g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=1.5;rr(g,-.75,-.75,W+1.5,H+1.5,14);g.stroke();rr(g,0,0,W,H,14);g.clip()}
  else{g.fillStyle='#e7b54a';rr(g,-3,-3,W+6,H+6,10);g.fill();g.fillStyle='#000';rr(g,-1,-1,W+2,H+2,8);g.fill();rr(g,0,0,W,H,7);g.clip()}}
function render(){
  ctx.setTransform(dpr,0,0,dpr,0,0);const m=MOD();
  const bg=ctx.createRadialGradient(VW/2,0,0,VW/2,0,Math.max(VW,VH));
  if(m){bg.addColorStop(0,'#272c37');bg.addColorStop(.75,'#0d0f13')}else{bg.addColorStop(0,'#4a1328');bg.addColorStop(.7,'#1d0710')}
  ctx.fillStyle=bg;ctx.fillRect(0,0,VW,VH);
  layout();
  G.fields.forEach((f,i)=>{const v=G.views[i];if(!v)return;frame(ctx,v);
    const gh=G.kind=='online'&&G.mode=='coop'&&G.remote&&G.remote.b?G.remote.b:null;f.draw(ctx,v.s,gh);ctx.restore()});
  if(G.kind=='local'){ctx.fillStyle=m?'rgba(255,255,255,.14)':'#e7b54a55';ctx.fillRect(0,VH/2-1,VW,2)}
  if(G.strip){const st=G.strip,r=G.remote,ms=st.ms,x0=Math.max(8,G.views[0].x);
    if(r){ctx.save();ctx.translate(x0,6);ctx.scale(ms,ms);
      if(m){ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1.5/ms;rr(ctx,-2,-2,W+4,H+4,18);ctx.stroke();rr(ctx,0,0,W,H,16)}else{ctx.fillStyle='#e7b54a';rr(ctx,-4,-4,W+8,H+8,12);ctx.fill();rr(ctx,0,0,W,H,8)}
      ctx.clip();drawMini(ctx,ms,r);ctx.restore()}
    const tx=x0+W*ms+14,me=meIdx(),f=G.fields[0];ctx.textAlign='left';
    ctx.fillStyle=m?'#f3f1ec':'#fff3e6';ctx.font=ft(m?16:15);ctx.fillText(r?r.n:(G.remoteName||'Ami'),tx,26);
    ctx.font=fb(13);ctx.fillStyle=m?'#a7adb8':'#d9b9a8';
    const info=G.mode=='race'?Math.round((r?r.p:0)*100)+'% du mur':G.mode=='coop'?'Équipier':'Adversaire';
    ctx.fillText(info+' · '+(r?r.sc:0)+' pts'+(G.mode!='race'&&r?' · '+(r.lv<0?'éliminé':'♥'.repeat(Math.min(6,r.lv+1))):''),tx,46);
    if(G.mode!='coop'){ctx.fillStyle=m?'#7cdbd5':'#e7b54a';ctx.font=ft(14);ctx.fillText('Manches '+M.wins[me]+' – '+M.wins[1-me],tx,68)}
    if(G.mode=='race'){const bw=Math.max(60,VW-tx-60),cs=m?['#7cdbd5','#ff8a7a']:['#3ddc97','#ff5a5f'];
      [f.progress(),r?r.p:0].forEach((p,k)=>{const y=st.h-30+k*13;ctx.fillStyle='rgba(255,255,255,.1)';rr(ctx,tx,y,bw,8,m?4:0);ctx.fill();ctx.fillStyle=cs[k];rr(ctx,tx,y,Math.max(0,bw*p),8,m?4:0);ctx.fill()})}
  }
}
let last=performance.now();
function loop(t){const dt=Math.min(.033,(t-last)/1000);last=t;
  if(!G.paused&&G.kind!='menu')G.fields.forEach((f,i)=>f.update(dt,i==0?keys.arrowleft:keys.q,i==0?keys.arrowright:keys.d));
  netTick(t);try{render()}catch(e){}requestAnimationFrame(loop)}
document.documentElement.style.setProperty('--sat','env(safe-area-inset-top)');
applySkin();resize();G.fields=[demo];toMenu();requestAnimationFrame(loop);
if(document.fonts)document.fonts.ready.then(()=>{for(const k in bgc)delete bgc[k]});
try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude|anthropic|claudeusercontent/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
