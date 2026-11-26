const { mb, LOT, visualiseur } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/add_values.png';
(async () => {
  const { page, fermer } = await visualiseur({ largeur: 1680, hauteur: 1003 });
  const dlg = page.getByRole('dialog').first();
  await dlg.getByRole('button', { name: 'Paramètres' }).click();
  await page.waitForTimeout(800);
  const t = dlg.getByText('Afficher les valeurs sur les points de données').locator('xpath=ancestor::*[.//input][1]').locator('input').first();
  await t.click({ force: true });
  await mb.attendre(page, 1200);
  await mb.capturer(page, dlg, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
