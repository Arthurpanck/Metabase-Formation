/**
 * Refonte L2 « Graphiques trompeurs » : passage AJOUTÉ dans l'interface réelle (Metabase 0.65.8 fr), inséré après les
 * remèdes (source 484,6 s) : retirer / remettre le second axe Y, puis régler une série (type d'affichage, couleur, axe).
 * t = instant dans ce passage (0 = première image), calé sur les mots de la voix (script_fr.json, travail/l2/tromp/mots.json).
 * Départ : question « Commandes et chiffre d'affaires par mois » (preparer_donnees.py), courbes, second axe automatique.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep } = M;
  const P = () => M.page;
  const T = require('./minutage.json');
  const ids = require('./ids.json');
  const panneau = () => P().locator('[data-testid="chartsettings-sidebar"], [class*="ChartSettings"]').first();
  const interrupteur = () => P().getByRole('switch', { name: 'Séparer l’axe des ordonnées si nécessaire' });
  /** bascule visuelle (l'input « switch » est masqué) : au bout de la ligne de son libellé */
  const posBascule = async () => { const b = await P().getByText('Séparer l’axe des ordonnées si nécessaire', { exact: true }).boundingBox(); return { x: 360, y: b.y + b.height / 2 }; };
  const popSerie = () => P().locator('[role=dialog], [data-position]').filter({ hasText: 'Type d’affichage' }).last();
  /** position (CSS) d'une graduation de l'axe Y : côté 'gauche' ou 'droite' */
  const graduation = (texte, cote) => P().evaluate(([texte, cote]) => {
    const ts = [...document.querySelectorAll('svg text')].filter(e => e.textContent.trim() === texte);
    ts.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const e = cote === 'droite' ? ts[ts.length - 1] : ts[0]; if (!e) throw new Error('graduation absente ' + texte);
    const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 + 14 };
  }, [texte, cote]);
  /** point (CSS) d'une courbe : n-ième point (cercle) de la série d'indice s */
  const pointSerie = (n) => P().evaluate((n) => {
    const ps = [...document.querySelectorAll('svg path')].filter(p => p.getAttribute('d') && p.getAttribute('fill') === '#509EE3' || p.getAttribute('stroke') === '#509EE3');
    const r = ps.map(p => p.getBoundingClientRect()).filter(b => b.width > 2 && b.width < 20);
    r.sort((a, b) => a.left - b.left); const b = r[Math.min(n, r.length - 1)] || { left: 900, top: 700, width: 0, height: 0 };
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 - 18 };
  }, n);
  async function defilerPanneau(t, cible, dur = 0.5) {
    await at(t); anchor(t);
    await cible.evaluate(async (el, dur) => {
      let s = el.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
      if (!s) return; const b = el.getBoundingClientRect(), sb = s.getBoundingClientRect();
      const dy = b.top - sb.top - sb.height * 0.45, y0 = s.scrollTop, t0 = performance.now();
      await new Promise(r => { const f = now => { const p = Math.min(1, (now - t0) / (dur * 1000)); s.scrollTop = y0 + dy * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    }, M.DEBUG ? 0.05 : dur);
    await sleep(150); anchor(t + dur);
  }

  return {
    async axes() {
      const page = P();
      await page.goto(M.cfg.base + '/question/' + ids.question);
      await page.getByText('Somme de Total', { exact: true }).first().waitFor({ timeout: 30000 });
      await page.locator('svg text').filter({ hasText: '50,000' }).first().waitFor({ timeout: 30000 });
      await M.moveTo(1000, 790, 0.05);
      await sleep(1200);
      M.recaler(0); anchor(0);
      await shot('depart');
      // le second axe : graduations de droite, puis de gauche
      await hoverAt(T.axe_droit, null, { xy: await graduation('50,000', 'droite'), dur: 1.0 });
      await hoverAt(T.axe_gauche, null, { xy: await graduation('500', 'gauche'), dur: 1.0 });
      await shot('axes_survoles');
      // réglages > Axes > « Séparer l'axe des ordonnées si nécessaire »
      await clickAt(T.engrenage, page.getByTestId('viz-settings-button'), { dur: 0.8 });
      await page.getByRole('tab', { name: 'Axes' }).waitFor({ timeout: 15000 });
      anchor(T.engrenage + 0.3);
      await clickAt(T.onglet_axes, page.getByRole('tab', { name: 'Axes' }), { dur: 0.6 });
      await interrupteur().waitFor({ timeout: 10000 });
      await defilerPanneau(T.defile_axes, interrupteur());
      await shot('interrupteur');
      await clickAt(T.couper_axe, null, { xy: await posBascule(), dur: 0.6 });
      await page.locator('svg text').filter({ hasText: '50,000' }).first().waitFor({ timeout: 10000 }).catch(() => {});
      await sleep(400); anchor(T.couper_axe + 0.5);
      await shot('axe_unique');
      await hoverAt(T.ecrase, null, { xy: await pointSerie(5), dur: 0.9 });
      await shot('ecrase');
      await clickAt(T.remettre_axe, null, { xy: await posBascule(), dur: 0.9 });
      await sleep(400); anchor(T.remettre_axe + 0.5);
      await shot('deux_axes');
      // réglages d'une série : Données > … de « Nombre »
      await clickAt(T.onglet_donnees, page.getByRole('tab', { name: 'Données' }), { dur: 0.7 });
      const ligne = page.getByText('Nombre', { exact: true }).first().locator('xpath=ancestor::*[.//*[@aria-label="ellipsis icon"]][1]');
      await clickAt(T.trois_points, ligne.getByLabel('ellipsis icon'), { dur: 0.7 });
      await page.getByText('Type d’affichage', { exact: true }).waitFor({ timeout: 10000 });
      anchor(T.trois_points + 0.3);
      await shot('serie');
      await clickAt(T.barres, page.getByRole('button', { name: 'bar icon' }).last(), { dur: 0.7 });
      await sleep(500); anchor(T.barres + 0.5);
      await shot('barres');
      // couleur : pastille en haut du menu de la série
      await clickAt(T.pastille, page.getByRole('button', { name: '#509EE3' }).last(), { dur: 0.6 });
      await sleep(400);
      const choix = page.locator('[aria-label^="#"]').filter({ visible: true });
      const n = await choix.count(); M.log('couleurs proposées', n);
      let orange = null;
      for (let i = 0; i < n; i++) { const a = await choix.nth(i).getAttribute('aria-label'); if (/^#F9|^#F2A|^#EF8C|^#F7C/i.test(a)) { orange = choix.nth(i); break; } }
      await clickAt(T.couleur, orange || choix.nth(Math.min(5, n - 1)), { dur: 0.6 });
      await sleep(400); anchor(T.couleur + 0.4);
      await page.keyboard.press('Escape').catch(() => {});   // ferme la palette, garde le menu de la série
      await sleep(300);
      await shot('couleur');
      // position de l'axe (bas du menu de la série)
      if (!(await M.vis(page.getByText('Type d’affichage', { exact: true })))) {
        await clickAt(T.couleur + 0.6, ligne.getByLabel('ellipsis icon'), { dur: 0.3 });
        await page.getByText('Type d’affichage', { exact: true }).waitFor({ timeout: 10000 });
      }
      const pos = page.getByText('Position de l’axe des ordonnées', { exact: true });
      await defilerPanneau(T.defile_serie, pos);
      const btn = (nom) => pos.locator('xpath=following::button[normalize-space()="' + nom + '"][1]');
      await hoverAt(T.gauche, btn('Gauche'), { dur: 0.6 });
      await hoverAt(T.droite, btn('Droite'), { dur: 0.5 });
      await hoverAt(T.auto, btn('Auto'), { dur: 0.5 });
      await shot('position');
      // fermer le menu (clic dans le vide du panneau) puis regarder le graphique
      await clickAt(T.fermer, null, { xy: { x: 200, y: 640 }, dur: 0.6 });
      await sleep(400);
      await hoverAt(T.regard, null, { xy: { x: 1040, y: 560 }, dur: 1.0 });
      await shot('fin');
      await at(T.fin); anchor(T.fin);
    },
  };
};
