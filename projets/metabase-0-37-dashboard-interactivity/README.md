# « Metabase 0.37 dashboard interactivity » (082)

Livré : `videos_fr/L'interactivité des tableaux de bord - FR (doublage Clémence).mp4` (1920×1080, 214,9 s = original, voix Clémence,
sans sous-titres ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr), glossaire `i18n/metabase-v0.65.6.3/`.

## Format (mesuré par l'Analyse, `storyboard.json`)
- Plein cadre : navigateur sans barre d'adresse, ni fenêtre flottante, ni fond, ni face cam, ni carte titre/fin, ni zoom
  (vérifié sur paires d'images), ni motion design. Viewport **1600×900 CSS**, DPR 1,5, montage `fenetre_largeur: 1920`.
- Original en 1868×1080 (Metabase 0.37) ; rendu en 1920×1080.

## Données (`preparer_donnees.py`)
Deux tableaux de bord dans « Nos analyses », construits sur la base d'exemple (mêmes chiffres que l'original : 18 760,
Widget 5 061, Californie 155, Intelligent Iron Shirt en CA : 3 (+200 %) / 6 / 634.93 / 28 ; avis triés du plus récent : #487 en tête) :
- **Aperçu des commandes** (Orders Overview) : filtres Date de commande / Catégorie / Source de l'utilisateur / État / Ville
  (Ville **liée** à État : `filteringParameters`) ; cartes Total des transactions, Ventes par catégorie de produit (SQL)
  (champs filtres date/source/état/ville, pas la catégorie, comme l'original), Ventes par État, Quantité moyenne par mois,
  Ventes par produit (lien « Détails : {{TITLE}} »), Ventes par coordonnées (grille 1°), Ventes par source, Meilleurs clients, Avis.
- **Indicateurs par produit** (Individual Product Metrics) : filtres Produit / État, lien Markdown « < Retour à l'aperçu des
  commandes » (URL avec tous les filtres vides : sinon la 0.65 restaure les dernières valeurs de l'utilisateur), titre
  « # Détails : {{produit}} », 4 nombres, Commandes par semaine.
- Comportements au clic **réglés d'avance** (l'original les montre déjà configurés) : barres → Catégorie, carte → État,
  colonne Titre → tableau de bord 2 (Produit = titre, État = filtre État), colonne ID des avis → URL `https://nombres.exemple.org/{{ID}}`.
- `site-url` remis sur l'URL de l'instance : avec le domaine factice de `configurer_metabase.py`, les destinations
  « tableau de bord » deviennent des liens absolus vers ce domaine (page d'erreur Chrome).

## Écarts de version / volontaires
- Un seul filtre « Source de l'utilisateur » (l'original en a deux, doublon).
- Le lien du tableau transmet le **nom** du produit au filtre « Produit » (l'original : l'ID) ; la voix le dit.
- La 0.65 demande « Ignorer vos modifications ? » à la sortie du mode édition (le choix du panneau a été effacé) : la
  fenêtre est masquée et validée aussitôt (l'original sort directement).
- Mode édition 0.65 : onglet « Onglet 1 », vignettes « Au clic … » sur toutes les cartes, bouton « Terminé ».
- Site externe : page neutre « Nombres en clair » (`externe/nombre.html`, 487 est premier, disque « PREMIER ») au lieu du site
  d'information sur les entiers de l'original (inaccessible depuis le conteneur, marque tierce) ; affichée dans une iframe
  plein écran par-dessus Metabase (Metabase ouvre l'URL par un lien `target=_blank` cliqué en JS : `HTMLAnchorElement.click`
  intercepté) ; le « retour » retire l'iframe, d'où la même position de défilement que l'original.
- Colonne « Produit » des avis affichée avec le nom du produit (remappage 0.65 ; l'original montre l'ID) ; montants au format anglais.
- Pas de bulle d'état de Chrome (« Waiting for localhost… ») ; barre de navigation 0.65 (blanche) au lieu de la barre bleue 0.37.
- Narratrice : aucune mention de version (consigne).

## Rejouer
```bash
Xvfb :99 -screen 0 2400x1488x24 -nolisten tcp &
python3 projets/metabase-0-37-dashboard-interactivity/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/metabase-0-37-dashboard-interactivity)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/metabase-0-37-dashboard-interactivity --record travail/metabase-0-37-dashboard-interactivity/raw.mkv
python3 -c "print(float(open('travail/metabase-0-37-dashboard-interactivity/raw.mkv.t0').read())+0.2)" > travail/metabase-0-37-dashboard-interactivity/t0.txt   # latence de capture
python3 outils/montage/rendu_parallele.py --projet projets/metabase-0-37-dashboard-interactivity --raw travail/metabase-0-37-dashboard-interactivity/raw.mkv \
  --t0 travail/metabase-0-37-dashboard-interactivity/t0.txt --audio travail/metabase-0-37-dashboard-interactivity/voix_fr.wav --sortie "videos_fr/L'interactivité des tableaux de bord - FR (doublage Clémence).mp4"
```
`anchors_reference.json` / `raw_reference.t0` : anchors et t0 (+0,2 s) de la prise livrée (prise 4).
Noms de colonnes de la base d'exemple traduits par `display_name` (Ville, État, Titre, Produit, Auteur, Note, Avis, Quantité,
Date de création…) : « Rechercher par Ville », « État colonne », « Produit → Titre » au lieu de City / STATE / Product → Title.
