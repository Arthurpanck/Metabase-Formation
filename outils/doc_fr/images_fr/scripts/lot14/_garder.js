const mb = require('../../mb.js');
const P='docs/latest/', pg=P+'people-and-groups/images/', pe=P+'permissions/images/', cf=P+'configuring-metabase/images/', db=P+'databases/images/';
const L = [
 [pg+'saml-okta-groups.png','pro','Authentification SAML : fonction Pro/Enterprise'],
 [pg+'auth0callbackurl.png','tiers','Console Auth0'],[pg+'auth0createapp.png','tiers','Console Auth0'],[pg+'auth0regularapp.png','tiers','Console Auth0'],
 [pg+'auth0saml2addon.png','tiers','Console Auth0'],[pg+'auth0samlmappings.png','tiers','Console Auth0'],[pg+'auth0samlusage.png','tiers','Console Auth0'],
 [pg+'saml-azure-ad-create.png','tiers','Portail Azure'],[pg+'saml-azure-ad-enterprise-app.png','tiers','Portail Azure'],[pg+'saml-azure-app-saml.png','tiers','Portail Azure'],[pg+'saml-azure-step-1.png','tiers','Portail Azure'],
 [pg+'okta-adding-groups.png','tiers','Console Okta'],[pg+'okta-group-attribute.png','tiers','Console Okta'],[pg+'okta-new-attribute-custom.png','tiers','Console Okta'],[pg+'okta-new-attribute.png','tiers','Console Okta'],
 [pg+'user-provisioning.png','pro','Provisioning SCIM : fonction Pro/Enterprise'],
 [pe+'connection-impersonation.png','schema','Schéma : libellés DATA ENGINEER, PEOPLE OPS, DATABASE, SALARIES, PR SPECIALIST, rôles à traduire'],
 [pe+'database-routing-diagram.png','schema','Schéma : ADMIN, CUSTOMER A/B, QUERY, DATABASE PRIMARY/CUSTOMER A/B à traduire'],
 [pe+'row-and-column-level-security.png','schema','Schéma : CUSTOMER A/B/C, DASHBOARD VIEW FOR CUSTOMER… et en-têtes du tableau à traduire'],
 [pe+'database-routing.png','pro','Routage de base de données : Pro/Enterprise'],
 [pe+'select-impersonated.png','pro','Usurpation d’identité : Pro/Enterprise'],
 [pe+'user-attribute-impersonation.png','pro','Attributs utilisateur (usurpation d’identité) : Pro/Enterprise'],
 [pe+'advanced-example-1-people-table.png','sans_texte','Seulement des noms de colonnes et des données de People'],
 [pe+'apply-row-and-column-security.png','pro','Sécurité ligne/colonne : Pro/Enterprise'],
 [pe+'question-modal.png','pro','Sécurité ligne/colonne : Pro/Enterprise'],
 [pe+'select-user-attribute.png','pro','Sécurité ligne/colonne : Pro/Enterprise'],
 [pe+'change-permissions.png','pro','Autorisations des dossiers d’extraits : Pro/Enterprise'],
 [pe+'create-new-folder-modal.png','pro','Dossiers d’extraits : Pro/Enterprise'],
 [pe+'enterprise-add-snippet.png','pro','Champ dossier d’extrait : Pro/Enterprise'],
 [pe+'snippet-folder.png','pro','Menu « Nouveau dossier » d’extraits : Pro/Enterprise'],
 [cf+'chart-colors.png','pro','Couleurs des graphiques (personnalisation de l’apparence) : Pro/Enterprise'],
 [cf+'lighthouse-illustration.png','schema','Illustration sans texte'],
 [cf+'preview.png','pro','Aperçu des couleurs des graphiques : Pro/Enterprise'],
 [cf+'qb-colors.png','pro','Couleurs personnalisées du constructeur de requêtes : Pro/Enterprise'],
 [cf+'sailboat.png','pro','Choix d’illustration : Pro/Enterprise'],
 [cf+'user-interface-colors.png','pro','Couleurs de l’interface : Pro/Enterprise'],
 [cf+'font-settings.png','pro','Polices : Pro/Enterprise'],
 [db+'atlas-connect.png','tiers','MongoDB Atlas'],[db+'connection-string.png','tiers','MongoDB Atlas'],
];
for (const [l,s,n] of L) mb.journal('lot14', l, s, n);
console.log(L.length);
