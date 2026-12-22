// Textaufgaben, Teil 1: Mischungsaufgaben (DE und EN).
// Braucht terme.js (DOM-Helfer) und reveal.js (Aufdecken).
(function () {
  var X = window.TERM, $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, ri = X.ri, pick = X.pick;
  var EN = X.EN, M = X.M;
  var T = EN ? {
    of: 'of', blue: 'Blue', all: 'All', share: 'Share',
    noAdd: 'Never add the percentages: ', wouldBe: ' would be wrong.',
    middle: 'middle', bag: 'Bag',
    nearer1: 'Bag 1 is bigger, so the mixture is closer to its share.',
    nearer2: 'Bag 2 is bigger, so the mixture is closer to its share.',
    same: 'Both bags are the same size. Only then is the mixture exactly in the middle.',
    kind: 'Type', mix: 'Mixture', amount: 'Amount', pure: 'pure substance', pureJuice: 'pure juice', price: 'Price per ', cost: 'Cost',
    inIt: 'Juice that is in it', needed: 'Juice we need (30 %)',
    less: 'Not enough juice yet. Add more of type 2.', more: 'Too much juice. Add less of type 2.', equal: 'Both bars are equally long. That is the solution ✓',
    table: 'Put everything into the table:', lastCol: 'The last column is the equation:', 
    minus: 'Dividing by a negative number: minus divided by minus gives plus.', minus2: 'Careful: you divide by a negative number, so the sign flips.',
    result: 'Answer', check: 'Check', and: 'and', type: 'type',
    rP: 'The mixture has a share of ', rPp: 'The mixture costs ', rM2: 'You need ', rM2b: ' of type 2',
    rP2: 'Type 2 has a share of ', rP2p: 'Type 2 costs ',
    errNum: 'Please fill in every field with a number (0 or more).', errAmount: 'Amounts must be greater than 0.',
    errPct: 'A share must be between 0 % and 100 %.', errSame: 'Both types have the same value. Then every mixture has that value too.',
    errBetween: 'This is impossible: the mixture always lies between the two types, so here between {a} and {b}.',
    errP2: 'This is impossible: type 2 would need {x}.'
  } : {
    of: 'von', blue: 'Blaue', all: 'Alle', share: 'Anteil',
    noAdd: 'Prozente nie addieren: ', wouldBe: ' wäre falsch.',
    middle: 'Mitte', bag: 'Säckchen',
    nearer1: 'Säckchen 1 ist größer, also liegt die Mischung näher bei seinem Anteil.',
    nearer2: 'Säckchen 2 ist größer, also liegt die Mischung näher bei seinem Anteil.',
    same: 'Beide Säckchen sind gleich groß. Nur dann liegt die Mischung genau in der Mitte.',
    kind: 'Sorte', mix: 'Mischung', amount: 'Menge', pure: 'reiner Stoff', pureJuice: 'reiner Saft', price: 'Preis pro ', cost: 'Kosten',
    inIt: 'Saft, der drin ist', needed: 'Saft, den wir brauchen (30 %)',
    less: 'Noch zu wenig Saft. Gib mehr von Sorte 2 dazu.', more: 'Zu viel Saft. Gib weniger von Sorte 2 dazu.', equal: 'Beide Balken sind gleich lang. Das ist die Lösung ✓',
    table: 'Alles in die Tabelle eintragen:', lastCol: 'Die letzte Spalte ist die Gleichung:', 
    minus: 'Division durch eine negative Zahl: Minus durch Minus ergibt Plus.', minus2: 'Achtung: Du dividierst durch eine negative Zahl, das Vorzeichen dreht sich um.',
    result: 'Antwort', check: 'Probe', and: 'und', type: 'Sorte',
    rP: 'Die Mischung hat einen Anteil von ', rPp: 'Die Mischung kostet ', rM2: 'Man braucht ', rM2b: ' von Sorte 2',
    rP2: 'Sorte 2 hat einen Anteil von ', rP2p: 'Sorte 2 kostet ',
    errNum: 'Bitte in jedes Feld eine Zahl eintragen (0 oder größer).', errAmount: 'Mengen müssen größer als 0 sein.',
    errPct: 'Ein Anteil liegt immer zwischen 0 % und 100 %.', errSame: 'Beide Sorten haben denselben Wert. Dann hat jede Mischung auch diesen Wert.',
    errBetween: 'Das geht nicht: Die Mischung liegt immer zwischen den beiden Sorten, hier also zwischen {a} und {b}.',
    errP2: 'Das geht nicht: Sorte 2 bräuchte dafür {x}.'
  };

  // ---------- Zahlen ----------
  function round(n, d) { var f = Math.pow(10, d == null ? 4 : d); return Math.round((n + (n < 0 ? -1 : 1) * 1e-10) * f) / f; }
  function fmt(n, d) {
    var r = round(n, d);
    if (r === 0) r = 0;
    var s = String(Math.abs(r));
    return (r < 0 ? M : '') + (EN ? s : s.replace('.', ','));
  }
  function exact(n, d) { return Math.abs(round(n, d) - n) < 1e-8; }
  function is(n, d) { return (exact(n, d) ? '= ' : '≈ ') + fmt(n, d); }
  function pct(n, d) { return fmt(n, d) + '\u00a0%'; }
  function parse(s) {
    s = String(s).replace(/\s/g, '').replace(',', '.');
    return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN;
  }
  function op(s) { return sp('op', '|&nbsp;' + s); }
  function cx(c) { return (Math.abs(Math.abs(c) - 1) < 1e-9 ? (c < 0 ? M : '') : fmt(c)) + XX; }
  var XX = sp('cx', 'x');

  function press(btns, i) { btns.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); }
  // Regler begrenzen (blaue Murmeln können nie mehr sein als alle)
  function cap(id, max) {
    [$(id), $(id + '-r')].forEach(function (e) { e.max = max; if (parseFloat(e.value) > max) e.value = max; });
  }

  // ---------- Grafik-Bausteine ----------
  function jar(svg, x, y, w, h) {
    var r = 12;
    el('path', { d: 'M' + x + ' ' + y + ' V' + (y + h - r) + ' Q' + x + ' ' + (y + h) + ' ' + (x + r) + ' ' + (y + h) + ' H' + (x + w - r) + ' Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w) + ' ' + (y + h - r) + ' V' + y, 'class': 'jar' }, svg);
  }
  function marble(svg, blue, r) {
    var g = el('g', { 'class': 'marble ' + (blue ? 'mb' : 'mo') }, svg);
    el('circle', { r: r - 1 }, g);
    el('circle', { cx: -r * 0.32, cy: -r * 0.34, r: r * 0.2, 'class': 'shine' }, g);
    return g;
  }
  function put(g, x, y) { g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
  // Platz Nr. i in einem Glas, von unten nach oben gefüllt
  function slot(i, x, bottom, cols, d) {
    return [x + 8 + d / 2 + (i % cols) * d, bottom - 6 - d / 2 - Math.floor(i / cols) * d];
  }
  // feste, bunt gemischte Reihenfolge
  function shuffled(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    return a.sort(function (p, q) { return (p * 37 + 11) % 101 - (q * 37 + 11) % 101; });
  }
  function text(svg, x, y, cls, s, anchor) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle' }, svg, s); }

  // ---------- Intro ----------
  (function intro() {
    var svg = $('mi-intro');
    if (!svg) return;
    var d = 22;
    function small(x, cols, n, blue, lab) {
      var w = cols * d + 16, mix = shuffled(n);
      jar(svg, x, 40, w, 84);
      for (var i = 0; i < n; i++) {
        var p = slot(cols > 2 ? mix.indexOf(i) : i, x, 124, cols, d);
        put(marble(svg, i < blue, d / 2), p[0], p[1]);
      }
      text(svg, x + w / 2, 28, 'lab p1', lab);
    }
    small(8, 2, 4, 1, '25 %'); text(svg, 82, 92, 'op', '+');
    small(96, 2, 6, 3, '50 %'); text(svg, 172, 92, 'op', '=');
    small(188, 4, 10, 4, '40 %');
  })();

  // ---------- Schritt 1: Anteil ----------
  (function step1() {
    var svg = $('mi1-fig');
    if (!svg) return;
    var gn = knob('mi1-n', draw), gb = knob('mi1-b', draw);
    function draw() {
      var n = gn(); cap('mi1-b', n);
      var b = gb(), W = width(svg, 460), d = Math.min(38, (W - 40) / 5), w = 5 * d + 16, x = (W - w) / 2, bottom = 30 + 4 * d + 12, H = bottom + 40;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      jar(svg, x, 20, w, bottom - 20);
      for (var i = 0; i < n; i++) { var p = slot(i, x, bottom, 5, d); put(marble(svg, i < b, d / 2), p[0], p[1]); }
      text(svg, W / 2, bottom + 28, 'cap', b + ' ' + T.of + ' ' + n);
      $('mi1-out').innerHTML = row(T.share + ' = ' + sp('p1', b) + ' : ' + n + ' ' + is(b / n)) + row((exact(100 * b / n, 2) ? '= ' : '≈ ') + '<b>' + pct(100 * b / n, 2) + '</b>');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Schritt 2: zusammenschütten ----------
  (function step2() {
    var svg = $('mi2-fig');
    if (!svg) return;
    var state = 0, items = [], pos = [], lab, segs = document.querySelectorAll('#mi2-seg button');
    var g1 = knob('mi2-n1', draw), b1 = knob('mi2-b1', draw), g2 = knob('mi2-n2', draw), b2 = knob('mi2-b2', draw);
    function place() {
      items.forEach(function (g, i) { put(g, pos[i][state][0], pos[i][state][1]); });
      lab.style.opacity = state ? 1 : 0;
    }
    function draw() {
      var n1 = g1(), n2 = g2();
      cap('mi2-b1', n1); cap('mi2-b2', n2);
      var x1 = b1(), x2 = b2(), n = n1 + n2, b = x1 + x2;
      var W = width(svg, 560), d = Math.min(30, (W - 60) / 11), w = 5 * d + 16, wb = 10 * d + 16;
      var gap = Math.min(80, W - 2 * w - 10), xa = (W - 2 * w - gap) / 2, xb = xa + w + gap, xm = (W - wb) / 2;
      var top = 36, bot = top + 4 * d + 14, top2 = bot + 26, bot2 = top2 + 4 * d + 14, H = bot2 + 36;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      jar(svg, xa, top, w, bot - top); jar(svg, xb, top, w, bot - top); jar(svg, xm, top2, wb, bot2 - top2);
      text(svg, xa + w / 2, 22, 'cap', x1 + ' ' + T.of + ' ' + n1 + ' = ' + pct(100 * x1 / n1, 1));
      text(svg, xb + w / 2, 22, 'cap', x2 + ' ' + T.of + ' ' + n2 + ' = ' + pct(100 * x2 / n2, 1));
      text(svg, W / 2, top + (bot - top) / 2 + 8, 'op', '+');
      lab = text(svg, W / 2, bot2 + 26, 'cap joined-lab', b + ' ' + T.of + ' ' + n + ' = ' + pct(100 * b / n, 1));
      items = []; pos = [];
      var mix = shuffled(n), blueSeen = 0, restSeen = 0;
      for (var i = 0; i < n; i++) {
        var first = i < n1, k = first ? i : i - n1, blue = k < (first ? x1 : x2);
        var g = marble(svg, blue, d / 2);
        g.style.transitionDelay = (i * 12) + 'ms';
        items.push(g);
        pos.push([slot(k, first ? xa : xb, bot, 5, d), slot(mix.indexOf(i), xm, bot2, 10, d), slot(blue ? blueSeen++ : b + restSeen++, xm, bot2, 10, d)]);
      }
      place();
      $('mi2-out').innerHTML =
        row(T.blue + ': ' + sp('p1', x1 + ' + ' + x2 + ' = ' + b)) +
        row(T.all + ': ' + n1 + ' + ' + n2 + ' = ' + n) +
        row(T.share + ' = ' + sp('p1', b) + ' : ' + n + ' ' + (exact(100 * b / n, 1) ? '= ' : '≈ ') + '<b>' + pct(100 * b / n, 1) + '</b>') +
        (b === 0 ? '' : row(T.noAdd + pct(100 * x1 / n1, 1) + ' + ' + pct(100 * x2 / n2, 1) + ' = ' + pct(100 * x1 / n1 + 100 * x2 / n2, 1) + T.wouldBe, 'note'));
    }
    segs.forEach(function (s, i) { s.addEventListener('click', function () { state = i; press(segs, i); place(); }); });
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Schritt 3: Wippe ----------
  (function step3() {
    var svg = $('mi3-fig');
    if (!svg) return;
    var P1 = 20, P2 = 80, g1 = knob('mi3-m1', draw), g2 = knob('mi3-m2', draw);
    function draw() {
      var a = g1(), b = g2(), p = (a * P1 + b * P2) / (a + b), W = width(svg, 620), H = 236, x0 = 26, x1 = W - 26, y = 140;
      function px(v) { return x0 + (x1 - x0) * v / 100; }
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      function bag(v, m, share) {
        var r = 14 + 34 * Math.sqrt(m / 100), cx0 = px(v), g = el('g', {}, svg), cy = y - 4 - r;
        el('circle', { cx: cx0, cy: cy, r: r, 'class': 'bag ' + share }, g);
        text(g, cx0, cy + 6, 'bagt', fmt(m));
        text(g, cx0, cy - r - 8, 'cap', v + '\u00a0%');
      }
      el('line', { x1: px(50), y1: y - 40, x2: px(50), y2: y, 'class': 'mid' }, svg);
      text(svg, px(50), y - 48, 'cap', T.middle);
      el('line', { x1: x0, y1: y, x2: x1, y2: y, 'class': 'beam' }, svg);
      for (var t = 0; t <= 100; t += 10) el('line', { x1: px(t), y1: y + 3, x2: px(t), y2: y + (t % 50 ? 8 : 12), 'class': 'tk' }, svg);
      bag(P1, a, 'low'); bag(P2, b, 'high');
      var c = px(p);
      el('polygon', { points: c + ',' + (y + 3) + ' ' + (c - 17) + ',' + (y + 38) + ' ' + (c + 17) + ',' + (y + 38), 'class': 'pivot' }, svg);
      text(svg, c, y + 62, 'lab p2', pct(p, 1));
      text(svg, c, y + 82, 'cap', T.mix);
      var ba = a * P1 / 100, bb = b * P2 / 100;
      $('mi3-out').innerHTML =
        row(T.blue + ': ' + sp('p1', fmt(ba) + ' + ' + fmt(bb) + ' = ' + fmt(ba + bb))) +
        row(T.share + ' = ' + sp('p1', fmt(ba + bb)) + ' : ' + fmt(a + b) + ' ' + (exact(p, 1) ? '= ' : '≈ ') + '<b class="p2">' + pct(p, 1) + '</b>') +
        row(a === b ? T.same : a > b ? T.nearer1 : T.nearer2, 'hint');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Tabelle ----------
  // rows: [Name, Menge, Anteil oder Preis, Produkt]; letzte Zeile = Mischung
  function table(heads, rows) {
    return '<table class="mixtab"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r, i) {
        return '<tr' + (i === rows.length - 1 ? ' class="sum"' : '') + '><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  // ---------- Schritt 4: Gläser ----------
  (function step4() {
    var svg = $('mi4-fig');
    if (!svg) return;
    var g1 = knob('mi4-m1', draw), q1 = knob('mi4-p1', draw), g2 = knob('mi4-m2', draw), q2 = knob('mi4-p2', draw);
    function draw() {
      var a = g1(), p = q1(), b = g2(), q = q2(), s1 = a * p / 100, s2 = b * q / 100, m = a + b, s = s1 + s2, r = 100 * s / m;
      var W = width(svg, 620), op1 = 30, gw = Math.min(140, (W - 2 * op1 - 12) / 3), x0 = (W - 3 * gw - 2 * op1) / 2, u = 190 / Math.max(m, 8), base = 232, H = 288;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      [[a, s1, p], [b, s2, q], [m, s, r]].forEach(function (g, i) {
        var x = x0 + i * (gw + op1), h = g[0] * u, hp = g[1] * u;
        el('rect', { x: x + 2, y: base - h, width: gw - 4, height: h, rx: 6, 'class': 'water' }, svg);
        el('rect', { x: x + 2, y: base - hp, width: gw - 4, height: hp, rx: Math.min(6, hp / 2), 'class': 'pure' }, svg);
        jar(svg, x, 30, gw, base - 28);
        text(svg, x + gw / 2, base - h - 8, 'lab', fmt(g[0]) + ' l');
        text(svg, x + gw / 2, base + 24, 'lab ' + (i === 2 ? 'p2' : 'p1'), pct(g[2], 1));
        text(svg, x + gw / 2, base + 46, 'cap', fmt(g[1], 2) + ' l');
        if (i < 2) text(svg, x + gw + op1 / 2, base - 80, 'op', i ? '=' : '+');
      });
      $('mi4-out').innerHTML = table(['', T.amount, T.share, T.pureJuice], [
        [T.kind + ' 1', fmt(a) + ' l', fmt(p / 100), sp('p1', fmt(a) + '·' + fmt(p / 100) + ' = ' + fmt(s1))],
        [T.kind + ' 2', fmt(b) + ' l', fmt(q / 100), sp('p1', fmt(b) + '·' + fmt(q / 100) + ' = ' + fmt(s2))],
        [T.mix, fmt(m) + ' l', '?', sp('p1', fmt(s1) + ' + ' + fmt(s2) + ' = ' + fmt(s))]
      ]) + row(T.share + ' = ' + sp('p1', fmt(s)) + ' : ' + fmt(m) + ' ' + is(s / m) + ' ' + (exact(r, 1) ? '= ' : '≈ ') + '<b class="p2">' + pct(r, 1) + '</b>');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Schritt 5: Menge durch Probieren ----------
  (function step5() {
    var svg = $('mi5-fig');
    if (!svg) return;
    var gx = knob('mi5-x', draw);
    function draw() {
      var x = gx(), have = 1.2 + 0.6 * x, need = 0.3 * (6 + x), W = width(svg, 620), u = (W - 12) / 6.1, x0 = 6;
      svg.setAttribute('viewBox', '0 0 ' + W + ' 190');
      svg.innerHTML = '';
      text(svg, x0, 24, 'cap', T.inIt, 'start');
      el('rect', { x: x0, y: 36, width: 1.2 * u, height: 42, 'class': 'part p1' }, svg);
      text(svg, x0 + 0.6 * u, 63, 'inl p1', fmt(1.2));
      if (x) {
        el('rect', { x: x0 + 1.2 * u, y: 36, width: 0.6 * x * u, height: 42, 'class': 'part px' }, svg);
        text(svg, x0 + (1.2 + 0.3 * x) * u, 63, 'inl px', fmt(0.6 * x));
      }
      text(svg, x0, 116, 'cap', T.needed, 'start');
      el('rect', { x: x0, y: 128, width: need * u, height: 42, 'class': 'part p2' }, svg);
      text(svg, x0 + need * u / 2, 155, 'inl p2', fmt(need));
      [[28, 98], [122, 178]].forEach(function (y) {
        el('line', { x1: x0 + need * u, y1: y[0], x2: x0 + need * u, y2: y[1], 'class': 'joint' }, svg);
      });
      var ok = Math.abs(have - need) < 1e-9;
      $('mi5-out').innerHTML =
        row(sp('p1', '6·' + fmt(0.2)) + ' + ' + sp('cx', fmt(x) + '·' + fmt(0.6)) + ' = <b>' + fmt(have) + '</b>') +
        row(sp('p2', '(6 + ' + sp('cx', fmt(x)) + ')·' + fmt(0.3)) + ' = <b>' + fmt(need) + '</b>') +
        row(ok ? T.equal : have < need ? T.less : T.more, ok ? 'ok' : 'note');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Rechenweg für alle Aufgabentypen ----------
  // kind: 'p' (Anteil der Mischung), 'm2' (Menge 2), 'both' (beide Mengen), 'p2' (Anteil Sorte 2)
  // d.add, d.label: Name statt "Sorte 2" (z. B. Wasser) in Antwort und Tabelle
  // d: {m1, p1, m2, p2, m, p, unit, price}; Anteile in Prozent bzw. Preise in €
  function solve(kind, d) {
    var price = d.price, unit = '\u00a0' + d.unit;
    function v(p) { return price ? p : p / 100; }
    function about(n) { return exact(n, 2) ? '' : EN ? 'about ' : 'rund '; }
    function show(p) {
      if (!price) return about(p) + pct(p, 2);
      var e = exact(p, 0) ? fmt(p, 0) : p.toFixed(2);
      return about(p) + (EN ? '€' + e : e.replace('.', ',') + '\u00a0€') + '/' + d.unit;
    }
    function qty(n) { return '<b>' + about(n) + fmt(n, 2) + unit + '</b>'; }
    var need = { p: ['m1', 'p1', 'm2', 'p2'], m2: ['m1', 'p1', 'p2', 'p'], both: ['m', 'p1', 'p2', 'p'], p2: ['m1', 'p1', 'm2', 'p'] }[kind], k, i;
    for (i = 0; i < need.length; i++) if (!isFinite(d[need[i]])) return { err: T.errNum };
    for (i = 0; i < need.length; i++) {
      k = need[i];
      if (k.charAt(0) === 'm' && d[k] <= 0) return { err: T.errAmount };
      if (k.charAt(0) === 'p' && !price && d[k] > 100) return { err: T.errPct };
    }
    if (kind === 'm2' || kind === 'both') {
      if (d.p1 === d.p2) return { err: T.errSame };
      var lo = Math.min(d.p1, d.p2), hi = Math.max(d.p1, d.p2);
      if (d.p <= lo || d.p >= hi) return { err: T.errBetween.replace('{a}', show(lo)).replace('{b}', show(hi)) };
    }
    var m1 = d.m1, m2 = d.m2, v1 = v(d.p1), v2 = v(d.p2), vm = v(d.p), m = d.m, A, B, c, x, rows, eq = '', ans;
    if (kind === 'p2') {
      x = ((m1 + m2) * vm - m1 * v1) / m2;
      if (x < -1e-9 || (!price && x > 1 + 1e-9)) return { err: T.errP2.replace('{x}', show(price ? x : 100 * x)) };
    }
    function r(s, o) { eq += row(s + (o ? ' ' + op(o) : ''), 'eq'); }
    function neg(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
    function warn(rhs) { eq += row(rhs < 0 ? T.minus : T.minus2, 'note'); }
    if (kind === 'p') {
      m = m1 + m2; A = m1 * v1; B = m2 * v2; x = (A + B) / m;
      rows = [[fmt(m1), fmt(v1), fmt(m1) + '·' + fmt(v1)], [fmt(m2), fmt(v2), fmt(m2) + '·' + fmt(v2)], [fmt(m), XX, fmt(m) + '·' + XX]];
      r(rows[0][2] + ' + ' + rows[1][2] + ' = ' + rows[2][2]);
      r(fmt(A) + ' + ' + fmt(B) + ' = ' + fmt(m) + XX);
      r(fmt(A + B) + ' = ' + fmt(m) + XX, ': ' + fmt(m));
      r(XX + ' ' + is(x));
      ans = (price ? T.rPp : T.rP) + '<b>' + show(price ? x : 100 * x) + '</b>';
      vm = x;
    } else if (kind === 'm2') {
      A = m1 * v1; B = m1 * vm; c = v2 - vm; x = (B - A) / c;
      rows = [[fmt(m1), fmt(v1), fmt(m1) + '·' + fmt(v1)], [XX, fmt(v2), XX + '·' + fmt(v2)], [fmt(m1) + ' + ' + XX, fmt(vm), '(' + fmt(m1) + ' + ' + XX + ')·' + fmt(vm)]];
      r(rows[0][2] + ' + ' + rows[1][2] + ' = ' + rows[2][2]);
      if (v2 === 0) {
        r(fmt(A) + ' = ' + fmt(B) + ' + ' + cx(vm), M + ' ' + fmt(B));
        r(fmt(A - B) + ' = ' + cx(vm), ': ' + fmt(vm));
      } else {
        r((A ? fmt(A) + ' + ' : '') + cx(v2) + ' = ' + fmt(B) + ' + ' + cx(vm), M + ' ' + cx(vm));
        if (A) r(fmt(A) + (c < 0 ? ' ' + M + ' ' : ' + ') + cx(Math.abs(c)) + ' = ' + fmt(B), M + ' ' + fmt(A));
        r(cx(c) + ' = ' + fmt(B - A), ': ' + neg(c));
        if (c < 0) warn(B - A);
      }
      r(XX + ' ' + is(x));
      m2 = x; m = m1 + x;
      ans = T.rM2 + qty(x) + (d.add ? (EN ? ' of ' : ' ') + d.add : T.rM2b);
    } else if (kind === 'both') {
      A = m * v2; B = m * vm; c = v1 - v2; x = (B - A) / c;
      rows = [[XX, fmt(v1), XX + '·' + fmt(v1)], [fmt(m) + ' ' + M + ' ' + XX, fmt(v2), '(' + fmt(m) + ' ' + M + ' ' + XX + ')·' + fmt(v2)], [fmt(m), fmt(vm), fmt(m) + '·' + fmt(vm)]];
      r(rows[0][2] + ' + ' + rows[1][2] + ' = ' + rows[2][2]);
      if (v2 === 0) r(cx(v1) + ' = ' + fmt(B), ': ' + fmt(v1));
      else {
        r((v1 ? cx(v1) + ' + ' : '') + fmt(A) + ' ' + M + ' ' + cx(v2) + ' = ' + fmt(B));
        if (v1) r(fmt(A) + (c < 0 ? ' ' + M + ' ' : ' + ') + cx(Math.abs(c)) + ' = ' + fmt(B), M + ' ' + fmt(A));
        else eq = eq.replace(/<\/div>$/, ' ' + op(M + ' ' + fmt(A)) + '</div>');
        r(cx(c) + ' = ' + fmt(B - A), ': ' + neg(c));
        if (c < 0) warn(B - A);
      }
      r(XX + ' ' + is(x));
      r(fmt(m) + ' ' + M + ' ' + XX + ' ' + is(m - x));
      m1 = x; m2 = m - x;
      ans = T.rM2 + qty(m1) + ' ' + T.of + ' ' + T.type + ' 1 ' + T.and + ' ' + qty(m2) + ' ' + T.of + ' ' + T.type + ' 2';
    } else {
      m = m1 + m2; A = m1 * v1; B = m * vm;
      rows = [[fmt(m1), fmt(v1), fmt(m1) + '·' + fmt(v1)], [fmt(m2), XX, fmt(m2) + '·' + XX], [fmt(m), fmt(vm), fmt(m) + '·' + fmt(vm)]];
      r(rows[0][2] + ' + ' + rows[1][2] + ' = ' + rows[2][2]);
      r((A ? fmt(A) + ' + ' : '') + cx(m2) + ' = ' + fmt(B), A ? M + ' ' + fmt(A) : ': ' + fmt(m2));
      if (A) r(cx(m2) + ' = ' + fmt(B - A), ': ' + fmt(m2));
      r(XX + ' ' + is(x));
      v2 = x;
      ans = (price ? T.rP2p : T.rP2) + '<b>' + show(price ? x : 100 * x) + '</b>';
    }
    var names = [T.kind + ' 1', d.label || T.kind + ' 2', T.mix];
    rows = rows.map(function (q, j) { return [names[j]].concat(q); });
    var S = m1 * v1 + m2 * v2;
    // gerundete Faktoren: dann ist auch das Produkt nur ungefähr
    function near(n, fs) { return fs.every(function (q) { return exact(q); }) ? is(n) : '≈ ' + fmt(n); }
    var h = row(T.table) + table(['', T.amount + ' (' + d.unit + ')', price ? T.price + d.unit : T.share, price ? T.cost + ' (€)' : T.pure], rows) +
      row(T.lastCol) + eq +
      row(T.result + ': ' + ans + '.', 'res') +
      row(T.check + ': ' + fmt(m1) + '·' + fmt(v1) + ' + ' + fmt(m2) + '·' + fmt(v2) + ' ' + near(S, [m1, m2, v1, v2]) + ', &ensp;' + fmt(m) + '·' + fmt(vm) + ' ' + near(m * vm, [m, vm]) + ' ✓', 'hint');
    return { html: h };
  }

  // ---------- Übungen ----------
  (function practice() {
    var q = $('mi-ex-q');
    if (!q) return;
    var PCT = EN ? [
      { u: 'l', n: 'fruit drink', s: 'juice', w: true, pure: 'pure juice', pure0: 'Pure juice' },
      { u: 'kg', n: 'salt solution', s: 'salt', w: true, pure: 'pure salt', pure0: 'Pure salt' },
      { u: 'ml', n: 'cleaning alcohol', s: 'alcohol', w: true, pure: 'pure alcohol', pure0: 'Pure alcohol' },
      { u: 'g', n: 'gold alloy', s: 'gold', w: false, pure: 'pure gold', pure0: 'Pure gold' }
    ] : [
      { u: 'l', n: 'Fruchtgetränk', s: 'Saft', w: true, pure: 'reinen Saft', pure0: 'Reiner Saft' },
      { u: 'kg', n: 'Salzlösung', s: 'Salz', w: true, pure: 'reines Salz', pure0: 'Reines Salz' },
      { u: 'ml', n: 'Putzalkohol', s: 'Alkohol', w: true, pure: 'reinen Alkohol', pure0: 'Reiner Alkohol' },
      { u: 'g', n: 'Goldlegierung', s: 'Gold', w: false, pure: 'reines Gold', pure0: 'Reines Gold' }
    ];
    var PRI = EN ? ['coffee', 'tea', 'nuts', 'muesli'] : ['Kaffee', 'Tee', 'Nüsse', 'Müsli'];
    function numbers(o) {
      for (;;) {
        var st = o.price ? 1 : 5, p1 = st * ri(o.price ? 6 : 1, o.price ? 24 : 18), p2 = o.p2 != null ? o.p2 : st * ri(o.price ? 6 : 1, o.price ? 24 : 18), lo = Math.min(p1, p2), hi = Math.max(p1, p2);
        if (hi - lo < (o.price ? 3 : 15)) continue;
        var p = st * ri(lo / st + 1, hi / st - 1), a = Math.abs(p2 - p), b = Math.abs(p - p1), g = X.gcd(a, b);
        if (!a || !b) continue;
        a /= g; b /= g;
        if (Math.max(a, b) > 12) continue;
        var f = ri(1, Math.floor(24 / Math.max(a, b)));
        if (a * f < 2 || b * f < 2) continue;
        return { m1: a * f, m2: b * f, m: (a + b) * f, p1: p1, p2: p2, p: p };
      }
    }
    var S = '\u00a0';
    function task(level) {
      var type = level === 3 ? pick(['p2', 'water', 'pure', 'pricep', 'pricem2', 'priceboth']) : ['p', 'm2', 'both'][level];
      var price = type.indexOf('price') === 0, kind = price ? type.slice(5) : (type === 'water' || type === 'pure') ? 'm2' : type;
      var d = numbers({ price: price, p2: type === 'water' ? 0 : type === 'pure' ? 100 : null }), t;
      d.price = price;
      if (price) {
        d.unit = 'kg';
        var ware = pick(PRI), eu = function (n) { return EN ? '€' + n + ' per kg' : n + S + '€ pro kg'; };
        if (EN) t = {
          p: 'You mix ' + d.m1 + S + 'kg of ' + ware + ' at ' + eu(d.p1) + ' with ' + d.m2 + S + 'kg of ' + ware + ' at ' + eu(d.p2) + '. What does one kg of the mixture cost?',
          m2: 'You have ' + d.m1 + S + 'kg of ' + ware + ' at ' + eu(d.p1) + '. How many kg of ' + ware + ' at ' + eu(d.p2) + ' must you add so that the mixture costs ' + eu(d.p) + '?',
          both: 'You want ' + d.m + S + 'kg of ' + ware + ' at ' + eu(d.p) + '. You have type 1 at ' + eu(d.p1) + ' and type 2 at ' + eu(d.p2) + '. How much of each do you need?'
        }[kind];
        else t = {
          p: d.m1 + S + 'kg ' + ware + ' zu ' + eu(d.p1) + ' werden mit ' + d.m2 + S + 'kg ' + ware + ' zu ' + eu(d.p2) + ' gemischt. Was kostet ein kg der Mischung?',
          m2: 'Du hast ' + d.m1 + S + 'kg ' + ware + ' zu ' + eu(d.p1) + '. Wie viele kg ' + ware + ' zu ' + eu(d.p2) + ' musst du dazumischen, damit die Mischung ' + eu(d.p) + ' kostet?',
          both: 'Du brauchst ' + d.m + S + 'kg ' + ware + ' zu ' + eu(d.p) + '. Es gibt Sorte 1 zu ' + eu(d.p1) + ' und Sorte 2 zu ' + eu(d.p2) + '. Wie viel nimmst du von jeder Sorte?'
        }[kind];
      } else {
        var c = pick(type === 'water' ? PCT.filter(function (k) { return k.w; }) : PCT), u = S + c.u;
        d.unit = c.u;
        if (type === 'water') { d.add = EN ? 'water' : 'Wasser'; d.label = EN ? 'Water' : 'Wasser'; }
        if (type === 'pure') { d.add = c.pure; d.label = c.pure0; }
        var w = function (p) { return p + S + '%' + S + c.s; };
        if (EN) t = {
          p: 'You mix ' + d.m1 + u + ' of ' + c.n + ' with ' + w(d.p1) + ' and ' + d.m2 + u + ' of ' + c.n + ' with ' + w(d.p2) + '. What percentage of ' + c.s + ' does the mixture have?',
          m2: 'You have ' + d.m1 + u + ' of ' + c.n + ' with ' + w(d.p1) + '. How many ' + c.u + ' with ' + w(d.p2) + ' must you add so that the mixture has ' + w(d.p) + '?',
          both: 'You need ' + d.m + u + ' of ' + c.n + ' with ' + w(d.p) + '. You have type 1 with ' + w(d.p1) + ' and type 2 with ' + w(d.p2) + '. How much of each do you need?',
          p2: d.m1 + u + ' of ' + c.n + ' with ' + w(d.p1) + ' are mixed with ' + d.m2 + u + ' of a second type. The mixture has ' + w(d.p) + '. What percentage does the second type have?',
          water: 'You have ' + d.m1 + u + ' of ' + c.n + ' with ' + w(d.p1) + '. How many ' + c.u + ' of water must you add so that only ' + w(d.p) + ' is left?',
          pure: 'You have ' + d.m1 + u + ' of ' + c.n + ' with ' + w(d.p1) + '. How many ' + c.u + ' of ' + c.pure + ' must you add to get ' + w(d.p) + '?'
        }[type];
        else t = {
          p: d.m1 + u + ' ' + c.n + ' mit ' + w(d.p1) + ' und ' + d.m2 + u + ' ' + c.n + ' mit ' + w(d.p2) + ' werden gemischt. Wie viel Prozent ' + c.s + ' hat die Mischung?',
          m2: 'Du hast ' + d.m1 + u + ' ' + c.n + ' mit ' + w(d.p1) + '. Wie viele ' + c.u + ' mit ' + w(d.p2) + ' musst du dazumischen, damit die Mischung ' + w(d.p) + ' hat?',
          both: 'Du brauchst ' + d.m + u + ' ' + c.n + ' mit ' + w(d.p) + '. Es gibt Sorte 1 mit ' + w(d.p1) + ' und Sorte 2 mit ' + w(d.p2) + '. Wie viel nimmst du von jeder Sorte?',
          p2: d.m1 + u + ' ' + c.n + ' mit ' + w(d.p1) + ' werden mit ' + d.m2 + u + ' einer zweiten Sorte gemischt. Die Mischung hat ' + w(d.p) + '. Wie viel Prozent ' + c.s + ' hat die zweite Sorte?',
          water: 'Du hast ' + d.m1 + u + ' ' + c.n + ' mit ' + w(d.p1) + '. Wie viele ' + c.u + ' Wasser musst du dazugeben, damit es nur noch ' + w(d.p) + ' sind?',
          pure: 'Du hast ' + d.m1 + u + ' ' + c.n + ' mit ' + w(d.p1) + '. Wie viele ' + c.u + ' ' + c.pure + ' musst du dazugeben, damit es ' + w(d.p) + ' sind?'
        }[type];
      }
      return { text: t, kind: kind, d: d };
    }
    var level = 0, segs = document.querySelectorAll('#mi-ex-seg button');
    function show() {
      var t = task(level);
      q.textContent = t.text;
      $('mi-ex-sol').innerHTML = solve(t.kind, t.d).html;
    }
    segs.forEach(function (b, i) { b.addEventListener('click', function () { level = i; press(segs, i); show(); }); });
    $('mi-ex-new').addEventListener('click', show);
    show();
  })();

  // ---------- Rechner ----------
  (function calc() {
    var out = $('mc-out');
    if (!out) return;
    var F = { p: ['m1', 'p1', 'm2', 'p2'], m2: ['m1', 'p1', 'p2', 'p'], both: ['p1', 'p2', 'm', 'p'], p2: ['m1', 'p1', 'm2', 'p'] };
    function run() {
      var kind = $('mc-kind').value, price = $('mc-mode').value === 'price', unit = $('mc-unit').value, d = { unit: unit, price: price };
      ['m1', 'p1', 'm2', 'p2', 'm', 'p'].forEach(function (k) {
        var on = F[kind].indexOf(k) >= 0, inp = $('mc-' + k);
        inp.closest('label').hidden = !on;
        d[k] = parse(inp.value);
        inp.closest('label').querySelector('.u').textContent = k.charAt(0) === 'm' ? unit : price ? '€/' + unit : '%';
      });
      document.querySelectorAll('#mi-calc .mc-group').forEach(function (g) { g.hidden = !g.querySelector('label:not([hidden])'); });
      document.querySelectorAll('#mi-calc .pword').forEach(function (e) { e.textContent = price ? (EN ? 'Price' : 'Preis') : T.share; });
      var r = solve(kind, d);
      out.innerHTML = r.err ? '<p class="warn">' + r.err + '</p>' : r.html;
    }
    document.querySelectorAll('#mi-calc input, #mi-calc select').forEach(function (e) { e.addEventListener('input', run); });
    run();
  })();
})();
