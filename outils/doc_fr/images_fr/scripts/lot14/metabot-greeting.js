const mb = require('../../mb.js'); const E = require('./etat.json');
const LOC = 'docs/latest/configuring-metabase/images/metabot-greeting.png';
(async () => {
  const s = await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'jules.petit@exemple.fr', password: 'Lot14-motdepasse!' }) }).then(r => r.json());
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 700, sessionId: s.id });
  await page.goto(mb.url('/')); await mb.attendre(page, 2000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/mg.png' });
  const t = page.getByText(/Jules/).first(); const b = await t.boundingBox();
  await mb.capturer(page, { x: b.x - 110, y: b.y + b.height / 2 - 55, width: 602, height: 110 }, LOC);
  console.log(await t.innerText(), mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
