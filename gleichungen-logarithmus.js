// Serie "Gleichungen", Teil 7: Exponential- und Logarithmusgleichungen (DE und EN).
// Braucht terme.js und gleichungen.js (Rechenzeilen und Übungen).
//
// data-exp="k,b,m,n,d,e"  löst k·b^(m·x + n) + d = e
// data-log="k,b,m,n,d,e"  löst k·log_b(m·x + n) + d = e   (b = "e" für ln, 10 für lg)
(function () {
  var X = window.TERM, G = window.GLEICH, $ = X.$, sp = X.sp, row = X.row, ri = X.ri, pick = X.pick, EN = X.EN, M = X.M;
  var fmt = G.fmt, DIV = G.DIV, x_ = G.xs(), nz = G.nz;
  var T = EN ? {
    num: 'Please fill in every field with a number.', base: 'The base must be greater than 0 and not 1.', zero: 'The numbers in front of the power (or log) and in front of x must not be 0.', big: 'Please use smaller numbers.',
    neg: 'A power of a positive number is always positive. There is no solution.', same: 'Same base on both sides:', compare: 'Same base, so the exponents must be equal:',
    ln: 'Take the ln on both sides:', rule: 'The exponent comes down to the front:', arg: 'The number inside the log must be positive: ', def: 'Rewrite as a power:', none: 'No solution', result: 'Solution', check: 'Check', approx: 'rounded', left: 'left', right: 'right', isolP: 'Get the power on its own:', isolL: 'Get the logarithm on its own:'
  } : {
    num: 'Bitte in jedes Feld eine Zahl eintragen.', base: 'Die Basis muss größer als 0 und darf nicht 1 sein.', zero: 'Die Zahl vor der Potenz (vor dem Log) und die Zahl vor dem x dürfen nicht 0 sein.', big: 'Bitte kleinere Zahlen verwenden.',
    neg: 'Eine Potenz mit positiver Basis ist immer positiv. Es gibt keine Lösung.', same: 'Gleiche Basis auf beiden Seiten:', compare: 'Gleiche Basis, also müssen die Hochzahlen gleich sein:',
    ln: 'Auf beiden Seiten ln anwenden:', rule: 'Die Hochzahl kommt nach vorne:', arg: 'Im Logarithmus muss etwas Positives stehen: ', def: 'Als Potenz schreiben:', none: 'Keine Lösung', result: 'Lösung', check: 'Probe', approx: 'gerundet', left: 'links', right: 'rechts', isolP: 'Potenz allein auf eine Seite:', isolL: 'Logarithmus allein auf eine Seite:'
  };
  function near(a, b) { return Math.abs(a - b) < 1e-9 * (1 + Math.abs(a)); }
  function exact(n) { return near(n, Math.round(n * 1e4) / 1e4); }
  function is(n) { return (exact(n) ? '' : '≈ ') + fmt(n); }
  function par(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
  function plus(n) { return n ? (n < 0 ? ' ' + M + ' ' : ' + ') + fmt(Math.abs(n)) : ''; }
  // m·x + n; mit v wird x durch die Zahl v ersetzt
  function lin(m, n, v) {
    var f = m === 1 ? '' : m === -1 ? M : fmt(m);
    if (v == null) return f + x_ + plus(n);
    return (f && f !== M ? f + '·' : f) + (f && v.charAt(0) === M ? '(' + v + ')' : v) + plus(n);
  }
  function base(b) { return b === Math.E ? 'e' : fmt(b); }
  function logName(b) { return b === Math.E ? 'ln' : b === 10 ? 'lg' : 'log<sub>' + fmt(b) + '</sub>'; }
  function front(k, s) { return (k === 1 ? '' : k === -1 ? M : fmt(k) + '·') + s; }
  function sup(s) { return '<sup>' + s + '</sup>'; }
  function warn(s) { return { err: s, html: '<p class="warn">' + s + '</p>' }; }
  function valid(p) {
    if (!p.every(isFinite)) return T.num;
    if (p[1] <= 0 || p[1] === 1) return T.base;
    if (!p[0] || !p[2]) return T.zero;
    if (p.some(function (v) { return Math.abs(v) > 1e6; })) return T.big;
  }
  function finish(st, xv, left, e) {
    if (xv == null) return { x: null, html: st.html() + row('<b>' + T.none + ': <span class="m">L = { }</span></b>', 'res') };
    var ok = exact(xv), v = is(xv);
    return { x: xv, html: st.html() + row(T.check + ': <span class="m">' + T.left + ': ' + left(fmt(xv)) + (ok ? ' = ' : ' ≈ ') + fmt(e, ok ? 4 : 2) + '</span><span class="gap2"></span><span class="m">' + T.right + ': ' + fmt(e) + ' ' + sp('p2', '✓') + '</span>' + (ok ? '' : ' (' + T.approx + ')'), 'probe') +
      row('<b>' + T.result + ': ' + sp('p2', '<span class="m">' + x_ + ' ' + (ok ? '= ' : '') + v + '</span>') + '</b>', 'res') };
  }
  // m·x + n = r fertig auflösen; h = Schreibweise der rechten Seite, falls nicht ganzzahlig
  function linear(st, m, n, r, h) {
    var approx = !exact(r);
    function R(v) { return (approx && exact(v) ? '≈ ' : '') + is(v); }
    if (h) { st.eq(lin(m, n), h + (h === fmt(r) ? '' : approx ? ' ≈ ' + fmt(r) : ' = ' + fmt(r))); } else st.eq(lin(m, n), R(r));
    if (n) { st.op((n < 0 ? '+ ' : M + ' ') + fmt(Math.abs(n))); r -= n; st.eq(lin(m, 0), R(r)); }
    if (m !== 1) { st.op(DIV + ' ' + par(m)); r /= m; st.eq(x_, R(r)); }
    return r;
  }
  // b^j = r mit ganzer Hochzahl j?
  function power(b, r) { var j = Math.log(r) / Math.log(b), k = Math.round(j); return Math.abs(k) <= 30 && near(Math.pow(b, k), r) ? k : null; }

  function solveExp(p) {
    var bad = valid(p);
    if (bad) return warn(bad);
    var k = p[0], b = p[1], m = p[2], n = p[3], d = p[4], e = p[5], st = new G.Steps(), pw = base(b) + sup(lin(m, n)), r = e;
    st.eq(front(k, pw) + plus(d), fmt(e));
    if (d) { st.op((d < 0 ? '+ ' : M + ' ') + fmt(Math.abs(d))); r -= d; st.eq(front(k, pw), is(r), T.isolP); }
    if (k !== 1) { st.op(DIV + ' ' + par(k)); r /= k; st.eq(pw, is(r), d ? '' : T.isolP); }
    if (r <= 1e-12) { st.say(T.neg); return finish(st, null); }
    var j = power(b, r), xv;
    if (j !== null) {
      st.eq(pw, base(b) + sup(fmt(j)), T.same);
      st.say(T.compare);
      xv = linear(st, m, n, j);
    } else {
      st.op('ln');
      st.eq('ln(' + pw + ')', 'ln(' + fmt(r) + ')', T.ln);
      if (b === Math.E) xv = linear(st, m, n, Math.log(r), 'ln(' + fmt(r) + ')');
      else {
        var lb = 'ln(' + fmt(b) + ')';
        st.eq((n ? '(' + lin(m, n) + ')' : lin(m, n)) + '·' + lb, 'ln(' + fmt(r) + ')', T.rule).op(DIV + ' ' + lb);
        xv = linear(st, m, n, Math.log(r) / Math.log(b), G.fr('ln(' + fmt(r) + ')', lb));
      }
    }
    return finish(st, xv, function (v) { return front(k, base(b) + sup(lin(m, n, v))) + plus(d); }, e);
  }
  function solveLog(p) {
    var bad = valid(p);
    if (bad) return warn(bad);
    var k = p[0], b = p[1], m = p[2], n = p[3], d = p[4], e = p[5], st = new G.Steps(), lg = logName(b) + '(' + lin(m, n) + ')', r = e;
    st.eq(front(k, lg) + plus(d), fmt(e));
    st.say(T.arg + '<span class="m">' + lin(m, n) + ' &gt; 0</span>');
    if (d) { st.op((d < 0 ? '+ ' : M + ' ') + fmt(Math.abs(d))); r -= d; st.eq(front(k, lg), is(r), T.isolL); }
    if (k !== 1) { st.op(DIV + ' ' + par(k)); r /= k; st.eq(lg, is(r), d ? '' : T.isolL); }
    var v = Math.pow(b, r);
    if (!isFinite(v) || v > 1e9 || v < 1e-6) return warn(T.big);
    st.say(T.def);
    var xv = linear(st, m, n, v, base(b) + sup(fmt(r)));
    return finish(st, xv, function (w) { return front(k, logName(b) + '(' + lin(m, n, w) + ')') + plus(d); }, e);
  }
  function show(p, log) {
    var inner = lin(p[2], p[3]);
    return '<span class="m">' + front(p[0], log ? logName(p[1]) + '(' + inner + ')' : base(p[1]) + sup(inner)) + plus(p[4]) + ' = ' + fmt(p[5]) + '</span>';
  }
  function read(s) { return s.split(',').map(function (v) { return v.trim() === 'e' ? Math.E : v.trim() === '' ? NaN : parseFloat(v); }); }

  document.querySelectorAll('[data-exp]').forEach(function (b) { b.innerHTML = solveExp(read(b.getAttribute('data-exp'))).html; });
  document.querySelectorAll('[data-log]').forEach(function (b) { b.innerHTML = solveLog(read(b.getAttribute('data-log'))).html; });

  // ---------- Rechner ----------
  (function calc() {
    var out = $('lc-out');
    if (!out) return;
    var log = false, ids = ['k', 'b', 'm', 'n', 'd', 'e'];
    var start = [['3', '2', '1', '1', '4', '52'], ['2', '10', '1', EN ? '-3' : '−3', '0', '4']];
    function run() {
      var p = ids.map(function (i) {
        var s = $('lc-' + i).value.replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.');
        return i === 'b' && /^e$/i.test(s) ? Math.E : /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
      });
      out.innerHTML = (log ? solveLog : solveExp)(p).html;
    }
    ids.forEach(function (i) { $('lc-' + i).addEventListener('input', run); });
    G.segment('lc-seg', function (i) {
      log = i === 1;
      document.querySelector('.en-form').classList.toggle('is-log', log);
      document.querySelectorAll('[data-only]').forEach(function (e) { e.hidden = e.getAttribute('data-only') !== (log ? 'log' : 'exp'); });
      ids.forEach(function (id, j) { $('lc-' + id).value = start[i][j]; });
      run();
    });
    run();
  })();

  // ---------- Übungen ----------
  function wrap(kind, p) { return { log: kind === 'log', p: p }; }
  G.practice([
    function () { // gleiche Basis
      var b = pick([2, 2, 3, 3, 4, 5, 10]), j = ri(b < 4 ? 2 : 1, b === 2 ? 7 : b === 3 ? 4 : 3), m = pick([1, 1, 2]), x = nz(-3, 5), k = Math.random() < 0.3 ? ri(2, 5) : 1;
      return wrap('exp', [k, b, m, j - m * x, 0, k * Math.pow(b, j)]);
    },
    function () { // mit ln
      for (;;) {
        var b = pick([2, 3, 5, 7, 10, Math.E, 1.5, 1.05]), k = pick([1, 1, 2, 3, 5]), m = b < 1.2 ? 1 : pick([1, 1, 2, -1]), n = b < 1.2 ? 0 : ri(-3, 3), d = Math.random() < 0.5 ? 0 : nz(-9, 9), r = ri(2, 60);
        if (b < 1.2) r = pick([1.5, 2, 3]);
        if (power(b, r) === null) return wrap('exp', [k, b, m, n, d, Math.round((k * r + d) * 10) / 10]);
      }
    },
    function () { // Logarithmusgleichungen
      var b = pick([2, 2, 3, 5, 10, 10, Math.E]), j = b === 2 ? ri(1, 6) : b === 10 ? ri(1, 3) : b === Math.E ? ri(1, 3) : ri(1, 3), m = pick([1, 1, 2, 3]), x = ri(-3, 9), k = pick([1, 1, 2, 3]), d = Math.random() < 0.5 ? 0 : nz(-5, 5);
      return wrap('log', [k, b, m, b === Math.E ? nz(-5, 5) : Math.pow(b, j) - m * x, d, k * j + d]);
    }
  ], function (t) { return { q: show(t.p, t.log), html: (t.log ? solveLog : solveExp)(t.p).html }; });

  window.GLEICH.solveExp = solveExp; window.GLEICH.solveLog = solveLog;
})();
