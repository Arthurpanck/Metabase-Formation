# audit-b — Logo Metabase et lisibilité des gestes : vidéos 09, 12, 13, 15

Branche : `claude/debutant-audit-b`. Vidéos remplacées à la même place et sous le même nom dans
`videos_fr_entreprise/1-debutant/` :

| N° | Fichier | Durée avant → après | Ce qui change |
|---|---|---|---|
| 09 | `09 - Graphique en barres dans Metabase - créer, trier, régler, empiler.mp4` | 277,00 → 305,27 s | 18 zones ralenties, 17 arrêts sur image |
| 12 | `12 - Camembert lisible dans Metabase - pourcentages, secteurs et couleurs.mp4` | 105,40 → 123,67 s | 11 zones ralenties, 10 arrêts sur image, 1 réplique recalée sur son geste |
| 13 | `13 - Tableau croisé dynamique dans Metabase - lignes, colonnes, totaux.mp4` | 116,40 → 146,70 s | 12 zones ralenties, 14 arrêts sur image, 1 réplique recalée sur son geste |
| 15 | `15 - Créer un tableau de bord dans Metabase - cartes, texte, onglets, PDF.mp4` | 304,50 → 357,68 s | 36 zones ralenties, 40 arrêts sur image |

Format inchangé : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono. Pas de carte de
fin, fins resserrées de S8 gardées : la vidéo s'arrête au même endroit après le dernier mot. **Aucune génération
ElevenLabs** : la voix est celle des vidéos livrées, découpée en fragments et reposée (aucun mot retiré, retouché ou
regénéré).

## Ce qui a été fait : méthode commune aux quatre vidéos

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

## 09 — Graphique en barres

Tutoriel calme dans l'ensemble : la voix décrit chaque étape et les survols des barres sont lents. Relevés
trop rapides : premier déplacement sur la table (151 px en 0,1 s). Le tri : icône tableau → en-tête « Nombre » → tri
décroissant, avec un trajet de 601 px en 0,3 s. Le choix de la couleur, le libellé de l'axe Y, le fil d'Ariane pour
changer de table, puis le filtre « 12 derniers mois ». Le second « Résumer » : liste des colonnes survolée à 0,25 s par
ligne, puis « par mois » → « Trimestre » cliqué 0,15 s après l'arrivée. « Visualisation » → « Barres », le filtre
« Cette année », l'engrenage → onglet « Affichage » (654 px en 0,3 s) et l'onglet « Données ». **Non touché, car
lisible** : la carte de titre, les survols des barres, les trois choix « Empiler / Empiler 100 % / Empiler » (1,1 à
1,4 s d'écart, dits par la voix) et les deux glisser-déposer (0,85 s chacun).

Mesure globale (relevé à 10 i/s, hors zooms) : **avant** trajets 52, rapides 20, très rapides (> 300 px en < 0,45 s) 3, durée médiane des trajets > 300 px 0,6 s, vitesse max 2707 px/s ; **après** trajets 60, rapides 10, très rapides (> 300 px en < 0,45 s) 0, durée médiane des trajets > 300 px 0,7 s, vitesse max 1818 px/s.

| Passage (vidéo livrée avant) | Même passage dans la nouvelle vidéo | Pire trajet avant | Décision | Pire trajet restant après | Voix à cet endroit |
|---|---|---|---|---|---|
| 0:07,4–0:07,8 | 0:07,4–0:08,4 | 151 px en 0,1 s | ×2,2–2,5 | 280 px en 0,4 s | « Pour l'exemple, » |
| 0:10,0–0:10,3 | 0:10,6–0:11,5 | — | ×2,5 | 171 px en 0,5 s | « j'utilise la table Product, de la » |
| 0:32,1–0:35,2 | 0:33,2–0:38,4 | 198 px en 0,3 s | ×1,5–2,3, 1 arrêt(s) | plus aucun trajet rapide | « On le garde. Et regroupons par catégorie. » |
| 0:53,9–1:00,9 | 0:57,1–1:07,2 | 601 px en 0,3 s | ×1,2–2,2, 2 arrêt(s) | plus aucun trajet rapide | « Cliquez sur l'icône tableau, en bas. Puis sur l'entête nombre. Et triez par ordr… » |
| 1:19,6–1:20,7 | 1:25,9–1:27,9 | 442 px en 0,5 s | ×1,5, 1 arrêt(s) | plus aucun trajet rapide | « données, changeons la couleur. Mettons » |
| 1:23,6–1:24,3 | 1:30,8–1:31,9 | 215 px en 0,5 s | ×1,4–1,8 | plus aucun trajet rapide | « par exemple. Puis, » |
| 1:41,3–1:44,5 | 1:48,9–1:54,9 | 296 px en 0,3 s | ×1,5–2,1, 2 arrêt(s) | plus aucun trajet rapide | « axe. Changeons le libellé de l'axe y. Sous axe y, » |
| 2:00,9–2:03,0 | 2:11,3–2:15,0 | — | ×1,6, 1 arrêt(s) | 161 px en 0,2 s | « de la base d'exemple. Pour empiler des bars, il faut deux regroupements. » |
| 2:24,2–2:27,6 | 2:36,2–2:41,3 | 225 px en 0,2 s | ×1,5 | plus aucun trajet rapide | « Pour created at, la date de commande choisissez 12 derniers mois. » |
| 2:33,9–2:35,0 | 2:47,6–2:49,9 | 244 px en 0,4 s | ×1,5–1,9, 1 arrêt(s) | plus aucun trajet rapide | « sur résumer. Dans résumer par, » |
| 2:36,9–2:39,4 | 2:51,8–2:56,0 | 180 px en 0,4 s | ×1,6–2,0 | plus aucun trajet rapide | « gardons nombre. Regroupons par catégorie. » |
| 2:42,4–2:44,4 | 2:59,0–3:03,4 | — | ×1,8, 2 arrêt(s) | plus aucun trajet rapide | « par created at, au trimestre. Terminé. » |
| 2:52,8–2:57,4 | 3:12,0–3:19,1 | 320 px en 0,6 s | ×1,4–1,9, 2 arrêt(s) | 207 px en 0,6 s | « sur visualisation, puis sur bar. Super ! Le graphique va de fin 2025 » |
| 3:02,4–3:04,3 | 3:24,1–3:28,0 | — | ×1,5–2,5, 2 arrêt(s) | plus aucun trajet rapide | « 2026, changez le filtre. Cliquez ici.onglet » |
| 3:32,6–3:33,4 | 3:56,3–3:57,6 | 611 px en 0,5 s | ×1,6 | plus aucun trajet rapide | « ou sur celui-ci, en bas.onglet » |
| 3:34,9–3:37,1 | 3:59,1–4:03,7 | 654 px en 0,3 s | ×1,6–3,5, 1 arrêt(s) | 345 px en 0,5 s | « affichage. Une option empilement apparaît. » |
| 3:55,2–3:56,2 | 4:21,8–4:23,9 | 315 px en 0,3 s | ×1,6–2,0, 1 arrêt(s) | plus aucun trajet rapide | « 'onglet donner. On peut changer leur couleur » |
| 4:16,4–4:16,9 | 4:44,1–4:45,2 | 198 px en 0,3 s | ×1,5–2,1 | plus aucun trajet rapide | « trimestre. » |

## 12 — Camembert lisible

Passage le plus vif : **« Résumer »** (17,8 → 26,1 s). Six clics en 7 s : « Choisissez une fonction » →
« Somme de… » → « Commandes » → regrouper par → « Plat » → « Visualiser », avec des trajets de 285 à 677 px en 0,3 à
0,6 s. La voix disait « Puis « Visualiser » » 3 s avant le clic. Le menu « Fonctions de base » et la liste des
colonnes restent maintenant affichés 2 à 3 s. Les trajets durent 0,7 s ou plus, avec une pause de 0,3 à 0,4 s sur
« Somme de… », « Commandes », « Plat » et « Visualiser ». « Puis « Visualiser » » est **recalée** pour finir quand le
curseur arrive sur le bouton (`deplacer`). Autres passages : la traversée vers « Nos analyses » (170 px en 0,1 s), puis
le saut du champ « Pourcentage minimal de secteur » vers le camembert (698 px en 0,5 s). Ensuite, les passages d'une
part à l'autre du camembert, l'onglet « Données » et les deux pastilles de couleur. **Non touché** : « Nouveau » →
« Question » (1,45 s d'écart, dit), les infobulles des parts (tenues ≥ 1 s), les deux choix de couleur (palette ouverte
1 à 1,3 s, dits).

Mesure globale (relevé à 10 i/s, hors zooms) : **avant** trajets 33, rapides 14, très rapides (> 300 px en < 0,45 s) 1, durée médiane des trajets > 300 px 0,6 s, vitesse max 3044 px/s ; **après** trajets 39, rapides 7, très rapides (> 300 px en < 0,45 s) 0, durée médiane des trajets > 300 px 0,8 s, vitesse max 2391 px/s.

| Passage (vidéo livrée avant) | Même passage dans la nouvelle vidéo | Pire trajet avant | Décision | Pire trajet restant après | Voix à cet endroit |
|---|---|---|---|---|---|
| 0:13,2–0:13,8 | 0:13,2–0:14,8 | 170 px en 0,1 s | ×2,2–2,5, 1 arrêt(s) | 264 px en 0,2 s | « Puis nos analyses. » |
| 0:17,8–0:26,1 | 0:18,9–0:34,4 | 526 px en 0,4 s | ×1,4–2,5, 4 arrêt(s) | 239 px en 0,1 s | « Taco Shop. Et dans Résumé, prenant la somme de commande et regroupons par plat. … » |
| 0:31,5–0:31,9 | 0:39,8–0:41,2 | — | ×2,3, 1 arrêt(s) | plus aucun trajet rapide | « Direction Visualisation. » |
| 0:55,4–0:56,4 | 1:04,6–1:06,5 | 223 px en 0,3 s | ×1,6, 1 arrêt(s) | plus aucun trajet rapide | « deux. Nombre de » |
| 1:07,4–1:08,2 | 1:17,5–1:19,8 | 698 px en 0,5 s | ×1,4–3,4, 1 arrêt(s) | plus aucun trajet rapide | « Minimal de secteur. On voit aussitôt » |
| 1:11,9–1:13,0 | 1:23,5–1:25,9 | 294 px en 0,3 s | ×2,2 | plus aucun trajet rapide | « du California Burrito. 34% » |
| 1:15,6–1:17,2 | 1:28,5–1:31,6 | 154 px en 0,2 s | ×1,4–2,5, 1 arrêt(s) | 152 px en 0,4 s | « frites Carnassava. Et dans Autres, on trouve tous » |
| 1:21,7–1:22,2 | 1:36,2–1:37,3 | 194 px en 0,3 s | ×2,2 | plus aucun trajet rapide | « ces 17%. Autre astuce. » |
| 1:24,0–1:24,9 | 1:39,1–1:42,0 | 165 px en 0,3 s | ×2,2–3,5, 1 arrêt(s) | plus aucun trajet rapide | « astuce. Passons à l'onglet Donner. » |
| 1:28,7–1:30,8 | 1:45,8–1:48,5 | — | ×1,4–1,8 | plus aucun trajet rapide | « trop. Alors je passe celle-ci en bleu foncé, » |
| 1:32,9–1:33,3 | 1:50,6–1:51,6 | — | ×2,3 | plus aucun trajet rapide | « et celle-là en violet clair. » |

## 13 — Tableau croisé dynamique

L'original (tutoriel 1280×720) est très vif, et le scénario avait des trajets `dur: 0.1`. Accueil :
« Nouveau » → « Question » en 1 s, puis un jet de 1 095 px en 0,6 s, et un clic sur « Sample Database » 0,35 s après
l'arrivée. **« Résumer » (20 → 34 s)** : 13 actions en 13 s, dont « Compartiment temporel » → « Mois » → « Trimestre »
→ « Année » en **0,8 s**, sous-menu illisible. Ralenti ×1,6 à ×3,5 sur tout le passage, avec des arrêts sur
« Compartiment temporel », « Année », les « + », « Product » et « User ». Le sous-menu reste maintenant affiché ≈ 2 s,
et « Année » surligné 0,5 s avant le clic. La réplique « regroupée par année » est recalée sur l'ouverture du
sous-menu. « Visualisation » → « Tableau croisé dynamique » → roue des options 0,45 s après (geste propre à la 0.65) :
ralenti, avec un arrêt de 0,5 s sur le tableau croisé avant la roue. La réactivation des totaux se termine par un saut
de 386 px en 0,1 s, et le glisser-déposer final des champs prend 1 s par champ : ralenti ×1,5. **Non touché** : les
clics « − / + » (≈ 1 s d'écart, petits trajets, dits par la voix) et la description du tableau (survols lents).

Mesure globale (relevé à 10 i/s, hors zooms) : **avant** trajets 42, rapides 15, très rapides (> 300 px en < 0,45 s) 4, durée médiane des trajets > 300 px 0,3 s, vitesse max 3881 px/s ; **après** trajets 41, rapides 11, très rapides (> 300 px en < 0,45 s) 2, durée médiane des trajets > 300 px 0,7 s, vitesse max 3364 px/s.

| Passage (vidéo livrée avant) | Même passage dans la nouvelle vidéo | Pire trajet avant | Décision | Pire trajet restant après | Voix à cet endroit |
|---|---|---|---|---|---|
| 0:07,9–0:11,0 | 0:07,9–0:14,5 | 181 px en 0,1 s | ×1,5–3,5, 2 arrêt(s) | 207 px en 0,4 s | « On veut le chiffre d'affaires annuel hors-tax, par » |
| 0:12,8–0:14,3 | 0:16,3–0:19,9 | 165 px en 0,2 s | ×2,0–2,5, 1 arrêt(s) | 251 px en 0,5 s | « par état et par catégorie. On part » |
| 0:20,0–0:33,9 | 0:25,6–0:51,0 | 398 px en 0,2 s | ×1,6–3,5, 5 arrêt(s) | 398 px en 0,4 s | « La somme du sous-total, regroupé par année. Puis, par catégorie de produits. Et … » |
| 0:41,3–0:47,8 | 0:58,4–1:10,6 | 474 px en 0,2 s | ×1,5–3,5, 4 arrêt(s) | 268 px en 0,2 s | « est difficile à lire. Cliquons sur Visualisation, puis sur Tableau croisé dynami… » |
| 0:50,8–0:51,5 | 1:13,6–1:15,2 | 253 px en 0,5 s | ×1,4–2,5 | plus aucun trajet rapide | « le tableau. Les états et les années forment » |
| 1:06,2–1:06,8 | 1:29,8–1:30,7 | 213 px en 0,6 s | ×1,4 | plus aucun trajet rapide | « la colonne de droite, taux taux des lignes. Et » |
| 1:09,3–1:09,8 | 1:33,2–1:34,3 | 299 px en 0,3 s | ×2,0–2,5 | plus aucun trajet rapide | « bas, la ligne des taux taux généraux donne » |
| 1:12,5–1:13,3 | 1:37,1–1:38,3 | — | ×1,2, 1 arrêt(s) | plus aucun trajet rapide | « des colonnes. » |
| 1:22,8–1:23,3 | 1:47,8–1:48,7 | — | ×1,8 | 165 px en 0,2 s | « Ou bien, dans le panneau » |
| 1:33,0–1:34,3 | 1:58,4–2:01,9 | 386 px en 0,1 s | ×2,0–3,5, 1 arrêt(s) | 386 px en 0,3 s | « Puis on les réactive. » |
| 1:42,6–1:43,2 | 2:10,2–2:11,2 | 169 px en 0,5 s | ×1,4 | 166 px en 0,6 s | « Par exemple, on peut préférer les états en colonne » |
| 1:45,8–1:50,6 | 2:13,7–2:20,9 | — | ×1,5 | plus aucun trajet rapide | « et les catégories et les années en ligne. » |

## 15 — Créer un tableau de bord

La vidéo la plus rapide des quatre : **58 trajets rapides, dont 23 traversées de plus de 300 px en
moins de 0,45 s**, répartis sur toute la vidéo (cartes de lien, création du tableau de bord, ajout des questions,
redimensionnements, titre et texte, sections, onglets, options des cartes, couleur de la courbe, arrière-plan du
texte, PDF, duplication, « Modifier la question »). La voix est continue et décrit chaque geste. La spec est donc
**générée depuis le relevé** (`trajets.py --spec`), affinée deux fois d'après le relevé de la sortie, puis relue
passage par passage sur planches. Deux zooms caméra relevés comme trajets ont été vérifiés : ils sont restés ralentis
(transition plus douce, sans gêne). **Non touché** : la carte de titre, la présentation d'« Analyses e-commerce »
(survols lents), les passages où le curseur reste immobile pendant la voix.

Mesure globale (relevé à 10 i/s, hors zooms) : **avant** trajets 108, rapides 58, très rapides (> 300 px en < 0,45 s) 23, durée médiane des trajets > 300 px 0,4 s, vitesse max 5460 px/s ; **après** trajets 131, rapides 26, très rapides (> 300 px en < 0,45 s) 4, durée médiane des trajets > 300 px 0,7 s, vitesse max 3643 px/s.

| Passage (vidéo livrée avant) | Même passage dans la nouvelle vidéo | Pire trajet avant | Décision | Pire trajet restant après | Voix à cet endroit |
|---|---|---|---|---|---|
| 0:25,6–0:26,7 | 0:25,6–0:28,4 | 560 px en 0,5 s | ×2,2–2,5, 1 arrêt(s) | 233 px en 0,4 s | « Et ici, en haut, plusieurs onglets. » |
| 0:29,9–0:31,9 | 0:31,6–0:35,4 | 516 px en 0,2 s | ×2,2–3,5, 1 arrêt(s) | 516 px en 0,3 s | « filtres, comme lieu, on y reviendra. Il y a » |
| 0:34,4–0:34,7 | 0:37,9–0:39,1 | 546 px en 0,1 s | ×2,2–3,5, 1 arrêt(s) | 690 px en 0,4 s | « de liens, vers des tables, des » |
| 0:48,2–0:48,8 | 0:52,6–0:54,3 | 575 px en 0,3 s | ×2,2–2,5, 1 arrêt(s) | 277 px en 0,5 s | « à une collection. Voilà, » |
| 0:53,6–0:54,0 | 0:59,1–1:00,2 | — | ×2,3 | plus aucun trajet rapide | « Créons en 1. Cliquez » |
| 0:56,6–0:57,0 | 1:02,7–1:03,6 | 214 px en 0,2 s | ×2,2 | plus aucun trajet rapide | « puis Tableau de bord. Nomons » |
| 1:00,6–1:04,0 | 1:07,2–1:12,9 | 411 px en 0,1 s | ×1,4–3,5, 2 arrêt(s) | 411 px en 0,3 s | « puis rangeons-le. On pourrait créer une nouvelle collection, mais » |
| 1:18,7–1:21,6 | 1:27,6–1:31,0 | 297 px en 0,5 s | ×1,2–1,4 | 194 px en 0,5 s | « dédiée. Ici, ajoutez un graphique. Ajoutons, par exemple, » |
| 1:27,7–1:28,2 | 1:37,0–1:38,0 | — | ×1,8 | plus aucun trajet rapide | « Sommes du total par catégorie » |
| 1:32,3–1:32,8 | 1:42,1–1:43,2 | — | ×2,3 | plus aucun trajet rapide | « Ajustons les cartes. » |
| 1:39,4–1:40,0 | 1:49,8–1:51,4 | 443 px en 0,4 s | ×1,8–2,5, 1 arrêt(s) | plus aucun trajet rapide | « tableau de bord plus beau. » |
| 1:42,8–1:46,3 | 1:54,2–1:59,6 | 518 px en 0,3 s | ×1,4–2,2, 1 arrêt(s) | plus aucun trajet rapide | « Celle-ci comme ça et celle-là. Ajoutons un titre. Cliquez sur » |
| 1:52,4–1:54,1 | 2:05,7–2:08,9 | 537 px en 0,4 s | ×1,8, 2 arrêt(s) | 535 px en 0,6 s | « Ajoutons aussi une zone de texte. Choisissez Texte. » |
| 1:55,8–1:56,5 | 2:10,6–2:13,2 | — | ×2,5–3,5, 1 arrêt(s) | plus aucun trajet rapide | « Texte. Vous pouvez utiliser Markdown. » |
| 2:11,9–2:21,7 | 2:28,6–2:45,5 | 904 px en 0,4 s | ×1,4–3,5, 6 arrêt(s) | 218 px en 0,2 s | « taisis un œil. Puis, sauvegarder. Voilà le titre et le texte. Place-on-les plutô… » |
| 2:25,7–2:27,7 | 2:49,5–2:52,9 | 254 px en 0,4 s | ×1,4–2,5, 1 arrêt(s) | plus aucun trajet rapide | « 'est d'utiliser les dispositions toutes prêtes des sections, ici. » |
| 2:29,4–2:31,9 | 2:54,6–2:59,8 | 534 px en 0,4 s | ×1,8–3,5, 2 arrêt(s) | 303 px en 0,4 s | « Créons un nouvel onglet, puis ouvrons les sections. » |
| 2:35,3–2:35,9 | 3:03,2–3:04,2 | — | ×1,8 | plus aucun trajet rapide | « plusieurs dispositions. Prenons la » |
| 2:55,0–2:55,7 | 3:23,3–3:24,6 | 409 px en 0,5 s | ×1,4, 1 arrêt(s) | plus aucun trajet rapide | « ajoutons les questions. Cliquez sur Sélectionner » |
| 2:57,2–2:58,0 | 3:26,1–3:27,8 | 572 px en 0,6 s | ×1,4–2,0, 1 arrêt(s) | plus aucun trajet rapide | « sur Sélectionner une question et choisissez » |
| 3:04,1–3:08,4 | 3:33,9–3:42,7 | 255 px en 0,1 s | ×1,4–3,5, 4 arrêt(s) | 271 px en 0,3 s | « ici. Commande par moi et Offre. On peut aussi ajouter un filtre. Nous en » |
| 3:11,9–3:12,4 | 3:46,2–3:48,1 | 629 px en 0,3 s | ×2,2–3,5, 1 arrêt(s) | plus aucun trajet rapide | « On peut aussi régler la largeur. » |
| 3:22,6–3:23,0 | 3:58,2–3:59,3 | — | ×2,3 | 170 px en 0,4 s | « a aussi ses propres options. » |
| 3:26,0–3:26,7 | 4:02,3–4:03,2 | 154 px en 0,5 s | ×1,4 | plus aucun trajet rapide | « déplacer vers un autre onglet. Celle-ci part » |
| 3:34,1–3:34,7 | 4:10,6–4:11,7 | 230 px en 0,4 s | ×1,8 | 222 px en 0,5 s | « couleur. Visualisez autrement, » |
| 3:36,2–3:38,6 | 4:13,2–4:17,8 | 172 px en 0,1 s | ×1,4–2,5, 2 arrêt(s) | plus aucun trajet rapide | « puis Paramètres. Mettons la courbe en rouge, » |
| 3:40,3–3:45,5 | 4:19,5–4:28,2 | 480 px en 0,3 s | ×1,4–2,8, 3 arrêt(s) | plus aucun trajet rapide | « puis sauvegarder. Pour la carte de texte, retour à onglet 1. Voici notre carte d… » |
| 3:48,0–3:48,8 | 4:30,7–4:32,2 | 1249 px en 0,6 s | ×1,4, 1 arrêt(s) | plus aucun trajet rapide | « On peut retirer son arrière-plan. » |
| 3:52,8–3:55,0 | 4:36,1–4:41,0 | 787 px en 0,2 s | ×1,8–3,5, 1 arrêt(s) | 215 px en 0,5 s | « à votre guise. Voilà, plus de fond. On » |
| 4:00,2–4:00,6 | 4:46,1–4:47,5 | 377 px en 0,2 s | ×2,2–2,5, 1 arrêt(s) | 233 px en 0,1 s | « Ici, par commande par moi. » |
| 4:06,5–4:08,8 | 4:53,4–4:57,5 | 513 px en 0,6 s | ×1,4–2,5, 2 arrêt(s) | 754 px en 0,6 s | « se fait en mode édition. Sauvegardons, et voici autre chose. » |
| 4:11,2–4:12,2 | 4:59,9–5:02,0 | 527 px en 0,5 s | ×1,4–2,0, 1 arrêt(s) | plus aucun trajet rapide | « Le bouton de partage propose Exporter » |
| 4:17,3–4:18,0 | 5:07,1–5:08,1 | 215 px en 0,5 s | ×1,4 | plus aucun trajet rapide | « Le voici, » |
| 4:23,4–4:24,0 | 5:13,5–5:14,6 | 292 px en 0,4 s | ×1,8 | 265 px en 0,5 s | « tout le tableau de bord, ici. Pratique » |
| 4:38,1–4:38,8 | 5:28,7–5:30,3 | 282 px en 0,2 s | ×2,2–2,5 | 226 px en 0,2 s | « Puis intégrer. Dernière chose. » |
| 4:47,5–4:49,5 | 5:39,0–5:42,7 | 532 px en 0,4 s | ×1,4–2,5, 2 arrêt(s) | 258 px en 0,3 s | « En édition, on peut personnaliser les cartes. Les » |

« Pire trajet » : le trajet le plus vif (distance / durée) relevé dans la zone ; « plus aucun trajet rapide » = aucun
trajet de plus de 150 px en moins de 0,6 s dans la zone. Instants au dixième de seconde ; « ×a–b » = facteurs de
ralenti utilisés dans la zone.


## Contrôles
- **Transcription Whisper `small`** de chaque vidéo, avant et après, comparée mot à mot (alignement `difflib`) : aucun mot
  perdu ni ajouté. Seules différences : les variantes habituelles de Whisper d'une passe à l'autre (« empilé / empiler »,
  « Carnassava / carnaçadas », « taux taux / toto » pour « totaux »). L'ordre des phrases est le même.
- **Fin** : le dernier mot est suivi du même silence qu'avant (09 : « Merci d'avoir regardé. » puis ≈ 1 s ; 13 : ≈ 1 s
  après « …à résoudre. » ; 15 : ≈ 1,3 s après « À vous de jouer ! » ; 12 : coupe de S8 avant l'écran de fin, inchangée).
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
- **Durées allongées** : +10 % (09), +17 % (12, 15), +26 % (13). Les silences entre les phrases s'allongent d'autant : jusqu'à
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
