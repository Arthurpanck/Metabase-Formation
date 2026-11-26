// tour-of-metabase : document (texte + graphique) avec un commentaire (v65 : sur le paragraphe qui présente le graphique, la carte n'a pas de lien de commentaire)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/document-with-comment.webp';
const NOM = 'Joli document';
(async () => {
  const carte = (await mb.api('GET', '/collection/6/items?models=card')).data.find(x => x.name === 'Chiffre d’affaires et commandes dans le temps');
  let doc = (await mb.api('GET', '/document')).items.find(d => d.name === NOM);
  if (!doc) doc = await mb.api('POST', '/document', { name: NOM, collection_id: 6, document: { type: 'doc', content: [
    { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'italic' }], text: 'Ceci est une citation.' }] }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Voici le corps du texte, qui présente un graphique :' }] },
    { type: 'resizeNode', content: [{ type: 'cardEmbed', attrs: { id: carte.id, name: null } }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Titre d’une nouvelle section' }] },
    { type: 'paragraph' } ] } });
  console.log('doc', doc.id);
  const { page, fermer } = await mb.ouvrir({ largeur: 1700, hauteur: 1082 });
  await page.goto(mb.url(`/document/${doc.id}`)); await mb.attendre(page, 3000);
  const sv = page.getByRole('button', { name: 'Sauvegarder' }); if (await sv.isVisible().catch(() => false)) { await sv.click(); await mb.attendre(page, 1500); }
  const carte2 = page.getByText('Chiffre d’affaires et commandes dans le temps').first();
  await carte2.hover(); await page.waitForTimeout(800);
  const cb = await carte2.boundingBox();
  let cible = null, best = 1e9;
  for (const a of await page.locator('a[href*="/comments/"]').all()) { const b = await a.boundingBox(); if (b && b.y < cb.y - 10 && (cb.y - b.y) < best) { best = cb.y - b.y; cible = a; } }
  await cible.click({ force: true }); await mb.attendre(page, 1500);
  const deja = await page.getByText('Voici un commentaire sur le graphique.').count();
  if (!deja) {
    const ed = page.locator('[contenteditable="true"]').last();
    await ed.click(); await page.keyboard.type('Voici un commentaire sur le graphique.', { delay: 20 });
    const send = page.locator('svg[aria-label="send icon"]').filter({ visible: true }).last();
    if (await send.count()) await send.click(); else await page.keyboard.press('Control+Enter');
    await mb.attendre(page, 1500);
  }
  await page.mouse.move(1650, 1070); await page.waitForTimeout(400);
  await mb.capturer(page, { x: 0, y: 53, width: 1700, height: 1029 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
