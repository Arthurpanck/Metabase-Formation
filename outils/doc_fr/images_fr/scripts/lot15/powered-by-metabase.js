// embedding : bannière « Propulsé par Metabase » au bas d'une intégration (lien public du tableau de bord)
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/powered-by-metabase.png';
(async () => {
  const pub = await mb.api('POST', `/dashboard/${ids.dash}/public_link`);
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url('/public/dashboard/' + pub.uuid)); await mb.attendre(page, 2000);
  const p = await page.getByText('Propulsé par').boundingBox();
  await mb.capturer(page, { x: 0, y: p.y - 34, width: 578, height: 84 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
