const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/collections.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 900 });
  await page.goto(mb.url('/collection/root'));
  await mb.attendre(page);
  const nav = page.getByTestId('main-navbar-root');
  const h = await nav.getByText('Collections', { exact: true }).first().boundingBox();
  const p = await nav.getByText('Votre collection personnelle', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: h.x - 22, y: h.y - 12, width: 318, height: p.y + p.height + 6 - (h.y - 12) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
