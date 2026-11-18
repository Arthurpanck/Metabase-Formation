# Partie B (67,0 → 167,2 s) : notes

Contrôle : `TERMINÉ` deux fois de suite, chaque fois après `preparer_instance.sh B` : `dbg_26/` et `dbg_27/` (102 captures, `--explore`).
Les mesures à 4 images/s sont dans `mesures/m*.png` (le nombre affiché vaut t × 100) ; `mesures/mesure.sh DEBUT DUREE NOM` les régénère.

## Scènes
| Scène | Plage | Phrases | Contenu |
|---|---|---|---|
| `b_amorce` | sans tempo | — | **À retirer à la fusion.** Clic sur le titre « Chiffre d'affaires par catégorie de produit » du tableau de bord 1 filtré (`start` de config.json). |
| `b_question` | 67,0–91,1 | 8–12 | Question empilée, infobulle (84 s), Nouveau → Question |
| `b_editeur` | 91,1–112,5 | 12–13 | Orders, filtre 12 derniers mois, Nombre de lignes par Created At: Mois + Product → Category, Visualiser |
| `b_visualisation` | 112,5–117,4 | 14 | Visualisation → Barres → roue dentée → Affichage → Empiler |
| `b_enregistrer` | 120,4–125,5 | 15 | Sauvegarder dans le « Superbe tableau de bord » perso, puis Sauvegarder le tableau de bord en édition |
| `b_sql` | 126,1–138,2 | 16–17 | Nouveau → Requête SQL, requête collée, exécution, Barres, survol de Terminé |
| `b_exploration` | 144,4–149,75 | 18–19 | Coupe vers la question enregistrée, clic sur une barre → Voir ces enregistrements |
| `b_nouvelle_question` | 153,4–163,0 | 20 | Nouveau → Question → Orders, coupe vers « Nombre par Created At: Mois », Visualiser, Barres, enregistrement dans le tableau de bord |
| `b_tableau_de_bord` | 163,9–167,2 | 21 | Ajouter des questions → Nos analyses → Exemples → Note moyenne des produits, Tunnel de commande, Satisfaction client par catégorie |

Au total : 9 scènes, 54 clics, 33 survols, 2 coupes par `goto` (144,4 et 157,4), 188 anchors (monotones).

## Instants mesurés sur l'original (4 images/s)
- 67,0 : la question charge (le clic sur le titre a lieu vers 66,9). Le curseur est caché de 68,5 à 84,0 (derrière l'incrustation de la présentatrice). On le gare à (1500, 775), en bas à droite.
- Infobulles : barre « February » à 84,0–84,5, puis barre « March » à 84,85. Nouveau : arrivée à 85,3, clic à 85,8. Question : survolé de 87,5 à 91,1, clic à 91,1 (fenêtre ouverte à 91,25).
- Orders : clic à 94,3. « Add filters » : arrivée à 96,0, clic à 96,5. Created At : 98,25 → clic à 99,1. Previous 12 months : clic à 101,1.
- Pick a function : clic à 105,85. Count of rows : 106,6. Group by : 107,3. Created At : 108,6. « + » : 109,2. Product : 109,8. Category : 110,6. Visualize : 112,5.
- Visualization : 113,6. Bar : 114,4. Roue dentée de Bar : 114,8. Display : 116,1. Stack : 117,4. Save : arrivée à 120,4, clic à 121,1. Save de la fenêtre : 122,6 ; le tableau de bord en édition s'affiche à 123,25.
- Save (tableau de bord en édition) : 125,2. New : 126,1. SQL query : 127,35. Clic dans l'éditeur : 129,3, et la requête est **collée** à 129,4 (elle apparaît en une seule image). Run : 130,6. Visualization : 132,1. Bar : 133,85. « Done » survolé de 136,6 à 137,2 **sans clic** : le sélecteur reste ouvert jusqu'à 144.
- Coupe à 144,4 (changement d'onglet du navigateur, avec un aperçu des onglets à 144,0) vers la question enregistrée. Barre « June 2024 » (la 3ᵉ), segment Gadget : infobulle à 146,0, clic à 147,1. See these Orders : 148,5 → clic à 149,4. Tableau affiché à 149,75.
- New : 154,1. Question : 155,35. Orders : 156,55. **Coupe à 157,4** : l'éditeur réapparaît avec « Count by Created At: Month ». Visualize : 158,1. Visualization : 158,85. Bar : 159,65. Save : 160,9. Save de la fenêtre : 162,3. Tableau de bord à 2 cartes à 162,75.
- Add questions (« + ») : arrivée à 163,75, clic à 164,45. Average product rating : 165,85. Checkout funnel : 166,4. Customer satisfaction per category : 166,95. **Coupe vers Models entre 167,0 et 167,25.**

## Zoom de la plage
- `[146,5 ; 147,0 ; 151,6 ; 152,0]`, ×1,8 (`zooms_ajoutes_manuellement` du storyboard), centre `"auto"`.
- Cible : le curseur sur le segment Gadget de la 3ᵉ barre (« janvier 2026 », vers (438, 533) en px CSS), puis le menu d'exploration en dessous (« Voir ces enregistrements », vers (275, 594)). Le curseur reste ensuite à cet endroit, au-dessus du tableau des commandes, jusqu'à 153 s.
- Les autres zooms ne sont pas dans config.json (seul `start` a été modifié).

## Écarts de version (original → 0.65.5.1 FR)
1. **Menu Nouveau** : « Exploration IA, Question, Requête SQL, Tableau de bord, Document » au lieu de « Question, SQL query, Dashboard, Collection, Model, Metric ». « Exploration IA » n'est ni survolé ni cliqué.
2. **Données de départ** : l'original ouvre la fenêtre « Pick your starting data » (onglet Tables, ou Recents la 2ᵉ fois). La 0.65 affiche une liste déroulante en ligne, « Choisissez vos données de départ » : Sample Database → Orders. C'est une étape en plus (92,9 / 156,0), et il n'y a pas d'onglet « Récents ».
3. **Enregistrement** : l'emplacement par défaut est « Nos analyses » la 1ʳᵉ fois. On choisit donc explicitement l'emplacement : champ → Collection personnelle de Alex Y. → Superbe tableau de bord → Sélectionner ce tableau de bord → Sauvegarder. Cela fait 4 clics courts en plus. Le Sauvegarder final tombe à 123,3 au lieu de 122,6, et à 162,75 au lieu de 162,3.
4. **Coupe à 157,4** : `page.goto('/question/notebook#…')` avec la requête Count by Created At: Month. L'éditeur n'affiche alors pas le bloc « Filtre » vide que montrait l'original (seulement les boutons d'action).
5. **Barre latérale « Ajouter des questions »** : elle s'ouvre sur la collection du tableau de bord (perso), alors que l'original l'ouvrait sur « Our analytics > Examples ». On ajoute donc deux clics (« Nos analyses » à 164,95, « Exemples » à 165,3). La liste française, triée par ordre alphabétique, est longue (Note moyenne = 22ᵉ, Satisfaction = 34ᵉ, Tunnel = 44ᵉ) : on la fait défiler à la molette par petits pas avant chaque ajout (vers le bas puis vers le haut). Ordre d'ajout conservé : Note moyenne, Tunnel, Satisfaction.
6. Après le 3ᵉ ajout, Metabase fait défiler le tableau de bord jusqu'à la nouvelle carte, ce que l'original ne faisait pas (elle apparaissait en bas, sans défilement).
7. Coupe à 144,4 : l'original change d'onglet du navigateur (aperçu des onglets macOS). Ici, `goto` vers la question enregistrée, sans aperçu.
8. Les dates diffèrent (la base d'exemple est décalée) : juillet–octobre 2026 au lieu de déc. 2024–mars 2025, et nov. 2025–oct. 2026 au lieu d'avril 2024–mars 2025. La barre cliquée est « janvier 2026 » (3ᵉ barre, comme « June 2024 »).
9. L'infobulle « Ajouter un filtre ou un paramètre » à 164,5–165,0 vient, comme dans l'original, du décalage de la barre d'outils quand la barre latérale s'ouvre (le curseur ne bouge pas).

## Libellés FR réellement affichés (éléments cliqués ou survolés)
Nouveau ; Question ; Requête SQL ; Choisissez vos données de départ ; Sample Database ; Orders ; Ajoutez des filtres pour affiner votre réponse ; Created At ; 12 derniers mois (la pastille dit « Created At est dans le/la 12 mois précédents ») ; Choisissez une fonction ou une métrique ; Fonctions de base ; Moyenne de … ; Nombre de lignes (la pastille dit « Nombre ») ; Choisissez une colonne pour regrouper par ; Created At: Mois ; Product → Category ; Colonne personnalisée ; Visualiser ; Visualisation ; Barres ; Options Barres ; Affichage ; Empilement / Empiler ; Terminé ; Sauvegarder ; Enregistrer une nouvelle question ; Où souhaitez-vous enregistrer ceci ? ; Sélectionner une collection ou un tableau de bord ; Collection personnelle de Alex Y. ; Superbe tableau de bord ; Sélectionner ce tableau de bord ; « Vous êtes en train d'éditer ce tableau de bord. » ; Obtenir une réponse (aria du bouton d'exécution, infobulle « Exécuter la requête (Ctrl + entrée) ») ; Voir ces enregistrements (au lieu de « See these Orders »), Voir ce mois par semaine, Ventiler par…, Insights automatiques…, Copier la valeur, Filtrer par cette valeur ; Ajouter des questions ; Ajouter un filtre ou un paramètre ; Nouvelle Question / Nouvelle requête SQL ; NOS ANALYSES ; Exemples ; Note moyenne des produits ; Tunnel de commande ; Satisfaction client par catégorie.
Titres générés par Metabase (à citer tels quels) :
- « métriques 4 par Created At: Mois et Product → Category » (question de départ ; « 4 metrics by… » dans l'original) ;
- « Nombre par Created At: Mois et Product → Category » ;
- « Orders, Nombre, Regroupé par Created At: Mois et Product → Category, Filtré par Created At est dans le/la 12 mois précédents » ;
- « Nombre par Created At: Mois » ;
- « Orders, Nombre, Regroupé par Created At: Mois ».

## Pièges trouvés (à reporter dans PIEGES ou RETEX)
- **Titre de carte de tableau de bord** (lien `href="#"`) : un `locator.click()` immédiat ne déclenche pas la navigation, même plusieurs secondes après le chargement. Il faut un survol, une pause d'environ 300 ms, puis le clic. `clickAt` (mouvement, puis pause de 100 ms) devrait passer, mais c'est à vérifier dans la partie A.
- **Fenêtre « Vous pouvez tester des questions enregistrées » (Commencer à explorer)** : le compte neuf la voit à la 1ʳᵉ ouverture d'une question enregistrée, ici à 144,4. Elle est évitée par `PUT /api/user/:id/modal/qbnewb`, appelé de façon invisible au début de `b_question`. **Besoin générique** : le faire dans `nouvel_utilisateur.py`, à la création du compte neuf.
- Éditeur SQL : `insertText` d'un bloc multiligne laisse une 8ᵉ ligne vide. `Delete` juste après la supprime.
- Après « Sauvegarder » sur un tableau de bord en édition, l'en-tête change : un curseur resté au centre du bouton survole « Discuter avec Metabot » (infobulle IA). On clique donc le bouton à `ox: 0.12` : le curseur se retrouve sur « Nouveau ».
- Segments de barres : ce sont des `main svg path[fill=…]` ECharts, triés par x. Couleurs : question de départ Gadget `#A989C5`, Gizmo `#C7EAEA` ; question enregistrée Gadget `#F9D45C`.
- `perso_dash` change à chaque `preparer_instance.sh` : il est lu dans `ids.json` (`__dirname`) au moment de l'exécution. L'id de la question enregistrée est lu sur `/api/dashboard/<perso_dash>`.

## Points incertains
- Le curseur de l'original est invisible de 68,5 à 84 s (incrustation). L'emplacement de garage (1500, 775) est une supposition.
- 3ᵉ ajout (« Satisfaction client par catégorie ») : on le voit à peine dans l'original avant la coupe (166,95 → 167,1). Il est conservé.
- Le défilement de la barre latérale (environ 950 px entre Note et Tunnel en 0,3 s) est rapide. À vérifier sur `raw.mkv`.
