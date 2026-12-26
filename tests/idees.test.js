const fs = require('fs'), A = __dirname + '/../app/src/main/assets/';
const T = new Function('module', ['classement.js', 'garde.js', 'idees.js'].map(f => fs.readFileSync(A + f, 'utf8').replace("'use strict';", '').replace(/^if \(typeof module.*$/m, '')).join('\n') + '\nreturn { deviner, INGREDIENTS, PLATS_CONNUS, BASES, listeUnites, uniteDe, uniteHabituelle, famille };')();
let n = 0, rate = 0;
const vrai = (ok, quoi, r) => { n++; if (!ok) { rate++; console.log('✗', quoi, r ?? ''); } };
for (const [noms, cles] of T.PLATS_CONNUS) for (const k of cles) vrai(T.INGREDIENTS[k], `clé inconnue ${k} dans ${noms[0]}`);
for (const b in T.BASES) for (const k of T.BASES[b].split(' ')) vrai(T.INGREDIENTS[k], `clé inconnue ${k} dans ${b}`);
for (const k in T.INGREDIENTS) for (const l of ['fr', 'pt', 'en']) { vrai(T.INGREDIENTS[k][l], k + l); vrai(T.listeUnites(l).includes(T.uniteDe(k, l)), `unité ${k} ${l}`, T.uniteDe(k, l)); vrai(T.famille(T.INGREDIENTS[k][l]) !== 'autre', `sans famille : ${T.INGREDIENTS[k][l]} (${l})`); }
for (const [nom, l, dedans, dehors] of [
  ['Panquecas', 'pt', ['farinha', 'leite', 'ovos'], ['alho']], ['Panquecas da avó', 'pt', ['farinha', 'leite', 'ovos']], ['Risotto aux champignons', 'fr', ['champignons', 'riz à risotto', 'parmesan']],
  ['Tarte aux pommes', 'fr', ['pommes', 'pâte brisée', 'sucre'], ['gruyère']], ['Tarte aux poireaux', 'fr', ['poireaux', 'gruyère'], ['sucre']], ['Bacalhau à Brás', 'pt', ['bacalhau', 'batatas', 'ovos']], ['Bacalhau com natas', 'pt', ['bacalhau', 'natas']],
  ['Chocolate chip cookies', 'en', ['flour', 'butter', 'chocolate chips']], ['Gâteau au chocolat', 'fr', ['chocolat noir', 'beurre', 'œufs']], ['Crêpes', 'fr', ['farine', 'lait', 'œufs']], ['Soupe à la courge', 'fr', ['courge', 'oignon']], ['Poulet au curry', 'fr', ['poulet', 'curry', 'lait de coco'], ['sucre']],
  ['Salade de fruits', 'fr', ['pommes', 'bananes'], ['moutarde']], ['Salade de pommes de terre', 'fr', ['pommes de terre'], ['pommes']], ['Pain perdu', 'fr', ['pain', 'lait', 'œufs'], ['levure de boulanger']], ['Lasagnes', 'fr', ['viande hachée']], ['Caldo verde', 'pt', ['couve galega', 'chouriço']], ['Truc', 'fr', []], ['', 'fr', []],
]) { const r = T.deviner(nom, l); for (const x of dedans) vrai(r.includes(x), `${nom} : manque ${x}`, r); for (const x of dehors || []) vrai(!r.includes(x), `${nom} : ${x} en trop`, r); if (!dedans.length) vrai(!r.length, nom, r); }
const mienne = [{ id: 'a', langue: 'fr', nom: 'Gâteau de mamie', ingredients: ['200 g de noisettes', 'rhum'] }];
vrai(T.deviner('Gâteau de Noël', 'fr', mienne).slice(0, 2).join() === 'noisettes,rhum', 'recette proche', T.deviner('Gâteau de Noël', 'fr', mienne));
vrai(T.uniteHabituelle('Farinha', 'pt') === 'g' && T.uniteHabituelle('sel', 'fr') === 'pincée' && T.uniteHabituelle('œufs', 'fr') === '', 'unité habituelle');
console.log(`${n - rate}/${n} essais des idées réussis`);
process.exit(rate ? 1 : 0);
