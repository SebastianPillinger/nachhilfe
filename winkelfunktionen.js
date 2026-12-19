// Winkelfunktionen, Teil 1: sin, cos und tan im rechtwinkligen Dreieck (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var RAD = Math.PI / 180;
  var T = EN ? {
    dec: '.', H: 'hypotenuse', GK: 'opposite', AK: 'adjacent', h: 'hyp', gk: 'opp', ak: 'adj',
    unit: ' cm', fill2: 'Please fill in exactly two boxes.',
    needSide: 'With only the angles you cannot find a length. Give at least one side.',
    angleRange: 'The angle α must be between 0° and 90°.',
    pos: 'Lengths must be positive.',
    hypLong: 'The hypotenuse must be the longest side.',
    oppAt: 'opposite α', adjAt: 'adjacent to α', hypAt: 'opposite the right angle',
    for: 'for', same: 'The hypotenuse stays the same. Opposite and adjacent swap.',
    ratio: 'Only the size changes: the ratio stays the same.',
    other: 'β = 90° − α', pyth: 'Pythagoras', tri: 'Right triangle'
  } : {
    dec: ',', H: 'Hypotenuse', GK: 'Gegenkathete', AK: 'Ankathete', h: 'H', gk: 'GK', ak: 'AK',
    unit: ' cm', fill2: 'Bitte genau zwei Felder ausfüllen.',
    needSide: 'Nur mit Winkeln kann man keine Länge berechnen. Gib mindestens eine Seite an.',
    angleRange: 'Der Winkel α muss zwischen 0° und 90° liegen.',
    pos: 'Längen müssen positiv sein.',
    hypLong: 'Die Hypotenuse muss die längste Seite sein.',
    oppAt: 'liegt α gegenüber', adjAt: 'liegt an α an', hypAt: 'liegt dem rechten Winkel gegenüber',
    for: 'für', same: 'Die Hypotenuse bleibt gleich. Gegenkathete und Ankathete tauschen.',
    ratio: 'Nur die Größe ändert sich: Das Verhältnis bleibt gleich.',
    other: 'β = 90° − α', pyth: 'Pythagoras', tri: 'Rechtwinkliges Dreieck'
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
  function op(s) { return ' <span class="op">| ' + s + '</span>'; }
  function c(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  var GK = function () { return c('cgk', T.gk); }, AK = function () { return c('cak', T.ak); }, HH = function () { return c('chh', T.h); };
  function deg(x) { return fmt(x) + '°'; }

  // Regler mit Zahlenfeld koppeln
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

  // ---------- Dreieck zeichnen ----------
  // Mathe-Koordinaten: A = (0|0) mit Winkel α, C = (ak|0) mit rechtem Winkel, B = (ak|gk).
  // o = { alpha, hyp, at: 'A'|'B', labels: {gk, ak, h} (Text), angle: Text am Winkel,
  //       fit: Hypotenuse, auf die skaliert wird (für gleichbleibenden Maßstab), ghost: true }
  function drawTri(svg, o) {
    var W = Math.round(Math.max(300, Math.min(o.maxW || 600, svg.parentNode.clientWidth || 600)));
    var Hh = Math.round(W * (o.ratio || 0.62));
    var pad = W < 420 ? 34 : 44;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var a = o.alpha * RAD;
    var fitH = o.fit || o.hyp;
    var bw = fitH * Math.cos(a), bh = fitH * Math.sin(a);
    var k = Math.min((W - 2 * pad) / bw, (Hh - 2 * pad) / bh);
    var ak = o.hyp * Math.cos(a), gk = o.hyp * Math.sin(a);
    var offX = (W - k * bw) / 2, offY = Hh - (Hh - k * bh) / 2;
    function P(p) { return [offX + p[0] * k, offY - p[1] * k]; }
    var A = [0, 0], C = [ak, 0], B = [ak, gk];
    var g = el('g', {}, svg);

    if (o.ghost) {
      var gA = P([0, 0]), gC = P([bw, 0]), gB = P([bw, bh]);
      el('polygon', { points: [gA, gC, gB].map(function (p) { return p.join(','); }).join(' '), 'class': 'ghost-tri' }, g);
    }
    var pA = P(A), pB = P(B), pC = P(C);
    el('polygon', { points: [pA, pC, pB].map(function (p) { return p.join(','); }).join(' '), 'class': 'tri' }, g);

    // Seiten farbig: Benennung hängt vom markierten Winkel ab
    var atB = o.at === 'B';
    var vert = atB ? 'sak' : 'sgk', hor = atB ? 'sgk' : 'sak';
    el('line', { x1: pC[0], y1: pC[1], x2: pB[0], y2: pB[1], 'class': 'edge ' + vert }, g);
    el('line', { x1: pA[0], y1: pA[1], x2: pC[0], y2: pC[1], 'class': 'edge ' + hor }, g);
    el('line', { x1: pA[0], y1: pA[1], x2: pB[0], y2: pB[1], 'class': 'edge shh' }, g);

    // rechter Winkel bei C
    var q = Math.min(18, k * Math.min(ak, gk) * 0.35);
    el('polyline', { points: [pC[0] - q, pC[1], pC[0] - q, pC[1] - q, pC[0], pC[1] - q].join(','), 'class': 'ra' }, g);
    el('circle', { cx: pC[0] - q * 0.5, cy: pC[1] - q * 0.5, r: 2, 'class': 'radot' }, g);

    // Winkelbogen
    var r = Math.min(46, k * Math.min(ak, gk, o.hyp) * 0.45 + 14);
    var V, s0, s1, lblDir;
    if (!atB) { V = pA; s0 = 0; s1 = -a; lblDir = -a / 2; }
    else { V = pB; s0 = Math.PI / 2; s1 = Math.PI / 2 + (Math.PI / 2 - a); lblDir = Math.PI / 2 + (Math.PI / 2 - a) / 2; }
    var x0 = V[0] + r * Math.cos(s0), y0 = V[1] + r * Math.sin(s0), x1 = V[0] + r * Math.cos(s1), y1 = V[1] + r * Math.sin(s1);
    el('path', { d: 'M' + V[0] + ',' + V[1] + ' L' + x0 + ',' + y0 + ' A' + r + ',' + r + ' 0 0 ' + (atB ? 1 : 0) + ' ' + x1 + ',' + y1 + ' Z', 'class': 'angle-fill' }, g);
    el('path', { d: 'M' + x0 + ',' + y0 + ' A' + r + ',' + r + ' 0 0 ' + (atB ? 1 : 0) + ' ' + x1 + ',' + y1, 'class': 'angle-arc' }, g);
    var lr = r + (o.angle != null && o.angle.length > 2 ? 26 : 16);
    el('text', { x: V[0] + lr * Math.cos(lblDir), y: V[1] + lr * Math.sin(lblDir), 'class': 'alab', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g,
      o.angle != null ? o.angle : (atB ? 'β' : 'α'));

    // Seitenbeschriftung entlang der Seite, außen
    var cen = [(pA[0] + pB[0] + pC[0]) / 3, (pA[1] + pB[1] + pC[1]) / 3];
    function sideLabel(p, q2, text, cls) {
      if (!text) return;
      var mx = (p[0] + q2[0]) / 2, my = (p[1] + q2[1]) / 2;
      var dx = q2[0] - p[0], dy = q2[1] - p[1], L = Math.hypot(dx, dy) || 1;
      var nx = -dy / L, ny = dx / L;
      if ((cen[0] - mx) * nx + (cen[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
      var ang = Math.atan2(dy, dx) * 180 / Math.PI;
      if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
      var x = mx + nx * 16, y = my + ny * 16;
      el('text', { x: x, y: y, 'class': 'slab ' + cls, 'text-anchor': 'middle', 'dominant-baseline': 'middle', transform: 'rotate(' + ang.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, g, text);
    }
    var L = o.labels || {};
    // vertikale Seite (CB), waagrechte Seite (AC), Hypotenuse (AB)
    sideLabel(pC, pB, atB ? L.ak : L.gk, vert.replace('s', 'l'));
    sideLabel(pA, pC, atB ? L.gk : L.ak, hor.replace('s', 'l'));
    sideLabel(pA, pB, L.h, 'lhh');
  }
  function onResize(f) { window.addEventListener('resize', f); }

  // ---------- Einstieg: kleine Grafik ----------
  var s0 = $('wf-intro');
  if (s0) {
    var d0 = function () { drawTri(s0, { alpha: 35, hyp: 6, maxW: 360, ratio: 0.66, labels: {} }); };
    d0(); onResize(d0);
  }

  // ---------- Schritt 1: Seiten benennen ----------
  var s1 = $('wf-names');
  if (s1) {
    var at = 'A';
    var segA = $('wf-at-a'), segB = $('wf-at-b');
    var d1 = function () {
      drawTri(s1, { alpha: 35, hyp: 6, at: at, labels: { gk: T.GK, ak: T.AK, h: T.H } });
      var w = at === 'A' ? 'α' : 'β';
      $('wf-names-out').innerHTML =
        row(c('cgk', '<b>' + T.GK + '</b>') + ': ' + (EN ? 'across from ' + w : 'liegt ' + w + ' gegenüber')) +
        row(c('cak', '<b>' + T.AK + '</b>') + ': ' + (EN ? 'touches ' + w : 'liegt an ' + w + ' an')) +
        row(c('chh', '<b>' + T.H + '</b>') + ': ' + T.hypAt);
    };
    function setAt(v) {
      at = v;
      segA.setAttribute('aria-pressed', v === 'A'); segB.setAttribute('aria-pressed', v === 'B');
      d1();
    }
    segA.addEventListener('click', function () { setAt('A'); });
    segB.addEventListener('click', function () { setAt('B'); });
    d1(); onResize(d1);
  }

  // ---------- Schritt 2: Verhältnis bleibt gleich ----------
  var s2 = $('wf-ratio');
  if (s2) {
    var getA2, getH2;
    var d2 = function () {
      var al = getA2(), h = getH2();
      var gk = h * Math.sin(al * RAD);
      drawTri(s2, { alpha: al, hyp: h, fit: 10, ghost: true, angle: deg(al), labels: { gk: T.gk + ' = ' + fmt(gk, 1) + T.unit, h: T.h + ' = ' + fmt(h, 1) + T.unit } });
      $('wf-ratio-out').innerHTML =
        row(GK() + ' : ' + HH() + ' = ' + fmt(gk, 1) + ' : ' + fmt(h, 1) + ' <b>' + eq(gk / h) + '</b>');
    };
    getA2 = knob('wf-r-a', d2); getH2 = knob('wf-r-h', d2);
    d2(); onResize(d2);
  }

  // ---------- Schritt 3: sin, cos, tan ----------
  var s3 = $('wf-three');
  if (s3) {
    var getA3;
    var d3 = function () {
      var al = getA3(), h = 6;
      var gk = h * Math.sin(al * RAD), ak = h * Math.cos(al * RAD);
      drawTri(s3, { alpha: al, hyp: h, angle: deg(al), labels: { gk: T.gk + ' = ' + fmt(gk), ak: T.ak + ' = ' + fmt(ak), h: T.h + ' = ' + fmt(h) } });
      $('wf-three-out').innerHTML =
        row(c('cgk', 'sin') + ' ' + deg(al) + ' = ' + fr(GK(), HH()) + ' = ' + fr(fmt(gk), fmt(h)) + ' <b>' + eq(gk / h) + '</b>') +
        row(c('cak', 'cos') + ' ' + deg(al) + ' = ' + fr(AK(), HH()) + ' = ' + fr(fmt(ak), fmt(h)) + ' <b>' + eq(ak / h) + '</b>') +
        row(c('ctan', 'tan') + ' ' + deg(al) + ' = ' + fr(GK(), AK()) + ' = ' + fr(fmt(gk), fmt(ak)) + ' <b>' + eq(gk / ak) + '</b>');
    };
    getA3 = knob('wf-t-a', d3);
    d3(); onResize(d3);
  }

  // ---------- Schritt 4: Aufgabenskizzen ----------
  var s4a = $('wf-task1'), s4b = $('wf-task2');
  if (s4a) {
    var d4 = function () {
      drawTri(s4a, { alpha: 35, hyp: 8, maxW: 380, angle: '35°', labels: { gk: 'x', h: '8 cm' } });
      drawTri(s4b, { alpha: 40, hyp: 7.78, maxW: 380, angle: '40°', labels: { gk: '5 cm', h: 'x' } });
    };
    d4(); onResize(d4);
  }

  // ---------- Schritt 5: Winkel berechnen ----------
  var s5 = $('wf-angle');
  if (s5) {
    var getG5, getK5;
    var d5 = function () {
      var gk = getG5(), ak = getK5();
      var h = Math.hypot(gk, ak), al = Math.atan2(gk, ak) / RAD;
      drawTri(s5, { alpha: al, hyp: h, angle: 'α = ?', labels: { gk: T.gk + ' = ' + fmt(gk) + T.unit, ak: T.ak + ' = ' + fmt(ak) + T.unit } });
      $('wf-angle-out').innerHTML =
        row(c('ctan', 'tan') + ' α = ' + fr(GK(), AK()) + ' = ' + fr(fmt(gk), fmt(ak)) + ' ' + eq(gk / ak, 4)) +
        row('α = ' + c('ctan', 'tan') + '<sup>−1</sup>(' + fmt(gk / ak, 4) + ')') +
        row('<b>α ' + eq(al) + '°</b>');
    };
    getG5 = knob('wf-a-g', d5); getK5 = knob('wf-a-k', d5);
    d5(); onResize(d5);
  }

  // ---------- Rechner ----------
  var calc = $('wf-calc');
  if (calc) {
    var ids = ['wc-a', 'wc-gk', 'wc-ak', 'wc-h'], out = $('wc-out');
    var sinR = function (x) { return Math.sin(x * RAD); }, cosR = function (x) { return Math.cos(x * RAD); }, tanR = function (x) { return Math.tan(x * RAD); };
    var U = '';
    function sideRow(name, formula, subst, val) {
      return row(name + ' = ' + formula) + row(name + ' = ' + subst + ' <b>' + eq(val) + U + '</b>');
    }
    function run() {
      var v = {}, n = 0;
      ids.forEach(function (id) {
        var s = $(id).value.trim();
        if (s !== '') { var x = parse(s); v[id] = x; n++; }
      });
      var al = v['wc-a'], gk = v['wc-gk'], ak = v['wc-ak'], h = v['wc-h'];
      function warn(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (n !== 2) return warn(T.fill2);
      for (var key in v) if (!isFinite(v[key])) return warn(T.fill2);
      if (al != null && !(al > 0 && al < 90)) return warn(T.angleRange);
      if ([gk, ak, h].some(function (x) { return x != null && !(x > 0); })) return warn(T.pos);
      if (h != null && ((gk != null && gk >= h) || (ak != null && ak >= h))) return warn(T.hypLong);
      var html = '';
      var A = deg(al);
      if (al != null) {
        if (gk != null) {
          ak = gk / tanR(al); h = gk / sinR(al);
          html += row(c('ctan', 'tan') + ' α = ' + fr(GK(), AK()) + op(EN ? 'solve for ' + T.ak : 'nach ' + T.ak + ' umformen'), 'hint') +
            sideRow(AK(), fr(GK(), c('ctan', 'tan') + ' α'), fr(fmt(gk), 'tan ' + A), ak) +
            row(c('cgk', 'sin') + ' α = ' + fr(GK(), HH()) + op(EN ? 'solve for ' + T.h : 'nach ' + T.h + ' umformen'), 'hint') +
            sideRow(HH(), fr(GK(), c('cgk', 'sin') + ' α'), fr(fmt(gk), 'sin ' + A), h);
        } else if (ak != null) {
          gk = ak * tanR(al); h = ak / cosR(al);
          html += row(c('ctan', 'tan') + ' α = ' + fr(GK(), AK()) + op(EN ? 'solve for ' + T.gk : 'nach ' + T.gk + ' umformen'), 'hint') +
            sideRow(GK(), AK() + ' · ' + c('ctan', 'tan') + ' α', fmt(ak) + ' · tan ' + A, gk) +
            row(c('cak', 'cos') + ' α = ' + fr(AK(), HH()) + op(EN ? 'solve for ' + T.h : 'nach ' + T.h + ' umformen'), 'hint') +
            sideRow(HH(), fr(AK(), c('cak', 'cos') + ' α'), fr(fmt(ak), 'cos ' + A), h);
        } else {
          gk = h * sinR(al); ak = h * cosR(al);
          html += row(c('cgk', 'sin') + ' α = ' + fr(GK(), HH()) + op(EN ? 'solve for ' + T.gk : 'nach ' + T.gk + ' umformen'), 'hint') +
            sideRow(GK(), HH() + ' · ' + c('cgk', 'sin') + ' α', fmt(h) + ' · sin ' + A, gk) +
            row(c('cak', 'cos') + ' α = ' + fr(AK(), HH()) + op(EN ? 'solve for ' + T.ak : 'nach ' + T.ak + ' umformen'), 'hint') +
            sideRow(AK(), HH() + ' · ' + c('cak', 'cos') + ' α', fmt(h) + ' · cos ' + A, ak);
        }
      } else {
        if (gk != null && h != null) {
          al = Math.asin(gk / h) / RAD; ak = Math.sqrt(h * h - gk * gk);
          html += row(c('cgk', 'sin') + ' α = ' + fr(GK(), HH()) + ' = ' + fr(fmt(gk), fmt(h)) + ' ' + eq(gk / h, 4)) +
            row('α = sin<sup>−1</sup>(' + fmt(gk / h, 4) + ') <b>' + eq(al) + '°</b>') +
            row(AK() + ' = √(' + HH() + '² − ' + GK() + '²) = √(' + fmt(h) + '² − ' + fmt(gk) + '²) <b>' + eq(ak) + '</b>' + ' <span class="op">' + T.pyth + '</span>');
        } else if (ak != null && h != null) {
          al = Math.acos(ak / h) / RAD; gk = Math.sqrt(h * h - ak * ak);
          html += row(c('cak', 'cos') + ' α = ' + fr(AK(), HH()) + ' = ' + fr(fmt(ak), fmt(h)) + ' ' + eq(ak / h, 4)) +
            row('α = cos<sup>−1</sup>(' + fmt(ak / h, 4) + ') <b>' + eq(al) + '°</b>') +
            row(GK() + ' = √(' + HH() + '² − ' + AK() + '²) = √(' + fmt(h) + '² − ' + fmt(ak) + '²) <b>' + eq(gk) + '</b>' + ' <span class="op">' + T.pyth + '</span>');
        } else if (gk != null && ak != null) {
          al = Math.atan(gk / ak) / RAD; h = Math.hypot(gk, ak);
          html += row(c('ctan', 'tan') + ' α = ' + fr(GK(), AK()) + ' = ' + fr(fmt(gk), fmt(ak)) + ' ' + eq(gk / ak, 4)) +
            row('α = tan<sup>−1</sup>(' + fmt(gk / ak, 4) + ') <b>' + eq(al) + '°</b>') +
            row(HH() + ' = √(' + GK() + '² + ' + AK() + '²) = √(' + fmt(gk) + '² + ' + fmt(ak) + '²) <b>' + eq(h) + '</b>' + ' <span class="op">' + T.pyth + '</span>');
        } else {
          return warn(T.needSide);
        }
      }
      html += row('β = 90° − α = 90° − ' + deg(al) + ' <b>' + eq(90 - al) + '°</b>');
      out.innerHTML = html;
    }
    ids.forEach(function (id) { $(id).addEventListener('input', run); });
    run();
  }
})();
