# Section « partir d'un modèle » (ajout du 14 décembre 2026 à l'Avancé 10 « Transformations Metabase »)

Demande de l'utilisateur : « dire que pas besoin de copier coller le SQL, on peut aussi transformer un modèle en
transformation ». Section de **22,7 s** (4 répliques, Metabase **v0.65.8**, l'édition libre filmée pour la
démonstration), insérée à 2:06 : **4:06 → 4:29**.

**Pas de « conversion »** : « Convertir en transformation » (menu d'un modèle) et la migration des modèles sont réservées
aux offres Pro et Enterprise (`doc_fr/data-modeling/transforms/query.html`, « Convertir des modèles en transformations ») ;
vérifié le 14 décembre sur l'édition libre (v0.65.9.4, aucune fonction payante) : le menu « … » d'un modèle n'en propose
rien. La section montre ce que fait l'édition libre : dans « Nouveau », « Constructeur de requêtes », le **modèle lui-même**
est la source (`source-card`). Vérifié aussi : la transformation enregistrée s'exécute (`succeeded`) et écrit sa table
(18 760 lignes, 4 catégories) ; le modèle reste en place.

| # | Réplique (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`) | À l'écran |
|---|---|---|
| m1 | Et si la requête existe déjà dans un modèle ? Inutile de recopier son SQL. | liste « Transformation des données » (fondu depuis la question « Nombre par Category »), curseur immobile puis trajet lent vers « Nouveau » |
| m2 | « Nouveau », puis « Constructeur de requêtes » : on part directement du modèle. | « Nouveau » → « Constructeur de requêtes » (zoom ×1,4 sur le menu) → « Nos analyses » → « Commandes avec catégorie » (zoom ×1,4 sur le sélecteur) |
| m3 | Le modèle reste en place : la transformation le lit et écrit sa propre table. | « Obtenir une réponse » : aperçu des colonnes du modèle (ID, Created At, Category…, zoom ×1,4) |
| m4 | Il ne reste qu'à sauvegarder et exécuter, comme la précédente. | dézoom, puis survol de « Sauvegarder » (pas d'enregistrement), fondu vers la liste d'origine |

Puis, sur la liste filmée dans la vidéo livrée : « Enchaînons maintenant des transformations. » (voix d'origine).

**Emplacement** : après « Voici les commandes par catégorie. » et avant « Enchaînons… ». La transformation SQL vient d'être
créée, exécutée et utilisée : la section propose l'autre point de départ, celui qu'annonce l'ouverture (« Un modèle trop
lent ? Refaites-le en transformation »). Les écrans suivants (liste à deux transformations, « Ventes par jour »…) ne sont pas
contredits : rien n'est enregistré.

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | `../preparer_donnees.py` (entrepôt, « Ventes par jour »), puis « Commandes nettoyées » (même SQL, créée après) et le modèle « Commandes avec catégorie » (colonnes nommées « ID », « Created At »… comme la table vue juste avant) ; collection d'exemples « Examples » archivée |
| `script_fr.json`, `storyboard.json` | 4 répliques (`t` écrit par `temps.py plan`) ; storyboard minimal pour `glossaire.py verifier … --ecran` (0 bloquant, glossaire v0.65.8) |
| `evenements.json`, `temps.py`, `mots.json`, `temps.json` | gestes `[réplique, mot, décalage]` → instants (Whisper sur chaque clip rogné) ; `temps.py voix` = piste de la section à −16 LUFS (copie de `projets/from-xlookup-to-database-joins/colonnes/temps.py`) |
| `scenes.js` | scène `demo` : masques du projet parent, dates de la liste remplacées par celles de la prise livrée (« décembre 2, 2026, 6:19 PM » / « 6:20 PM ») ; infobulles masquées ; curseur de départ à la position de l'image livrée ; `cliquer()`/`survoler()` : trajets à 500 px/s **à l'image** (`zoom: 1.4` sous zoom), arrêt ancré de 0,6 s ; chargements comprimés (ancres juste après le clic et juste après l'affichage) |
| `montage.py` | `config.json > montage` : 3 zooms ×1,4 sans panoramique (menu, sélecteur, aperçu), les longs trajets hors zoom ; aucun au début ni à la fin (les fondus raccordent des écrans non zoomés) |
| `inserer.py` | insertion à l'image 3780 (126,000 s, silence) : fondu de 10 images depuis la question, section, fondu de 10 images vers la liste livrée (image 3876) tenue 3,2 s à la place de la question et du fondu d'origine ; son d'origine inchangé autour de la voix de la section |
| `voix/01-04.mp3` | clips ElevenLabs payés (285 caractères) |
| `anchors_reference.json`, `raw_reference.t0` | calage de la prise livrée |

Refaire :
```bash
SP=projets/transformations-avance/modele
# Metabase v0.65.8 : METABASE_IMAGE=mirror.gcr.io/metabase/metabase:v0.65.8 outils/metabase/demarrer_metabase.sh --neuf ; configurer_metabase.py --langue fr
python3 projets/transformations-avance/preparer_donnees.py
mkdir -p travail/av10/clips && cp $SP/voix/*.mp3 travail/av10/clips/
(cd $SP && python3 temps.py mots ../../../travail/av10/clips && python3 temps.py plan ../../../travail/av10/clips && python3 montage.py \
  && python3 temps.py voix ../../../travail/av10/clips ../../../travail/av10/voix_section.wav)
python3 $SP/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$SP)
DISPLAY=:99 node outils/enregistrement/moteur.js $SP --record travail/av10/raw.mkv
python3 outils/montage/rendu_parallele.py --projet $SP --raw travail/av10/raw.mkv --audio travail/av10/voix_section.wav --sortie travail/av10/section.mp4
python3 $SP/inserer.py <vidéo livrée de 4:06> travail/av10/section.mp4 <sortie.mp4>
```

QA indépendante (Opus, `high`) : 1ʳᵉ version à corriger (trois trajets trop rapides sous zoom, survol de « Commandes
nettoyées » pendant « modèle », infobulle, chargements, en-têtes `id`/`created_at`) ; refilmée avec les corrections
ci-dessus (même voix), puis contre-QA.

## Écarts connus (mineurs, contre-QA « livrable »)
- Dates « Dernière modification » de la liste remplacées dans le DOM par celles de la prise du 2 décembre (raccord avec la
  liste livrée, qui suit) ; rien n'est enregistré à l'écran.
- « Enchaînons maintenant des transformations. » est dite sur la liste tenue 3,2 s (image 3876 de la vidéo livrée) au lieu
  de la question « Nombre par Category ».
- Chargements brefs : 1 image vide puis 3 images d'un sélecteur incomplet (≈ 134,0 s), squelette de la liste « Nos
  analyses » 3 images (≈ 136,6 s), étape « Données » vide 3 images après le choix du modèle (≈ 138,4 s).
- Arrêt de 0,2 à 0,3 s seulement avant le clic « Obtenir une réponse » ; quelques à-coups du curseur (130,8 s ; 144,7-144,95 s) ;
  une cellule de l'aperçu surlignée ≈ 0,5 s sous le curseur.
- Intonation de la question « …dans un modèle ? » peu marquée ; blancs de 1,65 à 1,7 s entre m2/m3 et m3/m4.
- Zooms : barre latérale et bas de page coupés (même style que les zooms d'origine).
- Récapitulatif final (« En résumé ») inchangé : il aurait fallu régénérer la carte et sa voix.
- `../LIVRAISON.md` (fiche de la première livraison, 3:02) n'est pas mise à jour : la fiche à jour est dans
  `videos_fr_entreprise/playlists.json`.
