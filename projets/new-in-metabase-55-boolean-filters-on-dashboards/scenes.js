/**
 * Scénario de « New in Metabase 55: Boolean filters on dashboards » (033), rejoué dans Metabase 0.65.6.3 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s, ±0,12 s).
 * Départ : « Tableau de bord secret » (preparer_donnees.py), 4 cartes sur Accounts, aucun filtre ; le filtre booléen
 * « Abonnement actif » est créé ici, puis utilisé (Faux, effacer, Vrai).
 * Fenêtre de l'original : x 222-1697, y 116-963 du cadre 1920 → CSS = (px - 222, py - 116) × 1380 / 1475.
 * 0-10,5 s : carte titre (montage.cartes) à la place de la face cam plein cadre ; 43,3 s → 46,6 : l'écran reste (la face cam
 * de l'original n'est pas reproduite), puis volet bleu et carte de fin (cartes.py).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep } = M;
  const P = () => M.page;
  const css = (px, py) => ({ x: Math.round((px - 222) * 1380 / 1475), y: Math.round((py - 116) * 1380 / 1475) });
  const carte = (nom) => P().getByTestId('dashcard').filter({ hasText: nom }).first();
  const visible = (loc) => loc.filter({ visible: true }).last();
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  // attend la fin des rechargements des cartes (anneau redessiné)
  const charge = async (total) => {
    await carte('Abonnements actifs').getByText(total, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await P().waitForFunction(() => ![...document.querySelectorAll('[data-testid="dashcard"]')]
      .some(c => c.querySelector('[data-testid="loading-indicator"], .LoadingSpinner')), null, { timeout: 15000 }).catch(() => {});
    await peint();
  };
  const REPOS = { x: 188, y: 300 };   // curseur au repos dans la carte de l'anneau, au-dessus de la légende (497,470 de l'original)

  return {
    async tableau() {
      const page = P();
      await charge('2,495');
      await carte('Comptes par pays').locator('svg path').first().waitFor({ timeout: 20000 });
      await moveTo(css(1555, 410).x, css(1555, 410).y, 0.05);   // à droite de la carte Source, comme l'original
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('depart');

      // 12,0 → 12,4 : crayon « Modifier le tableau de bord »
      const crayon = page.getByLabel(/Modifier le tableau de bord/).first();
      await hoverAt(12.0, crayon, { dur: 0.5 });
      await clickAt(12.4, crayon, { dur: 0.1 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor();
      await peint(); anchor(12.55); await shot('edition');

      // 13,0 → 13,1 : entonnoir « Ajouter un filtre ou un paramètre » ; menu des types
      const entonnoir = page.getByLabel('Ajouter un filtre ou un paramètre').filter({ visible: true }).first();
      await hoverAt(13.0, entonnoir, { dur: 0.55 });   // part dès le clic : pas d'infobulle « Ajouter un titre ou du texte » (QA)
      await clickAt(13.1, entonnoir, { dur: 0.1 });
      const bool = visible(page.getByText(/^Booléen$/));
      await bool.waitFor(); await peint(); anchor(13.25); await shot('menu_types');

      // 14,0 survol de « Booléen » (temps d'arrêt), clic 15,9 ; panneau des réglages du filtre à 16,02
      await hoverAt(14.0, bool, { dur: 0.6 });
      await shot('survol_booleen');
      await clickAt(15.9, bool, { dur: 0.1 });
      await page.getByText('Type de filtre ou de paramètre').filter({ visible: true }).first().waitFor();
      await peint(); anchor(16.02); await shot('parametres');

      // 17,4 : « Sélectionner… » de la carte « Abonnements actifs » ; 17,95 → 19,1 : « Active Subscription »
      const sel = carte('Abonnements actifs').getByText(/^Sélectionner(…|\.\.\.)$/).first();
      await hoverAt(17.0, sel, { dur: 0.5 });
      await clickAt(17.4, sel, { dur: 0.1 });
      const col = page.getByRole('dialog').filter({ visible: true }).last().getByText('Active Subscription', { exact: true }).first();
      await col.waitFor(); await peint(); anchor(17.5); await shot('colonnes');
      await hoverAt(17.95, col, { dur: 0.4 });
      await clickAt(19.1, col, { dur: 0.1 });
      const auto = page.getByRole('button', { name: 'Connexion automatique' });
      await auto.waitFor(); await peint(); anchor(19.25); await shot('relie');

      // 19,75 → 19,95 : « Connexion automatique »
      await hoverAt(19.75, auto, { dur: 0.45 });
      await clickAt(19.95, auto, { dur: 0.1 });
      await page.getByText(/connecté automatiquement à toutes les questions/).waitFor();
      await peint(); anchor(20.25); await shot('auto');

      // 21,0 → 21,1 : champ « Libellé » ; 21,6 → 22,2 : saisie
      const lib = page.getByLabel('Libellé').filter({ visible: true }).first();
      await hoverAt(21.0, lib, { dur: 0.6 });
      await clickAt(21.1, lib, { dur: 0.1 });
      await page.keyboard.press('Control+A');
      await at(21.6); anchor(21.6);
      const mot = 'Abonnement actif';
      for (let i = 0; i < mot.length; i++) { await at(21.6 + i * 0.6 / (mot.length - 1)); await page.keyboard.type(mot[i]); }
      anchor(22.2); await shot('libelle');
      await hoverAt(22.6, null, { xy: { x: 1240, y: 200 }, dur: 0.4 });   // la flèche s'écarte du champ (22,25)

      // 23,5 → 23,8 : « Sauvegarder »
      const sauver = page.getByRole('button', { name: 'Sauvegarder' }).first();
      await hoverAt(23.5, sauver, { dur: 0.7 });
      await clickAt(23.8, sauver, { dur: 0.1 });
      // le bouton Metabot apparaît sous le curseur (infobulle « Discuter avec Metabot ») : s'en écarter tout de suite (QA)
      await hoverAt(23.95, null, { xy: { x: 1300, y: 210 }, dur: 0.15 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ state: 'hidden' });
      const widget = page.getByRole('button', { name: /Abonnement actif/ }).filter({ visible: true }).first()
        .or(page.getByText('Abonnement actif', { exact: true }).filter({ visible: true }).first()).first();
      await widget.waitFor(); await charge('2,495'); anchor(24.0); await shot('sauvegarde');

      // 24,8 → 25,2 : widget ; 26,4 → 26,7 : « Faux » ; 27,5 → 27,6 : « Ajouter un filtre »
      await hoverAt(24.8, widget, { dur: 0.6 });
      await clickAt(25.2, widget, { dur: 0.1 });
      const faux = visible(page.getByRole('radio', { name: 'Faux' }).or(page.getByText(/^Faux$/)));
      await faux.waitFor(); await peint(); anchor(25.4); await shot('widget');
      await hoverAt(26.4, faux, { dur: 0.6 });
      await clickAt(26.7, faux, { dur: 0.1 });
      const ajouter = visible(page.getByRole('button', { name: /Ajouter un filtre|Mettre à jour le filtre/ }));
      await hoverAt(27.5, ajouter, { dur: 0.5 });
      await clickAt(27.6, ajouter, { dur: 0.1 });
      await hoverAt(27.9, null, { xy: REPOS, dur: 0.3 });   // quitter l'anneau avant qu'il se redessine (infobulle, QA)
      await charge('2,031'); anchor(27.95); await shot('faux');

      // 31,5 → 31,7 : croix « Effacer » ; 31,8 → 32,1 : widget ; 33,0 → 33,3 : « Ajouter un filtre » avec « Vrai » (coché par défaut)
      const effacer = page.getByRole('button', { name: 'Effacer' }).filter({ visible: true }).first()
        .or(page.getByLabel('Effacer').filter({ visible: true }).first()).first();
      await hoverAt(31.5, effacer, { dur: 0.7 });
      await clickAt(31.7, effacer, { dur: 0.1 });
      await charge('2,495'); anchor(32.0); await shot('efface');
      await clickAt(32.1, widget, { dur: 0.25 });
      const vrai = visible(page.getByRole('radio', { name: 'Vrai' }).or(page.getByText(/^Vrai$/)));
      await vrai.waitFor(); await peint(); anchor(32.2); await shot('widget2');
      await hoverAt(32.5, vrai, { dur: 0.3 });
      await hoverAt(32.8, faux, { dur: 0.3 });
      const ajouter2 = visible(page.getByRole('button', { name: /Ajouter un filtre|Mettre à jour le filtre/ }));
      await hoverAt(33.0, ajouter2, { dur: 0.2 });
      await clickAt(33.3, ajouter2, { dur: 0.1 });
      await hoverAt(33.6, null, { xy: REPOS, dur: 0.3 });   // idem
      await charge('464'); anchor(33.65); await shot('vrai');

      await at(46.6); anchor(46.6); await shot('fin');
    },
  };
};
