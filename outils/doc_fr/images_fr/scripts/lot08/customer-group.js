// row-permissions : page Groupes après création du groupe Customers (groupe temporaire, supprimé à la fin)
// + add-someone-with-attribute : fenêtre Créer un utilisateur (Ms. Brown, groupe Customers) si les attributs existent en OSS
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/row-permissions/';
(async () => {
  let g = (await mb.api('GET', '/permissions/group')).find(x => x.name === 'Customers');
  if (!g) g = await mb.api('POST', '/permissions/group', { name: 'Customers' });
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1600, hauteur: 640, echelle: 2 });
    await page.goto(mb.url('/admin/people/groups')); await mb.attendre(page, 1500);
    await mb.capturer(page, null, D + 'customer-group.webp'); console.log(mb.comparer(D + 'customer-group.webp'));
    await page.setViewportSize({ width: 1400, height: 800 });
    await page.goto(mb.url('/admin/people/new')); await mb.attendre(page, 1500);
    await page.screenshot({ path: process.argv[2] + '/newuser.png' });
    console.log((await page.getByRole('dialog').last().innerText()).replace(/\n/g, ' | '));
    await fermer();
  } finally { if (!process.argv[3]) await mb.api('DELETE', `/permissions/group/${g.id}`); }
})().catch(e => { console.error(e); process.exit(1); });
