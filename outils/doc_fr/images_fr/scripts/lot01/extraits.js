// crée les extraits SQL du lot01 (une fois) ; ids dans extraits-ids.json
const { mb } = require('./commun.js'); const fs = require('fs');
(async () => {
  const L = [
    ['cp', 'Commandes et produits', 'orders AS o\n  LEFT JOIN products AS p ON o.product_id = p.id', 'Table jointe des commandes et des données produits.'],
    ['fc', 'Filtrer les commandes par catégorie', 'orders AS o\n  LEFT JOIN products AS p ON o.product_id = p.id\nWHERE\n  p.category = {{category}}', null],
    ['pc', 'par catégorie', 'where {{category_filter_from_snippet}}', null]];
  const ids = {};
  for (const [k, name, content, description] of L) { const s = await mb.api('POST', '/native-query-snippet', { name, content, description }); ids[k] = s.id; }
  fs.writeFileSync(__dirname + '/extraits-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
