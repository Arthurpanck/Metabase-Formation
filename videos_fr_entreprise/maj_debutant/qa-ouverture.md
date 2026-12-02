# qa-ouverture — QA indépendante de la vidéo d'ouverture « Metabase en 3 minutes »
Fichier livré : videos_fr_entreprise/1-debutant/01 - Metabase en 3 minutes - des données au tableau de bord partagé.mp4
(**193,9 s → 182,3 s** (3 min 14 → 3 min 02), 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz, −16,0 LUFS, crête −1,5 dBFS).
Même place, même nom. Projet `projets/metabase-en-3-minutes` (prise 5). Branche `claude/debutant-qa-ouverture`.

Méthode : examen complet **avant** lecture de `ouverture.md` — planches à 2 i/s de toute la vidéo (20 planches), images
pleine résolution aux moments clés, relevés à 10 i/s des gestes douteux, transcription Whisper `medium` complète,
`silencedetect`, mouvement image par image (`qa-ouverture/mouvement.py`). Le rapport S1 lu ensuite confirmait les mêmes
écarts (silences pendant les suites de clics, 3 min 14).

## Constats (instants de la vidéo d'avant) et décisions

| # | Instant (avant) | Constat | Gravité | Correction | Après |
|---|---|---|---|---|---|
| 1 | 48,1 → 55,0 | **6,8 s sans voix** : « Créer », « Sélectionner ce tableau de bord », « Sauvegarder » | majeur (rythme, règle 7) | nouvelle réplique 9 « Je le crée, je le sélectionne… et j'enregistre. », chaque clic sur son mot | 45,0 → 49,0 dit |
| 2 | 122,9 → 131,5 | **8,7 s sans voix** : colonne du filtre, Created At, « Connexion automatique », Terminé | majeur | réplique 18 scindée + nouvelle réplique 23 « … sur la colonne Created At… » ; « relié aux deux graphiques… » tombe sur « Connexion automatique » ; zoom ×1,3 ajouté (notification minuscule en bas à gauche) | plus de silence > 2,6 s |
| 3 | 83,4 → 88,1 | 4,7 s sans voix : « Supérieur à », 100, « Ajouter un filtre » | moyen | nouvelle réplique 15 « « Supérieur à » 100… et j'ajoute le filtre. » | dit |
| 4 | 74,9 → 75,3 | **deux clics en 0,3 s** (bouton de jointure puis « Sample Database ») ; cause : `scenes.js` posait l'ancre `joindre + 0,4` APRÈS un clic visé à `joindre + 0,7` → composer comprimait le geste | majeur (règle 7) | geste à part `sdb3` (≥ 1,3 s après la jointure), ancre corrigée | 1,2 s entre les deux clics (relevé 5 i/s) |
| 5 | 75,5 → 77,8 | 2,3 s d'image figée puis 3,6 s de silence avant « People » | moyen | même correction ; « People. » (fin de la réplique 11, scindée à sa pause) posé sur le clic | — |
| 6 | 36,4 → 39,5 | 4,5 s muets dont un clic « Terminé » inutile (le panneau des types peut rester ouvert) | moyen | clic supprimé : « Sauvegarder » suit la courbe | −2,1 s |
| 7 | 90,4 → 96,6 | « par État : State » dit 3 s avant le clic State | mineur (synchro) | réplique 13 scindée : « State. » tombe sur le clic | pause de 4,5 s **dans** la phrase, pendant les 3 clics annoncés (gardée) |
| 8 | 146,7 → 151,8 | « catégorie de produit » dit avant les clics Catégorie / Product / Category, puis 4 s muettes | mineur | réplique 22 scindée : « catégorie de produit. » sur les clics | 3,5 s avant « Au Texas… » (chargement + survol) |
| 9 | toute la vidéo | Durée 3 min 14 pour une cible ≈ 3 min | moyen | replanification sur la nouvelle voix (`planifier.py --clips`, puis `--voix --replanifier`) avec les durées réelles mesurées sur la prise 4 | **3 min 02** |
| 10 | 0 → 7,7 | Logo de la carte de titre | — | conforme (`..o.. / xooox / xxoxx / xoxox / xooox / ..o..`, sans damier), vérifié en pleine résolution | inchangé |
| 11 | 0,4 | Accroche : voix dès 0,4 s sur la carte de titre animée, quatre étapes qui apparaissent sur les mots | — | bonne, gardée | inchangé |
| 12 | 192,8 → 193,9 | Fin 1,1 s après le dernier mot, tableau de bord entier, pas de carte de fin | — | conforme | 181,2 → 182,3 |
| 13 | voix | Naturelle, enthousiaste ; aucune mention de version, de nouveauté ni de YouTube (transcription) | — | — | — |

Points vérifiés et laissés (non corrigeables ou sans gain net) :
- **Libellés anglais de Metabase 0.65.8** visibles : « To » / « Subject » / « AM PM » / « HH:MM » du panneau d'abonnement,
  infobulle « Part », pastilles « … is TX » / « … is Gizmo », dates de la sélection à la souris (« Nov. 1, 2027, 12:00 AM »),
  description de colonne « The total billed amount. » au survol de Total (≈ 0,5 s), noms de tables et colonnes de la base
  d'exemple. Non traduits par Metabase : à laisser (déjà signalé par S1).
- Courtes images de chargement réelles (« Chargement… », « On fait de la science… », 0,3 à 0,5 s) après Sample Database,
  Orders, Visualiser, Voir ces enregistrements ; carte grise ≈ 0,5 s au retour sur le tableau de bord. Ce sont les vrais
  temps de Metabase, raccourcis au montage ; aucun n'est plus long qu'une demi-seconde.
- Survol de « Intégrer » (≈ 0,2 s) sur le trajet vers « Exporter en PDF » ; le curseur s'éloigne de « Nouveau » puis y revient
  avant le menu (repos du curseur pendant « Deuxième question… »). Lisible, laissé.
- Whisper entend « Venti les parts » pour « Ventiler par… », « Notre file rouge », « je me sélectionne » (medium ; `small`
  entend bien « je le sélectionne ») : homophones / erreurs de reconnaissance, rien régénéré.

## Ce qui a été fait
- **Voix : aucune réplique existante régénérée.** Les 28 répliques ont été découpées dans la piste de la vidéo livrée
  (`qa-ouverture/extraire_clips.py`, bornes mesurées sur l'énergie : Whisper étire les fins de mots), dont 4 scindées à une
  pause naturelle de la prise : 11 « … les clients : » / « People. », 13 « … par État : » / « State. », 18 « … un filtre de
  date, » / « relié aux deux graphiques… », 22 « … « Ventiler par… », » / « catégorie de produit. ».
- **3 nouvelles répliques** Clémence (`eleven_v4`, voix `i21CEl4V2LyRfaESBSjO`, API REST, une génération chacune, la 9 testée
  seule avant les deux autres, aucune relancée ; 115 caractères), mises au niveau des autres (−22,5 → −16 LUFS) :
  - 9 : « Je le crée, je le sélectionne… et j'enregistre. »
  - 15 : « « Supérieur à » 100… et j'ajoute le filtre. » (lu « Supérieur à cent… et j'ajoute le filtre. »)
  - 23 : « … sur la colonne Created At… »
- **Nouvelle prise complète** (prise 5, Metabase 0.65.8 fr, compte neuf + `preparer_donnees.py --reset`, Xvfb 2400×1488),
  `TERMINÉ`, retard max 1,26 s (profil de recalage identique à la prise 4 : 65 attentes de chargement compressées, ≈ 33 s).
  `scenes.js` : jointure en deux gestes (`sdb3`), plus de « Terminé » après la courbe. `planifier.py` : gestes accrochés aux
  35 répliques (Créer / Sélectionner / Sauvegarder, Supérieur à / Ajouter un filtre, colonne / Created At / Connexion
  automatique, State, Product), option `--marge`. Durées minimales entre gestes : `ecarts_v5.json` (durée réelle de la prise 4
  quand elle vaut ≤ 2 s — enchaînement de clics ; sinon minimum nominal + 0,3 s : les écarts plus longs étaient dictés par la
  voix, pas par Metabase, le retard revenant à la ligne de base après chaque geste).
- **Zooms** recalculés depuis `temps.json` (`zooms.py`, mêmes règles que S1) + 1 nouveau : connexion du filtre de date,
  ×1,3, point fixe (486, 395) px CSS (un premier essai à ×1,6 coupait le haut de la liste des colonnes, qui s'ouvre vers le
  haut, et le début de la notification : corrigé et vérifié).
- **Défaut trouvé au contrôle et corrigé** : la scission 18 laissait l'explosion du [t] final de « date » (centroïde 7 kHz)
  au début du clip suivant, 1,3 s plus loin (Whisper l'entendait « At ») ; recoupe à 121,47 s, audio réassemblé et remuxé
  sans réencoder l'image (mêmes instants, la prise reste valable).
- `sous_titres_fr.json` régénéré (43 cartons, `sous_titres.py`, 0 bloquant) ; README du projet mis à jour.

## Contrôles
- Glossaire : `glossaire.py verifier` (glossaire 0.65.8 + 835 libellés capturés par `--debug --explore` de la nouvelle
  scène) : **0 bloquant** sur `script_fr.json` avant génération, et sur `sous_titres_fr.json` ; le vérificateur signale bien
  un faux libellé de test (« Supérieur strict »).
- Transcription Whisper `medium` de la vidéo finale : **35 répliques reconnues, dans l'ordre**, de 0,0 à 180,8 s ; les
  3 nouvelles reconnues (« Je le crée, je le sélectionne et j'enregistre », « supérieur à 100, et j'ajoute le filtre », « sur
  la colonne Created At ») ; aucune mention de version, nouveauté ou YouTube.
- Images : planches à 2 i/s de toute la nouvelle vidéo ; pleine résolution sur la jointure, le zoom du filtre, la fin ;
  relevés 5 i/s de la jointure (1,2 s entre les clics) et du redimensionnement (glissements continus) ; raccords des
  4 segments du rendu parallèle sans saut (écart image 0,05).
- Silences ≥ 2 s : avant 13 (54,6 s cumulées, max 8,7 s) → après 9 (28,7 s, max 4,5 s, tous pendant des clics annoncés
  par la phrase en cours ou un glissement).
- Format : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz, −16,0 LUFS intégré, 182,26 s ; fin 1,1 s après « À vous de jouer ! ».

## Écarts connus
- Libellés anglais non traduits par Metabase 0.65.8 (liste plus haut), comme dans les autres vidéos.
- `storyboard.json` du projet est resté celui de S1 (28 phrases) : il ne sert qu'au contrôle des libellés cités.
- Deux pauses de 3,5 à 4,5 s restent **au milieu d'une phrase** (« les clients : … People. », « par État : … State. ») :
  elles laissent voir 2 à 3 clics chacune ; les remplir aurait demandé de nouvelles phrases redondantes.

## Pour RETEX
- Réutiliser la voix d'une vidéo livrée sans régénérer : découper la piste finale (bornes sur l'énergie, pas sur Whisper),
  scinder une réplique à une pause naturelle pour poser chaque morceau sur son geste. Vérifier la scission au spectre :
  une consonne finale (explosion 4-8 kHz) peut rester dans le morceau suivant.
- Mots de la voix assemblée = mots de chaque clip + instant de pose (l'assembleur pose exactement à `t − 0,06`) : plus
  fiable que Whisper sur la piste entière, qui décale de 1,5 s un mot isolé après un silence (« State. »).
- `--ecarts` relevés sur une prise bien recalée surestiment les besoins (ils incluent l'attente de la voix) : ne garder que
  les écarts ≤ 2 s (enchaînements de clics) ; −11,6 s sans gestes plus rapides.
- Zoom à point fixe sur un menu qui s'ouvre vers le haut : vérifier aussi que le haut du menu reste dans le cadre.
