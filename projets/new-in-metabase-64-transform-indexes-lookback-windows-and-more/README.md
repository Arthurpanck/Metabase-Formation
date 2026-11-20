# New in Metabase 64: Transform indexes, lookback windows, and more (059) → « Index, fenêtre de lookback et retraitement en un clic »

Livrée : `videos_fr/Index et fenêtre de lookback des transformations - FR (doublage Clémence).mp4` (150,3 s = original,
Metabase 0.65.6.2 FR, édition libre, thème sombre, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §56.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 37 phrases, 104 actions (31 clics relevés à 10 i/s), 11 zooms ×1,6 à glissements (SIFT ; `detecter_zooms.py` n'en trouvait aucun), fenêtre [257,114,1406,864] sur fond `#58A2DF`, face cam (intro, fin), carte de fin |
| `preparer_donnees.py` | entrepôt PostgreSQL frère (`entrepot`, port 5433) « Entrepôt Postgres » : 3 000 commandes de pizzas (`pizza_orders`, libellés de colonnes FR) ; transformations « Staging : commandes nettoyées » (éditeur de requête → `pizza_orders_clean`) et « Mart : rapport des crimes contre la pizza » (SQL → `pizza_crimes`, colonnes de l'original) ; `--reset` : staging non incrémental, aucun index (`DELETE /api/index/request/:id` puis exécution), Mart en tête de liste |
| `scenes.js` | menu des applications → Studio de données → Transformation des données → Mart → Index → « Créer un index » (nom collé, B-Tree, Client) → En attente → Exécuter → Réussi ; Staging → Paramètres → « Traiter uniquement les nouvelles données » → Commandée le → lookback 3 jours → clé de fusion ID de commande → Exécuter ; Mart → (schéma) → flèche de « Exécuter maintenant » → en amont → Tout exécuter ; Paramètres du Studio → interrupteur « Transformations ». `href` des liens retirés (pas de bulle d'URL de Chrome) |
| `cartes.py`, `cartes_fr.json`, `cartes/` | motion design FR : carte titre (à la place de la face cam d'intro), schéma animé de la chaîne de transformations (à la place de l'onglet « Dependencies », Metabase Pro), carte finale, carte de fin de l'original en français (voile qui descend, paysage, emplacements illustrés, sans « Subscribe ») |
| `config.json` | viewport 1504×924 à dpr 1,5957 (échelle 0,935 mesurée sur la barre latérale du Studio), thème sombre, zooms de l'original (points fixes « auto »), cartes |
| `script_fr.json` (35 répliques), `sous_titres_fr.json` (44) | texte FR écrit en voyant l'écran (0 bloquant) ; sans version, abonnement, description ni documentation |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1700x24`) :
```bash
python3 projets/new-in-metabase-64-transform-indexes-lookback-windows-and-more/preparer_donnees.py --reset
```
```bash
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-64-transform-indexes-lookback-windows-and-more)
```
```bash
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-64-transform-indexes-lookback-windows-and-more --record travail/new-in-metabase-64-transform-indexes-lookback-windows-and-more/raw.mkv
```
```bash
python3 projets/new-in-metabase-64-transform-indexes-lookback-windows-and-more/cartes.py travail/new-in-metabase-64-transform-indexes-lookback-windows-and-more/raw.mkv
```

Écarts avec l'original : édition libre (pas d'onglets « Inspect » ni « Dependencies », pas de sélecteur de branche « main ») ;
l'onglet « Dependencies » est remplacé par un schéma animé ; « Staging » est construite dans l'éditeur de requête (SQL dans
l'original) ; la page d'arrivée du Studio de données est le « Guide » (les tables dans l'original) ; la liste des transformations suit
l'ordre de création (« Staging » recréée après « Mart » pour garder l'ordre de l'original) ; les deux onglets « Jobs » et « Runs » s'appellent tous
deux « Exécutions » dans la traduction officielle ; données de pizzas recréées (mêmes colonnes, valeurs différentes).
