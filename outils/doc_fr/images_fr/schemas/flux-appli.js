// Flux des applis de données (data-app-flow, data-app-flow-one-metabase). Coordonnées de l'original 1960 px de large.
window.fluxAppli = function (variante) {
  const un = variante === 'un', dy = un ? -268 : 0;
  const BL = '#509EE3', GR = '#8D93A5', TI = '#5A6072', F = 'RobotoMonoL';
  const M = [], T = []; let svg = '';
  const G = (x, y, t, c, w) => { M.push([x - w / 2, y - 24, w, 30, '#fff']); T.push([x + 0.9, y, t, 28, c, 700, 'middle', 1.8, F]); };
  const P = (x, y, t, w, ancre) => { const x0 = ancre === 'end' ? x - w : ancre === 'start' ? x : x - w / 2;
    M.push([x0, y - 21, w, 28, '#fff']); T.push([x + (ancre === 'end' ? 0 : 0.7), y, t, 24, GR, 700, ancre || 'middle', 1.4, F]); };
  M.push([70, 66, 700, 36, '#fff']); T.push([85, 96, un ? 'FLUX DE TRAVAIL AVEC UN SEUL METABASE' : 'FLUX DE TRAVAIL DE DÉVELOPPEMENT À PRODUCTION', 28, TI, 700, 'start', 1.9, F]);
  G(222.5, 895 + dy, 'AGENT DE CODAGE IA', BL, 300); P(223, 933 + dy, 'CRÉE L’APPLI', 240);
  G(631, 895 + dy, 'DÉPÔT GIT', BL, 280); P(631, 933 + dy, 'CONSERVE L’APPLI', 220);
  G(631.5, 347, 'APERÇU LOCAL DE L’APPLI', GR, 330);
  G(1443, 895 + dy, 'METABASE DE PRODUCTION', BL, 370); P(1442.5, 933 + dy, 'MODE LECTURE SEULE', 240); P(1442.5, 971 + dy, 'VOUS GÉREZ LES PERMISSIONS', 320);
  G(1778.5, 895 + dy, 'PERSONNES', BL, 120); P(1779, 933 + dy, 'OUVRENT L’APPLI', 200);
  P(483, 239, 'LANCE', 100);
  P(1069, 239, 'LIT ET ÉCRIT LES DONNÉES', 414);
  if (!un) {
    G(1442.5, 587, 'METABASE DE DÉVELOPPEMENT', BL, 385); P(1442.5, 625, 'MODE LECTURE-ÉCRITURE', 250); P(1442.5, 663, 'VOUS VÉRIFIEZ L’APPLI', 280);
    P(941.5, 447, 'ENVOIE TABLES ET MÉTRIQUES', 447);
    M.push([958, 490, 354, 28, '#fff']); T.push([1308, 511, '1. PULL DE LA BRANCHE', 24, GR, 700, 'end', 1.4, F]);
    M.push([915, 765, 380, 32, '#fff']); T.push([1290, 787, '2. FUSION, PUIS PULL', 24, GR, 700, 'end', 1.4, F]);
    svg += `<path d="M904 779.5H${1290 - 20 * 15.8 - 16}" stroke="${BL}" stroke-width="2"/>`;
  }
  return { img: `docs/latest/data-apps/images/${un ? 'data-app-flow-one-metabase' : 'data-app-flow'}.png`, W: 1960, H: un ? 776 : 1044, masques: M, textes: T, svg };
};
