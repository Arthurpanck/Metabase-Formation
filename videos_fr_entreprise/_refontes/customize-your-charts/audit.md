# A2b — Audit de « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (R4)

Fichier livré : `videos_fr_entreprise/_refontes/customize-your-charts/video.mp4`, **438,83 → 454,93 s** (7:35),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, −16,2 LUFS.
Branche : `claude/audit-a2-r3-r4-r5` (session A2, coupée, puis reprise A2b), avec la fusion de
`claude/clever-brahmagupta-epk2hx`. La vidéo livrée par R4 reste dans l'historique git (commit 63f619e) : c'est
l'`entree` de `audit/spec.json`.

**Verdict : corrigé.** Le fond convient à la playlist Débutant (plan annoncé, six parties nettes, un exemple suivi,
récapitulatif). Trois corrections : le **passage d'administration** (« Admin » → « Localisation ») est retiré avec ses
puces ; la **lisibilité** est reprise sur toute la vidéo (58 ralentis, 10 trajets recomposés, 3 images figées) ; la
**fin** laisse lire la dernière puce du récapitulatif.

## Contenu et renvois
| Constat (vidéo de R4) | Décision | Résultat |
|---|---|---|
| 6:41-6:55 : « Pour toute l'équipe, un administrateur règle les formats par défaut : Admin, puis Localisation… » (page d'administration, barre latérale « Licence », « Cloud ») | **coupé** (image 401,47-415,0 s, son 401,3-414,85 s) | aucun élément d'administration à l'image ni dans la voix |
| Carte de section 6 : 3ᵉ puce « Les formats par défaut de l'équipe » | patch de la carte (calque `cartes/s6.png` régénéré), fondus compris | 2 puces : camembert, nombre |
| Récapitulatif : 6ᵉ puce « L'euro par défaut : un administrateur, dans Localisation » + réplique « Et pour toute l'équipe… » | vidéo arrêtée à 433,9 s, avant la puce et la réplique | 5 puces |
| La 5ᵉ puce (« Tableaux… ») apparaissait 0,6 s avant la dernière image | dernière image tenue 0,8 s de plus | puce lisible ≈ 1,4 s ; fin 1,56 s après la dernière parole |
| 1:51,8-1:52,4 : écran vide, « Chargement… », « On fait de la science… » ; 6:26,7 : image blanche | images remplacées par l'image suivante | aucun écran de chargement visible |
| Renvoi : « Notre vidéo “Camembert lisible dans Metabase” détaille ces réglages » | vérifié | existe : `1-debutant/09 - Camembert lisible dans Metabase…` |
| « Une ligne d'objectif peut aussi déclencher une alerte par e-mail » | vérifié | fonction réelle, traitée par `1-debutant/19 - Alerte Metabase…` (non nommée) |
| Fiche : « À voir avant » Choisir le bon graphique (06) ; prérequis Résumer (05) et Choisir (06) | vérifié | existent ; aucun renvoi vers « Graphique en barres épuré », « Filtre booléen » ni « Lien public » |

Aucune nouvelle réplique : pas de génération ElevenLabs, pas de glossaire à refaire.

## Méthode
- **Vidéo regardée en entier** : planches à 2 images/s (25 planches), transcription Whisper `small` complète
  (`outils_audit/controler.py`), bandes à 10 et 30 images/s sur chaque passage douteux.
- **Règle 7** : `outils/analyse/vitesse_curseur.py` à 10 images/s sur toute la vidéo après chaque passe, puis un
  relevé complet à **30 images/s** pour trouver les sauts d'une image (que 10 i/s ne voit pas) ; les entrées et sorties
  de fenêtres (changement de plus de 50 % de l'image) sont séparées des gestes ; fenêtres modales repérées par la
  luminosité des bords de l'image.
- **Correction**, trois passes, sans nouvelle prise :
  1. `outils_audit/remonter.py audit/spec.json` : coupe de l'administration, fin, patch de la carte 6, images de
     chargement remplacées (420,37 s) ;
  2. `outils_audit/monter.py audit/spec_ralentis.json` : 32 ralentis (441,13 s) ;
  3. `outils_audit/monter.py audit/spec_passe3.json` : 26 ralentis affinés à 30 i/s, 10 trajets recomposés, 3 images
     figées, relevés sur la sortie de la passe 2.
- **Logo** : détecteur `maj_debutant/qa-globale/logos.py` à 2 images/s, avant et après : aucune grille de points dans
  la vidéo (les cartes de R4 n'ont pas de logo).

## Règle 7 : passages relevés et décision
Mesures à 30 i/s (`remesurer.py`), « avant » sur l'entrée de chaque passe.

**Passe 2** (instants = vidéo de R4) : les 32 trajets de 0,07 à 0,87 s à plus de 1 300 px/s (jusqu'à 6 400 px/s).
Exemples :

| Livrée (s) | Geste | Avant | Facteur | Après |
|---|---|---|---|---|
| 38,6 | vers la roue dentée | 1 854 px en 0,80 s (2 319 px/s) | ×2,58 | ≈ 2,1 s (pointe d'accélération 527 px en 0,17 s) |
| 121,8 | vers le menu de la série | 1 460 px en 0,43 s (3 369 px/s) | ×3,74 | 1 441 px en 1,37 s |
| 154,7 | vers « Résumer » | 1 154 px en 0,63 s | ×2,02 | 1 122 px en 1,03 s |
| 248,8 | vers « Affichage » | 1 219 px en 0,80 s | ×1,69 | 1 204 px en 1,20 s |
| 278,9 | vers l'onglet « Axes » | 1 442 px en 0,47 s (3 092 px/s) | ×3,44 | 1 410 px en 1,17 s |
| 397,8 | vers « Sauvegarder » | 1 459 px en 0,47 s (3 129 px/s) | ×3,48 | 1 372 px en 1,10 s |
| 166,8 ; 387,3 | roue dentée → panneau | 430 px en 0,07 s ; 433 px en 0,10 s | ×4 | **sans effet** (curseur détecté sur 2 images seulement) : repris en passe 3 par un trajet recomposé |

**Passe 3** (instants = sortie de la passe 2) : 26 trajets affinés (`affiner.py` : ≤ 900 px/s, ≥ 0,6 s pour 400 px ;
de ×1,28 à ×3), par exemple 104,1 s (1 203 px en 0,83 s → ×1,6), 210,8 s (604 px en 0,30 s → ×2,23), 256,8 s (697 px
en 0,37 s → ×2,11), 372,6 s (≈ 900 px en 0,17 s après un dézoom → ×3).
Et :

| Sortie passe 2 (s) | Geste | Avant | Décision |
|---|---|---|---|
| 126,0 ; 174,5 ; 217,1 ; 381,9 ; 406,4 | **roue dentée → panneau des réglages** : à l'ouverture du panneau, le curseur saute de 290 à 470 px en une image (raccord de la prise) | 1 image | trajet recomposé de 0,5-0,6 s (`trajets`, cible = curseur de l'image d'arrivée) |
| 405,8 | carte Nombre : le curseur traverse l'écran (1 044 px) vers la roue dentée en 3 images sans être dessiné | 3 images | trajet recomposé de 0,8 s |
| 209,4 ; 373,3 | fenêtre « Enregistrer la question » ouverte **0,6 s**, le curseur y saute vers « Sauvegarder » (330-370 px en une image) | 0,6 s | trajet recomposé de 0,4 s, puis image figée 0,6 s sur le bouton : fenêtre ouverte ≈ 1,6 s |
| 441,1 | fin : 5ᵉ puce du récapitulatif | 0,6 s | dernière image tenue 0,8 s |

Les 6 autres fenêtres « Enregistrer la question » restent ouvertes 1,0 à 1,9 s : laissées.

**Laissés tels quels** : trajets de 0,4 à 1,5 s à 1 000-1 400 px/s de moyenne (accélération du curseur d'origine,
pointes sur 2-3 images) ; trajets pendant les zooms ×1,3-1,45 (curseur agrandi) ; le saut au passage de la question
au tableau de bord (changement de scène, 7:13 environ).

## Contrôles
- 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; **−16,2 LUFS** ; fin 1,56 s après la dernière parole (dernière puce
  tenue), sans carte de fin.
- Transcription complète : 6 parties annoncées puis traitées dans l'ordre ; aucun silence de plus de 4 s ; aucune
  mention de version, de nouveauté, de YouTube, d'URL, d'offre Cloud, d'administration ni de « Localisation » ; aucun
  « Merci d'avoir regardé ».
- La voix n'est jamais ralentie : chaque ralenti ou trajet ajoute un silence dans la pause de voix la plus proche.

## Écarts connus
- Ceux de R4 (fiche), sauf ceux de la partie administration, retirée.
- 7:33-7:35 : la vidéo finit 1,56 s après « Affichage ajoute les repères », sur le récapitulatif tenu.
- Pendant un trajet recomposé, la page est tenue (pas d'état de survol) ; seul le curseur bouge.

## Pour RETEX
- Un relevé à 10 i/s ne voit pas les **sauts d'une image** : faire un relevé complet à 30 i/s (4 morceaux en
  parallèle, ≈ 8 min pour 7 min de vidéo) et lister les écarts de plus de 220 px entre deux images.
- Un ralenti ×4 sur 2-3 images ne corrige rien si le curseur n'y est détecté que deux fois (`monter.py` répète alors
  les images) : il faut un trajet recomposé.
- Séparer les gestes des entrées de fenêtres : part des pixels qui changent de plus de 25 niveaux entre deux images
  (> 50 % : fenêtre ou changement de scène).
