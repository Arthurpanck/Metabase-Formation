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
| Documentation : sections utilisateur (priorité 1) | **247** | 247 |
| Tutoriels Learn | **121** | 121 |
| Documentation : sections techniques (priorité 2) | 0 | 301 |

Sections de la priorité 1, toutes complètes : accueil, getting-started (12), questions (60), dashboards (10),
exploration-and-organization (11), data-modeling (35), documents (2), ai (17), data-apps (4),
usage-and-performance-tools (3), permissions (14), people-and-groups (19), databases (29), configuring-metabase (16),
monitor (13), other-resources (1).

Pas encore traduites (priorité 2) : embedding (198, dont la référence `embedding/sdk/api/*`), troubleshooting-guide (35),
developers-guide (26), installation-and-operation (25), cloud (15), api (1), CONTRIBUTING (1). **Les liens qui y mènent
pointent vers le site d’origine** (URL absolue). La liste exacte des pages manquantes sort de
`python3 outils/doc_fr/verifier.py couverture`.

## Contrôles (à la livraison)
- **Liens** : 49 141 liens locaux (`href`, `src`, `srcset`, ancres comprises) vérifiés, **0 cassé**
  (`verifier.py liens`) ; 36 830 liens externes laissés absolus.
- **Texte anglais restant** : sur 73 467 blocs de texte examinés, 6 restent en anglais (5 textes distincts), tous
  volontaires : valeurs d’exemple et noms de pays du GeoJSON de la page des codes pays (`verifier.py anglais`).
- **Traduction** : 22 806 segments uniques, 0 manquant, 0 rejeté. Le contrôle automatique vérifie, segment par segment,
  que les balises, les liens et le contenu de `<code>` sont conservés.
- **Visuel** : captures Playwright côte à côte, original et traduction (`node outils/doc_fr/captures.js`), sur
  l’accueil, une page de questions, une page de permissions, une page de base de données et trois pages Learn. La mise
  en page est identique ; seuls la recherche en ligne et les boutons « Ask AI » et « Log in » ont été retirés.

## Méthode
Scripts génériques dans [`outils/doc_fr/`](../outils/doc_fr/) :

1. `capturer.py pages|assets` télécharge les pages et les ressources (CSS, polices, images) dans un cache **hors du dépôt**
   (`~/cache_doc`). Le HTML brut n’est pas commité.
2. `doc_fr.py extraire` nettoie chaque page puis la découpe en *segments*. Il retire les scripts de suivi, les formulaires,
   le bandeau cookies, la recherche et les widgets. Un segment est une suite de texte et de balises en ligne ; les
   attributs y sont remplacés par des marqueurs `k="n"`, et le texte des attributs `alt`/`title` ainsi que les
   `<title>`/meta sont aussi extraits. Les segments sont dédupliqués : la navigation commune n’est traduite qu’une fois.
3. Traduction par 17 sous-agents en parallèle, un lot par section, avec une consigne commune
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

## Limites connues
- Priorité 2 non traduite (voir Couverture) : ses liens restent absolus vers metabase.com.
- Hors ligne, quelques éléments dépendent encore du réseau et se dégradent sans gêner la lecture : les polices Google
  des pages Learn (une police de secours prend le relais), les vidéos YouTube intégrées, et le sélecteur de version qui
  renvoie vers les pages anglaises des versions antérieures. Les menus déroulants du haut des pages Learn sont des liens
  vers le site anglais.
- La recherche, « Ask AI », « Copy page as Markdown », « Was this helpful? », les formulaires d’inscription et le suivi
  (VWO, Sentry, cookies) ont été retirés volontairement.
- Les images restent celles de l’original : les captures d’écran montrent l’interface anglaise.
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
  - un lien vers une ancre inexistante (`data-modeling/models/actions/introduction#enabling-actions-for-a-database`
    depuis `learn/…/actions-crud`), redirigé vers le haut de la page.
- Taille : 189 Mo, dont 139 Mo d’images (938 fichiers, le plus gros fait 9,5 Mo). Les images sont dans Git normal,
  **pas** dans Git LFS, parce que GitHub Pages ne sert pas les fichiers LFS. La mémoire de traduction pèse 5,8 Mo.
