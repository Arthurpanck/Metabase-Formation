# Recette du « Référentiel de gouvernance v2 » (proposition utilisateur)

Livrables (`livrables/`) :
- `Referentiel_gouvernance_Metabase_CE_v3_recette.docx` : le document d'origine (v2) avec les corrections en suivi de modifications et les preuves de test en commentaires.
- `Recette_referentiel_v2_Metabase_CE.docx` : rapport de recette chiffré.
- `Referentiel_gouvernance_Metabase_CE_v2.docx` : le document d'origine, tel que reçu.

Banc d'essai (instance Metabase OSS 0.65.9.3 vierge sur le port 3001, même Postgres et même OpenLDAP que les tours A à E) :
1. `sql/entrepot_v2.sql` : un schéma par service, des vues de synthèse par direction, la Paie sur une connexion à part.
2. `config/organisation.json` puis `scripts/generer_annuaire.py` : 164 comptes LDAP (`ldap/annuaire_v2.ldif`, `config/personnes.json`).
3. `scripts/installer_v2.py` : groupes, correspondances LDAP, 101 collections, matrice des droits, droits sur les données.
4. `scripts/simulation.py jour1 | sonde | vie | amendement | retirer_amendement | foule <minutes> | audit` : la foule et l'oracle.
5. `agents/` : charte, consignes, journaux et rapports des 6 personnes jouées par des agents (`scripts/mb2.sh <uid> <commande>`).
6. `scripts/stats_v2.py`, `scripts/contenu_recette.py` (puis `../scripts/rapport/build.js`), `scripts/redline_v3.py`.

Le journal brut de la foule (43 Mo) n'est pas versionné : `resultats/sim_foule_journal.json.gz`.
