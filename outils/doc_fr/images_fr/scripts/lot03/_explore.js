const { mb } = require('./_commun.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(process.argv[2])); await mb.attendre(page);
  if (process.argv[3]) await eval(process.argv[3]);
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  console.log(await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e=>e.offsetParent).map(e => e.dataset.testid).filter((v,i,a)=>a.indexOf(v)===i).join(' ')));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
