# Les transformations dans Metabase (création originale, fusion des vidéos Avancé 14 et 15, mode clair)

Remplace les vidéos Avancé 14 (« Transformations Metabase : un pipeline de données en SQL ou Python », projet
`new-in-metabase-59-transforms`) et 15 (« Transformations Metabase : index, données en retard, réexécution », projet
`new-in-metabase-64-transform-indexes-lookback-windows-and-more`) par une seule démonstration progressive, refilmée en
**mode clair** sur Metabase **v0.65.8** (édition libre, `mirror.gcr.io/metabase/metabase:latest`). Ces deux projets ne sont pas modifiés.
Livrée : `videos_fr_entreprise/_livraisons/avance-transformations.mp4` (fiche `avance-transformations.md`).

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | entrepôt PostgreSQL frère (`entrepot`, port 5433) « Entrepôt de données » avec `orders` et `products` recopiées de la base d'exemple (mêmes lignes) ; `transforms-enabled` ; étiquettes `toutes_les_heures` / `quotidien` / `hebdomadaire` / `mensuel` et jobs « Job horaire »… « Job mensuel » (gérés par nom : les jobs intégrés perdent leur type au premier `PUT`), planification en `cron/builder` ; transformation existante « Ventes par jour » (SQL sur `commandes_nettoyees`). `--reset` : supprime toutes les transformations (et leurs index), les jobs et étiquettes en trop, les questions de l'entrepôt, **toutes** les tables produites (attend que la synchronisation les retire), puis recrée « Ventes par jour » sans historique |
| `scenes.js` | Studio de données → « Transformation des données » → « Nouveau » → « Requête SQL » ; SQL collé avec `{{orders}}` → variable de type « Table » reliée à Orders ; aperçu ; « Sauvegarder » (nom, table `commandes_nettoyees`) ; « Exécuter maintenant » ; « Paramètres » → cible → table ouverte → « Résumer » par Category ; « Ventes par jour » (lit `commandes_nettoyees`) → menu « en amont » → « Tout exécuter » ; tag « quotidien » → « Exécutions » → « Job quotidien » à 6:00, ordre ; « Index » → « Créer un index » (B-Tree, Created At) → « En attente » → exécution → « Réussi » ; « Paramètres » → incrémental (Created At, lookback 3 jours, clé de fusion ID) → exécution. Masques : liens marqués d'une gemme, « Data actions », section « Outils », Metabot, « Monitor », « Embedding hub » ; adresse du compte neuf neutralisée |
| `storyboard.json` | référence de tempo (31 phrases, intention, plans), resserrée sur la durée réelle des clips (blancs ≤ 0,45 s) |
| `script_fr.json`, `sous_titres_fr.json` | voix (31 répliques) et sous-titres (52), écrits en voyant l'écran (0 bloquant) |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de titre + schéma (tables brutes → transformation → nouvelle table → questions) + comparaison question/modèle vs transformation ; carte « En résumé » (vignette réelle des réglages incrémentaux, 4 points) |
| `config.json` | viewport 1600×900 dpr 1,5, `theme`/`color_scheme` clair, fond `#4F9CE2`, 7 zooms ×1,4, cartes calées sur les mots |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |
| `motion_ouverture/` | ouverture en motion design « pourquoi transformer » (11 décembre, 3:35 → 4:06) |
| `modele/` | section « partir d'un modèle » (constructeur de requêtes, sans recopier le SQL), insérée à 2:06 le 14 décembre (4:06 → 4:28) |

Refaire une prise (Xvfb `:99 -screen 0 2400x1600x24`) :
```bash
python3 projets/transformations-avance/preparer_donnees.py          # une fois (Metabase configuré en français)
python3 projets/transformations-avance/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/transformations-avance)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/transformations-avance --record travail/transformations-avance/raw.mkv
python3 projets/transformations-avance/cartes.py travail/transformations-avance/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/transformations-avance --raw travail/transformations-avance/raw.mkv --audio travail/transformations-avance/voix_fr.wav --sortie travail/transformations-avance/rendu.mp4
python3 outils/montage/ajouter_fin.py travail/transformations-avance/rendu.mp4 videos_fr_entreprise/_livraisons/avance-transformations.mp4
```
