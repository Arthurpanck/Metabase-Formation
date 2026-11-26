const { mb, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/join-a-b-c.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 1000 });
  await page.goto(mb.url('/question/66/notebook'));
  await mb.attendre(page);
  const a = await page.getByTestId('step-data-0-0').boundingBox();
  const b = await page.getByTestId('step-join-0-1').boundingBox();
  const c = await page.getByTestId('action-buttons').boundingBox();
  const u = union(a, b); u.width += 30;
  await mb.capturer(page, pad(u, 14), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
