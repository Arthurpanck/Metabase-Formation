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
11. **Seul le Comité data** (Lucas Fournier, Marie Garcia) peut écrire dans le référentiel. Les autres ne peuvent ni y enregistrer ni y déplacer.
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
