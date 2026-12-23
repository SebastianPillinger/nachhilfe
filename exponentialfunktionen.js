// Exponentialfunktionen, Teil 1 (a und b) und Teil 2 (Wachstum und Zerfall), DE und EN.
// Braucht vektoren.js (window.VEK) für das Koordinatensystem.
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, parse = V.parse, DIV = EN ? '÷' : ':';
  function t_(de, en) { return EN ? en : de; }
  function $(id) { return document.getElementById(id); }
  function rnd(x, d) { var f = Math.pow(10, d == null ? 2 : d); return Math.round((x + (x < 0 ? -1e-12 : 1e-12)) * f) / f; }
  function fmt(x, d) {
    var r = rnd(x, d); if (Object.is(r, -0)) r = 0;
    var s = Math.abs(r) < 1e-6 && r !== 0 ? r.toFixed(d) : String(r);
    return s.replace('.', EN ? '.' : ',').replace('-', '−');
  }
  function exact(x, d) { return Math.abs(x - rnd(x, d)) < 1e-9 * (1 + Math.abs(x)); }
  function eqs(x, d) { return (exact(x, d) ? '= ' : '≈ ') + fmt(x, d); }
  function par(x, d) { return x < 0 ? '(' + fmt(x, d) + ')' : fmt(x, d); }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function sup(s) { return '<sup>' + s + '</sup>'; }
  function op(s) { return ' <span class="op">| ' + s + '</span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function hint(s) { return '<p class="hint">' + s + '</p>'; }
  function warn(s) { return '<p class="warn">' + s + '</p>'; }
  function root(n, s) { return '<span class="rt">' + (n === 2 ? '' : '<sup class="ri">' + n + '</sup>') + '<svg class="rw" viewBox="0 0 12 24" preserveAspectRatio="none" role="img" aria-label="√"><path d="M0 14L3 12L6.5 22.5L11.5 .9H12"/></svg><span class="rad">' + s + '</span></span>'; }
  // n-te Wurzel aus s; bei Kommazahlen als Hochzahl 1 : n
  function nroot(n, s) { return n === 1 ? s : Number.isInteger(n) && n > 1 ? root(n, s) : '(' + s + ')' + sup('1 ' + DIV + ' ' + par(n, 4)); }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  // zieht etwas Neues, nicht zweimal hintereinander dasselbe
  function fresh(arr) { var last = -1; return function () { var i; do { i = ri(0, arr.length - 1); } while (i === last && arr.length > 1); last = i; return arr[i]; }; }
  function A(s) { return '<span class="xa">' + s + '</span>'; }
  function B(s) { return '<span class="xb">' + s + '</span>'; }
  function term(a, b, v) { return A(fmt(a, 4)) + ' · ' + B(fmt(b, 4)) + sup(v || 'x'); }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r'), lo = +r.min, hi = +r.max;
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) r.value = v; cb(); });
    return function () { var v = parse(n.value); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : +r.value; };
  }
  function onResize(f) { window.addEventListener('resize', f); }
  // Zufallsknopf: neue Aufgabe und Lösung wieder verdecken (reveal.js hört auf 'input')
  function again(id, f) { $(id).addEventListener('click', function () { f(); $(id).dispatchEvent(new Event('input', { bubbles: true })); }); }
  function curve(b, f, cls, x0, x1) {
    var o = b.opt, a = x0 == null ? o.x0 : x0, e = x1 == null ? o.x1 : x1, pts = [];
    for (var i = 0; i <= 160; i++) {
      var x = a + (e - a) * i / 160, y = f(x), p = b.P([x, Math.min(y, o.y1 + (o.y1 - o.y0))]);
      pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1));
    }
    return el('polyline', { points: pts.join(' '), 'class': cls, fill: 'none' }, b.layer);
  }
  function lab(b, p, s, cls, dx, dy) { return b.text(p, s, 'lab ' + (cls || ''), b.top, dx, dy); }
  function board(svg, o) {
    return new V.Board(svg, { x0: o[0], x1: o[1], y0: o[2], y1: o[3], maxW: 600, snap: function () { return true; }, onChange: function () {} });
  }

  // Zeit-Diagramm mit verschiedenen Maßstäben (Teil 2)
  function Plot(svg, opt) {
    var self = this; this.opt = opt;
    this.render = function () {
      var W = Math.round(Math.max(320, Math.min(640, svg.parentNode.clientWidth || 640))), H = Math.round(W * (W < 460 ? 0.78 : 0.62));
      var L = 46, R = 18, T = 26, Bo = 40;
      self.P = function (p) { return [L + (p[0] - opt.x0) / (opt.x1 - opt.x0) * (W - L - R), H - Bo - (p[1] - opt.y0) / (opt.y1 - opt.y0) * (H - T - Bo)]; };
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var g = el('g', { 'class': 'grid' }, svg), k = el('g', {}, svg), i;
      var xs = W < 460 && (opt.x1 - opt.x0) / opt.xs > 8 ? opt.xs * 2 : opt.xs;
      for (i = opt.x0; i <= opt.x1 + 1e-9; i += opt.xs) self.line([i, opt.y0], [i, opt.y1], i === 0 ? 'axis' : '', g);
      for (i = opt.y0; i <= opt.y1 + 1e-9; i += opt.ys) self.line([opt.x0, i], [opt.x1, i], i === 0 ? 'axis' : '', g);
      for (i = opt.x0; i <= opt.x1 + 1e-9; i += xs) self.text([i, opt.y0], fmt(i), 'tick', k, 0, 14);
      for (i = opt.y0; i <= opt.y1 + 1e-9; i += opt.ys) self.text([opt.x0, i], fmt(i), 'tick', k, -22, 0);
      self.text([opt.x1, opt.y0], 't', 'axl', k, 0, 31);
      self.text([opt.x0, opt.y1], 'N(t)', 'axl', k, 0, -14);
      var id = svg.id + '-clip', cp = el('clipPath', { id: id }, el('defs', {}, svg));
      el('rect', { x: L, y: T, width: W - L - R, height: H - T - Bo + 2 }, cp);
      self.layer = el('g', { 'clip-path': 'url(#' + id + ')' }, svg);
      self.top = el('g', {}, svg);
    };
    this.line = function (p, q, cls, g) { var a = self.P(p), b = self.P(q); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls || '' }, g || self.layer); };
    this.text = function (p, s, cls, g, dx, dy) { var a = self.P(p); return el('text', { x: a[0] + (dx || 0), y: a[1] + (dy || 0), 'class': cls || '', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g || self.layer, s); };
    this.point = function (p, cls) { var a = self.P(p); el('circle', { cx: a[0], cy: a[1], r: 5, 'class': 'pt ' + (cls || '') }, self.top); };
  }

  // ======================= Teil 1 =======================

  // ---------- Schritt 1: a ----------
  if ($('ea-fig')) (function () {
    var b1 = board($('ea-fig'), [-5, 5, -1, 7]), ga = knob('ea-a', draw);
    function draw() {
      var a = ga(), b = 1.5;
      b1.render();
      curve(b1, function (x) { return a * Math.pow(b, x); }, 'gl');
      b1.line([0, 0], [0, a], 'dseg');
      b1.point([0, a], null, 'pd');
      lab(b1, [0, a], '(0 | ' + fmt(a) + ')', 'ld', -44, -14);
      $('ea-out').innerHTML = row('f(x) = ' + term(a, b)) + row('f(0) = ' + A(fmt(a)) + ' · ' + B(fmt(b)) + sup('0') + ' = ' + A(fmt(a)) + ' · 1 = <b class="xa">' + fmt(a) + '</b>');
    }
    draw(); onResize(draw);
  })();

  // ---------- Schritt 2: b ----------
  if ($('eb-fig')) (function () {
    var b2 = board($('eb-fig'), [-3, 5, -1.5, 7]), gb = knob('eb-b', draw), mir = $('eb-mir');
    function draw() {
      var b = gb();
      b2.render();
      for (var i = -2; i <= 4; i++) b2.line([i, 0], [i, Math.pow(b, i)], 'ebar');
      if (mir.checked) curve(b2, function (x) { return Math.pow(1 / b, x); }, 'emir');
      curve(b2, function (x) { return Math.pow(b, x); }, 'gl');
      for (i = -2; i <= 4; i++) if (Math.pow(b, i) <= 7) b2.point([i, Math.pow(b, i)], null, 'pt0');
      // Pfeile unter der x-Achse: jeder Schritt "mal b"
      var small = b2.u < 45;
      for (i = 0; i < 4; i++) {
        var p = b2.P([i, 0]), q = b2.P([i + 1, 0]), y = p[1] + (small ? 21 : 24), m = (p[0] + q[0]) / 2;
        el('path', { d: 'M' + (p[0] + 4) + ' ' + y + 'Q' + m + ' ' + (y + 13) + ' ' + (q[0] - 4) + ' ' + y + 'm-7 0l7 0l-1 7', 'class': 'ehop' }, b2.top);
        if (!small || i % 2 === 0) el('text', { x: m, y: y + (small ? 17 : 20), 'class': 'lab lk' + (small ? ' sm' : ''), 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, b2.top, '· ' + fmt(b));
      }
      var tb = '<table class="etab"><tr><th>x</th>', td = '<tr><th>f(x)</th>';
      for (i = 0; i <= 3; i++) { tb += '<td>' + i + '</td>'; td += '<td>' + fmt(Math.pow(b, i), 4) + '</td>'; }
      var how = b > 1 ? t_('Der Graph <strong>steigt</strong>, denn mal ' + fmt(b) + ' macht größer.', 'The graph <strong>rises</strong>, because times ' + fmt(b) + ' makes it bigger.')
        : b < 1 ? t_('Der Graph <strong>fällt</strong>, denn mal ' + fmt(b) + ' macht kleiner.', 'The graph <strong>falls</strong>, because times ' + fmt(b) + ' makes it smaller.')
        : t_('Mal 1 ändert nichts: eine waagrechte Gerade, keine Exponentialfunktion.', 'Times 1 changes nothing: a horizontal line, not an exponential function.');
      $('eb-out').innerHTML = row('f(x) = ' + B(fmt(b)) + sup('x')) + tb + '</tr>' + td + '</tr></table>' + '<p class="small">' + how + '</p>' +
        (mir.checked && b !== 1 ? '<p class="small">' + t_('Gestrichelt: ', 'Dashed: ') + '(' + fr('1', fmt(b)) + ')' + sup('x') + ' = ' + fmt(b) + sup('−x') + '</p>' : '');
    }
    mir.addEventListener('change', draw);
    draw(); onResize(draw);
  })();

  // ---------- Schritt 3: a und b ablesen ----------
  if ($('er-fig')) (function () {
    var b3 = board($('er-fig'), [-4, 4, -1, 7]), cur;
    var next = fresh([[2, 1.5], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [4, 1.5], [4, 0.5], [6, 0.5], [2, 0.5], [4, 0.25], [1, 5], [1, 4], [4, 0.75], [5, 0.2], [2, 2.5]]);
    function draw() {
      var a = cur[0], b = cur[1];
      b3.render();
      curve(b3, function (x) { return a * Math.pow(b, x); }, 'gl');
      b3.point([0, a], null, 'pd'); b3.point([1, a * b], null, 'pk');
      $('er-out').innerHTML = row(t_('Bei x = 0: ', 'At x = 0: ') + A('a = ' + fmt(a))) + row(t_('Bei x = 1: ', 'At x = 1: ') + 'f(1) = ' + fmt(a * b)) +
        row(B('b') + ' = ' + fr('f(1)', 'f(0)') + ' = ' + fr(fmt(a * b), fmt(a)) + ' = ' + B(fmt(b))) + row('<b>f(x) = ' + (a === 1 ? B(fmt(b)) + sup('x') : term(a, b)) + '</b>', 'res');
    }
    function go() { cur = next(); draw(); }
    cur = [2, 1.5]; draw(); again('er-z', go); onResize(draw);
  })();

  // ---------- Gleichung aus zwei Punkten ----------
  function twoPoints(P, Q, f) {
    if (P[0] > Q[0]) { var h = P; P = Q; Q = h; }
    var x1 = P[0], y1 = P[1], x2 = Q[0], y2 = Q[1], n = rnd(x2 - x1, 6);
    if (n === 0) return { err: t_('Beide Punkte haben dasselbe x. Daraus lässt sich keine Funktion aufstellen.', 'Both points have the same x. That does not give a function.') };
    if (y1 * y2 <= 0) return { err: t_('Beide y-Werte müssen dasselbe Vorzeichen haben und dürfen nicht 0 sein, denn a · bˣ wechselt nie das Vorzeichen.', 'Both y-values need the same sign and must not be 0, because a · bˣ never changes its sign.') };
    var name = f || 'f(x)', v = name === 'f(x)' ? 'x' : 't', da = f ? 2 : 4, q = y2 / y1, b = Math.pow(q, 1 / n), pw = Math.pow(b, x1), a = y1 / pw;
    var qs = exact(q, 4) ? fmt(q, 4) : fr(fmt(y2, 4), fmt(y1, 4)), bs = fmt(b, 4);
    var s = row('<b>1.</b> ' + t_('Beide Punkte einsetzen:', 'Put in both points:')) +
      row(fmt(y1, 4) + ' = a · b' + sup(fmt(x1, 4))) + row(fmt(y2, 4) + ' = a · b' + sup(fmt(x2, 4))) +
      row('<b>2.</b> ' + t_('Zweite Zeile durch erste Zeile, a fällt weg:', 'Second line divided by first line, a cancels:')) +
      row(fr(fmt(y2, 4), fmt(y1, 4)) + ' = b' + sup(fmt(x2, 4) + ' − ' + par(x1, 4)) + (exact(q, 4) ? ' &nbsp;⇒&nbsp; ' + qs + ' = b' + (n === 1 ? '' : sup(fmt(n, 4))) : '')) +
      row('b = ' + (n === 1 ? '' : nroot(n, qs) + ' ') + (n === 1 && !exact(q, 4) ? qs + ' ' : '') + (n === 1 && exact(q, 4) ? B(bs) : B(eqs(b, 4)))) +
      row('<b>3.</b> ' + t_('b in die erste Zeile einsetzen:', 'Put b into the first line:'));
    if (x1 === 0) s += row(fmt(y1, 4) + ' = a · 1') + row('a = ' + A(fmt(a, 4)));
    else s += row(fmt(y1, 4) + ' = a · ' + bs + sup(fmt(x1, 4))) + row(fmt(y1, 4) + ' ' + (exact(pw, 4) ? '=' : '≈') + ' a · ' + fmt(pw, 4) + op(DIV + ' ' + fmt(pw, 4))) + row('a ' + A(eqs(a, da)));
    s += row('<b>' + name + ' ' + (exact(a, da) && exact(b, 4) ? '=' : '≈') + ' ' + term(rnd(a, da), b, v) + '</b>', 'res');
    if (Math.abs(b - 1) < 1e-12) s += hint(t_('b = 1: Der Wert bleibt immer gleich, das ist keine echte Exponentialfunktion.', 'b = 1: the value never changes, so this is not a real exponential function.'));
    return { html: s, a: a, b: b };
  }
  if ($('ep-q')) (function () {
    function make() {
      for (;;) {
        var a = pick([0.5, 1, 2, 3, 4, 5, 8, 10, 16, 20]), b = pick([2, 2, 3, 1.5, 0.5, 0.5, 4, 0.2, 2.5]), x1 = pick([-1, 1, 1, 2]), x2 = x1 + pick([2, 2, 3]);
        var y1 = a * Math.pow(b, x1), y2 = a * Math.pow(b, x2);
        if (exact(y1, 2) && exact(y2, 2) && y1 < 700 && y2 < 700) return [[x1, rnd(y1)], [x2, rnd(y2)]];
      }
    }
    function show(t) {
      function p(n, a) { return n + ' = (' + fmt(a[0]) + ' | ' + fmt(a[1]) + ')'; }
      $('ep-q').innerHTML = '<span>' + p('P', t[0]) + '</span><span>' + p('Q', t[1]) + '</span>';
      $('ep-out').innerHTML = twoPoints(t[0], t[1]).html;
    }
    show([[1, 10], [3, 40]]); again('ep-z', function () { show(make()); });
  })();

  // ---------- Schritt 5: linear oder exponentiell? ----------
  if ($('el-tab')) (function () {
    var cur, box = $('el-btns'), fb = $('el-fb');
    var names = { lin: t_('linear', 'linear'), exp: t_('exponentiell', 'exponential'), no: t_('keines von beiden', 'neither') };
    var bank = {
      lin: [[3, 5], [10, -3], [1, 0.5], [2, 2], [-4, 3], [20, -2.5], [8, 8]],
      exp: [[3, 2], [80, 0.5], [2, 3], [4, 1.5], [100, 0.2], [1, 4], [200, 1.1], [16, 0.25]],
      no: [[1, 2, 4, 7], [0, 1, 4, 9], [2, 4, 8, 14], [1, 4, 9, 16], [24, 12, 8, 6], [3, 6, 11, 18], [5, 10, 20, 35]]
    };
    var last = '';
    function make() {
      var k, d, xs = pick([[0, 1, 2, 3], [0, 1, 2, 3], [0, 2, 4, 6], [1, 2, 3, 4]]), ys;
      do {
        k = pick(['lin', 'exp', 'lin', 'exp', 'no']); d = pick(bank[k]);
        ys = k === 'no' ? d : [0, 1, 2, 3].map(function (i) { return rnd(k === 'lin' ? d[0] + d[1] * i : d[0] * Math.pow(d[1], i), 4); });
      } while (ys.join() === last);
      last = ys.join(); cur = { k: k, xs: xs, ys: ys };
      draw();
    }
    function draw() {
      $('el-tab').innerHTML = '<table class="etab big"><tr><th>x</th>' + cur.xs.map(function (x) { return '<td>' + fmt(x) + '</td>'; }).join('') + '</tr><tr><th>f(x)</th>' + cur.ys.map(function (y) { return '<td>' + fmt(y, 4) + '</td>'; }).join('') + '</tr></table>';
      fb.innerHTML = ''; fb.className = 'el-fb';
      box.querySelectorAll('button').forEach(function (b) { b.disabled = false; b.classList.remove('is-ok', 'is-bad'); });
    }
    function answer(btn) {
      var v = btn.getAttribute('data-v'), ok = v === cur.k, y = cur.ys, i, df = [], qu = [];
      for (i = 0; i < 3; i++) { df.push(fmt(y[i + 1] - y[i], 4)); qu.push(y[i] === 0 ? '–' : (exact(y[i + 1] / y[i], 4) ? '' : '≈ ') + fmt(y[i + 1] / y[i], exact(y[i + 1] / y[i], 4) ? 4 : 2)); }
      box.querySelectorAll('button').forEach(function (b) { b.disabled = true; if (b.getAttribute('data-v') === cur.k) b.classList.add('is-ok'); else if (b === btn) b.classList.add('is-bad'); });
      fb.className = 'el-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<p><b>' + (ok ? t_('Richtig!', 'Correct!') : t_('Leider nein.', 'Not quite.')) + '</b> ' + t_('Das ist ', 'This is ') + '<strong>' + names[cur.k] + '</strong>.</p>' +
        row(t_('Unterschiede: ', 'Differences: ') + df.join(' ; ') + (cur.k === 'lin' ? ' ✓' : '')) +
        row(t_('Quotienten: ', 'Quotients: ') + qu.join(' ; ') + (cur.k === 'exp' ? ' ✓' : '')) +
        (cur.k === 'exp' && cur.xs[1] - cur.xs[0] === 2 ? hint(t_('Achtung: x geht hier in Zweierschritten. Der Faktor ' + qu[0] + ' ist also b², nicht b.', 'Careful: x goes up in steps of two here. So the factor ' + qu[0] + ' is b², not b.')) : '') +
        (cur.k === 'lin' && cur.xs[1] - cur.xs[0] === 2 ? hint(t_('Achtung: x geht hier in Zweierschritten. Der Unterschied ' + df[0] + ' ist also 2 · k, nicht k.', 'Careful: x goes up in steps of two here. So the difference ' + df[0] + ' is 2 · k, not k.')) : '');
    }
    box.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { answer(b); }); });
    $('el-z').addEventListener('click', make);
    cur = { k: 'exp', xs: [0, 1, 2, 3], ys: [3, 6, 12, 24] }; last = '3,6,12,24'; draw();
  })();

  // ---------- Rechner Teil 1 ----------
  var FILL = t_('Bitte alle Werte ausfüllen.', 'Please fill in all values.');
  function calculator(sec, mode, out, need, run) {
    function go() {
      var m = $(mode).value, v = {}, ok = true, show = need[m];
      Object.keys(need.all).forEach(function (k) { $(need.all[k]).closest('[data-row]').hidden = true; });
      show.forEach(function (k) { $(need.all[k]).closest('[data-row]').hidden = false; v[k] = parse($(need.all[k]).value); if (!isFinite(v[k])) ok = false; });
      var r = ok ? run(m, v) : { err: FILL };
      if (!r.err && /NaN|Infinity/.test(r.html)) r = { err: t_('Das Ergebnis ist zu groß oder zu klein. Bitte andere Zahlen verwenden.', 'The result is too large or too small. Please use other numbers.') };
      $(out).innerHTML = r.err ? warn(r.err) : r.html;
    }
    $(mode).addEventListener('change', go);
    $(sec).querySelectorAll('input').forEach(function (i) { i.addEventListener('input', go); });
    go();
  }
  var BASE = t_('Die Basis b muss größer als 0 sein und darf nicht 1 sein.', 'The base b must be greater than 0 and not 1.');
  if ($('ec-calc')) calculator('ec-calc', 'ec-mode', 'ec-out', {
    all: { x1: 'ec-x1', y1: 'ec-y1', x2: 'ec-x2', y2: 'ec-y2', a: 'ec-a', b: 'ec-b', x: 'ec-x' },
    pq: ['x1', 'y1', 'x2', 'y2'], fx: ['a', 'b', 'x']
  }, function (m, v) {
    if (m === 'pq') return twoPoints([v.x1, v.y1], [v.x2, v.y2]);
    if (v.b <= 0 || v.b === 1) return { err: BASE };
    var pw = Math.pow(v.b, v.x), y = v.a * pw;
    return { html: row('f(x) = ' + term(v.a, v.b)) + row('f(' + fmt(v.x, 4) + ') = ' + A(fmt(v.a, 4)) + ' · ' + B(fmt(v.b, 4)) + sup(fmt(v.x, 4))) + row((exact(pw, 6) ? '= ' : '≈ ') + fmt(v.a, 4) + ' · ' + fmt(pw, 6)) + row('<b>f(' + fmt(v.x, 4) + ') ' + eqs(y, 4) + '</b>', 'res') };
  });

  // ======================= Teil 2 =======================

  function bText(p) {
    var g = p >= 0, s = fmt(Math.abs(p), 4);
    return 'b = 1 ' + (g ? '+' : '−') + ' ' + fr(s, '100') + ' = ' + B(fmt(1 + p / 100, 6));
  }
  function Nf(N0, b) { return 'N(t) = ' + A(fmt(N0, 4)) + ' · ' + B(fmt(b, 6)) + sup('t'); }
  // Rechenwege; d = Nachkommastellen des Werts, u = Einheit dahinter
  function solveN(N0, b, t, d, u) {
    var N = N0 * Math.pow(b, t);
    return row('N(' + fmt(t, 4) + ') = ' + A(fmt(N0, 4)) + ' · ' + B(fmt(b, 6)) + sup(fmt(t, 4))) + row('<b>N(' + fmt(t, 4) + ') ' + eqs(N, d) + (u || '') + '</b>', 'res');
  }
  function solveN0(N, b, t, d, u) {
    var pw = B(fmt(b, 6)) + sup(fmt(t, 4));
    return row(fmt(N, 4) + ' = N' + '<sub>0</sub> · ' + pw + op(DIV + ' ' + fmt(b, 6) + sup(fmt(t, 4)))) + row('N<sub>0</sub> = ' + fr(fmt(N, 4), pw)) + row('<b>N<sub>0</sub> ' + eqs(N / Math.pow(b, t), d) + (u || '') + '</b>', 'res');
  }
  function solveT(N0, b, N, unit) {
    var q = N / N0, qs = exact(q, 4) ? fmt(q, 4) : fr(fmt(N, 4), fmt(N0, 4)), bs = fmt(b, 6);
    return row(fmt(N, 4) + ' = ' + fmt(N0, 4) + ' · ' + B(bs) + sup('t') + op(DIV + ' ' + fmt(N0, 4))) + tail(qs, bs, Math.log(q) / Math.log(b), unit);
  }
  function tail(qs, bs, t, unit) {
    return row(qs + ' = ' + B(bs) + sup('t') + op('ln')) + row('ln(' + qs + ') = t · ln(' + bs + ')' + op(DIV + ' ln(' + bs + ')')) +
      row('t = ' + fr('ln(' + qs + ')', 'ln(' + bs + ')')) + row('<b>t ' + eqs(t, 2) + (unit ? ' ' + unit : '') + '</b>', 'res');
  }
  function pRow(b, unit) {
    var p = (b - 1) * 100;
    return row('(' + fmt(b, 6) + ' − 1) · 100 ' + eqs(p, 2)) + row('<b>' + (p >= 0 ? '+' : '−') + fmt(Math.abs(p)) + ' %' + (unit ? ' ' + unit : '') + '</b>', 'res');
  }
  function solveB(q, qs, t, unit) {
    var b = Math.pow(q, 1 / t);
    return row(qs + ' = b' + (t === 1 ? '' : sup(fmt(t, 4)))) + row('b = ' + (t === 1 ? '' : nroot(t, qs) + ' ' + (exact(b, 6) ? '= ' : '≈ ')) + B(fmt(b, 6))) + pRow(b, unit);
  }

  // ---------- Schritt 1: Prozent und b ----------
  if ($('wp-fig')) (function () {
    var pl = new Plot($('wp-fig'), { x0: 0, x1: 10, y0: 0, y1: 400, xs: 1, ys: 50 }), gp = knob('wp-p', draw);
    function draw() {
      var p = gp(), b = 1 + p / 100, i;
      pl.render();
      curve(pl, function (t) { return 100 * Math.pow(b, t); }, 'gl');
      for (i = 0; i <= 10; i++) { var y = 100 * Math.pow(b, i); if (y <= 400) pl.point([i, y], i ? 'pt0' : 'pd'); }
      lab(pl, [0, 100], '100', 'ld', 24, p > 0 ? 16 : -16);
      $('wp-out').innerHTML = row('100 % ' + (p >= 0 ? '+' : '−') + ' ' + fmt(Math.abs(p)) + ' % = ' + fmt(100 + p) + ' % = ' + B(fmt(b, 4))) + row('<b>' + Nf(100, b) + '</b>') +
        '<p class="small">' + (p > 0 ? t_('Zunahme, b ist größer als 1.', 'Growth, b is greater than 1.') : p < 0 ? t_('Abnahme, b ist kleiner als 1.', 'Decay, b is less than 1.') : t_('0 %: Es ändert sich nichts.', '0 %: nothing changes.')) + '</p>';
    }
    draw(); onResize(draw);
  })();

  // ---------- Geschichten für die Aufgaben ----------
  // w = Größe, g = wächst?, n = Startwerte, p = Prozent, u = Einheit, d = Nachkommastellen, z = Zeiteinheit
  var Z = {
    y: t_({ e: 'jedes Jahr', p: 'pro Jahr', n: 'Jahren', s: 'Jahre' }, { e: 'every year', p: 'per year', n: 'years', s: 'years' }),
    m: t_({ e: 'jeden Monat', p: 'pro Monat', n: 'Monaten', s: 'Monate' }, { e: 'every month', p: 'per month', n: 'months', s: 'months' }),
    d: t_({ e: 'jeden Tag', p: 'pro Tag', n: 'Tagen', s: 'Tage' }, { e: 'every day', p: 'per day', n: 'days', s: 'days' }),
    h: t_({ e: 'jede Stunde', p: 'pro Stunde', n: 'Stunden', s: 'Stunden' }, { e: 'every hour', p: 'per hour', n: 'hours', s: 'hours' })
  };
  var S = [
    { w: t_('Die Einwohnerzahl einer Stadt', 'The population of a town'), g: 1, n: [8000, 12000, 25000, 40000], p: [1.5, 2, 2.5, 3, 4], u: '', d: 0, z: Z.y },
    { w: t_('Die Zahl der Bakterien in einer Schale', 'The number of bacteria in a dish'), g: 1, n: [200, 500, 800, 1500], p: [15, 20, 25, 40, 60], u: '', d: 0, z: Z.h },
    { w: t_('Die Zahl der Follower eines Kanals', 'The number of followers of a channel'), g: 1, n: [300, 750, 1200, 5000], p: [4, 6, 8, 12], u: '', d: 0, z: Z.m },
    { w: t_('Die Fläche der Algen auf einem Teich', 'The area of algae on a pond'), g: 1, n: [2, 5, 12, 20], p: [5, 8, 12, 18], u: ' m²', d: 2, z: Z.d },
    { w: t_('Der Wert eines Autos', 'The value of a car'), g: 0, n: [18000, 24000, 32000, 45000], p: [8, 12, 15, 20], u: ' €', d: 2, z: Z.y },
    { w: t_('Die Menge eines Medikaments im Blut', 'The amount of a drug in the blood'), g: 0, n: [200, 400, 500, 800], p: [8, 12, 18, 25], u: ' mg', d: 2, z: Z.h, r: 1 },
    { w: t_('Die Masse eines radioaktiven Stoffs', 'The mass of a radioactive substance'), g: 0, n: [20, 50, 80, 120], p: [3, 6, 9, 14], u: ' g', d: 2, z: Z.d, r: 1 }
  ];
  function verb(s) { return s.g ? t_('nimmt', 'grows') : t_('nimmt', 'falls'); }
  function change(s, p) { return EN ? verb(s) + ' by ' + fmt(p) + ' % ' + s.z.e : 'nimmt ' + s.z.e + ' um ' + fmt(p) + ' % ' + (s.g ? 'zu' : 'ab'); }
  function start(s, N0, p) { return EN ? s.w + ' is ' + fmt(N0) + s.u + ' at the start and ' + change(s, p) + '.' : s.w + ' beträgt am Anfang ' + fmt(N0) + s.u + ' und ' + change(s, p) + '.'; }
  var nextS = fresh(S);

  // ---------- Schritt 2: Funktionsgleichung aufstellen ----------
  if ($('wf-q')) (function () {
    function show(s, N0, p, t) {
      var sp = s.g ? p : -p, b = 1 + sp / 100;
      $('wf-q').innerHTML = start(s, N0, p) + ' ' + t_('Stelle N(t) auf und berechne den Wert nach ' + t + ' ' + s.z.n + '.', 'Set up N(t) and work out the value after ' + t + ' ' + s.z.n + '.');
      $('wf-out').innerHTML = row(A('N<sub>0</sub> = ' + fmt(N0))) + row(bText(sp)) + row('<b>' + Nf(N0, b) + '</b>') + solveN(N0, b, t, s.d, s.u);
    }
    show(S[0], 12000, 2.5, 6);
    again('wf-z', function () { var s = nextS(); show(s, pick(s.n), pick(s.p), ri(3, 12)); });
  })();

  // ---------- Schritt 3: Halbwertszeit und Verdopplungszeit ----------
  if ($('wh-fig')) (function () {
    var mode = 'half', svg = $('wh-fig'), pl = new Plot(svg, { x0: 0, x1: 24, y0: 0, y1: 100, xs: 2, ys: 25 });
    var gp = knob('wh-p', draw), gt = knob('wh-t', draw), seg = $('wh-s');
    function draw() {
      var half = mode === 'half', p = gp(), t0 = gt(), b = half ? 1 - p / 100 : 1 + p / 100, f = half ? 0.5 : 2, T = Math.log(f) / Math.log(b);
      pl.opt.y1 = half ? 100 : 900; pl.opt.ys = half ? 25 : 100;
      function N(t) { return 100 * Math.pow(b, t); }
      var y0 = N(t0), y1 = y0 * f, t1 = t0 + T;
      pl.render();
      pl.line([t0, y0], [t1, y0], 'tline'); pl.line([t1, y0], [t1, y1], 'nline');
      curve(pl, N, 'gl');
      pl.point([t0, y0], 'pS'); pl.point([t1, y1], 'pN');
      lab(pl, [(t0 + t1) / 2, y0], 'T', 'lx', 0, half ? -13 : 16);
      lab(pl, [t1, y1], half ? t_('halb so viel', 'half as much') : t_('doppelt so viel', 'twice as much'), 'lN', half ? (t1 > 15 ? -20 : 58) : -62, half ? (t1 > 15 ? 20 : -12) : -10);
      $('wh-fx').innerHTML = Nf(100, b);
      $('wh-now').innerHTML = row(t_('Von t = ', 'From t = ') + fmt(t0) + t_(' weg: aus ', ' on: ') + fmt(y0, 1) + t_(' wird ', ' becomes ') + fmt(y1, 1) + '.');
      $('wh-out').innerHTML = row((half ? '0,5'.replace(',', EN ? '.' : ',') : '2') + ' · N<sub>0</sub> = N<sub>0</sub> · ' + B(fmt(b, 4)) + sup('T') + op(DIV + ' N<sub>0</sub>')) +
        tail(half ? fmt(0.5) : '2', fmt(b, 4), T).replace(/<sup>t<\/sup>/g, sup('T')).replace(/= t ·/g, '= T ·').replace('>t = ', '>T = ').replace('<b>t ', '<b>T ');
    }
    seg.querySelectorAll('button').forEach(function (bt) {
      bt.addEventListener('click', function () {
        mode = bt.getAttribute('data-v');
        seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === bt)); });
        draw();
      });
    });
    draw(); onResize(draw);
  })();

  // ---------- Schritt 4: Formel aus der Halbwertszeit ----------
  function halfRows(N0, T, t, d, u) {
    return row('N(t) = ' + A(fmt(N0)) + ' · ' + B(fmt(0.5)) + sup('t ' + DIV + ' ' + fmt(T))) + row('N(' + fmt(t) + ') = ' + fmt(N0) + ' · ' + fmt(0.5) + sup(fmt(t) + ' ' + DIV + ' ' + fmt(T)) + ' = ' + fmt(N0) + ' · ' + fmt(0.5) + sup(fmt(t / T, 4))) +
      row('<b>N(' + fmt(t) + ') ' + eqs(N0 * Math.pow(0.5, t / T), d) + (u || '') + '</b>', 'res');
  }
  if ($('wt-q')) (function () {
    var L = t_([['Jod-131', 'Tage', 'Tagen', 8, ' g'], ['Koffein im Blut', 'Stunden', 'Stunden', 5, ' mg'], ['Cäsium-137', 'Jahre', 'Jahren', 30, ' g'], ['Technetium-99m', 'Stunden', 'Stunden', 6, ' mg'], ['Tritium', 'Jahre', 'Jahren', 12.3, ' g'], ['Radon-222', 'Tage', 'Tagen', 3.8, ' g']],
      [['Iodine-131', 'days', 'days', 8, ' g'], ['Caffeine in the blood', 'hours', 'hours', 5, ' mg'], ['Caesium-137', 'years', 'years', 30, ' g'], ['Technetium-99m', 'hours', 'hours', 6, ' mg'], ['Tritium', 'years', 'years', 12.3, ' g'], ['Radon-222', 'days', 'days', 3.8, ' g']]);
    var next = fresh(L);
    function show(s, N0, t) {
      $('wt-q').innerHTML = t_('<strong>' + s[0] + '</strong> hat eine Halbwertszeit von rund ' + fmt(s[3]) + ' ' + s[2] + '. Am Anfang sind es ' + N0 + s[4] + '. Wie viel ist nach ' + fmt(t) + ' ' + s[2] + ' noch da?',
        '<strong>' + s[0] + '</strong> has a half-life of about ' + fmt(s[3]) + ' ' + s[2] + '. At the start there are ' + N0 + s[4] + '. How much is left after ' + fmt(t) + ' ' + s[2] + '?');
      var k = t / s[3];
      $('wt-out').innerHTML = halfRows(N0, s[3], t, 2, s[4]) + (Number.isInteger(k) ? hint(t_('Im Kopf: ' + k + '-mal halbieren.', 'In your head: halve it ' + k + ' times.')) : '');
    }
    show(L[0], 40, 24);
    again('wt-z', function () { var s = next(); show(s, pick([20, 40, 80, 100, 160, 200]), Math.random() < 0.5 ? s[3] * ri(2, 4) : rnd(s[3] * pick([0.4, 1.4, 1.8, 2.6]), 1)); });
  })();

  // ---------- Schritt 5: e und Lambda ----------
  if ($('we-fig')) (function () {
    var b5 = board($('we-fig'), [-4, 6, -1, 7]), gl = knob('we-l', draw);
    function draw() {
      var l = gl(), b = Math.exp(l), p = (b - 1) * 100;
      b5.render();
      $('we-fig').querySelectorAll('.axl').forEach(function (a, i) { a.textContent = i ? 'N(t)' : 't'; if (i) a.setAttribute('x', +a.getAttribute('x') + 10); });
      curve(b5, function (t) { return Math.exp(l * t); }, 'gl');
      b5.point([0, 1], null, 'pd'); b5.point([1, b], null, 'pk');
      $('we-out').innerHTML = row('<b>N(t) = ' + 'e' + sup(fmt(l) + ' · t') + '</b>') + row('b = e' + sup(fmt(l)) + ' ' + B(eqs(b, 4))) +
        '<p class="small">' + (l > 0 ? t_('λ positiv: ', 'λ positive: ') : l < 0 ? t_('λ negativ: ', 'λ negative: ') : 'λ = 0: ') + (l === 0 ? t_('es ändert sich nichts.', 'nothing changes.') : t_('pro Schritt ', 'per step ') + (p > 0 ? '+' : '−') + fmt(Math.abs(p)) + ' %.') + '</p>';
    }
    draw(); onResize(draw);
  })();
  if ($('wl-q')) (function () {
    function show(N0, p) {
      var b = 1 + p / 100, l = Math.log(b);
      $('wl-q').innerHTML = t_('Schreibe ', 'Write ') + '<span class="nw">' + Nf(N0, b) + '</span>' + t_(' mit der Basis e.', ' with base e.');
      $('wl-out').innerHTML = row('λ = ln(' + B(fmt(b, 4)) + ') ' + eqs(l, 4)) + row('<b>N(t) ≈ ' + A(fmt(N0)) + ' · e' + sup(fmt(l, 4) + ' · t') + '</b>', 'res') +
        hint(b > 1 ? t_('Kontrolle: b ist größer als 1, also muss λ positiv sein ✓', 'Check: b is greater than 1, so λ must be positive ✓') : t_('Kontrolle: b ist kleiner als 1, also muss λ negativ sein ✓', 'Check: b is less than 1, so λ must be negative ✓'));
    }
    show(50, -8);
    again('wl-z', function () { show(pick([20, 50, 80, 100, 300, 500]), pick([-30, -20, -15, -5, -2, 3, 5, 12, 20, 35, 60])); });
  })();

  // ---------- Gemischte Aufgaben ----------
  if ($('wm-q')) (function () {
    var level = 'easy', lastType = '', seg = $('wm-s');
    function build(type) {
      var s = nextS(), t = ri(3, 12), p = pick(s.p), N0 = pick(s.n), sp = s.g ? p : -p, b = 1 + sp / 100, N = rnd(N0 * Math.pow(b, t), s.d), q, h, ask, k;
      var chg = t_(s.g ? 'zugenommen' : 'abgenommen', s.g ? 'grown' : 'fallen');
      if (type === 'N') { q = start(s, N0, p); ask = t_('Berechne den Wert nach ' + t + ' ' + s.z.n + '.', 'Work out the value after ' + t + ' ' + s.z.n + '.'); h = row(bText(sp)) + solveN(N0, b, t, s.d, s.u); }
      if (type === 'N0') {
        q = t_(s.w + ' hat ' + s.z.e + ' um ' + fmt(p) + ' % ' + chg + ' und beträgt nach ' + t + ' ' + s.z.n + ' ' + fmt(N) + s.u + '.', s.w + ' has ' + chg + ' by ' + fmt(p) + ' % ' + s.z.e + ' and is ' + fmt(N) + s.u + ' after ' + t + ' ' + s.z.n + '.');
        ask = t_('Berechne den Anfangswert.', 'Work out the starting value.'); h = row(bText(sp)) + solveN0(N, b, t, s.d, s.u);
      }
      if (type === 't') {
        k = s.g ? pick([1.5, 1.8, 2.5]) : pick([0.7, 0.4, 0.25]); N = rnd(N0 * k, 2);
        q = start(s, N0, p); ask = t_('Nach welcher Zeit sind es ' + fmt(N) + s.u + '?', 'After what time is it ' + fmt(N) + s.u + '?'); h = row(bText(sp)) + solveT(N0, b, N, s.z.s);
      }
      if (type === 'p') {
        k = s.g ? pick([40, 65, 80, 150]) : pick([25, 40, 60, 75]); var f = 1 + (s.g ? k : -k) / 100;
        q = t_(s.w + ' hat in ' + t + ' ' + s.z.n + ' insgesamt um ' + k + ' % ' + chg + '.', s.w + ' has ' + chg + ' by ' + k + ' % in total over ' + t + ' ' + s.z.n + '.');
        ask = t_('Um wie viel Prozent ' + s.z.p + ' ist das?', 'What percentage ' + s.z.p + ' is that?');
        h = row(t_('Insgesamt: ', 'In total: ') + '1 ' + (s.g ? '+' : '−') + ' ' + fr(k, 100) + ' = ' + fmt(f, 4)) + solveB(f, fmt(f, 4), t, s.z.p) + hint(t_('Falle: ' + k + ' % durch ' + t + ' dividieren ist falsch, weil sich die Prozent jedes Mal auf den neuen Wert beziehen.', 'Trap: dividing ' + k + ' % by ' + t + ' is wrong, because the percentage refers to the new value each time.'));
      }
      if (type === 'T') {
        k = s.g ? 2 : 0.5; q = s.w + ' ' + change(s, p) + '.';
        ask = s.g ? t_('Berechne die Verdopplungszeit.', 'Work out the doubling time.') : t_('Berechne die Halbwertszeit.', 'Work out the half-life.');
        h = row(bText(sp)) + tail(fmt(k), fmt(b, 6), Math.log(k) / Math.log(b), s.z.s);
      }
      if (type === 'r') {
        k = s.g ? pick([3, 5, 10]) : pick([0.1, 0.2, 0.05, 0.01]); q = s.w + ' ' + change(s, p) + '.';
        ask = s.g ? t_('Nach welcher Zeit ist der Wert ' + k + '-mal so groß?', 'After what time is the value ' + k + ' times as large?') : t_('Nach welcher Zeit sind nur noch ' + fmt(k * 100) + ' % übrig?', 'After what time is only ' + fmt(k * 100) + ' % left?');
        h = row(bText(sp)) + tail(fmt(k), fmt(b, 6), Math.log(k) / Math.log(b), s.z.s);
      }
      if (type === '2') {
        var t1 = ri(1, 3), t2 = t1 + ri(2, 4), n1 = rnd(N0 * Math.pow(b, t1), s.d), n2 = rnd(N0 * Math.pow(b, t2), s.d);
        q = t_(s.w + ' ändert sich exponentiell. Nach ' + t1 + ' ' + (t1 === 1 ? { Jahren: 'Jahr', Monaten: 'Monat', Tagen: 'Tag', Stunden: 'Stunde' }[s.z.n] : s.z.n) + ' beträgt der Wert ' + fmt(n1) + s.u + ', nach ' + t2 + ' ' + s.z.n + ' ' + fmt(n2) + s.u + '.',
          s.w + ' changes exponentially. After ' + t1 + ' ' + (t1 === 1 ? s.z.n.slice(0, -1) : s.z.n) + ' the value is ' + fmt(n1) + s.u + ', after ' + t2 + ' ' + s.z.n + ' it is ' + fmt(n2) + s.u + '.');
        ask = t_('Stelle N(t) auf.', 'Set up N(t).'); h = twoPoints([t1, n1], [t2, n2], 'N(t)').html.replace(/ = a · /g, ' = N<sub>0</sub> · ').replace(/≈ a · /g, '≈ N<sub>0</sub> · ').replace('>a ', '>N<sub>0</sub> ').replace(t_('a fällt weg', 'a cancels'), t_('N<sub>0</sub> fällt weg', 'N<sub>0</sub> cancels'));
      }
      $('wm-q').innerHTML = q + ' <strong>' + ask + '</strong>'; $('wm-out').innerHTML = h;
    }
    function go() {
      var arr = level === 'easy' ? ['N', 'N0', 't'] : ['p', 'T', 'r', '2'], ty;
      do { ty = pick(arr); } while (ty === lastType);
      lastType = ty; build(ty);
    }
    seg.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        level = b.getAttribute('data-v');
        seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        go();
      });
    });
    go(); again('wm-z', go);
  })();

  // ---------- Rechner Teil 2 ----------
  if ($('wc-calc')) calculator('wc-calc', 'wc-mode', 'wc-out', {
    all: { N0: 'wc-N0', N: 'wc-N', p: 'wc-p', t: 'wc-t' },
    N: ['N0', 'p', 't'], N0: ['N', 'p', 't'], t: ['N0', 'N', 'p'], p: ['N0', 'N', 't'], T: ['p']
  }, function (m, v) {
    if (v.p != null && (v.p <= -100 || v.p === 0)) return { err: t_('Der Prozentsatz muss größer als −100 sein und darf nicht 0 sein.', 'The percentage must be greater than −100 and not 0.') };
    if ((v.N0 != null && v.N0 <= 0) || (v.N != null && v.N <= 0)) return { err: t_('N₀ und N(t) müssen größer als 0 sein.', 'N₀ and N(t) must be greater than 0.') };
    var b = 1 + v.p / 100, h = v.p == null ? '' : row(bText(v.p));
    if (m === 'N') return { html: h + solveN(v.N0, b, v.t, 4) };
    if (m === 'N0') return { html: h + solveN0(v.N, b, v.t, 4) };
    if (m === 't') return { html: h + solveT(v.N0, b, v.N) + (Math.log(v.N / v.N0) / Math.log(b) < 0 ? hint(t_('t ist negativ: Der Wert lag vor dem Startzeitpunkt.', 't is negative: the value was reached before the starting time.')) : '') };
    if (m === 'T') return { html: h + row(b > 1 ? t_('Verdopplungszeit, also Faktor 2:', 'Doubling time, so factor 2:') : t_('Halbwertszeit, also Faktor ', 'Half-life, so factor ') + fmt(0.5) + ':') + tail(b > 1 ? '2' : fmt(0.5), fmt(b, 6), Math.log(b > 1 ? 2 : 0.5) / Math.log(b)) };
    if (v.t === 0) return { err: t_('t darf nicht 0 sein.', 't must not be 0.') };
    var q = v.N / v.N0, qs = exact(q, 4) ? fmt(q, 4) : fr(fmt(v.N, 4), fmt(v.N0, 4));
    return { html: row(fmt(v.N, 4) + ' = ' + fmt(v.N0, 4) + ' · b' + sup(fmt(v.t, 4)) + op(DIV + ' ' + fmt(v.N0, 4))) + solveB(q, qs, v.t, t_('pro Zeitschritt', 'per time step')) };
  });
})();
