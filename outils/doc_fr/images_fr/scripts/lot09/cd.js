// Comportement au clic sur la carte Orders d'Orders Overview. usage: node cd.js <dash> <etape: icone|colonnes|productid> <LOC>
const mb = require('../../mb.js'); const edition = require('./edition.js');
const [dash, etape, LOC] = process.argv.slice(2);
const B = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/';
(async () => {
  const o = await edition(dash, { largeur: 1480, hauteur: 760 });
  const carte = o.carte('Orders');
  await carte.hover(); await o.page.waitForTimeout(400);
  const ic = carte.locator('[aria-label="Comportement au clic"]');
  if (etape === 'icone') {
    await ic.hover(); await o.page.waitForTimeout(800);
    const b = await ic.boundingBox();
    await mb.capturer(o.page, { x: b.x + b.width / 2 - 350, y: b.y - 60, width: 531, height: 340 }, B + LOC);
  } else {
    await ic.click(); await mb.attendre(o.page, 1000);
    const sb = o.page.getByTestId('click-behavior-sidebar');
    if (etape === 'colonnes') {
      await mb.capturer(o.page, null, B + LOC);
    } else {
      await sb.getByText('Product ID', { exact: true }).first().click(); await o.page.waitForTimeout(900);
      if (etape === 'lien') {
        await sb.getByText(/destination personnalisée/).first().click(); await o.page.waitForTimeout(600);
        await sb.getByText('Tableau de bord', { exact: true }).click(); await o.page.waitForTimeout(1200);
        const dlg = o.page.getByRole('dialog');
        await o.page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/probe.png' });
        await dlg.getByText('Visite et tableaux de bord (lot 9)').first().click(); await o.page.waitForTimeout(1000);
        await dlg.getByText('Product Detail', { exact: true }).first().click(); await o.page.waitForTimeout(1200);
      }
      const s = await sb.boundingBox();
      const w = etape === 'lien' ? 629 : 592, hh = etape === 'lien' ? 555 : 317; await o.page.mouse.move(10, 700);
      await mb.capturer(o.page, { x: s.x + s.width - w, y: s.y - 4, width: w, height: hh }, B + LOC);
    }
  }
  console.log(mb.comparer(B + LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
