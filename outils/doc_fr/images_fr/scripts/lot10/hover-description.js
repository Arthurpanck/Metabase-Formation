const { mb, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/models/hover-description.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  let id = process.env.MODELE;
  if (!id) {
    const coll = { id: 9 };   // POST /collection renvoie 500 après le redémarrage (séquence H2) : collection du lot
    const sql = `select p.id as user_id, p.created_at as join_date, p.state, p.source, sum(o.total) as revenue, count(*) as orders, avg(o.total) as avg_total
from people p join orders o on o.user_id = p.id group by p.id, p.created_at, p.state, p.source order by p.id`;
    const c = await mb.api('POST', '/card', { name: 'Modèle clients - SQL', type: 'model', display: 'table', visualization_settings: {}, collection_id: coll.id,
      dataset_query: { database: 1, type: 'native', native: { query: sql } } });
    const r = await mb.api('POST', `/card/${c.id}/query`, {});
    const meta = r.data.results_metadata.columns;
    const N = { USER_ID: ['ID utilisateur', 'type/FK', null], JOIN_DATE: ['Date d’inscription', null, null], STATE: ['State', 'type/State', null], SOURCE: ['Source', 'type/Source', null],
      REVENUE: ['Chiffre d’affaires ($)', 'type/Price', 'Montant total dépensé par le client, remises et taxes comprises.'], ORDERS: ['Commandes', 'type/Quantity', null], AVG_TOTAL: ['Panier moyen ($)', 'type/Price', null] };
    const rm = meta.map(m => { const n = N[m.name.toUpperCase()] || [m.display_name]; return { ...m, display_name: n[0], ...(n[1] ? { semantic_type: n[1] } : {}), ...(n[2] ? { description: n[2] } : {}) }; });
    await mb.api('PUT', `/card/${c.id}`, { result_metadata: rm });
    id = c.id; console.log('modele', id, meta.map(m => m.name).join(','));
  }
  const { page, fermer } = await ouvrirSur(`/model/${id}`, { largeur: 1100, hauteur: 600, ms: 3000 });
  await page.getByTestId('header-cell').filter({ hasText: 'Chiffre' }).first().hover(); await page.waitForTimeout(1500);
  const p = await page.getByText('Montant total dépensé').boundingBox();
  await mb.capturer(page, { x: 0, y: 60, width: 1100, height: p.y + 130 - 60 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
