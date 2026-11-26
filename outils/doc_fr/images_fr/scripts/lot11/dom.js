// liste les data-testid visibles après des actions : node dom.js <chemin> <bouton>
const mb = require('../../mb.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900, echelle: 1 });
  await page.goto(mb.url(process.argv[2])); await mb.attendre(page, 1200);
  if (process.argv[3]) { await page.getByRole('button', { name: process.argv[3] }).first().click(); await page.waitForTimeout(800); }
  console.log(await page.evaluate(() => [...document.querySelectorAll('body > div:last-of-type [data-testid], [data-position] [data-testid], [role=dialog] [data-testid]')].map(e => e.dataset.testid).filter((v,i,a)=>a.indexOf(v)===i).join(' ')));
  console.log(await page.evaluate(() => [...document.querySelectorAll('[data-position], [role=dialog], [data-portal]')].map(e => e.tagName + ' ' + e.getAttribute('role') + ' ' + e.className.slice(0,60) + ' ' + e.dataset.testid).join('\n')));
  await fermer();
})();
