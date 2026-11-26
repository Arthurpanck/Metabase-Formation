// next-steps : enregistrements indexés d'un modèle dans la recherche (modèle « Modèle Personnes », valeurs de Name indexées)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/next-steps/indexed-records.webp';
(async () => {
  let m = (await mb.api('GET', '/collection/6/items?models=dataset')).data.find(x => x.name === 'Modèle Personnes');
  if (!m) {
    m = await mb.api('POST', '/card', { name: 'Modèle Personnes', type: 'model', display: 'table', collection_id: 6, visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 1 } } });
    await mb.api('POST', `/card/${m.id}/query`, {}).catch(() => {});
    const r = await mb.api('POST', '/model-index', { model_id: m.id, pk_ref: ['field', 4, null], value_ref: ['field', 48, null] }).catch(e => console.log('index', e.message.slice(0, 300)));
    console.log(JSON.stringify(r || {}).slice(0, 200));
    await new Promise(r => setTimeout(r, 8000));
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/')); await mb.attendre(page, 1500);
  await page.getByRole('button', { name: 'Search' }).first().click(); await page.waitForTimeout(600);
  await page.keyboard.type('hu', { delay: 100 }); await mb.attendre(page, 2000); await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/ix.png' });
  // la palette n'expose pas de rôle dialog : cadrage fixe pour une fenêtre 1300×800
  await page.mouse.move(900, 20);
  await mb.capturer(page, { x: 331, y: 81, width: 638, height: 262 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
