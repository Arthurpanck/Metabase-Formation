# How to create better bar charts in Metabase (readability tips) (008) → « Créer de meilleurs graphiques en barres »

Livrée : `videos_fr/Créer de meilleurs graphiques en barres - FR (doublage Clémence).mp4` (105,47 s, Metabase 0.65.6.1 FR, **thème sombre**, voix Clémence). Détail : `docs/RETEX.md` §17.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 11 phrases (découpe par mots des phrases 1, 2 et 8), 47 actions relevées à 4 i/s (arrivée ≠ clic), 12 zooms remesurés par SIFT avec leurs panoramiques |
| `scenes.js` | scénario d'un seul tenant : accueil → Nouveau → Question → Sample Database → Products → Moyenne de Price par Category → réglages (Devise, valeurs affichées) → Éditeur → tri décroissant → réglages Axes (libellé Y désactivé, lignes et graduations masquées) → Terminé |
| `config.json` | viewport 1752×828 CSS (fenêtre de l'original 1674×790 px, barre latérale à 18,5 %), `"theme": "dark"` (compte neuf en mode sombre), fond bleu uni `#4E9BE0`, 12 zooms en point fixe avec panoramiques, fondu vers la carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin FR « Merci d'avoir regardé ! » (l'original : « Thanks for watching! » + « Subscribe ») |
| `preparer_donnees.py` | aucun objet à recréer (question ad hoc sur la table Products) ; `--reset` supprime ce qu'une prise a créé |
| `script_fr.json` (24 répliques posées pour 22 clips générés : après QA, clips 5 et 20 coupés dans leurs silences → `travail/…/clips2/`), `sous_titres_fr.json` (23) | texte FR (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée (prise 2) |

Refaire : `Xvfb :99 -screen 0 2700x1488x24` (capture 2628×1242 : plus large que l'écran par défaut), `preparer_donnees.py --reset`,
compte neuf (`nouvel_utilisateur.py`, qui applique le thème sombre), `moteur.js --record`, voix (`generer_voix_api.py` puis
`assembler_voix.py --duree 105.47`), `rendu_parallele.py` (vidéo seule) puis multiplexage de `voix_fr.wav` (`-c:v copy`).
