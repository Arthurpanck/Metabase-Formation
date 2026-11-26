const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const E = [['Entry','Homepage',100,90,0,30],['Homepage','Product Page',450,380,0,60],['Homepage','Search',350,300,0,45],['Homepage','Exit',250,250,0,10],
  ['Search','Product Page',350,300,0,40],['Product Page','Checkout',250,200,0,70],['Product Page','Add to Cart',380,330,0,50],
  ['Add to Cart','Checkout',330,290,0,35],['Checkout','Purchase',520,480,520,90]];
const SQL = E.map((e, i) => i === 0
  ? `SELECT '${e[0]}' AS "Source", '${e[1]}' AS "Target", ${e[2]} AS "Total Visitors", ${e[3]} AS "Unique Visitors", ${e[4]} AS "Conversions", ${e[5]} AS "Avg Time Spent Sec"`
  : `UNION ALL SELECT '${e[0]}', '${e[1]}', ${e[2]}, ${e[3]}, ${e[4]}, ${e[5]}`).join('\n');
async function sankey(LOC, { onglet, vs = {}, largeur, hauteur, w, h, action }) {
  const card = await carte('Parcours des visiteurs', 'sankey', SQL,
    Object.assign({ 'sankey.source': 'Source', 'sankey.target': 'Target', 'sankey.value': 'Total Visitors', 'sankey.show_edge_labels': false }, vs), 'native');
  const { page, fermer } = await reglages(card.id, onglet, { largeur, hauteur, sansEntete: true });
  if (action) await action(page);
  await mb.capturer(page, await zoneReglages(page, w, h), LOC);
  console.log(mb.comparer(LOC)); await fermer();
}
module.exports = { sankey, SQL };
