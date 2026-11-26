// usage: node _form_public.js form|public-form
const mb = require('../../mb.js');
const mode = process.argv[2];
const LOC = 'docs/latest/data-modeling/models/actions/images/' + mode + '.png';
const uuid = mode === 'form' ? 'b32d36e1-7058-436d-9ddb-b31bb4dd38e9' : 'f5831e6b-9c96-4440-b236-0b23d46b716c';
(async () => {
  const [L, H] = mode === 'form' ? [890, 440] : [823, 712];
  const { page, fermer } = await mb.ouvrir({ largeur: L, hauteur: 1000 });
  await page.goto(mb.url('/public/action/' + uuid)); await mb.attendre(page, 2500);
  await page.screenshot({ path: '/tmp/images_fr/v2p_pf_' + mode + '.png', scale: 'css', fullPage: true });
  const titre = await page.getByText(mode === 'form' ? 'Mettre à jour le forfait' : 'Créer', { exact: true }).first().boundingBox();
  const btn = await page.getByRole('button').last().boundingBox();
  const clip = { x: 0, y: Math.max(0, titre.y - 50), width: L, height: btn.y + btn.height + 30 - Math.max(0, titre.y - 50) };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
