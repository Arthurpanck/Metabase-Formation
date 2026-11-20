# New in Metabase 57: Metabase documents (075) → « Les documents de Metabase »

Livrée : `videos_fr/Les documents de Metabase - FR (doublage Clémence).mp4` (102,6 s = original, Metabase 0.65.6.2 FR, édition
libre, thème clair, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §57.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 22 phrases, 63 actions (clics relevés à 10 i/s), 2 zooms ×1,684 à point fixe (SIFT), fenêtre [154,124,1612,831] sur fond `#519CE2`, interface à l'échelle 1:1, voile de mise en valeur (42,2-45,65), carte de fin ; contenu complet du document et valeurs de chaque graphique |
| `generer_achats.py` | 1 000 achats synthétiques (libellés FR, montants en euros) dont les agrégats sont ceux des graphiques de l'original : effectifs par tranche d'âge et par catégorie, moyennes par saison, par moyen de paiement (infobulles 69,16 / 100,25 / 95,37) et par catégorie × abonné, totaux par État ; ajustement multiplicatif puis correction au centime |
| `preparer_donnees.py` | entrepôt PostgreSQL frère `achatspg` (port 5433) « Boutique en ligne », import CSV → modèle « Données de comportement d'achat » (collection « Comportement client »), 3 questions, utilisateur « Mathieu Durand » ; `--reset` : documents et cartes de document supprimés ; `--document` (après `nouvel_utilisateur.py`) : le document « Comportement d'achat des clients : rapport du T4 » (5 graphiques, `document_fr.json`) créé au nom du compte de la prise (auteur affiché « Camille Laurent ») |
| `document_fr.json` | texte du document de l'original adapté en français (« 3,900 transactions » → « 1 000 », cohérent avec les graphiques) |
| `scenes.js` | défilement, poignée de « Popularité des catégories », « Dépense moyenne par saison » glissée à sa droite, séparateur ; triple-clic, barre de mise en forme ; « Moyen de paiement » en H1 ; menu « / » → « Graphique » (éléments récents) ; à la place de « Ask Metabot » : « Graphique » → « Nouveau graphique » → « Nouvelle Question » → moyenne du montant d'achat par moyen de paiement → « Enregistrer et utiliser » ; infobulles ; menu « … » → « Remplacer » ; commentaire « @Mathieu Durand qu'en penses-tu ? », réaction 😊 |
| `cartes.py`, `cartes_ref.json`, `cartes/` | voile noir 50 % de l'original avec découpe sur « Graphique » et « Lien » (boîte relevée par `scenes.js`) ; carte de fin de l'original en français (voile clair qui descend, paysage, emplacements, vignette du document FR), sans « Subscribe » |
| `config.json` | viewport 1612×831 à dpr 1,48883 (échelle 1:1), zooms (point fixe du zoom 1 recalé sur le menu « / » de la 0.65), cartes |
| `script_fr.json` (22 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant) ; ni version, ni abonnement, ni Metabot |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
python3 projets/new-in-metabase-57-metabase-documents/preparer_donnees.py --reset
```
```bash
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-57-metabase-documents)
```
```bash
python3 projets/new-in-metabase-57-metabase-documents/preparer_donnees.py --document
```
```bash
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-57-metabase-documents --record travail/new-in-metabase-57-metabase-documents/raw.mkv
```
```bash
python3 projets/new-in-metabase-57-metabase-documents/cartes.py travail/new-in-metabase-57-metabase-documents/raw.mkv
```

Écarts avec l'original : pas de bulle face cam ; « Ask Metabot » absent (édition libre, sans modèle d'IA) : le graphique
« Moyen de paiement » est construit avec « Nouveau graphique » → « Nouvelle Question » au lieu d'être demandé à Metabot, son
titre est le titre automatique de Metabase ; menu « / » ouvert vers le bas (vers le haut dans l'original), d'où un point fixe
de zoom différent ; bouton « Sauvegarder » visible après les premières modifications ; c'est l'autrice du commentaire qui
ajoute la réaction ; données recréées (mêmes agrégats, 1 000 achats, euros).
