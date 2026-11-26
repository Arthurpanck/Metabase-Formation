// L'image du webhook est le rendu statique du graphique ; Metabase refuse les webhooks vers des hôtes locaux
// et l'API de prévisualisation PNG n'existe plus en v65 : on capture le même graphique dans l'interface.
const mb = require('../../mb.js'); const E = require('./etat.json');
const LOC = 'docs/latest/configuring-metabase/images/payload-chart.png';
(async () => {
  const c = await mb.api('GET', `/card/${E.cardWebhook}`);
  const q = { dataset_query: c.dataset_query, display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 600, hauteur: 760, echelle: 4 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  const graph = page.getByTestId('query-visualization-root');
  const b = await graph.boundingBox();
  const voir = await page.getByText('Voir', { exact: true }).boundingBox().catch(() => null);
  const bas = voir ? voir.y - 10 : b.y + b.height;
  await mb.capturer(page, { x: b.x, y: b.y, width: b.width, height: Math.min(bas - b.y, 420) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
