// Vektoren Teil 7: Kreuzprodukt (normal auf beide, Rechenschema, Fläche, Reihenfolge, Rechner).
// Braucht vektoren.js und vektoren-3d.js (window.VEK).
(function () {
  var V = window.VEK; if (!V || !V.Space) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var M = V.m3, el = V.el, col = V.col, vec = V.vec, fmt = V.fmt, par = V.par, parse = V.parse;
  var O = [0, 0, 0], AXB = vec('a') + ' × ' + vec('b');
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function lines(arr) { return arr.map(function (l) { return '<div class="vrow">' + l + '</div>'; }).join(''); }
  function zero(v) { return M.len(v) < 1e-9; }
  function dotLine(a, b, nA, nB) {
    return vec(nA) + ' · ' + vec(nB) + ' = ' + a.map(function (x, i) { return par(x) + ' · ' + par(b[i]); }).join(' + ') + ' =&nbsp;<b>' + fmt(M.dot(a, b)) + '</b>';
  }
  // Wurzel aus s: "√49 = 7" oder "√150 ≈ 12,25"
  function root(s) { var L = Math.sqrt(s); return '√' + fmt(s) + (isInt(L * 100) ? ' = ' : ' ≈ ') + '<b>' + fmt(L) + '</b>'; }
  function approx(x) { return (isInt(x * 100) ? '= ' : '≈ ') + '<b>' + fmt(x) + '</b>'; }

  // ---------- Grafik 1: normal auf beide ----------
  var s1 = $('k-normal');
  if (s1) {
    var a = [2, 0, -1], b = [0, 2, -1], MAX = 7;
    var say = $('k-say'), views = document.querySelectorAll('#k-views button');
    var tell = function (t) { say.textContent = t || ''; };
    var mark = function (btn) { views.forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); }); };
    var shown = function () { // langer Normalvektor wird verkürzt gezeichnet
      var n = M.cross(a, b), L = M.len(n);
      return L > MAX + 1e-9 ? M.mul(MAX / L, n) : n;
    };
    var sp1 = new V.Space(s1, {
      axis: 4,
      radius: function () { return Math.max(M.len(a), M.len(b), M.len(M.add(a, b)), M.len(shown())); },
      onTurn: function () { tell(); mark(null); },
      draw: function (s) {
        var n = shown(), front = M.dot(n, s.eye) >= 0;
        if (!front) s.arrow(O, n, 'unit', 5);
        if (!zero(n)) {
          s.poly([O, a, M.add(a, b), b], 'k3-plane');
          var q = Math.min(0.7, M.len(a) / 2, M.len(b) / 2, M.len(n) / 2);
          s.square(a, n, q); s.square(b, n, q);
        }
        s.arrow(O, a, 'main'); s.arrow(O, b, 'res');
        if (front) s.arrow(O, n, 'unit', 5);
        if (!zero(a)) s.name(a, 'a', 'main');
        if (!zero(b)) s.name(b, 'b', 'res');
        if (!zero(n)) s.name(n, 'n', 'unit');
      }
    });
    var out1 = function () {
      var n = M.cross(a, b), html = '<div class="vrow">' + vec('n') + ' = ' + AXB + ' = <span class="cu">' + col(n.map(fmt)) + '</span></div>';
      if (zero(n)) html += '<p class="hint">' + (EN ? 'The arrows lie on one line (or one is the zero vector). They do not span a plane, so the result is the zero vector.' : 'Die Pfeile liegen auf einer Geraden (oder einer ist der Nullvektor). Sie spannen keine Ebene auf, also kommt der Nullvektor heraus.') + '</p>';
      else if (M.len(n) > MAX + 1e-9) html += '<p class="hint">' + (EN ? 'This arrow is very long, so it is drawn shortened. Its direction is correct.' : 'Dieser Pfeil ist sehr lang und deshalb verkürzt gezeichnet. Die Richtung stimmt.') + '</p>';
      $('k-n').innerHTML = html;
      $('k-check').innerHTML = lines([dotLine(a, n, 'a', 'n'), dotLine(b, n, 'b', 'n')]) +
        '<p class="hint">' + (zero(n) ? (EN ? 'The zero vector has no direction, so this says nothing here.' : 'Der Nullvektor hat keine Richtung, hier sagt die Probe also nichts aus.')
          : (EN ? 'Both are 0, so n is perpendicular to a and to b.' : 'Beide Male 0, also steht n normal auf a und auf b.')) + '</p>';
      views.forEach(function (x) { if (x.getAttribute('data-view') !== 'start') x.disabled = zero(n); });
    };
    // Eingabe: Tabelle mit − und + für jede Koordinate
    var pad = $('k-pad');
    [0, 1, 2].forEach(function (i) {
      var name = 'xyz'.charAt(i), row = document.createElement('div');
      row.className = 'k3-row';
      row.innerHTML = '<span class="k3-ax">' + name + '</span>';
      [['a', a], ['b', b]].forEach(function (p) {
        var cell = document.createElement('div'), val = document.createElement('output');
        cell.className = 'k3-cell ' + p[0];
        [-1, 1].forEach(function (d) {
          var btn = document.createElement('button');
          btn.type = 'button'; btn.textContent = d < 0 ? '−' : '+';
          btn.setAttribute('aria-label', name + (EN ? ' of vector ' : ' von Vektor ') + p[0] + (d < 0 ? (EN ? ' minus 1' : ' um 1 kleiner') : (EN ? ' plus 1' : ' um 1 größer')));
          btn.addEventListener('click', function () {
            p[1][i] = Math.max(-4, Math.min(4, p[1][i] + d));
            val.textContent = fmt(p[1][i]);
            tell(); mark(null); out1(); sp1.render();
            pad.dispatchEvent(new Event('change', { bubbles: true })); // reveal.js verdeckt die Probe wieder
          });
          cell.appendChild(btn);
          if (d < 0) cell.appendChild(val);
        });
        val.textContent = fmt(p[1][i]);
        row.appendChild(cell);
      });
      pad.appendChild(row);
    });
    views.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = btn.getAttribute('data-view'), n = M.cross(a, b);
        mark(btn);
        if (v === 'side') {
          var d = M.add(M.unit(a), M.unit(b)); // in der Ebene, zwischen a und b
          sp1.lookFrom(d[2] < 0 ? M.mul(-1, d) : d);
          tell(EN ? 'You are looking exactly along the plane, so it is just a line. n stands on it at a right angle.' : 'Du schaust genau die Ebene entlang, sie ist nur noch ein Strich. n steht im rechten Winkel darauf.');
        } else if (v === 'top') {
          sp1.lookFrom(n);
          tell(EN ? 'You are looking along n, so its arrow is only a dot. Now you see a and b in their true size.' : 'Du schaust n entgegen, der Pfeil ist nur noch ein Punkt. Jetzt siehst du a und b in wahrer Größe.');
        } else { sp1.lookFrom(null); tell(); }
      });
    });
    out1(); sp1.render();
  }

  // ---------- Grafik 2: Rechenschema ----------
  var s2 = $('k-scheme');
  if (s2) {
    var ca = [1, 2, 3], cb = [4, 1, 2], cn = M.cross(ca, cb), steps = document.querySelectorAll('#k-steps button');
    var draw2 = function (step) { // 0 = aufschreiben, 1 bis 3 = Zeile x, y, z
      while (s2.firstChild) s2.removeChild(s2.firstChild);
      s2.setAttribute('viewBox', '0 0 360 330');
      var X = [120, 250], Y = function (r) { return 62 + r * 48; }, r;
      ['a', 'b'].forEach(function (n, c) {
        var g = el('g', { 'class': 'vlabel ' + (c ? 'res' : 'main') }, s2);
        el('text', { x: X[c], y: 24, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, n);
        el('line', { x1: X[c] - 6, y1: 12, x2: X[c] + 4, y2: 12 }, g);
        el('polygon', { points: [X[c] + 8, 12, X[c] + 2, 8.5, X[c] + 2, 15.5].join(',') }, g);
      });
      if (step) {
        var y1 = Y(step), y2 = Y(step + 1);
        el('rect', { x: 78, y: y1 - 23, width: 214, height: 94, rx: 12, 'class': 'ks-box' }, s2);
        el('line', { x1: X[0] + 20, y1: y1 + 7, x2: X[1] - 20, y2: y2 - 7, 'class': 'ks-plus' }, s2);
        el('line', { x1: X[0] + 20, y1: y2 - 7, x2: X[1] - 20, y2: y1 + 7, 'class': 'ks-minus' }, s2);
      }
      for (r = 0; r < 6; r++) {
        var cut = r === 0 || r === 5, on = step && (r === step || r === step + 1);
        [ca, cb].forEach(function (v, c) {
          el('text', { x: X[c], y: Y(r), 'class': 'ks-num ' + (c ? 'b' : 'a') + (cut ? ' gone' : step && !on ? ' dim' : ''), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, s2, fmt(v[r % 3]));
        });
        el('text', { x: 40, y: Y(r), 'class': 'tick', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, s2, 'xyz'.charAt(r % 3));
        if (cut) el('line', { x1: 80, y1: Y(r), x2: 290, y2: Y(r), 'class': 'ks-cut' }, s2);
      }
      steps.forEach(function (x, i) { x.setAttribute('aria-pressed', i === step ? 'true' : 'false'); });
      var html;
      if (!step) html = '<p>' + (EN ? 'Write both vectors <strong>twice</strong> below each other. Then cross out the <strong>first</strong> and the <strong>last</strong> row.' : 'Schreib beide Vektoren <strong>zweimal</strong> untereinander. Dann streichst du die <strong>erste</strong> und die <strong>letzte</strong> Zeile weg.') + '</p>';
      else {
        var i = step % 3, j = (step + 1) % 3, p = ca[i] * cb[j], q = ca[j] * cb[i], ax = 'xyz'.charAt(step - 1);
        html = '<p>' + (EN ? 'Row ' : 'Zeile ') + ax + ': ' + (EN ? '<span class="cu">down</span> minus <span class="k-red">up</span>' : '<span class="cu">hinunter</span> minus <span class="k-red">hinauf</span>') + '</p>' +
          '<div class="vrow"><span class="cu">' + fmt(ca[i]) + ' · ' + fmt(cb[j]) + '</span> − <span class="k-red">' + fmt(ca[j]) + ' · ' + fmt(cb[i]) + '</span> = ' + fmt(p) + ' − ' + fmt(q) + ' = <b>' + fmt(p - q) + '</b></div>';
      }
      $('k-scheme-out').innerHTML = html + '<div class="vrow">' + AXB + ' = ' + col(cn.map(function (x, k) { return k < step ? fmt(x) : '?'; })) + '</div>';
    };
    steps.forEach(function (x, i) { x.addEventListener('click', function () { draw2(i); }); });
    draw2(0);
  }

  // ---------- Grafik 3: Länge = Fläche ----------
  var s3 = $('k-area');
  if (s3) {
    var ang = $('k-phi'), tri = $('k-tri');
    var sp3 = new V.Space(s3, {
      mid: 0.6, axis: 4, radius: function () { return 6; },
      draw: function (s) {
        var phi = +ang.value * Math.PI / 180, half = tri.checked;
        var a = [3, 0, 0], b = [2 * Math.cos(phi), 2 * Math.sin(phi), 0], n = [0, 0, 6 * Math.sin(phi)], flat = zero(n);
        var front = M.dot(n, s.eye) >= 0, foot = [b[0], 0, 0];
        if (!front) s.arrow(O, n, 'unit', 5);
        if (!flat) {
          s.poly([O, a, M.add(a, b), b], half ? 'k3-area off' : 'k3-area');
          if (half) s.poly([O, a, b], 'k3-area');
          if (b[0] < 0) s.line(foot, O, 'leg');
          s.line(foot, b, 'leg');
        }
        s.arrow(O, a, 'main'); s.arrow(O, b, 'res');
        if (front) s.arrow(O, n, 'unit', 5);
        s.name(a, 'a', 'main'); s.name(b, 'b', 'res');
        if (!flat) {
          s.name(n, 'n', 'unit');
          s.text(M.mul(0.5, M.add(foot, b)), 'h', 'stepl', b[0] < 0 ? -11 : 11, 0);
          s.text(half ? M.mul(1 / 3, M.add(a, b)) : M.mul(0.64, M.add(a, b)), 'A', 'k3-A', 0, 0);
        }
      }
    });
    var draw3 = function () {
      var d = +ang.value, S = Math.sin(d * Math.PI / 180), h = 2 * S, A = 6 * S;
      $('k-phi-v').textContent = d + '°';
      var flat = d === 0 || d === 180;
      var l = [
        'h = |' + vec('b') + '| · sin φ = 2 · sin ' + d + '° ' + approx(flat ? 0 : h),
        (EN ? 'Parallelogram: ' : 'Parallelogramm: ') + 'A = |' + vec('a') + '| · h = 3 · 2 · sin ' + d + '° ' + approx(flat ? 0 : A)
      ];
      if (tri.checked) l.push((EN ? 'Triangle: ' : 'Dreieck: ') + 'A = ' + (EN ? 'half of it ' : 'die Hälfte ') + approx(flat ? 0 : A / 2));
      l.push('|' + vec('n') + '| ' + (EN ? '(length of the green arrow) ' : '(Länge des grünen Pfeils) ') + approx(flat ? 0 : A));
      $('k-area-out').innerHTML = lines(l) + (flat ? '<p class="hint">' + (EN ? 'a and b are parallel: no area, so the cross product is the zero vector.' : 'a und b sind parallel: keine Fläche, also ist das Kreuzprodukt der Nullvektor.') + '</p>' : '');
      sp3.render();
    };
    ang.addEventListener('input', draw3); tri.addEventListener('change', draw3);
    draw3();
  }

  // ---------- Grafik 4: Reihenfolge ----------
  var s4 = $('k-order');
  if (s4) {
    var ob = document.querySelectorAll('#k-order-seg button'), swap = false;
    var oa = [3, 0, 0], obv = [1, 1.5, 0]; // a × b = (0 | 0 | 4,5)
    var sp4 = new V.Space(s4, {
      mid: 0.55, axis: 4, radius: function () { return 5; },
      draw: function (s) {
        var n = M.cross(swap ? obv : oa, swap ? oa : obv), front = M.dot(n, s.eye) >= 0;
        if (!front) s.arrow(O, n, 'unit', 5);
        s.poly([O, oa, M.add(oa, obv), obv], 'k3-plane');
        // Drehsinn vom ersten zum zweiten Vektor
        var t1 = 0, t2 = Math.atan2(obv[1], obv[0]), pts = [], i, r = 1.35;
        for (i = 0; i <= 20; i++) { var t = 0.12 + (t2 - t1 - 0.24) * (swap ? 1 - i / 20 : i / 20); pts.push([r * Math.cos(t), r * Math.sin(t), 0]); }
        s.poly(pts, 'k3-turn', true);
        var p = s.P(pts[20]), q = s.P(pts[17]), dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
        el('polygon', { points: [p[0] + dx * 7, p[1] + dy * 7, p[0] - dx * 4 - dy * 6, p[1] - dy * 4 + dx * 6, p[0] - dx * 4 + dy * 6, p[1] - dy * 4 - dx * 6].join(','), 'class': 'k3-turn-tip' }, s.layer);
        s.arrow(O, oa, 'main'); s.arrow(O, obv, 'res');
        if (front) s.arrow(O, n, 'unit', 5);
        s.name(oa, 'a', 'main'); s.name(obv, 'b', 'res'); s.name(n, 'n', 'unit');
      }
    });
    var draw4 = function () {
      ob[0].setAttribute('aria-pressed', swap ? 'false' : 'true'); ob[1].setAttribute('aria-pressed', swap ? 'true' : 'false');
      $('k-order-out').innerHTML = '<p>' + (swap
        ? (EN ? 'Turning from b to a: the thumb points <strong>down</strong>.' : 'Von b nach a gedreht: Der Daumen zeigt <strong>nach unten</strong>.')
        : (EN ? 'Turning from a to b: the thumb points <strong>up</strong>.' : 'Von a nach b gedreht: Der Daumen zeigt <strong>nach oben</strong>.')) + '</p>' +
        '<p class="hint">' + (EN ? 'The length stays the same, only the direction flips.' : 'Die Länge bleibt gleich, nur die Richtung dreht sich um.') + '</p>';
      sp4.render();
    };
    ob[0].addEventListener('click', function () { swap = false; draw4(); });
    ob[1].addEventListener('click', function () { swap = true; draw4(); });
    draw4();
  }

  // ---------- Rechner ----------
  var calc = $('p-calc');
  if (calc) {
    var mode = $('kc-mode'), out = $('kc-out');
    var read = function (p) { return [0, 1, 2].map(function (i) { return parse($(p + i).value); }); };
    var write = function (p, v) { v.forEach(function (x, i) { $(p + i).value = fmt(x); }); };
    var crossLines = function (a, b, head) {
      var n = M.cross(a, b);
      return { n: n, lines: [
        head + ' = ' + col(a.map(fmt), 'cva') + ' × ' + col(b.map(fmt), 'cvb'),
        '= ' + col([[1, 2], [2, 0], [0, 1]].map(function (p) { return par(a[p[0]]) + ' · ' + par(b[p[1]]) + ' − ' + par(a[p[1]]) + ' · ' + par(b[p[0]]); })),
        '= ' + col([[1, 2], [2, 0], [0, 1]].map(function (p) { return fmt(a[p[0]] * b[p[1]]) + ' − ' + par(a[p[1]] * b[p[0]]); })) + ' = <b>' + col(n.map(fmt)) + '</b>'
      ] };
    };
    var lenLine = function (n, head) {
      return '|' + head + '| = √(' + n.map(function (x) { return par(x) + '²'; }).join(' + ') + ') = ' + root(M.dot(n, n));
    };
    var layout = function () {
      var t = mode.value === 'tri';
      $('kc-vec').hidden = t; $('kc-pts').hidden = !t;
    };
    var run = function () {
      var m = mode.value, t = m === 'tri', v = t ? [read('kc-A'), read('kc-B'), read('kc-C')] : [read('kc-a'), read('kc-b')];
      if (v.some(function (r) { return r.some(function (x) { return !isFinite(x); }); })) { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; return; }
      var html = '', head = AXB, a = v[0], b = v[1];
      if (t) {
        var A = v[0]; a = M.add(v[1], M.mul(-1, A)); b = M.add(v[2], M.mul(-1, A));
        html += lines([['AB', 'B', v[1], a], ['AC', 'C', v[2], b]].map(function (q) {
          return vec(q[0]) + ' = ' + q[1] + ' − A = ' + col(q[2].map(function (x, i) { return fmt(x) + ' − ' + par(A[i]); })) + ' = ' + col(q[3].map(fmt));
        }));
        head = vec('AB') + ' × ' + vec('AC');
      }
      var r = crossLines(a, b, head);
      html += lines(r.lines);
      if (m === 'cross') {
        html += zero(r.n) ? '<p class="hint">' + (EN ? 'Zero vector: a and b are parallel (or one of them is the zero vector).' : 'Nullvektor: a und b sind parallel (oder einer davon ist der Nullvektor).') + '</p>'
          : '<div class="sep"></div>' + '<p class="hint">' + (EN ? 'Check with the dot product:' : 'Probe mit dem Skalarprodukt:') + '</p>' + lines([dotLine(a, r.n, 'a', 'n'), dotLine(b, r.n, 'b', 'n')]);
      } else {
        html += lines([lenLine(r.n, head)]);
        var L = M.len(r.n);
        if (t) html += lines(['A = ½ · |' + head + '| ' + approx(L / 2)]);
        html += '<p class="hint">' + (L < 1e-9
          ? (t ? (EN ? 'The three points lie on one line, so there is no triangle.' : 'Die drei Punkte liegen auf einer Geraden, es gibt also kein Dreieck.') : (EN ? 'a and b are parallel, so there is no area.' : 'a und b sind parallel, es gibt also keine Fläche.'))
          : (EN ? 'Area in square units.' : 'Fläche in Flächeneinheiten (E²).')) + '</p>';
      }
      out.innerHTML = html;
    };
    var rnd = function () { return [0, 1, 2].map(function () { return Math.floor(Math.random() * 11) - 5; }); };
    $('kc-rnd').addEventListener('click', function () {
      if (mode.value === 'tri') {
        var A, B, C;
        do { A = rnd(); B = rnd(); C = rnd(); } while (zero(M.cross(M.add(B, M.mul(-1, A)), M.add(C, M.mul(-1, A)))));
        write('kc-A', A); write('kc-B', B); write('kc-C', C);
      } else {
        var p, q;
        do { p = rnd(); q = rnd(); } while (zero(M.cross(p, q)));
        write('kc-a', p); write('kc-b', q);
      }
      run();
    });
    mode.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
