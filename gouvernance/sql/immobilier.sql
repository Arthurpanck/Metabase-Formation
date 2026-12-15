-- Domaine « Immobilier » (ajouté au tour E pour tester l'ajout d'un domaine au référentiel)
create schema if not exists immobilier;
drop table if exists immobilier.sites;
create table immobilier.sites (site_id int primary key, nom text, ville text, direction text, type_site text,
  surface_m2 int, loyer_annuel_ht numeric(12,2), proprietaire boolean);
insert into immobilier.sites values
 (1,'Siège Lyon','Lyon','FIN','Bureaux',4200,0,true),
 (2,'Agence Lille','Lille','COM','Bureaux',650,98000,false),
 (3,'Agence Marseille','Marseille','COM','Bureaux',720,104000,false),
 (4,'Entrepôt Vénissieux','Vénissieux','OPS','Entrepôt',18000,1260000,false),
 (5,'Entrepôt Fos','Fos-sur-Mer','OPS','Entrepôt',24000,1440000,false),
 (6,'Plateforme Roissy','Roissy','OPS','Entrepôt',15500,1395000,false),
 (7,'Agence Bordeaux','Bordeaux','COM','Bureaux',540,81000,false);
grant usage on schema immobilier to mb_general;
grant select on all tables in schema immobilier to mb_general;
