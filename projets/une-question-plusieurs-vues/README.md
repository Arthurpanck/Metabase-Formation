# Visualiser autrement dans Metabase : une question, plusieurs vues (Débutant 17)

Création originale du 10 décembre 2026 : la **1re partie** de l'Intermédiaire 15 « Combiner des graphiques dans un
tableau de bord Metabase » (doublage de *New in Metabase 55: New ways to visualize*) refaite en **nouvelle prise**, en
vidéo Débutant autonome. L'Intermédiaire 15 n'est pas modifiée.

**Pourquoi une nouvelle prise plutôt qu'un remontage** (vidéo d'origine regardée image par image) : on n'y voit jamais
l'entrée en mode édition (elle commence déjà en édition), l'interface est rétrécie dans le cadre puis zoomée par à-coups,
chaque nouvelle vue passe par « Dupliquer » (une notion de plus), les colonnes sont en anglais (« Category »,
« Created At ») et rien ne montre que la question reste intacte.

Metabase **v0.65.9.2** (FR), voix Clémence (`eleven_v4`), 12 répliques, 545 caractères (**≈ 541 crédits**), voix de 56,5 s,
vidéo habillée 1:03.

## Déroulé
| Réplique | Geste |
|---|---|
| 1-2 | Tableau de bord « Suivi des ventes » en lecture : « Commandes par mois et par catégorie », barres empilées |
| 3 | crayon → mode édition |
| 4 | survol de la carte, barre d'outils, infobulle « Visualiser autrement » (zoom ×1,7), clic |
| 5-6 | fenêtre « Gérer les données » ; types en bas : « Aire », puis « Courbe » |
| 7-8 | date retirée (pastille « Date de commande: Mois ») → « Camembert » |
| 9-10 | titre renommé « Commandes par catégorie », « Sauvegarder » (fenêtre), puis « Sauvegarder » (tableau de bord) |
| 11 | clic sur le titre de la carte : la question « Commandes par mois et par catégorie » s'ouvre, toujours en barres |
| 12 | retour au tableau de bord (camembert) |

Vérifié par l'API : après la vidéo, la question (carte 40) est toujours `bar` avec sa requête ; le tableau de bord porte
la vue dans `dashcard.visualization_settings.visualization` (`display: pie`, `card.title`). Après un premier passage,
l'infobulle de l'icône devient « Modifier la visualisation ».

## Fichiers
- `preparer_donnees.py` : collection « Équipe commerciale », tableau de bord « Suivi des ventes » (3 cartes), noms de
  champs traduits ; `--reset` avant chaque prise (remet la question ET le tableau de bord).
- `ecrire_script.py` : source unique du texte → `storyboard.json`, `script_fr.json` ; `sous_titres_fr.json` (un bloc par
  réplique, recalé par `voix_temps.py`).
- `voix_temps.py` (copié de `filtres-tableau-section-question`) : la voix donne le tempo (`temps.json`, `mots.json`).
- `scenes.js` : `T()`/`W()` calent chaque geste sur son mot ; règle 7 (trajet ≥ 0,6 s, arrêt 0,4 s) ; coupes sèches.
- `anchors_reference.json` : ancres de la prise livrée.

## Ouverture en motion design (11 décembre 2026)
Retour de l'utilisateur : on ne comprenait pas l'intérêt de « Visualiser autrement ». Ouverture de 24 s (« Pourquoi
Visualiser autrement ? » : une question, plusieurs publics ; seule la carte change ; une seule source), transition
« Voyons-le sur un vrai tableau de bord. », 1re phrase retirée, démonstration inchangée : vidéo de **1:23**, livrée dans
[`motion/`](motion/RAPPORT.md) (non intégrée à `videos_fr_entreprise/`). Arguments vérifiés dans l'interface : `motion/verif/`.

## Refaire la vidéo
```bash
S=une-question-plusieurs-vues; P=projets/$S
python3 $P/ecrire_script.py
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran travail/$S/ecran   # 0 bloquant
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json travail/$S/clips_gen   # --seul 1 d'abord
mkdir -p travail/$S/clips/id; for i in $(seq 1 12); do cp travail/$S/clips_gen/$(printf %02d $i).mp3 travail/$S/clips/id/$i.mp3; done
# clip 9 coupé dans son silence (1,02 s) et « puis Sauvegarder » écarté de 1,5 s (voir RETEX §94)
python3 $P/voix_temps.py plan travail/$S/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json travail/$S/clips travail/$S/voix_fr.wav --duree 58.36
python3 $P/voix_temps.py mots travail/$S/voix_fr.wav
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/$S/raw.mkv
python3 -c "print(float(open('travail/$S/raw.mkv.t0').read())+0.2)" > travail/$S/raw.t0plus
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/$S/raw.mkv --t0 travail/$S/raw.t0plus --audio travail/$S/voix_fr.wav --sortie travail/$S/video.mp4
python3 outils/montage/habiller.py travail/$S/video.mp4 --titre $'Une question,\nplusieurs vues' --playlist Débutant \
  --mode remplacer --coupe 56.93 --sortie travail/$S/hab/habillee.mp4 --png travail/$S/hab/mini.png
python3 outils/montage/ajouter_fin.py travail/$S/hab/habillee.mp4 travail/$S/hab/finale.mp4 --depuis-carte
```
Intégration : `videos_fr_entreprise/integration/ajouter_visualiser_debutant17.py`.

## Écarts connus
- « Aire » est entendu « R » par Whisper (homophone ; le clic sur « Aire » tombe sur le mot).
- Libellés de la base d'exemple en anglais à l'écran : « Sample Database / Orders » sur la page de la question,
  catégories « Doohickey, Gadget, Gizmo, Widget », sources « Facebook, Organic… ».
- Pendant la courbe sans date (≈ 1 s, entre le retrait de la date et « Camembert »), une courbe à travers les quatre
  catégories : état intermédiaire réel de Metabase.
