# retouches — S8, retouches légères de la playlist Débutant (sans nouvelle prise)

Branche : `claude/debutant-retouches`. Outil : `outils/montage/retoucher.py` (specs dans
[`retouches/specs/`](retouches/specs/), nouvelles prises ElevenLabs dans [`retouches/clips/`](retouches/clips/) ; les specs
lisent leurs entrées dans `travail/retouches/`, qui n'est pas committé). Tous les instants cités sont ceux des fichiers
**d'avant** cette session. Formats de sortie : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`),
AAC 48 kHz mono. Le volume est inchangé à ±0,1 LU près (−16,0 à −16,6 LUFS, comme avant).
Voix : Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST, **4 générations, 224 caractères**, une par réplique,
aucune relancée.

Récapitulatif des durées (s) :

| N° | Fichier | Avant → après |
|---|---|---|
| 04 | `04 - Trouver ses données dans Metabase - recherche, palette et collections.mp4` | 424.10 → 376.27 |
| 05 | `05 - Poser une question dans Metabase avec l'éditeur graphique.mp4` | 245.40 → 238.00 |
| 06 | `06 - Filtrer des données dans Metabase - texte, nombres, dates, booléens.mp4` | 320.51 → 315.90 |
| 07 | `07 - Résumer des données dans Metabase - nombre, somme, cumul, par date.mp4` | 268.27 → 264.00 |
| 08 | `08 - Choisir le bon graphique dans Metabase - 4 familles de visualisation.mp4` | 282.40 → 273.10 |
| 09 | `09 - Graphique en barres dans Metabase - créer, trier, régler, empiler.mp4` | 284.00 → 277.00 |
| 12 | `12 - Camembert lisible dans Metabase - pourcentages, secteurs et couleurs.mp4` | 115.53 → 105.40 |
| 13 | `13 - Tableau croisé dynamique dans Metabase - lignes, colonnes, totaux.mp4` | 125.39 → 116.40 |
| 15 | `15 - Créer un tableau de bord dans Metabase - cartes, texte, onglets, PDF.mp4` | 310.10 → 304.50 |
| 17 | `17 - Filtres de tableau de bord Metabase - créer, relier et configurer.mp4` | 299.30 → **inchangé** |
| 20 | `20 - Filtres sur les cartes et les titres d'un tableau de bord Metabase.mp4` | 64.73 → 55.60 |
| 23 | `23 - Abonnement à un tableau de bord Metabase - recevoir un PDF par e-mail.mp4` | 64.47 → 49.50 |
| 24 | `24 - Alerte Metabase - être prévenu par e-mail quand l'objectif est atteint.mp4` | 69.50 → 68.40 |
| 25 | `25 - Raccourcis clavier Metabase - aller plus vite partout.mp4` | 45.05 → 34.90 |

Contrôles communs : transcription Whisper `small` de chaque passage retouché et des 10 dernières secondes de chaque
sortie, détection de la parole à l'énergie (fenêtres de 20 ms) pour placer les fins, images extraites aux coupes, à
l'image figée et à la dernière image. Glossaire : pas de captures `--debug --explore` (aucune prise dans cette session,
`debug/` n'est pas committé). Chaque nouvelle réplique a donc été vérifiée avec `glossaire.py verifier` contre un pivot
anglais de la nouvelle intention (0 bloquant), et chaque libellé cité a été lu sur l'image filmée.

---

# 04 — Trouver ses données (aucune mention Pro / Enterprise)
Fichier livré : `videos_fr_entreprise/1-debutant/04 - Trouver ses données dans Metabase - recherche, palette et collections.mp4` (424.10 → 376.27 s, 1920×1080)
## Ce qui a été fait
- **2:02-2:14** : la phrase « Avec Metabase Pro et Enterprise, on peut aussi marquer des modèles comme vérifiés, pour que vos
  équipes prennent les bons modèles. » a été **coupée** (image + son, 121.9-134.0, image fixe). La suite, « On peut alors filtrer
  pour n'afficher que ceux-là. », renvoyait aux modèles vérifiés : **voix retirée** (le curseur bouge). On enchaîne :
  « …sans repartir de zéro. » → « Ici, la colonne « Collection » indique où chaque modèle est rangé. » (2,3 s de pause).
- **6:13 et la fin**, vérifié sur l'image :
  - 6:13-6:20 : le menu « … » de la collection affiché ne contient que des fonctions **communautaires** (« Déplacer »,
    « Modifier les permissions », « Déplacer les questions dans leurs tableaux de bord », « Déplacer vers la corbeille ») ;
    aucune option « Rendre la collection officielle ». **Voix reformulée** : « Avec Metabase Pro et Enterprise, ce menu permet
    aussi de rendre une collection officielle. » → **« Ce menu permet aussi de déplacer la collection, ou d'en modifier les
    permissions. »** (nouvelle prise, 4,55 s).
  - 6:22-6:47 : l'image montre la collection « Analyses d'utilisation » (offres payantes). **Passage coupé** (« Avec Metabase Pro
    et Enterprise, vous accédez aussi aux « Analyses d'utilisation »… » et la liste des tableaux de bord d'utilisation).
  - Conclusion courte, avec la voix d'origine (pas de nouvelle génération) : « Voilà comment trouver dans Metabase les données
    qui vous intéressent. À vous d'explorer, maintenant ! », dite sur l'image figée de la collection « Exemples », menu ouvert
    (6:19.6), puis fondu doux. « Merci de votre attention, à bientôt ! » est retiré (la carte de fin de l'intégration le dit).
## Contrôles
- Transcription de 1:52-2:15 et de 5:55-fin : plus aucun « Pro », « Enterprise », « vérifiés », « officielle »,
  « analyses d'utilisation ». Nouvelle réplique reconnue mot pour mot.
- Images : 2:01.8 / 2:02.0 (même page Modèles, seul le curseur saute), 6:07.3 / 6:07.7 (même menu ouvert, image figée),
  6:15.9 (fondu).
- Glossaire : « Déplacer », « Modifier les permissions » = termes officiels (`glossaire.py chercher Move "Edit permissions"`)
  et lus à l'écran ; `verifier` 0 bloquant.
## Écarts connus
- Sans nouvelle prise, l'**image** montre encore la collection « Analyses d'utilisation » dans la barre latérale, et la liste
  des modèles (vers 1:55-2:05) contient des modèles rangés dans cette collection. La voix n'en parle plus.
- À 2:02, petit saut du curseur (de la barre latérale à la colonne « Collection »).

# 05 — Poser une question
Fichier livré : `videos_fr_entreprise/1-debutant/05 - Poser une question dans Metabase avec l'éditeur graphique.mp4` (245.40 → 238.00 s, 1920×1080)
## Ce qui a été fait
- 1:57 : « L'« Expression personnalisée » : pour une autre vidéo. » → **voix retirée**, image gardée. Pour éviter un blanc de
  7 s, les deux moments où l'image est figée ont été coupés (115.2-116.9 et 118.6-120.6) : il reste ≈ 3 s sans voix, pendant
  que le curseur parcourt la liste des colonnes. Aucune autre mention des expressions personnalisées dans la voix.
- Fin coupée à **4:01.7**, 1 s après « Merci d'avoir regardé, et à bientôt ! ».
## Contrôles
- Transcription de 1:45-2:05 : « …choisissez la colonne à filtrer. » → « Choisissons Created At, puis 3 derniers mois. ».
- Images aux deux coupes identiques (écart < 1,5 niveau de gris) ; dernière image : le résultat filtré.
## Écarts connus
- Le libellé « Expression personnalisée » reste visible dans la liste des colonnes (l'image n'est pas modifiée).

# 06 — Filtrer des données (« Est » prononcé [ɛ])
Fichier livré : `videos_fr_entreprise/1-debutant/06 - Filtrer des données dans Metabase - texte, nombres, dates, booléens.mp4` (320.51 → 315.90 s, 1920×1080)
## Ce qui a été fait
- Deux répliques régénérées, graphie **« è »** à la place de « Est » (texte affiché inchangé) :
  - 1:21 « On a « Est », « N'est pas », « Contient »… et d'autres. » (lu : « On a è, N'est pas, Contient… et d'autres. »),
    commencée 0,5 s plus tôt dans la pause qui précède (prise de 4,12 s pour 3,58 s de place).
  - 1:25 « Ici, on garde « Est », et on tape Clay. » (lu : « Ici, on garde « è », et on tape Clay. »).
- `texte_oral` ajouté pour ces deux répliques dans `projets/how-to-filter-data/script_fr.json` (pour tout futur rendu).
- Fin coupée à **5:15.9**, 1 s après « Et bon filtrage ! ».
## Contrôles
- Test sur **une** réplique d'abord (1:25). Spectre 4-8 kHz : dans l'original, « Est » est suivi d'une sifflante forte
  (84-87 % de l'énergie, ≈ 120 ms, puis la plosion du [t]). Dans la nouvelle prise, la voyelle n'est suivie d'aucune sifflante
  (≤ 2 %), ni de [t] ; même chose pour la seconde réplique. Whisper entend « et » / « è » là où il entendait « est ».
- Les deux répliques sont reconnues ; écart de 0,17 s entre elles (naturel à l'écoute de la transcription).
## Écarts connus
- Aucun.

# 07 — Résumer des données (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/07 - Résumer des données dans Metabase - nombre, somme, cumul, par date.mp4` (268.27 → 264.00 s, 1920×1080)
## Ce qui a été fait
- Blanc final de 5,1 s coupé : fin à 4:24.0, 0,85 s après « Merci d'avoir regardé, et à bientôt ! ».
## Contrôles
- Transcription des 10 dernières secondes, dernière image.
## Écarts connus
- La vidéo se termine sur le logo Metabase qui apparaît en fondu pendant la dernière phrase (déjà présent avant).

# 08 — Choisir le bon graphique
Fichier livré : `videos_fr_entreprise/1-debutant/08 - Choisir le bon graphique dans Metabase - 4 familles de visualisation.mp4` (282.40 → 273.10 s, 1920×1080)
## Ce qui a été fait
- **Début** : les 5,4 premières secondes sans voix étaient un montage de graphiques (entonnoir, courbe, cascade, tableau de
  bord). Nouvelle accroche posée à 0,15 s, sur ce montage : **« Courbes, cascades, barres, anneaux… Metabase en propose
  beaucoup. »**, puis « Entre tous ces graphiques, difficile de choisir le bon. » 0,45 s après.
- 0:13 « Eh oui, je sais ! On y reviendra. » : **coupée** (image + son). On enchaîne : « Des barres ? Un camembert ? Voyons
  quand et pourquoi choisir tel graphique. »
- Fin coupée à **4:35.85**, 0,7 s après « Téléchargez le PDF, et à vos graphiques ! », juste avant le fondu de fin.
## Contrôles
- Transcription 0:00-0:22 : accroche reconnue (Whisper écrit « mais ta base » pour « Metabase », comme ailleurs),
  « Eh oui » absent.
- Images 0:13.20 / 0:13.35 : même carte (barres + anneau), seul le survol de l'anneau change. Dernière image : onglet
  « Relation », sans fondu.
- Glossaire : Line → Courbe, Waterfall → Cascade, Bar → Barres (officiels) ; « anneau » = titre de la carte « Graphique en
  anneau » lu à l'écran ; `verifier` 0 bloquant.
## Écarts connus
- Aucun.

# 09 — Graphique en barres (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/09 - Graphique en barres dans Metabase - créer, trier, régler, empiler.mp4` (284.00 → 277.00 s, 1920×1080)
## Ce qui a été fait
- Fin coupée à 4:37.0, 0,95 s après « Merci d'avoir regardé ! », avant le fondu vers le logo.
## Contrôles
- Dernière image : le graphique empilé. Transcription de la fin.
## Écarts connus
- Aucun.

# 12 — Camembert lisible (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/12 - Camembert lisible dans Metabase - pourcentages, secteurs et couleurs.mp4` (115.53 → 105.40 s, 1920×1080)
## Ce qui a été fait
- Fin coupée à 1:45.4, 0,4 s après « À bientôt ! », juste avant l'écran de fin (ancien « Abonnez-vous » effacé).
## Contrôles
- Dernière image : le camembert et ses options (pas d'écran de fin).
## Écarts connus
- Aucun.

# 13 — Tableau croisé dynamique (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/13 - Tableau croisé dynamique dans Metabase - lignes, colonnes, totaux.mp4` (125.39 → 116.40 s, 1920×1080)
## Ce qui a été fait
- Fin coupée à 1:56.4, 1 s après « La meilleure dépend du problème que vous cherchez à résoudre. » : « Pour en savoir plus,
  lisez le tutoriel complet ou notre documentation. » et « Merci » sont retirés.
## Contrôles
- Transcription de la fin, dernière image : le tableau croisé.
## Écarts connus
- Aucun.

# 15 — Créer un tableau de bord (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/15 - Créer un tableau de bord dans Metabase - cartes, texte, onglets, PDF.mp4` (310.10 → 304.50 s, 1920×1080)
## Ce qui a été fait
- 5,6 s retirées à la fin : coupe à 5:04.5, 1 s après « À vous de jouer ! » (« Merci d'avoir regardé ! » est retiré).
## Contrôles
- Transcription de la fin ; dernière image : le tableau de bord en début de fondu.
## Écarts connus
- Aucun.

# 17 — Filtres de tableau de bord (fin vérifiée)
Fichier : inchangé (299.30 s).
## Ce qui a été fait
- Rien : la dernière phrase « Et bien plus encore. » se termine 0,1 s avant la fin, pas de blanc final.
## Contrôles
- Énergie de la fin et transcription.
## Écarts connus
- La fin est sèche (0,1 s après le dernier mot, sur le logo Metabase). L'intégration peut tenir la dernière image ≈ 1 s
  (`retoucher.py`, option `prolonger_fin`) si elle le juge utile.

# 20 — Filtres sur les cartes et les titres (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/20 - Filtres sur les cartes et les titres d'un tableau de bord Metabase.mp4` (64.73 → 55.60 s, 1920×1080)
## Ce qui a été fait
- Coupe à 0:54.67, sur le dernier mot de « Voilà pour les filtres sur les cartes et les titres. », juste avant le fondu
  enchaîné vers l'ancienne carte « Merci d'avoir regardé ! ». La dernière image est tenue 0,9 s en silence.
## Contrôles
- Images de 0:53 à la fin : aucune trace de la carte de fin. Transcription de la fin.
## Écarts connus
- Aucun.

# 23 — Abonnement… PDF (SSO retiré)
Fichier livré : `videos_fr_entreprise/1-debutant/23 - Abonnement à un tableau de bord Metabase - recevoir un PDF par e-mail.mp4` (64.47 → 49.50 s, 1920×1080)
## Ce qui a été fait
- À partir de 0:47.2, retiré : « À noter : si vous intégrez Metabase avec une authentification de type SSO, vos utilisateurs
  finaux pourront s'abonner et recevoir ces PDF. » et l'ancienne carte de sortie (« Merci de votre attention ! »).
- « À vous d'essayer ! » est gardée : elle est dite sur l'image figée du PDF joint, 1,7 s après « Et tout en bas, voici le PDF
  joint. », avec la voix d'origine. Suivent 0,9 s et un fondu doux.
## Contrôles
- Transcription de la fin : « …voici le PDF joint. À vous d'essayer ! », sans « SSO ». Images 0:47.0 et 0:48.3 : le PDF.
## Écarts connus
- Aucun.

# 24 — Alerte (fin)
Fichier livré : `videos_fr_entreprise/1-debutant/24 - Alerte Metabase - être prévenu par e-mail quand l'objectif est atteint.mp4` (69.50 → 68.40 s, 1920×1080)
## Ce qui a été fait
- Blanc final de 2,1 s ramené à 1 s après « L'alerte, elle, dépend du résultat. ».
## Contrôles
- Transcription de la fin, dernière image.
## Écarts connus
- Les deux dernières phrases sont dites sur une carte de récapitulatif titrée « Merci de votre attention ! » (abonnement /
  alerte). Elle a été gardée parce qu'elle porte du contenu et de la voix. Elle fera un peu doublon avec la carte de fin de
  l'intégration.

# 25 — Raccourcis clavier (−10 s)
Fichier livré : `videos_fr_entreprise/1-debutant/25 - Raccourcis clavier Metabase - aller plus vite partout.mp4` (45.05 → 34.90 s, 1920×1080)
## Ce qui a été fait
- 10,15 s retirées, toutes à la fin. C'était le passage le moins utile : de 0:34.9 à 0:45.05, l'ancienne carte de sortie
  (« Merci de votre attention ! »), puis 10 s sans voix. Le contenu n'est pas touché. Coupe 0,8 s après « À bientôt ! ».
## Contrôles
- Transcription de la fin ; dernière image : le panneau « Raccourcis » en début de fondu, sans carte de sortie.
## Écarts connus
- Aucun.

---

## Pour RETEX
- `retoucher.py` a quatre options génériques nouvelles. `intervalles` coupe à des instants connus (blancs, fins). `avance`
  fait commencer une nouvelle prise un peu trop longue dans la pause d'avant. `ajouter` pose une accroche sur une image sans
  voix. `prolonger_fin` tient la dernière image quand on coupe juste avant une carte de fin en fondu.
- Placer les fins à l'énergie (fenêtres de 20 ms) et pas avec Whisper : Whisper allonge le dernier mot jusqu'au silence
  suivant et invente « Sous-titres réalisés par… » sur les fins muettes.
- « Est » (opérateur) : la graphie « è » donne bien [ɛ]. À vérifier au spectre : plus de sifflante 4-8 kHz après la voyelle.
- Pour une conclusion déplacée (04, 23), on réutilise la voix d'origine extraite de la vidéo : aucune génération.
- Une carte de fin en fondu enchaîné commence avant le dernier mot (20). Chercher le début du fondu image par image (pas de
  0,1 s).
