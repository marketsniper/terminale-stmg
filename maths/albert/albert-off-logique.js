/* ===== Maths · Objectif Albert School : tests d'entraînement de l'école, partie « Logique et estimation » =====
   Questions 7, 12, 22, 38, 47, 60, 67 et 79 : jours d'un mois, classement, puissance de 2, qui dit vrai, montée et descente,
   règle « si… alors », ordre de grandeur, tournoi. Même contrat que le socle (albert-off.js) ; rien au premier niveau. */
(function(){
'use strict';
const OFF = window.ALBERT_OFF;
const {nb, sup, liste, lignes, qcm} = OFF.outils;
const {tableau, cases, chaine, barres, jetons, dessin} = OFF.fig;
const maj = x => x[0].toUpperCase() + x.slice(1);

/* 7 · Deux jours de la semaine dans un mois : 4 semaines complètes, puis les 2 ou 3 jours qui restent. */
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
/* Calendrier en lignes de 7 jours, dont la première commence le 1er ; les jours cherchés sont remplis.
   Un dessin et pas un tableau : 7 colonnes de tableau dépassent la largeur d'un téléphone. */
function calendrier(alt, total, premier, voulus){
  const C = 38, H = 26, el = JOURS.map((x, i) => ['texte', [1 + C * (i + .5), 1 + H / 2], JOURS[(premier + i) % 7].slice(0, 3), 'milieu', 'gris']), forts = [];
  for (let j = 0; j < total; j++){
    const x = 1 + C * (j % 7), y = 1 + H * (1 + Math.floor(j / 7)), ok = voulus.includes((premier + j) % 7);
    (ok ? forts : el).push(['forme', [[x, y], [x + C, y], [x + C, y + H], [x, y + H]], ok ? 'plein' : 'gris']);
    forts.push(['texte', [x + C / 2, y + H / 2], String(j + 1), 'milieu', ok ? 'ok' : '']);
  }
  return dessin(alt, 7 * C + 2, H * (1 + Math.ceil(total / 7)) + 2, el.concat(forts));
}
OFF.ajouter(7, {theme: 'logique', saisie: true, lecon: 'alb-14-calendriers-horloges', gen(R){
  const S = R.pick([
    {j: [5, 6], h: 'Inès travaille dans un café tous les samedis et tous les dimanches.', f: 'Combien de jours va-t-elle travailler ce mois-là ?', c: 'Inès travaille deux jours par semaine', u: 'de jours de travail', r: x => `Inès va travailler ${x} jours.`},
    {j: [2, 5], h: 'Dans un village, le marché a lieu chaque mercredi et chaque samedi.', f: 'Combien de jours de marché y aura-t-il ce mois-là ?', c: 'Le marché a lieu deux jours par semaine', u: 'de jours de marché', r: x => `Il y aura ${x} jours de marché.`},
    {j: [6, 0], h: 'Une boulangerie ferme chaque dimanche et chaque lundi.', f: 'Combien de jours sera-t-elle fermée ce mois-là ?', c: 'La boulangerie ferme deux jours par semaine', u: 'de jours de fermeture', r: x => `La boulangerie sera fermée ${x} jours.`},
    {j: [1, 3], h: 'Un club de boxe s\'entraîne tous les mardis et tous les jeudis.', f: 'Combien d\'entraînements y aura-t-il ce mois-là ?', c: 'Le club s\'entraîne deux jours par semaine', u: 'd\'entraînements', r: x => `Il y aura ${x} entraînements.`}
  ]);
  /* Tous les mois possibles, sauf celui de l'original ; k : jours cherchés parmi ceux qui restent après le 28. */
  const mois = [];
  [30, 31].forEach(L => JOURS.forEach((x, d) => { if (L !== 31 || d !== 4) mois.push({L, d, k: S.j.filter(j => (j - d + 7) % 7 < L - 28).length}); }));
  const voulu = Math.min(R.pick([0, 1, 1, 2, 2]), Math.max(...mois.map(m => m.k))), {L, d, k} = R.pick(mois.filter(m => m.k === voulu));
  const reste = Array.from({length: L - 28}, (_, i) => ({n: 29 + i, j: (d + i) % 7})), bons = reste.filter(x => S.j.includes(x.j));
  const nom = x => `le ${JOURS[x.j]} ${x.n}`, a = nb(8 + k), un = S.j.map(j => 'un ' + JOURS[j]).join(' et '), apres = `Après le 28, il reste ${liste(reste.map(nom))}. Combien de ces jours comptent ?`;
  /* L'exemple : 10 jours, avec un autre premier jour que celui de la question. */
  const e = d === 3 ? 5 : 3, r3 = [0, 1, 2].map(i => (e + i) % 7), eb = r3.filter(j => j > 4);
  return {
    q: `${S.h} Le mois prochain dure ${L} jours, et le 1er est un ${JOURS[d]}. ${S.f}`,
    a, choix: qcm(a, ['8', '9', '10', L === 31 ? '11' : '12']),
    aide: [
      `${S.c} : ${S.j.map(j => 'le ' + JOURS[j]).join(' et ')}.\nOn cherche un nombre de jours : ${S.j.map(j => 'tous les ' + JOURS[j] + 's').join(' et ')} d'un mois de ${L} jours.\nLe piège est à la fin du mois, car ${L} jours ne font pas un nombre exact de semaines.`,
      [`Exemple : des vacances de 10 jours commencent un ${JOURS[e]}. Combien de samedis et de dimanches ?\nLes jours 1 à 7 forment une semaine complète : chaque jour de la semaine y est une fois. Cela fait 1 samedi et 1 dimanche, donc 2 jours.\nIl reste les jours 8, 9 et 10. La semaine recommence : ${r3.map(j => JOURS[j]).join(', ')}. ${eb.length === 1 ? 'Un seul compte, ' : 'Deux comptent, '}${liste(eb.map(j => 'le ' + JOURS[j]))}.\nEn tout, 2 + ${eb.length} = ${2 + eb.length}.\nOn compte donc les semaines complètes, puis on regarde un par un les jours qui restent.`,
       calendrier(`Les 10 jours, en commençant un ${JOURS[e]}, avec les samedis et les dimanches marqués`, 10, e, [5, 6])],
      [`Découpe le mois de la même façon. Du 1er au 28, il y a 4 semaines complètes. Il reste ${L - 28} jours.\nChaque semaine complète contient ${un}.\nCombien ${S.u} y a-t-il dans ces 4 semaines ?`,
       barres(`Un mois de ${L} jours : 4 semaines de 7 jours, puis ${L - 28} jours`, [[`${L} jours`, [7, 7, 7, 7].map(x => [x, '7']).concat([[L - 28, String(L - 28), 'ok']])]])],
      [`Les 4 semaines complètes donnent 4 × 2 jours.\nIl reste ${liste(reste.map(x => 'le ' + x.n))}. Le 29 est un ${JOURS[d]}, comme le 1er, car il y a exactement 4 semaines entre les deux.\nRegarde la dernière ligne du calendrier : combien ${S.u} y vois-tu ? Il peut n'y en avoir aucun.\nAjoute-les à ceux des 4 semaines complètes.`,
       calendrier(`Le mois en lignes de 7 jours, en commençant un ${JOURS[d]}, avec ${S.j.map(j => 'les ' + JOURS[j] + 's').join(' et ')} marqués`, L, d, S.j)]
    ],
    expl: lignes(
      `On découpe le mois en semaines : ${L} = 4 × 7 + ${L - 28}. Cela fait 4 semaines complètes et ${L - 28} jours.`,
      `Chaque semaine complète contient ${un}, donc 4 × 2 = 8 jours.`,
      `Le 29 est un ${JOURS[d]}, comme le 1er. Après le 28, il reste donc ${liste(reste.map(nom))}.`,
      `${['Aucun de ces jours ne compte', 'Un seul de ces jours compte', 'Deux de ces jours comptent'][k]}${k ? ' : ' + liste(bons.map(nom)) : ''}. 8 + ${k} = ${8 + k}.`,
      S.r(8 + k)),
    erreurs: [
      ['8', `Ce sont les 4 semaines complètes seulement. ${apres}`],
      ['9', `Ce sont les 4 semaines complètes, plus un jour. ${apres}`],
      ['10', `C'est 5 semaines × 2 jours. Mais la 5e semaine n'est pas complète. ${apres}`],
      L === 31 ? ['11', `Ce sont les 4 semaines complètes, plus les 3 jours qui restent. Il faut garder seulement les ${S.j.map(j => JOURS[j] + 's').join(' et les ')}.`]
        : ['12', 'C\'est 6 semaines × 2 jours. Or 30 jours, c\'est 4 semaines complètes et seulement 2 jours de plus.']]
  };
}});

/* 12 · Classement de quatre personnes à partir de trois comparaisons données dans le désordre. */
OFF.ajouter(12, {theme: 'logique', saisie: false, lecon: 'alb-24-classements', gen(R){
  const [A, B, C, D] = R.shuffle(['Lina', 'Hugo', 'Sarah', 'Noé', 'Jade', 'Tom']).slice(0, 4);      // du premier au dernier
  const rang = R.pick([2, 3]), bon = rang === 2 ? B : C, mot = rang === 2 ? 'deuxième' : 'troisième', place = rang + 'e';
  const i1 = A + ' arrive avant ' + B, i2 = C + ' arrive après ' + B, i3 = D + ' arrive après ' + C;
  const RANGS = ['1er', '2e', '3e', '4e'];
  return {
    q: 'Quatre amis font une course, sans ex æquo. ' + R.shuffle([i1, i2, i3]).join('. ') + '. Qui arrive ' + mot + ' ?',
    a: bon, choix: [A, B, C, D],
    aide: [
      'Tu as trois indices. Aucun ne donne le classement complet.\nIl faut les assembler pour retrouver l\'ordre d\'arrivée, puis lire la ' + place + ' place.\n« Sans ex æquo » veut dire que deux personnes n\'arrivent jamais en même temps.',
      ['Exemple : Zoé arrive après Max. Léo arrive avant Max. Qui arrive deuxième ?\nOn écrit les prénoms sur une ligne : le premier à gauche, le dernier à droite.\nZoé est après Max : on écrit Max, puis Zoé à sa droite.\nLéo est avant Max : on écrit Léo à gauche de Max.\nL\'ordre d\'arrivée est Léo, Max, Zoé. C\'est donc Max qui arrive deuxième.', cases('Léo premier, Max deuxième, Zoé troisième', [['Léo', '1er'], ['Max', '2e', 'ok'], ['Zoé', '3e']])],
      ['Pars de l\'indice « ' + i1 + ' » : ' + A + ' à gauche, ' + B + ' à droite.\nQuel autre indice parle de ' + B + ' ? Il te permet de placer un troisième prénom.', cases(A + ' à gauche, ' + B + ' à droite, puis une place à trouver', [[A, 'avant'], [B, 'après'], ['?', '']])],
      ['Avec deux indices, tu as ' + A + ', ' + B + ', ' + C + '. L\'indice qui reste est « ' + i3 + ' ».\nPlace ' + D + ', puis compte les places en partant de la gauche.', cases(A + ', ' + B + ', ' + C + ', puis une place à trouver', [[A, ''], [B, ''], [C, ''], ['?', '']])]
    ],
    expl: lignes(
      'On range les prénoms du premier au dernier, un indice à la fois.',
      A + ' est avant ' + B + '. ' + C + ' est après ' + B + '. ' + D + ' est après ' + C + '.',
      'L\'ordre d\'arrivée est donc : ' + [A, B, C, D].join(', ') + '.',
      'À la ' + place + ' place, on lit ' + bon + '.'),
    fig: cases('L\'ordre d\'arrivée : ' + liste([A, B, C, D]), [A, B, C, D].map((x, i) => [x, RANGS[i], x === bon ? 'ok' : ''])),      // l'étape 4 cache la dernière place
    erreurs: [A, B, C, D].map((x, i) => [x, x + ' arrive à la ' + (i ? RANGS[i] : '1re') + ' place, et on demande la ' + place + '.'])
  };
}});

/* 22 · Ordre de grandeur d'une puissance de 2 : doubler 10 fois, c'est multiplier par 1 024, donc ajouter environ 3 zéros. */
OFF.ajouter(22, {theme: 'logique', saisie: false, lecon: 'alb-04-ordres-grandeur', gen(R){
  const E = R.pick([30, 50, 60, 70, 80, 90, 100]), k = E / 10, P = '2' + sup(E), dix = z => '10' + sup(z), a = dix(3 * k);      // pas 40 (l'original) ni 20 (l'exemple)
  const par3 = dix(Math.round(E / 3)), par4 = dix(Math.round(E / 4)), par5 = dix(E / 5);
  const rappel = 'Une puissance de 10, c\'est un 1 suivi de zéros : 10⁴ = ' + nb(10000) + ', avec 4 zéros.\nLe calcul exact serait trop long. On cherche seulement l\'ordre de grandeur, c\'est-à-dire la taille approximative : combien de zéros faut-il ?';
  const abstrait = `${P}, c'est 2 × 2 × 2 × …, avec ${E} fois le nombre 2. On part donc de 1 et on double ${E} fois.`;
  /* Deux énoncés abstraits, comme au vrai test, et deux concrets. */
  const S = R.pick([
    {q: `Quatre puissances de 10 sont proposées. Laquelle est la plus proche de ${P} ?`, c: abstrait},
    {q: `On cherche l'ordre de grandeur de ${P}. Quelle puissance de 10 s'en approche le plus ?`, c: abstrait},
    {q: `Une clé secrète est une suite de ${E} chiffres, et chaque chiffre est 0 ou 1. Il y a donc ${P} clés possibles. Quelle puissance de 10 est la plus proche de ce nombre ?`,
     c: `Avec 1 chiffre, il y a 2 clés : 0 et 1. Chaque chiffre de plus double le nombre de clés. ${P} veut dire qu'on double ${E} fois.`},
    {q: `Une bactérie se coupe en deux toutes les heures, et les nouvelles bactéries font pareil. Au bout de ${E} heures, il y en a ${P}. De quelle puissance de 10 est-on le plus près ?`,
     c: `Le nombre de bactéries double toutes les heures. ${P} veut dire qu'il a doublé ${E} fois.`}
  ]);
  /* La valeur exacte, chiffre par chiffre : ces nombres sont trop grands pour un calcul ordinaire. */
  let t = [1];
  for (let i = 0; i < E; i++){ let r = 0; t = t.map(c => { const v = 2 * c + r; r = v > 9 ? 1 : 0; return v % 10; }); if (r) t.push(1); }
  const exact = t.reverse().join('').replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  return {
    q: S.q, a, choix: qcm(a, [par3, par4, par5]),
    aide: [
      S.c + '\n' + rappel,
      [`Exemple : tu as 1 €, et ta somme double chaque jour. Combien as-tu au bout de 20 jours, à peu près ?\nLes 10 premiers jours : 2, 4, 8, 16, 32, 64, 128, 256, 512, ${nb(1024)}. Au 10e jour, tu as donc environ ${nb(1000)} €.\nLes 10 jours suivants, ta somme double encore 10 fois. Elle est donc encore multipliée par ${nb(1000)} environ : ${nb(1000)} × ${nb(1000)} = ${nb(1000000)}.\nCela fait un 1 suivi de 6 zéros : 10⁶.\nDoubler 10 fois, c'est donc ajouter 3 zéros.`,
       chaine('1 €, puis environ 1 000 € après 10 jours, puis environ 1 million d\'euros après 20 jours', ['1 €', '10 jours', '≈ ' + nb(1000) + ' €', '10 jours', '≈ ' + nb(1000000) + ' €'])],
      `Fais comme pour les euros : range les doublements par paquets de 10. Un paquet multiplie par ${nb(1024)}, donc par environ ${nb(1000)}.\nIci, on double ${E} fois. Combien de paquets de 10 cela fait-il ?`,
      [`Doubler ${E} fois, c'est ${k} paquets de 10. Chaque paquet ajoute 3 zéros.\nIl reste à compter tous les zéros. Ce nombre se place en exposant : c'est le petit nombre écrit en haut à droite du 10.`,
       cases(`${k} paquets, chacun multiplie par environ 1 000`, Array.from({length: k}, () => [nb(1000), '3 zéros']), '×')]
    ],
    expl: lignes(
      `Doubler 10 fois donne 2¹⁰ = ${nb(1024)}, soit environ ${nb(1000)} : 3 zéros.`,
      `Doubler ${E} fois, c'est ${k} paquets de 10 doublements.`,
      `Chaque paquet ajoute 3 zéros : ${k} × 3 = ${3 * k} zéros.`,
      `La puissance de 10 la plus proche est donc ${a}.`,
      `On peut vérifier : ${E < 90 ? `${P} = ${exact}` : `${P} est un nombre de ${t.length} chiffres, qui commence par ${exact.slice(0, 5)}`}. C'est bien un 1 suivi de ${3 * k} autres chiffres.`),      // au-delà de 25 chiffres, le nombre entier se coupe sur un téléphone
    erreurs: [
      [par3, `${P}, c'est doubler ${E} fois. Ici, on a compté un zéro tous les 3 doublements environ. Mais doubler 3 fois donne 8, pas 10 : on trouve alors trop de zéros.`],
      [par4, `${P}, c'est doubler ${E} fois. Ici, on a compté un zéro tous les 4 doublements environ. Mais doubler 4 fois donne 16, bien plus que 10 : il manque des zéros.`],
      [par5, `${P}, c'est doubler ${E} fois. Ici, on a compté un zéro tous les 5 doublements. Mais doubler 5 fois donne 32, bien plus que 10 : il manque beaucoup de zéros.`]]
  };
}});

/* 38 · Une seule personne sur trois dit vrai : on essaie chacune, et une seule phrase doit être vraie, la sienne.
   m[i] : qui la personne i accuse (0, 1 ou 2), ou 3 pour « les deux autres mentent ». */
const vraie = (m, i, h) => m[i] === 3 ? i === h : m[i] !== h;      // la phrase de i, si h est seul à dire vrai
const ENIGMES = [];
[1, 2, 3].forEach(x => [0, 2, 3].forEach(y => [0, 1, 3].forEach(z => {
  const m = [x, y, z], bons = [0, 1, 2].filter(h => [0, 1, 2].every(i => vraie(m, i, h) === (i === h)));
  if (bons.length === 1 && m.join('') !== '123' && m.join('') !== '220') ENIGMES.push({m, h: bons[0]});      // ni l'original, ni l'exemple
})));
const essais = (alt, noms, m, hs, cache) => tableau(alt, [['On essaie'].concat(noms.map(x => x + ' dit'))]
  .concat(hs.map(h => [noms[h]].concat([0, 1, 2].map(i => cache && i !== h ? '?' : vraie(m, i, h) ? ['vrai', 'ok'] : ['faux', 'gris'])))));
OFF.ajouter(38, {theme: 'logique', saisie: false, lecon: 'alb-16-logique', gen(R){
  const {m, h} = R.pick(ENIGMES);
  const S = R.pick([
    () => { const n = R.shuffle(['Malik', 'Jade', 'Sarah', 'Noé', 'Lina', 'Rayan', 'Tom']).slice(0, 3); return {n, c: n,
      d: `Dans un jeu, ${liste(n)} tirent une carte. Une seule des trois cartes oblige à dire la vérité, les deux autres obligent à mentir.`, f: 'Qui a tiré la carte de la vérité ?',
      un: 'Une seule personne dit vrai. Il faut trouver laquelle.', tous: 'On essaie chaque personne : elle dit vrai et les deux autres mentent.', de: 'de la personne essayée'}; },
    () => { const c = R.shuffle(['rouge', 'bleu', 'vert']); return {n: c.map(x => 'le robot ' + x), c,
      d: 'Trois robots parlent. Un seul est bien réglé : il dit toujours vrai. Les deux autres sont mal réglés : ils mentent à chaque fois.', f: 'Quel robot est bien réglé ?',
      un: 'Un seul robot dit vrai. Il faut trouver lequel.', tous: 'On essaie chaque robot : il dit vrai et les deux autres mentent.', de: 'du robot essayé'}; },
    () => { const c = R.shuffle(['rouge', 'bleue', 'verte']); return {n: c.map(x => 'la pancarte ' + x), c,
      d: 'Trois coffres portent chacun une pancarte. Une seule pancarte dit vrai, les deux autres mentent.', f: 'Quelle pancarte dit vrai ?',
      un: 'Une seule pancarte dit vrai. Il faut trouver laquelle.', tous: 'On essaie chaque pancarte : elle dit vrai et les deux autres mentent.', de: 'de la pancarte essayée'}; }
  ])(), n = S.n, N = n.map(maj), savoir = 'On ne peut pas le savoir';
  const faux = [0, 1, 2].filter(x => x !== h);
  /* Pour chaque mauvais essai g : y devrait mentir, mais y accuse z, qui ment aussi ; sa phrase serait donc vraie. */
  const conflit = g => { const y = [0, 1, 2].find(i => i !== g && vraie(m, i, g)); return {y, z: m[y]}; };
  const g = faux[0], y = conflit(g).y;
  return {
    q: `${S.d} ${[0, 1, 2].map(i => `${N[i]} dit : « ${m[i] === 3 ? 'Les deux autres mentent.' : N[m[i]] + ' ment.'} »`).join(' ')} ${S.f}`,
    a: N[h], choix: [N[h], N[faux[0]], N[faux[1]], savoir],
    aide: [
      `${S.un}\nQuand on ment, on dit le contraire de la vérité. Par exemple, Léo dit « Zoé ment ». Si Léo ment, alors Zoé dit vrai.\nAucune phrase ne suffit à elle seule : il va falloir faire des essais.`,
      ['Exemple : Léo, Max et Zoé. Une seule personne dit vrai. Laquelle ?\nLéo dit : « Zoé ment. » Max dit : « Zoé ment. » Zoé dit : « Léo ment. »\nOn essaie Léo : s\'il dit vrai, Max et Zoé mentent. Mais Max dit « Zoé ment », et c\'est vrai. Max ne peut pas mentir et dire vrai : impossible.\nOn essaie Max : Léo et Zoé mentent. Mais Léo dit « Zoé ment », et c\'est vrai. Impossible aussi.\nOn essaie Zoé : Léo et Max mentent. Leur phrase « Zoé ment » est bien fausse. Zoé dit « Léo ment », et c\'est bien vrai. Tout va bien, donc c\'est Zoé.\nDans le tableau, c\'est la ligne où une seule phrase est vraie.',
       essais('Les trois essais avec Léo, Max et Zoé : pour chaque phrase, vrai ou faux', ['Léo', 'Max', 'Zoé'], [2, 2, 0], [0, 1, 2])],
      [`Essaie d'abord ${n[g]}. Dans cet essai, ${n[g]} dit vrai et les deux autres mentent.\nRelis ce que dit ${n[y]} dans l'énoncé. Pendant cet essai, est-ce vrai ou faux ?`,
       essais(`Le premier essai, avec ${n[g]}, à compléter`, S.c, m, [g], true)],
      [`Avec ${n[g]}, c'est impossible : ${n[y]} devrait mentir, mais sa phrase est vraie.\nLe tableau montre les trois essais. Dans la bonne ligne, une seule phrase est vraie : celle ${S.de}.\nQuelle ligne convient ?`,
       essais('Les trois essais : pour chaque phrase, vrai ou faux', S.c, m, [0, 1, 2])]
    ],
    expl: lignes(
      S.tous,
      ...faux.map(x => { const k = conflit(x); return `Essai avec ${n[x]} : ${n[k.y]} et ${n[k.z]} devraient mentir. Mais ${n[k.y]} dit « ${N[k.z]} ment », et ce serait vrai. Impossible.`; }),
      `Essai avec ${n[h]} : sa phrase est vraie et les deux autres sont fausses. Tout va bien.`,
      `C'est donc ${n[h]} qui dit la vérité.`),
    erreurs: faux.map(x => { const k = conflit(x); return [N[x], `Si ${n[x]} disait vrai, ${n[k.y]} et ${n[k.z]} mentiraient. Mais ${n[k.y]} dit « ${N[k.z]} ment », et ce serait vrai. C'est impossible.`]; })
      .concat([[savoir, `On peut le savoir. Imagine que ${n[0]} dit vrai, puis ${n[1]}, puis ${n[2]} : un seul de ces trois cas est possible.`]])
  };
}});

/* 47 · Monter, puis redescendre un peu, chaque jour : le dernier jour, on ne redescend pas.
   t : [ce qu'on gagne, ce qu'on perd]. Le gain est toujours au moins 3 fois l'écart, pour que les quatre choix soient différents.
   q, c, d : l'énoncé et les étapes 1 et 3 ; un, der, f, la, fin : les phrases de la solution ; naif, avant, trop : les trois erreurs. */
OFF.ajouter(47, {theme: 'logique', saisie: false, lecon: null, gen(R){
  const S = R.pick([
    {t: [[600, 400], [400, 300], [500, 400], [800, 600]], u: ' m', j: 'jour', js: 'jours complets', un: 'Un jour complet, montée et descente,', der: 'Le dernier jour est différent',
     q: (H, U, D) => `Un groupe quitte son camp pour atteindre un sommet situé ${H} plus haut. Pour s'habituer à l'altitude, il monte de ${U} chaque jour, puis il redescend de ${D} le soir pour dormir. Dès qu'il touche le sommet, il s'arrête. Quel jour arrive-t-il au sommet ?`,
     c: H => `Chaque jour, le groupe monte, puis il redescend un peu.\nOn cherche le numéro du jour où il touche le sommet, ${H} au-dessus du camp.\nLe détail qui compte : ce jour-là, il s'arrête en haut. Il ne redescend pas.`,
     d: (U, g, V) => `Fais le tableau des premiers jours. Le 1er jour, le groupe monte à ${U}, puis redescend à ${g}.\nLe 2e jour, il repart de ${g} et monte à ${V}. À quelle hauteur redescend-il ce soir-là ?`,
     tete: ['Jour', 'Il monte à', 'Il redescend à'], rang: '1er', f: U => `le groupe monte de ${U} et s'arrête. Le matin, il est donc à`, b: 'la dernière montée', la: 'Pour être à',
     fin: (B, H) => `Le lendemain, le groupe passe de ${B} à ${H}. Il touche donc le sommet`,
     naif: 'comme si le groupe redescendait aussi le dernier jour. Or il s\'arrête dès qu\'il touche le sommet.', avant: B => `le groupe est à ${B}. Il lui manque encore la dernière montée.`, trop: 'le groupe touche le sommet plus tôt.'},
    {t: [[6, 4], [8, 6], [5, 4], [9, 6], [12, 9], [10, 8]], u: ' L', j: 'jour', js: 'jours complets', un: 'Un jour complet, matin et nuit,', der: 'Le dernier jour est différent',
     q: (H, U, D) => `Un tonneau vide peut contenir ${H}. Chaque matin, on y verse ${U} d'eau. Chaque nuit, il en perd ${D} à cause d'une fuite. Quel jour le tonneau est-il plein pour la première fois ?`,
     c: H => `Chaque jour, on verse de l'eau le matin, puis une partie s'en va la nuit.\nOn cherche le numéro du jour où le tonneau contient ${H}.\nLe détail qui compte : il est plein dès le matin, quand on vient de verser. La nuit n'a pas encore commencé.`,
     d: (U, g, V) => `Fais le tableau des premiers jours. Le 1er matin, il y a ${U}. Après la nuit, il reste ${g}.\nLe 2e matin, on arrive à ${V}. Combien reste-t-il après la deuxième nuit ?`,
     tete: ['Jour', 'Le matin', 'Après la nuit'], rang: '1er', f: U => `on verse ${U} et le tonneau est plein. Juste avant, il contient donc`, b: 'ce qu\'on verse le dernier matin', la: 'Pour avoir',
     fin: (B, H) => `Le lendemain matin, on passe de ${B} à ${H}. Le tonneau est donc plein`,
     naif: 'comme si la fuite comptait aussi le dernier jour. Or le tonneau est plein dès le matin, avant la nuit.', avant: B => `le tonneau contient ${B}. Il n'est pas encore plein.`, trop: 'le tonneau est plein plus tôt.'},
    {t: [[60, 40], [40, 30], [50, 40], [80, 60], [90, 60]], u: ' €', j: 'semaine', js: 'semaines complètes', un: 'Une semaine complète, lundi et vendredi,', der: 'La dernière semaine est différente',
     q: (H, U, D) => `Sarah veut acheter un casque à ${H}. Sa cagnotte est vide. Chaque lundi, elle y met ${U}. Chaque vendredi, elle en reprend ${D} pour ses sorties. Dès que la cagnotte contient ${H}, elle achète le casque. Quelle semaine peut-elle l'acheter ?`,
     c: H => `Chaque semaine, Sarah met de l'argent dans sa cagnotte le lundi, puis elle en reprend une partie le vendredi.\nOn cherche le numéro de la semaine où la cagnotte contient ${H}.\nLe détail qui compte : elle achète le casque dès le lundi, sans attendre le vendredi.`,
     d: (U, g, V) => `Fais le tableau des premières semaines. Le 1er lundi, il y a ${U}. Le vendredi, il reste ${g}.\nLe 2e lundi, on arrive à ${V}. Combien reste-t-il le 2e vendredi ?`,
     tete: ['Semaine', 'Le lundi', 'Le vendredi'], rang: '1re', f: U => `Sarah met ${U} et achète tout de suite. Juste avant, la cagnotte contient donc`, b: 'le dernier lundi', la: 'Pour avoir',
     fin: (B, H) => `Le lundi suivant, on passe de ${B} à ${H}. Sarah peut donc acheter le casque`,
     naif: 'comme si Sarah reprenait de l\'argent aussi la dernière semaine. Or elle achète le casque dès le lundi.', avant: B => `la cagnotte contient ${B}. Ce n'est pas encore assez.`, trop: 'Sarah a assez d\'argent plus tôt.'}
  ]);
  const [U, D] = R.pick(S.t), g = U - D;
  let m; do m = R.int(4, 9); while (m === 7 && U === 3 * g);      // jamais les proportions de l'original
  const B = m * g, H = B + U, u = x => nb(x) + S.u, rep = x => x + 'e ' + S.j, naif = H / g, le = S.j === 'jour' ? 'le' : 'la', dernier = S.j === 'jour' ? 'le dernier jour' : 'la dernière semaine';
  return {
    q: S.q(u(H), u(U), u(D)), a: rep(m + 1), choix: qcm(rep(m + 1), [rep(naif), rep(m), rep(m + 2)]),
    aide: [
      S.c(u(H)),
      ['Exemple : un chaton monte un escalier de 5 marches. Chaque minute, il grimpe de 2 marches, puis il glisse d\'une marche. À quelle minute arrive-t-il en haut ?\nIl gagne 1 marche par minute. On a envie de répondre la 5e minute, mais c\'est faux : une fois en haut, il ne glisse plus.\nLa dernière montée fait 2 marches : elle part de la marche 5 − 2 = 3. Il est sur cette marche après 3 minutes.\nLa minute d\'après, il grimpe de 3 à 5. Il arrive donc en haut à la 4e minute.\nOn compte les minutes où il glisse, puis on ajoute la dernière montée.',
       tableau('La montée du chaton, minute par minute', [['Minute', 'Il grimpe à', 'Il glisse à'], ['1re', '2', '1'], ['2e', '3', '2'], ['3e', '4', '3'], ['4e', ['5', 'ok'], 'en haut']])],
      [S.d(u(U), u(g), u(g + U)), tableau('Le début, à compléter', [S.tete, [S.rang, u(U), u(g)], ['2e', u(g + U), '?']])],
      [`${S.un} fait gagner ${u(g)}.\n${S.der} : ${S.f(u(U))} ${nb(H)} − ${nb(U)} = ${u(B)}.\n${S.la} ${u(B)}, il faut ${nb(B)} ÷ ${nb(g)} = ${m} ${S.js}. Il reste à ajouter ${dernier}.`,
       barres(`${m} ${S.js} de ${u(g)}, puis ${u(U)} d'un coup`, [[`${u(H)} : ${m} ${S.js}, puis ${S.b}`, Array.from({length: m}, (_, i) => [g, String(i + 1)]).concat([[U, u(U), 'ok']])]])]
    ],
    expl: lignes(
      `${S.un} fait gagner ${nb(U)} − ${nb(D)} = ${u(g)}.`,
      `${S.der} : ${S.f(u(U))} ${nb(H)} − ${nb(U)} = ${u(B)}.`,
      `${S.la} ${u(B)}, il faut ${nb(B)} ÷ ${nb(g)} = ${m} ${S.js}.`,
      `${S.fin(u(B), u(H))} ${le} ${rep(m + 1)}.`),
    erreurs: [
      [rep(naif), `C'est ${nb(H)} ÷ ${nb(g)} = ${naif}, ${S.naif}`],
      [rep(m), `Après ${m} ${S.js}, ${S.avant(u(B))}`],
      [rep(m + 2), `C'est trop tard : ${S.trop} Avance ${S.j} par ${S.j} : qu'est-ce qui est différent ${dernier} ?`]]
  };
}});

/* 60 · Règle « si… alors » : la suite est fausse, donc le début est faux aussi (contraposée).
   La phrase sûre est tantôt négative, tantôt affirmative : sa forme ne donne pas la réponse.
   r, f : la règle et le fait ; bon, oui, rien, mais : les quatre choix ; deb, suite : les deux parties de la règle ;
   i, qi : ce qu'on imagine, puis la question ; si + cons : ce qui se passerait ; or : ce qui se passe ; l : le tableau ; a : l'autre cause possible. */
OFF.ajouter(60, {theme: 'logique', saisie: false, lecon: 'alb-16-logique', gen(R){
  const p = R.pick(['Malik', 'Jade', 'Sarah', 'Noé', 'Lina', 'Rayan']), v = R.pick(['pull', 'sac', 'blouson', 'jean', 'bonnet']), t = R.pick(['Ce matin', 'Ce lundi matin', 'Ce samedi matin']);
  const S = R.pick([
    {r: 'Si le train de 8 h a du retard, une annonce passe dans la gare.', f: `${t}, aucune annonce n'est passée.`,
     bon: 'Le train de 8 h n\'avait pas de retard.', oui: 'Le train de 8 h avait du retard.', rien: 'On ne peut rien dire sur le train de 8 h.', mais: 'Le train de 8 h avait du retard, mais aucune annonce n\'est passée.',
     deb: 'le train de 8 h a du retard', suite: 'une annonce passe dans la gare', i: 'que le train de 8 h avait du retard', qi: 'une annonce serait-elle passée', si: 'Si le train avait eu du retard, ', cons: 'une annonce serait passée', or: 'aucune annonce n\'est passée',
     l: ['avec du retard', 'une annonce', 'ce matin', 'aucune annonce'], a: 'Si une annonce était passée, on ne saurait pas : un retard, ou bien un objet oublié'},
    {r: 'Si un téléphone est en mode avion, il ne reçoit aucun appel.', f: `${p} reçoit un appel sur son téléphone.`,
     bon: 'Ce téléphone n\'est pas en mode avion.', oui: 'Ce téléphone est en mode avion.', rien: 'On ne peut pas savoir si ce téléphone est en mode avion.', mais: 'Ce téléphone est en mode avion, mais il reçoit un appel quand même.',
     deb: 'un téléphone est en mode avion', suite: 'il ne reçoit aucun appel', i: 'que ce téléphone est en mode avion', qi: 'pourrait-il recevoir un appel', si: 'En mode avion, ', cons: 'ce téléphone ne recevrait aucun appel', or: 'il en reçoit un',
     l: ['en mode avion', 'aucun appel', 'en vrai', 'un appel'], a: 'Si le téléphone ne recevait rien, on ne saurait pas : le mode avion, ou bien personne n\'appelle'},
    {r: 'Si une personne n\'a pas de billet, elle n\'entre pas dans la salle.', f: `${p} entre dans la salle.`,
     bon: `${p} a un billet.`, oui: `${p} n'a pas de billet.`, rien: `On ne peut pas savoir si ${p} a un billet.`, mais: `${p} n'a pas de billet, mais entre quand même.`,
     deb: 'une personne n\'a pas de billet', suite: 'elle n\'entre pas dans la salle', i: `que ${p} n'a pas de billet`, qi: `${p} serait dans la salle ou dehors`, si: 'Sans billet, ', cons: `${p} resterait dehors`, or: `${p} entre dans la salle`,
     l: ['sans billet', 'dehors', 'en vrai', 'dans la salle'], a: `Si ${p} restait dehors, on ne saurait pas : pas de billet, ou bien un billet et du retard`},
    {r: 'Si la batterie est vide, la voiture ne démarre pas.', f: `${t}, la voiture a démarré.`,
     bon: 'La batterie n\'était pas vide.', oui: 'La batterie était vide.', rien: 'On ne peut rien dire sur la batterie.', mais: 'La batterie était vide, mais la voiture a démarré quand même.',
     deb: 'la batterie est vide', suite: 'la voiture ne démarre pas', i: 'que la batterie était vide', qi: 'la voiture aurait-elle démarré', si: 'Avec une batterie vide, ', cons: 'la voiture n\'aurait pas démarré', or: 'elle a démarré',
     l: ['batterie vide', 'pas de démarrage', 'ce matin', 'elle a démarré'], a: 'Si la voiture n\'avait pas démarré, on ne saurait pas : la batterie, ou bien une autre panne'},
    {r: 'Si la lampe n\'est pas branchée, elle ne s\'allume pas.', f: `${p} appuie sur le bouton, et la lampe s'allume.`,
     bon: 'La lampe est branchée.', oui: 'La lampe n\'est pas branchée.', rien: 'On ne peut pas savoir si la lampe est branchée.', mais: 'La lampe n\'est pas branchée, mais elle s\'allume quand même.',
     deb: 'la lampe n\'est pas branchée', suite: 'elle ne s\'allume pas', i: 'que la lampe n\'est pas branchée', qi: 'pourrait-elle s\'allumer', si: 'Sans être branchée, ', cons: 'la lampe resterait éteinte', or: 'elle s\'allume',
     l: ['pas branchée', 'lampe éteinte', 'en vrai', 'lampe allumée'], a: 'Si la lampe restait éteinte, on ne saurait pas : pas branchée, ou bien une ampoule grillée'},
    {r: 'Dans ce magasin, si un article est soldé, il porte une étiquette rouge.', f: `Un ${v} de ce magasin a seulement une étiquette blanche.`,
     bon: `Ce ${v} n'est pas soldé.`, oui: `Ce ${v} est soldé.`, rien: `On ne peut pas savoir si ce ${v} est soldé.`, mais: `Ce ${v} est soldé, mais il n'a pas d'étiquette rouge.`,
     deb: 'un article est soldé', suite: 'il porte une étiquette rouge', i: `que ce ${v} est soldé`, qi: 'de quelle couleur serait son étiquette', si: `Si ce ${v} était soldé, `, cons: 'son étiquette serait rouge', or: 'elle est blanche',
     l: ['s\'il était soldé', 'étiquette rouge', 'en vrai', 'étiquette blanche'], a: 'Si l\'étiquette était rouge, on ne saurait pas : la règle ne dit pas que seuls les articles soldés en ont une'}
  ]);
  return {
    q: `Voici une règle sans aucune exception : « ${S.r} » ${S.f} Quelle phrase est forcément vraie ?`,
    a: S.bon, choix: [S.bon, S.oui, S.rien, S.mais],
    aide: [
      `La règle a un début (« ${S.deb} ») et une suite (« ${S.suite} »). Chaque fois que le début est vrai, la suite est vraie aussi.\nEnsuite, on te donne un fait, qui parle de la suite. On te demande ce qu'il t'apprend sur le début.\n« Forcément vraie » veut dire sûre à 100 %, pas seulement possible.`,
      ['Exemple : « Si c\'est dimanche, le lycée est fermé. » Aujourd\'hui, le lycée est ouvert. Est-on dimanche ?\nSi on était dimanche, le lycée serait fermé. Or il est ouvert. Donc on n\'est pas dimanche : c\'est sûr.\nQuand la suite de la règle est fausse, le début est donc faux aussi.\nAttention à l\'autre cas. Si le lycée est fermé, on ne sait pas : c\'est peut-être dimanche, peut-être les vacances. La règle ne dit pas qu\'il ferme seulement le dimanche.',
       tableau('Ce qu\'on peut dire selon que le lycée est ouvert ou fermé', [['Tu vois', 'Tu peux dire'], ['lycée ouvert', ['pas dimanche', 'ok']], ['lycée fermé', 'on ne sait pas']], {cote: false})],
      `Fais comme pour le dimanche : imagine ${S.i}.\nD'après la règle, ${S.qi} ?`,
      [`${S.si}${S.cons}. Or ${S.or}.\nCe que tu as imaginé ne va pas avec le fait. C'est donc faux.\nIl reste à trouver la phrase qui dit exactement le contraire de ce que tu as imaginé.`,
       tableau('Ce qui se passerait, et ce qui se passe vraiment', [['Situation', 'Résultat'], [S.l[0], S.l[1]], [S.l[2], [S.l[3], 'ok']]])]
    ],
    expl: lignes(
      `On imagine ${S.i}. D'après la règle, ${S.cons}.`,
      `Or ${S.or}. Ce qu'on a imaginé est donc faux.`,
      `La phrase forcément vraie est : « ${S.bon} »`,
      'Ce raisonnement a un nom, la contraposée : quand la suite de la règle est fausse, son début est faux aussi.'),
    erreurs: [
      [S.oui, `${S.si}${S.cons}. Or ${S.or}. Cette phrase ne va donc pas avec le fait.`],
      [S.rien, `${S.a}. Mais ici, ${S.or} : cela suffit pour conclure.`],
      [S.mais, 'Ce cas ne peut pas arriver : la règle n\'a aucune exception. Dès qu' + (S.deb[0] === 'u' ? '\'' : 'e ') + S.deb + ', ' + S.suite + '.']]
  };
}});

/* 67 · Un total sur un an, à peu près : on arrondit, on multiplie les chiffres, puis on remet les zéros.
   t : [nombre par minute, réponse en millions]. L'arrondi et le calcul exact donnent la même réponse ; jamais 40 millions, celle de l'original. */
const gros = x => { const [d, u] = x >= 1e9 ? [1e9, ' milliard'] : x >= 1e6 ? [1e6, ' million'] : [1, '']; return 'Environ ' + nb(x / d) + u + (u && x / d >= 2 ? 's' : ''); };
const zeros = n => /0*$/.exec(String(n))[0].length, legende = n => n + (n > 1 ? ' zéros' : ' zéro');
OFF.ajouter(67, {theme: 'logique', saisie: false, lecon: 'alb-04-ordres-grandeur', gen(R){
  const S = R.pick([
    {t: [[12, 6], [14, 7], [16, 8], [18, 9], [40, 20], [60, 30]], n: 'commandes', q: r => `Un site de vente en ligne reçoit environ ${r} commandes par minute, jour et nuit. Sur une année entière, cela fait à peu près combien de commandes ?`},
    {t: [[20, 10], [40, 20], [60, 30], [100, 50], [120, 60]], n: 'gouttes', q: r => `Un robinet fuit : il perd environ ${r} gouttes par minute, jour et nuit. Personne ne le répare pendant un an. Combien de gouttes tombent en tout, à peu près ?`},
    {t: [[100, 50], [140, 70], [160, 80], [200, 100], [400, 200], [600, 300]], n: 'bouteilles', q: r => `Une machine remplit environ ${r} bouteilles par minute et ne s'arrête jamais. Combien de bouteilles remplit-elle en une année, à peu près ?`}
  ]);
  const [r, M] = R.pick(S.t), X = M * 1e6, petits = R.pick([1, 2]);      // petits : combien de choix sont plus petits que la réponse
  const zr = zeros(r), c = r / Math.pow(10, zr), z = zr + 4, prod = c * 48, estime = r * 60 * 20 * 400, exact = r * 60 * 24 * 365;
  const facteurs = leg => cases(leg ? `Les zéros à compter : ${zr} dans ${r}, 1 dans 60, 1 dans 20 et 2 dans 400` : `${r} par minute, 60 minutes, environ 20 heures, environ 400 jours`, [[nb(r), leg ? legende(zr) : 'par min'], ['60', leg ? '1 zéro' : 'min'], ['20', leg ? '1 zéro' : 'heures'], ['400', leg ? '2 zéros' : 'jours']], '×');
  return {
    q: S.q(r), a: gros(X), choix: qcm(gros(X), [gros(X / 10), gros(10 * X), gros(petits === 1 ? 100 * X : X / 100)]),
    aide: [
      `On connaît le nombre de ${S.n} en une minute. On le veut pour une année.\nLes réponses proposées sont très éloignées : 10 fois plus, 10 fois moins. Il faut donc trouver la bonne taille, pas le nombre exact.\nRappel : 1 million = ${nb(1e6)}, avec 6 zéros. 1 milliard = ${nb(1e9)}, avec 9 zéros.`,
      [`Exemple : un minibus fait 4 trajets par jour, avec 19 personnes à chaque fois. Combien de personnes en un mois de 31 jours, à peu près ?\nOn arrondit d'abord : 19 devient 20, et 31 devient 30. Il faut calculer 4 × 20 × 30.\nOn multiplie les chiffres sans les zéros : 4 × 2 × 3 = 24.\nOn remet les zéros : un pour 20, un pour 30. Cela donne 24 suivi de 2 zéros, donc ${nb(2400)} personnes.\nLe calcul exact donne ${nb(2356)} : c'est bien la même taille. Avec un zéro oublié, on aurait 240, dix fois moins.`,
       cases('4 trajets, environ 20 personnes, environ 30 jours', [['4', 'trajets'], ['20', 'personnes'], ['30', 'jours']], '×')],
      [`Pour passer de la minute à l'année : 60 minutes dans une heure, 24 heures dans un jour, 365 jours dans un an.\nArrondis : 24 devient 20, et 365 devient 400. Un nombre baisse, l'autre monte, donc les écarts se compensent presque.\nVoici ton calcul. Commence par les chiffres, sans les zéros : ${c > 1 ? `6 × 2 × 4, puis multiplie par ${c}. Combien trouves-tu` : 'combien font 1 × 6 × 2 × 4'} ?`, facteurs(false)],
      [`Les chiffres : ${c > 1 ? `6 × 2 × 4 = 48, puis ${c} × 48 = ${prod}` : '1 × 6 × 2 × 4 = 48'}.\nCompte maintenant les zéros dans les cases. Il y en a ${z} : écris-les derrière ${prod}.\nPour lire ce nombre, sépare ses chiffres par trois en partant de la droite. Puis prends la réponse la plus proche.`, facteurs(true)]
    ],
    expl: lignes(
      `On arrondit 24 heures à 20 heures, et 365 jours à 400 jours. Le calcul est ${nb(r)} × 60 × 20 × 400.`,
      `Les chiffres : ${c} × 6 × 2 × 4 = ${prod}. Il y a ${z} zéros à remettre.`,
      `On obtient ${nb(estime)}, soit ${nb(estime / 1e6)} millions. La réponse la plus proche est : ${gros(X).toLowerCase()}.`,
      `Le calcul exact, ${nb(r)} × 60 × 24 × 365 = ${nb(exact)}, a bien la même taille.`),
    erreurs: [
      [gros(X / 10), 'C\'est trop petit : ce serait à peu près le total d\'un seul mois. Recompte les zéros de ton calcul.'],
      [gros(X / 100), 'C\'est beaucoup trop petit : ce serait à peu près le total de 3 ou 4 jours. Recompte les zéros de ton calcul.'],
      [gros(10 * X), 'C\'est trop grand : ce serait à peu près le total de 10 années. Recompte les zéros de ton calcul.'],
      [gros(100 * X), 'C\'est beaucoup trop grand : ce serait à peu près le total de 100 années. Recompte les zéros de ton calcul.']]
  };
}});

/* 79 · Tournoi à élimination directe : chaque match fait sortir une personne, une seule. */
OFF.ajouter(79, {theme: 'logique', saisie: false, lecon: 'alb-24-classements', gen(R){
  let n; do n = R.int(22, 39); while (n === 32);      // 20 est à l'original ; avec 32, aucun tour n'a de nombre impair
  const restes = [n], matchs = [];
  while (restes[restes.length - 1] > 1){ const x = restes[restes.length - 1]; matchs.push(Math.floor(x / 2)); restes.push(Math.ceil(x / 2)); }
  const S = R.pick([
    {q: `Un tournoi de ping-pong réunit ${n} personnes. Un match se joue à deux : une personne gagne, l'autre sort du tournoi. Si le nombre de personnes est impair au début d'un tour, l'une d'elles attend le tour suivant. On joue jusqu'à ce qu'il reste une seule personne. Combien de matchs ont eu lieu en tout ?`, m: 'match', ms: 'matchs', sort: 'sort du tournoi', e: 'sortie', leg: 'sortent, une par match'},
    {q: `${n} personnes jouent à pierre-feuille-ciseaux. Un duel se joue à deux, jusqu'à ce que l'une des deux personnes gagne. L'autre va s'asseoir. Si le nombre de personnes debout est impair au début d'un tour, l'une d'elles attend le tour suivant. Le jeu s'arrête quand une seule personne est debout. Combien de duels ont eu lieu en tout ?`, m: 'duel', ms: 'duels', sort: 'va s\'asseoir', e: 'assise', leg: 'vont s\'asseoir, une par duel'},
    {q: `${n} personnes s'inscrivent à un tournoi de jeu vidéo, en un contre un. À chaque partie, une personne gagne et l'autre est éliminée. Si le nombre de personnes est impair au début d'un tour, l'une d'elles passe au tour suivant sans jouer. Le tournoi se termine quand il reste une seule personne. Combien de parties ont été jouées en tout ?`, m: 'partie', ms: 'parties', sort: 'est éliminée', e: 'éliminée', leg: 'sont éliminées, une par partie'}
  ]);
  const un = S.m === 'partie' ? 'une' : 'un', a = nb(n - 1), t1 = matchs[0], t2 = matchs[1];
  return {
    q: S.q, a, choix: qcm(a, [nb(t1), nb(t1 + t2), nb(matchs.length)]),
    aide: [
      `Il y a ${n} personnes au départ et une seule à la fin.\nOn cherche le nombre total de ${S.ms}, du premier tour jusqu'à la finale.\nÀ chaque tour, on se met par deux. Si le nombre est impair, comme 5, on forme 2 paires et une personne attend.\nLe piège : s'arrêter après le premier tour. Il reste encore du monde, donc on continue à jouer.`,
      ['Exemple : Léo, Max, Zoé, Inès et Sami font un tournoi de baby-foot, un contre un. Quand on perd, on sort. Combien de matchs en tout ?\nTour 1 : Léo bat Max, Zoé bat Inès, Sami attend. Tour 2 : Sami bat Léo, Zoé attend. Finale : Zoé bat Sami.\nCela fait 2 + 1 + 1 = 4 matchs. Regarde le tableau : chaque match fait sortir une personne, une seule.\nTout le monde sort, sauf Zoé. Sur 5 personnes, 4 sortent, donc il y a 4 matchs.',
       tableau('Les quatre matchs du tournoi à cinq', [['Match', 'Gagne', 'Sort'], ['1', 'Léo', ['Max', 'ok']], ['2', 'Zoé', ['Inès', 'ok']], ['3', 'Sami', ['Léo', 'ok']], ['4', 'Zoé', ['Sami', 'ok']]])],
      [`Ne cherche pas qui joue contre qui. Regarde seulement qui perd.\nAprès 1 ${S.m}, 1 personne est ${S.e}. Après 2 ${S.ms}, 2 personnes sont ${S.e}s.\nCombien de personnes sont ${S.e}s après 10 ${S.ms} ?`,
       tableau(`Nombre de personnes ${S.e}s selon le nombre de ${S.ms}, à compléter`, [[maj(S.ms), '1', '2', '3', '10'], [maj(S.e) + 's', '1', '2', '3', '?']])],
      [`Il y a toujours autant de ${S.ms} que de personnes ${S.e}s.\nÀ la fin, sur les ${n} personnes, une seule a tout gagné. Toutes les autres sont ${S.e}s.\nCompte ces autres personnes : tu auras le nombre de ${S.ms}.`,
       jetons(`Une personne gagne tout, toutes les autres ${S.leg}`, [[1, 'gagne tout', 'a'], [n - 1, S.leg, 'b']])]
    ],
    expl: lignes(
      `À chaque ${S.m}, une personne ${S.sort}, et une seule.`,
      `À la fin, il en reste 1 sur ${n}. Donc ${n} − 1 = ${n - 1} personnes sont ${S.e}s.`,
      `Il a fallu ${un} ${S.m} pour chacune : ${n - 1} ${S.ms} en tout.`,
      `On peut vérifier tour par tour : ${matchs.join(' + ')} = ${n - 1}.`),
    erreurs: [
      [nb(t1), `C'est le premier tour seulement. Il reste alors ${restes[1]} personnes, et elles doivent encore jouer.`],
      [nb(t1 + t2), `Ce sont les deux premiers tours : ${t1} + ${t2} = ${t1 + t2}. Il reste encore ${restes[2]} personnes, donc on continue.`],
      [nb(matchs.length), `C'est le nombre de tours, pas le nombre de ${S.ms}. Le premier tour compte déjà ${t1} ${S.ms}.`]]
  };
}});
})();
