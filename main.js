// Ajout pour VIDAA : hors Samsung, Nuvio tourne en mode navigateur (lecteur HTML5 au lieu d'AVPlay).
var isRealTizen = !!window.tizen;
window.__NUVIO_PLATFORM__ = isRealTizen ? "tizen" : "browser";
window.__NUVIO_TIZEN_ENGINEFS_SERVICE_ENABLED__ = isRealTizen;
window.__NUVIO_TIZEN_ENGINEFS_SERVICE_ID__ = "NuvioTV001.EngineFsService";
window.__NUVIO_TIZEN_PLUGIN_SERVICE_ENABLED__ = isRealTizen;
window.__NUVIO_TIZEN_PLUGIN_SERVICE_ID__ = "NuvioTV001.PluginService";

var tvInput = window.tizen && window.tizen.tvinputdevice;
if (tvInput && typeof tvInput.registerKey === "function") {
  // Registered once here, before the app bundle loads, so the keys work during
  // the compatibility gate. The Tizen adapter skips its own registration when
  // this flag is set (the two lists used to overlap on eight media keys).
  [
    "Back",
    "Return",
    "Info",
    "MediaPlay",
    "MediaPause",
    "MediaPlayPause",
    "MediaStop",
    "MediaFastForward",
    "MediaRewind",
    "MediaTrackPrevious",
    "MediaTrackNext"
  ].forEach(function registerKey(keyName) {
    try {
      tvInput.registerKey(keyName);
    } catch (_) {}
  });
  window.__NUVIO_TIZEN_MEDIA_KEYS_REGISTERED__ = true;
}

function loadScript(src) {
  var script = document.createElement("script");
  script.async = false;
  script.src = src;
  script.defer = false;
  script.onerror = function handleStartupScriptError() {
    if (window.NuvioBootGuard) {
      window.NuvioBootGuard.scriptFailed(src);
    }
  };
  if (window.NuvioBootGuard) {
    window.NuvioBootGuard.stage("Loading " + src);
  }
  document.body.appendChild(script);
}

function startNuvioApp() {
  // Ajout : ?v= force la TV à reprendre les nouveaux fichiers au lieu de ceux en cache.
  loadScript("nuvio.env.js?v=165");
  // assets/libs/qrcode-generator.js is loaded on demand by the QR screens.
  loadScript(window.NuvioBootGuard.resolveAppBundle() + "?v=165");
}

if (isRealTizen && window.NuvioBootGuard && typeof window.NuvioBootGuard.runCompatibilityGate === "function") {
  window.NuvioBootGuard.runCompatibilityGate({"platform":"tizen","minVersion":3,"minChrome":38,"requiredLabel":"Samsung Tizen 3.0+ · Chromium 38+ (2017+)"}, startNuvioApp);
} else {
  startNuvioApp();
}
