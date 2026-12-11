# RETEX de session : création « Métadonnées d'un modèle Metabase » (11 décembre 2026, Metabase 0.65.9.3)

À reporter dans `docs/RETEX.md` (nouvelle section) et `docs/PIEGES.md` (« Ajouts ») par la session d'intégration
(les branches parallèles numérotent leurs sections différemment : pas d'édition directe des fichiers communs ici).

## Ce que la 0.65.9.3 fait vraiment (à ne pas croire sur la doc seule)
- **Un modèle SQL sans métadonnées s'explore déjà** : `base_type` de chaque colonne connu (résultat de `/api/dataset`),
  icônes # / T / calendrier dans « Filtre », raccourcis de dates, « Somme », « Distribution ». La doc (« les utilisateurs
  ne pourront pas explorer les résultats avec le constructeur de requêtes ») est en retard : ce qui manque, c'est le
  SENS (`semantic_type`), les noms, les descriptions. Formulation retenue : « Metabase filtre ses colonnes sans
  connaître leur sens ».
- **« Catégorie » sur une colonne SQL ne donne pas de liste à cocher** : le filtre reste « Contient » + saisie (pas de
  valeurs de champ sans colonne de base associée). Ne pas promettre de « filtre adapté » pour ce cas.
- **URL et e-mails déjà cliquables** (« Afficher comme : Automatique ») ; l'apport visible du type URL + « Lien » est le
  **« Texte du lien »** (« Ouvrir la fiche » au lieu de l'URL brute).
- **« Colonne de la base de données associée »** (Accounts > ID) remplace le nom d'affichage (« ID ») et le type
  (« Clé d’entité ») : associer d'abord, renommer ensuite.
- **Metabase devine le type sémantique d'après le NOM de colonne** : une colonne SQL nommée `crm_url` est typée « URL »
  dès la 1re exécution du modèle (les valeurs n'y sont pour rien : `crm_lnk` aux mêmes valeurs reste sans type). Pour
  montrer le choix d'un type, prendre un nom brut qui n'est pas reconnu (sonde : `/api/card/:id` → `result_metadata`).
- Le menu « … » affiche un **taux de complétude** (« Modifier les métadonnées 6% » / « 83% »).

## Droits (test réel, compte non administrateur ; détail : `verif_droits/README.md`)
- « Gérer » sur la collection + « Créer des requêtes » **Non** ou **Constructeur de requêtes uniquement** : l'éditeur de
  métadonnées s'ouvre (onglet « Requête » grisé) mais **« Enregistrer les modifications » reste grisé** ; l'API
  `PUT /api/card/:id` (result_metadata) accepte pourtant (200). Avec **« Constructeur de requêtes et natif »** :
  enregistrement possible. « Voir » seul : 403. Requête du modèle : 403 sans « Créer des requêtes ».
- Métadonnées des tables : 403 / `/unauthorized` pour tout non-admin (la permission dédiée est Pro/Enterprise).
- Non testé : modèle construit dans l'éditeur de requête (le niveau « Constructeur de requêtes uniquement » suffit-il ?).

## Pièges nouveaux (PIÈGES)
| Symptôme | Cause | Solution |
|---|---|---|
| Clic sur un en-tête de colonne de l'éditeur de métadonnées sans effet (la colonne précédente reste choisie) | clic au centre du bouton d'en-tête (glisser-déposer des colonnes) | cliquer le TEXTE de l'en-tête (`columnheader` → `getByText(nom, {exact})`) et attendre que « Nom d’affichage » vaille le nom |
| Le nom d'affichage tapé revient à l'ancien quand on tape ensuite la description | valeur validée au `blur` ; la description saisie juste après repart d'un état sans le nom | `Tab` + 0,4-0,7 s après chaque nom ; ne jamais `Escape` après un choix dans la liste des types (annule aussi des saisies) |
| « Cette colonne doit apparaître dans␃… » (carré) | traduction 0.65.9.3 : `\u0003` | `TreeWalker` qui retire les caractères de contrôle (MutationObserver, `scenes.js`) ; `glossaire.py` voit le libellé propre |
| Liste « Type de colonne » ouverte sous le curseur : « Clé d’entité » surlignée | la liste se déplie sous le point cliqué | survol immédiat (0,15 s) de l'option visée, puis clic |
| Champ « Texte du lien » introuvable comme `textbox` | c'est un `combobox "Texte du lien"` | `getByRole('combobox', { name: 'Texte du lien' })` |
| Image figée de 2 s montrant déjà l'état APRÈS « Échap » (fiche fermée) | prise en retard : l'ancre posée juste avant la touche tombe au même instant réel que l'ancre précédente ; le rendu `--t0 + 0,45` (latence) prend l'image 0,45 s plus tard | attente réelle ≥ 0,8 s avant l'ancre d'une action qui change l'écran sans `clickAt` (touche, navigation) |
| Frappe très en retard en prise réelle (jusqu'à 20 s cumulées) | `keyboard.type` lettre à lettre sous la charge de la capture | ancres au début ET à la fin de chaque frappe (`taper()`) : le montage remet la frappe à sa vitesse prévue |
| `habiller.py --mode contenu` fige une image où manque le dernier élément animé | il fige à la « dernière action » détectée (variation > 0,4 niveau de gris) ; un petit fondu juste après passe inaperçu | faire apparaître les derniers éléments du motion design avec leur carte (gros changement), au moins 1 s avant la fin de la parole |
| 3 « bloquants » de `glossaire.py --ecran` sur une carte animée qui cite « Gérer », « Créer des requêtes », « Métadonnées des tables » | pages d'administration jamais capturées par la prise | capturer ces pages en `--explore` (aria.yml) dans le dossier `ecran/` (sous-dossier `admin/`) ; pas de contournement |
| Mots-repères introuvables (« ID. », « technique. ») | Whisper colle la ponctuation au mot | normaliser en retirant tout sauf lettres, chiffres, `_` et `'` avant le test du motif |

## Méthode (ce qui a bien marché)
- **Sondes Playwright avant le scénario** (≈ 20 scripts courts) : chemin réel, libellés, effets avant / après, droits ;
  c'est là que les trois affirmations fausses de la demande ont été écartées, avant toute dépense de crédits.
- **La voix donne le tempo** (`voix_temps.py` : `geste` minimal par réplique de démonstration, `pause` après une réplique
  de motion design) ; gestes **enchaînés au plus tôt** après le précédent (`Math.max(W(mot), fin_précédente + marge)`)
  quand la voix est plus rapide que la frappe ; contrôle « 0 MOT INTROUVABLE, 0 ancre non monotone » en `--debug`.
- **Pas de zoom pendant l'édition des métadonnées** (QA 1) : les en-têtes (à gauche) et le panneau (à droite) ne tiennent
  pas dans un même zoom, et un zoom par colonne donne des allers-retours flous ; le plein cadre 1600×900 → 1080p est
  lisible (libellés ≈ 16 px). Il faut alors des trajets lents (≥ 1,1 s pour ≈ 1 200 px, arrêt de 0,45 s avant le clic) :
  la place se gagne par des **silences insérés aux virgules du clip payé** (`silences.py`, 0,8-1 s, aucun crédit).
- (version abandonnée) **Zooms par colonne** dans l'éditeur de métadonnées : les en-têtes (à gauche) et le panneau (à droite) ne tiennent pas
  dans un même zoom ; zoom sur le panneau pendant la saisie, sortie quand le curseur repart vers l'en-tête suivant.
- Crédits : 1 614 caractères envoyés (plafond 1 800), une génération par réplique, test sur la 1re, aucune relance.
