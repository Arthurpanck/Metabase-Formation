/**
 * « How to summarize data » — PARTIE A (0 → 98 s de l'original), Metabase 0.65.6 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s : analyse/mesure/a1, b1-b2, c1-c2, d1-d2).
 * clickAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 *
 * 0 → 52,4 s : l'original montre la carte titre puis la face cam, puis (37,6 s) la table Orders SANS curseur.
 *              Ici : table Orders brute dès t = 0, curseur garé dans la zone vide à droite du tableau,
 *              léger déplacement 38,4 → 41 s, survol de l'en-tête « Total » 43,5 → 45,6 s (flèche de l'original).
 * 52,5 → 98 s : Résumer, pastille « Nombre » → « Nombre de lignes » (18,760), puis pastille → « Somme de ... » → Total.
 * Écart 0.65 : la liste des fonctions RESTE OUVERTE après une sélection (l'original la referme) : Échap juste après
 *              le clic, invisible à l'écran (voir NOTES_A.md).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;

  // ---- aides (sélecteurs limités à leur conteneur, cf. PIEGES) ----
  const resumer = () => P().getByRole('button', { name: /^sum icon Résumer$/ });
  const filtre = () => P().getByRole('button', { name: /^filter icon Filtre$/ });
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Résumer par' });
  /** pastille d'agrégation du panneau (clic sur le LIBELLÉ, pas sur la croix) */
  const pastille = (nom) => panneau().getByRole('button', { name: nom, exact: true }).getByText(nom, { exact: true });
  const pop = () => P().getByRole('dialog').last();                       // liste des fonctions / sélecteur de colonne
  const item = (txt) => pop().getByText(txt, { exact: true }).first();
  const SOMME = /^Somme de (\.\.\.|…)$/;                                  // points de suspension « ... » ou « … » (PIEGES)
  /** 0.65 : la fenêtre reste ouverte après la sélection ; l'original la referme -> Échap (invisible) */
  async function fermerListe() {
    if (await vis(P().getByRole('dialog'))) {
      await P().keyboard.press('Escape');
      await P().getByRole('dialog').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('liste encore ouverte ?'));
    }
  }

  return {
    // 0 → 52,4 s — phrases 0 à 8 (intro face cam, « Here we have the orders table… », « It includes several fields… »,
    // « Now let's see how many orders we have handled »). Aucune action dans l'original.
    async a_table() {
      const page = P();
      const total = page.getByTestId('header-cell').getByText('Total', { exact: true });
      await total.waitFor({ timeout: 30000 });
      await page.getByText('Affichage des 2,000 lignes premiers').waitFor({ timeout: 30000 }).catch(() => {});
      await M.moveTo(1290, 430, 0.05);                                      // zone vide à droite du tableau : aucun survol
      await sleep(300);
      anchor(0);
      await shot('table_orders');
      // « Here we have the orders table » : léger déplacement lent, toujours dans la zone vide
      await hoverAt(41.0, null, { xy: { x: 1170, y: 330 }, dur: 2.6 });
      // « …such as product ID, total… » : survol de l'en-tête Total (flèche de l'original 43,5 → 45,6) -> fiche du champ
      await hoverAt(43.5, total, { dur: 1.3 });
      await sleep(900); await shot('fiche_total');
      await at(45.6);
      // on quitte l'en-tête vers le haut (sans survoler d'autre en-tête) ; repos jusqu'à 51,5
      await hoverAt(46.2, null, { xy: { x: 690, y: 58 }, dur: 0.6 });
      // l'original : le curseur arrive par le haut (52,5), passe sur « Filter » (52,75), « Summarize » (53,0)
      await hoverAt(52.5, null, { xy: { x: 1050, y: 46 }, dur: 1.0 });
      await hoverAt(52.75, filtre(), { dur: 0.25 });
      await hoverAt(53.0, resumer(), { dur: 0.25 });
      await clickAt(53.25, resumer(), { dur: 0.1 });
      await panneau().getByText('Regrouper par', { exact: true }).waitFor({ timeout: 15000 });
      anchor(53.5);                                                         // panneau ouvert (original : 53,5 ; zoom 53,3-53,8)
      await shot('panneau_resumer');
    },

    // 53,25 → 79 s — phrases 9 à 15 (« You can see two sections, summarize by and group by », « …basic metrics… »,
    // « Let's select the count of rows », « …more than 18,000 orders »).
    async a_nombre() {
      const page = P();
      // l'original reste sur « Summarize » jusqu'à ~58,7 puis rejoint la pastille Count (59,5), clic à 60,3
      await hoverAt(59.5, pastille('Nombre'), { dur: 0.8 });
      await clickAt(60.3, pastille('Nombre'), { dur: 0.1 });
      await item('Fonctions de base').waitFor({ timeout: 10000 });
      await shot('fonctions_de_base');
      await hoverAt(63.0, item('Nombre de lignes'), { dur: 0.45 });
      await clickAt(63.8, item('Nombre de lignes'), { dur: 0.1 });
      await fermerListe();
      await page.getByText('18,760', { exact: true }).waitFor({ timeout: 30000 });
      anchor(64.0);                                                         // résultat affiché (original : 64,0)
      await shot('nombre_18760');
    },

    // 79 → 98 s — phrases 16 à 19 (« Now let's see how much revenue… », « Change the count of rows to sum of… we will
    // choose total », « …over 1.5 million dollars in revenue », « …how this revenue number has varied over time »).
    async a_somme() {
      const page = P();
      await hoverAt(79.25, pastille('Nombre'), { dur: 0.55 });
      await clickAt(80.1, pastille('Nombre'), { dur: 0.1 });
      await item('Fonctions de base').waitFor({ timeout: 10000 });
      // l'original : en-tête de la liste (81,5), « Count of rows » (81,75), « Sum of ... » (82,0), clic à 82,85
      await hoverAt(81.5, item('Fonctions de base'), { dur: 0.35 });
      await hoverAt(81.75, item('Nombre de lignes'), { dur: 0.2 });
      await hoverAt(82.0, pop().getByText(SOMME).first(), { dur: 0.2 });
      await shot('somme_de_survol');
      await clickAt(82.85, pop().getByText(SOMME).first(), { dur: 0.1 });
      await page.getByTestId('aggregation-column-picker').waitFor({ timeout: 10000 });
      const picker = page.getByTestId('aggregation-column-picker');
      const col = (txt) => picker.getByText(txt, { exact: true }).first();
      // le curseur se pose sur l'en-tête du groupe « Orders » (original : « Order », 83 → 88 s)
      await hoverAt(83.4, col('Orders'), { dur: 0.4 });
      await shot('selecteur_colonne');
      // il descend en passant sur Subtotal et Tax (88,25), arrive sur Total (88,5), clic à 89,1
      await hoverAt(88.05, col('Subtotal'), { dur: 0.3 });
      await hoverAt(88.25, col('Tax'), { dur: 0.2 });
      await hoverAt(88.5, col('Total'), { dur: 0.25 });
      await clickAt(89.1, col('Total'), { dur: 0.1 });
      await fermerListe();
      await page.getByText('1,510,621.68', { exact: true }).waitFor({ timeout: 30000 });
      anchor(89.5);                                                         // résultat affiché (original : 89,5)
      await shot('somme_de_total');
      // repos jusqu'à 98 s (la partie B enchaîne : « Created At » dans « Regrouper par »)
      await at(98.0);
      anchor(98.0);
      await shot('fin_A');
    },
  };
};
