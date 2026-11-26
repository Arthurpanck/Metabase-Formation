// Ouvre un tableau de bord en mode édition. Renvoie { page, fermer, carte(nom) }
const mb = require('../../mb.js');
module.exports = async function (id, { largeur = 1440, hauteur = 900, echelle = 2 } = {}) {
  const o = await mb.ouvrir({ largeur, hauteur, echelle });
  await o.page.goto(mb.url(`/dashboard/${id}`));
  await mb.attendre(o.page, 2500);
  await o.page.locator('[aria-label="pencil icon"]').first().click();
  await mb.attendre(o.page, 1200);
  o.carte = nom => o.page.getByTestId('dashcard').filter({ hasText: nom }).first();
  return o;
};
