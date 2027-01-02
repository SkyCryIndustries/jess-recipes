/* Assemble la description et les paroles d'une vidéo : tous les ingrédients d'un côté, des étapes courtes et réécrites de l'autre.
   Sert de méthode de secours quand l'IA du téléphone n'est pas disponible, et de garde-fou quand elle l'est. */
'use strict';
// Racine reconnue (paroles ou texte, toutes les personnes) = verbe écrit dans l'étape.
const ACTIONS = {
  fr: `préchauff=Préchauffer|fais préchauffer=Préchauffer|faire préchauffer=Préchauffer|fai\\S* fondre=Faire fondre|fai\\S* revenir=Faire revenir|fai\\S* dorer=Faire dorer|fai\\S* chauffer=Faire chauffer|fai\\S* bouillir=Faire bouillir|fai\\S* (?:les |la |le )?cuire=Cuire|fai\\S* un (?:petit )?(?:creux|puits)=Faire un creux|laiss\\S* (?:la |le |les |bien |tout )*(?:pâte |tout )?reposer=Laisser reposer|laiss\\S* (?:bien )?refroidir=Laisser refroidir|laiss\\S* (?:bien )?mijoter=Laisser mijoter|laiss\\S* (?:bien )?gonfler=Laisser gonfler|laiss\\S* (?:bien )?cuire=Laisser cuire|(?:r)?ajout(?:e|es|ez|er|ons)\\b=Ajouter|incorpor(?:e|es|ez|er|ons)\\b=Incorporer|(?:ren)?vers(?:e|es|ez|er|ons)\\b=Verser|mélang(?:e|es|ez|er|eons)\\b=Mélanger|fouett(?:e|es|ez|er|ons)\\b=Fouetter|bat(?:s|tez|tre|tons)?\\b=Battre|cass(?:e|es|ez|er|ons)\\b=Casser|sépar(?:e|es|ez|er)\\b=Séparer|remu(?:e|es|ez|er|ons)\\b=Remuer|mix(?:e|es|ez|er)\\b=Mixer|écras(?:e|es|ez|er)\\b=Écraser|coup(?:e|es|ez|er|ons)\\b=Couper|découp(?:e|es|ez|er)\\b=Découper|émin[cç](?:e|es|ez|er|ons)\\b=Émincer|hach(?:e|es|ez|er)\\b=Hacher|râp(?:e|es|ez|er)\\b=Râper|épluch(?:e|es|ez|er)\\b=Éplucher|étal(?:e|es|ez|er|ons)\\b=Étaler|dispos(?:e|es|ez|er)\\b=Disposer|dépos(?:e|es|ez|er)\\b=Déposer|enfourn(?:e|es|ez|er|ons)\\b=Enfourner|saupoudr(?:e|es|ez|er)\\b=Saupoudrer|parsem(?:e|es|ez|er)\\b=Parsemer|napp(?:e|es|ez|er)\\b=Napper|garni(?:s|ssez|r)\\b=Garnir|pétri(?:s|ssez|r)\\b=Pétrir|roul(?:e|es|ez|er)\\b=Rouler|pli(?:e|es|ez|er)\\b=Plier|form(?:e|es|ez|er)\\b=Former|tremp(?:e|es|ez|er)\\b=Tremper|enrob(?:e|es|ez|er)\\b=Enrober|assaisonn(?:e|es|ez|er)\\b=Assaisonner|sal(?:e|ez|er)\\b=Saler|tamis(?:e|es|ez|er)\\b=Tamiser|beurr(?:ez|er)\\b=Beurrer|huil(?:ez|er)\\b=Huiler|graiss(?:e|es|ez|er)\\b=Graisser|retourn(?:e|es|ez|er)\\b=Retourner|égoutt(?:e|es|ez|er)\\b=Égoutter|réserv(?:e|es|ez|er)\\b=Réserver|démoul(?:e|es|ez|er)\\b=Démouler|décor(?:e|es|ez|er)\\b=Décorer|cuis(?:ez|ons)?\\b=Cuire|cuire\\b=Cuire|recouvr(?:e|es|ez|ir)\\b=Recouvrir|couvr(?:e|es|ez|ir)\\b=Couvrir|plac(?:e|es|ez|er)\\b=Placer|serv(?:ez|ir)\\b=Servir|sers\\b=Servir|conserv(?:e|er|ez)\\b=Conserver|chauff(?:e|er|ez)\\b=Chauffer|mets?\\b=Mettre|mett(?:ez|re|ons)\\b=Mettre`,
  pt: `pré-?aque[cç]\\S*=Pré-aquecer|aque[cç]\\S*=Aquecer|deix\\S* (?:a massa )?(?:repousar|descansar)=Deixar repousar|deix\\S* arrefecer=Deixar arrefecer|deix\\S* esfriar=Deixar arrefecer|derret\\S*=Derreter|(?:adicion|acrescent)\\S*=Juntar|junt(?:e|a|o|ar|amos|em)\\b=Juntar|coloc\\S*=Colocar|coloqu\\S*=Colocar|deit(?:e|a|o|ar)\\b=Deitar|mistur(?:e|a|o|ar|amos|em)\\b=Misturar|mex(?:a|e|o|er)\\b=Mexer|bat(?:a|e|o|er|emos)\\b=Bater|envolv\\S*=Envolver|cort(?:e|a|o|ar)\\b=Cortar|piqu\\S*=Picar|picar\\b=Picar|descas(?:que|car|co)\\b=Descascar|amass(?:e|a|o|ar)\\b=Amassar|estend\\S*=Estender|cozinh\\S*=Cozinhar|coz(?:a|e|er)\\b=Cozer|ferv\\S*=Ferver|refog\\S*=Refogar|frit(?:e|a|ar)\\b=Fritar|ass(?:e|ar)\\b=Assar|lev(?:e|a|o|ar|amos) ao forno=Levar ao forno|lev(?:e|a|o|ar|amos) ao frigorífico=Levar ao frigorífico|unt(?:e|a|ar)\\b=Untar|polvilh\\S*=Polvilhar|temper(?:e|a|ar)\\b=Temperar|escorr\\S*=Escorrer|vir(?:e|a|ar)\\b=Virar|enrol\\S*=Enrolar|cubr\\S*=Cobrir|cobr\\S*=Cobrir|decor(?:e|a|ar)\\b=Decorar|sirv\\S*=Servir|servir\\b=Servir|tritur\\S*=Triturar|desenform\\S*=Desenformar|põe\\b=Pôr|pôr\\b=Pôr|ponh\\S*=Pôr`,
  en: `pre-?heat\\S*=Preheat|let (?:it |the \\S+ |them )?(?:rest|sit)=Let rest|let (?:it |them )?cool=Let cool|melt\\S*=Melt|bring (?:it )?to (?:a )?boil=Bring to the boil|add(?:ing|ed|s)?\\b=Add|mix(?:ing|ed)?\\b=Mix|combin(?:e|ing)\\b=Combine|whisk(?:ing)?\\b=Whisk|beat(?:ing)?\\b=Beat|stir(?:ring)?\\b=Stir|fold(?:ing)?\\b=Fold|pour(?:ing)?\\b=Pour|crack(?:ing)?\\b=Crack|sift(?:ing)?\\b=Sift|mash(?:ing)?\\b=Mash|blend(?:ing)?\\b=Blend|chop(?:ping)?\\b=Chop|slic(?:e|ing)\\b=Slice|cut(?:ting)?\\b=Cut|dic(?:e|ing)\\b=Dice|peel(?:ing)?\\b=Peel|grat(?:e|ing)\\b=Grate|knead(?:ing)?\\b=Knead|roll(?:ing)?\\b=Roll|spread(?:ing)?\\b=Spread|season(?:ing)?\\b=Season|sprinkl(?:e|ing)\\b=Sprinkle|bak(?:e|ing) (?!powder|soda|sheet|tray|dish|paper)=Bake|cook(?:ing)?\\b=Cook|fry(?:ing)? (?!pan)=Fry|boil(?:ing)?\\b=Boil|simmer(?:ing)?\\b=Simmer|roast(?:ing)?\\b=Roast|flip(?:ping)?\\b=Flip|drain(?:ing)?\\b=Drain|cover(?:ing)?\\b=Cover|dip(?:ping)?\\b=Dip|scoop(?:ing)?\\b=Scoop|cream(?:ing|ed)=Cream|chill\\b=Chill|refrigerat\\S*=Refrigerate|freez(?:e|ing)\\b=Freeze|serv(?:e|ing) (?!size)=Serve|plac(?:e|ing)\\b=Place|put(?:ting)?\\b=Put|garnish\\S*=Garnish|divid(?:e|ing)\\b=Divide`,
};
const verbes = {};
const verbesDe = l => verbes[l] ||= ACTIONS[l].split('|').reduce((a, x) => { if (a.reste) { x = a.reste + '|' + x; a.reste = ''; } if (!x.includes('=')) { a.reste = x; return a; } a.l.push(x); return a; }, { l: [], reste: '' }).l
  .map(x => { const i = x.lastIndexOf('='); return [new RegExp(`(?<![\\p{L}-])(?<![dl]['’])(?:${x.slice(0, i)})(?![\\p{L}])`, 'iu'), x.slice(i + 1)]; });

const BRUIT = {
  fr: /(?<![\p{L}])(?:du coup|en fait|voilà|franchement|bien sûr|évidemment|pardon|hop|hein|quoi|euh|bah|ben|bon|alors|donc|tout simplement|moi|comme ça|cette fois-ci|de mon côté|justement|vraiment|un tout p'?e?tit peu|tranquillement|si je (?:me trompe|ne me trompe) pas|(?:un|1) tout petit peu|petit à petit|au fur et à mesure|je dirais|pour ma part|bien évidemment|normalement|là)(?![\p{L}])/giu,
  pt: /(?<![\p{L}])(?:então|pronto|tipo|né|pois|assim|agora sim|bem|olha|portanto|basicamente|mesmo|aqui)(?![\p{L}])/giu,
  en: /(?<![\p{L}])(?:so|okay|ok|basically|just|really|actually|you know|like this|gonna|guys|literally|simply|then|now)(?![\p{L}])/giu,
};
// Une phrase qui parle au public, pas de la recette.
const PUBLIC = /abonn|commentaire|n'?h[ée]sit|partag|t'inquiète|compte|recettes? (?:disponible|du jour)|je vous (?:dis|donne|préviens|mettrai|montre)|je te (?:montre|partage|dis)|team\b|regardez|chandeleur|en description|subscribe|follow|comment\b|like\b|link|share|let me know|watch|segue|subscrev|coment|partilh|link na|vidéo|video|miniature|adore|préféré|favou?rite|adoro|régaler|\?|c'est parti|on se retrouve|à bientôt|vous préviens|envie/i;
const LIEUX = /\b(?:pâte|preparation|préparation|four|poêle|crêpière|feu|minutes?|min|heures?|h|saladier|bol|moule|plat|frigo|réfrigérateur|congélateur|casserole|grumeaux?|crêpes?|mélange|appareil|boules?|massa|forno|frigideira|lume|minutos|horas?|tigela|forma|frigorífico|panela|mistura|dough|batter|oven|pan|heat|minutes|hours?|bowl|tray|tin|fridge|mixture|sides?)\b/i;
const COUPE = {
  fr: /\s*(?:,|;|\.|!|:|\bparce qu|\bcar\b|\bpuisqu|\bet (?:donc|là|on|je|tu|vous|ensuite|puis|en fait|du coup|c'est|voilà|surtout|enfin)\b|\bqui\b|\bqu'on\b|\bque\b|\bc'est\b|\bça\b|\bon (?:va|peut|a)\b|\bensuite\b|\bpuis\b|\baprès\b|\btu (?:vas|peux|verras)\b|\bvous (?:allez|pouvez)\b|\bje (?:vais|mets|laisse)\b|\bj'|\bmais\b|\bpour (?:pas|ne pas|éviter|qu)|\bafin\b|\blorsqu|\bquand\b|\best\b|\bsont\b|\bvenir\b|\bpar exemple\b|\bet (?:notre|le|la) \S+ est\b|\bet\s*$|\ble (?:chien|chat)\b|\bpour (?:une|la parfumer|le lendemain)\b|\bsi\b|\bil (?:te|faut|y)\b|\bdonc\b|\bjusqu'à (?:ce que|avoir)\b)/i,
  pt: /\s*(?:,|;|\.|!|:|\bporque\b|\bpois\b|\be (?:depois|então|vamos|vou|pronto)\b|\bque\b|\bvamos\b|\bvou\b|\bdepois\b|\bmas\b|\bpara (?:não|que)\b|\bse\b|\baté (?:que|ficar)\b)/i,
  en: /\s*(?:,|;|\.|!|:|\bbecause\b|\band (?:then|you|we|I|it|now)\b|\bthat\b|\bwhich\b|\byou (?:can|want|need|'ll)\b|\bwe\b|\bI\b|\bthen\b|\bbut\b|\bso\b|\bif\b|\buntil\b|\bit's\b)/i,
};
const PRONOM = { fr: /^(?:les?|la|l'|leur|y|en|tout|bien|encore|aussi|ensuite|progressivement|avec soin)\s+(?=\p{L})/iu };

function phrases(t) {
  return t.replace(/\bde-?(ux|six)\b/g, 'de$1').replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+|\s*(?:,\s*)?\b(?:et )?(?:ensuite|après ça|maintenant|puis|e depois|depois|and then|after that|next)\b\s*,?\s*/i).map(x => x.trim()).filter(Boolean);
}
/** Actions trouvées dans une phrase : { v: 'Ajouter', o: 'le lait' }. */
function actions(p, l) {
  const t = p.replace(BRUIT[l], ' ').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim(), trouve = [];
  for (const [re, v] of verbesDe(l)) {
    const g = new RegExp(re.source, 'giu');
    for (let m; (m = g.exec(t));) {
      if (trouve.some(x => m.index < x.b && m.index + m[0].length > x.a)) continue;
      // « déjà mis », « à mettre », « pas mettre » : ce n'est pas une étape.
      if (/(?:\bpas|\bne|\bn'|déjà|jamais|\bplus|\bsans|\bdéjà|\bpeux même|\bpouvez même|\bdon't|\bnot|\bnão|\bsi (?:tu|vous) (?:veux|voulez))\s*$/i.test(t.slice(Math.max(0, m.index - 20), m.index))) continue;
      trouve.push({ a: m.index, b: m.index + m[0].length, v });
    }
  }
  trouve.sort((x, y) => x.a - y.a);
  return trouve.map((x, i) => {
    let o = t.slice(x.b, trouve[i + 1]?.a ?? t.length);
    const c = o.replace(/^[\s,-]+/, '').search(COUPE[l]);
    o = o.replace(/^[\s,-]+/, ''); if (c >= 0) o = o.slice(0, c);
    return { v: x.v, o: propreObjet(o, l), t };
  });
}
function propreObjet(o, l) {
  let x = o.replace(/\bmes\b/gi, 'les').replace(/\b(?:mon|ton|votre|notre|ma|ta)\b(?=\s+\p{L})/giu, m => /^m?a$|^ta$/i.test(m) || m === 'ma' ? 'la' : 'le').replace(/\b(?:tes|vos|nos)\b/gi, 'les').replace(/\b(?:your|my|our)\b/gi, 'the')
    .replace(/\b(?:1|un|une) (?:petite?|bonne|belle|1[eè]re) /gi, m => /e /.test(m) ? 'une ' : 'un ').replace(/\b(?:beaucoup|encore|aussi|également)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  if (l === 'fr') { x = x.replace(PRONOM.fr, m => /^(?:les?|la|l')/i.test(m) && !/\s/.test(m.trim()) ? m : '').replace(/^1 (?=(?:pincée|poêle|louche|cuillère|gousse|partie|pâte|moitié))/u, 'une ').replace(/\b1 (?=(?:minute|heure|pincée|poêle|cuillère|gousse|pâte|tranche))/gu, 'une ').replace(/\b1 (?=\p{L})/gu, 'un '); }
  // Se termine par un petit mot : la phrase a été coupée trop tôt.
  while (/\s(?:de|du|des|d'|la|le|les|l'|un|une|à|au|aux|et|ou|avec|pour|dans|sur|en|par|si|the|a|an|of|and|or|with|in|to|on|for|o|os|as|e|com|em|para|do|da|uma?|bien|tout|je|tu|on|nous|vous|vais|vas|va|peux|peut)$/i.test(' ' + x) && x) x = x.replace(/\s*\S+$/, '').trim();
  return x.split(' ').slice(0, 14).join(' ');
}

const NOMS_CONNUS = {};
/** Tous les noms d'ingrédients connus, du plus long au plus court, avec leur famille. */
function nomsConnus(l) {
  if (NOMS_CONNUS[l]) return NOMS_CONNUS[l];
  const s = new Set();
  for (const k in INGREDIENTS) s.add(singulier(INGREDIENTS[k][l]));
  for (const k in MOTS_FAMILLE) for (const m of MOTS_FAMILLE[k]) s.add(singulier(m));
  for (const m of ['', 'mai', 'pomme', 'eau', 'pate', 'creme', 'jus', 'graine', 'arome', 'extrait', 'herbe', 'zeste', 'fruit', 'legume', 'viande', 'date', 'port', 'bar', 'sole', 'moule', 'salade', 'soja', 'pe', 'nut', 'the', 'ice', 'jam', 'sere', 'pot', 'sauce', 'sirop', 'speck', 'hache', 'biscuit', 'galette', 'moule']) if (!['pomme', 'eau', 'creme', 'sauce', 'sirop', 'biscuit', 'legume', 'fruit', 'viande'].includes(m)) s.delete(m);
  return NOMS_CONNUS[l] = [...s].filter(x => x.length > 1).sort((a, b) => b.split(' ').length - a.split(' ').length || b.length - a.length);
}
const SUITES = { fr: '(?:noir|blanc|au lait|fondue?s?|en poudre|glace|vanillée?|roux|complète?|entiere?s?|liquide|fra[iî]che?s?|salée?|doux|douce|râpée?|végétale?|d[\'’]olive|de tournesol|hachée?s?|moulue?|épaisse?|demi-sel|fleurette|mou|molle?)', pt: '(?:em pó|branco|preto|derretida?|magro|gordo|condensado|sem sal|mascavado|integral|picada?|ralado|de coco|frescas?|frescos?)', en: '(?:powder|sugar|chips|extract)' };
/** Ingrédients cités dans les paroles, avec leur quantité quand elle est dite. */
function ingredientsDits(paroles, l) {
  const sortie = [];
  phrases(paroles).forEach(p => {
    const debut = sortie.length, mots = p.split(/\s+/), cles = mots.map(m => singulier(m.replace(/^(?:d|l|qu|j|c)['’]/i, '').replace(/[.,!?;:]+$/, '')));
    const parle = actions(p, l).length > 0, manger = /mang|déguste|accompagn|garni|soit |servir|serve|comer|topping|ou (?:de|du)|même mettre/i.test(p);
    const pris = new Array(mots.length).fill(false);
    for (const nom of nomsConnus(l)) {
      const k = nom.split(' ');
      for (let i = 0; i + k.length <= mots.length; i++) {
        if (k.some((x, j) => cles[i + j] !== x || pris[i + j])) continue;
        // Une virgule au milieu : ce sont deux mots différents.
        if (mots.slice(i, i + k.length - 1).some(m => /[,.;!?]$/.test(m))) continue;
        for (let j = 0; j < k.length; j++) pris[i + j] = true;
        const avant = mots.slice(Math.max(0, i - 8), i).join(' ').split(/[,;.!?]\s+(?!\d)/).pop() + (/^(?:d|l)['’]/i.test(mots[i]) ? " d'" : ' ');
        const q = avant.match(new RegExp(`((?:\\d+(?:[.,/]\\d+)?|[½¼¾]|deux|trois|quatre|cinq|six|dois|duas|três|quatro|two|three|four|half an?|une?|uma?|an?)(?:\\s?(?:-|à|ou|or|a)\\s?(?:\\d+|deux|trois|quatre))?(?:-(?:deux|trois|quatre))?\\s*(?:petites?|bonnes?|grosses?|gros|petits?|good|small|heaped|pequenas?)?\\s*(?:(?:kilo)?gram(?:me|a)?s?|millilit(?:re|ro|er)s?|centilit(?:re|ro)s?|litres?|litros?|kg|g|ml|cl|dl|l|${CONTENANTS[l]})?)\\s*(?:de la |de l['’]|du |de |des |d['’]|of |do |da )?$`, 'i'));
        let quantite = (q ? q[1] : '').trim(), fin = i + k.length;
        const suite = mots.slice(fin, fin + 2).join(' ').match(new RegExp(`^${SUITES[l]}(?![\\p{L}])`, 'iu'));
        let n = mots.slice(i, fin).join(' ').replace(/^(?:d|l)['’]/i, '').replace(/[.,!?;:]+$/, '');
        if (suite && !/[,.;!?]$/.test(mots[fin - 1])) n += ' ' + suite[0];
        quantite = quantite.replace(/(\d)([a-z])/i, '$1 $2').replace(/\b(?:petites?|bonnes?|grosses?|gros|petits?|small|good) /gi, '').replace(/^(deux|trois|quatre|cinq|six|dois|duas|três|quatro|two|three|four)(?:-(deux|trois|quatre))?/i, (m, a, b) => PARLE[l].nombres[a.toLowerCase()] + (b ? ` à ${PARLE[l].nombres[b]}` : ''));
        for (const [r, u] of PARLE[l].unites) quantite = quantite.replace(r, u);
        // « un œuf » compte, « 1 farine » non.
        const seul = /^(?:1|une?|uma?|an?|\d+)$/i.test(quantite), f = famille(n);
        if (seul && !/^(?:legume|fruit)$/.test(f) && !/^(?:oeuf|œuf|ovo|egg)/i.test(net(n))) quantite = '';
        if (/^(?:une?|uma?|an?) (?=\S)/i.test(quantite)) quantite = quantite.replace(/^\S+/, '1');
        if (!quantite && /^(?:massa|pasta|recheio)$/i.test(n)) continue;
        if (!quantite && (manger || !parle || /\bou\b|\bsoit\b|\bpas\b|\bsans\b|avant/.test(avant))) continue;
        if (/^(?:sel|poivre|sal|pimenta|salt|pepper)$/i.test(net(n)) && !quantite && !parle) continue;
        sortie.push({ q: quantite.replace(/^1 (?=peu)/, 'un '), nom: n.toLowerCase(), i });
      }
    }
    // Dans l'ordre où ils sont dits.
    sortie.push(...sortie.splice(debut).sort((a, b) => a.i - b.i));
  });
  return sortie;
}
const COEUR = /\b(?:de|du|des|la|le|les|d|l|en|a|au|aux|entier|entiere|fondu|fondue|complete|liquide|frai|fraiche|poudre|vegetal|vegetale|bio|tempere|froid|mou|the|of|e|do|da|arome|extrait|natural|temperature|ambiante|sans|sel|doux|demi|melange|gro|petit|legere|epaisse|fin|fine)\b/g;
const coeur = nom => { const c = singulier(nom.replace(/\(.*?\)/g, '')).replace(COEUR, ' ').replace(/\s+/g, ' ').trim(); return c || singulier(nom); };
const memeIngredient = (a, b) => { const x = coeur(a), y = coeur(b); return (' ' + singulier(a) + ' ').includes(' ' + y + ' ') || x === y || (x.split(' ')[0] === y.split(' ')[0] && (x.startsWith(y) || y.startsWith(x))); };
/** Réunit les ingrédients écrits et dits : la description d'abord, complétée par les paroles. */
function reunirIngredients(ecrits, dits, l) {
  const liste = ecrits.map(t => ({ ...separer(t, l), t }));
  for (const d of dits) {
    const i = liste.findIndex(x => memeIngredient(x.nom, d.nom) || (' ' + singulier(x.t) + ' ').includes(' ' + coeur(d.nom) + ' '));
    if (i < 0) liste.push({ quantite: d.q, nom: d.nom, t: d.q ? joindre(d.q, d.nom, l) : d.nom });
    else if (!liste[i].quantite && d.q) Object.assign(liste[i], { quantite: d.q, t: joindre(d.q, liste[i].nom, l) });
  }
  return liste.map(x => x.t);
}

/** Étapes courtes, à l'infinitif, à partir d'un texte écrit ou des paroles. */
function resumerEtapes(texte, l, ingredients) {
  const noms = ingredients.map(t => separer(t, l).nom), et = { fr: ' et ', pt: ' e ', en: ' and ' }[l], pas = [];
  const cite = o => { const n = ' ' + singulier(o) + ' '; return noms.filter(x => { const c = coeur(x).split(' ')[0]; return c.length > 1 && n.includes(' ' + c + ' '); }); };
  for (const p of phrases(texte)) {
    if (PUBLIC.test(p) && !/\d+ ?(?:min|h|°)/.test(p) && !(cite(p).length && actions(p, l).length)) continue;
    for (const a of actions(p, l)) {
      // Les quantités sont déjà dans la liste d'ingrédients.
      let o = a.o.replace(/\b(\d+) (?:petites?|bonnes?|grosses?|grandes?) /gi, '$1 ').replace(new RegExp(`\\b\\d+(?:[.,/]\\d+)?\\s?(?:${MESURES}|(?:milli|centi)?litres?|grammes?|gramas?|grams?|${CONTENANTS[l]})\\s*(?:de la |de l['’]|d['’]|de |du |of )?`, 'gi'), l === 'fr' ? '¤' : '').replace(/\b(?:un|une|1|a|uma) (?:pincée|pitada|pinch|gousse|cuillère à (?:soupe|café)) (?:de |d['’]|of )/gi, l === 'fr' ? '¤' : '').replace(/^(?:\d+|deux|trois|quatre|cinq|six|dois|três|two|three|four) (?=œufs|oeufs|ovos|eggs)/i, l === 'fr' ? 'les ' : l === 'en' ? 'the ' : 'os ');
      o = o.replace(/(?:\b(?:la|le|les|une?|des|du)\s+)?¤+\s*(\p{L}+)/gu, (m, n) => article(n) + n).replace(/¤/g, '').replace(/^de (?!la\b|l['’])(\p{L}+)/iu, (m, n) => l === 'fr' ? article(n) + n : m).trim();
      const c = cite(o), lieu = LIEUX.test(o), temps = /\d+\s*(?:minutes?|min|heures?|h\b|°|degr|minutos|horas?|hours?)|trentaine|quelques minutes|toute la nuit|overnight/i.exec(p);
      const seul = /^(?:Laisser|Faire|Préchauffer|Cuire|Enfourner|Retourner|Pétrir|Deixar|Levar|Cozer|Bake|Let|Chill|Preheat|Mélanger|Fouetter|Remuer|Mix|Whisk|Misturar|Bater)/.test(a.v);
      if (!c.length && !lieu && !(seul && (temps || !o))) continue;
      if (!o && !seul || /^(?:pas|plus|jamais|não|not)\b/i.test(o)) continue;
      if (temps && !/\d|minute|heure|hour|hora/.test(o) && /reposer|Cuire|cuire|Enfourner|mijoter|repousar|forno|Cozer|Assar|Bake|rest|Cook|refroidir|gonfler|Chill|Simmer|Roast/.test(a.v)) o = `${o} ${duree(p, temps[0], l)}`.trim();
      const d = pas[pas.length - 1];
      if (d && /^(?:Mettre|Colocar|Put)$/.test(a.v) && c.length && c.every(y => d.c.includes(y)) && !lieu) continue;
      if (d && d.v === a.v && !/reposer|Cuire/.test(a.v)) { const neuf = o && !d.os.some(x => net(x) === net(o) || (c.length && c.every(y => d.c.includes(y)))); if (neuf && d.os.length < 5) { d.os.push(o); d.c.push(...c); } continue; }
      if (pas.some(x => x.v === a.v && x.os.join() === o && (o || !d || d.v === a.v))) continue;
      if (!o && d && /^(?:Mélanger|Fouetter|Remuer|Mix|Whisk|Stir|Misturar|Mexer)$/.test(a.v)) { if (!d.apres) d.apres = a.v; continue; }
      pas.push({ v: a.v, os: o ? [o] : [], c });
    }
  }
  const joint = x => { const s = x.length > 1 ? x.slice(0, -1).join(', ') + et + x[x.length - 1] : x[0] || ''; return s; };
  return pas.map(x => `${x.v} ${joint(x.os)}`.trim() + (x.apres ? `${et}${x.apres.toLowerCase()}` : '')).map(x => x.replace(/\s+/g, ' ').replace(/ de (?=[aeiouhéèêœ])/gi, ' d’').replace(/\b(le|la) (?=[aeiouéèêœ])/gi, 'l’') + '.');
}
function article(n) { const s = net(n); return /s$|x$/.test(s) && !/^(?:riz|poi|noix|jus)$/.test(s) ? 'les ' : /^(?:farine|vanille|levure|creme|cannelle|maizena|muscade|poudre|cassonade|confiture|moutarde|viande|sauce|puree|gelatine|margarine|feta|mozzarella|menthe|coriandre|pate|biere|cuillere)/.test(s) ? 'la ' : 'le '; }
function duree(p, t, l) {
  const m = p.match(/(\d+(?:\s?(?:à|-|a|to)\s?\d+)?)\s*(minutes?|min|heures?|h\b|minutos|horas?|hours?)/i), d = p.match(/(\d{2,3})\s*(?:°\s*C?|degr\S*)/i), mot = p.match(/(deux|trois|une|two|one|uma|duas)[- ](heures?|hours?|horas?)/i);
  const s = [];
  if (m) s.push((l === 'fr' ? '' : l === 'pt' ? 'durante ' : 'for ') + m[1] + ' ' + m[2].replace(/^min$/i, 'minutes').replace(/^h$/i, 'heures'));
  else if (/trentaine/i.test(p)) s.push('30 minutes'); else if (mot) s.push(mot[0].replace('-', ' '));
  if (d) s.push({ fr: 'à', pt: 'a', en: 'at' }[l] + ' ' + d[1] + ' °C');
  return s.join(' ');
}

/** Description + paroles → une recette propre. */
function assembler(description, paroles, defaut) {
  const e = lireRecette(description || '', defaut), l = paroles ? langueDe(paroles, description ? e.langue : defaut) : e.langue;
  const dits = paroles ? ingredientsDits(paroles, l) : [];
  const ingredients = paroles && l === e.langue ? reunirIngredients(e.ingredients, dits, l) : e.ingredients.length ? e.ingredients : reunirIngredients([], dits, l);
  // Étapes écrites : plus sûres que l'oral. Sinon, les paroles.
  const ecrites = e.instructions ? resumerEtapes(e.instructions.replace(/\n/g, '. ').replace(/([.!?])\./g, '$1'), e.langue, ingredients) : [];
  const orales = paroles ? resumerEtapes(paroles, l, ingredients) : [];
  return { ecrits: e.ingredients.filter(x => separer(x, e.langue).quantite).length, langue: e.ingredients.length ? e.langue : l, nom: e.nom || (paroles ? lireNom(phrases(paroles).slice(0, 6)) : ''), ingredients, instructions: (ecrites.length >= 3 || ecrites.length >= orales.length ? ecrites : orales).join('\n') };
}

// ---------- compréhension par une IA sur le téléphone
const LANGUES_IA = { fr: 'français', pt: 'portugais du Portugal', en: 'anglais' };
/** Y a-t-il une préparation à résumer ? Une simple liste d'ingrédients ne doit pas pousser l'IA à inventer des étapes. */
function aPreparation(description, paroles, secours) {
  if (paroles && paroles.split(/\s+/).length > 25) return true;
  return secours.instructions.split('\n').filter(Boolean).length > 0;
}
/** Les emojis n'apprennent rien sur la recette, et le moteur d'IA ne les supporte pas. */
const sansEmoji = t => t.replace(/[\u{10000}-\u{10FFFF}\uD800-\uDFFF\u200D\uFE0F\u20E3]/gu, ' ').replace(/[ \t]+/g, ' ');
const consigneIA = (description, paroles, l, trouves = []) => `Voici la description et les paroles d'une vidéo de cuisine. Comprends la recette, puis écris-la au propre en ${LANGUES_IA[l]}, exactement dans ce format :
NOM: nom court du plat
INGREDIENTS:
- quantité et ingrédient
ETAPES:
- étape

Ingrédients :
- Un par ligne, chacun une seule fois, sans oublier ceux qui sont seulement dits.
- Recopie les quantités écrites ou dites sans les changer (« je mets quatre œufs » donne « 4 œufs »). S'il n'y a pas de quantité, écris seulement le nom.
- Le nombre de personnes ou de pièces obtenues n'est pas un ingrédient.

Étapes :
- 3 à 8 étapes dans l'ordre où on cuisine, avec tes propres mots. Regroupe dans une même étape les gestes qui se suivent. ${l === 'en' ? 'Chaque étape commence par un verbe.' : "Chaque étape commence par un verbe à l'infinitif."}
- Écris seulement ce qui est dit ou écrit dans la vidéo. N'ajoute aucun geste, aucun ingrédient, aucune durée.
- Garde les durées de repos et de cuisson, et les températures.

Les paroles viennent d'une transcription automatique pleine de mots mal entendus : remplace-les par le mot de cuisine qui a du sens (« agresser la poêle » veut dire « graisser la poêle »), ou oublie-les. Oublie aussi les gens, les animaux, les avis, les questions au public et la publicité. S'il y a plusieurs recettes, garde seulement la première.
Si la vidéo n'explique comment préparer aucun plat, réponds seulement : AUCUNE RECETTE
${trouves.length ? `\nIngrédients déjà repérés (à corriger ou compléter) :\n${sansEmoji(trouves.map(x => '- ' + x).join('\n'))}\n` : ''}
DESCRIPTION :
${sansEmoji(description).replace(/#\S+/g, '').slice(0, 3000) || '(vide)'}

PAROLES :
${sansEmoji(paroles).slice(0, 5000) || '(aucune)'}`;

const racines = t => net(t).replace(/œ/g, 'oe').match(/[a-z]{4,}/g)?.map(x => x.slice(0, 5)) || [];
/** La description contient une vraie liste d'ingrédients, que l'app sait lire sans se tromper. */
const listeEcrite = secours => secours.ecrits >= 3;
// Mots de cuisine qu'un résumé peut employer sans que la vidéo les dise.
const GENERIQUES = new Set(racines(`mélanger mélange ajouter verser incorporer fouetter battre remuer laisser reposer cuire cuisson chauffer préchauffer faire fondre casser mettre retourner obtenir jusqu'à pâte préparation progressivement petit doucement ensuite puis avec dans pour sans tout bien lisse homogène éviter grumeaux chaque côté doré dorée feu doux moyen vif poêle four saladier récipient plat ingrédients reste restant partie moitié premier deuxième second dernier servir réserver continuer former environ pendant minutes heures couvrir disposer étaler couper
mix add pour stir whisk beat until smooth combine bowl place into with then bake cook heat oven remaining rest both each side golden gradually dough batter mixture transfer serve cover minutes hours about cool
misturar juntar deitar bater mexer massa até obter homogénea lisa levar forno lume brando deixar repousar descansar cozer minutos horas cada lado dourar tigela preparado restante servir colocar aquecer envolver durante cerca`));
const USTENSILE = /^(?:\d+ )?(?:une? |a )?(?:grande? |petite? )?(?:terrine|poele|saladier|spatule|fouet|cuillere(?: en bois)?|casserole|moule|bol|batteur|robot|mixeur|four|plaque|couteau|rouleau|torchon|papier \S+|film alimentaire|bowl|pan|whisk|spatula|oven|parchment paper|baking sheet|tigela|frigideira|forma|forno|panela)\b(?! de| d')/i;
const PIECES = /^(?:\d+\s*(?:-|a|ou)\s*\d+ |\d+ )?(?:crepes?|cookies?|gateaux?|parts?|personnes?|pieces?|portions?|servings?|pessoas?|bolachas?|pancakes?|gaufres?)$/i;
const contient = (texte, mot) => (' ' + singulier(texte) + ' ').includes(' ' + singulier(mot) + ' ');
const IRREGULIERS = { mettez: 'mettre', mets: 'mettre', faites: 'faire', fais: 'faire', battez: 'battre', bats: 'battre', cuisez: 'cuire', servez: 'servir', sers: 'servir', prenez: 'prendre', prends: 'prendre', couvrez: 'couvrir', couvre: 'couvrir', recouvrez: 'recouvrir', recouvre: 'recouvrir', garnissez: 'garnir', garnis: 'garnir', petrissez: 'pétrir', remplissez: 'remplir', refroidissez: 'refroidir', attends: 'attendre', attendez: 'attendre', etendez: 'étendre', etends: 'étendre', reduisez: 'réduire', ouvrez: 'ouvrir', sortez: 'sortir', fondez: 'fondre', rajoute: 'rajouter', peux: 'pouvoir' };
/** « Mettez la farine et mélangez » → « Mettre la farine et mélanger ». */
function infinitif(t, l) {
  if (l !== 'fr') return t;
  return t.replace(/(^|, | et |, puis | puis |\. )([\p{L}]+)(-y|-les?|-la)?(?![\p{L}-])/gu, (m, a, v, c) => {
    const k = net(v);
    let i = IRREGULIERS[k] || (/[^r]ez$|rez$/.test(k) && !/^(?:assez|chez|nez)$/.test(k) ? v.slice(0, -1).replace(/e$/i, 'er').replace(/eer$/, 'er') : null);
    // « Ajoute », « Fouette » : seulement en début de phrase, où c'est forcément un verbe.
    if (!i && (!a || a === '. ') && /e$/.test(k) && ACTIONS.fr.includes(`=${majuscule(v)}r`)) i = v + 'r';
    if (!i) return m;
    i = i.toLowerCase();
    return a + (!a || a === '. ' ? majuscule(i) : i);
  }).replace(/\bagresser (?=(?:la|une|légèrement la) (?:poêle|crêpière))/gi, m => m[0] === 'A' ? 'Graisser ' : 'graisser ').replace(/\b(?:ta|ton)\b/g, m => m === 'ta' ? 'la' : 'le').replace(/\b(?:tes|vos)\b/g, 'les').replace(/\bvotre\b/g, 'la');
}
/** « Ajouter le sucre. Ajouter la vanille. » → « Ajouter le sucre et la vanille. » */
function regrouper(etapes, l) {
  const et = { fr: ' et ', pt: ' e ', en: ' and ' }[l], sortie = [];
  const simple = t => /^(?:Ajouter|Juntar|Adicionar|Add) [^,.;]{2,45}\.?$/.test(t) && !/\s(?:et|e|and|puis|en|jusqu\S*|pour|until|até|progressivement|petit à petit)\s/i.test(t);
  for (const t of etapes) {
    const d = sortie[sortie.length - 1];
    if (d && d.length < 6 && simple(t) && simple(d[0]) && t.split(' ')[0] === d[0].split(' ')[0]) d.push(t); else sortie.push([t]);
  }
  return sortie.map(d => { if (d.length < 2) return /[.!?]$/.test(d[0]) ? d[0] : d[0] + '.'; const o = d.map((t, i) => (i ? t.slice(t.indexOf(' ') + 1) : t).replace(/\.$/, '')); return o.slice(0, -1).join(', ') + et + o[o.length - 1] + '.'; });
}
/** Une étape est fidèle si ses ingrédients et l'essentiel de ses mots viennent de la vidéo. */
function fidele(etape, sources, l) {
  const t = ' ' + singulier(etape) + ' ';
  for (const n of nomsConnus(l)) if (n.length > 3 && t.includes(' ' + n + ' ') && !sources.texte.includes(' ' + n.split(' ')[0])) return false;
  const mots = racines(etape).filter(x => !GENERIQUES.has(x));
  const inconnus = mots.filter(x => !sources.racines.has(x));
  return inconnus.length <= Math.max(1, mots.length * .34);
}

/** Tous les nombres présents dans un texte, y compris écrits en lettres. */
function nombresDe(t, l) {
  const s = new Set((t.replace(/½/g, ' 1/2 0,5 ').replace(/¼/g, ' 1/4 0,25 ').replace(/¾/g, ' 3/4 0,75 ').match(/\d+(?:[.,/]\d+)?/g) || []).flatMap(x => [x.replace('.', ','), ...(x.includes('/') ? x.split('/') : [])]));
  for (const k in PARLE[l].nombres) if (new RegExp(`(?<!\\p{L})${k}(?!\\p{L})`, 'iu').test(t)) s.add(PARLE[l].nombres[k]);
  if (/(?<!\p{L})(?:une?|uma?|an?|one)(?!\p{L})/iu.test(t)) s.add('1');
  for (const [re, n] of [[/trentaine|demi-?heure|half an hour|meia hora/i, '30'], [/vingtaine/i, '20'], [/dizaine/i, '10'], [/quinzaine|quart d.heure/i, '15'], [/quarantaine/i, '40'], [/soixantaine/i, '60'], [/moitié|half|metade|demi/i, '1/2']]) if (re.test(t)) s.add(n);
  return s;
}
/** Vérifie la réponse de l'IA contre ce qui a été écrit et dit. Rend null si elle n'est pas utilisable. */
function verifierIA(reponse, secours, source, l) {
  const chiffres = secours.ingredients.filter(x => separer(x, l).quantite).length;
  if (/AUCUNE RECETTE/i.test(reponse) && chiffres < 3) return { aucune: true };
  const m = reponse.replace(/\*\*/g, '').match(/NOM\s*:\s*(.*?)\s*\n[\s\S]*?INGR[ÉE]DIENTS?\s*:\s*\n([\s\S]*?)\n\s*[ÉE]TAPES?\s*:\s*\n([\s\S]*)/i);
  if (!m) return null;
  const lignes = x => x.split('\n').map(y => y.replace(/^\s*(?:[-•*]|\d{1,2}[.)])\s*/, '').trim()).filter(y => y.length > 1);
  const connus = nombresDe(source, l), faux = t => (t.match(/\d+(?:[.,/]\d+)?/g) || []).some(x => !connus.has(x.replace('.', ',')));
  // L'app lit très bien une liste écrite : l'IA ne fait alors que la compléter. Une liste seulement dite, c'est l'IA qui la comprend le mieux.
  const sources = { texte: ' ' + singulier(source) + ' ', racines: new Set(racines(source)) };
  const liste = listeEcrite(secours);
  const dejaLa = n => secours.ingredients.some(x => { const k = separer(x, l).nom; return memeIngredient(k, n) || memeIngredient(n, k) || contient(k, n); });
  const ecrits = lignes(m[2]).filter(t => t.length <= 90).filter(t => {
    const n = separer(t, l).nom.replace(/\(.*?\)/g, '');
    if (USTENSILE.test(net(n)) || PIECES.test(net(n))) return false;
    return liste ? !dejaLa(n) && nomsConnus(l).some(k => contient(n, k)) && fidele(n, sources, l) : fidele(n, sources, l);
  }).map(t => t.replace(/^(?=(?:cuillères? à|c\. à|boîte|brique|gousse|pincée|sachet|verre|tasse|filet|pitada|colher|dente|lata|pacote|cup|tbsp|tsp|tablespoon|teaspoon|clove|can|pinch)(?![\p{L}]))/iu, '1 ')).map(t => {
    if (!faux(t)) {
      // L'IA a oublié la quantité que l'app a entendue (« quatre œufs »).
      const a = separer(t, l), s = a.quantite ? null : secours.ingredients.find(x => /^\d/.test(x) && memeIngredient(separer(x, l).nom, a.nom));
      return s || lierMesure(t, l);
    }
    // Quantité absente de la vidéo : celle trouvée par l'app, sinon juste le nom.
    const { nom } = separer(t, l), s = secours.ingredients.find(x => memeIngredient(separer(x, l).nom, nom));
    return s || nom;
  }).filter(Boolean);
  if (!ecrits.length && !secours.ingredients.length) return null;
  // Aucun ingrédient trouvé par l'app ne doit manquer.
  const oublies = secours.ingredients.filter(x => { const n = separer(x, l).nom; if (!/^\d/.test(x) || n.split(' ').length > 4) return false; return !ecrits.some(y => memeIngredient(separer(y, l).nom, n) || memeIngredient(n, separer(y, l).nom)); });
  const etapes = lignes(m[3].replace(/^\W*repos\s*:?\s*(\d+)\s*min.*$/gim, 'Laisser reposer $1 minutes.')).filter(t => !/^\(/.test(t) && !/^(?:passer à la cuisson|déguster)/i.test(t)).filter(t => t.length <= 260 && !/:$/.test(t) && !PUBLIC.test(t)).slice(0, 12);
  const dites = new Set(), sures = etapes.filter(t => !faux(t) && fidele(t, sources, l)).map(t => infinitif(t, l)).filter(t => { const k = net(t); return !dites.has(k) && dites.add(k); });
  const vus = new Set();
  return {
    langue: l, nom: m[1].length > 2 && m[1].length <= 60 ? majuscule(m[1].replace(/[.!]+$/, '')) : secours.nom,
    ingredients: (liste ? [...secours.ingredients, ...ecrits] : [...ecrits, ...oublies]).filter(x => { const k = singulier(x); return !vus.has(k) && vus.add(k); }),
    instructions: sures.length >= 2 || (sures.length && !secours.instructions) ? regrouper(sures.map(majuscule), l).join('\n') : secours.instructions,
  };
}
