const { chromium } = require('playwright'); const fs = require('fs');
const B = 'http://localhost:3000';
(async () => {
  const [ID, OUT, SCRIPT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, locale: 'fr-FR' });
  await ctx.request.post(B + '/api/session', { data: { username: process.env.U || 'demo@example.com', password: process.env.P || 'Demo-Pass-2026!' } });
  const p = await ctx.newPage(); let k = 0;
  const shot = async (n) => { await p.waitForTimeout(800); const f = `${OUT}/${String(++k).padStart(2, '0')}_${n}`; await p.screenshot({ path: f + '.png' });
    fs.writeFileSync(f + '.aria.yml', await p.locator('body').ariaSnapshot().catch(() => '')); };
  const ed = async () => { await p.goto(B + '/model/' + ID); await p.waitForTimeout(2500);
    const s = p.getByRole('button', { name: 'Commencer à explorer' }); if (await s.isVisible().catch(() => false)) await s.click();
    await p.getByRole('button', { name: 'Déplacer, mettre à la corbeille, et plus…' }).click(); await p.getByText('Modifier les métadonnées').click(); await p.waitForTimeout(1500); };
  const col = (n) => p.getByRole('columnheader').filter({ hasText: new RegExp('^\\S*\\s*' + n + '$') }).getByRole('button');
  try { await eval('(async () => {' + fs.readFileSync(SCRIPT, 'utf8') + '})()'); } catch (e) { console.log('ECHEC', e.message.split('\n')[0]); await shot('ECHEC'); }
  await b.close();
})();
