// usage: node explore.js <chemin> [png] : imprime les boutons/labels visibles et capture
const mb = require('../../mb.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: +(process.env.L||1440), hauteur: +(process.env.H||900) });
  await page.goto(mb.url(process.argv[2]));
  await mb.attendre(page, 1500);
  const r = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],[aria-label],[data-testid]')].filter(e => e.offsetParent).map(e => `${e.tagName} tid=${e.dataset.testid||''} al=${e.getAttribute('aria-label')||''} t=${(e.innerText||'').slice(0,40).replace(/\n/g,' ')}`).slice(0, 150));
  console.log(r.join('\n'));
  await page.screenshot({ path: process.argv[3] || '/tmp/images_fr/lot06_explore.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
