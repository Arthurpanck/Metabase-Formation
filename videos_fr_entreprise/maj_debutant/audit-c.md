# audit-c — logo Metabase et audit de lisibilité des vidéos 17, 20, 23, 24, 25

Branche : `claude/debutant-audit-c`. Sans nouvelle prise Metabase : toutes les corrections sont faites sur les vidéos déjà
rendues (version actuelle, coupes S8 comprises), avec trois outils génériques ajoutés (voir « Pour RETEX »). Specs :
[`audit-c/specs/`](audit-c/specs/), nouvelles répliques : [`audit-c/clips/`](audit-c/clips/) (les specs lisent les entrées
dans `travail/audit-c/src/`, copies des vidéos avant cette session, non committées).
Format de sortie : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono.
Voix : Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST, une génération par réplique, aucune relancée.


Récapitulatif (durées en s) :

| N° | Fichier | Avant → après | Logo | Gestes retouchés | Nouvelles répliques |
|---|---|---|---|---|---|
| 17 | `17 - Filtres de tableau de bord Metabase - créer, relier et configurer.mp4` | 299,30 → 342,22 | fin (fondu) corrigé | 44 gels, 44 ralentis, 21 trajets recomposés | 0 |
| 20 | `20 - Filtres sur les cartes et les titres d'un tableau de bord Metabase.mp4` | 55,60 → 61,41 | carte de titre corrigée | 5 gels, 8 ralentis, 1 trajet | 2 |
| 23 | `23 - Abonnement à un tableau de bord Metabase - recevoir un PDF par e-mail.mp4` | 49,50 → 54,57 | aucun faux logo | 6 gels, 6 ralentis, 2 trajets | 0 |
| 24 | `24 - Alerte Metabase - être prévenu par e-mail quand l'objectif est atteint.mp4` | 68,40 → 75,27 | titre et carte récapitulative corrigés | 7 gels, 6 ralentis, 3 trajets | 0 |
| 25 | `25 - Raccourcis clavier Metabase - aller plus vite partout.mp4` | 34,90 → 38,13 | aucun faux logo | 3 gels, 6 ralentis | 0 |

## Méthode de l'audit (commune aux cinq vidéos)

1. **Mesure** : `outils/analyse/vitesse_curseur.py` suit le faux curseur (flèche ou main de `cursor.js`) image par image
   à **10 i/s** (30 i/s sur les passages douteux) : gabarits à plusieurs échelles, recherche guidée par la différence
   d'images. Il découpe les trajets (durée, distance, vitesse moyenne et de pointe).
2. **Clics** : instants de `scenes.js` (instants de la vidéo rendue, sauf la 20 : −1,4 s après l'intro, coupe d'une
   retouche antérieure), arrivée réelle du curseur relevée sur la vidéo.
3. **Règles appliquées** (règle 7 de la consigne) : trajet de ≥ 200 px en moins de max(0,6 s ; distance / 900 px/s),
   ou vitesse de pointe > 1 600 px/s → **ralenti** ; arrêt < 0,4 s avant un clic, ou deux clics à moins de 0,8 s →
   **image figée** juste avant le clic (sauf après un trajet calme et isolé). Un trajet fait en une seule image (le
   curseur **saute**) ou par bonds de plus de 2 500 px/s (un ralenti y resterait saccadé) → **trajet recomposé** (le
   vrai curseur, découpé sur l'image, glisse sur l'image nettoyée, avec accélération et freinage). Les
   transitions de zoom sont exclues (le curseur s'y déplace avec l'image, pas de lui-même).
   Propositions automatiques (`outils/analyse/proposer_ralentis.py`), puis vérifiées une à une sur des planches à 5-10 i/s.
4. **Voix** : jamais ralentie ni coupée. `outils/montage/figer_ralentir.py` la découpe aux silences ; chaque morceau
   commence au nouvel instant de son premier mot (le temps ajouté devient un court silence ou est couvert par la phrase).
5. **Logo** : le faux logo en damier (`ooxoo / oxooo…`) est remplacé par le vrai motif
   (`..o.. / xooox / xxoxx / xoxox / xooox / ..o..`) avec `outils/montage/remplacer_logo.py` : mêmes points, même
   taille, même place, couleurs relevées sur l'image ; l'opacité du logo est mesurée à chaque image, donc les fondus
   (entrée, sortie, enchaîné) sont suivis exactement.

---

# 20 — Filtres sur les cartes et les titres
Fichier livré : `videos_fr_entreprise/1-debutant/20 - Filtres sur les cartes et les titres d'un tableau de bord Metabase.mp4`
(55,60 → **61,41 s**, 1920×1080)

## Passages relevés (instants de la vidéo d'avant → après)
| Passage | Mesure avant | Décision | Après |
|---|---|---|---|
| 11,8-13,4 « Catégorie » : Doohickey, Gadget, « Ajouter un filtre » | 3 clics en 1,1 s (écarts 0,5 et 0,6 s), arrêt 0,1 s ; trajet 485 px en 0,4 s (pointe 2 730 px/s) ; Gadget → bouton 330 px en 0,13 s | ralentis ×1,7 et ×3, image figée 0,3 s avant Gadget | écarts 0,8 et 1,1 s ; pointes ≤ 1 400 px/s |
| 26,9-28,0 vers l'en-tête « Aperçu des ventes pour… » | 429 px en 0,4 s puis 603 px en 0,5 s (pointe 2 135 px/s) | ralentis ×1,8 | ≥ 0,7 s par trajet |
| 29,9-35,3 filtre de titre : « Date », colonne de chaque carte, « Terminé », « Sauvegarder » | 7 clics en 4,9 s (écarts 0,45 à 1,1 s), traversées 547 px / 0,3 s, 1 018 px / 0,3 s (pointe 4 510 px/s), 739 px / 0,5 s ; le trajet vers « Sauvegarder » saute (213 px en une image) ; **4,3 s sans voix** : la liaison des cartes n'est pas dite | images figées (0,25-0,75 s) avant les clics, ralentis ×2 à ×3, trajet recomposé de 0,8 s vers « Sauvegarder », **deux répliques** | écarts 0,83 à 1,95 s ; « Terminé » : 919 px en 0,8 s ; « Sauvegarder » : 614 px en 0,8 s, sans saut |
| Laissés tels quels | 7,7 s et 9,0-9,9 s : déplacements dus au zoom (l'image entière glisse) ; « Trimestres », mode édition, entonnoirs : trajets de 0,6 à 1 s | — | — |

Nouvelles répliques (posées sur le temps ajouté, sans chevaucher la voix d'origine) :
- « Je connecte les deux cartes du haut, sur « Created At ». » (0:34.2)
- « Puis « Terminé », et « Sauvegarder ». » (0:37.6)

Logo : carte de titre (0-6,9 s, fondu de sortie 6,3-6,9 s) : faux motif dessiné en bleu sur fond bleu (seuls les points
pâles se voyaient) → vrai motif, points pleins **blancs** sur le fond bleu, points pâles inchangés.

## Contrôles
- Planches à 5-10 i/s des passages refaits, planche de toute la vidéo à 1 i/s ; logo vérifié à 0,2 s, 4 s et pendant le
  fondu (opacité mesurée 1 → 0 entre 6,3 et 6,9 s).
- Transcription Whisper de toute la sortie : toutes les phrases d'origine présentes et entières ; les deux nouvelles
  répliques reconnues (« Je connecte les deux cartes du haut sur Created at, puis Terminé et Sauvegarder. »).
- Volume : −16,7 LUFS (−16,4 avant). Fin : 0,9 s après le dernier mot, comme avant.
- Glossaire : `glossaire.py verifier` 0 bloquant, avec `--ecran` sur les libellés **lus sur l'image rendue** (« Colonne à
  filtrer », « Created At », « Orders.Created At », « Terminé », « Sauvegarder ») : pas de captures `--debug --explore`
  (aucune prise dans cette session). « Created At » est le nom de colonne affiché (le glossaire propose « Créé le »,
  l'écran fait foi).

## Écarts connus
- Pendant les images figées, l'image s'arrête ≈ 0,3 s (curseur posé sur sa cible) : voulu, c'est le temps d'arrêt
  avant le clic.
- Les ralentis répètent des images (pas d'interpolation, qui déformerait le texte de l'interface) : mouvement à 10-15
  images par seconde sur ces trajets, sans saccade visible sur les planches.

---

# 24 — Alerte
Fichier livré : `videos_fr_entreprise/1-debutant/24 - Alerte Metabase - être prévenu par e-mail quand l'objectif est atteint.mp4`
(68,40 → **75,27 s**, 1920×1080)

## Passages relevés (instants de la vidéo d'avant → après)
| Passage | Mesure avant | Décision | Après |
|---|---|---|---|
| 17,2-18,0 menu « Quand voulez-vous être alerté ? » | 979 px en 0,8 s, pointe 2 440 px/s | ralenti ×1,5 | 1,3 s |
| 24,3 / 27,6 / 28,5 / 29,3 options des menus (déclencheur, « tous les jours », heure, « 8:00 ») | arrêt 0,1 s avant chaque clic ; écarts 0,9 et 0,8 s ; descente vers « 8:00 » 470 px en 0,4 s (pointe 3 270 px/s) | images figées 0,3 s avant les clics, ralenti ×2,6 de la descente | écarts 1,2 et 1,55 s ; descente ≈ 1 s |
| 36,3-36,5 vers « Envoyer maintenant » | le curseur **saute** de 330 px en une image (puis 150 px) | trajet recomposé 0,6 s + image figée 0,3 s | glissement continu |
| 38,7 / 42,6 vers « Terminé », puis sur l'e-mail | 252 px en 0,2 s ; 257 px en 0,3 s | ralentis ×2,3 et ×1,7 | ≥ 0,5 s |
| 47,4 vers la pièce jointe CSV | **saut** de 730 px en une image | trajet recomposé 1,2 s | glissement continu |
| 50,3 retour sur la question | **saut** de 700 px en 0,1 s juste après la coupe | trajet recomposé 0,9 s | glissement continu |
| 52,1-52,8 vers le menu « … », 54,7-55,1 dans « Modifier les alertes » | 797 px en 0,7 s ; 772 px en 0,4 s (pointe 3 885 px/s) | ralentis ×1,3 et ×2,4, image figée 0,3 s avant « … » | 0,9 s et 1 s |
| Laissés tels quels | ouverture du menu « … » (12,9 s) et « Créer une alerte » : trajets de 0,6 à 0,9 s ; 42,1 s : coupe vers la messagerie (le curseur change de place avec l'écran) ; 56 s : zoom | — | — |

Aucune nouvelle réplique : la voix décrit déjà chaque geste.

Logo : carte de titre (0-6,2 s, fondu d'entrée et de sortie) et carte récapitulative « Merci de votre attention ! »
(disque blanc, 67,7 s → fin) : faux motif → vrai motif, mêmes couleurs (blanc / bleu pâle sur fond bleu ; bleu / bleu pâle
sur le disque). La carte récapitulative est **gardée** : les deux dernières phrases (« Pour recevoir un tableau de bord à
date fixe, voyez les abonnements ; l'alerte, elle, dépend du résultat. ») y sont dites.

## Contrôles
- Planches à 10 i/s des trois trajets recomposés et des menus, planche de toute la vidéo à 1 i/s, logos à 3 s et 74 s.
- Nouveau relevé du curseur : il ne reste que la coupe (46,0 s) et le zoom (63,2 s) ; trajets les plus vifs : 807 px en
  0,7 s (glissement recomposé) et 853 px en 0,7 s.
- Transcription Whisper complète : les 21 phrases présentes, entières, dans l'ordre. Volume −16,4 LUFS (inchangé). Fin
  ≈ 1 s après « …dépend du résultat. », comme avant.

## Écarts connus
- La carte récapitulative s'intitule « Merci de votre attention ! » : elle fera doublon avec la carte « Merci d'avoir
  regardé ! » de l'intégration (déjà signalé par S8). La couper ferait perdre les deux phrases de conclusion.

---

# 23 — Abonnement… PDF
Fichier livré : `videos_fr_entreprise/1-debutant/23 - Abonnement à un tableau de bord Metabase - recevoir un PDF par e-mail.mp4`
(49,50 → **54,57 s**, 1920×1080). La coupe S8 (SSO retiré, « À vous d'essayer ! » sur le PDF figé) est gardée telle quelle.

## Passages relevés (instants de la vidéo d'avant → après)
| Passage | Mesure avant | Décision | Après |
|---|---|---|---|
| 0,2 s, tout début | le curseur **saute** de 470 px en une image | trajet recomposé 0,8 s | glissement continu |
| 12,8-13,4 vers « Envoyer par e-mail » | 568 px en 0,6 s, pointe 2 720 px/s | ralenti ×1,7 | 1,1 s |
| 21,0-21,9 destinataire choisi, puis clic dans « Subject » | arrêt 0,1 s, 2 clics à 0,8 s | images figées 0,3 s, ralenti ×1,35 | écart 1,3 s |
| 23,2-24,6 menu de fréquence (ouvert puis « toutes les heures ») | menu ouvert 1,2 s ; passages sur les options en 0,2-0,3 s (pointe 1 550 px/s) ; arrêt 0,1 s avant le choix | images figées 0,3 s à l'ouverture et avant le choix, ralentis ×1,67 et ×1,35 | menu visible 2 s |
| 33,5-33,7 « Envoyer l'e-mail maintenant » | trajet en 0,15 s, arrêt 0,1 s | ralenti ×1,35, image figée 0,3 s | arrêt 0,4 s |
| 38,3-38,8 vers l'e-mail reçu | 955 px en 0,5 s, pointe 4 280 px/s | ralenti ×2,67 | 1,5 s |
| 45,1-45,4 vers la vignette du PDF | **saut** de 460 px en une image, puis 300 px en 0,2 s | trajet recomposé 1 s + image figée 0,3 s avant le clic | glissement continu |
| Laissés tels quels | « Abonnements » (hover 1,6 s avant le clic), option « Joindre un PDF » (0,7 s puis 2 s d'arrêt), interrupteur : déjà calmes | — | — |

Aucune nouvelle réplique : chaque geste est déjà dit (« j'ajoute mon adresse… », « puis la fréquence, ici toutes les
heures », « Envoyer l'e-mail maintenant »…). Logo : aucun faux logo dans la version actuelle (la carte de sortie à l'ancien
logo a été retirée par S8 ; le logo de l'interface et « Créé avec Metabase » du PDF sont les vrais).

## Contrôles
- Planches à 10 i/s des deux trajets recomposés et du menu de fréquence ; nouveau relevé du curseur : **aucun trajet
  signalé** (ni traversée, ni pointe > 1 600 px/s hors zoom).
- Transcription complète : les 9 phrases entières, « À vous d'essayer ! » à la fin, aucun « SSO ». Volume −16,4 LUFS
  (inchangé). Fin : image figée du PDF puis fondu, comme après S8.

## Écarts connus
- Aucun.

---

# 25 — Raccourcis clavier
Fichier livré : `videos_fr_entreprise/1-debutant/25 - Raccourcis clavier Metabase - aller plus vite partout.mp4`
(34,90 → **38,13 s**, 1920×1080). Les 10 s retirées par S8 (fin) ne sont pas réintroduites ; l'ajout de 3,2 s vient
seulement des passages ralentis ci-dessous.

## Passages relevés (instants de la vidéo d'avant → après)
| Passage | Mesure avant | Décision | Après |
|---|---|---|---|
| 1, 2, 3, 2 (onglets, 7,2-8,7 s), [ et [ (barre latérale), C puis D, C puis M | gestes **au clavier**, chacun dit par la voix (« Tapez juste un, deux, trois, deux », « Hop ! ») ; la vidéo montre justement la vitesse des raccourcis | gardés | — |
| 14,3-15,1 fermeture de « Nouveau tableau de bord » (croix) | la fenêtre reste 1,5 s, le curseur va sur la croix pendant le dézoom (0,2 s) et clique aussitôt | ralenti ×1,6 de tout le passage (dézoom compris, pas d'image figée pendant un zoom) | fenêtre visible 2 s, trajet 0,35 s |
| 25,5-27,0 « Tableaux de bord », « Collections » (pendant le zoom) | sauts d'une catégorie à la suivante (30-75 px) en 0,07-0,2 s, clic 0,07 s après l'arrivée | ralenti ×1,4 du zoom et des deux sauts | catégories à 1,2-1,3 s d'écart |
| 27,6 « Questions », 28,9 « Admin » | sauts de 33-37 px en 0,07 s, arrêt 0,07 s | ralentis ×3 des sauts, images figées 0,3 s | arrêt 0,37 s, écarts 1,7 s |
| 30,3 → 30,9 retour « Questions » → « Collections » (non dits) | deux clics à **0,6 s** | ralenti ×3 du saut | écart 0,88 s |
| 31,5-31,8 retour « Général » | 98 px en 0,3 s en deux sauts | ralenti ×2,5, image figée 0,3 s | ≈ 0,75 s |

Aucune nouvelle réplique : la voix nomme déjà les catégories (« puis Tableaux de bord, Collections, Questions et Admin ») ;
chaque nom reste dit au moment où la catégorie s'affiche (la voix est découpée aux pauses de l'énumération). Pas d'image
figée pendant « Amusez-vous bien, et trouvez votre préféré ! » pour ne pas couper la phrase. Logo : aucun faux logo dans
la version actuelle (la carte de sortie a été retirée par S8 ; le logo de l'interface est le vrai).

## Contrôles
- Relevé à 30 i/s de 26 à 36 s : plus aucun saut ni clic à moins de 0,8 s ; planche à 2 i/s de toute la vidéo.
- Transcription : toutes les phrases présentes ; l'énumération isolée et retranscrite seule (« collection, question et
  ad[min] ») : chaque mot une seule fois. Volume −16,7 LUFS (−16,6 avant). Fin 0,8 s après « À bientôt ! », comme avant.

## Écarts connus
- Pendant la fenêtre « Nouveau tableau de bord », le suivi automatique perd le curseur (voile sombre + zoom) : vérifié à
  l'œil sur une planche à 30 i/s.

---

# 17 — Filtres de tableau de bord
Fichier livré : `videos_fr_entreprise/1-debutant/17 - Filtres de tableau de bord Metabase - créer, relier et configurer.mp4`
(299,30 → **342,22 s**, 1920×1080)

La vidéo la plus dense : **46 trajets** trop rapides relevés (traversées de 600 à 1 200 px en 0,2-0,4 s, vitesses de
pointe jusqu'à 8 500 px/s : le moteur avait pris du retard et le curseur avance par bonds de 200-300 px), et des
rafales de clics à 0,3-0,5 s d'écart. Corrigé partout, sans toucher à la voix : **44 images figées** (+16,3 s),
**44 ralentis** (+13,5 s), **21 trajets recomposés** (+12,2 s), plus 0,9 s tenues sur le logo de fin.

## Passages relevés (instants de la vidéo d'avant → après)
| Passage | Mesure avant | Décision | Après |
|---|---|---|---|
| 15-21 s « Période » (plage de dates) | 1 034 px en 0,3 s (pointe 5 260 px/s), 648 px en 0,2 s ; clics à 0,55 s | trajets recomposés 0,8 et 1,1 s, ralentis, images figées | clics à 1,6 et 3,5 s (deux restent à 0,55 s : pendant un zoom, non figé) |
| 29-34 s « Catégorie » | 1 012 px en 0,2 s (pointe 6 100 px/s) ; 4 clics en 1,2 s (0,5 / 0,4 / 0,3 s) | ralenti ×3, images figées | écarts 1,15 / 1,2 s ; le dernier (0,3 s) tombe pendant le dézoom |
| 49-56 s « Emplacement » | 479 px en 0,4 s, 732 px en 0,9 s (pointe 2 400 px/s) | ralentis ×1,3 à ×1,5, image figée | ≤ 1 600 px/s |
| 78-104 s nouveau filtre et connexion des cartes | 666 px en 0,6 s ; 350 px en 0,2 s (×2) | trajets recomposés, images figées | ≥ 0,8 s par trajet |
| 118-130 s connexions | 831 px en 0,2 s (pointe 7 960 px/s), 523 px en 0,4 s | trajet recomposé 1,2 s, ralentis, images figées | — |
| 146-158 s déconnexion de l'anneau | 8 trajets de 530 à 1 190 px en 0,3-0,7 s (pointe 6 900 px/s) | 5 trajets recomposés, ralentis ×1,7 à ×3 | 0,8 à 1,3 s par trajet |
| 160-171 s filtre « Créé le » (« je le nomme, je choisis la colonne et je connecte, je sauvegarde ») | 1 000 px en 0,2 s (pointe 8 500 px/s), 795 px / 0,5 s, 907 px / 0,4 s ; clics à 0,4-0,7 s | 4 trajets recomposés, ralentis, images figées | clics à 0,78-1,86 s |
| 181-193 s « Trimestre et année » | 760 px en 0,9 s (pointe 5 380), 481 px en 0,2 s | trajets recomposés, ralentis, images figées (sauf pendant le zoom 183-184 s) | — |
| 207-220 s filtre « Titre » (« J'ajoute vite un filtre… ») : type, libellé, colonnes, connexion automatique, notification, table, « Sauvegarder » | **10 clics en 5,3 s**, écarts 0,3-0,65 s ; 991 px en 0,3 s (pointe 6 600 px/s) | images figées avant chaque clic, 3 trajets recomposés, ralentis | écarts 0,75 à 2,3 s |
| 222-242 s « Contient » | trajets de 450 à 670 px en 0,6-0,9 s (pointe 2 650 px/s) | ralentis ×1,4 à ×1,7, images figées | — |
| 259-283 s « Catégorie » obligatoire, valeur par défaut | 1 006 px en 0,7 s, 795 px en 0,6 s, 515 px en 0,3 s (pointe 3 780 px/s) | 3 trajets recomposés, ralentis, images figées | — |
| Laissés tels quels | déplacements pendant les zooms (l'image glisse), 169,1-169,3 s (le curseur part pendant que l'écran change : un menu se ferme et la page se recharge, rien à recomposer proprement) | — | — |

Aucune nouvelle réplique : la voix décrit chaque étape ; les gestes non dits (connexion automatique, fermeture de la
notification, vers 217 s) sont maintenant séparés de 0,75 à 0,8 s, avec un temps d’arrêt sur chaque cible. Logo : écran de fin (logo en fondu sur le dernier
mot) : faux motif → vrai motif, mêmes couleurs ; la dernière image (logo) est tenue 0,9 s pour finir ≈ 1 s après
« Et bien plus encore. » (S8 notait une fin sèche).

## Contrôles
- Planche des 21 trajets recomposés (avant / pendant / après) : curseur visible tout le long, aucun reste du curseur à
  l'arrivée ni au départ, état « avant survol » remis autour de la cible.
- Transcription Whisper complète comparée mot à mot à celle d'avant : 633 → 633 mots, ratio 0,995 ; les seuls écarts
  sont des variantes de reconnaissance (« anglais » / « onglets », « période » / « period », « entonnoir » / « antenoir »), aucune phrase perdue ni
  doublée. Volume −16,2 LUFS (inchangé).
- Garde-fous de l'outil : aucun trajet recomposé qui contient un clic ou chevauche un zoom (7 trajets ainsi refusés
  sont seulement ralentis), aucun gel pendant un zoom.

## Écarts connus
- Trois écarts de clics restent < 0,8 s parce qu'ils tombent pendant un zoom (16,5 s, 32,5 s ; un gel y ferait
  hoqueter l'image) : la voix les décrit (« Période », « Catégorie »).
- Pendant trois trajets recomposés vers « Sauvegarder » (≈ 167, 189, 312 s), les cartes qui se rechargent apparaissent
  au début du glissement plutôt qu'à la fin.
- La vidéo s’allonge de 43 s (14 %) : c'est le prix de la lisibilité sur cette vidéo, la plus rapide de la série.

---

## Pour RETEX
- Audit de lisibilité **mesuré** sur la vidéo rendue : `outils/analyse/vitesse_curseur.py` (suivi du faux curseur, trajets,
  vitesse de pointe) puis `outils/analyse/proposer_ralentis.py` (règle 7 → spec de gels, ralentis et trajets recomposés).
- Correction sans nouvelle prise : `outils/montage/figer_ralentir.py` (image figée avant un clic, ralenti, trajet recomposé ;
  la voix n'est jamais étirée : découpée aux silences, chaque morceau garde son premier mot calé sur l'image).
- Ralenti par images répétées : bon jusqu'à ≈ 1 500 px/s. Au-delà (le moteur a pris du retard : 200 px par image), le
  geste reste saccadé : le **recomposer** (sprite réel du curseur, fond nettoyé, état « avant survol » remis autour de la
  cible). Jamais de gel pendant un zoom, jamais de trajet recomposé qui englobe un clic ou un zoom.
- ffmpeg `-ss` avant `-i` peut tomber une image à côté : `-ss t-1 -i … -ss 1` pour découper au bon instant.
- `outils/montage/remplacer_logo.py` : image + k·(L′ − L), k mesuré à chaque image → les fondus du logo sont suivis exactement.
