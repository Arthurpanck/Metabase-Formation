# L'éditeur SQL de Metabase (création originale, sans vidéo d'origine)

Livrée : `videos_fr/L'éditeur SQL de Metabase - FR (doublage Clémence).mp4` (60,0 s, 1920×1080, 30 i/s, Metabase 0.65.6.3 FR,
édition libre, thème clair, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §65.

Aucune vidéo officielle ne traite ce sujet : le scénario est écrit à partir de la doc (« Éditeur SQL », Learn « Introduction au
SQL », « Interroger des tables », « Bonnes pratiques SQL »). **Le storyboard sert de référence de tempo** à la place d'une
vidéo d'origine : ses instants cibles pilotent `scenes.js` (ancres) et la pose de la voix ; `composer.py` recale l'image.

| Fichier | Rôle |
|---|---|
| `storyboard.json` | `"creation": true`, 15 phrases (`t`, `fin`, `intention` = ce que la réplique doit dire), actions minutées, requête montrée |
| `preparer_donnees.py` | format français des nombres et dates, collection « Ventes », collection « Examples » archivée ; `--reset` supprime les questions et les comptes neufs des prises précédentes |
| `scenes.js` | accueil → « Nouveau » → « Requête SQL » (base « Sample Database » déjà choisie) → référence des données (8 tables, ORDERS, 9 colonnes) → requête tapée lettre par lettre avec l'autocomplétion de la table (« ord » → ORDERS) → exécution (infobulle « Exécuter la requête (Ctrl + entrée) ») → 10 lignes → « Visualisation » → « Barres » → « Options Barres » : « Axe X » = QUANTITY, QUANTITY retiré de l'axe Y → « Terminé » → « Sauvegarder » : nom, collection « Ventes », « Sauvegarder ». Masque l'IA (« Exploration IA », boutons Metabot, aide « Ctrl + Shift + i » de l'éditeur vide) et corrige la traduction (« C''est ici ») |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de titre (fond bleu, paysage, logo, 3 points) et carte de fin de la série (vignette = capture réelle, « Merci de votre attention ! », renvoi « À suivre : Paramètres et filtres SQL ») ; `cartes/base_*.png` : fonds repris de 077 |
| `config.json` | viewport 1440×810 à dpr 1,6667 (capture 2400×1350), fenêtre 1600 px de large sur fond `#4F9CE2`, 5 zooms à point fixe sans bandes bleues, cartes |
| `script_fr.json` (15 répliques posées pour 14 clips générés), `sous_titres_fr.json`, `decouper_voix.py` | texte écrit en voyant l'écran (0 bloquant au vérificateur, avec `storyboard.json` à la place de la transcription anglaise) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée |

Requête montrée (SQL standard, exécutée sur la base d'exemple SQLite de la 0.65) :
```sql
SELECT quantity, COUNT(*) AS commandes
FROM ORDERS
WHERE quantity > 0
GROUP BY quantity
ORDER BY quantity
LIMIT 10
```

Refaire une prise (l'écran Xvfb doit faire au moins 2400×1495 : `Xvfb :99 -screen 0 2400x1600x24`) :
```bash
python3 projets/intro-to-the-sql-editor/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/intro-to-the-sql-editor)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/intro-to-the-sql-editor --record travail/intro-to-the-sql-editor/raw.mkv
python3 -c "print(float(open('travail/intro-to-the-sql-editor/raw.mkv.t0').read())+0.3)" > travail/intro-to-the-sql-editor/raw.t0corr   # latence de capture mesurée par la QA
python3 projets/intro-to-the-sql-editor/cartes.py travail/intro-to-the-sql-editor/raw.mkv
python3 projets/intro-to-the-sql-editor/decouper_voix.py   # clips/ (14, tels que générés) -> clips_v2/ (15, réplique 13 coupée)
python3 outils/doublage/assembler_voix.py projets/intro-to-the-sql-editor/script_fr.json travail/intro-to-the-sql-editor/clips_v2 travail/intro-to-the-sql-editor/voix_fr.wav
python3 outils/montage/rendu_parallele.py --projet projets/intro-to-the-sql-editor --raw travail/intro-to-the-sql-editor/raw.mkv --t0 travail/intro-to-the-sql-editor/raw.t0corr --audio travail/intro-to-the-sql-editor/voix_fr.wav --sortie "videos_fr/L'éditeur SQL de Metabase - FR (doublage Clémence).mp4"
```

Écarts et choix : QUANTITY est un nombre sans type sémantique, donc Metabase ne choisit pas l'axe X tout seul (« Cliquez sur ⚙… ») :
la démo le règle dans « Options Barres », ce que tout débutant rencontrera ; la base d'exemple de la 0.65 est en SQLite (le SQL
montré est standard) ; noms de tables et de colonnes en majuscules (base d'exemple) ; « Auto-format » (bouton de mise en forme)
n'agit pas sur une requête SQLite et son infobulle est en anglais : non montré.
