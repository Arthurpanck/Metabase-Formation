// generate-sql-from-natural-language-prompt.png : dans l'éditeur SQL, Metabot (barre de chat) écrit la requête,
// puis on l'exécute et on choisit Barres dans le panneau Visualisation.
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/generate-sql-from-natural-language-prompt.png';
const SC = process.env.SC || '/tmp';
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: '', 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1560, hauteur: 960 });
  // « Data sources used » / « Give feedback » (non traduits en v65.7.2, absents de l'original) : on n'appelle pas l'extraction des sources
  await page.route('**/api/llm/extract-sources', r => r.abort());
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  await page.keyboard.press('Control+e'); await page.waitForTimeout(2500);
  const ed = page.locator('[data-testid="metabot-chat-input"] [contenteditable="true"]');
  await ed.click(); await page.keyboard.type('Crée une requête SQL pour un graphique en barres qui montre le nombre de commandes par catégorie de produit.');
  await page.keyboard.press('Enter');
  await page.getByText('Dites-le-moi').waitFor({ timeout: 90000 });
  await mb.attendre(page, 2000);
  await page.screenshot({ path: SC + '/g1.png' });
  console.log(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => (b.getAttribute('aria-label')||'')+'|'+(b.dataset.testid||'')).filter(x=>x!=='|').join(' ; ')));
  await page.getByTestId('accept-proposed-changes-button').click().catch(e => console.log('accepter', e.message.slice(0, 80)));
  await page.waitForTimeout(800);
  // fermer la référence des données si elle est ouverte
  await page.getByTestId('sidebar-header').getByRole('button').last().click({ timeout: 3000 }).catch(() => {});
  // exécuter la requête
  await page.getByTestId('run-button').first().click().catch(e => console.log('run', e.message));
  await mb.attendre(page, 3000);
  await page.getByRole('button', { name: 'Visualisation' }).click().catch(e => console.log('viz', e.message));
  await page.waitForTimeout(1200);
  console.log(await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid).filter(t => /bar|viz|chart/i.test(t)).join(' ')));
  await page.getByTestId('Barres-button').click().catch(e => console.log('bar', e.message));
  await mb.attendre(page, 2000);
  await ed.click(); await page.keyboard.type('Ajoute un filtre sur cette année');
  await page.mouse.move(1300, 500); await page.waitForTimeout(600);
  await page.screenshot({ path: SC + '/g2.png' });
  const hb = await page.getByTestId('app-bar').boundingBox();
  if (process.argv[2] === 'go') {
    await mb.capturer(page, { x: 0, y: hb.y + hb.height, width: 1560, height: 960 - hb.height - hb.y }, LOC);
    console.log(mb.comparer(LOC));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
