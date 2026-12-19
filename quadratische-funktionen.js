// Quadratische Funktionen, Teil 1 (a, b, c), Teil 2 (Scheitelform) und Teil 3 (Nullstellen, Produktform).
// Braucht vektoren.js (window.VEK) für Koordinatensystem und ziehbare Punkte.
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, fmt = V.fmt, par = V.par, parse = V.parse;
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function exact(x) { return isInt(x * 100); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function eqs(x) { return (exact(x) ? '= ' : '≈ ') + fmt(x); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function niceFrac(z, n) {
    for (var m = 1; m <= 100; m *= 10) {
      var a = z * m, b = n * m;
      if (isInt(a) && isInt(b)) {
        a = Math.round(a); b = Math.round(b);
        var g = gcd(a, b); a /= g; b /= g;
        if (b < 0) { a = -a; b = -b; }
        return { a: a, b: b };
      }
    }
    return null;
  }
  // "= 2/3 ≈ 0,67" oder "= 2"
  function divResult(z, n) {
    var x = z / n, f = niceFrac(z, n), s = '';
    if (f && f.b !== 1 && !exact(x)) s = ' = ' + (f.a < 0 ? '−' : '') + fr(Math.abs(f.a), f.b);
    return s + ' <b>' + eqs(x) + '</b>';
  }
  var XS = 'x<sub>s</sub>', YS = 'y<sub>s</sub>';
  // " + 3" oder " − 3"
  function pm(v) { return v < 0 ? ' − ' + fmt(-v) : ' + ' + fmt(v); }
  // −b als Text: b = −4 -> "−(−4)", b = 4 -> "−4", b = 0 -> "0"
  function negb(b) { return b === 0 ? '0' : b < 0 ? '−(' + fmt(b) + ')' : '−' + fmt(b); }
  // a·x² + b·x + c als Text, z. B. "2x² − 3x + 1"
  function qterm(a, b, c) {
    var s = '';
    function add(k, v) {
      if (k === 0) return;
      var t = (Math.abs(k) === 1 && v) ? v : fmt(Math.abs(k)) + v;
      s += s ? (k < 0 ? ' − ' : ' + ') + t : (k < 0 ? '−' : '') + t;
    }
    add(r2(a), 'x²'); add(r2(b), 'x'); add(r2(c), '');
    return s || '0';
  }
  function pre(a) { return a === 1 ? '' : a === -1 ? '−' : fmt(a) + ' · '; }
  function br(x0) { return x0 === 0 ? 'x' : '(x ' + (x0 > 0 ? '− ' + fmt(x0) : '+ ' + fmt(-x0)) + ')'; }
  function sq(x0) { return x0 === 0 ? 'x²' : br(x0) + '²'; }
  // Scheitelform a·(x − xs)² + ys
  function vform(a, xs, ys) { return pre(a) + sq(xs) + (ys !== 0 ? pm(ys) : ''); }
  // Produktform a·(x − x1)·(x − x2)
  function pform(a, x1, x2) { return pre(a) + (x1 === x2 ? sq(x1) : br(x1) + ' · ' + br(x2)); }
  // Einsetzen: a · (x)² + b · (x) + c, danach ausgerechnet
  function substRows(a, b, c, x, name) {
    var s1 = fmt(a) + ' · ' + par(x) + '²' + (b !== 0 ? pm(b) + ' · ' + par(x) : '') + (c !== 0 ? pm(c) : '');
    var s2 = fmt(a * x * x) + (b !== 0 ? pm(b * x) : '') + (c !== 0 ? pm(c) : '');
    var y = a * x * x + b * x + c;
    if (b === 0 && c === 0 && x === 0) return row(name + ' = ' + s1 + ' <b>= 0</b>');
    return row(name + ' = ' + s1) + row('= ' + s2 + ' <b>' + eqs(y) + '</b>');
  }

  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    if (!n) return function () { return 0; };
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) r.value = v; cb(); });
    return function () { var v = parse(n.value); return isFinite(v) ? v : 0; };
  }
  function board(svg, opt) {
    return new V.Board(svg, {
      x0: opt.x0 == null ? -6 : opt.x0, x1: opt.x1 == null ? 6 : opt.x1,
      y0: opt.y0 == null ? -5 : opt.y0, y1: opt.y1 == null ? 7 : opt.y1,
      maxW: 600, snap: function () { return true; }, onChange: opt.onChange || function () {}
    });
  }
  function curve(b, f, cls) {
    var o = b.opt, n = 240, pts = [];
    for (var i = 0; i <= n; i++) {
      var x = o.x0 + (o.x1 - o.x0) * i / n, y = Math.max(o.y0 - 3, Math.min(o.y1 + 3, f(x)));
      pts.push(b.P([x, y]).join(','));
    }
    return el('polyline', { points: pts.join(' '), 'class': cls, fill: 'none' }, b.layer);
  }
  function label(b, p, s, cls, dx, dy) { b.text(p, s, 'lab ' + (cls || ''), b.top, dx, dy); }
  function inView(b, p) { var o = b.opt; return p[0] >= o.x0 && p[0] <= o.x1 && p[1] >= o.y0 && p[1] <= o.y1; }
  function onResize(b, f) { window.addEventListener('resize', function () { if (!b.dragging) f(); }); }
  function small(s) { return '<br><span class="small">' + s + '</span>'; }
  function warn(s) { return '<p class="warn">' + s + '</p>'; }
  var NOPAR = EN ? 'a = 0 is not a parabola any more: the x² disappears.' : 'a = 0 ist keine Parabel mehr: Das x² fällt weg.';
  var FILL = EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.';

  // Nullstellen mit der großen Lösungsformel, Schritt für Schritt
  function solveQ(a, b, c) {
    var D = b * b - 4 * a * c;
    if (Math.abs(D) < 1e-9) D = 0;
    var h = row(qterm(a, b, c) + ' = 0') + row('a = ' + fmt(a) + ', &nbsp;b = ' + fmt(b) + ', &nbsp;c = ' + fmt(c));
    h += row('D = b² − 4ac = ' + par(b) + '² − 4 · ' + par(a) + ' · ' + par(c) + ' = ' + fmt(b * b) + ' − ' + par(r2(4 * a * c)) + ' = <b>' + fmt(D) + '</b>');
    var roots = [];
    if (D < 0) {
      h += row(EN ? 'D &lt; 0: there is a negative number under the root. <b>No zeros.</b>' : 'D &lt; 0: Unter der Wurzel steht eine negative Zahl. <b>Keine Nullstelle.</b>');
      return { html: h, roots: roots, D: D };
    }
    var n2 = '2 · ' + par(a), den = fmt(2 * a);
    if (D === 0) {
      var x = -b / (2 * a);
      h += row('x = ' + fr(negb(b) + ' ± √0', n2) + ' = ' + fr(fmt(-b), den) + divResult(-b, 2 * a));
      h += row(EN ? 'D = 0: exactly one zero (it is also the vertex).' : 'D = 0: genau eine Nullstelle (sie ist zugleich der Scheitel).', 'hint');
      h += row('<b>N = (' + (exact(x) ? '' : '≈ ') + fmt(x) + ' | 0)</b>');
      return { html: h, roots: [x], D: D };
    }
    var w = Math.sqrt(D), ws = exact(w) ? fmt(w) : fmt(w), wEq = exact(w) ? ' = ' : ' ≈ ';
    h += row('√' + fmt(D) + wEq + ws);
    h += row('x<sub>1,2</sub> = ' + fr(negb(b) + ' ± √' + fmt(D), n2) + (exact(w) ? ' = ' : ' ≈ ') + fr(fmt(-b) + ' ± ' + ws, den));
    var x1 = (-b + w) / (2 * a), x2 = (-b - w) / (2 * a);
    h += row('x<sub>1</sub> = ' + fr(fmt(-b) + ' + ' + ws, den) + divResult(-b + (exact(w) ? w : r2(w)), 2 * a));
    h += row('x<sub>2</sub> = ' + fr(fmt(-b) + ' − ' + ws, den) + divResult(-b - (exact(w) ? w : r2(w)), 2 * a));
    h += row('<b>N<sub>1</sub> ' + (exact(x1) ? '=' : '≈') + ' (' + fmt(x1) + ' | 0), &nbsp;N<sub>2</sub> ' + (exact(x2) ? '=' : '≈') + ' (' + fmt(x2) + ' | 0)</b>');
    return { html: h, roots: [x1, x2], D: D };
  }
  // Scheitel aus a, b, c mit xs = −b/(2a) und ys = f(xs)
  function vertexRows(a, b, c) {
    var xs = -b / (2 * a); if (Object.is(xs, -0)) xs = 0;
    var h = row(XS + ' = ' + fr('−b', '2a') + ' = ' + fr(negb(b), '2 · ' + par(a)) + ' = ' + fr(fmt(-b), fmt(2 * a)) + divResult(-b, 2 * a));
    var xr = exact(xs) ? xs : r2(xs);
    var ys = a * xr * xr + b * xr + c;
    h += substRows(a, b, c, xr, YS + ' = f(' + fmt(xr) + ')');
    var ok = exact(xs) && exact(ys);
    h += row('<b>S ' + (ok ? '=' : '≈') + ' (' + fmt(xs) + ' | ' + fmt(ys) + ')</b>');
    return { html: h, xs: xr, ys: r2(ys), ok: ok };
  }
  // Scheitelform ausmultiplizieren
  function expandRows(a, xs, ys) {
    var lines = ['f(x) = ' + vform(a, xs, ys)], h = '';
    var inner = qterm(1, -2 * xs, xs * xs), tail = ys !== 0 ? pm(ys) : '';
    if (xs !== 0) {
      h = row(sq(xs) + ' = x² − 2 · ' + par(xs) + ' · x + ' + par(xs) + '² = ' + inner, 'hint');
      lines.push('f(x) = ' + (a === 1 ? inner : pre(a) + '(' + inner + ')') + tail);
      if (a !== 1) lines.push('f(x) = ' + qterm(a, -2 * a * xs, a * xs * xs) + tail);
    }
    lines.push('f(x) = ' + qterm(a, -2 * a * xs, a * xs * xs + ys));
    lines = lines.filter(function (l, k) { return k === 0 || l !== lines[k - 1]; });
    return lines.map(function (l, k) {
      var r = row(k === lines.length - 1 ? '<b>' + l + '</b>' : l);
      return k === 0 ? r + h : r;
    }).join('');
  }

  // =================== Teil 1 ===================
  // Schritt 1: Normalparabel und Symmetrie
  var s1 = $('q-norm');
  if (s1) {
    var b1 = board(s1, { x0: -5, x1: 5, y0: -1, y1: 10 });
    var getX = knob('qn-x', draw1);
    function draw1() {
      var x = getX(), y = x * x;
      b1.render();
      curve(b1, function (t) { return t * t; }, 'gl');
      if (x !== 0) b1.line([-x, y], [x, y], 'sym');
      b1.point([0, 0], null, 'pS'); label(b1, [0, 0], 'S', 'lS', 16, -12);
      if (x !== 0) b1.point([-x, y], null, 'pt0');
      b1.point([x, y], null, 'pt0');
      label(b1, [x, y], '(' + fmt(x) + ' | ' + fmt(y) + ')', 'lf', x >= 0 ? 44 : -44, -14);
      var h = 'f(' + fmt(x) + ') = ' + par(x) + '² = <b>' + fmt(y) + '</b>';
      if (x !== 0) h += small((EN ? 'Also f(' + fmt(-x) + ') = ' + par(-x) + '² = ' + fmt(y) + '. Same height on both sides.' : 'Auch f(' + fmt(-x) + ') = ' + par(-x) + '² = ' + fmt(y) + '. Links und rechts gleich hoch.'));
      else h += small(EN ? 'f(0) = 0 is the lowest point: the vertex S = (0 | 0).' : 'f(0) = 0 ist der tiefste Punkt: der Scheitel S = (0 | 0).');
      $('qn-out').innerHTML = h;
    }
    draw1(); onResize(b1, draw1);
  }

  // Schritt 2: a
  var s2 = $('q-a');
  if (s2) {
    var b2 = board(s2, { y0: -6, y1: 6 });
    var getA = knob('qa-a', draw2);
    function draw2() {
      var a = getA();
      b2.render();
      curve(b2, function (t) { return t * t; }, 'ref');
      if (a !== 0) curve(b2, function (t) { return a * t * t; }, 'gl'); else b2.line([-6, 0], [6, 0], 'gl');
      var h;
      if (a === 0) h = 'f(x) = 0' + small(NOPAR);
      else {
        var open = a > 0 ? (EN ? 'opens <b>upwards</b>' : 'nach <b>oben</b> offen') : (EN ? 'opens <b>downwards</b>' : 'nach <b>unten</b> offen');
        var A = Math.abs(a);
        var wide = A > 1 ? (EN ? 'narrower than' : 'schmaler als') : A < 1 ? (EN ? 'wider than' : 'breiter als') : (EN ? 'as wide as' : 'gleich breit wie');
        h = 'f(x) = ' + qterm(a, 0, 0) + small((EN ? 'The parabola ' : 'Die Parabel ist ') + open + ', ' + wide + (EN ? ' the standard parabola (dashed).' : ' die Normalparabel (strichliert).'));
      }
      $('qa-out').innerHTML = h;
    }
    draw2(); onResize(b2, draw2);
  }

  // Schritt 3: c
  var s3 = $('q-c');
  if (s3) {
    var b3 = board(s3, {});
    var getC = knob('qc-c', draw3);
    function draw3() {
      var c = getC(), a = 0.5, b = -2;
      b3.render();
      curve(b3, function (t) { return a * t * t + b * t + c; }, 'gl');
      if (c !== 0) b3.line([0, 0], [0, c], 'dseg');
      b3.point([0, c], null, 'pd');
      label(b3, [0, c], '(0 | ' + fmt(c) + ')', 'lc', -46, -14);
      $('qc-out').innerHTML = 'f(x) = ' + qterm(a, b, c) + small('f(0) = 0,5 · 0² − 2 · 0' + pm(c) + ' = ' + fmt(c) + (EN ? '. It crosses the y-axis at ' : '. Schnitt mit der y-Achse bei ') + '<b class="cc">(0 | ' + fmt(c) + ')</b>').replace('0,5', EN ? '0.5' : '0,5');
    }
    draw3(); onResize(b3, draw3);
  }

  // Schritt 4: b
  var s4 = $('q-b');
  if (s4) {
    var b4 = board(s4, {});
    var cbTr = $('qb-trace');
    var getB = knob('qb-b', draw4);
    function draw4() {
      var b = getB(), a = 1, c = 1, xs = -b / 2, ys = c - b * b / 4;
      b4.render();
      if (cbTr.checked) curve(b4, function (t) { return 1 - t * t; }, 'trace');
      curve(b4, function (t) { return a * t * t + b * t + c; }, 'gl');
      b4.point([0, c], null, 'pd');
      if (inView(b4, [xs, ys])) { b4.point([xs, ys], null, 'pS'); label(b4, [xs, ys], 'S', 'lS', 0, 20); }
      var where = b > 0 ? (EN ? 'left of the y-axis' : 'links von der y-Achse') : b < 0 ? (EN ? 'right of the y-axis' : 'rechts von der y-Achse') : (EN ? 'on the y-axis' : 'auf der y-Achse');
      $('qb-out').innerHTML = 'f(x) = ' + qterm(a, b, c) + small((EN ? 'The vertex S is ' : 'Der Scheitel S liegt ') + '<b class="cs">' + where + '</b>. ' +
        (EN ? 'The parabola still passes through (0 | 1).' : 'Durch (0 | 1) geht die Parabel trotzdem immer.'));
    }
    cbTr.addEventListener('change', draw4);
    draw4(); onResize(b4, draw4);
  }

  // Teil 1: Rechner
  var c1 = $('q1-calc');
  if (c1) {
    var run1 = function () {
      var a = parse($('q1-a').value), b = parse($('q1-b').value), c = parse($('q1-c').value), x = parse($('q1-x').value);
      var out = $('q1-out');
      if (![a, b, c, x].every(isFinite)) { out.innerHTML = warn(FILL); return; }
      if (a === 0) { out.innerHTML = warn(NOPAR); return; }
      var h = row('f(x) = ' + qterm(a, b, c));
      h += row('<b>1.</b> ' + (EN ? 'Value at x = ' : 'Funktionswert an der Stelle x = ') + fmt(x) + ':');
      h += substRows(a, b, c, x, 'f(' + fmt(x) + ')');
      h += row('<b>2.</b> ' + (a > 0 ? (EN ? 'a &gt; 0: opens upwards' : 'a &gt; 0: nach oben offen') : (EN ? 'a &lt; 0: opens downwards' : 'a &lt; 0: nach unten offen')));
      h += row('<b>3.</b> ' + (EN ? 'y-intercept: ' : 'Schnitt mit der y-Achse: ') + '(0 | ' + fmt(c) + ')');
      out.innerHTML = h;
    };
    c1.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run1); });
    run1();
  }

  // =================== Teil 2 ===================
  // Schritt 1: ys
  var t1 = $('q-ys');
  if (t1) {
    var bt1 = board(t1, {});
    var getYs = knob('qy-y', drawT1);
    function drawT1() {
      var ys = getYs();
      bt1.render();
      curve(bt1, function (t) { return t * t; }, 'ref');
      curve(bt1, function (t) { return t * t + ys; }, 'gl');
      if (ys !== 0) bt1.arrow([0, 0], [0, ys], 'shift', null, 3);
      bt1.point([0, ys], null, 'pS'); label(bt1, [0, ys], 'S', 'lS', 18, ys >= 0 ? -10 : 18);
      var dir = ys > 0 ? fmt(ys) + (EN ? ' up' : ' nach oben') : ys < 0 ? fmt(-ys) + (EN ? ' down' : ' nach unten') : (EN ? 'not moved' : 'nicht verschoben');
      $('qy-out').innerHTML = 'f(x) = ' + vform(1, 0, ys) + small((EN ? 'Moved ' : 'Verschoben: ') + '<b class="cy">' + dir + '</b>. S = (0 | ' + fmt(ys) + ')');
    }
    drawT1(); onResize(bt1, drawT1);
  }

  // Schritt 2: xs
  var t2 = $('q-xs');
  if (t2) {
    var bt2 = board(t2, {});
    var getXs = knob('qx-x', drawT2);
    function drawT2() {
      var xs = getXs();
      bt2.render();
      curve(bt2, function (t) { return t * t; }, 'ref');
      curve(bt2, function (t) { return (t - xs) * (t - xs); }, 'gl');
      if (xs !== 0) bt2.arrow([0, 0], [xs, 0], 'shift', null, 3);
      bt2.point([xs, 0], null, 'pS'); label(bt2, [xs, 0], 'S', 'lS', 0, 20);
      var dir = xs > 0 ? fmt(xs) + (EN ? ' to the right' : ' nach rechts') : xs < 0 ? fmt(-xs) + (EN ? ' to the left' : ' nach links') : (EN ? 'not moved' : 'nicht verschoben');
      var why = xs === 0 ? '' : (EN ? 'At x = ' + fmt(xs) + ' the bracket is 0. ' : 'Bei x = ' + fmt(xs) + ' wird die Klammer 0. ');
      $('qx-out').innerHTML = 'f(x) = ' + vform(1, xs, 0) + small(why + (EN ? 'Moved ' : 'Verschoben: ') + '<b class="cx">' + dir + '</b>. S = (' + fmt(xs) + ' | 0)');
    }
    drawT2(); onResize(bt2, drawT2);
  }

  // Schritt 3: Scheitel ziehen, a einstellen
  var t3 = $('q-v');
  if (t3) {
    var Sv = [2, -3];
    var bt3 = board(t3, { onChange: function () { drawT3(); } });
    var getAv = knob('qv-a', function () { drawT3(); });
    var drawT3 = function () {
      var a = getAv();
      bt3.render();
      if (a !== 0) curve(bt3, function (t) { return a * (t - Sv[0]) * (t - Sv[0]) + Sv[1]; }, 'gl');
      bt3.handle(function () { return Sv; }, function (v) { Sv = v; }, 'hS', EN ? 'Vertex S' : 'Scheitel S');
      label(bt3, Sv, 'S', 'lS', 20, 20);
      $('qv-out').innerHTML = a === 0 ? warn(NOPAR) :
        '<b>f(x) = ' + vform(a, Sv[0], Sv[1]) + '</b>' + small('S = (<b class="cx">' + fmt(Sv[0]) + '</b> | <b class="cy">' + fmt(Sv[1]) + '</b>), &nbsp;a = ' + fmt(a));
    };
    drawT3(); onResize(bt3, drawT3);
  }

  // Schritt 5: Scheitel aus a, b, c
  var t5 = $('q-s');
  if (t5) {
    var bt5 = board(t5, {});
    var redraw5 = function () { drawT5(); };
    var g5a = knob('qs-a', redraw5), g5b = knob('qs-b', redraw5), g5c = knob('qs-c', redraw5);
    var drawT5 = function () {
      var a = g5a(), b = g5b(), c = g5c();
      bt5.render();
      $('qs-fx').innerHTML = 'f(x) = ' + qterm(a, b, c);
      if (a === 0) { $('qs-out').innerHTML = warn(NOPAR); bt5.line([-6, b * -6 + c], [6, b * 6 + c], 'gl'); return; }
      curve(bt5, function (t) { return a * t * t + b * t + c; }, 'gl');
      var xs = -b / (2 * a), ys = a * xs * xs + b * xs + c;
      if (inView(bt5, [xs, ys])) { bt5.point([xs, ys], null, 'pS'); label(bt5, [xs, ys], 'S', 'lS', 0, a > 0 ? 20 : -18); }
      var r = vertexRows(a, b, c);
      $('qs-out').innerHTML = r.html + row((EN ? 'Vertex form: ' : 'Scheitelform: ') + 'f(x) ' + (r.ok ? '=' : '≈') + ' ' + vform(a, r.xs, r.ys));
    };
    drawT5(); onResize(bt5, drawT5);
  }

  // Teil 2: Rechner
  var c2 = $('q2-calc');
  if (c2) {
    var mode2 = $('q2-mode');
    var layout2 = function () {
      var m = mode2.value;
      $('q2-row-abc').hidden = m !== 'abc';
      $('q2-row-s').hidden = m === 'abc';
    };
    var run2 = function () {
      var out = $('q2-out'), h;
      if (mode2.value === 'abc') {
        var a = parse($('q2-a').value), b = parse($('q2-b').value), c = parse($('q2-c').value);
        if (![a, b, c].every(isFinite)) { out.innerHTML = warn(FILL); return; }
        if (a === 0) { out.innerHTML = warn(NOPAR); return; }
        var r = vertexRows(a, b, c);
        h = row('f(x) = ' + qterm(a, b, c)) + r.html + row('<b>f(x) ' + (r.ok ? '=' : '≈') + ' ' + vform(a, r.xs, r.ys) + '</b>');
      } else {
        var A = parse($('q2-sa').value), xs = parse($('q2-sx').value), ys = parse($('q2-sy').value);
        if (![A, xs, ys].every(isFinite)) { out.innerHTML = warn(FILL); return; }
        if (A === 0) { out.innerHTML = warn(NOPAR); return; }
        h = row('S = (' + fmt(xs) + ' | ' + fmt(ys) + ')') + expandRows(A, xs, ys);
      }
      out.innerHTML = h;
    };
    mode2.addEventListener('change', function () { layout2(); run2(); });
    c2.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run2); });
    layout2(); run2();
  }

  // =================== Teil 3 ===================
  // Schritt 1: Wie viele Nullstellen?
  var u1 = $('q-cnt');
  if (u1) {
    var Sc = [1, -3];
    var bu1 = board(u1, { onChange: function () { drawU1(); } });
    var getAc = knob('qn-a', function () { drawU1(); });
    var drawU1 = function () {
      var a = getAc(), xs = Sc[0], ys = Sc[1];
      bu1.render();
      var txt;
      if (a === 0) { txt = warn(NOPAR); }
      else {
        curve(bu1, function (t) { return a * (t - xs) * (t - xs) + ys; }, 'gl');
        var q = -ys / a, n = ys === 0 ? 1 : q > 0 ? 2 : 0;
        if (n === 2) { var w = Math.sqrt(q); [xs - w, xs + w].forEach(function (x) { if (x >= -6 && x <= 6) bu1.point([x, 0], null, 'pN'); }); }
        var pos = ys > 0 ? (EN ? 'above' : 'über') : ys < 0 ? (EN ? 'below' : 'unter') : (EN ? 'exactly on' : 'genau auf');
        var op = a > 0 ? (EN ? 'opens upwards' : 'nach oben offen') : (EN ? 'opens downwards' : 'nach unten offen');
        var num = n === 2 ? (EN ? '2 zeros' : '2 Nullstellen') : n === 1 ? (EN ? '1 zero (S itself)' : '1 Nullstelle (S selbst)') : (EN ? 'no zero' : 'keine Nullstelle');
        txt = '<b class="cn">' + num + '</b>' + small((EN ? 'S lies ' + pos + ' the x-axis' : 'S liegt ' + pos + ' der x-Achse') + (ys === 0 ? '.' : (EN ? ' and the parabola ' : ' und die Parabel ist ') + op + '.'));
      }
      bu1.handle(function () { return Sc; }, function (v) { Sc = v; }, 'hS', EN ? 'Vertex S' : 'Scheitel S');
      label(bu1, Sc, 'S', 'lS', 20, 20);
      $('qcnt-out').innerHTML = txt;
    };
    drawU1(); onResize(bu1, drawU1);
  }

  // Schritt 3: Lösungsformel
  var u3 = $('q-lf');
  if (u3) {
    var bu3 = board(u3, {});
    var redraw3 = function () { drawU3(); };
    var g3a = knob('ql-a', redraw3), g3b = knob('ql-b', redraw3), g3c = knob('ql-c', redraw3);
    var drawU3 = function () {
      var a = g3a(), b = g3b(), c = g3c();
      bu3.render();
      $('ql-fx').innerHTML = 'f(x) = ' + qterm(a, b, c);
      if (a === 0) { $('ql-out').innerHTML = warn(NOPAR); bu3.line([-6, b * -6 + c], [6, b * 6 + c], 'gl'); return; }
      curve(bu3, function (t) { return a * t * t + b * t + c; }, 'gl');
      var r = solveQ(a, b, c);
      r.roots.forEach(function (x, i) {
        if (x >= -6 && x <= 6) { bu3.point([x, 0], null, 'pN'); label(bu3, [x, 0], r.roots.length > 1 ? 'N' + (i + 1) : 'N', 'lN', 0, (a > 0) === (i === 0) ? -18 : 20); }
      });
      $('ql-out').innerHTML = r.html;
    };
    drawU3(); onResize(bu3, drawU3);
  }

  // Schritt 4: Produktform
  var u4 = $('q-pf');
  if (u4) {
    var N1 = -1, N2 = 3;
    var bu4 = board(u4, { onChange: function () { drawU4(); } });
    var getAp = knob('qp-a', function () { drawU4(); });
    var drawU4 = function () {
      var a = getAp();
      bu4.render();
      if (a !== 0) curve(bu4, function (t) { return a * (t - N1) * (t - N2); }, 'gl');
      bu4.handle(function () { return [N1, 0]; }, function (v) { N1 = v[0]; }, 'hN1', EN ? 'Zero x1' : 'Nullstelle x1');
      bu4.handle(function () { return [N2, 0]; }, function (v) { N2 = v[0]; }, 'hN2', EN ? 'Zero x2' : 'Nullstelle x2');
      label(bu4, [N1, 0], N1 === N2 ? 'N' : 'N1', 'lN', 0, 26);
      if (N1 !== N2) label(bu4, [N2, 0], 'N2', 'lN', 0, 26);
      var h;
      if (a === 0) h = warn(NOPAR);
      else {
        h = '<b>f(x) = ' + pform(a, N1, N2) + '</b>';
        h += small(N1 === N2 ? (EN ? 'Both zeros at x = ' + fmt(N1) + ': a double zero.' : 'Beide Nullstellen bei x = ' + fmt(N1) + ': eine doppelte Nullstelle.')
          : 'x<sub>1</sub> = ' + fmt(N1) + ', &nbsp;x<sub>2</sub> = ' + fmt(N2) + (EN ? '. Each bracket is 0 at one of them.' : '. Dort wird jeweils eine Klammer 0.'));
      }
      $('qp-out').innerHTML = h;
    };
    drawU4(); onResize(bu4, drawU4);
  }

  // Teil 3: Rechner (alle Formen)
  var c3 = $('q3-calc');
  if (c3) {
    var run3 = function () {
      var a = parse($('q3-a').value), b = parse($('q3-b').value), c = parse($('q3-c').value), out = $('q3-out');
      if (![a, b, c].every(isFinite)) { out.innerHTML = warn(FILL); return; }
      if (a === 0) { out.innerHTML = warn(NOPAR); return; }
      var r = solveQ(a, b, c), h = row('<b>1. ' + (EN ? 'Zeros' : 'Nullstellen') + '</b>') + r.html;
      if (r.roots.length) {
        var x1 = r2(r.roots[0]), x2 = r2(r.roots[r.roots.length - 1]);
        var ok = r.roots.every(exact);
        h += row('<b>2. ' + (EN ? 'Factored form' : 'Produktform') + '</b>') + row('f(x) ' + (ok ? '=' : '≈') + ' ' + pform(a, x1, x2));
      } else {
        h += row('<b>2. ' + (EN ? 'Factored form' : 'Produktform') + '</b>') + row(EN ? 'Does not exist, because there are no zeros.' : 'Gibt es nicht, weil es keine Nullstellen gibt.');
      }
      var v = vertexRows(a, b, c);
      h += row('<b>3. ' + (EN ? 'Vertex' : 'Scheitel') + '</b>') + v.html + row('f(x) ' + (v.ok ? '=' : '≈') + ' ' + vform(a, v.xs, v.ys));
      out.innerHTML = h;
    };
    c3.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run3); });
    run3();
  }
})();
