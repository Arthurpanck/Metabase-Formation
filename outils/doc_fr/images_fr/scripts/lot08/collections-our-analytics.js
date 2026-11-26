// tour-of-metabase : arborescence de collections (Analyses d'équipe et ses sous-collections, dans Lot 08)
const mb = require('../../mb.js'); const masquer = require('./masquer.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/collections-our-analytics.png';
(async () => {
  const all = await mb.api('GET', '/collection');
  const get = async (name, parent_id) => all.find(x => x.name === name && x.location && x.location.endsWith(`/${parent_id}/`)) || mb.api('POST', '/collection', { name, parent_id });
  const equipe = await get('Analyses d’équipe', 6);
  await get('Finance', equipe.id); await get('Ressources humaines', equipe.id);
  const ops = await get('Opérations', equipe.id); await get('Gestion des stocks', ops.id); await get('Logistique et expédition', ops.id);
  const items = (await mb.api('GET', `/collection/${equipe.id}/items`)).data;
  if (!items.find(x => x.model === 'dashboard')) await mb.api('POST', '/dashboard', { name: 'Tableau de bord de l’équipe', description: 'Un tableau de bord', collection_id: equipe.id });
  const { page, fermer } = await mb.ouvrir({ largeur: 1459, hauteur: 600 });
  await page.goto(mb.url(`/collection/${equipe.id}`)); await mb.attendre(page, 1500);
  // déplier Opérations dans l'arbre
  const op = page.locator('[data-testid="main-navbar-root"]').getByText('Opérations', { exact: true });
  const chev = op.locator('xpath=ancestor::*[.//button][1]').locator('button').first();
  await chev.click().catch(e => console.log('chevron', e.message.slice(0, 80))); await page.waitForTimeout(600);
  await masquer(page, ['Nos analyses', 'Votre collection personnelle', 'Corbeille', 'Lot 08 – Administration', 'Analyses d’équipe', 'Finance', 'Ressources humaines', 'Opérations', 'Gestion des stocks', 'Logistique et expédition']);
  await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.mouse.move(800, 500); await page.waitForTimeout(300);
  await mb.capturer(page, { x: 0, y: 53, width: 1459, height: 517 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
