const mb = require('../../mb.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900, echelle: 1 });
  for (const [i,p] of process.argv.slice(2).entries()) {
    await page.goto(mb.url(p)); await mb.attendre(page, 1500);
    await page.screenshot({ path: `/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/ex${i}.png` });
    console.log(i, p, '->', page.url());
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
