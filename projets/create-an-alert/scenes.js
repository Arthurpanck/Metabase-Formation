/**
 * « Créer une alerte sur une question » : création originale (pas de vidéo d'origine, Metabase 0.65.6.3 FR, édition libre).
 * Les instants t sont ceux du storyboard (storyboard.json), référence de tempo ; composer.py recale l'image.
 * Coupes franches : anchor(t - 0.03) avant la navigation, anchor(t) une fois la page peinte.
 *
 *  question  0-17     carte de titre (montage) ; question « Commandes par semaine » (courbe, ligne d'objectif 100),
 *                     survol de « Objectif » et du point 103 ; « … » -> « Créer une alerte »
 *  alerte   17-42     « Nouvelle alerte » : déclencheur « Quand les résultats dépassent l’objectif », « tous les jours »
 *                     à 8:00, destinataire Léa Martin ; bas de la fenêtre ; « Envoyer maintenant » ; « Terminé »
 *  messagerie 42-50   coupe vers la messagerie de démonstration (messagerie/index.html) : le VRAI e-mail d'alerte envoyé
 *                     par Metabase (capturé par smtp_capture.py, construit par messagerie/construire.py), pièce jointe CSV
 *  gestion  50-61     coupe vers la question : « … » -> « Modifier les alertes » ; coupe vers le compte, onglet Notifications
 *  fin      61-70     carte de fin (montage)
 */
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, 'messagerie');
const POL = path.join(__dirname, '../../outils/montage/polices');
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json', png: 'image/png', ttf: 'font/ttf', js: 'text/javascript', csv: 'text/csv' };

module.exports = (M) => {
  const { clickAt, hoverAt, anchor, recaler, shot, sleep, at, moveTo, box, log } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const ids = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json'), 'utf8'));
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));

  /** coupe franche à l'instant t : navigation hors tempo, puis ancre une fois la page prête */
  async function coupe(t, fn) {
    await at(t - 0.03); anchor(t - 0.03);
    await fn();
    // la mise en place (navigation, attente) a consommé l'horloge : sans recalage, les gestes suivants s'enchaînent sans
    // attendre leur instant (prise 4 : survol de la croix et infobulle « Se désabonner » écrasés en 0,08 s réelle)
    recaler(t);
    anchor(t);
  }

  /** traductions 0.65.6.3 abîmées (« alerté\u000f? » -> espace fine insécable), comme 072/081 */
  async function corrigerTraduction(page) {
    const origine = new URL(base).origin;
    const corrige = (x) => x.replace(/''/g, "'")
      .replace(/([A-Za-zé])[\u0000\u0002\u0019]([A-Za-zé])/g, '$1’$2').replace(/[\u0000\u000f]([?!:;»])/g, ' $1')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ');
    await page.route((u) => u.origin === origine && !/^\/(api|app|messagerie-fr)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs))
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(corrige);
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }

  /** nettoyage permanent : bouton Metabot masqué */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }

  async function ouvrirQuestion() {
    const p = P();
    await p.goto(base + '/question/' + ids().question);
    await p.getByRole('heading', { name: 'Commandes par semaine' }).or(p.getByText('Commandes par semaine').first()).first().waitFor({ timeout: 30000 });
    await p.getByText('Objectif', { exact: true }).first().waitFor({ timeout: 30000 });
    await nettoyer();
    // la ligne « Sample Database / Orders · Modifié il y a … » s'efface seule quelques secondes après l'ouverture (QA C7)
    // (fondu d'opacité : Playwright le voit toujours « visible », d'où une pause fixe, hors tempo)
    await sleep(M.DEBUG ? 300 : 6500);
  }
  /** centre (px CSS) du dernier point de la courbe : le symbole ECharts le plus à droite dans la zone du graphique */
  async function dernierPoint() {
    // l'étiquette « 103 » est un texte SVG d'ECharts : on vise juste sous elle ; repli = position mesurée (1514, 244)
    const t = await P().locator('svg text').filter({ hasText: /^\s*103\s*$/ }).first().boundingBox({ timeout: 3000 }).catch(() => null);
    return t ? { x: t.x + t.width / 2, y: t.y + t.height + 4 } : { x: 1514, y: 244 };
  }
  const plus = () => P().getByRole('button', { name: 'Déplacer, mettre à la corbeille, et plus…' });
  const fenetre = () => P().getByRole('dialog', { name: 'Nouvelle alerte' });

  /** défilement doux du conteneur défilant de la fenêtre « Nouvelle alerte » */
  async function defilerFenetre(t0, t1, versLeBas) {
    await at(t0); anchor(t0);
    await P().getByRole('button', { name: 'Envoyer maintenant' }).evaluate((el, [bas, ms]) => new Promise(res => {
      let c = el.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
      if (!c) return res();
      const y0 = c.scrollTop, y1 = bas ? c.scrollHeight - c.clientHeight : 0, d0 = performance.now();
      const e = q => q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      const f = now => { const q = Math.min(1, (now - d0) / ms); c.scrollTop = y0 + (y1 - y0) * e(q); q < 1 ? requestAnimationFrame(f) : res(); };
      requestAnimationFrame(f);
    }), [versLeBas, M.DEBUG ? 10 : (t1 - t0) * 1000]);
    anchor(t1);
  }

  return {
    async question() {
      const p = P();
      await corrigerTraduction(p);
      await ouvrirQuestion();
      await moveTo(800, 790, 0.05);   // sous l'axe, hors du graphique (pas d'infobulle)
      await sleep(600);
      recaler(0); anchor(0); await shot('question');
      // fenêtre en fondu 5,6-6,2 (montage) ; la ligne d'objectif puis le dernier point (103)
      await hoverAt(8.8, p.getByText('Objectif', { exact: true }).first(), { dur: 1.4 });
      // dernier point (103) : survol réel du point, infobulle sur « 103 » (QA C1)
      await hoverAt(11.1, null, { xy: await dernierPoint(), dur: 0.8 });
      await shot('objectif');
      await clickAt(12.95, plus(), { dur: 0.9 });
      const item = p.getByRole('menuitem', { name: /Créer une alerte/ });
      await item.waitFor(); await peint(); anchor(13.15); await shot('menu');
      await clickAt(14.5, item, { dur: 0.6 });
      await fenetre().waitFor(); await fenetre().getByText('Où voulez-vous envoyer les résultats').waitFor();
      await peint(); anchor(14.8); await shot('fenetre');
    },

    async alerte() {
      const p = P(), f = fenetre();
      // déclencheur
      const decl = f.getByRole('textbox').first();
      await clickAt(17.9, decl, { dur: 1.0, ox: 0.6 });
      const opt = p.getByRole('option', { name: /dépassent/ });
      await opt.waitFor(); await peint(); anchor(18.1); await shot('declencheurs');
      await hoverAt(19.2, p.getByRole('option', { name: /a des résultats/ }), { dur: 0.4, ox: 0.4 });
      await hoverAt(21.3, opt, { dur: 0.4, ox: 0.4 });
      await hoverAt(21.95, p.getByRole('option', { name: /passent sous/ }), { dur: 0.35, ox: 0.4 });
      await clickAt(24.3, opt, { dur: 0.5, ox: 0.4 });
      await f.getByRole('textbox').first().and(p.locator('[value*="dépassent"]')).waitFor({ timeout: 5000 }).catch(() => {});
      await peint(); anchor(24.4); await shot('depasse');
      // fréquence : liste ouverte, on garde « tous les jours », puis l'heure 8:00
      const freq = f.getByRole('textbox', { name: 'Fréquence' });
      await clickAt(26.2, freq, { dur: 0.9, ox: 0.6 });
      const jours = p.getByRole('option', { name: 'tous les jours', exact: true });
      await jours.waitFor(); await peint(); anchor(26.4); await shot('frequences');
      await hoverAt(26.95, p.getByRole('option', { name: 'toutes les heures', exact: true }), { dur: 0.35, ox: 0.4 });
      await clickAt(27.6, jours, { dur: 0.35, ox: 0.4 });
      await peint(); anchor(27.7);
      const heure = f.getByRole('textbox', { name: 'Heure' });
      await clickAt(28.5, heure, { dur: 0.6, ox: 0.5 });
      const h8 = p.getByRole('option', { name: '8:00', exact: true });
      await h8.waitFor(); await h8.scrollIntoViewIfNeeded(); await peint(); anchor(28.7); await shot('heures');
      await clickAt(29.3, h8, { dur: 0.5, ox: 0.4 });
      await f.getByText(/Les alertes seront envoyées/).waitFor({ timeout: 5000 }).catch(() => {});
      await peint(); anchor(29.4); await shot('heure_8');
      // destinataires : vous (déjà là) + Léa Martin
      const champ = f.getByRole('combobox');
      await clickAt(32.0, champ, { dur: 0.9 });
      await at(33.2); anchor(33.2);
      for (const ch of 'Léa') { await p.keyboard.type(ch); if (!M.DEBUG) await sleep(140); }
      const lea = p.getByRole('option', { name: /Léa Martin/ }).first();
      await lea.waitFor(); await peint(); anchor(33.7); await shot('suggestion');
      await clickAt(34.7, lea, { dur: 0.5, ox: 0.3 });
      await f.getByText('Léa Martin').first().waitFor();
      // le texte de recherche « Léa » reste dans le champ (et ajouterait l'option en surbrillance à la perte du focus, PIÈGES v61)
      await champ.fill('');
      await champ.evaluate(e => e.blur());   // ferme la liste (champ vide : rien n'est ajouté)
      await p.getByRole('option', { name: /Metabot Demo|Camille Durand/ }).first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => log('liste encore ouverte'));
      await peint(); anchor(34.8); await shot('destinataires');
      // curseur à l'écart (zone vide à droite des destinataires), puis bas de la fenêtre
      await hoverAt(35.2, null, { xy: { x: 1010, y: 560 }, dur: 0.35 });
      await defilerFenetre(35.6, 36.05, true); await shot('bas');
      const envoyer = p.getByRole('button', { name: 'Envoyer maintenant' });
      await clickAt(36.4, envoyer, { dur: 0.3 });
      await peint(); anchor(36.5); await shot('envoi');
      const termine = p.getByRole('button', { name: 'Terminé' });
      await clickAt(39.0, termine, { dur: 0.9 });
      await p.getByText(/Votre Alerte est configurée/).waitFor({ timeout: 10000 });
      await peint(); anchor(39.2); await shot('configuree');
      await hoverAt(40.4, null, { xy: { x: 1150, y: 560 }, dur: 0.7 });
    },

    async messagerie() {
      const p = P();
      await p.route(base + '/messagerie-fr/**', r => {
        const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/messagerie-fr/', ''));
        const f = rel.startsWith('polices/') ? path.join(POL, rel.slice(8)) : path.join(DIR, rel);
        if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      await coupe(42.1, async () => {
        await p.goto(base + '/messagerie-fr/index.html');
        await p.waitForFunction(() => window.messageriePrete === true, null, { timeout: 20000 });
        await moveTo(900, 560, 0.05);
        await peint();
      });
      await shot('boite');
      const ligne = p.locator('#ligneMessage');
      await clickAt(43.0, ligne, { dur: 0.7, ox: 0.35, oy: 0.35 });
      await p.locator('#vueMessage').waitFor(); await peint(); anchor(43.1); await shot('message');
      await moveTo(1250, 600, M.DEBUG ? 0.05 : 0.5);
      const bas = await p.evaluate(() => { const v = document.getElementById('vueMessage'); return v.scrollHeight - v.clientHeight; });
      await at(44.2); anchor(44.2);
      await p.evaluate(([y, ms]) => window.defiler('vueMessage', y, ms), [bas, M.DEBUG ? 10 : 900]);
      anchor(45.1); await shot('piece_jointe');
      // « l'objectif atteint » (45,1) : la phrase de l'e-mail ; « pièces jointes » (47,5) : l'icône CSV (QA M)
      await hoverAt(45.5, p.frameLocator('#cadre').getByText(/atteint son objectif/), { dur: 0.6, ox: 0.25 });
      await shot('phrase_objectif');
      await hoverAt(47.6, p.locator('#pieceCsv .csv-ic'), { dur: 0.8 });
    },

    async gestion() {
      const p = P();
      await coupe(50.2, async () => {
        await ouvrirQuestion();
        await moveTo(1150, 790, 0.05);
        await peint();
      });
      await shot('retour');
      await clickAt(52.8, plus(), { dur: 1.0 });
      const item = p.getByRole('menuitem', { name: /Modifier les alertes/ });
      await item.waitFor(); await peint(); anchor(53.0); await shot('menu2');
      await clickAt(53.8, item, { dur: 0.6 });
      const dlg = p.getByRole('dialog', { name: 'Modifier les alertes' });
      await dlg.getByText(/Alerter quand/).waitFor(); await peint(); anchor(54.0); await shot('modifier');
      await hoverAt(54.9, dlg.getByText(/Alerter quand/), { dur: 0.7, ox: 0.4 });
      // coupe vers le compte : Paramètres du compte > Notifications
      await coupe(56.4, async () => {
        await p.goto(base + '/account/notifications');
        await p.getByText('Commandes par semaine').first().waitFor({ timeout: 20000 });
        await nettoyer();
        // barre latérale fermée : la page est centrée et le zoom ne la coupe plus (QA C6)
        const nav = p.getByText('Corbeille', { exact: true }).first();   // dernier lien de la barre latérale
        if (await nav.isVisible().catch(() => false)) {
          await p.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).click();
          await nav.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('barre latérale encore visible'));
        }
        await moveTo(800, 700, 0.05);
        // page du compte : la prise ralentit juste après la coupe (curseur arrivé ≈ 0,8 s en retard sur la croix, prise 3)
        await p.waitForLoadState('networkidle').catch(() => {});
        await sleep(M.DEBUG ? 300 : 3500);
      });
      await shot('notifications');
      const croix = p.getByRole('img', { name: 'close icon' }).last();
      await hoverAt(56.75, croix, { dur: 0.3 }).catch(() => log('croix introuvable'));
      await shot('croix');
      await hoverAt(58.3, p.getByText('Camille Durand', { exact: true }).first(), { dur: 0.8 });
      await hoverAt(59.5, p.getByRole('tab', { name: 'Notifications' }).or(p.getByText('Notifications', { exact: true })).first(), { dur: 0.8 });
      await shot('onglet');
      await hoverAt(60.2, null, { xy: { x: 800, y: 700 }, dur: 0.5 });
      await at(61.0); anchor(61.0);
    },
  };
};
