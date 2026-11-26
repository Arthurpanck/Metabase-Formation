const { mb, adhoc, qSomme } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/limit-display.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(adhoc({ 'source-table': 2, filter: ['=', ['field', 11, null], 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] }, 'table'));
  await mb.attendre(page, 1500);
  await page.getByTestId('question-row-count').click();
  await mb.attendre(page, 600);
  await page.getByRole('dialog').last().locator('input[type=text], input:not([type])').last().fill('3').catch(e => console.log(e.message.slice(0, 80)));
  await page.waitForTimeout(400);
  const rc = await page.getByTestId('question-row-count').boundingBox();
  const dl = await page.getByRole('dialog').last().boundingBox();
  const x1 = 1300;
  await mb.capturer(page, { x: Math.min(dl.x, rc.x) - 155, y: dl.y - 30, width: x1 - (Math.min(dl.x, rc.x) - 155), height: rc.y + rc.height + 15 - (dl.y - 30) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
