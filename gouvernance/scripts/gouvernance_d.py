"""Gouvernance D : métriques, modèles et questions HOMOLOGUÉS (Metabase OSS).

Circuit :  auteur (référent data) -> candidat dans Bibliothèque > domaine (fiche descriptive complète)
           -> Comité data (LDAP comite-data) relit, puis DÉPLACE dans « Référentiel homologué » et préfixe le nom par « ✅ ».
- Référentiel homologué : View pour tous, Curate pour le Comité data uniquement (les référents ne peuvent plus modifier
  un élément homologué, ni ses dépendances : les modèles sources sont homologués aussi).
- Le Comité a Curate sur la Bibliothèque pour pouvoir en sortir les candidats (un déplacement exige l'écriture des deux côtés).
- Catalogue : table vitrine.catalogue_homologation alimentée par controle_homologation.py, lisible par tous.
"""
import sys, json
import psycopg2
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import *

OUT = __file__.rsplit("/", 2)[0] + "/resultats/"
C = json.load(open(OUT + "collections_B.json"))
g = groups()
COMITE = g["Comité data"]

def mk(name, parent, desc):
    s, cols = req("GET", "/api/collection?archived=false")
    for c in cols:
        if c.get("name") == name and (c.get("location") or "/").rstrip("/").split("/")[-1] == (str(parent) if parent else ""):
            return c["id"]
    return req("POST", "/api/collection", {"name": name, "parent_id": parent, "description": desc})[1]["id"]

FICHE = ("Fiche obligatoire dans la description : DÉFINITION | CALCUL | SOURCE (modèle #id) | PÉRIMÈTRE | "
         "PROPRIÉTAIRE (référent) | HOMOLOGUÉ PAR | VERSION (vN du JJ/MM/AAAA).")
D = {}
D["ref"] = mk("✅ Référentiel homologué", None,
              "Contenus homologués par le Comité data : seuls ces chiffres font foi. Lecture pour tous, modification par le Comité data. " + FICHE)
D["ref-modeles"] = mk("Modèles homologués", D["ref"], "Sources des métriques et questions homologuées. " + FICHE)
D["ref-metriques"] = mk("Métriques homologuées", D["ref"], "Indicateurs de référence (toujours bâtis sur un modèle homologué). " + FICHE)
D["ref-questions"] = mk("Questions de référence", D["ref"], "Questions toutes faites homologuées. " + FICHE)
D["ref-dashboards"] = mk("Tableaux de bord de référence", D["ref"], "Tableaux de bord homologués, avec filtres. " + FICHE)

s, cg = req("GET", "/api/collection/graph")
G = {str(v): {} for k, v in g.items() if k != "Administrators"}
for cid in D.values():
    for gid in G:
        G[gid][str(cid)] = "none"
    G[str(g["All Users"])][str(cid)] = "read"
    G[str(COMITE)][str(cid)] = "write"
for k in ["lib", "lib-Commercial", "lib-Finance", "lib-Opérations"]:   # pour pouvoir sortir les candidats
    G[str(COMITE)][str(C[k])] = "write"
G = {k: v for k, v in G.items() if v}
print("droits collections", req("PUT", "/api/collection/graph", {"revision": cg["revision"], "groups": G})[0])

# Catalogue (table lue par tous via la vitrine)
cx = psycopg2.connect(host="localhost", dbname="entrepot", user="postgres", password="pgpass")
cx.autocommit = True
cur = cx.cursor()
cur.execute("""create table if not exists vitrine.catalogue_homologation (
  element_id int primary key, type text, nom text, collection text, definition text,
  auteur text, homologue_par text, date_homologation timestamptz, empreinte text, dependances text,
  statut_controle text, detail_controle text, controle_le timestamptz default now())""")
cur.execute("grant select on vitrine.catalogue_homologation to mb_general, mb_rh")
print("catalogue ok")
req("POST", "/api/database/2/sync_schema")
C.update(D)
json.dump(C, open(OUT + "collections_B.json", "w"), indent=1)
print(json.dumps(D, ensure_ascii=False))
