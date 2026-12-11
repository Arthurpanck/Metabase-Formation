# Gouvernance Metabase Community Edition : tests et simulation

Livrable principal : **`Rapport_gouvernance_Metabase_CE.docx`**.

Banc d'essai reproductible (tout est fictif : entreprise « Groupe Altaïr », données et annuaire générés) :
- Metabase CE (image `mirror.gcr.io/metabase/metabase`, v0.65.9.3 testée), base interne Postgres, entrepôt `sql/entrepot.sql`,
  rôles Postgres `sql/roles.sql`, annuaire OpenLDAP `ldap/annuaire.ldif` (osixia/openldap).
- `scripts/` : mise en place des gouvernances (`gouvernance_a.py`, `gouvernance_b.py`, `gouvernance_b_prime.py`, `gouvernance_b_seconde.py`),
  LDAP (`config_ldap.py`, `provisionner_depuis_ldap.py`), contrôles (`tests_b.py`, `audit.py`, `stats.py`), client des agents (`mb.py`),
  génération du rapport (`rapport/contenu.py` puis `rapport/build.js`).
- `agents/` : consignes, journaux et rapports des 15 agents (3 tours × 5), charte utilisateur `charte_B.md`.
- `resultats/` : audits, tests, statistiques, recherche documentaire.

Les mots de passe présents dans les scripts sont ceux de l'instance de test locale et jetable.
