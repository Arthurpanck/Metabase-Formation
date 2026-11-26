const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/glossary-in-data-reference.png';
const termes = [['ARR', 'Revenu annuel récurrent'], ['Attrition', 'Un client qui avait un ARR mais qui n’en a plus, ou n’en a pas eu depuis plus de 2 mois'],
  ['Expansion', 'Un client reste sur le même produit et son ARR augmente.'], ['MRR', 'Revenu mensuel récurrent'],
  ['Réactivation', 'Un client parti par le passé qui a de nouveau un ARR.']];
(async () => {
  const crees = [];
  for (const [term, definition] of termes) crees.push(await mb.api('POST', '/glossary', { term, definition }));
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1191, hauteur: 760 });
    await page.goto(mb.url('/reference/glossary')); await mb.attendre(page, 1500);
    await page.evaluate(() => { for (const el of document.querySelectorAll('[data-testid="sidebar-collection-link-root"]')) {
      if (!['Nos analyses', 'Votre collection personnelle', 'Examples'].includes(el.innerText.trim())) (el.closest('li') || el).style.display = 'none'; } });
    await page.mouse.move(1185, 755); await page.waitForTimeout(400);
    const bar = await page.getByTestId('app-bar').boundingBox();
    await mb.capturer(page, { x: 0, y: bar.height, width: 1191, height: 677 }, LOC);
    console.log(mb.comparer(LOC));
    await fermer();
  } finally { for (const t of crees) await mb.api('DELETE', `/glossary/${t.id}`).catch(e => console.log('suppr', e.message)); }
})().catch(e => { console.error(e); process.exit(1); });
