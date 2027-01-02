const fs = require('fs'), A = __dirname + '/../app/src/main/assets/';
const { assembler, verifierIA, consigneIA, aPreparation } = new Function('module', ['classement.js', 'garde.js', 'idees.js', 'dictee.js', 'lecture.js', 'resume.js'].map(f => fs.readFileSync(A + f, 'utf8').replace("'use strict';", '').replace(/^if \(typeof module.*$/gm, '')).join('\n') + '\nreturn { assembler, verifierIA, consigneIA, aPreparation };')();
let n = 0, rate = 0;
const egal = (quoi, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { rate++; console.log('✗', quoi, '\n   ', a, '\n    attendu', b); } };
const fr = "Salut ! Aujourd'hui on fait des gaufres, abonne-toi ! Du coup je mets 250g de farine dans un saladier, j'ajoute trois œufs et 2 cuillères à soupe de sucre. Ensuite tu vas verser 40 centilitres de lait et tu mélanges bien. Franchement c'est trop bon ! Tu laisses reposer la pâte 30 minutes et tu fais cuire 4 minutes. Tu peux les manger avec du chocolat.";
let r = assembler('', fr, 'fr');
egal('ingrédients dits', r.ingredients, ['250 g de farine', '3 œufs', '2 c. à soupe de sucre', '40 cl de lait']);
egal('étapes', r.instructions.split('\n'), ['Mettre la farine dans un saladier.', 'Ajouter les œufs et le sucre.', 'Verser le lait et mélanger.', 'Laisser reposer la pâte 30 minutes.', 'Cuire 4 minutes.']);
r = assembler('Gaufres maison 🧇 Ingrédients : 250 g de farine  - 1 pincée de sel  - lait', fr, 'fr');
egal('réunis', [r.nom, r.ingredients], ['Gaufres maison', ['250 g de farine', '1 pincée de sel', '40 cl de lait', '3 œufs', '2 c. à soupe de sucre']]);
r = assembler('', 'Hello guys! Add two cups of flour and 3 eggs. Then pour the milk and mix. Bake for 20 minutes. Follow me for more!', 'en');
egal('anglais', [r.langue, r.ingredients], ['en', ['2 cups of flour', '3 eggs', 'milk']]);
r = assembler('', 'Olá! Junto 200 gramas de farinha e dois ovos. Depois deito o leite e misturo a massa. Levar ao forno 40 minutos.', 'pt');
egal('portugais', [r.langue, r.ingredients], ['pt', ['200 g de farinha', '2 ovos', 'leite']]);
egal('sans paroles', assembler('Cake\n200 g de farine\n3 œufs', '', 'fr').ingredients, ['200 g de farine', '3 œufs']);
const s = assembler('', fr, 'fr');
let v = verifierIA('NOM: Gaufres\nINGREDIENTS:\n- 250 g de farine\n- 5 œufs\n- 40 cl de lait\nETAPES:\n- Mélanger la farine, les œufs et le sucre.\n- Incorporer le lait.\n- Laisser reposer 30 minutes puis cuire 4 minutes.', s, fr, 'fr');
egal('IA vérifiée', v.ingredients, ['250 g de farine', '3 œufs', '40 cl de lait', '2 c. à soupe de sucre']);
egal('IA étapes', v.instructions.split('\n').length, 3);
v = verifierIA('NOM: Gaufres\nINGREDIENTS:\n- 250 g de farine\nETAPES:\n- Cuire 45 minutes à 200 °C.\n- Servir.', s, fr, 'fr');
egal('IA qui invente', v.instructions, s.instructions);
egal('IA hors format', verifierIA('Désolé, je ne peux pas.', s, fr, 'fr'), null);
// Réponses réelles de l'IA du téléphone.
for (const c of JSON.parse(fs.readFileSync(__dirname + '/ia.json', 'utf8'))) {
  const b = assembler(c.description, c.paroles, 'fr'), r = verifierIA(c.reponse, b, c.description + '\n' + c.paroles, b.langue);
  if (c.nom === 'blague') { egal('pas une recette', r, { aucune: true }); continue; }
  egal(c.nom + ' ingrédients', r.ingredients.length, c.nom === 'pt' ? 8 : 10);
  egal(c.nom + ' étapes', r.instructions.split('\n').length, c.nom === 'pt' ? 7 : 8);
  egal(c.nom + ' sans emoji', /[\u{10000}-\u{10FFFF}]/u.test(consigneIA(c.description, c.paroles, b.langue)), false);
}
const seule = assembler('Crêpes : 200 g de farine, 2 œufs, 50 cl de lait', '', 'fr');
egal('liste seule', aPreparation('', '', seule), false);
console.log(`${n - rate}/${n} résumés réussis`);
process.exit(rate ? 1 : 0);
