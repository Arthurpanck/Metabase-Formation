// Masque, dans la barre latérale, les collections créées par les autres agents (instance partagée).
module.exports = async function masquerCollections(page, garder = ['Nos analyses', 'Votre collection personnelle', 'Examples', 'Corbeille']) {
  await page.evaluate(garder => {
    const nav = document.querySelector('[data-testid="main-navbar-root"]') || document;
    for (const a of nav.querySelectorAll('a[href*="/collection/"]')) {
      const t = a.innerText.trim();
      if (!garder.includes(t)) { const item = a.closest('[role="treeitem"]') || a.closest('li') || a.parentElement; item.style.display = 'none'; }
    }
  }, garder);
  await page.waitForTimeout(300);
};
