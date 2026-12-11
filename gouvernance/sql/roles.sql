-- Contournement OSS : le SQL natif se donne pour une connexion entière.
-- On cloisonne donc dans Postgres, avec un rôle par connexion Metabase.
create role mb_general login password 'mbgeneral';
grant usage on schema commercial, finance, operations, vitrine to mb_general;
grant select on all tables in schema commercial, finance, operations, vitrine to mb_general;
create role mb_rh login password 'mbrh';
grant usage on schema rh, vitrine to mb_rh;
grant select on all tables in schema rh, vitrine to mb_rh;
