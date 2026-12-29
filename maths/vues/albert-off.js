/* ===== Maths · Objectif Albert School : les tests d'entraînement de l'école (écrans) =====
   Les deux tests que l'école met en ligne pour se préparer (source « entrainement » de albert-donnees.js), avec
   leurs règles : 30 questions corrigées une par une, puis un test blanc de 20 questions en 20 minutes. S'y ajoutent
   deux séries bâties avec les mêmes questions : un thème à la fois, et les types de questions à refaire.
   Questions, aide et dessins : window.ALBERT_OFF (albert/albert-off.js et albert/albert-off-*.js).

   Demande d'Ilan du 29/12/2026 : une aide PENDANT la recherche, et comprendre par un exemple concret.
   À l'entraînement, l'aide s'ouvre donc avant de répondre, l'exemple déjà fait tout de suite visible ; une première
   erreur dit d'où vient la réponse donnée et laisse un second essai ; la solution vient ensuite.

   État : S.albert.off = {cours: {e, t, x}, der, hist, types} (assaini par core/etat.js).
     cours  un parcours ouvert par mode : e entraînement, t test blanc, x série choisie (ns : ses questions) ;
     un parcours = {m, nom, ns, g: graine, s: somme de contrôle des énoncés, i, rep: [{d: réponse, r: résultat}], cur, deb, fin} ;
     r : 's' trouvé sans aide, 'a' avec l'aide ou au second essai, 'r' raté ;
     der    le dernier parcours terminé, pour revoir sa correction ; hist : les scores ; types : {n: dernier résultat}.
   Une IIFE, rien au premier niveau. Exporte vAlbertOff, runAlbertOff et albertOffCarte (la carte de vues/albert.js). */
(function(){
'use strict';

const OFF = window.ALBERT_OFF;
const complet = () => !!OFF && Object.keys(OFF.q).length === 80;
const etat = () => S.albert.off;                    // relu à chaque usage : migrer() peut remplacer S (import, récupération)
const fini0 = x => { const n = Number(x); return isFinite(n) ? n : 0; };       // un état importé n'injecte jamais de HTML
const horloge = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const jour = ts => { try { return new Date(ts).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}); } catch(e){ return ''; } };
const nomTheme = id => (OFF.themes.find(t => t.id === id) || {nom: ''}).nom;
const parNiveau = ns => ns.slice().sort((a, b) => OFF.q[a].niv - OFF.q[b].niv || a - b);
const aRefaire = () => parNiveau(Object.keys(etat().types).map(Number).filter(n => OFF.q[n] && etat().types[n] !== 's'));
/* Repère de la page de l'école : prêt à partir de 70 %, arrondi à la question supérieure. */
const repere = n => Math.ceil(OFF.seuil * n / 100);
const bouton = (id, txt, meta) => '<button class="btn-primary lg" type="button" id="' + id + '"><span>' + txt + '</span>' +
  (meta ? '<span class="meta num" id="' + id + '-t">' + meta + '</span>' : '') + '<span class="ic-wrap">' + ic('arrow-right', 'ic-20') + '</span></button>';

/* Un calcul court, un nombre et son unité, un signe et ce qui le suit restent ensemble en fin de ligne ;
   un long calcul se coupe avant un signe. */
const souder = s => String(s)
  .replace(/(^|[^a-zà-ÿ])((?:[\dxybkfgπ()|⁰¹²³⁴-⁹ˣ\/,√−\u202F]+ [=+−×÷] )+[\dxybkfgπ()|⁰¹²³⁴-⁹ˣ\/,√−\u202F]+)(?![a-zà-ÿ])/gi, (c, avant, e) => avant + (e.length < 24 ? e.replace(/ /g, '\u00A0') : e))
  .replace(/([×÷+−=≈]) (?=\S)/g, '$1\u00A0')
  .replace(/([\dπ]) (?=(?:cm|km|m|h|min|s|g|kg|L|ans|fois)(?![a-zà-ÿ]))/g, '$1\u00A0')
  .replace(/\u00A0h (?=\d\d(?!\d))/g, '\u00A0h\u00A0');
const texte = s => _qEnonce(souder(s));
/* Une phrase, un bloc : un calcul se lit étape par étape. */
const phrases = s => s.split('\n').map(l => '<p>' + texte(l) + '</p>').join('');
const typo = el => window.albertTypo(el);
const LARGE = matchMedia('(min-width:900px)');       // deux colonnes : la question à gauche, l'aide à droite (css/3-vues.css)

/* ---------- un parcours ---------- */
const tirer = p => p.m === 'x' ? OFF.tirerListe(p.ns, p.g) : OFF.tirer(p.m, p.g);
const somme = l => l.reduce((h, x) => { const t = x.q + x.a; for (let k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) | 0; return h; }, 7);
function creer(m, ns, nom){
  const p = {m: m, nom: m === 'x' ? nom : OFF.modes[m].nom, ns: m === 'x' ? ns : null, g: R.int(1, 2147483646), s: 0,
             i: 0, rep: [], cur: null, deb: Date.now(), fin: m === 't' ? Date.now() + OFF.modes.t.min * 60000 : 0};
  p.s = somme(tirer(p));
  etat().cours[m] = p;
  save();
  return p;
}
/* Les questions d'un parcours enregistré ; null si une mise à jour a changé la banque depuis (rien à reprendre). */
function relire(p){
  try { const l = tirer(p); return l.length && somme(l) === p.s ? l : null; } catch(e){ return null; }
}
const donnee = (p, i) => (p.rep[i] && typeof p.rep[i].d === 'string') ? p.rep[i].d : '';
const resultat = (p, i) => (p.rep[i] && p.rep[i].r) || 'r';
function bilan(p, l){
  const b = {n: l.length, s: 0, a: 0, r: 0, th: {}};
  l.forEach((x, i) => {
    const r = resultat(p, i), t = b.th[x.theme] = b.th[x.theme] || [0, 0];
    b[r]++; t[1]++; if (r === 's') t[0]++;
  });
  return b;
}
/* Fin d'un parcours : le test blanc est corrigé ici (à l'entraînement, chaque réponse l'a déjà été). */
function terminer(p, l){
  const E = etat();
  if (p.m === 't'){
    const n = l.filter((x, i) => donnee(p, i)).length, ms = Math.round((Math.min(Date.now(), p.fin) - p.deb) / Math.max(1, n));
    p.rep = l.map((x, i) => { const d = donnee(p, i); return {d: d, r: d && OFF.outils.norm(d) === OFF.outils.norm(x.a) ? 's' : 'r'}; });
    /* Une question laissée vide ne dit rien du type de question : elle ne change ni la progression ni « À refaire ». */
    l.forEach((x, i) => { if (p.rep[i].d){ E.types[x.n] = p.rep[i].r; logAnswer(p.rep[i].r === 's', ms); } });
    window.validerJour(n, l.length);
  } else window.validerJour(l.length, Math.max(20, l.length));
  const b = bilan(p, l);
  p.cur = null;
  p.clos = Date.now();
  E.hist.push({d: p.m === 't' ? Math.min(Date.now(), p.fin) : Date.now(), m: p.m, nom: p.nom, n: b.n, s: b.s, a: b.a, r: b.r});
  if (E.hist.length > 40) E.hist.shift();
  E.der = p;
  E.cours[p.m] = null;
  save(); save.flush();
  return b;
}
/* Avant tout affichage : un parcours devenu illisible est retiré ; un test blanc dont le temps est écoulé est rendu
   et corrigé, sauf s'il ne contient aucune réponse. */
function ranger(){
  const C = etat().cours;
  ['e', 't', 'x'].forEach(m => {
    const p = C[m], l = p && relire(p), fini = m === 't' && p && p.fin <= Date.now();
    if (!p || (l && !fini)) return;
    if (l && l.some((x, i) => donnee(p, i))) terminer(p, l);
    else { C[m] = null; save(); }
  });
}

/* ============================================================
   1. La page
   ============================================================ */
/* Carte de la page Objectif Albert. */
window.albertOffCarte = function(){
  if (!complet()) return '';
  ranger();
  const E = etat(), e = E.cours.e, t = E.cours.t, der = E.hist[E.hist.length - 1];
  return '<section class="card off-mode"><h2>Les tests de l\'école</h2>' +
    '<p>' + (t ? 'Test blanc en cours : il reste ' + horloge(t.fin - Date.now()) + '.'
      : e ? 'Entraînement en cours : question ' + (e.rep.length + 1) + ' sur 30.'
      : '30 questions avec une aide pour démarrer, puis 20 questions en 20 minutes, comme sur le site d\'Albert School.') + '</p>' +
    '<div class="row"><button class="btn" type="button" id="alb-off">' + ic('arrow-right') + '<span>' + (e || t ? 'Reprendre' : 'Ouvrir') + '</span></button>' +
    (der ? '<span class="small muted">Dernier résultat : ' + fini0(der.s) + ' / ' + fini0(der.n) + '</span>' : '') + '</div></section>';
};

window.vAlbertOff = function(){
  const cible = app();
  if (!cible) return;
  setCtx('outil');
  cible.dataset.density = 'outil';
  if (!complet()){
    cible.innerHTML = '<section class="view view-albert"><h1>Les tests de l\'école</h1>' + vide({icone: 'hourglass',
      titre: 'Les questions ne sont pas chargées.', action: {label: 'Revenir à Objectif Albert', fn: () => nav('albert')}}) + '</section>';
    return;
  }
  ranger();
  const E = etat(), e = E.cours.e, t = E.cours.t, x = E.cours.x, refaire = aRefaire();
  const src = ((window.ALBERT_INFOS || {}).sources || []).find(s => s.id === 'entrainement');
  const fait = id => (typeof window.albertFaitHtml === 'function' ? window.albertFaitHtml(id) : '');
  const secondaire = (id, txt) => '<div class="row"><button class="btn lg" type="button" id="' + id + '">' + txt + '</button></div>';
  cible.innerHTML =
    '<div class="view view-albert">' +
      '<header><p class="overline">Objectif Albert</p><h1>Les tests de l\'école</h1>' +
        '<p class="ink-2">Albert School a mis en ligne deux tests pour se préparer. Tu retrouves ici leurs règles et leurs 80 types de questions, avec des nombres qui changent à chaque fois.' +
        (src ? ' <a class="off-lien" href="' + esc(src.url) + '" target="_blank" rel="noopener">Voir la page de l\'école</a>' : '') + '</p></header>' +
      '<section class="card card-raised off-mode"><h2>S\'entraîner</h2>' +
        '<p>30 questions, sans chrono, corrigées une par une. Si tu bloques, l\'aide te montre un exemple déjà fait, puis te lance avec tes nombres.</p>' +
        (e ? (t ? secondaire('off-e', 'Reprendre à la question ' + (e.rep.length + 1)) : bouton('off-e', 'Reprendre à la question ' + (e.rep.length + 1))) +
             '<div class="row"><button class="btn btn-ghost sm" type="button" id="off-e-neuf">Recommencer avec 30 autres questions</button></div>'
           : t ? secondaire('off-e', 'Commencer') : bouton('off-e', 'Commencer')) + '</section>' +
      '<section class="card off-mode"><h2>Test blanc en 20 minutes</h2>' +
        '<p>20 questions, sans aide ni calculatrice. Prends une feuille et un stylo. Tu peux passer une question et y revenir, ce que le vrai test ne permet pas. La correction arrive à la fin.</p>' +
        (t ? bouton('off-t', 'Reprendre le test blanc', horloge(t.fin - Date.now())) : secondaire('off-t', 'Commencer')) + '</section>' +
      (refaire.length ? '<section class="card card-accent off-mode"><h2>À refaire</h2>' +
        '<p>' + (refaire.length > 1 ? refaire.length + ' types de questions ratés ou trouvés avec l\'aide.' : 'Un type de question raté ou trouvé avec l\'aide.') + '</p>' +
        '<div class="row"><button class="btn" type="button" id="off-refaire">Refaire avec d\'autres nombres</button></div></section>' : '') +
      '<section class="coach-sec"><p class="overline">Un thème à la fois</p>' +
        (x ? '<div class="row off-serie"><span>En cours : ' + esc(x.nom) + ', question ' + (x.rep.length + 1) + ' sur ' + x.ns.length + '</span>' +
          '<button class="btn sm" type="button" id="off-x">Reprendre</button></div>' : '') +
        '<div class="alb-liste">' + OFF.themes.map(th => {
          const ns = Object.keys(OFF.q).filter(n => OFF.q[n].theme === th.id), ok = ns.filter(n => E.types[n] === 's').length;
          return '<button class="card card-link off-theme" type="button" data-theme="' + th.id + '"><span class="label">' + esc(th.nom) + '</span>' +
            '<span class="pbar" style="--p:' + Math.round(100 * ok / ns.length) + '"><i></i></span>' +
            '<span class="num small" aria-label="' + ok + ' sur ' + ns.length + ' réussis sans aide">' + ok + ' / ' + ns.length + '</span></button>';
        }).join('') + '</div>' +
        '<p class="small muted">Tous les types de questions du thème, du plus facile au plus difficile, avec l\'aide. Le compteur donne ceux que tu as réussis sans aide.</p></section>' +
      (E.hist.length ? '<section class="coach-sec"><p class="overline">Tes résultats</p><ul class="badges">' +
        E.hist.slice(-6).reverse().map(h => '<li class="badge"><span class="num">' + fini0(h.s) + ' / ' + fini0(h.n) + '</span><span class="small muted">' +
          esc(h.m === 't' ? 'test blanc' : h.m === 'e' ? 'entraînement' : h.nom) + ' · ' + esc(jour(h.d)) + '</span></li>').join('') + '</ul>' +
        (E.der && relire(E.der) ? '<div class="row"><button class="btn sm" type="button" id="off-der">Revoir la dernière correction</button></div>' : '') + '</section>' : '') +
      '<details class="alb-plus"><summary>Le vrai test, d\'après l\'école</summary>' + fait('format') + fait('guide-test') + fait('conditions') + '</details>' +
    '</div>';
  typo(cible);

  const clic = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', () => { snd.click(); fn(); }); };
  clic('off-e', () => nav('albertOffRun', {m: 'e'}));
  clic('off-e-neuf', () => nav('albertOffRun', {m: 'e', neuf: true}));
  clic('off-t', () => nav('albertOffRun', {m: 't'}));
  clic('off-x', () => nav('albertOffRun', {m: 'x'}));
  clic('off-der', () => nav('albertOffRun', {voir: true}));
  clic('off-refaire', () => serie(refaire, 'À refaire'));
  cible.querySelectorAll('[data-theme]').forEach(b => b.addEventListener('click', () => { snd.click(); serieTheme(b.dataset.theme); }));
  /* Test blanc ouvert : le temps restant défile ; à zéro, la page se redessine avec le résultat. */
  if (t) every(1000, () => {
    if (t.fin <= Date.now()){ window.vAlbertOff(); return; }
    const el = $('off-t-t'); if (el) el.textContent = horloge(t.fin - Date.now());
  });
};
const serie = (ns, nom) => nav('albertOffRun', {m: 'x', neuf: true, ns: ns, nom: nom});
const serieTheme = id => serie(parNiveau(Object.keys(OFF.q).map(Number).filter(n => OFF.q[n].theme === id)), nomTheme(id));

/* ============================================================
   2. Le parcours
   ============================================================ */
/* params : {m, neuf, ns, nom} ou {voir} (dernière correction). Le retour par l'historique ne lance jamais rien de neuf. */
window.runAlbertOff = function(params){
  const o = params || {};
  if (!complet()){ nav('albertOff', {remplace: true}); return; }
  ranger();
  const E = etat(), m = OFF.modes[o.m] || o.m === 'x' ? o.m : '';
  let p = m && !(o.neuf && !o.retour) ? E.cours[m] : null, l = p && relire(p);
  if (!l && (o.voir || o.retour || !m)){
    const d = E.der, ld = d ? relire(d) : null;
    if (ld) resultats(d, ld); else nav('albertOff', {remplace: true});
    return;
  }
  if (!l){
    const ns = m === 'x' ? ((p && p.ns) || o.ns || []).filter(n => OFF.q[n]) : null;
    if (m === 'x' && !ns.length){ nav('albertOff', {remplace: true}); return; }
    p = creer(m, ns, (p && p.nom) || o.nom || 'Série');
    l = relire(p);
  }
  app().dataset.density = 'outil';
  window.vueCourante.enCours = true;
  surQuitter(() => { window.question = null; });
  if (m === 't') passer(p, l); else entrainer(p, l);
};

/* ---------- entraînement : une question à la fois, corrigée tout de suite ---------- */
function entrainer(p, l){
  const noter = (x, r, ms) => { etat().types[x.n] = r; logAnswer(r !== 'r', ms); };
  const suivante = () => {
    const i = p.rep.length;
    if (i >= l.length){ window.vueCourante.enCours = false; terminer(p, l); resultats(p, l, true); return; }
    poser(l[i], {
      tag: nomTheme(l[i].theme), rang: (i + 1) + ' / ' + l.length, cur: p.cur,
      surEtat: cur => { p.cur = cur; save(); },
      surRep: (r, d, ms) => { p.rep[i] = {d: d, r: r}; p.cur = null; noter(l[i], r, ms); }
    });
  };
  const poser = (x, o) => {
    setCtx('parcours', {title: p.nom, pause: false});
    app().innerHTML = '<section class="view off-run"><div class="pbar total" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="' + l.length +
      '" aria-valuenow="' + p.rep.length + '" style="--p:' + Math.round(100 * p.rep.length / l.length) + '"><i></i></div><div id="off-zone"></div></section>';
    carte($('off-zone'), x, Object.assign({surSuite: suivante, encore: () => encore(x.n)}, o));
    scrollTo(0, 0);
  };
  /* Le même type avec d'autres nombres : hors du parcours, mais le résultat du type est mis à jour. */
  const encore = n => {
    const x = OFF.exo(n, R.seed(R.int(1, 2147483646)));
    poser(x, {tag: 'Même type, autres nombres', surEtat: () => {}, surRep: (r, d, ms) => noter(x, r, ms)});
  };
  suivante();
}

/* L'aide : quatre étapes que l'on ouvre et referme. ouvertes : rangs des étapes dépliées. */
const etapes = (x, ouvertes) => x.aide.map((e, k) => '<details class="off-etape" data-k="' + k + '"' + (ouvertes.indexOf(k) >= 0 ? ' open' : '') + '><summary>' +
  '<span class="off-num num">' + (k + 1) + '</span><span>' + esc(OFF.etapes[k]) + '</span>' + ic('caret-right', 'ic-16') + '</summary>' +
  '<div class="off-corps"><div class="off-txt">' + phrases(e.t) + '</div>' + e.f + '</div></details>').join('');
const solution = x => '<div class="off-txt">' + phrases(x.expl) + '</div>' + x.fig;
/* Un bloc replié, sur le modèle d'une étape de l'aide. */
const plier = (titre, contenu, ouvert) => '<details class="off-voir"' + (ouvert ? ' open' : '') + '><summary><span>' + titre + '</span>' + ic('caret-right', 'ic-16') + '</summary>' + contenu + '</details>';
/* Le nombre écrit dans une case (« 12 cm », « 3/4 »…), NaN si ce n'en est pas un. */
const valeur = t => parseVal(_pedEpure(normStr(t), true));
/* D'où vient cette mauvaise réponse, si la question le sait. */
function raison(x, d){
  const e = x.erreurs.find(k => OFF.outils.norm(k[0]) === OFF.outils.norm(d) || (x.boite && valeur(k[0]) === valeur(d)));
  return e ? e[1] : '';
}

/* Une question d'entraînement. o : {tag, rang, cur, surEtat(cur), surRep(r, réponse, ms), surSuite(), encore()}.
   cur = {a: nombre d'étapes d'aide ouvertes, k: première réponse fausse} : gardé pour une reprise à l'identique. */
function carte(hote, x, o){
  const cur = {a: Math.min(4, fini0(o.cur && o.cur.a)), k: o.cur && typeof o.cur.k === 'string' ? o.cur.k : ''};
  const norm = OFF.outils.norm, t0 = performance.now(), ex = {q: x.q, a: x.a, accept: x.accept, pct: x.pct, choix: x.choix, expl: x.expl};
  let fini = false;
  hote.innerHTML =
    '<article class="exo-card q-card off-carte" data-mode="' + (x.boite ? 'input' : 'qcm') + '" aria-labelledby="off-q"><div class="off-question">' +
      '<header class="exo-top"><span class="tag">' + esc(o.tag) + '</span>' + (o.rang ? '<span class="count num">' + o.rang + '</span>' : '') + '</header>' +
      '<div class="qtext" id="off-q">' + texte(x.q) + '</div>' +
      '<div class="q-zone">' + (x.boite
        ? '<form class="answer-row" autocomplete="off"><input type="text" inputmode="' + _qInputmode(ex) + '" enterkeyhint="done" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Ta réponse" aria-label="Ta réponse">' +
            '<button class="btn-primary sm" type="submit" data-role="validate"><span>Valider</span><span class="ic-wrap">' + ic('check', 'ic-20') + '</span></button>' + touchesRapides(ex) + '</form>'
        : '<div class="opts" role="group" aria-label="Réponses">' + options(x) + '</div>') + '</div>' +
      '<div class="off-essai" id="off-essai" hidden></div>' +
      '<div class="q-fb" id="off-fb"></div></div>' +
      '<div class="off-aide" id="off-aide"></div>' +
    '</article>';
  const el = hote.querySelector('.off-carte'), aide = $('off-aide'), essai = $('off-essai'), fb = $('off-fb');
  const form = el.querySelector('form'), champ = el.querySelector('input'), opts = Array.from(el.querySelectorAll('.opt'));
  const ctx = window.ASSIST_CTX = {ex: ex, skillId: null, famId: null, level: null, aide: 0, repondu: false, juste: false, donnee: ''};

  /* L'aide fermée est un bouton ; ouverte, l'exemple est tout de suite visible. */
  function afficherAide(){
    if (!cur.a){
      aide.innerHTML = '<button class="btn" type="button">' + ic('lightbulb') + '<span>Ouvrir l\'aide</span></button>';
      aide.firstChild.addEventListener('click', () => { snd.click(); ouvrirAide(); });
      return;
    }
    el.dataset.aide = '';
    aide.innerHTML = etapes(x, cur.a > 2 ? [cur.a - 1] : [0, 1]) + '<button class="btn btn-ghost sm" type="button" id="off-sol"' + (cur.a > 3 ? '' : ' hidden') + '>Voir la solution</button>';
    typo(aide);
    aide.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
      const k = Number(d.dataset.k) + 1;
      if (fini || !d.open || k <= cur.a) return;
      cur.a = ctx.aide = k;
      if (k > 3) $('off-sol').hidden = false;
      o.surEtat(cur);
    }));
    $('off-sol').addEventListener('click', () => { snd.click(); conclure('r', cur.k); });
  }
  function ouvrirAide(){
    if (!cur.a){ cur.a = ctx.aide = 2; o.surEtat(cur); afficherAide(); if (cur.k) direErreur(); }
    montrer(aide);
  }

  /* Première erreur : d'où vient cette réponse, puis un second essai. */
  function direErreur(){
    const pourquoi = raison(x, cur.k);
    opts.forEach(b => { if (norm(b.dataset.c) === norm(cur.k)){ b.classList.add('bad'); b.disabled = true; } });
    essai.hidden = false;
    essai.innerHTML = '<p class="off-txt"><b>' + (x.boite ? esc(cur.k) + ' : ce n\'est pas ça.' : 'Ce n\'est pas ça.') + '</b> ' + texte(pourquoi) + '</p>' +
      '<p class="small ink-2">Il te reste un essai.' + (cur.a ? '' : ' <button class="btn sm" type="button">Ouvrir l\'aide</button>') + '</p>';
    typo(essai);
    const b = essai.querySelector('button');
    if (b) b.addEventListener('click', () => { snd.click(); ouvrirAide(); });
  }
  function repondre(d){
    if (fini || !d) return;
    if (x.boite ? isRight(d, ex) : norm(d) === norm(x.a)){ conclure(cur.a || cur.k ? 'a' : 's', d); return; }
    if (x.boite && isNaN(valeur(d))){ toast('Écris un nombre, par exemple 12 ou 3/4.', {tone: 'warn'}); champ.select(); return; }      // ne coûte pas d'essai
    if (cur.k){
      if (norm(d) === norm(cur.k)) champ.select();                       // la même valeur retapée ne coûte pas le second essai
      else conclure('r', d);
      return;
    }
    cur.k = d;
    o.surEtat(cur);
    celebrer(0);
    direErreur();
    if (champ) champ.select();
    annoncer('Ce n\'est pas ça. Il te reste un essai.');
    montrer(essai, true);
  }

  function conclure(r, d){
    if (fini) return;
    fini = true;
    Object.assign(ctx, {repondu: true, juste: r !== 'r', donnee: d});
    o.surRep(r, d, Math.min(600000, Math.round(performance.now() - t0)));
    save();
    celebrer(r === 'r' ? 0 : 1);
    el.dataset.state = r === 'r' ? 'ko' : 'ok';
    opts.forEach(b => {
      b.disabled = true;
      if (norm(b.dataset.c) === norm(x.montre)) b.classList.add('good');
      else if (d && norm(b.dataset.c) === norm(d)) b.classList.add('bad');
    });
    if (form){ champ.disabled = true; form.querySelector('[data-role]').remove(); }
    essai.hidden = true;
    if (cur.a){ $('off-sol').hidden = true; if (!LARGE.matches) aide.querySelectorAll('details').forEach(k => { k.open = false; }); } else aide.hidden = true;
    const lecon = (window.ALBERT_SKILLS || []).find(s => s.id === x.lecon);
    const pourquoi = r === 'r' && d ? raison(x, d) : '', rep = '<b class="answer num' + (x.montre.length > 18 ? ' long' : '') + '">' + esc(souder(x.montre)) + '</b>';
    fb.innerHTML =
      '<p class="verdict ' + (r === 'r' ? 'ko' : 'ok') + '">' + ic(r === 'r' ? 'x-draw' : 'check-draw', 'ic-24') +
        (r === 'r' ? '<span>La réponse : ' + rep + '</span>' + (d ? '<span class="given small muted">Ta réponse : ' + esc(d) + '</span>' : '')
                   : '<span>Exact.</span>' + rep + (r === 'a' ? '<span class="given small ink-2">' + (cur.a ? 'Trouvé avec l\'aide : à refaire sans.' : 'Trouvé au second essai : à refaire.') + '</span>' : '')) + '</p>' +
      (pourquoi ? '<p class="off-txt off-pourquoi">' + texte(pourquoi) + '</p>' : '') +
      '<div class="explain"><div><p class="off-t">La solution</p>' + solution(x) + '</div></div>' +
      (lecon ? plier('La leçon sur ce sujet', '<div class="lecon"></div>') : '') +
      '<div class="next-row off-suite">' +
        (r === 'r' ? '<button class="btn" type="button" data-suite>Continuer</button><button class="btn-primary" type="button" data-encore data-role="retry"><span>Encore une du même type</span><span class="ic-wrap">' + ic('arrow-counter-clockwise', 'ic-20') + '</span></button>'
                   : '<button class="btn" type="button" data-encore>Encore une du même type</button><button class="btn-primary" type="button" data-suite data-role="continue"><span>Continuer</span><span class="ic-wrap">' + ic('arrow-right', 'ic-20') + '</span></button>') +
      '</div>';
    typo(fb);
    const clic = (sel, fn) => { const b = fb.querySelector(sel); if (b) b.addEventListener('click', () => { snd.click(); fn(); }); };
    clic('[data-suite]', o.surSuite);
    clic('[data-encore]', o.encore);
    /* La leçon de la piste s'ouvre sur place : on ne quitte pas la question. */
    if (lecon) fb.querySelector('.off-voir').addEventListener('toggle', e => {
      const z = e.target.lastElementChild;
      z.innerHTML = lecon.lecon;
      window.espacesInsecables(z);
      typo(z);
    }, {once: true});
    try { fb.querySelector('[data-role]').focus({preventScroll: true}); } catch(e){}
    montrer(fb);
    annoncer(r === 'r' ? 'La réponse : ' + x.montre + '.' : 'Exact.');
  }

  opts.forEach(b => b.addEventListener('click', () => repondre(b.dataset.c)));
  if (form){
    form.addEventListener('submit', e => { e.preventDefault(); repondre(champ.value.trim()); });
    form.querySelectorAll('.quickkeys button').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      champ.setRangeText(b.dataset.k, champ.selectionStart, champ.selectionEnd, 'end');
      champ.focus();
    }));
  }
  afficherAide();
  if (cur.k) direErreur();
  typo(el);
  /* clavier (app.js) : Entrée continue, 1 à 4 ou A à D choisissent */
  window.question = {repondu: () => fini, valider(){}, continuer(){ const b = fb.querySelector('[data-role]'); if (b) b.click(); },
                     choisir(i){ if (opts[i] && !opts[i].disabled) opts[i].click(); }, indice: ouvrirAide};
}
const options = (x, choisi) => x.choix.map((c, i) => '<button class="opt" type="button" data-c="' + esc(c) + '"' +
  (choisi === undefined ? '' : ' aria-pressed="' + (choisi === c) + '"') + '><span class="letter num">' + 'ABCD'[i] + '</span><span class="opt-txt">' + esc(souder(c)) + '</span><kbd>' + (i + 1) + '</kbd></button>').join('');
/* Amène un bloc en haut de l'écran s'il n'y est pas déjà ; leger : seulement s'il dépasse en bas. */
function montrer(bloc, leger){
  requestAnimationFrame(() => {
    const r = bloc.getBoundingClientRect(), doux = _uiReduit() ? 'auto' : 'smooth';
    if (leger){ if (r.bottom > innerHeight - 24) bloc.scrollIntoView({block: 'end', behavior: doux}); }
    else if (r.top < 72 || r.top > innerHeight * (LARGE.matches ? .75 : .55)) scrollTo({top: scrollY + r.top - 88, behavior: doux});
  });
}

/* ---------- test blanc : 20 questions, 20 minutes, rien n'est corrigé avant la fin ---------- */
function passer(p, l){
  let i = Math.max(0, Math.min(l.length - 1, Math.round(fini0(p.i)))), fini = false, alerte = p.fin - Date.now() <= 120000;
  const reste = () => p.fin - Date.now();
  window.MODE_EXAMEN = true;                                               // ni aide ni Prof
  window.vueCourante.garde = () => fini;
  surQuitter(() => { const c = $('crete'); if (c) c.classList.remove('alarm'); });
  setCtx('parcours', {title: p.nom, pause: false});
  app().innerHTML =
    '<section class="view off-run">' +
      '<div class="chrono-bar off-chrono" id="off-bar"><span class="num-l" id="off-temps"></span><button class="btn btn-ghost sm" type="button" id="off-masque"></button></div>' +
      '<div class="off-copie"><div id="off-zone"></div>' +
        '<div class="off-cote"><ol class="q-nav" aria-label="Les 20 questions">' + l.map((x, k) => '<li><button class="q-nav-cell" type="button" data-k="' + k + '">' + (k + 1) + '</button></li>').join('') + '</ol>' +
        '<button class="btn" type="button" id="off-rendre">Rendre ma copie</button></div></div>' +
    '</section>';
  const masquer = () => { $('off-temps').textContent = p.masque ? '' : horloge(reste()); $('off-masque').textContent = p.masque ? 'Afficher le chrono' : 'Masquer le chrono'; };
  $('off-masque').addEventListener('click', () => { snd.click(); p.masque = !p.masque; save(); masquer(); });
  $('off-rendre').addEventListener('click', () => { snd.click(); demander(); });
  document.querySelectorAll('.off-cote [data-k]').forEach(b => b.addEventListener('click', () => { snd.click(); aller(Number(b.dataset.k)); }));

  function aller(k){
    if (k < 0 || k >= l.length) return;
    i = p.i = k;
    save();
    const x = l[i], d = donnee(p, i), derniere = i === l.length - 1;
    $('off-zone').innerHTML =
      '<article class="exo-card q-card off-carte" data-mode="qcm" aria-labelledby="off-q">' +
        '<header class="exo-top"><span class="overline">Question ' + (i + 1) + ' sur ' + l.length + '</span></header>' +
        '<div class="qtext" id="off-q">' + texte(x.q) + '</div>' +
        '<div class="opts" role="group" aria-label="Réponses">' + options(x, d) + '</div>' +
        '<div class="off-efface"><button class="btn btn-ghost sm" type="button" id="off-efface"' + (d ? '' : ' hidden') + '>Effacer ma réponse</button></div>' +
        '<div class="next-row off-suite"><button class="btn" type="button" id="off-prec"' + (i ? '' : ' disabled') + '>Précédente</button>' +
          '<button class="btn-primary" type="button" id="off-suiv" data-role="continue"><span>' + (derniere ? 'Rendre ma copie' : 'Suivante') + '</span><span class="ic-wrap">' + ic(derniere ? 'check' : 'arrow-right', 'ic-20') + '</span></button></div>' +
      '</article>';
    typo($('off-zone'));
    const opts = Array.from($('off-zone').querySelectorAll('.opt'));
    const choisir = c => {
      p.rep[i] = c ? {d: c} : null;
      save();
      opts.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c)));
      $('off-efface').hidden = !c;
      grille();
    };
    opts.forEach(b => b.addEventListener('click', () => { _uiSon('tic'); choisir(b.dataset.c); }));
    $('off-efface').addEventListener('click', () => { snd.click(); choisir(''); opts[0].focus(); });
    $('off-prec').addEventListener('click', () => { snd.click(); aller(i - 1); });
    const suite = () => { if (derniere) demander(); else aller(i + 1); };
    $('off-suiv').addEventListener('click', () => { snd.click(); suite(); });
    window.question = {repondu: () => false, valider: suite, continuer: suite, choisir(k){ if (opts[k]) opts[k].click(); }};
    grille();
    scrollTo(0, 0);
  }
  function grille(){
    document.querySelectorAll('.off-cote [data-k]').forEach((b, k) => {
      const d = donnee(p, k), ici = k === i;
      b.dataset.state = ici ? 'current' : d ? 'done' : '';
      b.setAttribute('aria-label', 'Question ' + (k + 1) + (d ? ', répondue' : ', sans réponse'));
      if (ici) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  function demander(){
    const vides = l.filter((x, k) => !donnee(p, k)).length;
    ouvrirFeuille({
      titre: 'Rendre ta copie ?',
      texte: vides ? 'Il reste ' + OFF.outils.pl(vides, 'question', 'questions') + ' sans réponse. Une erreur ne retire aucun point : réponds partout, même au jugé.'
                   : 'Tu as répondu à tout. Il te reste ' + horloge(reste()) + ' pour relire.',
      boutons: [{label: 'Continuer'}, {label: 'Rendre', style: 'primaire'}]
    }).then(k => { if (k === 1) rendre(false); });
  }
  function rendre(auto){
    if (fini || window.vueCourante.v !== 'albertOffRun') return;
    fini = true;
    window.vueCourante.enCours = false;
    window.vueCourante.garde = null;
    window.MODE_EXAMEN = false;
    window.question = null;
    if (auto) fermerFeuille(0);                                             // la question « Rendre ta copie ? » n'a plus de sens
    const c = $('crete'); if (c) c.classList.remove('alarm');
    terminer(p, l);
    resultats(p, l, true, auto);
  }
  every(250, () => {
    if (fini) return;
    const r = reste();
    if (r <= 0){ rendre(true); return; }
    if (!p.masque) $('off-temps').textContent = horloge(r);
    if (r <= 120000 && !$('off-bar').classList.contains('alarm')){
      $('off-bar').classList.add('alarm');
      const c = $('crete'); if (c) c.classList.add('alarm');
      if (!alerte){ alerte = true; toast('Plus que 2 minutes.', {tone: 'warn', icon: 'clock-countdown'}); vibrer([20, 40, 20]); }
    }
  });
  masquer();
  aller(i);
}

/* ============================================================
   3. Les résultats et la correction
   ============================================================ */
/* neuf : le parcours vient de se terminer (sinon, correction rouverte). auto : test rendu par la fin du temps. */
function resultats(p, l, neuf, auto){
  const b = bilan(p, l), test = p.m === 't', vides = test ? l.filter((x, i) => !donnee(p, i)).length : 0, cible = repere(b.n);
  /* À refaire : ni trouvé sans aide ici, ni réussi depuis (« Encore une du même type », autre série). Au sortir d'un test,
     une question laissée vide en fait toujours partie, même si ce type avait été réussi un autre jour. */
  const refaire = parNiveau(l.filter((x, i) => resultat(p, i) !== 's' && (etat().types[x.n] !== 's' || (neuf && test && !donnee(p, i)))).map(x => x.n));
  const themes = OFF.themes.filter(t => b.th[t.id]).map(t => ({id: t.id, nom: t.nom, ok: b.th[t.id][0], n: b.th[t.id][1]}));
  /* Règle de la page de l'école : deux thèmes au plus, sous 70 %, avec au moins trois questions. */
  const faibles = p.m === 'x' ? [] : themes.filter(t => t.n >= OFF.minTheme && 100 * t.ok < OFF.seuil * t.n).sort((u, v) => u.ok / u.n - v.ok / v.n).slice(0, 2);
  const chiffre = (n, nom) => '<div class="figure"><b class="num">' + n + '</b><span class="overline">' + nom + '</span></div>';
  window.question = null;
  window.ASSIST_CTX = null;
  setCtx('plein');
  app().dataset.density = 'lecture';
  app().innerHTML =
    '<section class="fin-card" data-kind="serie">' +
      '<p class="overline">' + esc(p.nom) + (auto ? ' · temps écoulé' : '') + ' · ' + esc(jour(fini0(p.clos) || Date.now())) + '</p>' +
      '<h2 class="display-l">' + b.s + ' / ' + b.n + '</h2>' +
      '<p class="score">' + (test ? 'bonnes réponses' : 'trouvées sans aide') + '</p>' +
      '<div class="figures display">' + (test
        ? chiffre(b.s, 'justes') + chiffre(b.r - vides, 'fausses') + chiffre(vides, 'sans réponse')
        : chiffre(b.s, 'sans aide') + chiffre(b.a, 'avec l\'aide') + chiffre(b.r, 'ratées')) + '</div>' +
      (p.m === 'x' ? '' : '<p class="msg">' + (b.s >= cible
        ? 'L\'école juge qu\'on est prêt à partir de 70 %, soit ' + cible + ' questions sur ' + b.n + ' : tu y es.'
        : 'L\'école juge qu\'on est prêt à partir de 70 %, soit ' + cible + ' questions sur ' + b.n + '. Il t\'en manque ' + (cible - b.s) + '.') + '</p>') +
      '<div class="next-row">' + (refaire.length
        ? bouton('off-refaire', refaire.length > 1 ? 'Refaire les ' + refaire.length + ' à revoir' : 'Refaire celle à revoir')
        : bouton('off-page', 'Revenir aux tests')) + '</div>' +
      (refaire.length ? '<div class="row"><button class="btn btn-ghost" type="button" id="off-page">Revenir aux tests</button></div>' : '') +
    '</section>' +
    '<div class="view view-albert">' +
      (themes.length > 1 ? '<section class="coach-sec"><p class="overline">Par thème</p><div class="bars">' + themes.map(t =>
        '<div class="bar-row"><span class="lab">' + esc(t.nom) + '</span><div class="pbar" style="--p:' + Math.round(100 * t.ok / t.n) + '"><i></i></div><span class="val">' + t.ok + ' / ' + t.n + '</span></div>').join('') + '</div>' +
        (faibles.length ? '<p>À travailler en premier :</p><div class="row">' + faibles.map(t => '<button class="btn sm" type="button" data-theme="' + t.id + '">' + esc(t.nom) + '</button>').join('') + '</div>' : '') + '</section>' : '') +
      '<section class="coach-sec alt-corr"><p class="overline">Correction, question par question</p>' + l.map((x, i) => {
        const d = donnee(p, i), r = resultat(p, i), pourquoi = r === 'r' && d ? raison(x, d) : '';
        const chip = r === 's' ? ['ok', test ? 'Juste' : 'Sans aide'] : r === 'a' ? ['gold', 'Avec l\'aide'] : d ? ['ko', 'Raté'] : ['muted', test ? 'Sans réponse' : 'Solution lue'];
        return '<article class="err alt-q' + (r === 'r' ? ' ko' : '') + '"><p class="meta small"><span class="chip" data-tone="' + chip[0] + '">' + chip[1] + '</span><span>' + esc(nomTheme(x.theme)) + '</span></p>' +
          '<div class="q">' + (i + 1) + '. ' + texte(x.q) + '</div>' +
          '<p class="rep">' + (r === 'r' && d ? '<span class="small muted">Ta réponse</span><s class="num">' + esc(d) + '</s>' : '') + '<span class="small muted">Bonne réponse</span><b class="num">' + esc(souder(x.montre)) + '</b></p>' +
          (pourquoi ? '<p class="off-txt off-pourquoi">' + texte(pourquoi) + '</p>' : '') +
          plier('La solution', '<div>' + solution(x) + '</div>', test && r === 'r') +
          (r === 's' ? '' : plier('L\'aide en quatre étapes', '<div class="off-aide">' + etapes(x, [0, 1]) + '</div>')) + '</article>';
      }).join('') + '</section></div>';
  typo(app());
  const clic = (id, fn) => { const k = $(id); if (k) k.addEventListener('click', () => { snd.click(); fn(); }); };
  clic('off-page', () => nav('albertOff'));
  clic('off-refaire', () => serie(refaire, 'À refaire'));
  app().querySelectorAll('[data-theme]').forEach(k => k.addEventListener('click', () => { snd.click(); serieTheme(k.dataset.theme); }));
  if (!neuf) return;
  scrollTo(0, 0);
  celebrer(2, {icon: 'hourglass'});
  try { majCrete(); majAnneauJour(); } catch(e){}
  annoncer(p.nom + ' : ' + b.s + ' sur ' + b.n + (test ? ' bonnes réponses.' : ' trouvées sans aide.'));
}
})();
