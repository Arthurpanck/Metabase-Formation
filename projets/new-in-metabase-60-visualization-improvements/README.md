# New in Metabase 60: Visualization improvements (077) → « Améliorations des visualisations »

Livrée : `videos_fr/Améliorations des visualisations - FR (doublage Clémence).mp4` (60,0 s = original, Metabase 0.65.6.3 FR,
thème clair, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §62.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 11 phrases, 35 actions (clics relevés à 60 i/s), 3 zooms ×1,481 mesurés par SIFT (`detecter_zooms.py` n'en trouvait aucun), fenêtre [155,123,1610,831] sans barre Chrome sur fond `#4F9CE2`, face cam plein cadre 0-4,83, bulle face cam, carte de fin |
| `preparer_donnees.py` | aucun objet enregistré (les deux questions de l'original sont ad hoc, ouvertes par URL) : format des dates français (`custom-formatting`), identifiants des champs dans `ids.json` ; `--reset` supprime les questions enregistrées par erreur |
| `scenes.js` | plan 1 : tableau « Invoices + Products » (jointure ID = ID), défilements, roue → « Affichage » → « Figer les colonnes » (saisie 4) et « Figer les lignes » (saisie 2) → « Terminé », défilements sous le curseur ; coupe ; plan 2 : courbe « Somme de Price » par trimestre et catégorie, roue → « Affichage » → « Empiler les séries » → « Données » → « … » Doohickey → barres, « … » Gizmo → aires |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte titre FR à la place de la face cam (3 nouveautés qui apparaissent l'une après l'autre) ; carte de fin de l'original refaite en français (voile clair qui descend, paysage, disque au logo, vignette = capture réelle de l'écran FR, « Merci de votre attention ! », sans « Subscribe ») |
| `config.json` | viewport 1520×786 CSS à dpr 1,5789 (échelle 1,0599 mesurée sur le volet de réglages : 424 px pour 400 px CSS), zooms de l'original (points fixes et panoramiques convertis en px CSS), cartes |
| `script_fr.json` (12 répliques), `sous_titres_fr.json` (19) | texte FR écrit en voyant l'écran (0 bloquant) ; sans version, abonnement ni appel à commenter |
| `recaler_voix.py` | après QA : la réplique 3 (« réglages, Affichage, Figer les colonnes et Figer les lignes ») est découpée à ses silences dans `voix_fr.wav` et chaque morceau posé à l'instant du clic (0 crédit) : `python3 recaler_voix.py voix_fr_brut.wav voix_fr.wav` |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée ; `.t0` = t0 de la capture **+ 0,2 s** (latence de peinture et de capture, mesurée) |

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
python3 projets/new-in-metabase-60-visualization-improvements/preparer_donnees.py --reset
```
```bash
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-60-visualization-improvements)
```
```bash
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-60-visualization-improvements --record travail/new-in-metabase-60-visualization-improvements/raw.mkv
```
```bash
python3 -c "print(float(open('travail/new-in-metabase-60-visualization-improvements/raw.mkv.t0').read())+0.2)" > travail/new-in-metabase-60-visualization-improvements/raw.t0corr
python3 projets/new-in-metabase-60-visualization-improvements/cartes.py travail/new-in-metabase-60-visualization-improvements/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/new-in-metabase-60-visualization-improvements --raw travail/new-in-metabase-60-visualization-improvements/raw.mkv --t0 travail/new-in-metabase-60-visualization-improvements/raw.t0corr --audio travail/new-in-metabase-60-visualization-improvements/voix_fr.wav --sortie "videos_fr/Améliorations des visualisations - FR (doublage Clémence).mp4"
```

Écarts avec l'original : pas de face cam ni de bulle ; « Split series into panels » s'appelle « Empiler les séries » en 0.65
(même réglage `graph.split_panels`) ; champs « Nombre de colonnes / lignes à figer » vides par défaut en 0.65 : 4 et 2 saisis
(étape en plus) ; pas de « Started from Product » ; « Expected Invoice » affiché 1 au lieu de true (base d'exemple SQLite) ;
trimestres 2025-2028 (base d'exemple décalée) ; popovers des séries fermés par Échap ; bouton « Le » au lieu de « On »
dans « Afficher les points sur les lignes » (traduction 0.65), corrigé à l'affichage en « Activé ».
