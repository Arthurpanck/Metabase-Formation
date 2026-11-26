// commun : page Admin > Paramètres > Cloud avec un état de migration simulé (réponse GET /api/cloud-migration
// interceptée dans le navigateur uniquement : lancer une vraie migration contacterait le Metabase Store et
// passerait l'instance partagée en lecture seule).
const mb = require('../../mb.js');
module.exports = async function (LOC, etat, lectureSeule, hauteurCapture) {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.route('**/api/cloud-migration', r => r.request().method() === 'GET'
    ? r.fulfill({ json: { id: 1, external_id: 'abc', upload_url: 'x', state: etat, progress: 20,
        created_at: '2026-11-26T16:00:00Z', updated_at: '2026-11-26T16:04:00Z' } }) : r.continue());
  await page.route('**/api/session/properties', async r => {
    const resp = await r.fetch(); const j = await resp.json(); j['read-only-mode'] = lectureSeule;
    await r.fulfill({ response: resp, json: j });
  });
  await page.goto(mb.url('/admin/settings/cloud'));
  await mb.attendre(page);
  await page.getByText(etat === 'done' ? 'Redémarrer le processus' : 'Annuler la migration').waitFor();
  await page.waitForTimeout(800);
  await mb.capturer(page, { x: 0, y: 0, width: 1200, height: hauteurCapture }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
};
