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
| Durée habillée | **8:24** (504,37 s) ; contenu 499,3 s |
| Remplace | `3-avance/06 - Filtres de champ…` **et** `3-avance/07 - Regroupement temporel…` (retirée) |

## Ce qui a changé

| Consigne | Traitement |
|---|---|
| Tenir debout en 1re position (plus de renvoi « comme on l'a vu avec les paramètres ») | Seul renvoi trouvé : « Si vous connaissez déjà les variables SQL de Metabase, vous écririez sans doute category = devant les accolades ». Le début est retiré du son et « **Par réflexe,** » (nouvelle, 12 car.) est greffé devant « vous écririez… » (voix d'origine). Les variables sont présentées par la vidéo elle-même (« syntaxe spéciale… doubles accolades et un nom »), avec une phrase nouvelle qui les nomme : « **Ce bloc entre doubles accolades, c'est une variable.** » (image fixe tenue 3,6 s, avec un **encadré** qui agrandit `WHERE {{category_filter}}` et pointe la ligne réelle de l'éditeur : `cartes/variable.png`). |
| Paramètres simples annoncés pour la vidéo suivante | Carte de fin « À suivre » + voix nouvelle : « Quand le filtre ne porte pas sur une vraie colonne, une colonne calculée par exemple, on prend un paramètre simple : c'est la vidéo suivante. Puis on reliera ces variables à un filtre de tableau de bord. » |
| « Limites » sans exemple → piège de l'alias de table | Après « Ils ont toutefois des limites. Ils gèrent les catégories et les dates, mais pas tous les types de données. » : carte « Le piège le plus courant : l'alias de table » faite de **captures réelles de Metabase 0.65.9.4** (gauche : SQL `FROM PRODUCTS AS p … WHERE {{categorie}}` et l'erreur réelle « no such column: PRODUCTS.CATEGORY » ; droite : panneau « Champ à associer : PRODUCTS Category » + « **Alias de table et de champ** : p.CATEGORY », résultat Gizmo 51) + voix nouvelle, puis « La documentation détaille toutes ces limites. » (voix d'origine). |
| Fusion de l'ex-07 en section finale | Carte de section « Un autre type de variable : Regroupement temporel — il ne filtre pas, il change l'échelle » (capture réelle du menu Minute → Année de l'ex-07) + voix nouvelle ; démo de l'ex-07 avec sa voix d'origine (Nouveau → Requête SQL → requête collée → type « Regroupement temporel » → Products → Created At → Année, Courbe, Trimestre, Mois). |
| Pourquoi la variable apparaît deux fois | Carte « Pourquoi {{date}} deux fois ? » (SQL de la démo, flèches « Dans le SELECT : affiche la date arrondie » / « Dans le GROUP BY : un groupe par période », résultat réel avec « Année » : 54 / 75 / 53 / 18) insérée juste après « …avec deux fois la variable date. » + voix nouvelle. |
| Branchement sur un filtre de tableau de bord (C3, vidéo 07) | Simplement annoncé : « C'est d'ailleurs ce type de filtre qu'il faut pour relier une question SQL à des filtres de tableau de bord » (ouverture, voix d'origine), puis la voix de fin et la carte « Ensuite ». Le rappel « Et comme je le disais… » de la fin de l'ex-06 est retiré (QA : retour de 7 s sur la démo entre deux cartes, redite). |
| **Erreur de fait héritée de l'ex-06** (relevée par la QA) | « Metabase insère une sous-requête à la place du bloc… D'où l'erreur de syntaxe : on obtient category = sous-requête » est **faux** : Metabase insère une condition complète (`("PRODUCTS"."CATEGORY" = 'Gizmo')`, vérifié par l'API), et la fusion rendait la vidéo contradictoire avec la carte alias. Les deux phrases sont retirées du son et remplacées par **n_condition** : « En effet, Metabase remplace le bloc entre accolades par une condition complète, colonne comprise. On se retrouve avec category =, suivi d'une condition entière : erreur de syntaxe. » (plafond porté à 1 100 caractères par le chef d'orchestre pour cette correction) ; l'écran d'erreur, fixe, est raccourci de 3 s. |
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

## Déroulé (vidéo non habillée ; +2,5 s dans la vidéo habillée ; instants exacts dans `montage.json` / sortie de `monter.py`)

| Partie | Image | Voix |
|---|---|---|
| ouverture | **nouvelle carte de titre** (superposée à l'ancienne, 0-3,3 s), puis ex-06 2,5-10,5 + image figée 3,7 s | origine + **n_plan** |
| syntaxe `{{…}}` | ex-06 10,5-108,2 + image figée 3,6 s + **encadré « une variable »** | origine + **n_variable** |
| filtre de champ, erreur, date, valeurs par défaut | ex-06 108,2-405,95 | origine ; « Si vous connaissez déjà… » retiré, **n_reflexe** greffé ; « sous-requête » retiré, **n_condition** ; blanc de l'enregistrement accéléré ×1,75 (366,8-373,05) |
| limite : alias de table | **carte alias** (2 temps : sans alias / avec alias) | « Ils ont toutefois des limites… » (origine, sur la fin de l'ex-06) + **n_alias** + « La documentation détaille toutes ces limites. » (origine) |
| section regroupement temporel | **carte section** (2 temps : Jour / Mois / Trimestre / Année sur « jour ») | **n_section** |
| démo 1 | ex-07 recolorée 9,75-20,30 | origine (« Dans Nouveau… deux fois la variable date. ») |
| pourquoi deux fois | **carte « Pourquoi {{date}} deux fois ? »** (4 temps : SQL, « SELECT », « GROUP BY », résultat) | **n_deux_fois** |
| démo 2 | ex-07 recolorée 20,30-61,40 | origine (« À droite… Voilà pour le regroupement temporel. ») |
| fin | **carte résumé / À suivre** | **n_fin** |

**Blancs hérités** (consigne : pas de trou > 4 s ; l'ex-06 en avait 9 de 4,2 à 6,5 s) : 10 coupes franches de 0,9 à 3,0 s
(`COUPES_FF` de `monter.py`), uniquement là où la voix se tait **et** l'image est strictement fixe ; écart image à image
mesuré à chaque coupe ≤ 0,07 niveau (invisible). Le blanc de l'enregistrement « Valeurs par défaut » (6,5 s, frappe puis
navigation, aucune image fixe) est **accéléré ×1,75** au lieu d'être coupé : les deux coupes d'abord tentées tombaient pendant
la frappe et sur un saut de curseur de 600 px (QA, constats 1 et 4).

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
| n_condition | En effet, Metabase remplace le bloc entre accolades par une condition complète, colonne comprise. On se retrouve avec category =, suivi d'une condition entière : erreur de syntaxe. (lu « category égale ») | 184 |

**Crédits : 1 077 caractères envoyés, 9 générations** (plafond 900, porté à 1 100 par le chef d'orchestre pour la seule
correction n_condition) : test sur n_variable, puis les 6 autres (759) ; **une** régénération de n_deux_fois **avec un texte
changé** (134) (v1 « …le GROUP BY regroupe les lignes par période », 139 car. :
Whisper small et medium entendaient « limes », large-v3 « lignes » ; v2 sans « lignes », dite comme la carte). Puis n_condition (184), une génération, après accord.
Aucune relance à l'identique. Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json --ecran travail/c1/ecran`
→ **0 bloquant** avant chaque génération (`glossaire_nouveau.md` : glossaire officiel `i18n/actuel` = v0.65.9.2, dernière
extraction du dépôt ; libellés d'écran captés sur Metabase v0.65.9.4 — les libellés cités sont identiques).
n_condition : `category` lu à la française (« catégorie égale » pour Whisper), comme dans la voix d'origine de l'ex-06.
n_fin : « reliera » entendu « relira » par Whisper medium dans le mixage, mais « reliera » par small, medium et large-v3 sur le
clip isolé et par large-v3 dans le mixage (probabilité 0,92) : gardé. Voix nouvelles +1 dB au mixage (QA : ≈ 1 LU sous la
voix d'origine).

## Contrôles (vidéo finale)
- **Format** : 1920×1080, 30 i/s, H.264, AAC stéréo 192 k ; 504,37 s.
- **Sonie** : −15,9 LUFS intégrés ; crête vraie −1,3 dBTP (gain +0,6 dB et limiteur −1,5 dBFS dans `finir.sh`).
- **Blancs** (silencedetect −45 dB) : plus long blanc du contenu **3,9 s** ; le blanc final de 3,7 s est l'animation de fin
  commune (muette).
- **Jonctions** : écart image à image (192×108, gris) à chaque coupe franche ≤ 0,07 niveau, entrée et sortie du passage
  accéléré ≤ 0,04 : invisibles. Fondus de 0,3-0,4 s vers et depuis les cartes.
- **Voix** (Whisper medium sur la vidéo finale, large-v3 sur les passages douteux) : tout le texte, dans l'ordre ; greffe
  « Par réflexe, vous écririez… » continue ; réplique de correction n_condition propre ; plus de « sous-requête ».
- **Image** : planches à 1 image / 2 s de toute la vidéo et images à pleine résolution des cartes, de la carte de titre (nouveau
  titre opaque dès le fondu d'ouverture, aucun reste de « des filtres malins ») et de la démo recolorée (aucun reste de bleu).
- **Habillage** : `habiller.py --mode contenu` (miniature 1280×720, pastille « Avancé », vignette = liste déroulante du filtre
  de champ à 158 s), puis `ajouter_fin.py --depuis-carte` (fin animée commune) ; contrôle de ressemblance de la miniature
  0,98 ; même fin de texte avant et après habillage.

## QA indépendante (sous-agent Opus 5.5, effort high, sans connaître mes conclusions) : `qa/QA.md`
Verdict : **publiable après corrections** ; 0 bloquant, 3 à corriger, 10 mineurs. Tous traités sauf les mineurs 8 et 12 :
| Constat | Traitement |
|---|---|
| 1 (à corriger) saut de curseur de 600 px à une coupe (6:05) | les deux coupes de ce blanc retirées ; blanc accéléré ×1,75 (aucune image fixe disponible) |
| 2 (à corriger) « Metabase insère une sous-requête… category = sous-requête », faux et contradictoire avec la carte alias | réplique n_condition (184 car., dépassement de plafond accordé), écran d'erreur fixe raccourci de 3 s |
| 3 (à corriger) carte « deux fois » lisible 1,8 s | dernier état affiché dès le mot « période », ≈ 5 s à l'écran ; blanc après la voix 3,9 s |
| 4 saisie instantanée du nom à une coupe (6:03) | voir 1 (accélération au lieu de la coupe) |
| 5 pas de respiration avant la section | voix de section décalée (1,0 s après le début de la carte) ; respiration ≈ 1,6 s |
| 6 retour de 7 s sur la démo entre deux cartes | « Et comme je le disais… » retiré (le lien avec le tableau de bord est dit en ouverture et en conclusion) |
| 7 casse p.category / p.CATEGORY | légende « Avec l'alias, Metabase écrit p.CATEGORY = 'Gizmo' » ; la voix et l'infobulle officielle disent p.category, le champ capturé contient p.CATEGORY (SQLite) : SQL insensible à la casse, gardé |
| 8 petits libellés des captures (20-26 px) | gardé : détail d'interface des captures ; tous les textes porteurs de sens ≥ 30 px |
| 9 la variable n'est pas montrée à l'image | encadré `cartes/variable.png` pendant l'image figée |
| 10 pause de 3,3 s avant « Par réflexe » | coupe de 1,2 s dans l'image fixe (183,7-184,9) : 2,1 s |
| 11 voix nouvelles ≈ 1 LU sous l'origine | +1 dB au mixage |
| 12 vocabulaire hérité (« catégorie », « product ») | gardé (voix d'origine ; n_condition lit « category » de la même façon) |
| 13 rapport et fiche incomplets | complétés (durée, contrôles, versions) |
Pas de 2ᵉ passe de QA complète : les points corrigés ont été revérifiés un par un (images, jonctions, transcription, mesures).

## Refaire
```bash
# sources : vidéos livrées (lecture seule)
cp "videos_fr_entreprise/3-avance/06 - Filtres de champ Metabase - des filtres intelligents pour le SQL.mp4" travail/c1/ff.mp4
cp "videos_fr_entreprise/3-avance/07 - Regroupement temporel en SQL dans Metabase - année, trimestre, mois.mp4" travail/c1/tg.mp4
P=projets/field-filters-smart-filters-for-sql-questions/fusion
python3 $P/recolorer.py travail/c1/tg.mp4 travail/c1/ff.mp4 travail/c1/tg_clair.mp4    # ≈ 6 min
python3 $P/cartes.py                                                                    # cartes/*.png (captures/ réelles)
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_nouveau.json travail/c1/clips   # déjà payé : ne pas relancer
python3 $P/monter.py                                                                    # remonter.py -> travail/c1/video.mp4 (≈ 12 min ; crée aussi travail/c1/ff_acc.mp4)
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
