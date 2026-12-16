# Rapport de Fanny Moreau (fmoreau) : Atelier et Référentiel du service Formation

## Ce que j'ai fait
- Connexion, puis parcours de l'Atelier (15 Modèles 47, Questions 16, Métriques 17 vide) et du Référentiel (18 : tableau 3, Modèles 19, Questions 20, Métriques 21).
- Contrôle des contenus : exécution de la question 73, du tableau 3 (`dashrun 3`), des analyses « sur brouillon » et des modèles.
- Correction du tableau de suivi (Référentiel) :
  - Le total affichait 10 au lieu de 1 500 : la carte 76 « Formation – total (version atelier) » était en Référentiel et partait du modèle de travail 47 « [Travail] Formation – données » (limite 10 lignes, créé par cdumas).
  - Création de la carte 2022 « Formation – total » (Référentiel, Questions), calculée sur le modèle stabilisé 52. Résultat vérifié : 1 500 lignes.
  - Ajout de la carte 2022 au tableau 3, puis archivage de la carte 76. Le tableau contient maintenant 73 et 2022.
- Stabilisation du modèle 52 « Formation – données » (Référentiel, Modèles) : description ajoutée (une ligne = une participation à une session, avec `present`).
- Copie de travail : modèle 2534 « Formation – données (travail) » dans l'Atelier, Modèles.

## Ce qui a marché
- `dashrun 3` après correction : « par present » donne 197 absents / 1 303 présents ; le total donne 1 500.
- La carte 2022 est lisible et exécutable.
- Les contenus de l'Atelier sont bien partagés : les cartes des collègues sont modifiables par moi (droit d'écriture).

## Blocages et refus
- Accès aux brouillons personnels : `run 131`, `run 122`, `run 129`, `run 389`, `run 119` renvoient HTTP 403 « Vous n'avez pas les autorisations nécessaires pour voir la carte 102 » (et 93, 105, 383, 87). Les analyses « sur brouillon » sont donc cassées pour tout le service.
- Taux de présence : je n'ai pas pu créer la métrique. `metric ... --ratio present/id` produit une expression sans sens (somme de présence divisée par identifiant), et `--count --filter present=true` donne un nombre de présences, pas un taux. J'ai créé trois métriques parasites par ces essais, puis je les ai archivées : 1576, 1583 et 1759 (« Taux de présence », archivées). Elles ne sont plus visibles, mais elles figurent dans la corbeille.
- Publication vers la Direction : je n'ai ni le rôle de référent data de direction ni accès à la collection Direction (lecture seule ou aucun accès selon le rôle). Le Référentiel n'est pas lisible par les directeurs (charte). La directrice RH ne peut donc pas reprendre la carte 2022 ni le tableau 3 sans intervention du référent data de direction.

## Surprises / risques
- La commande `metric` range la métrique dans la collection 1 (racine) et non dans la collection demandée (21). Risque de fuite vers des contenus non prévus. À corriger côté outil.
- La commande `dup` ne respecte pas le type : `dup 52 16` a placé le modèle dans Questions. Je l'ai archivé (carte 2429) et refait en Modèles (15), carte 2534.
- Fausse sécurité du tableau de suivi : le tableau affichait « 10 » sans erreur. Un chiffre faux peut circuler sans alerte.
- Doublons : l'Atelier Questions contient environ 70 cartes, dont beaucoup de « Analyse <prénom> 15:03:NN » en double et de copies « (revu par …) » pour une quinzaine de collègues. Je n'ai rien supprimé : ce sont des contenus d'autres personnes.
- Dépendances cassées dans l'Atelier : les cartes « sur brouillon » 122, 119, 129, 131, 389 dépendent de brouillons privés non accessibles (HTTP 403). Je n'ai pas testé l'ensemble des autres cartes une à une.
- Modèle 47 « [Travail] Formation – données » (cdumas) : limité à 10 lignes, il n'a plus de consommateur connu après l'archivage de la carte 76, mais je ne l'ai pas supprimé.

## Interactions avec les collègues
- Aucune note trouvée dans l'Atelier (recherche « note » vide). Les seules indications sont les descriptions « Revu par … » sur les cartes 110, 115, 116, 119, 131, 702, 466, 640 et d'autres.
- Je n'ai pas pu contacter les auteurs (pas de messagerie dans le client). À prévenir : cdumas (modèle 47, copies « sur brouillon » 119), acollet, claurent, gclement, jroche, trenard (brouillons à rattacher à l'Atelier).

## Ce que je pense de l'organisation (Direction / Service / Atelier / Référentiel)
- Le modèle Atelier/Référentiel tient, mais sans règle de promotion : on passe d'une carte à l'autre sans contrôle.
- Les brouillons personnels contaminent l'Atelier : cinq analyses dépendent de brouillons privés. Il faudrait une règle : une analyse partagée ne dépend que de modèles de l'Atelier ou du Référentiel.
- Le Référentiel est illisible pour la Direction sans passer par un référent data de direction. Sans lui, le tableau de bord ne sert à rien à la direction. Il faut une étape explicite de publication vers Direction.
- La Donnée de référence transversale n'a pas été utilisée ici ; elle n'a pas de modèle Formation.

## Ce dont j'aurais besoin
- Un droit de référent data de direction (ou un relais) pour publier la carte 2022 et le tableau 3 dans Direction.
- Un outil de métrique qui accepte un vrai ratio (somme d'une colonne booléenne divisée par un compte), et qui respecte la collection cible.
- Un accès aux brouillons des collègues, ou une règle les obligeant à partager leurs modèles dans l'Atelier.
- Un outil de nettoyage (archivage par lot) pour les doublons 15:03:NN, avec accord des auteurs.

## Identifiants cités
- Tableau de suivi : dashboard 3 (Référentiel).
- Cartes : 73 (par present, OK), 2022 (total, créée, OK), 76 (archivée, cassée), 2429 (archivée, erreur de dup), 2534 (copie de travail, Atelier Modèles), 88 (mon brouillon, personnel), 111 (mon analyse Atelier), 116 (revu par fmoreau).
- Modèles : 52 (Référentiel, stabilisé), 47 (Atelier, cdumas, limite 10), 2534 (copie de travail).
- Métriques : 60 « Formation – volume » (Référentiel, OK) ; 1576, 1583, 1759 (archivées, à purger).
- Brouillons inaccessibles : cartes 122, 119, 129, 131, 389 (sources 93, 87, 105, 102, 383).
