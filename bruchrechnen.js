// Bruchrechnen: Zahl neben dem Bruch, gemischte Zahl, erweitern, plus, mal, durch (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var DEC = EN ? '.' : ',', DIV = EN ? '÷' : ':';
  function L(de, en) { return EN ? en : de; }
  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function n(x) { return String(x).replace('-', '−').replace('.', DEC); }
  function par(x) { return x < 0 ? '(' + n(x) + ')' : n(x); }
  function sp(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function fr(z, d) { return '<span class="fr"><span>' + z + '</span><span>' + d + '</span></span>'; }
  // Bruch mit Zahlen: Minus steht vor dem Bruchstrich
  function F(z, d) { return (z < 0 ? '−' : '') + fr(Math.abs(z), d); }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  // gekürzt: ganze Zahl oder Bruch
  function red(z, d) { var g = gcd(z, d); return d / g === 1 ? n(z / g) : F(z / g, d / g); }
  // gemischte Zahl, nur wenn mehr als ein Ganzes
  function mixed(z, d) {
    var g = gcd(z, d), a = Math.abs(z / g), b = d / g;
    if (b === 1 || a < b) return red(z, d);
    return (z < 0 ? '−' : '') + '<span class="mix">' + Math.floor(a / b) + fr(a % b, b) + '</span>';
  }
  // " = gekürzt = gemischt", soweit es etwas Neues ist
  function tail(z, d) {
    var g = gcd(z, d), s = '';
    if (g > 1 || d === 1) s += ' = ' + red(z, d);
    if (d / g > 1 && Math.abs(z) > d) s += ' = ' + mixed(z, d);
    return s;
  }
  function knob(id, cb) {
    var i = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { i.value = r.value; cb(); });
    i.addEventListener('input', function () { var v = parseInt(i.value, 10); if (isFinite(v)) r.value = v; cb(); });
    return {
      get: function () {
        var v = parseInt(i.value, 10);
        if (!isFinite(v)) v = parseInt(r.value, 10);
        return Math.max(+i.min, Math.min(+i.max, v));
      },
      // Obergrenze anpassen, z. B. Zähler höchstens so groß wie der Nenner
      max: function (m) { if (+i.max !== m) { var v = this.get(); i.max = r.max = m; if (v > m) i.value = r.value = m; } }
    };
  }
  function seg(id, cb) {
    var bs = $(id).querySelectorAll('button');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        cb();
      });
    });
    return function () { return $(id).querySelector('[aria-pressed="true"]').getAttribute('data-v'); };
  }
  function run(f) { f(); window.addEventListener('resize', f); }

  // ---------- Bilder ----------
  function start(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); return Math.round(Math.max(290, Math.min(640, svg.parentNode.clientWidth || 640))); }
  function label(svg, x, y, name, z, d, whole) {
    var t = el('text', { x: x, y: y, 'class': 'flab' }, svg, name);
    if (z != null) el('tspan', { dx: 7, 'class': 'pval' }, t, (whole ? whole + ' ' : '') + z + (d ? '/' + d : ''));
  }
  // Zeilen aus gleich großen Ganzen, jedes in d Stücke geteilt.
  // rows: [{ name, z, d, whole, cells: ['q1', 'q2', …] }], units = Anzahl der Ganzen nebeneinander
  function wholes(svg, rows, units) {
    var W = start(svg), gap = 8, u = Math.min(300, (W - 8 - gap * (units - 1)) / units), bh = 42, rh = 88;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (rows.length * rh));
    rows.forEach(function (r, i) {
      var y = i * rh + 32;
      label(svg, 4, y - 10, r.name, r.z, r.d, r.whole);
      for (var w = 0; w < units; w++) {
        var x = 4 + w * (u + gap);
        for (var c = 0; c < r.cut; c++) {
          el('rect', { x: x + c * u / r.cut, y: y, width: u / r.cut, height: bh, 'class': 'pc ' + (r.cells[w * r.cut + c] || 'q0') }, svg);
        }
        el('rect', { x: x, y: y, width: u, height: bh, 'class': 'whole' }, svg);
      }
    });
  }
  function fill(k, cls) { var a = []; for (var i = 0; i < k; i++) a.push(typeof cls === 'function' ? cls(i) : cls); return a; }
  // Rechteck mit cols Spalten und rws Zeilen: a Spalten blau, c Zeilen grün, gemeinsam violett
  function grid(svg, a, cols, c, rws) {
    var W = start(svg), w = Math.min(300, W - 96), h = Math.round(w * 0.72), x0 = (W - w) / 2, y0 = 26;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (h + y0 + 6));
    for (var j = 0; j < rws; j++) for (var i = 0; i < cols; i++) {
      el('rect', { x: x0 + i * w / cols, y: y0 + j * h / rws, width: w / cols, height: h / rws, 'class': 'pc ' + (i < a ? (j < c ? 'qx' : 'q1l') : (j < c ? 'q2l' : 'q0')) }, svg);
    }
    el('rect', { x: x0, y: y0, width: w, height: h, 'class': 'whole' }, svg);
    el('text', { x: x0 + a * w / cols / 2, y: y0 - 8, 'text-anchor': 'middle', 'class': 'glab z' }, svg, a + '/' + cols);
    el('text', { x: x0 - 8, y: y0 + c * h / rws / 2 + 5, 'text-anchor': 'end', 'class': 'glab s' }, svg, c + '/' + rws);
  }

  // ---------- Schritt 1: Was ist ein Bruch? ----------
  (function () {
    var a, b;
    function d() {
      var z = a.get(), q = b.get(), v = z / q, r = Math.round(v * 1000) / 1000;
      wholes($('b1-fig'), [{ name: L('Bruch:', 'Fraction:'), z: z, d: q, cut: q, cells: fill(z, 'q1') }], Math.max(2, Math.ceil(z / q)));
      $('b1-out').innerHTML =
        row(sp('nn', q) + L(' gleich große Stücke sind ein Ganzes.', ' equal pieces make one whole.')) +
        row(z === 1 ? L('Du hast ' + sp('zz', 1) + ' Stück.', 'You have ' + sp('zz', 1) + ' piece.') : L('Du hast ' + sp('zz', z) + ' Stücke.', 'You have ' + sp('zz', z) + ' pieces.')) +
        row(fr(sp('zz', z), sp('nn', q)) + ' = ' + z + ' ' + DIV + ' ' + q + (Math.abs(r - v) < 1e-9 ? ' = ' : ' ≈ ') + '<b>' + n(r) + '</b>', 'res') +
        row(z < q ? L('Weniger als ein Ganzes.', 'Less than one whole.') : z === q ? L('Genau ein Ganzes.', 'Exactly one whole.') : L('Mehr als ein Ganzes.', 'More than one whole.'), 'hint');
    }
    a = knob('b1-a', d); b = knob('b1-b', d); run(d);
  })();

  // ---------- Schritt 2: Zahl neben dem Bruch ----------
  (function () {
    var k, a, b;
    function d() {
      var q = b.get(); a.max(q);
      var m = k.get(), z = a.get(), one = [];
      for (var i = 0; i < m; i++) for (var c = 0; c < q; c++) one.push(c < z ? (i % 2 ? 'q1b' : 'q1') : 'q0');
      wholes($('b2-fig'), [
        { name: m + L('-mal', ' times'), z: z, d: q, cut: q, cells: one },
        { name: L('zusammengeschoben:', 'pushed together:'), z: m * z, d: q, cut: q, cells: fill(m * z, function (i) { return Math.floor(i / z) % 2 ? 'q1b' : 'q1'; }) }
      ], m);
      $('b2-out').innerHTML =
        row(sp('kk', m) + ' · ' + fr(sp('zz', z), q) + ' = ' + fr(sp('kk', m) + ' · ' + sp('zz', z), q) + ' = <b>' + fr(m * z, q) + '</b>') +
        (tail(m * z, q) ? row(fr(m * z, q) + tail(m * z, q)) : '') +
        row(L('Oben: ' + m + ' · ' + z + ' = ' + m * z + ' Stücke. Unten bleibt ' + q + ', denn die Stücke sind gleich groß geblieben.',
          'Top: ' + m + ' · ' + z + ' = ' + m * z + ' pieces. The bottom stays ' + q + ', because the pieces are still the same size.'), 'hint txt');
    }
    k = knob('b2-k', d); a = knob('b2-a', d); b = knob('b2-b', d); run(d);
  })();

  // ---------- Schritt 3: gemischte Zahl oder mal? ----------
  (function () {
    var k, a, b;
    function d() {
      var q = b.get(); a.max(q - 1);
      var m = k.get(), z = a.get(), p = m * q + z;
      wholes($('b3-fig'), [
        { name: L('ohne Malpunkt (plus):', 'no dot (plus):'), z: z, d: q, whole: m, cut: q, cells: fill(p, function (i) { return i < m * q ? 'qk' : 'q1'; }) },
        { name: L('mit Malpunkt:', 'with a dot (times):'), z: m * z, d: q, cut: q, cells: fill(m * z, 'q1') }
      ], m + 1);
      $('b3-out').innerHTML =
        row('<span class="mix">' + sp('kk', m) + fr(z, q) + '</span> = ' + sp('kk', m) + ' + ' + fr(z, q) + ' = ' + fr(sp('kk', m) + ' · ' + q + ' + ' + z, q) + ' = <b>' + fr(p, q) + '</b>') +
        '<div class="res">' + row(sp('kk', m) + ' · ' + fr(z, q) + ' = ' + fr(sp('kk', m) + ' · ' + z, q) + ' = <b>' + fr(m * z, q) + '</b>') + '</div>';
    }
    k = knob('b3-k', d); a = knob('b3-a', d); b = knob('b3-b', d); run(d);
  })();

  // ---------- Schritt 4: erweitern und kürzen ----------
  (function () {
    var a, b, k;
    function d() {
      var q = b.get(); a.max(q);
      var z = a.get(), m = k.get();
      wholes($('b4-fig'), [
        { name: L('grobe Stücke:', 'big pieces:'), z: z, d: q, cut: q, cells: fill(z, 'q1') },
        { name: L('feine Stücke:', 'small pieces:'), z: z * m, d: q * m, cut: q * m, cells: fill(z * m, 'q1') }
      ], 1);
      $('b4-out').innerHTML =
        row(L('Erweitern: ', 'Expand: ') + fr(z, q) + ' = ' + fr(z + ' · ' + sp('kk', m), q + ' · ' + sp('kk', m)) + ' = <b>' + fr(z * m, q * m) + '</b>') +
        row(L('Kürzen: ', 'Simplify: ') + fr(z * m, q * m) + ' = ' + fr(z * m + ' ' + DIV + ' ' + sp('kk', m), q * m + ' ' + DIV + ' ' + sp('kk', m)) + ' = <b>' + fr(z, q) + '</b>');
    }
    a = knob('b4-a', d); b = knob('b4-b', d); k = knob('b4-k', d); run(d);
  })();

  // ---------- Schritt 5: plus und minus ----------
  (function () {
    var a, b, c, e, op;
    function d() {
      var q = b.get(), s = e.get(); a.max(q); c.max(s);
      var z = a.get(), y = c.get(), h = lcm(q, s), Z = z * h / q, Y = y * h / s, plus = op() === 'p', r = plus ? Z + Y : Z - Y;
      var cells = plus ? fill(Z, 'q1').concat(fill(Y, 'q2')) : r >= 0 ? fill(r, 'q1').concat(fill(Y, 'qg')) : fill(Y, 'qg');
      function nm(z0, q0) { return q0 === h ? '' : z0 + '/' + q0 + ' ='; }
      wholes($('b5-fig'), [
        { name: L('1. Bruch: ', '1st fraction: ') + nm(z, q), z: Z, d: h, cut: h, cells: fill(Z, 'q1') },
        { name: L('2. Bruch: ', '2nd fraction: ') + nm(y, s), z: Y, d: h, cut: h, cells: fill(Y, 'q2') },
        { name: plus ? L('zusammen:', 'together:') : L('es bleibt:', 'left over:'), z: n(r), d: h, cut: h, cells: cells }
      ], 2);
      var o = plus ? ' + ' : ' − ', t = '';
      if (q !== s) {
        t += row(L('Gemeinsamer Nenner: ', 'Common denominator: ') + '<b>' + h + '</b>');
        if (q !== h) t += row(fr(z, q) + ' = ' + fr(z + ' · ' + h / q, q + ' · ' + h / q) + ' = ' + fr(Z, h));
        if (s !== h) t += row(fr(y, s) + ' = ' + fr(y + ' · ' + h / s, s + ' · ' + h / s) + ' = ' + fr(Y, h));
      } else t += row(L('Der Nenner ist schon gleich.', 'The denominators are already the same.'));
      t += row(fr(Z, h) + o + fr(Y, h) + ' = ' + fr(Z + o + Y, h) + ' = <b>' + F(r, h) + '</b>' + tail(r, h), 'res');
      $('b5-out').innerHTML = t;
    }
    a = knob('b5-a', d); b = knob('b5-b', d); c = knob('b5-c', d); e = knob('b5-d', d); op = seg('b5-op', d); run(d);
  })();

  // ---------- Schritt 6: Bruch mal Bruch ----------
  (function () {
    var a, b, c, e;
    function d() {
      var q = b.get(), s = e.get(); a.max(q); c.max(s);
      var z = a.get(), y = c.get();
      grid($('b6-fig'), z, q, y, s);
      $('b6-out').innerHTML =
        row(fr(sp('zz', z), sp('zz', q)) + ' · ' + fr(sp('ss', y), sp('ss', s)) + ' = ' + fr(z + ' · ' + y, q + ' · ' + s) + ' = <b class="kk">' + fr(z * y, q * s) + '</b>' + tail(z * y, q * s)) +
        row(L('Violett sind ' + z * y + ' von ' + q * s + ' Feldern.', z * y + ' of ' + q * s + ' boxes are purple.'), 'hint txt');
    }
    a = knob('b6-a', d); b = knob('b6-b', d); c = knob('b6-c', d); e = knob('b6-d', d); run(d);
  })();

  // ---------- Schritt 7: Bruch durch Zahl ----------
  (function () {
    var a, b, k;
    function d() {
      var q = b.get(); a.max(q);
      var z = a.get(), m = k.get();
      grid($('b7-fig'), z, q, 1, m);
      $('b7-out').innerHTML =
        row(fr(z, sp('nn', q)) + ' ' + DIV + ' ' + sp('kk', m) + ' = ' + fr(z, sp('nn', q) + ' · ' + sp('kk', m)) + ' = <b>' + fr(z, q * m) + '</b>' + tail(z, q * m)) +
        row(L('Jeder bekommt den violetten Teil: ' + z + ' von ' + q * m + ' Feldern.', 'Everyone gets the purple part: ' + z + ' of ' + q * m + ' boxes.'), 'hint txt');
    }
    a = knob('b7-a', d); b = knob('b7-b', d); k = knob('b7-k', d); run(d);
  })();

  // ---------- Schritt 8: durch einen Bruch ----------
  (function () {
    var a, b, c, e;
    // Wie oft passt y/s in z/q? Zweite Zeile: Stücke der Länge y/s nebeneinander
    function fit(svg, z, q, y, s) {
      var W = start(svg), u = W - 8, bh = 42, v = z / q, st = y / s, full = Math.floor(v / st + 1e-9), i;
      svg.setAttribute('viewBox', '0 0 ' + W + ' 176');
      label(svg, 4, 22, L('Das hast du:', 'This is what you have:'), z, q);
      for (i = 0; i < q; i++) el('rect', { x: 4 + i * u / q, y: 32, width: u / q, height: bh, 'class': 'pc ' + (i < z ? 'q1' : 'q0') }, svg);
      el('rect', { x: 4, y: 32, width: u, height: bh, 'class': 'whole' }, svg);
      label(svg, 4, 110, L('So oft passt es hinein:', 'This is how often it fits:'), y, s);
      el('rect', { x: 4, y: 120, width: u, height: bh, 'class': 'pc q0' }, svg);
      for (i = 0; i < full; i++) {
        el('rect', { x: 4 + i * st * u, y: 120, width: st * u, height: bh, 'class': 'pc ' + (i % 2 ? 'q2b' : 'q2') }, svg);
        if (st * u > 16) el('text', { x: 4 + (i + 0.5) * st * u, y: 147, 'text-anchor': 'middle', 'class': 'cnt' }, svg, i + 1);
      }
      var rest = v - full * st;
      if (rest > 1e-9) el('rect', { x: 4 + full * st * u, y: 120, width: rest * u, height: bh, 'class': 'pc q2l' }, svg);
      if (rest > 1e-9) el('rect', { x: 4 + full * st * u, y: 120, width: Math.min(st, 1 - full * st) * u, height: bh, 'class': 'need' }, svg);
      el('rect', { x: 4, y: 120, width: u, height: bh, 'class': 'whole' }, svg);
      el('line', { x1: 4 + v * u, y1: 28, x2: 4 + v * u, y2: 168, 'class': 'line100' }, svg);
    }
    function d() {
      var q = b.get(), s = e.get(); a.max(q); c.max(s);
      var z = a.get(), y = c.get();
      fit($('b8-fig'), z, q, y, s);
      $('b8-out').innerHTML =
        row(L('Kehrwert von ', 'Reciprocal of ') + fr(y, s) + L(': ', ': ') + fr(sp('ss', s), sp('ss', y))) +
        row(fr(z, q) + ' ' + DIV + ' ' + fr(y, s) + ' = ' + fr(z, q) + ' · ' + fr(sp('ss', s), sp('ss', y)) + ' = <b>' + fr(z * s, q * y) + '</b>' + tail(z * s, q * y)) +
        row(fr(y, s) + L(' passt also ' + mixed(z * s, q * y) + '-mal hinein.', ' fits in ' + mixed(z * s, q * y) + ' times.'), 'hint');
    }
    a = knob('b8-a', d); b = knob('b8-b', d); c = knob('b8-c', d); e = knob('b8-d', d); run(d);
  })();

  // ---------- Schritt 9: Bruchstrich ist wie eine Klammer ----------
  (function () {
    var k, x;
    function d() {
      var m = k.get(), v = x.get(), K = m === -1 ? '−' : n(m) + ' · ', kx = m === 1 ? 'x' : m === -1 ? '−x' : n(m) + 'x';
      var c = 3 * m, right = m * (v + 3), wrong = m * v + 3;
      if (m === 0) { K = '0 · '; }
      var good = fr((m === 0 ? '0' : kx + (c < 0 ? ' − ' : ' + ') + Math.abs(c)), 5), bad = fr((m === 0 ? '3' : kx + ' + 3'), 5);
      $('b9-out').innerHTML =
        row(sp('kk', K) + fr('x + 3', 5) + ' = ' + fr(sp('kk', K) + '(x + 3)', 5) + ' = <b>' + good + '</b>') +
        '<div class="res">' + row(L('Probe mit x = ', 'Check with x = ') + n(v) + ':') +
        row(sp('kk', K) + fr(n(v) + ' + 3', 5) + ' = <b>' + F(right, 5) + '</b>') +
        row(good + ' = ' + F(right, 5) + ' <b class="gg">✓</b>') +
        (m === 1 ? '' : row(L('Klammer vergessen: ', 'Bracket forgotten: ') + bad + ' = ' + F(wrong, 5) + ' <b class="rr">✗</b>')) + '</div>';
    }
    k = knob('b9-k', d); x = knob('b9-x', d); d();
  })();

  // ---------- Übung ----------
  (function () {
    var box = $('pq-opts'), fb = $('pq-fb'), q, done, right = 0, all = 0, last = '', X = 1.3719;
    function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function N(z, d) { return { h: d === 1 ? n(z) : F(z, d), v: z / d }; }
    // Bruch mit x: (p·x + c)/d
    function T(p, c, d) {
      var s = p === 0 ? '' : p === 1 ? 'x' : p === -1 ? '−x' : n(p) + 'x';
      if (c) s += (s ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + Math.abs(c);
      return { h: d === 1 ? s : fr(s, d), v: (p * X + c) / d };
    }
    function redFr() { var b, a; do { b = ri(3, 9); a = ri(1, b - 1); } while (gcd(a, b) > 1); return [a, b]; }
    function make(hard) {
      var f = redFr(), a = f[0], b = f[1], g = redFr(), c = g[0], e = g[1], k = ri(2, 6), t = ri(2, 7);
      var easy = [
        function () { return { t: k + ' · ' + fr(a, b), a: N(k * a, b), w: [N(k * a, k * b), N(a, k * b), N(k * b + a, b), N(k + a, b)], e: L('Die ' + k + ' gehört nach oben: ', 'The ' + k + ' belongs on top: ') + fr(k + ' · ' + a, b) }; },
        function () { return { t: '<span class="mix">' + k + fr(a, b) + '</span>', a: N(k * b + a, b), w: [N(k * a, b), N(k + a, b), N(k * a + b, b), N(k * b, a)], e: L('Gemischte Zahl, also plus: ', 'Mixed number, so plus: ') + fr(k + ' · ' + b + ' + ' + a, b) }; },
        function () { return { t: fr(a, b) + ' · x', a: T(a, 0, b), w: [{ h: fr(a, b + 'x'), v: a / (b * X) }, T(1, a, b), { h: fr(a + 'x', b + 'x'), v: a / b }, T(b, 0, a)], e: L('Das x gehört nach oben, der Nenner bleibt.', 'The x belongs on top, the denominator stays.') }; },
        function () { var y = ri(1, b); return { t: fr(a, b) + ' + ' + fr(y, b), a: N(a + y, b), w: [N(a + y, 2 * b), N(a * y, b), N(a + y, b * b), N(a + y + 1, b)], e: L('Gleicher Nenner: nur die Zähler zusammenzählen.', 'Same denominator: just add the numerators.') }; },
        function () { return { t: fr(a, b) + ' · ' + fr(c, e), a: N(a * c, b * e), w: [N(a * e, b * c), N(a + c, b + e), N(a * c, b + e), N(a + c, b * e)], e: L('Oben mal oben, unten mal unten.', 'Top times top, bottom times bottom.') }; }
      ];
      var tough = [
        function () { return { t: fr(a, b) + ' ' + DIV + ' ' + k, a: N(a, b * k), w: [N(a * k, b), N(a * k, b * k), N(b * k, a), N(a, b + k)], e: L('Durch eine Zahl: Sie kommt nach unten. ', 'Divided by a number: it goes to the bottom. ') + fr(a, b + ' · ' + k) }; },
        function () { return { t: fr(a, b) + ' ' + DIV + ' ' + fr(c, e), a: N(a * e, b * c), w: [N(a * c, b * e), N(b * c, a * e), N(b * e, a * c), N(a + e, b + c)], e: L('Mit dem Kehrwert malnehmen: ', 'Multiply by the reciprocal: ') + fr(a, b) + ' · ' + fr(e, c) }; },
        function () { return { t: k + ' ' + DIV + ' ' + fr(a, b), a: N(k * b, a), w: [N(k * a, b), N(a, k * b), N(b, k * a), N(k * b + a, b)], e: L('Mit dem Kehrwert malnehmen: ', 'Multiply by the reciprocal: ') + k + ' · ' + fr(b, a) }; },
        function () { return { t: k + ' · ' + fr('x + ' + t, b), a: T(k, k * t, b), w: [T(k, t, b), T(k, k * t, k * b), T(1, k * t, b), T(k, k + t, b)], e: L('Der ganze Zähler wird multipliziert: ', 'The whole numerator is multiplied: ') + fr(k + ' · (x + ' + t + ')', b) }; },
        function () { return { t: '−' + fr('x − ' + t, b), a: T(-1, t, b), w: [T(-1, -t, b), T(1, t, b), T(1, -t, b)], e: L('Das Minus gilt für den ganzen Zähler: ', 'The minus applies to the whole numerator: ') + fr('−(x − ' + t + ')', b) }; },
        function () { var h = lcm(b, e); return { t: fr(a, b) + ' + ' + fr(c, e), a: N(a * h / b + c * h / e, h), w: [N(a + c, b + e), N(a + c, h), N(a * c, b * e), N(a + c, b * e), N(a + c + 1, h)], e: L('Zuerst auf den gemeinsamen Nenner ' + h + ' bringen.', 'First bring both to the common denominator ' + h + '.'), skip: b === e }; },
        function () { return { t: k + ' + ' + fr(a, b), a: N(k * b + a, b), w: [N(k * a, b), N(k + a, b), N(k + a, b + 1), N(k * b, a)], e: L('Bei plus darf die ' + k + ' nicht einfach nach oben: ', 'With plus the ' + k + ' can’t just go on top: ') + fr(k * b, b) + ' + ' + fr(a, b) }; }
      ];
      return pick(hard ? tough : easy)();
    }
    function options(q) {
      var o = [q.a];
      q.w.forEach(function (w) { if (o.length < 4 && o.every(function (x) { return Math.abs(x.v - w.v) > 1e-6; })) o.push(w); });
      return o;
    }
    function next() {
      var o;
      do { q = make(lev() === 'hard'); o = options(q); } while (q.skip || q.t === last || o.length < 4);
      last = q.t; done = false;
      for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
      $('pq-q').innerHTML = q.t + ' = ?';
      box.textContent = ''; fb.innerHTML = '&nbsp;'; fb.className = 'pq-fb';
      o.forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.innerHTML = x.h;
        b.addEventListener('click', function () { answer(b, x); });
        if (x === q.a) b.setAttribute('data-ok', '');
        box.appendChild(b);
      });
    }
    function answer(b, x) {
      if (done) return;
      done = true; all++;
      var ok = x === q.a;
      if (ok) right++; else b.classList.add('is-no');
      box.querySelectorAll('.chip').forEach(function (c) { c.disabled = true; if (c.hasAttribute('data-ok')) c.classList.add('is-ok'); });
      fb.className = 'pq-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? L('Richtig!', 'Correct!') : L('Leider nein, richtig ist ', 'Not quite, the answer is ') + q.a.h + '.') + '</b> ' + q.e;
      $('pq-score').textContent = L(right + ' von ' + all + ' richtig', right + ' of ' + all + ' correct');
    }
    var lev = seg('pq-seg', next);
    $('pq-new').addEventListener('click', next);
    next();
  })();

  // ---------- Rechner ----------
  (function () {
    var ia = $('bc-a'), io = $('bc-op'), ib = $('bc-b'), out = $('bc-out');
    // "3", "-2/5", "2 1/2", "1,5" → { z, d, how }
    function parse(s) {
      s = s.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/ ?\/ ?/g, '/').replace(/^- /, '-');
      var m, g;
      if ((m = /^(-?)(\d{1,5}) (\d{1,5})\/(\d{1,5})$/.exec(s))) {
        if (+m[4] === 0) return 'zero';
        g = +m[2] * +m[4] + +m[3];
        return { z: m[1] ? -g : g, d: +m[4], how: (m[1] ? '−' : '') + '<span class="mix">' + +m[2] + fr(+m[3], +m[4]) + '</span> = ' + (m[1] ? '−' : '') + fr(+m[2] + ' · ' + +m[4] + ' + ' + +m[3], +m[4]) };
      }
      if ((m = /^(-?\d{1,5})\/(-?\d{1,5})$/.exec(s))) {
        if (+m[2] === 0) return 'zero';
        return { z: +m[2] < 0 ? -m[1] || 0 : +m[1] || 0, d: Math.abs(+m[2]) };
      }
      if ((m = /^(-?)(\d{1,5})(?:[.,](\d{1,3}))?$/.exec(s))) {
        var p = m[3] ? Math.pow(10, m[3].length) : 1, v = +m[2] * p + (m[3] ? +m[3] : 0);
        return { z: (m[1] ? -v : v) || 0, d: p, how: (m[1] ? '−' : '') + m[2] + (m[3] ? DEC + m[3] : '') };
      }
      return null;
    }
    function P(z, d) { return z < 0 ? '(' + F(z, d) + ')' : F(z, d); }
    function r() {
      var a = parse(ia.value), b = parse(ib.value), o = io.value, t = '', z, d, h;
      function bad(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (a === 'zero' || b === 'zero') return bad(L('Unten darf nie 0 stehen: Durch 0 kann man nicht dividieren.', 'The bottom can never be 0: you cannot divide by 0.'));
      if (!a || !b) return bad(L('Bitte Zahlen wie 3, 2/5, 2 1/2 oder 1,5 eingeben.', 'Please enter numbers like 3, 2/5, 2 1/2 or 1.5.'));
      if (o === 'd' && b.z === 0) return bad(L('Durch 0 kann man nicht dividieren.', 'You cannot divide by 0.'));
      [a, b].forEach(function (f) { if (f.how) t += row(f.how + ' = ' + F(f.z, f.d)); });
      if (o === 'p' || o === 'm') {
        h = lcm(a.d, b.d);
        var A = a.z * h / a.d, B = b.z * h / b.d, s = o === 'p' ? ' + ' : ' − ';
        if (a.d !== b.d) t += row(L('Gemeinsamer Nenner: ', 'Common denominator: ') + '<b>' + h + '</b>') + row(F(a.z, a.d) + s + P(b.z, b.d) + ' = ' + F(A, h) + s + P(B, h));
        z = o === 'p' ? A + B : A - B; d = h;
        t += row('= ' + fr(n(A) + s + par(B), h) + ' = <b>' + F(z, d) + '</b>');
      } else {
        var y = b.z, q = b.d;
        if (o === 'd') {
          y = b.z < 0 ? -b.d : b.d; q = Math.abs(b.z);
          t += row(L('Mit dem Kehrwert malnehmen: ', 'Multiply by the reciprocal: ') + F(a.z, a.d) + ' ' + DIV + ' ' + P(b.z, b.d) + ' = ' + F(a.z, a.d) + ' · ' + P(y, q));
        }
        z = a.z * y; d = a.d * q;
        t += row(F(a.z, a.d) + ' · ' + P(y, q) + ' = ' + fr(n(a.z) + ' · ' + par(y), a.d + ' · ' + q) + ' = <b>' + F(z, d) + '</b>');
      }
      var g = gcd(z, d), v = z / d, w = Math.round(v * 1e4) / 1e4;
      if (g > 1 && z !== 0) t += row(L('Kürzen durch ', 'Simplify by ') + g + ': ' + F(z, d) + ' = <b>' + red(z, d) + '</b>');
      if (d / g > 1 && Math.abs(z) > d) t += row(L('Als gemischte Zahl: ', 'As a mixed number: ') + '<b>' + mixed(z, d) + '</b>');
      if (d / g > 1 || z === 0) t += row(L('Als Kommazahl: ', 'As a decimal: ') + (Math.abs(w - v) < 1e-12 ? '' : '≈ ') + n(w), 'hint');
      out.innerHTML = t;
    }
    [ia, io, ib].forEach(function (e) { e.addEventListener('input', r); e.addEventListener('change', r); });
    r();
  })();
})();
