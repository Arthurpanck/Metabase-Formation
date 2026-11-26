// Complément (après generer_donnees) : le petit générateur pseudo-aléatoire n'a pas produit les classifications rares ;
// on en attribue quelques-unes de façon déterministe (films dont imdb.id se termine par certains chiffres).
const d = db.getSiblingDB('sample_mflix');
const RARES = { M: 61, 'Not Rated': 45, OPEN: 7, 'TV-PG': 52, GP: 23, X: 19, 'NC-17': 21, AO: 3 };
let k = 0;
for (const [v, n] of Object.entries(RARES)) {
  const ids = d.movies.find({ rated: { $exists: true } }, { _id: 1 }).skip(500 + k * 997).limit(n).toArray().map(x => x._id);
  d.movies.updateMany({ _id: { $in: ids } }, { $set: { rated: v } }); k++;
}
printjson(d.movies.distinct('rated'));
