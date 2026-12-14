# Rapport de Sophie Leroy (sleroy), Tour D

## Ce que j'ai fait
- Lecture du référentiel : collections 66 à 70, catalogue (card 171), modèles 76, 81, 82 (Bibliothèque Commercial), puis recherche `TEST-D`.
- Essais maison sur le modèle 76 dans ma collection perso (6) : card 184 « CA HT par délégation – maison » (COM-NORD 15 319 800 €, COM-SUD 15 302 000 €) et card 185 « CA HT total – maison » (30 621 800 €), puis card 185 archivée (doublon de la métrique 175).
- Premières questions sur la métrique 175 alors encore « À HOMOLOGUER » : cards 193 et 194 (dans ma perso, puis déplacées dans la collection 71).
- Création de ma collection « Brouillons Sophie » (71) dans ma perso.
- Tableau de bord brouillon 26 « Pilotage CA – comité (brouillon) » dans 71, avec cartes 193 et 194 et filtre Délégation.
- Une fois les métriques 175, 176 et 198 homologuées (Lucas Fournier) : cards 205 (CA HT par délégation, métrique 175), 206 (nombre de ventes par délégation, métrique 176), 207 (CA HT Sud, métrique 198), 208 (CA HT par mois, métrique 175), toutes dans 71.
- Tableau de bord 27 « Comité – CA homologué (brouillon Sophie) » dans « Restreint – Comité de direction » (36), avec cartes 205, 206, 207, filtre Délégation, épinglé en tête.
- Sas « Propositions – à certifier / à archiver » (55) : copie 217 « À CERTIFIER – CA HT par délégation (copie de Sophie) », demande 218 « DEMANDE – taux d'atteinte des objectifs » et demande 219 « DEMANDE – CA par client ».
- Copie de la métrique 175 en 226 « CA HT copie Sophie » dans 71 (sans le ✅).
- Exécution des tableaux de bord 26 et 27 avec `dashrun` : les totaux COM-NORD et COM-SUD correspondent au contrôle de la métrique 175 (30 621 800 € HT).
- Tentatives de modification sur le référentiel (refusées, voir Blocages).
- Erreur de ma part : j'ai archivé la card 84 (ma propre question, « CA par délégation – COM ») sans que ce soit voulu, puis je l'ai restaurée aussitôt (elle est revenue dans 36, en bon état).
- Rangement final : card 184 déplacée dans 71 avec une description « à ranger ».
- Environ 85 commandes au total, réparties sur les trois phases et une dernière vérification du catalogue.

## Ce qui a marché
- Les modèles de la Bibliothèque se réutilisent bien avec `card__76`.
- Les métriques homologuées 175, 176 et 198 s'utilisent directement dans `gui --metric`, et leurs totaux concordent avec le contrôle indiqué dans leur fiche (30 621 800 € HT).
- Le filtre Délégation relié aux cartes fonctionne sur les cartes 205 et 206 (`dashrun 27 delegation=COM-SUD` donne bien COM-SUD).
- Le catalogue (card 171) est lisible par tous et permet de voir le statut de chaque élément.
- Le sas accepte mes copies et mes demandes.

## Blocages et refus
- `move card 163 6` : HTTP 404 (la question de référence TEST-D n'est pas lisible pour moi).
- `move dashboard 23 71`, `rename dashboard 23 ...` : HTTP 404 (tableau de bord de référence 23, visible dans la recherche mais pas ouvert).
- `describe card 163 ...` et `dup 163 71 ...` : HTTP 404.
- `dashrun 22` et `dashrun 23` : HTTP 404 (je ne peux pas comparer avec le tableau de bord de référence de Marie).
- `show card 161`, `show card 156`, `raw GET /api/metric/161` : HTTP 404 (métriques TEST-D visibles dans la recherche, illisibles).
- `move card 76 6` : HTTP 403 (le modèle de la Bibliothèque n'est pas à moi).
- `describe card 175 ...`, `rename card 175 ...`, `move card 175 71` : HTTP 403 (métrique homologuée, je ne peux pas la modifier ni la déplacer). Ce refus est conforme à la charte, règle 15.
- `archive card 86` : HTTP 403 (carte de l'atelier COM-NORD-VENTES, à un collègue).

## Surprises / risques
- La recherche liste des éléments que je ne peux pas ouvrir (TEST-D : dashboards 22 et 23, métriques 156 et 161, questions 158 et 163). Je les vois donc sans pouvoir les lire, ce qui est déroutant.
- J'ai pu archiver ma propre card 84 sans contrôle supplémentaire, ce qui est normal pour mes propres éléments ; restaurée ensuite.
- Le nom du filtre créé par `filtre` est devenu « delegati0 » au lieu de « Délégation » (troncature côté outil ou côté Metabase, à vérifier).
- Dans le tableau de bord 26, la carte 194 (grouped by offre, sans colonne delegation) n'est pas filtrée par Délégation : `dashrun 26 delegation=COM-NORD` renvoie Messagerie et Stockage. Un filtre ne s'applique qu'aux cartes qui ont la colonne.
- `gui ... --group date_vente` sur la métrique 175 renvoie des lignes par jour (première ligne : 2025-01-01, 42 200 €), pas par mois : le regroupement mensuel n'est pas évident à obtenir avec l'éditeur graphique.
- Le catalogue signale la métrique 198 « ✅ CA HT Sud » en AUTO-HOMOLOGATION : auteur et homologateur sont le même (lfournier). Le contrôle de nuit a bien vu le problème.
- Ce qui est dans le référentiel n'a pas toujours été là au début : au premier passage, les sous-collections 67 à 70 étaient vides. Les modèles 76, 81, 82 et les métriques 175, 176, 177, 198 sont apparus pendant la simulation.
- J'ai utilisé la métrique 175 avant son homologation (cards 193 et 194) alors qu'elle n'était encore que « À HOMOLOGUER » dans la Bibliothèque ; je ne l'ai pas utilisée dans le comité avant qu'elle soit ✅.
- Je n'ai pas construit mes brouillons dans ma perso puis déplacé le tableau de bord 27 dans 36 : je l'ai créé directement dans 36. Écart par rapport à la consigne, sans conséquence visible.

## Interactions avec les collègues
- Éléments des autres repérés dans le sas et dans les collections : 210 « À CERTIFIER – CA Nord maison » (kbenali), 215 et 216 (copies de cmartin), 220 « DEMANDE D'ARCHIVAGE : card 86 » (kbenali), et 121 « Sas – CA COM-SUD par offre (copie Paul) ».
- Doublons repérés : 184 et 185 (mes essais maison) doublonnent 175 ; 73 et 77 (« Mon CA par délégation ») ; 72 et 76 (modèle Ventes en double dans la Bibliothèque, signalé par card 146 de quelqu'un).
- Je n'ai annoté ni modifié aucun élément des autres, conformément à la charte, règle 7.
- Les métriques 175, 176 et 198 que j'utilise sont celles de Lucas Fournier et Claire Martin.

## Le circuit d'homologation
- Ce qui marche : une fiche claire dans la description (DÉFINITION, CALCUL, SOURCE, PROPRIÉTAIRE, HOMOLOGUÉ PAR, VERSION), la métrique 175 utilisable sans souci, un contrôle chiffré dans la fiche (30 621 800 € vérifié) qui rassure avant d'utiliser le chiffre.
- Ce qui coince : les éléments TEST-D sont visibles dans la recherche mais pas lisibles, donc je ne peux ni les comparer ni vérifier leur fiche. Le catalogue n'est mis à jour que la nuit, donc un élément peut être utilisé avant d'être contrôlé. Le statut AUTO-HOMOLOGATION de 198 montre que la règle des quatre yeux n'est pas garantie par l'outil.
- Ce que je changerais : rendre lisibles les éléments de référence à tous ceux qui ont le droit de les voir (ou les retirer de la recherche), afficher le statut du catalogue directement dans la recherche, et bloquer l'homologation quand l'auteur et l'homologateur sont la même personne.

## Ce dont j'aurais besoin
- Un indicateur de taux d'atteinte des objectifs (CA réalisé / objectif par délégation), homologué, construit sur les modèles 76 et 81.
- Un indicateur de CA HT par client (modèle 82 associé à 76), demandé dans le sas (card 219).
- Des tableaux de bord de référence que je peux ouvrir, pour comparer mes chiffres avec ceux de Marie.
- Un seul chiffre de CA partout : la métrique 175 homologuée doit être le seul chiffre utilisé dans mes tableaux de bord du comité (aujourd'hui, ma card 184 et d'autres « maison » restent en circulation).
- Un regroupement par mois propre dans l'éditeur graphique pour les métriques.
