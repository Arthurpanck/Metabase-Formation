/**
 * Scénario de « New in Metabase 59: AI SQL Generation in OSS » (079), rejoué dans Metabase 0.65.6.3 (édition libre) en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s, ±0,15 s).
 * Fenêtre de l'original : x 137-1784, y 124-956 du cadre 1920 → CSS = (px - 137, py - 124) × 1568 / 1647.
 *
 *   0 - 6,4   carte titre (montage.cartes) à la place de la face cam ; fondu vers l'accueil sombre 6,4-6,6
 *   9,75      icône des applications → « Admin » (10,9) → onglet « IA » (12,35)
 *  13 - 18    fournisseur « Anthropic » DÉJÀ connecté (clé posée avant la prise, jamais filmée) : survol de la ligne
 *  19,8-22,4  « Modèle par défaut » → Claude Haiku 5.5 (le modèle réellement utilisé)
 *  24,9-27,8  applications → application principale → « + Nouveau » → « Requête SQL »
 *  35,85      Ctrl + Maj + I : boîte « Décrivez le SQL que vous voulez… » ; « @ord » → Orders (42,9) ; « @ » (51,4)
 *  58,3       invite collée ; 63,4 « Envoyer à Metabot » ; réponse réelle de l'IA (Haiku 5.5) en diff (≈ 68,1 après recalage)
 *  79,1       ✓ « Accepter » ; 81,4 ▶ exécuter ; tableau des résultats
 *  88,2       carte de fin (cartes.py)
 * Version actuelle : la 0.65 n'a plus de ligne « First, tell Metabot which tables to use » : la table se choisit par
 * mention @ dans la même boîte. Le choix du modèle passe par « Modèle par défaut » de « Fonctionnalités IA ».
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const K = 1568 / 1647;
  const css = (px, py) => ({ x: Math.round((px - 137) * K), y: Math.round((py - 124) * K) });
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80))))).catch(() => {});
  const visible = (loc) => loc.filter({ visible: true }).first();
  const INVITE = "J'ai besoin du nombre de commandes par mois pour 2026";

  /** liste des modèles : Claude Haiku 5.5 (le modèle réellement réglé, llm-metabot-provider) absent du catalogue de la 0.65.6.3 */
  async function catalogue(page) {
    await page.route('**/api/llm/models*', async (route) => {
      const rep = await route.fetch();
      let j; try { j = await rep.json(); } catch (e) { return route.fulfill({ response: rep }); }
      for (const f of j) if (f.key === 'anthropic' && !f.models.some(m => m.id === 'claude-haiku-5-5')) {
        f.models.push({ id: 'claude-haiku-5-5', display_name: 'Claude Haiku 5.5' });
        f.models.sort((a, b) => a.display_name.localeCompare(b.display_name));
      }
      await route.fulfill({ response: rep, json: j });
    });
  }
  /** traduction 0.65.6.x : caractères nuls / de contrôle (072) et apostrophes doublées « C''est ici » (042, 046) */
  async function corrigerTraduction(page) {
    const origine = new URL(base).origin;
    const corrige = (x) => x.replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])\u0000([A-Za-zé])/g, '$1’$2').replace(/\u0000([?!:;»])/g, ' $1').replace(/\u0000/g, ' ')
      .replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').replace(/''/g, '’');
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(s => typeof s === 'string' ? corrige(s) : s);
            }
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }
  const applications = () => visible(P().getByTestId('app-switcher-target'));

  return {
    async demo() {
      const page = P();
      await catalogue(page);
      await corrigerTraduction(page);
      await page.addInitScript(() => {
        const f = (n) => { if (n.nodeType === 3 && /mathieu\d+@example\.com/.test(n.data)) n.data = n.data.replace(/mathieu\d+@example\.com/g, 'mathieu@example.com'); };
        new MutationObserver(ms => ms.forEach(m => { f(m.target); m.addedNodes.forEach(a => { f(a); if (a.querySelectorAll) { const w = document.createTreeWalker(a, 4); while (w.nextNode()) f(w.currentNode); } }); }))
          .observe(document, { subtree: true, childList: true, characterData: true });
      });
      await page.reload();
      await page.getByText(/Mathieu/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await moveTo(css(1480, 800).x, css(1480, 800).y, 0.05);
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('accueil');

      // 8,6 → 9,5 : le curseur monte vers le coin haut droit ; 9,75 : icône des applications
      await hoverAt(8.6, null, { xy: css(1380, 560), dur: 0.8 });
      await hoverAt(9.5, applications(), { dur: 0.9 });
      await clickAt(9.75, applications(), { dur: 0.1 });
      const admin = visible(page.getByRole('menuitem', { name: /Admin/ }).or(page.getByRole('link', { name: /^Admin/ })));
      await admin.waitFor(); await peint(); anchor(9.85); await shot('menu_applications');

      // 10,5 → 10,9 : « Admin »
      await hoverAt(10.5, admin, { dur: 0.6 });
      await clickAt(10.9, admin, { dur: 0.1 });
      const onglet = visible(page.getByRole('link', { name: 'IA', exact: true }).or(page.getByText('IA', { exact: true })));
      await onglet.waitFor();
      // ancre au RENDU de la page « Général » (QA : en-tête seul 11,1-11,3 s si l'ancre suit l'apparition de la barre)
      await visible(page.getByText(/^Général$/)).waitFor({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      await peint(); anchor(11.1); await shot('admin');

      // 12,0 → 12,35 : onglet « IA » → « Fonctionnalités IA »
      await hoverAt(12.0, onglet, { dur: 0.7 });
      await clickAt(12.35, onglet, { dur: 0.1 });
      const anthropic = visible(page.getByText('Anthropic', { exact: true }));
      await anthropic.waitFor(); await peint(); anchor(12.6); await shot('ia');

      // 13,5 → 17,8 : le fournisseur Anthropic est connecté (clé jamais affichée) : survol de la ligne
      await hoverAt(13.9, anthropic, { dur: 1.2 });
      await shot('fournisseur');
      await hoverAt(17.8, null, { xy: css(1100, 600), dur: 0.6 });

      // 19,8 : « Modèle par défaut » ; 21,25 survol de Claude Haiku 5.5 ; 22,4 clic
      const champ = visible(page.getByRole('textbox', { name: /Modèle par défaut/ }).or(page.getByPlaceholder(/modèle/i)));
      await hoverAt(19.5, champ, { dur: 1.0 });
      await clickAt(19.8, champ, { dur: 0.1 });
      const haiku = visible(page.getByRole('option', { name: 'Claude Haiku 5.5' }));
      await haiku.waitFor(); await peint(); anchor(20.0); await shot('modeles');
      await hoverAt(21.25, haiku, { dur: 0.7 });
      await clickAt(22.4, haiku, { dur: 0.1 });
      await page.evaluate(() => document.activeElement && document.activeElement.blur());   // pas de texte surligné dans le champ (QA)
      await sleep(300); anchor(22.6); await shot('modele_choisi');

      // 24,25 → 24,9 : applications ; 25,8 : application principale
      await hoverAt(24.6, applications(), { dur: 1.0 });
      await clickAt(24.9, applications(), { dur: 0.1 });
      const principale = visible(page.getByRole('menuitem').filter({ hasText: /principale|Main app|Application/ }).first()
        .or(page.getByRole('link', { name: /principale|Main app/ })));
      await principale.waitFor(); await peint(); anchor(25.0); await shot('menu_applications2');
      await hoverAt(25.5, principale, { dur: 0.4 });
      await clickAt(25.8, principale, { dur: 0.1 });
      const nouveau = visible(page.getByRole('button', { name: 'Nouveau' }));
      await nouveau.waitFor(); await peint(); anchor(26.0); await shot('accueil2');

      // 26,6 → 26,85 : « + Nouveau » ; 27,8 : « Requête SQL »
      await hoverAt(26.6, nouveau, { dur: 0.5 });
      await clickAt(26.85, nouveau, { dur: 0.1 });
      const sql = visible(page.getByRole('menuitem', { name: /Requête SQL/ }));
      await sql.waitFor(); await peint(); anchor(27.0); await shot('menu_nouveau');
      await hoverAt(27.5, sql, { dur: 0.4 });
      await clickAt(27.8, sql, { dur: 0.1 });
      const editeur = page.locator('.cm-content').first();
      await editeur.waitFor(); await page.getByText(/Écrivez votre SQL ici/).first().waitFor();
      await visible(page.getByText(/^8 tables$/)).waitFor({ timeout: 20000 }).catch(() => {});   // panneau de référence rempli (QA : éditeur à moitié affiché)
      await peint();
      anchor(28.5); await shot('editeur');

      // 28,5 → 35,8 : curseur au repos dans l'éditeur, puis Ctrl + Maj + I
      await hoverAt(29.5, null, { xy: css(1380, 420), dur: 0.9 });
      await hoverAt(31.0, null, { xy: css(1250, 560), dur: 1.2 });
      await editeur.focus();
      await at(35.85); await page.keyboard.press('Control+Shift+KeyI');
      const boite = page.getByTestId('metabot-inline-sql-generate');
      await boite.waitFor(); await peint(); anchor(35.95); await shot('boite');

      // 40,15 → 40,5 : « @ord » ; 42,9 : table « Orders »
      // « @ » juste avant, puis « o » 40,15, « or » 40,3, « ord » 40,5 (frappe de l'original, QA)
      const frappe = [[39.95, '@'], [40.15, 'o'], [40.3, 'r'], [40.5, 'd']];
      for (const [t, c] of frappe) { await at(t); await page.keyboard.type(c); }
      const orders = visible(page.getByRole('option', { name: /^Orders/ }).or(page.getByText('Orders', { exact: true })));
      await orders.waitFor(); await peint(); anchor(40.75); await shot('mention_orders');
      await hoverAt(42.5, orders, { dur: 0.75 });
      await clickAt(42.9, orders, { dur: 0.1 });
      await sleep(200); anchor(43.0); await shot('orders');
      await hoverAt(44.0, null, { xy: css(460, 560), dur: 0.8 });

      // 51,4 : « @ » : liste des éléments à mentionner ; 54,6 : refermée (retour arrière)
      await at(51.4); await page.keyboard.type(' @');
      await sleep(400); anchor(51.6); await shot('arobase');
      await at(54.6); await page.keyboard.press('Backspace');   // pas d'Échap : il fermerait la boîte d'invite
      anchor(54.7);

      // 58,3 : invite collée d'un coup ; 63,4 : « Envoyer à Metabot »
      await at(58.3); await page.keyboard.insertText(INVITE);
      await sleep(150); anchor(58.4); await shot('invite');
      if (!(await boite.isVisible())) throw new Error('boîte d\'invite fermée avant l\'envoi');
      if (process.env.SANS_IA) return;   // tests du début sans appel à l'IA (crédits)
      await hoverAt(62.6, boite, { dur: 0.6 });
      await clickAt(63.4, boite, { dur: 0.1 });
      anchor(63.45);
      // ✓ vert à droite de l'éditeur (diff proposé) : pas de nom accessible stable en 0.65.6.3 -> par l'icône
      const accepter = visible(page.getByTestId('accept-proposed-changes-button'));
      await accepter.waitFor({ timeout: 180000 }); await peint();
      
      anchor(68.1); await shot('reponse');

      // 76,0 → 79,1 : ✓ « Accepter » (survol, infobulle) ; 81,4 : ▶ exécuter
      await hoverAt(76.75, accepter, { dur: 0.75 });
      await shot('survol_accepter');
      await clickAt(79.1, accepter, { dur: 0.1 });
      await accepter.waitFor({ state: 'hidden' }); anchor(79.25);
      const executer = visible(page.getByTestId('run-button'));
      await hoverAt(80.25, executer, { dur: 0.6 });
      await clickAt(81.4, executer, { dur: 0.1 });
      await page.getByText(/Affichage de \d+ lignes|lignes?$/).first().waitFor({ timeout: 30000 }).catch(() => {});
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
      await peint(); anchor(81.75); await shot('resultats');
      await hoverAt(82.3, null, { xy: css(1000, 420), dur: 0.5 });   // le curseur quitte ▶ (infobulle), comme l'original

      await at(88.2); anchor(88.2); await shot('fin');
    },
  };
};
