const { mb } = require('./commun.js');
const { preparer } = require('./collection-exemple.js');
const LOC = 'docs/latest/exploration-and-organization/images/question-checkbox.png';
(async () => {
  const c = await preparer();
  const { page, fermer } = await mb.ouvrir({ largeur: 1150, hauteur: 720 });
  await page.goto(mb.url(`/collection/${c.id}`));
  await mb.attendre(page, 2500);
  if (await page.getByTestId('main-navbar-root').isVisible().catch(() => false)) { await page.getByTestId('sidebar-toggle').click(); await page.waitForTimeout(600); }
  const lignes = page.getByTestId('collection-entry');
  for (const i of [5, 7, 8]) await lignes.nth(i).getByTestId('collection-entry-check').locator('input, [role=checkbox]').first().click({ force: true });
  await mb.attendre(page, 800);
  await page.getByTestId('items-table-head').evaluate(e => { e.scrollIntoView({ block: 'start' });
    let p = e.parentElement; while (p && !p.scrollTop) p = p.parentElement; if (p) p.scrollTop -= 70; else window.scrollBy(0, -70); });
  await page.waitForTimeout(600);
  const t = await page.getByTestId('items-table-head').boundingBox();
  console.log('t', t);
  const bar = await page.getByText(/éléments? sélectionnés?/).first().boundingBox().catch(() => null);
  console.log(bar);
  const bas = Math.min(720, bar ? bar.y + bar.height + 30 : t.y + 560);
  await mb.capturer(page, { x: t.x - 2, y: t.y - 10, width: t.width + 4, height: bas - (t.y - 10) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
