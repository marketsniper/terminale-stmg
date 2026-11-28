/* ===== Maths · Logique : 40 minutes par jour, en 4 blocs de 10 minutes =====
   Onglet « Logique » de l'app STMG (édition d'Ilan), ouvert dans l'espace « logique » de l'app maths (app.js).
   Aucune banque d'énigmes à part : chaque bloc tire ses questions dans les générateurs de la piste Albert
   (window.ALBERT_SKILLS), qui résolvent eux-mêmes chaque énoncé et sont vérifiés par leur banc.
   Correction immédiate après chaque réponse (entraînement, pas examen). Le chrono de 10 min court pendant la
   lecture de la correction ; à zéro, la question affichée se termine, puis le bloc s'arrête.
   Niveau par bloc (palier 1 à 5, départ 1) : +1 après 3 bonnes réponses d'affilée, −1 après 2 erreurs d'affilée.
   Jamais record() ni skillId : ni altitude, ni maîtrise des compétences Albert ; seulement S.logique.
   Script classique : portée globale partagée. Ce fichier déclare : vLogique, runLogique. Le reste est préfixé _log. */
'use strict';

const _logMIN = 10;                       // minutes par bloc
const _logBLOCS = [
  {id: 'enigmes', nom: 'Énigmes', icone: 'lightbulb',
   but: 'Casse-têtes : pire des cas, parité, plus grand ou plus petit possible, calendriers et horloges, échanges.',
   skills: ['alb-21-tiroirs', 'alb-19-parite-invariants', 'alb-23-optimisation', 'alb-14-calendriers-horloges', 'alb-13-permutations']},
  {id: 'suites', nom: 'Suites logiques', icone: 'path',
   but: 'Trouver la règle d\'une suite de nombres ou de lettres, et les cycles qui se répètent.',
   skills: ['alb-25-suites-logiques', 'alb-10-suites-recurrences', 'alb-08-unites-cycles-restes']},
  {id: 'deduction', nom: 'Déduction', icone: 'magnifying-glass',
   but: 'Si… alors, menteurs et témoins, classements, grilles à remplir.',
   skills: ['alb-16-logique', 'alb-24-classements', 'alb-26-grilles']},
  {id: 'espace', nom: 'Espace et calcul', icone: 'compass',
   but: 'Voir dans l\'espace (pliages, cubes, dés) et calculer vite de tête.',
   skills: ['alb-29-visuel-2d', 'alb-28-cubes-espace', 'alb-04-ordres-grandeur', 'alb-02-calcul-mental']}
];

function _logL(){ return S.logique || {niv: {}, jours: {}}; }
function _logN(x){ const n = Number(x); return isFinite(n) ? n : 0; }
function _logBloc(id){ return _logBLOCS.find(b => b.id === id) || null; }
function _logPool(b){ return (window.ALBERT_SKILLS || []).filter(s => s && b.skills.indexOf(s.id) >= 0 && typeof s.gen === 'function'); }
function _logSkill(id){ return (window.ALBERT_SKILLS || []).find(s => s && s.id === id) || null; }
function _logNiv(id){ return Math.max(1, Math.min(5, Math.round(_logN(_logL().niv[id])) || 1)); }
function _logJour(k){ return (_logL().jours || {})[k] || {}; }
/* Minutes passées sur un bloc un jour donné (plafonnées à 10 : relancer un bloc ne compte pas double). */
function _logMinutes(k, id){ const x = _logJour(k)[id]; return x ? Math.min(_logMIN, _logN(x.ms) / 60000) : 0; }
function _logFait(k, id){ return _logMinutes(k, id) >= _logMIN - 0.25; }
function _logMinutesJour(k){ return _logBLOCS.reduce((a, b) => a + _logMinutes(k, b.id), 0); }
function _logJourComplet(k){ return _logBLOCS.every(b => _logFait(k, b.id)); }
function _logCle(d){ return todayKey(d); }
function _logIl(n){ const d = new Date(); d.setDate(d.getDate() - n); return d; }
/* Série : jours consécutifs avec les 4 blocs faits, en partant d'aujourd'hui (ou d'hier si aujourd'hui n'est pas fini). */
function _logSerie(){
  let n = 0, i = _logJourComplet(_logCle()) ? 0 : 1;
  while (i < 400 && _logJourComplet(_logCle(_logIl(i)))){ n++; i++; }
  return n;
}
function _logHorloge(ms){ const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function _logTypo(el){ if (el && typeof window.albertTypo === 'function') window.albertTypo(el); }
function _logSuivant(k){ return _logBLOCS.find(b => !_logFait(k, b.id)) || null; }
function _logMin(x){ return Math.round(x) + ' min'; }

/* Une question valable : énoncé et réponse en texte, pas la carte de secours de genFor. */
function _logValable(ex){
  if (!ex || typeof ex.q !== 'string' || typeof ex.a !== 'string' || /n'est pas disponible/.test(ex.q)) return false;
  if (Array.isArray(ex.choix) && ex.choix.length){
    const n = ex.choix.map(normStr);
    return new Set(n).size === n.length && n.indexOf(normStr(ex.a)) >= 0;
  }
  return true;
}
/* Tirage : les compétences du bloc alternent ; un énoncé déjà posé dans ce bloc n'est repris qu'en dernier recours.
   Au palier visé d'abord, puis un cran plus bas, puis plus haut. */
function _logTirer(file, palier, vus){
  const passes = [[palier, true], [palier - 1, true], [palier + 1, true], [palier, false], [palier - 1, false], [palier - 2, false]];
  for (const [p, inedit] of passes){
    if (p < 1 || p > 5) continue;
    for (let k = 0; k < Math.max(file.length * 5, 20); k++){
      const sk = file[k % file.length];
      let ex = null;
      try { ex = genFor(sk, p); } catch(e){ ex = null; }
      if (!_logValable(ex) || (inedit && vus[ex.q])) continue;
      vus[ex.q] = 1;
      file.push(file.splice(file.indexOf(sk), 1)[0]);
      return {sk: sk, ex: ex, p: p};
    }
  }
  return null;
}

/* ---------- 14 derniers jours : minutes par jour (barres de la courbe du test blanc Albert) ---------- */
function _logCourbe(){
  const jours = [];
  for (let i = 13; i >= 0; i--){ const d = _logIl(i); jours.push({d: d, k: _logCle(d)}); }
  const lab = d => { try { return d.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric'}); } catch(e){ return ''; } };
  const resume = jours.map(j => lab(j.d) + ' ' + Math.round(_logMinutesJour(j.k)) + ' min').join(' ; ');
  return '<figure class="alt-courbe">' +
    '<figcaption class="small muted">Minutes par jour sur les 14 derniers jours, aujourd\'hui à droite. Pointillé : 28 min. Objectif : 40.</figcaption>' +
    '<div class="alt-courbe-plot" role="img" aria-label="' + esc(resume) + '">' +
      '<span class="alt-courbe-repere" aria-hidden="true"></span>' +
      jours.map(j => { const m = _logMinutesJour(j.k);
        return '<span class="alt-courbe-bar"' + (m ? '' : ' data-interrompu') + ' style="--h:' + Math.round(100 * Math.min(40, m) / 40) + '"' +
          ' title="' + esc(lab(j.d) + ' · ' + Math.round(m) + ' min') + '"></span>'; }).join('') +
    '</div></figure>';
}

/* ============================================================
   1. Le hub : la séance du jour
   ============================================================ */
function vLogique(){
  const cible = app();
  if (!cible) return;
  setCtx('outil');
  cible.dataset.density = 'outil';
  const k = _logCle(), suivant = _logSuivant(k), fait = _logMinutesJour(k), serie = _logSerie();
  const sem = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + _logMinutesJour(_logCle(_logIl(i))), 0);
  const manque = _logBLOCS.filter(b => !_logPool(b).length);
  cible.innerHTML =
    '<div class="view view-albert view-logique">' +
      '<header><p class="overline">Entraînement quotidien · 4 blocs de ' + _logMIN + ' minutes</p><h1>Logique</h1></header>' +
      '<section class="card card-muted">' +
        '<h2>' + (suivant ? (fait ? 'Encore ' + _logMin(40 - fait) + ' aujourd\'hui' : '40 minutes aujourd\'hui') : 'Séance du jour terminée') + '</h2>' +
        '<p class="small muted">' + (suivant
          ? 'Les blocs s\'enchaînent dans l\'ordre. Chaque bloc dure ' + _logMIN + ' minutes : réponds, lis la correction, passe à la suivante.'
          : 'Les 4 blocs sont faits. Tu peux refaire un bloc si tu veux : ça ne compte pas plus.') + '</p>' +
        '<ul class="badges">' +
          '<li class="badge"><span class="num">' + Math.round(fait) + ' / 40</span><span class="small muted">min aujourd\'hui</span></li>' +
          '<li class="badge"><span class="num">' + serie + '</span><span class="small muted">' + (serie > 1 ? 'jours complets d\'affilée' : 'jour complet d\'affilée') + '</span></li>' +
          '<li class="badge"><span class="num">' + Math.round(sem) + '</span><span class="small muted">min sur 7 jours</span></li>' +
        '</ul>' +
        (suivant ? '<div class="row"><button class="btn-primary lg" type="button" id="log-go"><span>' + (fait ? 'Continuer : ' : 'Commencer : ') + esc(suivant.nom) +
          '</span><span class="ic-wrap">' + ic('arrow-right', 'ic-20') + '</span></button></div>' : '') +
      '</section>' +
      '<section class="coach-sec"><p class="overline">Les 4 blocs</p>' +
        _logBLOCS.map((b, i) => {
          const m = _logMinutes(k, b.id), x = _logJour(k)[b.id], ok = _logFait(k, b.id);
          return '<article class="card log-bloc">' +
            '<p class="overline">' + (i + 1) + ' · ' + _logMIN + ' min · palier ' + _logNiv(b.id) + ' sur 5</p>' +
            '<h3>' + ic(b.icone, 'ic-20') + ' ' + esc(b.nom) + '</h3>' +
            '<p class="small ink-2">' + esc(b.but) + '</p>' +
            '<div class="row"><span class="chip" data-tone="' + (ok ? 'ok' : m ? 'gold' : 'muted') + '">' +
              (ok ? 'Fait' : m ? Math.floor(m) + ' min sur ' + _logMIN : 'À faire') + '</span>' +
              (x && x.n ? '<span class="small muted num">' + _logN(x.ok) + ' / ' + _logN(x.n) + ' justes</span>' : '') +
              '<button class="btn sm" type="button" data-log-bloc="' + b.id + '"' + (_logPool(b).length ? '' : ' disabled') + '>' + (ok || m ? 'Refaire' : 'Lancer') + '</button></div>' +
          '</article>';
        }).join('') +
      '</section>' +
      '<section class="coach-sec"><p class="overline">Tes 14 derniers jours</p>' + _logCourbe() + '</section>' +
      '<details class="alb-plus"><summary>Comment ça marche</summary>' +
        '<ul class="alt-regles">' +
          '<li>Les questions sont du type de celles des tests de logique et des tests d\'admission : QCM, raisonnement sans calculatrice.</li>' +
          '<li>Chaque énoncé est tiré au hasard et résolu par l\'app : il y en a toujours de nouveaux.</li>' +
          '<li>Un niveau par bloc, de 1 à 5. Il monte après 3 bonnes réponses d\'affilée et redescend après 2 erreurs d\'affilée. Il est gardé d\'un jour à l\'autre.</li>' +
          '<li>Feuille et stylo à côté : pose les cas, fais des schémas. Ne passe pas à la suivante sans avoir compris la correction.</li>' +
          '<li>Une erreur que tu veux retravailler : « Ajouter au cahier » à la fin du bloc. Elle revient dans le cahier d\'erreurs.</li>' +
        '</ul></details>' +
      (manque.length ? '<p class="small muted">Bloc indisponible (exercices non chargés) : ' + esc(manque.map(b => b.nom).join(', ')) + '.</p>' : '') +
    '</div>';
  _logTypo(cible);
  const go = $('log-go');
  if (go) go.addEventListener('click', () => { snd.click(); nav('logiqueRun', {bloc: suivant.id, enchaine: true}); });
  cible.querySelectorAll('[data-log-bloc]').forEach(b => b.addEventListener('click', () => {
    snd.click(); nav('logiqueRun', {bloc: b.dataset.logBloc});
  }));
  if (go) try { go.focus({preventScroll: true}); } catch(e){}
}

/* ============================================================
   2. Un bloc de 10 minutes
   ============================================================ */
function runLogique(params){
  const p = params || {};
  const bloc = _logBloc(p.bloc), pool = bloc ? _logPool(bloc) : [];
  if (!bloc || !pool.length){ nav('logique', {remplace: true}); return; }
  const k = _logCle();
  if (typeof figerJour === 'function') figerJour(k);              // un bloc commencé avant minuit compte pour son jour
  const file = R.shuffle(pool), vus = {}, parQ = [];
  let palier = _logNiv(bloc.id), suiteOk = 0, suiteKo = 0, debut = 0, fini = false, tempsFini = false, courant = null, tq = 0, enregistre = 0;
  const limite = () => debut + _logMIN * 60000, reste = () => Math.max(0, limite() - Date.now());

  window.vueCourante.enCours = true;
  window.vueCourante.garde = () => fini;
  /* Sortie en cours de bloc : les réponses et le temps passé sont gardés (ce n'est pas un examen). */
  surQuitter(() => { if (!fini) enregistrer(); if (typeof figerJour === 'function') figerJour(null); });

  /* Écrit le bloc dans S.logique.jours[k][bloc] : on garde la meilleure durée du jour, et on cumule les réponses
     des passages successifs. Appelé une seule fois par passage. */
  function enregistrer(){
    if (enregistre || !debut) return;
    enregistre = 1;
    const L = S.logique, J = L.jours[k] || (L.jours[k] = {}), avant = J[bloc.id] || {n: 0, ok: 0, ms: 0};
    const ms = Math.min(_logMIN * 60000, Date.now() - debut);
    J[bloc.id] = {n: _logN(avant.n) + parQ.length, ok: _logN(avant.ok) + parQ.filter(q => q.ok).length, ms: Math.max(_logN(avant.ms), ms)};
    L.niv[bloc.id] = palier;
    save();
  }

  setCtx('parcours', {title: bloc.nom, count: '', pause: false});
  app().dataset.density = 'outil';

  function demarrer(){
    debut = Date.now();
    app().innerHTML =
      '<section class="view">' +
        '<div class="chrono-bar" id="log-bar">' +
          '<span class="num-l" id="log-temps">' + _logHorloge(reste()) + '</span>' +
          '<span class="num muted" id="log-pos"></span>' +
          '<div class="pbar total" id="log-pbar" role="progressbar" aria-label="Temps écoulé" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="--p:0"><i></i></div>' +
        '</div>' +
        '<div id="log-zone"></div>' +
      '</section>';
    every(250, tic);
    tic();
    poser();
  }

  let derMinute = -1;
  function tic(){
    if (fini) return;
    const r = reste();
    const el = $('log-temps'); if (el) el.textContent = _logHorloge(r);
    const pb = $('log-pbar');
    if (pb){
      const pc = Math.round(100 - 100 * r / (_logMIN * 60000)), m = Math.ceil(r / 60000);
      pb.style.setProperty('--p', String(pc));
      if (m !== derMinute){ derMinute = m; pb.setAttribute('aria-valuenow', String(pc)); pb.setAttribute('aria-valuetext', 'Temps restant : ' + m + (m > 1 ? ' minutes' : ' minute')); }
    }
    if (r <= 0 && !tempsFini){
      tempsFini = true;
      const b = $('log-bar'); if (b) b.classList.add('alarm');
      if (courant) toast('Temps écoulé : termine cette question.', {tone: 'info', icon: 'clock-countdown'});
      else finir();
    }
  }

  function poser(){
    if (fini || window.vueCourante.v !== 'logiqueRun') return;
    if (tempsFini){ finir(); return; }
    courant = _logTirer(file, palier, vus);
    if (!courant){ finir(); return; }
    const i = parQ.length + 1;
    setCtx('parcours', {title: bloc.nom, count: 'Q ' + i, pause: false});
    const pos = $('log-pos'); if (pos) pos.textContent = 'Question ' + i + ' · palier ' + courant.p;
    tq = performance.now();
    askQuestion($('log-zone'), {
      ex: courant.ex, skill: courant.sk, skillId: null, tag: courant.sk.titre, lvl: '',
      chrono: false, indices: false, reprise: false, sansType: true, serie: false, gain: false
    }, r => {
      if (fini) return;
      const ok = !!r.ok, ex = courant.ex;
      parQ.push({sid: courant.sk.id, p: courant.p, ok: ok, ms: Math.round(performance.now() - tq),
                 q: ex.q, a: ex.a, given: r.given || '', expl: ex.expl || '', choix: ex.choix || null});
      try { logAnswer(ok, Math.round(performance.now() - tq)); } catch(e){}
      if (ok){ suiteOk++; suiteKo = 0; if (suiteOk >= 3){ suiteOk = 0; if (palier < 5){ palier++; toast('Palier ' + palier + ' : ça monte.', {tone: 'ok', icon: 'trophy', ms: 1800}); } } }
      else { suiteKo++; suiteOk = 0; if (suiteKo >= 2){ suiteKo = 0; if (palier > 1) palier--; } }
      courant = null;
      poser();
    });
    _logTypo($('log-zone'));
  }

  function finir(){
    if (fini) return;
    if (window.vueCourante.v !== 'logiqueRun') return;
    fini = true;
    window.vueCourante.enCours = false;
    window.vueCourante.garde = null;
    try { if (typeof fermerFeuille === 'function') fermerFeuille(0); } catch(e){}
    enregistrer();
    if (typeof figerJour === 'function') figerJour(null);
    const n = parQ.length, ok = parQ.filter(q => q.ok).length;
    const suivant = p.enchaine ? _logSuivant(k) : null;
    const ajoutes = {};
    setCtx('plein');
    app().dataset.density = 'lecture';
    app().innerHTML =
      '<section class="fin-card" data-kind="serie">' +
        '<p class="overline">' + esc(bloc.nom) + (tempsFini ? ' · ' + _logMIN + ' minutes' : '') + '</p>' +
        '<h2 class="display-l">' + ok + ' / ' + n + '</h2>' +
        '<p class="small muted">bonnes réponses. Palier à la fin du bloc : ' + palier + ' sur 5.</p>' +
        '<div class="next-row">' +
          (suivant ? '<button class="btn-primary lg" type="button" id="log-suite"><span>Bloc suivant : ' + esc(suivant.nom) + '</span><span class="ic-wrap">' + ic('arrow-right', 'ic-20') + '</span></button>' : '') +
          '<button class="' + (suivant ? 'btn' : 'btn-primary lg') + '" type="button" id="log-hub"><span>' + (suivant ? 'Pause' : 'Revenir à la séance du jour') + '</span></button>' +
        '</div>' +
      '</section>' +
      (parQ.some(q => !q.ok) ? '<div class="view view-albert"><section class="coach-sec alt-corr"><p class="overline">Tes erreurs du bloc</p>' +
        parQ.map((f, i) => f.ok ? '' :
          '<article class="err alt-q ko">' +
            '<p class="meta small"><span class="chip" data-tone="ko">Erreur</span><span class="num">Palier ' + _logN(f.p) + '</span><span>' + esc((_logSkill(f.sid) || {}).titre || '') + '</span></p>' +
            '<p class="q">' + (i + 1) + '. ' + esc(f.q) + '</p>' +
            '<p class="rep"><span class="small muted">Ta réponse</span><s class="num">' + esc(f.given) + '</s><span class="small muted">Bonne réponse</span><b class="num">' + esc(f.a) + '</b></p>' +
            (f.expl ? '<p class="small ink-2">' + esc(f.expl) + '</p>' : '') +
            '<div class="row"><button class="btn sm" type="button" data-ajout="' + i + '">' + ic('book-bookmark', 'ic-20') + 'Ajouter au cahier</button></div>' +
          '</article>').join('') +
      '</section></div>' : '');
    _logTypo(app());
    document.querySelectorAll('[data-ajout]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.ajout), f = parQ[i];
      if (!f || ajoutes[i]) return;
      snd.click(); ajoutes[i] = true;
      const ts = Date.now();
      S.erreurs.unshift({sid: f.sid, q: f.q, a: f.a, given: f.given || '', expl: f.expl || '', choix: f.choix || null,
                         ts: ts, redo: 0, reprise: 0, type: '', due: ts + JOUR, okAt: 0});
      if (S.erreurs.length > 120) S.erreurs.pop();
      save();
      b.disabled = true; b.innerHTML = ic('check', 'ic-20') + 'Dans le cahier';
      toast('Ajoutée au cahier. Elle reviendra demain.', {tone: 'ok', icon: 'book-bookmark'});
    }));
    const s = $('log-suite');
    if (s) s.addEventListener('click', () => { snd.click(); nav('logiqueRun', {bloc: suivant.id, enchaine: true}); });
    $('log-hub').addEventListener('click', () => { snd.click(); nav('logique'); });
    try { (s || $('log-hub')).focus(); } catch(e){}
    celebrer(2, {icon: 'trophy'});
    try { majAnneauJour(); } catch(e){}
    annoncer(bloc.nom + ' terminé. ' + ok + ' sur ' + n + '. Palier ' + palier + '.');
  }

  /* décompte court, puis le chrono démarre */
  app().innerHTML =
    '<section class="view"><section class="step-screen card" role="status">' + ic(bloc.icone, 'ic-48') +
      '<h2>' + esc(bloc.nom) + '</h2><p class="display-l" id="log-dec">3</p>' +
      '<p class="small muted">' + _logMIN + ' minutes · palier ' + palier + ' sur 5 · feuille et stylo à côté.</p></section></section>';
  const pas = n => { const el = $('log-dec'); if (el){ el.textContent = n > 0 ? String(n) : 'Départ'; snd.tic(); } };
  snd.tic();
  after(1000, () => { pas(2); after(1000, () => { pas(1); after(900, () => { pas(0); after(200, () => {
    if (window.vueCourante.v === 'logiqueRun' && !fini) demarrer(); }); }); }); });
}
