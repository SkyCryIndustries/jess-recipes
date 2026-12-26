const { classer } = require('../app/src/main/assets/classement.js');
const cas = [
  ['Gâteau au chocolat', ['200 g de chocolat', '100 g de sucre', '3 œufs'], 'patisserie'],
  ['Tarte aux pommes', ['4 pommes', 'pâte brisée', 'sucre'], 'patisserie'],
  ['Tarte aux pommes', [], 'patisserie'],
  ['Tarte aux poireaux', ['3 poireaux', 'crème', 'gruyère'], 'tarte'],
  ['Tarte au thon', ['1 boîte de thon', 'moutarde', 'tomates'], 'tarte'],
  ['Cake aux olives', ['olives', 'jambon', 'farine'], 'tarte'],
  ['Cake au citron', ['2 citrons', '150 g de sucre', 'farine', 'œufs'], 'patisserie'],
  ['Crêpes', ['farine', 'lait', 'œufs'], 'dessert', 'francais'],
  ['Quiche lorraine', ['lardons', 'crème', 'œufs'], 'tarte', 'francais'],
  ['Spaghetti carbonara', ['spaghetti', 'lardons', 'parmesan'], 'pates', 'italien'],
  ['Lasagnes', ['viande hachée', 'tomates', 'mozzarella'], 'pates', 'italien'],
  ['Risotto aux champignons', ['riz', 'champignons', 'parmesan'], 'pates', 'italien'],
  ['Soupe à la courge', ['1 courge', 'crème'], 'soupe'],
  ['Soupe de poisson', ['poisson', 'ail'], 'soupe'],
  ['Salade de fruits', ['fraises', 'kiwis', 'sucre'], 'dessert'],
  ['Salade de pâtes', ['pâtes', 'tomates'], 'salade'],
  ['Salade César', ['poulet', 'parmesan'], 'salade'],
  ['Poulet au curry', ['500 g de poulet', 'curry', 'lait de coco'], 'viande', 'indien'],
  ['Poulet rôti', ['1 poulet', 'thym'], 'viande'],
  ['Sauté de porc à la sauce soja', ['porc', 'sauce soja', 'gingembre'], 'viande', 'asiatique'],
  ['Filets de perche', ['filets de perche', 'beurre', 'citron'], 'poisson', 'suisse'],
  ['Saumon au four', ['2 pavés de saumon', 'aneth'], 'poisson'],
  ['Émincé zurichois', ['veau', 'champignons', 'crème'], 'viande', 'suisse'],
  ['Rösti', ['pommes de terre', 'beurre'], 'legume', 'suisse'],
  ['Gratin dauphinois', ['1 kg de pommes de terre', 'crème', 'ail'], 'legume', 'francais'],
  ['Pastéis de nata', ['pâte feuilletée', 'sucre', 'lait'], 'patisserie', 'portugais'],
  ['Bacalhau à Brás', ['morue', 'pommes de terre', 'œufs'], 'poisson', 'portugais'],
  ['Tiramisu', ['mascarpone', 'café', 'biscuits'], 'dessert', 'italien'],
  ['Mousse au chocolat', ['chocolat', 'œufs'], 'dessert'],
  ['Mousse de saumon', ['saumon', 'crème'], 'entree'],
  ['Tresse au beurre', ['farine', 'levure', 'lait'], 'pain'],
  ['Pain perdu', ['pain', 'lait', 'œufs'], 'petitdej'],
  ['Pancakes', ['farine', 'lait'], 'petitdej', 'americain'],
  ['Mojito', ['rhum', 'menthe'], 'boisson'],
  ['Pesto', ['basilic', 'parmesan'], 'sauce', 'italien'],
  ['Tacos au bœuf', ['bœuf', 'tortillas'], 'tarte', 'mexicain'],
  ['Guacamole', ['avocats', 'citron vert'], 'entree', 'mexicain'],
  ['La spéciale de mamie', ['farine', 'sucre', 'beurre'], 'patisserie'],
  ['La spéciale de papa', ['500 g de bœuf', 'carottes'], 'viande'],
  ['Purée', ['pommes de terre', 'lait'], 'legume'],
  ['Gratin de courgettes', ['courgettes', 'fromage'], 'legume'],
  ['Macarons', ["poudre d'amande", 'sucre glace'], 'patisserie', 'francais'],
  ['Truc', [], 'autre', 'aucun'],
];
const pt = [
  ['Bolo de chocolate', ['200 g de açúcar', 'farinha'], 'patisserie'], ['Bacalhau à Brás', ['bacalhau', 'batatas'], 'poisson', 'portugais'],
  ['Caldo verde', ['couve', 'chouriço'], 'soupe', 'portugais'], ['Pastéis de nata', ['massa folhada', 'açúcar'], 'patisserie', 'portugais'],
  ['Arroz de pato', ['pato', 'arroz'], 'pates', 'portugais'], ['Frango assado', ['1 frango', 'alho'], 'viande'], ['Tarte de maçã', ['4 maçãs', 'açúcar'], 'patisserie'],
  ['Tarte de atum', ['atum', 'queijo'], 'tarte'], ['Arroz doce', ['arroz', 'leite', 'açúcar'], 'dessert', 'portugais'], ['Pataniscas', ['bacalhau'], 'entree'],
  ['Receita da avó', ['farinha', 'açúcar', 'ovos'], 'patisserie'], ['Caril de frango', ['frango', 'caril'], 'viande', 'indien'], ['Sopa de legumes', ['cenoura'], 'soupe'], ['Pão caseiro', ['farinha', 'fermento'], 'pain'],
];
const en = [
  ['Chocolate cake', ['200 g sugar', 'flour', 'cocoa'], 'patisserie'], ['Apple pie', ['5 apples', 'sugar'], 'patisserie'], ['Fish pie', ['cod', 'potatoes'], 'poisson'],
  ['Chicken pie', ['chicken', 'leeks'], 'viande'], ['Tomato soup', ['tomatoes'], 'soupe'], ['Pancakes', ['flour', 'milk'], 'petitdej', 'americain'], ['Mac and cheese', ['macaroni', 'cheddar'], 'pates', 'americain'],
  ['Mashed potatoes', ['potatoes', 'butter'], 'legume'], ['Fish and chips', ['cod', 'potatoes'], 'poisson'], ['Chicken curry', ['chicken', 'curry powder'], 'viande', 'indien'], ['Banana bread', ['3 bananas', 'flour'], 'patisserie'],
  ['Tomato sauce', ['tomatoes', 'garlic'], 'sauce'], ["Grandma's special", ['beef', 'carrots'], 'viande'], ['Garlic bread', ['bread', 'garlic'], 'pain'], ['Caesar salad', ['chicken'], 'salade'],
];
for (const c of pt) c[4] = 'pt';
for (const c of en) c[4] = 'en';
cas.push(...pt, ...en);
let rate = 0;
for (const [nom, ing, cat, style, langue] of cas) {
  const r = classer(nom, ing, langue);
  if (r.cat !== cat || (style && r.style !== style)) { rate++; console.log('✗', nom, '→', r, 'attendu', cat, style || ''); }
}
console.log(`${cas.length - rate}/${cas.length} recettes bien classées`);
process.exit(rate ? 1 : 0);
