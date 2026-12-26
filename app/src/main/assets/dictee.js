/* Transforme une phrase dictée en liste d'ingrédients, en français, portugais ou anglais.
   « 200 grammes de farine trois œufs et du sucre » → 200 g de farine / 3 œufs / sucre */
'use strict';
const ens = s => new Set(s.split(' '));
const nb = s => Object.fromEntries(s.split(' ').map(x => x.split('=')));
const PARLE = {
  fr: {
    code: 'fr-FR', nombres: nb('deux=2 trois=3 quatre=4 cinq=5 six=6 sept=7 huit=8 neuf=9 dix=10 onze=11 douze=12 quinze=15 vingt=20 trente=30 cent=100'),
    quantite: ens('un une demi quelques plusieurs'), et: 'et', moitie: ens('demi demie quart trois-quarts'), ensuite: ens('puis ensuite également aussi virgule'),
    // Après ces mots, un nombre ou un article fait encore partie du même ingrédient.
    liaison: ens('de d du des la le les à au aux ou type en par environ avec sans sur entre pour un une et virgule'),
    unites: [[/\b(kilogrammes?|kilos?)\b/gi, 'kg'], [/\bmilligrammes?\b/gi, 'mg'], [/\bgrammes?\b/gi, 'g'], [/\bmillilitres?\b/gi, 'ml'], [/\bcentilitres?\b/gi, 'cl'],
      [/\bd[ée]cilitres?\b/gi, 'dl'], [/\b(cuillères?|cuillers?) à soupe\b/gi, 'c. à soupe'], [/\b(cuillères?|cuillers?) à café\b/gi, 'c. à café']],
    debut: /^(du|des|de la|de l'|d')\s*/i, un: /^une?(?=\s(?!peu|demi|bonne|petite?|gros|poignée|pincée))/i,
  },
  pt: {
    code: 'pt-PT', nombres: nb('dois=2 duas=2 três=3 tres=3 quatro=4 cinco=5 seis=6 sete=7 oito=8 nove=9 dez=10 onze=11 doze=12 quinze=15 vinte=20 trinta=30 cem=100'),
    quantite: ens('um uma meia meio alguns algumas'), et: 'e', moitie: ens('meio meia quarto'), ensuite: ens('depois também vírgula'),
    liaison: ens('de d do da dos das o a os as com sem para ou em tipo no na ao à cerca um uma meia meio e vírgula'),
    unites: [[/\b(quilogramas?|quilos?)\b/gi, 'kg'], [/\bmiligramas?\b/gi, 'mg'], [/\bgramas?\b/gi, 'g'], [/\bmililitros?\b/gi, 'ml'], [/\bcentilitros?\b/gi, 'cl'], [/\bdecilitros?\b/gi, 'dl'],
      [/\bcolher(es)? de sopa/gi, 'c. de sopa'], [/\bcolher(es)? de chá/gi, 'c. de chá']],
    debut: /^(os|as|o|a)\s+/i, un: /^uma?(?=\s(?!pouco|pitada|mão))/i,
  },
  en: {
    code: 'en-GB', nombres: nb('two=2 three=3 four=4 five=5 six=6 seven=7 eight=8 nine=9 ten=10 eleven=11 twelve=12 fifteen=15 twenty=20 thirty=30'),
    quantite: ens('a an one half some'), et: 'and', moitie: ens('half quarter three-quarters'), ensuite: ens('then also comma'),
    liaison: ens('of the to or with without for in per about type a an one half and comma'),
    unites: [[/\b(kilograms?|kilos?)\b/gi, 'kg'], [/\bmilligrams?\b/gi, 'mg'], [/\b(grams?|grammes?)\b/gi, 'g'], [/\bmillilit(re|er)s?\b/gi, 'ml'], [/\bcentilit(re|er)s?\b/gi, 'cl'], [/\bdecilit(re|er)s?\b/gi, 'dl'],
      [/\btablespoons?\b/gi, 'tbsp'], [/\bteaspoons?\b/gi, 'tsp']],
    debut: /^(some|the)\s+/i, un: /^(an?|one)(?=\s(?!pinch|handful|little|bit|half|few))/i,
  },
};
const MESURE = /^(g|kg|ml|cl|dl|l|grammes?|gramas?|grams?|kilos?|quilos?|litres?|litros?|liters?|\d+[a-z]*)$/i;

function ingredients(phrase, langue = 'fr') {
  const L = PARLE[langue] || PARLE.fr;
  const jetons = (phrase || '').replace(/[’]/g, "'").replace(/([.;:!?]+)(\s|$)/g, ' | ').replace(/,(?!\d)/g, ' | ')
    .replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const chiffre = m => /^(\d+([.,/]\d+)?([a-zé]+)?|½|¼|¾)$/i.test(m) || L.quantite.has(m) || m in L.nombres;
  const liste = [];
  let cours = [];
  const ferme = () => { if (cours.length) liste.push(cours); cours = []; };
  const plein = () => cours.some(m => { const b = m.toLowerCase(); return !chiffre(b) && !L.liaison.has(b) && !MESURE.test(b); });
  for (let i = 0; i < jetons.length; i++) {
    const m = jetons[i], b = m.toLowerCase(), suite = (jetons[i + 1] || '').toLowerCase(), apres = (jetons[i + 2] || '').toLowerCase();
    if (b === '|' || L.ensuite.has(b)) { ferme(); continue; }
    if (b === L.et) {
      // « un litre et demi », « one and a half » : même quantité. « sel et poivre » : deux ingrédients.
      if (L.moitie.has(suite) && !(langue !== 'fr' && plein() && apres) || (suite === 'a' && L.moitie.has(apres))) { cours.push(m); continue; }
      ferme(); continue;
    }
    const libre = plein() && !L.liaison.has((cours[cours.length - 1] || '').toLowerCase());
    const article = langue === 'fr' && (/^(du|des)$/.test(b) || b === 'de' && /^(la|l'.*)$/.test(suite));
    // Un article n'ouvre un nouvel ingrédient qu'après un autre article : « du sucre du sel », mais « filets de perche du lac ».
    if (libre && (chiffre(b) || article && cours.article)) ferme();
    if (!cours.length && article) cours.article = true;
    cours.push(m);
  }
  ferme();
  return liste.map(l => {
    let t = l.join(' ').replace(L.debut, '');
    t = t.replace(/^\S+(?=\s)/, n => L.nombres[n.toLowerCase()] || n).replace(L.un, '1');
    for (const [r, u] of L.unites) t = t.replace(r, u);
    return t.replace(/(\d)(g|kg|ml|cl|dl)\b/g, '$1 $2').trim();
  }).filter(Boolean);
}
const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);
if (typeof module !== 'undefined') module.exports = { ingredients };
