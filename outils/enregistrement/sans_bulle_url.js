// Script injecté par moteur.js quand config.json contient "sans_bulle_url": true.
// Chrome affiche en bas à gauche de la page une bulle avec l'URL du lien survolé (« localhost:3000/metric/19 »…),
// capturée par ffmpeg (QA de what-is-a-metric : ≈ 9 s de bulles). Il n'existe pas d'option de Chromium pour la masquer.
// Pendant le survol, l'attribut href du lien est retiré (gardé dans data-href-masque) : pas de bulle. Le lien garde
// role="link" (les sélecteurs getByRole('link') restent valides) et le curseur « main ». Au clic (phase de capture),
// le href est remis avant le traitement normal (routeur React ou navigation), puis retiré à nouveau si le curseur
// est toujours dessus.
(() => {
  const masquer = (a) => {
    if (!a || !a.hasAttribute('href')) return;
    a.dataset.hrefMasque = a.getAttribute('href');
    if (!a.hasAttribute('role')) { a.setAttribute('role', 'link'); a.dataset.roleAjoute = '1'; }
    a.style.cursor = 'pointer';
    a.removeAttribute('href');
  };
  const remettre = (a) => {
    if (!a || a.dataset.hrefMasque === undefined) return;
    if (!a.hasAttribute('href')) a.setAttribute('href', a.dataset.hrefMasque);
    delete a.dataset.hrefMasque;
    if (a.dataset.roleAjoute) { a.removeAttribute('role'); delete a.dataset.roleAjoute; }
  };
  document.addEventListener('mouseover', (e) => masquer(e.target.closest && e.target.closest('a[href]')), true);
  document.addEventListener('mouseout', (e) => {
    const a = e.target.closest && e.target.closest('a[data-href-masque]');
    if (a && !(e.relatedTarget && a.contains(e.relatedTarget))) remettre(a);
  }, true);
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-href-masque]');
    if (!a) return;
    remettre(a);
    setTimeout(() => { if (a.isConnected && a.matches(':hover')) masquer(a); }, 0);
    surveiller();
  }, true);
  // Après un clic qui navigue (routeur React), la page peut redessiner un NOUVEAU lien sous le curseur immobile : aucun
  // mouseover n'arrive et la bulle s'affiche (QA R4 : « localhost:3000/admin/settings/localization »). Pendant 3 s après
  // chaque clic, tout lien survolé est masqué à chaque image.
  let jusqua = 0;
  function surveiller() {
    const relancer = performance.now() > jusqua; jusqua = performance.now() + 3000;
    if (!relancer) return;
    const tour = () => {
      document.querySelectorAll('a[href]:hover').forEach(masquer);
      if (performance.now() < jusqua) requestAnimationFrame(tour);
    };
    requestAnimationFrame(tour);
  }
})();
