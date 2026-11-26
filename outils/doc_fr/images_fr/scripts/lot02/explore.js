// node explore.js <url> [png]  : dump texts of notebook
const { mb } = require('./_c.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900, echelle: 1 });
  await page.goto(mb.url(process.argv[2])); await mb.attendre(page, 1500);
  const t = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],[data-testid]')].filter(e => e.offsetParent).map(e => (e.getAttribute('data-testid')||'') + ' | ' + e.textContent.trim().slice(0, 60)).filter(s=>s.length>3));
  console.log([...new Set(t)].join('\n'));
  if (process.argv[3]) await page.screenshot({ path: process.argv[3] });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
