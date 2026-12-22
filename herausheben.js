// Terme umformen, Teil 1: Herausheben (DE und EN).
// Braucht terme.js (Terme einlesen und rechnen) und reveal.js (Aufdecken).
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var M = '\u2212'; // echtes Minus
  var T = EN ? {
    split: 'Break every term into factors:',
    common: 'Common factor',
    numbers: 'Numbers', gcd: 'HCF', onlyOne: 'only 1 in common',
    smallest: 'smallest power', everyTerm: 'in every term', noVars: 'no letter appears in every term',
    withMinus: 'with the minus taken out',
    take: 'Take out',
    divide: 'Divide every term by the common factor:',
    result: 'Result',
    check: 'Check: multiply out',
    nothing: 'These terms have no common factor (other than 1). There is nothing to factor out.',
    nothingMinus: 'Only the minus can be taken out here.',
    left: 'Left in the bracket',
    together: 'Common',
    height: 'height', gcdOk: 'Largest common height = HCF. Fully factored ✓',
    notDone: 'Works, but the bracket still has a common factor: ',
    notDone2: '. Choose the largest common height.',
    allCommon: 'common heights',
    task: 'Factor out', newTask: 'New task',
    flipNote: 'Every sign inside the bracket flips.',
    plusNote: 'Correct too, but the bracket now starts with a minus. With a negative first term, people usually take out the minus as well.',
    minusTip: 'Tip: the first term is negative. Usually you take out the minus as well.',
    area: 'area', whole: 'whole rectangle'
  } : {
    split: 'Jeden Summanden in Faktoren zerlegen:',
    common: 'Gemeinsamer Faktor',
    numbers: 'Zahlen', gcd: 'ggT', onlyOne: 'nur 1 gemeinsam',
    smallest: 'kleinste Hochzahl', everyTerm: 'in jedem Summanden', noVars: 'kein Buchstabe kommt in jedem Summanden vor',
    withMinus: 'mit dem Minus herausgehoben',
    take: 'Herausheben',
    divide: 'Jeden Summanden durch den gemeinsamen Faktor dividieren:',
    result: 'Ergebnis',
    check: 'Probe: ausmultiplizieren',
    nothing: 'Diese Summanden haben keinen gemeinsamen Faktor (außer 1). Hier kann man nichts herausheben.',
    nothingMinus: 'Hier kann man nur das Minus herausheben.',
    left: 'Bleibt in der Klammer',
    together: 'Gemeinsam',
    height: 'Höhe', gcdOk: 'Größte gemeinsame Höhe = ggT. Fertig herausgehoben ✓',
    notDone: 'Geht, aber in der Klammer steckt noch ein gemeinsamer Faktor: ',
    notDone2: '. Nimm die größte gemeinsame Höhe.',
    allCommon: 'gemeinsame Höhen',
    task: 'Hebe heraus', newTask: 'Neue Aufgabe',
    flipNote: 'Alle Vorzeichen in der Klammer drehen sich um.',
    plusNote: 'Auch richtig, aber die Klammer beginnt jetzt mit einem Minus. Ist der erste Summand negativ, hebt man meistens das Minus mit heraus.',
    minusTip: 'Tipp: Der erste Summand ist negativ. Meistens hebt man das Minus mit heraus.',
    area: 'Fläche', whole: 'ganzes Rechteck'
  };

  // Gemeinsame Bausteine aus terme.js
  var X = window.TERM, $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, ri = X.ri, pick = X.pick;
  var sup = X.sup, gcd = X.gcd, primes = X.primes, vars = X.vars, letters = X.letters, mono = X.mono, poly = X.poly, paren = X.paren;
  var parseExpr = X.parseExpr, factorOf = X.factorOf, divide = X.divide, times = X.times, trivial = X.trivial;

  function fStr(f) { return f.c === -1 && !vars(f).length ? M : mono(f); }

  // Faktor-Kärtchen: jede Primzahl und jeder Buchstabe einzeln, gemeinsame markiert
  function cardsOf(t) {
    var r = [];
    primes(t.c).forEach(function (p) { r.push({ s: String(p), k: 'n' + p }); });
    vars(t).forEach(function (k) { for (var i = 0; i < t.v[k]; i++) r.push({ s: k, k: 'v' + k }); });
    if (!r.length) r.push({ s: '1', k: 'one' });
    return r;
  }
  function need(f) {
    var n = {};
    primes(f.c).forEach(function (p) { n['n' + p] = (n['n' + p] || 0) + 1; });
    vars(f).forEach(function (k) { n['v' + k] = f.v[k]; });
    return n;
  }
  function marked(t, f) {
    var n = need(f);
    return cardsOf(t).map(function (cd) {
      if (n[cd.k] > 0) { n[cd.k]--; cd.com = true; }
      return cd;
    });
  }
  function cardsHTML(t, f, plain) {
    var cs = marked(t, f), h = t.c < 0 ? '<span class="card sign">' + M + '</span>' : '';
    return h + cs.map(function (cd) {
      return '<span class="card' + (cd.com && !plain ? ' com' : '') + '">' + cd.s + '</span>';
    }).join('<span class="dot">·</span>');
  }
  function inlineFactors(t, f) {
    var cs = marked(t, f);
    return (t.c < 0 ? M : '') + cs.map(function (cd) { return cd.com ? sp('hf', cd.s) : cd.s; }).join('·');
  }

  // Kompletter Rechenweg (Rechner und Übungen)
  function steps(terms, minus) {
    var f = factorOf(terms, minus), h = '';
    h += row(T.split);
    terms.forEach(function (t) { h += row(mono(t) + ' = ' + inlineFactors(t, f)); });
    var g = Math.abs(f.c), vs = vars(f);
    if (g === 1 && !vs.length && !minus) {
      return h + row(T.nothing, 'note');
    }
    var parts = [];
    parts.push(T.numbers + ': ' + sp('m', T.gcd + '(' + terms.map(function (t) { return Math.abs(t.c); }).join(', ') + ') = ' + g) + (g === 1 ? ' (' + T.onlyOne + ')' : ''));
    if (vs.length) vs.forEach(function (k) { parts.push(k + ' ' + T.everyTerm + ', ' + T.smallest + ' ' + f.v[k] + ' → ' + k + (f.v[k] > 1 ? sup(f.v[k]) : '')); });
    else parts.push(T.noVars);
    h += row('<b>' + T.common + ':</b> ' + parts.join('; '));
    h += row(T.take + ': ' + sp('hf big', fStr(f)) + (minus ? ' (' + T.withMinus + ')' : ''));
    if (g === 1 && !vs.length) h += row(T.nothingMinus, 'hint');
    var inner = terms.map(function (t) { return divide(t, f); });
    h += row(T.divide);
    h += row(terms.map(function (t, i) {
      return paren(t) + ' : ' + sp('hf', paren(f)) + ' = ' + mono(inner[i]);
    }).join('<span class="gap2"></span>'));
    h += row('<b>' + T.result + ': ' + poly(terms) + ' = ' + resultHTML(f, inner) + '</b>', 'res');
    h += row(T.check + ': ' + poly(inner.map(function (t) { return times(f, t); })) + ' ✓', 'hint');
    return h;
  }
  function resultHTML(f, inner) {
    var s = sp('m', '(' + poly(inner) + ')');
    if (f.c === -1 && !vars(f).length) return sp('hf', M) + s;
    return sp('hf', mono(f)) + '\u2009·\u2009' + s;
  }

  // ---------- Intro-Grafik: zwei Rechtecke werden eines ----------
  (function intro() {
    var svg = $('hh-intro');
    if (!svg) return;
    var u = 22, y = 40, a = 3;
    function part(x, w, cls, lab) {
      el('rect', { x: x, y: y, width: w * u, height: a * u, rx: 3, 'class': 'part ' + cls }, svg);
      for (var i = 1; i < w; i++) el('line', { x1: x + i * u, y1: y, x2: x + i * u, y2: y + a * u, 'class': 'gl' }, svg);
      for (var j = 1; j < a; j++) el('line', { x1: x, y1: y + j * u, x2: x + w * u, y2: y + j * u, 'class': 'gl' }, svg);
      el('text', { x: x + w * u / 2, y: y - 10, 'class': 'lab ' + cls, 'text-anchor': 'middle' }, svg, lab);
    }
    // links getrennt, rechts zusammen
    part(30, 3, 'p1', 'b'); part(124, 2, 'p2', 'c');
    el('text', { x: 14, y: y + a * u / 2 + 7, 'class': 'lab hf', 'text-anchor': 'middle' }, svg, 'a');
    el('text', { x: 110, y: y + a * u / 2 + 8, 'class': 'op', 'text-anchor': 'middle' }, svg, '+');
    el('text', { x: 99, y: y + a * u + 30, 'class': 'cap', 'text-anchor': 'middle' }, svg, 'a·b + a·c');
    el('path', { d: 'M180 ' + (y + 33) + ' L200 ' + (y + 33), 'class': 'arr' }, svg);
    el('polygon', { points: '207,' + (y + 33) + ' 197,' + (y + 27) + ' 197,' + (y + 39), 'class': 'arrh' }, svg);
    var X = 236;
    part(X, 3, 'p1', 'b'); part(X + 3 * u, 2, 'p2', 'c');
    el('line', { x1: X + 3 * u, y1: y, x2: X + 3 * u, y2: y + a * u, 'class': 'joint' }, svg);
    el('text', { x: X - 14, y: y + a * u / 2 + 7, 'class': 'lab hf', 'text-anchor': 'middle' }, svg, 'a');
    el('text', { x: X + 5 * u / 2, y: y + a * u + 30, 'class': 'cap', 'text-anchor': 'middle' }, svg, 'a·(b + c)');
  })();

  // ---------- Schritt 1: Ausmultiplizieren am Rechteck ----------
  (function step1() {
    var svg = $('hh1-fig');
    if (!svg) return;
    var ga = knob('hh1-a', draw), gb = knob('hh1-b', draw), gc = knob('hh1-c', draw);
    function draw() {
      var a = ga(), b = gb(), c = gc(), W = width(svg, 620);
      var u = Math.min(46, (W - 70) / (b + c), 230 / a), x0 = 52, y0 = 42, H = y0 + a * u + 56;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      function blk(x, w, cls) {
        el('rect', { x: x, y: y0, width: w * u, height: a * u, 'class': 'part ' + cls }, svg);
        for (var i = 1; i < w; i++) el('line', { x1: x + i * u, y1: y0, x2: x + i * u, y2: y0 + a * u, 'class': 'gl' }, svg);
        for (var j = 1; j < a; j++) el('line', { x1: x, y1: y0 + j * u, x2: x + w * u, y2: y0 + j * u, 'class': 'gl' }, svg);
      }
      blk(x0, b, 'p1'); blk(x0 + b * u, c, 'p2');
      el('rect', { x: x0, y: y0, width: (b + c) * u, height: a * u, 'class': 'outline' }, svg);
      el('line', { x1: x0 + b * u, y1: y0 - 6, x2: x0 + b * u, y2: y0 + a * u + 6, 'class': 'joint' }, svg);
      // Beschriftung
      el('line', { x1: x0 - 18, y1: y0, x2: x0 - 18, y2: y0 + a * u, 'class': 'dim hfs' }, svg);
      el('text', { x: x0 - 30, y: y0 + a * u / 2 + 7, 'class': 'lab hf', 'text-anchor': 'middle' }, svg, String(a));
      el('text', { x: x0 + b * u / 2, y: y0 - 14, 'class': 'lab p1', 'text-anchor': 'middle' }, svg, String(b));
      el('text', { x: x0 + b * u + c * u / 2, y: y0 - 14, 'class': 'lab p2', 'text-anchor': 'middle' }, svg, String(c));
      if (b * u > 70 && a * u > 30) el('text', { x: x0 + b * u / 2, y: y0 + a * u / 2 + 6, 'class': 'inl p1', 'text-anchor': 'middle' }, svg, a + '·' + b);
      if (c * u > 70 && a * u > 30) el('text', { x: x0 + b * u + c * u / 2, y: y0 + a * u / 2 + 6, 'class': 'inl p2', 'text-anchor': 'middle' }, svg, a + '·' + c);
      el('text', { x: x0 + (b + c) * u / 2, y: y0 + a * u + 34, 'class': 'cap', 'text-anchor': 'middle' }, svg, T.whole + ': ' + a + '·(' + b + ' + ' + c + ') = ' + a * (b + c));
      $('hh1-out').innerHTML =
        row(sp('hf', a) + '\u2009·\u2009(' + sp('p1', b) + ' + ' + sp('p2', c) + ') = ' + sp('hf', a) + '·' + sp('p1', b) + ' + ' + sp('hf', a) + '·' + sp('p2', c)) +
        row('= ' + sp('p1', a * b) + ' + ' + sp('p2', a * c) + ' = <b>' + a * (b + c) + '</b>');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Schritt 2: gemeinsame Höhe (ggT) ----------
  (function step2() {
    var svg = $('hh2-fig');
    if (!svg) return;
    var m = 12, n = 18, h = 2, joined = false;
    var hBox = $('hh2-h'), segs = document.querySelectorAll('#hh2-seg button');
    function divisors() { var g = gcd(m, n), r = []; for (var d = 1; d <= g; d++) if (g % d === 0) r.push(d); return r; }
    function chips() {
      hBox.innerHTML = '';
      divisors().forEach(function (d) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = String(d);
        b.setAttribute('aria-pressed', d === h ? 'true' : 'false');
        b.addEventListener('click', function () { h = d; chips(); draw(); });
        hBox.appendChild(b);
      });
    }
    function read() {
      var a = parseInt($('hh2-m').value, 10), b = parseInt($('hh2-n').value, 10);
      m = isFinite(a) ? Math.max(2, Math.min(48, a)) : 12;
      n = isFinite(b) ? Math.max(2, Math.min(48, b)) : 18;
      if (m % h || n % h) h = 1;
      chips(); draw();
    }
    ['hh2-m', 'hh2-n'].forEach(function (id) { $(id).addEventListener('input', read); });
    document.querySelectorAll('#hh2-presets .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-p').split(',');
        $('hh2-m').value = p[0]; $('hh2-n').value = p[1]; h = parseInt(p[2], 10) || 1; read();
      });
    });
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        joined = i === 1;
        segs.forEach(function (x, j) { x.setAttribute('aria-pressed', (j === i) ? 'true' : 'false'); });
        var g2 = svg.querySelector('.slide');
        if (g2) g2.style.transform = joined ? 'translateX(' + (-g2.getAttribute('data-gap')) + 'px)' : 'none';
        svg.querySelector('.joined-lab').style.opacity = joined ? 1 : 0;
      });
    });
    function draw() {
      var W = width(svg, 640), w1 = m / h, w2 = n / h, gap = 40;
      var u = Math.min(34, (W - 70 - gap) / (w1 + w2), 200 / h), x0 = 50, y0 = 44, H = y0 + h * u + 62;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '';
      function blk(g, x, w, cls, area) {
        el('rect', { x: x, y: y0, width: w * u, height: h * u, 'class': 'part ' + cls }, g);
        for (var i = 1; i < w; i++) el('line', { x1: x + i * u, y1: y0, x2: x + i * u, y2: y0 + h * u, 'class': 'gl' }, g);
        for (var j = 1; j < h; j++) el('line', { x1: x, y1: y0 + j * u, x2: x + w * u, y2: y0 + j * u, 'class': 'gl' }, g);
        el('rect', { x: x, y: y0, width: w * u, height: h * u, 'class': 'outline' }, g);
        el('text', { x: x + w * u / 2, y: y0 - 12, 'class': 'cap', 'text-anchor': 'middle' }, g, (Math.min(w1, w2) * u < 80 ? '' : T.area + ' ') + area);
        el('text', { x: x + w * u / 2, y: y0 + h * u + 24, 'class': 'lab ' + cls, 'text-anchor': 'middle' }, g, String(w));
      }
      var g1 = el('g', {}, svg), g2 = el('g', { 'class': 'slide', 'data-gap': gap }, svg);
      blk(g1, x0, w1, 'p1', m);
      blk(g2, x0 + w1 * u + gap, w2, 'p2', n);
      if (joined) g2.style.transform = 'translateX(' + (-gap) + 'px)';
      el('line', { x1: x0 - 16, y1: y0, x2: x0 - 16, y2: y0 + h * u, 'class': 'dim hfs' }, svg);
      el('text', { x: x0 - 30, y: y0 + h * u / 2 + 7, 'class': 'lab hf', 'text-anchor': 'middle' }, svg, String(h));
      var jl = el('text', { x: x0 + (w1 + w2) * u / 2, y: y0 + h * u + 50, 'class': 'cap joined-lab', 'text-anchor': 'middle' }, svg, h + '·(' + w1 + ' + ' + w2 + ') = ' + (m + n));
      jl.style.opacity = joined ? 1 : 0;
      var g = gcd(m, n), rest = gcd(w1, w2), out =
        row(m + ' + ' + n + ' = ' + sp('hf', h) + '·' + sp('p1', w1) + ' + ' + sp('hf', h) + '·' + sp('p2', w2)) +
        row('= <b>' + sp('hf', h) + '\u2009·\u2009(' + sp('p1', w1) + ' + ' + sp('p2', w2) + ')</b>');
      if (h === g) out += row(T.gcdOk.replace(T.gcd, T.gcd + '(' + m + ', ' + n + ') = ' + g), 'ok');
      else out += row(T.notDone + w1 + ' + ' + w2 + ' = ' + rest + '·(' + w1 / rest + ' + ' + w2 / rest + ')' + T.notDone2, 'note');
      $('hh2-out').innerHTML = out;
    }
    window.addEventListener('resize', draw);
    chips(); draw();
  })();

  // ---------- Schritt 3: Faktor-Kärtchen ----------
  (function step3() {
    var box = $('hh3-cards');
    if (!box) return;
    var inp = $('hh3-in');
    function draw() {
      var p = parseExpr(inp.value);
      if (p.err) { box.innerHTML = '<p class="warn">' + p.err + '</p>'; $('hh3-out').innerHTML = ''; return; }
      var ts = p.terms, f = factorOf(ts, false), h = '';
      ts.forEach(function (t) {
        h += '<div class="card-row"><span class="card-term">' + mono(t) + ' =</span><span class="cards">' + cardsHTML(t, f) + '</span></div>';
      });
      box.innerHTML = h;
      if (trivial(f)) { $('hh3-out').innerHTML = row(T.nothing, 'note'); return; }
      var inner = ts.map(function (t) { return divide(t, f); });
      $('hh3-out').innerHTML =
        row(T.together + ': ' + sp('hf', cardsOf(f).map(function (c) { return c.s; }).join('·') + ' = ' + mono(f))) +
        row(T.left + ': ' + inner.map(function (t, i) {
          var rest = marked(ts[i], f).filter(function (c) { return !c.com; }).map(function (c) { return c.s; });
          var r = (ts[i].c < 0 ? M : '') + (rest.length ? rest.join('·') : '1');
          return r === mono(t) ? r : r + ' = ' + mono(t);
        }).join(';&ensp;')) +
        row('<b>' + poly(ts) + ' = ' + resultHTML(f, inner) + '</b>', 'res');
    }
    inp.addEventListener('input', draw);
    document.querySelectorAll('#hh3-presets .chip').forEach(function (b) {
      b.addEventListener('click', function () { inp.value = b.textContent; draw(); });
    });
    draw();
  })();

  // ---------- Schritt 5: Minus herausheben ----------
  (function step5() {
    var out = $('hh5-out');
    if (!out) return;
    var expr = '−3x − 6', minus = true, segs = document.querySelectorAll('#hh5-seg button');
    function draw() {
      var ts = parseExpr(expr).terms, f = factorOf(ts, minus), inner = ts.map(function (t) { return divide(t, f); });
      [false, true].forEach(function (mi, j) {
        var x = mono(factorOf(ts, mi));
        segs[j].textContent = EN ? 'Take out ' + x : x + ' heraus';
      });
      var h = row(ts.map(function (t, i) {
        var flip = (t.c < 0) !== (inner[i].c < 0);
        return paren(t) + ' : ' + sp('hf', paren(f)) + ' = ' + (flip ? sp('flip', mono(inner[i])) : mono(inner[i]));
      }).join('<span class="gap2"></span>'));
      h += row('<b>' + poly(ts) + ' = ' + resultHTML(f, inner) + '</b>', 'res');
      h += row(minus ? T.flipNote : T.plusNote, minus ? 'hint' : 'note');
      out.innerHTML = h;
    }
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        minus = i === 1;
        segs.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        draw();
      });
    });
    document.querySelectorAll('#hh5-presets .chip').forEach(function (b) {
      b.addEventListener('click', function () { expr = b.textContent; draw(); });
    });
    draw();
  })();

  // ---------- Übungen: Zufallsaufgaben ----------
  (function practice() {
    var q = $('hh-ex-q');
    if (!q) return;
    var level = 0, segs = document.querySelectorAll('#hh-ex-seg button');
    var LET = ['x', 'a', 'y', 'b'];
    function gen() {
      for (var tries = 0; tries < 200; tries++) {
        var n = level === 2 ? ri(2, 3) : 2, inner = [], i;
        var x = pick(LET), y = pick(LET.filter(function (l) { return l !== x; }));
        // Faktor
        var f = { c: level === 0 ? ri(2, 9) : ri(2, 8), v: {} };
        if (level >= 1) { f.v[x] = ri(1, 2); if (Math.random() < 0.3) f.v[y] = 1; }
        // Klammerinhalt
        for (i = 0; i < n; i++) {
          var t = { c: ri(1, 9), v: {} };
          if (level === 0) { if (i === 0) t.v[x] = 1; }
          else { var e = ri(0, 2); if (e) t.v[x] = e; if (Math.random() < 0.35) t.v[y] = 1; }
          if (level === 2 || (level === 0 && Math.random() < 0.3)) if (i > 0 && Math.random() < 0.5) t.c = -t.c;
          inner.push(t);
        }
        if (level === 2 && Math.random() < 0.6) { inner.forEach(function (t) { t.c = -t.c; }); }
        // Klammer darf keinen gemeinsamen Faktor mehr haben, Summanden verschieden
        var g = inner.reduce(function (a, t) { return gcd(a, t.c); }, 0);
        if (g !== 1) continue;
        var ff = factorOf(inner, false);
        if (vars(ff).length) continue;
        var keys = inner.map(letters);
        if (keys.some(function (k, j) { return keys.indexOf(k) !== j; })) continue;
        var terms = inner.map(function (t) { return times(f, t); });
        if (terms.some(function (t) { return Math.abs(t.c) > 200; })) continue;
        return terms;
      }
      return parseExpr('12x² + 18x').terms;
    }
    var cur;
    function show() {
      cur = gen();
      q.textContent = poly(cur);
      $('hh-ex-sol').innerHTML = steps(cur, cur[0].c < 0);
    }
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        level = i;
        segs.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        show();
      });
    });
    $('hh-ex-new').addEventListener('click', show);
    show();
  })();

  // ---------- Rechner ----------
  (function calc() {
    var inp = $('hc-in');
    if (!inp) return;
    var chk = $('hc-minus');
    function run() {
      var p = parseExpr(inp.value);
      $('hc-tip').hidden = !(p.terms && p.terms[0].c < 0 && !chk.checked);
      $('hc-out').innerHTML = p.err ? '<p class="warn">' + p.err + '</p>' : steps(p.terms, chk.checked);
    }
    inp.addEventListener('input', run);
    chk.addEventListener('change', run);
    run();
  })();
})();
