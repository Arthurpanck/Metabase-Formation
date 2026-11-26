// documents/introduction : texte d'accompagnement à côté d'un graphique, menu « / » ouvert dans le texte
const mb = require('../../mb.js');
const { carte, COLL } = require('./_commun.js');
const LOC = 'docs/latest/documents/images/supporting-text.png';
(async () => {
  const bar = await carte('Produits par catégorie', { display: 'bar',
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] } },
    visualization_settings: {} });
  const doc = { type: 'doc', content: [
    { type: 'resizeNode', attrs: { height: 420 }, content: [{ type: 'flexContainer', attrs: { columnWidths: [33, 67] }, content: [
      { type: 'supportingText', content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Texte d’accompagnement' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Pour le graphique ->' }] },
        { type: 'paragraph' }] },
      { type: 'cardEmbed', attrs: { id: bar.id } }] }] },
    { type: 'paragraph' } ] };
  const nom = 'Texte d’accompagnement';
  const ex = (await mb.api('GET', `/collection/${COLL}/items?models=document`)).data.find(x => x.name === nom);
  const d = ex ? await mb.api('PUT', `/document/${ex.id}`, { document: doc }) : await mb.api('POST', '/document', { name: nom, document: doc, collection_id: COLL });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.goto(mb.url(`/document/${d.id}`));
  await mb.attendre(page, 2500);
  const p = page.locator('[data-type="supportingText"] p').last();
  await p.click();
  await page.keyboard.type('/');
  await page.waitForTimeout(800);
  if (process.argv[2] === 'voir') await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l13/v.png' });
  else {
    const c = await page.locator('[data-type="resizeNode"]').first().boundingBox();
    const m = await page.getByText('Bloc de code', { exact: true }).boundingBox();
    const bas = Math.max(c.y + c.height + 24, m.y + m.height + 26);
    await mb.capturer(page, { x: c.x - 12, y: c.y - 12, width: c.width + 24, height: bas - (c.y - 12) }, LOC);
    console.log(mb.comparer(LOC));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
