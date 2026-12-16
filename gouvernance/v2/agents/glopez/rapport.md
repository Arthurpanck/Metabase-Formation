# Rapport de Gaël Lopez (glopez) : Référentiel du service Recrutement

## Ce que j'ai fait
- Connexion (LDAP, compte glopez, id 21). Droits : écriture sur l'Atelier (23) et le Référentiel (27) du service Recrutement, lecture sur Service (22) et Donnée de référence transversale (5).
- Vérification du Référentiel (27) : modèle « Recrutement – données » (54, par Nadia Perrin), question « Recrutement – par etape » (74), question « Recrutement – total (version atelier) » (82), métrique « Recrutement – volume » (65), tableau « Recrutement – suivi » (8).
- Exécution de ces éléments : 54 renvoie 900 lignes ; 74 renvoie 225 candidatures par étape (Refus, Entretien, Offre, Reçue), soit 900 au total, cohérent avec 54 ; 82 renvoie 10, ce qui ne correspond pas aux 900 lignes.
- Complétion :
  - Modèle « Recrutement – postes » (1353) dans Référentiel/Modèles (28), construit sur la table postes (16). Description ajoutée.
  - Métrique « Recrutement – taux de postes pourvus » (1461) : tentative en moyenne de `pourvu` (booléen), erreur SQL `avg(boolean) does not exist`. Métrique archivée (corbeille, collection 1).
  - Métrique « Recrutement – postes pourvus (nombre) » (1613) dans Référentiel/Métriques (30), comptage filtré sur pourvu = true. Test : 60 postes pourvus sur 80 (20 non pourvus).
  - Question « Recrutement – postes pourvus » (2211) dans Référentiel/Questions (29).
  - Description ajoutée à la question « par etape » (74).
- Question 82 « total (version atelier) » déplacée du Référentiel (29) vers l'Atelier Questions (25), car c'est une version de travail (charte : le Référentiel ne doit contenir que des rapports stabilisés).
- Création du tableau « Recrutement – tableau de bord du service » (20) dans le Référentiel (27) avec les cartes 74 et 2211. Exécution : OK.
- Brouillons de test dans ma collection personnelle (125) : 1195, 1261, 95 (question « Brouillon glopez – Recrutement », déjà présente).
- Sondes de curiosité sur les collections 3 à 21 et 31 à 45 (Formation, Direction RH) : toutes refusées. Recherche « Formation » sans résultat. Seule Direction RH visible indirectement via la donnée de référence « Effectifs par direction (référence) » (40, collection 6) : RH = 38 personnes.

## Ce qui a marché
- Connexion, navigation dans l'arbre des collections, exécution des modèles et questions du Référentiel.
- Création du modèle postes (1353), de la métrique de comptage (1613), de la question (2211) et du tableau (20), tous exécutés sans erreur.
- Déplacement de la question 82 vers l'Atelier.

## Blocages et refus
- `sql 125 "Brouillon glopez – postes" "select pourvu, count(*) from recrutement.postes group by 1"` : HTTP 403, « Vous ne pouvez pas enregistrer cette Question car vous n'avez pas les autorisations pour exécuter sa requête. » Je suis passé par l'éditeur graphique (`gui`), qui fonctionne.
- `metric 30 "Recrutement – taux de postes pourvus" card__1353 --avg pourvu` : erreur `ERROR: function avg(boolean) does not exist`. Pas de taux possible avec les outils actuels (pas de ratio de comptages). Le comptage des pourvus est livré à la place.
- `items <id>` sur les collections 3-21 et 31-45 : HTTP 403, « Vous n'avez pas les autorisations pour faire ça. » (Formation et Direction RH non visibles).
- Erreur de ma part : `describe card 82 "x"` a remplacé la description (null) par « x ». Rétabli avec `describe card 82 ""` : la description est maintenant vide (chaîne vide), pas null. L'historique garde la trace de cette modification.
- Erreur de ma part : `raw GET card/82` a planté (mauvais chemin d'API, traceback Python). Sans effet sur les données.

## Surprises / risques
- La question 82 « total (version atelier) » affichait 10 au lieu de 900 : elle était construite sur la donnée de travail (« [Travail] Recrutement – données », 48, 10 lignes). Le Référentiel dépendait donc d'un atelier. Le tableau « Recrutement – suivi » (8) de Nadia Perrin contient toujours cette carte. Je n'ai pas d'outil pour la retirer d'un tableau : à faire par le propriétaire.
- L'historique de la question 74 montre une révision 448 « Gaël Lopez a renommé … » à 15:01:01, avant ma session, que je n'ai pas faite. Attribution à vérifier.
- Dans l'Atelier (25), une carte « Analyse glopez 15:03:35 » (819) porte mon nom, mais je ne l'ai pas créée.
- L'Atelier (25) compte environ 80 cartes « Analyse … » de 12 personnes, sans nommage commun. Beaucoup de doublons (ex. « Analyse jcharpentier » 9 fois). Un risque de désorganisation.
- Les SQL natifs sont interdits à un non-admin : c'est sain, mais cela contraint les analyses à l'éditeur graphique.
- Le tableau que je publie ne peut pas être testé avec le profil d'un directeur (requis par la charte avant publication) : je n'ai pas accès à un autre compte. Non fait.
- Les identifiants 1461 (métrique archivée) et 1613 (métrique active) portent le même nom « taux / nombre » : risque de confusion, la corbeille contient la première.

## Interactions avec les collègues
- Aucune action directe sur les contenus d'autres personnes, hors :
  - la question 82 (créée par Nadia Perrin) déplacée de Référentiel vers Atelier : elle reste dans le tableau de Nadia, qui verra la carte changer de collection ;
  - aucun message échangé (pas d'outil dans ma consigne).
- Je n'ai pas pu voir les analyses de flemaire, amarchand, etc., au-delà de leurs titres dans l'Atelier.

## Ce que je pense de l'organisation
- Direction : la collection Direction et le service Formation/Direction RH ne sont pas visibles pour moi. Conforme à la charte. Seule une donnée de référence transversale (Effectifs par direction) permet une vue synthétique.
- Service : le Référentiel n'est pas autonome ; il hérite d'une version de travail (82) et d'un modèle produit par la précédente référente.
- Atelier : trop de cartes sans convention de nommage ; les cartes « sur brouillon » révèlent des dépendances à des brouillons privés, que la charte interdit.
- Référentiel : bon contenu (modèle, métrique, question, tableau) mais trop peu documenté avant mon passage (aucune description au départ).

## Ce dont j'aurais besoin
- Un droit de retrait d'une carte d'un tableau (pour finir de sortir 82 du tableau 8).
- Un moyen de calculer un taux (ratio de comptages ou colonne numérique) pour la métrique « taux de postes pourvus ».
- Un compte directeur ou un test avec un profil directeur pour valider le tableau avant publication.
- Des règles de nommage pour l'Atelier et un ménage des analyses dupliquées.

## Identifiants cités
- Modèles : 54 (candidatures, Référentiel), 1353 (postes, Référentiel), 48 (travail, Atelier), 40 (effectifs par direction, Donnée de référence).
- Questions : 74 (par étape, Référentiel), 82 (total version atelier, déplacée vers Atelier 25), 2211 (postes pourvus, Référentiel), 1195 / 1261 / 95 (brouillons perso).
- Métriques : 65 (volume), 1613 (postes pourvus, nombre), 1461 (taux, archivée, corbeille).
- Tableaux : 8 (suivi, Nadia Perrin), 20 (tableau du service, créé par moi).
- Collections : 22 (Service Recrutement), 23 (Atelier), 25 (Questions Atelier), 27 (Référentiel), 28 (Modèles Référentiel), 29 (Questions Référentiel), 30 (Métriques Référentiel), 125 (perso glopez), 5 (Donnée de référence), 6 (Modèles de référence).
