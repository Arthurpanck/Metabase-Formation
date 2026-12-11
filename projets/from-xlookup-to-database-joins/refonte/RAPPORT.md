# Rapport : refonte de l'Intermédiaire 05, « Jointures Metabase : relier plusieurs tables et choisir le bon type »

11 décembre 2026, branche `claude/jointures-refonte`. Les fichiers livrés sont dans ce dossier :

| Fichier | Durée | Format |
|---|---|---|
| `Jointures Metabase - relier plusieurs tables et choisir le bon type.mp4` (habillée) | **295,9 s (4:56)** | 1920×1080, 30 i/s, H.264, AAC 48 kHz stéréo, **−16,1 LUFS**, crête vraie −1,2 dBFS |
| `… (sans habillage).mp4` | 292,9 s | même format |
| `… - miniature.png` | — | 1280×720, titre « Les jointures dans Metabase », pastille Intermédiaire |

- **Fiche d'intégration** : `fiche.json`.
- **Ancienne version** : 5:38. Elle remplace aussi l'Intermédiaire 06, de 1:13.
- **Non modifiés** : `videos_fr_entreprise/`, `playlists.json` et `PLAYLISTS.md`.

## Ce que voulait l'utilisateur, et ce qui a été fait

| Demande | Réalisation |
|---|---|
| 1. Une ouverture en motion design sur le *pourquoi* | 0:02-0:34. Une entreprise et ses outils (boutique en ligne, CRM, catalogue, facturation), chacun avec sa table. La question « Quel chiffre d'affaires par catégorie de produit ? » a besoin de deux tables : le Total est dans Commandes, la Catégorie dans Produits. Les deux colonnes ID produit sont reliées : c'est la clé commune, donc une jointure. |
| 2. Le *comment*, expliqué comme un concept, sans RECHERCHEX ni tableur | 0:35-1:20. **« Ligne par ligne, grâce à la clé »** : on lit l'ID produit de la commande 1, on balaie Produits jusqu'au produit 4, puis son nom et son prix « volent » dans le résultat. Toutes les lignes suivent. Enfin, une colonne Total = Prix × Quantité. **« Une bonne clé de jointure »** (complément demandé) : la clé est présente des deux côtés, ses valeurs se correspondent, et l'idéal est un identifiant unique. Sinon, on la fabrique (Prénom + Nom → Nom complet, annonce de la fin). Toutes les mentions de RECHERCHEX, d'Excel et de tableur sont retirées, voix comprise. |
| 3. Des colonnes de plusieurs tables dans une même question, et à quoi ça sert | 1:20-2:04 : **prise nouvelle**. On part de la table Commandes (des montants, pas de catégorie). Puis « Éditeur », « Joindre des données », Produits, et la clé « ID produit » des deux côtés. « Visualiser » montre les colonnes de Produits à droite, dont Catégorie. Enfin « Résumer », « Somme de Total », regroupé par « Catégorie » (section Produits) : le graphique du chiffre d'affaires par catégorie, avec le survol de Widget (423 667,5). |
| 4. Garder les types de jointure et la démo des 4 types (9 décembre) | Pour les types, la **voix d'origine** est reprise (2:04-3:16). Seuls « notre LEFT JOIN » est retiré, sans crédit, puisque le SQL n'est plus montré. La **démo des 4 types** est reprise image et voix (3:16-4:05). |
| 5. Refaire tous les motion designs au style récent | Fond clair, Lato, bleu #509EE3, texte marine, panneaux blancs ombrés, vrais tableaux. Concerne l'ouverture, le concept, la clé, les types (Venn, mot-clé SQL, résultat qui se construit, badges du nombre de lignes, cellules vides hachurées), « Quelle jointure choisir ? », la carte « Pour aller plus loin » et le résumé. |
| Complément : fusionner l'Intermédiaire 6 | 4:04-4:43. Une carte « Pour aller plus loin » : pas d'identifiant commun, on fabrique la clé avec concat(First Name, " ", Last Name) = Name. Puis la prise et la voix de la **048 remontée sans la démo « 1 = 1 »** (branche `main`, RETEX §93 de `main`), de « Nouveau, puis Question » à « La jointure marche. ». |
| 6. Titre et miniature | « Jointures Metabase : relier plusieurs tables et choisir le bon type » (**67 caractères**, compte Python). Miniature « Les jointures / dans Metabase » ; la vignette montre le plan « Ligne par ligne ». |

## Plan (instants de la vidéo habillée ; version non habillée = −2,5 s)

| Instants | Contenu | Origine |
|---|---|---|
| 0:00-0:02 | miniature d'ouverture | `habiller.py` |
| 0:02-0:34 | ouverture (o1-o6) | motion design nouveau, voix nouvelle |
| 0:35-1:01 | concept ligne par ligne (c1-c5) | motion design nouveau, voix nouvelle |
| 1:01-1:20 | une bonne clé de jointure (k1-k3) | motion design nouveau, voix nouvelle |
| 1:20-2:04 | démo Metabase, base d'exemple (d1-d7) | prise nouvelle (6ᵉ prise), voix nouvelle |
| 2:04-3:16 | types de jointure puis « Quelle jointure choisir ? » (p01-p12) | motion design refait ; voix de la vidéo livrée, 192,40-266,367 s, 209,62-211,14 retiré |
| 3:16-4:05 | démo des 4 types dans Metabase (base « test ») | vidéo livrée, 266,367-315,433 s (image et voix) ; pastille « Petite base « test » : 11 commandes · 10 produits » ajoutée sur les 5 premières secondes |
| 4:04-4:11 | « Pour aller plus loin » (t1) | motion design nouveau, voix nouvelle |
| 4:11-4:43 | jointure sur une expression personnalisée | 048 sans « 1 = 1 » (`main`), 7,3-38,7 s, image et voix ; son coupé de 7,3 à 7,9 s (fin de « Je vous montre ») |
| 4:42-4:55 | en résumé (f1-f2) | motion design nouveau, voix nouvelle |
| 4:55-4:56 | carte de fin | `habiller.py` |

Raccords : fondus enchaînés de 0,4 s entre les blocs (`remonter.py`).

## Texte complet

**Répliques nouvelles** : 24 répliques, voix Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST, une génération par réplique.

1. **o1** En entreprise, les données sont rarement dans une seule table.
2. **o2** Les ventes viennent de la boutique en ligne, les clients du CRM, les produits du catalogue.
3. **o3** Chaque outil a sa propre table. Or, une question simple les mélange souvent : quel chiffre d'affaires par catégorie de produit ?
4. **o4** Les montants sont dans les commandes, la catégorie dans les produits.
5. **o5** Aucune table ne répond seule. Mais les deux partagent une colonne : l'ID produit.
6. **o6** Cette clé commune permet de les relier : c'est le rôle d'une jointure.
7. **c1** Imaginons deux petites tables : Commandes et Produits.
8. **c2** À chaque commande, on lit son ID produit, et on cherche le produit qui porte le même.
9. **c3** On ramène alors ses colonnes à côté : son nom et son prix.
10. **c4** Et ainsi pour chaque ligne : une seule table, plus large, réunit les deux.
11. **c5** On peut enfin calculer ce qu'aucune table ne permettait seule : prix fois quantité, le total de chaque commande.
12. **k1** Une jointure repose sur la clé : une colonne présente des deux côtés, avec des valeurs qui se correspondent.
13. **k2** L'idéal est un identifiant unique, comme l'ID produit : chaque commande trouve alors un seul produit.
14. **k3** Et si cette clé n'existe pas, on peut la fabriquer : nous le verrons à la fin.
15. **d1** Sur la base d'exemple de Metabase, la table Commandes a des montants, mais aucune catégorie.
16. **d2** Un clic sur « Éditeur », puis sur « Joindre des données », et on choisit « Produits ».
17. **d3** On indique la clé commune : « ID produit », des deux côtés.
18. **d4** « Visualiser » : les colonnes de Produits arrivent à droite, avec la catégorie.
19. **d5** Retour à l'éditeur. Dans « Résumer », on prend la somme du total.
20. **d6** Et on regroupe par « Catégorie », qui vient de Produits.
21. **d7** Voici le chiffre d'affaires par catégorie : impossible à calculer avec une seule des deux tables.
22. **t1** Allons plus loin : sans identifiant commun, on fabrique la clé avec une expression personnalisée.
23. **f1** Retenez : une jointure relie deux tables par une colonne commune, la clé.
24. **f2** Elle réunit des colonnes de plusieurs sources dans une même question, et son type décide des lignes gardées.

d2, d5 et d6 sont coupées en deux au creux entre deux mots, pour laisser le temps aux gestes, sans crédit : avant « et on choisit », avant « Dans », avant « par ».

**Répliques reprises**, types de jointure (section du 9 décembre) :

- Mais si une commande ne trouve pas son produit ? Tout dépend du type de jointure.
- Ajoutons une onzième commande, pour un produit 11 qui n'existe pas.
- À l'inverse, les produits 1, 3 et 10 n'ont jamais été commandés.
- La jointure externe gauche ~~notre LEFT JOIN~~ garde toute la table de gauche, ici les commandes.
- La commande 11 y figure, mais sans nom ni prix : on obtient 11 lignes.
- La jointure interne ne garde que ce qui correspond des deux côtés : 10 lignes, sans la commande 11.
- La jointure externe droite fait l'inverse : elle garde toute la table de droite, les produits.
- Les produits 1, 3 et 10 s'ajoutent, sans commande ; la commande 11 reste exclue : 13 lignes.
- Enfin, la jointure externe complète garde tout, des deux côtés : 14 lignes.
- Pour choisir : que voulez-vous garder ? Toutes les commandes ? Jointure externe gauche, le type par défaut.
- Seulement les lignes complètes ? Jointure interne. Tous les produits ? Jointure externe droite.
- Et tout, pour comparer les deux tables ? Jointure externe complète.

**Répliques reprises**, démo des 4 types :

- Dans Metabase, nous avons ajouté la même commande 11. On clique sur « Visualiser ».
- Jointure externe gauche : 11 lignes. La commande 11 arrive en dernier, sans prix ni total.
- Revenons à l'éditeur : l'icône entre les deux tables sert à « Changer le type de jointure ».
- Le menu propose les quatre types, y compris l'externe complète. Choisissons « Jointure interne ».
- Un clic sur « Visualiser » : 10 lignes, toutes complètes. La commande 11 a disparu.
- Retour à l'éditeur : on rouvre le menu, et cette fois, on choisit « Jointure externe droite ».
- Puis « Visualiser » : 13 lignes. Les produits 1, 3 et 10 sont là, sans commande ni total.

**Répliques reprises**, Intermédiaire 6 (048 sans « 1 = 1 ») :

- « Nouveau », puis « Question ».
- Je choisis la table « Accounts », puis « Joindre des données » et « People ».
- Pour la condition de jointure, côté « Accounts », il n'y a qu'un « First Name » et un « Last Name ».
- Je choisis « Expression personnalisée ».
- Je colle la formule, un concat de « First Name » et « Last Name ».
- Et côté « People », une colonne « Name » : je la prends.
- « Aperçu » : la jointure marche.

**Retirées de l'ancienne version** :

- la face cam traduite et les incrustations RECHERCHEV / RECHERCHEX ;
- les tableurs animés ;
- l'éditeur et le SQL de la vidéo officielle ;
- la transition « C'est une jointure externe gauche… » ;
- « Au fond, RECHERCHEX se comporte comme une jointure externe gauche » ;
- l'ancienne conclusion (« Rien de très différent de ce que vous faites déjà dans Excel ou Google Sheets ») ;
- dans la 6 : la carte de titre, « Voyons comment… », « Je vous montre », « Plutôt cool ! Amusez-vous bien ! » et la carte de fin.

## Affirmations vérifiées

**Chiffre d'affaires par catégorie**, base d'exemple, API `dataset`, Orders ⟕ Products sur `PRODUCT_ID = ID` :

- Doohickey 297 270,99, Gadget 406 621,25, Gizmo 383 061,95, Widget 423 667,50.
- Total 1 510 621,68 sur 18 760 commandes et 200 produits.
- Le graphique de la prise affiche ces valeurs ; l'infobulle de Widget indique 423 667,5.

**Tables et colonnes** :

- Orders n'a aucune colonne catégorie ; Products n'a aucun montant de vente : ni l'une ni l'autre ne permet le calcul seule.
- Les lignes montrées dans l'ouverture sont de vraies lignes de la base d'exemple : commandes 1-5 (Total, ID produit), produits 14, 94, 105, 123 et 132, clients 1-3, factures 1-3.

**Concept et types** (base « test » de la section du 9 décembre) :

- Commandes 1-10 (ID produit, Quantité) ; produits 1-10 (Nom, Prix).
- Le Total = Prix × Quantité affiché est juste, par exemple 2 × 73,99 = 147,98.
- La commande 11 et les produits 1, 3 et 10 sont sans correspondance.
- On obtient 11, 10, 13 et 14 lignes ; pour la jointure droite, les lignes sont dans l'ordre de Metabase.

**Pour aller plus loin** :

- Macy Kub, Kim Cormier et Princess Tillman sont de vraies paires Accounts / People : `first_name || ' ' || last_name = name`.
- 2 497 correspondances en tout.

**Libellés de l'écran** (0.65.6.1, relevés avec `--debug --explore`) :

- « Éditeur », « Joindre des données », « Sample Database », « Produits », « ID produit » ;
- « Visualiser », « Résumer », « Somme de ... », « Total » ;
- « Choisissez une colonne pour regrouper par », « Catégorie ».

`glossaire.py verifier script_fr.json storyboard.json --ecran travail/jr/explore` : **0 bloquant**.

## Crédits ElevenLabs

- **1 961 caractères envoyés**, sur un plafond de 2 000.
- **Détail** : 20 répliques validées (1 577 caractères, dont la réplique test o1), puis 4 ajoutées après accord de la session parente (k1, k2, k3, t1 : 384 caractères).
- **Générations** : une par réplique, aucune régénération.
- **Compteur du compte** : 4 326 → 3 291 restants, d'après le dernier relevé. Il se met à jour en différé et il est partagé avec d'autres sessions : il ne mesure pas exactement la consommation.

## Contrôles

**Transcription** : Whisper `medium` sur la version finale. Tout le texte est là, dans l'ordre. Aucune mention de RECHERCHEX, d'Excel, de tableur ni de Google. Aucun silence de plus de 2 s : le plus long fait 1,8 s.

**Son** :
- −16,1 LUFS en global ; crête vraie −1,2 dBFS après un limiteur.
- Sur la version sans limiteur, par passage : ouverture −16,6, démo −16,6, types −16,4, démo des 4 types −16,3, carte −16,5, partie 6 −16,3, résumé −16,7.
- Chaque clip a été contrôlé avant le montage : premier mot juste, aucun claquement de fin.

**Gestes** (`vitesse_curseur.py`, prise 6) :
- Arrêt avant chaque clic : 0,61 à 1,05 s. Plus aucun survol d'en-tête : les survols se font sur des cellules.
- Le survol final passe sous l'axe : aucune infobulle en chemin.
- Une seule pointe de vitesse dépasse 1 600 px/s : vers « Résumer », pendant l'entrée du zoom.

**Prise** :
- `--debug` TERMINÉ deux fois avant chaque prise, après `--reset` et avec un compte neuf.
- Rendu avec `--t0` = `raw.mkv.t0` + 0,27 s : c'est le retard d'affichage mesuré, médiane de 17 trajets.

**Habillage** : miniature d'ouverture ; carte de fin 1,7 s après la dernière parole ; contrôle Whisper avant et après identique.

**Planches** : des planches de toute la vidéo à 0,5 i/s, et des images de chaque raccord.

## QA indépendante (Opus 5.5, effort `high`, `travail/jr/qa/QA.md`)

**Verdict** : publiable après corrections. 0 bloquant, 4 « à corriger », 10 mineurs.

**Les 4 « à corriger » sont corrigés** :

- **AC-1** : le trait orange barrait la pastille de l'expression, qui débordait sur le panneau People. Les traits passent maintenant sous une carte sur deux lignes, placée entre les panneaux.
- **AC-2** : le survol final balayait les 4 barres et faisait clignoter 4 infobulles. Le curseur descend maintenant sous l'axe, fait deux demi-trajets horizontaux à environ 600 px/s, puis monte sur Widget.
- **AC-3** : les fiches de colonne masquaient les données au survol des en-têtes. Les survols se font maintenant sur des cellules (prise 6).
- **AC-4** : les traits de liaison traversaient la colonne Quantité. Ils partent maintenant du bord du panneau, y compris dans la vignette de la miniature.

**7 mineurs corrigés** :

- **M-1** : limiteur, crête −1,2 dBFS.
- **M-2** : la partie 6 commence 0,9 s avant la parole, sur une image nette.
- **M-3** : la carte « Facturation » apparaît sur « Chaque outil a sa propre table ».
- **M-4** : le badge « unique » est déplacé au-dessus de la colonne.
- **M-5** : une pastille « Petite base « test » » marque le changement de base.
- **M-7** : au changement de type, les lignes changent de rang en fondu ; elles ne se croisent plus.
- **M-8** : le second zoom est remonté, le menu « regrouper par » est entier.

**Mineurs gardés** :

- **M-6** : noms anglais de la partie 6 (reprise demandée).
- **M-9** : deux trajets à la limite du seuil.
- **M-10** : carte de fin brève (habillage commun).

Ces corrections n'ont pas été soumises à une seconde passe de QA indépendante. Je les ai vérifiées moi-même : planches, transcription, sonie et vitesse du curseur.

## Écarts connus

**Deux versions de Metabase** :
- 0.65.6.1 pour la démo nouvelle et celle des 4 types.
- 0.65.6.2 pour la partie reprise de la 6 : cadre bleu de la vidéo d'origine, noms anglais (Accounts, People), narration à la 1re personne (« Je choisis… »).
- Ce n'est pas une nouvelle prise, pour garder sa voix : la carte « Pour aller plus loin » fait la transition.

**Libellés et écran de Metabase** :
- Les colonnes jointes s'appellent « Produits - ID produit → Catégorie » : c'est le nom d'alias de Metabase 0.65.6.1 pour une jointure créée dans l'éditeur.
- L'écran réel « On fait de la science… » reste environ 0,5 s après chaque « Visualiser ».

**Démo des 4 types** :
- Elle utilise la petite base « test » (11 commandes, 10 produits), signalée par une pastille.
- Elle exécute 3 types sur 4 ; le 4e (externe complète) est montré dans le menu, comme dans la version du 9 décembre.

**Voix et transcription** :
- Whisper `medium` entend « identifier en commun » pour « identifiant commun » (t1) ; `large-v3` le transcrit correctement.
- La voix reprise « Au fond… » de l'ancienne version n'existe plus.

**Deux trajets à la limite du seuil de lisibilité** : moyenne d'environ 1 050 px/s, pointe sous 1 600 px/s.
