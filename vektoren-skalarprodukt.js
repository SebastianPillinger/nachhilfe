// Vektoren Teil 4: Skalarprodukt, rechtwinklig, Normalvektor (Kippregel), Winkel zwischen Vektoren.
// Braucht vektoren.js (window.VEK).
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, col = V.col, vec = V.vec, fmt = V.fmt, par = V.par, parse = V.parse;
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function eq(x) { return (isInt(x * 100) ? '= ' : '≈ ') + fmt(x); }
  function lines(arr) { return arr.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join(''); }
  function bruch(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function deg(x) { return fmt(x) + '°'; }

  // a · b mit Rechenweg
  function dotSteps(a, b, nA, nB) {
    var d = dot(a, b);
    return { d: d, lines: [
      vec(nA) + ' · ' + vec(nB) + ' = ' + col(a.map(fmt)) + ' · ' + col(b.map(fmt)),
      '= ' + a.map(function (x, i) { return par(x) + ' · ' + par(b[i]); }).join(' + '),
      '= ' + a.map(function (x, i) { return par(x * b[i]); }).join(' + ') + ' = <b>' + fmt(d) + '</b>'
    ] };
  }
  function sign(d) {
    if (Math.abs(d) < 1e-9) return EN ? 'a · b = 0, so the vectors are <strong>perpendicular</strong> (90°).' : 'a · b = 0, also stehen die Vektoren <strong>normal</strong> aufeinander (90°).';
    return d > 0
      ? (EN ? 'a · b > 0: the angle is less than 90°.' : 'a · b > 0: Der Winkel ist kleiner als 90°.')
      : (EN ? 'a · b < 0: the angle is greater than 90°.' : 'a · b < 0: Der Winkel ist größer als 90°.');
  }
  // Winkel mit Rechenweg
  function angleSteps(a, b) {
    var d = dot(a, b), la = len(a), lb = len(b), c = d / (la * lb);
    c = Math.max(-1, Math.min(1, c));
    var phi = Math.acos(c) * 180 / Math.PI;
    var sa = dot(a, a), sb = dot(b, b);
    function root(s, L) { return isInt(L) ? fmt(L) : '√' + fmt(s); }
    return { phi: phi, lines: [
      vec('a') + ' · ' + vec('b') + ' = ' + a.map(function (x, i) { return par(x) + ' · ' + par(b[i]); }).join(' + ') + ' = ' + fmt(d),
      '|' + vec('a') + '| = √(' + a.map(function (x) { return par(x) + '²'; }).join(' + ') + ') ' + (isInt(la) ? '= ' + fmt(la) : '= √' + fmt(sa)),
      '|' + vec('b') + '| = √(' + b.map(function (x) { return par(x) + '²'; }).join(' + ') + ') ' + (isInt(lb) ? '= ' + fmt(lb) : '= √' + fmt(sb)),
      'cos φ = ' + bruch(fmt(d), root(sa, la) + ' · ' + root(sb, lb)) + ' ' + eq(c),
      '<b>φ ' + eq(phi).replace(/^([=≈]) /, '$1 ') + '°</b>'
    ] };
  }

  // Winkelbogen bzw. rechter Winkel bei O
  function arc(b, a, c, cls) {
    var O = b.P([0, 0]), r = 30;
    var t1 = Math.atan2(a[1], a[0]), t2 = Math.atan2(c[1], c[0]);
    var dt = t2 - t1; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI;
    if (Math.abs(Math.abs(dt) - Math.PI / 2) < 1e-6) {
      var u = [Math.cos(t1), Math.sin(t1)], v = [Math.cos(t2), Math.sin(t2)], s = 16;
      var p1 = [O[0] + u[0] * s, O[1] - u[1] * s], p3 = [O[0] + v[0] * s, O[1] - v[1] * s], p2 = [p1[0] + v[0] * s, p1[1] - v[1] * s];
      el('polyline', { points: [p1, p2, p3].map(function (p) { return p.join(','); }).join(' '), 'class': 'rangle' }, b.layer);
      var m = [O[0] + (u[0] + v[0]) * 7, O[1] - (u[1] + v[1]) * 7];
      el('circle', { cx: m[0], cy: m[1], r: 2.2, 'class': 'rdot' }, b.layer);
      return;
    }
    var x1 = O[0] + r * Math.cos(t1), y1 = O[1] - r * Math.sin(t1), x2 = O[0] + r * Math.cos(t1 + dt), y2 = O[1] - r * Math.sin(t1 + dt);
    el('path', { d: 'M' + O[0] + ',' + O[1] + ' L' + x1 + ',' + y1 + ' A' + r + ',' + r + ' 0 0 ' + (dt > 0 ? 0 : 1) + ' ' + x2 + ',' + y2 + ' Z', 'class': cls || 'warc' }, b.layer);
    var tm = t1 + dt / 2;
    el('text', { x: O[0] + (r + 14) * Math.cos(tm), y: O[1] - (r + 14) * Math.sin(tm), 'class': 'phil', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, b.top, 'φ');
  }

  // ---------- Grafik 1: a · b und rechter Winkel ----------
  var s1 = $('v-dot');
  if (s1) {
    var a = [3, 1], bb = [-1, 3];
    var cbSnap = $('d-snap');
    var b1 = new V.Board(s1, { x0: -5, x1: 5, y0: -4, y1: 5, maxW: 620, snap: function () { return cbSnap.checked; }, onChange: function () { draw1(); } });
    var draw1 = function () {
      b1.render();
      var O = [0, 0], d = dot(a, bb);
      if (Math.abs(d) < 1e-9 && len(a) > 0 && len(bb) > 0) arc(b1, a, bb);
      b1.arrow(O, a, 'main', null, 4); b1.vlabel(O, a, 'a', 'main', -1);
      b1.arrow(O, bb, 'res', null, 4); b1.vlabel(O, bb, 'b', 'res', 1);
      b1.point(O, 'O', 'o', -16, 16);
      b1.handle(function () { return a; }, function (v) { a = v; if (!a[0] && !a[1]) a = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      b1.handle(function () { return bb; }, function (v) { bb = v; if (!bb[0] && !bb[1]) bb = [0, 1]; }, 'hB', EN ? 'Tip of vector b' : 'Spitze von Vektor b');
      var r = dotSteps(a, bb, 'a', 'b');
      $('v-dot-out').innerHTML = lines(r.lines) + '<p class="hint">' + sign(r.d) + '</p>';
    };
    cbSnap.addEventListener('change', function () {
      if (cbSnap.checked) { a = a.map(Math.round); bb = bb.map(Math.round); if (!a[0] && !a[1]) a = [1, 0]; if (!bb[0] && !bb[1]) bb = [0, 1]; }
      draw1();
    });
    draw1();
    window.addEventListener('resize', function () { if (!b1.dragging) draw1(); });
  }

  // ---------- Grafik 2: Normalvektor mit der Kippregel ----------
  var s2 = $('v-kipp');
  if (s2) {
    var k = [4, 2];
    var cbTwo = $('k-two');
    var b2 = new V.Board(s2, { x0: -5, x1: 5, y0: -4, y1: 5, maxW: 620, snap: function () { return true; }, onChange: function () { draw2(); } });
    var draw2 = function () {
      b2.render();
      var O = [0, 0], n = [-k[1], k[0]], n2 = [k[1], -k[0]];
      arc(b2, k, n);
      b2.arrow(O, k, 'main', null, 4); b2.vlabel(O, k, 'a', 'main', -1);
      b2.arrow(O, n, 'unit', null, 4); b2.vlabel(O, n, 'n', 'unit', 1);
      if (cbTwo.checked) { b2.arrow(O, n2, 'unit2', null, 3); b2.vlabel(O, n2, 'n', 'unit2', -1); }
      b2.point(O, 'O', 'o', -16, 16);
      b2.handle(function () { return k; }, function (v) { k = v; if (!k[0] && !k[1]) k = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      var out = lines([
        vec('a') + ' = ' + col(k.map(fmt)) + ' &nbsp;⇒&nbsp; ' + vec('n') + ' = ' + col([fmt(-k[1]), fmt(k[0])]),
        (EN ? 'Check: ' : 'Probe: ') + vec('a') + ' · ' + vec('n') + ' = ' + par(k[0]) + ' · ' + par(-k[1]) + ' + ' + par(k[1]) + ' · ' + par(k[0]) + ' = ' + fmt(dot(k, n))
      ]);
      if (cbTwo.checked) out += lines([(EN ? 'Other way round: ' : 'Andersherum gekippt: ') + vec('n') + ' = ' + col([fmt(k[1]), fmt(-k[0])])]);
      $('v-kipp-out').innerHTML = out;
    };
    cbTwo.addEventListener('change', draw2);
    draw2();
    window.addEventListener('resize', function () { if (!b2.dragging) draw2(); });
  }

  // ---------- Grafik 3: Winkel ----------
  var s3 = $('v-ang');
  if (s3) {
    var wa = [4, 1], wb = [1, 3];
    var cbSnap3 = $('w-snap');
    var b3 = new V.Board(s3, { x0: -5, x1: 5, y0: -4, y1: 5, maxW: 620, snap: function () { return cbSnap3.checked; }, onChange: function () { draw3(); } });
    var draw3 = function () {
      b3.render();
      var O = [0, 0];
      arc(b3, wa, wb);
      b3.arrow(O, wa, 'main', null, 4); b3.vlabel(O, wa, 'a', 'main', -1);
      b3.arrow(O, wb, 'res', null, 4); b3.vlabel(O, wb, 'b', 'res', 1);
      b3.point(O, 'O', 'o', -16, 16);
      b3.handle(function () { return wa; }, function (v) { wa = v; if (!wa[0] && !wa[1]) wa = [1, 0]; }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      b3.handle(function () { return wb; }, function (v) { wb = v; if (!wb[0] && !wb[1]) wb = [0, 1]; }, 'hB', EN ? 'Tip of vector b' : 'Spitze von Vektor b');
      $('v-ang-out').innerHTML = lines(angleSteps(wa, wb).lines);
    };
    cbSnap3.addEventListener('change', function () {
      if (cbSnap3.checked) { wa = wa.map(Math.round); wb = wb.map(Math.round); if (!wa[0] && !wa[1]) wa = [1, 0]; if (!wb[0] && !wb[1]) wb = [0, 1]; }
      draw3();
    });
    draw3();
    window.addEventListener('resize', function () { if (!b3.dragging) draw3(); });
  }

  // ---------- Rechner ----------
  var calc = $('p-calc');
  if (calc) {
    var mode = $('pc-mode'), dim = $('pc-dim'), out = $('pc-out');
    function read(prefix) {
      var n = dim.value === '3' ? 3 : 2, r = [];
      for (var i = 0; i < n; i++) r.push(parse($(prefix + i).value));
      return r;
    }
    function layout() {
      calc.querySelectorAll('.vc-z').forEach(function (e) { e.hidden = dim.value !== '3'; });
      $('pc-row-b').hidden = mode.value === 'normal';
    }
    function run() {
      var m = mode.value, a = read('pc-a'), b = read('pc-b');
      var all = m === 'normal' ? a : a.concat(b);
      if (all.some(function (x) { return !isFinite(x); })) { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; return; }
      if (m === 'dot' || m === 'normtest') {
        var r = dotSteps(a, b, 'a', 'b');
        var html = lines(r.lines);
        if (m === 'normtest') html += '<p class="hint">' + (Math.abs(r.d) < 1e-9
          ? (EN ? 'a · b = 0, so a and b are <strong>perpendicular</strong>.' : 'a · b = 0, also stehen a und b <strong>normal</strong> aufeinander.')
          : (EN ? 'a · b ≠ 0, so a and b are <strong>not perpendicular</strong>.' : 'a · b ≠ 0, also stehen a und b <strong>nicht normal</strong> aufeinander.')) + '</p>';
        else html += '<p class="hint">' + (EN ? 'The result is a number, not a vector.' : 'Das Ergebnis ist eine Zahl, kein Vektor.') + '</p>';
        out.innerHTML = html;
      } else if (m === 'angle') {
        if (len(a) === 0 || len(b) === 0) { out.innerHTML = '<p class="warn">' + (EN ? 'The zero vector has no direction, so there is no angle.' : 'Der Nullvektor hat keine Richtung, also gibt es keinen Winkel.') + '</p>'; return; }
        out.innerHTML = lines(angleSteps(a, b).lines);
      } else {
        if (dim.value === '3') {
          out.innerHTML = '<p class="warn">' + (EN ? 'The flip rule only works in the plane. In space there are infinitely many normal vectors: set one coordinate to 0, swap the other two and change one sign, e.g. (x | y | z) → (−y | x | 0).' : 'Die Kippregel gilt nur in der Ebene. Im Raum gibt es unendlich viele Normalvektoren: eine Koordinate 0 setzen, die anderen zwei tauschen und bei einer das Vorzeichen ändern, z. B. (x | y | z) → (−y | x | 0).') + '</p>';
          if (len(a) > 0) {
            var n3 = (a[0] || a[1]) ? [-a[1], a[0], 0] : [0, -a[2], a[1]];
            out.innerHTML += lines([vec('n') + ' = ' + col(n3.map(fmt)), (EN ? 'Check: ' : 'Probe: ') + vec('a') + ' · ' + vec('n') + ' = ' + a.map(function (x, i) { return par(x) + ' · ' + par(n3[i]); }).join(' + ') + ' = ' + fmt(dot(a, n3))]);
          }
          return;
        }
        var n = [-a[1], a[0]];
        out.innerHTML = lines([
          vec('a') + ' = ' + col(a.map(fmt)) + ' &nbsp;⇒&nbsp; <b>' + vec('n') + ' = ' + col([fmt(-a[1]), fmt(a[0])]) + '</b>',
          (EN ? 'Check: ' : 'Probe: ') + vec('a') + ' · ' + vec('n') + ' = ' + par(a[0]) + ' · ' + par(n[0]) + ' + ' + par(a[1]) + ' · ' + par(n[1]) + ' = ' + fmt(dot(a, n))
        ]) + '<p class="hint">' + (EN ? 'Also correct: ' : 'Auch richtig: ') + col([fmt(a[1]), fmt(-a[0])]) + (EN ? ' or any multiple.' : ' oder jedes Vielfache.') + '</p>';
      }
    }
    mode.addEventListener('change', function () { layout(); run(); });
    dim.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
