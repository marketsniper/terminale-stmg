/* ===== Maths · Tests d'entraînement de l'école : probabilités du test blanc (n° 45, 51, 53, 58, 65, 71, 72, 73, 78 et 80) =====
   Contrat d'une question : voir albert-off.js. Nombres et histoires à nous ; chaque réponse est calculée en fraction exacte.
   L'aide fait compter des cas écrits un par un (liste, tableau, arbre, parties imaginées), jamais une formule. Rien au premier niveau.
   Une raison d'erreur s'affiche avant le second essai, et l'aide n'est pas forcément ouverte : elle dit ce qui manque, sans donner le compte ni citer un dessin. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, pgcd, fr, frEgal, pl, liste, lignes, qcm} = OFF.outils;
const {arbre, tableau, cases, barres, jetons, dessin} = OFF.fig;

const LECON = 'alb-07-probabilites';
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
/* « 8/14 » : la fraction telle quelle. fr() donne « 4/7 », frEgal() « 8/14 = 4/7 ». */
const brute = (n, d) => nb(n) + '/' + nb(d);
/* Le geste de simplification, écrit en entier ; rien si la fraction est déjà la plus simple. */
const simplifie = (n, d) => pgcd(n, d) > 1 ? 'On divise le haut et le bas par ' + pgcd(n, d) + ' : ' + frEgal(n, d) + '.' : '';
/* t : [[haut, bas], …]. Vrai si ces fractions ont toutes des valeurs différentes. */
const differentes = t => new Set(t.map(x => fr(x[0], x[1]))).size === t.length;

/* 45 · Trois sortes d'objets, on en prend un : probabilité de ne PAS tomber sur l'une des trois. */
OFF.ajouter(45, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  let u, v, x, N;                                    // u et v : les deux sortes qui conviennent ; x : celle qu'on écarte
  do { u = R.int(2, 9); v = R.int(2, 9); x = R.int(2, 9); N = u + v + x; }
  while (N < 10 || N > 24 || 4 * x === N || pgcd(u + v, N) === 1 || !differentes([[u + v, N], [x, N], [v, N], [u + x, N]]) || [u, v, x].sort().join() === '4,5,6');      // 4 × x = N donnerait 3/4, le résultat de l'exemple
  /* t : les sortes possibles. un : un exemplaire ; des : plusieurs ; e : dans l'énoncé, après le nombre ; leg : légende du dessin ; j : sa couleur ; sauf : ce qu'on écarte. */
  const S = R.pick([
    {t: [['noir', 'noirs'], ['bleu', 'bleus'], ['rouge', 'rouges'], ['vert', 'verts']].map(c => ({un: 'un stylo ' + c[0], des: 'stylos ' + c[1], e: 'stylos ' + c[1], leg: c[1], j: c[0], sauf: 'le ' + c[0]})),
     q: (l, y) => 'Une trousse contient ' + l + '. On en prend un au hasard. Quelle est la probabilité de ne pas prendre ' + y.un + ' ?',
     d: 'On prend un stylo sans regarder. Il y en a de trois couleurs.', mot: 'toutes les couleurs conviennent', o: 'stylos', tous: 'tous les stylos', ceux: 'Ceux'},
    {t: [['une pomme', 'pommes'], ['une poire', 'poires'], ['un kiwi', 'kiwis'], ['une prune', 'prunes'], ['un abricot', 'abricots']].map(c => ({un: c[0], des: c[1], e: c[1], leg: c[1], sauf: 'les ' + c[1]})),
     q: (l, y) => 'Dans une corbeille, il y a ' + l + '. On prend un fruit au hasard. Quelle est la probabilité de ne pas tomber sur ' + y.un + ' ?',
     d: 'On prend un fruit sans choisir. Il y en a trois sortes.', mot: 'tous les fruits conviennent', o: 'fruits', tous: 'tous les fruits', ceux: 'Ceux'},
    {t: ['au chocolat', 'au miel', 'aux amandes', 'à la vanille'].map(c => ({un: 'un biscuit ' + c, des: 'biscuits ' + c, e: c, leg: c, sauf: 'ceux ' + c})),
     q: (l, y) => 'Une boîte contient trois sortes de biscuits : ' + l + '. On en goûte un au hasard. Quelle est la probabilité qu\'il ne soit pas ' + y.e + ' ?',
     d: 'On prend un biscuit sans regarder. Il y en a trois sortes.', mot: 'tous les biscuits conviennent', o: 'biscuits', tous: 'tous les biscuits', ceux: 'Ceux'},
    {t: [['du judo', 'judo'], ['de la boxe', 'boxe'], ['de la danse', 'danse'], ['du tennis', 'tennis']]
        .map(c => ({un: 'une personne qui fait ' + c[0], des: 'personnes qui font ' + c[0], e: 'font ' + c[0], leg: c[1], sauf: 'celles qui font ' + c[0]})),
     q: (l, y) => 'Dans un club, chaque membre fait un seul sport : ' + l + '. On tire un membre au sort. Quelle est la probabilité que cette personne ne fasse pas de ' + y.leg + ' ?',
     d: 'On tire une personne au sort. Trois sports sont possibles.', mot: 'toutes les personnes conviennent', o: 'personnes', tous: 'toutes les personnes', ceux: 'Celles'}
  ]);
  const [A, B, X] = R.shuffle(S.t), sac = R.shuffle([[u, A], [v, B], [x, X]]), bons = sac.filter(s => s[1] !== X);      // dans l'ordre de l'énoncé
  const a = fr(u + v, N), somme = sac.map(s => s[0]).join(' + ') + ' = ' + N, k = pgcd(u + v, N);
  const reste = bons.map(s => s[0] + ' ' + s[1].des).join(' et '), total = bons.map(s => s[0]).join(' + ') + ' = ' + (u + v);
  const tas = partis => jetons('Les ' + N + ' ' + S.o + ' : ' + liste(sac.map(s => s[0] + ' ' + s[1].des)) + (partis ? '. On écarte les ' + x + ' ' + X.des : ''),
    sac.map(s => [s[0], s[0] + ' ' + s[1].leg, s[1].j || (s[1] === X ? 'b' : 'a'), s[1] === X ? partis : 0]));
  return {
    q: S.q(liste(sac.map(s => s[0] + ' ' + s[1].e)), X),
    a, choix: qcm(a, [fr(x, N), fr(v, N), fr(u + x, N)]),
    aide: [
      S.d + '\nLe mot à repérer est « pas » : ' + S.mot + ', sauf ' + X.sauf + '.\nTa réponse sera une fraction : ' + S.tous.replace(/^tou(?:te)?s /, '') + ' qui conviennent, sur ' + S.tous + '.',
      ['Exemple : un sachet contient 1 bonbon à la menthe, 2 à la fraise et 5 au citron. On en prend un au hasard. Quelle est la probabilité qu\'il ne soit pas à la fraise ?\nOn compte tout : 1 + 2 + 5 = 8 bonbons.\n« Pas à la fraise », c\'est la menthe et aussi le citron : 1 + 5 = 6 bonbons.\nCela fait 6 bonbons sur 8, donc 6/8. On divise le haut et le bas par 2 : 6/8 = 3/4.',
       jetons('Les 8 bonbons : on écarte les 2 bonbons à la fraise, il en reste 6', [[1, '1 à la menthe', 'a'], [2, '2 à la fraise', 'b', 2], [5, '5 au citron', 'a']])],
      ['Compte d\'abord ' + S.tous + ' : ' + somme + '. Ce nombre va en bas de la fraction.\nMets ensuite de côté les ' + x + ' ' + X.des + '. Combien de ' + S.o + ' reste-t-il ?', tas(0)],
      ['Il reste ' + reste + ' : ' + total + '. La fraction est donc ' + brute(u + v, N) + '.\nDernier geste : simplifie-la. Quel nombre divise à la fois ' + (u + v) + ' et ' + N + ' ?' + (k > 3 && k !== 5 && k !== 7 ? ' Recommence tant que c\'est possible.' : ''), tas(x)]
    ],
    expl: lignes(
      'En tout, il y a ' + somme + ' ' + S.o + '.',
      S.ceux + ' qui conviennent : ' + reste + ', donc ' + total + '.',
      'Cela fait ' + (u + v) + ' ' + S.o + ' sur ' + N + ' : la probabilité est ' + brute(u + v, N) + '.',
      simplifie(u + v, N)),
    erreurs: [
      [fr(x, N), 'C\'est la probabilité de tomber sur ' + X.un + ' : ' + x + ' sur ' + N + (pgcd(x, N) > 1 ? ', donc ' + fr(x, N) : '') + '. On te demande le contraire.'],
      [fr(v, N), 'Ici, on n\'a compté que les ' + v + ' ' + B.des + '. D\'autres ' + S.o + ' conviennent aussi.'],
      [fr(u + x, N), 'Ici, on a mis de côté les ' + B.des + '. Ce sont les ' + X.des + ' qu\'il faut écarter.']]
  };
}});

/* 51 · Trois objets à deux côtés : on écrit les 8 cas. Le piège : « 1 pile et 2 faces » arrive de plusieurs façons. */
OFF.ajouter(51, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  /* c : les deux côtés. n : le mot du tableau ; un, deux, s : « 1 pile », « 2 piles », « piles ». nb : la question sur un nombre. */
  const S = R.pick([
    {q: 'On lance 3 pièces de monnaie équilibrées. ', c: [{n: 'pile', un: '1 pile', deux: '2 piles', s: 'piles'}, {n: 'face', un: '1 face', deux: '2 faces', s: 'faces'}],
     nb: t => 'Quelle est la probabilité d\'avoir ' + t + ' ?', pareil: 'Quelle est la probabilité que les 3 pièces tombent du même côté ?', mele: 'Quelle est la probabilité que les 3 pièces ne tombent pas toutes du même côté ?',
     d: '« Équilibrée » veut dire : une chance sur deux pour pile, une chance sur deux pour face.', peu: 'peu importe quelles pièces les donnent', meme: 'trois fois le même côté', tete: ['1re pièce', '2e pièce', '3e pièce'], les: 'les 3 pièces', chacun: 'Chaque pièce a 2 côtés'},
    {q: 'Une famille a 3 enfants. On suppose qu\'à chaque naissance, une fille et un garçon ont la même probabilité, sans lien avec les autres naissances. ', c: [{n: 'fille', un: '1 fille', deux: '2 filles', s: 'filles'}, {n: 'garçon', un: '1 garçon', deux: '2 garçons', s: 'garçons'}],
     nb: t => 'Quelle est la probabilité que cette famille ait ' + t + ' ?', pareil: 'Quelle est la probabilité que ce soient 3 filles ou 3 garçons ?', mele: 'Quelle est la probabilité que cette famille ait au moins une fille et au moins un garçon ?',
     d: 'À chaque naissance : une chance sur deux pour une fille, une chance sur deux pour un garçon.', peu: 'peu importe l\'ordre des naissances', meme: 'le même résultat aux trois naissances', tete: ['1er enfant', '2e enfant', '3e enfant'], les: 'les 3 enfants', chacun: 'Il y a 2 possibilités par enfant'},
    {q: 'On lance 3 jetons. Chacun a une face bleue et une face jaune, avec autant de chances de montrer l\'une que l\'autre. ', c: [{n: 'bleu', un: '1 face bleue', deux: '2 faces bleues', s: 'faces bleues'}, {n: 'jaune', un: '1 face jaune', deux: '2 faces jaunes', s: 'faces jaunes'}],
     nb: t => 'Quelle est la probabilité de voir ' + t + ' ?', pareil: 'Quelle est la probabilité de voir trois fois la même couleur ?', mele: 'Quelle est la probabilité de voir les deux couleurs ?',
     d: 'Chaque jeton a une chance sur deux de montrer du bleu, et une chance sur deux de montrer du jaune.', peu: 'peu importe quels jetons les montrent', meme: 'trois fois la même couleur', tete: ['1er jeton', '2e jeton', '3e jeton'], les: 'les 3 jetons', chacun: 'Chaque jeton a 2 faces'},
    {q: 'Inès, Malo et Sarah commandent chacun un plat au hasard : une chance sur deux pour une pizza, une chance sur deux pour un burger. Personne ne regarde le choix des autres. ', c: [{n: 'pizza', un: '1 pizza', deux: '2 pizzas', s: 'pizzas'}, {n: 'burger', un: '1 burger', deux: '2 burgers', s: 'burgers'}],
     nb: t => 'Quelle est la probabilité qu\'il y ait ' + t + ' ?', pareil: 'Quelle est la probabilité que les 3 plats soient identiques ?', mele: 'Quelle est la probabilité que les 3 plats ne soient pas tous identiques ?',
     d: 'Trois personnes choisissent chacune entre une pizza et un burger.', peu: 'peu importe qui commande quoi', meme: 'trois fois le même plat', tete: ['Inès', 'Malo', 'Sarah'], les: 'les 3 plats', chacun: 'Chaque personne a 2 choix'}
  ]);
  const i = R.int(0, 1), X = S.c[i], Y = S.c[1 - i], ev = R.pick(['un', 'deux', 'moins', 'pareil', 'mele']);          // X : le côté que compte la question
  const cas = []; for (const p of [0, 1]) for (const d of [0, 1]) for (const t of [0, 1]) cas.push([p, d, t]);
  const nx = c => c.filter(j => j === i).length, mot = c => c.map(j => S.c[j].n).join('-');
  const bon = c => ({un: nx(c) === 1, deux: nx(c) === 2, moins: nx(c) > 0, pareil: nx(c) % 3 === 0, mele: nx(c) % 3 > 0})[ev];
  const bons = cas.filter(bon), rates = cas.filter(c => !bon(c)), k = bons.length, a = fr(k, 8), T0 = mot([0, 0, 0]), T1 = mot([1, 1, 1]);
  const lesCas = (t, marque) => tableau((marque ? 'Les 8 cas. Marqués : ' + bons.map(mot).join(', ') : 'Les 4 cas qui commencent par ' + S.c[0].n), [S.tete].concat(t.map(c => c.map(j => [S.c[j].n, marque && bon(c) ? 'ok' : '']))), {cote: false});
  /* Ce que veut dire chaque événement, puis ses trois erreurs : oublier des façons, croire les genres de résultats équiprobables, confondre avec l'événement voisin. */
  const quatre = 'Avoir 0, 1, 2 ou 3 ' + X.s + ', cela fait bien quatre possibilités', inegal = 'Mais elles n\'ont pas la même chance : ';
  const ordre = 'Ici, on n\'a compté que ' + mot(bons[0]) + '. D\'autres ordres conviennent aussi, comme ' + mot(bons[1]) + ' : cherche-les tous.';
  const deuxSortes = '« Pareils » ou « pas pareils », cela fait deux possibilités. ' + inegal + 'écris tous les cas pour le voir.';
  const E = {
    un: {d: 'On veut ' + X.un + ' et ' + Y.deux + ', ' + S.peu + '.\n« Exactement 1 » veut dire un seul : avec 2 ou 3, ça ne convient pas.',
         f: [[fr(1, 8), ordre],
             [fr(1, 4), quatre + '. ' + inegal + 'un seul cas donne 3 ' + X.s + ', et plusieurs cas donnent ' + X.un + '.'],
             [fr(7, 8), 'C\'est la probabilité d\'avoir au moins ' + X.un + ' : 7 cas sur 8. « Exactement 1 » laisse de côté les cas avec 2 ou 3 ' + X.s + '.']]},
    deux: {d: 'On veut ' + X.deux + ' et ' + Y.un + ', ' + S.peu + '.\n« Exactement 2 » veut dire ni plus ni moins : avec 3, ça ne convient pas.',
         f: [[fr(1, 8), ordre],
             [fr(1, 4), quatre + '. ' + inegal + 'un seul cas donne 3 ' + X.s + ', et plusieurs cas donnent ' + X.deux + '.'],
             [fr(1, 2), 'C\'est la probabilité d\'avoir 2 ' + X.s + ' ou plus : 4 cas sur 8. « Exactement 2 » laisse de côté ' + mot([i, i, i]) + '.']]},
    moins: {d: '« Au moins 1 » veut dire 1, 2 ou 3 : avec ' + X.deux + ' ou 3 ' + X.s + ', ça convient aussi.\nCe qui ne convient pas : 3 ' + Y.s + '.',
         f: [[fr(3, 4), quatre + ', et trois conviennent. ' + inegal + 'il faut compter les cas un par un.'],
             [fr(3, 8), 'C\'est la probabilité d\'avoir exactement ' + X.un + ' : 3 cas sur 8. Avec 2 ou 3 ' + X.s + ', ça convient aussi.'],
             [fr(1, 8), 'C\'est la probabilité du contraire : 3 ' + Y.s + ', soit 1 cas sur 8.']]},
    pareil: {d: 'On veut ' + S.meme + '.\nTrois ' + S.c[0].s + ' conviennent, trois ' + S.c[1].s + ' aussi.',
         f: [[fr(1, 8), 'Ici, on n\'a compté que ' + T0 + '. Est-ce le seul cas qui donne ' + S.meme + ' ?'],
             [fr(1, 2), deuxSortes],
             [fr(3, 4), 'C\'est la probabilité du contraire : dans 6 cas sur 8, on trouve à la fois ' + S.c[0].n + ' et ' + S.c[1].n + '.']]},
    mele: {d: 'On veut à la fois ' + S.c[0].n + ' et ' + S.c[1].n + ', dans n\'importe quel ordre.\nCe qui ne convient pas : ' + S.meme + '.',
         f: [[fr(1, 4), 'C\'est la probabilité du contraire : ' + S.meme + ', soit 2 cas sur 8.'],
             [fr(1, 2), deuxSortes],
             [fr(7, 8), 'Ici, on n\'a enlevé qu\'un cas sur les 8. Cherche tous ceux qui donnent ' + S.meme + '.']]}
  }[ev];
  /* L'exemple : deux glaces, vanille ou fraise, avec la même demande que la question. [ce qu'on cherche, le compte, les cas qui conviennent] */
  const glaces = [['vanille', 'vanille'], ['vanille', 'fraise'], ['fraise', 'vanille'], ['fraise', 'fraise']];
  const G = {
    exact: ['il y ait exactement une glace à la vanille', 'Exactement une vanille : ces 2 cas-là, sur 4. Vanille-vanille ne convient pas, car il y en a deux. La probabilité est 2/4 = 1/2.', c => c[0] !== c[1]],
    moins: ['au moins une des deux soit à la vanille', 'Au moins une vanille : ces 2 cas-là, et aussi vanille-vanille, donc 3 cas sur 4. La probabilité est 3/4.', c => c.includes('vanille')],
    pareil: ['ils prennent le même parfum', 'Le même parfum : vanille-vanille et fraise-fraise, donc 2 cas sur 4. La probabilité est 2/4 = 1/2.', c => c[0] === c[1]],
    mele: ['ils prennent deux parfums différents', 'Deux parfums différents : ces 2 cas-là, sur 4. Vanille-vanille et fraise-fraise ne conviennent pas. La probabilité est 2/4 = 1/2.', c => c[0] !== c[1]]
  }[ev === 'un' || ev === 'deux' ? 'exact' : ev];
  return {
    q: S.q + (S[ev] || S.nb((ev === 'moins' ? 'au moins ' : 'exactement ') + (ev === 'deux' ? X.deux : X.un))),
    a, choix: qcm(a, E.f.map(x => x[0])),
    aide: [
      S.d + '\n' + E.d + '\nOn répond par une fraction : les cas qui conviennent, sur tous les cas.',
      ['Exemple : Léa et Tom prennent chacun une glace au hasard, vanille ou fraise. Quelle est la probabilité qu\'' + G[0] + ' ?\nOn écrit tous les cas, toujours Léa d\'abord et Tom ensuite. Il y en a 4.\nVanille-fraise et fraise-vanille sont deux cas différents : ce n\'est pas la même personne qui a la vanille.\n' + G[1],
       tableau('Les 4 cas pour les glaces de Léa et de Tom', [['Léa', 'Tom']].concat(glaces.map(c => c.map(x => [x, G[2](c) ? 'ok' : '']))), {cote: false})],
      ['Écris la même liste pour ' + S.les + ', toujours dans le même ordre.\nLe tableau montre les 4 cas qui commencent par ' + S.c[0].n + '.\nCombien de cas commencent par ' + S.c[1].n + ' ? Et combien y en a-t-il en tout ?', lesCas(cas.slice(0, 4))],
      ['Voici les 8 cas. Ceux qui conviennent sont marqués.\nIl reste à les compter et à mettre ce nombre sur 8' + (k % 2 ? '.' : ', puis à simplifier la fraction.'), lesCas(cas, true)]
    ],
    expl: lignes(
      S.chacun + ' : 2 × 2 × 2 = 8 cas, qui ont tous la même chance.',
      k < 4 ? 'Ceux qui conviennent : ' + liste(bons.map(mot)) + '.' : rates.length > 1 ? 'Deux cas ne conviennent pas : ' + liste(rates.map(mot)) + '.' : 'Un seul cas ne convient pas : ' + mot(rates[0]) + '.',
      (k < 4 ? 'Cela fait ' + k + ' cas sur 8' : 'Il en reste 8 − ' + (8 - k) + ' = ' + k + ' sur 8') + ' : la probabilité est ' + brute(k, 8) + '.',
      simplifie(k, 8)),
    erreurs: E.f
  };
}});

/* 53 · Deux événements indépendants : probabilité qu'un seul des deux arrive. Deux chemins à additionner. */
OFF.ajouter(53, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  let P, Q;                                          // en dixièmes ; jamais 5 : la réponse vaudrait toujours 0,5
  do { P = R.pick([1, 2, 3, 4, 6, 7, 8]); Q = R.pick([1, 2, 3, 4, 6, 7, 8]); } while (P === Q || P + Q > 9 || P + Q === 3);
  const d = x => nb(x / 10), c = x => nb(x / 100), p = d(P), q = d(Q), np = d(10 - P), nq = d(10 - Q);
  /* oui, non : les mots de l'arbre. A, B : l'événement arrive au premier, au second ; nA, nB : il n'arrive pas. */
  const S = R.pick([
    {q: 'Sur un trajet, il y a deux feux, chacun rouge ou vert. Le premier est rouge avec une probabilité de ' + p + ' et le second avec une probabilité de ' + q + ', indépendamment l\'un de l\'autre. Quelle est la probabilité de tomber sur exactement un feu rouge ?',
     d: 'Il y a deux feux. On veut un seul feu rouge : le premier ou le second, mais pas les deux.', ind: 'que la couleur d\'un feu ne change rien pour l\'autre', oui: 'rouge', non: 'vert',
     A: 'le premier feu est rouge', nA: 'le premier feu est vert', B: 'le second est rouge', nB: 'le second est vert', un: 'un seul feu rouge', deux: 'les deux feux sont rouges'},
    {q: 'Malo prend un train le matin et un autre le soir. Celui du matin est en retard avec une probabilité de ' + p + ', celui du soir avec une probabilité de ' + q + ', indépendamment l\'un de l\'autre. Quelle est la probabilité que Malo ait exactement un train en retard ?',
     d: 'Il y a deux trains. On veut un seul retard : le matin ou le soir, mais pas les deux.', ind: 'qu\'un retard le matin ne change rien pour le soir', oui: 'retard', non: 'à l\'heure',
     A: 'le train du matin est en retard', nA: 'le train du matin est à l\'heure', B: 'celui du soir est en retard', nB: 'celui du soir est à l\'heure', un: 'un seul train en retard', deux: 'les deux trains sont en retard'},
    {q: 'Nina et Karim lancent chacun un ballon au panier. Nina marque avec une probabilité de ' + p + ' et Karim avec une probabilité de ' + q + ', indépendamment l\'un de l\'autre. Quelle est la probabilité qu\'il y ait exactement un panier marqué ?',
     d: 'Il y a deux lancers. On veut un seul panier : celui de Nina ou celui de Karim, mais pas les deux.', ind: 'que le lancer de Nina ne change rien pour Karim', oui: 'marque', non: 'rate',
     A: 'Nina marque', nA: 'Nina rate', B: 'Karim marque', nB: 'Karim rate', un: 'un seul panier', deux: 'les deux paniers sont marqués'},
    {q: 'On plante une graine de tomate et une graine de persil. La tomate pousse avec une probabilité de ' + p + ' et le persil avec une probabilité de ' + q + ', indépendamment l\'un de l\'autre. Quelle est la probabilité qu\'une seule des deux graines pousse ?',
     d: 'Il y a deux graines. On en veut une seule qui pousse : la tomate ou le persil, mais pas les deux.', ind: 'que ce qui arrive à la tomate ne change rien pour le persil', oui: 'pousse', non: 'rien',
     A: 'la tomate pousse', nA: 'la tomate ne pousse pas', B: 'le persil pousse', nB: 'le persil ne pousse pas', un: 'une seule graine qui pousse', deux: 'les deux graines poussent'}
  ]);
  const x1 = P * (10 - Q), x2 = (10 - P) * Q, cas1 = S.A + ' et ' + S.nB, cas2 = S.nA + ' et ' + S.B;
  /* marque1, marque2 : le premier et le second chemin sont-ils suivis en couleur ? */
  const arbre2 = (alt, w, pr, m1, m2) => arbre(alt, [
    {n: w[0], p: pr[0], m: m1 ? 'ok' : '', suite: [{n: w[2], p: pr[2], m: ''}, {n: w[3], p: pr[3], m: m1 ? 'ok' : ''}]},
    {n: w[1], p: pr[1], m: m2 ? 'ok' : '', suite: [{n: w[2], p: pr[2], m: m2 ? 'ok' : ''}, {n: w[3], p: pr[3], m: ''}]}]);
  const mots = [S.oui, S.non, S.oui, S.non], pr = [p, np, q, nq];
  return {
    q: S.q, a: c(x1 + x2), choix: qcm(c(x1 + x2), [c(x1), c(x2), d(P + Q)]),
    aide: [
      S.d + '\n« Indépendamment » veut dire ' + S.ind + '.\nTa réponse sera un nombre à virgule, entre 0 et 1.',
      ['Exemple : Zoé vient à la fête avec une probabilité de 0,9 et Hugo avec une probabilité de 0,8, indépendamment. Quelle est la probabilité qu\'une seule des deux personnes vienne ?\nZoé vient (0,9) et Hugo ne vient pas (1 − 0,8 = 0,2) : 0,9 × 0,2 = 0,18, soit 18 fois sur 100.\nZoé ne vient pas (1 − 0,9 = 0,1) et Hugo vient (0,8) : 0,1 × 0,8 = 0,08, soit 8 fois sur 100.\nEn tout : 0,18 + 0,08 = 0,26, soit 26 fois sur 100.\nAdditionner 0,9 et 0,8 donnerait 1,7 : une probabilité ne dépasse jamais 1.',
       arbre2('Zoé vient avec 0,9, Hugo avec 0,8. Les deux chemins où une seule personne vient sont suivis', ['Zoé', 'pas Zoé', 'Hugo', 'pas Hugo'], ['0,9', '0,1', '0,8', '0,2'], true, true)],
      ['Un premier cas convient : ' + cas1 + '.\nSa probabilité : ' + p + ' × ' + nq + ' = ' + c(x1) + '. Le ' + nq + ' vient de 1 − ' + q + '.\nQuel est l\'autre cas avec ' + S.un + ' ?', arbre2('Arbre des deux étapes, premier cas suivi : ' + cas1, mots, pr, true, false)],
      ['L\'autre cas : ' + cas2 + '. Sa probabilité : ' + np + ' × ' + q + ' = ' + c(x2) + '.\nLes deux cas conviennent. Il reste à additionner ' + c(x1) + ' et ' + c(x2) + '.', arbre2('Arbre des deux étapes, les deux cas suivis : ' + cas1 + ', ou ' + cas2, mots, pr, true, true)]
    ],
    expl: lignes(
      'Deux cas donnent ' + S.un + '.',
      maj(cas1) + ' : ' + p + ' × ' + nq + ' = ' + c(x1) + '.',
      maj(cas2) + ' : ' + np + ' × ' + q + ' = ' + c(x2) + '.',
      'On additionne les deux cas : ' + c(x1) + ' + ' + c(x2) + ' = ' + c(x1 + x2) + '.'),
    erreurs: [
      [c(x1), 'C\'est seulement le cas où ' + cas1 + '. Il manque l\'autre : ' + cas2 + '.'],
      [c(x2), 'C\'est seulement le cas où ' + cas2 + '. Il manque l\'autre : ' + cas1 + '.'],
      [d(P + Q), 'C\'est ' + p + ' + ' + q + '. Cette addition compte aussi les fois où ' + S.deux + ', alors qu\'on veut ' + S.un + '.']]
  };
}});

/* 58 · Total de deux tirages : le tableau des totaux. Le piège : 3 + 6 et 6 + 3 sont deux cases, 5 + 5 une seule. */
OFF.ajouter(58, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  /* F : combien de nombres sur chaque dé (ou boîte, ou roue) ; s : le total demandé. Avec deux dés à 6 faces, jamais 8, ni 6 qui donne la même fraction ; jamais 4, le total de l'exemple. */
  const totaux = {6: [5, 7, 9, 10, 11], 5: [5, 6, 7, 8], 4: [5, 6]};
  const V = R.pick([
    {F: [6], q: (F, s) => 'Dans un jeu de plateau, un trésor se trouve ' + s + ' cases devant ton pion. Tu lances deux dés équilibrés, numérotés de 1 à 6, et tu avances du total. Quelle est la probabilité de t\'arrêter juste sur le trésor ?',
     d: s => 'Ton pion avance du total des deux dés. Il s\'arrête sur le trésor si ce total vaut ' + s + ', ni plus ni moins.', mot: '« Équilibrés » veut dire que chaque face a la même chance de sortir.', cas: 'lancers', un: 'le premier dé', deux: 'le second dé', les: 'les deux dés', dernier: 'un dé ne va que jusqu\'à 6', meme: 'du même dé'},
    {F: [6], q: (F, s) => 'On lance un dé rouge et un dé bleu, tous les deux équilibrés et numérotés de 1 à 6, puis on additionne les deux nombres. Quelle est la probabilité de trouver ' + s + ' ?',
     d: s => 'On additionne le nombre du dé rouge et celui du dé bleu. On veut un total de ' + s + '.', mot: '« Équilibrés » veut dire que chaque face a la même chance de sortir.', cas: 'lancers', un: 'le dé rouge', deux: 'le dé bleu', les: 'les deux dés', dernier: 'un dé ne va que jusqu\'à 6', meme: 'du même dé'},
    {F: [4, 5], q: (F, s) => 'Deux boîtes contiennent chacune ' + F + ' cartes, numérotées de 1 à ' + F + '. On tire une carte au hasard dans chaque boîte. Quelle est la probabilité que le total des deux cartes soit ' + s + ' ?',
     d: s => 'On prend une carte dans chaque boîte et on additionne les deux nombres. On veut un total de ' + s + '.', mot: '« Au hasard » veut dire que chaque carte d\'une boîte a la même chance d\'être prise.', cas: 'tirages', un: 'la première boîte', deux: 'la seconde boîte', les: 'les deux boîtes', dernier: 'les cartes s\'arrêtent à ', meme: 'de la même boîte'},
    {F: [4, 5], q: (F, s) => 'Une roue est partagée en ' + F + ' parts égales, numérotées de 1 à ' + F + '. On la fait tourner deux fois et on additionne les deux nombres. Quelle est la probabilité d\'arriver à ' + s + ' ?',
     d: s => 'La roue tourne deux fois et on additionne les deux nombres. On veut un total de ' + s + '.', mot: 'Les parts sont égales : chaque nombre a donc la même chance de sortir.', cas: 'résultats', un: 'le premier tour', deux: 'le second tour', les: 'les deux tours de roue', dernier: 'la roue s\'arrête à ', meme: 'du même tour'}
  ]);
  const F = R.pick(V.F), s = R.pick(totaux[F]), T = F * F, rang = Array.from({length: F}, (_, i) => i + 1);
  const bons = rang.filter(i => s - i >= 1 && s - i <= F).map(i => [i, s - i]), k = bons.length, a = fr(k, T), somme = p => p.join(' + ');
  const demi = bons.filter(p => p[0] <= p[1]), miroir = bons.filter(p => p[0] > p[1]), pair = s % 2 === 0;
  const grille = marque => tableau(marque ? 'Tableau des ' + T + ' totaux. Les cases où on lit ' + s + ' sont marquées' : 'Tableau des ' + T + ' totaux, une ligne par nombre pour ' + V.un + ', une colonne par nombre pour ' + V.deux,
    [['+'].concat(rang.map(String))].concat(rang.map(i => [String(i)].concat(rang.map(j => [String(i + j), marque && i + j === s ? 'ok' : ''])))));
  /* Troisième erreur : le double compté deux fois (total pair), un nombre trop grand accepté, ou le total lui-même mis sur T. */
  const essai = V.cas.slice(0, -1), M = miroir[0];
  const autre = pair ? [fr(k + 1, T), 'Ici, ' + somme([s / 2, s / 2]) + ' a été compté deux fois. Quand les deux nombres sont pareils, les échanger ne change rien : c\'est un seul ' + essai + '.']
    : s > F + 1 ? [fr(s - 1, T), 'Ici, on a compté ' + (s - 1) + ' additions, de ' + somme([1, s - 1]) + ' à ' + somme([s - 1, 1]) + '. Certaines sont impossibles : ' + V.dernier + (V.F[0] === 6 ? '' : F) + '.']
    : [fr(s, T), 'Ici, on a mis le total cherché, ' + s + ', sur ' + T + '. En haut, il faut compter les ' + V.cas + ' qui donnent ' + s + '.'];
  return {
    q: V.q(F, s), a, choix: qcm(a, [fr(demi.length, T), fr(1, 2 * F - 1), autre[0]]),
    aide: [
      V.d(s) + '\n' + V.mot + '\nPlusieurs ' + V.cas + ' donnent ' + s + ' : n\'en oublie aucun. La réponse est une fraction : ces ' + V.cas + '-là, sur tous les ' + V.cas + ' possibles.',
      ['Exemple : deux sachets contiennent chacun 3 jetons, numérotés 1, 2 et 3. On prend un jeton dans chaque sachet. Quelle est la probabilité que le total fasse 4 ?\nOn fait un tableau : une ligne par jeton du premier sachet, une colonne par jeton du second. Cela donne 3 × 3 = 9 cases, qui ont toutes la même chance.\nOn lit 4 dans trois cases : 1 + 3, 2 + 2 et 3 + 1.\nLes cases 1 + 3 et 3 + 1 sont différentes : le 3 ne vient pas du même sachet.\nLa probabilité est 3/9 = 1/3.',
       tableau('Tableau des 9 totaux des deux sachets. Les trois cases où on lit 4 sont marquées', [['+', '1', '2', '3']].concat([1, 2, 3].map(i => [String(i)].concat([1, 2, 3].map(j => [String(i + j), i + j === 4 ? 'ok' : ''])))))],
      ['Voici le même tableau pour ' + V.les + ' : ' + F + ' lignes et ' + F + ' colonnes, donc ' + F + ' × ' + F + ' = ' + T + ' cases.\nDans combien de cases lis-tu ' + s + ' ?', grille(false)],
      ['Les cases où on lit ' + s + ' sont marquées. Compte-les et mets ce nombre sur ' + T + '.' + (pgcd(k, T) > 1 ? '\nPuis simplifie : cherche un nombre qui divise à la fois le haut et le bas.' : ''), grille(true)]
    ],
    expl: lignes(
      'Il y a ' + F + ' × ' + F + ' = ' + T + ' cases dans le tableau, et elles ont toutes la même chance.',
      'On lit ' + s + ' dans ' + k + ' cases : ' + liste(bons.map(somme)) + '.',
      'La probabilité est donc ' + brute(k, T) + '.',
      simplifie(k, T)),
    erreurs: [
      [fr(demi.length, T), 'Ici, on n\'a compté que ' + liste(demi.map(somme)) + '. Mais ' + somme(M) + ' est un autre ' + essai + ' que ' + somme([M[1], M[0]]) + ' : le ' + M[0] + ' ne vient pas ' + V.meme + '.'],
      [fr(1, 2 * F - 1), 'De 2 à ' + 2 * F + ', il y a bien ' + (2 * F - 1) + ' totaux possibles. Mais ils n\'ont pas la même chance : 2 vient seulement de 1 + 1, alors que ' + s + ' vient de plusieurs additions.'],
      autre]
  };
}});

/* Des suites de résultats, une par ligne, les places numérotées au-dessus. t : [[1, 0, 0], …], 1 = rond coloré, 0 = rond vide.
   garde(suite) : faut-il encadrer cette suite ? Au-delà de 6 suites, deux colonnes. */
function suites(alt, t, garde){
  const n = t[0].length, PAS = 26, col = t.length > 6 ? 2 : 1, H = Math.ceil(t.length / col), large = n * PAS + 36, el = [];
  for (let c = 0; c < col; c++) for (let j = 0; j < n; j++) el.push(['texte', [4 + c * large + (j + .5) * PAS, 8], String(j + 1), 'milieu', 'gris']);
  t.forEach((r, i) => {
    const x = 4 + Math.floor(i / H) * large, y = 18 + (i % H) * PAS;
    r.forEach((v, j) => {
      const c = [x + (j + .5) * PAS, y + PAS / 2];
      el.push(['cercle', c, 8, v ? 'plein' : '']);
      if (v) el.push(['point', c, 'ok']);
    });
    if (garde && garde(r)) el.push(['forme', [[x, y + 1], [x + n * PAS, y + 1], [x + n * PAS, y + PAS - 1], [x, y + PAS - 1]], 'ok']);
  });
  return dessin(alt, col * large - 28, 20 + H * PAS, el);
}

/* 65 · Plusieurs fois une chance sur deux : « exactement 2 victoires ». On écrit les places possibles, puis on compte les suites (comme les codes et les paires de la leçon). */
OFF.ajouter(65, {theme: 'proba', saisie: false, lecon: 'alb-06-denombrement', gen(R){
  const [n, k] = R.int(0, 1) ? R.pick([[5, 2], [5, 3]]) : R.pick([[4, 3], [5, 1], [5, 4], [6, 1], [6, 5]]), T = Math.pow(2, n), i = R.int(0, 1);        // n essais, on en veut exactement k
  /* c : les deux résultats possibles, [singulier, pluriel, mot dans une suite]. es, un, au : l'essai. */
  const S = R.pick([
    {q: x => 'Chaque soir, une pièce équilibrée décide qui sort le chien : pile pour Nora, face pour Karim. Quelle est la probabilité de compter exactement ' + x + ' sur ' + n + ' soirs ?',
     c: [['sortie pour Nora', 'sorties pour Nora', 'Nora'], ['sortie pour Karim', 'sorties pour Karim', 'Karim']], d: 'La pièce décide pendant ' + n + ' soirs : une chance sur deux pour Nora, une chance sur deux pour Karim.', es: 'soirs', un: 'un soir', au: 'au soir'},
    {q: x => 'Un quiz contient ' + n + ' questions « vrai ou faux ». Rayan répond à toutes au hasard. Quelle est la probabilité qu\'il ait exactement ' + x + ' ?',
     c: [['bonne réponse', 'bonnes réponses', 'bonne'], ['mauvaise réponse', 'mauvaises réponses', 'mauvaise']], d: 'Rayan répond au hasard : une chance sur deux à chaque question.', es: 'questions', un: 'une question', au: 'à la question'},
    {q: x => ({4: 'Quatre', 5: 'Cinq', 6: 'Six'})[n] + ' bébés naissent le même jour dans une maternité. Chacun a autant de chances d\'être une fille qu\'un garçon, sans lien avec les autres. Quelle est la probabilité qu\'il y ait exactement ' + x + ' ?',
     c: [['fille', 'filles', 'fille'], ['garçon', 'garçons', 'garçon']], d: 'Il y a ' + n + ' naissances : une chance sur deux pour une fille à chaque fois.', es: 'naissances', un: 'une naissance', au: 'à la naissance'},
    {q: x => 'Les Rouges et les Verts ont le même niveau : à chaque match, une chance sur deux pour chaque équipe, et jamais de match nul. Ils jouent ' + n + ' matchs. Quelle est la probabilité que les Rouges aient exactement ' + x + ' ?',
     c: [['victoire', 'victoires', 'gagné'], ['défaite', 'défaites', 'perdu']], d: 'Les Rouges jouent ' + n + ' matchs, avec une chance sur deux de gagner à chaque fois.', es: 'matchs', un: 'un match', au: 'au match'}
  ]);
  /* X : ce que demande l'énoncé. P : le résultat le plus rare des deux, celui qu'on place (r fois) ; V : l'autre. */
  const X = S.c[i], Y = S.c[1 - i], r = Math.min(k, n - k), P = r === k ? X : Y, V = r === k ? Y : X, dit = (x, m) => pl(m, x[0], x[1]);
  const places = [];
  for (let u = 1; u <= n; u++) if (r === 1) places.push([u]); else for (let v = u + 1; v <= n; v++) places.push([u, v]);
  const m = places.length, a = fr(m, T), rang = Array.from({length: n}, (_, j) => j + 1), suite = p => rang.map(j => p.includes(j) ? 1 : 0), mots = p => suite(p).map(z => (z ? P : V)[2]).join(', ');
  const deux = Array(n).fill('2').join(' × ') + ' = ' + T, change = r === k ? '' : 'Avoir ' + dit(X, k) + ', c\'est avoir ' + dit(Y, r) + '.';
  const couples = t => t.map(p => p.join(' et ')).join(', '), unA = liste(rang.map(String)).replace(' et ', ' ou ');
  const legende = 'Rond coloré : ' + P[2] + '. Rond vide : ' + V[2] + '.';
  return {
    q: S.q(dit(X, k)), a, choix: qcm(a, [fr(1, T), fr(1, Math.pow(2, k)), fr(k, n)]),
    aide: [
      S.d + ' On veut ' + dit(X, k) + ' et ' + dit(Y, n - k) + ', dans n\'importe quel ordre.\nUne « suite », ce sont les ' + n + ' résultats dans l\'ordre. Par exemple : ' + mots(r === 1 ? [3] : [2, 4]) + '.\nÀ la fin, tu auras une fraction : les suites qui conviennent, sur toutes les suites.',
      ['Exemple : Zoé joue 3 parties contre un ami du même niveau, avec une chance sur deux de gagner à chaque fois. Quelle est la probabilité qu\'elle en gagne exactement 1 ?\nChaque partie est gagnée ou perdue. Pour 3 parties, cela fait 2 × 2 × 2 = 8 suites, qui ont toutes la même chance.\nRond coloré : gagnée. Rond vide : perdue. La partie gagnée est la 1re, la 2e ou la 3e, donc 3 suites conviennent.\nLa probabilité est 3/8. Ce n\'est pas 1/3 : on compte des suites, pas des parties.',
       suites('Les 8 suites de 3 parties. Les trois suites avec une seule partie gagnée sont encadrées', [[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]], z => z[0] + z[1] + z[2] === 1)],
      [n + ' ' + S.es + ', 2 résultats possibles à chaque fois : ' + deux + ' suites.\n' + lignes((change ? change + ' ' : '') + legende,
        r === 1 ? 'Sur le dessin, le rond coloré est ' + S.au + ' 1. À quelles autres places peut-il être ?'
          : 'Les 2 ronds colorés peuvent être aux places ' + couples(places.filter(p => p[0] === 1)) + ' : c\'est le dessin.\nContinue la liste avec 2 et 3, 2 et 4… Combien de suites trouves-tu en tout ?'),
       suites(legende + ' Suites où un rond coloré est à la place 1', places.filter(p => p[0] === 1).map(suite))],
      [r === 1 ? 'Le rond coloré peut être à chaque place : voici toutes les suites qui conviennent.\nCompte-les et mets ce nombre sur ' + T + '.' + (pgcd(m, T) > 1 ? ' Puis simplifie la fraction.' : '')
        : 'La liste complète est dessinée. Premier rond coloré à la place 1 : 4 suites. À la place 2 : 3 suites. À la place 3 : 2 suites. À la place 4 : 1 suite.\nIl reste à additionner, à mettre le total sur ' + T + ', puis à simplifier.',
       suites(legende + ' Toutes les suites qui conviennent', places.map(suite))]
    ],
    expl: lignes(
      n + ' ' + S.es + ', 2 résultats possibles à chaque fois : ' + deux + ' suites, qui ont toutes la même chance.',
      change,
      r === 1 ? 'Une suite qui convient a ' + dit(P, 1) + ', ' + S.au + ' ' + unA + '. Cela fait ' + m + ' suites.'
        : 'Les 2 ' + P[1] + ' peuvent être aux ' + S.es + ' ' + couples(places) + '. Cela fait 4 + 3 + 2 + 1 = ' + m + ' suites.',
      m + ' suites sur ' + T + ' : la probabilité est ' + brute(m, T) + '.',
      simplifie(m, T)),
    erreurs: [
      [fr(1, T), 'C\'est la probabilité d\'une seule suite, par exemple ' + mots(places[0]) + '. D\'autres suites conviennent aussi : compte-les toutes.'],
      [fr(1, Math.pow(2, k)), k === 1 ? 'C\'est la probabilité pour ' + S.un + ' seulement. Ici, il y en a ' + n + ', et on veut aussi ' + dit(Y, n - k) + '.'
        : 'C\'est ' + Array(k).fill('1/2').join(' × ') + ' : on n\'a regardé que ' + k + ' ' + S.es + ' sur ' + n + '. ' + (n - k > 1 ? 'Les ' + (n - k) + ' autres comptent' : 'L\'autre compte') + ' aussi, et plusieurs ordres sont possibles.'],
      [fr(k, n), 'C\'est ' + dit(X, k) + ' sur ' + n + ' ' + S.es + '. Mais on compte des suites de ' + n + ' résultats : celles qui conviennent, sur toutes les suites possibles.']]
  };
}});

/* Des points reliés deux par deux : chaque trait est une paire. noms[0] est la cible, en haut ; marque : ses traits en couleur. */
function toile(alt, noms, marque){
  const n = noms.length, r = n < 5 ? 52 : 84, cx = 150, cy = r + 22, el = [];
  const pt = (i, d) => { const t = 2 * Math.PI * i / n - Math.PI / 2; return [cx + (r + d) * Math.cos(t), cy + (r + d) * Math.sin(t)]; };
  for (let i = marque ? 1 : 0; i < n; i++) for (let j = i + 1; j < n; j++) el.push(['ligne', [pt(i, 0), pt(j, 0)], 'gris']);
  if (marque) for (let j = 1; j < n; j++) el.push(['ligne', [pt(0, 0), pt(j, 0)], 'ok']);
  noms.forEach((m, i) => {
    const c = pt(i, 13), x = c[0] - cx;
    el.push(['point', pt(i, 0), i ? '' : 'ok']);
    if (m) el.push(['texte', [c[0] + (Math.abs(x) < 8 ? 0 : x > 0 ? -5 : 5), c[1]], m, Math.abs(x) < 8 ? 'milieu' : x > 0 ? 'debut' : 'fin', i ? '' : 'ok']);
  });
  return dessin(alt, 300, Math.max.apply(null, noms.map((_, i) => pt(i, 13)[1])) + 9, el);
}

/* 71 · On en tire deux parmi plusieurs : probabilité que l'un d'eux, choisi d'avance, soit tiré. On compte les paires. */
OFF.ajouter(71, {theme: 'proba', saisie: false, lecon: 'alb-06-denombrement', gen(R){
  const amis = R.shuffle(['Nora', 'Karim', 'Lina', 'Malo', 'Sarah', 'Rayan', 'Jade']).slice(0, R.int(6, 7)), N = R.int(7, 10), qui = R.pick(amis);
  /* les : ce qu'on tire ; un : un exemplaire ; c : la cible ; noms : étiquettes du dessin, cible d'abord ; d : première phrase de l'aide. */
  const sans = nom => [nom].concat(Array(N - 1).fill(''));
  const S = R.pick([
    {n: amis.length, q: liste(amis) + ' tirent au sort les 2 personnes qui feront la vaisselle. Toutes les paires ont la même chance. Quelle est la probabilité que ' + qui + ' fasse la vaisselle ?',
     c: qui, noms: [qui].concat(amis.filter(x => x !== qui)), les: 'personnes', un: 'une seule personne', chacune: 'chacune', avec: 'n\'importe qui d\'autre', d: 'On tire 2 personnes'},
    {n: N, q: 'Une équipe compte ' + N + ' joueuses, dont la capitaine. On tire au sort 2 joueuses pour ranger le matériel, et toutes les paires ont la même chance. Quelle est la probabilité que la capitaine doive ranger ?',
     c: 'la capitaine', noms: sans('capitaine'), les: 'joueuses', un: 'une seule joueuse', chacune: 'chacune', avec: 'n\'importe quelle autre', autre: 'une autre', d: 'On tire 2 joueuses'},
    {n: N, q: 'Une playlist contient ' + N + ' chansons, dont ta préférée. L\'application en lance 2 au hasard, sans passer deux fois la même. Quelle est la probabilité que ta préférée passe ?',
     c: 'ta préférée', noms: sans('ta préférée'), les: 'chansons', un: 'une seule chanson', chacune: 'chacune', avec: 'n\'importe quelle autre', autre: 'une autre', d: 'L\'application lance 2 chansons'},
    {n: N, q: 'Sur ' + N + ' téléphones, un seul a l\'écran cassé. On en prend 2 d\'un coup, au hasard. Quelle est la probabilité que le téléphone cassé soit pris ?',
     c: 'le téléphone cassé', noms: sans('cassé'), les: 'téléphones', un: 'un seul téléphone', chacune: 'chacun', avec: 'n\'importe quel autre', autre: 'un autre', d: 'On prend 2 téléphones'}
  ]);
  const n = S.n, m = n * (n - 1) / 2, k = n - 1, a = fr(2, n), C = maj(S.c), deux = S.noms[1] ? S.c + '-' + S.noms[1] : '';
  const calcul = n + ' × ' + k + ' = ' + n * k;
  return {
    q: S.q, a, choix: qcm(a, [fr(1, m), fr(1, n), fr(1, 2)]),
    aide: [
      S.d + ' sur ' + n + '. On veut que ' + S.c + ' en fasse partie, avec ' + S.avec + '.\nLes 2 forment une « paire ». L\'ordre ne compte pas : ' + (deux ? deux + ' et ' + S.noms[1] + '-' + S.c : S.c + ' puis ' + S.autre + ', ou ' + S.autre + ' puis ' + S.c) + ', c\'est la même paire.\nOn cherche une fraction : les paires avec ' + S.c + ', sur toutes les paires.',
      ['Exemple : Léo, Mia et Sam tirent au sort les 2 personnes qui font les courses. Quelle est la probabilité que Léo fasse les courses ?\nOn écrit toutes les paires : Léo-Mia, Léo-Sam et Mia-Sam. Il y en a 3.\nOn les compte aussi par un calcul. Les 3 personnes vont chacune avec les 2 autres : 3 × 2 = 6. Mais Léo-Mia et Mia-Léo, c\'est la même paire, comptée deux fois : 6 ÷ 2 = 3.\nLéo est dans 2 paires sur 3. La probabilité est 2/3.\nOn retrouve ce résultat sans compter les paires : 2 personnes sur 3 font les courses, et chacune a la même chance.',
       toile('Trois points reliés deux par deux : Léo, Mia et Sam. Les 2 traits qui partent de Léo sont en couleur', ['Léo', 'Mia', 'Sam'], true)],
      ['Relie les ' + n + ' ' + S.les + ' deux par deux : chaque trait est une paire.\nDe chaque point partent ' + k + ' traits : ' + calcul + '. Mais un trait a deux bouts, donc il est compté deux fois : ' + n * k + ' ÷ 2 = ' + m + ' paires.\nCombien de ces paires contiennent ' + S.c + ' ?', toile(n + ' points reliés deux par deux : ' + m + ' traits', S.noms, false)],
      [C + ' forme une paire avec ' + S.chacune + ' des ' + k + ' autres : ce sont les traits en couleur.\nCela fait ' + k + ' paires sur ' + m + '. Écris la fraction, puis simplifie-la.', toile(n + ' points reliés deux par deux. Les ' + k + ' traits qui partent du point « ' + S.noms[0] + ' » sont en couleur', S.noms, true)]
    ],
    expl: lignes(
      n + ' ' + S.les + ', et ' + k + ' paires possibles pour ' + S.chacune + ' : ' + calcul + '. Chaque paire est comptée deux fois, donc il y a ' + n * k + ' ÷ 2 = ' + m + ' paires.',
      C + ' est dans ' + k + ' paires, une avec ' + S.chacune + ' des ' + k + ' autres.',
      'La probabilité est ' + brute(k, m) + '. ' + simplifie(k, m),
      'Plus court : 2 ' + S.les + ' sur ' + n + ' sont dans la paire, avec la même chance pour ' + S.chacune + '. On retrouve ' + frEgal(2, n) + '.'),
    erreurs: [
      [fr(1, m), 'C\'est la probabilité de tirer une paire décidée d\'avance' + (deux ? ', par exemple ' + deux : '') + '. Mais ' + S.c + ' est dans plusieurs paires : compte-les toutes.'],
      [fr(1, n), 'Ce serait la réponse si on tirait ' + S.un + '. Ici, on en tire 2.'],
      [fr(1, 2), 'Être dans la paire ou non, cela fait deux possibilités. Mais elles n\'ont pas la même chance : la plupart des paires se font sans ' + S.c + '.']]
  };
}});

/* 72 · On choisit un contenant au hasard, puis un objet dedans : deux chemins à additionner. Contenants de même taille, ou l'un double de l'autre. */
OFF.ajouter(72, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  let N1, N2, r1, r2, h1, h2;                        // N : combien d'objets ; r : combien de bons ; h : le haut de chaque chemin, sur 2 × grand. Jamais 3/8, le résultat de l'exemple
  const pareil = R.int(1, 3) > 1;
  do {
    N1 = pareil ? R.pick([4, 5, 6, 8, 10]) : R.pick([3, 4, 5]); N2 = pareil ? N1 : 2 * N1;
    r1 = R.int(1, N1 - 1); r2 = R.int(1, N2 - 1); h1 = r1 * N2 / N1; h2 = r2;
  } while (h1 === h2 || h1 + h2 === N2 || 4 * (h1 + h2) === 3 * N2 || (N1 === 5 && N2 === 5 && r1 + r2 === 6) ||
           !differentes([[h1 + h2, 2 * N2], pareil ? [r1 + r2, N1 * N2] : [r1 + r2, N1 + N2], [Math.max(h1, h2), 2 * N2], [1, 2]]));
  if (R.int(0, 1)){ [N1, N2, r1, r2, h1, h2] = [N2, N1, r2, r1, h2, h1]; }
  const B = 2 * Math.max(N1, N2), a = fr(h1 + h2, B);
  /* c1, c2 : les contenants ; bon, autre : [au singulier, au pluriel, mot de l'arbre] ; vers : « un chocolat noir ». */
  const S = R.pick([
    {c1: 'la boîte ronde', c2: 'la boîte carrée', m1: 'ronde', m2: 'carrée', bon: ['chocolat noir', 'chocolats noirs', 'noir'], autre: ['chocolat au lait', 'chocolats au lait', 'lait'], vers: 'un chocolat noir', un: 'une boîte', tout: 'les deux boîtes', moins: 'la moins remplie',
     q: (x, y) => 'La boîte ronde contient ' + x + '. La boîte carrée contient ' + y + '. On choisit une boîte à pile ou face, puis on y prend un chocolat sans regarder. Quelle est la probabilité de tomber sur un chocolat noir ?', d: 'Il y a deux étapes : d\'abord une boîte, ensuite un chocolat dans cette boîte.', prov: 'qu\'il vienne'},
    {c1: 'le sac rouge', c2: 'le sac vert', m1: 'rouge', m2: 'vert', bon: ['jeton gagnant', 'jetons gagnants', 'gagnant'], autre: ['jeton perdant', 'jetons perdants', 'perdant'], vers: 'un jeton gagnant', un: 'un sac', tout: 'les deux sacs', moins: 'le moins rempli',
     q: (x, y) => 'À une fête, le sac rouge contient ' + x + ', et le sac vert ' + y + '. On désigne un sac au hasard, avec une chance sur deux pour chacun. On y pioche ensuite un jeton. Quelle est la probabilité de gagner ?', d: 'Il y a deux étapes : d\'abord un sac, ensuite un jeton dans ce sac.', prov: 'qu\'il vienne'},
    {c1: 'le tiroir du haut', c2: 'le tiroir du bas', m1: 'haut', m2: 'bas', bon: ['chaussette blanche', 'chaussettes blanches', 'blanche'], autre: ['chaussette grise', 'chaussettes grises', 'grise'], vers: 'une chaussette blanche', un: 'un tiroir', tout: 'les deux tiroirs', moins: 'le moins rempli',
     q: (x, y) => 'Le tiroir du haut contient ' + x + '. Celui du bas contient ' + y + '. Dans le noir, on ouvre l\'un des deux tiroirs au hasard (une chance sur deux pour chacun) et on prend une chaussette. Quelle est la probabilité de sortir une chaussette blanche ?', d: 'Il y a deux étapes : d\'abord un tiroir, ensuite une chaussette dans ce tiroir.', prov: 'qu\'elle vienne'}
  ]);
  const de = x => x.replace(/^le /, 'du ').replace(/^la /, 'de la '), contenu = (r, N) => pl(r, S.bon[0], S.bon[1]) + ' et ' + pl(N - r, S.autre[0], S.autre[1]);
  const chemin = (r, N) => '1/2 × ' + brute(r, N) + ' = ' + brute(r, 2 * N), bas = (r, N, hh) => 2 * N === B ? '' : brute(r, 2 * N) + ' = ' + brute(hh, B);
  const egaliser = bas(r1, N1, h1) || bas(r2, N2, h2), G = h1 > h2 ? [S.c1, r1, N1, S.c2] : [S.c2, r2, N2, S.c1];      // G : le chemin le plus probable, puis l'autre contenant
  const arbre2 = (alt, m1, m2) => arbre(alt, [
    {n: S.m1, p: '1/2', m: m1 ? 'ok' : '', suite: [{n: S.bon[2], p: brute(r1, N1), m: m1 ? 'ok' : ''}, {n: S.autre[2], p: brute(N1 - r1, N1), m: ''}]},
    {n: S.m2, p: '1/2', m: m2 ? 'ok' : '', suite: [{n: S.bon[2], p: brute(r2, N2), m: m2 ? 'ok' : ''}, {n: S.autre[2], p: brute(N2 - r2, N2), m: ''}]}]);
  return {
    q: S.q(contenu(r1, N1), contenu(r2, N2)), a, choix: qcm(a, [pareil ? fr(r1 + r2, N1 * N2) : fr(r1 + r2, N1 + N2), fr(Math.max(h1, h2), B), fr(1, 2)]),
    aide: [
      S.d + '\nOn veut ' + S.vers + ', ' + S.prov + ' ' + de(S.c1) + ' ou ' + de(S.c2) + ' : deux chemins mènent au bon résultat.\nTu vas trouver une fraction entre 0 et 1, comme pour toute probabilité.',
      ['Exemple : un petit bocal contient 1 bonbon à la fraise et 1 au citron. Un grand bocal contient 1 bonbon à la fraise et 3 au citron. On choisit un bocal à pile ou face, puis on y prend un bonbon. Quelle est la probabilité qu\'il soit à la fraise ?\nImagine 8 essais : 4 dans chaque bocal.\nPetit bocal : la fraise sort 1 fois sur 2, donc dans 2 de ces 4 essais. En fractions : 1/2 × 1/2 = 1/4 = 2/8.\nGrand bocal : la fraise sort 1 fois sur 4, donc dans 1 de ces 4 essais. En fractions : 1/2 × 1/4 = 1/8.\nOn additionne les deux chemins : 2/8 + 1/8 = 3/8.\nTout mélanger (2 fraises sur 6 bonbons) serait faux : on pioche dans un seul bocal.',
       arbre('Le petit bocal ou le grand, puis fraise ou citron. Les deux chemins qui mènent à la fraise sont suivis', [
         {n: 'petit', p: '1/2', m: 'ok', suite: [{n: 'fraise', p: '1/2', m: 'ok'}, {n: 'citron', p: '1/2', m: ''}]},
         {n: 'grand', p: '1/2', m: 'ok', suite: [{n: 'fraise', p: '1/4', m: 'ok'}, {n: 'citron', p: '3/4', m: ''}]}])],
      ['Premier chemin : ' + S.c1 + ' (1/2), puis ' + S.vers + ' (' + r1 + ' sur ' + N1 + ').\nOn multiplie : ' + chemin(r1, N1) + '.' + (pgcd(r1, 2 * N1) > 1 ? ' Garde cette fraction sans la simplifier.' : '') + '\nQuel est l\'autre chemin vers ' + S.vers + ' ? Quelle est sa probabilité ?', arbre2('Arbre des deux étapes, premier chemin suivi : ' + S.c1 + ', puis ' + S.vers, true, false)],
      ['Second chemin : ' + S.c2 + ' (1/2), puis ' + S.vers + ' (' + r2 + ' sur ' + N2 + ').\nSa probabilité : ' + chemin(r2, N2) + '.' + (egaliser ? ' Pour additionner, il faut le même bas' + (bas(r1, N1, h1) ? '. Premier chemin : ' : ' : ') + egaliser + '.' : '') + '\nAdditionne maintenant ' + brute(h1, B) + ' et ' + brute(h2, B) + (pgcd(h1 + h2, B) > 1 ? ', puis simplifie.' : '.'), arbre2('Arbre des deux étapes, les deux chemins vers ' + S.vers + ' suivis', true, true)]
    ],
    expl: lignes(
      'Deux chemins mènent à ' + S.vers + '.',
      'Par ' + S.c1 + ' : ' + chemin(r1, N1) + '. Par ' + S.c2 + ' : ' + chemin(r2, N2) + '.',
      egaliser ? 'On met le même bas : ' + egaliser + '.' : '',
      'On additionne : ' + brute(h1, B) + ' + ' + brute(h2, B) + ' = ' + brute(h1 + h2, B) + '.',
      simplifie(h1 + h2, B)),
    erreurs: [
      pareil ? [fr(r1 + r2, N1 * N2), 'Avec ' + brute(r1, N1) + ' et ' + brute(r2, N2) + ', on a additionné les hauts (' + r1 + ' + ' + r2 + ') et multiplié les bas (' + N1 + ' × ' + N2 + ') : ' + frEgal(r1 + r2, N1 * N2) + '. Compte plutôt ' + S.un.replace(/^une? /, 'chaque ') + ' à part : on y pioche une fois sur deux.']
        : [fr(r1 + r2, N1 + N2), 'Ici, on a mélangé ' + S.tout + ' : ' + (r1 + r2) + ' ' + S.bon[1] + ' sur ' + (N1 + N2) + (pgcd(r1 + r2, N1 + N2) > 1 ? ', donc ' + fr(r1 + r2, N1 + N2) : '') + '. Mais on ne choisit qu\'' + S.un + ', et ' + S.moins + ' a autant de chances que l\'autre.'],
      [fr(Math.max(h1, h2), B), 'C\'est seulement le cas ' + de(G[0]) + ' : ' + frEgal(G[1], 2 * G[2]) + '. Il manque le cas ' + de(G[3]) + '.'],
      [fr(1, 2), 'C\'est la probabilité de choisir ' + S.un + '. Il faut encore regarder combien de ' + S.bon[1] + ' il y a dedans.']]
  };
}});

/* 73 · Trois essais indépendants, au moins une réussite : on compte le contraire, « jamais », puis on l'enlève de 1. Pas « l'inverse » : celui de 2/3 est 3/2. */
OFF.ajouter(73, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  const [m, g] = R.pick([[5, 1], [5, 2], [6, 1], [10, 1], [10, 3]]), p = m - g, T = m * m * m, J = p * p * p, face = R.int(1, 6);        // à chaque essai : g chances sur m ; J sur T : jamais
  /* es, e, un : les essais ; q : l'énoncé ; d, veut : l'aide 1 ; rate : un essai raté ; non, oui : « ne jamais gagner », « gagner au moins une fois ». */
  const de6 = {q: 'On lance 3 fois un dé équilibré, numéroté de 1 à 6. Quelle est la probabilité que le ' + face + ' sorte au moins une fois ?',
    d: 'On lance le dé 3 fois et on espère voir un ' + face + '.', veut: '« Au moins une fois » veut dire 1 fois, 2 fois ou 3 fois', es: 'lancers', e: 'lancer', un: 'un seul lancer', rate: 'Pour un lancer, 5 faces sur 6 ne sont pas un ' + face, non: 'ne jamais voir de ' + face, oui: 'voir au moins un ' + face, tout: 'où on a 3 fois un ' + face};
  const S = m === 6 ? de6 : R.pick([
    {q: 'Une roue de loterie a ' + m + ' parts égales, dont ' + g + ' ' + (g > 1 ? 'gagnantes' : 'gagnante') + '. On la fait tourner 3 fois. Quelle est la probabilité de gagner au moins une fois ?',
     d: 'La roue tourne 3 fois et on espère gagner.', veut: '« Au moins une fois » veut dire 1 fois, 2 fois ou 3 fois', es: 'tours', e: 'tour', un: 'un seul tour', rate: 'Pour un tour, ' + p + ' parts sur ' + m + ' sont perdantes', non: 'ne jamais gagner', oui: 'gagner au moins une fois', tout: 'où on gagne les 3 fois'},
    {q: 'Une marque glisse un cadeau dans ' + g + ' boîte' + (g > 1 ? 's' : '') + ' de céréales sur ' + m + ', au hasard. Nora achète 3 boîtes, chacune dans un magasin différent. Quelle est la probabilité qu\'elle trouve au moins un cadeau ?',
     d: 'Nora ouvre 3 boîtes et espère un cadeau.', veut: '« Au moins un cadeau » veut dire 1, 2 ou 3 cadeaux', es: 'boîtes', e: 'boîte', un: 'une seule boîte', rate: 'Pour une boîte, ' + p + ' chances sur ' + m + ' de ne rien trouver', non: 'ne trouver aucun cadeau', oui: 'trouver au moins un cadeau', tout: 'où les 3 boîtes ont un cadeau'},
    {q: 'Jade tire 3 flèches. À chaque tir, elle touche le centre avec une probabilité de ' + g + '/' + m + ', quel que soit le résultat des tirs d\'avant. Quelle est la probabilité qu\'elle touche le centre au moins une fois ?',
     d: 'Jade tire 3 flèches et vise le centre.', veut: '« Au moins une fois » veut dire 1 fois, 2 fois ou 3 fois', es: 'tirs', e: 'tir', un: 'un seul tir', rate: 'Pour un tir, ' + p + ' chances sur ' + m + ' de rater le centre', non: 'ne jamais toucher le centre', oui: 'toucher le centre au moins une fois', tout: 'où les 3 flèches touchent le centre'}
  ]);
  const pr = brute(p, m), produit = pr + ' × ' + pr + ' × ' + pr, a = brute(T - J, T), trop = Math.ceil(m / g), somme = 3 * g < m;       // trop : à partir de combien d'essais l'addition donne au moins 1
  const barre = reponse => barres(maj(S.non) + ' : ' + brute(J, T) + '. ' + (reponse ? maj(S.oui) + ' : ' + a : 'Le reste de la barre est ce qu\'on cherche'),
    [['En tout : ' + brute(T, T), [[J, brute(J, T), 'gris'], [T - J, reponse ? a : '?', 'ok']]]]);
  return {
    q: S.q, a, choix: qcm(a, [brute(J, T), somme ? fr(3 * g, m) : fr(g, m), brute(T - g * g * g, T)]), fig: barre(true),
    aide: [
      S.d + '\n' + S.veut + ' : tout convient, sauf zéro.\nAttends-toi à une fraction avec un grand nombre en bas.',
      ['Exemple : une roue a 3 parts égales, dont 1 gagnante. On la fait tourner 2 fois. Quelle est la probabilité de gagner au moins une fois ?\nOn compte le contraire : ne jamais gagner. À chaque tour, 2 parts sur 3 sont perdantes, donc 2/3 × 2/3 = 4/9.\nTous les cas ensemble font 9/9. Le reste convient : 9/9 − 4/9 = 5/9.\nLe tableau montre les 9 cas : un tour en ligne, l\'autre en colonne, et le nombre de gains dans la case. On lit 4 fois 0, et 5 fois 1 ou 2.\nOn n\'additionne pas 1/3 et 1/3 : le cas où on gagne les 2 fois serait compté deux fois.',
       tableau('Les 9 cas pour deux tours de roue, avec le nombre de gains. Les 5 cases avec au moins un gain sont marquées', [['', 'perdu', 'perdu', 'gagné'], ['perdu', '0', '0', ['1', 'ok']], ['perdu', '0', '0', ['1', 'ok']], ['gagné', ['1', 'ok'], ['1', 'ok'], ['2', 'ok']]])],
      ['Commence par le contraire : ' + S.non + '.\n' + S.rate + ' : la probabilité est ' + pr + '.\nPour 3 ' + S.es + ', on multiplie : ' + produit + '.\nEn haut, combien font ' + p + ' × ' + p + ' × ' + p + ' ? En bas, combien font ' + m + ' × ' + m + ' × ' + m + ' ?', cases('Trois ' + S.es + ', avec ' + pr + ' à chaque fois', [[pr, '1'], [pr, '2'], [pr, '3']].map(x => [x[0], S.e + ' ' + x[1]]), '×')],
      [produit + ' = ' + brute(J, T) + ' : c\'est la probabilité de ' + S.non + '.\nTous les cas ensemble font ' + brute(T, T) + ', et tout le reste convient.\nDernier calcul : enlève ' + brute(J, T) + ' de ' + brute(T, T) + '.', barre(false)]
    ],
    expl: lignes(
      'On calcule d\'abord le contraire : ' + S.non + '.',
      produit + ' = ' + brute(J, T) + '.',
      'On l\'enlève du total : ' + brute(T, T) + ' − ' + brute(J, T) + ' = ' + a + '.',
      'La probabilité de ' + S.oui + ' est ' + a + '.'),
    erreurs: [
      [brute(J, T), 'C\'est la probabilité de ' + S.non + '. On te demande le contraire.'],
      somme ? [fr(3 * g, m), 'C\'est ' + brute(g, m) + ' + ' + brute(g, m) + ' + ' + brute(g, m) + '. Cette addition ne marche pas : avec ' + trop + ' ' + S.es + ', elle donnerait ' + (trop * g === m ? '1, comme si la réussite était certaine.' : brute(trop * g, m) + ', plus que 1. C\'est impossible.') + ' Passe par le contraire : ' + S.non + '.']
        : [fr(g, m), 'C\'est la probabilité pour ' + S.un + '. Ici, il y en a 3, donc la probabilité est plus grande. Passe par le contraire : ' + S.non + '.'],
      [brute(T - g * g * g, T), 'Ici, on a enlevé le cas ' + S.tout + '. Il faut enlever le contraire : ' + S.non + '.']]
  };
}});

/* Des objets et leurs deux côtés, une sorte par ligne. t : [[combien, légende, [1, 0]], …], 1 = le côté cherché (rond coloré, ou croix sur un papier).
   garde : les objets qui ont ce côté deux fois sont entourés. */
function deuxCotes(alt, t, garde, papier){
  const el = [], carre = (x, y, l, ht, m) => ['forme', [[x, y], [x + l, y], [x + l, y + ht], [x, y + ht]], m];
  t.forEach((g, i) => {
    const y = i * 62, deux = g[2][0] && g[2][1], zero = !g[2][0] && !g[2][1];
    el.push(['texte', [2, y + 9], g[1], 'debut', zero ? 'gris' : '']);
    for (let k = 0; k < g[0]; k++){
      const x = 2 + k * 74;
      el.push(carre(x, y + 20, 64, 34, garde && deux ? 'ok' : zero ? 'tirets' : 'gris'));
      g[2].forEach((v, j) => {
        const c = [x + 18 + 28 * j, y + 37];
        el.push(papier ? carre(c[0] - 9, c[1] - 9, 18, 18, '') : ['cercle', c, 9, v ? 'plein' : zero ? 'gris' : '']);
        if (v && papier) el.push(['ligne', [[c[0] - 5, c[1] - 5], [c[0] + 5, c[1] + 5]], 'ok'], ['ligne', [[c[0] + 5, c[1] - 5], [c[0] - 5, c[1] + 5]], 'ok']);
        else if (v) el.push(['point', c, 'ok']);
      });
    }
  });
  return dessin(alt, 300, t.length * 62 - 4, el);
}

/* 78 · Objets à deux côtés : on voit le côté cherché, y en a-t-il un autre derrière ? Le piège : compter les objets au lieu des côtés. */
OFF.ajouter(78, {theme: 'proba', saisie: false, lecon: LECON, gen(R){
  const [a, b] = R.pick([[2, 1], [1, 3], [2, 3], [3, 1], [3, 2], [1, 4], [3, 4]]), c = R.int(1, Math.min(3, 8 - a - b));      // deux bons côtés, un seul, aucun
  const V = 2 * a + b, rep = fr(2 * a, V), k = pgcd(2 * a, V);
  /* deux, seul, zero : les trois sortes, au singulier et au pluriel (autre : la deuxième, dans l'énoncé) ; cote : ce qu'on compte ; un, o : l'objet ;
     vu : ce qu'on voit ; bons : les objets entourés, au singulier et au pluriel ; q : l'énoncé, avec les trois nombres déjà écrits. */
  const S = R.pick([
    {deux: ['jeton doré des deux côtés', 'jetons dorés des deux côtés'], seul: ['jeton doré d\'un seul côté', 'jetons dorés d\'un seul côté'], zero: ['jeton noir des deux côtés', 'jetons noirs des deux côtés'], autre: ['jeton doré d\'un côté et noir de l\'autre', 'jetons dorés d\'un côté et noirs de l\'autre'],
     cote: ['côté doré', 'côtés dorés'], un: 'un ', o: ['jeton', 'jetons'], bons: ['du jeton entouré', 'des jetons entourés'], vu: 'du doré', c: 'encore doré', ont: 'qui ont du doré',
     q: t => 'Un sac contient ' + t + '. On sort un jeton au hasard et on le lance en l\'air. Il retombe sur la table : on voit un côté doré. Quelle est la probabilité que le côté caché soit doré aussi ?', d: 'On voit un côté doré, et on se demande si le côté caché est doré aussi.'},
    {deux: ['crêpe brûlée des deux côtés', 'crêpes brûlées des deux côtés'], seul: ['crêpe brûlée d\'un seul côté', 'crêpes brûlées d\'un seul côté'], zero: ['crêpe sans côté brûlé', 'crêpes sans côté brûlé'], autre: ['crêpe brûlée d\'un seul côté', 'crêpes brûlées d\'un seul côté'],
     cote: ['côté brûlé', 'côtés brûlés'], un: 'une ', o: ['crêpe', 'crêpes'], bons: ['de la crêpe entourée', 'des crêpes entourées'], vu: 'du brûlé', c: 'encore brûlé', ont: 'qui ont du brûlé',
     q: t => 'Dans un plat, il y a ' + t + '. On en sert une, prise au hasard et posée au hasard sur un côté ou sur l\'autre. Le dessus est brûlé. Quelle est la probabilité que le dessous soit brûlé aussi ?', d: 'Le dessus de la crêpe est brûlé, et on se demande si le dessous l\'est aussi.'},
    {deux: ['pièce avec face des deux côtés', 'pièces avec face des deux côtés'], seul: ['pièce avec face d\'un seul côté', 'pièces avec face d\'un seul côté'], zero: ['pièce avec pile des deux côtés', 'pièces avec pile des deux côtés'], autre: ['pièce normale (pile d\'un côté, face de l\'autre)', 'pièces normales (pile d\'un côté, face de l\'autre)'],
     cote: ['côté face', 'côtés face'], un: 'une ', o: ['pièce', 'pièces'], bons: ['de la pièce entourée', 'des pièces entourées'], vu: 'face', c: 'encore face', ont: 'qui ont au moins un côté face',
     q: t => 'Un magicien a dans sa poche ' + t + '. Il en sort une au hasard et la lance : elle tombe sur face. Quelle est la probabilité que le côté caché soit face aussi ?', d: 'La pièce est tombée sur face, et on se demande si le côté caché est face aussi.'}
  ]);
  const dit = (n, m) => pl(n, m[0], m[1]), A = dit(a, S.deux), B = dit(b, S.seul);
  const doubles = a > 1 ? a + ' × 2 = ' + (2 * a) : '2';
  const fig = garde => deuxCotes(A + ', ' + B + ' et ' + dit(c, S.zero) + (garde ? '. Entourés : ceux qui ont deux ' + S.cote[1] : '. Chaque rond est un côté'), [[a, A, [1, 1]], [b, B, [1, 0]], [c, dit(c, S.zero), [0, 0]]], garde);
  return {
    q: S.q(A + ', ' + dit(b, S.autre) + ', et ' + dit(c, S.zero)), a: rep, choix: qcm(rep, [fr(a, a + b), fr(a, a + b + c), fr(V, 2 * (a + b))]),
    aide: [
      S.d + '\nAttention au mot « côté » : ' + S.un + S.o[0] + ' en a 2.\nTa réponse sera une fraction qui compte des côtés, et non des ' + S.o[1] + '.',
      ['Exemple : tu as 3 petits papiers. Le premier a une croix des deux côtés, les 2 autres une croix d\'un seul côté. Tu en lâches un au hasard sur la table : on voit une croix. Quelle est la probabilité qu\'il y en ait une derrière ?\nImagine 6 essais : chaque papier tombe une fois sur chaque côté.\nOn voit une croix 2 fois avec le premier papier, 1 fois avec chacun des autres : 2 + 1 + 1 = 4 fois. Cela revient à compter les côtés avec une croix.\nPour 2 de ces 4 côtés, ceux du premier papier, il y a une croix derrière : 2/4 = 1/2.\nCe n\'est pas 1 papier sur 3, car le premier montre une croix deux fois plus souvent que chacun des autres.',
       deuxCotes('Trois papiers et leurs deux côtés : le premier a une croix des deux côtés, les deux autres une seule croix', [[1, '1 papier : une croix des deux côtés', [1, 1]], [2, '2 papiers : une croix d\'un seul côté', [1, 0]]], true, true)],
      ['On voit déjà ' + S.vu + ' : on ne compte que les ' + S.cote[1] + ', les ronds colorés du dessin.\n' + maj(S.un) + S.o[0] + ' peut en avoir 2, 1 ou aucun.\nCombien y a-t-il de ' + S.cote[1] + ' en tout ?', fig(false)],
      ['En tout : ' + (a > 1 ? a + ' × 2' : '2') + ' + ' + b + ' = ' + V + ' ' + S.cote[1] + '. On voit l\'un d\'eux.\nDerrière, c\'est ' + S.c + ' pour les côtés ' + S.bons[a > 1 ? 1 : 0] + ' : ' + doubles + ' côtés.\nÉcris la fraction : ces côtés-là en haut, tous les ' + S.cote[1] + ' en bas.' + (k > 1 ? ' Puis simplifie.' : ''), fig(true)]
    ],
    expl: lignes(
      A + ' : ' + doubles + ' ' + S.cote[1] + '.',
      B + ' : ' + dit(b, S.cote) + '.',
      'En tout : ' + (2 * a) + ' + ' + b + ' = ' + V + ' ' + S.cote[1] + '. On voit l\'un d\'eux.',
      'Derrière, c\'est ' + S.c + ' pour ' + (2 * a) + ' de ces côtés : la probabilité est ' + brute(2 * a, V) + '.',
      simplifie(2 * a, V)),
    erreurs: [
      [fr(a, a + b), 'Ici, on a compté des ' + S.o[1] + ' : ' + a + ' sur ' + (a + b) + '. Mais ' + S.un + S.deux[0] + ' montre ' + S.vu + ' deux fois plus souvent qu\'' + S.un + S.seul[0] + '. Compte les côtés.'],
      [fr(a, a + b + c), 'Ici, on a compté ' + pl(a, S.o[0], S.o[1]) + ' sur ' + (a + b + c) + ', comme si on n\'avait encore rien vu. On voit déjà ' + S.vu + ' : compte seulement les ' + S.cote[1] + '.'],
      [fr(V, 2 * (a + b)), 'C\'est ' + V + ' ' + S.cote[1] + ' sur les ' + (2 * (a + b)) + ' côtés des ' + S.o[1] + ' ' + S.ont + '. Or on voit déjà l\'un de ces ' + V + ' côtés : cherche combien ont encore ' + S.vu + ' derrière.']]
  };
}});

/* 80 · Chacun son tour, le premier qui réussit gagne. On imagine quelques parties : le premier en gagne une part, l'autre une part du reste, et le reste recommence.
   Pas de leçon : la leçon 07 résout ce jeu avec une équation en x, sans un nombre. */
OFF.ajouter(80, {theme: 'proba', saisie: false, lecon: null, gen(R){
  const [m, g] = R.pick([[3, 1], [4, 1], [5, 1], [5, 2]]), T = m * m, U = m * g, D = (m - g) * g, reste = T - U - D;      // T parties imaginées : U pour qui commence, D pour l'autre
  const elles = ['Zoé', 'Léa', 'Nina', 'Jade'], [P, Q] = R.shuffle([R.pick(elles), R.pick(['Tom', 'Max', 'Noé', 'Sami'])]), qui = R.int(0, 1);      // P commence ; qui : 0 si la question porte sur P
  const V = qui ? Q : P, W = qui ? P : Q, v = qui ? D : U, w = qui ? U : D, a = fr(v, U + D), k = pgcd(v, U + D);
  const faces = {3: 6, 4: 4, 5: 10}[m], x = R.int(1, faces - 1), gagne = faces === 4 ? 'un ' + x : 'un ' + x + ' ou un ' + (x + 1);      // le dé : une face gagnante sur 4, ou deux sur 6 ou sur 10
  /* q : l'énoncé jusqu'à « … commence. » ; but : ce qui arrête la partie ; de : la chance à calculer d'abord, pour un dé à deux faces gagnantes. */
  const S = R.pick([
    {q: 'À une fête, ' + P + ' et ' + Q + ' font tourner une roue de ' + m + ' parts égales, dont ' + g + ' ' + (g > 1 ? 'gagnantes' : 'gagnante') + ', chacun son tour. Dès que l\'un des deux tombe sur une part gagnante, il remporte la partie. ', but: 'à la première part gagnante'},
    {q: P + ' et ' + Q + ' tirent au panier, chacun son tour. À chaque tir, ils ont tous les deux ' + g + ' chance' + (g > 1 ? 's' : '') + ' sur ' + m + ' de marquer. Le premier à marquer gagne la partie. ', but: 'au premier panier marqué'}
  ].concat(g > 1 ? [] : [
    {q: P + ' et ' + Q + ' lancent un dé équilibré à ' + faces + ' faces, numéroté de 1 à ' + faces + ', chacun son tour. Le premier à obtenir ' + gagne + ' gagne la partie. ', but: 'dès que le dé donne ' + gagne, de: faces === 4 ? '' : 'Deux faces sur ' + faces + ', c\'est 1 chance sur ' + m + '. '}
  ]));
  const part = (n, x) => n + ' ÷ ' + m + (g > 1 ? ' × ' + g : '') + ' = ' + x, sur = g + ' fois sur ' + m;
  const tas = fin => jetons(T + ' parties : ' + U + ' gagnées par ' + P + (fin ? ', ' + D + ' par ' + Q + ', et ' + reste + ' qui recommencent' : ', et ' + (T - U) + ' où ' + Q + ' joue ensuite'),
    fin ? [[U, U + ' gagnées par ' + P, qui ? 'b' : 'a'], [D, D + ' gagnées par ' + Q, qui ? 'a' : 'b'], [reste, reste + ' à recommencer', 'c', reste]] : [[U, U + ' gagnées par ' + P, qui ? 'b' : 'a'], [T - U, (T - U) + ' où ' + Q + ' joue', 'c']]);
  return {
    q: S.q + P + ' commence. Quelle est la probabilité que ' + V + ' gagne ?', a, choix: qcm(a, [fr(g, m), fr(w, U + D), fr(1, 2)]),
    aide: [
      P + ' et ' + Q + ' jouent l\'un après l\'autre, et la partie s\'arrête ' + S.but + '.\nSi les deux ratent, on refait un tour, autant de fois qu\'il le faut.\nOn te demande quelle fraction des parties ' + V + ' gagne.',
      ['Exemple : Paul et Rita lancent une pièce, chacun son tour. Le premier qui fait pile gagne, et Paul commence. Quelle est la probabilité que Paul gagne ?\nImagine 16 parties. Paul fait pile 1 fois sur 2 : il en gagne 8. Rita joue dans les 8 autres et fait pile 1 fois sur 2 : elle en gagne 4.\nDans les 4 dernières, les deux ont raté : on refait un tour. Paul en gagne 2, Rita 1, et 1 partie continue.\n8 contre 4, puis 2 contre 1 : Paul en gagne toujours le double. Refaire un tour ne change donc pas le partage.\nSur 2 + 1 = 3 parties gagnées, Paul en a 2 : la probabilité est 2/3.\nCe n\'est pas 1/2, car Paul joue toujours avant Rita.',
       tableau('Les 16 parties : Paul en gagne 8, Rita 4, 4 sont à refaire. Puis, sur ces 4 : Paul 2, Rita 1, 1 à refaire', [['', 'Paul', 'Rita', 'à refaire'], ['16 parties', ['8', 'ok'], '4', '4'], ['ces 4 parties', ['2', 'ok'], '1', '1']])],
      [(S.de || '') + 'Imagine ' + T + ' parties, soit ' + m + ' × ' + m + ', pour que tout tombe juste.\n' + P + ' joue en premier et réussit ' + sur + ' : ' + part(T, U) + ' parties gagnées.\n' + Q + ' joue dans les ' + (T - U) + ' autres et réussit aussi ' + sur + '.\nCombien de parties ' + Q + ' gagne-t-' + (elles.includes(Q) ? 'elle' : 'il') + ' ?', tas(false)],
      [Q + ' gagne ' + part(T - U, D) + ' parties. Dans les ' + reste + ' dernières, les deux ont raté : on se retrouve comme au début.\nLe partage reste donc le même : ' + U + ' pour ' + P + ' quand ' + Q + ' en a ' + D + '.\nIl reste à écrire la fraction : les parties gagnées par ' + V + ' en haut, celles gagnées par ' + P + ' ou par ' + Q + ' en bas.' + (k > 1 ? ' Puis simplifie.' : ''), tas(true)]
    ],
    expl: lignes(
      'Sur ' + T + ' parties, ' + P + ' en gagne ' + part(T, U) + ' dès son premier essai.',
      Q + ' joue dans les ' + (T - U) + ' autres et en gagne ' + part(T - U, D) + '.',
      'Les ' + reste + ' dernières recommencent comme au début, avec le même partage.',
      V + ' gagne donc ' + v + ' parties sur ' + U + ' + ' + D + ' = ' + (U + D) + ' : la probabilité est ' + brute(v, U + D) + '.',
      simplifie(v, U + D)),
    erreurs: [
      [fr(g, m), 'C\'est la probabilité de réussir un seul essai. Si les deux ratent, la partie continue, et ' + V + ' peut encore gagner plus tard.'],
      [fr(w, U + D), 'C\'est la probabilité que ' + W + ' gagne. La question porte sur ' + V + ', qui joue en ' + (qui ? 'second' : 'premier') + '.'],
      [fr(1, 2), 'Les chances ne sont pas égales : ' + P + ' joue toujours avant ' + Q + ', donc ' + P + ' gagne plus souvent.']]
  };
}});
})();
