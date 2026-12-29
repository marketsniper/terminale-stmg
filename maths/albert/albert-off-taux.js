/* ===== Maths · Objectif Albert School : tests d'entraînement, partie « Pourcentages et taux » =====
   Onze types de questions, numéros 2, 9, 14, 17, 35, 42, 49, 55, 62, 68 et 75 : hausses répétées, remises, vitesse moyenne, robinets, partage du travail, mélanges.
   Contrat, outils et dessins : albert-off.js. Contrôle : organisme/banc-albert-off.js. Les nombres et les histoires de l'original sont exclus des tirages. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, pgcd, fr, pl, lignes, qcm, voisins} = OFF.outils;
const {tableau, chaine, barres, jetons, dessin} = OFF.fig;

/* ---------- outils de la partie ---------- */
const eur = x => (Number.isInteger(x) ? nb(x) : x.toFixed(2).replace('.', ',')) + ' €', pc = x => nb(x) + ' %';      // 17,50 € et pas 17,5 €
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
const rep = (n, x) => Array.from({length: n}, () => x);
const fois = (n, x) => rep(n, nb(x)).join(' × ');                            // fois(3, 5) = « 5 × 5 × 5 »
/* Prendre t % de x, le geste écrit en entier : « 10 % de 700 €, c'est 70 €, donc 30 %, c'est 3 × 70 = 210 € ». u : unité, espace compris. */
function part(t, x, u){
  const U = y => u === ' litres' && y < 2 ? ' litre' : u || '';                // « 1 litre », « 2 litres »
  const X = nb(x) + U(x), r = nb(x * t / 100) + U(x * t / 100), dix = nb(x / 10);
  if (t === 100) return '100 % de ' + X + ', c\'est ' + X;
  if (t === 50) return '50 % de ' + X + ', c\'est la moitié : ' + r;
  if (t === 25) return '25 % de ' + X + ', c\'est le quart : ' + nb(x) + ' ÷ 4 = ' + r;
  if (t === 75) return '25 % de ' + X + ', c\'est ' + nb(x) + ' ÷ 4 = ' + nb(x / 4) + U(x / 4) + ', donc 75 %, c\'est 3 × ' + nb(x / 4) + ' = ' + r;
  if (t === 15) return '10 % de ' + X + ', c\'est ' + dix + U(x / 10) + ', et 5 %, c\'est la moitié, donc ' + nb(x / 20) + U(x / 20) + '. En tout, 15 % font ' + dix + ' + ' + nb(x / 20) + ' = ' + r;
  if (t === 10) return '10 % de ' + X + ', c\'est ' + nb(x) + ' ÷ 10 = ' + r;
  return '10 % de ' + X + ', c\'est ' + dix + U(x / 10) + ', donc ' + t + ' %, c\'est ' + nb(t / 10) + ' × ' + dix + ' = ' + r;
}
/* Deux erreurs peuvent tomber sur le même nombre : on garde la première raison. */
const uniques = t => t.filter((e, i) => t.findIndex(x => x[0] === e[0]) === i);
/* Durée exacte de n/d heures ou minutes : duree(20, 3, MINUTE) = « 6 minutes 40 secondes ». */
const HEURE = ['heure', 'heures', 'minute', 'minutes'], MINUTE = ['minute', 'minutes', 'seconde', 'secondes'];
function duree(n, d, U){
  const t = Math.round(60 * n / d), g = Math.floor(t / 60), r = t % 60;
  return [g ? pl(g, U[0], U[1]) : '', r ? pl(r, U[2], U[3]) : ''].filter(Boolean).join(' ');
}
/* Départ H, arrivée B, baisse de t %, perte E = H − B. H divise 100 ou en est un multiple : on ramène à 100 de tête.
   Avec 25 et 40 %, seuls des mauvais choix sont arrondis. Jamais 30 ni 50 % : ce sont les réponses des deux exemples. */
const BAISSES = [];
[20, 25, 50, 200, 300, 400, 500].forEach(H => [20, 25, 40, 60, 75, 80].forEach(t => {
  const B = H * (100 - t) / 100;
  if (Number.isInteger(B)) BAISSES.push({H: H, B: B, t: t, E: H - B});
}));
const rapport = (n, d) => Math.round(100 * n / d);                            // rapport(50, 150) = 33
const environ = (n, d) => 100 * n % d ? ', soit environ ' + pc(rapport(n, d)) : '';      // dit l'arrondi, quand il y en a un

/* 2 · Une hausse en pourcentage, trois fois de suite : la base change à chaque fois. */
OFF.ajouter(2, {theme: 'taux', saisie: true, lecon: 'alb-01-pourcentages', gen(R){
  const t = R.pick([10, 20, 25]);
  const v0 = R.pick({10: [2000, 3000, 4000, 5000, 6000], 20: [250, 500, 750, 1500, 2000, 2500], 25: [320, 640, 1280]}[t]);
  const h1 = v0 * t / 100, v1 = v0 + h1, h2 = v1 * t / 100, v2 = v1 + h2, h3 = v2 * t / 100, v3 = v2 + h3;
  const an = {k: k => 'Après ' + pl(k, 'an', 'ans'), le2: 'la 2e année', le3: 'la 3e année', suite: 'les années suivantes', reste: 'Il reste une année.', bout: 'Les 2 premières années sont justes.', chaque: 'Chaque année', fin: '2 ans'};
  const mois = {k: k => 'Après ' + k + ' mois', le2: 'le 2e mois', le3: 'le 3e mois', suite: 'les mois suivants', reste: 'Il reste un mois.', bout: 'Les 2 premiers mois sont justes.', chaque: 'Chaque mois', fin: '2 mois'};
  const S = R.pick([
    {q: 'Karim emprunte ' + eur(v0) + '. Chaque année, sa dette augmente de ' + t + ' % par rapport à l\'année d\'avant. Il ne rembourse rien avant la fin. Combien d\'euros doit-il au bout de 3 ans ?',
     u: ' €', c: ' €', p: an, d: 'Au départ, Karim doit ' + eur(v0) + '. Chaque année, sa dette grossit de ' + t + ' %. Cela arrive 3 fois.', f: 'On te demande combien il doit à la fin.', m: 'par rapport à l\'année d\'avant', la: 'la dette', de: 'de la dette', quel: 'quelle somme'},
    {q: 'Une montre de collection vaut ' + eur(v0) + '. Chaque année, sa valeur augmente de ' + t + ' % par rapport à l\'année d\'avant. Combien vaut-elle, en euros, au bout de 3 ans ?',
     u: ' €', c: ' €', p: an, d: 'Au départ, la montre vaut ' + eur(v0) + '. Chaque année, sa valeur grossit de ' + t + ' %. Cela arrive 3 fois.', f: 'On te demande combien elle vaut à la fin.', m: 'par rapport à l\'année d\'avant', la: 'la valeur', de: 'de la valeur', quel: 'quelle valeur'},
    {q: 'Une chaîne vidéo compte ' + nb(v0) + ' abonnés. Chaque mois, ce nombre augmente de ' + t + ' % par rapport au mois d\'avant. Combien d\'abonnés a-t-elle au bout de 3 mois ?',
     u: ' abonnés', c: '', p: mois, d: 'Au départ, la chaîne a ' + nb(v0) + ' abonnés. Chaque mois, ce nombre grossit de ' + t + ' %. Cela arrive 3 fois.', f: 'On te demande combien elle en a à la fin.', m: 'par rapport au mois d\'avant', la: 'le nombre', de: 'du nombre', quel: 'quel nombre'}
  ]);
  const u = x => nb(x) + S.u, c = x => nb(x) + S.c, p = S.p, a = u(v3), mult = nb(1 + t / 100);
  const oubli = u(v2), simple = u(v0 + 3 * h1), melange = u(v2 + h1);
  return {
    q: S.q, a, s: S.c ? undefined : nb(v3),
    choix: qcm(a, [oubli, simple, melange], voisins(v3, S.u, h1)),
    aide: [
      S.d + '\n' + S.f + ' C\'est donc plus que ' + u(v0) + '.\nAttention aux mots « ' + S.m + ' » : ' + p.le2 + ', les ' + t + ' % ne se calculent plus sur ' + u(v0) + '.',
      ['Exemple : une tirelire contient 40 €. Chaque année, ta tante ajoute 50 % de ce qu\'elle y trouve, c\'est-à-dire la moitié.\n1re année : elle y trouve 40 €, elle ajoute 20 €. Cela fait 60 €.\n2e année : elle y trouve 60 €, elle ajoute 30 €. Cela fait 90 €.\n3e année : elle y trouve 90 €, elle ajoute 45 €. Cela fait 135 €.\nElle n\'ajoute pas 20 € à chaque fois : plus la tirelire est pleine, plus elle ajoute.',
       barres('La tirelire passe de 40 à 60, puis 90, puis 135 euros', [['Au départ', [[40, '40 €']]], ['1re année', [[40, '40 €'], [20, '20 €', 'ok']]], ['2e année', [[60, '60 €'], [30, '30 €', 'ok']]], ['3e année', [[90, '90 €'], [45, '45 €', 'ok']]]])],
      ['Fais pareil. ' + part(t, v0, S.u) + '.\n' + p.k(1) + ' : ' + nb(v0) + ' + ' + nb(h1) + ' = ' + u(v1) + '.\n' + maj(p.le2) + ', sur ' + S.quel + ' prends-tu les ' + t + ' % ? Combien cela ajoute-t-il ?',
       chaine(p.k(1) + ', on passe de ' + u(v0) + ' à ' + u(v1), [c(v0), '+ ' + c(h1), c(v1), '+ ?', '?'])],
      [p.k(2) + ' : ' + part(t, v1, S.u) + '. On arrive à ' + nb(v1) + ' + ' + nb(h2) + ' = ' + u(v2) + '.\n' + p.reste + ' Prends ' + t + ' % de ' + u(v2) + ', puis ajoute-les à ' + u(v2) + '.',
       chaine('On passe de ' + u(v0) + ' à ' + u(v1) + ', puis à ' + u(v2), [c(v0), '+ ' + c(h1), c(v1), '+ ' + c(h2), c(v2), '+ ?', '?'])]
    ],
    expl: lignes(
      p.chaque + ', on ajoute ' + t + ' % ' + S.de + ' du moment, pas ' + S.de + ' de départ.',
      p.k(1) + ' : ' + t + ' % de ' + c(v0) + ' font ' + c(h1) + ', donc ' + nb(v0) + ' + ' + nb(h1) + ' = ' + u(v1) + '.',
      p.k(2) + ' : ' + t + ' % de ' + c(v1) + ' font ' + c(h2) + ', donc ' + nb(v1) + ' + ' + nb(h2) + ' = ' + u(v2) + '.',
      p.k(3) + ' : ' + t + ' % de ' + c(v2) + ' font ' + c(h3) + ', donc ' + nb(v2) + ' + ' + nb(h3) + ' = ' + a + '.',
      'Plus court : 100 % + ' + t + ' % = ' + (100 + t) + ' %. Ajouter ' + t + ' %, c\'est donc multiplier par ' + mult + '. On retrouve ' + nb(v0) + ' × ' + mult + ' × ' + mult + ' × ' + mult + ' = ' + a + '.'),
    fig: chaine('On passe de ' + u(v0) + ' à ' + u(v1) + ', puis à ' + u(v2) + ', puis à ' + u(v3), [c(v0), '+ ' + c(h1), c(v1), '+ ' + c(h2), c(v2), '+ ' + c(h3), c(v3)]),
    erreurs: [
      [oubli, 'C\'est le résultat après ' + p.fin + '. Il manque ' + p.le3 + '.'],
      [simple, 'Ici, on a ajouté ' + u(h1) + ' à chaque fois. Or ' + c(h1) + ', c\'est ' + t + ' % ' + S.de + ' de départ. ' + maj(p.suite) + ', ' + S.la + ' a grossi, donc les ' + t + ' % aussi.'],
      [melange, p.bout + ' Mais pour ' + p.le3 + ', on a ajouté ' + c(h1) + ', soit ' + t + ' % du départ. Or ' + S.la + ' a grossi depuis.']]
  };
}});

/* 9 · Un facteur caché, appliqué à chaque tranche de temps. */
OFF.ajouter(9, {theme: 'taux', saisie: true, lecon: null, gen(R){
  const [f, k] = R.pick([[2, 4], [2, 5], [3, 4], [4, 3], [5, 3], [10, 3]]), T = Math.pow(f, k), i = R.int(0, 2);      // 2 × 2 × 2 = 8 : jamais, c'est l'original
  const p = [{u: ' heures', t: 'toutes les ', d: [3, 4, 5, 6, 8]}, {u: ' jours', t: 'tous les ', d: [2, 3, 5, 10]}, {u: ' minutes', t: 'toutes les ', d: [5, 10, 15, 20]}][i];
  const d = R.pick(p.d), D = k * d, a = nb(f), chaque = p.t + d + p.u;
  const S = [
    {q: maj(chaque) + ', le nombre de vues d\'une vidéo est multiplié par un nombre f, toujours le même. En ' + D + p.u + ', il a été multiplié par ' + nb(T) + ' en tout. Combien vaut f ?', la: 'le nombre de vues', e: ''},
    {q: 'Des algues envahissent un lac. ' + maj(chaque) + ', la surface qu\'elles couvrent est multipliée par un nombre f, toujours le même. En ' + D + p.u + ', elle a été multipliée par ' + nb(T) + ' en tout. Combien vaut f ?', la: 'la surface', e: 'e'},
    {q: maj(chaque) + ', on multiplie une quantité par un nombre positif f, toujours le même. En ' + D + p.u + ', on l\'a multipliée par ' + nb(T) + ' en tout. Combien vaut f ?', la: 'la quantité', e: 'e'}][i];
  const t = {2: 3, 3: 2, 4: 2, 5: 3, 10: 5}[f], calc = x => fois(k, x) + ' = ' + nb(Math.pow(x, k)), juge = 'C\'est trop ' + (t < f ? 'petit' : 'grand');
  const B = f === 3 ? {n: 16, non: 3, oui: 4, div: '8', trop: '64 bonbons'} : {n: 9, non: 2, oui: 3, div: '4,5', trop: 'plus de 20 bonbons'};
  const partage = fr(T, k), nombre = nb(k), avant = nb(Math.pow(f, k - 1));
  const voisin = j => f + (j % 2 ? 1 : -1) * Math.ceil(j / 2), plus = [voisin(1), voisin(2), voisin(3)].filter(x => x > 0);
  return {
    q: S.q, a, choix: qcm(a, [partage, nombre, avant], j => voisin(j) > 0 ? nb(voisin(j)) : null),
    aide: [
      'f est un nombre caché. S\'il valait ' + (f === 2 ? '3, ' + S.la + ' triplerait ' : '2, ' + S.la + ' doublerait ') + chaque + '.\nEn ' + D + p.u + ', cela se répète plusieurs fois. En tout, ' + S.la + ' a été multiplié' + S.e + ' par ' + nb(T) + '.\nTu cherches par combien on multiplie à chaque fois. C\'est donc un nombre plus petit que ' + nb(T) + '.',
      ['Exemple : une machine multiplie tes bonbons par le même nombre, tous les 7 jours. Tu mets 1 bonbon. Après 14 jours, tu en as ' + B.n + '.\n7 + 7 = 14 : la machine a donc multiplié 2 fois de suite. On essaie des nombres.\nAvec × ' + B.non + ' : tu as 1 bonbon, puis ' + B.non + ', puis ' + B.non * B.non + '. Ce n\'est pas assez.\nAvec × ' + B.oui + ' : tu as 1 bonbon, puis ' + B.oui + ', puis ' + B.n + '. C\'est le bon nombre.\nDiviser ' + B.n + ' par 2 ne marche pas : en multipliant 2 fois par ' + B.div + ', tu aurais ' + B.trop + '.',
       chaine('Un bonbon, multiplié deux fois de suite par ' + B.oui, ['1 bonbon', '× ' + B.oui, nb(B.oui), '× ' + B.oui, nb(B.n)])],
      ['Compte d\'abord les multiplications. La 1re est faite après ' + d + p.u + ', la 2e après ' + 2 * d + p.u + ', et ainsi de suite jusqu\'à ' + D + p.u + '.\nCombien de tranches de ' + d + p.u + ' y a-t-il dans ' + D + p.u + ' ?',
       tableau('Nombre de multiplications, tranche après tranche', [['Après', 'Multiplications'], [d + p.u, '1'], [2 * d + p.u, '2']].concat(k > 3 ? [['…', '…']] : [], [[D + p.u, '?']]))],
      [D + ' ÷ ' + d + ' = ' + k + ', donc on multiplie ' + k + ' fois de suite par f. En partant de 1, on doit arriver à ' + nb(T) + '.\nEssaie des valeurs. Avec f = ' + t + ' : ' + calc(t) + '. ' + juge + '.\nQuel nombre faut-il prendre pour tomber sur ' + nb(T) + ' ?',
       chaine('En partant de 1, ' + k + ' multiplications par f pour arriver à ' + nb(T), ['1'].concat(...rep(k - 1, ['× f', '?']), ['× f', nb(T)]))]
    ],
    expl: lignes(
      'Dans ' + D + p.u + ', il y a ' + D + ' ÷ ' + d + ' = ' + k + ' tranches de ' + d + p.u + '. On multiplie donc ' + k + ' fois de suite par f.',
      'Il faut ' + rep(k, 'f').join(' × ') + ' = ' + nb(T) + '. On essaie des nombres.',
      'Avec ' + t + ' : ' + calc(t) + '. ' + juge + '.',
      'Avec ' + f + ' : ' + calc(f) + '. C\'est le bon nombre.',
      'Donc f = ' + a + '.'),
    fig: chaine('En partant de 1, on multiplie ' + k + ' fois de suite par ' + f, ['1'].concat(...Array.from({length: k}, (_, j) => ['× ' + f, nb(Math.pow(f, j + 1))]))),
    erreurs: uniques([
      [partage, 'C\'est ' + nb(T) + ' ÷ ' + k + '. On divise ainsi quand on ajoute ' + k + ' fois la même chose. Ici, on multiplie ' + k + ' fois de suite.'],
      [nombre, nombre + ', c\'est le nombre de multiplications, pas le nombre par lequel on multiplie. Avec ' + k + ', on aurait ' + calc(k) + '.'],
      [avant, 'En partant de 1, c\'est ce qu\'on a après ' + (k - 1) + ' multiplications, donc après ' + (k - 1) * d + p.u + '. On cherche par combien on multiplie à chaque fois.']
    ].concat(plus.map(x => [nb(x), 'Avec ' + x + ', on aurait ' + calc(x) + ', et pas ' + nb(T) + '.'])))
  };
}});

/* 14 · Le prix monte, puis revient au départ : la baisse se compte sur le prix haut. */
OFF.ajouter(14, {theme: 'taux', saisie: true, lecon: 'alb-01-pourcentages', gen(R){
  const {H, B, t, E} = R.pick(BAISSES.filter(x => x.B !== 100));                // B = 100 : la hausse en euros et en % serait le même nombre
  const g = H > 100, k = g ? H / 100 : 100 / H, hausse = rapport(E, B), a = pc(t);
  const S = R.pick(g ? [
    {q: 'Une nuit d\'hôtel passe de ' + eur(B) + ' à ' + eur(H) + ' en août. En septembre, elle revient à ' + eur(B) + '. Quelle est la baisse de septembre, en pourcentage ?'},
    {q: 'Un billet d\'avion passe de ' + eur(B) + ' à ' + eur(H) + ' pour les vacances. Après les vacances, il revient à ' + eur(B) + '. Quelle est la baisse après les vacances, en pourcentage ?'}
  ] : [
    {q: 'Un parapluie coûte ' + eur(B) + '. Un jour d\'orage, le vendeur monte son prix à ' + eur(H) + '. Le lendemain, il le remet à ' + eur(B) + '. Quelle est la baisse du lendemain, en pourcentage ?'},
    {q: 'Le maillot d\'une équipe passe de ' + eur(B) + ' à ' + eur(H) + ' avant la finale. Après la finale, il revient à ' + eur(B) + '. Quelle est la baisse après la finale, en pourcentage ?'}]);
  const autres = [hausse, E < 100 ? E : null, 100 - t, t === 80 ? 70 : t + 10].filter(x => x != null);
  const cent = g ? eur(H) + ', c\'est ' + k + ' fois 100 €' : '100 €, c\'est ' + k + ' fois ' + eur(H), geste = nb(E) + (g ? ' ÷ ' : ' × ') + k;
  const des = x => barres('La descente part de ' + eur(H) + ' et arrive à ' + eur(B), [['Avant la descente : ' + eur(H), [[B, eur(B)], [E, x, 'ok']]], ['Après la descente : ' + eur(B), [[B, eur(B)]]]]);
  return {
    q: S.q, a, choix: qcm(a, autres.map(pc)),
    aide: [
      'Le prix monte de ' + eur(B) + ' à ' + eur(H) + ', puis il redescend de ' + eur(H) + ' à ' + eur(B) + '.\nSeule la descente compte ici. Il faut dire quelle part du prix disparaît, en pourcentage.\nOr la descente ne part pas du même prix que la montée : c\'est tout le piège.',
      ['Exemple : un ticket passe de 5 € à 10 €, puis il revient à 5 €.\nLa montée part de 5 €, et on ajoute 5 € : le prix double. C\'est une hausse de 100 %.\nLa descente part de 10 €, et on enlève 5 €. Perdre 5 € sur 10 €, c\'est comme perdre 50 € sur 100 €. C\'est une baisse de 50 %.\nLes 5 € sont les mêmes, mais pas le pourcentage : on compare toujours au prix d\'où l\'on part.',
       barres('Le ticket passe de 5 à 10 euros, puis revient à 5 euros', [['Avant : 5 €', [[5, '5 €']]], ['Prix haut : 10 €', [[5, '5 €'], [5, '5 €', 'ok']]], ['Retour : 5 €', [[5, '5 €']]]])],
      ['Regarde seulement la descente, de ' + eur(H) + ' à ' + eur(B) + '.\nCombien d\'euros le prix perd-il ?\nEt à quel prix compares-tu cette perte : ' + eur(B) + ' ou ' + eur(H) + ' ?', des('?')],
      ['Le prix perd ' + eur(E) + ', et il partait de ' + eur(H) + '.\nUn pourcentage, c\'est « combien sur 100 ». Or ' + cent + '.\nIl reste donc à ' + (g ? 'diviser ' : 'multiplier ') + eur(E) + ' par ' + k + '.', des(eur(E))]
    ],
    expl: lignes(
      'La descente part de ' + eur(H) + '. C\'est donc à ' + eur(H) + ' qu\'on compare la perte.',
      'Le prix perd ' + nb(H) + ' − ' + nb(B) + ' = ' + eur(E) + '.',
      'Un pourcentage, c\'est « combien sur 100 ». ' + maj(cent) + ', donc on calcule ' + geste + ' = ' + t + '.',
      'Perdre ' + eur(E) + ' sur ' + eur(H) + ', c\'est comme perdre ' + eur(t) + ' sur 100 € : la baisse est de ' + a + '.'),
    erreurs: uniques([
      [pc(hausse), 'C\'est le pourcentage de la montée : ' + eur(E) + ' comparés à ' + eur(B) + environ(E, B) + '. Or la descente ne part pas de ' + eur(B) + '.'],
      [pc(E), nb(E) + ', c\'est le nombre d\'euros perdus, pas un pourcentage. Il faut encore le comparer au prix d\'où part la descente.'],
      [pc(100 - t), 'C\'est la part du prix qui reste : ' + eur(B) + ' sur ' + eur(H) + '. On demande la part qui disparaît.']
    ].concat([t === 80 ? 70 : t + 10].map(x => [pc(x), x + ' % de ' + eur(H) + ' feraient ' + eur(H * x / 100) + '. Or le prix perd ' + eur(E) + '.'])))
  };
}});

/* 17 · Hausse puis baisse, ou baisse puis hausse : l'ordre ne compte pas, mais on ne revient pas toujours au départ. */
OFF.ajouter(17, {theme: 'taux', saisie: false, lecon: 'alb-01-pourcentages', gen(R){
  const sens = R.pick(['egal', 'bas', 'haut']);
  const [m, b] = R.pick({egal: [[100, 50], [150, 60]], bas: [[20, 20], [30, 30], [10, 10], [50, 40], [40, 30], [60, 40]], haut: [[50, 20], [50, 30], [60, 20], [40, 20], [100, 40]]}[sens]);      // 25 et 20 : jamais, c'est l'original
  const h1 = 100 + m, hb = h1 * b / 100, b1 = 100 - b, bm = b1 * m / 100, fin = h1 - hb, plus = nb(h1 / 100), moins = nb(b1 / 100);      // fin = b1 + bm : même arrivée dans les deux ordres
  /* ou : ce qui précède un nom de lieu. Un nom : [au début d'une phrase, au milieu, avec « de », en un mot pour le dessin]. */
  const C = R.pick([
    {i: 'Un casque coûte le même prix sur deux sites.', les: 'Les deux sites', ou: 'Sur ', noms: [['Le site Vert', 'le site Vert', 'du site Vert', 'Vert'], ['Le site Bleu', 'le site Bleu', 'du site Bleu', 'Bleu']]},
    {i: 'Deux hôtels demandent le même prix pour une nuit.', les: 'Les deux hôtels', ou: 'À ', noms: [['L\'hôtel du Port', 'l\'hôtel du Port', 'de l\'hôtel du Port', 'Port'], ['L\'hôtel du Parc', 'l\'hôtel du Parc', 'de l\'hôtel du Parc', 'Parc']]},
    {i: 'Deux salles de sport ont le même nombre d\'abonnés.', les: 'Les deux salles', ou: 'À ', gens: true, noms: [['La salle Nord', 'la salle Nord', 'de la salle Nord', 'Nord'], ['La salle Sud', 'la salle Sud', 'de la salle Sud', 'Sud']]}]);
  const g = C.gens, le = g ? 'nombre' : 'prix', u = x => nb(x) + (g ? ' abonnés' : ' €');
  const V = g ? {plus: ' finit avec plus d\'abonnés que ', egal: ' retrouvent leur nombre de départ.', bas: ' finissent à égalité, avec moins d\'abonnés qu\'au départ.', haut: ' finissent à égalité, avec plus d\'abonnés qu\'au départ.'}
    : {plus: ' finit plus cher que ', egal: ' retrouvent leur prix de départ.', bas: ' finissent au même prix, plus bas qu\'au départ.', haut: ' finissent au même prix, plus haut qu\'au départ.'};
  const parcours = (N, un, deux) => C.ou + N[1] + ', le ' + (g ? 'nombre d\'abonnés' : 'prix') + un + ' %, puis le nouveau ' + le + deux + ' %.';
  const monte = N => parcours(N, ' monte de ' + m, ' baisse de ' + b), baisse = N => parcours(N, ' baisse de ' + b, ' monte de ' + m);
  const montePremier = R.pick([true, false]), X = C.noms[montePremier ? 0 : 1], Y = C.noms[montePremier ? 1 : 0];      // X monte d'abord, Y baisse d'abord
  const phrase = {egal: C.les + V.egal, bas: C.les + V.bas, haut: C.les + V.haut}, a = phrase[sens];
  const pX = X[0] + V.plus + Y[1] + '.', pY = Y[0] + V.plus + X[1] + '.';
  const suiteX = w => chaine(X[3] + ' : ' + m + ' % en plus, puis ' + b + ' % en moins', [X[3] + ' : 100', '+ ' + m + ' %', nb(h1), '− ' + b + ' %', w]);
  const suiteY = w => chaine(Y[3] + ' : ' + b + ' % en moins, puis ' + m + ' % en plus', [Y[3] + ' : 100', '− ' + b + ' %', nb(b1), '+ ' + m + ' %', w]);
  return {
    q: C.i + ' ' + (montePremier ? monte(X) + ' ' + baisse(Y) : baisse(Y) + ' ' + monte(X)) + ' À la fin, quelle phrase est vraie ?',
    a, choix: qcm(a, [phrase.egal, pX, pY, phrase[sens === 'egal' ? R.pick(['bas', 'haut']) : sens]]),
    aide: [
      C.les + ' partent du même ' + le + '. Les changements sont les mêmes, mais pas dans le même ordre.\nTu dois comparer trois ' + (g ? 'nombres' : 'prix') + ' : celui du départ, celui ' + C.noms[0][2] + ' à la fin, celui ' + C.noms[1][2] + ' à la fin.\nAttention aux mots « le nouveau ' + le + ' » : le 2e pourcentage ne se calcule pas sur le ' + le + ' de départ.',
      ['Exemple : Zoé et Max vendent le même jeu 20 €. Zoé monte son prix de 50 %, puis le baisse de 50 %. Max fait l\'inverse : il baisse, puis il monte.\nZoé : la moitié de 20 € en plus, 20 + 10 = 30 €. Puis la moitié de 30 € en moins, 30 − 15 = 15 €.\nMax : la moitié de 20 € en moins, 20 − 10 = 10 €. Puis la moitié de 10 € en plus, 10 + 5 = 15 €.\nLes deux arrivent à 15 € : l\'ordre ne change rien.\nMais ce n\'est pas 20 €. Zoé a ajouté 10 € et enlevé 15 €, car la 2e moitié se prend sur un prix plus grand.',
       chaine('Zoé : 20 euros, puis 30, puis 15', ['Zoé : 20 €', '+ 50 %', '30 €', '− 50 %', '15 €']) + chaine('Max : 20 euros, puis 10, puis 15', ['Max : 20 €', '− 50 %', '10 €', '+ 50 %', '15 €'])],
      ['Invente un départ commode : ' + u(100) + '. Alors ' + m + ' %, c\'est ' + u(m) + '.\n' + X[0] + ' passe à 100 + ' + m + ' = ' + u(h1) + '. Ensuite, il faut enlever ' + b + ' % de ' + u(h1) + '.\nCombien font ' + b + ' % de ' + u(h1) + ' ? À combien arrive ' + X[1] + ' ?', suiteX('?')],
      [X[0] + ' : ' + part(b, h1, g ? '' : ' €') + '. Il reste ' + nb(h1) + ' − ' + nb(hb) + ' = ' + u(fin) + '.\n' + Y[0] + ' : 100 − ' + b + ' = ' + u(b1) + '. Il faut ajouter ' + m + ' % de ' + u(b1) + '.' + (m === 150 ? ' 150 %, c\'est 100 % et encore 50 %.' : '') + '\nTermine ce calcul, puis compare les deux arrivées avec les ' + u(100) + ' du départ.', suiteX(nb(fin)) + suiteY('?')]
    ],
    expl: lignes(
      'On invente un départ commode : ' + u(100) + '.',
      X[0] + ' : 100 + ' + m + ' = ' + nb(h1) + '. Puis ' + b + ' % de ' + nb(h1) + ' font ' + nb(hb) + ', et ' + nb(h1) + ' − ' + nb(hb) + ' = ' + u(fin) + '.',
      Y[0] + ' : 100 − ' + b + ' = ' + nb(b1) + '. Puis ' + m + ' % de ' + nb(b1) + ' font ' + (m === 150 ? nb(b1) + ' + ' + nb(b1 / 2) + ' = ' : '') + nb(bm) + ', et ' + nb(b1) + ' + ' + nb(bm) + ' = ' + u(fin) + '.',
      'L\'ordre ne change rien. Monter de ' + m + ' %, c\'est multiplier par ' + plus + '. Baisser de ' + b + ' %, c\'est garder ' + (100 - b) + ' %, donc multiplier par ' + moins + '. Et ' + plus + ' × ' + moins + ' = ' + moins + ' × ' + plus + '.',
      'On arrive à ' + u(fin) + (sens === 'egal' ? ', comme au départ. ' : ', ' + (sens === 'bas' ? 'moins' : 'plus') + ' que les ' + nb(100) + ' du départ. ') + a),
    fig: suiteX(nb(fin)) + suiteY(nb(fin)),
    erreurs: [
      [pX, 'Commencer par la hausse ne donne aucun avantage. Fais les deux calculs avec ' + u(100) + ' au départ, puis compare les arrivées.'],
      [pY, 'Commencer par la baisse ne change pas l\'arrivée. Fais les deux calculs avec ' + u(100) + ' au départ, puis compare les arrivées.'],
      [phrase.egal, 'Les deux changements ne s\'annulent pas ici. Le 2e pourcentage se calcule sur le nouveau ' + le + ' : fais le calcul avec ' + u(100) + ' au départ.'],
      [phrase.bas, 'La baisse a un plus petit pourcentage que la hausse, mais elle se calcule sur un ' + le + ' plus grand. Fais le calcul avec ' + u(100) + ' au départ.'],
      [phrase.haut, 'Monter de ' + m + ' %, puis baisser de ' + b + ' %, ce n\'est pas monter de ' + (m - b) + ' %, car la baisse se calcule sur le nouveau ' + le + '. Fais le calcul avec ' + u(100) + ' au départ.']]
  };
}});

/* 35 · Deux robinets remplissent, une fuite vide : on compte les litres gagnés à chaque heure. */
OFF.ajouter(35, {theme: 'taux', saisie: false, lecon: 'alb-22-vitesses-debits', gen(R){
  const S = R.pick([
    {U: MINUTE, c: ' min', la: 'la baignoire', x: ['l\'eau froide', 'l\'eau chaude', 'la bonde'], t: ['Eau froide', 'Eau chaude', 'Bonde'], il: 'elle', sans: 'sans la bonde',
     n: [[6, 10, 15], [8, 12, 24], [12, 15, 20], [12, 20, 30], [12, 18, 36], [8, 16, 48]],
     d: 'Deux robinets remplissent la baignoire. En même temps, la bonde (le trou du fond) la vide.',
     q: (a, b, c) => 'Une baignoire vide a deux robinets. L\'eau froide seule la remplirait en ' + a + ' minutes, l\'eau chaude seule en ' + b + ' minutes. Quand la bonde est ouverte, la baignoire pleine se vide en ' + c + ' minutes. On ouvre les deux robinets, mais la bonde est restée ouverte. Les débits ne changent pas. En combien de temps la baignoire est-elle pleine ?'},
    {U: HEURE, c: ' h', la: 'la piscine', x: ['le tuyau vert', 'le tuyau jaune', 'la fuite'], t: ['Tuyau vert', 'Tuyau jaune', 'Fuite'], il: 'elle', sans: 'sans la fuite',
     n: [[8, 12, 24], [12, 15, 20], [12, 20, 30], [12, 18, 36], [20, 30, 60], [6, 10, 15], [8, 16, 48], [10, 14, 35], [6, 30, 10]],
     d: 'Deux tuyaux remplissent la piscine. En même temps, une fuite la vide.',
     q: (a, b, c) => 'Deux tuyaux servent à remplir une piscine. Le tuyau vert seul la remplirait en ' + a + ' heures, le tuyau jaune seul en ' + b + ' heures. Mais le fond est percé : une fois pleine, la piscine se viderait en ' + c + ' heures. Elle est vide, et on ouvre les deux tuyaux ensemble. Les débits ne changent pas. Au bout de combien de temps est-elle pleine ?'},
    {U: HEURE, c: ' h', la: 'la citerne', x: ['la pompe du puits', 'la pompe de la rivière', 'l\'arrosage'], t: ['Puits', 'Rivière', 'Arrosage'], il: 'il', sans: 'sans l\'arrosage',
     n: [[4, 20, 10], [3, 24, 8], [6, 10, 15], [8, 12, 24], [7, 21, 42], [10, 14, 35], [6, 30, 10]],
     d: 'Deux pompes remplissent la citerne (une grande cuve). En même temps, l\'arrosage la vide.',
     q: (a, b, c) => 'Une citerne vide est reliée à deux pompes. La pompe du puits seule la remplirait en ' + a + ' heures, la pompe de la rivière seule en ' + b + ' heures. L\'arrosage du jardin, lui, viderait la citerne pleine en ' + c + ' heures. On met tout en marche en même temps. Les débits ne changent pas. En combien de temps la citerne est-elle pleine ?'}]);
  const n = R.pick(S.n), [p, q, c] = R.pick([true, false]) ? n : [n[1], n[0], n[2]];
  const L = [p, q, c].reduce((x, y) => x * y / pgcd(x, y)), vp = L / p, vq = L / q, vc = L / c, net = vp + vq - vc;      // litres par heure (ou par minute)
  /* D'où sort L : de la table de la plus grande durée (L y est au 3e rang au plus). */
  const long = Math.max(p, q, c), [x1, x2] = [p, q, c].filter(x => x !== long), table = rep(L / long, 0).map((_, i) => (i + 1) * long).join(', ');
  const taille = (L === long ? 'Prends ' + L + ', la plus grande durée : ' + L : 'Cherche dans la table de ' + long + ', la plus grande durée : ' + table + '. C\'est ' + L + ' qui') + ' se divise aussi par ' + x1 + ' et par ' + x2 + '.';
  const uni = S.U[0], unis = S.U[1], a = duree(L, net, S.U), lit = x => pl(x, 'litre', 'litres'), h = x => x + ' ' + unis;
  const sansFuite = duree(L, vp + vq, S.U), fuiteAjoutee = duree(L, vp + vq + vc, S.U), milieu = duree(p + q, 2, S.U);
  return {
    q: S.q(p, q, c), a, choix: qcm(a, [sansFuite, fuiteAjoutee, milieu], k => pl(L / net + k, uni, unis)),
    aide: [
      S.d + '\nTu cherches au bout de combien ' + (uni === 'heure' ? 'd\'' : 'de ') + unis + ' elle est pleine.\n« Les débits ne changent pas », cela veut dire : il passe toujours autant d\'eau à chaque ' + uni + '.\n' + maj(S.x[2]) + ' travaille contre ' + (uni === 'minute' ? 'les robinets' : S.t[2] === 'Fuite' ? 'les tuyaux' : 'les pompes') + ' : il faudra en tenir compte.',
      ['Exemple : 2 robinets coulent dans un seau percé. Chaque robinet, à lui seul, le remplirait en 3 minutes. Le trou, lui, vide le seau plein en 6 minutes.\nOn ne connaît pas la taille du seau, alors on en choisit une commode : 6 litres, car 6 se divise par 3 et par 6.\nEn 1 minute, chaque robinet verse 6 ÷ 3 = 2 litres. Le trou, lui, enlève 6 ÷ 6 = 1 litre.\nLe seau gagne donc 2 + 2 − 1 = 3 litres par minute. Pour 6 litres, il faut 6 ÷ 3 = 2 minutes.\nEt avec un seau de 12 litres ? On gagne 4 + 4 − 2 = 6 litres par minute, et 12 ÷ 6 = 2 minutes. La taille choisie ne change rien.',
       jetons('En 1 minute : 2 litres, encore 2 litres, et 1 litre perdu', [[2, '1er robinet : 2 L', 'a'], [2, '2e robinet : 2 L', 'a'], [1, 'perdu : 1 L', 'b', 1]])],
      ['On ne connaît pas la taille de ' + S.la + ', alors choisis-en une commode. ' + taille + '\nFais comme si ' + S.la + ' contenait ' + L + ' litres. ' + maj(S.x[0]) + ' la remplit en ' + h(p) + ' : en 1 ' + uni + ', cela fait ' + L + ' ÷ ' + p + ' = ' + lit(vp) + '.\nEt ' + S.x[1] + ', combien de litres en 1 ' + uni + ' ? Et ' + S.x[2] + ', combien en enlève-t-' + S.il + ' ?',
       tableau('Litres versés ou enlevés en 1 ' + uni, [['', 'Pour ' + L + ' litres', 'En 1 ' + uni], [S.t[0], p + S.c, lit(vp)], [S.t[1], q + S.c, '?'], [S.t[2], c + S.c, '?']])],
      ['En 1 ' + uni + ', il entre ' + vp + ' + ' + vq + ' = ' + lit(vp + vq) + ', et il en sort ' + vc + '.\n' + maj(S.la) + ' gagne donc ' + (vp + vq) + ' − ' + vc + ' = ' + lit(net) + ' par ' + uni + '.\nEn combien ' + (uni === 'heure' ? 'd\'' : 'de ') + unis + ' gagne-t-elle ' + L + ' litres ?',
       jetons('En 1 ' + uni + ' : ' + lit(vp) + ', puis ' + lit(vq) + ', et ' + vc + ' en moins', [[vp, S.t[0] + ' : ' + vp + ' L', 'a'], [vq, S.t[1] + ' : ' + vq + ' L', 'a'], [vc, 'Perdu : ' + vc + ' L', 'b', vc]])]
    ],
    expl: lignes(
      'La taille ne change pas la durée. On fait donc comme si ' + S.la + ' contenait ' + L + ' litres, car ' + L + ' se divise par ' + p + ', ' + q + ' et ' + c + '.',
      'En 1 ' + uni + ', ' + S.x[0] + ' verse ' + L + ' ÷ ' + p + ' = ' + lit(vp) + ' et ' + S.x[1] + ' ' + L + ' ÷ ' + q + ' = ' + lit(vq) + '.',
      maj(S.x[2]) + ' enlève ' + L + ' ÷ ' + c + ' = ' + lit(vc) + ' par ' + uni + '.',
      maj(S.la) + ' gagne donc ' + vp + ' + ' + vq + ' − ' + vc + ' = ' + lit(net) + ' par ' + uni + '.',
      'Pour ' + L + ' litres, il faut ' + L + ' ÷ ' + net + ' = ' + a + '.'),
    erreurs: [
      [sansFuite, 'C\'est la durée ' + S.sans + '. Or ' + S.x[2] + ' vide ' + S.la + ' pendant qu\'elle se remplit : c\'est donc plus long.'],
      [fuiteAjoutee, 'Ici, ' + S.x[2] + ' est compté' + (S.il === 'elle' ? 'e' : '') + (S.il === 'elle' ? ' comme si elle' : ' comme s\'il') + ' versait de l\'eau. Or ' + S.il + ' en enlève : cette eau se soustrait.'],
      [milieu, 'C\'est le milieu entre ' + p + ' et ' + h(q) + '. Les durées ne se mélangent pas ainsi : il faut compter l\'eau qui entre et l\'eau qui sort en 1 ' + uni + '.']]
  };
}});

/* 42 · Le prix avant la remise : on coupe le prix de départ en parts égales. */
OFF.ajouter(42, {theme: 'taux', saisie: false, lecon: 'alb-01-pourcentages', gen(R){
  const t = R.pick([10, 20, 30, 40, 60]);
  const P = R.pick({10: [200, 300, 400, 500], 20: [25, 50, 75, 125, 150, 200, 250], 30: [300, 600], 40: [50, 100, 150, 200, 250], 60: [75, 150, 225, 300]}[t]);      // 20 % et 100 € : jamais, c'est l'original
  const F = P * (100 - t) / 100, g = pgcd(t, 100), n = 100 / g, moins = t / g, reste = n - moins, v = F / reste, a = eur(P);
  const [un, il] = R.pick(P <= 75 ? [['un sac à dos', 'il'], ['une lampe', 'elle'], ['un jeu vidéo', 'il']] : P <= 250 ? [['un casque audio', 'il'], ['une trottinette', 'elle'], ['une montre', 'elle']] : [['un ordinateur', 'il'], ['un canapé', 'il'], ['une guitare', 'elle']]);
  const [q, depart] = R.pick([
    ['Sur l\'étiquette d\'' + un + ', un prix est barré, et on lit « −' + t + ' % ». En caisse, on paie ' + eur(F) + '. Quel est le prix barré ?', 'le prix de départ, celui qui est barré'],
    ['Un magasin ferme et baisse tous ses prix de ' + t + ' %. ' + maj(un) + ' y coûte maintenant ' + eur(F) + '. Combien coûtait-' + il + ' avant cette baisse ?', 'le prix de départ'],
    ['Avec un bon de réduction de ' + t + ' %, Inès paie ' + un + ' ' + eur(F) + '. Combien aurait-elle payé sans ce bon ?', 'le prix de départ, sans le bon']]);
  const encore = eur(F * (100 - t) / 100), ajoute = eur(F * (100 + t) / 100), inverse = eur(F * 100 / t);
  const court = x => n === 10 ? nb(x) : eur(x);                                // dix parts : pas la place d'écrire « € »
  const parts = x => [['Prix de départ : ' + n + ' parts', rep(reste, [1, x, 'ok']).concat(rep(moins, [1, x === '?' ? '' : x, 'gris']))]];
  return {
    q, a, choix: qcm(a, [encore, ajoute, inverse], voisins(P, ' €', 10)),
    aide: [
      'Le prix de départ a perdu ' + t + ' % : c\'est la remise. Une fois la remise faite, il reste ' + eur(F) + ' à payer.\nIl faut retrouver ' + depart + '. Il est donc plus grand que ' + eur(F) + '.\nLe piège : les ' + t + ' % ont été pris sur le prix de départ, pas sur ' + eur(F) + '.',
      ['Exemple : un livre est vendu avec 25 % de réduction. On le paie 15 €.\n25 %, c\'est 1 quart. On coupe le prix de départ en 4 parts égales, et la remise en enlève 1.\nIl reste 3 parts, et elles valent 15 €. Une part vaut donc 15 ÷ 3 = 5 €.\nLe prix de départ, c\'est les 4 parts : 4 × 5 = 20 €.\nAjouter 25 % à 15 € donnerait 18,75 €. C\'est faux, car la remise a été prise sur 20 €, pas sur 15 €.',
       barres('Le prix de départ fait 4 parts de 5 euros, la remise en enlève une', [['Prix de départ : 4 parts', [[1, '5 €', 'ok'], [1, '5 €', 'ok'], [1, '5 €', 'ok'], [1, '5 €', 'gris']]], ['Prix payé : 15 €', [[1, '5 €', 'ok'], [1, '5 €', 'ok'], [1, '5 €', 'ok']]]])],
      ['Coupe le prix de départ en ' + n + ' parts égales : chacune fait ' + g + ' %, car ' + n + ' × ' + g + ' = 100.\nLa remise de ' + t + ' % enlève ' + pl(moins, 'part', 'parts') + '. Combien de parts reste-t-il ?\nElles valent ' + eur(F) + ' en tout. Combien vaut une seule part ?', barres(n + ' parts égales, dont ' + moins + ' en moins', parts('?'))],
      ['Il reste ' + reste + ' parts, et elles valent ' + eur(F) + '. Une part vaut donc ' + nb(F) + ' ÷ ' + reste + ' = ' + eur(v) + '.\nReconstitue maintenant le prix de départ, qui fait ' + n + ' parts.', barres(n + ' parts égales de ' + eur(v), parts(court(v)))]
    ],
    expl: lignes(
      'On coupe le prix de départ en ' + n + ' parts de ' + g + ' %. La remise de ' + t + ' % en enlève ' + moins + ', donc il en reste ' + reste + '.',
      'Ces ' + reste + ' parts valent ' + eur(F) + ', donc une part vaut ' + nb(F) + ' ÷ ' + reste + ' = ' + eur(v) + '.',
      'Le prix de départ fait ' + n + ' parts : ' + n + ' × ' + nb(v) + ' = ' + a + '.',
      'On vérifie : ' + t + ' % de ' + a + ' font ' + eur(P - F) + ', et ' + nb(P) + ' − ' + nb(P - F) + ' = ' + eur(F) + '. Au QCM, tu peux essayer chaque réponse de cette façon.',
      'Le prix de départ était donc ' + a + '.'),
    erreurs: [
      [encore, 'C\'est ' + eur(F) + ' moins encore ' + t + ' %. Or ' + eur(F) + ', c\'est déjà le prix après la remise : il faut remonter, pas redescendre.'],
      [ajoute, 'Ajouter ' + t + ' % à ' + eur(F) + ', cela fait ' + eur(F * t / 100) + ' de plus. Or la remise vaut ' + t + ' % du prix de départ, qui est plus grand que ' + eur(F) + '.'],
      [inverse, 'Ce serait juste si ' + eur(F) + ' était ' + t + ' % du prix de départ. Mais ' + t + ' %, c\'est ce qu\'on a enlevé. Ce qui reste, c\'est ' + (100 - t) + ' %.']]
  };
}});

/* 49 · Une baisse en pourcentage : la perte se compare au départ. */
OFF.ajouter(49, {theme: 'taux', saisie: false, lecon: 'alb-01-pourcentages', gen(R){
  const {H, B, t, E} = R.pick(BAISSES.filter(x => !(x.H === 25 && x.B === 20)));      // de 25 à 20 : jamais, c'est l'original
  const S = R.pick(H <= 50 ? [
    {q: 'Un bus roule avec ' + H + ' passagers. Après un arrêt, il n\'en reste que ' + B + '. De combien leur nombre a-t-il baissé, en pourcentage ?', u: ' passagers', k: 'Combien de passagers en moins'},
    {q: 'Avec le nouveau tram, un trajet passe de ' + H + ' minutes à ' + B + ' minutes. De combien sa durée a-t-elle baissé, en pourcentage ?', u: ' minutes', k: 'Combien de minutes en moins'}
  ] : [
    {q: 'Une famille utilise ' + H + ' litres d\'eau par jour. Elle fait attention, et elle n\'en utilise plus que ' + B + '. De combien sa consommation a-t-elle baissé, en pourcentage ?', u: ' litres', k: 'Combien de litres en moins'},
    {q: 'En vingt ans, un village passe de ' + H + ' habitants à ' + B + ' habitants. De combien sa population a-t-elle baissé, en pourcentage ?', u: ' habitants', k: 'Combien d\'habitants en moins'}]);
  const u = x => nb(x) + S.u, g = H > 100, k = g ? H / 100 : 100 / H, op = g ? ' ÷ ' : ' × ', a = pc(t);
  const arrivee = rapport(E, B), sens = rapport(H, B);
  const tab = (x, y) => tableau('La perte comparée au départ, puis ramenée à 100', [['', 'En vrai', 'Sur 100'], ['Départ', u(H), '100'], ['Perte', x, y]]);
  return {
    q: S.q, a, choix: qcm(a, [pc(arrivee), pc(100 - t), pc(sens)]),
    aide: [
      'On part de ' + u(H) + ' et on arrive à ' + u(B) + '. Tu cherches quelle part du départ a disparu.\nUn pourcentage, c\'est « combien sur 100 ». Ici, il est entre 0 % et 100 %.\nOn parle bien de ce qui a disparu, pas de ce qui reste.',
      ['Exemple : un paquet passe de 10 bonbons à 7 bonbons.\nIl en manque 10 − 7 = 3. On compare ces 3 bonbons aux 10 du départ, pas aux 7 qui restent.\nCela fait 3 sur 10. Et sur 100 ? Imagine 10 paquets comme celui-là : 100 bonbons au départ, et 10 × 3 = 30 bonbons en moins.\nLa baisse est donc de 30 %.',
       jetons('Sept bonbons qui restent et trois qui manquent, sur les dix du départ', [[7, '7 restent', 'b'], [3, '3 en moins', 'a', 3]])],
      [S.k + ', de ' + nb(H) + ' à ' + nb(B) + ' ?\nEnsuite, il faudra comparer cette perte au départ. Le départ, c\'est ' + nb(H) + ' ou ' + nb(B) + ' ?', tab('?', '?')],
      ['La perte est de ' + nb(H) + ' − ' + nb(B) + ' = ' + u(E) + ', sur ' + u(H) + ' au départ.\nPour passer de ' + nb(H) + ' à 100, on ' + (g ? 'divise' : 'multiplie') + ' par ' + k + '. Fais pareil avec la perte : tu obtiens le pourcentage.', tab(u(E), '?')]
    ],
    expl: lignes(
      'La perte est de ' + nb(H) + ' − ' + nb(B) + ' = ' + u(E) + '.',
      'On la compare au départ : ' + nb(E) + ' sur ' + nb(H) + '.',
      'Pour compter sur 100, on ' + (g ? 'divise' : 'multiplie') + ' tout par ' + k + ' : ' + nb(H) + op + k + ' = 100 et ' + nb(E) + op + k + ' = ' + t + '.',
      'Cela fait ' + t + ' sur 100 : la baisse est de ' + a + '.'),
    fig: tab(u(E), [nb(t), 'ok']),
    erreurs: [
      [pc(arrivee), 'C\'est la perte comparée à l\'arrivée : ' + nb(E) + ' sur ' + nb(B) + environ(E, B) + '. Une baisse se compare toujours au départ.'],
      [pc(100 - t), 'C\'est la part qui reste : ' + nb(B) + ' sur ' + nb(H) + '. On demande la part qui a disparu.'],
      [pc(sens), 'C\'est le départ comparé à l\'arrivée : ' + nb(H) + ' sur ' + nb(B) + environ(H, B) + '. On demande la part qui a disparu. Une baisse ne dépasse jamais 100 % : à 100 %, il ne reste déjà plus rien.']]
  };
}});

/* 55 · Vitesse moyenne de deux parties de même longueur : on compte les heures, pas le milieu des vitesses. */
/* [vitesse de la partie rapide, vitesse de la partie lente, km de chaque partie, mauvais choix trop bas]. Durées entières. 60 et 40 km/h : jamais, c'est l'original. */
const TRAJETS = {
  velo: [[30, 10, 30, 12], [30, 15, 30, 18], [24, 12, 24, 15], [36, 12, 36, 15], [40, 10, 40, 12], [30, 20, 60, 22], [15, 10, 30, 11]],
  bateau: [[24, 12, 24, 15], [24, 12, 48, 15], [36, 18, 36, 20], [30, 10, 30, 12], [30, 15, 30, 18]],
  route: [[90, 60, 180, 70], [90, 45, 90, 55], [90, 30, 90, 40], [120, 60, 120, 75], [120, 40, 120, 50], [60, 30, 60, 35]],
  train: [[120, 80, 240, 90], [150, 100, 300, 110], [150, 50, 150, 60], [180, 60, 180, 80], [120, 60, 120, 75]]
};
OFF.ajouter(55, {theme: 'taux', saisie: false, lecon: 'alb-22-vitesses-debits', gen(R){
  const [quoi, vh, vl, D, bas] = R.pick(['velo', 'bateau', 'route', 'train'].map(k => [k].concat(R.pick(TRAJETS[k]))));
  const kmh = x => nb(x) + ' km/h', km = x => nb(x) + ' km', h = x => pl(x, 'heure', 'heures');
  const S = {
    velo: {q: 'Un cycliste monte un col sur ' + km(D) + ', à ' + kmh(vl) + '. Puis il redescend par la même route, à ' + kmh(vh) + '. Ses deux vitesses ne changent pas en chemin. Sur l\'aller-retour, quelle est sa vitesse moyenne ?',
      d: 'Le cycliste fait ' + km(D) + ' à ' + kmh(vl) + ', puis encore ' + km(D) + ' à ' + kmh(vh) + '.', n: ['la montée', 'la descente'], c: ['Montée', 'Descente'], lentDabord: true},
    bateau: {q: 'Un bateau remonte un fleuve sur ' + km(D) + ', à ' + kmh(vl) + ', car le courant le freine. Puis il refait ces ' + km(D) + ' dans l\'autre sens, à ' + kmh(vh) + '. Pour l\'aller-retour, quelle est sa vitesse moyenne ?',
      d: 'Le bateau fait ' + km(D) + ' à ' + kmh(vl) + ', puis encore ' + km(D) + ' à ' + kmh(vh) + '.', n: ['l\'aller', 'le retour'], c: ['Aller', 'Retour'], lentDabord: true},
    route: {q: 'Une famille part en vacances : ' + km(D) + ' de grande route à ' + kmh(vh) + ', puis ' + km(D) + ' de route de montagne à ' + kmh(vl) + '. Sur chaque partie, la vitesse ne change pas. Quelle vitesse moyenne cela fait-il, du départ à l\'arrivée ?',
      d: 'La famille fait ' + km(D) + ' à ' + kmh(vh) + ', puis ' + km(D) + ' à ' + kmh(vl) + '.', n: ['la grande route', 'la montagne'], c: ['Route', 'Montagne'], lentDabord: false},
    train: {q: 'À cause de travaux, un train ralentit au milieu de son trajet : ' + km(D) + ' à ' + kmh(vh) + ', puis ' + km(D) + ' à ' + kmh(vl) + '. Sur chaque partie, sa vitesse reste la même. Du début à la fin, quelle est sa vitesse moyenne ?',
      d: 'Le train fait ' + km(D) + ' à ' + kmh(vh) + ', puis ' + km(D) + ' à ' + kmh(vl) + '.', n: ['la 1re partie', 'la 2e partie'], c: ['1re partie', '2e partie'], lentDabord: false}
  }[quoi];
  const v = S.lentDabord ? [vl, vh] : [vh, vl], t = v.map(x => D / x), T = t[0] + t[1], moy = 2 * D / T, a = kmh(moy);
  const milieu = (vh + vl) / 2, inverse = (v[0] * t[1] + v[1] * t[0]) / T, tl = D / vl, th = D / vh;
  const parHeure = x => barres('Km faits heure par heure : ' + v.map((y, i) => rep(t[i], y).join(', ')).join(', ') + '. À vitesse régulière : ' + (x === '?' ? 'le même nombre chaque heure, à trouver' : x + ' chaque heure'), [['Km faits à chaque heure', chaque], ['Les mêmes ' + km(2 * D) + ', à vitesse régulière', rep(T, [moy, x, 'ok'])]]);
  const chaque = rep(t[0], [v[0], nb(v[0]), 'ok']).concat(rep(t[1], [v[1], nb(v[1])]));
  return {
    q: S.q, a, choix: qcm(a, [kmh(milieu), kmh(inverse), kmh(bas)]),
    aide: [
      S.d + '\n« ' + kmh(vl) + ' », cela veut dire ' + km(vl) + ' en 1 heure.\nLa vitesse moyenne, c\'est la vitesse régulière qui donnerait le même trajet dans le même temps. Elle est entre ' + nb(vl) + ' et ' + kmh(vh) + '.\nLes deux parties ont la même longueur, mais pas la même durée : c\'est là qu\'on se trompe.',
      ['Exemple : une balade de 12 km. Les 6 premiers en courant, à 6 km/h. Les 6 derniers en marchant, à 3 km/h.\nEn courant, on fait 6 km par heure. Pour 6 km, il faut 6 ÷ 6 = 1 heure.\nEn marchant, on fait 3 km par heure. Pour 6 km, il faut 6 ÷ 3 = 2 heures.\nEn tout : 12 km en 1 + 2 = 3 heures. Cela fait 12 ÷ 3 = 4 km par heure, donc 4 km/h.\nCe n\'est pas 4,5 km/h, le milieu entre 3 et 6. On passe plus de temps à marcher qu\'à courir, donc la moyenne est plus près de 3.',
       barres('Heure par heure : 6 km, 3 km, 3 km. À vitesse régulière : 4 km chaque heure', [['Km faits à chaque heure', [[6, '6', 'ok'], [3, '3'], [3, '3']]], ['Les mêmes 12 km, à vitesse régulière', [[4, '4', 'ok'], [4, '4', 'ok'], [4, '4', 'ok']]]])],
      ['Compte les heures, une partie après l\'autre.\n' + maj(S.n[0]) + ' : ' + km(D) + ' à ' + kmh(v[0]) + ', cela fait ' + nb(D) + ' ÷ ' + v[0] + ' = ' + h(t[0]) + '.\nEt ' + S.n[1] + ', combien d\'heures ? Combien d\'heures en tout ?',
       tableau('Distance, vitesse et durée de chaque partie', [['', 'Distance', 'Vitesse', 'Durée'], [S.c[0], km(D), kmh(v[0]), t[0] + ' h'], [S.c[1], km(D), kmh(v[1]), '?']])],
      ['Le trajet dure ' + t[0] + ' + ' + t[1] + ' = ' + T + ' heures, et il fait ' + nb(D) + ' + ' + nb(D) + ' = ' + km(2 * D) + '.\nPartage ces ' + km(2 * D) + ' en ' + T + ' parts égales, une par heure.',
       parHeure('?')]
    ],
    expl: lignes(
      maj(S.n[0]) + ' : ' + nb(D) + ' ÷ ' + v[0] + ' = ' + h(t[0]) + '. ' + maj(S.n[1]) + ' : ' + nb(D) + ' ÷ ' + v[1] + ' = ' + h(t[1]) + '.',
      'Le trajet fait donc ' + nb(D) + ' + ' + nb(D) + ' = ' + km(2 * D) + ' en ' + t[0] + ' + ' + t[1] + ' = ' + T + ' heures.',
      'En 1 heure, cela fait ' + nb(2 * D) + ' ÷ ' + T + ' = ' + km(moy) + '.',
      'La moyenne est plus près de ' + nb(vl) + ' que de ' + nb(vh) + ', car on passe plus de temps à la vitesse lente.',
      'La vitesse moyenne est de ' + a + '.'),
    fig: parHeure(nb(moy)),
    erreurs: [
      [kmh(milieu), 'C\'est le milieu entre ' + nb(vl) + ' et ' + nb(vh) + '. Ce serait juste si les deux parties duraient le même temps. Or l\'une dure ' + h(th) + ' et l\'autre ' + h(tl) + '.'],
      [kmh(inverse), 'Les heures sont inversées : ' + h(tl) + ' à ' + kmh(vh) + ' et ' + h(th) + ' à ' + kmh(vl) + '. Pour la même distance, c\'est la partie lente qui dure le plus.'],
      [kmh(bas), 'C\'est trop lent. Compte les heures pour ' + S.n[0] + ' et pour ' + S.n[1] + ', puis les kilomètres en tout.']]
  };
}});

/* 62 · Le pourcentage d'un tout fait de deux groupes : on compte sur 100 personnes. */
/* [part du 1er groupe, taux du 1er groupe, taux du 2e groupe] : tout tombe juste sur 100 personnes. */
const GROUPES = [];
[20, 30, 40, 60, 70, 80].forEach(p => [10, 20, 25, 30, 40, 50, 75].forEach(r1 => [10, 20, 25, 30, 40, 50, 75].forEach(r2 => {
  const c1 = p * r1 / 100, c2 = (100 - p) * r2 / 100, a = c1 + c2;
  if (Math.abs(r1 - r2) < 20 || !Number.isInteger(c1) || !Number.isInteger(c2)) return;
  if (new Set([a, (r1 + r2) / 2, c2, r1]).size < 4 || a === p || a === 100 - p || c1 === c2) return;
  if ((p === 40 || p === 60) && Math.min(r1, r2) === 25 && Math.max(r1, r2) === 50) return;      // jamais les nombres de l'original, même dans un autre ordre
  GROUPES.push([p, r1, r2]);
})));
OFF.ajouter(62, {theme: 'taux', saisie: false, lecon: 'alb-01-pourcentages', gen(R){
  const [p, r1, r2] = R.pick(GROUPES), n2 = 100 - p, c1 = p * r1 / 100, c2 = n2 * r2 / 100, tot = c1 + c2, a = pc(tot), mil = (r1 + r2) / 2;
  const S = R.pick([
    {q: 'Dans un restaurant, ' + p + ' % des clients viennent le midi et tous les autres le soir. Un dessert est commandé par ' + r1 + ' % des clients du midi et par ' + r2 + ' % des clients du soir. Sur l\'ensemble des clients, quel pourcentage commande un dessert ?',
     d: 'Il y a deux groupes : les clients du midi (' + p + ' %) et ceux du soir (tous les autres).', tout: 'clients', g: ['le midi', 'le soir'], du: ['du midi', 'du soir'], t: ['Midi', 'Soir'], c: ['dessert', 'desserts'], col: 'Desserts', but: 'Tu cherches la part de tous les clients qui prend un dessert.'},
    {q: 'Un club de sport compte ' + p + ' % d\'enfants, et le reste, ce sont des adultes. Parmi les enfants, ' + r1 + ' % font de la natation. Parmi les adultes, c\'est ' + r2 + ' %. Quel pourcentage des membres du club fait de la natation ?',
     d: 'Le club a deux groupes : les enfants (' + p + ' %) et les adultes (tous les autres).', tout: 'membres', g: ['côté enfants', 'côté adultes'], du: ['des enfants', 'des adultes'], t: ['Enfants', 'Adultes'], c: ['nageur', 'nageurs'], col: 'Nageurs', but: 'Tu cherches la part de tout le club qui fait de la natation.'},
    {q: 'À la médiathèque, ' + p + ' % des documents sont des livres et tous les autres sont des films. En ce moment, ' + r1 + ' % des livres et ' + r2 + ' % des films sont empruntés. Quel pourcentage de tous les documents est emprunté ?',
     d: 'Il y a deux sortes de documents : les livres (' + p + ' %) et les films (tous les autres).', tout: 'documents', g: ['côté livres', 'côté films'], du: ['des livres', 'des films'], t: ['Livres', 'Films'], c: ['emprunt', 'emprunts'], col: 'Empruntés', but: 'Tu cherches la part de tous les documents qui est empruntée.'}]);
  const c = x => pl(x, S.c[0], S.c[1]), des = r1 + ' % ' + (S.tout === 'clients' ? 'des clients ' : '') + S.du[0];
  const tab = (x, y, z) => tableau('Pour 100 ' + S.tout + ', combien dans chaque groupe', [['', maj(S.tout), S.col], [S.t[0], nb(p), x], [S.t[1], nb(n2), y], ['Tous', '100', z || '?']]);
  return {
    q: S.q, a, choix: qcm(a, [pc(mil), pc(c2), pc(r1)]),
    aide: [
      S.d + '\nChaque pourcentage ne parle que de son groupe : « ' + des + ' », ce n\'est pas ' + r1 + ' % de tous les ' + S.tout + '.\n' + S.but + ' La réponse est entre ' + pc(Math.min(r1, r2)) + ' et ' + pc(Math.max(r1, r2)) + '.',
      ['Exemple : 10 amis partent marcher, 2 enfants et 8 adultes. Tous les enfants ont une casquette (100 %), et la moitié des adultes (50 %).\nOn compte les casquettes : 2 chez les enfants, et 4 chez les adultes, car la moitié de 8, c\'est 4.\nEn tout, 2 + 4 = 6 casquettes pour 10 personnes. Pour 100 personnes, ce serait 10 fois plus : 60. Donc 60 %.\nLe milieu entre 100 % et 50 % donnerait 75 %. C\'est faux, car il y a bien plus d\'adultes que d\'enfants : la réponse est plus près de 50 %.',
       jetons('2 enfants avec casquette, 4 adultes avec, 4 adultes sans', [[2, 'enfants avec casquette', 'a'], [4, 'adultes avec casquette', 'a'], [4, 'adultes sans casquette', 'b']])],
      ['Imagine 100 ' + S.tout + '. Il y en a ' + p + ' ' + S.g[0] + ', et 100 − ' + p + ' = ' + n2 + ' ' + S.g[1] + '.\n' + maj(S.g[0]) + ' : ' + part(r1, p, '') + '. Cela fait ' + c(c1) + '.\nEt ' + S.g[1] + ', combien font ' + r2 + ' % de ' + n2 + ' ?', tab(nb(c1), '?')],
      ['Sur 100 ' + S.tout + ', il y a ' + c(c1) + ' ' + S.g[0] + '.\n' + maj(S.g[1]) + ' : ' + part(r2, n2, '') + '. Cela fait ' + c(c2) + '.\nAdditionne les deux groupes. Le total est déjà un pourcentage, car on a compté sur 100.', tab(nb(c1), nb(c2))]
    ],
    expl: lignes(
      'On imagine 100 ' + S.tout + ' : ' + p + ' ' + S.g[0] + ' et ' + n2 + ' ' + S.g[1] + '.',
      maj(S.g[0]) + ' : ' + r1 + ' % de ' + p + ' font ' + nb(c1) + '. ' + maj(S.g[1]) + ' : ' + r2 + ' % de ' + n2 + ' font ' + nb(c2) + '.',
      'En tout, ' + nb(c1) + ' + ' + nb(c2) + ' = ' + nb(tot) + ' sur 100.',
      'La réponse est ' + a + '. Elle est plus près de ' + (p > 50 ? r1 : r2) + ' % que de ' + (p > 50 ? r2 : r1) + ' %, car le groupe ' + (p > 50 ? S.du[0] : S.du[1]) + ' est le plus grand.'),
    fig: tab(nb(c1), nb(c2), [nb(tot), 'ok']),
    erreurs: [
      [pc(mil), 'C\'est le milieu entre ' + r1 + ' % et ' + r2 + ' %. Il ne marche que si les deux groupes ont la même taille. Ici, sur 100 ' + S.tout + ', ils en comptent ' + p + ' et ' + n2 + '.'],
      [pc(c2), 'Sur 100 ' + S.tout + ', ce sont seulement les ' + c(c2) + ' comptés ' + S.g[1] + '. Il manque ceux comptés ' + S.g[0] + '.'],
      [pc(r1), 'C\'est le pourcentage du 1er groupe, pas celui de tous les ' + S.tout + '. Sur 100 ' + S.tout + ', ce groupe n\'en compte que ' + p + '.']]
  };
}});

/* 68 · Plus ou moins de monde pour le même travail : on compte les heures de travail en tout. */
/* [nombre de personnes, durée, autre nombre de personnes] : même travail total, durée entière. */
const EQUIPES = [];
[2, 3, 4, 5, 6].forEach(n1 => [2, 3, 4, 5, 6, 8].forEach(n2 => { for (let t = 2; t <= 12; t++){
  const W = n1 * t, r = W / n2, prop = t * n2 / n1, un = t + (n1 - n2);
  if (n1 === n2 || W > 48 || r > 12 || r === 4 || !Number.isInteger(r) || (n1 === 3 && n2 === 2)) continue;      // 3 puis 2 : jamais, c'est l'original ; 4 : le résultat de l'exemple
  if ([n1, n2, t].sort().join() === '2,3,4') continue;                       // ni les siens dans un autre ordre
  if (new Set([r, prop, t, un]).size < 4 || un <= 0 || !Number.isInteger(prop * 60)) continue;
  EQUIPES.push([n1, t, n2, r, prop, un]);
}}));
OFF.ajouter(68, {theme: 'taux', saisie: false, lecon: null, gen(R){
  const plus = R.alea() < .4, [n1, t1, n2, t2, prop, un] = R.pick(EQUIPES.filter(e => (e[2] > e[0]) === plus)), W = n1 * t1;
  const S = R.pick([
    {q: 'Des jardiniers travaillent tous au même rythme. À ' + n1 + ', ils taillent une longue haie en ' + t1 + ' heures. Combien de temps mettraient ' + n2 + ' jardiniers pour cette haie ?', la: 'la haie', les: 'jardiniers', de: 'de jardiniers', U: HEURE, c: 'h', une: 'Une heure', nb: 'd\'heures'},
    {q: n1 + ' amis nettoient une plage en ' + t1 + ' heures, et tous travaillent au même rythme. Combien de temps mettraient ' + n2 + ' amis, au même rythme, pour cette plage ?', la: 'la plage', les: 'amis', de: 'd\'amis', U: HEURE, c: 'h', une: 'Une heure', nb: 'd\'heures'},
    {q: 'Il faut ' + t1 + ' jours à ' + n1 + ' maçons pour construire un mur, tous au même rythme. Combien de jours faudrait-il à ' + n2 + ' maçons, au même rythme, pour construire un mur identique ?', la: 'le mur', les: 'maçons', de: 'de maçons', U: ['jour', 'jours'], c: 'j', jours: true, une: 'Un jour', nb: 'de jours'}
  ].filter(s => !s.jours || Number.isInteger(prop)));
  const partage = x => barres('Le même travail, partagé entre ' + n2, [[n1 + ' ' + S.les + ' : ' + t1 + ' ' + S.U[1] + ' chacun', rep(n1, [t1, t1 + ' ' + S.c, 'ok'])], [n2 + ' ' + S.les + ' : ' + (x ? t2 + ' ' + S.U[t2 >= 2 ? 1 : 0] : '? ' + S.U[1]) + ' chacun', rep(n2, [t2, x || '?', 'ok'])]]);
  const d = x => S.jours ? pl(x, 'jour', 'jours') : duree(x, 1, S.U), a = d(t2), u = S.U[0], us = S.U[1];
  return {
    q: S.q, a, choix: qcm(a, [d(prop), d(t1), d(un)]),
    aide: [
      'Le travail est le même, mais le nombre de personnes change : ' + n1 + ' ' + S.les + ', puis ' + n2 + '. Il faut trouver la nouvelle durée.\nAvant tout calcul, demande-toi : avec ' + (plus ? 'plus' : 'moins') + ' de monde, est-ce que ça prend plus ou moins de temps ?\n« Au même rythme » : chaque personne fait autant de travail que les autres en 1 ' + u + '.',
      ['Exemple : 4 amis rangent un garage en 2 heures, tous au même rythme. Et si 2 amis seulement le rangeaient ?\nOn compte le travail total : 4 personnes pendant 2 heures, cela fait 4 × 2 = 8 heures de travail.\nLe garage ne change pas : il demande toujours 8 heures de travail. À 2, chacun en fait 8 ÷ 2 = 4 heures.\nMoins de monde, donc plus de temps. Et à 8 amis ? Ils se partagent les 8 heures, 1 heure chacun : plus de monde, donc moins de temps.',
       barres('Le même travail : 4 fois 2 heures, 2 fois 4 heures ou 8 fois 1 heure', [['4 amis : 2 heures chacun', rep(4, [2, '2 h', 'ok'])], ['2 amis : 4 heures chacun', rep(2, [4, '4 h', 'ok'])], ['8 amis : 1 heure chacun', rep(8, [1, '1 h', 'ok'])]])],
      ['Compte d\'abord le travail total pour ' + S.la + '.\nIl y a ' + n1 + ' ' + S.les + ', et chacun travaille ' + t1 + ' ' + us + '.\nCombien ' + S.nb + ' de travail cela fait-il en tout ?', barres(n1 + ' ' + S.les + ', ' + t1 + ' ' + us + ' chacun', [[n1 + ' ' + S.les + ' : ' + t1 + ' ' + us + ' chacun', rep(n1, [t1, t1 + ' ' + S.c, 'ok'])]])],
      [maj(S.la) + ' demande ' + n1 + ' × ' + t1 + ' = ' + W + ' ' + us + ' de travail, quel que soit le nombre ' + S.de + '.\nIl reste à partager ces ' + W + ' ' + us + ' entre ' + n2 + ' ' + S.les + '.',
       partage()]
    ],
    expl: lignes(
      n1 + ' ' + S.les + ' pendant ' + t1 + ' ' + us + ', cela fait ' + n1 + ' × ' + t1 + ' = ' + W + ' ' + us + ' de travail.',
      'Le travail reste le même avec ' + n2 + ' ' + S.les + '. On partage donc ces ' + W + ' ' + us + ' entre eux.',
      'Chacun fait ' + W + ' ÷ ' + n2 + ' = ' + pl(t2, u, us) + ' : c\'est la durée du travail.',
      'On vérifie : avec ' + (plus ? 'plus' : 'moins') + ' de monde, il faut ' + (plus ? 'moins' : 'plus') + ' de temps. ' + a + ', c\'est bien ' + (plus ? 'moins' : 'plus') + ' que ' + d(t1) + '.',
      'La réponse est ' + a + '.'),
    fig: partage(t2 + ' ' + S.c),
    erreurs: [
      [d(prop), 'C\'est ' + (plus ? 'plus' : 'moins') + ' que ' + d(t1) + ', comme si ' + n2 + ' personnes allaient ' + (plus ? 'moins' : 'plus') + ' vite que ' + n1 + '. Or c\'est l\'inverse : avec ' + (plus ? 'plus' : 'moins') + ' de monde, il faut ' + (plus ? 'moins' : 'plus') + ' de temps.'],
      [d(t1), 'Le temps ne peut pas rester le même : le travail est partagé entre ' + (plus ? 'plus' : 'moins') + ' de personnes.'],
      [d(un), S.une + (plus ? ' de moins par personne en plus' : ' de plus par personne en moins') + ' : ce n\'est pas ainsi que ça marche. Compte d\'abord ' + (us === 'heures' ? 'combien d\'heures' : 'combien de jours') + ' de travail il faut en tout.']]
  };
}});

/* 75 · Ajouter de l'eau pour diluer : la quantité de produit ne change pas, c'est le total qui grandit. */
/* [volume de départ, % au départ, % voulu] : volumes entiers. */
const MELANGES = [[15, 40, 30], [30, 40, 30], [30, 20, 15], [8, 50, 20], [12, 50, 30], [20, 60, 40], [8, 75, 50], [12, 75, 50], [20, 75, 50], [20, 40, 25], [40, 15, 10], [20, 15, 10], [20, 30, 25], [10, 60, 50], [20, 60, 50], [10, 40, 25], [10, 50, 20]];      // jamais 30 % vers 20 % (l'original), ni 50 % vers 40 % (l'exemple)
OFF.ajouter(75, {theme: 'taux', saisie: false, lecon: 'alb-01-pourcentages', gen(R){
  const quoi = R.pick(['teinture', 'savon', 'vinaigre']), [V0, p, q] = R.pick(MELANGES.filter(x => x[1] <= {teinture: 60, savon: 40, vinaigre: 75}[quoi])), pur = V0 * p / 100, g = pgcd(q, 100), n = 100 / g, e = q / g, une = pur / e, V1 = n * une, eau = V1 - V0;
  const L = x => pl(x, 'litre', 'litres'), a = L(eau);
  const S = {
    teinture: {q: 'Pour colorer des t-shirts, on prépare ' + L(V0) + ' de teinture : ' + p + ' % de colorant, et le reste est de l\'eau. C\'est trop foncé. Quelle quantité d\'eau verser en plus pour que le colorant ne fasse plus que ' + q + ' % du mélange ?', ce: 'le colorant', de: 'du colorant', pur: 'de colorant', le: 'la teinture', d: 'On a ' + L(V0) + ' de teinture, dont ' + p + ' % de colorant.', c: 'Colorant'},
    savon: {q: 'Un seau contient ' + L(V0) + ' d\'eau savonneuse, dont ' + p + ' % de savon liquide. C\'est trop concentré pour laver le sol : on veut descendre à ' + q + ' % de savon. Combien de litres d\'eau verser en plus dans le seau ?', ce: 'le savon', de: 'du savon', pur: 'de savon', le: 'l\'eau savonneuse', d: 'On a ' + L(V0) + ' d\'eau savonneuse, dont ' + p + ' % de savon.', c: 'Savon'},
    vinaigre: {q: 'On prépare un produit à vitres avec de l\'eau et du vinaigre. Le bidon contient ' + L(V0) + ', dont ' + p + ' % de vinaigre. On veut que le vinaigre ne fasse plus que ' + q + ' % du mélange. Combien de litres d\'eau verser en plus ?', ce: 'le vinaigre', de: 'du vinaigre', pur: 'de vinaigre', le: 'le produit', d: 'On a ' + L(V0) + ' de produit, dont ' + p + ' % de vinaigre.', c: 'Vinaigre'}}[quoi];
  const faux = V0 * (p - q) / 100, double = p / 2;
  const partUne = e === 1 ? q + ' %, c\'est 1 part sur ' + n + '. Ces ' + L(pur) + ' font donc 1 part, et le mélange fait ' + n + ' × ' + nb(pur) + ' = ' + L(V1) + '.'
    : q + ' %, c\'est ' + e + ' parts sur ' + n + '. Ces ' + L(pur) + ' font donc ' + e + ' parts : 1 part fait ' + nb(pur) + ' ÷ ' + e + ' = ' + L(une) + ', et le mélange fait ' + n + ' × ' + nb(une) + ' = ' + L(V1) + '.';
  const barre = (l, x, fin) => [l, [[pur, nb(pur), 'ok'], [V0 - pur, nb(V0 - pur), 'gris']].concat(fin ? [[eau, x, '']] : [])];
  return {
    q: S.q, a, choix: qcm(a, [L(faux), L(V1), L(V0)]),
    aide: [
      S.d + ' On ajoute seulement de l\'eau.\nTu cherches combien de litres d\'eau verser pour descendre à ' + q + ' %.\nAttention : l\'eau ajoutée change aussi le total. ' + maj(S.ce) + ', en revanche, garde la même quantité.',
      ['Exemple : une carafe contient 2 verres de sirop et 2 verres d\'eau. Le sirop fait la moitié : 50 %. On veut descendre à 40 %.\nOn n\'ajoute que de l\'eau : il y a toujours 2 verres de sirop.\n40 %, c\'est 4 sur 10, donc 2 sur 5. Pour 2 verres de sirop, il faut 5 verres en tout.\nLa carafe en avait 4 : on ajoute 5 − 4 = 1 verre d\'eau.\nLe piège : ajouter 50 − 40 = 10 % d\'eau. Cela ne marche pas, car le total change aussi.',
       jetons('2 verres de sirop, 2 verres d\'eau, puis 1 verre d\'eau en plus', [[2, 'sirop', 'a'], [2, 'eau', 'b'], [1, 'eau ajoutée', 'c']])],
      ['Commence par compter ' + S.ce + '. ' + maj(part(p, V0, V0 >= 2 ? ' litres' : ' litre')) + '.\nOn n\'ajoute que de l\'eau. Combien de litres ' + S.pur + ' y aura-t-il à la fin ?', barres('Au départ : ' + L(pur) + ' ' + S.pur + ' et ' + L(V0 - pur) + ' d\'eau', [barre('Au départ : ' + L(V0) + ', dont ' + pur + ' ' + S.pur, '')])],
      ['Il y a toujours ' + L(pur) + ' ' + S.pur + ', et cela doit faire ' + q + ' % du mélange.\n' + partUne + '\nCombien de litres faut-il ajouter pour passer de ' + V0 + ' à ' + V1 + ' ?',
       barres('Le mélange du départ, et l\'eau ajoutée', [barre('Au départ : ' + L(V0), ''), barre('À la fin : ' + L(V1), '?', true)])]
    ],
    fig: barres('Le mélange du départ, et l\'eau ajoutée', [barre('Au départ : ' + L(V0), ''), barre('À la fin : ' + L(V1), nb(eau), true)]),
    expl: lignes(
      'Quantité ' + S.pur + ' : ' + part(p, V0, V0 >= 2 ? ' litres' : ' litre') + '. Elle ne change pas.',
      'À la fin, ' + L(pur) + ' doivent faire ' + q + ' % du mélange. ' + partUne,
      'Le mélange passe de ' + V0 + ' à ' + V1 + ' litres : il faut ' + V1 + ' − ' + V0 + ' = ' + a + ' d\'eau.',
      'On vérifie : ' + pur + ' sur ' + V1 + ', cela fait bien ' + q + ' %.'),
    erreurs: [
      [L(faux), 'C\'est ' + (p - q) + ' % de ' + L(V0) + ', car ' + p + ' − ' + q + ' = ' + (p - q) + '. Mais avec l\'eau ajoutée, le mélange n\'a plus la même taille : ces deux pourcentages ne se soustraient pas.'],
      [L(V1), 'C\'est le volume du mélange à la fin. On demande seulement l\'eau ajoutée.'],
      [L(V0), 'Avec ' + L(V0) + ' de plus, le mélange doublerait. ' + maj(S.ce) + (double < q ? ' ne ferait plus que ' : ' ferait encore ') + nb(double) + ' %, au lieu de ' + q + ' %.']]
  };
}});
})();
