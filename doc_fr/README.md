# Documentation Metabase en français (traduction non officielle)

Traduction française complète du **HTML rendu** de la documentation Metabase (version « latest », v65) et des
tutoriels **Learn**, avec la même structure, la même navigation et la même mise en forme que le site d’origine, et
tous les liens reliés en local. Metabase ne publie pas de version française (`/fr/docs/latest` → 404, aucune URL FR
dans les sitemaps). Chaque page porte en haut un bandeau « Traduction non officielle » avec un lien vers la page anglaise.

**Ouvrir :** [`index.html`](index.html) (accueil de la documentation) ou [`learn/index.html`](learn/index.html)
(tutoriels). Tout fonctionne hors ligne en `file://` : double-cliquer sur le fichier suffit. Les pages fonctionnent aussi
sur GitHub Pages ou derrière n’importe quel serveur statique (`python3 -m http.server -d doc_fr`).

## Source et date
- Source : https://www.metabase.com/docs/latest/ et https://www.metabase.com/learn/ (sitemaps `docs/sitemap.xml` et
  `sitemap_marketing.xml`).
- Capture : **23 novembre 2026**, version « latest » du jour (Metabase 65).
- Capture respectueuse : `robots.txt` appliqué (rien sous `/docs/v*`), 2 requêtes/s au plus, User-Agent générique.

## Couverture

| Ensemble | Pages traduites | Total du sitemap |
|---|---|---|
| Documentation produit (`docs/sitemap.xml`) | **548** | 548 |
| Tutoriels Learn (`/learn/` de `sitemap_marketing.xml`) | **121** | 121 |

Toutes les sections de la documentation sont traduites. Les sections utilisateur (priorité 1) sont : accueil,
getting-started (12), questions (60), dashboards (10), exploration-and-organization (11), data-modeling (35),
documents (2), ai (17), data-apps (4), usage-and-performance-tools (3), permissions (14), people-and-groups (19),
databases (29), configuring-metabase (16), monitor (13) et other-resources (1). S'y ajoutent les sections techniques
(priorité 2) : embedding (198, dont la référence `embedding/sdk/api/*` produite par TypeDoc), troubleshooting-guide (35),
developers-guide (26), installation-and-operation (25), cloud (15), api (1) et CONTRIBUTING (1). La commande
`python3 outils/doc_fr/verifier.py couverture` liste les éventuelles pages manquantes ; il n'y en a aucune.

## Contrôles (à la livraison)
- **Liens** : **76 586** liens locaux vérifiés, **0 cassé** (`verifier.py liens`). Le décompte comprend `href`,
  `src`, `srcset` et les ancres, ainsi que les 152 liens de navigation que les pages TypeDoc génèrent par script.
  46 053 liens externes restent absolus.
- **Texte anglais restant** : sur 94 676 blocs de texte examinés, 18 restent en anglais (12 textes distincts), tous
  volontaires : messages d’erreur cités tels qu’ils s’affichent, titres d’ouvrages, commande CLI, valeurs d’exemple et
  noms de pays du GeoJSON (`verifier.py anglais`).
- **Traduction** : 32 513 segments uniques, 0 manquant, 0 rejeté. Le contrôle automatique vérifie, segment par segment,
  que les balises, les liens et le contenu de `<code>` sont conservés. Les 1 506 blocs `<pre>` sont identiques à
  l’original, octet pour octet.
- **Cohérence** : les libellés Précédent/Suivant ont été alignés sur la barre latérale (624 liens comparés, 29 corrigés).
- **Visuel** : captures Playwright côte à côte, original et traduction (`node outils/doc_fr/captures.js`), sur
  l’accueil, une page de questions, une page de permissions, une page de base de données, la page d’introduction de
  l’intégration, une page de la référence API du SDK et trois pages Learn. La mise
  en page est identique ; seuls la recherche en ligne et les boutons « Ask AI » et « Log in » ont été retirés.

## Méthode
Scripts génériques dans [`outils/doc_fr/`](../outils/doc_fr/) :

1. `capturer.py pages|assets` télécharge les pages et les ressources (CSS, polices, images) dans un cache **hors du dépôt**
   (`~/cache_doc`). Le HTML brut n’est pas commité.
2. `doc_fr.py extraire` nettoie chaque page puis la découpe en *segments*. Il retire les scripts de suivi, les formulaires,
   le bandeau cookies, la recherche et les widgets. Un segment est une suite de texte et de balises en ligne ; les
   attributs y sont remplacés par des marqueurs `k="n"`, et le texte des attributs `alt`/`title` ainsi que les
   `<title>`/meta sont aussi extraits. Les segments sont dédupliqués : la navigation commune n’est traduite qu’une fois.
3. Traduction par 24 sous-agents en parallèle (17 lots pour la priorité 1, 7 pour la priorité 2), un lot par section, avec une consigne commune
   ([`CONSIGNE_TRADUCTION.md`](../outils/doc_fr/CONSIGNE_TRADUCTION.md)) : glossaire, règles de balisage et contrôle
   `doc_fr.py controler` obligatoire après chaque page. Aucun service de traduction externe.
4. `doc_fr.py fusionner` regroupe les traductions dans la mémoire de traduction [`_trad/`](_trad/), un fichier JSON par
   section (anglais → français), après un nouveau contrôle.
5. `doc_fr.py construire` reconstruit chaque page à partir du cache et de la mémoire, en cinq opérations :
   - `lang="fr"` ;
   - les liens internes deviennent des chemins relatifs ;
   - les images, CSS et polices sont copiées dans `assets/`, et les `url()` des CSS réécrites ;
   - ajout du bandeau ;
   - ajout d’un petit script local (`assets/doc_fr.js`) qui remplace, sans réseau, les menus repliables de la barre
     latérale et le choix du thème.
   Les pages TypeDoc de la référence API du SDK gardent leurs propres scripts locaux (menu, icônes, recherche), qui
   fonctionnent sans réseau.
6. `verifier.py liens|couverture|anglais` et `captures.js` font les contrôles ci-dessus.

Pour refaire la capture d’une nouvelle version : relancer 1 et 2, faire traduire uniquement les nouveaux segments
(ceux qui sont déjà dans `_trad/` sont réutilisés tels quels), puis enchaîner 4 à 6.

### Correspondance des URL
| Site d’origine | `doc_fr/` |
|---|---|
| `/docs/latest/` | `index.html` |
| `/docs/latest/<chemin>` | `<chemin>.html` |
| `/learn/` | `learn/index.html` |
| `/learn/<chemin>` | `learn/<chemin>.html` |
| images `/docs/…`, `cdn.metabase.com/…` | `assets/…` |

Les `id` d’ancre sont **conservés en anglais**, si bien que `page.html#section` fonctionne comme sur le site d’origine.

## Terminologie
Les libellés d’interface suivent la traduction officielle de Metabase (Crowdin), extraite de l’image Docker :
[`i18n/actuel/fr.json`](../i18n/), consultable avec `python3 outils/i18n/glossaire.py chercher "…"`. Correspondances
principales : question, tableau de bord, collection, modèle, métrique, segment, **constructeur de requêtes** (query
builder), éditeur, éditeur SQL, requête native, Résumer, Regrouper par, Filtre, Joindre des données / jointure,
colonne personnalisée, expression personnalisée, extrait SQL, transformation, Studio de données, métadonnées des tables,
clé d’entité, clé étrangère, filtre de champ, radiographie (X-ray), intégration, autorisations / permissions de données.
Restent en anglais le code, le SQL, les noms de fonctions d’expression, les variables `MB_…`, les noms d’API et de
paramètres, les valeurs littérales, les noms de produits, ainsi que les tables et colonnes de la base d’exemple.

## Images en français
Les captures d’écran ont été **refaites dans un vrai Metabase 65 en français** (Docker, base d’exemple), avec le
même écran, le même état et le même cadrage que l’original. Elles remplacent les originaux anglais au même chemin et
au même format. Rien n’est retouché à la main : seuls les schémas sont redessinés.

| Statut | Images | Ce que c’est |
|---|---|---|
| refaites en français | **696** | dont 39 schémas et les 7 grandes infographies (aide-mémoire SQL, choix du graphique et de la carte, guides Looker / Tableau / Power BI → Metabase, tableur → base de données) redessinés en HTML/SVG avec les mêmes formes et couleurs |
| fonctions payantes (Pro/Enterprise, Cloud) | 125 | absentes de l’édition open source : original gardé |
| écrans tiers | 76 | consoles AWS/Azure/GCP, Slack, Okta, terminal, tableur… |
| GIF animés | 23 | gardés |
| sans texte d’interface | 20 | données seules, noms de tables et de colonnes de la base d’exemple |
| schémas gardés | 13 | sans texte à traduire, ou termes techniques (plan EXPLAIN) |
| impossibles | 21 | écran disparu ou changé en v65, écran Metabase presque pas traduit, ressource en ligne (GeoJSON, YouTube, tuiles satellite) |

Le statut de chaque image, avec une note, est dans [`_images_fr.json`](_images_fr.json). La méthode, les scripts
(un par image) et les leçons sont dans [`outils/doc_fr/images_fr/`](../outils/doc_fr/images_fr/README.md).

Points à connaître :
- **Ce que l’écran affiche fait foi.** Quand Metabase 65 en français laisse un libellé en anglais ou mal encodé, la
  capture le montre tel quel. Exemples : « To », « Subject », « is not », « Auto-format », « Grid map », « Part »
  (infobulle de Partager), « N''est pas », « Aujourd''hui », « De9finir une limite personnalise9e », « Nombre cumule9 ».
- **Données** : les noms de tables et de colonnes de la base d’exemple restent en anglais, comme dans Metabase. Les
  dates vont de 2025 à 2029 et les chiffres diffèrent un peu de ceux de l’original. Quelques graphiques Learn utilisent
  des données de démonstration générées en SQL. Les écrans MongoDB s’appuient sur une base de films synthétique.
- **Réponses simulées** : les écrans d’IA (Metabot, Exploration IA, Recherche IA) sont la vraie interface, mais les
  réponses du modèle viennent d’un faux fournisseur local scripté en français. Les écrans de migration vers Metabase
  Cloud et deux écrans de l’assistant d’installation simulent une réponse du serveur dans le navigateur.
- **Écrans changés en v65** : quand l’écran d’origine n’existe plus tel quel, la capture montre l’équivalent actuel
  (panneau de détail au lieu d’une fenêtre, popover de filtre…).

## Limites connues
- Hors ligne, quelques éléments dépendent encore du réseau et se dégradent sans gêner la lecture : les polices Google
  des pages Learn (une police de secours prend le relais), les vidéos YouTube intégrées, et le sélecteur de version qui
  renvoie vers les pages anglaises des versions antérieures. Les menus déroulants du haut des pages Learn sont des liens
  vers le site anglais.
- La recherche de la documentation, « Ask AI », « Copy page as Markdown », « Was this helpful? », les formulaires d’inscription et le suivi
  (VWO, Sentry, cookies) ont été retirés volontairement.
- Images : 696 images sur 974 ont été refaites en français (voir « Images en français » ci-dessus). Les autres
  gardent l’original anglais : fonctions payantes, écrans d’autres produits, GIF animés, images sans texte
  d’interface, schémas sans texte, et 21 écrans qu’on n’a pas pu reproduire fidèlement en v65.
- Certains libellés d’interface récents n’existent pas encore dans le glossaire officiel ; ils ont été traduits au plus
  près. Les tutoriels Learn les plus anciens appellent « Modèle de données » l’onglet d’administration aujourd’hui
  nommé « Métadonnées des tables » (fidèle au texte d’origine).
- Les libellés d’interfaces tierces (consoles AWS, GCP, Okta, Slack…) sont gardés en anglais, parfois avec une glose,
  car ces écrans s’affichent en anglais.
- Coquilles ou troncatures **présentes dans l’original** :
  - `learn/cheat-sheets/claude-skill-learn-metabase` : « Upload the skill file.through the rest. », traduit selon le sens ;
  - `permissions/no-self-service-deprecation` : « …migrate this setting manually » (le sens voulu est « automatiquement »),
    rendu « …nous-mêmes » ;
  - quelques textes `alt` d’images tronqués dans l’original et traduits tronqués ;
  - 32 liens de l’original pointent vers une ancre qui n’existe pas dans la page cible, par exemple
    `data-modeling/models/actions/introduction#enabling-actions-for-a-database` depuis `learn/…/actions-crud`. Ils
    mènent au haut de la page cible.
- Taille : 219 Mo, dont 149 Mo de ressources (1 050 fichiers, le plus gros fait 9,5 Mo). Les ressources sont dans Git
  normal, **pas** dans Git LFS, parce que GitHub Pages ne sert pas les fichiers LFS. La mémoire de traduction pèse 9,2 Mo.
- Dans la référence API du SDK, les signatures TypeScript, les noms de types et de propriétés restent en anglais (code).
