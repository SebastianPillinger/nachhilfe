// Zinsen, Teil 1 (einfache Zinsen) und Teil 2 (Zinseszinsen), DE und EN.
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var NB = '\u202f'; // schmales Leerzeichen als Tausendertrenner
  var T = EN ? {
    dec: '.', fill: 'Please fill in all values.', pos: 'Please use values greater than 0.',
    year: 'year', years: 'years', yr: 'Year', days: 'days', months: 'months',
    field: '1 square = 1 % of K', youKeep: 'for you', tax: 'KESt',
    noCI: 'simple interest', withCI: 'compound interest', interestSoFar: 'interest so far', newInt: 'new this year',
    knGtK0: 'Kₙ must be greater than K₀ for the money to grow.'
  } : {
    dec: ',', fill: 'Bitte alle Werte ausfüllen.', pos: 'Bitte Werte größer als 0 eingeben.',
    year: 'Jahr', years: 'Jahre', yr: 'Jahr', days: 'Tage', months: 'Monate',
    field: '1 Feld = 1 % von K', youKeep: 'für dich', tax: 'KESt',
    noCI: 'einfache Zinsen', withCI: 'Zinseszinsen', interestSoFar: 'Zinsen bisher', newInt: 'neu in diesem Jahr',
    knGtK0: 'Kₙ muss größer als K₀ sein, damit das Geld wächst.'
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
  // Zahl mit höchstens d Nachkommastellen, Tausendertrenner, Minus als −
  function num(x, d) {
    if (d == null) d = 2;
    var f = Math.pow(10, d), r = Math.round(x * f) / f;
    if (Object.is(r, -0)) r = 0;
    var neg = r < 0, s = String(Math.abs(r)).split('.');
    var ip = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : NB);
    return (neg ? '−' : '') + ip + (s[1] ? T.dec + s[1] : '');
  }
  function eq(x, d) { if (d == null) d = 2; return (isInt(x * Math.pow(10, d)) ? '= ' : '≈ ') + num(x, d); }
  // Geldbetrag immer mit 2 Nachkommastellen
  function money(x) {
    var r = Math.round(x * 100) / 100, neg = r < 0, s = Math.abs(r).toFixed(2).split('.');
    var ip = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : NB);
    var v = ip + T.dec + s[1];
    return (neg ? '−' : '') + (EN ? '€' + v : v + '\u00a0€');
  }
  function n2(x) { var m = money(x); return EN ? m.slice(m.indexOf('€') + 1) : m.replace('\u00a0€', ''); }
  function meq(x) { return (isInt(x * 100) ? '= ' : '≈ ') + money(x); }
  function eur(x) { return EN ? '€' + num(x) : num(x) + ' €'; }   // Eingabewert als Betrag, ohne erzwungene Nullen
  function parse(s) { return parseFloat(String(s).replace(/[\s\u202f]/g, '').replace(',', '.').replace('−', '-')); }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function sp(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    if (!n) return function () { return 0; };
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) r.value = v; cb(); });
    return function () {
      var v = parse(n.value);
      if (!isFinite(v)) v = parseFloat(r.value);
      return Math.max(parseFloat(n.min), Math.min(parseFloat(n.max), v));
    };
  }
  function onResize(f) { window.addEventListener('resize', f); }
  function width(svg, maxW) { return Math.round(Math.max(300, Math.min(maxW || 680, svg.parentNode.clientWidth || maxW || 680))); }
  // schöner Achsenschritt (1, 2, 5 · 10^k) für etwa n Striche
  function niceStep(range, n) {
    var raw = range / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  // €-Achse für Balken: beginnt unter K (nicht bei 0), damit die Zinsen gut sichtbar sind
  function yAxis(K, ymax) {
    var top = ymax + (ymax - K) * 0.18 + K * 0.01, g0 = K - (top - K) * 0.4, st = niceStep(top - g0, 5);
    var y0 = Math.max(0, Math.floor(g0 / st) * st);
    return { y0: y0, y1: top };
  }

  // ---------- Diagramm mit Jahren nach rechts und Euro nach oben ----------
  function Plot(svg, o) {
    var W = width(svg, o.maxW), padL = 58, padR = 16, padT = 22, padB = 34;
    var Hh = Math.round(Math.min(420, Math.max(240, W * (o.ratio || 0.6))));
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var ux = (W - padL - padR) / (o.x1 - o.x0), uy = (Hh - padT - padB) / (o.y1 - o.y0);
    function P(x, y) { return [padL + (x - o.x0) * ux, padT + (o.y1 - y) * uy]; }
    var g = el('g', {}, svg), mid = el('g', {}, svg), top = el('g', {}, svg);
    function line(x1, y1, x2, y2, cls, gg) { var a = P(x1, y1), b = P(x2, y2); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls || '' }, gg || mid); }
    function text(x, y, s, cls, dx, dy, anchor, gg) { var a = P(x, y); return el('text', { x: a[0] + (dx || 0), y: a[1] + (dy || 0), 'class': cls || '', 'text-anchor': anchor || 'middle', 'dominant-baseline': 'middle' }, gg || top, s); }
    function rect(x, y, w, h, cls, gg) { var a = P(x, y + h), b = P(x + w, y); return el('rect', { x: a[0], y: a[1], width: Math.max(0, b[0] - a[0]), height: Math.max(0, b[1] - a[1]), 'class': cls || '' }, gg || mid); }
    function path(pts, cls, gg) {
      var d = pts.map(function (p, i) { var a = P(p[0], p[1]); return (i ? 'L' : 'M') + a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join('');
      return el('path', { d: d, 'class': cls || '' }, gg || mid);
    }
    function dot(x, y, cls, r) { var a = P(x, y); return el('circle', { cx: a[0], cy: a[1], r: r || 4.5, 'class': cls || '' }, top); }
    var ys = o.ystep || niceStep(o.y1 - o.y0, 5), xs = o.xstep || 1, k;
    for (k = Math.ceil(o.y0 / ys - 1e-9); k * ys <= o.y1 + 1e-9; k++) {
      line(o.x0, k * ys, o.x1, k * ys, k === 0 ? 'zaxis' : 'zgrid', g);
      text(o.x0, k * ys, num(k * ys, 2), 'tick', -8, 0, 'end');
    }
    for (k = Math.ceil(o.x0 / xs - 1e-9); k * xs <= o.x1 + 1e-9; k++) {
      if (o.xgrid) line(k * xs, o.y0, k * xs, o.y1, 'zgrid', g);
      text(k * xs, o.y0, num(k * xs, 2), 'tick', 0, 15);
    }
    line(o.x0, o.y0, o.x0, o.y1, 'zaxis', g);
    if (o.brk) { var b0 = P(o.x0, o.y0); el('path', { d: 'M' + (b0[0] - 7) + ',' + (b0[1] - 10) + 'l14,-5M' + (b0[0] - 7) + ',' + (b0[1] - 16) + 'l14,-5', 'class': 'zbrk' }, top); }
    if (o.xlab) text(o.x1, o.y0, o.xlab, 'axl', -4, -12, 'end');
    if (o.ylab) text(o.x0, o.y1, o.ylab, 'axl', 6, -10, 'start');
    return { P: P, line: line, text: text, rect: rect, path: path, dot: dot, top: top, ux: ux, uy: uy, W: W, H: Hh };
  }

  // =================================================================
  // Teil 1: Einfache Zinsen
  // =================================================================

  // ---------- Schritt 1: p % von K (Hunderterfeld) ----------
  var s1 = $('z1-fig');
  if (s1) {
    var gK1, gp1;
    var d1 = function () {
      var K = gK1(), p = gp1(), Z = K * p / 100;
      var W = width(s1, 420), cell = Math.floor((W - 20) / 10), side = cell * 10, x0 = Math.round((W - side) / 2), y0 = 6;
      var Hh = side + 44;
      s1.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      while (s1.firstChild) s1.removeChild(s1.firstChild);
      for (var i = 0; i < 100; i++) {
        var cx = x0 + (i % 10) * cell, cy = y0 + Math.floor(i / 10) * cell;
        el('rect', { x: cx + 1.5, y: cy + 1.5, width: cell - 3, height: cell - 3, rx: 3, 'class': 'cellK' }, s1);
        var part = Math.max(0, Math.min(1, p - i));
        if (part > 0) el('rect', { x: cx + 1.5, y: cy + 1.5, width: (cell - 3) * part, height: cell - 3, rx: 3, 'class': 'cellZ' }, s1);
      }
      el('text', { x: W / 2, y: y0 + side + 24, 'text-anchor': 'middle', 'class': 'flab' }, s1, T.field + ' = ' + money(K / 100));
      $('z1-out').innerHTML = row('Z = K · ' + fr('p', '100')) +
        row('Z = ' + num(K) + ' · ' + fr(num(p), '100') + ' <b class="cz">' + meq(Z) + '</b>');
    };
    gK1 = knob('z1-K', d1); gp1 = knob('z1-p', d1);
    d1(); onResize(d1);
  }

  // ---------- Schritt 2: mehrere Jahre, immer gleich viel Zinsen ----------
  var s2 = $('z2-fig');
  if (s2) {
    var gK2, gp2, gt2;
    var d2 = function () {
      var K = gK2(), p = gp2(), t = Math.round(gt2()), Z1 = K * p / 100;
      var ymax = K + 10 * Z1, ax = yAxis(K, ymax);
      var pl = Plot(s2, { x0: -0.6, x1: 10.6, y0: ax.y0, y1: ax.y1, brk: ax.y0 > 0, ylab: '€', xlab: EN ? 'years' : 'Jahre', ratio: 0.6 });
      for (var j = 0; j <= 10; j++) {
        var on = j <= t;
        pl.rect(j - 0.34, ax.y0, 0.68, K - ax.y0, on ? 'barK' : 'barOff');
        for (var m = 0; m < j && on; m++) pl.rect(j - 0.34, K + m * Z1, 0.68, Z1, m % 2 ? 'barZ alt' : 'barZ');
        if (on && j === t) pl.text(j, K + j * Z1, money(K + j * Z1), 'vlab', 0, -11);
      }
      $('z2-out').innerHTML =
        row((EN ? 'Every year: ' : 'Jedes Jahr: ') + sp('cz', money(Z1)) + (EN ? ' interest' : ' Zinsen')) +
        row('Z = K · ' + fr('p', '100') + ' · t = ' + num(K) + ' · ' + fr(num(p), '100') + ' · ' + t + ' <b class="cz">' + meq(Z1 * t) + '</b>') +
        row((EN ? 'Balance: ' : 'Kontostand: ') + num(K) + ' + ' + num(Z1 * t) + ' <b>' + meq(K + Z1 * t) + '</b>');
    };
    gK2 = knob('z2-K', d2); gp2 = knob('z2-p', d2); gt2 = knob('z2-t', d2);
    d2(); onResize(d2);
  }

  // ---------- Schritt 3: Tage und Monate (Bankjahr 360 Tage) ----------
  var s3 = $('z3-fig');
  if (s3) {
    var gd3, K3 = 1200, p3 = 3;
    var d3 = function () {
      var d = Math.round(gd3());
      var W = width(s3, 620), colW = (W - 20) / 12, Hh = 150, top = 26, h = 90;
      s3.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      while (s3.firstChild) s3.removeChild(s3.firstChild);
      var names = EN ? ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'] : ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
      for (var m = 0; m < 12; m++) {
        var x = 10 + m * colW, fill = Math.max(0, Math.min(30, d - m * 30)) / 30;
        el('rect', { x: x + 2, y: top, width: colW - 4, height: h, rx: 4, 'class': 'cellK' }, s3);
        if (fill > 0) el('rect', { x: x + 2, y: top + h * (1 - fill), width: colW - 4, height: h * fill, rx: 4, 'class': 'cellZ' }, s3);
        el('text', { x: x + colW / 2, y: top + h + 20, 'text-anchor': 'middle', 'class': 'tick' }, s3, names[m]);
      }
      el('text', { x: 10, y: 16, 'class': 'flab' }, s3, (EN ? '1 month = 30 days, 1 year = 360 days' : '1 Monat = 30 Tage, 1 Jahr = 360 Tage'));
      var t = d / 360, Z = K3 * p3 / 100 * t;
      var mo = d / 30;
      $('z3-out').innerHTML =
        row(d + ' ' + T.days + (isInt(mo) ? ' = ' + mo + ' ' + T.months : '')) +
        row('t = ' + fr(d, '360') + ' ' + eq(t, 4) + ' ' + T.years) +
        row('Z = ' + num(K3) + ' · ' + fr(num(p3), '100') + ' · ' + fr(d, '360') + ' <b class="cz">' + meq(Z) + '</b>');
    };
    gd3 = knob('z3-d', d3);
    d3(); onResize(d3);
  }

  // ---------- Schritt 4: KESt ----------
  var s4 = $('z4-fig');
  if (s4) {
    var gK4, gp4;
    var d4 = function () {
      var K = gK4(), p = gp4(), Z = K * p / 100, kest = Math.round(Z * 25) / 100, net = Z - kest;
      var W = width(s4, 620), Hh = 110, x0 = 12, bw = W - 24, y = 34, h = 44;
      s4.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      while (s4.firstChild) s4.removeChild(s4.firstChild);
      el('text', { x: x0, y: 20, 'class': 'flab' }, s4, (EN ? 'Interest Z = ' : 'Zinsen Z = ') + money(Z));
      el('rect', { x: x0, y: y, width: bw * 0.75, height: h, rx: 6, 'class': 'barZ' }, s4);
      el('rect', { x: x0 + bw * 0.75, y: y, width: bw * 0.25, height: h, rx: 6, 'class': 'barTax' }, s4);
      el('text', { x: x0 + bw * 0.375, y: y + h / 2 + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'class': 'inlab' }, s4, '75 % ' + T.youKeep);
      el('text', { x: x0 + bw * 0.875, y: y + h / 2 + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'class': 'inlab' }, s4, '25 % ' + T.tax);
      el('text', { x: x0 + bw * 0.375, y: y + h + 20, 'text-anchor': 'middle', 'class': 'flab' }, s4, money(net));
      el('text', { x: x0 + bw * 0.875, y: y + h + 20, 'text-anchor': 'middle', 'class': 'flab' }, s4, money(kest));
      $('z4-out').innerHTML =
        row('Z = ' + num(K) + ' · ' + fr(num(p), '100') + ' ' + meq(Z)) +
        row('KESt = ' + money(Z) + ' · 0' + T.dec + '25 ' + meq(Z * 0.25)) +
        row((EN ? 'You get: ' : 'Du bekommst: ') + money(Z) + ' · 0' + T.dec + '75 <b class="cz">' + meq(Z * 0.75) + '</b>');
    };
    gK4 = knob('z4-K', d4); gp4 = knob('z4-p', d4);
    d4(); onResize(d4);
  }

  // ---------- Teil 1: Rechner ----------
  var c1 = $('zc-out');
  if (c1) {
    var mode1 = $('zc-mode'), unit = $('zc-unit'), kest1 = $('zc-kest');
    var rows1 = { K: $('zc-row-K'), p: $('zc-row-p'), Z: $('zc-row-Z'), t: $('zc-row-t'), kest: $('zc-row-kest') };
    function v1(id) { return parse($(id).value); }
    function tText(tv, u) {
      if (u === 'y') return { t: tv, s: num(tv, 4), long: num(tv, 4) };
      var den = u === 'm' ? 12 : 360;
      return { t: tv / den, s: fr(num(tv, 4), den), long: fr(num(tv, 4), den) };
    }
    function run1() {
      var m = mode1.value, u = unit.value, h = '';
      for (var k in rows1) rows1[k].hidden = false;
      rows1[m].hidden = true; rows1.kest.hidden = m !== 'Z';
      var bad = function (s) { c1.innerHTML = '<p class="warn">' + (s || T.fill) + '</p>'; };
      var K = v1('zc-K'), p = v1('zc-p'), Z = v1('zc-Z'), tv = v1('zc-t');
      var need = { Z: [K, p, tv], K: [p, Z, tv], p: [K, Z, tv], t: [K, p, Z] }[m];
      if (!need.every(isFinite)) return bad();
      if (!need.every(function (x) { return x > 0; })) return bad(T.pos);
      var tt = m === 't' ? null : tText(tv, u);
      if (tt && u !== 'y') h += row('t = ' + tt.s + ' ' + eq(tt.t, 4) + ' ' + T.years);
      if (m === 'Z') {
        var z = K * p / 100 * tt.t;
        h += row('Z = K · ' + fr('p', '100') + ' · t');
        h += row('Z = ' + num(K) + ' · ' + fr(num(p), '100') + ' · ' + tt.s + ' <b>' + meq(z) + '</b>');
        if (kest1.checked) {
          h += row('KESt = ' + money(z) + ' · 0' + T.dec + '25 ' + meq(z * 0.25), 'hint');
          h += row((EN ? 'After tax: ' : 'Nach KESt: ') + money(z) + ' · 0' + T.dec + '75 <b>' + meq(z * 0.75) + '</b>');
        }
      } else if (m === 'K') {
        h += row('K = ' + fr('Z · 100', 'p · t'));
        h += row('K = ' + fr(num(Z) + ' · 100', num(p) + ' · ' + tt.s) + ' <b>' + meq(Z * 100 / (p * tt.t)) + '</b>');
      } else if (m === 'p') {
        var pp = Z * 100 / (K * tt.t);
        h += row('p = ' + fr('Z · 100', 'K · t'));
        h += row('p = ' + fr(num(Z) + ' · 100', num(K) + ' · ' + tt.s) + ' <b>' + eq(pp) + ' %</b>');
      } else {
        var ty = Z * 100 / (K * p);
        h += row('t = ' + fr('Z · 100', 'K · p'));
        h += row('t = ' + fr(num(Z) + ' · 100', num(K) + ' · ' + num(p)) + ' <b>' + eq(ty, 4) + ' ' + T.years + '</b>');
        h += row('= ' + num(ty * 12, 2) + ' ' + T.months + ' = ' + num(ty * 360, 1) + ' ' + T.days, 'hint');
      }
      c1.innerHTML = h;
    }
    ['zc-mode', 'zc-unit', 'zc-kest', 'zc-K', 'zc-p', 'zc-Z', 'zc-t'].forEach(function (id) {
      $(id).addEventListener('input', run1); $(id).addEventListener('change', run1);
    });
    run1();
  }

  // =================================================================
  // Teil 2: Zinseszinsen
  // =================================================================

  // ---------- Schritt 1: Jahr für Jahr ----------
  var y1 = $('y1-fig');
  if (y1) {
    var gK, gp, gn;
    var dy1 = function () {
      var K0 = gK(), p = gp(), n = Math.round(gn()), q = 1 + p / 100;
      var ymax = K0 * Math.pow(q, 10), ax = yAxis(K0, ymax);
      var pl = Plot(y1, { x0: -0.6, x1: 10.6, y0: ax.y0, y1: ax.y1, brk: ax.y0 > 0, ylab: '€', xlab: EN ? 'years' : 'Jahre', ratio: 0.6 });
      var rows = row('K<sub>0</sub> = ' + money(K0));
      for (var j = 0; j <= 10; j++) {
        var Kj = K0 * Math.pow(q, j), Kp = j ? K0 * Math.pow(q, j - 1) : K0;
        if (j > n) { pl.rect(j - 0.34, ax.y0, 0.68, K0 - ax.y0, 'barOff'); continue; }
        pl.rect(j - 0.34, ax.y0, 0.68, K0 - ax.y0, 'barK');
        if (j > 0) {
          if (Kp > K0) pl.rect(j - 0.34, K0, 0.68, Kp - K0, 'barZ old');
          pl.rect(j - 0.34, Kp, 0.68, Kj - Kp, 'barZ');
          rows += row('K<sub>' + j + '</sub> = ' + n2(Kp) + ' · ' + num(q, 4) + ' ' + meq(Kj) + ' &nbsp;' + sp('cz small', '(+' + money(Kj - Kp) + ')'));
        }
        if (j === n) pl.text(j, Kj, money(Kj), 'vlab', 0, -11);
      }
      $('y1-out').innerHTML = row('q = 1 + ' + fr(num(p), '100') + ' = ' + num(q, 4)) + rows;
    };
    gK = knob('y1-K', dy1); gp = knob('y1-p', dy1); gn = knob('y1-n', dy1);
    dy1(); onResize(dy1);
  }

  // ---------- Schritt 2: Vergleich einfache Zinsen und Zinseszinsen ----------
  var y2 = $('y2-fig');
  if (y2) {
    var gp2b, gN2, K02 = 1000;
    var dy2 = function () {
      var p = gp2b(), N = Math.round(gN2()), q = 1 + p / 100;
      var top = K02 * Math.pow(q, N);
      var pl = Plot(y2, { x0: 0, x1: N, y0: 0, y1: top * 1.1, ylab: '€', xlab: EN ? 'years' : 'Jahre', xstep: niceStep(N, 8), ratio: 0.58 });
      pl.path([[0, K02], [N, K02 * (1 + p / 100 * N)]], 'lineSimple');
      var pts = [];
      for (var j = 0; j <= N; j++) pts.push([j, K02 * Math.pow(q, j)]);
      pl.path(pts, 'lineCI');
      if (N <= 25) pts.forEach(function (pt) { pl.dot(pt[0], pt[1], 'dotCI', 3.2); });
      var simple = K02 * (1 + p / 100 * N), ci = top;
      pl.text(N, ci, money(ci), 'vlab ci', -6, -12, 'end');
      pl.text(N, simple, money(simple), 'vlab si', -6, 24, 'end');
      $('y2-out').innerHTML =
        row(sp('cci', T.withCI) + ': ' + num(K02) + ' · ' + num(q, 4) + '<sup>' + N + '</sup> <b>' + meq(ci) + '</b>') +
        row(sp('csi', T.noCI) + ': ' + num(K02) + ' + ' + num(K02) + ' · ' + fr(num(p), '100') + ' · ' + N + ' ' + meq(simple)) +
        row((EN ? 'Difference: ' : 'Unterschied: ') + '<b>' + money(ci - simple) + '</b>');
    };
    gp2b = knob('y2-p', dy2); gN2 = knob('y2-N', dy2);
    dy2(); onResize(dy2);
  }

  // ---------- Schritt 4: Verdopplungszeit ----------
  var y4 = $('y4-fig');
  if (y4) {
    var gp4b, K04 = 1000;
    var dy4 = function () {
      var p = gp4b(), q = 1 + p / 100, n = Math.log(2) / Math.log(q);
      var N = Math.max(10, Math.ceil(n * 1.25 / 5) * 5);
      var pl = Plot(y4, { x0: 0, x1: N, y0: 0, y1: 2.6 * K04, ystep: 500, ylab: '€', xlab: EN ? 'years' : 'Jahre', xstep: niceStep(N, 8), ratio: 0.58 });
      pl.line(0, 2 * K04, N, 2 * K04, 'lineDouble');
      pl.text(0, 2 * K04, '2 · K₀', 'vlab dbl', 8, -11, 'start');
      var pts = [];
      for (var i = 0; i <= 200; i++) { var x = N * i / 200; pts.push([x, Math.min(2.7 * K04, K04 * Math.pow(q, x))]); }
      pl.path(pts, 'lineCI');
      pl.line(n, 0, n, 2 * K04, 'lineDrop');
      pl.dot(n, 2 * K04, 'dotHit', 6);
      var up = Math.ceil(n - 1e-9);
      $('y4-out').innerHTML =
        row('2 · K<sub>0</sub> = K<sub>0</sub> · ' + num(q, 4) + '<sup>n</sup> &nbsp;<span class="op">| : K<sub>0</sub></span>') +
        row('2 = ' + num(q, 4) + '<sup>n</sup>') +
        row('n = ' + fr('ln 2', 'ln ' + num(q, 4)) + ' <b>' + eq(n) + ' ' + T.years + '</b>') +
        row(EN ? 'With interest paid once a year: doubled after <b>' + up + ' years</b>.' : 'Zinsen gibt es nur am Jahresende: verdoppelt nach <b>' + up + ' Jahren</b>.', 'hint');
    };
    gp4b = knob('y4-p', dy4);
    dy4(); onResize(dy4);
  }

  // ---------- Teil 2: Rechner ----------
  var c2 = $('yc-out');
  if (c2) {
    var mode2 = $('yc-mode'), kest2 = $('yc-kest');
    var rows2 = { K0: $('yc-row-K0'), Kn: $('yc-row-Kn'), p: $('yc-row-p'), n: $('yc-row-n') };
    function v2(id) { return parse($(id).value); }
    function run2() {
      var m = mode2.value, h = '';
      for (var k in rows2) rows2[k].hidden = k === m;
      var bad = function (s) { c2.innerHTML = '<p class="warn">' + (s || T.fill) + '</p>'; };
      var K0 = v2('yc-K0'), Kn = v2('yc-Kn'), p = v2('yc-p'), n = v2('yc-n');
      var need = { Kn: [K0, p, n], K0: [Kn, p, n], p: [K0, Kn, n], n: [K0, Kn, p] }[m];
      if (!need.every(isFinite)) return bad();
      if (!need.every(function (x) { return x > 0; })) return bad(T.pos);
      var tax = kest2.checked, pn, q;
      var PN = EN ? 'p<sub>net</sub>' : 'p<sub>netto</sub>', pName = tax ? PN : 'p';
      if (m !== 'p') {
        if (tax) { pn = p * 0.75; h += row(PN + ' = ' + num(p) + ' · 0' + T.dec + '75 = ' + num(pn, 4), 'hint'); }
        else pn = p;
        q = 1 + pn / 100;
        h += row('q = 1 + ' + fr(num(pn, 4), '100') + ' = ' + num(q, 6));
      }
      if (m === 'Kn') {
        var r = Math.pow(q, n);
        h += row('K<sub>n</sub> = K<sub>0</sub> · q<sup>n</sup>');
        h += row('K<sub>' + num(n) + '</sub> = ' + num(K0) + ' · ' + num(q, 6) + '<sup>' + num(n) + '</sup> <b>' + meq(K0 * r) + '</b>');
        var knr = Math.round(K0 * r * 100) / 100;
        h += row((EN ? 'Interest in total: ' : 'Zinsen insgesamt: ') + money(knr) + ' − ' + money(K0) + ' ' + meq(knr - K0), 'hint');
      } else if (m === 'K0') {
        h += row('K<sub>0</sub> = ' + fr('K<sub>n</sub>', 'q<sup>n</sup>'));
        h += row('K<sub>0</sub> = ' + fr(num(Kn), num(q, 6) + '<sup>' + num(n) + '</sup>') + ' <b>' + meq(Kn / Math.pow(q, n)) + '</b>');
      } else if (m === 'n') {
        if (Kn <= K0) return bad(T.knGtK0);
        var nn = Math.log(Kn / K0) / Math.log(q);
        h += row(num(Kn) + ' = ' + num(K0) + ' · ' + num(q, 6) + '<sup>n</sup> &nbsp;<span class="op">| : ' + num(K0) + '</span>');
        h += row(num(Kn / K0, 6) + ' = ' + num(q, 6) + '<sup>n</sup> &nbsp;<span class="op">| ln</span>');
        h += row('n = ' + fr('ln ' + num(Kn / K0, 6), 'ln ' + num(q, 6)) + ' <b>' + eq(nn) + ' ' + T.years + '</b>');
        if (!isInt(nn * 100)) h += row(EN ? 'Interest is paid at the end of each year, so it takes <b>' + Math.ceil(nn) + ' years</b>.' : 'Zinsen gibt es am Jahresende, also dauert es <b>' + Math.ceil(nn) + ' Jahre</b>.', 'hint');
      } else {
        var qq = Math.pow(Kn / K0, 1 / n), pp = (qq - 1) * 100;
        h += row(num(Kn) + ' = ' + num(K0) + ' · q<sup>' + num(n) + '</sup> &nbsp;<span class="op">| : ' + num(K0) + '</span>');
        h += row(num(Kn / K0, 6) + ' = q<sup>' + num(n) + '</sup> &nbsp;<span class="op">| <sup>' + num(n) + '</sup>√</span>');
        h += row('q = <sup>' + num(n) + '</sup>√' + num(Kn / K0, 6) + ' ' + eq(qq, 6));
        h += row(pName + ' = (q − 1) · 100 <b>' + eq(pp) + ' %</b>');
        if (tax) h += row('p = ' + fr(num(pp, 4), '0' + T.dec + '75') + ' <b>' + eq(pp / 0.75) + ' %</b> ' + sp('small', EN ? '(before tax)' : '(vor KESt)'));
      }
      c2.innerHTML = h;
    }
    ['yc-mode', 'yc-kest', 'yc-K0', 'yc-Kn', 'yc-p', 'yc-n'].forEach(function (id) {
      $(id).addEventListener('input', run2); $(id).addEventListener('change', run2);
    });
    run2();
  }
})();
