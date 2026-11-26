// edit-metadata et index-model-records : éditeur de métadonnées du modèle Personnes
const { mb, ouvrirSur, carte } = require('./u.js');
const CAS = [
  //['cdn.metabase.com/learn/images/models/edit-metadata.png', [7, 48, 53, 58, 1, 30, 61], 'State', 1132, 606],
  ['cdn.metabase.com/learn/images/models/index-model-records.webp', [4, 7, 54, 48, 53, 1, 30], 'Name', 1003, 675],
];
(async () => {
  for (const [LOC, fields, col, w, h] of CAS) {
    const c = await carte('Modèle Personnes', { 'source-table': 1, fields: fields.map(id => ['field', id, null]) }, 'table', { type: 'model' });
    const { page, fermer } = await ouvrirSur(`/model/${c.id}/metadata`, { largeur: w, hauteur: h, ms: 2500 });
    await page.getByRole('button', { name: 'Colonnes' }).or(page.getByText('Colonnes', { exact: true })).first().click(); await page.waitForTimeout(1500);
    await page.getByTestId('header-cell').filter({ hasText: new RegExp('^' + col + '$') }).first().click().catch(async () => {
      await page.getByText(col, { exact: true }).first().click(); });
    await page.waitForTimeout(1200);
    if (col === 'Name') {
      const t = page.getByText(/Faire remonter les enregistrements/);
      console.log('toggle', await t.count()); console.log(await page.locator('aside, [data-testid*=sidebar]').last().innerText().catch(()=>'?'));
      if (await t.count()) { await t.first().scrollIntoViewIfNeeded(); await page.getByRole('switch').last().click({ force: true }).catch(e => console.log(e.message)); await page.waitForTimeout(600); }
    }
    await page.mouse.move(5, h - 5); await page.waitForTimeout(400);
    await mb.capturer(page, null, LOC);
    console.log(mb.comparer(LOC)); await fermer();
  }
})().catch(e => { console.error(e); process.exit(1); });
