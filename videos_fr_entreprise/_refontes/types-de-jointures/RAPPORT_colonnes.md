# Intermédiaire 05 : section « ne garder que les colonnes utiles » (14 décembre 2026)

Vidéo : `videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base de données.mp4`
(même nom, même miniature). **Durée : 337,6 s (5:38) → 375,03 s (6:15), +37,43 s.** 1920×1080, 30 i/s, H.264 crf 17,
AAC 48 kHz stéréo, **-16,4 LUFS** (inchangé), crête -2,2 dBFS. Miniature d'ouverture (2,5 s) et animation du logo de fin
inchangées. Sous-projet : `projets/from-xlookup-to-database-joins/colonnes/` (README : refaire la section et l'insertion).
Metabase **0.65.6.1** en français (même version, même base « test », même cadrage que le reste), voix Clémence.

## Demande
« Rajouter une petite section pour montrer que parfois on n'a pas besoin de toutes les colonnes et comment on peut les
retirer dans l'éditeur visuel (pour éviter d'avoir des tables à rallonge). »

## Emplacement choisi et pourquoi
**À la fin de la démonstration Metabase des types de jointure, avant « Au fond, RECHERCHEX se comporte comme une jointure
externe gauche ».** L'emplacement préféré (juste après la première démo de l'éditeur, 2:20) aurait cassé la cohérence :
la démonstration des types de jointure, plus loin, rouvre la même question avec ses **7 colonnes** et se sert de
« Produits → ID produit » pour montrer les produits 1, 3 et 10 de la jointure externe droite. Des colonnes retirées à
2:20 seraient revenues sans explication. À l'emplacement choisi, la section part exactement de l'écran précédent
(jointure externe droite, 13 lignes, 7 colonnes, zoom, curseur au même point) et **plus aucun écran Metabase ne suit**
(motion design, récapitulatif, logo) : rien à recaler. La voix l'introduit comme un conseil valable pour tous les types.
Le récapitulatif final n'a pas été retouché : aucune demi-phrase n'y venait naturellement (« Une base brille surtout
sur les calculs complexes… »), et le changer aurait demandé une génération de plus et une coupe dans la conclusion.

## Vérification de la fonction (l'écran fait foi)
Relevé dans la version filmée (`moteur.js --debug --explore`, captures `travail/col/ecran2`) : dans l'éditeur, chaque
table a une **flèche « Choisir des colonnes »** (infobulle) à côté de son nom : bloc « Données » (« Commandes ») et bloc
« Joindre des données » (« Produits »). La liste montre une case par colonne et une case **« Tout sélectionner »** qui,
cochée, **décoche tout** d'un clic (état intermédiaire ensuite). Décocher une colonne de la condition de jointure ne
casse pas la jointure, et la colonne personnalisée « Total » (Prix × Quantité) reste calculée. Documentation locale
(`doc_fr/questions/query-builder/join.html`) : « À la fin de votre étape de jointure, un bouton […] vous permet de choisir
les colonnes des données jointes à inclure ». Résultat réel : `ID commande | Quantité | Total | Produits → Nom |
Produits → Prix` (5 colonnes au lieu de 7), toujours 13 lignes.

## Plan de la vidéo après ajout

| Instant | Contenu | Origine |
|---|---|---|
| 0:00-4:26 | miniature, RECHERCHEX, tableurs, schéma, éditeur, SQL, motion design des types de jointure | inchangé |
| 4:26-5:15,4 | démo Metabase des types de jointure (gauche 11 lignes, interne 10, externe droite 13) | inchangé |
| **5:15,4-5:52,9** | **nouvelle section** (détail ci-dessous) | nouveau, rejoué (prise 2) |
| 5:52,9-6:15 | « Au fond, RECHERCHEX se comporte comme une jointure externe gauche », récapitulatif, conclusion, logo | inchangé (décalé de +37,43 s) |

Détail de la section (instants de la vidéo livrée) :

| Instant | Voix / geste |
|---|---|
| 315,43 | même image que la fin de la démo précédente (zoom ×1,5 sur le résultat à 7 colonnes) ; dézoom 316,1-316,9 |
| 316,03-324,26 | **c01** ; le curseur parcourt la 1re ligne de « Produits → ID produit » (319,9) à « Produits → Prix » (323,6) |
| 324,86-335,82 | **c02** ; « Éditeur » (clic 326,5) ; flèche « Choisir des colonnes » de « Produits » (clic 330,0) ; zoom ×1,5 sur les blocs (330,3-331,1) ; « Tout sélectionner » (clic 332,4) ; « Nom » (334,8) ; « Prix » (336,5) |
| 336,42-343,80 | **c03** ; flèche de « Commandes » dans « Données » (clic 339,3) ; « ID produit » décoché (clic 341,2) ; dézoom 342,2-343,0 |
| 344,40-351,76 | **c04** ; « Visualiser » (clic 344,7) ; résultat à 5 colonnes ; zoom ×1,5 sur la table (346,4-347,2), balayage de « ID commande » à la droite de « Produits → Prix » (348,3), tenu jusqu'à la coupe |
| 352,87 | coupe franche vers le motion design « RECHERCHEX » (comme avant) |

## Répliques (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, réglages de la voix, API REST)

| id | texte |
|---|---|
| c01 | Dernier conseil, pour tous les types : une jointure ajoute toutes les colonnes de la table jointe, et le résultat s'allonge vers la droite. |
| c02 | Gardons l'utile. Dans l'éditeur, la flèche à côté de « Produits » liste ses colonnes : la case « Tout sélectionner » les décoche toutes, puis on recoche « Nom » et « Prix ». |
| c03 | Même sélecteur pour « Commandes », dans le bloc « Données » : l'« ID produit » a servi à relier les tables, inutile de l'afficher. |
| c04 | Puis « Visualiser » : cinq colonnes au lieu de sept, c'est plus lisible. Et une colonne retirée revient en la recochant. |

ElevenLabs : **4 générations** (1 test sur c01, puis c02-c04), une par appel, **aucune régénération** ; **533 caractères
envoyés**. Compteur du compte (offre Creator) : 132 709 → 132 944 (+235, mis à jour en différé comme déjà noté dans
PIÈGES v22) ; ≈ 25 500 caractères restants.

## Contrôles
- **Glossaire** : `glossaire.py verifier colonnes/script_fr.json colonnes/storyboard.json --ecran travail/col/ecran2
  --glossaire i18n/metabase-v0.65.6.1/fr.json` : **0 bloquant**, avant toute génération. (`i18n/actuel` pointe vers une
  version plus récente : glossaire de la version filmée passé explicitement.)
- **Prise** : `--debug` TERMINÉ trois fois après `--reset` ; compte neuf + `preparer_donnees.py --reset` avant chaque prise
  (2 prises ; la 1re écartée, voir règle 7).
- **Raccords** : image de départ de la section contre dernière image de la démo livrée : PSNR 48-53 dB (même tableau,
  même zoom, curseur au même point) ; parties communes identiques à la version livrée (début : PSNR moyen 62 dB, fin :
  65 dB) ; aucune image parasite aux coupes (planche à 30 i/s). Les deux jonctions tombent dans un silence de la voix.
- **Son** : -16,4 LUFS global ; -16,3 la section, -16,2 la fin ; crête -2,2 dBFS (section -4,4).
- **Transcription Whisper** (296 s → fin) : texte complet, dans l'ordre, rien de coupé. Seuls écarts : homophones
  (« Nom » / « non », « Prix » / « pris », « Données » / « donner », « ID produit » / « idée produit », « Tout
  sélectionner » / « tout sélectionnée ») ; le son est juste, pas de régénération.
- **Règle 7** (`vitesse_curseur.py`, 30 i/s) : prise 1 écartée (trajet vers « Éditeur » à 1 050 px/s, deux arrêts avant
  clic à 0,34 s) ; prise 2 : aucun trajet rapide (≤ 823 px/s), arrêts avant clic 0,44-0,78 s, ≥ 1,69 s entre deux clics.
- **QA indépendante** (Opus 5.5, `high`) : **livrable, 0 bloquant, 0 majeur**, 5 mineurs —
  [`qa/QA_colonnes.md`](qa/QA_colonnes.md), images dans [`qa/colonnes/`](qa/colonnes/).

## Écarts connus (réserves mineures de la QA, gardées)
- m1 : quelques trajets entre 713 et 823 px/s de moyenne (seuil 1 000 ; même réserve que la section des types).
- m2 : « Et une colonne retirée revient en la recochant » (348,7-351,2 s) dit sur la table finale fixe ; la montrer
  aurait défait le résultat qu'on vient d'obtenir.
- m3 : l'exemple ne passe que de 7 à 5 colonnes (petites tables de la démo) ; la voix parle d'un résultat qui
  « s'allonge vers la droite » sans chiffrer de vraies tables.
- m4 : au moment du clic, la main couvre le milieu de « Tout sélectionner », « Prix », « ID produit » ; chaque libellé
  est lisible avant, quand la voix le dit.
- m5 (documents) : traité (durée, description, PLAYLISTS.md, README).
- Écran réel « On fait de la science… » brièvement après « Visualiser » (comme dans la section des types).
- La section est montrée sur la jointure externe **droite** (état laissé par la démo précédente) : les produits 1, 3 et
  10 restent identifiés par leur nom une fois les « ID produit » retirés.
