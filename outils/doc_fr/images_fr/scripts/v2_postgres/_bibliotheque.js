// usage: node _bibliotheque.js select|getid|idvalue
const mb = require('../../mb.js');
const mode = process.argv[2];
const LOC = { select: 'cdn.metabase.com/learn/images/action-dashboard/select-an-action.png', getid: 'cdn.metabase.com/learn/images/action-dashboard/get-id-from-filter.png', idvalue: 'docs/latest/dashboards/images/id-value.png' }[mode];
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/dashboard/3')); await mb.attendre(page, 2500);
  await page.getByLabel('Modifier le tableau de bord').click(); await mb.attendre(page, 1500);
  await page.getByLabel('Ajouter une action').first().click(); await mb.attendre(page, 1500);
  await page.getByText('Choisir une action').first().click(); await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog').last();
  await dlg.getByText('Modèle Comptes').click(); await page.waitForTimeout(800);
  await dlg.getByText(mode === 'select' ? 'Créer' : 'Mettre à jour', { exact: true }).click(); await mb.attendre(page, 1500);
  if (mode !== 'select') {
    if (mode === 'idvalue') { await dlg.getByText('Modèle Comptes').click(); await page.waitForTimeout(600); }
    await page.screenshot({ path: '/tmp/images_fr/v2p_bib_avant.png', scale: 'css' });
    const sel = dlg.locator('input').first();
    await sel.click(); await page.waitForTimeout(700);
    const opt = page.getByRole('option', { name: 'ID' }).or(page.locator('[data-position] >> text=/^ID$/')).first();
    await opt.click(); await page.waitForTimeout(700);
    await sel.click(); await page.waitForTimeout(800);
  }
  await page.screenshot({ path: '/tmp/images_fr/v2p_bib_' + mode + '.png', scale: 'css' });
  const b = await dlg.boundingBox();
  const clip = mode === 'idvalue' ? { x: b.x, y: b.y, width: b.width, height: 400 } : b;
  await mb.capturer(page, clip, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
