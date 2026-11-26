const { mb, LOT, carte, texte, titre, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/result.png';
const EDIT = 'result' === 'markdown';
(async () => {
  const img = EDIT ? 'https://www.metabase.com/images/posts/metabase-0.42/metabot.png' : mb.url('/app/assets/img/apple-touch-icon.png');
  const md = '# Cartes de texte\n\n## Elles sont bien pratiques\n\nLes cartes de texte prennent en charge le Markdown. Pour voir le texte mis en forme, cliquez simplement en dehors de la carte.\n\nVous pouvez même inclure des liens vers des images ou des GIF.\n\n![Metabot vous félicite.](' + img + ')';
  const c = await carte('Commandes par mois', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const d = await tableau('Tableau de bord élégant', [
    { row: 0, col: 0, x: 24, y: 1, vs: titre('Je suis un titre', { 'dashcard.background': false }) },
    { card_id: c.id, row: 1, col: 0, x: 15, y: 10 },
    { row: 1, col: 15, x: 9, y: 10, vs: texte(md) }], [], { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1130, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  if (EDIT) {
    await page.getByLabel('Modifier le tableau de bord').click();
    await page.waitForTimeout(800);
    const t = page.getByTestId('dashcard').nth(2);
    await t.click();
    await page.waitForTimeout(800);
    await t.hover();
    await page.waitForTimeout(500);
  }
  if (process.argv[2]) console.log(await page.evaluate(() => [...document.querySelectorAll('[data-testid=dashcard]')][2].querySelector('img') && JSON.stringify(document.querySelectorAll('[data-testid=dashcard]')[2].querySelector('img').getBoundingClientRect()) + ' ' + document.querySelectorAll('[data-testid=dashcard]')[2].querySelector('img').complete + ' ' + document.querySelectorAll('[data-testid=dashcard]')[2].querySelector('img').naturalWidth));
  const a = await page.getByTestId('dashcard').nth(0).boundingBox(), b = await page.getByTestId('dashcard').nth(2).boundingBox();
  const W = b.x + b.width - a.x + 24;
  await mb.capturer(page, { x: a.x - 10, y: a.y - 10, width: W, height: W * (EDIT ? 1082 / 2202 : 1100 / 2200) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
