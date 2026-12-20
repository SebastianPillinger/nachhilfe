// Vektoren: Gerade in Parameterform X = P + t · a, Gerade durch zwei Punkte, Punktprobe, Umrechnung zu y = k · x + d.
// Braucht vektoren.js (window.VEK).
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, col = V.col, vec = V.vec, fmt = V.fmt;
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function bruch(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function nice(x) {
    if (isInt(x * 100)) return fmt(x);
    for (var d = 2; d <= 12; d++) if (isInt(x * d)) { var n = Math.round(x * d), g = gcd(n, d); return (n < 0 ? '−' : '') + bruch(Math.abs(n) / g, d / g); }
    return fmt(x);
  }
  function exact(x) { if (isInt(x * 100)) return true; for (var d = 2; d <= 12; d++) if (isInt(x * d)) return true; return false; }
  function pn(x) { return x < 0 ? '(' + nice(x) + ')' : nice(x); }
  function parseQ(s) {
    s = String(s).replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (s.indexOf('/') > 0) { var p = s.split('/'); if (p.length !== 2) return NaN; var z = parseFloat(p[0]), n = parseFloat(p[1]); return (!isFinite(z) || !isFinite(n) || n === 0) ? NaN : z / n; }
    return s === '' ? NaN : Number(s);
  }
  function lines(arr) { return arr.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join(''); }
  function ptxt(name, arr) { return name + ' ' + (arr.every(exact) ? '=' : '≈') + ' (' + arr.map(nice).join(' | ') + ')'; }
  function nz(v) { return v.some(function (x) { return x !== 0; }); }
  // "g: X = (1 | 2) + t · (3, 1)" als HTML mit Spaltenvektoren
  function geq(P, a) { return 'g: X = ' + col(P.map(nice), 'ca') + ' + t · ' + col(a.map(nice), 'cb'); }
  // ganze Gerade als Hilfslinie zeichnen
  function fullLine(b, P, a, cls) {
    var L = Math.hypot(a[0], a[1]); if (!L) return;
    var u = [a[0] / L, a[1] / L];
    b.line([P[0] - 40 * u[0], P[1] - 40 * u[1]], [P[0] + 40 * u[0], P[1] + 40 * u[1]], cls || 'gline', null);
  }
  function label(b, p, txt, cls, dx, dy) { var q = b.P(p); el('text', { x: q[0] + dx, y: q[1] + dy, 'class': 'ptl ' + cls }, b.top, txt); }

  // X = P + t · a mit Rechenweg
  function pointSteps(P, a, t) {
    var X = P.map(function (x, i) { return x + t * a[i]; });
    return lines([
      'X = ' + col(P.map(nice), 'ca') + ' + ' + nice(t) + ' · ' + col(a.map(nice), 'cb'),
      '= ' + col(P.map(function (x, i) { return nice(x) + ' + ' + nice(t) + ' · ' + pn(a[i]); })),
      '<b>' + ptxt('X', X) + '</b>'
    ]);
  }
  // Punktprobe: gibt es ein t mit Q = P + t · a?
  function probeSteps(P, a, Q) {
    var ax = ['x', 'y', 'z'], out = [], ts = [], ok = true;
    out.push(col(Q.map(nice)) + ' = ' + col(P.map(nice), 'ca') + ' + t · ' + col(a.map(nice), 'cb'));
    for (var i = 0; i < P.length; i++) {
      if (a[i] !== 0) {
        var t = (Q[i] - P[i]) / a[i]; ts.push(t);
        out.push(ax[i] + ': &nbsp;' + nice(Q[i]) + ' = ' + nice(P[i]) + ' + ' + pn(a[i]) + ' · t &nbsp;⇒&nbsp; t ' + (exact(t) ? '=' : '≈') + ' <b>' + nice(t) + '</b>');
      } else if (Q[i] === P[i]) {
        out.push(ax[i] + ': &nbsp;' + nice(Q[i]) + ' = ' + nice(P[i]) + ' + 0 · t &nbsp;' + (EN ? 'true for every t' : 'stimmt für jedes t'));
      } else {
        ok = false;
        out.push(ax[i] + ': &nbsp;' + nice(Q[i]) + ' = ' + nice(P[i]) + ' + 0 · t &nbsp;' + (EN ? 'impossible' : 'geht nicht'));
      }
    }
    if (ok && ts.length) ts.forEach(function (t) { if (Math.abs(t - ts[0]) > 1e-9) ok = false; });
    var html = lines(out);
    html += ok
      ? '<p class="hint">' + (EN ? 'Same t in every row' : 'In jeder Zeile dasselbe t') + (ts.length ? ' (t = ' + nice(ts[0]) + ')' : '') + (EN ? ', so Q <strong>lies on</strong> g.' : ', also <strong>liegt</strong> Q auf g.') + '</p>'
      : '<p class="warn">' + (EN ? 'No single t fits every row, so Q does <strong>not</strong> lie on g.' : 'Kein gemeinsames t für alle Zeilen, also liegt Q <strong>nicht</strong> auf g.') + '</p>';
    return { html: html, ok: ok };
  }
  // Parameterform → y = k · x + d
  function toFunc(P, a) {
    if (a[0] === 0) return '<p class="warn">' + (EN ? 'The direction vector has x = 0: the line is vertical (x = ' + nice(P[0]) + '). A vertical line is not a function, so there is no y = k · x + d.' : 'Der Richtungsvektor hat x = 0: Die Gerade ist senkrecht (x = ' + nice(P[0]) + '). Eine senkrechte Gerade ist keine Funktion, also gibt es kein y = k · x + d.') + '</p>';
    var k = a[1] / a[0], d = P[1] - k * P[0];
    return lines([
      'k = ' + bruch('y ' + (EN ? 'of' : 'von') + ' ' + vec('a'), 'x ' + (EN ? 'of' : 'von') + ' ' + vec('a')) + ' = ' + bruch(nice(a[1]), nice(a[0])) + ' ' + (exact(k) ? '=' : '≈') + ' ' + nice(k),
      'd: &nbsp;' + nice(P[1]) + ' = ' + nice(k) + ' · ' + pn(P[0]) + ' + d &nbsp;⇒&nbsp; d ' + (exact(d) ? '=' : '≈') + ' ' + nice(d),
      '<b>y = ' + nice(k) + ' · x ' + (d < 0 ? '− ' + nice(-d) : '+ ' + nice(d)) + '</b>'
    ]);
  }
  // y = k · x + d → Parameterform
  function fromFunc(k, d) {
    return lines([
      'P = (0 | d) = (0 | ' + nice(d) + '), &nbsp;' + vec('a') + ' = ' + col(['1', 'k']) + ' = ' + col(['1', nice(k)]),
      '<b>' + geq([0, d], [1, k]) + '</b>'
    ]) + '<p class="hint">' + (EN ? 'Any multiple of the direction vector works too' : 'Jedes Vielfache des Richtungsvektors geht auch') +
      (!isInt(k) && exact(k) ? (function () { for (var q = 2; q <= 12; q++) if (isInt(k * q)) return (EN ? ', e.g. with whole numbers: ' : ', z. B. mit ganzen Zahlen: ') + col([String(q), nice(k * q)]); return ''; })() : '') + '.</p>';
  }

  // ---------- Grafik 1: X = P + t · a ----------
  var s1 = $('v-gp');
  if (s1) {
    var P = [1, 1], a = [2, 1];
    var tIn = $('g-t'), tR = $('g-tr'), cbLine = $('g-line'), cbSnap = $('g-snap');
    var b1 = new V.Board(s1, { x0: -6, x1: 8, y0: -4, y1: 6, maxW: 640, snap: function () { return cbSnap.checked; }, onChange: function () { draw1(); } });
    var draw1 = function () {
      b1.render();
      var t = parseQ(tIn.value); if (!isFinite(t)) t = 0;
      var A = [P[0] + a[0], P[1] + a[1]], X = [P[0] + t * a[0], P[1] + t * a[1]];
      if (cbLine.checked) {
        fullLine(b1, P, a);
        for (var i = -4; i <= 4; i++) {
          var Q = [P[0] + i * a[0], P[1] + i * a[1]], q = b1.P(Q);
          el('circle', { cx: q[0], cy: q[1], r: 3, 'class': 'tickdot2' }, b1.layer);
          if (i !== 0 && i !== 1) el('text', { x: q[0] + 6, y: q[1] + 16, 'class': 'tlab' }, b1.layer, 't = ' + String(i).replace('-', '−'));
        }
      }
      if (t !== 0) b1.arrow(P, X, 'tvec', null, 5);
      b1.arrow(P, A, 'res', null, 3.5); b1.vlabel(P, A, 'a', 'res', -1);
      b1.point(X, null, 'pX'); label(b1, X, 'X', 'pX', 10, -12);
      b1.handle(function () { return P; }, function (v) { P = v; }, 'hA', EN ? 'Point P' : 'Punkt P');
      b1.handle(function () { return A; }, function (v) { a = [v[0] - P[0], v[1] - P[1]]; if (!nz(a)) a = [1, 0]; }, 'hB', EN ? 'Tip of direction vector a' : 'Spitze von Richtungsvektor a');
      label(b1, P, 'P', 'pA', -16, 24);
      $('v-gp-out').innerHTML = '<div class="vrow">' + geq(P, a) + '</div><div class="vrow">t = ' + nice(t) + '</div>' + pointSteps(P, a, t);
    };
    tR.addEventListener('input', function () { tIn.value = fmt(Number(tR.value)); draw1(); });
    tIn.addEventListener('input', function () { var v = parseQ(tIn.value); if (isFinite(v)) tR.value = v; draw1(); });
    [cbLine, cbSnap].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap && cbSnap.checked) { P = P.map(Math.round); a = a.map(Math.round); if (!nz(a)) a = [1, 0]; }
      draw1();
    }); });
    draw1();
    window.addEventListener('resize', function () { if (!b1.dragging) draw1(); });
  }

  // ---------- Grafik 2: Gerade durch zwei Punkte ----------
  var s2 = $('v-g2');
  if (s2) {
    var A2 = [-2, -1], B2 = [4, 2];
    var cbSnap2 = $('g2-snap');
    var b2 = new V.Board(s2, { x0: -6, x1: 8, y0: -4, y1: 6, maxW: 640, snap: function () { return cbSnap2.checked; }, onChange: function () { draw2(); } });
    var draw2 = function () {
      b2.render();
      var ab = [B2[0] - A2[0], B2[1] - A2[1]];
      if (nz(ab)) { fullLine(b2, A2, ab); b2.arrow(A2, B2, 'res', null, 4); b2.vlabel(A2, B2, 'AB', 'res', -1); }
      b2.handle(function () { return A2; }, function (v) { A2 = v; }, 'hA', EN ? 'Point A' : 'Punkt A');
      b2.handle(function () { return B2; }, function (v) { B2 = v; }, 'hB', EN ? 'Point B' : 'Punkt B');
      label(b2, A2, 'A', 'pA', -16, 24); label(b2, B2, 'B', 'pB', 12, -14);
      if (!nz(ab)) { $('v-g2-out').innerHTML = '<p class="warn">' + (EN ? 'A and B are the same point. Through one point there are infinitely many lines.' : 'A und B sind derselbe Punkt. Durch einen Punkt gehen unendlich viele Geraden.') + '</p>'; return; }
      $('v-g2-out').innerHTML = lines([
        vec('AB') + ' = B − A = ' + col(B2.map(function (x, i) { return nice(x) + ' − ' + pn(A2[i]); })) + ' = ' + col(ab.map(nice), 'cb'),
        '<b>' + geq(A2, ab) + '</b>'
      ]);
    };
    cbSnap2.addEventListener('change', function () { if (cbSnap2.checked) { A2 = A2.map(Math.round); B2 = B2.map(Math.round); } draw2(); });
    draw2();
    window.addEventListener('resize', function () { if (!b2.dragging) draw2(); });
  }

  // ---------- Grafik 3: Punktprobe ----------
  var s3 = $('v-gq');
  if (s3) {
    var P3 = [-2, 0], a3 = [2, 1], Q3 = [4, 3];
    var b3 = new V.Board(s3, { x0: -6, x1: 8, y0: -4, y1: 6, maxW: 640, snap: function () { return true; }, onChange: function () { draw3(); } });
    var draw3 = function () {
      b3.render();
      fullLine(b3, P3, a3);
      b3.arrow(P3, [P3[0] + a3[0], P3[1] + a3[1]], 'res', null, 3.5); b3.vlabel(P3, [P3[0] + a3[0], P3[1] + a3[1]], 'a', 'res', -1);
      b3.point(P3, null, 'pA'); label(b3, P3, 'P', 'pA', -16, 24);
      b3.handle(function () { return Q3; }, function (v) { Q3 = v; }, 'hQ', EN ? 'Point Q' : 'Punkt Q');
      label(b3, Q3, 'Q', 'pQ', 12, -14);
      $('v-gq-out').innerHTML = '<div class="vrow">' + geq(P3, a3) + ', &nbsp;Q = (' + Q3.map(nice).join(' | ') + ')</div>' + probeSteps(P3, a3, Q3).html;
    };
    draw3();
    window.addEventListener('resize', function () { if (!b3.dragging) draw3(); });
  }

  // ---------- Rechner ----------
  var calc = $('g-calc');
  if (calc) {
    var mode = $('gc-mode'), dim = $('gc-dim'), out = $('gc-out');
    var rows = { P: $('gc-row-P'), a: $('gc-row-a'), A: $('gc-row-A'), B: $('gc-row-B'), Q: $('gc-row-Q'), t: $('gc-row-t'), kd: $('gc-row-kd') };
    function read(prefix) { var n = dim.value === '3' ? 3 : 2, r = []; for (var i = 0; i < n; i++) r.push(parseQ($(prefix + i).value)); return r; }
    var USE = { punkt: ['P', 'a', 't'], zwei: ['A', 'B'], probe: ['P', 'a', 'Q'], tofunc: ['P', 'a'], fromfunc: ['kd'] };
    function layout() {
      var m = mode.value, d2 = m === 'tofunc' || m === 'fromfunc';
      dim.disabled = d2; if (d2) dim.value = '2';
      calc.querySelectorAll('.vc-z').forEach(function (e) { e.hidden = dim.value !== '3'; });
      Object.keys(rows).forEach(function (k) { rows[k].hidden = USE[m].indexOf(k) < 0; });
    }
    function run() {
      var m = mode.value, P = read('gc-P'), a = read('gc-a'), A = read('gc-A'), B = read('gc-B'), Q = read('gc-Q'), t = parseQ($('gc-t').value), k = parseQ($('gc-k').value), d = parseQ($('gc-d').value);
      var need = { punkt: P.concat(a, [t]), zwei: A.concat(B), probe: P.concat(a, Q), tofunc: P.concat(a), fromfunc: [k, d] }[m];
      if (need.some(function (x) { return !isFinite(x); })) { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; return; }
      var noDir = '<p class="warn">' + (EN ? 'The direction vector must not be the zero vector.' : 'Der Richtungsvektor darf nicht der Nullvektor sein.') + '</p>';
      if (m === 'punkt') { if (!nz(a)) { out.innerHTML = noDir; return; } out.innerHTML = '<div class="vrow">' + geq(P, a) + '</div>' + pointSteps(P, a, t); }
      else if (m === 'zwei') {
        var ab = B.map(function (x, i) { return x - A[i]; });
        if (!nz(ab)) { out.innerHTML = '<p class="warn">' + (EN ? 'A and B must be different points.' : 'A und B müssen verschiedene Punkte sein.') + '</p>'; return; }
        out.innerHTML = lines([vec('AB') + ' = B − A = ' + col(B.map(function (x, i) { return nice(x) + ' − ' + pn(A[i]); })) + ' = ' + col(ab.map(nice), 'cb'), '<b>' + geq(A, ab) + '</b>']);
      }
      else if (m === 'probe') { if (!nz(a)) { out.innerHTML = noDir; return; } out.innerHTML = probeSteps(P, a, Q).html; }
      else if (m === 'tofunc') { if (!nz(a)) { out.innerHTML = noDir; return; } out.innerHTML = '<div class="vrow">' + geq(P, a) + '</div>' + toFunc(P, a); }
      else out.innerHTML = fromFunc(k, d);
    }
    mode.addEventListener('change', function () { layout(); run(); });
    dim.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
