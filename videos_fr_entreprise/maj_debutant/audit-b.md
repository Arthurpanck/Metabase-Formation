# audit-b — Logo Metabase et lisibilité des gestes : vidéos 09, 12, 13, 15

Branche : `claude/debutant-audit-b`. Vidéos remplacées à la même place et sous le même nom dans
`videos_fr_entreprise/1-debutant/` :

| N° | Fichier | Durée avant → après | Ce qui change |
|---|---|---|---|
| 09 | `09 - Graphique en barres dans Metabase - créer, trier, régler, empiler.mp4` | 277,00 → __D09__ s | 28 zones ralenties, 13 arrêts sur image |
| 12 | `12 - Camembert lisible dans Metabase - pourcentages, secteurs et couleurs.mp4` | 105,40 → __D12__ s | 11 zones ralenties, 10 arrêts sur image, 1 réplique recalée |
| 13 | `13 - Tableau croisé dynamique dans Metabase - lignes, colonnes, totaux.mp4` | 116,40 → __D13__ s | 12 zones ralenties, 12 arrêts sur image, 1 réplique recalée |
| 15 | `15 - Créer un tableau de bord dans Metabase - cartes, texte, onglets, PDF.mp4` | 304,50 → __D15__ s | 37 zones ralenties, 42 arrêts sur image |

Format inchangé : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono. Pas de carte de
fin, fins resserrées de S8 gardées : la vidéo s'arrête au même endroit après le dernier mot. **Aucune génération
ElevenLabs** : la voix est celle des vidéos livrées, découpée en fragments et reposée (aucun mot retiré, retouché ou
regénéré).

## Méthode (commune aux quatre vidéos)

1. **Relevé du curseur à 10 images/s** sur la vidéo livrée : nouvel outil générique `outils/analyse/curseur/suivre_curseur.py`.
   Le curseur de `cursor.js` (flèche noire bordée de blanc, main blanche) est retrouvé par corrélation masquée sur des
   gabarits rendus depuis `cursor.js` (`gabarits.js`), à 6 tailles (zooms caméra compris). Il est trouvé sur 40 à 76 %
   des images ; le reste correspond aux fondus, aux flous de zoom, au curseur hors champ ou très petit (09 : fenêtre réduite).
2. **Trajets** (`outils/analyse/curseur/trajets.py`) : suites d'images où la pointe bouge, avec leur durée, leur distance
   et leur vitesse maximale. Un trajet est **rapide** s'il dure moins de 0,6 s pour plus de 150 px (règle 7 : ≥ 0,6 s
   par trajet). Il est **très rapide** s'il fait plus de 300 px en moins de 0,45 s : le curseur traverse l'écran. On croise
   ces trajets avec le scénario (`clickAt` / `hoverAt` espacés de moins de 0,8 s) et avec la transcription Whisper (le
   geste est-il dit ?).
3. **Vérification sur images** (planches à 5 et 10 i/s) des passages relevés. On y distingue les vrais gestes trop vifs
   (menus qui s'ouvrent et se ferment en moins d'une seconde, comme « Compartiment temporel → Année » de la 13) des faux
   positifs (zoom caméra, survol lent mal détecté).
4. **Correction par ralenti propre** : nouvel outil générique `outils/montage/ralentir.py` (spec JSON). Il ralentit
   l'image d'un passage (×1,4 à ×3,5, images dupliquées à 30 i/s, sans interpolation, donc sans artefact). Il ajoute des
   **arrêts sur image** de 0,3 à 0,5 s quand le curseur arrive sur sa cible, juste avant le clic (la pause ≈ 0,4 s de
   la règle 7), et après l'ouverture d'un menu. **La voix n'est jamais étirée** : elle est découpée en fragments de
   parole (silences < −40 dBFS d'au moins 0,12 s), et chaque fragment, à sa vitesse et à sa hauteur d'origine, est posé à
   l'instant converti de son début. Les silences s'allongent un peu, aucun fragment ne se chevauche (contrôlé), le volume
   ne change pas. Option `deplacer` : une réplique peut être recalée sur son geste (« Puis « Visualiser » » de la 12).
5. **Boucle de mesure** : chaque sortie est relevée à nouveau. `trajets.py --affiner` ramène chaque trajet encore rapide à
   son instant d'entrée et renforce le ralenti à cet endroit. On ré-encode toujours **depuis la vidéo d'entrée**, pas
   de double compression. Il y a eu deux passes, plus une dernière limitée aux trajets de plus de 300 px (jusqu'à ×3,5).
   Les specs finales sont dans [`audit-b/specs/`](audit-b/specs/) (entrée `travail/audit-b/NN_avant.mp4` = copie de la
   vidéo livrée avant cette session).

Pourquoi pas de nouvelle prise : la voix livrée colle déjà à chaque geste, avec un fragment par action. Un ralenti avec
pauses donne le même effet qu'une prise aux gestes calmes, sans risque d'écart d'interface : Metabase 0.65.6.x filmé, le
miroir propose une version plus récente. Il ne demande ni Metabase ni ElevenLabs, et chaque passage se règle au dixième
de seconde. Aucune réplique nouvelle n'a été nécessaire : chaque geste ralenti est déjà décrit par la voix (« Cliquons sur
« Visualisation », puis sur « Tableau croisé dynamique » »…), ou bien il est séparé du suivant par un arrêt sur image.

## Logo Metabase (les quatre vidéos)

Toutes les images où un logo peut apparaître ont été vérifiées : cartes de titre, cartes de section, fondu de fin et
carte récapitulative.
- **09 et 15** : la carte de titre (0 → 5,4 s) porte le logo **recopié de l'original** (`carte_intro.py`,
  `orig.crop(...)`). Le motif relevé sur l'image, ligne par ligne, est bien le vrai :
  `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`. Aucune carte de section. Le logo de fin (`fin_logo`) commence après
  la coupe de fin de S8 : il n'est pas dans la vidéo (dernière image = le graphique empilé pour 09, le tableau de bord en
  début de fondu pour 15, sans aucun point de logo).
- **12** : pas de carte de titre ni de section. La carte de fin (« Abonnez-vous », `fin_fr.png`, dès 105,6 s) est
  coupée par S8 (fin à 105,4 s).
- **13** : aucune carte (capture plein cadre).
- Le seul logo restant à l'image est celui de **l'interface Metabase** (en haut à gauche), vrai par construction.

**Décision : aucun faux logo dans ces quatre vidéos, rien à incruster.** Les cartes de titre de 09 et 15 n'ont pas été
touchées (aucun ralenti avant 7,4 s).

__TABLES__

## Contrôles
- **Transcription Whisper `small`** de chaque vidéo, avant et après, comparée mot à mot (alignement `difflib`) : aucun mot
  perdu ni ajouté. Seules différences : les variantes habituelles de Whisper d'une passe à l'autre (« empilé / empiler »,
  « Carnassava / carnaçadas », « taux taux / toto » pour « totaux »). L'ordre des phrases est le même.
- **Fin** : le dernier mot est suivi du même silence qu'avant (09 : « Merci d'avoir regardé. » puis ≈ 1 s ; 13 : ≈ 1 s
  après « …à résoudre. » ; 15 : ≈ 1,2 s après « À vous de jouer ! » ; 12 : coupe de S8 avant l'écran de fin, inchangée).
  Début inchangé : aucun ralenti avant 7,4 s, cartes de titre identiques.
- **Volume** (EBU R128, intégré) : 09 −16,2 → −16,2 LUFS ; 12 −16,0 → −16,0 ; 13 −16,2 → −16,3 ; 15 −16,5 → −16,5.
- **Images** : planches à 2,5 à 10 i/s de chaque passage ralenti, dans la version finale (menus « Fonctions de base »,
  « Somme de… », « Plat » de la 12 ; regroupements, « Compartiment temporel → Année », « Tableau croisé dynamique » de la
  13 ; tri, couleur, axe, filtre, résumé, empilement de la 09 ; cartes, sections, options, PDF de la 15). Le mouvement
  est continu, sans saut aux raccords des arrêts sur image. Les arrêts tombent sur le curseur immobile, arrivé sur sa
  cible.
- **Recouvrement des voix** : `ralentir.py` signale tout fragment qui en chevaucherait un autre : aucun.
- Glossaire : sans objet, aucun nouveau texte français.

## Écarts connus
- **Trajets encore un peu vifs.** Quelques trajets venaient d'un scénario à `dur: 0.1` (le curseur « saute » vers sa
  cible en 0,1 s dans la 13 et dans la 15). Même à ×3,5, ils durent 0,3 à 0,5 s. Chacun est suivi d'un arrêt sur image,
  qui laisse le temps de retrouver le curseur. Au-delà de ×3,5, l'image dupliquée devient saccadée (moins de 9 i/s
  effectives). Le détail est dans les tableaux ci-dessus (colonne « après »).
- **Ralenti visible sur les animations** : pendant un passage ralenti, les animations de Metabase (ouverture d'un menu,
  zoom caméra, chargement) sont ralenties elles aussi. À ×1,4–2,5, c'est discret.
- **Relevé partiel** : le curseur n'est retrouvé que sur 40 % des images de la 09 (fenêtre réduite, curseur ≈ 17 px) et
  sur ≈ 55 % pour 13 et 15. Les trajets non vus ont été recherchés sur les planches et dans le scénario, mais un trajet
  bref, fait pendant un fondu ou un zoom, a pu échapper au relevé.
- **Durées allongées** : +9 à +30 % selon la vidéo. Les silences entre les phrases s'allongent d'autant : jusqu'à
  ≈ 4 s dans le passage « Résumer » de la 13, où l'image montre chaque choix l'un après l'autre.
- **13** : le choix de la métrique « Somme de Subtotal » se fait toujours hors champ (coupe de l'original, déjà présente
  avant) ; la voix le dit (« La somme du sous-total »).

## Pour RETEX
- `outils/analyse/curseur/` : relevé du curseur dessiné dans une vidéo **rendue** (gabarits tirés de `cursor.js`, corrélation
  masquée, recherche locale puis globale, 4 processus : ≈ 1,3 s de calcul par seconde de vidéo à 10 i/s), puis
  `trajets.py` (trajets rapides, spec de ralenti, `--affiner` d'après le relevé de la sortie).
- `outils/montage/ralentir.py` : ralenti + arrêts sur image d'une vidéo rendue, **voix reposée par fragments** (jamais
  étirée), `deplacer` pour recaler une réplique sur son geste. Il remplace une nouvelle prise quand la voix colle déjà aux
  gestes.
- Mesurer la sortie, puis affiner : le premier relevé sous-estime les trajets courts (images manquées), et un ×2 calculé
  sur 0,2 s mesurée ne suffit pas toujours.
- Ne pas dépasser ×2,5 (×3,5 en dernier recours, sur 0,3 s au plus) : au-delà, les images dupliquées se voient.
