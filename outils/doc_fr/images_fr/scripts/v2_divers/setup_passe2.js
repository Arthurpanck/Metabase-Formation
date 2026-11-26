// Passe unique de l'assistant d'installation sur l'instance VIERGE 3004 : capture de chaque étape, puis fin de l'installation.
// Admin : Camille Dupont, demo@example.com / Demo-Pass-2026!, langue fr (navigateur fr-FR).
const mb = require('../../mb.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/p2_';
const IMG = n => 'docs/latest/getting-started/images/' + n;
const fait = [];
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 792, sessionId: 'aucune' });
  page.setDefaultTimeout(120000);
  const dbg = async n => { await page.screenshot({ path: S + n + '.png', fullPage: true }); };
  const boutons = async () => (await page.getByRole('button').allInnerTexts()).map(s => s.trim()).filter(Boolean).join(' | ');
  const cadrer = async (loc, y) => { await loc.evaluate((e, y) => window.scrollBy(0, e.getBoundingClientRect().top - y), y); await page.waitForTimeout(800); };
  const carte = loc => loc.evaluate(e => { let n = e; while (n && n.parentElement) { const s = getComputedStyle(n); if (parseFloat(s.borderTopWidth) >= 1 && n.getBoundingClientRect().width > 600) break; n = n.parentElement; } const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const essai = async (nom, f) => { try { await f(); fait.push(nom); } catch (e) { console.error('ÉCHEC', nom, e.message.split('\n')[0]); await dbg('echec_' + nom); console.error('boutons :', await boutons()); } };

  await page.goto(mb.url('/setup')); await mb.attendre(page, 3000);
  await essai('WelcomeScreen', async () => { await page.getByText('Bienvenue sur Metabase').waitFor(); await mb.capturer(page, null, IMG('WelcomeScreen.png')); });
  await page.getByRole('button', { name: 'C’est parti' }).click(); await page.waitForTimeout(2500);
  await essai('AccountSetup', async () => { await page.getByLabel('Prénom').waitFor(); await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); }); await page.waitForTimeout(600); await mb.capturer(page, null, IMG('AccountSetup.png')); });
  await page.getByLabel('Prénom', { exact: true }).fill('Camille');
  await page.getByLabel('Nom de famille', { exact: true }).fill('Dupont');
  await page.getByLabel('E-mail', { exact: true }).fill('demo@example.com');
  await page.getByLabel('Nom de l’entreprise ou de l’équipe').fill('Service des analyses');
  await page.getByLabel('Créer un mot de passe').fill('Demo-Pass-2026!');
  await page.getByLabel('Confirmez votre mot de passe').fill('Demo-Pass-2026!');
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Suivant' }).first().click();       // POST /api/setup : l'utilisateur est créé
  await page.getByText(/Ravi de vous rencontrer/).waitFor({ timeout: 180000 }); await page.waitForTimeout(2500);
  await dbg('etape2'); console.log('étape 2 boutons :', await boutons());

  // Étape 2 : À quoi allez-vous utiliser Metabase ?
  await essai('what-will-you-use', async () => {
    const r = page.getByText('Analytique en libre-service pour ma propre entreprise'); await r.waitFor(); await r.click(); await page.waitForTimeout(600);
    const h = page.getByText('À quoi allez-vous utiliser Metabase ?').last();
    await cadrer(h, 300); const c = await carte(h); console.log('carte2', c);
    await mb.capturer(page, { x: c.x - 40, y: c.y - 24, width: c.width + 80, height: c.height + 48 }, IMG('what-will-you-use-metabase-for.png'));
  });
  await page.getByRole('button', { name: 'Suivant' }).last().click(); await page.waitForTimeout(3000);
  await dbg('etape3'); console.log('étape 3 texte :', (await page.locator('body').innerText()).slice(0, 2500)); console.log('étape 3 boutons :', await boutons());

  // Étape 3 : Ajoutez vos données (MySQL comme l'original)
  await essai('AddDatabaseInfo', async () => {
    const sel = page.getByLabel('Type de base de données');
    if (await sel.count()) { await sel.first().click(); await page.waitForTimeout(800); await page.getByRole('option', { name: 'MySQL', exact: true }).click(); }
    else { await page.getByText('MySQL', { exact: true }).first().click(); }
    await page.waitForTimeout(2500); await dbg('etape3_mysql');
    const h = page.getByText('Ajoutez vos données').last();
    await cadrer(h, 60);
    await mb.capturer(page, null, IMG('AddDatabaseInfo.png'));
  });
  console.log('étape 3 bis boutons :', await boutons());
  let ok = false;
  for (const n of [/J’ajouterai mes (propres )?données plus tard/, /plus tard/, /^Passer$/, /Continuer avec les données d’exemple/]) {
    const b = page.getByRole('button', { name: n }); if (await b.count()) { await b.first().click(); ok = true; break; }
    const t = page.getByText(n); if (await t.count()) { await t.first().click(); ok = true; break; }
  }
  console.log('passer la base :', ok); await page.waitForTimeout(3000); await dbg('etape4');

  // Étape 4 : Préférences de données d'utilisation
  await essai('UsageData', async () => {
    const h = page.getByText('Préférences de données d’utilisation').last(); await h.waitFor();
    await cadrer(h, 310); await mb.capturer(page, null, IMG('UsageData.png'));
  });
  console.log('étape 4 boutons :', await boutons());
  await page.getByRole('button', { name: 'Suivant' }).last().click(); await page.waitForTimeout(3500); await dbg('etape5');
  console.log('étape 5 texte :', (await page.locator('body').innerText()).slice(-1500));
  for (let i = 0; i < 2 && !(await page.getByText('Tout est prêt !').count()); i++) {   // étape IA éventuelle
    const b = page.getByRole('button', { name: /^Passer|Ignorer|plus tard/ }); if (await b.count()) { await b.first().click(); await page.waitForTimeout(3000); }
  }
  await essai('NewsletterSignup', async () => {
    const h = page.getByText('Tout est prêt !'); await h.waitFor({ timeout: 60000 });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(1000);
    await mb.capturer(page, null, IMG('NewsletterSignup.png'));
  });
  console.log('fin boutons :', await boutons()); await dbg('etape_fin');
  console.log('CAPTURÉES :', fait.join(', '));
  const fin = page.getByRole('link', { name: 'Emmenez-moi sur Metabase' }).or(page.getByRole('button', { name: 'Emmenez-moi sur Metabase' }));
  if (await fin.count()) { await fin.first().click(); await page.waitForTimeout(5000); await dbg('accueil'); }
  await fermer();
})().catch(e => { console.error('ERREUR', e); console.log('CAPTURÉES :', fait.join(', ')); process.exit(1); });
