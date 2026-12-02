# Audit A3 (F2) — n° 07 « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données »

Fichier : `videos_fr_entreprise/_refontes/from-xlookup-to-database-joins-retouche/video.mp4`, remplacé à la même place.
Durée : **201,03 → 204,80 s** (3:21 → 3:25). Format : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`),
AAC 48 kHz mono, −16,3 LUFS. Pas de miniature, pas de carte de fin (habillage à l'intégration). Copie de l'avant :
`travail/a3/f2b/av/07_avant.mp4`. Les instants « avant » sont ceux du fichier livré par F2, les instants « après » ceux
du fichier livré ici.

**Verdict : corrigé.** La demande est remplie et la nouvelle réplique est bonne. Il n'y a ni carte de titre, ni carte
de section, ni logo à points. Le passage dans l'éditeur Metabase (2:01-2:22) allait trop vite (trois traversées de
l'écran en 0,2-0,4 s, deux clics à 0,5 s d'écart) : il est ralenti proprement, sans nouvelle prise.

## Demande d'origine et vérification

| Demande (REFONTE §2) | Vérification | Résultat |
|---|---|---|
| 0:34 « bot par commande ? » incompréhensible : réécrire / reprononcer | Whisper `medium` : « On veut le total de chaque commande. » (34,36-36,84 s). Il ne reste rien de l'ancienne prise : silence numérique de 33,40 à 34,24 s et de 36,40 à 36,95 s, pas de souffle (enveloppe à 5 ms). Le début de la voix monte en 25 ms, comme une attaque naturelle, sans clic. Raccord : « …en quantité variable. » finit à 33,35 s (0,9 s de pause), et « Le résultat ? » commence 0,55 s après la fin. Niveau : réplique −16,9 LUFS, voisines −17,1 et −14,4 LUFS. À l'image, les feuilles Commandes et Produits sont à l'écran et la feuille « Totaux des commandes » arrive à 38 s, sur « Le résultat ? Une autre feuille, comme celle-ci. » : le sens se suit. | conforme |
| renommer « Comprendre ce qu'est une jointure » | `fiche.json` : titre « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données » (70 car.). La vidéo n'affiche aucun titre. | conforme |
| couper dès 3:21 | Dernière parole « …dans Excel ou Google Sheets. » : fin de son à 200,48 s avant, à 204,25 s après. Fin du fichier 0,55 s plus tard, sur l'animation « RECHERCHEV ≈ JOINTURE », sans fondu ni écran YouTube. Whisper n'entend rien de la suite (« Pour aller plus loin… », « Merci d'avoir regardé… »). | conforme |

## Passages relevés (règle 7)

Méthode : gestes listés depuis `scenes.js` (faux moteur `maj_debutant/audit-a/mesure/gestes.js` ; les instants du
scénario sont ceux de la vidéo, sans décalage), curseur suivi à 10 i/s sur 118-175 s (`outils/analyse/vitesse_curseur.py`),
propositions de `outils/analyse/proposer_ralentis.py --recomposer`, puis vérification à 30 i/s sur des planches. Je n'ai
gardé que les gestes réellement trop rapides. Correction faite avec `outils/montage/figer_ralentir.py` (spec :
`travail/a3/f2b/spec07.json`). Pour un trajet recomposé, le vrai curseur glisse sur l'image nettoyée, avec accélération
et freinage. La voix d'origine est découpée aux silences et reposée.

| Passage (avant) | Geste | Mesure avant | Décision | Mesure après |
|---|---|---|---|---|
| 122,2-122,8 s | « test » puis « Produits » dans le sélecteur de tables : deux clics à 0,5 s d'écart | liste Commandes / Produits visible 0,4 s | image figée 0,5 s sur la liste ouverte, curseur sur « Produits » | liste lisible 0,9 s (122,4-123,3 s) |
| 125,95-126,52 s | vers la colonne « ID produit » (Commandes) | 748 px en 0,57 s, pointe 2 989 px/s | trajet recomposé 0,88 s + arrêt 0,2 s avant le clic | 744 px, pointe 1 657 px/s |
| 130,88-131,18 s | vers « Colonne personnalisée » | 756 px en 0,3 s, pointe 4 999 px/s (traversée) | trajet recomposé 0,88 s | 751 px, pointe 1 657 px/s |
| 133,07-133,53 s | vers « Produits → ID produit → Prix » (autocomplétion) | 501 px en 0,4 s, pointe 2 477 px/s | ralenti ×2 | 504 px en 0,7 s (720 px/s) |
| 137,43-137,63 s | après « Total », vers « Terminé » | ≈ 555 px en 0,2 s (relevé à 30 i/s) | trajet recomposé 0,7 s | 556 px en 0,6 s (927 px/s) |
| 137,98-138,28 s | de « Terminé » vers « Visualiser », clic 0,7 s après « Terminé », avant la voix | 660 px en 0,3 s, pointe 4 186 px/s ; « On clique sur Visualiser » commençait 0,1 s **après** le clic | trajet recomposé 0,91 s + image figée 0,6 s, curseur arrêté sur « Visualiser » | 736 px, pointe 1 693 px/s ; « Visualiser » est dit à 142,14 s, clic à 142,26 s |

Vérifié sans changement (lisible, ou geste décrit par la voix à mesure) : « Joindre des données » (curseur posé dessus
1,2 s avant le clic), 127,2-127,7 s (287 px en 0,5 s vers le 2ᵉ « ID produit »), 136,2-136,6 s (288 px en 0,4 s, champ
du nom), puis la partie SQL : surlignages animés, sans geste du curseur.

Images à 10 i/s de chaque passage recomposé (`travail/a3/f2b/z07/`) : un seul curseur, mouvement continu, sans traînée.
Le bouton « Visualiser » reste foncé (survol) pendant l'arrêt.

## Logo
Le détecteur `maj_debutant/qa-globale/logos.py` (2 i/s) ne trouve aucune grille de points sur toute la vidéo. Cette vidéo
n'a ni carte de titre ni carte récapitulative (animations RECHERCHEV / RECHERCHEX), et Metabase y est filmé sans logo
dans le champ. Rien à corriger.

## Contrôles
- **Transcription** Whisper `medium` (avant) et `small` (après), mots horodatés : les 95 répliques sont là, dans l'ordre.
  Sur 118-150 s (après) : « …les deux tables à joindre, commandes et produits. À droite, la condition. On compare leur
  colonne ID produit. Puis une colonne personnalisée. Le prix fois la quantité, nommé Total. On clique sur Visualiser.
  Même résultat… ». Whisper écrit « métabases » et « idée produit » (homophones).
- **LUFS** : −16,3 avant et après (ebur128). Pistes image 204,77 s, son 204,80 s.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono.
- **Début / fin** : voix dès 0,63 s, sur l'apparition des icônes. Fin 0,55 s après la dernière parole, sur l'animation
  RECHERCHEV ≈ JOINTURE, sans fondu, sans carte « Merci », sans « Merci d'avoir regardé » dit.
- **Mentions interdites** : aucune version, « nouveau » ni « nouveauté », aucune mention de YouTube, d'URL (ni dite, ni
  montrée : le fil d'Ariane montre « test / Commandes », jamais une adresse), d'offre Cloud ni d'administration.
  Aucun renvoi vers une autre vidéo dans la voix : celui vers le site de Metabase est parti avec la coupe F2.
- **Silences** : le plus long blanc dure 3,5 s (1:31,7-1:35,2, animation des tables vers le schéma de jointure). Aucun
  blanc de plus de 6 s.
- **Tics** (`qa-globale/clics.py`) : aucun, ni avant ni après.
- **Terminologie** : je n'ai généré aucune nouvelle voix. Les libellés dits (« Joindre des données », « Colonne
  personnalisée », « Visualiser », « ID produit ») sont à l'écran.
- **ElevenLabs** : 0 caractère.

## Écarts restants
- **Prérequis de la fiche** : « Colonnes personnalisées Metabase : texte, dates, calculs, conditions » (Intermédiaire,
  n° 03) disparaît avec la fusion 02 + 03 (R1). Il faut recalculer ce prérequis à l'intégration, avec le titre de R1.
- Détail : la base filmée s'appelle « test » (fil d'Ariane « test / Commandes », sélecteur de tables). C'est un nom de
  donnée, la voix ne le cite pas.
- Détail : les trajets recomposés sont droits (le trajet d'origine était presque droit).
