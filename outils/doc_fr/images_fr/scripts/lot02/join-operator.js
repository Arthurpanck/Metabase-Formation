const { mb, carte, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/join-operator.png';
(async () => {
  const card = await carte('Produits et commandes', 'table', { 'source-table': 3, joins: [
    { alias: 'Orders', 'source-table': 2, condition: ['>=', ['field', 44, null], ['field', 10, { 'join-alias': 'Orders' }]], fields: 'all', strategy: 'left-join' }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const j = page.getByTestId('step-join-0-0');
  await j.getByTestId('join-condition-0').getByText('>=', { exact: false }).or(j.getByTestId('join-condition-0').getByText('≥')).first().click();
  await page.mouse.move(1050, 880); await page.waitForTimeout(900);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const b = await j.boundingBox();
  const m = await page.getByRole('listbox').or(page.getByRole('menu')).or(page.getByRole('dialog')).last().boundingBox();
  console.log(b, m);
  const u = union(b, m);
  await mb.capturer(page, pad(u, 14), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
