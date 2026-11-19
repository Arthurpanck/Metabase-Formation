# How to work with CSVs in Metabase | Metabase tutorial (022) → « Travailler avec des CSV dans Metabase »

Livrée : `videos_fr/Travailler avec des CSV dans Metabase - FR (doublage Clémence).mp4` (4:28, Metabase 0.65.6.1 FR, voix Clémence,
sans sous-titres). Détail : `docs/RETEX.md` §29.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 70 phrases, 102 actions relevées à 4 i/s, 9 zooms ×2,107 mesurés par SIFT (`detecter_zooms.py` : 0), 6 cartes de section, carte de fin |
| `preparer_donnees.py` | PostgreSQL local (`csvpg`, port 5433) ajouté comme base « PostgreSQL » (tables Produits, Utilisateurs, Ventes), collection « Zone de dépôt », groupe « Importeurs CSV », formats français ; écrit les deux CSV de la démo dans `csv/` ; `--reset` (avant chaque prise) : supprime les modèles et les tables importés, **désactive les uploads**, remet « Créer des requêtes » à « Non » pour All Users et Importeurs CSV |
| `csv/Exemple-commandes.csv` (330 lignes), `csv/Exemple-commandes-extra.csv` (115 lignes) | les fichiers importés pendant la démo : 18 premières lignes = celles de l'original, traduites ; prix au format français entre guillemets (`"157,32"`) |
| `scenes.js` | 8 scènes : activation des uploads (icône d'import → « Aller à la configuration » → PostgreSQL / public → « Activer les uploads ») ; retour par « Appli principale » ; 1ᵉʳ import (fenêtre « Ouvrir » neutre injectée, vrai envoi par l'événement `filechooser`) ; « Bases de données » → PostgreSQL ; modèle et `_mb_row_id` ; « Modifier les métadonnées » (Date Commande → « Date de création ») ; ajout de 115 lignes (« Ajouter à un modèle ») ; autorisations (« Importeurs CSV » : Non → « Constructeur de requêtes et natif ») ; page admin « Cloud » puis « Bases de données » pour le bonus Google Sheets |
| `config.json` | viewport 1600×920 (fenêtre 1468×844 de l'original), fond `#4F9CE2`, zooms en point fixe (recalés sur la mise en page 0.65), cartes |
| `cartes.py` → `titre.png`, `fond_blanc.png`, `c1_*.png`, `c2.png`…`c6.png`, `fin_fr.png` | habillage FR : carte titre (remplace la face cam), check-list animée, sections 2 à 6, carte de fin « Abonnez-vous » sur le fond de l'original |
| `script_fr.json` | 47 répliques écrites en voyant l'écran FR (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire : `preparer_donnees.py` (une fois) puis, avant chaque prise, `--reset` et `nouvel_utilisateur.py` ; Xvfb **2400×1600**
(la fenêtre fait 920 + 87 px CSS) ; `moteur.js --record` ; voix (`generer_voix_api.py`, puis `assembler_voix.py … --duree 267.63`) ;
`python3 cartes.py` ; `rendu_parallele.py`.
