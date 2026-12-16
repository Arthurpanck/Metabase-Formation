# Rapport : Antoine Bertin (abertin), tableau de bord RH stratégique

## Ce que j'ai fait
- Connexion, vérification de l'identité (user 8, personal_collection 109), lecture de l'arbre des collections et des contenus de Direction RH (9) et des services Formation (13), Recrutement (22), Paie (31), Relations sociales (271).
- Constat : le tableau de bord « Direction RH – tableau de bord stratégique » (dashboard 11) et les trois copies « pour la direction » (cards 405, 406, 407) existent déjà, créés par mon compte à 14:58-15:00, avant ma première commande de cette session. Je ne sais pas d'où ils viennent : je les ai repris, je ne les ai pas créés dans cette session.
- Création de deux questions agrégées directement sur les vues de synthèse RH (tables 24 et 25), dans Direction RH > Questions :
  - card 1669 « Direction RH – masse salariale par direction » : somme de `masse_salariale` par `direction` (table 24). Résultat : COM 1 978 716, FIN 1 947 238, OPS 2 018 142, RH 1 813 453.
  - card 1674 « Direction RH – postes pourvus par direction » : somme de `pourvus` par `direction` (table 25). Résultat : COM 12, FIN 12, OPS 24, RH 12.
- Ajout au dashboard 11 des cards 1669, 1674, 405, 406, 407. Le dashboard compte maintenant 9 cartes ; `dashrun 11` renvoie HTTP 202 pour les 9.
- Exécution de contrôle : cards 399, 73, 74, 70, 75, 76, 82, 405, 406, 407 (run).

## Ce qui a marché
- Les vues de synthèse (table 23 formation, 24 masse salariale, 25 recrutement) sont interrogeables depuis Direction RH et renvoient des agrégats sans donnée nominative.
- Le tableau de bord s'exécute entièrement avec mon profil (9 cartes, HTTP 202).
- Les cartes 405-407 et 1669/1674 sont dans Direction > Questions, lisible par un directeur selon la charte.

## Blocages et refus
- **Cartes du dashboard 11 hors de portée d'un directeur** : « Formation – par present » (card 73, Service Formation > Référentiel > Questions, coll. 20), « Recrutement – par etape » (card 74, coll. 29), « Paie – par direction » (card 70, coll. 38). Selon la charte, un directeur n'a aucun droit sur les espaces Service et Référentiel. Ces trois cartes resteront donc en erreur pour lui. Je n'ai pas de profil directeur pour le vérifier, je ne peux donc pas le constater (il n'est pas de mon ressort de me connecter avec d'autres comptes).
- **Je n'ai pas pu retirer ces cartes du dashboard** : le client `mb2.sh` n'a pas de commande `retirer` pour une carte de tableau de bord. `raw GET /api/dashboard/11` tronque la réponse à environ 6 000 caractères, ce qui rend un `PUT` de remplacement des dashcards impraticable.
- **Carte « Paie – par direction » (70) et « Paie – copie pour la direction » (407)** : ce sont des décomptes (`count` par direction, 40 lignes chacune), pas une masse salariale. Le titre ne correspond pas au calcul. Elles sont encore sur le tableau de bord, avec un libellé trompeur.
- Commandes non utilisées faute de droit ou de besoin : aucune refusée par Metabase pendant la session.

## Surprises / risques
- Le dataset « Paie – données » (card__55, coll. 37, Référentiel Paie) contient `matricule`, `nom` et `salaire_brut_annuel` : données nominatives. Je ne l'ai utilisé pour aucune carte de Direction. Il vit dans un Référentiel qu'un directeur ne voit pas, mais un référent qui s'en sert pour une synthèse peut recréer une donnée nominative sans s'en apercevoir.
- Le dashboard et ses copies ont été créés sous mon compte avant cette session. Je ne peux pas dire qui les a produits ni pourquoi ; à vérifier.
- La carte 399 « indicateur clé » s'appuie sur le modèle « Direction RH – synthèse » (396, coll. 10). Elle compte les formations par année, pas des postes ni des présences.
- Le modèle 40 « Effectifs par direction (référence) » et la métrique 43 sont dans la Donnée transversale et lisibles par moi. Je ne les ai pas utilisés.

## Interactions avec les collègues
- Aucune interaction directe : l'outil ne propose ni commentaire ni message. J'ai lu les contenus des Ateliers et des Référentiels (Formation : fmoreau, cdumas ; Recrutement : nperrin, glopez ; Paie : rgarnier, msimon), sans les modifier.
- Constat : l'Atelier Formation contient une cinquantaine de copies « Analyse … – Formation » dont plusieurs ont été revues par d'autres (« revu par cdumas », « revu par msimon »), et l'Atelier Paie en contient une quarantaine. Ce volume serait à traiter par les référents, pas par moi.

## Ce que je pense de l'organisation (Direction / Service / Atelier / Référentiel)
- La règle « avant publication » de la charte n'est pas tenue dans les faits : des cartes publiées dans Direction pointent vers des questions de Référentiel de service, illisibles pour les directeurs. Le contrôle devrait être fait par la personne qui publie, pas découvert par les directeurs.
- La séparation Direction (lecture pour le directeur, sans accès au service) impose de dupliquer les questions dans Direction. Cette duplication crée des copies qui divergent (ex. 405 et 73 sur la même requête).
- Le libellé « Paie – par direction » suggère une masse salariale alors que la carte compte des lignes : il faudrait une convention de nommage et un référentiel de métriques (metric 43 existe mais n'est pas utilisée).
- Le rôle « Référent data de direction » donne l'écriture sur Direction et sur Atelier/Référentiel des services, ce qui permet de publier sans que personne ne vérifie le résultat.

## Ce dont j'aurais besoin
- Une commande `retirer <dashboard> <card>` (ou `dashcard-delete`) dans mb2.sh pour corriger le dashboard 11 sans passer par l'API brute.
- Un profil directeur de test (lecture Direction seule) pour vérifier les cartes comme un directeur, conformément à la charte.
- La liste de qui a créé le dashboard 11 et les copies 405-407 avant ma session, et si ces copies doivent être conservées.
- La définition officielle de « masse salariale » (somme de `masse_salariale` dans la synthèse, ou autre) pour nommer les cartes correctement.

## Identifiants cités
- Dashboard 11 (Direction RH – tableau de bord stratégique), coll. 9 (Direction RH), Questions 11, Modèles 10, Métriques 12.
- Cards : 399, 405, 406, 407, 1669, 1674 (Direction) ; 73, 74, 70 (services, à retirer) ; 75, 76, 82 (ateliers).
- Modèles/tables : 396 (synthèse RH), 23 (formation par trimestre), 24 (masse salariale par direction), 25 (recrutement par direction), card__55 (Paie – données, nominatif), card__52 (Formation – données), card__54 (Recrutement – données).
- Dashboards services : 3 (Formation – suivi), 8 (Recrutement – suivi), 4 (Paie – suivi).
- Métrique 43 (Nombre de directions), 65 (Recrutement – volume), 60 (Formation – volume), 64 (Paie – volume).
- Journal des commandes : `/home/user/Metabase-Formation/gouvernance/v2/agents/abertin/journal.jsonl`.
