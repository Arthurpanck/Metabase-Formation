# New in Metabase 59: Boxplot charts (052) → « Les boîtes à moustaches »

Livrée : `videos_fr/Les boîtes à moustaches - FR (doublage Clémence).mp4` (79,0 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §50.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 15 phrases, actions relevées à 4-20 i/s, un zoom ×1,481 à panoramiques (SIFT ; `detecter_zooms.py` n'en trouvait aucun), infobulle Gizmo, carte de fin décrite image par image (`habillage.carte_fin`) |
| `preparer_donnees.py` | aucun objet à créer (question ad hoc, `config.json > start`) ; Price passe en devise (l'original affiche « $180.00 ») ; `--reset` supprime les questions qu'une prise aurait enregistrées |
| `scenes.js` | départ sur la question en boîte à moustaches, panneau « Données » ouvert ; survol de la boîte Gizmo, « Éditeur », pastille « Price » (« Sans regroupement en classes »), « Visualiser », « Visualisation », roue de la vignette « Boîte à moustaches », onglet « Affichage », « Afficher les valeurs sur les points de données » ; barre de navigation de Metabase masquée (absente de la fenêtre de l'original) |
| `config.json` | viewport 1510×803 à dpr 1,589 (volet de réglages : 416 px dans l'original pour 400 px CSS), fenêtre de 1570 px à (175, 122) sur fond `#4D9DE2`, zoom ×1,481 à 3 étapes, cartes de fin animées |
| `carte_fin.py`, `fin_*.png` | carte de fin de l'original refaite en calques : voile clair qui descend (`revelation: "haut_bas"`, composer.py), paysage, disque (logo de points) et rectangle (image réelle de la démo FR) en fondu, titre « Merci de votre attention ! » ; « Subscribe » et sa flèche effacés |
| `script_fr.json` (17 répliques), `sous_titres_fr.json` (17) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-59-boxplot-charts/preparer_donnees.py --reset
```
```bash
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-59-boxplot-charts)
```
```bash
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-59-boxplot-charts --record travail/new-in-metabase-59-boxplot-charts/raw.mkv
```
```bash
python3 projets/new-in-metabase-59-boxplot-charts/carte_fin.py travail/new-in-metabase-59-boxplot-charts/raw.mkv
```
