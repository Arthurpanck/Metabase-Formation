// time-series-comparisons : captures. node tsc.js <mode> [x]
const mb = require('../../mb.js'); const ids = require('./tsc-ids.json'); const fs = require('fs');
const D = 'cdn.metabase.com/learn/images/time-series-comparisons/';
(async () => {
  const [mode, x] = process.argv.slice(2);
  // tendances sans filtre de date (dernière valeur = dernier mois des données, comme l'original)
  if (!ids.trendA) {
    const dq = { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } };
    ids.trendA = (await mb.api('POST', '/card', { name: 'Tendance du chiffre d’affaires', collection_id: 5, display: 'smartscalar', dataset_query: dq, visualization_settings: {} })).id;
    ids.trendB = (await mb.api('POST', '/card', { name: 'Tendance du chiffre d’affaires', collection_id: 5, display: 'smartscalar', dataset_query: dq,
      visualization_settings: { 'scalar.comparisons': [{ id: 'c1', type: 'previousPeriod' }, { id: 'c2', type: 'periodsAgo', value: 12 }] } })).id;
    fs.writeFileSync(__dirname + '/tsc-ids.json', JSON.stringify(ids));
  }
  const L = { trend: [900, 600], multi: [900, 600], prev: [900, 600], yoy1: [1200, 800], yoy2: [1200, 800], chg: [1000, 600], dash: [1400, 900] }[mode];
  const { page, fermer } = await mb.ouvrir({ largeur: L[0], hauteur: L[1] });
  const shot = async (loc, clip, o) => { if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return; } await mb.capturer(page, clip, D + loc, o); console.log(mb.comparer(D + loc)); };
  const viz = () => page.getByTestId('query-visualization-root');
  const go = async id => { await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page, 2000); await page.mouse.move(2, 2); };
  const contenu = async (mx, my) => { const r = await viz().evaluate(root => { let a = 1e9, b = 1e9, c = 0, d = 0;
      for (const e of root.querySelectorAll('*')) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const q = e.getBoundingClientRect(); if (!q.width) continue;
        a = Math.min(a, q.left); b = Math.min(b, q.top); c = Math.max(c, q.right); d = Math.max(d, q.bottom); } return { a, b, c, d }; });
    return { x: r.a - mx, y: r.b - my, width: r.c - r.a + 2 * mx, height: r.d - r.b + 2 * my }; };
  if (mode === 'trend') { await go(ids.trendA); await shot('trend-chart.png', await contenu(40, 20)); }
  if (mode === 'multi') { await go(ids.trendB); await shot('multiple-periods-trend.png', await contenu(30, 25)); }
  const tableau = async (derniereCol, derniereLigne, mx) => {
    const h = await page.getByText('Created At: Mois', { exact: true }).first().boundingBox();
    const c = await page.getByText(derniereCol, { exact: true }).last().boundingBox();
    const r = await page.getByText(derniereLigne, { exact: true }).first().boundingBox();
    return { x: h.x - mx, y: h.y - 12, width: c.x + c.width + mx - (h.x - mx), height: r.y + r.height + 14 - (h.y - 12) }; };
  if (mode === 'prev') {
    await go(ids.prev);
    // flèches en pointillés de l'original : valeur du mois -> même valeur sur la ligne suivante (colonne Mois précédent)
    console.log('fleches', await page.evaluate(() => {
      const cells = t => [...document.querySelectorAll('[data-testid=cell-data]')].filter(e => e.textContent.trim() === t)[0];
      const vals = ['52.76', '1,265.72', '2,072.94', '3,734.69'];
      let n = 0;
      for (const v of vals) {
        const all = [...document.querySelectorAll('[data-testid=cell-data]')].filter(e => e.textContent.trim() === v).map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }).sort((a, b) => a.left - b.left);
        if (all.length < 2) continue; const a = all[0], b = all[all.length - 1];
        const x1 = a.right + 8, y1 = a.top + a.height / 2, x2 = b.left - 10, y2 = b.top + b.height / 2 - 2;
        const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        const d = document.createElement('div');
        d.style.cssText = (`position:fixed;left:${x1}px;top:${y1}px;width:${len}px;height:0;border-top:1.5px dashed #509EE3;transform-origin:0 0;transform:rotate(${ang}deg);z-index:99999;pointer-events:none`);
        const p = document.createElement('div');
        p.style.cssText = ('position:absolute;right:-2px;top:-4.75px;width:0;height:0;border-left:7px solid #509EE3;border-top:3.5px solid transparent;border-bottom:3.5px solid transparent');
        d.appendChild(p); (document.querySelector('main') || document.getElementById('root') || document.body).appendChild(d); n++;
      }
      return n;
    }));
    await shot('previous-month.png', await tableau('Mois précédent', 'août 2025', 30));
  }
  if (mode === 'yoy1') { await go(ids.yoy1); await shot('yoy-one-year.webp', viz()); }
  if (mode === 'yoy2') { await go(ids.yoy2); await shot('yoy-two-years.webp', viz()); }
  if (mode === 'chg') { await go(ids.chg); await shot('measuring-change.webp', await tableau('Écart en %', 'mai 2027', 20)); }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
