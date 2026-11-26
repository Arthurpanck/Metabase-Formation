const { mb, carte, COUNTIF_Q } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/progress-conditional-count.png';
(async () => {
  const card = await carte('Produits cette année par rapport à l’an dernier', 'progress', COUNTIF_Q);
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`)); await mb.attendre(page);
  // aperçu de l'étape Résumer puis ouverture de l'éditeur d'expression de la 2e agrégation
  const prev = page.getByTestId('step-preview-button').filter({ visible: true });
  console.log('aperçus', await prev.count());
  if (await prev.count() > 1) await prev.nth(1).click(); else await page.mouse.click(1188, 378);
  await mb.attendre(page);
  await page.getByText('Nombre l’an dernier', { exact: true }).first().click(); await page.waitForTimeout(1000);
  const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  await mb.capturer(page, { x: h.x - 14, y: h.y - 8, width: 1010, height: 640 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
