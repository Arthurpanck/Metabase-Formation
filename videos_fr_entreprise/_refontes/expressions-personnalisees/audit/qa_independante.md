# QA : « Les expressions personnalisées » (refonte 02 + 03)

Vidéo : `videos_fr_entreprise/_refontes/expressions-personnalisees/video.mp4`, 391,17 s, 1920×1080, 30 i/s.
Méthode : les 40 planches vues une par une, une vingtaine d'images extraites en pleine résolution (0, 8, 30, 59, 68, 80, 97, 119,5, 125,5, 149,5, 158, 175, 217, 229, 246, 249,5 à 255,5, 264, 299, 305, 308,7, 310,2, 332,5, 365, 368,9, 390 s), Whisper horodaté comparé à l'image, `silencedetect` (−40 dB) sur toute la piste.

Mesures globales :
- **Début** : la diapositive utile est là dès l'image 0. La voix part à 0,32 s. Conforme.
- **Fin** : la dernière parole se termine à 390,62 s et la vidéo à 391,17 s, soit 0,55 s de marge. Aucun « Merci d'avoir regardé ». Conforme.
- **Blancs** : aucun silence de plus de 3 s. Les plus longs : 319,3 → 322,3 s (3,0 s, pendant qu'on tape le nom de la colonne), 218,0 → 220,2 s et 222,5 → 224,6 s (2,2 s et 2,1 s, pendant l'ajout des filtres). Rien au-delà de 5 s.
- **Logo** : la grille de points est conforme sur toutes les diapositives vérifiées : `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`.
- **Valeurs vérifiées** :
  - diapositive 1 : 6,42 / 52,72 = 12,2 % et 3,59 / 77,40 = 4,6 % ;
  - remise par commande : 0,12, puis 12,68 % une fois le style « Pourcentage » appliqué ;
  - taux global : Grande 0,44 %, Moyenne 0,72 %, Petite 1,46 %, donc « les petites ont le taux le plus élevé » est juste ;
  - 38 % de produits bien notés ;
  - Gizmo 45,1 % dans l'infobulle, et c'est bien la barre la plus haute.
- **Calage voix / gestes** : il est bon presque partout. Exemples : « Tab pour valider » (80,0 s) et validation à 81,5 s ; « Subtotal » à 85 s ; `case(` à 153–154,5 s ; erreur « Colonne inconnue : Moyenne » à l'écran à 169,5 s pour une voix à 169,4 s ; guillemets tapés à 177,5–179 s ; Auto-format cliqué à 191 s ; Share, 38 % et Gizmo au bon moment.

## Constats

| Instant | Constat | Gravité | Proposition |
|---|---|---|---|
| 249,5 – 253,5 | **Le curseur montre la mauvaise ligne.** La voix dit « Voici des commandes de moins de 100, gardées grâce à leur quantité ». De 249,5 à 250,5 s, le pointeur est sur le nom « Arnold Adams » (ligne 23). De 251,5 à 252,5 s, il est sur la ligne 10 (Total **102,8**, Quantity **2**), qui contredit exactement la phrase. Il n'arrive sur une bonne ligne (ligne 8 : Total 63,32, Quantity 7) qu'à 253,5 s, une fois la phrase finie. Le tableau n'est pas zoomé. | important | Zoomer sur les colonnes Total et Quantity. Survoler 63,32 (ligne 8) dès 250 s, puis Quantity 7 vers 252 s. Option : montrer aussi une ligne « Total > 100, Quantity ≤ 4 » sur « c'est bien un OU ». |
| 224,6 – 231,7 | **Le « ET » est dit mais pas montré.** Deux pastilles de filtre sont visibles, mais on ne clique jamais « Visualiser ». Le spectateur ne voit pas que des commandes manquent. L'utilisateur demandait « après avoir montré que deux filtres font un ET », et l'ancienne 02 montrait le tableau filtré (« pas celui qu'on voulait… chaque ligne a un total > 100 **et** une quantité > 4 »). | important | Ajouter « Visualiser » après f3, puis un plan zoomé sur Total et Quantity (toutes les lignes > 100 et > 4). Ensuite « Éditeur » et suppression des filtres. Texte possible : « On visualise : chaque ligne a un total de plus de 100 **et** plus de 4 articles. Deux filtres, c'est un ET. » |
| 34 – 62 puis 130,5, 205, 259,5 et 368,5 | **La numérotation du plan ne colle pas aux parties.** La diapositive « Trois endroits » numérote 1 Colonne, 2 Filtre, 3 Agrégation, et « bien écrire » est relégué à une ligne grise « Et aussi ». Les intertitres disent ensuite « 2 Bien écrire », « 3 Le filtre », « 4 L'agrégation », et « À retenir » revient à 1/2/3. Un débutant ne retrouve pas le plan annoncé. | important | Annoncer explicitement les 4 parties dans l'ordre réel (1 Colonne, 2 Bien écrire, 3 Filtre, 4 Agrégation, puis bonnes pratiques et récapitulatif). Ou retirer les numéros des trois cartes et les remplacer par des icônes. Voix possible pour i11 : « Au programme : la colonne personnalisée, comment bien écrire une expression, le filtre, l'agrégation, puis les erreurs fréquentes et un récapitulatif. » |
| 37,3 – 42,4 (introduction) | **Un élément demandé manque : « utilisables dans graphiques, filtres, résumés ».** L'introduction de l'ancienne 03 le disait. Ici, il n'apparaît que plus tard et en partie : « comme une colonne ordinaire » (255,3 s), regroupement par Taille de commande (293 s). Le mot « graphique » n'est jamais dit. | important | Compléter i8 : « Une colonne personnalisée calcule une valeur pour chaque ligne : ce n'est pas une agrégation. Ensuite, elle s'utilise comme les autres, dans un graphique, un filtre ou un résumé. » Ajouter « réutilisable : graphique, filtre, résumé » sur la carte 1. |
| 276,1 – 278,4 | **L'image ne montre pas ce qui est dit.** La voix dit « SumIf fait de même pour une somme », mais SumIf n'est ni tapé ni affiché. L'écran montre l'éditeur, puis le menu « Expression personnalisée » qui s'ouvre pour Distinct. | mineur | Supprimer la phrase (SumIf n'apparaît plus ensuite, ni dans le récapitulatif). Sinon, l'écrire en surimpression : `SumIf([Total], [Discount] > 0)`. |
| 259,7 → 263 | **Le filtre OU disparaît sans explication.** À 259 s, le résultat porte le filtre « Total > 100 ou Quantity > 4 ». À 263 s, le notebook n'a plus de filtre. Le spectateur peut croire que le résumé porte sur les commandes filtrées. | mineur | Montrer la croix sur le filtre, ou le dire : « Retirons le filtre, puis résumons par taille. » |
| 361,1 – 367,7 et diapositive | **La ligne « Et les dates ? Pas de formule : regroupez par mois… » est hors sujet.** Elle ne dit pas que les expressions servent aux dates, donc la consigne est respectée à la lettre. Mais elle introduit un sujet que l'utilisateur voulait absent. Rien ne l'illustre et elle ne fait pas partie des expressions (contraire à « rien d'inutile »). Ajoutée juste avant le récapitulatif, elle brouille la fin. | mineur | Supprimer b7 et la 6e puce de la diapositive « Bonnes pratiques ». |
| 341,4 – 345,2 (diapositive) | **La puce « Des parenthèses dès que ET et OU se mélangent » a un exemple qui ne mélange rien** : `([Total] > 100) OR ([Quantity] > 4)` ne contient qu'un OR. | mineur | Soit un exemple qui mélange vraiment : `([Total] > 100 AND [Discount] > 0) OR [Quantity] > 4`. Soit reformuler : « Des parenthèses autour de chaque condition ». |
| 94 – 105, 116 – 130, 213 – 224, 247 – 259, 297 – 307 | **Plans pleine fenêtre sans zoom** (tableaux, réglages de colonne, fenêtres de filtre). Le texte de l'interface fait environ 13–15 px en 1080p : lisible sur ordinateur, difficile sur portable. Le tableau de résumé (298–307 s) n'occupe qu'un coin d'une grande fenêtre vide. | mineur | Zoom automatique sur la zone utile : colonne « Taux de remise » vers 95–100 s, fenêtre des réglages vers 123–126 s, fenêtres de filtre vers 214–223 s, les 3 lignes du résumé vers 299–307 s. |
| 215,5 – 217,5 ; 221,5 – 222 ; 308,5 – 309,5 ; 310 – 311,7 ; 314 – 315,2 | **Menus ouverts moins d'une seconde** : liste des colonnes du filtre, choix de l'opérateur (« Entre » passe à « Supérieur à »), menu « + Nouveau », sélecteur de données, liste « Résumer ». On n'a pas le temps de lire où l'on clique. | mineur | Laisser chaque menu ouvert environ 1,5 s avant le clic, surtout l'opérateur « Supérieur à », qui est le geste décrit. |
| 197 – 200,7 | **La fonctionnalité n'est pas montrée.** La voix dit « c'est le navigateur de fonctions, qui les décrit toutes », mais on ne voit que l'infobulle au survol de f. Le navigateur n'est pas ouvert. | mineur | Cliquer sur f pour ouvrir la liste 1 à 2 s, ou dire seulement « l'icône f ouvre le navigateur de fonctions ». |
| 173,9 – 176,5 | **Geste non commenté** : le curseur va sur « Terminé » (grisé), puis survole « Annuler », pendant « Sans guillemets, Metabase cherche une colonne de ce nom ». | détail | Ajouter « … et Terminé reste grisé tant qu'il y a une erreur », ou laisser le curseur près de l'expression. |
| 148 – 152 | **Survol qui attire l'œil sur une date** : en tapant « ca », le pointeur posé sur la liste surligne **User → Created At**. Ce n'est pas un calcul de date, mais vu la consigne « aucune date », mieux vaut l'éviter. | détail | Écarter le curseur de la liste avant de taper. |
| 78,5 – 81 et 85 – 86 | **Erreurs rouges transitoires pendant la frappe** (« Colonne inconnue : Dis », « … : Sub »). C'est le comportement normal de Metabase, mais il n'est pas commenté avant la partie 2. | détail | Rien d'obligatoire. Option : « le message rouge disparaît dès que la colonne est choisie ». |
| 80 | **Écart avec l'interface** : la voix dit « Tab pour valider », l'aide affiche « ↵ pour sélectionner ». | détail | « Entrée ou Tab pour valider ». |
| 94 – 130 | **Libellé** : la colonne s'appelle « Discount ($) » dans le tableau, mais « Discount » dans l'éditeur et dans la voix. C'est normal dans Metabase. | détail | Aucune action. |
| 297 – 307 | **Titre automatique** « métriques 3 par Taille de commande » (comportement normal de Metabase). Le taux global (0,44–1,46 %) peut surprendre après les 12 % par commande vus plus tôt. | détail | Option : préciser « toutes commandes confondues, avec ou sans remise ». |
| 210,5 | **Formulation un peu lourde** : « plus de 100 de total ». | détail | « un total de plus de 100, ou plus de 4 articles ». |

Points vérifiés et conformes (pas des défauts) :
- Aucune URL dite ou montrée.
- Aucune mention de version, de nouveauté, de YouTube ou d'offre Cloud.
- Aucun écran d'administration.
- Les écrans « On fait de la science… » (93,5 s, 248,5 s) durent 0,5 s : chargement normal de Metabase.
- Les flous de transition de zoom (73,5, 131,5, 200,5, 246,5, 252,5 s pour le résumé, 321 s) durent environ 0,5 s chacun.
- La faute « s''évaluer » dans l'aide de `case` vient de la traduction de Metabase, pas de la vidéo.

## Verdict sur la demande de l'utilisateur

| Demande | Verdict |
|---|---|
| Introduction de l'ancienne 03 : texte, calculs, logique si-alors | **Oui.** 12,5–33,8 s, avec une diapositive à 4 puces. |
| « Pas une agrégation » | **Oui.** 41,0–42,4 s. |
| « Utilisables dans graphiques, filtres, résumés » | **Partiel.** Jamais dit dans l'introduction. Montré plus tard seulement en partie (« comme une colonne ordinaire », regroupement par la colonne). Le mot « graphique » n'est jamais prononcé. Voir la proposition pour i8. |
| Illustration de l'ancienne 02 : taux de remise Discount/Subtotal en pourcentage | **Oui.** 65–130 s, avec en plus le coalesce pour les vides. |
| Filtre OU (Total > 100 OR Quantity > 4) après avoir montré que deux filtres font un ET | **Partiel.** Le ET est expliqué mais pas montré (pas de Visualiser). Le OU est bien construit, mais le curseur pointe d'abord une ligne qui contredit la phrase (102,8 ; Quantity 2). |
| Share sur Products, par Category, en barres | **Oui.** 307–334 s ; 38 % et Gizmo 45 % sont exacts. |
| Zoom sur la bonne façon d'écrire dans l'éditeur | **Oui.** Partie 2 (134–200 s), entièrement zoomée et lisible : saisie semi-automatique, aide de `case`, crochets, erreur sans guillemets, ordre des conditions, Auto-format. C'est le meilleur passage. |
| Aucun calcul de date, ne jamais dire que les expressions construisent des dates | **Respecté.** Mais la remarque b7 sur les dates (361–368 s) est hors sujet et à retirer, de même que le survol de « User → Created At » (148–152 s). |
| Aucune URL, version, « nouveauté », YouTube, offre Cloud, administration | **Respecté.** |
| Rien d'inutile | **Presque.** À retirer ou corriger : b7 (dates), SumIf dit sans être montré, survol du « navigateur de fonctions » sans l'ouvrir. |
| Plan annoncé | **Oui, mais incohérent.** Les numéros des cartes (1 Colonne, 2 Filtre, 3 Agrégation) ne correspondent pas aux parties 1 à 4 réellement suivies. |
| Parties nettes | **Oui.** Intertitres numérotés 1 à 4, puis « Bonnes pratiques » et « À retenir ». |
| Récapitulatif | **Oui.** « À retenir » (368,5–391 s), cohérent avec la voix. |
| Début et fin | **Conformes.** Première image utile à 0 s ; fin 0,55 s après la dernière parole ; pas de « Merci d'avoir regardé ». |

**Conclusion** : la vidéo est solide et exacte sur le fond (valeurs, libellés, calage général). Pour qu'elle soit « limpide » pour un débutant, il reste quatre corrections prioritaires :
1. Montrer le résultat du ET.
2. Pointer la bonne ligne (63,32 ; Quantity 7) pendant « commandes de moins de 100 ».
3. Aligner le plan annoncé sur les 4 parties.
4. Dire dans l'introduction que la colonne personnalisée se réutilise dans un graphique, un filtre ou un résumé.

Ensuite, retirer la remarque sur les dates et la phrase SumIf, et zoomer sur les tableaux de résultat.
