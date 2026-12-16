"""Génère l'annuaire LDAP du test v2 (environ 170 comptes) à partir de config/organisation.json.
Sorties : ldap/annuaire_v2.ldif (à charger dans OpenLDAP) et config/personnes.json (rôles attendus, sert d'oracle aux tests)."""
import json, os, random, unicodedata
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORG = json.load(open(os.path.join(ICI, "config/organisation.json")))
random.seed(2026)
PRENOMS = ("Adam Agathe Alice Alexis Amandine Anaïs André Anne Arthur Audrey Aurélien Baptiste Benoît Bérénice Camille Capucine Cédric "
           "Charlotte Clément Coralie Damien Delphine Denis Diane Dylan Éloïse Élodie Émile Enzo Estelle Étienne Fabien Florence Florian "
           "Gabriel Gaëlle Guillaume Hugo Inès Irène Jade Jérôme Joseph Juliette Justine Laëtitia Léa Léo Lina Louis Lucie Manon Marc "
           "Margaux Mathis Maxime Mélanie Nathan Noémie Océane Pascal Pauline Quentin Raphaël Romane Sacha Samuel Sandrine Simon Sylvie "
           "Théo Tristan Valentin Valérie Vincent Yasmine Yohan").split()
NOMS = ("Arnaud Aubert Barbier Baron Bertrand Blanc Bonnet Bouvier Brunet Caron Carpentier Charpentier Clément Colin Collet Cousin "
        "David Denis Deschamps Dumont Durand Fabre Faure Fleury Fontaine Fournier Gaillard Garnier Gérard Germain Gilbert Giraud "
        "Guérin Guillot Henry Huet Jacob Joly Lacroix Lambert Laurent Lebrun Lefèvre Legrand Lemaire Leroux Lucas Marchand Marie "
        "Martinez Meunier Meyer Michel Moulin Muller Noël Olivier Paris Petit Picard Pierre Poirier Renard Renaud Riviere Roger "
        "Rolland Rousseau Roy Schmitt Simon Vasseur Vidal Weber").split()
# comptes des tours A à E déjà présents dans l'annuaire : ne pas réutiliser leurs identifiants
uids = {"cmartin","kbenali","sleroy","jpetit","edubois","mgarcia","lfournier","tnguyen","prenaud","adurand","nlambert"}
personnes, groupes = {}, {}

def uid_de(p, n):
    base = unicodedata.normalize("NFKD", (p[0] + n).lower()).encode("ascii", "ignore").decode().replace(" ", "").replace("'", "")
    u, k = base, 2
    while u in uids: u, k = f"{base}{k}", k + 1
    return u

def ajoute(uid, p, n, titre, direction, service, roles):
    uids.add(uid)
    personnes[uid] = {"nom": f"{p} {n}", "titre": titre, "direction": direction, "service": service, "roles": roles}

def membre(g, uid): groupes.setdefault(g, []).append(uid)

for d, D in ORG["directions"].items():
    for uid, p, n in D["directeurs"]:
        ajoute(uid, p, n, f"Directeur·rice – {D['libelle']}", d, None, [f"directeur:{d}"]); membre(f"directeurs-{d}", uid)
    for uid, p, n in D["referents_direction"]:
        ajoute(uid, p, n, f"Référent·e data de direction – {D['libelle']}", d, None, [f"ref_dir:{d}"]); membre(f"ref-data-dir-{d}", uid)
    groupes.setdefault(f"ref-data-dir-{d}", [])
    for s, S in D["services"].items():
        g = f"svc-{d}-{s}"; groupes.setdefault(f"ref-data-svc-{d}-{s}", [])
        for uid, p, n in S["referents"]:
            ajoute(uid, p, n, f"Référent·e data – {S['libelle']}", d, s, [f"agent:{d}-{s}", f"ref_svc:{d}-{s}"])
            membre(g, uid); membre(f"ref-data-svc-{d}-{s}", uid)
        for uid, p, n in S["personas"]:
            ajoute(uid, p, n, f"Agent·e – {S['libelle']}", d, s, [f"agent:{d}-{s}"]); membre(g, uid)
        for i in range(S["agents"] - len(S["personas"])):
            p, n = random.choice(PRENOMS), random.choice(NOMS); uid = uid_de(p, n)
            ajoute(uid, p, n, f"Agent·e – {S['libelle']}", d, s, [f"agent:{d}-{s}"]); membre(g, uid)
for uid, p, n in ORG["equipe_data"]:
    ajoute(uid, p, n, "Équipe data – données de référence transversales", None, None, ["data"]); membre("equipe-data", uid)
for uid, M in ORG["multi_roles"].items():
    if "nom" in M: ajoute(uid, *M["nom"], f"Multi-rôles : {M['motif']}", None, None, [])
    for g in M.get("groupes", []) + M.get("groupes_en_plus", []):
        membre(g, uid)
        k = g.split("-")
        if g.startswith("svc-"): personnes[uid]["roles"].append(f"agent:{k[1]}-{k[2]}")
        elif g.startswith("ref-data-dir-"): personnes[uid]["roles"].append(f"ref_dir:{k[3]}")
    personnes[uid]["multi"] = M["motif"]
# rattachement administratif : tout le monde dans sa direction (groupe LDAP NON associé à Metabase, voir le référentiel)
for uid, P in personnes.items():
    if P["direction"]: membre(f"rattachement-dir-{P['direction']}", uid)

out = []
for uid, P in personnes.items():
    p, n = P["nom"].split(" ", 1)
    out += [f"dn: uid={uid},ou=people,dc=altair,dc=local", "objectClass: inetOrgPerson", f"uid: {uid}", f"cn: {P['nom']}",
            f"givenName: {p}", f"sn: {n}", f"mail: {uid}@altair.local", "userPassword: Altair2026!", f"title: {P['titre']}", ""]
for g, m in groupes.items():
    if not m: m = ["placeholder"]
    out += [f"dn: cn={g},ou=groups,dc=altair,dc=local", "objectClass: groupOfNames", f"cn: {g}"] + \
           [f"member: uid={x},ou=people,dc=altair,dc=local" for x in dict.fromkeys(m)] + [""]
open(os.path.join(ICI, "ldap/annuaire_v2.ldif"), "w").write("\n".join(out))
json.dump({"personnes": personnes, "groupes": {g: list(dict.fromkeys(m)) for g, m in groupes.items()}},
          open(os.path.join(ICI, "config/personnes.json"), "w"), ensure_ascii=False, indent=1)
print(len(personnes), "personnes,", len(groupes), "groupes LDAP")
