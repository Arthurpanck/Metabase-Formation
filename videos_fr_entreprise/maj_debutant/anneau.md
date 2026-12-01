# anneau — Graphique en anneau en horizontal
Fichier livré : videos_fr_entreprise/1-debutant/11 - Graphique en anneau dans Metabase en moins de 45 secondes.mp4  (40,05 s → 39,8 s, 1080×1920 → 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz)

## Ce qui a été fait
- **Nouvelle prise intégrale en paysage**, Metabase **0.65.8** (image `mirror.gcr.io/metabase/metabase:latest` du jour), compte
  neuf + `preparer_donnees.py --reset`, géométrie de la série (kpi-cards / 077) : viewport 1520×786 CSS, dpr 1,5789,
  fenêtre 1611 px sur le fond bleu `#4F9CE2`, thème clair. Même démonstration que le short : « Nouveau » → « Question » →
  « Nos analyses » → modèle « Commandes » → Somme de Ventes par Région → « Visualiser » → « Visualisation » → « Camembert »
  → roue dentée → « … » de la mesure → style « Devise », unité « Euro », 0 décimale → « Affichage » → « Afficher les
  libellés » → survol de la part Ouest (infobulle tenue jusqu'à la fin).
- **Tempo recalé sur une nouvelle voix** (règle 7) : `planifier.py` (projet) pose chaque clic sur un mot de la voix,
  ≥ 1,3 s entre deux clics (1,4-1,8 s après un chargement), trajet du curseur 0,7-0,9 s, arrêt 0,4 s avant chaque clic ;
  jamais deux actions sans voix ou arrêt entre elles. La vidéo reste sous 45 s (39,8 s, titre compris).
- **Zooms ×1,6 à point fixe** sans bande de fond : menu « Nouveau », panoramique vers le sélecteur de données et
  « Résumer », puis vers « Visualiser » ; types de graphique ; réglages du camembert jusqu'à « Afficher les libellés » ;
  dézoom avant le survol final.
- **Carte titre** horizontale (`carte_intro.py`) : titre à gauche, anneau réel de la prise à droite (0-3,75 s, fondu 0,4 s).
  Pas de fondu ni de carte de fin : arrêt 1 s après le dernier mot.
- **Répliques** (Clémence, `eleven_v4`, API REST, 12 générations en une prise chacune, réplique 1 testée seule d'abord ;
  ≈ 500 caractères) — celles du short, découpées une action par proposition, « À bientôt ! » retiré :
  1. « Un graphique en anneau en moins de 45 secondes. » (0,3 s)
  2. « Cliquez sur « Nouveau », puis sur « Question ». » (3,75 s)
  3. « Dans « Nos analyses », prenez le modèle « Commandes ». » (6,74 s)
  4. « Dans « Résumer », choisissez la somme des « Ventes », » (10,0 s)
  5. « regroupée par « Région », puis cliquez sur « Visualiser ». » (14,3 s)
  6. « En bas, cliquez sur « Visualisation », puis sur « Camembert ». » (18,29 s)
  7. « Ouvrez les réglages avec la roue dentée. » (22,42 s)
  8. « Pour « Somme de Ventes », choisissez le style « Devise », » (24,87 s)
  9. « puis l'unité « Euro », » (28,43 s)
  10. « et zéro décimale. » (31,47 s)
  11. « Dans « Affichage », activez « Afficher les libellés ». » (33,14 s)
  12. « Et voilà un joli graphique en anneau ! » (36,67 s)
- Projet `projets/how-to-build-a-donut-chart-in-less-than-45-seconds/` : `config.json`, `scenes.js`, `script_fr.json`,
  `timeline.json`, `planifier.py`, `mots_voix.json`, `carte_intro.py`, `intro_fr.png`, `anchors_reference.json`,
  `raw_reference.t0`, `README.md` réécrits pour le paysage ; la version verticale est archivée dans `vertical/`
  (`git mv`, chemin des polices de `vertical/carte_intro.py` corrigé).

## Contrôles
- Test à vide `--debug --explore` jusqu'à TERMINÉ (60 captures regardées) ; prise : TERMINÉ, un seul retard de 0,42 s.
- Images de la vidéo livrée regardées à 45 instants (deux rendus) : carte titre, chaque clic (curseur arrêté sur la bonne
  cible au moment du mot), menus lisibles dans les zooms, « Visualiser » dans le cadre, aucune bande de fond, aucune barre
  de navigateur, dézoom puis infobulle visible jusqu'à 39,8 s. Seul passage de chargement visible : ≈ 0,5 s
  « Chargement… » après « Visualiser » (17,6-18,1 s), pendant le dézoom.
- Transcription Whisper `medium` de la vidéo livrée : les 12 répliques reconnues, dans l'ordre (homophones seulement :
  « regroupez », « Résumé », « Devis », « décimal »). Aucun « À bientôt ».
- Volume : −16,3 LUFS intégré.
- Glossaire v0.65.8 (extrait de l'image filmée) + écran réel (`travail/anneau/ecran`, 399 libellés) :
  **0 bloquant** sur le script aligné sur les instants de la vidéo anglaise. Le même script avec les instants de la
  nouvelle vidéo signale 2 « bloquants » de pur décalage temporel (« Somme de Ventes » et « Afficher les libellés » sont
  dits ~2 s plus tard que dans l'original ; les deux termes sont bien dans le script).

## Écarts connus
- Metabase 0.65.8 au lieu de 0.65.6.x (image du jour) ; glossaire `i18n/metabase-v0.65.8/` généré localement mais **non
  committé** (et `i18n/actuel` laissé tel quel) pour ne pas toucher aux fichiers partagés : à ajouter à l'intégration si utile.
- Montant au format « €2 297 201 » (symbole avant, choix de Metabase pour l'euro) ; colonnes du modèle traduites,
  « Sample Database » visible dans le sélecteur.
- Le texte écrit dit « regroupée par », la voix est entendue « regroupez par » (homophones) : sens correct dans les deux cas.
- Pas de sous-titres (comme le short) ; `vertical/sous_titres_fr.json` reste celui du short.

## Pour RETEX
- Short vertical → horizontal : nouvelle prise dans la géométrie de la série, et **tempo pris sur une nouvelle voix**
  (`planifier.py` : clics accrochés aux mots Whisper, écart minimal entre clics, réplique décalée si le retard dépasse
  0,45 s) plutôt que sur l'original trop rapide ; réutilisable pour S4 `export` et tout passage à ralentir.
- `composer.py` : sans `montage.fondu_fin`, la fenêtre s'efface à DUR − 2,9 s (écran bleu vide en fin de vidéo) ; pour
  une vidéo sans carte de fin, repousser `fondu_fin` après la fin.
- Géométrie de la série (fenêtre 1611 px à y 123, viewport 1520×786), zoom ×1,6 à point fixe : point sans bande de fond
  pour x 242-1277 et y 193-592 CSS ; vue visible ≈ 1132×637 CSS (centre de vue = P·(1 − 1/f) + (806 ; 417)/(1,06 f)).
- `configurer_metabase.py` en 400 sur `PUT /email` quand aiosmtpd n'écoute pas encore : `--sans-smtp` si inutile.
