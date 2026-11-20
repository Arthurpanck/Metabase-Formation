# 043 « Field filters: smart filters for SQL questions » → « Filtres de champ : des filtres malins pour le SQL »

Vidéo d'origine : `videos_en/043_Avance_Field_filters_smart_filters_for_SQL_questions_Metabase_tutorial.mp4` (418 s, Metabase ≈ 0.50, face cam en bulle).
Livrée : `videos_fr/Filtres de champ - des filtres malins pour le SQL - FR (doublage Clémence).mp4` (418 s, doublée, sans sous-titres).
Metabase filmé : **0.65.6.2** (fr), glossaire `i18n/metabase-v0.65.6.2/`.

## Rejouer

```bash
bash outils/installer.sh && outils/metabase/demarrer_metabase.sh && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
python3 projets/field-filters-smart-filters-for-sql-questions/preparer_donnees.py          # une fois : PostgreSQL + questions
Xvfb :99 -screen 0 2400x1600x24 -nolisten tcp &
python3 projets/field-filters-smart-filters-for-sql-questions/preparer_donnees.py --reset  # avant chaque prise
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/field-filters-smart-filters-for-sql-questions)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/field-filters-smart-filters-for-sql-questions --record travail/field-filters-smart-filters-for-sql-questions/raw.mkv
```

Essai rapide : `projets/field-filters-smart-filters-for-sql-questions/essai.sh dNN --explore` (reset + compte neuf + `--debug`), voir RETEX §40.

## Fichiers
- `preparer_donnees.py` : la base d'exemple 0.65 est en **SQLite** (`date_trunc` inconnu). Les 8 tables sont recopiées dans un PostgreSQL frère (`samplepg`, port 5435) avec clés et types sémantiques, ajouté sous le nom « Sample Database » ; la base SQLite est retirée. `--reset` supprime les questions de la base et recrée celles du départ.
- `questions_depart.py` : « Question SQL avec filtres - Nombre de produits créés par semaine » (filtres de champ « Catégorie de produit » → Products.Category, « Plage de dates » → Products.Created At) et « Exemple SQL - Produits créés par semaine » (SQL identique à l'original).
- `scenes.js` : 10 scènes, instants de l'original. Coupes à 3,3 s (carte de titre), 45,4 s et 305,25 s (grille 30 i/s, `M.recaler`).
- `config.json` : viewport 1600×932 (fenêtre de l'original 1451×845), 19 zooms (instants et facteurs mesurés par SIFT, points fixes choisis sur l'écran FR), carte de titre `montage.intro` (capture réelle du menu « Catégorie de produit », Gizmo coché), logo de fin.
- `script_fr.json` (60 répliques), `sous_titres_fr.json` (prêt, non rendu), `titre_fr.json`, `storyboard.json`, `transcription_en.json`.

## Adaptations à la version actuelle
- Une question SQL enregistrée ne se relance plus seule après un changement de filtre (0.50 : si) : exécution invisible par Ctrl+Entrée dans la première question ; dans l'éditeur, l'original clique déjà « Run ».
- Panneau « Variables et paramètres » (types Texte, Nombre, Date, Booléen, Filtre de champ, Regroupement temporel, Table) ; « Champ à associer » ouvert par un second clic (le premier est absorbé par la liste qui vient de se fermer).
- Type de widget de date « Toutes les options » (ex-« Date Filter ») ; « Plage de dates relative… » → « Actuel » → « Année » (« Cette année ») ; libellés « 12 mois précédents » / « 3 mois précédents ».
- Erreur PostgreSQL (« syntax error at or near "=" ») au lieu du message H2 ; bouton « Laissez Metabot le corriger » masqué.
- Notification « Enregistré · Ajouter ceci à un tableau de bord » fermée par sa croix au lieu de « Not now ».
- Champ « Alias de table et de champ » présent en 0.65 : la voix ne reprend pas « ils ne marchent pas avec les alias de table ».
- Panneau de référence des données fermé à l'ouverture de l'éditeur ; ligne « Modifié il y a quelques secondes » masquée.
