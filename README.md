# Formation Metabase — Métropole de Lyon

Site statique de formation à Metabase. Il réunit :
- les **59 vidéos** du parcours, hébergées sur le PeerTube de la Métropole, avec le déroulé minuté de chacune (une frise de phases calées sur l'image) ;
- les **115 missions pratiques**, en 506 étapes, à faire dans Metabase, avec trois niveaux d'aide (pas à pas, avec indices, en autonomie) et une vérification du résultat ;
- la **documentation Metabase en français** (traduction non officielle), consultable et interrogeable depuis les exercices.

Le site ne demande ni serveur applicatif, ni base de données, ni étape de construction. On peut le publier tel quel sur GitHub Pages, ou l'ouvrir en local en double-cliquant sur `index.html`.

## Ouvrir le site

| Méthode | Commande |
|---|---|
| En local | `python3 -m http.server 8000`, puis ouvrir http://localhost:8000 |
| Sans serveur | double-cliquer sur `index.html` (tout fonctionne en `file://`, sauf la fenêtre flottante dans certains navigateurs) |
| GitHub Pages | voir plus bas |

## Pages

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil. On y choisit le parcours et le niveau d'aide, puis on commence ou on reprend la formation. Les parcours sont cumulatifs et partent toujours de la première vidéo : Débutant (28 vidéos), Intermédiaire (les 49 premières), Avancé (les 59). |
| `lecon.html?id=<leçon>` | Une leçon, qui tient dans l'écran : la vidéo PeerTube aussi grande que possible, à côté l'idée clé, le passage en cours et le bouton vers la pratique, dessous la frise du déroulé (chaque phase envoie au bon moment). |
| `exercice.html?id=<leçon>&m=<n>` | Une mission. L'étape courante donne le geste à faire, ce qu'on doit voir et le piège à éviter. Le panneau de droite affiche la doc de l'étape, le passage de la vidéo qui la montre et une recherche dans la doc. Le bouton « Fenêtre flottante » garde la mission au-dessus de Metabase. |
| `doc/` | La documentation française : 669 pages, dont les tutoriels Learn. |

Metabase n'est jamais affiché dans le site. Il s'ouvre dans un onglet à part, toujours le même, nommé `metabase`.

## Fenêtre flottante

Sur Chrome et Edge 116 ou plus récents, la mission passe dans une fenêtre Document Picture-in-Picture. Cette fenêtre reste au-dessus de Metabase, même en plein écran.

Les autres navigateurs ouvrent la vue compacte (`&vue=compacte`) dans une fenêtre pop-up. Elle reste synchronisée avec l'onglet principal.

Si les pop-ups sont bloquées, le site explique comment placer les deux onglets côte à côte.

## Progression

La progression reste dans le navigateur de l'apprenant (`localStorage`, clé `formation-metabase`) : parcours choisi, niveau d'aide, leçons vues, missions réussies, étape en cours. Rien n'est envoyé à un serveur. Si on vide les données du site, on repart de zéro.

## Configuration : `donnees/config.js`

- `metabase_url` : l'adresse de l'instance Metabase utilisée pour les exercices. Si elle est vide, le site la demande une fois et la garde.
- `doc_racine` : le dossier de la documentation (`doc/`).
- Les textes de l'accueil, des parcours, des niveaux d'aide et les messages.

## Données

| Fichier | Contenu |
|---|---|
| `donnees/formation.json` | **Source.** Leçons, missions, étapes avec leur doc et leur instant dans la vidéo, réponses et erreurs fréquentes, liens PeerTube, chapitres, phases minutées. |
| `donnees/formation.js` | Généré : `window.FORMATION`. |
| `donnees/recherche.js` | Généré : index de recherche dans la doc (490 pages, 5 922 sections). |

Après toute modification de `formation.json` ou de `doc/`, relancer :

```sh
python3 outils/construire_donnees.py
```

Le script régénère les deux fichiers `.js`. Il vérifie aussi que chaque lien vers la doc (page et ancre) existe. S'il trouve une erreur, il s'arrête sans rien écrire.

## Publier sur GitHub Pages

1. Dans le dépôt, ouvrir **Settings → Pages**.
2. Choisir **Deploy from a branch**, la branche de ce site et le dossier `/ (root)`.
3. Le fichier `.nojekyll` est déjà présent : il empêche Jekyll d'ignorer les dossiers qui commencent par `_` dans `doc/`.

GitHub Pages n'est disponible sur un dépôt privé qu'avec une offre payante (Pro, Team ou Enterprise).

## Publier sur GitLab Pages

1. Crée un projet GitLab et pousse-y le contenu du site sur la branche par défaut (`main`).
2. Le fichier `.gitlab-ci.yml` fourni lance le job `pages` : il copie le site dans `public/`, que GitLab Pages publie.
3. L'adresse du site s'affiche dans **Deploy → Pages** une fois le pipeline terminé.

Le site pèse environ 210 Mo, presque tout dans `doc/` (captures et animations de la documentation). Une instance GitLab
installée sur site limite souvent la taille des artefacts à 100 Mo par défaut : l'administrateur la relève dans
**Admin → Settings → CI/CD → Maximum artifacts size**, ou au niveau du projet.

## Navigateurs et accessibilité

- Cible : Edge et Chrome récents, qui sont les navigateurs des postes de la Métropole. Firefox fonctionne aussi, avec la vue compacte à la place de la fenêtre flottante.
- Tout s'utilise au clavier : flèches dans les choix, focus visible, lien d'évitement.
- Rôles ARIA sur les groupes de boutons radio et sur l'interrupteur des exercices.
- Le site respecte `prefers-reduced-motion`.
- Mise en page adaptée jusqu'à 390 px de large.

## Licences et sources

- **Documentation** (`doc/`) : traduction non officielle de la documentation et des tutoriels de Metabase (metabase.com, version 65). Chaque page renvoie à l'original anglais.
- **Vidéos** : PeerTube de la Métropole de Lyon (videos.grandlyon.com), affichées par le lecteur intégré de PeerTube.
- **`assets/js/vendor/peertube-player.*`** : `@peertube/embed-api` 0.2.0, sous licence AGPL-3.0. La version non minifiée est fournie à côté.
- **Polices** Barlow et Barlow Condensed (`assets/fonts/`) : SIL Open Font License 1.1 (voir `OFL-Barlow.txt`).
- **Logos** : Métropole de Lyon et Metabase, propriétés de leurs détenteurs.
- Les exercices utilisent la base d'exemple de Metabase (Sample Database).
