const fs = require('fs'), A = __dirname + '/../app/src/main/assets/';
const T = new Function(['classement.js', 'dessins.js'].map(f => fs.readFileSync(A + f, 'utf8').replace("'use strict';", '').replace(/^if \(typeof module.*$/gm, '')).join('\n') + '\nreturn { composerDessin, dessin, PLATS_D, GOUTS, MOTS_PLAT, MOTS_GOUT, PAR_CATEGORIE, CATEGORIES };')();
let n = 0, rate = 0;
const vrai = (ok, quoi, r) => { n++; if (!ok) { rate++; console.log('✗', quoi, r ?? ''); } };
for (const k in T.MOTS_PLAT) if (T.MOTS_PLAT[k]) vrai(T.PLATS_D[k], 'plat sans dessin : ' + k);
for (const k in T.MOTS_GOUT) vrai(T.GOUTS[k], 'goût sans dessin : ' + k);
for (const [c] of T.CATEGORIES) vrai(T.PLATS_D[T.PAR_CATEGORIE[c]], 'catégorie sans dessin : ' + c);
for (const [nom, cat, plat, gout] of [['Cheesecake de oreo', 'patisserie', 'cheesecake', 'oreo'], ['Mordidas de banana', 'patisserie', 'boulettes', 'banane'], ['Panquecas', 'petitdej', 'pancake'], ['Glace Kinder Bueno White', 'dessert', 'glace', 'chocolat'], ['Banana bread', 'patisserie', 'gateau', 'banane'],
  ['Purée de pommes de terre', 'legume', 'gratin', 'patate'], ['Tarte aux pommes', 'patisserie', 'tarte', 'pomme'], ['Bacalhau com natas', 'poisson', 'gratin', 'poisson'], ['Poulet rôti', 'viande', 'poulet'], ['Thé glacé au citron', 'boisson', 'boisson', 'citron'], ['La spéciale de mamie', 'viande', 'steak']]) {
  const r = T.composerDessin(nom, cat); vrai(r.plat === plat && r.gout === gout, nom, r); vrai(!/undefined|NaN/.test(T.dessin(nom, cat)), nom + ' : dessin');
}
console.log(`${n - rate}/${n} dessins réussis`);
process.exit(rate ? 1 : 0);
