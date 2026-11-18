/**
 * « Creating bar charts » — PARTIE B (exploration)
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log, dump } = M;
  const P = () => M.page;
  const main = () => P().getByRole('main');
  const D = () => P().getByRole('dialog').last();
  const DEPART = {
    dataset_query: { database: 1, type: 'query', query: {
      'source-table': 3, aggregation: [['count']], breakout: [['field', 18, null]],
      'order-by': [['desc', ['aggregation', 0]]] } },
    display: 'bar',
    visualization_settings: { 'graph.dimensions': ['CATEGORY'], 'graph.metrics': ['count'],
      series_settings: { count: { color: '#88BF4D' } }, 'graph.show_values': true,
      'graph.y_axis.title_text': 'Nombre de produits' },
  };
  return {
    async b_amorce() {
      const page = P();
      await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify(DEPART)).toString('base64'));
      await main().getByText('Widget', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(1500);
      await shot('depart');
      await dump();
    },
    async b_explore() {
      const page = P();
      const fil = main().getByRole('link', { name: 'Sample Database', exact: true }).first();
      await clickAt(122.9, fil, { dur: 0.3 });
      await page.getByRole('link', { name: 'Orders', exact: true }).waitFor({ timeout: 15000 });
      await shot('page_base');
      await clickAt(126.6, page.getByRole('link', { name: 'Orders', exact: true }), { dur: 0.3 });
      await page.getByTestId('header-cell').first().waitFor({ timeout: 20000 });
      await shot('orders');
      await dump();
      await clickAt(141.9, page.getByRole('button', { name: /Filtre/ }).first(), { dur: 0.3 });
      await shot('filtre');
      await clickAt(143.5, D().getByText('Created At', { exact: true }).first(), { dur: 0.3 });
      await shot('created_at');
      await dump();
    },
  };
};
