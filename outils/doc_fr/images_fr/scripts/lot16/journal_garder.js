const mb = require('../../mb.js');
const P = 'docs/latest/';
const E = [
 ['embedding/images/signed-embedding-jwt.png','schema','schéma de flux JWT : traduire VISITOR ARRIVES / SIGNED REQUEST / RESPONSE / SUCCESS! et les textes'],
 ['embedding/images/create-shared-collection.png','pro','tenants (collections externes) : Pro/Enterprise'],
 ['embedding/images/edit-tenant-strategy.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/edit-tenant.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/new-tenant.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/slug-attribute.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/tenant-collections.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/tenant-groups.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/tenants.png','pro','tenants : Pro/Enterprise'],
 ['embedding/images/locked-parameters.png','schema','illustration : traduire CUSTOMER A/B/C, DASHBOARD, VIEW FOR CUSTOMER X'],
 ['installation-and-operation/images/Metabase-AWS-SI.png','schema','schéma AWS : seuls Subnet 1/2/3 seraient à traduire (Sous-réseau)'],
 ...['RDSConnectionData','RDSDBIdentifier','RDSEditInboundRule','RDSEditInboundRuleSG','RDSInboundRule','RDSInitialDatabase','RDSInstanceSize','RDSMultiAZ','RDSPostgresSettings','RDSSecurityGroupRules','RDSVPCSecurityGroup'].map(n=>[`installation-and-operation/images/${n}.png`,'tiers','console AWS RDS']),
 ['installation-and-operation/images/create-development-instance.png','pro','instances de développement : Pro/Enterprise (Metabase Store)'],
 ['installation-and-operation/images/watermark-banner.png','pro','instance de développement (filigrane) : Pro/Enterprise'],
 ['installation-and-operation/images/prometheus.png','tiers','interface Prometheus'],
 ...['AZDatabase','AZMarketPlaceVnet','AZMarketplaceWebApp','AZNetworks','AZPostgreSQLMain','AZPrivateLink','AZResource_group_Add','AZVNETPublicSubnet','AZVNETintegration','AZVnet'].map(n=>[`installation-and-operation/images/${n}.png`,'tiers','portail Azure']),
 ...['EBDatabaseEndpoint','EBTerminateEnvironment','RDSSnapshotsMenu','RDSTakeSnapshot'].map(n=>[`installation-and-operation/images/${n}.png`,'tiers','console AWS (Elastic Beanstalk / RDS)']),
 ['installation-and-operation/images/security-center.png','pro','centre de sécurité : Pro/Enterprise'],
 ['installation-and-operation/images/security-notify.png','pro','centre de sécurité : Pro/Enterprise'],
 ['troubleshooting-guide/images/chrome-har-settings.png','tiers','outils de développement Chrome'],
 ['troubleshooting-guide/images/sample-error-sql.png','sans_texte','seulement un message d’erreur renvoyé par BigQuery (texte de la base, pas de l’interface)'],
 ...['AddRemoteHost','ClickAddJMXHost','EnterJMXPort','HeapDump','LocalProcessVisualVM','OpenRemoteInstance','SetRemoteHostName','ThreadDump'].map(n=>[`troubleshooting-guide/images/${n}.png`,'tiers','VisualVM']),
 ['cloud/images/connect-google-sheets.png','pro','Google Sheets : Metabase Cloud uniquement'],
 ['cloud/images/disconnect-from-google-sheets.png','pro','Google Sheets : Metabase Cloud uniquement'],
 ['cloud/images/migration-complete.png','tiers','Metabase Store (site externe)'],
 ['cloud/images/provisioning.png','tiers','Metabase Store (site externe)'],
 ['cloud/images/add-data.png','pro','menu « Connect Google Sheets » : Metabase Cloud uniquement'],
];
for (const [l,s,n] of E) mb.journal('lot16', P+l, s, n);
console.log(E.length);
