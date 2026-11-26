// Écrans d'accueil de l'Exploration IA (+ Nouveau > Exploration IA = /question/ask) :
//   ai-input.png, ai-exploration.png, metabot.webp (Learn).
// Le titre de la page change à chaque chargement : on recharge jusqu'à obtenir l'équivalent du titre original.
// Le texte indicatif du champ (« Ask about your data. Type @ to mention items. ») n'est pas traduit dans Metabase v65.7.2 :
// on tape donc une question en français dans le champ, pour ne laisser aucun texte anglais.
const mb = require('../../mb.js');
const IMAGES = [
  { loc: 'docs/latest/getting-started/images/ai-input.png', titre: /apprendre/, question: 'Quel était le panier moyen le mois dernier ?', suggestions: false },
  { loc: 'docs/latest/ai/images/ai-exploration.png', titre: /explorer/, question: 'Quels produits se vendent le mieux ?', suggestions: true },
  { loc: 'cdn.metabase.com/learn/images/tour-of-metabase/metabot.webp', titre: /savoir|connaître/, question: 'Combien de commandes avons-nous reçues le mois dernier ?', suggestions: true },
];
const seul = process.argv[2];
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  for (const im of IMAGES) {
    if (seul && !im.loc.includes(seul)) continue;
    let titre = null;
    for (let k = 0; k < 25 && !titre; k++) {
      await page.goto(mb.url('/question/ask')); await mb.attendre(page, 1200);
      const t = await page.evaluate(() => [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && /\?\s*$/.test(e.textContent) && e.textContent.length < 50).map(e => e.textContent)[0]);
      console.log('titre :', t);
      if (t && im.titre.test(t)) titre = t;
    }
    if (!titre) { console.log('titre introuvable pour', im.loc); continue; }
    const ed = page.locator('[data-testid="metabot-chat-input"] [contenteditable="true"]');
    if (im.question) { await ed.click(); await page.keyboard.type(im.question); }
    else await page.locator('body').click({ position: { x: 5, y: 600 } }).catch(() => {});
    await page.waitForTimeout(600);
    const r = await page.evaluate(({ titre, sugg }) => {
      const h = [...document.querySelectorAll('main *')].find(e => e.children.length === 0 && e.textContent === titre);
      let carte = document.querySelector('[data-testid="metabot-send-message"]');
      while (carte && !carte.contains(document.querySelector('[data-testid="metabot-chat-input"]'))) carte = carte.parentElement;
      const rs = [h.getBoundingClientRect(), carte.getBoundingClientRect()];
      if (sugg) { const s = document.querySelector('[data-testid="metabot-prompt-suggestions"]'); if (s) rs.push(s.getBoundingClientRect()); }
      const x = Math.min(...rs.map(r => r.left)), y = Math.min(...rs.map(r => r.top));
      return { x, y, w: Math.max(...rs.map(r => r.right)) - x, h: Math.max(...rs.map(r => r.bottom)) - y };
    }, { titre, sugg: im.suggestions });
    const mx = im.suggestions ? 70 : 45, my = im.suggestions ? 50 : 40;
    await mb.capturer(page, { x: r.x - mx, y: r.y - my, width: r.w + 2 * mx, height: r.h + my + (im.suggestions ? 22 : my) }, im.loc);
    console.log(im.loc, mb.comparer(im.loc));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
