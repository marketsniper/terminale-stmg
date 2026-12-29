/* Tests d'entraînement, partie « Nombres et suites » : questions 1, 8, 13, 16, 23, 27 (entraînement) et 41, 48, 54, 61, 74 (test blanc).
   Fractions à comparer, somme et différence, multiples, diviseurs, grande puissance, allers-retours sans fin, suite, somme en chaîne, zéros d'un produit.
   Une IIFE, rien au premier niveau : tout passe par OFF.ajouter. Mode d'emploi, outils et dessins : albert-off.js. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, pgcd, fr, frEgal, sup, pl, liste, lignes, qcm, voisins} = OFF.outils;
const {tableau, cases, barres, dessin} = OFF.fig;
const ppcm = (a, b) => a / pgcd(a, b) * b;

/* 1 · Paires d'entiers de produit donné. Le produit est un carré parfait : c'est là qu'est le piège, dans l'exemple aussi. */
OFF.ajouter(1, {theme: 'nombres', saisie: true, lecon: null, gen(R){
  const N = R.pick([64, 100, 144, 196, 225, 256, 324, 400]), r = Math.sqrt(N);      // ni 36 (l'original), ni 16 (l'exemple), ni 81 (2 paires, comme l'exemple)
  const div = []; for (let d = 1; d <= N; d++) if (N % d === 0) div.push(d);
  const paires = div.filter(d => d < N / d), k = paires.length, a = nb(k), tous = paires.concat([r]);
  const choix = qcm(a, [nb(k + 1), nb(div.length), nb(k - 1)], voisins(k));
  /* Une mise en scène abstraite, comme au vrai test, et une concrète. Plusieurs scènes × plusieurs nombres : au moins 12 énoncés. */
  const S = R.pick([
    {q: 'Deux entiers strictement positifs et différents l\'un de l\'autre ont pour produit ' + nb(N) + '. Combien de paires de ce type existe-t-il ? (L\'ordre des deux nombres ne compte pas.)',
     c: '« Strictement positif » veut dire plus grand que 0. On cherche donc deux nombres entiers, à partir de 1, qui donnent ' + nb(N) + ' quand on les multiplie. Par exemple 1 et ' + nb(N) + '.\nOn te demande combien il y a de paires comme celle-là. 1 et ' + nb(N) + ', ou ' + nb(N) + ' et 1, c\'est la même paire.\nAttention au mot « différents » : il peut éliminer une paire.',
     e: 'les deux nombres sont égaux', m: 'paire', ms: 'paires', f: 'les deux nombres doivent être différents', t: ['1er nombre', '2e nombre']},
    {q: 'On veut former un rectangle avec ' + nb(N) + ' carreaux carrés identiques, sans en laisser de côté. Le rectangle ne doit pas être un carré, et un rectangle tourné d\'un quart de tour est le même rectangle. Combien de rectangles différents sont possibles ?',
     c: 'Un rectangle, c\'est des rangées qui ont toutes le même nombre de carreaux. Par exemple 1 rangée de ' + nb(N) + '.\nOn te demande combien de rectangles différents on peut faire.\nAttention à « pas un carré » : cela peut en éliminer un.',
     e: 'le rectangle est un carré', m: 'rectangle', ms: 'rectangles', f: 'le rectangle ne doit pas être un carré', t: ['Rangées', 'Carreaux par rangée']}
  ]);
  return {
    q: S.q, a, choix,
    aide: [
      S.c,
      ['Exemple : on range 16 chaises en rectangle, mais pas en carré. Combien de rectangles différents ?\nOn essaie 1 rangée, puis 2, puis 3… On trouve 1 rangée de 16, 2 rangées de 8 et 4 rangées de 4. Avec 3, ça ne tombe pas juste.\nLe nombre de rangées monte, l\'autre nombre descend : ils se rejoignent à 4. Après, on retrouve les mêmes rectangles, tournés : 8 rangées de 2, c\'est comme 2 rangées de 8.\n4 rangées de 4, c\'est un carré, car les deux nombres sont égaux : on ne le compte pas. Il reste 2 rectangles.',
       tableau('Trois façons de ranger 16 chaises : 1 rangée de 16, 2 rangées de 8, et 4 rangées de 4, un carré qu\'on ne compte pas', [['Rangées', 'Chaises par rangée'], ['1', '16'], ['2', '8'], [['4', 'gris'], ['4, un carré', 'gris']]], {cote: false})],
      'Fais pareil avec ' + nb(N) + '. La première façon est 1 × ' + nb(N) + '.\n' + nb(N) + ' se divise-t-il par 2 ? par 3 ? par 4 ? Note chaque produit que tu trouves.\nTu peux t\'arrêter quand les deux nombres se rejoignent.',
      ['Voici tous les produits qui donnent ' + nb(N) + '.\nRelis l\'énoncé : ' + S.f + '. Combien de lignes gardes-tu ?',
       tableau('Tous les produits de deux entiers qui font ' + nb(N), [S.t].concat(tous.map(d => [nb(d), nb(N / d)])), {cote: false})]
    ],
    expl: lignes(
      'On écrit ' + nb(N) + ' comme un produit de deux entiers, en partant du plus petit.',
      'On trouve ' + tous.map(d => nb(d) + ' × ' + nb(N / d)).join(' ; ') + '. Après ' + nb(r) + ', on retomberait sur les mêmes à l\'envers.',
      'Dans ' + nb(r) + ' × ' + nb(r) + ', ' + S.e + ' : on ne le compte pas.',
      'Il reste ' + pl(k, S.m, S.ms) + '.'),
    erreurs: [
      [nb(k + 1), 'C\'est ce qu\'on trouve en comptant aussi ' + nb(r) + ' × ' + nb(r) + ', où ' + S.e + '.'],
      [nb(div.length), 'C\'est le nombre de diviseurs de ' + nb(N) + ' (les nombres qui le divisent sans reste). Mais chaque ' + S.m + ' en utilise deux : 1 et ' + nb(N) + ', par exemple.'],
      [nb(k - 1), 'Ce n\'est pas encore tout : essaie les nombres dans l\'ordre, sans en sauter.']]
  };
}});

/* 8 · La plus grande de quatre fractions proches. Toutes se comptent en carreaux d'une même tablette (le dénominateur commun).
   Un jeu : [carreaux de la tablette, puis les fractions de la plus grande à la plus petite]. Ni les plus grands nombres
   ni les plus grosses parts n'y donnent la bonne réponse. */
const JEUX8 = [
  [60, [7, 10], [2, 3], [13, 20], [3, 5]], [120, [7, 10], [2, 3], [13, 20], [5, 8]], [100, [7, 10], [17, 25], [13, 20], [3, 5]],
  [60, [11, 15], [7, 10], [2, 3], [13, 20]], [120, [11, 15], [17, 24], [7, 10], [5, 8]], [90, [11, 15], [13, 18], [7, 10], [2, 3]],
  [60, [13, 15], [17, 20], [5, 6], [4, 5]], [60, [13, 15], [17, 20], [4, 5], [3, 4]], [120, [13, 15], [5, 6], [19, 24], [3, 4]],
  [72, [7, 9], [3, 4], [13, 18], [17, 24]], [90, [7, 9], [11, 15], [7, 10], [2, 3]],
  [72, [13, 18], [17, 24], [2, 3], [5, 8]], [72, [11, 18], [7, 12], [5, 9], [13, 24]],
  [100, [17, 20], [4, 5], [19, 25], [3, 4]], [120, [17, 20], [5, 6], [19, 24], [3, 4]], [120, [17, 20], [4, 5], [19, 24], [11, 15]]];
/* Des tablettes de T carreaux : [[légende, carreaux pris, carreaux par part], …]. Trait épais entre deux parts. */
function tablettes(alt, T, t){
  const c = 20, h = 22, el = [];
  t.forEach(([nom, pris, part], i) => {
    const y = 18 + i * 52, x = k => 2 + k * c;
    el.push(['texte', [2, y - 9], nom, 'debut'], ['forme', [[x(0), y], [x(pris), y], [x(pris), y + h], [x(0), y + h]], 'plein']);
    for (let k = 1; k < T; k++) if (k % part) el.push(['ligne', [[x(k), y], [x(k), y + h]], 'gris']);
    for (let k = part; k < T; k += part) el.push(['ligne', [[x(k), y], [x(k), y + h]], part > 1 ? 'ok' : 'gris']);
    el.push(['forme', [[x(0), y], [x(T), y], [x(T), y + h], [x(0), y + h]]]);
  });
  return dessin(alt, T * c + 4, 18 + (t.length - 1) * 52 + h + 2, el);
}
OFF.ajouter(8, {theme: 'nombres', saisie: true, lecon: null, gen(R){
  const J = R.pick(JEUX8), T = J[0], F = J.slice(1), t = f => f[0] + '/' + f[1], c = f => f[0] * T / f[1], sur = f => t(f) + ' = ' + c(f) + '/' + T;
  const G = F[0], a = t(G), melange = R.shuffle(F), L = liste(melange.map(t));
  const bas = F.map(f => f[1]), dMax = Math.max(...bas), dMin = Math.min(...bas);
  const chiffres = F.find(f => f[1] === dMax), grosses = F.find(f => f[1] === dMin), autre = F.find(f => f !== G && f !== chiffres && f !== grosses);
  const S = R.pick([
    {q: 'Voici quatre fractions : ' + L + '. Laquelle est la plus grande ?',
     c: 'Une de ces quatre fractions dépasse les trois autres : c\'est elle, la réponse.'},
    {q: 'Quatre amis lisent le même livre. Ils en ont déjà lu ' + L + '. Quelle est la plus grande de ces parts ?',
     c: 'Chaque fraction dit quelle part du livre est lue. La réponse est celle de la personne qui a le plus avancé.'},
    {q: 'Une seule des fractions ' + L + ' dépasse les trois autres. Laquelle ?',
     c: 'Ces quatre fractions sont proches les unes des autres. La réponse est la plus grande.'},
    {q: 'Quatre gourdes identiques sont remplies à ' + L + '. Quelle fraction correspond à la gourde la plus remplie ?',
     c: 'Chaque fraction dit quelle part de la gourde contient de l\'eau. La réponse est la plus grande des quatre.'}
  ]);
  const multiples = Array.from({length: T / dMax}, (_, i) => (i + 1) * dMax);
  return {
    q: S.q, a, choix: qcm(a, [t(chiffres), t(autre), t(grosses)]),
    aide: [
      S.c + '\nUne fraction, c\'est une part d\'un tout. Par exemple 2/7 : on coupe le tout en 7 parts égales et on en prend 2.\nLe piège : de grands nombres ne font pas forcément une grande fraction. 1/100, c\'est tout petit.',
      ['Exemple : Léa mange 1/3 de sa tablette, Max 2/5 et Zoé 4/15. Les tablettes sont pareilles. Qui en mange le plus ?\nIl faut une tablette qui se coupe en 3, en 5 et en 15 parts égales. On essaie le plus grand, 15 : il se divise aussi par 3 et par 5. On prend donc 15 carreaux.\nLéa : une part fait 15 ÷ 3 = 5 carreaux. Max : une part fait 15 ÷ 5 = 3 carreaux, donc 2 parts font 2 × 3 = 6 carreaux. Zoé : 4 carreaux.\nMax en mange le plus, donc 2/5 est la plus grande fraction. Pourtant 4/15 a de plus grands nombres.\nL\'idée : compter toutes les fractions avec les mêmes carreaux.',
       tablettes('Trois tablettes de 15 carreaux. Léa mange 1 part de 5 carreaux, Max 2 parts de 3 carreaux, Zoé 4 carreaux', 15, [['Léa : 1/3, soit 5 carreaux', 5, 5], ['Max : 2/5, soit 6 carreaux', 6, 3], ['Zoé : 4/15, soit 4 carreaux', 4, 1]])],
      'Il te faut une tablette qui se coupe ' + liste(bas.slice().sort((x, y) => x - y).map(x => 'en ' + x)) + ' parts égales. Avance dans la table du plus grand, ' + dMax + ' : ' + multiples.slice(0, multiples.length > 3 ? 3 : -1).join(', ') + '… Le premier nombre qui convient aux quatre est ' + T + '.\nPour ' + t(chiffres) + ' : une part fait ' + T + ' ÷ ' + chiffres[1] + ' = ' + T / chiffres[1] + ' carreaux, donc ' + chiffres[0] + ' parts font ' + chiffres[0] + ' × ' + T / chiffres[1] + ' = ' + c(chiffres) + ' carreaux.\nÀ toi pour ' + t(grosses) + ' : combien de carreaux dans une part, et combien en tout ?',
      ['Voici le compte des quatre fractions, sur la même tablette de ' + T + ' carreaux.\nTous les carreaux ont la même taille : quelle fraction en prend le plus ?',
       tableau('Les quatre fractions en carreaux, sur ' + T, [['Fraction', 'Une part', 'En tout']].concat(melange.map(f => [t(f), pl(T / f[1], 'carreau', 'carreaux'), f[0] + ' × ' + T / f[1] + ' = ' + c(f)])))]
    ],
    expl: lignes(
      'On compte les quatre fractions sur une même tablette de ' + T + ' carreaux, car ' + T + ' se divise par ' + liste(melange.map(f => f[1])) + '.',
      melange.map(sur).join(' ; ') + '.',
      'Les carreaux ont tous la même taille, donc on compare les nombres du haut. Le plus grand est ' + c(G) + '.',
      'La plus grande fraction est ' + a + '.'),
    erreurs: [
      [t(chiffres), 'Elle a les plus grands nombres, mais ses parts sont les plus petites. Sur une tablette de ' + T + ' carreaux, elle en prend ' + c(chiffres) + ' : une autre fraction en prend plus.'],
      [t(grosses), 'Ses parts sont les plus grosses, mais on n\'en prend que ' + grosses[0] + '. Sur une tablette de ' + T + ' carreaux, elle en prend ' + c(grosses) + ' : une autre fraction en prend plus.'],
      [t(autre), 'À l\'œil, on peut s\'y tromper. Sur une tablette de ' + T + ' carreaux, elle en prend ' + c(autre) + ' : une autre fraction en prend plus. Compte les quatre.']]
  };
}});

/* 13 · Deux nombres dont on connaît la somme et la différence. Le piège : couper la somme en deux, ou oublier une étape. */
OFF.ajouter(13, {theme: 'nombres', saisie: true, lecon: 'alb-20-mise-en-equation', gen(R){
  let som, dif; do { som = 2 * R.int(18, 48); dif = 2 * R.int(4, 15); } while (som === 50 || som + dif === 62 || som <= 3 * dif || dif * 6 < som);      // 50, et 31 trouvé : l'original
  const p = (som - dif) / 2, g = p + dif, deux = som - dif;
  /* o : unité écrite après un nombre ; u : unité de la réponse. */
  const nombres = {P: 'Le petit', G: 'Le grand', barre: 'celle du grand', petit: 'le petit nombre', grand: 'Le grand nombre', plus: 'que le grand a en plus', pour: 'Pour le grand', o: '', u: ''};
  const S = R.pick([
    Object.assign({q: 'On cherche deux entiers positifs. Leur somme vaut ' + som + ' et leur différence vaut ' + dif + '. Combien vaut le plus grand ?',
      c: 'Deux nombres sont cachés. En les additionnant, on trouve ' + som + ' : c\'est leur somme.\nLe grand moins le petit fait ' + dif + ' : c\'est leur différence, l\'écart entre les deux.\nOn veut le grand, donc un nombre entier plus petit que ' + som + '. En cherchant, tu vas aussi trouver le petit : ne t\'arrête pas à lui.'}, nombres),
    {q: 'Jade et Tom ont ' + som + ' cartes à eux deux. Jade en a ' + dif + ' de plus que Tom. Combien de cartes Jade a-t-elle ?',
      c: 'On met toutes les cartes ensemble : ' + som + '. Dans le tas de Jade, il y a ' + dif + ' cartes de plus que dans celui de Tom.\nOn veut le nombre de cartes de Jade.\nLis bien « de plus que » : ' + dif + ', c\'est l\'écart entre les deux tas, pas le tas de Jade.',
      P: 'Tom', G: 'Jade', barre: 'celle de Jade', petit: 'le nombre de cartes de Tom', grand: 'Le tas de Jade', plus: 'que Jade a en plus', pour: 'Pour Jade', o: ' cartes', u: ''},
    Object.assign({q: 'Deux entiers positifs ont un écart de ' + dif + '. Si on les additionne, on trouve ' + som + '. Quel est le plus grand des deux ?',
      c: 'Deux nombres sont cachés. Ensemble ils font ' + som + ', et le grand dépasse le petit de ' + dif + '.\nOn veut le grand. C\'est un nombre entier plus petit que ' + som + '.\nEn cherchant, tu vas aussi trouver le petit : ne t\'arrête pas à lui.'}, nombres),
    {q: 'Un casque et une souris coûtent ' + som + ' € ensemble. Le casque coûte ' + dif + ' € de plus que la souris. Quel est le prix du casque, en euros ?',
      c: 'Si on achète les deux, on paie ' + som + ' €. Le casque est le plus cher : ' + dif + ' € de plus que la souris.\nOn veut le prix du casque, en euros.\nLis bien « de plus que » : ' + dif + ' €, c\'est l\'écart entre les deux prix, pas le prix d\'un objet.',
      P: 'Souris', G: 'Casque', barre: 'celle du casque', petit: 'le prix de la souris', grand: 'Le prix du casque', plus: 'que le casque coûte en plus', pour: 'Pour le casque', o: ' €', u: ' €'}
  ]);
  const u = S.u, a = nb(g) + u, ecart = dif + S.o;
  const part = x => barres(S.P + ' : une part. ' + S.G + ' : une part et ' + dif + ' en plus', [[S.P, [[p, x]]], [S.G, [[p, x], [dif, '+ ' + dif, 'ok']]]]);
  return {
    q: S.q, a, choix: qcm(a, [nb(p) + u, nb(som / 2) + u, nb(deux) + u]),
    aide: [
      S.c,
      ['Exemple : Léa et Max ont 10 bonbons à eux deux, et Léa en a 4 de plus que Max. Combien Léa en a-t-elle ?\nOn met de côté les 4 bonbons que Léa a en plus : 10 − 4 = 6. Il reste deux parts égales, une pour chacun : 6 ÷ 2 = 3.\nMax a une part : 3 bonbons. Léa a une part et les 4 en plus : 3 + 4 = 7 bonbons.\nOn vérifie : 3 + 7 = 10 et 7 − 3 = 4.\nCouper 10 en deux ne marche pas : avec 5 et 5, l\'écart serait 0.',
       barres('Max : une part de 3. Léa : une part de 3 et 4 en plus', [['Max', [[3, '3']]], ['Léa', [[3, '3'], [4, '+ 4', 'ok']]]])],
      ['Regarde les deux barres : ' + S.barre + ' a ' + ecart + ' en plus. Mets ces ' + ecart + ' de côté : ' + som + ' − ' + dif + ' = ' + deux + '.\nIl reste ' + deux + S.o + ' pour deux parts égales. Combien vaut une part ?', part('?')],
      ['Une part vaut ' + deux + ' ÷ 2 = ' + p + u + '. C\'est ' + S.petit + '.\n' + S.grand + ', c\'est une part et ' + ecart + ' en plus. Il reste à faire cette addition.', part(String(p))]
    ],
    expl: lignes(
      'On met de côté les ' + ecart + ' ' + S.plus + ' : ' + som + ' − ' + dif + ' = ' + deux + '.',
      'Il reste deux parts égales. Une part vaut donc ' + deux + ' ÷ 2 = ' + p + '.',
      S.pour + ', on remet les ' + dif + ' : ' + p + ' + ' + dif + ' = ' + g + '.',
      'On vérifie : ' + g + ' + ' + p + ' = ' + som + ' et ' + g + ' − ' + p + ' = ' + dif + '. La réponse est ' + a + '.'),
    erreurs: [
      [nb(p) + u, 'C\'est ' + S.petit + '. On demande ' + (S.P === 'Tom' ? 'celui de Jade' : S.P === 'Souris' ? 'celui du casque' : 'le grand') + '.'],
      [nb(som / 2) + u, 'C\'est la moitié de ' + som + '. Les deux seraient alors égaux, et l\'écart serait 0 au lieu de ' + dif + '.'],
      [nb(deux) + u, 'C\'est ' + som + ' − ' + dif + ' : ce qui reste sans les ' + ecart + ' ' + S.plus + '. Mais ce reste est pour les deux.']]
  };
}});

/* 16 · Multiples d'un nombre, sans ceux d'un autre. Le piège : le premier nombre commun aux deux tables n'est pas leur produit.
   Cas gardés : la dernière borne n'est pas dans la table, et enlever les multiples du produit donne une réponse nettement fausse. */
const CAS16 = [];
[[6, 8], [8, 6], [6, 10], [10, 6], [4, 10], [10, 4], [8, 12], [12, 8], [9, 12], [12, 9], [6, 15], [10, 15], [8, 10]].forEach(([a, b]) => {
  for (let N = 70; N <= 150; N += 5){
    const x = Math.floor(N / a), z = Math.floor(N / ppcm(a, b)), zf = Math.floor(N / (a * b));
    if (N % a && x >= 8 && x <= 20 && x - z !== 4 && z - zf >= 2 && (a < b || zf)) CAS16.push([a, b, N]);      // 4 : le résultat de l'exemple
  }
});
OFF.ajouter(16, {theme: 'nombres', saisie: true, lecon: 'alb-05-compter-intervalles', gen(R){
  const [a, b, N] = R.pick(CAS16), m = ppcm(a, b), x = Math.floor(N / a), y = Math.floor(N / b), z = Math.floor(N / m), zf = Math.floor(N / (a * b));
  const communs = Array.from({length: z}, (_, i) => (i + 1) * m), rep = x - z, petit = Math.min(a, b), grand = Math.max(a, b);
  const multiple = 'Un multiple de ' + a + ', c\'est un nombre de la table de ' + a + ' : ' + a + ', ' + 2 * a + ', ' + 3 * a + '…';
  const S = R.pick([
    {q: 'Combien de nombres entiers de 1 à ' + N + ' (' + N + ' compris) sont divisibles par ' + a + ', mais pas par ' + b + ' ?',
     c: 'Un nombre est divisible par ' + a + ' quand la division par ' + a + ' tombe juste. Ce sont les nombres de la table de ' + a + ' : ' + a + ', ' + 2 * a + ', ' + 3 * a + '…\nOn les compte jusqu\'à ' + N + '.', m: 'à « mais pas » : certains sont'},
    {q: 'Un hôtel a ' + N + ' chambres, numérotées de 1 à ' + N + '. Une chambre a un balcon si son numéro est un multiple de ' + a + ', sauf si c\'est aussi un multiple de ' + b + '. Combien de chambres ont un balcon ?',
     c: multiple + '\nOn compte les chambres qui ont un de ces numéros.', m: 'au mot « sauf » : certains numéros sont'},
    {q: 'On écrit tous les nombres entiers de 1 à ' + N + '. On entoure les multiples de ' + a + ', sauf ceux qui sont aussi des multiples de ' + b + '. Combien de nombres sont entourés ?',
     c: multiple + '\nOn compte ceux qui ne dépassent pas ' + N + '.', m: 'au mot « sauf » : certains sont'},
    {q: 'Une course réunit ' + N + ' personnes, avec des dossards numérotés de 1 à ' + N + '. On offre une gourde aux dossards multiples de ' + a + ', mais pas à ceux qui sont aussi multiples de ' + b + '. Combien de gourdes offre-t-on ?',
     c: multiple + '\nOn compte les dossards qui ont un de ces numéros.', m: 'à « mais pas » : certains numéros sont'}
  ]);
  return {
    q: S.q, a: nb(rep), choix: qcm(nb(rep), [nb(x - zf), nb(rep + 1), a < b ? nb(x - y) : nb(x)]),
    aide: [
      S.c + '\nAttention ' + S.m + ' aussi dans la table de ' + b + ', et ceux-là ne comptent pas.',
      ['Exemple : un couloir a 36 casiers, numérotés de 1 à 36. Léa ouvre ceux de la table de 6 : 6, 12, 18, 24, 30, 36. Cela fait 6 casiers, car 36 = 6 × 6.\nMax referme ceux qui sont aussi dans la table de 9 : 18 et 36. Il reste 6 − 2 = 4 casiers ouverts.\nLe premier nombre présent dans les deux tables est donc 18, et pas 6 × 9 = 54. Les suivants arrivent de 18 en 18.\nL\'idée : compter toute une table, puis retirer les nombres qui sont dans les deux.',
       cases('Les six casiers de la table de 6 : 18 et 36 sont refermés', [6, 12, 18, 24, 30, 36].map(k => [k, k % 9 ? 'ouvert' : 'refermé', k % 9 ? 'ok' : 'gris']))],
      'Commence par la table de ' + a + '. Elle va jusqu\'à ' + a + ' × ' + x + ' = ' + a * x + ', car ' + a + ' × ' + (x + 1) + ' = ' + a * (x + 1) + ' dépasse ' + N + '. Elle contient donc ' + x + ' nombres.\nCherche ensuite ceux qui sont aussi dans la table de ' + b + '. Avance de ' + grand + ' en ' + grand + ' : quel est le premier nombre de la table de ' + petit + ' que tu rencontres ?',
      ['Le premier nombre présent dans les deux tables est ' + m + '. Ensuite, il y en a un tous les ' + m + '. Jusqu\'à ' + N + ', cela donne ' + liste(communs) + '.\nRetire ces ' + z + ' nombres des ' + x + ' nombres de la table de ' + a + '.',
       cases('La table de ' + a + ' jusqu\'à ' + N + '. En gris, ' + liste(communs) + ', qui sont aussi dans la table de ' + b, Array.from({length: x}, (_, i) => [(i + 1) * a, '', (i + 1) * a % b ? 'ok' : 'gris']))]
    ],
    expl: lignes(
      a + ' × ' + x + ' = ' + a * x + ', et ' + a + ' × ' + (x + 1) + ' = ' + a * (x + 1) + ' dépasse ' + N + ' : il y a donc ' + x + ' multiples de ' + a + '.',
      'Le premier nombre présent dans les deux tables est ' + m + ', car ' + m + ' = ' + a + ' × ' + m / a + ' et ' + m + ' = ' + b + ' × ' + m / b + '.',
      'Les autres arrivent de ' + m + ' en ' + m + '. Jusqu\'à ' + N + ', il y en a ' + z + ' : ' + liste(communs) + '.',
      'On les retire : ' + x + ' − ' + z + ' = ' + rep + '. La réponse est ' + rep + '.'),
    erreurs: [
      /* zf nul : le produit dépasse N, donc cette erreur ne retire rien. */
      [nb(x - zf), (zf ? 'On a retiré seulement les multiples de ' + a + ' × ' + b + ' = ' + a * b + '. Mais ' + m + ' est déjà dans les deux tables'
        : 'C\'est toute la table de ' + a + ', sans rien retirer. Pourtant ' + m + ' est aussi dans la table de ' + b) + '.'],
      [nb(rep + 1), 'On a compté ' + (x + 1) + ' nombres dans la table de ' + a + '. Mais ' + a + ' × ' + (x + 1) + ' = ' + a * (x + 1) + ' dépasse ' + N + '.'],
      a < b ? [nb(x - y), 'On a retiré les ' + y + ' multiples de ' + b + '. Mais ' + b + ', par exemple, n\'était pas dans la table de ' + a + '. On retire seulement les nombres présents dans les deux tables.']
        : [nb(x), 'C\'est toute la table de ' + a + '. Il faut encore retirer les nombres qui sont aussi dans la table de ' + b + '. Le premier est ' + m + '.']]
  };
}});

/* 23 · Somme des chiffres d'une puissance de 10 diminuée de 1. Le piège : un 9 de trop, un 9 de moins, ou oublier de multiplier par 9. */
OFF.ajouter(23, {theme: 'nombres', saisie: true, lecon: 'alb-17-chiffres-ecriture', gen(R){
  const n = R.pick([1012, 1015, 1021, 1030, 1103, 1104, 1205, 1210, 1302, 1403, 1506, 2013, 2015, 2024, 2031, 2042, 2105, 2110, 2206, 2304, 3012, 3025, 3104, 4011, 5013]);
  const P = '10' + sup(n), a = nb(9 * n);
  const S = R.pick([
    {q: 'On calcule ' + P + ' − 1 et on écrit le résultat en entier. Combien vaut la somme de tous les chiffres écrits ?', m: 'somme'},
    {q: 'Prends le nombre ' + P + ', retire 1, puis additionne tous les chiffres du résultat. Quel total obtient-on ?', m: 'additionne'},
    {q: 'Une imprimante écrit en entier le nombre ' + P + ' − 1 sur un long ruban de papier. On additionne tous les chiffres du ruban. Quel total obtient-on ?', m: 'additionne'}
  ]);
  return {
    q: S.q, a, choix: qcm(a, [nb(n), nb(9 * (n - 1)), nb(9 * (n + 1))]),
    aide: [
      'Dans ' + P + ', le petit nombre en haut s\'appelle l\'exposant. Il dit combien de fois on multiplie 10 : 10 × 10 × 10… avec ' + nb(n) + ' fois le nombre 10.\nOn retire 1 à ce nombre géant, puis on additionne les chiffres du résultat. Pour 253, par exemple, on ferait 2 + 5 + 3 = 10.\nLis bien « ' + S.m + ' » : on ne te demande pas combien il y a de chiffres.',
      ['Exemple : quelle est la somme des chiffres de 10³ − 1 ?\n10³, c\'est 10 × 10 × 10 = ' + nb(1000) + '. Un 1, puis 3 zéros.\nTu as ' + nb(1000) + ' € et tu en dépenses 1 : il reste 999 €. Le 1 de devant a disparu, et les 3 zéros sont devenus trois 9.\nOn additionne : 9 + 9 + 9 = 3 × 9 = 27.\nDans le tableau, l\'exposant dit chaque fois combien il y a de 9.',
       tableau('Trois petits cas : le nombre écrit en entier, puis la somme de ses chiffres', [['Nombre', 'En entier', 'Somme des chiffres'], ['10² − 1', '99', '2 × 9 = 18'], ['10³ − 1', '999', '3 × 9 = 27'], ['10⁴ − 1', nb(9999), '4 × 9 = 36']])],
      P + ' s\'écrit avec un 1, puis ' + nb(n) + ' zéros.\nQuand tu retires 1, il se passe la même chose que pour ' + nb(1000) + ', qui devient 999. Combien de 9 y a-t-il dans le résultat ?',
      'Le résultat s\'écrit 999…9, avec ' + nb(n) + ' chiffres 9 et rien d\'autre.\nAdditionner ' + nb(n) + ' fois le nombre 9, c\'est faire une multiplication : ' + nb(n) + ' × 9.\nPour la faire de tête : ' + nb(n) + ' × 10 = ' + nb(10 * n) + ', puis tu retires une fois ' + nb(n) + '.'
    ],
    expl: lignes(
      P + ' s\'écrit avec un 1 suivi de ' + nb(n) + ' zéros.',
      'Quand on retire 1, le 1 de devant disparaît et chaque zéro devient un 9, comme ' + nb(1000) + ' − 1 = 999.',
      'Le résultat est donc formé de ' + nb(n) + ' chiffres 9.',
      'Leur somme vaut ' + nb(n) + ' × 9 = ' + nb(10 * n) + ' − ' + nb(n) + ' = ' + a + '.'),
    erreurs: [
      [nb(n), 'C\'est le nombre de chiffres, pas leur somme. Quel chiffre est écrit ' + nb(n) + ' fois ? C\'est lui qu\'il faut additionner.'],
      [nb(9 * (n - 1)), 'C\'est ' + nb(n - 1) + ' × 9. Vérifie sur un petit cas : 10³ − 1 = 999. Le petit nombre en haut est 3 : combien y a-t-il de 9 ?'],
      [nb(9 * (n + 1)), 'C\'est ' + nb(n + 1) + ' × 9. Vérifie sur un petit cas : 10³ − 1 = 999. Le petit nombre en haut est 3 : combien y a-t-il de 9 ?']]
  };
}});

/* 27 · Des allers-retours deux fois plus courts à chaque fois, sans fin. Le premier trajet se fait une fois, tous les autres deux fois. */
/* Le trajet à l'échelle, une flèche par déplacement. debout : de haut en bas ; sinon de gauche à droite, vers un arbre. */
function trajet(alt, L, u, debout){
  const el = [], pointe = (x, y, dx, dy) => el.push(['ligne', [[x - 6 * dx - 4 * dy, y - 6 * dy - 4 * dx], [x, y], [x - 6 * dx + 4 * dy, y - 6 * dy + 4 * dx]]]);
  if (debout){
    const bas = 130, k = 106 / L;
    const fleche = (x, h, monte) => { el.push(['ligne', [[x, bas], [x, bas - h * k]]]); pointe(x, monte ? bas - h * k : bas, 0, monte ? -1 : 1); };
    el.push(['ligne', [[0, bas], [320, bas]], 'gris'], ['texte', [24, bas - 116], nb(L) + ' ' + u, 'milieu', 'ok'], ['texte', [24, 146], 'départ', 'milieu', 'gris']);
    fleche(24, L, false);
    [[90, 126, '1re fois'], [178, 214, '2e fois'], [256, 288, '3e fois']].forEach(([x1, x2, t], i) => {
      const h = L / Math.pow(2, i + 1);
      fleche(x1, h, true); fleche(x2, h, false);
      el.push(['texte', [x1, bas - h * k - 10], nb(h), 'milieu'], ['texte', [x2, bas - h * k - 10], nb(h), 'milieu'], ['texte', [(x1 + x2) / 2, 146], t, 'milieu', 'gris']);
    });
    el.push(['texte', [312, bas - 10], '…', 'milieu']);
    return dessin(alt, 320, 154, el);
  }
  const arbre = 300, k = 276 / L;
  const fleche = (y, d, vers) => { el.push(['ligne', [[arbre - d * k, y], [arbre, y]]]); pointe(vers ? arbre : arbre - d * k, y, vers ? 1 : -1, 0); };
  el.push(['ligne', [[arbre, 18], [arbre, 160]], 'gris'], ['texte', [arbre, 9], 'arbre', 'milieu', 'gris'], ['texte', [162, 20], nb(L) + ' ' + u, 'milieu', 'ok']);
  fleche(34, L, true);
  [[56, 74], [96, 114], [136, 154]].forEach(([y1, y2], i) => {
    const d = L / Math.pow(2, i + 1);
    fleche(y1, d, false); fleche(y2, d, true);
    [y1, y2].forEach(y => el.push(['texte', [arbre - d * k - 8, y], nb(d), 'fin']));
  });
  return dessin(alt, 320, 162, el);
}
OFF.ajouter(27, {theme: 'nombres', saisie: true, lecon: null, gen(R){
  const vertical = {debout: true, deb: 'La première descente', un: 'Toutes les remontées', deux: 'Toutes les descentes qui suivent', puis: 'la première remontée',
                    seul: 'C\'est la longueur des descentes seulement', reste: 'Il faut ajouter aussi toutes les remontées.'};
  const S = R.pick([
    Object.assign({L: R.pick([40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 88, 96]), u: 'cm',      // ni 84 ni 92 : « 10,5 » ne tient pas dans la petite barre
      q: L => 'Un yoyo descend de ' + L + ' cm, jusqu\'au bout de sa ficelle. Il remonte ensuite de la moitié, puis redescend tout en bas. Il recommence sans cesse, et chaque fois il remonte deux fois moins haut que la fois d\'avant. On imagine qu\'il ne s\'arrête jamais. Quelle est la longueur totale de son trajet, montées et descentes comprises (en cm) ?',
      c: L => 'Le yoyo descend de ' + L + ' cm. Puis il remonte et redescend, encore et encore, de moins en moins haut.'}, vertical),
    Object.assign({L: 4 * R.int(6, 15), u: 'm',
      q: L => 'Pour tester un élastique, on y accroche un mannequin et on le lâche d\'un pont. Il descend de ' + L + ' m, remonte de ' + nb(L / 2) + ' m, redescend de ' + nb(L / 2) + ' m, remonte de ' + nb(L / 4) + ' m, redescend de ' + nb(L / 4) + ' m, et ainsi de suite, toujours deux fois moins haut. On imagine que cela dure sans fin. Quelle distance parcourt-il en tout (en mètres) ?',
      c: L => 'Le mannequin descend de ' + L + ' m. Puis il remonte et redescend, encore et encore, de moins en moins haut.'}, vertical),
    {L: 4 * R.int(5, 15), u: 'm', debout: false, deb: 'La première course', un: 'Tous les trajets où il s\'éloigne', deux: 'Tous les trajets où il revient', puis: 'le premier trajet où il s\'éloigne',
      seul: 'Chaque distance est comptée une seule fois', reste: 'Mais chaque fois qu\'il s\'éloigne, il revient : il faut ajouter aussi tous ces retours.',
      q: L => 'Un chiot court jusqu\'à un arbre situé à ' + L + ' m. Ensuite, il s\'en éloigne de ' + nb(L / 2) + ' m et y revient, puis de ' + nb(L / 4) + ' m et y revient, et ainsi de suite : chaque fois, il va deux fois moins loin. On imagine qu\'il ne s\'arrête jamais. Quelle distance court-il en tout (en mètres) ?',
      c: L => 'Le chiot court d\'abord ' + L + ' m jusqu\'à l\'arbre. Puis il s\'éloigne et revient, encore et encore, de moins en moins loin.'}
  ]);
  const L = S.L, u = ' ' + S.u, m = [L / 2, L / 4, L / 8], total = 3 * L, a = total + u, deb = S.deb.toLowerCase(), suite = m.map(x => nb(x)).join(' + ') + ' + …';
  const morceaux = [[m[0], nb(m[0])], [m[1], nb(m[1])], [m[2], nb(m[2])], [m[2], '…']];
  return {
    q: S.q(L), a, s: String(total), choix: qcm(a, [nb(1.5 * L) + u, 2 * L + u, 4 * L + u]),
    aide: [
      [S.c(L) + '\nOn veut la longueur de tout ce trajet, mis bout à bout. Il ne finit jamais, mais les allers-retours deviennent minuscules : le total est un nombre précis.\nAttention : ' + deb + ' se fait une seule fois. Ensuite, chaque longueur est parcourue deux fois.',
       trajet(S.debout ? 'Une descente de ' + L + u + ', puis des remontées de ' + m.map(x => nb(x)).join(', ') + '… chacune suivie d\'une descente égale' : 'Une course de ' + L + u + ', puis des allers-retours de ' + m.map(x => nb(x)).join(', ') + '…', L, S.u, S.debout)],
      ['Exemple : un robot roule 4 m jusqu\'à un mur. Il recule de 2 m et y revient, puis de 1 m et y revient, puis de 0,5 m, et ainsi de suite, sans fin. Quelle distance fait-il en tout ?\nMets tous les reculs bout à bout et compare avec les 4 m du premier trajet. Après 2 m, il manque 2 m. Avec 1 m de plus, il manque 1 m. Avec 0,5 m de plus, il manque 0,5 m.\nCe qui manque est coupé en deux à chaque recul. Au 10e, il manque moins de 4 mm. En continuant sans fin, il ne manque plus rien : les reculs font 4 m.\nLes retours sont aussi longs que les reculs : encore 4 m.\nLe premier trajet compte une seule fois. En tout : 4 + 4 + 4 = 12 m.',
       barres('Trois longueurs égales de 4 m : le premier trajet, tous les reculs, tous les retours', [['Le premier trajet', [[4, '4 m', 'ok']]], ['Tous les reculs', [[2, '2'], [1, '1'], [.5, '0,5'], [.5, '…']]], ['Tous les retours', [[2, '2'], [1, '1'], [.5, '0,5'], [.5, '…']]]])],
      [S.deb + ' : ' + L + u + '.\n' + S.un + ' : ' + m.map(x => nb(x) + u).join(', puis ') + '… Mets-les bout à bout. Après ' + nb(m[0]) + u + ', il manque ' + nb(m[0]) + u + ' pour faire ' + L + u + '. Avec ' + nb(m[1]) + u + ' de plus, il manque ' + nb(m[1]) + u + '.\nEn continuant sans fin, quelle longueur obtient-on ?',
       barres(S.deb + ', puis ' + S.un.toLowerCase() + ', bout à bout', [[S.deb, [[L, L + u, 'ok']]], [S.un, morceaux]])],
      [S.un + ' font ' + L + u + ', autant que ' + deb + '.\n' + S.deux + ' : ce sont les mêmes longueurs, donc ' + L + u + ' aussi.\nTu as maintenant les trois barres. Additionne-les.',
       barres('Trois longueurs égales de ' + L + u, [[S.deb, [[L, L + u, 'ok']]], [S.un, morceaux], [S.deux, morceaux]])]
    ],
    expl: lignes(
      S.deb + ' : ' + L + u + '.',
      S.un + ' : ' + suite + ' Chaque morceau comble la moitié de ce qui manque pour faire ' + L + u + '. Tous ensemble, ils font donc ' + L + u + '.',
      S.deux + ' : les mêmes longueurs, donc encore ' + L + u + '.',
      'En tout : ' + L + ' + ' + L + ' + ' + L + ' = ' + total + u + '.'),
    erreurs: [
      [nb(1.5 * L) + u, 'C\'est ' + L + ' + ' + nb(m[0]) + ' : ' + deb + ', puis ' + S.puis + '. Le trajet continue après.'],
      [2 * L + u, S.seul + ' : ' + L + ' + ' + suite + ' ' + S.reste],
      [4 * L + u, 'C\'est deux fois ' + 2 * L + ' : toutes les longueurs ont été comptées deux fois, même la première. Mais ' + deb + ' ne se fait qu\'une fois.']]
  };
}});

/* 41 · Plus petit multiple commun. Le piège : répondre le produit, ou un multiple commun qui n'est pas le plus petit. */
const COUPLES41 = [[8, 12], [8, 20], [10, 15], [12, 16], [12, 20], [15, 20], [10, 25], [15, 25], [12, 30], [18, 24], [18, 30], [20, 25], [14, 21], [16, 24], [20, 30], [16, 20], [18, 27]];
/* L'exemple : deux lampes sur une même ligne de temps, de 0 à 40 secondes. */
const LAMPES = (() => {
  const x = t => 12 + t * 7.4, el = [
    ['texte', [2, 8], 'Lampe 1, toutes les 4 secondes', 'debut', 'gris'], ['texte', [2, 104], 'Lampe 2, toutes les 10 secondes', 'debut', 'gris'],
    ['ligne', [[x(0), 44], [x(40), 44]], 'gris'], ['ligne', [[x(0), 68], [x(40), 68]], 'gris'],
    ['ligne', [[x(20), 44], [x(20), 68]], 'ok'], ['ligne', [[x(40), 44], [x(40), 68]], 'tirets'], ['point', [x(0), 44]], ['point', [x(0), 68]]];
  const lampe = (pas, y, yTexte) => { for (let t = pas; t <= 40; t += pas) el.push(['point', [x(t), y], t === 20 ? 'ok' : ''], ['texte', [x(t), yTexte], String(t), 'milieu', t === 20 ? 'ok' : '']); };
  lampe(4, 44, 30); lampe(10, 68, 84);
  return dessin('Les allumages des deux lampes : ensemble à 20 secondes, puis à 40', 320, 112, el);
})();
OFF.ajouter(41, {theme: 'nombres', saisie: false, lecon: null, gen(R){
  const [p, g] = R.pick(COUPLES41), m = ppcm(p, g), k = m / g, rates = Array.from({length: k - 1}, (_, i) => (i + 1) * g);      // k ≥ 2 : g seul ne convient jamais
  const leurre = k > 2 ? (k - 1) * g : m - p, seul = k > 2 ? g : p, lautre = k > 2 ? p : g;                                      // dans une seule des deux tables
  const quatrieme = R.pick([leurre, 3 * m]);
  const deux = 'dans la table de ' + p + ' et dans la table de ' + g;
  const tard = ' est bien dans les deux tables, mais ce n\'est pas le premier. Reprends la table de ' + g + ' depuis le début, sans sauter de nombre.';
  const S = R.pick([
    {q: 'Quel est le plus petit nombre entier strictement positif que l\'on peut diviser par ' + p + ' et par ' + g + ' sans qu\'il y ait de reste ?',
     c: '« Strictement positif » veut dire plus grand que 0. Un nombre se divise par ' + p + ' sans reste quand il est dans la table de ' + p + '.\nOn cherche donc un nombre qui est à la fois ' + deux + '. Il y en a une infinité : on veut le plus petit.'},
    {q: 'Deux bus partent en même temps de la gare. Ensuite, il part un bus rouge toutes les ' + p + ' minutes et un bus bleu toutes les ' + g + ' minutes. Au bout de combien de minutes un bus rouge et un bus bleu partent-ils de nouveau ensemble, pour la première fois ?',
     c: 'Un bus rouge part quand le nombre de minutes est dans la table de ' + p + ', un bus bleu quand il est dans la table de ' + g + '.\nIls partent ensemble quand le nombre est dans les deux tables. Cela arrivera plusieurs fois : on veut la première.'},
    {q: 'On cherche un nombre entier, plus grand que 0, qui soit à la fois un multiple de ' + p + ' et un multiple de ' + g + '. Quel est le plus petit possible ?',
     c: 'Un multiple de ' + p + ', c\'est un nombre de la table de ' + p + '. On cherche donc un nombre qui est à la fois ' + deux + '.\nIl y en a une infinité : on veut le plus petit.'},
    {q: 'Les saucisses se vendent par paquets de ' + p + ' et les petits pains par paquets de ' + g + '. On veut exactement autant de saucisses que de petits pains. Combien faut-il de saucisses, au minimum ?',
     c: 'Le nombre de saucisses est dans la table de ' + p + ', le nombre de petits pains dans celle de ' + g + '. Comme on en veut autant, il faut un nombre présent dans les deux tables.\nPlusieurs nombres conviennent : « au minimum » veut dire qu\'on cherche le plus petit.'}
  ]);
  const table = (alt, dernier) => cases('La table de ' + g + ' : ' + rates.map(x => x + ', reste ' + x % p).join(' ; ') + alt, rates.map(x => [x, 'reste ' + x % p, 'gris']).concat([[dernier, 'reste 0', 'ok']]));
  return {
    q: S.q, a: nb(m), choix: qcm(nb(m), [nb(p * g), nb(2 * m), nb(quatrieme)]), fig: table(' ; ' + m + ', reste 0', m),
    aide: [
      S.c,
      ['Exemple : deux lampes s\'allument ensemble. Ensuite, l\'une s\'allume toutes les 4 secondes, l\'autre toutes les 10 secondes. Quand s\'allument-elles de nouveau ensemble ?\nOn avance dans la table du plus grand, 10, et on regarde si le nombre est aussi dans la table de 4.\n10 ? Non : 4 × 2 = 8 et 4 × 3 = 12. 20 ? Oui : 4 × 5 = 20.\nElles s\'allument donc ensemble au bout de 20 secondes.\n4 × 10 = 40 convient aussi, mais c\'est la deuxième fois, pas la première.', LAMPES],
      'Avance dans la table du plus grand, ' + g + ', et teste chaque nombre.\n' + g + ' est-il aussi dans la table de ' + p + ' ? Non : ' + p + ' × ' + Math.floor(g / p) + ' = ' + p * Math.floor(g / p) + ' et ' + p + ' × ' + (Math.floor(g / p) + 1) + ' = ' + p * (Math.floor(g / p) + 1) + '.\nQuel est le suivant dans la table de ' + g + ' ? Est-il dans la table de ' + p + ' ?',
      [(rates.length > 1 ? liste(rates) + ' ne conviennent pas' : g + ' ne convient pas') + ' : la division par ' + p + ' laisse un reste.\nAjoute encore ' + g + ' et vérifie que le résultat se divise par ' + p + '.\nTu peux aussi partir des réponses proposées : prends-les de la plus petite à la plus grande et garde la première qui se divise par ' + p + ' et par ' + g + '.',
       table(' ; puis le nombre cherché, reste 0', '?')]
    ],
    expl: lignes(
      'On avance dans la table de ' + g + ' jusqu\'au premier nombre qui est aussi dans la table de ' + p + '.',
      rates.map(x => x + ' ÷ ' + p + ' : il reste ' + x % p + '.').join(' ') + ' ' + m + ' ÷ ' + p + ' = ' + m / p + ' : ça tombe juste.',
      m + ' = ' + p + ' × ' + m / p + ' et ' + m + ' = ' + g + ' × ' + k + ', donc ' + m + ' est dans les deux tables.',
      'C\'est le premier, donc le plus petit : ' + m + '.'),
    erreurs: [
      [nb(p * g), 'C\'est ' + p + ' × ' + g + '. Le produit est toujours dans les deux tables, mais ici un nombre plus petit y est aussi. Avance dans la table de ' + g + '.'],
      [nb(2 * m), nb(2 * m) + tard],
      quatrieme === leurre ? [nb(leurre), leurre + ' est dans la table de ' + seul + ', mais pas dans celle de ' + lautre + ' : ' + leurre + ' ÷ ' + lautre + ' ne tombe pas juste.']
        : [nb(3 * m), nb(3 * m) + tard]]
  };
}});

/* 48 · Suite où l'on ajoute toujours le même nombre : deux termes connus, un troisième à trouver. Le piège : un ajout de trop, un de moins, ou doubler. */
/* Tous les termes d'une petite suite, un arc par ajout. */
function sauts(alt, v, pas, forts){
  const el = [], e = 40, x = i => 20 + i * e;
  v.forEach((y, i) => {
    el.push(['point', [x(i), 52], forts.includes(i) ? 'ok' : ''], ['texte', [x(i), 68], String(y), 'milieu', forts.includes(i) ? 'ok' : ''], ['texte', [x(i), 86], (i + 1) + (i ? 'e' : 'er'), 'milieu', 'gris']);
    if (i) el.push(['ligne', [0, 1, 2, 3, 4, 5, 6].map(k => [x(i - 1) + 3 + (e - 6) * k / 6, 46 - 18 * Math.sin(Math.PI * k / 6)])], ['texte', [x(i) - e / 2, 14], '+ ' + pas, 'milieu', 'gris']);
  });
  return dessin(alt, 320, 94, el);
}
/* Le 1er terme, celui qu'on connaît et celui qu'on cherche, avec le nombre d'ajouts sur chaque arc. */
function deuxSauts(alt, v, rangs, txt){
  const X = [26, 150, 290], arc = (a, b, y, h) => ['ligne', Array.from({length: 17}, (_, k) => [a + (b - a) * k / 16, y - h * Math.sin(Math.PI * k / 16)])];
  const el = [['ligne', [[X[0], 62], [X[2], 62]], 'gris'], arc(X[0] + 3, X[1] - 3, 34, 16), ['texte', [(X[0] + X[1]) / 2, 8], txt[0], 'milieu']];
  X.forEach((x, i) => el.push(['point', [x, 62], i === 2 ? 'ok' : ''], ['texte', [x, 46], String(v[i]), 'milieu', 'ok'], ['texte', [x, 78], rangs[i], 'milieu', 'gris']));
  if (txt[1]) el.push(arc(X[0] + 3, X[2] - 3, 90, -18), ['texte', [(X[0] + X[2]) / 2, 120], txt[1], 'milieu']);
  return dessin(alt, 320, txt[1] ? 128 : 86, el);
}
OFF.ajouter(48, {theme: 'nombres', saisie: false, lecon: 'alb-10-suites-recurrences', gen(R){
  let a, r, p; do { a = R.int(4, 16); r = R.int(2, 6); p = R.pick([6, 7, 8, 9, 11, 12]); } while (a === r || a === 2 * r || a === 7 || a + (2 * p - 1) * r > 110);      // a = r ou 2r : doubler tomberait sur un des choix
  const n = 2 * p, vp = a + (p - 1) * r, vn = a + (n - 1) * r, ecart = vp - a;
  const S = R.pick([
    {q: 'Dans une liste de nombres, on passe de chaque nombre au suivant en ajoutant toujours la même quantité. Le 1er nombre est ' + a + ' et le ' + p + 'e est ' + vp + '. Combien vaut le ' + n + 'e ?',
     c: 'On écrit des nombres à la suite. Pour passer de l\'un au suivant, on ajoute toujours la même chose, mais on ne te dit pas combien.', un: 'Le 1er nombre'},
    {q: 'Dans un théâtre, d\'une rangée à la suivante, il y a toujours le même nombre de fauteuils en plus. La 1re rangée a ' + a + ' fauteuils et la ' + p + 'e en a ' + vp + '. Combien de fauteuils la ' + n + 'e rangée a-t-elle ?', f: true,
     c: 'De rangée en rangée, on ajoute toujours le même nombre de fauteuils, mais on ne te dit pas combien.', un: 'La 1re rangée'},
    {q: 'Une suite avance d\'un pas régulier : on ajoute toujours le même nombre pour obtenir le terme suivant. Son 1er terme vaut ' + a + ' et son ' + p + 'e terme vaut ' + vp + '. Quelle est la valeur de son ' + n + 'e terme ?',
     c: 'Une suite, c\'est une liste de nombres dans l\'ordre. Chaque nombre de la liste s\'appelle un terme. Ici, on ajoute toujours la même chose, mais on ne te dit pas combien.', un: 'Le 1er terme'},
    {q: 'Un coureur augmente son entraînement du même nombre de kilomètres chaque semaine. La 1re semaine, il court ' + a + ' km, et la ' + p + 'e semaine, ' + vp + ' km. Combien de kilomètres court-il la ' + n + 'e semaine ?', f: true,
     c: 'De semaine en semaine, on ajoute toujours le même nombre de kilomètres, mais on ne te dit pas combien.', un: 'La 1re semaine'}
  ]);
  const le = S.f ? 'la ' : 'le ', au = S.f ? 'à la ' : 'au ', un = S.f ? '1re' : '1er', rangs = [un, p + 'e', n + 'e'], du = (S.f ? 'de la ' : 'du ') + un, Du = (S.f ? 'De la ' : 'Du ') + un;
  const trait = (x, fin) => deuxSauts('De ' + a + ' à ' + vp + ' en ' + (p - 1) + ' ajouts' + (fin ? ', puis de ' + a + ' ' + fin + ' en ' + (n - 1) + ' ajouts de ' + r : ''), [a, vp, x], rangs, [(p - 1) + ' ajouts', fin ? (n - 1) + ' ajouts de ' + r : '']);
  return {
    q: S.q, a: nb(vn), choix: qcm(nb(vn), [nb(vn - r), nb(2 * vp), nb(vn + r)]), fig: trait(vn, 'à ' + vn),
    aide: [
      S.c + '\nOn connaît ' + le + un + ' (' + a + ') et ' + le + p + 'e (' + vp + '). On te demande ' + le + n + 'e.\nLe piège : ' + n + ' est le double de ' + p + ', mais la réponse n\'est pas le double de ' + vp + '.',
      ['Exemple : une tirelire contient 5 € le 1er jour. On y ajoute chaque jour la même somme. Le 4e jour, elle contient 11 €. Combien contient-elle le 8e jour ?\nDu 1er au 4e jour, il y a 3 ajouts, pas 4. Ils font 11 − 5 = 6 €, donc un ajout vaut 6 ÷ 3 = 2 €.\nDu 1er au 8e jour, il y a 7 ajouts : 7 × 2 = 14 €. La tirelire contient 5 + 14 = 19 €.\nOn vérifie sur le dessin. Doubler 11 donnerait 22 : ce serait faux.\nL\'idée : compter les ajouts, pas les jours.',
       sauts('Les huit jours de la tirelire : 5, 7, 9, 11, 13, 15, 17, 19, avec 2 ajoutés chaque fois', [5, 7, 9, 11, 13, 15, 17, 19], 2, [0, 3, 7])],
      ['Compte les ajouts ' + du + ' ' + au + p + 'e : il y en a ' + (p - 1) + ', un de moins que ' + p + '.\nEnsemble, ils font passer de ' + a + ' à ' + vp + ', donc ils valent ' + vp + ' − ' + a + ' = ' + ecart + '.\nCombien vaut un seul ajout ?', trait('?')],
      ['Un ajout vaut ' + ecart + ' ÷ ' + (p - 1) + ' = ' + r + '.\nRepars ' + du + ' : jusqu\'' + au + n + 'e, il y a ' + (n - 1) + ' ajouts de ' + r + '.\nCalcule ' + a + ' + ' + (n - 1) + ' × ' + r + ', la multiplication en premier.', trait('?', 'au nombre cherché')]
    ],
    expl: lignes(
      Du + ' ' + au + p + 'e, il y a ' + (p - 1) + ' ajouts. Ils valent ' + vp + ' − ' + a + ' = ' + ecart + ' en tout.',
      'Un ajout vaut donc ' + ecart + ' ÷ ' + (p - 1) + ' = ' + r + '.',
      Du + ' ' + au + n + 'e, il y a ' + (n - 1) + ' ajouts : ' + (n - 1) + ' × ' + r + ' = ' + (n - 1) * r + '.',
      'On part de ' + a + ' : ' + a + ' + ' + (n - 1) * r + ' = ' + vn + '.'),
    erreurs: [
      [nb(vn - r), 'C\'est ' + a + ' + ' + (n - 2) + ' × ' + r + '. Recompte les ajouts ' + du + ' ' + au + n + 'e : il n\'y en a pas ' + (n - 2) + '.'],
      [nb(2 * vp), 'C\'est le double de ' + vp + '. Mais ' + (S.f ? 'de la ' : 'du ') + p + 'e ' + au + n + 'e, on n\'ajoute pas ' + vp + ' : cherche combien vaut un seul ajout.'],
      [nb(vn + r), 'C\'est ' + a + ' + ' + n + ' × ' + r + '. Mais ' + S.un.toLowerCase() + ' est déjà là, sans aucun ajout.']]
  };
}});

/* 54 · Nombre de diviseurs. Le piège : compter les multiplications au lieu des diviseurs, ou oublier 1 et le nombre lui-même. */
OFF.ajouter(54, {theme: 'nombres', saisie: false, lecon: 'alb-09-factorielles', gen(R){
  const N = R.pick([40, 42, 48, 50, 54, 56, 60, 63, 66, 70, 75, 80, 84, 88, 90, 96, 98, 108, 112, 120]);      // ni 72 (l'original) ni un carré
  const div = []; for (let d = 1; d <= N; d++) if (N % d === 0) div.push(d);
  const k = div.length, l = div.slice(0, k / 2).map(d => [d, N / d]), dernier = l[l.length - 1][0], rate = [2, 3, 4, 5, 7].find(d => N % d), e = div[1];
  const trop = R.int(0, 1) === 0 || k - 4 <= k / 2;
  const S = R.pick([
    {q: 'Combien de nombres entiers positifs divisent ' + N + ' sans laisser de reste ? (On compte aussi 1 et ' + N + '.)',
     c: 'Un nombre qui divise ' + N + ' sans reste s\'appelle un diviseur de ' + N + '. Par exemple ' + e + ' : ' + N + ' se partage en ' + e + ' parts égales.'},
    {q: 'Un pâtissier a ' + N + ' macarons. Il veut les ranger dans des boîtes qui en contiennent toutes le même nombre, sans qu\'il en reste. De 1 à ' + N + ' macarons par boîte, combien de tailles de boîtes sont possibles ?',
     c: 'Une taille de boîte convient si les ' + N + ' macarons se rangent sans reste, par exemple ' + e + ' par boîte. Un nombre comme celui-là s\'appelle un diviseur de ' + N + '.'},
    {q: 'On dresse la liste complète des diviseurs positifs de ' + N + ', de 1 jusqu\'à ' + N + '. Combien de nombres contient-elle ?',
     c: 'Un diviseur de ' + N + ', c\'est un nombre qui partage ' + N + ' sans reste. Par exemple ' + e + ' : ' + N + ' se partage en ' + e + ' parts égales.'}
  ]);
  return {
    q: S.q, a: nb(k), choix: qcm(nb(k), [nb(k / 2), nb(k - 2), nb(trop ? k + 2 : k - 4)]),
    aide: [
      S.c + '\nOn te demande combien il y en a en tout.\n1 et ' + N + ' comptent aussi : ce sont ceux qu\'on oublie le plus.',
      ['Exemple : on a 15 bonbons à mettre en sachets égaux. Combien de tailles de sachets sont possibles ?\nOn cherche dans l\'ordre les multiplications qui font 15 : 1 × 15. Avec 2, ça ne tombe pas juste. Puis 3 × 5. Avec 4, non plus. Ensuite viendrait 5 × 3 : déjà vu, on s\'arrête.\nChaque multiplication donne deux diviseurs. 3 × 5, par exemple, permet des sachets de 3 et des sachets de 5.\nOn a deux multiplications, donc 2 + 2 = 4 diviseurs : 1, 3, 5 et 15.',
       tableau('Les deux multiplications qui font 15 et les deux diviseurs que chacune donne', [['Multiplication', 'Diviseurs'], ['1 × 15', '1 et 15'], ['3 × 5', '3 et 5']], {cote: false})],
      'Cherche toutes les multiplications qui font ' + N + ', dans l\'ordre. La première est 1 × ' + N + '.\nEssaie ensuite 2, 3, 4, 5… et saute ceux qui ne tombent pas juste, comme ' + rate + '.\nArrête-toi quand tu retombes sur un nombre déjà écrit. Combien de multiplications as-tu ?',
      ['Voici toutes les multiplications qui font ' + N + '. Il y en a ' + l.length + '.\nChacune donne deux diviseurs différents. Combien cela fait-il de diviseurs en tout ?',
       tableau('Les multiplications qui font ' + N, [['Multiplication', 'Diviseurs']].concat(l.map(x => [x[0] + ' × ' + x[1], x[0] + ' et ' + x[1]])), {cote: false})]
    ],
    expl: lignes(
      'On écrit les multiplications qui font ' + N + ', en essayant 1, 2, 3, 4… dans l\'ordre.',
      l.map(x => x[0] + ' × ' + x[1]).join(' ; ') + '. Après ' + dernier + ', on retombe sur des nombres déjà écrits.',
      'Chacune donne deux diviseurs, donc il y en a ' + l.length + ' × 2 = ' + k + '.',
      'Les voici : ' + liste(div) + '.'),
    erreurs: [
      [nb(k / 2), 'C\'est le nombre de multiplications qui font ' + N + '. Mais on cherche les nombres qui conviennent : combien en donne ' + l[1][0] + ' × ' + l[1][1] + ', par exemple ?'],
      [nb(k - 2), 'Il en manque. Vérifie que tu as bien compté 1 et ' + N + ', qui conviennent aussi.'],
      trop ? [nb(k + 2), 'Il y en a trop : un nombre a été compté alors que la division ne tombe pas juste, ou une multiplication a été écrite deux fois.']
        : [nb(k - 4), 'Il en manque. Essaie les nombres dans l\'ordre, sans en sauter. Si ' + l[1][0] + ' convient, ' + l[1][1] + ' convient aussi, car ' + l[1][0] + ' × ' + l[1][1] + ' = ' + N + '.']]
  };
}});

/* 61 · Somme de fractions où tout s'annule en chaîne : 1/6 = 1/2 − 1/3, 1/12 = 1/3 − 1/4… Le piège : additionner les hauts et les bas, ou oublier le dernier morceau. */
const un = k => k === 1 ? '1' : '1/' + k;
/* L'escalier : chaque fraction devient une soustraction, et les colonnes du milieu s'annulent. t : [[nombre du bas, rang du premier morceau], … ou null pour « … »]. */
function escalier(alt, t){
  const el = [], larg = t.length > 3 ? 49 : 58, x = c => 98 + c * larg, y = i => 12 + i * 27; let c = 0, dernier = 0;
  t.forEach((l, i) => {
    if (!l){ el.push(['texte', [x(c) + larg / 2, y(i)], '…', 'milieu', 'gris'], ['texte', [20, y(i)], '…', 'milieu', 'gris']); c++; return; }
    const haut = i === 0, bas = i === t.length - 1, moins = '− ' + un(l[1] + 1);
    el.push(['texte', [2, y(i)], '1/' + l[0], 'debut'], ['texte', [60, y(i)], '=', 'milieu'], ['texte', [x(c), y(i)], un(l[1]), 'milieu', haut ? 'ok' : 'gris'], ['texte', [x(c + 1), y(i)], moins, 'milieu', bas ? 'ok' : 'gris']);
    if (!haut) el.push(['ligne', [[x(c) - 14, y(i) + 6], [x(c) + 14, y(i) - 6]]]);
    if (!bas) el.push(['ligne', [[x(c + 1) - 20, y(i) + 6], [x(c + 1) + 20, y(i) - 6]]]);
    c++; dernier = c;
  });
  const fin = y(t.length) + 6;
  el.push(['ligne', [[0, fin - 16], [320, fin - 16]], 'gris'], ['texte', [2, fin], 'Il reste', 'debut'], ['texte', [x(0), fin], un(t[0][1]), 'milieu', 'ok'], ['texte', [x(dernier), fin], '− ' + un(t[t.length - 1][1] + 1), 'milieu', 'ok']);
  return dessin(alt, 320, fin + 10, el);
}
OFF.ajouter(61, {theme: 'nombres', saisie: false, lecon: 'alb-02-calcul-mental', gen(R){
  const [d, f] = R.pick([[1, 6], [1, 7], [1, 8], [1, 9], [2, 5], [2, 6], [2, 7], [2, 8], [3, 7]]);      // [1, 5] : l'original ; 1/20 n'est jamais la dernière (étape 3)
  const rangs = Array.from({length: f - d + 1}, (_, i) => d + i), bas = rangs.map(k => k * (k + 1)), t = bas.map(b => '1/' + b), n = t.length, B = bas[n - 1];
  const a = fr(f + 1 - d, d * (f + 1)), partiel = fr(f - 1 - d, d * (f - 1)), sb = bas.reduce((x, y) => x + y, 0), naif = fr(n, sb), somme = t.join(' + ');
  const long = 'Les écrire toutes avec le même nombre en bas serait long, mais il y a un raccourci.';
  const S = R.pick([
    {q: 'Combien vaut la somme ' + somme + ' ?', c: 'On additionne ' + n + ' fractions. ' + long},
    {q: 'On verse de l\'eau dans une cuve vide pendant ' + n + ' jours. Le 1er jour, on verse ' + t[0] + ' de la cuve, puis ' + liste(t.slice(1)) + ' les jours suivants. Quelle fraction de la cuve est remplie à la fin ?', c: 'On ajoute ce qu\'on a versé chaque jour, donc on additionne ' + n + ' fractions. ' + long},
    {q: 'Calcule ' + somme + '. Quel résultat obtient-on ?', c: 'On additionne ' + n + ' fractions. ' + long}
  ]);
  const vus = t.slice(0, 4 - d);      // les fractions déjà écrites dans l'exemple, jusqu'à 1/12
  const M = ppcm(d, f + 1), calcul = un(d) + ' − ' + un(f + 1), haut = M / d - M / (f + 1);      // les deux morceaux qui restent, avec M en bas
  return {
    q: S.q, a, choix: qcm(a, [partiel, un(d), naif]),
    aide: [
      S.c + '\nIl vient des nombres du bas, qui ne sont pas pris au hasard : ' + bas.slice(0, 3).join(', ') + '…\nLa réponse est une fraction, elle aussi.',
      ['Exemple : on mange 1/2, puis 1/6, puis 1/12 d\'une tablette de 12 carreaux. Cela fait 6 + 2 + 1 = 9 carreaux sur 12, donc 3/4 de la tablette.\nLe raccourci : chaque fraction s\'écrit comme une soustraction. 6 = 2 × 3, et 1/6 = 1/2 − 1/3. Vérifie en carreaux : 1/2 en fait 6, 1/3 en fait 4, 1/6 en fait 2, et 6 − 4 = 2.\nDe même, 12 = 3 × 4, et 1/12 = 1/3 − 1/4. Et 1/2 = 1 − 1/2.\nOn met tout à la suite : 1 − 1/2 + 1/2 − 1/3 + 1/3 − 1/4. On retire 1/2, puis on le remet : on peut le barrer. Pareil pour 1/3.\nIl reste 1 − 1/4 = 3/4. On retrouve le même résultat.',
       escalier('Trois fractions écrites comme des soustractions. Les morceaux du milieu sont barrés, il reste 1 − 1/4', [[2, 1], [6, 2], [12, 3]])],
      liste(vus) + (vus.length > 1 ? ' sont' : ' est') + ' déjà dans l\'exemple. Voici la suivante : 20 = 4 × 5, donc 1/20 = 1/4 − 1/5.\nÀ toi pour la dernière, ' + t[n - 1] + '. Quels nombres qui se suivent donnent ' + B + ' quand on les multiplie ? Quelle soustraction cela donne-t-il ?',
      ['Mets tout à la suite. Chaque morceau retiré est remis juste après, donc on barre tout le milieu.\nIl ne reste que le premier morceau et le dernier. Calcule ' + calcul + (d === 1 ? ', en pensant que 1 = ' + M + '/' + M + '.' : ', avec ' + M + ' en bas des deux fractions.'),
       escalier('Les fractions écrites comme des soustractions. Tout le milieu est barré, il reste ' + calcul, [[bas[0], d], [bas[1], d + 1], null, [B, f]])]
    ],
    expl: lignes(
      'Les nombres du bas sont ' + rangs.slice(0, 3).map(k => k + ' × ' + (k + 1)).join(', ') + '… jusqu\'à ' + f + ' × ' + (f + 1) + '. Chaque fraction s\'écrit donc comme une soustraction.',
      t[0] + ' = ' + un(d) + ' − ' + un(d + 1) + ' ; ' + t[1] + ' = ' + un(d + 1) + ' − ' + un(d + 2) + ' ; … ; ' + t[n - 1] + ' = ' + un(f) + ' − ' + un(f + 1) + '.',
      'À la suite, tout le milieu s\'annule : on retire ' + un(d + 1) + ', puis on le remet, et ainsi de suite.',
      'Il reste ' + calcul + ' = ' + M / d + '/' + M + ' − ' + M / (f + 1) + '/' + M + ' = ' + frEgal(haut, M) + '.'),
    erreurs: [
      [partiel, 'C\'est la somme sans les deux dernières fractions, ' + t[n - 2] + ' et ' + t[n - 1] + '. Il faut aller jusqu\'au bout.'],
      [un(d), 'C\'est trop grand. Écris chaque fraction comme une soustraction, par exemple 1/20 = 1/4 − 1/5 : presque tout s\'annule, mais pas tout.'],
      [naif, 'On a additionné les hauts entre eux et les bas entre eux : ' + frEgal(n, sb) + '. Cela ne marche pas : 1/2 + 1/2 donnerait 2/4, alors que deux moitiés font 1.']]
  };
}});

/* 74 · Zéros à la fin de 1 × 2 × 3 × … Le piège : ne compter que les dizaines, ou oublier que 25 et 50 apportent deux fois le 5. */
OFF.ajouter(74, {theme: 'nombres', saisie: false, lecon: 'alb-09-factorielles', gen(R){
  const N = R.pick([26, 27, 28, 29, 32, 34, 35, 36, 38, 40, 42, 45, 47, 48, 52, 55, 58, 60, 62]);      // 30 : l'original
  const c = Math.floor(N / 5), v = Math.floor(N / 25), dix = Math.floor(N / 10), rep = c + v, P = '1 × 2 × 3 × … × ' + N;
  const cinq = Array.from({length: c}, (_, i) => 5 * (i + 1)), dizaines = Array.from({length: dix}, (_, i) => 10 * (i + 1));
  const S = R.pick([
    {q: 'On multiplie entre eux tous les nombres entiers de 1 à ' + N + ' : ' + P + '. On écrit le résultat en entier. Combien de zéros y a-t-il à la fin ?',
     c: 'On multiplie tous les nombres de 1 à ' + N + '. Ce produit a un nom : « factorielle ' + N + ' ».'},
    {q: 'Le nombre ' + P + ' s\'appelle « factorielle ' + N + ' ». Combien de zéros trouve-t-on à la fin de ce nombre, une fois le calcul fait ?',
     c: '« Factorielle ' + N + ' », c\'est le produit de tous les nombres de 1 à ' + N + '. Par exemple, factorielle 5, c\'est 1 × 2 × 3 × 4 × 5 = 120.'},
    {q: 'Il y a ' + P + ' façons de ranger ' + N + ' livres différents côte à côte sur une étagère. Une fois ce nombre calculé, combien de zéros a-t-il à la fin ?',
     c: 'Le nombre de rangements est le produit de tous les nombres de 1 à ' + N + '. Ce produit a un nom : « factorielle ' + N + ' ».'}
  ]);
  const doubles = v > 1 ? '25 = 5 × 5 et 50 = 2 × 5 × 5' : '25 = 5 × 5';
  return {
    q: S.q, a: nb(rep), choix: qcm(nb(rep), [nb(dix), nb(c), nb(c + dix)]),
    aide: [
      S.c + '\nLe résultat est gigantesque : inutile de le calculer. On veut seulement savoir combien de zéros se suivent à la fin. ' + nb(3500) + ', par exemple, finit par 2 zéros.\nOn pense tout de suite à ' + (dix > 3 ? '10, 20, 30…' : liste(dizaines) + '.') + ' Mais 2 × 5 = 10 donne un zéro, lui aussi.',
      ['Exemple : 1 × 2 × 3 × … × 10, c\'est ' + nb(3628800) + '. Ce nombre finit par 2 zéros. D\'où viennent-ils ?\nMultiplier par 10 ajoute un zéro à la fin, et 10 = 2 × 5. Il faut donc un 2 et un 5 pour faire un zéro.\nDans le dessin, on trouve huit fois le 2, mais seulement deux fois le 5 : dans 5 et dans 10. Deux 5, donc deux zéros.\nCe sont donc les 5 qu\'il faut compter. Un nombre peut en apporter deux : 25 = 5 × 5, et 4 × 25 = 100 finit bien par deux zéros.',
       cases('Les nombres de 1 à 10 avec les 2 et les 5 qu\'ils apportent', [[1, ' '], [2, '2'], [3, ' '], [4, '2 × 2'], [5, '5', 'ok'], [6, '2 × 3'], [7, ' '], [8, '2 × 2 × 2'], [9, ' '], [10, '2 × 5', 'ok']])],
      'Les nombres qui apportent un 5 sont ceux de la table de 5 : 5, 10, 15… jusqu\'à ' + 5 * c + '. Combien y en a-t-il ?\nRegarde ensuite ta liste : ' + (v > 1 ? 'lesquels en apportent deux ?' : 'lequel en apporte deux ?'),
      ['La table de 5 donne ' + c + ' nombres, donc déjà ' + c + ' fois le 5.\n' + doubles + (v > 1 ? ' en apportent chacun un de plus.' : ' en apporte un de plus.') + '\nIl y a autant de zéros que de 5 : compte-les tous.',
       cases('Les nombres de la table de 5 jusqu\'à ' + N + ', avec le nombre de 5 que chacun apporte', cinq.map(k => [k, k % 25 ? 'un 5' : 'deux 5', k % 25 ? '' : 'ok']))]
    ],
    expl: lignes(
      'Un zéro à la fin vient de 10 = 2 × 5. Les 2 ne manquent pas, car un nombre sur deux est pair. On compte donc les 5.',
      'La table de 5 va jusqu\'à ' + 5 * c + ' = 5 × ' + c + '. Cela fait ' + c + ' nombres qui apportent un 5.',
      doubles + (v > 1 ? ' en apportent chacun un de plus' : ' en apporte un de plus') + ' : ' + c + ' + ' + v + ' = ' + rep + '.',
      'Le résultat finit donc par ' + rep + ' zéros.'),
    erreurs: [
      [nb(dix), 'On a compté seulement ' + liste(dizaines) + '. Mais 5 ou 15 donnent aussi un zéro, dès qu\'on les multiplie par un nombre pair : 15 × 2 = 30.'],
      [nb(c), 'C\'est le nombre de multiples de 5, comme si chacun donnait un seul zéro. Calcule 4 × 25 : combien de zéros vois-tu ?'],
      [nb(c + dix), 'On a compté la table de 5, puis encore la table de 10. Mais ' + (dix > 3 ? '10, 20, 30…' : liste(dizaines)) + ' sont déjà dans la table de 5.']]
  };
}});
})();
