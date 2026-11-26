// data-permissions : choisir « Non » (Créer des requêtes) pour All Users sur la Sample Database (menu ouvert, rien n'est enregistré)
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const LOC = process.env.LOC || 'cdn.metabase.com/learn/images/guide-to-data-permissions/revoke-db-access.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 600 });
  await page.goto(mb.url('/admin/permissions/data/database/1')); await mb.attendre(page, 1500);
  await sansBandeau(page);
  const ligne = page.getByRole('row').filter({ hasText: 'All Users' });
  await ligne.getByText('Constructeur de requêtes et natif').click(); await page.waitForTimeout(700);
  const opt = page.getByRole('option').filter({ hasText: /^Non$/ }).or(page.locator('[data-position] li, [role=menu] li').filter({ hasText: /^Non$/ })).first();
  await opt.hover(); await page.waitForTimeout(500);
  await mb.capturer(page, { x: 0, y: 65, width: 1512, height: 433 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
