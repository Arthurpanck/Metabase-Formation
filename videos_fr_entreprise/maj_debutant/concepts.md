# concepts — Ralentir les gestes de « Concepts clés de Metabase »
Fichier livré : videos_fr_entreprise/1-debutant/03 - Concepts clés de Metabase - questions, tableaux de bord et collections.mp4  (295,2 s → 338,76 s, soit 4:55 → 5:39 ; 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz, −16,3 LUFS)

## Ce qui a été fait
Nouvelle prise **complète** dans Metabase 0.65.8 en français (compte neuf, `preparer_donnees.py --reset`, Xvfb :99), montée
par `rendu_parallele.py` (recalage `composer.py`). Les scènes gardent les instants de l'original. Une carte de temps
(`projets/metabase-concepts/etirement.py` → `etirement.json`), appliquée par `scenes.js`, étire les passages trop
rapides. Dans un passage étiré : déplacements de 0,6 à 1 s et pause de 0,35 s avant chaque clic (réduite seulement si
elle empiète sur le geste suivant). Zooms, titres de section et durée sont recalculés par le même script.

- **2:30–2:50 (demande principale)** : nouvelle question, Visualiser, Barres, enregistrement dans le tableau de bord,
  ajout de 3 cartes. Il y avait 16 clics en 14 s (jusqu'à 3 clics par seconde dans la fenêtre d'enregistrement) ; ils
  occupent maintenant **32,8 s** (2:51 → 3:24), un geste toutes les 1,2 à 1,5 s. Deux répliques ont été ajoutées :
  - 2:59 « Ici, le nombre de commandes par mois. Je clique sur « Visualiser », puis je choisis « Barres ». »
  - 3:07 « Et je l'enregistre dans le même tableau de bord. »
- **Autres passages trop rapides (règle 7)** : la liste porte les instants de l'ancien fichier, puis le temps ajouté.
  - 0:51–0:56, filtre « Catégorie de produit » : +2 s.
  - 1:04–1:07, défilement puis clic sur le titre de la carte : +1 s.
  - 1:24–1:26, survol des barres puis « Nouveau » : +1 s.
  - 1:45–1:51, Nombre de lignes, regrouper par, Product → Category : +3,5 s.
  - 1:53–1:58, Visualisation, Barres, réglages, Empiler : +3 s.
  - 2:01–2:04, fenêtre d'enregistrement (5 clics en 2,2 s) : +6 s.
  - 2:04–2:08, Sauvegarder, Nouveau, Requête SQL : +1,5 s.
  - 2:56–2:59, Résumer, Moyenne de, Age : +1,5 s.
  - 3:39–3:43, regrouper par Account → Plan : +1,5 s.
  - 4:22–4:36, collection personnelle : couleur, filtre glissé, « Enregistrer en tant que nouvelle question », nom,
    Sauvegarder : +8 s.

  Deux répliques ont été ajoutées pour ces passages :
  - 2:12 « Je choisis où l'enregistrer : ma collection personnelle, puis le « Superbe tableau de bord ». »
  - 5:13 « Je choisis « Enregistrer en tant que nouvelle question », dans ma collection personnelle. »
- **Voix** : les 48 répliques déjà livrées sont **reprises** de la piste son de la version précédente, découpées sur les
  silences, puis recalées. Il n'y a donc aucune régénération. Trois répliques sont déplacées :
  - « Cliquez sur « Visualiser » » tombe au moment du clic ;
  - « L'original reste intact… » est dite une fois revenu au tableau de bord ;
  - « …Gadget et Gizmo » est retardée de 0,8 s.

  Les 4 nouvelles répliques (Clémence, `eleven_v4`, API REST, une génération chacune, 313 caractères) sont calées au
  niveau de parole des autres. Elles sont versionnées dans `projets/metabase-concepts/voix_ralenti/`.
- **Retouche 001 conservée** : « Davantage de ressources dans la description de la vidéo. » reste retirée ; seul
  « À vos tableaux de bord ! » est gardé. Il est maintenant dit juste après la conclusion, au lieu de 5 s plus tard sur
  un écran vide.
- **Fin** : la vidéo s'arrête 1,1 s après le dernier mot (fondu de 0,6 s), sans carte de fin.
- **Fichiers de projet** : `scenes.js` (carte de temps), `scenes_b.js` (défilement de la liste des questions après le
  clic précédent), `scenes_c.js` (dernière ancre à 291 s d'origine) ; `config.json`, `script_fr.json` (instants de la
  vidéo livrée, origine de chaque réplique) ; `etirement*.json`, `anchors_reference.json` et `raw_reference.t0` (prise
  livrée) ; le README du projet.

## Contrôles
- `moteur.js --debug` : TERMINÉ trois fois de suite après `--reset`. Prise : TERMINÉ. Les déplacements restés plus
  courts que prévu sont listés « SERRÉ » ; il en reste 7, des survols courts de 0,2 à 0,6 s, déjà présents avant.
- Images à 1,5–5 i/s :
  - 2:51–3:25, le passage refait ;
  - 2:07–2:27, l'enregistrement et le passage à SQL ;
  - 0:50–0:59, les filtres, zoom compris ;
  - 1:48–2:08, l'éditeur et la visualisation ;
  - 5:00–5:39, la collection personnelle et la fin ;
  - le début et les zooms 2 et 3.

  Chaque étape reste visible au moins 1 s, sans écran blanc ni décalage de coupe (le chargement à 5:01 était déjà là avant).
- Whisper `small` (fr) sur la vidéo livrée : les 48 répliques reprises et les **4 nouvelles** sont reconnues dans
  l'ordre. « Davantage », « description » et « ressources » ne sont plus entendus.
- Volume : −16,3 LUFS intégré, comme la version précédente.
- Glossaire : `glossaire.py verifier … --ecran` (captures `--debug --explore` de la nouvelle prise) donne **0 bloquant**
  avec les 4 nouvelles répliques.

## Écarts connus
- Logo Metabase (correction 9a39e0d) : sans objet, la vidéo n'a ni carte de titre, ni carte de fin, ni logo ; aucun nouveau rendu nécessaire. Branche d'intégration fusionnée.
- La vidéo est plus longue de 43,6 s. Les passages étirés sans réplique nouvelle (filtres, éditeur, Résumer, Plan, ajout
  des 3 cartes) se déroulent avec 1 à 6 s sans voix, gestes calmes à l'écran.
- La version de Metabase passe de 0.65.5 à 0.65.8 (image `mirror.gcr.io` du jour). Je n'ai vu aucune différence à
  l'écran.
- Whisper transcrit « Barres » par « Bar » : c'est la même prononciation.
- Pour refaire la voix, il faut la piste son de la version précédente (commande dans l'en-tête de `etirement.py`).

## Pour RETEX
- Pour ralentir une vidéo déjà livrée sans toucher aux instants des scènes : une carte de temps affine par morceaux
  (`etirement.json`) enveloppe `M` dans `scenes.js` (`Object.create(M)` : `M.page` reste dynamique), et zooms et titres
  passent par la même carte.
- Allonger les gestes selon la pente locale, sans empiéter sur l'action précédente. Pour réduire la pause avant un clic,
  il faut connaître le geste suivant : ses instants sont relevés au `--debug` (`etirement_actions.json`).
- La voix déjà mixée de la vidéo livrée se recale réplique par réplique (silencedetect −42 dB / 0,12 s) : 0 crédit
  ElevenLabs pour les 48 répliques gardées.
- Outils de `outils/` : aucun modifié.
