// Page d'accueil d'un utilisateur neuf (suggestions de radiographies) ; on masque dans la barre latérale les collections des autres agents
const mb = require('../../mb.js'); const utilisateur = require('./utilisateur.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/home-page.png';
(async () => {
  const { sessionId } = await utilisateur();
  const { page, fermer } = await mb.ouvrir({ largeur: 1487, hauteur: 779, sessionId });
  await page.goto(mb.url('/'));
  await mb.attendre(page, 2500);
  await page.evaluate(() => {
    const garder = ['Nos analyses', 'Votre collection personnelle', 'Examples'];
    document.querySelectorAll('[data-testid="sidebar-collection-link-root"] , a[href^="/collection/"]').forEach(a => {
      const t = a.textContent.trim(); if (!garder.some(g => t.startsWith(g))) { const li = a.closest('li') || a; li.style.display = 'none'; }
    });
  });
  await page.waitForTimeout(300);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
