// Lineare Funktionen, Teil 1 (k und d) und Teil 2 (Nullstelle, Schnittpunkt, Tarife).
// Braucht vektoren.js (window.VEK) für Koordinatensystem und ziehbare Punkte.
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, fmt = V.fmt, par = V.par, parse = V.parse;
  function $(id) { return document.getElementById(id); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function exact(x) { return isInt(x * 100); }
  function eqs(x) { return (exact(x) ? '= ' : '≈ ') + fmt(x); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function op(s) { return ' <span class="op">| ' + s + '</span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  // Bruch z/n gekürzt, wenn beide (nach Erweitern mit 10 oder 100) ganzzahlig sind
  function niceFrac(z, n) {
    for (var m = 1; m <= 100; m *= 10) {
      var a = z * m, b = n * m;
      if (isInt(a) && isInt(b)) {
        a = Math.round(a); b = Math.round(b);
        var g = gcd(a, b); a /= g; b /= g;
        if (b < 0) { a = -a; b = -b; }
        return { a: a, b: b };
      }
    }
    return null;
  }
  // "= 2/3 ≈ 0,67" oder "= 2"
  function divResult(z, n) {
    var x = z / n, f = niceFrac(z, n), s = '';
    if (f && f.b !== 1 && !exact(x)) s = ' = ' + (f.a < 0 ? '−' : '') + fr(Math.abs(f.a), f.b);
    return s + ' <b>' + eqs(x) + '</b>';
  }
  // Term k·x + d als Text, z. B. "0,5x − 3"
  function xt(k) { return k === 1 ? 'x' : k === -1 ? '−x' : fmt(k) + 'x'; }
  function term(k, d) {
    if (k === 0) return fmt(d);
    var s = xt(k);
    if (d > 0) s += ' + ' + fmt(d); else if (d < 0) s += ' − ' + fmt(-d);
    return s;
  }
  function addOp(v) { return v > 0 ? '− ' + fmt(v) : '+ ' + fmt(-v); }   // Umformung, die v wegnimmt
  function addOpX(k) { return k > 0 ? '− ' + xt(k) : '+ ' + xt(-k); }
  // Löst a·x + b = c Schritt für Schritt (a ≠ 0). Liefert Zeilen und x.
  function solve(a, b, c) {
    var out = [];
    var lhs = term(a, b);
    if (b !== 0) {
      out.push(row(lhs + ' = ' + fmt(c) + op(addOp(b))));
      out.push(row(xt(a) + ' = ' + fmt(c - b) + (a !== 1 ? op(': ' + par(a)) : '')));
    } else if (a !== 1) {
      out.push(row(xt(a) + ' = ' + fmt(c) + op(': ' + par(a))));
    }
    var x = (c - b) / a;
    if (a !== 1) out.push(row('x = ' + (a === -1 ? fmt(c - b) + ' : (−1)' : fr(fmt(c - b), fmt(a))) + divResult(c - b, a)));
    else out.push(row('<b>x ' + eqs(x) + '</b>'));
    return { rows: out, x: x };
  }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    if (!n) return function () { return 0; };
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) r.value = v; cb(); });
    return function () { var v = parse(n.value); return isFinite(v) ? v : 0; };
  }
  function lineOn(b, k, d, cls) {
    var o = b.opt; b.line([o.x0, k * o.x0 + d], [o.x1, k * o.x1 + d], cls);
  }
  function label(b, p, s, cls, dx, dy) { b.text(p, s, 'lab ' + (cls || ''), b.top, dx, dy); }
  function onResize(b, f) { window.addEventListener('resize', function () { if (!b.dragging) f(); }); }

  // ---------- Teil 1, Schritt 1: d ----------
  var sd = $('lf-d');
  if (sd) {
    var bd = new V.Board(sd, { x0: -6, x1: 6, y0: -5, y1: 7, maxW: 600, snap: function () { return true; }, onChange: function () {} });
    var getD = knob('ld-d', drawD);
    function drawD() {
      var d = getD(), k = 0.5;
      bd.render();
      lineOn(bd, k, d, 'gl');
      if (d !== 0) bd.line([0, 0], [0, d], 'dseg');
      bd.point([0, d], null, 'pd');
      label(bd, [0, d], '(0 | ' + fmt(d) + ')', 'ld', -46, -14);
      $('ld-out').innerHTML = 'f(x) = ' + term(k, d) + '<br><span class="small">' + (EN ? 'crosses the y-axis at ' : 'schneidet die y-Achse bei ') + '<b class="cd">(0 | ' + fmt(d) + ')</b></span>';
    }
    drawD(); onResize(bd, drawD);
  }

  // ---------- Teil 1, Schritt 2: k ----------
  var sk = $('lf-k');
  if (sk) {
    var bk = new V.Board(sk, { x0: -6, x1: 6, y0: -5, y1: 7, maxW: 600, snap: function () { return true; }, onChange: function () {} });
    var cbTri = $('lk-tri');
    var getK = knob('lk-k', drawK);
    function drawK() {
      var k = getK(), d = 1;
      bk.render();
      lineOn(bk, k, d, 'gl');
      if (cbTri.checked) {
        var x1 = 1, y1 = k * x1 + d;
        bk.line([x1, y1], [x1 + 1, y1], 'tri-h');
        if (k !== 0) bk.line([x1 + 1, y1], [x1 + 1, y1 + k], 'tri-v');
        label(bk, [x1 + 0.5, y1], '1', 'lx', 0, k >= 0 ? 15 : -15);
        if (k !== 0) label(bk, [x1 + 1, y1 + k / 2], fmt(k), 'lk', 24, 0);
        bk.point([x1, y1], null, 'pt0');
      }
      var how = k > 0 ? (EN ? 'goes up' : 'steigt') : k < 0 ? (EN ? 'goes down' : 'fällt') : (EN ? 'is horizontal' : 'ist waagrecht');
      $('lk-out').innerHTML = 'f(x) = ' + term(k, d) + '<br><span class="small">' +
        (EN ? '1 to the right, ' : '1 nach rechts, ') + '<b class="ck">' + fmt(Math.abs(k)) + (k >= 0 ? (EN ? ' up' : ' nach oben') : (EN ? ' down' : ' nach unten')) + '</b>. ' +
        (EN ? 'The line ' : 'Die Gerade ') + how + '.</span>';
    }
    cbTri.addEventListener('change', drawK);
    drawK(); onResize(bk, drawK);
  }

  // ---------- Teil 1, Schritt 3: k aus zwei Punkten ----------
  var sp = $('lf-pq');
  if (sp) {
    var Pp = [-2, -1], Qp = [3, 2], cbS = $('lp-snap');
    var bp = new V.Board(sp, { x0: -6, x1: 6, y0: -5, y1: 7, maxW: 600, snap: function () { return cbS.checked; }, onChange: function () { drawP(); } });
    function drawP() {
      bp.render();
      var dx = Qp[0] - Pp[0], dy = Qp[1] - Pp[1];
      if (dx !== 0) {
        var k = dy / dx, d = Pp[1] - k * Pp[0];
        lineOn(bp, k, d, 'gl');
        var C = [Qp[0], Pp[1]];
        bp.line(Pp, C, 'tri-h');
        if (dy !== 0) bp.line(C, Qp, 'tri-v');
        label(bp, [(Pp[0] + Qp[0]) / 2, Pp[1]], 'Δx = ' + fmt(dx), 'lx', 0, dy >= 0 ? 16 : -16);
        if (dy !== 0) label(bp, [Qp[0], (Pp[1] + Qp[1]) / 2], 'Δy = ' + fmt(dy), 'lk', dx >= 0 ? 44 : -44, 0);
      } else {
        bp.line([Pp[0], -5], [Pp[0], 7], 'gl');
      }
      bp.handle(function () { return Pp; }, function (v) { Pp = v; }, 'hA', 'P');
      bp.handle(function () { return Qp; }, function (v) { Qp = v; }, 'hB', 'Q');
      var a = bp.P(Pp), q = bp.P(Qp);
      el('text', { x: a[0] - 14, y: a[1] + 26, 'class': 'ptl pA' }, bp.top, 'P');
      el('text', { x: q[0] + 12, y: q[1] - 14, 'class': 'ptl pB' }, bp.top, 'Q');
      var out = row('P = (' + Pp.map(fmt).join(' | ') + '), &nbsp;Q = (' + Qp.map(fmt).join(' | ') + ')');
      if (dx === 0) {
        out += row(EN ? 'Δx = 0: the line is vertical. That is not a function, so there is no k.' : 'Δx = 0: Die Gerade ist senkrecht. Das ist keine Funktion, es gibt kein k.');
      } else {
        out += row('k = ' + fr(fmt(Qp[1]) + ' − ' + par(Pp[1]), fmt(Qp[0]) + ' − ' + par(Pp[0])) + ' = ' + fr(fmt(dy), fmt(dx)) + divResult(dy, dx));
      }
      $('lp-out').innerHTML = out;
    }
    cbS.addEventListener('change', function () {
      if (cbS.checked) { Pp = Pp.map(Math.round); Qp = Qp.map(Math.round); }
      drawP();
    });
    drawP(); onResize(bp, drawP);
  }

  // ---------- Teil 1: Rechner ----------
  var c1 = $('lf-calc');
  if (c1) {
    var mode = $('lc-mode'), out1 = $('lc-out');
    var rows = { P: $('lc-row-P'), Q: $('lc-row-Q'), k: $('lc-row-k'), d: $('lc-row-d'), x: $('lc-row-x') };
    function val(id) { return parse($(id).value); }
    function layout1() {
      var m = mode.value;
      rows.P.hidden = m === 'fx'; rows.Q.hidden = m !== 'pq';
      rows.k.hidden = m === 'pq'; rows.d.hidden = m !== 'fx'; rows.x.hidden = m !== 'fx';
    }
    function dSteps(k, P) {
      // y1 = k·x1 + d  =>  d = y1 − k·x1
      var kx = k * P[0];
      return [
        row(fmt(P[1]) + ' = ' + fmt(k) + ' · ' + par(P[0]) + ' + d'),
        row(fmt(P[1]) + ' = ' + fmt(kx) + ' + d' + op(addOp(kx))),
        row('d = ' + fmt(P[1]) + ' − ' + par(kx) + ' <b>' + eqs(P[1] - kx) + '</b>')
      ].join('');
    }
    function run1() {
      var m = mode.value, h = '';
      var bad = function (t) { out1.innerHTML = '<p class="warn">' + (t || (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.')) + '</p>'; };
      if (m === 'fx') {
        var k = val('lc-k'), d = val('lc-d'), x = val('lc-x');
        if (![k, d, x].every(isFinite)) return bad();
        var y = k * x + d;
        h = row('f(x) = ' + term(k, d)) + row('f(' + fmt(x) + ') = ' + fmt(k) + ' · ' + par(x) + (d >= 0 ? ' + ' + fmt(d) : ' − ' + fmt(-d))) +
          row('= ' + fmt(k * x) + (d >= 0 ? ' + ' + fmt(d) : ' − ' + fmt(-d)) + ' <b>' + eqs(y) + '</b>');
        out1.innerHTML = h; return;
      }
      var P = [val('lc-P0'), val('lc-P1')];
      var kk;
      if (m === 'pq') {
        var Q = [val('lc-Q0'), val('lc-Q1')];
        if (!P.concat(Q).every(isFinite)) return bad();
        var dx = Q[0] - P[0], dy = Q[1] - P[1];
        if (dx === 0) return bad(EN ? 'P and Q have the same x: the line is vertical, that is not a linear function.' : 'P und Q haben dasselbe x: Die Gerade ist senkrecht, das ist keine lineare Funktion.');
        kk = dy / dx;
        h += row('<b>1.</b> k = ' + fr(fmt(Q[1]) + ' − ' + par(P[1]), fmt(Q[0]) + ' − ' + par(P[0])) + ' = ' + fr(fmt(dy), fmt(dx)) + divResult(dy, dx));
      } else {
        kk = val('lc-k');
        if (!P.concat([kk]).every(isFinite)) return bad();
        h += row('<b>1.</b> k = ' + fmt(kk));
      }
      var kr = exact(kk) ? kk : Math.round(kk * 100) / 100;
      var dd = P[1] - kk * P[0];
      h += row('<b>2.</b> ' + (EN ? 'Put in P:' : 'P einsetzen:')) + dSteps(kk, P);
      h += row('<b>3.</b> <b>f(x) ' + (exact(kk) && exact(dd) ? '=' : '≈') + ' ' + term(kr, Math.round(dd * 100) / 100) + '</b>');
      out1.innerHTML = h;
    }
    mode.addEventListener('change', function () { layout1(); run1(); });
    c1.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run1); });
    layout1(); run1();
  }

  // ---------- Teil 2, Schritt 1: Nullstelle ----------
  function zeroRows(k, d) {
    var h = row('f(x) = 0') + row(term(k, d) + ' = 0');
    if (k === 0) {
      h += row(d === 0 ? (EN ? 'f(x) = 0 for every x: the line is the x-axis itself.' : 'f(x) = 0 für jedes x: Die Gerade ist die x-Achse selbst.')
        : (EN ? 'k = 0 and d ≠ 0: the line is horizontal and never meets the x-axis. No zero.' : 'k = 0 und d ≠ 0: Die Gerade ist waagrecht und trifft die x-Achse nie. Keine Nullstelle.'));
      return { html: h, x: null };
    }
    var s = solve(k, d, 0);
    h = row('f(x) = 0') + s.rows.join('');
    h += row('<b>N = (' + (exact(s.x) ? '' : '≈ ') + fmt(s.x) + ' | 0)</b>');
    return { html: h, x: s.x };
  }
  var sn = $('lf-n');
  if (sn) {
    var bn = new V.Board(sn, { x0: -6, x1: 6, y0: -5, y1: 7, maxW: 600, snap: function () { return true; }, onChange: function () {} });
    var gk, gd;
    var drawN = function () {
      var k = gk(), d = gd();
      bn.render();
      lineOn(bn, k, d, 'gl');
      bn.point([0, d], null, 'pt0');
      if (k !== 0) {
        var x = -d / k;
        if (x >= -6 && x <= 6) { bn.point([x, 0], null, 'pN'); label(bn, [x, 0], 'N', 'lN', k > 0 ? -14 : 14, -16); }
      }
      $('ln-fx').innerHTML = 'f(x) = ' + term(k, d);
      $('ln-out').innerHTML = zeroRows(k, d).html;
    };
    gk = knob('ln-k', function () { drawN(); }); gd = knob('ln-d', function () { drawN(); });
    drawN(); onResize(bn, drawN);
  }

  // ---------- Teil 2, Schritt 2: Schnittpunkt ----------
  function cutRows(k1, d1, k2, d2) {
    var h = row('f(x) = g(x)');
    h += row(term(k1, d1) + ' = ' + term(k2, d2) + (k2 !== 0 ? op(addOpX(k2)) : ''));
    var a = k1 - k2;
    if (a === 0 || Math.abs(a) < 1e-12) {
      h += row(fmt(d1) + ' = ' + fmt(d2));
      h += row(d1 === d2 ? (EN ? 'Always true: both lines are the same line. Every point is shared.' : 'Immer wahr: Beide Geraden sind gleich. Alle Punkte sind gemeinsam.')
        : (EN ? 'Never true: the lines are parallel (same k). No intersection.' : 'Nie wahr: Die Geraden sind parallel (gleiches k). Kein Schnittpunkt.'));
      return { html: h, x: null };
    }
    var s = solve(a, d1, d2);
    h += s.rows.join('');
    var x = s.x, y = k1 * x + d1, xs = fmt(x);
    h += row('y = f(' + xs + ') = ' + fmt(k1) + ' · ' + par(Math.round(x * 100) / 100) + (d1 >= 0 ? ' + ' + fmt(d1) : ' − ' + fmt(-d1)) + ' ' + eqs(y));
    h += row('<b>S ' + (exact(x) && exact(y) ? '=' : '≈') + ' (' + fmt(x) + ' | ' + fmt(y) + ')</b>');
    return { html: h, x: x, y: y };
  }
  var ss = $('lf-s');
  if (ss) {
    var bs = new V.Board(ss, { x0: -6, x1: 6, y0: -5, y1: 7, maxW: 600, snap: function () { return true; }, onChange: function () {} });
    var g1k, g1d, g2k, g2d;
    var drawS = function () {
      var k1 = g1k(), d1 = g1d(), k2 = g2k(), d2 = g2d();
      bs.render();
      lineOn(bs, k1, d1, 'gl');
      lineOn(bs, k2, d2, 'gl2');
      label(bs, [-5.4, k1 * -5.4 + d1], 'f', 'lf', 0, -14);
      label(bs, [5.4, k2 * 5.4 + d2], 'g', 'lg', 0, -14);
      var r = cutRows(k1, d1, k2, d2);
      if (r.x != null && r.x >= -6 && r.x <= 6 && r.y >= -5 && r.y <= 7) { bs.point([r.x, r.y], null, 'pN'); label(bs, [r.x, r.y], 'S', 'lN', 16, 18); }
      $('ls-fx').innerHTML = '<span class="cf">f(x) = ' + term(k1, d1) + '</span> &nbsp; <span class="cg">g(x) = ' + term(k2, d2) + '</span>';
      $('ls-out').innerHTML = r.html;
    };
    var ds = function () { drawS(); };
    g1k = knob('ls-k1', ds); g1d = knob('ls-d1', ds); g2k = knob('ls-k2', ds); g2d = knob('ls-d2', ds);
    drawS(); onResize(bs, drawS);
  }

  // ---------- Teil 2, Schritt 3: Tarife ----------
  var tt = $('lt-out');
  if (tt) {
    var runT = function () {
      var dA = parse($('lt-dA').value), kA = parse($('lt-kA').value), dB = parse($('lt-dB').value), kB = parse($('lt-kB').value);
      if (![dA, kA, dB, kB].every(isFinite)) { tt.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; return; }
      var u = 'min';
      var h = row('<b>1.</b> ' + (EN ? 'Set up the functions (x = minutes, cost in €):' : 'Funktionen aufstellen (x = Minuten, Kosten in €):')) +
        row('A(x) = ' + term(kA, dA)) + row('B(x) = ' + term(kB, dB)) +
        row('<b>2.</b> ' + (EN ? 'Set them equal:' : 'Gleichsetzen:'));
      var r = cutRows(kA, dA, kB, dB);
      h += r.html.replace('f(x) = g(x)', 'A(x) = B(x)').replace(/S (=|≈) \(/, 'S $1 (').replace('y = f(', 'y = A(');
      if (r.x == null) {
        h += row('<b>3.</b> ' + (kA === kB && dA === dB ? (EN ? 'Both tariffs always cost the same.' : 'Beide Tarife kosten immer gleich viel.')
          : (EN ? 'The tariff with the lower base fee is always cheaper.' : 'Der Tarif mit der niedrigeren Grundgebühr ist immer günstiger.')));
      } else if (r.x <= 0) {
        var cheap = kA < kB ? 'A' : 'B';
        h += row('<b>3.</b> ' + (EN ? 'The lines cross at x ≤ 0, so for every positive number of minutes tariff ' + cheap + ' is cheaper.' : 'Die Geraden schneiden sich bei x ≤ 0. Für jede Minutenzahl ist Tarif ' + cheap + ' günstiger.'));
      } else {
        var low = dA < dB ? 'A' : 'B', high = low === 'A' ? 'B' : 'A';
        h += row('<b>3.</b> ' + (EN ? 'Answer: at ' + fmt(r.x) + ' ' + u + ' both cost ' + fmt(r.y) + ' €. Below that tariff ' + low + ' is cheaper, above it tariff ' + high + '.'
          : 'Antwort: Bei ' + fmt(r.x) + ' ' + u + ' kosten beide ' + fmt(r.y) + ' €. Darunter ist Tarif ' + low + ' günstiger, darüber Tarif ' + high + '.'));
      }
      tt.innerHTML = h;
    };
    ['lt-dA', 'lt-kA', 'lt-dB', 'lt-kB'].forEach(function (id) { $(id).addEventListener('input', runT); });
    runT();
  }

  // ---------- Teil 2: Rechner ----------
  var c2 = $('ln-calc');
  if (c2) {
    var m2 = $('nc-mode'), o2 = $('nc-out');
    var run2 = function () {
      $('nc-row-g').hidden = m2.value !== 'schnitt';
      var k1 = parse($('nc-k1').value), d1 = parse($('nc-d1').value), k2 = parse($('nc-k2').value), d2 = parse($('nc-d2').value);
      var need = m2.value === 'schnitt' ? [k1, d1, k2, d2] : [k1, d1];
      if (!need.every(isFinite)) { o2.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all values.' : 'Bitte alle Werte ausfüllen.') + '</p>'; return; }
      o2.innerHTML = m2.value === 'schnitt' ? cutRows(k1, d1, k2, d2).html : zeroRows(k1, d1).html;
    };
    m2.addEventListener('change', run2);
    c2.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run2); });
    run2();
  }
})();
