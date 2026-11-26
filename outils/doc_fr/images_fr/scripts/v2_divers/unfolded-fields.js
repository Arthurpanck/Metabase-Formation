// Référence des données : champs de table_avec_json, dont les champs dépliés « Données Json → Clé1 »…
const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/unfolded-fields.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 650 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/reference/databases/2/tables/24/fields')); await mb.attendre(page, 2500);
  if (await page.locator('[data-testid="main-navbar-root"]').isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(1200); }
  await page.mouse.move(1490, 640);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/uf.png' });
  const t = await page.getByText('Champs dans Table Avec Json').boundingBox();
  const tab = await page.getByText('Nom du champ').locator('xpath=ancestor::div[.//text()[contains(.,"Données Json")]][1]').last().boundingBox().catch(() => null);
  console.log(t, tab);
  const bas = tab ? tab.y + tab.height : t.y + 420;
  await mb.capturer(page, { x: 10, y: t.y - 40, width: 1480, height: bas - t.y + 60 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
