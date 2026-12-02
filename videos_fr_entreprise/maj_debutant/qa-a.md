# qa-a — QA indépendante des vidéos 11 (anneau), 19 (regroupement temporel), 21 (export)

Fichiers livrés (même place, même nom, dans `videos_fr_entreprise/1-debutant/`) :
- `11 - Graphique en anneau dans Metabase en moins de 45 secondes.mp4` : **corrigée** (39,80 s → 40,77 s, 1920×1080)
- `19 - Regroupement temporel - un tableau de bord Metabase par mois ou année.mp4` : **corrigée** (61,40 s → 61,87 s, 1920×1080)
- `21 - Exporter les données d'un tableau de bord Metabase vers Excel ou CSV.mp4` : **inchangée** (47,00 s)

Format des deux vidéos corrigées : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono,
−16,4 / −16,5 LUFS intégrés (inchangés). Aucune génération ElevenLabs (aucun crédit consommé).

## Méthode (examen fait avant de lire anneau.md, regroupement.md, export.md)
- Chaque vidéo regardée en entier : planches à **2 images/s** (4×4), puis 5 et 10 images/s sur les passages denses, images
  pleine résolution aux moments clés (carte titre et logo, chaque menu, coupes, chargements, première et dernière image).
- **Transcription Whisper `medium`** (fr) complète des trois vidéos, puis des deux vidéos corrigées.
- **Curseur mesuré sur la vidéo rendue**, image par image à 30 i/s : gabarits flèche + main multi-échelle (×1 à ×1,8, zooms
  compris), `qa-a/mesurer_curseur.py`. Pour la 11, fenêtre de 1,6 s avant chacun des 21 clics de `timeline.json` :
  déplacement maximal visible sur 0,4 s et durée de l'arrêt avant le clic.
- Images vides : écart-type de la zone centrale < 8 niveaux de gris, sur toutes les images.
- Son : `ebur128`, `silencedetect −45 dB`, énergie 4-8 kHz pour les sifflantes douteuses.
- Glossaire : `glossaire.py verifier` (glossaire v0.65.8 filmé) sur les trois `script_fr.json` ; les captures `--ecran`
  ne sont pas dans le dépôt, les libellés cités ont donc été contrôlés **sur l'image** de la vidéo.

Gravité : **important** (gêne un débutant, règle de la consigne non tenue) · **mineur** (visible, ne gêne pas la
compréhension) · **détail**.

## 11 — Graphique en anneau (demande S3 : refaire en horizontal 1920×1080, lisible règle 7)
Demande remplie : vraie prise en paysage 1920×1080, mêmes répliques adaptées, gestes posés sur la voix. Les instants
ci-dessous sont ceux de la vidéo **livrée par S3** (entre parenthèses : dans la vidéo corrigée).

| Instant | Constat | Gravité | Suite |
|---|---|---|---|
| 6,70-7,05 s | Trajet vers « Nos analyses » : le curseur traverse **≈ 1 420 px en 0,35-0,4 s** (≈ 4 000 px/s), juste après le panoramique vers le sélecteur de données. Le planificateur prévoyait 0,7 s, mais le panoramique de caméra en masque la première moitié. Arrêt avant clic 0,37 s. | important (règle 7) | **Corrigé** : images 199-213 ralenties ×2, silence de 0,5 s inséré à 6,55 s (pause entre « …Question. » et « Dans Nos analyses »). Mesure après : 1 410 px en 0,8 s, en décélération, arrêt de 0,45 s avant le clic (7,2-8,0 s). |
| 13,67-14,07 s | Trajet de « Ventes » vers « Choisissez une colonne pour regrouper par » : **≈ 1 190 px en 0,4 s**, arrêt de 0,37 s. | important (règle 7) | **Corrigé** : images 410-423 ralenties ×2, silence de 0,47 s inséré à 13,5 s (pause de 1,3 s). Après : ≈ 0,7 s de trajet et 0,45 s d'arrêt (14,2-15,4 s). |
| 16,2-16,6 · 21,0-21,4 · 32,9-33,3 s (17,2 · 22,0 · 33,9 s) | Trajets vers « Visualiser », « Camembert », onglet « Affichage » : 730-820 px en 0,4 s (≈ 1 900 px/s), en partie dus au panoramique ; arrêt ≥ 0,4 s, voix qui nomme la cible. | mineur | Laissé (lisible). Les 18 autres clics : ≤ 520 px sur 0,4 s, arrêt 0,4-0,8 s. |
| 17,6-18,1 s (18,6-19,1 s) | « Chargement… » visible ≈ 0,5 s pendant le dézoom après « Visualiser » (flou de mouvement). | mineur | Laissé (déjà signalé par S3). |
| 9,2-9,4 s (10,2-10,4 s) | ≈ 0,2 s de page sans menu entre « Commandes » et l'éditeur. | détail | Laissé (chargement normal, bref). |
| 7,0-9,2 s (7,5-9,7 s) | Sélecteur de données : « Sample Database » et la collection **« Examples »** en anglais, alors que les vidéos 19 et 21 montrent « Exemples ». | mineur | Proposition (prochaine prise) : renommer la collection en « Exemples » dans `preparer_donnees.py`. |
| 37-39,8 s (38-40,8 s) | Infobulle « 31.58 % » (point décimal) à côté de la légende « 31,6% » : formatage de Metabase. | détail | Laissé. |
| Voix | Les 12 répliques sont reconnues, sans mention de version, de nouveauté ni de YouTube. Whisper entend « Devis » pour « Devise » (27,3-27,9 s), mais une sifflante finale de 80 ms (énergie 4-8 kHz à 27,84-27,92 s) montre que le [z] est bien prononcé. Autres homophones sans conséquence : « Résumé », « regroupez », « décimal ». | — | Conforme |
| Termes | Tous les libellés cités sont à l'écran : « Nouveau », « Question », « Nos analyses », « Commandes », « Résumer », « Ventes », « Région », « Visualiser », « Visualisation », « Camembert », « Somme de Ventes », « Devise », « Euro », « Affichage », « Afficher les libellés ». Les 5-7 « bloquants » de `glossaire.py` sont des faux positifs : le script est aligné sur la nouvelle voix, la transcription sur l'original (« Less than », « Go to… »). | — | Conforme |
| Logo, début, fin | Carte titre : vrai motif Metabase (`..o.. / xooox / xxoxx / xoxox / xooox / ..o..`, sans damier), voix dès 0,3 s, fondu titre → appli propre. La vidéo s'arrête 1,0 s après « …graphique en anneau ! », sans carte de fin. | — | Conforme |

## 19 — Regroupement temporel (demande S7 : expliquer le début, avant / après, garder la suite)
Demande remplie. La 1ʳᵉ phrase nomme le filtre « Regroupement temporel ». L'**avant** est montré : cartes figées par mois,
puis la collection « Ventes » avec 4 copies par période. La voix nomme les deux contournements, « dupliquer chaque
question » et « colonnes personnalisées » (le nom Metabase des colonnes calculées). L'**après** suit : le même tableau de
bord avec le filtre, les regroupements prêts (jour → année), toutes les cartes qui changent. La suite (ajouter le filtre)
est gardée. Instants : vidéo livrée par S7, puis vidéo corrigée entre parenthèses quand ils diffèrent.

| Instant | Constat | Gravité | Suite |
|---|---|---|---|
| 0,00-0,23 s | **Saut du curseur** : il est à (1063, 695) pendant les 7 premières images, puis apparaît d'un coup à (1583, 532). | mineur | **Corrigé** : images 0-6 remplacées par l'image 7. |
| 19,07 s · 42,97 s | **Une image blanche** (page vide) à chacune des deux coupes, d'où un éclair visible (S7 la signalait comme écart). | mineur | **Corrigé** : chaque image remplacée par la suivante. |
| 55,17-55,20 s (55,63-55,67 s) | Après « Sauvegarder », 2 images « Chargement… » puis page vide, avant les squelettes. | détail | **Corrigé** : remplacées par la 1ʳᵉ image des squelettes. |
| 54,43-55,07 s | Trajet vers « Sauvegarder » : **930 px en 0,5 s**, arrêt de 0,13 s seulement avant le clic. | important (règle 7) | **Corrigé** : trajet ralenti ×1,4 (0,7 s), image d'arrivée tenue 0,27 s de plus (arrêt ≈ 0,4 s), silence de 0,47 s inséré à 54,33 s. « Sauvegardez » tombe pendant le trajet, le clic juste après. |
| Toute la vidéo | **Aucun zoom** : le tableau de bord occupe la fenêtre entière (texte des menus ≈ 13 px). En 1080p, c'est lisible : menu Minute → Année à 25,5-31 s, panneau latéral et « Connexion automatique » à 49-54 s. Sur un téléphone ou un petit écran, c'est petit, alors que les vidéos 11 et 21 zooment sur chaque menu. | mineur | Proposition (prochaine prise) : zoom ×1,5 sur le menu du filtre (25-38 s, 57-60 s) et sur le panneau d'édition et le toast (46-54 s). |
| Toutes les cartes | Nombres au **format anglais** (« 43,988.54 », « $250.43 ») alors que la 11 affiche « 2 297 200,86 ». La voix ne cite aucun chiffre. | mineur | Proposition : formatage français des nombres (réglage de localisation de l'instance) dans `preparer_donnees.py` à la prochaine prise. Même constat pour la 21. |
| 49-54 s | Colonne « Created At: Mois » / « Orders.Created At: Mois » : nom anglais de la base d'exemple. La voix dit « la date d'une carte ». | détail | Laissé (donnée, pas interface). |
| 32,0 · 58,0 · 60,6 s (58,5 · 61,1 s) | Squelettes gris ≈ 0,5 s après chaque changement d'unité. | détail | Laissé (le chargement montre que les cartes se recalculent). |
| 42,97 s | Coupe franche : vue « Semaine » défilée → tableau de bord sans filtre, avant « Pour l'ajouter… » (43,3 s). | détail | Laissé (nouvelle partie annoncée par la voix). Un fondu de 0,3 s adoucirait la coupe à un prochain rendu. |
| Voix | Les 14 répliques sont reconnues, sans mention de version, de nouveauté ni de YouTube. Homophones de Whisper : « modifier / ajouter » pour « modifiez / ajoutez », « relit » pour « relie ». « Je choisis « Trimestre » » est à la 1ʳᵉ personne alors que le reste vouvoie : c'est naturel dans une démonstration. | détail | Laissé. |
| Termes | `glossaire.py verifier` : **0 bloquant**. À l'écran : « Regroupement temporel », « Trimestre », « Année », « Semaine », « Connexion automatique » (bouton du toast), « Sauvegarder ». | — | Conforme |
| Logo, début, fin | Pas de carte titre : la vidéo s'ouvre sur le tableau de bord, voix dès 0,0 s (comme la version précédente). Logo de l'en-tête Metabase réel. Fin 1,2 s après « …quelle que soit la période. », sans carte de fin. | — | Conforme |

## 21 — Exporter les données (demande S4 : refaire intégralement en horizontal, garder le fond, règle 7)
Demande remplie : nouvelle prise en paysage 1920×1080 et même propos : trois points → « Télécharger les résultats » →
formats, « Conserver les données formatées », puis le tableau croisé avec « Garder les données pivotées ». Deux zooms ×2,1
avec un survol par format au mot prononcé. Curseur mesuré : aucun trajet de plus de 840 px, chacun ≥ 0,5 s, arrêt de
0,5 à 0,75 s avant chaque clic. **Aucune correction faite.**

| Instant | Constat | Gravité | Suite |
|---|---|---|---|
| 26,32-29,0 s | « Et c'est très pratique ! » arrive 0,1 s après « …puis Télécharger », suivi de 1,6 s de silence. On l'entend comme un commentaire sur l'étape précédente, pas comme l'annonce du tableau croisé. | détail | Proposition (1 génération) : « Encore mieux : » à la place, ou garder tel quel. |
| 37,78-40,22 s | « Et la case, … garder les données pivotées » : la pause de 0,5 s après « case » fait entendre une consigne (« gardez »). | détail | Proposition (1 génération, même place) : « Et la case « Garder les données pivotées » est déjà cochée : le tableau arrive tel quel. » (elle est cochée par défaut). |
| 0-6,6 s | Carte titre de 6,6 s sous « Salut à tous ! … L'horreur ! Mais je vous montre comment faire. » : le ton familier vient de l'original et la voix couvre toute la carte. | détail | Laissé. |
| 43,5-46,1 s | 1,8 s de silence, puis « À bientôt ! », et l'intégration ajoutera « Merci d'avoir regardé ! » : redondant, mais cohérent avec les fins « Merci ! » des autres vidéos. | détail | Laissé. L'intégration peut couper à ≈ 44,5 s si elle préfère enchaîner directement sur la carte de fin. |
| Cartes | Nombres au format anglais (« 46,252.82 », « 67.9k »), comme pour la 19. | mineur | Même proposition que pour la 19. |
| Voix, termes | Les 10 répliques sont reconnues, sans « nouvelle », « nouveauté », version ni YouTube. À l'écran : « Télécharger les résultats », « Conserver les données formatées », « Télécharger », « Garder les données pivotées », .csv/.xlsx/.json/.png. Les « bloquants » de `glossaire.py` sont des faux positifs (« if we go to » → « Go to… »). | — | Conforme |
| Logo, début, fin | Vrai motif Metabase sur la carte titre, voix dès 0,46 s, fin 0,9 s après « À bientôt ! », sans carte de fin. 0 image vide. −16,0 LUFS. | — | Conforme |

## Contrôles des deux vidéos corrigées
- Alignement image par image avec la vidéo livrée (écart moyen 0,01-0,05 niveau de gris, réencodage seulement) avant,
  entre et après chaque passage ralenti, avec le décalage attendu : 11 (+15 images après 214, +29 après 424) ; 19
  (+14 images après 1648).
- Le nombre d'images correspond aux durées : 11 = 1 223 images, 40,767 s, son 40,753 s ; 19 = 1 856 images, 61,867 s,
  son 61,864 s.
- 0 image vide dans la 19 corrigée. Curseur mesuré de nouveau sur chaque passage ralenti (valeurs dans les tableaux).
- Whisper `medium` des vidéos corrigées : les 12 et 14 répliques sont reconnues, dans l'ordre. Chaque réplique reste
  avant son clic : « Dans Nos analyses » 7,32 s, clic 7,95 s ; « Regroupez par région » 15,38 s, clic 15,42 s ;
  « Sauvegardez » commence à 55,0 s, clic 55,53 s.
- Fin : 1,0 s (11) et 1,18 s (19) de silence après le dernier mot. Début inchangé. −16,4 et −16,5 LUFS, crêtes −1,5 et −1,4 dBFS.
- Fichiers ajoutés : `qa-a/ralentir.py` (ralenti, image tenue et remplacement d'images sur une vidéo rendue, silence
  inséré de même durée, vérifié), `qa-a/spec11.json`, `qa-a/spec19.json`, `qa-a/mesurer_curseur.py` et ses deux gabarits.
  Les README des projets 11 et 19 notent la retouche et le décalage de `timeline.json` et de `script_fr.json`.
  `outils/` n'est pas modifié.

## Écarts connus / restant à faire (hors correction locale)
1. **19** : pas de zoom (lisible en 1080p, petit sur un téléphone). Il faudrait une prise avec des zooms.
2. **19 et 21** : nombres au format anglais dans les cartes d'exemple. Il faudrait la localisation française dans
   `preparer_donnees.py` et une nouvelle prise.
3. **11** : collection « Examples » en anglais dans le sélecteur de données. Il faudrait la renommer avant la prochaine prise.
4. **21** : deux formulations de voix perfectibles (26,3 s et 37,8 s), une génération chacune si l'intégration le souhaite.
5. **11** : `planifier.py` compte la durée des trajets en temps de page. Quand un panoramique de caméra a lieu en même
   temps, le trajet visible est deux fois plus court. À corriger à la prochaine prise.

## Pour RETEX
- La durée de trajet planifiée (`planifier.py`, `geste()`) n'est pas la durée **visible** : un panoramique ou un zoom
  simultané en masque une partie, et la 11 montrait 1 400 px en 0,35 s alors que 0,7 s étaient prévues. Il faut mesurer
  sur la vidéo rendue (`mesurer_curseur.py`, gabarits multi-échelle à 30 i/s).
- Un geste trop rapide se corrige sans nouvelle prise : ralenti ×1,4-2 des images du trajet, et silence de même durée
  inséré dans la pause de voix qui précède. Tout ce qui suit reste synchrone (`ralentir.py` le vérifie).
- Avec ffmpeg, un segment `trim` d'**une seule image** perd sa durée dans `concat` (2 images perdues, désynchro de
  0,07 s) : pour remplacer une image, utiliser `freezeframes` sur le flux entier.
- Images vides de chargement aux coupes : un test simple les trouve toutes (écart-type de la zone centrale < 8).
