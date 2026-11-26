# Lot 16 : rapport

58 images : **remplacee 2**, **tiers 37**, **pro 15**, **schema 3**, **sans_texte 1**, impossible 0, gif 0.

- remplacee : `cloud/images/read-only-banner.png`, `cloud/images/snapshot-uploaded.png` (Admin > Paramètres > Cloud).
- tiers : consoles AWS (RDS, Elastic Beanstalk), portail Azure, VisualVM, Prometheus, DevTools Chrome, Metabase Store
  (`migration-complete`, `provisioning` : site externe store.metabase.com).
- pro : tenants (8), instance de développement (2), centre de sécurité (2), Google Sheets / menu « Add data » de Cloud (3).
- schema : `signed-embedding-jwt` (traduire les 4 étapes du flux JWT), `locked-parameters` (CUSTOMER A/B/C, DASHBOARD,
  VIEW FOR CUSTOMER), `Metabase-AWS-SI` (Subnet 1/2/3).
- sans_texte : `sample-error-sql` (seul un message d'erreur BigQuery, pas de texte d'interface).

## Leçons
1. Les états de migration vers le Cloud (`/admin/settings/cloud`) se reproduisent sans toucher l'instance partagée en
   interceptant dans le navigateur `GET /api/cloud-migration` (`page.route` → `{state: 'dump'|'upload'|'done', progress,
   created_at, updated_at}`). États : `dump` = « Création d'un instantané de cette instance… », `upload` = « Envoi de
   l'instantané vers le cloud… », `done` = « Le snapshot a été uploadé dans le Cloud ». Ne jamais faire `POST` : cela
   contacte le Store et met toute l'instance en lecture seule.
2. Le bandeau jaune « Metabase est en maintenance et fonctionne en mode Lecture seule… » s'obtient en réécrivant
   `read-only-mode: true` dans la réponse de `GET /api/session/properties` (`route.fetch()` puis `fulfill({response, json})`).
3. v65 : l'admin n'a plus les onglets « Setup / Troubleshooting » ; barre : Paramètres, Bases de données, IA,
   Métadonnées des tables, Personnes, Autorisations, Performances, Aide. La page s'appelle « Cloud ».
4. Une fois, la page a atterri sur `/admin/databases/create` au lieu de la page demandée (aléa) : attendre un texte
   attendu (`getByText(...).waitFor()`) avant de capturer évite d'écraser une image avec le mauvais écran.
5. Trier d'abord par la page : les phrases « disponible qu'avec les offres Pro et Enterprise » / « Metabase Cloud
   uniquement » suffisent à classer `pro` des séries entières (tenants, centre de sécurité, instance de développement).

Suggestion pour `mb.js` : une aide `mb.simuler(page, chemin, json)` pour les interceptions d'API serait utile.
