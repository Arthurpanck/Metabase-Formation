| Test | Description | Attendu | Obtenu | Conforme |
|---|---|---|---|---|
| T00 | Synchro LDAP du nouveau groupe Encadrement COM à la connexion | Encadrement COM | ['All Users', 'Dir COM', 'Encadrement COM'] | oui |
| T01 | Ancienne collection de service déplacée sous Archives : encore accessible au service ? | 403 (hérite d'Archives) | 403 can_write=None | oui |
| T02 | Carte d'une collection mise à la corbeille (Examples) : encore modifiable ? | lecture seule ou 403 | 403 can_write=None | oui |
| T03 | Tables interrogeables par un commercial | vitrine uniquement | ['2:vitrine'] | oui |
| T04 | SQL natif pour un commercial | refusé | 403 | oui |
| T05 | Référente data (SQL natif) lit rh.salaries via la connexion générale | erreur de droit Postgres | failed | oui |
| T06 | Gestionnaire paie lit rh.salaries via la connexion RH | OK | completed | oui |
| T07 | Contrôleur de gestion sur la connexion RH | refusé | 403 | oui |
| T08 | Référente publie un modèle SQL dans la Bibliothèque | 200 | 200 | oui |
| T09 | Commercial (sans droit sur commercial.*) exécute le modèle | OK | completed | oui |
| T10 | kbenali construit une question graphique SUR le modèle (somme par délégation) | OK | completed | oui |
| T11 | jpetit construit une question graphique SUR le modèle (somme par délégation) | OK | completed | oui |
| T12 | tnguyen construit une question graphique SUR le modèle (somme par délégation) | OK | completed | oui |
| T13 | Commercial enregistre sa question sur le modèle dans l'atelier de son service | 200 | 200 | oui |
| T14 | Commercial modifie le modèle certifié | 403 | 403 | oui |
| T15 | Commercial enregistre dans la collection officielle de sa délégation | 403 | 403 | oui |
| T16 | kbenali ouvre le tableau de bord « Restreint – Encadrement » de COM-NORD | 403 | 403 | oui |
| T17 | sleroy ouvre le tableau de bord « Restreint – Encadrement » de COM-NORD | 200 | 200 | oui |
| T18 | lfournier ouvre le tableau de bord « Restreint – Encadrement » de COM-NORD | 403 | 403 | oui |
| T19 | Le tableau de bord restreint apparaît-il dans la recherche d'un commercial ? | non | [] | oui |
| T20 | Carte restreinte insérée dans un tableau de bord officiel : un commercial voit-il les données ? | non | 403 403 | oui |
| T21 | Dans l'atelier du service, une collègue met à la corbeille le brouillon d'un autre | possible (Curate partagé) | 200 | oui |
| T22 | La collègue voit la corbeille | oui (éléments de ses collections Curate) | 200 (collection 1) | oui |
| T23 | Commercial lit la collection personnelle de la référente | 403 | 403 | oui |
| T24 | Partage public activé par défaut ? | à désactiver | None | oui |
| T25 | Commercial crée un lien public | 403 | 403 | oui |
| T26 | L'admin voit les collections personnelles de tous | oui | oui | oui |
| T27 | Contrôleur de gestion trouve le modèle commercial certifié | 200 | 200 | oui |