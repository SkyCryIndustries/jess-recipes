'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nomCat = Object.fromEntries(CATEGORIES), nomStyle = Object.fromEntries(STYLES);
TRADUCTIONS.fr = Object.fromEntries([...CATEGORIES, ...STYLES]);
/** Nom d'une catégorie ou d'un style dans la langue du livre. */
const dit = (cle, l) => (TRADUCTIONS[l] || TRADUCTIONS.fr)[cle];
const LIVRES = {
  fr: { titre: 'Recettes', nom: 'Français', ing: 'Ingrédients', ins: 'Instructions', video: 'Voir la vidéo', fac: 'facultatif', rien: 'Aucun ingrédient noté.', compte: n => `${n} recette${n > 1 ? 's' : ''}` },
  pt: { titre: 'Receitas', nom: 'Português', ing: 'Ingredientes', ins: 'Preparação', video: 'Ver o vídeo', fac: 'opcional', rien: 'Nenhum ingrediente.', compte: n => `${n} receita${n === 1 ? '' : 's'}` },
  en: { titre: 'Recipes', nom: 'English', ing: 'Ingredients', ins: 'Instructions', video: 'Watch the video', fac: 'optional', rien: 'No ingredients yet.', compte: n => `${n} recipe${n === 1 ? '' : 's'}` },
};
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } } };

// ---------- recettes
let recettes = [], connus = [], lisible = true;
try {
  const t = Natif.load();
  if (t == null) lisible = false;
  else if (t) { recettes = JSON.parse(t).recettes; if (!Array.isArray(recettes)) throw 0; for (const r of recettes) r.langue ||= 'fr';
    // Avant la 0.2, rien n'était retenu : on reprend les ingrédients des recettes déjà là.
    connus = JSON.parse(t).connus; if (!Array.isArray(connus)) { connus = []; for (const r of recettes) retenir(connus, r.ingredients, r.langue); } }
} catch { recettes = []; lisible = false; }
/** Ne remplace jamais un fichier qu'on n'a pas réussi à lire. */
function garder() {
  const ok = lisible && Natif.save(JSON.stringify({ v: 2, recettes, connus }));
  if (!ok) bulle('La recette n’a pas pu être enregistrée. Ferme l’app, rouvre-la et réessaie.');
  return ok;
}

// ---------- écrans
const pile = ['accueil'], ici = () => pile[pile.length - 1];
let occupe = false;                       // un livre est en train de s'ouvrir ou de se fermer
function montrer() {
  for (const e of document.querySelectorAll('.ecran')) e.hidden = e.id !== ici();
  $('plus').hidden = !['accueil', 'livre'].includes(ici());
}
function aller(id) { $('bulle').hidden = true; pile.push(id); montrer(); $(id).scrollTop = 0; }
function reculer() { pile.pop(); if (ici() === 'accueil') dessinerAccueil(); if (ici() === 'livre') dessiner(); montrer(); }
function retour() {
  if (occupe) return true;
  if ($('micDialog').open) { finMicro(); return true; }
  if ($('attenteDialog').open) { ia = null; Natif.cancelRead(); $('attenteDialog').close(); return true; }
  const d = document.querySelector('dialog[open]');
  if (d) { if (d.id !== 'majDialog') d.close(); else if (!maj?.running) plusTard(); return true; }
  if (ici() === 'accueil') { if ($('cherche').value) { $('cherche').value = ''; dessinerAccueil(); return true; } return false; }
  if (ici() === 'saisie') { quitterSaisie(); return true; }
  if (ici() === 'livre') { if (filtre) { filtre = null; dessiner(); } else fermer(() => document.querySelector(`#etagere [data-livre=${livre}]`)); return true; }
  if (ici() === 'fiche') { fermer(() => document.querySelector(`#liste [data-id="${CSS.escape(courante.id)}"]`)); return true; }
  reculer();
  return true;
}

// ---------- animation : on entre dans un livre
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const DOUX = 'cubic-bezier(.3,.05,.2,1)';
/** Pose une copie du livre au-dessus de tout, prête à s'ouvrir. */
function monter(el, papier) {
  const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, w = Math.min(W * .62, H * .5, 340), h = w * 4 / 3;
  const x = (W - w) / 2 + w * .06, y = (H - h) / 2, k = Math.max(W / w, H / h) * 1.12;
  const s = document.createElement('div');
  s.id = 'scene';
  s.innerHTML = `<div id="voile"></div><div id="vol" style="left:0;top:0;width:${w}px;height:${h}px;--p:${papier}"><div class="${el.className}" style="${el.getAttribute('style') || ''}"><div class="feuilles"></div><div class="papier"></div><div class="volet"><div class="dedans"></div>${el.querySelector('.couv').outerHTML}</div></div></div>`;
  document.body.append(s);
  return {
    s, vol: s.querySelector('#vol'), volet: s.querySelector('.volet'), voile: s.querySelector('#voile'),
    pose: `translate(${r.x}px,${r.y}px) scale(${r.width / w})`, centre: `translate(${x}px,${y}px) scale(1)`,
    plein: `translate(${(W - w * k) / 2}px,${(H - h * k) / 2}px) scale(${k})`,
  };
}
const joue = (e, images, o) => e.animate(images, { fill: 'both', easing: DOUX, ...o }).finished;
const PAPIER = '#FFF6DC';
async function entrer(el, ecran, prepare) {
  if (occupe) return;
  occupe = true;
  try {
    if (!el || calme()) { aller(ecran); prepare(); return; }
    const a = monter(el, PAPIER);
    el.style.visibility = 'hidden';
    joue(a.voile, [{ opacity: 0 }, { opacity: 1 }], { duration: 380 });
    await joue(a.vol, [{ transform: a.pose }, { transform: a.centre }], { duration: 380 });
    joue(a.volet, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-172deg)' }], { duration: 760 });
    await joue(a.vol, [{ transform: a.centre }, { transform: a.plein }], { duration: 640, delay: 300, easing: 'cubic-bezier(.5,0,.3,1)' });
    el.style.visibility = '';
    aller(ecran); prepare();
    await joue(a.s, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    a.s.remove();
  } finally { document.getElementById('scene')?.remove(); if (el) el.style.visibility = ''; occupe = false; }
}
/** Le chemin inverse : la page rétrécit, la couverture se referme, le livre retourne à sa place. */
async function fermer(trouver) {
  if (occupe) return;
  occupe = true;
  let el;
  try {
    if (calme()) { reculer(); return; }
    const haut = pile.length > 1 ? places[pile[pile.length - 2]] || 0 : 0;
    reculer();
    $(ici()).scrollTop = haut;
    el = trouver();
    if (!el) return;
    const b = el.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) el.scrollIntoView({ block: 'center' });
    const a = monter(el, PAPIER);
    el.style.visibility = 'hidden';
    joue(a.volet, [{ transform: 'rotateY(-172deg)' }, { transform: 'rotateY(0deg)' }], { duration: 560, delay: 120 });
    await joue(a.vol, [{ transform: a.plein }, { transform: a.centre }], { duration: 480 });
    joue(a.voile, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, delay: 160 });
    await joue(a.vol, [{ transform: a.centre }, { transform: a.pose }], { duration: 340, delay: 160 });
  } finally { document.getElementById('scene')?.remove(); if (el) el.style.visibility = ''; occupe = false; }
}
const places = {};
for (const e of ['accueil', 'livre']) $(e).addEventListener('scroll', () => { if (ici() === e && !occupe) places[e] = $(e).scrollTop; });
for (const b of document.querySelectorAll('[data-retour]')) b.onclick = retour;
document.addEventListener('cancel', e => { e.preventDefault(); retour(); }, true);

let minuterie;
function bulle(texte, annuler) {
  const b = $('bulle'), bt = b.querySelector('button');
  b.querySelector('span').textContent = texte;
  bt.hidden = !annuler;
  bt.onclick = () => { b.hidden = true; annuler(); };
  b.hidden = false;
  clearTimeout(minuterie);
  minuterie = setTimeout(() => b.hidden = true, annuler ? 7000 : 4000);
}
function demander(titre, texte, oui, non, action) {
  $('qTitre').textContent = titre; $('qTexte').textContent = texte; $('qOui').textContent = oui; $('qNon').textContent = non;
  $('qOui').onclick = () => { $('question').close(); action(); };
  $('qNon').onclick = () => $('question').close();
  $('question').showModal();
}

// ---------- accueil : trois livres
let livre = 'fr';
const couvLivre = l => { const [c, t, d] = COUVERTURES[l]; return `<button class="livre" data-livre="${l}" lang="${l}" style="--c:${c};--t:${t}" aria-label="Livre ${LIVRES[l].nom}"><div class="feuilles"></div><div class="couv"><svg viewBox="0 0 100 133" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${d}</svg><b>${LIVRES[l].titre}</b><small>${LIVRES[l].nom}</small></div></button>`; };
function dessinerAccueil() {
  const q = net($('cherche').value).split(' ').filter(Boolean);
  $('etagere').hidden = q.length > 0; $('trouves').hidden = !q.length;
  if (!q.length) {
    $('etagere').innerHTML = Object.keys(LIVRES).map(l => `<div>${couvLivre(l)}</div>`).join('') + (lisible ? '' : '<p>Tes recettes sont encore sur le téléphone, mais l’app n’arrive pas à les ouvrir. Ferme-la et rouvre-la.</p>');
    return;
  }
  const vues = recettes.filter(r => { const t = net([r.nom, ...r.ingredients, dit(r.cat, r.langue), dit(r.style, r.langue)].join(' ')); return q.every(m => t.includes(m)); }).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  $('trouves').innerHTML = vues.length ? `<ul class="recettes">${vues.map(r => `<li><button data-id="${r.id}"><b>${esc(r.nom)}</b><small>${LIVRES[r.langue].nom}, ${esc(dit(r.cat, r.langue))}</small></button></li>`).join('')}</ul>`
    : `<div class="vide">${fleur()}<h2>Rien trouvé</h2><p>Aucune recette ne contient « ${esc($('cherche').value.trim())} ».</p></div>`;
}
$('cherche').oninput = dessinerAccueil;
$('cherche').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('etagere').onclick = e => { const b = e.target.closest('[data-livre]'); if (!b || occupe) return; livre = b.dataset.livre; filtre = null; entrer(b, 'livre', dessiner); };
$('trouves').onclick = e => { const b = e.target.closest('[data-id]'); if (b) { courante = recettes.find(r => r.id === b.dataset.id); entrer(null, 'fiche', () => remplir()); } };

// ---------- un livre ouvert : ses recettes
let axe = mem.get('axe') === 'style' ? 'style' : 'cat', filtre = null;
const couvRecette = r => { const [c] = TONS[r.cat] || TONS.autre, clair = ['#EDB63E', '#8FB6C0'].includes(c); return `<button class="livre mini" data-id="${r.id}" style="--c:${c};--t:${clair ? '#3A1A2C' : '#FFF6DC'}"><div class="feuilles"></div><div class="couv"><b lang="${r.langue}">${esc(r.nom)}</b><svg viewBox="0 0 50 50" aria-hidden="true">${dessin(r.nom, r.cat)}</svg></div></button>`; };
function dessiner() {
  const vues = recettes.filter(r => r.langue === livre), L = LIVRES[livre];
  $('livreNom').textContent = L.titre; $('livre').lang = livre;
  const groupes = (axe === 'cat' ? CATEGORIES : STYLES).map(([k]) => [k, dit(k, livre), vues.filter(r => r[axe] === k).sort((a, b) => a.nom.localeCompare(b.nom, livre))]).filter(g => g[2].length);
  if (filtre && !groupes.some(g => g[0] === filtre)) filtre = null;
  $('parCat').setAttribute('aria-pressed', axe === 'cat');
  $('parStyle').setAttribute('aria-pressed', axe === 'style');
  $('outils').hidden = !vues.length;
  $('filtres').hidden = groupes.length < 2;
  $('filtres').innerHTML = `<button aria-pressed="${!filtre}" data-k="">${{ fr: 'Tout', pt: 'Tudo', en: 'All' }[livre]}</button>` + groupes.map(([k, n, l]) => `<button aria-pressed="${filtre === k}" data-k="${k}">${n} ${l.length}</button>`).join('');
  $('liste').innerHTML = vues.length ? groupes.filter(g => !filtre || g[0] === filtre).map(([k, n, l]) =>
    `<section><div class="groupe">${axe === 'cat' ? pastille(k) : ''}<h2>${n}</h2></div><div class="petits">${l.map(couvRecette).join('')}</div></section>`).join('')
    : `<div class="vide">${fleur()}<h2>Ce livre est encore vide</h2><p>Touche le + en bas, écris ou dicte le nom, puis les ingrédients. L’app range la recette toute seule.</p></div>`;
}
for (const [b, a] of [['parCat', 'cat'], ['parStyle', 'style']]) $(b).onclick = () => { axe = a; filtre = null; mem.set('axe', a); dessiner(); };
$('filtres').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = $('filtres').scrollLeft; filtre = b.dataset.k || null; dessiner(); $('filtres').scrollLeft = x; };
$('liste').onclick = e => { const b = e.target.closest('[data-id]'); if (!b || occupe) return; courante = recettes.find(r => r.id === b.dataset.id); entrer(b, 'fiche', () => remplir()); };
$('plus').onclick = () => { if (!occupe) menu(); };
$('versReglages').onclick = () => { if (!occupe) { aller('reglages'); suivreIA(); } };

// ---------- une recette : pages à tourner
let courante = null, pages = [], page = 0, coches = new Set(), cochesDe = null;
function remplir(garderPage) {
  const r = courante, L = LIVRES[r.langue], [c] = TONS[r.cat] || TONS.autre, B = $('bouquin');
  if (cochesDe !== r.id) { coches = new Set(); cochesDe = r.id; }
  fin?.();
  B.style.setProperty('--c', c); B.lang = r.langue; B.innerHTML = ''; pages = [];
  const nouvelle = classe => {
    const p = document.createElement('section');
    p.className = 'page ' + (classe || '');
    p.innerHTML = '<div class="face"></div>';
    B.append(p); pages.push(p);
    return p.firstChild;
  };
  const video = r.source ? `<button class="b" data-video><svg viewBox="0 0 24 24"><use href="#i-video"/></svg>${L.video}</button>` : '';
  nouvelle('garde').innerHTML = `<h1>${esc(r.nom)}</h1><p>${esc(dit(r.cat, r.langue))}${r.style === 'aucun' ? '' : ', ' + esc({ fr: x => 'style ' + x.toLowerCase(), pt: x => 'estilo ' + x.toLowerCase(), en: x => x + ' style' }[r.langue](dit(r.style, r.langue)))}</p>${video}<div class="pastille"><svg viewBox="0 0 50 50" aria-hidden="true">${dessin(r.nom, r.cat)}</svg></div>`;
  // Remplit une page, puis passe à la suivante quand le texte déborde.
  const couler = (titre, balise, lignes) => {
    let face, liste;
    const ouvrir = () => { face = nouvelle(); face.innerHTML = `<h2>${titre}</h2><${balise}></${balise}>`; liste = face.lastChild; };
    ouvrir();
    for (const l of lignes) {
      const li = document.createElement('li');
      li.innerHTML = l;
      liste.append(li);
      if (face.scrollHeight > face.clientHeight + 1 && liste.children.length > 1) { li.remove(); ouvrir(); liste.append(li); }
    }
  };
  couler(L.ing, 'ul', r.ingredients.length ? r.ingredients.map((t, i) => `<label><input type="checkbox" data-i="${i}" ${coches.has(i) ? 'checked' : ''}><span>${esc(t)}${(r.facultatifs || []).includes(i) ? ` <em class="facu">(${L.fac})</em>` : ''}</span></label>`) : [L.rien]);
  const etapes = (r.instructions || '').split('\n').map(t => t.trim()).filter(Boolean);
  if (etapes.length) couler(L.ins, 'ol', etapes.map((t, i) => `<i>${i + 1}</i>${esc(t)}`));
  B.insertAdjacentHTML('beforeend', `<svg id="pli" aria-hidden="true" style="display:none"><defs>
<linearGradient id="gRabat" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#C9B27C"/><stop offset=".12" stop-color="#EBDBAE"/><stop offset=".4" stop-color="#FFFAEA"/><stop offset="1" stop-color="#F1E2B9"/></linearGradient>
<linearGradient id="gOmbre" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3A1A2C" stop-opacity=".42"/><stop offset="1" stop-color="#3A1A2C" stop-opacity="0"/></linearGradient></defs>
<polygon id="pOmbre" fill="url(#gOmbre)"/><polygon id="pBord1" class="bord"/><polygon id="pBord2" class="bord fin"/><polygon id="pRabat" fill="url(#gRabat)"/></svg>`);
  page = garderPage ? Math.min(page, pages.length - 1) : 0;
  placer();
}
// ---------- le pli : la feuille se soulève par le coin, et le reste suit
/** Partie d'un polygone d'un côté de la droite passant par m, de normale n. */
function couperPar(poly, m, n, cote) {
  const d = p => ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]) * cote, r = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length], x = d(a), y = d(b);
    if (x >= 0) r.push(a);
    if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const t = x / (x - y); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return r;
}
const trace = p => p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ');
/** Plie la feuille i : son coin (en bas, ou en haut) est tenu au point x, y. */
function plier(i, x, y, haut) {
  const p = pages[i], face = p.firstChild, W = p.offsetWidth, H = p.offsetHeight, cy = haut ? 0 : H, oy = haut ? H : 0;
  // Le papier ne s'étire pas : le coin reste à portée de la reliure.
  let dx = x, dy = y - cy, l = Math.hypot(dx, dy);
  if (l > W) { x = dx * W / l; y = cy + dy * W / l; }
  dy = y - oy; l = Math.hypot(x, dy); const max = Math.hypot(W, H);
  if (l > max) { x = x * max / l; y = oy + dy * max / l; }
  const n = [W - x, cy - y], long = Math.hypot(...n), pli = $('pli');
  if (long < 1) { face.style.clipPath = ''; pli.style.display = 'none'; return; }
  const m = [(W + x) / 2, (cy + y) / 2], u = [n[0] / long, n[1] / long], cadre = [[0, 0], [W, 0], [W, H], [0, H]];
  const reste = couperPar(cadre, m, n, -1), leve = couperPar(cadre, m, n, 1);
  const rabat = leve.map(q => { const d = (q[0] - m[0]) * u[0] + (q[1] - m[1]) * u[1]; return [q[0] - 2 * d * u[0], q[1] - 2 * d * u[1]]; });
  face.style.clipPath = reste.length > 2 ? `polygon(${reste.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
  const large = Math.min(long / 2, 130), deg = (id, k, r) => { const g = $(id); g.setAttribute('x1', m[0]); g.setAttribute('y1', m[1]); g.setAttribute('x2', m[0] + u[0] * r * k); g.setAttribute('y2', m[1] + u[1] * r * k); };
  deg('gRabat', -1, large); deg('gOmbre', 1, Math.min(46, large));
  pli.style.display = '';
  $('pOmbre').setAttribute('points', trace(leve));
  for (const id of ['pBord1', 'pBord2', 'pRabat']) $(id).setAttribute('points', trace(rabat));
}
/** Met chaque feuille à sa place. `tourne` : feuille en mouvement ; celle du dessous reste visible. */
function placer(tourne = -1) {
  pages.forEach((p, i) => {
    p.style.zIndex = pages.length - i;
    p.style.visibility = i === tourne || i === page || (tourne >= 0 && i === tourne + 1) ? 'visible' : 'hidden';
    p.inert = i !== page;
    if (i !== tourne) p.firstChild.style.clipPath = '';
  });
  if (tourne < 0) $('pli').style.display = 'none';
  $('ouPage').textContent = `Page ${page + 1} sur ${pages.length}`;
  $('avant').disabled = page === 0; $('apres').disabled = page === pages.length - 1;
}
let fin = null;
/** Amène le coin de la feuille i de `de` jusqu'à la page visée. */
function finir(i, vers, de, haut, duree) {
  fin?.();
  if (calme()) { page = vers; placer(); return; }
  const p = pages[i], W = p.offsetWidth, cy = haut ? 0 : p.offsetHeight, but = vers > i ? -W : W, bosse = duree > 500 ? p.offsetHeight * .16 * (haut ? 1 : -1) : 0;
  page = vers;
  placer(i);
  const t0 = performance.now();
  let image;
  const pas = t => {
    const k = Math.min(1, (t - t0) / duree), e = k < .5 && bosse ? 2 * k * k : 1 - (1 - k) ** 2 * (bosse ? 2 : 1);
    if (k >= 1) { fin?.(); return; }
    plier(i, de[0] + (but - de[0]) * e, de[1] + (cy - de[1]) * e + bosse * Math.sin(Math.PI * e), haut);
    image = requestAnimationFrame(pas);
  };
  fin = () => { cancelAnimationFrame(image); fin = null; placer(); };
  plier(i, de[0], de[1], haut);
  image = requestAnimationFrame(pas);
}
function feuilleter(sens) {
  fin?.();
  const p = pages[page], W = p.offsetWidth, H = p.offsetHeight;
  if (sens > 0 && page < pages.length - 1) finir(page, page + 1, [W, H], false, 680);
  else if (sens < 0 && page > 0) finir(page - 1, page - 1, [-W, H], false, 680);
}
$('avant').onclick = () => feuilleter(-1);
$('apres').onclick = () => feuilleter(1);
{ // Le coin de la page suit le doigt.
  const B = $('bouquin');
  let g = null;
  B.addEventListener('pointerdown', e => { if (e.isPrimary && !g) g = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp, i: -1 }; });
  B.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x;
    if (g.i < 0) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      fin?.();
      g.i = dx < 0 ? page : page - 1; g.sens = dx < 0 ? 1 : -1;
      if (g.i < 0 || g.sens > 0 && page === pages.length - 1) { g = null; return; }
      B.setPointerCapture(g.id);
      g.x = e.clientX;
    }
    const p = pages[g.i], W = p.offsetWidth, H = p.offsetHeight, r = B.getBoundingClientRect();
    g.haut ??= g.y - r.top < r.height / 2;
    const cy = g.haut ? 0 : H, tire = Math.max(0, -(e.clientX - g.x) * g.sens), part = Math.min(1, tire * 1.8 / (2 * W));
    // Le coin se soulève d'abord en biais, puis la feuille s'aligne en passant de l'autre côté.
    const leve = Math.min(H * .24, tire * .75) * (1 - part * part), y = cy + (g.haut ? 1 : -1) * leve + (e.clientY - g.y) * .35 * (1 - part);
    g.d = part;
    g.p = [g.sens > 0 ? W - 2 * W * part : -W + 2 * W * part, Math.max(-H * .2, Math.min(H * 1.2, y))];
    placer(g.i);
    plier(g.i, g.p[0], g.p[1], g.haut);
  });
  const lacher = e => {
    if (!g || e.pointerId !== g.id) return;
    const { i, sens, p, haut, d = 0, t } = g;
    g = null;
    if (i < 0) return;
    glisse = Date.now();
    if (!p) { placer(); return; }
    const vite = d > .05 && e.timeStamp - t < 280, passe = e.type === 'pointerup' && (d > .3 || vite);
    finir(i, sens > 0 ? (passe ? page + 1 : page) : (passe ? page - 1 : page), p, haut, 380);
  };
  B.addEventListener('pointerup', lacher);
  B.addEventListener('pointercancel', lacher);
  let glisse = 0;
  B.addEventListener('click', e => { if (Date.now() - glisse < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
  B.addEventListener('click', e => { if (e.target.closest('[data-video]')) Natif.openVideo(courante.source); });
  B.addEventListener('change', e => { const i = +e.target.dataset.i; e.target.checked ? coches.add(i) : coches.delete(i); });
}
addEventListener('resize', () => { if (ici() === 'fiche' && !occupe) remplir(true); });
$('modifier').onclick = () => { if (!occupe) saisir(courante); };
$('supprimer').onclick = () => {
  if (occupe) return;
  const r = courante, i = recettes.indexOf(r);
  recettes.splice(i, 1);
  if (!garder()) { recettes.splice(i, 0, r); return; }
  reculer();
  bulle(`« ${r.nom} » supprimée.`, () => { recettes.splice(i, 0, r); garder(); dessiner(); dessinerAccueil(); });
};

// ---------- saisie
// Pour chaque langue : consigne de dictée et exemple, dans l'ordre nom, ingrédients, instructions.
const CONSIGNES = { nom: 'Dis le nom de la recette', ing: 'Dis les ingrédients', ins: 'Dis les instructions' };
const MICRO = {
  fr: [['nom', 'Tarte aux pommes', 'tarte aux pommes'], ['ing', 'Farine', '200 grammes de farine, trois œufs et du sucre'], ['ins', 'Préchauffer le four à 180 °C']],
  pt: [['nom', 'Arroz de pato', 'arroz de pato'], ['ing', 'Farinha', '200 gramas de farinha, três ovos e açúcar'], ['ins', 'Aquecer o forno a 180 °C']],
  en: [['nom', 'Apple pie', 'apple pie'], ['ing', 'Flour', '200 grams of flour, three eggs and some sugar'], ['ins', 'Heat the oven to 180 °C']],
};
let edite = null, source = '', choix = {}, depart = '', langue = 'fr';
let unite = '', uniteAuto = true;                             // uniteAuto : proposée par l'app, pas choisie
function montrerUnites(u, auto = true) {
  unite = u; uniteAuto = auto;
  $('unites').innerHTML = listeUnites(langue).map(x => `<button type="button" data-u="${x}" aria-pressed="${x === u}">${x || UNITES[langue].piece}</button>`).join('');
}
$('unites').onpointerdown = e => e.preventDefault();          // garde le clavier ouvert
$('unites').onclick = e => { const b = e.target.closest('button'); if (b) { montrerUnites(b.dataset.u, false); change(); } };
/** Nom, quantité et unité réunis en une ligne : « 200 g de farine ». Une quantité déjà écrite dans le nom est gardée. */
function saisie() {
  const t = $('ing').value.trim(), n = $('qte').value.trim();
  if (!t) return '';
  if (separer(t, langue).quantite) return lier(t);
  if (n) return composer(n, unite, t, langue);
  return !uniteAuto && UNITES[langue].mots.some(m => m[0] === unite) ? composer('1', unite, t, langue) : t;
}
/** Passe à la quantité, avec l'unité habituelle : grammes pour la farine, pièces pour les œufs. */
function versQuantite() {
  if (uniteAuto) montrerUnites(uniteHabituelle($('ing').value, langue));
  $('qte').focus();
}
function parler(l) {
  langue = l;
  for (const b of $('langues').children) b.setAttribute('aria-pressed', b.dataset.l === l);
  for (const c of ['nom', 'ing', 'ins']) $(c).lang = l;
  montrerUnites('');
  [$('nom').placeholder, $('ing').placeholder, $('ins').placeholder] = MICRO[l].map(x => x[1]);
}
$('langues').onclick = e => { const b = e.target.closest('button'); if (b) { parler(b.dataset.l); change(); } };
const rangees = () => [...$('ings').children].map(li => ({ t: li.querySelector('input').value.trim(), f: li.querySelector('.fac').getAttribute('aria-pressed') === 'true' })).filter(x => x.t);
const lignes = () => rangees().map(x => x.t);
function etat() {
  const l = rangees(), reste = saisie();
  if (reste) l.push(lireFacultatif(reste));
  return { langue, nom: $('nom').value.trim(), ingredients: l.map(x => x.t), facultatifs: l.flatMap((x, i) => x.f ? [i] : []), instructions: $('ins').value.trim(), choix, source };
}
/** « persil facultatif », écrit ou dicté, coche le bouton. */
const lireFacultatif = t => { const u = t.replace(FACULTATIF, '').trim(); return u && u !== t ? { t: u, f: true } : { t, f: false }; };
function ajouterLigne(texte, fac) {
  const { t, f } = lireFacultatif(texte), li = document.createElement('li');
  li.innerHTML = `<input aria-label="Ingrédient" enterkeyhint="done"><button type="button" class="fac" aria-pressed="${!!(fac || f)}">Facultatif</button><button type="button" class="retire" aria-label="Retirer"><svg viewBox="0 0 24 24"><use href="#i-fermer"/></svg></button>`;
  li.firstChild.value = t;
  li.classList.toggle('long', t.length > 17);
  $('ings').append(li);
}
function saisir(r, lu) {
  edite = r;
  const d = r || lu || mem.get('brouillon') || { langue: pile.includes('livre') ? livre : mem.get('langue') || 'fr', nom: '', ingredients: [], instructions: '', choix: {} };
  parler(d.langue || 'fr');
  choix = r ? { ...(r.choix || {}) } : d.choix || {};
  source = d.source || '';
  $('saisieTitre').textContent = r ? 'Modifier la recette' : 'Nouvelle recette';
  $('nom').value = d.nom; $('ing').value = $('qte').value = ''; $('ings').innerHTML = ''; $('ins').value = d.instructions || '';
  d.ingredients.forEach((t, i) => ajouterLigne(t, (d.facultatifs || []).includes(i)));
  $('insBloc').hidden = !d.instructions; $('ouvreIns').hidden = !!d.instructions;
  ranger(); idees();
  depart = JSON.stringify(etat());
  aller('saisie');
  $('form').scrollTop = 0; hauteur();
  if (!r && !lu) $('nom').focus();
}
/** Catégorie et style : automatiques si la coche est mise, sinon ceux choisis à la main. */
function ranger() {
  const e = etat(), a = classer(e.nom, e.ingredients, langue);
  const cat = choix.cat || a.cat, style = choix.style || a.style;
  $('cat').lastChild.textContent = nomCat[cat]; $('style').lastChild.textContent = nomStyle[style]; $('rangIcone').innerHTML = pastille(cat);
  $('auto').checked = !choix.cat && !choix.style;
  return { cat, style };
}
/** Ajoute le petit mot qui manque entre une mesure et le nom : « 150 g farine » → « 150 g de farine ». */
function lier(t) {
  const { quantite, nom } = separer(t, langue);
  return nom && new RegExp(`\\d\\s*${MESURES}$`, 'i').test(quantite) ? joindre(quantite, nom, langue) : t.trim();
}
function change() { ranger(); idees(); if (!edite) { const e = etat(); mem.set('brouillon', e.nom || e.ingredients.length || e.instructions ? e : null); } }
/** Liste pour choisir la catégorie ou le style. Choisir soi-même décoche le rangement automatique. */
function choisir(quoi) {
  document.activeElement?.blur();
  const actuel = ranger();
  $('choixTitre').textContent = quoi === 'cat' ? 'Catégorie' : 'Style';
  $('choixListe').innerHTML = (quoi === 'cat' ? CATEGORIES : STYLES).map(([k, n]) => `<button data-k="${k}" aria-pressed="${actuel[quoi] === k}">${quoi === 'cat' ? pastille(k) : ''}${n}</button>`).join('');
  $('choixListe').onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    choix = { ...actuel, [quoi]: b.dataset.k };
    $('choixDialog').close();
    change();
  };
  $('choixDialog').showModal();
  $('choixListe').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' });
}
// Décochée : la catégorie et le style restent ceux affichés, jusqu'à ce qu'on les change à la main.
$('auto').onchange = () => { choix = $('auto').checked ? {} : ranger(); change(); };
$('cat').onclick = () => choisir('cat');
$('style').onclick = () => choisir('style');
$('form').addEventListener('input', e => { if (e.target.id !== 'auto') change(); });
$('form').onsubmit = e => e.preventDefault();
const hauteur = () => { const t = $('ins'); t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 4 + 'px'; };
$('ins').oninput = hauteur;
$('nom').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('ing').focus(); } };
function ajouterSaisie() {
  const t = saisie();
  if (!t) { if ($('qte').value.trim()) bulle('Écris d’abord le nom de l’ingrédient.'); }
  else if (unite && !uniteAuto && !$('qte').value.trim() && !separer(t, langue).quantite) { bulle(`Écris la quantité en ${unite}, ou touche « ${UNITES[langue].piece} ».`); $('qte').focus(); return; }
  else { ajouterLigne(t); $('ing').value = $('qte').value = ''; montrerUnites(''); change(); }
  $('ing').focus();
  $('ing').scrollIntoView({ block: 'center' });
}
// Entrée : du nom à la quantité, puis de la quantité à l'ajout.
$('ing').onkeydown = e => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const t = $('ing').value.trim();
  if (t && !separer(t, langue).quantite) versQuantite(); else ajouterSaisie();
};
// Clavier ouvert : les unités restent visibles sous la quantité.
$('qte').onfocus = () => { if (uniteAuto && !$('qte').value) montrerUnites(uniteHabituelle($('ing').value, langue)); setTimeout(() => $('unites').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 350); };
$('qte').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ajouterSaisie(); } };
$('ajoute').onclick = ajouterSaisie;
$('ings').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
// Un ingrédient long prend toute la largeur, ses boutons passent dessous.
$('ings').addEventListener('input', e => e.target.closest('li').classList.toggle('long', e.target.value.length > 17));
$('ings').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.classList.contains('fac')) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  else b.parentNode.remove();
  change();
};

// ---------- ingrédients déjà notés
/** Propositions sous la case : elles suivent ce qui est tapé. */
let devine = { cle: null, l: [] };
/** Ingrédients qui vont avec le nom de la recette ; recalculé seulement quand le nom change. */
function pourCePlat() {
  const cle = langue + '|' + $('nom').value;
  if (devine.cle !== cle) devine = { cle, l: deviner($('nom').value, langue, recettes, edite?.id) };
  return devine.l;
}
function idees() {
  const plat = pourCePlat(), tape = separer($('ing').value, langue).nom, mis = lignes();
  // Case vide : les idées du plat, ou tes ingrédients si le plat n'est pas reconnu. En tapant : tout ce qui correspond.
  let l = proposer(tape ? reserve(plat, connus, langue) : plat.map((nom, i) => ({ nom, l: langue, n: 999 - i })), $('ing').value, langue, mis);
  const recette = !tape && l.length > 0;
  if (!tape && !l.length) l = proposer(connus, '', langue, mis);
  l = l.slice(0, 14);
  $('ideesT').hidden = $('idees').hidden = !l.length;
  $('ideesT').textContent = tape ? 'Propositions' : recette ? 'Idées pour cette recette' : 'Déjà utilisés';
  const x = $('idees').textContent;
  $('idees').innerHTML = l.map(x => `<button type="button">${esc(x.nom)}</button>`).join('');
  if ($('idees').textContent !== x) $('idees').scrollLeft = 0;
  $('ouvreGarde').hidden = !connus.some(x => x.l === langue);
}
$('idees').onpointerdown = e => e.preventDefault();           // garde le clavier ouvert
$('idees').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { quantite } = separer($('ing').value, langue), i = $('ing');
  if (quantite) { i.value = joindre(quantite, b.textContent, langue); ajouterSaisie(); return; }
  i.value = b.textContent;
  versQuantite();
  change();
};
let pris = new Set(), tri = false;
function dessinerGarde() {
  const l = connus.filter(x => x.l === langue), deja = new Set(lignes().map(t => cleNom(separer(t, langue).nom)));
  $('gardeListe').innerHTML = FAMILLES.map(([k, n]) => {
    const f = l.filter(x => famille(x.nom) === k && (tri || !deja.has(cleNom(x.nom)))).sort((a, b) => a.nom.localeCompare(b.nom, langue));
    return f.length ? `<h3>${n}</h3><div class="jetons ${tri ? 'tri' : ''}">${f.map(x => `<button data-n="${esc(x.nom)}" ${tri ? `aria-label="Oublier ${esc(x.nom)}"` : `aria-pressed="${pris.has(x.nom)}"`}>${esc(x.nom)}</button>`).join('')}</div>` : '';
  }).join('') || `<p>${l.length ? 'Tout est déjà dans la recette.' : 'La liste est vide. Elle se remplit avec tes recettes.'}</p>`;
  $('gardeOui').hidden = tri; $('gardeOui').disabled = !pris.size;
  $('gardeOui').textContent = pris.size > 1 ? `Ajouter ${pris.size} ingrédients` : 'Ajouter';
  $('gardeTri').textContent = tri ? 'Terminé' : 'Nettoyer la liste';
}
$('ouvreGarde').onclick = () => { document.activeElement?.blur(); pris = new Set(); tri = false; dessinerGarde(); $('gardeDialog').showModal(); $('gardeListe').scrollTop = 0; };
$('gardeListe').onclick = e => {
  const b = e.target.closest('[data-n]');
  if (!b) return;
  const n = b.dataset.n, y = $('gardeListe').scrollTop;
  if (tri) { connus = connus.filter(x => x.l !== langue || x.nom !== n); garder(); idees(); }
  else pris.has(n) ? pris.delete(n) : pris.add(n);
  dessinerGarde(); $('gardeListe').scrollTop = y;
};
$('gardeTri').onclick = () => { tri = !tri; pris = new Set(); dessinerGarde(); };
$('gardeFerme').onclick = () => $('gardeDialog').close();
$('gardeOui').onclick = () => { pris.forEach(n => ajouterLigne(n)); $('gardeDialog').close(); change(); bulle('Touche un ingrédient pour ajouter sa quantité.'); };
// Une ligne sans quantité : le curseur se met devant le nom.
$('ings').addEventListener('focusin', e => { const i = e.target; if (i.tagName === 'INPUT' && !separer(i.value, langue).quantite) setTimeout(() => i.setSelectionRange(0, 0)); });
// « 150 g » écrit devant « farine » devient « 150 g de farine ».
$('ings').addEventListener('focusout', e => { const i = e.target; if (i.tagName === 'INPUT') { i.value = lier(i.value); change(); } });
$('ouvreIns').onclick = () => { $('ouvreIns').hidden = true; $('insBloc').hidden = false; $('ins').focus(); };
$('enregistre').onclick = () => {
  const e = etat();
  if (!e.nom) { bulle('Donne d’abord un nom à la recette.'); $('nom').focus(); return; }
  const r = { ...(edite || { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), cree: Date.now() }), ...e, ...ranger() };
  const avant = recettes, connusAvant = structuredClone(connus);
  retenir(connus, edite && edite.langue === langue ? e.ingredients.filter(t => !edite.ingredients.includes(t)) : e.ingredients, langue);
  recettes = edite ? recettes.map(x => x.id === r.id ? r : x) : [...recettes, r];
  if (!garder()) { recettes = avant; connus = connusAvant; return; }
  document.activeElement?.blur();
  if (!edite) { mem.set('brouillon', null); mem.set('langue', langue); $('cherche').value = ''; filtre = null; }
  // On arrive sur la recette, dans le livre de sa langue.
  const seule = edite && !pile.includes('livre');   // ouverte depuis la recherche
  livre = r.langue; courante = r;
  if (filtre && r[axe] !== filtre) filtre = null;
  pile.length = 0; pile.push('accueil', ...(seule ? [] : ['livre']));
  dessinerAccueil(); dessiner();
  aller('fiche'); remplir();
  bulle(`Rangée dans le livre ${LIVRES[r.langue].nom}, ${dit(r.cat, r.langue)}.`);
  // L'autorisation est demandée une fois que l'app sert vraiment à quelque chose.
  if (maj && !maj.notif && !mem.get('notif')) { mem.set('notif', 1); Natif.askNotifications(); }
};
function quitterSaisie() {
  if (edite && JSON.stringify(etat()) !== depart) { demander('Abandonner les modifications ?', 'La recette restera comme avant.', 'Continuer à modifier', 'Abandonner', () => { }); $('qNon').onclick = () => { $('question').close(); reculer(); }; return; }
  if (!edite && mem.get('brouillon')) bulle('Brouillon gardé. Touche + pour le reprendre.', null);
  document.activeElement?.blur();
  reculer();
}

// ---------- dictée
let cible = null, partiel = '';
for (const b of document.querySelectorAll('[data-micro]')) b.onclick = () => {
  cible = b.dataset.micro; partiel = '';
  document.activeElement?.blur();
  const m = MICRO[langue].find(x => x[0] === cible);
  $('micTitre').textContent = `${CONSIGNES[cible]} en ${{ fr: 'français', pt: 'portugais', en: 'anglais' }[langue]}`;
  $('micAide').textContent = cible === 'ins' ? 'Fais une pause entre deux étapes : chaque phrase devient une ligne.' : `Par exemple : ${m[2]}.`;
  $('micTexte').textContent = ''; $('onde').style.setProperty('--n', 0);
  $('micDialog').showModal();
  Natif.listen(PARLE[langue].code);
};
/** Range une phrase dictée au bon endroit. */
function noter(t) {
  t = t.trim();
  if (!t) return;
  if (cible === 'nom') $('nom').value = majuscule(t);
  else if (cible === 'ing') { ingredients(t, langue).forEach(x => ajouterLigne(x)); }
  else { $('ins').value = [$('ins').value.trim(), majuscule(t)].filter(Boolean).join('\n'); hauteur(); }
  change();
}
function finMicro() {
  if (!cible) return;
  noter(partiel); partiel = '';
  cible = null;
  $('micDialog').close();
  Natif.stopListening();
}
$('micFin').onclick = finMicro;
function voix(genre, t) {
  if (!cible) return;
  if (genre === 'level') $('onde').style.setProperty('--n', t);
  else if (genre === 'partial') { partiel = t; $('micTexte').textContent = t; }
  else if (genre === 'final') {
    partiel = '';
    noter(t);
    if (cible === 'nom' && t) { finMicro(); return; }
    if (t) $('micTexte').textContent = cible === 'ing' ? 'Noté : ' + ingredients(t, langue).join(', ') : 'Noté : ' + t;
  } else if (genre === 'end') finMicro();
  else if (genre === 'error' || genre === 'blocked') {
    noter(partiel); partiel = ''; cible = null; $('micDialog').close();
    if (genre === 'blocked') demander('Le micro est bloqué', 'Dans les réglages d’Android, ouvre « Autorisations », puis autorise le micro.', 'Ouvrir les réglages', 'Plus tard', () => Natif.openDetails());
    else bulle(t);
  }
}

// ---------- ajouter une recette : écrire, lien ou photo
function menu() {
  const b = mem.get('brouillon');
  $('mMainT').textContent = b ? 'Reprendre le brouillon' : 'Écrire ou dicter';
  $('mMainS').textContent = b ? b.nom || 'Recette sans nom' : 'Ingrédient par ingrédient';
  $('menuDialog').showModal();
}
/** Une recette lue remplace le brouillon : on demande d'abord s'il y en a un. */
function siLibre(action) {
  if ($('menuDialog').open) $('menuDialog').close();
  const b = mem.get('brouillon');
  if (!b) action();
  else demander('Remplacer le brouillon ?', `« ${b.nom || 'Recette sans nom'} » n’est pas encore enregistrée. Elle sera effacée.`, 'Garder le brouillon', 'Remplacer', () => saisir(null)), $('qNon').onclick = () => { $('question').close(); mem.set('brouillon', null); action(); };
}
$('mMain').onclick = () => { $('menuDialog').close(); saisir(null); };
$('mLien').onclick = () => siLibre(() => ouvrirLien(''));
$('mVideo').onclick = () => siLibre(() => Natif.pickVideo());
$('mPhoto').onclick = () => siLibre(() => Natif.takePhoto());
$('mImage').onclick = () => siLibre(() => Natif.pickPhoto());

const LIEN_VIDEO = /https:\/\/(?:[\w-]+\.)*(?:tiktok|instagram)\.com\/[^\s"'<>]+/i;
let lienEnCours = '';
function ouvrirLien(url) {
  lienEnCours = '';
  $('lienTitre').textContent = 'Lien de la vidéo';
  $('lienAide').textContent = 'Dans TikTok ou Instagram, touche Partager, puis Copier le lien.';
  $('lien').value = url; $('lienTexte').value = ''; $('lienTexte').hidden = $('lienSans').hidden = true; $('lienSaisie').hidden = false;
  $('lienDialog').showModal();
}
$('lienColle').onclick = () => { const t = Natif.clipboard() || '', m = t.match(LIEN_VIDEO); if (m) { $('lien').value = m[0]; lireLien(); } else bulleDans('Aucun lien TikTok ou Instagram n’a été copié.'); };
const bulleDans = t => { $('lienAide').textContent = t; };
function attendre(t, pc = -1) { $('attenteTitre').textContent = t; $('attenteBarre').hidden = pc < 0; $('attenteBarre').value = Math.max(0, pc); if ($('attenteDialog').open) return; $('attenteFleur').innerHTML = fleur('#5A2142'); if (!$('attenteDialog').open) $('attenteDialog').showModal(); }
$('attenteNon').onclick = () => { ia = null; Natif.cancelRead(); $('attenteDialog').close(); };
function lireLien() {
  const m = $('lien').value.trim().replace(/^(?!https?:)(?=\S+\.\w)/i, 'https://').replace(/^http:/i, 'https:').match(LIEN_VIDEO);
  if (!m) { bulleDans('Ce n’est pas un lien TikTok ou Instagram.'); $('lien').focus(); return; }
  if ($('lienDialog').open) $('lienDialog').close();
  attendre('Lecture de la vidéo…');
  Natif.readLink(m[0]);
}
$('lien').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); lireLien(); } };
$('lienOui').onclick = () => {
  if ($('lienTexte').hidden) { lireLien(); return; }
  const t = $('lienTexte').value.trim();
  if (!t) { $('lienTexte').focus(); return; }
  $('lienDialog').close();
  if (!rediger(t, '', lienEnCours, '')) remplirDepuis(lireRecette(t, langueParDefaut()), lienEnCours);
};
$('lienSans').onclick = () => { $('lienDialog').close(); remplirDepuis({ langue: langueParDefaut(), nom: '', ingredients: [], instructions: '' }, lienEnCours); };
const langueParDefaut = () => pile.includes('livre') ? livre : mem.get('langue') || 'fr';
/** L'IA du téléphone rédige, l'app vérifie. Sans IA, la méthode de l'app suffit. */
let ia = null, numeroIA = 0;
function rediger(description, paroles, url, note) {
  const secours = assembler(description, paroles, langueParDefaut());
  const long = aPreparation(description, paroles, secours);
  if (!secours.ingredients.length && !secours.instructions && !(paroles && long)) return false;
  // Rien à comprendre de plus qu'une liste d'ingrédients : la réponse est immédiate.
  if (!long) { remplirDepuis(secours, url, note); return true; }
  ia = { id: ++numeroIA, secours, url, note, source: `${description}\n${paroles}` };
  attendre(IA.lire().etat === 'prete' ? 'L’IA lit la recette…' : 'J’écris la recette au propre…');
  Natif.write(ia.id, consigneIA(description, paroles, secours.langue, listeEcrite(secours) ? secours.ingredients : []));
  return true;
}
/** Ouvre la saisie déjà remplie, pour vérifier avant d'enregistrer. */
function remplirDepuis(r, url, note = '') {
  saisir(null, { ...r, choix: {}, source: url || '' });
  change();
  const n = r.ingredients.length, e = r.instructions ? r.instructions.split('\n').length : 0;
  bulle(note + (n || e ? `Trouvé : ${n} ingrédient${n > 1 ? 's' : ''}${e ? ` et ${e} étape${e > 1 ? 's' : ''}` : ''}. Vérifie avant d’enregistrer.` : 'Écris la recette ici.'));
}
/** La vidéo ne contient pas de recette : on le dit, et on laisse la main. */
function pasDeRecette(url) {
  if (!url) { bulle('Je n’ai pas trouvé de recette dans cette vidéo.'); return; }
  ouvrirLien(url); lienEnCours = url;
  $('lienTitre').textContent = 'Pas de recette trouvée';
  $('lienAide').textContent = 'Personne n’explique de recette dans cette vidéo. Tu peux coller le texte ici, ou garder juste le lien.';
  $('lienSaisie').hidden = true; $('lienTexte').hidden = $('lienSans').hidden = false;
  $('lienTexte').value = '';
}
/** Réponses du téléphone : description de la vidéo ou texte de la photo. */
function recu(quoi, d) {
  if (quoi === 'etat') { if ($('attenteDialog').open) attendre(d.t, d.p); return; }
  if (quoi === 'ia') {
    if (!ia || ia.id !== d.id) return;
    const { secours, url, note, source } = ia;
    ia = null;
    $('attenteDialog').close();
    const v = d.texte && verifierIA(d.texte, secours, source, secours.langue);
    if (v?.aucune || (!v && !secours.ingredients.length && !secours.instructions)) { pasDeRecette(url); return; }
    remplirDepuis(v || secours, url, note);
    if (proposerIA()) installerIA();
    return;
  }
  if (quoi === 'modele') {
    if ($('attenteDialog').open) $('attenteDialog').close();
    demander('Quelqu’un parle dans la vidéo', `Pour comprendre les paroles, l’app doit télécharger un module de ${d.mo} Mo, une seule fois. Mieux vaut être en wifi.`, 'Télécharger', 'Continuer sans les paroles', () => { attendre('Téléchargement…', 0); Natif.speechModel(true); });
    $('qNon').onclick = () => { $('question').close(); attendre('J’écris la recette au propre…'); Natif.speechModel(false); };
    return;
  }
  if ($('attenteDialog').open) $('attenteDialog').close();
  if (quoi === 'lien') {
    const note = { musique: 'Personne ne parle dans la vidéo. ', erreur: 'Le son n’a pas pu être lu. ' }[d.etat] || '';
    if (rediger(d.texte, d.paroles || '', d.url, note)) return;
    if (!d.url) {
      if (d.paroles) remplirDepuis({ langue: langueDe(d.paroles, langueParDefaut()), nom: '', ingredients: [], instructions: '' }, '', 'Je n’ai pas reconnu de recette dans les paroles. ');
      else bulle(note + (d.etat === 'refus' ? '' : 'Aucune recette trouvée.'));
      return;
    }
    lienEnCours = d.url;
    ouvrirLien(d.url); lienEnCours = d.url;
    $('lienTitre').textContent = d.texte ? 'Pas de recette dans la description' : 'Description introuvable';
    const insta = /instagram/i.test(d.url);
    $('lienAide').textContent = (insta ? 'Instagram ne laisse pas l’app écouter la vidéo. Enregistre-la sur ton téléphone, puis choisis « Vidéo du téléphone ».' : d.texte ? 'La recette est peut-être écrite à l’image ou en commentaire.' : 'La vidéo est peut-être privée, ou internet est coupé.') + ' Tu peux aussi coller le texte ici, ou garder juste le lien.';
    $('lienSaisie').hidden = true; $('lienTexte').hidden = $('lienSans').hidden = false;
    $('lienTexte').value = d.texte || '';
    return;
  }
  const l = trierLignes(d.lignes || []);
  if (!l.length) { bulle(d.ok === false ? 'La photo n’a pas pu être lue. Réessaie.' : 'Aucun texte trouvé. Reprends la photo de plus près, bien éclairée.'); return; }
  const r = lireRecette(l.map(x => x.t).join('\n'), langueParDefaut(), l);
  // Rien de reconnu : le texte est gardé tel quel plutôt que perdu.
  if (!r.ingredients.length && !r.instructions) r.instructions = l.map(x => x.t).join('\n');
  remplirDepuis(r, '');
}
/** Remet les lignes d'une photo dans l'ordre : de haut en bas, et rapproche ce qui est sur la même ligne (« Farine … 200 g »). */
function trierLignes(l) {
  const rangs = [];
  for (const x of l.filter(x => x.t.trim()).sort((a, b) => a.y - b.y)) {
    const r = rangs.find(r => Math.abs(r.y + r.h / 2 - x.y - x.h / 2) < Math.min(r.h, x.h) * .5);
    if (r && r.bouts.every(b => x.x >= b.x + b.l - x.h || x.x + x.l <= b.x + x.h)) r.bouts.push(x); else rangs.push({ y: x.y, h: x.h, bouts: [x] });
  }
  // Deux colonnes : plusieurs rangs ont deux longs morceaux côte à côte. On lit alors la gauche, puis la droite.
  const doubles = rangs.filter(r => r.bouts.length > 1 && r.bouts.every(b => b.t.split(' ').length > 2));
  if (doubles.length >= 3) {
    const milieu = doubles.map(r => Math.max(...r.bouts.map(b => b.x))).sort((a, b) => a - b)[0] - 1;
    const large = x => x.x < milieu && x.x + x.l > milieu * 1.15, haut = doubles[0].y, tri = l.filter(x => x.t.trim()).sort((a, b) => a.y - b.y);
    return [...tri.filter(x => large(x) && x.y < haut), ...tri.filter(x => x.x < milieu && !(large(x) && x.y < haut)), ...tri.filter(x => x.x >= milieu)].map(x => ({ t: x.t, h: x.h }));
  }
  return rangs.map(r => ({ t: r.bouts.sort((a, b) => a.x - b.x).map(b => b.t).join(' '), h: Math.max(...r.bouts.map(b => b.h)) }));
}
/** « Partager » vers Jess Recipes depuis une autre app. */
function partage(t) {
  if (cible) finMicro();
  for (const d of document.querySelectorAll('dialog[open]')) if (d.id !== 'majDialog') d.close();
  if (ici() === 'saisie' && edite) { bulle('Termine d’abord la recette ouverte, puis partage à nouveau.'); return; }
  if (ici() === 'saisie') reculer();
  siLibre(() => { const m = t.match(LIEN_VIDEO); if (m) { ouvrirLien(m[0]); lireLien(); } else remplirDepuis(lireRecette(t, langueParDefaut()), ''); });
}

// ---------- l'IA qui comprend les recettes
const IA = { taille: '2,6 Go', lire() { return JSON.parse(Natif.brain()); } };
function installerIA() {
  demander('Installer l’IA des recettes ?', `Elle comprend le sens de ce qui est dit et fait beaucoup moins d’erreurs. Elle pèse ${IA.taille}, se télécharge une seule fois en wifi, et travaille ensuite sur ton téléphone, sans internet.`, 'Installer', 'Plus tard', () => { Natif.brainDownload(); bulle('Le téléchargement commence. Tu peux continuer à utiliser l’app.'); if (ici() === 'reglages') suivreIA(); });
}
/** Montre l'état de l'IA tant qu'on regarde les réglages. */
function suivreIA() {
  if (ici() !== 'reglages') return;
  const d = IA.lire(), e = d.etat, cours = ['attente', 'telecharge', 'verifie'].includes(e);
  $('iaTexte').textContent = { prete: 'Installée. Elle lit les vidéos et rédige les recettes, sur ton téléphone.', impossible: 'Ce téléphone n’a pas assez de mémoire pour elle. L’app range les recettes avec sa méthode habituelle.', attente: 'En attente du wifi…', telecharge: `Téléchargement : ${d.p} %`, verifie: 'Vérification du fichier…' }[e] || `${d.erreur ? d.erreur + ' ' : ''}Elle comprend le sens des vidéos et évite les erreurs. ${IA.taille}, une seule fois, en wifi.`;
  $('iaBarre').hidden = e !== 'telecharge'; $('iaBarre').value = d.p || 0;
  $('iaBouton').hidden = e === 'impossible' || e === 'verifie';
  $('iaBouton').textContent = e === 'prete' ? 'Supprimer l’IA' : cours ? 'Annuler le téléchargement' : 'Installer l’IA';
  $('iaBouton').onclick = () => { if (e === 'absente') installerIA(); else demander(e === 'prete' ? 'Supprimer l’IA ?' : 'Annuler le téléchargement ?', e === 'prete' ? `Tu récupères ${IA.taille}. Tes recettes restent.` : 'Il faudra recommencer depuis le début.', 'Garder', e === 'prete' ? 'Supprimer' : 'Annuler', () => { }), $('qNon').onclick = () => { $('question').close(); Natif.brainRemove(); setTimeout(suivreIA, 300); }; };
  clearTimeout(suivreIA.t);
  if (cours) suivreIA.t = setTimeout(suivreIA, 1500);
}
/** Proposée une seule fois, à la première recette lue dans une vidéo. */
function proposerIA() { if (!mem.get('iaVue') && IA.lire().etat === 'absente') { mem.set('iaVue', 1); return true; } return false; }

// ---------- mises à jour
let maj = null;
function plusTard() { Natif.updateLater(); if ($('majDialog').open) $('majDialog').close(); }
function dessinerMaj() {
  const u = maj, dispo = u.result === 'available';
  $('majTexte').textContent = `Tu as la version ${u.version}. ` + (u.checking ? 'Vérification…' : dispo ? `La version ${u.next} est prête.` : u.result === 'uptodate' ? 'C’est la plus récente.' : u.result === 'unavailable' ? u.reason : '');
  $('majBouton').textContent = dispo ? 'Mettre à jour' : 'Vérifier les mises à jour';
  $('majBouton').disabled = u.checking;
  $('notifBloc').hidden = u.notif;
  const d = $('majDialog'), voir = u.announce || u.running || u.needPermission || u.error;
  if (!voir) { if (d.open) d.close(); return; }
  $('majTitre').textContent = u.error ? 'La mise à jour n’a pas abouti' : u.running ? 'Mise à jour en cours' : u.needPermission ? 'Une autorisation, une seule fois' : `La version ${u.next} est arrivée`;
  $('majDetail').textContent = u.error || (u.running ? u.message : u.needPermission ? 'Android doit autoriser Jess Recipes à installer ses mises à jour. Active l’interrupteur, puis reviens ici : la suite se fait toute seule.' : 'L’app la télécharge et l’installe. Tes recettes ne bougent pas.');
  $('majBarre').hidden = !u.running; $('majBarre').value = u.progress || 0;
  $('majActions').hidden = u.running;
  $('majOui').textContent = u.error ? 'Réessayer' : u.needPermission ? 'Ouvrir l’autorisation' : 'Mettre à jour';
  $('majOui').onclick = () => u.needPermission && !u.error ? Natif.allowInstall() : Natif.installUpdate();
  if (!d.open && !cible && (u.running || !document.querySelector('dialog[open]'))) d.showModal();
}
$('majNon').onclick = plusTard;
$('majBouton').onclick = () => maj?.result === 'available' ? Natif.installUpdate() : Natif.checkUpdate();
$('notifBouton').onclick = () => Natif.openNotifications();

const app = {
  insets(h, b) { document.documentElement.style.setProperty('--haut', h + 'px'); document.documentElement.style.setProperty('--bas', b + 'px'); },
  update(u) { maj = u; dessinerMaj(); },
  voice: voix,
  recu, partage,
  lecture(q) { for (const d of document.querySelectorAll('dialog[open]')) if (!['majDialog', 'question'].includes(d.id)) d.close(); attendre(q === 'video' ? 'J’écoute s’il y a des paroles…' : 'Lecture de la photo…'); },
  back: retour,
};
dessinerAccueil();
montrer();
Natif.ready();
