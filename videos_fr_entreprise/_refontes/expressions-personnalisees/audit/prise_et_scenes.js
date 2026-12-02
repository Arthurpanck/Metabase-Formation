/**
 * « Les expressions personnalisées dans Metabase » (refonte R1) — Metabase 0.65 en français, fenêtre 1360×800.
 * Création sans original : les instants viennent de storyboard.json (plan.py), lus par id : T('c3', 1.2) = début de la
 * phrase c3 + 1,2 s. clickAt(t, …) : le curseur ARRIVE sur la cible à t. Les diapositives (intro, cartes de section,
 * bonnes pratiques, récapitulatif) sont posées au montage (cartes.py) ; pendant ce temps la prise continue dessous.
 * Saisie : insertText lettre à lettre (pas de fermeture automatique des crochets ni des parenthèses) ; Tab valide la
 * suggestion surlignée de l'autocomplétion.
 */
const fs = require('fs');
const path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, vis } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const T = (id, off = 0) => { if (!PH[id]) throw new Error('phrase inconnue ' + id); return +(PH[id].t + off).toFixed(2); };
  const FIN = (id, off = 0) => +(PH[id].fin + off).toFixed(2);

  // ---- aides ----
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const termine = () => P().getByRole('button', { name: /^(Terminé|Mettre à jour)$/ }).filter({ visible: true }).last();
  const editeurExpr = () => P().locator('.cm-content').filter({ visible: true }).last();
  const nomChamp = () => P().getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
  const exprPerso = () => pop().getByText('Expression personnalisée', { exact: true });
  /** mémorise le cadre (px CSS) de la fenêtre de l'éditeur d'expressions -> zones.json, lu par montage.py (centres des zooms) */
  const ZONES = {};
  async function zone(nom) {
    const ed = editeurExpr();
    const cadre = ed.locator('xpath=ancestor::*[@data-element-id="mantine-popover" or @role="dialog"][1]');
    const b = (await cadre.boundingBox().catch(() => null)) || (await ed.boundingBox());
    if (!b) return;
    ZONES[nom] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(ZONES, null, 1));
  }
  /** curseur au milieu du menu ouvert (pour la molette), sans attente : la boîte est lue tout de suite */
  async function survolerMenu(t) {
    const b = await pop().boundingBox().catch(() => null);
    if (b) await hoverAt(t, null, { xy: { x: b.x + b.width / 2, y: b.y + b.height * 0.6 }, dur: 0.3 });
    else await at(t);
  }
  async function clic(ta, tc, loc, o = {}) {
    if (tc - ta > 0.12) {
      await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
      await clickAt(tc, loc, { ...o, dur: 0.05 });
    } else await clickAt(tc, loc, { ...o, dur: o.dur ?? 0.5 });
  }
  /** frappe à intervalles réguliers de t0 à t1 (une lettre à la fois) */
  /** o.mots : les mots sont insérés d'un bloc (pas de lettre à lettre) : l'autocomplétion ne propose alors que le mot
   *  complet, et jamais au passage des fonctions de date (« Mo » → month, « Sub » → datetimeSubtract : QA v1) */
  async function taper(t0, t1, texte, o = {}) {
    await at(t0); anchor(t0);
    const jetons = o.mots ? texte.match(/[A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]/g) : [...texte];
    const n = jetons.length, st = Date.now(), d = Math.max(0, (t1 - t0) * 1000);
    for (let i = 0; i < n; i++) {
      await P().keyboard.insertText(jetons[i]);
      if (!M.DEBUG) { const w = st + ((i + 1) / n) * d - Date.now(); if (w > 0) await sleep(w); }
    }
    if (t1 > t0 + 0.06) anchor(t1);
  }
  async function touche(t, k, n = 1, pas = 0.07) {
    await at(t); anchor(t);
    for (let i = 0; i < n; i++) { await P().keyboard.press(k); if (!M.DEBUG && n > 1) await sleep(pas * 1000); }
  }
  /** valide la suggestion surlignée (Tab) à t */
  async function valider(t, attendu) {
    await at(t);
    const opt = P().getByRole('listbox').filter({ visible: true }).getByRole('option', { selected: true }).filter({ hasText: attendu });
    await opt.first().waitFor({ timeout: 8000 }).catch(() => M.log('pas de suggestion « ' + attendu + ' » à ' + t));
    await sleep(100);
    await P().keyboard.press('Tab'); anchor(t);
  }
  async function attendreTable() {
    await P().locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
    await sleep(300);
  }
  const entete = (txt) => P().getByTestId('header-cell').filter({ hasText: new RegExp('^' + txt + '( \\(.*\\))?$') }).first();
  /** lignes visibles du tableau (repérées par les cellules de la 1re colonne), avec la cellule de la colonne `txt`
   *  (en-tête, texte exact ou suivi d'une unité « ($) ») : [{x, y, texte}] de haut en bas ; texte '' = case vide */
  async function colonne(txt) {
    const page = P();
    const h = await entete(txt).boundingBox();
    if (!h) throw new Error('en-tête introuvable ' + txt);
    const id = await page.getByTestId('header-cell').first().boundingBox();
    const cells = page.locator('[data-testid="cell-data"]');
    const lignes = [], dans = [];
    for (let i = 0, n = Math.min(await cells.count(), 500); i < n; i++) {
      const c = cells.nth(i), b = await c.boundingBox();
      if (!b || b.y < h.y + 10 || b.y + b.height > 800) continue;
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      if (cx > id.x && cx < id.x + id.width) lignes.push(cy);
      if (cx > h.x && cx < h.x + h.width) dans.push({ y: cy, texte: (await c.innerText()).trim() });
    }
    const x = h.x + h.width - 24;
    return lignes.sort((a, b) => a - b).map(y => {
      const c = dans.find(d => Math.abs(d.y - y) < 6);
      return { x, y, texte: c ? c.texte : '' };
    });
  }
  /** ouvre le menu d'un en-tête, engrenage, Style → Pourcentage, clic hors du panneau */
  async function stylePourcentage(t1, t2, t3, t4, t5, nomCol) {
    const page = P();
    await clic(t1 - 0.6, t1, entete(nomCol).getByText(nomCol), { dur: 0.6 });
    const engrenage = pop().getByRole('img', { name: 'gear icon' });
    await engrenage.waitFor({ timeout: 10000 }); await shot('menu_entete_' + nomCol);
    await clic(t2 - 0.3, t2, engrenage, { dur: 0.4 });
    const style = page.getByText('Style', { exact: true }).locator('xpath=following::input[1]');
    await style.waitFor({ timeout: 10000 }); await shot('reglages_' + nomCol);
    await clic(t3 - 0.5, t3, style, { dur: 0.6 });
    const pct = page.getByRole('option', { name: 'Pourcentage' });
    await pct.waitFor({ timeout: 10000 });
    await clic(t4 - 0.4, t4, pct, { dur: 0.5 });
    await sleep(300);
    await hoverAt(t5 - 0.3, null, { xy: { x: 700, y: 87 }, dur: 0.5 });        // bande vide de l'en-tête de la question
    await at(t5); await page.keyboard.press('Escape'); anchor(t5);
    await sleep(300); anchor(t5 + 0.2); await shot('pourcentage_' + nomCol);
  }
  async function ouvrirOrders() {
    const page = P();
    await page.goto(BASE + '/question/notebook');
    await page.getByText('Sample Database', { exact: true }).first().click({ timeout: 20000 }).catch(() => {});
    await page.getByText('Orders', { exact: true }).first().click({ timeout: 20000 });
    await page.getByTestId('step-preview-button').first().waitFor({ timeout: 20000 });
  }

  return {
    // 0 → 148 s : (diapositives d'introduction par-dessus) puis colonne personnalisée « Taux de remise »
    async colonne() {
      const page = P();
      await ouvrirOrders();
      await M.moveTo(900, 560, 0.05); await sleep(500);
      M.recaler(0); anchor(0); await shot('depart');

      // c1 : l'éditeur sur Orders
      // à côté de la pastille Orders, pas dessus (infobulle « Ctrl+clic… », QA v1)
      const pOrders = await M.box(page.getByRole('button', { name: 'Orders' }).first(), 1, 0.5);
      await hoverAt(T('c1', 1.2), null, { xy: { x: pOrders.x + 70, y: pOrders.y }, dur: 1.0 });
      const perso = page.getByLabel('Colonne personnalisée').first();
      await hoverAt(T('c1', 4.5), perso, { dur: 1.0 });
      // c2 : ouverture de l'éditeur d'expressions
      await clickAt(T('c2', 1.6), perso, { dur: 0.4 });
      await editeurExpr().waitFor({ timeout: 10000 }); anchor(T('c2', 1.9)); await shot('editeur_vide'); await zone('c2');
      await editeurExpr().click();
      await hoverAt(T('c2', 3.2), null, { xy: { x: 560, y: 610 }, dur: 0.8 });
      // c3 : [Dis → Discount (Tab)
      await taper(T('c3', 0.6), T('c3', 1.2), '[Dis'); await shot('suggestion_discount');
      await valider(T('c3', 4.9), 'Discount');
      // c4 : / [Subtotal]
      await taper(T('c4', 0.3), T('c4', 0.7), ' / ');
      await taper(T('c4', 1.7), T('c4', 2.2), '[Subt');
      await valider(T('c4', 2.9), 'Subtotal'); await shot('formule_remise');
      // c5 : nom, Terminé
      await clic(T('c5', 0.8), T('c5', 1.2), nomChamp(), { dur: 0.6 });
      await taper(T('c5', 1.1), T('c5', 2.5), 'Taux de remise'); await shot('nom_remise');
      await clic(T('c5', 2.9), T('c5', 3.3), termine(), { dur: 0.5 });
      // c6 : Visualiser
      await clic(T('c6', 0.0), T('c6', 0.3), visualiser(), { dur: 0.6 });
      await attendreTable(); anchor(T('c6', 1.4)); await shot('table_remise');
      // c7 : cases vides (pas de survol de l'en-tête : carte « Aucune description »)
      const vides = (await colonne('Taux de remise')).filter(c => c.texte === '');
      const disc = (await colonne('Discount')).filter(c => c.texte === '');
      if (vides.length < 3) M.log('peu de cases vides : ' + vides.length);
      const tr = await colonne('Taux de remise');
      await hoverAt(T('c6', 3.2), null, { xy: tr.find(c => c.texte) || tr[0], dur: 1.0 });
      await hoverAt(T('c7', 2.6), null, { xy: disc[2] || { x: 900, y: 300 }, dur: 1.0 });
      await hoverAt(T('c7', 4.6), null, { xy: vides[4] || { x: 1100, y: 350 }, dur: 1.0 });
      await hoverAt(T('c7', 6.6), null, { xy: vides[8] || { x: 1100, y: 450 }, dur: 0.8 });
      await shot('cases_vides');
      // c8 : retour à l'éditeur, clic sur la colonne
      const btnEditeur = page.getByRole('button', { name: /Éditeur/ }).first();
      await clic(T('c8', 1.0), T('c8', 1.6), btnEditeur, { dur: 0.8 });
      const pastille = page.getByText('Taux de remise', { exact: true }).first();
      await pastille.waitFor({ timeout: 15000 }); anchor(T('c8', 2.0)); await shot('notebook_retour');
      await clic(T('c8', 3.0), T('c8', 3.6), pastille, { dur: 0.6 });
      await editeurExpr().waitFor({ timeout: 10000 }); anchor(T('c8', 3.9)); await shot('edition_colonne'); await zone('c9');
      // c9 : coalesce([Discount], 0) / [Subtotal]
      // « on entoure » : coalesce( devant [Discount], puis , 0) derrière (pas de retape de toute l'expression, QA v1)
      await at(T('c9', 0.1)); await editeurExpr().click(); await page.keyboard.press('Control+Home'); anchor(T('c9', 0.1));
      await hoverAt(T('c9', 0.3), null, { xy: { x: 560, y: 610 }, dur: 0.3 });
      await taper(T('c9', 1.0), T('c9', 1.6), 'coalesce(', { mots: true });
      await touche(T('c9', 2.0), 'ArrowRight', 10, 0.03);
      await taper(T('c9', 2.6), T('c9', 3.0), ', 0)');
      await sleep(200); await shot('coalesce');
      // c10 : valider, visualiser
      await clic(T('c10', 0.1), T('c10', 0.4), termine(), { dur: 0.5 });
      await clic(T('c10', 1.2), T('c10', 1.5), visualiser(), { dur: 0.6 });
      await attendreTable(); anchor(T('c10', 2.6)); await shot('table_zeros');
      const zeros = await colonne('Taux de remise');
      await hoverAt(FIN('c10', -0.2), null, { xy: zeros[3] || { x: 1100, y: 350 }, dur: 0.8 });
      // c11 : style Pourcentage
      await stylePourcentage(T('c11', 2.3), T('c11', 3.1), T('c11', 4.0), T('c11', 4.9), T('c11', 5.6), 'Taux de remise');
      // c12 : lecture des pourcentages
      const pc = await colonne('Taux de remise');
      const nonNul = pc.filter(c => c.texte && !/^0(,0+)?\s?%$/.test(c.texte));
      await hoverAt(T('c12', 0.8), null, { xy: (nonNul[0] || pc[2]), dur: 0.8 });
      await hoverAt(T('c12', 2.6), null, { xy: (nonNul[1] || pc[6]), dur: 0.8 });
      await shot('pourcentages');
    },

    // 148 → 234 s : bien écrire une expression (case, erreur de guillemets, mise en forme, navigateur de fonctions)
    async ecrire() {
      const page = P();
      // s2 (sous la carte) : retour à l'éditeur, nouvelle colonne personnalisée
      const btnEditeur = page.getByRole('button', { name: /Éditeur/ }).first();
      await clickAt(T('s2', 0.6), btnEditeur, { dur: 0.5 });
      const etape = page.getByText('Taux de remise', { exact: true }).first();
      await etape.waitFor({ timeout: 15000 });
      const plus = page.locator('[data-testid="expression-step"], [data-testid^="step-expression"]').getByLabel('add icon').first();
      const plusLoc = (await vis(plus)) ? plus : etape.locator('xpath=ancestor::*[.//*[@aria-label="add icon"]][1]').getByLabel('add icon').first();
      await clickAt(T('s2', 2.0), plusLoc, { dur: 0.6 });
      await editeurExpr().waitFor({ timeout: 10000 }); anchor(T('s2', 2.3)); await shot('editeur_vide_2'); await zone('e1');
      await editeurExpr().click();
      // e1 / e2 : raccourcis
      await hoverAt(T('e1', 2.0), null, { xy: { x: 500, y: 560 }, dur: 1.0 });
      await hoverAt(T('e2', 2.0), page.getByRole('button', { name: /Combiner des colonnes/ }).first(), { dur: 1.0 });
      await hoverAt(FIN('e2', -0.4), null, { xy: { x: 560, y: 600 }, dur: 0.8 });
      // e3 : « ca » → autocomplétion
      await taper(T('e3', 2.2), T('e3', 2.5), 'ca'); await sleep(300); await shot('autocompletion_ca');
      // e4 : « se( » → case( et son aide (pas de Tab : il insérerait le modèle d'arguments « condition, sortie, … »)
      await taper(T('e4', 0.9), T('e4', 1.1), 'se'); await taper(T('e4', 2.2), T('e4', 2.2), '('); await sleep(400); await shot('aide_case');
      // e5 : [Subtotal] > 100, "Grande"
      await taper(T('e5', 1.6), T('e5', 4.6), '[Subtotal] > 100, "Grande"', { mots: true });
      // e6 : , [Subtotal] > 50, Moyenne   (sans guillemets : erreur volontaire)
      await taper(T('e6', 0.2), T('e6', 2.6), ', [Subtotal] > 50, Moyenne)', { mots: true });
      await sleep(500); await shot('erreur_moyenne');
      // e7 : message d'erreur, Terminé grisé
      await hoverAt(T('e7', 1.4), page.getByText(/Colonne inconnue/).first(), { dur: 0.8 });
      await hoverAt(T('e7', 4.6), termine(), { dur: 0.8 });
      // e8 : correction, puis la valeur par défaut
      await hoverAt(T('e8', 0.3), null, { xy: { x: 560, y: 610 }, dur: 0.6 });
      // la parenthèse finale reste en place : « l'erreur disparaît » est vrai dès la correction (QA v1)
      await touche(T('e8', 0.4), 'ArrowLeft', 1);
      await touche(T('e8', 0.6), 'Backspace', 7, 0.06);
      await taper(T('e8', 1.3), T('e8', 2.2), '"Moyenne"', { mots: true }); await sleep(300); await shot('correction');
      await taper(T('e8', 3.8), T('e8', 5.0), ', "Petite"', { mots: true }); await shot('case_complet');
      await touche(T('e8', 5.3), 'End'); await sleep(300);    // curseur derrière « ) » : la bulle d'aide de case se ferme
      // e9 : l'ordre des conditions (survol de la ligne)
      const ligne = await page.locator('.cm-line').filter({ visible: true }).first().boundingBox();
      if (ligne) {
        await hoverAt(T('e9', 1.4), null, { xy: { x: ligne.x + 150, y: ligne.y + ligne.height + 14 }, dur: 0.8 });
        await hoverAt(T('e9', 5.0), null, { xy: { x: ligne.x + 230, y: ligne.y + ligne.height + 14 }, dur: 0.8 });
      }
      // e10 : mise en forme automatique
      const fmt = page.getByLabel('Auto-format').filter({ visible: true }).first();
      await clic(T('e10', 0.4), T('e10', 0.9), fmt, { dur: 0.6 });
      await sleep(500); anchor(T('e10', 1.2)); await shot('mis_en_forme'); await zone('e10');
      // e11 : navigateur de fonctions
      // survol seulement : ouvert, le navigateur commence par « Conversions : date, datetime… » (aucune date à l'écran)
      const nav = page.getByLabel('Navigateur de fonctions').filter({ visible: true }).first();
      await hoverAt(T('e11', 1.7), nav, { dur: 0.7 });
      await sleep(700); anchor(T('e11', 2.3)); await shot('navigateur');
      await hoverAt(FIN('e11', -0.2), null, { xy: { x: 560, y: 610 }, dur: 0.8 });
      // e12 : nom, Terminé
      await clic(T('e12', 0.6), T('e12', 1.0), nomChamp(), { dur: 0.6 });
      await taper(T('e12', 1.1), T('e12', 2.2), 'Taille de commande');
      await clic(T('e12', 2.6), T('e12', 2.9), termine(), { dur: 0.5 });
      await page.getByText('Taille de commande', { exact: true }).first().waitFor({ timeout: 10000 });
      anchor(T('e12', 3.2)); await shot('deux_colonnes');
    },

    // 234 → 300 s : deux filtres (ET), puis une expression de filtre (OU)
    async filtre() {
      const page = P();
      // avec une étape « Colonne personnalisée » et sans filtre ni résumé, 0.65 affiche les boutons d'étapes
      // « Filtre / Résumer / Trier / Limite de lignes »
      const btnFiltre = () => page.getByRole('button', { name: 'Filtre', exact: true }).filter({ visible: true }).first();
      const ajoutTxt = page.getByText('Ajoutez des filtres pour affiner votre réponse');
      const ajout = (await vis(ajoutTxt)) ? ajoutTxt : btnFiltre();
      await hoverAt(T('f1', 4.2), ajout, { dur: 0.8 });
      // f2 : Total > 100
      await clickAt(T('f2', 0.6), ajout, { dur: 0.4 });
      const total = pop().getByText('Total', { exact: true });
      await total.waitFor({ timeout: 10000 }); anchor(T('f2', 0.9)); await shot('colonnes_filtre');
      await clic(T('f2', 1.6), T('f2', 2.0), total, { dur: 0.6 });
      const op = page.getByRole('button', { name: 'Opérateur de filtre' });
      await op.waitFor({ timeout: 10000 });
      await clic(T('f2', 2.4), T('f2', 2.6), op, { dur: 0.4 });
      await clic(T('f2', 2.9), T('f2', 3.1), page.getByRole('menuitem', { name: 'Supérieur à' }), { dur: 0.3 });
      const champ = () => pop().getByRole('textbox').first();
      await clic(T('f2', 3.3), T('f2', 3.5), champ(), { dur: 0.3 });
      await taper(T('f2', 3.6), T('f2', 3.9), '100');
      await clic(T('f2', 4.6), T('f2', 5.0), pop().getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.5 });
      const etape = page.getByTestId('step-filter-0-0');
      await etape.getByText(/Total est supérieur à 100/).waitFor({ timeout: 10000 }).catch(() => {});
      anchor(T('f2', 5.3)); await shot('filtre_1');
      // f3 : Quantity > 4
      await clic(T('f3', 0.2), T('f3', 0.5), etape.getByLabel('add icon').first(), { dur: 0.6 });
      await clic(T('f3', 0.6), T('f3', 0.8), pop().getByText('Quantity', { exact: true }), { dur: 0.3 });
      await clic(T('f3', 1.1), T('f3', 1.3), page.getByRole('button', { name: 'Opérateur de filtre' }), { dur: 0.3 });
      await clic(T('f3', 1.6), T('f3', 1.8), page.getByRole('menuitem', { name: 'Supérieur à' }), { dur: 0.3 });
      await clic(T('f3', 2.0), T('f3', 2.2), champ(), { dur: 0.3 });
      await taper(T('f3', 2.3), T('f3', 2.4), '4');
      await clic(T('f3', 3.0), T('f3', 3.4), pop().getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.4 });
      await etape.getByText(/Quantity est supérieur à 4/).waitFor({ timeout: 10000 }).catch(() => {});
      anchor(T('f3', 3.7)); await shot('filtre_2');
      // A1 (audit) : on VISUALISE le résultat des deux filtres (un ET), puis retour à l'éditeur. Tout ce qui suit f3 est
      // décalé : f4 de +2,0 s, f5 et la suite de +3,7 s (D). Prise partielle raccordée dans la vidéo à 224,2 et 237,2 s.
      const D4 = 2.0, D = 3.7;
      const T4 = (o) => +(T('f4', o) + D4).toFixed(2), T5 = (o) => +(T('f5', o) + D).toFixed(2);
      await clic(T('f3', 4.3), T('f3', 4.8), visualiser(), { dur: 0.7 });
      await attendreTable(); anchor(T('f3', 5.9)); await shot('table_et');
      {
        const ht = await entete('Total').boundingBox(), hq = await entete('Quantity').boundingBox();
        ZONES.table_et = { total: ht, quantity: hq }; fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(ZONES, null, 1));
        const tot = await colonne('Total'), qte = await colonne('Quantity');
        const k = Math.min(3, tot.length - 1);
        const q = qte.reduce((m, c) => (Math.abs(c.y - tot[k].y) < Math.abs(m.y - tot[k].y) ? c : m), qte[0]);
        // « …qui remplissent les deux conditions » : Total, puis Quantity de la même ligne
        await hoverAt(T4(4.0), null, { xy: tot[k], dur: 0.9 });
        await hoverAt(T4(5.3), null, { xy: q, dur: 0.9 }); await shot('ligne_et');
      }
      // retour à l'éditeur (après le dézoom)
      const btnEd = page.getByRole('button', { name: /Éditeur/ }).first();
      await clic(T4(7.9), T4(8.4), btnEd, { dur: 0.8 });
      await etape.getByText(/Quantity est supérieur à 4/).waitFor({ timeout: 15000 });
      anchor(T4(8.8)); await shot('retour_editeur');
      // f5 : suppression des deux filtres, Filtre → Expression personnalisée (gestes posés sur les mots)
      const croix = () => etape.getByLabel('close icon').first();
      await clic(T5(0.7), T5(1.3), croix(), { dur: 0.8 });
      await sleep(200);
      await clic(T5(1.8), T5(2.2), croix(), { dur: 0.4 });
      await sleep(300); await shot('filtres_retires');
      const ajout2 = (await vis(ajoutTxt)) ? ajoutTxt : btnFiltre();
      await clic(T5(2.8), T5(3.4), ajout2, { dur: 0.6 });
      await exprPerso().waitFor({ timeout: 10000 }); anchor(T5(3.6));
      await hoverAt(T5(3.8), pop().getByText('Created At', { exact: true }).first(), { dur: 0.3 });
      await at(T5(3.9)); await page.mouse.wheel(0, 600); await sleep(250); anchor(T5(4.1));
      await clic(T5(4.2), T5(4.6), exprPerso(), { dur: 0.4 });
      await editeurExpr().waitFor({ timeout: 10000 }); anchor(T5(5.3)); await shot('editeur_filtre'); await zone('f6');
      await at(T('f6', 0.3) + D); anchor(T('f6', 0.3) + D);
      return;   // A1 : la suite n'est pas refilmée
      await editeurExpr().click();
      await hoverAt(T('f6', 0.6), null, { xy: { x: 560, y: 600 }, dur: 0.6 });
      // f6 : ([Total] > 100) OR ([Quantity] > 4)
      await taper(T('f6', 2.6), T('f6', 4.3), '([Total] > 100)', { mots: true });
      await taper(T('f6', 4.4), T('f6', 4.8), ' OR ');
      await taper(T('f6', 5.0), T('f6', 6.9), '([Quantity] > 4)', { mots: true });
      await sleep(300); await shot('expression_ou');
      // f7 : Terminé, Visualiser
      await clic(T('f7', 0.1), T('f7', 0.4), termine(), { dur: 0.5 });
      await clic(T('f7', 0.7), T('f7', 1.0), visualiser(), { dur: 0.5 });
      await attendreTable(); anchor(T('f7', 2.2)); await shot('table_ou');
      // f8 : une commande de moins de 100 gardée par sa quantité
      const tot = await colonne('Total'), qte = await colonne('Quantity');
      const nb = (s) => parseFloat(s.replace(/\s/g, '').replace(',', '.'));
      const i = tot.findIndex(c => nb(c.texte) < 100);
      if (i < 0) M.log('aucune commande < 100 visible');
      const k = Math.max(0, i);
      await hoverAt(T('f8', 1.6), null, { xy: tot[k], dur: 0.8 });
      const q = qte.reduce((m, c) => (Math.abs(c.y - tot[k].y) < Math.abs(m.y - tot[k].y) ? c : m), qte[0]);
      await hoverAt(T('f8', 3.6), null, { xy: q, dur: 0.8 }); await shot('commande_ou');
      // f9 : colonne Taille de commande
      const tc = await colonne('Taille de commande');
      await hoverAt(T('f9', 2.2), null, { xy: tc[1] || tc[0], dur: 1.0 });
      await hoverAt(T('f9', 4.2), null, { xy: tc[3] || tc[0], dur: 0.8 }); await shot('taille_commande');
    },

    // 300 → 383 s : agrégations personnalisées (CountIf, Distinct, ratio) par Taille de commande, puis Share sur Products
    async agregation() {
      const page = P();
      // s4 (sous la carte) : éditeur, filtre retiré
      await clickAt(T('s4', 0.4), page.getByRole('button', { name: /Éditeur/ }).first(), { dur: 0.5 });
      const etape = page.getByTestId('step-filter-0-0');
      await etape.waitFor({ timeout: 15000 });
      await clickAt(T('s4', 1.6), etape.getByLabel('close icon').first(), { dur: 0.5 });
      await sleep(300); anchor(T('s4', 1.9)); await shot('sans_filtre');
      const metTxt = page.getByText('Choisissez une fonction ou une métrique');
      const metrique = (await vis(metTxt)) ? metTxt : page.getByRole('button', { name: 'Résumer', exact: true }).filter({ visible: true }).first();
      await hoverAt(T('s4', 3.2), metrique, { dur: 0.6 });
      // a1 : Résumer → Expression personnalisée
      await clic(T('a1', 1.4), T('a1', 1.8), metrique, { dur: 0.5 });
      await exprPerso().waitFor({ timeout: 10000 }).catch(async () => {
        await sleep(300); await metTxt.click(); await exprPerso().waitFor({ timeout: 10000 }); }); anchor(T('a1', 2.0)); await shot('menu_resumer');
      await survolerMenu(T('a1', 2.6));
      await page.mouse.wheel(0, 600); await sleep(250); anchor(T('a1', 2.9));
      await clic(T('a1', 3.6), T('a1', 3.9), exprPerso(), { dur: 0.4 });
      await editeurExpr().waitFor({ timeout: 10000 }); anchor(T('a1', 4.2)); await zone('a2');
      await editeurExpr().click();
      await hoverAt(T('a1', 4.6), null, { xy: { x: 560, y: 600 }, dur: 0.5 });
      // a2 : CountIf([Discount] > 0) « Commandes avec remise »
      await taper(T('a2', 0.4), T('a2', 2.6), 'CountIf([Discount] > 0)', { mots: true }); await shot('countif');
      await clic(T('a2', 4.6), T('a2', 4.9), nomChamp(), { dur: 0.5 });
      await taper(T('a2', 5.1), T('a2', 6.3), 'Commandes avec remise');
      await clic(T('a2', 6.6), T('a2', 6.9), termine(), { dur: 0.4 });
      const step = page.getByTestId('aggregate-step');
      await step.getByText('Commandes avec remise').waitFor({ timeout: 10000 }); anchor(T('a2', 7.2));
      // a3 : Distinct([User ID]) « Clients »
      async function autre(ta, tb, expr, t0, t1, nom, tn0, tn1, tok) {
        await clic(ta - 0.4, ta, step.getByLabel('add icon').first(), { dur: 0.5 });
        await clic(tb - 0.4, tb, exprPerso(), { dur: 0.4 });
        await editeurExpr().waitFor({ timeout: 10000 }); await editeurExpr().click(); await zone(nom);
        await taper(t0, t1, expr, { mots: true });
        await clic(tn0 - 0.4, tn0, nomChamp(), { dur: 0.4 });
        await taper(tn0 + 0.1, tn1, nom);
        await clic(tok - 0.4, tok, termine(), { dur: 0.4 });
        await step.getByText(nom).waitFor({ timeout: 10000 }); anchor(tok + 0.2); await shot('agreg_' + nom);
      }
      await autre(T('a3', 0.3), T('a3', 0.9), 'Distinct([User ID])', T('a3', 1.2), T('a3', 2.8), 'Clients', T('a3', 3.1), T('a3', 3.5), T('a3', 4.4));
      await autre(T('a4', 0.3), T('a4', 0.9), 'Sum([Discount]) / Sum([Subtotal])', T('a4', 1.4), T('a4', 5.2), 'Taux de remise global',
        T('a4', 6.0), T('a4', 7.2), T('a4', 7.8));
      // a5 : regrouper par Taille de commande
      const grp = page.getByText('Choisissez une colonne pour regrouper par');
      await clic(T('a5', 0.2), T('a5', 0.5), grp, { dur: 0.5 });
      const taille = pop().getByText('Taille de commande', { exact: true }).first();
      await taille.waitFor({ timeout: 10000 }); anchor(T('a5', 0.8)); await shot('regrouper');
      await clic(T('a5', 1.2), T('a5', 1.6), taille, { dur: 0.5 });
      await sleep(300); anchor(T('a5', 1.9)); await shot('editeur_resume');
      // a6 : Visualiser, style Pourcentage du taux global
      await clic(T('a6', 0.0), T('a6', 0.3), visualiser(), { dur: 0.5 });
      await page.getByText('Petite', { exact: true }).first().waitFor({ timeout: 30000 }); await sleep(300);
      anchor(T('a6', 0.9)); await shot('resume');
      await stylePourcentage(T('a6', 1.9), T('a6', 2.6), T('a6', 3.3), T('a6', 4.0), T('a6', 4.7), 'Taux de remise global');
      // a7 : lecture
      const tx = await colonne('Taux de remise global');
      const lignes = await colonne('Taille de commande');
      const ligneDe = (nom) => { const l = lignes.find(c => c.texte === nom); return l ? tx.reduce((m, c) => (Math.abs(c.y - l.y) < Math.abs(m.y - l.y) ? c : m), tx[0]) : tx[0]; };
      await hoverAt(T('a7', 2.0), null, { xy: ligneDe('Petite'), dur: 0.8 });
      await hoverAt(T('a7', 4.2), null, { xy: ligneDe('Grande'), dur: 0.8 }); await shot('constat');
      // a8 : Nouveau → Question → Products
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await clic(T('a8', 0.2), T('a8', 0.5), nouveau, { dur: 0.5 });
      const q = page.getByRole('menuitem', { name: 'Question' });
      await q.waitFor({ timeout: 10000 });
      await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; if (a.getAttribute('href')) a.setAttribute('href', '/question/notebook'); }).catch(() => {});
      await clic(T('a8', 0.9), T('a8', 1.2), q, { dur: 0.4 });
      const base = page.getByText('Sample Database', { exact: true }).first();
      await base.waitFor({ timeout: 20000 });
      await clic(T('a8', 2.2), T('a8', 2.5), base, { dur: 0.5 });
      const tab = page.getByText('Products', { exact: true }).first();
      await tab.waitFor({ timeout: 10000 });
      await clic(T('a8', 3.4), T('a8', 3.8), tab, { dur: 0.5 });
      await page.getByTestId('step-preview-button').first().waitFor({ timeout: 20000 }); anchor(T('a8', 4.2)); await shot('products');
      // a9 : Share([Rating] > 4)
      const met2 = page.getByText('Choisissez une fonction ou une métrique');
      await clic(T('a8', 5.0), T('a8', 5.4), met2, { dur: 0.6 });
      await exprPerso().waitFor({ timeout: 10000 });
      await survolerMenu(T('a9', 0.2));
      await page.mouse.wheel(0, 600); await sleep(250); anchor(T('a9', 0.4));
      await clic(T('a9', 0.8), T('a9', 1.1), exprPerso(), { dur: 0.4 });
      await editeurExpr().waitFor({ timeout: 10000 }); await editeurExpr().click(); anchor(T('a9', 1.3)); await zone('a9');
      await taper(T('a9', 1.6), T('a9', 4.6), 'Share([Rating] > 4)', { mots: true }); await shot('share');
      await clic(T('a9', 5.0), T('a9', 5.3), nomChamp(), { dur: 0.4 });
      await taper(T('a9', 5.4), T('a9', 7.0), 'Part des produits bien notés');
      await clic(T('a9', 7.4), T('a9', 7.8), termine(), { dur: 0.4 });
      // a10 : Visualiser → 38 %
      await clic(T('a10', 0.0), T('a10', 0.3), visualiser(), { dur: 0.5 });
      await page.getByText(/^38\s?%$/).first().waitFor({ timeout: 30000 });
      anchor(T('a10', 0.9)); await shot('resultat_38');
      await hoverAt(T('a10', 1.8), page.getByText(/^38\s?%$/).first(), { dur: 1.0 });
      // a11 : Résumer → Category, Barres
      const resumer = page.getByRole('button', { name: /Résumer/ }).first();
      await clic(T('a11', 0.0), T('a11', 0.3), resumer, { dur: 0.5 });
      const cat = page.getByRole('complementary').getByText('Category', { exact: true }).first();
      await cat.waitFor({ timeout: 10000 }); anchor(T('a11', 0.6));
      await clic(T('a11', 1.0), T('a11', 1.3), cat, { dur: 0.5 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 }); anchor(T('a11', 1.7));
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true });
      await clic(T('a11', 2.0), T('a11', 2.3), visu, { dur: 0.5 });
      const barres = page.getByText('Barres', { exact: true });
      await barres.waitFor({ timeout: 10000 });
      await clic(T('a11', 2.7), T('a11', 3.0), barres, { dy: -36, dur: 0.4 });
      await page.locator('main svg').first().waitFor({ timeout: 20000 }); await sleep(700);
      anchor(T('a11', 3.4)); await shot('barres');
      const loc = page.locator('main svg path[fill], main svg rect[fill]'), bs = [];
      for (let i = 0, n = await loc.count(); i < n; i++) { const b = await loc.nth(i).boundingBox(); if (b && b.width > 30 && b.height > 30 && b.width < 600) bs.push(b); }
      bs.sort((a, b) => a.x - b.x);
      if (bs.length >= 4) {
        const g = { x: bs[2].x + bs[2].width / 2, y: bs[2].y + bs[2].height * 0.55 };
        await hoverAt(T('a11', 3.8), null, { xy: { x: g.x, y: bs[2].y + bs[2].height + 40 }, dur: 0.5 });
        await hoverAt(T('a11', 4.3), null, { xy: g, dur: 0.4 });
        await hoverAt(T('a11', 4.6), null, { xy: { x: g.x + 3, y: g.y + 2 }, dur: 0.2 }); await shot('gizmo');
      } else M.log('barres introuvables : ' + bs.length);
      await hoverAt(FIN('a11', 0.6), null, { xy: { x: 1250, y: 200 }, dur: 0.5 });
      await at(SB.duree); anchor(SB.duree);
    },
  };
};
