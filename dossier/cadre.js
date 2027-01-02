/* ===== Mode Parcoursup « Mon dossier » : crochet côté app STMG =====
   Chargé par UNE ligne dans index.html (<script defer src="dossier/cadre.js">), tout le reste vit dans dossier/.
   Ce script, depuis l'extérieur de l'IIFE de l'app, ajoute :
     - la carte d'accueil #dossier-carte (avant #agenda) et le bouton de mode #mode-dossier (après #mode-maths) ;
     - le cadre plein écran #dossier-cadre (iframe ./dossier/?embed=1, même origine), piloté par l'adresse :
         …/#dossier                      ouvre le dossier (tableau de bord)
         …/#dossier/<vue>[/<param>]      l'ouvre sur un écran (bulletins, jury, simulateur, histoire, calendrier, reglages)
       Ouvrir pousse une entrée d'historique : le retour du téléphone referme le mode (séquence copiée du mode Maths).
   Messages (même origine uniquement) :
     dossier vers ici : {source:'dsp', type:'pret'|'theme'|'fermer'|'aller', theme, couleur, hash}
     ici vers dossier : {source:'stmg', type:'aller'|'contexte', vue, param, fiches}
   Lecture seule de localStorage['stmg-dossier'] (résumé écrit par la mini-app) : jamais d'écriture ici. */
(function () {
  'use strict';
  const RE = /^#dossier(?:\/([a-z]+))?(?:\/([^/]*))?(?:\/([^/]*))?$/;
  const FOND = { light: '#EDF0F4', dark: '#12161C' };
  const AUTRES = ['seance-ouverte', 'cours-ouvert', 'cj-visio-ouverte'];
  const d = { cadre: null, frame: null, ouvert: false, pret: false, pousse: false, avant: '', attente: null, metas: [], focus: null, garde: 0, filet: 0, apres: null, sommetDeja: false };
  const $ = function (id) { return document.getElementById(id); };
  const html = document.documentElement;

  /* ---- feuille de style ---- */
  if (!document.querySelector('link[href$="dossier/cadre.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'dossier/cadre.css'; document.head.appendChild(l); }

  /* ---- lecture du résumé (écrit par la mini-app à chaque sauvegarde) ---- */
  function lire() { try { const s = JSON.parse(localStorage.getItem('stmg-dossier') || 'null'); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch (e) { return null; } }
  function fmt(n) { if (n == null || !isFinite(n)) return '-'; return Math.abs(n).toFixed(1).replace('.', ',').replace(/^/, n < 0 && Math.abs(n) >= 0.05 ? '−' : ''); }
  function fmtDelta(n) { if (n == null || !isFinite(n)) return '-'; const v = Math.round(n * 10) / 10; return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ','); }
  function jours(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); if (!m) return null; const a = new Date(+m[1], +m[2] - 1, +m[3], 12), b = new Date(); b.setHours(12, 0, 0, 0); return Math.round((a - b) / 86400000); }
  /* typographie française (même règle que dossier/ui.js) */
  function typo(s) { return String(s).replace(/ ([:%])/g, '\u00a0$1').replace(/ ([;!?»])/g, '\u202f$1').replace(/« /g, '«\u202f').replace(/ ([·/→]) /g, '\u00a0$1 ').replace(/(\d) (\d{3})(?!\d)/g, '$1\u202f$2'); }
  function el(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = typo(txt); return n; }
  /* « Cette semaine : demande la date… » : minuscule après les deux-points, sauf nom propre ou sigle */
  function apresDeuxPoints(t) { const m = /^(\S+)/.exec(t || ''); if (!m) return t; const w = m[1]; if (/^[A-ZÀ-Ý]{2,}/.test(w) || /^(Albert|Citemoi|Brémontier|KEDGE|ESSCA|Parcoursup|SESAME|ACCÈS|BUT)/.test(w)) return t; return t.charAt(0).toLowerCase() + t.slice(1); }

  /* ---- carte d'accueil ---- */
  function carte() {
    let c = $('dossier-carte');
    /* en tête des cartes du jour : avant le journal des nouveautés (long) s'il existe, sinon avant les échéances */
    const anc = $('nouveautes') || $('agenda'); if (!anc && !c) return;
    if (!c) {
      c = el('section', 'agenda dossier-carte'); c.id = 'dossier-carte'; c.setAttribute('aria-label', 'Mon dossier Parcoursup');
      c.addEventListener('click', function (e) { if (e.target.closest('button, a')) return; ouvrirPar(); });
    }
    if (anc && c.nextElementSibling !== anc) anc.parentNode.insertBefore(c, anc);
    const s = lire(), r = s && s.resume;
    /* un dossier qui contient déjà des bulletins mais pas encore de résumé (fichier importé, ancienne version) : on invite à l'ouvrir */
    const aDesNotes = !!(s && s.periodes && Object.keys(s.periodes).some(function (k) { const p = s.periodes[k]; return p && p.lignes && Object.keys(p.lignes).length; }));
    c.textContent = '';
    c.appendChild(el('p', 'dc-kicker', 'Mon dossier · ce que le jury lira'));
    const vide = !r || r.etat === 'vide';
    const h3 = el('h3', null, r && r.titre ? r.titre : aDesNotes ? 'Ton dossier contient déjà des bulletins : ouvre-le pour voir ce que le jury lira.' : 'Ton dossier commence ici. Saisis ton dernier bulletin de Première : deux minutes, ou photographie-le.');
    c.appendChild(h3);
    /* sans résumé (dossier importé, ancienne version) : pas de chiffres ni de jauge qui contrediraient le titre */
    if (r || !aDesNotes) {
      const rs = r || {};
      const corps = el('div', 'dc-corps');
      const chiffres = el('div', 'dc-chiffres');
      const chiffre = function (val, leg, cls) { const b = el('div'); const v = el('b', cls || null, val); const l = el('span', null, leg); b.appendChild(v); b.appendChild(l); chiffres.appendChild(b); };
      chiffre(!vide && rs.mp != null ? fmt(rs.mp) : '-', 'moyenne pondérée');
      if (!vide && rs.ecart != null) chiffre(fmtDelta(-rs.ecart), 'écart ' + (rs.ecartVoeu || 'cible'), 'dc-' + (rs.feu || 'gris'));
      else chiffre('-', vide ? 'écart à ta cible' : 'choisis un vœu');
      const n = !vide && rs.jalon ? jours(rs.jalon.date) : null;
      chiffre(n == null ? '-' : n === 0 ? 'Aujourd’hui' : 'J−' + n, rs.jalon ? rs.jalon.titre.replace(/^Conseil de classe du /, 'conseil de classe ') : 'conseil de classe', n != null && n <= 7 ? 'dc-j7' : n != null && n <= 14 ? 'dc-j14' : null);
      corps.appendChild(chiffres);
      const pct = vide ? 0 : Math.max(0, Math.min(100, rs.completion || 0));
      const barre = el('div', 'dc-barre'); barre.setAttribute('role', 'img'); barre.setAttribute('aria-label', typo('Dossier complété à ' + pct + ' %'));
      const rempli = el('span'); rempli.style.width = pct + '%'; barre.appendChild(rempli); corps.appendChild(barre);
      corps.appendChild(el('p', 'dc-texte', 'Dossier complété ' + pct + ' %'));
      if (!vide && rs.action) corps.appendChild(el('p', 'dc-texte dc-action', 'Cette semaine : ' + apresDeuxPoints(rs.action)));
      c.appendChild(corps);
    }
    const go = el('button', 'dc-go', (r && r.etat !== 'vide') || (!r && aDesNotes) ? 'Ouvrir mon dossier' : 'Commencer'); go.type = 'button'; go.id = 'dossier-go';
    go.addEventListener('click', ouvrirPar);
    c.appendChild(go);
    const champ = $('search'); if (champ) c.hidden = !!champ.value.trim();
  }
  function ouvrirPar() { location.hash = '#dossier'; }

  /* ---- bouton de mode ---- */
  (function () {
    const m = $('mode-maths'); if (!m || $('mode-dossier')) return;
    const b = el('button', null, 'Dossier'); b.id = 'mode-dossier'; b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
    b.addEventListener('click', ouvrirPar);
    m.insertAdjacentElement('afterend', b);
  })();

  /* ---- index des fiches et faiblesse par fiche (DATA + stmg-quiz-stats), envoyés à la mini-app ---- */
  function contexte() {
    const fiches = [];
    let stats = {}; try { stats = JSON.parse(localStorage.getItem('stmg-quiz-stats') || '{}') || {}; } catch (e) { stats = {}; }
    const parChap = {};
    try {
      if (typeof DATA !== 'undefined' && Array.isArray(DATA)) DATA.forEach(function (m) { (m.questions || []).forEach(function (q) { const s = stats[q.id]; if (!s || !s.vu) return; const o = parChap[q.chap] || (parChap[q.chap] = { vu: 0, bon: 0 }); o.vu += s.vu; o.bon += s.bon || 0; }); });
    } catch (e) { }
    document.querySelectorAll('section.matiere').forEach(function (sec) {
      sec.querySelectorAll('details.fiche').forEach(function (f) {
        const num = f.querySelector('.f-num'), tit = f.querySelector('.f-title'), s = parChap[f.id];
        fiches.push({ id: f.id, sec: sec.id, num: num ? num.textContent.trim() : '', titre: tit ? tit.textContent.trim() : f.id, faiblesse: s ? 1 - s.bon / s.vu : null, vu: s ? s.vu : 0 });
      });
    });
    return { source: 'stmg', type: 'contexte', fiches: fiches };
  }
  function envoyerContexte() { if (!d.frame || !d.pret) return; try { d.frame.contentWindow.postMessage(contexte(), location.origin); } catch (e) { } }

  /* ---- cadre ---- */
  function theme() { try { return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return 'light'; } }
  function couleurs(t, couleur) {
    if (!d.cadre) return;
    d.cadre.dataset.theme = t === 'dark' ? 'dark' : 'light';
    if (!d.ouvert) return;
    const c = /^#[0-9a-f]{6}$/i.test(couleur || '') ? couleur : FOND[d.cadre.dataset.theme];
    d.metas.forEach(function (m) { m[0].setAttribute('content', c); });
  }
  function marges() {
    if (!d.cadre || !d.frame || !d.pret) return;
    let v = [0, 0, 0, 0];
    try {
      const doc = d.frame.contentDocument, t = doc.createElement('div');
      t.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
      doc.body.appendChild(t);
      const cs = d.frame.contentWindow.getComputedStyle(t);
      v = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(function (x) { return parseFloat(x) || 0; });
      t.remove();
    } catch (e) { }
    ['haut', 'droite', 'bas', 'gauche'].forEach(function (n, i) { d.cadre.style.setProperty('--dossier-' + n, v[i] + 'px'); });
  }
  function adresse(vue, param, sub) { return './dossier/?embed=1' + (vue ? '#' + vue + (param ? '/' + encodeURIComponent(param) : '') + (sub ? '/' + encodeURIComponent(sub) : '') : ''); }
  function charger(vue, param, sub) {
    if (d.frame) d.frame.remove();
    const f = document.createElement('iframe');
    f.title = 'Mon dossier Parcoursup'; f.src = adresse(vue, param, sub);
    d.frame = f; d.pret = false; d.attente = null;
    d.cadre.appendChild(f);
    const retour = d.cadre.querySelector('.dossier-retour'), lent = d.cadre.querySelector('.dossier-lent');
    retour.hidden = false; lent.hidden = true;
    clearTimeout(d.garde);
    d.garde = setTimeout(function () { if (!d.pret) lent.hidden = false; }, 7000);
  }
  function creer() {
    const c = el('div', 'dossier-cadre ferme'); c.id = 'dossier-cadre'; c.dataset.theme = theme();
    c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Mon dossier Parcoursup');
    const retour = el('button', 'dossier-retour', '‹ STMG'); retour.type = 'button'; retour.setAttribute('aria-label', 'Fermer mon dossier et revenir à l’app STMG');
    retour.addEventListener('click', quitter);
    const lent = el('div', 'dossier-lent'); lent.hidden = true;
    lent.appendChild(el('p', null, 'Le dossier met du temps à s’ouvrir. Vérifie ta connexion, puis réessaie.'));
    const re = el('button', null, 'Réessayer'); re.type = 'button'; re.addEventListener('click', function () { charger(''); });
    lent.appendChild(re);
    const sr = el('div', 'dossier-sr'); sr.setAttribute('aria-live', 'polite');
    c.appendChild(retour); c.appendChild(lent); c.appendChild(sr);
    document.body.appendChild(c);
    d.cadre = c;
  }
  function aller(vue, param, sub) {
    if (!d.frame) return;
    if (!d.pret) { d.attente = { vue: vue, param: param, sub: sub }; return; }
    try { d.frame.contentWindow.postMessage({ source: 'stmg', type: 'aller', vue: vue || 'tableau', param: param || '', sub: sub || '' }, location.origin); } catch (e) { }
  }
  function annoncer(t) {
    let z = d.cadre && d.cadre.querySelector('.dossier-sr');
    if (!z) { z = $('dossier-sr-tmp'); if (!z) { z = el('div', 'dossier-sr'); z.id = 'dossier-sr-tmp'; z.setAttribute('aria-live', 'polite'); document.body.appendChild(z); } }
    z.textContent = ''; setTimeout(function () { z.textContent = t; }, 50);
  }
  function autreOuvert() { return AUTRES.some(function (k) { return html.classList.contains(k); }) || (html.classList.contains('sommet-ouvert') && !d.ouvert); }
  function ouvrir(vue, param, sub) {
    if (!d.cadre) creer();
    if (!d.frame) charger(vue, param, sub); else aller(vue, param, sub);
    if (d.ouvert) return;
    d.ouvert = true;
    d.focus = document.activeElement;
    d.metas = Array.prototype.map.call(document.querySelectorAll('meta[name="theme-color"]'), function (m) { return [m, m.getAttribute('content')]; });
    html.classList.add('dossier-ouvert', 'sommet-ouvert');   // sommet-ouvert : la page devient inerte pour les autres modules (pastille, séance), comme sous le cadre Maths
    const page = document.querySelector('.page'); if (page) page.inert = true;
    void d.cadre.offsetWidth;
    d.cadre.classList.remove('ferme');
    couleurs(theme());
    marges();
    try { d.frame.focus({ preventScroll: true }); } catch (e) { }
  }
  function fermer() {
    if (!d.ouvert) return;
    d.ouvert = false; d.pousse = false;
    clearTimeout(d.filet);
    d.cadre.classList.add('ferme');
    html.classList.remove('dossier-ouvert', 'sommet-ouvert');
    const page = document.querySelector('.page'); if (page) page.inert = AUTRES.some(function (k) { return html.classList.contains(k); });
    d.metas.forEach(function (m) { m[0].setAttribute('content', m[1]); }); d.metas = [];
    carte();
    let f = d.focus; d.focus = null;
    if (f && !document.contains(f) && f.id) f = $(f.id);          // la carte vient d'être redessinée : on retrouve le bouton par son id
    try { if (f && document.contains(f) && f.focus) f.focus({ preventScroll: true }); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { }
    const apres = d.apres; d.apres = null;
    if (apres) setTimeout(function () { executer(apres); }, 0);
  }
  function executer(hash) {
    if (hash === '__ds') { try { if (window.__stmgDS && window.__stmgDS.accueil) window.__stmgDS.accueil(); } catch (e) { } return; }
    if (/^#[a-z0-9/-]+$/i.test(hash)) location.hash = hash;
  }
  function quitter(apres) {
    if (!d.ouvert) return;
    if (typeof apres === 'string') d.apres = apres;
    const sansDiese = function () { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } fermer(); };
    if (!d.pousse) { sansDiese(); return; }
    history.back();
    clearTimeout(d.filet);
    d.filet = setTimeout(function () { if (d.ouvert && RE.test(location.hash)) sansDiese(); }, 600);
  }
  function sync(e) {
    const m = RE.exec(location.hash);
    if (!m) { fermer(); return; }
    if (!d.ouvert && autreOuvert()) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch (x) { }
      annoncer('Ferme d’abord l’écran ouvert, puis rouvre ton dossier.');
      return;
    }
    if (!d.ouvert) {
      let avant = '';
      if (e && e.oldURL) { const i = e.oldURL.indexOf('#'); avant = i === -1 ? '' : e.oldURL.slice(i); if (avant === '#') avant = ''; }
      d.avant = RE.test(avant) ? '' : avant;
      d.pousse = !!e;
    }
    let vue = m[1] || '', param = m[2] || '', sub = m[3] || '';
    try { param = decodeURIComponent(param); sub = decodeURIComponent(sub); } catch (x) { }
    ouvrir(vue, param, sub);
  }
  window.addEventListener('hashchange', sync);
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !d.frame || e.source !== d.frame.contentWindow) return;
    const m = e.data; if (!m || m.source !== 'dsp') return;
    if (m.type === 'pret') {
      d.pret = true; clearTimeout(d.garde);
      d.cadre.querySelector('.dossier-retour').hidden = true;
      d.cadre.querySelector('.dossier-lent').hidden = true;
      couleurs(m.theme, m.couleur); marges(); envoyerContexte();
      if (d.attente) { const a = d.attente; d.attente = null; aller(a.vue, a.param, a.sub); }
      if (d.ouvert) { try { d.frame.focus({ preventScroll: true }); } catch (x) { } }
    }
    else if (m.type === 'theme') couleurs(m.theme, m.couleur);
    else if (m.type === 'fermer') quitter();
    else if (m.type === 'aller') quitter(String(m.hash || ''));
  });
  window.addEventListener('resize', function () { if (d.ouvert) marges(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !d.ouvert) return;
    if (document.querySelector('#ia-modal, #sauve-modal, #ech-modal, #profil-modal')) return;
    e.preventDefault(); quitter();
  });
  window.addEventListener('storage', function (e) {
    if (e.key && e.key !== 'stmg-dossier' && !/^(stmg-(fiches-done|quiz-stats|echeances|ds-hist|seances))$/.test(e.key)) return;
    if (!d.ouvert) carte();
    if (e.key !== 'stmg-dossier') envoyerContexte();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !d.ouvert) carte(); });
  (function () { const champ = $('search'); if (champ) champ.addEventListener('input', function () { const c = $('dossier-carte'); if (c) c.hidden = !!champ.value.trim(); }); })();

  window.__stmgDossier = { ouvrir: function (vue) { location.hash = '#dossier' + (vue ? '/' + vue : ''); }, fermer: quitter, etat: d, carte: carte, contexte: contexte };
  carte();
  sync(null);
})();

/* ===== Espace Albert : onglet « Albert » de l'app STMG, filet qui survit aux déploiements =====
   index.html et maths/ sont régénérés par le script de déploiement ; dossier/ ne l'est jamais et ce fichier est
   déjà chargé par le crochet porté dans les sources. On y garantit donc, même si les crochets « Espace Albert »
   ont disparu de index.html ou de maths/app.js :
     - le bouton #mode-albert (après #mode-maths), qui ouvre #sommet/albert ;
     - le retrait du lien Albert de la matière Maths ;
     - dans le cadre maths (même origine) : l'espace Albert (html.espace-albert, sans la navigation des maths)
       sur #sommet/albert, sa sortie sur #sommet, et plus de carte Albert dans les écrans des maths.
   Tout est idempotent : si maths/app.js gère déjà l'espace, les deux mécanismes posent les mêmes classes. */
(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const ALB = /^albert/;

  (function () {
    const m = $('mode-maths'); if (!m) return;
    if (!$('mode-albert')) {
      const b = document.createElement('button');
      b.id = 'mode-albert'; b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
      b.textContent = '🎯 Albert';
      b.addEventListener('click', function () { location.hash = '#sommet/albert'; });
      m.insertAdjacentElement('afterend', b);
    }
    const l = $('albert-lien-maths'); if (l) l.remove();
  })();

  function cadre() {
    const f = document.querySelector('#sommet-cadre iframe');
    try { return f && f.contentDocument && f.contentDocument.documentElement && f.contentWindow.nav ? f : null; } catch (e) { return null; }
  }
  function styler(doc) {
    if (doc.getElementById('espace-albert-filet')) return;
    const s = doc.createElement('style'); s.id = 'espace-albert-filet';
    s.textContent = 'html.espace-albert #tabbar,html.espace-albert .topnav,html.espace-albert #ring-day,html.espace-albert #head-count{display:none!important}' +
      'html:not(.espace-albert) .alb-carte{display:none!important}';
    doc.head.appendChild(s);
  }
  function appliquer() {
    const f = cadre(); if (!f) return false;
    const doc = f.contentDocument, w = f.contentWindow, racine = doc.documentElement;
    styler(doc);
    const veut = location.hash === '#sommet/albert';
    if (!veut && location.hash !== '#sommet') return true;           // cadre fermé : on ne touche à rien
    const avant = racine.classList.contains('espace-albert');
    racine.classList.toggle('espace-albert', veut);
    try { if (veut) w.sessionStorage.setItem('mzs-espace', 'albert'); else w.sessionStorage.removeItem('mzs-espace'); } catch (e) { }
    const b = doc.getElementById('brand');
    if (b) { b.textContent = veut ? 'Albert School' : 'De zéro au sommet'; b.dataset.v = veut ? 'albert' : 'accueil'; }
    const v = (w.vueCourante && w.vueCourante.v) || '';
    try {
      if (veut && !ALB.test(v)) { w.nav('albert', { remplace: v === 'onboarding' }); return false; }   // revérifié au tour suivant
      if (!veut && avant && ALB.test(v)) w.nav('accueil');
    } catch (e) { return false; }
    return true;
  }
  let essai = 0;
  function bientot() {
    clearTimeout(essai);
    let n = 0;
    (function boucle() { if (appliquer() || ++n > 40) return; essai = setTimeout(boucle, 250); })();   // jusqu'à 10 s, le temps que le cadre démarre
  }
  window.addEventListener('hashchange', function () { if (/^#sommet(\/albert)?$/.test(location.hash)) bientot(); });
  /* le cadre est (re)chargé : on réapplique dès qu'il est prêt */
  new MutationObserver(function () {
    const f = document.querySelector('#sommet-cadre iframe');
    if (f && !f.dataset.espaceAlbert) { f.dataset.espaceAlbert = '1'; f.addEventListener('load', bientot); }
  }).observe(document.body, { childList: true, subtree: true });
  if (/^#sommet(\/albert)?$/.test(location.hash)) bientot();
})();

/* ===== Outils de révision : Flashcards (dossier/cartes/) et Pomodoro (dossier/pomodoro/) =====
   Même principe que l'espace Albert : tout vit dans dossier/, que le déploiement ne régénère jamais.
   Onglets #mode-<id> sur grand écran ; sur téléphone la barre de modes est pleine, des boutons prennent place dessous.
   Un cadre fermé est masqué, jamais détruit : le minuteur et ses sonneries continuent quand on revient aux fiches. */
(function () {
  'use strict';
  const m = document.getElementById('mode-maths'); if (!m || document.getElementById('mode-pomodoro')) return;
  const html = document.documentElement, barre = m.parentNode;
  const OUTILS = [{ id: 'cartes', nom: 'Cartes', icone: '🃏', titre: 'Flashcards' }, { id: 'pomodoro', nom: 'Pomodoro', icone: '🍅', titre: 'Pomodoro' }];
  const st = document.createElement('style');
  st.textContent = '#outils-bande{display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-top:.6rem}#outils-bande button{min-height:44px;border-radius:99px;font-weight:600}' +
    '@media(max-width:979px){html:not(.epure) #mode-pomodoro,html:not(.epure) #mode-cartes{display:none}html:not(.epure) #outils-bande{display:grid}}' +
    '.outil-cadre{position:fixed;inset:0;z-index:92}#pomodoro-cadre{background:#ff9a7a}@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) #pomodoro-cadre{background:#3a0f12}}:root[data-theme="dark"] #pomodoro-cadre{background:#3a0f12}#cartes-cadre{background:#ffd84d}@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) #cartes-cadre{background:#1c1728}}:root[data-theme="dark"] #cartes-cadre{background:#1c1728}.outil-cadre[hidden]{display:block;visibility:hidden;pointer-events:none}' +
    '.outil-cadre iframe{display:block;width:100%;height:100%;border:0}html.outil-ouvert,html.outil-ouvert body{overflow:hidden}@media print{.outil-cadre,#outils-bande{display:none!important}}';
  document.head.appendChild(st);
  const cadres = {};
  let ouvert = null, focus = null, apres = '';
  function creer(o) {
    const c = document.createElement('div'); c.id = o.id + '-cadre'; c.className = 'outil-cadre';
    c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', o.titre);
    const f = document.createElement('iframe'); f.title = o.titre; f.allow = 'autoplay; clipboard-write'; f.src = './dossier/' + o.id + '/';
    c.appendChild(f); document.body.appendChild(c);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./dossier/sw.js').catch(function () { });
    return c;
  }
  function ouvrir(o) {
    if (ouvert || html.classList.contains('sommet-ouvert')) return;
    let c = cadres[o.id];
    if (!c) {
      c = cadres[o.id] = creer(o);
    } else c.firstChild.contentWindow.postMessage({ source: 'stmg', type: 'ouvert' }, location.origin);
    ouvert = c; focus = document.activeElement; c.hidden = false;
    html.classList.add('outil-ouvert', 'sommet-ouvert');
    const page = document.querySelector('.page'); if (page) page.inert = true;
    try { history.pushState({ outil: 1 }, ''); } catch (e) { }
    c.firstChild.focus();
  }
  function fermer() {
    if (!ouvert) return;
    ouvert.hidden = true; ouvert = null;
    html.classList.remove('outil-ouvert', 'sommet-ouvert');
    const page = document.querySelector('.page'); if (page) page.inert = html.classList.contains('seance-ouverte');
    if (focus && document.contains(focus)) focus.focus({ preventScroll: true });
    const h = apres; apres = '';
    if (h) setTimeout(function () { if (location.hash === h) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } } location.hash = h; }, 0);
  }
  /* Le Pomodoro peut aussi s'ouvrir par-dessus une séance, les cartes ou les maths, depuis le coin de l'écran :
     sans toucher à l'historique ni à ce qui est ouvert dessous, qu'on retrouve tel quel en le refermant. */
  let dessus = null, focusDessus = null;
  function ouvrirDessus(o) {
    if (dessus) return;
    let c = cadres[o.id]; const neuf = !c;
    if (neuf) c = cadres[o.id] = creer(o);
    else c.firstChild.contentWindow.postMessage({ source: 'stmg', type: 'ouvert' }, location.origin);
    dessus = c; focusDessus = document.activeElement; c.hidden = false; c.classList.add('dessus'); html.classList.add('pomodoro-dessus'); c.firstChild.focus();
  }
  function fermerDessus() {
    if (!dessus) return;
    dessus.hidden = true; dessus.classList.remove('dessus'); dessus = null; html.classList.remove('pomodoro-dessus');
    if (focusDessus && document.contains(focusDessus)) focusDessus.focus({ preventScroll: true });
  }
  window.addEventListener('popstate', fermerDessus);
  function quitter() { if (history.state && history.state.outil) history.back(); else fermer(); }
  window.addEventListener('popstate', fermer);
  window.addEventListener('message', function (e) {
    if (dessus && e.origin === location.origin && e.source === dessus.firstChild.contentWindow) { if (e.data && e.data.type === 'fermer') fermerDessus(); return; }
    if (!ouvert || e.origin !== location.origin || e.source !== ouvert.firstChild.contentWindow || !e.data) return;
    if (e.data.type === 'fermer') quitter();
    else if (e.data.type === 'fiche' && /^[a-z0-9-]+$/i.test(e.data.id || '')) { apres = '#' + e.data.id; quitter(); }
  });
  /* DATA est un const du script de l'app, invisible depuis un cadre : on passe aux cartes les vrai/faux expliqués */
  window.__stmgVraiFaux = function () {
    try {
      return [].concat.apply([], DATA.map(function (x) { return x.questions; })).filter(function (q) {
        if (q.vars || !q.explication) return false;
        /* vrai/faux : seulement les phrases fausses, à corriger (une phrase vraie se devine une fois sur deux) */
        if (q.type === 'vf') return q.bonne === false;
        /* QCM posés sans leurs choix : on écarte ceux qui n'ont de sens qu'avec eux, et les simples définitions */
        return q.type === 'qcm' && Array.isArray(q.options) && /\?\s*$/.test(q.q) && !/parmi|laquelle|lequel|lesquel|suivant|ci-dessous|ci-contre|\bvraie?\b|\bfauss?e?\b|exacte?\b|correcte?\b|pertinente?\b|ne .{0,40}\bpas\b|^qu[’']est-ce qu|^que signifie|^que désigne|combien d/i.test(q.q) && !/ci-dessus|toutes ces|aucune de|réponses? [a-d]\b/i.test(q.options.join(' '));
      }).map(function (q) { return { id: q.id, t: q.type, f: q.chap, q: q.q, b: q.type === 'qcm' ? q.options[q.bonne] : '', r: q.explication }; });
    } catch (e) { return []; }
  };
  const bande = document.createElement('div'); bande.id = 'outils-bande';
  function bouton(o, id) { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.textContent = o.icone + ' ' + (id.indexOf('mode-') ? o.titre : o.nom); b.addEventListener('click', function () { ouvrir(o); }); return b; }
  OUTILS.forEach(function (o) {
    const b = bouton(o, 'mode-' + o.id); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); barre.appendChild(b);
    bande.appendChild(bouton(o, 'bande-' + o.id));
  });
  (barre.closest('.mode-row') || barre).insertAdjacentElement('afterend', bande);

  /* ---- le minuteur dans le coin : discret pendant le travail, il se montre quelques secondes à chaque changement ----
     Il relit la session enregistrée par le Pomodoro (stmg-pomodoro) et la fait avancer sans jamais l'écrire. */
  const CLE = 'stmg-pomodoro', coin = document.createElement('button'), txt = document.createElement('span'), jauge = document.createElement('i');
  coin.type = 'button'; coin.id = 'pomo-coin'; coin.hidden = true; coin.appendChild(txt); coin.appendChild(jauge); document.body.appendChild(coin);
  const sc = document.createElement('style');
  sc.textContent = '.outil-cadre.dessus{z-index:1200}' +
    '#pomo-coin{position:fixed;z-index:1100;left:calc(12px + env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));min-height:0;margin:0;padding:6px 12px 9px;border:0;border-radius:12px;overflow:hidden;background:#5c1d1f;color:#fff3ea;font:700 13px/1.3 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;font-variant-numeric:tabular-nums;cursor:pointer;opacity:.72;transition:opacity .25s,background .4s,font-size .2s}' +
    '#pomo-coin[hidden],html.pomodoro-dessus #pomo-coin{display:none}#pomo-coin::before{content:"";position:absolute;inset:0}#pomo-coin i{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:0 50%;background:#ff6a4a}' +
    '#pomo-coin:hover,#pomo-coin:focus-visible,#pomo-coin[data-k="pause"],#pomo-coin[data-k="fin"]{opacity:1}#pomo-coin:focus-visible{outline:3px solid #ffd84d;outline-offset:2px}' +
    '#pomo-coin[data-k="pause"]{background:#0a6b48;color:#fff}#pomo-coin[data-k="pause"] i{background:#8fdcab}#pomo-coin[data-k="fin"]{background:#ffd84d;color:#3b2800}#pomo-coin[data-k="fin"] i{background:none}' +
    '@media(max-width:980px){html.seance-ouverte #pomo-coin,html.cours-ouvert #pomo-coin{bottom:calc(80px + env(safe-area-inset-bottom,0px))}}#pomo-coin.annonce{opacity:1;font-size:18px;padding:12px 18px 14px}@media(prefers-reduced-motion:reduce){#pomo-coin{transition:none}}@media print{#pomo-coin{display:none!important}}';
  document.head.appendChild(sc);
  let avant = null, finVue = false, minuteur = 0;
  function lireSession() {
    let S; try { S = JSON.parse(localStorage.getItem(CLE)); } catch (e) { }
    if (!S || !Array.isArray(S.b) || !S.b.length || S.v !== 2 || S.arret) return null;
    const n = Date.now(), L = S.b; let i = S.i, t = S.t0, fin = 0;
    while (L[i] && !S.p && n >= t + L[i].d) {
      const at = t + L[i].d; let j = i + 1;
      while (L[j] && L[j].k === 'w' && L[j].d - (L[j].u || 0) < 60000) j++;
      i = j; t = at - (L[j] && L[j].k === 'w' ? L[j].u || 0 : 0); fin = at;
    }
    const b = L[i];
    if (!b) return n - (fin || L[L.length - 1].z || 0) < 18e5 ? { k: 'fin' } : null;
    if (S.p && n - S.p > 432e5) return null;
    const passe = Math.max(0, (S.p || n) - t);
    return { k: b.k === 'w' ? 'w' : 'pause', n: b.n, i: i, fige: !!S.p, reste: t > n && !S.p ? t - n : b.d - passe, part: passe / b.d, attend: t > n && !S.p && !b.u };
  }
  function coinMaj() {
    const s = lireSession(), cadre = cadres.pomodoro, visible = cadre && !cadre.hidden;
    if (visible) { avant = s && s.k + s.i; if (s && s.k === 'fin') finVue = true; }
    if (s && s.k !== 'fin') finVue = false;
    if (!s || visible || (s.k === 'fin' && finVue)) { coin.hidden = true; coin.classList.remove('annonce'); if (!s) avant = null; return; }
    const cle = s.k + s.i, change = avant !== null && cle !== avant; avant = cle;
    if (change) { coin.classList.add('annonce'); clearTimeout(minuteur); minuteur = setTimeout(function () { coin.classList.remove('annonce'); coinMaj(); }, 12000); }
    const x = Math.max(0, Math.ceil(s.reste / 1000)), h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60);
    const temps = (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x % 60).padStart(2, '0'), dit = coin.classList.contains('annonce');
    txt.textContent = s.k === 'fin' ? 'Session terminée' : s.attend ? 'Début dans ' + temps : (dit ? (s.k === 'pause' ? 'C’est la pause ' : 'On reprend : ' + s.n + ' ') : s.k === 'pause' ? 'Pause ' : '') + temps + (s.fige ? ' ⏸' : '');
    jauge.style.transform = 'scaleX(' + (s.k === 'fin' || s.attend ? 0 : Math.min(1, s.part)) + ')';
    coin.dataset.k = s.k; coin.setAttribute('aria-label', 'Ouvrir le Pomodoro, ' + txt.textContent); coin.hidden = false;
  }
  coin.addEventListener('click', function () {
    const o = OUTILS[1], libre = !ouvert && !/(^|\s)(sommet-ouvert|seance-ouverte|cours-ouvert)(\s|$)/.test(html.className) && !document.querySelector('.cours-panneau:not([hidden]),.cj-visio:not([hidden])');
    if (libre) ouvrir(o); else ouvrirDessus(o);
    coinMaj();
  });
  coinMaj(); setInterval(coinMaj, 500); document.addEventListener('visibilitychange', coinMaj);
})();

/* ===== Épure : l'app réduite à l'essentiel =====
   Rien n'est supprimé du code ni du suivi : on masque, on regroupe, et un lien en pied de page rend l'affichage complet
   (stmg-epure = 'non'). Vit dans dossier/ pour survivre aux déploiements.
     - onglets : Fiches, Cartes, DS, Concours (Maths, Albert, Logique, Mon dossier), Pomodoro ; plus d'Exercices ;
     - fiches : une matière à la fois (toutes pendant une recherche) ;
     - accueil : « Révisions du jour » et « Cours du jour » repliés, carte du dossier dans le menu Concours. */
(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); }, html = document.documentElement;
  const barre = document.querySelector('.mode-switch'), pied = document.querySelector('.site-foot'), CLE = 'stmg-epure';
  if (!barre || !$('mode-fiches')) return;
  let actif = true; try { actif = localStorage.getItem(CLE) !== 'non'; } catch (e) { }
  if (pied) {
    const p = document.createElement('p'), b = document.createElement('button');
    b.type = 'button'; b.id = 'epure-bascule'; b.textContent = actif ? 'Revenir à l’affichage complet' : 'Passer à l’affichage allégé';
    b.addEventListener('click', function () { try { localStorage.setItem(CLE, actif ? 'non' : 'oui'); } catch (e) { } location.reload(); });
    p.appendChild(b); pied.appendChild(p);
  }
  if (!actif) return;

  const st = document.createElement('style');
  st.textContent = [
    '#mode-quiz,#mode-maths,#mode-albert,#mode-logique,#mode-dossier,#dossier-carte,#toggle-all,.brand .sub,.brand-mark,.m-intro,.train-row',
    '.progress>span:last-child,.site-foot>p:first-child'
  ].map(function (x) { return 'html.epure ' + x.split(',').join(',html.epure ') + '{display:none!important}'; }).join('') +
    'html.epure:not(.cherche) section.matiere:not(.vue){display:none}' +
    'html.epure .tabs a.vue{background:color-mix(in srgb,var(--acc) 22%,var(--card));font-weight:700}' +
    'html.epure .plie>:not(.pli-tete){display:none!important}html.epure .pli-tete{cursor:pointer}' +
    'html.epure .pli-tete::after{content:"▾";margin-left:.6rem;color:var(--muted);transition:transform .15s}html.epure section:not(.plie)>.pli-tete::after{transform:rotate(180deg)}' +
    'html.epure .pli-tete:focus-visible{outline:3px solid var(--acc-main,#3454D1);outline-offset:-3px}' +
    '#menu-concours{position:absolute;z-index:60;display:grid;gap:.2rem;min-width:210px;padding:.4rem;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 34px rgba(0,0,0,.22)}#menu-concours[hidden]{display:none}' +
    '#menu-concours button{min-height:44px;text-align:left;border:0;border-radius:10px;background:transparent;color:var(--ink);font-weight:600;padding:.5rem .8rem}#menu-concours button:hover,#menu-concours button:focus-visible{background:color-mix(in srgb,var(--ink) 9%,transparent)}';
  document.head.appendChild(st);
  html.classList.add('epure');

  /* ---- onglets ---- */
  const c = document.createElement('button');
  c.type = 'button'; c.id = 'mode-concours'; c.textContent = '🎯 Concours'; c.setAttribute('aria-haspopup', 'menu'); c.setAttribute('aria-expanded', 'false');
  ['mode-fiches', 'mode-cartes', 'mode-ds'].forEach(function (id) { if ($(id)) barre.appendChild($(id)); });
  barre.appendChild(c); if ($('mode-pomodoro')) barre.appendChild($('mode-pomodoro'));
  const menu = document.createElement('div'); menu.id = 'menu-concours'; menu.setAttribute('role', 'menu'); menu.hidden = true;
  [['mode-maths', '🏔️ Maths'], ['mode-albert', '🎯 Albert School'], ['mode-logique', '🧠 Logique'], ['mode-dossier', '📁 Mon dossier']].forEach(function (x) {
    if (!$(x[0])) return;
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.textContent = x[1];
    b.addEventListener('click', function () { basculer(false); c.focus(); $(x[0]).click(); });
    menu.appendChild(b);
  });
  document.body.appendChild(menu);
  function basculer(o) {
    menu.hidden = !o; c.setAttribute('aria-expanded', String(o));
    if (!o) return;
    const r = c.getBoundingClientRect(), l = menu.offsetWidth;
    menu.style.top = r.bottom + scrollY + 8 + 'px'; menu.style.left = Math.max(8, Math.min(r.left + r.width / 2 - l / 2, html.clientWidth - l - 8)) + 'px';
    menu.firstChild.focus();
  }
  c.addEventListener('click', function (e) { e.stopPropagation(); basculer(menu.hidden); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) basculer(false); });
  window.addEventListener('resize', function () { if (!menu.hidden) basculer(false); });
  menu.addEventListener('keydown', function (e) {
    const L = Array.prototype.slice.call(menu.children), i = L.indexOf(document.activeElement);
    if (e.key === 'Escape') { basculer(false); c.focus(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); L[(i + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus(); }
  });

  /* ---- cartes d'accueil repliées sous leur titre (les modules redessinent leur contenu : on suit les changements) ---- */
  [['seance-jour', '.ra-tete'], ['cj-jour', '.ag-head']].forEach(function (x) {
    const s = $(x[0]); if (!s) return;
    s.classList.add('plie');
    const tete = function () {
      const t = s.querySelector(x[1]); if (!t) return;
      if (!t.classList.contains('pli-tete')) t.classList.add('pli-tete');
      const o = String(!s.classList.contains('plie'));
      if (t.getAttribute('aria-expanded') !== o) { t.setAttribute('role', 'button'); t.tabIndex = 0; t.setAttribute('aria-expanded', o); }
    };
    const agir = function (e) {
      const t = e.target.closest('.pli-tete'); if (!t || !s.contains(t) || (e.target !== t && e.target.closest('button,a,input,select'))) return;
      if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
      s.classList.toggle('plie'); tete();
    };
    s.addEventListener('click', agir); s.addEventListener('keydown', agir);
    new MutationObserver(tete).observe(s, { childList: true, subtree: true });
    tete();
  });

  /* ---- une matière à la fois ---- */
  const secs = Array.prototype.slice.call(document.querySelectorAll('section.matiere')), VUE = 'stmg-matiere-vue', champ = $('search');
  function voir(id) {
    if (!secs.some(function (s) { return s.id === id; })) return false;
    secs.forEach(function (s) { s.classList.toggle('vue', s.id === id); });
    document.querySelectorAll('.tabs a').forEach(function (a) { const v = a.getAttribute('href') === '#' + id; a.classList.toggle('vue', v); if (v) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    try { localStorage.setItem(VUE, id); } catch (e) { }
    return true;
  }
  function suivre(hash) {
    let id = ''; try { id = decodeURIComponent(String(hash).slice(1)); } catch (e) { return false; }
    const el = /^[a-z0-9-]+$/i.test(id) && $(id), s = el && el.closest('section.matiere');
    return !!s && voir(s.id);
  }
  /* toute ouverture de fiche passe par l'adresse : hash, ou history.replaceState dans les modules de l'app */
  const remplacer = history.replaceState;
  history.replaceState = function (e, t, u) { const r = remplacer.apply(this, arguments); if (typeof u === 'string' && u.charAt(0) === '#') suivre(u); return r; };
  window.addEventListener('hashchange', function () { suivre(location.hash); }, true);
  document.addEventListener('click', function (e) { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) suivre(a.getAttribute('href')); }, true);
  if (champ) champ.addEventListener('input', function () { html.classList.toggle('cherche', !!champ.value.trim()); });
  if (champ && champ.value.trim()) html.classList.add('cherche');
  let garde = ''; try { garde = localStorage.getItem(VUE) || ''; } catch (e) { }
  if (suivre(location.hash)) {
    const el = $(decodeURIComponent(location.hash.slice(1)));
    setTimeout(function () { const t = document.querySelector('.tabs'); window.scrollTo({ top: Math.max(0, scrollY + el.getBoundingClientRect().top - (t ? t.getBoundingClientRect().height : 0) - 12), behavior: 'instant' }); }, 80);
  } else if (!voir(garde)) voir(secs[0] ? secs[0].id : '');
})();
