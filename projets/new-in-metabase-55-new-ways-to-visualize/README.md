# New in Metabase 55: New ways to visualize (028) → « Nouveautés de Metabase 55 : de nouvelles façons de visualiser »

Livrée : `videos_fr/Nouveautés de Metabase 55 - de nouvelles façons de visualiser - FR (doublage Clémence).mp4` (126,6 s, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §35.

L'original montre le **Visualizer** des cartes de tableau de bord (Metabase 55) en trois démos, séparées par des passages face cam plein cadre. La 0.65 a le même éditeur : « Visualiser autrement » → « Gérer les données » / « Ajouter plus de données », barre de types, « Paramètres », « Sauvegarder ».

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (25 phrases, 52 actions à 4 i/s, 3 zooms mesurés par SIFT, intervalles face cam) |
| `preparer_donnees.py` | 7 questions et 3 tableaux de bord (« Tableau de bord ravissant / magnifique / élégant »), noms des questions d'exemple traduits (liste « Ajouter des données ») ; `--reset` remet les cartes de départ et les réglages des questions |
| `scenes.js` | 3 scènes : démo 1 (aires, copie en courbe sans Category, copie en anneau par Category), démo 2 (« Nombre d'utilisateurs » ajouté à « Total des commandes », « Combiné », couleurs), démo 3 (4 chiffres combinés en entonnoir, réordonné, cartes supprimées, entonnoir agrandi) ; changements de tableau de bord derrière les cartes de section |
| `config.json` | viewport 1600×892 (fenêtre 1517 px de l'original), fond `#ECF5FA`, 3 zooms en point fixe, carte de titre (`intro`), cartes de section et carte de fin |
| `cartes/cartes.py`, `cartes/textes_fr.json`, `cartes/*.png` | cartes de section FR à la place des passages face cam (45,7 ; 85,1 ; 117,7 s) |
| `carte_fin.py`, `fin_fr.png` | carte de fin de l'original, « Subscribe » et sa flèche remplacés par « Merci d'avoir regardé ! » (consigne : aucune invitation à s'abonner) |
| `script_fr.json` (25 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire : `preparer_donnees.py` (une fois ; ids dans `ids.json`) puis `--reset`, compte neuf, `moteur.js --record`, voix (`generer_voix_api.py` puis `assembler_voix.py`), `cartes/cartes.py`, `carte_fin.py`, `rendu_parallele.py`.
