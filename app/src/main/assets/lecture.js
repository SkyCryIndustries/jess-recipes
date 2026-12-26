/* Transforme un texte (description de vidéo, feuille photographiée) en recette : langue, nom, ingrédients, étapes. */
'use strict';
const T_ING = "(?:les |os |the )?ingr[ée]dients?|(?:os )?ingredientes?|il (?:te|vous|nous) faut|(?:tu auras|vous aurez) besoin de|ce qu['’]il (?:te|vous) faut|vais precisar de|you(?:['’]ll)? need|what you need";
const T_ETAPE = "pr[ée]paration|instructions?|[ée]tapes?|r[ée]alisation|marche à suivre|d[ée]roulement|modo de (?:preparo|prepara[çc][ãa]o|fazer)|prepara[çc][ãa]o|preparo|confe[çc][ãa]o|instru[çc][õo]es|method|directions?|steps|how to make(?: it)?|preparation";
const VERBES = /^(?:puis |ensuite |enfin |depois |then |finally |next )?(?:dans (?:une?|le|la)\b|sur une?\b|num(?:a)?\b|em uma?\b|in an?\b|on an?\b|pr[ée]chauff|m[ée]lang|ajout|incorpor|vers(?:er|ez)|mett(?:re|ez)|mets\b|met\b|fai(?:re|tes|s)\b|cui(?:re|sez|s)\b|coup(?:er|ez|e)\b|laiss|enfourn|batt(?:re|ez)|bats\b|fouett|[ée]tal|dispos|d[ée]pos|servir|servez|fondre|chauff|port(?:er|ez)|[ée]pluch|[ée]minc|r[ée]serv|sortir|sortez|retir|remu|form(?:er|ez)|p[ée]tri|pr[ée]par(?:er|ez)|beurr(?:er|ez)|sépar|r[ée]parti|sal(?:er|ez)|assaisonn|garni(?:r|ssez)|arros|d[ée]cor|roul(?:er|ez)|pass(?:er|ez)|placer|placez|recouvr|saupoudr|rin[cç]|[ée]goutt|mix(?:er|ez)|commenc|pour commencer|misture|misturar|junt|adicion|lev(?:e|ar)\b|coz|bat(?:a|er)\b|pr[ée]-?aque[cç]|aque[cç]|coloqu|colocar|deit|ferv|corte|cortar|deix|sirva|servir|retir|forr|unt(?:e|ar)|mexa|mexer|polvilh|envolv|refog|tempere|temperar|mix\b|add\b|bake|cook|heat|preheat|whisk|stir|fold|cream\b (?:the|butter)|pour\b (?:the|in|into|over)|combine|place\b|cut\b|let\b|serve|melt|roll\b|spread|remove|bring|season|chop|slice\b (?:the)|drain|beat|knead|sift|scoop|top\b|line\b|grease|put\b|set aside|mash|boil|fry|simmer)/i;
const FIN = /\b(?:bon app[ée]tit|bom apetite|enjoy|à vous de jouer|abonne|suis-moi|follow me|like et|commente|save this|link in bio|lien en bio)\b[^\n]*/gi;
const PARTS = /^(?:pour |para |serves |makes |rende |environ )*\d+(?:\s*(?:-|à|a|ou|to)\s*\d+)?\s*(?:cr[êe]pes?|personnes?|pers\b|pessoas?|parts?\b|portions?|por[çc][õo]es|doses?|servings?|people|cookies|biscuits|pi[èe]ces|unidades|muffins|gaufres|pancakes|panquecas|min\b|minutes?|h\b|heures?|kcal|calories|jours?|dias?|days?|fois|vezes|times|cm\b|°)/i;
const SIGNES = { fr: ' le les des du et avec dans pour une un farine sucre lait oeufs beurre sel huile cuillere soupe melanger melangez ajouter ajoutez cuire four recette ', pt: ' o os as e com um uma para farinha acucar leite ovos manteiga sal azeite colher colheres sopa cha misture junte forno receita ate massa ', en: ' the and with for a of flour sugar milk eggs egg butter salt oil cup cups tbsp tsp mix add bake oven recipe until into ' };

function langueDe(t, defaut) {
  const m = net(t).split(' '), p = {};
  for (const l in SIGNES) p[l] = m.filter(x => SIGNES[l].includes(' ' + x + ' ')).length;
  const [a, b] = Object.entries(p).sort((x, y) => y[1] - x[1]);
  return a[1] >= 2 && a[1] > b[1] ? a[0] : defaut;
}

function nettoyer(t) {
  return t.replace(/\r/g, '').replace(/[\u00a0\u202f\u2009]/g, ' ')
    .replace(/(\d)\ufe0f?\u20e3/g, '\n$1. ')
    .replace(/https?:\/\/\S+/g, ' ').replace(/(^|\s)[#＃][^\s#]*/g, '$1').replace(/(^|\s)@[\w.]+/g, '$1')
    // Dans une description, deux espaces ou une tabulation remplacent un retour à la ligne.
    .replace(/\t+| {2,}/g, '\n')
    .replace(/[\p{Extended_Pictographic}\u{1f1e6}-\u{1f1ff}\u{1f3fb}-\u{1f3ff}\ufe0f\u200d\u20e3]+/gu, m => /[©®™]/.test(m) ? m : ' ')
    .replace(/[•·▪●○◦‣✓➢◆■□]/g, '\n').replace(/(^|\s)[-–—*]\s*(?=[\p{L}\d½¼¾⅓⅔])/gu, (m, a, i, s) => a && a !== '\n' && /[\p{L})]\s$/u.test(s.slice(Math.max(0, i - 1), i + 1)) && /^\s?[-–—*]\s+\p{Ll}/u.test(m + s.slice(i + m.length, i + m.length + 1)) && !/\d/.test(s.slice(i, i + 12)) ? m : '\n')
    .replace(/⅓/g, '1/3').replace(/⅔/g, '2/3').replace(/⅛/g, '1/8').replace(/(\d)([½¼¾])/g, '$1 $2')
    .replace(/\bgrs?\b\.?/gi, 'g').replace(/(\d)grs?\b/gi, '$1g')
    // Toutes les façons d'écrire les cuillères : càs, cas, c.à.s, c. à soupe, cuil. à café, 2c à café…
    .replace(/(^|[\s\d(])(?:c|cc|cuil|cuill?|cuillères?|cuilleres?)\.?\s?[àa]\.?\s?(?:soupes?|s)\.?(?![\p{L}])/gimu, '$1 c. à soupe').replace(/(^|[\s\d(])(?:c|cuil|cuill?|cuillères?|cuilleres?)\.?\s?[àa]\.?\s?(?:caf[ée]s?|th[ée]s?|c)\.?(?![\p{L}])/gimu, '$1 c. à café')
    .replace(/(\d)\s?(?:cs|c\.\s?s)\.?(?![\p{L}])/giu, '$1 c. à soupe').replace(/(\d)\s?(?:cc|c\.\s?c)\.?(?![\p{L}])/giu, '$1 c. à café')
    .replace(/(\d)\s?c(?:olher(?:es)?|ol)?\.?\s?(?:de\s)?sopa(?![\p{L}])/giu, '$1 c. de sopa').replace(/(\d)\s?c(?:olher(?:es)?|ol)?\.?\s?(?:de\s)?chá(?![\p{L}])/giu, '$1 c. de chá')
    .replace(FIN, '\n').replace(/\b(?:c|o|0|a)eufs?\b/g, m => /s$/.test(m) ? 'œufs' : 'œuf').replace(/\b[bB](?:c|o)euf\b/g, 'bœuf').replace(/\bOeuf/g, 'Œuf').replace(/ {2,}/g, ' ').replace(/ ([.,])(?=\s|$)/gm, '$1');
}

const NOMBRE_SEUL = /(?:\d|[½¼¾])/;
/** Une ligne de la partie ingrédients → un ou plusieurs ingrédients bien écrits, ou [] si ce n'en est pas un. */
function lireIngredient(ligne, l, sur) {
  let t = ligne.replace(/^\s*(?:\d{1,2}[.)]\s+)/, '').replace(/[\s:;.,!]+$/, '').replace(/^(?:environ|à peu près|cerca de|about|approx\.?|slightly (?:less|more) than)\s+(?=[\d½¼¾])/i, '').trim();
  if (!t || PARTS.test(t)) return [];
  const opt = t.match(/^(?:facultatif|optionnel|opcional|optional)\s*:\s*(.+)/i);
  if (opt) return lireIngredient(opt[1], l, true).map(x => `${x} (${LIVRES_FAC[l]})`);
  // « Farine 200 g », « Œufs : 2 »
  const inv = t.match(new RegExp(`^(\\p{L}[^\\d½¼¾(]*?)\\s*[:–-]?\\s+((?:\\d+(?:[.,/]\\d+)?(?:\\s*[½¼¾])?|[½¼¾])\\s*(?:${MESURES}|${CONTENANTS[l]})?)$`, 'iu'));
  if (inv && !separer(t, l).quantite && !NOMBRES_MOTS.test(inv[1])) t = joindre(inv[2].replace(/(\d)(\p{L})/u, '$1 $2').replace(/\s(\p{Lu}\p{Ll}+)$/u, m => m.toLowerCase()), inv[1].trim(), l);
  // Ce qui est entre parenthèses ne doit pas être découpé.
  const par = [];
  t = t.replace(/\s*\([^)]*\)?/g, m => { par.push(m.trim()); return ` ¤${par.length - 1}¤`; });
  t = t.replace(/,\s*([^,\d]+)(?=$|,)/g, (m, x) => { const y = x.trim(); return y.split(' ').length > 1 && famille(y) !== 'autre' || y.split(' ').length <= 2 && famille(y) !== 'autre' ? m : (par.push(`(${y})`), ` ¤${par.length - 1}¤`); });
  const rendre = x => x.replace(/\s*¤(\d+)¤/g, (m, i) => ' ' + par[i]).replace(/\s+/g, ' ').trim();
  return ingredients(t.replace(/(\d)\.(\d)/g, '$1,$2').replace(/(^|[^\p{L}])c\. (à|de) /gu, '$1c¦ $2 '), l).map(y => {
    const x = y.replace(/¦/g, '.').replace(/^(\d\S*(?: \S+)?(?: d[e’'])? ?)(\p{Lu})(?=\p{Ll})/u, (m, a, b) => a + b.toLowerCase());
    const nu = x.replace(/\s*¤\d+¤/g, '').trim(), q = separer(nu, l), mots = nu.split(' ').length;
    if (!q.nom || PARTS.test(nu)) return null;
    const ok = q.quantite ? mots <= 14 : NOMBRE_SEUL.test(nu) ? mots <= 12 && famille(nu) !== 'autre' : sur ? mots <= 6 : mots <= 5 && famille(nu) !== 'autre' && !VERBES.test(nu);
    return ok ? rendre(lierMesure(nu, l) === nu ? x : x.replace(nu, lierMesure(nu, l))) : null;
  }).filter(Boolean);
}
const NOMBRES_MOTS = /^(?:une?|deux|trois|quatre|um|uma|dois|duas|an?|two|three)\b/i;
const LIVRES_FAC = { fr: 'facultatif', pt: 'opcional', en: 'optional' };
/** « 200 g farine » → « 200 g de farine », « 3 c. à soupe sucre » → « 3 c. à soupe de sucre ». */
function lierMesure(t, l) {
  const { quantite, nom } = separer(t, l);
  if (nom && new RegExp(`\\d\\s*${MESURES}$`, 'i').test(quantite)) return joindre(quantite, nom, l);
  const m = t.match(/^(.*\d.*?c\. (?:à|de) (?:soupe|café|sopa|chá)) (?!de |d['’])(.+)$/i);
  return m ? joindre(m[1], m[2], l) : t;
}

/** Cherche le nom : un plat connu dans les premières lignes, sinon la première ligne courte. */
function lireNom(lignes) {
  const propre = s => s.replace(/^[\s"'«»:!.,-]+|[\s"'«»:!.,-]+$/g, '');
  const beau = s => { const t = propre(s); return !t ? '' : majuscule(t === t.toUpperCase() ? t.toLowerCase() : t); };
  const coupe = s => s.replace(/\b(?:pour|para|for|serves)\s+\d.*$/i, '').replace(/^\s*(?:la |ma |une |a |minha |my |the )?(?:recette|receita|recipe)s?\s*(?:(?:facile|simple|rapide|express|inratable|et|e|and)s?\b\s*)*(?:(?:de la|de|des|du|d['’]|do|da|for)\s*)?[:\s]*/i, '');
  let mieux = null;
  lignes.slice(0, 8).forEach((li, i) => {
    const mots = li.split(/\s+/);
    for (let a = 0; a < mots.length; a++) for (const p of PLATS_CONNUS) for (const c of p[0]) {
      const n = c.trim().split(' ').length;
      if (' ' + singulier(mots.slice(a, a + n).join(' ')) + ' ' !== c) continue;
      const s = c.length - i * 2 - a * .05 + (propre(coupe(li)).length <= 40 && !/\d/.test(li) ? 5 : 0);
      if (!mieux || s > mieux.s) mieux = { s, li, a };
    }
  });
  if (mieux) {
    const court = coupe(mieux.li).split(/[.!?:…]/)[0];
    if (propre(court).length <= 50 && propre(court).length > 2 && net(court).split(' ').length <= 8 && !/\b(?:je|j|tu|vous|you|i|eu)\b/i.test(net(court))) return beau(court);
    let s = mieux.li.split(/\s+/).slice(mieux.a, mieux.a + 7).join(' ');
    s = coupe(s.split(/[.!?:,…]/)[0]).replace(/(?:\s+(?:de|des|du|la|le|les|à|au|aux|et|avec|une?|com|e|a|o|the|with|and|of))+$/i, '');
    return beau(s);
  }
  const c = lignes.map(x => coupe(x).split(/[.!?:…]/)[0]).find(x => propre(x).length > 2 && propre(x).length <= 60 && !VERBES.test(x.trim()));
  return c ? beau(c) : '';
}

const nomDuMotCle = m => ({ crepe: 'Crêpes', gateau: 'Gâteau', pate: 'Pâtes', gauffre: 'Gaufres', gaufre: 'Gaufres', puree: 'Purée', boulette: 'Boulettes', pancake: 'Pancakes', cookie: 'Cookies', brownie: 'Brownies' })[singulier(m)] || (m && majuscule(m.toLowerCase()));

/** hauteurs : taille d'écriture de chaque ligne, pour une photo (le titre est écrit plus gros). */
function lireRecette(texte, defaut = 'fr', hauteurs = null) {
  let t = nettoyer(texte);
  const l = langueDe(t, defaut);
  t = t.replace(new RegExp(`(^|\\n|\\s)(?:${T_ING})\\s*(?:\\([^)\\n]{0,70}\\)|(?:pour|para|for)\\s[^:\\n]{0,45})?\\s*(?::|(?=\\n|$)|(?=\\s*[\\d½¼¾]))`, 'gi'), '$1\n§I\n');
  t = t.replace(new RegExp(`(^|\\n|\\s)(?:${T_ETAPE})\\s*(?::(?!\\s*\\d+\\s*(?:min|h))|(?=\\n|$))`, 'gi'), '$1\n§E\n');
  const intro = [], ing = [], pas = [], brut = t.split('\n').map(x => x.trim()).filter(x => x && !/^[\s.,:;!-]+$/.test(x));
  const titre = brut.includes('§I') || brut.includes('§E');
  let ou = 'intro', vuI = false, coupee = false;
  const etape = (x, neuf) => {
    const num = x.match(/^(?:[ée]tape|step|passo)?\s*(\d{1,2})\s*[.):-]\s*(.*)$/i);
    const corps = (num ? num[2] : x).trim();
    if (!corps && !num) return;
    const avant = pas[pas.length - 1];
    // Une phrase coupée par le bord de la feuille continue sur la ligne d'après.
    if (!num && !neuf && avant && (!/[.!?]$/.test(avant) || /^\p{Ll}/u.test(corps))) pas[pas.length - 1] = `${avant} ${corps}`.trim();
    else if (corps) pas.push(corps);
  };
  for (const li of brut) {
    if (li === '§I') { if (vuI && (pas.length || ing.length > 1 && ou === 'E')) { coupee = true; break; } ou = 'I'; vuI = true; continue; }
    if (li === '§E') { ou = 'E'; continue; }
    if (ou === 'E') {
      // Étapes numérotées à la suite dans la même ligne, ou long paragraphe : une étape par phrase.
      const bouts = li.replace(/\s(\d{1,2})[.)]\s+(?=\p{L})/gu, '\n$1. ').split('\n').flatMap(x => /^\d/.test(x) || x.length < 45 ? [x] : x.split(/(?<=[.!])\s+(?=\p{Lu})/u));
      bouts.forEach((x, i) => etape(x, i > 0));
      continue;
    }
    if (/:$/.test(li) && !NOMBRE_SEUL.test(li)) { if (ou === 'intro') intro.push(li); continue; }
    const phrase = li.split(' ').length > 6 && VERBES.test(li.replace(/^\d{1,2}[.)]\s*/, '')) || VERBES.test(li) && !separer(li, l).quantite && li.split(' ').length > 2 && famille(li.split(' ').slice(0, 1).join()) === 'autre';
    if (phrase && (ou === 'I' || !titre)) { etape(li, true); if (ou === 'I' && ing.length) ou = 'S'; continue; }
    if (ou === 'S') { etape(li); continue; }
    if (ou === 'intro' && (titre && brut.includes('§I') && !vuI)) { intro.push(li); continue; }
    // Sans titre « ingrédients » : seules les lignes avec une quantité comptent, sauf après la première.
    const lus = ou === 'I' || ing.length || separer(li, l).quantite && !PARTS.test(li) || /\d\s*(?:g|ml|cl|dl)\b/i.test(li) ? lireIngredient(li, l) : [];
    if (lus.length) ing.push(...lus);
    else if (ing.length && !pas.length && hauteurs && /^\p{Ll}/u.test(li) && li.split(' ').length <= 3) ing[ing.length - 1] += ' ' + li;
    else if (!ing.length) intro.push(li);
    else if (pas.length) etape(li);
  }
  let nom = '';
  if (hauteurs) {
    // Photo : parmi les premières lignes, la plus grosse est en général le titre.
    const h = hauteurs.slice(0, 6).filter(x => /\p{L}{3}/u.test(x.t)), max = Math.max(0, ...h.map(x => x.h)), autres = hauteurs.map(x => x.h).sort((a, b) => a - b)[hauteurs.length >> 1] || 0;
    const gros = h.find(x => x.h === max);
    if (gros && max > autres * 1.3 && !new RegExp(`^(?:${T_ING}|${T_ETAPE})`, 'i').test(gros.t)) nom = lireNom([gros.t]);
  }
  nom ||= lireNom(intro);
  // Rien dans le texte : un mot-clé comme #crepes dit souvent de quel plat il s'agit.
  if (!nom) nom = nomDuMotCle((texte.match(/#[\p{L}\d_]+/gu) || []).map(x => x.slice(1)).filter(x => PLATS_CONNUS.some(p => p[0].includes(' ' + singulier(x) + ' ')))[0] || '');
  // Vidéo avec plusieurs recettes : on garde la première, sans le titre de la suivante.
  if (coupee && pas.length > 1 && !VERBES.test(pas[pas.length - 1]) && pas[pas.length - 1].split(' ').length <= 6) pas.pop();
  const vus = new Set();
  return { langue: l, nom: nom.slice(0, 70), ingredients: ing.filter(x => { const k = singulier(x); return !vus.has(k) && vus.add(k); }), instructions: pas.map(majuscule).join('\n') };
}
