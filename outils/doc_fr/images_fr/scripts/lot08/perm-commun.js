// outils communs pour les captures de la page Autorisations (masque le bandeau « Obtenir des permissions avancées »)
module.exports.sansBandeau = async page => {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('div')) {
      if (el.children.length && /^Obtenir des permissions avancées/.test(el.innerText || '') && el.innerText.length < 300) {
        let c = el; while (c.parentElement && c.parentElement.innerText === c.innerText) c = c.parentElement;
        c.style.display = 'none'; break;
      }
    }
  });
  await page.waitForTimeout(300);
};
