const { mb, LOT, titre, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/dashboard-card-variable.png';
(async () => {
  const p = { id: 'datep04', name: 'Date', slug: 'date', type: 'date/all-options', sectionId: 'date', default: 'past30days' };
  const d = await tableau('Variable de carte', [{ row: 0, col: 0, x: 12, y: 1, vs: titre('Notre chiffre d’affaires sur {{Date}} :'),
    mappings: [{ parameter_id: 'datep04', target: ['text-tag', 'Date'] }] }], [p]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page);
  const b = await page.getByTestId('dashcard').first().boundingBox();
  await mb.capturer(page, { x: b.x, y: b.y, width: 560, height: b.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
