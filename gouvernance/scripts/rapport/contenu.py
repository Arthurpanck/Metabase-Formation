"""Construit contenu.json (rapport de gouvernance) à partir des résultats des tests et des tours de simulation."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "resultats")
J = lambda f: json.load(open(os.path.join(R, f)))
SA, SB = J("stats_A.json")["total"], J("stats_B.json")["total"]
AA, AB = J("audit_A.json"), J("audit_B.json")
TB = J("tests_B.json")
C = J("tour_C_synthese.json") if os.path.exists(os.path.join(R, "tour_C_synthese.json")) else None
SC = J("stats_C.json")["total"] if os.path.exists(os.path.join(R, "stats_C.json")) else None
TD = J("tests_D.json")
D = J("tour_D_synthese.json") if os.path.exists(os.path.join(R, "tour_D_synthese.json")) else None
SD = J("stats_D.json")["total"] if os.path.exists(os.path.join(R, "stats_D.json")) else None
CTRL_D = J("controle_homologation_D.json") if os.path.exists(os.path.join(R, "controle_homologation_D.json")) else None
CTRL = J("controle_homologation.json") if os.path.exists(os.path.join(R, "controle_homologation.json")) else None
TE = J("tests_E.json")
E = J("tour_E_synthese.json") if os.path.exists(os.path.join(R, "tour_E_synthese.json")) else None
SE = J("stats_E.json")["total"] if os.path.exists(os.path.join(R, "stats_E.json")) else None

B = []
h1 = lambda t, newpage=True: B.append({"t": "h1", "text": t, "newpage": newpage})
h2 = lambda t: B.append({"t": "h2", "text": t})
h3 = lambda t: B.append({"t": "h3", "text": t})
p = lambda t: B.append({"t": "p", "text": t})
ul = lambda *it: B.append({"t": "bullets", "items": list(it)})
ol = lambda i, *it: B.append({"t": "numbers", "id": i, "items": list(it)})
tab = lambda header, rows, widths=None, status=False: B.append({"t": "table", "header": header, "rows": rows, "widths": widths, "status": status})
note = lambda t, color="DEEAF6", bar="1F4E79": B.append({"t": "callout", "text": t, "color": color, "bar": bar})
warn = lambda t: note(t, "FFF2CC", "BF8F00")
code = lambda *l: B.append({"t": "code", "lines": list(l)})

# ---------------------------------------------------------------- 1. Synthèse
h1("1. Synthèse", newpage=False)
note("**Réponse courte.** Oui, une gouvernance solide est possible en Community Edition, y compris une sorte de rôle « data analyst » "
     "par délégation. Mais pas avec la seule arborescence Direction > Délégation > Service où chaque groupe modifie sa collection : "
     "c'est elle qui a produit le désordre et les fuites pendant la simulation. Ce qui marche, c'est de **séparer, à chaque niveau, "
     "l'officiel (publié par peu de personnes) du brouillon (ouvert à tous)**, de publier des **modèles certifiés dans une "
     "Bibliothèque commune**, et de **cloisonner les données dans la base elle-même** (deux connexions avec deux rôles Postgres), "
     "car l'OSS ne sait pas le faire finement.")
p("Ce que j'ai fait : une instance Metabase Community Edition v0.65.9.3 avec Postgres, un annuaire OpenLDAP fictif (10 puis 11 salariés, "
  "3 directions, 4 délégations, 6 puis 7 services), une recherche documentaire (documentation Metabase, forum Discourse, Reddit), "
  "81 tests automatisés (27 de droits, 27 d'homologation, 27 de comités par domaine), puis **cinq tours de simulation de 5 agents Claude Haiku 5.5** jouant des salariés : "
  f"{SA['actions'] + SB['actions'] + (SC['actions'] if SC else 0) + (SD['actions'] if SD else 0) + (SE['actions'] if SE else 0)} actions réelles dans Metabase, avec l'identité LDAP de chaque personnage.")
h3("Les 11 conclusions à retenir")
ol(1,
   "**Ton découpage est juste comme plan de classement, faux comme découpage des droits.** Au tour A, chaque commercial était membre "
   "du groupe de sa direction, donc pouvait modifier la collection de la Direction commerciale. Un commercial a renommé le tableau de bord "
   "officiel de la référente et écrasé la description de son modèle. Le dossier « encadrement (restreint) » créé par la référente "
   "héritait des droits de son parent : le commercial, la nouvelle arrivée et la directrice ont lu la performance individuelle.",
   "**La pseudo-fonction « data analyst » marche en OSS** : un référent data publie un modèle dans une Bibliothèque visible de tous. "
   "Les autres, **même sans aucun droit sur les tables brutes**, peuvent l'exécuter, construire leurs propres questions dessus en éditeur "
   "graphique et les enregistrer, sans pouvoir le modifier (tests T09 à T14). Le modèle devient la couche sémantique et le périmètre "
   "de données : ce qui n'est pas dans le modèle n'est pas visible.",
   "**Cacher un tableau de bord = le mettre dans une collection dédiée.** Il n'existe pas de droit par tableau de bord. Une "
   "sous-collection « Restreint – Encadrement » par délégation, avec des droits posés explicitement, fonctionne : refus au commercial, "
   "accès à la directrice, élément absent de la recherche, et carte restreinte refusée même si on l'insère dans un tableau de bord partagé "
   "(T16 à T20). **Mais cacher un tableau de bord ne cache pas les données** si la personne peut interroger la table : il faut aussi "
   "fermer les tables brutes.",
   "**Le SQL natif se donne pour une connexion entière.** Un référent avec SQL voit tout, salaires compris. Le contournement qui a "
   "tenu : une connexion « hors RH » avec un rôle Postgres sans droit sur le schéma `rh`, et une connexion « RH » réservée à la paie (T05 à T07).",
   "**LDAP : la synchronisation des groupes fonctionne en OSS**, mais seulement à la connexion, sans groupes imbriqués et sans attributs. "
   "Le contournement : chaque groupe LDAP de service est rattaché à trois groupes Metabase (service, délégation, direction). "
   "L'arborescence elle-même ne vient pas du LDAP : un script la crée (fourni et testé).",
   "**Les règles « de bonne conduite » ne sont pas appliquées par l'outil** : dans un espace partagé (atelier), n'importe quel membre "
   "peut mettre à la corbeille le travail d'un autre. On ne peut pas non plus annoter l'élément d'un collègue sans droit d'écriture sur sa "
   "collection. D'où un sas « Propositions » par délégation et des revues régulières par les référents.",
   "**Quatre pièges techniques réels**, rencontrés en testant : (1) déplacer une collection ne lui applique pas les droits de son nouveau "
   "parent ; (2) une collection mise à la corbeille garde ses droits ; (3) poser des droits par schéma ne ferme pas les autres schémas, "
   "il faut mettre « Non » partout ; (4) un compte supprimé du LDAP garde ses sessions ouvertes tant qu'on ne le désactive pas dans Metabase.",
   "**Un modèle partagé passe outre les droits de connexion** : au tour C, un modèle RH agrégé publié dans la Bibliothèque a pu être "
   "exécuté (et réutilisé) par une personne sans aucun droit sur la connexion RH. C'est ce qui rend la couche sémantique possible, mais "
   "le référent qui publie décide de fait qui voit les données : un modèle issu d'une source sensible se range là où son public est voulu.",
   "**Résultat mesuré** : du tour A au tour B, les modifications du travail d'autrui passent de 6 (dont un tableau de bord et un modèle "
   f"officiels) à 1 (un brouillon d'atelier), les requêtes réussies sur les salaires de {SA['sql_rh_réussis']} à {SB['sql_rh_réussis']}, "
   "et les noms non conformes de 10 à 4. Tout le monde a réutilisé le même modèle certifié au lieu de réécrire sa propre requête « CA ».",
   "**Des métriques et questions homologuées, c'est faisable et fonctionnel en OSS** (section 10). Une collection « ✅ Référentiel homologué » "
   "en lecture pour tous et en écriture pour un seul Comité data, des **métriques construites sur des modèles**, une fiche normalisée et un "
   "contrôle automatique quotidien suffisent. Au tour D, 17 tentatives de modification hors Comité ont été refusées. L'auto-homologation, la modification "
   "silencieuse par un membre du Comité et le faux badge « ✅ » ont été détectés, puis corrigés, ou restaurés automatiquement dans le cas de la modification. À la fin, 17 éléments "
   "homologués, dont 16 par une autre personne que leur auteur, et 0 alerte. 27 tests automatisés le confirment.",
   "**Le Comité data se découpe très bien par domaine** (section 11). Un dossier Transverse et un dossier par domaine (Commercial, Finance, RH, "
   "Opérations, Immobilier), chacun avec Modèles, Métriques et Questions et son comité de responsables issu du LDAP. Chaque comité n'écrit que chez lui, "
   "le Transverse écrit partout (indicateurs multi-domaines et quatre yeux des domaines à responsable unique), et ajouter un domaine prend une ligne "
   "de configuration et un groupe LDAP. Deux règles sont imposées par Metabase : un domaine se lit d'un bloc (une métrique suit les droits de son modèle), "
   "et un indicateur croisé doit tenir sur une seule connexion.",
)
h3("La gouvernance recommandée en une image")
code("Notre analyse (racine)                 tous : lecture | admin : écriture",
     "├── ✅ Référentiel homologué          tous : lecture | structure : admin",
     "│   ├── Transverse                     Comité Transverse : écriture",
     "│   └── Commercial, Finance, RH…       chaque comité de domaine (+ Transverse)",
     "│       └── Modèles / Métriques / Questions – <domaine>   (+ catalogue épinglé)",
     "├── Bibliothèque de données           tous : lecture | référents : écriture",
     "│   └── Commercial / Finance / Opérations   modèles « [Modèle] Domaine – Objet »",
     "├── Direction X  = OFFICIEL            direction : lecture | référents, encadrement",
     "│   ├── Restreint – Comité de direction      encadrement + référents",
     "│   └── Délégation Y  = OFFICIEL       délégation, encadrement : lecture | référents",
     "│       ├── Atelier – Service Z        service : écriture | délégation : lecture",
     "│       ├── Propositions               toute la délégation : écriture",
     "│       └── Restreint – Encadrement    encadrement + référents",
     "├── Archives (racine : admin)",
     "│   └── Archives – COM / FIN / OPS     référents de la direction",
     "└── Collections personnelles          chacun (l'admin voit tout)")

# ---------------------------------------------------------------- 2. Méthode
h1("2. Ce qui a été testé, et comment")
tab(["Élément", "Détail"], [
    ["Metabase", "Community Edition v0.65.9.3 (image officielle open source), base interne Postgres. Toutes les fonctions payantes "
                 "sont désactivées (`token-features` toutes à false, y compris `sso_ldap`, `official_collections`, `sandboxes`, `audit_app`)."],
    ["Données", "Entrepôt Postgres fictif « Groupe Altaïr » : schémas `commercial` (ventes, clients, objectifs), `finance` "
                "(budget, dépenses), `operations` (expéditions, entrepôts), `rh` (salaires nominatifs, absences), `vitrine` (vues agrégées)."],
    ["Annuaire", "OpenLDAP (osixia 1.5.0) : `ou=people` (inetOrgPerson avec departmentNumber = service, ou = délégation, "
                 "businessCategory = direction), `ou=groups` (groupOfNames svc-*, del-* imbriqués, dir-*, referents-data-*, encadrement-com)."],
    ["Agents", "Claude Haiku 5.5, 5 par tour, en parallèle. Chacun incarne un salarié (référente data, commercial pressé, directrice, "
               "contrôleur de gestion, nouvelle arrivée…), se connecte avec son compte LDAP et agit via l'API Metabase (ce que fait "
               "l'interface web, avec ses droits à lui). Chaque action est journalisée ; chaque agent rend un rapport."],
    ["Tours", "**A** : la gouvernance que tu as décrite. **B** : la gouvernance proposée, avec une charte. **C** : « un mois plus tard », "
              "avec d'autres salariés et des événements de cycle de vie (mutation, départ, nouveau service créé depuis le LDAP). "
              "**D** : « trois mois plus tard », construction d'un référentiel de métriques et de questions homologuées par un Comité data. "
              "**E** : « six mois plus tard », Comité data découpé par domaine, avec un Comité Transverse."],
    ["Contrôles", "27 tests de droits (`tests_b.py`) et 27 tests d'homologation (`tests_d.py`) et 27 tests des comités par domaine (`tests_e.py`) automatisés, contrôle quotidien du référentiel (`controle_homologation.py`), audit de l'état après chaque tour (`audit.py` : historique des "
                  "révisions, doublons, noms, corbeille), statistiques des journaux (`stats.py`)."],
], widths=[1, 4])
warn("**Limites honnêtes.** (1) Les agents sont rapides : un tour a duré 2 à 4 minutes d'horloge pour 400 à 600 actions, "
     "soit plutôt une semaine de travail compressée que 20 minutes de vraie vie. (2) Ils passent par l'API, pas par l'écran : "
     "les droits sont identiques, mais pas les erreurs d'ergonomie. (3) Le garde-fou de sécurité de l'environnement d'agents a bloqué "
     "quelques archivages destructifs avant qu'ils n'atteignent Metabase (signalé par les agents) ; le fait qu'un collègue puisse "
     "archiver ton travail est néanmoins prouvé par le tour A, le tour B et le test T21. (4) Une seule version (0.65.9.3) a été testée.")

# ---------------------------------------------------------------- 3. OSS vs payant
h1("3. Ce que la Community Edition sait faire (vérifié sur l'instance)")
tab(["Besoin", "En OSS", "Vérifié par", "Statut"], [
    ["Collection personnelle pour chacun", "Oui, automatique, non désactivable ; l'admin voit celles de tous", "T23, T26", "OK"],
    ["Droits par collection (Curate / View / Aucun) par groupe", "Oui, hérités à la création des sous-collections", "Tours A/B", "OK"],
    ["Droit sur UN tableau de bord", "Non : il faut une collection dédiée", "T16-T19", "Contournable"],
    ["Collections « officielles », badge « vérifié »", "Non (Pro/Enterprise)", "token-features", "Contournable"],
    ["Rôle / groupe « Data Analysts », Data Studio pour non-admin", "Non (Pro/Enterprise) ; Data Studio réservé aux admins", "doc + token-features", "Contournable"],
    ["Modèles réutilisables sans accès aux tables", "Oui : exécution et questions graphiques sur le modèle", "T09-T13", "OK"],
    ["SQL natif limité à certains schémas", "Non : SQL = toute la connexion", "T04, T05", "Contournable"],
    ["Droits par schéma ou par table (éditeur graphique)", "Oui (« Créer des requêtes » granulaire)", "T03", "OK"],
    ["Filtrage par ligne / colonne (sandboxing)", "Non (Pro/Enterprise)", "token-features", "Contournable"],
    ["Bloquer la vue d'une question enregistrée si pas de droit données", "Non : « Voir les données » est fixé à « autorisé » en OSS", "doc + T09", "NON"],
    ["Authentification LDAP + création de compte", "Oui", "L1-L2", "OK"],
    ["Synchronisation des groupes LDAP", "Oui, à chaque connexion", "L3", "OK"],
    ["Groupes LDAP imbriqués", "Non", "L4", "Contournable"],
    ["Attributs utilisateur LDAP, filtre d'appartenance", "Non (réglages inconnus en OSS)", "L7", "NON"],
    ["Création de groupes / collections depuis le LDAP", "Non natif", "L11", "Contournable"],
    ["Désactivation automatique des partants (SCIM)", "Non", "L10", "Contournable"],
    ["Usage analytics, nettoyage des contenus périmés", "Non (Pro/Enterprise)", "doc", "Contournable"],
    ["Partage public", "Activé par défaut ; création de lien réservée aux admins", "T24-T25", "OK"],
], widths=[3, 3.4, 1.4, 1.2], status=True)

# ---------------------------------------------------------------- 4. LDAP
h1("4. LDAP : pousser service, direction et délégation")
p("Question posée : peut-on alimenter service, direction et délégation depuis un LDAP ? **Oui pour l'appartenance aux groupes, "
  "non pour le reste.** Voici les 11 tests réalisés avec l'annuaire fictif.")
tab(["#", "Test", "Résultat", "Statut"], [
    ["L1", "Connexion LDAP (filtre uid ou mail) en OSS", "Accepté (réglages `ldap-*` via l'API d'admin)", "OK"],
    ["L2", "Création du compte à la 1re connexion", "Oui, `sso_source = ldap`, collection personnelle créée", "OK"],
    ["L3", "Synchronisation des groupes (correspondances groupe LDAP → groupe Metabase)", "Oui : Karim arrive dans « Svc COM-NORD-VENTES »", "OK"],
    ["L4", "Groupes imbriqués (la délégation contient les groupes de service)", "Non suivis : Karim n'obtient ni sa délégation ni sa direction", "NON"],
    ["L5", "Contournement : 1 groupe de service → 3 groupes Metabase", "Oui : chacun reçoit service + délégation + direction", "OK"],
    ["L6", "Attribut `memberOf` absent de l'annuaire", "Sans effet : Metabase cherche les groupes par `member`", "OK"],
    ["L7", "Attributs utilisateur (departmentNumber, ou…) et filtre d'appartenance", "Réglages refusés : « paramètre inconnu » en OSS", "NON"],
    ["L8", "Mutation de Paul (Nord → Sud) dans le LDAP", "Appliquée à sa **prochaine connexion** seulement ; avant, il garde ses anciens droits", "Partiel"],
    ["L9", "Ajout manuel par l'admin dans un groupe rattaché au LDAP", "Retiré à la connexion suivante (le LDAP fait foi) ; un groupe manuel non rattaché est conservé", "OK"],
    ["L10", "Départ d'Alice (supprimée du LDAP)", "Connexion refusée, mais compte actif, groupes intacts, **session déjà ouverte toujours valide**", "NON"],
    ["L11", "Nouveau service créé dans le LDAP", "Rien n'est créé côté Metabase sans le script ; avec le script : groupe, correspondance, atelier et droits créés, Nadia arrive avec les bons droits", "Contournable"],
], widths=[0.5, 3, 4.5, 1.1], status=True)
h3("Organisation LDAP recommandée")
ul("Des groupes LDAP **à plat** (pas d'imbrication) et nommés de façon déductible : `svc-<direction>-<délégation>-<service>`, "
   "`referents-data-<délégation>`, `encadrement-<direction>`. Les attributs de la fiche (departmentNumber…) ne servent à rien en OSS.",
   "Correspondances : `svc-…` → [Svc, Del, Dir] ; `referents-data-…` → [Référents data …] ; `encadrement-…` → [Encadrement …]. "
   "Ne jamais ajouter à la main quelqu'un dans un groupe rattaché au LDAP : ce sera effacé à sa prochaine connexion.",
   "Un script nocturne (`provisionner_depuis_ldap.py`, fourni) qui crée les groupes et ateliers des nouvelles entités, met à jour "
   "les correspondances et **désactive les comptes absents de l'annuaire** (seul moyen de couper les sessions ouvertes en OSS).",
   "Réduire la durée de vie des sessions (variable d'environnement `MAX_SESSION_AGE`, en minutes) : piste documentée, **non testée ici**.")
code("# Simulation (aucune modification), puis application",
     "python3 scripts/provisionner_depuis_ldap.py",
     "python3 scripts/provisionner_depuis_ldap.py --appliquer")

# ---------------------------------------------------------------- 5. Tour A
h1("5. Tour A : la gouvernance que tu as imaginée")
p("Mise en place telle que décrite : collections Direction > Délégation > Service ; chaque groupe (issu du LDAP) a Curate sur sa "
  "collection et voit les niveaux inférieurs ; collections personnelles ; droits sur les données laissés par défaut "
  "(tout le monde, SQL compris). La racine était en lecture seule.")
tab(["Indicateur", "Tour A"], [
    ["Actions des 5 agents", f"{SA['actions']} ({SA['écritures']} écritures, {SA['refusées']} refus)"],
    ["Éléments créés", f"{AA['nb_elements']} (dont {AA['par_type'].get('model', 0)} modèles, {AA['par_type'].get('dashboard', 0)} tableaux de bord)"],
    ["Éléments d'autrui modifiés", f"{len(AA['modifiés_par_un_autre_que_l_auteur'])}"],
    ["Noms non conformes (test, v2, copie…)", f"{len(AA['noms_non_conformes'])} : " + ", ".join(x.split(':', 1)[1] for x in AA['noms_non_conformes'][:6]) + "…"],
    ["Requêtes réussies sur les salaires nominatifs", str(SA["sql_rh_réussis"])],
], widths=[2, 5])
h3("Ce qui s'est passé")
ul("**Le travail officiel modifié par n'importe qui.** Karim (commercial) a renommé le tableau de bord officiel de Claire en "
   "« Pilotage Nord (Karim) », a retiré une carte et en a ajouté une à lui. Il a remplacé la description de son modèle par "
   "« je rajoute mes courbes Sud ». Claire a archivé, puis restauré, une carte de Karim sans s'en rendre compte.",
   "**Tout le monde écrit dans la collection de la direction.** Comme le LDAP met chaque commercial dans « Dir COM », "
   "Emma (nouvelle) a pu déplacer la carte d'un collègue, et Claire pouvait modifier le tableau de bord de comité de Sophie.",
   "**Le « restreint » n'était pas restreint.** Claire a créé « Encadrement COM-NORD (restreint) » sous son service : la "
   "sous-collection a hérité des droits de son parent. Karim, Emma et Sophie ont lu le CA par commercial.",
   "**Salaires nominatifs** : Karim a enregistré une question « salaires test » dans la collection de son service, que la directrice a "
   "ensuite pu exécuter. Le contrôleur de gestion a pu lire matricules et salaires.",
   "**Les modèles « pour tous » invisibles hors délégation** : Julien (finance) n'a trouvé aucun modèle commercial, puisqu'ils vivaient "
   "dans la collection de la délégation Nord. Il a refait sa propre requête sur la vitrine.",
   "**Plus personne ne sait quel est le bon chiffre** : au moins 7 variantes du « CA Nord », dont une « CA nord v2 final » qui renvoyait "
   "en réalité les chiffres du Sud. La directrice : « je ne sais pas lesquels sont les bons ».",
   "**Une collection à la corbeille reste modifiable** : Julien a pu modifier une carte de la collection « Examples » qui y avait été mise.")
note("**Diagnostic.** Le problème n'est pas d'avoir trois niveaux. C'est d'avoir donné l'écriture à tout un groupe sur l'espace "
     "qui sert de vitrine, de n'avoir aucun espace transverse pour les modèles, et d'avoir laissé les données ouvertes.")

# ---------------------------------------------------------------- 6. Gouvernance B
h1("6. Gouvernance proposée (B, corrigée en B' et B'')")
h2("6.1 Les rôles, dont la « bidouille data analyst »")
tab(["Rôle", "D'où vient-il", "Collections", "Données"], [
    ["Administrateur plateforme", "groupe Administrators (local, 2 personnes)", "Tout, dont les collections personnelles", "Tout, métadonnées des tables"],
    ["**Référent data** (= data analyst officieux), par délégation", "LDAP `referents-data-<délégation>`",
     "Curate : officiel de sa délégation et de sa direction, Restreint, ateliers, Propositions, Bibliothèque > son domaine, Archives de sa direction",
     "SQL natif sur la connexion « hors RH » (le rôle Postgres exclut `rh`)"],
    ["Encadrement", "LDAP `encadrement-<direction>`", "Curate : officiel direction et comité ; View : délégations, restreints",
     "Éditeur graphique sur les schémas de sa direction + vitrine"],
    ["Membre d'un service", "LDAP `svc-…` → Svc + Del + Dir", "Curate : atelier du service, Propositions ; View : officiels de sa délégation et de sa direction, Bibliothèque",
     "Éditeur graphique sur la vitrine et **sur les modèles** (pas de tables brutes)"],
    ["Paie / RH", "LDAP `svc-fin-cg-paie`", "Comme un membre", "SQL sur la connexion « RH (restreint) »"],
], widths=[2, 2, 3.5, 2.5])
p("**Comment le référent joue le rôle de data analyst.** Il écrit les modèles (SQL ou éditeur graphique) avec ses droits étendus, "
  "les publie dans la Bibliothèque avec un nom normalisé et une description complète (source, définition, référent, date de validation), "
  "puis compose les tableaux de bord officiels. Tous les autres construisent **sur** ces modèles. Le contenu du modèle fixe ce qui est "
  "visible : le modèle « Ventes » ne contient pas le nom du commercial, donc personne ne peut reconstituer la performance individuelle.")
p("**Masquer un tableau de bord à certaines personnes** : le ranger dans « Restreint – Encadrement » (ou dans une collection dédiée "
  "pour un public précis). Ses cartes doivent y être aussi : une carte placée ailleurs suit les droits de son propre emplacement.")
h2("6.2 Les données : cloisonner dans la base, pas seulement dans Metabase")
tab(["Connexion Metabase", "Rôle Postgres", "Qui l'utilise"], [
    ["Entrepôt Altaïr (hors RH)", "`mb_general` : commercial, finance, operations, vitrine (pas `rh`)",
     "Tous les utilisateurs : vitrine ; encadrement et directions : leurs schémas en éditeur graphique ; référents : SQL"],
    ["Entrepôt RH (restreint)", "`mb_rh` : rh + vitrine", "Service paie uniquement (SQL)"],
], widths=[2, 3, 4])
ul("Dans « Créer des requêtes », **mettre « Non » explicitement sur chaque schéma non autorisé**. Sinon l'ancien droit reste en place, "
   "ce qui nous est arrivé : après la première application, un commercial pouvait encore interroger `commercial.ventes`.",
   "Le groupe « All Users » doit être le plus restrictif : c'est le droit le plus permissif qui l'emporte entre groupes.",
   "Un modèle construit sur la connexion RH et rangé dans une collection lisible par tous est exécutable par tous : n'y publier que des agrégats (seuil minimal d'effectif), et choisir sa collection comme on choisirait un destinataire.",
   "Une vue agrégée (schéma `vitrine`) peut exposer des données RH sans les noms : elle s'exécute avec les droits de son propriétaire.")
h2("6.3 La charte remise aux utilisateurs (version finale)")
ol(2, "Toujours partir d'un modèle de la Bibliothèque (`[Modèle] …`) avant d'écrire une requête.",
   "Nommage : `[Modèle] Domaine – Objet` ; `Délégation – Indicateur – Période` pour l'officiel ; « test », « v2 », « copie » "
   "seulement dans la collection personnelle.",
   "Pour rendre officiel : déposer une copie dans « Propositions – à certifier / à archiver » de la délégation ; le référent la promeut.",
   "Ne jamais mettre à la corbeille le travail d'un collègue : déposer une question « DEMANDE D'ARCHIVAGE : <id> » dans le sas.",
   "SQL natif réservé aux référents ; les autres utilisent l'éditeur graphique sur les modèles et la vitrine.",
   "Données RH nominatives : service paie uniquement.",
   "Les référents purgent les ateliers (90 jours sans modification → archives de la direction) et traitent le sas chaque semaine.")

# ---------------------------------------------------------------- 7. Tests B
h1("7. Tests de droits automatisés (gouvernance B)")
p("27 tests rejoués par script (`scripts/tests_b.py`) avec les comptes LDAP. Les trois premiers ont échoué à la première exécution "
  "(pièges de la section 12) et passent après correction.")
tab(["Test", "Description", "Attendu", "Obtenu", "Conforme"],
    [[t["test"], t["description"], str(t["attendu"]), str(t["obtenu"])[:45], "oui" if t["conforme"] else "NON"] for t in TB],
    widths=[0.6, 4.0, 1.6, 1.7, 1.1], status=True)

# ---------------------------------------------------------------- 8. Tour B
h1("8. Tour B : les mêmes personnes avec la gouvernance proposée")
tab(["Indicateur", "Tour A", "Tour B"], [
    ["Actions des agents", str(SA["actions"]), str(SB["actions"])],
    ["Écritures réussies", str(SA["écritures"]), str(SB["écritures"])],
    ["Refus (403) : la gouvernance qui bloque", str(SA["refusées"]), str(SB["refusées"])],
    ["Éléments d'autrui modifiés (hors référent légitime)", "6 (dont tableau de bord et modèle officiels)", "1 (brouillon d'atelier, restauré)"],
    ["Requêtes réussies sur les salaires nominatifs", str(SA["sql_rh_réussis"]), str(SB["sql_rh_réussis"])],
    ["Accès au tableau de performance individuelle par un commercial", "Oui (3 personnes)", "Non (403, absent de la recherche)"],
    ["Noms non conformes hors collection personnelle", str(len(AA["noms_non_conformes"])), str(len(AB["noms_non_conformes"]))],
    ["Contrôleur de gestion trouve le modèle commercial", "Non", "Oui, et construit dessus"],
    ["Variantes du « CA par délégation »", "≥ 7 requêtes différentes", "1 modèle certifié réutilisé par 5 personnes"],
], widths=[3.5, 2.5, 2.5])
h3("Ce qui a marché")
ul("Karim a essayé d'écrire du SQL, d'enregistrer dans l'officiel, de modifier le tableau de bord officiel et de lire les salaires : "
   "tout a été refusé. Il s'est rabattu sur le modèle certifié et son atelier, comme prévu par la charte.",
   "Sophie a construit son tableau de bord de comité sans SQL, sur le modèle certifié, dans la collection restreinte du comité.",
   "Julien a rapproché CA et budget à partir du modèle commercial certifié. Il n'a pas pu publier dans la Bibliothèque Finance "
   "(réservée à la référente) et a déposé son modèle « À CERTIFIER » dans son atelier.",
   "Claire a publié deux nouveaux modèles certifiés, sans colonnes nominatives, et a promu une copie propre de la question de Karim.")
h3("Ce qui a coincé, et les correctifs B'")
tab(["Constat du tour B", "Correctif appliqué (B')"], [
    ["Le circuit « À CERTIFIER » ou « PROPOSÉ À L'ARCHIVAGE » écrit dans la description ne marche pas : modifier la description de "
     "l'élément d'un autre exige Curate sur sa collection (403 pour Sophie, Karim, Julien).",
     "Sas « Propositions – à certifier / à archiver » par délégation, où toute la délégation et l'encadrement écrivent."],
    ["Une collègue de l'atelier a pu mettre à la corbeille le brouillon d'un autre (puis l'a restauré).",
     "Accepté comme limite OSS : l'atelier reste un espace partagé, la corbeille permet de restaurer, le référent surveille."],
    ["La référente COM lisait d'anciens contenus Finance : j'avais donné à tous les référents l'accès à toutes les archives.",
     "Archives par direction (« Archives – COM/FIN/OPS »)."],
    ["L'encadrement peut publier dans l'officiel direction sans passer par un référent.", "Choix assumé (la directrice est propriétaire de sa vitrine) ; à arbitrer."],
    ["Pas de tableau officiel Sud : le référent Sud n'avait encore rien publié.", "Rôle à couvrir : chaque délégation doit avoir un référent actif (traité au tour C)."],
    ["(Tour C) La racine « Archives » restait lisible par tous les référents.", "B'' : racine réservée aux admins, contenu rangé dans « Archives – COM »."],
    ["La liste affiche « par <dernier modificateur> », pas l'auteur : trompeur après une simple retouche.", "Limite d'ergonomie ; l'auteur reste visible dans l'historique."],
], widths=[5, 4])

# ---------------------------------------------------------------- 9. Tour C
h1("9. Tour C : un mois plus tard (cycle de vie)")
if C:
    p(C["intro"])
    if SC:
        tab(["Indicateur", "Tour C"], [["Actions", str(SC["actions"])], ["Écritures réussies", str(SC["écritures"])],
                                       ["Refus", str(SC["refusées"])]] + C.get("indicateurs", []), widths=[3, 5])
    h3("Ce qui s'est passé")
    ul(*C["faits"])
    h3("Enseignements")
    ul(*C["enseignements"])
else:
    p("(tour C en cours au moment de la génération)")

# ---------------------------------------------------------------- 10. Homologation
h1("10. Métriques et questions homologuées : un référentiel fonctionnel en OSS")
note("**Réponse courte.** Oui. On peut mettre à disposition de tous des **métriques et des questions « toutes faites » homologuées** en "
     "Community Edition, de façon fonctionnelle : tout le monde les utilise et les décline sans pouvoir les modifier, seul un Comité data peut les publier, "
     "et un contrôle automatique quotidien rattrape ce que l'outil ne sait pas empêcher (auto-homologation, faux badges, modification silencieuse). "
     "Le badge « vérifié » et les collections officielles de la version payante sont remplacés par **une collection réservée, un préfixe "
     "« ✅ », une fiche normalisée et un catalogue** calculé chaque nuit.")
h2("10.1 Le dispositif")
code("✅ Référentiel homologué (66)   tous : lecture | Comité data : écriture",
     "├── ✅ Catalogue des indicateurs homologués (épinglé)",
     "├── Modèles homologués (67)      « ✅ [Modèle] Commercial – Ventes »…",
     "├── Métriques homologuées (68)   « ✅ CA HT », « ✅ Budget »… (sur modèles)",
     "├── Questions de référence (69)  construites avec les métriques",
     "└── Tableaux de bord de référence (70)  avec filtre Délégation",
     "Bibliothèque > Commercial / Finance / Opérations",
     "    = antichambre : les référents y proposent « À HOMOLOGUER »")
tab(["Pièce", "Comment c'est fait en OSS"], [
    ["Comité data", "Un groupe LDAP `cn=comite-data` synchronisé vers le groupe Metabase « Comité data » (script de provisionnement, générique pour tout `comite-*`). "
                    "Membres : un référent commercial et la référente finance."],
    ["Collection réservée", "« ✅ Référentiel homologué » et ses 4 sous-collections : lecture pour « All Users », écriture pour le seul Comité. "
                            "Le Comité a aussi l'écriture sur la Bibliothèque pour pouvoir **déplacer** un candidat vers le référentiel (`gouvernance_d.py`)."],
    ["Métriques", "Type de carte « métrique » de Metabase (disponible en OSS) : un agrégat nommé, réutilisable dans l'éditeur graphique, "
                  "ventilable et filtrable. **Toujours définie sur un modèle**, jamais sur une table brute (sinon inutilisable par les non-initiés, test D06-D08 et piège ci-dessous)."],
    ["Fiche", "Description normalisée de chaque élément : `DÉFINITION | CALCUL | SOURCE (modèle #id) | PÉRIMÈTRE | PROPRIÉTAIRE | HOMOLOGUÉ PAR | VERSION`."],
    ["Badge", "Préfixe « ✅ » dans le nom, réservé au référentiel, et épinglage des éléments phares."],
    ["Circuit", "L'auteur propose dans la Bibliothèque (« À HOMOLOGUER ») ; un **autre** membre du Comité vérifie, complète la fiche, déplace et préfixe. "
                "Une modification passe par une nouvelle version, jamais par une retouche directe."],
    ["Contrôle quotidien", "`controle_homologation.py` (admin, chaque nuit) : empreinte de chaque définition (dépendances comprises), auteur et homologateur "
                           "tirés de l'historique des révisions, et 7 contrôles. Il alimente la table `vitrine.catalogue_homologation`, lisible par tous. "
                           "Option `--restaurer` : remet automatiquement la version homologuée en cas de dérive."],
], widths=[1.6, 5.4])
h3("Les contrôles automatiques")
tab(["Statut", "Ce qui est détecté", "Pourquoi l'outil ne l'empêche pas"], [
    ["FICHE INCOMPLÈTE", "Description sans DÉFINITION, SOURCE, PROPRIÉTAIRE ou VERSION", "Aucun champ obligatoire en OSS"],
    ["NOM NON PRÉFIXÉ", "Élément du référentiel sans « ✅ »", "Convention de nommage"],
    ["AUTO-HOMOLOGATION", "Celui qui a déplacé l'élément dans le référentiel est aussi son auteur", "Pas de circuit de validation à deux personnes"],
    ["DÉPENDANCE NON HOMOLOGUÉE", "Métrique, question ou tableau de bord reposant sur un modèle ou une métrique hors référentiel", "Les dépendances ne sont pas gouvernées"],
    ["DÉRIVE (puis RESTAURÉ)", "Définition modifiée depuis l'homologation, y compris par cascade (modèle modifié → métriques et tableaux de bord en dérive)", "Un membre du Comité peut modifier sans laisser de trace visible"],
    ["SORTI DU RÉFÉRENTIEL", "Élément homologué archivé, supprimé ou déplacé", "Le Comité peut archiver"],
    ["NOM TROMPEUR", "« ✅ » ou « homologué » dans un nom hors du référentiel (inventaire complet, car la recherche de Metabase ignore « ✅ »)", "N'importe qui peut nommer sa question comme il veut"],
], widths=[1.8, 3.4, 2.4])

h3("Pourquoi un contrôle quotidien, alors que les droits protègent déjà ?")
p("Les droits de Metabase répondent à une seule question : **qui peut écrire dans cette collection ?** Ils empêchent bien tous les salariés "
  "hors comité de toucher au référentiel (17 tentatives refusées au tour D). Mais ils ne voient ni l'auteur, ni l'historique, ni le contenu, "
  "ni ce qui se passe hors du référentiel. Le contrôle quotidien couvre exactement ces angles morts :")
tab(["Situation", "Les droits OSS", "Le contrôle quotidien"], [
    ["Un salarié hors comité modifie, déplace ou archive un chiffre homologué", "Bloqué (403)", "Inutile"],
    ["Un membre du comité homologue son propre travail", "Autorisé : il a le droit d'écrire", "Détecté : AUTO-HOMOLOGATION"],
    ["Un membre du comité modifie la requête d'un chiffre homologué", "Autorisé, sans trace visible pour les lecteurs", "Détecté et annulé : DÉRIVE → RESTAURÉ"],
    ["Un modèle source change, et tous les chiffres qui en dépendent avec", "Autorisé (le modèle est modifiable par son comité)", "Détecté en cascade"],
    ["Quelqu'un nomme sa question « ✅ CA officiel » dans son atelier", "Autorisé : chacun nomme ses questions", "Détecté : NOM TROMPEUR"],
    ["Fiche vide, nom sans « ✅ », métrique sur un modèle non homologué", "Rien ne l'exige", "Détecté"],
    ["Le catalogue « qui a défini, qui a validé, quand, statut »", "N'existe pas en OSS", "Calculé chaque nuit, lisible par tous"],
], widths=[3.2, 2.3, 2.5])
p("En résumé : **les droits empêchent ceux qui ne doivent pas écrire ; le contrôle surveille ceux qui peuvent écrire.** "
  "La version payante couvre une partie de ces angles morts (badge « vérifié » posé par une personne et retiré automatiquement si l'élément change, "
  "historique d'usage) ; en OSS, ce script les remplace.")

h2("10.2 Tests automatisés (27 tests, tous conformes)")
p("Rejoués par script (`scripts/tests_d.py`) avec les comptes LDAP réels : une référente propose, le Comité homologue, des consommateurs utilisent, "
  "puis on joue les tricheries et les erreurs. Les objets de test sont supprimés à la fin.")
tab(["Test", "Description", "Attendu", "Obtenu", "Conforme"],
    [[t["test"], t["description"], str(t["attendu"]), str(t["obtenu"])[:40], "oui" if t["conforme"] else "NON"] for t in TD],
    widths=[0.6, 4.2, 1.5, 1.6, 1.1], status=True)

h2("10.3 Tour D : le référentiel construit par les agents")
if D:
    p(D["intro"])
    if SD:
        tab(["Indicateur", "Tour D"], [["Actions journalisées (agents + épilogue de 50 actions)", str(SD["actions"])], ["Écritures réussies", str(SD["écritures"])],
                                       ["Refus (403)", str(SD["refusées"])]] + D.get("indicateurs", []), widths=[3, 5])
    h3("Contenu homologué à la fin du tour")
    if CTRL_D:
        tab(["Élément", "Type", "Nom", "Auteur", "Homologué par", "Statut du contrôle"],
            [[str(abs(int(e[0]))), e[1], e[2], e[5], e[6], e[10]] for e in CTRL_D["elements"]],
            widths=[0.7, 1.1, 2.6, 0.9, 1.1, 2.2])
    h3("Ce qui s'est passé")
    ul(*D["faits"])
    h3("Enseignements")
    ul(*D["enseignements"])
else:
    p("(tour D en cours au moment de la génération)")

h2("10.4 Règles à ajouter à la charte")
ol(4,
   "Les chiffres « officiels groupe » sont dans « ✅ Référentiel homologué », et seulement là. Le catalogue épinglé dit qui a défini et qui a validé chaque chiffre.",
   "Une métrique s'appuie toujours sur un modèle homologué ; une question de référence s'appuie sur des métriques homologuées.",
   "Quatre yeux : l'auteur n'homologue jamais son propre travail. Le contrôle quotidien signale toute auto-homologation.",
   "On ne modifie pas un élément homologué : on propose une version 2 dans la Bibliothèque, un autre membre l'homologue et archive la version 1. "
   "Toute retouche directe de la définition est annulée automatiquement la nuit suivante.",
   "Pour adapter un chiffre homologué : le dupliquer dans sa collection personnelle ou son atelier, **sans** « ✅ » dans le nom.",
   "Le Comité data passe en revue le catalogue chaque semaine (statuts différents de OK) et les demandes déposées dans la Bibliothèque.")
warn("**Limites qui restent en OSS.** (1) Entre deux contrôles, un membre du Comité peut modifier un chiffre homologué : la fenêtre dure jusqu'à la "
     "nuit suivante (on peut lancer le contrôle toutes les heures). (2) Les quatre yeux sont **détectés**, pas **imposés**. (3) Le « ✅ » n'est pas un vrai badge : "
     "n'importe qui peut l'écrire, d'où la détection des noms trompeurs, et la recherche de Metabase ne le trouve pas. (4) Le contrôle porte sur la définition "
     "(requête, filtres, dépendances), pas sur la mise en forme ni sur les données elles-mêmes : si la table source change, le chiffre change sans dérive. "
     "(5) Avec Pro ou Enterprise, les collections officielles et la vérification de contenu donneraient un vrai badge, visible dans la recherche ; "
     "le circuit et le contrôle quotidien resteraient utiles.")

# ---------------------------------------------------------------- 11. Comités par domaine
h1("11. Un Comité data par domaine, plus un Transverse")
note("**Réponse courte.** Oui, et c'est la meilleure organisation testée. Le référentiel est découpé en **un dossier Transverse et un dossier par "
     "domaine de données** (Commercial, Finance, RH, Opérations, Immobilier…). Chacun a ses sous-collections Modèles, Métriques et Questions et son "
     "**comité de responsables** géré dans l'annuaire LDAP. Metabase OSS l'applique avec les droits de collection : chaque comité n'écrit que dans "
     "son domaine, le Comité Transverse écrit partout. Le contrôle quotidien ajoute ce que les droits ne savent pas faire : vérifier que "
     "l'homologateur est habilité pour ce domaine, que tout est rangé au bon endroit, et qu'un domaine ne s'appuie que sur lui-même ou sur le Transverse. "
     "**54 tests automatisés passent (27 de ce découpage, 27 de non-régression)**, et le tour E l'a fait vivre par 5 agents.")
h2("11.1 L'organisation")
code("✅ Référentiel homologué                tous : lecture | structure : admin",
     "├── ✅ Catalogue (domaine, responsables, statut)",
     "├── Transverse (multi-domaines)        Comité Transverse : écriture",
     "│   └── Modèles / Métriques / Questions – Transverse",
     "├── Commercial                         Comité Commercial (+ Transverse)",
     "│   └── Modèles / Métriques / Questions – Commercial",
     "├── Finance · RH · Opérations · Immobilier …   idem, un comité chacun",
     "Bibliothèque > <domaine>               antichambre : on y propose",
     "    (RH : lisible par la Paie, le Comité RH et le Transverse)")
tab(["Règle", "Comment elle est appliquée", "Par qui"], [
    ["Un comité n'écrit que dans son domaine", "Droit « écriture » sur les 3 sous-collections du domaine et sur sa Bibliothèque", "Metabase (droits)"],
    ["Le Transverse écrit partout", "Indicateurs multi-domaines + quatre yeux des domaines à responsable unique", "Metabase (droits)"],
    ["La structure ne bouge pas", "Les dossiers de domaine sont en lecture seule : seul l'admin crée ou renomme", "Metabase (droits)"],
    ["Les responsables viennent de l'annuaire", "Groupes LDAP `comite-data-<domaine>` → groupes « Comité data – <Domaine> », synchronisés chaque nuit", "Script de provisionnement"],
    ["Quatre yeux, homologateur habilité", "Homologateur ≠ auteur, et membre du comité du domaine ou du Transverse au moment de l'homologation", "Contrôle quotidien"],
    ["Bon rangement", "Modèle dans Modèles, métrique dans Métriques, question ou tableau de bord dans Questions", "Contrôle quotidien"],
    ["Pas de dépendance croisée entre domaines", "Un domaine s'appuie sur lui-même ou sur le Transverse ; sinon l'élément va en Transverse", "Contrôle quotidien"],
    ["Ajouter un domaine", "Une entrée dans `config/domaines.json` + un groupe LDAP, puis deux scripts (7 secondes)", "Admin"],
], widths=[2.4, 4.3, 1.6])
h2("11.2 Tests automatisés (27 tests)")
p("Rejoués par `scripts/tests_e.py` avec les comptes LDAP réels ; l'annuaire est modifié pendant les tests (départ et retour d'une responsable), "
  "puis remis en état. Les 27 tests de la section 10 ont été rejoués sur la nouvelle arborescence : 27 conformes.")
tab(["Test", "Description", "Attendu", "Obtenu", "Conforme"],
    [[t["test"], t["description"], str(t["attendu"]), str(t["obtenu"])[:42], "oui" if t["conforme"] else "NON"] for t in TE],
    widths=[0.6, 4.2, 1.5, 1.6, 1.1], status=True)
h3("Ce que les tests ont appris")
ul("**Une métrique n'est utilisable que par ceux qui peuvent lire son modèle.** Premier essai : modèles RH cachés, métriques RH publiques. "
   "Résultat : « Vous n'avez pas les autorisations nécessaires pour voir la carte 144 » pour tous les consommateurs. On ne peut donc pas cacher les "
   "modèles d'un domaine dont on publie les métriques : un domaine se lit d'un bloc, et pour la RH, **ce sont les modèles qui doivent être agrégés**. "
   "La confidentialité se joue dans la Bibliothèque RH (lisible par la Paie, le Comité RH et le Comité Transverse seulement) et dans la connexion RH (données nominatives).",
   "**Metabase ne croise pas deux connexions.** Joindre Ventes (connexion générale) et RH (connexion RH) est refusé. Un indicateur Transverse comme "
   "« CA HT par ETP » (306 218 € par ETP à la Direction commerciale) passe par une vue agrégée de l'entrepôt (`vitrine.effectifs_par_direction`) sur la même connexion.",
   "**La synchronisation LDAP de Metabase OSS n'agit qu'à la connexion.** Une responsable retirée du comité gardait l'écriture tant qu'elle ne se "
   "reconnectait pas, et a pu homologuer pendant cette fenêtre. Le script de provisionnement synchronise désormais chaque nuit les groupes de rôle "
   "(comités, référents) : le retrait s'applique sans reconnexion, et l'homologation faite dans la fenêtre est signalée HOMOLOGATEUR NON HABILITÉ.",
   "**Un départ n'invalide pas le passé** : l'habilitation est vérifiée au moment de l'homologation. Ce qu'une responsable a homologué quand elle en avait le droit reste valide.",
   "**Un responsable unique peut techniquement s'auto-homologuer** (les droits ne distinguent pas auteur et homologateur) : le contrôle le signale, "
   "le Comité Transverse réhomologue.")

h2("11.3 Tour E : les comités de domaine à l'usage")
if E:
    p(E["intro"])
    if SE:
        tab(["Indicateur", "Tour E"], [["Actions journalisées", str(SE["actions"])], ["Écritures réussies", str(SE["écritures"])],
                                       ["Refus (403)", str(SE["refusées"])]] + E.get("indicateurs", []), widths=[3, 5])
    h3("Contenu homologué à la fin du tour, par domaine")
    if CTRL:
        tab(["Domaine", "Élément", "Type", "Nom", "Auteur", "Homologué par", "Statut"],
            [[e[13] or "–", str(abs(int(e[0]))), e[1], e[2], e[5], e[6], e[10]] for e in sorted(CTRL["elements"], key=lambda e: (e[13], e[1]))],
            widths=[1.1, 0.7, 1.0, 2.6, 0.9, 1.0, 1.6])
    h3("Ce qui s'est passé")
    ul(*E["faits"])
    h3("Enseignements")
    ul(*E["enseignements"])
else:
    p("(tour E en cours au moment de la génération)")

h2("11.4 Mon avis")
ul("**Oui au découpage par domaine** : c'est plus propre et plus lisible, et chacun sait qui répond d'un chiffre (le catalogue affiche le domaine et les responsables). "
   "Surtout, la charge d'homologation est répartie au lieu de reposer sur deux personnes.",
   "**Garder les trois sous-collections** (Modèles, Métriques, Questions). Les consommateurs vont directement dans Métriques et Questions, et seuls "
   "les comités fréquentent Modèles. Les tableaux de bord de référence vont dans Questions : une quatrième sous-collection allongerait la navigation pour peu de contenu.",
   "**Le Transverse est indispensable**, pour deux raisons : les indicateurs multi-domaines, et les quatre yeux des domaines à responsable unique "
   "(Finance, RH, Opérations, Immobilier ici). Il faut **au moins deux responsables par domaine**, ou accepter que le Transverse homologue à leur place.",
   "**Un domaine se publie d'un bloc** : on ne peut pas montrer les métriques en cachant les modèles. Pour la RH, ne publier que des agrégats "
   "non sensibles (l'effectif) ; ce qui reste sensible même agrégé (masse salariale, salaire moyen) reste en Bibliothèque RH restreinte, hors "
   "référentiel, et le nominatif reste dans la connexion RH.",
   "**Les droits ne suffisent pas, le contrôle quotidien reste indispensable** : au tour E, un membre de comité a pu ranger un élément non homologué "
   "dans le référentiel, apposer « ✅ » avant validation, ou bâtir une métrique Finance sur un modèle RH. Metabase l'a accepté, le contrôle l'a vu "
   "dans la minute (on peut le lancer toutes les heures, ou toutes les nuits). La file d'attente dans le catalogue sert de guichet de demandes.",
   "**Points d'attention qui restent en OSS** : pas de verrou contre deux éditions simultanées d'une fiche (le retour à une révision restaure "
   "tout l'élément) ; le Transverse devient le goulot si les domaines n'ont qu'un responsable ; un responsable qui quitte un comité garde ses "
   "droits jusqu'à la synchronisation nocturne.",
   "**Ne pas multiplier les domaines** : un domaine = un comité qui vit. Cinq ou six domaines suffisent pour une organisation comme Altaïr ; "
   "un domaine sans responsable actif se range dans le Transverse.")

# ---------------------------------------------------------------- 12. Pièges
h1("12. Pièges découverts (à connaître avant de déployer)")
tab(["Piège", "Conséquence observée", "Parade"], [
    ["Déplacer une collection ne réapplique pas les droits du nouveau parent", "Après la migration, l'ancien contenu « Archives / Tour A » restait accessible et modifiable par les anciens groupes, y compris le faux « restreint » (T01)", "Après chaque déplacement, réappliquer les droits (case « appliquer aussi aux sous-collections » ou script)"],
    ["Une collection mise à la corbeille garde ses droits", "Julien a modifié une carte d'« Examples » à la corbeille (T02)", "Retirer les droits avant de mettre à la corbeille"],
    ["Droits par schéma : un schéma non cité garde son ancien droit", "Après application, les commerciaux interrogeaient encore `commercial`, `finance`, `operations` et `rh` en éditeur graphique (T03)", "Mettre « Non » explicitement sur chaque schéma ; relire le graphe des droits"],
    ["Créer une sous-collection hérite des droits du parent", "« Encadrement (restreint) » visible de toute la délégation (tour A)", "Seuls les admins créent les collections restreintes, droits posés à la main"],
    ["Le SQL natif ouvre toute la connexion", "Un référent avec SQL pourrait lire `rh`", "Une connexion par périmètre sensible, avec un rôle Postgres dédié"],
    ["Groupes LDAP imbriqués ignorés", "Délégation et direction absentes", "Groupes à plat + correspondance vers 3 groupes"],
    ["Compte LDAP supprimé : session toujours valide", "Alice gardait l'accès via sa session ouverte (L10)", "Désactivation par script (session coupée : 401)"],
    ["Mutation LDAP appliquée à la reconnexion seulement", "Paul garde ses droits Nord tant qu'il ne se reconnecte pas", "Sessions courtes ; désactiver puis réactiver en cas de mutation sensible"],
    ["Révision du graphe de droits", "Créer des collections puis écrire les droits avec une révision lue avant : refus (409)", "Relire le graphe juste avant de l'écrire (scripts)"],
    ["Recherche après suppression définitive", "Des éléments supprimés restent un moment dans la recherche (erreur 404 à l'ouverture)", "Préférer la corbeille ou les archives à la suppression définitive"],
    ["Un modèle s'exécute pour quiconque voit sa collection, quelle que soit sa connexion", "Modèle RH agrégé exécutable et réutilisable par une responsable transport sans droit RH (tour C)", "Ranger les modèles issus de sources sensibles dans une collection au public voulu ; n'y mettre que des agrégats"],
    ["Écrire dans une collection = pouvoir y archiver le travail des autres", "Ateliers et sas : dépôts de collègues mis à la corbeille (tours B et C), puis restaurés", "Corbeille restaurable, revue par le référent ; rien de plus en OSS"],
    ["Racine d'une arborescence partagée entre groupes", "La racine « Archives » rendait visibles les archives de toutes les directions (tour C)", "Racine réservée aux admins, sous-collections par direction"],
    ["La recherche de Metabase ignore l'emoji « ✅ »", "Impossible de retrouver les éléments homologués par « ✅ », ni les faux badges (D27)", "Ranger par collection ; détecter les faux badges par inventaire complet (`controle_homologation.py`)"],
    ["Une métrique définie sur une table brute n'est réutilisable que par ceux qui ont droit sur la table", "Exécutable par tous, mais ventilation et réutilisation refusées (403) sans droit sur la table", "Toujours définir les métriques sur un modèle homologué"],
    ["« Dupliquer » une question copie dans la même collection", "403 pour un consommateur qui duplique un élément du référentiel (D15)", "Réenregistrer la requête dans sa collection (commande `dup`), sans « ✅ »"],
    ["Un membre du Comité peut modifier un élément homologué sans trace visible", "Requête de « ✅ Panier moyen » changée par l'API (tour D)", "Contrôle d'empreinte quotidien (ou horaire) avec restauration automatique"],
    ["Modifier un modèle change tous les chiffres qui en dépendent", "Une retouche du modèle Ventes a fait dériver 5 éléments d'un coup (D23)", "Empreinte calculée dépendances comprises ; restauration en cascade (D24)"],
    ["Suppression définitive : fantômes dans la recherche", "Objets de test supprimés toujours listés (404 à l'ouverture), pris pour des éléments homologués par trois agents", "Archiver plutôt que supprimer ; sinon `POST /api/search/re-init` en admin"],
    ["Une métrique suit les droits de lecture de son modèle", "Modèles RH cachés : les métriques RH publiques devenaient inutilisables pour tous (« pas les autorisations pour voir la carte 144 »)", "Un domaine se lit d'un bloc ; pour la RH, homologuer des modèles agrégés"],
    ["Metabase ne joint pas deux connexions", "Impossible de croiser Ventes (connexion générale) et RH (connexion RH)", "Indicateurs transverses sur une vue agrégée de la même connexion (vitrine)"],
    ["Groupes LDAP synchronisés à la connexion seulement", "Une responsable retirée du comité a encore homologué, session ouverte", "Synchronisation nocturne des groupes de rôle par script (ajout et retrait sans reconnexion)"],
    ["Partage public actif par défaut", "Lien public possible pour un admin (pas pour les autres, T25)", "Le désactiver si inutile (Admin > Paramètres > Partage public)"],
], widths=[2.6, 3.4, 3])

# ---------------------------------------------------------------- 11. Payant
h1("13. Ce qui resterait mieux résolu par Pro ou Enterprise")
p("Pour décider en connaissance de cause : voici ce que chaque fonction payante remplacerait dans le dispositif OSS. "
  "Tarifs non vérifiés ici.")
tab(["Fonction payante", "Ce qu'elle remplace dans le dispositif OSS"], [
    ["Collections officielles + vérification de contenu", "Préfixes `[Modèle]` et « ✅ », référentiel homologué par convention, contrôle quotidien des faux badges ; le badge payant est visible dans la recherche"],
    ["Groupe « Data Analysts » / Data Studio", "Le référent n'aurait pas besoin d'être admin pour gérer les métadonnées des tables et la Library"],
    ["Sandboxing (filtrage par ligne avec attributs LDAP)", "Un seul modèle filtré par délégation au lieu de modèles ou vues par délégation"],
    ["Attributs utilisateur LDAP, filtre d'appartenance", "Les groupes LDAP à plat et le script de provisionnement"],
    ["Group managers", "Un chef de délégation gérerait lui-même les membres de son groupe (hors groupes LDAP)"],
    ["Usage analytics + nettoyage des contenus périmés", "Les purges manuelles des ateliers et l'audit par script"],
    ["SCIM / gestion des sessions", "La désactivation des partants par script nocturne"],
], widths=[3, 6])

# ---------------------------------------------------------------- 12. Plan
h1("14. Plan de mise en œuvre conseillé")
ol(3,
   "**Base de données** : créer les rôles Postgres (`sql/roles.sql`) et les vues `vitrine` ; une connexion Metabase par périmètre sensible.",
   "**LDAP** : groupes à plat `svc-`, `referents-data-`, `encadrement-` ; configurer le LDAP et la synchronisation des groupes ; "
   "lancer `provisionner_depuis_ldap.py` en simulation, puis l'appliquer ; le planifier chaque nuit.",
   "**Droits sur les données** : « All Users » sur la vitrine seulement ; « Non » explicite partout ailleurs ; SQL aux référents ; "
   "RH à la paie. Relire le graphe.",
   "**Collections** : créer l'arborescence finale (`gouvernance_b.py`, `gouvernance_b_prime.py`, `gouvernance_b_seconde.py`) ; retirer à « All Users » l'écriture "
   "sur la racine ; désactiver le partage public.",
   "**Nommer un référent data par délégation**, puis les former : modèles, descriptions, Bibliothèque, traitement du sas.",
   "**Publier la charte** dans la description des collections et à l'accueil.",
   "**Rituels** : sas chaque semaine, purge des ateliers tous les 90 jours, revue des droits chaque trimestre (relancer `tests_b.py` "
   "et `audit.py`).",
   "**Référentiel homologué** : créer le Comité data dans le LDAP (`comite-data`), lancer `gouvernance_d.py`, planifier `controle_homologation.py --restaurer` "
   "chaque nuit, homologuer d'abord les modèles, puis 3 à 5 métriques phares (CA, volumes, panier) et un tableau de bord de référence ; rejouer `tests_d.py`.",
   "**Comités par domaine** : un groupe LDAP `comite-data-<domaine>` par domaine (au moins deux responsables si possible) et un `comite-data-transverse` ; "
   "décrire les domaines dans `config/domaines.json`, lancer `provisionner_depuis_ldap.py --appliquer` puis `gouvernance_e.py --appliquer` ; "
   "planifier chaque nuit le provisionnement **puis** le contrôle ; rejouer `tests_e.py`.",
   "**Réévaluer Pro** après 3 mois si le nombre de délégations, le besoin de filtrage par ligne ou le volume de contenus périmés le justifient.")

# ---------------------------------------------------------------- 13. Annexes
h1("15. Annexes : fichiers fournis")
tab(["Fichier (dossier gouvernance/)", "Rôle"], [
    ["`scripts/gouvernance_a.py`, `gouvernance_b.py`, `gouvernance_b_prime.py`, `gouvernance_b_seconde.py`", "Mise en place des gouvernances A, B, B' et B'' (groupes, collections, droits)"],
    ["`scripts/config_ldap.py`, `provisionner_depuis_ldap.py`", "Configuration LDAP et provisionnement depuis l'annuaire"],
    ["`scripts/tests_b.py`, `audit.py`, `stats.py`", "Tests de droits, audit de l'instance, statistiques des journaux"],
    ["`scripts/gouvernance_d.py`", "Référentiel homologué : collections, droits du Comité data, table catalogue"],
    ["`scripts/controle_homologation.py`", "Contrôle quotidien (cron admin) : empreintes, quatre yeux, dérive et restauration, faux badges, catalogue"],
    ["`scripts/tests_d.py`", "27 tests du circuit d'homologation"],
    ["`scripts/gouvernance_e.py`, `config/domaines.json`", "Référentiel découpé par domaine + Transverse : arborescence, droits, migration (ajouter un domaine = une entrée)"],
    ["`scripts/tests_e.py`", "27 tests des comités par domaine (droits, RH, Transverse, contrôles, rotation LDAP, ajout d'un domaine)"],
    ["`sql/immobilier.sql`", "Données fictives du domaine Immobilier"],
    ["`scripts/mb.py`", "Client en ligne de commande utilisé par les agents"],
    ["`sql/entrepot.sql`, `sql/roles.sql`, `ldap/annuaire.ldif`", "Données fictives, rôles Postgres, annuaire fictif"],
    ["`agents/tourA|B|C|D|E/<uid>/`", "Consignes, journaux (`journal.jsonl`) et rapports de chaque agent"],
    ["`agents/charte_B.md`, `charte_D.md`, `charte_E.md`", "Charte utilisateur, complétée des règles d'homologation (10 à 16) puis des comités par domaine (17 à 24)"],
    ["`resultats/controle_homologation.md`", "Dernier compte rendu du contrôle (éléments homologués, alertes)"],
    ["`resultats/`", "Audits, tests, statistiques, recherche documentaire (`recherche_forums.md`)"],
], widths=[4, 5])
h3("Sources principales (recherche documentaire)")
ul("Permissions de collection : metabase.com/docs/latest/permissions/collections",
   "Permissions de données : metabase.com/docs/latest/permissions/data",
   "LDAP : metabase.com/docs/latest/people-and-groups/ldap",
   "Fonctions payantes : metabase.com/docs/latest/paid-features",
   "Groupes et Data Analysts : metabase.com/docs/latest/people-and-groups/managing",
   "Bonnes pratiques d'organisation : metabase.com/learn/metabase-basics/administration/administration-and-operation/same-page",
   "Forum : discourse.metabase.com (fils « hide personal collection », « LDAP group sync », « restrictions »)")

doc = {"title": "Gouvernance Metabase Community Edition",
       "subtitle": "Tests sur une instance réelle, annuaire LDAP fictif et simulation par agents",
       "meta": ["Entreprise fictive : **Groupe Altaïr** (3 directions, 4 délégations, 7 services)",
                "Metabase Community Edition **v0.65.9.3**, OpenLDAP, Postgres 16",
                f"Simulation : 5 tours × 5 agents Claude Haiku 5.5, {SA['actions'] + SB['actions'] + (SC['actions'] if SC else 0) + (SD['actions'] if SD else 0) + (SE['actions'] if SE else 0)} actions journalisées",
                "Décembre 2026"],
       "footer": "Gouvernance Metabase CE – Groupe Altaïr (fictif)",
       "blocks": B}
json.dump(doc, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "contenu.json"), "w"), ensure_ascii=False, indent=1)
print("blocs", len(B))
