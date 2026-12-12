# Avancé 05 — « Filtres de champ et regroupement temporel en SQL dans Metabase » (session C1, 12 décembre 2026)

Fusion de l'ex-06 « Filtres de champ Metabase : des filtres intelligents pour le SQL » (7:05) et de l'ex-07 « Regroupement
temporel en SQL dans Metabase : année, trimestre, mois » (1:05), **par remontage des vidéos livrées, sans nouvelle prise
Metabase**. Branche `claude/sql-filtres-champ`. Rien n'est modifié dans `videos_fr_entreprise/`, `playlists.json` ni
`PLAYLISTS.md`.

**L'ex-07 disparaît de la playlist Avancé** : son contenu est maintenant la section finale de cette vidéo.

| | |
|---|---|
| Titre YouTube | **Filtres de champ et regroupement temporel en SQL dans Metabase** (62 caractères) |
| Fichier livré | `05 - Filtres de champ et regroupement temporel en SQL dans Metabase.mp4` (ce dossier) |
| Version non habillée | `05 - … (sans habillage).mp4` (pour un rehabillage éventuel) |
| Miniature | `miniature.png` (1280×720, pastille « Avancé », « Filtres de champ et / regroupement temporel ») |
| Rang final proposé | **05** (première vidéo sur les variables SQL) — `fiche.json` |
| Durée habillée | voir « Contrôles » |
| Remplace | `3-avance/06 - Filtres de champ…` **et** `3-avance/07 - Regroupement temporel…` (retirée) |

## Ce qui a changé

| Consigne | Traitement |
|---|---|
| Tenir debout en 1re position (plus de renvoi « comme on l'a vu avec les paramètres ») | Seul renvoi trouvé : « Si vous connaissez déjà les variables SQL de Metabase, vous écririez sans doute category = devant les accolades ». Le début est retiré du son et « **Par réflexe,** » (nouvelle, 12 car.) est greffé devant « vous écririez… » (voix d'origine). Les variables sont présentées par la vidéo elle-même (« syntaxe spéciale… doubles accolades et un nom »), avec une phrase nouvelle qui les nomme : « **Ce bloc entre doubles accolades, c'est une variable.** » (image fixe tenue 3,6 s). |
| Paramètres simples annoncés pour la vidéo suivante | Carte de fin « À suivre » + voix nouvelle : « Quand le filtre ne porte pas sur une vraie colonne, une colonne calculée par exemple, on prend un paramètre simple : c'est la vidéo suivante. Puis on reliera ces variables à un filtre de tableau de bord. » |
| « Limites » sans exemple → piège de l'alias de table | Après « Ils ont toutefois des limites. Ils gèrent les catégories et les dates, mais pas tous les types de données. » : carte « Le piège le plus courant : l'alias de table » faite de **captures réelles de Metabase 0.65.9.4** (gauche : SQL `FROM PRODUCTS AS p … WHERE {{categorie}}` et l'erreur réelle « no such column: PRODUCTS.CATEGORY » ; droite : panneau « Champ à associer : PRODUCTS Category » + « **Alias de table et de champ** : p.CATEGORY », résultat Gizmo 51) + voix nouvelle, puis « La documentation détaille toutes ces limites. » (voix d'origine). |
| Fusion de l'ex-07 en section finale | Carte de section « Un autre type de variable : Regroupement temporel — il ne filtre pas, il change l'échelle » (capture réelle du menu Minute → Année de l'ex-07) + voix nouvelle ; démo de l'ex-07 avec sa voix d'origine (Nouveau → Requête SQL → requête collée → type « Regroupement temporel » → Products → Created At → Année, Courbe, Trimestre, Mois). |
| Pourquoi la variable apparaît deux fois | Carte « Pourquoi {{date}} deux fois ? » (SQL de la démo, flèches « Dans le SELECT : affiche la date arrondie » / « Dans le GROUP BY : un groupe par période », résultat réel avec « Année » : 54 / 75 / 53 / 18) insérée juste après « …avec deux fois la variable date. » + voix nouvelle. |
| Branchement sur un filtre de tableau de bord (C3, vidéo 07) | Simplement annoncé (voix de fin, carte « Ensuite ») ; « Et comme je le disais, c'est ce type de filtre qu'il faut pour relier une question SQL à un filtre de tableau de bord » (voix d'origine) est gardé à la fin de la partie « filtres de champ ». |
| Titre, miniature, fiche | Nouvelle carte de titre dans la vidéo (même mise en page que celle de l'ex-06 : logo, « Avancé », titre sur 3 lignes, capture du menu « Catégorie de produit ») ; miniature et `fiche.json`. |
| Annonce en ouverture | « **En fin de vidéo, on verra aussi le regroupement temporel.** » (image fixe tenue 3,7 s après « …pour vos questions SQL. »). |

### Écart avec la consigne (l'écran et la doc font foi)
- **« Les paramètres simples… pour les cas sans vraie colonne (CTE, union) »** : la documentation officielle montre un filtre de
  champ qui **fonctionne dans une CTE** dès qu'on renseigne l'alias (`expensive_products.category`) ; elle dit seulement qu'un
  filtre de champ ne peut viser qu'un **champ de la base**. La voix dit donc « quand le filtre ne porte pas sur une vraie
  colonne, une colonne calculée par exemple » plutôt que « CTE, union ». La session C2 peut garder l'exemple CTE/union si elle
  le formule comme une colonne calculée dans la CTE.
- **Alias vérifié dans Metabase 0.65.9.4** (API `/api/dataset/native`) : sans alias, Metabase écrit `("PRODUCTS"."CATEGORY" =
  'Gizmo')` → erreur ; avec `alias = p.CATEGORY`, il écrit `(p.CATEGORY = 'Gizmo')` → 1 ligne. Infobulle officielle du champ :
  « Requis uniquement si la requête utilise un alias pour faire référence à la table du champ mappé. Par exemple, si vous mappez
  la variable au champ products.category, mais que la requête donne l'alias p à la table products, vous saisiriez p.category. »
  (`captures/alias_infobulle.png`). La base d'exemple de 0.65.9.4 est en SQLite (colonnes en majuscules : `p.CATEGORY` à l'écran,
  `p.category` dans la voix et l'infobulle ; SQL insensible à la casse).
- **Regroupement temporel vérifié** (même API) : `{{date}}` est remplacé aux deux endroits par la même expression de date
  arrondie (`DATE("PRODUCTS"."CREATED_AT", 'start of year')` en SQLite, `date_trunc` dans la démo PostgreSQL, colonne
  « date_trunc ») ; la doc : « you must include the parameter in both the SELECT and GROUP BY clauses », « won't filter the
  data; it'll change how Metabase aggregates the data ».

## Déroulé (vidéo non habillée, 508,6 s ; +2,5 s dans la vidéo habillée)

| Sortie (s) | Image | Voix |
|---|---|---|
| 0-3,3 | **nouvelle carte de titre** (posée sur l'ancienne) | « Bonjour à tous ! Voyons les filtres de champ… » (origine) |
| 3,3-11,7 | ex-06 2,5-10,5 + image figée 3,7 s | origine + **n_plan** |
| 11,7-112,0 | ex-06 10,5-108,2 (4 coupes dans des blancs à image fixe) + image figée 3,6 s | origine + **n_variable** |
| 108,3-396,7 | ex-06 108,2-405,95 (6 coupes dans des blancs à image fixe) | origine ; « Si vous connaissez déjà… » retiré, **n_reflexe** greffé |
| 396,4-412,9 | **carte alias** (2 temps) | **n_alias** + « La documentation détaille toutes ces limites. » (origine) |
| 412,5-419,7 | ex-06 414,95-422,15 (image fixe de fin) | « Et comme je le disais… tableau de bord. » (origine) |
| 419,3-431,3 | **carte section** (2 temps : Jour / Mois / Trimestre / Année sur « jour ») | **n_section** |
| 430,9-442,1 | ex-07 recolorée 9,75-20,30 | origine (« Dans Nouveau… deux fois la variable date. ») |
| 441,7-453,9 | **carte « Pourquoi deux fois ? »** (4 temps sur « SELECT », « GROUP BY », fin) | **n_deux_fois** |
| 453,5-494,6 | ex-07 recolorée 20,30-61,40 | origine (« À droite… Voilà pour le regroupement temporel. ») |
| 494,2-508,6 | **carte résumé / À suivre** | **n_fin** |

**Coupes dans les blancs hérités** (consigne : pas de trou > 4 s ; l'ex-06 en avait 9 de 4,2 à 6,5 s) : 10 coupes franches
de 0,6 à 2,4 s, uniquement là où la voix se tait **et** l'image est strictement fixe (écart image à image < 0,05 niveau à
10 i/s) ; écart image à image mesuré à chaque coupe : ≤ 0,07 (invisible). Plus long blanc restant : 3,9 s.

**Fond de l'ex-07** : la démo avait été filmée sur un fond bleu uni (#58A2E1), l'ex-06 sur le fond clair dégradé. `recolorer.py`
remplace image par image le fond bleu (pixels bleutés reliés au bord de l'image) par le dégradé de l'ex-06, en gardant
l'ombre de la fenêtre (facteur d'assombrissement du bleu reporté sur le fond clair) et les bords anticrénelés. L'interface
(boutons bleus compris) n'est pas touchée : elle ne touche jamais le bord. Planche de contrôle sur toute la démo : aucun reste
de bleu. La carte de titre bleue de l'ex-07 n'est pas reprise.

## Répliques nouvelles (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST, une génération chacune)

| id | texte (lu) | car. |
|---|---|---|
| n_plan | En fin de vidéo, on verra aussi le regroupement temporel. | 57 |
| n_reflexe | Par réflexe, | 12 |
| n_variable | Ce bloc entre doubles accolades, c'est une variable. | 52 |
| n_alias | Le piège le plus courant : l'alias de table. Avec FROM products AS p, la requête échoue. Indiquez alors p.category dans « Alias de table et de champ ». | 154 |
| n_section | Autre type de variable relié à une colonne : le regroupement temporel. Il ne filtre pas : il change l'échelle, jour, mois, trimestre ou année. | 142 |
| n_deux_fois | Pourquoi deux fois ? Metabase remplace la variable par la date arrondie : le SELECT l'affiche, le GROUP BY fait un groupe par période. | 134 |
| n_fin | Quand le filtre ne porte pas sur une vraie colonne, une colonne calculée par exemple, on prend un paramètre simple : c'est la vidéo suivante. Puis on reliera ces variables à un filtre de tableau de bord. | 203 |

**Crédits : 893 caractères envoyés (plafond 900), 8 générations** : test sur n_variable, puis les 6 autres ; puis **une**
régénération de n_deux_fois **avec un texte changé** (v1 « …le GROUP BY regroupe les lignes par période », 139 car. :
Whisper small et medium entendaient « limes », large-v3 « lignes » ; v2 sans « lignes », dite comme la carte). Aucune
relance à l'identique. Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json --ecran travail/c1/ecran`
→ **0 bloquant** avant chaque génération (`glossaire_nouveau.md` ; écran capté sur Metabase v0.65.9.4).
n_fin : « reliera » entendu « relira » par Whisper medium dans le mixage, mais « reliera » par small, medium et large-v3 sur le
clip isolé : gardé.

## Contrôles
(complétés après le rendu final, voir plus bas)

## Refaire
```bash
# sources : vidéos livrées (lecture seule)
cp "videos_fr_entreprise/3-avance/06 - Filtres de champ Metabase - des filtres intelligents pour le SQL.mp4" travail/c1/ff.mp4
cp "videos_fr_entreprise/3-avance/07 - Regroupement temporel en SQL dans Metabase - année, trimestre, mois.mp4" travail/c1/tg.mp4
P=projets/field-filters-smart-filters-for-sql-questions/fusion
python3 $P/recolorer.py travail/c1/tg.mp4 travail/c1/ff.mp4 travail/c1/tg_clair.mp4    # ≈ 6 min
python3 $P/cartes.py                                                                    # cartes/*.png (captures/ réelles)
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_nouveau.json travail/c1/clips   # déjà payé : ne pas relancer
python3 $P/monter.py                                                                    # remonter.py -> travail/c1/video.mp4 (≈ 12 min)
bash $P/finir.sh 0.6 158                                                                # sonie, habillage, fin animée
```
Captures de la carte « alias » : Metabase v0.65.9.4 (`demarrer_metabase.sh`, `configurer_metabase.py --langue fr`), deux
questions SQL créées par l'API (template tag `dimension` sur PRODUCTS.CATEGORY, `default: ["Gizmo"]`, avec / sans
`"alias": "p.CATEGORY"`), compte neuf, Playwright 1600×932 ×1,5 ; fichiers dans `captures/`.

## Outils
- `outils/montage/remonter.py` : correctif couleur générique repris de `origin/claude/filtres-types` (conversions YUV ↔ BGR
  exactes, `accurate_rnd+full_chroma_int`) — sans lui le prérendu assombrissait l'image de ≈ 2 niveaux.
- Pas d'autre modification d'`outils/`. Scripts propres à la vidéo dans ce dossier (`recolorer.py`, `cartes.py`, `monter.py`,
  `finir.sh`).
