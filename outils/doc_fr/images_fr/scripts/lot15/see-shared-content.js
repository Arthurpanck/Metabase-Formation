// embedding/public-links : Admin > Partage public, liste du contenu partagé
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/see-shared-content.png';
(async () => {
  await mb.api('POST', `/dashboard/${ids.dash}/public_link`);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1400 });
  await page.goto(mb.url('/admin/settings/public-sharing')); await mb.attendre(page, 1500);
  const t = await page.getByText('Tableaux de bord partagés', { exact: true }).boundingBox();
  const cards = await page.getByText(/partagé(e)?s$/).evaluateAll(es => es.map(e => [e.textContent, e.getBoundingClientRect().y]));
  console.log(cards);
  const last = page.getByText('Questions partagées', { exact: true });
  const q = await last.boundingBox();
  // fin de la carte Questions partagées : début de la carte suivante
  const next = await page.getByText('Documents partagés', { exact: true }).boundingBox();
  await mb.capturer(page, { x: t.x - 50, y: t.y - 50, width: 860, height: next.y - 40 - (t.y - 50) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
