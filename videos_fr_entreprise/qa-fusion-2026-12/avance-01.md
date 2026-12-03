# QA fusion — Avancé 01 « Metabase et votre base : SQL, cache, modèles et transformations »

Branche `claude/qa-fusion-avance-01` (depuis `claude/serene-tesla-vimxdx`, cf60133). Fichier corrigé **en place, même nom** :
`videos_fr_entreprise/3-avance/01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4`.
Scripts, specs, transcriptions et mesures : [`avance-01/`](avance-01/) (chaîne complète : [`rejouer.sh`](avance-01/rejouer.sh)).

**Verdict : corrigée.** 0 bloquant ; __MOYENS__ moyens trouvés, tous corrigés ; mineurs laissés (liste plus bas).
Durée **407,00 → 426,90 s** (6:47 → 7:07), à reporter par le chef d'orchestre. ElevenLabs : **0 crédit** (aucune
génération : rien ne l'exigeait). Aucune reprise Metabase. Aucun outil de `outils/` modifié.

## Mesures avant / après

| | Avant (fusion cf60133) | Après |
|---|---|---|
| Durée | 407,00 s (12 210 images) | 426,90 s (12 807 images) |
| Format | 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo | identique |
| Sonie intégrée | −16,4 LUFS (crête −4,4 dBFS) | __LUFS__ |
| Miniature d'ouverture (2,5 s) | logo officiel, titre « Comment Metabase interroge votre base » | identique (écart ≤ 0,14 niveau) |
| Fin animée (3,2 s) | 2,8 dernières s identiques au clip commun (écart 0,00), fondu 0,4 s | identique (écart 0,00 image par image depuis la fin) |
| Dernière parole → fondu de fin | « À bientôt ! » finit à 403,48 s, fondu à 403,80 s (+0,32 s) | 423,38 → 423,73 s (+0,35 s) |
| Trajets du curseur TRAVERSÉE / RAPIDE (`vitesse_curseur.py --fps 10`) | 22 | __TRAJETS__ |

## Méthode

1. **Vidéo regardée en entier** : 28 planches à 2 i/s (6×5 vignettes), bandes à 10 et 30 i/s sur chaque passage relevé,
   images pleine résolution du Studio de données et des libellés cités. Transcription Whisper `medium` (fr) complète
   avant ([`transcription_avant.txt`](avance-01/transcription_avant.txt)) et après ([`transcription_apres.txt`](avance-01/transcription_apres.txt)),
   relue phrase par phrase contre les planches.
2. **Retrouver les instants d'A5** : cette vidéo est la refonte de la vidéo d'**avant** les audits (blob `21db394`, sans
   miniature) ; A5 avait travaillé sur la même vidéo habillée (blob `6bab512`, = source + 2,5 s de miniature, vérifié à
   0,05 niveau près). La nouvelle vidéo est une sous-suite des images de la source (coupes de blancs) : correspondance
   image par image (`vignettes.py` + `aligner.py`, vignettes 64×36, compensation de luminosité −1,32 niveau), puis
   `recaler_specs.py` ramène la spec A5 (`audits/3-avance/specs/01.json`) à l'horloge de la nouvelle vidéo. Contrôle
   (`verifier_trajets.py`) : le gabarit du curseur retrouve le curseur en a sur l'image t0 et en b sur l'image t1 des
   8 trajets d'A5 (écart 0 px). Le suivi complet de la nouvelle vidéo ([`suivi_avant.txt`](avance-01/suivi_avant.txt)) et
   `proposer_ralentis.py` ([`prop.json`](avance-01/prop.json)) retrouvent les mêmes trajets, plus ceux du Studio de données.
3. **Coupes de blancs** : `continuite.py` vérifie que **chaque** passage image i−1 → i de la partie remontée (0:02-5:11)
   existe tel quel dans la source (blocs de 30 px, bruit médian 0,9, 99ᵉ centile 1,6). Un `aligner_dp.py` (programmation
   dynamique) a été essayé puis écarté : à 32×18 il « avale » de petits tracés de texte (« Éditeur » écrit en 0,5 s) et
   signale de faux contenus retirés ; il est gardé pour mémoire.
4. **Corrections** sur la vidéo rendue : `outils/montage/figer_ralentir.py` (spec [`spec_passe1.json`](avance-01/spec_passe1.json) :
   18 ralentis, 18 gels, 9 trajets recomposés **avec `"sprite": "curseur"`**, la voix découpée aux silences et recalée,
   jamais ralentie), puis `freezeframes` et `tpad` (voir `rejouer.sh`). Chaque trajet relu sur une ligne de vignettes
   pleine résolution centrées sur le curseur (`vignettes_trajets.py`).
5. **Relecture indépendante** : sous-agent QA (Opus, effort `high`) qui n'a vu que la vidéo corrigée et la liste des
   contrôles (section en fin de rapport).

## Constats

| Instant (avant → après) | Gravité | Constat | Correction |
|---|---|---|---|
| 0:56,5 → 0:57,2 | moyen | éditeur SQL : **saut du curseur de 1 273 px en une image** (12 700 px/s), clics à 0,6 s d'intervalle (le défaut corrigé par A5 sur l'ancienne version, revenu avec la refonte) | trajet recomposé 1,36 s (sprite curseur), 3 gels de 0,25-0,3 s |
| 0:58,7 → 1:01,0 | moyen | vers « Exécuter » : 999 px en 0,5 s (pointe 3 900 px/s) | trajet recomposé 1,26 s |
| 0:58,5 (après passe 1) | moyen | aller-retour parasite du curseur (316 → 763 → 317 px pendant 8 images), comme A5 | images 1755-1762 remplacées par la 1754 (page inchangée : écart 0,04) |
| 1:31,7-1:37,3 → 1:34,5-1:41,3 | moyen | éditeur graphique : Orders, Products, jointure, filtre : traversée de 1 199 px en 0,3 s, 5 trajets de 0,2-0,5 s, clics à 0,5 s | 1 trajet recomposé, 5 ralentis ×1,3-2,3, 7 gels de 0,25-0,7 s |
| 1:39,2 ; 1:46,9 ; 1:51,2 ; 2:04,4 ; 2:06,4 | moyen | traversées de 480-1 250 px en 0,3-0,4 s (pointes 3 200-6 700 px/s) : regroupement, « Voir ces enregistrements », calendrier, barres | 4 trajets recomposés, 1 ralenti ×3, gels de 0,3 s |
| 1:56,9-1:59,8 | moyen | menus « Fonctions de base » et colonnes : trajets de 0,2-0,3 s | 3 ralentis ×1,35-1,67, 2 gels |
| 2:16,5 (avant) | mineur | gel avant « Afficher le SQL » (A5) | gel 0,3 s |
| 2:42,6 ; 2:53,5 | moyen | référence des données, liste de valeurs : 347 et 251 px en 0,3-0,4 s | 2 ralentis |
| 5:00,3-5:07,6 → 5:14,9-5:24,0 | moyen | modèles « Orders + People » : 707 px en 0,5 s puis 3 trajets courts | 1 trajet recomposé, 4 ralentis |
| 5:51,6-5:53,2 → 6:08,0-6:10,8 | moyen | **Studio de données (nouvelle partie, jamais corrigée)** : survol du SQL et montée vers l'onglet « Exécuter » : 738 et 957 px en 0,6 s (pointes 2 400-3 500 px/s, sous zoom ×1,7) | ralentis ×1,47 et ×2,17 |
| 5:54,3 → 6:11,8 | moyen | vers « Exécuter maintenant » : 1 145 px en 0,4 s (pointe 4 900 px/s), arrêt ≈ 0,3 s avant le clic | trajet recomposé 1,33 s + gel 0,3 s |
| 5:59,6 → 6:18,4 | moyen | vers l'onglet « Paramètres » : 907 px en 0,4 s, arrêt 0,35 s | ralenti ×2,85 + gel 0,2 s |
| 6:03,43 → 6:23,33 | moyen | **flash d'une image** : page presque vide « Chargement… » entre « Paramètres » et la table `ventes_mensuelles` | image remplacée par la précédente |
| fin (après passe 1) | moyen | l'encodage avait perdu la dernière image du clip de fin (le contrôle image par image depuis la fin aurait été décalé d'une image) | image rajoutée (`tpad`) : 2,8 dernières s = clip commun à 0,00 près |
| 0:00-0:02,5 | mineur | la miniature d'ouverture porte l'ancien titre « Comment Metabase interroge votre base » (titre YouTube : « Metabase et votre base : SQL, cache, modèles et transformations ») ; `miniatures/3-avance/01.png` aussi | non corrigé (consigne : miniature gardée telle quelle) ; au chef d'orchestre de décider s'il régénère miniature + ouverture |
| 0:55-1:21 ; 1:31-2:18 | mineur | démonstrations Metabase en plein cadre sans zoom (texte ≈ 12 px), déjà noté par A5 | non corrigé (reprise nécessaire) |
| 3:48,2 → 4:02,8 | mineur | point lumineux qui file vers « Éditeur & SQL » légèrement accéléré (zone accélérée ×1,5 de la refonte) : seule discontinuité trouvée par `continuite.py`, invisible à vitesse normale | aucune |
| tout | mineur | image ≈ 1,3 niveau plus sombre que la source (passages en `rgb24` de `refonte/monter.py`, sans `accurate_rnd`) ; miniature et fin non touchées | non corrigé (invisible, ≤ 2/255) |
| 6:43,4 → 7:03,4 | mineur | fondu de fin 0,32-0,35 s après « À bientôt ! » (réglage commun QA globale : 0,5-0,6 s) ; la parole finit bien avant le fondu | non corrigé (fin animée gardée telle quelle) |
| 1:47,7 ; 3:40,6-3:48,1 (avant) | mineur | « Si vous agrégez vos données, il propose de les détailler avec « Voir ces enregistrements » » : correct ; « Ainsi, quand vous créez une question… » suit la phrase sur Postgres (le « Ainsi » renvoie à la synchronisation), noté par la refonte | non corrigé (pas de génération pour une nuance) |

### Coupes de blancs (69 d'après la fiche de livraison ; 65 sauts relevés à l'image, certaines coupes adjacentes se confondent)
- [`coupes_relevees.json`](avance-01/coupes_relevees.json) : instant dans la vidéo, instant dans l'ancienne vidéo, images retirées (de 1 à 202 images, 73,8 s au total).
- **Aucun raccord visible** : `continuite.py` ne trouve qu'une transition sans équivalent naturel dans la source (le point lumineux de 3:48,2 ci-dessus) ;
  toutes les autres coupes tombent sur des images fixes identiques, son à −100 dB ou silence numérique aux raccords, ou au milieu de
  silences entre répliques.
- **Temps de lecture** : vérifié aux coupes qui touchent un geste Metabase (2:52,97 : coupe de 0,27 s juste avant l'ouverture du
  filtre « Gadget » ; il reste 0,9 s de curseur posé avant l'ouverture) et aux sorties de tracés du schéma (0,5 s d'image fixe gardée
  par `monter.py`) : rien de coupé qui gêne la lecture.
- Ancien blanc de 7,1 s noté par A5 (vers 3:53-4:00, dessin de « Base de l'appli » et de la flèche « Métadonnées ») : ramené par la
  refonte à 3,9 s (3:09,9-3:13,8 avant, 3:24,4-3:28,4 après) pendant le tracé ; plus aucun silence de plus de 3,9 s hors fin.

### Voix
- Transcription complète, dans l'ordre ; « Réponse : synchronisation et analyse » (2:30,7-2:35,5) sautée par Whisper sur le fichier
  entier mais présente (transcription locale, énergie), comme le prévoyait la refonte.
- Aucun « Merci », aucune version, YouTube, URL, offre Cloud, Pro / Enterprise. « La documentation de Metabase détaille chacun de ces
  processus » : sans URL. « En production, prévoyez une base séparée pour l'application, de préférence Postgres » : conseil d'installation, admis en Avancé (A5).
- Sonie par phrase : médiane −16,3 LUFS, une seule phrase à plus de 2 LU (« Nom, description, type de colonne », −19,9 : énumération avec pauses).
- Synchronisation voix / image relue phrase par phrase (planches) : chaque élément du schéma et chaque geste tombent sur leur phrase, y
  compris dans le Studio (« On clique sur exécuter maintenant », exécution réelle pendant « Metabase lance la requête… », « Sa cible,
  c'est la table ventes_mensuelles », table ouverte sur « Une question la lit… »). Après correction, la voix suit les gestes allongés
  (morceaux recalés par `figer_ralentir.py`) ; l'énumération « Table, colonne, jointure, filtre, résumé » s'étale un peu plus, mot sur geste.

### Terminologie
- `glossaire.py verifier` sur le texte dit (script d'origine + 7 répliques refaites + 12 nouvelles, [`glossaire_rapport.md`](avance-01/glossaire_rapport.md)) :
  les « bloquants » sont (1) « Query builder » rendu par « éditeur graphique », convention de toute la série (titres Débutant,
  QA globale §4), libellé qui n'apparaît pas à l'écran ; (2) des appariements par instant avec des répliques anglaises retirées par la
  refonte (« Model persistence », « Based on ») ; aucun n'est un vrai écart. Aucun texte nouveau généré ici.
- Libellés cités, vérifiés à l'écran : « Afficher le SQL » (infobulle du bouton `>_`, 2:15,7), « Voir ces enregistrements » (menu, 1:49,6),
  « Exécuter maintenant » (bouton du Studio), « Studio de données » (terme officiel `Data studio`), « Transformation des données »,
  table `ventes_mensuelles`.

### Image
- Logo (`maj_debutant/qa-globale/logos.py` à 2 i/s + lecture à l'image) : miniature = motif officiel ; grilles partielles à 1:10-1:17 =
  logo réel de l'en-tête de Metabase ; 6:45-6:46 = clip de fin commun. Aucun faux logo.
- Studio de données (5:46-6:05) : barre latérale Guide, Données connectées, Transformation des données, Extraits SQL, Glossaire ; aucune
  icône diamant, aucune fonction payante cliquée, aucun écran d'administration ouvert (le lien « Paramètres » de la barre latérale et le
  propriétaire « Admin Démo » sont seulement visibles). Dates « avril 1, 2025 », titre « Ventes Mensuelles » : écarts connus de la refonte.
- Pas de double image, de bulle d'URL ni de curseur fantôme après correction (9 trajets relus image par image : une flèche ou une main nette seule).

## Exactitude
Propos justes et conformes à l'écran : Metabase envoie la requête et ne stocke pas les données ; SQL natif opaque pour Metabase
(pas de ventilation, d'exploration, de graphique automatique) ; éditeur graphique traduit en SQL ; synchronisation (structure),
analyse (échantillons, désactivable), métadonnées dans la base de l'application ; cache des résultats seulement, stocké dans la base
de l'application ; modèle = question enregistrée, ne stocke rien, requête relancée à chaque fois (« une sorte de vue ») ;
transformation = requête SQL qui écrit une vraie table dans votre base, à la demande, planifiée ou incrémentale, exécutée pour de vrai
dans le Studio de données. Aucune fonction inventée.

## QA indépendante
__QAINDEP__

## Écarts restants
- Mineurs listés dans le tableau (ancien titre sur la miniature, démonstrations sans zoom, fondu de fin à +0,35 s, ≈ 1,3 niveau plus sombre).
- Durée à reporter dans `playlists.json`, `PLAYLISTS.md`, `README.md` : **426,90 s (7:07)** au lieu de 407,00 s (6:47).

## Pour le RETEX
1. **Une refonte faite sur la vidéo d'avant les audits fait revenir tous les défauts que l'audit avait corrigés** : avant de
   retoucher une vidéo rendue, partir de la dernière version auditée, ou rejouer ensuite les specs de l'audit. Ici, les specs A5 se
   sont recalées exactement grâce à la correspondance d'images (la remontée est une sous-suite de la source) : `aligner.py` (glouton,
   première image acceptable d'une série fixe, compensation de luminosité) puis `recaler_specs.py`, contrôlé par le gabarit du
   curseur en a / b.
2. **Contrôler des coupes de blancs sans le plan de coupe** : vérifier que chaque passage i−1 → i de la remontée existe dans la
   source (`continuite.py`) ; plus fiable qu'un alignement global par programmation dynamique, qui préfère « avaler » un petit tracé
   de texte plutôt que payer une coupe.
3. Nouvelle partie filmée en fenêtre avec zoom ×1,7 : des gestes de 0,7 s en px CSS deviennent des traversées de 900-1 150 px en 0,4 s
   à l'écran ; régler `dur` d'après la taille **à l'écran** (après zoom), ou passer `vitesse_curseur.py` sur le rendu avant de livrer.
4. `figer_ralentir.py` peut perdre la dernière image (somme des gels arrondie) : une vidéo qui finit par le clip commun doit être
   recontrôlée **image par image depuis la fin** (ici 12 806 au lieu de 12 807 images : contrôle décalé d'une image) ; `tpad` règle le cas.
5. Un remplacement d'une image `freezeframes` ne peut prendre que l'image **précédente** (`replace` < `first`) ; une chaîne de deux
   `freezeframes` doit passer par `-filter_complex` (chaque filtre a deux entrées).
6. Le défaut d'aller-retour parasite du curseur juste après un trajet recomposé (A5 passe 2) se reproduit à l'identique quand on
   rejoue la même spec : le prévoir dans la spec (remplacement d'images) plutôt que le redécouvrir.

## Fichiers ([`avance-01/`](avance-01/))
`rejouer.sh` (chaîne complète), `spec_passe1.json`, `a5_recale.json`, `prop.json`, `coupes_relevees.json`, `continuite_sortie.txt`,
`suivi_avant.txt`, `suivi_apres.txt`, `transcription_avant.txt`, `transcription_apres.txt`, `glossaire_rapport.md`, `qa_independante.md` ;
scripts `vignettes.py`, `aligner.py`, `aligner_dp.py` (écarté), `continuite.py`, `raccords.py`, `recaler_specs.py`,
`verifier_trajets.py`, `vignettes_trajets.py`, `bande.py` (copie de la QA globale).
