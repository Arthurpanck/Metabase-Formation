const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/enter-a-url.png';
(async () => {
  const c = await carte('Produits', { query: 'SELECT * FROM PRODUCTS' }, 'table', {}, 'native');
  const d = await tableau('Tableau de bord élégant', [{ card_id: c.id, row: 0, col: 0, x: 16, y: 6 }], [], { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('dashcard').first().hover();
  await page.getByLabel('Comportement au clic').first().click();
  await page.waitForTimeout(800);
  if (await page.getByText('ID', { exact: true }).filter({ visible: true }).count()) {
    // tableau : choisir d'abord la colonne
    await page.getByTestId('click-behavior-sidebar').getByText('ID', { exact: true }).first().click().catch(() => {});
    await page.waitForTimeout(600);
  }
  await page.getByText('Aller vers une destination personnalisée').click();
  await page.waitForTimeout(600);
  await page.getByText('URL', { exact: true }).click();
  await page.waitForTimeout(800);

  const dlg = page.getByRole('dialog').last();
  const b = await dlg.boundingBox();
  await dlg.getByText('Valeurs que vous pouvez référencer').click().catch(e => console.log('pas de lien', e.message));
  await page.waitForTimeout(800);
  await mb.capturer(page, { x: b.x - 232, y: b.y - 60, width: 1108, height: 767 }, LOC, { largeurMax: 1108 });
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
