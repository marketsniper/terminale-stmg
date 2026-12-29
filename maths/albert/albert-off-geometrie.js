/* ===== Maths · Objectif Albert School : questions d'entraînement, partie « Géométrie » =====
   Huit questions : 6 (rectangle), 11 et 15 (triangles), 21 (aiguilles), 46 (cercle), 52 (angles d'un polygone), 59 (hauteur), 66 (carré dans un cercle).
   Chaque figure est dessinée avec les vrais nombres. Contrat, outils et mode d'emploi : albert-off.js. Une IIFE, rien au premier niveau. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, liste, lignes, qcm, voisins} = OFF.outils;
const {tableau, dessin} = OFF.fig;

/* ---------- aides au dessin ---------- */
const largeur = t => String(t).length * 7.4;                     // même estimation que le socle
/* Dessin cadré tout seul : les points sont donnés sans se soucier des bords, le cadre s'ajuste (4 px de marge). */
function figure(alt, el){
  const xs = [], ys = [], voir = (x, y) => { xs.push(x); ys.push(y); };
  el.forEach(e => {
    if (e[0] === 'forme' || e[0] === 'ligne') e[1].forEach(p => voir(p[0], p[1]));
    else if (e[0] === 'cercle'){ voir(e[1][0] - e[2], e[1][1] - e[2]); voir(e[1][0] + e[2], e[1][1] + e[2]); }
    else if (e[0] === 'texte'){ const w = largeur(e[2]), g = e[1][0] - (e[3] === 'debut' ? 0 : e[3] === 'fin' ? w : w / 2); voir(g, e[1][1] - 7); voir(g + w, e[1][1] + 7); }
  });
  const dx = 4 - Math.min.apply(null, xs), dy = 4 - Math.min.apply(null, ys), d = p => [p[0] + dx, p[1] + dy];
  return dessin(alt, Math.max.apply(null, xs) + dx + 4, Math.max.apply(null, ys) + dy + 4, el.map(e =>
    e[0] === 'forme' || e[0] === 'ligne' ? [e[0], e[1].map(d), e[2]] : e[0] === 'droit' ? [e[0], d(e[1]), d(e[2]), d(e[3])] : [e[0], d(e[1])].concat(e.slice(2))));
}
const rect = (x, y, l, h, m) => ['forme', [[x, y], [x + l, y], [x + l, y + h], [x, y + h]], m];
/* lig rangées de col petits carrés de c pixels. */
function quadrillage(x, y, col, lig, c, m){
  const t = [rect(x, y, col * c, lig * c, m)];
  for (let i = 1; i < col; i++) t.push(['ligne', [[x + i * c, y], [x + i * c, y + lig * c]], 'gris']);
  for (let i = 1; i < lig; i++) t.push(['ligne', [[x, y + i * c], [x + col * c, y + i * c]], 'gris']);
  return t;
}
/* Une longueur écrite le long du trait PQ, du côté opposé au point « loin ». */
function cote(P, Q, loin, t, m){
  const x = (P[0] + Q[0]) / 2, y = (P[1] + Q[1]) / 2, l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  let nx = (P[1] - Q[1]) / l, ny = (Q[0] - P[0]) / l;
  if ((loin[0] - x) * nx + (loin[1] - y) * ny > 0){ nx = -nx; ny = -ny; }
  const k = 5 + Math.abs(nx) * largeur(t) / 2 + Math.abs(ny) * 7;
  return ['texte', [x + nx * k, y + ny * k], t, 'milieu', m];
}
/* Triangle rectangle de côtés a < b < c, couché sur son grand côté long de l pixels : coins gauche, droit et haut, pied de la hauteur. */
function couche(a, b, c, l){
  const e = l / c, pied = [a * a / c * e, 0];
  return {G: [0, 0], D: [l, 0], H: [pied[0], -a * b / c * e], P: pied};
}

/* 6 · Aire fixée, côtés entiers : le plus petit périmètre. Aucune aire de la liste n'est un carré parfait. Le tour plus petit
   de 2 est toujours impossible ; le tour plus grand de 2 est celui d'un autre rectangle, ou d'un carré trop grand.
   Pas 80 ni 96 : leur tour plus grand de 2 ne viendrait d'aucune erreur. */
OFF.ajouter(6, {theme: 'geometrie', saisie: true, lecon: 'alb-23-optimisation', gen(R){
  const N = R.pick([24, 30, 40, 42, 54, 56, 60, 70, 72, 84, 90]);      // jamais 48, l'aire de l'original
  const L = []; for (let d = 1; d * d < N; d++) if (N % d === 0) L.push([d, N / d]);
  const tour = c => 2 * (c[0] + c[1]), n = L.length, [p, g] = L[n - 1], T = tour(L[n - 1]);
  const plusieurs = 'Plusieurs rectangles ont cette aire, mais leurs tours sont différents.', virgule = u => ' veut dire sans virgule : un côté de 2,5 ' + u + ' est interdit.';
  const S = R.pick([
    {u: 'cm', q: 'Un rectangle a une aire de ' + N + ' cm². Sa longueur et sa largeur sont des nombres entiers de centimètres. Quel est, en cm, le plus petit périmètre qu\'il peut avoir ?',
     c: 'Le périmètre, c\'est la longueur du tour : on te demande le plus petit tour possible, en cm.\nL\'aire, c\'est la place à l\'intérieur : ici, celle de ' + N + ' petits carrés de 1 cm de côté. ' + plusieurs + '\nLe mot « entiers »' + virgule('cm')},
    {u: 'cm', q: 'On cherche les rectangles de ' + N + ' cm² dont chaque côté mesure un nombre entier de centimètres. Parmi eux, quel est le plus petit périmètre, en cm ?',
     c: N + ' cm², c\'est l\'aire : la place de ' + N + ' petits carrés de 1 cm de côté. ' + plusieurs + '\nLa longueur du tour, c\'est le périmètre : on te demande le plus petit, en cm.\nLe mot « entier »' + virgule('cm')},
    {u: 'm', q: 'Un enclos rectangulaire doit avoir une aire de ' + N + ' m², et ses côtés mesurent un nombre entier de mètres. On l\'entoure d\'un grillage. Combien de mètres de grillage faut-il, au minimum ?',
     c: 'Le grillage fait le tour de l\'enclos : on te demande donc le plus petit périmètre possible, en mètres.\nL\'aire, c\'est la place à l\'intérieur : celle de ' + N + ' carrés de 1 m de côté. ' + plusieurs + '\nLe mot « entier »' + virgule('m')},
    {u: 'm', q: 'On assemble ' + N + ' dalles carrées de 1 m de côté pour former une terrasse rectangulaire, sans trou et sans couper de dalle. Quel est le plus petit périmètre possible de la terrasse, en mètres ?',
     c: 'Avec les mêmes ' + N + ' dalles, on peut faire une terrasse longue et étroite, ou une terrasse presque carrée : l\'aire est la même, mais pas la longueur du tour.\nCette longueur du tour, c\'est le périmètre : on te demande le plus petit, en mètres.\nOn ne coupe pas les dalles : chaque côté mesure donc un nombre entier de mètres.'}
  ]);
  const u = ' ' + S.u, a = nb(T) + u, d = c => c[0] + u + ' sur ' + c[1] + u, somme = p + ' + ' + g + ' + ' + p + ' + ' + g;
  const autre = L.slice(0, n - 1).filter(c => tour(c) !== T + 2).pop(), proche = L.filter(c => tour(c) === T + 2)[0];
  const demi = T / 2 - 1, m1 = Math.floor(demi / 2), m2 = demi - m1;            // les deux côtés les plus proches pour un tour de T − 2
  const gros = Math.ceil(Math.sqrt(N));                                         // côté du premier carré trop grand : son tour est T + 2
  const deRect = c => 'C\'est le tour du rectangle de ' + d(c) + '. Un autre rectangle de ' + N + u + '² a des côtés plus proches l\'un de l\'autre, donc un tour plus court.';
  const e = 280 / N;                                                            // pixels par unité, pour comparer les deux premiers rectangles
  const tours = (alt, fin) => tableau('Tous les rectangles d\'aire ' + N + ' et leur tour ; ' + alt, [['Côtés', 'Tour']].concat(L.map((c, i) => i < n - 1 ? [d(c), nb(tour(c)) + u] : [[d(c), 'ok'], [fin, 'ok']])), {cote: false});
  return {
    q: S.q, a, s: nb(T), choix: qcm(a, [nb(T - 2) + u, nb(T + 2) + u, nb(tour(autre)) + u], voisins(T, u, 2)),
    aide: [
      S.c,
      ['Exemple : 12 carrés de chocolat de 1 cm de côté, à ranger en rectangle.\n1 rangée de 12 : le tour fait 12 + 1 + 12 + 1 = 26 cm.\n2 rangées de 6 : le tour fait 6 + 2 + 6 + 2 = 16 cm.\n3 rangées de 4 : le tour fait 4 + 3 + 4 + 3 = 14 cm. Ensuite viendrait 4 rangées de 3 : c\'est le même rectangle, tourné.\nLe plus petit tour est 14 cm. Plus le rectangle est proche d\'un carré, plus son tour est court.',
       figure('Les trois façons de ranger 12 carrés de chocolat, avec leur tour : 26, 16 et 14 cm', [].concat(
         quadrillage(0, 0, 12, 1, 17), [['texte', [212, 8.5], 'tour : 26 cm', 'debut']],
         quadrillage(0, 31, 6, 2, 17), [['texte', [110, 48], 'tour : 16 cm', 'debut']],
         quadrillage(0, 79, 4, 3, 17, 'plein'), [['texte', [76, 104.5], 'tour : 14 cm', 'debut', 'ok']]))],
      ['Fais pareil avec ' + N + '. Premier rectangle : ' + d(L[0]) + '. Deuxième : ' + d(L[1]) + ', car 2 × ' + N / 2 + ' = ' + N + '.\nEssaie ensuite 3, 4, 5… et garde ce qui tombe juste. Tu t\'arrêtes quand tu retombes sur un rectangle déjà trouvé.\nQuel rectangle a les deux côtés les plus proches l\'un de l\'autre ?',
       figure('Les deux premiers rectangles à la même échelle : ' + d(L[0]) + ', puis ' + d(L[1]), [
         rect(0, 0, 280, e), ['texte', [0, e + 13], d(L[0]), 'debut'],
         rect(0, e + 32, 140, 2 * e), ['texte', [150, 2 * e + 32], d(L[1]), 'debut']])],
      ['Voici tous les rectangles possibles. Leur tour est déjà calculé, sauf celui du dernier.\nAdditionne ses quatre côtés : ' + somme + '. Vérifie ensuite que c\'est bien le plus petit tour du tableau.',
       tours('le dernier est à calculer', '?')]
    ],
    expl: lignes(
      'Les deux côtés, multipliés l\'un par l\'autre, doivent donner ' + N + '. On cherche donc les produits de deux entiers qui font ' + N + '.',
      'On trouve ' + L.map(c => c[0] + ' × ' + c[1]).join(' ; ') + '.',
      'Les deux côtés les plus proches sont ' + p + ' et ' + g + '. Le tour de ce rectangle fait ' + somme + ' = ' + a + '.',
      'Les autres rectangles ont un tour plus grand : ' + liste(L.slice(0, n - 1).map(c => nb(tour(c)))) + u + '. La réponse est donc ' + a + '.'),
    fig: tours('le plus petit est ' + a, a),
    erreurs: [
      [nb(T - 2) + u, 'Le plus grand rectangle qui a ce tour est ' + (m1 === m2 ? 'un carré de ' + m1 + u + ' de côté' : 'celui de ' + d([m1, m2])) + '. Son aire fait ' + m1 + ' × ' + m2 + ' = ' + m1 * m2 + u + '² : pas assez pour ' + N + u + '².'],
      [nb(T + 2) + u, proche ? deRect(proche) : 'C\'est le tour d\'un carré de ' + gros + u + ' de côté. Mais son aire fait ' + gros + ' × ' + gros + ' = ' + gros * gros + u + '², pas ' + N + u + '². Cherche deux entiers qui donnent ' + N + ' quand on les multiplie.'],
      [nb(tour(autre)) + u, deRect(autre)]]
  };
}});

/* 11 · Trois côtés donnés : reconnaître l'angle droit, puis l'aire. Jamais 7, 24, 25 (l'original), ni 5, 12, 13 et 6, 8, 10,
   où le périmètre donne le même nombre que l'aire. */
OFF.ajouter(11, {theme: 'geometrie', saisie: true, lecon: 'alb-27-geometrie-plane', gen(R){
  const [x, y, z] = R.pick([[8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [30, 40, 50], [9, 40, 41]]);
  const u = R.pick([' cm', ' cm', ' m']), U = u + '²', trois = x + u + ', ' + y + u + ' et ' + z + u, aire = x * y / 2, a = nb(aire) + U;
  const S = u === ' m'
    ? {q: 'Un jardin triangulaire est fermé par trois murs droits, de ' + trois + '. On sème du gazon partout. Quelle est l\'aire à semer, en m² ?', c: 'l\'aire du jardin : la surface de gazon, en m²', t: 'jardin'}
    : R.pick([
      {q: 'Les trois côtés d\'un triangle mesurent ' + trois + '. Quelle est l\'aire de ce triangle, en cm² ?', c: 'l\'aire du triangle : la surface à l\'intérieur, en cm²', t: 'triangle'},
      {q: 'Quelle est, en cm², l\'aire d\'un triangle de côtés ' + trois + ' ?', c: 'l\'aire du triangle : la surface à l\'intérieur, en cm²', t: 'triangle'},
      {q: 'On découpe un triangle dans du tissu. Ses bords mesurent ' + trois + '. Quelle est l\'aire de ce morceau de tissu, en cm² ?', c: 'l\'aire du morceau : la surface de tissu, en cm²', t: 'morceau'}]);
  const car = v => v + ' × ' + v + ' = ' + nb(v * v), pair = x * z % 2 === 0;
  const T = couche(x, y, z, 230), e = Math.min(220 / y, 130 / x), B = [0, x * e], HG = [0, 0], BD = [y * e, x * e];      // B : le coin de l'angle droit
  return {
    q: S.q, a, s: nb(aire), choix: qcm(a, [nb(x * y) + U, nb(x * z) + U, nb(pair ? x * z / 2 : x + y + z) + U], voisins(aire, U, 2)),
    aide: [
      ['On te demande ' + S.c + '. Tu connais les trois côtés, et rien d\'autre.\nPour une aire, il faut deux longueurs qui se croisent à angle droit, comme au coin d\'une feuille.\nL\'énoncé ne dit pas s\'il y a un angle droit : c\'est à vérifier en premier.',
       figure('Un triangle de côtés ' + trois, [['forme', [T.G, T.D, T.H]], cote(T.G, T.H, T.D, x + u), cote(T.H, T.D, T.G, y + u), cote(T.G, T.D, T.H, z + u)])],
      ['Exemple : un morceau de carton en triangle, de côtés 3 cm, 4 cm et 5 cm.\nOn multiplie chaque côté par lui-même : 3 × 3 = 9, 4 × 4 = 16 et 5 × 5 = 25.\nLes deux plus petits résultats font 9 + 16 = 25 : pile le plus grand. Quand ça arrive, il y a un angle droit, entre les deux petits côtés. C\'est la règle de Pythagore.\nLe carton est donc la moitié d\'un rectangle de 3 cm sur 4 cm. Le rectangle fait 3 × 4 = 12 cm², et le carton 12 ÷ 2 = 6 cm². Le côté de 5 cm ne sert pas dans ce calcul.',
       figure('Le triangle de côtés 3, 4 et 5 est la moitié d\'un rectangle de 12 petits carrés', quadrillage(0, 0, 4, 3, 34).concat([
         ['forme', [[0, 0], [0, 102], [136, 102]], 'plein'], ['droit', [0, 102], [0, 0], [136, 102]],
         ['texte', [-8, 51], '3 cm', 'fin'], ['texte', [68, 114], '4 cm', 'milieu'], ['texte', [85, 17], '5 cm', 'milieu']]))],
      'Multiplie chaque côté par lui-même : ' + car(x) + ', ' + car(y) + ' et ' + car(z) + '.\nAdditionne les deux plus petits résultats. Est-ce que tu tombes pile sur ' + nb(z * z) + ' ?\nSi oui, entre quels côtés se trouve l\'angle droit ?',
      [nb(x * x) + ' + ' + nb(y * y) + ' = ' + nb(z * z) + ' : il y a un angle droit, entre le côté de ' + x + u + ' et celui de ' + y + u + '.\nLe ' + S.t + ' est donc la moitié d\'un rectangle de ' + x + u + ' sur ' + y + u + '. Le côté de ' + z + u + ' ne sert plus.\nCalcule l\'aire de ce rectangle, puis divise-la par 2.',
       figure('Le triangle est la moitié d\'un rectangle de ' + x + u + ' sur ' + y + u, [
         rect(0, 0, BD[0], BD[1], 'tirets'), ['forme', [HG, B, BD], 'plein'], ['droit', B, HG, BD],
         cote(HG, B, BD, x + u), cote(B, BD, HG, y + u), cote(HG, BD, B, z + u)])]
    ],
    expl: lignes(
      'On multiplie chaque côté par lui-même : ' + car(x) + ', ' + car(y) + ' et ' + car(z) + '.',
      nb(x * x) + ' + ' + nb(y * y) + ' = ' + nb(z * z) + ', donc il y a un angle droit, entre les côtés de ' + x + u + ' et de ' + y + u + '.',
      'Le ' + S.t + ' est donc la moitié d\'un rectangle de ' + x + u + ' sur ' + y + u + ', dont l\'aire est ' + x + ' × ' + y + ' = ' + nb(x * y) + U + '.',
      'L\'aire du ' + S.t + ' est ' + nb(x * y) + ' ÷ 2 = ' + a + '.'),
    erreurs: [
      [nb(x * y) + U, 'C\'est ' + x + ' × ' + y + ', l\'aire du rectangle de ' + x + u + ' sur ' + y + u + '. Le ' + S.t + ' n\'en couvre qu\'une partie : quelle part ?'],
      [nb(x * z) + U, 'C\'est ' + x + ' × ' + z + '. Ces deux côtés ne se croisent pas à angle droit. Cherche les deux côtés qui forment l\'angle droit.'],
      pair ? [nb(x * z / 2) + U, 'C\'est ' + x + ' × ' + z + ' ÷ 2. Mais ces deux côtés ne forment pas l\'angle droit : il est toujours en face du plus grand côté.']
        : [nb(x + y + z) + U, 'C\'est ' + x + ' + ' + y + ' + ' + z + ', la longueur du tour. L\'aire, c\'est la surface à l\'intérieur.']]
  };
}});

/* 15 · Triangle dans un carré, un sommet au milieu d'un côté. Le mot « milieu » ne change rien à la hauteur : c'est le piège. */
OFF.ajouter(15, {theme: 'geometrie', saisie: true, lecon: 'alb-27-geometrie-plane', gen(R){
  const sorte = R.pick(['lettres', 'lettres', 'cour', 'feuille']), u = sorte === 'cour' ? ' m' : ' cm', U = u + '²';
  const c = R.pick(sorte === 'cour' ? [12, 14, 16, 18, 20, 30] : [6, 10, 12, 14, 16, 18, 20, 30]), aire = c * c / 2, a = nb(aire) + U;      // jamais 8 (l'original)
  const [nom, M] = R.pick([['EFGH', 'M'], ['PQRS', 'M'], ['KLMN', 'P'], ['RSTU', 'N']]), k = R.int(0, 3);      // M au milieu du côté n° k
  const [A, B, C, D] = [0, 1, 2, 3].map(i => nom[(k + i) % 4]), entre = (s, t) => '[' + (s < t ? s + t : t + s) + ']';      // A et B en haut, C et D en bas, en tournant
  const S = {
    lettres: {q: 'On place ' + M + ' au milieu du côté ' + entre(A, B) + ' d\'un carré ' + nom + ' de ' + c + u + ' de côté. (' + nom.split('').join(', ') + ' se suivent quand on fait le tour du carré.) Quelle est l\'aire du triangle ' + D + M + C + ', en cm² ?',
      c: 'Le triangle ' + D + M + C + ' relie ' + M + ', au milieu d\'un côté, aux deux coins d\'en face. On te demande son aire : la surface colorée, en cm².', h: M, b: 'côté ' + entre(C, D), t: 'triangle ' + D + M + C, de: 'de ' + M},
    cour: {q: 'Une cour carrée mesure ' + c + ' m de côté. On plante un piquet au milieu d\'un côté, puis on tend deux cordes toutes droites, du piquet jusqu\'aux deux coins du côté d\'en face. Quelle est l\'aire du triangle formé par les deux cordes et ce côté, en m² ?',
      c: 'Vu du ciel, les deux cordes et le côté d\'en face dessinent un triangle dans la cour. On te demande son aire : la surface colorée, en m².', h: 'piquet', b: 'côté d\'en face', t: 'triangle', de: 'du piquet'},
    feuille: {q: 'Une feuille carrée mesure ' + c + ' cm de côté. On la coupe en suivant deux traits droits, du milieu du bord du haut jusqu\'aux deux coins du bas. Quelle est l\'aire du grand triangle obtenu, en cm² ?',
      c: 'Les deux coups de ciseaux partent du même point, au milieu du haut, et finissent dans les coins du bas. On te demande l\'aire du grand triangle : la surface colorée, en cm².', h: 'milieu', b: 'bord du bas', t: 'grand triangle', de: 'du milieu du haut'}
  }[sorte];
  const l = 140, base = [rect(0, 0, l, l), ['forme', [[l / 2, 0], [l, l], [0, l]], 'plein'], ['point', [l / 2, 0]], ['texte', [l / 2, -13], S.h, 'milieu'], ['texte', [l + 7, l / 2], c + u, 'debut']]
    .concat(sorte === 'lettres' ? [['texte', [-9, -8], A, 'milieu'], ['texte', [l + 9, -8], B, 'milieu'], ['texte', [l + 9, l + 9], C, 'milieu'], ['texte', [-9, l + 9], D, 'milieu']] : []);
  return {
    q: S.q, a, s: nb(aire), choix: qcm(a, [nb(c * c / 4) + U, nb(c * c) + U, nb(3 * c * c / 4) + U], voisins(aire, U, c)),
    aide: [
      [S.c + '\nLe mot « milieu » peut tromper : il donne envie de compter avec ' + c / 2 + ', la moitié de ' + c + '. Sur le dessin, regarde jusqu\'où monte le triangle.', figure('Un carré de ' + c + u + ' de côté ; le triangle coloré va du milieu du haut jusqu\'aux deux coins du bas', base)],
      ['Exemple : un mouchoir carré de 4 carreaux sur 4, soit 16 carreaux. On relie le milieu du haut aux deux coins du bas.\nUn trait part du milieu du haut et descend tout droit. Il traverse tout le mouchoir : il mesure 4 carreaux, pas 2. Il coupe le mouchoir en deux rectangles de 2 × 4 = 8 carreaux.\nDans le rectangle de gauche, le bord du triangle va d\'un coin au coin opposé : il coupe ce rectangle en deux moitiés. Le triangle en prend 8 ÷ 2 = 4 carreaux. À droite, pareil : 4 carreaux.\nEn tout, le triangle couvre 4 + 4 = 8 carreaux : la moitié du mouchoir.',
       figure('Le triangle dans un mouchoir de 16 carreaux, coupé en deux par un trait vertical', quadrillage(0, 0, 4, 4, 32).concat([['forme', [[64, 0], [128, 128], [0, 128]], 'plein'], ['ligne', [[64, 0], [64, 128]], 'ok'], ['texte', [135, 64], '4 carreaux', 'debut']]))],
      ['Trace le trait qui va ' + S.de + ' tout droit jusqu\'au ' + S.b + '. Il traverse le carré : il mesure ' + c + u + ', et pas ' + c / 2 + u + '.\nCe trait coupe le carré en deux rectangles. Quelle part de chaque rectangle le triangle prend-il ?',
       figure('Le trait du milieu mesure ' + c + u + ' et coupe le carré en deux rectangles', base.concat([['ligne', [[l / 2, 0], [l / 2, l]], 'ok'], ['droit', [l / 2, l], [l, l], [l / 2, 0]], ['texte', [l / 2 + 6, l - 34], c + u, 'debut', 'ok']]))],
      'Le triangle prend la moitié de chaque rectangle, donc la moitié du carré entier.\nLe carré entier fait ' + c + ' × ' + c + ' = ' + nb(c * c) + U + '. Prends-en la moitié.\nLa règle habituelle dit la même chose : l\'aire d\'un triangle, c\'est un côté × la hauteur, divisé par 2. Ici, les deux mesurent ' + c + u + '.'
    ],
    expl: lignes(
      'On trace la hauteur du triangle, ' + S.de + ' tout droit jusqu\'au ' + S.b + '. Elle traverse le carré, donc elle mesure ' + c + u + '.',
      'L\'aire d\'un triangle, c\'est un côté × la hauteur qui arrive dessus, divisé par 2.',
      'Le ' + S.b + ' mesure ' + c + u + ' et la hauteur aussi : ' + c + ' × ' + c + ' ÷ 2 = ' + nb(c * c) + ' ÷ 2 = ' + nb(aire) + '.',
      'L\'aire du ' + S.t + ' est de ' + a + ', la moitié de celle du carré.'),
    erreurs: [
      [nb(c * c / 4) + U, 'C\'est ' + c + ' × ' + c / 2 + ' ÷ 2 : le mot « milieu » a fait prendre la moitié de ' + c + '. Mais la hauteur du triangle traverse tout le carré. Combien mesure-t-elle ?'],
      [nb(c * c) + U, 'C\'est ' + c + ' × ' + c + ', l\'aire du carré entier. Le triangle n\'en couvre qu\'une partie : quelle part ?'],
      [nb(3 * c * c / 4) + U, 'C\'est l\'aire du carré moins celle d\'un seul petit triangle. Trace le carré : que reste-t-il de chaque côté du grand triangle ?']]
  };
}});

/* ---------- horloge ---------- */
/* Point à la distance r du centre c, sur la direction deg comptée depuis le 12, dans le sens des aiguilles. */
const polaire = (c, r, deg) => [c[0] + r * Math.sin(deg * Math.PI / 180), c[1] - r * Math.cos(deg * Math.PI / 180)];
const arc = (c, r, d1, d2) => { const t = []; for (let d = d1; d < d2; d += 5) t.push(polaire(c, r, d)); return t.concat([polaire(c, r, d2)]); };
/* Cadran à h h 30. mesures : colorie les parts entre les deux aiguilles et écrit leur angle autour du cadran. */
function horloge(h, mesures){
  const c = [0, 0], petite = h % 12 * 30 + 15, el = [], bornes = petite < 180 ? [petite] : [];
  for (let d = 30 * Math.ceil(Math.min(petite, 180) / 30); d <= Math.max(petite, 180); d += 30) bornes.push(d);
  if (petite > 180) bornes.push(petite);
  if (mesures) for (let i = 1; i < bornes.length; i++) el.push(['forme', [c].concat(arc(c, 60, bornes[i - 1], bornes[i])), 'plein'], ['texte', polaire(c, 110, (bornes[i - 1] + bornes[i]) / 2), bornes[i] - bornes[i - 1] + '°', 'milieu', 'ok']);
  el.push(['cercle', c, 90]);
  for (let i = 1; i <= 12; i++) el.push(['texte', polaire(c, 75, 30 * i), String(i), 'milieu']);
  el.push(['ligne', [c, polaire(c, 60, 180)]], ['ligne', [c, polaire(c, 38, petite)], 'ok'], ['point', c]);
  return figure('Horloge à ' + h + ' h 30 : la grande aiguille est sur le 6, la petite est à mi-chemin entre le ' + h + ' et le ' + (h % 12 + 1) + (mesures ? ' ; les parts entre les deux aiguilles sont mesurées' : ''), el);
}

/* 21 · Angle des aiguilles à une heure et demie. La petite aiguille a bougé pendant la demi-heure : c'est le piège.
   Ni 3 h 30 (l'original), ni 5 h 30 et 6 h 30, où il ne resterait aucune part entière à compter. */
OFF.ajouter(21, {theme: 'geometrie', saisie: true, lecon: 'alb-14-calendriers-horloges', gen(R){
  const H = R.pick([12, 1, 2, 4, 7, 8, 9, 10, 11]), suiv = h => h % 12 + 1, avant = h => h % 12 < 6, parts = h => avant(h) ? 5 - h % 12 : h - 6;
  const angle = 30 * parts(H) + 15, a = angle + '°', pile = 30 * (avant(H) ? parts(H) + 1 : parts(H)), M = avant(H) ? (H === 4 ? 2 : 4) : (H === 7 ? 8 : 7);
  /* Ce qu'il y a entre les deux aiguilles, en partant de celle qui vient en premier dans le sens de la montre. */
  const entieres = (h, calcul) => (parts(h) === 1 ? 'une part entière : 30°' : parts(h) + ' parts entières' + (calcul ? ' : ' + parts(h) + ' × 30 = ' + 30 * parts(h) + '°' : ', de 30° chacune'));
  const compte = (h, calcul) => avant(h)
    ? 'De la petite aiguille au ' + suiv(h) + ', il reste une demi-part : 15°. Du ' + suiv(h) + ' au 6, il y a ' + entieres(h, calcul) + '.'
    : 'Du 6 au ' + h + ', il y a ' + entieres(h, calcul) + '. Du ' + h + ' à la petite aiguille, il y a une demi-part : 15°.';
  const total = h => avant(h) ? '15 + ' + 30 * parts(h) : 30 * parts(h) + ' + 15', t = H + ' h 30';
  const q = R.pick([
    'Une horloge à aiguilles marque ' + t + ' pile. Ses deux aiguilles forment deux angles. Combien mesure le plus petit des deux, en degrés ?',
    'Sur une montre, la petite aiguille montre les heures et la grande les minutes. Il est exactement ' + t + '. Combien de degrés y a-t-il entre les deux aiguilles ? (On demande le plus petit des deux angles.)',
    'La pile d\'une horloge vient de lâcher : les aiguilles sont arrêtées sur ' + t + '. Quel est le plus petit angle entre la petite et la grande aiguille, en degrés ?']);
  return {
    q, a, s: String(angle), choix: qcm(a, [pile + '°', (avant(H) ? pile - 30 : pile + 30) + '°', (avant(H) ? pile + 15 : pile - 15) + '°'], voisins(angle, '°', 15)),
    aide: [
      'Un angle, c\'est l\'ouverture entre les deux aiguilles. Un tour complet fait 360°, un demi-tour 180°.\nIl y a une ouverture de chaque côté : on te demande la plus petite, donc moins de 180°.\nLe piège est dans les 30 minutes : pendant ce temps, la petite aiguille a avancé elle aussi.',
      ['Exemple : il est ' + M + ' h 30. Le cadran est comme une pizza coupée en 12 parts. Un tour fait 360°, donc une part fait 360 ÷ 12 = 30°, et une demi-part 15°.\nLa grande aiguille est sur le 6. La petite était sur le ' + M + ' à ' + M + ' h, et elle sera sur le ' + suiv(M) + ' à ' + suiv(M) + ' h. À ' + M + ' h 30, elle est donc pile au milieu des deux.\n' + compte(M, true) + '\nL\'angle entre les aiguilles mesure ' + total(M) + ' = ' + (30 * parts(M) + 15) + '°.', horloge(M, true)],
      ['Place les aiguilles à ' + t + '. La grande est sur le 6. La petite n\'est plus sur le ' + H + ' : elle est à mi-chemin entre le ' + H + ' et le ' + suiv(H) + '.\nUne part va d\'une heure à la suivante, et elle fait 30°.\nCombien de parts entières comptes-tu entre les deux aiguilles ? Et quel morceau reste-t-il ?', horloge(H, false)],
      [compte(H, false) + '\nAdditionne ces morceaux : ' + (parts(H) === 1 ? (avant(H) ? '15, puis 30.' : '30, puis 15.') : avant(H) ? '15, puis ' + parts(H) + ' fois 30.' : parts(H) + ' fois 30, puis 15.'), horloge(H, true)]
    ],
    expl: lignes(
      'Un tour fait 360° et le cadran a 12 parts, donc une part fait 360 ÷ 12 = 30°.',
      'À ' + t + ', la grande aiguille est sur le 6. La petite avance d\'une part en une heure, donc d\'une demi-part en 30 minutes : elle est à mi-chemin entre le ' + H + ' et le ' + suiv(H) + '.',
      compte(H, true),
      'L\'angle mesure donc ' + total(H) + ' = ' + a + '.'),
    erreurs: [
      [pile + '°', 'C\'est l\'angle si la petite aiguille était restée pile sur le ' + H + '. En 30 minutes, elle a fait la moitié du chemin vers le ' + suiv(H) + '.'],
      [(avant(H) ? pile - 30 : pile + 30) + '°', 'C\'est l\'angle si la petite aiguille était déjà sur le ' + suiv(H) + '. À ' + t + ', elle n\'a fait que la moitié du chemin.'],
      H === 12 ? [pile + 15 + '°', 'C\'est l\'autre angle, le plus grand : à eux deux, ils font un tour complet de 360°. On te demande le plus petit, donc moins de 180°.']
        : avant(H) ? [pile + 15 + '°', 'C\'est ' + pile + ' + 15. Or la petite aiguille avance vers le 6, donc elle se rapproche de la grande.']
        : [pile - 15 + '°', 'C\'est ' + pile + ' − 15. Or la petite aiguille s\'éloigne du 6, donc de la grande.']]
  };
}});

/* 46 · Du tour d'un cercle à son aire, en passant par le rayon. π reste écrit π. Ni rayon 5 (l'original), ni rayon 4 : le double
   du tour y donnerait l'aire par hasard. Le rayon 3 sert dans l'exemple. */
OFF.ajouter(46, {theme: 'geometrie', saisie: false, lecon: 'alb-27-geometrie-plane', gen(R){
  const r = R.pick([6, 7, 8, 9, 10, 11, 12, 15, 20]), d = 2 * r;
  const S = R.pick([
    {u: ' cm', q: 'La circonférence d\'un cercle mesure ' + d + 'π cm. Quelle est l\'aire du disque qu\'il entoure ?', c: 'La circonférence, c\'est la longueur du tour du cercle. On te demande l\'aire : la surface à l\'intérieur, en cm².'},
    {u: ' cm', q: 'Le périmètre d\'un disque est égal à ' + d + 'π cm. Combien vaut l\'aire de ce disque ?', c: 'Le périmètre du disque, c\'est la longueur de son tour. On te demande son aire : toute la surface ronde à l\'intérieur, en cm².'},
    {u: ' cm', q: 'Un ruban de ' + d + 'π cm fait exactement une fois le tour d\'un gâteau rond. Quelle est l\'aire du dessus du gâteau ?', c: 'Le ruban donne la longueur du tour du gâteau. On te demande l\'aire du dessus : toute la surface ronde, en cm².'},
    {u: ' m', q: 'Un bassin est parfaitement rond, et son bord mesure ' + d + 'π m de long. Quelle est l\'aire de la surface de l\'eau ?', c: 'Le bord, c\'est le tour du bassin. On te demande l\'aire : toute la surface ronde à l\'intérieur, en m².'}]);
  const u = S.u, U = 'π' + u + '²', a = nb(r * r) + U, c = [0, 0];
  const surRayon = (t, px, n) => figure('Disque de rayon ' + t + ', avec un carré construit sur le rayon', [['cercle', c, px]].concat(quadrillage(0, -px, n, n, px / n, 'plein'), [['ligne', [c, [px, 0]], 'ok'], ['point', c], ['texte', [px / 2, 13], t, 'milieu', 'ok'], ['texte', [px + 7, -px / 2], t, 'debut']]));
  return {
    q: S.q, a, choix: qcm(a, [nb(d * d) + U, d + U, 2 * d + U], voisins(r * r, U, r)),
    aide: [
      S.c + '\nπ est un nombre, un peu plus grand que 3, qu\'on laisse écrit : ' + d + 'π veut dire « ' + d + ' fois π », et ta réponse aura un π aussi.\nCe qui relie le tour à l\'aire, c\'est le rayon : la distance du centre au bord.',
      ['Exemple : un dessous de verre rond, dont le tour mesure 6π cm.\nLe tour d\'un cercle, c\'est 2 rayons × π. Ici, c\'est 6 × π : donc 2 rayons font 6 cm, et un rayon fait 6 ÷ 2 = 3 cm.\nL\'aire, c\'est rayon × rayon × π. Regarde le carré construit sur le rayon : il fait 3 × 3 = 9 cm². Le disque contient π fois ce carré, un peu plus de 3 fois.\nL\'aire du dessous de verre est donc 9 × π, ce qu\'on écrit 9π cm². Et pas 6 × 6 = 36 : 6 cm, ce sont 2 rayons, pas un seul.', surRayon('3 cm', 66, 3)],
      ['Le tour, c\'est 2 rayons × π. Ici, il mesure ' + d + 'π' + u + ', donc 2 rayons font ' + d + u + '.\nCombien mesure un seul rayon ?',
       figure('Deux rayons bout à bout traversent le disque : ' + d + u, [['cercle', c, 72], ['ligne', [[-72, 0], [72, 0]], 'ok'], ['point', c], ['texte', [0, -14], d + u, 'milieu', 'ok'], ['texte', [-36, 14], 'rayon', 'milieu'], ['texte', [36, 14], 'rayon', 'milieu']])],
      ['Un rayon fait ' + d + ' ÷ 2 = ' + r + u + '. L\'aire, c\'est rayon × rayon × π.\nCalcule ' + r + ' × ' + r + ', puis écris π juste après.', surRayon(r + u, 72, 1)]
    ],
    expl: lignes(
      'Le tour d\'un cercle, c\'est 2 rayons × π. Il mesure ' + d + 'π' + u + ', donc 2 rayons font ' + d + u + '.',
      'Un rayon fait ' + d + ' ÷ 2 = ' + r + u + '.',
      'L\'aire, c\'est rayon × rayon × π. On calcule ' + r + ' × ' + r + ' = ' + nb(r * r) + ', et on garde π.',
      'L\'aire est donc de ' + a + '.'),
    erreurs: [
      [nb(d * d) + U, 'C\'est ' + d + ' × ' + d + ' × π. Or ' + d + u + ', ce sont 2 rayons, pas un seul.'],
      [d + U, 'C\'est le même nombre que pour le tour. Pour l\'aire, on multiplie le rayon par lui-même.'],
      [2 * d + U, 'C\'est 2 × ' + d + ' × π : la règle du tour, avec ' + d + ' pris pour le rayon. L\'aire, c\'est rayon × rayon × π.']]
  };
}});

/* Polygone dont les coins sont dans S. On part du premier coin ; k triangles sont tracés et numérotés. */
function decoupe(S, k){
  const el = [['forme', S]];
  for (let i = 1; i <= k; i++){
    const [A, B, C] = [S[0], S[i], S[i + 1]], l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), a = l(B, C), b = l(A, C), c = l(A, B), s = a + b + c;
    if (i < S.length - 2) el.push(['ligne', [A, C]]);
    el.push(['texte', [0, 1].map(j => (a * A[j] + b * B[j] + c * C[j]) / s), String(i), 'milieu']);      // au centre du plus grand rond qui tient dans le triangle
  }
  return el.concat([['point', S[0], 'ok']]);
}
/* n coins sur un ovale, le premier en bas : une figure sans creux, mais pas régulière. Au-delà de 8 côtés, les coins du bas
   sont plus espacés : sinon le premier et le dernier triangle seraient trop fins pour leur numéro. */
const ovale = (n, x, y, rx, ry) => Array.from({length: n}, (_, i) => { const d = 2 * Math.PI * i / n, t = Math.PI + d + (n > 8 ? .4 : 0) * Math.sin(d); return [x + rx * Math.sin(t), y - ry * Math.cos(t)]; });

/* 52 · Somme des angles d'un polygone convexe, en le découpant en triangles. Jamais 5 côtés (l'original). */
OFF.ajouter(52, {theme: 'geometrie', saisie: false, lecon: 'alb-27-geometrie-plane', gen(R){
  const n = R.pick([6, 7, 8, 9, 10, 12]), k = n - 2, m = n === 6 ? 7 : 6, a = nb(180 * k) + '°';
  const nom = {6: 'hexagone', 7: 'heptagone', 8: 'octogone', 9: 'ennéagone', 10: 'décagone', 12: 'dodécagone'}[n];
  const creux = '« Convexe » veut dire sans creux : aucun coin ne rentre vers l\'intérieur.', poly = 'Un polygone convexe, c\'est une figure fermée, avec des côtés droits et sans creux : aucun coin ne rentre vers l\'intérieur.';
  const S = R.pick([
    {q: 'On additionne tous les angles intérieurs d\'un ' + nom + ' convexe, une figure à ' + n + ' côtés. Quel total obtient-on ?', c: creux},
    {q: 'Un polygone convexe a ' + n + ' côtés. Combien de degrés font ses ' + n + ' angles intérieurs, tous ensemble ?', c: poly},
    {q: 'Une scène de concert a la forme d\'un polygone convexe à ' + n + ' côtés. On mesure l\'angle intérieur à chacun de ses ' + n + ' coins, puis on additionne tout. Quel total trouve-t-on ?', c: poly},
    {q: 'Un terrain est fermé par ' + n + ' murs droits, et aucun de ses coins ne rentre vers l\'intérieur. On mesure l\'angle intérieur à chaque coin. Quelle est la somme de ces ' + n + ' mesures ?', c: 'Vu du ciel, le terrain est une figure à ' + n + ' côtés, sans creux.'}]);
  const calcul = t => t + ' × 180 = ' + nb(180 * t) + '°';
  return {
    q: S.q, a, choix: qcm(a, [nb(180 * n) + '°', nb(180 * (k + 1)) + '°', nb(180 * (k - 1)) + '°'], voisins(180 * k, '°', 180)),
    aide: [
      'Avec ' + n + ' côtés, la figure a ' + n + ' coins, donc ' + n + ' angles à l\'intérieur. On te demande leur total, en degrés.\n' + S.c + '\nAucun angle n\'est donné, et c\'est normal : le total ne dépend que du nombre de côtés.',
      ['Exemple : on découpe les trois coins d\'un triangle en papier et on les pose côte à côte. Ils forment un trait bien droit : un demi-tour, soit 180°. C\'est vrai pour tous les triangles.\nUn cerf-volant à 4 côtés : un trait, d\'un coin au coin d\'en face, le coupe en 2 triangles. En tout, ' + calcul(2) + '.\nUne table à ' + m + ' côtés : depuis un seul coin, ' + (m - 3) + ' traits la coupent en ' + (m - 2) + ' triangles. En tout, ' + calcul(m - 2) + '.\n4 côtés, 2 triangles ; ' + m + ' côtés, ' + (m - 2) + ' triangles : il y a toujours 2 triangles de moins que de côtés.',
       figure('Un cerf-volant à 4 côtés coupé en 2 triangles, une table à ' + m + ' côtés coupée en ' + (m - 2) + ' triangles', decoupe([[50, 113], [0, 36], [50, -3], [100, 36]], 2).concat(decoupe(ovale(m, 200, 55, 74, 58), m - 2)))],
      ['Pars du coin marqué d\'un point. Tire un trait vers chaque autre coin, sauf ses deux voisins : un côté les relie déjà. Le premier triangle est dessiné.\nAvec ' + n + ' côtés, combien de triangles auras-tu en tout ? Compte bien : le dernier trait en ferme deux d\'un coup.', figure('Une figure à ' + n + ' côtés, avec un premier triangle tracé depuis un coin', decoupe(ovale(n, 0, 0, 140, 104), 1))],
      ['Il y a ' + n + ' − 2 = ' + k + ' triangles. Réunis, leurs angles remplissent exactement tous les coins de la figure.\nChaque triangle compte pour 180° : il reste à calculer ' + k + ' × 180. Par exemple, ' + k + ' × 100, puis ' + k + ' × 80, et tu additionnes.', figure('La figure à ' + n + ' côtés, coupée en ' + k + ' triangles numérotés', decoupe(ovale(n, 0, 0, 140, 104), k))]
    ],
    expl: lignes(
      'Depuis un seul coin, on tire un trait vers chaque coin qui n\'est pas son voisin : la figure est coupée en triangles.',
      'Chaque triangle s\'appuie sur un côté de la figure, en face du coin de départ. Les 2 côtés qui touchent ce coin n\'en portent pas, donc il y a ' + n + ' − 2 = ' + k + ' triangles.',
      'Les angles d\'un triangle font 180° en tout, et les angles des ' + k + ' triangles réunis sont ceux de la figure.',
      'Le total est donc ' + calcul(k) + '.'),
    erreurs: [
      [nb(180 * n) + '°', 'C\'est ' + n + ' × 180, comme s\'il y avait un triangle par côté. Dessine la figure, relie un seul coin à tous les autres, puis compte les triangles.'],
      [nb(180 * (k + 1)) + '°', 'C\'est ' + (k + 1) + ' × 180, comme si la figure se coupait en ' + (k + 1) + ' triangles. Dessine-la, relie un seul coin à tous les autres, puis compte les triangles.'],
      [nb(180 * (k - 1)) + '°', 'C\'est ' + (k - 1) + ' × 180, comme si la figure se coupait en ' + (k - 1) + ' triangles. Dessine-la, relie un seul coin à tous les autres, puis compte les triangles.']]
  };
}});

/* 59 · Hauteur d'un triangle rectangle : la même aire calculée de deux façons. Triangles 3, 4, 5 agrandis k fois, jamais 2 fois
   (l'original) : c'est la seule forme où la hauteur tombe juste avec de petits nombres, et où la moitié du grand côté reste un vrai piège.
   Un tirage sur deux, un mauvais choix est plus petit que la réponse : sinon, prendre le plus petit des quatre suffirait. */
OFF.ajouter(59, {theme: 'geometrie', saisie: false, lecon: 'alb-27-geometrie-plane', gen(R){
  const sorte = R.pick(['hauteur', 'distance', 'equerre', 'rues']), k = R.pick(sorte === 'rues' ? [5, 6, 10, 20, 30, 40] : sorte === 'equerre' ? [3, 4, 5, 6, 8] : [3, 4, 5, 6, 8, 10, 20, 30]);
  const x = 3 * k, y = 4 * k, z = 5 * k, P = x * y, ht = P / z, u = sorte === 'rues' ? ' m' : ' cm', a = nb(ht) + u;
  const S = {
    hauteur: {q: 'Dans un triangle rectangle, les deux côtés qui forment l\'angle droit mesurent ' + x + ' cm et ' + y + ' cm. On trace la hauteur qui part de l\'angle droit. Quelle est sa longueur ?',
      c: 'La hauteur, c\'est le trait qui part du coin de l\'angle droit et qui arrive tout droit sur le grand côté, en formant un nouvel angle droit.'},
    distance: {q: 'Un triangle a un angle droit, entre un côté de ' + x + ' cm et un côté de ' + y + ' cm. Quelle est la plus courte distance entre le coin de cet angle droit et le grand côté ?',
      c: 'Le plus court chemin entre un coin et le côté d\'en face, c\'est le trait qui arrive sur ce côté à angle droit. On l\'appelle la hauteur.'},
    equerre: {q: 'Une équerre tient debout sur une table, posée sur son plus grand côté. Les deux autres côtés, qui forment l\'angle droit, mesurent ' + x + ' cm et ' + y + ' cm. À quelle hauteur au-dessus de la table se trouve le coin de l\'angle droit ?',
      c: 'Le grand côté est à plat sur la table et le coin de l\'angle droit est tout en haut. La hauteur, c\'est le trait qui descend de ce coin tout droit jusqu\'à la table.'},
    rues: {q: 'Deux rues droites se croisent à angle droit. Un arrêt de bus se trouve dans l\'une, à ' + x + ' m du croisement, et un kiosque dans l\'autre, à ' + y + ' m du croisement. Un chemin tout droit relie l\'arrêt au kiosque. Quelle est la plus courte distance entre le croisement et ce chemin ?',
      c: 'Les deux rues et le chemin forment un triangle, avec l\'angle droit au croisement. Du croisement au chemin, le plus court est le trait qui arrive à angle droit : on l\'appelle la hauteur.'}
  }[sorte];
  const T = couche(3, 4, 5, 230), q = Math.floor(ht), reste = P - z * q;
  const faux = R.pick([
    [nb((x + y) / 2) + u, 'C\'est la moyenne de ' + x + ' et ' + y + '. Or ' + (sorte === 'rues' ? 'l\'arrêt de bus est sur le chemin, à ' + x + ' m du croisement : la plus courte distance ne peut pas dépasser ' + x + ' m.' : 'la hauteur est le plus court chemin vers le grand côté : elle est plus petite que ' + x + '.')],
    [nb(ht / 2) + u, 'C\'est ' + nb(P / 2) + ' ÷ ' + z + '. Or ' + nb(P / 2) + u + '², c\'est l\'aire du triangle, et ' + z + ' × la longueur cherchée donne l\'aire d\'un rectangle : ces deux aires sont-elles égales ?']]);
  const mots = {rues: [['texte', [T.H[0], T.H[1] - 12], 'croisement', 'milieu'], ['texte', [0, 13], 'arrêt', 'debut'], ['texte', [230, 13], 'kiosque', 'fin']], equerre: [['texte', [115, 13], 'table', 'milieu']]}[sorte] || [];
  const plan = (X, Y, Z, H, cadre) => (cadre ? [rect(0, T.H[1], T.D[0], -T.H[1], 'tirets')] : []).concat([['forme', [T.G, T.D, T.H], 'plein'], ['ligne', [T.H, T.P], 'ok'], ['droit', T.H, T.G, T.D], ['droit', T.P, T.D, T.H],
    cote([T.H[0] * .3, T.H[1] * .3], T.H, T.D, X), cote(T.H, T.D, T.G, Y), ['texte', [T.P[0] + 7, T.H[1] * .42], H, 'debut', 'ok']], Z ? [cote(T.G, T.D, T.H, Z)] : []);
  return {
    q: S.q, a, choix: qcm(a, [nb(z / 2) + u, faux[0], nb(z) + u], voisins(Math.round(ht), u, 2)),
    aide: [
      [S.c + '\nOn te demande sa longueur, en ' + (u === ' m' ? 'mètres' : 'cm') + '. Regarde bien le dessin : elle n\'arrive pas au milieu du grand côté.', figure('Le triangle couché sur son grand côté, et sa hauteur', plan(x + u, y + u, '', 'hauteur', false).concat(mots))],
      ['Exemple : un carton en triangle, avec un angle droit entre un côté de 3 cm et un côté de 4 cm.\nLe grand côté, avec la règle de Pythagore : 3 × 3 + 4 × 4 = 9 + 16 = 25, et 25 = 5 × 5. Il mesure 5 cm.\nLe carton est la moitié d\'un rectangle de 3 cm sur 4 cm, qui fait 3 × 4 = 12 cm². Son aire est donc 12 ÷ 2 = 6 cm².\nCouché, il fait toujours 6 cm². Le trait de la hauteur coupe le rectangle en pointillés en deux morceaux, et le carton prend la moitié de chacun. Ce rectangle fait donc 2 × 6 = 12 cm².\nIl mesure 5 cm de long : sa hauteur est 12 ÷ 5 = 2,4 cm. C\'est celle du carton, et pas la moitié de 5.', figure('Le triangle de côtés 3, 4 et 5 couché, dans un rectangle de 5 sur la hauteur', plan('3 cm', '4 cm', '5 cm', '2,4 cm', true))],
      'Il te manque le grand côté. La règle de Pythagore le donne : ' + x + ' × ' + x + ' + ' + y + ' × ' + y + ' = ' + nb(x * x) + ' + ' + nb(y * y) + ' = ' + nb(z * z) + '.\nQuel nombre, multiplié par lui-même, donne ' + nb(z * z) + ' ? Essaie des nombres plus grands que ' + y + ' : tu cherches la longueur du grand côté.',
      ['Le grand côté mesure ' + z + u + ', car ' + z + ' × ' + z + ' = ' + nb(z * z) + '.\nLe triangle est la moitié d\'un rectangle de ' + x + u + ' sur ' + y + u + ', qui fait ' + x + ' × ' + y + ' = ' + nb(P) + u + '². Il est aussi la moitié du rectangle en pointillés, qui fait donc ' + nb(P) + u + '² lui aussi.\nCe rectangle mesure ' + z + u + ' de long. Dernier geste : diviser ' + nb(P) + ' par ' + z + ' pour avoir sa hauteur.', figure('Le triangle couché, dans un rectangle de ' + z + u + ' sur la hauteur', plan(x + u, y + u, z + u, '?', true))]
    ],
    expl: lignes(
      'La règle de Pythagore donne le grand côté : ' + x + ' × ' + x + ' + ' + y + ' × ' + y + ' = ' + nb(x * x) + ' + ' + nb(y * y) + ' = ' + nb(z * z) + ', et ' + nb(z * z) + ' = ' + z + ' × ' + z + '. Il mesure ' + z + u + '.',
      'Le triangle est la moitié d\'un rectangle de ' + x + ' sur ' + y + ', dont l\'aire est ' + x + ' × ' + y + ' = ' + nb(P) + u + '².',
      'Couché sur son grand côté, il est aussi la moitié du rectangle en pointillés : le trait de la hauteur coupe ce rectangle en deux morceaux, et le triangle prend la moitié de chacun.',
      'Les deux rectangles ont donc la même aire. Celui en pointillés mesure ' + z + u + ' de long, et sa hauteur est celle du triangle : ' + z + ' × hauteur = ' + nb(P) + '.',
      reste ? 'On divise : ' + z + ' × ' + q + ' = ' + nb(z * q) + ', il reste ' + reste + ', et ' + reste + ' ÷ ' + z + ' = ' + nb(reste / z) + '.' : '',
      'La hauteur mesure ' + nb(P) + ' ÷ ' + z + ' = ' + a + '.'),
    fig: figure('Le triangle couché, avec sa hauteur de ' + a, plan(x + u, y + u, z + u, a, true)),
    erreurs: [
      [nb(z / 2) + u, sorte === 'rues' ? 'C\'est la moitié du chemin, ' + z + ' ÷ 2 : la distance du croisement jusqu\'au milieu du chemin. Un autre point du chemin est plus proche.' : 'C\'est la moitié du grand côté, ' + z + ' ÷ 2 : la distance de l\'angle droit jusqu\'au milieu de ce côté. La hauteur arrive ailleurs, et elle est plus courte.'],
      faux,
      [nb(z) + u, sorte === 'rues' ? 'C\'est la longueur du chemin, de l\'arrêt au kiosque. On cherche la distance entre le croisement et ce chemin.' : 'C\'est la longueur du grand côté. On cherche le trait qui part de l\'angle droit et qui arrive sur ce côté.']]
  };
}});

/* 66 · Carré dont les quatre coins touchent un cercle : la moitié du grand carré qui enferme le cercle. Jamais un rayon de 5 (l'original). */
OFF.ajouter(66, {theme: 'geometrie', saisie: false, lecon: 'alb-27-geometrie-plane', gen(R){
  const sorte = R.pick(['trace', 'sommets', 'bois', 'place']), r = R.pick(sorte === 'place' ? [6, 7, 8, 9, 10, 12, 20] : [3, 4, 6, 7, 8, 9, 10, 12, 20]), d = 2 * r;
  const u = sorte === 'place' ? ' m' : ' cm', U = u + '²', a = nb(d * d / 2) + U;
  const S = {
    trace: {q: 'On trace un carré dans un cercle de ' + r + ' cm de rayon, de façon que ses quatre coins touchent le cercle. Quelle est l\'aire de ce carré ?', c: 'Le carré est à l\'intérieur du cercle et ses quatre coins sont posés dessus.', t: 'le carré', f: 'L\'aire du carré'},
    sommets: {q: 'Un cercle de rayon ' + r + ' cm passe par les quatre sommets d\'un carré. Combien vaut l\'aire du carré ?', c: 'Les sommets, ce sont les quatre coins du carré : le cercle passe par ces points, donc le carré est à l\'intérieur.', t: 'le carré', f: 'L\'aire du carré'},
    bois: {q: 'Une planche ronde a un rayon de ' + r + ' cm. On y découpe le plus grand carré possible : ses quatre coins arrivent juste au bord. Quelle est l\'aire de ce carré ?', c: 'Le carré est découpé dans la planche ronde, et ses quatre coins arrivent juste au bord.', t: 'le carré', f: 'L\'aire du carré'},
    place: {q: 'Une place ronde a un rayon de ' + r + ' m. On peint au sol un carré plein dont les quatre coins touchent le bord de la place. Quelle est l\'aire peinte ?', c: 'Vu du ciel, le carré peint est dans le cercle, et ses quatre coins touchent le bord.', t: 'le carré peint', f: 'L\'aire peinte'}
  }[sorte];
  const O = [0, 0], q = 80, i = q / Math.SQRT2, pointe = v => [[0, -v], [v, 0], [0, v], [-v, 0]];
  return {
    q: S.q, a, choix: qcm(a, [nb(r * r) + U, nb(r * r) + 'π' + U, nb(d * d) + U], voisins(d * d / 2, U, r)),
    aide: [
      [S.c + '\nOn te demande l\'aire du carré, en ' + U.trim() + '.\nAttention : ' + r + u + ', ce n\'est pas le côté du carré. C\'est le rayon, la distance du centre à un coin : regarde le dessin.',
       figure('Un carré dans un cercle, avec le rayon de ' + r + u + ' tracé du centre jusqu\'à un coin', [['cercle', O, q], rect(-i, -i, 2 * i, 2 * i, 'plein'), ['ligne', [O, [i, -i]], 'ok'], ['point', O], cote(O, [i, -i], [i, i], r + u, 'ok')])],
      ['Exemple : sur une feuille quadrillée, un carré a ses quatre coins sur un cercle de 2 carreaux de rayon. On le tourne sur la pointe, ce qui ne change pas son aire.\nOn trace le grand carré qui enferme le cercle : 4 carreaux sur 4, soit 16 carreaux.\nLes deux traits du milieu le coupent en quatre quarts de 2 × 2 = 4 carreaux. Dans chaque quart, le carré coloré prend la moitié : 2 carreaux.\nEn tout, il couvre 4 × 2 = 8 carreaux : la moitié de 16. Et pas 2 × 2 = 4, car 2 est le rayon, pas le côté du carré.',
       figure('Le carré sur la pointe couvre la moitié d\'un grand carré de 16 carreaux', quadrillage(-72, -72, 4, 4, 36).concat([['forme', pointe(72), 'plein'], ['cercle', O, 72], ['ligne', [[-72, 0], [72, 0]]], ['ligne', [[0, -72], [0, 72]]], ['ligne', [O, [72, 0]], 'ok'], ['point', O], ['texte', [80, 0], 'rayon : 2 carreaux', 'debut', 'ok']]))],
      ['Tourne ton carré sur la pointe, puis trace le grand carré qui enferme le cercle. Son côté fait deux rayons : ' + r + ' + ' + r + ' = ' + d + u + '.\nQuelle part du grand carré le carré coloré prend-il ? Regarde ce qui se passe dans chaque quart.',
       figure('Le carré sur la pointe, dans un grand carré de ' + d + u + ' de côté', [rect(-q, -q, d * q / r, d * q / r), ['forme', pointe(q), 'plein'], ['cercle', O, q], ['ligne', [[-q, 0], [q, 0]], 'gris'], ['ligne', [[0, -q], [0, q]], 'gris'], ['texte', [-q / 2, -q - 12], r + u, 'milieu'], ['texte', [q / 2, -q - 12], r + u, 'milieu']])],
      'Dans chaque quart, le carré coloré prend la moitié. Il prend donc la moitié du grand carré.\nLe grand carré a une aire de ' + d + ' × ' + d + ' = ' + nb(d * d) + U + '. Il ne reste qu\'à prendre la moitié de ' + nb(d * d) + '.'
    ],
    expl: lignes(
      'On tourne le carré sur la pointe : ses coins sont en haut, à droite, en bas et à gauche du cercle. Son aire ne change pas.',
      'Le grand carré qui enferme le cercle a pour côté deux rayons : ' + r + ' + ' + r + ' = ' + d + u + '. Son aire est ' + d + ' × ' + d + ' = ' + nb(d * d) + U + '.',
      'On coupe ce grand carré en quatre quarts. Dans chacun, ' + S.t + ' prend la moitié, donc il prend la moitié du tout.',
      'Autre façon de le voir : ' + d + u + ', c\'est aussi la diagonale du carré, d\'un coin au coin opposé. L\'aire d\'un carré, c\'est diagonale × diagonale ÷ 2.',
      S.f + ' est donc ' + nb(d * d) + ' ÷ 2 = ' + a + '.'),
    erreurs: [
      [nb(r * r) + U, 'C\'est ' + r + ' × ' + r + ' : le rayon a été pris pour le côté du carré. Or le rayon va du centre à un coin, et le côté va d\'un coin au suivant : il est plus long.'],
      [nb(r * r) + 'π' + U, 'C\'est l\'aire du disque entier : ' + r + ' × ' + r + ' × π. Le carré est plus petit, car il laisse quatre morceaux vides autour de lui.'],
      [nb(d * d) + U, 'C\'est ' + d + ' × ' + d + ', l\'aire du grand carré qui enferme le cercle. Le carré cherché est plus petit : il est à l\'intérieur du cercle.']]
  };
}});
})();
