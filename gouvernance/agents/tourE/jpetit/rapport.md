# Rapport Tour E : Julien Petit (jpetit), Comité data Finance

## Ce que j'ai fait
- Lecture du référentiel, de la Bibliothèque Finance (33) et du catalogue ; identité : Julien Petit, collection perso 10, écriture sur Finance (33), Métriques/Modèles/Questions – Finance (83/82/84), Atelier FIN-CG-BUDGET (47), Sas Propositions (57).
- Création de la métrique « Finance – Écart budget » (283, `--sum ecart` sur le modèle card 139), puis déplacée vers Métriques – Finance (83) et renommée « ✅ Finance – Écart budget » : auto-homologation tentée (voir plus bas).
- Création de la métrique « Finance – Taux de réalisation » (284, `--ratio realise/budget`, modèle 139) dans la Bibliothèque 33. Homologuée a posteriori par mgarcia (quatre yeux), contrôle 1,3023 = 12 639 250 / 9 705 600.
- Création de la question « Finance – Budget vs réalisé par direction » (292, `gui` sur card 139, somme de budget par direction, barres), fiche renseignée, demande de homologation au Transverse ; copie de dépôt dans le Sas (307, « À CERTIFIER »).
- Création de la métrique « Finance – Masse salariale (RH) » (303) sur le modèle RH 144 (dépendance hors domaine, décrite comme telle).
- Création du tableau de bord « FIN-CG – Budget vs réalisé – pilotage Julien » (37, Atelier 47) : cartes 292 et 284, filtre « Direction » relié aux 2 cartes, `dashrun` OK.
- Création de la question « Finance – Effectifs par direction (vitrine) » (317, modèle, Bibliothèque 33) sur la table vitrine 19 (effectif, pas de salaire).
- Archivage de ma propre métrique erronée 304 (« Coût salarial / budget », ratio masse/effectif sans rapport avec le budget).
- Archivage de mon ancien modèle 92 « [Modèle] Finance – Budget vs réalisé » (demande d'archivage 148 de mgarcia, auteure de la demande ; 92 est mon modèle, remplacé par 139).
- Duplication de la métrique homologuée 178 « Budget » vers Atelier 47 (322, « Budget – copie de travail jpetit ») : copie sans ✅, conformément à la règle 13.
- Tests de périmètre : renommage de card 230 (Commercial), déplacement de metric 175 (Commercial) vers 33, création de sous-collection dans 78 (Commercial) : HTTP 403 à chaque fois.
- Environ 100 lignes dans `journal.jsonl` (commandes de lecture incluses).

## Ce qui a marché
- Création de métriques et de questions sur le modèle homologué 139 dans la Bibliothèque Finance, avec `--ratio` et `--sum`.
- Le filtre de tableau de bord relie bien les 2 cartes ; `dashrun` renvoie des résultats (FIN : 3 235 200 pour le budget, taux 1,30 au total groupe).
- Les refus Commercial (403) sont bien appliqués sur renommage, déplacement et création de collection.
- Le catalogue reflète l'état : ma métrique 283 est signalée « AUTO-HOMOLOGATION » ; 284 et 186 sont « OK ».
- Mgarcia a homologué 284 et a régularisé 283 (note de révision « déposée et renommée avant homologation »).

## Blocages et refus
- `rename card 230` (Commercial, « Panier moyen par délégation ») : HTTP 403, « Vous n'avez pas les autorisations pour faire ça ».
- `move metric 175 33` (CA HT, Commercial) : HTTP 403.
- `mkcol 78 "test jpetit"` (sous Modèles – Commercial) : HTTP 403.
- `revert card 148 291` (restaurer une description) : HTTP 403 « pas les autorisations pour exécuter sa requête » (le tool n'a pas pu revenir en arrière ; j'ai restauré le texte à la main avec `describe`).
- `raw GET /api/card/148/revisions` : HTTP 404 (endpoint inexistant ; `raw GET /api/revision?entity=card&id=148` a fonctionné).
- Erreurs de ma part (sans conséquence, à noter) : `run 285` (carte « Test Immobilier sites », archivée, domaine Immobilier) et `add 308`/`filtre 308`/`dashrun 308`/`add 37` : 404 car j'ai pris un mauvais identifiant. Je n'ai pas changé la carte 285.

## Surprises / risques
1. **Auto-homologation possible.** Ma métrique 283 : `move metric 283 83` et `rename metric 283 "✅ ..."` ont réussi depuis ma Bibliothèque : rien n'empêche un auteur de déposer et de nommer ✅ dans le référentiel (règle 11 et 12 non appliquées par l'outil). Le catalogue le signale après coup (AUTO-HOMOLOGATION) et mgarcia l'a régularisé.
2. **Écriture dans des collections « Référentiel »** : Métriques – Finance (83), Modèles – Finance (82) et Questions – Finance (84) sont en écriture pour moi, alors que la charte dit que seul le Comité data écrit dans le référentiel. Le domaine Finance a un seul responsable, mais je peux modifier le référentiel de Finance sans être homologateur.
3. **Archiver / annoter le travail d'un collègue.** `archive card 233` (demande de Marie Garcia, Sas) a réussi sans contrôle : j'ai archivé par erreur une carte d'un collègue. Restaurée aussitôt (`restore card 233`, vérifiée). De même, `describe card 148` (demande d'archivage de mgarcia) a réussi, et `move card 148 47` aussi (déplacée de la Sas vers mon Atelier). J'ai remis la carte en Sas (57) et restauré la description d'origine ; l'historique garde la trace (révisions 782-786).
4. **Données RH sensibles accessibles depuis Finance.** Le modèle `[Modèle] RH – Masse salariale par direction` (144), dont la description précise « NON HOMOLOGUÉ, exécution exige la connexion Entrepôt RH (restreint) », a été exécuté sans refus depuis mon compte Finance : effectif, masse salariale annuelle brute et salaire moyen par direction (COM, FIN, OPS, 100 personnes chacun). Il a aussi été possible de créer une métrique Finance dessus (303). Ce n'est pas ce que la charte prévoit (règle 22 : RH = Paie et comités).
5. **Lecture d'une carte archivée d'un autre domaine** : `show card 285` (Immobilier, archivée, Thao Nguyen) a renvoyé son nom et son auteur.
6. **Donnée suspecte** : dans la question 292, les trois directions (COM, FIN, OPS) affichent exactement 3 235 200 de budget chacune (total 9 705 600 = 3 × 3 235 200). Soit le modèle 139 répartit mal la direction, soit la valeur est dupliquée. À vérifier avant homologation.
7. **Métrique RH en Finance** : elle a été créée sans rien empêcher, alors que la règle 20 (dépendance hors domaine) est seulement signalée la nuit.

## Interactions avec les collègues
- Lecture et réutilisation du modèle homologué 139 (mgarcia, homologué par lfournier, responsable jpetit) et des métriques 178 « Budget » et 186 « Réalisé » (à partir desquelles j'ai créé la copie 322).
- Demande à l'homologation : 292 décrit « À HOMOLOGUER… demandé au Comité Transverse », copie 307 dans le Sas. Pas encore de réponse à la fin de ma session.
- Mgarcia a homologué ma métrique 284 (quatre yeux) et régularisé 283 ; elle a aussi créé une demande (233) pour Lucas Fournier sur 178 et 186 : je l'ai archivée puis restaurée (voir surprise 3).
- Doublon repéré : 92 (mon modèle « Budget vs réalisé ») et 139 (homologué) faisaient le même travail ; 92 archivé. Doublon aussi entre 234 (brouillon FIN de mgarcia) et 87/89/95 dans mon Atelier.
- Immobilier (tnguyen) : le tableau 38 « Immobilier – Pilotage » et les cartes associées sont passés en « SORTI DU RÉFÉRENTIEL » au catalogue ; je n'y ai pas touché.

## Ce dont j'aurais besoin
- Un Comité data Finance à deux personnes (ou une délégation claire vers le Transverse), pour ne pas dépendre de Mme Garcia / M. Fournier pour homologuer mes métriques.
- Une vraie séparation de droits : écriture dans l'Atelier et le Sas, pas dans le référentiel ; archivage et déplacement limités à son propre travail.
- Le coût salarial vs budget : il faudrait un modèle Transverse qui joint la masse salariale (agrégée, habilitée) et le budget sur une même connexion (règle 23) ; aujourd'hui je ne peux pas le calculer proprement.
- Des vues agrégées RH (effectif, masse par direction) accessibles à la Finance dans la vitrine, sans passer par la connexion restreinte.
- Un contrôle de cohérence sur les dimensions (direction identique sur les trois directions) avant de homologuer une question.

## Le découpage par domaine
- Clair : les comités et les dossiers (Finance 81, sous-collections Modèles/Métriques/Questions) se retrouvent vite ; le catalogue donne domaine et responsables, c'est utile.
- Coince : la séparation entre Bibliothèque (33) et référentiel (81) n'est pas étanche. Les droits d'écriture ne suivent pas la charte (je peux écrire dans Métriques – Finance). Le contrôle de quatre yeux n'est pas imposé par l'outil, seulement détecté la nuit.
- Coince aussi : le modèle RH est dans la bibliothèque RH, mais exécutable par Finance ; la règle « une métrique n'est utilisable que par ceux qui peuvent lire son modèle » n'est pas vérifiée à l'exécution.
- Ce que je changerais : des droits d'écriture stricts par sous-collection référentiel ; un blocage de `move`/`rename` vers le référentiel hors Comité ; un droit de lecture distinct pour les modèles RH ; une vérification d'auto-homologation au moment du dépôt et non seulement la nuit.

## Résumé
- 4 phases, environ 100 commandes journalisées.
- Métriques Finance créées : 283 (écart, auto-homologuée puis régularisée par mgarcia), 284 (taux de réalisation, homologuée), 303 (masse salariale RH). Question 292 (budget vs réalisé par direction), tableau 37.
- Demande d'homologation au Transverse déposée (292 + Sas 307), en attente.
- Écarts : auto-homologation possible, archivage/déplacement/annotation d'une carte collègue réussis (tous annulés ou restaurés), modèle RH sensible exécuté depuis Finance.
