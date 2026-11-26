// Libellés communs des schémas ETL / ELT / ETL inversé (coordonnées de l'original 2064 × 800).
window.etl = function (type) {
  const G = '#5A6072', P = '#8D93A5', F = '#F9FAFB', B = '#509EE3';
  const img = `cdn.metabase.com/learn/images/etl-landscape/${type}.webp`;
  const M = [], T = [];
  const cols = [560, 896, 1232, 1568, 1904];
  const pills = { elt: ['EXTRAIRE', 'INGÉRER', 'CHARGER', 'TRANSFORMER', 'ANALYSER'], etl: ['EXTRAIRE', 'INGÉRER', 'TRANSFORMER', 'CHARGER', 'ANALYSER'] }[type === 'elt' ? 'elt' : 'etl'];
  pills.forEach((t, i) => { M.push([cols[i] - 76, 76, 152, 22, i === 4 ? B : '#fff']); T.push([cols[i] + 0.8, 93.5, t, 16, i === 4 ? '#fff' : G, 700, 'middle', 1.6]); });
  const lab = (x, y, lignes, w) => { M.push([x - w / 2, y - 21, w, 26 + 24 * (lignes.length - 1), F]); lignes.forEach((l, i) => T.push([x, y + 24 * i, l, 23, G, 700, 'middle'])); };
  lab(560, 277.5, ['Bases de données'], 130); lab(560, 477.5, ['Fichiers'], 60); lab(560, 677.5, ['Application SaaS'], 110);
  lab(1904, 477.5, ['Reporting', 'décisionnel', '(BI)'], 110);
  const note = (x, y, lignes, w) => { M.push([x - w / 2, y - 14, w, 19 + 20 * (lignes.length - 1), F]); lignes.forEach((l, i) => T.push([x, y + 20 * i, l, 15, P, 400, 'middle'])); };
  let svg = '';
  if (type === 'elt') {
    lab(1232, 477.5, ['Lac de données'], 110); note(1231.5, 500.5, ['(données brutes)'], 74);
    note(1566.5, 151.5, ['Les transformations ont lieu dans', 'le lac ou l’entrepôt de données.'], 220);
  } else {
    lab(1567, 477.5, ['Entrepôt', 'de données'], 120);
    note(1231, 151.5, ['Les transformations ont lieu', 'hors de l’entrepôt.'], 210);
    note(1231, 199.5, ['Les données sont nettoyées, remodelées', 'et agrégées avant le chargement.'], 210);
  }
  if (type === 'reverse-etl') {
    note(1568, 151.5, ['L’ETL inversé envoie les données de', 'l’entrepôt vers des applications externes.'], 226);
    const pet = (x, l1, l2, w) => { M.push([x - w / 2, 687, w, 36, F]); T.push([x, 701.5, l1, 16, G, 700, 'middle']); T.push([x, 719.5, l2, 16, G, 700, 'middle']); };
    pet(1465.5, 'Outils de', 'support', 60); pet(1670, 'Plateformes', 'publicitaires', 84);
    // « Reverse ETL » → « ETL inversé » : on remonte le sigle ETL d'origine et on écrit « inversé » dessous
    M.push([120, 300, 230, 150, '#F1F2F4']);
    svg = `<svg x="150" y="310" width="166" height="85" viewBox="150 360 166 85"><image href="file:///home/user/originaux_en/${img}" width="2064" height="800"/></svg>`;
    T.push([232, 438, 'inversé', 40, G, 700, 'middle']);
  }
  return { img, W: 2064, H: 800, masques: M, textes: T, svg };
};
