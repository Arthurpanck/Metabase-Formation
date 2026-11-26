const mb = require('../../mb.js'); const edition = require('./edition.js');
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const o = await edition(15);
  await o.carte('Orders by State').hover(); await o.page.waitForTimeout(600);
  console.log(await o.carte('Orders by State').evaluate(e => [...e.querySelectorAll('[aria-label],[data-testid]')].map(x => (x.getAttribute('aria-label')||'') + '|' + (x.getAttribute('data-testid')||'')).join('\n')));
  await o.page.screenshot({ path: SC + 'probe.png' });
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
