// embedding/public-links : comportement au clic vers une destination personnalisée (lien public paramétré)
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/public-link-custom-destination.png';
(async () => {
  const pub = await mb.api('POST', `/dashboard/${ids.dash}/public_link`);
  const fs = require('fs'), F = __dirname + '/ids_clic.json';
  let card, d;
  if (fs.existsSync(F)) ({ card, d } = JSON.parse(fs.readFileSync(F)));
  else {
  card = await mb.api('POST', '/card', { name: 'Factures', display: 'table', collection_id: ids.col, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 8 } } });
  d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord public avec comportement au clic paramétré', collection_id: ids.col });
  fs.writeFileSync(F, JSON.stringify({ card: { id: card.id }, d: { id: d.id } })); }
  const tpl = `${mb.BASE.replace('localhost:3002', 'localhost:3000')}/public/dashboard/${pub.uuid}?plan={{PLAN}}`;
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [{ id: -1, card_id: card.id, row: 0, col: 0, size_x: 16, size_y: 12, parameter_mappings: [],
    visualization_settings: { column_settings: { '["name","PLAN"]': { click_behavior: { type: 'link', linkType: 'url', linkTemplate: tpl } } } } }] });
  const cur = await mb.api('GET', `/dashboard/${d.id}`);
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: cur.dashcards.map(c => ({ ...c, size_y: 20, size_x: 16, visualization_settings: { column_settings: { '["name","PLAN"]': { click_behavior: { type: 'link', linkType: 'url', linkTemplate: tpl } } } } })) });
  const { page, fermer } = await mb.ouvrir({ largeur: 1160, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page);
  await page.getByLabel('Modifier le tableau de bord').click(); await page.waitForTimeout(800);
  const dc = page.getByTestId('dashcard').first();
  await dc.hover(); await page.waitForTimeout(400);
  await page.getByLabel('Comportement au clic').or(page.getByLabel(/clic/i)).first().click(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/c1.png' });
  await page.getByText('Plan va vers URL', { exact: true }).click(); await page.waitForTimeout(800);
  await page.getByText('Aller vers une destination personnalisée').click(); await page.waitForTimeout(800);
  await page.mouse.move(5, 5); await page.waitForTimeout(300);
  const t = await page.getByText('Tableau de bord public avec comportement au clic paramétré').first().boundingBox();
  await mb.capturer(page, { x: 0, y: t.y - 16, width: 1160, height: 640 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
