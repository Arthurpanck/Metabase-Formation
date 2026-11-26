const mb = require('../../mb.js');
const LOC = 'docs/latest/configuring-metabase/images/email-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1050, hauteur: 1300 });
  await page.goto(mb.url('/admin/settings/email')); await mb.attendre(page, 1500);
  // capture seulement : aucun champ n'est modifié (les réglages s'enregistrent à la perte du focus)
  const carte = page.getByText('Envoyer un e-mail de test').locator('xpath=ancestor::*[.//input][1]');
  await mb.capturer(page, carte, LOC, { marge: 4 });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
