// searching-tables : sql-q (barre latérale Variables, réglages) et variables-sidebar (même écran : aide des variables)
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
const sql = "SELECT *\nFROM REVIEWS\n[[WHERE UPPER(Body) LIKE UPPER(CONCAT('%', {{search_term}}, '%'))]]";
(async () => {
  const quoi = process.argv[2] || 'x';
  const { page, fermer } = await mb.ouvrir({ largeur: 1350, hauteur: 690 });
  const dq = { database: 1, type: 'native', native: { query: sql, 'template-tags': { search_term: { id: 'a1b2c3d4-0000-4000-8000-000000000001', name: 'search_term', 'display-name': 'Terme recherché', type: 'text' } } } };
  await page.goto(mb.url('/question#' + enc({ dataset_query: dq, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1500);
  await page.getByRole('button', { name: /Variables/ }).or(page.getByLabel(/variables/i)).first().click().catch(e => console.log('pas de bouton variables', e.message));
  await page.waitForTimeout(800);
  if (quoi === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await page.getByTestId('native-query-editor-container').getByRole('button', { name: /Exécuter|Lancer/ }).first().click().catch(() => page.keyboard.press('Control+Enter'));
  await mb.attendre(page, 1200);
  await page.mouse.move(5, 400); await page.waitForTimeout(400);
  await mb.capturer(page, { x: 0, y: (await page.getByText('Sample Database', { exact: true }).first().boundingBox()).y - 20, width: 1350, height: 590 }, D + 'sql-q.png');
  console.log(mb.comparer(D + 'sql-q.png'));
  await page.getByRole('tab', { name: 'Aide' }).or(page.getByText('Aide', { exact: true })).first().click(); await page.waitForTimeout(600);
  await page.mouse.move(5, 400); await page.waitForTimeout(300);
  await mb.capturer(page, { x: 0, y: (await page.getByText('Sample Database', { exact: true }).first().boundingBox()).y - 20, width: 1350, height: 590 }, D + 'variables-sidebar.webp');
  console.log(mb.comparer(D + 'variables-sidebar.webp'));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
