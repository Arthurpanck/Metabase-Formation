# Audit A3b — 08 « Jointure sur une expression personnalisée dans Metabase »

Fichier livré : `video.mp4`, **67,00 → 67,27 s** (1:07), 1920×1080, 30 i/s, H.264 yuv420p (crf 17), AAC 48 kHz mono,
**−16,0 LUFS** (−16,3 avant). Prise d'origine Metabase 0.65.6.2 (non refilmée). Branche `claude/audit-a3-l2-f2`.

**Verdict : corrigé.** Faux logo de la carte de titre remplacé par le vrai ; trois enchaînements trop rapides rendus
lisibles ; la vidéo finit sur le résultat (« Aperçu : la jointure marche. ») au lieu de « Plutôt cool ! Amusez-vous
bien ! ». Aucune mention de version ni de nouveauté.

## Méthode
- Planches à 2 images/s de toute la vidéo F2, regardées en entier ; Whisper `medium` (fr), mots horodatés.
- Curseur : `vitesse_curseur.py --fps 10` (494 images sur 670 avec curseur trouvé : flou des zooms), puis
  `proposer_ralentis.py --recomposer` avec les clics de `scenes.js` et les 8 zooms de `config.json` exclus ; comme
  le suivi perd le curseur dans les zooms, les passages 7,5-17,5 et 27-32 s ont en plus été relus à 10 i/s.
- Corrections, toutes depuis le fichier `2-intermediaire/08 …` d'origine : `retoucher.py` (`fin_parole`),
  `figer_ralentir.py`, `remplacer_logo.py`, puis +0,4 dB (vidéo copiée). Specs : [`audit/1_fin.json`](audit/1_fin.json),
  [`audit/2_lisibilite.json`](audit/2_lisibilite.json), [`audit/3_logo.json`](audit/3_logo.json).

## Passages relevés et décision (instants F2 → livrés)
| Passage F2 (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 13,95-15,1 | clic « Joindre des données », puis « Sample Database » **0,45 s après**, puis « People » | 267 et 235 px en 0,2-0,3 s, trois clics en 1,1 s | ralentis ×1,67 et ×2,31 + gel 0,3 s sur « People » avant le clic | 1,1 → 1,9 s pour les trois clics (≈ 0,6 puis 1,2 s d’écart), la liste des tables reste lisible ; « Puis Joindre des données. » … « Et People. » au clic ; écart de 0,6 s laissé : la voix décrit le geste |
| 27,07-27,33 | vers la colonne de droite | 253 px en 0,2 s | ralenti ×2,31 | 0,6 s |
| 30,58-30,76 | éditeur → « Terminé » (saut) | 526 px en 0,13 s, pointe 5 160 px/s | trajet recomposé 0,8 s + gel 0,25 s avant le clic | 31,8-32,6 glissé visible, arrêt avant « Terminé » |
| 62,33 | arrêt sur « Aperçu » avant le clic | < 0,4 s | gel 0,3 s | infobulle « Aperçu » lisible |
| 8,1-9,2 ; 10,9-12,05 | « Nouveau » → « Question » ; « Sample Database » → « Accounts » | clics à 1,0-1,1 s, trajets courts | laissés | lisibles, chaque clic nommé par la voix |
| 17,7-22,4 ; 37-41 ; 45-48 | survol des listes de colonnes (Email, Plan, Created At… ; Email, Password, Name) | survols de 0,3-0,5 s par ligne | laissés | la voix dit le but (« une colonne Name : je la prends », « il n'y a qu'un First Name et un Last Name ») |
| 34,1-34,2 (livré) | seul trajet encore marqué par la remesure | 326 px en 0,1 s | laissé | c'est le dézoom de la caméra, pas un geste |

Gain total : +2,44 s.

## Logo
La carte de titre (0-6,8 s, fondu enchaîné 6,2-6,8 s vers l'accueil) portait le faux motif en damier (points pâles
visibles : `..o.. / x...x / ...x. / x...x / ..... / ..x..`). Corrigé par `remplacer_logo.py` (x0 = 104, y0 = 92,
pas 20, r 7) : vrai motif, points pleins **blancs** sur fond bleu, pâles inchangés, comme
`maj_debutant/audit-c/specs/20_logo.json` ; l'opacité suit le fondu (vérifié à 4 i/s de 5 à 7,5 s). Avant / après :
[`audit/logo_avant_apres.png`](audit/logo_avant_apres.png). Pas d'autre logo à points.

## Contrôles
**Demande d'origine** (REFONTE §2, ligne 08) : « couper dès 1:08 » — tenu (F2 coupait à 67,0 s ; la vidéo finit
désormais 0,49 s après « …la jointure marche. », sur le tableau de l'aperçu). « Plutôt cool ! Amusez-vous bien ! » est
retiré : formule d'au revoir en doublon avec la carte « Merci d'avoir regardé ! » de l'habillage, et ton peu adapté à
une formation en entreprise.

**Transcription** (Whisper `small`, vidéo livrée) : 35 morceaux, toutes les répliques F2 sauf les deux retirées,
dans l'ordre, sans doublon ; chaque réplique reste sur son geste.

**Mentions** : aucune version, aucune nouveauté, aucun appel YouTube, aucune URL, aucune offre Cloud, aucun écran
d'administration. L'accueil montre « Exploration IA » dans le menu « Nouveau » : élément normal de l'interface, non
commenté.

**Silences** : le plus long fait 3,0 s (3,6-6,6 s, carte de titre). Aucun tic.

**Format** : 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz mono, −16,0 LUFS. Début sur la carte de titre, voix dès
0,0 s ; fin 0,49 s après la dernière réplique, sans carte de fin.

## Écarts restants
- « Génial ! » après « 1 = 1 » garde le ton enjoué de l'original (clin d'œil à une condition toujours vraie) : laissé.
- Les transitions de zoom de l'original sont rapides (≈ 0,5 s, avec flou de mouvement) : mouvements de caméra,
  laissés.

## ElevenLabs
Aucune génération (0 caractère).
