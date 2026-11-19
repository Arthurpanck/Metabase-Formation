// exploration 0.65 (jetable) : barres horizontales -> options -> formatage -> affichage -> axes
module.exports = (M) => {
  const { shot, sleep, log, dump } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const Q = {
    database: 1, type: 'query', query: {
      'source-table': 2,
      joins: [{ alias: 'Products', 'source-table': 3, fields: 'all', strategy: 'left-join',
        condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]] }],
      filter: ['time-interval', ['field', 13, null], -3, 'month'],
      aggregation: [['sum', ['field', 5, null]]],
      breakout: [['field', 18, { 'join-alias': 'Products' }]],
    },
  };
  return {
    async e1() {
      const page = P();
      const moi = await (await page.request.get(`${BASE}/api/user/current`)).json();
      const r = await page.request.post(`${BASE}/api/card`, { data: {
        name: 'Somme du total par catégorie', display: 'table', visualization_settings: {}, dataset_query: Q,
        collection_id: moi.personal_collection_id } });
      const card = await r.json(); log('carte', card.id);
      const adhoc = { dataset_query: Q, display: 'bar', displayIsLocked: true, visualization_settings: {}, original_card_id: card.id };
      await page.goto(BASE + '/question#' + Buffer.from(JSON.stringify(adhoc)).toString('base64'));
      await sleep(6000);
      await shot('adhoc');
      await page.getByText('Visualisation', { exact: true }).last().click();
      await sleep(1500);
      await page.getByRole('option', { name: /Barres horizontales/ }).getByRole('button', { name: 'horizontal_bar icon' }).click();
      await sleep(1500); await shot('horizontales');
      await page.getByRole('option', { name: /Barres horizontales/ }).getByRole('button', { name: 'gear icon' }).click();
      await sleep(1500); await shot('options');
      await page.getByRole('button', { name: /Somme de Total ellipsis icon/ }).getByRole('button', { name: 'ellipsis icon' }).click();
      await sleep(1200); await shot('popover_serie');
      await dump();
      const fmt = page.getByRole('dialog').getByRole('tab', { name: 'Mise en forme' });
      await fmt.first().click(); await sleep(1000); await shot('formatage');
      await dump();
      const sep = page.getByLabel(/Style de séparateur/).or(page.getByText(/Style de séparateur/).locator('xpath=following::input[1]'));
      await sep.first().click(); await sleep(1000); await shot('separateurs');
      await dump();
      await page.keyboard.press('Escape'); await sleep(500);
      await page.getByRole('tab', { name: 'Affichage' }).click(); await sleep(1200); await shot('affichage');
      await page.getByRole('tab', { name: 'Axes' }).click(); await sleep(1200); await shot('axes');
      await dump();
    },
  };
};
