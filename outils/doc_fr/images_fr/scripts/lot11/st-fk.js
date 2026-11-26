// searching-tables : foreign-key-searching — Reviews > Filtre > Product > Title, recherche « Practical »
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/foreign-key-searching.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url('/table/4')); await mb.attendre(page, 1200);
  await page.getByRole('button', { name: 'Filtre' }).click(); await page.waitForTimeout(600);
  const pop = page.getByRole('dialog').filter({ visible: true }).last();
  await pop.getByText('Product', { exact: true }).click(); await page.waitForTimeout(600);
  if (process.argv[2] === 'y') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await pop.getByText('Title', { exact: true }).click(); await page.waitForTimeout(800);
  await page.keyboard.type('Practical'); await page.waitForTimeout(1200);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await pop.getByText('Practical Bronze Computer', { exact: true }).click(); await page.waitForTimeout(400);
  const b = await pop.boundingBox();
  await mb.capturer(page, { x: 326, y: 52, width: 1114, height: b.y + b.height + 30 - 52 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
