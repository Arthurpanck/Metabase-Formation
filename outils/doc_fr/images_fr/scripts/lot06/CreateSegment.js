const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/CreateSegment.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1180, hauteur: 900 });
  await page.goto(mb.url('/admin/datamodel/segment/create')); await mb.attendre(page, 2000);
  await page.getByText('Sélectionner une table').click(); await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/images_fr/lot06_cs0.png' });
  const pop = page.getByRole('dialog').last();
  console.log((await pop.innerText()).slice(0, 300));
  await pop.getByText('Bases de données', { exact: true }).click().catch(() => {}); await page.waitForTimeout(800);
  if (!(await pop.getByText('Orders', { exact: true }).count())) { await pop.getByText('Sample Database', { exact: true }).last().click(); await page.waitForTimeout(800); }
  await pop.getByText('Orders', { exact: true }).click(); await mb.attendre(page, 1000);
  await page.screenshot({ path: '/tmp/images_fr/lot06_cs1.png' });
  await page.getByText(/Ajoutez des filtres/).click(); await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/images_fr/lot06_cs2.png' }); const p2 = page.getByRole('dialog').last(); console.log((await p2.innerText()).slice(0,200));
  await p2.getByText('Total', { exact: true }).click(); await page.waitForTimeout(700);
  // opérateur : supérieur à
  await page.screenshot({ path: '/tmp/images_fr/lot06_cs3.png' }); const p3 = page.getByRole('dialog').last();
  await p3.getByText(/Entre|Égal à|Between/).first().click(); await page.waitForTimeout(500);
  await page.getByRole('option', { name: /Supérieur à/ }).or(page.getByText('Supérieur à', { exact: true })).first().click(); await page.waitForTimeout(500);
  await page.getByRole('dialog').last().locator('input').first().fill('100');
  await page.getByRole('dialog').last().getByRole('button', { name: /Ajouter le filtre|Ajouter un filtre|Mettre à jour/ }).click();
  await mb.attendre(page, 1500);
  const inputs = page.getByTestId('segment-editor').locator('xpath=..').locator('input, textarea');
  await page.getByPlaceholder(/Quelque chose de descriptif/).first().fill('Grosses commandes').catch(e => console.log('nom', e.message.slice(0, 80)));
  await page.locator('textarea').first().fill('Commandes de plus de 100 $').catch(e => console.log('desc', e.message.slice(0, 80)));
  await page.mouse.move(1295, 895); await page.waitForTimeout(400);
  const h = await page.getByText(/^Créez votre segment$/i).boundingBox();
  const a = await page.getByText('Annuler', { exact: true }).filter({ visible: true }).last().boundingBox();
  const ap = await page.getByText('Aperçu', { exact: true }).filter({ visible: true }).last().boundingBox();
  const x0 = h.x - 24, y0 = h.y - 30;
  await mb.capturer(page, { x: x0, y: y0, width: ap.x + ap.width + 40 - x0, height: a.y + a.height + 25 - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
