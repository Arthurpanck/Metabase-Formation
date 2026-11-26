// next-steps : configurer une alerte sur une question (fenêtre Nouvelle alerte v65)
const mb = require('../../mb.js');
const LOC = process.env.LOC || 'cdn.metabase.com/learn/images/next-steps/alerts.png';
(async () => {
  const card = (await mb.api('GET', '/collection/6/items?models=card')).data.find(x => x.name === 'Commandes par mois');
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 1300 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2000);
  const labels = await page.locator('button[aria-label]').evaluateAll(bs => bs.map(b => b.getAttribute('aria-label'))); console.log(labels.join(' | '));
  const bell = page.getByRole('button', { name: /alerte/i });
  if (await bell.count()) await bell.first().click();
  else { await page.getByRole('button', { name: /Déplacer, mettre à la corbeille|Plus/ }).last().click(); await page.waitForTimeout(600);
         console.log(await page.getByRole('menu').innerText()); await page.getByRole('menuitem', { name: /alerte/i }).first().click(); }
  await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog').last();
  console.log((await dlg.innerText()).replace(/\n/g, ' | ').slice(0, 600));
  // la traduction contient un caractère de contrôle U+000F (et la police n'a pas U+202F) : remplacés par une espace insécable
  await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/[\u202f\u000f]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\u202f\u000f]/g, '\u00a0'); });
  await mb.capturer(page, dlg, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
