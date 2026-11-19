# How to create custom columns (015) — Metabase 0.65.6.1 en français

Livrable : `videos_fr/Créer des colonnes personnalisées - FR (doublage Clémence).mp4` (338 s, voix Clémence, sans sous-titres).

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (60 phrases, 91 actions à 4 i/s, 8 zooms mesurés par SIFT, carte de titre et diapositives dans `hors_metabase`) |
| `preparer_donnees.py` | copie **Postgres** (conteneur `custompg`, port 5434) des tables Analytic Events et Accounts de la base d'exemple, ajoutée sous le nom « Sample Database » (la base d'exemple H2 de la 0.65 ne gère pas les expressions régulières : ni `regexExtract`, ni « Extraire domaine… ») ; la base H2 est retirée ; `--reset` avant chaque prise |
| `scenes.js` | 4 scènes : `tableau` (70-128 s), `chemin` (128-176 s, `regexExtract`), `jours` (176-253 s, `datetimeDiff`, `/ 7`), `statut` (253-331 s, `case`, filtre, distribution) ; frappe réelle au clavier, choix dans l'autocomplétion, modèles d'arguments de la 0.65 remplis par Tab |
| `cartes.py`, `capture_titre.js`, `cartes/` | carte de titre FR (capture réelle de l'éditeur d'expression FR) et diapositives FR sur le fond de l'original ; textes dans `titres_fr.json` |
| `config.json` | viewport 1440×890 (fenêtre de l'original 1382×854), 8 zooms à point fixe, cartes 0-70,6 s, fondu et logo de fin |
| `script_fr.json`, `sous_titres_fr.json` | voix FR (60 répliques) et sous-titres, 0 bloquant au glossaire |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise retenue |

Refaire une prise :
```bash
python3 projets/how-to-create-custom-columns/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-create-custom-columns)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-create-custom-columns --record travail/how-to-create-custom-columns/raw.mkv
```
Cartes : `node projets/how-to-create-custom-columns/capture_titre.js && python3 projets/how-to-create-custom-columns/cartes.py`.
