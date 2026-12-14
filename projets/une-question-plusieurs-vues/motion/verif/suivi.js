// Écran : la carte « Visualiser autrement » de A suit la question. Filtre Gizmo posé sur la QUESTION (API), capture de A,
// puis question remise (API) et capture de A.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
(async () => {
  const H = __dirname, ids = JSON.parse(fs.readFileSync(path.join(H, 'ids.json')));
  const sid = fs.readFileSync(path.join(H, '../../../../outils/metabase/session.txt'), 'utf8').trim();
  const api = (m, p, b) => fetch('http://localhost:3000/api' + p, { method: m, headers: { 'X-Metabase-Session': sid, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json());
  const c = await api('GET', `/card/${ids.card}`); const q = c.dataset_query, st = q.stages[0];
  const leg = f => ['field', f[2], Object.fromEntries(Object.entries(f[1]).filter(([k]) => ['temporal-unit', 'source-field'].includes(k)))];
  const q2 = { database: q.database, type: 'query', query: { 'source-table': st['source-table'], aggregation: [['count']], breakout: st.breakout.map(leg), filter: ['=', leg(st.breakout[1]), 'Gizmo'] } };
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, domain: 'localhost', path: '/' }]);
  const page = await ctx.newPage();
  await api('PUT', `/card/${ids.card}`, { dataset_query: q2 });
  await page.goto(`http://localhost:3000/dashboard/${ids.A}`); await page.locator('[data-testid=dashcard]').first().waitFor(); await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(H, 'captures', '7_A_question_filtree_Gizmo.png') });
  await api('PUT', `/card/${ids.card}`, { dataset_query: q });
  await page.goto(`http://localhost:3000/dashboard/${ids.A}`); await page.locator('[data-testid=dashcard]').first().waitFor(); await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(H, 'captures', '8_A_question_remise.png') });
  await b.close(); console.log('ok');
})();
