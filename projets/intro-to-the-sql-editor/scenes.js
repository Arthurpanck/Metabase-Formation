/**
 * Scénario de « L'éditeur SQL de Metabase » (création originale, ~60 s), filmé dans Metabase 0.65.6.3 en français.
 * Pas de vidéo d'origine : chaque temps (s) est l'instant CIBLE du storyboard (storyboard.json), qui sert de référence de
 * tempo comme une vidéo d'origine (ancres -> recalage par composer.py, voix posée aux mêmes instants).
 *
 *   0 - 5,0   carte de titre (cartes.py) ; la fenêtre apparaît en fondu sur l'accueil (montage.fondu_debut)
 *   5,6-8,4   + Nouveau → Requête SQL : éditeur, base « Sample Database » déjà choisie, panneau de référence des données
 *   9 - 16    référence des données : 8 tables, ORDERS → ses 9 colonnes (QUANTITY)
 *  17 - 28    requête tapée ; autocomplétion de la table (« ord » → ORDERS) ; WHERE, GROUP BY, ORDER BY, LIMIT
 *  28 - 35    exécution (bouton ▶, raccourci Ctrl + Entrée cité par la voix) ; tableau de 10 lignes
 *  35 - 44    Visualisation → Barres → Terminé ; survol de la barre la plus haute (2 articles)
 *  44 - 53    Sauvegarder : nom, collection « Ventes », Sauvegarder
 *  53 - 60    plan final sur la question enregistrée, puis carte de fin (cartes.py)
 */
const fs = require('fs');
const path = require('path');

const LIGNES = ['SELECT quantity, COUNT(*) AS commandes', 'FROM ord', 'WHERE quantity > 0', 'GROUP BY quantity',
  'ORDER BY quantity', 'LIMIT 10'];
const SQL_FINAL = LIGNES.join('\n').replace('FROM ord', 'FROM ORDERS');
const NOM = 'Commandes par quantité';

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const peint = async () => { await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(80); };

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
  /** fonctions d'IA (hors sujet, consigne) masquées : « Exploration IA », boutons Metabot, aide de l'éditeur vide
   *  « … Ctrl + Shift + i pour faire générer du SQL », « Laissez Metabot le corriger » ; et bulle d'URL de Chrome (v52) */
  const MASQUES = () => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent)) e.style.display = 'none'; });
      document.querySelectorAll('button').forEach(b => {
        const n = (b.getAttribute('aria-label') || '') + ' ' + b.textContent;
        if (/Metabot/.test(n)) b.style.display = 'none';
      });
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
      document.querySelectorAll('[role=menu] a[href], [role=menuitem][href]').forEach(a => a.removeAttribute('href'));
    };
    const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  };

  const ed = () => P().locator('.cm-content').first();
  const sql = () => ed().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));
  const ref = () => P().getByRole('complementary').filter({ hasText: /tables|colonnes/ }).first();
  const executer = () => P().getByRole('button', { name: /^(Obtenir une réponse|Actualiser|Exécuter la requête)$/ }).filter({ visible: true }).first();
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();

  /** frappe d'une ligne, lettre par lettre (autocomplétion visible), sans valider de suggestion */
  async function taperLigne(t, txt, tFin) {
    const page = P();
    await at(t); anchor(t);
    const ms = Math.max(25, ((tFin - t) * 1000) / txt.length);
    const st = Date.now();
    for (let i = 0; i < txt.length; i++) {
      await page.keyboard.insertText(txt[i]);
      if (!M.DEBUG) { const w = st + (i + 1) * ms - Date.now(); if (w > 0) await sleep(w); }
    }
    anchor(tFin);
  }
  /** fin de ligne : Échap (ferme l'autocomplétion), Entrée, puis retrait de l'indentation automatique (PIÈGES v35) */
  async function nouvelleLigne() {
    const page = P();
    if (await vis(page.getByRole('listbox').first())) await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 8; i++) {
      const l = await page.evaluate(() => { const s = getSelection(); const n = s.anchorNode; const ln = n && (n.nodeType === 3 ? n.parentElement : n).closest('.cm-line'); return ln ? ln.textContent : null; });
      if (l && /^\s+$/.test(l)) await page.keyboard.press('Backspace'); else break;
    }
  }

  return {
    async accueil() {
      const page = P();
      await corrigerTraduction(page);
      await page.addInitScript(MASQUES);
      await page.reload();
      await page.evaluate(MASQUES);
      await page.getByRole('button', { name: 'Nouveau' }).first().waitFor({ timeout: 30000 });
      await page.getByText(/^Salutations/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await moveTo(1100, 250, 0.05);   // QA : zone vide sans lien (sinon bulles d'URL de Chrome au survol des cartes)
      await sleep(2500);
      M.recaler(0); anchor(0); await shot('accueil');
    },

    async nouveau() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await hoverAt(6.3, nouveau, { dur: 1.0 });
      await clickAt(6.6, nouveau, { dur: 0.1 });
      const item = page.getByRole('menuitem', { name: /Requête SQL/ });
      await item.waitFor({ timeout: 5000 }); await peint(); anchor(6.8); await shot('menu_nouveau');
      await hoverAt(7.6, item, { dur: 0.6 });
      await clickAt(7.9, item, { dur: 0.1 });
      await ed().waitFor({ timeout: 15000 });
      // panneau de référence ouvert avec l'éditeur : attendre sa liste des tables avant l'ancre (PIÈGES v41)
      await ref().getByText('ORDERS', { exact: true }).waitFor({ timeout: 15000 });
      await peint(); anchor(8.3); await shot('editeur');
    },

    async reference() {
      const page = P();
      // base déjà choisie (seule base de l'instance) : le curseur la montre, puis la référence des données à droite
      await hoverAt(9.8, page.getByText('Sample Database', { exact: true }).first(), { dur: 1.0 });
      await hoverAt(11.4, ref().getByText('8 tables').first(), { dur: 0.9 });
      const orders = ref().getByText('ORDERS', { exact: true }).first();
      await hoverAt(12.6, orders, { dur: 0.8 });
      await clickAt(12.9, orders, { dur: 0.1 });
      await ref().getByText('QUANTITY', { exact: true }).waitFor({ timeout: 8000 });
      await peint(); anchor(13.1); await shot('colonnes_orders');
      await hoverAt(14.6, ref().getByText('9 colonnes').first(), { dur: 0.8 });
      await hoverAt(15.9, ref().getByText('QUANTITY', { exact: true }).first(), { dur: 0.9 });
    },

    async requete() {
      const page = P();
      // clic dans l'éditeur, en haut à gauche
      const b = await ed().boundingBox();
      await clickAt(17.4, null, { xy: { x: b.x + 40, y: b.y + 14 }, dur: 0.9 });
      await sleep(150);
      await hoverAt(17.9, null, { xy: { x: b.x + 330, y: b.y + 120 }, dur: 0.4 });   // curseur hors du texte
      await taperLigne(18.0, LIGNES[0], 20.6);
      await nouvelleLigne();
      await taperLigne(20.9, LIGNES[1], 21.5);
      // autocomplétion : la liste propose ORDER (mot-clé), ORDERS (Table)… : flèche jusqu'à ORDERS, puis Entrée
      const opt = page.getByRole('option', { name: /^ORDERS\s*Table/ }).first();
      await opt.waitFor({ timeout: 5000 });
      await peint(); anchor(21.7); await shot('autocompletion');
      await at(22.9);
      for (let i = 0; i < 6 && (await opt.getAttribute('aria-selected')) !== 'true'; i++) { await page.keyboard.press('ArrowDown'); await sleep(M.DEBUG ? 50 : 220); }
      anchor(23.3); await shot('orders_choisi');
      await at(23.6);
      await page.keyboard.press('Enter'); await peint(); anchor(23.65);
      const t = [[24.0, 25.2], [25.5, 26.4], [26.7, 27.6], [27.9, 28.4]];
      for (let k = 2; k < LIGNES.length; k++) { await nouvelleLigne(); await taperLigne(t[k - 2][0], LIGNES[k], t[k - 2][1]); }
      if (await vis(page.getByRole('listbox').first())) await page.keyboard.press('Escape');
      const s = await sql();
      if (s !== SQL_FINAL) throw new Error('SQL inattendu : ' + JSON.stringify(s));
      await shot('requete');
    },

    async executer() {
      const page = P();
      await hoverAt(29.6, executer(), { dur: 0.9 });
      await at(30.4); await shot('bouton_executer');
      await clickAt(30.6, executer(), { dur: 0.1 });
      await page.getByText(/^Affichage de 10 lignes$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await peint(); anchor(30.85); await shot('resultat');
      // curseur écarté du bouton (infobulle, PIÈGES v36), puis il parcourt le tableau
      const cell = (txt) => page.getByRole('gridcell').filter({ hasText: new RegExp(`^${txt}$`) }).first();
      await hoverAt(31.1, null, { xy: { x: 420, y: 560 }, dur: 0.35 });   // QA : infobulle d'exécution coupée par le zoom 3
      await hoverAt(33.2, cell('4 570'), { dur: 1.1 });
    },

    async graphique() {
      const page = P();
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true }).first();
      await hoverAt(35.7, visu, { dur: 1.1 });
      await clickAt(35.9, visu, { dur: 0.1 });
      const barres = page.getByRole('button', { name: 'bar icon' }).filter({ visible: true }).first();
      await barres.waitFor({ timeout: 5000 }); await peint(); anchor(36.15); await shot('types');
      await hoverAt(36.7, barres, { dur: 0.5 });
      await clickAt(36.9, barres, { dur: 0.1 });
      await sleep(250); await peint(); anchor(37.15); await shot('barres');
      // QUANTITY est un nombre sans type sémantique : Metabase ne choisit pas l'axe X tout seul (« Cliquez sur ⚙… »)
      // -> roue des options de « Barres » (la plus haute des roues visibles du volet), Axe X = QUANTITY, retirer QUANTITY de l'axe Y
      const roues = page.locator('.Icon-gear').filter({ visible: true });
      let roue = null, yMin = 1e9;
      for (let i = 0; i < await roues.count(); i++) { const bb = await roues.nth(i).boundingBox(); if (bb && bb.x < 400 && bb.y < yMin) { yMin = bb.y; roue = roues.nth(i); } }
      if (!roue) throw new Error('roue des options de Barres introuvable');
      await clickAt(37.9, roue, { dur: 0.5 });
      const volet = page.getByRole('complementary').filter({ hasText: 'Options Barres' }).first();
      const axeX = volet.getByRole('textbox', { name: 'Sélectionnez un champ' }).first();
      await axeX.waitFor({ timeout: 5000 }); await peint(); anchor(38.1); await shot('options_barres');
      await clickAt(39.0, axeX, { dur: 0.7 });
      const q = page.getByRole('option', { name: 'QUANTITY', exact: true }).first();
      await q.waitFor({ timeout: 5000 }); await peint(); anchor(39.2); await shot('champs');
      await clickAt(39.8, q, { dur: 0.4 });
      const yq = volet.getByRole('button', { name: /QUANTITY ellipsis icon close icon/ }).getByRole('button', { name: 'close icon' });
      await yq.waitFor({ timeout: 5000 }); await peint(); anchor(40.0); await shot('axe_x');
      await clickAt(40.9, yq, { dur: 0.7 });
      await yq.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
      await peint(); anchor(41.1); await shot('axe_y');
      const termine = page.getByRole('button', { name: 'Terminé', exact: true }).filter({ visible: true }).first();
      await clickAt(41.9, termine, { dur: 0.6 });
      await termine.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
      await sleep(200); await peint(); anchor(42.2); await shot('graphique');
      // la barre « 2 articles » (la plus haute) : survol, infobulle
      const barre = await page.evaluate(() => {
        const r = [...document.querySelectorAll('main svg path')].map(p => p.getBoundingClientRect())
          .filter(b => b.width > 8 && b.width < 200 && b.height > 30 && b.y > 380).sort((a, b) => b.height - a.height)[0];
        return r ? { x: r.x + r.width / 2, y: r.y + r.height * 0.3 } : null;
      });
      log('barre', JSON.stringify(barre));
      if (barre) {
        await hoverAt(43.0, null, { xy: barre, dur: 0.8 });   // QA : rester sur la barre « 2 » pendant « deux articles »
        await hoverAt(44.15, null, { xy: { x: barre.x, y: 440 }, dur: 0.3 });   // remonter au-dessus du graphique (pas d'infobulle de la barre 3)
      }
      await shot('survol_barre');
    },

    async enregistrer() {
      const page = P();
      const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
      await hoverAt(44.6, sauver, { dur: 0.45 });
      await clickAt(44.8, sauver, { dur: 0.1 });
      const nom = dlg().getByRole('textbox').first();
      await nom.waitFor({ timeout: 8000 }); await peint(); anchor(45.1); await shot('fenetre');
      await clickAt(45.7, nom, { dur: 0.5 });
      await at(45.9); anchor(45.9);
      await page.keyboard.type(NOM, { delay: M.DEBUG ? 0 : 55 });
      anchor(47.3);
      const coll = dlg().getByText(/Où souhaitez-vous enregistrer/).locator('xpath=following::*[self::button or @role="button"][1]');
      await clickAt(48.2, coll, { dur: 0.7 });
      const ventes = page.getByText('Ventes', { exact: true }).filter({ visible: true }).last();
      await ventes.waitFor({ timeout: 8000 }); await peint(); anchor(48.45); await shot('collections');
      await clickAt(49.4, ventes, { dur: 0.6 });
      const select = page.getByRole('button', { name: /^Sélectionner/ }).filter({ visible: true }).last();
      if (await vis(select)) {
        await clickAt(50.3, select, { dur: 0.6 });
        await page.getByText(/Sélectionner une collection/).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await peint(); anchor(50.5);
      }
      await shot('pret');
      const ok = dlg().getByRole('button', { name: 'Sauvegarder', exact: true });
      await clickAt(51.4, ok, { dur: 0.6 });
      await page.getByText(/^Enregistrer une nouvelle question$/).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
      await page.getByText(NOM).first().waitFor({ timeout: 10000 }).catch(() => {});
      await peint(); anchor(51.7); await shot('enregistree');
      const fil = page.locator('header, [data-testid="qb-header"], main').getByText('Ventes', { exact: true }).filter({ visible: true }).first();
      if (await vis(fil)) await hoverAt(52.8, fil, { dur: 0.9 });   // QA : « La voici dans Ventes » -> fil d'Ariane
      else await hoverAt(52.8, null, { xy: { x: 900, y: 640 }, dur: 0.9 });
    },

    async fin() {
      const page = P();
      await hoverAt(54.6, page.getByText(NOM).first(), { dur: 1.4 });
      await at(57.5); anchor(57.5); await shot('fin');
    },
  };
};
