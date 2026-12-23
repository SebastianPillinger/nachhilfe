// Ableitungsregeln: Übungsaufgaben mit Reglern (DE und EN). Rechenwege bleiben über data-reveal (reveal.js) verdeckt.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  function $(id) { return document.getElementById(id); }
  function t(de, en) { return EN ? en : de; }
  function fmt(x) { return String(x).replace('-', '−').replace('.', EN ? '.' : ','); }
  function par(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  function sup(s) { return '<sup>' + s + '</sup>'; }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function span(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function U(s) { return span('ca', s); }
  function V(s) { return span('cb', s); }
  function row(s, why) { return '<div class="vrow">' + s + (why ? '<span class="why">' + why + '</span>' : '') + '</div>'; }
  function res(s) { return '<div class="vrow res"><b>f′(x) = ' + s + '</b></div>'; }
  function hint(s) { return '<p class="hint">' + s + '</p>'; }
  var TO = ' &nbsp;→&nbsp; ';

  // base hoch n; Hochzahl 1 wird nicht geschrieben
  function pw(base, n) { return n === 1 ? base : base + sup(fmt(n)); }
  // Summe aus [Zahl, Hochzahl], z. B. [[3, 2], [-1, 0]] -> 3x² − 1
  function poly(list) {
    var s = '';
    list.forEach(function (p) {
      var k = p[0], n = p[1], a = Math.abs(k);
      if (!k) return;
      var term = n === 0 ? fmt(a) : (a === 1 ? '' : fmt(a)) + pw('x', n);
      s += s ? (k < 0 ? ' − ' : ' + ') + term : (k < 0 ? '−' : '') + term;
    });
    return s || '0';
  }
  // Ableitung von x hoch n
  function dx(n) { return poly([[n, n - 1]]); }

  // Regler und Zahlenfeld koppeln, nur Werte im erlaubten Bereich (min, max, step des Reglers)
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
        var lo = +r.min, st = +r.step, n = Math.round((+r.max - lo) / st) + 1, v;
        do { v = lo + st * Math.floor(Math.random() * n); } while (v === 0);
        return v;
      });
    } while (now.join() === old.join());
    ranges.forEach(function (r, i) { r.value = now[i]; r.dispatchEvent(new Event('input', { bubbles: true })); });
  }
  // Aufgabe id mit Reglern; calc liefert [f(x), Rechenweg]
  function task(id, keys, calc, segKey) {
    if (!$(id + '-f')) return;
    var get = {};
    function draw() {
      var v = {};
      for (var k in get) v[k] = get[k]();
      var r = calc(v);
      $(id + '-f').innerHTML = '<span>f(x) = ' + r[0] + '</span>';
      $(id + '-out').innerHTML = r[1];
    }
    keys.forEach(function (k) { get[k] = knob(id + '-' + k, draw); });
    $(id + '-z').addEventListener('click', function () {
      shuffle(keys.map(function (k) { return $(id + '-' + k + '-r'); }));
    });
    if (segKey) get[segKey] = seg(id + '-' + segKey, draw);
    draw();
  }

  // 1 Potenzregel
  task('a1', ['n'], function (v) {
    var n = v.n, h = '';
    if (n === 1) h += row('x = x' + sup('1'));
    h += row(span('cn', fmt(n)) + ' · x' + sup(span('cn', fmt(n)) + ' − 1'), t('Hochzahl nach vorne, dann um 1 kleiner', 'exponent to the front, then one less'));
    if (n === 1) h += row('= 1 · x' + sup('0'), 'x' + sup('0') + ' = 1');
    h += res(dx(n));
    if (n === 0) h += hint(t('x' + sup('0') + ' ist immer 1, also eine Zahl ohne x. Darum ist die Ableitung 0.', 'x' + sup('0') + ' is always 1, a number without x. That is why the derivative is 0.'));
    if (n === 0.5) h += hint(t('Als Wurzel geschrieben: ', 'Written as a root: ') + 'f(x) = √x, f′(x) = ' + fr('1', '2√x'));
    if (n < 0) h += hint(t('Aufpassen: ', 'Careful: ') + fmt(n) + ' − 1 = ' + fmt(n - 1) + '. ' + t('Als Bruch geschrieben: ', 'Written as a fraction: ') + 'f(x) = ' + fr('1', pw('x', -n)) + ', f′(x) = −' + fr(fmt(-n), pw('x', 1 - n)));
    return [pw('x', n), h];
  });

  // 2 Summenregel (und Differenz)
  task('a2', ['n', 'm'], function (v) {
    var s = +v.s, op = s > 0 ? ' + ' : ' − ', u = pw('x', v.n), w = pw('x', v.m);
    var h = row(U('u = ' + u) + TO + U('u′ = ' + dx(v.n))) + row(V('v = ' + w) + TO + V('v′ = ' + dx(v.m)));
    h += row(U(dx(v.n)) + op + V(v.m < 0 ? '(' + dx(v.m) + ')' : dx(v.m)), t('zusammenhängen', 'join them'));
    // gleiche Hochzahl oder ein Teil 0: zusammenfassen, sonst bunt lassen; Minus vor v′ mit dem Rechenzeichen verrechnen
    if (v.n === v.m) h += res(poly([[v.n + s * v.m, v.n - 1]]));
    else if (!v.n || !v.m) h += res(poly([[v.n, v.n - 1], [s * v.m, v.m - 1]]));
    else h += res(U(dx(v.n)) + (s * v.m < 0 ? ' − ' : ' + ') + V(poly([[Math.abs(v.m), v.m - 1]])));
    var neg = Math.min(v.n, v.m);
    if (neg < 0) h += hint(t('Aufpassen bei negativer Hochzahl: ', 'Careful with a negative exponent: ') + fmt(neg) + ' − 1 = ' + fmt(neg - 1) + '.');
    if (!v.n || !v.m) h += hint(t('x' + sup('0') + ' = 1 ist eine Zahl ohne x, ihre Ableitung ist 0.', 'x' + sup('0') + ' = 1 is a number without x, its derivative is 0.'));
    return [U(u) + op + V(w), h];
  }, 's');

  // 3 Faktorregel
  task('a3', ['c', 'n'], function (v) {
    var c = v.c, n = v.n, u = pw('x', n);
    var h = row(U('u = ' + u) + TO + U('u′ = ' + dx(n))) + row(span('ck', fmt(c)) + ' · ' + U(dx(n)), fmt(c) + t(' bleibt stehen', ' stays'));
    h += res(poly([[c * n, n - 1]]));
    return [span('ck', fmt(c)) + ' · ' + U(u), h];
  });

  // 4 Konstantenregel
  task('a4', ['n', 'c'], function (v) {
    var h = row(pw('x', v.n) + TO + dx(v.n)) + row(span('ck', fmt(v.c)) + TO + span('ck', '0'), t('Zahl ohne x fällt weg', 'a number without x disappears'));
    h += res(dx(v.n));
    return [pw('x', v.n) + (v.c < 0 ? ' − ' : ' + ') + span('ck', fmt(Math.abs(v.c))), h];
  });

  // Regeln 1 bis 4 zusammen
  task('a5', ['a', 'b', 'c', 'd'], function (v) {
    var f = [[v.a, 3], [v.b, 2], [v.c, 1], [v.d, 0]], h = '';
    f.forEach(function (p) {
      if (p[0]) h += row(poly([p]) + TO + poly([[p[0] * p[1], p[1] - 1]]), p[1] > 1 ? par(p[0]) + ' · ' + p[1] + ' = ' + fmt(p[0] * p[1]) : '');
    });
    h += res(poly(f.map(function (p) { return [p[0] * p[1], p[1] - 1]; })));
    return [poly(f), h];
  });

  // 5 Produktregel: x^n · (ax + b)
  task('a6', ['n', 'a', 'b'], function (v) {
    var n = v.n, a = v.a, b = v.b, u = pw('x', n), w = poly([[a, 1], [b, 0]]), wk = b ? '(' + w + ')' : w;
    var h = row(U('u = ' + u) + TO + U('u′ = ' + dx(n))) + row(V('v = ' + w) + TO + V('v′ = ' + a));
    h += row(U(dx(n)) + ' · ' + V(wk) + ' + ' + U(u) + ' · ' + V(a), t('u′ · v + u · v′', 'u′ · v + u · v′'));
    h += row('= ' + poly([[n * a, n], [n * b, n - 1], [a, n]]), t('ausmultiplizieren', 'expand'));
    h += res(poly([[(n + 1) * a, n], [n * b, n - 1]]));
    return [U(u) + ' · ' + V(wk), h];
  });

  // 6 Quotientenregel: x^n / (x + c)
  task('a7', ['n', 'c'], function (v) {
    var n = v.n, c = v.c, u = pw('x', n), w = poly([[1, 1], [c, 0]]), wk = c ? '(' + w + ')' : w, den = wk + sup('2');
    var top = poly([[n - 1, n], [n * c, n - 1]]);
    var h = row(U('u = ' + u) + TO + U('u′ = ' + dx(n))) + row(V('v = ' + w) + TO + V('v′ = 1'));
    h += row(fr(U(dx(n)) + ' · ' + V(wk) + ' − ' + U(u) + ' · ' + V('1'), V(den)), t('einsetzen', 'put in'));
    h += row('= ' + fr(poly([[n, n], [n * c, n - 1], [-1, n]]), den), t('oben ausmultiplizieren', 'expand the top'));
    h += res(top === '0' ? '0' : fr(top, den));
    if (!c) h += hint(t('Hier wäre Kürzen schneller: ', 'Cancelling first would be quicker here: ') + 'f(x) = ' + (n === 1 ? '1' : pw('x', n - 1)) + ', f′(x) = ' + poly([[n - 1, n - 2]]) + '.');
    return [fr(U(u), V(w)), h];
  });

  // 7 Kettenregel: (ax + b)^n
  task('a8', ['n', 'a', 'b'], function (v) {
    var n = v.n, a = v.a, w = poly([[a, 1], [v.b, 0]]);
    function outer(e) { return U('(') + V(w) + U(')' + (e === 1 ? '' : sup(e))); }
    var plain = '(' + w + ')' + (n === 2 ? '' : sup(n - 1));
    var h = row(U('(…)' + sup(n)) + TO + U(n + ' · (…)' + (n === 2 ? '' : sup(n - 1))), t('außen', 'outside'));
    h += row(V(w) + TO + V(fmt(a)), t('innen', 'inside'));
    h += row(U(n + ' · ') + outer(n - 1) + ' · ' + V(par(a)), t('außen mal innen', 'outer times inner'));
    h += res(a ? fmt(n * a) + ' · ' + plain : '0');
    if (!a) h += hint(t('Ohne x in der Klammer ist f(x) nur eine Zahl. Darum ist die Ableitung 0.', 'Without x in the bracket f(x) is just a number. That is why the derivative is 0.'));
    return [outer(n), h];
  });

  // Besondere Funktionen: a · g(bx)
  task('a9', ['a', 'b'], function (v) {
    var a = v.a, b = v.b, g = v.s, inn = poly([[b, 1]]);
    // Funktion mit eingesetztem Inneren, bunt oder schwarz
    function fn(name, x, on) {
      var o = on ? U : String, i = on ? V : String;
      if (name === 'e') return o('e') + sup(i(x));
      if (name === '1/x') return on ? fr(U('1'), V(x)) : fr('1', x);
      return o(name + '(') + i(x) + o(')');
    }
    var d = { e: ['e', 1], ln: ['1/x', 1], sin: ['cos', 1], cos: ['sin', -1] }[g], minus = d[1] < 0 ? '−' : '';
    var h = row(U(fn(g, '…')) + TO + U(minus + fn(d[0], '…')), t('außen', 'outside'));
    h += row(V(inn) + TO + V(b), t('innen', 'inside'));
    var dout = fn(d[0], inn, true);
    h += row(fmt(a) + ' · ' + (minus ? '(' + U('−') + dout + ')' : dout) + ' · ' + V(b), t('Zahl davor bleibt stehen', 'the number in front stays'));
    var k = a * b * d[1], r;
    if (!a) r = '0';
    else if (g === 'ln') r = (a < 0 ? '−' : '') + fr(Math.abs(a), 'x');
    else r = (k === 1 ? '' : k === -1 ? '−' : fmt(k) + ' · ') + fn(d[0], inn);
    h += res(r);
    if (g === 'ln' && a && b > 1) h += hint(t('Die ' + b + ' kürzt sich weg.', 'The ' + b + ' cancels.'));
    if (g === 'ln') h += hint(t('ln gibt es nur für x > 0.', 'ln only exists for x > 0.'));
    return [fmt(a) + ' · ' + fn(g, inn, true), h];
  }, 's');
})();
