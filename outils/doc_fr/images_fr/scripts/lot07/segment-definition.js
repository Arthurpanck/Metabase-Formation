const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/segment-definition.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1360, hauteur: 700 });
  await page.goto(mb.url('/data-studio/data/database/1/schema/1:/table/6/segments/8'));
  await mb.attendre(page, 2000);
  const t = await page.getByText('Utilisateurs actifs', { exact: true }).last().boundingBox();
  const d = await page.getByPlaceholder(/vraiment nécessaire/).boundingBox();
  await mb.capturer(page, { x: t.x - 46, y: t.y - 18, width: 1360 - (t.x - 46) - 40, height: d.y + d.height + 52 - (t.y - 18) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
