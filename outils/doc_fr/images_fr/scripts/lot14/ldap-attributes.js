const mb = require('../../mb.js');
const LOC = 'docs/latest/people-and-groups/images/ldap-attributes.png';
(async () => {
  await mb.api('PUT', '/setting/ldap-host', { value: 'ldap.exemple.fr' }); await mb.api('PUT', '/setting/ldap-user-base', { value: 'ou=users,dc=example,dc=org' });
  try {
  const { page, fermer } = await mb.ouvrir({ largeur: 1150, hauteur: 1600 });
  await page.goto(mb.url('/admin/settings/authentication/ldap')); await mb.attendre(page, 1200);
  await page.getByText('Attributs', { exact: true }).click(); await page.waitForTimeout(800);
  const carte = page.getByText('Attributs', { exact: true }).locator('xpath=ancestor::*[.//input][1]');
  await mb.capturer(page, carte, LOC, { marge: 6 });
  console.log(mb.comparer(LOC)); await fermer();
  } finally { await mb.api('PUT', '/setting/ldap-host', { value: null }); await mb.api('PUT', '/setting/ldap-user-base', { value: null }); }
})().catch(e => { console.error(e); process.exit(1); });
