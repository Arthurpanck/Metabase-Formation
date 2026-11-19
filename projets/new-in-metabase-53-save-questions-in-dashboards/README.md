# New in Metabase 53: Save questions in dashboards (036) → « Nouveautés de Metabase 53 : enregistrer des questions dans les tableaux de bord »

Livrée : `videos_fr/Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord - FR (doublage Clémence).mp4` (79,5 s, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §34.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 14 phrases / 38 sous-segments, 69 actions relevées à 4 i/s, 8 coupes franches (montage de clips), 5 zooms ×1,732 en point fixe mesurés par SIFT |
| `textes.json` | noms FR des collections (Ingénierie, Marketing, Produit, Ventes…), tableaux de bord et questions de l'original |
| `preparer_donnees.py` | arborescence de collections, « Tableau de bord des ventes du T3 » (vide), « Un aperçu des chatons », « Indicateurs de l'entreprise », « Tableau de bord du chiffre d'affaires » (avec la question des commandes par mois), 8 questions « chatons », question « Orders, Nombre, Regroupé par Created At: Mois » dans 2024-T3 ; contenu d'exemple traduit (« Exemples », « Aperçu e-commerce », 39 questions, mêmes noms que les vidéos 001/002/014) ; `--reset` remet aussi les questions d'exemple dans leur collection (annule « Déplacer les questions dans leurs tableaux de bord ») |
| `scenes.js` | 9 plans séparés par des coupes calées sur la grille 30 i/s (`grille()`), horloge du tempo recalée après chaque mise en place (`M.recaler`) ; traduction 0.65 « Déplacer ces ${ 0 } questions… » corrigée dans la page avec le nombre réel |
| `config.json` | viewport 1698×954 à dpr 1,4 (barre du haut 46 px dans l'image ↔ 52 px CSS : échelle de l'original), fenêtre 1502 px à y = 118 sur fond clair, 5 zooms en point fixe, fondu 74,5-75 s vers la carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin de l'original, « Subscribe » et sa flèche **effacés** (consigne : pas d'invitation à s'abonner) |
| `script_fr.json` (15 répliques), `sous_titres_fr.json` (20) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-53-save-questions-in-dashboards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-53-save-questions-in-dashboards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-53-save-questions-in-dashboards --record travail/new-in-metabase-53-save-questions-in-dashboards/raw.mkv
```
Compte neuf obligatoire : les éléments récents du sélecteur d'emplacement et l'emplacement proposé à l'enregistrement dépendent de l'historique de l'utilisateur. Si `ids.json` change (nouvelle instance), rien à reporter : `scenes.js` lit `ids.json`.
