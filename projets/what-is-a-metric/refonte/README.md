# Métriques Metabase : refonte de l'Intermédiaire 08 (création longue, décembre 2026)

Remplace la vidéo Intermédiaire 08 « Métriques Metabase : un calcul officiel, défini une fois pour tous » (1:26, projet
parent `projets/what-is-a-metric/`, non modifié). Metabase **0.65.9.3** (fr, édition libre), plein cadre 1600×900 CSS
(dpr 1,5), voix Clémence (`eleven_v4`, API REST), base d'exemple aux noms traduits. Livraison et rapport : `RAPPORT.md`,
`fiche.json`, vidéo habillée et non habillée, miniature (dans ce dossier).

Plan : motion design (trois collègues, trois chiffres ; une métrique = données + formule + dimensions ; somme ou ratio
avec condition intégrée ; utilisée partout ; ventilée par mois / catégorie / région) → créer « Chiffre d'affaires »
(Somme de Total, description) → créer « Taux de commandes remisées » (`Share([Remise] > 0)`) → la retrouver dans
« Résumer » > « Métriques » → **ventiler** (par mois, catégorie, État, mois × catégorie, deux métriques côte à côte,
question enregistrée ; puis « Dimensions » et « Explorer » : catégorie, État, regroupement de série) → modifier la
définition (Total → Sous-total) : la question suit (Widget 423 667,5 → 406 109,88) → quatre bonnes pratiques → résumé.

| Fichier | Rôle |
|---|---|
| `ecrire_storyboard.py` | source du texte : 46 répliques (id, partie, type de plan, reprise de l'ancienne voix, pause laissée aux gestes, intention anglaise, texte FR) → `storyboard.json`, `script_fr.json` ; `pauses_en_plus.json` = ajustements mesurés |
| `nettoyer_clips.py` | clips propres : coupe 150 ms après la dernière parole en ignorant les bruits isolés < 40 ms (claquement de fin des fichiers ElevenLabs, RETEX §94), même sonie |
| `voix_temps.py` | `plan` : la voix donne le tempo (`temps.json`, t du script, `storyboard_voix.json`, durée) ; `mots` : Whisper medium mot à mot (`mots.json`) |
| `preparer_donnees.py` | noms traduits (tables, colonnes), format français, « Examples » → « Exemples », « Number of Orders » → « Nombre de commandes », « Revenue » à la corbeille ; `--reset` supprime ce que la prise crée et réindexe la recherche (PIÈGES v60) |
| `scenes.js` | `T(id, d)` / `W(id, /mot/, d)` ; gestes lisibles (durée selon la distance, arrêt 0,45 s avant chaque clic, ancre au clic) et **élastiques** : un geste part au plus tôt après la dernière ancre, chaque retard est noté dans `retards(.debug).json` |
| `ajuster_pauses.py` | retards → pauses en plus par réplique (puis `ecrire_storyboard.py` et `voix_temps.py plan`) |
| `anim/anim.html`, `anim/rendre.js`, `anim/donnees.json` | motion design, image = `rendre(t)` calée sur la voix ; montants réels de la base d'exemple |
| `montage.py`, `zones.json` | `montage.plans_originaux` (motion design) et `montage.zooms` (cadres relevés pendant la prise) |
| `lisibilite_sync.py`, `lisibilite.json` | passe `figer_ralentir.py` proposée par `proposer_ralentis.py`, sans gel ni ralenti entre un mot annoncé et son geste |
| `synchroniser.py`, `boucle.sh`, `boucle_sync.sh`, `cycle.sh` | calage voix → geste par passages `--debug` (silences après ponctuation forte seulement, garde-fous de non-convergence) |

Refaire la vidéo (Xvfb `:99 -screen 0 2400x1500x24`) :
```bash
P=projets/what-is-a-metric/refonte; W=travail/metriques
python3 $P/nettoyer_clips.py $W/clips/id $W/clips/propres        # clips id/<id>.mp3|wav (38 générés + 8 repris)
python3 $P/ecrire_storyboard.py && python3 $P/voix_temps.py plan $W/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json $W/clips $W/voix_fr.wav --duree <durée+1>
python3 $P/voix_temps.py mots $W/voix_fr.wav
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
./boucle.sh && ./boucle_sync.sh                                   # calage --debug : débordements, puis synchro mot -> geste
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw14.mkv
node $P/anim/rendre.js --segments --jobs 3 && python3 $P/montage.py
python3 -c "print(round(float(open('$W/raw14.mkv.t0').read())+0.45,4))" > $W/raw14.t0lat   # latence de capture (RETEX_session)
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw14.mkv --audio $W/voix_fr.wav --t0 $W/raw14.t0lat --sortie $W/v14b.mp4
# vitesse_curseur.py + proposer_ralentis.py sur v14b (comme lisibilite.sh), puis :
python3 $P/lisibilite_sync.py $W/v14b.mp4 $W/prop_v14b.json $W/v15b.mp4 && python3 outils/montage/figer_ralentir.py $P/lisibilite.json
# flash de rechargement de « À propos » (246,48-247,12 s) recouvert par l'image chargée (247,25 s) -> v17 ; puis habiller.py
```
