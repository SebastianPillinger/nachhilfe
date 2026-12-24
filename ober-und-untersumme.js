// Bestimmtes Integral: Untersumme und Obersumme (DE und EN).
// Braucht vektoren.js (window.VEK) für Zahlenformat und SVG-Helfer.
// Farben: Untersumme blau, Obersumme orange, Streifenbreite Δx grün, Funktion f lila, Hoch-/Tiefpunkt rot.
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, parse = V.parse;
  var EPS = 1e-9;
  function $(id) { return document.getElementById(id); }

  // ---------- Zahlen und Text ----------
  function r3(x) { var r = Math.round(x * 1000) / 1000; return r === 0 ? 0 : r; }
  function num(x) { return String(r3(x)).replace('.', EN ? '.' : ',').replace('-', '−'); }
  function par(x) { return r3(x) < 0 ? '(' + num(x) + ')' : num(x); }
  function exact(x) { return Math.abs(x - r3(x)) < EPS; }
  function eq(x) { return (exact(x) ? '= ' : '≈ ') + num(x); }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function sum(arr) { return arr.reduce(function (s, v) { return s + v; }, 0); }
  function plus(arr) { return arr.map(function (v, i) { return i ? par(v) : num(v); }).join(' + '); }
  function integral(a, b) { return '<span class="in-int"><span class="in-s">∫</span><span class="in-l"><span>' + num(b) + '</span><span>' + num(a) + '</span></span></span> f(x) dx'; }
  var U = 'u', O = 'o';
  function name(m, n) { return '<span class="c' + m + '">' + T.sym[m] + '<sub>' + n + '</sub></span>'; }

  var T = EN ? {
    sym: { u: 'L', o: 'U' },
    strip: 'Strip', of: 'of', from: 'from', to: 'to',
    small: 'smallest value', large: 'largest value', left: 'left edge', right: 'right edge', both: 'both edges equal', max: 'maximum', min: 'minimum',
    up: 'f is rising here.', down: 'f is falling here.', turnH: 'Careful, f turns here: the maximum is inside the strip.', turnT: 'Careful, f turns here: the minimum is inside the strip.', turn: 'Careful, f turns more than once in this strip.',
    rect: 'Rectangle', next: 'Next strip', again: 'Start again', sofar: 'So far', edges: 'Strip edges',
    diff: 'Difference', H: 'Max', L: 'Min', exact: 'exact',
    needNum: 'Please fill in all values.', needAB: 'b must be larger than a.', needN: 'n must be a whole number from 1 to 100.',
    many: 'With more than 12 strips only the results are shown.', smallS: 'smallest', largeS: 'largest', lower: 'Lower sum', upper: 'Upper sum', between: 'The integral lies in between'
  } : {
    sym: { u: 'U', o: 'O' },
    strip: 'Streifen', of: 'von', from: 'von', to: 'bis',
    small: 'kleinster Wert', large: 'größter Wert', left: 'linker Rand', right: 'rechter Rand', both: 'beide Ränder gleich', max: 'Hochpunkt', min: 'Tiefpunkt',
    up: 'f steigt hier.', down: 'f fällt hier.', turnH: 'Achtung, f kehrt hier um: Der Hochpunkt liegt im Streifen.', turnT: 'Achtung, f kehrt hier um: Der Tiefpunkt liegt im Streifen.', turn: 'Achtung, f kehrt in diesem Streifen mehrmals um.',
    rect: 'Rechteck', next: 'Nächster Streifen', again: 'Von vorne', sofar: 'Bisher', edges: 'Streifengrenzen',
    diff: 'Unterschied', H: 'H', L: 'T', exact: 'exakt',
    needNum: 'Bitte alle Werte ausfüllen.', needAB: 'b muss größer als a sein.', needN: 'n muss eine ganze Zahl von 1 bis 100 sein.',
    many: 'Bei mehr als 12 Streifen werden nur die Ergebnisse gezeigt.', smallS: 'kleinster', largeS: 'größter', lower: 'Untersumme', upper: 'Obersumme', between: 'Das Integral liegt dazwischen'
  };

  // ---------- Polynom p = [c0, c1, c2, c3] ----------
  function val(p, x) { return ((p[3] * x + p[2]) * x + p[1]) * x + p[0]; }
  function area(p, a, b) {
    function F(x) { return p.reduce(function (s, c, i) { return s + c * Math.pow(x, i + 1) / (i + 1); }, 0); }
    return F(b) - F(a);
  }
  // Hoch- und Tiefpunkte: f′(x) = 0 mit Vorzeichenwechsel
  function extrema(p) {
    var a = 3 * p[3], b = 2 * p[2], c = p[1], xs = [];
    if (Math.abs(a) < EPS) { if (Math.abs(b) > EPS) xs = [-c / b]; }
    else {
      var D = b * b - 4 * a * c;
      if (D > EPS) xs = [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)];
    }
    return xs.map(function (x) { return { x: x, y: val(p, x), max: 2 * p[2] + 6 * p[3] * x < 0 }; });
  }
  // Kleinster und größter Funktionswert in jedem Streifen: Ränder und Hoch-/Tiefpunkte im Streifen vergleichen
  function strips(p, a, b, n) {
    var ext = extrema(p), dx = (b - a) / n, list = [];
    for (var i = 0; i < n; i++) {
      var l = a + i * dx, r = a + (i + 1) * dx;
      var inside = ext.filter(function (e) { return e.x > l + EPS && e.x < r - EPS; });
      var s = { i: i, l: l, r: r, inside: inside, yl: val(p, l), yr: val(p, r) };
      s.u = pickY(s, -1); s.o = pickY(s, 1);
      list.push(s);
    }
    return { dx: dx, list: list, U: dx * sum(list.map(function (s) { return s.u.y; })), O: dx * sum(list.map(function (s) { return s.o.y; })) };
  }
  function pickY(s, dir) {
    var best = { x: s.l, y: s.yl, where: T.left };
    if (Math.abs(s.yr - s.yl) < EPS) best.where = T.both;
    else if ((s.yr - s.yl) * dir > 0) best = { x: s.r, y: s.yr, where: T.right };
    s.inside.forEach(function (e) { if ((e.y - best.y) * dir > EPS) best = { x: e.x, y: e.y, where: e.max ? T.max : T.min }; });
    return best;
  }
  function polyText(p) {
    var s = '';
    [3, 2, 1, 0].forEach(function (i) {
      var c = r3(p[i]); if (!c) return;
      var v = ['', 'x', 'x²', 'x³'][i], t = (Math.abs(c) === 1 && v) ? v : num(Math.abs(c)) + v;
      s += s ? (c < 0 ? ' − ' : ' + ') + t : (c < 0 ? '−' : '') + t;
    });
    return s || '0';
  }

  // ---------- Grafik ----------
  function niceStep(range, max) {
    var raw = range / max, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), k = raw / p;
    return p * (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10);
  }
  // o: p, a, b, x0, x1, y0, y1 und was gezeichnet wird: n, fill, u/o (Anzahl fertiger Rechtecke), cur {m, i}, ext, dx
  function draw(svg, o) {
    var W = Math.round(Math.max(320, Math.min(640, svg.parentNode.clientWidth || 640))), H = Math.round(W * 0.74);
    var L = 34, R = 16, TOP = 24, B = 44;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    function X(x) { return L + (x - o.x0) / (o.x1 - o.x0) * (W - L - R); }
    function Y(y) { return TOP + (o.y1 - y) / (o.y1 - o.y0) * (H - TOP - B); }
    function line(x1, y1, x2, y2, cls, g) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls }, g || svg); }
    function text(x, y, s, cls, anchor) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle', 'dominant-baseline': 'middle' }, svg, s); }
    var bottom = Y(o.y0), x, y, i;
    var sx = Math.max(o.x1 - o.x0 > 3 ? 1 : 0, niceStep(o.x1 - o.x0, 8)), sy = niceStep(o.y1 - o.y0, 9);
    var g = el('g', { 'class': 'grid' }, svg);
    for (x = Math.ceil(o.x0 / sx - EPS) * sx; x <= o.x1 + EPS; x += sx) line(X(x), Y(o.y0), X(x), Y(o.y1), '', g);
    for (y = Math.ceil(o.y0 / sy - EPS) * sy; y <= o.y1 + EPS; y += sy) line(X(o.x0), Y(y), X(o.x1), Y(y), '', g);

    // gesuchte Fläche
    var pts = [];
    for (i = 0; i <= 120; i++) { x = o.a + (o.b - o.a) * i / 120; pts.push(X(x) + ',' + Y(val(o.p, x))); }
    if (o.fill) el('polygon', { points: X(o.a) + ',' + Y(0) + ' ' + pts.join(' ') + ' ' + X(o.b) + ',' + Y(0), 'class': 'in-area' }, svg);

    var st = o.n ? strips(o.p, o.a, o.b, o.n) : null, w = st ? X(o.a + st.dx) - X(o.a) : 0;
    function rects(m, count) {
      for (var k = 0; k < count; k++) {
        var s = st.list[k], h = s[m].y, now = o.cur && o.cur.i === k;
        el('rect', { x: X(s.l), y: Math.min(Y(h), Y(0)), width: w, height: Math.abs(Y(h) - Y(0)), 'class': 'in-r ' + m + (now ? ' now' : '') + (o.n > 25 ? ' thin' : '') }, svg);
      }
    }
    if (st) {
      if (o.n <= 12) for (i = 0; i <= o.n; i++) line(X(o.a + i * st.dx), Y(0), X(o.a + i * st.dx), Y(val(o.p, o.a + i * st.dx)), 'in-cut');
      if (o.o) rects(O, o.o);
      if (o.u) rects(U, o.u);
    }

    line(X(o.x0), Y(0), X(o.x1) + 6, Y(0), 'in-ax');
    line(X(0), bottom, X(0), Y(o.y1) - 8, 'in-ax');
    text(X(o.x1) + 7, Y(0) - 12, 'x', 'axl'); text(X(0) + 13, Y(o.y1) - 9, 'y', 'axl');
    for (x = Math.ceil(o.x0 / sx - EPS) * sx; x <= o.x1 + EPS; x += sx) if (Math.abs(x) > EPS || o.y0 >= 0) text(X(x), Y(0) + 13, num(x), 'tick');
    for (y = Math.ceil(o.y0 / sy - EPS) * sy; y <= o.y1 + EPS; y += sy) if (Math.abs(y) > EPS) text(X(0) - 8, Y(y), num(y), 'tick', 'end');

    var curve = [];
    for (i = 0; i <= 240; i++) {
      x = o.x0 + (o.x1 - o.x0) * i / 240; y = val(o.p, x);
      if (y >= o.y0 - EPS && y <= o.y1 + EPS) curve.push(X(x) + ',' + Y(y)); else if (curve.length) { flush(); }
    }
    flush();
    function flush() { if (curve.length > 1) el('polyline', { points: curve.join(' '), 'class': 'in-f', fill: 'none' }, svg); curve = []; }

    // a und b
    [['a', o.a], ['b', o.b]].forEach(function (q) {
      line(X(q[1]), Y(o.y1), X(q[1]), bottom, 'in-ab');
      text(X(q[1]), bottom + 32, q[0], 'in-abl');
    });

    if (o.dx && st) {
      var yy = Y(0) - 12; // Breite des ersten Streifens
      line(X(o.a) + 2, yy, X(o.a) + w - 2, yy, 'in-dx');
      line(X(o.a) + 2, yy - 5, X(o.a) + 2, yy + 5, 'in-dx'); line(X(o.a) + w - 2, yy - 5, X(o.a) + w - 2, yy + 5, 'in-dx');
      text(X(o.a) + w / 2, yy - 14, 'Δx', 'in-l dx');
    }
    if (o.ext) extrema(o.p).forEach(function (e) {
      if (e.x < o.a - EPS || e.x > o.b + EPS) return;
      el('circle', { cx: X(e.x), cy: Y(e.y), r: 5, 'class': 'in-ext' }, svg);
      if (!o.cur || Math.abs(st.list[o.cur.i][o.cur.m].x - e.x) > EPS) text(X(e.x), Y(e.y) + (e.max ? -15 : 17), e.max ? T.H : T.L, 'in-l ext');
    });
    if (o.cur) {
      var c = st.list[o.cur.i][o.cur.m];
      el('circle', { cx: X(c.x), cy: Y(c.y), r: 6.5, 'class': 'in-dot ' + o.cur.m }, svg);
      // Beschriftung auf die Seite, auf der der Graph nicht im Weg ist
      var rise = val(o.p, c.x + 0.01) - val(o.p, c.x - 0.01);
      if (c.y < 0) rise = -rise;
      var near = X(c.x) < L + 80 ? 'start' : X(c.x) > W - 80 || rise > 0.001 ? 'end' : rise < -0.001 ? 'start' : 'middle';
      text(X(c.x) + (near === 'start' ? 8 : near === 'end' ? -9 : 0), Y(c.y) + (c.y < 0 ? 19 : -15), 'f(' + num(c.x) + ') ' + eq(c.y), 'in-l ' + o.cur.m, near);
    }
    return st;
  }
  var redraws = [];
  window.addEventListener('resize', function () { redraws.forEach(function (f) { f(); }); });
  function live(f) { redraws.push(f); f(); }

  // ---------- Regler ----------
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    function get() {
      var v = Math.round(parse(n.value));
      return isFinite(v) ? Math.max(+r.min, Math.min(+r.max, v)) : +r.min;
    }
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { r.value = get(); cb(); });
    n.addEventListener('change', function () { n.value = get(); cb(); });
    return get;
  }

  // ---------- Rechtecke Streifen für Streifen aufbauen ----------
  function sumRows(st, m, count, n) {
    var hs = st.list.slice(0, count).map(function (s) { return s[m].y; }), total = st.dx * sum(hs);
    if (count < n) return row(T.sofar + ': ' + plus(hs.map(function (h) { return h * st.dx; })) + (hs.length > 1 ? ' ' + eq(total) : ''), 'hint');
    return row(name(m, n) + ' = <span class="cdx">Δx</span> · (' + plus(hs) + ')', 'sep') +
      row(name(m, n) + ' = <span class="cdx">' + num(st.dx) + '</span> · ' + par(sum(hs)) + ' <b>' + eq(total) + '</b>');
  }
  function stepper(key, o) {
    var svg = $(key + '-fig'); if (!svg) return;
    var out = $(key + '-out'), next = $(key + '-next'), back = $(key + '-back'), seg = $(key + '-seg');
    var i = 0, m = o.m || U;
    function render() {
      var d = {}; for (var k in o) d[k] = o[k];
      d.u = d.o = 0; d[m] = i + 1; d.cur = { m: m, i: i };
      var st = draw(svg, d), s = st.list[i], c = s[m];
      var h = row('<b>' + T.strip + ' ' + (i + 1) + ' ' + T.of + ' ' + o.n + '</b>: ' + T.from + ' ' + num(s.l) + ' ' + T.to + ' ' + num(s.r));
      if (o.why) h += row(s.inside.length > 1 ? T.turn : s.inside.length ? (s.inside[0].max ? T.turnH : T.turnT) : s.yr > s.yl ? T.up : T.down, s.inside.length ? 'in-turn' : 'hint');
      h += row((m === U ? T.small : T.large) + ': <span class="c' + m + '">f(' + num(c.x) + ') ' + eq(c.y) + '</span> <span class="why">(' + c.where + ')</span>');
      h += row(T.rect + ': <span class="cdx">' + num(st.dx) + '</span> · <span class="c' + m + '">' + par(c.y) + '</span> ' + eq(st.dx * c.y));
      out.innerHTML = h + sumRows(st, m, i + 1, o.n);
      back.disabled = i === 0;
      next.textContent = i === o.n - 1 ? T.again : T.next;
    }
    next.addEventListener('click', function () { i = (i + 1) % o.n; render(); });
    back.addEventListener('click', function () { if (i) i--; render(); });
    if (seg) seg.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        m = b.getAttribute('data-m'); i = 0;
        seg.querySelectorAll('button').forEach(function (q) { q.setAttribute('aria-pressed', q === b ? 'true' : 'false'); });
        render();
      });
    });
    live(render);
  }

  // Rechenweg als Tabelle: jeder Streifen mit kleinstem und größtem Wert
  function tableHTML(p, a, b, n) {
    var st = strips(p, a, b, n), h = row('<span class="cdx">Δx</span> = <span class="fr"><span>' + num(b) + ' − ' + par(a) + '</span><span>' + n + '</span></span> ' + eq(st.dx));
    if (n <= 12) {
      h += '<div class="in-scroll"><table class="in-tab"><thead><tr><th>' + T.strip + '</th><th class="cu">' + T.smallS + '</th><th class="co">' + T.largeS + '</th></tr></thead><tbody>';
      st.list.forEach(function (s) {
        function cell(c) { return '<td>f(' + num(c.x) + ') ' + eq(c.y) + '<small' + (c.where === T.max || c.where === T.min ? ' class="in-turn"' : '') + '>' + c.where + '</small></td>'; }
        h += '<tr><td>' + num(s.l) + ' ' + T.to + ' ' + num(s.r) + '</td>' + cell(s.u) + cell(s.o) + '</tr>';
      });
      h += '</tbody></table></div>' + sumRows(st, U, n, n) + sumRows(st, O, n, n);
    } else {
      h += row(name(U, n) + ' <b>' + eq(st.U) + '</b>') + row(name(O, n) + ' <b>' + eq(st.O) + '</b>') + row(T.many, 'hint');
    }
    return h + row(T.between + ': ' + integral(a, b) + ' <b>' + eq(area(p, a, b)) + '</b>', 'sep');
  }
  // Häkchen für die Rechtecke: Ereignis nicht weitergeben, sonst verdeckt reveal.js die Lösung wieder
  function checks(ids, cb) {
    ids.forEach(function (id) {
      ['input', 'change'].forEach(function (t) { $(id).addEventListener(t, function (ev) { ev.stopPropagation(); if (t === 'change') cb(); }); });
    });
  }

  // ---------- Beispiele ----------
  var EASY = { p: [1, 0, 0.5, 0], a: 0, b: 4, x0: 0, x1: 4.5, y0: 0, y1: 10 };
  var HILL = { p: [1, 5, -1, 0], a: 0, b: 5, x0: 0, x1: 5.5, y0: 0, y1: 8.5 };
  var WAVE = { p: [1, 9, -6, 1], a: 0, b: 4, x0: 0, x1: 4.4, y0: 0, y1: 6 };
  var NEG = { p: [-4, 0, 1, 0], a: 0, b: 3, x0: 0, x1: 3.4, y0: -5, y1: 6 };
  function mix(o, more) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in more) r[k] = more[k]; return r; }

  // Schritt 1: Streifen
  if ($('i1-fig')) {
    var n1 = knob('i1-n', function () { d1(); });
    var d1 = function () {
      var n = n1(), st = draw($('i1-fig'), mix(EASY, { n: n, fill: true, dx: true })), e = [];
      for (var i = 0; i <= n; i++) e.push(num(i * st.dx));
      $('i1-out').innerHTML = row('<span class="cdx">Δx</span> = <span class="fr"><span>4 − 0</span><span>' + n + '</span></span> <b>' + eq(st.dx) + '</b>') +
        row(T.edges + ':<br>' + e.join(' &nbsp;|&nbsp; '), 'hint');
    };
    live(d1);
  }
  // Schritte 2 und 3
  stepper('i2', mix(EASY, { n: 4, m: U }));
  stepper('i3', mix(EASY, { n: 4, m: O }));

  // Schritt 4: beide zusammen, immer mehr Streifen
  if ($('i4-fig')) {
    var n4 = knob('i4-n', function () { d4(); });
    var d4 = function () {
      var n = n4(), st = draw($('i4-fig'), mix(EASY, { n: n, u: n, o: n })), A = area(EASY.p, 0, 4);
      $('i4-out').innerHTML = row(name(U, n) + ' ' + eq(st.U)) + row(name(O, n) + ' ' + eq(st.O)) +
        row(T.diff + ': ' + (exact(st.O - st.U) ? '' : '≈ ') + '<b>' + num(st.O - st.U) + '</b>', 'sep') + row(integral(0, 4) + ' ' + eq(A));
      var bar = $('i4-bar'), W = 300, lo = 4, hi = 36;
      while (bar.firstChild) bar.removeChild(bar.firstChild);
      bar.setAttribute('viewBox', '0 0 ' + W + ' 74');
      function X(v) { return 14 + (v - lo) / (hi - lo) * (W - 28); }
      el('line', { x1: X(lo), y1: 38, x2: X(hi), y2: 38, 'class': 'in-ax' }, bar);
      el('line', { x1: X(st.U), y1: 38, x2: X(st.O), y2: 38, 'class': 'in-gap' }, bar);
      el('line', { x1: X(A), y1: 26, x2: X(A), y2: 50, 'class': 'in-ex' }, bar);
      el('text', { x: X(A), y: 65, 'class': 'in-l f', 'text-anchor': 'middle' }, bar, T.exact);
      el('circle', { cx: X(st.U), cy: 38, r: 6, 'class': 'in-dot u' }, bar);
      el('circle', { cx: X(st.O), cy: 38, r: 6, 'class': 'in-dot o' }, bar);
      el('text', { x: X(st.U) - (n > 6 ? 6 : 0), y: 18, 'class': 'in-l u', 'text-anchor': n > 6 ? 'end' : 'middle' }, bar, T.sym.u);
      el('text', { x: X(st.O) + (n > 6 ? 6 : 0), y: 18, 'class': 'in-l o', 'text-anchor': n > 6 ? 'start' : 'middle' }, bar, T.sym.o);
    };
    live(d4);
  }
  // Schritt 5: f steigt und fällt, Schritt 6: unter der x-Achse
  stepper('i5', mix(HILL, { n: 5, ext: true, why: true }));
  stepper('i7', mix(NEG, { n: 3 }));

  // Aufgabe: Hoch- und Tiefpunkt
  if ($('i6-fig')) {
    var n6 = 2, chips = $('i6-chips').querySelectorAll('.chip');
    var fig6 = function () { draw($('i6-fig'), mix(WAVE, { n: n6, ext: true, u: $('i6-u').checked ? n6 : 0, o: $('i6-o').checked ? n6 : 0 })); };
    var d6 = function () {
      fig6(); $('i6-out').innerHTML = tableHTML(WAVE.p, 0, 4, n6);
      chips.forEach(function (c) { c.setAttribute('aria-pressed', +c.getAttribute('data-n') === n6 ? 'true' : 'false'); });
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { n6 = +c.getAttribute('data-n'); $('i6-u').checked = $('i6-o').checked = false; d6(); }); });
    checks(['i6-u', 'i6-o'], fig6);
    redraws.push(fig6); d6();
  }

  // ---------- Rechner ----------
  if ($('ic-fig')) {
    var F = ['ic-c0', 'ic-c1', 'ic-c2', 'ic-c3', 'ic-a', 'ic-b', 'ic-n'], cur = null;
    var figC = function () {
      if (!cur) return;
      var p = cur.p, a = cur.a, b = cur.b, lo = 0, hi = 0, i, pad = (b - a) * 0.08;
      for (i = 0; i <= 200; i++) { var y = val(p, a + (b - a) * i / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      if (hi - lo < EPS) hi = 1;
      var s = (hi - lo) * 0.14;
      draw($('ic-fig'), { p: p, a: a, b: b, x0: Math.min(0, a < 0 ? a - pad : a), x1: Math.max(0, b + pad), y0: lo < 0 ? lo - s : 0, y1: hi + (hi > 0 ? s : s / 2), n: cur.n, ext: true,
        u: $('ic-u').checked ? cur.n : 0, o: $('ic-o').checked ? cur.n : 0 });
    };
    var run = function () {
      var v = F.map(function (id) { var s = $(id).value.trim(); return s === '' && id.indexOf('ic-c') === 0 ? 0 : parse(s); });
      var err = v.some(function (x) { return !isFinite(x); }) ? T.needNum : v[5] <= v[4] ? T.needAB : (v[6] !== Math.round(v[6]) || v[6] < 1 || v[6] > 100) ? T.needN : '';
      $('ic-warn').textContent = err; $('ic-warn').hidden = !err;
      if (err) { $('ic-out').innerHTML = '<p class="warn">' + err + '</p>'; return; }
      cur = { p: v.slice(0, 4), a: v[4], b: v[5], n: v[6] };
      $('ic-fx').textContent = 'f(x) = ' + polyText(cur.p);
      $('ic-out').innerHTML = tableHTML(cur.p, cur.a, cur.b, cur.n);
      figC();
    };
    F.forEach(function (id) { $(id).addEventListener('input', run); });
    checks(['ic-u', 'ic-o'], figC);
    // Zufällige Parabel ohne negative Werte, deren Scheitel im Intervall liegt
    var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
    $('ic-rnd').addEventListener('click', function () {
      var s = Math.random() < 0.5 ? 1 : -1, xs = ri(2, 6) / 2, b = Math.ceil(xs) + ri(1, 2);
      var c = s > 0 ? Math.ceil(xs * xs) + ri(0, 2) : Math.max(0, b * b - 2 * xs * b) + ri(0, 3);
      var n = b % 2 === 0 && Math.random() < 0.4 ? b / 2 : b;
      [c, -s * 2 * xs, s, 0, 0, b, n].forEach(function (v, i) { $(F[i]).value = num(v); });
      $('ic-u').checked = $('ic-o').checked = false;
      run();
      $('ic-c2').dispatchEvent(new Event('change', { bubbles: true })); // Lösung wieder verdecken
    });
    redraws.push(figC); run();
  }
})();
