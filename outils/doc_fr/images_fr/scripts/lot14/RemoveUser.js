const mb = require('../../mb.js');
const LOC = 'docs/latest/people-and-groups/images/RemoveUser.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url('/admin/people')); await mb.attendre(page, 1200);
  const ligne = page.getByRole('row').filter({ hasText: 'Hugo Lefèvre' });
  await ligne.locator('[aria-label="ellipsis icon"], .Icon-ellipsis').first().click().catch(async () => { await ligne.getByRole('img').last().click(); });
  await page.waitForTimeout(600);
  const premiere = await page.getByRole('row').filter({ hasText: 'Chloé Dubois' }).boundingBox();
  const derniere = await page.getByRole('row').filter({ hasText: 'Metabot Demo' }).boundingBox();
  const menu = await page.getByText('Désactiver l’utilisateur').locator('xpath=ancestor::*[@data-position or @role="menu" or contains(@class,"Popover")][1]').boundingBox();
  const x = premiere.x + 10, y = premiere.y - 5;
  await mb.capturer(page, { x, y, width: Math.max(premiere.x + premiere.width, menu.x + menu.width + 15) - x, height: derniere.y + derniere.height - y + 10 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
