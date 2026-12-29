/* ===== Tests de l'école, entraînement : les dix questions de probabilités (n° 5, 10, 20, 26, 30, 32, 33, 34, 37, 40) =====
   Mêmes raisonnements et mêmes pièges que l'école, autres nombres et autres histoires ; l'aide compte des objets avant de calculer.
   Outils, dessins et contrat d'une question : albert-off.js. Une IIFE, rien au premier niveau. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, pgcd, fr, frEgal, pl, lignes, qcm} = OFF.outils;
const {arbre, tableau, jetons, dessin} = OFF.fig;

/* Carré de n × n cases, toutes aussi probables : en ligne le premier essai, en colonne le second.
   noms : [[nom, milieu], …], les mêmes sur les deux côtés ; zones : morceaux à colorer, par leurs coins, comptés en cases ;
   signes : [[colonne, ligne, texte], …], écrits dans les cases. */
function carre(alt, n, titres, noms, zones, signes){
  const c = Math.floor(210 / n), S = c * n, Y = 40, X = Math.max(30, Math.max.apply(null, noms.map(x => String(x[0]).length)) * 7.4 + 14);
  const P = p => [X + p[0] * c, Y + p[1] * c], el = zones.map(z => ['forme', z.map(P), 'plein']);
  for (let i = 1; i < n; i++) el.push(['ligne', [P([i, 0]), P([i, n])], 'gris'], ['ligne', [P([0, i]), P([n, i])], 'gris']);
  el.push(['forme', [P([0, 0]), P([n, 0]), P([n, n]), P([0, n])]]);
  el.push(['texte', [0, 9], titres[0] + ' ↓', 'debut', 'gris'], ['texte', [X + S, 9], titres[1] + ' →', 'fin', 'gris']);
  noms.forEach(x => el.push(['texte', [X + x[1] * c, Y - 11], x[0], 'milieu'], ['texte', [X - 7, Y + x[1] * c], x[0], 'fin']));
  (signes || []).forEach(s => el.push(['texte', [X + (s[0] + .5) * c, Y + (s[1] + .5) * c], s[2], 'milieu', 'gris']));
  return dessin(alt, X + S + 16, Y + S + 3, el);
}
/* Les nombres de 1 à n sur les côtés du carré. */
const rangs = n => Array.from({length: n}, (_, i) => [i + 1, i + .5]);
/* « On divise le haut et le bas par 8, puis par 3 : 24/120 = 3/15 = 1/5. » : on ne divise jamais par plus de 10 à la fois. */
function simplifier(n, d){
  const par = [], t = [nb(n) + '/' + nb(d)];
  for (let g = pgcd(n, d); g > 1; g = pgcd(n, d)){
    let k = Math.min(g, 10); while (k > 1 && g % k) k--;
    if (k < 2) k = g;
    par.push(k); n /= k; d /= k; t.push(nb(n) + '/' + nb(d));
  }
  return `On divise le haut et le bas par ${par.join(', puis par ')} : ${t.join(' = ')}.`;
}
const maj = t => t[0].toUpperCase() + t.slice(1);

/* 5 · Deux critères à la fois : dans le premier groupe, et pas dans le second. */
OFF.ajouter(5, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  const u = R.pick([2, 3, 4, 6, 10]), T = 20 * u;      // jamais 100, le total de l'original
  let f, i, j; do { f = R.int(9, 14); i = R.int(3, 6); j = R.int(2, 7); }
  while (f + j > 18 || i === j || i + j === f || [i, i + j].includes(f - i) || (f === 12 && i === 4));      // ni ses proportions
  const F = f * u, A = i * u, B = j * u, K = A + B, x = F - A, a = fr(x, T);
  const S = R.pick([
    {q: `Un camping accueille ${T} vacanciers, dont ${F} adultes. Cet après-midi, ${K} vacanciers sont à la plage : ${A} adultes et ${B} enfants. On choisit un vacancier au hasard. Quelle est la probabilité de tomber sur un adulte qui n'est pas à la plage ?`,
     but: `Il faut deux choses à la fois : que ce soit un adulte, et qu'il ne soit pas à la plage.\nAttention au « n'est pas » : l'énoncé compte les adultes à la plage, et toi tu cherches les autres.\nLa réponse est une part des ${T} vacanciers, écrite en fraction.`,
     lig: ['Adultes', 'Enfants'], col: ['À la plage', 'Ailleurs'],
     lis: `Regarde seulement la ligne des adultes : ${F} en tout, dont ${A} à la plage.\nCombien d'adultes sont ailleurs ?`,
     trouve: `${F} − ${A} = ${x} adultes sont ailleurs. On choisit parmi les ${T} vacanciers, pas seulement parmi les adultes.`,
     haut: 'les adultes que tu cherches', bas: 'tous les vacanciers',
     e: [`Il y a ${F} adultes, et ${A} sont à la plage.`, `Donc ${F} − ${A} = ${x} adultes n'y sont pas.`, `On choisit parmi les ${T} vacanciers`],
     oui: `Ce sont les adultes à la plage : ${A} sur ${T}. On cherche les autres adultes, toujours sur ${T} vacanciers.`,
     club: `C'est la part de tous ceux qui sont à la plage, adultes et enfants : ${K} sur ${T}. On cherche des adultes qui n'y sont pas.`,
     tous: `C'est la part de tous les adultes : ${F} sur ${T}. Certains sont à la plage, et on ne les veut pas.`},
    {q: `Un parking contient ${T} voitures : ${F} électriques, les autres à essence. Dans tout le parking, ${K} voitures sont blanches : ${A} électriques et ${B} à essence. On choisit une voiture au hasard. Quelle est la probabilité de tomber sur une voiture électrique qui n'est pas blanche ?`,
     but: `Il faut deux choses à la fois : que la voiture soit électrique, et qu'elle ne soit pas blanche.\nAttention au « n'est pas » : l'énoncé compte les électriques blanches, et toi tu cherches les autres électriques.\nLa réponse est une part des ${T} voitures, écrite en fraction.`,
     lig: ['Électriques', 'À essence'], col: ['Blanches', 'Autre couleur'],
     lis: `Regarde seulement la ligne des voitures électriques : ${F} en tout, dont ${A} blanches.\nCombien de voitures électriques ont une autre couleur ?`,
     trouve: `${F} − ${A} = ${x} voitures électriques ont une autre couleur. On choisit parmi les ${T} voitures, pas seulement parmi les électriques.`,
     haut: 'les voitures que tu cherches', bas: 'toutes celles du parking',
     e: [`Il y a ${F} voitures électriques, et ${A} sont blanches.`, `Donc ${F} − ${A} = ${x} voitures électriques ne sont pas blanches.`, `On choisit parmi les ${T} voitures du parking`],
     oui: `Ce sont les électriques blanches : ${A} sur ${T}. On cherche les autres électriques, toujours sur ${T} voitures.`,
     club: `C'est la part de toutes les voitures blanches, électriques ou à essence : ${K} sur ${T}. On cherche des électriques qui ne sont pas blanches.`,
     tous: `C'est la part de toutes les voitures électriques : ${F} sur ${T}. Certaines sont blanches, et on ne les veut pas.`},
    {q: `Une étagère contient ${T} livres : ${F} romans, les autres sont des bandes dessinées. Au total, ${K} livres sont en anglais : ${A} romans et ${B} bandes dessinées. On prend un livre au hasard. Quelle est la probabilité de tomber sur un roman qui n'est pas en anglais ?`,
     but: `Il faut deux choses à la fois : que ce soit un roman, et qu'il ne soit pas en anglais.\nAttention au « n'est pas » : l'énoncé compte les romans en anglais, et toi tu cherches les autres romans.\nLa réponse est une part des ${T} livres, écrite en fraction.`,
     lig: ['Romans', 'BD'], col: ['En anglais', 'Autre langue'],
     lis: `Regarde seulement la ligne des romans : ${F} en tout, dont ${A} en anglais.\nCombien de romans sont dans une autre langue ?`,
     trouve: `${F} − ${A} = ${x} romans sont dans une autre langue. On prend un livre parmi les ${T} de l'étagère, pas seulement parmi les romans.`,
     haut: 'les romans que tu cherches', bas: 'tous les livres',
     e: [`Il y a ${F} romans, et ${A} sont en anglais.`, `Donc ${F} − ${A} = ${x} romans ne sont pas en anglais.`, `On prend un livre parmi les ${T} de l'étagère`],
     oui: `Ce sont les romans en anglais : ${A} sur ${T}. On cherche les autres romans, toujours sur ${T} livres.`,
     club: `C'est la part de tous les livres en anglais, romans et bandes dessinées : ${K} sur ${T}. On cherche des romans qui ne sont pas en anglais.`,
     tous: `C'est la part de tous les romans : ${F} sur ${T}. Certains sont en anglais, et on ne les veut pas.`},
    {q: `Une boutique a ${T} tee-shirts en rayon : ${F} noirs, les autres blancs. En ce moment, ${K} tee-shirts sont en solde : ${A} noirs et ${B} blancs. On en prend un au hasard. Quelle est la probabilité de tomber sur un tee-shirt noir qui n'est pas en solde ?`,
     but: `Il faut deux choses à la fois : que le tee-shirt soit noir, et qu'il ne soit pas en solde.\nAttention au « n'est pas » : l'énoncé compte les noirs en solde, et toi tu cherches les autres noirs.\nLa réponse est une part des ${T} tee-shirts, écrite en fraction.`,
     lig: ['Noirs', 'Blancs'], col: ['En solde', 'Prix normal'],
     lis: `Regarde seulement la ligne des tee-shirts noirs : ${F} en tout, dont ${A} en solde.\nCombien de tee-shirts noirs sont au prix normal ?`,
     trouve: `${F} − ${A} = ${x} tee-shirts noirs sont au prix normal. On en prend un parmi les ${T} du rayon, pas seulement parmi les noirs.`,
     haut: 'les tee-shirts que tu cherches', bas: 'tous ceux du rayon',
     e: [`Il y a ${F} tee-shirts noirs, et ${A} sont en solde.`, `Donc ${F} − ${A} = ${x} tee-shirts noirs ne sont pas en solde.`, `On en prend un parmi les ${T} du rayon`],
     oui: `Ce sont les noirs en solde : ${A} sur ${T}. On cherche les autres noirs, toujours sur ${T} tee-shirts.`,
     club: `C'est la part de tous les tee-shirts en solde, noirs et blancs : ${K} sur ${T}. On cherche des noirs qui ne sont pas en solde.`,
     tous: `C'est la part de tous les tee-shirts noirs : ${F} sur ${T}. Certains sont en solde, et on ne les veut pas.`}
  ]);
  const choix = qcm(a, [fr(A, T), fr(K, T), fr(F, T)]);
  return {
    q: S.q, a, choix,
    aide: [
      S.but,
      ['Exemple : sur 12 gâteaux, 7 sont au chocolat et les autres à la vanille. 5 ont une cerise : 3 au chocolat et 2 à la vanille. Tu en prends un au hasard. Quelle est la probabilité d\'avoir un gâteau au chocolat sans cerise ?\nOn regarde la ligne du chocolat : 7 gâteaux, dont 3 avec une cerise. Il en reste 7 − 3 = 4 sans cerise.\nCela fait 4 gâteaux sur 12, donc 4/12. On divise le haut et le bas par 4 : 4/12 = 1/3.\nEn bas, on écrit 12 et pas 7, car tu prends ton gâteau parmi tous les gâteaux.',
       tableau('Les 12 gâteaux, rangés par goût, avec ou sans cerise', [['', 'Cerise', 'Sans cerise', 'Total'], ['Chocolat', '3', ['4', 'ok'], '7'], ['Vanille', '2', '3', '5'], ['Total', '5', '7', ['12', 'ok']]])],
      ['Voici les nombres rangés dans un tableau, comme pour les gâteaux.\n' + S.lis,
       tableau('Les nombres de l\'énoncé, avec la case à trouver', [['', S.col[0], S.col[1], 'Total'], [S.lig[0], nb(A), ['?', 'ok'], nb(F)], [S.lig[1], nb(B), '', ''], ['Total', nb(K), '', nb(T)]])],
      [S.trouve + '\nIl reste à écrire la fraction : en haut ' + S.haut + ', en bas ' + S.bas + '. Puis simplifie-la : cherche un nombre qui divise le haut et le bas.',
       tableau('Le tableau rempli, avec les deux nombres utiles', [['', S.col[0], S.col[1], 'Total'], [S.lig[0], nb(A), [nb(x), 'ok'], nb(F)], [S.lig[1], nb(B), nb(T - F - B), nb(T - F)], ['Total', nb(K), nb(T - K), [nb(T), 'ok']]])]
    ],
    expl: lignes(S.e[0], S.e[1], `${S.e[2]}, donc la probabilité est ${x}/${T}.`, simplifier(x, T)),
    erreurs: [[fr(A, T), S.oui], [fr(K, T), S.club], [fr(F, T), S.tous]]
  };
}});

/* 10 · Au moins un succès en deux essais indépendants : on passe par « aucun ». */
OFF.ajouter(10, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  /* Chances de réussir, g sur b : jamais 4/5 (l'original), ni 1/3 et 2/3 (l'exemple). */
  const S = R.pick([
    {p: [[3, 4], [3, 5], [5, 6], [5, 8], [7, 8], [7, 10], [9, 10]], noms: ['germe', 'non'], tours: ['1re graine', '2e graine'], jet: ['elle germe', 'elle ne germe pas'],
     q: p => `Une graine germe avec une probabilité de ${p}, indépendamment des autres. On en plante deux. Quelle est la probabilité qu'au moins une des deux germe ?`,
     but: '« Au moins une », c\'est une ou deux : c\'est réussi si une seule graine germe, et aussi si les deux germent.\n« Indépendamment » veut dire que la première graine ne change rien pour la seconde.', plus: 'deux graines donnent plus de chances qu\'une seule',
     aucun: 'aucune des deux graines ne germe', un: 'Regarde une seule graine : elle germe', non: 'qu\'elle ne germe pas', rate: 'Une graine ne germe pas', mot: 'au moins une', zero: 'aucune', paire: 'deux graines qui ne germent pas',
     bien: (g, b, m) => `Une graine germe ${g} fois sur ${b}, donc elle ne germe pas ${m} fois sur ${b}`,
     une: 'C\'est la probabilité qu\'une seule des deux germe. « Au moins une » compte aussi le cas où les deux germent.',
     deux: 'C\'est la probabilité que les deux germent. Mais une seule qui germe, c\'est déjà réussi.',
     seul: 'C\'est la probabilité pour une seule graine. Avec deux graines, on a plus de chances.'},
    {p: [[3, 4], [2, 5], [3, 5], [5, 6], [7, 8], [7, 10], [9, 10]], noms: ['à l\'heure', 'retard'], tours: ['lundi', 'mardi'], jet: ['il est à l\'heure', 'il est en retard'],
     q: p => `Chaque jour, un bus passe à l'heure avec une probabilité de ${p}, indépendamment des autres jours. Sinon, il est en retard. On le prend lundi et mardi. Quelle est la probabilité qu'il soit à l'heure au moins une fois ?`,
     but: '« Au moins une fois », c\'est une ou deux fois : c\'est réussi si le bus est à l\'heure un seul jour, et aussi s\'il l\'est les deux jours.\n« Indépendamment » veut dire que le lundi ne change rien pour le mardi.', plus: 'sur deux jours, on a plus de chances que sur un seul',
     aucun: 'le bus est en retard les deux jours', un: 'Regarde un seul jour : le bus est à l\'heure', non: 'qu\'il soit en retard', rate: 'Un jour donné, le bus est en retard', mot: 'au moins une fois', zero: 'jamais', paire: 'deux retards',
     bien: (g, b, m) => `Le bus est à l'heure ${g} fois sur ${b}, donc il est en retard ${m} fois sur ${b}`,
     une: 'C\'est la probabilité que le bus soit à l\'heure un seul des deux jours. « Au moins une fois » compte aussi le cas où il l\'est les deux jours.',
     deux: 'C\'est la probabilité que le bus soit à l\'heure les deux jours. Mais un seul jour, c\'est déjà réussi.',
     seul: 'C\'est la probabilité pour un seul jour. Sur deux jours, on a plus de chances.'},
    {p: [[1, 4], [1, 5], [1, 6], [1, 8], [1, 10], [3, 10]], noms: ['gagné', 'perdu'], tours: ['1er ticket', '2e ticket'], jet: ['il gagne', 'il perd'],
     q: p => `À un jeu de grattage, chaque ticket gagne avec une probabilité de ${p}, indépendamment des autres tickets. On en gratte deux. Quelle est la probabilité d'avoir au moins un ticket gagnant ?`,
     but: '« Au moins un », c\'est un ou deux : c\'est réussi avec un seul ticket gagnant, et aussi avec deux.\n« Indépendamment » veut dire que le premier ticket ne change rien pour le second.', plus: 'deux tickets donnent plus de chances qu\'un seul',
     aucun: 'les deux tickets perdent', un: 'Regarde un seul ticket : il gagne', non: 'qu\'il perde', rate: 'Un ticket perd', mot: 'au moins un', zero: 'aucun', paire: 'deux tickets perdants',
     bien: (g, b, m) => `Un ticket gagne ${g} fois sur ${b}, donc il perd ${m} fois sur ${b}`,
     une: 'C\'est la probabilité qu\'un seul des deux tickets gagne. « Au moins un » compte aussi le cas où les deux gagnent.',
     deux: 'C\'est la probabilité que les deux tickets gagnent. Mais un seul ticket gagnant, c\'est déjà réussi.',
     seul: 'C\'est la probabilité pour un seul ticket. Avec deux tickets, on a plus de chances.'},
    {p: [[1, 4], [2, 5], [3, 5], [1, 5], [3, 8], [5, 8], [3, 10]], noms: ['clé', 'vide'], tours: ['1er coffre', '2e coffre'], jet: ['il contient une clé', 'il est vide'],
     q: p => `Dans un jeu vidéo, un coffre contient une clé avec une probabilité de ${p}, indépendamment des autres coffres. Sinon, il est vide. On ouvre deux coffres. Quelle est la probabilité de trouver au moins une clé ?`,
     but: '« Au moins une clé », c\'est une ou deux : c\'est réussi avec une seule clé, et aussi avec deux.\n« Indépendamment » veut dire que le premier coffre ne change rien pour le second.', plus: 'deux coffres donnent plus de chances qu\'un seul',
     aucun: 'les deux coffres sont vides', un: 'Regarde un seul coffre : il contient une clé', non: 'qu\'il soit vide', rate: 'Un coffre est vide', mot: 'au moins une clé', zero: 'aucune clé', paire: 'deux coffres vides',
     bien: (g, b, m) => `Un coffre contient une clé ${g} fois sur ${b}, donc il est vide ${m} fois sur ${b}`,
     une: 'C\'est la probabilité de trouver une seule clé. « Au moins une » compte aussi le cas où on en trouve deux.',
     deux: 'C\'est la probabilité de trouver deux clés. Mais une seule clé, c\'est déjà réussi.',
     seul: 'C\'est la probabilité pour un seul coffre. Avec deux coffres, on a plus de chances.'}
  ]);
  const [g, b] = R.pick(S.p), m = b - g, D = b * b, p = fr(g, b), r = fr(m, b), rr = m * m + '/' + D, a = fr(D - m * m, D);
  const une = fr(2 * g * m, D), deux = fr(g * g, D);
  /* Le carré des deux essais : tout est coloré sauf le coin où les deux ratent. */
  const plan = (alt, x, y, noms, tours) => carre(alt, y, tours, [[noms[0], x / 2], [noms[1], (x + y) / 2]], [[[0, 0], [y, 0], [y, x], [x, x], [x, y], [0, y]]]);
  return {
    q: S.q(p), a, choix: qcm(a, [une, deux, p]),
    aide: [
      S.but + '\nLa réponse est une fraction plus petite que 1.',
      ['Exemple : une roue de 3 parts égales, 2 gagnantes et 1 perdante. Tu la fais tourner deux fois. Quelle est la probabilité de gagner au moins une fois ?\nLe carré montre les 3 × 3 = 9 cas : en ligne le 1er tour, en colonne le 2e. Un seul cas est raté : perdu puis perdu. Les 8 autres conviennent : 8 cas sur 9, donc 8/9.\nSans dessin : un tour perd 1 fois sur 3, donc 1/3. Perdre deux fois, c\'est 1/3 × 1/3 = 1/9. On l\'enlève du total : 9/9 − 1/9 = 8/9.\nPour trouver « au moins une fois », on cherche donc d\'abord « aucune fois ».',
       plan('Carré de 9 cases : 8 cases où l\'on gagne au moins une fois, 1 case où l\'on perd deux fois', 2, 3, ['gagné', 'perdu'], ['1er tour', '2e tour'])],
      [`Comme avec la roue, cherche d'abord le cas raté : ${S.aucun}.\n${S.un} ${g} fois sur ${b}.\nQuelle est la probabilité ${S.non} ?`,
       jetons(`Sur ${b} ronds, ${g} « ${S.jet[0]} » et ${m} « ${S.jet[1]} »`, [[g, S.jet[0], 'a'], [m, S.jet[1], 'b']])],
      [`${S.rate} : ${r}. ${maj(S.aucun)} : ${r} × ${r} = ${rr}. C'est le coin sans couleur du carré.\nIl reste à enlever ce ${rr} du total, qui vaut ${D}/${D}.\nPour vérifier : ta réponse doit dépasser ${p}, car ${S.plus}.`,
       plan(`Carré de ${D} cases, avec un coin sans couleur de ${pl(m * m, 'case', 'cases')} : ${S.aucun}`, g, b, S.noms, S.tours)]
    ],
    expl: lignes(
      `« ${maj(S.mot)} », c'est tous les cas sauf « ${S.zero} ». On calcule donc d'abord « ${S.zero} ».`,
      `${S.bien(g, b, m)} : ${r}.`,
      `« ${maj(S.zero)} », c'est ${S.paire}, donc on multiplie : ${r} × ${r} = ${rr}.`,
      `On l'enlève du total : ${D}/${D} − ${rr} = ${a}.`),
    erreurs: [[une, S.une], [deux, S.deux], [p, S.seul]]
  };
}});

/* 20 · Deux tirages comparés : les égalités ne comptent pas, le reste se partage en deux. */
OFF.ajouter(20, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  const plus = R.pick([true, false]), mot = plus ? 'grand' : 'petit', puis = (x, y) => `${x} puis ${y}`;
  const S = R.pick([
    {n: [8, 10, 12], tours: ['1er lancer', '2e lancer'],      // jamais 6, le dé de l'original, ni 4, l'exemple
     q: n => `Un dé équilibré a ${n} faces, numérotées de 1 à ${n}. On le lance deux fois. Quelle est la probabilité que le second nombre soit strictement plus ${mot} que le premier ?`,
     but: `C'est réussi si le second nombre est le plus ${mot}. « Équilibré » veut dire que chaque face a la même chance.`,
     egal: 'quand les deux nombres sont égaux, c\'est raté', chaque: n => `Chaque lancer peut donner ${n} nombres. Deux lancers font donc`, second: 'le second nombre est le plus', cas: puis},
    {n: [5, 7, 8, 9, 10], tours: ['1er jeton', '2e jeton'],
     q: n => `Un sac contient ${n} jetons numérotés de 1 à ${n}. On en prend un au hasard, on note son numéro et on le remet. Puis on recommence une fois. Quelle est la probabilité que le second numéro soit strictement plus ${mot} que le premier ?`,
     but: `On note deux numéros : c'est réussi si le second est le plus ${mot}.`,
     egal: 'quand on note deux fois le même numéro, c\'est raté', chaque: n => `Chaque tirage peut donner ${n} numéros. Deux tirages font donc`, second: 'le second numéro est le plus', cas: puis},
    {n: [5, 8, 10, 12], tours: ['Inès', 'Malik'],
     q: n => `Inès et Malik ont chacun une roue de ${n} parts égales, numérotées de 1 à ${n}. Chacun fait tourner sa roue. Quelle est la probabilité que Malik obtienne un nombre strictement plus ${mot} que celui d'Inès ?`,
     but: `C'est réussi si Malik a le plus ${mot} des deux nombres.`,
     egal: 'quand Inès et Malik ont le même nombre, c\'est raté', chaque: n => `Chaque roue peut donner ${n} nombres. Deux roues font donc`, second: 'Malik a le nombre le plus', cas: (x, y) => `Inès ${x}, Malik ${y}`}
  ]);
  const n = R.pick(S.n), D = n * n, reste = D - n, bons = reste / 2, a = fr(bons, D), presque = fr(bons - 1, D);
  /* Les cases où le second est le plus grand (en haut à droite) ou le plus petit (en bas à gauche), et les égalités sur la diagonale. */
  const escalier = k => { const t = [[1, 0], [k, 0], [k, k - 1]]; for (let i = k - 1; i >= 1; i--){ t.push([i, i]); if (i > 1) t.push([i, i - 1]); } return plus ? t : t.map(p => [p[1], p[0]]); };
  const plan = (alt, k, tours) => carre(alt, k, tours, rangs(k), [escalier(k)], rangs(k).map((_, i) => [i, i, '=']));
  const duo = `« ${S.cas(2, 5)} » et « ${S.cas(5, 2)} »`;
  return {
    q: S.q(n), a, choix: qcm(a, ['1/2', '1/3', presque]),
    aide: [
      `${S.but}\nLe mot qui piège est « strictement » : ${S.egal}.\nOn attend une fraction : la part des cas où c'est réussi.`,
      [`Exemple : quatre cartes, numérotées de 1 à 4. Tu en tires une, tu la remets, tu en tires encore une. Quelle est la probabilité que la seconde soit strictement plus ${plus ? 'grande' : 'petite'} que la première ?\nChaque tirage peut donner 4 cartes : cela fait 4 × 4 = 16 cas. Dans 4 cas, c'est égalité : 1 puis 1, 2 puis 2, 3 puis 3, 4 puis 4. Il en reste 16 − 4 = 12.\nCes 12 cas vont par deux : « 1 puis 3 » avec « 3 puis 1 ». La seconde est plus ${plus ? 'grande' : 'petite'} dans un cas sur deux, donc dans 12 ÷ 2 = 6 cas.\n6 cas sur 16 : 6/16 = 3/8. C'est moins que 1/2, à cause des égalités.`,
       plan(`Carré de 16 cases : 4 égalités sur la diagonale, 6 cases où la seconde carte est plus ${plus ? 'grande' : 'petite'}`, 4, ['1re carte', '2e carte'])],
      `${S.chaque(n)} ${n} × ${n} = ${D} cas.\nCommence par mettre de côté les égalités : « ${S.cas(1, 1)} », « ${S.cas(2, 2)} », et ainsi de suite.\nCombien y en a-t-il ?`,
      [`Sur les ${D} cas, ${n} sont des égalités : il en reste ${reste}. Ils vont par deux, comme ${duo}.\nPour finir, prends la moitié de ${reste} : c'est le haut de ta fraction. Le bas, c'est ${D} : tous les cas, même les égalités. Puis simplifie.`,
       plan(`Carré de ${D} cases : ${n} égalités sur la diagonale, et la moitié du reste en couleur`, n, S.tours)]
    ],
    expl: lignes(
      `Il y a ${n} × ${n} = ${D} cas, qui ont tous la même chance.`,
      `Dans ${n} cas, il y a égalité : on les enlève. Il reste ${D} − ${n} = ${reste} cas.`,
      `Ils vont par deux, comme ${duo} : une fois sur deux, ${S.second} ${mot}.`,
      `On prend donc la moitié : ${reste} ÷ 2 = ${bons} cas.`,
      `La probabilité est donc ${frEgal(bons, D)}.`),
    erreurs: [
      ['1/2', `Ce serait vrai s'il n'y avait jamais d'égalité. Mais ${n} cas sur ${D} sont des égalités, et une égalité, c'est raté.`],
      ['1/3', `Il y a bien trois possibilités : plus grand, égal, plus petit. Mais elles n'ont pas la même chance : l'égalité n'arrive que dans ${n} cas sur ${D}.`],
      [presque, `${presque}, c'est ${bons - 1} cas sur ${D} : recompte. Mets d'abord les égalités de côté, puis regarde les cas qui restent.`]]
  };
}});

/* 26 · Deux couleurs différentes : il y a deux ordres. */
OFF.ajouter(26, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  /* Jamais 2 et 3 ni 4 et 6 (l'original), ni une couleur deux fois plus présente que l'autre (l'exemple). */
  const S = R.pick([
    {t: [[1, 5], [3, 5], [5, 3], [2, 6], [3, 7], [7, 3], [2, 8]], c: ['vert', 'jaune'], tours: ['1er lancer', '2e lancer'], js: [['face verte', 'faces vertes'], ['face jaune', 'faces jaunes']], jc: ['vert', 'jaune'],
     q: (r, g) => `Un dé équilibré a ${r + g} faces : ${pl(r, 'verte', 'vertes')} et ${pl(g, 'jaune', 'jaunes')}. On le lance deux fois. Quelle est la probabilité d'obtenir deux couleurs différentes ?`,
     but: 'Tu veux voir du vert et du jaune', mot: '\n« Équilibré » veut dire que chaque face a la même chance.', part: 'où les deux couleurs sont différentes', un: 'au premier lancer', objet: ['face', 'faces'], pareil: 'Le dé ne change pas entre les deux lancers.', veut: 'du jaune au second lancer', meme: 'la même couleur'},
    {t: [[3, 7], [3, 5], [2, 7], [4, 5], [3, 4], [2, 5]], c: ['rap', 'rock'], tours: ['1re chanson', '2e chanson'], js: [['de rap', 'de rap'], ['de rock', 'de rock']], jc: ['a', 'b'],
     q: (r, g) => `Une playlist contient ${r + g} chansons : ${r} de rap et ${g} de rock. L'application en joue une au hasard, puis encore une au hasard parmi les ${r + g} : la même peut revenir. Quelle est la probabilité que les deux chansons soient de styles différents ?`,
     but: 'Tu veux un rap et un rock', part: 'où les deux styles sont différents', un: 'en premier', objet: ['chanson', 'chansons'], pareil: 'La seconde chanson est tirée dans la même liste, qui n\'a pas changé.', veut: 'un rock en second', meme: 'le même style'},
    {t: [[1, 3], [1, 4], [4, 1], [3, 4], [2, 5], [5, 2], [4, 5]], c: ['noir', 'blanc'], tours: ['1er jeton', '2e jeton'], js: [['jeton noir', 'jetons noirs'], ['jeton blanc', 'jetons blancs']], jc: ['noir', 'blanc'],
     q: (r, g) => `Un sac contient ${pl(r, 'jeton noir', 'jetons noirs')} et ${pl(g, 'jeton blanc', 'jetons blancs')}. On en prend un au hasard, on regarde sa couleur et on le remet. Puis on recommence une fois. Quelle est la probabilité d'avoir vu deux couleurs différentes ?`,
     but: 'Tu veux voir un noir et un blanc', part: 'où les deux couleurs sont différentes', un: 'en premier', objet: ['jeton', 'jetons'], pareil: 'Le jeton est remis : le sac n\'a pas changé.', veut: 'un blanc en second', meme: 'la même couleur'}
  ]);
  const [r, g] = R.pick(S.t), N = r + g, D = N * N, un = r * g, a = fr(2 * un, D), [c1, c2] = S.c, C1 = maj(c1), C2 = maj(c2);
  const plan = (alt, x, y, noms, tours) => carre(alt, y, tours, [[noms[0], x / 2], [noms[1], (x + y) / 2]], [[[x, 0], [y, 0], [y, x], [x, x]], [[0, x], [x, x], [x, y], [0, y]]]);
  return {
    q: S.q(r, g), a, choix: qcm(a, [fr(un, D), '1/2', fr(r * r + g * g, D)]),
    aide: [
      `${S.but}, dans n'importe quel ordre : ${c1} puis ${c2}, ou ${c2} puis ${c1}.\nLe piège est là : on oublie souvent un des deux ordres.\nLa réponse est une fraction : la part des cas ${S.part}.${S.mot || ''}`,
      ['Exemple : Léo a 3 casquettes, 1 rouge et 2 noires. Chaque matin, il en prend une au hasard parmi les 3. Quelle est la probabilité d\'avoir deux couleurs différentes lundi et mardi ?\nRouge puis noire : 1 rouge sur 3 le lundi, puis 2 noires sur 3 le mardi, donc 1/3 × 2/3 = 2/9.\nNoire puis rouge : 2 noires sur 3, puis 1 rouge sur 3, donc 2/3 × 1/3 = 2/9 aussi.\nLes deux ordres conviennent, donc on additionne : 2/9 + 2/9 = 4/9.\nLe carré le montre : 2 cases en couleur pour chaque ordre, donc 4 cases sur 9.',
       plan('Carré de 9 cases, avec deux morceaux en couleur : rouge puis noire, noire puis rouge', 1, 3, ['rouge', 'noire'], ['lundi', 'mardi'])],
      [`Prends un seul ordre pour commencer : ${c1}, puis ${c2}.\n${C1} ${S.un} : ${pl(r, S.objet[0], S.objet[1])} sur ${N}, donc ${r}/${N}. ${S.pareil}\nQuelle est la probabilité d'avoir ${S.veut} ?`,
       jetons(`${N} ${S.objet[1]} : ${pl(r, S.js[0][0], S.js[0][1])}, ${pl(g, S.js[1][0], S.js[1][1])}`, [[r, pl(r, S.js[0][0], S.js[0][1]), S.jc[0]], [g, pl(g, S.js[1][0], S.js[1][1]), S.jc[1]]])],
      [`${C1} puis ${c2} : ${r}/${N} × ${g}/${N} = ${un}/${D}. ${C2} puis ${c1} : ${g}/${N} × ${r}/${N} = ${un}/${D} aussi.\nCe sont les deux morceaux en couleur. Il reste à les additionner, puis à simplifier si c'est possible.`,
       plan(`Carré de ${D} cases, avec deux morceaux en couleur : ${c1} puis ${c2}, ${c2} puis ${c1}`, r, N, S.c, S.tours)]
    ],
    expl: lignes(
      `Deux ordres conviennent : ${c1} puis ${c2}, et ${c2} puis ${c1}.`,
      `${C1} puis ${c2} : ${r}/${N} × ${g}/${N} = ${un}/${D}.`,
      `${C2} puis ${c1} : ${g}/${N} × ${r}/${N} = ${un}/${D}.`,
      `Les deux conviennent, donc on additionne : ${un}/${D} + ${un}/${D} = ${frEgal(2 * un, D)}.`),
    erreurs: [
      [fr(un, D), `C'est un seul ordre : ${c1} puis ${c2}. Un autre ordre convient aussi : lequel ?`],
      ['1/2', `« Pareil » et « différent » font deux possibilités, mais elles n'ont pas la même chance. Il y a ${N} × ${N} = ${D} cas en tout : compte ceux qui conviennent.`],
      [fr(r * r + g * g, D), `C'est la probabilité d'avoir deux fois ${S.meme}. On demande le contraire.`]]
  };
}});

/* 30 · Deux tirages sans remise, même catégorie. */
OFF.ajouter(30, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  let f, g; do { f = R.int(3, 7); g = R.int(2, 6); }
  while (f === g || f === 2 * g || f === 2 * g + 1 || f * g === 15 || f === 6 && g === 4);      // ni deux choix égaux, ni 5 et 3 (l'original), ni 1/3 (le résultat de l'exemple)
  const N = f + g, a = fr(f * (f - 1), N * (N - 1));
  const C = R.pick([
    {d: 'Une boîte contient ' + f + ' crayons bleus et ' + g + ' crayons rouges. On en prend deux au hasard, en même temps.', deux: 'deux crayons bleus', o: 'crayon', os: 'crayons', de: 'de crayons', lieu: 'la boîte', bon: 'bleu', bons: 'bleus', autre: 'rouge', autres: 'rouges', c1: 'bleu', c2: 'rouge'},
    {d: 'Un sac contient ' + f + ' jetons gagnants et ' + g + ' jetons perdants. On prend deux jetons au hasard, en même temps.', deux: 'deux jetons gagnants', o: 'jeton', os: 'jetons', de: 'de jetons', lieu: 'le sac', bon: 'gagnant', bons: 'gagnants', autre: 'perdant', autres: 'perdants'},
    {d: 'Dans un panier, il y a ' + f + ' œufs frais et ' + g + ' œufs périmés. On prend deux œufs au hasard, en même temps.', deux: 'deux œufs frais', o: 'œuf', os: 'œufs', de: 'd\'œufs', lieu: 'le panier', bon: 'frais', bons: 'frais', autre: 'périmé', autres: 'périmés'}]);
  const avecRemise = fr(f * f, N * N), oubli = fr(f * f, N * (N - 1)), melange = fr(2 * f * g, N * (N - 1));      // les trois erreurs de l'original
  const sac = partis => jetons('Les ' + N + ' ' + C.os + ' : ' + f + ' ' + C.bons + (partis ? ', dont 1 parti,' : '') + ' et ' + g + ' ' + C.autres, [[f, f + ' ' + C.bons + (partis ? ', 1 parti' : ''), C.c1 || 'a', partis], [g, g + ' ' + C.autres, C.c2 || 'b']]);
  return {
    q: C.d + ' Quelle est la probabilité d\'obtenir ' + C.deux + ' ?',
    a, choix: qcm(a, [avecRemise, oubli, melange]),
    aide: [
      ['On prend deux ' + C.os + ' sur ' + N + ', et on veut que les deux soient ' + C.bons + '.\nLe piège est dans « en même temps » : on ne remet aucun ' + C.o + ' dans ' + C.lieu + '.\nLa réponse est la part des cas où ça marche, donc une fraction plus petite que 1.', sac(0)],
      ['Exemple : un sachet contient 2 bonbons à la fraise et 1 au citron. Tu en prends deux en même temps. Quelle est la probabilité d\'avoir les deux à la fraise ?\nC\'est comme en prendre un, puis un autre sans remettre le premier.\nLe premier : 2 fraises sur 3 bonbons, donc 2/3. Il reste 2 bonbons, dont 1 à la fraise : le second a 1 chance sur 2, donc 1/2.\nTu veux fraise puis encore fraise : tu multiplies le long de la branche. 2/3 × 1/2 = 2/6 = 1/3.\nOn peut vérifier avec les 3 paires : fraise 1 et fraise 2, fraise 1 et citron, fraise 2 et citron. Une seule convient.',
       arbre('Arbre des bonbons : fraise 2 sur 3, puis fraise 1 sur 2', [{n: 'fraise', p: '2/3', m: 'ok', suite: [{n: 'fraise', p: '1/2', m: 'ok'}, {n: 'citron', p: '1/2'}]}, {n: 'citron', p: '1/3', suite: [{n: 'fraise', p: '1'}]}])],
      ['Fais pareil. Prends-les l\'un après l\'autre : cela ne change pas le résultat.\nLe premier : ' + f + ' ' + C.bons + ' sur ' + N + ' ' + C.os + ', donc ' + f + '/' + N + '. Un ' + C.o + ' ' + C.bon + ' est parti, et on ne le remet pas.\nCombien ' + C.de + ' reste-t-il ? Et combien de ' + C.bons + ' ?', sac(1)],
      ['Le premier : ' + f + '/' + N + '. Le second : ' + (f - 1) + ' ' + C.bons + ' sur les ' + (N - 1) + ' qui restent, donc ' + (f - 1) + '/' + (N - 1) + '.\nIl reste à multiplier : le haut avec le haut, le bas avec le bas. Puis simplifie la fraction.',
       arbre('Arbre de la question : ' + C.bon + ' ' + f + ' sur ' + N + ', puis ' + C.bon + ' ' + (f - 1) + ' sur ' + (N - 1), [
         {n: C.bon, p: f + '/' + N, m: 'ok', suite: [{n: C.bon, p: (f - 1) + '/' + (N - 1), m: 'ok'}, {n: C.autre, p: g + '/' + (N - 1)}]},
         {n: C.autre, p: g + '/' + N, suite: [{n: C.bon, p: f + '/' + (N - 1)}, {n: C.autre, p: (g - 1) + '/' + (N - 1)}]}])]
    ],
    expl: lignes(
      'On les prend l\'un après l\'autre, car cela ne change pas la probabilité.',
      'Le premier : ' + f + ' ' + C.bons + ' sur ' + N + ', donc ' + f + '/' + N + '.',
      'Il en reste ' + (N - 1) + ', dont ' + (f - 1) + ' ' + C.bons + ' : le second donne ' + (f - 1) + '/' + (N - 1) + '.',
      'On veut les deux, donc on multiplie : ' + f + '/' + N + ' × ' + (f - 1) + '/' + (N - 1) + ' = ' + frEgal(f * (f - 1), N * (N - 1)) + '.'),
    erreurs: [
      [avecRemise, 'C\'est le résultat si on remet le premier ' + C.o + ' avant de prendre le second. Ici, on ne le remet pas.'],
      [oubli, 'C\'est ' + f + '/' + N + ' × ' + f + '/' + (N - 1) + '. Quand on prend le second ' + C.o + ', il en reste bien ' + (N - 1) + '. Mais le premier était ' + C.bon + ' : combien ' + C.de + ' ' + C.bons + ' reste-t-il ?'],
      [melange, 'C\'est la probabilité d\'avoir un ' + C.o + ' ' + C.bon + ' et un ' + C.autre + '. On demande ' + C.deux + '.']]
  };
}});

/* 32 · Deux tirages sans remise dans un grand lot : simplifier avant de multiplier. */
OFF.ajouter(32, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  /* [total, bons] : les deux fractions se simplifient, comme dans l'original (52 cartes, 4 as, jamais tiré). */
  const S = R.pick([
    {t: [[40, 4], [45, 5], [33, 3], [28, 4], [100, 10], [39, 3], [65, 5]], os: 'billets', de: 'de billets', bons: 'billets gagnants', les: 'gagnants', bon: 'gagnant', non: 'perdant', parti: 'Un billet gagnant est parti', lot: 'l\'urne', veut: 'soient gagnants', aussi: 'être gagnant',
     q: (N, f) => `Une urne contient ${N} billets de tombola, dont ${f} gagnants. On en tire deux au hasard et sans remise. Quelle est la probabilité que les deux billets soient gagnants ?`},
    {f: true, t: [[36, 6], [27, 3], [28, 4], [45, 5], [64, 8], [66, 6]], os: 'cartes', de: 'de cartes', bons: 'cartes rares', les: 'rares', bon: 'rare', non: 'autre', parti: 'Une carte rare est partie', lot: 'le paquet', veut: 'soient rares', aussi: 'être rare',
     q: (N, f) => `Un paquet de ${N} cartes à collectionner contient ${f} cartes rares. On prend deux cartes au hasard et sans remise. Quelle est la probabilité que les deux cartes soient rares ?`},
    {f: true, t: [[16, 4], [21, 3], [36, 6], [15, 3], [40, 4], [25, 5], [49, 7]], os: 'ampoules', de: 'd\'ampoules', bons: 'ampoules grillées', les: 'grillées', bon: 'grillée', non: 'bonne', parti: 'Une ampoule grillée est partie', lot: 'le carton', veut: 'soient grillées', aussi: 'être grillée',
     q: (N, f) => `Dans un carton de ${N} ampoules, ${f} sont grillées. On en prend deux au hasard et sans remise. Quelle est la probabilité que les deux soient grillées ?`},
    {t: [[28, 7], [55, 10], [91, 13]], os: 'dominos', de: 'de dominos', bons: 'doubles', les: 'doubles', bon: 'double', non: 'simple', parti: 'Un double est parti', lot: 'la pioche', aussi: 'être un double',
     but: (N, f) => `Pas besoin de savoir jouer : la pioche contient ${N} dominos, dont ${f} doubles, et on veut prendre deux doubles.`,
     q: (N, f) => `Un jeu de ${N} dominos contient ${f} doubles : sur un double, les deux moitiés ont le même nombre de points. On pioche deux dominos au hasard et sans remise. Quelle est la probabilité d'avoir deux doubles ?`}
  ]);
  const [N, f] = R.pick(S.t), g = N - f, x = fr(f, N), y = fr(f - 1, N - 1), a = fr(f * (f - 1), N * (N - 1));
  const remise = fr(f * f, N * N), sur = fr(2, N), haut = t => Number(t.split('/')[0]), bas = t => Number(t.split('/')[1]);
  const premier = S.f ? 'la première' : 'le premier', second = S.f ? 'la seconde' : 'le second', produit = frEgal(haut(x) * haut(y), bas(x) * bas(y));
  return {
    q: S.q(N, f), a, choix: qcm(a, [remise, sur, x]),
    aide: [
      `${S.but ? S.but(N, f) : `On prend deux ${S.os} parmi ${N}, et on veut que les deux ${S.veut}.`} Cela arrive rarement : la réponse est une toute petite fraction.\n« Sans remise » est le mot qui compte : ${premier} ne retourne pas dans ${S.lot}.`,
      ['Exemple : 4 chaussettes dans un tiroir, 2 rouges et 2 grises. Tu en prends deux sans regarder. Quelle est la probabilité d\'avoir les deux rouges ?\nLa première : 2 rouges sur 4, donc 2/4. On simplifie tout de suite : 1/2. Il reste 3 chaussettes, dont 1 rouge : 1/3.\nIl faut une rouge, puis encore une rouge, donc on multiplie : 1/2 × 1/3 = 1/6.\nOn peut vérifier. Avec 4 chaussettes, il y a 6 paires : les deux rouges, les deux grises, et 4 paires mélangées. Une seule convient.\nEn simplifiant avant de multiplier, on garde des petits nombres.',
       arbre('Arbre des chaussettes : rouge 2 sur 4, puis rouge 1 sur 3', [{n: 'rouge', p: '2/4', m: 'ok', suite: [{n: 'rouge', p: '1/3', m: 'ok'}, {n: 'grise', p: '2/3'}]}, {n: 'grise', p: '2/4', suite: [{n: 'rouge', p: '2/3'}, {n: 'grise', p: '1/3'}]}])],
      `Prends-les l'un${S.f ? 'e' : ''} après l'autre. ${maj(premier)} : ${f} ${S.bons} sur ${N}, donc ${frEgal(f, N)}.\n${S.parti}, et on ne ${S.f ? 'la' : 'le'} remet pas.\nRegarde ce qui reste dans ${S.lot} : combien ${S.de}, et combien de ${S.les} ?`,
      [`${maj(premier)} : ${x}. ${maj(second)} : ${f - 1} ${S.les} sur les ${N - 1} qui restent, donc ${frEgal(f - 1, N - 1)}.\nIl reste à multiplier ${x} par ${y} : les deux hauts entre eux, puis les deux bas.${produit.includes('=') ? ' Simplifie à la fin.' : ''}`,
       arbre(`Arbre de la question : ${S.bon} ${f} sur ${N}, puis ${S.bon} ${f - 1} sur ${N - 1}`, [
         {n: S.bon, p: f + '/' + N, m: 'ok', suite: [{n: S.bon, p: (f - 1) + '/' + (N - 1), m: 'ok'}, {n: S.non, p: g + '/' + (N - 1)}]},
         {n: S.non, p: g + '/' + N, suite: [{n: S.bon, p: f + '/' + (N - 1)}, {n: S.non, p: (g - 1) + '/' + (N - 1)}]}])]
    ],
    expl: lignes(
      `${maj(premier)} : ${f} ${S.bons} sur ${N}, donc ${frEgal(f, N)}.`,
      `Il reste ${N - 1} ${S.os}, dont ${f - 1} ${S.les} : ${second} donne ${frEgal(f - 1, N - 1)}.`,
      `Il faut les deux, donc on multiplie : ${x} × ${y} = ${produit}.`),
    erreurs: [
      [remise, `C'est ${x} × ${x} : le résultat si on remet ${premier}. Ici, ${S.f ? 'elle' : 'il'} ne retourne pas dans ${S.lot} : compte ce qui reste avant de prendre ${second}.`],
      [sur, `C'est 2 sur ${N}. Mais 2 est le nombre ${S.de} qu'on prend, pas le nombre de ${S.les}.`],
      [x, `C'est la probabilité pour ${premier} seulement. ${maj(second)} doit ${S.aussi} aussi.`]]
  };
}});

/* 33 · On s'arrête au premier succès : exactement deux essais, donc un raté puis un réussi. */
OFF.ajouter(33, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  /* [bons, mauvais] : jamais 3 et 2 (l'original), 2 et 2 (l'exemple), ni 6 et 3 (deux choix égaux). */
  const [r, b] = R.pick([[4, 2], [2, 4], [5, 2], [2, 5], [4, 3], [3, 4], [5, 3], [3, 5], [4, 4], [6, 2], [2, 6], [3, 6], [5, 4], [4, 5], [7, 3], [3, 7], [6, 4], [4, 6]]);
  const N = r + b, a = fr(b * r, N * (N - 1)), remise = fr(b * r, N * N), encore = fr(b - 1, N - 1), un = fr(b, N);
  const S = R.pick([
    {q: `Une trousse contient ${N} stylos : ${r} marchent et ${b} sont vides. On les essaie un par un, au hasard, sans reprendre un stylo déjà essayé, jusqu'à en trouver un qui marche. Quelle est la probabilité d'essayer exactement 2 stylos ?`,
     but: `On s'arrête au premier stylo qui marche : on te demande la probabilité que ce soit au 2e essai, ni avant, ni après.\nLe mot « exactement » cache deux choses qui doivent arriver l'une après l'autre.\nLa réponse s'écrit en fraction.`,
     os: 'stylos', puis: 'l\'un puis l\'autre', noms: ['vide', 'marche'], leg: ['vides', 'qui marchent'],
     fais: `Pour s'arrêter au 2e stylo, il faut que le 1er soit vide et que le 2e marche.\nLe 1er est vide : ${b} stylos sur ${N}, donc ${b}/${N}. On le met de côté.\nCombien de stylos reste-t-il ? Et combien marchent ?`,
     fin: `Le 1er est vide : ${b}/${N}. Il reste ${N - 1} stylos, et les ${r} qui marchent sont toujours là : ${r}/${N - 1}.`,
     e: ['Essayer exactement 2 stylos, c\'est tomber sur un stylo vide, puis sur un stylo qui marche.', `Le 1er est vide : ${b} stylos sur ${N}, donc ${b}/${N}.`, `Il reste ${N - 1} stylos, dont ${r} qui marchent : ${r}/${N - 1}.`],
     remise: `C'est le résultat si on remet le stylo vide dans la trousse. Ici, il n'y retourne pas : il ne reste que ${N - 1} stylos pour le 2e essai.`,
     encore: `C'est la probabilité que le 2e stylo soit vide lui aussi : ${b - 1} sur les ${N - 1} qui restent. On veut au contraire que le 2e marche.`,
     un: 'C\'est la probabilité que le 1er stylo soit vide. Il faut aussi que le 2e marche.'},
    {q: `Un trousseau compte ${N} clés : ${r} ouvrent la porte et ${b} ne l'ouvrent pas. On essaie les clés au hasard, l'une après l'autre, sans reprendre une clé déjà essayée, et on s'arrête dès que la porte s'ouvre. Quelle est la probabilité d'essayer exactement 2 clés ?`,
     but: `On s'arrête dès que la porte s'ouvre : on te demande la probabilité que ce soit à la 2e clé, ni avant, ni après.\nLe mot « exactement » cache deux choses qui doivent arriver l'une après l'autre.\nLa réponse s'écrit en fraction.`,
     os: 'clés', puis: 'l\'une puis l\'autre', noms: ['mauvaise', 'bonne'], leg: ['mauvaises', 'bonnes'],
     fais: `Pour s'arrêter à la 2e clé, il faut que la 1re soit mauvaise et que la 2e soit bonne.\nLa 1re est mauvaise : ${b} clés sur ${N}, donc ${b}/${N}. On la met de côté.\nCombien de clés reste-t-il ? Et combien de bonnes ?`,
     fin: `La 1re est mauvaise : ${b}/${N}. Il reste ${N - 1} clés, et les ${r} bonnes sont toujours là : ${r}/${N - 1}.`,
     e: ['Essayer exactement 2 clés, c\'est tomber sur une mauvaise clé, puis sur une bonne.', `La 1re est mauvaise : ${b} clés sur ${N}, donc ${b}/${N}.`, `Il reste ${N - 1} clés, dont ${r} bonnes : ${r}/${N - 1}.`],
     remise: `C'est le résultat si on peut reprendre la 1re clé. Ici, on la met de côté : il ne reste que ${N - 1} clés pour le 2e essai.`,
     encore: `C'est la probabilité que la 2e clé soit mauvaise elle aussi : ${b - 1} sur les ${N - 1} qui restent. On veut au contraire que la 2e soit bonne.`,
     un: 'C\'est la probabilité que la 1re clé soit mauvaise. Il faut aussi que la 2e soit bonne.'},
    {q: `Une boîte contient ${r} chocolats au caramel et ${b} chocolats à la noisette. Tom en mange un au hasard, puis un autre, et ainsi de suite. Il s'arrête dès qu'il a mangé un chocolat au caramel. Quelle est la probabilité qu'il mange exactement 2 chocolats ?`,
     but: `Tom s'arrête au premier caramel : on te demande la probabilité que ce soit au 2e chocolat, ni avant, ni après.\nLe mot « exactement » cache deux choses qui doivent arriver l'une après l'autre.\nLa réponse s'écrit en fraction.`,
     os: 'chocolats', parti: 'mangé', puis: 'l\'un puis l\'autre', noms: ['noisette', 'caramel'], leg: ['à la noisette', 'au caramel'],
     fais: `Pour s'arrêter au 2e chocolat, il faut que le 1er soit à la noisette et que le 2e soit au caramel.\nLe 1er est à la noisette : ${b} chocolats sur ${N}, donc ${b}/${N}. Tom l'a mangé.\nCombien de chocolats reste-t-il ? Et combien au caramel ?`,
     fin: `Le 1er est à la noisette : ${b}/${N}. Il reste ${N - 1} chocolats, et les ${r} au caramel sont toujours là : ${r}/${N - 1}.`,
     e: ['Manger exactement 2 chocolats, c\'est tomber sur un chocolat à la noisette, puis sur un chocolat au caramel.', `Le 1er est à la noisette : ${b} chocolats sur ${N}, donc ${b}/${N}.`, `Il reste ${N - 1} chocolats, dont ${r} au caramel : ${r}/${N - 1}.`],
     remise: `C'est le résultat si le 1er chocolat retourne dans la boîte. Ici, Tom l'a mangé : il n'en reste que ${N - 1} pour le 2e.`,
     encore: `C'est la probabilité que le 2e chocolat soit à la noisette lui aussi : ${b - 1} sur les ${N - 1} qui restent. On veut au contraire un caramel.`,
     un: 'C\'est la probabilité que le 1er chocolat soit à la noisette. Il faut aussi que le 2e soit au caramel.'}
  ]);
  const parti = S.parti || 'de côté';
  return {
    q: S.q, a, choix: qcm(a, [remise, encore, un]),
    aide: [
      S.but,
      ['Exemple : 4 boîtes fermées, dont 2 cachent un cadeau. Tu les ouvres une par une, au hasard, et tu t\'arrêtes au premier cadeau. Quelle est la probabilité d\'en ouvrir exactement 2 ?\n« Exactement 2 » veut dire : la 1re est vide, puis la 2e cache un cadeau.\nLa 1re est vide : 2 boîtes sur 4, donc 2/4. Il reste 3 boîtes, et les 2 cadeaux sont toujours là : 2/3.\nIl faut l\'une puis l\'autre, donc on multiplie : 2/4 × 2/3 = 4/12 = 1/3.',
       arbre('Arbre des boîtes : vide 2 sur 4, puis cadeau 2 sur 3', [{n: 'vide', p: '2/4', m: 'ok', suite: [{n: 'cadeau', p: '2/3', m: 'ok'}, {n: 'vide', p: '1/3'}]}, {n: 'cadeau', p: '2/4'}])],
      [S.fais, jetons(`Les ${N} ${S.os} : ${r} ${S.leg[1]} et ${b} ${S.leg[0]}, dont 1 ${parti}`, [[r, `${r} ${S.leg[1]}`, 'a'], [b, `${b} ${S.leg[0]}, 1 ${parti}`, 'b', 1]])],
      [`${S.fin}\nPour finir, multiplie ${b}/${N} par ${r}/${N - 1} : haut × haut, bas × bas.${pgcd(b * r, N * (N - 1)) > 1 ? ' Puis simplifie.' : ''}`,
       arbre(`Arbre de la question : ${S.noms[0]} ${b} sur ${N}, puis ${S.noms[1]} ${r} sur ${N - 1}`, [
         {n: S.noms[0], p: b + '/' + N, m: 'ok', suite: [{n: S.noms[1], p: r + '/' + (N - 1), m: 'ok'}, {n: S.noms[0], p: (b - 1) + '/' + (N - 1)}]},
         {n: S.noms[1], p: r + '/' + N}])]
    ],
    expl: lignes(S.e[0], S.e[1], S.e[2], `Il faut ${S.puis}, donc on multiplie : ${b}/${N} × ${r}/${N - 1} = ${frEgal(b * r, N * (N - 1))}.`),
    erreurs: [[remise, S.remise], [encore, S.encore], [un, S.un]]
  };
}});

/* 34 · « Sachant que » : on ne garde qu'une partie des cas, puis on divise. */
OFF.ajouter(34, {theme: 'proba', saisie: true, lecon: 'alb-07-probabilites', gen(R){
  let t, d; do { t = R.int(5, 9); d = R.int(2, t - 1); } while (t === 8 && (d === 6 || d === 2));      // dixièmes : ni l'original, ni la réponse de l'exemple
  const p = nb(t / 10, 1), pp = nb(d / 10, 1), a = fr(d, t), h = 10 - t, seul = t - d;
  const S = R.pick([
    {q: `La probabilité qu'un train parte à l'heure est ${p}. La probabilité qu'il parte à l'heure et qu'il arrive à l'heure est ${pp}. Sachant que ce train est parti à l'heure, quelle est la probabilité qu'il arrive à l'heure ?`,
     but: 'On sait déjà que le train est parti à l\'heure : on te demande la probabilité qu\'il arrive aussi à l\'heure.\n« Sachant que » est le mot à repérer : on ne regarde plus tous les trains, seulement ceux qui sont partis à l\'heure.\nLa réponse est une part de ces trains, donc un nombre entre 0 et 1.',
     dix: `Imagine 10 trains. ${p} veut dire : ${t} trains sur 10 partent à l'heure. ${pp} veut dire : ${d} trains sur 10 partent et arrivent à l'heure.\nTon train est parti à l'heure.\nCombien de trains gardes-tu sur les 10 ?`,
     garde: `Tu gardes les ${t} trains partis à l'heure. Parmi eux, ${d} arrivent aussi à l'heure.`, nom: 'trains',
     leg: ['partis et arrivés à l\'heure', seul === 1 ? 'parti à l\'heure, arrivé en retard' : 'partis à l\'heure, arrivés en retard', h === 1 ? 'parti en retard' : 'partis en retard'],
     e: ['« Sachant que » veut dire qu\'on ne garde que les trains partis à l\'heure.', `Sur 10 trains, ${t} partent à l'heure, et ${d} partent et arrivent à l'heure.`, `Parmi les ${t} trains gardés, ${d} arrivent à l'heure`],
     mul: 'les trains qui partent et arrivent à l\'heure', tous: 'C\'est la part calculée sur tous les trains. Mais on sait déjà que celui-ci est parti à l\'heure', un: 'C\'est la probabilité de partir à l\'heure. On te demande l\'arrivée.'},
    {q: `La probabilité qu'il pleuve demain est ${p}. La probabilité qu'il pleuve et que le bus soit en retard est ${pp}. Sachant qu'il pleut, quelle est la probabilité que le bus soit en retard ?`,
     but: 'On sait déjà qu\'il pleut : on te demande la probabilité que le bus soit en retard.\n« Sachant que » est le mot à repérer : on ne regarde plus toutes les journées, seulement celles où il pleut.\nLa réponse est une part de ces journées, donc un nombre entre 0 et 1.',
     dix: `Imagine 10 journées comme demain. ${p} veut dire : ${t} journées de pluie sur 10. ${pp} veut dire : ${d} journées sur 10 avec la pluie et le bus en retard.\nTu sais qu'il pleut.\nCombien de journées gardes-tu sur les 10 ?`,
     garde: `Tu gardes les ${t} journées de pluie. Parmi elles, ${d} ont aussi un bus en retard.`, nom: 'journées',
     leg: ['pluie et bus en retard', 'pluie et bus à l\'heure', 'pas de pluie'],
     e: ['« Sachant qu\'il pleut » veut dire qu\'on ne garde que les journées de pluie.', `Sur 10 journées, il pleut ${t} fois, et ${d} fois il pleut avec un bus en retard.`, `Parmi les ${t} journées gardées, ${d} ont un bus en retard`],
     mul: 'les journées avec la pluie et le retard', tous: 'C\'est la part calculée sur toutes les journées. Mais on sait déjà qu\'il pleut', un: 'C\'est la probabilité qu\'il pleuve. On te demande le retard du bus.'},
    {q: `Dans une boulangerie, la probabilité qu'un client achète du pain est ${p}. La probabilité qu'il achète du pain et un gâteau est ${pp}. Sachant qu'un client a acheté du pain, quelle est la probabilité qu'il ait aussi acheté un gâteau ?`,
     but: 'On sait déjà que ce client a acheté du pain : on te demande la probabilité qu\'il ait aussi pris un gâteau.\n« Sachant que » est le mot à repérer : on ne regarde plus tous les clients, seulement ceux qui ont du pain.\nLa réponse est une part de ces clients, donc un nombre entre 0 et 1.',
     dix: `Imagine 10 clients. ${p} veut dire : ${t} clients sur 10 achètent du pain. ${pp} veut dire : ${d} clients sur 10 achètent du pain et un gâteau.\nTon client a acheté du pain.\nCombien de clients gardes-tu sur les 10 ?`,
     garde: `Tu gardes les ${t} clients qui ont du pain. Parmi eux, ${d} ont aussi un gâteau.`, nom: 'clients',
     leg: ['pain et gâteau', 'pain sans gâteau', 'pas de pain'],
     e: ['« Sachant que » veut dire qu\'on ne garde que les clients qui ont acheté du pain.', `Sur 10 clients, ${t} achètent du pain, et ${d} achètent du pain et un gâteau.`, `Parmi les ${t} clients gardés, ${d} ont un gâteau`],
     mul: 'les clients qui achètent les deux', tous: 'C\'est la part calculée sur tous les clients. Mais on sait déjà que celui-ci a acheté du pain', un: 'C\'est la probabilité d\'acheter du pain. On te demande le gâteau.'}
  ]);
  const dix = (alt, partis) => jetons(`${alt} : ${d} ${S.leg[0]} ; ${seul} ${S.leg[1]} ; ${h} ${S.leg[2]}`, [[d, `${d} : ${S.leg[0]}`, 'a'], [seul, `${seul} : ${S.leg[1]}`, 'c'], [h, `${h} : ${S.leg[2]}`, 'b', partis]]);
  return {
    q: S.q, a, choix: qcm(a, [nb(t * d / 100), pp, fr(t, 10)]),
    aide: [
      S.but,
      ['Exemple : dans un village, la probabilité qu\'une personne joue au foot est 0,4. La probabilité qu\'elle joue au foot et au tennis est 0,1. Une personne te dit : « Je joue au foot. » Quelle est la probabilité qu\'elle joue aussi au tennis ?\nImagine 10 personnes. 0,4 veut dire : 4 personnes sur 10 jouent au foot. 0,1 veut dire : 1 personne sur 10 joue au foot et au tennis.\nTu gardes les 4 qui jouent au foot : les 6 autres ne comptent plus.\nParmi ces 4, une seule joue aussi au tennis : 1 sur 4, donc 1/4.\nC\'est le même calcul avec les probabilités : 0,1 ÷ 0,4 = 1/4.',
       jetons('Les 10 personnes : 1 joue au foot et au tennis, 3 seulement au foot, 6 ne jouent pas au foot', [[1, '1 : foot et tennis', 'a'], [3, '3 : foot seulement', 'c'], [6, '6 : pas de foot', 'b', 6]])],
      [S.dix, dix(`Les 10 ${S.nom}`, 0)],
      [S.garde + '\nIl reste à écrire cette part en fraction, puis à simplifier si c\'est possible.', dix(`On garde ${t} ${S.nom} sur 10`, h)]
    ],
    expl: lignes(S.e[0], S.e[1], `${S.e[2]} : la part est ${frEgal(d, t)}.`, `C'est le même calcul avec les probabilités de l'énoncé : ${pp} ÷ ${p} = ${frEgal(d, t)}.`),
    erreurs: [
      [nb(t * d / 100), `C'est ${p} × ${pp}. Mais ${pp} compte déjà ${S.mul}. Imagine plutôt 10 ${S.nom}.`],
      [pp, `${S.tous} : on compte seulement parmi ces ${S.nom}-là.`],
      [fr(t, 10), S.un]]
  };
}});

/* 37 · On sait « au moins un » : on barre les cas impossibles, puis on compte dans ce qui reste. */
OFF.ajouter(37, {theme: 'proba', saisie: false, lecon: 'alb-07-probabilites', gen(R){
  const EX = ['Exemple : Léa et Tom prennent chacun un dessert au hasard : glace, tarte ou flan. Tu sais qu\'il y a au moins une glace. Quelle est la probabilité qu\'il y en ait deux ?\nOn écrit les 3 × 3 = 9 cas, Léa d\'abord, Tom ensuite. 4 cas n\'ont aucune glace : ils sont impossibles. Il en reste 5, en couleur.\nUn seul de ces 5 cas a deux glaces : la probabilité est 1/5. On compte sur 5 et pas sur 9, car 4 cas sont impossibles.\n« glace tarte » et « tarte glace » sont deux cas différents, car ce n\'est pas la même personne qui a la glace.',
    tableau('Les 9 cas de dessert : 5 avec au moins une glace, 4 sans glace', [[['glace glace', 'ok'], ['glace tarte', 'ok'], ['glace flan', 'ok']], [['tarte glace', 'ok'], ['tarte tarte', 'gris'], ['tarte flan', 'gris']], [['flan glace', 'ok'], ['flan tarte', 'gris'], ['flan flan', 'gris']]], {tete: false, cote: false})];
  if (R.alea() < .35){
    /* Deux dés à k faces, au moins un v. */
    const k = R.pick([4, 6, 8, 10]), v = R.int(2, k), K = 2 * k - 1, a = '1/' + K;
    const plan = alt => carre(alt, k, ['1er dé', '2e dé'], rangs(k), [[[0, v - 1], [k, v - 1], [k, v], [0, v]], [[v - 1, 0], [v, 0], [v, k], [v - 1, k]]]);
    return {
      q: `Un ami lance deux dés équilibrés à ${k} faces, numérotées de 1 à ${k}, sans te montrer le résultat. Tu lui demandes : « Y a-t-il au moins un ${v} ? » Il répond oui. Quelle est la probabilité que les deux dés montrent ${v} ?`,
      a, choix: qcm(a, ['1/' + k * k, '1/' + k, fr(K - 1, K)]),
      aide: [
        `Tu sais déjà qu'il y a au moins un ${v} (un ou deux), mais tu ne sais pas quel dé montre ${v}.\nParmi les cas encore possibles, on te demande la part où les deux dés montrent ${v}, en fraction.\n« Équilibré » veut dire que chaque face a la même chance.`,
        EX,
        [`Deux dés donnent ${k} × ${k} = ${k * k} cas : ce sont les cases du carré.\nUn cas reste possible s'il est dans la ligne du ${v} ou dans la colonne du ${v}, en couleur. La case où la ligne et la colonne se croisent ne compte qu'une fois.\nCombien y a-t-il de cases en couleur ?`,
         plan(`Carré de ${k * k} cases, avec la ligne du ${v} et la colonne du ${v} en couleur`)],
        [`La ligne a ${k} cases, la colonne aussi, et elles ont une case en commun : ${k} + ${k} − 1 = ${K} cas possibles.\nIl reste à compter, parmi ces ${K}, ceux où les deux dés montrent ${v}, puis à écrire la fraction.`,
         plan(`Les ${K} cas qui restent possibles, en couleur`)]
      ],
      expl: lignes(
        `Deux dés donnent ${k} × ${k} = ${k * k} cas, qui ont tous la même chance.`,
        `On sait qu'il y a au moins un ${v} : il ne reste que la ligne du ${v} et la colonne du ${v}, soit ${k} + ${k} − 1 = ${K} cas.`,
        `Dans un seul de ces ${K} cas, les deux dés montrent ${v}. La probabilité est donc ${a}.`),
      erreurs: [
        ['1/' + k * k, `C'est la part parmi les ${k * k} cas du départ. Mais on sait qu'il y a au moins un ${v} : enlève d'abord les cas impossibles.`],
        ['1/' + k, `Ce serait le résultat si on savait quel dé montre ${v} : on ne regarderait plus que l'autre. Ici, on ne le sait pas.`],
        [fr(K - 1, K), `C'est la part des cas où un seul dé montre ${v}. On demande les deux.`]]
    };
  }
  /* Trois objets à deux faces, au moins m « oui », exactement t « oui ». */
  const [m, t] = R.pick([[1, 3], [1, 2], [1, 1], [2, 3], [2, 2]]);
  const S = R.pick([
    {oui: 'pile', non: 'face', objets: 'pièces', deux: 'Chaque pièce a 2 côtés possibles', trois: 'la troisième', libres: '\n« Équilibrée » veut dire que pile et face ont la même chance.', au: ['', 'au moins un pile', 'au moins deux piles'], moins: 'moins de deux piles', qui: ['', 'quelle pièce est sur pile', 'quelles pièces sont sur pile'],
     cible: ['', 'il y ait exactement un pile', 'il y ait exactement deux piles', 'les trois pièces soient sur pile'], part: ['', 'où il y a exactement un pile', 'où il y a exactement deux piles', 'où les trois pièces sont sur pile'],
     q: (au, cible) => `Un ami lance trois pièces équilibrées sans te montrer le résultat. Tu lui demandes : « Y a-t-il ${au} ? » Il répond oui. Quelle est la probabilité ${/^il/.test(cible) ? 'qu\'' : 'que '}${cible} ?`},
    {f: true, oui: 'bleue', non: 'verte', objets: 'billes', deux: 'Chaque bille a 2 couleurs possibles', trois: 'la troisième', libres: '\n« Indépendamment » veut dire que la couleur d\'une bille ne change rien pour les autres.', au: ['', 'au moins une bille bleue', 'au moins deux billes bleues'], moins: 'moins de deux billes bleues', qui: ['', 'quelle bille est bleue', 'quelles billes sont bleues'],
     cible: ['', 'il contienne exactement une bille bleue', 'il contienne exactement deux billes bleues', 'ses trois billes soient bleues'], part: ['', 'où il y a exactement une bille bleue', 'où il y a exactement deux billes bleues', 'où les trois billes sont bleues'],
     q: (au, cible) => `Une machine remplit des sachets de trois billes. Chaque bille est bleue ou verte avec la probabilité 1/2, indépendamment des autres. On garde seulement les sachets qui ont ${au}, et on en ouvre un au hasard. Quelle est la probabilité ${/^il/.test(cible) ? 'qu\'' : 'que '}${cible} ?`},
    {oui: 'vert', non: 'rouge', objets: 'feux', deux: 'Chaque feu a 2 couleurs possibles', trois: 'le troisième', libres: '\n« Indépendamment » veut dire que la couleur d\'un feu ne change rien pour les autres.', au: ['', 'au moins un feu vert', 'au moins deux feux verts'], moins: 'moins de deux feux verts', qui: ['', 'quel feu est vert', 'quels feux sont verts'],
     cible: ['', 'il y ait exactement un feu vert', 'il y ait exactement deux feux verts', 'les trois feux soient verts'], part: ['', 'où il y a exactement un feu vert', 'où il y a exactement deux feux verts', 'où les trois feux sont verts'],
     q: (au, cible) => `Chaque matin, un bus passe devant trois feux. Chaque feu est vert ou rouge avec la probabilité 1/2, indépendamment des autres. On garde seulement les matins avec ${au}, et on en choisit un au hasard. Quelle est la probabilité ${/^il/.test(cible) ? 'qu\'' : 'que '}${cible} ?`}
  ]);
  const CAS = [[1, 1, 1], [0, 1, 1], [1, 1, 0], [0, 1, 0], [1, 0, 1], [0, 0, 1], [1, 0, 0], [0, 0, 0]];      // à gauche le premier est « oui », à droite « non »
  const somme = c => c[0] + c[1] + c[2], dit = c => c.map(x => x ? S.oui : S.non).join(' ');
  const reste = CAS.filter(c => somme(c) >= m), bons = reste.filter(c => somme(c) === t), K = reste.length, B = bons.length, a = fr(B, K);
  const libre = {13: '1/4', 12: '1/2', 11: '1/4', 23: '1/2', 22: '1/2'}[10 * m + t];      // si on savait lesquels sont « oui »
  const plan = (alt, marque) => tableau(alt, [0, 2, 4, 6].map(i => [CAS[i], CAS[i + 1]].map(c => [dit(c), !marque ? '' : somme(c) >= m ? 'ok' : 'gris'])), {tete: false, cote: false});
  const un = S.f ? 'une' : 'un', nombres = m === 1 ? un + ', deux ou trois' : 'deux ou trois';
  return {
    q: S.q(S.au[m], S.cible[t]), a, choix: qcm(a, [fr(B, 8), libre, fr(K - B, K)]),
    aide: [
      `Tu sais déjà qu'il y a ${S.au[m]} (${nombres}), mais tu ne sais pas ${S.qui[m]}.\nParmi les cas encore possibles, on te demande la part ${S.part[t]}, en fraction.${S.libres}`,
      EX,
      [`${S.deux}, donc il y a 2 × 2 × 2 = 8 cas. Les voici.\nBarre ceux qui sont impossibles, maintenant que tu sais qu'il y a ${S.au[m]}.\nCombien en reste-t-il ?`,
       plan(`Les 8 cas possibles pour trois ${S.objets}`)],
      [(m === 1 ? `Un seul cas est impossible : « ${dit([0, 0, 0])} ». Il en reste 7, en couleur, qui ont tous la même chance.` : `Quatre cas ont ${S.moins} : ils sont impossibles. Il en reste 4, en couleur, qui ont tous la même chance.`) +
        `\nParmi ces ${K}, compte ceux ${S.part[t]}. Il reste à écrire la fraction.`,
       plan(`Les 8 cas : ${K} restent possibles, en couleur`, true)]
    ],
    expl: lignes(
      `Trois ${S.objets} donnent 2 × 2 × 2 = 8 cas, qui ont tous la même chance.`,
      m === 1 ? `On sait qu'il y a ${S.au[m]} : on enlève « ${dit([0, 0, 0])} ». Il reste 7 cas.` : `On sait qu'il y a ${S.au[m]} : on enlève les 4 cas qui en ont zéro ou ${un}. Il en reste 4.`,
      `Parmi eux, ${B === 1 ? 'un seul convient' : B + ' conviennent'} : ${bons.map(c => '« ' + dit(c) + ' »').join(', ')}.`,
      `La probabilité est donc ${a}.`),
    erreurs: [
      [fr(B, 8), `C'est la part parmi les 8 cas du départ. Mais on sait qu'il y a ${S.au[m]} : enlève d'abord les cas impossibles.`],
      [libre, `Ce serait le résultat si on savait ${S.qui[m]} : on ne regarderait plus que ${m === 1 ? 'les deux autres' : S.trois}. Ici, on ne le sait pas.`],
      [fr(K - B, K), 'C\'est la part des autres cas : ceux qui restent possibles, mais qui ne conviennent pas. On demande le contraire.']]
  };
}});

/* 40 · Parmi les alertes, combien sont vraies ? On compte dans un tableau. */
OFF.ajouter(40, {theme: 'proba', saisie: false, lecon: 'alb-07-probabilites', gen(R){
  /* [tous, cas rares, alertes justes, fausses alertes] : toujours plus de fausses que de justes ; jamais 1 000, 10, 9 et 99 (l'original), ni ses quatre réponses. */
  const [T, m, v, w] = R.pick([[1000, 20, 18, 42], [1000, 50, 45, 90], [1000, 20, 15, 45], [1000, 40, 32, 128], [2000, 20, 16, 64], [500, 10, 8, 40], [1000, 25, 20, 120], [2000, 50, 40, 280],
    [10000, 50, 45, 360], [500, 5, 4, 36], [2000, 40, 30, 70], [1000, 60, 54, 126], [500, 20, 16, 24], [1000, 50, 40, 60], [2000, 100, 90, 270], [10000, 100, 80, 720]]);
  const s = T - m, K = v + w, a = fr(v, K);
  const S = R.pick([
    {q: `Un robot trie ${nb(T)} pommes : ${m} sont abîmées et ${nb(s)} sont bonnes. Il écarte ${v} pommes abîmées, mais aussi ${w} bonnes. Parmi les pommes écartées, quelle est la proportion de pommes abîmées ?`,
     but: `On te parle d'un groupe précis : les pommes que le robot a écartées, abîmées ou bonnes.\nLe mot important est « parmi » : on compte dans ce groupe, et pas parmi les ${nb(T)} pommes.\nLa « proportion » de pommes abîmées, c'est leur part dans ce groupe, écrite en fraction.`,
     lig: ['Abîmées', 'Bonnes'], col: ['Écartées', 'Gardées'], tous: `les ${nb(T)} pommes`,
     lis: `Regarde seulement la colonne « Écartées » : ${v} abîmées et ${w} bonnes.\nCombien de pommes le robot a-t-il écartées en tout ?`,
     groupe: `${v} + ${w} = ${K} pommes sont écartées. Cache les autres colonnes : elles ne servent plus.`, part: 'la part des abîmées parmi ces',
     e: ['On ne regarde que les pommes écartées.', `Il y en a ${v} + ${w} = ${K}.`, `Parmi ces ${K} pommes, ${v} sont abîmées`],
     peu: `C'est moins de la moitié, alors que le robot repère ${v} pommes abîmées sur ${m} : il y a tellement de bonnes pommes qu'il en écarte aussi ${w} par erreur.`,
     base: `C'est la part des abîmées parmi les ${nb(T)} pommes triées. On demande leur part parmi les pommes écartées.`,
     rapport: `C'est ${v} sur ${w} : on a divisé par les bonnes pommes écartées. Il faut compter toutes les pommes écartées.`,
     inverse: `C'est la question à l'envers : parmi les ${m} pommes abîmées, ${v} sont écartées. On demande la part des abîmées parmi les pommes écartées.`},
    {q: `Une boîte mail reçoit ${nb(T)} messages : ${m} arnaques et ${nb(s)} messages normaux. Le filtre signale ${v} arnaques, mais aussi ${w} messages normaux. Parmi les messages signalés, quelle est la proportion d'arnaques ?`,
     but: `On te parle d'un groupe précis : les messages que le filtre a signalés, arnaques ou non.\nLe mot important est « parmi » : on compte dans ce groupe, et pas parmi les ${nb(T)} messages.\nLa « proportion » d'arnaques, c'est leur part dans ce groupe, écrite en fraction.`,
     lig: ['Arnaques', 'Normaux'], col: ['Signalés', 'Non signalés'], tous: `les ${nb(T)} messages`,
     lis: `Regarde seulement la colonne « Signalés » : ${v} arnaques et ${w} messages normaux.\nCombien de messages le filtre a-t-il signalés en tout ?`,
     groupe: `${v} + ${w} = ${K} messages sont signalés. Cache les autres colonnes : elles ne servent plus.`, part: 'la part des arnaques parmi ces',
     e: ['On ne regarde que les messages signalés.', `Il y en a ${v} + ${w} = ${K}.`, `Parmi ces ${K} messages, ${v} sont des arnaques`],
     peu: `C'est moins de la moitié, alors que le filtre repère ${v} arnaques sur ${m} : il y a tellement de messages normaux qu'il en signale aussi ${w} par erreur.`,
     base: `C'est la part des arnaques parmi les ${nb(T)} messages reçus. On demande leur part parmi les messages signalés.`,
     rapport: `C'est ${v} sur ${w} : on a divisé par les messages normaux signalés. Il faut compter tous les messages signalés.`,
     inverse: `C'est la question à l'envers : parmi les ${m} arnaques, ${v} sont signalées. On demande la part des arnaques parmi les messages signalés.`},
    {q: `Une machine contrôle ${nb(T)} billets de banque : ${m} sont faux et ${nb(s)} sont vrais. Elle sonne pour ${v} faux billets, mais aussi pour ${w} vrais billets. Parmi les billets qui la font sonner, quelle est la proportion de faux ?`,
     but: `On te parle d'un groupe précis : les billets qui font sonner la machine, faux ou vrais.\nLe mot important est « parmi » : on compte dans ce groupe, et pas parmi les ${nb(T)} billets.\nLa « proportion » de faux, c'est leur part dans ce groupe, écrite en fraction.`,
     lig: ['Faux', 'Vrais'], col: ['Ça sonne', 'Rien'], tous: `les ${nb(T)} billets`,
     lis: `Regarde seulement la colonne « Ça sonne » : ${v} faux billets et ${w} vrais.\nCombien de billets font sonner la machine en tout ?`,
     groupe: `${v} + ${w} = ${K} billets font sonner la machine. Cache les autres colonnes : elles ne servent plus.`, part: 'la part des faux parmi ces',
     e: ['On ne regarde que les billets qui font sonner la machine.', `Il y en a ${v} + ${w} = ${K}.`, `Parmi ces ${K} billets, ${v} sont faux`],
     peu: `C'est moins de la moitié, alors que la machine repère ${v} faux billets sur ${m} : il y a tellement de vrais billets qu'elle sonne aussi ${w} fois par erreur.`,
     base: `C'est la part des faux parmi les ${nb(T)} billets contrôlés. On demande leur part parmi ceux qui font sonner la machine.`,
     rapport: `C'est ${v} sur ${w} : on a divisé par les vrais billets qui font sonner la machine. Il faut compter tous ceux qui la font sonner.`,
     inverse: `C'est la question à l'envers : parmi les ${m} faux billets, ${v} font sonner la machine. On demande la part des faux parmi tous ceux qui la font sonner.`}
  ]);
  const plan = (alt, fini) => tableau(alt, [['', [S.col[0], fini ? 'ok' : ''], S.col[1], 'Total'], [S.lig[0], [nb(v), fini ? 'ok' : ''], nb(m - v), nb(m)], [S.lig[1], [nb(w), fini ? 'ok' : ''], nb(s - w), nb(s)], ['Total', [fini ? nb(K) : '?', 'ok'], nb(T - K), nb(T)]]);
  return {
    q: S.q, a, choix: qcm(a, [fr(m, T), fr(v, w), fr(v, m)]),
    aide: [
      S.but,
      ['Exemple : un refuge a 3 chats et 12 chiens. 2 chats et 5 chiens portent un collier. Parmi les animaux à collier, quelle est la part des chats ?\nOn compte les colliers : 2 + 5 = 7. Sur ces 7 animaux, 2 sont des chats, donc 2/7.\nOn ne divise ni par 3 (tous les chats), ni par 15 (tous les animaux) : on a dit « parmi les animaux à collier ».\n2 chats sur 3 ont un collier, et pourtant la plupart des colliers sont sur des chiens, car il y a beaucoup plus de chiens.',
       tableau('Les 15 animaux du refuge, avec ou sans collier', [['', ['Collier', 'ok'], 'Sans collier', 'Total'], ['Chats', ['2', 'ok'], '1', '3'], ['Chiens', ['5', 'ok'], '7', '12'], ['Total', ['7', 'ok'], '8', '15']])],
      [`Voici ${S.tous} dans un tableau, comme les chats et les chiens.\n${S.lis}`, plan('Tableau de la question, avec un total à trouver', false)],
      [`${S.groupe}\nIl reste à écrire ${S.part} ${K}, en fraction, puis à simplifier.`, plan('Tableau de la question, avec la seule colonne utile en couleur', true)]
    ],
    expl: lignes(S.e[0], S.e[1], `${S.e[2]} : la proportion est ${v}/${K}.`, S.peu, simplifier(v, K)),
    erreurs: [[fr(m, T), S.base], [fr(v, w), S.rapport], [fr(v, m), S.inverse]]
  };
}});
})();
