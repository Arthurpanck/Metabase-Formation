"""Construit le rapport de recette du référentiel v2 (contenu JSON pour scripts/rapport/build.js)."""
import json, os
from collections import Counter
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ICI, "resultats")
J = lambda f: json.load(open(os.path.join(R, f)))
ST, J1, VIE, AM, AU = J("stats_v2.json"), J("sim_jour1_rapport.json"), J("sim_vie.json"), J("sim_amendement.json"), J("sim_audit.json")
FO = J("sim_foule.json") if os.path.exists(os.path.join(R, "sim_foule.json")) else None
SY = J("tour_v2_synthese.json")
T = ST["total"]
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
fr = lambda n: f"{n:,}".replace(",", " ")

v1 = VIE["referentiel_branche_sur_atelier"]; v3 = VIE["correctifs_tableaux_direction"]; an = VIE["annuaire"]
dep = AU["dependances_entre_espaces"]
dep_perso = [d for d in dep if d["espace_source"] == "perso"]
dep_dir = [d for d in dep if d["espace"].split("/")[0] in ("rh", "fin", "com", "ops") and "-" in d["espace_source"].split("/")[0]]
dep_ref_at = [d for d in dep if "/referentiel/" in d["espace"] and "/atelier/" in d["espace_source"]]
cartes_dir = [c for L in J1["directeurs"] for t in L for c in t.get("cartes", [])]
svc_ko = sum(1 for c in cartes_dir if c["espace"] and "-" in c["espace"].split("/")[0] and not c["ok"])
svc_n = sum(1 for c in cartes_dir if c["espace"] and "-" in c["espace"].split("/")[0])
dir_ok = sum(1 for c in cartes_dir if c["espace"] and "-" not in c["espace"].split("/")[0] and c["ok"])
am_ok = sum(x["cartes_ok"] for x in AM["tableaux_corriges"]); am_n = sum(x["cartes"] for x in AM["tableaux_corriges"])
fuites = T.get("fuite", 0); refus = T.get("refus_ok", 0); refus_att = T.get("attendu_refuse", 0)

# ---------------------------------------------------------------- 1. Réponse
h1("1. Réponse courte", newpage=False)
note(f"**Ton référentiel tient sur l'essentiel : le cloisonnement.** Rejoué pour de vrai sur une instance Metabase OSS 0.65.9.3 vierge, "
     f"avec **{J1['connexions']['comptes']} comptes LDAP** (4 directions, 9 services) qui agissent en même temps : "
     f"**{fr(refus)} refus attendus obtenus sur {fr(refus_att)}**, aucune fuite d'un service ou d'une direction à l'autre, ni par lien direct, "
     f"ni par la recherche, ni par requête libre. Les {fuites} écarts viennent d'une directrice restée dans le groupe LDAP de son ancien service : "
     f"c'est la règle « le droit le plus large l'emporte » que ton document signale déjà.")
warn("**Mais, tel qu'il est écrit, il ne fonctionne pas au quotidien sur quatre points**, tous reproduits plusieurs fois et retrouvés "
     "spontanément par les personnes simulées : (1) les tableaux de bord de direction cassent dès qu'ils reprennent un contenu de service ; "
     "(2) le référent de direction ne peut pas « intervenir dans les services » faute d'accès à leurs données ; (3) un Référentiel branché "
     "sur l'Atelier change de chiffre sans prévenir ; (4) l'étape 2 (« Non » pour All Users) laisse le SQL natif ouvert aux autres groupes. "
     "Chaque point a une correction simple, testée : elles sont portées en suivi de modifications dans la v3 de ton document.")
tab(["Verdict", "Détail"], [
    ["Structure Direction / Service / Atelier / Référentiel", "Conforme : lisible, chaque agent voit son service à la racine même quand la Direction lui est masquée"],
    ["Cloisonnement (matrice des droits)", f"Conforme : {fr(refus)} refus obtenus sur {fr(refus_att)} attendus, 0 fuite entre périmètres"],
    ["Groupes LDAP (rôle + BDD)", f"Conforme : {J1['connexions']['connexions_ok']} connexions sur {J1['connexions']['comptes']}, 0 écart de groupes après synchronisation"],
    ["Tableaux de bord de direction", f"NON tel qu'écrit : {svc_ko} cartes reprises des services sur {svc_n} refusées aux directeurs ; {am_ok}/{am_n} avec la correction"],
    ["Rôle du référent de direction", "NON tel qu'écrit : il ne peut rien construire sur les données des services ; corrigé par les groupes BDD des services"],
    ["Référentiel « stabilisé »", f"NON si branché sur l'Atelier : chiffre modifié sans alerte dans {len(v1)} services sur {len(v1)}"],
    ["Paramétrage des données (étape 2)", "NON tel qu'écrit : les groupes créés gardent le SQL natif ; il faut régler chaque groupe"],
    ["Retrait LDAP", "Partiel : correct à la reconnexion, mais une session ouverte garde les anciens droits (y compris après un départ)"],
], widths=[3, 6], status=True)

# ---------------------------------------------------------------- 2. Banc d'essai
h1("2. Le test : une vraie instance, une vraie foule")
p("Ton document a été appliqué tel quel, sans retouche, sur une seconde instance Metabase Community Edition vierge, à côté de celle des tours A à E. "
  "Les droits ont été posés par l'API, comme le ferait un administrateur, puis vérifiés en relisant les graphes de droits.")
tab(["Élément", "Mise en place"], [
    ["Instance", "Metabase OSS v0.65.9.3 vierge (port 3001), base d'application Postgres dédiée"],
    ["Annuaire", f"OpenLDAP : {J1['connexions']['comptes']} comptes générés, 31 groupes (svc-*, ref-data-svc-*, directeurs-*, ref-data-dir-*, rattachement-dir-*, equipe-data)"],
    ["Organisation", "Direction RH (Formation, Recrutement, Paie), Direction financière (Contrôle de gestion, Comptabilité), Direction commerciale "
                     "(Ventes Nord, Ventes Sud, 2 directeurs), Direction des opérations (Logistique, Achats ; ni référent de direction ni référent Achats)"],
    ["Cas particuliers", "une agente en mutation (deux services), un commercial qui assure l'intérim de référent data Opérations, "
                         "une directrice restée dans le groupe de son ancien service"],
    ["Groupes Metabase", "42 : DIRECTEURS_<D>, REF_DATA_DIR_<D>, BDD_DIR_<D>, SVC_<S>, REF_DATA_SVC_<S>, BDD_SVC_<S>, EQUIPE_DATA (noms du document)"],
    ["Correspondances LDAP", "svc-<s> → SVC_<S> + BDD_SVC_<S> (étape 1 du document) ; ref-data-dir-<d> → REF_DATA_DIR + BDD_DIR ; rattachement-dir-* : aucune"],
    ["Collections", "101 : Donnée de référence transversale, 4 Directions, 9 Services, chacun avec Atelier et Référentiel, et partout Modèles / Questions / Métriques"],
    ["Données", "un schéma par service, un schéma de vues de synthèse par direction ; la Paie (nominative) sur une connexion à part"],
], widths=[2.2, 7])
h3("Les phases")
tab(["Phase", "Ce qui se passe", "Actions vérifiées"], [
    ["Jour 1", "Tout le monde se connecte (LDAP) ; l'équipe data, les référents de service, les agents, les référents de direction produisent ; "
               "les directeurs consultent leurs tableaux de bord carte par carte", fr(ST["phases"]["jour1"]["actions"])],
    ["Sonde", "Chaque compte tente des liens directs, des exécutions, des parcours de collection, une écriture dans un Référentiel, "
              "une requête libre et quatre recherches", fr(ST["phases"]["sonde"]["actions"])],
    ["Vie", "Modèle de travail modifié sous un Référentiel, Atelier partagé, mutation, départs, arrivée, changement de référent, nouveau service",
     fr(ST["phases"]["vie"]["actions"])],
    ["Amendement", "Groupes BDD des services ajoutés aux référents de direction, tableaux de bord reconstruits", fr(ST["phases"]["amendement"]["actions"])],
    ["Foule + 6 personnes", f"Pendant {FO['minutes'] if FO else 25} minutes, des comptes tirés au hasard travaillent pendant que 6 agents Claude "
                            "jouent des personnes réelles (agente, référente, référent de direction, directrice, nouveau référent, intérimaire)",
     fr(ST["phases"].get("foule", {}).get("actions", 0)) + " + " + str(sum(a["actions"] for a in ST["agents"].values()))],
], widths=[1.5, 6, 1.5])
p("**Pendant la foule**, aucune fuite sur " + fr(ST["phases"]["foule"]["attendu_refuse"]) + " refus attendus ; les " + fr(ST["phases"]["foule"].get("blocage", 0)) +
  " blocages s'expliquent tous : analyses construites sur un brouillon personnel (" + str(ST["phases"]["foule"].get("cause:analyse construite sur un brouillon personnel", 0)) +
  "), éléments rangés par un collègue dans sa collection personnelle (" + str(ST["phases"]["foule"].get("cause:élément rangé par un collègue dans sa collection personnelle", 0)) +
  "), supprimés définitivement (" + str(ST["phases"]["foule"].get("cause:élément supprimé définitivement par un collègue", 0)) + ") ou modifiés après disparition (" +
  str(ST["phases"]["foule"].get("cause:modification d'un élément disparu", 0)) + "). Les actions des comptes touchés par les changements d'annuaire sont exclues du calcul.")
p(f"**Oracle** : chaque réponse de Metabase est comparée à ce que ta matrice prévoit pour ce compte et cette collection. Un accès obtenu alors que "
  f"la matrice l'interdit est une **fuite** ; un refus alors qu'elle l'autorise est un **blocage**. Au total : **{fr(T['actions'])} actions** "
  f"de {ST['comptes_distincts']} comptes distincts.")

# ---------------------------------------------------------------- 3. Ce qui marche
h1("3. Ce que le test confirme")
tab(["Affirmation du document", "Résultat", "Conforme"], [
    ["Les agents accèdent directement à leur service, même quand la collection parente leur est masquée",
     "« Service Formation » apparaît à la racine de l'arbre de l'agente ; la Direction RH n'apparaît pas", "oui"],
    ["L'agent ne voit ni les rapports de Direction RH ni le service Recrutement",
     f"Liens directs, exécution, parcours, recherche : refusés ({fr(refus)} refus sur {fr(refus_att)} attendus)", "oui"],
    ["Le directeur consulte la synthèse sans entrer dans les ateliers",
     f"Il ouvre les tableaux de Direction ; les cartes construites sur un modèle de Direction fonctionnent ({dir_ok}/{dir_ok}) sans aucun droit sur les données", "oui"],
    ["Le rattachement administratif ne donne aucun droit", "Le groupe LDAP rattachement-dir-* n'étant associé à rien, aucun droit n'en découle", "oui"],
    ["Associer le groupe LDAP du service aux groupes de collection et de données (étape 1)",
     f"Un groupe LDAP vers deux groupes Metabase : fonctionne ; {J1['connexions']['connexions_ok']} comptes avec exactement les groupes attendus", "oui"],
    ["Le droit le plus large l'emporte (étape 3)", "Confirmé : la directrice restée dans son ancien groupe voit et modifie l'Atelier Formation", "oui"],
    ["Les groupes se synchronisent à la reconnexion (recette)",
     f"Confirmé : après reconnexion, mutation, retrait de référente et arrivée sont pris en compte ; un compte supprimé ne peut plus se connecter", "oui"],
    ["Tous les membres du service peuvent modifier, déplacer ou supprimer dans l'Atelier", "Confirmé, y compris la suppression définitive (voir les limites en 4.4)", "oui"],
    ["Les sources sont limitées par groupe BDD", "Requêtes libres hors du schéma du service : refusées ; SQL natif : refusé ; Paie : connexion à part", "oui"],
], widths=[3.6, 4.4, 1], status=True)

# ---------------------------------------------------------------- 4. Ce qui casse
h1("4. Ce qui ne fonctionne pas tel qu'écrit, et la correction testée")
h2("4.1 Les tableaux de bord de direction cassent")
p(f"Au jour 1, les référents de direction ont fait ce que le document décrit : un tableau stratégique dans Direction, avec une question de "
  f"synthèse et le rapport stabilisé de chaque service. Résultat pour les directeurs : **{svc_ko} cartes reprises des Référentiels de service "
  f"sur {svc_n} sont refusées** (« Vous n'avez pas les autorisations pour faire ça »), dans les quatre directions. La règle « Avant publication » "
  f"ne suffit pas :")
tab(["Correctif essayé", "Résultat pour le directeur"], [
    ["Copier la question du service dans Direction / Questions (« publier dans un espace lisible »)",
     f"{sum(1 for x in v3 if str(x['copie_de_la_question']).startswith('ERREUR'))} copies sur {len(v3)} refusées : la copie reste branchée sur le modèle du service "
     "(« pas les autorisations nécessaires pour voir la carte 54 »). La seule qui marche le doit aux droits en trop de la directrice."],
    ["Reconstruire la question sur la table du service", f"Impossible : le référent de direction n'a pas accès aux sources des services ({len(v3)} refus à l'enregistrement)"],
    ["**Groupes BDD des services donnés aux référents de direction**, cartes construites sur les tables", f"**{am_ok} cartes sur {am_n} fonctionnent** pour les 5 directeurs"],
], widths=[4, 5], status=False)
p("Hélène Roux, la directrice RH jouée par un agent, l'a vécu sans le savoir : trois cartes sur quatre vides, un message qui cite des numéros "
  "de cartes de services, et **aucun moyen de prévenir son référent** (la Direction est en lecture seule pour elle).")
note("**Correction (v3)** : les cartes d'un tableau de Direction s'appuient sur des modèles rangés dans Direction (vues de synthèse ou sources des "
     "services), jamais sur une question ou un modèle d'un service ; le groupe LDAP des référents de direction reçoit aussi les groupes BDD de "
     "ses services, **sauf les sources nominatives** (sinon le référent RH interrogerait la Paie ligne à ligne). Prévoir un canal de demande "
     "pour les directeurs (une sous-collection « Demandes » en écriture pour eux, par exemple).")

h2("4.2 Le référent de direction ne peut pas intervenir dans les services")
p("La matrice lui donne l'écriture sur l'Atelier et le Référentiel des services, mais l'écriture d'une question exige aussi le droit d'exécuter sa "
  "requête. Sans accès aux sources, il ne peut ni créer ni corriger une question des services. Au jour 1, l'intérimaire Opérations n'a rien pu "
  "publier pour le service Achats (sans référent) : « Vous ne pouvez pas enregistrer cette Question car vous n'avez pas les autorisations pour "
  "exécuter sa requête ». Pendant le tour des agents, il a contourné : **il a bâti le modèle du Référentiel Achats sur une question de l'Atelier**, "
  "ce qui ramène au problème suivant. Même correction qu'en 4.1.")
warn("**Données sensibles** : à l'inverse, un contenu enregistré s'exécute pour quiconque lit sa collection, quels que soient ses droits sur les "
     "données. Par son droit sur le Référentiel Paie, le référent de direction RH lit le modèle nominatif des salaires, sans aucun droit sur la "
     "connexion Paie (constaté par l'agent qui le jouait). Pour la Paie, ne ranger dans le Référentiel que des agrégats, ou retirer ce service "
     "du périmètre du référent de direction.")

h2("4.3 Un Référentiel branché sur l'Atelier change de chiffre sans alerte")
p("Le document demande au référent de service de garder « une version de travail modifiable dans l'Atelier ». Dans la pratique (et c'est ce "
  "qu'ont fait les agents), une question du Référentiel finit par pointer vers ce modèle de travail. Un agent, qui a le droit d'écrire dans "
  "l'Atelier, limite le modèle à 10 lignes pour un essai :")
tab(["Service", "Avant", "Après la retouche d'un agent", "Après mise à la corbeille du modèle"],
    [[x["service"], fr(x["avant"]) if isinstance(x["avant"], int) else x["avant"], str(x["apres_modif"]), str(x["apres_corbeille"])] for x in v1],
    widths=[2, 1.5, 2.5, 3])
p("Pour rh-formation, rh-recrutement et rh-paie, la colonne « Avant » montre déjà l'effet d'une première retouche du même genre faite pendant "
  "la mise au point du test (1 500, 900 et 160 lignes à l'origine) : les retouches s'empilent sans plus de trace.")
p(f"Aucune alerte, et la mise à la corbeille ne casse même pas la question (elle continue de lire un modèle archivé). L'audit final compte "
  f"**{len(dep_ref_at)} contenus de Référentiel branchés sur l'Atelier**. Fanny Moreau, la référente Formation jouée par un agent, a trouvé son "
  f"tableau de suivi à 10 au lieu de 1 500 et a dû le reconstruire ; Gaël Lopez a trouvé la même chose dans le Recrutement.")
note("**Correction (v3)** : le Référentiel ne s'appuie jamais sur l'Atelier (ni sur une collection personnelle). La version de travail reste "
     "une copie, pas une source. Un contrôle quotidien des dépendances (script) peut le vérifier automatiquement.")

h2("4.4 L'Atelier partagé : brouillons privés et appropriation")
p(f"**{len(dep_perso)} analyses partagées dans les Ateliers reposent sur le brouillon personnel de leur auteur** : "
  f"{fr(sum(d['lecteurs_bloques'] for d in dep_perso))} lectures de collègues sont refusées (« pas les autorisations nécessaires pour voir la carte 84 »). "
  "Le document le déconseille déjà ; en pratique, environ un agent sur trois l'a fait.")
tab(["Action d'un collègue sur le travail d'un autre (Atelier)", "Résultat"],
    [["Renommer", "autorisé"], ["Ranger dans sa propre collection personnelle", "autorisé : l'auteur n'y a plus accès (403)"],
     ["Mettre à la corbeille", "autorisé"], ["Supprimer définitivement", "autorisé : l'élément a disparu (404)"]], widths=[5, 4])
p(f"**Volume** : la foule a enregistré environ {fr(AU['nb_cartes'] // 1000 * 1000)} questions en 25 minutes, presque toutes dans les Ateliers "
  "(jusqu'à 3 400 dans l'Atelier Ventes Nord) : c'est bien plus qu'une vraie journée, l'équivalent de plusieurs mois d'activité. "
  "Metabase tient la charge (contenu complet d'un Atelier en 1,2 s, recherche en 0,9 s, plafonnée à 1 000 résultats), mais les personnes simulées "
  "ne savaient plus « qui fait foi » au milieu des doublons.")
note("**Correction (v3)** : interdire le partage d'une analyse construite sur un brouillon ; pour retirer un contenu, la corbeille (restaurable), "
     "jamais la collection personnelle. Le ménage régulier de l'Atelier revient au référent de service.")

h2("4.5 Étape 2 : « Non » pour All Users ne suffit pas")
p("Juste après l'installation, avec « Créer des requêtes » réglé sur « Non » pour All Users, **tous les groupes créés avaient le SQL natif sur "
  "toutes les bases** (droits reçus à leur création), et un groupe BDD ouvert sur un schéma gardait l'éditeur graphique sur tous les autres. "
  "La base d'exemple était ouverte en SQL à tous, et la collection « Examples » créée à l'installation en écriture pour All Users. "
  "Sans relecture du graphe des droits, l'organisation aurait démarré grande ouverte.")
note("**Correction (v3)** : régler « Non » pour chaque groupe et chaque base, puis n'ouvrir que les schémas prévus ; supprimer la base d'exemple "
     "et la collection « Examples » ; relire le graphe des droits après chaque création de groupe.")

h2("4.6 L'annuaire : la reconnexion ne suffit pas")
tab(["Situation", "Session ouverte", "Après reconnexion"], [
    ["Agente mutée (retirée de Formation)", "garde Formation" if an["jroche_mutee_session_ouverte_formation"] in (200, 202) else "perd Formation",
     "perd Formation, garde Recrutement" if an["jroche_apres_reconnexion_formation"] == 403 else "?"],
    ["Directrice retirée de son ancien service", "garde l'accès" if an["hroux_retiree_du_groupe_formation_session_ouverte"] in (200, 202) else "perd l'accès",
     "perd l'accès" if an["hroux_apres_reconnexion_formation"] == 403 else "?"],
    ["Ancienne référente Recrutement", "écrit encore dans le Référentiel" if an["ancienne_referente_ecrit_encore_session_ouverte"] == 200 else "ne peut plus écrire",
     "ne peut plus écrire" if an["ancienne_referente_apres_reconnexion_ecrit"] == 403 else "?"],
    ["Nouveau référent Recrutement", "–", "écrit dans le Référentiel" if an["nouveau_referent_apres_reconnexion_ecrit"] == 200 else "?"],
    ["3 salariés supprimés de l'annuaire", f"{sum(1 for v in an['partant_session_ouverte'].values() if v in (200, 202))} sur 3 exécutent encore des questions",
     "ne peuvent plus se connecter" if not any(an["partant_reconnexion"].values()) else "?"],
    ["Nouvel arrivant", "–", "accès immédiat à son service" if an["arrivant_premiere_connexion_recrutement"] in (200, 202) else "?"],
], widths=[3.5, 3, 3])
note("**Correction (v3)** : pour un départ ou un retrait sensible, désactiver le compte dans Metabase (la session est coupée) ; sinon, une "
     "synchronisation nocturne des groupes par script (comme au tour E) évite d'attendre la reconnexion, qui peut tarder 14 jours.")

h2("4.7 Un nouveau service hérite de la Direction")
p("« Service Relations sociales » créé sous Direction RH : la directrice le voit et le trouve par la recherche, le référent de direction peut y "
  "créer des sous-collections, avant tout réglage. Le document le signale (étape 3) ; la v3 précise de retirer la lecture des directeurs aussitôt.")

h2("4.8 La Donnée de référence transversale n'a pas de droits")
p("La matrice ne la mentionne pas. Hypothèse testée : lecture pour tous les rôles, écriture pour l'équipe data. Elle a fonctionné "
  "(modèles « Effectifs par direction », « Calendrier », « Directions » lus par tous). À écrire dans la matrice, avec l'équipe data comme rôle.")

# ---------------------------------------------------------------- 5. Les personnes
h1("5. Ce qu'en disent les personnes simulées")
p(SY["intro"])
tab(["Personne", "Rôle", "Ce qu'elle a fait", "Ce qui l'a gênée"], [[x["qui"], x["role"], x["fait"], x["gene"]] for x in SY["personnes"]],
    widths=[1.4, 1.8, 3.2, 3.2])
h3("Ce qu'elles demandent")
ul(*SY["besoins"])

# ---------------------------------------------------------------- 6. Recommandations
h1("6. Ce que je ferais")
ol(1, "**Garder l'organisation** Direction / Service / Atelier / Référentiel et la matrice : le cloisonnement est solide à 160 personnes.",
   "**Appliquer les 9 corrections de la v3** (suivi de modifications dans ton document) : tableaux de Direction sur des modèles de Direction, "
   "groupes BDD des services pour les référents de direction (hors nominatif), Référentiel jamais branché sur l'Atelier, pas de partage sur "
   "brouillon, étape 2 par groupe et par base, retrait de l'héritage d'un nouveau service, désactivation des comptes partis, droits de la "
   "Donnée de référence transversale.",
   "**Un contrôle quotidien par script** (le même principe qu'au tour E) qui liste : contenus de Référentiel ou de Direction dépendant d'un "
   "espace moins ouvert ou plus modifiable, comptes avec des droits supérieurs à leur rôle, groupes LDAP retirés mais encore actifs. "
   "C'est ce qui manque à l'OSS pour tenir dans la durée.",
   "**Un canal de demande** pour les directeurs et les agents (sous-collection « Demandes »), sinon les demandes passent hors Metabase.",
   "**Un ménage d'Atelier** régulier par le référent de service : sans règle, un Atelier partagé par 15 à 25 personnes se remplit de doublons en quelques semaines.")

# ---------------------------------------------------------------- Annexes
h1("Annexe : chiffres et fichiers")
tab(["Phase", "Actions", "Autorisations attendues", "obtenues", "Refus attendus", "obtenus"],
    [[k, fr(v.get("actions", 0)), fr(v.get("attendu_autorise", 0)), fr(v.get("autorise_ok", 0)), fr(v.get("attendu_refuse", 0)), fr(v.get("refus_ok", 0))]
     for k, v in ST["phases"].items() if v.get("actions")], widths=[2, 1.3, 1.8, 1.2, 1.6, 1.2])
tab(["Action", "Nombre", "Écarts à la matrice"], [[k, fr(v["n"]), str(v.get("ecarts", 0))] for k, v in list(ST["par_action"].items())[:14]], widths=[5, 1.5, 2])
p("Scripts et résultats : `gouvernance/v2/` — `config/organisation.json` (organisation), `scripts/generer_annuaire.py` (LDAP), "
  "`scripts/installer_v2.py` (référentiel appliqué à une instance vierge), `scripts/simulation.py` (jour1, sonde, vie, amendement, foule, audit), "
  "`scripts/stats_v2.py`, `scripts/redline_v3.py` (v3 annotée), `agents/` (consignes, journaux, rapports des 6 personnes), `resultats/` (journaux JSON).")

doc = {"title": "Recette du référentiel de gouvernance v2",
       "subtitle": "Ta proposition appliquée telle quelle à une instance Metabase réelle, puis éprouvée par 164 comptes LDAP",
       "meta": ["Metabase Community Edition **v0.65.9.3**, OpenLDAP, Postgres 16 — instance vierge dédiée",
                f"**{J1['connexions']['comptes']} comptes**, 4 directions, 9 services, 42 groupes, 101 collections",
                f"**{fr(T['actions'] + sum(a['actions'] for a in ST['agents'].values()))} actions** vérifiées, dont 6 personnes jouées par des agents Claude Haiku 5.5",
                "Décembre 2026"],
       "footer": "Recette référentiel v2 – Groupe Altaïr (fictif)", "blocks": B}
json.dump(doc, open(os.path.join(R, "contenu_recette.json"), "w"), ensure_ascii=False, indent=1)
print("blocs", len(B))
