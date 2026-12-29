/* ===== Maths · Objectif Albert School : tests d'entraînement, partie « Algèbre et fonctions » =====
   Onze questions : n° 3, 18, 24, 28, 36, 39, 43, 56, 63, 69 et 76 de la banque (socle et contrat : albert-off.js).
   Quand un énoncé contient un x, l'aide le remplace tout de suite par des nombres, un objet ou un dessin. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {norm, nb, sup, lignes, qcm, voisins} = OFF.outils;
const {tableau, cases, chaine, barres, dessin} = OFF.fig;

const MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six'];
/* Prix : « 3 € », « 2,50 € ». */
const eu = x => (Number.isInteger(x) ? nb(x) : x.toFixed(2).replace('.', ',')) + ' €';
/* Points d'une courbe entre u et v. X, Y : des nombres aux pixels. */
const courbe = (f, u, v, X, Y) => Array.from({length: 33}, (_, i) => u + (v - u) * i / 32).map(t => [X(t), Y(f(t))]);
/* Carré coupé en quatre : c = les deux morceaux du côté, t = [grand carré, bande, petit carré] ; g et p : tailles en pixels. */
function carre4(alt, c, t, g, p){
  const x = Math.max(24, Math.max(String(c[0]).length, String(c[1]).length) * 7.4 + 12), y = 22, r = (a, b, l, h) => [[a, b], [a + l, b], [a + l, b + h], [a, b + h]];
  return dessin(alt, x + g + p + 4, y + g + p + 4, [
    ['forme', r(x + g, y, p, g), 'plein'], ['forme', r(x, y + g, g, p), 'plein'], ['forme', r(x, y, g, g)], ['forme', r(x + g, y + g, p, p)],
    ['texte', [x + g / 2, 10], c[0], 'milieu'], ['texte', [x + g + p / 2, 10], c[1], 'milieu'], ['texte', [x - 7, y + g / 2], c[0], 'fin'], ['texte', [x - 7, y + g + p / 2], c[1], 'fin'],
    ['texte', [x + g / 2, y + g / 2], t[0], 'milieu'], ['texte', [x + g + p / 2, y + g / 2], t[1], 'milieu'], ['texte', [x + g / 2, y + g + p / 2], t[1], 'milieu'], ['texte', [x + g + p / 2, y + g + p / 2], t[2], 'milieu']]);
}
/* Règle graduée de u à v. noms : les nombres écrits dessous ; sauts : [de, à, texte, marque, étage], une distance dessinée au-dessus. */
function regle(alt, u, v, noms, sauts){
  const X = t => 14 + (t - u) * 272 / (v - u), y = 32 + 30 * (Math.max(...sauts.map(z => z[4] || 1)) - 1), el = [['ligne', [[4, y], [296, y]], 'gris']];
  for (let t = u; t <= v; t++) el.push(['ligne', [[X(t), y - 4], [X(t), y + 4]], 'gris']);
  noms.forEach(t => el.push(['texte', [X(t), y + 17], nb(t), 'milieu']));
  sauts.forEach(([a, b, t, m, e]) => { const h = y + 14 - 30 * (e || 1); el.push(['ligne', [[X(a), y - 7], [X(a), h], [X(b), h], [X(b), y - 7]], m], ['texte', [(X(a) + X(b)) / 2, h - 9], t, 'milieu', m]); });
  return dessin(alt, 300, y + 26, el);
}
/* Une seule raison par choix : la première donnée. L'app laisse ensuite un second essai : la raison aiguille, sans donner la réponse. */
const raisons = (...t) => t.filter((x, i) => x && t.findIndex(y => y && norm(y[0]) === norm(x[0])) === i);

/* 3 · Trouver l'exposant avec une base, puis s'en servir avec une autre. */
OFF.ajouter(3, {theme: 'algebre', saisie: true, lecon: 'alb-18-puissances', gen(R){
  /* [base connue, base demandée, exposant]. Jamais 2 avec 3 : c'est l'exemple, et ce sont les nombres de l'original.
     Jamais 3 puissance x = 81 : c'est le début de l'original. Jamais l'exposant 3 : c'est celui de l'exemple. */
  const [p, q, k] = R.pick([[5, 2, 4], [2, 5, 4], [5, 3, 4], [5, 4, 4], [10, 2, 4], [2, 10, 4], [10, 3, 4], [4, 5, 4], [4, 3, 4], [4, 10, 5],
    [4, 10, 4], [10, 4, 4], [5, 10, 4], [10, 5, 4], [10, 2, 5], [2, 10, 5], [10, 3, 5], [3, 10, 5]]);
  const N = Math.pow(p, k), v = Math.pow(q, k), a = nb(v), mot = MOTS[k];
  const suite = (b, n) => Array.from({length: n}, (_, i) => nb(Math.pow(b, i + 1))), prod = (b, n) => Array(n || k).fill(b).join(' × ');
  const debut = p + ', puis ' + p + ' × ' + p + ' = ' + nb(p * p) + ', puis ' + nb(p * p) + ' × ' + p + '…';
  const m = p === 2 ? 3 : 2;                                      // 2² et 2 × 2 sont égaux : avec 2, on montre 2³
  const x = {
    q: R.pick(['Le nombre x vérifie ' + p + 'ˣ = ' + nb(N) + '. Combien vaut ' + q + 'ˣ ?',
               'On sait que ' + p + 'ˣ = ' + nb(N) + '. On garde le même nombre x. Combien fait ' + q + 'ˣ ?']),
    t: ['x', p + 'ˣ', q + 'ˣ'],
    c: 'x est un nombre caché, écrit en petit : un exposant. Il dit combien de ' + p + ' on multiplie entre eux. Par exemple, ' + p + sup(m) + ' = ' + prod(p, m) + ' : ' + MOTS[m] + ' ' + p + '.\nCherche d\'abord le x qui donne ' + p + 'ˣ = ' + nb(N) + '. Calcule ensuite ' + q + 'ˣ avec ce même x.\nAttention : ' + p + sup(m) + ' n\'est pas ' + p + ' × ' + m + '.',
    d: 'Remplis la ligne des ' + p + ' : ' + debut + '\nContinue jusqu\'à ' + nb(N) + '. Dans quelle colonne arrives-tu ? Son numéro, c\'est x.',
    f: nb(N) + ' est dans la colonne ' + k + ', donc x = ' + k + '.\nRemplis maintenant la ligne des ' + q + ' jusqu\'à la même colonne : ' + prod(q) + '. Combien trouves-tu ?',
    e: ['On écrit ' + nb(N) + ' avec des ' + p + ' : ' + prod(p) + ' = ' + nb(N) + '. On a écrit ' + mot + ' ' + p + ', donc x = ' + k + '.',
        'On garde x = ' + k + ' : ' + q + 'ˣ devient ' + q + sup(k) + ', c\'est-à-dire ' + prod(q) + '.'],
    r: 'Donc ' + q + 'ˣ = ' + a + '.'
  };
  const S = R.pick([x, x,
    {q: 'Deux colonies de bactéries partent chacune d\'une seule bactérie. Chaque jour, la première est multipliée par ' + p + ' et la seconde par ' + q + '. Le jour où la première compte ' + nb(N) + ' bactéries, combien la seconde en compte-t-elle ?',
     t: ['Jour', '1re', '2e'],
     c: 'Chaque colonie démarre avec 1 bactérie. Chaque jour, on multiplie : on n\'ajoute pas.\nLa première compte ' + nb(N) + ' bactéries un certain jour, mais on ne te dit pas lequel. Cherche d\'abord ce jour, puis compte la seconde colonie ce jour-là.\nLa réponse est un nombre de bactéries.',
     d: 'Suis la première colonie jour après jour : ' + debut + '\nContinue jusqu\'à ' + nb(N) + '. Quel jour est-ce ?',
     f: 'La première colonie arrive à ' + nb(N) + ' le jour ' + k + '.\nSuis la seconde jusqu\'au même jour. On multiplie ' + mot + ' fois de suite par ' + q + ' : ' + prod(q) + '. Combien de bactéries compte-t-elle ?',
     e: ['On suit la première colonie : ' + suite(p, k).join(', puis ') + '. On arrive donc au jour ' + k + '.',
         'Ce jour-là, la seconde a été multipliée ' + mot + ' fois de suite par ' + q + ' : ' + prod(q) + '.'],
     r: 'La seconde colonie compte donc ' + a + ' bactéries.'},
    {q: 'On coupe une feuille en ' + p + '. À l\'étape suivante, on coupe chaque morceau en ' + p + ', et ainsi de suite, jusqu\'à obtenir ' + nb(N) + ' morceaux. Avec une autre feuille, on fait le même nombre d\'étapes, mais on coupe toujours en ' + q + '. Combien de morceaux obtient-on ?',
     t: ['Étape', 'En ' + p, 'En ' + q],
     c: 'À chaque étape, tous les morceaux sont coupés : leur nombre est multiplié. On ne fait pas une addition.\nLa première feuille donne ' + nb(N) + ' morceaux, mais on ne te dit pas en combien d\'étapes. Cherche ce nombre d\'étapes, puis fais-en autant avec la seconde feuille.\nLa réponse est un nombre de morceaux.',
     d: 'Compte les étapes de la première feuille : ' + debut + '\nContinue jusqu\'à ' + nb(N) + '. Combien d\'étapes as-tu comptées ?',
     f: 'Il faut ' + k + ' étapes pour arriver à ' + nb(N) + ' morceaux.\nFais aussi ' + k + ' étapes avec la seconde feuille : ' + prod(q) + '. Combien de morceaux obtient-on ?',
     e: ['On compte les étapes de la première feuille : ' + suite(p, k).join(', puis ') + '. Il en faut ' + k + '.',
         'Avec la seconde feuille, on multiplie donc ' + mot + ' fois de suite par ' + q + ' : ' + prod(q) + '.'],
     r: 'On obtient donc ' + a + ' morceaux.'}]);
  const moins = Math.pow(q, k - 1), racine = Math.sqrt(N);
  const deuxLignes = fin => tableau('Les deux lignes, jusqu\'à ' + nb(N), [[S.t[0]].concat(suite(1, k).map((_, i) => String(i + 1))),
    [S.t[1]].concat(suite(p, k - 1), [[nb(N), 'ok']]), [S.t[2]].concat(suite(q, k - 1), [[fin, 'ok']])]);
  const choix = qcm(a, [nb(moins), nb(N / p), k % 2 ? null : nb(racine), nb(q * k)], voisins(v));
  return {
    q: S.q, a, choix,
    aide: [
      S.c,
      ['Exemple : une feuille est pliée en deux, plusieurs fois, et on compte 8 épaisseurs. Pliée 1 fois, elle en a 2. Pliée 2 fois, 2 × 2 = 4. Pliée 3 fois, 4 × 2 = 8. On l\'a donc pliée 3 fois.\nUne autre feuille est pliée en trois, 3 fois aussi : 3 épaisseurs, puis 3 × 3 = 9, puis 9 × 3 = 27.\nCela s\'écrit 2³ = 8 et 3³ = 27. Le petit 3 dit combien de fois on plie : c\'est pareil pour les deux feuilles.',
       tableau('Le nombre d\'épaisseurs quand on plie 1, 2 et 3 fois', [['Pliée', '1 fois', '2 fois', '3 fois'], ['En deux', '2', '4', ['8', 'ok']], ['En trois', '3', '9', ['27', 'ok']]])],
      [S.d, tableau('Le début du calcul avec ' + p, [[S.t[0], '1', '2', '3', '4', '5'], [S.t[1], nb(p), nb(p * p), '?', '?', '?']])],
      [S.f, deuxLignes('?')]
    ],
    fig: deuxLignes(a),
    expl: lignes(S.e[0], S.e[1], suite(q, k).slice(1).map((y, i) => nb(Math.pow(q, i + 1)) + ' × ' + q + ' = ' + y).join(', puis ') + '.', S.r),
    erreurs: raisons(
      [nb(moins), 'C\'est ' + prod(q, k - 1) + '. Recompte combien de ' + p + ' il faut multiplier entre eux pour faire ' + nb(N) + '.'],
      [nb(N / p), 'C\'est ' + nb(N) + ' ÷ ' + p + '. Mais on ne cherche pas une division : on compte combien de ' + p + ' il faut multiplier pour arriver à ' + nb(N) + '.'],
      k % 2 ? null : [nb(racine), 'C\'est le nombre qui donne ' + nb(N) + ' quand on le multiplie par lui-même. Ici, on compte combien de ' + p + ' il faut multiplier.'],
      [nb(q * k), 'C\'est ' + q + ' × ' + k + ', comme si on ajoutait ' + q + ' à chaque fois. Ici, on multiplie par ' + q + ' à chaque fois.'])
  };
}});

/* 18 · Une parabole posée sur l'axe : le trinôme est un carré, et le coefficient du milieu a deux signes possibles. */
OFF.ajouter(18, {theme: 'algebre', saisie: false, lecon: 'alb-11-equations-carre', gen(R){
  const r = R.int(4, 12), c = nb(r * r), d = 2 * r, T = 'x² + bx + ' + c;                          // jamais 3 (l'original), ni 1 (l'exemple)
  const deux = n => 'b = ' + n + ' ou b = −' + n, a = deux(d);
  const S = R.pick([
    {q: 'La parabole d\'équation y = ' + T + ' ne touche l\'axe des abscisses qu\'une seule fois. Donne toutes les valeurs que peut prendre b.',
     c: 'Une parabole est une courbe en forme de U. L\'axe des abscisses est la ligne horizontale, là où y vaut 0.', s: 'La courbe touche l\'axe une seule fois'},
    {q: 'L\'équation ' + T + ' = 0 a une seule solution. Donne toutes les valeurs que peut prendre b.',
     c: 'Si on remplace x par des nombres, le calcul donne des hauteurs qui dessinent un U. L\'équation a une solution à chaque endroit où ce U touche la ligne 0.', s: 'L\'équation a une seule solution'},
    {q: 'Une rampe de skate a la forme d\'un U. Sur le plan, elle suit la courbe y = ' + T + ', et le sol est l\'axe des abscisses. La rampe touche le sol en un seul point. Donne toutes les valeurs que peut prendre b.',
     c: 'La courbe est la rampe, en forme de U. L\'axe des abscisses est le sol, là où y vaut 0.', s: 'La rampe touche le sol une seule fois'},
    {q: 'Le câble d\'un pont suspendu suit la courbe y = ' + T + '. La route est l\'axe des abscisses. Le câble touche la route en un seul point. Donne toutes les valeurs que peut prendre b.',
     c: 'La courbe est le câble, en forme de U. L\'axe des abscisses est la route, là où y vaut 0.', s: 'Le câble touche la route une seule fois'}]);
  const X = t => 150 + 38 * t, Y = z => 128 - 25 * z;
  const u = (m, b, k) => ['ligne', courbe(t => t * t, -1, 1, t => m + 34 * t, z => b - 54 * z), k];
  return {
    q: S.q, a, choix: qcm(a, ['b = ' + d + ' uniquement', deux(r), 'b = ' + nb(d * d)]),
    aide: [
      [S.c + '\nOn veut un U posé sur cette ligne : ni trop haut, ni trop bas. C\'est celui du milieu.\nb est un nombre à trouver. Attention au mot « toutes » : plusieurs valeurs de b peuvent marcher.',
       dessin('Trois courbes en U : au-dessus de la ligne, posée dessus en un point, et passant au travers en deux points', 300, 126, [
         ['ligne', [[6, 82], [294, 82]], 'gris'], u(52, 62), u(150, 82, 'ok'), u(248, 100),
         ['point', [150, 82], 'ok'], ['point', [228.4, 82]], ['point', [267.6, 82]],
         ['texte', [52, 117], 'aucun point', 'milieu'], ['texte', [150, 117], 'un seul point', 'milieu', 'ok'], ['texte', [248, 117], 'deux points', 'milieu']])],
      ['Exemple : la courbe y = x² + bx + 1 touche la ligne une seule fois. Que vaut b ?\nLe 1 de la fin, c\'est 1 × 1. On essaie donc (x + 1) × (x + 1). Ce produit ne vaut 0 que si x + 1 vaut 0, donc pour x = −1 : un seul point.\nLe carré du dessin a pour côté x + 1. Ses quatre morceaux sont x², x, x et 1. En tout : x² + 2x + 1, donc b = 2.\nOn vérifie : x = −1 donne 1 − 2 + 1 = 0. Juste à côté, x = −2 et x = 0 donnent 1 : la courbe remonte.\nMais 1, c\'est aussi (−1) × (−1). Avec (x − 1) × (x − 1), le milieu devient −2x : b = −2 marche aussi. On vérifie : x = 1 donne 1 − 2 + 1 = 0.',
       carre4('Un carré de côté x + 1, coupé en quatre morceaux : x², x, x et 1', ['x', '1'], ['x²', 'x', '1'], 76, 32) +
       dessin('Deux courbes en U posées sur la ligne : l\'une en −1 avec b = 2, l\'autre en 1 avec b = −2', 300, 156, [
         ['ligne', [[14, Y(0)], [286, Y(0)]], 'gris'], ['ligne', courbe(t => (t + 1) * (t + 1), -3, 1, X, Y), 'ok'], ['ligne', courbe(t => (t - 1) * (t - 1), -1, 3, X, Y)],
         ['point', [X(-1), Y(0)], 'ok'], ['point', [X(1), Y(0)]], ['point', [X(-2), Y(1)], 'ok'], ['point', [X(0), Y(1)], 'ok'],
         ['texte', [X(-1), 146], '−1', 'milieu'], ['texte', [X(1), 146], '1', 'milieu'], ['texte', [X(-3), 13], 'b = 2', 'milieu', 'ok'], ['texte', [X(3), 13], 'b = −2', 'milieu']])],
      'Regarde le nombre de la fin : ' + c + '. Dans l\'exemple, le 1 de la fin venait de 1 × 1.\nQuel nombre, multiplié par lui-même, donne ' + c + ' ? C\'est lui qui va dans les deux parenthèses.',
      [c + ' vient de ' + r + ' × ' + r + ', et aussi de (−' + r + ') × (−' + r + '). Le U se pose donc avec (x + ' + r + ') × (x + ' + r + '), ou de l\'autre côté avec (x − ' + r + ') × (x − ' + r + ').\nLe dessin montre la première multiplication. Compte les x des deux bandes colorées : c\'est b.\nEt avec le signe moins, que devient b ?',
       carre4('Un carré de côté x + ' + r + ', coupé en quatre morceaux', ['x', String(r)], ['x²', r + 'x', c], 104, 46)]
    ],
    expl: lignes(
      S.s + ' quand ' + T + ' s\'écrit comme une parenthèse multipliée par elle-même. Comme ' + c + ' = ' + r + ' × ' + r + ', c\'est (x + ' + r + ') × (x + ' + r + ') ou (x − ' + r + ') × (x − ' + r + ').',
      'Le premier donne x² + ' + r + 'x + ' + r + 'x + ' + c + ' : b = ' + r + ' + ' + r + ' = ' + d + '.',
      'Le second donne x² − ' + r + 'x − ' + r + 'x + ' + c + ' : b = −' + d + '.',
      'On vérifie b = ' + d + ' : x = −' + r + ' donne ' + c + ' − ' + nb(d * r) + ' + ' + c + ' = 0, et juste à côté, x = −' + (r - 1) + ' donne ' + nb((r - 1) * (r - 1)) + ' − ' + nb(d * (r - 1)) + ' + ' + c + ' = 1.',
      'Donc ' + a + '.'),
    erreurs: raisons(
      ['b = ' + d + ' uniquement', 'Il manque une valeur. Avec b = ' + d + ', on a (x + ' + r + ') × (x + ' + r + '). Que devient b avec (x − ' + r + ') × (x − ' + r + ') ?'],
      [deux(r), c + ' vient bien de ' + r + ' × ' + r + '. Mais ' + r + ' n\'est pas encore b. Calcule (x + ' + r + ') × (x + ' + r + ') : combien de x trouves-tu en tout ?'],
      ['b = ' + nb(d * d), 'C\'est 4 × ' + c + ', la valeur de b × b. Mais on te demande b, pas b × b.'])
  };
}});

/* 24 · Trois côtés à fermer, le quatrième est déjà là : la plus grande aire partage la longueur disponible en deux moitiés. */
OFF.ajouter(24, {theme: 'algebre', saisie: true, lecon: 'alb-30-fonctions-variations', gen(R){
  const S = R.pick([
    {L: [44, 48, 60, 80, 100, 120, 160, 200], q: ['Sur une plage, on délimite une zone de baignade rectangulaire avec ', ' m de corde flottante. Le bord du sable sert de quatrième côté : il n\'a pas besoin de corde. Quelle est la plus grande aire possible pour cette zone, en m² ?'],
     mat: 'corde', mur: 'sable', le: 'le sable'},
    {L: [20, 24, 28, 32, 36, 44, 48], q: ['Un café installe une terrasse rectangulaire contre sa façade, avec ', ' m de barrières. Il ne met rien le long de la façade. Quelle est la plus grande aire possible pour cette terrasse, en m² ?'],
     mat: 'barrières', mur: 'façade', le: 'la façade'},
    {L: [36, 44, 48, 60, 80, 100, 120, 160, 200], q: ['Pour un concert, on ferme une zone rectangulaire devant la scène avec ', ' m de barrières. La scène forme un des côtés, sans barrière. Quelle est la plus grande aire possible pour cette zone, en m² ?'],
     mat: 'barrières', mur: 'scène', le: 'la scène'}]);
  const L = R.pick(S.L), m = L / 4, A = 2 * m * m, pas = {20: 1, 24: 2, 28: 2, 32: 2, 36: 3, 44: 3, 48: 4, 60: 5, 80: 5, 100: 5, 120: 10, 160: 10, 200: 10}[L];
  const m2 = x => nb(x) + ' m²', a = m2(A), Le = S.le[0].toUpperCase() + S.le.slice(1);
  /* Un rectangle qui respecte l'énoncé sans être le meilleur : le carré si L est divisible par 3, sinon un rectangle trop étroit. */
  const w = L % 3 === 0 ? L / 3 : m % 2 ? m - 2 : m / 2, z = L - 2 * w;
  const plan = (alt, cote, bas) => dessin(alt, 270, 132, [
    ['ligne', [[66, 30], [66, 104], [204, 104], [204, 30]], 'ok'], ['ligne', [[40, 30], [230, 30]], 'gris'],
    ['texte', [135, 16], S.mur + ' : 0 m', 'milieu', 'gris'], ['texte', [58, 67], cote, 'fin'], ['texte', [212, 67], cote, 'debut'], ['texte', [135, 120], bas, 'milieu']]);
  const ligne = x => [x, 2 * x, L - 2 * x].map(y => nb(y) + ' m').concat(m2(x * (L - 2 * x))), w1 = m - 2 * pas, w2 = m - pas;
  return {
    q: S.q.join(nb(L)), a, s: nb(A), choix: qcm(a, [m2(m * m), m2(w * z), m2(4 * m * m)]),
    aide: [
      ['Les ' + L + ' m de ' + S.mat + ' font trois côtés seulement : deux largeurs et une longueur. ' + Le + ' fait le quatrième.\nOn peut choisir un rectangle étroit ou un rectangle large. Son aire, c\'est largeur × longueur : elle change à chaque fois.\nTu cherches la plus grande de toutes ces aires, en m². Ne choisis pas un carré sans vérifier.',
       plan('Un rectangle : ' + S.le + ' en haut, une largeur de chaque côté, une longueur en bas', 'largeur', 'longueur')],
      ['Exemple : avec 12 allumettes, on forme un rectangle contre le bord d\'une table. Le bord fait le quatrième côté.\nLargeur 1 : les deux largeurs prennent 2 allumettes, il en reste 10 pour la longueur. L\'aire est 1 × 10 = 10 petits carrés.\nLargeur 2 : les deux largeurs prennent 4 allumettes, il en reste 8. L\'aire est 2 × 8 = 16.\nLe tableau montre tous les rectangles possibles. L\'aire monte jusqu\'à 18, puis redescend. Le carré, 4 sur 4, ne donne que 16.\nDans le meilleur, les deux largeurs prennent 6 allumettes, et la longueur 6 aussi : moitié, moitié.',
       tableau('Les cinq rectangles possibles avec 12 allumettes', [['Largeur', '2 largeurs', 'Longueur', 'Aire'], ['1', '2', '10', '10'], ['2', '4', '8', '16'], ['3', '6', '6', '18'].map(x => [x, 'ok']), ['4', '8', '4', '16'], ['5', '10', '2', '10']], {cote: false})],
      ['Essaie une largeur de ' + w1 + ' m. Les deux largeurs prennent ' + 2 * w1 + ' m, il reste ' + L + ' − ' + 2 * w1 + ' = ' + (L - 2 * w1) + ' m pour la longueur. L\'aire est ' + w1 + ' × ' + (L - 2 * w1) + ' = ' + ligne(w1)[3] + '.\nRefais ce calcul avec une largeur de ' + w2 + ' m. Quelle longueur reste-t-il ? L\'aire est-elle plus grande ?',
       tableau('Le début du tableau des largeurs', [['Largeur', '2 largeurs', 'Longueur', 'Aire'], ligne(w1)].concat([w2, m, m + pas].map(x => [x + ' m', '?', '?', '?'])), {cote: false})],
      ['Comme dans l\'exemple, le meilleur partage est moitié, moitié : ' + 2 * m + ' m pour la longueur, ' + 2 * m + ' m pour les deux largeurs.\nUne seule largeur mesure donc ' + 2 * m + ' ÷ 2 = ' + m + ' m.\nIl reste à calculer l\'aire de ce rectangle.',
       plan('Le meilleur rectangle : ' + m + ' m de large et ' + 2 * m + ' m de long', m + ' m', 2 * m + ' m')]
    ],
    expl: lignes(
      'Les ' + L + ' m font deux largeurs et une longueur. L\'aire est la plus grande quand on les partage en deux moitiés.',
      'La longueur prend ' + L + ' ÷ 2 = ' + 2 * m + ' m. Les deux largeurs prennent les ' + 2 * m + ' m qui restent, soit ' + m + ' m chacune.',
      'L\'aire vaut ' + m + ' × ' + 2 * m + ' = ' + m2(A) + '.',
      'Juste à côté, c\'est moins : ' + (m - 1) + ' × ' + (2 * m + 2) + ' = ' + nb(A - 2) + ' et ' + (m + 1) + ' × ' + (2 * m - 2) + ' = ' + nb(A - 2) + '.',
      'La plus grande aire est donc ' + a + '.'),
    erreurs: raisons(
      [m2(m * m), 'C\'est ' + m + ' × ' + m + ', comme si on faisait les quatre côtés d\'un carré. Ici, ' + S.le + ' fait un côté : les ' + L + ' m ne servent qu\'à trois côtés.'],
      [m2(w * z), (w === z ? 'C\'est un carré de ' + w + ' m de côté' : 'C\'est un rectangle de ' + w + ' m sur ' + z + ' m') + '. Il utilise bien ' + L + ' m, mais on peut faire mieux. Essaie une largeur un peu plus ' + (w > m ? 'petite' : 'grande') + '.'],
      [m2(4 * m * m), 'C\'est ' + 2 * m + ' × ' + 2 * m + '. Il faudrait trois côtés de ' + 2 * m + ' m, donc ' + 6 * m + ' m en tout, et on n\'en a que ' + L + '.'])
  };
}});

/* 28 · Deux prix qui se rejoignent : l'écart de départ, effacé un peu à chaque unité. */
OFF.ajouter(28, {theme: 'algebre', saisie: true, lecon: 'alb-20-mise-en-equation', gen(R){
  /* [écart par unité, t, d] : en t unités, l'écart baisse de d, un nombre entier. Un écart de départ de 3 avec 0,50 par unité : c'est l'original. */
  const [e, t, d] = R.pick([[.5, 2, 1], [.5, 2, 1], [.25, 4, 1], [1.5, 2, 3]]);
  const D = e === .5 ? R.int(4, 8) : e === .25 ? R.int(2, 5) : 3 * R.int(2, 4), n = D / e, litres = x => nb(x) + ' L';
  const S = R.pick([
    {u: 'jours', de: 'de jours', ch: 'chaque jour', un: 'le premier jour', f: [2, 6], p: [3, 6], v: eu, N: ['le premier', 'le second loueur'], tete: ['Jours', '1er loueur', '2e loueur'], verbe: 'prend',
     q: (F, p, G, r) => 'Un loueur de vélos demande ' + F + ' au départ, puis ' + p + ' par jour. Un autre demande ' + G + ' au départ, puis ' + r + ' par jour. Pour quelle durée, en jours, paie-t-on la même somme chez les deux ?',
     c: 'Chaque prix a deux morceaux : une somme fixe au départ, puis une somme qui s\'ajoute chaque jour.\nLe premier loueur est plus cher au départ, mais moins cher par jour. Le second le rattrape donc peu à peu.\nÀ un moment, les deux prix sont égaux : c\'est ce moment qu\'on cherche. La réponse est un nombre de jours, pas un prix.', fin: 'Les deux prix sont donc égaux pour '},
    {u: 'séances', de: 'de séances', ch: 'à chaque séance', un: 'la première séance', f: [5, 9], p: [5, 8], v: eu, N: ['la première', 'la seconde salle'], tete: ['Séances', '1re salle', '2e salle'], verbe: 'prend',
     q: (F, p, G, r) => 'Une salle d\'escalade fait payer ' + F + ' d\'inscription, puis ' + p + ' par séance. Une autre fait payer ' + G + ' d\'inscription, puis ' + r + ' par séance. Au bout de combien de séances a-t-on payé la même somme dans les deux ?',
     c: 'Dans chaque salle, on paie une fois l\'inscription, puis chaque séance.\nLa première salle est plus chère à l\'inscription, mais moins chère à la séance. La seconde la rattrape donc peu à peu.\nÀ un moment, les deux totaux sont égaux : c\'est ce moment qu\'on cherche. La réponse est un nombre de séances, pas un prix.', fin: 'Les deux totaux sont donc égaux au bout de '},
    {u: 'affiches', de: 'd\'affiches', ch: 'à chaque affiche', un: 'la première affiche', f: [3, 6], p: [2, 4], v: eu, N: ['le premier', 'le second site'], tete: ['Affiches', '1er site', '2e site'], verbe: 'prend',
     q: (F, p, G, r) => 'Un site imprime des affiches : ' + F + ' de livraison par commande, puis ' + p + ' par affiche. Un autre site demande ' + G + ' de livraison, puis ' + r + ' par affiche. Pour combien d\'affiches les deux commandes coûtent-elles autant ?',
     c: 'Sur chaque site, on paie une fois la livraison, puis chaque affiche.\nLe premier site a une livraison plus chère, mais des affiches moins chères. Le second le rattrape donc peu à peu.\nPour un certain nombre d\'affiches, les deux commandes coûtent pareil. La réponse est ce nombre d\'affiches, pas un prix.', fin: 'Les deux commandes coûtent donc autant pour '},
    {u: 'minutes', de: 'de minutes', ch: 'chaque minute', un: 'la première minute', f: [5, 12], p: [2, 6], v: litres, N: ['la première', 'la seconde cuve'], tete: ['Minutes', '1re cuve', '2e cuve'], verbe: 'reçoit',
     q: (F, p, G, r) => 'Une cuve contient ' + F + ' d\'eau et en reçoit ' + p + ' par minute. Une autre contient ' + G + ' et en reçoit ' + r + ' par minute. Au bout de combien de minutes contiennent-elles autant d\'eau ?',
     c: 'Chaque cuve a déjà de l\'eau au départ, puis en reçoit chaque minute.\nLa première est plus pleine au départ, mais elle se remplit moins vite. La seconde la rattrape donc peu à peu.\nÀ un moment, elles ont autant d\'eau : c\'est ce moment qu\'on cherche. La réponse est un nombre de minutes, pas des litres.', fin: 'Les deux cuves contiennent donc autant d\'eau au bout de '}]);
  const G = R.int(S.f[0], S.f[1]), p = R.int(S.p[0], S.p[1]), F = G + D, r = p + e, v = S.v, nu = x => v(x).replace(/ .*/, '');
  const rep = x => nb(x) + ' ' + S.u, a = rep(n), un = x => F + x * p, deux = x => G + x * r, seul = F / e, autres = [n - 2, n + 2, n - 1, n + 4];
  const tot = x => [String(x), v(un(x)), v(deux(x)), v(un(x) - deux(x))], ajout = S.ch[0].replace('à', 'À').toUpperCase() + S.ch.slice(1) + ', ' + S.N[1] + ' ' + S.verbe + ' ' + v(r) + ' et ' + S.N[0] + ' ' + v(p);
  return {
    q: S.q(v(F), v(p), v(G), v(r)), a, s: nb(n), choix: qcm(a, [rep(D), Number.isInteger(seul) ? rep(seul) : null].concat(autres.map(rep))),
    aide: [
      S.c,
      ['Exemple : deux glaciers. Chez le premier, le cornet vide coûte 2 € et chaque boule 1 €. Chez le second, le cornet vide coûte 1 € et chaque boule 1,50 €.\nSans boule, l\'écart est de 2 − 1 = 1 €. À chaque boule, le second prend 0,50 € de plus que le premier : l\'écart baisse de 0,50 €.\nPour effacer 1 €, il faut donc 2 boules, car 0,50 + 0,50 = 1.\nOn vérifie : 2 + 1 + 1 = 4 € chez le premier, et 1 + 1,50 + 1,50 = 4 € chez le second.',
       tableau('Prix d\'une glace de 0, 1 et 2 boules chez les deux glaciers', [['Boules', '1er glacier', '2e glacier', 'Écart'], ['0', '2 €', '1 €', '1 €'], ['1', '3 €', '2,50 €', '0,50 €'], ['2', ['4 €', 'ok'], ['4 €', 'ok'], ['0 €', 'ok']]])],
      ['Au départ, l\'écart est de ' + nb(F) + ' − ' + nb(G) + ' = ' + v(D) + '.\n' + ajout + '. De combien l\'écart baisse-t-il chaque fois ?',
       tableau('Le départ, puis ' + S.un, [S.tete.concat('Écart'), tot(0), tot(1).slice(0, 3).concat('?')])],
      ['L\'écart est de ' + v(D) + ' au départ, et il baisse de ' + v(e) + ' ' + S.ch + '. En ' + t + ' ' + S.u + ', il baisse donc de ' + v(d) + '.\nCombien ' + S.de + ' faut-il pour effacer ' + v(D) + ' ?',
       tableau('L\'écart entre les deux baisse ' + S.ch, [S.tete.concat('Écart'), tot(0), tot(1), tot(2), [['?', 'ok'], '…', '…', [v(0), 'ok']]])]
    ],
    fig: tableau('Les deux montants au départ, puis quand ils sont égaux', [S.tete.concat('Écart'), tot(0), tot(1), tot(2), tot(n).map(x => [x, 'ok'])]),
    expl: lignes(
      'Au départ, l\'écart est de ' + nb(F) + ' − ' + nb(G) + ' = ' + v(D) + '.',
      ajout + ' : l\'écart baisse de ' + v(e) + '.',
      'En ' + t + ' ' + S.u + ', il baisse de ' + v(d) + '. ' + (d === 1 ? 'Pour effacer ' + v(D) + ', il faut ' + D + ' × ' + t : 'Dans ' + v(D) + ', il y a ' + D / d + ' fois ' + v(d) + ' : il faut ' + D / d + ' × ' + t) + ' = ' + nb(n) + ' ' + S.u + '.',
      'On vérifie : ' + nb(F) + ' + ' + n + ' × ' + nb(p) + ' = ' + v(un(n)) + ' et ' + nb(G) + ' + ' + n + ' × ' + nu(r) + ' = ' + v(deux(n)) + '.',
      S.fin + a + '.'),
    erreurs: raisons(
      [rep(D), 'C\'est l\'écart de départ, ' + v(D) + '. Mais il ne baisse pas de ' + v(1) + ' ' + S.ch + '. Au bout de ' + D + ' ' + S.u + ', on a ' + v(un(D)) + ' d\'un côté et ' + v(deux(D)) + ' de l\'autre.'],
      Number.isInteger(seul) ? [rep(seul), 'C\'est ' + nb(F) + ' ÷ ' + nu(e) + '. Mais ' + S.N[1] + ' ne part pas de zéro : il y a déjà ' + v(G) + ' au départ.'] : null,
      ...autres.map(x => [rep(x), 'Au bout de ' + x + ' ' + S.u + ', on a ' + v(un(x)) + ' d\'un côté et ' + v(deux(x)) + ' de l\'autre : ce n\'est pas égal.']))
  };
}});

/* 36 · Une distance égale à un multiple de x : compter les nombres qui marchent vraiment, des deux côtés. */
OFF.ajouter(36, {theme: 'algebre', saisie: false, lecon: null, gen(R){
  /* [signe entre les barres, multiple de x, valeurs possibles] : une solution (4 cas), deux (3), aucune (2).
     Ni |x − 3| = 2x (l'original), ni |x − 4| = 3x (l'exemple). */
  const [g, k, t] = R.pick([['−', 2, [6, 9, 12, 15]], ['−', 3, [8, 12, 16]], ['+', 2, [6, 9, 12]], ['+', 3, [8, 12, 16]],
    ['−', .5, [6, 9, 12, 15]], ['−', .5, [6, 9, 12, 15]], ['−', .5, [6, 9, 12, 15]], ['+', .5, [6, 9, 12, 15]], ['+', .5, [6, 9, 12, 15]]]);
  const n = R.pick(t), moins = g === '−', demi = k === .5, C = nb(moins ? n : -n);                 // C : le nombre dont on mesure la distance à x
  const M = nb(k) + 'x', dit = demi ? 'la moitié de x' : M, dist = x => Math.abs(moins ? x - n : x + n), fois = x => demi ? 'la moitié de ' + nb(x) + ' est ' + nb(x / 2) : k + ' × ' + (x < 0 ? '(' + nb(x) + ')' : nb(x)) + ' = ' + nb(k * x);
  const bons = demi ? (moins ? [2 * n / 3, 2 * n] : []) : [moins ? n / (k + 1) : n / (k - 1)], faux = demi ? (moins ? [] : [-2 * n / 3, -2 * n]) : [moins ? -n / (k - 1) : -n / (k + 1)];
  const s = bons[0], pas = demi ? 2 : 1, a = String(bons.length), j = n === 9 ? 2 : 3;                  // n − j et n + j : jamais une solution
  const xs = bons.length > 1 ? [0, s - 2, s, n, 2 * n - 2, 2 * n, 2 * n + 2] : !bons.length ? [-2 * n, -2 * n / 3, 0, n, 2 * n, 3 * n] : moins ? [faux[0], 0, s - 1, s, s + 1, n, n + 2] : [faux[0], 0, s - 2, s - 1, s, s + 1];
  const E = '|x ' + g + ' ' + n + '| = ' + M, axe = R.alea() < 1 / 3;
  const comparer = m => tableau('La distance entre x et ' + C + ', comparée à ' + dit, [['x', 'Distance à ' + C, demi ? 'Moitié de x' : M]].concat(xs.map(x => [nb(x), nb(dist(x)), nb(k * x)].map(y => m && dist(x) === k * x ? [y, 'ok'] : y))));
  const q = axe ? 'Sur une droite graduée, la distance entre x et ' + C + ' est égale à ' + M + '. Combien de nombres x conviennent ?'
    : R.pick(['Combien de solutions a l\'équation ' + E + ' ?', 'On cherche tous les nombres x tels que ' + E + '. Combien y en a-t-il ?']);
  const verif = x => 'la distance entre ' + nb(x) + ' et ' + C + ' est ' + nb(dist(x)) + ', et ' + fois(x);
  return {
    q, a, choix: ['0', '1', '2', '3'].sort((x, y) => (y === a) - (x === a)),
    aide: [
      (axe ? 'Une droite graduée, c\'est une règle. La distance entre x et ' + C + ', c\'est le nombre de cases entre les deux.'
        : 'Les deux barres se lisent « valeur absolue ». C\'est une distance : |x ' + g + ' ' + n + '|, c\'est le nombre de cases entre x et ' + C + ' sur une règle graduée.') +
        (moins ? ' De ' + (n - j) + ' à ' + n + ', il y a ' + j + ' cases. De ' + (n + j) + ' à ' + n + ', il y en a ' + j + ' aussi.'
          : axe ? ' De ' + C + ' à 1, par exemple, il y a ' + (1 + n) + ' cases : ' + n + ' jusqu\'à 0, puis 1.' : ' Avec x = 1 : 1 + ' + n + ' = ' + (1 + n) + ', et il y a bien ' + (1 + n) + ' cases de ' + C + ' à 1.') +
        '\nCette distance doit être égale à ' + M + ', c\'est-à-dire ' + (demi ? 'la moitié de x' : k + ' fois x') + '.\nOn ne te demande pas x : on te demande combien de nombres conviennent. Vérifie chaque nombre que tu trouves.',
      ['Exemple : sur une règle graduée, on cherche les nombres dont la distance à 4 vaut 3 fois le nombre lui-même. En maths, cela s\'écrit |x − 4| = 3x.\nAvec −2, la distance est 6, mais 3 × (−2) = −6. Une distance n\'est jamais négative : aucun nombre négatif ne convient.\nOn part donc de 0. La distance est 4, et 3 × 0 = 0 : l\'écart est 4.\nAvec 1, la distance est 3, et 3 × 1 = 3 : l\'écart est 0. Le nombre 1 convient.\nAvec 2, la distance est 2, et 3 × 2 = 6 : le triple est plus grand. Il monte de 3 à chaque pas, la distance de 1 au plus : ils ne sont plus jamais égaux.\nUn seul nombre convient : il y a une seule solution.',
       regle('Une règle graduée : 3 cases entre 1 et 4, 6 cases entre −2 et 4', -3, 6, [-2, 0, 1, 2, 4], [[1, 4, '3 cases', 'ok'], [-2, 4, '6 cases', '', 2]])],
      [M + ' doit être égal à une distance, et une distance n\'est jamais négative. Donc x non plus : on part de 0.\nx = 0 : la distance est ' + n + ', et ' + fois(0) + '. L\'écart entre les deux est ' + n + '.\nx = ' + pas + ' : la distance est ' + dist(pas) + ', et ' + fois(pas) + '. L\'écart est ' + nb(dist(pas) - k * pas) + '.\nContinue avec x = ' + 2 * pas + ', x = ' + 3 * pas + '… L\'écart arrive-t-il à 0 ?' + (moins ? ' Regarde avant ' + n + ', puis après.' : ''),
       moins ? regle('Une règle graduée : la distance à ' + C + ' depuis 0 et depuis ' + pas, 0, n, [0, pas, n], [[pas, n, (n - pas) + ' cases', 'ok'], [0, n, n + ' cases', '', 2]])
             : regle('Une règle graduée : la distance à ' + C + ' depuis 0 et depuis ' + pas, -n, pas, [-n, 0, pas], [[-n, 0, n + ' cases', ''], [-n, pas, (n + pas) + ' cases', 'ok', 2]])],
      ['Le tableau compare la distance et ' + dit + ' pour des nombres bien choisis.' + (faux.length ? ' À la première ligne, ' + nb(dist(xs[0])) + ' et ' + nb(k * xs[0]) + ' ne sont pas égaux.' : '') + '\nPlus loin que le tableau, l\'écart ne fait que grandir.\nCompte les lignes où les deux nombres sont égaux. Combien en trouves-tu ?',
       comparer(false)]
    ],
    fig: comparer(true),
    expl: lignes(
      (axe ? 'La distance entre x et ' + C : '|x ' + g + ' ' + n + '| est la distance entre x et ' + C + '. Elle') + ' n\'est jamais négative. ' + (demi ? 'La moitié de x non plus' : M + ' non plus') + ' : x vaut donc 0 ou plus.',
      moins ? 'De 0 à ' + n + ', la distance descend de ' + n + ' à 0 pendant que ' + dit + ' monte : ' + (demi ? 'elles sont égales' : 'ils sont égaux') + ' une fois. C\'est pour x = ' + nb(s) + ' : ' + n + ' − ' + nb(s) + ' = ' + nb(n - s) + ', et ' + fois(s) + '.'
        : 'Pour x = 0, la distance vaut ' + n + '. Ensuite, elle monte de 1 à chaque pas, et ' + dit + ' de ' + nb(k) + (demi ? ' seulement : l\'écart grandit toujours.' : ' : l\'écart se réduit, puis s\'annule une fois.'),
      !moins && !demi ? 'C\'est pour x = ' + nb(s) + ' : ' + nb(s) + ' + ' + n + ' = ' + nb(s + n) + ', et ' + fois(s) + '. Plus loin, ' + M + ' reste plus grand.' : '',
      moins ? 'Après ' + n + ', la distance remonte de 1 à chaque pas, et ' + dit + ' de ' + nb(k) + (demi ? ' seulement : elles sont égales une deuxième fois. C\'est pour x = ' + 2 * n + ' : ' + 2 * n + ' − ' + n + ' = ' + n + ', et ' + fois(2 * n) + '.' : ' : ' + M + ' reste toujours plus grand.') : '',
      bons.length ? (bons.length > 1 ? 'Il y a donc deux solutions : la réponse est 2.' : 'Il y a donc une seule solution : la réponse est 1.') : 'Il n\'y a donc aucune solution : la réponse est 0.'),
    erreurs: [
      ['0', () => 'Il y en a : pour x = ' + nb(s) + ', ' + verif(s) + '.'],
      ['1', () => bons.length ? 'Le nombre ' + nb(s) + ' convient. As-tu regardé aussi après ' + n + ' ? Compare la distance et la moitié de x pour ' + [-4, -2, 0].map(z => 2 * n + z).join(', ') + ' et ' + (2 * n + 2) + '.'
        : 'Un calcul sans vérification donne x = ' + nb(faux[0]) + '. Remplace x par ' + nb(faux[0]) + ' : les deux côtés sont-ils égaux ?'],
      ['2', () => bons.length ? 'Un calcul sans vérification donne x = ' + nb(s) + ' et x = ' + nb(faux[0]) + '. Remplace x par ' + nb(faux[0]) + ' : les deux côtés sont-ils égaux ?'
        : 'Un calcul sans vérification donne x = ' + nb(faux[0]) + ' et x = ' + nb(faux[1]) + '. Remets chacun des deux dans l\'énoncé : une distance n\'est jamais négative.'],
      ['3', () => 'Il y a deux cas au plus : un nombre à gauche de ' + C + ', un nombre à droite. On ne peut donc pas trouver trois solutions.']
    ].filter(x => x[0] !== a).map(x => [x[0], x[1]()])
  };
}});

/* 39 · Le haut d'une bosse (ou le fond d'un creux) : la pente y vaut 0, et on compare avec les points voisins. */
OFF.ajouter(39, {theme: 'algebre', saisie: false, lecon: 'alb-30-fonctions-variations', gen(R){
  const p = R.pick([3, 4, 5, 6, 10]), k = 3 * p * p, cube = R.alea() < .5, haut = R.alea() < .5;      // jamais 2 (l'original), ni 1 (l'exemple)
  const F = cube ? 'x³ − ' + k + 'x' : k + 'x − x³', f = x => cube ? x * x * x - k * x : k * x - x * x * x, X = x => 'x = ' + nb(x);
  const bon = cube === haut ? -p : p, a = X(bon), ex = haut ? 'maximum' : 'minimum', lieu = haut ? 'la bosse' : 'le creux', bout = haut ? 'le haut d\'une bosse' : 'le fond d\'un creux';
  const q = R.pick([
    'Voici une fonction : f(x) = ' + F + '. Pour quelle valeur de x atteint-elle son ' + ex + ' local ?',
    'La courbe d\'équation y = ' + F + ' a une bosse et un creux. Pour quelle valeur de x est-elle à son ' + ex + ' local, ' + (haut ? 'en haut de la bosse' : 'au fond du creux') + ' ?',
    'Le rail d\'un grand huit suit la courbe y = ' + F + ', où x est la position et y la hauteur par rapport au quai de départ. En quelle position le rail atteint-il un ' + ex + ' local ?']);
  /* La courbe en vrai : bosse et creux à leur place, z = 1 si la courbe commence par monter. */
  const vague = (alt, u, z, pts) => { const U = t => 150 + 62 * t, V = t => 84 - 26 * z * (t * t * t - 3 * t);
    return dessin(alt, 300, 168, [['ligne', courbe(t => z * (t * t * t - 3 * t), -2, 2, U, w => 84 - 26 * w)], ['ligne', [[U(-1) - 26, V(-1)], [U(-1) + 26, V(-1)]], 'ok'], ['ligne', [[U(1) - 26, V(1)], [U(1) + 26, V(1)]], 'ok']]
      .concat(pts.map(t => ['point', [U(t), V(t)], Math.abs(t) === 1 ? 'ok' : '']),
        [-1, 1].map(t => ['texte', [U(t), V(t) + (V(t) < 84 ? -16 : 18)], (V(t) < 84 ? 'bosse' : 'creux') + ' : ' + X(t * u), 'milieu', 'ok']))); };
  const L = x => [nb(x), nb(f(x))], fort = t => t.map(y => [y, 'ok']), W = t => 40 - 20 * Math.sin(t);
  return {
    q, a, choix: qcm(a, [X(-bon), 'x = 0', 'x = ' + p + '√3']),
    aide: [
      ['Imagine une machine : on met un nombre x, il en sort une hauteur. Toutes ces hauteurs dessinent une courbe.\nUn ' + ex + ' local, c\'est ' + bout + '. « Local » veut dire qu\'on compare seulement avec les points voisins : ailleurs, la courbe peut aller plus ' + (haut ? 'haut' : 'bas') + '.\nLa question est « où ? ». La réponse est donc une valeur de x, pas une hauteur.',
       dessin('Une vague, avec le mot bosse sur un sommet et le mot creux au fond d\'un creux', 300, 92, [['ligne', courbe(t => t, 0, 4 * Math.PI, t => 10 + 280 * t / (4 * Math.PI), t => W(t) + 6)],
         ['texte', [45, 13], 'bosse', 'milieu', haut ? 'ok' : ''], ['texte', [115, 81], 'creux', 'milieu', haut ? '' : 'ok']])],
      ['Exemple : la courbe y = x³ − 3x. Pour x = 2 : x³, c\'est 2 × 2 × 2 = 8, et 3x, c\'est 3 × 2 = 6. La hauteur est 8 − 6 = 2.\nOn recommence : −2 donne la hauteur −2, −1 donne 2, 0 donne 0, et 1 donne −2. La courbe monte jusqu\'à une bosse, descend jusqu\'à un creux, puis remonte.\nEn haut de la bosse, elle est plate : sa pente est 0. Au fond du creux aussi.\nLa dérivée calcule la pente. Pour x³, c\'est 3 × x². Pour 3x, c\'est 3. Ici, la pente est donc 3 × x² − 3.\nEn x = −1 et en x = 1, x² vaut 1 : la pente est bien 3 − 3 = 0. Le maximum local est en x = −1, et le minimum local en x = 1.',
       vague('Une courbe qui monte jusqu\'à une bosse en x = −1, descend jusqu\'à un creux en x = 1, puis remonte', 1, 1, [-2, -1, 0, 1, 2])],
      'Cherche d\'abord où la courbe est plate, c\'est-à-dire où la pente est 0.\nPour x³, la pente est 3 × x². Pour ' + k + 'x, elle est ' + k + '. Ici, c\'est donc ' + (cube ? '3 × x² − ' + k : k + ' − 3 × x²') + '.\nCela fait 0 quand 3 × x² vaut ' + k + '. Combien vaut alors x² ?\nAutre chemin : pour −' + p + ', 0 et ' + p + ', calcule la hauteur, puis compare-la à celle du nombre d\'avant et à celle du nombre d\'après.',
      ['x² vaut ' + p * p + ' : c\'est ' + p + ' × ' + p + ', et aussi (−' + p + ') × (−' + p + '). La courbe est donc plate à deux endroits, −' + p + ' et ' + p + ' : une bosse et un creux.\nLe tableau donne la hauteur à ces deux endroits, et juste à côté.\nOù est-elle plus ' + (haut ? 'grande' : 'petite') + ' que chez ses deux voisines ?',
       tableau('La hauteur de la courbe autour de −' + p + ' et de ' + p, [['x', 'Hauteur'], L(-p - 1), fort(L(-p)), L(1 - p), L(p - 1), fort(L(p)), L(p + 1)])]
    ],
    fig: vague('La courbe, avec sa bosse et son creux', p, cube ? 1 : -1, [-1, 1]),
    expl: lignes(
      'En haut d\'une bosse et au fond d\'un creux, la pente est 0. La dérivée donne cette pente : ' + (cube ? '3 × x² − ' + k : k + ' − 3 × x²') + '.',
      'Elle vaut 0 quand x² = ' + k + ' ÷ 3 = ' + p * p + ', donc pour x = −' + p + ' ou x = ' + p + '.',
      'En ' + a + ', la hauteur est ' + nb(f(bon)) + '. Juste à côté, elle est plus ' + (haut ? 'petite' : 'grande') + ' : ' + nb(f(bon - 1)) + ' en ' + X(bon - 1) + ' et ' + nb(f(bon + 1)) + ' en ' + X(bon + 1) + '.',
      'C\'est donc ' + lieu + ' : le ' + ex + ' local est en ' + a + '.'),
    erreurs: raisons(
      [X(-bon), 'En ' + X(-bon) + ', la courbe est plate aussi, mais c\'est ' + (haut ? 'le creux' : 'la bosse') + ' : la hauteur est ' + nb(f(-bon)) + ', et elle est plus ' + (haut ? 'grande' : 'petite') + ' juste à côté (' + nb(f(-bon - 1)) + ' et ' + nb(f(-bon + 1)) + ').'],
      ['x = 0', 'En x = 0, la hauteur est 0, mais la courbe n\'est pas plate : elle passe de ' + nb(f(-1)) + ' en x = −1 à ' + nb(f(1)) + ' en x = 1. À cet endroit, elle ne fait que ' + (cube ? 'descendre' : 'monter') + '.'],
      ['x = ' + p + '√3', 'À cet endroit, x² vaut ' + k + ' et la hauteur est 0. Mais on cherche où la pente est 0, pas où la hauteur est 0.'])
  };
}});

/* 43 · Une parenthèse prise plusieurs fois : ce qu'on retire dedans se retire autant de fois. */
OFF.ajouter(43, {theme: 'algebre', saisie: false, lecon: 'alb-20-mise-en-equation', gen(R){
  const t = R.pick([0, 1, 2, 3]), pense = t === 2, concert = t === 3;
  let A, B, D; do { A = R.int(3, 5); B = R.int(2, concert ? 5 : 6); D = R.int(concert ? 3 : 2, concert ? 6 : 9); }
  while (A === 3 && (B === 2 || B === 5 && D === 2) || A === B || D === B || D === A * B || A * B + D > 30 || concert && (D === (A - 1) * B || A * B + D < 9));      // 3(x − 2) : le début de l'original ; 3, 5 et 2 : ses nombres
  const C = A - 1, T = A * B, v = D + T, n = x => nb(x) + (concert ? ' €' : ''), a = n(v), somme = A * (v - B);
  const E = A + '(x − ' + B + ') = ' + C + 'x + ' + D, Maj = MOTS[A][0].toUpperCase() + MOTS[A].slice(1);
  const q = ['Quelle est la solution de l\'équation ' + E + ' ?', 'Pour quelle valeur de x a-t-on ' + E + ' ?',
    'Je pense à un nombre x. Je lui enlève ' + B + ', puis je multiplie le résultat par ' + A + '. Je trouve autant qu\'en prenant ' + C + ' fois x et en ajoutant ' + D + '. Combien vaut x ?',
    Maj + ' places de concert, avec ' + B + ' € de réduction sur chacune, coûtent autant que ' + MOTS[C] + ' places au prix normal et une boisson à ' + D + ' €. Combien coûte une place au prix normal ?'][t];
  const bande = fin => barres('Un nombre coupé en deux morceaux : ' + D + ' et ' + T, [[concert ? 'Une place au prix normal' : 'Le nombre x', [[v, fin, 'ok']]], [concert ? 'La boisson, puis la réduction' : 'Ce qui reste, puis ce qu\'on a enlevé', [[D, n(D)], [T, n(T), 'gris']]]]);
  const fois = concert ? 'Or elle est donnée sur chacune des ' + MOTS[A] + ' places.' : pense ? 'Mais on multiplie par ' + A + ' après avoir enlevé ' + B + '. Combien enlève-t-on en tout ?' : 'Mais la parenthèse est prise ' + A + ' fois. Combien enlève-t-on en tout ?';
  return {
    q, a, choix: qcm(a, concert ? [n(D + B), n(T), n(v - B)] : [nb(-v), nb(D - T), nb(D + B)]),
    aide: [
      concert ? 'Deux achats coûtent le même prix. D\'un côté, ' + MOTS[A] + ' places avec une réduction. De l\'autre, ' + MOTS[C] + ' places sans réduction, et une boisson.\nAttention au mot « chacune » : la réduction est donnée sur chaque place, pas une seule fois.\nTa réponse sera le prix normal d\'une place, en euros.'
        : pense ? 'x est un nombre caché. On fait deux calculs avec lui, et les deux donnent le même résultat.\nDans le premier, on enlève ' + B + ' avant de multiplier par ' + A + '. L\'ordre compte.\nTa réponse sera ce nombre x.'
        : 'x est un nombre caché. À gauche, ' + A + '(x − ' + B + ') veut dire : enlève ' + B + ' à x, puis prends ' + A + ' fois le résultat.\nÀ droite, on prend ' + C + ' fois x et on ajoute ' + D + '. Les deux côtés donnent le même nombre.\nIl faut trouver x. Attention à la parenthèse : tout ce qu\'elle contient est pris ' + A + ' fois.',
      ['Exemple : deux sachets de billes, avec 1 bille retirée dans chacun, contiennent autant qu\'un sachet plein et 3 billes.' + (concert ? '' : ' Pour un sachet plein de x billes, cela s\'écrit 2(x − 1) = x + 3.') + '\nOn a retiré 1 bille dans chaque sachet : cela fait 2 billes en moins, pas une seule.\nOn enlève un sachet plein de chaque côté. D\'un côté, il reste un sachet avec 2 billes en moins. De l\'autre, il reste 3 billes.\nLe sachet plein contient donc 3 + 2 = 5 billes.\nOn vérifie : 2 × (5 − 1) = 8 et 5 + 3 = 8.',
       barres('Deux sachets avec 2 billes en moins, face à un sachet et 3 billes', [['Deux sachets, 2 billes en moins', [[5, 'un sachet'], [3, '3', 'ok'], [2, '−2', 'gris']]], ['Un sachet et 3 billes', [[5, 'un sachet'], [3, '3', 'ok']]]])],
      concert ? ['Commence par la réduction : ' + B + ' € sur chacune des ' + MOTS[A] + ' places.\nCombien d\'euros cela fait-il en moins, en tout ?\nAutre chemin : essaie chaque prix proposé. Le bon donne la même somme des deux côtés.', cases('Les ' + MOTS[A] + ' places, avec ' + B + ' € de moins sur chacune', Array.from({length: A}, (_, i) => ['−' + B + ' €', 'place ' + (i + 1)]))]
        : [(pense ? 'Commence par le premier calcul : on prend ' + A + ' fois « x moins ' + B + ' ».' : 'Commence par la parenthèse. On la prend ' + A + ' fois.') + '\nCela fait ' + A + ' fois x, et on enlève ' + B + ' à chaque fois. Combien enlève-t-on, en tout ?\nAutre chemin : remplace x par chaque réponse proposée. ' + (pense ? 'Avec la bonne, les deux calculs donnent le même nombre.' : 'La bonne donne le même nombre des deux côtés.'), cases('Le morceau x − ' + B + ', pris ' + A + ' fois', Array.from({length: A}, () => ['x − ' + B]), '+')],
      [concert ? 'La réduction fait ' + T + ' € en tout. Enlève ' + MOTS[C] + ' places de chaque côté.\nD\'un côté, il reste une place avec ' + T + ' € en moins. De l\'autre, il reste la boisson, à ' + D + ' €.\nUne place, moins ' + T + ' €, fait donc ' + D + ' €. Quel est son prix normal ?'
        : 'On enlève ' + T + ' en tout. ' + (pense ? 'Le premier calcul donne ' + A + 'x − ' + T + ', et le second ' + C + 'x + ' + D + '.\nEnlève ' + C + 'x aux deux : il reste x − ' + T + ' d\'un côté, et ' + D + ' de l\'autre.' : 'À gauche, on a ' + A + 'x − ' + T + '. À droite, on a ' + C + 'x + ' + D + '.\nEnlève ' + C + 'x de chaque côté : il reste x − ' + T + ' à gauche, et ' + D + ' à droite.') + '\nQuel nombre donne ' + D + ' quand on lui enlève ' + T + ' ?', bande('?')]
    ],
    fig: bande(a),
    expl: concert ? lignes(
      'La réduction est de ' + B + ' € sur chacune des ' + MOTS[A] + ' places : ' + A + ' × ' + B + ' = ' + T + ' € en tout.',
      'On enlève ' + MOTS[C] + ' places de chaque côté. Il reste une place avec ' + T + ' € en moins, et la boisson à ' + D + ' €.',
      'Une place au prix normal coûte donc ' + D + ' + ' + T + ' = ' + a + '.',
      'On vérifie : ' + A + ' × ' + (v - B) + ' = ' + somme + ' et ' + C + ' × ' + v + ' + ' + D + ' = ' + somme + '.')
      : lignes(
      (pense ? 'On prend ' + A + ' fois « x moins ' + B + ' »' : 'La parenthèse est prise ' + A + ' fois') + ' : cela fait ' + A + ' fois x, et on enlève ' + A + ' × ' + B + ' = ' + T + '. On obtient ' + A + 'x − ' + T + '.',
      'On enlève ' + C + 'x ' + (pense ? 'aux deux calculs' : 'de chaque côté') + ' : il reste x − ' + T + ' d\'un côté, et ' + D + ' de l\'autre.',
      'Donc x vaut ' + D + ' + ' + T + ' = ' + v + '.',
      'On vérifie : ' + A + ' × (' + v + ' − ' + B + ') = ' + somme + ' et ' + C + ' × ' + v + ' + ' + D + ' = ' + somme + '.'),
    erreurs: concert ? raisons(
      [n(D + B), 'C\'est ' + D + ' + ' + B + ', avec la réduction comptée une seule fois. ' + fois],
      [n(T), 'C\'est la réduction totale, ' + A + ' × ' + B + '. On demande le prix normal d\'une place, et la boisson compte aussi.'],
      [n(v - B), 'C\'est le prix payé avec la réduction. On demande le prix normal.'])
      : raisons(
      [nb(-v), 'Avec −' + v + ', un côté donne ' + nb(A * (-v - B)) + ' et l\'autre ' + nb(-C * v + D) + ' : ce n\'est pas égal. Essaie les autres réponses de la même façon.'],
      [nb(D - T), 'C\'est ' + D + ' − ' + T + '. Mais si un nombre donne ' + D + ' quand on lui enlève ' + T + ', il est plus grand que ' + D + '.'],
      [nb(D + B), 'C\'est ' + D + ' + ' + B + ', comme si on enlevait ' + B + ' une seule fois. ' + fois])
  };
}});

/* 56 · Deux égalités qui se contredisent : autant de x, autant de y, mais pas le même total. */
OFF.ajouter(56, {theme: 'algebre', saisie: false, lecon: null, gen(R){
  const cartes = R.alea() < 1 / 3, pareil = R.alea() < 1 / 6;                  // pareil : la 2e égalité répète la 1re, aucun k ne convient
  let m, b, c, d; do { m = R.int(2, 4); b = R.int(2, 7); c = R.int(3, 9); d = pareil ? m * c : m * c + R.pick([-3, -2, -1, 1, 2, 3, 4]); }
  while (m === 2 && b === 2 || cartes && m * b > 12 || d === c || d === m * b);                        // x + 2y = 3 et 2x + ky = 5 : l'original
  const K = m * b, S = m * c, k = n => 'k = ' + nb(n), rien = 'Aucune valeur de k ne convient', a = pareil ? rien : k(K), plus = b + m - 1;
  const L1 = 'x + ' + b + 'y = ' + c, L2 = m + 'x + ky = ' + d, col = cartes ? ['Rouges', 'Bleues', 'Points'] : ['x', 'y', 'Total'];
  const q = cartes ? 'Dans un jeu, une carte rouge vaut x points et une carte bleue vaut y points. Ces valeurs peuvent être négatives ou à virgule. 1 rouge et ' + b + ' bleues font ' + c + ' points. ' + m + ' rouges et k bleues font ' + d + ' points. Pour quelle valeur de k est-ce impossible, s\'il y en a une ?'
    : R.pick(['On veut que le système formé de ' + L1 + ' et de ' + L2 + ' n\'ait aucune solution. Quelle valeur de k faut-il prendre, s\'il y en a une ?',
      'On cherche deux nombres x et y qui vérifient à la fois ' + L1 + ' et ' + L2 + '. Pour quelle valeur de k est-ce impossible, s\'il y en a une ?']);
  const l1 = cartes ? '1er compte' : '1re égalité', l2 = cartes ? '2e compte' : '2e égalité', le = cartes ? 'le premier compte' : 'la première égalité', la = cartes ? 'le second compte' : 'la seconde égalité', Mult = m === 2 ? 'le double' : m === 3 ? 'le triple' : 'le quadruple';
  const autant = cartes ? 'autant de rouges et autant de bleues' : 'autant de x et autant de y', somme = n => cartes ? m + ' rouges et ' + n + ' bleues' : m + 'x + ' + n + 'y';
  const face = seconde => tableau('Les deux ' + (cartes ? 'comptes, une fois le premier multiplié' : 'égalités, une fois la première multipliée'), [[''].concat(col), [l1 + ' × ' + m, nb(m), nb(K), nb(S)], seconde]);
  const existe = 'Avec ce k, x = ' + c + ' et y = 0 conviennent : on trouve bien ' + c + ', puis ' + m + ' × ' + c + ' = ' + S + '. Les deux ' + (cartes ? 'comptes' : 'égalités') + ' ne se contredisent pas.';
  return {
    q, a, choix: qcm(a, [k(K), cartes ? k(plus) : k(-K), k(b), rien]),
    aide: [
      cartes ? 'On ne connaît pas la valeur des cartes, mais une rouge vaut toujours x et une bleue toujours y.\n« Impossible » veut dire que les deux comptes se contredisent, quelles que soient ces valeurs.\nTu cherches le nombre k de cartes bleues qui crée cette contradiction, s\'il existe. Tu n\'as pas à trouver x ni y.'
        : (/système/.test(q) ? 'Un système, ce sont deux égalités qui doivent être vraies en même temps. x et y sont deux nombres cachés.' : 'x et y sont deux nombres cachés. Les deux égalités doivent être vraies en même temps.') + '\n« ' + (/système/.test(q) ? 'Aucune solution' : 'Impossible') + ' » veut dire qu\'elles se contredisent, quels que soient x et y.\nTu cherches le nombre k qui crée cette contradiction, s\'il existe. Tu n\'as pas à trouver x ni y.',
      ['Exemple : deux tickets de la même boulangerie. Le premier : 1 café et 1 croissant, 3 €.\nLe second : 2 cafés et 3 croissants, 7 €. C\'est possible, avec un café à 2 € et un croissant à 1 € : 2 + 1 = 3, puis 4 + 3 = 7.\nChange le second ticket : 2 cafés et 2 croissants, 7 €. C\'est impossible : on a pris deux fois la première commande, donc le total devrait être 2 × 3 = 6 €.\nEt avec un total de 6 € ? Le second ticket répète juste le premier : il n\'y a pas de contradiction.\nPour une contradiction, il faut donc tout multiplier pareil, sauf le total.',
       tableau('Le premier ticket, son double, et le second ticket qui le contredit', [['', 'Cafés', 'Croissants', 'Total'], ['1er ticket', '1', '1', '3 €'], ['Son double', '2', '2', '6 €'], ['2e ticket', '2', '2', ['7 €', 'ok']]])],
      [(cartes ? 'Compte les rouges : 1 dans le premier compte, ' + m + ' dans le second.' : 'Compte les x : 1 dans la première égalité, ' + m + ' dans la seconde.') + '\nPour en avoir autant, multiplie tout' + (cartes ? ' le premier compte' : 'e la première égalité') + ' par ' + m + '. Combien ' + (cartes ? 'de bleues' : 'de y') + ' obtiens-tu, et quel total ?',
       tableau('Les deux ' + (cartes ? 'comptes' : 'égalités') + ', à comparer', [[''].concat(col), [l1, '1', nb(b), nb(c)], [l1 + ' × ' + m, nb(m), '?', '?'], [l2, nb(m), 'k', nb(d)]])],
      ['Multipli' + (cartes ? 'é par ' + m + ', le premier compte' : 'ée par ' + m + ', la première égalité') + ' donne ' + somme(K) + ', pour un total de ' + S + '.\n' + la[0].toUpperCase() + la.slice(1) + ' dit : ' + somme('k') + ', pour un total de ' + d + '.\nCompare les deux totaux. Existe-t-il un k qui donne ' + autant + ', mais pas le même total ?',
       face([l2, nb(m), ['k', 'ok'], nb(d)])]
    ],
    fig: face([l2, nb(m), [nb(K), 'ok'], nb(d)]),
    expl: lignes(
      'On prend ' + Mult + ' d' + (cartes ? 'u premier compte' : 'e la première égalité') + ' : ' + somme(K) + ', pour un total de ' + m + ' × ' + c + ' = ' + S + '.',
      pareil ? 'Avec k = ' + K + ', ' + la + ' dit exactement la même chose que ce ' + Mult.slice(3) + '. Il n\'y a pas de contradiction.'
        : 'Avec k = ' + K + ', ' + la + ' contient ' + autant + ', mais annonce ' + d + ' au lieu de ' + S + '. Les deux se contredisent : c\'est impossible.',
      pareil ? 'Et avec un autre k ? x = ' + c + ' et y = 0 conviennent toujours, car ' + m + ' × ' + c + ' = ' + S + '.' : 'Avec un autre k, le nombre de ' + (cartes ? 'bleues' : 'y') + ' est différent : on peut alors trouver x et y.',
      pareil ? 'Il y a donc toujours une solution. ' + rien + '.' : 'La réponse est donc ' + a + '.'),
    erreurs: pareil ? raisons(
      [k(K), 'Avec k = ' + K + ', ' + la + ' répète ' + le + ', multipli' + (cartes ? 'é' : 'ée') + ' par ' + m + ', total compris. Il y a alors beaucoup de solutions, pas aucune.'],
      [cartes ? k(plus) : k(-K), existe], [k(b), existe])
      : raisons(
      cartes ? [k(plus), 'On a ajouté ' + (m - 1) + ' au nombre de bleues, comme pour les rouges. Mais ajouter ' + (m - 1) + (m > 2 ? ' cartes' : ' carte') + ' de chaque couleur, ce n\'est pas répéter tout le premier compte.']
        : [k(-K), 'Avec ' + k(-K) + ', les deux égalités ne se contredisent pas. Commence par avoir autant de x dans les deux, puis compare les y.'],
      [k(b), 'C\'est ' + (cartes ? 'le nombre de bleues du premier compte' : 'le nombre de y de la première égalité') + '. Mais les deux ' + (cartes ? 'comptes n\'ont pas le même nombre de rouges : 1 dans le premier' : 'égalités n\'ont pas le même nombre de x : 1 dans la première') + ', ' + m + ' dans ' + (cartes ? 'le second' : 'la seconde') + '.'],
      [rien, 'Il y en a une. Commence par avoir autant de ' + (cartes ? 'rouges dans les deux comptes, puis compare les bleues' : 'x dans les deux égalités, puis compare les y') + ' et les totaux.'])
  };
}});

/* 63 · Deux machines, l'une après l'autre : celle qui touche le nombre travaille d'abord, et l'ordre change tout. */
OFF.ajouter(63, {theme: 'algebre', saisie: false, lecon: null, gen(R){
  let m, b, t, w, u; do { m = R.int(2, 5); b = R.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]); t = R.int(2, 5); w = m * t + b; u = m * t * t + b; }
  while (w < 3 || w > 12 || u === w * w || m === t || Math.abs(b) === t || Math.abs(b) === m || m === 2 && Math.abs(b) === 1);      // trois nombres différents, et jamais 2 avec 1 (l'original)
  const fg = R.alea() < .6, mots = R.alea() < 1 / 3, v = fg ? u - w * w : w * w - u, a = nb(v);       // fg : f(g(t)) − g(f(t)) ; sinon l'inverse
  const F = m + 'x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b), fait = 'multiplie par ' + m + ', puis ' + (b < 0 ? 'enlève ' + -b : 'ajoute ' + b), parF = x => m + ' × ' + nb(x) + (b < 0 ? ' − ' : ' + ') + Math.abs(b);
  const FG = mots ? 'g puis f' : 'f(g(' + t + '))', GF = mots ? 'f puis g' : 'g(f(' + t + '))', un = fg ? FG : GF, deux = fg ? GF : FG, r1 = fg ? u : w * w, r2 = fg ? w * w : u;
  const q = mots ? 'La machine f ' + fait + '. La machine g multiplie un nombre par lui-même. On part de ' + t + '. On le fait passer dans ' + (fg ? 'g, puis dans f' : 'f, puis dans g') + '. On repart de ' + t + ', et on le fait passer dans ' + (fg ? 'f, puis dans g' : 'g, puis dans f') + '. Combien vaut le premier résultat moins le second ?'
    : R.pick(['On donne f(x) = ' + F + ' et g(x) = x². Combien vaut ' + un + ' − ' + deux + ' ?', 'Avec f(x) = ' + F + ' et g(x) = x², quel est le résultat de ' + un + ' − ' + deux + ' ?']);
  const opF = 'f : × ' + m + (b < 0 ? ', − ' : ', + ') + Math.abs(b);
  const chFG = (x, fin) => chaine('Le nombre passe dans g, puis dans f', [nb(t), 'g : ' + t + ' × ' + t, nb(t * t), opF, fin]), chGF = fin => chaine('Le nombre passe dans f, puis dans g', [nb(t), opF, nb(w), 'g : ' + w + ' × ' + w, fin]);
  /* L'exemple part de 2, ou de 3 si la question part de 2. */
  const e = t === 2 ? 3 : 2, eg = e * e, ef = e + 1, A = mots ? 'D\'abord g, puis f' : 'f(g(' + e + '))', B = mots ? 'D\'abord f, puis g' : 'g(f(' + e + '))';
  return {
    q, a, choix: qcm(a, ['0', nb(-v), nb(r1 + r2)]),
    aide: [
      'f et g sont deux machines : on met un nombre' + (mots ? '' : ' à la place de x') + ', il en sort un autre. f ' + fait + '. g multiplie le nombre par lui-même.\n' +
        (mots ? 'Le même nombre, ' + t + ', passe dans les deux machines, mais pas dans le même ordre.' : 'Dans ' + un + ', le ' + t + ' entre d\'abord dans la machine collée à lui. Ce qui en sort entre dans l\'autre. Dans ' + deux + ', c\'est l\'ordre inverse.') +
        '\nÀ la fin, tu calcules le premier résultat moins le second. L\'ordre des machines peut tout changer.',
      ['Exemple : la machine f ajoute 1, la machine g multiplie le nombre par lui-même, et on part de ' + e + '.\n' + A + ' : ' + e + ' entre dans g, et ' + e + ' × ' + e + ' = ' + eg + '. Puis ' + eg + ' entre dans f, et ' + eg + ' + 1 = ' + (eg + 1) + '.\n' + B + ' : ' + e + ' entre dans f, et ' + e + ' + 1 = ' + ef + '. Puis ' + ef + ' entre dans g, et ' + ef + ' × ' + ef + ' = ' + ef * ef + '.\nLes deux résultats sont différents : l\'ordre compte. Le premier moins le second fait ' + (eg + 1) + ' − ' + ef * ef + ' = ' + nb(eg + 1 - ef * ef) + '.' + (mots ? '' : '\nLa machine écrite juste à côté du nombre travaille toujours en premier.'),
       chaine('Le nombre passe dans g, puis dans f', [nb(e), 'g : ' + e + ' × ' + e, nb(eg), 'f : + 1', nb(eg + 1)]) + chaine('Le nombre passe dans f, puis dans g', [nb(e), 'f : + 1', nb(ef), 'g : ' + ef + ' × ' + ef, nb(ef * ef)])],
      [fg ? 'Commence par ' + (mots ? 'le premier trajet, g puis f' : un) + '. Le ' + t + ' entre d\'abord dans g : ' + t + ' × ' + t + ' = ' + t * t + '.\nCe ' + t * t + ' entre ensuite dans f : ' + fait + '. Quel nombre sort ?'
          : 'Commence par ' + (mots ? 'le premier trajet, f puis g' : un) + '. Le ' + t + ' entre d\'abord dans f : ' + parF(t) + ' = ' + w + '.\nCe ' + w + ' entre ensuite dans g : multiplie-le par lui-même. Quel nombre sort ?', fg ? chFG(0, '?') : chGF('?')],
      ['Le premier trajet donne ' + nb(r1) + '.\nPour le second, l\'ordre s\'inverse. ' + (fg ? 'D\'abord f : ' + parF(t) + ' = ' + w + '. Puis g : ' + w + ' × ' + w + ' = ' + w * w + '.' : 'D\'abord g : ' + t + ' × ' + t + ' = ' + t * t + '. Puis f : ' + parF(t * t) + ' = ' + u + '.') + '\nIl reste à calculer le premier moins le second. Le résultat sera-t-il positif ou négatif ?',
       fg ? chFG(0, nb(u)) + chGF(nb(w * w)) : chGF(nb(w * w)) + chFG(0, nb(u))]
    ],
    expl: lignes(
      ...[[FG, 'g d\'abord, ' + t + ' × ' + t + ' = ' + t * t + '. Puis f : ' + parF(t * t) + ' = ' + u + '.'], [GF, 'f d\'abord, ' + parF(t) + ' = ' + w + '. Puis g : ' + w + ' × ' + w + ' = ' + w * w + '.']]
        .sort((x, y) => (y[0] === un) - (x[0] === un)).map((x, i) => (mots ? (i ? 'Second trajet' : 'Premier trajet') : x[0]) + ' : ' + x[1]),
      'Le premier moins le second : ' + nb(r1) + ' − ' + nb(r2) + ' = ' + a + '.',
      'La réponse est ' + a + '.'),
    erreurs: raisons(
      ['0', 'Ce serait la réponse si l\'ordre ne changeait rien. Calcule chaque résultat en entier : ils sont différents.'],
      [nb(-v), 'C\'est ' + nb(r2) + ' − ' + nb(r1) + '. On demande le premier résultat moins le second.'],
      [nb(r1 + r2), 'C\'est ' + nb(r1) + ' + ' + nb(r2) + '. On demande une différence : le premier moins le second.'])
  };
}});

/* 69 · Un total aujourd'hui, un partage plus tard : le total bouge pour les deux, puis on revient en arrière. */
OFF.ajouter(69, {theme: 'algebre', saisie: false, lecon: 'alb-20-mise-en-equation', gen(R){
  const FOIS = {2: 'le double', 3: 'le triple', 4: 'quatre fois', 5: 'cinq fois'};
  /* p : le plus petit des deux ; g : l'autre ; [k, t, bornes du petit dans t ans]. Bornes : des âges plausibles. Jamais 5 ans et le triple, ni un total de 50 (l'original). */
  const S = R.pick([
    {ages: 1, k: [[3, 4, 11, 20], [3, 8, 12, 20], [2, 3, 21, 38], [2, 6, 21, 38], [2, 9, 21, 38]], p: 'le perroquet', g: 'la tortue', son: 'du perroquet',
     q: (s, k, t) => 'Une tortue et un perroquet ont ' + s + ' ans à eux deux. Dans ' + t + ' ans, l\'âge de la tortue sera ' + FOIS[k] + (k > 3 ? '' : ' de') + ' celui du perroquet. Quel âge a le perroquet aujourd\'hui ?'},
    {ages: 1, k: [[3, 4, 23, 31], [3, 8, 23, 31], [4, 5, 15, 21], [4, 10, 15, 21], [5, 6, 11, 16]], p: 'le cerisier', g: 'le chêne', son: 'du cerisier',
     q: (s, k, t) => 'Un chêne et un cerisier ont ' + s + ' ans à eux deux. Dans ' + t + ' ans, l\'âge du chêne sera ' + FOIS[k] + (k > 3 ? '' : ' de') + ' celui du cerisier. Quel âge a le cerisier aujourd\'hui ?'},
    {u: ' €', k: [[3, 4, 7, 20], [2, 3, 6, 20], [2, 6, 9, 25], [4, 5, 8, 20], [5, 6, 9, 16]], p: 'Hugo', g: 'Inès', son: 'de Hugo',
     q: (s, k, t) => 'Inès et Hugo ont ' + s + ' € à eux deux. Chacun reçoit ' + t + ' €. La somme d\'Inès est alors ' + FOIS[k] + (k > 3 ? '' : ' de') + ' celle de Hugo. Combien Hugo avait-il au départ, en euros ?'},
    {u: ' cartes', k: [[3, 4, 7, 20], [2, 3, 6, 20], [2, 6, 9, 25], [4, 5, 8, 16], [5, 6, 9, 14]], p: 'Sami', g: 'Nora', son: 'de Sami',
     q: (s, k, t) => 'Nora et Sami ont ' + s + ' cartes à eux deux. Chacun en gagne ' + t + '. Le nombre de cartes de Nora est alors ' + FOIS[k] + (k > 3 ? '' : ' de') + ' celui de Sami. Combien Sami avait-il de cartes au départ ?'}]);
  const [k, t, mi, ma] = R.pick(S.k); let x; do { x = R.int(mi, ma); } while ((k + 1) * x - 2 * t === 50);
  const d = x - t, total = (k + 1) * x - 2 * t, apres = total + 2 * t, u = S.ages ? ' ans' : S.u, n = z => nb(z) + (z === 1 && u === ' cartes' ? ' carte' : u), a = n(d), P = S.p[0].toUpperCase() + S.p.slice(1);
  const parts = barres('Une part pour ' + S.p + ', ' + MOTS[k] + ' parts égales pour ' + S.g, [[S.ages ? P + ', dans ' + t + ' ans' : P + ', à la fin', [[1, nb(x), 'ok']]], [S.g[0].toUpperCase() + S.g.slice(1) + (S.ages ? ', dans ' + t + ' ans' : ', à la fin'), Array.from({length: k}, () => [1, nb(x)])]]);
  return {
    q: S.q(total, k, t), a, choix: qcm(a, [n(x), n(total / (k + 1)), n((total + t) / (k + 1) - t)], voisins(d, u)),
    aide: [
      S.ages ? 'On connaît la somme de leurs âges aujourd\'hui : ' + total + ' ans. On sait aussi ce qui se passera dans ' + t + ' ans.\nAttention au moment : « ' + FOIS[k] + ' », c\'est dans ' + t + ' ans, pas aujourd\'hui.\nOn te demande l\'âge ' + S.son + ' aujourd\'hui. Ce sera un nombre d\'années.'
        : 'On connaît leur total au départ : ' + n(total) + '. On sait aussi ce qui se passe à la fin, quand chacun a ' + t + (S.u === ' €' ? ' €' : ' cartes') + ' de plus.\nAttention au moment : « ' + FOIS[k] + ' », c\'est à la fin, pas au départ.\nOn te demande ce que ' + S.p + ' avait au départ.',
      ['Exemple : Léa et Tom ont 14 bonbons à eux deux. On en donne 2 à chacun. Léa en a alors deux fois plus que Tom.\nOn a donné 2 bonbons deux fois : il y en a maintenant 14 + 2 + 2 = 18.\nTom a 1 part, Léa a 2 parts pareilles : cela fait 3 parts. Une part vaut 18 ÷ 3 = 6 bonbons. C\'est ce que Tom a maintenant.\nAvant le cadeau, il en avait donc 6 − 2 = 4, et Léa 14 − 4 = 10.\nOn vérifie : après le cadeau, ils en ont 6 et 12. C\'est bien le double.',
       barres('Après le cadeau : une part pour Tom, deux parts pour Léa', [['Tom, après', [[1, '6', 'ok']]], ['Léa, après', [[1, '6'], [1, '6']]]])],
      S.ages ? 'Va d\'abord dans ' + t + ' ans. ' + P + ' aura ' + t + ' ans de plus, et ' + S.g + ' aussi.\nAujourd\'hui, ils ont ' + total + ' ans à eux deux. Combien cela fera-t-il dans ' + t + ' ans ?\nTu peux aussi tester les réponses proposées une par une : laquelle donne bien « ' + FOIS[k] + ' » dans ' + t + ' ans ?'
        : 'Va d\'abord à la fin. ' + P + ' a ' + n(t) + ' de plus, et ' + S.g + ' aussi.\nAu départ, ils avaient ' + n(total) + ' à eux deux. Combien ont-ils à la fin ?\nTu peux aussi tester les réponses proposées une par une : laquelle donne bien « ' + FOIS[k] + ' » à la fin ?',
      [(S.ages ? 'Dans ' + t + ' ans, cela fera ' : 'À la fin, ils ont ') + n(apres) + ' à eux deux. ' + P + (S.ages ? ' aura' : ' a') + ' 1 part, et ' + S.g + ' ' + k + ' parts pareilles : cela fait ' + (k + 1) + ' parts.\nUne part vaut ' + apres + ' ÷ ' + (k + 1) + ' = ' + x + '.\nC\'est ' + (S.ages ? 'l\'âge ' + S.son + ' dans ' + t + ' ans. Quel âge cela fait-il aujourd\'hui ?' : (S.u === ' €' ? 'la somme ' + S.son + ' à la fin. Combien avait-il au départ ?' : 'le nombre de cartes ' + S.son + ' à la fin. Combien en avait-il au départ ?')), parts]
    ],
    expl: lignes(
      (S.ages ? 'Dans ' + t + ' ans, chacun aura ' + t + ' ans de plus. La somme des âges sera ' : 'À la fin, chacun a ' + n(t) + ' de plus. Le total est ') + total + ' + ' + t + ' + ' + t + ' = ' + apres + '.',
      P + (S.ages ? ' aura' : ' a') + ' alors 1 part, et ' + S.g + ' ' + k + ' parts : ' + (k + 1) + ' parts en tout. Une part vaut ' + apres + ' ÷ ' + (k + 1) + ' = ' + x + '.',
      P + (S.ages ? ' aura ' + x + ' ans dans ' + t + ' ans. Aujourd\'hui, cela fait ' : ' a ' + n(x) + ' à la fin. Au départ, cela faisait ') + x + ' − ' + t + ' = ' + a + '.',
      'On vérifie : ' + S.g + (S.ages ? ' a ' : ' avait ') + total + ' − ' + d + ' = ' + (total - d) + u + '. Avec ' + t + ' de plus, on a ' + x + ' et ' + k * x + ', et ' + k + ' × ' + x + ' = ' + k * x + '.'),
    erreurs: raisons(
      [n(x), S.ages ? 'C\'est son âge dans ' + t + ' ans. On demande son âge aujourd\'hui.' : 'C\'est ce que ' + S.p + ' a à la fin. On demande ce qu\'il avait au départ.'],
      [n(total / (k + 1)), 'C\'est ' + total + ' ÷ ' + (k + 1) + ' : on a partagé ' + (S.ages ? 'les âges d\'aujourd\'hui. Mais « ' + FOIS[k] + ' », c\'est dans ' + t + ' ans.' : 'le total du départ. Mais « ' + FOIS[k] + ' », c\'est à la fin.')],
      [n((total + t) / (k + 1) - t), 'On a ajouté ' + t + ' une seule fois au total. Mais ' + (S.ages ? 'les deux vieillissent' : 'les deux reçoivent ' + n(t)) + '.'])
  };
}});

/* 76 · Un nombre et son inverse : le carré de leur somme contient toujours deux rectangles d'aire 1 en trop. */
OFF.ajouter(76, {theme: 'algebre', saisie: false, lecon: 'alb-11-equations-carre', gen(R){
  const s = R.int(4, 10), r = s * s - 2;                                                              // jamais 3 : l'original
  const S = R.pick([
    {t: 'x', u: '', q: 'x est un nombre positif tel que x + 1/x = ' + s + '. Combien vaut x² + 1/x² ?', c: ['x', '1/x'], f: ['x²', '1', '1/x²'],
     d: 'On ne te donne pas x. 1/x est son inverse : c\'est 1 divisé par x. Par exemple, l\'inverse de 2 est 0,5, et 2 × 0,5 = 1.\nx², le carré de x, c\'est x multiplié par lui-même. 1/x², c\'est pareil pour l\'inverse.\nOn te donne la somme des deux nombres, et on te demande la somme de leurs carrés. Tu n\'as pas besoin de trouver x.', r: 'Donc x² + 1/x² vaut '},
    {t: 'x', u: '', q: 'On additionne un nombre positif x et son inverse 1/x : on trouve ' + s + '. Combien vaut x² + 1/x² ?', c: ['x', '1/x'], f: ['x²', '1', '1/x²'],
     d: '1/x est l\'inverse de x, c\'est-à-dire 1 divisé par x. Si x valait 2, son inverse serait 0,5, et 2 × 0,5 = 1.\nLe petit 2 veut dire « multiplié par lui-même » : c\'est le carré du nombre.\nOn connaît la somme des deux nombres. On te demande la somme de leurs carrés. Tu peux la trouver sans chercher x.', r: 'Donc x² + 1/x² vaut '},
    {t: 'mots', u: '', q: 'Un nombre positif et son inverse ont pour somme ' + s + '. Quelle est la somme de leurs carrés ?', c: ['nombre', 'inverse'], f: ['carré', '1', 'carré'],
     d: 'L\'inverse d\'un nombre, c\'est 1 divisé par ce nombre. L\'inverse de 2 est 0,5, et 2 × 0,5 = 1.\nLe carré d\'un nombre, c\'est ce nombre multiplié par lui-même.\nOn connaît la somme des deux nombres. On te demande la somme de leurs carrés. Tu n\'as pas besoin de trouver ces nombres.', r: 'La somme des deux carrés vaut donc '},
    {t: 'terrain', u: ' m²', q: 'Un rectangle a une aire de 1 m². Sa longueur et sa largeur font ' + s + ' m à elles deux. On construit un carré sur sa longueur et un autre sur sa largeur. Quelle est l\'aire totale de ces deux carrés ?', c: ['longueur', 'largeur'], f: ['carré', '1 m²', 'carré'],
     d: 'Le premier carré a pour côté la longueur du rectangle. Le second a pour côté sa largeur.\nOn ne connaît ni l\'une ni l\'autre, seulement leur somme, ' + s + ' m, et l\'aire du rectangle, 1 m².\nOn te demande l\'aire des deux carrés réunis, en m². Tu n\'as pas besoin de trouver la longueur.', r: 'L\'aire totale des deux carrés est donc '}]);
  const terrain = S.t === 'terrain', n = z => nb(z) + S.u, a = n(r);
  const essai = (terrain ? 'Essaie avec un rectangle de 2 m sur 0,5 m. Un seul carré de 2,5 m de côté' : 'Essaie avec 2 et son inverse 0,5. Le carré de leur somme') + ' : 2,5 × 2,5 = 6,25. ' + (terrain ? 'Les deux carrés' : 'La somme de leurs carrés') + ' : 4 + 0,25 = 4,25.';
  return {
    q: S.q, a, choix: qcm(a, [n(s * s), n(s * s + 2), n(s)]),
    aide: [
      S.d,
      ['Exemple : ' + (terrain ? 'un rectangle de 2 m sur 0,5 m. Son aire est bien 2 × 0,5 = 1 m². Longueur + largeur : 2,5 m.\nLes deux carrés ont pour aires 2 × 2 = 4 et 0,5 × 0,5 = 0,25. Total : 4,25 m².' : 'le nombre 2 et son inverse 0,5. Leur somme est 2 + 0,5 = 2,5.\nLeurs carrés sont 2 × 2 = 4 et 0,5 × 0,5 = 0,25. La somme des carrés est 4,25.') +
        '\nDessine maintenant un grand carré de côté 2,5. Son aire est 2,5 × 2,5 = 6,25. C\'est 2 de trop.\nLe dessin montre pourquoi : ce grand carré contient les deux petits, 4 et 0,25, et aussi deux rectangles colorés.\nChaque rectangle mesure 2 sur 0,5 : son aire est 1. Les deux font 2.\nOn retrouve 6,25 − 2 = 4,25.',
       carre4('Un carré de côté 2,5 coupé en quatre : deux carrés d\'aires 4 et 0,25, et deux rectangles d\'aire 1', ['2', '0,5'], ['4', '1', '0,25'], 118, 36)],
      'Dessine un grand carré dont le côté est la somme, ' + s + '.\nComme dans l\'exemple, il contient les deux carrés que tu cherches, et aussi deux rectangles.\nQuelle est l\'aire de ce grand carré ?',
      ['L\'aire du grand carré est ' + s + ' × ' + s + ' = ' + s * s + '.\nChaque rectangle coloré a pour côtés ' + (terrain ? 'la longueur et la largeur : c\'est le rectangle de départ, d\'aire 1' : 'le nombre et son inverse : son aire est toujours 1') + '.\nEnlève ces deux rectangles. Que reste-t-il pour les deux carrés ?',
       carre4('Le grand carré de côté ' + s + ' : les deux carrés cherchés et deux rectangles d\'aire 1', S.c, S.f, 100, 62)]
    ],
    expl: lignes(
      'Un grand carré de côté ' + s + ' a une aire de ' + s + ' × ' + s + ' = ' + s * s + '.',
      'Il contient les deux carrés cherchés, et deux rectangles. Chacun a une aire de 1, car ' + (terrain ? 'c\'est le rectangle de départ' : 'un nombre multiplié par son inverse donne 1') + '.',
      'On enlève les deux rectangles : ' + s * s + ' − 2 = ' + r + '.',
      S.r + a + '.'),
    erreurs: raisons(
      [n(s * s), 'C\'est ' + s + ' × ' + s + ', ' + (terrain ? 'un seul carré de ' + s + ' m de côté' : 'le carré de la somme') + '. ' + essai],
      [n(s * s + 2), 'C\'est ' + s + ' × ' + s + ', plus 2. ' + essai + ' Compare ces deux résultats.'],
      [n(s), 'C\'est la somme ' + (terrain ? 'de la longueur et de la largeur' : 'des deux nombres') + ', pas celle ' + (terrain ? 'des aires des deux carrés' : 'de leurs carrés') + '.'])
  };
}});
})();
