// Rejeu de l'assistant d'installation sur 3004 (déjà installé par setup_passe2.js) pour les étapes perdues :
// l'interface réelle de Metabase s'affiche, seules les réponses /api/session/properties (has-user-setup=false,
// setup-token) et POST /api/setup (renvoie la session existante) sont simulées. Captures : AddDatabaseInfo, NewsletterSignup.
const fs = require('fs');
const mb = require('../../mb.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
const SESS = JSON.parse(fs.readFileSync(S + 'sess3004.json', 'utf8')).id;
const IMG = n => 'docs/latest/getting-started/images/' + n;
const QUE = process.argv[2] || 'tout';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 793, sessionId: SESS });
  page.setDefaultTimeout(120000);
  await page.route(u => u.href.includes('/api/session/properties'), async route => {
    const r = await route.fetch(); const j = await r.json();
    j['has-user-setup'] = false; j['setup-token'] = 'rejeu-0000';
    await route.fulfill({ response: r, json: j });
  });
  await page.route(u => u.pathname === '/api/setup', route => route.fulfill({ json: { id: SESS } }));
  const dbg = async n => page.screenshot({ path: S + 'r_' + n + '.png', fullPage: true });
  const boutons = async () => (await page.getByRole('button').allInnerTexts()).map(s => s.trim()).filter(Boolean).join(' | ');
  const allonger = () => page.evaluate(() => { if (!document.getElementById('rallonge')) { const d = document.createElement('div'); d.id = 'rallonge'; d.style.height = '900px'; document.body.appendChild(d); } });
  const cadrer = async (loc, y) => { await loc.evaluate((e, y) => {
    let c = e.parentElement; while (c && !(/(auto|scroll)/.test(getComputedStyle(c).overflowY) && c.scrollHeight > c.clientHeight)) c = c.parentElement;
    c = c || document.scrollingElement;
    if (!document.getElementById('rallonge')) { const d = document.createElement('div'); d.id = 'rallonge'; d.style.height = '900px'; (c === document.scrollingElement ? document.body : c).appendChild(d); }
    c.scrollTop += e.getBoundingClientRect().top - y; }, y); await page.waitForTimeout(800); };

  await page.goto(mb.url('/setup')); await mb.attendre(page, 3000); await dbg('0');
  await page.getByRole('button', { name: 'C’est parti' }).click(); await page.waitForTimeout(2000);
  await page.getByLabel('Prénom', { exact: true }).fill('Camille');
  await page.getByLabel('Nom de famille', { exact: true }).fill('Dupont');
  await page.getByLabel('E-mail', { exact: true }).fill('demo@example.com');
  await page.getByLabel('Nom de l’entreprise ou de l’équipe').fill('Service des analyses');
  await page.getByLabel('Créer un mot de passe').fill('Demo-Pass-2026!');
  await page.getByLabel('Confirmez votre mot de passe').fill('Demo-Pass-2026!');
  await page.getByRole('button', { name: 'Suivant' }).first().click();
  await page.getByText(/Ravi de vous rencontrer/).waitFor(); await page.waitForTimeout(2000);
  await page.getByText('Analytique en libre-service pour ma propre entreprise').click();
  await page.getByRole('button', { name: 'Suivant' }).last().click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'MySQL', exact: true }).or(page.getByText('MySQL', { exact: true })).first().click();
  await page.waitForTimeout(2500);
  const h = page.getByText('Ajoutez vos données').last();
  await cadrer(h, 62); await dbg('db');
  if (QUE !== 'news') await mb.capturer(page, null, IMG('AddDatabaseInfo.png'));
  console.log('boutons db :', await boutons());
  await page.getByRole('button', { name: 'Passer' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Terminer' }).click(); await page.waitForTimeout(3500);
  await page.evaluate(() => { const d = document.getElementById('rallonge'); d && d.remove(); window.scrollTo(0, document.documentElement.scrollHeight); });
  await page.waitForTimeout(1200); await dbg('fin');
  console.log('texte fin :', (await page.locator('body').innerText()).slice(-1200));
  console.log('boutons fin :', await boutons());
  if (QUE !== 'db' && await page.getByText('Tout est prêt !').count()) await mb.capturer(page, null, IMG('NewsletterSignup.png'));
  await fermer();
})().catch(e => { console.error('ERREUR', e); process.exit(1); });
