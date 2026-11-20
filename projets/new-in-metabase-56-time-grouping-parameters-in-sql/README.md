# New in Metabase 56: Time grouping parameters in SQL (046) → « Paramètres de regroupement temporel en SQL »

Livrée : `videos_fr/Paramètres de regroupement temporel en SQL - FR (doublage Clémence).mp4` (67,85 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §43.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 21 phrases, actions relevées à 10 i/s, 9 zooms en point fixe (SIFT ; `detecter_zooms.py` n'en trouvait aucun), SQL exact, réglages de la variable, passages hors Metabase (`hors_metabase`) |
| `preparer_donnees.py` | recopie les 8 tables de la base d'exemple (SQLite en 0.65) dans un **PostgreSQL** frère (`samplepg`, port 5435) nommé « Sample Database » : avec SQLite, le regroupement temporel renvoie du **texte** (`DATE(…, 'start of month')`), donc pas de courbe temporelle ; `--reset` retire la base d'exemple SQLite que Metabase recrée à chaque démarrage et recrée la question « Produits par période » (carte de titre) |
| `scenes.js` | carte de titre (widget « Date » ouvert sur une question enregistrée), coupe vers l'accueil sous la carte, puis la démo : « Nouveau » → « Requête SQL », requête collée (`insertText`, vérifiée), « Type de variable » → « Regroupement temporel », « Champ à associer » → Products → Created At, widget Année / Trimestre / Mois et exécutions, « Visualisation » → « Courbe » → « Terminé » ; fonctions IA masquées (« Exploration IA », boutons Metabot, aide « Ctrl + Shift + i » de l'éditeur vide), apostrophes doublées de la traduction corrigées |
| `config.json` | viewport 1446×848 à dpr 1,66 (interface de l'original à l'échelle 1:1 : fenêtre de 1446 px), fenêtre à (237, 115) sur fond `#58A2E1`, 9 zooms dont un panoramique, carte de titre, cartes de fin |
| `carte_fin.py`, `fin_fr.png`, `fin_capture.png`, `fin_fond.png`, `fin_noir.png` | carte de fin de l'original refaite : « Merci de votre attention ! », « Subscribe » effacé, disque = logo de points, vignette = image réelle de la fin de la démo FR ; transition de l'original (noir, fond clair, éléments en fondu) |
| `script_fr.json` (19 répliques), `sous_titres_fr.json` (22) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-56-time-grouping-parameters-in-sql/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-56-time-grouping-parameters-in-sql)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-56-time-grouping-parameters-in-sql --record travail/new-in-metabase-56-time-grouping-parameters-in-sql/raw.mkv
python3 projets/new-in-metabase-56-time-grouping-parameters-in-sql/carte_fin.py travail/new-in-metabase-56-time-grouping-parameters-in-sql/raw.mkv
```
