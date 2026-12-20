# Nuvio Web (copie hébergée)

Copie de l'app web officielle **Nuvio TV 1.6.5**, extraite de `NuvioTV-Tizen-1.6.5.wgt`
publié par NuvioMedia : https://github.com/NuvioMedia/NuvioTVSmart/releases/tag/1.6.5

Code source : https://github.com/NuvioMedia/NuvioTVSmart — licence GPL-3.0 (voir `LICENSE`).

Hébergée sur GitHub Pages pour être installée sur une TV Hisense/VIDAA via `hisense://debug`.

Modifications pour VIDAA (marquées « Ajout » dans le code) :
- `main.js` : hors Samsung, Nuvio tourne en mode navigateur (lecteur HTML5 au lieu d'AVPlay), sans les services Tizen.
- `index.html` + `tv.html` : Nuvio tourne dans un cadre 1920×1080 réduit à la taille de l'écran (le navigateur VIDAA ignore la balise viewport).
- `vidaa-audio.js` : si le son n'est pas décodé au démarrage d'une vidéo, relance la piste audio (le navigateur VIDAA ne sort parfois pas le son avant un changement de piste). Messages à l'écran désactivés (SHOW dans le fichier), journal dans localStorage `nuvio.vidaaAudioLog`.
- `?v=` / `b=` dans les adresses des scripts : force la TV à recharger les nouveaux fichiers après une mise à jour.
- Pages ajoutées : `install.html` (ajoute Nuvio à la liste des apps VIDAA), `check.html`, `size.html` (diagnostics).
