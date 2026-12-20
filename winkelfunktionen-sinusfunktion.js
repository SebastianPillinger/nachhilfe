// Winkelfunktionen, Teil 3: Sinusfunktion (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var PI = Math.PI, RAD = PI / 180;
  var T = EN ? {
    dec: '.', play: 'Play', stop: 'Stop', fillNum: 'Please enter a number.', bPos: 'b must be greater than 0.', aZero: 'a must not be 0.',
    amp: 'Amplitude', per: 'Period', zeros: 'Zeros in the first period', hi: 'High point', lo: 'Low point',
    onCos: 'Now the shifted sine lies exactly on the cosine.', same: 'same height', arc: 'arc'
  } : {
    dec: ',', play: 'Abspielen', stop: 'Stopp', fillNum: 'Bitte eine Zahl eingeben.', bPos: 'b muss größer als 0 sein.', aZero: 'a darf nicht 0 sein.',
    amp: 'Amplitude', per: 'Periode', zeros: 'Nullstellen in der ersten Periode', hi: 'Hochpunkt', lo: 'Tiefpunkt',
    onCos: 'Jetzt liegt die verschobene Sinuskurve genau auf dem Cosinus.', same: 'gleiche Höhe', arc: 'Bogen'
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
  function parse(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-').trim()); }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function c(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  // q · π als Text, wenn q = z/n mit kleinem Nenner (z. B. "π/2", "3π/4", "2π"), sonst null
  function piText(q, html) {
    for (var n = 1; n <= 12; n++) {
      var z = q * n;
      if (Math.abs(z - Math.round(z)) < 1e-9) {
        z = Math.round(z);
        if (z === 0) return '0';
        var s = z < 0 ? '−' : '', a = Math.abs(z);
        var top = (a === 1 ? '' : a) + 'π';
        if (n === 1) return s + top;
        return s + (html ? fr(top, n) : top + '/' + n);
      }
    }
    return null;
  }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) r.value = v; cb(); });
    return function () {
      var v = parse(n.value);
      if (!isFinite(v)) v = parse(r.value);
      return Math.max(parseFloat(n.min), Math.min(parseFloat(n.max), v));
    };
  }
  function onResize(f) { window.addEventListener('resize', f); }

  // ---------- Koordinatensystem für Graphen, x in Bogenmaß ----------
  // o = { x0, x1, y0, y1, maxW, deg: true für Grad-Beschriftung, step: Tick-Abstand in Vielfachen von π }
  function Plot(svg, o) {
    var W = Math.round(Math.max(300, Math.min(o.maxW || 680, svg.parentNode.clientWidth || 680)));
    var padL = 30, padR = 22, padT = 18, padB = 30;
    var ux = (W - padL - padR) / (o.x1 - o.x0);
    var uy = o.uy || Math.min(ux * 1.2, 70);
    var Hh = Math.round((o.y1 - o.y0) * uy + padT + padB);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    function P(x, y) { return [padL + (x - o.x0) * ux, padT + (o.y1 - y) * uy]; }
    var g = el('g', {}, svg), top = el('g', {}, svg);
    function line(x1, y1, x2, y2, cls, gg) { var a = P(x1, y1), b = P(x2, y2); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls }, gg || g); }
    function text(x, y, s, cls, dx, dy, anchor, gg) { var a = P(x, y); return el('text', { x: a[0] + (dx || 0), y: a[1] + (dy || 0), 'class': cls, 'text-anchor': anchor || 'middle', 'dominant-baseline': 'middle' }, gg || top, s); }
    function curve(f, a, b, cls, gg) {
      var n = Math.max(40, Math.round((b - a) * ux / 3)), d = '';
      for (var i = 0; i <= n; i++) {
        var x = a + (b - a) * i / n, y = f(x), p = P(x, Math.max(o.y0 - 1, Math.min(o.y1 + 1, y)));
        d += (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1);
      }
      return el('path', { d: d, 'class': cls }, gg || g);
    }
    var cid = svg.id + '-clip', defs = el('defs', {}, svg), cp = el('clipPath', { id: cid }, defs);
    var c0 = P(o.x0, o.y1), c1 = P(o.x1, o.y0);
    el('rect', { x: c0[0], y: c0[1] - 4, width: c1[0] - c0[0], height: c1[1] - c0[1] + 8 }, cp);
    var clip = el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
    svg.insertBefore(g, clip); svg.appendChild(top);
    // Gitter und Achsen
    var st = (o.step || 0.5) * PI, k;
    for (k = Math.ceil(o.x0 / st - 1e-9); k * st <= o.x1 + 1e-9; k++) if (k !== 0) line(k * st, o.y0, k * st, o.y1, 'ucgrid');
    for (k = Math.ceil(o.y0); k <= o.y1; k++) if (k !== 0) line(o.x0, k, o.x1, k, 'ucgrid');
    line(o.x0, 0, o.x1, 0, 'ucaxis'); if (o.x0 <= 0) line(0, o.y0, 0, o.y1, 'ucaxis');
    for (k = Math.ceil(o.x0 / st - 1e-9); k * st <= o.x1 + 1e-9; k++) {
      if (k === 0) continue;
      if (st * ux < 40 && k % 2 !== 0) continue;
      var lab = o.deg ? Math.round(k * st / RAD) + '°' : piText(k * (o.step || 0.5));
      text(k * st, 0, lab, 'tick', 0, 14);
    }
    for (k = Math.ceil(o.y0); k <= o.y1; k++) if (k !== 0 && o.x0 <= 0) text(0, k, fmt(k), 'tick', -12, 0);
    text(o.x1, 0, 'x', 'axl', -6, -12);
    return { P: P, line: line, text: text, curve: curve, clip: clip, top: top, g: g, ux: ux, uy: uy, W: W, H: Hh };
  }

  // ---------- Schritt 1: Einheitskreis abrollen ----------
  var s1 = $('sf-roll');
  if (s1) {
    var getA1, playing = null;
    var d1 = function () {
      var a = getA1(), sn = Math.sin(a * RAD), cs = Math.cos(a * RAD);
      var W = Math.round(Math.max(320, Math.min(720, s1.parentNode.clientWidth || 720)));
      var R = Math.round(W * 0.12), padT = 26, Hh = 2 * R + 2 * padT + 10;
      var cx = R + 18, cy = padT + R;
      var gx0 = cx + R + 34, gx1 = W - 16, ux = (gx1 - gx0) / 360;
      s1.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      while (s1.firstChild) s1.removeChild(s1.firstChild);
      var g = el('g', {}, s1);
      function L(x1, y1, x2, y2, cls) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls }, g); }
      function Tx(x, y, s, cls, anchor) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle', 'dominant-baseline': 'middle' }, g, s); }
      // Kreis
      L(cx - R - 8, cy, cx + R + 8, cy, 'ucaxis'); L(cx, cy - R - 8, cx, cy + R + 8, 'ucaxis');
      el('circle', { cx: cx, cy: cy, r: R, 'class': 'ucircle2' }, g);
      // Graph-Achsen
      for (var k = 1; k <= 4; k++) { L(gx0 + k * 90 * ux, cy - R, gx0 + k * 90 * ux, cy + R, 'ucgrid'); Tx(gx0 + k * 90 * ux, cy + R + 16, (k * 90) + '°', 'tick'); }
      L(gx0, cy - R, gx1, cy - R, 'ucgrid'); L(gx0, cy + R, gx1, cy + R, 'ucgrid');
      L(gx0 - 6, cy, gx1, cy, 'ucaxis'); L(gx0, cy - R - 8, gx0, cy + R + 8, 'ucaxis');
      Tx(gx0 - 12, cy - R, '1', 'tick'); Tx(gx0 - 12, cy + R, '−1', 'tick');
      Tx(gx1 - 4, cy - 12, 'α', 'axl');
      // Spur bis α
      var d = '';
      for (var i = 0; i <= Math.max(1, Math.round(a)); i++) {
        var t = Math.min(i, a);
        d += (i ? 'L' : 'M') + (gx0 + t * ux).toFixed(1) + ',' + (cy - Math.sin(t * RAD) * R).toFixed(1);
      }
      el('path', { d: d, 'class': 'sincurve' }, g);
      // P, Radius, sin-Strecke
      var px = cx + cs * R, py = cy - sn * R, qx = gx0 + a * ux;
      if (a > 0) {
        var ar = R * 0.3, big = a > 180 ? 1 : 0;
        var ex = cx + ar * Math.cos(-a * RAD), ey = cy + ar * Math.sin(-a * RAD);
        el('path', { d: 'M' + cx + ',' + cy + ' L' + (cx + ar) + ',' + cy + ' A' + ar + ',' + ar + ' 0 ' + big + ' 0 ' + ex + ',' + ey + ' Z', 'class': 'angle-fill' }, g);
      }
      L(cx, cy, px, py, 'edge shh rad');
      L(px, cy, px, py, 'edge sgk');
      L(qx, cy, qx, py, 'edge sgk');
      L(px, py, qx, py, 'connector');
      el('circle', { cx: px, cy: py, r: 6, 'class': 'hdot hP' }, g);
      el('circle', { cx: qx, cy: py, r: 6, 'class': 'hdot hP' }, g);
      Tx(px + (cs >= 0 ? 12 : -12), py + (sn >= 0 ? -12 : 14), 'P', 'ptl pP', cs >= 0 ? 'start' : 'end');
      $('sf-roll-out').innerHTML = row(c('cgk', 'sin') + ' ' + fmt(a, 0) + '° <b>' + eq(sn) + '</b>') + row(EN ? 'height of P = height of the curve' : 'Höhe von P = Höhe der Kurve', 'hint');
    };
    getA1 = knob('sf-roll-a', d1);
    var btn = $('sf-play');
    btn.addEventListener('click', function () {
      if (playing) { clearInterval(playing); playing = null; btn.textContent = T.play; return; }
      var n = $('sf-roll-a'), r = $('sf-roll-a-r');
      if (getA1() >= 360) { n.value = r.value = 0; }
      btn.textContent = T.stop;
      playing = setInterval(function () {
        var v = Math.min(360, getA1() + 3);
        n.value = r.value = v; d1();
        if (v >= 360) { clearInterval(playing); playing = null; btn.textContent = T.play; }
      }, 30);
    });
    d1(); onResize(d1);
  }

  // ---------- Schritt 2: Bogenmaß ----------
  var s2 = $('sf-arc');
  if (s2) {
    var getA2;
    var d2 = function () {
      var a = getA2(), x = a * RAD;
      var W = Math.round(Math.max(300, Math.min(380, s2.parentNode.clientWidth || 380)));
      var R = W * 0.34, cx = W / 2, cy = W / 2;
      s2.setAttribute('viewBox', '0 0 ' + W + ' ' + W);
      while (s2.firstChild) s2.removeChild(s2.firstChild);
      var g = el('g', {}, s2);
      el('line', { x1: cx - R - 20, y1: cy, x2: cx + R + 20, y2: cy, 'class': 'ucaxis' }, g);
      el('line', { x1: cx, y1: cy - R - 20, x2: cx, y2: cy + R + 20, 'class': 'ucaxis' }, g);
      el('circle', { cx: cx, cy: cy, r: R, 'class': 'ucircle2' }, g);
      var px = cx + R * Math.cos(-x), py = cy + R * Math.sin(-x);
      if (a > 0) {
        var big = a > 180 ? 1 : 0;
        if (a >= 360) el('circle', { cx: cx, cy: cy, r: R, 'class': 'arcline' }, g);
        else el('path', { d: 'M' + (cx + R) + ',' + cy + ' A' + R + ',' + R + ' 0 ' + big + ' 0 ' + px + ',' + py, 'class': 'arcline' }, g);
        var ar = R * 0.22;
        if (a < 360) el('path', { d: 'M' + cx + ',' + cy + ' L' + (cx + ar) + ',' + cy + ' A' + ar + ',' + ar + ' 0 ' + big + ' 0 ' + (cx + ar * Math.cos(-x)) + ',' + (cy + ar * Math.sin(-x)) + ' Z', 'class': 'angle-fill' }, g);
        var mid = -x / 2, lr = R + 22;
        el('text', { x: cx + lr * Math.cos(mid), y: cy + lr * Math.sin(mid), 'class': 'slab larc', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, 'x ' + eq(x));
      }
      el('line', { x1: cx, y1: cy, x2: cx + R, y2: cy, 'class': 'edge shh rad' }, g);
      el('text', { x: cx + R / 2, y: cy + 16, 'class': 'slab lhh', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, '1');
      if (a < 360) el('line', { x1: cx, y1: cy, x2: px, y2: py, 'class': 'edge shh rad' }, g);
      el('circle', { cx: px, cy: py, r: 6, 'class': 'hdot hP' }, g);
      var pt = piText(a / 180, true);
      $('sf-arc-out').innerHTML = row('x = ' + fr(fmt(a, 0) + ' · π', '180') + (pt && pt !== '0' ? ' = ' + pt : '') + ' <b>' + eq(x) + '</b>');
    };
    getA2 = knob('sf-arc-a', d2);
    d2(); onResize(d2);
  }

  // ---------- Schritt 3: Periode ----------
  var s3 = $('sf-per');
  if (s3) {
    var getX3;
    var d3 = function () {
      var q = getX3(), x = q * PI;
      var p = Plot(s3, { x0: -2 * PI, x1: 4 * PI, y0: -1.4, y1: 1.4, step: 1, uy: 60 });
      p.curve(Math.sin, -2 * PI, 4 * PI, 'sincurve faint', p.clip);
      p.curve(Math.sin, 0, 2 * PI, 'sincurve', p.clip);
      var a = p.P(0, -1.3), b = p.P(2 * PI, -1.3);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': 'perbar' }, p.top);
      p.text(PI, -1.3, T.per + ' 2π', 'slab lper', 0, -12);
      [-2, 0, 2].forEach(function (k) {
        var xx = x + k * PI;
        if (xx < -2 * PI - 1e-9 || xx > 4 * PI + 1e-9) return;
        var pp = p.P(xx, Math.sin(xx)), base = p.P(xx, 0);
        el('line', { x1: pp[0], y1: base[1], x2: pp[0], y2: pp[1], 'class': 'edge sgk thin' }, p.g);
        el('circle', { cx: pp[0], cy: pp[1], r: k === 0 ? 7 : 5, 'class': k === 0 ? 'hdot hP' : 'pt2' }, p.top);
      });
      var a2 = p.P(-2 * PI, Math.sin(x)), b2 = p.P(4 * PI, Math.sin(x));
      el('line', { x1: a2[0], y1: a2[1], x2: b2[0], y2: b2[1], 'class': 'mirror sinl' }, p.g);
      var pt = piText(q);
      $('sf-per-out').innerHTML = row('x = ' + (pt || fmt(x)) + ': ' + c('cgk', 'sin') + ' x <b>' + eq(Math.sin(x)) + '</b>') +
        row(c('cgk', 'sin') + '(x + 2π) <b>' + eq(Math.sin(x + 2 * PI)) + '</b>') + row(c('cgk', 'sin') + '(x − 2π) <b>' + eq(Math.sin(x - 2 * PI)) + '</b>');
    };
    getX3 = knob('sf-per-x', d3);
    d3(); onResize(d3);
  }

  // ---------- Schritt 4: Cosinus ist verschobener Sinus ----------
  var s4 = $('sf-cos');
  if (s4) {
    var getS4;
    var d4 = function () {
      var q = getS4(), s = q * PI;
      var p = Plot(s4, { x0: -PI, x1: 2.5 * PI, y0: -1.4, y1: 1.4, step: 0.5, uy: 60 });
      p.curve(Math.cos, -PI, 2.5 * PI, 'coscurve', p.clip);
      p.curve(function (x) { return Math.sin(x + s); }, -PI, 2.5 * PI, 'sincurve' + (q > 0 ? ' shifted' : ''), p.clip);
      if (q > 0) {
        p.curve(Math.sin, -PI, 2.5 * PI, 'sincurve faint', p.clip);
        var a = p.P(PI / 2, 1.18), b = p.P(PI / 2 - s, 1.18);
        if (Math.abs(a[0] - b[0]) > 14) {
          var gg = el('g', { 'class': 'arrow shift' }, p.top);
          el('line', { x1: a[0], y1: a[1], x2: b[0] + 8, y2: b[1] }, gg);
          el('polygon', { points: [b[0], b[1], b[0] + 10, b[1] - 5, b[0] + 10, b[1] + 5].join(',') }, gg);
        }
      }
      p.text(2.3 * PI, Math.cos(2.3 * PI), 'cos', 'slab lak', 0, -16);
      var pt = piText(q, true);
      $('sf-cos-out').innerHTML = row('f(x) = ' + c('cgk', 'sin') + '(x + ' + (pt || fmt(s)) + ')') +
        (Math.abs(q - 0.5) < 1e-9 ? row('<b>' + T.onCos + '</b>') : '');
    };
    getS4 = knob('sf-cos-s', d4);
    d4(); onResize(d4);
  }

  // ---------- Schritt 5: a · sin(b · x) ----------
  var s5 = $('sf-ab');
  if (s5) {
    var getA5, getB5;
    var d5 = function () {
      var a = getA5(), b = getB5(), per = 2 * PI / b;
      var p = Plot(s5, { x0: -0.25 * PI, x1: 4 * PI, y0: -3.4, y1: 3.4, step: 0.5, uy: 34 });
      p.curve(Math.sin, -0.25 * PI, 4 * PI, 'refcurve', p.clip);
      p.curve(function (x) { return a * Math.sin(b * x); }, -0.25 * PI, 4 * PI, 'fcurve', p.clip);
      if (a !== 0) {
        // Amplitude als Pfeil beim ersten Extremum
        var xe = per / 4, e0 = p.P(xe, 0), e1 = p.P(xe, a);
        el('line', { x1: e0[0], y1: e0[1], x2: e1[0], y2: e1[1], 'class': 'ampline' }, p.top);
        p.text(xe, a / 2, '|a|', 'slab lamp', -10, 0, 'end');
      }
      if (per <= 4 * PI + 1e-9) {
        var yb = -3.15, q0 = p.P(0, yb), q1 = p.P(per, yb);
        el('line', { x1: q0[0], y1: q0[1], x2: q1[0], y2: q1[1], 'class': 'perbar' }, p.top);
        el('line', { x1: q0[0], y1: q0[1] - 6, x2: q0[0], y2: q0[1] + 6, 'class': 'perbar' }, p.top);
        el('line', { x1: q1[0], y1: q1[1] - 6, x2: q1[0], y2: q1[1] + 6, 'class': 'perbar' }, p.top);
        p.text(per / 2, yb, 'p', 'slab lper', 0, -12);
      }
      var bs = fmt(b), pt = piText(2 / b, true);
      $('sf-ab-out').innerHTML =
        row('f(x) = ' + c('camp', fmt(a)) + ' · sin(' + c('cper', bs) + ' · x)') +
        row(T.amp + ': |a| = <b>' + fmt(Math.abs(a)) + '</b>') +
        row(T.per + ': p = ' + fr('2π', bs) + (pt ? ' = ' + pt : '') + ' <b>' + eq(per) + '</b>');
    };
    getA5 = knob('sf-ab-a', d5); getB5 = knob('sf-ab-b', d5);
    d5(); onResize(d5);
  }

  // ---------- Rechner ----------
  var calc = $('sf-calc');
  if (calc) {
    var mode = $('sfc-mode'), out = $('sfc-out');
    function layout() {
      var m = mode.value;
      $('sfc-row-1').querySelector('span').textContent = m === 'd2r' ? (EN ? 'Angle in °' : 'Winkel in °') : m === 'r2d' ? (EN ? 'x in radians' : 'x im Bogenmaß') : 'a';
      $('sfc-row-2').hidden = m !== 'ab';
    }
    function run() {
      var m = mode.value, v = parse($('sfc-1').value);
      function warn(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (!isFinite(v)) return warn(T.fillNum);
      var h = '';
      if (m === 'd2r') {
        var x = v * RAD, pt = piText(v / 180, true);
        h += row('x = ' + fr('α · π', '180')) + row('x = ' + fr(fmt(v) + ' · π', '180') + (pt ? ' = ' + pt : '') + ' <b>' + eq(x) + '</b>');
      } else if (m === 'r2d') {
        var al = v / RAD;
        h += row('α = ' + fr('x · 180°', 'π')) + row('α = ' + fr(fmt(v) + ' · 180°', 'π') + ' <b>' + eq(al) + '°</b>');
      } else {
        var a = v, b = parse($('sfc-2').value);
        if (!isFinite(b)) return warn(T.fillNum);
        if (!(b > 0)) return warn(T.bPos);
        if (a === 0) return warn(T.aZero);
        var per = 2 * PI / b, p2 = piText(2 / b, true);
        var px = function (f) { var t = piText(f * 2 / b, true); return (t ? t + ' ' : '') + eq(f * per); };
        h += row(T.amp + ': |a| = <b>' + fmt(Math.abs(a)) + '</b>');
        h += row(T.per + ': p = ' + fr('2π', 'b') + ' = ' + fr('2π', fmt(b)) + (p2 ? ' = ' + p2 : '') + ' <b>' + eq(per) + '</b>');
        h += row(T.zeros + ': x = 0, ' + fr('p', '2') + ', p → ' + 'x = 0; ' + px(0.5) + '; ' + px(1), 'hint');
        var hiX = a > 0 ? 0.25 : 0.75, loX = a > 0 ? 0.75 : 0.25;
        h += row(T.hi + ': x = ' + (a > 0 ? fr('p', '4') : fr('3p', '4')) + ' = ' + px(hiX) + ', y = <b>' + fmt(Math.abs(a)) + '</b>');
        h += row(T.lo + ': x = ' + (a > 0 ? fr('3p', '4') : fr('p', '4')) + ' = ' + px(loX) + ', y = <b>' + fmt(-Math.abs(a)) + '</b>');
      }
      out.innerHTML = h;
    }
    mode.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
