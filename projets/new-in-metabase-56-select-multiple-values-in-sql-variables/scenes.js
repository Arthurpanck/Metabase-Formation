/**
 * « New in Metabase 56: Select multiple values in SQL variables » (045) — rejouée dans Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 *   0 → 9,8    carte de titre (montage.intro) à la place de la face cam plein cadre ; la page d'accueil attend derrière
 *   9,8 → 63,7 accueil → « Nouveau » → « Requête SQL », requête collée (SELECT * FROM PRODUCTS WHERE CATEGORY = ({{CATEGORY}})),
 *              valeur « Widget » (une seule valeur), exécution (54 lignes) ; « Plusieurs valeurs » (infobulle IN), « = » → « IN »,
 *              ajout de « Gizmo », « Mettre à jour le filtre », exécution (105 lignes)
 *   63,7 → 74  carte de fin (fin_fr.png)
 * Base d'exemple SQLite de la 0.65 : le SQL de l'original y passe tel quel (colonnes en majuscules, comme l'original).
 * Fenêtre de l'original x 237-1684, y 115-965 (1447 px, interface à l'échelle 1:1) → CSS = (px − 237, py − 115) × 1440 / 1447.
 */

/** traduction officielle 0.65.6.2 : apostrophes doublées (« C''est ici que vos résultats apparaîtront ») corrigées dans le
 *  document HTML (_metabaseUserLocalization), avant le premier chargement (PIÈGES v15) */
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
            if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => typeof x === 'string' ? x.replace(/''/g, '’') : x);
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}

const SQL0 = 'SELECT\n  *\nFROM\n  PRODUCTS\nWHERE\n  CATEGORY = ({{CATEGORY}})';
const SQL1 = SQL0.replace('CATEGORY = (', 'CATEGORY IN (');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const css = (px, py) => ({ x: Math.round((px - 237) * 1440 / 1447), y: Math.round((py - 115) * 1440 / 1447) });
  const barre = () => P().getByTestId('native-query-top-bar');
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Variables et paramètres' }).filter({ visible: true }).last();
  const executer = () => P().getByRole('button', { name: /^(Obtenir une réponse|Actualiser)$/ }).filter({ visible: true }).first();
  const ligne = (n) => P().locator('.cm-content .cm-line').nth(n - 1);
  const widget = () => barre().getByRole('listitem').filter({ visible: true }).first();
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();

  /** position d'un extrait de la ligne n de l'éditeur (document.createRange, PIÈGES v17) : { x1, x2, y } en px CSS */
  async function posTexte(n, extrait, occurrence = 0) {
    return ligne(n).evaluate((el, [ex, occ]) => {
      const txt = el.textContent; let i = -1;
      for (let k = 0; k <= occ; k++) i = txt.indexOf(ex, i + 1);
      if (i < 0) return null;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const r = document.createRange();
      let pos = 0, debut = null, fin = null, node;
      while ((node = walker.nextNode())) {
        const L = node.textContent.length;
        if (debut === null && i < pos + L) debut = [node, i - pos];
        if (fin === null && i + ex.length <= pos + L) { fin = [node, i + ex.length - pos]; break; }
        pos += L;
      }
      r.setStart(...debut); r.setEnd(...fin);
      const b = r.getBoundingClientRect(); return { x1: b.left, x2: b.right, y: b.top + b.height / 2 };
    }, [extrait, occurrence]);
  }
  /** frappe caractère par caractère étalée de t0 à t1 (vrais événements clavier) */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    for (let i = 0; i < texte.length; i++) {
      await P().keyboard.type(texte[i]);
      if (!M.DEBUG) await at(t0 + (t1 - t0) * (i + 1) / texte.length);
    }
    anchor(t1);
  }
  const sql = () => P().locator('.cm-content').first().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));
  async function verifierSql(attendu, etape) {
    const s = await sql();
    if (s.trim() !== attendu.trim()) throw new Error(`SQL inattendu après ${etape} :\n${s}`);
  }
  /** exécution : clic, ancre quand « Affichage de n lignes » est affiché, puis curseur écarté (infobulle du bouton) */
  async function lancer(t, n, o = {}) {
    const rep = P().waitForResponse(r => /\/api\/dataset/.test(r.url()) && r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
    await clickAt(t, executer(), { dur: o.dur ?? 0.3 });
    await rep;
    await P().getByText(new RegExp(`^Affichage de ${n} lignes$`)).first().waitFor({ timeout: 15000 })
      .catch(e => log('attente résultat', e.message.split('\n')[0]));
    await sleep(150); anchor(t + 0.4);
  }
  /** cellule (ligne, colonne) du tableau de résultats, par position des en-têtes (PIÈGES v27 : les en-têtes comptent) */
  async function cellule(rang, col) {
    const cells = P().getByTestId('cell-data');
    return cells.nth((rang + 1) * 8 + col);
  }
  /** défilement à la molette du tableau de résultats, étalé de t0 à t1 (curseur sur le tableau) */
  async function defiler(t0, t1, dy) {
    await at(t0); anchor(t0);
    const n = 6;
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); if (!M.DEBUG) await at(t0 + (t1 - t0) * (i + 1) / n); }
    await sleep(80); anchor(t1);
  }
  /** masques permanents (CSSOM, CSP de Metabase) : boutons Metabot, « Exploration IA » et « Document » du menu « Nouveau »
   *  (fonctions absentes de l'original) */
  async function masquer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label="Discuter avec Metabot (Ctrl+E)"], button[aria-label="Demander à Metabot"]')
          .forEach(b => { if (b.style.display !== 'none') b.style.display = 'none'; });
        document.querySelectorAll('button').forEach(b => { if (/Metabot le corriger/.test(b.textContent)) b.style.visibility = 'hidden'; });
        // éditeur vide : invite de génération de SQL par l'IA (« … pour faire générer du SQL pour vous »), absente de l'original
        document.querySelectorAll('.cm-placeholder').forEach(e => { if (e.style.visibility !== 'hidden') e.style.visibility = 'hidden'; });
        // menu « Nouveau » : l'original n'a que Question / Requête SQL / Tableau de bord
        document.querySelectorAll('[role=menuitem]').forEach(m => {
          if (/^(Exploration IA|Document)$/.test((m.textContent || '').trim()) && m.style.display !== 'none') m.style.display = 'none';
        });
      };
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
    });
  }

  return {
    async mise_en_place() {
      await corrigerTraduction(P(), M.cfg.base);
      await P().reload();
      await P().getByText(/^Un aperçu de/).first().waitFor({ timeout: 30000 }).catch(() => {});
      await masquer();
      // barre latérale fermée comme dans l'original ? (l'original l'affiche : on la laisse)
      await moveTo(1100, 120, 0.05);
      await sleep(1200);
      M.recaler(0); anchor(0); await shot('depart');
    },

    // 9,8-14 : « Nouveau » → « Requête SQL », requête collée
    async ouvrir() {
      await hoverAt(9.9, null, { dur: 0.6, xy: css(1530, 150) });
      await hoverAt(10.5, P().getByRole('button', { name: 'Nouveau' }).first(), { dur: 0.5 });
      await clickAt(10.85, P().getByRole('button', { name: 'Nouveau' }).first(), { dur: 0.1 });
      const item = P().getByRole('menuitem', { name: /Requête SQL/ }).first();
      await item.waitFor({ timeout: 5000 }); anchor(11.0); await shot('menu');
      await hoverAt(11.7, item, { dur: 0.5 });
      await clickAt(11.9, item, { dur: 0.1 });
      await P().locator('.cm-content').first().waitFor({ timeout: 15000 });
      // le panneau « Référence des données » s'ouvre un peu après l'éditeur (prise seulement, absent de l'original) :
      // refermé par le bouton « livre » de la barre d'outils (PIÈGES v35), avant l'ancre
      const ref = P().getByText('Référence des données').filter({ visible: true }).first();
      if (await ref.waitFor({ timeout: M.DEBUG ? 800 : 2500 }).then(() => true, () => false)) {
        await P().getByRole('img', { name: 'reference icon' }).filter({ visible: true }).first().dispatchEvent('click');
        await ref.waitFor({ state: 'hidden', timeout: 3000 }).catch(e => log('référence', e.message.split('\n')[0]));
        log('panneau Référence des données refermé');
      }
      await sleep(200); anchor(12.0); await shot('editeur_vide');
      // 13,6 : collage (aucun geste) ; la 0.65 ouvre aussitôt « Variables et paramètres » : refermé dans la foulée
      // et rouvert à 20,25 comme dans l'original
      await at(13.6);
      // la 0.65 ouvre aussitôt le panneau : masqué jusqu'à sa fermeture, pour qu'aucune image ne le montre (QA)
      await P().evaluate(() => {
        window.__cacherPanneau = true;
        // panneau latéral = <aside data-testid="sidebar-right"> (rôle implicite) ; display:none : l'éditeur garde sa largeur
        const f = () => document.querySelectorAll('[data-testid="sidebar-right"]').forEach(e => {
          if (window.__cacherPanneau && e.style.display !== 'none') e.style.display = 'none';
        });
        f();
        window.__obsPanneau = new MutationObserver(f); window.__obsPanneau.observe(document.body, { childList: true, subtree: true });
      });
      anchor(13.6);
      await P().locator('.cm-content').first().focus();
      await P().keyboard.insertText(SQL0);
      await verifierSql(SQL0, 'le collage');
      // bouton « Variables » {x} de la barre d'outils : bascule le panneau (pas de croix nommée dans le panneau)
      const basculer = () => P().getByRole('img', { name: 'variable icon' }).filter({ visible: true }).first().dispatchEvent('click');
      const cache = () => P().locator('[data-testid="sidebar-right"]').filter({ hasText: 'Variables et paramètres' });
      await cache().first().waitFor({ state: 'attached', timeout: 3000 }).then(basculer).catch(e => log('panneau', e.message.split('\n')[0]));
      await cache().first().waitFor({ state: 'detached', timeout: 3000 }).catch(e => log('panneau ouvert', e.message.split('\n')[0]));
      await P().evaluate(() => {
        window.__cacherPanneau = false; window.__obsPanneau.disconnect();
        document.querySelectorAll('[data-testid="sidebar-right"]').forEach(e => { if (e.style.display === 'none') e.style.display = ''; });
      });
      anchor(13.65); await shot('colle');
      await hoverAt(15.0, null, { dur: 0.9, xy: css(600, 420) });
      await hoverAt(16.8, null, { dur: 1.0, xy: css(330, 330) });
      await hoverAt(18.0, null, { dur: 0.8, xy: css(380, 360) });
      // 18,9 : clic dans la balise {{CATEGORY}}
      await at(18.2);
      const p = await posTexte(6, 'CATEGORY', 1);
      await hoverAt(18.7, null, { dur: 0.5, xy: { x: (p.x1 + p.x2) / 2, y: p.y } });
      await clickAt(18.9, null, { dur: 0.15, xy: { x: (p.x1 + p.x2) / 2 + 1, y: p.y } });
      // 20,25 : le panneau des variables s'ouvre (bouton « Variables » de la barre d'outils, sans geste du curseur)
      await at(20.2); anchor(20.2);
      if (!await panneau().isVisible().catch(() => false))
        await P().getByRole('img', { name: 'variable icon' }).filter({ visible: true }).first().dispatchEvent('click');
      else log('panneau déjà ouvert à 20,25');
      await panneau().getByText('Nom de variable').first().waitFor({ timeout: 5000 });
      await sleep(100); anchor(20.3); await shot('panneau');
    },

    // 21-31 : Texte, une seule valeur ; « Widget » ; exécution (54 lignes)
    async une_valeur() {
      await hoverAt(21.0, null, { dur: 0.6, xy: css(1400, 300) });
      await hoverAt(22.6, panneau().getByRole('textbox', { name: 'Type de variable' }).last(), { dur: 0.6, ox: 0.3 });
      await hoverAt(24.25, null, { dur: 0.5, xy: css(1440, 700) });
      const champ = widget().getByRole('textbox').first();
      await hoverAt(25.25, champ, { dur: 0.6, ox: 0.4 });
      await clickAt(25.4, champ, { dur: 0.1, ox: 0.4 });
      await taper(27.4, 28.6, 'Widget');
      await at(29.4); await P().keyboard.press('Enter'); anchor(29.4);
      await shot('widget');
      await lancer(30.6, 54, { dur: 0.3 });
      await shot('resultat_54');
      // 31,8-38,5 : le curseur parcourt les cellules « Widget » de la colonne CATEGORY
      await hoverAt(31.8, await cellule(1, 3), { dur: 0.9 });
      const c3 = await (await cellule(3, 3)).boundingBox(), c5 = await (await cellule(5, 4)).boundingBox();
      await defiler(32.75, 32.95, 8 * 36);
      await defiler(33.35, 33.55, -8 * 36);
      await hoverAt(34.4, null, { dur: 0.8, xy: { x: c3.x + c3.width / 2, y: c3.y + c3.height / 2 } });
      await hoverAt(36.0, null, { dur: 1.2, xy: { x: c5.x + c5.width / 2, y: c5.y + c5.height / 2 } });
    },

    // 38,7-48 : « Plusieurs valeurs » (infobulle IN), « = » → « IN »
    async plusieurs() {
      const info = panneau().getByRole('img', { name: 'info icon' }).last();
      await hoverAt(38.7, info, { dur: 0.9 });
      await P().getByText(/^La plupart du temps/).filter({ visible: true }).first().waitFor({ timeout: 3000 }).catch(e => log('infobulle', e.message.split('\n')[0]));
      anchor(38.9); await shot('infobulle');
      // 43,6 : le curseur quitte l'icône (l'infobulle couvre « Une seule valeur »), puis survole les deux choix
      await hoverAt(43.6, null, { dur: 0.3, xy: css(1395, 810) });
      await P().getByText(/^La plupart du temps/).filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      await hoverAt(44.1, panneau().getByRole('radio', { name: 'Une seule valeur' }).last(), { dur: 0.4 });
      await clickAt(44.65, panneau().getByRole('radio', { name: /Plusieurs valeurs/ }).last(), { dur: 0.5, oy: 0.1 });
      await shot('plusieurs');
      // 46,2 : clic juste après « = », retour arrière à 46,9, « IN » à 47,55-47,7
      await at(45.6);
      const p = await posTexte(6, '=');
      await hoverAt(46.1, null, { dur: 0.5, xy: { x: p.x2 + 1, y: p.y } });
      await clickAt(46.2, null, { dur: 0.1, xy: { x: p.x2 + 1, y: p.y } });
      await at(46.9); await P().keyboard.press('Backspace'); anchor(46.9);
      await taper(47.4, 47.7, 'IN');
      await P().keyboard.press('Escape');   // autocomplétion éventuelle (« IN » : mot-clé)
      await verifierSql(SQL1, 'IN');
      await shot('in');
    },

    // 48,5-58,5 : ajout de « Gizmo », « Mettre à jour le filtre », exécution (105 lignes)
    async deux_valeurs() {
      await hoverAt(48.8, null, { dur: 0.6, xy: css(470, 330) });
      await hoverAt(49.5, widget(), { dur: 0.6, ox: 0.35 });
      await clickAt(50.35, widget(), { dur: 0.1, ox: 0.35 });
      await pop().waitFor({ timeout: 5000 }); anchor(50.6); await shot('popover');
      const saisie = pop().getByRole('combobox').last();
      await hoverAt(51.4, saisie, { dur: 0.6, ox: 0.6 });
      await saisie.focus().catch(() => {});
      await taper(52.4, 53.5, 'Gizmo');
      await at(53.9); await P().keyboard.press('Enter'); anchor(53.9);
      await shot('gizmo');
      const maj = pop().getByRole('button', { name: /Mettre à jour le filtre|Ajouter un filtre/ });
      await hoverAt(55.4, maj, { dur: 0.7 });
      await clickAt(56.5, maj, { dur: 0.1 });
      await pop().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      anchor(56.6); await shot('deux_selections');
      await hoverAt(57.2, null, { dur: 0.5, xy: css(900, 450) });
      await lancer(58.1, 105, { dur: 0.35 });
      await shot('resultat_105');
    },

    // 59-63,7 : cellules Gizmo / Widget du tableau
    async fin() {
      await hoverAt(59.6, await cellule(1, 3), { dur: 0.8 });
      await hoverAt(61.2, await cellule(0, 3), { dur: 0.8 });
      await at(63.8); anchor(63.8);
    },
  };
};
