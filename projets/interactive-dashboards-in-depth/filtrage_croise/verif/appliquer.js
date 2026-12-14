// Vérifie dans l'interface : avec « Appliquer automatiquement les filtres » désactivé, deux filtres modifiés
// -> bandeau « N filtres modifiés / Appliquer / Annuler » (libellé au pluriel), puis Appliquer recharge les cartes.
// node appliquer.js <dossier captures>   (session admin : outils/metabase/session.txt ; tableau de bord 3)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const sid = fs.readFileSync(path.join(__dirname, '../../../../outils/metabase/session.txt'), 'utf8').trim();
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, domain: 'localhost', path: '/' }]);
  const p = await ctx.newPage(); await p.goto('http://localhost:3000/dashboard/3'); await p.waitForTimeout(6000);
  const choisir = async (filtre, valeur) => {
    await p.getByText(filtre, { exact: true }).first().click(); await p.waitForTimeout(1200);
    const champ = p.locator('[data-testid="parameter-value-dropdown"] input, [role="dialog"] input, .mb-mantine-Popover-dropdown input').first();
    if (await champ.count()) { await champ.fill(valeur); await p.waitForTimeout(1500); }
    await p.getByText(valeur, { exact: true }).last().click(); await p.waitForTimeout(500);
    const bt = p.getByRole('button', { name: /Ajouter un filtre|Ajouter le filtre|Mettre à jour le filtre/ });
    if (await bt.count()) await bt.first().click();
    await p.waitForTimeout(1500);
  };
  await choisir('Catégorie', 'Widget'); await p.screenshot({ path: `${out}/1_un_filtre.png` });
  await choisir('État', 'TX'); await p.screenshot({ path: `${out}/2_deux_filtres.png` });
  const txt = await p.locator('body').innerText();
  const m = txt.match(/\d+ filtres? modifiés?/g); console.log('bandeau :', m);
  await p.getByRole('button', { name: 'Appliquer', exact: true }).click(); await p.waitForTimeout(4000);
  await p.screenshot({ path: `${out}/3_applique.png` });
  fs.writeFileSync(`${out}/resultat.json`, JSON.stringify({ bandeau: m }, null, 1));
  await b.close();
})();
