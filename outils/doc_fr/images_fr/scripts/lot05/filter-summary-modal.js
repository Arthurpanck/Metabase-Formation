const { mb, adhoc, qSomme } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/filter-summary-modal.png';
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(adhoc(qSomme, 'bar'));
  await mb.attendre(page, 1500);
  await page.getByTestId('question-filter-header').click();
  await mb.attendre(page, 800);
  await page.getByRole('dialog').last().getByText('Synthèses').click();
  await mb.attendre(page, 600);
  const dl = await page.getByRole('dialog').last().boundingBox();
  const fb = await page.getByTestId('question-filter-header').boundingBox();
  await mb.capturer(page, { x: dl.x - 260, y: fb.y - 10, width: dl.width + 280, height: dl.y + dl.height + 12 - (fb.y - 10) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
