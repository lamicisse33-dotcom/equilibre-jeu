/* ═══════════════════════════════════════════════════════════════════════
   ⚖️  ÉQUILIBRE — Les 4 Piliers de Vie · Service Worker
   © 2026 KHALAM (Khadi & Lamine). Tous droits réservés.

   Création originale protégée par le droit d'auteur. Aucune licence n'est
   accordée. Reproduction, modification, diffusion ou exploitation, totale
   ou partielle, interdites sans autorisation écrite préalable des auteurs.
   ═══════════════════════════════════════════════════════════════════════ */

/* Service Worker — Équilibre (PWA)
   - Rend l'app installable (iPhone/Android) et jouable hors-ligne.
   - HTML : réseau d'abord (tes mises à jour s'appliquent en ligne), repli cache hors-ligne.
   - Icônes/manifeste : cache d'abord.
   Pense à changer VERSION quand tu déploies une nouvelle version du jeu. */
const VERSION = "equilibre-v99-09";
const SHELL = [
  "./",
  "./index.html",
  "./duel-presence.js?v=1",
  "./table-equilibre.webp",
  "./sphere-piliers.css?v=99.01",
  "./sphere-piliers.js?v=99.01",
  "./pilier-spiritualite.webp",
  "./pilier-amour.webp",
  "./pilier-sante.webp",
  "./pilier-argent.webp",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  // Les cinq décors theme-*.webp ne sont pas déployés : retirés du cache,
  // ils faisaient échouer l'installation du service worker (addAll est
  // tout ou rien — un seul 404 et AUCUN fichier n'était mis en cache).
  // Les images du Bonus du Sage sont désormais EMBARQUÉES dans index.html :
  // plus de dossier assets/ à déployer, donc plus rien à mettre en cache ici.
];

self.addEventListener("message", function(e){
  // Déclenché par la bannière "Mettre à jour" côté page
  if(e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("install", function(e){
  // On n'active PAS d'office : le nouveau SW attend que le joueur accepte la mise à jour
  // (évite de recharger en pleine partie). La page propose la bannière puis envoie SKIP_WAITING.
  e.waitUntil(
    caches.open(VERSION).then(function(cache){
      // best-effort : on ne bloque pas l'installation si une ressource manque
      return Promise.allSettled(SHELL.map(function(u){ return cache.add(u); }));
    })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k!==VERSION; })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url = new URL(req.url);

  // Ressources externes (PeerJS, Google Fonts…) : on laisse le navigateur gérer (réseau)
  if(url.origin !== self.location.origin) return;

  var estHTML = req.mode === "navigate" ||
                (req.headers.get("accept")||"").indexOf("text/html") !== -1;

  if(estHTML){
    // Réseau d'abord → cache en repli (hors-ligne)
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put("./index.html", copy); });
        return res;
      }).catch(function(){
        return caches.match(req).then(function(m){ return m || caches.match("./index.html"); });
      })
    );
    return;
  }

  // Statique (icônes, manifeste) : cache d'abord → réseau
  e.respondWith(
    caches.match(req).then(function(m){
      return m || fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put(req, copy); });
        return res;
      }).catch(function(){ return m; });
    })
  );
});
