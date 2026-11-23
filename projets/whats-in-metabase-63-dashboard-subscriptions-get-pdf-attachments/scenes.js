/**
 * Scénario de la vidéo 039 « What's in Metabase 63: Dashboard subscriptions get PDF attachments »
 * (Metabase 0.65.6.3 en français, édition libre). Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s).
 *
 * abonnement  tableau de bord d'exemple traduit « Aperçu e-commerce » → bouton « Abonnements » (0.65 : bouton direct ;
 *             l'original passe par « … » → Subscriptions) → « Envoyez par e-mail » → destinataire « DemoBase » →
 *             « Envoyé : toutes les heures » → bas du panneau → « Joindre un PDF du Tableau de bord » → remontée →
 *             « Envoyer l'e-mail maintenant ».
 * messagerie  coupe (36,2) vers une messagerie web de démonstration (messagerie/index.html, sans marque) servie sur
 *             l'origine de Metabase : le VRAI e-mail envoyé par Metabase (capturé par smtp_capture.py, données
 *             construites par messagerie/construire.py), défilement jusqu'à la pièce jointe, visionneuse du VRAI PDF.
 * 54,55-64,5  carte de fin posée au montage (cartes.py).
 */
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, 'messagerie');
const POL = path.join(__dirname, '../../outils/montage/polices');
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json', png: 'image/png', ttf: 'font/ttf', js: 'text/javascript' };

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));

  /** nettoyage permanent : bouton Metabot */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  const panneau = () => P().locator('[data-testid="sidebar-right"]').or(P().locator('aside').filter({ hasText: 'Envoyer ce tableau de bord' })).first();
  const libellePdf = () => P().getByText('Joindre un PDF du Tableau de bord', { exact: true });

  /** défilement doux du conteneur défilant du panneau d'abonnement (molette de l'original) */
  async function defilerPanneau(t0, t1, versLeBas) {
    await at(t0); anchor(t0);
    await libellePdf().evaluate((el, [bas, ms]) => new Promise(res => {
      let c = el.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
      if (!c) return res();
      const y0 = c.scrollTop, y1 = bas ? c.scrollHeight - c.clientHeight : 0, d0 = performance.now();
      const e = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const f = now => { const p = Math.min(1, (now - d0) / ms); c.scrollTop = y0 + (y1 - y0) * e(p); p < 1 ? requestAnimationFrame(f) : res(); };
      requestAnimationFrame(f);
    }), [versLeBas, M.DEBUG ? 10 : (t1 - t0) * 1000]);
    anchor(t1);
  }

  /** défilement doux dans la messagerie (window.defiler de messagerie/index.html) */
  async function defiler(id, t0, t1, y) {
    await at(t0); anchor(t0);
    await P().evaluate(([id, y, ms]) => window.defiler(id, y, ms), [id, y, M.DEBUG ? 10 : (t1 - t0) * 1000]);
    anchor(t1);
  }

  return {
    async attente() {
      const page = P();
      await nettoyer();
      await page.getByText("Santé globale de l'activité").first().waitFor({ timeout: 30000 });
      await page.getByText('1,166').or(page.getByText('1 166')).first().waitFor({ timeout: 30000 }).catch(() => {});
      await sleep(2500);
      await moveTo(1051, 236, 0.05);   // zone vide à droite du titre de section (position de l'original)
      M.recaler(0); anchor(0); await shot('tableau');
    },

    async abonnement() {
      const page = P();
      // 0.65 : « Abonnements » est un bouton de l'en-tête (l'original : « … » à 10,15 puis « Subscriptions » à 11,65)
      const btn = page.getByRole('button', { name: 'Abonnements' }).first();
      await hoverAt(10.0, btn, { dur: 0.4 });
      await clickAt(11.65, btn, { dur: 0.1 });
      const email = page.getByText('Envoyez par e-mail', { exact: true }).first();
      await email.waitFor(); await peint(); anchor(11.75); await shot('panneau');

      await hoverAt(13.25, email, { dur: 0.6 });
      await clickAt(17.1, email, { dur: 0.1 });
      const champ = page.getByPlaceholder(/Saisissez des noms/).first();
      await champ.waitFor(); await peint(); anchor(17.2); await shot('formulaire');

      // destinataire
      await hoverAt(17.95, champ, { dur: 0.5, ox: 0.4 });
      await clickAt(19.0, champ, { dur: 0.1, ox: 0.4 });
      await at(19.7); anchor(19.7);
      // « DemoB » et non « Demo » : « Demo » correspond aussi à « Metabot Demo », ajouté au clic qui ferme la liste (prise 2)
      for (const ch of 'DemoB') { await page.keyboard.type(ch); if (!M.DEBUG) await sleep(120); }
      const opt = page.getByRole('option', { name: /DemoBase/ }).or(page.locator('[role="listbox"] >> text=DemoBase')).first();
      await opt.waitFor(); await peint(); anchor(20.3); await shot('suggestion');
      await hoverAt(20.75, opt, { dur: 0.4 });
      await clickAt(21.0, opt, { dur: 0.1 });
      // clic dans une zone vide du panneau : ferme la liste
      // (zone vide à droite du libellé « Subject », dans le cadre du zoom 2 : QA, curseur hors champ 21,9-23)
      const subject = page.getByText('Subject', { exact: true }).first();
      await clickAt(21.8, subject, { dur: 0.3, dx: 200 });
      await peint(); anchor(21.9); await shot('destinataire');

      // fréquence : « toutes les heures » (liste ouverte, survol des autres choix, on garde « toutes les heures »)
      const freq = page.getByText('Envoyé', { exact: true }).locator('xpath=following::input[1]');
      await hoverAt(23.0, freq, { dur: 0.5, ox: 0.85 });
      await clickAt(23.2, freq, { dur: 0.1, ox: 0.85 });
      const jour = page.getByRole('option', { name: /tous les jours/ }).first();
      await jour.waitFor(); await peint(); anchor(23.45); await shot('frequence');
      await hoverAt(23.75, jour, { dur: 0.25 });
      await hoverAt(24.1, page.getByRole('option', { name: /toutes les semaines/ }).first(), { dur: 0.25 });
      await clickAt(24.5, page.getByRole('option', { name: /toutes les heures/ }).first(), { dur: 0.3 });
      await peint(); anchor(24.6);
      await moveTo((await box(freq)).x + 80, (await box(freq)).y + 60, M.DEBUG ? 0.05 : 0.4);   // curseur à l'écart (1530,740 de l'original)

      // bas du panneau, option PDF
      await defilerPanneau(26.2, 26.9, true); await shot('bas');
      await hoverAt(28.25, libellePdf(), { dur: 0.7, ox: 0.35 });
      const inter = page.getByRole('switch', { name: /Joindre un PDF/ })
        .or(libellePdf().locator('xpath=ancestor::*[.//input[@type="checkbox"]][1]').locator('input[type="checkbox"]')).first();
      const piste = inter.locator('xpath=..');
      await hoverAt(30.75, piste, { dur: 0.5 });
      await clickAt(31.15, piste, { dur: 0.1 });
      await peint(); anchor(31.25); await shot('pdf_active');
      await moveTo((await box(piste)).x + 25, (await box(piste)).y - 150, M.DEBUG ? 0.05 : 0.6);   // à l'écart, à droite du panneau

      // retour en haut, envoi immédiat
      await defilerPanneau(32.55, 33.35, false);
      const envoyer = page.getByRole('button', { name: /Envoyer l.e-mail maintenant/ }).first();
      await hoverAt(33.5, envoyer, { dur: 0.15 });
      await clickAt(33.65, envoyer, { dur: 0.1 });
      await page.getByRole('button', { name: /Envoi|Envoy/ }).first().waitFor({ timeout: 5000 }).catch(() => {});
      await peint(); anchor(33.75); await shot('envoi');
    },

    async messagerie() {
      const page = P();
      await page.route(M.cfg.base + '/messagerie-fr/**', r => {
        const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/messagerie-fr/', ''));
        const f = rel.startsWith('polices/') ? path.join(POL, rel.slice(8)) : path.join(DIR, rel);
        if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      // coupe franche à 36,2 : l'image de Metabase reste figée pendant le chargement
      await at(36.17); anchor(36.166);
      await page.goto(M.cfg.base + '/messagerie-fr/index.html');
      await page.waitForFunction(() => window.messageriePrete === true, null, { timeout: 20000 });
      await peint(); anchor(36.2); await shot('boite');

      const ligne = page.locator('#ligneMessage');
      await hoverAt(38.55, ligne, { dur: 0.5, ox: 0.3 });
      await hoverAt(39.2, ligne, { dur: 0.2, ox: 0.31, oy: 0.35 });
      await clickAt(39.6, ligne, { dur: 0.1, ox: 0.31, oy: 0.35 });
      await page.locator('#vueMessage').waitFor(); await peint(); anchor(39.65); await shot('message');

      // défilement par à-coups puis grand défilement jusqu'à la pièce jointe (instants de l'original)
      await moveTo(780, 520, M.DEBUG ? 0.05 : 0.5);
      const bas = await page.evaluate(() => { const v = document.getElementById('vueMessage'); return v.scrollHeight - v.clientHeight; });
      await defiler('vueMessage', 40.35, 40.55, 180);
      await defiler('vueMessage', 40.9, 41.15, 380);
      await defiler('vueMessage', 41.45, 41.75, 620);
      await defiler('vueMessage', 42.25, 42.55, 860);
      await defiler('vueMessage', 42.9, 45.1, bas);
      await shot('piece_jointe');

      const vignette = page.locator('#vignettePdf');
      await hoverAt(44.95, vignette, { dur: 0.4 });
      await clickAt(45.35, vignette, { dur: 0.1 });
      await page.locator('#pages img').first().waitFor(); await peint(); anchor(45.45);
      // curseur posé sur « Total des commandes par catégorie de produit » de la page 1 (immobile 45,5-54,5)
      const img = await page.locator('#pages img').first().boundingBox();
      await moveTo(img.x + img.width * 0.16, img.y + img.width * 1.414 * 0.53, M.DEBUG ? 0.05 : 0.5);
      anchor(45.95); await shot('pdf');
      await at(54.6); anchor(54.6);
    },
  };
};
