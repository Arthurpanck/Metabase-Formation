# Audit R6 — « Modèles Metabase : une source unique de vérité pour vos questions »

Fichier livré : `video.mp4`, **632,77 s** (10:33), 1920×1080, 30 i/s, H.264 yuv420p (crf 17), AAC 48 kHz mono,
−16,2 LUFS (crête −1,4 dBFS). Elle commence sur le titre d'ouverture et finit 0,54 s après la dernière réplique, sans
miniature ni carte de fin. Metabase 0.65.8 (édition libre, en français). Branche `claude/refonte-r6-modeles`.

**Verdict : livrable.** La QA indépendante (sous-agent Opus 5.5, effort `high`, sur la v13) a conclu « livrable avec
réserves », sans aucun bloquant. Ses deux « à corriger » sont corrigés dans la v14 livrée (voir « Corrections après
la QA »). Son 3ᵉ point, `duree_s` dans la fiche, était déjà corrigé dans le commit poussé : la QA avait lu la fiche
avant. Rapport complet : [`audit/qa_independante.md`](audit/qa_independante.md). Ses instants sont ceux de la v13 ;
après 361 s, ils sont décalés de −3,6 s dans la v14.

## Méthode
- **Mesure du curseur** : `outils/analyse/vitesse_curseur.py --fps 10` sur la zone de démonstration (140-555 s), à
  nouveau après chaque passe ; `--fps 30` sur des fenêtres courtes pour recaler un saut à l'image près.
- **Instants de clic** : relevés par `moteur.js --debug --explore` (prise 5), reportés de v6 en v14 par les cartes des
  instants de `figer_ralentir.py` (`travail/r6/clics_v*.js`).
- **Corrections** : `outils/montage/figer_ralentir.py`, 6 passes (`projets/models-single-source-of-truth/lisibilite*.json`).
  L'image mène : un gel, un ralenti ou un trajet recomposé allonge l'image, et la voix, découpée aux silences, est
  décalée dans les blancs, jamais ralentie. `composer.py` ne saute plus d'images sur ces passages : les sauts de 0,1 s
  sont remplacés par un vrai trajet.
- **Contrôle visuel** de chaque trajet recomposé (bandes de 4 images : départ, milieu, arrivée) ; 1 trajet retiré
  (fantômes) et 4 recalés (curseur immobile puis saut).
- **QA indépendante** : planches à 2 i/s de toute la vidéo (1 280 images), Whisper `medium` (fr), mesure du curseur
  refaite, vérification point par point des demandes de l'utilisateur, glossaire (0 bloquant).

## Passes de lisibilité
| Passe | Entrée → sortie | Gels | Ralentis | Trajets recomposés | Durée |
|---|---|---|---|---|---|
| 1 | v6 → v9 | 53 | 47 | 15 | 522,6 → 575,3 s |
| 2 | v9 → v10 | 36 | 40 | 9 | → 612,6 s |
| 3 | v10 → v11 | 12 (clics à < 0,8 s) | 23 | 17, sur l'image d'avant (`"fond": "t0"`) | → 635,1 s |
| 4 | v11 → v12 | — | 3 | 6 (1 retiré : glisser de la poignée) | → 638,8 s |
| 5 | v12 → v13 | — | 1 | 1 | → 639,6 s |
| 6 | v13 → v14 (après la QA) | 2 | — | 3 trajets directs qui remplacent une errance du curseur (−10,5 s) ; 3 répliques déplacées | → **632,8 s** |

Bilan sur la zone de démonstration :
- **trajets de moins de 0,5 s (≥ 200 px)** : 44 dans la v10, 22 dans la v11, 14 dans la v12, **13 dans la v14**, tous
  expliqués ci-dessous ;
- **clics enchaînés à moins de 0,8 s** : 14 dans la v10, **0** à partir de la v11. Le seul couple que le calcul donne
  encore dans la v14 (500,2 s) vient de deux instants relevés dans l'errance du curseur sur la fiche Accounts, que la
  passe 6 a retirée : l'image n'y montrait aucun clic.

## Trajets vifs laissés tels quels (v14)
| Instant (s) | Trajet | Classement | Pourquoi il reste |
|---|---|---|---|
| 168,4 | 201 px en 0,3 s | vrai geste, à la limite | ≈ 670 px/s, puis 0,8 s d'arrêt avant le clic : lisible |
| 179,8 ; 180,0 | 2 × 210 px en 0,4 s | petit repositionnement dans le zoom de la jointure | zoom ×1,5 : 140 px réels ; arrêt de 0,5 s avant le clic |
| 182,5 | 287 px en 0,1 s | saccade d'un trajet de 0,6 s, **pendant la transition du zoom** | la caméra bouge en même temps ; un trajet recomposé figerait le mouvement de caméra (à-coup pire que la saccade) |
| 219,0 ; 225,5 ; 453,8 ; 550,7 | 239-551 px | mouvements de caméra (transitions de zoom) | le curseur suit la caméra ; ce n'est pas un geste |
| 227,7 ; 229,6 | 320 et 229 px en 0,1 s | **glisser** de la poignée du notebook (le bouton « Obtenir une réponse » suit le curseur) | recomposé, il laissait des morceaux du bouton qui flottent (passe 4, essayé puis retiré) ; un saut d'une image ne se ralentit pas |
| 262,4 | 210 px en 0,2 s | petit trajet dans le menu des données | ≈ 1 000 px/s sur 210 px ; la voix nomme la cible |
| 354,7 | 223 px en 0,2 s | début d'un trajet de 1,0 s vers le menu « … », déjà ralenti | les pointes viennent des images répétées du ralenti, la durée totale est ≥ 0,9 s |
| 446,8 | 211 px en 0,4 s | trajet recomposé (passe 3), mesuré sur sa partie centrale | trajet complet de 0,6 s avec accélération et freinage |

## Corrections après la QA (v13 → v14)
| Constat de la QA (instants v13) | Décision | Résultat (v14) |
|---|---|---|
| **503,7-518,5** : voix en avance de 6 à 8 s. « Dans une nouvelle question » est dit sur la fiche Accounts ; « Les colonnes portent leurs noms clairs » sur le sélecteur vide ; 6,5 s de silence ; menu « Fonctions de base » affiché < 0,3 s | l'errance du curseur sur écran figé (503,0-508,2 et 511,6-514,5) est remplacée par deux trajets directs (1,1 et 1,0 s) ; les 3 morceaux de la réplique 58 sont posés sur leurs gestes (`deplacer_voix`, ajout générique) ; le menu est tenu +0,7 s ; l'infobulle est tenue +2,1 s, le temps de « …s'affiche au survol » | 501,8 menu « + Nouveau », « Dans une nouvelle question » (502,6) sur « Question » ; 509,3-509,8 menu « Fonctions de base » lisible ; « Les colonnes portent leur nom clair » (510,0) sur la liste Paiement moyen / Note ; « …au survol » (512,1) sur l'infobulle de « Paiement moyen » ; « Dans la recherche » (514,8) |
| **361,5-367,3** : 5,8 s sans voix sur le notebook « Ventes détaillées » figé, le curseur qui erre | l'errance (361,2-365,9) est remplacée par un trajet direct de 1,1 s vers le menu « … » | il reste 2,1 s de silence entre « …d'autres analyses. » et « Plutôt que de la dupliquer » |
| `fiche.json` : `duree_s` = 575,33 | déjà corrigé avant la fin de la QA | `duree_s` = 632,77 |

**Mineurs de la QA laissés tels quels** :
- n° 4 : 308,5-316,7, 8 s sans voix pendant la 3ᵉ question. Les gestes sont visibles et lents : c'est l'effet voulu de la règle 7.
- n° 6 : arrêts de 0,3-0,4 s avant « Terminé » et « Afficher le SQL ».
- n° 7 : deux fondus en double image (227,8 et 253,2). Ce sont des fondus réels du montage, pas des fantômes.
- n° 8 : rayures du fond de série (écart connu).
- n° 9 : « Nos analyses » dit 2,8 s avant le clic.
- n° 11 : « Payment » à la française (écart connu).
- n° 10 : les filtres et Metabot ne sont que cités et montrés en motion design (voir la fiche). Metabot demande une
  configuration IA par un administrateur, et l'administration est exclue.

## Demandes de l'utilisateur (verdict de la QA, vérifié sur la v14)
| Demande | Verdict |
|---|---|
| a. Cas simple ; « une des fonctionnalités les plus importantes » | tenu (0-8 s) |
| b. Motion design d'ouverture : tables de trois sources, croiser, préparer, logique métier, jointures, métriques, 3 questions qui refont tout contre 1 modèle | tenu (16-117 s) |
| c. Démonstration ergonomique et lisible | tenu dans la v14 : partiel dans la v13 à cause des deux passages corrigés |
| d. « Transformer en modèle » | tenu (partie 3 : menu « … » zoomé, boîte, « C'est maintenant un modèle ») |
| e. Métadonnées : noms, descriptions, type, lien vers une table, exploration au clic, recherche, filtres, Metabot | partiel : tout est montré dans l'interface, sauf les filtres et Metabot (cités, en motion design) |
| f. Recalculé ; persistance seulement citée | tenu (« Afficher le SQL ») |
| g. Aucune administration | tenu (aucune image) |
| h. Ouverture sur les alternatives (transformations / Studio de données, métriques) | tenu |
| i. Plan annoncé, cartes de section, récapitulatif | tenu |

## Contrôles (v14)
- Glossaire : `glossaire.py verifier … --ecran` à 0 bloquant (le texte n'a pas changé).
- Whisper (QA) : les 74 répliques sont présentes, dans l'ordre, sans doublon. La passe 6 ne fait que déplacer
  3 morceaux, sans en couper aucun.
- Aucune mention de version, aucune URL, aucun appel YouTube, aucune offre Cloud.
- Niveau sonore : −16,2 LUFS. Fin : dernière voix à 632,23 s, fin de la vidéo à 632,77 s.
- ElevenLabs : aucune génération pendant l'audit.
