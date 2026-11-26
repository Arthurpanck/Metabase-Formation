// Données synthétiques de type sample_mflix (films inventés). Lancer :
//   docker cp generer_donnees.mongosh.js mongo:/tmp/g.js && docker exec mongo mongosh --quiet --file /tmp/g.js
const d = db.getSiblingDB('sample_mflix');
d.dropDatabase();
let s = 42; const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const pick = a => a[Math.floor(r() * a.length)];
const norm = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / Math.sqrt(0.5); };
const r1 = x => Math.round(x * 10) / 10;
const ADJ = ['Silent','Last','Golden','Broken','Hidden','Crimson','Lonely','Endless','Wild','Distant','Frozen','Burning','Secret','Midnight','Lost','Electric','Velvet','Iron','Paper','Northern','Restless','Little','Dark','Bright','Final'];
const NOUN = ['Harbor','River','Summer','Road','Garden','Empire','Promise','Horizon','Station','Letter','Kingdom','Mountain','Island','Window','Journey','Shadow','Orchard','Valley','Frontier','Bridge','Lighthouse','Carnival','Voyage','Storm','City'];
const FIRST = ['John','Mary','James','Anna','Robert','Grace','Henry','Clara','Walter','Ruth','Paul','Helen','Frank','Alice','George','Lucy','Arthur','Edith','Samuel','Rose'];
const LAST = ['Miller','Carter','Hayes','Brooks','Turner','Bennett','Fowler','Grant','Walsh','Morgan','Price','Dalton','Reed','Shaw','Porter','Lane','Hale','Burke','Sloan','Wade'];
const person = () => pick(FIRST) + ' ' + pick(LAST) + (r() < 0.05 ? ' Jr.' : '');
const GENRES = { Romance:108, Fantasy:104, History:130, War:118, Documentary:92, Musical:112, Western:113, Biography:115, Thriller:105, News:84, Mystery:109, Action:111, Animation:68, Adventure:108, Crime:108, 'Sci-Fi':103, 'Talk-Show':95, Drama:109, Family:94, Music:104, Sport:109, Short:17, Horror:96, 'Film-Noir':94, Comedy:99 };
const GW = { Drama:30, Comedy:15, Romance:6, Thriller:5, Crime:6, Action:5, Adventure:4, Documentary:5, Horror:3, Mystery:2, Biography:2, Family:2, Fantasy:2, History:2, War:1.5, Western:1.5, Musical:1, Music:1.5, 'Sci-Fi':1.5, Animation:1.5, Short:2, Sport:0.8, 'Film-Noir':0.5, News:0.3, 'Talk-Show':0.2 };
const GL = Object.keys(GW); const GT = GL.reduce((a, g) => a + GW[g], 0);
const wpick = () => { let x = r() * GT; for (const g of GL) { x -= GW[g]; if (x <= 0) return g; } return 'Drama'; };
const RATED = [['R',45],['PG-13',21],['PG',16],['APPROVED',7],['G',4],['PASSED',2],['NOT RATED',1.5],['TV-G',0.6],['TV-PG',0.6],['TV-14',0.5],['UNRATED',0.5],['M',0.3],['Not Rated',0.3],['OPEN',0.1],['GP',0.2],['X',0.2],['NC-17',0.2],['TV-MA',0.2],['AO',0.05],['TV-Y7',0.05]];
const RT = RATED.reduce((a, x) => a + x[1], 0);
const rpick = () => { let x = r() * RT; for (const [k, w] of RATED) { x -= w; if (x <= 0) return k; } return 'R'; };
const COUNTRIES = ['USA','USA','USA','USA','UK','France','Italy','Germany','Canada','Japan','India','Spain'];
const LANGS = { USA:'English', UK:'English', Canada:'English', France:'French', Italy:'Italian', Germany:'German', Japan:'Japanese', India:'Hindi', Spain:'Spanish' };
// note moyenne par année : élevée pour les vieux films, baisse jusqu'en 2012, remontée 2015-2016
const meanRating = y => y < 1976 ? 7.0 : y <= 2012 ? 7.15 - 0.6 * Math.min(1, (y - 1976) / 14) + 0.05 * Math.sin(y) : 6.5 + 0.12 * (y - 2012);
// répartition des années (plus de films récents), total 21 349
const years = []; for (let y = 1903; y <= 2016; y++) years.push(y);
const wy = years.map(y => Math.pow(y - 1895, 2.1)); const wyt = wy.reduce((a, b) => a + b, 0);
const N = 21349; const docs = []; let idn = 439;
const counts = years.map((y, i) => Math.round(N * wy[i] / wyt)); let diff = N - counts.reduce((a, b) => a + b, 0); counts[counts.length - 3] += diff;
years.forEach((y, i) => { for (let k = 0; k < counts[i]; k++) {
  const g0 = wpick(); const gs = [g0]; const ng = r() < 0.4 ? 1 : r() < 0.6 ? 2 : 3;
  while (gs.length < ng) { const g = wpick(); if (!gs.includes(g) && g !== 'Short' && g0 !== 'Short' || (g0 === 'Short' && ['Comedy','Animation','Drama'].includes(g) && !gs.includes(g))) gs.push(g); else break; }
  const runtime = Math.max(5, Math.round(GENRES[g0] + norm() * (g0 === 'Short' ? 5 : 16)));
  const rating = Math.min(9.6, Math.max(1.5, r1(meanRating(y) + norm() * 0.9)));
  const country = pick(COUNTRIES); const rel = new Date(Date.UTC(y, Math.floor(r() * 12), 1 + Math.floor(r() * 28)));
  const title = (r() < 0.5 ? 'The ' : '') + pick(ADJ) + ' ' + pick(NOUN) + (r() < 0.15 ? ': Part ' + pick(['II','III']) : '');
  const wins = Math.floor(Math.pow(r(), 3) * 12); const noms = Math.floor(Math.pow(r(), 2) * 10);
  const doc = { plot: 'A ' + pick(['young','retired','lonely','reckless','curious']) + ' ' + pick(['sailor','teacher','detective','painter','farmer','musician']) + ' ' + pick(['searches for','runs from','falls for','fights for','discovers']) + ' ' + pick(['a lost family','a hidden fortune','an old friend','the truth','a new home']) + '.',
    genres: gs, runtime, cast: [person(), person(), person(), person()], num_mflix_comments: Math.floor(r() * 6),
    poster: 'https://example.com/posters/' + idn + '.jpg', title, fullplot: 'A story set in ' + y + '.', languages: [LANGS[country]], released: rel,
    directors: [person()], writers: [person()] };
  if (r() < 11455 / 21349) doc.rated = rpick();
  doc.awards = { wins, nominations: noms, text: wins + noms === 0 ? '1 nomination.' : (wins ? wins + ' win' + (wins > 1 ? 's' : '') : '') + (wins && noms ? ' & ' : '') + (noms ? noms + ' nomination' + (noms > 1 ? 's' : '') : '') + '.' };
  const lu = new Date(Date.UTC(2015, 3 + Math.floor(r() * 6), 1 + Math.floor(r() * 28), Math.floor(r() * 24), Math.floor(r() * 60), Math.floor(r() * 60), Math.floor(r() * 1000)));
  doc.lastupdated = lu.toISOString().replace('T', ' ').replace('Z', '000000');
  doc.year = y; doc.imdb = { rating, votes: Math.floor(100 + Math.pow(r(), 3) * 200000), id: idn };
  doc.countries = [country]; doc.type = r() < 0.97 ? 'movie' : 'series';
  if (r() < 0.85) doc.tomatoes = { viewer: { rating: r1(Math.min(5, Math.max(0, rating / 2 + norm() * 0.3))), numReviews: Math.floor(5 + Math.pow(r(), 2) * 3000), meter: Math.floor(Math.min(100, Math.max(0, rating * 12 - 15 + norm() * 10))) },
    critic: { rating: r1(Math.min(10, Math.max(0, rating + norm() * 0.8))), numReviews: Math.floor(3 + r() * 120), meter: Math.floor(Math.min(100, Math.max(0, rating * 13 - 20 + norm() * 10))) },
    lastUpdated: new Date(Date.UTC(2015, 5 + Math.floor(r() * 3), 1 + Math.floor(r() * 28))), production: pick(['Paramount Pictures','Warner Bros.','Universal Pictures','Columbia Pictures','MGM']) };
  docs.push(doc); idn += 1 + Math.floor(r() * 3);
} });
d.movies.insertMany(docs, { ordered: true });
// quelques films très bien notés (« Highest rated movies »)
[['The Lighthouse Keeper',9.3,8.7],['Northern Lights',9.2,6.0],['The Iron Crown',9.2,9.2],['Golden Avenue',9.1,7.8],['The Iron Crown: Part II',9.1,9.6]].forEach(([t, a, b], i) => d.movies.updateOne({ year: 1970 + i * 3 }, { $set: { title: t, 'imdb.rating': a, 'tomatoes.critic.rating': b, 'imdb.votes': 900000 } }));
const ids = d.movies.find({}, { _id: 1, title: 1 }).limit(4000).toArray();
d.comments.insertMany(Array.from({ length: 5000 }, () => { const n = person(); const m = pick(ids); return { name: n, email: n.toLowerCase().replace(/[ .]+/g, '_') + '@example.com', movie_id: m._id, text: pick(['Great film.','Not my taste.','A classic!','Too long.','Beautiful photography.']), date: new Date(Date.UTC(1970 + Math.floor(r() * 47), Math.floor(r() * 12), 1 + Math.floor(r() * 28))) }; }));
d.embedded_movies.insertMany(docs.slice(-1500).map(x => Object.assign({}, x, { _id: new ObjectId(), plot_embedding: Array.from({ length: 8 }, () => r1(norm())) })));
d.theaters.insertMany(Array.from({ length: 1564 }, (_, i) => ({ theaterId: 1000 + i, location: { address: { street1: (100 + i) + ' Main Street', city: pick(['Springfield','Riverton','Lakeside','Fairview','Oakdale']), state: pick(['CA','NY','TX','MN','OH']), zipcode: String(10000 + Math.floor(r() * 89999)) }, geo: { type: 'Point', coordinates: [r1(-120 + r() * 45), r1(28 + r() * 18)] } } })));
d.users.insertMany(Array.from({ length: 185 }, () => { const n = person(); return { name: n, email: n.toLowerCase().replace(/[ .]+/g, '_') + '@example.com', password: '$2b$12$synthetic' }; }));
printjson({ movies: d.movies.countDocuments(), rated: d.movies.countDocuments({ rated: { $exists: true } }), comments: d.comments.countDocuments(), theaters: d.theaters.countDocuments() });
