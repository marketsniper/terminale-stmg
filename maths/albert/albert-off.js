/* ===== Maths · Objectif Albert School : les tests d'entraînement de l'école (socle) =====
   L'école publie une page d'entraînement (source « entrainement » de albert-donnees.js) avec deux modes, chacun
   tiré dans une banque de 40 questions : 30 questions corrigées tout de suite, ou 20 questions en 20 minutes.
   Ici : les mêmes règles, les mêmes thèmes et les mêmes 80 types de questions, avec d'autres nombres et d'autres
   mots. Les énoncés de l'école lui appartiennent et cette app est publique : ne jamais les recopier.

   Ce fichier : réglages, outils partagés, dessins et tirage. Les 80 questions sont dans albert-off-*.js :
   OFF.ajouter(n, {theme, saisie, lecon, gen(R)}), n étant le rang de la question dans la banque de l'école
   (1 à 40 : entraînement ; 41 à 80 : test blanc ; la difficulté augmente avec n).
   gen(R) rend :
     q, a, choix   l'énoncé, la bonne réponse, les quatre choix ;
     s             la réponse sans unité pour la case à remplir (« 28 » pour « 28 cm »), si besoin ;
     aide          quatre étapes (OFF.etapes), chacune un texte ou [texte, dessin] : ce qui guide PENDANT la recherche ;
     expl          la solution complète, une étape par ligne ;
     fig           son dessin ; sans lui, le dernier dessin des étapes 3 et 4 (à donner si celui-ci cache un « ? ») ;
     erreurs       [[mauvais choix, d'où vient cette réponse], …] : affiché après une erreur.
   R est toujours le hasard à graine de core/base.js : une graine redonne exactement le même test (reprise, correction).

   Demande d'Ilan du 29/12/2026 : une aide pendant la recherche, et comprendre par un exemple concret, jamais par
   une règle écrite avec des lettres. L'étape 2 est donc toujours un exemple entièrement fait.

   Une IIFE, rien au premier niveau. Exporte window.ALBERT_OFF. */
(function(){
'use strict';

const OFF = window.ALBERT_OFF = {
  seuil: 70,                              // % de bonnes réponses à partir duquel la page de l'école dit « prêt »
  minTheme: 3,                            // un thème n'est jugé « à travailler » qu'à partir de 3 questions
  themes: [
    {id: 'nombres',      nom: 'Nombres et suites'},
    {id: 'taux',         nom: 'Pourcentages et taux'},
    {id: 'algebre',      nom: 'Algèbre et fonctions'},
    {id: 'denombrement', nom: 'Dénombrement'},
    {id: 'proba',        nom: 'Probabilités'},
    {id: 'geometrie',    nom: 'Géométrie'},
    {id: 'logique',      nom: 'Logique et estimation'}
  ],
  modes: {
    e: {nom: 'Questions d\'entraînement', n: 30, min: 0,
        quotas: {nombres: 4, taux: 4, algebre: 4, denombrement: 4, proba: 8, geometrie: 3, logique: 3}},
    t: {nom: 'Test blanc de l\'école', n: 20, min: 20,
        quotas: {nombres: 3, taux: 3, algebre: 3, denombrement: 3, proba: 4, geometrie: 2, logique: 2}}
  },
  etapes: ['Ce qu\'on te demande', 'Un exemple déjà fait', 'À toi : le départ', 'Presque au bout'],
  q: {}
};

/* ---------- outils partagés par les fichiers de questions ---------- */
/* Même normalisation que normStr() (core/pedagogie.js) : deux choix égaux pour elle sont interdits. */
function norm(s){ return String(s).trim().toLowerCase().replace(/[−‐‑‒–—―﹣－]/g, '-').replace(/\s+/g, '').replace(/,/g, '.').replace(/[€%]/g, ''); }
/* Nombre au format français : virgule, espace fine insécable entre les milliers, vrai signe moins. d : décimales au plus. */
function nb(x, d){
  const f = Math.pow(10, d == null ? 2 : d), n = Math.round(x * f) / f, neg = n < 0;
  const p = String(Math.abs(n)).split('.');
  return (neg ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F') + (p[1] ? ',' + p[1] : '');
}
function pgcd(a, b){ a = Math.abs(a); b = Math.abs(b); while (b){ const t = a % b; a = b; b = t; } return a || 1; }
/* Fraction irréductible « 5/12 » (entier si le dénominateur vaut 1). */
function fr(n, d){
  if (d < 0){ n = -n; d = -d; }
  const g = pgcd(n, d); n /= g; d /= g;
  return (n < 0 ? '−' : '') + nb(Math.abs(n)) + (d === 1 ? '' : '/' + nb(d));
}
/* « 10/24 = 5/12 », ou « 5/12 » si la fraction est déjà irréductible. */
function frEgal(n, d){ const s = nb(n) + '/' + nb(d), r = fr(n, d); return s === r ? s : s + ' = ' + r; }
const EXPOSANTS = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', x: 'ˣ', n: 'ⁿ'};
/* Exposant : sup(12) = « ¹² », sup('x') = « ˣ ». */
const sup = n => String(n).split('').map(c => EXPOSANTS[c] || c).join('');
/* « 1 paire », « 3 paires ». */
const pl = (n, s, p) => nb(n) + ' ' + (Math.abs(n) >= 2 ? p : s);
/* « a, b et c ». */
const liste = t => t.length < 2 ? String(t[0] == null ? '' : t[0]) : t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1];
/* Une étape par ligne. */
const lignes = (...t) => t.filter(Boolean).join('\n');
/* Quatre choix distincts : la bonne réponse, les erreurs typiques dans l'ordre, puis voisin(k) pour compléter. */
function qcm(bonne, autres, voisin){
  const vus = new Set([norm(bonne)]), ch = [String(bonne)];
  const ajouter = c => { if (ch.length < 4 && c != null && c !== '' && !vus.has(norm(c))){ vus.add(norm(c)); ch.push(String(c)); } };
  autres.forEach(ajouter);
  for (let k = 1; ch.length < 4 && voisin && k < 60; k++) ajouter(voisin(k));
  return ch;
}
/* Voisins d'un entier positif : +1, −1, +2, −2… (avec une unité facultative). */
const voisins = (v, unite, pas) => k => { const x = v + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (pas || 1); return x > 0 ? nb(x) + (unite || '') : null; };
OFF.outils = {norm, nb, pgcd, fr, frEgal, sup, pl, liste, lignes, qcm, voisins};

/* ---------- dessins de l'aide ----------
   Un dessin montre les vrais nombres. alt : ce que dit le dessin, en une phrase (lecteurs d'écran).
   Marques possibles sur un élément : 'ok' (ce qui compte), 'gris' (ce qu'on écarte), '' (normal).
   Un dessin mal rempli porte data-defaut : le banc le refuse. Styles : css/3-vues.css, « Tests de l'école ». */
const h = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = x => Math.round(x * 10) / 10;
const cls = c => c ? ' f-' + c : '';
const LETTRE = 7.4;                       // largeur moyenne d'un caractère à 13 px
const defaut = d => d ? ' data-defaut="' + h(d) + '"' : '';
const svg = (alt, l, ht, corps, d) => '<svg class="off-fig" viewBox="0 0 ' + r1(l) + ' ' + r1(ht) + '" style="max-width:' + r1(l) + 'px" role="img" aria-label="' + h(alt) + '"' + defaut(d) + '>' + corps + '</svg>';

/* Arbre pondéré, un ou deux étages. branches : [{n: 'bleu', p: '3/9', m: 'ok', suite: [{n, p, m}, …]}, …].
   n : ce qui arrive (mot court) ; p : la probabilité écrite sur la branche. */
function arbre(alt, branches){
  const TRAIT = 80, PAS = 40, maxi = t => Math.max.apply(null, t.map(x => String(x.n).length)) * LETTRE;
  const subs = branches.reduce((t, b) => t.concat(b.suite || []), []), n = branches.reduce((s, b) => s + (b.suite ? b.suite.length : 1), 0);
  const x1 = 6 + TRAIT, d2 = x1 + 8 + maxi(branches) + 8, x2 = d2 + TRAIT, ht = n * PAS + 4;
  const l = subs.length ? x2 + 8 + maxi(subs) + 10 : x1 + 8 + maxi(branches) + 10;      // + 10 : « commune » est plus large que la moyenne
  let y = 2 + PAS / 2, s = '';
  const trait = (xa, ya, xb, yb, b) => '<path class="f-l' + cls(b.m) + '" d="M' + r1(xa) + ' ' + r1(ya) + 'L' + r1(xb) + ' ' + r1(yb) + '"/>' +
    '<text class="f-t f-p' + cls(b.m) + '" text-anchor="middle" x="' + r1(xa + (xb - xa) * .56) + '" y="' + r1(ya + (yb - ya) * .56 + 4) + '">' + h(b.p) + '</text>' +
    '<text class="f-t' + cls(b.m) + '" x="' + r1(xb + 8) + '" y="' + r1(yb + 4.5) + '">' + h(b.n) + '</text>';
  branches.forEach(b => {
    if (!b.suite){ s += trait(6, ht / 2, x1, y, b); y += PAS; return; }
    const y1 = y + (b.suite.length - 1) * PAS / 2;
    s += trait(6, ht / 2, x1, y1, b);
    b.suite.forEach(c => { s += trait(d2, y1, x2, y, c); y += PAS; });
  });
  return svg(alt, l, ht, s, l > 380 ? 'arbre trop large' : '');
}
/* Tableau. t : lignes de cases, chaque case un texte ou [texte, marque]. Première ligne et première colonne en titre
   (o.tete === false ou o.cote === false pour les enlever). */
function tableau(alt, t, o){
  const c = o || {};
  const cel = (x, i, j) => {
    const v = Array.isArray(x) ? x : [x, ''], haut = i === 0 && c.tete !== false, titre = haut || (j === 0 && c.cote !== false), b = titre ? 'th' : 'td';
    return '<' + b + (titre ? ' scope="' + (haut ? 'col' : 'row') + '"' : '') + (v[1] ? ' class="f-' + v[1] + '"' : '') + '>' + h(v[0]) + '</' + b + '>';
  };
  return '<div class="off-tab"' + defaut(t.some(l => l.length !== t[0].length) ? 'lignes de longueurs différentes' : '') + '><table aria-label="' + h(alt) + '"><tbody>' +
    t.map((l, i) => '<tr>' + l.map((x, j) => cel(x, i, j)).join('') + '</tr>').join('') + '</tbody></table></div>';
}
/* Cases à remplir, une par choix à faire. t : [[valeur, légende, marque], …] ; op : signe entre les cases (« × »).
   Dès qu'une case a une légende, toutes en ont une, même vide : elles restent alignées. */
const cases = (alt, t, op) => '<div class="off-cases" role="img" aria-label="' + h(alt) + '">' + t.map((x, i) => (i && op ? '<i>' + h(op) + '</i>' : '') +
  '<span class="off-case' + cls(x[2]) + '"><b>' + h(x[0]) + '</b>' + (t.some(y => y[1]) ? '<small>' + h(x[1] || '') + '</small>' : '') + '</span>').join('') + '</div>';
/* Chaîne : valeur, opération, valeur, opération, valeur… « 1 000 € », « × 1,1 », « 1 100 € ».
   Une flèche et la valeur où elle mène passent ensemble à la ligne. */
const chaine = (alt, t) => '<div class="off-chaine" role="img" aria-label="' + h(alt) + '"' + defaut(t.length % 2 ? '' : 'chaîne qui ne finit pas par une valeur') + '><b>' + h(t[0]) + '</b>' +
  t.slice(1).map((x, i) => i % 2 ? '<b>' + h(x) + '</b></span>' : '<span class="off-pas"><span class="off-fl"><small>' + h(x) + '</small></span>').join('') + '</div>';
/* Barres à l'échelle. t : [[légende, [[valeur, texte, marque], …]], …]. */
function barres(alt, t){
  const max = Math.max.apply(null, t.map(l => l[1].reduce((s, x) => s + x[0], 0)));
  const serre = t.some(l => l[1].some(x => x[1] && x[0] / max * 270 < String(x[1]).length * LETTRE + 6));
  return '<div class="off-barres" role="img" aria-label="' + h(alt) + '"' + defaut(serre ? 'texte trop long pour sa barre' : '') + '>' + t.map(l => '<p><small>' + h(l[0]) + '</small><span style="width:' +
    r1(100 * l[1].reduce((s, x) => s + x[0], 0) / max) + '%">' + l[1].map(x => '<b class="' + (x[2] ? 'f-' + x[2] : '') + '" style="flex:' + x[0] + ' 1 0">' + h(x[1]) + '</b>').join('') + '</span></p>').join('') + '</div>';
}
/* Jetons à compter. t : [[combien, légende, couleur, combien sont déjà partis], …]. couleur : 'bleu', 'rouge', 'vert',
   'jaune', 'blanc' ou 'noir' si l'énoncé en nomme une ; sinon 'a' (ceux qu'on cherche), 'b' (les autres), 'c'. */
const jetons = (alt, t) => '<div class="off-jetons" role="img" aria-label="' + h(alt) + '"' + defaut(t.reduce((s, g) => s + g[0], 0) > 40 ? 'trop de jetons' : '') + '>' +
  t.map(g => '<p><span>' + Array.from({length: g[0]}, (_, i) => '<i class="j-' + (g[2] || 'a') + (i >= g[0] - (g[3] || 0) ? ' j-parti' : '') + '"></i>').join('') + '</span><small>' + h(g[1]) + '</small></p>').join('') + '</div>';
/* Dessin libre, l × ht pixels, origine en haut à gauche, y vers le bas (l ≤ 320). el :
   ['forme', [[x, y], …], marque]   contour fermé          ['ligne', [[x, y], …], marque]   trait
   ['cercle', [x, y], rayon, marque]                        ['point', [x, y], marque]
   ['texte', [x, y], texte, 'milieu' | 'debut' | 'fin', marque]   y : milieu du texte
   ['droit', sommet, pointA, pointB]   petit carré d'un angle droit
   Marques d'un trait : 'ok' (fort), 'gris' (fin), 'tirets', 'plein' (contour rempli). */
function dessin(alt, l, ht, el){
  let s = '', d = l > 320 ? 'dessin trop large' : ''; const textes = [];
  const P = p => { if (!(p[0] >= 0 && p[0] <= l && p[1] >= 0 && p[1] <= ht)) d = d || 'point hors du cadre'; return r1(p[0]) + ' ' + r1(p[1]); };
  el.forEach(e => {
    if (e[0] === 'forme') s += '<path class="f-l' + cls(e[2]) + '" d="M' + e[1].map(P).join('L') + 'Z"/>';
    else if (e[0] === 'ligne') s += '<path class="f-l' + cls(e[2]) + '" d="M' + e[1].map(P).join('L') + '"/>';
    else if (e[0] === 'cercle'){ P([e[1][0] - e[2], e[1][1] - e[2]]); P([e[1][0] + e[2], e[1][1] + e[2]]); s += '<circle class="f-l' + cls(e[3]) + '" cx="' + r1(e[1][0]) + '" cy="' + r1(e[1][1]) + '" r="' + r1(e[2]) + '"/>'; }
    else if (e[0] === 'point'){ P(e[1]); s += '<circle class="f-pt' + cls(e[2]) + '" cx="' + r1(e[1][0]) + '" cy="' + r1(e[1][1]) + '" r="3.5"/>'; }
    else if (e[0] === 'droit'){
      const v = p => { const x = p[0] - e[1][0], y = p[1] - e[1][1], n = Math.hypot(x, y) || 1; return [x / n * 9, y / n * 9]; }, a = v(e[2]), b = v(e[3]), o = e[1];
      s += '<path class="f-l f-gris" d="M' + [[o[0] + a[0], o[1] + a[1]], [o[0] + a[0] + b[0], o[1] + a[1] + b[1]], [o[0] + b[0], o[1] + b[1]]].map(P).join('L') + '"/>';
    } else if (e[0] === 'texte'){
      const larg = String(e[2]).length * LETTRE, x0 = e[1][0] - (e[3] === 'debut' ? 0 : e[3] === 'fin' ? larg : larg / 2);
      const b = [x0, e[1][1] - 7, x0 + larg, e[1][1] + 7];
      if (b[0] < -2 || b[2] > l + 2 || b[1] < -1 || b[3] > ht + 1) d = d || 'texte hors du cadre';
      if (textes.some(t => t[0] < b[2] && b[0] < t[2] && t[1] < b[3] && b[1] < t[3])) d = d || 'textes qui se chevauchent';
      textes.push(b);
      s += '<text class="f-t' + cls(e[4]) + '" text-anchor="' + (e[3] === 'debut' ? 'start' : e[3] === 'fin' ? 'end' : 'middle') + '" x="' + r1(e[1][0]) + '" y="' + r1(e[1][1] + 4.5) + '">' + h(e[2]) + '</text>';
    } else d = 'élément inconnu : ' + e[0];
  });
  return svg(alt, l, ht, s, d);
}
OFF.fig = {arbre, tableau, cases, chaine, barres, jetons, dessin};

/* ---------- la banque ---------- */
OFF.ajouter = function(n, o){
  const e = n <= 40;
  OFF.q[n] = {n: n, mode: e ? 'e' : 't', niv: e ? (n <= 15 ? 1 : n <= 34 ? 2 : 3) : (n <= 53 ? 1 : n <= 73 ? 2 : 3),
              theme: o.theme, saisie: e && !!o.saisie, lecon: o.lecon || null, gen: o.gen};
};

/* Case à remplir, règle de l'école : un entier doit être exact ; une valeur non entière peut être donnée en décimal
   ou en pourcentage, à 0,5 % près. Rend les arrondis et troncatures acceptés, ou null. */
function arrondis(a){
  const m = /^(-?[\d.]+)(?:\/([\d.]+))?$/.exec(norm(a)), v = m ? parseFloat(m[1]) / (m[2] ? parseFloat(m[2]) : 1) : NaN;
  if (!isFinite(v) || Number.isInteger(v)) return null;
  const s = new Set();
  const autour = (x, dmax, suffixe) => {
    for (let d = 0; d <= dmax; d++) [Math.floor, Math.ceil].forEach(f => {
      const y = f(x * Math.pow(10, d)) / Math.pow(10, d);
      if (Math.abs(y - x) <= .005 * Math.abs(x)) s.add(nb(y, d).replace(/\u202F/g, '') + suffixe);
    });
  };
  autour(v, 6, '');
  if (v > 0 && v < 1) autour(100 * v, 3, ' %');
  return Array.from(s);
}

/* La question n, tirée avec le hasard g. À l'entraînement, une question à case sur deux garde ses quatre choix. */
OFF.exo = function(n, g, boiteForcee){
  const Q = OFF.q[n], ex = Q.gen(g), pile = g.alea() < .5;
  const boite = Q.saisie && (boiteForcee === undefined ? pile : !!boiteForcee), a = boite ? (ex.s || ex.a) : ex.a;
  const proposes = ex.choix.map(norm), aide = (ex.aide || []).map(x => Array.isArray(x) ? {t: x[0], f: x[1] || ''} : {t: x, f: ''});
  if (aide[1]) aide[1].t = aide[1].t.replace(/^Exemple(?: :|\u00A0:) (.)/, (m, c) => c.toUpperCase());      // le titre de l'étape le dit déjà
  return {n: n, theme: Q.theme, niv: Q.niv, lecon: Q.lecon, boite: boite, q: ex.q + (boite && /\//.test(a) && !/fraction/.test(ex.q) ? ' Écris une fraction.' : ''), a: a, montre: ex.a, expl: ex.expl || '', aide: aide,
          fig: ex.fig || aide.slice(2).reduce((f, x) => x.f || f, ''),
          erreurs: (ex.erreurs || []).filter(e => norm(e[0]) !== norm(ex.a) && proposes.indexOf(norm(e[0])) >= 0),
          choix: boite ? null : g.shuffle(ex.choix), accept: boite ? arrondis(a) : null, pct: boite && /\//.test(a)};
};

/* Un test complet : au hasard dans chaque thème selon les quotas, puis du plus facile au plus difficile. */
OFF.tirer = function(mode, graine){
  const M = OFF.modes[mode], g = R.seed(graine), choisis = [];
  const banque = Object.keys(OFF.q).map(Number).filter(n => OFF.q[n].mode === mode).sort((a, b) => a - b);
  Object.keys(M.quotas).forEach(th => {
    choisis.push.apply(choisis, g.shuffle(banque.filter(n => OFF.q[n].theme === th)).slice(0, M.quotas[th]));
  });
  return choisis.sort((a, b) => a - b).map(n => OFF.exo(n, g));
};
/* Les questions ns, dans cet ordre (un thème, ou les types à refaire). */
OFF.tirerListe = function(ns, graine){
  const g = R.seed(graine);
  return ns.map(n => OFF.exo(n, g));
};
})();
