// Vektoren Teil 3: Vektor mal Zahl (Skalarmultiplikation), parallele Vektoren, Mittelpunkt und Teilungspunkt.
// Braucht vektoren.js (window.VEK).
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, col = V.col, vec = V.vec, fmt = V.fmt, par = V.par;
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function bruch(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  // Zahl als HTML: ganze Zahl, Dezimalzahl oder Bruch mit kleinem Nenner (1/3, 2/7 ...)
  function nice(x) {
    if (isInt(x * 100)) return fmt(x);
    for (var d = 2; d <= 12; d++) {
      if (isInt(x * d)) {
        var n = Math.round(x * d), g = gcd(n, d);
        return (n < 0 ? '−' : '') + bruch(Math.abs(n) / g, d / g);
      }
    }
    return fmt(x);
  }
  function exact(x) { if (isInt(x * 100)) return true; for (var d = 2; d <= 12; d++) if (isInt(x * d)) return true; return false; }
  // Zahl mit Klammern, wenn negativ
  function pn(x) { return x < 0 ? '(' + nice(x) + ')' : nice(x); }
  // Eingabe lesen: "2", "−1,5", "1/3", "-2/5"
  function parseQ(s) {
    s = String(s).replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (s.indexOf('/') > 0) {
      var p = s.split('/');
      if (p.length !== 2) return NaN;
      var z = parseFloat(p[0]), n = parseFloat(p[1]);
      if (!isFinite(z) || !isFinite(n) || n === 0) return NaN;
      return z / n;
    }
    return s === '' ? NaN : Number(s);
  }
  function ptxt(name, arr) { return name + ' ' + (arr.every(exact) ? '=' : '≈') + ' (' + arr.map(nice).join(' | ') + ')'; }
  function lines(arr) { return arr.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join(''); }

  // k · a mit Rechenweg
  function mulSteps(k, a, name) {
    var r = a.map(function (x) { return k * x; });
    return [
      nice(k) + ' · ' + vec(name) + ' = ' + nice(k) + ' · ' + col(a.map(nice)),
      '= ' + col(a.map(function (x) { return nice(k) + ' · ' + pn(x); })) + ' ' + (r.every(exact) ? '=' : '≈') + ' <b>' + col(r.map(nice)) + '</b>'
    ];
  }
  // Was macht k mit dem Pfeil? (ein Satz)
  function effect(k) {
    var ak = nice(Math.abs(k));
    if (k === 0) return EN ? 'k = 0: the result is the zero vector (no arrow).' : 'k = 0: Es entsteht der Nullvektor (kein Pfeil).';
    if (k === 1) return EN ? 'k = 1: nothing changes.' : 'k = 1: Es ändert sich nichts.';
    if (k === -1) return EN ? 'k = −1: same length, opposite direction. That is the opposite vector −a.' : 'k = −1: gleich lang, aber umgekehrte Richtung. Das ist der Gegenvektor −a.';
    var len = Math.abs(k) > 1
      ? (EN ? ak + ' times as long' : 'Länge mal ' + ak)
      : (EN ? 'shorter: ' + ak + ' of the length' : 'kürzer, Länge mal ' + ak);
    var dir = k > 0 ? (EN ? 'same direction' : 'gleiche Richtung') : (EN ? 'opposite direction' : 'umgekehrte Richtung');
    return len + ', ' + dir + '.';
  }
  // Sind a und b parallel? Liefert {lines, k (oder null), ok}
  function parSteps(a, b, nA, nB) {
    var axes = ['x', 'y', 'z'], out = [], ks = [], ok = true;
    if (a.every(function (x) { return x === 0; })) return { zero: true };
    for (var i = 0; i < a.length; i++) {
      var ax = axes[i];
      if (a[i] !== 0) {
        var k = b[i] / a[i]; ks.push(k);
        out.push(ax + ': &nbsp;' + bruch(nice(b[i]), nice(a[i])) + ' ' + (exact(k) ? '=' : '≈') + ' <b>' + nice(k) + '</b>');
      } else if (b[i] === 0) {
        out.push(ax + ': &nbsp;' + (EN ? 'both 0, fits every k' : 'beide 0, passt für jedes k'));
      } else {
        ok = false;
        out.push(ax + ': &nbsp;' + (EN ? nA + ' has 0, ' + nB + ' has ' + nice(b[i]) + ' → impossible' : nA + ' hat 0, ' + nB + ' hat ' + nice(b[i]) + ' → geht nicht'));
      }
    }
    var k0 = ks.length ? ks[0] : null;
    if (ok) ks.forEach(function (k) { if (Math.abs(k - k0) > 1e-9) ok = false; });
    return { lines: out, ok: ok, k: k0 };
  }
  function parVerdict(r, nA, nB) {
    if (!r.ok) return '<p class="warn">' + (EN ? 'Not the same factor in every row, so ' + nA + ' and ' + nB + ' are <strong>not parallel</strong>.' : 'Nicht in jeder Zeile derselbe Faktor, also sind ' + nA + ' und ' + nB + ' <strong>nicht parallel</strong>.') + '</p>';
    var k = r.k;
    var s = '<div class="vrow"><b>' + vec('b') + ' = ' + nice(k) + ' · ' + vec('a') + '</b></div>';
    s += '<p class="hint">' + (EN ? 'Same factor in every row, so they are <strong>parallel</strong>' : 'In jeder Zeile derselbe Faktor, also <strong>parallel</strong>') +
      (k === 0 ? '' : k > 0 ? (EN ? ' and point the same way.' : ' und gleich gerichtet.') : (EN ? ' but point in opposite directions.' : ', aber entgegengesetzt gerichtet.')) + '</p>';
    return s;
  }

  // Beschriftung "k · a" neben einem Pfeil (Pfeil nur über dem a)
  function klabel(b, p, q, prefix, cls, side) {
    var A = b.P(p), B = b.P(q), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, s = side || 1;
    var x = mx + (-dy / L) * 22 * s, y = my + (dx / L) * 22 * s;
    var g = el('g', { 'class': 'vlabel ' + (cls || '') }, b.top);
    el('text', { x: x + 1, y: y + 2, 'text-anchor': 'end', 'dominant-baseline': 'middle' }, g, prefix + ' ·');
    el('text', { x: x + 10, y: y + 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, 'a');
    el('line', { x1: x + 5, y1: y - 11, x2: x + 13, y2: y - 11 }, g);
    el('polygon', { points: [x + 18, y - 11, x + 12, y - 14.5, x + 12, y - 7.5].join(',') }, g);
  }

  // ---------- Grafik 1: k · a ----------
  var s1 = $('v-mul');
  if (s1) {
    var a = [2, 1];
    var kIn = $('m-k'), kR = $('m-kr'), cbChain = $('m-chain'), cbSnap = $('m-snap');
    var b1 = new V.Board(s1, { x0: -6, x1: 6, y0: -4, y1: 4, maxW: 640, snap: function () { return cbSnap.checked; }, onChange: function () { draw1(); } });
    var draw1 = function () {
      b1.render();
      var k = parseQ(kIn.value); if (!isFinite(k)) k = 0;
      var O = [0, 0], ka = [k * a[0], k * a[1]], La = Math.hypot(a[0], a[1]);
      if (La > 0) {
        // Kette: |k| Kopien von a bzw. −a hintereinander, leicht seitlich versetzt
        if (cbChain.checked && k !== 0) {
          var n = Math.floor(Math.abs(k) + 1e-9), sg = k > 0 ? 1 : -1, off = [-a[1] / La, a[0] / La];
          for (var i = 0; i < n; i++) {
            var p0 = [off[0] + sg * i * a[0], off[1] + sg * i * a[1]], p1 = [p0[0] + sg * a[0], p0[1] + sg * a[1]];
            b1.arrow(p0, p1, 'copy', null, 2.5);
          }
          var rest = Math.abs(k) - n;
          if (rest > 1e-9) {
            var q0 = [off[0] + sg * n * a[0], off[1] + sg * n * a[1]];
            b1.arrow(q0, [q0[0] + sg * rest * a[0], q0[1] + sg * rest * a[1]], 'copy', null, 2.5);
          }
        }
        // längerer Pfeil zuerst, damit der kürzere sichtbar bleibt
        var drawKa = function () { if (k !== 0) b1.arrow(O, ka, 'res', null, 6); };
        var drawA = function () { b1.arrow(O, a, 'main', null, 3.5); };
        if (Math.abs(k) >= 1) { drawKa(); drawA(); } else { drawA(); drawKa(); }
        // a-Beschriftung links vom Pfeil, k · a rechts davon (bezogen auf die Richtung von a)
        b1.vlabel(O, a, 'a', 'main', -1);
        if (k !== 0 && k !== 1) klabel(b1, O, ka, fmt(k), 'res', k > 0 ? 1 : -1);
      }
      b1.point(O, 'O', 'o', -16, -10);
      b1.handle(function () { return a; }, function (v) { a = v; if (!a[0] && !a[1]) a = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      $('v-mul-out').innerHTML = '<div class="vrow">k = ' + nice(k) + ', &nbsp;' + vec('a') + ' = ' + col(a.map(fmt)) + '</div>' +
        lines(mulSteps(k, a, 'a')) + '<p class="hint">' + effect(k) + '</p>';
    };
    kR.addEventListener('input', function () { kIn.value = fmt(Number(kR.value)); draw1(); });
    kIn.addEventListener('input', function () { var v = parseQ(kIn.value); if (isFinite(v)) kR.value = v; draw1(); });
    [cbChain, cbSnap].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap && cbSnap.checked) { a = [Math.round(a[0]), Math.round(a[1])]; if (!a[0] && !a[1]) a = [1, 0]; }
      draw1();
    }); });
    draw1();
    window.addEventListener('resize', function () { if (!b1.dragging) draw1(); });
  }

  // ---------- Grafik 2: parallel? ----------
  var s2 = $('v-par');
  if (s2) {
    var pa = [2, 1], pb = [-4, -2];
    var cbLine = $('p-line'), cbSnap2 = $('p-snap');
    var b2 = new V.Board(s2, { x0: -6, x1: 7, y0: -5, y1: 5, maxW: 640, snap: function () { return cbSnap2.checked; }, onChange: function () { draw2(); } });
    var draw2 = function () {
      b2.render();
      var O = [0, 0], L = Math.hypot(pa[0], pa[1]);
      if (cbLine.checked && L > 0) {
        var u = [pa[0] / L, pa[1] / L];
        b2.line([-30 * u[0], -30 * u[1]], [30 * u[0], 30 * u[1]], 'guide', null);
      }
      if (pb[0] || pb[1]) { b2.arrow(O, pb, 'res', null, 4); b2.vlabel(O, pb, 'b', 'res', -1); }
      if (L > 0) { b2.arrow(O, pa, 'main', null, 4); b2.vlabel(O, pa, 'a', 'main', 1); }
      b2.point(O, 'O', 'o', -16, -10);
      b2.handle(function () { return pa; }, function (v) { pa = v; if (!pa[0] && !pa[1]) pa = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      b2.handle(function () { return pb; }, function (v) { pb = v; }, 'hB', EN ? 'Tip of vector b' : 'Spitze von Vektor b');
      var r = parSteps(pa, pb, 'a', 'b');
      $('v-par-out').innerHTML = '<div class="vrow">' + vec('a') + ' = ' + col(pa.map(fmt)) + ', &nbsp;' + vec('b') + ' = ' + col(pb.map(fmt)) + '</div>' +
        '<div class="vrow">' + (EN ? 'Factor k = b : a in each row:' : 'Faktor k = b : a in jeder Zeile:') + '</div>' +
        lines(r.lines) + parVerdict(r, 'a', 'b');
    };
    [cbLine, cbSnap2].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap2 && cbSnap2.checked) { pa = [Math.round(pa[0]), Math.round(pa[1])]; pb = [Math.round(pb[0]), Math.round(pb[1])]; if (!pa[0] && !pa[1]) pa = [1, 0]; }
      draw2();
    }); });
    draw2();
    window.addEventListener('resize', function () { if (!b2.dragging) draw2(); });
  }

  // ---------- Grafik 3: Mittelpunkt und Teilungspunkt ----------
  var s3 = $('v-mid');
  if (s3) {
    var A = [-2, -1], B = [4, 3];
    var tIn = $('d-t'), tR = $('d-tr'), cbSnap3 = $('d-snap');
    var b3 = new V.Board(s3, { x0: -5, x1: 7, y0: -4, y1: 6, maxW: 640, snap: function () { return cbSnap3.checked; }, onChange: function () { draw3(); } });
    var draw3 = function () {
      b3.render();
      var t = parseQ(tIn.value); if (!isFinite(t)) t = 0;
      var ab = [B[0] - A[0], B[1] - A[1]], T = [A[0] + t * ab[0], A[1] + t * ab[1]];
      if (ab[0] || ab[1]) {
        b3.arrow(A, B, 'copy', null, 2.5);
        b3.vlabel(A, B, 'AB', 'copy', -1);
        if (t !== 0) b3.arrow(A, T, 'main', null, 5);
      }
      b3.point(T, null, 'pT');
      var tp = b3.P(T);
      el('text', { x: tp[0] + 12, y: tp[1] + 22, 'class': 'ptl pT' }, b3.top, Math.abs(t - 0.5) < 1e-9 ? 'M' : 'T');
      b3.handle(function () { return A; }, function (v) { A = v; }, 'hA', EN ? 'Point A' : 'Punkt A');
      b3.handle(function () { return B; }, function (v) { B = v; }, 'hB', EN ? 'Point B' : 'Punkt B');
      var la = b3.P(A), lb = b3.P(B);
      el('text', { x: la[0] - 14, y: la[1] + 24, 'class': 'ptl pA' }, b3.top, 'A');
      el('text', { x: lb[0] + 12, y: lb[1] - 14, 'class': 'ptl pB' }, b3.top, 'B');
      $('v-mid-out').innerHTML = midSteps(A, B, t);
    };
    tR.addEventListener('input', function () { tIn.value = fmt(Number(tR.value)); draw3(); });
    tIn.addEventListener('input', function () { var v = parseQ(tIn.value); if (isFinite(v)) tR.value = v; draw3(); });
    cbSnap3.addEventListener('change', function () {
      if (cbSnap3.checked) { A = [Math.round(A[0]), Math.round(A[1])]; B = [Math.round(B[0]), Math.round(B[1])]; }
      draw3();
    });
    draw3();
    window.addEventListener('resize', function () { if (!b3.dragging) draw3(); });
  }
  function midSteps(A, B, t) {
    var ab = B.map(function (x, i) { return x - A[i]; });
    var tab = ab.map(function (x) { return t * x; }), T = A.map(function (x, i) { return x + tab[i]; });
    var half = Math.abs(t - 0.5) < 1e-9, name = half ? 'M' : 'T', tt = half ? '½' : nice(t);
    return lines([
      vec('AB') + ' = B − A = ' + col(B.map(function (x, i) { return nice(x) + ' − ' + pn(A[i]); })) + ' = ' + col(ab.map(nice)),
      name + ' = A + ' + tt + ' · ' + vec('AB'),
      '= ' + col(A.map(nice), 'ca') + ' + ' + tt + ' · ' + col(ab.map(nice)),
      '= ' + col(A.map(nice), 'ca') + ' + ' + col(tab.map(nice)),
      '<b>' + ptxt(name, T) + '</b>'
    ]);
  }

  // ---------- Rechner ----------
  var calc = $('s-calc');
  if (calc) {
    var mode = $('sc-mode'), dim = $('sc-dim'), out = $('sc-out');
    var rows = { k: $('sc-row-k'), a: $('sc-row-a'), b: $('sc-row-b'), A: $('sc-row-A'), B: $('sc-row-B'), t: $('sc-row-t') };
    function read(prefix) {
      var n = dim.value === '3' ? 3 : 2, r = [];
      for (var i = 0; i < n; i++) r.push(parseQ($(prefix + i).value));
      return r;
    }
    function layout() {
      var m = mode.value;
      calc.querySelectorAll('.vc-z').forEach(function (e) { e.hidden = dim.value !== '3'; });
      rows.k.hidden = m !== 'mal';
      rows.a.hidden = !(m === 'mal' || m === 'par');
      rows.b.hidden = m !== 'par';
      rows.A.hidden = !(m === 'mitte' || m === 'teil');
      rows.B.hidden = !(m === 'mitte' || m === 'teil');
      rows.t.hidden = m !== 'teil';
    }
    function run() {
      var m = mode.value;
      var bad = function () { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; };
      var has = function (arr) { return arr.every(function (x) { return isFinite(x); }); };
      if (m === 'mal') {
        var k = parseQ($('sc-k').value), a = read('sc-a');
        if (!has(a.concat([k]))) return bad();
        out.innerHTML = lines(mulSteps(k, a, 'a')) + '<p class="hint">' + effect(k) + '</p>';
      } else if (m === 'par') {
        var a2 = read('sc-a'), b2 = read('sc-b');
        if (!has(a2.concat(b2))) return bad();
        var r = parSteps(a2, b2, 'a', 'b');
        if (r.zero) { out.innerHTML = '<p class="warn">' + (EN ? 'a is the zero vector. Please enter a different vector a.' : 'a ist der Nullvektor. Bitte einen anderen Vektor a eingeben.') + '</p>'; return; }
        out.innerHTML = '<div class="vrow">' + (EN ? 'Factor k = b : a in each row:' : 'Faktor k = b : a in jeder Zeile:') + '</div>' + lines(r.lines) + parVerdict(r, 'a', 'b');
      } else {
        var A2 = read('sc-A'), B2 = read('sc-B'), t = m === 'mitte' ? 0.5 : parseQ($('sc-t').value);
        if (!has(A2.concat(B2, [t]))) return bad();
        var html = midSteps(A2, B2, t);
        if (m === 'mitte') html += '<p class="hint">' + (EN ? 'Shortcut: M = ½ · (A + B), i.e. the average of the coordinates.' : 'Kurzweg: M = ½ · (A + B), also der Mittelwert der Koordinaten.') + '</p>';
        out.innerHTML = html;
      }
    }
    mode.addEventListener('change', function () { layout(); run(); });
    dim.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
