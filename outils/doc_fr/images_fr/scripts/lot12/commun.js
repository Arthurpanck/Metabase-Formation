const mb = require('../../mb.js');
const COLL = 5;
async function carte(name, display, query, vs = {}, native) {
  return mb.api('POST', '/card', { name, display, visualization_settings: vs, collection_id: COLL,
    dataset_query: native ? { database: 1, type: 'native', native: { query: native, 'template-tags': {} } }
                          : { database: 1, type: 'query', query } });
}
// ouvre la question et la barre latérale des réglages de visualisation
async function reglages(page, id) {
  await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page, 1500);
  await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 800);
}
module.exports = { mb, COLL, carte, reglages };
