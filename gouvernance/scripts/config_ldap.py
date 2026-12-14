"""Configure le LDAP de Metabase OSS : un groupe LDAP de service -> 3 groupes Metabase (service, délégation, direction).
Contournement de l'absence de résolution des groupes imbriqués."""
import sys; sys.path.insert(0, __file__.rsplit("/",1)[0])
from commun import *
g=groups(); mappings={}
for s,d in SERVICES.items():
    mappings[f"cn=svc-{s.lower()},ou=groups,{LB}"]=[g[f"Svc {s}"],g[f"Del {d}"],g[f"Dir {DELEGS[d]}"]]
for d in DIRS:  # membres directs d'une direction (directeurs)
    mappings[f"cn=dir-{d.lower()},ou=groups,{LB}"]=[g[f"Dir {d}"]]
for r in ["COM-NORD","COM-SUD","FIN-CG"]:
    mappings[f"cn=referents-data-{r.lower()},ou=groups,{LB}"]=[g[f"Référents data {r}"]]
print(req("PUT","/api/setting/ldap-group-mappings",{"value":mappings}))
