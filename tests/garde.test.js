// Les fichiers de l'app partagent leurs variables, comme dans la page.
const fs = require('fs'), A = __dirname + '/../app/src/main/assets/';
const { separer, joindre, famille, retenir, proposer, composer, listeUnites } = new Function('module', ['classement.js', 'garde.js'].map(f => fs.readFileSync(A + f, 'utf8').replace("'use strict';", '').replace(/^if \(typeof module.*$/m, '')).join('\n') + '\nreturn { separer, joindre, famille, retenir, proposer, composer, listeUnites };')();
let n = 0, rate = 0;
const egal = (a, b, quoi) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { rate++; console.log('✗', quoi, '→', a, 'attendu', b); } };
for (const [t, l, nom] of [
  ['150 g de farinha', 'pt', 'farinha'], ['20 cl de leite', 'pt', 'leite'], ['2 ovos', 'pt', 'ovos'], ['Aroma de baunilha', 'pt', 'Aroma de baunilha'], ['2 dentes de alho', 'pt', 'alho'], ['2 c. de sopa de azeite', 'pt', 'azeite'], ['uma pitada de sal', 'pt', 'sal'], ['açúcar', 'pt', 'açúcar'], ['alho', 'pt', 'alho'], ['óleo', 'pt', 'óleo'], ['1/2 chávena de açúcar', 'pt', 'açúcar'],
  ['200g de farine', 'fr', 'farine'], ["2 c. à soupe d'huile d'olive", 'fr', "huile d'olive"], ['une pincée de sel', 'fr', 'sel'], ["3 gousses d’ail", 'fr', 'ail'], ['2 à 3 carottes', 'fr', 'carottes'], ['noix de coco', 'fr', 'noix de coco'], ['jus de citron', 'fr', 'jus de citron'], ['200 g de filets de perche', 'fr', 'filets de perche'], ['une noix de beurre', 'fr', 'beurre'], ['1,5 kg de pommes de terre', 'fr', 'pommes de terre'], ['lait', 'fr', 'lait'], ['Gâteau aux noix', 'fr', 'Gâteau aux noix'], ['2 gâteaux', 'fr', 'gâteaux'], ['léger', 'fr', 'léger'], ['laurier', 'fr', 'laurier'], ['un peu de beurre', 'fr', 'beurre'], ['gruyère', 'fr', 'gruyère'], ['desserts', 'fr', 'desserts'], ['ground beef', 'en', 'ground beef'],
  ['2 cups of flour', 'en', 'flour'], ['2 cups flour', 'en', 'flour'], ['a pinch of salt', 'en', 'salt'], ['3 eggs', 'en', 'eggs'], ['apple', 'en', 'apple'], ['2 cloves garlic', 'en', 'garlic'],
]) egal(separer(t, l).nom, nom, t);
egal(joindre('150 g', 'farinha', 'pt'), '150 g de farinha', 'pt'); egal(joindre('2', 'ovos', 'pt'), '2 ovos', 'nombre'); egal(joindre('2 c. à soupe', 'huile', 'fr'), '2 c. à soupe d’huile', 'fr');
egal(joindre('150 g de', 'farine', 'fr'), '150 g de farine', 'lien'); egal(joindre('2 cups', 'milk', 'en'), '2 cups of milk', 'en'); egal(joindre('150 g de', 'farinha', 'pt'), '150 g de farinha', 'lien pt'); egal(joindre('200 g', 'Farine', 'fr'), '200 g de farine', 'majuscule'); egal(joindre('', 'sel', 'fr'), 'sel', 'vide');
for (const [f, l] of Object.entries({
  base: 'farine,farinha,flour,sucre,açúcar em pó,levure,aroma de baunilha,pépites de chocolat,miel,cocoa powder,baking powder,poudre d’amande,sucre vanillé,pâte brisée,flocons d’avoine',
  frais: 'œufs,ovos,eggs,lait,leite,crème fraîche,beurre,manteiga,queijo,gruyère râpé,cream cheese,jaunes d’œufs',
  viande: 'poulet,blanc de poulet,viande hachée,bœuf haché,lardons,chouriço,frango,ground beef,jambon cru,carne picada', poisson: 'saumon,bacalhau,crevettes,tuna,filets de perche',
  legume: 'carottes,pommes de terre,oignon,ail,alho,tomates,persil,cebola,garlic,courgette,avocat', fruit: 'pommes,citron,jus de citron,morangos,banana,noix,lemon juice,limão,amandes effilées',
  feculent: 'riz,spaghetti,arroz,bread,chapelure,pão', epice: 'sel,poivre,cannelle,sal,black pepper,curry,noix de muscade,herbes de Provence,piri-piri,moutarde',
  huile: 'huile d’olive,azeite,sauce soja,bouillon de poulet,lait de coco,vinaigre,chicken stock,concentré de tomate', boisson: 'eau,vin blanc,água,water,rhum', autre: 'truc bizarre',
})) for (const x of l.split(',')) egal(famille(x), f, x);
for (const [n, u, nom, l, t] of [['200', 'g', 'farine', 'fr', '200 g de farine'], ['2', '', 'œufs', 'fr', '2 œufs'], ['2', 'pincée', 'sel', 'fr', '2 pincées de sel'], ['1,5', 'l', 'eau', 'fr', '1,5 l d’eau'], ['1/2', 'tasse', 'lait', 'fr', '1/2 tasse de lait'],
  ['1', 'c. à soupe', 'huile', 'fr', '1 c. à soupe d’huile'], ['3', 'dente', 'alho', 'pt', '3 dentes de alho'], ['20', 'cl', 'leite', 'pt', '20 cl de leite'], ['2', 'cup', 'flour', 'en', '2 cups of flour']]) egal(composer(n, u, nom, l), t, t);
// Toute unité proposée doit être relue comme une quantité.
for (const l of ['fr', 'pt', 'en']) for (const u of listeUnites(l)) for (const q of ['1', '2', '1,5', '1/2']) egal(separer(composer(q, u, 'sal', l), l).nom, 'sal', `${l} ${q} ${u}`);
const c = []; retenir(c, ['150 g de farinha', '2 ovos'], 'pt'); retenir(c, ['Farinha', '1 ovo', 'leite'], 'pt'); retenir(c, ['200 g de farine'], 'fr');
egal(c.map(x => [x.nom, x.n]), [['farinha', 2], ['ovos', 2], ['leite', 1], ['farine', 1]], 'sans doublon');
egal(proposer(c, '150 g de fa', 'pt').map(x => x.nom), ['farinha'], 'en tapant'); egal(proposer(c, '150 g', 'pt', ['2 ovos']).map(x => x.nom), ['farinha', 'leite'], 'déjà mis'); egal(proposer(c, 'fa', 'fr').map(x => x.nom), ['farine'], 'par langue');
console.log(`${n - rate}/${n} essais du garde-manger réussis`);
process.exit(rate ? 1 : 0);
