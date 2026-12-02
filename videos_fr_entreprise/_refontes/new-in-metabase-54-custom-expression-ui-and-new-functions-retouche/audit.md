# Audit A3b — 04 « Éditeur de colonne calculée Metabase : fonctions et autocomplétion »

Fichier livré : `video.mp4`, **59,90 → 57,37 s** (0:57), 1920×1080, 30 i/s, H.264 yuv420p (crf 17), AAC 48 kHz mono,
**−16,0 LUFS** (−16,5 avant). Prise d'origine Metabase 0.65.6.1 (non refilmée). Branche `claude/audit-a3-l2-f2`.

**Verdict : corrigé.** Fin raccourcie (la formule de politesse sur image fixe est retirée), trois passages trop rapides
rendus lisibles ; aucune mention de version ni de nouveauté dans la voix ni à l'image ; pas de logo à points.

## Méthode
- Planches à 2 images/s de toute la vidéo (F2, 59,9 s), regardées en entier ; Whisper `medium` (fr) mots horodatés.
- Curseur : `outils/analyse/vitesse_curseur.py --fps 10`, puis bandes à 10 et 30 images/s sur chaque passage marqué.
  Les instants du scénario (`scenes.js`) sont décalés d'≈ 1,4 s par rapport à la vidéo (recalage `composer.py`) :
  les passages ont été relevés sur l'image, pas sur le scénario.
- Corrections : `retoucher.py` (`fin_parole`) sur le fichier `2-intermediaire/04 …` d'origine (une seule génération
  au lieu de repartir du fichier F2), puis `figer_ralentir.py` (l'image mène, la voix est décalée dans les blancs,
  jamais ralentie), puis +0,6 dB sur le son (vidéo copiée). Specs : [`audit/1_fin.json`](audit/1_fin.json),
  [`audit/2_lisibilite.json`](audit/2_lisibilite.json).

## Passages relevés et décision (instants du fichier F2)
| Passage (s) | Geste | Avant | Décision | Après (fichier livré) |
|---|---|---|---|---|
| 22,2-22,4 | clic « Combiner des colonnes », le panneau s'ouvre et le curseur balaie aussitôt les deux listes | panneau lisible 0 s avant le balayage | gel 0,4 s à l'ouverture du panneau | panneau immobile 22,3-22,7 |
| 23,85-24,23 | trajet « Abonnés » → « Terminé », puis clic | 370 px en 0,3 s, arrêt 0,06 s avant le clic | ralenti ×2 + gel 0,35 s avant le clic | trajet 24,4-24,9, arrêt 0,4 s, clic à 25,3 ; « …puis sur Terminé » dit pendant le trajet |
| 29,6-31,0 | défilement du « Navigateur de fonctions » (532 px en 0,3 s à l'entrée, liste qui défile par sauts de 0,1 s) | noms de fonctions illisibles | ralenti ×1,5 | 30,6-32,7 : chaque groupe reste ≥ 0,2 s, la liste se suit |
| 8,3-8,9 | vers le bouton de formatage | 645 px en 0,6 s (zoom ×1,8) | laissé | 0,6 s puis 3 s de survol (infobulle « Auto-format ») avant le clic |
| 16,9-17,6 ; 39,9-41,1 | mouvements de caméra (zooms) | — | laissé | ce ne sont pas des gestes |
| 38,0-38,4 | survol date → datetime → integer → text | 308 px en 0,4 s, zoomé | laissé | chaque fonction est nommée par la voix pendant le survol |

Gain total : +1,77 s. Aucun mot coupé ; chaque morceau de voix suivant est décalé de +0,40 à +1,77 s (plan
`figer_ralentir.py --essai`).

## Logo
Pas de carte de titre ni de carte de fin dans la partie gardée : la vidéo s'ouvre sur l'éditeur de requête. Le seul
logo est celui de l'interface Metabase (barre du haut), réel. Rien à corriger.

## Contrôles
**Demande d'origine** (REFONTE §2, ligne 04) :
- « renommer Éditeur de colonne calculée » : tenu dans la fiche (titre, miniature, description, F2) ; la voix garde
  « éditeur d'expressions personnalisées » et « colonne personnalisée », les termes de l'interface.
- « fin blanche trop longue dès 1:00 » : tenu. F2 coupait à 59,9 s ; il restait 5,4 s d'image fixe dézoomée avec
  « Génial, non ? Essayez ! À bientôt ! ». Coupé : la vidéo finit 0,51 s après « Et voilà nos abonnés convertis en
  texte. », sur le résultat. La formule d'au revoir ferait doublon avec la carte « Merci d'avoir regardé ! » de
  l'habillage.

**Transcription** (Whisper `medium`, F2 → `small`, livrée) : 24 répliques dans l'ordre, aucune perdue ni doublée.
Ouverture « Voici l'éditeur d'expressions personnalisées. » (la phrase « Metabase 54 améliore… » de `script_fr.json`
n'est plus dans la vidéo) ; « Le navigateur de fonctions propose plein de fonctions à explorer » (pas « nouvelles »).

**Mentions** : aucune version, aucune nouveauté, aucun appel YouTube, aucune URL, aucune offre Cloud, aucun écran
d'administration (vérifié sur la voix et sur les planches).

**Silences** : le plus long fait 2,9 s (32,0-34,9 s, navigateur de fonctions ouvert pendant le dézoom). Aucun tic.

**Format** : 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz mono, −16,0 LUFS. Début sur la première image utile
(éditeur de requête, voix dès 0,0 s) ; fin 0,51 s après la dernière réplique (55,07 → 56,86 s fin de parole, fichier
57,37 s), sans miniature ni carte de fin.

## Écarts restants
- « Tab » est entendu « table » par Whisper (prononciation d'origine, à l'oreille on entend bien « tab »).
- Le panneau « Combiner des colonnes » reste ouvert ≈ 2,6 s en tout : suffisant pour voir les deux listes, pas pour
  tout lire ; la voix ne détaille pas les listes (« cliquez sur Combiner des colonnes, puis sur Terminé »).

## ElevenLabs
Aucune génération (0 caractère).
