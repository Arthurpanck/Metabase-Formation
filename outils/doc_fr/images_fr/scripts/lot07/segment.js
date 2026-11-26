const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/segment.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 6 } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800 });
  await page.goto(mb.url('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2000);
  await page.getByRole('button', { name: 'Filtre', exact: true }).last().click(); await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  const btn = page.getByText(/Ajoutez des filtres/).first();
  const b = await btn.boundingBox();
  const seg = await page.getByText('Utilisateurs actifs').last().boundingBox();
  await mb.capturer(page, { x: b.x - 26, y: b.y - 60, width: 640, height: seg.y + seg.height + 46 - (b.y - 60) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
