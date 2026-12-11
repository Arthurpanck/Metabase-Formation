# Prise « quatre types de filtres en action » (Emplacement, Nombre, Booléen, ID)

Insérée juste après la section « Types de filtres et regroupement temporel » (projet parent), avant la diapositive
récapitulative. Metabase 0.65.9.3 FR, viewport 1440×836 (même cadre que la section). Départ = dernière image de la
section (vérifié : `debug/001_t0.0_depart.png` identique, écart max 4/255). Durée estimée : **≈ 72 s** (voix à 14 car./s).

## Libellés exacts relevés à l'écran (font foi pour le texte)

Captures : `debug/` (contrôle) et `travail/types/ecran/` (`--explore`, arbres `.aria.yml`).

**Édition** : bandeau « Vous êtes en train d'éditer ce tableau de bord. », « Annuler », « Sauvegarder » ; onglet « Onglet 1 » ;
infobulles des boutons : « Modifier le tableau de bord » (crayon), « Ajouter un filtre ou un paramètre » (entonnoir).

**Menu « Ajouter un filtre ou un paramètre »** (libellé — description) : « Sélecteur de date » — « Plage de dates, date
spécifique… » ; « Regroupement temporel » — « Jour, semaine, mois, année… » ; « Emplacement » — « Pays, État, code postal… » ;
« Texte ou catégorie » — « Contient, est, commence par… » ; « Nombre » — « Entre, supérieur à… » ; « Booléen » — « Vrai,
faux… » ; « ID » — « Clé primaire, ID utilisateur… ».

**Panneau de réglages** : onglets « Paramètres du filtre » / « Filtres liés » (absents pour Nombre et Booléen) ; « Libellé »
(nom par défaut = nom du type : « Emplacement », « Nombre », « Booléen », « ID ») ; « Type de filtre ou de paramètre » ;
« Opérateur de filtre » : Emplacement « Est » ; Nombre « Égal à » par défaut, liste « Égal à », « Différent de », « Entre »,
« Supérieur ou égal à », « Inférieur ou égal à » ; ID « ID numérique » ; Booléen : pas d'opérateur.
« Comment les gens doivent-ils filtrer sur cette colonne ? » : « Liste déroulante » / « Zone de recherche » / « Champ de
saisie » (« Supérieur ou égal à » passe seul sur « Champ de saisie ») ; « Les gens peuvent choisir » : « Plusieurs valeurs » /
« Une seule valeur » ; « Valeur par défaut » : « Aucune valeur par défaut » ; « Toujours exiger une valeur » ; « Déplacer le
filtre » ; « Déconnecter des cartes » (une fois relié) ; « Supprimer » ; « Terminé ».

**Sur chaque carte** : « Colonne à filtrer » + bouton « Sélectionner... » (trois points, pas « … »). Booléen : les 8 cartes de
commandes affichent un bouton grisé « Aucun champ valide » (infobulle « Cette carte n’a aucun champ ni paramètre pouvant être
associé à ce type de paramètre. ») ; seule « Comptes par offre » propose « Sélectionner... ». Une fois relié, la carte montre
la colonne en pastille : « User.State », « Orders.Total », « Accounts.Active Subscription », « Orders.User ID » (avec ×), et
les autres « Connecté automatiquement ».

**Sélecteur de colonne** (champ « Rechercher... », sections en capitales) : Emplacement → « USER » : « City », « State »,
« Zip » ; Nombre → « ORDERS » : « Subtotal », « Tax », « Total », « Discount », « Quantity », puis « PRODUCT » : « Price »,
« Rating »… ; Booléen (carte « Comptes par offre ») → « Trial Converted », « Active Subscription », « Legacy Plan » ; ID →
« ORDERS » : « ID », « User ID », « Product ID », « PRODUCT » : « ID », « USER » : « ID ». (Noms de colonnes de la base
d'exemple, non traduits ; le glossaire propose « État » pour State, l'écran fait foi.)

**Notification de connexion automatique** : « Connecter automatiquement ce filtre à toutes les questions contenant
« User.State » ? » + bouton « Connexion automatique » ; puis « Le filtre a été connecté automatiquement à toutes les questions
contenant « User.State ». » + « Annuler ». (Idem « Orders.Total », « Orders.User ID » ; rien pour le Booléen : aucune autre
carte n'a la colonne.)

**Widgets de valeur (lecture)** : Emplacement → champ « Recherche dans la liste », « Tout sélectionner » (après saisie :
« Sélectionner ceux-ci »), cases « AK », « AL »… « TX », bouton « Ajouter un filtre » ; Nombre → « Supérieur ou égal à… »,
champ « Saisir un nombre », « Ajouter un filtre » ; Booléen → boutons radio « Vrai » (coché par défaut) / « Faux », « Ajouter un
filtre » ; ID → champ « Saisir un ID » (icône info), « Ajouter un filtre ».
**Pastilles une fois la valeur choisie** : « Emplacement: TX », « Nombre: 100 », « Booléen: Vrai », « ID: Antoinette Mertz -
2298 » (le nom du client remplace l'identifiant : User ID est relié à People.Name), × = « Effacer ».

## Valeurs choisies et effet (vue Année ; vérifié par l'API `/api/dataset` et à l'écran)

| Type | Relié à | Valeur | Effet visible (avant → après) |
|---|---|---|---|
| Emplacement | « User » > « State » (1re carte, puis « Connexion automatique » : 8 cartes) | « TX » (1er État : 609 commandes) | « Chiffre d'affaires » 256,520.85 → 19,642.96 ; « Remise » $1,365.19 → $131.07 ; axes 400,000 → 30,000 et 5,000 → 400 |
| Nombre | « Orders » > « Total », opérateur « Supérieur ou égal à » | 100 | commandes par an 452 / 3 610 / 4 242 → 5 / 54 / 1 624 : les barres 2025 et 2026 disparaissent presque ; 144,826.64 ; $472.81 |
| Booléen | « Accounts » > « Active Subscription » de « Comptes par offre » (seule carte possible) | « Vrai » | barres Basic / Business / Premium 2,378 / 31 / 86 → 445 / 9 / 10 |
| ID | « Orders » > « User ID » (+ « Connexion automatique ») | 2298 (Antoinette Mertz) | commandes 2 / 11 / 8 (pic en 2026, la courbe redescend) ; 446.64 ; $3.74 ; pastille « ID: Antoinette Mertz - 2298 » |

Choix écartés : « CA » (visible sans saisie, effet moins net), Total ≥ 80 (effet moins lisible), clients sans remise sur les
6 derniers mois 2027 (carte « Remise » vide : 65, 773, 1203, 886…), « Faux » (2,378 → 1,933 : peu visible).

## Décisions

- **Valeur précédente retirée** (× « Effacer ») avant Nombre (retire « TX ») et avant Booléen (retire « 100 »), **pas avant ID** :
  « Booléen: Vrai » ne touche que « Comptes par offre » (aucune carte de commandes ne peut s'y relier), hors champ en haut de
  page ; l'effet d'ID sur les 8 cartes reste isolé, et un clic sans effet visible serait 1,2 s de bruit. L'image de fin montre
  donc « Booléen: Vrai » et « ID: … » actifs.
- **Booléen** : « Vrai » est coché par défaut : pas de clic dessus, la voix le nomme pendant que le curseur va sur « Ajouter un
  filtre ». Défilement en édition (relier), puis de nouveau en lecture (la sauvegarde ramène en haut ; barre des filtres collée
  en haut), retour en haut après l'effet.
- **Curseur** : crayon cliqué en (991, 107) (pas de « T » sous le curseur en édition), passage par la marge droite (1320, 128)
  pour le 1er et le 4e crayon (la diagonale frôle l'infobulle « N/A vs. année précédente » de la carte « Chiffre d'affaires ») ;
  « Sauvegarder » cliqué à x 1348 puis écart immédiat (Metabot) ; type « Booléen » cliqué à x 1045 (hors des boutons « Aucun
  champ valide » pendant le défilement) ; après chaque « Ajouter un filtre », le curseur quitte la carte (bande sous le titre ou
  marge droite) ; graphiques sans survol (`pointer-events: none`), « Modifié il y a… » masqué, infobulle de l'entonnoir masquée
  tant que son menu est ouvert (elle réapparaissait 1 à 3 images en quittant le bouton). Restent les infobulles des cibles
  pendant l'arrêt de 0,4 s : « Modifier le tableau de bord », « Ajouter un filtre ou un paramètre », « Effacer ».
- `garderEnHaut()` à chaque entrée en édition (0.65 rouvre l'édition au défilement de l'édition précédente : vu à la 4e démo).

## Répliques (version finale, `script_fr.json` ; diapositive : `recap_fr.json`)

Texte relu par le traducteur voyant, puis deux changements : réplique 5 à la demande de la session parente (l'ancienne
« … presque toutes en 2027 » aurait dérouté un débutant), réplique 6 ouverte par « Avec » (« Booléen » en tête de réplique
entendu « D'où les uns » par Whisper : clip rejeté). Crédits : voir RAPPORT.md.

| # | Texte | car. |
|---|---|---|
| 1 | Voyons les quatre autres types en action. | 41 |
| 2 | « Emplacement », que je relie à « State », l'État du client. | 60 |
| 3 | Je choisis « TX » : les cartes ne montrent plus que le Texas. | 61 |
| 4 | « Nombre », réglé sur « Supérieur ou égal à », puis je le relie à « Total ». | 76 |
| 5 | Au moins 100 dollars : les petites commandes disparaissent des cartes. | 70 |
| 6 | Avec « Booléen », seule la carte « Comptes par offre » a une colonne vrai ou faux. | 82 |
| 7 | « Vrai » : il ne reste que les abonnements actifs. | 50 |
| 8 | Enfin, « ID », relié à « User ID », retrouve un client par son identifiant. (oral : Enfin, « I.D. », relié à « User I.D. », retrouve un client par son identifiant.) | 75 |
| 9 | Son nom s'affiche, et seules ses commandes restent. | 51 |
| diapo | En résumé : les sept types de filtres, et ce que chacun filtre. | 63 |

## Minutage (`caler_T.py`)

Gestes et mots visés : voir la table `G` de `caler_T.py` (une ligne commentée par geste). Une **ancre** par réplique place la
réplique : R2 « Emplacement » (clic du type), R3 « cartes » (« Ajouter un filtre »), R4 « …égal à » (option « Supérieur ou égal
à »), R5 « presque » (« Ajouter un filtre »), R6 « Booléen » (type), R7 « reste » (« Ajouter un filtre »), R8 « relié »
(« Sélectionner... »), R9 1er mot (« Ajouter un filtre », le nom apparaît). Les autres gestes suivent au plus tôt (écarts
minimaux mesurés en `--debug`, `ecarts.debug.json`) ou sur leur mot s'il vient plus tard ; × et retour en haut attendent la
fin de la réplique qui commente l'effet. Retards prévus à 14 car./s : « State » +0,8 s, « relié »/« Total » (R4) +1,0/+1,6 s,
« vrai ou faux » +0,8 s (la voix nomme plus vite que les gestes ne s'enchaînent).

**Durée** : ≈ 72 s, au-dessus de la cible 55-60 s : chaque démo enchaîne 10 à 12 clics (crayon, entonnoir, type, (opérateur ×2),
« Sélectionner... », colonne, « Connexion automatique », « Sauvegarder », pastille, valeur, « Ajouter un filtre ») et chaque clic
coûte ≥ 1,14 s avec les règles (trajet ≥ 0,6 s, arrêt 0,4 s, chargement comprimé 0,14 s), plus 3 défilements pour le Booléen
et ≈ 2,5 s de lecture de chaque effet. Pistes pour raccourcir (non retenues) : ne pas retirer « TX » / « 100 » (effets
mélangés), « CA » sans saisie (−0,3 s), démo Booléen sans retour en lecture défilée (effet hors champ).

## Refaire

```bash
python3 projets/filtres-tableau-de-bord-section-regroupement/types/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/filtres-tableau-de-bord-section-regroupement/types)
node outils/enregistrement/moteur.js projets/filtres-tableau-de-bord-section-regroupement/types --debug
# captures pour le traducteur (après calage : instants exacts) :
node outils/enregistrement/moteur.js projets/filtres-tableau-de-bord-section-regroupement/types --debug --explore --dbg travail/types/ecran
# voix : clips travail/types/clips/NN.mp3, mots Whisper -> travail/types/mots.json, puis :
python3 projets/filtres-tableau-de-bord-section-regroupement/types/caler_T.py        # timing.json + t des répliques
# répétition en temps réel sans enregistrement, infobulles photographiées :
SURVEILLER_INFOBULLES=travail/types/infobulles node outils/enregistrement/moteur.js projets/filtres-tableau-de-bord-section-regroupement/types
```
(la répétition sans `--debug` écrit `anchors.json` dans le dossier : le retirer ensuite, ce n'est pas une prise.)
