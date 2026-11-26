const { mb, P, sql, tagExtrait } = require('./commun.js');
const ids = require('./extraits-ids.json');
const LOC = P + 'edit-snippet.png';
(async () => {
  const { page, fermer } = await sql('select * FROM {{snippet: Filtrer les commandes par catégorie}}', tagExtrait('Filtrer les commandes par catégorie', ids.fc), { largeur: 1100, hauteur: 800, executer: false });
  await page.locator('[data-testid="native-query-editor-action-buttons"] .Icon-snippet').first().click(); await page.waitForTimeout(1000);
  const tx = page.getByTestId('sidebar-right').getByText('Filtrer les commandes par catégorie', { exact: true });
  await tx.hover(); await page.waitForTimeout(300);
  await tx.locator('xpath=ancestor::*[.//*[contains(@class,"Icon-chevron")]][1]').locator('[class*="Icon-chevron"]').first().click(); await page.waitForTimeout(800);
  await page.getByTestId('sidebar-right').getByRole('button', { name: 'Modifier' }).first().click(); await page.waitForTimeout(1200);
  const d = await page.getByRole('dialog').last().boundingBox();
  await mb.capturer(page, { x: d.x - 14, y: d.y - 14, width: d.width + 28, height: d.height + 28 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
