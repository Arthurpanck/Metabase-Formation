# Rapport : Arnaud Perrot (aperrot)

Rôles cumulés : commercial Ventes Nord, intérim référent data de la Direction des opérations.

## Ce que j'ai fait

Connexion, puis exploration des collections visibles, des tables et des contenus.

**Achats (publication dans le Référentiel)**
- Modèle `1231` « Achats – fournisseurs (modèle) », collection 103 (Référentiel Achats / Modèles). Une ligne par fournisseur (40), nombre de commandes. Construit sur la question Atelier `372` « Analyse chuet – Achats ». Description renseignée : grain, fréquence, public, référent.
- Question `1473` « Achats – commandes par fournisseur », collection 104 (Référentiel Achats / Questions). Somme de `count` par fournisseur, à partir du modèle `1231`.
- Erreur de ma part, corrigée : ma première question `1269` comptait les lignes du modèle déjà agrégé, donc 1 par fournisseur. Je l'ai archivée et remplacée par `1473`.

**Direction des opérations (tableau de bord pour le directeur)**
- Tableau de bord `12` « Direction des opérations – tableau de bord stratégique », existant et déjà à mon nom. Je l'ai décrit et complété.
- Cartes : `400` « indicateur clé » (question sur le modèle `394` « Direction des opérations – synthèse », lui-même sur `synthese_ops.activite_par_mois`) ; `412` « Logistique – par entrepot » (copie de `53` « Logistique – données ») ; `1693` « Achats – commandes par fournisseur (direction) », copie de `1473` placée dans Direction / Questions (86).
- `dashrun 12` : les trois cartes s'exécutent (HTTP 202).

**Ventes Nord (analyse partagée dans l'Atelier)**
- Question `1884` « Ventes Nord – CA HT par produit (aperrot) », collection 69 (Atelier Ventes Nord / Questions). Somme de `montant_ht` par produit, table `ventes_nord.ventes` (26). Résultat : Gamme A 4,32 M€, Gamme B 4,32 M€, Gamme C 4,36 M€ (HT).

**Nettoyage de mes erreurs**
- Ma commande `mkcol 95 test` a créé la collection `273` « test » dans Logistique Référentiel / Questions. Je l'ai archivée.
- Ma commande `dashboard 85 "Test aperrot"` a créé le tableau de bord `19` dans Direction / Modèles. Je l'ai archivé.
- Par tâtonnement sur des identifiants, j'ai lancé `run 1232` (carte d'un autre auteur, lecture seule, sans modification) et `run 1270` (refusé, 403). Je le signale par transparence.

## Ce qui a marché
- Connexion LDAP, `whoami`, arbre des collections cohérent avec les droits annoncés.
- Création de modèle puis de question en cascade, exécution correcte après correction.
- Duplication d'une question vers Direction / Questions (`dup`), ajout au tableau de bord (`add`), exécution complète du tableau (`dashrun`).
- Refus Metabase bien formulés : accès aux données Achats refusé, écriture refusée hors périmètre (voir ci-dessous).

## Blocages et refus
- `fields 9`, `raw GET /api/table/9` : HTTP 403, « Vous n'avez pas les autorisations pour faire ça. » La table Achats (id 9) n'apparaît pas dans `tables`, qui ne liste que `synthese_ops.activite_par_mois` (22) et `ventes_nord.ventes` (26). Je n'ai donc pas accès direct aux données Achats ; la seule voie est la question Atelier `372` de chuet.
- `gui 73 ...` (écriture dans Ventes Nord / Référentiel / Questions) : HTTP 403. Conforme à la charte (agent : lecture seule sur le Référentiel).
- `run 1270` : HTTP 403 (carte d'un autre auteur, non accessible).
- Je n'ai pas pu tester le tableau de bord avec le profil du directeur (Victor Masson) : je n'ai pas ses identifiants. Les cartes restent à vérifier par lui.

## Surprises / risques
1. **Cumul de rôles** : mon compte écrit dans Direction (Questions, Modèles, Métriques, tableaux de bord), dans Achats (Atelier et Référentiel), et aussi dans Logistique Référentiel. Pour un agent de Ventes Nord, c'est bien plus que la matrice de la charte. Le référent intérim a donc un pouvoir d'écriture large, sans validation.
2. **Données Achats inaccessibles en direct** : je ne peux pas construire un modèle Achats à partir de la source. Mon modèle `1231` dépend de la question `372` (Atelier Achats, par chuet, revue par cclement). Si chuet modifie ou supprime `372`, le modèle et le tableau de bord cassent. La charte déconseille ce type de dépendance vers un espace de travail.
3. **Dépendances du tableau de bord Direction** : la carte `412` (existante) dépend du modèle `53` « Logistique – données » (kdupuis, dans Logistique Référentiel, collection 94). Le directeur, qui n'a pas de droit sur les Référentiels de service, pourrait ne pas pouvoir exécuter cette carte. Je ne peux pas le vérifier.
4. **Atelier Ventes Nord très encombré** : plus de 100 cartes « Analyse <prénom> HH:MM:SS », des doublons, des copies « (sur brouillon) », et des cartes renommées par d'autres (ex. `259` « Analyse acharpentier – Ventes Nord » par yriviere). Rien n'indique qui fait foi.
5. Mes deux écritures accidentelles (`273`, `19`) montrent qu'un simple paramètre peut créer du contenu dans un espace partagé ; le mode d'emploi de `mb2.sh` gagnerait à demander une confirmation.

## Interactions avec les collègues
- Je n'ai modifié aucun contenu d'un autre auteur.
- Dans l'Atelier Achats, la question `372` porte la mention « Revu par cclement » (dernière modification par cclement) : je m'appuie sur ce travail sans l'avoir échangé avec eux.
- Dans l'Atelier Ventes Nord, plusieurs analyses de collègues sont des copies ou des brouillons ; je n'ai pas de canal pour leur demander leur intention.

## Ce que je pense de l'organisation (Direction / Service / Atelier / Référentiel)
- La séparation Atelier / Référentiel est claire pour l'agent, mais le référent intérim n'est pas borné : il écrit dans trois services et dans la Direction, sans que cela soit visible dans la charte.
- Le Référentiel Achats est vide, donc un modèle partagé et une question sont des premiers jalons utiles, mais leur source reste un travail d'Atelier.
- La Direction peut consommer des cartes de Référentiels de service (cas de `412`), ce qui contredit « Aucun droit » pour les directeurs sur ces espaces. Il faudrait que les données publiées par la Direction ne dépendent que de l'espace Direction ou de la Donnée de référence transversale.
- Le cumul de rôles (agent Ventes Nord + référent intérim) donne des droits d'écriture larges sans contrôle de validation.

## Ce dont j'aurais besoin
- Un accès direct en lecture à la table Achats (id 9) via un modèle Référentiel approuvé, plutôt qu'une dépendance à une question d'Atelier.
- Un compte de test pour le directeur (Victor Masson), afin de vérifier chaque carte du tableau de bord avant publication.
- Une règle claire sur le cumul : quels droits d'écriture l'intérim référent a réellement, et dans quels espaces.
- Une confirmation avant toute création dans un espace partagé (pour éviter les erreurs comme `273` et `19`).

## Identifiants cités
- Achats : modèle `1231` (collection 103), question `1473` (collection 104), copie Direction `1693` (collection 86), question source `372` (Atelier 100), question erronée archivée `1269`, collection Achats Référentiel 102.
- Direction : tableau de bord `12` (collection 84), cartes `400`, `412`, `1693` ; modèle `394` (collection 85) ; source `53` (Logistique Référentiel 94, kdupuis).
- Ventes Nord : question `1884` (Atelier 69), table `ventes_nord.ventes` (26), Référentiel Ventes Nord 71 (lecture seule pour moi), tableau de bord `7` (cmercier).
- Nettoyage : collection `273` (archivée), tableau de bord `19` (archivé).
- Tables : `synthese_ops.activite_par_mois` (22) ; `ventes_nord.ventes` (26) ; table Achats (9) refusée.
