const { mb, adhocNotebook } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/contains-two-filters.png';
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 900 });
  await page.goto(adhocNotebook({ 'source-table': 6, aggregation: [['count']] }));
  await mb.attendre(page, 1500);
  await page.getByTestId('step-data-0-0').getByRole('button').filter({ has: page.locator('[aria-label="filter icon"]') }).first().click()
    .catch(async () => { await page.getByRole('button', { name: 'Filtre' }).first().click(); });
  await mb.attendre(page, 800);
  await page.getByRole('dialog').last().getByText('First Name', { exact: true }).click();
  await mb.attendre(page, 800);
  await page.getByRole('dialog').last().getByText('Est', { exact: true }).click();
  await page.waitForTimeout(400);
  await page.getByRole('option', { name: 'Contient' }).or(page.getByRole('menuitem', { name: 'Contient' })).first().click();
  await page.waitForTimeout(500);
  await page.getByPlaceholder('Saisir du texte').click();
  await page.keyboard.type('anna,marie,');
  await page.waitForTimeout(600);
  await page.screenshot({ path: S + 'ctf.png' });
  const step = await page.getByTestId('step-filter-0-0').boundingBox();
  const dl = await page.getByRole('dialog').last().boundingBox();
  await mb.capturer(page, { x: step.x - 25, y: step.y - 40, width: 512, height: dl.y + dl.height + 10 - (step.y - 40) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
