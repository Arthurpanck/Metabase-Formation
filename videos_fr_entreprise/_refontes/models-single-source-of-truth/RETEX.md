# RETEX — refonte R6 « Les modèles Metabase » (`models-single-source-of-truth`)

Création originale (pas de vidéo d'origine) qui remplace la n° 09 de la playlist Intermédiaire (« Modèles Metabase : une
source de données propre et réutilisable », traduction de « How to use models in Metabase »). Livrée : `video.mp4`,
575,3 s (9 min 35), 1920×1080, 30 i/s, −16,2 LUFS, voix Clémence (`eleven_v4`, API REST), Metabase **v0.65.8** (édition
libre, fr), plein cadre 1600×900 CSS. Projet : `projets/models-single-source-of-truth/` (README).

## Retour utilisateur traité (point par point)
1. Théorie du début incompréhensible (« sources de données dérivées ») → on part d'un **cas simple** : « nos clients
   sont-ils satisfaits, selon leur offre et ce qu'ils paient ? » ; la première phrase dit que les modèles comptent parmi
   les fonctionnalités **les plus importantes** de Metabase.
2. Ouverture en **motion design** (≈ 2 min 15) : trois outils (enquête, CRM, facturation) → trois tables brutes (vraies
   lignes de Feedback, Accounts, Invoices) ; croiser (liens sur l'identifiant du compte) ; préparer (métrique « paiement
   moyen », logique métier « forte valeur > 1 000 $ » et « satisfait = note ≥ 4 ») ; **sans modèle** : trois questions qui
   refont chacune les mêmes étapes (badges ×3), la règle passe à 1 500 $, une question oubliée → chiffres incohérents ;
   **avec un modèle** : les étapes tombent dans un seul modèle, table propre, trois questions branchées dessus, la règle
   corrigée une fois se propage (impulsions sur les liens), « source unique de vérité » ; « on le construit comme une
   question, on l'utilise comme une table ».
3. Partie « comment on fait » refilmée dans l'ergonomie de l'ancienne vidéo, mais **construite en direct** (Modèles → + →
   notebook → Invoices résumé → jointure Feedback interne → jointure Accounts (condition proposée seule) → deux colonnes
   personnalisées → aperçu → enregistrer), puis trois questions sur le modèle.
4. **« Transformer en modèle »** montré sur une question longue à construire (« Ventes détaillées » : 2 jointures, 2
   colonnes) : menu « … », fenêtre qui liste les avantages, « C'est maintenant un modèle », page « Modèles ».
5. **Métadonnées** expliquées (motion design : ce que c'est, colonne de table vs colonne calculée / modèle SQL, six usages)
   puis montrées : nom, description, type « Devise » (→ « Paiement moyen ($) »), « Clé étrangère » d'Account ID (→ clic =
   le compte dans Accounts), description au survol dans la liste des colonnes, recherche (le modèle et sa description),
   Metabot (cité, d'après doc_fr/ai/configure-metabot-context.html : il lit les descriptions des modèles et colonnes).
6. **Recalculé à chaque question** : motion design (la recette, pas une copie) + preuve réelle : « Afficher le SQL » d'une
   question sur le modèle contient toute la requête du modèle (CASE … > 1000). Persistance seulement citée.
7. **Aucune administration** filmée.
8. **Alternatives** : transformations (doc de la version filmée : « Envisagez les transformations comme alternative »,
   « les transformations sont les successeurs des modèles ») et métriques ; justification dans `fiche.json`.
9. Plan annoncé, six cartes de section (fil d'étapes 1-6), récapitulatif en quatre lignes.

## Vérifié dans la v0.65.8 (sondes Playwright avant le scénario)
- Page « Modèles » (barre latérale) → « + » (« Créer un nouveau modèle ») → « Utiliser l'éditeur de notebook » / « Utiliser
  une requête native ». Page vide : vidéo YouTube intégrée (anglais) → masquée à l'affichage ; ensuite bandeau avec
  miniature de vidéo → masquée.
- Notebook d'un modèle : une jointure APRÈS un résumé se fait sur « Résultats précédents » (Metabase affiche « Invoices »
  à gauche une fois la condition posée) ; Accounts : condition Account ID = ID **remplie toute seule** (clé étrangère).
  Types de jointure : « Jointure externe gauche », « Jointure interne ».
- Question enregistrée : menu « … » → « Transformer en modèle » → fenêtre « Modèles » (3 avantages) → « Transformer ceci en
  modèle » → message « C'est maintenant un modèle. ». Le faire depuis la **visualisation** : depuis le notebook, Metabase
  bascule ensuite sur une nouvelle question qui part du modèle.
- Menu « … » d'un modèle : « Modifier la définition de la requête », « Modifier les métadonnées NN% » (badge de
  complétude), « Revenir à la question enregistrée »… Éditeur : onglets Requête / Colonnes / Paramètres ; panneau « Nom
  d'affichage », « Description », « Type de colonne » (« Aucun type sémantique », « Clé étrangère » + colonne cible),
  « Cette colonne doit apparaître dans… », « Afficher comme ».
- Type « Catégorie » sur une **colonne personnalisée** : aucun effet sur le widget de filtre (« Contient » / « Saisir du
  texte » dans les deux cas : pas de valeurs connues) → pas montré. Type « Pays » : pas de carte choisie automatiquement par
  « Visualiser » depuis le modèle → pas montré.
- Clic sur une valeur d'Account ID (clé étrangère) : « Voir les Résultats de l'enquête de ce Account », « Afficher les
  détails » (→ table Accounts filtrée, pastille « ID is 11 » non traduite → affichée « ID est 11 »).
- Question sur un modèle : le notebook ne montre que « Données : <modèle> » ; « Afficher le SQL » (interrupteur, panneau
  « SQL pour cette question ») contient la requête du modèle en sous-requête.

## Méthode (nouveau par rapport à R2)
- **Motion design image par image** : `anim/anim.html` (1920×1080, Lato, bleu Metabase, fond de la série) où chaque image
  est `rendre(t)`, fonction PURE du temps ; les instants viennent de `temps.json` (début des répliques) et `mots.json`
  (mots Whisper) : `W(id, /mot/)` cale chaque apparition sur le mot qui la décrit, exactement comme `scenes.js` cale les
  clics. `anim/rendre.js --segments` regroupe les répliques `anim:`/`diapo:` consécutives en segments, découpe les longs
  en morceaux de ≤ 40 s rendus en parallèle (3 pages Chromium, captures JPEG → ffmpeg image2pipe), recolle, et écrit
  `segments.json` ; `montage.py` les pose en `montage.plans_originaux` (source = mp4 du motion design, `decalage` = −début,
  fondus 0,4 s) : **aucune évolution de `composer.py` nécessaire**. Coût : ≈ 300 s de motion design rendus en ≈ 6-7 min.
- **Voix d'abord** (`voix_temps.py` de R2, adapté) : 74 répliques générées une fois, la voix fixe le tempo (8 min 43).
- **Zooms centrés sur la vraie prise** : `scenes.js` relève pendant l'enregistrement le cadre réel des éléments zoomés
  (`zones.json`) ; `montage.py` garde le facteur voulu et choisit le **point fixe** qui fait tenir le cadre à l'écran
  (un élément près du bord gauche : point fixe près du bord, pas facteur réduit). Le debug ne suffit pas : l'éditeur
  d'expression n'était pas à la même hauteur en prise réelle (défilement du notebook).
- Contrôle des **mots-clés** de synchronisation avant la voix (le rédacteur voyant a vérifié par script que chaque regex
  de `scenes.js` et `anim.html` trouve son mot) puis après (mots Whisper) : 6 motifs élargis (« joins » → `/join/`,
  « Payment » transcrit « paiement », « Models »…).

## Pièges rencontrés
1. Notebook d'un modèle : zone d'édition limitée (≈ 500 px au-dessus de l'aperçu) → la poignée est tirée vers le bas en
   direct pendant la construction puis remontée avant « Obtenir une réponse » ; l'éditeur d'expression d'une étape en bas
   s'ouvre sous le bord → `padding-bottom` posé sur le conteneur défilant (affichage seulement) puis défilement doux pour
   amener l'étape plus haut.
2. Le bouton « Colonne personnalisée » existe à chaque étape : `.last()` peut viser l'icône de l'étape 1 (colonne
   calculée AVANT le résumé, « Colonne inconnue ») → viser le « + » qui suit la pastille de la première colonne.
3. Clic sur une pastille d'agrégation : la liste s'ouvre sur les colonnes de « Moyenne de … » → « Retour » puis
   « Nombre de lignes ».
4. Données d'exemple : toutes les réponses Feedback arrivent ≈ 52 jours après la création du compte (ancienneté constante)
   → logique métier « Client satisfait » à la place ; le remappage Account ID → e-mail de la base 0.65 est retiré.
5. `M.dragAt` dure ≈ 1,05 s + durée : trop long pour tenir entre deux répliques → glisser rapide propre au projet.
6. `glossaire.py` bloquait « Modifier les métadonnées » (l'arbre d'accessibilité dit « Modifier les métadonnées 26% »).
7. **Contrôle terminologique après la voix** : `voix_temps.py plan` réécrit les `t` de `script_fr.json` aux temps de la voix ;
   comparé au `storyboard.json` (temps du brouillon), chaque réplique tombait sur l'anglais d'une autre phrase (10 faux
   bloquants, QA) → `voix_temps.py` écrit aussi `storyboard_voix.json` (temps de la voix) pour la vérification finale.
8. **« Modèles » lu « Models »** (mot isolé entre guillemets en fin de phrase) : `texte_oral` « la page des modèles »,
   une seule réplique régénérée.
9. Le « … » d'une question : ouvrir le menu sur le mot qui l'annonce et survoler « Transformer en modèle » ≥ 1,2 s avant
   le clic, avec un zoom : à 0,7 s le geste clé passait inaperçu (QA). Même chose pour la page « Modèles » en fin de partie 3.
10. Survol d'un en-tête de colonne de la base d'exemple : infobulle de description EN ANGLAIS (« The id of the user… »)
   → survoler des cellules, ou les en-têtes des colonnes personnalisées (sans description).
11. Administrateur de préparation nommé « Metabot Demo » (`configurer_metabase.py`) : « Modifié … par Metabot Demo »
   prête à confusion dans une vidéo qui parle de Metabot → renommé « Équipe Data » par `preparer_donnees.py`.
12. Point fixe d'un zoom hors de la page (x 1717 > 1600 pour un menu au bord droit) : bande de fond au bord → `montage.py`
   borne le point fixe à la page.
13. Infobulle de description (icône ⓘ d'une colonne) : délai d'apparition ≈ 0,5-1 s ; en debug une pause la masquait →
   survoler l'icône tôt et attendre le texte de la description avant d'ancrer.
14. Prise en retard (≈ 1,7 s) au moment d'un survol à infobulle : le recalage compresse l'attente et l'infobulle
   n'apparaît qu'en fin de créneau → une ancre corrigée à la main dans `anchors.json` (409,04 → instant réel où la
   description est peinte), comme le prévoit PROCÉDURE §6 ; `anchors_reference.json` garde la version livrée.
15. Zooms consécutifs qui se chevauchent (un zoom de fin de réplique et celui de la suivante) : `montage.py` fait sortir
   le premier avant l'entrée du second.

## Règle 7 (lisibilité des gestes), demandée en cours de route par le chef d'orchestre
Message reçu tard (après la livraison v6) : appliquée APRÈS le rendu, sans nouvelle prise ni nouvelle voix, avec les
outils de la refonte Débutant (fusion de `claude/clever-brahmagupta-epk2hx`) : instants de clic relevés par
`moteur.js --debug --explore` (`captures.json`, nom « clic ») écrits en `clickAt(t, x)` pour `proposer_ralentis.py` ;
`vitesse_curseur.py` sur la v6 (61 trajets RAPIDE / TRAVERSÉE dans la démo) ; spec : 53 gels (≈ 16 s), 47 ralentis
(≈ 24 s), 17 trajets recomposés (≈ 14 s) ; `figer_ralentir.py` → +53 s. **Piège** : un trajet recomposé pendant lequel
l'écran change (autocomplétion qui s'ouvre, bascule notebook → tableau) laisse un fantôme de l'ancien écran → 3 trajets
retirés après contrôle image par image (et attention : `ffmpeg` dans une boucle `while read` mange l'entrée standard,
`-nostdin` obligatoire). Audit de la v9 (`vitesse_curseur.py`, 140-500 s) : 56 trajets encore marqués RAPIDE / TRAVERSÉE (61 sur la v6), surtout des
sauts de 0,1 s créés par le recalage sur la voix (attentes comprimées) et des trajets dans les zooms ; la règle n'est donc
que partiellement tenue sur la v9.

**Mise en conformité (passes 2 à 5, v9 → v13, demandée par le chef d'orchestre)** : 4 nouvelles passes de
`figer_ralentir.py`, la vidéo étant mesurée à nouveau après chacune. Bilan (passes 1 à 5) : 101 gels, 114 ralentis, 48 trajets
recomposés, 522,6 → 639,6 s. Sur la zone de démonstration (140-560 s), 44 trajets restaient sous 0,5 s (≥ 200 px) ; il en
reste 14, tous expliqués dans `audit.md`. Il n'y a plus aucun clic enchaîné à moins de 0,8 s. Ce que j'ai appris :
- **Un ralenti ne corrige pas un saut d'une seule image** : il répète les images et le curseur saute quand même, au
  milieu d'images figées. Seule la recomposition du trajet corrige ce saut.
- **Recomposer sur l'image d'AVANT** (`"fond": "t0"`, ajout générique à `figer_ralentir.py`) : le curseur glisse sur
  l'écran tel qu'il était, et le menu, la surbrillance ou le texte saisi n'apparaît qu'à l'arrivée. Fini les fantômes de
  la recomposition par défaut (fond de l'image d'après) quand l'écran change pendant le saut. Les 24 sauts de la passe 3
  et des suivantes l'utilisent.
- **Recaler les sauts à l'image près** : les instants relevés à 10 i/s tombent parfois 1 à 3 images avant le vrai saut.
  Le curseur restait alors immobile, puis sautait à la fin. `figer_ralentir.py` le signale désormais (« ATTENTION trajet … :
  le curseur n'a pas quitté a »). Je relève les sauts par `vitesse_curseur.py --fps 30` sur une fenêtre courte.
- **À ne pas recomposer** : un glisser (la poignée du notebook entraîne le bouton « Obtenir une réponse ») ; on obtient des
  morceaux du bouton qui flottent. Je l'ai gardé tel quel.
- Mieux vaut, pour une prochaine création, écrire directement des gestes lents dans `scenes.js` (dur ≥ 0,6 s, pause
  ≈ 0,4 s avant chaque clic, aucun `locator.click()` / `hover()` qui téléporte le curseur, glisser lent) en laissant la
  voix donner le tempo. Les sauts de 0,1 s venaient de la prise elle-même (curseur téléporté entre deux images de
  `raw.mkv`), pas seulement du recalage. Les corriger après coup a coûté 4 rendus de 10 min et ajouté 2 min à la vidéo.
- **Piège des passes successives** : chaque gel ou trajet ajouté DANS une réplique éloigne la fin de la réplique de son
  geste. Le léger décalage de la v6 (voix en avance d'environ 2 s sur « les colonnes portent leurs noms clairs ») est
  devenu 6 à 8 s dans la v13, et l'errance du curseur sur écran figé, ralentie elle aussi, a fait 5 à 6 s de passage
  muet. La QA indépendante l'a relevé ; c'est corrigé en passe 6 (trajets directs + `deplacer_voix`). Après plusieurs
  passes, revoir la synchronisation réplique par réplique, pas seulement la vitesse du curseur.

Logo officiel (`outils/montage/carte_fin/logo_metabase.svg`) : non utilisé, le motion design n'affiche aucun logo (pas de
miniature ni de carte de fin, ajoutées par la passe finale).

## Outils
- `outils/i18n/glossaire.py` (générique) : un libellé visible suivi d'un badge chiffré « NN% » est aussi reconnu sans le badge.
- `outils/montage/figer_ralentir.py` (générique) : option `"fond": "t0"` des trajets recomposés (le curseur glisse sur
  l'image d'avant le saut, l'écran ne change qu'à l'arrivée) ; avertissement quand le curseur ne quitte pas `a` entre les
  images `t0` et `t1` (instant à recaler) ; `deplacer_voix` : pose une réplique entière (ses morceaux de voix) à M(vers)
  sans toucher à l'image, pour la remettre sur son geste après un allongement ou une coupe (trajet dont t1 − t0 > duree,
  qui remplace une errance du curseur sur écran figé par un trajet direct).
- Propres au projet, généralisables : `anim/rendre.js` (motion design image par image → `plans_originaux`), `montage.py`
  (zooms à point fixe calculés depuis les cadres réels), `voix_temps.py` (repris de R2).

## Rôles et coûts
| Rôle | Modèle, effort | Remarque |
|---|---|---|
| Chef d'orchestre (sondes, données, scénario, motion design, recalage, montage) | Opus 5.5, effort de la session | scénario non délégué : les sondes de l'interface étaient faites |
| Rédacteur voyant (74 répliques, 4 `texte_oral`, notes sur les textes du motion design) | Opus 5.5, `high` | 235 k jetons, 7 min ; 0 bloquant |
| QA finale (règle 7, v13) | Opus 5.5, `high` | 289 k jetons, 19 min : livrable avec réserves, 0 bloquant, 2 à corriger (désynchronisation 503-518 s, pause muette 361-367 s), corrigés en v14 |
| QA | Opus 5.5, `high` | 340 k jetons, 14 min sur la v1 : 2 bloquants (faux bloquants du glossaire, « Models »), 9 à corriger (gestes clés trop furtifs, 2 questions en retard sur la voix, zooms coupés, plan vide, données incohérentes dans le motion design), 13 mineurs ; corrigés (prises 3 et 4) ; contre-vérification v4 : 0 bloquant, 3 à corriger (zoom du menu « … » sorti de la page, description au survol trop brève, recherche tardive) → prise 5 (v6 livrée) |

ElevenLabs : 1 réplique test (103 caractères), 73 répliques en une prise, puis 1 régénération justifiée (réplique 45,
« Modèles » prononcé « Models », 118 caractères) ; ≈ 7 750 caractères envoyés (compteur partagé avec les sessions sœurs :
104 394 au départ).
