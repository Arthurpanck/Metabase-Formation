/**
 * « New in Metabase 56: Joins with custom expressions » (048) — Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt(t, …) : le curseur ARRIVE sur la cible à t.
 * 0 → 6,65 : face cam de l'original → carte de titre FR (montage.intro) par-dessus l'accueil filmé.
 * Écarts de version : choix des données en mini-menu (Sample Database → Accounts) au lieu de la fenêtre
 * « Pick your starting data » ; idem pour la table à joindre (étape « Sample Database » en plus, faite vite).
 * Déc. 2026 : la démo de la constante « 1 = 1 » (original 18,8 → 44,6) est RETIRÉE (montage.coupes) : à gauche, la liste
 * Accounts ouverte d'office → survol First Name / Last Name → « Expression personnalisée » → collage → « Terminé » ; la
 * liste People s'ouvre d'office → « Name » ; puis ▶ « Aperçu ». Instants = original (2ᵉ partie : 44,6 → 67,4).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, vis, log } = M;
  const P = () => M.page;
  const FORMULE = 'concat([First Name], " ", [Last Name])';

  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const nouveau = () => P().getByRole('button', { name: 'Nouveau' }).first();
  const termine = () => P().getByRole('button', { name: /^(Terminé|Mettre à jour)$/ }).filter({ visible: true }).last();
  const gauche = () => P().getByRole('button', { name: /^Colonne de gauche/ });
  const droite = () => P().getByRole('button', { name: /^Colonne de droite/ });
  const exprPerso = () => pop().getByText('Expression personnalisée', { exact: true }).last();
  const retour = () => pop().getByText('Expression personnalisée', { exact: true }).first();
  const editeur = () => pop().locator('.cm-content').first();
  const option = (nom) => pop().getByText(nom, { exact: true }).first();

  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    if (tc - ta > 0.12) {
      await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
      await clickAt(tc, loc, { ...o, dur: 0.05 });
    } else await clickAt(tc, loc, { ...o, dur: o.dur ?? 0.5 });
  }
  /** molette régulière de t0 à t1 sur la liste de colonnes ouverte (curseur posé dessus) */
  async function molette(t0, t1, dy, n = 10) {
    await at(t0); anchor(t0);
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); if (!M.DEBUG) await sleep(((t1 - t0) * 1000) / n); }
    await sleep(120); anchor(t1);
  }
  /** texte de l'éditeur d'expression (contrôle) */
  const texteEditeur = () => editeur().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => {
    const c = l.cloneNode(true); c.querySelectorAll('.cm-placeholder').forEach(x => x.remove()); return c.textContent; }).join('\n'));
  async function verifier(attendu) {
    const t = await texteEditeur();
    if (t !== attendu) throw new Error(`éditeur : « ${t} » au lieu de « ${attendu} »`);
  }
  /** attend la liste de colonnes (titre de table) ouverte d'office */
  async function attendreListe(table) {
    await pop().getByText(table, { exact: true }).first().waitFor({ timeout: 10000 });
    await sleep(250);
  }

  return {
    async jointure() {
      const page = P();
      // ---- mise en place (hors tempo) : accueil ----
      await page.goto(M.cfg.base + '/');
      await nouveau().waitFor({ timeout: 30000 });
      await page.getByText(/Essayez ces radiographies/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await M.moveTo(1074, 195, 0.05);            // position du curseur de l'original à 7,0 s (0,741 × 0,229 de la fenêtre)
      await sleep(800);
      M.recaler(0); anchor(0); await shot('accueil');

      // ---- 8,0 → 12,3 : Nouveau → Question → Sample Database → Accounts ----
      await clic(8.0, 8.15, nouveau(), { dur: 0.9, ox: 0.6 });
      const q = page.getByRole('menuitem', { name: 'Question' });
      await q.waitFor({ timeout: 10000 });
      await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; if (a.getAttribute('href')) a.setAttribute('href', '/question/notebook'); }).catch(() => {});
      await clic(8.75, 9.15, q, { dur: 0.45, ox: 0.35 });
      const sdb = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).first();
      await sdb.waitFor({ timeout: 20000 }); await sleep(150); anchor(9.4);
      await shot('choisir_donnees');
      // l'original survole la liste (People) de 9,5 à 11,5 : ici, le mini-menu → « Sample Database » (étape en plus)
      await clic(10.2, 10.9, sdb, { dur: 0.7, ox: 0.4 });
      const accounts = page.getByText('Accounts', { exact: true }).filter({ visible: true }).first();
      await accounts.waitFor({ timeout: 10000 }); await sleep(100); anchor(11.1);
      await shot('tables');
      await clic(11.75, 12.05, accounts, { dur: 0.5, ox: 0.4 });
      const joindre = page.getByRole('button', { name: 'Joindre des données' });
      await joindre.waitFor({ timeout: 20000 }); await sleep(150); anchor(12.3);
      await shot('editeur_accounts');

      // ---- 13,6 → 15,5 : Joindre des données → People ----
      await clic(13.6, 13.95, joindre, { dur: 0.9 });
      const people = () => pop().getByText('People', { exact: true }).first();
      const sdb2 = pop().getByText('Sample Database', { exact: true }).first();
      await sdb2.or(people()).first().waitFor({ timeout: 10000 });
      await shot('joindre_liste');
      if (!(await vis(people()))) await clic(14.3, 14.4, sdb2, { dur: 0.3, ox: 0.4 });   // étape en plus, faite vite
      await people().waitFor({ timeout: 10000 });
      await clic(14.75, 15.1, people(), { dur: 0.3, ox: 0.4 });
      await attendreListe('Accounts'); anchor(15.5);
      await shot('liste_gauche');

      // ---- 16,2 → 18,8 : la liste Accounts reste ouverte, survol (comme l'original à 17,75 et 18,9) ----
      await hoverAt(17.2, option('Email'), { dur: 1.0, ox: 0.6 });
      await hoverAt(18.6, option('Plan'), { dur: 0.8, ox: 0.5 });
      // ---- COUPE 18,8 → 44,6 (montage.coupes) : la démo « 1 = 1 » de l'original n'est pas jouée ----
      await at(18.8); anchor(18.8); anchor(44.6);

      // ---- 44,9 → 50,75 : First Name / Last Name → « Expression personnalisée » (instants de la 2ᵉ partie de l'original) ----
      await hoverAt(45.8, option('First Name'), { dur: 0.9, ox: 0.5 });
      await hoverAt(47.0, option('Last Name'), { dur: 0.6, ox: 0.5 });
      await hoverAt(48.0, option('First Name'), { dur: 0.5, ox: 0.45 });       // QA : retour sur First Name, défilement vers 48,8
      await molette(48.6, 49.3, 700);
      await clic(50.1, 50.5, exprPerso(), { dur: 0.4, ox: 0.35 });
      await editeur().waitFor({ timeout: 10000 }); await sleep(150); anchor(50.75);
      await shot('editeur_gauche');

      // ---- 52,0 → 58,97 : collage de la formule, lecture, « Terminé » ----
      const p0 = await M.box(editeur(), 0.4, 0.5);
      await hoverAt(52.0, null, { xy: p0, dur: 1.2 });
      if ((await texteEditeur()) !== '') throw new Error('éditeur d\'expression non vide à l\'ouverture');
      await at(53.55); anchor(53.55);
      await P().keyboard.insertText(FORMULE);             // collage (l'original colle la formule)
      await sleep(80); anchor(53.9);
      // pas d'Échap : il fermerait l'éditeur entier ; pas d'Entrée : elle ajouterait une ligne
      if (await vis(P().getByRole('listbox').filter({ visible: true }))) log('ATTENTION liste de suggestions ouverte après le collage');
      await verifier(FORMULE);
      await shot('formule');
      const ligne = pop().locator('.cm-line').first();
      await hoverAt(55.4, null, { xy: await M.box(ligne, 0.15, 0.5), dur: 0.8 });
      await hoverAt(57.2, null, { xy: await M.box(ligne, 0.45, 0.5), dur: 1.2 });
      if (!/^Terminé$/.test((await termine().innerText()).trim())) throw new Error('bouton de validation ≠ « Terminé »');
      await clic(58.5, 58.97, termine(), { dur: 1.0 });
      await attendreListe('People'); anchor(59.2);        // la liste de droite (People) s'ouvre d'office
      await shot('liste_droite');

      // ---- 59,6 → 60,9 : à droite, colonne « Name » (dans l'original : choisie à 41,05, avant la coupe) ----
      await clic(60.5, 60.9, option('Name'), { dur: 0.9, ox: 0.4 });
      await droite().filter({ hasText: 'Name' }).waitFor({ timeout: 10000 }); await sleep(100); anchor(61.1);
      const g = (await gauche().innerText()).trim(), d = (await droite().innerText()).trim();
      log(`condition : « ${g} » = « ${d} »`);
      if (/^1$/.test(g) || /^1$/.test(d) || !/Name/.test(d)) throw new Error(`condition inattendue : ${g} = ${d}`);
      await shot('condition_finale');

      // ---- 60,5 → 67,4 : ▶ aperçu de la jointure, tableau ----
      const apercu = page.getByTestId('step-preview-button').nth(1);
      await hoverAt(61.75, apercu, { dur: 0.6 });
      await clickAt(62.0, apercu, { dur: 0.05 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
      await sleep(200); anchor(62.3);
      await shot('apercu');
      await hoverAt(64.5, null, { xy: { x: 968, y: 681 }, dur: 1.6 });
      await at(67.4); anchor(67.4);
      await shot('fin');
    },
  };
};
