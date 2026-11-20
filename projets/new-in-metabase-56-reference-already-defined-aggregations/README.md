# New in Metabase 56: Reference already defined aggregations (049) → « Référencer des agrégations déjà définies »

Livrée : `videos_fr/Référencer des agrégations déjà définies - FR (doublage Clémence).mp4` (96,2 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §48.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 10 phrases, 56 actions relevées à 4 i/s (arrivée et clic séparés), 3 zooms ×1,732 mesurés par SIFT (étapes de panoramique), saisie exacte de l'expression, passages hors Metabase (face cam, bulle, carte de fin) |
| `preparer_donnees.py` | aucun objet à créer (l'original part d'une nouvelle question sur Orders) ; `--reset` supprime les questions qu'une prise aurait enregistrées |
| `scenes.js` | une scène : aperçu d'Orders → « Résumer » « Somme de ... » « Total » par « Created At » (mois) → aperçu → 2ᵉ « Résumer » « Maximum de ... » → liste « Synthèses » « Somme de Total » par « Created At: Mois » → « Compartiment temporel » → « Année » → aperçu → suppression de l'étape → « Colonne personnalisée » : `case([Somme de Total] > 5000, "Super mois", "Bof")` tapé caractère par caractère (contrôlé), nom « Évaluation » → aperçu (carnet défilé) ; corrige à l'affichage les apostrophes doublées de l'aide de `case` |
| `config.json` | viewport 1310×915 à dpr 1,6 (fenêtre 1376×961 de l'original sur fond `#4F9CE2` ; hauteur nécessaire pour que l'éditeur d'expression tienne à l'écran) ; carte de titre FR (`montage.intro`) à la place de la face cam ; 3 zooms de l'original, points fixes « auto » bornés (`zoom_auto_marge: 60`) ; cartes de fin |
| `carte_fin.py`, `fin_vide.png`, `fin_a.png`, `fin_fr.png` | carte de fin de l'original en 3 temps (fond, cadres, robot + bulle « Merci d'avoir regardé ! ») ; « Subscribe » et sa flèche effacés |
| `script_fr.json` (20 répliques), `sous_titres_fr.json` (21) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; sans mention de version de Metabase |

Refaire une prise :
```bash
python3 projets/new-in-metabase-56-reference-already-defined-aggregations/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-56-reference-already-defined-aggregations)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-56-reference-already-defined-aggregations --record travail/new-in-metabase-56-reference-already-defined-aggregations/raw.mkv
```
Écran virtuel : `Xvfb :99 -screen 0 2400x1700x24` (915 × 1,6 + 139 px de barre = 1 603 px). Pas d'`anchors_reference.json` : les ancres de la prise livrée ont été perdues après le rendu (fichier de travail non versionné) ; une nouvelle prise régénère `anchors.json`.
