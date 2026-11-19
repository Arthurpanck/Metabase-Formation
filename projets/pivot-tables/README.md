# Pivot tables | Metabase tutorial (024) → « Tableaux croisés dynamiques »

Livrée : `videos_fr/Tableaux croisés dynamiques - FR (doublage Clémence).mp4` (130,3 s, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres ; prise 4, après QA). Détail : `docs/RETEX.md` §25.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (17 phrases, 37 actions relevées à 4 i/s ; page filmée plein cadre, sans zoom ni fondu ; une coupe à 19,6 s) |
| `preparer_donnees.py` | aucun objet à créer (tout se construit dans l'éditeur) ; nombres au format français (`custom-formatting`) ; `--reset` supprime les questions créées par une prise |
| `scenes.js` | 5 scènes : accueil → « Nouveau » → « Question » → Sample Database → Orders ; Somme de Subtotal par Created At: Année, Product → Category, User → State ; « Visualisation » → « Tableau croisé dynamique » → roue des options ; lecture, défilements, replis / déplis, « Afficher les totaux » off/on ; deux glisser-déposer entre « Lignes » et « Colonnes » |
| `config.json` | plein cadre (`fenetre_largeur` 1920, `fenetre_haut` 0), `ecart_ancres_min` 0,02 (coupe de 19,6 s), `fondu_fin` repoussé après la fin, utilisateur « Greg » (accueil « Salut, Greg ») |
| `geler_vides.py` | recalage des ancres : fige la dernière image pleine là où la grille virtualisée du tableau croisé est vide pendant les défilements de la prise |
| `script_fr.json` (20 répliques, dont une découpée dans le clip de la précédente), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise 4 **après** `geler_vides.py` |

Refaire : `preparer_donnees.py` (une fois) puis `--reset`, compte neuf, `moteur.js --record`. Mesurer l'encre de la zone des valeurs dans `raw.mkv` entre 68 et 81 s réelles (pts − t0 ; seuil < 0,4 % de pixels sombres, voir RETEX §25) dans un `ink.json` `{pts, ink}`, puis `python3 geler_vides.py anchors.json ink.json anchors.json`. Voix : `generer_voix_api.py` puis `assembler_voix.py` ; `rendu_parallele.py`.
