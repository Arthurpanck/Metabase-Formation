const { mb, adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/column-filter.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(adhoc({ 'source-table': 6 }, 'table'));
  await mb.attendre(page, 1500);
  await page.getByTestId('table-header').getByText('Email', { exact: true }).first().click().catch(async () => await page.getByText('Email', { exact: true }).first().click());
  await mb.attendre(page, 800);
  const pop = await page.getByTestId('click-actions-view').boundingBox().catch(() => null) || await page.locator('[data-position]').last().boundingBox();
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 550, height: pop.y + pop.height + 15 - nav.y - nav.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
