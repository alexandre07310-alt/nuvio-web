/*
 * Ajout pour VIDAA : au démarrage d'une vidéo, le navigateur VIDAA ne sort parfois pas
 * le son tant qu'on ne change pas de piste audio à la main. Ce script surveille le
 * lecteur principal de Nuvio (#videoPlayer) : si le son n'est pas décodé juste après le
 * démarrage, il relance la piste audio comme le ferait un changement de piste.
 * ES5 uniquement (vieux moteur du navigateur VIDAA).
 */
(function () {
  "use strict";
  if (window.tizen || window.webOS || window.PalmSystem) return;
  // Seulement dans notre cadre VIDAA (tv.html → index.html?frame=1).
  if (!/[?&]frame=1/.test(location.search)) return;

  var FORCE = /[?&]vidaaAudioTest=1/.test(location.search); // test : agit même si le son marche
  var SHOW = false; // messages à l'écran : true pour diagnostiquer (le journal reste dans localStorage)
  var LOG_KEY = "nuvio.vidaaAudioLog";

  function toast(text) {
    if (!SHOW) return;
    var d = document.createElement("div");
    d.textContent = text;
    d.style.cssText = "position:fixed;left:40px;bottom:40px;z-index:2147483647;" +
      "background:rgba(0,0,0,.8);color:#fff;font:26px sans-serif;padding:12px 20px;" +
      "border-radius:10px;pointer-events:none;max-width:1500px";
    (document.body || document.documentElement).appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 8000);
  }

  function log(entry) {
    try {
      var list = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
      entry.at = new Date().toISOString();
      list.push(entry);
      localStorage.setItem(LOG_KEY, JSON.stringify(list.slice(-30)));
    } catch (e) {}
  }

  function decoded(v) {
    var n = v.webkitAudioDecodedByteCount;
    return typeof n === "number" ? n : null;
  }

  function trackList(v) {
    var t = v.audioTracks;
    return t && typeof t.length === "number" ? t : null;
  }

  function enabledIndex(t) {
    for (var i = 0; i < t.length; i += 1) if (t[i] && t[i].enabled) return i;
    return -1;
  }

  function enableOnly(t, idx) {
    for (var i = 0; i < t.length; i += 1) {
      try { t[i].enabled = i === idx; } catch (e) {}
    }
  }

  // Compte d'octets audio décodés au début et à la fin d'une courte attente.
  function measure(v, ms, done) {
    var before = decoded(v);
    setTimeout(function () { done(before, decoded(v)); }, ms);
  }

  function progressing(a, b) {
    return a !== null && b !== null && b > a;
  }

  function stillPlaying(v, run) {
    return v.__vidaaAudioRun === run && !v.paused && !v.ended;
  }

  function describe(v, t, a, b) {
    return "pistes " + (t ? t.length : "?") + ", active " + (t ? enabledIndex(t) : "?") +
      ", son décodé " + a + "→" + b + (v.muted ? ", muet" : "") + ", volume " + v.volume;
  }

  function fix(v, run, info) {
    var t = trackList(v);
    if (t && t.length) {
      var idx = enabledIndex(t);
      if (idx < 0) idx = 0;
      // 1) On coupe puis on réactive la même piste.
      enableOnly(t, -1);
      setTimeout(function () {
        enableOnly(t, idx);
        measure(v, 1500, function (a, b) {
          if (!stillPlaying(v, run)) return;
          if (a === null || progressing(a, b) || t.length < 2) {
            toast("Son relancé (" + info + " ; après : " + a + "→" + b + ")");
            log({ action: "piste réactivée", info: info, after: a + "→" + b });
            return;
          }
          // 2) Toujours rien : comme à la main, on passe par une autre piste puis on revient.
          enableOnly(t, (idx + 1) % t.length);
          setTimeout(function () {
            enableOnly(t, idx);
            toast("Son relancé via une autre piste (" + info + ")");
            log({ action: "aller-retour de piste", info: info });
          }, 800);
        });
      }, 120);
      return;
    }
    // Pas de liste de pistes : un saut sur place relance le décodage, seulement si la
    // position actuelle est atteignable (sinon le lecteur repartirait du début).
    var pos = v.currentTime;
    if (!seekableAt(v, pos)) {
      toast("Pas de son détecté, relance impossible ici (" + info + ")");
      log({ action: "aucune (position non atteignable)", info: info });
      return;
    }
    try { v.currentTime = pos; } catch (e) {}
    toast("Son relancé par un saut sur place (" + info + ")");
    log({ action: "saut sur place", info: info });
  }

  function seekableAt(v, pos) {
    var r = v.seekable;
    if (!r || !r.length) return false;
    for (var i = 0; i < r.length; i += 1) {
      try { if (r.start(i) <= pos && pos <= r.end(i)) return true; } catch (e) {}
    }
    return false;
  }

  function check(v, run) {
    setTimeout(function () {
      if (!stillPlaying(v, run)) return;
      measure(v, 1200, function (a, b) {
        if (!stillPlaying(v, run)) return;
        var info = describe(v, trackList(v), a, b);
        if (progressing(a, b) && !FORCE) {
          toast("Son OK (" + info + ")");
          log({ action: "rien", info: info });
          return;
        }
        fix(v, run, info);
      });
    }, 1200);
  }

  // Les évènements média ne remontent pas, mais la phase de capture les voit passer.
  document.addEventListener("playing", function (event) {
    var v = event.target;
    if (!v || v.id !== "videoPlayer") return;
    var src = v.currentSrc || v.src || "";
    if (v.__vidaaAudioSrc === src) return; // déjà vérifié pour cette vidéo
    v.__vidaaAudioSrc = src;
    v.__vidaaAudioRun = (v.__vidaaAudioRun || 0) + 1;
    check(v, v.__vidaaAudioRun);
  }, true);
})();
