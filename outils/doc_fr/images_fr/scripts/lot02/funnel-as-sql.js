const { mb, carte } = require('./_c.js');
const LOC = 'docs/latest/questions/images/funnel-as-sql.png';
(async () => {
  const q = (n, lim) => carte(n, 'scalar', { 'source-table': 2, aggregation: [['count']], filter: ['<', ['field', 9, null], lim] });
  const a = await q('Leads', 3902), b = await q('Qualified', 3715), c = await q('Prospects', 3232);
  const tag = (x, s) => `{{#${x.id}-${s}}}`;
  const sql = `SELECT 'Leads' as stage, * from ${tag(a, 'leads')}\nUNION\nSELECT 'Qualified' as stage, * from ${tag(b, 'qualified')}\nUNION\nSELECT 'Prospects' as stage, * from ${tag(c, 'prospects')}`;
  const tt = {}; for (const [x, s] of [[a, 'leads'], [b, 'qualified'], [c, 'prospects']]) { const n = `#${x.id}-${s}`; tt[n] = { id: n, name: n, 'display-name': n, type: 'card', 'card-id': x.id }; }
  const card = await mb.api('POST', '/card', { name: 'Entonnoir en SQL', display: 'table', visualization_settings: {}, collection_id: 6,
    dataset_query: { database: 1, type: 'native', native: { query: sql, 'template-tags': tt } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 800 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 1500);
  await page.getByText(/Ouvrir l.éditeur/i).first().click();
  await mb.attendre(page, 1500);
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('Control+End');
  await page.mouse.move(990, 790); await page.waitForTimeout(500);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const ed = await page.locator('.cm-editor').first().boundingBox();
  const row = await page.getByText('Qualified', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: ed.y - 4, width: 422, height: row.y + row.height + 18 - (ed.y - 4) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
