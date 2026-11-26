const { mb, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/display-values.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await ouvrirSur(`/admin/datamodel/database/1/schema/1:PUBLIC/table/2/field/14`, { largeur: 1400, hauteur: 1800, ms: 2000 });
  const x0 = 870, y0 = 85;
  const t = await page.getByText('Valeurs d’affichage').boundingBox();
  await mb.capturer(page, { x: x0, y: y0, width: 1380 - x0, height: t.y + 160 - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
