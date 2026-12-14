// Recherche, méthode A : « Visualiser autrement » sur la carte à 2 regroupements, puis « Ajouter plus de données ».
// node explorer_a.js <dossier_sortie>   (admin demo@example.com ; captures PNG + arbre d'accessibilité)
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
    await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000); await cap('tableau');
    await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
    const carte = p.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires par mois et par catégorie" }).first();
    await carte.hover(); await p.waitForTimeout(500); await cap('edition_survol');
    await carte.getByRole('img', { name: 'lineandbar icon', exact: true }).click(); await p.waitForTimeout(3000); await cap('visualiseur');
    await dlg().getByText('Ajouter plus de données').click(); await p.waitForTimeout(2500); await cap('ajouter_donnees');
    // la liste : chercher « Clients par mois »
    const ligne = dlg().getByRole('button', { name: /Clients par mois/ }).first();
    console.log('ligne visible', await ligne.isVisible().catch(() => false), 'désactivée', await ligne.isDisabled().catch(() => 'n/a'));
    await ligne.hover().catch(() => {}); await p.waitForTimeout(800); await cap('survol_clients');
    await ligne.click({ timeout: 5000 }).catch(e => console.log('clic impossible', e.message.split('\n')[0]));
    await p.waitForTimeout(3000); await cap('apres_ajout');
  } catch (e) { console.log('ÉCHEC', e.message.split('\n')[0]); await cap('echec'); }
  await br.close();
})();
