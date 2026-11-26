const mb = require('../../mb.js');
const LOC = process.argv[2] || 'docs/latest/data-modeling/models/actions/images/example-action.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 700 });
  await page.goto(mb.url('/model/49/detail/actions')); await mb.attendre(page, 2000);
  const t = await page.getByText('Actions pour').boundingBox();
  const clip = { x: t.x - 30, y: t.y - 40, width: 1200 - 2 * (t.x - 30), height: 0 };
  clip.height = (await page.locator('main').getByText('update invoices').boundingBox()).y + 120 - clip.y;
  await mb.capturer(page, clip, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
