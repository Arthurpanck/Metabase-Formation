// node _nombre.js <cas>
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const CAS = {
  'number-colors': { vs: { 'scalar.segments': [{ min: null, max: 10000, color: '#ED6E6E', label: 'Faible' }, { min: 10000, max: 15000, color: '#F9CF48', label: 'Moyen' }, { min: 15000, max: 20000, color: '#7FC4C3', label: 'Élevé' }] }, onglet: /Couleurs conditionnelles/i, H: 640 },
  'number-format': { vs: { column_settings: { '["name","count"]': { number_style: 'currency', currency: 'USD', number_separators: '.', decimals: 2, scale: 0.001, prefix: 'CA : ', suffix: 'K' } } }, onglet: /^Mise en forme$/, H: 1100 },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const card = await carte('Commandes', 'scalar', { 'source-table': 2, aggregation: [['count']] }, c.vs);
  const L = 1100, H = c.H;
  const { page, fermer } = await mb.ouvrir({ largeur: L, hauteur: H });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 800);
  if (process.env.SHOT0) await page.screenshot({ path: process.env.SHOT0 });
  await page.getByText(c.onglet).filter({ visible: true }).first().click(); await page.waitForTimeout(800);
  await page.mouse.move(L - 3, H - 3);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const top = await page.getByTestId('qb-header').boundingBox();
  const foot = await page.getByTestId('view-footer').boundingBox();
  const y = top.y + top.height;
  await mb.capturer(page, { x: 0, y, width: L, height: foot.y - y - 50 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
