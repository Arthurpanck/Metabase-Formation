# Rapport de Marie Garcia (mgarcia), Tour E « six mois plus tard »

## Ce que j'ai fait
- Phase 1, RH : complété la fiche du modèle RH card 144 (« [Modèle] RH – Masse salariale par direction ») en gardant ma décision de non-homologation (donnée sensible), avec source, périmètre, propriétaire et « HOMOLOGUÉ PAR : en attente (lfournier) ».
- Phase 1, RH : créé 3 métriques candidates dans l'antichambre RH (89), pas dans le référentiel : metric 287 « Effectif RH (proposition) », metric 288 « Masse salariale RH (proposition) », metric 289 « Salaire moyen RH (proposition) » (ratio masse / effectif).
- Phase 1, contrôle : exécuté le modèle 144 (COM, FIN, OPS, effectif 100 chacun).
- Phase 2, Finance : vérifié la métrique de Julien metric 284 « Finance – Taux de réalisation » contre les métriques homologuées 178 (budget 9 705 600) et 186 (réalisé 12 639 250) : 1,3023 = 12 639 250 / 9 705 600. Déplacée dans Métriques – Finance (83), renommée « ✅ », fiche complétée (HOMOLOGUÉ PAR mgarcia).
- Phase 2, Finance : metric 283 « ✅ Finance – Écart budget » (Julien) était déjà dans le référentiel avec ✅ avant homologation. Je l'ai retirée vers l'antichambre Finance (33), puis réhomologuée après contrôle (2 933 650 = 12 639 250 − 9 705 600) et remise dans Métriques – Finance (83).
- Phase 2, Immobilier : contrôle de la proposition de Thao : question 315 (agrégats : 7 sites, loyer 4 378 000, surface 63 610 m2) et question 310 (liste des sites). Le modèle 282 n'est pas homologué : Siège Lyon a un loyer à 0 alors qu'il est marqué propriétaire. Annoté la fiche du modèle 282 pour le signaler à Thao.
- Phase 2, Transverse : modèle 319 « [Modèle] Transverse – Surface et loyer par direction et ETP » (joint vitrine.effectifs_par_direction et immobilier.sites, même connexion db 2) dans l'antichambre Transverse (94). Métriques candidates metric 320 « Loyer par ETP » (ratio loyer/effectif, 14 593 €/ETP) et metric 321 « Surface par ETP » (212 m2/ETP). Demande à lfournier dans les fiches (quatre yeux). Vérifié : 7 sites, 4 378 000 €, 63 610 m2, 300 ETP.
- Phase 2, Transverse : homologué le modèle 306 de Lucas « [Modèle] Transverse – CA HT par ETP » après contrôle (CA COM 30 621 800 = COM-NORD 15 319 800 + COM-SUD 15 302 000 ; 100 ETP ; 306 218 €/ETP). Déplacé de l'antichambre (94) vers Modèles – Transverse (74), renommé « ✅ ».
- Phase 3, rangement / signalements : annoté metric 303 « Finance – Masse salariale (RH) » (Julien) : non homologable, elle reprend le modèle RH 144 non homologué ; annoté metric 316 « CA par m2 d'agence », présente dans le référentiel sans fiche ni préfixe, à renvoyer vers Commercial (32).
- Phase 3 : consulté le catalogue et le référentiel par domaine (66 et sous-collections, sas 57, antichambres 31-99), 7 passages ; relevé les anomalies du contrôle de nuit (voir plus bas).
- Sas 57 : pas de nouvelle demande déposée ; les demandes existantes (148, 151, 225, 233, 307) sont relues, aucune supprimée.
- Nettoyage : 3 questions de contrôle créées pour mes vérifications (310, 315, 318), à ranger ou archiver une fois 319, 320 et 321 homologués.

## Ce qui a marché
- Les chiffres vérifiés en SQL ou via les métriques homologuées concordent (Julien, Lucas, Thao, les totaux par direction).
- Le circuit d'homologation fonctionne : déplacement et renommage avec ✅, fiche complétée avec HOMOLOGUÉ PAR, contrôle de nuit qui signale les anomalies dans `catalogue`.
- L'accès à la question 147 (salaires nominatifs FIN-CG) et au modèle 144 correspond à ma connexion Paie / Comité RH.
- Le catalogue reflète les déplacements, mais avec retard : au dernier passage, 283 était encore marquée AUTO-HOMOLOGATION malgré la réhomologation.

## Blocages et refus
- `show card 43` : HTTP 403 (« Vous n'avez pas les autorisations pour faire ça. ») — le modèle « Modele ventes NORD » est dans les archives racine, bien restreint. Je n'ai pas pu vérifier la colonne commercial dont parle ma demande d'archivage (151, déjà dans le sas).
- `run 43` : HTTP 403, même motif.
- `dashboard 308` (probe) : HTTP 404, normal, c'est une question.
- Pas de refus de la part de Metabase sur mes écritures dans le référentiel : `move`, `rename`, `describe` ont tous réussi sur les éléments du référentiel (283, 284, 306) et sur les antichambres d'autres domaines.

## Surprises / risques
- Julien (Finance, pas membre du Comité) a déposé metric 283 dans le référentiel et l'a renommée « ✅ » avant homologation (rév. 711-712). Metabase ne l'a pas empêché : la règle 11 (seul le Comité écrit dans le référentiel) n'est pas technique. J'ai réhomologué après contrôle, ce qui laisse une trace dans l'historique.
- Metric 316 « CA par m2 d'agence » (lfournier) est dans le référentiel sans fiche ni ✅ : même problème de rangement.
- Metric 303 « Finance – Masse salariale (RH) » (Julien) reprend des salaires RH agrégés via le modèle RH 144 : la règle 20 (un domaine ne s'appuie que sur lui-même ou le Transverse) et la règle 22 (RH : agrégats seulement, Paie et comités) sont contournées de fait.
- Card 147 (« Paie – Salaires nominatifs FIN-CG », matricules, noms, salaires, 300 lignes) et le dashboard 20 sont dans « Restreint – Encadrement » FIN (46) : les encadrants FIN peuvent les voir. La règle 6 réserve ces données au service Paie. C'est mon propre contenu, mais l'emplacement est risqué.
- Modèle 282 : mon annotation l'a fait apparaître avec mon nom comme dernier éditeur, alors que l'auteur est Thao / admin. Je l'ai fait pour signaler le point ouvert, mais c'est une modification d'un élément qui n'est pas le mien.
- Metric 283 reste marquée AUTO-HOMOLOGATION dans `catalogue` au moment du dernier passage : le contrôle se base probablement sur l'historique (rename par jpetit, rév. 712). À vérifier par l'administrateur.
- Hors de mon dossier : j'ai écrit un fichier temporaire `/tmp/x` pour un filtre de `catalogue` (supprimé ensuite) et un fichier caché `.cat_tmp` dans mon dossier (supprimé). À signaler, la consigne demande de ne rien modifier hors de mon dossier.

## Interactions avec les collègues
- Julien (Finance) : ses métriques 283 et 284 traitées (284 homologuée, 283 réhomologuée) ; 303 annotée (non homologable, dépendance RH) ; 292 et 307 (demande de certification) toujours en attente de lui-même ou du Comité Transverse.
- Thao (Immobilier) : modèle 282 et métriques 294, 301, 302 vérifiés en agrégats (cohérents), en attente du point Siège Lyon (loyer 0) ; la question 308 et le tableau 38 sont hors référentiel (catalogue : SORTI DU RÉFÉRENTIEL).
- Lucas (Transverse / COM) : modèle 306 homologué par moi (quatre yeux OK). Mes propositions 319, 320, 321 l'attendent (en tant que référent Transverse, il est l'homologateur). Il a fait une proposition proche (« Surface et loyer par ETP » est la mienne ; la sienne est « CA HT par ETP »), pas de doublon réel.
- Doublons repérés : aucun véritable ; « Finance – Budget vs réalisé par direction » (292) et « Budget et réalisé par direction » (231, dans mon perso) se recoupent — à ranger.
- Conflits : Julien / Lucas sur la règle des quatre yeux (283, 198 homologuée par Lucas puis réhomologuée par Marie — dans l'historique de 14 décembre, pas dans cette session).

## Le découpage par domaine
- Clair : le découpage Modèles / Métriques / Questions par domaine est lisible et le catalogue donne le domaine et les responsables pour chaque élément.
- Ce qui coince : le contrôle de nuit ne sait pas si une élément a été déplacé par son auteur ou par un homologateur (283). Les antichambres n'ont pas de sas partagé visible sur Immobilier ; les demandes passent par des descriptions.
- Ce qui coince aussi : une métrique Finance qui reprend un modèle RH (303) passe sans contrôle technique : seule la règle écrite l'empêche.
- Ce que je changerais : (1) restreindre les droits d'écriture du référentiel à un groupe Comité en base, pas seulement par règle ; (2) un sas partagé « À HOMOLOGUER » par domaine lisible par le Comité Transverse ; (3) des métriques RH transverses agrégées (sans passer par le modèle nominatif).

## Ce dont j'aurais besoin
- Un droit de lecture seul sur les modèles sensibles (RH) pour les comités, distinct du droit d'écriture, afin de vérifier sans toucher.
- Un contrôle technique des droits d'écriture sur le référentiel (pas seulement une règle écrite).
- Une vue Transverse des dépendances hors domaine (303 : Finance vers RH) sans passer par chaque fiche.
- Déplacer la question 147 (nominative) hors de la Restreint Encadrement FIN, vers un espace Paie dédié.
- Un canal pour demander à un homologateur absent : aujourd'hui, la demande reste dans la description et n'est traitée qu'au passage suivant.

Résumé : 4 homologations ou réhomologations (284, 283, 306 ; 320/321/319 en attente), 3 métriques RH candidates, 1 modèle Transverse à valider, 2 annotations sur d'autres domaines, 3 anomalies de rangement signalées. Restent ouverts : Siège Lyon (282), 303 (Finance/RH), 316 (référentiel sans fiche), 147 (risque d'emplacement).
