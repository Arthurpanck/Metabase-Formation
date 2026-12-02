# Audit A3b — « Fonction if dans Metabase : conditions, case et le raccourci » (L2)

Fichier livré : `videos_fr_entreprise/_refontes/fonction-if-et-case/video.mp4`, **112,67 → 147,27 s** (2:27),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, **−16,5 LUFS**.
Branche `claude/audit-a3-l2-f2`. Metabase 0.65.8 (fr, édition libre). Projet de la prise : `projets/fonction-if-et-case-raccourci/`.

**Verdict : corrigé et complété.** Le passage demandé (« montrer **en quoi** c'est un raccourci, avec un second
exemple ») est ajouté par une vraie prise : la règle Grande / Moyenne / Petite est réécrite avec des **if imbriqués**
(comme des SI imbriqués d'Excel) et donne exactement la même colonne que le **if unique** à conditions enchaînées ;
une carte « Le raccourci » met les deux formules l'une sous l'autre. « case » est prononcé à l'anglaise partout.

## Ce qui a été fait
1. **Prise** (compte neuf, `preparer_donnees.py --reset`) du projet `fonction-if-et-case-raccourci` : scénario L2
   inchangé jusqu'à 103 s, puis (104-123 s) « + » d'une 4ᵉ colonne personnalisée, frappe de
   `if([Total] >= 100, "Grande", if([Total] >= 50, "Moyenne", "Petite"))` (zoom ×1,5), survol du second if et de
   la place du « sinon », nom « Taille (if imbriqués) », « Terminé », aperçu, survol des cellules des deux colonnes
   (Taille de la commande / Taille (if imbriqués)) ; carte « Le raccourci » (123,7-135,5 s), carte « En résumé ».
   Test `--debug --explore` avant la prise ; captures d'écran utilisées pour le glossaire.
2. **Montage** : rendu `rendu_parallele.py` de la prise. La prise montrait un éditeur de formule vide (gris)
   1,6 s à 23,0-24,6 s, pendant « La formule commence par if » (chargement ralenti par la charge de la machine).
   Les deux prises étant identiques image pour image ailleurs (écart moyen ≤ 0,25 niveau de gris sur 0-102 s), la
   vidéo est **reprise de la livraison L2 de 0 à 102,5 s** (image 3075, écart nul au raccord) et de la nouvelle prise
   ensuite. Le son est continu (piste unique).
3. **Voix** : répliques 01-16 = son de la vidéo L2 (mêmes instants) ; 6 nouvelles répliques (ci-dessous) au niveau
   de la parole voisine (`audit/voix.py`) ; réplique « En résumé » (clip L2) déplacée à 135,9 s, sur sa carte.
4. **Lisibilité** (`figer_ralentir.py`, `audit/spec_lisibilite.json`), voir le tableau.

Nouvelles répliques (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST, une génération chacune, aucune relance,
**6 générations, 454 caractères**) :
| t | Texte |
|---|---|
| 103,2 | Pourquoi est-ce un raccourci ? Écrivons la même règle à l'ancienne : un if dans un autre if, comme des SI imbriqués. |
| 110,9 | Le second if prend la place du sinon du premier. |
| 114,4 | Je la nomme, puis « Terminé ». |
| 117,6 | Résultat : exactement les mêmes tailles que la colonne précédente, ligne par ligne. |
| 123,8 | Voilà le raccourci : avec un seul if, les conditions se suivent. Une seule fonction, moins de parenthèses, et le même résultat. |
| 132,3 | Et plus il y a de conditions, plus le gain est grand. |

Glossaire : `glossaire.py verifier … --ecran` sur les captures de la prise : **0 bloquant** (« sinon » entre
guillemets était pris pour un libellé : guillemets retirés). Les instants ci-dessus sont ceux d'avant les ralentis
(+0,2 à +2,7 s après 114 s).

## Passages relevés (règle 7) — passage nouveau, curseur à 10 i/s
| Passage (avant) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 114,2-114,6 | vers le champ du nom | 464 px en 0,4 s (pointe 2 450 px/s) | ralenti ×2 + arrêt 0,3 s | 462 px en 0,7 s |
| 116,2-116,47 | vers « Terminé » | ≈ 800 px en 0,3 s | ralenti ×3 + arrêt 0,35 s sur le bouton | « Terminé » dit pendant l'arrêt |
| 117,0-117,1 | de « Terminé » vers « Actualiser » (saut de recalage) | 284 px en **0,1 s** | trajet recomposé 0,75 s (`fond: t0`) + arrêt 0,4 s sur « Actualiser » | 380 px en 0,6-0,75 s |
Restent : 118,0-118,2 (sortie, 394 px en 0,2 s) = mouvement de caméra de la sortie du zoom ; petits trajets
(≤ 285 px, 0,3-0,5 s) dans la formule et entre cellules voisines, chacun suivi d'un arrêt ≥ 0,5 s. La partie 0-102,5 s
est celle de L2 (déjà vérifiée par sa QA), revue sur les planches.

## « case » prononcé à l'anglaise
Les 5 occurrences (42,3 « if ou case ? », 45,8 et 50,0 « la fonction case… avec case », 56,2 « Statut avec case »,
65,8 « un autre nom de case ») : Whisper `medium` français écrit « CASE » à chaque fois ; Whisper `medium` **en mode
anglais** sur chaque extrait entend « case » (3 fois) et « Keis » (2 fois), c'est-à-dire /keɪs/, jamais « caisse »
ni « kaz ». Les nouvelles répliques ne contiennent pas « case ». Une écoute humaine reste conseillée.

## Logo
Détecteur `logos.py` à 2 i/s : aucune grille de points (les cartes n'ont pas de logo ; celui de la barre de Metabase
est le vrai, trop petit pour le détecteur).

## Contrôles
- **Vidéo en entier** : planches à 2 i/s (0-148 s) regardées ; 10 i/s sur 116-120 s après correction.
- **Transcription** (Whisper `medium`) : toutes les répliques, dans l'ordre ; « SI un briquet » = « SI imbriqués »
  (homophone, déjà dans L2) ; « MOIENNE » = « Moyenne ».
- **Demande** (REFONTE §2, ligne 05) : 3 premières secondes propres (ouverture sur l'éditeur, voix à 0,3 s) ;
  « case » à l'anglaise ; **en quoi c'est un raccourci** : alias plus court de case (partie 2, carte « La même
  fonction ») et un seul if au lieu de if imbriqués (second exemple, prise réelle, même résultat montré cellule par
  cellule) ; vidéo plus longue (2:27).
- **Mentions** : aucune version, nouveauté, YouTube, URL, offre Cloud, administration ; aucun « Merci d'avoir
  regardé » ; aucun renvoi vers une autre vidéo.
- **Silences** : plus long blanc 4,3 s (80,2-84,6 s, frappe de la formule à deux conditions). **Tics** (`clics.py`) : 0.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; −16,5 LUFS. Fin 0,42 s après la dernière parole
  (« …à la fin. » 146,85 s), sans carte de fin.

## Écarts restants
- Le prérequis « Colonnes personnalisées Metabase… » (n° 03) disparaît avec la fusion R1 : à recalculer à l'intégration.
- Bulles d'aide de l'autocomplétion pendant la frappe (comme en L2) ; formats de nombres et de dates de Metabase.

## ElevenLabs
6 générations, 454 caractères.
