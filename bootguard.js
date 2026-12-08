/* Filet de sécurité au démarrage (écrit en JavaScript ancien pour fonctionner sur tous les appareils) :
   si le jeu ne démarre pas, on affiche l'erreur et un bouton pour réparer, au lieu d'un écran figé. */
(function () {
  function show(msg) {
    if (window._recreOK) return;
    var d = document.getElementById('recre-err');
    if (!d) { d = document.createElement('div'); d.id = 'recre-err'; d.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#0d1022;color:#fff;font:17px sans-serif;padding:28px;overflow:auto'; (document.body || document.documentElement).appendChild(d); }
    d.innerHTML = '<h2 style="margin-top:0">La Récré n’a pas pu démarrer</h2><p>Message à envoyer à Claude :</p><p><code style="color:#ffd84a;word-break:break-all">' + String(msg).replace(/</g, '&lt;') + '</code></p><p style="opacity:.6;font-size:13px">' + navigator.userAgent + '</p>' +
      '<p><button id="recre-fix" style="font-size:20px;padding:14px 22px;border-radius:14px;border:0;background:#ffd84a">Réparer et recharger</button></p>' +
      '<p><button id="recre-wipe" style="font-size:15px;padding:10px 16px;border-radius:12px;border:0;background:#555;color:#fff">Effacer aussi mes réglages et recharger</button></p>';
    function clean(wipe) {
      var p = [];
      try { if (wipe) localStorage.clear(); } catch (e) {}
      try { if (navigator.serviceWorker) p.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) {}
      try { if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (e) {}
      Promise.all(p).then(function () { location.reload(); }, function () { location.reload(); });
    }
    document.getElementById('recre-fix').onclick = function () { clean(false); };
    document.getElementById('recre-wipe').onclick = function () { clean(true); };
  }
  window._recreShow = show;
  window.addEventListener('error', function (e) { show((e.message || 'erreur') + ' (' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0) + ')'); });
  window.addEventListener('load', function () { setTimeout(function () { if (!window._recreOK) show('le jeu ne s’est pas affiché au bout de 10 secondes'); }, 10000); });
})();
