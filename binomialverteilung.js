// Lern-Tool Binomialverteilung mit Urnenmodell (DE und EN).
// Farben: Treffer orange (n1), Niete blau (n0), Erwartungswert grün (n2), Anzahl der Wege violett (n3), Rot nur für Formeln und Fehler.
// Durchgehendes Beispiel: Urne mit 10 Kugeln, 3 davon orange, p = 0,3, Ziehen mit Zurücklegen.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var PC = EN ? '%' : '\u00a0%'; // Prozentzeichen, im Deutschen mit geschütztem Leerzeichen
  function $(id) { return document.getElementById(id); }
  function tr(de, en) { return EN ? en : de; }
  // Zahl mit höchstens d Nachkommastellen, Komma im Deutschen, echtes Minus
  function num(x, d) {
    var p = Math.pow(10, d == null ? 2 : d), r = Math.round((x + (x < 0 ? -1e-12 : 1e-12)) * p) / p;
    var s = String(Math.abs(r));
    if (!EN) s = s.replace('.', ',');
    return (r < 0 ? '−' : '') + s;
  }
  function exact(x, d) { var p = Math.pow(10, d); return Math.abs(x * p - Math.round(x * p)) < 1e-7; }
  // "= 0,3" oder "≈ 0,1667", je nachdem, ob gerundet wurde
  function eq(x, d) { d = d == null ? 4 : d; return (exact(x, d) ? '= ' : '≈ ') + num(x, d); }
  // Wahrscheinlichkeit in Prozent; ganz kleine und fast sichere Werte nicht auf 0 % oder 100 % runden
  function pct(x) {
    if (x > 0 && x < 0.00005) return '< ' + num(0.01) + PC;
    if (x < 1 - 1e-12 && x > 0.99995) return '> ' + num(99.99) + PC;
    return num(x * 100) + PC;
  }
  function epct(x) { var s = pct(x); return /^[<>]/.test(s) ? s : (exact(x, 4) ? '= ' : '≈ ') + s; }
  function text(x, y, s, cls, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"/>';
  }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function press(list, i) { list.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { if (n.value !== '' && isFinite(+n.value)) { r.value = n.value; cb(); } });
    n.addEventListener('change', function () { n.value = r.value; cb(); });
    return function () { return +r.value; };
  }
  function o(s) { return '<b class="n1">' + s + '</b>'; }
  function b(s) { return '<b class="n0">' + s + '</b>'; }
  function v(s) { return '<b class="n3">' + s + '</b>'; }
  function over(n, k) { return '<span class="cv nk"><span>' + n + '</span><span>' + k + '</span></span>'; }
  function frac(a, c) { return '<span class="fr"><span>' + a + '</span><span>' + c + '</span></span>'; }
  function sup(s) { return '<sup>' + s + '</sup>'; }
  var HIT = tr('Treffer', 'success'), MISS = tr('Niete', 'failure');

  // ---------- Rechnen ----------
  var LF = [0];
  function lnFact(n) { for (var i = LF.length; i <= n; i++) LF[i] = LF[i - 1] + Math.log(i); return LF[n]; }
  function choose(n, k) { var r = 1; k = Math.min(k, n - k); for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r < 9e15 ? Math.round(r) : r; }
  function pmf(n, p, k) {
    if (k < 0 || k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    if (n <= 50) return choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    return Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  function between(n, p, from, to) { var s = 0; for (var k = Math.max(0, from); k <= Math.min(n, to); k++) s += pmf(n, p, k); return Math.min(1, s); }
  function sci(x) {
    if (x < 1e12) return '= ' + String(x).replace(/\B(?=(\d{3})+$)/g, EN ? ',' : ' ');
    var e = Math.floor(Math.log(x) / Math.LN10 + 1e-12);
    return '≈ ' + num(x / Math.pow(10, e)) + ' · 10' + sup(e);
  }
  function rnd(a, c) { return a + Math.floor(Math.random() * (c - a + 1)); }

  // ---------- Bausteine für Grafiken ----------
  function ball(x, y, r, hit, cls, label) {
    return '<g class="kugel ' + (hit ? 'n1' : 'n0') + ' ' + (cls || '') + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>' + (label ? text(x, y + r * .36, label, 'kl') : '') + '</g>';
  }
  // Urne mit N Kugeln, isHit(i) sagt, ob Kugel i orange ist, gone(i), ob sie fehlt. Kugeln liegen von unten nach oben.
  function urn(x, y, w, h, N, isHit, gone, pick) {
    var r = Math.min(24, Math.sqrt(w * h * .62 / N) / 2), cols = Math.max(1, Math.floor((w - 16) / (2 * r + 3)));
    while (Math.ceil(N / cols) * (2 * r + 3) > h - 26) { r -= .5; cols = Math.floor((w - 16) / (2 * r + 3)); }
    var s = '<path class="urne" d="M' + (x + 14) + ' ' + y + 'V' + (y + 16) + 'Q' + x + ' ' + (y + 24) + ' ' + x + ' ' + (y + 42) + 'V' + (y + h - 22) + 'Q' + x + ' ' + (y + h) + ' ' + (x + 22) + ' ' + (y + h) + 'H' + (x + w - 22) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w) + ' ' + (y + h - 22) + 'V' + (y + 42) + 'Q' + (x + w) + ' ' + (y + 24) + ' ' + (x + w - 14) + ' ' + (y + 16) + 'V' + y + '"/>';
    for (var i = 0; i < N; i++) {
      var ro = Math.floor(i / cols), inRow = Math.min(cols, N - ro * cols), c = i % cols;
      s += ball(x + w / 2 + (c - (inRow - 1) / 2) * (2 * r + 3), y + h - 8 - r - ro * (2 * r + 3), r, isHit(i), (gone && gone(i) ? 'weg' : '') + (pick === i ? ' zug' : ''));
    }
    return s;
  }
  // Orange Kugeln gut verteilt statt nebeneinander (7 ist zu allen verwendeten Anzahlen teilerfremd)
  function spread(N, K) { return function (i) { return i * 7 % N < K; }; }
  // Klammer unter/über einem Bereich
  function brace(x1, x2, y, t, cls, up) {
    var d = up ? 9 : -9;
    return '<g class="brace ' + cls + '"><path d="M' + x1 + ' ' + (y + d) + 'V' + y + 'H' + x2 + 'V' + (y + d) + '"/>' + text((x1 + x2) / 2, up ? y - 10 : y + 24, t, 'bt') + '</g>';
  }
  // Säulendiagramm der Verteilung. o.on(k): hervorheben, o.vals: Werte statt der berechneten, o.mark: berechnete Werte als Striche, o.top: Zusatzhöhe
  var W = 480, X0 = 46, BASE = 232;
  function chart(n, p, o) {
    var th = [], k, max = 0, s = '';
    for (k = 0; k <= n; k++) { th.push(pmf(n, p, k)); max = Math.max(max, th[k], o.vals ? o.vals[k] : 0); }
    var step = max > .6 ? .2 : max > .3 ? .1 : max > .12 ? .05 : .02, room = 170, u = room / Math.max(max, step), bw = (W - X0 - 6) / (n + 1), w = Math.min(46, bw * .78);
    for (k = 0; k * step <= max + 1e-9; k++) s += line(X0, BASE - k * step * u, W - 4, BASE - k * step * u, k ? 'gl' : 'ax') + text(X0 - 6, BASE - k * step * u + 5, num(k * step * 100) + PC, 'tick y', 'end');
    var every = n <= 12 ? 1 : n <= 20 ? 2 : n <= 60 ? 5 : n <= 120 ? 10 : Math.ceil(n / 100) * 10;
    for (k = 0; k <= n; k++) {
      var x = X0 + (k + .5) * bw, y = o.vals ? o.vals[k] : th[k], hot = o.on && o.on(k);
      s += '<g class="saeule n1 ' + (hot ? 'on' : o.on ? 'aus' : '') + '" data-i="' + k + '"><rect class="hit" x="' + (x - bw / 2) + '" y="20" width="' + bw + '" height="' + (BASE + 8) + '"/>' +
        '<rect x="' + (x - w / 2) + '" y="' + (BASE - y * u) + '" width="' + w + '" height="' + y * u + '" rx="' + Math.min(4, w / 4) + '"/>' +
        (k % every === 0 ? text(x, BASE + 23, k, 'cat') : '') + (o.lab && o.lab(k) ? text(Math.max(70, Math.min(W - 34, x)), BASE - Math.max(y, o.mark ? th[k] : 0) * u - 9, num(y * 100, 1) + PC, 'val') : '') + '</g>';
      if (o.mark) s += line(x - w / 2 - 3, BASE - th[k] * u, x + w / 2 + 3, BASE - th[k] * u, 'soll');
    }
    return s + text((X0 + W) / 2, BASE + 48, tr('k = Anzahl der Treffer', 'k = number of successes'), 'cap');
  }
  function chartX(n, k) { return X0 + (k + .5) * (W - X0 - 6) / (n + 1); }

  // Rechenweg der Formel mit eingesetzten Zahlen; P und Q sind Texte für p und 1 − p
  function formula(n, k, P, Q) { return over(n, k) + ' · ' + o(P + sup(k)) + ' · ' + b(Q + sup(n - k)); }

  // ---------- Einleitung ----------
  (function intro() {
    var s = urn(6, 10, 150, 172, 10, spread(10, 3)), hits = [0, 1, 0, 0, 1];
    s += text(252, 40, tr('5-mal ziehen', 'draw 5 times'), 'cap') + hits.map(function (h, i) { return ball(188 + i * 33, 78, 14, h); }).join('') + text(252, 132, tr('2 Treffer', '2 successes'), 'lab n1') + text(252, 160, 'P(X = 2) = ?', 'lab');
    $('bv-intro').innerHTML = s;
  })();

  // ---------- Schritt 1: Urne, Treffer und Niete ----------
  (function step1() {
    var svg = $('bv1-fig'), K = knob('bv1-k', function () { pick = -1; draw(); }), pick = -1;
    svg.setAttribute('viewBox', '0 0 480 240');
    function draw() {
      var k = K(), is = spread(10, k), hit = pick >= 0 && is(pick);
      svg.innerHTML = urn(20, 14, 230, 214, 10, is, null, pick) + (pick < 0
        ? text(365, 128, tr('Zieh eine Kugel!', 'Draw a ball!'), 'cap')
        : text(365, 52, tr('Gezogen:', 'You drew:'), 'cap') + ball(365, 112, 36, hit) + text(365, 184, hit ? tr('Treffer!', 'Success!') : MISS, 'lab ' + (hit ? 'n1' : 'n0')));
      $('bv1-out').innerHTML = row(tr('Treffer', 'Success') + ': p = ' + frac(k, 10) + ' = ' + o(num(k / 10))) +
        row(tr('Niete', 'Failure') + ': 1 − p = 1 − ' + num(k / 10) + ' = ' + b(num(1 - k / 10)));
    }
    $('bv1-go').addEventListener('click', function () { pick = rnd(0, 9); draw(); });
    draw();
  })();

  // ---------- Schritt 2: mit oder ohne Zurücklegen ----------
  (function step2() {
    var svg = $('bv2-fig'), seg = all('#bv2-seg button'), btn = $('bv2-go'), back = true, drawn = [], is = spread(10, 3), MAX = 5;
    svg.setAttribute('viewBox', '0 0 480 260');
    function state(m) { // Kugeln in der Urne vor dem Zug m + 1
      if (back) return [3, 10];
      return [3 - drawn.slice(0, m).filter(is).length, 10 - m];
    }
    function draw() {
      press(seg, back ? 0 : 1);
      var s = urn(6, 14, 180, 214, 10, is, function (i) { return !back && drawn.indexOf(i) >= 0; }, back && drawn.length ? drawn[drawn.length - 1] : -1);
      s += text(348, 24, tr('P(orange) bei jedem Zug', 'P(orange) in each draw'), 'cap');
      for (var m = 0; m < MAX; m++) {
        var y = 58 + m * 41, now = m === drawn.length, st = state(m);
        if (m > drawn.length) break;
        s += text(222, y + 6, (m + 1) + '.', 'cap', 'start') + (now ? '<circle class="leerk" cx="268" cy="' + y + '" r="15"/>' + text(268, y + 6, '?', 'cap') : ball(268, y, 15, is(drawn[m]))) +
          text(302, y + 7, st[0] + '/' + st[1], 'lab' + (st[1] === 10 && st[0] === 3 ? ' n1' : ' red'), 'start') + text(360, y + 7, eq(st[0] / st[1] * 100, 0) + PC, 'cap', 'start');
      }
      svg.innerHTML = s;
      var full = drawn.length === MAX;
      btn.textContent = full ? tr('Von vorne', 'Start again') : tr('Nächste Kugel ziehen', 'Draw the next ball');
      $('bv2-out').innerHTML = back
        ? row(tr('Die Kugel kommt jedes Mal zurück.', 'The ball goes back every time.')) + row(tr('p bleibt immer ', 'p always stays ') + o(num(.3)), '') + row('✓ ' + tr('Binomialverteilung', 'Binomial distribution'), 'ok')
        : row(tr('Die Kugel bleibt draußen.', 'The ball stays out.')) + row(drawn.length ? tr('p ändert sich bei jedem Zug.', 'p changes with every draw.') : tr('Zieh und beobachte p.', 'Draw and watch p.')) + row('✗ ' + tr('keine Binomialverteilung', 'not a binomial distribution'), 'note');
    }
    seg.forEach(function (e, i) { e.addEventListener('click', function () { back = i === 0; drawn = []; draw(); }); });
    btn.addEventListener('click', function () {
      if (drawn.length === MAX) drawn = [];
      else { var i; do i = rnd(0, 9); while (!back && drawn.indexOf(i) >= 0); drawn.push(i); }
      draw();
    });
    draw();
  })();

  // ---------- Schritt 3: Alltag in eine Urne übersetzen ----------
  (function step3() {
    var svg = $('bv3-fig'), chips = all('#bv3-ex button');
    // [Kugeln, orange, n, Treffer, X, Text unter der Urne]
    var EX = [
      [6, 1, 10, tr('Sechser', 'a six'), tr('Anzahl der Sechser', 'number of sixes'), frac(1, 6), tr('6 Seiten: 6 Kugeln', '6 faces: 6 balls')],
      [2, 1, 5, tr('Kopf', 'heads'), tr('Anzahl der Köpfe', 'number of heads'), frac(1, 2), tr('2 Seiten: 2 Kugeln', '2 sides: 2 balls')],
      [4, 1, 8, tr('richtig geraten', 'correct guess'), tr('Anzahl der richtigen Antworten', 'number of correct answers'), frac(1, 4), tr('4 Antworten: 4 Kugeln', '4 answers: 4 balls')],
      [100, 2, 50, tr('Teil ist defekt', 'part is faulty'), tr('Anzahl der defekten Teile', 'number of faulty parts'), tr('2 %', '2%'), tr('2 % von 100 Kugeln', '2% of 100 balls')]
    ];
    svg.setAttribute('viewBox', '0 0 480 250');
    function show(i) {
      var e = EX[i], N = e[0], K = e[1];
      press(chips, i);
      svg.innerHTML = urn(120, 8, 240, 204, N, N === 100 ? function (j) { return j === 27 || j === 64; } : function (j) { return j < K; }) + text(240, 240, e[6], 'cap');
      $('bv3-out').innerHTML = row(HIT.charAt(0).toUpperCase() + HIT.slice(1) + ': ' + o(e[3])) + row('p = ' + e[5] + ' ' + eq(K / N)) + row('n = <b>' + e[2] + '</b> ' + tr('Züge', 'draws')) + row('X = ' + e[4]);
    }
    chips.forEach(function (c, i) { c.addEventListener('click', function () { show(i); }); });
    show(0);
  })();

  // ---------- Schritt 4: Baumdiagramm, ein Weg ----------
  (function step4() {
    var svg = $('bv4-fig'), sel = 2;
    svg.setAttribute('viewBox', '0 0 480 350');
    var XS = [28, 150, 280, 400];
    function yOf(level, i) { var size = 8 >> level; return 26 + (i * size + (size - 1) / 2) * 41; }
    function draw() {
      var lines = '', nodes = '', labels = '';
      for (var l = 1; l <= 3; l++) for (var i = 0; i < 1 << l; i++) {
        var hit = i % 2 === 0, on = sel >> (3 - l) === i, x1 = XS[l - 1], y1 = yOf(l - 1, i >> 1), x2 = XS[l], y2 = yOf(l, i), t = l === 3 ? .6 : .55;
        lines += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="ast ' + (hit ? 'n1' : 'n0') + (on ? ' on' : '') + '"/>';
        nodes += ball(x2, y2, 14, hit, on ? '' : 'blass');
        if (on) labels += text(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + (hit ? -8 : 20), num(hit ? .3 : .7), 'astl ' + (hit ? 'n1' : 'n0'));
      }
      for (i = 0; i < 8; i++) nodes += '<rect class="hit tap" data-i="' + i + '" x="330" y="' + (yOf(3, i) - 20) + '" width="150" height="41" tabindex="0" role="button" aria-label="' + tr('Weg ', 'Path ') + (i + 1) + '"/>' + (i === sel ? text(424, yOf(3, i) + 7, '◀', 'lab') : '');
      svg.innerHTML = lines + '<circle class="start" cx="28" cy="' + yOf(0, 0) + '" r="7"/>' + nodes + labels;
      var way = [4, 2, 1].map(function (m) { return !(sel & m); });
      var h = way.filter(Boolean).length;
      $('bv4-out').innerHTML = row(tr('Dein Weg: ', 'Your path: ') + way.map(function (t) { return t ? o(tr('Treffer', 'success')) : b(MISS); }).join(', ')) +
        row(way.map(function (t) { return t ? o(num(.3)) : b(num(.7)); }).join(' · ') + ' = <b>' + num(Math.pow(.3, h) * Math.pow(.7, 3 - h), 4) + '</b>') +
        row('X = ' + o(h) + ' ' + (h === 1 ? tr('Treffer', 'success') : tr('Treffer', 'successes')), '');
    }
    function pick(ev) { var t = ev.target.closest('.tap'); if (!t) return; sel = +t.getAttribute('data-i'); draw(); if (ev.type === 'keydown') svg.querySelector('[data-i="' + sel + '"]').focus(); }
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(ev); } });
    draw();
  })();

  // ---------- Schritt 5: Wege zählen, Binomialkoeffizient ----------
  function down(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n - i); return a.join(' · '); }
  function up(k) { var a = []; for (var i = k; i >= 1; i--) a.push(i); return a.join(' · '); }
  // Rechenweg für n über k, gekürzt; bei k > n/2 über die Symmetrie
  function chooseWay(n, k) {
    if (k === 0 || k === n) return over(n, k) + ' = ' + v(1);
    var m = Math.min(k, n - k), s = over(n, k) + ' = ';
    if (m !== k) s += over(n, m) + ' = ';
    var c = sci(choose(n, k)); // "= 120" oder "≈ 1,01 · 10²⁹"
    return s.slice(0, -2) + (m === 1 || m > 7 ? '' : '= ' + frac(down(n, m), up(m)) + ' ') + c.slice(0, 2) + v(c.slice(2));
  }
  (function step5() {
    var svg = $('bv5-fig'), N = knob('bv5-n', draw), K = knob('bv5-k', draw);
    svg.setAttribute('viewBox', '0 0 480 290');
    function draw() {
      var n = N(), k;
      $('bv5-k').max = $('bv5-k-r').max = n;
      if (+$('bv5-k').value > n) $('bv5-k').value = n;
      k = K();
      var ways = [];
      for (var m = (1 << n) - 1; m >= 0; m--) {
        var a = [], c = 0;
        for (var i = n - 1; i >= 0; i--) { var h = m >> i & 1; a.push(h); c += h; }
        if (c === k) ways.push(a);
      }
      var cols = ways.length <= 5 ? 1 : ways.length <= 10 ? 2 : 4, rows = Math.ceil(ways.length / cols), cw = 480 / cols;
      var r = Math.min(16, (cw - 18) / (2.25 * n), 245 / rows / 2.7), dy = r * 2.7, y0 = 24 + (252 - rows * dy) / 2 + dy / 2;
      svg.innerHTML = ways.map(function (a, w) {
        var x = (Math.floor(w / rows) + .5) * cw, y = y0 + (w % rows) * dy, d = 2.2 * r;
        return '<rect class="weg-box" x="' + (x - d * n / 2 - 3) + '" y="' + (y - r - 3) + '" width="' + (d * n + 6) + '" height="' + (2 * r + 6) + '" rx="' + (r + 3) + '"/>' +
          a.map(function (h, i) { return ball(x + (i - (n - 1) / 2) * d, y, r, h); }).join('');
      }).join('');
      $('bv5-out').innerHTML = row(tr('Verschiedene Wege', 'Different paths') + ': ' + v(ways.length)) + row(chooseWay(n, k));
    }
    draw();
  })();

  // ---------- Schritt 6: Formel zusammensetzen ----------
  (function step6() {
    var svg = $('bv6-fig'), N = knob('bv6-n', draw), K = knob('bv6-k', draw);
    svg.setAttribute('viewBox', '0 0 480 210');
    function draw() {
      var n = N();
      $('bv6-k').max = $('bv6-k-r').max = n;
      if (+$('bv6-k').value > n) $('bv6-k').value = n;
      var k = K(), d = 54, x0 = 240 - (n - 1) / 2 * d, s = text(240, 34, tr('So ein Weg, und davon ', 'One such path, and there are ') + choose(n, k) + tr(' Stück:', ' of them:'), 'lab n3');
      for (var i = 0; i < n; i++) s += ball(x0 + i * d, 84, 22, i < k) + text(x0 + i * d, 130, num(i < k ? .3 : .7), 'lab ' + (i < k ? 'n1' : 'n0'));
      if (k) s += brace(x0 - 21, x0 + (k - 1) * d + 21, 148, tr(k + '-mal', k + ' ×'), 'n1');
      if (n - k) s += brace(x0 + k * d - 21, x0 + (n - 1) * d + 21, 148, tr((n - k) + '-mal', (n - k) + ' ×'), 'n0');
      svg.innerHTML = s;
      $('bv6-out').innerHTML = row('P(X = ' + k + ') = ' + formula(n, k, num(.3), num(.7))) + row('= ' + v(choose(n, k)) + ' · ' + o(num(Math.pow(.3, k), 5)) + ' · ' + b(num(Math.pow(.7, n - k), 5))) + row('<b>' + epct(pmf(n, .3, k)) + '</b>', 'res');
    }
    draw();
  })();

  // ---------- Schritt 7: die ganze Verteilung ----------
  (function step7() {
    var svg = $('bv7-fig'), sel = 2, N = knob('bv7-n', draw), P = knob('bv7-p', draw);
    svg.setAttribute('viewBox', '0 36 480 252');
    function draw() {
      var n = N(), p = P() / 100;
      sel = Math.min(sel, n);
      svg.innerHTML = chart(n, p, { on: function (k) { return k === sel; }, lab: function (k) { return k === sel; } });
      $('bv7-out').innerHTML = row('P(X = ' + sel + ') = ' + formula(n, sel, num(p), num(1 - p)) + ' <b>' + epct(pmf(n, p, sel)) + '</b>') + row(tr('Alle Säulen zusammen ergeben immer 100 %.', 'All bars always add up to 100%.'), 'hint');
    }
    svg.addEventListener('click', function (ev) { var g = ev.target.closest('.saeule'); if (g) { sel = +g.getAttribute('data-i'); draw(); } });
    draw();
  })();

  // ---------- Schritt 8: Simulation ----------
  (function step8() {
    var svg = $('bv8-fig'), n = 5, p = .3, cnt, total, last;
    svg.setAttribute('viewBox', '0 0 480 302');
    function reset() { cnt = [0, 0, 0, 0, 0, 0]; total = 0; last = null; }
    function run(times) {
      while (times--) {
        last = [];
        for (var i = 0; i < n; i++) last.push(Math.random() < p);
        cnt[last.filter(Boolean).length]++;
        total++;
      }
      draw();
    }
    function draw() {
      var s = '<g transform="translate(0 14)">' + chart(n, p, { vals: cnt.map(function (c) { return total ? c / total : 0; }), mark: true, lab: function (k) { return total > 0 && cnt[k] > 0; } }) + '</g>';
      s += last ? text(116, 30, tr('Letzte Serie:', 'Last series:'), 'cap') + last.map(function (h, i) { return ball(196 + i * 32, 24, 13, h); }).join('') + text(366, 31, '= ' + last.filter(Boolean).length + tr(' Treffer', ' hits'), 'lab n1', 'start') : text(240, 30, tr('Noch keine Serie gezogen', 'No series drawn yet'), 'cap');
      svg.innerHTML = s;
      $('bv8-out').innerHTML = row(tr('Serien bisher', 'Series so far') + ': <b>' + String(total).replace(/\B(?=(\d{3})+$)/g, EN ? ',' : ' ') + '</b>') +
        row(!total ? tr('Die waagrechten Striche sind die berechneten Werte.', 'The horizontal lines are the calculated values.') : total < 50 ? tr('Bei wenigen Serien regiert der Zufall.', 'With few series, chance rules.') : total < 1000 ? tr('Die Säulen nähern sich den Strichen.', 'The bars are getting closer to the lines.') : tr('Die Säulen treffen die Striche fast genau.', 'The bars match the lines almost exactly.'), 'hint');
    }
    all('#bv8-go button').forEach(function (e) { e.addEventListener('click', function () { var t = +e.getAttribute('data-t'); if (t) run(t); else { reset(); draw(); } }); });
    reset();
    draw();
  })();

  // ---------- Schritt 9: höchstens, mindestens ----------
  function P(s) { return '<span class="m">P(X ' + s + ')</span>'; }
  function terms(from, to) {
    var a = [], k;
    if (to - from < 4) for (k = from; k <= to; k++) a.push(P('= ' + k)); else a.push(P('= ' + from), P('= ' + (from + 1)), '…', P('= ' + to));
    return a.join(' + ');
  }
  function percents(n, p, from, to) { var t = []; for (var k = from; k <= to; k++) t.push(pct(pmf(n, p, k))); return t.join(' + '); }
  // Rechenweg für from ≤ X ≤ to, immer über den kürzeren Weg
  function rangeWay(n, p, from, to, name) {
    var res = between(n, p, from, to), inside = to - from + 1, s;
    if (inside <= 0) return row(name + ' = <b>0' + PC + '</b>');
    if (from <= 0 && to >= n) return row(name + ' = <b>100' + PC + '</b>');
    if (inside > n + 1 - inside && (from === 0 || to === n)) {
      var a = from === 0 ? to + 1 : 0, z = from === 0 ? n : from - 1, g = between(n, p, a, z);
      s = row(tr('Kürzer über das Gegenteil:', 'Shorter via the opposite:')) + row(name + ' = 1 − ' + (z > a ? '[' + terms(a, z) + ']' : terms(a, z))) + (/^[<>]/.test(pct(g)) ? '' : row('≈ 100' + PC + ' − ' + num(g * 100) + PC));
    } else s = row(name + ' = ' + terms(from, to)) + (inside > 1 && inside < 5 ? row('≈ ' + percents(n, p, from, to)) : '');
    return s + row('<b>' + epct(res) + '</b>', 'res');
  }
  (function step9() {
    var svg = $('bv9-fig'), chips = all('#bv9-ex button'), n = 10, p = .3, mode = 1, K = knob('bv9-k', draw);
    svg.setAttribute('viewBox', '0 36 480 252');
    function draw() {
      press(chips, mode);
      var k = K(), r = [[k, k], [0, k], [k, n], [0, k - 1], [k + 1, n]][mode], sign = ['=', '≤', '≥', '<', '>'][mode];
      svg.innerHTML = chart(n, p, { on: function (i) { return i >= r[0] && i <= r[1]; } });
      $('bv9-out').innerHTML = row([tr('genau ', 'exactly '), tr('höchstens ', 'at most '), tr('mindestens ', 'at least '), tr('weniger als ', 'fewer than '), tr('mehr als ', 'more than ')][mode] + k + ': <b>' + 'X ' + sign + ' ' + k + '</b>') + rangeWay(n, p, r[0], r[1], P(sign + ' ' + k));
    }
    chips.forEach(function (c, i) { c.addEventListener('click', function () { mode = i; draw(); }); });
    draw();
  })();

  // ---------- Schritt 10: mindestens ein Treffer ----------
  (function step10() {
    var svg = $('bv10-fig'), seg = all('#bv10-seg button'), T = [.9, .95, .99], t = 0, N = knob('bv10-n', draw), q = 5 / 6;
    svg.setAttribute('viewBox', '0 0 480 290');
    function X(n) { return 54 + n * 13.8; }
    function Y(y) { return 232 - y * 200; }
    function draw() {
      press(seg, t);
      var n = N(), y = 1 - Math.pow(q, n), ok = y >= T[t], s = '';
      [0, .25, .5, .75, 1].forEach(function (g) { s += line(54, Y(g), 474, Y(g), g ? 'gl' : 'ax') + text(48, Y(g) + 5, g * 100 + PC, 'tick y', 'end'); });
      for (var i = 0; i <= 30; i += 5) s += text(X(i), 255, i, 'tick');
      s += line(54, Y(T[t]), 474, Y(T[t]), 'ziel');
      for (i = 1; i <= 30; i++) s += '<circle class="bp' + (i === n ? ' jetzt' : i < n ? ' war' : '') + '" cx="' + X(i) + '" cy="' + Y(1 - Math.pow(q, i)) + '" r="' + (i === n ? 9 : 5) + '"/>';
      svg.innerHTML = s + text(264, 282, tr('n = Anzahl der Würfe', 'n = number of rolls'), 'cap');
      $('bv10-out').innerHTML = row(tr('Kein Sechser: ', 'No six: ') + '(' + frac(5, 6) + ')' + sup(n) + ' ' + b(epct(1 - y))) + row(tr('Mindestens einer: ', 'At least one: ') + '1 − (' + frac(5, 6) + ')' + sup(n) + ' ' + o(epct(y))) +
        row(ok ? '✓ ' + tr('Ziel ', 'Target ') + T[t] * 100 + PC + ' ' + tr('erreicht', 'reached') : tr('Noch unter ', 'Still below ') + T[t] * 100 + PC, ok ? 'ok' : 'note');
    }
    seg.forEach(function (e, i) { e.addEventListener('click', function () { t = i; draw(); }); });
    draw();
  })();

  // ---------- Schritt 11 und 12: Erwartungswert und Standardabweichung ----------
  function muSigma(id, spreadOn) {
    var svg = $(id + '-fig'), N = knob(id + '-n', draw), P = knob(id + '-p', draw);
    svg.setAttribute('viewBox', '0 0 480 300');
    function draw() {
      var n = N(), p = P() / 100, m = n * p, s = Math.sqrt(m * (1 - p)), x = chartX(n, m), f = '';
      if (spreadOn) {
        var l = Math.max(X0, chartX(n, m - s)), r = Math.min(W - 4, chartX(n, m + s));
        f = '<rect class="band2" x="' + l + '" y="26" width="' + (r - l) + '" height="' + (BASE - 26) + '"/>';
      }
      svg.innerHTML = '<g transform="translate(0 10)">' + f + chart(n, p, {}) + line(x, 26, x, BASE, 'mu') + text(Math.max(80, Math.min(W - 80, x)), 16, 'μ = ' + num(m) + (spreadOn ? ', σ ' + eq(s, 2) : ''), 'lab n2') + '</g>';
      $(id + '-out').innerHTML = !spreadOn
        ? row('μ = n · p') + row('μ = ' + n + ' · ' + num(p) + ' = <b class="n2">' + num(m) + '</b>')
        : row('σ = √(' + n + ' · ' + num(p) + ' · ' + num(1 - p) + ')') + row('σ = √' + num(m * (1 - p), 4) + ' <b class="n2">' + eq(s, 2) + '</b>') + row(tr('Von μ − σ bis μ + σ: ', 'From μ − σ to μ + σ: ') + num(m - s) + tr(' bis ', ' to ') + num(m + s), 'hint');
    }
    draw();
  }
  muSigma('bv11', false);
  muSigma('bv12', true);

  // ---------- Rechner ----------
  // Liest 0,3 oder 0.3, 30 % und 1/6
  function readP(t) {
    t = t.replace(/\s/g, '').replace(/,/g, '.');
    var m = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t);
    if (m) return +m[2] ? m[1] / m[2] : NaN;
    m = /^(\d*\.?\d+)(%?)$/.exec(t);
    return m ? m[1] / (m[2] ? 100 : 1) : NaN;
  }
  (function calc() {
    var iN = $('bvc-n'), iP = $('bvc-p'), sel = $('bvc-m'), iA = $('bvc-a'), iB = $('bvc-b'), svg = $('bvc-fig'), info = $('bvc-info');
    svg.setAttribute('viewBox', '0 36 480 252');
    function draw() {
      var n = +iN.value, p = readP(iP.value), mode = +sel.value, a = +iA.value, z = +iB.value, err = '';
      $('bvc-b-l').hidden = mode !== 5;
      $('bvc-a-t').textContent = mode === 5 ? tr('von', 'from') : 'k';
      if (iN.value === '' || n !== Math.floor(n) || n < 1 || n > 1000) err = tr('n muss eine ganze Zahl von 1 bis 1000 sein.', 'n has to be a whole number from 1 to 1000.');
      else if (!(p >= 0 && p <= 1)) err = tr('p muss zwischen 0 und 1 liegen, zum Beispiel 0,3 oder 30 % oder 3/10.', 'p has to be between 0 and 1, for example 0.3 or 30% or 3/10.');
      else if (iA.value === '' || a !== Math.floor(a) || a < 0 || a > n) err = tr('k muss eine ganze Zahl von 0 bis n sein.', 'k has to be a whole number from 0 to n.');
      else if (mode === 5 && (iB.value === '' || z !== Math.floor(z) || z < a || z > n)) err = tr('„bis“ muss mindestens so groß sein wie „von“ und höchstens n.', '“to” has to be at least “from” and at most n.');
      info.textContent = err;
      $('bvc-res').hidden = !!err;
      if (err) return;
      var r = [[a, a], [0, a], [a, n], [0, a - 1], [a + 1, n], [a, z]][mode], name = mode === 5 ? '<span class="m">P(' + a + ' ≤ X ≤ ' + z + ')</span>' : P(['=', '≤', '≥', '<', '>'][mode] + ' ' + a);
      svg.innerHTML = chart(n, p, { on: function (k) { return k >= r[0] && k <= r[1]; } });
      var m = n * p, s = Math.sqrt(m * (1 - p)), d = num(p, 4), q = num(1 - p, 4);
      $('bvc-out').innerHTML = (exact(p, 4) ? '' : row('p ≈ ' + d + tr(' (gerechnet wird mit dem genauen Wert)', ' (the exact value is used)'), 'hint')) +
        (r[0] === r[1] ? row(name + (name === P('= ' + r[0]) ? '' : ' = ' + P('= ' + r[0])) + ' = ' + formula(n, r[0], d, q)) + row(chooseWay(n, r[0])) + row('<b>' + epct(pmf(n, p, r[0])) + '</b>', 'res') : rangeWay(n, p, r[0], r[1], name)) +
        row(tr('Erwartungswert', 'Expected value') + ': μ = ' + n + ' · ' + d + ' <b class="n2">' + eq(m, 2) + '</b>') +
        row(tr('Standardabweichung', 'Standard deviation') + ': σ = √(' + n + ' · ' + d + ' · ' + q + ') <b class="n2">' + eq(s, 2) + '</b>');
    }
    [iN, iP, iA, iB].forEach(function (e) { e.addEventListener('input', draw); });
    sel.addEventListener('change', draw);
    all('#bvc-pre button').forEach(function (e) {
      e.addEventListener('click', function () {
        var d = e.getAttribute('data-v').split(';');
        iN.value = d[0]; iP.value = d[1]; sel.value = d[2]; iA.value = d[3]; if (d[4]) iB.value = d[4];
        draw();
      });
    });
    draw();
  })();

  // ---------- Übungen ----------
  (function quiz() {
    var level = 0, cur, right = 0, total = 0, counted = false, segs = all('#bv-ex-seg button'), fields = $('bv-ex-f'), sol = $('bv-ex-sol'), msg = $('bv-ex-msg');
    // Jede Situation: p, p als Text, Angabe, Treffer und Niete jeweils [Einzahl, Mehrzahl]
    var SIT = [
      function () {
        var N = rnd(0, 1) ? 10 : 20, K = rnd(2, N / 2 - 1);
        return { p: K / N, pt: frac(K, N), set: function (n) { return tr('In einer Urne sind ' + K + ' orange und ' + (N - K) + ' blaue Kugeln. Du ziehst ' + n + '-mal mit Zurücklegen.', 'An urn holds ' + K + ' orange and ' + (N - K) + ' blue balls. You draw ' + n + ' times with replacement.'); },
          name: tr(['orange Kugel', 'blaue Kugel'], ['orange ball', 'blue ball']), hit: tr(['Kugel orange ist', 'Kugeln orange sind'], ['ball is orange', 'balls are orange']), miss: tr(['Kugel blau ist', 'Kugeln blau sind'], ['ball is blue', 'balls are blue']) };
      },
      function () {
        return { p: 1 / 6, pt: frac(1, 6), set: function (n) { return tr('Du würfelst ' + n + '-mal mit einem fairen Würfel.', 'You roll a fair die ' + n + ' times.'); },
          name: tr(['Sechser', 'kein Sechser'], ['a six', 'not a six']), hit: tr(['Sechser kommt', 'Sechser kommen'], ['six comes up', 'sixes come up']), miss: tr(['Wurf kein Sechser ist', 'Würfe keine Sechser sind'], ['roll is not a six', 'rolls are not sixes']) };
      },
      function () {
        var p = rnd(6, 9) * 10;
        return { p: p / 100, pt: p + PC, set: function (n) { return tr('Mia trifft beim Freiwurf mit ' + p + ' % Wahrscheinlichkeit. Sie wirft ' + n + '-mal.', 'Mia makes a free throw with a probability of ' + p + '%. She throws ' + n + ' times.'); },
          name: tr(['Wurf trifft', 'Wurf geht daneben'], ['throw goes in', 'throw misses']), hit: tr(['Wurf trifft', 'Würfe treffen'], ['throw goes in', 'throws go in']), miss: tr(['Wurf danebengeht', 'Würfe danebengehen'], ['throw misses', 'throws miss']) };
      },
      function () {
        return { p: .25, pt: frac(1, 4), set: function (n) { return tr('Ein Test hat ' + n + ' Fragen mit je 4 Antworten, genau eine davon ist richtig. Du rätst überall.', 'A test has ' + n + ' questions with 4 answers each, exactly one of them is correct. You guess every time.'); },
          name: tr(['Antwort richtig', 'Antwort falsch'], ['correct answer', 'wrong answer']), hit: tr(['Antwort richtig ist', 'Antworten richtig sind'], ['answer is correct', 'answers are correct']), miss: tr(['Antwort falsch ist', 'Antworten falsch sind'], ['answer is wrong', 'answers are wrong']) };
      },
      function () {
        var p = rnd(14, 19) * 5;
        return { p: p / 100, pt: p + PC, set: function (n) { return tr('Ein Samen keimt mit ' + p + ' % Wahrscheinlichkeit. Du pflanzt ' + n + ' Samen.', 'A seed germinates with a probability of ' + p + '%. You plant ' + n + ' seeds.'); },
          name: tr(['Samen keimt', 'Samen keimt nicht'], ['seed germinates', 'seed does not germinate']), hit: tr(['Samen keimt', 'Samen keimen'], ['seed germinates', 'seeds germinate']), miss: tr(['Samen nicht keimt', 'Samen nicht keimen'], ['seed does not germinate', 'seeds do not germinate']) };
      }
    ];
    var ASK = tr('Wie groß ist die Wahrscheinlichkeit, dass ', 'What is the probability that ');
    var WORD = [tr('genau', 'exactly'), tr('höchstens', 'at most'), tr('mindestens', 'at least'), tr('weniger als', 'fewer than'), tr('mehr als', 'more than')];
    function situation() { return SIT[rnd(0, SIT.length - 1)](); }
    function phrase(mode, k, w) { return '<b>' + WORD[mode] + ' ' + k + '</b> ' + w[k === 1 ? 0 : 1]; }
    // Aufgabe zu einem Bereich; Wahrscheinlichkeit soll weder winzig noch fast sicher sein
    function rangeTask(modes, missed, fieldsToo) {
      for (;;) {
        var s = situation(), n = rnd(4, 10), mode = modes[rnd(0, modes.length - 1)], k = rnd(1, n - 1), p = missed ? 1 - s.p : s.p;
        var r = [[k, k], [0, k], [k, n], [0, k - 1], [k + 1, n]][mode], res = between(n, p, r[0], r[1]);
        if (res < .02 || res > .98) continue;
        return { q: s.set(n) + ' ' + ASK + phrase(mode, k, missed ? s.miss : s.hit) + '?',
          f: (fieldsToo ? [['n', n], ['p', p]] : []).concat([['P', res]]),
          way: way(s, n, p, r, mode, k, missed) };
      }
    }
    function way(s, n, p, r, mode, k, missed) {
      var name = P(['=', '≤', '≥', '<', '>'][mode] + ' ' + k), ptx = missed ? '1 − ' + s.pt : s.pt;
      var pe = s.pt.indexOf('<') < 0 && !missed ? s.pt + ' = ' + num(p, 4) : ptx + ' ' + eq(p);
      return row((missed ? tr('Achtung, hier zählst du das andere! Treffer: ', 'Careful, here you count the other one! Success: ') + o(s.name[1]) : tr('Treffer: ', 'Success: ') + o(s.name[0]))) +
        row('n = ' + n + ', p = ' + pe) +
        (r[0] === r[1] ? row(name + (mode ? ' = ' + P('= ' + r[0]) : '') + ' = ' + formula(n, r[0], s.pt === frac(1, 6) ? (missed ? '(5/6)' : '(1/6)') : num(p, 4), s.pt === frac(1, 6) ? (missed ? '(1/6)' : '(5/6)') : num(1 - p, 4))) + row(chooseWay(n, r[0])) + row('<b>' + epct(pmf(n, p, r[0])) + '</b>', 'res') : rangeWay(n, p, r[0], r[1], name));
    }
    function sigmaTask() {
      var s = situation(), n = [20, 30, 50, 60, 100, 120, 200, 300][rnd(0, 7)], m = n * s.p, sd = Math.sqrt(m * (1 - s.p));
      return { q: s.set(n) + ' ' + tr('X zählt diese Treffer: ', 'X counts these successes: ') + '<b>' + s.name[0] + '</b>. ' + tr('Berechne Erwartungswert und Standardabweichung.', 'Work out the expected value and the standard deviation.'),
        f: [['m', m], ['s', sd]],
        way: row('n = ' + n + ', p = ' + s.pt) + row('μ = n · p = ' + n + ' · ' + s.pt + ' = <b class="n2">' + num(m) + '</b>') + row('σ = √(n · p · (1 − p)) = √(' + n + ' · ' + s.pt + ' · ' + (s.pt === frac(1, 6) ? frac(5, 6) : num(1 - s.p, 4)) + ')') + row('σ <b class="n2">' + eq(sd, 2) + '</b>') };
    }
    function minTask() {
      var s, t = [.9, .95, .99][rnd(0, 2)];
      do s = situation(); while (s.p > .5);
      var q = 1 - s.p, x = Math.log(1 - t) / Math.log(q), n = Math.ceil(x - 1e-9);
      return { q: s.set('n').replace('n-mal', '<b>n</b>-mal') + ' ' + tr('Wie groß muss <b>n</b> mindestens sein, damit mit mindestens ' + t * 100 + ' % Wahrscheinlichkeit <b>mindestens 1</b> ' + s.hit[0] + '?', 'What is the smallest <b>n</b> so that, with a probability of at least ' + t * 100 + '%, <b>at least 1</b> ' + s.hit[0] + '?'),
        f: [['n', n]],
        way: row(tr('Kein Treffer in n Zügen: ', 'No success in n draws: ') + b(num(q, 4) + sup('n'))) + row('1 − ' + num(q, 4) + sup('n') + ' ≥ ' + num(t)) + row(num(q, 4) + sup('n') + ' ≤ ' + num(1 - t)) + row('n ≥ ln(' + num(1 - t) + ') : ln(' + num(q, 4) + ') ' + eq(x, 2)) + row(tr('Aufrunden: ', 'Round up: ') + '<b>n = ' + n + '</b>', 'res') };
    }
    var MAKE = [
      function () { return rangeTask([0], false, true); },
      function () { return rangeTask([1, 2, 3, 4], false, false); },
      sigmaTask,
      function () { var r = rnd(0, 2); return r === 0 ? minTask() : r === 1 ? rangeTask([0, 1, 2], true, false) : rangeTask([3, 4], rnd(0, 1) === 1, false); }
    ];
    var L = { n: 'n', p: 'p', P: tr('Wahrscheinlichkeit in %', 'Probability in %'), m: 'μ', s: 'σ' };
    // p darf Bruch, Dezimalzahl oder Prozent sein, die Wahrscheinlichkeit auch Dezimalzahl (0,2668)
    function good(f, t) {
      t = t.trim();
      if (t === '') return false;
      if (f[0] === 'p') { var x = readP(t); return Math.abs(x - f[1]) < .00051 || Math.abs(x / 100 - f[1]) < .0051 && x > 1; }
      var hasPct = /%$/.test(t), y = +t.replace(/\s|%/g, '').replace(',', '.');
      if (f[0] === 'P') return Math.abs(y - f[1] * 100) < .0105 || !hasPct && Math.abs(y - f[1]) < .000105;
      return Math.abs(y - f[1]) < (f[0] === 'n' ? 1e-9 : .0105);
    }
    function score() { $('bv-ex-score').textContent = total ? tr(right + ' von ' + total + ' auf Anhieb richtig', right + ' of ' + total + ' right first time') : ''; }
    function show() { sol.hidden = false; sol.innerHTML = cur.way; $('bv-ex-show').hidden = true; }
    function next() {
      cur = MAKE[level]();
      counted = false;
      $('bv-ex-q').innerHTML = cur.q;
      fields.innerHTML = cur.f.map(function (f, i) { return '<label><span>' + L[f[0]] + '</span><input type="text" inputmode="' + (f[0] === 'p' ? 'text' : 'decimal') + '" autocomplete="off" data-i="' + i + '"></label>'; }).join('');
      msg.textContent = '';
      sol.hidden = true;
      $('bv-ex-show').hidden = false;
      score();
    }
    function check() {
      var els = all('#bv-ex-f input'), ok = 0;
      if (els.every(function (e) { return e.value.trim() === ''; })) { msg.className = 'ds-info'; msg.textContent = tr('Trag zuerst deine Ergebnisse ein.', 'Enter your results first.'); return; }
      els.forEach(function (e, i) {
        var g = good(cur.f[i], e.value);
        if (g) ok++;
        e.classList.toggle('is-ok', g);
        e.classList.toggle('is-bad', !g);
        e.setAttribute('aria-invalid', g ? 'false' : 'true');
      });
      var full = ok === els.length;
      if (!counted && sol.hidden) { counted = true; total++; if (full) right++; score(); }
      msg.className = 'ds-info ' + (full ? 'good' : 'bad');
      msg.textContent = full ? tr('✓ Richtig!', '✓ Correct!') : els.length === 1 ? tr('Noch nicht richtig. Lies die Angabe noch einmal genau.', 'Not right yet. Read the question again carefully.') : tr(ok + ' von ' + els.length + ' richtig. Schau dir die roten Felder noch einmal an.', ok + ' of ' + els.length + ' correct. Have another look at the red boxes.');
      if (full) show();
    }
    $('bv-ex-check').addEventListener('click', check);
    fields.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') check(); });
    fields.addEventListener('input', function (ev) { ev.target.classList.remove('is-ok', 'is-bad'); ev.target.removeAttribute('aria-invalid'); });
    $('bv-ex-show').addEventListener('click', show);
    $('bv-ex-new').addEventListener('click', next);
    segs.forEach(function (e, i) { e.addEventListener('click', function () { level = i; right = total = 0; press(segs, i); next(); }); });
    next();
  })();
})();
