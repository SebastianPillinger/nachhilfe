// Textaufgaben, Teil 2: Geschwindigkeit, Weg und Zeit (DE und EN).
// Braucht terme.js (DOM-Helfer), bewegung.js (Zahlen, Fahrzeuge, Achsen) und reveal.js (Aufdecken).
(function () {
  var X = window.TERM, $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, ri = X.ri, pick = X.pick;
  var B = window.BEWEG, fmt = B.fmt, exact = B.exact, op = B.op, clockTime = B.clockTime, text = B.text, line = B.line;
  var EN = X.EN, S = '\u00a0';
  var T = EN ? {
    way: 'Distance', perHour: 'Every hour adds {x} km.', given: 'Given', wanted: 'Wanted', put: 'Put in', answer: 'Answer', check: 'Check', convert: 'Convert'
  } : {
    way: 'Weg', perHour: 'Jede Stunde kommen {x} km dazu.', given: 'Gegeben', wanted: 'Gesucht', put: 'Einsetzen', answer: 'Antwort', check: 'Probe', convert: 'Umrechnen'
  };

  // ---------- Was heißt 60 km/h? ----------
  (function blocks() {
    var svg = $('gs1-fig');
    if (!svg) return;
    var gv = knob('gs1-v', draw), gt = knob('gs1-t', draw);
    function draw() {
      var v = gv(), t = gt(), W = width(svg, 640), x0 = 26, x1 = W - 30, u = (x1 - x0) / 480;
      svg.setAttribute('viewBox', '0 0 ' + W + ' 156');
      svg.innerHTML = '';
      el('rect', { x: 0, y: 4, width: W, height: 48, rx: 8, 'class': 'road' }, svg);
      B.vehicle(svg, 'car', 'va', x0 + v * t * u, 34);
      for (var i = 0; i < t; i++) {
        var w = v * u, x = x0 + i * w;
        el('rect', { x: x, y: 70, width: w, height: 34, 'class': 'part p1' }, svg);
        if (w > 58) text(svg, x + w / 2, 93, 'inl p1', v + ' km');
        if (w > 26) text(svg, x + w / 2, 122, 'cap', '1 h');
      }
      text(svg, x0, 148, 'cap', t + ' · ' + v + ' km = ' + v * t + ' km', 'start');
      $('gs1-out').innerHTML = row('s = v·t') + row('s = ' + sp('p1', v) + '·' + t + ' = <b>' + v * t + ' km</b>');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Im Diagramm: schneller = steiler (Achsen fix) ----------
  (function graph() {
    var svg = $('gs2-fig');
    if (!svg) return;
    var gv = knob('gs2-v', draw), TMAX = 4, SMAX = 400;
    function draw() {
      var v = gv(), W = width(svg, 640), small = W < 480, H = small ? 262 : 330;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      var ax = B.axes(svg, { x0: 42, x1: W - 24, y0: H - 40, y1: 32 }, TMAX, SMAX, { t: 'h', s: 'km' }, T.way), px = ax.px, py = ax.py;
      var end = Math.min(TMAX, SMAX / v);
      el('path', { d: 'M' + px(0) + ' ' + py(0) + ' L' + px(end) + ' ' + py(v * end), 'class': 'way wa' }, svg);
      // Steigungsdreieck: 1 h nach rechts, v nach oben
      line(svg, px(1), py(v), px(2), py(v), 'step');
      line(svg, px(2), py(v), px(2), py(2 * v), 'step up');
      text(svg, px(1.5), py(v) + 18, 'inl', '1 h');
      text(svg, px(2) + 8, py(1.5 * v) + 6, 'inl p2', v + ' km', 'start');
      $('gs2-out').innerHTML = row('v = <b class="p2">' + v + ' km/h</b>') + row(T.perHour.replace('{x}', sp('p2', v)), 'hint');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Übungen ----------
  (function practice() {
    var q = $('gs-ex-q');
    if (!q) return;
    var WHO = EN ? [['A cyclist', 'rides', [12, 28, 2]], ['A car', 'drives', [40, 130, 10]], ['A train', 'travels', [80, 200, 20]], ['A truck', 'drives', [50, 80, 10]]]
      : [['Ein Rad', 'fährt', [12, 28, 2]], ['Ein Auto', 'fährt', [40, 130, 10]], ['Ein Zug', 'fährt', [80, 200, 20]], ['Ein LKW', 'fährt', [50, 80, 10]]];
    var TIMES = [0.25, 0.5, 0.75, 1.25, 1.5, 1.75, 2, 2.5, 3], ODD = [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.4, 1.6];
    function whole(n) { return Math.abs(n - Math.round(n)) < 1e-9; }
    function base(times) {
      for (;;) {
        var w = pick(WHO), v = w[2][0] + w[2][2] * ri(0, (w[2][1] - w[2][0]) / w[2][2]), t = pick(times);
        if (whole(v * t)) return { w: w, v: v, t: t, s: Math.round(v * t) };
      }
    }
    // Zeit als Kommazahl herleiten bzw. zurückrechnen
    function toHours(t) {
      var h = Math.floor(t), m = Math.round((t - h) * 60);
      return m ? row(T.convert + ': ' + m + ' min = ' + m + ' : 60 = ' + fmt(m / 60) + ' h' + (h ? ', &ensp;t = ' + fmt(t) + ' h' : '')) : '';
    }
    function toMinutes(t) {
      var h = Math.floor(t), f = t - h;
      return f > 1e-9 ? row(T.convert + ': ' + fmt(f) + '·60 = ' + fmt(f * 60, 0) + ' min') : '';
    }
    function answer(s) { return row(T.answer + ': <b>' + s + '</b>', 'res'); }
    function check(s) { return row(T.check + ': ' + s + ' ✓', 'hint'); }
    var MAKE = {
      s: function (times) {
        var o = base(times), t = clockTime(o.t, 'h');
        return [EN ? o.w[0] + ' ' + o.w[1] + ' at ' + o.v + S + 'km/h for ' + t + '. How far does it get?' : o.w[0] + ' ' + o.w[1] + ' ' + t + ' lang mit ' + o.v + S + 'km/h. Wie weit kommt es?'.replace('es?', /Zug|LKW/.test(o.w[0]) ? 'er?' : 'es?'),
          toHours(o.t) + row('s = v·t') + row('s = ' + o.v + '·' + fmt(o.t)) + answer('s = ' + o.s + ' km')];
      },
      v: function (times) {
        var o = base(times), t = clockTime(o.t, 'h');
        return [EN ? o.w[0] + ' covers ' + o.s + S + 'km in ' + t + '. How fast is it on average?' : o.w[0] + ' ' + o.w[1] + ' in ' + t + ' genau ' + o.s + S + 'km weit. Wie hoch ist die durchschnittliche Geschwindigkeit?',
          toHours(o.t) + row('s = v·t') + row(o.s + ' = ' + sp('cx', 'v') + '·' + fmt(o.t) + (o.t === 1 ? '' : ' ' + op(': ' + fmt(o.t)))) + answer('v = ' + o.v + ' km/h') + check(o.v + '·' + fmt(o.t) + ' = ' + o.s)];
      },
      t: function (times) {
        var o = base(times);
        return [EN ? o.w[0] + ' ' + o.w[1] + ' at ' + o.v + S + 'km/h. How long does it take for ' + o.s + S + 'km?' : o.w[0] + ' ' + o.w[1] + ' mit ' + o.v + S + 'km/h. Wie lange dauert es für ' + o.s + S + 'km?',
          row('s = v·t') + row(o.s + ' = ' + o.v + '·' + sp('cx', 't') + ' ' + op(': ' + o.v)) + row(sp('cx', 't') + ' = ' + fmt(o.t) + ' h') + toMinutes(o.t) + answer('t = ' + clockTime(o.t, 'h')) + check(o.v + '·' + fmt(o.t) + ' = ' + o.s)];
      },
      clock: function () {
        var o = base([0.75, 1.25, 1.5, 1.75, 2.25, 2.5]), a = ri(24, 60) * 15 + pick([0, 5, 10]), z = a + Math.round(o.t * 60);
        function hm(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
        return [EN ? o.w[0] + ' sets off at ' + hm(a) + ' and arrives at ' + hm(z) + ' after ' + o.s + S + 'km. How fast is it on average?' : o.w[0] + ' ' + o.w[1] + ' um ' + hm(a) + ' Uhr los und kommt nach ' + o.s + S + 'km um ' + hm(z) + ' Uhr an. Wie hoch ist die durchschnittliche Geschwindigkeit?',
          row('t = ' + hm(z) + ' − ' + hm(a) + ' = ' + clockTime(o.t, 'h')) + toHours(o.t) + row(o.s + ' = ' + sp('cx', 'v') + '·' + fmt(o.t) + ' ' + op(': ' + fmt(o.t))) + answer('v = ' + o.v + ' km/h') + check(o.v + '·' + fmt(o.t) + ' = ' + o.s)];
      },
      ms: function () {
        var m = ri(2, 40), k = m * 3.6;
        return ri(0, 1) ? [EN ? 'How many km/h are ' + m + S + 'm/s?' : 'Wie viele km/h sind ' + m + S + 'm/s?', row(m + '·' + fmt(3.6)) + answer(fmt(k) + ' km/h')]
          : [EN ? 'How many m/s are ' + fmt(k) + S + 'km/h?' : 'Wie viele m/s sind ' + fmt(k) + S + 'km/h?', row(fmt(k) + ' : ' + fmt(3.6)) + answer(m + ' m/s')];
      }
    };
    var LEVELS = [['s'], ['v'], ['t'], ['s2', 'v2', 't2', 'clock', 'ms']], level = 0, last = '', segs = document.querySelectorAll('#gs-ex-seg button');
    function show() {
      var L = LEVELS[level], k = last = pick(L.filter(function (n) { return L.length < 2 || n !== last; }));
      var r = MAKE[k.charAt(1) === '2' ? k.charAt(0) : k](level === 3 ? ODD : TIMES);
      q.textContent = r[0];
      $('gs-ex-sol').innerHTML = r[1];
    }
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        level = i;
        segs.forEach(function (s, j) { s.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        show();
      });
    });
    $('gs-ex-new').addEventListener('click', show);
    show();
  })();
})();
