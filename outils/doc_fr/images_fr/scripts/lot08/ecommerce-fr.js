// Copie du tableau de bord d'exemple « E-commerce Insights » dans la collection Lot 08, titres traduits (onglet Vue d'ensemble).
// Affiche l'id du tableau de bord (réutilise la copie si elle existe).
const mb = require('../../mb.js');
const NOM = 'Aperçu e-commerce';
const T = { 7: { text: 'Santé globale de l’activité' }, 16: { text: 'Les KPI de l’activité _semblent solides_ : le chiffre d’affaires progresse chaque mois, au rythme du nombre de commandes' },
  8: { 'card.title': 'Chiffre d’affaires par trimestre' }, 9: { 'card.title': 'Objectif de chiffre d’affaires du trimestre' }, 36: { 'card.title': 'Commandes ce trimestre' },
  6: { 'card.title': 'Chiffre d’affaires et commandes dans le temps' }, 11: { text: 'Analyse approfondie' },
  18: { text: 'Widget et Gizmo sont nos produits phares : ils génèrent le plus de chiffre d’affaires et de commandes' },
  13: { 'card.title': 'Commandes par catégorie de produit' }, 10: { 'card.title': 'Chiffre d’affaires par catégorie de produit' },
  2: { 'card.title': 'Commandes par catégorie de produit' }, 12: { 'card.title': 'Commandes par source et par trimestre' } };
const P = { 'Date Range': 'Période', 'Date Grouping': 'Regroupement de dates', 'Product Category': 'Catégorie de produit', 'Vendor': 'Fournisseur' };
const TABS = ['Vue d’ensemble', 'Performance du portefeuille', 'Analyse du site web'];
(async () => {
  let d = (await mb.api('GET', '/collection/6/items?models=dashboard')).data.find(x => x.name === NOM);
  if (d) { console.log(d.id); return; }
  const src = await mb.api('GET', '/dashboard/1');
  const cp = await mb.api('POST', '/dashboard/1/copy', { name: NOM, collection_id: 6, is_deep_copy: false });
  const nd = await mb.api('GET', `/dashboard/${cp.id}`);
  // correspondance par position (row, col, onglet) avec l'original
  const tabPos = Object.fromEntries(nd.tabs.map(t => [t.id, t.position]));
  const srcTabPos = Object.fromEntries(src.tabs.map(t => [t.id, t.position]));
  const key = (c, tp) => `${tp[c.dashboard_tab_id]}:${c.row}:${c.col}:${c.card_id}`;
  const srcByKey = Object.fromEntries(src.dashcards.map(c => [key(c, srcTabPos), c.id]));
  const dashcards = nd.dashcards.map(c => { const o = T[srcByKey[key(c, tabPos)]]; return o ? { ...c, visualization_settings: { ...c.visualization_settings, ...o } } : c; });
  const parameters = nd.parameters.map(p => ({ ...p, name: P[p.name] || p.name }));
  const tabs = nd.tabs.map(t => ({ id: t.id, name: TABS[t.position] || t.name }));
  await mb.api('PUT', `/dashboard/${cp.id}`, { dashcards, parameters, tabs });
  console.log(cp.id);
})().catch(e => { console.error(e); process.exit(1); });
