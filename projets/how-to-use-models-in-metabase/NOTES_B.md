# Partie B (101,5 → 230,0 s) — notes du sous-agent « Scénario par scène »

Scénario : `part_b/scenes.js` (scènes `b_modele`, `b_editeur`, `b_question1`, `b_question2`), Metabase 0.65.6.2 FR, port 3002.
Essai : `part_b/essai.sh dbg_NN` (= `preparer_donnees.py --reset` + compte neuf + `moteur.js --debug --explore`) ;
contrôle des ancres : `python3 part_b/verifier_ancres.py part_b/anchors.debug.json`.

## État du contrôle de fin
- Avec le `preparer_donnees.py` du projet modifié par l'orchestrateur (seuil 1000, remappage Account ID retiré) :
  `dbg_07` et `dbg_08` **TERMINÉ deux fois de suite** (chacun après `--reset` + compte neuf), 222 ancres 101,471 → 229,5,
  temps visés et réels monotones. Images vérifiées : `> 1000` dans l'expression, Account ID en nombres (11, 14…),
  tableau croisé 52 / 492 / 10 / 88. Rien ne dépend du texte « 2000 » ni des e-mails (motif vérifié : `noms.json > forte`).
- Versions précédentes : dbg_03, dbg_04, dbg_05, dbg_06 TERMINÉ de suite, ancres monotones.
- Durée d'un essai `--debug` ≈ 100 s.

## Ce que fait chaque scène (instants = original, relevés à 4 i/s ; les écarts au storyboard sont signalés)
| t | action | remarque |
|---|---|---|
| 101,5 | **coupe** vers `/browse/models` (page « Modèles », barre latérale ouverte), curseur en haut à droite | l'original coupe vers l'accueil puis New → Model : en 0.65 pas d'entrée « Modèle » dans « Nouveau » |
| 103,15 | arrivée sur le « + » de la page (infobulle « Créer un nouveau modèle ») | l'original arrive sur « New » (103,0-103,65) |
| 104,75 | clic « + » → page `/model/new` (104,9) | = instant du clic « Model » de l'original : l'écran suivant tombe au même instant |
| 106,4 / 106,9 | survols « Utiliser une requête native » puis « Utiliser l'éditeur de notebook » | |
| 108,25 | clic « Utiliser l'éditeur de notebook » → éditeur + sélecteur (108,4) | storyboard 107,3 faux : la page change à 108,4 |
| 108,9 / 109,9 | sélecteur 0.65 : « Sample Database » puis « Invoices » | une étape de plus que l'original (fenêtre « Pick your starting data ») ; Invoices au même instant |
| 110,85 | curseur posé dans la zone d'aperçu | sinon la page suivante s'ouvre « survolée » (croix d'étape) |
| 111,05 | **coupe** (saut de l'original, mesuré entre 111,0 et 111,07) : `/model/query#…` = NOUVEAU modèle rempli (ids.json > requete_modele), non exécuté, bouton ▶ « Ctrl + enter » | voir « Mise en place de la coupe 111,05 » |
| 115,4 / 115,9 / 116,65 | survols Invoices, « Moyenne de Payment », Feedback | infobulle 0.65 « Ctrl+clic pour ouvrir dans un nouvel onglet » masquée |
| 117,0-117,4 | défilement du carnet (« Résumer » en haut) | |
| 117,95 / 118,9 / 119,4-121,9 | Accounts (2e jointure), retour Feedback, « Moyenne de Payment » | |
| 122,35 | survol du bouton de type de jointure (infobulle « Changer le type de jointure », comme l'original) | |
| 122,4-122,65 | défilement jusqu'à « Colonne personnalisée » (butée du défilement) | |
| 123,8 / 126,3 / 128,3 / 130,25 | clic sur chaque pastille → éditeur d'expression (Compte à forte valeur, Mentionne la couleur, Mentionne l'odeur, Jours depuis la création du compte) ; Échap ~0,2 s avant chaque clic suivant (l'original referme la fenêtre avant de cliquer) | storyboard 123,5 / 126,9 : relevé 123,8 / 126,3 |
| 131,95 | Échap, curseur à droite des colonnes personnalisées (immobile comme l'original jusqu'à 149,4) | |
| 136,4-137,4 | retour en haut du carnet | |
| 150,3 | ▶ « Obtenir une réponse » → aperçu (ancre 151,2) | |
| 152,4 / 153,4 / 154,4 | survols des cellules Mentionne la couleur, Mentionne l'odeur, Jours… | |
| 156,0-159,5 | défilement horizontal doux de l'aperçu jusqu'à « Accounts → Last Name » au bord gauche (Plan, Source, Seats, Created At…) | l'original défile 156-159,5 puis reste immobile jusqu'à 168,4 |
| 169,25 | « Sauvegarder » → « Enregistrer le modèle » (nom proposé « Feedback + Accounts », comme l'original) | |
| 170,0 / 170,15 / 170,35 | clic dans « Nom », Ctrl+A, nom collé d'un coup (noms.json > modele) | |
| 171,8 | « Sauvegarder » de la fenêtre (emplacement vérifié : « Nos analyses », sinon échec franc) → page du modèle (172,65, « Affichage de 642 lignes ») | |
| 172,95 / 174,0 | arrivée puis clic « Nouveau » | storyboard 173,5 faux (menu ouvert à 174,1) |
| 174,95 | « Question » → « Choisissez vos données de départ » (175,2) | |
| 176,1 / 177,45 | « Nos analyses » puis « Résultats de l'enquête » (le NOUVEAU modèle : celui de la collection personnelle n'est pas dans Nos analyses) | une étape de plus que l'original (fenêtre des récents) |
| 178,55 / 179,8 / 181,0 | « Choisissez une fonction ou une métrique » → « Moyenne de … » → « Feedback - Account → Rating » | |
| 182,55 / 183,3 / 185,0 | « Choisissez une colonne pour regrouper par », frappe « pl », « Accounts → Plan » | |
| 193,0 | « Visualiser » → 3 barres violettes Basic / Business / Premium (193,65) | |
| 195,05 / 195,55 / 195,95 / 196,3 | Nouveau → Question → Nos analyses → le modèle | « Nos analyses » ajouté en 0,35 s |
| 197,6 / 198,55 | métrique → « Nombre de lignes » (pastille « Nombre ») | |
| 199,55 / 201,0 | regroupement → « Compte à forte valeur » (survol de « Mentionne la couleur » à 200,45) | |
| 201,8 | « + » du regroupement | |
| 202,4 → 203,05 | « Mentionne l'odeur » : sur la base SQLite, colonne entière → Metabase propose un regroupement en classes ; « Stratégie de regroupement en classes » (202,75) puis « Ne pas regrouper en classes » (203,05) | étape en plus, faite seulement si le bouton existe (une colonne booléenne PostgreSQL va directement au clic de 203,05) |
| 211,8 | « Visualiser » → tableau croisé « Nombre par Compte à forte valeur et Mentionne l'odeur » (212,9) : lignes 0 / 1, colonnes Forte valeur / Standard, « Affichage de 4 lignes » | même forme 2×2 que l'original, sans réglage à faire |
| 213,3-229,5 | curseur posé à gauche, puis glissement lent ; dernière ancre 229,5 (la partie C coupe à 230) | question NON enregistrée (la partie C la retrouve à 250,25) |

## Mise en place de la coupe 111,05 (point le plus fragile)
0.65 exécute la requête d'un modèle ouvert par URL ; l'original montre l'éditeur non exécuté avec le bouton ▶. Pendant la
coupe (entre les deux ancres de `grille()`) : `page.route('**/api/dataset')` retient la 1re requête, le magasin Redux de la
page (trouvé par la fibre React de `#root`) reçoit `cancelQueryController.abort()` puis `{type:'metabase/qb/CANCEL_QUERY'}`,
la route est retirée, puis on attend « Obtenir une réponse » + « Ctrl + enter ». L'état obtenu est l'état réel de l'éditeur
d'un modèle dont la requête n'a pas encore été lancée (identique à celui qu'on voit à 110,3 après le choix d'Invoices). Le
clic sur ▶ à 150,3 lance alors la vraie requête. Les clics sur le bouton d'annulation (`run-button` « Annuler », même forcés)
et `route.abort()` ne marchent pas (« Nous rencontrons des problèmes de serveur »). Si une version future renomme l'action,
la scène échoue franchement (attente de « Obtenir une réponse »).

## Adaptations 0.65 et écarts (pour videos_fr/README.md)
- « New → Model » absent : page « Modèles » + bouton « + » (Créer un nouveau modèle).
- Sélecteur de données 0.65 (Sample Database / Nos analyses / Parcourir tout) au lieu de « Pick your starting data » (onglet récents) : un clic de plus à 108,9, 176,1 et 195,95.
- Les jointures 0.65 affichent « Invoices » comme table de gauche (original : « Previous results »).
- Éditeur d'expression 0.65 : grand éditeur multi-ligne (`case(` sur 5 lignes), champ du nom en bas, « Mettre à jour » / « Annuler ».
- Partage carnet / aperçu : 548 px CSS en 0.65 (original ≈ 443) → l'aperçu montre 5 lignes au lieu de 10. Glisser la poignée pendant la coupe a été essayé : la 0.65 centre ensuite les lignes des jointures (mise en page faussée) → abandonné.
- Infobulle 0.65 « Ctrl+clic pour ouvrir dans un nouvel onglet » sur les pastilles de table : masquée (`sansInfobulleOnglet()`, à mettre dans `commun.js > nettoyer()` si les autres parties la rencontrent).
- Menus des fonctions et des colonnes ouverts au-dessus du champ (original : en dessous).
- Base d'exemple SQLite (0.65.6.2) : booléens affichés **1 / 0** (aperçu, page du modèle, tableau croisé ; original true / false), `contains` **insensible à la casse** (voir chiffres), et regroupement en classes proposé sur « Mentionne l'odeur » (étape « Ne pas regrouper en classes » en plus).
- Chiffres (seuil 1000 du nouveau preparer) : tableau croisé 0 : Forte valeur 52 / Standard 492 ; 1 : 10 / 88 (original false 54 / 503, true 8 / 77) ; 69 réponses mentionnent la couleur (original 64), 98 l'odeur (original 85) : écart dû à la casse (calcul à la main : avec un `contains` sensible à la casse on retombe exactement sur 54/503/8/77 et 64/85). 642 lignes comme l'original ; barres Basic/Business/Premium ≈ 3,36-3,44.
- L'expression à l'écran affiche `> 1000` (l'original montre 2000) : la voix doit suivre l'écran.

## Libellés FR réellement affichés (captures `--explore`, la voix peut les citer)
Page « Modèles » ; bouton « + » (infobulle « Créer un nouveau modèle ») ; « Utiliser l'éditeur de notebook », « Utiliser une
requête native », « Qu'est-ce qu'un modèle ? » ; en-tête bleu « Requête » / « Colonnes » / « Paramètres », « Annuler »,
« Sauvegarder » ; « Rechercher des tables et plus... », « Sample Database », « Nos analyses », « Parcourir tout » ; étapes
« Données », « Filtre », « Résumer » … « par », « Joindre des données » … « sur », « Colonne personnalisée », « Trier »,
« Limite de lignes » ; « Moyenne de Payment », « Account ID » ; pastilles « Compte à forte valeur », « Mentionne la couleur »,
« Mentionne l'odeur », « Jours depuis la création du compte » ; valeurs « Forte valeur » / « Standard » ; expressions
`case([Moyenne de Payment] > 1000, "Forte valeur", "Standard")`, `case(contains([Feedback - Account → Body], "color"), True, False)`,
`datetimeDiff([Accounts → Created At], [Feedback - Account → Date Received], "day")` ; « Mettre à jour » ; infobulle
« Changer le type de jointure » ; « Obtenir une réponse » (▶), « Ctrl + enter » ; fenêtre « Enregistrer le modèle » : « Nom »,
« Description » (« C'est optionnel mais tellement utile »), « Où souhaitez-vous enregistrer ceci ? » Nos analyses ;
page du modèle « Nos analyses / Résultats de l'enquête », « Modifié il y a quelques secondes par vous », « Filtre »,
« Résumer », « Éditeur », « Affichage de 642 lignes » ; menu « Nouveau » : « Question », « Requête SQL », « Tableau de bord » ;
« Choisissez vos données de départ » ; « Choisissez une fonction ou une métrique », « Fonctions de base », « Nombre de lignes »,
« Somme de ... », « Moyenne de ... », « Expression personnalisée » ; « Choisissez une colonne pour regrouper par », sections
« RÉSULTATS DE L'ENQUÊTE », « ACCOUNT », « FEEDBACK - ACCOUNT → ACCOUNT » ; « Accounts → Plan » ; titres
« Moyenne de Feedback - Account → Rating par Accounts → Plan », « Nombre par Compte à forte valeur et Mentionne l'odeur » ;
« Visualiser » ; « Affichage de 3 lignes » / « Affichage de 4 lignes » ; « Stratégie de regroupement en classes »,
« Regroupement en classes automatique », « Ne pas regrouper en classes ».

## Points fragiles pour la prise réelle (headed, port 3000)
- Coupe 111,05 : voir plus haut. Le `page.route` n'est posé que pendant la coupe et retiré aussitôt.
- Expressions : chaque clic de pastille vérifie le texte attendu dans `.cm-content` (2,5 s), sinon second clic natif (journal « éditeur non ouvert »).
- Échap ferme la fenêtre d'expression (125,85 / 128,1 / 130,05 / 131,95) : si un jour Échap ne la ferme plus, le clic suivant ne fait que la refermer → le second clic de secours l'ouvre (0,5-1 s de retard).
- Défilement horizontal 156-159,5 : ressort amorti dans la page, cible corrigée quand l'en-tête « Accounts → Last Name » est rendu (grille virtualisée) ; journal `aperçu défilé {"T":…,"trouve":true}`.
- Nom du modèle collé par `insertText` après Ctrl+A ; l'emplacement doit être « Nos analyses » (échec franc sinon : en prise, un compte neuf le propose par défaut).
- `essai.sh` / prise : compte neuf obligatoire (fenêtre « datasetnewb » marquée vue par la scène, récents vides).

## Demandes à l'orchestrateur
1. **Fenêtre « Vous pouvez filtrer et résumer n'importe quel modèle… »** (compte neuf, page du modèle à 172,65) : la scène
   `b_modele` la marque vue par l'API avec la session du navigateur (`PUT /api/user/:id/modal/datasetnewb`). À intégrer de
   façon générique dans `outils/metabase/nouvel_utilisateur.py`, à côté de `qbnewb` :
   ```python
   try: req('PUT', f"/user/{u['id']}/modal/datasetnewb")
   except Exception as e: print('modal datasetnewb :', e)
   ```
   (on peut alors retirer les 2 lignes `api('GET', '/user/current')` / `api('PUT', …datasetnewb)` de `b_modele`).
2. **Base SQLite** (booléens 1/0, `contains` insensible à la casse, regroupement en classes) : pour retrouver true/false et les
   chiffres exacts de l'original (54/503/8/77, 64 couleur, 85 odeur), seule une copie PostgreSQL de la base d'exemple le
   permet (code générique : `projets/field-filters-smart-filters-for-sql-questions/preparer_donnees.py`, PIÈGES v35/v41).
   Ma scène marche dans les deux cas (l'étape « Ne pas regrouper en classes » n'est faite que si elle est proposée). Sinon :
   écart à noter, et la voix ne cite pas « vrai / faux » ni les chiffres de l'original.
3. **Continuité avec la partie C** : le modèle créé ici s'appelle `noms.json > modele`, dans « Nos analyses »
   (`collection_id` null ; id variable : le chercher par nom + collection, pas l'ancien de la collection personnelle).
   La 2e question reste NON enregistrée à 229,5 : requête `{source-table: card__<id>, aggregation: [["count"]],
   breakout: [[field "Compte à forte valeur"], [field "Mentionne l'odeur" (sans binning)]]}`, affichage tableau croisé
   automatique. Le menu « Nouveau » et les sélecteurs ne laissent aucune fenêtre ouverte à 230.
4. `corrigerTraduction()` : `b_modele` ne l'installe que si `M.__traductionCorrigee` est faux ; à la fusion, la partie A
   peut poser le même drapeau (sinon deux routes identiques, sans effet visible).
5. Infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » : à ajouter à `commun.js > nettoyer()` si d'autres parties
   survolent des pastilles de table (ici `sansInfobulleOnglet()` local, réinstallé après le `goto` de la coupe 111,05).

## Fichiers
- `scenes.js` (livrable), `NOTES.md` (ce fichier), `essai.sh`, `verifier_ancres.py`, `noms.json` (copie à jour du projet).
- `orig/` : images et planches 4 i/s de l'original utilisées pour les relevés (`orig/f4/p*.png`).
- `dbg_*` : captures des essais (ne pas committer).
