// Potenzregeln: Übungsaufgaben mit Reglern (DE und EN). Rechenwege bleiben über data-reveal (reveal.js) verdeckt.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  function $(id) { return document.getElementById(id); }
  function t(de, en) { return EN ? en : de; }
  function fmt(x) { return String(x).replace('-', '−'); }
  function big(x) { return fmt(x).replace(/\B(?=(\d{3})+$)/g, EN ? ',' : '.'); }
  function par(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  function sup(s) { return '<sup>' + s + '</sup>'; }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function root(n, s) { return '<span class="rt">' + (n === 2 ? '' : '<sup class="ri">' + n + '</sup>') + '<svg class="rw" viewBox="0 0 12 24" preserveAspectRatio="none" role="img" aria-label="√"><path d="M0 14L3 12L6.5 22.5L11.5 .9H12"/></svg><span class="rad">' + s + '</span></span>'; }
  function span(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  // Farben: Basis a blau, zweite Basis b grün, Hochzahl m orange, Hochzahl n lila
  function A(s) { return span('ca', s); }
  function B(s) { return span('ck', s); }
  function M(s) { return span('cb', s); }
  function N(s) { return span('cn', s); }
  function row(s, why) { return '<div class="vrow">' + s + (why ? '<span class="why">' + why + '</span>' : '') + '</div>'; }
  function res(s) { return '<div class="vrow res"><b>= ' + s + '</b></div>'; }
  function hint(s) { return '<p class="hint">' + s + '</p>'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function rep(s, n, sep) { return Array(n + 1).join('|' + s).split('|').slice(1).join(sep || ' · '); }
  // base hoch n; Hochzahl 1 wird nicht geschrieben
  function pw(base, n) { return n === 1 ? base : base + sup(fmt(n)); }

  // ---------- Regler ----------
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { if (n.value !== '' && isFinite(+n.value)) { r.value = n.value; cb(); } });
    n.addEventListener('change', function () { n.value = r.value; cb(); });
    return function () { return +r.value; };
  }
  function seg(id, cb) {
    var bs = Array.prototype.slice.call($(id).querySelectorAll('button')), val = bs[0].getAttribute('data-v');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        val = b.getAttribute('data-v');
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        cb();
      });
    });
    return function () { return val; };
  }
  // Alle Regler einer Aufgabe zufällig verschieben (ohne 0, nie dieselben Werte wie vorher).
  // Das input-Ereignis zeichnet neu und verdeckt die Lösung wieder (reveal.js).
  function shuffle(ranges) {
    var old = ranges.map(function (r) { return +r.value; }), now;
    do {
      now = ranges.map(function (r) {
        var lo = +r.min, v;
        do { v = lo + Math.floor(Math.random() * (+r.max - lo + 1)); } while (v === 0);
        return v;
      });
    } while (now.join() === old.join());
    ranges.forEach(function (r, i) { r.value = now[i]; r.dispatchEvent(new Event('input', { bubbles: true })); });
  }
  // Aufgabe id mit Reglern; calc liefert [Aufgabe, Rechenweg]
  function task(id, keys, calc, segKey) {
    if (!$(id + '-f')) return;
    var get = {};
    function draw() {
      var v = {};
      for (var k in get) v[k] = get[k]();
      var r = calc(v);
      $(id + '-f').innerHTML = '<span>' + r[0] + '</span>';
      $(id + '-out').innerHTML = r[1];
    }
    keys.forEach(function (k) { get[k] = knob(id + '-' + k, draw); });
    if (segKey) get[segKey] = seg(id + '-' + segKey, draw);
    $(id + '-z').addEventListener('click', function () {
      shuffle(keys.map(function (k) { return $(id + '-' + k + '-r'); }));
    });
    draw();
  }

  // Was ist eine Potenz?
  task('p1', ['a', 'n'], function (v) {
    var a = v.a, n = v.n, h = '';
    h += row(rep(A(a), n), N(n) + t('-mal die Basis ', n === 1 ? ' time the base ' : ' times the base ') + A(a));
    h += res(big(Math.pow(a, n)));
    if (n === 1) h += hint(t('Hochzahl 1 ändert nichts.', 'The exponent 1 changes nothing.'));
    else if (a * n !== Math.pow(a, n)) h += hint(t('Nicht verwechseln: ', 'Don’t mix it up: ') + a + ' · ' + n + ' = ' + a * n + t(' wäre falsch.', ' would be wrong.'));
    return [A(a) + sup(N(n)), h];
  });

  // Minus in der Basis
  task('p2', ['a', 'n'], function (v) {
    var a = v.a, n = v.n, w = Math.pow(a, n), h, even = n % 2 === 0;
    if (v.s === 'in') {
      h = row(rep('(−' + a + ')', n), n + t('-mal, das Minus ist immer dabei', n === 1 ? ' time, the minus comes along' : ' times, the minus comes along every time'));
      h += res(big(even ? w : -w));
      h += hint(even ? t('Hochzahl gerade: Ergebnis plus.', 'Even exponent: the result is plus.') : t('Hochzahl ungerade: Ergebnis minus.', 'Odd exponent: the result is minus.'));
      return [A('(−' + a + ')') + sup(N(n)), h];
    }
    h = row('−(' + rep(a, n) + ')', t('nur ' + a + ' wird hoch ' + n + ' gerechnet', 'only ' + a + ' is raised to the power ' + n));
    h += res(big(-w));
    h += hint(t('Ohne Klammer kommt das Minus erst zum Schluss dazu. Das Ergebnis ist immer minus.', 'Without brackets the minus is only added at the end. The result is always minus.'));
    return ['−' + A(a) + sup(N(n)), h];
  }, 's');

  // Regel 1: mal
  task('p3', ['m', 'n'], function (v) {
    var m = v.m, n = v.n, h = '';
    if (m + n <= 8) h += row('(' + rep('x', m) + ') · (' + rep('x', n) + ')', t('ausgeschrieben', 'written out'));
    h += row('= ' + A('x') + sup(M(m) + ' + ' + N(n)), t('Hochzahlen zusammenzählen', 'add the exponents'));
    h += res(pw('x', m + n));
    if (m === 1 || n === 1) h += hint(t('x allein ist x' + sup(1) + '.', 'x on its own is x' + sup(1) + '.'));
    return [A('x') + (m === 1 ? '' : sup(M(m))) + ' · ' + A('x') + (n === 1 ? '' : sup(N(n))), h];
  });

  // Regel 2: dividiert (Regler so begrenzt, dass die Hochzahl positiv bleibt)
  task('p4', ['m', 'n'], function (v) {
    var m = v.m, n = v.n;
    var h = row('= ' + A('x') + sup(M(m) + ' − ' + N(n)), t('Hochzahl oben minus Hochzahl unten', 'top exponent minus bottom exponent'));
    h += res(pw('x', m - n));
    h += hint(t(n + '-mal x kürzt sich oben und unten weg.', n + (n === 1 ? ' x cancels' : ' of the x cancel') + ' at the top and bottom.'));
    return [fr(A('x') + sup(M(m)), A('x') + (n === 1 ? '' : sup(N(n)))), h];
  });

  // Regel 3: Potenz hoch Zahl
  task('p5', ['m', 'n'], function (v) {
    var m = v.m, n = v.n, x = A('x') + sup(M(m)), h = '';
    if (n <= 4 && n > 1) h += row(rep(x, n), t('ausgeschrieben', 'written out'));
    h += row('= ' + A('x') + sup(M(m) + ' · ' + N(n)), t('Hochzahlen mal rechnen', 'multiply the exponents'));
    h += res(pw('x', m * n));
    return ['(' + x + ')' + sup(N(n)), h];
  });

  // Regel 4: Produkt hoch Zahl
  task('p6', ['c', 'n'], function (v) {
    var c = v.c, n = v.n, w = Math.pow(c, n);
    var h = row('= ' + A(par(c)) + sup(N(n)) + ' · ' + B('x') + sup(N(n)), t('jeden Teil hoch ' + n, 'each part to the power ' + n));
    h += res(w === 0 ? '0' : (w === 1 ? '' : w === -1 ? '−' : big(w)) + 'x' + sup(n));
    if (c < 0) h += hint(n % 2 ? t('Hochzahl ungerade: Das Minus bleibt.', 'Odd exponent: the minus stays.') : t('Hochzahl gerade: Das Minus fällt weg.', 'Even exponent: the minus disappears.'));
    return ['(' + A(c === 1 ? '1 · ' : c === -1 ? '−' : c === 0 ? '0 · ' : fmt(c)) + B('x') + ')' + sup(N(n)), h];
  });

  // Regel 5: Bruch hoch Zahl
  task('p7', ['a', 'b', 'n'], function (v) {
    var a = v.a, b = v.b, n = v.n, z = Math.pow(a, n), w = Math.pow(b, n), g = gcd(a, b);
    var h = row('= ' + fr(A(a) + sup(N(n)), B(b) + sup(N(n))), t('oben hoch ' + n + ' und unten hoch ' + n, 'top and bottom to the power ' + n));
    if (g === 1) h += res(fr(big(z), big(w)));
    else {
      var gg = gcd(z, w);
      h += row('= ' + fr(big(z), big(w)));
      h += res(w === gg ? big(z / gg) : fr(big(z / gg), big(w / gg)));
      h += hint(t('Schneller: zuerst ', 'Quicker: first cancel ') + fr(a, b) + t(' kürzen auf ', ' to ') + (b === g ? a / g : fr(a / g, b / g)) + '.');
    }
    return ['(' + fr(A(a), B(b)) + ')' + sup(N(n)), h];
  });

  // Regel 6: Hochzahl 0
  task('p8', ['c'], function (v) {
    var c = v.c, x0 = 'x' + sup(N(0));
    if (v.s === 'all') return ['(' + A(c) + 'x)' + sup(N(0)), res('1') + hint(t('Die ganze Klammer steht hoch 0, also auch die ' + c + '.', 'The whole bracket is to the power 0, including the ' + c + '.'))];
    if (v.s === 'plus') return [A(c) + ' + ' + x0, row('= ' + A(c) + ' + 1', 'x' + sup(0) + ' = 1') + res(c + 1)];
    return [A(c) + x0, row('= ' + A(c) + ' · 1', t('nur das x steht hoch 0', 'only the x is to the power 0')) + res(c)];
  }, 's');

  // Regel 7: negative Hochzahl
  task('p9', ['a', 'n'], function (v) {
    var a = v.a, n = -v.n, w = Math.pow(a, n);
    var h = row('= ' + fr('1', A(a) + (n === 1 ? '' : sup(N(n)))), t('1 durch die Potenz, Minus ist weg', '1 over the power, the minus is gone'));
    if (n > 1) h += res(fr('1', big(w)));
    if (a === 10) h += hint(t('Als Kommazahl: ', 'As a decimal: ') + (1 / w).toFixed(n).replace('.', EN ? '.' : ','));
    return [A(a) + sup(N(fmt(-n))), h];
  });

  // Regeln 1 bis 3 mit negativen Hochzahlen
  task('p10', ['m', 'n'], function (v) {
    var m = v.m, n = v.n, k, f, op, why, X = A('x'), xm = X + (m === 1 ? '' : sup(M(fmt(m)))), xn = X + (n === 1 ? '' : sup(N(fmt(n))));
    if (v.s === 'mal') { k = m + n; f = xm + ' · ' + xn; op = ' + '; why = t('mal: zusammenzählen', 'times: add'); }
    else if (v.s === 'div') { k = m - n; f = fr(xm, xn); op = ' − '; why = t('dividiert: abziehen', 'divide: subtract'); }
    else { k = m * n; f = '(' + xm + ')' + sup(N(fmt(n))); op = ' · '; why = t('hoch hoch: mal rechnen', 'power of a power: multiply'); }
    k = k || 0; // aus −0 wird 0
    var h = row('= ' + X + sup(M(fmt(m)) + op + N(par(n))), why);
    if (k === 0) h += row('= x' + sup(0)) + res('1');
    else if (k < 0) h += row('= x' + sup(fmt(k))) + res(fr('1', pw('x', -k)));
    else h += res(pw('x', k));
    return [f, h];
  }, 's');

  // Regel 8: Bruch als Hochzahl
  task('p11', ['m', 'n'], function (v) {
    var m = v.m, n = v.n, g = gcd(m, n), p = m / g, q = n / g, h = '';
    if (g > 1) h += row('= x' + sup(p + (q === 1 ? '' : '/' + q)), t('Hochzahl kürzen: ', 'simplify the exponent: ') + m + '/' + n + ' = ' + p + (q === 1 ? '' : '/' + q));
    h += res(q === 1 ? pw('x', p) : root(q, pw('x', p)));
    if (q > 1) h += hint(t('Unten steht ' + q + ': ', 'The bottom is ' + q + ': ') + (q === 2 ? t('Quadratwurzel.', 'square root.') : t(q + '. Wurzel.', (q === 3 ? '3rd' : q + 'th') + ' root.')));
    return [A('x') + sup(M(m) + '/' + N(n)), h];
  });

  // ---------- Gemischte Übungen ----------
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(l) { return l[ri(0, l.length - 1)]; }
  function nz(a, b) { var x; do { x = ri(a, b); } while (!x); return x; }
  var x = 'x', RULE = {
    mal: t('mal: Hochzahlen zusammenzählen', 'times: add the exponents'),
    div: t('dividiert: Hochzahlen abziehen', 'divide: subtract the exponents'),
    hoch: t('hoch hoch: Hochzahlen mal rechnen', 'power of a power: multiply the exponents'),
    teil: t('jeden Teil einzeln hoch rechnen', 'raise each part separately'),
    x1: t('x ist x' + sup(1), 'x is x' + sup(1))
  };
  // Endergebnis x^k, bei negativer Hochzahl als Bruch
  function fin(k) { return k === 0 ? row('= x' + sup(0)) + res('1') : k < 0 ? row('= x' + sup(fmt(k))) + res(fr('1', pw(x, -k))) : res(pw(x, k)); }
  var EASY = [
    function () { var a = ri(2, 9), b = ri(2, 9); return [pw(x, a) + ' · ' + pw(x, b), row('= x' + sup(a + ' + ' + b), RULE.mal) + fin(a + b)]; },
    function () { var a = ri(2, 9); return [x + ' · ' + pw(x, a), row('= x' + sup('1 + ' + a), RULE.x1) + fin(a + 1)]; },
    function () { var b = ri(2, 6), a = b + ri(1, 6); return [fr(pw(x, a), pw(x, b)), row('= x' + sup(a + ' − ' + b), RULE.div) + fin(a - b)]; },
    function () { var a = ri(2, 7), b = ri(2, 5); return ['(' + pw(x, a) + ')' + sup(b), row('= x' + sup(a + ' · ' + b), RULE.hoch) + fin(a * b)]; },
    function () { var c = ri(2, 5), n = ri(2, 3); return ['(' + c + 'x)' + sup(n), row('= ' + c + sup(n) + ' · x' + sup(n), RULE.teil) + res(Math.pow(c, n) + 'x' + sup(n))]; },
    function () { var c = ri(2, 6), n = ri(2, 3); return ['(' + fr(x, c) + ')' + sup(n), row('= ' + fr('x' + sup(n), c + sup(n)), RULE.teil) + res(fr('x' + sup(n), Math.pow(c, n)))]; },
    function () { var c = ri(2, 6), d = ri(2, 6), a = ri(2, 6), b = ri(2, 6); return [c + pw(x, a) + ' · ' + d + pw(x, b), row('= ' + c + ' · ' + d + ' · x' + sup(a + ' + ' + b), t('Zahlen mal, Hochzahlen plus', 'multiply the numbers, add the exponents')) + res(c * d + pw(x, a + b))]; },
    function () { var a = ri(2, 6), b = ri(2, 6), c = ri(2, a + b - 1); return [fr(pw(x, a) + ' · ' + pw(x, b), pw(x, c)), row('= ' + fr(pw(x, a + b), pw(x, c)), RULE.mal) + row('= x' + sup(a + b + ' − ' + c), RULE.div) + fin(a + b - c)]; }
  ];
  var HARD = [
    function () { var a = nz(-6, -1), b = nz(-6, 6); return [pw(x, a) + ' · ' + pw(x, b), row('= x' + sup(fmt(a) + ' + ' + par(b)), RULE.mal) + fin(a + b)]; },
    function () { var a = nz(-5, 5), b = nz(-6, -1); return [fr(pw(x, a), pw(x, b)), row('= x' + sup(fmt(a) + ' − ' + par(b)), RULE.div) + fin(a - b)]; },
    function () { var a = nz(-5, 5), b = a < 0 ? pick([-4, -3, -2, 2, 3]) : ri(-4, -2); return ['(' + pw(x, a) + ')' + sup(fmt(b)), row('= x' + sup(fmt(a) + ' · ' + par(b)), RULE.hoch) + fin(a * b)]; },
    function () { var c = pick([-3, -2, 2, 3, 4]), a = ri(2, 5), n = ri(2, 3), w = Math.pow(c, n); return ['(' + fmt(c) + pw(x, a) + ')' + sup(n), row('= ' + par(c) + sup(n) + ' · (' + pw(x, a) + ')' + sup(n), RULE.teil) + row('= ' + fmt(w) + ' · x' + sup(a + ' · ' + n), RULE.hoch) + res(fmt(w) + pw(x, a * n))]; },
    function () { var d = ri(2, 6), q = ri(2, 6), b = ri(2, 5), a = b + ri(1, 5); return [fr(d * q + pw(x, a), d + pw(x, b)), row('= ' + fr(d * q, d) + ' · x' + sup(a + ' − ' + b), t('Zahlen kürzen, Hochzahlen abziehen', 'cancel the numbers, subtract the exponents')) + res(q + pw(x, a - b))]; },
    function () { var a = ri(2, 5), b = ri(2, 5), n = ri(2, 4); return ['(' + fr(pw(x, a), pw('y', b)) + ')' + sup(n), row('= ' + fr('(' + pw(x, a) + ')' + sup(n), '(' + pw('y', b) + ')' + sup(n)), RULE.teil) + res(fr(pw(x, a * n), pw('y', b * n)))]; },
    function () { var a = ri(1, 4); return [root(2, x) + ' · ' + pw(x, a), row('= x' + sup('1/2') + ' · x' + sup(a), t('Wurzel als Hochzahl schreiben', 'write the root as an exponent')) + row('= x' + sup('1/2 + ' + a), RULE.mal) + res('x' + sup(2 * a + 1 + '/2'))]; },
    function () { var a = ri(2, 6), c = ri(2, 6), d = ri(2, 6); return [c + pw(x, a) + ' + ' + d + pw(x, a), row('= (' + c + ' + ' + d + ') · ' + pw(x, a), t('plus, nicht mal: nur die Zahlen davor zusammenzählen', 'plus, not times: only add the numbers in front')) + res(c + d + pw(x, a)) + hint(t('Die Hochzahl bleibt gleich.', 'The exponent stays the same.'))]; },
    function () { var a = ri(2, 6), b = a + ri(1, 3), f = pw(x, b) + ' + ' + pw(x, a); return [f, res(f) + hint(t('Das war eine Falle: Bei plus mit verschiedenen Hochzahlen kann man nichts zusammenfassen.', 'That was a trap: with plus and different exponents nothing can be combined.'))]; },
    function () { var a = ri(2, 6), b = ri(2, 6), f = pw(x, a) + ' · ' + pw('y', b); return [f, res(f) + hint(t('Das war eine Falle: x und y sind verschiedene Basen. Die Hochzahlen darfst du nicht zusammenzählen.', 'That was a trap: x and y are different bases. You must not add the exponents.'))]; }
  ];
  if ($('mix-f')) {
    var last = null;
    var mode = seg('mix-s', next);
    var next2 = $('mix-z');
    next2.addEventListener('click', function () {
      next();
      next2.dispatchEvent(new Event('input', { bubbles: true })); // Lösung wieder verdecken (reveal.js)
    });
    next();
  }
  function next() {
    var list = mode && mode() === 'hard' ? HARD : EASY, g;
    do { g = pick(list); } while (g === last);
    last = g;
    var r = g();
    $('mix-f').innerHTML = '<span>' + r[0] + '</span>';
    $('mix-out').innerHTML = r[1];
  }
})();
