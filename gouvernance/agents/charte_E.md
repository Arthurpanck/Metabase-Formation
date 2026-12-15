# Charte d'usage Metabase – Groupe Altaïr (remise à tous les salariés)

## Où ranger quoi
| Espace | Qui publie | Qui voit | Pour quoi |
|---|---|---|---|
| **Ma collection personnelle** | moi | moi (et l'admin) | brouillons, essais, tableaux de bord perso |
| **Atelier – <mon service>** (dans ma délégation) | tout mon service | ma délégation | brouillons partagés du service ; purgé tous les 90 jours |
| **Délégation <X>** (= officiel délégation) | référents data de la délégation | toute la délégation + encadrement | tableaux de bord validés |
| **Restreint – Encadrement** (dans chaque délégation) | référents | encadrement + référents | tableaux de bord sensibles (performance individuelle…) |
| **Direction <Y>** (= officiel direction) | référents + encadrement | toute la direction | consolidés de direction |
| **Restreint – Comité de direction** | encadrement + référents COM | encadrement | comité de direction |
| **Bibliothèque de données** | référents data (Commercial : référents COM ; Finance : référente FIN-CG) | tout le monde | **modèles certifiés** à réutiliser |
| **Archives** | référents | référents | ce qui sort de l'officiel |

## Règles
1. **Toujours partir d'un modèle de la Bibliothèque** (`search "[Modèle]"`) avant d'écrire une requête.
2. Nommage : `[Modèle] Domaine – Objet` (modèles), `Délégation – Indicateur – Période` (officiel). Pas de « test », « v2 », « copie » hors collection perso.
3. Pour rendre officiel un contenu : le mettre dans l'atelier et l'écrire dans sa description `À CERTIFIER : …` ; le référent le promeut.
4. On ne met pas à la corbeille le travail d'un collègue : on lui écrit dans la description `PROPOSÉ À L'ARCHIVAGE par <moi>`.
5. Le SQL natif est réservé aux référents data. Les autres utilisent l'éditeur graphique sur les modèles et la vitrine.
6. Les données RH nominatives ne sont accessibles qu'au service Paie (connexion « Entrepôt RH (restreint) »).

## Mise à jour (après un mois)
7. **Sas « Propositions – à certifier / à archiver »** dans chaque délégation (toute la délégation et l'encadrement y écrivent) :
   on y dépose une **copie** de ce qu'on veut rendre officiel, ou une question nommée `DEMANDE D'ARCHIVAGE : <type> <id>`. On n'annote plus
   les éléments des autres (impossible sans droit d'écriture sur leur collection). Le référent traite le sas chaque semaine.
8. Archives par direction (« Archives – COM / FIN / OPS »), gérées par les référents de la direction.
9. Purge des ateliers : le référent de la délégation déplace vers les archives ce qui n'a pas bougé depuis 90 jours.

## Mise à jour (trois mois plus tard) : le référentiel homologué
10. **« ✅ Référentiel homologué »** (collection 66, visible par tous, lecture seule) contient les seuls chiffres « officiels groupe » :
    - « Modèles homologués » (67) : les modèles de données de référence ;
    - « Métriques homologuées » (68) : les indicateurs (CA HT, nombre de ventes…), **toujours construits sur un modèle homologué** ;
    - « Questions de référence » (69) et « Tableaux de bord de référence » (70).
    En tête, épinglé : « ✅ Catalogue des indicateurs homologués » (question 171) : chaque élément, son auteur, son homologateur et son statut de contrôle.
11. **Seuls les comités data** écrivent dans le référentiel : chaque comité de domaine dans son domaine, le Comité Transverse partout (voir règle 18). Les autres ne peuvent ni y enregistrer ni y déplacer.
12. **Circuit d'homologation** :
    a. l'auteur (un référent data) crée le modèle ou la métrique dans la Bibliothèque de son domaine (32 Commercial, 33 Finance, 34 Opérations),
       avec dans la description la **fiche** : `DÉFINITION : … | CALCUL : … | SOURCE : modèle #id | PÉRIMÈTRE : … | PROPRIÉTAIRE : … | HOMOLOGUÉ PAR : … | VERSION : 1`
       et le mot `À HOMOLOGUER` au début ;
    b. un membre du Comité **qui n'en est pas l'auteur** (règle des quatre yeux) vérifie le chiffre, complète `HOMOLOGUÉ PAR`,
       **déplace** l'élément dans la bonne sous-collection du référentiel et le renomme avec le préfixe `✅ ` ;
    c. une métrique ou une question ne peut être homologuée que si le modèle dont elle dépend est lui-même homologué.
13. **Utiliser** : `gui ... --metric <id>` (ventiler avec `--group`, filtrer avec `--filter`) dans sa collection perso ou son atelier ;
    pour l'adapter, `dup <id> <ma_collection>` puis modifier sa copie (la copie n'est **pas** homologuée et ne doit pas garder le `✅`).
14. **Le préfixe `✅` est réservé au référentiel.** Un nom avec `✅` ou « homologué » hors du référentiel est signalé chaque nuit (NOM TROMPEUR).
15. **Modifier un élément homologué** : jamais directement, même pour un membre du Comité. On propose une nouvelle version dans la Bibliothèque
    (`À HOMOLOGUER – VERSION 2 de #id`), un autre membre l'homologue et archive l'ancienne. Une modification directe de la définition est détectée la nuit
    (DÉRIVE) et **annulée automatiquement** (retour à la version homologuée).
16. **Contrôle quotidien** (administrateur) : fiche incomplète, nom sans préfixe, auto-homologation, dépendance non homologuée, dérive, sortie du référentiel,
    noms trompeurs. Le résultat est lisible par tous dans le catalogue (commande `catalogue`).

## Mise à jour (six mois plus tard) : un Comité data par domaine
17. **Le référentiel est découpé par domaine de données.** Sous « ✅ Référentiel homologué » (66) :
    - « Transverse (multi-domaines) » (73) : les indicateurs qui croisent plusieurs domaines (ex. CA HT par ETP) ;
    - un dossier par domaine : Commercial (77), Finance (81), RH (85), Opérations (90), Immobilier (95, nouveau) ;
    - dans chacun, trois sous-collections : « Modèles – <domaine> », « Métriques – <domaine> », « Questions – <domaine> »
      (les tableaux de bord de référence vont dans Questions). Lance `collections` pour voir les identifiants.
    Le catalogue épinglé (question 171) indique pour chaque élément son **domaine** et ses **responsables**.
18. **Un comité par domaine**, géré dans l'annuaire (groupes LDAP `comite-data-<domaine>`) :
    Commercial : Claire Martin, Lucas Fournier ; Finance : Julien Petit ; RH : Marie Garcia ; Opérations : Nadia Lambert ;
    Immobilier : Thao Nguyen ; **Transverse** : Lucas Fournier, Marie Garcia.
    Chaque comité écrit dans son domaine et dans sa Bibliothèque (antichambre). Le Comité Transverse écrit partout.
19. **Quatre yeux** : l'auteur n'homologue jamais son propre travail. Dans un domaine à **un seul responsable**, c'est un membre du
    Comité Transverse qui homologue (le responsable propose dans la Bibliothèque de son domaine, puis le demande au Transverse).
20. **Un domaine ne s'appuie que sur lui-même ou sur le Transverse.** Une métrique Finance bâtie sur un modèle Commercial est signalée
    (DÉPENDANCE HORS DOMAINE) : soit on la range en Transverse, soit le domaine construit son propre modèle.
21. **Ranger au bon endroit** : un modèle dans Modèles, une métrique dans Métriques, une question ou un tableau de bord dans Questions.
    Les dossiers de domaine eux-mêmes sont réservés à l'administrateur (structure).
22. **RH : uniquement des agrégats** dans le référentiel (aucun nom, aucun matricule). Les candidats RH (Bibliothèque > RH) ne sont lisibles
    que par la Paie et les comités. Une métrique n'est utilisable que par ceux qui peuvent lire son modèle.
23. **Croiser deux domaines** se fait dans un modèle Transverse, sur une même connexion (vues agrégées de la vitrine, ex.
    `vitrine.effectifs_par_direction`) : Metabase ne joint pas deux connexions différentes.
24. **File d'attente** : tout candidat « À HOMOLOGUER » déposé dans la Bibliothèque de son domaine apparaît la nuit suivante dans le catalogue,
    statut « EN ATTENTE D'HOMOLOGATION », avec le nom des personnes qui peuvent l'homologuer (comité du domaine hors auteur, sinon Transverse).
25. Nouveaux responsables ou départs : l'annuaire fait foi ; la synchronisation de nuit ajoute ou retire les droits sans attendre une reconnexion.
