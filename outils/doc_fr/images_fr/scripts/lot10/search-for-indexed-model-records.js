const { mb, ouvrirSur, carte } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/models/search-for-indexed-model-records.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  let id = process.env.MODELE;
  if (!id) {
    const c = await carte('Modèle Personnes', { 'source-table': 1 }, 'table', { type: 'model' });
    await mb.api('POST', '/dataset', { database: 1, type: 'query', query: { 'source-table': `card__${c.id}` } }).catch(() => {});
    const mi = await mb.api('POST', '/model-index', { model_id: c.id, pk_ref: ['field', 4, null], value_ref: ['field', 48, null] }).catch(e => console.log(e.message));
    console.log('modele', c.id, mi && mi.state);
    await new Promise(r => setTimeout(r, 6000));
  }
  const { page, fermer } = await ouvrirSur(`/`, { largeur: 1003, hauteur: 700, ms: 1500 });
  await page.getByText('Rechercher...').first().click(); await page.waitForTimeout(600);
  await page.keyboard.type('hudson', { delay: 40 }); await page.waitForTimeout(3000);
  const d = await page.evaluate(() => { let e = document.activeElement; while (e && e.getBoundingClientRect().height < 250) e = e.parentElement; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  console.log(d);
  await mb.capturer(page, { x: d.x - 12, y: d.y - 12, width: d.width + 24, height: d.height + 24 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
