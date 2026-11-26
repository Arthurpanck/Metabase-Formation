const { mb, LOT, texte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/text-card-markdown-example.png';
(async () => {
  const t = "## Point d’équipe\n\nLe stock de café est **entièrement réapprovisionné**, la productivité devrait donc *nettement s’améliorer*.\n\nCette semaine :\n\n- Livraison du nouveau tableau de bord\n- Correction de trois bogues\n- Création de trois nouveaux\n\nConsultez le [point complet](https://www.metabase.com) pour plus de détails.";
  const d = await tableau('Exemple de Markdown', [{ row: 0, col: 0, x: 18, y: 6, vs: texte(t) }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page);
  await mb.capturer(page, page.getByTestId('dashcard').first(), LOC, { marge: 3 });
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
