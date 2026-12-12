# Rapport : refonte « Extraits SQL » (Avancé, rang final 08)

## Livraison (dans ce dossier)

| Fichier | Contenu |
|---|---|
| `Extraits SQL Metabase - écrire une fois, réutiliser partout.mp4` | vidéo **habillée** : miniature 2,5 s, vidéo, fin animée commune ; **2:54** (173,8 s), −16,2 LUFS, crête −1,8 dBFS, stéréo |
| `… (sans habillage).mp4` | même vidéo sans habillage : **2:48** (168,4 s), −16,1 LUFS, crête −1,8 dBFS |
| `… - miniature.png` | miniature 1280×720 : pastille Avancé, « Extraits SQL : écrire une fois », image réelle (la fenêtre « Créez votre nouvel extrait de code » préremplie) |
| `fiche.json` | titre, description, hashtags, documentation, durée, rang proposé (08), prérequis, fichier proposé |
| `voix/` | les 23 clips ElevenLabs bruts (réutilisables sans nouvelle génération) |

Rien n'a été modifié dans `videos_fr_entreprise/`, `playlists.json` ni `PLAYLISTS.md` ; aucun numéro de playlist dans les
noms de fichiers. La vidéo remplace `videos_fr_entreprise/3-avance/09 - Extraits SQL Metabase avec paramètres - des filtres réutilisables.mp4` (0:54).

Titre : « Extraits SQL Metabase : écrire une fois, réutiliser partout » (celui proposé par la consigne). Miniature :
« Extraits SQL : écrire une fois ».

## Plan (instants de la version sans habillage ; + 2,5 s dans la version habillée)

| Instant | Partie | Contenu |
|---|---|---|
| 0:00 | Motion design (36 s) | le même `WHERE ORDERS.TOTAL >= 100` recopié dans trois requêtes (jointure, filtres, définition métier) → la règle change : deux copies corrigées, une oubliée → l'extrait = du SQL enregistré une fois, sous un nom → la balise `{{snippet: grosses commandes}}` (snippet, deux-points, son nom, doubles accolades) → à l'exécution, Metabase remplace la balise par le SQL → corrigé une fois, trois requêtes à jour |
| 0:36 | Démo, créer (30 s) | « Grosses commandes par catégorie » : condition écrite à la main ; sélection à la souris, clic droit « Enregistrer comme extrait de code » ; nom, description, « Sauvegarder » ; la sélection devient la balise, l'extrait apparaît dans « Extraits de code » ; aperçu (œil) : requête complète avec `ORDERS.TOTAL >= 100` ; exécution, « Remplacer la question d'origine » |
| 1:07 | Démo, 2ᵉ requête (16 s) | Nouveau › Requête SQL ; `SELECT COUNT(*) FROM ORDERS WHERE ` ; un clic sur le nom de l'extrait l'insère ; 5 755 ; enregistrée « Nombre de grosses commandes » |
| 1:23 | Démo, modifier (17 s) | la règle passe à un total d'au moins 120 ; déplier l'extrait, « Modifier », 100 → 120, « Sauvegarder » ; exécuter : 3 326 |
| 1:40 | Démo, suivi (13 s) | « Récents » de la recherche → « Grosses commandes par catégorie » : Doohickey 291, Gadget 1 067, Gizmo 832, Widget 1 136 (avant : 1 036, 1 510, 1 557, 1 652) ; prudence : une erreur dans l'extrait casse toutes ces requêtes, tester avant de sauvegarder |
| 1:54 | Reprise de la vidéo livrée (43 s) | « Un extrait SQL peut contenir des paramètres. » → extrait à deux paramètres, `{{category_name}}` en « Filtre de champ », `{{time_grouping}}` en « Regroupement temporel » avec valeur par défaut, widgets (voix d'origine, Metabase 0.65.6.2) ; nouvelle réplique finale : chaque requête règle ses propres paramètres |
| 2:37 | Carte de renvois (12 s) | Playlist Avancé : 05 Filtres de champ, regroupement temporel ; 06 Paramètres simples, plusieurs valeurs ; 07 Filtre de tableau de bord ; à suivre : 09 Metabot et SQL |

## Texte des répliques nouvelles (23)

**Motion design** — m1 Une jointure, des filtres, une définition métier : on recopie souvent les mêmes lignes de SQL
d'une requête à l'autre. · m2 Si la règle change, il faut corriger chaque copie, sans en oublier une. · m3 Un extrait SQL
évite ça : un morceau de SQL enregistré une fois, sous un nom. · m4 On l'insère dans une requête avec cette balise :
snippet, deux-points, puis son nom. · m5 À l'exécution, Metabase remplace la balise par le SQL de l'extrait. · m6 Corrigé
à un seul endroit, il met à jour toutes les requêtes qui l'utilisent.

**Démo** — d1 Cette question compte les grosses commandes par catégorie. Sa condition est écrite à la main. · d2 Je la
sélectionne, puis clic droit : « Enregistrer comme extrait de code ». · d3 Un nom, une description, et je sauvegarde. ·
d4 La condition devient une balise, et l'extrait apparaît dans le panneau « Extraits de code ». · d5 L'œil montre la
requête complète envoyée à la base. · d6 Même résultat : je remplace la question d'origine. · d7 Deuxième requête : le
nombre de grosses commandes. J'écris le début… · d8 …et un clic sur le nom de l'extrait l'insère. · d9 5 755. J'enregistre
la question. · d10 La règle change : une grosse commande, c'est désormais un total d'au moins 120. · d11 Je déplie
l'extrait, « Modifier », 100 devient 120, et je sauvegarde. · d12 J'exécute à nouveau : 3 326. · d13 La première question
a suivi, sans que j'y touche : chaque catégorie a baissé. · d14 Revers de la médaille : une erreur dans l'extrait casse
toutes ces requêtes. Testez avant de sauvegarder.

**Renvois** — r1 Filtres de champ, paramètres simples, filtre de tableau de bord : chacun a sa vidéo dans cette playlist.
· r2 Prochaine vidéo : Metabot et SQL.

**Fin de la reprise (après la QA)** — q1 Réutilisé ailleurs, l'extrait apporte ses paramètres ; chaque requête règle les
siens. (Remplace « L'extrait et ses paramètres se réutilisent dans d'autres requêtes. », trompeuse : d'après la doc, les
réglages des paramètres d'un extrait sont propres à chaque requête.)

**Reprise (voix d'origine, non générée)** : de « Un extrait SQL peut contenir des paramètres. » à « Chacun devient un widget
où mes utilisateurs choisissent leur valeur. » (5 répliques de la vidéo livrée). Les deux premières répliques
d'origine (« Metabase propose des paramètres SQL et des extraits SQL, et les deux se combinent. ») sont retirées :
l'extrait est désormais présenté par la nouvelle partie.

Glossaire officiel 0.65.9.4 + libellés capturés à l'écran (`glossaire.py verifier … --ecran`) : **0 bloquant** avant la
génération (y compris après la reformulation de d10 et pour q1). Libellés cités = libellés réels : « Enregistrer comme extrait de
code », « Extraits de code », « Modifier » ; l'infobulle du bouton est « Extraits SQL ».

## Affirmations vérifiées

Sources : **[D]** `doc_fr/questions/native-editor/snippets.html` ; **[P]** `doc_fr/permissions/snippets.html` ;
**[UI]** interface filmée (0.65.9.4) ; **[BD]** requêtes en lecture seule sur la base d'exemple.

| Affirmation | Vérification | Source |
|---|---|---|
| Un extrait = un morceau de SQL réutilisable, enregistré sous un nom ; jointures, filtres standardisés, définitions métier | « morceaux réutilisables de SQL » ; exemples de jointure, de KPI, de filtres réutilisables | [D] |
| Inséré par `{{snippet: nom}}` | « ce qui ajoute une référence `{{snippet: }}` » | [D], [UI] |
| À l'exécution, Metabase remplace la balise par le SQL de l'extrait | « Metabase remplace en coulisses la référence de l'extrait par le SQL de l'extrait » ; aperçu (œil) à l'écran | [D], [UI] |
| Corrigé à un seul endroit, toutes les requêtes suivent | « toutes les questions qui utilisent l'extrait … bénéficieront du code mis à jour » ; 1 652 → 1 136 pour Widget à l'écran | [D], [UI], [BD] |
| Clic droit sur la sélection : « Enregistrer comme extrait de code » ; la sélection devient la balise | parcours décrit ; remplacement constaté | [D], [UI] |
| Un clic sur le nom de l'extrait l'insère | constaté (la doc décrit aussi la flèche à gauche du nom) | [UI] |
| Déplier l'extrait, « Modifier » | « flèche vers le bas à droite du nom, puis Modifier » | [D], [UI] |
| L'œil montre la requête complète envoyée à la base | « en cliquant sur l'icône en forme d'œil » | [D], [UI] |
| 5 755 commandes ≥ 100 ; 3 326 ≥ 120 ; par catégorie 1 036 / 1 510 / 1 557 / 1 652 → 291 / 1 067 / 832 / 1 136 | requêtes sur la base d'exemple | [BD], [UI] |
| Une erreur dans l'extrait casse toutes les requêtes qui l'utilisent | « vous cassez toutes les questions qui utilisent cet extrait. Veillez à tester votre code avant de le sauvegarder » | [D] |
| Chaque requête règle les paramètres de l'extrait (q1) | « Les réglages des paramètres d'extrait sont définis par la requête, et non par l'extrait : ils ne sont donc pas partagés » | [D] |
| Dossiers / droits d'extraits : non montrés | offres Pro et Enterprise seulement ; absents de l'édition libre filmée | [P], [UI] |

Aucune mention de version (voix ni écran), aucune fonction Pro/Enterprise, aucune IA visible (boutons Metabot,
« Explorer les résultats », « Exploration IA » et invite « Ctrl + Shift + i » masqués pendant la prise).

## Crédits ElevenLabs

Plafond de la session : 1 800 caractères. **Envoyés : 1 687 caractères**, 23 appels, une réplique par appel : test sur
m4 (« snippet » bien prononcé), puis les 21 autres (1 601), puis q1 après la QA (86). **Aucune régénération.** Voix Clémence `i21CEl4V2LyRfaESBSjO`,
`eleven_v4`, API REST (`generer_voix_api.py`, clé injectée par le proxy). Chaque clip contrôlé par Whisper medium (texte et
premier mot, 1 s de silence devant) et nettoyé du claquement de fin.

## Contrôles

- Sonie −16,2 LUFS (habillée), −16,1 (sans habillage) ; crête −1,8 dBFS (gain fixe et limiteur doux, `monter.py` ; limiteur reposé
  sur la version habillée). Par partie : motion −16,2, démo −16,2, reprise −15,9, réplique q1 −16,5, renvois −16,2 LUFS
  (son conservé de la reprise à −0,9 dB, répliques posées à +1,6 dB).
- Whisper medium sur la vidéo finale : toutes les répliques, nouvelles et reprises, complètes et dans l'ordre.
- `silencedetect` (−45 dB) : plus long silence 3,85 s (dans la reprise) ; aucun trou > 4 s.
- Planches à 1 image / 2 s et images pleine résolution du motion design (titres 54 px, code 34-80 px, légendes ≥ 38 px)
  et de la démo (zooms ×1,9 sur la condition, la balise et le tableau final).
- Prise unique après passages `--debug` : retards des gestes ≤ 0,7 s (`retards.json`), réaction des clics calée sur les mots.

## Écarts et choix

- **Numéros affichés sur la carte de renvois** : 05, 06, 07 et 09 de l'ordre final ; les titres exacts des 05-07 étant
  fixés par d'autres sessions, la carte et la voix citent les **sujets** (« Filtres de champ », « Paramètres simples »,
  « Filtre de tableau de bord »), pas les titres. La fiche procède de même pour les prérequis.
- **Données** : base d'exemple non traduite (Sample Database, ORDERS, PRODUCTS, CATEGORY), comme la démo reprise ; nombres
  au format français dans la nouvelle prise, alors que la reprise (0.65.6.2) affiche « 11,149.28 » à l'anglaise (déjà le
  cas dans la vidéo livrée).
- **Pas de devise** : la base d'exemple n'affiche pas d'euros ; la règle est dite « un total d'au moins 120 » (remarque du
  parent avant génération).
- **Deux versions de Metabase** dans la même vidéo : 0.65.9.4 (nouvelle prise) et 0.65.6.2 (reprise) ; interfaces
  identiques sur ce qui est montré (panneau « Extraits de code », « Modifier »).
- **Reprise remontée** : passage muet du choix des valeurs accéléré ×1,3 (4,5 s → 3,5 s) pour tenir la règle des 4 s ;
  icônes Metabot (barre du haut et barre de l'éditeur, dont l'icône change de place selon que l'œil est affiché) et
  « Démarré depuis Question test » masqués (`masques` de `remonter.py`, plages relevées à 10 i/s) ; « La catégorie en
  filtre de champ » avancée de 1,2 s et « La période en regroupement temporel… » de 0,5 s (la 1ʳᵉ QA demandait ≈ 2,5 s :
  au-delà de 1,2 s, le silence qui suit dépasse 4 s) ; dernière réplique remplacée (q1).
- **Reprise gardée telle quelle pour le reste** (consigne : remontage de la vidéo livrée) : widgets « Category Name » et
  « Time Grouping » (noms des variables), nombres à l'anglaise, résultat final de 40 lignes sans colonne de période (le SQL
  de l'extrait ne sélectionne pas la période). Refaire cette partie sur 0.65.9.4 corrigerait ces trois points.
- Dossiers et droits d'extraits non montrés (Pro/Enterprise).

## Contrôle qualité indépendant (Opus, effort high, sans les conclusions du monteur)

| Passe | Vidéo | Verdict | Constats | Suite |
|---|---|---|---|---|
| QA 1 | 2:51 | À CORRIGER | **1 bloquant** : icônes Metabot visibles pendant toute la reprise (le RAPPORT disait le contraire) ; 8 à corriger ; 12 mineurs | voir ci-dessous |
| QA 2 | 2:54 | À CORRIGER | 13 corrections sur 14 vérifiées ; 0 bloquant ; 2 à corriger (balise coupée par le panoramique du zoom de l'insertion ; reprise +0,9 LU) ; 2 mineurs | corrigés (zoom ×1,5 recadré, gain par segment, q1 avancée, infobulle masquée) |

Corrections après la QA 1 :
- **Bloquant** : icônes Metabot de la reprise (barre du haut, barre de l'éditeur) masquées, plages relevées à 10 i/s
  (l'icône change de place selon que l'œil est affiché) ; QA 2 : aucune icône à 10 et 30 i/s, masques uniformes.
- Dernière réplique de la reprise (« L'extrait et ses paramètres se réutilisent dans d'autres requêtes. ») **fausse** :
  les réglages des paramètres sont propres à chaque requête (doc) → q1, 86 caractères, glossaire à 0 bloquant.
- Carte de renvois : « 05 Filtres de champ, regroupement temporel », « 06 Paramètres simples, plusieurs valeurs ».
- Zooms : sortie du 1er décalée après le clic ; trois zooms ajoutés (aperçu, frappe + insertion avec panoramique,
  fenêtre de modification) ; centres recalés pour ne plus couper la barre du haut.
- « Démarré depuis Question test » masqué ; respiration démo → reprise de 1,15 à 2,0 s ; nouvelle prise (3) avec la
  recherche ouverte après « 3 326 ».
- Voix d'origine « La catégorie en filtre de champ » avancée de 1,2 s et « La période… » de 0,5 s (limite des 4 s).
- Mineurs : SQL du motion valide (`GROUP BY`, « Par client »), apostrophes typographiques, étiquette « Playlist Avancé »,
  miniature plus lisible.

Corrections après la QA 2 : zoom de l'insertion ×1,5 avec panoramique vers x = 716 (balise entière) ; `gain` 0,9 sur le
son conservé de la reprise (nouvelle option générique de `remonter.py`) ; q1 posée 0,25 s plus tôt (silence 3,7 s) ;
infobulle « Exécuter la requête » masquée sous q1. Contrôlés après correction : image de l'insertion, sonie par partie,
`silencedetect`, Whisper (texte complet, dans l'ordre), crête. Pas de 3ᵉ passe de QA.

Non corrigés (mineurs, assumés) : « il » de m6 peut se rattacher un instant à « Metabase » ; titres « Nouvelle question »
non commentés ; faute d'interface « C''est ici… » (écran vide de l'éditeur, texte de Metabase) ; « snippet » transcrit
« Snepet » par Whisper (intelligible à l'écoute, test validé avant génération) ; scènes C et D du motion en bande centrale.
