const mb = require('../../mb.js');
const LOC = 'docs/latest/people-and-groups/images/ldap-group-mapping.png';
(async () => {
  await mb.api('PUT', '/setting/ldap-host', { value: 'ldap.exemple.fr' }); await mb.api('PUT', '/setting/ldap-user-base', { value: 'ou=users,dc=example,dc=org' });
  try {
  const E = require('./etat.json');
  await mb.api('PUT', '/setting/ldap-group-mappings', { value: { 'cn=Ventes,ou=Groups,dc=example,dc=org': [E.gventes] } });
  await mb.api('PUT', '/setting/ldap-group-sync', { value: true });
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1150, hauteur: 2000 });
    await page.goto(mb.url('/admin/settings/authentication/ldap')); await mb.attendre(page, 1500);
    const carte = page.getByText('Mapping de groupes', { exact: true }).first().locator('xpath=ancestor::*[.//input[@placeholder="ou=groups,dc=example,dc=org"]][1]');
    await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/ldapfull.png', fullPage: true });
    await mb.capturer(page, carte, LOC, { marge: 6 });
    console.log(mb.comparer(LOC)); await fermer();
  } finally {
    await mb.api('PUT', '/setting/ldap-group-sync', { value: null });
    await mb.api('PUT', '/setting/ldap-group-mappings', { value: {} });
  }
  } finally { await mb.api('PUT', '/setting/ldap-host', { value: null }); await mb.api('PUT', '/setting/ldap-user-base', { value: null }); }
})().catch(e => { console.error(e); process.exit(1); });
