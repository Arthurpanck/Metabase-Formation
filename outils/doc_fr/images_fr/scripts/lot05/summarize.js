const { mb, adhocNotebook, q295 } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/summarize.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 1000 });
  await page.goto(adhocNotebook(q295));
  await mb.attendre(page);
  const step = page.getByTestId('step-summarize-0-0');
  await step.getByTestId('step-preview-button').click();
  await mb.attendre(page, 1000);
  const b = await step.boundingBox();
  await mb.capturer(page, { x: b.x - 32, y: b.y - 10, width: 823, height: 305 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
