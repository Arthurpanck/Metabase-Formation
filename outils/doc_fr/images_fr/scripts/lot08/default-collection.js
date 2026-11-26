// serialization : créer une nouvelle collection (v65 : fenêtre Nouvelle collection ouverte par le « + » de la section Collections)
const mb = require('../../mb.js'); const masquer = require('./masquer.js');
const LOC = 'cdn.metabase.com/learn/images/serialization/default-collection.png';
(async () => {
  const c = (await mb.api('GET', '/collection')).find(x => x.name === 'Automatically Generated Dashboards');
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 800 });
  await page.goto(mb.url('/collection/root')); await mb.attendre(page, 1500);
  await masquer(page, ['Nos analyses', 'Votre collection personnelle', 'Examples', 'Corbeille', 'Automatically Generated Dashboards']);
  await page.getByTestId('main-navbar-root').getByRole('button', { name: 'Créer une nouvelle collection', exact: true }).click(); await page.waitForTimeout(800);
  const dlg = page.getByRole('dialog').last();
  await dlg.locator('input').first().fill('Default collection'); await page.waitForTimeout(400);
  await mb.capturer(page, dlg, LOC, { marge: 0 });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
