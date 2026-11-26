// inline-sql.png : édition SQL en ligne (Ctrl+Maj+I) : Metabot propose une modification, survol de « Accepter ».
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/inline-sql.png';
const SC = process.env.SC || '/tmp';
const SQL = `SELECT COUNT(*) AS "Nombre de produits en papier"
FROM PRODUCTS
WHERE "CATEGORY" = 'Gadget'
  AND LOWER("TITLE") LIKE '%paper%'`;
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 980, hauteur: 800 });
  await page.route('**/api/llm/extract-sources', r => r.abort());
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  await page.locator('.cm-content').click(); await page.keyboard.press('Control+Home');
  await page.keyboard.press('Control+Shift+I'); await page.waitForTimeout(1500);
  await page.keyboard.type('Liste ces produits au lieu de les compter, triés par titre');
  await page.screenshot({ path: SC + '/i1.png' });
  const annuler = page.getByText('Annuler', { exact: true });
  await annuler.locator('xpath=ancestor::div[.//button][1]').locator('button').filter({ hasNotText: 'Annuler' }).last().click();
  await page.waitForTimeout(6000); await page.screenshot({ path: SC + '/i1b.png' });
  await page.getByTestId('accept-proposed-changes-button').waitFor({ timeout: 90000 });
  await mb.attendre(page, 1500);
  await page.getByTestId('accept-proposed-changes-button').hover(); await page.waitForTimeout(900);
  await page.screenshot({ path: SC + '/i2.png' });
  if (process.argv[2] === 'go') {
    const tb = await page.getByTestId('native-query-top-bar').boundingBox();
    const acc = await page.getByTestId('accept-proposed-changes-button').boundingBox();
    const run = await page.getByTestId('run-button').first().boundingBox();
    const bas = Math.max(run.y + run.height, acc.y + acc.height) + 30;
    await mb.capturer(page, { x: 0, y: tb.y, width: 980, height: bas - tb.y }, LOC);
    console.log(mb.comparer(LOC));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
