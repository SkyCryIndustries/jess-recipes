/* Le garde-manger : retient les ingrédients déjà notés et les range par famille.
   Pour corriger une famille, il suffit d'ajouter ou de déplacer un mot dans FAMILLES. */
'use strict';
const FAMILLES = [
  ['base', 'Farine, sucre et pâtisserie'], ['frais', 'Œufs, lait et fromages'], ['viande', 'Viandes et charcuterie'], ['poisson', 'Poissons et fruits de mer'],
  ['legume', 'Légumes et herbes'], ['fruit', 'Fruits et noix'], ['feculent', 'Pâtes, riz et pain'], ['epice', 'Sel, épices et condiments'],
  ['huile', 'Huiles, sauces et bouillons'], ['boisson', 'Eau, vin et boissons'], ['autre', 'Autres'],
];
const MOTS_FAMILLE = {
  base: mots(`caramelo,palitos la reine,ladyfingers,pizza dough,dough,farine,sucre,sucre glace,sucre vanille,cassonade,levure,levure chimique,poudre a lever,bicarbonate,maizena,fecule,cacao,chocolat,pepites de chocolat,vanille,arome,extrait,extrait de vanille,miel,sirop d erable,sirop,caramel,confiture,nutella,pate a tartiner,poudre d amande,poudre de noisette,gelatine,agar agar,colorant,pate brisee,pate feuilletee,pate sablee,pate a pizza,biscuit,speculoos,vermicelles,beurre de cacahuete,flocons d avoine,noix de coco rapee,
    farinha,acucar,acucar em po,fermento,amido,cacau,chocolate,baunilha,aroma,essencia,mel,xarope,doce de leite,leite condensado,compota,gelatina,massa folhada,massa quebrada,bolacha,bolacha maria,aveia,flocos de aveia,manteiga de amendoim,coco ralado,
    flour,sugar,icing sugar,baking powder,baking soda,yeast,cornflour,cornstarch,cocoa,chocolate chips,vanilla,honey,golden syrup,maple syrup,syrup,jam,gelatine,puff pastry,shortcrust pastry,pastry,oats,ground almonds,peanut butter,condensed milk,marshmallow,digestive biscuits,sprinkles`),
  frais: mots(`parmesao,oeuf,jaune d oeuf,blanc d oeuf,lait,creme,creme fraiche,creme liquide,beurre,margarine,yaourt,yogourt,seré,sere,fromage,fromage blanc,gruyere,emmental,parmesan,mozzarella,feta,chevre,roquefort,raclette,mascarpone,ricotta,cheddar,vacherin,burrata,gorgonzola,halloumi,comte,brie,camembert,philadelphia,petit suisse,
    ovo,gema,clara,leite,natas,nata,manteiga,iogurte,queijo,requeijao,
    egg,egg yolk,egg white,milk,cream,double cream,sour cream,butter,yoghurt,yogurt,cheese,cream cheese`),
  viande: [...VIANDE, ...LANGUES.pt.viande, ...LANGUES.en.viande, ...mots('salsichas,pancetta,prosciutto,salami,mortadelle,coppa,rosette,viande sechee,speck,magret,hache,boulette,carne picada,salsichas,salame,pepperoni,mince')],
  poisson: [...POISSON, ...LANGUES.pt.poisson, ...LANGUES.en.poisson],
  legume: [...LEGUME, ...LANGUES.pt.legume, ...LANGUES.en.legume, ...mots(`aipo,spring greens,sweetcorn,endro,filetes de perca,perca,perch,camaroes,camaraos,camarao,mexilhoes,palourde,clam,ail,gousse d ail,echalote,salade,laitue,roquette,mache,concombre,radis,avocat,patate douce,artichaut,olive,cornichon,persil,basilic,ciboulette,coriandre,menthe,aneth,thym,romarin,sauge,estragon,ciboule,citronnelle,gingembre,germes de soja,tofu,legume,chou rouge,rutabaga,panais,haricots verts,
    alho,chalota,rucula,agriao,rabanete,abacate,azeitona,salsa,coentros,hortela,manjericao,cebolinho,tomilho,alecrim,gengibre,batata doce,legumes,
    garlic,shallot,spring onion,rocket,radish,avocado,sweet potato,olive,gherkin,parsley,basil,chives,coriander,cilantro,mint,dill,thyme,rosemary,sage,ginger,kale,vegetable,green beans`)],
  fruit: [...FRUIT, ...LANGUES.pt.fruit, ...LANGUES.en.fruit, ...mots(`frutos vermelhos,ruibarbo,nozes,pinhoes,citron vert,jus de citron,zeste,jus d orange,noix,amande,noisette,pistache,cacahuete,noix de cajou,noix de pecan,pignon,raisins secs,datte,pasteque,grenade,litchi,cassis,groseille,nectarine,clementine,mandarine,pamplemousse,graine,sesame,marron,chataigne,
    limao,lima,raspa,sumo de limao,noz,amendoa,avela,amendoim,caju,pinhao,passas,tamara,melancia,castanha,
    lemon,lime,zest,lemon juice,walnut,almond,hazelnut,pistachio,peanut,cashew,pecan,pine nut,raisin,sultana,date,watermelon,cranberry,nut`)],
  feculent: [...FECULENT, ...LANGUES.pt.feculent, ...LANGUES.en.feculent, ...mots(`semola,tortilhas,pain,pain de mie,chapelure,baguette,tortilla,polenta,couscous,lasagne,feuilles de lasagne,brioche,wrap,pita,galette,frites,spatzli,cornettes,
    pao,pao ralado,polenta,cuscuz,tostas,bread,breadcrumbs,couscous,polenta,tortillas,bun,oatcakes`)],
  epice: mots(`sel,poivre,cannelle,muscade,noix de muscade,curry,curcuma,cumin,paprika,piment,piment d espelette,safran,herbes de provence,herbes,laurier,feuille de laurier,origan,clou de girofle,cardamome,quatre epices,epice,ras el hanout,garam masala,anis,badiane,aromat,sesame noir,moutarde,cenovis,raifort,fleur de sel,ail en poudre,
    sal,pimenta,canela,noz moscada,caril,acafrao,cominhos,pimentao doce,colorau,piri piri,louro,oregaos,cravinho,ervas,especiarias,mostarda,malagueta,
    salt,pepper,black pepper,cinnamon,nutmeg,turmeric,chilli,chili,saffron,bay leaf,bay leaves,oregano,clove,mixed herbs,allspice,spice,mustard,horseradish,curry powder,garlic powder`),
  huile: mots(`huile,vinaigre,sauce,sauce soja,sauce tomate,coulis de tomate,concentre de tomate,puree de tomate,mayonnaise,ketchup,tabasco,pesto,bouillon,fond de veau,cube de bouillon,lait de coco,nuoc mam,harissa,worcestershire,tahini,maggi,miso,wasabi,vinaigrette,creme de coco,
    azeite,oleo,vinagre,molho,molho de soja,molho de tomate,polpa de tomate,concentrado de tomate,maionese,caldo,leite de coco,massa de pimentao,
    oil,vinegar,soy sauce,tomato sauce,tomato paste,tomato puree,mayo,mayonnaise,stock,chicken stock,beef stock,vegetable stock,fish stock,broth,gravy,coconut milk,hot sauce`),
  boisson: mots(`port,gelo,eau,eau gazeuse,vin,vin blanc,vin rouge,biere,rhum,cognac,porto,kirsch,whisky,vodka,liqueur,champagne,cafe,the,limonade,jus,cidre,glacon,
    agua,vinho,vinho branco,vinho tinto,cerveja,rum,aguardente,licor,cha,sumo,
    water,sparkling water,wine,white wine,red wine,beer,coffee,tea,juice,cider,ice`),
};

// Ce qui précède le nom : « 2 c. à soupe d'huile », « 150 g de farinha », « a pinch of salt ».
const CONTENANTS = {
  fr: "c\\. ?à ?(?:soupe|café|s\\.?|c\\.?)|càs|càc|cs|cc|cuillères? à (?:soupe|café)|tasses?|verres?|pincées?|sachets?|boîtes?|gousses?|tranches?|poignées?|feuilles?|branches?|brins?|bouquets?|paquets?|pots?|briques?|cubes?|gouttes?|noix(?= de beurre)|noisette(?= de beurre)|plaques?|rouleaux?|bols?|peu|filet(?= d.huile)|litres?|bottes?|têtes?|morceaux?",
  pt: "c\\. ?de ?(?:sopa|chá)|colher(?:es)? de (?:sopa|chá|café)|chávenas?|copos?|pitadas?|pacotes?|saquetas?|latas?|dentes?|fatias?|folhas?|ramos?|embalagens|embalagem|punhados?|frascos?|cubos?|gotas?|fio|pouco|litros?|molhos?|raminhos?|noz",
  en: "cups?|tbsp|tsp|tablespoons?|teaspoons?|pinch(?:es)?|cloves?|slices?|cans?|tins?|packs?|packets?|handfuls?|sprigs?|bunch(?:es)?|sticks?|oz|lbs?|pints?|jars?|drops?|leaves|leaf|sheets?|knob|bit|little|splash|dash|lit(?:re|er)s?|pieces?",
};
const LIEN = { fr: "(?:de la |de l['’]|du |des |de |d['’])", pt: '(?:de |do |da |dos |das )', en: '(?:of )' };
const DETER = { fr: '(?:une?|quelques|deux|trois|quatre|cinq|six|demie?|le|la|les|du|des|de la)', pt: '(?:uma?|alguns|algumas|dois|duas|três|quatro|meia|meio|os?|as?)', en: '(?:an?|one|some|a few|few|two|three|four|half|the)' };
const NOMBRE = "(?:\\d+(?:[.,/]\\d+)?|[½¼¾])(?:\\s*(?:-|à|a|ou|to|or)\\s*\\d+(?:[.,]\\d+)?)?(?:\\s*[½¼¾])?";
const FIN_MOT = '(?![a-zà-öø-ÿœ])';                         // \b ne connaît pas les accents : « gâteau » n'est pas « g » + « âteau »
const MESURES = `(?:kg|g|mg|ml|cl|dl|l)${FIN_MOT}\\.?`;
const decoupes = {};
/** Sépare « 150 g de » et « farine ». */
function separer(texte, l) {
  const re = decoupes[l] ||= new RegExp(`^\\s*((?:(?:${NOMBRE}|${DETER[l]}(?=\\s))\\s*)*(?:(?:${MESURES}\\s*${LIEN[l]}?)|(?:(?:petite?s?|bonne|gros(?:se)?s?|grande?s?|small|large|big|good|pequen[oa]s?)\\s+)?(?:${CONTENANTS[l]})\\s+(?:${LIEN[l]}${l === 'en' ? '|(?<=(?:cups?|tbsp|tsp|oz|lbs?|cloves?|tablespoons?|teaspoons?)\\s+)' : ''}))?)`, 'i');
  const q = re.exec(texte)[0];
  return { quantite: q.trim(), nom: texte.slice(q.length).trim() };
}
/** Remet une quantité devant un nom, avec le bon petit mot de liaison. */
function joindre(quantite, nom, l) {
  const q = quantite.trim();
  if (!q) return nom;
  // Le clavier met une majuscule au nom : « 200 g de Farine » → « 200 g de farine ».
  if (/^\p{Lu}[^\p{Lu}]*$/u.test(nom)) nom = nom.charAt(0).toLowerCase() + nom.slice(1);
  if (/['’]$/.test(q)) return q + nom;
  if (/[\d½¼¾]$/.test(q) || new RegExp(`(?:^|\\s)${LIEN[l].trim()}$`.replace(/ \|/g, '|').replace(/ \)/g, ')'), 'i').test(q) || new RegExp(`^${DETER[l]}$`, 'i').test(q)) return `${q} ${nom}`;
  if (l === 'fr') return /^[aeiouhyàâéèêëîïôœùû]/i.test(nom) ? `${q} d’${nom}` : `${q} de ${nom}`;
  return `${q} ${l === 'pt' ? 'de' : 'of'} ${nom}`;
}
// Unités proposées sous le nom : [au singulier, au pluriel]. La première, vide, compte des pièces.
const UNITES = {
  fr: { piece: 'pièce', mots: [['pincée', 'pincées'], ['sachet', 'sachets'], ['gousse', 'gousses'], ['tranche', 'tranches'], ['tasse', 'tasses']], cuil: ['c. à soupe', 'c. à café'] },
  pt: { piece: 'unidade', mots: [['pitada', 'pitadas'], ['pacote', 'pacotes'], ['dente', 'dentes'], ['fatia', 'fatias'], ['chávena', 'chávenas']], cuil: ['c. de sopa', 'c. de chá'] },
  en: { piece: 'piece', mots: [['pinch', 'pinches'], ['packet', 'packets'], ['clove', 'cloves'], ['slice', 'slices'], ['cup', 'cups']], cuil: ['tbsp', 'tsp'] },
};
const listeUnites = l => ['', 'g', 'kg', 'ml', 'cl', 'dl', 'l', ...UNITES[l].cuil, ...UNITES[l].mots.map(m => m[0])];
/** « 2 » + « pincée » + « sel » → « 2 pincées de sel ». */
function composer(nombre, unite, nom, l) {
  const n = nombre.trim(), m = UNITES[l].mots.find(x => x[0] === unite);
  const v = /^\d+([.,]\d+)?$/.test(n) ? parseFloat(n.replace(',', '.')) : /^\d+\s*\/\s*\d+$|^[½¼¾]$/.test(n) ? .5 : 2;
  const u = m ? m[(l === 'fr' ? v >= 2 : v > 1) ? 1 : 0] : unite;
  return joindre(`${n} ${u}`, nom, l);
}
const cleNom = nom => singulier(nom);
/** Famille d'un ingrédient : l'expression la plus longue, puis la plus proche du début, l'emporte. */
function famille(nom) {
  const n = ' ' + singulier(nom) + ' ';
  let f = 'autre', mieux = -99;
  for (const k in MOTS_FAMILLE) for (const m of MOTS_FAMILLE[k]) {
    const c = cle(m), pos = n.indexOf(c);
    if (pos < 0) continue;
    const p = 10 * c.trim().split(' ').length - pos * .4;
    if (p > mieux) { mieux = p; f = k; }
  }
  return f;
}
/** Ajoute les ingrédients d'une recette à la liste retenue. */
function retenir(connus, lignes, l) {
  for (const t of lignes) {
    let { nom } = separer(t, l);
    nom = nom.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    if (nom.length < 2 || nom.length > 40) continue;
    nom = nom.charAt(0).toLowerCase() + nom.slice(1);
    const k = cleNom(nom), deja = connus.find(x => x.l === l && cleNom(x.nom) === k);
    if (deja) deja.n++; else connus.push({ nom, l, n: 1 });
  }
}
/** Propositions pour ce qui est en train d'être tapé, les plus utilisées d'abord. */
function proposer(connus, texte, l, sauf = []) {
  const { nom } = separer(texte, l), q = net(nom), pris = new Set(sauf.map(t => cleNom(separer(t, l).nom)));
  return connus.filter(x => x.l === l && !pris.has(cleNom(x.nom)) && net(x.nom) !== q && (!q || (' ' + net(x.nom)).includes(' ' + q)))
    .sort((a, b) => (q ? net(b.nom).startsWith(q) - net(a.nom).startsWith(q) : 0) || b.n - a.n || a.nom.localeCompare(b.nom, l));
}
const FACULTATIF = /[\s,(]*\b(facultatif|facultative|facultatifs|facultatives|optionnel|optionnelle|en option|opcional|opcionais|optional)\b[)\s.]*$/i;
if (typeof module !== 'undefined') module.exports = { separer, joindre, famille, retenir, proposer, composer, listeUnites };
