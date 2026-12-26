'use strict';
/* ===== Jeu en ligne (PeerJS : mise en relation, puis connexion directe) ===== */
const NET = { peer: null, host: false, code: '', conns: [], lobby: [], hostConn: null, me: null, gid: null, inGame: false, tmode: false, tlist: [], tour: null };
const TOUR_PTS = [3, 2, 1, 0];
function netCompat(g, n) { return (n >= g.min || g.min >= 4) && n <= (g.onlineMax || g.max); }
const PREFIX = 'larecre-v1-';
function loadPeer() {
  return new Promise((res, rej) => {
    if (window.Peer) return res();
    const tryS = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = () => (window.Peer ? res() : next()); s.onerror = next; document.head.appendChild(s); };
    tryS('peerjs.min.js', () => tryS('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', () => rej(new Error('peer'))));
  });
}
function netSend(d) { if (NET.hostConn && NET.hostConn.open) NET.hostConn.send(d); }
function netBroadcast(d) { for (const c of NET.conns) if (c.open) try { c.send(d); } catch (e) {} }
function netBroadcastState(st, ev) {
  const s = JSON.stringify(st, (k, v) => (k[0] === '_' ? undefined : v));
  for (const c of NET.conns) { if (!c.open) continue;
    /* réseau saturé : on saute cette image (les sons sont gardés pour la suivante) au lieu d'empiler un retard qui fige l'autre téléphone */
    const dc = c.dataChannel; if (dc && dc.bufferedAmount > 120000) { c._pev = (c._pev || []).concat(ev); continue; }
    try { c.send({ t: 's', s, ev: (c._pev || []).concat(ev) }); c._pev = []; } catch (e) {} }
}
function myIdentity() {
  const p = DB.me && prof(DB.me);
  if (!DB.devId) { DB.devId = 'd' + Math.random().toString(36).slice(2, 10); try { saveDB(); } catch (e) {} } /* identifiant d'appareil : permet de reprendre sa place après une coupure */
  return p ? { name: p.name, emo: p.emo, pid: p.id } : { name: 'Invité', emo: '🙂', pid: DB.devId };
}
function netLeave() {
  stopEngine();
  if (NET.host) { try { netBroadcast({ t: 'bye' }); } catch (e) {} }
  const pe = NET.peer; NET.peer = null; NET.rejoining = false; NET.rjT0 = 0; NET.joined = false; NET.hostAway = 0;
  setTimeout(() => { try { if (pe) pe.destroy(); } catch (e) {} }, NET.host ? 250 : 0);
  Object.assign(NET, { peer: null, host: false, code: '', conns: [], lobby: [], hostConn: null, inGame: false, tour: null });
  closeSheet(); renderHub();
}
function guestWait(msg) { /* invité hors du jeu mais toujours dans la partie en ligne */
  const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>Partie ${esc(NET.code || '')}</h3><p>${msg}</p></div></div><div class="spin"></div><div class="btns"><button class="ghost" id="qx">Quitter la partie en ligne</button></div>`, 'center');
  $('#qx', s).onclick = netLeave;
}
function netLeaveGame() { /* quitter le jeu en cours sans quitter la partie en ligne */
  if (NET.host) { stopEngine(); NET.inGame = false; NET.tour = null; netBroadcast({ t: 'lobby', players: lobbyPublic(), code: NET.code }); hostLobby(); return; }
  NET.left = true; try { NET.hostConn && NET.hostConn.send({ t: 'gquit' }); } catch (e) {} stopEngine(); guestWait('Tu as quitté ce jeu. Un robot te remplace ; tu rejoues au prochain jeu choisi par l’hôte.');
}
function netErr(msg) {
  NET.rejoining = false; NET.joined = false; if (NET.hostConn) NET.hostConn._dead = 1;
  const s = sheet(`<h3 class="ttl">Connexion impossible</h3><p class="how">${msg}</p><div class="btns"><button class="go" id="ok">OK</button></div>`, 'center');
  $('#ok', s).onclick = () => netLeave();
}

function openOnline(preCode) {
  const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>En ligne</h3><p>Jusqu’à 4, chacun sur son appareil</p></div><button class="x" data-close>✕</button></div>
    <h4>Qui joue sur cet appareil ?</h4><div class="chips" id="who"></div>
    <button class="go" id="host">Créer une partie</button>
    <h4>Rejoindre une partie</h4>
    <div class="join"><input id="code" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off"><button class="go" id="join">Rejoindre</button></div>
    <p class="hint">Pas besoin de compte. Si la connexion échoue en 4G/5G, passez tous en Wi-Fi.</p>`);
  const drawWho = () => {
    $('#who', s).innerHTML = DB.profiles.map((p) => `<button class="chip ${DB.me === p.id ? 'sel' : ''}" data-me="${p.id}">${p.emo} ${esc(p.name)}</button>`).join('')
      + `<button class="chip ${!DB.me ? 'sel' : ''}" data-me="">🙂 Invité</button><button class="chip new" id="nw">＋ Nouveau</button>`;
    s.querySelectorAll('[data-me]').forEach((b) => (b.onclick = () => { DB.me = b.dataset.me || null; saveDB(); drawWho(); }));
    $('#nw', s).onclick = () => editProfile(null, (p) => { if (p) { DB.me = p.id; saveDB(); } drawWho(); }, true);
  };
  drawWho();
  if (preCode) { $('#code', s).value = preCode; setTimeout(() => $('#join', s).scrollIntoView({ block: 'center' }), 50); }
  $('#host', s).onclick = () => netHost();
  $('#join', s).onclick = () => { const c = $('#code', s).value.trim().toUpperCase(); if (c.length === 4) netJoin(c); };
  $('#code', s).addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); });
}
function waitSheet(msg) { sheet(`<h3 class="ttl">${msg}</h3><div class="spin"></div><div class="btns"><button class="ghost" id="cn">Annuler</button></div>`, 'center'); $('#cn').onclick = netLeave; }

/* ---------- Hôte ---------- */
async function netHost() {
  waitSheet('Création de la partie…');
  try { await loadPeer(); } catch (e) { return netErr('Le module en ligne n’a pas pu être chargé. Le jeu en ligne fonctionne dans la version installée (voir le fichier LISEZMOI).'); }
  const L = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const tryOpen = (n) => {
    NET.code = Array.from({ length: 4 }, () => L[ri(0, L.length - 1)]).join('');
    const peer = new Peer(PREFIX + NET.code.toLowerCase(), Object.assign({ debug: 0 }, window.PEER_OPTS || {}));
    NET.peer = peer; NET.host = true;
    peer.on('open', () => { if (NET.lobby && NET.lobby.length) return; /* simple reconnexion au service de mise en relation */ NET.lobby = [Object.assign({ kind: 'host' }, myIdentity())]; hostLobby(); });
    peer.on('disconnected', () => setTimeout(() => { try { if (NET.peer === peer && !peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) {} }, 800)); /* l'hôte reste joignable même après être passé en arrière-plan */
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id' && n < 4) { peer.destroy(); tryOpen(n + 1); }
      else if (!NET.inGame) netErr('Impossible de joindre le service de mise en relation (' + e.type + '). Vérifie la connexion Internet.');
    });
    peer.on('connection', (c) => {
      c.on('data', (d) => hostData(c, d));
      c.on('close', () => hostDrop(c));
      c.on('error', () => hostDrop(c));
    });
  };
  tryOpen(0);
}
function hostData(c, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'hello') {
    const hv = typeof APP_VER !== 'undefined' ? APP_VER : ''; if (hv && hv !== 'dev' && d.ver !== hv) { c.send({ t: 'ver', v: hv }); setTimeout(() => c.close(), 500); return; } /* versions différentes : le jeu ne serait pas le même des deux côtés */
    /* même joueur (même profil ou même appareil) déjà dans la partie : on ne l'ajoute pas une seconde fois */
    const same = NET.lobby.findIndex((x) => x.kind !== 'bot' && ((d.pid && x.pid === d.pid) || (x.conn && x.conn.peer === c.peer)));
    if (same === 0) { c.send({ t: 'dup' }); setTimeout(() => c.close(), 300); return; } /* c'est le profil de l'hôte */
    if (same > 0) { const old = NET.lobby[same]; if (old.conn && old.conn.open && old.conn !== c) { try { old.conn.send({ t: 'dup' }); old.conn.close(); } catch (e) {} } /* l'ancienne connexion est remplacée : pas de doublon */
      NET.conns = NET.conns.filter((x) => x !== old.conn); NET.conns.push(c); old.conn = c; old.left = 0;
      if (NET.inGame && E.st && E.st.players[same]) { E.st.players[same].bot = 0; E.st.players[same].name = old.name; c.send({ t: 'start', gid: CUR.gid, seat: same, players: CUR.players }); } else hostLobby();
      playSfx('pop'); return; }
    /* reprise d'une place tenue par un robot (joueur déconnecté pendant la partie) */
    const back = d.pid ? NET.lobby.findIndex((x) => x.kind === 'bot' && x.pid === d.pid) : -1;
    if (back > 0) { NET.conns.push(c); NET.lobby[back] = { kind: 'guest', name: String(d.name || 'Invité').slice(0, 12), emo: String(d.emo || '🙂').slice(0, 4), pid: d.pid, conn: c };
      if (NET.inGame && E.st && E.st.players[back]) { E.st.players[back].bot = 0; E.st.players[back].name = NET.lobby[back].name; c.send({ t: 'start', gid: CUR.gid, seat: back, players: CUR.players }); } else hostLobby();
      playSfx('pop'); return; }
    if (NET.inGame || NET.lobby.length >= 4) { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); return; }
    NET.conns.push(c);
    NET.lobby.push({ kind: 'guest', name: String(d.name || 'Invité').slice(0, 12), emo: String(d.emo || '🙂').slice(0, 4), pid: d.pid, conn: c });
    playSfx('pop'); hostLobby();
  } else if (d.t === 'in') {
    const seat = NET.lobby.findIndex((x) => x.conn === c);
    if (seat >= 0 && !NET.lobby[seat].left) hostInput(seat, d);
  } else if (d.t === 'gquit') { /* un invité quitte ce jeu mais reste dans la partie en ligne : un robot le remplace jusqu'à la fin du jeu */
    const seat = NET.lobby.findIndex((x) => x.conn === c);
    if (seat > 0 && NET.inGame && E.st && E.st.players[seat]) { NET.lobby[seat].left = 1; E.st.players[seat].bot = 2; E.st.players[seat].name = NET.lobby[seat].name + ' (robot)'; }
  }
}
function hostDrop(c) {
  const i = NET.lobby.findIndex((x) => x.conn === c);
  NET.conns = NET.conns.filter((x) => x !== c);
  if (i < 0) return;
  if (NET.inGame && E.st && E.st.players[i]) { E.st.players[i].bot = 2; E.st.players[i].name += ' (robot)'; NET.lobby[i] = { kind: 'bot', name: E.st.players[i].name, emo: '🤖', bot: 2, pid: NET.lobby[i].pid }; }
  else if (NET.tour) { NET.lobby[i] = { kind: 'bot', name: NET.lobby[i].name + ' (robot)', emo: '🤖', bot: 2 }; } // tournoi en cours : un robot prend sa place
  else { NET.lobby.splice(i, 1); hostLobby(); }
}
function lobbyPublic() { return NET.lobby.map((x) => ({ name: x.name, emo: x.kind === 'bot' ? '🤖' : x.emo, kind: x.kind })); }
function hostLobby() {
  if (NET.inGame) return;
  netBroadcast({ t: 'lobby', players: lobbyPublic(), code: NET.code });
  const n = NET.lobby.length;
  const sel = NET.gid || GAMES[0].id;
  const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>Partie ${NET.code}</h3><p>Donne ce code aux autres joueurs</p></div><button class="x" id="qx">✕</button></div>
    <div class="code">${NET.code.split('').map((ch) => `<span>${ch}</span>`).join('')}</div>
    ${shareUrl() ? '<button class="ghost wide" id="inv">📤 Inviter (WhatsApp, SMS, QR code…)</button>' : ''}
    <h4>Joueurs (${n}/4)</h4>
    <div class="slots">${[0, 1, 2, 3].map((i) => { const p = NET.lobby[i]; return p ? `<div class="slot" style="--c:${SEATS[i].c};--d:${SEATS[i].d}"><span>${p.kind === 'bot' ? '🤖' : p.emo}</span><b>${esc(p.name)}</b><small>${p.kind === 'host' ? 'toi' : p.kind === 'bot' ? BOTLV[p.bot] : 'connecté'}</small></div>` : `<div class="slot empty" style="--c:${SEATS[i].c}"><span>⏳</span></div>`; }).join('')}</div>
    <div class="btns"><button class="ghost" id="addb" ${n >= 4 ? 'disabled' : ''}>＋ Robot</button><button class="ghost" id="remb" ${NET.lobby.some((x) => x.kind === 'bot') ? '' : 'disabled'}>− Robot</button></div>
    <div class="seg" id="tm"><button data-t="0" class="${NET.tmode ? '' : 'on'}">Une partie</button><button data-t="1" class="${NET.tmode ? 'on' : ''}">🏆 Mini-tournoi</button></div>
    <h4 id="gh">${NET.tmode ? 'Choisis les jeux, dans l’ordre' : 'Choisis le jeu'}</h4>
    ${NET.tmode ? '<div class="btns" style="margin:0 0 8px"><button class="ghost" id="rnd">🎲 5 jeux au hasard</button><button class="ghost" id="clr">Effacer</button></div>' : ''}
    <div class="gpick">${GAMES.map((g) => `<button data-g="${g.id}" class="${(NET.tmode ? NET.tlist.includes(g.id) : g.id === sel) ? 'on' : ''} ${NET.tmode && !netCompat(g, n) ? 'off' : ''}" style="--a:${g.grad[0]};--b:${g.grad[1]}"><span>${g.icon}</span>${g.name}<i class="ord">${NET.tmode && NET.tlist.includes(g.id) ? NET.tlist.indexOf(g.id) + 1 : ''}</i></button>`).join('')}</div>
    <p class="need" id="need"></p>
    <button class="go" id="go">Lancer</button>`);
  NET.gid = sel;
  // en tournoi, on ne garde que les jeux jouables à ce nombre de joueurs
  NET.tlist = NET.tlist.filter((id) => netCompat(GMAP[id], n));
  const check = () => {
    if (NET.tmode) {
      const k = NET.tlist.length; $('#go', s).disabled = k < 2; $('#go', s).textContent = k >= 2 ? 'Lancer le tournoi (' + k + ' jeux)' : 'Lancer le tournoi';
      $('#need', s).textContent = k < 2 ? 'Choisis au moins 2 jeux (les jeux grisés ne se jouent pas à ' + n + ').' : NET.tlist.map((id) => GMAP[id].icon).join(' → ');
      s.querySelectorAll('[data-g]').forEach((b) => { const i = NET.tlist.indexOf(b.dataset.g); b.classList.toggle('on', i >= 0); b.querySelector('.ord').textContent = i >= 0 ? i + 1 : ''; });
      return;
    }
    const g = GMAP[NET.gid]; const ok = (n >= g.min || g.min >= 4) && (!g.onlineMax || n <= g.onlineMax); $('#go', s).disabled = !ok; $('#go', s).textContent = 'Lancer'; $('#need', s).textContent = ok ? '' : 'En attente d’au moins un autre joueur (ou ajoute un robot).';
  };
  s.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { NET.tmode = b.dataset.t === '1'; hostLobby(); }));
  s.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
    if (NET.tmode) { const id = b.dataset.g; if (!netCompat(GMAP[id], n)) return; const i = NET.tlist.indexOf(id); if (i >= 0) NET.tlist.splice(i, 1); else NET.tlist.push(id); check(); return; }
    NET.gid = b.dataset.g; s.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('on', x === b)); check();
  }));
  if ($('#rnd', s)) $('#rnd', s).onclick = () => { NET.tlist = shuffle(GAMES.filter((g) => netCompat(g, n) && !g.board).map((g) => g.id)).slice(0, 5); check(); };
  if ($('#clr', s)) $('#clr', s).onclick = () => { NET.tlist = []; check(); };
  $('#addb', s).onclick = () => { if (NET.lobby.length < 4) { NET.lobby.push({ kind: 'bot', name: BOT_NAMES[NET.lobby.length % 4], emo: '🤖', bot: DB.diff || 2 }); hostLobby(); } };
  $('#remb', s).onclick = () => { for (let i = NET.lobby.length - 1; i >= 0; i--) if (NET.lobby[i].kind === 'bot') { NET.lobby.splice(i, 1); break; } hostLobby(); };
  $('#qx', s).onclick = netLeave;
  const inv = $('#inv', s);
  if (inv) inv.onclick = () => {
    const w = document.createElement('div'); w.className = 'sheet-wrap on top2';
    w.innerHTML = `<div class="sheet center"><h3 class="ttl">Inviter à la partie ${NET.code}</h3>${shareBlock(shareUrl(), NET.code)}<div class="btns"><button class="go" id="ok">Fermer</button></div></div>`;
    document.body.appendChild(w); bindShare(w, shareUrl(), NET.code); $('#ok', w).onclick = () => w.remove(); w.addEventListener('click', (e) => { if (e.target === w) w.remove(); });
  };
  $('#go', s).onclick = () => { NET.tour = NET.tmode ? { list: NET.tlist.slice(), idx: 0, pts: NET.lobby.map(() => 0), names: NET.lobby.map((x) => ({ name: x.name, emo: x.kind === 'bot' ? '🤖' : x.emo })) } : null; hostStart(); };
  s.onclick = null; // pas de fermeture en touchant le fond
  check();
}
function hostStart() {
  const g = GMAP[NET.tour ? NET.tour.list[NET.tour.idx] : NET.gid];
  const players = NET.lobby.slice(0, g.onlineMax || g.max).map((x) => ({ name: x.name, emo: x.kind === 'bot' ? '🤖' : x.emo, bot: x.kind === 'bot' ? x.bot : 0, pid: x.pid }));
  while (players.length < g.min) players.push({ name: BOT_NAMES[players.length % 4], emo: '🤖', bot: DB.diff || 2 });
  closeSheet();
  if (g.tilt && DB.tilt !== false) tiltStart(); else tiltStop();
  NET.inGame = true;
  CUR = { gid: g.id, players, mode: 'host' };
  NET.lobby.forEach((x, i) => { x.left = 0; if (x.conn) x.conn.send({ t: 'start', gid: g.id, seat: i, players }); });
  const st = newState(g, players);
  startEngine(g, st, 'host', { mySeat: 0, onOver: (rk) => onlineOver(rk, true) });
}
function onlineOver(rk, isHost, tour) {
  stopEngine();
  const g = GMAP[CUR.gid];
  const mine = rk.find((r) => r.seat === E.mySeat);
  const me = myIdentity();
  if (mine && me.pid) { const pl = CUR.players.map((p, i) => (i === E.mySeat ? Object.assign({}, p, { pid: me.pid }) : Object.assign({}, p, { pid: null }))); award(rk, pl, CUR.gid); }
  if (isHost && NET.tour) { const T = NET.tour; for (const r of rk) if (r.seat < T.pts.length) T.pts[r.seat] += TOUR_PTS[r.place] || 0; tour = T; }
  if (isHost) { netBroadcast({ t: 'over', rk, tour: NET.tour }); NET.inGame = false; }
  const w = rk.filter((r) => r.place === 0);
  const title = w.length > 1 ? 'Égalité !' : `${CUR.players[w[0].seat].emo} ${esc(CUR.players[w[0].seat].name)} gagne !`;
  playSfx('big');
  const s = sheet(`<div class="res"><div class="trophy">🏆</div><h2>${title}</h2><p class="sub">${g.icon} ${g.name}</p>${rankList(rk, CUR.players)}
    ${tour ? tourTable(tour) : ''}
    <div class="btns">${isHost ? (tour ? (tour.idx + 1 < tour.list.length ? `<button class="go" id="next">Jeu suivant : ${GMAP[tour.list[tour.idx + 1]].icon} ${GMAP[tour.list[tour.idx + 1]].name}</button>` : '<button class="go" id="other">Nouveau tournoi</button>') : '<button class="go" id="again">Rejouer</button><button class="ghost" id="other">Changer de jeu</button>') : '<p class="hint">L’hôte choisit la suite…</p>'}<button class="ghost" id="quit">Quitter</button></div></div>`, 'center');
  confetti(s);
  if (isHost) {
    if ($('#again', s)) $('#again', s).onclick = () => hostStart();
    if ($('#next', s)) $('#next', s).onclick = () => { NET.tour.idx++; hostStart(); };
    if ($('#other', s)) $('#other', s).onclick = () => { NET.tour = null; hostLobby(); };
  }
  $('#quit', s).onclick = netLeave;
}

/* ---------- Invité ---------- */
async function netJoin(code) {
  if (NET.joining) return; NET.joining = true; NET.joined = false; NET.rejoining = false; NET.hostAway = 0; setTimeout(() => (NET.joining = false), 4000);
  if (NET.peer) { try { NET.peer.destroy(); } catch (e) {} NET.peer = null; } /* jamais deux connexions à la fois depuis cet appareil */
  waitSheet('Connexion à la partie ' + code + '…');
  try { await loadPeer(); } catch (e) { return netErr('Le module en ligne n’a pas pu être chargé. Le jeu en ligne fonctionne dans la version installée (voir le fichier LISEZMOI).'); }
  const peer = new Peer(Object.assign({ debug: 0 }, window.PEER_OPTS || {})); NET.peer = peer; NET.host = false; NET.code = code;
  let opened = false;
  peer.on('open', () => {
    const c = peer.connect(PREFIX + code.toLowerCase(), { reliable: true, serialization: 'json' });
    NET.hostConn = c;
    c.on('open', () => { opened = true; c.send(Object.assign({ t: 'hello', ver: typeof APP_VER !== 'undefined' ? APP_VER : '' }, myIdentity())); });
    c.on('data', guestData);
    c.on('close', () => { if (NET.peer && c === NET.hostConn && !c._dead) { if (opened) netLost(); else netErr('La partie est terminée ou l’hôte s’est déconnecté.'); } });
    setTimeout(() => { if (!opened && NET.peer) netErr('Aucune partie trouvée avec le code ' + code + '. Vérifie le code, ou passez tous en Wi-Fi.'); }, 12000);
  });
  peer.on('error', (e) => { if (e.type === 'peer-unavailable') netErr('Aucune partie trouvée avec le code ' + code + '.'); else if (!E.running) netErr('Connexion impossible (' + e.type + ').'); });
}
function guestData(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'bye') { NET.code = ''; return netErr('L’hôte a fermé la partie.'); }
  if (d.t === 'hp') { NET.hostAway = d.on ? 1 : 0; E.lastHb = performance.now(); return; }
  if (d.t === 'hb') { NET.hostAway = 0; E.lastHb = performance.now(); return; }
  if (d.t === 'lobby' || d.t === 'start') NET.joined = true;
  if (d.t === 'full') return netErr('Cette partie est complète ou déjà commencée.');
  if (d.t === 'ver') { NET.code = ''; const mine = typeof APP_VER !== 'undefined' ? APP_VER : '?', newer = parseInt(String(d.v).slice(1)) > parseInt(String(mine).slice(1)); if (newer) { netErr('L’hôte a une version plus récente (' + d.v + '). Mise à jour de l’appli…'); setTimeout(() => { try { navigator.serviceWorker && navigator.serviceWorker.getRegistration().then((r) => r && r.update()); } catch (e) {} setTimeout(() => location.reload(), 1500); }, 1200); } else netErr('Ta version (' + mine + ') est plus récente que celle de l’hôte (' + d.v + '). Demande-lui de fermer puis rouvrir l’appli pour la mettre à jour.'); return; }
  if (d.t === 'dup') return netErr('Tu es déjà dans cette partie (sur cet appareil ou sous le même profil).');
  if (d.t === 'lobby') {
    NET.left = false; if (E.running) stopEngine();
    const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>Partie ${esc(d.code)}</h3><p>Connecté ! L’hôte choisit le jeu…</p></div><button class="x" id="qx">✕</button></div>
      <div class="slots">${[0, 1, 2, 3].map((i) => { const p = d.players[i]; return p ? `<div class="slot" style="--c:${SEATS[i].c};--d:${SEATS[i].d}"><span>${p.emo}</span><b>${esc(p.name)}</b><small>${p.kind === 'host' ? 'hôte' : p.kind === 'bot' ? 'robot' : ''}</small></div>` : `<div class="slot empty" style="--c:${SEATS[i].c}"><span>⏳</span></div>`; }).join('')}</div>
      <div class="spin"></div>`);
    $('#qx', s).onclick = netLeave;
  } else if (d.t === 'start') {
    NET.left = false; closeSheet();
    if (GMAP[d.gid] && GMAP[d.gid].tilt && DB.tilt !== false) tiltStart(); else tiltStop();
    CUR = { gid: d.gid, players: d.players, mode: 'guest' };
    E.st = null; E.lastS = performance.now();
    startEngine(GMAP[d.gid], null, 'guest', { mySeat: d.seat });
  } else if (d.t === 's') {
    if (!E.running || E.mode !== 'guest') return;
    try { E.st = JSON.parse(d.s); E.lastS = performance.now(); NET.hostAway = 0; } catch (e) { return; }
    if (d.ev) d.ev.forEach(playSfx);
  } else if (d.t === 'over') {
    if (NET.left) { guestWait('Le jeu est terminé. L’hôte choisit la suite…'); return; }
    if (E.mode === 'guest') onlineOver(d.rk, false, d.tour);
  }
}

/* Classement du mini-tournoi (3 / 2 / 1 / 0 point selon la place à chaque jeu) */
function tourTable(T) {
  const last = T.idx + 1 >= T.list.length;
  const order = T.pts.map((v, i) => ({ i, v })).sort((a, b) => b.v - a.v);
  const top = order[0].v, champs = order.filter((o) => o.v === top);
  return `<div class="tour"><h4>${last ? '🏆 Fin du tournoi' : '🏆 Tournoi · jeu ' + (T.idx + 1) + ' sur ' + T.list.length}</h4>
    ${last ? `<p class="champ">${champs.map((o) => T.names[o.i].emo + ' ' + esc(T.names[o.i].name)).join(' & ')} ${champs.length > 1 ? 'remportent' : 'remporte'} le tournoi !</p>` : ''}
    <ol class="rank">${order.map((o, k) => `<li style="--c:${SEATS[o.i].c}"><span class="m">${MEDALS[order.findIndex((q) => q.v === o.v)] || ''}</span><span class="e">${T.names[o.i].emo}</span><b>${esc(T.names[o.i].name)}</b><span class="s">${o.v} pt${o.v > 1 ? 's' : ''}</span></li>`).join('')}</ol>
    <p class="hint">${T.list.map((id, k) => `<span style="opacity:${k <= T.idx ? 1 : 0.45}">${GMAP[id].icon}</span>`).join(' → ')}</p></div>`;
}

/* ===================================================================
   Connexion qui tient : arrière-plan (geste vers le haut), écran éteint, Wi-Fi qui saute
   - l'hôte prévient quand il sort de l'appli (le jeu se met en pause chez tout le monde),
     reste joignable (reconnexion au service) et envoie un signe de vie chaque seconde ;
   - l'invité se reconnecte tout seul (jusqu'à 2 minutes) et reprend sa place ;
   - l'écran reste allumé pendant une partie en ligne.
   =================================================================== */
function netLost() {
  if (NET.host || !NET.code || NET.rejoining) return;
  NET.rejoining = true; NET.rjT0 = NET.rjT0 || performance.now(); NET.rjN = 0; netRejoinTry();
}
function netRejoinTry() {
  if (!NET.rejoining || NET.host || !NET.code) return;
  if (performance.now() - NET.rjT0 > 120000) { NET.rejoining = false; NET.rjT0 = 0; netErr('Connexion perdue avec l’hôte. Vérifie Internet puis rejoins la partie avec le code ' + NET.code + '.'); return; }
  NET.rjN++; const code = NET.code, old = NET.peer, oc = NET.hostConn;
  if (oc) oc._dead = 1;
  setTimeout(() => { try { if (old) old.destroy(); } catch (e) {} }, 0);
  let peer; try { peer = new Peer(Object.assign({ debug: 0 }, window.PEER_OPTS || {})); } catch (e) { setTimeout(netRejoinTry, 3000); return; }
  NET.peer = peer; let ok = false;
  peer.on('open', () => {
    if (NET.peer !== peer) return;
    const c = peer.connect(PREFIX + code.toLowerCase(), { reliable: true, serialization: 'json' }); NET.hostConn = c;
    c.on('open', () => { ok = true; NET.rejoining = false; NET.rjT0 = 0; E.lastS = performance.now(); c.send(Object.assign({ t: 'hello', re: 1, ver: typeof APP_VER !== 'undefined' ? APP_VER : '' }, myIdentity())); });
    c.on('data', guestData);
    c.on('close', () => { if (NET.peer === peer && c === NET.hostConn && !c._dead) netLost(); });
  });
  peer.on('error', () => {});
  setTimeout(() => { if (!ok && NET.rejoining && NET.peer === peer) netRejoinTry(); }, 7000);
}
const NETV = { wl: null, hb: 0 };
async function netWake(on) { try { if (on && 'wakeLock' in navigator && !NETV.wl && document.visibilityState === 'visible') { NETV.wl = await navigator.wakeLock.request('screen'); NETV.wl.addEventListener('release', () => (NETV.wl = null)); } else if (!on && NETV.wl) { NETV.wl.release(); NETV.wl = null; } } catch (e) {} }
document.addEventListener('visibilitychange', () => {
  const vis = document.visibilityState === 'visible', online = NET.peer && NET.code;
  if (!online) return;
  if (NET.host) {
    try { netBroadcast({ t: 'hp', on: vis ? 0 : 1 }); } catch (e) {}
    if (vis) { E.lastT = performance.now(); try { if (NET.peer.disconnected && !NET.peer.destroyed) NET.peer.reconnect(); } catch (e) {} if (E.st && E.running) netBroadcastState(E.st, []); }
  } else if (vis) {
    const stale = NET.joined && (!NET.hostConn || !NET.hostConn.open || (!NET.hostAway && performance.now() - Math.max(E.lastS || 0, E.lastHb || 0) > 6000));
    if (stale) netLost();
  }
  if (vis) netWake(E.running); else netWake(false);
});
setInterval(() => {
  if (!NET.peer || !NET.code) return;
  if (NET.host) { try { netBroadcast({ t: document.visibilityState === 'visible' ? 'hb' : 'hp', on: 1 }); } catch (e) {} if (document.visibilityState === 'visible' && E.running) netWake(true); return; } /* signe de vie (marche aussi en arrière-plan, au ralenti) */
  if (document.visibilityState !== 'visible' || NET.rejoining) return;
  const now = performance.now(), last = Math.max(E.lastS || 0, E.lastHb || 0), quiet = last ? now - last : 0;
  if (!NET.joined) return;
  if (!NET.hostConn || !NET.hostConn.open) { netLost(); return; }
  if (!NET.hostAway && quiet > 9000) netLost(); /* plus aucune nouvelle : la connexion est morte même si elle paraît ouverte */
  if (E.running) netWake(true);
}, 1000);
