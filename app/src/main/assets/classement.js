/* Classement automatique des recettes : catégorie (type de plat) et style (cuisine d'origine).
   Pour corriger un classement, il suffit d'ajouter ou de déplacer un mot dans les listes. */
'use strict';
const CATEGORIES = [
  ['patisserie', 'Pâtisserie'], ['dessert', 'Desserts'], ['petitdej', 'Petit-déjeuner'], ['pain', 'Pains et brioches'],
  ['entree', 'Entrées et apéro'], ['soupe', 'Soupes'], ['salade', 'Salades'], ['pates', 'Pâtes et riz'],
  ['tarte', 'Pizzas et tartes salées'], ['viande', 'Viandes'], ['poisson', 'Poissons'], ['legume', 'Légumes et accompagnements'],
  ['sauce', 'Sauces'], ['boisson', 'Boissons'], ['autre', 'Autres'],
];
const STYLES = [
  ['suisse', 'Suisse'], ['francais', 'Français'], ['italien', 'Italien'], ['portugais', 'Portugais'], ['espagnol', 'Espagnol'],
  ['oriental', 'Oriental'], ['asiatique', 'Asiatique'], ['indien', 'Indien'], ['mexicain', 'Mexicain'], ['americain', 'Américain'],
  ['aucun', 'Sans style'],
];

// Les mêmes noms dans la langue de chaque livre.
const TRADUCTIONS = {
  pt: { patisserie: 'Bolos e pastelaria', dessert: 'Sobremesas', petitdej: 'Pequeno-almoço', pain: 'Pães', entree: 'Entradas e petiscos', soupe: 'Sopas', salade: 'Saladas', pates: 'Massas e arroz', tarte: 'Pizas e tartes salgadas', viande: 'Carnes', poisson: 'Peixes', legume: 'Legumes e acompanhamentos', sauce: 'Molhos', boisson: 'Bebidas', autre: 'Outros',
    suisse: 'Suíço', francais: 'Francês', italien: 'Italiano', portugais: 'Português', espagnol: 'Espanhol', oriental: 'Oriental', asiatique: 'Asiático', indien: 'Indiano', mexicain: 'Mexicano', americain: 'Americano', aucun: 'Sem estilo' },
  en: { patisserie: 'Cakes and baking', dessert: 'Desserts', petitdej: 'Breakfast', pain: 'Breads', entree: 'Starters and snacks', soupe: 'Soups', salade: 'Salads', pates: 'Pasta and rice', tarte: 'Pizzas and savoury tarts', viande: 'Meat', poisson: 'Fish', legume: 'Vegetables and sides', sauce: 'Sauces', boisson: 'Drinks', autre: 'Other',
    suisse: 'Swiss', francais: 'French', italien: 'Italian', portugais: 'Portuguese', espagnol: 'Spanish', oriental: 'Middle Eastern', asiatique: 'Asian', indien: 'Indian', mexicain: 'Mexican', americain: 'American', aucun: 'No style' },
};

const mots = s => s.split(',').map(x => x.trim()).filter(Boolean);

// Mots du nom qui disent directement de quel plat il s'agit. Une expression longue l'emporte sur un mot court.
const PLATS = {
  patisserie: mots('gateau,biscuit,cookie,sable,brownie,cupcake,eclair,macaron,madeleine,financier,tartelette,moelleux,fondant,genoise,chou a la creme,choux a la creme,chouquette,profiterole,millefeuille,mille feuille,clafoutis,cheesecake,fraisier,charlotte,buche,galette des rois,paris brest,tarte tatin,quatre quarts,pain d epices,carrot cake,banana bread,muffin,crumble,strudel,meringue,croquant,patisserie,pastel de nata,pasteis de nata,donut,beignet,tourte aux noix,linzer,financiers,opera,saint honore,cannele,speculoos,layer cake,roule au chocolat,cake pops'),
  dessert: mots('dessert,mousse au chocolat,creme brulee,creme caramel,creme dessert,flan,tiramisu,panna cotta,glace,sorbet,compote,riz au lait,ile flottante,salade de fruits,yaourt,yogourt,pudding,truffe au chocolat,truffes au chocolat,bonbon,caramel,sundae,milk tart,fondue au chocolat,poire belle helene,peche melba,arroz doce,mochi,baklava,creme catalane,semoule au lait'),
  petitdej: mots('petit dejeuner,petit dej,pancake,gaufre,granola,muesli,musli,birchermuesli,porridge,pain perdu,oeufs brouilles,oeuf brouille,smoothie bowl,confiture,avocado toast,overnight oats,oeufs benedicte'),
  pain: mots('pain,brioche,baguette,tresse,focaccia,naan,croissant,pain au chocolat,bagel,fougasse,ciabatta,zopf,pain de mie,petits pains,pita,cramique,bun'),
  entree: mots('entree,apero,aperitif,tapas,tapenade,houmous,guacamole,tzatziki,bruschetta,verrine,rillettes,terrine,carpaccio,tartare,nem,rouleau de printemps,rouleaux de printemps,samossa,samoussa,falafel,croquette,feuillete,antipasti,ceviche,oeuf mimosa,oeufs mimosa,gougere,blini,dip,accras,caviar d aubergine,toast,wrap apero'),
  soupe: mots('soupe,veloute,potage,bouillon,minestrone,gaspacho,gazpacho,ramen,pho,bisque,bouillabaisse,consomme,caldo verde,chowder,creme de courge,tom yum'),
  salade: mots('salade,taboule,coleslaw,poke bowl,buddha bowl,caesar'),
  pates: mots('pates,pate carbonara,spaghetti,tagliatelle,penne,macaroni,lasagne,ravioli,tortellini,gnocchi,cannelloni,linguine,fusilli,farfalle,carbonara,bolognaise,risotto,riz,paella,nouille,pad thai,cornettes,spaetzli,spatzli,macaronis,chahan,rizotto,biryani,couscous,polenta,orecchiette,macaronis du chalet'),
  tarte: mots('pizza,quiche,flammekueche,tarte flambee,pissaladiere,calzone,tourte,cake sale,tarte salee,ramequin au fromage,gateau au fromage suisse,croque monsieur,panini,sandwich,burger,hamburger,hot dog,tacos,burrito,fajita,quesadilla,wrap,kebab,enchilada'),
  viande: mots('boeuf bourguignon,bourguignon,blanquette,pot au feu,roti,steak,entrecote,cordon bleu,escalope,saltimbocca,osso buco,boulette,ragout,emince,cote de porc,cotes de porc,brochette,tajine,tagine,chili con carne,hachis parmentier,cassoulet,choucroute,paupiette,filet mignon,magret,coq au vin,fondue bourguignonne,fondue chinoise,poulet,papet vaudois,goulasch,gateau de viande,pain de viande,stroganoff,bacalhau de carne,francesinha,nuggets,ailes de poulet,tandoori,tikka masala'),
  poisson: mots('fish and chips,moules frites,moules marinieres,brandade,sushi,maki,sashimi,bacalhau,filets de perche,papillote de saumon,gambas,fruits de mer,fondue de la mer,pave de saumon'),
  legume: mots('puree,gratin dauphinois,ratatouille,frites,rosti,roesti,legumes rotis,poelee de legumes,pommes de terre sautees,jardiniere,tian,wok de legumes,curry de legumes,dahl,dal,legumes,fondue,raclette,tartiflette,omelette,accompagnement'),
  sauce: mots('vinaigrette,pesto,mayonnaise,ketchup,bechamel,marinade,coulis,chutney,aioli,chimichurri,beurre maitre d hotel,pate a tartiner,ganache,creme patissiere,glacage'),
  boisson: mots('boisson,cocktail,mojito,limonade,smoothie,jus,sirop,the glace,milkshake,sangria,punch,chocolat chaud,cafe glace,vin chaud,spritz,caipirinha,infusion,lassi,eau detox,pina colada,margarita,lait de poule'),
};

// Plats qui existent en sucré et en salé : les ingrédients décident.
const DOUBLES = {
  tarte: ['patisserie', 'tarte'], cake: ['patisserie', 'tarte'], crepe: ['dessert', 'tarte'], galette: ['patisserie', 'legume'],
  mousse: ['dessert', 'entree'], souffle: ['dessert', 'tarte'], gratin: ['dessert', 'legume'], muffin: ['patisserie', 'entree'],
  gaufre: ['petitdej', 'tarte'], verrine: ['dessert', 'entree'], crumble: ['patisserie', 'legume'], cheesecake: ['patisserie', 'entree'],
  roule: ['patisserie', 'entree'], chausson: ['patisserie', 'tarte'], sable: ['patisserie', 'entree'], cookie: ['patisserie', 'entree'],
  beignet: ['patisserie', 'entree'], tartelette: ['patisserie', 'tarte'], tartine: ['petitdej', 'entree'], brochette: ['dessert', 'viande'],
  clafoutis: ['patisserie', 'tarte'], compote: ['dessert', 'legume'], tartare: ['dessert', 'entree'], carpaccio: ['dessert', 'entree'],
  feuillete: ['patisserie', 'entree'], tourte: ['patisserie', 'tarte'], panna: ['dessert', 'entree'],
};

const VIANDE = mots('poulet,boeuf,porc,veau,agneau,dinde,canard,lapin,viande,viande hachee,steak,saucisse,chorizo,lard,lardon,jambon,bacon,merguez,cervelas,saucisson,roti,cotelette,escalope,mouton,cheval,chevreuil,cerf,foie gras,carne,frango');
const POISSON = mots('poisson,saumon,thon,cabillaud,truite,perche,crevette,moule,calamar,poulpe,sardine,morue,colin,lieu,dorade,daurade,bar,sole,maquereau,anchois,fruits de mer,crabe,homard,saint jacques,scampi,feras,fera,lotte,gambas,surimi');
const FECULENT = mots('pates,spaghetti,penne,tagliatelle,riz,nouille,macaroni,lasagne,quinoa,boulgour,semoule,gnocchi,linguine');
const LEGUME = mots('courgette,aubergine,carotte,poireau,pomme de terre,pommes de terre,patate,chou,chou fleur,brocoli,epinard,haricot,petit pois,petits pois,poivron,champignon,courge,potiron,tomate,oignon,fenouil,navet,betterave,asperge,lentille,pois chiche,celeri,endive,cote de bette,mais');
const FRUIT = mots('pomme,poire,fraise,framboise,banane,cerise,abricot,peche,prune,pruneau,mangue,ananas,myrtille,mure,rhubarbe,kiwi,raisin,orange,citron,noix de coco,figue,fruits rouges,fruit,melon');
const SUCRE = mots('sucre,sucre glace,sucre vanille,chocolat,cacao,vanille,miel,caramel,nutella,confiture,sirop d erable,mascarpone,praline,cannelle,poudre d amande,amande,noisette,pepites de chocolat,speculoos,marron,creme de marron,daim,ovomaltine');
const SALE = [...VIANDE, ...POISSON, ...LEGUME, ...mots('fromage,gruyere,emmental,parmesan,mozzarella,feta,chevre,roquefort,raclette,ail,echalote,moutarde,bouillon,poivre,olive,persil,basilic,thym,romarin,sauce soja,cumin,curry,sale,legume,avocat,cheddar,raifort')];

const CUISINES = {
  suisse: mots('suisse,vaudois,valaisan,fribourgeois,bernois,zurichois,zurichoise,bale,grisons,tessinois,jurassien,neuchatelois,genevois,rosti,roesti,raclette,fondue moitie moitie,fondue au fromage,papet,malakoff,cuchaule,birchermuesli,birchermusli,longeole,taillaule,zopf,spaetzli,spatzli,cervelas,vacherin fribourgeois,ramequin au fromage,macaronis du chalet,cornettes,cenovis,ovomaltine,filets de perche,tete de moine,merveilles,double creme de gruyere'),
  francais: mots('francais,francaise,bourguignon,bourguignonne,blanquette,quiche,ratatouille,cassoulet,pot au feu,gratin dauphinois,tartiflette,coq au vin,bouillabaisse,tarte tatin,crepe,galette bretonne,breton,bretonne,provencal,provencale,alsacien,alsacienne,choucroute,flammekueche,nicoise,lorraine,savoyard,savoyarde,normande,normand,basquaise,croque monsieur,hachis parmentier,creme brulee,macaron,clafoutis,madeleine,eclair,mille feuille,millefeuille,paris brest,profiterole,magret'),
  italien: mots('italien,italienne,pizza,spaghetti,lasagne,risotto,carbonara,bolognaise,tiramisu,panna cotta,gnocchi,pesto,osso buco,ravioli,focaccia,bruschetta,minestrone,milanaise,tagliatelle,penne,linguine,polenta,antipasti,cannelloni,arrabbiata,saltimbocca,calzone,parmigiana,tortellini,mozzarella,mascarpone,parmesan,burrata,pancetta,gorgonzola,ricotta,prosciutto'),
  portugais: mots('portugais,portugaise,bacalhau,pastel de nata,pasteis de nata,caldo verde,francesinha,feijoada,arroz doce,bifana,cataplana,piri piri,chourico,rissois,a bras,cozido a portuguesa,caldeirada'),
  espagnol: mots('espagnol,espagnole,paella,gaspacho,gazpacho,tapas,tortilla espagnole,churros,sangria,creme catalane,patatas bravas,chorizo,manchego'),
  oriental: mots('oriental,orientale,marocain,marocaine,tunisien,tunisienne,algerien,libanais,libanaise,turc,turque,grec,grecque,couscous,tajine,tagine,houmous,falafel,taboule,kebab,shawarma,chakchouka,baklava,tzatziki,moussaka,harissa,ras el hanout,tahini,halloumi,merguez,pastilla,harira'),
  asiatique: mots('asiatique,chinois,chinoise,japonais,japonaise,thai,thailandais,vietnamien,vietnamienne,coreen,coreenne,sushi,maki,ramen,pho,pad thai,nem,wok,sashimi,gyoza,bibimbap,bo bun,rouleau de printemps,rouleaux de printemps,teriyaki,mochi,aigre douce,tom yum,sauce soja,nuoc mam,huile de sesame,nouille de riz,lait de coco,citronnelle,miso,wasabi,sauce huitre,kimchi,tofu,gingembre'),
  indien: mots('indien,indienne,tikka masala,tandoori,naan,biryani,dahl,dal,samossa,samoussa,butter chicken,korma,lassi,raita,garam masala,paneer,ghee,curcuma,curry'),
  mexicain: mots('mexicain,mexicaine,tacos,burrito,fajita,quesadilla,guacamole,chili con carne,enchilada,nachos,tex mex,tortilla,jalapeno,margarita'),
  americain: mots('americain,americaine,burger,hamburger,brownie,cookie,cheesecake,pancake,hot dog,coleslaw,mac and cheese,donut,muffin,carrot cake,banana bread,bbq,barbecue,ribs,pulled pork,cupcake,milkshake,bagel,peanut butter,beurre de cacahuete,cheddar'),
};

// Mots en plus pour les recettes en portugais et en anglais. Les mots français restent reconnus (quiche, tacos, pesto…).
const LANGUES = {
  fr: { plats: {}, doubles: {} },
  pt: {
    plats: {
      patisserie: mots('bolo,bolo de laranja,bolo de chocolate,bolo de bolacha,bolacha,biscoito,queque,queijada,pastel de nata,pasteis de nata,torta de laranja,bola de berlim,sonho,bolo rei,pao de lo,brigadeiro,toucinho do ceu,ovos moles'),
      dessert: mots('sobremesa,pudim,gelado,mousse de chocolate,arroz doce,leite creme,aletria,salada de fruta,baba de camelo,serradura,rabanada,farofias,doce da casa'),
      petitdej: mots('pequeno almoco,panqueca,papas de aveia,ovos mexidos,compota,torrada'),
      pain: mots('pao,broa,folar,bola de carne,pao de deus,bolo do caco'),
      entree: mots('entrada,petisco,rissol,rissois,pataniscas,pasteis de bacalhau,bolinhos de bacalhau,croquete,chamucas,peixinhos da horta,moelas,salgado'),
      soupe: mots('sopa,caldo verde,caldo,canja,acorda,creme de legumes,creme de abobora'),
      salade: mots('salada'),
      pates: mots('massa,esparguete,arroz,arroz de pato,arroz de marisco,arroz de tamboril,lasanha,macarrao,massada,risoto'),
      tarte: mots('piza,tosta mista,sandes,bifana,prego,francesinha,empada,empadao,cachorro quente'),
      viande: mots('frango assado,frango,cozido a portuguesa,feijoada,carne de porco a alentejana,carne,bife,bitoque,alheira,costeletas,rojoes,cabrito assado,leitao,almondegas,espetada,estufado,jardineira,chanfana,vitela assada,arroz de cabidela'),
      poisson: mots('bacalhau,bacalhau a bras,bacalhau com natas,bacalhau a gomes de sa,sardinhas assadas,caldeirada,cataplana,polvo a lagareiro,peixe grelhado,ameijoas a bulhao pato,camaroes ao alho,gambas ao alho'),
      legume: mots('batatas fritas,batatas assadas,batata a murro,migas,pure de batata,legumes assados,esparregado,ervilhas com ovos,omelete,acompanhamento'),
      sauce: mots('molho,maionese,molho verde,piri piri,massa de pimentao'),
      boisson: mots('bebida,sumo,batido,limonada,cha gelado,ginjinha,licor,poncha'),
    },
    doubles: { tarte: ['patisserie', 'tarte'], torta: ['patisserie', 'tarte'], crepe: ['dessert', 'tarte'], mousse: ['dessert', 'entree'], folhado: ['patisserie', 'entree'], pastel: ['patisserie', 'entree'], queijada: ['patisserie', 'entree'], waffle: ['petitdej', 'tarte'] },
    viande: mots('frango,carne,porco,vaca,novilho,vitela,borrego,cabrito,peru,pato,coelho,chourico,linguica,presunto,fiambre,toucinho,bife,morcela,alheira,leitao'),
    poisson: mots('peixe,bacalhau,salmao,atum,pescada,polvo,lula,camarao,ameijoa,mexilhao,sardinha,robalo,dourada,tamboril,choco,marisco,carapau'),
    feculent: mots('massa,esparguete,arroz,macarrao,lasanha,aletria'),
    legume: mots('batata,cenoura,cebola,couve,brocolo,espinafre,feijao,ervilha,pimento,cogumelo,abobora,tomate,alface,pepino,grao de bico,lentilha,nabo,alho frances,beringela,curgete,courgette,milho,espargo'),
    fruit: mots('maca,pera,morango,framboesa,banana,cereja,alperce,pessego,ameixa,manga,ananas,abacaxi,mirtilo,laranja,coco,figo,uva,melao,maracuja,fruta'),
    sucre: mots('acucar,chocolate,cacau,baunilha,mel,caramelo,canela,amendoa,noz,leite condensado,doce de leite,bolacha maria,compota'),
    sale: mots('queijo,alho,azeite,azeitona,salsa,coentros,oregaos,louro,mostarda,caldo,pimenta,colorau,caril,salgado,legume'),
    farine: mots('farinha,maizena,amido de milho'),
  },
  en: {
    plats: {
      patisserie: mots('cake,chocolate cake,lemon cake,birthday cake,scone,shortbread,cinnamon roll,apple pie,pecan pie,pumpkin pie,lemon meringue pie,biscuits,flapjack,victoria sponge,sponge cake,tray bake,blondie,sticky toffee pudding,danish,gingerbread,doughnut'),
      dessert: mots('dessert,ice cream,chocolate mousse,trifle,custard,rice pudding,fruit salad,eton mess,jelly,fudge,panna cotta,pavlova,truffles'),
      petitdej: mots('breakfast,french toast,scrambled eggs,waffle,oatmeal,full english,jam,poached eggs,hash browns'),
      pain: mots('bread,garlic bread,sourdough,rolls,buns,loaf,soda bread,corn bread,cornbread,flatbread'),
      entree: mots('starter,appetizer,snack,nibbles,spring rolls,deviled eggs,devilled eggs,garlic mushrooms,prawn cocktail,scotch egg,sausage roll,onion rings,canapes'),
      soupe: mots('soup,broth,chicken soup,tomato soup,clam chowder'),
      salade: mots('salad,slaw'),
      pates: mots('pasta,noodles,rice,fried rice,mac and cheese,macaroni cheese,lasagna,spag bol,egg fried rice'),
      tarte: mots('sandwich,toastie,grilled cheese,cheeseburger,flatbread pizza,pizza'),
      viande: mots('roast beef,sunday roast,roast chicken,beef stew,stew,meatballs,meatloaf,pork chops,beef wellington,shepherd s pie,cottage pie,chicken pie,steak and kidney pie,chicken,steak,bangers and mash,pulled pork,ribs,toad in the hole,wings,chilli con carne,casserole,irish stew'),
      poisson: mots('fish and chips,fish pie,fish cakes,fishcakes,grilled salmon,prawns,shrimp,crab cakes,tuna steak'),
      legume: mots('mashed potatoes,mashed potato,mash,roast potatoes,chips,french fries,baked potato,jacket potato,roasted vegetables,coleslaw side,side dish,yorkshire pudding,yorkshire puddings,cauliflower cheese,baked beans,stir fry'),
      sauce: mots('gravy,dressing,dip,relish,cranberry sauce,frosting,icing'),
      boisson: mots('drink,juice,lemonade,iced tea,hot chocolate,mulled wine,eggnog'),
    },
    doubles: { pie: ['patisserie', 'viande'], tart: ['patisserie', 'tarte'], cake: ['patisserie', 'entree'], pancake: ['petitdej', 'petitdej'], pudding: ['dessert', 'viande'], mousse: ['dessert', 'entree'], crepe: ['dessert', 'tarte'], muffin: ['patisserie', 'entree'], cheesecake: ['patisserie', 'entree'], crumble: ['patisserie', 'legume'], pastry: ['patisserie', 'entree'] },
    viande: mots('chicken,beef,pork,veal,lamb,turkey,duck,rabbit,sausage,bacon,ham,mince,minced meat,ground beef,meat,gammon,steak'),
    poisson: mots('fish,salmon,tuna,cod,trout,prawn,shrimp,mussel,squid,octopus,haddock,mackerel,crab,lobster,anchovies,scallop,sea bass,seafood'),
    feculent: mots('pasta,spaghetti,noodle,rice,macaroni,quinoa'),
    legume: mots('potato,potatoes,carrot,onion,cabbage,broccoli,spinach,bean,pea,pepper,mushroom,pumpkin,squash,tomato,tomatoes,leek,cauliflower,zucchini,courgette,eggplant,aubergine,lentil,chickpea,corn,celery,asparagus,cucumber,lettuce'),
    fruit: mots('apple,pear,strawberry,strawberries,raspberry,raspberries,banana,cherry,cherries,apricot,peach,plum,mango,pineapple,blueberry,blueberries,orange,coconut,fig,grape,rhubarb,berries,fruit'),
    sucre: mots('sugar,icing sugar,chocolate,cocoa,vanilla,honey,caramel,maple syrup,golden syrup,cinnamon,almond,hazelnut,jam,marshmallow,chocolate chips,condensed milk'),
    sale: mots('cheese,garlic,olive oil,olive,parsley,basil,thyme,rosemary,mustard,stock,soy sauce,cumin,curry,vegetable,avocado,chilli,savoury'),
    farine: mots('flour,cornflour,cornstarch,ground almonds'),
  },
};
const CUISINES_PLUS = {
  suisse: mots('suica,suico,swiss'), francais: mots('frances,francesa,french'), italien: mots('italiano,italiana,italian,lasanha,lasagna,parmesao,risoto,esparguete'),
  portugais: mots('portugues,portuguesa,portuguese,alentejana,transmontana,minhota,algarvia,pao de lo,bolo rei,pasteis de bacalhau,leite creme,chourico,alheira,bitoque,broa,aletria,piri piri,coentros,arroz de pato,arroz de marisco'),
  espagnol: mots('espanhol,espanhola,spanish'), oriental: mots('marroquino,marroquina,libanes,turco,grego,moroccan,lebanese,turkish,greek,middle eastern'),
  asiatique: mots('chines,chinesa,japones,japonesa,tailandes,chinese,japanese,vietnamese,korean,asian,soy sauce,molho de soja,stir fry,sesame oil,oyster sauce,coconut milk,leite de coco,ginger,gengibre'),
  indien: mots('indiano,indiana,indian,caril,turmeric'), mexicain: mots('mexicano,mexicana,mexican,chilli con carne'),
  americain: mots('americano,americana,american,mac and cheese,peanut butter,pecan pie,pumpkin pie,grilled cheese,maple syrup'),
};
for (const k in CUISINES_PLUS) CUISINES[k].push(...CUISINES_PLUS[k]);

const net = s => (s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// « tartes aux pommes » et « tarte aux pomme » doivent se reconnaître : on enlève la marque du pluriel.
const singulier = s => net(s).split(' ').map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m).join(' ');
const cache = new Map();
const cle = m => { if (!cache.has(m)) cache.set(m, ' ' + singulier(m) + ' '); return cache.get(m); };
const trouve = (texte, liste) => liste.filter(m => texte.includes(cle(m)));

function classer(nom, ingredients, langue = 'fr') {
  const L = LANGUES[langue] || LANGUES.fr, avec = (base, k) => L[k] ? [...base, ...L[k]] : base;
  const viande = avec(VIANDE, 'viande'), poisson = avec(POISSON, 'poisson'), feculent = avec(FECULENT, 'feculent'), legume = avec(LEGUME, 'legume');
  const doubles = { ...DOUBLES, ...L.doubles };
  const n = ' ' + singulier(nom) + ' ', lignes = (ingredients || []).map(i => ' ' + singulier(i) + ' ');
  const compte = liste => lignes.filter(l => trouve(l, liste).length).length + 2 * trouve(n, liste).length;
  // « sucre » et « sel » se glissent partout : le sel seul ne compte pas comme salé.
  const sale = compte([...SALE, ...viande, ...poisson, ...legume, ...(L.sale || [])]), sucre = compte(avec(SUCRE, 'sucre')) + compte(avec(FRUIT, 'fruit').filter(f => f !== 'citron'));
  // « pomme de terre » ne doit pas passer pour un fruit.
  const patate = trouve(n, ['pomme de terre']).length * 2 + lignes.filter(l => trouve(l, ['pomme de terre']).length).length;
  const estSucre = sucre - patate > sale;

  let cat = null, mieux = 0;
  const essai = (c, m) => {
    const k = cle(m), pos = n.indexOf(k);
    if (pos < 0) return;
    // Plus l'expression est longue et proche du début, plus elle compte.
    const p = 10 * k.trim().split(' ').length - pos * 0.1;
    if (p > mieux) { mieux = p; cat = c; }
  };
  for (const c in PLATS) for (const m of [...PLATS[c], ...(L.plats[c] || [])]) if (!doubles[m]) essai(c, m);
  for (const m in doubles) {
    const neutre = sale === 0 && sucre - patate <= 0;
    // Sans indice, une tarte ou une crêpe est rangée au sucré, un gratin au salé.
    const doux = neutre ? !/^(gratin|galette|brochette|tartare|carpaccio|verrine|feuillete|tourte|tartine)$/.test(m) : estSucre;
    essai(doubles[m][doux ? 0 : 1], m);
  }
  if (!cat) {
    const farine = lignes.some(l => trouve(l, avec(['farine', 'maizena', 'poudre d amande'], 'farine')).length);
    if (compte(viande)) cat = 'viande';
    else if (compte(poisson)) cat = 'poisson';
    else if (estSucre) cat = farine ? 'patisserie' : 'dessert';
    else if (compte(feculent)) cat = 'pates';
    else if (compte(legume)) cat = 'legume';
    else cat = 'autre';
  }

  // « Porc sauce soja » reste une viande ; « Sauce au poivre » est une sauce.
  if (n.startsWith(' sauce ') || n.startsWith(' molho ') || (langue === 'en' && n.endsWith(' sauce ')) || (cat === 'autre' && n.includes(' sauce '))) cat = 'sauce';

  let style = 'aucun', top = 1;
  for (const s in CUISINES) {
    const p = 3 * trouve(n, CUISINES[s]).length + lignes.filter(l => trouve(l, CUISINES[s]).length).length;
    if (p > top) { top = p; style = s; }
  }
  return { cat, style };
}
if (typeof module !== 'undefined') module.exports = { classer, net, CATEGORIES, STYLES };
