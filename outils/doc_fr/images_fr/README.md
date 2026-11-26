# Refaire en français les captures d'écran de `doc_fr/`

Outil générique pour remplacer les images anglaises de la documentation traduite par des captures **réellement
rejouées dans un Metabase en français**. Bilan de la première passe (26/11/2026, Metabase 65.7.2) dans
[`doc_fr/README.md`](../../../doc_fr/README.md#images-en-français).

## Contenu
| Fichier | Rôle |
|---|---|
| [`CONSIGNE.md`](CONSIGNE.md) | consigne donnée à chaque sous-agent : statuts, règles de fidélité, vie à plusieurs sur une instance |
| `mb.js` | bibliothèque : `ouvrir()` (Chromium fr-FR, échelle 2, session admin, réseau extérieur coupé sauf tuiles OSM servies par curl), `api()`, `attendre()`, `capturer()` (sauvegarde de l'original puis écriture au même format), `comparer()` (planche original \| nouvelle), `restaurer()`, `journal()` |
| `convertir.py` | conversion PNG → png/webp/jpg/gif, planche de contrôle |
| `bilan.py` | dernier statut par image, contrôle « remplacée mais identique », écrit `doc_fr/_images_fr.json` |
| `lots/` | répartition des images (16 lots de 1ʳᵉ vague, listes de 2ᵉ vague) |
| `scripts/<lot>/` | **un script par image** (plus des aides communes `_commun.js`, `commun.js`…) ; `scripts/v2_ia/faux_fournisseur.js` imite l'API Anthropic pour Metabot ; `scripts/v2_mongo/` génère la base de films |
| `schemas/` | une page HTML/SVG par schéma redessiné, `rendre.js` |
| `rapports/<lot>.jsonl` | journal (une ligne par image traitée) ; `rapports/<lot>.md` : décomptes et **leçons** (sélecteurs, URL et API de Metabase v65) |

`doc_fr.py construire` lit `doc_fr/_images_fr.json` et **n'écrase pas** les images refaites lors d'une reconstruction.

## Rejouer une image
1. Metabase en français : `outils/metabase/demarrer_metabase.sh` puis `configurer_metabase.py --langue fr`
   (session admin dans `outils/metabase/session.txt`, ou `/home/user/mb_sessions/<port>.txt`). Fenêtres d'accueil
   `qbnewb` / `datasetnewb` à marquer vues pour l'admin.
2. `MB_BASE=http://localhost:3000 node outils/doc_fr/images_fr/scripts/<lot>/<image>.js`.
   Les scripts créent leur contenu par l'API ; certains supposent les aides ou le contenu créés par les autres
   scripts du même lot (voir `rapports/<lot>.md`). Les originaux anglais sont sauvegardés dans `ORIGINAUX`
   (défaut `/home/user/originaux_en/`, hors dépôt) ; à défaut, l'historique Git les contient.
3. `python3 outils/doc_fr/images_fr/bilan.py` pour mettre à jour le manifeste.

## Environnement utilisé pour la 2ᵉ vague
- **Postgres** (`mirror.gcr.io/library/postgres:16`, base `echantillon`, copie de la base d'exemple) : transformations,
  actions de modèle, dépliage JSON, téléversements CSV.
- **MongoDB 7** avec une base `sample_mflix` synthétique (`scripts/v2_mongo/generer_donnees.mongosh.js`).
- Une instance démarrée avec `MB_LLM_ALLOWED_NETWORKS=allow-all` et le faux fournisseur d'IA local (aucune clé réelle).
- Une instance **vierge** pour l'assistant d'installation.

## Pièges principaux (détail dans `rapports/*.md`)
- La base d'exemple v65 est en **SQLite** : pas de `DATE_TRUNC`, `YEAR()`, `CONCAT` ; données de 2025 à 2029.
- La CSP de Metabase bloque `addStyleTag`, `style="…"` via `innerHTML` et `setAttribute('style')` : construire les
  annotations avec `createElement` + `el.style.cssText`.
- Popovers : `getByRole('dialog').filter({ visible: true }).last()` ou `[data-position]` ; libellés cachés en double
  (`getByText('Données')` → `.filter({ visible: true })`).
- Questions non enregistrées : `/question#<base64>` et `/question/notebook#<base64>` (`displayIsLocked: true`).
- Filtres de tableau de bord créés par l'API : cible `['dimension', champ, { 'stage-number': 0 }]`.
- Après un redémarrage, l'application H2 d'une instance peut renvoyer « primary key violation » à la création :
  relancer la même requête jusqu'au succès.
- Instance partagée par plusieurs agents : masquer dans la page (`page.evaluate`) les collections des autres dans la
  barre latérale, ranger son contenu dans sa collection, remettre les réglages changés.
