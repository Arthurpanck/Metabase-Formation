# Test des droits (compte non administrateur), Metabase 0.65.9.3 édition libre

Groupe « Test métadonnées », compte test.meta@example.com ; « Tous les utilisateurs » : « Créer des requêtes » = Non et
aucun accès à la collection « Ventes » ; le groupe : « Gérer » (curate/write) sur « Ventes ». Modèle SQL « Comptes clients ».

| Cas | API `PUT /api/card/:id` result_metadata | Interface : « Enregistrer les modifications » | API : requête du modèle | `PUT /api/field/:id` (métadonnées de table) | `/admin/datamodel` |
|---|---|---|---|---|---|
| Gérer + Créer des requêtes **Non** | 200 (accepté) | **grisé** (menu « Modifier les métadonnées » présent, onglet « Requête » grisé) | 403 | 403 | — |
| Gérer + **Constructeur de requêtes uniquement** | (non testé) | **grisé** | — | — | — |
| Gérer + **Constructeur de requêtes et natif** | 200 | **actif**, enregistrement 200 | 200 | 403 | `/unauthorized` |
| **Voir** + Constructeur de requêtes et natif | 403 | — | — | — | — |
| Administrateur | 200 | actif | 200 | 200 | accessible |

Scripts : `droits.py`, `droits2.py` (API ; `mb.py` = session admin de `outils/metabase/session.txt`), `sonde.js` +
`ui_enregistrer.js` (interface : `U=… P=… node sonde.js <id du modèle> <dossier> ui_enregistrer.js`). Résultat brut :
`droits_resultat.json`. Captures : `captures/`.
