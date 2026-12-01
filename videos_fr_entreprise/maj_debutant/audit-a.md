# audit-a — Logo Metabase et lisibilité des gestes : vidéos 05, 06, 07, 08

Branche : `claude/debutant-audit-a`. Les quatre fichiers sont remplacés à la même place et sous le même nom dans
`videos_fr_entreprise/1-debutant/`. Format : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`),
AAC 48 kHz mono. Il n'y a pas de carte de fin. Les instants cités sont ceux des fichiers **livrés par S8** (avant
cette session).

| N° | Fichier | Durée avant → après | Logo | Passages corrigés |
|---|---|---|---|---|
| 05 | `05 - Poser une question dans Metabase avec l'éditeur graphique.mp4` | 238,00 → 242,93 s | déjà juste | 7 ralentis, 1 gel, 1 réplique |
| 06 | `06 - Filtrer des données dans Metabase - texte, nombres, dates, booléens.mp4` | 315,90 → 319,43 s | **corrigé** (titre + fin) | 5 ralentis, 4 gels |
| 07 | `07 - Résumer des données dans Metabase - nombre, somme, cumul, par date.mp4` | 264,00 → 264,80 s | déjà juste | 2 ralentis |
| 08 | `08 - Choisir le bon graphique dans Metabase - 4 familles de visualisation.mp4` | 273,10 → 281,77 s | aucun logo à points | 18 ralentis, 3 gels |

## Méthode

**Mesure.** J'ai suivi le curseur factice (flèche et main de `cursor.js`, gabarits à 10 échelles) à pleine
résolution, à 30 images/s. Avec un relevé seulement sur toute la vidéo, il restait trop de faux positifs : icônes qui
ressemblent au curseur, zooms caméra, blocs animés. J'ai donc pris les gestes dans les scénarios. `scenes.js` est
exécuté avec un faux moteur, sans navigateur (`audit-a/mesure/gestes.js`) : on obtient chaque `hoverAt`, `clickAt` ou
`dragAt` avec son instant et la durée de son trajet. Chaque geste a ensuite été mesuré dans la vidéo livrée
(`mesure/mesurer_gestes.py`, résultats dans `mesure/mgNN.json`). Sont relevés : un trajet de moins de 0,6 s sur au moins
250 px, une vitesse moyenne de plus de ≈ 1 000 px/s (pixels de la vidéo 1920×1080), deux clics à moins de 0,8 s sans
voix pour les décrire, ou un menu ouvert moins de 0,6 s. Chaque passage relevé a été vérifié sur des planches
d'images. 280 gestes ont été mesurés au total.

**Correction : ralenti propre, sans nouvelle prise.** L'outil de la tâche est `audit-a/monter.py` (spec :
`audit-a/specs/NN.json`). Pendant un trajet, la page ne bouge pas. On garde donc l'image *sans curseur* : la zone du
curseur est recopiée depuis une image voisine où il est ailleurs. Cette image avance au ralenti. Le curseur est
redessiné à chaque image de sortie sur son trajet d'origine, interpolé : le mouvement reste fluide, sans saccade ni
double curseur. Seules les images où le curseur est bien détecté servent de fond et de modèle. Un **gel** tient une
image (menu ouvert, valeur choisie). Le son reçoit le même silence, placé dans une **pause de la voix** (jamais au
milieu d'un mot) choisie pour garder chaque mot sur son geste. Je n'ai pas fait de nouvelle prise : ces vidéos portent
déjà les retouches de S8 (coupes, voix « è », accroche). Le ralenti permet de les garder telles quelles et de ne
toucher qu'aux passages trop rapides.

**Logo.** Le faux et le vrai logo ont la même grille ; seules les couleurs plein / pâle changent
(`audit-a/logo_points.py`). Pour chaque point à changer, on ajoute à l'image α × (point du bon type − point actuel).
Les deux points sont pris sur une image de référence où le logo est opaque. α est l'opacité du logo à cet instant,
mesurée sur la vidéo. Le fond, l'ombre, le dégradé, l'anticrénelage et les fondus restent ceux de la vidéo.

Toutes les retouches déjà faites sont gardées : coupes de fin, voix retirée de l'« Expression personnalisée » (05),
répliques « è » (06), accroche et coupe de « Eh oui » (08). Les débuts et les fins ne changent pas.

---

## 05 — Poser une question
Fichier livré : `videos_fr_entreprise/1-debutant/05 - Poser une question dans Metabase avec l'éditeur graphique.mp4` (238,00 → 242,93 s, 1920×1080)
### Passages relevés et décision
| Passage (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 60,5-61,3 | vers « Sample Database » (toute la largeur) | 1 138 px en 0,8 s (1 423 px/s) | ralenti ×1,7 | 1,36 s (837 px/s) |
| 66,6-67,1 | « Sample Database », 0,8 s après « Bases de données » | 339 px en 0,5 s | ralenti ×1,6 | 0,8 s ; clics à 1,1 s d'écart |
| 69,1-69,6 | « Examples », 0,8 s après « Nos analyses » | 344 px en 0,5 s | ralenti ×1,6 | 0,8 s ; clics à 1,1 s |
| 76,6-77,1 | « Sample Database », 0,8 s après « Bases de données » | 339 px en 0,5 s | ralenti ×1,6 | 0,8 s ; clics à 1,1 s |
| 110,35-111,25 | vers la zone « Filtre » | 1 258 px en 0,9 s (1 398 px/s) | ralenti ×1,7 | 1,53 s (822 px/s) |
| 223,3-223,7 | vers le champ de valeur (« 200 ») | 457 px en 0,4 s | ralenti ×2 | 0,8 s (571 px/s) |
| 224,9-225,8 | clic « Ajouter un filtre » **pendant le dézoom**, puis « Aperçu » 0,85 s après | 829 px en 0,6 s (1 382 px/s) | gel 1,7 s après le dézoom (filtre « Somme de Price est supérieur à 200 » visible), ralenti ×1,9, **nouvelle réplique** | 1,14 s (727 px/s) ; 2,9 s entre les deux clics |

Nouvelle réplique (Clémence, `eleven_v4`, 1 génération, 40 caractères), dite pendant le gel, entre « …supérieur à 200. »
et « Résultat… » : **« Ajoutez le filtre, puis ouvrez l'« Aperçu ». »** (`audit-a/clips/05_apercu.mp3`).

Relevés mais laissés tels quels (lisibles) : 139,7 s (486 px en 0,6 s, 810 px/s), 149,3 s (810 px en 0,9 s),
175,8 s (686 px en 0,8 s), 183,8 s « Voir ces enregistrements » (549 px en 0,6 s, 915 px/s), 194,55 s (844 px en 1 s).
Les menus « Fonctions de base » et « Opérateur » restent ouverts plus de 1,4 s.
### Contrôles
- Sortie remesurée (`mesure/remesurer.py`, mouvement réel > 3 px/image) : 975 / 635 / 685 / 624 / 1 020 / 762 / 919 px/s,
  contre 1 484 / 847 / 859 / 782 / 1 451 / 1 248 / 1 553 px/s avant.
- Images à 10 i/s de chaque ralenti, du gel et de l'arrivée sur « Aperçu » (infobulle visible) : un seul curseur, sans trace.
- Whisper `small` sur 58-83 s, 108-118 s et 220-fin : toutes les phrases sont là, dans l'ordre. La nouvelle réplique est
  reconnue : « Ajoutez le filtre, puis ouvrez la perçue » (homophone de « l'Aperçu », que Whisper entendait déjà dans
  l'original). La fin est inchangée : ≈ 1 s après « Merci d'avoir regardé, et à bientôt ! ».
- −16,5 LUFS (identique). Glossaire : `glossaire.py verifier audit-a/glossaire/05_script.json 05_pivot.json` à
  **0 bloquant** (« Ajouter un filtre », « Aperçu » officiels et cités ailleurs dans la vidéo).
- Logo : la carte de titre et la carte de fin portent déjà le vrai motif (vérifié à l'image).
### Écarts connus
- Pendant un ralenti, la page (surbrillance au survol) avance image par image ; seul le curseur est fluide. Rien de
  visible sur ces passages, où la page est fixe.

## 06 — Filtrer des données
Fichier livré : `videos_fr_entreprise/1-debutant/06 - Filtrer des données dans Metabase - texte, nombres, dates, booléens.mp4` (315,90 → 319,43 s, 1920×1080)
### Logo
Le faux motif en damier était à deux endroits : sur la **carte de titre** (0-8,4 s, logo dessiné par `composer.py`,
fondu de sortie 7,0 → 8,4 s) et dans le **logo de fin** (fondu d'entrée 314,7 → 315,5 s, jusqu'à la dernière image).
Il est remplacé par le vrai motif, image par image. Opacité mesurée : linéaire sur les deux fondus. Images contrôlées à
4,0 / 7,6 / 8,2 s et à 6 instants du fondu de fin : vrai motif, sans halo ni décalage.
### Passages relevés et décision
| Passage (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 71,1-72,3 | vers la croix du filtre « Abonnement actif » | 1 320 px en 1,2 s (1 100 px/s) | ralenti ×1,35 | 1,62 s (815 px/s) |
| 181,4-182,0 | vers « E-mail » | 611 px en 0,6 s (1 018 px/s) | ralenti ×1,4 | 0,84 s (727 px/s) |
| 203,6-205,9 | « Plage de dates relative » → champ « Intervalle » → 24 → « Unité » → « mois » : 4 clics et une saisie en 2,3 s ; la liste des unités reste ouverte ≈ 0,5 s | trajet vers « Intervalle » : 380 px en 0,4 s ; clics à 0,8 / 0,9 / 0,45 s d'écart | gels : panneau « Précédent » ouvert (0,5 s), « 24 » tapé (0,4 s), liste ouverte (0,5 s), « 24 mois » choisi (0,3 s) ; les 3 trajets ×2 | 5,1 s pour la suite ; liste ouverte ≈ 1,4 s, le curseur y descend jusqu'à « mois » |

Pour la suite de 203,6 s, tout le silence (2,8 s) est mis dans la pause entre « …plage de dates relative, » et
« les 24 mois précédents. » : « 24 mois » est donc dit au moment du clic sur « mois ».

Relevés mais laissés (lisibles, ou décrits par la voix à mesure) : 20,5 s, 43,6 s, 65,6 s, 129,25 s et 157,4 s
(744-1 158 px en 0,9-1,4 s, 830-940 px/s). Aussi 86,25 → 87,0 s (« Est » → champ) et 89,25 → 90,0 s (« Clay » →
« Ajouter un filtre ») : trajets de moins de 160 px, voix « on garde è, et on tape Clay, puis ajoutez un filtre ».
Puis les cases à cocher de 173,5-175,5 s (voix « on peut cocher autant d'options qu'on veut »), et 220,9 s / 278,4 s
(≈ 500 px en 0,6 s, ≈ 830 px/s).
### Contrôles
- Images à 10 i/s de toute la suite 203-209 s (sortie) et des deux autres ralentis : un seul curseur, mouvement continu.
- Whisper : « D'abord, créez le, puis plage de date relative. » … « Les 24 mois précédents. Ensuite… » ; 68-78 s,
  178-186 s et la fin sont complets. Les répliques « è » de S8 ne sont pas touchées. La fin est inchangée (≈ 1 s après
  « Et bon filtrage ! »).
- −16,5 LUFS (identique).
### Écarts connus
- Pendant la suite ralentie, la voix se tait 3,5 s (de « relative, » à « les 24 mois ») : on voit taper 24 et choisir
  « mois ».

## 07 — Résumer des données
Fichier livré : `videos_fr_entreprise/1-debutant/07 - Résumer des données dans Metabase - nombre, somme, cumul, par date.mp4` (264,00 → 264,80 s, 1920×1080)
### Logo
La carte de titre et la carte de fin reprennent le logo de l'image d'origine : le vrai motif (vérifié à l'image). Rien
n'est changé.
### Passages relevés et décision
| Passage (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 52,3-52,9 | vers « Résumer » (« Cliquez sur Résumer ») | 718 px en 0,6 s (≈ 1 200 px/s) | ralenti ×2,1 de 52,52 à 52,9 s, après le fondu de la carte « Combien de commandes… » | 1,0 s (691 px/s mesurés) |
| 155,05-155,75 | vers « Résumer » (« Cliquez sur Résumer ») | 701 px en 0,7 s (1 001 px/s) | ralenti ×1,5 | 1,05 s (668 px/s) |

Relevés mais laissés : 60,4 s (pastille « Nombre de lignes », le curseur est déjà dessus), 63,0 s et 161,5 s (≈ 230 px
en 0,5 s, dans un menu ouvert, avec la voix « Prenons Nombre de lignes » / « Prenons Année »). Aussi 177,5 → 178,25 s
(retour « ‹ Somme de… », trajet court, voix « choisissez Somme cumulée de, puis Total ») et 250,0 s (957 px en 1 s).
### Contrôles
- Sortie remesurée : 691 et 833 px/s (avant : 1 539 et 1 051 px/s). Images des deux ralentis : un seul curseur.
- Whisper de 47-62 s, 150-165 s et de la fin : complets. −16,4 LUFS (avant : −16,4/−16,5). La fin est inchangée.
### Écarts connus
- Aucun.

## 08 — Choisir le bon graphique
Fichier livré : `videos_fr_entreprise/1-debutant/08 - Choisir le bon graphique dans Metabase - 4 familles de visualisation.mp4` (273,10 → 281,77 s, 1920×1080)
### Logo
Il n'y a ni carte de titre, ni carte de section, ni logo de fin à points. Le pied « Propulsé par Metabase » des
tableaux de bord publics est le vrai logo de Metabase. Rien n'est changé.
### Passages relevés et décision
Cette vidéo est une visite de tableaux de bord : les survols de graphiques traversaient souvent l'écran en 0,5-0,9 s.
| Passage (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 1,7-2,0 | accroche : vers le titre « Quel graphique choisir ? » | 1 397 px en 0,3 s | ralenti ×5 | 1,5 s |
| 11,06-12,0 | survol des barres puis de l'anneau | 369 px en 0,5 s puis 638 px en 0,6 s | ralenti ×1,6 | 1,5 s |
| 17,46-18,16 | vers « Télécharger en PDF » | 1 042 px en 0,7 s | ×1,8 | 1,26 s (827 px/s) |
| 21,76-22,66 | traversée vers les onglets | 1 379 px en 0,9 s | ×1,8 | 1,62 s (851 px/s) |
| 56,66-57,36 | barres horizontales | 831 px en 0,7 s | ×1,5 | 1,05 s (791 px/s) |
| 59,81-60,41 | barres horizontales (R&D → administration) | 861 px en 0,6 s | ×1,8 | 1,08 s (797 px/s) |
| 76,96-77,76 | courbe | 842 px en 0,8 s | ×1,4 | 1,12 s (752 px/s) |
| 98,96-99,66 | barres groupées | 807 px en 0,7 s | ×1,5 | 1,05 s (769 px/s) |
| 124,56-125,06 / 127,11-127,61 | camembert (« rouge ou bleu ») | 387 / 338 px en 0,5 s | ×1,5 | 0,75 s |
| 165,06-165,66 | barres empilées | 668 px en 0,6 s | ×1,5 | 0,9 s (742 px/s) |
| 222,16-222,76 | vers l'onglet « Relation » | 1 063 px en 0,6 s | ×2 | 1,2 s (886 px/s) |
| 262,9-265,4 | conclusion : 4 onglets en 2 s (clics à 0,5 / 0,75 / 0,75 s d'écart), en avance sur la voix | 739 px en 0,5 s, puis ≈ 100 px en 0,35 s | trajets ×1,8 / ×1,6, gel de 0,3 s sur chaque onglet affiché | un onglet par seconde, chacun au mot qui le nomme |
| 269,56-270,36 | vers « Télécharger en PDF » | 1 083 px en 0,8 s | ×1,5 | 1,2 s (902 px/s) |

Pour la conclusion, il n'y a que 0,4 s de silence avant « Comparaison » ; le reste est placé après « relation. ».
Mesuré dans la sortie, chaque onglet s'affiche au mot qui le nomme : « Comparaison » 269,7 s, « composition » 270,8 s,
« analyse » 272,0 s, « relations » 273,4 s. Les gels sont posés juste après l'affichage complet de chaque onglet, pas
sur l'image de squelette gris du chargement (264,00 s). Dans l'accroche, le silence ajouté est partagé entre
« anneaux… » et « …beaucoup. ».

Relevés mais laissés : 62,81 s (794 px en 0,8 s), 153,81 s (553 px en 0,6 s), 210,16 s et 221,56 s (≈ 900 px/s).
Aussi les petits survols de 42,8-47,8 s (≈ 200 px en 0,4 s) et les onglets de 28,3-31,2 s (0,9 s d'écart, chaque
onglet nommé par la voix).
### Contrôles
- Planches à 10 i/s des 18 ralentis et de la conclusion : un seul curseur. L'infobulle et la surbrillance du camembert
  suivent le survol.
- Whisper de 0-26 s et de la fin : accroche « Courbes, cascades, barres, anneaux… Metabase en propose beaucoup. » (pause
  de 1,2 s) ; « Eh oui » reste absent ; fin inchangée (0,7 s après « …et à vos graphiques ! »).
- −16,4 LUFS (avant : −16,4).
### Écarts connus
- Accroche : 1 397 px en 1,5 s (≈ 930 px/s en moyenne). Il s'agit du curseur qui rejoint le titre pendant le montage
  d'ouverture, pas d'un geste de démonstration ; ralentir davantage aurait trop étiré la phrase d'accroche.

---

## Contrôles communs
- ElevenLabs : **1 génération** (40 caractères), aucune relancée. Compteur du compte partagé : 92 304 → 92 373 sur 131 000.
- Les quatre sorties : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono, −16,4 à −16,5 LUFS.
- `outils/` n'est pas modifié. Les outils de la tâche sont dans `audit-a/` : `monter.py`, `logo_points.py`, `mesure/`,
  `gabarits/`.

## Écarts connus (communs)
- Les durées changent (+4,9 / +3,5 / +0,8 / +8,7 s) : à reporter dans `PLAYLISTS.md` / `playlists.json` à l'intégration.
- Aucune nouvelle prise : les passages trop rapides sont ralentis sur la vidéo rendue. `scenes.js` des projets n'est
  pas modifié ; une future prise de ces vidéos devra reprendre les mêmes ralentis (durées des trajets dans `specs/NN.json`).
- 05 : la mesure automatique n'a pas trouvé le curseur sur le trajet vers la roue dentée (169,1 s). Relevé à
  l'image (15 i/s) : ≈ 640 px en 0,63 s (168,2 → 168,83 s), soit ≈ 1 000 px/s, au seuil. Le geste est décrit au même
  moment par « Réglez le graphique avec la roue dentée » : laissé tel quel.

## Pour RETEX
- Sur une vidéo rendue, un trajet trop rapide se ralentit **proprement**. On repasse l'image sans curseur au ralenti et
  on redessine le curseur sur son trajet interpolé (`audit-a/monter.py`). Le silence ajouté va dans une pause de la voix.
- Pour mesurer les gestes, il faut les lister **depuis `scenes.js`** (faux moteur, `mesure/gestes.js`) avant de les
  mesurer dans la vidéo. Le seul suivi du curseur image par image confond icônes, zooms et blocs animés avec le curseur.
- Faux logo → vrai : on ajoute α × (point de référence du bon type − point actuel). α est mesuré sur les points qui ne
  changent pas, ou suit le fondu, linéaire. Le résultat est exact pendant les fondus ; une copie simple du point
  emportait la page.
- Un gel se pose après l'affichage **complet** de l'écran visé, à repérer image par image (différence d'images). Sinon
  on fige un squelette de chargement.
