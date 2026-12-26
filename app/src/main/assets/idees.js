/* Propose des ingrédients d'après le nom de la recette, sans internet.
   Trois sources, dans cet ordre : les recettes déjà notées qui se ressemblent, le plat reconnu, les ingrédients cités dans le nom.
   Pour en apprendre un nouveau à l'app : ajouter une ligne dans PLATS_CONNUS. */
'use strict';
// clé|français|portugais|anglais|unité habituelle (vide = pièce)
const INGREDIENTS = Object.fromEntries(`
farine|farine|farinha|flour|g
sucre|sucre|açúcar|sugar|g
sucreglace|sucre glace|açúcar em pó|icing sugar|g
cassonade|cassonade|açúcar mascavado|brown sugar|g
vanille|sucre vanillé|açúcar baunilhado|vanilla sugar|sachet
arome|extrait de vanille|aroma de baunilha|vanilla extract|cc
levurec|levure chimique|fermento em pó|baking powder|sachet
levure|levure de boulanger|fermento de padeiro|yeast|sachet
maizena|maïzena|amido de milho|cornflour|cs
cacao|cacao en poudre|cacau em pó|cocoa powder|cs
chocolat|chocolat noir|chocolate preto|dark chocolate|g
pepites|pépites de chocolat|pepitas de chocolate|chocolate chips|g
amandep|poudre d’amande|amêndoa moída|ground almonds|g
miel|miel|mel|honey|cs
erable|sirop d’érable|xarope de ácer|maple syrup|cs
confiture|confiture|compota|jam|cs
caramel|caramel|caramelo|caramel|g
laitcond|lait condensé|leite condensado|condensed milk|g
biscuits|biscuits|bolachas|biscuits|g
boudoirs|biscuits à la cuillère|palitos la reine|ladyfingers|
gelatine|gélatine|gelatina|gelatine|
avoine|flocons d’avoine|flocos de aveia|oats|g
brisee|pâte brisée|massa quebrada|shortcrust pastry|
feuilletee|pâte feuilletée|massa folhada|puff pastry|
patepizza|pâte à pizza|massa de piza|pizza dough|
oeufs|œufs|ovos|eggs|
jaunes|jaunes d’œufs|gemas|egg yolks|
blancs|blancs d’œufs|claras|egg whites|
lait|lait|leite|milk|dl
beurre|beurre|manteiga|butter|g
creme|crème|natas|cream|dl
yaourt|yaourt nature|iogurte natural|plain yoghurt|g
fromage|fromage râpé|queijo ralado|grated cheese|g
gruyere|gruyère|queijo gruyère|gruyère cheese|g
vacherin|vacherin fribourgeois|queijo vacherin|vacherin cheese|g
raclette|fromage à raclette|queijo raclette|raclette cheese|g
parmesan|parmesan|parmesão|parmesan|g
mozzarella|mozzarella|mozzarella|mozzarella|g
feta|feta|queijo feta|feta|g
mascarpone|mascarpone|mascarpone|mascarpone|g
ricotta|ricotta|ricotta|ricotta|g
fraisf|fromage frais|queijo creme|cream cheese|g
cheddar|cheddar|queijo cheddar|cheddar|g
chevre|fromage de chèvre|queijo de cabra|goat’s cheese|g
poulet|poulet|frango|chicken|g
hachee|viande hachée|carne picada|minced beef|g
boeuf|bœuf|carne de vaca|beef|g
veau|veau|vitela|veal|g
porc|porc|carne de porco|pork|g
agneau|agneau|borrego|lamb|g
canard|canard|pato|duck|g
dinde|dinde|peru|turkey|g
lardons|lardons|bacon em cubos|bacon|g
pancetta|pancetta|pancetta|pancetta|g
jambon|jambon|fiambre|ham|tranche
cru|jambon cru|presunto|cured ham|tranche
saucisse|saucisses|salsichas|sausages|
chorizo|chorizo|chouriço|chorizo|g
linguica|saucisse fumée|linguiça|smoked sausage|g
saumon|saumon|salmão|salmon|g
thon|thon|atum|tuna|g
cabillaud|cabillaud|bacalhau fresco|cod|g
morue|morue|bacalhau|salt cod|g
perche|filets de perche|filetes de perca|perch fillets|g
crevettes|crevettes|camarões|prawns|g
moules|moules|mexilhões|mussels|kg
palourdes|palourdes|amêijoas|clams|g
poisson|poisson|peixe|fish|g
oignon|oignon|cebola|onion|
echalote|échalote|chalota|shallot|
ail|ail|alho|garlic|gousse
carottes|carottes|cenouras|carrots|
poireau|poireaux|alho-francês|leeks|
celeri|céleri|aipo|celery|
pdt|pommes de terre|batatas|potatoes|g
patatedouce|patates douces|batata-doce|sweet potatoes|g
tomates|tomates|tomates|tomatoes|
tomatesp|tomates pelées|tomate pelado|tinned tomatoes|g
concentre|concentré de tomate|concentrado de tomate|tomato paste|cs
saucetomate|sauce tomate|molho de tomate|tomato sauce|g
courgette|courgettes|curgetes|courgettes|
aubergine|aubergines|beringelas|aubergines|
poivron|poivrons|pimentos|peppers|
champignons|champignons|cogumelos|mushrooms|g
courge|courge|abóbora|pumpkin|g
epinards|épinards|espinafres|spinach|g
brocoli|brocoli|brócolos|broccoli|g
choufleur|chou-fleur|couve-flor|cauliflower|
choukale|chou vert|couve galega|spring greens|g
chou|chou|couve|cabbage|
petitspois|petits pois|ervilhas|peas|g
haricots|haricots rouges|feijão vermelho|kidney beans|g
haricotsn|haricots noirs|feijão preto|black beans|g
haricotsb|haricots blancs|feijão branco|white beans|g
poischiches|pois chiches|grão-de-bico|chickpeas|g
lentilles|lentilles|lentilhas|lentils|g
mais|maïs|milho|sweetcorn|g
concombre|concombre|pepino|cucumber|
salade|salade verte|alface|lettuce|
avocat|avocats|abacates|avocados|
olives|olives|azeitonas|olives|g
gingembre|gingembre|gengibre|ginger|
persil|persil|salsa|parsley|
basilic|basilic|manjericão|basil|
coriandre|coriandre|coentros|coriander|
menthe|menthe|hortelã|mint|
aneth|aneth|endro|dill|
thym|thym|tomilho|thyme|
laurier|laurier|louro|bay leaves|
pommes|pommes|maçãs|apples|
poires|poires|peras|pears|
bananes|bananes|bananas|bananas|
fraises|fraises|morangos|strawberries|g
framboises|framboises|framboesas|raspberries|g
fruitsrouges|fruits rouges|frutos vermelhos|berries|g
myrtilles|myrtilles|mirtilos|blueberries|g
cerises|cerises|cerejas|cherries|g
abricots|abricots|alperces|apricots|
pruneaux|pruneaux|ameixas|plums|g
rhubarbe|rhubarbe|ruibarbo|rhubarb|g
citron|citron|limão|lemon|
citronvert|citron vert|lima|lime|
orange|oranges|laranjas|oranges|
mangue|mangue|manga|mango|
ananas|ananas|ananás|pineapple|
noix|noix|nozes|walnuts|g
noisettes|noisettes|avelãs|hazelnuts|g
amandes|amandes effilées|amêndoa laminada|flaked almonds|g
pignons|pignons|pinhões|pine nuts|g
raisinssecs|raisins secs|passas|raisins|g
coco|noix de coco râpée|coco ralado|desiccated coconut|g
spaghetti|spaghetti|esparguete|spaghetti|g
pates|pâtes|massa|pasta|g
macaroni|macaronis|macarrão|macaroni|g
lasagne|feuilles de lasagne|placas de lasanha|lasagne sheets|
gnocchi|gnocchis|gnocchi|gnocchi|g
riz|riz|arroz|rice|g
rizrisotto|riz à risotto|arroz para risoto|risotto rice|g
nouilles|nouilles|noodles|noodles|g
semoule|semoule|sêmola|couscous|g
pain|pain|pão|bread|tranche
painburger|pains à burger|pão de hambúrguer|burger buns|
tortillas|tortillas|tortilhas|tortillas|
chapelure|chapelure|pão ralado|breadcrumbs|g
huile|huile d’olive|azeite|olive oil|cs
huiletournesol|huile de tournesol|óleo|sunflower oil|cs
vinaigre|vinaigre|vinagre|vinegar|cs
moutarde|moutarde|mostarda|mustard|cc
mayo|mayonnaise|maionese|mayonnaise|cs
ketchup|ketchup|ketchup|ketchup|cs
soja|sauce soja|molho de soja|soy sauce|cs
laitcoco|lait de coco|leite de coco|coconut milk|dl
bouillonl|bouillon de légumes|caldo de legumes|vegetable stock|dl
bouillonb|bouillon de bœuf|caldo de carne|beef stock|dl
bouillonv|bouillon de poule|caldo de galinha|chicken stock|dl
sel|sel|sal|salt|pincée
poivre|poivre|pimenta|pepper|pincée
muscade|noix de muscade|noz-moscada|nutmeg|pincée
cannelle|cannelle|canela|cinnamon|cc
curry|curry|caril|curry powder|cs
cumin|cumin|cominhos|cumin|cc
curcuma|curcuma|curcuma|turmeric|cc
paprika|paprika|colorau|paprika|cc
piment|piment|malagueta|chilli|
origan|origan|orégãos|oregano|cc
safran|safran|açafrão|saffron|pincée
garam|garam masala|garam masala|garam masala|cc
vinb|vin blanc|vinho branco|white wine|dl
vinr|vin rouge|vinho tinto|red wine|dl
kirsch|kirsch|kirsch|kirsch|cs
porto|porto|vinho do Porto|port|cs
rhum|rhum|rum|rum|cl
cafe|café fort|café forte|strong coffee|dl
eau|eau|água|water|dl
eaugaz|eau gazeuse|água com gás|sparkling water|dl
the|thé noir|chá preto|black tea|sachet
glacons|glaçons|gelo|ice cubes|
tahini|tahini|tahini|tahini|cs
`.trim().split('\n').map(l => { const [k, fr, pt, en, u] = l.split('|'); return [k, { fr, pt, en, u }]; }));

// Noms possibles du plat (toutes langues) = ses ingrédients habituels, les plus importants d'abord.
const PLATS_CONNUS = `
crepe,crepes = farine lait oeufs beurre sel vanille
pancake,pancakes,panqueca,panquecas = farine lait oeufs levurec sucre beurre sel arome erable
gaufre,gaufres,waffle,waffles = farine lait oeufs beurre sucre levurec sel vanille
pain perdu,french toast,rabanada,rabanadas = pain lait oeufs sucre cannelle beurre
porridge,oatmeal,papas de aveia = avoine lait miel bananes cannelle
granola,muesli,birchermuesli = avoine miel noisettes amandes raisinssecs yaourt pommes
gateau au chocolat,bolo de chocolate,chocolate cake,moelleux,fondant au chocolat = chocolat beurre sucre oeufs farine levurec sel
gateau,bolo,cake,sponge cake = farine sucre oeufs beurre levurec lait vanille
gateau au yaourt,bolo de iogurte = yaourt farine sucre oeufs huiletournesol levurec vanille
cake au citron,gateau au citron,bolo de limao,lemon cake = citron farine sucre oeufs beurre levurec sucreglace
bolo de laranja,gateau a l orange,orange cake = orange farine sucre oeufs huiletournesol levurec
gateau aux carottes,bolo de cenoura,carrot cake = carottes farine sucre oeufs huiletournesol levurec cannelle noix fraisf
banana bread,bolo de banana,gateau a la banane,pao de banana = bananes farine sucre oeufs beurre levurec cannelle noix
quatre quarts,pao de lo = oeufs sucre farine beurre
bolo de bolacha = biscuits beurre sucre cafe jaunes
brownie,brownies = chocolat beurre sucre oeufs farine noix sel
cookie,cookies,biscuit,biscuits,bolachas = farine beurre cassonade oeufs pepites levurec sel arome
sable,sables,shortbread = farine beurre sucre jaunes sel
madeleine,madeleines = farine sucre oeufs beurre levurec citron miel
muffin,muffins,cupcake,cupcakes,queque,queques = farine sucre oeufs beurre lait levurec arome
scone,scones = farine beurre lait sucre levurec oeufs sel
macaron,macarons = amandep sucreglace blancs sucre
meringue,meringues,suspiros = blancs sucre citron
tarte aux pommes,tarte de maca,apple pie,apple tart,tarte tatin = pommes brisee sucre beurre oeufs creme cannelle
tarte au citron,tarte de limao,lemon tart,lemon meringue pie = citron brisee sucre oeufs beurre maizena
tarte aux fraises,tarte de morango = fraises brisee lait jaunes sucre maizena vanille
tarte aux pruneaux,plum tart = pruneaux brisee sucre oeufs creme cannelle
tarte aux abricots = abricots brisee sucre amandep oeufs creme
crumble = farine beurre cassonade pommes cannelle
clafoutis = cerises oeufs farine sucre lait beurre vanille
cheesecake,tarte de queijo = fraisf biscuits beurre sucre oeufs creme citron arome
tiramisu = mascarpone oeufs sucre boudoirs cafe cacao
mousse au chocolat,mousse de chocolate,chocolate mousse = chocolat oeufs sucre sel
panna cotta = creme sucre gelatine arome fruitsrouges
creme brulee,leite creme = jaunes creme lait sucre cassonade arome
flan,pudim,creme caramel = oeufs lait sucre laitcond caramel vanille
riz au lait,arroz doce,rice pudding = riz lait sucre jaunes citron cannelle
pastel de nata,pasteis de nata,pastei de nata,custard tart = feuilletee jaunes lait sucre farine citron cannelle
brigadeiro,brigadeiros = laitcond cacao beurre
salade de fruits,salada de fruta,fruit salad = pommes bananes orange fraises citron sucre menthe
compote,compota = pommes sucre cannelle citron eau
confiture,jam = fruitsrouges sucre citron
pain,pao,bread,baguette = farine eau levure sel
tresse,zopf,brioche = farine beurre lait oeufs levure sel sucre
focaccia = farine eau levure huile sel
quiche,quiche lorraine = brisee oeufs creme lardons gruyere muscade poivre
tarte salee,tarte aux poireaux = brisee poireau oeufs creme gruyere muscade
tarte au thon,tarte de atum = brisee thon tomates moutarde oeufs creme gruyere
cake sale,cake aux olives = farine oeufs lait huile levurec jambon olives gruyere
pizza,piza = patepizza saucetomate mozzarella jambon champignons origan huile
flammekueche,tarte flambee = patepizza creme oignon lardons
croque monsieur,tosta mista,grilled cheese,toastie = pain jambon gruyere beurre creme
burger,hamburger,cheeseburger = painburger hachee cheddar tomates oignon salade ketchup mayo
francesinha = pain jambon saucisse boeuf fromage saucetomate piment
bifana,bifanas = porc pain ail vinb laurier paprika
tacos,burrito,fajitas,fajita,quesadilla = tortillas hachee poivron oignon haricots avocat cheddar cumin
chili con carne,chilli con carne = hachee haricots tomatesp oignon ail poivron cumin piment
guacamole = avocat citronvert oignon tomates coriandre sel
houmous,hummus = poischiches tahini citron ail huile cumin
tzatziki = yaourt concombre ail huile menthe
tapenade = olives ail huile citron
bruschetta = pain tomates ail basilic huile
carbonara = spaghetti pancetta jaunes parmesan poivre
bolognaise,bolonhesa,bolognese,spag bol = spaghetti hachee tomatesp oignon ail carottes celeri vinr parmesan
lasagne,lasagnes,lasanha,lasagna = lasagne hachee saucetomate oignon ail lait beurre farine mozzarella parmesan
mac and cheese,macaroni cheese = macaroni cheddar lait beurre farine
macaronis du chalet,alplermagronen = macaroni pdt creme gruyere oignon lardons
gnocchi,gnocchis = gnocchi beurre parmesan saucetomate basilic
risotto,risoto = rizrisotto oignon vinb bouillonl parmesan beurre
paella = riz poulet crevettes moules chorizo poivron petitspois safran bouillonv
arroz de pato = canard riz chorizo oignon ail vinr laurier
arroz de marisco = riz crevettes moules palourdes tomates oignon ail coriandre vinb
riz cantonais,fried rice,egg fried rice = riz oeufs jambon petitspois soja oignon
pad thai = nouilles crevettes oeufs soja citronvert coriandre ail
wok,stir fry = nouilles poulet poivron carottes soja gingembre ail
nouilles sautees,ramen,noodles = nouilles bouillonv oeufs soja gingembre ail
couscous = semoule poulet carottes courgette poischiches oignon cumin bouillonv
taboule,tabule = semoule tomates concombre menthe persil citron huile
pesto = basilic pignons parmesan ail huile
soupe a la courge,soupe de courge,creme de abobora,pumpkin soup,veloute de courge = courge oignon pdt bouillonl creme muscade
soupe,sopa,soup,potage,veloute,sopa de legumes = pdt carottes poireau oignon bouillonl creme sel
caldo verde = choukale pdt chorizo oignon ail huile
canja = poulet riz carottes oignon menthe citron
minestrone = carottes courgette haricotsb pates tomates celeri oignon parmesan
soupe a l oignon,onion soup = oignon beurre farine vinb bouillonb pain gruyere
gaspacho,gazpacho = tomates concombre poivron ail huile vinaigre pain
bouillabaisse,caldeirada,soupe de poisson,fish soup = poisson moules pdt tomates oignon ail vinb safran
salade cesar,caesar salad,salada cesar = salade poulet parmesan pain mayo citron ail
salade grecque,greek salad,salada grega = tomates concombre feta olives oignon huile origan
salade nicoise = salade thon oeufs tomates olives haricotsb huile
salade de pates,pasta salad,salada de massa = pates tomates mozzarella olives basilic huile
salade de pommes de terre,potato salad,salada de batata = pdt oignon mayo moutarde bouillonl persil
salade,salada,salad = salade tomates concombre huile vinaigre moutarde
poulet au curry,caril de frango,chicken curry,curry = poulet curry laitcoco oignon ail gingembre riz
tikka masala,butter chicken = poulet yaourt garam saucetomate creme oignon ail gingembre
dahl,dal = lentilles laitcoco oignon ail gingembre curcuma cumin
poulet roti,frango assado,roast chicken = poulet pdt citron ail thym beurre paprika
frango piri piri = poulet piment ail citron paprika huile
nuggets,poulet pane = poulet oeufs chapelure farine
cordon bleu = veau jambon gruyere oeufs chapelure farine
escalope panee,schnitzel = veau oeufs chapelure farine citron
emince zurichois,emince de veau = veau champignons creme vinb oignon beurre
blanquette = veau carottes champignons oignon creme farine jaunes vinb
boeuf bourguignon,bourguignon,beef stew,estufado = boeuf vinr carottes oignon champignons lardons farine laurier
pot au feu,cozido = boeuf carottes poireau pdt chou oignon laurier
feijoada = haricotsn porc chorizo linguica oignon ail laurier riz
hachis parmentier,empadao,cottage pie,shepherd s pie = hachee pdt oignon lait beurre concentre gruyere
boulettes,almondegas,meatballs = hachee chapelure oeufs oignon ail persil saucetomate
carne de porco a alentejana = porc palourdes pdt ail vinb paprika coriandre
bitoque,steak frites = boeuf pdt oeufs ail beurre riz
tajine,tagine = agneau pruneaux oignon carottes cumin cannelle miel semoule
moussaka = aubergine agneau tomates oignon lait beurre farine fromage
papet vaudois,papet = poireau pdt saucisse creme vinb oignon
bacalhau a bras = morue pdt oeufs oignon ail olives persil huile
bacalhau com natas = morue pdt creme oignon ail fromage muscade
bacalhau,morue,brandade = morue pdt oignon ail huile oeufs olives
pasteis de bacalhau,pataniscas,accras = morue pdt oeufs oignon persil farine
fish and chips = cabillaud pdt farine eaugaz levurec sel
filets de perche = perche citron beurre farine persil pdt
saumon,salmao,salmon = saumon citron aneth creme huile pdt
moules frites,moules marinieres,mussels = moules echalote vinb persil beurre pdt
gambas,crevettes a l ail,camaroes ao alho = crevettes ail huile citron piment coriandre
gratin dauphinois = pdt creme lait ail muscade gruyere
gratin = pdt creme gruyere lait muscade
tartiflette = pdt lardons oignon creme fromage vinb
puree,pure de batata,mashed potatoes,mash = pdt lait beurre muscade sel
rosti,roesti = pdt beurre sel lardons
frites,batatas fritas,chips = pdt huiletournesol sel
ratatouille = aubergine courgette poivron tomates oignon ail thym huile
fondue,fondue au fromage,fondue moitie moitie = gruyere vacherin vinb ail maizena kirsch pain
raclette = raclette pdt oignon cru
omelette,omelete,omelet = oeufs lait fromage jambon beurre sel
oeufs brouilles,ovos mexidos,scrambled eggs = oeufs beurre lait sel poivre
oeufs mimosa,deviled eggs = oeufs mayo moutarde persil
vinaigrette = huile vinaigre moutarde sel poivre
mayonnaise,maionese = jaunes moutarde huiletournesol citron sel
bechamel = beurre farine lait muscade sel
sauce tomate,molho de tomate,tomato sauce = tomatesp oignon ail huile basilic sel
smoothie,batido,milkshake = bananes fraises lait yaourt miel
limonade,limonada,lemonade = citron sucre eaugaz menthe glacons
mojito = rhum citronvert menthe sucre eaugaz glacons
sangria = vinr orange citron pommes sucre cannelle
the glace,cha gelado,iced tea = the citron sucre menthe glacons
chocolat chaud,chocolate quente,hot chocolate = lait chocolat sucre cannelle
`.trim().split('\n').map(l => { const [n, i] = l.split(' = '); return [n.split(',').map(x => ' ' + singulier(x) + ' '), i.split(' ')]; });

// Si le plat n'est pas reconnu : la base habituelle de sa catégorie.
const BASES = {
  patisserie: 'farine sucre oeufs beurre levurec lait vanille', dessert: 'sucre oeufs creme lait vanille', petitdej: 'lait oeufs avoine miel', pain: 'farine eau levure sel',
  soupe: 'oignon pdt carottes bouillonl creme sel', salade: 'salade tomates concombre huile vinaigre', pates: 'pates oignon ail huile parmesan', tarte: 'brisee oeufs creme gruyere sel',
  viande: 'oignon ail huile sel poivre', poisson: 'citron ail huile persil sel', legume: 'oignon ail huile sel', sauce: 'huile ail sel poivre',
};
const VIDES = new Set('aux avec sans pour les des une maison facile rapide mamie maman grand mere com sem para dos das casa avo mae the and with easy homemade grandma mum mom de la le du au al da do of recette receita recipe'.split(' '));
const motsForts = nom => singulier(nom).split(' ').filter(m => m.length > 2 && !VIDES.has(m));
const UNITE_CLE = l => ({ cs: UNITES[l].cuil[0], cc: UNITES[l].cuil[1], sachet: UNITES[l].mots[1][0], pincée: UNITES[l].mots[0][0], gousse: UNITES[l].mots[2][0], tranche: UNITES[l].mots[3][0] });
const uniteDe = (k, l) => { const u = INGREDIENTS[k].u; return UNITE_CLE(l)[u] ?? u; };
const cleParNom = {};
for (const l of ['fr', 'pt', 'en']) { cleParNom[l] = new Map(); for (const k in INGREDIENTS) cleParNom[l].set(singulier(INGREDIENTS[k][l]), k); }
/** Unité habituelle d'un ingrédient connu de l'app, sinon ''. */
const uniteHabituelle = (nom, l) => { const k = cleParNom[l].get(singulier(nom)); return k ? uniteDe(k, l) : ''; };

/** Liste d'ingrédients qui vont avec ce nom de recette : [noms], du plus au moins probable. */
function deviner(nom, l, recettes = [], sauf = null) {
  const n = ' ' + singulier(nom) + ' ', forts = motsForts(nom), points = new Map();
  if (!forts.length) return [];
  const donner = (x, p) => { const k = singulier(x); const a = points.get(k); if (a) a.p += p; else points.set(k, { nom: x, p }); };
  // 1. Tes propres recettes au nom proche.
  for (const r of recettes) {
    if (r.langue !== l || r.id === sauf) continue;
    const autres = motsForts(r.nom), communs = forts.filter(m => autres.includes(m)).length;
    const proche = communs / Math.max(1, Math.min(forts.length, autres.length));
    if (proche > .5) r.ingredients.forEach((t, i) => { const { nom: x } = separer(t, l); if (x.length > 1 && x.length <= 40) donner(x.charAt(0).toLowerCase() + x.slice(1), 30 * proche - i * .1); });
  }
  // 2. Le plat reconnu : l'expression la plus longue gagne.
  let plat = null, long = 0;
  for (const p of PLATS_CONNUS) for (const c of p[0]) if (n.includes(c) && c.length > long) { long = c.length; plat = p; }
  const cat = classer(nom, [], l).cat;
  const cles = plat ? plat[1] : (BASES[cat] || '').split(' ').filter(Boolean);
  cles.forEach((k, i) => donner(INGREDIENTS[k][l], (plat ? 25 : 12) - i));
  // 3. Ce que le nom cite lui-même : « risotto aux champignons ».
  // « pommes de terre » ne cite pas des pommes : seul le nom le plus long compte.
  const cites = [...cleParNom[l]].filter(([c]) => n.includes(' ' + c + ' ')), noms = cites.map(x => x[0]);
  for (const [c, k] of cites) if (!(c === 'pain' && plat) && !noms.some(x => x !== c && (' ' + x + ' ').includes(' ' + c + ' '))) donner(INGREDIENTS[k][l], 40);
  return [...points.values()].sort((a, b) => b.p - a.p).map(x => x.nom);
}
/** Tout ce que l'app peut proposer en tapant : les idées du plat, puis tes ingrédients, puis ceux qu'elle connaît. */
function reserve(idees, connus, l) {
  const vus = new Set(), tout = [];
  const mettre = (nom, n) => { const k = singulier(nom); if (!vus.has(k)) { vus.add(k); tout.push({ nom, l, n }); } };
  idees.forEach((x, i) => mettre(x, 9999 - i));
  for (const x of connus) if (x.l === l) mettre(x.nom, x.n);
  for (const k in INGREDIENTS) mettre(INGREDIENTS[k][l], 0);
  return tout;
}
