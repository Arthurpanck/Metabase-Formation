# Format de `exercices.json` (pour la plateforme et son backend)

Un seul fichier JSON en UTF-8, chargé tel quel. Il contient les leçons dans l'ordre du parcours, une leçon par vidéo
publiée, avec les exercices, les liens PeerTube, les phases horodatées de chaque vidéo et les liens vers la
documentation française du dépôt (`doc_fr/`).

## Racine

| Clé | Type | Contenu |
|---|---|---|
| `formation` | texte | Nom du parcours. |
| `base` | texte | Base utilisée par les exercices (Sample Database). |
| `version_metabase_visee` | texte | `"65.10 (instance de la Métropole)"`. |
| `peertube` | objet | `instance`, `chaine`, `playlists[]` (`niveau`, `nom`, `uuid`, `url`, `videos`), `horodatage` (règle d'URL). |
| `documentation` | objet | `racine` (`doc_fr/`), `version_doc`, `note`. |
| `lecons` | liste | Les leçons, voir plus bas. |
| `a_verifier` | liste | Les points qui dépendent de l'instance de la Métropole : `lecon`, `mission` (rang à partir de 1), `quoi`. |

## Leçon (`lecons[]`)

| Clé | Type | Contenu |
|---|---|---|
| `id` | texte | `MM-OO-slug`, où MM est le module et OO l'ordre global. Clé stable. |
| `ordre` | entier | Rang dans le parcours, de 1 à 59. |
| `module` | texte | `"N · Nom du module"`. |
| `video` | objet | `titre`, `ref` (fichier dans `videos_fr_entreprise/`), `duree` (`m:ss`) et `peertube` (voir ci-dessous). |
| `niveau_parcours` | texte | `debutant`, `intermediaire` ou `avance`. |
| `concept` | texte | L'idée clé, en une phrase. |
| `acquis_requis` | liste d'`id` | Les leçons à faire avant. Elles sont toujours plus tôt dans le parcours. |
| `pratique` | booléen | `false` pour une leçon à quiz seul (pas de manipulation dans Metabase). |
| `chapitres` | liste | Les chapitres de la vidéo : `t` (`m:ss`), `titre`, `lien` (la mission ou l'étape liée, en texte) et `video_url`. |
| `phases` | liste | Le découpage horodaté complet de la vidéo, voir ci-dessous. |
| `documentation` | liste | De 1 à 3 pages de `doc_fr` : `chemin`, `ancre`, `titre`, `role` (`principale` pour la première, puis `complement`). |
| `doc` | objet | La page de doc à lire pour toute la leçon : `chemin`, `ancre` (ou `null`), `titre` (titre exact de la section) et `extrait` (40 mots au plus, tutoiement). Elle peut différer de `documentation[0]`. |
| `missions` | liste | Les exercices, voir ci-dessous. |

### `video.peertube`
- `uuid` et `short_uuid` identifient la vidéo sur PeerTube.
- `url` est la page de lecture `https://videos.grandlyon.com/w/<short_uuid>`.
- `embed` est l'URL de l'iframe `…/videos/embed/<short_uuid>`.
- `miniature` est l'URL de l'image de la vidéo.
- `duree_s` est la durée arrondie par PeerTube.
- `playlist` regroupe `nom`, `url`, `position` (rang dans la playlist, à partir de 1) et `url_position`, qui ouvre la playlist sur cette vidéo.
- `publie_le` est la date de publication, au format `AAAA-MM-JJ`.

Horodatage : ajouter `?start=<secondes>` à `url` ou à `embed`. Les champs `video_url` déjà prêts le font.

### Phase (`phases[]`)
Les phases sont contiguës et couvrent toute la vidéo : la première commence à 0, et chaque `fin` est égale au `debut`
de la phase suivante.

| Clé | Contenu |
|---|---|
| `debut`, `fin` | Instants en secondes entières, dans la vidéo publiée. La miniature d'ouverture (≈ 2,5 s) est comprise. |
| `type` | `miniature`, `introduction`, `concept` (motion design, schéma), `demonstration` (interface Metabase), `recapitulatif` ou `fin`. |
| `ecran` | `motion`, `metabase` ou `mixte`. |
| `titre` | 2 à 7 mots. |
| `resume` | Une phrase. |
| `chapitre` | Indice, à partir de 0, du chapitre de `chapitres[]` que la phase illustre, ou `null`. Les chapitres sont calés sur la voix : 9 d'entre eux commencent 1 à 3 s avant leur phase. |
| `video_url` | L'URL PeerTube qui démarre au début de la phase. |

## Mission (`missions[]`)

| Clé | Contenu |
|---|---|
| `titre`, `objectif`, `pourquoi`, `depart` | L'énoncé. Le niveau 1 d'aide n'affiche que ces champs. |
| `video_t` | L'instant (`m:ss`) de la vidéo où le geste est montré. |
| `etapes[]` | `texte` (niveau 2), `gestes` et `voir` (niveau 3), `piege` (facultatif), `clics` (les gestes en un paragraphe), puis `t`, `phase` et `doc` (voir ci-dessous). |
| `reponse` | Le résultat attendu, en texte. Pour un quiz (`etapes` vide), une liste de questions `{type: "choix", question, options[], attendu}`, où `attendu` est l'indice de la bonne option, à partir de 0. |
| `erreurs` | Les erreurs fréquentes et comment les corriger. |
| `verifie` | `true` si la réponse a été vérifiée dans Metabase. |
| `phases` | Indices, dans `phases[]` de la leçon, des phases qui montrent le geste. |
| `documentation` | 1 ou 2 liens `doc_fr` au plus près du geste : `chemin`, `ancre` (id HTML, ou `null`) et `titre` (`Page › Section`). |
| `video_url` | L'URL PeerTube qui démarre à `video_t`. |

### Étape (`etapes[]`) : les gestes
`gestes` est la liste ordonnée des actions du pas à pas, **une seule action par élément** (un clic, une saisie, un
survol, une touche), avec le libellé exact entre « » et l'endroit de l'écran. 1 à 10 gestes par étape, 40 mots au plus
hors code ; un geste de SQL met la requête sur les lignes suivantes (après `\n`), pour l'afficher en bloc à copier.
Chaque geste a été rejoué sur Metabase 65.10 avec un compte non administrateur. `clics` est recalculé : c'est la même
chose en un seul paragraphe, gardé pour les outils qui l'attendent.

### Étape (`etapes[]`) : doc et vidéo
| Clé | Contenu |
|---|---|
| `t` | L'instant, en secondes entières, où la vidéo publiée montre ce geste, ou le geste le plus proche si la vidéo ne le montre pas. Dans une mission, `t` ne croît pas toujours : la vidéo fait parfois les gestes dans un autre ordre. |
| `phase` | L'indice, dans `phases[]` de la leçon, de la phase qui contient `t`. |
| `doc` | La section de `doc_fr` qui explique ce geste : `chemin`, `ancre`, `titre` et `extrait`, comme `doc` de la leçon. |

## Conventions
- `doc_fr/...` est un chemin relatif à la racine du dépôt. Le lien complet s'écrit `chemin` + `#` + `ancre`.
- La formation vise Metabase 65.10, la version de l'instance de la Métropole, et la documentation décrit la 65. Les écarts connus entre la doc et l'écran sont dans `RAPPORT.md`.
- Les libellés de l'interface sont entre « », tels qu'ils s'affichent en français.
