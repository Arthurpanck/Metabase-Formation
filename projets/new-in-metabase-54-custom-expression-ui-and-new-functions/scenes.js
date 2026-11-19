/**
 * Scénario de « New in Metabase 54: Custom expression UI and new functions » (017), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Données : table « Abonnés » (Date, Abonnés) de la base PostgreSQL « Supabase de Matt » (preparer_donnees.py).
 * Départ : config.json > start = éditeur (notebook) d'une question neuve sur cette table.
 * Fenêtre de l'original : x 181-1739, y 120-949 du cadre 1920 → CSS = (px - 181, py - 120) × 1600 / 1558.
 */
/** Faute de la traduction Metabase 0.65.6.1 visible ici (aide de text() : « d''autres colonnes ») : apostrophes doublées
 *  corrigées à l'affichage (reprise de projets/how-to-use-dashboard-filters/scenes_c.js, PIÈGES v15). TRADUCTION_BRUTE=1 : sans. */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
            if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => x.replace(/''/g, "'"));
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const css = (px, py) => ({ x: Math.round((px - 181) * 1600 / 1558), y: Math.round((py - 120) * 1600 / 1558) });
  /** une touche (ou une lettre tapée) à l'instant t de l'original */
  async function touche(t, k) { await at(t); anchor(t); await P().keyboard.press(k); }
  async function lettre(t, c) { await at(t); anchor(t); await P().keyboard.type(c); }

  return {
    async editeur() {
      const page = P();
      if (process.env.TRADUCTION_BRUTE !== '1') { await corrigerTraduction(page, M.cfg.base); await page.reload(); }
      const btnCol = page.getByRole('button', { name: /Colonne personnalisée/ }).first();
      await btnCol.waitFor({ timeout: 30000 });
      await moveTo(css(795, 760).x, css(795, 760).y, 0.05);
      await sleep(500);
      M.recaler(0); anchor(0); await shot('depart');

      // 5,0-6,5 : « Colonne personnalisée »
      await hoverAt(5.75, btnCol, { dur: 0.75 });
      await clickAt(6.5, btnCol, { dur: 0.3 });
      const ed = page.locator('.cm-content').first();
      await ed.waitFor(); await shot('editeur_vide');
      await hoverAt(7.8, ed, { ox: 0.45, oy: 0.35, dur: 0.9 });   // l'original colle avec le curseur dans l'éditeur (QA)

      // 8,4 : collage du case() en une ligne
      await at(8.4); anchor(8.4);
      await page.keyboard.insertText('case([Abonnés] > 200,"Content", [Abonnés] < 10,"Triste")');
      await shot('colle');
      // 9,75-10,5 : sur le bouton de mise en forme automatique (infobulle « Auto-format »), clic à 13,1
      const nav = page.getByLabel('Navigateur de fonctions');
      const fmt = nav.locator('xpath=following-sibling::button[1]');
      await hoverAt(10.5, fmt, { dur: 0.75 }); await shot('auto_format');
      await clickAt(13.1, fmt, { dur: 0.1 }); await shot('multiligne');

      // 14,9-18,6 : curseur au centre ; 18,75 marge gauche, 19,0 tout sélectionner, 19,85 effacer
      await hoverAt(14.4, null, { xy: css(1000, 560), dur: 0.9 });   // quitte l'icône juste après le clic (QA)
      await clickAt(18.9, ed, { ox: 0.04, oy: 0.5, dur: 0.5 });   // remettre le focus dans l'éditeur
      await touche(19.0, 'Control+A');
      await touche(19.85, 'Backspace'); await shot('vide');

      // 23,25-25,85 : « Combiner des colonnes » → panneau → « Terminé »
      const comb = page.getByRole('button', { name: 'Combiner des colonnes' });
      await hoverAt(23.25, comb, { dur: 1.2 });
      await clickAt(23.6, comb, { dur: 0.1 });
      await page.getByText('Première colonne').waitFor(); await shot('combiner');
      await hoverAt(24.1, page.getByText(/^Séparé par/), { dur: 0.35 });
      await hoverAt(24.5, page.getByRole('button', { name: /^Date chevrondown/ }).last(), { dur: 0.35 });
      await hoverAt(25.1, page.getByRole('button', { name: /^Abonnés chevrondown/ }).last(), { dur: 0.4 });
      await clickAt(25.85, page.getByRole('button', { name: 'Terminé' }).last(), { dur: 0.6 });
      await page.getByText('concat', { exact: true }).first().waitFor(); await shot('concat');

      // 26-29 : repos ; 29,5 survol de « Navigateur de fonctions », clic 30,15
      await hoverAt(27.5, null, { xy: css(560, 700), dur: 1.0 });
      await hoverAt(29.5, nav, { dur: 0.6 }); await shot('nav_survol');
      await clickAt(30.15, nav, { dur: 0.1 });
      const cherche = page.getByPlaceholder('Rechercher des fonctions…');
      await cherche.waitFor(); await shot('navigateur');
      // liste des fonctions : le conteneur défilant qui suit le champ de recherche
      const sdate = page.getByText('date', { exact: true }).last();
      const d0 = await box(sdate);
      // 31,25-32,6 : défilement vers le bas dans la liste, retour en tête ~33,5
      await hoverAt(31.6, null, { xy: { x: d0.x + 40, y: d0.y + 60 }, dur: 0.4 });
      for (let i = 0; i < 6; i++) { await at(31.7 + i * 0.15); anchor(31.7 + i * 0.15); await page.mouse.wheel(0, 120); }
      await at(33.4); anchor(33.4);
      for (let i = 0; i < 8; i++) await page.mouse.wheel(0, -400);
      await sleep(150); anchor(33.6); await shot('defile_retour');

      // 35,25 survol de « date », flottement, puis 38,25 date, 40,0 integer, 40,75 text
      const fdate = page.getByText('date', { exact: true }).last();
      await hoverAt(35.25, fdate, { dur: 0.8 });
      await hoverAt(36.6, fdate, { dx: 60, dy: 25, dur: 0.9 });
      // la 0.65 a 5 conversions (date, datetime, float, integer, text) : petit défilement pour les voir toutes, sinon le
      // survol d'une ligne coupée fait défiler la liste sous le curseur
      await at(37.3); anchor(37.3); await page.mouse.wheel(0, 45); await sleep(400); anchor(37.7);
      await hoverAt(38.25, fdate, { dx: 10, dur: 0.9 }); await shot('survol_date');
      const fint = page.getByText('integer', { exact: true }).last();
      await hoverAt(40.0, fint, { dur: 0.5 }); await shot('survol_integer');
      const ftext = page.getByText('text', { exact: true }).last();
      await at(40.35); anchor(40.35); await page.mouse.wheel(0, 75); await sleep(250);   // « text » et sa description entiers (QA)
      await hoverAt(40.75, ftext, { dur: 0.3 }); await shot('survol_text');

      // 42,1 : clic en fin de ligne ; 42,6-44,4 : effacer « [Abonnés] » (9 caractères)
      const ligne = page.locator('.cm-line').first();
      const fin = await box(ligne.locator('span').last(), 1, 0.5);   // juste après la fin du texte, comme l'original
      await clickAt(42.1, null, { xy: { x: fin.x + 30, y: fin.y }, dur: 0.7 });
      await page.keyboard.press('End'); await page.keyboard.press('ArrowLeft');   // juste avant la parenthèse fermante
      for (let i = 0; i < 9; i++) await touche(42.6 + i * 0.2, 'Backspace');
      await shot('efface');
      await hoverAt(44.8, null, { xy: { x: fin.x + 30, y: fin.y + 34 }, dur: 0.4 });   // sous la ligne : ne masque pas le texte tapé (QA)
      // 45,1 « te », 45,9 « x », 47,2 « t » ; 48,6 Tab
      await lettre(45.1, 't'); await lettre(45.2, 'e'); await lettre(45.9, 'x'); await lettre(47.2, 't'); await shot('text_tape');
      await touche(48.6, 'Tab'); await shot('text_tab');
      // 50,35 « a », 51,15 « b », 51,45 « o » ; 52,65 Tab → concat([Date], " ", text([Abonnés]))
      await lettre(50.35, 'a'); await lettre(51.15, 'b'); await lettre(51.45, 'o'); await shot('abo_tape');
      await touche(52.65, 'Tab'); await shot('final');
      log('expression :', await ed.innerText());

      // 53,5-61,4 : repos, dérive lente du curseur
      await hoverAt(57.5, null, { xy: css(629, 540), dur: 3.0 });
      await at(61.4); anchor(61.4);
    },
  };
};
