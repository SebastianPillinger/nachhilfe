// Winkelfunktionen, Teil 2: Einheitskreis (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var RAD = Math.PI / 180;
  var T = EN ? {
    dec: '.', q: 'Quadrant', undef: 'not defined (cos α = 0)',
    drag: 'Point P on the unit circle', fillNum: 'Please enter a number.',
    range1: 'sin and cos are always between −1 and 1. There is no angle for this value.',
    one: 'Only one solution, because P lies on an axis.', both: 'Both angles between 0° and 360°:', onlyOne: 'Solution:',
    sameSin: 'Same sine', sameCos: 'Same cosine', axis: 'on an axis',
    calcAt: 'calculator', plus360: '+ 360°, so the angle lies between 0° and 360°'
  } : {
    dec: ',', q: 'Quadrant', undef: 'nicht definiert (cos α = 0)',
    drag: 'Punkt P auf dem Einheitskreis', fillNum: 'Bitte eine Zahl eingeben.',
    range1: 'sin und cos liegen immer zwischen −1 und 1. Für diesen Wert gibt es keinen Winkel.',
    one: 'Nur eine Lösung, weil P auf einer Achse liegt.', both: 'Beide Winkel zwischen 0° und 360°:', onlyOne: 'Lösung:',
    sameSin: 'Gleicher Sinus', sameCos: 'Gleicher Cosinus', axis: 'auf einer Achse',
    calcAt: 'Taschenrechner', plus360: '+ 360°, damit der Winkel zwischen 0° und 360° liegt'
  };

  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function fmt(x, d) {
    if (d == null) d = 2;
    var r = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    if (Object.is(r, -0)) r = 0;
    return String(r).replace('.', T.dec).replace('-', '−');
  }
  function eq(x, d) { if (d == null) d = 2; return (isInt(x * Math.pow(10, d)) ? '= ' : '≈ ') + fmt(x, d); }
  function par(x, d) { return x < 0 ? '(' + fmt(x, d) + ')' : fmt(x, d); }
  function parse(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-').trim()); }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function c(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function deg(x) { return fmt(x) + '°'; }
  function pdeg(x) { return x < 0 ? '(' + deg(x) + ')' : deg(x); }
  function norm(a) { a = a % 360; if (a < 0) a += 360; return Math.round(a * 1e6) / 1e6; }
  // exakte Werte bei Achsenwinkeln (sonst kommt z. B. cos 90° = 6e-17)
  function sinD(a) { var n = norm(a); if (n === 0 || n === 180) return 0; if (n === 90) return 1; if (n === 270) return -1; return Math.sin(a * RAD); }
  function cosD(a) { var n = norm(a); if (n === 90 || n === 270) return 0; if (n === 0) return 1; if (n === 180) return -1; return Math.cos(a * RAD); }
  function quadrant(a) {
    var n = norm(a);
    if (n % 90 === 0) return 0;
    return Math.floor(n / 90) + 1;
  }
  var ROM = ['', 'I', 'II', 'III', 'IV'];

  // ---------- Einheitskreis zeichnen ----------
  // st = { a: Winkel in Grad }, o = { min, max (Grad), ymax, xmax, extras: function(api) }
  function Circle(svg, st, o) {
    var self = this;
    this.draw = function () {
      var xr = o.xmax || 1.45, yr = o.ymax || 1.45;
      var W = Math.round(Math.max(300, Math.min(o.maxW || 560, svg.parentNode.clientWidth || 560)));
      var pad = 14;
      var u = (W - 2 * pad) / (2 * xr);
      var Hh = Math.round(2 * yr * u + 2 * pad);
      self.u = u; self.W = W;
      var cx = W / 2, cy = Hh / 2;
      function P(p) { return [cx + p[0] * u, cy - p[1] * u]; }
      self.P = P;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cid = svg.id + '-clip', defs = el('defs', {}, svg), cp = el('clipPath', { id: cid }, defs);
      el('rect', { x: 0, y: 0, width: W, height: Hh }, cp);
      var g = el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
      var top = el('g', {}, svg);
      function line(p, q, cls, gg) { var a = P(p), b = P(q); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls }, gg || g); }
      function text(p, s, cls, dx, dy, anchor, gg) { var a = P(p); return el('text', { x: a[0] + (dx || 0), y: a[1] + (dy || 0), 'class': cls, 'text-anchor': anchor || 'middle', 'dominant-baseline': 'middle' }, gg || g, s); }
      self.line = line; self.text = text; self.g = g; self.top = top;

      // Hilfsgitter bei 0,5 und Achsen
      for (var i = -2; i <= 2; i++) {
        var v = i * 0.5;
        if (Math.abs(v) <= xr && i !== 0) line([v, -yr], [v, yr], 'ucgrid');
        if (Math.abs(v) <= yr && i !== 0) line([-xr, v], [xr, v], 'ucgrid');
      }
      for (var j = Math.ceil(-yr * 2); j <= Math.floor(yr * 2); j++) if (Math.abs(j * 0.5) > 1.01) line([-xr, j * 0.5], [xr, j * 0.5], 'ucgrid');
      line([-xr, 0], [xr, 0], 'ucaxis'); line([0, -yr], [0, yr], 'ucaxis');
      text([xr, 0], 'x', 'axl', -8, -12); text([0, yr], 'y', 'axl', 12, 10);
      [1, -1].forEach(function (s) {
        line([s, -0.03], [s, 0.03], 'ucaxis'); line([-0.03, s], [0.03, s], 'ucaxis');
        text([s, 0], fmt(s), 'tick', s > 0 ? 10 : -14, 14);
        text([0, s], fmt(s), 'tick', -14, s > 0 ? -10 : 12);
      });
      if (o.quadrants) {
        [[0.75, 1.2, 'I'], [-0.75, 1.2, 'II'], [-0.75, -1.2, 'III'], [0.75, -1.2, 'IV']].forEach(function (q, k) {
          text([q[0], q[1]], q[2], 'quad' + (quadrant(st.a) === k + 1 ? ' on' : ''));
        });
      }
      var r0 = P([0, 0]);
      el('circle', { cx: r0[0], cy: r0[1], r: u, 'class': 'ucircle2' }, g);

      var a = st.a, cs = cosD(a), sn = sinD(a);
      // Winkelbogen gegen den Uhrzeigersinn ab der positiven x-Achse
      var ar = Math.min(0.28, 0.28) * u, n = norm(a);
      if (n > 0) {
        var ex = r0[0] + ar * Math.cos(-a * RAD), ey = r0[1] + ar * Math.sin(-a * RAD);
        var big = n > 180 ? 1 : 0;
        el('path', { d: 'M' + r0[0] + ',' + r0[1] + ' L' + (r0[0] + ar) + ',' + r0[1] + ' A' + ar + ',' + ar + ' 0 ' + big + ' 0 ' + ex + ',' + ey + ' Z', 'class': 'angle-fill' }, g);
        el('path', { d: 'M' + (r0[0] + ar) + ',' + r0[1] + ' A' + ar + ',' + ar + ' 0 ' + big + ' 0 ' + ex + ',' + ey, 'class': 'angle-arc' }, g);
        var lr = ar + 20, la = -(n / 2) * RAD;
        el('text', { x: r0[0] + lr * Math.cos(la), y: r0[1] + lr * Math.sin(la), 'class': 'alab', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, top, 'α');
      }
      if (o.extras) o.extras(self, cs, sn);
      // Radius und Projektionen
      if (!o.noLegs) {
        if (Math.abs(cs) > 1e-9) line([0, 0], [cs, 0], 'edge sak');
        if (Math.abs(sn) > 1e-9) line([cs, 0], [cs, sn], 'edge sgk');
      }
      line([0, 0], [cs, sn], 'edge shh rad');
      if (!o.noLegs) {
        if (Math.abs(cs) > 0.12) text([cs / 2, 0], 'cos α', 'slab lak', 0, sn >= 0 ? 16 : -16, null, top);
        if (Math.abs(sn) > 0.12) text([cs, sn / 2], 'sin α', 'slab lgk', cs >= 0 ? 10 : -10, 0, cs >= 0 ? 'start' : 'end', top);
      }
      text([cs / 2, sn / 2], '1', 'slab lhh', -sn * 14, -cs * 14, null, top);
      // Punkt P, ziehbar
      var pp = P([cs, sn]);
      var h = el('circle', { cx: pp[0], cy: pp[1], r: 14, 'class': 'handle hP', tabindex: 0, role: 'slider', 'aria-label': T.drag, 'aria-valuenow': Math.round(n), 'aria-valuemin': o.min, 'aria-valuemax': o.max }, top);
      el('circle', { cx: pp[0], cy: pp[1], r: 6, 'class': 'hdot hP', 'pointer-events': 'none' }, top);
      var lx = cs >= 0 ? 14 : -14;
      el('text', { x: pp[0] + lx, y: pp[1] + (sn >= 0 ? -16 : 22), 'class': 'ptl pP', 'text-anchor': cs >= 0 ? 'start' : 'end' }, top, 'P');
      h.addEventListener('pointerdown', function (ev) { ev.preventDefault(); self.drag = true; svg.setPointerCapture && svg.setPointerCapture(ev.pointerId); });
      h.addEventListener('keydown', function (ev) {
        var d = { ArrowRight: -1, ArrowDown: -1, ArrowLeft: 1, ArrowUp: 1 }[ev.key];
        if (!d) return;
        ev.preventDefault(); self.set(st.a + d);
        var again = svg.querySelector('.handle'); if (again) again.focus();
      });
    };
    this.set = function (a) {
      a = Math.round(a);
      if (o.max === 90) a = Math.max(o.min, Math.min(o.max, a));
      else { a = ((a % 360) + 360) % 360; }
      st.a = a; o.onChange();
    };
    svg.addEventListener('pointermove', function (ev) {
      if (!self.drag) return;
      var r = svg.getBoundingClientRect(), s = self.W / r.width;
      var x = (ev.clientX - r.left) * s, y = (ev.clientY - r.top) * s;
      var o0 = self.P([0, 0]);
      var a = Math.atan2(-(y - o0[1]), x - o0[0]) / RAD;
      if (o.max === 90 && a < -45) a = 0; else if (o.max === 90 && a > 135) a = 90;
      self.set(a);
    });
    function stop() { self.drag = false; }
    svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
    svg.style.touchAction = 'pan-y pinch-zoom'; // Ziehen nur auf den Punkten, siehe handy.js
    window.addEventListener('resize', function () { if (!self.drag) self.draw(); });
  }

  // Regler und Zahlenfeld mit Zustand koppeln
  function link(id, st, circ, min, max) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { circ.set(parseFloat(r.value)); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) circ.set(Math.max(min, Math.min(max, v))); });
    return function () { r.value = st.a; if (document.activeElement !== n) n.value = st.a; };
  }
  function setup(id, start, opts, render) {
    var svg = $(id); if (!svg) return;
    var st = { a: start }, sync;
    opts.onChange = function () { if (sync) sync(); circ.draw(); render(st.a); };
    var circ = new Circle(svg, st, opts);
    sync = link(id + '-a', st, circ, opts.min, opts.max);
    sync(); circ.draw(); render(st.a);
  }
  var val = function (cls, name, a, v) { return row(c(cls, name) + ' ' + deg(a) + ' <b>' + eq(v) + '</b>'); };

  // ---------- Schritt 1: erster Quadrant ----------
  setup('uc1', 35, { min: 0, max: 90 }, function (a) {
    var cs = cosD(a), sn = sinD(a);
    $('uc1-out').innerHTML =
      row(c('cak', 'cos') + ' α = ' + fr(c('cak', EN ? 'adj' : 'AK'), '1') + ' = ' + c('cak', 'x') + ' <b>' + eq(cs) + '</b>') +
      row(c('cgk', 'sin') + ' α = ' + fr(c('cgk', EN ? 'opp' : 'GK'), '1') + ' = ' + c('cgk', 'y') + ' <b>' + eq(sn) + '</b>') +
      row('P = (' + fmt(cs) + ' | ' + fmt(sn) + ')');
  });

  // ---------- Schritt 2: ganzer Kreis, Vorzeichen ----------
  setup('uc2', 145, { min: 0, max: 359, quadrants: true }, function (a) {
    var cs = cosD(a), sn = sinD(a), q = quadrant(a);
    $('uc2-out').innerHTML = row('<b>' + (q ? T.q + ' ' + ROM[q] : deg(a) + ': ' + T.axis) + '</b>') +
      val('cak', 'cos', a, cs) + val('cgk', 'sin', a, sn);
    document.querySelectorAll('#uc2-signs tr[data-q]').forEach(function (tr) { tr.classList.toggle('on', +tr.getAttribute('data-q') === q); });
  });

  // ---------- Schritt 3: zwei Winkel mit gleichem Wert ----------
  var mode3 = 'sin';
  var mirror = {
    quadrants: false, min: 0, max: 359,
    extras: function (api, cs, sn) {
      var m = mode3 === 'sin' ? [-cs, sn] : [cs, -sn];
      if (mode3 === 'sin') api.line([-1.45, sn], [1.45, sn], 'mirror sinl');
      else api.line([cs, -1.45], [cs, 1.45], 'mirror cosl');
      api.line([0, 0], m, 'ghostrad');
      var p = api.P(m);
      el('circle', { cx: p[0], cy: p[1], r: 6, 'class': 'pt2' }, api.top);
      el('text', { x: p[0] + (m[0] >= 0 ? 12 : -12), y: p[1] + (m[1] >= 0 ? -14 : 22), 'class': 'ptl pQ', 'text-anchor': m[0] >= 0 ? 'start' : 'end' }, api.top, 'Q');
    }
  };
  setup('uc3', 30, mirror, function (a) {
    var b = mode3 === 'sin' ? norm(180 - a) : norm(360 - a);
    var out = mode3 === 'sin'
      ? row(c('cgk', 'sin') + ' ' + deg(a) + ' ' + eq(sinD(a))) + row(c('cgk', 'sin') + ' ' + deg(b) + ' ' + eq(sinD(b))) + row('180° − ' + deg(a) + ' = <b>' + deg(b) + '</b>', 'hint')
      : row(c('cak', 'cos') + ' ' + deg(a) + ' ' + eq(cosD(a))) + row(c('cak', 'cos') + ' ' + deg(b) + ' ' + eq(cosD(b))) + row('360° − ' + deg(a) + ' = <b>' + deg(b) + '</b>', 'hint');
    if (norm(a) === b) out += row(T.one, 'hint');
    $('uc3-out').innerHTML = out;
  });
  var s3a = $('uc3-sin'), s3b = $('uc3-cos');
  if (s3a) {
    var set3 = function (m) {
      mode3 = m;
      s3a.setAttribute('aria-pressed', m === 'sin'); s3b.setAttribute('aria-pressed', m === 'cos');
      $('uc3-rule-sin').hidden = m !== 'sin'; $('uc3-rule-cos').hidden = m !== 'cos';
      $('uc3-a').dispatchEvent(new Event('input'));
    };
    s3a.addEventListener('click', function () { set3('sin'); });
    s3b.addEventListener('click', function () { set3('cos'); });
  }

  // ---------- Schritt 4: Tangens ----------
  setup('uc4', 35, {
    min: 0, max: 359, ymax: 2, xmax: 1.55, noLegs: true,
    extras: function (api, cs, sn) {
      api.line([1, -2.4], [1, 2.4], 'tanline');
      if (Math.abs(cs) < 1e-9) return;
      var t = sn / cs;
      api.line([-cs * 3, -sn * 3], [cs * 3, sn * 3], 'ray');
      api.line([0, 0], [1, t], 'raystrong');
      api.line([1, 0], [1, t], 'edge stan');
      if (Math.abs(t) > 0.15 && Math.abs(t) < 2.2) api.text([1, t / 2], 'tan α', 'slab ltan', 10, 0, 'start', api.top);
    }
  }, function (a) {
    var cs = cosD(a), sn = sinD(a);
    $('uc4-out').innerHTML = Math.abs(cs) < 1e-9
      ? row(c('ctan', 'tan') + ' ' + deg(a) + ': ' + T.undef)
      : row(c('ctan', 'tan') + ' ' + deg(a) + ' = ' + fr(c('cgk', fmt(sn)), c('cak', fmt(cs))) + ' <b>' + eq(sn / cs) + '</b>');
  });

  // ---------- Schritt 5: sin² + cos² = 1 ----------
  setup('uc5', 35, { min: 0, max: 359 }, function (a) {
    var cs = cosD(a), sn = sinD(a);
    $('uc5-out').innerHTML =
      row(c('cgk', 'sin') + '² ' + deg(a) + ' + ' + c('cak', 'cos') + '² ' + deg(a)) +
      row('= ' + c('cgk', par(sn, 4) + '²') + ' + ' + c('cak', par(cs, 4) + '²')) +
      row('= ' + fmt(sn * sn, 4) + ' + ' + fmt(cs * cs, 4) + ' <b>= 1</b>');
  });

  // ---------- Rechner ----------
  var calc = $('uc-calc');
  if (calc) {
    var mode = $('ucc-mode'), inp = $('ucc-v'), lab = $('ucc-l'), out = $('ucc-out');
    var labels = { a: EN ? 'Angle α in °' : 'Winkel α in °', sin: 'sin α =', cos: 'cos α =', tan: 'tan α =' };
    function layout() { lab.textContent = labels[mode.value]; }
    function sols(list) { return list.map(function (x) { return '<b>' + deg(x) + '</b>'; }).join(EN ? ' and ' : ' und '); }
    function run() {
      var v = parse(inp.value), m = mode.value;
      function warn(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (!isFinite(v)) return warn(T.fillNum);
      var h = '';
      if (m === 'a') {
        var cs = cosD(v), sn = sinD(v), q = quadrant(v), n = norm(v);
        h += row((q ? T.q + ' ' + ROM[q] : T.axis) + (n !== v ? ' (' + deg(v) + ' = ' + deg(n) + ')' : ''), 'hint');
        h += val('cgk', 'sin', v, sn) + val('cak', 'cos', v, cs);
        h += Math.abs(cs) < 1e-9 ? row(c('ctan', 'tan') + ' ' + deg(v) + ': ' + T.undef)
          : row(c('ctan', 'tan') + ' ' + deg(v) + ' = ' + fr(fmt(sn, 4), fmt(cs, 4)) + ' <b>' + eq(sn / cs) + '</b>');
        h += row(T.sameSin + ': ' + deg(norm(180 - n)) + ' &nbsp; ' + T.sameCos + ': ' + deg(norm(360 - n)), 'hint');
      } else if (m === 'sin') {
        if (v < -1 || v > 1) return warn(T.range1);
        var a1 = Math.asin(v) / RAD;
        h += row('α<sub>1</sub> = sin<sup>−1</sup>(' + fmt(v, 4) + ') ' + eq(a1) + '°' + ' <span class="op">' + T.calcAt + '</span>');
        if (a1 < 0) h += row('α<sub>1</sub> = ' + deg(a1) + ' + 360° ' + eq(a1 + 360) + '°');
        var b1 = 180 - a1;
        if (Math.abs(v) === 1) h += row(T.one, 'hint');
        else h += row('α<sub>2</sub> = 180° − ' + pdeg(a1) + ' ' + eq(b1) + '°');
        h += row((Math.abs(v) === 1 ? T.onlyOne : T.both) + ' ' + sols(Math.abs(v) === 1 ? [norm(a1)] : [norm(a1), norm(b1)].sort(function (x, y) { return x - y; })));
      } else if (m === 'cos') {
        if (v < -1 || v > 1) return warn(T.range1);
        var c1 = Math.acos(v) / RAD;
        h += row('α<sub>1</sub> = cos<sup>−1</sup>(' + fmt(v, 4) + ') ' + eq(c1) + '°' + ' <span class="op">' + T.calcAt + '</span>');
        if (Math.abs(v) === 1) h += row(T.one, 'hint');
        else h += row('α<sub>2</sub> = 360° − ' + deg(c1) + ' ' + eq(360 - c1) + '°');
        h += row((Math.abs(v) === 1 ? T.onlyOne : T.both) + ' ' + sols(Math.abs(v) === 1 ? [norm(c1)] : [norm(c1), norm(360 - c1)]));
      } else {
        var t1 = Math.atan(v) / RAD;
        h += row('α<sub>1</sub> = tan<sup>−1</sup>(' + fmt(v, 4) + ') ' + eq(t1) + '°' + ' <span class="op">' + T.calcAt + '</span>');
        var t2 = t1 + 180;
        h += row('α<sub>2</sub> = ' + pdeg(t1) + ' + 180° ' + eq(t2) + '°');
        if (t1 < 0) h += row('α<sub>1</sub> = ' + deg(t1) + ' + 360° ' + eq(t1 + 360) + '°');
        h += row(T.both + ' ' + sols([norm(t1), norm(t2)].sort(function (x, y) { return x - y; })));
      }
      out.innerHTML = h;
    }
    mode.addEventListener('change', function () { layout(); run(); });
    inp.addEventListener('input', run);
    layout(); run();
  }
})();
