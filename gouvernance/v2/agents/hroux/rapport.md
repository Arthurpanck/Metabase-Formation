# Rapport : Hélène Roux (hroux), directrice RH, Groupe Altaïr

## Ce que j'ai fait
- Connexion, puis parcours de l'arbre visible : Direction RH (9) avec Métriques (12), Modèles (10), Questions (11) et Service Relations sociales (271) / Atelier du service (272) ; Donnée de référence transversale (5) ; ma collection personnelle (110).
- Ouverture du tableau de bord « Direction RH – tableau de bord stratégique » (dashboard 11, par abertin) : exécution de chacune de ses cartes, puis `dashrun`.
- Consultation du modèle « Direction RH – synthèse » (dataset 396) et de la question « Direction RH – indicateur clé » (399).
- Recherches « Formation », « Recrutement », « Paie », « Atelier », « Relations sociales » ; sondage d'identifiants (cartes 40 à 60, 88 à 96, 396 à 410).
- Tentatives sur les copies pour la direction (405 Formation, 406 Recrutement, 407 Paie) et sur les sources qu'elles citent (52, 54, 55).
- Tests d'écriture dans ma collection personnelle (duplication, création de question, de métrique et de tableau de bord) et une tentative d'écriture dans la Direction (note à Antoine Bertin).
- Environ 60 commandes au total. Aucun message de collègue n'est visible depuis le client ; je n'avais pas les liens transmis par message (ils ne figurent pas dans ma consigne) : je n'ai retrouvé que 405, 406 et 407 par la recherche ou les identifiants.

## Ce qui a marché
- Dashboard 11, carte 399 « Direction RH – indicateur clé » : exécutée (HTTP 202), résultat `annee / count` : 2025 → 4, 2026 → 4.
- Modèle 396 « Direction RH – synthèse » : exécuté (HTTP 202), 8 lignes, colonnes annee, trimestre, inscriptions, presents (2025 T1 à T4 et 2026 T4 ; 2026 T4 : 140 inscriptions, 129 présents).
- Ma collection personnelle : création et duplication sans problème (question 1706 « Inscriptions par année – test », copie 1861 « Indicateur clé – copie perso », tableau de bord 18 « Suivi RH perso (test) » qui contient la copie 1861 et s'exécute).
- Métrique 2109 « Taux de présence (test) » créée dans ma collection personnelle (ratio presents/inscriptions sur le modèle 396).
- Visibilité correcte : Métriques de la Direction (12) en lecture seule, sans contenu.

## Blocages et refus
- `dashrun 11` : 1 carte sur 4 s'exécute. Les trois autres (405, 406, 407) renvoient « Vous n’avez pas les autorisations pour faire ça. » et s'affichent vides (carte null) sur le tableau.
- `run 405` : « Vous n'avez pas les autorisations nécessaires pour voir la carte 52. » ; `run 406` : carte 54 ; `run 407` : carte 55. Les copies pour la direction interrogent les cartes 52, 54 et 55 (`source-card`), qui ne me sont pas accessibles (`show card 52|54|55` : « Vous n’avez pas les autorisations pour faire ça. »).
- `add 11 1706` (ajouter à la Direction) : « Vous n’avez pas les autorisations pour faire ça. » (attendu, Direction en lecture seule).
- `dashboard 9 "Note pour Antoine Bertin …"` (note dans Direction RH) : « Vous n’avez pas les autorisations pour faire ça. » Je n'ai donc pas pu déposer ma demande dans la collection ; elle est reprise ci-dessous.
- `dup 396 110` (copie du modèle « Synthèse » en personnel) et `dup 405 110` : « Vous ne pouvez pas enregistrer cette Question car vous n’avez pas les autorisations pour exécuter sa requête. » Alors que `run 396` marche.
- `metric 12 …` (créer une métrique dans Métriques RH) : « Vous n’avez pas les autorisations pour faire ça. »
- `sql 110 …` : le client plante (`StopIteration` dans mb.py, ligne 218) : il ne trouve aucune base de type postgres visible pour mon profil. Pas de requête SQL possible pour moi.
- `catalogue` : « catalogue introuvable » (404).
- Sondages d'identifiants inexistants ou non autorisés : même message « pas les autorisations », donc impossible de distinguer un élément absent d'un élément interdit.
- Erreur de ma part : `gui 110 "Présence par trimestre (test)" card__396 … --metric 1` : j'ai passé l'identifiant 1 au lieu de 2109. La question 2125 a été créée dans ma collection personnelle avec un résultat non vérifié (à ignorer ou archiver).

## Surprises / risques
- Le tableau de bord de la Direction RH affiche trois cartes vides sans explication. Le message d'erreur d'un élément de la Direction révèle en plus les identifiants de cartes privées de services (52, 54, 55).
- Les copies « pour la direction » (Formation, Recrutement, Paie) dépendent de cartes d'Ateliers de services (Relations sociales, cartes 52 à 55) auxquelles une directrice n'a pas accès. La charte demande d'« éviter les dépendances à un brouillon privé ou à un atelier fermé » et de publier dans un espace lisible par les directeurs. Ici, la chaîne est cassée.
- Incohérence de droits : une question est exécutable mais pas duplicable (396 et 405 en copie refusées, 399 copiable).
- Un Directeur doit avoir « Aucun » sur Service, Atelier et Référentiel selon la charte. Or je vois l'arbre « Service Relations sociales (271) » et son « Atelier du service (272) » en lecture, et la recherche « Atelier » ou « Relations sociales » me les renvoie. Le contenu est vide pour moi, mais la structure reste visible.
- Je ne vois pas de Référentiel du service dans l'arbre : le niveau stabilisé censé alimenter la Direction n'est pas exposé à ma vue.
- Le client ne sait pas gérer l'absence de base SQL (plantage plutôt qu'un message clair).
- Mes tests ont créé des éléments dans ma collection personnelle (cartes 1706, 1861, 2125 ; métrique 2109 ; tableau 18). À nettoyer si la simulation le demande.

## Interactions avec les collègues
- Je n'ai pas pu écrire à Antoine Bertin (note refusée en Direction RH). Il est l'auteur du tableau de bord 11, du modèle 396 et des cartes 399, 405, 406, 407.
- Aucun message de collègue n'est visible depuis le client. Je n'ai pas trouvé les liens transmis, uniquement les copies de la Direction.
- Je n'ai modifié aucun contenu d'autrui : toutes mes écritures sont dans ma collection personnelle, sauf la tentative de note refusée.

## Ce que je pense de l'organisation (Direction / Service / Atelier / Référentiel)
- Le principe est bon, mais le passage Service → Direction ne fonctionne pas. Les directeurs n'ont aucun droit sur les services, donc la Direction doit s'appuyer sur des copies publiées dans sa propre collection. Or ces copies pointent vers l'Atelier (privé et fermé pour moi) au lieu du Référentiel.
- Il faut un circuit clair : le Référentiel du service publie une question lisible par la Direction (ou une copie dans Direction – Questions), et le référent data de direction la relie au tableau de bord. Aujourd'hui, rien ne l'indique.
- La collection Direction est en lecture seule pour moi, donc je ne peux ni déposer une note, ni corriger la carte. Un canal de demande (commentaire ou note) pour les directeurs serait utile.
- Les messages d'erreur sont peu lisibles (« pas les autorisations pour faire ça ») et les cartes vides ne disent pas pourquoi.

## Ce dont j'aurais besoin
- Une copie lisible de Formation, Recrutement et Paie (les cartes 52, 54 et 55 publiées dans un espace de la Direction, ou une version Référentiel accessible à la Direction), avec les tableaux de bord de la Direction rebranchés.
- Une réponse d'Antoine Bertin (référent data de direction) sur la façon de déposer des demandes : je n'ai pas pu lui écrire en Direction.
- La possibilité de dupliquer le modèle 396 et les copies pour la direction dans ma collection personnelle (ou un message d'erreur qui explique le droit manquant).
- Un message d'erreur clair sur les cartes vides du tableau de bord, et l'accès à la base SQL si la requête native est attendue pour une directrice.
- Des identifiants de référence : Direction RH tableau de bord 11 ; modèle synthèse 396 ; indicateur clé 399 ; copies 405 (Formation), 406 (Recrutement), 407 (Paie) ; sources manquantes 52, 54, 55 ; collection Service Relations sociales 271 ; Atelier 272.
