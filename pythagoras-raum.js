// Pythagoras im Raum: Herleitung am Würfel/Quader (drehbar), eigene Seitenlängen, Weg über jede Fläche, Rechner (DE und EN).
// Braucht vektoren.js und vektoren-3d.js (window.VEK).
(function () {
  var V = window.VEK; if (!V || !V.Space) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var M = V.m3, el = V.el, parse = V.parse;
  function $(id) { return document.getElementById(id); }
  function t(de, en) { return EN ? en : de; }
  // Quadrate nicht runden (bis 6 Stellen), Ergebnisse auf 2 Stellen
  function num(x, d) {
    var p = Math.pow(10, d == null ? 6 : d);
    return String(Math.round(x * p) / p).replace('.', EN ? '.' : ',');
  }
  function eqv(x) { return (Math.abs(x * 100 - Math.round(x * 100)) < 1e-7 ? '= ' : '≈ ') + num(x, 2); }
  function c(cls, s) { return '<span class="x' + cls + '">' + s + '</span>'; }
  function row(s) { return '<div class="vrow">' + s + '</div>'; }
  function press(btns, i) { btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }

  // ---------- Zeichnen ----------
  // Quader mit Breite a (x), Tiefe b (y), Höhe c (z). Eine Ecke liegt in (0|0|0), gedreht wird um die Mitte.
  var START = { az: -64, el: 24 }, TOP = { az: -90, el: 90 }, LEFT = { az: -128, el: 24 }; // LEFT: Seitenwand gut sichtbar
  function Box(svg, size, draw, onTurn) {
    var self = this, s;
    function mid() { return M.mul(-0.5, size()); }
    function T(p) { return M.add(p, mid()); }
    this.space = new V.Space(svg, {
      bare: true, start: START, onTurn: onTurn,
      radius: function () { return M.len(size()) / 2 + 0.6; }, // kleine Würfel sollen auch kleiner aussehen
      draw: function (sp) { s = sp; draw(self, size()); }
    });
    this.body = function () {
      var q = size(), d, i, j;
      // Fläche mit Normale ±Achse d ist sichtbar, wenn sie zu uns schaut
      function seen(d, hi) { return (hi ? 1 : -1) * s.eye[d] > 1e-6; }
      for (d = 0; d < 3; d++) for (i = 0; i < 2; i++) {
        if (!seen(d, i)) continue;
        var u = (d + 1) % 3, v = (d + 2) % 3;
        s.poly([[0, 0], [1, 0], [1, 1], [0, 1]].map(function (k) { var p = [0, 0, 0]; p[d] = i * q[d]; p[u] = k[0] * q[u]; p[v] = k[1] * q[v]; return T(p); }), 'r3-face');
      }
      [false, true].forEach(function (front) { // verdeckte Kanten zuerst, strichliert
        for (d = 0; d < 3; d++) for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
          var u = (d + 1) % 3, v = (d + 2) % 3, p = [0, 0, 0], r;
          p[u] = i * q[u]; p[v] = j * q[v]; r = p.slice(); r[d] = q[d];
          if ((seen(u, i) || seen(v, j)) === front) s.line(T(p), T(r), 'r3-edge' + (front ? '' : ' hid'));
        }
      });
    };
    this.fill = function (pts, cls) { s.poly(pts.map(T), cls); };
    this.side = function (p, q, cls) { s.line(T(p), T(q), 'r3-side ' + cls); };
    this.dot = function (p) { var a = s.P(T(p)); el('circle', { cx: a[0], cy: a[1], r: 5.5, 'class': 'r3-dot' }, s.top); };
    function gap(p, q, r) { // Abstand von r zur Geraden pq im Bild
      var a = s.P(T(p)), b = s.P(T(q)), o = s.P(T(r)), dx = b[0] - a[0], dy = b[1] - a[1];
      return Math.abs(dx * (o[1] - a[1]) - dy * (o[0] - a[0])) / (Math.hypot(dx, dy) || 1);
    }
    this.right = function (p, u, v) { // rechter Winkel bei p, Schenkel in Richtung u und v
      var k = Math.min(M.len(u), M.len(v)) * 0.2, a = M.mul(k, M.unit(u)), b = M.mul(k, M.unit(v));
      s.poly([M.add(p, a), M.add(M.add(p, a), b), M.add(p, b)].map(T), 'r3-ra', true);
    };
    // Name neben der Strecke pq, auf der Seite, die von "away" weg zeigt. at = Stelle auf der Strecke
    // away = [p1, p2]: Die Strecke trennt zwei Dreiecke, der Name kommt in das, das im Bild höher ist
    this.name = function (p, q, away, txt, cls, at) {
      if (away.length === 2) away = gap(p, q, away[0]) < gap(p, q, away[1]) ? away[0] : away[1];
      var a = s.P(T(p)), b = s.P(T(q)), o = s.P(T(away)), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      if (L < 14) return; // Strecke zeigt genau zu uns
      at = at || 0.5;
      var x = a[0] + dx * at, y = a[1] + dy * at, nx = -dy / L, ny = dx / L;
      if (nx * (o[0] - x) + ny * (o[1] - y) > 0) { nx = -nx; ny = -ny; }
      el('text', { x: x + nx * (15 + 3 * txt.length), y: y + ny * 17, 'class': 'r3-l ' + cls, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, s.top, txt);
    };
  }
  // Blick genau normal auf das aufrechte Dreieck über der Bodendiagonale
  function upright(q) { return { az: Math.atan2(-q[0], q[1]) * 180 / Math.PI, el: 0 }; }
  var O = [0, 0, 0];

  // ---------- 1) Herleitung ----------
  var s1 = $('r-derive');
  if (s1) {
    var kind = document.querySelectorAll('#r-kind button'), steps = document.querySelectorAll('#r-steps button'), views = document.querySelectorAll('#r-views button');
    var cube = true, step = 0, say = $('r-say');
    var size1 = function () { return cube ? [4, 4, 4] : [6, 4, 3]; };
    var b1 = new Box(s1, size1, function (x, q) {
      var B = [q[0], 0, 0], C = [q[0], q[1], 0], G = q, n = cube ? ['a', 'a', 'a'] : ['a', 'b', 'c'];
      x.body();
      if (step === 1) x.fill([O, B, C], 'r3-t1');
      if (step === 3) x.fill([O, B, C], 'r3-t1 soft');
      if (step === 2 || step === 3) x.fill([O, C, G], 'r3-t2');
      if (step === 1 || step === 3) { x.right(B, [-1 * q[0], 0, 0], [0, q[1], 0]); x.side(O, B, 'xa'); x.side(B, C, 'xb'); }
      if (step >= 2) { x.right(C, M.mul(-1, C), [0, 0, q[2]]); x.side(C, G, 'xc'); }
      if (step) x.side(O, C, 'xd');
      if (step !== 1) x.side(O, G, 'xD');
      if (step === 1 || step === 3) { x.name(O, B, C, n[0], 'xa'); x.name(B, C, O, n[1], 'xb'); }
      if (step >= 2) x.name(C, G, O, n[2], 'xc');
      if (step) x.name(O, C, step === 1 ? B : step === 2 ? G : [B, G], 'd', 'xd', step === 1 ? 0.5 : 0.6);
      if (step !== 1) { x.name(O, G, step ? C : [q[0], 0, 0], 'D', 'xD'); x.dot(O); x.dot(G); } else { x.dot(O); x.dot(C); }
    }, function () { press(views, -1); say.textContent = ''; });

    var texts = function () {
      var a2 = c('a', 'a²'), b2 = cube ? c('b', 'a²') : c('b', 'b²'), c2 = cube ? c('c', 'a²') : c('c', 'c²'), d2 = c('d', 'd²'), D2 = c('D', 'D²');
      var body = cube ? t('Würfel', 'cube') : t('Quader', 'cuboid');
      return [
        '<h3>' + t('Die Frage', 'The question') + '</h3><p>' + t('Wie lang ist die <strong>Raumdiagonale ' + c('D', 'D') + '</strong>? Sie geht quer durch den ' + body + ', von einer Ecke bis zur Ecke genau gegenüber.', 'How long is the <strong>space diagonal ' + c('D', 'D') + '</strong>? It runs right through the ' + body + ', from one corner to the corner exactly opposite.') + '</p><p>' + t('Der Pythagoras braucht ein rechtwinkliges Dreieck. Das suchen wir jetzt in zwei Schritten.', 'Pythagoras needs a right triangle. We will find it in two steps.') + '</p>',
        '<h3>' + t('1. Dreieck: am Boden', 'Triangle 1: on the floor') + '</h3><p>' + t('Der Boden ist ein ' + (cube ? 'Quadrat' : 'Rechteck') + '. Seine Diagonale ' + c('d', 'd') + ' ist die Hypotenuse, wie du es aus 2D kennst.', 'The floor is a ' + (cube ? 'square' : 'rectangle') + '. Its diagonal ' + c('d', 'd') + ' is the hypotenuse, just as you know it from 2D.') + '</p>' + row('<b>' + d2 + ' = ' + a2 + ' + ' + b2 + '</b>'),
        '<h3>' + t('2. Dreieck: steht aufrecht', 'Triangle 2: standing upright') + '</h3><p>' + t('Auf ' + c('d', 'd') + ' steht die Höhe ' + c('c', cube ? 'a' : 'c') + ' im rechten Winkel. Jetzt ist ' + c('d', 'd') + ' eine <strong>Kathete</strong> und ' + c('D', 'D') + ' die Hypotenuse.', 'The height ' + c('c', cube ? 'a' : 'c') + ' stands on ' + c('d', 'd') + ' at a right angle. Now ' + c('d', 'd') + ' is a <strong>leg</strong> and ' + c('D', 'D') + ' is the hypotenuse.') + '</p>' + row('<b>' + D2 + ' = ' + d2 + ' + ' + c2 + '</b>'),
        '<h3>' + t('Beides zusammensetzen', 'Putting both together') + '</h3><p>' + t('Für ' + d2 + ' setzt du das Ergebnis vom Boden ein:', 'Replace ' + d2 + ' with the result from the floor:') + '</p>' +
          row(D2 + ' = <span class="nb">' + d2 + '</span> + ' + c2) + row(D2 + ' = <span class="nb">' + a2 + ' + ' + b2 + '</span> + ' + c2) +
          (cube ? row(D2 + ' = 3 · a²') + row('<b>' + c('D', 'D') + ' = a · √3</b>') : row('<b>' + c('D', 'D') + ' = √(' + a2 + ' + ' + b2 + ' + ' + c2 + ')</b>'))
      ];
    };
    var look = function (flat) {
      press(views, flat ? 1 : 0);
      b1.space.turnTo(flat ? (step === 1 ? TOP : upright(size1())) : START);
      say.textContent = !flat ? '' : step === 1
        ? t('Du schaust genau von oben. Das ist der ganz normale Pythagoras in 2D.', 'You are looking straight down. This is plain Pythagoras in 2D.')
        : t('Du schaust genau auf das aufrechte Dreieck. Auch das ist der ganz normale Pythagoras in 2D.', 'You are looking straight at the upright triangle. This, too, is plain Pythagoras in 2D.');
    };
    var show = function () {
      press(kind, cube ? 0 : 1); press(steps, step);
      $('r-derive-out').innerHTML = texts()[step];
      views[1].disabled = step === 0 || step === 3;
      b1.space.render();
    };
    kind.forEach(function (b, i) { b.addEventListener('click', function () { cube = i === 0; show(); look(false); }); });
    steps.forEach(function (b, i) { b.addEventListener('click', function () { step = i; show(); look(false); }); });
    views.forEach(function (b, i) { b.addEventListener('click', function () { look(i === 1); }); });
    show(); press(views, 0);
  }

  // ---------- 2) Eigene Seitenlängen ----------
  var s2 = $('r-own');
  if (s2) {
    var kd = document.querySelectorAll('#r-own-kind button'), isCube = true, v = [4, 4, 4], tri = $('r-tri');
    var inp = ['a', 'b', 'c'].map(function (n) { return $('r-' + n); }), rng = ['a', 'b', 'c'].map(function (n) { return $('r-' + n + 'r'); });
    var b2 = new Box(s2, function () { return v; }, function (x, q) {
      var B = [q[0], 0, 0], C = [q[0], q[1], 0];
      x.body();
      if (tri.checked) { x.fill([O, B, C], 'r3-t1'); x.fill([O, C, q], 'r3-t2'); x.right(B, [-q[0], 0, 0], [0, q[1], 0]); x.right(C, M.mul(-1, C), [0, 0, q[2]]); }
      x.side(O, B, 'xa'); x.side(B, C, 'xb'); x.side(C, q, 'xc');
      if (tri.checked) x.side(O, C, 'xd');
      x.side(O, q, 'xD');
      x.name(O, B, C, num(q[0]), 'xa'); x.name(B, C, O, num(q[1]), 'xb'); x.name(C, q, O, num(q[2]), 'xc');
      if (tri.checked) x.name(O, C, [B, q], 'd', 'xd', 0.6);
      x.name(O, q, C, 'D', 'xD'); x.dot(O); x.dot(q);
    });
    var out2 = function () {
      var q = v.map(function (x) { return x * x; }), d2 = q[0] + q[1], D2 = d2 + q[2];
      $('r-own-out').innerHTML =
        row(c('d', 'd²') + ' = ' + c('a', num(v[0]) + '²') + ' + ' + c('b', num(v[1]) + '²') + ' = ' + num(q[0]) + ' + ' + num(q[1]) + ' = ' + num(d2)) +
        row(c('D', 'D²') + ' = ' + c('d', 'd²') + ' + ' + c('c', num(v[2]) + '²') + ' = ' + num(d2) + ' + ' + num(q[2]) + ' = ' + num(D2)) +
        row(c('D', 'D') + ' = √' + num(D2) + ' <b>' + eqv(Math.sqrt(D2)) + '</b>') +
        (isCube ? '<p class="hint">' + t('Probe beim Würfel: ', 'Check for the cube: ') + 'D = a · √3 = ' + num(v[0]) + ' · √3 ≈ ' + num(v[0] * Math.sqrt(3), 2) + '</p>' : '');
    };
    var paint = function (from) {
      press(kd, isCube ? 0 : 1);
      $('r-bbox').hidden = $('r-cbox').hidden = isCube;
      $('r-alab').textContent = isCube ? t('Kante a', 'Edge a') : t('Breite a', 'Width a');
      v.forEach(function (x, i) { if (inp[i] !== from) inp[i].value = x; rng[i].value = x; });
      out2(); b2.space.render();
    };
    var setv = function (i, x, from) {
      if (!(x > 0) || x > 100) return;
      if (isCube) v = [x, x, x]; else v[i] = x;
      paint(from);
    };
    inp.forEach(function (e, i) {
      e.addEventListener('input', function () { setv(i, parse(e.value), e); });
      e.addEventListener('change', function () { paint(); }); // ungültige Eingabe zurücksetzen
      rng[i].addEventListener('input', function () { setv(i, +rng[i].value); });
    });
    kd.forEach(function (b, i) { b.addEventListener('click', function () { isCube = i === 0; v = isCube ? [v[0], v[0], v[0]] : [6, 3, 2]; paint(); }); });
    document.querySelectorAll('[data-box]').forEach(function (b) {
      b.addEventListener('click', function () { isCube = false; v = b.getAttribute('data-box').split(',').map(Number); paint(); });
    });
    tri.addEventListener('change', function () { b2.space.render(); });
    paint();
  }

  // ---------- 3) Egal, über welche Fläche ----------
  var s3 = $('r-face');
  if (s3) {
    var fb = document.querySelectorAll('#r-face-seg button'), face = 0, F = [6, 3, 2], N = ['a', 'b', 'c'];
    // Weg über die Fläche: zuerst Kante i, dann Kante j (ergibt die Flächendiagonale), zuletzt Kante k
    var ways = [[0, 1, 2], [0, 2, 1], [1, 2, 0]];
    var b3 = new Box(s3, function () { return F; }, function (x, q) {
      var w = ways[face], P = [0, 0, 0], Q;
      P[w[0]] = q[w[0]]; Q = P.slice(); Q[w[1]] = q[w[1]];
      x.body(); x.fill([O, P, Q], 'r3-t1'); x.fill([O, Q, q], 'r3-t2');
      x.right(P, M.mul(-1, P), M.add(Q, M.mul(-1, P))); x.right(Q, M.mul(-1, Q), M.add(q, M.mul(-1, Q)));
      x.side(O, P, 'x' + N[w[0]]); x.side(P, Q, 'x' + N[w[1]]); x.side(Q, q, 'x' + N[w[2]]); x.side(O, Q, 'xd'); x.side(O, q, 'xD');
      x.name(O, P, Q, num(q[w[0]]), 'x' + N[w[0]]); x.name(P, Q, O, num(q[w[1]]), 'x' + N[w[1]]); x.name(Q, q, O, num(q[w[2]]), 'x' + N[w[2]]);
      x.name(O, Q, [P, q], 'd', 'xd', 0.6); x.name(O, q, Q, 'D', 'xD', 0.45); x.dot(O); x.dot(q);
    });
    var draw3 = function () {
      var w = ways[face], q = w.map(function (i) { return F[i] * F[i]; }), s = q[0] + q[1];
      press(fb, face);
      $('r-face-out').innerHTML =
        row(c('d', 'd²') + ' = ' + c(N[w[0]], F[w[0]] + '²') + ' + ' + c(N[w[1]], F[w[1]] + '²') + ' = ' + s) +
        row(c('D', 'D²') + ' = ' + s + ' + ' + c(N[w[2]], F[w[2]] + '²') + ' = <b>' + (s + q[2]) + '</b>') +
        row(c('D', 'D') + ' = √49 <b>= 7</b>');
      b3.space.render();
    };
    fb.forEach(function (b, i) { b.addEventListener('click', function () { face = i; draw3(); b3.space.turnTo(i === 2 ? LEFT : START); }); });
    draw3();
  }

  // ---------- 4) Rechner und Übungen ----------
  var mode = $('rc-mode');
  if (mode) {
    var out = $('rc-out'), f = ['a', 'b', 'c', 'D'].map(function (n) { return $('rc-' + n); });
    var need = { D: [0, 1, 2], c: [0, 1, 3], cubeD: [0], cubea: [3] };
    // Quader, bei denen alles ganzzahlig aufgeht: a, b, c, D
    var NICE = [[1, 2, 2, 3], [2, 4, 4, 6], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15], [1, 12, 12, 17], [8, 9, 12, 17]];
    var warn = function (s) { out.innerHTML = '<p class="warn">' + s + '</p>'; };
    var layout = function () { f.forEach(function (e, i) { e.parentNode.hidden = need[mode.value].indexOf(i) < 0; }); };
    var run = function () {
      var m = mode.value, x = f.map(function (e) { return parse(e.value); }), l;
      if (need[m].some(function (i) { return !(x[i] > 0 && isFinite(x[i])); })) { warn(t('Bitte überall positive Zahlen eingeben.', 'Please enter positive numbers everywhere.')); return; }
      var n = x.map(function (y) { return num(y); }), q = x.map(function (y) { return y * y; });
      if (m === 'D') l = [
        'D = √(a² + b² + c²)', 'D = √(' + n[0] + '² + ' + n[1] + '² + ' + n[2] + '²)',
        'D = √(' + num(q[0]) + ' + ' + num(q[1]) + ' + ' + num(q[2]) + ')', 'D = √' + num(q[0] + q[1] + q[2]), '<b>D ' + eqv(Math.sqrt(q[0] + q[1] + q[2])) + '</b>'];
      else if (m === 'c') {
        var r = q[3] - q[0] - q[1];
        if (!(r > 1e-9)) { warn(t('Das geht nicht: D muss länger sein als die Diagonale aus a und b, also länger als ', 'Not possible: D must be longer than the diagonal of a and b, so longer than ') + num(Math.sqrt(q[0] + q[1]), 2) + '.'); return; }
        l = ['D² = a² + b² + c²', 'c² = D² − a² − b²', 'c² = ' + n[3] + '² − ' + n[0] + '² − ' + n[1] + '²', 'c² = ' + num(q[3]) + ' − ' + num(q[0]) + ' − ' + num(q[1]) + ' = ' + num(r), 'c = √' + num(r), '<b>c ' + eqv(Math.sqrt(r)) + '</b>'];
      } else if (m === 'cubeD') l = ['D² = a² + a² + a² = 3 · a²', 'D = a · √3', 'D = ' + n[0] + ' · √3', '<b>D ≈ ' + num(x[0] * Math.sqrt(3), 2) + '</b>'];
      else l = ['D = a · √3 &nbsp; | : √3', 'a = D : √3', 'a = ' + n[3] + ' : √3', '<b>a ≈ ' + num(x[3] / Math.sqrt(3), 2) + '</b>'];
      out.innerHTML = l.map(row).join('');
    };
    var put = function (i, x) { f[i].value = num(x); };
    var rand = function (n) { return Math.floor(Math.random() * n); };
    $('rc-new').addEventListener('click', function () {
      var m = mode.value, before = f.map(function (e) { return e.value; }).join();
      do {
        if (m === 'cubeD' || m === 'cubea') put(m === 'cubeD' ? 0 : 3, 2 + rand(19));
        else {
          var k = NICE[rand(NICE.length)], p = k.slice(0, 3).sort(function () { return Math.random() - 0.5; });
          if (m === 'D' && rand(2)) p = [2 + rand(11), 2 + rand(11), 2 + rand(11)]; // geht oft nicht auf
          p.forEach(function (y, i) { put(i, y); }); if (m === 'c') put(3, k[3]);
        }
      } while (f.map(function (e) { return e.value; }).join() === before);
      run();
    });
    mode.addEventListener('change', function () {
      if (mode.value === 'c') [2, 3, 6, 7].forEach(function (y, i) { put(i, y); }); // D muss zu a und b passen
      layout(); run();
    });
    f.forEach(function (e) { e.addEventListener('input', run); });
    layout(); run();
  }
})();
