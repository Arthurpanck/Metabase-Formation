// next-steps : abonnement par e-mail au tableau de bord (copie FR de E-commerce Insights)
const mb = require('../../mb.js'); const { execFileSync } = require('child_process');
const LOC = 'cdn.metabase.com/learn/images/next-steps/dashboard-subscription.webp';
(async () => {
  const id = execFileSync('node', [__dirname + '/ecommerce-fr.js']).toString().trim();
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${id}`)); await mb.attendre(page, 3000);
  const btns = await page.locator('button[aria-label]').evaluateAll(bs => bs.map(b => b.getAttribute('aria-label'))); console.log(btns.join(' | '));
  await page.getByRole('button', { name: /abonnement/i }).first().click(); await mb.attendre(page, 1000);
  const t = await page.locator('aside, [data-testid="sidebar-right"]').last().innerText().catch(() => ''); console.log(t.slice(0, 300));
  await page.getByText('Envoyez par e-mail', { exact: true }).first().click().catch(e => console.log('pas de choix e-mail', e.message.slice(0, 80))); await mb.attendre(page, 1000);
  await page.mouse.move(700, 880);
  const f = await page.getByText('Période', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 20, width: 1512, height: 554 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
