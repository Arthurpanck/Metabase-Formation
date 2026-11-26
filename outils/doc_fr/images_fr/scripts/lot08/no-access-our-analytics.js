// collection-permissions : Autorisations > Collections > Nos analyses, menu de Tous les utilisateurs ouvert sur « Aucun accès » (non enregistré)
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-collection-permissions/no-access-our-analytics.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/admin/permissions/collections/root')); await mb.attendre(page, 1500);
  // masquer les collections des autres agents dans l'arbre de gauche
  await page.evaluate(() => {
    const garder = ['Nos analyses', 'Automatically Generated Dashboards'];
    for (const el of document.querySelectorAll('aside li, aside [role=treeitem], aside a')) {
      const t = el.innerText.trim(); if (t && !garder.some(g => t.startsWith(g))) el.style.display = 'none';
    }
  });
  await sansBandeau(page);
  const ligne = page.getByRole('row').filter({ hasText: 'Tous les utilisateurs' });
  await ligne.getByText('Gérer', { exact: true }).click(); await page.waitForTimeout(700);
  await page.getByRole('option').filter({ hasText: 'Aucun accès' }).first().hover(); await page.waitForTimeout(400);
  const sw = page.getByText('Aussi modifier les sous-collections');
  const box = await sw.boundingBox();
  await page.locator('input[type=checkbox]').filter({ visible: true }).last().click({ force: true }).catch(() => {});
  await page.waitForTimeout(400);
  await page.getByRole('option').filter({ hasText: 'Aucun accès' }).first().hover(); await page.waitForTimeout(400);
  await mb.capturer(page, { x: 0, y: 0, width: 1030, height: 571 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
