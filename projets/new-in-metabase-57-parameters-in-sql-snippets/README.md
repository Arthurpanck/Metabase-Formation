# 047 « New in Metabase 57: Parameters in SQL snippets » → « Paramètres dans les extraits SQL »

Vidéo d'origine : `videos_en/047_Avance_New_in_Metabase_57_Parameters_in_SQL_snippets.mp4` (48,1 s, plein cadre, face cam en bulle, écran de fin animé).
Livrée : `videos_fr/Paramètres dans les extraits SQL - FR (doublage Clémence).mp4` (48,1 s, doublée, sans sous-titres).
Metabase filmé : **0.65.6.2** (fr), glossaire `i18n/metabase-v0.65.6.2/`.

## Rejouer

```bash
bash outils/installer.sh && outils/metabase/demarrer_metabase.sh && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
Xvfb :98 -screen 0 2400x1600x24 -nolisten tcp &
python3 projets/new-in-metabase-57-parameters-in-sql-snippets/preparer_donnees.py --reset   # avant chaque prise
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-57-parameters-in-sql-snippets)
DISPLAY=:98 node outils/enregistrement/moteur.js projets/new-in-metabase-57-parameters-in-sql-snippets --record travail/new-in-metabase-57-parameters-in-sql-snippets/raw.mkv
```

## Fichiers
- `preparer_donnees.py` : question SQL « Question test » (`SELECT category, SUM(price) FROM PRODUCTS`) et extrait de code « catégories et période » (`WHERE {{category_name}}` / `GROUP BY category, {{time_grouping}}`). La base d'exemple **SQLite** de la 0.65 suffit : filtre de champ et regroupement temporel y génèrent le bon SQL (Doohickey + Semaine = 40 lignes, comme l'original). Pas de PostgreSQL.
- `scenes.js` : 7 scènes aux instants de l'original (storyboard, relevés à 4 i/s) ; `scenes_fin.js` + `fin/` : écran de fin en motion design FR.
- `config.json` : plein cadre (`sortie` 1920×1080, `fenetre_largeur` 1920, `fenetre_haut` 0), viewport 1333×750 à dpr 1,8 (échelle de l'original : séparateur de l'en-tête à 173 px du cadre = 120 px CSS), aucun zoom.
- `script_fr.json` (8 répliques), `sous_titres_fr.json` (prêt, non rendu), `storyboard.json`, `transcription_en.json`.

## Adaptations à la version actuelle
- Extrait déplié par son chevron pendant la mise en place (l'original l'affiche déplié) ; un clic sur le nom insère `{{snippet: …}}` et ouvre « Variables et paramètres », comme dans l'original.
- « Champ à associer » : en 0.65, une liste s'ouvre seule après le choix du type mais **vide** (« Aucune table trouvée ») ; refermée (Échap) puis ouverte par un clic sur « Sélectionner… » (18,5). Pour le regroupement temporel, ouverte à 24,75 seulement : elle s'ouvre vers le haut et cacherait le type cité par la voix (22,3-24,5).
- Écran de fin : `scenes_fin.js` + `fin/fin.html` (iframe servie par `page.route` par-dessus Metabase) ; `essai_fin.js` = scénario de test de l'animation seule.
- Tables listées dans l'ordre People, Orders, Products… (original : alphabétique).
