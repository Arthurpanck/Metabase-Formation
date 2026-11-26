const { mb, carte, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/join-step.png';
(async () => {
  const card = await carte('Commandes et personnes', 'table', { 'source-table': 2, joins: [
    { alias: 'People - User', 'source-table': 1, condition: ['=', ['field', 11, null], ['field', 4, { 'join-alias': 'People - User' }]], fields: 'all', strategy: 'left-join' }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const j = page.getByTestId('step-join-0-0');
  await j.getByLabel(/jointure/i).first().click().catch(async () => { await j.locator('button').nth(0).click(); });
  await page.mouse.move(1050, 880); await page.waitForTimeout(900);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const a = await page.getByTestId('step-data-0-0').boundingBox();
  const b = await j.boundingBox();
  const m = await page.getByRole('listbox').or(page.getByRole('menu')).or(page.getByRole('dialog')).last().boundingBox();
  console.log(m);
  const u = union(a, b, m); u.height += 30;
  await mb.capturer(page, pad(u, 14), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
