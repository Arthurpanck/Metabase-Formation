const { mb } = require('./commun.js');
const { preparer } = require('./collection-exemple.js');
const LOC = 'docs/latest/exploration-and-organization/images/pinned-items.png';
(async () => {
  const c = await preparer();
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 1000 });
  await page.goto(mb.url(`/collection/${c.id}`));
  await mb.attendre(page, 3000);
  const nav = page.getByTestId('main-navbar-root');
  if (await nav.isVisible().catch(() => false)) { await page.getByTestId('sidebar-toggle').click(); await page.waitForTimeout(600); }
  await mb.attendre(page, 1500);
  await mb.capturer(page, { x: 0, y: 52, width: 1400, height: 920 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
