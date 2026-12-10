// Recherche, méthode A (suite) : ajout de « Clients par mois », puis « Combiné », « Paramètres », réglages de la série Clients.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
const B = 'http://localhost:3000';
let n = 0;
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1600, height: 900 }, locale: 'fr-FR' });
  await ctx.request.post(B + '/api/session', { data: { username: 'demo@example.com', password: 'Demo-Pass-2026!' } });
  const p = await ctx.newPage();
  const cap = async (nom) => { const f = path.join(OUT, `${String(++n).padStart(2, '0')}_${nom}`); await p.waitForTimeout(900);
    await p.screenshot({ path: f + '.png' }); fs.writeFileSync(f + '.aria.yml', await p.locator('body').ariaSnapshot().catch(e => String(e))); console.log('capture', f); };
  const dlg = () => p.getByRole('dialog').filter({ visible: true }).last();
  try {
    await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000);
    await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
    const carte = p.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires par mois et par catégorie" }).first();
    await carte.hover(); await carte.getByRole('img', { name: 'lineandbar icon', exact: true }).click(); await p.waitForTimeout(3000);
    await dlg().getByText('Ajouter plus de données').click(); await p.waitForTimeout(1500);
    await dlg().getByRole('button', { name: 'table2 icon Clients par mois' }).click(); await p.waitForTimeout(2500);
    await dlg().getByRole('button', { name: 'Terminé' }).click(); await p.waitForTimeout(1500); await cap('gerer_donnees');
    // types proposés
    const imgs = await dlg().getByRole('img').evaluateAll(es => es.map(e => e.getAttribute('aria-label')).filter(Boolean));
    console.log('images', [...new Set(imgs)].join(' | '));
    const combo = dlg().getByRole('img', { name: 'Combiné', exact: true });
    if (await combo.count()) { await combo.click(); } else { await dlg().getByRole('img', { name: 'combo icon' }).first().click().catch(e => console.log('pas de combo', e.message)); }
    await p.waitForTimeout(2500); await cap('combine');
    await dlg().getByRole('button', { name: 'Paramètres', exact: true }).click(); await p.waitForTimeout(2000); await cap('parametres');
    for (const tab of ['Données', 'Affichage', 'Axes']) {
      const t = dlg().getByRole('tab', { name: tab });
      if (await t.count()) { await t.click(); await p.waitForTimeout(1500); await cap('onglet_' + tab); }
    }
    await dlg().getByRole('tab', { name: 'Données' }).click(); await p.waitForTimeout(1000);
    const serie = dlg().getByRole('button', { name: /Clients.*ellipsis icon/ }).first();
    console.log('série clients', await serie.count());
    await serie.getByRole('img', { name: 'ellipsis icon' }).click().catch(e => console.log('ellipsis', e.message.split('\n')[0]));
    await p.waitForTimeout(1500); await cap('serie_clients');
  } catch (e) { console.log('ÉCHEC', e.message.split('\n')[0]); await cap('echec'); }
  await br.close();
})();
