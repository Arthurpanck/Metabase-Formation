# Avancé 11 « Transformations Metabase : créer, enchaîner, planifier, accélérer » : ouverture motion design (11 décembre 2026)

**Demande** : l'ouverture (carte de titre bleue de 16 s : « Une transformation, c'est une requête SQL que Metabase exécute
pour remplir une vraie table… ») était trop rapide. Remplacée par un motion design de 47 s qui explique **pourquoi**
on transforme, puis un léger remontage vers « Voyons comment en créer une ». Le reste de la vidéo est inchangé et il n'y a
pas de nouvelle prise. Branche `claude/transformations-motion`. `videos_fr_entreprise/`, `playlists.json` et
`PLAYLISTS.md` ne sont pas touchés : l'utilisateur intégrera.

Provenance : la vidéo est la fusion des anciennes Avancé 14 et 15, refilmée en mode clair (projet
`projets/transformations-avance/`, branche `claude/refonte-transformations`, `LIVRAISON.md`), puis corrigée en place par la
QA de fusion (branche `claude/qa-fusion-avance-11`, commit 4bd07d9, 184,97 → 214,83 s,
`videos_fr_entreprise/qa-fusion-2026-12/avance-11.md`). Git ne contient aucune version non habillée de cet état. La
source est donc la vidéo habillée livrée, dont le contenu commence à 2,50 s (RETEX §93).

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4` | vidéo habillée (même nom de fichier), **246,4 s (4:06)**, 1920×1080, 30 i/s, −16,4 LUFS |
| `video_non_habillee.mp4` | sans miniature ni fin animée, 240,7 s |
| `fiche.json` | titre et miniature inchangés, durée, description mise à jour (pourquoi transformer, contrepartie), documentation |
| `ouverture.mp4` | l'ouverture seule, muette (47,1 s) |
| `anim/anim.html`, `anim/rendu.js`, `anim/timeline.json` | l'animation (SVG piloté image par image) et son rendu |
| `script_nouveau.json`, `storyboard_nouveau.json`, `glossaire_verif.md` | répliques nouvelles, intentions anglaises, contrôle terminologique (0 bloquant) |
| `voix/*.mp3`, `voix/mots.json`, `voix_clips.py` | clips ElevenLabs payés, clips utiles (nouveaux et repris) avec leurs mots horodatés (Whisper medium) |
| `construire.py`, `montage.json`, `montage_nh.json` | minutage de l'ouverture sur les mots de la voix ; entrées de `outils/montage/remonter.py` |
| `qa/QA.md` | rapport de la QA indépendante |

Refaire : `python3 voix_clips.py` → `python3 construire.py` → `node anim/rendu.js anim/timeline.json ouverture.mp4`
(depuis `anim/` : `node rendu.js timeline.json ../ouverture.mp4`) → `python3 outils/montage/remonter.py <montage>.json`.

## Texte (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`)

| # | Réplique | Car. | À l'image (titre de l'étape) |
|---|---|---|---|
| n1 | Un modèle ne stocke rien : à chaque affichage d'une question ou d'un tableau de bord, sa requête repart vers la base et tout est recalculé. | 139 | « Un modèle recalcule tout, à chaque affichage ». Schéma : tableau de bord avec trois cartes et trois utilisateurs, pastille « Modèle », « Votre base de données » avec `orders`, `products` et `people`. Carte « Le modèle » : « Une requête enregistrée », « Ne stocke aucun résultat » (au mot « stocke »), « Repart vers la base à chaque affichage », « Tout est recalculé ». Les cartes passent en chargement, la requête descend, les engrenages tournent, les résultats remontent. |
| n2 | Sur un gros modèle, avec jointures et calculs, le tableau de bord se fait attendre, pour chacun, à chaque ouverture. | 116 | « Gros modèle, tableau de bord lent ». Carte « Un gros modèle » : « Beaucoup de lignes » (les tables se remplissent), « Des jointures » (liens entre les tables), « Des calculs ». Barre de chargement rouge qui avance très lentement, sabliers sur chaque utilisateur, requêtes répétées, pastille « Pour chacun, à chaque ouverture ». |
| r1 | *(reprise de l'ancienne voix)* Une transformation, c'est une requête SQL que Metabase exécute pour remplir une vraie table. | — | « Une transformation écrit une vraie table ». Panneau « Transformation » avec le SQL de la démonstration (`{{orders}}`, jointure sur `products`), « Exécutée par Metabase », flèche « écrit », table `commandes_nettoyees` dans la base, « Vraie table ». Le modèle passe en retrait. |
| n3 | Elle s'exécute une fois, à la demande ou planifiée. | 51 | pastilles « Une fois », « À la demande », « Planifiée », chacune sur son mot |
| n4 | Metabase lit cette table déjà calculée : les tableaux de bord s'affichent bien plus vite. | 89 | « Une table déjà calculée, lue directement ». Flèche verte de la table vers le tableau de bord, « Déjà calculée ». Les cartes se remplissent aussitôt, barre verte « Affiché vite », coches sur les trois utilisateurs. |
| n5 | Un modèle trop lent ? Refaites-le en transformation. | 52 | « Un modèle trop lent ? Une transformation ». Carte « Modèle trop lent » (« Recalculé à chaque affichage », « Une attente pour chacun »), flèche vers la carte « Transformation » (« Exécutée une fois », « Table lue directement »), tenue 2,7 s. |
| n6 | En contrepartie, la table date de sa dernière exécution : d'où la planification et l'incrémental. | 97 | « La contrepartie ». `commandes_nettoyees` et « Dernière exécution : 6:00 » (le « Job quotidien » de la démonstration) ; à côté, `orders` avec deux « Nouvelle commande », « Pas encore dans la table ». Puis « Planification : un job relance la transformation » et « Incrémental : seulement les nouvelles lignes ». |
| r3 | *(reprise de l'ancienne voix)* Voyons comment en créer une. | — | titre « Voyons comment en créer une », schéma estompé, puis fondu de 0,5 s vers l'accueil de Metabase (image tenue 0,9 s) et « Dans le menu en haut à droite… » |

**Envoyé : 544 caractères** (plafond 600) : 6 générations, une par réplique, test sur n1 d'abord, aucune relance. Deux
répliques sont reprises de la voix existante (r1, r3 : 0 crédit). La conversion modèle → transformation n'est pas citée
(voir ci-dessous).

## Affirmations vérifiées

Metabase **v0.65.9.3**, édition libre (image `mirror.gcr.io/metabase/metabase:latest` du jour), entrepôt PostgreSQL du projet.

| Affirmation | Vérification | Source |
|---|---|---|
| Un modèle ne stocke rien ; à chaque affichage, sa requête repart vers la base et tout est recalculé | doc, modèles : une transformation crée une table persistante *« au lieu d'exécuter la requête en direct à chaque fois »* ; doc, persistance : avec la persistance, *« Metabase utilise les tables contenant les résultats stockés au lieu de réexécuter la requête du modèle »*. Sans persistance (le comportement par défaut), la requête est donc réexécutée. Nuance non dite : la persistance des modèles (administrateur, PostgreSQL/MySQL/Redshift, vouée à l'abandon) et le cache peuvent changer ce comportement | `doc_fr/data-modeling/models/models.html` (« Convertir un modèle en transformation »), `doc_fr/data-modeling/models/model-persistence.html` |
| Un gros modèle (lignes, jointures, calculs) rend le tableau de bord lent, pour chacun, à chaque ouverture | conséquence du point précédent ; la doc présente la persistance comme le moyen de faire que les modèles *« se chargent plus vite »*. Aucun chiffre avancé | `model-persistence.html` |
| Une transformation est une requête que Metabase exécute pour écrire une vraie table dans votre base | *« la transformation exécute cette requête ou ce script, crée dans votre base de données cible une table contenant les résultats, puis synchronise cette table avec Metabase »* ; démonstration de la vidéo (« Exécuter maintenant » → `commandes_nettoyees`) | `doc_fr/data-modeling/transforms/transforms-overview.html` |
| Elle s'exécute une fois, à la demande ou planifiée | exécution manuelle (« Exécuter maintenant ») ou par tâche : *« Une tâche s'exécute selon une planification (par ex. tous les jours à minuit) et exécute toutes les transformations auxquelles un tag donné a été attribué »* | `transforms-overview.html`, `jobs-and-runs.html` ; démonstration (tag « quotidien », « Job quotidien ») |
| Metabase lit cette table déjà calculée : les tableaux de bord s'affichent bien plus vite | la table synchronisée sert *« de source de données à des questions »* ; *« précalcul de métriques »*. Gain **qualitatif** seulement, non mesuré, sans chiffre | `transforms-overview.html` |
| Un modèle trop lent se refait en transformation | on crée une transformation à partir de la requête du modèle, ce qui est possible dans l'édition libre (c'est la démonstration). **Conversion automatique non citée** : doc *« La conversion de modèles en transformations n'est disponible qu'avec les offres Pro et Enterprise »* ; interface v0.65.9.3 libre : pas d'« Outils › Migrer les modèles » dans « Transformation des données » (capture et arbre d'accessibilité), et le menu « … » d'un modèle propose seulement « Modifier la définition de la requête », « Modifier les métadonnées », « Revenir à la question enregistrée », « Déplacer », « Dupliquer », « Déplacer vers la corbeille ». Les chaînes « Migrer les modèles » et « Convertir en transformation » existent dans les traductions, mais ne sont pas affichées | `doc_fr/data-modeling/transforms/query.html` (« Convertir des modèles en transformations ») ; `travail/tm/ui/*.aria.yml` (non versionné) |
| La table date de sa dernière exécution | *« Une exécution remplace la table cible par des résultats à jour »* ; incrémental : seules les nouvelles lignes (montré dans la vidéo) | `transforms-overview.html`, `query.html` |
| Libellés de l'animation | « Tableau de bord », « Modèle », « Transformation », « Exécutions », SQL et `commandes_nettoyees`, `{{orders}}`, « 6:00 » : repris de la démonstration ; `orders`, `products` et `people` sont les tables de l'entrepôt ; « 18 760 » = nombre réel de lignes de `orders` (requête PostgreSQL) | `glossaire_verif.md` (0 bloquant, 280 libellés captés) |

## Remontage (instants de la source = vidéo habillée livrée, 214,83 s)

| Segment | Plage | Remarque |
|---|---|---|
| miniature | source 0 → 2,10 s, dernière image tenue 0,4 s | miniature identique (écart 0,03 niveau), fondu de 0,4 s vers l'ouverture comme `habiller.py` |
| ouverture | `ouverture.mp4` 0 → 47,1 s | répliques aux débuts calés par `construire.py` (0,55-0,9 s entre répliques, 1,5 s avant n6) |
| suite | source **18,40 → 214,8 s** (fin) | accueil de Metabase net (le fondu de l'ancienne carte finit à 18,35 s) ; fondu enchaîné de 0,5 s, image tenue 0,9 s ; « Dans le menu en haut à droite… » (18,56 s) et toute la suite, fin animée commune comprise (écart moyen 0,09 niveau) |

**Retiré** : l'ancienne ouverture, source 2,50 → 18,40 s. Elle comprenait la carte de titre (tables brutes →
transformation → nouvelle table → questions ; « Question, modèle : recalculés à chaque affichage » ; « Transformation :
préparée une fois, stockée ») et la réplique r2 « Une question ou un modèle se recalcule à chaque affichage ; ici, on
prépare une fois, pour tous. », qui ferait doublon avec n1 à n4. **Repris** : r1 (source 2,30-9,35 s) et r3
(16,20-18,30 s), en clips sonores posés sur l'ouverture. Reste de la vidéo identique à la source (écart 0,03-0,07
niveau sur des images prises au hasard).

Version habillée = version non habillée + miniature + fin, dans un seul montage `remonter.py`. `habiller.py` n'est pas
utilisé, car il aurait régénéré la miniature. Celle-ci reste celle de la source (titre et miniature inchangés : rien ne
justifiait un changement).

## Contrôles

- **Whisper medium** sur la vidéo finale : tout le texte, dans l'ordre. Sur la piste entière, Whisper saute parfois un
  groupe, entendu ensuite sur l'extrait : « vraie table » (1er passage), « puis Transformation des données »
  (2e passage, dans la partie reprise). Clips nouveaux : premier mot présent (« Un », « Sur », « Elle », « Metabase »,
  « Un », « En ») ; homophones sans conséquence (« jointure et calcul », « incrémentale ») ; bruit isolé de fin de clip
  0,04 s sur n2, retiré par `voix_clips.py`, aucun ailleurs.
- **Synchronisation** : chaque élément apparaît 0,1 à 0,3 s avant ou sur le mot qui le nomme. Contrôle : « stocke » à
  4,22 s = 2,50 + 1,72 prévu.
- **Sonie** : −16,4 LUFS au total (source −16,3). Répliques nouvelles −16,6 à −17,0 LUFS au premier montage, contre
  −16,3/−16,5 pour la voix reprise : gain de +0,4 dB, puis −16,2 à −16,6 mesuré par la QA.
- **Respirations** : 0,45 à 0,95 s entre répliques de l'ouverture, 1,66 s avant n6, **0,87 s** entre « Voyons comment en
  créer une. » et « Dans le menu… ». **Silences** : aucun > 4 s hors miniature muette (3,44 s avec l'entrée de
  l'ouverture) et carte de fin (3,75 s).
- **Images** : vues en pleine taille à chaque étape (rendus de `anim.html` et images extraites de la vidéo finale, dont
  le fondu miniature → ouverture et le fondu ouverture → accueil). Textes de 30 à 56 px, titres d'étape à 52 px ; le
  schéma occupe toute l'image (tableau de bord, panneau de droite, base sur toute la largeur).
- **Format** : 1920×1080, 30 i/s, H.264, AAC 48 kHz stéréo, comme la source.

## Crédits ElevenLabs

544 caractères envoyés. Compteur : **128 851 / 131 000** avant la génération (2 149 restants, contrôlé avant le test).
Il affichait 129 090 juste après et **129 129** à la livraison, sans génération de plus. La limite est entre-temps passée
à 158 500 (recharge). Le compteur est partagé avec d'autres sessions et se met à jour en différé (RETEX §103).

## Durée

3:35 → **4:06** (246,4 s) : +47,1 s d'ouverture et 0,9 s de tenue de l'accueil, −15,9 s d'ancienne ouverture.
L'ouverture fait 47,1 s, un peu au-dessus de la fourchette « environ 30 à 45 s ». La QA a demandé d'allonger d'≈ 0,9 s la
pause avant n6 pour laisser lire la comparaison.

## Écarts connus

- Les graphiques du tableau de bord de l'animation sont dessinés (illustration), pas des captures. Le gain de vitesse est
  montré qualitativement (barre lente puis rapide), sans durée.
- « Un modèle ne stocke rien » : vrai par défaut. La persistance des modèles et le cache ne sont pas évoqués (formulation
  voulue par la demande ; la persistance est vouée à l'abandon au profit des transformations).
- « Dernière exécution : 6:00 » et « job » suivent l'écran filmé et la démonstration (« 6:00 », « Job quotidien »),
  plutôt que « 6 h 00 » et « tâche ».
- Écarts hérités de la vidéo (inchangés) : voir `projets/transformations-avance/LIVRAISON.md` et la QA de fusion.
- `fiche.json` reprend les numéros de playlist de `playlists.json` sur cette branche (« Paramètres SQL… » Avancé n° 04).

## QA indépendante

Sous-agent Opus 5.5, effort `high`, sans mes conclusions (≈ 10 min, 63 actions), lisibilité en critère explicite :
rapport complet dans `qa/QA.md`. Verdict : **livrable après deux corrections, aucun bloquant**. Corrections faites par un
nouveau rendu de l'ouverture et des deux montages, sans voix nouvelle (0 crédit).

| Point | Constat | Suite |
|---|---|---|
| à corriger | voix en avance de 0,4 s sur l'animation dans la version habillée : `geler_avant` de 0,4 s du segment d'ouverture (fondu depuis la miniature) non compensé dans les instants des voix | voix de la version habillée décalées de +0,4 s (`voix_hab` dans `construire.py`) ; contrôlé (« stocke » à 4,22 s) |
| à corriger | carte « Transformation » de la comparaison visible ≈ 1 s | pause avant n6 portée à 1,5 s, carte affichée sur « Refaites », scène tenue jusqu'au début de n6 : ≈ 2,7 s lisible |
| mineur | pastille « Pour chacun, à chaque ouverture » brève (1,2 s) | affichée dès « chacun » (≈ 2,2 s) |
| mineur | « Tout est recalculé » écrit deux fois (carte et pastille) | pastille retirée (la carte et les engrenages restent) |
| mineur | comparaison au tiers central de l'image | cartes agrandies (700×440, titres 56 px, lignes 40 px) |
| mineur | pendant « Voyons comment en créer une », seul le titre change | schéma de la contrepartie estompé à 45 % avant le fondu vers Metabase |
| mineur, gardés | ouverture de 46-47 s ; nuance « par défaut » ; « une fois » ; « une requête SQL » ; « 6:00 » et « job » | écarts acceptés (voir ci-dessus) |

Vérifié correct par la QA : déroulé et ordre des points, exactitude contre la documentation et la démonstration, absence
de chiffre inventé et de mention de la conversion, lisibilité (≥ 30 px, pas de chevauchement), style de l'Avancé 01,
orthographe, son (niveaux, claquements, silences), miniature, suite et fin identiques, format.
