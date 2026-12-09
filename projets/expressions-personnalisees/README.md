# Les expressions personnalisées dans Metabase (refonte R1) — Metabase 0.65.8 en français (6 min 31, fenêtre 1360×860)

Création sans vidéo d'origine, qui **fusionne et remplace** deux vidéos de la playlist Intermédiaire :
`custom-expressions` (illustration reprise : taux de remise, filtre ET puis OU, Share par catégorie en barres) et
`how-to-create-custom-columns` (introduction reprise : « que faire avec… », « ce n'est pas une agrégation » ; zoom sur
l'écriture dans l'éditeur, transposé sur `case`, sans regex ni calcul de dates).
Livrable : `videos_fr_entreprise/_refontes/expressions-personnalisees/` (`video.mp4` sans miniature ni carte de fin, `fiche.json`, `RETEX.md`).

Plan : introduction (3 diapositives) → 1. colonne personnalisée (`[Discount] / [Subtotal]`, cellules vides, `coalesce`, style
Pourcentage) → 2. bien écrire (autocomplétion, aide de `case`, erreur « Colonne inconnue : Moyenne », guillemets, ordre des
conditions, Auto-format, navigateur de fonctions) → 3. filtre personnalisé (deux filtres = ET, expression `OR`) → 4. agrégation
personnalisée (`CountIf`, `Distinct`, `Sum([Discount]) / Sum([Subtotal])` par « Taille de commande », puis `Share([Rating] > 4)`
par catégorie en barres) → bonnes pratiques → à retenir.

| Fichier | Rôle |
|---|---|
| `plan.py` → `storyboard.json` | les 70 phrases (intention anglaise = pivot du glossaire, brouillon FR, image) ; `--voix clips/` recalcule les créneaux sur la durée réelle des clips |
| `scenes.js` | 4 scènes (`colonne`, `ecrire`, `filtre`, `agregation`) ; instants lus dans `storyboard.json` par id : `T('c3', 4.9)` = début de c3 + 4,9 s (décalages calés sur l'horodatage par mot de `mots.json`) ; écrit `zones.json` (cadre de l'éditeur d'expressions) |
| `mots.json` | mots de chaque clip avec leur instant (Whisper `small`), pour caler les gestes sur la voix |
| `montage.py` | écrit `config.json > montage` : durée, 26 diapositives, 8 zooms centrés sur l'éditeur (facteur ≤ 1,7) |
| `cartes.py`, `cartes_fr.json`, `cartes/`, `polices/` | diapositives (fond, logo et paysage de la série repris de `how-to-create-custom-columns/cartes/diapo1_0.png`), code en DejaVu Sans Mono |
| `script_fr.json`, `sous_titres_fr.json` | voix (70 répliques, `texte_oral` pour les mots anglais : « kéïsse » pour case…) et sous-titres (non incrustés), 0 bloquant au glossaire |
| `preparer_donnees.py` | aucun objet à créer ; format des nombres à la française ; `--reset` supprime ce qu'une prise a enregistré |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise retenue |

Refaire :
```bash
python3 projets/expressions-personnalisees/preparer_donnees.py          # une fois (ids.json + format des nombres)
python3 projets/expressions-personnalisees/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/expressions-personnalisees)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/expressions-personnalisees --record travail/expressions-personnalisees/raw.mkv
python3 projets/expressions-personnalisees/montage.py && python3 projets/expressions-personnalisees/cartes.py
python3 outils/doublage/assembler_voix.py projets/expressions-personnalisees/script_fr.json travail/expressions-personnalisees/clips travail/expressions-personnalisees/voix_fr.wav --duree 392.8
python3 outils/montage/rendu_parallele.py --projet projets/expressions-personnalisees --raw travail/expressions-personnalisees/raw.mkv --audio travail/expressions-personnalisees/voix_fr.wav --sortie videos_fr_entreprise/_refontes/expressions-personnalisees/video.mp4
```

Retouche « trois types d'expressions » (décembre 2026, sur la vidéo livrée, sans nouvelle prise) : réplique i7 et
diapositive `intro_lieux_*` (ligne « Où : … » par carte, clé `ou` de `cartes_fr.json`) ; voir
`videos_fr_entreprise/_refontes/expressions-personnalisees/retouche_trois_types.md`.
