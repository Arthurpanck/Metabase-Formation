# « Métadonnées d'un modèle Metabase : noms, descriptions et types » (création originale, 11 décembre 2026)

**Demande** : une vidéo courte, didactique et sympathique sur les métadonnées d'un modèle (création, sans vidéo anglaise),
à placer juste après « Modèles Metabase » (Intermédiaire 07). Metabase **0.65.9.3** (fr, édition libre), base d'exemple,
plein cadre 1600×900 CSS, voix Clémence (`eleven_v4`). Branche `claude/metadonnees-modele`.

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `Métadonnées d'un modèle Metabase - noms, descriptions et types.mp4` | vidéo habillée (miniature Intermédiaire, carte de fin commune) — **139,4 s (2:19)**, 1920×1080, 30 i/s, −16,4 LUFS |
| `Métadonnées d'un modèle Metabase - noms, descriptions et types (sans habillage).mp4` | la même avant habillage — 135,8 s |
| `Métadonnées d'un modèle Metabase - noms, descriptions et types - miniature.png` | miniature 1280×720 « Métadonnées / d'un modèle », pastille Intermédiaire |
| `fiche.json` | titre, titre_miniature, playlist, rang 8 (justifié), description au format PLAYLISTS.md, hashtags, documentation, prérequis, pourquoi_ici, durée |
| `README.md` | fichiers du projet et commandes pour refaire la vidéo |
| `verif_droits/` | test des droits (scripts, résultats bruts, captures) |
| `qa/QA.md` | rapport de la QA indépendante |

## Plan (durées de la version non habillée)

1. **Ouverture en motion design** (0-44 s environ) : « Les métadonnées, une donnée sur la donnée » ; la colonne brute
   `cust_seg_cd` (BAS, PRE, BUS… « des codes, mais lesquels ? ») ; sa fiche de métadonnées qui se remplit (« Nom
   d’affichage » → « Segment client », « Description » → « Offre souscrite : BAS = Basic, BUS = Business, PRE =
   Premium. », « Type de colonne » → « Catégorie », puis « Afficher comme » et « Cette colonne doit apparaître dans… ») ;
   l'en-tête de la colonne devient « Segment client ».
2. **Pourquoi les renseigner** (motion design) : 1. vos collègues comprennent (infobulle d'en-tête, comme dans
   Metabase) ; 2. Metabase sait quoi en faire (Devise : 6199.9 → 6 199,90 et « ($) » ; Clé d’entité : la fiche du compte ;
   URL · Lien : « Ouvrir la fiche ») ; 3. indispensable pour un modèle SQL (ce que Metabase voit : nombre, texte ; le
   sens : Clé d’entité, Catégorie, Devise, URL) ; 4. les questions construites sur le modèle en héritent.
3. **Démonstration réelle** sur le modèle SQL « Comptes clients » (collection « Ventes ») : « … » > « Modifier les
   métadonnées » ; acct_id : « Colonne de la base de données associée » > Accounts > ID (Metabase reprend le nom « ID » et
   le type « Clé d’entité ») ; cust_seg_cd → « Segment client », description des codes, « Catégorie » ; rev_tot →
   « Chiffre d'affaires », « Devise » ; crm_lnk → « Fiche CRM », « URL », « Texte du lien » : « Ouvrir la fiche »,
   « Vues détaillées uniquement » ; « Enregistrer les modifications ». Effets : en-têtes clairs et montants en dollars,
   description au survol de l'en-tête, clic sur l'ID → vue détaillée avec « Fiche CRM : Ouvrir la fiche » (absente du
   tableau), « Filtre » (nouvelle question à partir du modèle) : noms clairs et description au survol de ⓘ.
4. **Qui peut les modifier ?** (carte animée) : pas besoin d'être administrateur ; accès « Gérer » sur la collection du
   modèle ; pour un modèle SQL, « Créer des requêtes » au niveau « Constructeur de requêtes et natif » (comme pour modifier
   sa requête) ; « Métadonnées des tables » : administrateurs.
5. **À retenir** (carte animée) : nommez pour un humain ; décrivez ce que la colonne contient vraiment ; typez chaque
   colonne d'un modèle SQL.

## Texte complet (Clémence, `eleven_v4`, une génération par réplique)

| id | texte (écran, glossaire) | texte_oral (lu) | car. |
|---|---|---|---|
| o1 | Une métadonnée, c'est une donnée sur la donnée. |  | 47 |
| o2 | Prenez cust_seg_cd : des codes, mais lesquels ? | Prenez cust seg CD : des codes, mais lesquels ? | 47 |
| o3 | Ses métadonnées le disent : un nom, « Segment client », une description des codes, un type, « Catégorie ». |  | 106 |
| o4 | Sans oublier sa mise en forme et sa visibilité. |  | 47 |
| p1 | Pourquoi les renseigner ? D'abord, vos collègues comprennent chaque colonne. |  | 76 |
| p2 | Ensuite, Metabase sait quoi en faire : des dollars, la fiche d'un compte en un clic, un lien au texte lisible. |  | 110 |
| p3 | Pour un modèle SQL, c'est vital : Metabase y voit du texte et des nombres, pas leur sens. |  | 89 |
| p4 | Et chaque question construite sur le modèle en hérite. |  | 54 |
| d1 | Voici « Comptes clients », un modèle SQL aux noms bien techniques. |  | 66 |
| d2 | Menu à trois points, puis « Modifier les métadonnées ». |  | 55 |
| d3 | acct_id identifie le compte : je l'associe à « Accounts », « ID ». Metabase reprend son nom et le type « Clé d’entité ». | D'abord, l'identifiant du compte : je l'associe à Accounts, ID. Metabase reprend son nom et le type Clé d’entité. | 120 |
| d4 | cust_seg_cd devient « Segment client », je décris ses codes, et je choisis « Catégorie ». | La colonne des codes devient Segment client, je décris ses codes, et je choisis Catégorie. | 89 |
| d5 | rev_tot devient « Chiffre d'affaires », type « Devise » : place aux dollars. | Le total devient Chiffre d'affaires, type Devise : place aux dollars. | 76 |
| d6 | crm_lnk devient « Fiche CRM », type « URL », texte de lien « Ouvrir la fiche ». Et « Vues détaillées uniquement ». | Le lien du CRM devient Fiche CRM, type URL, texte de lien Ouvrir la fiche. Et Vues détaillées uniquement. | 114 |
| d7 | J'enregistre. |  | 13 |
| d8 | Le modèle parle enfin votre langue. Et au survol, la description apparaît. |  | 74 |
| d9 | Un clic sur un ID ouvre la vue détaillée… avec la « Fiche CRM », absente du tableau. |  | 84 |
| d10 | Et une nouvelle question, via « Filtre », reprend noms et descriptions. |  | 71 |
| r1 | Qui peut le faire ? Pas besoin d'être administrateur : il faut « Gérer » sur la collection et, pour un modèle SQL, « Créer des requêtes » en SQL natif. Les « Métadonnées des tables » restent aux administrateurs. |  | 211 |
| k1 | À retenir : nommez pour un humain, décrivez ce que la colonne contient vraiment, typez chaque colonne d'un modèle SQL. |  | 118 |
Total des `texte` : 1667 caractères ; **envoyé à ElevenLabs : 1 614 caractères** pour les 20 répliques (texte_oral, sans « »), puis 89 pour p3 reformulée après la QA (total 1 703, plafond 1 800). Silences de 0,8 à 1 s insérés après coup aux virgules de d4, d5, d6 (`silences.py`, aucun crédit) pour laisser aux trajets du curseur une vitesse lisible.
Rédaction : sous-agent « rédacteur voyant » (Opus 5.5, effort `high`) à partir des intentions du storyboard, des
captures FR (`contexte_ecran.py`) et de la liste des faits vérifiés ; relu et retouché (p2) par le chef d'orchestre.
Contrôle terminologique : `glossaire.py verifier script_fr.json storyboard.json --ecran travail/metadonnees/ecran` à
**0 bloquant** (les 3 bloquants initiaux de r1, « Gérer », « Créer des requêtes », « Métadonnées des tables », venaient de
l'absence de capture des pages d'administration : pages Autorisations > Données, Autorisations > Collections et
Métadonnées des tables capturées en `--explore`, aucun contournement).

## Affirmations vérifiées (documentation ET interface 0.65.9.3)

| Affirmation | Interface (0.65.9.3) | Documentation |
|---|---|---|
| Une métadonnée de colonne : nom d'affichage, description, type, mise en forme, visibilité, « Afficher comme » | éditeur « Modifier les métadonnées » : « Nom d’affichage », « Description », « Colonne de la base de données associée », « Type de colonne », onglets « Paramètres » (« Cette colonne doit apparaître dans… », « Afficher comme ») et « Mise en forme » | `doc_fr/data-modeling/models/models.html` (« Ajouter des métadonnées aux colonnes d’un modèle ») |
| Dans un modèle SQL, Metabase connaît le type de données mais pas le sens | modèle brut : icônes # / T / calendrier dans « Filtre », filtres de dates complets, « Somme », « Distribution » ; infobulle d'en-tête « Aucune description · Aucun type spécial » ; résultat de `/api/dataset` : `base_type` renseigné, `semantic_type` vide | models.html : « si vous utilisez SQL, vous devrez remplir ces métadonnées manuellement » ; « Si vous ne définissez qu’une seule métadonnée, définissez le Type de colonne » |
| Typer chaque colonne d'un modèle SQL | — | models.html (Type de colonne) ; semantic-types.html (« Définir les types sémantiques dans les modèles… ») |
| Devise → montants en dollars | « Chiffre d'affaires ($) » dans l'en-tête, 2 décimales | semantic-types.html (Format d’affichage : Devise) |
| Clé d’entité → vue détaillée au clic | clic sur l'ID 1 → vue détaillée | models.html (« vue détaillée (lorsque vous cliquez sur la clé d’entité…) ») |
| « Vues détaillées uniquement » | « Fiche CRM » absente du tableau, présente dans la vue détaillée | models.html (« Cette colonne doit apparaître dans… ») |
| URL affichée comme lien au texte lisible | type « URL » → « Afficher comme » passe sur « Lien », champ « Texte du lien » ; tableau et vue détaillée : « Ouvrir la fiche » | models.html (« Afficher comme : Lien ») ; semantic-types.html (URL) |
| Colonne de la base de données associée → Metabase reprend nom et type | Accounts > ID : nom remplacé par « ID », type « Clé d’entité » | models.html (« Colonne de la base de données associée ») |
| Noms et descriptions visibles par les autres ; les questions construites sur le modèle en héritent | infobulle d'en-tête (description + « Catégorie ») ; liste « Filtre » (nouvelle question à partir du modèle) : noms, description au survol de ⓘ | models.html (« mettre à jour les descriptions… excellents points de départ ») |
| Droits | test réel (ci-dessous) | `doc_fr/permissions/collections.html` (Accès Gérer ; « Pour modifier la requête d’une question existante… permissions de données ») ; `data.html` (Créer des requêtes ; « Gérer les métadonnées de table » : offres Pro et Enterprise seulement) |

**Volontairement non affirmé** (faux ou non confirmé en 0.65.9.3) : « sans métadonnées, pas d'exploration avec
l'éditeur de requête ni de filtres adaptés » (un modèle SQL brut se filtre et se résume déjà ; la voix dit « Metabase
filtre ses colonnes sans connaître leur sens ») ; « Catégorie donne un filtre à cases » (sur une colonne SQL, le filtre
reste « Contient » + saisie libre) ; « les URL deviennent cliquables » (elles le sont déjà en « Afficher comme :
Automatique » ; l'apport montré est le texte du lien).

## Test des droits (compte non administrateur, interface ET API)

Groupe « Test métadonnées » ; « Tous les utilisateurs » réglé sur « Créer des requêtes : Non » et sans accès à « Ventes ».

| Collection | Créer des requêtes (Sample Database) | Interface : « Modifier les métadonnées » | Interface : « Enregistrer les modifications » | API `PUT /api/card/:id` (result_metadata) | API : modifier la requête | Métadonnées de table (`PUT /api/field/:id`, `/admin/datamodel`) |
|---|---|---|---|---|---|---|
| Gérer | Non | présent (83 %), onglet « Requête » grisé | **grisé** | 200 (accepté) | 403 | 403 |
| Gérer | Constructeur de requêtes uniquement | présent | **grisé** | — | — | — |
| Gérer | Constructeur de requêtes et natif | présent | **actif** (enregistré, 200) | 200 | 200 | 403, `/unauthorized` |
| Voir | Constructeur de requêtes et natif | — | — | 403 | — | — |

Conclusion portée dans la vidéo : pas besoin d'être administrateur ; il faut « Gérer » sur la collection du modèle et,
pour un modèle SQL, « Créer des requêtes » au niveau natif (par l'interface ; l'API accepte sans, écart signalé) ; la
requête du modèle demande la même chose ; les métadonnées des tables restent aux administrateurs (édition libre ; la
permission « Gérer les métadonnées de table » n'existe qu'en Pro/Enterprise, non présentée). Non testé : un modèle
construit dans l'éditeur de requête (le niveau « Constructeur de requêtes uniquement » suffit-il ? non affirmé).
Détail et captures : `verif_droits/README.md`.

## Crédits ElevenLabs

- Envoyés : **1 703 caractères** = 20 répliques (1 614, une génération chacune, test sur o1 d'abord) + **p3 régénérée
  une fois** (89) pour une correction de texte demandée par la QA (« Metabase filtre ses colonnes sans connaître leur
  sens » était ambigu à l'oreille), pas pour « réessayer ». Plafond de 1 800 respecté. Aucun clip régénéré pour un
  défaut de prononciation (tous contrôlés au Whisper medium : premier mot présent, pas de claquement, écarts = homophones).
- Compteur (partagé, mis à jour en différé) : 128 138 / 131 000 au départ (2 862 restants, relevé avant génération) ;
  129 129 / 158 500 à la livraison (le compte a été rechargé pendant la session).
- **Écart de méthode à signaler** : la régénération de p3 a été lancée dans la même commande qu'un `glossaire.py
  verifier` qui affichait 3 bloquants (la chaîne testait la sortie de `grep`, pas le code retour). Ces 3 bloquants
  étaient des faux positifs de minutage (storyboard réécrit avec les temps du brouillon, script aux temps de la voix,
  PIÈGES v71) et ne concernaient pas p3 (« Modifier les métadonnées », « Clé d’entité », « Métadonnées des tables »,
  attribués à de mauvaises phrases) ; refait avec les temps de la voix : **0 bloquant**. Le contrôle doit se faire avec
  `storyboard_voix.json` (ou un storyboard aux temps de la voix), et sur le code retour.

## Durée

**2:19** habillée (139,4 s : miniature 2,5 s + 135,8 s + carte de fin), dans la fourchette demandée (2 à 3 min). Ouverture
animée ≈ 47 s, démonstration ≈ 63 s, droits + récapitulatif ≈ 25 s.

## Contrôles

- **Calage voix → gestes** : `--debug` à chaque version : 0 « MOT INTROUVABLE », 0 ancre non monotone ; gestes enchaînés
  au plus tôt quand la voix va plus vite que la frappe. QA : gestes de d1 à d10 à moins d'1 s de leur mot (v5 : clic
  « Filtre » recalé sur son mot).
- **Lisibilité** : `vitesse_curseur.py` sur la v1 (trajets éclair repérés et allongés), arrêt de 0,45 s avant les clics
  clés (`cliquer()`), planches à 2 i/s et images à 10 i/s autour des gestes (v1 à v5), plus aucun zoom pendant l'édition.
- **Whisper medium** sur la vidéo finale : tout le texte, dans l'ordre (92 % de mots identiques ; écarts = homophones :
  ses/ces, pluriels muets, nommez/nommer, cust/qust).
- **Sonie** −16,4 LUFS, crête −4,4 dBFS ; plus long silence 3,17 s (H 75,4 : choix du type « Catégorie » à l'image),
  hors miniature ; fin 1,7 s après la dernière parole (habillage commun).
- **Terminologie** : `glossaire.py verifier … --ecran` à 0 bloquant (glossaire 0.65.9.3 extrait, captures de la
  démonstration + pages d'administration citées par la carte des droits).
- **Habillage** : `habiller.py --titre $'Métadonnées\nd\'un modèle' --playlist Intermédiaire --mode contenu` ;
  planche `qa/planche_habillage.png` (1re image = titre animé, dernière image = récapitulatif complet).

## Écarts connus

- **Consigne corrigée par la vérification** (validé par la session parente) : un modèle SQL sans métadonnées s'explore
  déjà (types de données connus) ; « Catégorie » sur une colonne SQL ne donne pas de liste à cocher ; URL et e-mails sont
  déjà cliquables. La vidéo ne dit que ce qui a été vérifié.
- **Incohérence interface / API (à connaître)** : sans « Créer des requêtes » natif, l'interface grise « Enregistrer les
  modifications » des métadonnées d'un modèle SQL, mais l'API `PUT /api/card/:id` (result_metadata) les accepte (200).
  La vidéo suit l'interface.
- **Metabase devine le type sémantique d'après le nom de colonne** : une colonne nommée `…url` est typée « URL » dès la
  1re exécution du modèle. La colonne brute du lien s'appelle donc `crm_lnk` (sinon le choix du type « URL » n'aurait rien
  changé, QA passe 1).
- Démonstration avec le compte administrateur (la carte dit qui d'autre peut le faire ; le test non admin est dans
  `verif_droits/`).
- Base d'exemple : noms de tables en anglais (« Accounts », « ID », liste de la colonne associée) ; traduction
  officielle fautive en pied de tableau « Affichage des 2 000 lignes premiers » (non lue) ; « 0 % » rouge à côté de
  « Modifier les métadonnées » et « Revenir à la question enregistrée » visibles dans le menu, non commentés.
- Motion design : graphismes dessinés (valeurs réelles des 3 premières lignes du modèle), pas des captures.
- Numérotation de la fiche : « Métriques » citée en n° 09, c'est-à-dire APRÈS insertion de cette vidéo au rang 8 ; son
  titre peut changer avec la refonte `claude/metriques-refonte` (« Métriques Metabase : créer, réutiliser et ventiler un
  calcul officiel ») : à aligner à l'intégration.
- Non testé : droits pour un modèle construit dans l'éditeur de requête (rien n'est affirmé à ce sujet).

## QA indépendante (sous-agents Opus 5.5, effort `high`, sans mes conclusions)

**Passe 1 (v4)** — `qa/QA.md` : **À CORRIGER**, 0 bloquant, 8 « à corriger », 9 mineurs. Suite donnée :

| Point | Constat | Correction (v5) |
|---|---|---|
| 1 | `crm_url` déjà « URL » avant le geste (Metabase type d'après le nom de colonne) : geste sans effet, contradiction avec « sans connaître leur sens » | colonne brute renommée `crm_lnk` (vérifié : plus de type automatique) ; le choix « URL » fait passer « Afficher comme » sur « Lien » |
| 2 | écran « On fait de la science… » aux anciens noms après « Enregistrer », curseur sur « + Nouveau » ; idem à l'ouverture de l'éditeur | coupes sèches (chargement comprimé à 0,08 s), curseur écarté aussitôt |
| 3-4 | zooms ancrés en haut à droite : en-têtes hors champ, six allers-retours flous | plus aucun zoom pendant l'édition (plein cadre, lisible en 1080p d'après la passe 2) ; rendu `--sans-flou` |
| 5 | clic « Filtre » 1,1-1,3 s avant son mot, pendant un zoom ; page vide zoomée | clic calé sur « filtre » après un arrêt ; zooms recalculés |
| 6 | trajet éclair vers « … » | trajet de 1,2 s, arrêt de 0,45 s avant le clic, zoom du menu une fois ouvert |
| 7 | vue détaillée : curseur hors champ puis traversée | zoom seulement une fois le curseur sur « Ouvrir la fiche » |
| 8 | p3 ambiguë à l'oreille | « Pour un modèle SQL, c'est vital : Metabase y voit du texte et des nombres, pas leur sens. » (1 régénération, 89 caractères) |
| mineurs | infobulle native du bouton « … », focus parasite (Tab), arrêts courts avant « Enregistrer » et l'ID, « vrai seulement en édition libre » | infobulle masquée, `blur()` au lieu de Tab, `cliquer()` (arrêt 0,45 s), « (édition libre) » sur la carte |

**Passe 2 (v5)** — `qa/QA_passe2.md` : **À CORRIGER**, 0 bloquant : toutes les corrections confirmées sauf la 2
(partielle : une image de chargement de 33 ms à l'ouverture de l'éditeur et après l'enregistrement, mineur) ; nouveau
« à corriger » N1 : en plein cadre, trajets éclair entre l'en-tête et le panneau (d4-d6, jusqu'à 1 000 px en 0,1 s),
arrêts de 0,26 s avant les clics d'en-tête. Corrections (v6) : trajets de 1,1 s vers l'en-tête + arrêt de 0,45 s,
retours de 1,3 s vers « Nom d’affichage », place faite par des silences aux virgules de d4-d6 (sans crédit) ; mineurs
N3 (description de « Filtre » tenue jusqu'au fondu), N7 (`crm_url` dans la doc), dézoom du menu fini avant le clic,
premier trajet ralenti. Restent (mineurs, assumés) : « texte de lien » dit au lieu de « Texte du lien » (régénération
évitée), « 0 % » et « Revenir à la question enregistrée » dans le menu, curseur en main 0,3 s après Échap.

**Vérification de la version livrée (v9, après les corrections de la passe 2)** : `vitesse_curseur.py` (`qa/vitesse_curseur_final.txt`) :
plus aucun saut ni trajet de moins de 1,3 s entre l'en-tête et le panneau (≈ 1 000-1 150 px/s, juste au-dessus du seuil
indicatif de 1 000 px/s de l'outil, pointes ≤ 3 000 px/s ; avant : jusqu'à 1 000 px en 0,1 s) ; gestes de d4-d6 à
0-0,8 s de leur mot (« Catégorie » +0,8 s, « Devise » +0,9 s, « URL » +0,65 s) ; Whisper medium (`qa/whisper_final.json`) :
92,1 % de mots identiques, écarts = homophones ; −16,4 LUFS ; fin 1,72 s après la dernière parole ; planches à 3 s
regardées. Pas de 3ᵉ passe de QA indépendante (les deux passes n'ont trouvé aucun bloquant).
