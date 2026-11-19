# How to create better pie charts in Metabase | readability tips (011) → « Créer de meilleurs camemberts »

Livrée : `videos_fr/Créer de meilleurs camemberts - FR (doublage Clémence).mp4` (115,5 s, Metabase 0.65.6.1 FR, **thème sombre**, voix Clémence ; prise 2 après QA). Détail : `docs/RETEX.md` §19.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (20 phrases, 38 actions à 4 i/s, 13 zooms ×1,595 remesurés par SIFT, dont 3 avec panoramiques) |
| `preparer_donnees.py` | Postgres local (`tacopg`, port 5433) ajouté comme base « Taco Shop », **import CSV réel** « Commandes Taco Shop » (colonnes « Plat », « Commandes », valeurs de l'original) dans la collection « Taco Shop » ; nombres au format français ; `--reset` supprime les questions des prises précédentes |
| `scenes.js` | scénario (6 scènes : accueil → éditeur → camembert → réglages Affichage → survols des parts → couleurs) |
| `config.json` | `color_scheme: "dark"` (thème sombre comme l'original), viewport 1600×800 (fenêtre 1668×834 de l'original), fond bleu `#59A0DE`, zooms en point fixe avec panoramiques, carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin : fond de l'original, « Merci d'avoir regardé ! » / « Abonnez-vous » |
| `script_fr.json` (20 répliques, `texte_oral` pour « Fries » et les pourcentages), `sous_titres_fr.json` | texte FR (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire : `preparer_donnees.py` (une fois) puis `--reset`, compte neuf, `moteur.js --record`, voix (`generer_voix_api.py` puis `assembler_voix.py --duree 115.54`), `rendu_parallele.py`.
