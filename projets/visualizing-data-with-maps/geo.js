/**
 * Position à l'écran (px CSS de la page) d'un point (lat, lon) sur une carte Leaflet de Metabase (carte à points, en grille).
 * Principe : une tuile de fond (<img class="leaflet-tile" src=".../z/x/y.png">) donne la projection : son coin haut gauche
 * est le point monde (256·x, 256·y) au zoom z (Web Mercator). Aucune dépendance à l'objet Leaflet (non exposé).
 */
module.exports.ecran = async (page, lat, lon) => page.evaluate(([lat, lon]) => {
  const tuiles = [...document.querySelectorAll('img.leaflet-tile-loaded')].filter(i => /\/(\d+)\/(\d+)\/(\d+)\.png/.test(i.src) && !/api\/tiles/.test(i.src));
  // niveau affiché : Leaflet garde les tuiles de l'ancien niveau pendant un zoom ; le conteneur du niveau courant a le
  // z-index le plus élevé (maxZoom − |zoom − z|). Lire une tuile de l'ancien niveau décale tout (prise : mauvais point visé)
  const zi = (i) => +(i.closest('.leaflet-tile-container')?.style.zIndex || 0);
  const zmax = Math.max(...tuiles.map(zi));
  const t = tuiles.filter(i => zi(i) === zmax).pop();
  if (!t) return null;
  const [, z, x, y] = t.src.match(/\/(\d+)\/(\d+)\/(\d+)\.png/).map(Number);
  const r = t.getBoundingClientRect(), k = r.width / 256, n = 256 * 2 ** z;
  const wx = (lon + 180) / 360 * n;
  const s = Math.sin(lat * Math.PI / 180), wy = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n;
  return { x: r.left + (wx - 256 * x) * k, y: r.top + (wy - 256 * y) * k };
}, [lat, lon]);
