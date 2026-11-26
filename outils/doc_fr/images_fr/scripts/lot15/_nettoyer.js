// Masque dans la page le contenu créé par les AUTRES agents (collections de la barre latérale, tuiles de l'accueil),
// pour montrer une instance « propre » comme dans l'original. Ne touche pas aux données.
const mb = require('../../mb.js');
module.exports = async function nettoyer(page, { garderCollections = ['Nos analyses', 'Votre collection personnelle', 'Examples'], garderTuiles = ['Aperçu e-commerce', 'Astuces Metabase'] } = {}) {
  const cols = await mb.api('GET', '/collection');
  const autres = cols.map(c => c.name).filter(n => !garderCollections.includes(n));
  autres.push('Collections personnelles des autres utilisateurs');
  await page.evaluate(({ autres, garderTuiles }) => {
    const nav = document.querySelector('[data-testid="main-navbar-root"]') || document.querySelector('nav');
    if (nav) for (const a of nav.querySelectorAll('a, [role="treeitem"], li')) {
      const t = (a.innerText || '').trim();
      if (autres.some(n => t === n || t.startsWith(n.slice(0, 30)))) (a.closest('li') || a).style.display = 'none';
    }
    const main = document.querySelector('main');
    if (main) for (const a of main.querySelectorAll('a')) {
      const t = (a.innerText || '').trim();
      if (t && a.getBoundingClientRect().height < 120 && a.closest('main') && a.querySelector('svg') && !garderTuiles.some(g => t.startsWith(g))) a.style.display = 'none';
    }
  }, { autres, garderTuiles });
  await page.waitForTimeout(300);
};
