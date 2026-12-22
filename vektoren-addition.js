// Vektoren: Addition und Subtraktion (Spitze an Schaft, Parallelogramm, a − b = a + (−b)). Braucht vektoren.js (window.VEK).
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, col = V.col, vec = V.vec, fmt = V.fmt, par = V.par, parse = V.parse;
  function $(id) { return document.getElementById(id); }
  function lines(arr) { return arr.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join(''); }
  function nz(v) { return v[0] || v[1]; }

  // Beschriftung wie "a + b" mit Pfeil über jedem Buchstaben
  function slabel(bd, p, q, txt, cls, side) {
    var A = bd.P(p), B = bd.P(q), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, s = side || 1;
    var x = mx + (-dy / L) * 24 * s, y = my + (dx / L) * 24 * s;
    var parts = txt.split(' '), w = parts.map(function (t) { return /^[a-z]$/.test(t) ? 11 : t.length > 1 ? 18 : 16; });
    var tot = w.reduce(function (u, v) { return u + v; }, 0), cx = x - tot / 2;
    var g = el('g', { 'class': 'vlabel ' + (cls || '') }, bd.top);
    parts.forEach(function (t, i) {
      var c = cx + w[i] / 2;
      el('text', { x: c, y: y + 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, t);
      var m = t.match(/[a-z]$/);
      if (m) {
        var lx = t.length > 1 ? c + 3 : c;
        el('line', { x1: lx - 5, y1: y - 11, x2: lx + 3, y2: y - 11 }, g);
        el('polygon', { points: [lx + 7, y - 11, lx + 2, y - 14, lx + 2, y - 8].join(',') }, g);
      }
      cx += w[i];
    });
  }

  // a ± b mit Rechenweg (op = '+' oder '−')
  function sumSteps(a, b, op, nA, nB) {
    var s = op === '+' ? 1 : -1, r = a.map(function (x, i) { return x + s * b[i]; });
    return [
      vec(nA) + ' ' + op + ' ' + vec(nB) + ' = ' + col(a.map(fmt), 'cva') + ' ' + op + ' ' + col(b.map(fmt), 'cvb'),
      '= ' + col(a.map(function (x, i) { return fmt(x) + ' ' + op + ' ' + par(b[i]); })) + ' = <b>' + col(r.map(fmt)) + '</b>'
    ];
  }

  // ---------- Grafik 1: a + b, Spitze an Schaft (Startpunkt frei wählbar) ----------
  var s1 = $('v-add');
  if (s1) {
    var S = [-2, 0], a = [4, 1], b = [1, 3];
    var cbPar = $('a-par'), cbSnap = $('a-snap');
    var b1 = new V.Board(s1, { x0: -4, x1: 8, y0: -3, y1: 7, maxW: 640, snap: function () { return cbSnap.checked; }, onChange: function () { draw1(); } });
    var draw1 = function () {
      b1.render();
      var A = [S[0] + a[0], S[1] + a[1]], T = [A[0] + b[0], A[1] + b[1]], Bs = [S[0] + b[0], S[1] + b[1]];
      if (cbPar.checked) {
        b1.arrow(S, Bs, 'bcopy', null, 2.5);
        b1.arrow(Bs, T, 'acopy', null, 2.5);
      }
      if (nz([a[0] + b[0], a[1] + b[1]])) { b1.arrow(S, T, 'sum', null, 5); slabel(b1, S, T, 'a + b', 'sum', cbPar.checked ? 1 : -1); }
      b1.arrow(S, A, 'main', null, 4); b1.vlabel(S, A, 'a', 'main', -1);
      b1.arrow(A, T, 'res', null, 4); b1.vlabel(A, T, 'b', 'res', -1);
      b1.handle(function () { return S; }, function (v) { S = v; }, 'hS', EN ? 'Start of vector a' : 'Anfang von Vektor a');
      b1.handle(function () { return A; }, function (v) { a = [v[0] - S[0], v[1] - S[1]]; if (!nz(a)) a = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      b1.handle(function () { return T; }, function (v) { b = [v[0] - A[0], v[1] - A[1]]; if (!nz(b)) b = [0, 1]; }, 'hB', EN ? 'Tip of vector b' : 'Spitze von Vektor b');
      $('v-add-out').innerHTML = '<div class="vrow">' + vec('a') + ' = ' + col(a.map(fmt), 'cva') + ', &nbsp;' + vec('b') + ' = ' + col(b.map(fmt), 'cvb') + '</div>' + lines(sumSteps(a, b, '+', 'a', 'b'));
    };
    [cbPar, cbSnap].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap && cbSnap.checked) { S = S.map(Math.round); a = a.map(Math.round); b = b.map(Math.round); if (!nz(a)) a = [1, 0]; if (!nz(b)) b = [0, 1]; }
      draw1();
    }); });
    draw1();
    window.addEventListener('resize', function () { if (!b1.dragging) draw1(); });
  }

  // ---------- Grafik 2: a − b = a + (−b): b umdrehen, dann Spitze an Schaft ----------
  var s2 = $('v-sub');
  if (s2) {
    var S2 = [-3, 1], sa = [5, 3], R = [5, -3], sb = [1, 3];
    var cbOrig = $('s-orig'), cbSnap2 = $('s-snap');
    var b2 = new V.Board(s2, { x0: -4, x1: 8, y0: -4, y1: 6, maxW: 640, snap: function () { return cbSnap2.checked; }, onChange: function () { draw2(); } });
    var draw2 = function () {
      b2.render();
      var A = [S2[0] + sa[0], S2[1] + sa[1]], E = [A[0] - sb[0], A[1] - sb[1]], Rt = [R[0] + sb[0], R[1] + sb[1]];
      // der Vektor b an seinem eigenen Platz (zum Ziehen), daneben umgedreht
      if (cbOrig.checked) {
        b2.arrow(R, Rt, 'res', null, 3.5); b2.vlabel(R, Rt, 'b', 'res', 1);
      }
      if (nz([sa[0] - sb[0], sa[1] - sb[1]])) { b2.arrow(S2, E, 'sum', null, 5); slabel(b2, S2, E, 'a − b', 'sum', 1); }
      b2.arrow(S2, A, 'main', null, 4); b2.vlabel(S2, A, 'a', 'main', -1);
      b2.arrow(A, E, 'neg', null, 4); slabel(b2, A, E, '−b', 'neg', -1);
      b2.handle(function () { return S2; }, function (v) { S2 = v; }, 'hS', EN ? 'Start of vector a' : 'Anfang von Vektor a');
      b2.handle(function () { return A; }, function (v) { sa = [v[0] - S2[0], v[1] - S2[1]]; if (!nz(sa)) sa = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      // Spitze von −b ziehen: legt b fest (umgekehrt)
      b2.handle(function () { return E; }, function (v) { sb = [A[0] - v[0], A[1] - v[1]]; if (!nz(sb)) sb = [0, 1]; }, 'hB', EN ? 'Tip of −b' : 'Spitze von −b');
      var nb = sb.map(function (x) { return -x; });
      $('v-sub-out').innerHTML = '<div class="vrow">' + vec('a') + ' = ' + col(sa.map(fmt), 'cva') + ', &nbsp;' + vec('b') + ' = ' + col(sb.map(fmt), 'cvb') + '</div>' +
        '<div class="vrow">' + (EN ? 'Reverse b: ' : 'b umdrehen: ') + '−' + vec('b') + ' = ' + col(nb.map(fmt), 'cvb') + '</div>' +
        lines([
          vec('a') + ' − ' + vec('b') + ' = ' + vec('a') + ' + (−' + vec('b') + ') = ' + col(sa.map(fmt), 'cva') + ' + ' + col(nb.map(fmt), 'cvb'),
          '= ' + col(sa.map(function (x, i) { return fmt(x) + ' + ' + par(nb[i]); })) + ' = <b>' + col(sa.map(function (x, i) { return fmt(x + nb[i]); })) + '</b>'
        ]);
    };
    [cbOrig, cbSnap2].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap2 && cbSnap2.checked) { S2 = S2.map(Math.round); sa = sa.map(Math.round); sb = sb.map(Math.round); if (!nz(sa)) sa = [1, 0]; if (!nz(sb)) sb = [0, 1]; }
      draw2();
    }); });
    draw2();
    window.addEventListener('resize', function () { if (!b2.dragging) draw2(); });
  }

  // ---------- Rechner ----------
  var calc = $('a-calc');
  if (calc) {
    var mode = $('ac-mode'), dim = $('ac-dim'), out = $('ac-out');
    function read(prefix) {
      var n = dim.value === '3' ? 3 : 2, r = [];
      for (var i = 0; i < n; i++) r.push(parse($(prefix + i).value));
      return r;
    }
    function layout() {
      calc.querySelectorAll('.vc-z').forEach(function (e) { e.hidden = dim.value !== '3'; });
      $('ac-row-c').hidden = mode.value !== 'abc';
    }
    function run() {
      var m = mode.value, a = read('ac-a'), b = read('ac-b'), c = read('ac-c');
      var all = m === 'abc' ? a.concat(b, c) : a.concat(b);
      if (all.some(function (x) { return !isFinite(x); })) { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; return; }
      if (m === 'add') out.innerHTML = lines(sumSteps(a, b, '+', 'a', 'b'));
      else if (m === 'sub') out.innerHTML = lines(sumSteps(a, b, '−', 'a', 'b'));
      else if (m === 'bsa') out.innerHTML = lines(sumSteps(b, a, '−', 'b', 'a')) + '<p class="hint">' + (EN ? 'b − a is the opposite vector of a − b: every row has the opposite sign.' : 'b − a ist der Gegenvektor von a − b: jede Zeile hat das umgekehrte Vorzeichen.') + '</p>';
      else {
        var r = a.map(function (x, i) { return x + b[i] + c[i]; });
        out.innerHTML = lines([
          vec('a') + ' + ' + vec('b') + ' + ' + vec('c') + ' = ' + col(a.map(fmt), 'cva') + ' + ' + col(b.map(fmt), 'cvb') + ' + ' + col(c.map(fmt)),
          '= ' + col(a.map(function (x, i) { return fmt(x) + ' + ' + par(b[i]) + ' + ' + par(c[i]); })) + ' = <b>' + col(r.map(fmt)) + '</b>'
        ]) + '<p class="hint">' + (EN ? 'Graphically: all three arrows tip to tail, the sum goes from the start to the very end.' : 'Grafisch: alle drei Pfeile Spitze an Schaft, die Summe geht vom Anfang bis ganz ans Ende.') + '</p>';
      }
    }
    mode.addEventListener('change', function () { layout(); run(); });
    dim.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
