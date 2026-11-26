const { mb, carte, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/join-with-custom-expression.png';
(async () => {
  const card = await carte('Note moyenne jointe aux avis', 'table', { 'source-query': { 'source-table': 4, aggregation: [['avg', ['field', 19, null]]] },
    joins: [{ alias: 'Reviews', 'source-table': 4, condition: ['=', ['field', 'avg', { 'base-type': 'type/Float' }], ['field', 19, { 'join-alias': 'Reviews' }]], fields: 'all', strategy: 'left-join' }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 1100 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const cond = page.getByTestId('join-condition-0');
  for (const cote of ['lhs', 'rhs']) {
    const btns = cond.locator('button, [role=button]');
    console.log(await btns.allTextContents());
    await (cote === 'lhs' ? cond.getByText('Moyenne de Rating').first() : cond.getByText('Rating').last()).click();
    await page.waitForTimeout(700);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + cote + '.png' });
    await page.getByRole('dialog').last().getByText('Expression personnalisée').click();
    await page.waitForTimeout(600);
    await page.keyboard.press('Control+A'); await page.keyboard.type('1'); await page.waitForTimeout(600);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + cote + '2.png' });
    await page.getByRole('button', { name: /Terminé|Mettre à jour/ }).click();
    await page.waitForTimeout(800);
  }
  await page.mouse.move(1080, 1080);
  for (const id of ['step-summarize-0-0', 'step-join-1-0']) { await page.getByTestId(id).getByTestId('step-preview-button').click(); await mb.attendre(page, 1200); }
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + 'fin.png', fullPage: true });
  const a = await page.getByTestId('step-data-0-0').boundingBox();
  await mb.capturer(page, { x: a.x - 25, y: a.y - 20, width: a.width + 50, height: (a.width + 50) * 0.84 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
