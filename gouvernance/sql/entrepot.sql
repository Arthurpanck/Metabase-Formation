-- Entrepôt de données fictif « Groupe Altaïr » (données générées, aucune donnée réelle)
-- Un schéma par direction + un schéma RH sensible.
create schema if not exists commercial;
create schema if not exists finance;
create schema if not exists operations;
create schema if not exists rh;

drop table if exists commercial.ventes, commercial.clients, commercial.objectifs,
  finance.budget, finance.depenses, operations.expeditions, operations.entrepots,
  rh.salaries, rh.absences cascade;

create table commercial.clients as
select i as client_id,
       'Client ' || lpad(i::text, 4, '0') as nom,
       (array['PME','ETI','Grand compte','Collectivité'])[1 + (i % 4)] as segment,
       (array['COM-NORD','COM-SUD'])[1 + (i % 2)] as delegation,
       (array['Lille','Amiens','Rouen','Marseille','Nice','Montpellier'])[1 + (i % 6)] as ville
from generate_series(1, 400) i;

create table commercial.ventes as
select v as vente_id,
       c.client_id,
       c.delegation,
       case when c.delegation = 'COM-NORD' then (array['COM-NORD-VENTES','COM-NORD-ADV'])[1 + (v % 2)]
            else 'COM-SUD-VENTES' end as service,
       (date '2025-01-01' + ((v * 37) % 700))::date as date_vente,
       (array['Transport express','Messagerie','Logistique contractuelle','Stockage'])[1 + (v % 4)] as offre,
       round((200 + (v * 7919 % 9800))::numeric, 2) as montant_ht,
       'Commercial ' || (1 + v % 15) as commercial
from generate_series(1, 6000) v
join commercial.clients c on c.client_id = 1 + (v % 400);

create table commercial.objectifs as
select d as delegation, m::date as mois, (150000 + (extract(month from m)::int * 5000))::numeric as objectif_ht
from unnest(array['COM-NORD','COM-SUD']) d,
     generate_series(date '2025-01-01', date '2026-12-01', interval '1 month') m;

create table finance.budget as
select dir as direction, poste, m::date as mois,
       (20000 + (length(poste) * 1000) + extract(month from m)::int * 300)::numeric as budget
from unnest(array['COM','FIN','OPS']) dir,
     unnest(array['Personnel','Informatique','Déplacements','Sous-traitance']) poste,
     generate_series(date '2025-01-01', date '2026-12-01', interval '1 month') m;

create table finance.depenses as
select i as depense_id,
       (array['COM','FIN','OPS'])[1 + (i % 3)] as direction,
       (array['Personnel','Informatique','Déplacements','Sous-traitance'])[1 + (i % 4)] as poste,
       (date '2025-01-01' + ((i * 13) % 700))::date as date_depense,
       round((50 + (i * 4241 % 4950))::numeric, 2) as montant
from generate_series(1, 5000) i;

create table operations.entrepots as
select i as entrepot_id, 'Entrepôt ' || v as nom, v as ville,
       case when v in ('Lille','Rouen') then 'COM-NORD' else 'COM-SUD' end as zone
from unnest(array['Lille','Rouen','Marseille','Lyon']) with ordinality as t(v, i);

create table operations.expeditions as
select e as expedition_id,
       1 + (e % 4) as entrepot_id,
       (date '2025-01-01' + ((e * 11) % 700))::date as date_expedition,
       (e * 31 % 97) / 10.0 as poids_tonnes,
       case when e % 17 = 0 then 'En retard' when e % 41 = 0 then 'Perdue' else 'Livrée' end as statut,
       1 + (e * 7 % 72) as delai_heures
from generate_series(1, 8000) e;

-- Données sensibles : ne doivent être vues que par la RH / paie
create table rh.salaries as
select s as matricule,
       'Salarié ' || lpad(s::text, 3, '0') as nom,
       (array['COM','FIN','OPS'])[1 + (s % 3)] as direction,
       (array['Employé','Agent de maîtrise','Cadre'])[1 + (s % 3)] as statut,
       (28000 + (s * 1777 % 42000))::numeric as salaire_annuel_brut,
       (date '2010-01-01' + (s * 53 % 5000))::date as date_entree
from generate_series(1, 300) s;

create table rh.absences as
select a as absence_id, 1 + (a % 300) as matricule,
       (array['Maladie','Congés payés','RTT','Formation'])[1 + (a % 4)] as motif,
       (date '2025-01-01' + ((a * 3) % 700))::date as date_debut, 1 + (a % 10) as nb_jours
from generate_series(1, 2500) a;

-- Couche « vitrine » : vues agrégées non sensibles (piste de contournement OSS)
create schema if not exists vitrine;
create or replace view vitrine.ca_mensuel_delegation as
  select delegation, date_trunc('month', date_vente)::date as mois, sum(montant_ht) as ca_ht, count(*) as nb_ventes
  from commercial.ventes group by 1, 2;
create or replace view vitrine.effectifs_par_direction as
  select direction, statut, count(*) as effectif from rh.salaries group by 1, 2;
