const { mb } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/dates-in-sql/accounts-created.png';
// SQLite : pas de DATE_TRUNC ; on exécute l'équivalent puis on affiche dans l'éditeur le SQL de la page
const SQL_EXEC = `SELECT\n  date(created_at, 'weekday 1', '-7 days') AS week,\n  COUNT(*) AS accounts_created\nFROM\n  people\nGROUP BY\n  week\nORDER BY\n  week`;
const SQL_PAGE = `SELECT\n  DATE_TRUNC('week', created_at) AS week,\n  COUNT(*) AS accounts_created\nFROM\n  people\nGROUP BY\n  week\nORDER BY\n  week`;
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: SQL_EXEC, 'template-tags': {} } },
    display: 'line', visualization_settings: { 'graph.dimensions': ['week'], 'graph.metrics': ['accounts_created'] } };
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 790 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.getByTestId('run-button').first().click().catch(() => {}); await mb.attendre(page, 2000);
  const ed = page.locator('.cm-content').first();
  await ed.click(); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete');
  await page.evaluate(t => navigator.clipboard ? 0 : 0, SQL_PAGE);
  await page.keyboard.insertText(SQL_PAGE); await page.waitForTimeout(500);
  await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 1000);
  await page.mouse.move(5, 780);
  const ab = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: ab.y + ab.height, width: 1280, height: 790 - ab.y - ab.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
