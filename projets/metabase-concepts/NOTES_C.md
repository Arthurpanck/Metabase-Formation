# Partie C (167,5 → 295,2 s) : notes du scénario

Instants mesurés sur l'original à 4 images/s (planches dans `mesures/`, nommées `q_<début>.png`, `h_` à 2 i/s, `f_` pleine image,
`z_268.png` à 8 i/s pour la fenêtre d'enregistrement). `start` = `/collection/root` (page neutre, jamais montrée : la
première coupe est à 167,8 s).

## Scènes
| Scène | Intervalle | Phrases | Contenu |
|---|---|---|---|
| `c_modeles` | 167,8–179,7 | 22-23 | coupe → Modèles ; « Commandes + Personnes » ; Éditeur → Résumer → « Moyenne de … » → Age |
| `c_enquete` | 179,7–202,9 | 24-25 | coupe → Modèles ; « Réponses à l'enquête » ; survols des colonnes ; coupes 193,6 (Modèles) et 199,15 (modèle) |
| `c_metriques` | 202,9–229,9 | 26-28 | coupe → Métriques ; coupe 207,9 → question Feedback (éditeur) ; Résumer → Métriques → « Score de satisfaction client » ; par Account → Plan ; Visualiser (barres) |
| `c_collections` | 229,9–250,4 | 29-32 | coupe → « Nos analyses » ; survol puis clic « KPI principaux » (barre latérale) ; survol de la liste ; « Performance des campagnes » |
| `c_perso` | 250,4–261,7 | 33-35 | coupe → « KPI principaux » ; « Votre collection personnelle » → « Collection personnelle de Alex Y. » |
| `c_question` | 261,7–275,6 | 36-37 | coupe → « Superbe tableau de bord » (id 5) ; question « Commandes par mois et par catégorie » ; infobulles ; réglages → pastille Doohickey → bleu ; glisser sur le graphique (filtre de période) ; Sauvegarder → « Enregistrer en tant que nouvelle question » → emplacement = collection personnelle → nom « … - VERSION D'ALEX » → Sauvegarder |
| `c_tableau_final` | 275,6–289,4 | 37-39 | « Retour à Superbe tableau de bord » ; tableau de bord immobile, curseur en haut à gauche ; anchor 289,4 (carte de fin de l'original) |

Coupes de l'original confirmées à 4 i/s : 167,8 · 179,7 · 193,6 · 199,15 · 202,9 · 207,9 (l'original change d'onglet ; un
aperçu d'onglets du système est visible 207,0–207,8, non reproduit) · 229,9 · 250,4 · 261,7 (le curseur reste en place).

## Libellés FR réellement affichés (éléments cliqués ou survolés)
- Barre latérale : « Modèles », « Métriques », « Nos analyses », « KPI principaux », « Votre collection personnelle » ; titre de page « Collection personnelle de Alex Y. ».
- Modèles : « Commandes + Personnes », « Réponses à l'enquête » ; en-têtes « Filtre », « Résumer », « Éditeur ».
- Éditeur : « Résumer », « Choisissez une fonction ou une métrique », « Fonctions de base », « Nombre de lignes », « Somme de ... », « Moyenne de ... », « Nombre de valeurs distinctes de ... », « Somme cumulée de ... », « Minimum de ... », « Maximum de ... », section « Métriques », « Expression personnalisée », « Choisissez une colonne pour regrouper par », « Visualiser ». Résultat : « Moyenne de Age », « Score de satisfaction client par Account → Plan ».
- Colonnes (base d'exemple, restent en anglais) : Subtotal, Tax, Quantity, Age, Account, Plan.
- Page Métriques : en-tête « Nom » ; lignes ARR, Chiffre d'affaires, Effectif, Nombre de commandes, Score de satisfaction client, Taux de conversion, Utilisateurs actifs quotidiens.
- Question : réglages (icône engrenage) onglets « Données / Affichage / Axes », pastille « #88BF4D » (Doohickey) → « #509EE3 » (bleu) ; bouton « Terminé » (non cliqué) ; « Sauvegarder ».
- Fenêtre « Enregistrer la question » : « Enregistrer les modifications ou enregistrer en tant que nouveau ? », « Enregistrer les modifications », « Enregistrer en tant que nouvelle question », « Nom » (défaut « Commandes par mois et par catégorie - Modifié »), « Description », « Où souhaitez-vous enregistrer ceci ? », « Annuler », « Sauvegarder ».
- Sélecteur : « Sélectionner une collection ou un tableau de bord », « Éléments récents », « Nos analyses », « Collection personnelle de Alex Y. », « Sélectionner cette collection ».
- Après enregistrement : notification « Enregistré » + « Ajouter ceci à un tableau de bord » ; bouton « Retour à Superbe tableau de bord ».
- Après le glisser sur le graphique, le titre devient « Nombre par Created At: Mois et Product → Category » et le fil d'Ariane « Démarré depuis Commandes par mois et par catégorie ».

## Écarts de version (original → Metabase 0.65 en français)
- **Page Modèles** : l'original affiche des cartes « Recents » au-dessus de la liste ; 0.65 n'a que la liste. Le bandeau
  d'explication des modèles (« Créez des modèles… ») est fermé par API avant la première coupe (`dismissed-browse-models-banner`),
  et les fenêtres d'accueil « newb » du compte neuf (« Vous pouvez filtrer et résumer n'importe quel modèle… », « Vous pouvez
  tester des questions enregistrées ») sont marquées vues (`PUT /api/user/:id/modal/qbnewb`) : sinon elles couvrent l'écran.
- **Colonne Age** : présente dans « Commandes + Personnes » (0.65) → aucun écart.
- **Section « Métriques » de l'éditeur** : 0.65 ne propose que les métriques de la table de la question (Feedback) → une
  seule ligne, « Score de satisfaction client », au lieu de 5 (ARR, Conversion rate, CSAT, DAU, Headcount). Les survols
  de l'original sur les autres métriques sont remplacés par des survols de la section et d'« Expression personnalisée ».
- **Liste des fonctions** : « Écart type de … » n'existe pas dans la liste de base de 0.65 ; « Somme cumulée de … » survolée à la place.
- **KPI principaux** : 0.65 affiche les éléments épinglés comme des cartes compactes sans sections (« Metrics » / « Dashboards »
  / « Models ») et la métrique ARR sans courbe ; la collection ne contient que 5 éléments (41 dans l'original) : le
  défilement long de l'original (244,6–247,3) devient un survol des lignes de la liste.
- **Performance des campagnes** : la première carte est « Parcours des utilisateurs » (Sankey) ; l'original commence par
  « Checkout funnel » + « Number of subscriptions » (mise en page venant de `preparer_donnees.py`, hors de ma partie).
- **Sélecteur d'emplacement** : 0.65 ouvre un sélecteur en colonnes (l'original : liste « Recents »). Clic direct sur
  « Collection personnelle de Alex Y. » puis « Sélectionner cette collection ».
- **Nom** : l'original remplace « Modified » par « ALEX'S VERSION » d'un coup ; ici Fin + Ctrl+Maj+← sélectionne « Modifié »,
  remplacé par « VERSION D'ALEX » (nom final : « Commandes par mois et par catégorie - VERSION D'ALEX »).
- **Filtre par glisser** : l'original garde 7 mois (juil. 2024 → janv. 2025), ici 8 (mars → oct. 2026) ; dates de la base
  d'exemple décalées (2025-2026).
- **Notification « Enregistré »** : reste quelques secondes en bas à gauche du tableau de bord final (absente de l'original).
- Coupe 207,9 : l'aperçu d'onglets du système de l'original (207,0–207,8) n'est pas reproduit (curseur immobile).

## Zoom de ma plage
- [234.7, 235.1, 244.1, 244.5] ×1,841 (zooms.json). Cible : la barre latérale « COLLECTIONS » avec la liste « Nos analyses »
  à droite (colonnes Type / Nom), comme l'original. En centre `"auto"`, l'anchor le plus proche du milieu (242,65) est sur
  « KPI principaux » (≈ 104, 364) : la fenêtre zoomée va alors de y≈120 à 609 et coupe « Métriques ». **Recommandé :
  centre explicite (435, 400)** → `[234.7, 235.1, 244.1, 244.5, 435, 400, 1.841]` (x 0–870, y 155–645 : de « Ajoutez vos
  données » à « Métriques », avec les colonnes Type/Nom de la liste).
- Fin : carte de fin de l'original à 289,4 (fondu_fin [288.6, 289.4] déjà dans config.json).

## Besoins moteur
Aucun bloquant. Contournements dans `scenes.js` : fonction locale `coupe(T, url, attente, xy)` (anchors T-0,1 et T autour
d'un `goto`) ; préparation invisible par API (`preparer()`, une fois, idempotente) ; frappe instantanée du nom par
`page.keyboard.insertText`. Une fonction générique `coupe()` dans le moteur éviterait de la recopier dans chaque partie.
