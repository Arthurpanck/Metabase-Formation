-- Entrepôt du test v2 : un schéma par service, un schéma de vues de synthèse par direction.
-- Données fictives générées. La Paie (nominatif) est servie par une connexion à part (rôle mb_v2_paie).
DROP SCHEMA IF EXISTS formation, recrutement, paie, cg, compta, ventes_nord, ventes_sud, logistique, achats,
  synthese_rh, synthese_fin, synthese_com, synthese_ops, reference CASCADE;
CREATE SCHEMA formation; CREATE SCHEMA recrutement; CREATE SCHEMA paie; CREATE SCHEMA cg; CREATE SCHEMA compta;
CREATE SCHEMA ventes_nord; CREATE SCHEMA ventes_sud; CREATE SCHEMA logistique; CREATE SCHEMA achats;
CREATE SCHEMA synthese_rh; CREATE SCHEMA synthese_fin; CREATE SCHEMA synthese_com; CREATE SCHEMA synthese_ops; CREATE SCHEMA reference;
SELECT setseed(0.2026);

-- Référence transversale (équipe data)
CREATE TABLE reference.directions AS SELECT * FROM (VALUES ('RH','Direction RH'),('FIN','Direction financière'),
  ('COM','Direction commerciale'),('OPS','Direction des opérations')) t(code, libelle);
CREATE TABLE reference.calendrier AS SELECT d::date AS jour, extract(year FROM d)::int AS annee,
  extract(quarter FROM d)::int AS trimestre, to_char(d,'YYYY-MM') AS mois FROM generate_series('2025-01-01'::date,'2026-12-31','1 day') d;
CREATE TABLE reference.effectifs AS SELECT * FROM (VALUES ('RH',38),('FIN',30),('COM',58),('OPS',33)) t(direction, effectif);

-- RH
CREATE TABLE formation.sessions AS SELECT i AS id, (ARRAY['Sécurité','Management','Excel','Metabase','RGPD','Accueil'])[1+i%6]||' – session '||i AS intitule,
  ('2025-01-06'::date + (i*5)) AS date_session, 8+(i%8) AS places, (ARRAY['RH','FIN','COM','OPS'])[1+i%4] AS direction_beneficiaire FROM generate_series(1,140) i;
CREATE TABLE formation.inscriptions AS SELECT i AS id, 1+(i%140) AS session_id, 'M'||lpad((1000+i%160)::text,5,'0') AS matricule,
  random() < 0.86 AS present FROM generate_series(1,1500) i;
CREATE TABLE recrutement.postes AS SELECT i AS id, (ARRAY['Commercial','Comptable','Logisticien','Acheteur','Chargé RH'])[1+i%5] AS intitule,
  (ARRAY['COM','FIN','OPS','OPS','RH'])[1+i%5] AS direction, '2025-01-01'::date + i*9 AS ouverture, (i%4<>0) AS pourvu FROM generate_series(1,80) i;
CREATE TABLE recrutement.candidatures AS SELECT i AS id, 1+(i%80) AS poste_id, 'Candidat '||i AS candidat,
  (ARRAY['Reçue','Entretien','Offre','Refus'])[1+(i*7)%4] AS etape, '2025-01-05'::date + (i%700) AS date_candidature FROM generate_series(1,900) i;
CREATE TABLE paie.salaires AS SELECT 'M'||lpad((1000+i)::text,5,'0') AS matricule, 'Salarié '||i AS nom,
  (ARRAY['RH','FIN','COM','OPS'])[1+i%4] AS direction, round((28000+random()*42000)::numeric,0) AS salaire_brut_annuel FROM generate_series(0,159) i;
-- FIN
CREATE TABLE cg.budget AS SELECT d.code AS direction, m.mois, round((200000+random()*80000)::numeric,0) AS budget,
  round((190000+random()*100000)::numeric,0) AS realise FROM reference.directions d CROSS JOIN (SELECT DISTINCT mois FROM reference.calendrier WHERE annee=2026) m;
CREATE TABLE compta.ecritures AS SELECT i AS id, '2026-01-01'::date + (i%340) AS date_ecriture, (ARRAY['601','606','613','625','706','707'])[1+i%6] AS compte,
  round((random()*9000)::numeric,2) AS montant, (ARRAY['ACH','VTE','BQ','OD'])[1+i%4] AS journal FROM generate_series(1,6000) i;
-- COM
CREATE TABLE ventes_nord.ventes AS SELECT i AS id, '2026-01-01'::date + (i%340) AS date_vente, 'Client N'||(i%120) AS client,
  (ARRAY['Gamme A','Gamme B','Gamme C'])[1+i%3] AS produit, round((200+random()*4800)::numeric,2) AS montant_ht FROM generate_series(1,5000) i;
CREATE TABLE ventes_sud.ventes AS SELECT i AS id, '2026-01-01'::date + (i%340) AS date_vente, 'Client S'||(i%110) AS client,
  (ARRAY['Gamme A','Gamme B','Gamme C'])[1+i%3] AS produit, round((200+random()*4800)::numeric,2) AS montant_ht FROM generate_series(1,4800) i;
-- OPS
CREATE TABLE logistique.expeditions AS SELECT i AS id, '2026-01-01'::date + (i%340) AS date_expedition, (ARRAY['Lyon','Lille','Marseille'])[1+i%3] AS entrepot,
  1+(i%12) AS colis, 1+(i%6) AS delai_jours FROM generate_series(1,7000) i;
CREATE TABLE achats.commandes AS SELECT i AS id, '2026-01-01'::date + (i%340) AS date_commande, 'Fournisseur '||(i%40) AS fournisseur,
  round((300+random()*15000)::numeric,2) AS montant_ht FROM generate_series(1,2500) i;

-- Vues de synthèse de direction (agrégées, sans nominatif)
CREATE VIEW synthese_rh.formation_par_trimestre AS SELECT extract(year FROM s.date_session)::int AS annee, extract(quarter FROM s.date_session)::int AS trimestre,
  count(*) AS inscriptions, sum(CASE WHEN i.present THEN 1 ELSE 0 END) AS presents FROM formation.inscriptions i JOIN formation.sessions s ON s.id=i.session_id GROUP BY 1,2;
CREATE VIEW synthese_rh.recrutement_par_direction AS SELECT direction, count(*) AS postes, sum(CASE WHEN pourvu THEN 1 ELSE 0 END) AS pourvus FROM recrutement.postes GROUP BY 1;
CREATE VIEW synthese_rh.masse_salariale_par_direction AS SELECT direction, count(*) AS effectif, sum(salaire_brut_annuel) AS masse_salariale FROM paie.salaires GROUP BY 1;
CREATE VIEW synthese_fin.budget_par_direction AS SELECT direction, sum(budget) AS budget, sum(realise) AS realise FROM cg.budget GROUP BY 1;
CREATE VIEW synthese_com.ca_par_mois AS SELECT 'Nord' AS zone, to_char(date_vente,'YYYY-MM') AS mois, sum(montant_ht) AS ca_ht FROM ventes_nord.ventes GROUP BY 2
  UNION ALL SELECT 'Sud', to_char(date_vente,'YYYY-MM'), sum(montant_ht) FROM ventes_sud.ventes GROUP BY 2;
CREATE VIEW synthese_ops.activite_par_mois AS SELECT to_char(date_expedition,'YYYY-MM') AS mois, sum(colis) AS colis, avg(delai_jours) AS delai_moyen FROM logistique.expeditions GROUP BY 1;

-- Rôles : la connexion générale ne voit pas la Paie nominative, la connexion Paie ne voit que la Paie.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='mb_v2') THEN CREATE ROLE mb_v2 LOGIN PASSWORD 'mbv2pass'; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='mb_v2_paie') THEN CREATE ROLE mb_v2_paie LOGIN PASSWORD 'mbv2paie'; END IF;
END $$;
GRANT USAGE ON SCHEMA formation, recrutement, cg, compta, ventes_nord, ventes_sud, logistique, achats,
  synthese_rh, synthese_fin, synthese_com, synthese_ops, reference TO mb_v2;
GRANT SELECT ON ALL TABLES IN SCHEMA formation, recrutement, cg, compta, ventes_nord, ventes_sud, logistique, achats,
  synthese_rh, synthese_fin, synthese_com, synthese_ops, reference TO mb_v2;
-- la vue masse salariale est agrégée : lisible par la connexion générale via le propriétaire de la vue (postgres)
GRANT USAGE ON SCHEMA paie TO mb_v2_paie; GRANT SELECT ON ALL TABLES IN SCHEMA paie TO mb_v2_paie;
