# SQL parameters and filters (042) → « Paramètres et filtres SQL »

Livrée : `videos_fr/Paramètres et filtres SQL - FR (doublage Clémence).mp4` (434,4 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §40.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 65 phrases, 108 actions relevées à 4 i/s, 6 zooms en point fixe (SIFT), requêtes SQL exactes (`saisies_sql`), réglages des variables, passages hors Metabase (`hors_metabase`) |
| `preparer_donnees.py` | recopie les 8 tables de la base d'exemple (SQLite en 0.65) dans un **PostgreSQL** frère (`sqlpg`, port 5435) nommé « Sample Database », agrégation triée (`enable_hashagg = off`), puis crée « Nombre hebdomadaire de comptes par offre » et « Comptes par offre » dans « Nos analyses » ; `--reset` recrée les deux questions |
| `scenes.js` | plans Metabase (48,25-68,8 et 76,4-384,8) : éditeur SQL réel, frappe caractère par caractère (accolades fermées par l'éditeur), variable texte → liste personnalisée → valeur exigée → crochets `[[ ]]` → variable date → `cast(created_at as date)` ; chaque étape SQL est vérifiée (`verifierSql`) ; traduction 0.65 corrigée dans la page (« Affichage des premières 2,000 lignes », apostrophes doublées) ; bouton « Laissez Metabot le corriger » et ligne « Modifié il y a… » masqués |
| `scenes_anim.js`, `anim/anim.html`, `anim/textes_fr.json` | animation plein écran en français à la place de la face cam (0-48,25 ; 68,8-76,4 ; 384,8-434,4) : aperçus flottants = vraies captures de Metabase FR prises pendant la mise en place, panneaux « Filtres de champ » / « Paramètres SQL simples », substitution `val = {{placeholder}}` → `val = 'valeur du filtre'`, résumé en cartes, logo de points |
| `config.json` | viewport 1411×780 à dpr 1,7 (barre du haut 56 px dans l'image ↔ 52 px CSS), fenêtre 1524 px à y = 119, 6 zooms de l'original + plein écran ×1,2825 pour l'animation |
| `script_fr.json` (82 répliques), `sous_titres_fr.json` (106) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/sql-parameters-and-filters/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/sql-parameters-and-filters)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/sql-parameters-and-filters --record travail/sql-parameters-and-filters/raw.mkv
```
`SANS_ANIM=1` saute l'animation (mise au point des plans Metabase seuls).
