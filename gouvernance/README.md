# Gouvernance Metabase Community Edition : tests et simulation

Livrable principal : **`Rapport_gouvernance_Metabase_CE.docx`**.

Banc d'essai reproductible (tout est fictif : entreprise « Groupe Altaïr », données et annuaire générés) :
- Metabase CE (image `mirror.gcr.io/metabase/metabase`, v0.65.9.3 testée), base interne Postgres, entrepôt `sql/entrepot.sql`,
  rôles Postgres `sql/roles.sql`, annuaire OpenLDAP `ldap/annuaire.ldif` (osixia/openldap).
- `scripts/` : mise en place des gouvernances (`gouvernance_a.py`, `gouvernance_b.py`, `gouvernance_b_prime.py`, `gouvernance_b_seconde.py`),
  LDAP (`config_ldap.py`, `provisionner_depuis_ldap.py`), contrôles (`tests_b.py`, `audit.py`, `stats.py`), client des agents (`mb.py`),
  référentiel homologué (`gouvernance_d.py`, contrôle quotidien `controle_homologation.py --restaurer` à planifier chaque nuit, tests `tests_d.py`),
  référentiel découpé par domaine avec un Comité data par domaine plus un Transverse (`config/domaines.json`, `gouvernance_e.py --appliquer`,
  tests `tests_e.py` ; `provisionner_depuis_ldap.py --appliquer` synchronise chaque nuit les groupes LDAP `comite-data-<domaine>`),
  génération du rapport (`rapport/contenu.py` puis `rapport/build.js`).
- `agents/` : consignes, journaux et rapports des 25 agents (5 tours × 5, A à E) et des épilogues des tours D et E, chartes utilisateur `charte_B.md`, `charte_D.md` (homologation) et `charte_E.md` (comités par domaine).
- `sql/immobilier.sql` : domaine Immobilier ajouté au tour E.
- `resultats/` : audits, tests, statistiques, recherche documentaire, dernier contrôle du référentiel (`controle_homologation.md`).

Les mots de passe présents dans les scripts sont ceux de l'instance de test locale et jetable.
