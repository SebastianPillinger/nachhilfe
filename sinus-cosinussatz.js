// Winkelfunktionen, Teil 4 und 5: Sinussatz und Cosinussatz (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
// Farben überall gleich: a und α blau, b und β orange, c und γ grün (Seite und Winkel gegenüber = ein Paar).
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var RAD = Math.PI / 180;
  var GR = { a: 'α', b: 'β', c: 'γ' };
  var L3 = ['a', 'b', 'c'];

  function $(id) { return document.getElementById(id); }
  function t(de, en) { return EN ? en : de; }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function sin(x) { return Math.sin(x * RAD); }
  function cos(x) { return Math.cos(x * RAD); }
  function asin(x) { return Math.asin(x) / RAD; }
  function acos(x) { return Math.acos(Math.max(-1, Math.min(1, x))) / RAD; }
  function round(x, d) { var p = Math.pow(10, d); return Math.round(x * p) / p; }
  function fmt(x, d) {
    var r = round(x, d == null ? 2 : d);
    if (Object.is(r, -0)) r = 0;
    return String(r).replace('.', EN ? '.' : ',').replace('-', '−');
  }
  function isExact(x, d) { return Math.abs(x - round(x, d)) < 1e-9; }
  function eq(x, d) { if (d == null) d = 2; return (isExact(x, d) ? '= ' : '≈ ') + fmt(x, d); }
  function deg(x) { return fmt(x, 1) + '°'; }
  function eqDeg(x) { return eq(x, 1) + '°'; }
  function parse(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-').trim()); }
  function others(s) { return L3.filter(function (x) { return x !== s; }); }

  // ---------- Text-Bausteine ----------
  function col(s, txt) { return '<span class="t' + s + '">' + txt + '</span>'; }
  function S(s) { return col(s, s); }
  function W(s) { return col(s, GR[s]); }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function row(s, why) { return '<div class="vrow">' + s + (why ? '<span class="why">' + why + '</span>' : '') + '</div>'; }
  function res(s) { return '<div class="vrow res"><b>' + s + '</b></div>'; }
  function hint(s) { return '<p class="hint">' + s + '</p>'; }
  function num(s, x, d) { return col(s, fmt(x, d)); }
  function wnum(s, x) { return col(s, deg(x)); }

  // ---------- Rechenwege. T = Dreieck {a, b, c, A: {a: α, b: β, c: γ}} ----------
  // Dritter Winkel über die Winkelsumme
  function stepSum(s, T) {
    var o = others(s);
    return row(W(s) + ' = 180° − ' + wnum(o[0], T.A[o[0]]) + ' − ' + wnum(o[1], T.A[o[1]]) + ' ' + eqDeg(T.A[s]), t('Alle drei Winkel zusammen sind 180°.', 'All three angles add up to 180°.'));
  }
  // Seite s mit dem Sinussatz, bekanntes Paar p
  function stepSinSide(s, p, T) {
    return row(fr(S(s), 'sin ' + W(s)) + ' = ' + fr(S(p), 'sin ' + W(p)), t('Die gesuchte Seite steht oben.', 'The unknown side goes on top.')) +
      row(fr(S(s), 'sin ' + wnum(s, T.A[s])) + ' = ' + fr(num(p, T[p]), 'sin ' + wnum(p, T.A[p])), t('Einsetzen.', 'Substitute.')) +
      row(S(s) + ' = ' + fr(num(p, T[p]) + ' · sin ' + wnum(s, T.A[s]), 'sin ' + wnum(p, T.A[p])), '| · sin ' + deg(T.A[s])) +
      res(S(s) + ' ' + eq(T[s]) + ' cm');
  }
  // Winkel s mit dem Sinussatz, bekanntes Paar p. first = Taschenrechner-Winkel
  function stepSinAngle(s, p, T, first) {
    var q = T[s] * sin(T.A[p]) / T[p];
    return row(fr('sin ' + W(s), S(s)) + ' = ' + fr('sin ' + W(p), S(p)), t('Umgedreht: Der gesuchte Winkel steht oben.', 'Flipped: the unknown angle goes on top.')) +
      row('sin ' + W(s) + ' = ' + fr(num(s, T[s]) + ' · sin ' + wnum(p, T.A[p]), num(p, T[p])) + ' ' + eq(q, 4), t('Einsetzen und mal ', 'Substitute, then times ') + fmt(T[s]) + '.') +
      row(W(s) + ' = sin<sup>−1</sup>(' + fmt(q, 4) + ')', t('SHIFT sin am Taschenrechner.', 'SHIFT sin on the calculator.')) +
      res(W(s) + ' ' + eqDeg(first == null ? T.A[s] : first));
  }
  function cosFormula(s) {
    var o = others(s);
    return S(s) + '² = ' + S(o[0]) + '² + ' + S(o[1]) + '² − 2 · ' + S(o[0]) + ' · ' + S(o[1]) + ' · cos ' + W(s);
  }
  function stepCosSide(s, T) {
    var o = others(s), p = o[0], q = o[1];
    return row(cosFormula(s), t('Links die gesuchte Seite, hinten ihr Winkel.', 'The unknown side on the left, its angle at the end.')) +
      row(S(s) + '² = ' + num(p, T[p]) + '² + ' + num(q, T[q]) + '² − 2 · ' + num(p, T[p]) + ' · ' + num(q, T[q]) + ' · cos ' + wnum(s, T.A[s]), t('Einsetzen.', 'Substitute.')) +
      row(S(s) + '² ' + eq(T[s] * T[s]), t('Alles in einem in den Taschenrechner tippen.', 'Type it all into the calculator in one go.')) +
      row(S(s) + (isExact(T[s] * T[s], 2) ? ' = √' : ' ≈ √') + fmt(T[s] * T[s]), t('Wurzel ziehen nicht vergessen.', 'Don’t forget the square root.')) +
      res(S(s) + ' ' + eq(T[s]) + ' cm');
  }
  function stepCosAngle(s, T) {
    var o = others(s), p = o[0], q = o[1], v = cos(T.A[s]);
    return row('cos ' + W(s) + ' = ' + fr(S(p) + '² + ' + S(q) + '² − ' + S(s) + '²', '2 · ' + S(p) + ' · ' + S(q)), t('Die Seite gegenüber vom Winkel wird abgezogen.', 'The side opposite the angle is subtracted.')) +
      row('cos ' + W(s) + ' = ' + fr(num(p, T[p]) + '² + ' + num(q, T[q]) + '² − ' + num(s, T[s]) + '²', '2 · ' + num(p, T[p]) + ' · ' + num(q, T[q])) + ' ' + eq(v, 4), t('Einsetzen.', 'Substitute.')) +
      row(W(s) + ' = cos<sup>−1</sup>(' + fmt(v, 4) + ')', t('SHIFT cos am Taschenrechner.', 'SHIFT cos on the calculator.')) +
      res(W(s) + ' ' + eqDeg(T.A[s]));
  }

  // ---------- Dreiecke aus drei Angaben ----------
  function fromSides(a, b, c) {
    return { a: a, b: b, c: c, A: { a: acos((b * b + c * c - a * a) / (2 * b * c)), b: acos((a * a + c * c - b * b) / (2 * a * c)), c: acos((a * a + b * b - c * c) / (2 * a * b)) } };
  }
  // Winkel zwischen den zwei Seiten: s ist die Seite gegenüber
  function fromSAS(s, w, p, vp, q, vq) {
    var T = {};
    T[p] = vp; T[q] = vq;
    T[s] = Math.sqrt(vp * vp + vq * vq - 2 * vp * vq * cos(w));
    var R = fromSides(T.a, T.b, T.c);
    R.A[s] = w;
    return R;
  }
  // Zwei Winkel (A komplett, Summe 180) und Seite p
  function fromAngles(A, p, v) {
    var T = { A: A }, k = v / sin(A[p]);
    L3.forEach(function (s) { T[s] = s === p ? v : k * sin(A[s]); });
    return T;
  }

  // ---------- Zeichnen ----------
  // o.pts: {a: Ecke gegenüber von a (also A), b: B, c: C} in Mathe-Koordinaten
  // o.side / o.ang: Beschriftungen, o.box: [x0, x1, y0, y1] für festen Maßstab, o.ghost: gestrichelte Linien [[p, q], ...]
  function points(T) {
    return { a: [0, 0], b: [T.c, 0], c: [T.b * cos(T.A.a), T.b * sin(T.A.a)] };
  }
  function draw(svg, o) {
    var P = o.pts;
    var Wd = Math.round(Math.max(290, Math.min(o.maxW || 600, svg.parentNode.clientWidth || 600)));
    var H = Math.round(Wd * (o.ratio || 0.62));
    var px = o.padX || 54, py = o.padY || 40;
    svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var all = L3.map(function (s) { return P[s]; }).concat(o.extra || []);
    var bx = o.box || [Math.min.apply(null, all.map(function (p) { return p[0]; })), Math.max.apply(null, all.map(function (p) { return p[0]; })),
      Math.min.apply(null, all.map(function (p) { return p[1]; })), Math.max.apply(null, all.map(function (p) { return p[1]; }))];
    var k = Math.min((Wd - 2 * px) / (bx[1] - bx[0]), (H - 2 * py) / (bx[3] - bx[2]));
    var ox = (Wd - k * (bx[1] - bx[0])) / 2 - k * bx[0], oy = H - (H - k * (bx[3] - bx[2])) / 2 + k * bx[2];
    var X = function (p) { return [ox + p[0] * k, oy - p[1] * k]; };
    var V = {};
    L3.forEach(function (s) { V[s] = X(P[s]); });
    if (o.under) o.under(svg, X, k);
    el('polygon', { points: L3.map(function (s) { return V[s].join(','); }).join(' '), 'class': 'sc-tri' }, svg);
    var cen = [(V.a[0] + V.b[0] + V.c[0]) / 3, (V.a[1] + V.b[1] + V.c[1]) / 3];
    // Winkelbögen
    L3.forEach(function (s) {
      if (o.ang && o.ang[s] == null) return;
      var q = others(s), v = V[s], p1 = V[q[0]], p2 = V[q[1]];
      var u1 = unit(v, p1), u2 = unit(v, p2);
      var r = Math.min(34, 0.42 * Math.min(dist(v, p1), dist(v, p2)));
      var a = [v[0] + u1[0] * r, v[1] + u1[1] * r], b = [v[0] + u2[0] * r, v[1] + u2[1] * r];
      var sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
      el('path', { d: 'M' + v + ' L' + a + ' A' + r + ',' + r + ' 0 0 ' + sweep + ' ' + b + ' Z', 'class': 'sc-ang x' + s }, svg);
    });
    // Seiten
    L3.forEach(function (s) {
      var q = others(s), p1 = V[q[0]], p2 = V[q[1]];
      el('line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], 'class': 'sc-edge x' + s + (o.open === s ? ' open' : '') }, svg);
    });
    if (o.over) o.over(svg, X, k);
    // Seiten beschriften, außen und entlang der Seite
    L3.forEach(function (s) {
      var txt = o.side && o.side[s];
      if (!txt) return;
      var q = others(s), p1 = V[q[0]], p2 = V[q[1]];
      var m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], u = unit(p1, p2), n = [-u[1], u[0]];
      if ((cen[0] - m[0]) * n[0] + (cen[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
      var w = Math.atan2(u[1], u[0]) / RAD;
      if (w > 90) w -= 180;
      if (w <= -90) w += 180;
      var x = (m[0] + n[0] * 17).toFixed(1), y = (m[1] + n[1] * 17).toFixed(1);
      el('text', { x: x, y: y, 'class': 'sc-lab t' + s, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: 'rotate(' + w.toFixed(1) + ' ' + x + ' ' + y + ')' }, svg, txt);
    });
    // Winkel beschriften, außen an der Ecke
    L3.forEach(function (s) {
      var txt = o.ang && o.ang[s];
      if (!txt) return;
      var v = V[s], q = others(s), u1 = unit(v, V[q[0]]), u2 = unit(v, V[q[1]]);
      var d = [-(u1[0] + u2[0]), -(u1[1] + u2[1])], L = Math.hypot(d[0], d[1]) || 1, g = o.gap || 0;
      var half = txt.length * 4.4;
      var x = v[0] + d[0] / L * (half + 9 + g), y = v[1] + d[1] / L * (19 + g);
      x = Math.max(half + 2, Math.min(Wd - half - 2, x));
      y = Math.max(11, Math.min(H - 11, y));
      el('text', { x: x.toFixed(1), y: y.toFixed(1), 'class': 'sc-lab t' + s, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg, txt);
    });
    return { X: X, k: k, back: function (x, y) { return [(x - ox) / k, (oy - y) / k]; } };
  }
  function dist(p, q) { return Math.hypot(q[0] - p[0], q[1] - p[1]); }
  function unit(p, q) { var d = dist(p, q) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; }

  // Beschriftungen: gegebene Teile mit Wert, gesuchter Teil mit ?, Rest nur mit Buchstaben
  function labels(T, given, want) {
    var o = { side: {}, ang: {} };
    L3.forEach(function (s) {
      o.side[s] = given.indexOf(s) >= 0 ? s + ' = ' + fmt(T[s]) + ' cm' : want === s ? s + ' = ?' : s;
      o.ang[s] = given.indexOf(GR[s]) >= 0 ? GR[s] + ' = ' + deg(T.A[s]) : want === GR[s] ? GR[s] + ' = ?' : GR[s];
    });
    return o;
  }
  function show(svg, T, given, want, more) {
    var o = labels(T, given, want);
    o.pts = points(T);
    for (var k in more || {}) o[k] = more[k];
    return draw(svg, o);
  }

  // ---------- Regler ----------
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) { r.value = v; cb(); } });
    n.addEventListener('change', function () { n.value = r.value; cb(); });
    return function () { return +r.value; };
  }
  function seg(id, cb) {
    var bs = Array.prototype.slice.call($(id).querySelectorAll('button')), val = bs[0].getAttribute('data-v');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        val = b.getAttribute('data-v');
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        cb();
      });
    });
    return function () { return val; };
  }
  // Alle Regler einer Aufgabe zufällig verschieben. Das input-Ereignis zeichnet neu und verdeckt die Lösung (reveal.js).
  function shuffle(ranges) {
    var old = ranges.map(function (r) { return +r.value; }), now;
    do {
      now = ranges.map(function (r) { var st = +r.step || 1; return +r.min + st * Math.floor(Math.random() * ((+r.max - +r.min) / st + 1)); });
    } while (now.join() === old.join());
    ranges.forEach(function (r, i) { r.value = now[i]; r.dispatchEvent(new Event('input', { bubbles: true })); });
  }
  // Aufgabe id mit Reglern keys; fn(v) zeichnet und liefert den Rechenweg
  function task(id, keys, fn, segKey) {
    if (!$(id + '-fig')) return;
    var get = {};
    function go() {
      var v = {};
      for (var k in get) v[k] = get[k]();
      $(id + '-out').innerHTML = fn(v, $(id + '-fig'));
    }
    keys.forEach(function (k) { get[k] = knob(id + '-' + k, go); });
    if (segKey) get[segKey] = seg(id + '-' + segKey, go);
    var z = $(id + '-z');
    if (z) z.addEventListener('click', function () { shuffle(keys.map(function (k) { return $(id + '-' + k + '-r'); })); });
    go();
    window.addEventListener('resize', go);
  }

  // =====================================================================
  // Sinussatz
  // =====================================================================

  // Dreieck zum Ziehen: Seite durch Sinus des Winkels gegenüber ist immer gleich
  var drag = $('ss-drag');
  if (drag) {
    var D = { a: [0.6, 0.6], b: [9.4, 0.8], c: [6.4, 5.2] };
    var BX = [0, 10, 0, 5.8], view = null, active = null;
    var tri = function (P) { return fromSides(dist(P.b, P.c), dist(P.a, P.c), dist(P.a, P.b)); };
    var drawDrag = function () {
      var T = tri(D), focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-p');
      var g = { side: {}, ang: {} };
      L3.forEach(function (s) { g.side[s] = s + ' = ' + fmt(T[s], 1); g.ang[s] = GR[s] + ' = ' + Math.round(T.A[s]) + '°'; });
      view = draw(drag, { pts: D, box: BX, side: g.side, ang: g.ang, gap: 9, padX: 78, padY: 34 });
      L3.forEach(function (s) {
        var p = view.X(D[s]);
        el('circle', { cx: p[0], cy: p[1], r: 6, 'class': 'hdot h' + s.toUpperCase(), 'pointer-events': 'none' }, drag);
        var h = el('circle', { cx: p[0], cy: p[1], r: 13, 'class': 'handle h' + s.toUpperCase(), 'data-p': s, tabindex: 0, role: 'button',
          'aria-label': t('Ecke ', 'Corner ') + s.toUpperCase() + t(', mit den Pfeiltasten verschieben', ', move with the arrow keys') }, drag);
        if (focus === s) h.focus({ preventScroll: true });
      });
      $('ss-drag-out').innerHTML = L3.map(function (s) {
        return row(fr(S(s), 'sin ' + W(s)) + ' = ' + fr(num(s, T[s]), num(s, sin(T.A[s]), 3)) + ' ≈ <b>' + fmt(T[s] / sin(T.A[s]), 1) + '</b>');
      }).join('');
    };
    var place = function (s, p) {
      var N = { a: D.a, b: D.b, c: D.c };
      N[s] = [Math.max(BX[0], Math.min(BX[1], p[0])), Math.max(BX[2], Math.min(BX[3], p[1]))];
      var T = tri(N);
      // zu flache Dreiecke und umgeklappte Ecken nicht zulassen
      if (Math.min(T.a, T.b, T.c) < 2 || Math.min(T.A.a, T.A.b, T.A.c) < 14) return false;
      if ((N.b[0] - N.a[0]) * (N.c[1] - N.a[1]) - (N.b[1] - N.a[1]) * (N.c[0] - N.a[0]) <= 0) return false;
      D = N;
      drawDrag();
      return true;
    };
    drag.addEventListener('pointerdown', function (ev) {
      var h = ev.target.closest('.handle');
      if (!h) return;
      ev.preventDefault();
      active = h.getAttribute('data-p');
      if (drag.setPointerCapture) try { drag.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    drag.addEventListener('pointermove', function (ev) {
      if (!active) return;
      var r = drag.getBoundingClientRect(), w = drag.viewBox.baseVal.width;
      place(active, view.back((ev.clientX - r.left) * w / r.width, (ev.clientY - r.top) * w / r.width));
    });
    var stop = function () { active = null; };
    drag.addEventListener('pointerup', stop);
    drag.addEventListener('pointercancel', stop);
    drag.addEventListener('keydown', function (ev) {
      var h = ev.target.closest('.handle'), m = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[ev.key];
      if (!h || !m) return;
      ev.preventDefault();
      var s = h.getAttribute('data-p');
      place(s, [D[s][0] + m[0], D[s][1] + m[1]]);
    });
    drag.style.touchAction = 'pan-y pinch-zoom'; // Ziehen nur auf den Punkten, siehe handy.js
    $('ss-drag-z').addEventListener('click', function () {
      var ok = false;
      for (var i = 0; i < 200 && !ok; i++) {
        var N = {};
        L3.forEach(function (s) { N[s] = [Math.random() * 10, Math.random() * 5.8]; });
        if (dist(N.a, N.b) < 4 || N.c[1] < 2.5) continue;
        var keep = D;
        D = N;
        ok = place('c', N.c);
        if (!ok) D = keep;
      }
    });
    drawDrag();
    window.addEventListener('resize', drawDrag);
  }

  // Seite gesucht
  task('ss1', ['a', 'al', 'be'], function (v, svg) {
    var T = fromAngles({ a: v.al, b: v.be, c: 180 - v.al - v.be }, 'a', v.a);
    show(svg, T, ['a', 'α', 'β'], v.s);
    return (v.s === 'c' ? stepSum('c', T) : '') + stepSinSide(v.s, 'a', T);
  }, 's');

  // Winkel gesucht (a ist immer die längere Seite, also nur eine Lösung)
  task('ss2', ['a', 'b', 'al'], function (v, svg) {
    var be = asin(v.b * sin(v.al) / v.a);
    var T = fromAngles({ a: v.al, b: be, c: 180 - v.al - be }, 'a', v.a);
    T.b = v.b;
    show(svg, T, ['a', 'b', 'α'], 'β');
    return stepSinAngle('b', 'a', T);
  });

  // Ein, zwei oder kein Dreieck: b und α fest, a schwenkt um C
  task('ss3', ['a'], function (v, svg) {
    var b = 8, al = 30, a = v.a, h = 4;
    var foot = b * cos(al), C = [foot, h], dx = a >= h ? Math.sqrt(Math.max(0, a * a - h * h)) : null;
    var B1 = dx == null ? null : [foot + dx, 0];
    var B2 = dx != null && dx > 1e-6 && foot - dx > 1e-6 ? [foot - dx, 0] : null;
    var n = B1 ? (B2 ? 2 : 1) : 0;
    var bx = [0, 16, -1.2, 4.6];
    var Wd = Math.round(Math.max(290, Math.min(600, svg.parentNode.clientWidth || 600))), H = Math.round(Wd * 0.5), pad = 26;
    svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var k = Math.min((Wd - 2 * pad) / 16, (H - 2 * pad) / 5.8), oy = H - pad - 1.2 * k;
    var X = function (p) { return [pad + p[0] * k, oy - p[1] * k]; };
    var A = X([0, 0]), c = X(C), E = X([16, 0]);
    el('line', { x1: A[0], y1: A[1], x2: E[0], y2: E[1], 'class': 'sc-base' }, svg);
    var tri3 = function (B, cls) { el('polygon', { points: [A, X(B), c].join(' '), 'class': 'sc-tri ' + cls }, svg); };
    if (B1) tri3(B1, '');
    if (B2) tri3(B2, 'two');
    // Kreisbogen mit Radius a um C
    var pt = function (w) { return X([C[0] + a * cos(w), C[1] + a * sin(w)]); };
    var dip = a > 5.1 ? asin(5.1 / a) : 90; // nur so tief zeichnen, wie Platz ist
    var arc = function (w0, w1) { var p = pt(w0), q = pt(w1); el('path', { d: 'M' + p + ' A' + a * k + ',' + a * k + ' 0 0 0 ' + q, 'class': 'sc-arc' }, svg); };
    var lo = a > h ? Math.max(0, asin(h / a) - 14) : 40;
    if (a > 5.1) { arc(-180 + lo, -180 + dip); arc(-dip, -lo); } else arc(-180 + lo, -lo);
    var ar = 34;
    var w = X([Math.cos(al * RAD) * ar / k, Math.sin(al * RAD) * ar / k]);
    el('path', { d: 'M' + A + ' L' + (A[0] + ar) + ',' + A[1] + ' A' + ar + ',' + ar + ' 0 0 0 ' + w + ' Z', 'class': 'sc-ang xa' }, svg);
    el('line', { x1: A[0], y1: A[1], x2: c[0], y2: c[1], 'class': 'sc-edge xb' }, svg);
    var side = function (B, cls) { var p = X(B); el('line', { x1: c[0], y1: c[1], x2: p[0], y2: p[1], 'class': 'sc-edge xa ' + cls }, svg); };
    if (B1) side(B1, '');
    if (B2) side(B2, '');
    if (!B1) side([foot, h - a], 'open');
    var txt = function (x, y, s, cls) { el('text', { x: x.toFixed(1), y: y.toFixed(1), 'class': 'sc-lab ' + cls, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg, s); };
    var bm = [(A[0] + c[0]) / 2 - 12, (A[1] + c[1]) / 2 - 16];
    txt(bm[0], bm[1], 'b = 8', 'tb');
    txt(A[0] + 14, oy + 34, 'α = 30°', 'ta'); // zweite Zeile, damit B₂ Platz hat
    var am = B1 ? X([foot + dx / 2, h / 2]) : X([foot, h - a / 2]);
    txt(am[0] + 34, am[1] - (B1 && dx > 2 ? 8 : 0), 'a = ' + fmt(a, 1), 'ta');
    txt(c[0], c[1] - 14, 'C', '');
    if (B1) txt(X(B1)[0], oy + 15, B2 ? 'B₁' : 'B', '');
    if (B2) txt(X(B2)[0], oy + 15, 'B₂', '');

    var q = round(b * sin(al) / a, 12); // ohne Rundungsrest, damit bei a = 4 genau 90° herauskommt
    var o = '<p class="sc-n n' + n + '">' + [t('Kein Dreieck', 'No triangle'), t('Genau ein Dreieck', 'Exactly one triangle'), t('Zwei Dreiecke', 'Two triangles')][n] + '</p>' +
      row('sin ' + W('b') + ' = ' + fr(num('b', 8) + ' · sin ' + wnum('a', 30), num('a', a, 1)) + ' ' + eq(q, 4));
    if (!n) return o + hint(t('Der Sinus wird nie größer als 1. Die Seite a ist zu kurz und kommt nicht bis zur Linie.', 'The sine is never greater than 1. Side a is too short to reach the line.'));
    var b1 = asin(Math.min(1, q)), b2 = 180 - b1;
    o += row(W('b') + '₁ ' + eqDeg(b1));
    if (Math.abs(b1 - 90) < 1e-6) return o + hint(t('Genau ein rechter Winkel: a trifft die Linie nur einmal.', 'Exactly a right angle: a meets the line only once.'));
    o += row(W('b') + '₂ = 180° − ' + deg(b1) + ' ' + eqDeg(b2));
    o += hint(n === 2
      ? t('Probe: 30° + ' + deg(b2) + ' = ' + deg(30 + b2) + '. Das ist kleiner als 180°, also passt der zweite Winkel auch.', 'Check: 30° + ' + deg(b2) + ' = ' + deg(30 + b2) + '. That is less than 180°, so the second angle works too.')
      : t('Probe: 30° + ' + deg(b2) + ' = ' + deg(30 + b2) + '. Für γ bleibt nichts übrig, also fällt der zweite Winkel weg.', 'Check: 30° + ' + deg(b2) + ' = ' + deg(30 + b2) + '. Nothing is left for γ, so the second angle is out.'));
    return o;
  });

  // Warum stimmt das? Höhe teilt das Dreieck in zwei rechtwinklige
  var why = $('ss-why');
  if (why) {
    var drawWhy = function () {
      var T = fromSides(6, 7, 9), P = points(T);
      draw(why, { pts: P, maxW: 440, side: { a: 'a', b: 'b', c: 'c' }, ang: { a: 'α', b: 'β' }, over: function (svg, X) {
        var p = X(P.c), f = X([P.c[0], 0]);
        el('line', { x1: p[0], y1: p[1], x2: f[0], y2: f[1], 'class': 'sc-h' }, svg);
        el('polyline', { points: [f[0] + 13, f[1], f[0] + 13, f[1] - 13, f[0], f[1] - 13].join(' '), 'class': 'sc-ra' }, svg);
        el('text', { x: f[0] - 13, y: (p[1] + f[1]) / 2 + 6, 'class': 'sc-lab', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg, 'h');
      } });
    };
    drawWhy();
    window.addEventListener('resize', drawWhy);
  }

  // Skizzen zu den Textaufgaben
  var river = $('ss-river');
  if (river) {
    var drawRiver = function () {
      var T = fromAngles({ a: 62, b: 71, c: 47 }, 'c', 50), P = points(T);
      draw(river, { pts: P, maxW: 420, ratio: 0.78, padY: 34, side: { b: 'b = ?', c: '50 m' }, ang: { a: 'A: 62°', b: 'B: 71°', c: t('Baum', 'tree') }, under: function (svg, X) {
        var y1 = X([0, P.c[1] - 5])[1], y2 = X([0, 10])[1], w = svg.viewBox.baseVal.width;
        el('rect', { x: 0, y: y1, width: w, height: y2 - y1, 'class': 'sc-water' }, svg);
      } });
    };
    drawRiver();
    window.addEventListener('resize', drawRiver);
  }

  // =====================================================================
  // Cosinussatz
  // =====================================================================

  // Pythagoras mit Korrektur: b schwenkt um C
  task('cs0', ['a', 'b', 'ga'], function (v, svg) {
    var T = fromSAS('c', v.ga, 'a', v.a, 'b', v.b);
    var P = { c: [0, 0], b: [v.a, 0], a: [v.b * cos(v.ga), v.b * sin(v.ga)] };
    var c0 = Math.sqrt(v.a * v.a + v.b * v.b), is90 = v.ga === 90;
    draw(svg, { pts: P, box: [-4.8, 6, 0, 6], padX: 40, padY: 34, ratio: 0.66,
      side: { a: 'a = ' + fmt(v.a), b: 'b = ' + fmt(v.b), c: 'c ' + eq(T.c) }, ang: { c: 'γ = ' + deg(v.ga) },
      under: function (s, X) {
        if (is90) return;
        var o = X([0, 0]), p = X([v.a, 0]), q = X([0, v.b]);
        el('polygon', { points: [o, p, q].join(' '), 'class': 'ghost' }, s);
      } });
    var sum = v.a * v.a + v.b * v.b, cor = -2 * v.a * v.b * cos(v.ga);
    if (is90) cor = 0;
    var sg = cor < 0 ? ' − ' : ' + ';
    return row(S('a') + '² + ' + S('b') + '² = ' + fmt(sum), t('Pythagoras', 'Pythagoras')) +
      row('− 2 · ' + S('a') + ' · ' + S('b') + ' · cos ' + wnum('c', v.ga) + ' ' + eq(cor), t('Korrektur', 'correction')) +
      res(S('c') + '² = ' + fmt(sum) + sg + fmt(Math.abs(cor)) + ' ' + eq(sum + cor)) +
      hint(is90 ? t('Bei 90° ist cos γ = 0. Die Korrektur fällt weg, übrig bleibt der <b>Satz des Pythagoras</b>.', 'At 90°, cos γ = 0. The correction disappears and you are left with <b>Pythagoras</b>.')
        : v.ga < 90 ? t('γ ist kleiner als 90°: c ist <b>kürzer</b> als bei Pythagoras (' + fmt(c0) + '). Es wird etwas abgezogen.', 'γ is less than 90°: c is <b>shorter</b> than with Pythagoras (' + fmt(c0) + '). Something is subtracted.')
          : t('γ ist größer als 90°: c ist <b>länger</b> als bei Pythagoras (' + fmt(c0) + '). Der cos ist negativ, minus mal minus gibt plus.', 'γ is greater than 90°: c is <b>longer</b> than with Pythagoras (' + fmt(c0) + '). The cos is negative, and minus times minus is plus.'));
  });

  // Seite gesucht: welche, wird umgeschaltet. Regler p und q = die zwei anderen Seiten, w = Winkel dazwischen
  task('cs1', ['p', 'q', 'w'], function (v, svg) {
    var s = v.s, o = others(s);
    [['p', S(o[0]) + ' (cm)', o[0]], ['q', S(o[1]) + ' (cm)', o[1]], ['w', W(s) + ' (°)', GR[s]]].forEach(function (x) {
      $('cs1-' + x[0]).labels[0].innerHTML = x[1];
      $('cs1-' + x[0] + '-r').setAttribute('aria-label', x[2]);
    });
    var T = fromSAS(s, v.w, o[0], v.p, o[1], v.q);
    show(svg, T, [o[0], o[1], GR[s]], s);
    return stepCosSide(s, T);
  }, 's');

  // Winkel gesucht aus drei Seiten
  task('cs2', ['a', 'b', 'c'], function (v, svg) {
    var T = fromSides(v.a, v.b, v.c), g = { alpha: 'a', beta: 'b', gamma: 'c' }[v.s];
    show(svg, T, ['a', 'b', 'c'], GR[g]);
    return stepCosAngle(g, T) + (T.A[g] > 90 + 1e-6 ? hint(t('Der cos ist negativ, also ist der Winkel größer als 90°. Das stimmt so.', 'The cos is negative, so the angle is greater than 90°. That is fine.')) : '');
  }, 's');

  var walk = $('cs-walk');
  if (walk) {
    var drawWalk = function () {
      var T = fromSAS('c', 70, 'a', 3, 'b', 4);
      draw(walk, { pts: { c: [0, 0], b: [3, 0], a: [4 * cos(70), 4 * sin(70)] }, maxW: 380, ratio: 0.8, padX: 60, side: { a: '3 km', b: '4 km', c: 'c = ?' }, ang: { a: 'Anna', b: 'Ben', c: 'γ = 70°' } });
      return T;
    };
    drawWalk();
    window.addEventListener('resize', drawWalk);
  }

  // ---------- Welcher Satz passt? ----------
  var mix = $('mx-fig');
  if (mix) {
    var rnd = function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); };
    var cur = null, lastKind = null, mfb = $('mx-fb');
    var newTask = function () {
      var kinds = ['SSS', 'SWS', 'SWS', 'WWS', 'WSW', 'SSW'].filter(function (k) { return k !== lastKind; });
      var kind = kinds[rnd(0, kinds.length - 1)], o = L3.slice().sort(function () { return Math.random() - 0.5; });
      var p = o[0], q = o[1], r = o[2], T, A = {}, m = { kind: kind };
      lastKind = kind;
      if (kind === 'SSS') {
        do { T = fromSides(rnd(4, 12), rnd(4, 12), rnd(4, 12)); } while (!(T.a + T.b > T.c + 1 && T.a + T.c > T.b + 1 && T.b + T.c > T.a + 1) || Math.abs(T.A[p] - 90) < 1e-6);
        m.given = ['a', 'b', 'c']; m.want = GR[p]; m.law = 'cos';
        m.sol = stepCosAngle(p, T);
        m.why = t('Drei Seiten, aber kein Winkel: Es gibt kein ganzes Paar.', 'Three sides but no angle: there is no complete pair.');
      } else if (kind === 'SWS') {
        var w; do { w = rnd(6, 27) * 5; } while (w === 90);
        T = fromSAS(p, w, q, rnd(4, 12), r, rnd(4, 12));
        m.given = [q, r].sort().concat(GR[p]); m.want = p; m.law = 'cos';
        m.sol = stepCosSide(p, T);
        m.why = t('Der Winkel ' + W(p) + ' liegt zwischen den zwei Seiten. Zu ihm fehlt die Seite ' + S(p) + ', es gibt also kein ganzes Paar.', 'The angle ' + W(p) + ' lies between the two sides. Its side ' + S(p) + ' is missing, so there is no complete pair.');
      } else if (kind === 'SSW') {
        var lp = rnd(7, 12), lq = rnd(4, lp - 1), wp = rnd(8, 23) * 5;
        A[p] = wp; A[q] = asin(lq * sin(wp) / lp); A[r] = 180 - A[p] - A[q];
        T = fromAngles(A, p, lp); T[q] = lq;
        m.given = [p, q].sort().concat(GR[p]); m.want = GR[q]; m.law = 'sin';
        m.sol = stepSinAngle(q, p, T) + hint(t('Nur eine Lösung, weil ' + S(p) + ' länger ist als ' + S(q) + '.', 'Only one solution, because ' + S(p) + ' is longer than ' + S(q) + '.'));
        m.why = t(S(p) + ' und ' + W(p) + ' sind ein ganzes Paar.', S(p) + ' and ' + W(p) + ' are a complete pair.');
      } else {
        do { A[p] = rnd(6, 16) * 5; A[q] = rnd(6, 16) * 5; } while (A[p] + A[q] === 90); A[r] = 180 - A[p] - A[q];
        var known = kind === 'WWS' ? p : r;
        T = fromAngles(A, known, rnd(4, 12));
        m.given = [known].concat([GR[p], GR[q]].sort()); m.want = kind === 'WWS' ? q : p; m.law = 'sin';
        m.sol = (kind === 'WSW' ? stepSum(r, T) : '') + stepSinSide(m.want, known, T);
        m.why = kind === 'WWS' ? t(S(p) + ' und ' + W(p) + ' sind ein ganzes Paar.', S(p) + ' and ' + W(p) + ' are a complete pair.')
          : t('Zwei Winkel kennst du, also auch den dritten: ' + W(r) + ' = 180° − ' + deg(A[p]) + ' − ' + deg(A[q]) + '. Damit hast du mit ' + S(r) + ' und ' + W(r) + ' ein ganzes Paar.', 'You know two angles, so you know the third: ' + W(r) + ' = 180° − ' + deg(A[p]) + ' − ' + deg(A[q]) + '. So ' + S(r) + ' and ' + W(r) + ' are a complete pair.');
      }
      m.T = T;
      cur = m;
      paint();
      mfb.innerHTML = t('Welcher Satz passt? Tippe auf einen Knopf.', 'Which rule fits? Tap a button.');
      mfb.className = 'mx-fb';
      $('mx-out').innerHTML = m.sol;
    };
    var paint = function () {
      var T = cur.T, back = {};
      L3.forEach(function (s) { back[GR[s]] = s; });
      show(mix, T, cur.given, cur.want);
      $('mx-f').innerHTML = '<span>' + cur.given.map(function (g) { return '<span class="nb">' + (back[g] ? W(back[g]) + ' = ' + deg(T.A[back[g]]) : S(g) + ' = ' + fmt(T[g]) + ' cm') + '</span>'; }).join(', ') +
        '<br>' + t('Gesucht: ', 'Find: ') + (back[cur.want] ? W(back[cur.want]) : S(cur.want)) + '</span>';
    };
    var answer = function (law) {
      var ok = law === cur.law, name = cur.law === 'sin' ? t('Sinussatz', 'sine rule') : t('Cosinussatz', 'cosine rule');
      mfb.innerHTML = '<b>' + (ok ? t('Richtig, ', 'Correct, the ') : t('Nicht ganz, hier passt der ', 'Not quite, here you need the ')) + name + '.</b> ' + cur.why;
      mfb.className = 'mx-fb ' + (ok ? 'ok' : 'no');
    };
    $('mx-sin').addEventListener('click', function () { answer('sin'); });
    $('mx-cos').addEventListener('click', function () { answer('cos'); });
    $('mx-z').addEventListener('click', function () {
      newTask();
      $('mx-f').dispatchEvent(new Event('change', { bubbles: true })); // verdeckt die alte Lösung (reveal.js)
    });
    newTask();
    window.addEventListener('resize', paint);
  }

  // ---------- Rechner: drei Angaben, ganzes Dreieck ----------
  var calc = $('sc-calc');
  if (calc) {
    var out = $('sc-out'), figs = [$('sc-fig1'), $('sc-fig2')];
    var head = function (s) { return '<p class="sc-head">' + s + '</p>'; };
    var solve = function (v) {
      var sides = L3.filter(function (s) { return v[s] != null; }), angs = L3.filter(function (s) { return v[GR[s]] != null; });
      var given = sides.concat(angs.map(function (s) { return GR[s]; }));
      var T, html = '';
      if (sides.length + angs.length !== 3) return { err: t('Bitte genau drei Felder ausfüllen.', 'Please fill in exactly three boxes.') };
      if (sides.some(function (s) { return !(v[s] > 0); })) return { err: t('Längen müssen positiv sein.', 'Lengths must be positive.') };
      if (angs.some(function (s) { return !(v[GR[s]] > 0 && v[GR[s]] < 180); })) return { err: t('Winkel müssen zwischen 0° und 180° liegen.', 'Angles must be between 0° and 180°.') };
      if (!sides.length) return { err: t('Nur mit Winkeln weiß man nicht, wie groß das Dreieck ist. Gib mindestens eine Seite an.', 'With only the angles you cannot tell how big the triangle is. Give at least one side.') };
      if (sides.length === 3) {
        if (v.a + v.b <= v.c || v.a + v.c <= v.b || v.b + v.c <= v.a) return { err: t('Dieses Dreieck gibt es nicht: Zwei Seiten zusammen müssen länger sein als die dritte.', 'This triangle does not exist: two sides together must be longer than the third.') };
        T = fromSides(v.a, v.b, v.c);
        html = head(t('Drei Seiten: Cosinussatz', 'Three sides: cosine rule')) + stepCosAngle('a', T) + stepCosAngle('b', T) + stepSum('c', T);
        return { list: [T], html: html, given: given };
      }
      if (sides.length === 1) {
        var x = angs[0], y = angs[1], z = L3.filter(function (s) { return s !== x && s !== y; })[0], A = {};
        A[x] = v[GR[x]]; A[y] = v[GR[y]]; A[z] = 180 - A[x] - A[y];
        if (!(A[z] > 1e-9)) return { err: t('Dieses Dreieck gibt es nicht: Die zwei Winkel sind zusammen schon 180° oder mehr.', 'This triangle does not exist: the two angles already add up to 180° or more.') };
        var k = sides[0];
        T = fromAngles(A, k, v[k]);
        html = head(t('Zwei Winkel und eine Seite: Sinussatz', 'Two angles and a side: sine rule')) + stepSum(z, T);
        others(k).forEach(function (s) { html += stepSinSide(s, k, T); });
        return { list: [T], html: html, given: given };
      }
      var w = angs[0], W0 = v[GR[w]];
      if (sides.indexOf(w) < 0) {
        T = fromSAS(w, W0, sides[0], v[sides[0]], sides[1], v[sides[1]]);
        html = head(t('Zwei Seiten und der Winkel dazwischen: Cosinussatz', 'Two sides and the angle between them: cosine rule')) + stepCosSide(w, T) + stepCosAngle(sides[0], T) + stepSum(sides[1], T);
        return { list: [T], html: html, given: given };
      }
      var q = sides.filter(function (s) { return s !== w; })[0], r = L3.filter(function (s) { return s !== w && s !== q; })[0];
      var val = v[q] * sin(W0) / v[w];
      if (val > 1 + 1e-9) return { err: t('Dieses Dreieck gibt es nicht: sin ' + GR[q] + ' wäre ' + fmt(val, 4) + ', also größer als 1. Die Seite ' + w + ' ist zu kurz.', 'This triangle does not exist: sin ' + GR[q] + ' would be ' + fmt(val, 4) + ', which is greater than 1. Side ' + w + ' is too short.') };
      var q1 = asin(Math.min(1, val)), list = [];
      [q1, 180 - q1].forEach(function (Q, i) {
        if (i && Math.abs(q1 - 90) < 1e-6) return;
        if (W0 + Q >= 180 - 1e-9) return;
        var B = {};
        B[w] = W0; B[q] = Q; B[r] = 180 - W0 - Q;
        var D3 = fromAngles(B, w, v[w]);
        D3[q] = v[q];
        list.push(D3);
      });
      if (!list.length) return { err: t('Dieses Dreieck gibt es nicht: Gegenüber vom Winkel ' + GR[w] + ' müsste die längste Seite liegen.', 'This triangle does not exist: the longest side would have to be opposite the angle ' + GR[w] + '.') };
      html = head(t('Zwei Seiten und ein Winkel gegenüber: Sinussatz', 'Two sides and an angle opposite one of them: sine rule')) + stepSinAngle(q, w, list[0], q1);
      if (list.length === 2) html += hint(t('Achtung, es gibt <b>zwei Dreiecke</b>, denn auch 180° − ' + deg(q1) + ' = ' + deg(180 - q1) + ' passt.', 'Careful, there are <b>two triangles</b>, because 180° − ' + deg(q1) + ' = ' + deg(180 - q1) + ' works too.'));
      list.forEach(function (D3, i) {
        if (list.length === 2) html += head(t('Dreieck ', 'Triangle ') + (i + 1) + ': ' + W(q) + ' ' + eqDeg(D3.A[q]));
        html += stepSum(r, D3) + stepSinSide(r, w, D3);
      });
      return { list: list, html: html, given: given };
    };
    var run = function () {
      var v = {}, bad = false;
      L3.forEach(function (s) {
        [[s, s], [GR[s], 'w' + s]].forEach(function (x) {
          var str = $('sc-' + x[1]).value.trim();
          if (str === '') return;
          var n = parse(str);
          if (!isFinite(n)) bad = true;
          v[x[0]] = n;
        });
      });
      var R = bad ? { err: t('Bitte nur Zahlen eingeben.', 'Please enter numbers only.') } : solve(v);
      figs.forEach(function (f, i) {
        var T = R.list && R.list[i];
        f.style.display = T ? '' : 'none';
        if (!T) return;
        var o = { side: {}, ang: {}, pts: points(T), maxW: 400 };
        L3.forEach(function (s) { o.side[s] = s + ' ' + eq(T[s]); o.ang[s] = GR[s] + ' ' + eqDeg(T.A[s]); });
        draw(f, o);
      });
      out.innerHTML = R.err ? '<p class="warn">' + R.err + '</p>' : R.html;
    };
    L3.forEach(function (s) { $('sc-' + s).addEventListener('input', run); $('sc-w' + s).addEventListener('input', run); });
    run();
  }
})();
