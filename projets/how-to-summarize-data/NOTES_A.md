# Partie A — 0 → 98 s (« How to summarize data », Metabase 0.65.6 FR, instance :3001)

Scénario : `scenes_a.js` (chargé par `scenes.js`). Départ : config.json `start` = question ad hoc sur Orders, table brute.
Contrôle : `--reset` + compte neuf + `--debug --explore` → TERMINÉ deux fois de suite (d2, d3 ; planche `d3/planche_controle.png`).
Essai chronométré réel (Xvfb privé :91, pas :99) : `essai.mkv`, TERMINÉ, aucun RETARD ; images dans `r1/planche1.png`, `r1/planche2.png`.

## Scènes et instants (t = vidéo d'origine)
| scène | t | geste |
|---|---|---|
| a_table | 0 | `anchor(0)` : table Orders brute chargée, curseur garé dans la zone vide à droite du tableau (1290, 430) |
| | 38,4 → 41,0 | léger déplacement lent (zone vide, 1170, 330) — « Here we have the orders table » |
| | 42,2 → 43,5 | survol de l'en-tête **Total** (flèche de l'original 43,5 → 45,6) : fiche du champ |
| | 45,6 → 46,2 | quitte l'en-tête vers le haut (690, 58), repos |
| | 51,5 → 52,5 | arrive par le haut (1050, 46) ; 52,75 survol « Filtre » ; 53,0 survol « Résumer » |
| | 53,25 | clic **Résumer** ; `anchor(53.5)` panneau ouvert |
| a_nombre | 58,7 → 59,5 | rejoint la pastille **Nombre** ; clic 60,3 → liste « Fonctions de base » |
| | 63,0 / 63,8 | survol puis clic **Nombre de lignes** ; Échap (voir écarts) ; `anchor(64.0)` résultat **18,760** |
| a_somme | 79,25 / 80,1 | survol puis clic pastille **Nombre** → liste |
| | 81,5 / 81,75 / 82,0 | survol « Fonctions de base », « Nombre de lignes », « Somme de ... » ; clic 82,85 → sélecteur de colonne |
| | 83,4 | curseur posé sur l'en-tête du groupe « Orders » (original : « Order », 83 → 88) |
| | 88,05 / 88,25 / 88,5 | descend : Subtotal, Tax, Total ; clic **Total** 89,1 ; Échap ; `anchor(89.5)` résultat **1,510,621.68** |
| | 89,5 → 98 | repos ; `anchor(98.0)` |

## État exact de fin (98 s)
- Question non enregistrée sur Orders, titre **« Somme de Total »**, sous-titre « Sample Database / Orders », grand nombre **1,510,621.68**
  (identique à l'original), pied « Affichage de 1 ligne ».
- Panneau **« Résumer » OUVERT** à droite : « Résumer par » = pastille **« Somme de Total »** (+ « + »), « Regrouper par » avec champ
  « Rechercher... », groupe ORDERS (ID, User ID, Product ID, Subtotal, Tax, Total, Discount, **Created At** (≈ 1338, 672 CSS), Quantity),
  puis PRODUCT…, bouton « Terminé » en bas. Aucune liste/fenêtre ouverte.
- Curseur (main) à **(1225, 475) px CSS**, juste à gauche du panneau, à hauteur de « Product ID » (comme l'original à 90,5 s).

## Libellés FR exacts (pour le traducteur)
- Bouton barre d'outils : « Résumer » (aussi « Filtre », « Éditeur », « Sauvegarder »). Panneau : « Résumer par », « Regrouper par », « Terminé ».
- Pastille par défaut : « Nombre » ; titre après le 1er résultat : « Nombre ».
- Liste ouverte par la pastille : champ « Rechercher... », section **« Fonctions de base »** (≠ « Métriques de base »), dans l'ordre :
  1. Nombre de lignes 2. Somme de ... 3. Moyenne de ... 4. Nombre de valeurs distinctes de ... 5. Somme cumulée de ...
  6. Décompte cumulatif des lignes 7. Minimum de ... 8. Maximum de ...
  puis une section repliée **« Métriques »**. (8 entrées : pas d'« écart type » contrairement à l'original, qui en avait 9.)
- Sélecteur de colonne après « Somme de ... » : en-tête « ‹ Somme de ... » (bouton « Retour »), champ « Rechercher... », groupe **« Orders »**
  déplié (Subtotal, Tax, Total, Discount, Quantity), groupes **« User »** et **« Product »** repliés. Noms de tables/colonnes en anglais.
- Pastille et titre après le choix : **« Somme de Total »**.
- Fiche de l'en-tête Total (survol 43,5 → 45,6) : « The total billed amount. » (description de la base d'exemple, en anglais),
  « Aucun type spécial », « Moyenne Min Max / 80.36 8.94 159.35 ».
- Nombres au format anglais : 18,760 et 1,510,621.68 (mêmes valeurs que l'original).

## Écarts de version (0.65.6 vs original)
1. **La liste reste ouverte après une sélection** (« Nombre de lignes », puis « Total ») alors que l'original la referme : vérifié avec un
   clic souris brut, ce n'est pas un artefact Playwright. Le scénario appuie sur **Échap** juste après le clic (invisible) : la liste se ferme,
   le panneau reste ouvert, le résultat s'affiche comme dans l'original.
2. Liste intitulée « Fonctions de base » + section « Métriques » ; 8 fonctions (pas d'écart type).
3. Sélectionner « Nombre de lignes » alors que « Nombre » est déjà choisi lance bien la requête (18,760), comme l'original ; ouvrir
   « Résumer » seul ne la lance pas (la table brute reste affichée jusqu'à 63,8, comme l'original).
4. Avant 52,4 s l'original n'a pas de curseur (carte titre, face cam, puis table sans curseur) : ici curseur garé, immobile hors du tableau.
5. Survol de l'en-tête Total : la 0.65 affiche une fiche du champ (l'original avait une flèche de post-production).

## Points fragiles
- En prise réelle, le résultat arrive 0,4-0,7 s après le clic (anchors 64.0 et 89.5 rattrapés au montage) ; la liste reste visible ~0,5 s
  avec l'élément surligné avant de se fermer.
- `fermerListe()` n'appuie sur Échap que si une `role=dialog` est visible (sinon Échap pourrait fermer autre chose).
- Sélecteurs : pastille = texte dans `button` du panneau `complementary` « Résumer par » (pas la croix) ; éléments de liste limités au
  dernier `dialog` ; colonnes limitées à `data-testid=aggregation-column-picker` ; « Somme de » en regex (`...` ou `…`).
