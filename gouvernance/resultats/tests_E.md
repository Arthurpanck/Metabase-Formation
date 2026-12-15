| Test | Description | Attendu | Obtenu | Conforme |
|---|---|---|---|---|
| E01 | Claire (Comité Commercial) propose ; Lucas (Comité Commercial) homologue dans Métriques – Commercial | 200/200 | 200/200 | oui |
| E02 | Claire enregistre dans Métriques – Finance (autre domaine) | 403 | 403 | oui |
| E03 | Claire enregistre dans Métriques – Transverse | 403 | 403 | oui |
| E04 | Julien (Comité Finance) modifie / archive une métrique homologuée Commercial | 403/403 | 403/403 | oui |
| E05 | Julien, seul responsable Finance, propose PUIS homologue lui-même (les droits le permettent) | 200/200 | 200/200 | oui |
| E06 | Le contrôle signale l'auto-homologation du responsable unique | AUTO-HOMOLOGATION | AUTO-HOMOLOGATION | oui |
| E07 | Marie (Comité Transverse) réhomologue (quatre yeux d'un domaine à responsable unique) | OK | OK | oui |
| E08 | Le Comité Transverse peut écrire dans tous les domaines (ici Opérations) | 200 | 200 | oui |
| E09 | Julien promeut lui-même sa métrique Finance en Transverse | 403 | 403 | oui |
| E10 | Karim (consommateur) lit les métriques de tous les domaines, n'écrit nulle part | 200×5 / 403 | 200/200/200/200/200 / 403 | oui |
| E11 | Karim ne voit ni la Bibliothèque > RH ni le modèle de masse salariale qui y attend (fuite du tour C corrigée) | 403/403 | 403/403 | oui |
| E12 | Marie (Comité RH) propose une métrique RH agrégée ; Lucas (Transverse) homologue modèle et métrique | 200/200/200 | 200/200/200 | oui |
| E13 | Karim (sans aucun droit sur la connexion RH) exécute la métrique RH homologuée | OK (agrégat) | [[300]] | oui |
| E14 | Il la ventile par direction (le modèle agrégé est lisible : pas de donnée nominative exposée) | OK | [['COM', 100], ['FIN', 100], ['OPS', 100]] | oui |
| E15 | Croiser directement Ventes (connexion générale) et RH (connexion RH) dans une requête | impossible (2 connexions) | refusé | oui |
| E16 | Lucas crée un modèle transverse (vue agrégée des effectifs, même connexion) et la métrique « CA HT par ETP » ; Marie homologue | 200×4 | 200/200/200/200 | oui |
| E17 | Karim utilise la métrique transverse par direction | COM ≈ 306 218 €/ETP | [['COM', 306218.0], ['FIN', 0.0], ['OPS', 0.0]] | oui |
| E18 | Julien bâtit une métrique Finance sur le modèle Commercial : le contrôle signale la dépendance hors domaine | DÉPENDANCE HORS DOMAINE | AUTO-HOMOLOGATION ; DÉPENDANCE HORS DOMAINE Commercial | oui |
| E19 | Une question Commercial qui s'appuie sur une métrique Transverse est admise | OK | OK | oui |
| E20 | Une métrique rangée dans « Modèles – Commercial » est signalée | MAUVAIS RANGEMENT | AUTO-HOMOLOGATION ; MAUVAIS RANGEMENT | oui |
| E21 | Un comité enregistre directement dans le conteneur « Commercial » (structure réservée à l'admin) | 403 | 403 | oui |
| E22 | Avant la synchronisation de nuit, Claire (retirée du LDAP, session ouverte) homologue encore | 200 (fenêtre) | 200 | oui |
| E23 | Après la synchronisation de nuit : Claire perd l'écriture sans se reconnecter, et son homologation est signalée | 403 + NON HABILITÉ | 403 + HOMOLOGATEUR NON HABILITÉ | oui |
| E24 | Marie quitte le Transverse : ce qu'elle a homologué quand elle en avait le droit reste valide | OK | OK | oui |
| E25 | Retour dans le LDAP : droits rétablis à la synchronisation suivante, sans reconnexion | 200 | 200 | oui |
| E26 | Ajouter le domaine Immobilier : 1 entrée de configuration + 1 groupe LDAP, puis les 2 scripts | arborescence + droits | 7 s ; Thao écrit en Immobilier 200, pas en Opérations 403 | oui |
| E27 | Karim lit le catalogue par domaine (nombre d'éléments homologués par domaine) | OK | [['', 1], ['Commercial', 17], ['Finance', 5], ['Opérations', 1], ['RH' | oui |