const { ingredients } = require('../app/src/main/assets/dictee.js');
const cas = [
  ['200 grammes de farine trois œufs et du sucre', ['200 g de farine', '3 œufs', 'sucre']],
  ['200 g de farine 100 g de beurre 3 œufs', ['200 g de farine', '100 g de beurre', '3 œufs']],
  ['du sel et du poivre', ['sel', 'poivre']],
  ['du sucre du beurre de la farine', ['sucre', 'beurre', 'farine']],
  ['sel poivre', ['sel poivre']],
  ['une pincée de sel', ['une pincée de sel']],
  ['deux cuillères à soupe d\'huile d\'olive', ["2 c. à soupe d'huile d'olive"]],
  ['un oignon deux gousses d\'ail', ['1 oignon', "2 gousses d'ail"]],
  ['un litre et demi de lait', ['1 litre et demi de lait']],
  ['une demi tasse de crème', ['une demi tasse de crème']],
  ['500 grammes de filets de perche du lac', ['500 g de filets de perche du lac']],
  ['250 g de farine de type 550 et 2 œufs', ['250 g de farine de type 550', '2 œufs']],
  ['farine, sucre, beurre', ['farine', 'sucre', 'beurre']],
  ['1,5 kilo de pommes de terre', ['1,5 kg de pommes de terre']],
  ['2 ou 3 carottes', ['2 ou 3 carottes']],
  ['100 grammes de riz puis 2 tomates', ['100 g de riz', '2 tomates']],
  ['une boîte de tomates une courgette', ['1 boîte de tomates', '1 courgette']],
  ['200g de chocolat noir à 70 % 3 œufs', ['200 g de chocolat noir à 70 %', '3 œufs']],
  ['', []],
  ['200 gramas de farinha três ovos e açúcar', ['200 g de farinha', '3 ovos', 'açúcar'], 'pt'],
  ['duas colheres de sopa de azeite uma cebola', ['2 c. de sopa de azeite', '1 cebola'], 'pt'],
  ['uma pitada de sal e pimenta', ['uma pitada de sal', 'pimenta'], 'pt'],
  ['um quilo de batatas e meio litro de leite', ['1 kg de batatas', 'meio litro de leite'], 'pt'],
  ['200 grams of flour three eggs and some sugar', ['200 g of flour', '3 eggs', 'sugar'], 'en'],
  ['two tablespoons of olive oil a pinch of salt', ['2 tbsp of olive oil', 'a pinch of salt'], 'en'],
  ['one and a half cups of milk and an onion', ['1 and a half cups of milk', '1 onion'], 'en'],
  ['half a cup of sugar', ['half a cup of sugar'], 'en'],
];
let rate = 0;
for (const [t, attendu, langue] of cas) {
  const r = ingredients(t, langue);
  if (JSON.stringify(r) !== JSON.stringify(attendu)) { rate++; console.log('✗', t, '→', r); }
}
console.log(`${cas.length - rate}/${cas.length} dictées bien découpées`);
process.exit(rate ? 1 : 0);
