/**
 * « Creating bar charts » — PARTIE C (exploration)
 */
module.exports = (M) => {
  const { clickAt, hoverAt, dragAt, at, anchor, shot, box, sleep, log, dump } = M;
  const P = () => M.page;
  const main = () => P().getByRole('main');
  const Q = {
    dataset_query: { database: 1, type: 'query', query: {
      'source-table': 2,
      filter: ['time-interval', ['field', 13, null], 'current', 'year'],
      aggregation: [['count']],
      breakout: [['field', 18, { 'source-field': 14 }], ['field', 13, { 'temporal-unit': 'quarter' }]] } },
    display: 'bar', displayIsLocked: true, visualization_settings: {},
  };
  return {
    async c_amorce() {
      const page = P();
      await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify(Q)).toString('base64'));
      await main().getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(1500);
      await shot('graphique');
      await page.getByText('Visualisation', { exact: true }).last().click();
      await sleep(1500);
      await shot('selecteur');
      await dump();
    },
  };
};
