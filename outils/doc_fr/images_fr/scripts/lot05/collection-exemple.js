// collection dédiée « Exemples » (contenu français) : épingles + liste
const { mb, COLL } = require('./commun.js');
async function preparer() {
  let c = (await mb.api('GET', '/collection')).find(x => x.name === 'Exemples de questions' && x.location === `/${COLL}/`);
  if (c) return c;
  c = await mb.api('POST', '/collection', { name: 'Exemples de questions', parent_id: COLL, description: 'Collection de questions et de tableaux de bord d’exemple' });
  const src = async id => (await mb.api('GET', '/card/' + id));
  const copie = async (id, name, extra = {}) => { const k = await src(id);
    return mb.api('POST', '/card', { name, display: k.display, visualization_settings: k.visualization_settings, dataset_query: k.dataset_query, collection_id: c.id, ...extra }); };
  await copie(20, 'Commandes totales par catégorie', { collection_position: 1 });
  await copie(12, 'Chiffre d’affaires et commandes dans le temps', { collection_position: 2 });
  const d = await mb.api('POST', '/dashboard', { name: 'Aperçu e-commerce', collection_id: c.id, collection_position: 3,
    description: 'Vue d’ensemble rapide d’une activité de revente en ligne, avec des onglets détaillés par thème' });
  await copie(1, 'Commandes avec personnes', { type: 'model', collection_position: 4, description: 'Un modèle' });
  const autres = [[37, 'Tendance du couteau en cuivre aérodynamique'], [22, 'Note moyenne des produits'], [21, 'Produits les plus vendus'],
    [36, 'Acheteurs par tranche d’âge'], [3, 'Satisfaction client par catégorie'], [34, 'Remises accordées par trimestre'],
    [29, 'Tendance de la voiture en laine énorme'], [26, 'Tendance de la chaise en soie robuste'], [19, 'Nombre de commandes par mois']];
  for (const [id, n] of autres) await copie(id, n);
  return c;
}
module.exports = { preparer };
