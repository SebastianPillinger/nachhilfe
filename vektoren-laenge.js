// Vektoren Teil 2: Länge (Betrag, Einheitsvektor, Normieren, Abtragen). Braucht vektoren.js (window.VEK).
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, col = V.col, vec = V.vec, fmt = V.fmt, par = V.par, parse = V.parse;
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  // "= 5" oder "≈ 3,61"
  function eq(x) { return (isInt(x * 100) ? '= ' : '≈ ') + fmt(x); }
  function sq(x) { return par(x) + '²'; }
  function e0(name) { return '<span class="vec">' + name + '<sub>0</sub></span>'; }
  // Bruch x / L als HTML, gekürzt (nur wenn x und L ganzzahlig)
  function frac(x, L) {
    if (!(isInt(x) && isInt(L))) return null;
    var g = gcd(Math.round(x), Math.round(L)), n = Math.round(x) / g, d = Math.round(L) / g;
    if (d === 1) return fmt(n);
    return (n < 0 ? '−' : '') + '<span class="fr"><span>' + Math.abs(n) + '</span><span>' + d + '</span></span>';
  }
  function bruch(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  // Betrag mit Rechenweg: Zeilen als Array
  function normSteps(v, name) {
    var s = v.reduce(function (t, x) { return t + x * x; }, 0), L = Math.sqrt(s);
    var lines = [
      '|' + name + '| = √(' + v.map(sq).join(' + ') + ')',
      '= √(' + v.map(function (x) { return fmt(x * x); }).join(' + ') + ')',
      '= √' + fmt(s) + ' <b>' + eq(L) + '</b>'
    ];
    return { L: L, s: s, lines: lines };
  }
  function unitSteps(v, name, L, s) {
    var rootTxt = isInt(L) ? fmt(L) : '√' + fmt(s);
    var fr = v.map(function (x) { return frac(x, L); });
    var line1 = e0(name) + ' = ' + bruch(vec(name), '|' + vec(name) + '|') + ' = ' + bruch(col(v.map(fmt)), rootTxt);
    var res = v.map(function (x) { return fmt(Math.round(x / L * 100) / 100); });
    var lines = [line1];
    if (fr.every(function (f) { return f !== null; })) lines.push('= ' + col(fr) + ' = <b>' + col(res) + '</b>');
    else lines.push('≈ <b>' + col(res) + '</b>');
    return lines;
  }

  // ---------- Grafik 1: Betrag und Einheitsvektor ----------
  var s1 = $('v-len');
  if (s1) {
    var a = [3, 4];
    var cbSnap = $('l-snap'), cbTri = $('l-tri');
    var b1 = new V.Board(s1, { x0: -5, x1: 6, y0: -4, y1: 6, maxW: 620, snap: function () { return cbSnap.checked; }, onChange: function () { draw1(); } });
    var draw1 = function () {
      b1.render();
      var O = [0, 0];
      if (cbTri.checked && a[0] !== 0 && a[1] !== 0) {
        b1.line(O, [a[0], 0], 'leg', null); b1.line([a[0], 0], a, 'leg', null);
        b1.text([a[0] / 2, 0], fmt(a[0]), 'stepl', null, 0, a[1] >= 0 ? 16 : -16);
        b1.text([a[0], a[1] / 2], fmt(a[1]), 'stepl', null, a[0] >= 0 ? 20 : -20, 0);
      }
      var L = Math.hypot(a[0], a[1]);
      if (L > 0) {
        b1.arrow(O, a, 'main', null, 4);
        b1.vlabel(O, a, 'a', 'main', 1);
      }
      b1.point(O, 'O', 'o', -16, -10);
      b1.handle(function () { return a; }, function (v) { a = v; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      if (L === 0) { $('v-len-out').innerHTML = EN ? 'The zero vector has length 0 and no direction.' : 'Der Nullvektor hat die Länge 0 und keine Richtung.'; return; }
      var n = normSteps(a, vec('a'));
      var out = '<div class="vrow">' + vec('a') + ' = ' + col(a.map(fmt)) + '</div>' + n.lines.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join('');
      $('v-len-out').innerHTML = out;
    };
    [cbSnap, cbTri].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap && cbSnap.checked) a = [Math.round(a[0]), Math.round(a[1])];
      draw1();
    }); });
    draw1();
    window.addEventListener('resize', function () { if (!b1.dragging) draw1(); });
  }

  // ---------- Grafik 2: Einheitsvektor ----------
  var su = $('v-unit');
  if (su) {
    var w = [4, 3];
    var cbSnapU = $('u-snap'), cbCirc = $('u-circle');
    var bu = new V.Board(su, { x0: -5, x1: 6, y0: -4, y1: 6, maxW: 620, snap: function () { return cbSnapU.checked; }, onChange: function () { drawU(); } });
    var drawU = function () {
      bu.render();
      var O = [0, 0], L = Math.hypot(w[0], w[1]);
      if (cbCirc.checked) {
        var c = bu.P(O);
        el('circle', { cx: c[0], cy: c[1], r: bu.u, 'class': 'ucircle' }, bu.layer);
      }
      if (L > 0) {
        bu.arrow(O, w, 'main', null, 4);
        bu.vlabel(O, w, 'a', 'main', 1);
        bu.arrow(O, [w[0] / L, w[1] / L], 'unit', null, 5);
      }
      bu.point(O, 'O', 'o', -16, -10);
      bu.handle(function () { return w; }, function (v) { w = v; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      if (L === 0) { $('v-unit-out').innerHTML = EN ? 'The zero vector has length 0 and no direction, so it cannot be normalised.' : 'Der Nullvektor hat die Länge 0 und keine Richtung. Man kann ihn nicht normieren.'; return; }
      var n = normSteps(w, vec('a'));
      $('v-unit-out').innerHTML = '<div class="vrow">' + vec('a') + ' = ' + col(w.map(fmt)) + ', &nbsp;|' + vec('a') + '| = √' + fmt(n.s) + ' <b>' + eq(n.L) + '</b></div><div class="sep"></div>' +
        unitSteps(w, 'a', n.L, n.s).map(function (l) { return '<div class="vrow cu">' + l + '</div>'; }).join('');
    };
    [cbSnapU, cbCirc].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnapU && cbSnapU.checked) w = [Math.round(w[0]), Math.round(w[1])];
      drawU();
    }); });
    drawU();
    window.addEventListener('resize', function () { if (!bu.dragging) drawU(); });
  }

  // ---------- Grafik 3: Länge abtragen ----------
  var s2 = $('v-abtr');
  if (s2) {
    var A = [1, 1], d = [4, 3];
    var kIn = $('t-k'), kR = $('t-kr'), cbBack = $('t-back'), cbSnap2 = $('t-snap');
    var b2 = new V.Board(s2, { x0: -3, x1: 11, y0: -3, y1: 9, maxW: 640, snap: function () { return cbSnap2.checked; }, onChange: function () { draw2(); } });
    var draw2 = function () {
      b2.render();
      var k = parse(kIn.value); if (!isFinite(k)) k = 0;
      var sgn = cbBack.checked ? -1 : 1;
      var L = Math.hypot(d[0], d[1]);
      var D = [A[0] + d[0], A[1] + d[1]];
      if (L > 0) {
        var u = [d[0] / L, d[1] / L];
        var P = [A[0] + sgn * k * u[0], A[1] + sgn * k * u[1]];
        // Hilfslinie durch A in Richtung a
        b2.line([A[0] - 30 * u[0], A[1] - 30 * u[1]], [A[0] + 30 * u[0], A[1] + 30 * u[1]], 'guide', null);
        // Einheitsschritte entlang der Strecke
        for (var i = 1; i <= Math.floor(k + 1e-9); i++) {
          var m = b2.P([A[0] + sgn * i * u[0], A[1] + sgn * i * u[1]]);
          el('circle', { cx: m[0], cy: m[1], r: 3, 'class': 'tickdot' }, b2.layer);
        }
        if (k > 0) b2.arrow(A, P, 'res', null, 3);
        b2.arrow(A, D, 'dir', null, 2.5);
        b2.arrow(A, [A[0] + sgn * u[0], A[1] + sgn * u[1]], 'unit', null, 5);
        b2.vlabel(A, D, 'a', 'dir', -1);
        if (k > 0) {
          b2.point(P, null, 'pP');
          var pp = b2.P(P);
          el('text', { x: pp[0] + 12, y: pp[1] - 12, 'class': 'ptl pP' }, b2.top, 'P');
        }
      }
      b2.handle(function () { return A; }, function (v) { A = v; }, 'hA', EN ? 'Point A' : 'Punkt A');
      b2.handle(function () { return D; }, function (v) { d = [v[0] - A[0], v[1] - A[1]]; if (!d[0] && !d[1]) d = [1, 0]; }, 'hmain', EN ? 'Direction vector a' : 'Richtungsvektor a');
      var la = b2.P(A);
      el('text', { x: la[0] - 14, y: la[1] + 24, 'class': 'ptl pA' }, b2.top, 'A');
      if (!(L > 0)) return;
      var n = normSteps(d, vec('a'));
      var u2 = [d[0] / L, d[1] / L];
      var P2 = [A[0] + sgn * k * u2[0], A[1] + sgn * k * u2[1]];
      var op = sgn > 0 ? ' + ' : ' − ';
      var out = '<div class="vrow">A = (' + A.map(fmt).join(' | ') + '), &nbsp;' + vec('a') + ' = ' + col(d.map(fmt)) + ', &nbsp;k = ' + fmt(k) + '</div>' +
        '<div class="vrow">' + n.lines[0] + ' ' + (n.lines[2].replace(/^= /, '= ')) + '</div>' +
        unitSteps(d, 'a', n.L, n.s).map(function (l) { return '<div class="vrow cu">' + l + '</div>'; }).join('') +
        '<div class="sep"></div>' +
        '<div class="vrow">P = A' + op + 'k · ' + e0('a') + '</div>' +
        '<div class="vrow">= ' + col(A.map(fmt), 'ca') + op + fmt(k) + ' · ' + col(u2.map(function (x) { return fmt(x); })) + '</div>' +
        '<div class="vrow"><b>P ' + (P2.every(function (x) { return isInt(x * 100); }) ? '=' : '≈') + ' (' + P2.map(fmt).join(' | ') + ')</b></div>';
      $('v-abtr-out').innerHTML = out;
    };
    kR.addEventListener('input', function () { kIn.value = kR.value; draw2(); });
    kIn.addEventListener('input', function () { var v = parse(kIn.value); if (isFinite(v)) kR.value = v; draw2(); });
    [cbBack, cbSnap2].forEach(function (c) { c.addEventListener('change', draw2); });
    draw2();
    window.addEventListener('resize', function () { if (!b2.dragging) draw2(); });
  }

  // ---------- Rechner ----------
  var calc = $('l-calc');
  if (calc) {
    var mode = $('lc-mode'), dim = $('lc-dim'), out = $('lc-out');
    var rows = { a: $('lc-row-a'), A: $('lc-row-A'), B: $('lc-row-B'), k: $('lc-row-k') };
    function read(prefix) {
      var n = dim.value === '3' ? 3 : 2, r = [];
      for (var i = 0; i < n; i++) r.push(parse($(prefix + i).value));
      return r;
    }
    function layout() {
      var m = mode.value;
      calc.querySelectorAll('.vc-z').forEach(function (e) { e.hidden = dim.value !== '3'; });
      rows.a.hidden = !(m === 'betrag' || m === 'einheit' || m === 'abtragen');
      rows.A.hidden = !(m === 'abtragen' || m === 'abstand');
      rows.B.hidden = m !== 'abstand';
      rows.k.hidden = m !== 'abtragen';
    }
    function lines(arr) { return arr.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join(''); }
    function run() {
      var m = mode.value, html = '';
      var bad = function () { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; };
      if (m === 'betrag' || m === 'einheit') {
        var a = read('lc-a'); if (a.some(function (x) { return !isFinite(x); })) return bad();
        var n = normSteps(a, vec('a'));
        html = lines(n.lines);
        if (m === 'einheit') {
          if (n.L === 0) { out.innerHTML = '<p class="warn">' + (EN ? 'The zero vector cannot be normalised.' : 'Den Nullvektor kann man nicht normieren.') + '</p>'; return; }
          html += lines(unitSteps(a, 'a', n.L, n.s));
          html += '<p class="hint">' + (EN ? 'Check: the unit vector has length 1.' : 'Kontrolle: Der Einheitsvektor hat die Länge 1.') + '</p>';
        }
      } else if (m === 'abtragen') {
        var A = read('lc-A'), d = read('lc-a'), k = parse($('lc-k').value);
        if (A.concat(d, [k]).some(function (x) { return !isFinite(x); })) return bad();
        var nn = normSteps(d, vec('a'));
        if (nn.L === 0) { out.innerHTML = '<p class="warn">' + (EN ? 'The direction vector must not be the zero vector.' : 'Der Richtungsvektor darf nicht der Nullvektor sein.') + '</p>'; return; }
        var u = d.map(function (x) { return x / nn.L; }), P = A.map(function (x, i) { return x + k * u[i]; });
        html = lines(nn.lines) + lines(unitSteps(d, 'a', nn.L, nn.s)) +
          lines(['P = A + k · ' + e0('a'),
            '= ' + col(A.map(fmt), 'ca') + ' + ' + fmt(k) + ' · ' + col(u.map(fmt)),
            '<b>P ' + (P.every(function (x) { return isInt(x * 100); }) ? '=' : '≈') + ' (' + P.map(fmt).join(' | ') + ')</b>']);
      } else {
        var A2 = read('lc-A'), B2 = read('lc-B');
        if (A2.concat(B2).some(function (x) { return !isFinite(x); })) return bad();
        var ab = B2.map(function (x, i) { return x - A2[i]; });
        var n3 = normSteps(ab, vec('AB'));
        html = lines([vec('AB') + ' = B − A = ' + col(B2.map(function (x, i) { return fmt(x) + ' − ' + par(A2[i]); })) + ' = ' + col(ab.map(fmt))]) + lines(n3.lines) +
          '<p class="hint">' + (EN ? 'The distance between A and B is the length of AB.' : 'Der Abstand von A und B ist die Länge von AB.') + '</p>';
      }
      out.innerHTML = html;
    }
    mode.addEventListener('change', function () { layout(); run(); });
    dim.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
