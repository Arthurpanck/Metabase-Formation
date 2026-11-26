const { mb, carte, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/summarize-step.png';
(async () => {
  const card = await carte('Taxe rapportée au sous-total par mois', 'table', { 'source-table': 2,
    aggregation: [['aggregation-options', ['/', ['sum', ['field', 6, null]], ['sum', ['field', 10, null]]], { name: 'Taxe sur sous-total', 'display-name': 'Taxe sur sous-total' }]],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const s = page.getByTestId('step-summarize-0-0');
  await s.getByText('Taxe sur sous-total').click();
  await page.mouse.move(1080, 880); await page.waitForTimeout(1000);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const btn = await page.getByRole('button', { name: /Mettre à jour|Terminé/ }).boundingBox();
  const sb = await s.boundingBox();
  const lab = await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: sb.x - 20, y: lab.y - 15, width: Math.max(btn.x + btn.width + 30, sb.x + sb.width * 0.82) - (sb.x - 20), height: btn.y + btn.height + 30 - (lab.y - 15) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
