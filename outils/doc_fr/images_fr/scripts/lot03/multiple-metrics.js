const { mb } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/multiple-metrics.png';
(async () => {
  const id = +require('fs').readFileSync(__dirname + '/.barre_id', 'utf8');
  const { page, fermer } = await mb.ouvrir({ largeur: 1010, hauteur: 900 });
  await page.goto(mb.url(`/question/${id}/notebook`)); await mb.attendre(page);
  // afficher les boutons d'étape en survolant la dernière étape
  const r = await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first();
  await page.getByTestId('action-buttons').last().locator('button').count().then(async n => {
    if (n < 4) { const more = page.getByTestId('action-buttons').last().locator('button').last(); await more.hover(); }
  }).catch(() => {});
  await page.waitForTimeout(600);
  const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const b = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  await mb.capturer(page, { x: h.x - 22, y: h.y - 28, width: 1010 - (h.x - 22), height: b.y + b.height + 28 - (h.y - 28) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
