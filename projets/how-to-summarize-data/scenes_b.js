/**
 * « How to summarize data » — PARTIE B (98,0 → 170,0 s de l'original ; phrases « Now let's see how this revenue number has
 * varied over time » → « This will provide us a broader view… »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine, relevés à 2-4 i/s (voir NOTES_B.md). clickAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Base d'exemple 0.65.6 décalée de +3 ans par rapport à l'original : « décembre 2023 / janvier 2024 » de l'original
 * = « décembre 2026 / janvier 2027 » ici (mêmes valeurs : 24,730.43 puis 38,569.7, +55.96 %).
 * État de départ (fin de la partie A) : question Orders « Somme de Total » (nombre 1,510,621.68), panneau « Résumer » ouvert.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, dragAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const main = () => P().getByRole('main');
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Regrouper par' });
  const ligne = (nom) => panneau().getByRole('listitem', { name: nom, exact: true }).first();      // 1re = groupe ORDERS
  const texteLigne = (nom) => ligne(nom).getByText(nom, { exact: true });
  const boutonResumer = () => P().getByRole('button', { name: /Résumer$/ }).first();
  const croixFiltre = () => main().getByRole('button', { name: 'Supprimer', exact: true }).first(); // ✕ de la pastille
  const lignes = (n) => P().getByText(`Affichage de ${n} lignes`, { exact: true });

  /** graduation de l'axe Y (texte « 10,000 »…) -> fonction valeur -> y écran */
  async function axeY(v1, v2) {
    const g1 = await box(main().getByText(v1.toLocaleString('en-US'), { exact: true }).first());
    const g2 = await box(main().getByText(v2.toLocaleString('en-US'), { exact: true }).first());
    return (v) => g1.y + (v - v1) * (g2.y - g1.y) / (v2 - v1);
  }
  /** survol d'un point de courbe ECharts avec infobulle. On s'arrête d'abord 16 px SOUS le point (l'infobulle précédente
   *  se ferme), puis on monte sur le point : arrivé directement d'un autre point, l'infobulle s'affiche puis se ferme
   *  ≈ 0,2 s plus tard (minuterie de l'infobulle précédente). Arrivée sur le point à t. */
  async function survolPoint(t, xy, dur, texte) {
    const tip = P().getByText(texte, { exact: true }).first();
    const visible = () => tip.isVisible().catch(() => false);
    await hoverAt(t - 0.5, null, { xy: { x: xy.x, y: xy.y + 16 }, dur });
    await sleep(350);
    await hoverAt(t, null, { xy, dur: 0.15 });
    // contrôle : l'infobulle doit rester affichée ~1,5 s ; sinon on recommence l'approche par en dessous (vu en --debug)
    for (let essai = 0; essai < 3; essai++) {
      let ok = true;
      for (let i = 0; i < 6 && ok; i++) { await sleep(250); ok = await visible(); }
      if (ok) return;
      log('infobulle refermée, nouvelle approche', texte);
      await P().mouse.move(xy.x, xy.y + 16, { steps: 4 }); await sleep(400); await P().mouse.move(xy.x, xy.y, { steps: 6 });
    }
    log('ATTENTION infobulle instable', texte);
  }

  return {
    // Amorce SANS tempo (supprimée à la fusion : la partie A laisse le panneau « Résumer » ouvert)
    async b_amorce() {
      const page = P();
      await boutonResumer().waitFor({ timeout: 30000 });
      await page.getByText('1,510,621.68', { exact: true }).waitFor({ timeout: 30000 });
      await sleep(800);
      await boutonResumer().click();
      await panneau().getByText('Regrouper par', { exact: true }).waitFor({ timeout: 15000 });
      await sleep(600);
    },

    // 98,0 → 123,0 s — « So here we need to group our data by time of creation. So under the group by, select the
    // created at… » : survol Tax → Total → Created At, clic → courbe mensuelle ; le curseur reste sur Created At jusqu'à 123 s.
    async b_regrouper() {
      const page = P();
      await at(98.0); anchor(98.0); await shot('depart_nombre');
      await hoverAt(104.75, texteLigne('Total'), { dur: 0.6 });               // l'original passe par Tax puis Total (Auto bin)
      await hoverAt(105.25, texteLigne('Created At'), { dur: 0.4 }); await shot('survol_created_at');
      await clickAt(106.2, texteLigne('Created At'), { dur: 0.15 });
      await main().getByText('janvier 2027', { exact: true }).first().waitFor({ timeout: 30000 });
      await lignes(49).waitFor({ timeout: 30000 });
      anchor(106.75); await shot('courbe_mois');
    },

    // 123,0 → 128,3 s — « Let's check out what happened in that year. I can simply drag on the chart like this… » :
    // glisser de décembre 2026 (le mois avant le pic de janvier 2027) à décembre 2027 -> filtre sur 13 mois.
    async b_glisser() {
      const page = P();
      await sleep(500);
      const j27 = await box(main().getByText('janvier 2027', { exact: true }).first());
      const j28 = await box(main().getByText('janvier 2028', { exact: true }).first());
      const pas = (j28.x - j27.x) / 12;                                       // largeur d'un mois sur l'axe X
      const y = await axeY(10000, 40000);
      const de = { x: j27.x - pas - 6, y: y(24730) - 20 };                    // juste à gauche du point décembre 2026
      const a = { x: j28.x - pas + 4, y: y(24730) - 20 };                     // sur décembre 2027
      log('glisser', JSON.stringify(de), JSON.stringify(a), 'pas', pas.toFixed(1));
      await hoverAt(123.5, null, { xy: de, dur: 0.6 });
      const u0 = page.url();
      await dragAt(123.5, de, a, 0.8);                                        // appui ≈ 124,25 ; relâché ≈ 125,35 (anchor)
      await sleep(700);
      if (page.url() === u0) {                                                // ECharts rate parfois le premier glisser (PIEGES)
        log('nouvel essai du glisser');
        await dragAt(-1, de, a, 0.8);                                         // t < 0 : pas d'anchor parasite
      }
      await croixFiltre().waitFor({ timeout: 30000 });
      await page.getByText(/^Affichage de \d+ lignes$/).waitFor({ timeout: 30000 });
      await main().getByText('décembre 2026', { exact: true }).first().waitFor({ timeout: 30000 });
      anchor(126.0);
      log('filtre :', await page.getByText(/^Created At: Mois est /).first().innerText().catch(() => '?'),
        '|', await page.getByText(/^Affichage de \d+ lignes$/).first().innerText().catch(() => '?'));
      await shot('filtre_13_mois');
    },

    // 128,3 → 152,6 s — « …hover over each point… in December 23 we made more than 24,000. And in January 24 we hit
    // more than 38,000. Well that's a 55% increase… » : infobulles de décembre 2026 puis de janvier 2027.
    async b_infobulles() {
      const page = P();
      const y = await axeY(10000, 40000);
      const xd = (await box(main().getByText('décembre 2026', { exact: true }).first())).x;
      const xj = (await box(main().getByText('janvier 2027', { exact: true }).first())).x;
      const dec = { x: xd, y: y(24730.43) }, jan = { x: xj, y: y(38569.7) };
      await survolPoint(131.2, dec, 1.0, '24,730.43'); await shot('infobulle_decembre');   // départ 129,7 (original : 130,0)
      await survolPoint(138.2, jan, 0.55, '+55.96%'); await shot('infobulle_janvier');     // départ 137,15 (original : 137,2)
      // 149,5 : l'infobulle disparaît, le curseur s'est à peine écarté du point
      await hoverAt(149.5, null, { xy: { x: jan.x + 7, y: jan.y + 18 }, dur: 0.3 }); await shot('sans_infobulle');
    },

    // 152,6 → 156,8 s — « Just remove the filter. Press on summarize again. »
    async b_retirer_filtre() {
      const page = P();
      await hoverAt(153.75, croixFiltre(), { dur: 1.2 }); await shot('survol_croix');
      await clickAt(154.1, croixFiltre(), { dur: 0.15 });
      await lignes(49).waitFor({ timeout: 30000 });
      anchor(154.75); await shot('courbe_complete');
      await hoverAt(155.75, boutonResumer(), { dur: 0.9 });
      await clickAt(156.1, boutonResumer(), { dur: 0.15 });
      await panneau().getByRole('button', { name: 'Compartiment temporel' }).first().waitFor({ timeout: 15000 });
      anchor(156.3); await shot('panneau_resumer');
    },

    // 156,8 → 170,0 s — « And next to created at, press on by months. You will see a list of different time periods.
    // Let's select by year. And here we are. » Zoom caméra ×1,47 au montage de 159,6 à 168,3 : le curseur reste près du menu.
    async b_par_annee() {
      const page = P();
      const parMois = panneau().getByRole('button', { name: 'Compartiment temporel' }).first();
      await hoverAt(158.0, parMois, { dur: 0.8 });
      await clickAt(159.6, parMois, { dur: 0.15 });
      const menu = () => page.getByRole('dialog').last();
      const plus = menu().getByText(/^Plus(…|\.\.\.)$/);
      await plus.waitFor({ timeout: 10000 }); await shot('menu_temporel');
      await hoverAt(161.6, plus, { dur: 0.7 });
      await clickAt(162.0, plus, { dur: 0.15 });                              // le menu s'allonge : le curseur se retrouve sur « Jour de l'année »
      const annee = menu().getByText('Année', { exact: true });
      await menu().getByText('Ne pas regrouper en classes', { exact: true }).waitFor({ timeout: 10000 });
      await sleep(300); await shot('menu_complet');
      const jda = await box(menu().getByText(/^Jour de l.année$/));
      const mb = await menu().boundingBox();
      await hoverAt(163.6, null, { xy: { x: mb.x + mb.width + 12, y: jda.y + 22 }, dur: 0.5 }); // sort du menu à droite (original)
      await hoverAt(165.75, annee, { dur: 0.8 });
      await clickAt(165.9, annee, { dur: 0.1 });
      await lignes(5).waitFor({ timeout: 30000 });
      anchor(166.1); await shot('courbe_annee');
      // 166,5 : sur le champ « Rechercher… » ; 167 : bord gauche du panneau, à hauteur de « Regrouper par »
      const rg = await box(panneau().getByText('Regrouper par', { exact: true }));
      const pb = await panneau().boundingBox();
      await hoverAt(167.0, null, { xy: { x: pb.x + 12, y: rg.y + 24 }, dur: 0.5 });
      await at(170.0); anchor(170.0); await shot('fin_partie_b');
    },
  };
};
