const { mb, COLL } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/table-in-dashboard-with-filters.png';
const SQL = `SELECT p.ID AS "Id", p.EMAIL AS "E-mail", p.NAME AS "Nom", p.ADDRESS AS "Adresse", p.CITY AS "Ville", p.STATE AS "État", p.ZIP AS "Code postal",
  CASE strftime('%m', p.CREATED_AT) WHEN '01' THEN 'janvier' WHEN '02' THEN 'février' WHEN '03' THEN 'mars' WHEN '04' THEN 'avril' WHEN '05' THEN 'mai' WHEN '06' THEN 'juin' WHEN '07' THEN 'juillet' WHEN '08' THEN 'août' WHEN '09' THEN 'septembre' WHEN '10' THEN 'octobre' WHEN '11' THEN 'novembre' WHEN '12' THEN 'décembre' END || ' ' || strftime('%Y', p.CREATED_AT) AS "Client depuis", SUM(o.TOTAL) AS "Total dépensé", SUM(o.DISCOUNT) AS "Remise"
FROM PEOPLE p LEFT JOIN ORDERS o ON o.USER_ID = p.ID
WHERE 1=1 [[AND p.ID = {{id}}]] [[AND p.NAME = {{nom}}]]
GROUP BY p.ID, p.EMAIL, p.NAME, p.ADDRESS, p.CITY, p.STATE, p.ZIP, p.CREATED_AT ORDER BY p.ID LIMIT 50`;
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Liste des clients', display: 'table', collection_id: COLL,
    visualization_settings: {
      column_settings: { '["name","Total dépensé"]': { show_mini_bar: true, number_style: 'currency', currency: 'USD' },
        '["name","Remise"]': { show_mini_bar: true, number_style: 'currency', currency: 'USD' } },
      'table.column_formatting': [{ columns: ['Total dépensé'], type: 'single', operator: '>', value: 1000, color: '#509EE3', highlight_row: true, id: 0 }] },
    dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {
      id: { id: 'a1', name: 'id', 'display-name': 'ID client', type: 'number' },
      nom: { id: 'a2', name: 'nom', 'display-name': 'Nom du client', type: 'text' } } } } });
  const d = await mb.api('POST', '/dashboard', { name: 'Clients', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full',
    parameters: [{ id: 'p1', name: 'ID client', slug: 'id_client', type: 'id' }, { id: 'p2', name: 'Nom du client', slug: 'nom_du_client', type: 'string/=' }],
    dashcards: [{ id: -1, card_id: card.id, row: 0, col: 0, size_x: 24, size_y: 9, visualization_settings: {},
      parameter_mappings: [{ parameter_id: 'p1', card_id: card.id, target: ['variable', ['template-tag', 'id']] },
                           { parameter_id: 'p2', card_id: card.id, target: ['variable', ['template-tag', 'nom']] }] }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 2500);
  const f = await page.getByTestId('dashboard-parameters-widget-container').boundingBox().catch(() => null);
  const c = await page.locator('[data-testid="dashcard"]').first().boundingBox();
  console.log(f, c);
  const y0 = f ? f.y : c.y - 60;
  await mb.capturer(page, { x: c.x - 10, y: y0, width: c.width + 20, height: Math.min(c.y + c.height, y0 + 460) - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
