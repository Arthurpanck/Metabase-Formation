# New in Metabase 56: Select multiple values in SQL variables (045) → « Plusieurs valeurs dans les variables SQL »

Livrée : `videos_fr/Plusieurs valeurs dans les variables SQL - FR (doublage Clémence).mp4` (74,0 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §45.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 13 segments, 30 actions relevées à 4 i/s, 9 zooms ×1,766 mesurés par SIFT (point fixe ; le dernier avec panoramique), SQL exact, réglages de la variable, passages hors Metabase (face cam, carte de fin) |
| `preparer_donnees.py` | rien à créer (question SQL non enregistrée sur la base d'exemple **SQLite**, où le SQL de l'original passe tel quel) ; contrôle Widget + Gizmo = 105 lignes ; `--reset` supprime les questions éventuellement enregistrées |
| `scenes.js` | accueil → « Nouveau » → « Requête SQL » ; requête collée `SELECT * FROM PRODUCTS WHERE CATEGORY = ({{CATEGORY}})` (panneau « Variables et paramètres », ouvert aussitôt par la 0.65, refermé puis rouvert à 20,25 comme dans l'original) ; « Widget » dans le widget, exécution (54 lignes) ; défilement aller-retour du tableau ; infobulle et choix « Plusieurs valeurs » ; « = » → « IN » ; « Gizmo » ajouté dans la fenêtre du widget, « Mettre à jour le filtre », exécution (105 lignes). Masqués : boutons Metabot, « Exploration IA » et « Document » du menu « Nouveau », invite de génération de SQL de l'éditeur vide, panneau « Référence des données » refermé ; apostrophes doublées de la traduction corrigées |
| `config.json` | viewport 1440×846 à dpr 1,6667 (fenêtre de 1447 px de l'original, interface à l'échelle 1:1), fond `#4F9CE4`, 9 zooms en point fixe, carte de titre FR (`montage.intro`) à la place de la face cam plein cadre, carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin : fond de l'original, « Merci d'avoir regardé ! » ; « Subscribe » et sa flèche **effacés** (consigne : pas d'invitation à s'abonner) |
| `script_fr.json` (21 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; sans mention de version de Metabase (consigne) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-56-select-multiple-values-in-sql-variables/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-56-select-multiple-values-in-sql-variables)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-56-select-multiple-values-in-sql-variables --record travail/new-in-metabase-56-select-multiple-values-in-sql-variables/raw.mkv
```
