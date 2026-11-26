// Préparation : utilisateurs, dossiers de transformations, transformations, tags, tâches (idempotent autant que possible)
const mb = require('../../mb.js');
const fs = require('fs');
const IDS = '/tmp/images_fr/v2p_ids.json';
(async () => {
  const ids = fs.existsSync(IDS) ? JSON.parse(fs.readFileSync(IDS)) : {};
  const users = (await mb.api('GET', '/user')).data;
  async function user(first, last, email) {
    let u = users.find(x => x.email === email);
    if (!u) u = await mb.api('POST', '/user', { first_name: first, last_name: last, email, password: 'Motdepasse-2026!' });
    return u.id;
  }
  ids.diane = await user('Diane', 'Données', 'diane.donnees@exemple.fr');
  ids.francois = await user('François', 'Finance', 'francois.finance@exemple.fr');
  const cols = await mb.api('GET', '/collection?namespace=transforms').catch(() => []);
  async function dossier(name) {
    let c = (cols || []).find(x => x.name === name);
    if (!c) c = await mb.api('POST', '/collection', { name, parent_id: null, namespace: 'transforms' });
    return c.id;
  }
  ids.d_abo = await dossier('Données d’abonnement');
  ids.d_web = await dossier('Analyse du site web');
  const existants = await mb.api('GET', '/transform');
  async function transfo(name, query, table, extra = {}) {
    let t = existants.find(x => x.name === name);
    const corps = { name, source: { type: 'query', query }, target: { type: 'table', schema: 'public', name: table }, ...extra };
    if (!t) t = await mb.api('POST', '/transform', corps); else t = await mb.api('PUT', '/transform/' + t.id, corps);
    return t.id;
  }
  const sql = q => ({ database: 2, type: 'native', native: { query: q } });
  ids.t_produits = await transfo('Produits avec avis', { database: 2, type: 'query', query: { 'source-table': 15,
    joins: [{ 'source-table': 16, alias: 'Reviews', fields: 'all', condition: ['=', ['field', 129, null], ['field', 138, { 'join-alias': 'Reviews' }]] }] } },
    'produits_avec_avis');
  ids.t_actifs = await transfo('comptes actifs', sql('SELECT * FROM accounts WHERE active_subscription = true'), 'comptes_actifs',
    { collection_id: ids.d_abo, owner_user_id: ids.diane });
  ids.t_factures = await transfo('Factures entrantes', sql('SELECT * FROM invoices WHERE date_received >= now() - interval \'2 years\''), 'factures_entrantes',
    { collection_id: ids.d_abo, owner_user_id: ids.francois });
  ids.t_pages = await transfo('Pages vues', sql("SELECT account_id, page_url, timestamp FROM analytic_events WHERE event = 'Page Viewed'"), 'pages_vues',
    { collection_id: ids.d_web, owner_user_id: ids.diane });
  ids.t_sessions = await transfo('Sessions', sql("SELECT account_id, date_trunc('day', timestamp) AS jour, count(*) AS evenements FROM analytic_events GROUP BY 1, 2"), 'sessions',
    { collection_id: ids.d_web, owner_user_id: ids.diane });
  ids.t_activite = await transfo('Activité des comptes – enrichie', sql(`SELECT
  ae.id,
  ae.account_id,
  concat(acc.first_name, ' ', acc.last_name)  as acc_name ,
  ae.event,
  ae.timestamp AS ts,
  ae.page_url,
  SPLIT_PART(ae.page_url, '/', 2) AS page_path
FROM
  analytic_events as ae
  JOIN accounts as acc ON ae.account_id = acc.id

WHERE acc.active_subscription =true
`), 'activite_comptes_enrichie', { collection_id: ids.d_web });
  fs.writeFileSync(IDS, JSON.stringify(ids, null, 1));
  console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
