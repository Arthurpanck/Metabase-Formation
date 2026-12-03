# QA globale — playlist Avancé (17 vidéos), refonte de décembre 2026

Branche : `claude/qa-globale-avance` (depuis `claude/clever-brahmagupta-epk2hx`, commit 8c687b5 « QA globales lancées »).
Objet : les 17 vidéos de `videos_fr_entreprise/3-avance/`, regardées dans l'ordre comme un utilisateur avancé qui enchaîne
la playlist, après les audits A5 (01-08), A6 (09-16), A4 (17, ancienne Intermédiaire 01) et l'intégration. Priorité de la
consigne : les retouches A5 / A6 (ralentis, trajets recomposés, logos, fins), dont la QA indépendante avait été coupée.
Méthode reprise de [`maj_debutant/qa-globale.md`](../maj_debutant/qa-globale.md) ; scripts et transcriptions dans
[`avance/`](avance/), transcriptions Whisper dans [`avance/transcriptions/`](avance/transcriptions/).

Gravité : **bloquant** (gênant pour un spectateur, à corriger avant publication), **moyen**, **mineur**.

## Récapitulatif

| N° | Vidéo | Verdict | Corrigé ici | Reste à faire |
|---|---|---|---|---|
| 01 | Comment Metabase interroge votre base | **corrigé** | 8 trajets recomposés refaits (bouts de liste / d'en-tête emportés par le curseur) ; fondu vers la carte 0,08 s après « À bientôt ! » → 0,58 s | mineur : 7,1 s sans voix à 3:53 sous le schéma qui se dessine (déjà noté par A5) |
| 02 | Éditeur SQL : première requête | **corrigé** | 3 trajets refaits, dont l'étiquette « Visualisation » emportée 0,8 s jusqu'au type Barres (0:40) | mineur : « voyez notre vidéo « Paramètres et filtres SQL » » (titre réel : « Paramètres SQL dans Metabase… », la suivante) |
| 03 | Paramètres SQL | **corrigé** | 17 trajets refaits (bouts de « Basic », du bouton ▶, de texte de formulaire emportés, 0,8-1,3 s chacun) | — |
| 04 | Variable SQL à plusieurs valeurs | **corrigé** | 2 trajets refaits | mineur : « Ça va, Matthew ? » (nom du compte de la prise, noté par A5) |
| 05 | Filtres de champ | **corrigé** | 15 trajets refaits (cases Gizmo / Gadget, bouton Ajouter, bouts de SQL emportés) | — |
| 06 | Regroupement temporel en SQL | **corrigé** | 1 trajet refait (bouton « relancer » emporté) | — |
| 07 | Relier un filtre de tableau de bord au SQL | **corrigé** | **« À bientôt ! » dit sur la carte « Merci d'avoir regardé ! »** (carte pleine 3,0 s, voix 1,6 s après le fondu) : récapitulatif tenu, fondu 0,53 s après la voix ; 33 trajets refaits | mineur : infobulle « Metabot (Ctrl+K) » emportée par le curseur 1,4 s à 2:17 (trajet non refaisable, voir détails) ; blancs de 5-6,4 s sur des gestes ralentis (A5) |
| 08 | Extraits SQL avec paramètres | **corrigé** | 4 trajets refaits | — |
| 09 | Metabot | **corrigé** | **« À bientôt ! » dit sur la carte de fin**, et coupe sèche de la carte « À vous d'essayer Metabot ! » vers un fond vide 0,4 s : carte « À vous d'essayer » tenue jusqu'à la voix + 0,6 s, puis fondu ; 2 trajets refaits | — |
| 10 | Générer du SQL avec l'IA | **corrigé** | **« …et jetez un œil à la documentation » dit pendant le fondu et sur la carte** : fin refaite ; 1 trajet refait | mineur : écarts Whisper « CloudIQ 5.5 » / « Anglais IA » (A6, non vérifiés à l'oreille) |
| 11 | Connecter une base | **corrigé** | fondu 0,30 → 0,54 s après « À bientôt ! » ; 5 trajets refaits | — |
| 12 | Groupes et autorisations | **corrigé** | 6 trajets refaits (bouts de menu violet « Personnes / Autorisations », bouton « Oui ») | — |
| 13 | Studio de données | **corrigé** | 6 trajets refaits (dont « …dances » de « Graphe de dépendances » emporté à 4:10) | mineur : image ≈ 2 niveaux plus sombre que la carte (passes `remplacer_logo` d'A6), invisible |
| 14 | Transformations : pipeline | **corrigé** | 11 trajets refaits ; fondu 0,21 → 0,57 s | — |
| 15 | Transformations : index, réexécution | **corrigé** | carte de titre **« Améliorations des transformations »** (titre de nouveautés de version) → **« Réglages des transformations »** ; 5 trajets refaits ; fondu 0,10 → 0,55 s | mineur : « lookback » prononcé « look back » (A6) |
| 16 | Bibliothèque | **corrigé** | 3 trajets refaits ; fondu 0,01 → 0,56 s | — |
| 17 | De Power BI à Metabase (bonus) | **corrigé** | **« Et voilà, vous savez refaire dans Metabase ce que vous faisiez dans Power BI. » dit entièrement sur la carte de fin** (carte pleine 6,6 s, voix 5 s après le fondu) : écran « Voir les enregistrements » tenu jusqu'à la voix + 0,6 s ; deux blancs de 7,4 et 8,5 s sur des cartes de section fixes ramenés à 4,4 et 6,1 s ; 17 trajets refaits | moyen : 0:03-0:33, carte de titre fixe pendant 30 s d'introduction parlée (« Bienvenue ! … Greg … C'est parti ! ») ; mineur : « autom… » (bouton « Connexion automatique ») emporté par le curseur 0,8 s à 6:24 |

Gravité des défauts corrigés : **bloquant** pour les voix dites sur la carte « Merci d'avoir regardé ! » (07, 09, 10, 17 :
la même erreur que les « Merci » dits de la playlist Débutant) ; **moyen** pour les fragments d'écran emportés par le
curseur des trajets recomposés (139 trajets sur 143, 16 vidéos, chaque fois 0,8-1,5 s : un morceau de bouton, de texte ou
d'infobulle qui glisse avec la main, très visible en plein écran) et pour la carte de titre de la 15 ; **mineur** pour les
fondus trop proches de la dernière parole (01, 11, 14, 15, 16) et les blancs de la 17.

Aucune génération ElevenLabs (0 caractère) : aucune voix n'a été déplacée ni ajoutée. Durées à reporter par le chef
d'orchestre : **17 : 433,90 → 428,60 s (7:14 → 7:09)** ; les autres changent de −0,01 à +0,11 s (fins refaites) ; playlist
**3 668,47 → 3 663,60 s (61:08 → 61:04)**. Aucun titre YouTube ni nom de fichier changé (seule la carte de titre affichée
dans la 15).


## Méthode

- **Planches** de toute la vidéo à 1 image / 3 s (`planches_tout.sh`, 36 planches), bornes de chaque vidéo (miniature →
  1ʳᵉ image, 4 dernières secondes) à l'image près (`planche.py`), bandes serrées (`bande.py`, 10-15 i/s, pleine
  résolution) sur chaque passage suspect.
- **Trajets recomposés** (le point demandé en priorité) : les specs A5 / A6 / A4 (`audits/3-avance/specs/`,
  `audits/A6/specs/`, `audits/2-intermediaire/01/lisibilite.json`) sont ramenées à l'horloge de la vidéo finale par la
  classe `Carte` de `figer_ralentir.py`, passes enchaînées composées (`passages.py` → `passages.json` : 143 trajets,
  ralentis, gels et voix déplacées). Pour chaque trajet, une ligne de vignettes de 120 px pleine résolution : zone de
  départ pendant le trajet, 6 vignettes centrées sur ce qui bouge, zone d'arrivée (`vignettes_trajets.py`).
- **Whisper `small` (fr)** complet des 17 vidéos, mots horodatés (`transcrire_tout.sh`) ; recherche des mentions
  interdites, des renvois, du vocabulaire.
- **Son** : sonie intégrée (ebur128), silences > 3,5 s (`fins.py`), tics isolés (`clics.py`), et pour chaque vidéo
  corrigée, différence échantillon par échantillon avec la version livrée (`controle_final.py`).
- **Fins** : début du fondu, carte pleine, dernière parole à l'enveloppe (`carte_debut.py`, même seuil que
  `integration/controles.py`) ; écart à `carte_fin.png` image par image.
- **Logo** : détecteur `logos.py` à 2 i/s sur les 17 vidéos, chaque grille relevée regardée à l'image.
- **Règle 7** : `vitesse_curseur.py` non relancé sur les vidéos finales : aucune correction de cette QA ne change un instant
  ni une vitesse (trajets refaits sur les mêmes images, même mouvement accéléré-freiné), les mesures après correction d'A5,
  A6 et A4 restent donc valables ; les planches et les 143 lignes de vignettes ne montrent aucun geste nouvellement trop
  rapide. (Un passage à 10 i/s des 17 vidéos a été lancé puis arrêté : ≈ 15 min par vidéo, sans objet ici.)
- **Docs** : prérequis et « Vidéo suivante » de `playlists.json` relus dans l'ordre final (non modifiés : hors périmètre).

## Contrôles transverses

### 1. Fins et carte « Merci d'avoir regardé ! »
Mesure (`carte_debut.py`) : dernière parole, début du fondu, carte pleine. Réglage commun de `habiller.py` : fondu
0,5-0,6 s après la parole, carte pleine ≈ 0,9 s, fin 1,7-1,9 s après la parole.

| Vidéo | Avant | Après |
|---|---|---|
| 07 | fondu 1,57 s **avant** la fin de « À bientôt ! » (carte pleine 3,0 s, voix dessus) | fondu +0,53 s, carte 0,93 s |
| 09 | fondu 1,60 s avant la fin de « À bientôt ! » ; la carte « À vous d'essayer Metabot ! » coupait sec (195,40) vers un fond vide 0,4 s | carte « À vous d'essayer » tenue, fondu +0,59 s |
| 10 | fondu 0,55 s avant la fin de « …la documentation » | fondu +0,56 s |
| 17 | fondu 5,12 s avant la fin de « Et voilà, vous savez refaire dans Metabase ce que vous faisiez dans Power BI. » (carte pleine 6,6 s) | écran « enregistrements » tenu, fondu +0,58 s |
| 01, 11, 14, 15, 16 | fondu +0,01 à +0,30 s (la carte arrive sur le dernier mot) | +0,54 à +0,58 s |
| 02-06, 08, 12, 13 | +0,42 à +0,63 s | inchangées |

Cause : pour 07, 09 (A5 / A6) et 17 (A4), les corrections faites après l'habillage ont gardé la carte à sa place dans
l'image pendant que la voix, décalée dans les blancs ou coupée sur la carte (« Merci… » retirés), finissait plus tard ;
`integration/controles.py` vérifie « fin ≤ 2 s après la parole » et « carte pleine ≥ 0,8 s », pas que la parole finit
**avant** le fondu (les durées de carte pleine de 3,1 / 3,1 / 3,9 s de `controles.md` le trahissaient). Correction
(`refaire_fin.py`, `fins_refaire.sh`) : dernière image de contenu tenue jusqu'à parole + 0,55 s, fondu 0,3 s vers
`carte_fin.png`, fin à parole + 1,75 s, son d'origine jusqu'à parole + 0,3 s (fondu de sortie 40 ms). Whisper sur les 10-14
dernières secondes : texte complet, rien de dit après « À bientôt ! » / « …dans Power BI. ». Aucun « Merci d'avoir regardé »
dit dans les 17 vidéos ; « Merci à lui pour son aide » (17, l'invité Power BI) n'est pas un remerciement de fin.

### 2. Trajets recomposés (A5, A6, A4) : fragments emportés par le curseur
Les 143 trajets recomposés des specs ont été regardés un par un (une ligne de vignettes pleine résolution par trajet,
`vignettes_trajets.py`). Dans la plupart, **le découpage du curseur a emporté ce qui changeait autour de lui** entre l'image de départ et l'image d'arrivée : étiquette de bouton (« Visualisation », 02,
0:40), morceau de case « Gizmo / Gadget » ou du bouton « Ajouter » (05), coin du bouton ▶ (03, 05, 07, 08), mot de SQL, de
menu ou de formulaire (« Basic », « …dances », « Personnes / Autorisations », « Oui »), infobulle. Le morceau traverse
l'écran avec la main pendant 0,8-1,5 s : en plein écran, c'est un « fantôme » visible à chaque trajet. Cause : les specs
n'utilisaient pas l'option `"sprite": "curseur"` de `figer_ralentir.py` (ajoutée après coup pour ce défaut), le masque
du sprite étant « ce qui diffère entre t0 et t1 près du curseur ».

Correction (`trajets_refaire.py`, `trajets_tout.sh`, `trajets_passe2.sh`) : chaque trajet est **refait sur la vidéo
finale, sur exactement les mêmes images** (première image du trajet = nouvelle image de départ, première image après =
nouvelle image d'arrivée, durée identique, même `"fond"`), avec `"sprite": "curseur"` (gabarit flèche / main de
`vitesse_curseur.py`, curseur de départ gommé). Garde-fou : le curseur doit être retrouvé par le gabarit en a sur l'image
de départ et près de b sur l'image d'arrivée, sinon le trajet est laissé ; 2ᵉ passe pour 11 trajets laissés (a relevé à
10-40 px du vrai curseur dans la spec : a recalé ; arrivée dans un zoom : arrivée non contrôlée). Le son de la vidéo
livrée est recopié tel quel (aucune voix ne bouge). Résultat : **139 trajets refaits**, contrôlés à nouveau ligne par
ligne : une flèche ou une main nette seule.

Laissés : 13 n° 2 et 3 (déjà propres : petite flèche seule), 07 n° 15 (2:17, l'infobulle « Metabot (Ctrl+K) » suit la
main 1,4 s) et 17 n° 16 (6:24, « autom… » du bouton « Connexion automatique » suit la main 0,8 s) : sur ces deux, le
gabarit ne retrouve pas le curseur au départ (main survolant un élément, corrélation 0,65-0,70) et l'essai sortait un
trajet **sans** curseur ; rejeté. À refaire à la main (mineur).

Contrôle (`controle_final.py`, `decalage_son.py`, sortie [`avance/controles_apres_qa.md`](avance/controles_apres_qa.md)) :
hors trajets, image identique à la version livrée (écart moyen ≤ 0,13 niveau) ; son : 0 fenêtre différente pour les
vidéos sans fin refaite, décalage 0 échantillon et résidu de réencodage AAC (−35 à −45 dB) pour les autres ; sonie
inchangée à 0,1 LU près (−16,1 à −16,7 LUFS).

### 3. Logo
Détecteur `logos.py` à 2 i/s sur les 17 vidéos, chaque grille regardée à l'image : vrai motif partout (miniatures, cartes
de titre et de section corrigées par A5 / A6, en-tête de Metabase pendant les zooms, carte « Pour aller plus loin » de la
12). Seule grille différente : 15 à 0:22, en haut à gauche de la barre latérale sombre du Studio de données — c'est
l'icône réelle de l'application filmée (écran rejoué), pas une carte : laissée. Fin de vidéo : la carte refaite est
`carte_fin.png` (écart 0,58-0,59 niveau ; 12 et 13 gardent leur carte d'origine, 1,4 et 3,1 niveaux plus sombre, voir 6).

### 4. Mentions interdites, glossaire, vocabulaire
- Transcriptions complètes (Whisper `small`, [`avance/transcriptions/`](avance/transcriptions/)) : aucune version, aucun
  « depuis Metabase 5x », aucun YouTube, aucune URL, aucune offre Cloud, aucun « Merci d'avoir regardé » dit. Les
  « nouveau / nouvelle » sont le bouton « + Nouveau » ou « une nouvelle table / transformation / question ». Pro /
  Enterprise cités comme tels (12, 13, 14, 16), autorisé. « Voici l'édition Open Source de Metabase » / « auto-hébergé »
  (10) : sans offre. « Claude Haiku 5.5 » (10) est le modèle choisi dans l'écran, pas une version de Metabase.
- **Seule mention de version restante : la carte de titre de la 15**, « Améliorations des transformations » (reprise de
  « New in Metabase 64 », même cas que « Améliorations des visualisations » corrigée par A4 en Intermédiaire) :
  remplacée par **« Réglages des transformations »**, ce que dit la voix (« Voici trois réglages utiles… »).
- Glossaire : aucune nouvelle réplique, donc rien à passer à `glossaire.py`. Vocabulaire cohérent d'une vidéo à l'autre :
  « filtre de champ », « paramètre SQL », « extrait » (snippet), « Studio de données », « transformation », « Bibliothèque »,
  « éditeur graphique » / « constructeur de requêtes » (les deux sont dits, comme dans l'interface). Whisper écrit
  parfois « Métabase » (11, 12, 13, 17) : prononciation de la voix d'origine, non régénérée.

### 5. Ordre, prérequis, renvois
- Ordre logique pour un utilisateur avancé : fonctionnement (01) → SQL (02-08) → IA (09-10) → administration : connexion
  d'une base, groupes et autorisations (11-12, légitimes en Avancé) → Studio de données, transformations, Bibliothèque
  (13-16) → bonus Power BI (17).
- `playlists.json` (non modifié) : « À voir avant » de chaque vidéo = vidéo antérieure (Avancé, ou Débutant 15 / 23,
  Intermédiaire 07) ; « Vidéo suivante » = n+1, la 17 dit « Dernière vidéo du parcours ».
- Renvois dits : 02 → « Paramètres et filtres SQL » = la 03 (titre réel « Paramètres SQL dans Metabase… », sens clair,
  mineur) ; aucun autre renvoi chiffré ou titré. « La documentation de Metabase détaille… » (01, 05, 10) : sans URL.
- **17 en bonus** : arrive en dernier, après les transformations ; aucune administration (retirée par A4 : métadonnées des
  tables, imports CSV) ; ouverture « Vous connaissez Power BI et voulez apprendre Metabase ? Bienvenue ! », fin « Et voilà,
  vous savez refaire dans Metabase ce que vous faisiez dans Power BI. », sans « Merci d'avoir regardé » ni « À bientôt »
  (la carte s'en charge) : conforme au rôle de bonus.

### 6. Son, silences, raccords, image
- Sonie −16,1 à −16,7 LUFS ; 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo ; aucun tic isolé (`clics.py`, 0 sur 17).
- Silences > 4,5 s : 01 (7,1 s, schéma qui se dessine), 05 (6,6 s, dialogue d'enregistrement), 07 (cinq de 5-6,4 s,
  gestes ralentis par A5, voix déjà sur les gestes), 09 (4,5-4,6 s), 17 (6,0 et 5,5 s, tableau de bord Power BI montré par
  l'invité) : regardés, l'écran bouge, gardés. **17 : deux cartes de section fixes muettes de 7,4 s (« De Power BI à
  Metabase » → « Connecter et parcourir les données », 0:31) et 8,5 s (graphique → « Tableau de bord », 5:27)** : 1,1 + 1,6 s
  et 1,2 + 1,4 s retirés sur image fixe et silence numérique (`couper_blancs.py`, coupes à l'échantillon près, son recalé
  vérifié : décalage 0), restent 4,4 et 6,1 s avec les animations des cartes.
- Assombrissement : 10, 12, 14, 15, 16 sont ≈ 1 niveau, 13 ≈ 2 niveaux plus sombres que la carte officielle (passes
  `remplacer_logo.py` d'A6 avant le correctif `accurate_rnd`, signalé par A5). Invisible (≤ 2/255) ; les cartes de fin
  refaites ici sont exactes (0,58). Non corrigé (il faudrait relever toute l'image, risque de crénelage). Mineur.
- Ouverture : miniature 2,5 s puis fondu vers la 1ʳᵉ image sur les 17 (planche des bornes) ; miniatures PNG
  `miniatures/3-avance/NN.png` (1280×720) lisibles, titres sur une ou deux lignes, pastille « Avancé ».

---

# Détails par vidéo

## 01, 11, 14, 15, 16 — fins
Fondu vers la carte ramené à parole + 0,55 s : 01 « À bientôt ! » (441,19 s), 11 (163,73), 14 (152,79), 15 (149,00),
16 (102,13). Dernière image tenue : 441,23 / 164,00 / 152,97 / 149,07 / 102,13. Durées +0,10 / +0,05 / +0,11 / +0,05 /
−0,01 s.

## 07 — Relier un filtre de tableau de bord au SQL (396,84 → 396,90 s)
Fin : le récapitulatif « Relier des variables SQL aux filtres du tableau de bord » (393,53) est tenu jusqu'à 395,69 ;
« À bientôt ! » (394,14-395,14) finit avant le fondu. 33 trajets refaits sur 34.

## 09 — Metabot (199,12 → 199,18 s)
Fin : la carte « À vous d'essayer Metabot ! » coupait à 195,40 sur un fond bleu clair vide (0,4 s) puis la carte de fin
arrivait sous « À bientôt ! » (195,75-197,43). Carte « À vous d'essayer » (195,37) tenue jusqu'à 197,98, fondu, fin 199,18.

## 10 — Générer du SQL avec l'IA (93,63 → 93,67 s)
Fin : « À vous d'essayer et jetez un œil à la documentation. » finissait à 91,91, fondu à 91,37 : éditeur SQL tenu.
Trajet unique (0:44, retour de la barre latérale) refait en 2ᵉ passe (a recalé de 15 px).

## 15 — Transformations : index, réexécution (150,70 → 150,75 s)
Carte de titre (2,80-14,52 s, fondu d'entrée du texte compris) : calque « Améliorations des transformations » remplacé
par « Réglages des transformations » (Lato Black 66, blanc, même place que `cartes.py`), avec
`audits/2-intermediaire/outils/remplacer_calque.py` (opacité suivie image par image : k 0,03 → 1,00 de 2,87 à 3,27 s).
Cet outil passe par rgb24 sans `accurate_rnd` et assombrit toute la vidéo d'un niveau : seule la carte (images 84-435)
est reprise de sa sortie, le reste vient de l'entrée intacte (`titre_15.py`). Le fondu carte → Studio de données
(14,53-15,23) contenait un reflet de l'ancien titre : refait en fondu enchaîné de 0,7 s. Contrôle : images avant 2,8 s et
après 15,3 s identiques à l'entrée (≤ 0,18 niveau, réencodage), durée et son inchangés. `projets/new-in-…-64-…/cartes_fr.json`
garde l'ancien titre (projet non modifié : à changer avant un nouveau rendu).

## 17 — De Power BI à Metabase (433,90 → 428,60 s)
- Fin : « Et voilà, vous savez refaire dans Metabase ce que vous faisiez dans Power BI. » (427,38-432,12) était dite sur la
  carte « Merci d'avoir regardé ! » (fondu à 427,00) : l'écran des enregistrements (426,97) est tenu jusqu'à 432,67.
- Blancs : coupes 31,40-32,50 et 36,30-37,90 (cartes « De Power BI à Metabase » puis « Connecter et parcourir les
  données »), 331,10-332,30 et 334,30-335,70 (carte « Tableau de bord ») : −5,3 s.
- 17 trajets refaits sur 18 (A4 : `"masque": "curseur"` gardait encore des bouts de bouton et d'infobulle).
- **Reste (moyen)** : 0:03-0:33, la carte de titre « De Power BI à Metabase » reste fixe pendant toute l'introduction
  parlée (30 s : « Bienvenue ! », présentation de l'invité Greg, « C'est parti ! ») ; il faudrait une image (l'invité,
  un aperçu des deux outils) : hors de portée sans nouveau montage.

## Ce qui a été vérifié sans changement de fond
- 02-06, 08, 12, 13 : fins conformes ; seuls les trajets ont été refaits.
- Voix : aucune voix déplacée, coupée ou ajoutée ailleurs qu'aux coupes de la 17 (contrôle échantillon par échantillon).

## Contrôles d'intégration
`python3 videos_fr_entreprise/integration/controles.py` relancé après les corrections : **0 écart** sur les 62 vidéos
(Avancé : 17/17/17 fichiers, entrées, miniatures ; fin 1,68-1,86 s après la parole ; carte de fin 0,9-1,0 s ;
−16,1 à −16,7 LUFS). Mesures Avancé : [`avance/controles_apres_qa.md`](avance/controles_apres_qa.md). Les fichiers
`integration/controles.md` / `.json` n'ont pas été committés (hors périmètre) : le chef d'orchestre les régénérera.

## À reporter par le chef d'orchestre (fichiers non modifiés ici)
- `playlists.json` / `PLAYLISTS.md` / `README.md` : durée de la 17 (428,60 s, 7:09) et total Avancé (3 663,60 s, 61:04) ;
  les autres vidéos changent de moins de 0,12 s (01 442,97 ; 07 396,90 ; 09 199,18 ; 10 93,67 ; 11 165,48 ; 12 85,59 ;
  14 154,54 ; 15 150,75 ; 16 103,90).
- `projets/new-in-metabase-64-…/cartes_fr.json` : titre « Réglages des transformations » à reporter au prochain rendu.
- `integration/controles.py` : ajouter le contrôle « parole finie avant le fondu vers la carte » (ou carte pleine ≤ 1,5 s).

## Pour RETEX
1. Après toute retouche d'une vidéo habillée, mesurer **parole → fondu** (pas seulement fin ≤ 2 s) : quatre vidéos
   avaient la dernière phrase sur la carte de fin, que `controles.py` ne voyait pas.
2. Un trajet recomposé sans `"sprite": "curseur"` emporte tout ce qui change près du curseur entre t0 et t1 : le refaire
   sur la vidéo finale, mêmes images, avec le sprite ; vérifier chaque trajet sur une ligne de vignettes pleine
   résolution (une planche à 1 image / 3 s ne le montre pas).
3. Les cartes de titre reprises de « New in Metabase NN » peuvent dire « Améliorations des … » : à lire comme une mention
   de nouveauté.
4. `remplacer_calque.py` (comme `remplacer_logo.py` avant correctif) assombrit d'un niveau : n'en garder que les images
   de la carte. `aselect` coupe le son par trames AAC (±9 ms de décalage) : couper avec des entrées `-ss/-to` et `concat`.

Scripts : [`avance/`](avance/) — `transcrire_tout.sh`, `planches_tout.sh`, `planche.py`, `bande.py`, `fins.py`,
`carte_debut.py`, `logos.py`, `clics.py`, `env.py`, `passages.py`, `vignettes_trajets.py`, `fantomes.py`, `sprites.py`
(détecteurs d'essai, non concluants : remplacés par les vignettes), `refaire_fin.py`, `fins_refaire.sh`,
`trajets_refaire.py`, `trajets_tout.sh`, `trajets_passe2.sh`, `titre_15.py`, `couper_blancs.py`, `remettre_son.py`,
`assembler.sh`, `controle_final.py`, `controles_tout.sh`, `decalage_son.py`, `mesures_tout.sh`.

