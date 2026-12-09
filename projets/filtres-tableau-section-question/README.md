# Filtres Metabase à 3 niveaux : tableau de bord, section, question (Débutant 17)

Création originale qui **remplace** l'ancienne Débutant 17, « Filtres sur les cartes et les titres d'un tableau de bord
Metabase » : un doublage de *New in Metabase 56* (1:07) qui présentait la nouveauté sans dire à quoi elle sert.
Retour de l'utilisateur : la vidéo n'était pas didactique, son titre n'était pas clair, et on ne voyait pas l'utilité.
Le mot « carte » ne doit pas être prononcé : on dit « question ».

Metabase **v0.65.9.1** (FR), voix Clémence (`eleven_v4`), 36 répliques, voix de 3:22.

## Plan
| Partie | Contenu | Image |
|---|---|---|
| 0 | Un filtre du haut agit sur toute la page. Quand la page grandit, on veut parfois n'en filtrer qu'une partie : trois niveaux de filtre. | motion A |
| 1 | **Tableau de bord** : la « Période » passe de 12 à 6 mois et toutes les questions se recalculent (cadres sur les 4 questions). | live |
| 2 | **Section** : une catégorie de produit n'a de sens que pour les ventes (motion B). Filtre « Catégorie » posé sur le titre « Ventes », relié aux deux questions de la section ; « Gizmo » ne filtre que la section Ventes, et la « Période » continue de s'appliquer. | motion B, puis live |
| 3 | **Question** : comparer deux catégories côte à côte (motion C). La même question deux fois ; à droite, « Catégorie 2 » = « Widget ». Ce filtre ne peut se relier qu'à sa propre question. | motion C, puis live |
| 4 | Résumé en trois lignes, et le conseil : commencer en haut, ne descendre d'un niveau que si c'est utile. | motion D |

## Fichiers
- `preparer_donnees.py` : collection « Équipe commerciale », tableau de bord « Suivi commercial » (3 sections, filtre
  « Période » relié à tout, filtre de question « Catégorie 1 » = Gizmo déjà posé à gauche dans « Comparer deux catégories »).
  `--reset` remet l'état de départ. `--etat 2` part de la fin de la partie 2 (pour les sondes).
- `ecrire_script.py` : **source unique du texte** → `storyboard.json` et `script_fr.json` (`texte_oral` pour la prononciation).
- `voix_temps.py` (repris de `interactive-dashboards-in-depth`) : méthode **voix d'abord**. `plan` → `temps.json`,
  `mots` (Whisper) → `mots.json`. Dans `scenes.js`, `T(n, d)` = début de la réplique n + d, `W(n, /mot/, d)` = début du
  mot qui décrit le geste.
- `motion.py` : les quatre séquences de motion design (PIL, 30 i/s, police Lato, fond `kpi-cards/cartes/fin_fond.png`)
  → `travail/fsq/motion/{A,B,C,D}.mp4`, écrites dans `config.json > montage.plans_originaux`. `--apercu` : images PNG ;
  `--annotations` : cadres et étiquettes posés sur le live (`montage.annotations`), calés sur les mots de la voix.
- `scenes.js` : `clic(t)` / `survol(t)` appliquent la règle 7 (appui sur le mot, arrivée 0,4 s avant, trajet ≥ 0,6 s,
  geste décalé s'il manque la place) ; `clicCoupe` fait une coupe sèche après un appui qui recharge les questions
  (`montage.ecart_ancres_min` = 0,02). Voir docs/RETEX.md §87.
- `anchors_reference.json` : ancres de la prise livrée.

## Refaire la vidéo
```bash
P=projets/filtres-tableau-section-question
python3 $P/ecrire_script.py
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran travail/fsq/ecran   # 0 bloquant
# clips ElevenLabs → travail/fsq/clips/id/<id>.mp3, puis :
python3 $P/voix_temps.py plan travail/fsq/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json travail/fsq/clips travail/fsq/voix_fr.wav --duree <duree+1.3>
python3 $P/voix_temps.py mots travail/fsq/voix_fr.wav
python3 $P/motion.py && python3 $P/motion.py --annotations
Xvfb :99 -screen 0 2400x1488x24 -nolisten tcp &
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/fsq/raw.mkv
python3 -c "print(float(open('travail/fsq/raw.mkv.t0').read())+0.2)" > travail/fsq/raw.t0plus
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/fsq/raw.mkv --t0 travail/fsq/raw.t0plus --audio travail/fsq/voix_fr.wav --sortie travail/fsq/video.mp4
```
Puis l'habillage (`outils/montage/habiller.py`, puis `ajouter_fin.py --depuis-carte`) et le remplacement dans
`videos_fr_entreprise/` (voir docs/RETEX.md §87).

## Écarts connus
- Les deux questions comparées n'ont pas la même échelle verticale (Gizmo jusqu'à 6 000, Widget jusqu'à 9 000) :
  Metabase met chaque question à sa propre échelle. La voix ne compare que les courbes.
- Le message de Metabase dit « Ce filtre ne peut se connecter qu'à sa propre **carte** » : c'est un libellé de
  l'interface, montré tel quel à l'écran. La voix dit « question ».
