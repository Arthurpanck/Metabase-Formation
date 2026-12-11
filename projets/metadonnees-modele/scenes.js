/**
 * « Métadonnées d'un modèle Metabase » (création originale), Metabase 0.65.9.3 en français, plein cadre 1600×900 CSS.
 * Pas de vidéo d'origine : la VOIX donne le tempo.
 *   T(id, d)     = début de la réplique id + d secondes (temps.json une fois la voix générée, sinon storyboard.json) ;
 *   W(id, re, d) = instant du premier mot de la réplique id qui correspond à re (mots.json = Whisper de la voix finale) ;
 *                  à défaut T(id, d).
 * Le motion design (anim/) couvre l'ouverture (o1-p4) et la fin (r1, k1) : la prise Metabase ne sert que pour d1-d10.
 * Pendant l'ouverture, la page du modèle est déjà prête derrière (anchor(0) puis attente jusqu'à d1).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, anchor, shot, sleep, log, recaler } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const TEMPS = lire('temps.json');
  const MOTS = lire('mots.json');
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const ORDRE = SB.phrases.map(p => p.id);
  const suivante = (n) => ORDRE[ORDRE.indexOf(n) + 1];
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : PH[n].t;
  const finP = (n) => (suivante(n) != null ? debut(suivante(n)) : M.cfg.montage.duree);
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_']/g, '');
  function W(n, re, d = 0, k = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.filter(([w, s]) => s >= a && s <= b && re.test(norm(w)))[k];
      if (m) return +m[1].toFixed(3);
      log(`MOT INTROUVABLE ${re} dans ${n} : défaut`);
    }
    return T(n, d);
  }
  const B = M.cfg.base;
  const REPOS = { x: 1180, y: 860 };
  const zones = {};
  async function zone(nom, loc) {   // cadre réel d'un élément (zooms du montage, montage.py)
    const b = await loc.boundingBox().catch(() => null);
    if (b) zones[nom] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    fs.writeFileSync(path.join(__dirname, M.DEBUG ? 'zones.debug.json' : 'zones.json'), JSON.stringify(zones, null, 1));
  }
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  async function ancrePeinte(t) { await peint(); anchor(t); }

  /** nettoyage permanent : Metabot masqué, caractères de contrôle de la traduction (« dans\u0003… ») retirés */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n; while ((n = w.nextNode())) { if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }
        document.querySelectorAll('input[title], textarea[title]').forEach(e => e.removeAttribute('title'));
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => { if (/^Déplacer, mettre/.test(e.textContent || '')) e.style.display = 'none'; });
      };
      f(); let att = 0; const g = () => { if (!att) { att = 1; requestAnimationFrame(() => { att = 0; f(); }); } };
      if (!window.__net) { window.__net = new MutationObserver(g); window.__net.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    });
  }
  const panneau = () => P().getByRole('complementary');
  const champ = (nom) => panneau().getByRole('textbox', { name: nom, exact: true });
  /** colonne de l'éditeur de métadonnées : clic sur le TEXTE de l'en-tête (le centre du bouton ne sélectionne pas toujours) */
  const entete = (nom) => P().getByRole('columnheader', { name: new RegExp(nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).getByText(nom, { exact: true });
  async function choisirColonne(t, nom) {
    await hoverAt(t - 0.45, entete(nom), { dur: 1.6 });
    await clickAt(t, entete(nom), { dur: 0.05, pause: 60 });
    for (let i = 0; i < 60 && (await champ('Nom d’affichage').inputValue()) !== nom; i++) await sleep(100);
    if ((await champ('Nom d’affichage').inputValue()) !== nom) log('COLONNE NON CHOISIE ' + nom);
    await ancrePeinte(t + 0.15);
  }
  /** frappe lisible dans un champ (≈ 12 car./s), champ vidé d'abord */
  async function taper(t, loc, texte, vider = true, cps = 14, dur = 0.5) {
    await clickAt(t, loc, { dur });
    if (vider) { await P().keyboard.press('Control+a'); await P().keyboard.press('Delete'); }
    const t0 = t + 0.25; anchor(t0);
    for (let i = 0; i < texte.length; i++) {
      await P().keyboard.type(texte[i]);
      if (!M.DEBUG) await sleep(1000 / cps);
    }
    await P().evaluate(() => document.activeElement && document.activeElement.blur()); await sleep(M.DEBUG ? 700 : 400);   // valide le champ sans focus parasite (Tab)
    anchor(t0 + texte.length / cps + 0.1);
    return t0 + texte.length / cps;
  }
  /** clic lisible : le curseur arrive 0,45 s avant le clic (arrêt visible), puis clic sur place */
  async function cliquer(t, loc, o = {}) {
    await hoverAt(t - 0.45, loc, { dur: o.dur ?? 0.8, ox: o.ox, oy: o.oy });
    await clickAt(t, loc, { dur: 0.05, ox: o.ox, oy: o.oy, pause: 60 });
  }
  async function typeColonne(t, option) {
    await clickAt(t, champ('Type de colonne'), { dur: 0.5 });
    const opt = P().getByRole('option', { name: new RegExp(option + '$') }).first();
    await opt.waitFor({ timeout: 8000 }); await opt.scrollIntoViewIfNeeded(); await sleep(200);
    await ancrePeinte(t + 0.1);
    await hoverAt(t + 0.25, opt, { dur: 0.15, ox: 0.3 });   // la liste s'ouvre sous le curseur : survol immédiat de l'option visée
    await clickAt(t + 0.75, opt, { dur: 0.3 });
    await ancrePeinte(t + 0.85);
  }

  return {
    async attente() {
      const page = P();
      page.setDefaultTimeout(20000);
      await page.goto(B + `/model/${ids.modele}`);
      await nettoyer();
      await page.getByRole('columnheader', { name: /crm_lnk/ }).waitFor({ timeout: 30000 });
      await page.mouse.move(REPOS.x, REPOS.y, { steps: 5 });
      await sleep(800);
      anchor(0);
      await zone('entetes', page.getByRole('row').first());
      if (!M.DEBUG) { recaler(0); }
    },

    // ------------------------------------------------------------------ démonstration
    async demo() {
      const page = P();
      // d1 : le modèle et ses noms techniques (survol des en-têtes)
      anchor(T('d1', -0.3));
      await hoverAt(W('d1', /^sql/, 1.8), page.getByRole('columnheader', { name: /cust_seg_cd/ }), { dur: 2.2 });
      await hoverAt(W('d1', /^nom/, 2.2), page.getByRole('columnheader', { name: /rev_tot/ }), { dur: 0.8 });
      // d2 : menu « … » > « Modifier les métadonnées »
      const plus = page.getByRole('button', { name: 'Déplacer, mettre à la corbeille, et plus…' });
      const tMenu = W('d2', /menu/, 0.2) + 0.4;
      await cliquer(tMenu, plus, { dur: 1.6 });
      const mod = page.getByRole('menuitem', { name: /Modifier les métadonnées/ });
      await mod.waitFor(); await ancrePeinte(tMenu + 0.15);
      await zone('menu', page.getByRole('menu'));
      const tMod = Math.max(W('d2', /modifier/, 1.6) + 0.2, tMenu + 1.2);
      await cliquer(tMod, mod, { dur: 0.6, ox: 0.4 });
      await champ('Nom d’affichage').waitFor({ timeout: 20000 });
      await page.getByRole('columnheader', { name: /crm_lnk/ }).waitFor();
      await sleep(700); await ancrePeinte(tMod + 0.08);   // coupe sèche : le chargement de l'éditeur tient en 0,08 s
      await zone('panneau', panneau());
      await shot('editeur');

      // d3 : acct_id associé à Accounts > ID (nom et type repris)
      const assoc = panneau().getByRole('button', { name: /chevrondown icon$/ });
      await hoverAt(W('d3', /identifiant|abord/, 0.3), champ('Nom d’affichage'), { dur: 0.8, ox: 0.3 });
      await clickAt(W('d3', /associe/, 2.8), assoc, { dur: 0.7 });
      const acc = page.getByRole('option', { name: /Accounts/ });
      await acc.waitFor(); await ancrePeinte(W('d3', /associe/, 2.8) + 0.15);
      await zone('liste_tables', page.getByRole('listbox').last());
      await clickAt(W('d3', /accounts/, 4.8), acc, { dur: 0.5 });
      const oid = page.getByRole('option', { name: /^ID$/ }).first();
      await oid.waitFor(); await ancrePeinte(W('d3', /accounts/, 4.8) + 0.15);
      await hoverAt(W('d3', /accounts/, 4.8) + 0.3, oid, { dur: 0.15, ox: 0.3 });
      await clickAt(W('d3', /^id$/, 5.6), oid, { dur: 0.45 });
      for (let i = 0; i < 40 && (await champ('Nom d’affichage').inputValue()) !== 'ID'; i++) await sleep(100);
      await ancrePeinte(W('d3', /^id$/, 5.6) + 0.15);
      await hoverAt(W('d3', /^id$/, 5.6) + 0.5, assoc, { dur: 0.35, ox: 0.6 });
      await hoverAt(W('d3', /nom/, 7.0), champ('Nom d’affichage'), { dur: 0.8, ox: 0.15 });
      await hoverAt(W('d3', /entite/, 8.4), champ('Type de colonne'), { dur: 0.7, ox: 0.45 });
      await shot('acct');

      // d4 : cust_seg_cd -> Segment client, description, Catégorie
      await choisirColonne(W('d4', /codes/, 0.6), 'cust_seg_cd');
      const c4 = W('d4', /codes/, 0.6);
      let f4 = await taper(Math.max(W('d4', /devient/, 0.9) + 0.1, c4 + 0.15 + 1.7), champ('Nom d’affichage'), 'Segment client', true, 18, 1.7);
      f4 = await taper(Math.max(W('d4', /decri/, 3.6) - 0.5, f4 + 0.6), champ('Description'), 'Offre souscrite : BAS = Basic, BUS = Business, PRE = Premium.', true, 42);
      await typeColonne(Math.max(W('d4', /choisi|categorie/, 8.6) - 0.2, f4 + 0.4), 'Catégorie');
      await shot('segment');

      // d5 : rev_tot -> Chiffre d'affaires, Devise
      await choisirColonne(W('d5', /total/, 0.2), 'rev_tot');
      const f5 = await taper(Math.max(W('d5', /devient/, 1.0) + 0.1, W('d5', /total/, 0.2) + 0.15 + 1.7), champ('Nom d’affichage'), "Chiffre d'affaires", true, 18, 1.7);
      await typeColonne(Math.max(W('d5', /devise/, 3.6) - 0.3, f5 + 0.6), 'Devise');
      await shot('devise');

      // d6 : crm_lnk -> Fiche CRM, URL, lien « Ouvrir la fiche », vues détaillées uniquement
      await choisirColonne(W('d6', /crm/, 0.2), 'crm_lnk');
      const f6 = await taper(Math.max(W('d6', /devient/, 0.9) + 0.1, W('d6', /crm/, 0.2) + 0.15 + 1.7), champ('Nom d’affichage'), 'Fiche CRM', true, 14, 1.7);
      const tU = Math.max(W('d6', /^url/, 3.0) - 0.4, f6 + 0.9);
      await typeColonne(tU, 'URL');
      const texteLien = panneau().getByRole('combobox', { name: 'Texte du lien' });
      await texteLien.waitFor({ timeout: 8000 }).catch(() => log('champ « Texte du lien » introuvable'));
      await zone('lien', panneau().getByText('Afficher comme'));
      const f6b = await taper(Math.max(W('d6', /^texte/, 5.0), tU + 1.6), texteLien, 'Ouvrir la fiche', true, 16);
      const det = page.getByRole('radio', { name: 'Vues détaillées uniquement' });
      const tD = Math.max(W('d6', /detaillee|uniquement/, 8.0), f6b + 1.0);
      await clickAt(tD, det, { dur: 0.6, dx: 1 });
      await ancrePeinte(tD + 0.15);
      await shot('url');

      // d7 : enregistrer
      const enr = page.getByRole('button', { name: 'Enregistrer les modifications' });
      const tS = W('d7', /enregistre/, 0.2) + 0.15;
      await cliquer(tS, enr, { dur: 1.0 });
      await page.getByRole('columnheader', { name: /Segment client/ }).waitFor({ timeout: 20000 });
      await page.getByRole('button', { name: /Filtre$/ }).waitFor();
      await page.getByRole('gridcell', { name: '1', exact: true }).first().waitFor();
      await nettoyer();
      await sleep(900); await ancrePeinte(tS + 0.08);   // coupe sèche : pas d'écran « On fait de la science… » aux anciens noms
      await hoverAt(tS + 1.4, null, { xy: { x: 760, y: 560 }, dur: 1.2 });
      await shot('apres');

      // d8 : survol de l'en-tête « Segment client » -> description
      await hoverAt(W('d8', /langue/, 1.5), page.getByRole('gridcell', { name: /^6\s?199,90$/ }).first(), { dur: 1.1, ox: 0.7 });   // montants en dollars (pas d'en-tête : « Aucune description »)
      await hoverAt(W('d8', /survol/, 3.6), page.getByRole('columnheader', { name: /Segment client/ }).getByText('Segment client'), { dur: 0.8 });
      await page.getByText(/Offre souscrite/).first().waitFor({ timeout: 8000 }).catch(() => log('infobulle de description absente'));
      await ancrePeinte(W('d8', /survol/, 3.6) + 0.5);
      await zone('infobulle', page.getByText(/Offre souscrite/).first());
      await shot('infobulle');

      // d9 : clic sur un identifiant -> fiche détaillée avec « Ouvrir la fiche »
      const id1 = page.getByRole('gridcell', { name: '1', exact: true }).first();
      await cliquer(W('d9', /clic/, 0.6) + 0.2, id1, { dur: 0.9 });
      await page.getByText('Ouvrir la fiche').first().waitFor({ timeout: 15000 });
      await ancrePeinte(W('d9', /clic/, 0.6) + 0.4);
      await zone('fiche', page.getByText('Ouvrir la fiche').first());
      await hoverAt(W('d9', /lien|crm/, 4.5), page.getByText('Ouvrir la fiche').first(), { dur: 1.3 });
      await shot('fiche');
      await sleep(800);   // prise en retard : sans attente réelle, l'image figée (latence de capture 0,45 s) montrerait déjà la fiche fermée
      anchor(T('d10', -0.35));
      await page.keyboard.press('Escape');
      await page.getByText('Ouvrir la fiche').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      await page.getByRole('gridcell', { name: '1', exact: true }).first().waitFor({ timeout: 15000 });
      await page.getByRole('columnheader', { name: /Segment client/ }).waitFor();
      await sleep(600); await ancrePeinte(T('d10', -0.2));

      // d10 : nouvelle exploration à partir du modèle (Filtre) : mêmes noms ; description au survol
      const tF = W('d10', /^filtre/, 1.6);
      await cliquer(tF, page.getByRole('button', { name: /Filtre$/ }), { dur: 0.9 });
      const item = page.getByText('Segment client', { exact: true }).last();
      await item.waitFor(); await ancrePeinte(tF + 0.15);
      await zone('liste_filtre', page.getByRole('dialog').last());
      await hoverAt(W('d10', /^nom/, 2.6), item, { dur: 0.6 });
      const ic = await page.evaluate(() => [...document.querySelectorAll('.Icon-info')].map(e => e.getBoundingClientRect()).filter(b => b.width && b.y > 150).map(b => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })).pop());
      if (ic) await hoverAt(W('d10', /^description/, 4.0), null, { xy: ic, dur: 0.5 }); else log('icône ⓘ introuvable');
      await page.getByText(/Offre souscrite/).first().waitFor({ timeout: 5000 }).catch(() => log('description absente au survol de ⓘ'));
      await sleep(600); await ancrePeinte(W('d10', /^description/, 4.0) + 0.6);
      await shot('filtre');
      anchor(T('r1', 0));   // le curseur reste sur ⓘ : la description reste lisible jusqu'au fondu vers la carte
      await sleep(500); anchor(T('r1', 0.5));
    },
  };
};
