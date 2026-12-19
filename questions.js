/* Zone 4 — contenu pédagogique (4e, programme 2015/2020).
   Séparé de l'habillage : on peut changer l'univers sans toucher aux questions.
   Chaque générateur renvoie { q, choices[4], ok, hint, fig? } en HTML sûr (aucune donnée externe). */
(function () {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const nz = (a, b) => { let x = 0; while (x === 0) x = rnd(a, b); return x; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // nombres à la française
  function f(x) {
    let r = Math.round(x * 1000) / 1000;
    let s = String(Math.abs(r));
    let [ip, dp] = s.split('.');
    if (ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
    return (r < 0 ? '−' : '') + ip + (dp ? ',' + dp : '');
  }
  const p = x => (x < 0 ? '(' + f(x) + ')' : f(x));          // parenthèses pour un relatif négatif
  const red = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
  const fr = ([n, d]) => {
    [n, d] = red(n, d);
    const s = n < 0 ? '−' : '';
    return d === 1 ? s + Math.abs(n) : s + '<span class="fr"><i>' + Math.abs(n) + '</i><i>' + d + '</i></span>';
  };
  const pw = e => '10<sup>' + f(e) + '</sup>';
  // monôme / polynôme en x
  function poly(terms) { // [[coef, 'x²'|'x'|''], ...]
    let out = '';
    terms.filter(t => t[0] !== 0).forEach(([c, v], i) => {
      const neg = c < 0, a = Math.abs(c);
      const body = (v && a === 1 ? '' : f(a)) + v;
      out += i === 0 ? (neg ? '−' : '') + body : (neg ? ' − ' : ' + ') + body;
    });
    return out || '0';
  }

  // fabrique : complète avec des distracteurs distincts
  function mk(q, ans, dis, hint, fig, numAns) {
    const seen = new Set([ans]);
    const out = [];
    for (const d of dis) { if (out.length === 3) break; if (d != null && !seen.has(d)) { seen.add(d); out.push(d); } }
    let k = 1;
    while (out.length < 3 && numAns != null) { // secours numérique
      for (const c of [f(numAns + k), f(numAns - k)]) if (out.length < 3 && !seen.has(c)) { seen.add(c); out.push(c); }
      k++;
    }
    const choices = shuffle([ans, ...out]);
    return { q, choices, ok: choices.indexOf(ans), hint, fig, bad: out.length < 3 };
  }

  /* ---------- MATHS ---------- */
  const G = {};

  G.rel = () => {
    const t = rnd(0, 2);
    const hint = 'Le signe d’abord : deux signes identiques donnent +, deux signes différents donnent −. Puis la valeur.';
    if (t === 0) {
      const a = nz(-12, 12), b = nz(-9, 9), r = a * b;
      return mk(p(a) + ' × ' + p(b), f(r), [f(-r), f(a + b), f(r + b), f(-(a + b))], hint, null, r);
    }
    if (t === 1) {
      const b = nz(-9, 9), k = nz(-9, 9), a = b * k;
      return mk(p(a) + ' ÷ ' + p(b), f(k), [f(-k), f(a - b), f(k + 1), f(-k - 1)], hint, null, k);
    }
    const a = nz(-9, 9), b = nz(-6, 6), c = nz(-9, 9), r = a * b - c;
    return mk(p(a) + ' × ' + p(b) + ' − ' + p(c), f(r), [f(a * b + c), f(-r), f(a * (b - c)), f(-a * b - c)],
      'Priorité à la multiplication. Puis soustraire un nombre, c’est ajouter son opposé.', null, r);
  };

  G.frac = () => {
    const t = rnd(0, 2);
    const d1 = pick([2, 3, 4, 5, 6]);
    let n1 = nz(-7, 7), n2 = nz(-7, 7);
    if (n1 % d1 === 0) n1 += 1;
    if (t === 0) {
      const d2 = d1 * pick([1, 2, 3]), L = d2;
      const num = n1 * (L / d1) + n2;
      if (num === 0) return G.frac();
      const ans = fr([num, L]);
      return mk(fr([n1, d1]) + ' + ' + fr([n2, d2]), ans,
        [fr([n1 + n2, d1 + d2]), fr([n1 + n2, L]), fr([-num, L]), fr([num + 1, L]), fr([n1 * n2, d1 * d2])],
        'Même dénominateur d’abord, puis on ajoute les numérateurs. Les dénominateurs ne s’additionnent jamais.');
    }
    const d2 = pick([2, 3, 4, 5, 7]);
    if (n2 % d2 === 0) n2 += (n2 > 0 ? -1 : 1) || 1;
    if (n2 === 0) n2 = 1;
    if (t === 1) {
      const ans = fr([n1 * n2, d1 * d2]);
      return mk(fr([n1, d1]) + ' × ' + fr([n2, d2]), ans,
        [fr([n1 * d2, d1 * n2]), fr([-n1 * n2, d1 * d2]), fr([n1 + n2, d1 + d2]), fr([n1 * n2, d1 + d2])],
        'Numérateur × numérateur, dénominateur × dénominateur, puis on simplifie.');
    }
    const ans = fr([n1 * d2, d1 * n2]);
    return mk(fr([n1, d1]) + ' ÷ ' + fr([n2, d2]), ans,
      [fr([n1 * n2, d1 * d2]), fr([d1 * n2, n1 * d2]), fr([-n1 * d2, d1 * n2]), fr([n1 + d2, d1 + n2])],
      'Diviser par une fraction, c’est multiplier par son inverse.');
  };

  function sciDec(digits, e) { // "345", 4 -> 34 500
    const s = String(digits);
    if (e >= 0) {
      const ip = (s + '0'.repeat(Math.max(0, e + 1 - s.length))).slice(0, e + 1);
      const dp = s.slice(e + 1);
      return f(Number(ip + (dp ? '.' + dp : '')));
    }
    return '0,' + '0'.repeat(-e - 1) + s;
  }
  G.pow = () => {
    const t = rnd(0, 3);
    if (t === 0) {
      const a = rnd(-5, 7), b = rnd(-5, 6);
      return mk(pw(a) + ' × ' + pw(b), pw(a + b), [pw(a * b), pw(a - b), '100<sup>' + f(a + b) + '</sup>', pw(a + b + 1)],
        'Même base 10 : en multipliant, on additionne les exposants.');
    }
    if (t === 1) {
      const a = rnd(-4, 8), b = rnd(-4, 6);
      return mk(pw(a) + ' ÷ ' + pw(b), pw(a - b), [pw(a + b), pw(b - a), pw(a - b - 1), pw(a * b)],
        'En divisant, on soustrait les exposants : celui du haut moins celui du bas.');
    }
    if (t === 2) {
      const digits = pick([12, 25, 345, 47, 608, 72, 905, 18, 31]);
      const ds = String(digits), m = ds[0] + (ds.length > 1 ? ',' + ds.slice(1) : '');
      const e = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
      const sci = x => m + ' × ' + pw(x);
      const m10 = ds.slice(0, 2) + (ds.length > 2 ? ',' + ds.slice(2) : '');
      return mk('Notation scientifique de ' + sciDec(digits, e) + ' ?', sci(e),
        [sci(e + 1), sci(e - 1), m10 + ' × ' + pw(e - 1), sci(-e)],
        'Un seul chiffre non nul avant la virgule, puis on compte de combien de rangs la virgule a bougé.');
    }
    const a = rnd(2, 5), n = a <= 3 ? rnd(2, 4) : rnd(2, 3), neg = Math.random() < 0.6;
    const base = neg ? -a : a, r = Math.pow(base, n);
    return mk((neg ? '(−' + a + ')' : a) + '<sup>' + n + '</sup>', f(r), [f(-r), f(base * n), f(a * n), f(r + base)],
      'Un exposant pair rend le résultat positif, un exposant impair garde le signe.', null, r);
  };

  G.litt = () => {
    const t = rnd(0, 3);
    if (t === 0) {
      const k = nz(-5, 6), a = nz(-5, 6), b = nz(-9, 9);
      const kk = k < 0 ? '−' + Math.abs(k) : String(k);
      return mk('Développe : ' + kk + '(' + poly([[a, 'x'], [b, '']]) + ')', poly([[k * a, 'x'], [k * b, '']]),
        [poly([[k * a, 'x'], [b, '']]), poly([[a, 'x'], [k * b, '']]), poly([[k * a, 'x'], [-k * b, '']]), poly([[k + a, 'x'], [k + b, '']])],
        'k(a + b) = k × a + k × b : on distribue le facteur à chaque terme, avec son signe.');
    }
    if (t === 1) {
      const a = nz(-7, 8), b = nz(-9, 9), c = nz(-7, 8), d = nz(-9, 9);
      if (a + c === 0) return G.litt();
      return mk('Réduis : ' + poly([[a, 'x'], [b, ''], [c, 'x'], [d, '']]), poly([[a + c, 'x'], [b + d, '']]),
        [poly([[a + b + c + d, 'x']]), poly([[a + c, 'x'], [b - d, '']]), poly([[a - c, 'x'], [b + d, '']]), poly([[a * c, 'x'], [b + d, '']])],
        'On regroupe les termes en x entre eux, puis les nombres entre eux.');
    }
    if (t === 2) {
      const a = nz(-6, 6), b = nz(-6, 6);
      if (a + b === 0) return G.litt();
      const bin = c => '(' + poly([[1, 'x'], [c, '']]) + ')';
      return mk('Développe : ' + bin(a) + bin(b), poly([[1, 'x²'], [a + b, 'x'], [a * b, '']]),
        [poly([[1, 'x²'], [a * b, '']]), poly([[1, 'x²'], [a * b, 'x'], [a + b, '']]), poly([[2, 'x'], [a + b, '']]), poly([[1, 'x²'], [a + b, 'x'], [-a * b, '']])],
        'Double distributivité : chaque terme de la 1re parenthèse multiplie chaque terme de la 2e.');
    }
    const a = nz(-6, 6), b = nz(-9, 9), v = nz(-5, 5), r = a * v + b;
    return mk('Calcule ' + poly([[a, 'x'], [b, '']]) + ' pour x = ' + f(v), f(r), [f(a * v - b), f(-r), f(a + v + b), f(a * -v + b)],
      'On remplace x par sa valeur, entre parenthèses si elle est négative, puis priorité à la multiplication.', null, r);
  };

  G.eq = () => {
    const s = nz(-9, 9), a = pick([2, 3, 4, 5, 6, 7, -2, -3, -4, -5]), b = nz(-12, 12);
    if (Math.random() < 0.6) {
      const c = a * s + b;
      return mk('Résous : ' + poly([[a, 'x'], [b, '']]) + ' = ' + f(c), 'x = ' + f(s),
        ['x = ' + f(-s), 'x = ' + f(c - b), 'x = ' + f(s + 1), 'x = ' + f(c + b)].concat(Number.isInteger((c + b) / a) ? ['x = ' + f((c + b) / a)] : []),
        'Isole x : on retire ' + f(b) + ' des deux côtés, puis on divise par ' + f(a) + '.');
    }
    let c = pick([1, 2, 3, -1, -2]); if (c === a) c = a + 1;
    const d = (a - c) * s + b;
    return mk('Résous : ' + poly([[a, 'x'], [b, '']]) + ' = ' + poly([[c, 'x'], [d, '']]), 'x = ' + f(s),
      ['x = ' + f(-s), 'x = ' + f(s + 1), 'x = ' + f(s - 1), 'x = ' + f(s + 2)],
      'Les x d’un côté, les nombres de l’autre : ' + f(a - c) + 'x = ' + f(d - b) + '.');
  };

  G.pct = () => {
    const t = rnd(0, 3);
    if (t === 0) {
      const pc = pick([10, 20, 25, 30, 40, 50, 75, 5, 15]), N = pick([20, 40, 60, 80, 120, 200, 240, 360, 400]);
      const r = N * pc / 100;
      return mk(pc + ' % de ' + N, f(r), [f(N * pc / 10), f(N - r), f(r + pc), f(pc)],
        'Prendre p % de N, c’est calculer N × p ÷ 100.', null, r);
    }
    if (t === 1 || t === 3) {
      const up = t === 1, pc = pick([10, 20, 25, 30, 50]), N = pick([40, 60, 80, 120, 200, 300]);
      const r = N * (1 + (up ? 1 : -1) * pc / 100);
      return mk((up ? 'Un prix de ' + N + ' € augmente de ' : 'Un article à ' + N + ' € est soldé à −') + pc + ' %. Nouveau prix ?', f(r) + ' €',
        [f(N + (up ? 1 : -1) * pc) + ' €', f(N * pc / 100) + ' €', f(N * (1 + (up ? -1 : 1) * pc / 100)) + ' €', f(r + 10) + ' €'],
        'On calcule d’abord ' + pc + ' % de ' + N + ', puis on ' + (up ? 'l’ajoute.' : 'le retire.'));
    }
    const a = pick([2, 3, 4, 5]), unit = pick([3, 4, 6, 7, 12, 15]), c = pick([6, 8, 9, 10, 12]);
    if (c === a) return G.pct();
    const b = a * unit, r = unit * c;
    return mk(a + ' places de cinéma coûtent ' + b + ' €. Combien coûtent ' + c + ' places ?', f(r) + ' €',
      [f(b + c - a) + ' €', f(b * c) + ' €', f(r + unit) + ' €', f(b + c) + ' €'],
      'Passe par le prix d’une place (' + b + ' ÷ ' + a + '), ou utilise le produit en croix.');
  };

  function triFig(ab, ac, bc) {
    return '<svg viewBox="0 0 260 190" class="fig" role="img" aria-label="Triangle ABC rectangle en A">' +
      '<path d="M40 160 L40 30 L230 160 Z" fill="#172350" stroke="#3DE0FF" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 144 h16 v16" fill="none" stroke="#3DE0FF" stroke-width="2"/>' +
      '<g fill="#fff" font-family="Inter" font-weight="800" font-size="15"><text x="22" y="176">A</text><text x="22" y="30">B</text><text x="236" y="176">C</text></g>' +
      '<g fill="#FFD23F" font-family="Inter" font-weight="800" font-size="15"><text x="2" y="100">' + ab + '</text><text x="120" y="182">' + ac + '</text><text x="146" y="86">' + bc + '</text></g></svg>';
  }
  G.pyth = () => {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]]);
    const t = rnd(0, 2);
    if (t === 0) return mk('ABC est rectangle en A, AB = ' + a + ' cm et AC = ' + b + ' cm. Calcule BC.', c + ' cm',
      [(a + b) + ' cm', (c * c) + ' cm', f(Math.sqrt(b * b - a * a)) + ' cm', (c + 1) + ' cm'],
      'BC est l’hypoténuse : BC² = AB² + AC² = ' + (a * a) + ' + ' + (b * b) + '.', triFig(a + ' cm', b + ' cm', '?'));
    if (t === 1) return mk('ABC est rectangle en A, BC = ' + c + ' cm et AB = ' + a + ' cm. Calcule AC.', b + ' cm',
      [(c - a) + ' cm', f(Math.sqrt(c * c + a * a)) + ' cm', (b * b) + ' cm', (b + 1) + ' cm'],
      'AC² = BC² − AB² : on soustrait, car BC est le plus grand côté.', triFig(a + ' cm', '?', c + ' cm'));
    const right = Math.random() < 0.55;
    const cc = right ? c : c + 1;
    const vtx = pick(['A', 'B', 'C']);
    const others = ['A', 'B', 'C'].filter(v => v !== vtx);
    const hyp = others.join(''); // côté opposé au sommet
    const s1 = vtx + others[0], s2 = vtx + others[1];
    return mk('Un triangle a pour côtés ' + s1 + ' = ' + a + ' cm, ' + s2 + ' = ' + b + ' cm et ' + hyp + ' = ' + cc + ' cm. Est-il rectangle ?',
      right ? 'Oui, en ' + vtx : 'Non',
      [right ? 'Non' : 'Oui, en ' + vtx, 'Oui, en ' + others[0], 'Oui, en ' + others[1], 'On ne peut pas savoir'],
      'Compare le carré du plus grand côté (' + cc * cc + ') à la somme des deux autres carrés (' + (a * a + b * b) + '). L’angle droit est en face du plus grand côté.');
  };

  function thaFig(am, ab, bc, mn) {
    return '<svg viewBox="0 0 260 200" class="fig" role="img" aria-label="Triangle ABC avec M sur AB, N sur AC et MN parallèle à BC">' +
      '<path d="M130 20 L20 180 L240 180 Z" fill="#172350" stroke="#3DE0FF" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M86 84 L174 84" stroke="#FF5DA2" stroke-width="3"/>' +
      '<g fill="#fff" font-family="Inter" font-weight="800" font-size="15"><text x="124" y="16">A</text><text x="6" y="194">B</text><text x="242" y="194">C</text><text x="68" y="86">M</text><text x="180" y="86">N</text></g>' +
      '<g fill="#FFD23F" font-family="Inter" font-weight="800" font-size="13"><text x="66" y="52">AM ' + am + '</text><text x="4" y="140">AB ' + ab + '</text><text x="110" y="198">BC ' + bc + '</text><text x="108" y="104">MN ' + mn + '</text></g></svg>';
  }
  G.thales = () => {
    const [rn, rd] = pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]);
    const tt = rnd(1, 3), u = rnd(2, 4);
    const am = rn * tt, ab = rd * tt, bc = rd * u, mn = rn * u;
    return mk('(MN) // (BC), AM = ' + am + ' cm, AB = ' + ab + ' cm, BC = ' + bc + ' cm. Calcule MN.', f(mn) + ' cm',
      [f(Math.round(bc * ab / am * 10) / 10) + ' cm', f(bc - (ab - am)) + ' cm', f(Math.round(am * bc / (ab + am) * 10) / 10) + ' cm', f(mn + 1) + ' cm', f(mn + 2) + ' cm'],
      'Thalès : AM/AB = MN/BC, donc MN = BC × AM ÷ AB.', thaFig(am, ab, bc, '?'));
  };

  /* ---------- PHYSIQUE-CHIMIE ---------- */
  const bank = (list, hintDefault) => () => {
    const [q, ans, dis, hint] = pick(list);
    return mk(q, ans, dis, hint || hintDefault);
  };

  G.chem = bank([
    ['Une molécule d’eau H₂O contient…', '2 atomes d’hydrogène et 1 d’oxygène', ['1 atome d’hydrogène et 2 d’oxygène', '2 molécules d’hydrogène', '1 atome d’hydrogène et 1 d’oxygène'], 'Le chiffre en indice compte l’atome écrit juste avant lui.'],
    ['Formule du dioxyde de carbone ?', 'CO₂', ['CO', 'C₂O', 'O₂'], '« Di-oxyde » : deux atomes d’oxygène pour un atome de carbone.'],
    ['Pendant une transformation chimique, la masse totale…', 'se conserve', ['augmente', 'diminue', 'dépend du récipient'], 'Les atomes se réarrangent mais aucun ne disparaît : la masse se conserve.'],
    ['Combustion du carbone : C + O₂ → ?', 'CO₂', ['H₂O', 'CO + O', 'C₂O'], 'Le carbone brûle dans le dioxygène et forme du dioxyde de carbone.'],
    ['Pendant une transformation chimique, les atomes…', 'se réarrangent en nouvelles molécules', ['disparaissent', 'deviennent d’autres atomes', 'se multiplient'], 'Mêmes atomes avant et après, assemblés autrement.'],
    ['Les réactifs de la combustion du méthane sont…', 'le méthane et le dioxygène', ['le CO₂ et l’eau', 'le méthane et l’eau', 'le dioxygène et le CO₂'], 'Les réactifs sont consommés : le combustible et le comburant (le dioxygène).'],
    ['Quel test met en évidence le dioxyde de carbone ?', 'L’eau de chaux se trouble', ['Le sulfate de cuivre anhydre bleuit', 'Une détonation avec une allumette', 'Une bûchette se rallume'], 'Eau de chaux trouble = CO₂. Sulfate de cuivre bleu = eau.'],
    ['Le sulfate de cuivre anhydre bleuit en présence…', 'd’eau', ['de dioxyde de carbone', 'de dioxygène', 'de carbone'], 'C’est le test de l’eau.'],
    ['L’air est composé d’environ…', '78 % de diazote et 21 % de dioxygène', ['78 % de dioxygène et 21 % de diazote', '50 % de chaque', '78 % de CO₂ et 21 % de diazote'], 'Le diazote domine, le dioxygène fait environ un cinquième.'],
    ['Un atome est constitué…', 'd’un noyau et d’électrons', ['de molécules', 'uniquement d’électrons', 'de plusieurs noyaux'], 'Un noyau central, des électrons autour.'],
    ['Dans 2 H₂ + O₂ → 2 H₂O, combien d’atomes d’hydrogène à gauche ?', '4', ['2', '6', '8'], '2 molécules H₂, chacune avec 2 atomes : 2 × 2.'],
    ['Combien d’atomes au total dans une molécule de CO₂ ?', '3', ['2', '4', '1'], '1 carbone + 2 oxygènes.']
  ]);

  G.rho = () => {
    const [nom, r] = pick([['aluminium', 2.7], ['fer', 7.9], ['eau', 1], ['huile', 0.9], ['cuivre', 8.9]]);
    const V = pick([10, 20, 50, 100, 200]), m = Math.round(r * V * 10) / 10;
    return mk('Un échantillon de ' + nom + ' a une masse de ' + f(m) + ' g pour un volume de ' + V + ' cm³. Sa masse volumique ?', f(r) + ' g/cm³',
      [f(m * V) + ' g/cm³', f(Math.round(V / m * 100) / 100) + ' g/cm³', f(m - V) + ' g/cm³', f(r * 10) + ' g/cm³'],
      'ρ = m ÷ V : la masse divisée par le volume.');
  };

  G.elec = bank([
    ['Dans un circuit en série, l’intensité…', 'est la même partout', ['diminue après chaque lampe', 'est plus forte près de la borne +', 'dépend de l’ordre des dipôles'], 'Loi d’unicité de l’intensité en série.'],
    ['En dérivation, la tension aux bornes de chaque branche…', 'est la même', ['s’additionne', 'est nulle', 'est divisée par deux'], 'Loi d’unicité des tensions en dérivation.'],
    ['Un voltmètre se branche…', 'en dérivation', ['en série', 'à la place du générateur', 'n’importe comment'], 'Voltmètre en dérivation, ampèremètre en série.'],
    ['Un ampèremètre se branche…', 'en série', ['en dérivation', 'aux bornes du générateur seul', 'n’importe comment'], 'Le courant doit traverser l’ampèremètre : il est en série.'],
    ['L’unité de la résistance est…', 'l’ohm (Ω)', ['le volt (V)', 'l’ampère (A)', 'le watt (W)'], 'Résistance en ohms, tension en volts, intensité en ampères.'],
    ['La loi d’Ohm s’écrit…', 'U = R × I', ['I = R × U', 'R = U × I', 'U = R + I'], 'Tension = résistance × intensité.'],
    ['Dans un circuit en série, une lampe grille. Les autres…', 's’éteignent', ['brillent plus', 'restent allumées', 'brillent moins'], 'En série, une seule boucle : si elle est coupée, plus de courant.'],
    ['Dans un circuit en dérivation, une lampe grille. Les autres…', 'restent allumées', ['s’éteignent', 'clignotent', 'grillent aussi'], 'Chaque branche forme sa propre boucle avec le générateur.']
  ]);

  G.circ = () => {
    const t = rnd(0, 2);
    if (t === 0) {
      const U = pick([6, 9, 12, 24]), u1 = rnd(1, U - 1);
      return mk('Deux lampes en série sur un générateur de ' + U + ' V. La tension aux bornes de L1 est ' + u1 + ' V. Et aux bornes de L2 ?', f(U - u1) + ' V',
        [f(U) + ' V', f(u1) + ' V', f(U + u1) + ' V', f(U / 2) + ' V'],
        'En série, les tensions s’additionnent : U = U1 + U2.', null, U - u1);
    }
    if (t === 1) {
      const i1 = pick([0.1, 0.2, 0.15, 0.3, 0.25]), i2 = pick([0.2, 0.1, 0.35, 0.4]);
      return mk('En dérivation : I1 = ' + f(i1) + ' A et I2 = ' + f(i2) + ' A. Intensité dans la branche principale ?', f(i1 + i2) + ' A',
        [f(Math.abs(i1 - i2)) + ' A', f(i1) + ' A', f(i1 * i2) + ' A', f((i1 + i2) / 2) + ' A'],
        'Loi des nœuds : l’intensité de la branche principale est la somme des intensités des branches.');
    }
    const R = pick([10, 20, 50, 100, 150, 220]), I = pick([0.02, 0.05, 0.1, 0.2]), U = Math.round(R * I * 100) / 100;
    if (Math.random() < 0.5) return mk('Une résistance de ' + R + ' Ω est traversée par ' + f(I) + ' A. Tension à ses bornes ?', f(U) + ' V',
      [f(R / I) + ' V', f(Math.round(I / R * 10000) / 10000) + ' V', f(R + I) + ' V', f(U * 10) + ' V'], 'Loi d’Ohm : U = R × I.');
    return mk('Une tension de ' + f(U) + ' V aux bornes d’une résistance traversée par ' + f(I) + ' A. Valeur de R ?', f(R) + ' Ω',
      [f(Math.round(U * I * 1000) / 1000) + ' Ω', f(R * 10) + ' Ω', f(Math.round(I / U * 1000) / 1000) + ' Ω', f(R / 2) + ' Ω'], 'R = U ÷ I.');
  };

  G.wave = bank([
    ['Vitesse de la lumière dans le vide ?', 'environ 300 000 km/s', ['environ 300 km/s', 'environ 340 m/s', 'environ 3 000 km/h'], 'La lumière est de très loin ce qui va le plus vite.'],
    ['Le son se propage-t-il dans le vide ?', 'Non', ['Oui', 'Oui, mais lentement', 'Seulement s’il est fort'], 'Le son a besoin de matière (air, eau, solide) pour se propager.'],
    ['Vitesse du son dans l’air ?', 'environ 340 m/s', ['environ 300 000 km/s', 'environ 34 m/s', 'environ 3 400 m/s'], 'À retenir : 340 m/s dans l’air, beaucoup plus dans l’eau.'],
    ['Une année-lumière est…', 'une distance', ['une durée', 'une vitesse', 'une énergie'], 'C’est la distance parcourue par la lumière en un an.'],
    ['La lumière du Soleil met environ … pour arriver sur Terre.', '8 minutes', ['8 secondes', '8 heures', '1 an'], '150 millions de km ÷ 300 000 km/s ≈ 500 s.'],
    ['La fréquence d’un son se mesure en…', 'hertz (Hz)', ['décibels (dB)', 'mètres (m)', 'secondes (s)'], 'Hertz pour la fréquence, décibels pour le niveau sonore.'],
    ['Un son aigu a une fréquence…', 'élevée', ['faible', 'nulle', 'qui ne compte pas'], 'Plus la fréquence est haute, plus le son est aigu.'],
    ['Un mouvement rectiligne uniforme, c’est…', 'une trajectoire droite à vitesse constante', ['une trajectoire droite qui accélère', 'un cercle à vitesse constante', 'un objet immobile'], 'Rectiligne = en ligne droite. Uniforme = vitesse constante.'],
    ['On voit l’éclair avant d’entendre le tonnerre car…', 'la lumière va plus vite que le son', ['le son part après', 'l’œil est plus rapide que l’oreille', 'le tonnerre vient de plus loin'], 'Les deux partent en même temps, mais la lumière arrive presque instantanément.']
  ]);

  G.speed = () => {
    if (Math.random() < 0.6) {
      const v = pick([12, 15, 18, 20, 24, 30, 45, 60, 80, 90, 120]), t = pick([2, 3, 4]), d = v * t;
      const qui = v <= 24 ? 'Un cycliste' : v <= 60 ? 'Un scooter' : 'Une voiture';
      return mk(qui + ' parcourt ' + d + ' km en ' + t + ' h. Sa vitesse moyenne ?', v + ' km/h',
        [d * t + ' km/h', (d + t) + ' km/h', f(v / 2) + ' km/h', (d - t) + ' km/h'], 'v = d ÷ t.');
    }
    const ms = pick([5, 10, 15, 20, 25, 30]);
    return mk(ms + ' m/s, ça fait combien en km/h ?', f(ms * 3.6) + ' km/h',
      [f(Math.round(ms / 3.6 * 100) / 100) + ' km/h', f(ms * 60) + ' km/h', f(ms * 1000) + ' km/h', f(ms * 36) + ' km/h'],
      '1 m/s = 3 600 m par heure = 3,6 km/h : on multiplie par 3,6.');
  };

  /* ---------- SECONDE : MATHS ---------- */
  const rt = x => '√<span class="rad">' + x + '</span>';
  const bin = (c, sq) => '(' + poly([[1, 'x'], [c, '']]) + ')' + (sq ? '²' : '');

  G.rac = () => {
    const t = rnd(0, 2), k = rnd(2, 6), m = pick([2, 3, 5, 6, 7]);
    if (t === 0) return mk('Simplifie ' + rt(k * k * m), k + rt(m), [(k * k) + rt(m), m + rt(k), (k + 1) + rt(m), k + rt(m * 2)],
      'Cherche le plus grand carré parfait qui divise ' + (k * k * m) + ' : √(a² × b) = a√b.');
    if (t === 1) return mk(rt(m) + ' × ' + rt(m * k * k), f(m * k), [rt(m + m * k * k), f(m * k * m * k), k + rt(m), f(m + k)],
      '√a × √b = √(a × b), puis on reconnaît un carré parfait.', null, m * k);
    return mk('(' + k + rt(m) + ')²', f(k * k * m), [f(2 * k * m), f(k * k + m), f(k * m), f(k * k * m * m)],
      '(a√b)² = a² × b.', null, k * k * m);
  };

  G.puis2 = () => {
    const a = pick([2, 3, 5]), n = rnd(2, 5), m = rnd(2, 4), t = rnd(0, 2);
    const P = (b, e) => b + '<sup>' + f(e) + '</sup>';
    if (t === 0) return mk(P(a, n) + ' × ' + P(a, m), P(a, n + m), [P(a, n * m), P(a * a, n + m), P(a, n - m), P(a, n + m + 1)],
      'Même base : on additionne les exposants.');
    if (t === 1) return mk('(' + P(a, n) + ')' + '<sup>' + m + '</sup>', P(a, n * m), [P(a, n + m), P(a, Math.pow(n, m)), P(a * m, n), P(a, n * m + 1)],
      'Puissance d’une puissance : on multiplie les exposants.');
    const e = rnd(1, 3), v = Math.pow(a, e);
    return mk(P(a, -e), fr([1, v]), [f(-v), f(-a * e), fr([1, a * e]), fr([-1, v])],
      'Un exposant négatif donne l’inverse : a⁻ⁿ = 1 ÷ aⁿ.');
  };

  const iv = (lo, lc, hi, hc) => (lc ? '[' : ']') + lo + ' ; ' + hi + (hc ? ']' : '[');
  G.interv = () => {
    const a = nz(-6, 4), b = a + rnd(2, 8);
    if (Math.random() < 0.55) {
      const lc = Math.random() < 0.5, hc = Math.random() < 0.5;
      const txt = f(a) + (lc ? ' ≤ ' : ' < ') + 'x' + (hc ? ' ≤ ' : ' < ') + f(b);
      return mk('Quel intervalle correspond à ' + txt + ' ?', iv(f(a), lc, f(b), hc),
        [iv(f(a), !lc, f(b), hc), iv(f(a), lc, f(b), !hc), iv(f(a), !lc, f(b), !hc), iv(f(-b), lc, f(-a), hc)],
        'Crochet tourné vers le nombre s’il est compris (≤), tourné vers l’extérieur s’il est exclu (<).');
    }
    const c = nz(-5, 5), r = rnd(1, 6);
    return mk('|x − ' + p(c) + '| ≤ ' + r + ' équivaut à x ∈ …', iv(f(c - r), true, f(c + r), true),
      [iv(f(-r), true, f(r), true), iv(f(c - r), false, f(c + r), false), iv(f(-c - r), true, f(-c + r), true), iv(f(c), true, f(c + r), true)],
      '|x − c| ≤ r : x est à une distance au plus r de c, donc entre c − r et c + r.');
  };

  G.ident = () => {
    const a = rnd(1, 7), t = rnd(0, 4);
    if (t === 0) return mk('Développe ' + bin(a, true), poly([[1, 'x²'], [2 * a, 'x'], [a * a, '']]),
      [poly([[1, 'x²'], [a * a, '']]), poly([[1, 'x²'], [a, 'x'], [a * a, '']]), poly([[1, 'x²'], [2 * a, 'x'], [2 * a, '']]), poly([[1, 'x²'], [-2 * a, 'x'], [a * a, '']])],
      '(a + b)² = a² + 2ab + b² : ne pas oublier le double produit.');
    if (t === 1) return mk('Développe ' + bin(-a, true), poly([[1, 'x²'], [-2 * a, 'x'], [a * a, '']]),
      [poly([[1, 'x²'], [-a * a, '']]), poly([[1, 'x²'], [a * a, '']]), poly([[1, 'x²'], [2 * a, 'x'], [a * a, '']]), poly([[1, 'x²'], [-2 * a, 'x'], [-a * a, '']])],
      '(a − b)² = a² − 2ab + b² : le dernier terme est un carré, donc positif.');
    if (t === 2) return mk('Développe ' + bin(a) + bin(-a), poly([[1, 'x²'], [-a * a, '']]),
      [poly([[1, 'x²'], [a * a, '']]), poly([[1, 'x²'], [-2 * a, 'x'], [-a * a, '']]), poly([[1, 'x²'], [-2 * a, '']]), poly([[2, 'x'], [-a * a, '']])],
      '(a + b)(a − b) = a² − b².');
    if (t === 3) return mk('Factorise ' + poly([[1, 'x²'], [-a * a, '']]), bin(-a) + bin(a),
      [bin(-a, true), bin(a, true), bin(-a * a) + bin(a * a), 'x' + bin(-a * a)],
      'Reconnais a² − b² = (a − b)(a + b).');
    return mk('Factorise ' + poly([[1, 'x²'], [2 * a, 'x'], [a * a, '']]), bin(a, true),
      [bin(a) + bin(-a), bin(-a, true), bin(2 * a, true), 'x' + bin(2 * a)],
      'Reconnais a² + 2ab + b² = (a + b)².');
  };

  G.ineq = () => {
    const s = nz(-7, 7), a = pick([2, 3, 4, 5, -2, -3, -4, -5]), b = nz(-9, 9), c = a * s + b;
    const strict = Math.random() < 0.5, op = strict ? ' < ' : ' ≤ ';
    // a x + b op c  =>  x op' s
    const less = a > 0;
    const ans = less ? iv('−∞', false, f(s), !strict) : iv(f(s), !strict, '+∞', false);
    const wrongDir = less ? iv(f(s), !strict, '+∞', false) : iv('−∞', false, f(s), !strict);
    const wrongBr = less ? iv('−∞', false, f(s), strict) : iv(f(s), strict, '+∞', false);
    return mk('Résous ' + poly([[a, 'x'], [b, '']]) + op + f(c), ans,
      [wrongDir, wrongBr, less ? iv('−∞', false, f(-s), !strict) : iv(f(-s), !strict, '+∞', false), less ? iv(f(-s), !strict, '+∞', false) : iv('−∞', false, f(-s), !strict)],
      a < 0 ? 'Attention : on divise par un nombre négatif (' + f(a) + '), donc le sens de l’inégalité change.' : 'On isole x, et on divise par ' + f(a) + ', positif : le sens ne change pas.');
  };

  G.vect = () => {
    const xa = nz(-6, 6), ya = nz(-6, 6), t = rnd(0, 2);
    if (t === 2) {
      const k = rnd(1, 2), sx = pick([1, -1]), sy = pick([1, -1]), sw = Math.random() < 0.5;
      const dx = (sw ? 4 : 3) * k * sx, dy = (sw ? 3 : 4) * k * sy, d = 5 * k;
      return mk('A(' + f(xa) + ' ; ' + f(ya) + ') et B(' + f(xa + dx) + ' ; ' + f(ya + dy) + '). Calcule AB.', f(d),
        [f(Math.abs(dx) + Math.abs(dy)), f(d * d), f(Math.abs(dx - dy)), f(d + 1)],
        'AB = √((xB − xA)² + (yB − yA)²) = √(' + (dx * dx) + ' + ' + (dy * dy) + ').', null, d);
    }
    const xb = xa + nz(-6, 6) * (t === 1 ? 2 : 1), yb = ya + nz(-6, 6) * (t === 1 ? 2 : 1);
    const pt = 'A(' + f(xa) + ' ; ' + f(ya) + ') et B(' + f(xb) + ' ; ' + f(yb) + ')';
    const c = (x, y) => '(' + f(x) + ' ; ' + f(y) + ')';
    if (t === 0) return mk(pt + '. Coordonnées du vecteur AB ?', c(xb - xa, yb - ya),
      [c(xa - xb, ya - yb), c(xb + xa, yb + ya), c(yb - ya, xb - xa), c((xa + xb) / 2, (ya + yb) / 2)],
      'Vecteur AB : (xB − xA ; yB − yA), l’arrivée moins le départ.');
    return mk(pt + '. Coordonnées du milieu de [AB] ?', c((xa + xb) / 2, (ya + yb) / 2),
      [c(xb - xa, yb - ya), c((xb - xa) / 2, (yb - ya) / 2), c(xa + xb, ya + yb), c((ya + yb) / 2, (xa + xb) / 2)],
      'Milieu : la moyenne des abscisses et la moyenne des ordonnées.');
  };

  G.droite = () => {
    const m = nz(-4, 4), x1 = nz(-4, 4), y1 = nz(-6, 6), dx = pick([1, 2, 3]), x2 = x1 + dx, y2 = y1 + m * dx, pp = y1 - m * x1;
    const eq = (a, b) => 'y = ' + poly([[a, 'x'], [b, '']]);
    return mk('Équation de la droite passant par A(' + f(x1) + ' ; ' + f(y1) + ') et B(' + f(x2) + ' ; ' + f(y2) + ') ?', eq(m, pp),
      [eq(-m, pp), eq(m, -pp), eq(m, y1 + m * x1), eq(pp, m), eq(m, pp + 1)],
      'Pente m = (yB − yA) ÷ (xB − xA), puis p = yA − m × xA.');
  };

  G.evol = () => {
    if (Math.random() < 0.45) {
      const t = pick([5, 12, 15, 20, 30, 35, 40]), up = Math.random() < 0.5;
      const cm = up ? 1 + t / 100 : 1 - t / 100;
      return mk('Coefficient multiplicateur d’une ' + (up ? 'hausse' : 'baisse') + ' de ' + t + ' % ?', f(cm),
        [f(up ? 1 - t / 100 : 1 + t / 100), f(t / 100), f(t), f(up ? t / 100 : -t / 100)],
        (up ? 'Hausse' : 'Baisse') + ' de t % : on multiplie par 1 ' + (up ? '+' : '−') + ' t/100.');
    }
    const a = pick([10, 20, 25, 50]), b = pick([10, 20, 25, 50]), g = Math.round(((1 + a / 100) * (1 - b / 100) - 1) * 1000) / 10;
    const sg = x => (x > 0 ? '+' : '') + f(x) + ' %';
    return mk('Un prix augmente de ' + a + ' % puis baisse de ' + b + ' %. Évolution globale ?', sg(g),
      [sg(a - b), sg(-g), sg(Math.round((a - b) / 2 * 10) / 10), sg(g + 1)],
      'Les pourcentages ne s’additionnent pas : multiplie les coefficients (' + f(1 + a / 100) + ' × ' + f(1 - b / 100) + ').');
  };

  G.fct = () => {
    if (Math.random() < 0.6) {
      const a = nz(-3, 3), b = rnd(-5, 5), c = rnd(-6, 6), k = nz(-3, 3), r = a * k * k + b * k + c;
      return mk('f(x) = ' + poly([[a, 'x²'], [b, 'x'], [c, '']]) + '. Calcule f(' + f(k) + ').', f(r),
        [f(-a * k * k + b * k + c), f(a * 2 * k + b * k + c), f(r + 2 * b * k || r + 1), f(a * k + b * k + c)],
        'On remplace x par ' + p(k) + ' partout. Attention : (' + f(k) + ')² est positif.', null, r);
    }
    const a = pick([2, 3, 4, 5, -2, -3]), b = nz(-8, 8), s = nz(-6, 6), y = a * s + b;
    return mk('f(x) = ' + poly([[a, 'x'], [b, '']]) + '. Antécédent de ' + f(y) + ' ?', f(s),
      [f(a * y + b), f(-s), f(y - b), f(s + 1)],
      'On cherche x tel que f(x) = ' + f(y) + ' : on résout l’équation.', null, s);
  };

  G.proba = () => {
    if (Math.random() < 0.6) {
      const r = rnd(2, 7), v = rnd(1, 6), b = rnd(1, 5), n = r + v + b;
      const not = Math.random() < 0.4;
      return mk('Une urne contient ' + r + ' boules rouges, ' + v + (v > 1 ? ' vertes' : ' verte') + ' et ' + b + (b > 1 ? ' bleues' : ' bleue') + '. Probabilité de tirer une boule ' + (not ? 'qui n’est pas rouge' : 'rouge') + ' ?',
        fr([not ? n - r : r, n]), [fr([not ? r : n - r, n]), fr([not ? n - r : r, not ? r : n - r]), fr([1, n]), fr([not ? v + b : r, n - (not ? 0 : r) || 1]), fr([1, not ? 2 : 3]), fr([not ? n - r : r, n + 1])],
        'Probabilité = nombre de cas favorables ÷ nombre total de cas (ici ' + n + ').');
    }
    const vals = Array.from({ length: 5 }, () => rnd(6, 18)), sum = vals.reduce((a, b) => a + b, 0) ;
    const fix = sum % 5; vals[0] += 5 - fix === 5 ? 0 : 5 - fix;
    const m = vals.reduce((a, b) => a + b, 0) / 5;
    const sorted = [...vals].sort((a, b) => a - b);
    return mk('Moyenne des notes ' + vals.join(' ; ') + ' ?', f(m), [f(sorted[2]), f(m + 1), f((sorted[0] + sorted[4]) / 2), f(m - 1)],
      'Somme des valeurs ÷ nombre de valeurs.', null, m);
  };

  /* ---------- SECONDE : PHYSIQUE-CHIMIE ---------- */
  G.chem2 = bank([
    ['Configuration électronique de l’oxygène (Z = 8) ?', '1s² 2s² 2p⁴', ['1s² 2s⁶', '1s² 2s² 2p⁶', '1s² 2p⁶'], 'On remplit 1s (2), puis 2s (2), puis 2p avec le reste : 8 − 4 = 4.'],
    ['Nombre d’électrons de valence du carbone (Z = 6) ?', '4', ['6', '2', '8'], '1s² 2s² 2p² : la dernière couche (n = 2) contient 4 électrons.'],
    ['Ion monoatomique formé par le sodium (Z = 11) ?', 'Na⁺', ['Na⁻', 'Na²⁺', 'Na²⁻'], 'Il perd son unique électron de valence pour avoir la configuration du gaz noble le plus proche.'],
    ['Ion monoatomique formé par le chlore (Z = 17) ?', 'Cl⁻', ['Cl⁺', 'Cl²⁻', 'Cl³⁺'], '7 électrons de valence : il en gagne 1 pour en avoir 8.'],
    ['Deux isotopes d’un même élément ont le même…', 'nombre de protons', ['nombre de neutrons', 'nombre de masse', 'nombre de nucléons'], 'Même Z (protons), A différent (neutrons).'],
    ['Une mole contient…', '6,02 × 10²³ entités', ['6,02 × 10⁻²³ entités', '100 entités', '3,0 × 10⁸ entités'], 'La constante d’Avogadro : N_A ≈ 6,02 × 10²³ mol⁻¹.'],
    ['Ajuste : CH₄ + … O₂ → CO₂ + 2 H₂O', '2', ['1', '3', '4'], 'Compte les O à droite : 2 + 2 = 4 atomes, donc 2 O₂.'],
    ['Le réactif limitant est celui qui…', 'est entièrement consommé', ['est en excès', 'reste à la fin', 'n’intervient pas'], 'C’est lui qui arrête la transformation.'],
    ['Les gaz nobles sont dans…', 'la dernière colonne', ['la première colonne', 'la deuxième colonne', 'le bloc central'], 'Colonne 18 : couche externe complète.'],
    ['Une transformation nucléaire modifie…', 'les noyaux des atomes', ['seulement les électrons', 'seulement l’état physique', 'les molécules sans toucher aux atomes'], 'Fission, fusion, radioactivité : les noyaux changent.'],
    ['Dans de l’eau sucrée, le sucre est…', 'le soluté', ['le solvant', 'la solution', 'le précipité'], 'Le soluté est dissous dans le solvant (ici l’eau).'],
    ['Le schéma de Lewis de H₂O montre…', '2 doublets liants et 2 doublets non liants', ['1 doublet liant', '4 doublets liants', '2 doublets liants et aucun non liant'], 'L’oxygène fait 2 liaisons et garde 2 doublets non liants.']
  ]);

  G.mole = () => {
    if (Math.random() < 0.7) {
      const [nm, M] = pick([['d’eau H₂O', 18], ['de dioxyde de carbone CO₂', 44], ['de carbone C', 12], ['de dioxygène O₂', 32], ['de méthane CH₄', 16]]);
      const n = pick([0.5, 1, 2, 3, 0.25, 0.1]), m = Math.round(n * M * 100) / 100;
      return mk('Quantité de matière dans ' + f(m) + ' g ' + nm + ' (M = ' + M + ' g/mol) ?', f(n) + ' mol',
        [f(m * M) + ' mol', f(Math.round(M / m * 100) / 100) + ' mol', f(n * 10) + ' mol', f(m) + ' mol'],
        'n = m ÷ M.');
    }
    const n = pick([2, 3, 5, 0.5]), N = n * 6.02, e = 23 + Math.floor(Math.log10(N));
    const man = f(Math.round(N / Math.pow(10, Math.floor(Math.log10(N))) * 100) / 100);
    return mk('Combien d’entités dans ' + f(n) + ' mol ?', man + ' × ' + pw(e),
      [man + ' × ' + pw(-e), f(n) + ' × ' + pw(23), f(Math.round(6.02 / n * 100) / 100) + ' × ' + pw(23), man + ' × ' + pw(e + 1)],
      'N = n × N_A, avec N_A ≈ 6,02 × 10²³.');
  };

  G.conc = () => {
    if (Math.random() < 0.6) {
      const V = pick([100, 200, 250, 500]), C = pick([4, 5, 8, 10, 20, 40]), m = C * V / 1000;
      return mk('On dissout ' + f(m) + ' g de sel dans ' + V + ' mL de solution. Concentration en masse ?', f(C) + ' g/L',
        [f(Math.round(m / V * 1000) / 1000) + ' g/L', f(m * V) + ' g/L', f(m * V / 1000) + ' g/L', f(C * 10) + ' g/L'],
        'Cm = m ÷ V, avec V en litres : ' + V + ' mL = ' + f(V / 1000) + ' L.');
    }
    const Cm = pick([10, 20, 50, 100]), Vm = pick([5, 10, 20]), Vf = pick([50, 100, 200]), Cf = Cm * Vm / Vf;
    return mk('Dilution : on prélève ' + Vm + ' mL d’une solution à ' + Cm + ' g/L et on complète à ' + Vf + ' mL. Nouvelle concentration ?', f(Cf) + ' g/L',
      [f(Cm * Vf / Vm) + ' g/L', f(Cm) + ' g/L', f(Cm - Cf) + ' g/L', f(Cf * 10) + ' g/L'],
      'La masse de soluté se conserve : Cmère × Vmère = Cfille × Vfille.');
  };

  G.poids = () => {
    const m = pick([2, 5, 10, 50, 60, 70]), lune = Math.random() < 0.35, g = lune ? 1.6 : 9.8, P = Math.round(m * g * 10) / 10;
    return mk('Poids d’un objet de ' + m + ' kg ' + (lune ? 'sur la Lune (g = 1,6 N/kg)' : 'sur Terre (g = 9,8 N/kg)') + ' ?', f(P) + ' N',
      [f(m) + ' N', f(Math.round(m / g * 100) / 100) + ' N', f(P * 10) + ' N', f(Math.round(m * (lune ? 9.8 : 1.6) * 10) / 10) + ' N'],
      'P = m × g. La masse ne change pas, le poids dépend de l’astre.');
  };

  G.meca = bank([
    ['Principe d’inertie : un objet soumis à des forces qui se compensent…', 'est immobile ou en mouvement rectiligne uniforme', ['ralentit forcément', 'accélère', 'tourne en rond'], 'Forces qui se compensent : la vitesse ne change pas.'],
    ['Si on double la distance entre deux astres, la force gravitationnelle est…', 'divisée par 4', ['divisée par 2', 'multipliée par 2', 'inchangée'], 'F est proportionnelle à 1/d² : (1/2)² = 1/4.'],
    ['L’unité d’une force est…', 'le newton (N)', ['le kilogramme (kg)', 'le joule (J)', 'le watt (W)'], 'Force en newtons, masse en kilogrammes.'],
    ['Le vecteur vitesse d’un point est…', 'tangent à la trajectoire', ['perpendiculaire à la trajectoire', 'toujours vertical', 'dirigé vers le centre de la Terre'], 'Il indique la direction du mouvement à cet instant.'],
    ['Un passager assis dans un train qui roule est immobile…', 'dans le référentiel du train', ['dans le référentiel terrestre', 'dans tous les référentiels', 'dans aucun référentiel'], 'Le mouvement dépend du référentiel choisi.'],
    ['Le poids d’un objet est…', 'une force dirigée vers le centre de la Terre', ['sa quantité de matière', 'mesuré en kilogrammes', 'le même sur la Lune'], 'Poids (N) ≠ masse (kg).']
  ]);

  G.onde = () => {
    const T = pick([1, 2, 4, 5, 10, 20]), F = 1000 / T;
    return mk('Un son a une période de ' + T + ' ms. Sa fréquence ?', f(F) + ' Hz',
      [f(T * 1000) + ' Hz', f(Math.round(1 / T * 1000) / 1000) + ' Hz', f(T) + ' Hz', f(F * 10) + ' Hz'],
      'f = 1 ÷ T, avec T en secondes : ' + T + ' ms = ' + f(T / 1000) + ' s.');
  };
  G.ondeB = bank([
    ['Un son audible par l’humain a une fréquence entre…', '20 Hz et 20 kHz', ['2 Hz et 200 Hz', '200 kHz et 2 MHz', '0 et 20 Hz'], 'En dessous : infrasons. Au-dessus : ultrasons.'],
    ['En passant de l’air dans l’eau, un rayon lumineux…', 'se rapproche de la normale', ['s’écarte de la normale', 'ne change pas de direction', 'est totalement réfléchi'], 'L’eau est plus réfringente : n plus grand, angle plus petit.'],
    ['Loi de Snell-Descartes pour la réfraction :', 'n₁ × sin i₁ = n₂ × sin i₂', ['n₁ × i₁ = n₂ × i₂', 'sin i₁ = sin i₂', 'n₁ + i₁ = n₂ + i₂'], 'Avec les sinus des angles mesurés par rapport à la normale.'],
    ['Un prisme décompose la lumière blanche car…', 'l’indice dépend de la couleur', ['il colore la lumière', 'il absorbe le blanc', 'il réfléchit seulement le rouge'], 'Chaque radiation est déviée différemment : c’est la dispersion.'],
    ['Pour une lentille convergente, des rayons parallèles à l’axe…', 'passent par le foyer image', ['repartent parallèles', 'divergent', 'passent par le centre optique'], 'Le foyer image F’ est le point où ils convergent.'],
    ['Le son se propage plus vite…', 'dans l’eau que dans l’air', ['dans l’air que dans l’eau', 'dans le vide', 'de la même façon partout'], 'Environ 1 500 m/s dans l’eau contre 340 m/s dans l’air.']
  ]);

  G.elec2 = bank([
    ['La caractéristique U = f(I) d’un dipôle ohmique est…', 'une droite passant par l’origine', ['une parabole', 'une droite horizontale', 'une courbe qui ne passe pas par l’origine'], 'U = R × I : proportionnalité.'],
    ['Loi des mailles :', 'la somme des tensions dans une maille est nulle', ['les intensités s’additionnent', 'la tension est la même partout', 'U = R × I'], 'En comptant les tensions avec leur sens.'],
    ['Loi des nœuds :', 'la somme des intensités qui arrivent = celle qui repartent', ['la tension est nulle', 'les tensions s’additionnent', 'l’intensité diminue après chaque dipôle'], 'Rien ne se perd à un nœud.'],
    ['La résistance d’une thermistance varie avec…', 'la température', ['la lumière', 'le son', 'l’humidité'], 'Thermo = chaleur. Une photorésistance, elle, varie avec la lumière.'],
    ['Un capteur sert à…', 'convertir une grandeur physique en signal électrique', ['produire de l’énergie', 'stocker de l’électricité', 'protéger un circuit'], 'Exemples : thermistance, photorésistance.']
  ]);

  /* ---------- PROGRAMMES ---------- */
  const PLACES = [
    { id: 'arene', nom: 'L’Arène', col: '#FFD23F', x: 330, y: 315 },
    { id: 'labo', nom: 'Le Labo', col: '#3DE0FF', x: 215, y: 235 },
    { id: 'obs', nom: 'L’Observatoire', col: '#B57BFF', x: 335, y: 198 },
    { id: 'centrale', nom: 'La Centrale', col: '#FFB627', x: 462, y: 240 },
    { id: 'marche', nom: 'Le Marché', col: '#A8E05F', x: 205, y: 368 },
    { id: 'coffre', nom: 'Le Coffre-fort', col: '#FF5DA2', x: 330, y: 438 },
    { id: 'tour', nom: 'La Tour', col: '#FF8A3D', x: 460, y: 388 }
  ];
  const PROGS = {
    '4e': {
      nom: '4e',
      arene: ['Relatifs, fractions, puissances', ['rel', 'frac', 'pow']],
      labo: ['Atomes, molécules, transformations, masse volumique', ['chem', 'chem', 'rho']],
      obs: ['Lumière, son, vitesse', ['wave', 'wave', 'speed']],
      centrale: ['Circuits, tensions, intensités, loi d’Ohm', ['elec', 'circ']],
      marche: ['Proportionnalité, pourcentages', ['pct']],
      coffre: ['Calcul littéral, équations', ['litt', 'eq']],
      tour: ['Pythagore, Thalès', ['pyth', 'pyth', 'thales']]
    },
    '2nde': {
      nom: 'Seconde',
      arene: ['Puissances, racines carrées, intervalles', ['rac', 'puis2', 'interv']],
      labo: ['Atomes, ions, quantité de matière, solutions', ['chem2', 'chem2', 'mole', 'conc']],
      obs: ['Mouvements, forces, ondes et lumière', ['meca', 'poids', 'onde', 'ondeB']],
      centrale: ['Signaux électriques, lois des circuits', ['circ', 'elec2']],
      marche: ['Fonctions, évolutions, probabilités', ['fct', 'evol', 'proba']],
      coffre: ['Identités remarquables, inéquations', ['ident', 'ineq']],
      tour: ['Vecteurs, repère, équations de droites', ['vect', 'droite']]
    }
  };
  const lieux = cls => PLACES.map(pl => ({ ...pl, topics: PROGS[cls][pl.id][0], gens: PROGS[cls][pl.id][1] }));

  function gen(cls, lieuId) {
    const l = lieux(cls).find(x => x.id === lieuId) || lieux(cls)[0];
    let g, q, tries = 0;
    do { g = pick(l.gens); q = G[g](); } while (q.bad && ++tries < 30);
    q.gen = cls + ':' + g;
    return q;
  }

  window.Z4Q = { PLACES, PROGS, lieux, gen, G };
})();
