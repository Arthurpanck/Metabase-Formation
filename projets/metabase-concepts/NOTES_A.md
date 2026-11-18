# Scénario A : 0 → 67,5 s (phrases 0 à 7)

Instance : http://localhost:3001 (Metabase 0.65.5.1, FR). `config.json` : seul `start` a changé (`/dashboard/4`).
Mesures à 4 i/s (planches dans `mesures/`) ; coupes mesurées à 30 i/s par différence d'images.

## Scènes et instants (t = original)
| Scène | Plage | Actions (t) |
|---|---|---|
| `a_construction` | 0 → 13,57 | mise en place sans tempo puis `anchor(0.06)` : « Statistiques clients » en édition, barre « Ajouter des questions » ouverte, liste déjà défilée. Survol 2,25 / clic 3,35 « Commandes par source et par trimestre » ; survol 4,75 / clic 5,35 « Nombre de commandes » ; molette ↑ 5,6 ; survol 6,5 / clic 7,1 « Abonnement le plus récent » ; molette ↓ 7,4 ; survol 8,5 / clic 9,1 « Nombre d'abonnements » ; le curseur sort par le bas (12,5 → 13,1) |
| `a_tableaux_de_bord` | 13,57 → 33,40 | coupe 13,57 → « Indicateurs de l'entreprise » (onglet « Vue d'ensemble ») ; petit coup de molette 18,7 ; descente jusqu'en bas de l'onglet 19,75 → 21,5 ; remontée 22,25 → 22,5 ; coupe 28,30 → « Tableau de bord des ventes » ; coupe 30,17 → « Performance des campagnes » ; coupe 33,40 → retour « Indicateurs de l'entreprise » |
| `a_filtres` | 39,4 → 56,4 | curseur apparaît 39,4 ; survol « Période » 41,25 ; clic 47,6 ; survol 49,25 / clic 49,6 « 12 derniers mois » ; clic 51,1 « Catégorie de produit: 4 sélections » ; survol 52,0 / clic 52,6 « Tout sélectionner » (décoche tout) ; clic 53,6 « Gadget » ; survol 54,05 / clic 54,85 « Gizmo » ; clic 55,9 « Mettre à jour le filtre » ; `anchor(56.4)` une fois les cartes rechargées |
| `a_vers_question` | 56,4 → 67,5 | survol d'une barre (info-bulle) 60,25 ; curseur au bord bas 61,0 ; 65,0 → 65,3 retour au centre ; molette 65,6 → 66,2 jusqu'à « Analyse approfondie » ; survol 66,5 / clic 66,85 sur le TITRE « Chiffre d'affaires par catégorie de produit » ; `anchor(67.5)` question affichée |

Coupes : `coupe(t)` met `anchor(t-0.07)`, charge la page, attend le rendu, puis `anchor(t)`. Le chargement tient donc en 2 images.

**État final, pour la partie B** : question ad hoc ouverte depuis la carte, URL `/question#…`. Fil d'Ariane « Démarré depuis Chiffre d'affaires par catégorie de produit », titre « métriques 4 par Created At: Mois et Product → Category ». Trois filtres : « Created At est dans le/la 4 mois précédents », « Created At est dans le/la 12 mois précédents », « Product → Category is 2 sélections ». Barres empilées Gadget/Gizmo, de juillet à octobre 2026, avec en bas « Voir 4 mois précédents par Mois ».

## Libellés FR réellement affichés (éléments cliqués ou survolés)
Ce sont les libellés de la barre latérale (menuitem), à citer tels quels par le traducteur :
- « Commandes par source et par trimestre », « Nombre de commandes », « Abonnement le plus récent », « Nombre d'abonnements ».
- Filtres : boutons « Période », « Regroupement par date », « Catégorie de produit: 4 sélections », « Fournisseur ».
- Menu de « Période » : Aujourd''hui (sic, double apostrophe de la traduction Metabase), Hier, Semaine précédente, 7 derniers jours, 30 derniers jours, Mois précédent, 3 derniers mois, **12 derniers mois**, Plage de dates fixe…, Plage de dates relative…, Exclure...
- Après le choix, le widget affiche « Période: **12 mois précédents** ». Le menu dit donc « 12 derniers mois » et le widget « 12 mois précédents ».
- Liste « Catégorie de produit » : « Recherche dans la liste », « Tout sélectionner », Doohickey, Gadget, Gizmo, Widget. Bouton « Définir par défaut » tant que rien n'a changé, puis « **Mettre à jour le filtre** ». Résultat : « Catégorie de produit: 2 sélections ».
- Titres : « Santé globale de l'activité », « Analyse approfondie », carte « Chiffre d'affaires par catégorie de produit ».
- Onglets : « Vue d'ensemble », « Performance du portefeuille », « Analyse du site web ».

## Écarts de version (original → 0.65 FR)
1. **Liste « Ajouter des questions »** : elle est triée par ordre alphabétique FR, si bien que les 4 questions n'y sont plus voisines (indices 0, 15, 19, 20 sur une liste qui déborde l'écran).
   - Au départ, la liste est déjà défilée (scrollTop 400, réglé pendant la mise en place invisible).
   - On ajoute deux courts coups de molette dans la liste : ↑ à 5,6 et ↓ à 7,4, chacun pendant un trajet du curseur, sans décaler les clics.
   - Un fil d'Ariane « NOS ANALYSES > EXEMPLES » s'affiche au-dessus de la liste.
2. **Disposition** : les tableaux de bord 0.65 sont en largeur fixe, avec de plus grandes polices, et ne montrent pas les 5 cartes à la fois.
   - Dans « Indicateurs de l'entreprise », les 3 KPI sont au-dessus du graphique combiné (dans l'original, ils sont à droite).
   - Le placement automatique des cartes ajoutées est identique : tableau croisé à droite de la jauge, courbe sous la jauge, fiche sous le tableau, aire sous la courbe.
3. **Filtre « Catégorie de produit »** : comme l'original, on clique sur « Tout sélectionner » (tout se décoche), puis on coche Gadget et Gizmo.
   - Ce n'est pas « décocher Doohickey et Widget » comme le disait la consigne : la mesure à 4 i/s montre bien Select all → Gadget → Gizmo. Le résultat est le même.
   - Le scénario vérifie l'état final des cases (Doohickey et Widget décochées, Gadget et Gizmo cochées).
4. **Titre de la question ouverte** : « métriques 4 par Created At: Mois et Product → Category ». C'est une traduction automatique maladroite de Metabase (« 4 metrics by… »), visible au tout début de la partie B. Les noms de colonnes restent en anglais.
5. **« Aujourd''hui »** : la double apostrophe dans le menu de dates vient de la traduction FR de Metabase, et elle est visible pendant le zoom (47,7 → 49,6). Pas de retouche.
6. **Curseur hors fenêtre** : dans l'original, le curseur sort de la fenêtre par le bas (13 → 39 s, puis 60,5 → 65 s). Ici, il est garé à y = 899, au bord bas ; il en reste au plus 1 à 2 px visibles.
7. **Données** : les dates vont de 2025 à 2026 (la base d'exemple est recalée sur la date du jour), et les montants diffèrent de l'original.
8. **Sous-titre « Modifié il y a … par Metabot Demo »** : il s'affiche sous le titre des tableaux de bord puis s'estompe (comportement 0.65).

## Zooms de ma plage
- Original : `[41.3, 41.7, 56.2, 56.7, facteur 1.492]` (zooms_retenus). La cible est le coin haut gauche de la fenêtre : titre, onglets, barre de filtres, et les menus « Période » et « Catégorie de produit » qui s'ouvrent dessous.
- Je conseille un **centre explicite (600, 380) en px CSS**, plutôt que `"auto"`. Avec 1,492, la vue couvre environ 1378 × 775 px CSS ; le centre (600, 380) l'aligne en haut à gauche (x 0–1378, y 0–775). On y voit le titre, les onglets, les filtres (y ≈ 200), le menu Période (jusqu'à y ≈ 710) et la liste des catégories avec « Mettre à jour le filtre » (x ≈ 750–1065, y ≈ 220–515).
- `"auto"` prendrait l'anchor le plus proche de 48,95, c'est-à-dire « 12 derniers mois » vers (356, 546). La vue serait alors calée en bas, ce qui couperait le titre et les onglets (y < 125).

## Besoins moteur (non bloquants, contournés dans scenes.js)
- **`anchor(0.05)` est ignoré** : `composer.py` exige t > 0 + 0,05 (strictement) après le point (0, 0). J'utilise donc `anchor(0.06)`. Les 2 premières images (0 → 0,06 s) montrent encore la mise en place compressée : passage du mode lecture au mode édition, ouverture de la barre latérale. Aucune URL n'ouvre directement le mode édition (`#edit` et `?edit` ont été essayés). Pistes : démarrer le montage à 0,07, ou laisser le moteur exécuter une scène de mise en place avant T0.
- **Anchor ignoré** : `composer.py` ignore un anchor dont le temps réel suit le précédent de moins de 0,05 s, ce qui arrive quand la prise est en retard et que `at()` rend la main tout de suite. Contournement : `marque(t)` = `at(t)` + 80 ms + `anchor(t)` (150 ms dans `coupe`). Une option générique de `anchor()` serait utile.
- **Molette** : pas de fonction de défilement minutée dans le moteur ; contournement par `molette()` (plusieurs petits `mouse.wheel`).
- **Libellé des cases à cocher** : `libelle()` renvoie un texte vide pour une case à cocher (pas d'innerText ni d'aria-label). Contournement : on clique sur la ligne de liste (`listitem`), au point de la case (`ox: 0, dx`), ce qui donne le texte de la ligne au traducteur et le curseur « main ».
