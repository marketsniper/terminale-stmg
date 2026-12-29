/* ===== Maths · Objectif Albert School : tests d'entraînement, dénombrement (11 questions ; socle : albert-off.js) =====
   Entraînement : 4 paires, 19 diagonales, 25 trajets sur un quadrillage, 29 ordre en partie imposé, 31 carrés d'une grille.
   Test blanc : 44 choix combinés, 50 multiples, 57 côte à côte, 64 chiffres différents, 70 en cercle, 77 objets identiques. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, liste, lignes, qcm} = OFF.outils;
const {arbre, tableau, cases, dessin} = OFF.fig;

/* Prénoms des énoncés. Ceux des exemples (Léo, Zoé, Max, Eva) n'y sont jamais ; aucun ne demande « d' ». */
const NOMS = ['Lina', 'Sarah', 'Jade', 'Tom', 'Clara', 'Rayan', 'Paul', 'Manon', 'Karim', 'Julie'];
/* 5, 4, 3, 2, 1 ; écrit « 5 × 4 × 3 × 2 × 1 » ; et son résultat. */
const descente = k => Array.from({length: k}, (_, i) => k - i);
const produit = k => descente(k).join(' × ');
const fact = k => descente(k).reduce((p, x) => p * x, 1);
/* n points sur un cercle : le premier en haut, les autres dans le sens des aiguilles d'une montre. */
const ronde = (n, x, y, r) => Array.from({length: n}, (_, i) => [x + r * Math.sin(2 * Math.PI * i / n), y - r * Math.cos(2 * Math.PI * i / n)]);

/* 4 · Chacun avec chacun des autres, une seule fois : chaque paire est comptée deux fois. */
/* n points, un trait par lien. Ceux du point du haut en fort ; tout : les autres aussi, en fin. */
function reseau(alt, n, tout){
  const P = ronde(n, 110, 92, 82), el = [];
  if (tout) for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) el.push(['ligne', [P[i], P[j]], 'gris']);
  for (let i = 1; i < n; i++) el.push(['ligne', [P[0], P[i]], 'ok']);
  P.forEach(p => el.push(['point', p]));
  return dessin(alt, 220, 184, el);
}
OFF.ajouter(4, {theme: 'denombrement', saisie: true, lecon: 'alb-24-classements', gen(R){
  const n = R.int(7, 12), m = n - 1, D = n * m, a = nb(D / 2);      // jamais 6, le nombre de l'original
  const [A, B] = R.shuffle(NOMS);
  const C = R.pick([
    {q: `Une réunion commence avec ${n} personnes. Chacune serre une fois la main de chacune des autres. Combien de poignées de main cela fait-il en tout ?`,
     c: `Chacune des ${n} personnes serre la main de toutes les autres. Tu cherches le nombre de poignées de main, pas le nombre de personnes.\nAttention à « une fois » : quand ${A} serre la main de ${B}, ${B} serre aussi celle de ${A}. C'est une seule poignée de main.`,
     t: `Suis une seule personne, celle du haut sur le dessin. Chaque trait est une poignée de main.\nElle serre la main de toutes les autres, mais pas la sienne. Il y a ${n} personnes en tout : combien de mains serre-t-elle ?`,
     f: `Chacune des ${n} personnes serre ${m} mains : ${n} × ${m} = ${D}.\nMais une poignée de main se fait à deux, comme un trait a deux bouts. Elle a donc été comptée deux fois. Il reste à diviser ${D} par 2.`,
     x: [`Chacune des ${n} personnes serre la main des ${m} autres.`, `Mais chaque poignée de main est comptée deux fois, une fois par personne.`], l: 'poignées de main', lien: 'une poignée de main par trait',
     e: [`C'est ${n} × ${m}. Chaque poignée de main y est comptée deux fois, une fois par personne.`,
         `C'est ${n} × ${n}, comme si chaque personne serrait aussi sa propre main. Et chaque poignée de main y est comptée deux fois.`,
         `C'est ${n} × 2. Une poignée de main se fait bien à 2, mais chaque personne en donne ${m}.`]},
    {q: `Le soir du Nouvel An, ${n} amis s'appellent au téléphone, toujours deux par deux. Chacun parle une seule fois avec chacun des autres. Combien d'appels y a-t-il en tout ?`,
     c: `Chacun des ${n} amis parle avec tous les autres. Tu cherches le nombre d'appels, pas le nombre d'amis.\nAttention à « une seule fois » : si ${A} a parlé avec ${B}, alors ${B} a aussi parlé avec ${A}. C'est un seul appel.`,
     t: `Suis un seul ami, celui du haut sur le dessin. Chaque trait est un appel.\nIl parle avec tous les autres, mais pas avec lui-même. Ils sont ${n} en tout : à combien d'appels participe-t-il ?`,
     f: `Chacun des ${n} amis participe à ${m} appels : ${n} × ${m} = ${D}.\nMais un appel se fait à deux, comme un trait a deux bouts. Il a donc été compté deux fois. Il reste à diviser ${D} par 2.`,
     x: [`Chacun des ${n} amis parle avec les ${m} autres.`, `Mais chaque appel est compté deux fois, une fois par ami.`], l: 'appels', lien: 'un appel par trait',
     e: [`C'est ${n} × ${m}. Chaque appel y est compté deux fois, une fois par ami.`,
         `C'est ${n} × ${n}, comme si chaque ami s'appelait aussi lui-même. Et chaque appel y est compté deux fois.`,
         `C'est ${n} × 2. Un appel se fait bien à 2, mais chaque ami participe à ${m} appels.`]},
    {q: `Pendant une fête, ${n} amis font des photos à deux. Chacun pose une seule fois avec chacun des autres. Combien de photos cela fait-il en tout ?`,
     c: `Sur chaque photo, il y a deux amis. Tu cherches le nombre de photos, pas le nombre d'amis.\nAttention à « une seule fois » : ${A} avec ${B}, ou ${B} avec ${A}, c'est la même photo. Elle ne compte qu'une fois.`,
     t: `Suis un seul ami, celui du haut sur le dessin. Chaque trait est une photo.\nIl pose avec tous les autres, mais pas avec lui-même. Ils sont ${n} en tout : sur combien de photos est-il ?`,
     f: `Chacun des ${n} amis est sur ${m} photos : ${n} × ${m} = ${D}.\nMais il y a deux amis par photo, comme un trait a deux bouts. Chaque photo a donc été comptée deux fois. Il reste à diviser ${D} par 2.`,
     x: [`Chacun des ${n} amis pose avec les ${m} autres.`, `Mais chaque photo est comptée deux fois, une fois par ami.`], l: 'photos', lien: 'une photo par trait',
     e: [`C'est ${n} × ${m}. Chaque photo y est comptée deux fois, une fois par ami.`,
         `C'est ${n} × ${n}, comme si chaque ami posait aussi avec lui-même. Et chaque photo y est comptée deux fois.`,
         `C'est ${n} × 2. Il y a bien 2 amis par photo, mais chaque ami est sur ${m} photos.`]},
    {q: `Une île compte ${n} villages. Une route directe relie chaque village à chacun des autres, sans passer par un troisième. Combien de routes y a-t-il sur l'île ?`,
     c: `Chaque village a une route vers chacun des autres. Tu cherches le nombre de routes, pas le nombre de villages.\nAttention : entre deux villages, c'est la même route à l'aller et au retour. Elle ne compte qu'une fois.`,
     t: `Place-toi dans un seul village, celui du haut sur le dessin. Chaque trait est une route.\nUne route part vers chacun des autres villages. Il y a ${n} villages en tout : combien de routes partent du tien ?`,
     f: `De chacun des ${n} villages partent ${m} routes : ${n} × ${m} = ${D}.\nMais une route a deux bouts. Elle a donc été comptée deux fois, une fois dans chaque village. Il reste à diviser ${D} par 2.`,
     x: [`De chacun des ${n} villages partent ${m} routes, une vers chacun des autres.`, `Mais chaque route est comptée deux fois, une fois à chaque bout.`], l: 'routes', lien: 'une route par trait',
     e: [`C'est ${n} × ${m}. Chaque route y est comptée deux fois, une fois à chaque bout.`,
         `C'est ${n} × ${n}, comme si une route reliait chaque village à lui-même. Et chaque route y est comptée deux fois.`,
         `C'est ${n} × 2. Une route a bien 2 bouts, mais il en part ${m} de chaque village.`]}
  ]);
  const Q = [[60, 24], [180, 24], [180, 124], [60, 124]];                 // Léo, Zoé, Max, Eva
  return {
    q: C.q, a, choix: qcm(a, [nb(D), nb(n * n), nb(2 * n)]),
    aide: [
      C.c,
      ['Exemple : quatre amis dansent deux par deux. Chacun danse une fois avec chacun des autres.\nOn écrit toutes les danses : Léo et Zoé, Léo et Max, Léo et Eva, Zoé et Max, Zoé et Eva, Max et Eva. Il y en a 6.\nPlus vite : chacun fait 3 danses (pour Léo, les traits épais) et ils sont 4, donc 4 × 3 = 12.\nMais la danse de Léo et Zoé est comptée chez Léo, puis encore chez Zoé. Chaque danse compte double, alors on divise par 2 : 12 ÷ 2 = 6.',
       dessin('Quatre amis reliés deux par deux : six traits, un par danse, dont trois pour Léo', 240, 148, [
         ['ligne', [Q[1], Q[2]]], ['ligne', [Q[1], Q[3]]], ['ligne', [Q[2], Q[3]]],
         ['ligne', [Q[0], Q[1]], 'ok'], ['ligne', [Q[0], Q[2]], 'ok'], ['ligne', [Q[0], Q[3]], 'ok'],
         ['point', Q[0]], ['point', Q[1]], ['point', Q[2]], ['point', Q[3]],
         ['texte', [48, 24], 'Léo', 'fin', 'ok'], ['texte', [192, 24], 'Zoé', 'debut'], ['texte', [192, 124], 'Max', 'debut'], ['texte', [48, 124], 'Eva', 'fin']])],
      [C.t, reseau(`${n} points, et les traits qui partent du premier : ${C.lien}`, n)],
      [C.f, reseau(`Les ${n} points tous reliés deux par deux, ${C.lien}`, n, true)]
    ],
    expl: lignes(C.x[0], `Cela fait ${n} × ${m} = ${D}.`, C.x[1], `On divise donc par 2 : ${D} ÷ 2 = ${a} ${C.l}.`),
    erreurs: [[nb(D), C.e[0]], [nb(n * n), C.e[1]], [nb(2 * n), C.e[2]]]
  };
}});

/* 19 · Diagonales : on écarte le sommet et ses deux voisins, puis on divise par 2. */
/* Polygone et ce qui part du sommet du haut. Étape 3 : toutes ses diagonales. Étape 4 : une seule, vue de ses deux bouts. */
function eventail(alt, n, unSeul){
  const P = ronde(n, 130, 112, 84), el = [['forme', P, 'gris']], k = Math.floor(n * .38);
  for (let i = 2; i < n - 1; i++) if (!unSeul || i !== k) el.push(['ligne', [P[0], P[i]], unSeul ? 'gris' : '']);
  if (unSeul) el.push(['ligne', [P[0], P[k]], 'ok']);
  P.forEach((p, i) => el.push(['point', p, unSeul ? (i === 0 || i === k ? 'ok' : '') : (i > 1 && i < n - 1 ? 'ok' : '')]));
  if (unSeul) el.push(['texte', [130, 13], 'une fois ici', 'milieu', 'ok'], ['texte', [P[k][0] + 8, P[k][1] + 6], 'une fois là', 'debut', 'ok']);
  else el.push(['texte', [130, 13], 'départ', 'milieu', 'ok'], ['texte', [P[1][0] + 9, P[1][1] - 4], 'voisin', 'debut', 'gris'], ['texte', [P[n - 1][0] - 9, P[n - 1][1] - 4], 'voisin', 'fin', 'gris']);
  return dessin(alt, 314, 204, el);
}
OFF.ajouter(19, {theme: 'denombrement', saisie: true, lecon: null, gen(R){
  const n = R.pick([8, 10, 14, 16, 18, 20]), m = n - 3, D = n * m, a = nb(D / 2);      // jamais 12 ; pair, pour que l'erreur « un de trop » tombe juste
  const [A, B] = R.shuffle(NOMS);
  const C = R.pick([
    {q: `On trace toutes les diagonales d'un polygone à ${n} côtés, c'est-à-dire tous les segments qui relient deux sommets sans être un côté. Combien de diagonales obtient-on ?`,
     c: `Un polygone, c'est une figure fermée faite de traits droits. Celui-ci a ${n} côtés, donc ${n} sommets. Un sommet, c'est un coin.\nUne diagonale va d'un coin à un autre en traversant la figure. Entre deux coins voisins, le trait est un côté : il ne compte pas.\nIl faut compter toutes les diagonales.`,
     t: `Les sommets sont comme les amis autour de la table. Place-toi sur un seul, celui du haut.\nTu ne peux pas tracer vers lui-même. Vers ses deux voisins non plus : ces traits-là sont des côtés.\nLe polygone a ${n} sommets. Combien de diagonales partent du tien ?`,
     f: `De chaque sommet partent ${n} − 3 = ${m} diagonales. Pour les ${n} sommets : ${n} × ${m} = ${D}.\nMais une diagonale a deux bouts, comme le trait épais du dessin. Elle est comptée à chaque bout, donc deux fois. Dernier geste : divise ${D} par 2.`,
     x: [`D'un sommet, on ne trace ni vers lui-même, ni vers ses deux voisins. Il en reste ${n} − 3 = ${m}.`, `Les ${n} sommets donnent donc ${n} × ${m} = ${D}.`, `Mais chaque diagonale est comptée deux fois, une fois à chaque bout.`], l: 'diagonales',
     e: [`C'est ${n} × ${n - 4} ÷ 2 : on a écarté un sommet de trop. D'un sommet, on ne trace ni vers lui-même, ni vers ses deux voisins. Combien de sommets reste-t-il ?`,
         `C'est le nombre de traits entre deux sommets, voisins ou non. Or un côté n'est pas une diagonale. Combien de traits faut-il retirer ?`,
         `C'est ${n} × ${m}. Chaque diagonale y est comptée deux fois, une fois à chaque bout.`]},
    {q: `On marque ${n} points sur un cercle, puis on relie chaque point à ses deux voisins. Combien d'autres segments peut-on tracer entre deux de ces points ?`,
     c: `Un segment, c'est un trait droit entre deux points. Les traits entre voisins sont déjà faits : il y en a ${n}, tout autour.\nLe mot important est « autres » : ces ${n} traits du tour ne comptent pas. Combien de traits peut-on encore ajouter ?`,
     t: `Les points sont comme les amis autour de la table. Place-toi sur un seul, celui du haut.\nTu ne peux pas tracer vers lui-même. Vers ses deux voisins non plus : ces traits-là existent déjà.\nIl y a ${n} points en tout. Combien de nouveaux traits partent du tien ?`,
     f: `De chaque point partent ${n} − 3 = ${m} nouveaux traits. Pour les ${n} points : ${n} × ${m} = ${D}.\nMais un trait a deux bouts, comme celui qui est épais sur le dessin. Il est compté à chaque bout, donc deux fois. Dernier geste : divise ${D} par 2.`,
     x: [`D'un point, on ne trace ni vers lui-même, ni vers ses deux voisins. Il en reste ${n} − 3 = ${m}.`, `Les ${n} points donnent donc ${n} × ${m} = ${D}.`, `Mais chaque segment est compté deux fois, une fois à chaque bout.`], l: 'segments',
     e: [`C'est ${n} × ${n - 4} ÷ 2 : on a écarté un point de trop. D'un point, on ne trace ni vers lui-même, ni vers ses deux voisins. Combien de points reste-t-il ?`,
         `C'est le nombre de traits entre deux points, voisins ou non. Or les traits entre voisins sont déjà faits. Combien de traits faut-il retirer ?`,
         `C'est ${n} × ${m}. Chaque segment y est compté deux fois, une fois à chaque bout.`]},
    {q: `Autour d'une table ronde, ${n} collectionneurs s'échangent des cartes. Chacun fait un échange avec chacun des autres, sauf avec ses deux voisins. Combien d'échanges y a-t-il en tout ?`,
     c: `Un échange se fait à deux : celui de ${A} avec ${B} est aussi celui de ${B} avec ${A}. Il ne compte qu'une fois.\nRegarde bien « sauf avec ses deux voisins » : chacun laisse de côté la personne assise à sa gauche et celle assise à sa droite.\nLa réponse est un nombre d'échanges, pas un nombre de personnes.`,
     t: `Suis une seule personne, celle du haut. Chaque trait est un échange.\nElle n'échange ni avec elle-même, ni avec ses deux voisins.\nIl y a ${n} personnes à la table. Avec combien d'entre elles fait-elle un échange ?`,
     f: `Chaque personne fait ${n} − 3 = ${m} échanges. Pour les ${n} personnes : ${n} × ${m} = ${D}.\nMais un échange se fait à deux, comme le trait épais a deux bouts. Il est compté chez l'un et chez l'autre, donc deux fois. Dernier geste : divise ${D} par 2.`,
     x: [`Une personne n'échange ni avec elle-même, ni avec ses deux voisins. Il en reste ${n} − 3 = ${m}.`, `Les ${n} personnes donnent donc ${n} × ${m} = ${D}.`, `Mais chaque échange est compté deux fois, une fois par personne.`], l: 'échanges',
     e: [`C'est ${n} × ${n - 4} ÷ 2 : on a écarté une personne de trop. On n'échange ni avec soi-même, ni avec ses deux voisins. Combien de personnes reste-t-il ?`,
         `Ce serait le nombre d'échanges si tout le monde échangeait avec tout le monde. Or les voisins n'échangent pas entre eux. Combien d'échanges faut-il retirer ?`,
         `C'est ${n} × ${m}. Chaque échange y est compté deux fois, une fois par personne.`]},
    {q: `Un jardin rond est entouré de ${n} piquets. Une corde relie déjà chaque piquet à ses deux voisins. On tend une guirlande entre deux piquets chaque fois qu'ils ne sont pas voisins. Combien de guirlandes faut-il ?`,
     c: `Une guirlande va d'un piquet à un autre, au-dessus du jardin.\nRegarde bien « pas voisins » : entre deux piquets voisins, il y a déjà une corde, donc pas de guirlande.\nIl faut compter toutes les guirlandes.`,
     t: `Les piquets sont comme les amis autour de la table. Place-toi à un seul, celui du haut.\nAucune guirlande ne va vers lui-même, ni vers ses deux voisins.\nIl y a ${n} piquets en tout. Combien de guirlandes partent du tien ?`,
     f: `De chaque piquet partent ${n} − 3 = ${m} guirlandes. Pour les ${n} piquets : ${n} × ${m} = ${D}.\nMais une guirlande a deux bouts, comme le trait épais du dessin. Elle est comptée à chaque bout, donc deux fois. Dernier geste : divise ${D} par 2.`,
     x: [`D'un piquet, aucune guirlande ne va vers lui-même, ni vers ses deux voisins. Il en reste ${n} − 3 = ${m}.`, `Les ${n} piquets donnent donc ${n} × ${m} = ${D}.`, `Mais chaque guirlande est comptée deux fois, une fois à chaque bout.`], l: 'guirlandes',
     e: [`C'est ${n} × ${n - 4} ÷ 2 : on a écarté un piquet de trop. D'un piquet, aucune guirlande ne va vers lui-même, ni vers ses deux voisins. Combien de piquets reste-t-il ?`,
         `C'est le nombre de paires de piquets, voisins ou non. Or deux voisins ont une corde, pas une guirlande. Combien de paires faut-il retirer ?`,
         `C'est ${n} × ${m}. Chaque guirlande y est comptée deux fois, une fois à chaque bout.`]}
  ]);
  const P = ronde(6, 120, 94, 66), T = ronde(6, 120, 94, 82), el = [['forme', P, 'gris']];
  for (let i = 0; i < 6; i++) for (let j = i + 2; j < 6; j++) if (i || j < 5) el.push(['ligne', [P[i], P[j]], i ? '' : 'ok']);
  P.forEach((p, i) => el.push(['point', p], ['texte', T[i], String(i + 1), 'milieu', i ? '' : 'ok']));
  return {
    q: C.q, a, choix: qcm(a, [nb(n * (n - 4) / 2), nb(n * (n - 1) / 2), nb(D)]),
    aide: [
      C.c,
      ['Exemple : 6 amis trinquent autour d\'une table, chacun avec tous les autres sauf ses deux voisins.\nOn leur donne un numéro et on écrit tout : 1 et 3, 1 et 4, 1 et 5, 2 et 4, 2 et 5, 2 et 6, 3 et 5, 3 et 6, 4 et 6. Cela fait 9 fois.\nSans tout écrire : le numéro 1 laisse de côté 3 personnes, lui-même, le 2 et le 6. Il trinque donc 6 − 3 = 3 fois.\nPour les 6 amis, 6 × 3 = 18. Mais « 1 et 3 » est compté chez le 1 et chez le 3. On divise donc par 2 : 18 ÷ 2 = 9.',
       dessin('Six amis numérotés autour d\'une table, un trait entre deux amis qui trinquent, dont trois pour le numéro 1', 240, 188, el)],
      [C.t, eventail(`Le point du haut est relié à tous les autres, sauf à ses deux voisins, sur ${n} points`, n)],
      [C.f, eventail(`Un trait épais compté à ses deux bouts, parmi ${n} points`, n, true)]
    ],
    expl: lignes(...C.x, `On divise par 2 : ${D} ÷ 2 = ${a} ${C.l}.`),
    erreurs: [[nb(n * (n - 4) / 2), C.e[0]], [nb(n * (n - 1) / 2), C.e[1]], [nb(D), C.e[2]]]
  };
}});

/* 25 · Trajets sur un quadrillage : à chaque croisement, le nombre de façons d'y arriver. */
/* L × H carreaux. vers : 'bas' ou 'haut' (sens du trajet). ecrit(i, j) : [texte, marque] au croisement situé i pas à droite et j pas plus loin. */
function quadrillage(alt, L, H, vers, ecrit){
  const P = H > 4 ? 34 : 42, x = i => 26 + P * i, y = j => 42 + P * (vers === 'bas' ? j : H - j), el = [], bas = 42 + P * H + 15;
  for (let i = 0; i <= L; i++) el.push(['ligne', [[x(i), y(0)], [x(i), y(H)]], 'gris']);
  for (let j = 0; j <= H; j++) el.push(['ligne', [[x(0), y(j)], [x(L), y(j)]], 'gris']);
  for (let i = 0; i <= L; i++) for (let j = 0; j <= H; j++){
    const t = ecrit(i, j);
    el.push(['point', [x(i), y(j)], t && t[1]]);
    if (t) el.push(['texte', [x(i) - 5, y(j) - 10], t[0], 'fin', t[1]]);
  }
  el.push(['texte', [4, vers === 'bas' ? 11 : bas], 'départ', 'debut', 'gris'], ['texte', [x(L) + 6, vers === 'bas' ? bas : 11], 'arrivée', 'fin', 'gris']);
  return dessin(alt, x(L) + 10, bas + 9, el);
}
OFF.ajouter(25, {theme: 'denombrement', saisie: true, lecon: null, gen(R){
  const [L, H] = R.pick([[4, 3], [3, 4], [4, 2], [2, 4], [5, 2], [2, 5], [6, 2], [2, 6]]), pas = L + H;      // jamais 3 sur 3
  const F = [];                                                            // F[j][i] : façons d'arriver après i pas à droite et j pas dans l'autre sens
  for (let j = 0; j <= H; j++){ F.push([]); for (let i = 0; i <= L; i++) F[j].push(i && j ? F[j][i - 1] + F[j - 1][i] : 1); }
  const N = F[H][L], a = nb(N), g = F[H][L - 1], h = F[H - 1][L], grand = Math.max(g, h);
  const nom = R.pick(NOMS);
  const C = R.pick([
    {vers: 'haut', d: ['vers la droite', 'vers le haut'], mot: 'Le mot « seulement » compte : on ne revient jamais en arrière.',
     q: `Un quadrillage a ${L} carreaux en largeur et ${H} en hauteur. On part du coin en bas à gauche pour rejoindre le coin en haut à droite. On suit les traits, seulement vers la droite ou vers le haut. Combien de trajets différents y a-t-il ?`},
    {vers: 'bas', d: ['vers la droite', 'vers le bas'], mot: '« Jamais en arrière » veut dire qu\'aucun détour n\'est permis.',
     q: `Un rectangle est découpé en ${H} lignes de ${L} petits carrés. Une fourmi suit les traits, du coin en haut à gauche jusqu'au coin en bas à droite. Elle avance vers la droite ou vers le bas, jamais en arrière. Combien de trajets différents peut-elle suivre ?`},
    {vers: 'bas', carte: 'Sur le dessin, l\'est est à droite et le sud est en bas.', d: ['vers l\'est', 'vers le sud'], mot: 'Le mot « seulement » compte : aucun détour n\'est permis.',
     q: `Dans un quartier, les rues forment un quadrillage. Depuis chez ${nom}, le cinéma est ${L} rues plus à l'est et ${H} rues plus au sud. ${nom} marche seulement vers l'est ou vers le sud. Combien de trajets différents mènent au cinéma ?`},
    {vers: 'haut', carte: 'Sur le dessin, le fond de l\'entrepôt est en haut.', d: ['vers la droite', 'vers le fond'], mot: 'Le mot « seulement » compte : le robot ne revient jamais en arrière.',
     q: `Dans un entrepôt, les allées forment un quadrillage. Un robot doit rejoindre un colis placé ${L} allées plus à droite et ${H} allées plus au fond. Il roule seulement vers la droite ou vers le fond. Combien de trajets différents peut-il suivre ?`}
  ]);
  const haut = C.vers === 'haut', bord = haut ? 'du bas' : 'du haut', par = haut ? 'par le bas' : 'par le haut';      // l'exemple va dans le même sens que la question
  return {
    q: C.q, a, choix: qcm(a, [nb(pas), nb(grand), nb(pas * pas)]),
    aide: [
      `Un trajet, c'est une suite de pas. Il faut toujours ${L} pas ${C.d[0]} et ${H} pas ${C.d[1]} : seul l'ordre des pas change.\nLa réponse est un nombre de trajets, pas un nombre de pas. ${C.mot}`,
      [`Exemple : un quadrillage de 2 carreaux sur 2. On part en ${haut ? 'bas' : 'haut'} à gauche, on arrive en ${haut ? 'haut' : 'bas'} à droite.\nTous les trajets : ${'→→↓↓, →↓→↓, →↓↓→, ↓→→↓, ↓→↓→, ↓↓→→'.replace(/↓/g, haut ? '↑' : '↓')}. Il y en a 6.\nAu lieu de tout écrire, on note à chaque croisement le nombre de façons d'y arriver. Sur le bord ${bord} et sur le bord de gauche, c'est 1 : on y va tout droit.\nAu milieu, on arrive par la gauche (1 façon) ou ${par} (1 façon) : 1 + 1 = 2.\nOn continue pareil : 2 + 1 = 3 à deux endroits, puis 3 + 3 = 6 à l'arrivée.`,
       quadrillage(`Quadrillage de 2 sur 2, à partir du bord ${bord} : 1, 1, 1, puis 1, 2, 3, puis 1, 3, 6`, 2, 2, C.vers, (i, j) => [String([[1, 1, 1], [1, 2, 3], [1, 3, 6]][j][i]), i === 2 && j === 2 ? 'ok' : ''])],
      [`Trace le quadrillage au brouillon. ${C.carte ? C.carte + ' ' : ''}Sur le bord ${bord} et sur le bord de gauche, écris 1 à chaque croisement : on y va tout droit.\nRegarde le croisement marqué « ? ». On y arrive par la gauche (1 façon) ou ${par} (1 façon).\nQuel nombre écris-tu ? Remplis ensuite les croisements suivants de la même manière.`,
       quadrillage(`Quadrillage de ${L} sur ${H} : des 1 sur les deux bords du départ, le reste à remplir`, L, H, C.vers, (i, j) => !i || !j ? ['1', ''] : i === 1 && j === 1 ? ['?', 'ok'] : null)],
      [`Tous les croisements sont remplis, sauf l'arrivée.\nOn y entre par la gauche (${g} façons) ou ${par} (${h} façons). Ajoute ces deux nombres.`,
       quadrillage(`Quadrillage de ${L} sur ${H} : le nombre de façons à chaque croisement, sauf à l'arrivée`, L, H, C.vers, (i, j) => i === L && j === H ? ['?', 'ok'] : [nb(F[j][i]), (i === L - 1 && j === H) || (i === L && j === H - 1) ? 'ok' : ''])]
    ],
    fig: quadrillage(`Quadrillage de ${L} sur ${H} : le nombre de façons à chaque croisement, ${a} à l'arrivée`, L, H, C.vers, (i, j) => [nb(F[j][i]), i === L && j === H ? 'ok' : '']),
    expl: lignes(
      'À chaque croisement, on écrit le nombre de façons d\'y arriver.',
      'Sur les deux bords du départ, c\'est 1, car on y va tout droit.',
      `Ailleurs, on arrive par la gauche ou ${par}, donc on additionne ces deux nombres.`,
      `Aux deux croisements juste avant l'arrivée, on trouve ${g} et ${h}.`,
      `À l'arrivée : ${g} + ${h} = ${a} trajets.`),
    erreurs: [
      [nb(pas), `C'est le nombre de pas d'un seul trajet : ${L} + ${H}. On demande combien de trajets différents existent.`],
      [nb(grand), `C'est le nombre de façons d'atteindre un des deux croisements juste avant l'arrivée. Il faut y ajouter les façons d'atteindre l'autre.`],
      [nb(pas * pas), `C'est ${pas} × ${pas}. Un trajet fait bien ${pas} pas, mais on ne multiplie pas les pas : croisement après croisement, on compte les façons d'y arriver.`]]
  };
}});

/* 29 · Tout l'ordre est imposé, sauf la place d'une personne. */
/* File vue de dessus : un point et un prénom par personne, un « ? » (ou son numéro) à chaque place libre. */
function file(alt, noms, haut, bas, num){
  const P = 30, k = noms.length, el = [['ligne', [[52, 4], [52, P * k + 26]], 'gris']];
  for (let i = 0; i <= k; i++) el.push(['ligne', [[34, P * i + 15], [46, P * i + 15]], 'ok'], ['texte', [24, P * i + 15], num ? String(i + 1) : '?', 'milieu', 'ok']);
  noms.forEach((x, i) => el.push(['point', [52, P * (i + 1)]], ['texte', [66, P * (i + 1)], x, 'debut']));
  el.push(['texte', [66, 13], haut, 'debut', 'gris'], ['texte', [66, P * k + 19], bas, 'debut', 'gris']);
  return dessin(alt, 190, P * k + 30, el);
}
/* Étagère : k tomes numérotés ; trous : un « ? » à chaque place libre ; num : un trait et, dessous, le numéro de la place. */
function etagere(alt, k, trous, num){
  const el = [], pas = trous ? 37 : 24; let x = trous ? 17 : 4;
  for (let i = 0; i < k; i++, x += pas) el.push(['forme', [[x, 10], [x + 20, 10], [x + 20, 66], [x, 66]]], ['texte', [x + 10, 38], String(i + 1), 'milieu']);
  if (trous) for (let i = 0; i <= k; i++){
    const c = 8.5 + pas * i;
    if (num) el.push(['ligne', [[c, 26], [c, 50]], 'ok'], ['texte', [c, 80], String(i + 1), 'milieu', 'ok']);
    else el.push(['texte', [c, 38], '?', 'milieu', 'ok']);
  }
  const l = trous ? pas * k + 17 : x;
  el.push(['ligne', [[0, 67], [l, 67]]]);
  return dessin(alt, l, num ? 88 : 72, el);
}
OFF.ajouter(29, {theme: 'denombrement', saisie: true, lecon: null, gen(R){
  const livres = R.alea() < .35, n = R.pick(livres ? [4, 6, 7, 8, 9] : [4, 6, 7]), k = n - 1, a = nb(n);      // jamais 5, le nombre de l'original
  const noms = R.shuffle(NOMS).slice(0, n), fixes = noms.slice(0, k), libre = noms[k], melange = R.shuffle(noms);
  const indices = (v, v2) => liste(fixes.slice(0, -1).map((x, i) => x + ' ' + (i ? v2 : v) + ' ' + fixes[i + 1]));
  const puis = fixes.join(', puis ');
  const C = livres ? {
    q: `Sur une étagère, on aligne les ${k} tomes d'une série et un dictionnaire. De gauche à droite, les tomes doivent rester dans l'ordre, du tome 1 au tome ${k}. Ils ne sont pas obligés de se toucher. Combien d'alignements différents sont possibles ?`,
    c: `Un alignement, c'est l'ordre des ${n} livres, de gauche à droite.\nLes tomes gardent leur ordre, mais un autre livre peut se glisser entre deux tomes. Aucune règle ne parle du dictionnaire : c'est à lui qu'il faut penser.\nOn te demande combien d'alignements existent.`,
    t: `Pose d'abord les ${k} tomes, du tome 1 au tome ${k}. Leur ordre ne change jamais.\nQuel livre reste-t-il à poser ? Et a-t-il une place imposée ?`, t2: etagere(`Les ${k} tomes dans l'ordre sur l'étagère`, k),
    f: 'Il reste à poser le dictionnaire : tout à gauche, entre deux tomes ou tout à droite.\nSur le dessin, chaque « ? » est une place possible. Compte-les.', f2: etagere(`Les ${k} tomes, avec un point d'interrogation à chaque place possible du dictionnaire`, k, true), fig: etagere(`Les ${n} places possibles du dictionnaire, numérotées`, k, true, true),
    x: [`L'ordre des ${k} tomes est imposé : il n'y a qu'une façon de les ranger.`, 'Le dictionnaire, lui, peut aller n\'importe où.', `Il peut être le 1er livre, le 2e, et ainsi de suite jusqu'au ${n}e : ${n} places, donc ${n} alignements.`],
    e: [`Les ${k} tomes n'ont qu'un ordre possible. Mais le dictionnaire peut aller à plusieurs endroits : il faut compter ses places.`,
        'C\'est le résultat si deux livres pouvaient aller n\'importe où. Ici, un seul le peut, le dictionnaire.',
        'C\'est le nombre d\'ordres sans aucune règle. Mais les tomes doivent rester dans l\'ordre : seul le dictionnaire change de place.']
  } : R.pick([{
    q: `Dans une file d'attente, il y a ${n} personnes : ${liste(melange)}. ${indices('est devant', 'devant')}. Combien de files différentes sont possibles ?`,
    c: `Une file, c'est l'ordre des ${n} personnes, de la première à la dernière. Les indices, ce sont les « devant » de l'énoncé : tu cherches combien d'ordres les respectent.\n« Devant » ne veut pas dire « juste devant » : quelqu'un peut se trouver entre les deux.\nCompare la liste des prénoms et les indices : un prénom n'est dans aucun indice.`,
    t2: 'devant', t3: 'derrière', f0: 'tout devant, entre deux personnes ou tout derrière', l: 'files'
  }, {
    q: `À une fête, ${n} amis arrivent l'un après l'autre : ${liste(melange)}. ${indices('arrive avant', 'avant')}. Dans combien d'ordres différents ont-ils pu arriver ?`,
    c: `Un ordre, c'est la suite des ${n} arrivées, de la première à la dernière. Les indices, ce sont les « avant » de l'énoncé : tu cherches combien d'ordres les respectent.\n« Avant » ne veut pas dire « juste avant » : quelqu'un peut arriver entre les deux.\nCompare la liste des prénoms et les indices : un prénom n'est dans aucun indice.`,
    t2: 'en premier', t3: 'en dernier', f0: 'en premier, entre deux personnes ou en dernier', l: 'ordres'
  }]);
  if (!livres){
    C.t = `Écris d'abord les prénoms des indices : ${puis}. Leur ordre ne change jamais.\nQuel prénom de la liste manque ?`;
    C.t2b = cases(`${k} prénoms dont l'ordre est imposé, et un prénom à trouver`, fixes.map(x => [x, '']).concat([['?', 'qui ?', 'ok']]));
    C.f = `Il manque ${libre}. Sa place peut être partout : ${C.f0}.\nSur le dessin, chaque « ? » est une place possible. Compte-les.`;
    C.f2 = file(`${liste(fixes)} dans l'ordre, avec un point d'interrogation à chaque place possible`, fixes, C.t2, C.t3);
    C.fig = file(`${liste(fixes)} dans l'ordre, et les ${n} places possibles, numérotées`, fixes, C.t2, C.t3, true);
    C.t2 = C.t2b;
    C.x = [`Les indices imposent l'ordre de ${k} personnes : ${puis}.`, `${libre} n'est dans aucun indice : sa place est libre.`, `Cette place peut être la 1re, la 2e, et ainsi de suite jusqu'à la ${n}e : ${n} places, donc ${n} ${C.l}.`];
    C.e = [`${liste(fixes)} n'ont qu'un ordre possible. Mais l'énoncé ne dit rien de la place de ${libre} : il faut compter ses places possibles.`,
      `C'est ${n} × ${k} : le résultat si deux personnes pouvaient prendre n'importe quelle place. Ici, une seule le peut, ${libre}.`,
      `C'est ${produit(n)} : tous les ordres, sans aucune règle. Mais l'énoncé fixe l'ordre de ${k} personnes : seule la place de ${libre} change.`];
  }
  return {
    q: C.q, a, choix: qcm(a, ['1', nb(n * k), nb(fact(n))]),
    aide: [
      C.c,
      ['Exemple : Léo, Zoé et Max passent un oral, l\'un après l\'autre. Un seul indice : Léo passe avant Zoé. On ne sait rien sur Max.\nOn écrit d\'abord ce qui est fixé : Léo, puis Zoé.\nMax peut passer avant les deux, entre les deux ou après les deux. Voici tous les ordres : Max, Léo, Zoé ; Léo, Max, Zoé ; Léo, Zoé, Max. Il y en a 3.\nLéo et Zoé ne laissent aucun choix. On a donc compté une seule chose : les places possibles pour Max.',
       tableau('Les trois ordres possibles, avec Max premier, deuxième ou troisième', [['', '1er', '2e', '3e'], ['Ordre 1', ['Max', 'ok'], 'Léo', 'Zoé'], ['Ordre 2', 'Léo', ['Max', 'ok'], 'Zoé'], ['Ordre 3', 'Léo', 'Zoé', ['Max', 'ok']]])],
      [C.t, C.t2],
      [C.f, C.f2]
    ],
    fig: C.fig,
    expl: lignes(...C.x),
    erreurs: [['1', C.e[0]], [nb(n * k), C.e[1]], [nb(fact(n)), C.e[2]]]
  };
}});

/* 31 · Carrés de toutes les tailles dans une grille : places en largeur × places en hauteur, taille par taille. */
/* Grille de H lignes et L colonnes de côté c, en haut à gauche en (x, y) ; k : [colonne, ligne, taille] du carré colorié. */
function grille(x, y, c, H, L, k){
  const el = [], X = x + c * k[0], Y = y + c * k[1], f = [[X, Y], [X + c * k[2], Y], [X + c * k[2], Y + c * k[2]], [X, Y + c * k[2]]];
  el.push(['forme', f, 'plein']);
  for (let i = 0; i <= L; i++) el.push(['ligne', [[x + c * i, y], [x + c * i, y + c * H]], 'gris']);
  for (let j = 0; j <= H; j++) el.push(['ligne', [[x, y + c * j], [x + c * L, y + c * j]], 'gris']);
  el.push(['forme', f, 'ok']);
  return el;
}
OFF.ajouter(31, {theme: 'denombrement', saisie: true, lecon: null, gen(R){
  const [H, L] = R.pick([[4, 4], [5, 5], [3, 5], [5, 3], [4, 5], [5, 4], [4, 6], [6, 4]]), m = Math.min(H, L);      // jamais 3 sur 3
  const T = Array.from({length: m}, (_, i) => ({c: i + 1, l: L - i, h: H - i, k: (L - i) * (H - i)}));
  const N = T.reduce((s, t) => s + t.k, 0), a = nb(N), petits = L * H, der = T[m - 1].k;
  const C = R.pick([
    {q: `On trace une grille de ${H} lignes et ${L} colonnes de petits carrés. Combien de carrés contient-elle en tout, petits et grands, si leurs bords suivent toujours les traits ?`, os: 'petits carrés', p: 'd\'une case'},
    {q: `Sur un quadrillage de ${H} × ${L} petits carrés, on compte tous les carrés dont les bords suivent les traits, quelle que soit leur taille. Combien en trouve-t-on ?`, os: 'petits carrés', p: 'd\'une case'},
    {q: `Une tablette de chocolat a ${H} rangées de ${L} carrés. Combien de carrés, petits et grands, peut-on voir sur la tablette en suivant les rainures ?`, os: 'carrés de chocolat', p: 'd\'un carré de chocolat', mot: 'Les rainures, ce sont les creux entre les carrés de chocolat.\n'},
    {q: `Un mur est couvert de carreaux carrés : ${H} rangées de ${L}. En suivant les joints, on peut entourer des carrés faits d'un seul carreau ou de plusieurs. Combien de carrés peut-on entourer en tout ?`, os: 'carreaux', p: 'd\'un carreau', mot: 'Les joints, ce sont les lignes entre les carreaux.\n'}
  ]);
  const c = 30, x0 = 6, y0 = 6, fl = (p, q, u, v) => [['ligne', [p, q], 'ok'], ['ligne', [u, q, v], 'ok']];
  const xm = x0 + 2.8 * c, ym = y0 + 2.8 * c;      // les flèches restent dans une grille de 3
  return {
    q: C.q, a, choix: qcm(a, [nb(petits), nb(N - der), nb((L + 1) * (H + 1))]),
    aide: [
      `${C.mot || ''}Un carré est aussi large que haut : 1 case sur 1, 2 cases sur 2, 3 cases sur 3… On te demande de compter toutes les tailles réunies.\nLe piège, c'est de s'arrêter aux ${petits} ${C.os} : quand on en prend 4 ensemble, 2 sur 2, on voit encore un carré. La réponse est donc plus grande que ${petits}.`,
      ['Exemple : une fenêtre de 2 rangées de 3 vitres carrées.\nTaille 1 sur 1, une seule vitre : 2 × 3 = 6 carrés.\nTaille 2 sur 2, quatre vitres ensemble : on pose ce carré tout à gauche, puis on le fait glisser d\'une vitre à droite. Il a 2 places en largeur et 1 seule en hauteur : 2 × 1 = 2 carrés.\nTaille 3 sur 3 : il faudrait 3 rangées, et il n\'y en a que 2. Aucun carré.\nEn tout : 6 + 2 = 8 carrés.',
       dessin('La même fenêtre deux fois : le carré de quatre vitres est à gauche, puis à droite', 250, 88, grille(4, 4, 34, 2, 3, [0, 0, 2]).concat(grille(144, 4, 34, 2, 3, [1, 0, 2])))],
      [`Commence par les ${C.os} : ${H} × ${L} = ${petits}.\nPasse à la taille 2 sur 2. Pose le premier carré dans le coin en haut à gauche, puis fais-le glisser ${C.p} à la fois, vers la droite et vers le bas.\nCompte aussi sa place de départ : combien de places a-t-il en largeur ? Et en hauteur ?`,
       dessin(`Grille de ${H} lignes et ${L} colonnes, avec un carré de 2 sur 2 en haut à gauche`, c * L + 12, c * H + 12,
         grille(x0, y0, c, H, L, [0, 0, 2]).concat(fl([x0 + c, y0 + c], [xm, y0 + c], [xm - 8, y0 + c - 6], [xm - 8, y0 + c + 6]), fl([x0 + c, y0 + c], [x0 + c, ym], [x0 + c - 6, ym - 8], [x0 + c + 6, ym - 8])))],
      ['Pour chaque taille, on multiplie les places en largeur par les places en hauteur.\nQuand le carré grandit d\'une case, il a une place de moins en largeur et une de moins en hauteur. Tout est dans le tableau.\nAdditionne la dernière colonne.',
       tableau(`Pour chaque taille de carré, le nombre de places dans une grille de ${H} lignes et ${L} colonnes`, [['Taille', 'Largeur', 'Hauteur', 'Carrés']].concat(T.map(t => [t.c + ' sur ' + t.c, String(t.l), String(t.h), [String(t.k), 'ok']])))]
    ],
    expl: lignes(
      ...T.map((t, i) => i ? `Taille ${t.c} sur ${t.c} : ${i > 1 ? '' : 'une place de moins dans chaque sens, donc '}${t.l} × ${t.h} = ${t.k}.` : `Taille 1 sur 1 : ${t.l} places en largeur, ${t.h} en hauteur, donc ${t.l} × ${t.h} = ${t.k}.`),
      `On additionne : ${T.map(t => t.k).join(' + ')} = ${a} carrés.`),
    erreurs: [
      [nb(petits), `Ce sont seulement les ${C.os}, ${H} × ${L}. Il faut ajouter les carrés de 2 sur 2, de 3 sur 3, et ainsi de suite.`],
      [nb(N - der), `Il manque une taille : les carrés de ${m} sur ${m}. Combien y en a-t-il ?`],
      [nb((L + 1) * (H + 1)), `C'est ${L + 1} × ${H + 1}, le nombre de points où les traits se croisent. On demande les carrés.`]]
  };
}});

/* 44 · Un choix dans chaque liste : on multiplie les nombres de choix. */
OFF.ajouter(44, {theme: 'denombrement', saisie: false, lecon: 'alb-06-denombrement', gen(R){
  const banni = t => ['2,3,4', '2,2,3'].includes(t.sort().join());      // les nombres de l'original et ceux de l'exemple
  let x, y, z;
  do { x = R.int(2, 6); y = R.int(3, 8); z = R.int(2, 5); }
  while (y === z || x * y * z > 120 || banni([x, y, z]) || new Set([x * y * z, x * y, x * z, x + y + z]).size < 4);
  const P = x * y, a = nb(P * z);
  const C = R.pick([
    {q: `Une troupe de théâtre a ${x} vestes, ${y} pantalons et ${z} chapeaux. Un costume réunit une veste, un pantalon et un chapeau. Combien de costumes différents sont possibles ?`,
     c: `Un costume, c'est une veste, un pantalon et un chapeau portés ensemble. Dès qu'un seul des trois change, c'est un autre costume.\nLa réponse est un nombre de costumes, pas le nombre de vêtements : elle sera bien plus grande.`,
     un: 'une veste', l: ['vestes', 'pantalons', 'chapeaux'], deux: 'la veste et le pantalon', duo: 'veste + pantalon', y: 'du pantalon', z: 'du chapeau', par: 'chapeau', os: 'costumes', tas: 'de vêtements'},
    {q: `Chez un glacier, on compose sa glace en choisissant un cornet parmi ${x}, un parfum parmi ${y} et un nappage parmi ${z}. Combien de glaces différentes peut-on commander ?`,
     c: `Une glace, c'est un cornet, un parfum et un nappage. Dès qu'un seul des trois change, c'est une autre glace.\nLa réponse est un nombre de glaces, pas le nombre de choses sur la carte : elle sera bien plus grande.`,
     un: 'un cornet', l: ['cornets', 'parfums', 'nappages'], deux: 'le cornet et le parfum', duo: 'cornet + parfum', y: 'du parfum', z: 'du nappage', par: 'nappage', os: 'glaces', tas: 'de choses sur la carte'},
    {q: `Un site vend des vélos à la carte : ${x} cadres, ${y} couleurs et ${z} selles au choix. Pour chaque vélo, on prend un cadre, une couleur et une selle. Combien de vélos différents peut-on commander ?`,
     c: `Un vélo, c'est un cadre, une couleur et une selle. Dès qu'un seul de ces choix change, c'est un autre vélo.\nLa réponse est un nombre de vélos, pas le nombre d'options du site : elle sera bien plus grande.`,
     un: 'un cadre', l: ['cadres', 'couleurs', 'selles'], deux: 'le cadre et la couleur', duo: 'cadre + couleur', y: 'de la couleur', z: 'de la selle', par: 'selle', os: 'vélos', tas: 'd\'options du site'},
    {q: `Dans un jeu vidéo, un personnage porte un casque, une armure et une arme. Le jeu propose ${x} casques, ${y} armures et ${z} armes. Combien d'équipements différents existe-t-il ?`,
     c: `Un équipement, c'est un casque, une armure et une arme. Dès qu'un seul objet change, c'est un autre équipement.\nLa réponse est un nombre d'équipements, pas le nombre d'objets du jeu : elle sera bien plus grande.`,
     un: 'un casque', l: ['casques', 'armures', 'armes'], deux: 'le casque et l\'armure', duo: 'casque + armure', y: 'de l\'armure', z: 'de l\'arme', par: 'arme', os: 'équipements', tas: 'd\'objets du jeu'}
  ]);
  return {
    q: C.q, a, choix: qcm(a, [nb(x * z), nb(x + y + z), nb(P)]),
    aide: [
      C.c,
      ['Exemple : un sandwich, c\'est un pain (blanc ou complet), une garniture (thon, poulet ou œuf) et une sauce (mayo ou curry).\nDans le tableau, chaque case est un pain avec une garniture : 2 × 3 = 6 cases.\nChaque case donne 2 sandwichs, un par sauce. Compte-les tous : il y en a 6 × 2 = 12.\nSi on additionne, 2 + 3 + 2 = 7, on a seulement compté les ingrédients.',
       tableau('Les douze sandwichs : deux pains, trois garnitures, et deux sauces dans chaque case', [['', 'thon', 'poulet', 'œuf'], ['blanc', 'mayo, curry', 'mayo, curry', 'mayo, curry'], ['complet', 'mayo, curry', 'mayo, curry', 'mayo, curry']])],
      [`Avance un choix à la fois. Avec ${C.un}, tu as ${y} ${C.l[1]} possibles.\nIl y a ${x} ${C.l[0]}. Combien de façons as-tu de choisir ${C.deux} ?`,
       cases(`${x} ${C.l[0]}, ${y} ${C.l[1]}, puis ${z} ${C.l[2]}`, [[x, C.l[0], 'ok'], [y, C.l[1], 'ok'], [z, C.l[2], 'gris']], '×')],
      [`Pour ${C.deux}, tu as ${x} × ${y} = ${P} façons.\nChacune se complète ensuite de ${z} façons, une par ${C.par}. Multiplie ${P} par ${z}.`,
       cases(`${P} façons pour les deux premiers choix, puis ${z} ${C.l[2]}`, [[P, C.duo], [z, C.l[2], 'ok']], '×')]
    ],
    expl: lignes(
      `On choisit d'abord ${C.deux} : ${x} × ${y} = ${P} façons.`,
      `Pour chacune de ces façons, il y a encore ${z} ${C.l[2]} possibles.`,
      `On multiplie donc : ${P} × ${z} = ${a} ${C.os}.`),
    erreurs: [
      [nb(x * z), `C'est ${x} × ${z} : il manque le choix ${C.y}.`],
      [nb(x + y + z), `C'est ${x} + ${y} + ${z}, le nombre ${C.tas}. Mais avec ${C.un}, on peut déjà composer plusieurs ${C.os}.`],
      [nb(P), `C'est ${x} × ${y} : il manque le choix ${C.z}.`]]
  };
}});

/* 50 · Multiples de l'un ou de l'autre : les nombres présents dans les deux tables ne comptent qu'une fois. */
OFF.ajouter(50, {theme: 'denombrement', saisie: false, lecon: 'alb-05-compter-intervalles', gen(R){
  const [u, v, N] = R.pick([[2, 7, 70], [2, 7, 140], [2, 9, 90], [2, 9, 180], [3, 7, 84], [3, 7, 210], [3, 10, 60], [3, 10, 90], [3, 10, 120],
    [4, 5, 60], [4, 5, 80], [4, 5, 120], [5, 6, 60], [5, 6, 90], [5, 6, 120]]);      // jamais 2 et 5, jamais 100
  const U = N / u, V = N / v, T = U + V, c = u * v, K = N / c, a = nb(T - K);
  const table = k => `${k}, ${2 * k}, ${3 * k}…`, bout = k => `${k}, ${2 * k}, ${3 * k} … ${N}`;
  const suite = Array.from({length: K}, (_, i) => c * (i + 1)), apres = K > 6 ? `${2 * c}, ${3 * c}, et ainsi de suite jusqu'à ${N}` : liste(suite.slice(1));
  const def = `Un multiple de ${u}, c'est un nombre de la table de ${u} : ${table(u)} Un multiple de ${v}, c'est un nombre de la table de ${v} : ${table(v)}`;
  const C = R.pick([
    {q: `De 1 à ${N}, combien de nombres entiers sont des multiples de ${u} ou de ${v} ? (Un multiple des deux compte aussi, une seule fois.)`, os: 'nombres',
     c: `${def}\nTu comptes les nombres présents dans l'une des deux tables, jusqu'à ${N}. Attention au mot « ou » : un nombre présent dans les deux tables compte une seule fois.`},
    {q: `On écrit tous les entiers de 1 à ${N}. On entoure ceux qui se divisent exactement par ${u}, par ${v}, ou par les deux. Combien de nombres sont entourés ?`, os: 'nombres',
     c: `Se diviser exactement par ${u}, c'est être dans la table de ${u} : ${table(u)} Pour ${v}, c'est la table de ${v} : ${table(v)}\nTu cherches combien de nombres sont entourés. Un nombre présent dans les deux tables n'est entouré qu'une fois : c'est le piège.`},
    {q: `Un vestiaire a ${N} casiers, numérotés de 1 à ${N}. On colle un autocollant rouge si le numéro est un multiple de ${u}, et un autocollant vert si c'est un multiple de ${v}. Combien de casiers ont au moins un autocollant ?`, os: 'casiers',
     c: `${def}\nIl faut compter les casiers, pas les autocollants : certains casiers en ont deux, un rouge et un vert.`},
    {q: `À la tombola, les tickets vont du numéro 1 au numéro ${N}. Un ticket gagne si son numéro est un multiple de ${u}, un multiple de ${v}, ou les deux à la fois. Combien de tickets gagnent ?`, os: 'tickets',
     c: `${def}\nUn ticket présent dans les deux tables gagne, mais c'est toujours un seul ticket : il ne compte qu'une fois.`}
  ]);
  const el = [['texte', [0, 34], 'table de 2', 'debut', 'gris'], ['texte', [0, 54], 'table de 3', 'debut', 'gris']];
  for (let k = 1; k <= 12; k++){
    const x = 70 + 20 * k, d = k % 2 === 0, t = k % 3 === 0;
    el.push(['texte', [x, 12], String(k), 'milieu', d || t ? 'ok' : 'gris']);
    if (d) el.push(['point', [x, 34], d && t ? 'ok' : '']);
    if (t) el.push(['point', [x, 54], d && t ? 'ok' : '']);
  }
  return {
    q: C.q, a, choix: qcm(a, [nb(T), nb(U), nb(N - T + K)]),
    aide: [
      C.c,
      ['Exemple : 12 portes, numérotées de 1 à 12. On compte celles qui sont dans la table de 2 ou dans la table de 3.\nTable de 2 : 2, 4, 6, 8, 10, 12. Cela fait 6 portes, et 12 ÷ 2 = 6.\nTable de 3 : 3, 6, 9, 12. Cela fait 4 portes, et 12 ÷ 3 = 4.\n6 + 4 = 10, mais les portes 6 et 12 sont dans les deux tables. On les a comptées deux fois, alors on les retire une fois : 10 − 2 = 8.\nOn vérifie sur le dessin. Les portes 2, 3, 4, 6, 8, 9, 10 et 12 ont au moins un point : il y en a bien 8.',
       dessin('Les nombres de 1 à 12, avec un point sous ceux de la table de 2 et un point sous ceux de la table de 3 : 6 et 12 en ont deux', 320, 64, el)],
      [`Compte chaque table à part. De 1 à ${N}, un nombre sur ${u} est dans la table de ${u} : ${N} ÷ ${u} = ${U}.\nEt dans la table de ${v}, combien y en a-t-il ?`,
       tableau(`Les multiples de ${u} jusqu'à ${N} : il y en a ${U}. Ceux de ${v} restent à compter`, [['', 'Nombres', 'Combien'], ['Table de ' + u, bout(u), String(U)], ['Table de ' + v, bout(v), ['?', 'ok']]])],
      [`Les deux tables ensemble donnent ${U} + ${V} = ${T}.\nMais ${c} est dans les deux tables, puis ${apres} : ils reviennent de ${c} en ${c}. Ces ${K} nombres ont été comptés deux fois.\nRetire-les une fois.`,
       tableau(`La table de ${u}, la table de ${v} et les nombres présents dans les deux`, [['', 'Nombres', 'Combien'], ['Table de ' + u, bout(u), String(U)], ['Table de ' + v, bout(v), String(V)], [['Les deux', 'ok'], [K > 5 ? bout(c) : suite.join(', '), 'ok'], [String(K), 'ok']]])]
    ],
    expl: lignes(
      `Table de ${u} : ${N} ÷ ${u} = ${U} nombres. Table de ${v} : ${N} ÷ ${v} = ${V} nombres.`,
      `Ensemble, ${U} + ${V} = ${T}. Mais les nombres présents dans les deux tables y sont comptés deux fois.`,
      `Le premier est ${c}, et ils reviennent de ${c} en ${c} : ${N} ÷ ${c} = ${K} nombres.`,
      `On les retire une fois : ${T} − ${K} = ${a} ${C.os}.`),
    erreurs: [
      [nb(T), `C'est ${U} + ${V}. Les nombres présents dans les deux tables y sont comptés deux fois : il faut les retirer une fois.`],
      [nb(U), `Ce sont seulement les multiples de ${u}. Il faut ajouter les multiples de ${v} qui ne sont pas déjà dans la table de ${u}.`],
      [nb(N - T + K), `C'est le nombre de ceux qui ne sont dans aucune des deux tables. On demande les autres.`]]
  };
}});

/* 57 · Deux personnes côte à côte : on les attache, elles comptent pour une, puis on multiplie par 2. */
OFF.ajouter(57, {theme: 'denombrement', saisie: false, lecon: 'alb-06-denombrement', gen(R){
  const n = R.int(5, 7), k = n - 1, P = fact(k), a = nb(2 * P);      // jamais 4, le nombre de l'original
  const C = R.pick([
    () => { const t = R.shuffle(NOMS).slice(0, n); return {t, duo: t[0] + ' et ' + t[1], os: 'ordres', tas: 'amis',
      q: `Pour une photo, ${n} amis se mettent en ligne : ${liste(R.shuffle(t))}. ${t[0]} et ${t[1]} veulent rester côte à côte. Combien d'ordres différents sont possibles, de gauche à droite ?`,
      c: `Un ordre, c'est qui se trouve à quelle place, de gauche à droite.\n« Côte à côte » veut dire que personne ne se met entre ${t[0]} et ${t[1]}. On ne dit pas qui est à gauche : les deux sens comptent.\nIl faut compter tous les ordres qui respectent cette règle.`}; },
    () => { const t = ['roman', 'suite'].concat(R.shuffle(['atlas', 'dictionnaire', 'guide', 'manga', 'album']).slice(0, n - 2)); return {t, duo: 'le roman et sa suite', os: 'rangements', tas: 'livres',
      q: `On aligne ${n} livres sur une étagère : un roman, sa suite, ${liste(t.slice(2).map(x => 'un ' + x))}. Le roman et sa suite doivent se toucher. Combien de rangements différents sont possibles ?`,
      c: `Un rangement, c'est l'ordre des ${n} livres, de gauche à droite.\n« Se toucher » veut dire qu'aucun livre ne se glisse entre le roman et sa suite. On ne dit pas lequel est à gauche : les deux sens comptent.\nIl faut compter tous les rangements qui respectent cette règle.`}; },
    () => { const t = R.shuffle(['rouge', 'bleue', 'noire', 'blanche', 'grise', 'verte', 'jaune']).slice(0, n); return {t, duo: `la ${t[0]} et la ${t[1]}`, os: 'rangements', tas: 'voitures',
      q: `Sur un parking, ${n} voitures occupent ${n} places en ligne. Leurs couleurs : ${liste(R.shuffle(t))}. La ${t[0]} et la ${t[1]} doivent être voisines. Combien de rangements différents sont possibles ?`,
      c: `Un rangement, c'est l'ordre des ${n} voitures, de gauche à droite.\n« Voisines » veut dire qu'aucune voiture ne se met entre la ${t[0]} et la ${t[1]}. On ne dit pas laquelle est à gauche : les deux sens comptent.\nIl faut compter tous les rangements qui respectent cette règle.`}; },
    () => { const p = R.shuffle([['Italie', 'l\'Italie'], ['Grèce', 'la Grèce'], ['Suisse', 'la Suisse'], ['France', 'la France'], ['Espagne', 'l\'Espagne'], ['Irlande', 'l\'Irlande'], ['Belgique', 'la Belgique']]).slice(0, n), t = p.map(x => x[0]); return {t, duo: p[0][1] + ' et ' + p[1][1], os: 'alignements', tas: 'drapeaux',
      q: `On accroche en ligne les drapeaux de ${n} pays : ${liste(R.shuffle(p).map(x => x[1]))}. Ceux de ${p[0][1]} et de ${p[1][1]} doivent être l'un à côté de l'autre. Combien d'alignements différents sont possibles ?`,
      c: `Un alignement, c'est l'ordre des ${n} drapeaux, de gauche à droite.\n« L'un à côté de l'autre » veut dire qu'aucun drapeau ne se met entre les deux. On ne dit pas lequel est à gauche : les deux sens comptent.\nIl faut compter tous les alignements qui respectent cette règle.`}; }
  ])();
  const [A, B] = C.t, sens = `${A} puis ${B}, ou ${B} puis ${A}`;
  const ok = x => [x, 'ok'];
  /* Le 3e mauvais choix change une fois sur deux : 48 et 240 sont ainsi tantôt justes, tantôt faux, et la réponse ne se reconnaît pas de vue. */
  const F = R.alea() < .5 ? ['2', `Ce sont seulement les deux façons de mettre ${C.duo} côte à côte. Il faut aussi placer les autres ${C.tas}.`]
    : [nb(2 * fact(n - 2)), `C'est ${produit(n - 2)} × 2 : on a placé seulement les ${n - 2} autres ${C.tas}. Il faut aussi choisir où mettre ${C.duo}.`];
  return {
    q: C.q, a, choix: qcm(a, [F[0], nb(P), nb(fact(n))]),
    aide: [
      C.c,
      ['Exemple : Léo, Zoé et Max se mettent en ligne. Léo et Zoé veulent être côte à côte.\nTous les ordres possibles : Léo, Zoé, Max ; Zoé, Léo, Max ; Max, Léo, Zoé ; Max, Zoé, Léo. Il y en a 4.\nOn retrouve ce 4 en attachant Léo et Zoé. Ils forment un seul bloc, et il n\'y a plus que 2 blocs à placer, ce duo et Max. Il y a 2 choix pour la première place, puis 1 seul : 2 × 1 = 2 ordres.\nMais le duo a deux sens, Léo puis Zoé ou Zoé puis Léo. On multiplie donc par 2 : 2 × 2 = 4.',
       tableau('Les quatre ordres où Léo et Zoé sont côte à côte', [[ok('Léo'), ok('Zoé'), 'Max'], [ok('Zoé'), ok('Léo'), 'Max'], ['Max', ok('Léo'), ok('Zoé')], ['Max', ok('Zoé'), ok('Léo')]], {tete: false, cote: false})],
      [`Attache ${C.duo} : à partir de maintenant, ce duo est un seul bloc.\nAu départ, tu avais ${n} ${C.tas} à placer. Combien de blocs as-tu maintenant, duo compris ?`,
       cases(`Le duo attaché, puis ${liste(C.t.slice(2))}`, [[A + ' + ' + B, 'le duo', 'ok']].concat(C.t.slice(2).map(x => [x, ''])))],
      [`Il y a ${k} blocs à placer. La première place a ${k} choix, la suivante ${k - 1}, car un bloc est déjà posé, et ainsi de suite : ${produit(k)} = ${P}.\nMais le duo a deux sens : ${sens}. Multiplie ${P} par 2.`,
       cases(`${P} ordres pour les blocs, puis 2 sens pour le duo`, [[nb(P), 'ordres des blocs'], ['2', 'sens du duo', 'ok']], '×')]
    ],
    expl: lignes(
      `On attache ${C.duo} : ce duo compte pour un seul bloc, et il y a ${k} blocs à placer.`,
      `Il y a ${k} choix pour la première place, puis ${k - 1}, puis ${k - 2}, et ainsi de suite : ${produit(k)} = ${P}.`,
      `Le duo a deux sens : ${sens}.`,
      `On multiplie donc par 2 : ${P} × 2 = ${a} ${C.os}.`),
    erreurs: [
      F,
      [nb(P), `C'est ${produit(k)}, avec ${C.duo.replace(' et ', ' toujours juste à gauche de ')}. Or l'énoncé ne l'impose pas.`],
      [nb(fact(n)), `C'est ${produit(n)} : tous les ordres, sans la condition de l'énoncé. Dans beaucoup d'entre eux, ${C.duo} ne sont pas côte à côte.`]]
  };
}});

/* 64 · Trois chiffres différents, et 0 interdit en premier. */
OFF.ajouter(64, {theme: 'denombrement', saisie: false, lecon: 'alb-06-denombrement', gen(R){
  const petits = R.alea() < .5, D = petits ? R.int(5, 9) : 10, m = D - 1;      // D chiffres au choix, de 0 à m
  const d = petits ? m : R.pick([2, 3, 5, 6, 7, 8]);                            // choix du premier chiffre ; jamais 9 avec les dix chiffres
  const a = nb(d * m * (D - 2)), fin = d + '99', de = d === 2 ? '1 ou 2' : 'de 1 à ' + d;
  const C = R.pick(petits ? [
    {q: `Avec les chiffres de 0 à ${m}, on écrit des nombres à trois chiffres, sans utiliser deux fois le même chiffre. Combien de nombres différents peut-on écrire ?`,
     c: `Les trois chiffres doivent être différents : 304 convient, mais pas 303.\nAttention au 0 : un nombre à trois chiffres ne commence jamais par 0. Si tu écris 034, c'est juste 34.\nIl faut compter tous les nombres qu'on peut écrire.`},
    {q: `Une boîte contient ${D} cartons, numérotés de 0 à ${m}. On en aligne trois pour former un nombre à trois chiffres. Combien de nombres différents peut-on former ?`,
     c: `Il n'y a qu'un carton de chaque sorte, donc un chiffre ne peut pas revenir : 304 est possible, mais pas 303.\nAttention au 0 : un nombre à trois chiffres ne commence jamais par 0. Si tu alignes 0, 3 et 4, tu lis juste 34.\nIl faut compter tous les nombres qu'on peut former.`}
  ] : [
    {q: `Parmi les nombres entiers de 100 à ${fin}, combien s'écrivent avec trois chiffres tous différents ?`,
     c: `Les trois chiffres du nombre doivent être différents : 205 convient, mais pas 202, où le 2 revient.\nAttention au 0 : il n'est jamais en premier, mais il peut être plus loin dans le nombre.\nIl faut compter tous les nombres qui conviennent.`},
    {q: `Dans un grand hôtel, les chambres vont du numéro 100 au numéro ${fin}. Combien de numéros n'ont aucun chiffre en double ?`,
     c: `« Aucun chiffre en double » veut dire que les trois chiffres sont différents : 205 convient, mais pas 202, où le 2 revient.\nAttention au 0 : il n'est jamais en premier, mais il peut être plus loin dans le numéro.\nIl faut compter tous les numéros qui conviennent.`, os: 'numéros'}
  ]);
  const boites = t => cases('Trois cases, une par chiffre', [[t[0], '1er chiffre', t[3]], [t[1], '2e chiffre'], [t[2], '3e chiffre']], '×');
  return {
    q: C.q, a, choix: qcm(a, [nb((d + 1) * m * (D - 2)), nb(d * m * D), nb(d * D * D)]),
    aide: [
      C.c,
      ['Exemple : trois cartons, 0, 1 et 2, à aligner pour former un nombre à trois chiffres.\nTous les nombres : 102, 120, 201, 210. Il y en a 4. On ne compte ni 012 ni 021 : on lit juste 12 et 21.\nMaintenant, case par case. En premier, 1 ou 2, mais pas 0 : 2 choix.\nEn deuxième, 0 redevient permis, mais un carton est déjà posé : il en reste 2, donc 2 choix. En dernier, il reste 1 carton : 1 choix.\n2 × 2 × 1 = 4.',
       arbre('Arbre : 1 puis 0 donne 102, 1 puis 2 donne 120, 2 puis 0 donne 201, 2 puis 1 donne 210', [
         {n: '1', p: '', suite: [{n: '0, puis 2 : 102', p: ''}, {n: '2, puis 0 : 120', p: ''}]},
         {n: '2', p: '', suite: [{n: '0, puis 1 : 201', p: ''}, {n: '1, puis 0 : 210', p: ''}]}])],
      [petits ? `Prépare trois cases, une par chiffre. Commence par la première, car elle a une règle de plus : 0 y est interdit.\nIl y a ${D} chiffres, de 0 à ${m}. Combien peuvent aller en premier ?`
        : `Prépare trois cases, une par chiffre. Commence par la première, car elle a une règle de plus : le nombre doit être entre 100 et ${fin}.\nQuels chiffres peuvent aller en premier ? Combien y en a-t-il ?`, boites(['?', '?', '?', 'ok'])],
      [lignes(`Première case : ${d} choix, ${de}.`,
        petits ? `Deuxième case : 0 redevient permis, mais un chiffre est déjà pris. ${D} − 1 = ${m} choix.` : 'Deuxième case : il y a 10 chiffres, de 0 à 9, et un est déjà pris. 10 − 1 = 9 choix.',
        `Troisième case : deux chiffres sont déjà pris. ${D} − 2 = ${D - 2} choix.`, 'Multiplie ces trois nombres.'), boites([d, m, D - 2])]
    ],
    expl: lignes(
      petits ? `Premier chiffre : 0 est interdit, donc ${d} choix, ${de}.` : `Premier chiffre : ${de}, car on va de 100 à ${fin}. Cela fait ${d} choix.`,
      petits ? `Deuxième chiffre : 0 redevient permis, mais un chiffre est déjà pris. ${D} − 1 = ${m} choix.` : 'Deuxième chiffre : 0 est permis, mais un des 10 chiffres est déjà pris. 10 − 1 = 9 choix.',
      `Troisième chiffre : deux chiffres sont déjà pris. ${D} − 2 = ${D - 2} choix.`,
      `On multiplie : ${d} × ${m} × ${D - 2} = ${a} ${C.os || 'nombres'}.`),
    erreurs: [
      [nb((d + 1) * m * (D - 2)), `C'est ${d + 1} × ${m} × ${D - 2} : 0 est accepté comme premier chiffre. Mais un nombre à trois chiffres ne commence pas par 0.`],
      [nb(d * m * D), `C'est ${d} × ${m} × ${D} : le dernier chiffre peut alors répéter un des deux autres.`],
      [nb(d * D * D), `C'est ${d} × ${D} × ${D}, avec tous les ${C.os || 'nombres'}, même ceux où un chiffre revient, comme 202.`]]
  };
}});

/* 70 · En cercle : tourner ne change rien, donc on bloque une personne et on place les autres. */
/* Cercle à n places : l'étiquette du haut (ce qui est bloqué), puis les autres dans le sens des aiguilles d'une montre. */
function cercle(alt, t){
  const n = t.length, P = ronde(n, 110, 84, 52), T = ronde(n, 110, 84, 69), el = [['cercle', [110, 84], 52, 'gris']];
  P.forEach((p, i) => el.push(['point', p, i ? '' : 'ok'], ['texte', T[i], String(t[i]), 'milieu', i ? '' : 'ok']));
  return dessin(alt, 220, 164, el);
}
OFF.ajouter(70, {theme: 'denombrement', saisie: false, lecon: null, gen(R){
  const n = R.pick([4, 6, 7]), k = n - 1, P = fact(k), a = nb(P);      // jamais 5, le nombre de l'original
  const C = R.pick([
    () => { const t = R.shuffle(NOMS).slice(0, n); return {fixe: t[0], court: t[0], os: 'placements', meme: 'le même placement', tas: 'personnes',
      c: `En rond, il n'y a ni première ni dernière place. Si tout le monde se décale d'une place, personne ne change de voisins : ce n'est pas un nouveau placement.\nMais si deux personnes échangent leurs places, c'en est un nouveau.\nTu cherches le nombre de placements vraiment différents. Il y en a moins que si le groupe se mettait en ligne.`,
      q: `${liste(t)} s'installent en rond autour d'un feu de camp. Si tout le groupe tourne autour du feu, c'est le même placement. Tout autre changement donne un nouveau placement. Combien de placements différents sont possibles ?`}; },
    () => { const t = R.shuffle([['un cheval', 'le cheval', 'cheval'], ['un lion', 'le lion', 'lion'], ['un cygne', 'le cygne', 'cygne'], ['un tigre', 'le tigre', 'tigre'], ['un zèbre', 'le zèbre', 'zèbre'], ['un cochon', 'le cochon', 'cochon'], ['un dragon', 'le dragon', 'dragon']]).slice(0, n); return {fixe: t[0][1], court: t[0][2], os: 'dispositions', meme: 'la même disposition', tas: 'animaux',
      c: `En cercle, il n'y a ni première ni dernière place. Quand le manège tourne, chaque animal garde les mêmes voisins : ce n'est pas une nouvelle disposition.\nMais si deux animaux échangent leurs places, c'en est une nouvelle.\nTu cherches le nombre de dispositions vraiment différentes. Il y en a moins que si les animaux étaient en ligne.`,
      q: `Sur un manège, on fixe en cercle ${n} animaux en bois : ${liste(t.map(x => x[0]))}. Quand le manège tourne, la disposition reste la même. Tout autre changement donne une nouvelle disposition. Combien de dispositions différentes peut-on faire ?`}; },
    () => { const t = R.shuffle([['une tarte', 'la tarte', 'tarte'], ['un éclair', 'l\'éclair', 'éclair'], ['un flan', 'le flan', 'flan'], ['une brioche', 'la brioche', 'brioche'], ['un chou', 'le chou', 'chou'], ['un cookie', 'le cookie', 'cookie'], ['une bûche', 'la bûche', 'bûche']]).slice(0, n); return {fixe: t[0][1], court: t[0][2], os: 'dispositions', meme: 'la même disposition', tas: 'gâteaux',
      c: `En cercle, il n'y a ni première ni dernière place. Quand le plateau tourne, chaque gâteau garde les mêmes voisins : ce n'est pas une nouvelle disposition.\nMais si deux gâteaux échangent leurs places, c'en est une nouvelle.\nTu cherches le nombre de dispositions vraiment différentes. Il y en a moins que si les gâteaux étaient en ligne.`,
      q: `Un pâtissier pose ${n} gâteaux en cercle au bord d'un plateau tournant : ${liste(t.map(x => x[0]))}. Tourner le plateau ne change pas la disposition. Tout autre changement donne une nouvelle disposition. Combien de dispositions différentes peut-il faire ?`}; }
  ])();
  const Z = (x, noms, num) => {
    const p = ronde(3, x, 66, 38);
    return [['cercle', [x, 66], 38, 'gris'], ['texte', [x, 66], num, 'milieu', 'gris'], ['point', p[0], 'ok'], ['point', p[1]], ['point', p[2]],
      ['texte', [x, 13], noms[0], 'milieu', 'ok'], ['texte', [p[1][0] + 8, p[1][1] + 9], noms[1], 'debut'], ['texte', [p[2][0] - 8, p[2][1] + 9], noms[2], 'fin']];
  };
  /* Un mauvais choix change une fois sur deux, comme au n° 57 : 120 est juste avec 6 objets et parfois faux avec 7. */
  const F = R.alea() < .5 ? [nb(fact(n) / 2), `C'est le nombre d'ordres en ligne, divisé par 2. Mais en tournant, ${C.meme} donne plus de 2 ordres en ligne : combien ?`]
    : [nb(fact(n - 2)), `C'est ${produit(n - 2)}, comme s'il ne restait que ${n - 2} ${C.tas} à placer. Place d'abord ${C.fixe} pour avoir un repère : combien en reste-t-il à placer ?`];
  return {
    q: C.q, a, choix: qcm(a, [nb(P / 2), F[0], nb(fact(n))]),
    aide: [
      C.c,
      ['Exemple : Léo, Zoé et Max se donnent la main et font une ronde.\nEn ligne, il y aurait 6 ordres. Les trois premiers : Léo, Zoé, Max ; Zoé, Max, Léo ; Max, Léo, Zoé. En cercle, c\'est la même ronde : elle a juste tourné.\nLes trois autres aussi donnent une seule ronde : Léo, Max, Zoé ; Max, Zoé, Léo ; Zoé, Léo, Max.\nIl y a donc 2 rondes, celles du dessin : Zoé est d\'un côté de Léo, ou de l\'autre.\nPour les trouver tout de suite, on bloque Léo en haut, car on peut toujours tourner la ronde pour l\'y ramener. La place suivante a 2 choix, la dernière 1 seul : 2 × 1 = 2.',
       dessin('Les deux rondes possibles : Léo en haut, puis Zoé et Max, ou Max et Zoé', 300, 114, Z(75, ['Léo', 'Zoé', 'Max'], '1').concat(Z(225, ['Léo', 'Max', 'Zoé'], '2')))],
      [`Puisque tourner ne change rien, bloque ${C.fixe} à une place. Tout le reste se place autour.\nIl y a ${n} ${C.tas} en tout. Combien en reste-t-il à placer ?`,
       cercle(`Un cercle de ${n} places : ${C.fixe} en haut, le reste à placer`, [C.court].concat(Array.from({length: k}, () => '?')))],
      [`Il reste ${k} ${C.tas}. Fais le tour du cercle : la première place libre a ${k} choix, la suivante ${k - 1}, et ainsi de suite jusqu'à 1.\nMultiplie tous ces nombres : ${produit(k)}.`,
       cercle(`Le nombre de choix à chaque place, en tournant : ${descente(k).join(', ')}`, [C.court].concat(descente(k)))]
    ],
    expl: lignes(
      `Tourner ne change rien : on bloque donc ${C.fixe} à une place.`,
      `Il reste ${k} ${C.tas} à placer. La première place libre a ${k} choix, puis il en reste ${k - 1}, et ainsi de suite.`,
      `${produit(k)} = ${a} ${C.os}.`),
    erreurs: [
      [nb(P / 2), `C'est ce qu'on aurait si le reflet dans un miroir comptait comme ${C.meme}. Ici, seul le fait de tourner ne change rien.`],
      F,
      [nb(fact(n)), `C'est ${produit(n)}, le nombre d'ordres en ligne. Mais en tournant, ${C.meme} donne plusieurs ordres en ligne : combien ?`]]
  };
}});

/* 77 · Objets identiques dans trois parts : on fixe la première, un trait sépare les deux autres. */
/* Une ligne par cas : [légende, nombre d'objets, bilan, place]. Un trait à chaque place possible pour la séparation, ou à la seule place donnée. */
function parts(alt, t, tete){
  const p = 20, g = Math.max(...t.map(x => x[0].length), tete ? tete[0].length : 0) * 7.6 + 14, h = tete ? 22 : 0, max = Math.max(...t.map(x => x[1])), el = [];
  const X = g + p * max + 14, l = X + Math.max(...t.map(x => x[2].length), tete ? tete[1].length : 0) * 7.6 + 4;
  if (tete) el.push(['texte', [0, 9], tete[0], 'debut', 'gris'], ['texte', [X, 9], tete[1], 'debut', 'gris']);
  t.forEach((x, i) => {
    const y = h + 12 + 24 * i;
    el.push(['texte', [0, y], x[0], 'debut'], ['texte', [X, y], x[2], 'debut', 'ok']);
    for (let j = 0; j <= x[1]; j++){ if (x[3] == null || x[3] === j) el.push(['ligne', [[g + p * j, y - 9], [g + p * j, y + 9]], 'ok']); if (j < x[1]) el.push(['point', [g + p * j + p / 2, y]]); }
  });
  return dessin(alt, l, h + 24 * t.length + 2, el);
}
OFF.ajouter(77, {theme: 'denombrement', saisie: false, lecon: null, gen(R){
  const n = R.pick([4, 6, 7, 8]), a = nb((n + 1) * (n + 2) / 2), somme = descente(n + 1).join(' + ');      // jamais 5, le nombre de l'original
  const [A, B, D] = R.shuffle(NOMS);
  const C = R.pick([
    {q: `On répartit ${n} billets de 10 € identiques dans trois enveloppes, une rouge, une verte et une bleue. Une enveloppe peut rester vide. Combien de répartitions différentes sont possibles ?`,
     c: `Les billets sont tous pareils : seul compte le nombre de billets dans chaque enveloppe. Par exemple, 1 dans la rouge, 1 dans la verte et ${n - 2} dans la bleue, c'est une répartition. ${n - 2} dans la rouge, 1 dans la verte et 1 dans la bleue, c'en est une autre.\nUne enveloppe peut rester vide : c'est le cas qu'on oublie souvent.\nOn te demande combien de répartitions différentes existent.`,
     lire: `Un trait après le 1er billet en met 1 dans la verte et ${n - 1} dans la bleue.`, o: 'billet', os: 'billets', dans: 'dans la rouge', gauche: 'la verte', droite: 'la bleue', tete: 'rouge', l: 'répartitions', vide: 'l\'enveloppe rouge reste vide',
     peut: 'peut contenir l\'enveloppe rouge', pareil: 'chaque billet aurait 3 choix, comme si les billets étaient tous différents. Ici, ils sont tous pareils'},
    {q: `On répartit ${n} roses identiques dans trois vases, un petit, un moyen et un grand. Un vase peut rester vide. Combien de répartitions différentes sont possibles ?`,
     c: `Les roses sont toutes pareilles : seul compte le nombre de roses dans chaque vase. Par exemple, 1 dans le petit, 1 dans le moyen et ${n - 2} dans le grand, c'est une répartition. ${n - 2} dans le petit, 1 dans le moyen et 1 dans le grand, c'en est une autre.\nUn vase peut rester vide : c'est le cas qu'on oublie souvent.\nOn te demande combien de répartitions différentes existent.`,
     lire: `Un trait après la 1re rose en met 1 dans le moyen et ${n - 1} dans le grand.`, o: 'rose', os: 'roses', dans: 'dans le petit vase', gauche: 'le vase moyen', droite: 'le grand', tete: 'petit', l: 'répartitions', vide: 'le petit vase reste vide',
     peut: 'peut contenir le petit vase', pareil: 'chaque rose aurait 3 choix, comme si les roses étaient toutes différentes. Ici, elles sont toutes pareilles'},
    {q: `À la fin d'un jeu, ${A}, ${B} et ${D} se partagent ${n} points bonus. On ne coupe pas un point en deux, et quelqu'un peut ne rien recevoir. Combien de partages différents sont possibles ?`,
     c: `Les points sont tous pareils : seul compte le nombre de points de chacun. Par exemple, 1 pour ${A}, 1 pour ${B} et ${n - 2} pour ${D}, c'est un partage. ${n - 2} pour ${A}, 1 pour ${B} et 1 pour ${D}, c'en est un autre.\nQuelqu'un peut ne rien recevoir : c'est le cas qu'on oublie souvent.\nOn te demande combien de partages différents existent.`,
     lire: `Un trait après le 1er point en donne 1 à ${B} et ${n - 1} à ${D}.`, o: 'point', os: 'points', dans: 'pour ' + A, gauche: 'la part de ' + B, droite: 'celle de ' + D, tete: A, l: 'partages', vide: A + ' ne reçoit rien',
     peut: 'peut recevoir ' + A, pareil: 'chaque point aurait 3 choix, comme si les points étaient tous différents. Ici, ils sont tous pareils'}
  ]);
  return {
    q: C.q, a, choix: qcm(a, [nb(n + 1), nb(n * (n + 1) / 2), nb(Math.pow(3, n))]),
    aide: [
      C.c,
      ['Exemple : on partage 2 pièces de 1 € entre Léo, Zoé et Max. Elles sont pareilles, et quelqu\'un peut ne rien avoir.\nOn sert d\'abord Léo. Sur le dessin, les ronds sont les pièces qui restent. Un trait les coupe : à gauche la part de Zoé, à droite celle de Max.\nLéo en a 0 : il reste 2 pièces. Le trait se met à gauche, au milieu ou à droite, donc 3 partages.\nLéo en a 1 : il reste 1 pièce. Le trait se met à gauche ou à droite, donc 2 partages.\nLéo en a 2 : il ne reste rien, donc 1 seul partage.\nEn tout, 3 + 2 + 1 = 6 partages, un par ligne du dessin.',
       parts('Les six partages, un par ligne : les pièces qui restent après Léo, et le trait qui les coupe entre Zoé et Max',
         [['Léo : 0', 2, 'Zoé 0, Max 2', 0], ['Léo : 0', 2, 'Zoé 1, Max 1', 1], ['Léo : 0', 2, 'Zoé 2, Max 0', 2], ['Léo : 1', 1, 'Zoé 0, Max 1', 0], ['Léo : 1', 1, 'Zoé 1, Max 0', 1], ['Léo : 2', 0, 'Zoé 0, Max 0', 0]])],
      [`Commence par le cas où ${C.vide}. Aligne les ${n} ${C.os} et coupe la ligne d'un trait : à gauche ${C.gauche}, à droite ${C.droite}.\n${C.lire} Le trait peut aussi être tout au bord.\nLe dessin montre toutes les places du trait. Combien y en a-t-il ?`,
       parts(`Les ${n} ${C.os} en ligne, avec un trait à chaque endroit où couper`, [[C.tete + ' : 0', n, '?']])],
      [`Dans ce premier cas, le trait a ${n + 1} places : cela fait ${n + 1} ${C.l}.\nAvec 1 ${C.o} ${C.dans}, il en reste ${n - 1} à séparer, et le trait a ${n} places. Ensuite, c'est une place de moins à chaque fois.\nIl reste à additionner : ${somme}.`,
       parts(`Une ligne par cas : le nombre de ${C.os} ${C.dans}, puis les endroits où couper le reste`, Array.from({length: n + 1}, (_, i) => [String(i), n - i, String(n + 1 - i)]), [C.tete, 'places'])]
    ],
    expl: lignes(
      `On compte selon le nombre de ${C.os} ${C.dans} : 0, puis 1, puis 2, et ainsi de suite jusqu'à ${n}.`,
      `Avec 0, il reste ${n} ${C.os} à séparer d'un trait entre les deux autres. Le trait a ${n + 1} places, donc ${n + 1} ${C.l}.`,
      `Avec 1, il reste ${n - 1} ${C.os} à séparer, donc ${n} ${C.l}. Et ainsi de suite, avec une place de moins à chaque fois.`,
      `On additionne : ${somme} = ${a} ${C.l}.`),
    erreurs: [
      [nb(n + 1), `C'est ce que ${C.peut} : de 0 à ${n} ${C.os}, donc ${n + 1} cas. Il faut encore partager le reste entre les deux autres.`],
      [nb(n * (n + 1) / 2), `Il manque les ${C.l} où ${C.vide}.`],
      [nb(Math.pow(3, n)), `C'est ${Array.from({length: n}, () => 3).join(' × ')} : ${C.pareil}.`]]
  };
}});
})();
