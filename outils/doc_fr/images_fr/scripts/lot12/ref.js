// barre latérale « Référence des données » de l'éditeur SQL
// node ref.js <loc> <TABLE> <champs|connexions|CHAMP> <largeur> <hauteur> [largeurMax] [sql]
const { mb } = require('./commun.js');
const [LOC, TABLE, MODE, L, H, LMAX, SQL] = process.argv.slice(2);
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: SQL || '', 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: +L, hauteur: +H });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  if (SQL) { await page.getByTestId('run-button').first().click().catch(() => {}); await mb.attendre(page, 2000); }
  if (!(await page.getByText(/^people$/i).count())) { await page.getByLabel('reference icon').first().click(); await mb.attendre(page, 1000); }
  await page.getByText(new RegExp('^' + TABLE + '$', 'i')).first().click(); await mb.attendre(page, 1000);
  if (MODE === 'connexions') { await page.getByText(/connexion/i).first().click(); await mb.attendre(page, 800); }
  else if (MODE !== 'champs') { await page.getByText(new RegExp('^' + MODE + '$', 'i')).last().click(); await mb.attendre(page, 1200); }
  await page.mouse.move(5, +H - 5);
  const ab = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: ab.y + ab.height, width: +L, height: +H - ab.y - ab.height }, LOC, LMAX && LMAX !== '0' ? { largeurMax: +LMAX } : {});
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
