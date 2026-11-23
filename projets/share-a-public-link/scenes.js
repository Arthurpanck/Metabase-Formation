/**
 * « Partager un tableau de bord par lien public » : création originale (pas de vidéo d'origine).
 * Les instants t sont ceux du storyboard (storyboard.json), qui sert de référence de tempo ; composer.py recale l'image.
 * Coupes franches entre les plans : anchor(t - 0.03) avant la navigation, anchor(t) une fois la page peinte.
 *
 *  admin   6,2-14,4  accueil -> menu « Paramètres » -> « Admin » -> « Partage public » -> interrupteur « Activé »
 *  dash   14,4-27,4  tableau de bord « Aperçu e-commerce » -> bouton de partage -> « Créer un lien public » -> « Copier »
 *  public 27,4-52,0  session effacée (navigation privée) -> lien public : filtre « Catégorie de produit » = Gizmo,
 *                    survol puis clic sur une barre (infobulle, aucune exploration) ; carte « précautions » au montage
 *  revoke 52,0-fin   session rétablie -> Admin > Partage public : liste des liens, « Révoquer le lien » -> « Oui »
 * Instants calés sur les mots de la voix FR (voix_fr.wav transcrite par Whisper medium, horodatage par mot).
 */
let lien = null, cookies = null;

module.exports = (M) => {
  const { clickAt, hoverAt, anchor, recaler, shot, sleep, at, moveTo, log } = M;
  const P = () => M.page;
  const base = M.cfg.base;

  /** coupe franche à l'instant t : navigation (ou autre mise en place) hors tempo, puis ancre une fois la page prête */
  async function coupe(t, fn) {
    await at(t - 0.03); anchor(t - 0.03);
    await fn();
    anchor(t);
  }

  return {
    admin: async () => {
      const p = P();
      await nettoyage(p);
      await p.getByRole('button', { name: 'Paramètres', exact: true }).waitFor();
      await sleep(1500);
      recaler(0); anchor(0);
      // fenêtre en fondu 5,6-6,2 (montage) ; le curseur s'anime ensuite
      await hoverAt(6.6, null, { xy: { x: 1180, y: 220 }, dur: 0.6 });
      await clickAt(7.4, p.getByRole('button', { name: 'Paramètres', exact: true }), { dur: 0.8 });
      await clickAt(8.5, p.getByRole('menuitem', { name: /Admin$/ }), { dur: 0.6 });
      await suivre(p, '/admin/settings', () => p.locator('a').filter({ hasText: 'Partage public' }).first());
      await sleep(400); anchor(8.9);
      await shot('admin');
      await clickAt(10.0, p.locator('a').filter({ hasText: 'Partage public' }).first(), { dur: 0.9 });
      const sw = p.getByRole('switch', { name: /Activer le partage public/ });
      await suivre(p, '/admin/settings/public-sharing', () => sw);
      await sw.waitFor(); await sleep(300); anchor(10.3);
      await shot('partage_public');
      await clickAt(12.3, sw, { dur: 1.0, ox: 0.5 });
      await p.getByRole('switch', { name: /Activé/ }).waitFor({ timeout: 10000 });
      await p.getByText('Tableaux de bord partagés').waitFor();
      await sleep(250); anchor(12.7);
      await shot('active');
      await hoverAt(13.8, null, { xy: { x: 940, y: 470 }, dur: 0.8 });
    },

    dash: async () => {
      const p = P();
      await coupe(14.4, async () => {
        await p.goto(base + '/dashboard/1');
        await p.getByRole('button', { name: 'Part', exact: true }).waitFor();
        await p.getByText('Santé globale').first().waitFor();
        await p.locator('.echarts-for-react, [data-testid="scalar-value"]').first().waitFor();
        await sleep(2500);   // graphiques peints
        await page_mouse(p, 900, 300);
      });
      await shot('dash');
      // bouton de partage (infobulle « Part » : traduction fautive, à ne pas citer)
      await clickAt(16.5, p.getByRole('button', { name: 'Part', exact: true }), { dur: 1.1 });
      await p.getByText('Créer un lien public').waitFor(); await sleep(150); anchor(16.8);
      await shot('menu_partage');
      await clickAt(18.3, p.getByText('Créer un lien public'), { dur: 0.8 });
      const champ = p.locator('input[value*="/public/dashboard/"]').first();
      await champ.waitFor(); await sleep(200); anchor(18.7);
      lien = await champ.inputValue();
      log('lien', lien);
      await shot('lien');
      await hoverAt(21.8, champ, { dur: 0.9, ox: 0.25 });
      await hoverAt(23.0, champ, { dur: 1.0, ox: 0.75 });
      await clickAt(24.0, p.getByRole('button', { name: 'Copier' }).first(), { dur: 0.7 });
      await shot('copie');
      await hoverAt(26.4, null, { xy: { x: 1010, y: 330 }, dur: 0.9 });
    },

    public: async () => {
      const p = P();
      await coupe(27.4, async () => {
        cookies = await p.context().cookies();
        await p.context().clearCookies();              // plus de session Metabase : comme une fenêtre de navigation privée
        await p.goto(lien.replace(/^https?:\/\/[^/]+/, base));
        await p.getByText('Santé globale').first().waitFor();
        await p.getByRole('heading', { name: '67,863' }).waitFor();
        await sleep(3000);
        await page_mouse(p, 1100, 230);
      });
      await shot('public');
      await hoverAt(30.0, p.getByRole('heading', { name: 'Aperçu e-commerce' }).first(), { dur: 1.0, ox: 0.6 });
      await hoverAt(32.0, null, { xy: { x: 1060, y: 330 }, dur: 1.0 });
      const filtre = p.getByText('Catégorie de produit').first();
      await clickAt(34.6, filtre, { dur: 1.0 });
      await p.getByText('Tout sélectionner').waitFor(); await sleep(150); anchor(34.9);
      await shot('filtre_ouvert');
      const pop = p.getByRole('dialog', { name: 'Catégorie de produit' });
      await clickAt(35.3, pop.getByText('Tout sélectionner', { exact: true }), { dur: 0.35 });
      await clickAt(35.8, pop.getByText('Gizmo', { exact: true }), { dur: 0.45 });
      await clickAt(37.6, p.getByRole('button', { name: 'Mettre à jour le filtre' }), { dur: 0.7 });
      await p.getByText('15,576').first().waitFor({ timeout: 15000 });
      await sleep(400); anchor(38.1);
      await shot('filtre_gizmo');
      // survol puis clic sur la barre Q3 2026 du graphique combiné : infobulle seulement, aucune exploration
      const barre = { x: 1034, y: 690 };   // barre Q3 2026 (mesurée sur la capture filtrée)
      await hoverAt(40.6, null, { xy: barre, dur: 1.0 });
      await sleep(300);
      await shot('survol_barre');
      await clickAt(41.8, null, { xy: { x: barre.x + 6, y: barre.y + 4 }, dur: 0.4 });
      await sleep(600);
      await shot('clic_barre');
      await hoverAt(43.6, null, { xy: { x: 1545, y: 860 }, dur: 0.9 })   // coin vide : vignette de fin sans curseur au milieu;
      // 45,4-51,7 : carte « précautions » posée au montage
      await hoverAt(50.8, null, { xy: { x: 1530, y: 845 }, dur: 0.8 });
    },

    revoke: async () => {
      const p = P();
      await coupe(52.0, async () => {
        await p.context().addCookies(cookies);
        await p.goto(base + '/admin/settings/public-sharing');
        await p.getByRole('button', { name: 'Révoquer le lien' }).first().waitFor();
        await sleep(1500);
        await page_mouse(p, 1180, 360);
      });
      await shot('liste');
      const lienDash = p.locator('a').filter({ hasText: '/public/dashboard/' }).first();
      await hoverAt(54.4, lienDash, { dur: 1.0, ox: 0.35 });
      await clickAt(56.4, p.getByRole('row', { name: /Aperçu e-commerce/ }).getByRole('button', { name: 'Révoquer le lien' }), { dur: 0.9 });
      await p.getByRole('button', { name: 'Oui' }).waitFor(); await sleep(150); anchor(56.7);
      await shot('confirmer');
      await clickAt(57.4, p.getByRole('button', { name: 'Oui' }), { dur: 0.6 });
      await p.getByText(/Aucun tableau de bord n.a encore été partagé/).waitFor({ timeout: 10000 });
      await sleep(250); anchor(57.8);
      await shot('revoque');
      await hoverAt(59.2, null, { xy: { x: 1150, y: 430 }, dur: 0.9 });
      await at(66.0); anchor(66.0);
    },
  };

  /** pour toutes les pages suivantes : infobulle du bouton de partage « Part » (traduction 0.65.6.3 fautive de « Share »)
   *  affichée « Partager » ; bouton Metabot masqué (fonction IA hors sujet). Puis rechargement de la page de départ. */
  async function nettoyage(p) {
    await p.context().addInitScript(() => {
      const f = () => {
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { if (e.textContent.trim() === 'Part') e.textContent = 'Partager'; });
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // bulle d'URL de Chrome au survol (PIÈGES v19, v54) : href -> data-href sur les liens survolés ou cliqués à l'écran
        document.querySelectorAll('a[href*="/admin"], a[href*="/public/"], a[href*="/auto/"], a[href="/"]').forEach(a => { a.dataset.href = a.getAttribute('href'); a.removeAttribute('href'); });
      };
      const go = () => new MutationObserver(f).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
      if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
    });
    await p.reload();
  }

  /** après un clic sur un lien sans href (routeur) : attend la page ; repli par goto si le routeur n'a pas navigué */
  async function suivre(p, chemin, cible) {
    try { await cible().waitFor({ timeout: 4000 }); }
    catch (e) { log('repli goto', chemin); await p.goto(base + chemin); await cible().waitFor(); }
  }

  /** déplace le vrai pointeur sans animer le curseur (mise en place pendant une coupe) */
  async function page_mouse(p, x, y) { await moveTo(x, y, 0.05); }
};
