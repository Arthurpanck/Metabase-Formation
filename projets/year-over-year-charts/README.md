# Year over year charts | Metabase tutorial (050) → « Graphiques d'une année sur l'autre »

Livrée : `videos_fr/Graphiques d'une année sur l'autre - FR (doublage Clémence).mp4` (265,3 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §49.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 106 fragments de voix, 74 actions, 7 zooms (SIFT, ×2 sauf le tour du tableau de bord en 4 paliers ×1,7 / ×3,45 / ×2,69 / ×2), fenêtre [232, 116, 1452, 848] sur fond `#ECF5FA`, bulle face cam, écran de fin |
| `noms.json` | noms FR des objets (collection, tableau de bord, cartes, séries) et disposition des cartes |
| `preparer_donnees.py` | recrée la collection et le tableau de bord « Performance du chiffre d'affaires » : tendance (comparaison au mois précédent et au même mois un an plus tôt), tableau Mois / Il y a 1 an / Cette année / % d'évolution (mise en forme conditionnelle, mois récents en haut), barres « Il y a 1 an » / « Cette année » (Offset(Sum(Total), -12), filtre « cette année » après le résumé) ; `--reset` supprime et recrée tout |
| `scenes.js` | tableau de bord → question → accueil → « Nouveau » → « Question » → « Sample Database » → « Orders » ; Somme de Total par Created At: Mois, aperçu ; coupe vers la question enregistrée et retour (l'original change de fenêtre macOS) ; « Expression personnalisée » `Offset(Sum([Total]), -1)` « Il y a 1 mois », puis `-12` « Il y a 1 an » (frappe réelle, contrôlée) ; Visualiser, tableau ; filtre après le résumé « Plage de dates relative… » → « Actuel » → « Année » ; Barres ; « Options Barres » → « Axes » → « Séparer l'axe des ordonnées si nécessaire » désactivé ; série renommée « Cette année », séries réordonnées par glisser ; corrige « Aujourd''hui » à l'affichage |
| `config.json` | viewport 1380×806 à dpr 1,739 (échelle de l'interface mesurée sur l'original), zooms aux instants de l'original (points fixes calculés pour les cartes du tableau de bord, curseur ailleurs), écran de fin : coupe sèche, logo de points (motif relevé sur l'original), coupe au noir à 265,13 (`fin_logo.noir`) |
| `script_fr.json` (39 répliques : 38 générées, la 27ᵉ coupée à son silence et posée au clic « Actuel »), `sous_titres_fr.json` (52) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; sans renvoi au lien de la description ni mention de version |

Refaire une prise :
```bash
python3 projets/year-over-year-charts/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/year-over-year-charts)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/year-over-year-charts --record travail/year-over-year-charts/raw.mkv
```
Écran virtuel : `Xvfb :99 -screen 0 2400x1700x24` (806 × 1,739 + 151 px de barre = 1 553 px). `anchors_reference.json` : ancres de la prise livrée.
