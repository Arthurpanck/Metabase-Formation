| Test | Description | Attendu | Obtenu | Conforme |
|---|---|---|---|---|
| D01 | La référente propose un modèle candidat dans Bibliothèque > Commercial | 200 | 200 | oui |
| D02 | La référente propose une métrique candidate (sur le modèle) | 200 | 200 | oui |
| D03 | La référente enregistre directement dans le Référentiel homologué | 403 | 403 | oui |
| D04 | La référente déplace elle-même sa métrique dans le Référentiel | 403 | 403 | oui |
| D05 | Le Comité data homologue (déplace + préfixe ✅) le modèle et la métrique | 200/200 | 200/200 | oui |
| D06 | Un commercial (sans droit sur les tables) exécute la métrique homologuée | OK | [[30621800.0]] | oui |
| D07 | Il l'utilise dans sa question (découpage délégation + filtre offre) | OK | [['COM-NORD', 7663900.0]] | oui |
| D08 | Il enregistre cette question dans son atelier | 200 | 200 | oui |
| D09 | Il modifie / archive la métrique homologuée | 403/403 | 403/403 | oui |
| D10 | La référente auteure modifie sa métrique une fois homologuée | 403 | 403 | oui |
| D11 | Un responsable des opérations (autre direction) utilise la métrique commerciale | OK (référentiel commun) | [['COM-NORD', 15319800.0], ['COM-SUD', 15302000.0]] | oui |
| D12 | Le Comité publie une question et un tableau de bord de référence avec filtre « Délégation » | 200 | 200 | oui |
| D13 | Un commercial filtre le tableau de bord de référence sur COM-SUD | ≈ 15,3 M€ | 15302000.0 | oui |
| D14 | Le Comité épingle la métrique ; le commercial la voit épinglée | épinglée | ['✅ CA HT', '✅ TEST-D CA HT'] | oui |
| D15 | Un commercial duplique une question homologuée dans son atelier sous un nom « ✅ … » | possible (pas de verrou) | copie sur place 403 ; duplication dans l'atelier 200 | oui |
| D16 | Lucas (Comité ET référent) homologue sa propre métrique | techniquement possible | 200 | oui |
| D17 | Le contrôle détecte le faux « ✅ » rangé hors référentiel | NOM TROMPEUR | détecté | oui |
| D18 | Le contrôle détecte l'auto-homologation (auteur = homologateur) | AUTO-HOMOLOGATION | détecté | oui |
| D19 | Métrique homologuée enregistrée au catalogue, homologateur = Marie, sans alerte | OK / mgarcia | OK / mgarcia | oui |
| D20 | Un membre du Comité modifie la métrique homologuée sans décision : le chiffre change en silence | valeur différente | [[22965900.0]] | oui |
| D21 | Le contrôle détecte la dérive (métrique ET éléments qui en dépendent) | DÉRIVE | 2 alerte(s) | oui |
| D22 | Le contrôle restaure la révision homologuée (--restaurer) : le chiffre d'origine revient | [[30621800.0]] | [[30621800.0]] | oui |
| D23 | Modifier le MODÈLE source (même par un admin) fait dériver les métriques, questions et tableaux qui en dépendent | DÉRIVE en cascade | 5 éléments | oui |
| D24 | Restauration en cascade : modèle et métrique reviennent | [[30621800.0]] | [[30621800.0]] | oui |
| D25 | Mise à la corbeille d'une métrique homologuée : signalée « SORTI DU RÉFÉRENTIEL » | SORTI | détecté | oui |
| D26 | Un commercial consulte le catalogue (statuts de contrôle) dans la vitrine | OK | [['AUTO-HOMOLOGATION', 2], ['OK', 19], ['SORTI DU RÉFÉRENTIE | oui |
| D27 | La recherche Metabase trouve-t-elle les éléments préfixés « ✅ » ? | non (l'emoji est ignoré) | aucun résultat | oui |