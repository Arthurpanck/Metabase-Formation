# New in Metabase 54: Custom expression UI and new functions (017) → « Nouveautés de Metabase 54 : éditeur d'expressions et nouvelles fonctions »

Livrée : `videos_fr/Nouveautés de Metabase 54 - éditeur d'expressions et nouvelles fonctions - FR (doublage Clémence).mp4` (71,6 s, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres ; prise 3, après QA). Détail : `docs/RETEX.md` §22.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (19 phrases, 23 actions à 4 i/s, 3 zooms ×1,8 mesurés par SIFT, avec panoramiques) |
| `preparer_donnees.py` | PostgreSQL local (`supapg`, port 5434) ajouté comme base « Supabase de Matt », table `followers` affichée « Abonnés » (colonnes « Date », « Abonnés ») ; `--reset` supprime les questions éventuellement enregistrées |
| `scenes.js` | scénario en une scène : « Colonne personnalisée » → collage d'un `case` → mise en forme automatique → « Combiner des colonnes » → « Navigateur de fonctions » → `text()` tapé avec autocomplétion (Tab) ; corrige à l'affichage les apostrophes doublées de la traduction Metabase (`d''autres`) |
| `config.json` | départ sur l'éditeur d'une question neuve (URL `/question/notebook#…`, base 2 / table 9 de `ids.json`), viewport 1600×852 (fenêtre 1558×830 de l'original), fond `#4F9CE2`, zooms en point fixe à étapes, carte de fin (fondu au noir : `noir.png`) |
| `carte_fin.py`, `fin_fr.png` | carte de fin (même carte que la vidéo 011) : « Merci d'avoir regardé ! » / « Abonnez-vous » |
| `script_fr.json` (18 répliques, dont une découpée dans le clip de la précédente), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire : `preparer_donnees.py` (une fois ; si les ids de `ids.json` changent, refaire l'URL `start` de `config.json`) puis `--reset`, compte neuf, `moteur.js --record`, voix (`generer_voix_api.py` puis `assembler_voix.py`), `rendu_parallele.py`.
